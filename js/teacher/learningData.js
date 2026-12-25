// === js/teacher/learningData.js ===
/* --------------------------------------------------------------------
   학습 기록 모아 보기 — 계산만 (화면 없음)
   쓰는 곳 : teacher/classOverview.js (반 전체 현황 · 학생 한눈에 보기)

   users 문서의 logs 배열(이미 불러온 것)만 쓰므로 Firestore 를 더 읽지 않는다.
   문항마다 '검정고시 영역'과 '세부 유형'을 붙이고, 고른 기간(최근 N일)과 그 직전 N일을 비교한다.
   영역은 automation/monthlyReport.gs 의 areaOf_ 와 같은 5+5+1 갈래이되, 좌표 탭 응용 유형까지 검정고시 문항 번호 기준으로 나눈다.
   -------------------------------------------------------------------- */

var LD_AREAS=[
  {k:'h_poly',track:'high',lbl:'다항식 계산',      short:'다항식',    note:'1~5번'},
  {k:'h_eq',  track:'high',lbl:'방정식과 부등식',  short:'방정식',    note:'6~9번'},
  {k:'h_geo', track:'high',lbl:'도형과 기하',      short:'도형',      note:'10~14번'},
  {k:'h_set', track:'high',lbl:'집합과 함수',      short:'집합·함수', note:'15~18번'},
  {k:'h_st',  track:'high',lbl:'확률과 통계',      short:'경우의 수', note:'19~20번'},
  {k:'m_num', track:'mid', lbl:'중졸 수와 연산',   short:'수와 연산', note:'중졸'},
  {k:'m_alg', track:'mid', lbl:'중졸 문자와 식',   short:'문자와 식', note:'중졸'},
  {k:'m_fn',  track:'mid', lbl:'중졸 함수',        short:'함수',      note:'중졸'},
  {k:'m_geo', track:'mid', lbl:'중졸 기하',        short:'기하',      note:'중졸'},
  {k:'m_st',  track:'mid', lbl:'중졸 확률과 통계', short:'확률·통계', note:'중졸'},
  {k:'calc',  track:'base',lbl:'기초 연산',        short:'연산',      note:'나눗셈·약수'},
  {k:'etc',   track:'etc', lbl:'분류 안 됨',       short:'기타',      note:''},
];
var LD_AREA=Object.fromEntries(LD_AREAS.map(a=>[a.k,a]));

var LD_MIN_Q=5;        // 이보다 적게 푼 영역은 색을 칠하지 않는다 (정답률을 믿기 어려움)
var LD_ALERT_Q=10;     // '먼저 살펴볼 학생' 판단에 필요한 최소 문항 수
var LD_LOG_CAP=50;     // users.logs 에 남는 기록 수 (practice.js · coordDaily.js 의 slice(0,49)+1)
var LD_LONG_REST=30;   // 이보다 오래 쉰 학생은 '먼저 살펴볼 학생' 대신 따로 모아 보여 준다

var LD_HIGH_TYPE={'다항식 계산':'h_poly','방정식과 부등식':'h_eq','도형과 기하':'h_geo','집합과 함수':'h_set','집합과 명제':'h_set','확률과 통계':'h_st'};
var LD_MID_TYPE={'수와 연산':'m_num','문자와 식':'m_alg','함수':'m_fn','기하':'m_geo','확률과 통계':'m_st'};

/* 영역 이름이 아니라 유형 이름만 남은 기록(좌표 · 기하 · 숙제)을 영역으로 옮기는 표 — 위에서부터 먼저 맞는 것 */
var LD_HIGH_TOPIC=[
  [/^(유리함수|무리함수|합성함수|역함수)|집합|명제|(충분|필요)조건/,'h_set'],
  [/^이차함수( 최|$)|이차방정식 (근과|중근|판별식)|두 근→|삼차방정식|사차방정식|연립부등식|이차부등식|절댓값 부등식|복소수/,'h_eq'],
  [/^(원$|원의 방정식|원의 대칭)|좌표 읽기|평행이동$|대칭이동|내분점|중점$|두 점 거리|점↔직선|거리|직선/,'h_geo'],
  [/다항식 사칙|항등식|나머지 정리|나누어떨어지는|조립제법/,'h_poly'],
  [/순열|조합|여사건|경우의 수\(/,'h_st'],
];
var LD_MID_TOPIC=[
  [/소인수분해|^절댓값$|순환소수|유한소수|지수법칙|수의 대소|정수의 계산/,'m_num'],
  [/식의 값|일차방정식|일차부등식|문자를 사용한|다항식의 전개|제곱근|^이차방정식$/,'m_alg'],
  [/일차함수|이차함수 그래프|사분면|그래프 해석|연립방정식의 그래프/,'m_fn'],
  [/삼각|닮음|피타고라스|원주각|원의 접선|원의 현|부채꼴|회전체|다면체|평행선/,'m_geo'],
  [/도수|줄기|확률|경우의 수|중앙값|최빈값|평균|표준편차/,'m_st'],
];

var LD_BOTH=['인수분해','연립방정식','확률'];

function ldArea(q,logType){
  const m=(q&&q.meta)||{},cat=String(m.category||''),lt=String(logType||'');
  const type=m.area||m.type||'';                       // m.area : 숙제 기록 (student/homework.js)
  if(m.level==='middle'||m.diff==='중졸'||/^mid_/.test(cat))return LD_MID_TYPE[type]||'etc';
  if(cat==='math'||cat==='div'||type==='연산')return'calc';
  if(LD_HIGH_TYPE[type]&&!/중졸/.test(lt))return LD_HIGH_TYPE[type];
  if(/중졸/.test(lt)&&LD_MID_TYPE[type])return LD_MID_TYPE[type];
  const t=String(q.topic||m.type||'');
  /* 같은 이름이 중졸·고졸 양쪽에 있는 유형(LD_BOTH)은 숙제 기록만으로는 가릴 수 없어 '분류 안 됨'에 둔다 */
  if(!LD_BOTH.includes(t)){
    for(const[re,k]of LD_HIGH_TOPIC)if(re.test(t)&&!/^(일차함수|삼각)|평행선|연립방정식의 그래프/.test(t))return k;
    for(const[re,k]of LD_MID_TOPIC)if(re.test(t))return k;
  }
  if(cat==='stat')return'h_st';
  if(/나눗셈|약수/.test(lt))return'calc';
  return'etc';
}

/* 세부 유형 이름 — 영역 이름만 남은 예전 모의고사 기록은 null ('세부 유형 기록 없음') */
function ldTopic(q,logType){
  const m=(q&&q.meta)||{};
  if(q.topic)return String(q.topic).trim();
  if(m.category==='math'||m.category==='div'||m.type==='연산')return String(logType||'기초 연산');
  if(m.type&&!LD_HIGH_TYPE[m.type]&&!LD_MID_TYPE[m.type])return String(m.type).trim();
  return null;
}

function ldAddDays(date,n){
  const[y,m,d]=String(date).split('-').map(Number);const x=new Date(y,m-1,d+n);
  return`${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`;
}
function ldGap(from,to){
  const p=s=>{const[y,m,d]=String(s).split('-').map(Number);return Date.UTC(y,m-1,d);};
  return Math.round((p(to)-p(from))/86400000);
}

/* 학생 한 명의 기록 → 같은 기록이 두 번 저장된 것은 한 번만 센다 (월간 기록지와 같은 기준) */
function ldLogs(student){
  const seen=new Set();
  return(student.logs||[]).filter(l=>{
    if(!l||!l.date)return false;
    const k=[l.date,l.time,l.type,l.score,(l.questions||[]).length].join('|');
    if(seen.has(k))return false;seen.add(k);return true;
  });
}
/* 기록 → 문항 목록 {q, ok, blank, date, time, area, topic, logType, name} */
function ldItems(logs,name){
  return logs.flatMap(l=>(l.questions||[]).filter(Boolean).map(q=>({q,ok:!!q.isOk,blank:!q.isOk&&q.uAns==='미입력',
    date:String(l.date).slice(0,10),time:l.time||'',area:ldArea(q,l.type),topic:ldTopic(q,l.type),logType:l.type||'',name})));
}
function ldTally(items){
  const n=items.length,ok=items.filter(x=>x.ok).length;
  return{n,ok,wrong:n-ok,blank:items.filter(x=>x.blank).length,rate:n?Math.round(ok/n*100):null};
}
function ldGroup(items,key){
  const m=new Map();items.forEach(x=>{const k=x[key];if(!m.has(k))m.set(k,[]);m.get(k).push(x);});return m;
}
/* 세부 유형별 묶음 — 틀린 문항이 많은 순 */
function ldTopics(items){
  return[...ldGroup(items,'topic')].map(([topic,xs])=>{
    const wrongs=xs.filter(x=>!x.ok);
    return{topic,...ldTally(xs),wrongs,wrongDays:new Set(wrongs.map(x=>x.date)).size,names:[...new Set(wrongs.map(x=>x.name))]};
  }).sort((a,b)=>b.wrong-a.wrong||a.rate-b.rate);
}

/* 학생 한 명 · 최근 days일 요약. today 는 'YYYY-MM-DD' */
function ldSummary(student,days,today){
  const name=student.name||student.id,logs=ldLogs(student);
  const from=ldAddDays(today,1-days),prevFrom=ldAddDays(from,-days);
  const inP=(l,a,b)=>{const d=String(l.date).slice(0,10);return d>=a&&d<=b;};
  const curLogs=logs.filter(l=>inP(l,from,today)),prevLogs=logs.filter(l=>inP(l,prevFrom,ldAddDays(from,-1)));
  const items=ldItems(curLogs,name),prevItems=ldItems(prevLogs,name);
  const dates=logs.map(l=>String(l.date).slice(0,10)).sort();
  const last=dates.length?dates[dates.length-1]:null;
  /* 기록은 50개까지만 남는다 — 직전 기간이 잘려 나갔을 수 있으면 비교하지 않는다 */
  const capped=(student.logs||[]).length>=LD_LOG_CAP,oldest=dates[0]||today;
  const cutCur=capped&&oldest>from,cutPrev=capped&&oldest>prevFrom;
  const cur=ldTally(items),prev=ldTally(prevItems);
  const comparable=!cutPrev&&cur.n>=LD_ALERT_Q&&prev.n>=LD_ALERT_Q;
  const areas=[...ldGroup(items,'area')].map(([k,xs])=>{
    const p=ldTally(prevItems.filter(x=>x.area===k));
    return{k,...ldTally(xs),items:xs,delta:!cutPrev&&xs.length>=LD_MIN_Q&&p.n>=LD_MIN_Q?ldTally(xs).rate-p.rate:null};
  }).sort((a,b)=>LD_AREAS.findIndex(x=>x.k===a.k)-LD_AREAS.findIndex(x=>x.k===b.k));
  const repeats=ldTopics(items).filter(t=>t.topic&&t.wrongDays>=2&&t.wrong>=3&&t.rate<60);
  const hard=[...curLogs].sort((a,b)=>`${b.date} ${b.time||''}`.localeCompare(`${a.date} ${a.time||''}`)).slice(0,3).filter(l=>l.feeling==='hard').length;
  return{student,name,days,from,items,cur,prev,delta:comparable?cur.rate-prev.rate:null,
    sessions:curLogs.length,studyDays:new Set(curLogs.map(l=>String(l.date).slice(0,10))).size,
    sec:curLogs.reduce((s,l)=>s+estimateActiveTime(l.totalSec,(l.questions||[]).length).activeSec,0),
    areas,areaMap:Object.fromEntries(areas.map(a=>[a.k,a])),repeats,hard,last,gap:last?ldGap(last,today):null,cutCur};
}

/* 먼저 살펴볼 까닭 — 숫자가 그대로 드러나는 문장으로. w 가 클수록 먼저 */
function ldReasons(s){
  const r=[];
  if(s.gap!=null&&s.gap>=7&&s.gap<=LD_LONG_REST)r.push({w:30+s.gap,t:`${s.gap}일째 학습 기록이 없습니다`});
  if(s.delta!=null&&s.delta<=-15)r.push({w:40-s.delta,t:`정답률이 ${s.prev.rate}%에서 ${s.cur.rate}%로 내려갔습니다`});
  if(s.repeats[0])r.push({w:35+s.repeats[0].wrong,t:`'${s.repeats[0].topic}'${ldJosa(s.repeats[0].topic)} ${s.repeats[0].wrongDays}일에 걸쳐 ${s.repeats[0].wrong}번 틀렸습니다`});
  const weak=s.areas.filter(a=>a.k!=='etc'&&a.n>=LD_ALERT_Q&&a.rate<60).sort((a,b)=>a.rate-b.rate)[0];
  if(weak)r.push({w:30+(60-weak.rate)/2,t:`${LD_AREA[weak.k].lbl} ${weak.n}문항 중 ${weak.ok}문항 정답입니다`});
  if(s.hard>=2)r.push({w:25,t:`최근 세 번 중 ${s.hard}번 '어려웠어요'를 골랐습니다`});
  return r.sort((a,b)=>b.w-a.w);
}
/* '유형 이름'을/를 — 한글이 아니거나 괄호로 끝나면 마지막 한글 글자를 본다 */
function ldJosa(word){
  const m=String(word).match(/[가-힣](?=[^가-힣]*$)/);
  return m&&(m[0].charCodeAt(0)-0xAC00)%28?'을':'를';
}

/* 반 전체 : 요약 목록 → 먼저 볼 학생 · 나아진 학생 · 기록 없는 학생 · 영역 합계 */
function ldClass(students,days,today){
  const all=students.map(s=>ldSummary(s,days,today));
  const active=all.filter(s=>s.cur.n>0).sort((a,b)=>a.name.localeCompare(b.name));
  const items=active.flatMap(s=>s.items);
  const alerts=all.map(s=>({s,reasons:ldReasons(s)})).filter(x=>x.reasons.length)
    .sort((a,b)=>b.reasons.reduce((t,r)=>t+r.w,0)-a.reasons.reduce((t,r)=>t+r.w,0));
  const risen=active.filter(s=>s.delta!=null&&s.delta>=10).sort((a,b)=>b.delta-a.delta);
  const rest=all.filter(s=>!s.cur.n).sort((a,b)=>(a.gap==null?9999:a.gap)-(b.gap==null?9999:b.gap));
  const areas=Object.fromEntries([...ldGroup(items,'area')].map(([k,xs])=>[k,{k,...ldTally(xs),items:xs}]));
  return{all,active,alerts,risen,rest,items,total:ldTally(items),areas};
}
