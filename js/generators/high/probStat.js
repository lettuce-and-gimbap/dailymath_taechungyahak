// === js/generators/high/probStat.js ===
/* --------------------------------------------------------------------
   고졸 ⑤ 확률과 통계
   순열 · 조합 · 이어지는 길(곱의 법칙) · 두 수의 합(합의 법칙)
   -------------------------------------------------------------------- */

/* ════════════════════════════════════════════════
   ⑤ 경우의 수 — 기출 19·20번에 나온 4가지 꼴만 (2026-12-25 대조)
   확률·여사건은 고졸 기출에 한 번도 없어 뺐다. 곱의 법칙은 2023-2회 '길', 합의 법칙은 2025-1회 '합이 배수' 꼴로만 낸다.
   ════════════════════════════════════════════════ */
function genMockProbStat(requestedType){

  /* 12회분에서 19번은 거의 순열, 20번은 모두 조합이라 두 유형을 주로 낸다 */
  const TYPE=Number.isInteger(requestedType)&&requestedType>=0&&requestedType<4?requestedType:pick([0,0,0,0,1,1,1,1,1,2,3]);

  // ── 0 순열 ──
  if(TYPE===0){
    const pCtxs=[
      (n,r)=>`서로 다른 ${n}장의 글자 카드 중에서 ${r}장을 골라 일렬로 나열하는 경우의 수는?`,
      (n,r)=>`서로 다른 ${n}개의 경기 종목 중에서 ${r}개를 골라 순서대로 나열하는 경우의 수는?`,
      (n,r)=>`${n}명의 학생 중에서 ${r}명을 뽑아 일렬로 세우는 경우의 수는?`,
      (n,r)=>`서로 다른 ${n}점의 작품 중에서 ${r}점을 골라 일렬로 나열하는 경우의 수는?`,
      (n,r)=>`서로 다른 ${n}곳 중에서 ${r}곳을 골라 여행할 순서를 정하는 경우의 수는? (단, 한 번 여행한 곳은 다시 가지 않는다.)`,
      (n,r)=>`서로 다른 ${n}장의 한국 문화 카드 중에서 ${r}장을 골라 일렬로 나열하는 경우의 수는?`,
      (n,r)=>`서로 다른 ${n}종류의 채소 모종 중에서 ${r}개를 골라 화분에 하나씩 심는 순서를 정하는 경우의 수는?`,
      (n,r)=>`${n}개의 팀 중에서 ${r}개 팀을 뽑아 1위·2위를 정하는 경우의 수는?`,
      (n,r)=>`야학 학생 ${n}명 중에서 반장 1명과 부반장 1명을 뽑는 경우의 수는?`,
      (n,r)=>`서로 다른 ${n}개의 전통 놀이 중에서 ${r}개를 골라 체험할 순서를 정하는 경우의 수는?`,
      (n,r)=>`서로 다른 ${n}권의 책 중에서 ${r}권을 골라 책꽂이에 일렬로 꽂는 경우의 수는?`,
      (n,r)=>`합창 대회에 나온 ${n}개 반 중에서 ${r}개 반을 골라 공연 순서를 정하는 경우의 수는?`,
      (n,r)=>`서로 다른 ${n}가지 색 중에서 ${r}가지를 골라 깃발의 위·아래 칸을 칠하는 경우의 수는? (단, 위·아래 칸은 서로 다른 색으로 칠한다.)`,
      (n,r)=>`서로 다른 ${n}곳의 체험 부스 중에서 ${r}곳을 골라 방문할 순서를 정하는 경우의 수는?`,
      (n,r)=>`${n}명의 달리기 선수 중에서 금메달과 은메달을 받을 선수를 정하는 경우의 수는?`,
    ];
    const safeOpts=[[3,2],[4,2],[5,2]];
    const[n,r]=dealPick('ps_perm_nr',safeOpts);
    let pnr=1;for(let i=n;i>n-r;i--)pnr*=i;
    const wrongs=[pnr+2,pnr-2,pnr+r*2].filter(w=>w>0&&w!==pnr).slice(0,3).map(String);
    const{choices,answer}=makeChoices(String(pnr),wrongs);
    const pSteps=[];for(let i=n;i>n-r;i--)pSteps.push(`${i}`);
    return{topic:'순열',q:dealPick('ps_perm_ctx',pCtxs)(n,r),choices,answer,graph:{type:'menu',groups:[['선택 가능한 항목',Array.from({length:n},(_,i)=>String.fromCharCode(65+i))]]},meta:{category:'stat',type:'확률과 통계',diff:'기초'},
      sol:[`순열 P(n,r): n개 중 r개를 골라 순서대로 나열하는 경우의 수입니다.`,`P(${n},${r}) = ${pSteps.join('×')} = ${pnr}`,`(순서가 다르면 다른 경우로 셉니다.)`]};
  }

  // ── 1 조합 ──
  if(TYPE===1){
    const cCtxs=[
      (n,r)=>`서로 다른 ${n}개의 민속놀이 중에서 ${r}개를 선택하는 경우의 수는?`,
      (n,r)=>`${n}종류의 꽃 중에서 서로 다른 ${r}종류를 선택하는 경우의 수는?`,
      (n,r)=>`${n}가지 방과 후 프로그램 중에서 서로 다른 ${r}가지를 선택하는 경우의 수는?`,
      (n,r)=>`아이스크림 토핑 ${n}종류 중에서 서로 다른 ${r}가지를 선택하는 경우의 수는?`,
      (n,r)=>`서로 다른 ${n}개의 수학 진로 과목 중에서 ${r}과목을 선택하는 경우의 수는?`,
      (n,r)=>`서로 다른 ${n}종류의 잡곡 중에서 ${r}종류를 선택하는 경우의 수는?`,
      (n,r)=>`서로 다른 ${n}개의 문화 센터 프로그램 중에서 ${r}개를 선택하는 경우의 수는?`,
      (n,r)=>`${n}명의 후보 중에서 대표 ${r}명을 뽑는 경우의 수는?`,
      (n,r)=>`서로 다른 ${n}가지 색 중에서 ${r}가지를 골라 사용하는 경우의 수는?`,
      (n,r)=>`김밥 재료 ${n}가지 중에서 서로 다른 ${r}가지를 골라 넣는 경우의 수는?`,
      (n,r)=>`서로 다른 ${n}종류의 꽃씨 중에서 ${r}종류를 골라 화단에 심는 경우의 수는?`,
      (n,r)=>`야학 동아리 ${n}개 중에서 서로 다른 ${r}개에 가입하는 경우의 수는?`,
      (n,r)=>`서로 다른 ${n}곡의 노래 중에서 합창 대회에서 부를 ${r}곡을 고르는 경우의 수는?`,
      (n,r)=>`${n}명의 학생 중에서 청소 당번 ${r}명을 뽑는 경우의 수는?`,
      (n,r)=>`서로 다른 ${n}가지 과일 중에서 ${r}가지를 골라 과일 바구니를 만드는 경우의 수는?`,
      (n,r)=>`서로 다른 ${n}개의 견학 장소 중에서 ${r}곳을 고르는 경우의 수는?`,
    ];
    const safeCombs=[[4,2],[5,2],[6,2],[4,3],[5,3],[6,3]];
    const[n,r]=dealPick('ps_comb_nr',safeCombs);
    let cnr=1;for(let i=0;i<r;i++)cnr=Math.round(cnr*(n-i)/(i+1));
    if(cnr>20)cnr=10;
    const wrongs=[cnr+2,cnr-2,cnr+4].filter(w=>w>0&&w!==cnr).slice(0,3).map(String);
    const{choices,answer}=makeChoices(String(cnr),wrongs);
    const cNum=[];const cDen=[];for(let i=0;i<r;i++){cNum.push(n-i);cDen.push(i+1);}
    return{topic:'조합',q:dealPick('ps_comb_ctx',cCtxs)(n,r),choices,answer,graph:{type:'menu',groups:[['선택 가능한 항목',Array.from({length:n},(_,i)=>String.fromCharCode(65+i))]]},meta:{category:'stat',type:'확률과 통계',diff:'기초'},
      sol:[`조합 C(n,r): n개 중 r개를 순서 없이 선택하는 경우의 수입니다.`,`C(${n},${r}) = (${cNum.join('×')}) ÷ (${cDen.join('×')}) = ${cnr}`,`(순서가 달라도 같은 선택이므로, 순열값을 r!로 나눕니다.)`]};
  }

  // ── 2 경우의 수 — 이어지는 길 (곱의 법칙, 기출 2023-2회 19번) ──
  if(TYPE===2){
    const routes=[
      ['등산로의 입구','쉼터','전망대'],['집','시장','야학'],['학교','도서관','공원'],['버스 정류장','우체국','은행'],
      ['공원 입구','연못','정자'],['마을 회관','다리','약수터'],['기차역','호텔','바닷가'],['산 아래 주차장','절','산꼭대기'],
    ];
    const[A,B,C]=dealPick('ps_road_place',routes),[a,b]=dealPick('ps_road_ab',[[2,3],[3,2],[2,4],[4,2],[3,3],[3,4],[4,3],[2,5],[5,2]]);
    const ans=a*b;
    const{choices,answer}=makeChoices(String(ans),[...new Set([a+b,ans+1,ans-1,ans+2])].filter(v=>v!==ans).slice(0,3).map(String));
    return{topic:'경우의 수(길)',q:`그림과 같이 ${A}에서 ${B}까지 가는 길은 ${a}가지, ${B}에서 ${C}까지 가는 길은 ${b}가지가 있다. ${A}에서 ${B}${_josa(B,'을','를')} 거쳐 ${C}까지 길을 따라 가는 경우의 수는?`,choices,answer,
      graph:{type:'route',places:[A,B,C],ways:[a,b]},meta:{category:'stat',type:'확률과 통계',diff:'기초'},
      sol:[`앞길 하나를 고를 때마다 뒷길을 ${b}가지씩 고를 수 있습니다.`,`이어서 일어나는 일의 경우의 수는 곱합니다 (곱의 법칙).`,`${a} × ${b} = ${ans}`]};
  }

  // ── 3 경우의 수 — 두 수의 합이 배수 (합의 법칙, 기출 2025-1회 19번) ──
  const[n1,n2,m]=dealPick('ps_sum_mult',[[3,4,3],[4,4,3],[4,5,3],[3,5,4],[4,4,4],[4,5,4],[5,5,4],[4,5,5],[5,5,5],[3,6,3]]);
  const rows=[];
  for(let t=m;t<=n1+n2;t+=m){const ps=[];for(let i=1;i<=n1;i++)if(t-i>=1&&t-i<=n2)ps.push(`(${i}, ${t-i})`);if(ps.length)rows.push([t,ps]);}
  const ans=rows.reduce((v,r)=>v+r[1].length,0);
  const{choices,answer}=makeChoices(String(ans),[ans+1,ans-1,ans+2].filter(v=>v>0).map(String));
  const nums=n=>Array.from({length:n},(_,i)=>String(i+1));
  return{topic:'경우의 수(합의 법칙)',q:`상자 A에는 1부터 ${n1}까지, 상자 B에는 1부터 ${n2}까지의 자연수가 하나씩 적힌 카드가 들어 있다. 두 상자에서 카드를 한 장씩 꺼낼 때, 두 수의 합이 ${m}의 배수가 되는 경우의 수는?`,choices,answer,
    graph:{type:'menu',groups:[['상자 A',nums(n1)],['상자 B',nums(n2)]]},meta:{category:'stat',type:'확률과 통계',diff:'기초'},
    sol:[`두 수의 합이 될 수 있는 ${m}의 배수는 ${rows.map(r=>r[0]).join(', ')}입니다.`,...rows.map(r=>`합이 ${r[0]} : ${r[1].join(', ')} → ${r[1].length}가지`),
      `동시에 일어나지 않으므로 더합니다 (합의 법칙) : ${rows.map(r=>r[1].length).join(' + ')} = ${ans}`]};
}
