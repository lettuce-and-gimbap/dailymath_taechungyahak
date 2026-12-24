// === js/teacher/analysisEngine.js ===
/* --------------------------------------------------------------------
   학생 분석 엔진 (순수 계산)
   정확도 · 상승세 · 망설임/수정 성향 · 영역 성취 · 탐험 요약
   -------------------------------------------------------------------- */

/* ===== TEACHER DASHBOARD ===== */

/* ── 객관적 학습 지표 분석 엔진 (v8 재설계) ──
   설계 원칙:
   - 출제자 주관 태그(getDiffWeight) 완전 폐기
   - 학생 행동 로그(firstClickMs, revisionCount, timeSec)에서 직접 추출
   - 크로스-학생 토픽 통계(qStats)로 상대적 난이도 측정
   - 데이터 없을 때 "데이터 부족" 명시 → 가짜 지표 표시 금지

   객관 지표 4축:
   1. 실질 참여 추정      - 유휴 추정 포함 세션 시간 분석 (estimateActiveTime)
   2. 망설임 패턴 분포    - firstClickMs 기반 행동 분류
   3. 답안 수정 패턴      - revisionCount 기반 행동 분류
   4. 영역 상대 성취도    - qStats(크로스-학생) 기반 동적 난이도 대비 성취

   + 시계열 모멘텀 (순수 정답률 추이, 객관)
*/

// ── 기본 집계 (주관 가중치 없이 순수 정답률) ──
function calcRawAccuracy(questions){
  if(!questions||questions.length===0)return null;
  const c=questions.filter(q=>q.isOk).length;
  return Math.round((c/questions.length)*100);
}

// 학생 나무숲용 토픽 분류와 영역별 학습 지표. 원본 로그를 바꾸지 않고 계산한다.
var TREE_DOMAINS=[
  {key:'calculation',label:'계산의 힘',match:(t,c)=>c==='div'||c==='math'||/연산|나눗셈|계산/.test(t)},
  {key:'number',label:'수와 식',match:(t,c)=>/약수|배수|소인수|정수|유리수|다항식|인수분해|복소수/.test(t)||['poly','number'].includes(c)},
  {key:'equation',label:'방정식과 부등식',match:(t,c)=>/방정식|부등식/.test(t)||['eq','ineq','equation'].includes(c)},
  {key:'function',label:'함수와 그래프',match:(t,c)=>/함수|그래프/.test(t)||['func','function'].includes(c)},
  {key:'geometry',label:'도형과 좌표',match:(t,c)=>/기하|도형|좌표|대칭|거리|원|직선/.test(t)||c==='geometry'},
  {key:'set',label:'집합과 명제',match:(t,c)=>/집합|명제/.test(t)||c==='set'},
  {key:'statistics',label:'확률과 통계',match:(t,c)=>/확률|통계|순열|조합/.test(t)||c==='stat'},
  {key:'word',label:'문장제',match:t=>/문장제|스토리|실생활/.test(t)},
  {key:'other',label:'기타 토픽',match:()=>true}
];
function buildMathForest(logs){
  const domains=Object.fromEntries(TREE_DOMAINS.map(d=>[d.key,{...d,total:0,correct:0,dates:{}}]));
  const questions=[];
  (logs||[]).forEach(log=>(log.questions||[]).forEach(q=>{
    const topic=String(q.meta?.type||q.topic||log.type||'기타'),cat=String(q.meta?.category||'').toLowerCase();
    const cfg=TREE_DOMAINS.find(d=>d.match(topic.toLowerCase(),cat))||TREE_DOMAINS[TREE_DOMAINS.length-1];
    const stat=domains[cfg.key],date=String(log.date||'').slice(0,10);stat.total++;if(q.isOk)stat.correct++;
    if(date){if(!stat.dates[date])stat.dates[date]={total:0,correct:0};stat.dates[date].total++;if(q.isOk)stat.dates[date].correct++;}
    questions.push({q,topic,date,key:cfg.key});
  }));
  const attempts=new Map();let recovered=0;
  [...questions].reverse().forEach(({q,topic})=>{
    const id=String(q.qTxt||q.qFull||q.topic||topic).trim().toLowerCase();if(!id)return;
    if(q.isOk&&attempts.get(id)){recovered++;attempts.set(id,false);}else if(!q.isOk)attempts.set(id,true);
  });
  const results=Object.values(domains).map(d=>{
    const days=Object.keys(d.dates).sort();const first=days.slice(0,Math.ceil(days.length/2)),last=days.slice(Math.ceil(days.length/2));
    const avg=arr=>{const qs=questions.filter(x=>x.key===d.key&&arr.includes(x.date));const n=qs.length;return n?Math.round(qs.filter(x=>x.q.isOk).length/n*100):null;};
    const delta=first.length&&last.length?avg(last)-avg(first):null;
    return{key:d.key,label:d.label,total:d.total,correct:d.correct,rate:d.total?Math.round(d.correct/d.total*100):null,days:days.length,delta};
  }).filter(d=>d.total>0).sort((a,b)=>(a.rate??0)-(b.rate??0));
  const n=questions.length,rate=n?Math.round(questions.filter(x=>x.q.isOk).length/n*100):null;
  return{domains:results,total:n,rate,recovered};
}

// ── 시계열 모멘텀 (순수 정답률 기반 - 객관적) ──
function detectMomentum(logs){
  const sessions=logs.slice(0,10)
    .map(l=>calcRawAccuracy(l.questions))
    .filter(v=>v!==null);
  if(sessions.length<3)return{trend:'insufficient',delta:0,sessions};
  const half=Math.floor(sessions.length/2);
  const avgRecent=sessions.slice(0,half).reduce((a,b)=>a+b,0)/half;
  const avgOlder=sessions.slice(half).reduce((a,b)=>a+b,0)/(sessions.length-half);
  const delta=Math.round(avgRecent-avgOlder);
  const trend=delta>=8?'rising':delta<=-8?'declining':'stable';
  return{trend,delta,sessions,avgRecent:Math.round(avgRecent),avgOlder:Math.round(avgOlder)};
}

// ── 망설임 패턴 분포 집계 ──
function buildHesitationProfile(logs){
  const base={impulsive:0,fluent:0,effortful:0,struggling:0,moderate:0,unknown:0};
  // DailyPractice(순차 1문항씩) vs ListFormat(기하/모의고사 동시 렌더)은 firstClickMs 해석이 다름
  const isListFormat=t=>t?.includes('모의고사')||t?.includes('기하:')||t?.includes('약점');

  const seq={...base};let seqTotal=0;  // DailyPractice: 진짜 망설임 시간
  const lst={...base};let lstTotal=0;  // ListFormat: 세션 내 참여 타이밍

  logs.slice(0,8).forEach(l=>{
    const isList=isListFormat(l.type);
    if(!l.questions)return;
    l.questions.forEach(q=>{
      const cls=classifyHesitation(q.firstClickMs,q.isOk);
      if(isList){lst[cls]=(lst[cls]||0)+1;lstTotal++;}
      else{seq[cls]=(seq[cls]||0)+1;seqTotal++;}
    });
  });
  return{
    seq:{counts:seq,total:seqTotal,hasData:seqTotal>0&&seq.unknown<seqTotal},
    lst:{counts:lst,total:lstTotal,hasData:lstTotal>0&&lst.unknown<lstTotal},
  };
}

// ── 답안 수정 패턴 분포 집계 (ListFormat 전용: DailyPractice는 revisionCount 미수집) ──
function buildRevisionProfile(logs){
  const counts={fixated:0,confident:0,uncertain_capable:0,searching:0,reconsidered:0};
  let total=0;
  const isListFormat=t=>t?.includes('모의고사')||t?.includes('기하:')||t?.includes('약점');

  logs.slice(0,8).forEach(l=>{
    if(!isListFormat(l.type))return; // DailyPractice 명시적 제외
    if(!l.questions)return;
    l.questions.forEach(q=>{
      if(q.revisionCount===null||q.revisionCount===undefined)return; // 구버전 로그 무시
      const cls=classifyRevision(q.revisionCount,q.isOk);
      counts[cls]=(counts[cls]||0)+1;
      total++;
    });
  });
  return{counts,total,hasData:total>0};
}

// ── 세션별 참여 시간 집계 ──
function buildActiveTimeSummary(logs){
  let totalActive=0,totalIdle=0,flaggedSessions=0;
  const recentLogs=logs.slice(0,6);
  recentLogs.forEach(l=>{
    if(!l.totalSec)return;
    const qCount=l.questions?.length||10;
    const{activeSec,idleSec,flagged}=estimateActiveTime(l.totalSec,qCount);
    totalActive+=activeSec;
    totalIdle+=idleSec;
    if(flagged)flaggedSessions++;
  });
  return{
    totalActive,totalIdle,flaggedSessions,
    sessionCount:recentLogs.filter(l=>l.totalSec).length,
    avgActiveMin:recentLogs.length>0?Math.round(totalActive/Math.max(recentLogs.filter(l=>l.totalSec).length,1)/60):0
  };
}

/* ── 자기주도 탐색 요약 (그래프 탐험 상호작용 기반) ──
   체류 시간 대신 상호작용 횟수·실질 조작 시간·탐색 개념 폭을 집계.
   '성취도'가 아닌 '탐색 참여' 지표이며, 동일 개념 퀴즈 정답률과 연계 해석을 위한
   conceptLink를 함께 산출한다(탐색이 실제 실력으로 이어졌는지 확인하는 용도). */
var GEO_CONCEPT_LABELS={rad:'무리함수',rat:'유리함수',qua:'이차함수',dis:'점↔직선',cir:'원',sym:'대칭이동'};

function buildExploreSummary(student){
  const x=student.geoExplore;
  if(!x||!x.sessions)return{has:false};
  const conceptsObj=x.concepts||{};
  const breadth=Object.keys(conceptsObj).filter(k=>conceptsObj[k]>0).length; // 탐색한 개념 수(0~6)
  const activeMin=Math.round((x.totalActiveSec||0)/60*10)/10;
  const perSession=x.sessions>0?Math.round((x.totalInteractions||0)/x.sessions):0;

  // 탐색-성취 연계: 많이 탐색한 개념의 기하 퀴즈 정답률을 매칭
  const logs=student.logs||[];
  const quizByConcept={}; // 개념라벨 → {c,t}
  logs.forEach(l=>{
    (l.questions||[]).forEach(q=>{
      const t=q.meta?.type; if(!t)return;
      if(!quizByConcept[t])quizByConcept[t]={c:0,t:0};
      quizByConcept[t].t++; if(q.isOk)quizByConcept[t].c++;
    });
  });
  const conceptLink=Object.keys(conceptsObj)
    .filter(k=>conceptsObj[k]>0)
    .map(k=>{
      const lbl=GEO_CONCEPT_LABELS[k]||k;
      const qz=quizByConcept[lbl];
      return{concept:lbl,explores:conceptsObj[k],quizRate:qz&&qz.t>0?Math.round((qz.c/qz.t)*100):null,quizN:qz?qz.t:0};
    })
    .sort((a,b)=>b.explores-a.explores);

  return{has:true,sessions:x.sessions,activeMin,totalInteractions:x.totalInteractions||0,perSession,breadth,conceptLink};
}

// ── 크로스-학생 qStats 로드 (비동기, 교사 대시보드용) ──
async function fetchQStatsForLogs(logs){
  const hashes=new Set();
  logs.slice(0,8).forEach(l=>{
    if(!l.questions)return;
    l.questions.forEach(q=>{if(q.qTopicHash)hashes.add(q.qTopicHash);});
  });
  if(hashes.size===0)return{};
  try{
    const snap=await db.collection('qStats').get();
    const map={};
    snap.forEach(d=>{if(hashes.has(d.id))map[d.id]=d.data();});
    return map;
  }catch(e){return{};}
}

// ── 영역 상대 성취도 (qStats 기반) ──
function buildRelativeMastery(logs,qStats){
  const topicMap={};
  logs.slice(0,8).forEach(l=>{
    if(!l.questions)return;
    l.questions.forEach(q=>{
      const h=q.qTopicHash;
      if(!h)return;
      const topic=q.meta?.type||'기타';
      if(!topicMap[h])topicMap[h]={topic,myTotal:0,myCorrect:0,allTotal:0,allCorrect:0};
      topicMap[h].myTotal++;
      if(q.isOk)topicMap[h].myCorrect++;
      if(qStats[h]){
        topicMap[h].allTotal=qStats[h].total;
        topicMap[h].allCorrect=qStats[h].correct;
      }
    });
  });
  return Object.entries(topicMap)
    .filter(([,v])=>v.myTotal>=2)
    .map(([hash,v])=>{
      const myRate=Math.round((v.myCorrect/v.myTotal)*100);
      const allRate=v.allTotal>=5?Math.round((v.allCorrect/v.allTotal)*100):null; // N<5 미신뢰
      const gap=allRate!=null?myRate-allRate:null;
      return{hash,topic:v.topic,myRate,allRate,gap,myTotal:v.myTotal,allTotal:v.allTotal};
    })
    .sort((a,b)=>a.myRate-b.myRate);
}

// ── 신호등 분류 (순수 정답률 기반) ──
// daysInactive 는 '앱을 연 날'(lastDate)이 아니라 '마지막으로 공부 기록이 남은 날' 기준이다 — 앱만 켜도 순항 중으로 보이던 것을 막는다.
// 기록이 하나도 없으면 recentAcc 는 null 이고 상태는 '기록 없음'이다 (예전에는 100% · 순항 중으로 보였다).
function analyzeStudent(sData){
  const logs=sData.logs||[];
  const lastStudy=logs.reduce((m,l)=>{const d=String(l&&l.date||'').slice(0,10);return d>m?d:m;},'');
  const daysInactive=lastStudy?Math.max(0,daysSince(lastStudy)):999;
  const recentAcc=calcRawAccuracy(logs.slice(0,3).flatMap(l=>l.questions||[]));
  let color='light-grn',icon='🟢',text='순항 중';
  if(!lastStudy){color='light-gry';icon='⚪';text='기록 없음';}
  else if(daysInactive>=5||(recentAcc!=null&&recentAcc<40)){color='light-red';icon='🔴';text='집중 케어 필요';}
  else if(daysInactive>=3||(recentAcc!=null&&recentAcc<70)){color='light-yel';icon='🟡';text='격려 필요';}
  return{daysInactive,recentAcc,lastStudy,status:{color,icon,text}};
}

var daysText=d=>d===0?'오늘':d===1?'어제':d===999?'기록없음':`${d}일 전`;
