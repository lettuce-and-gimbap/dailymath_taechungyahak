// === js/generators/high/setFunction.js ===
/* --------------------------------------------------------------------
   고졸 ④ 집합과 함수
   집합 · 명제 · 합성/역함수 · 유리함수 · 무리함수
   -------------------------------------------------------------------- */

/* ════════════════════════════════════════════════
   ④ 집합과 함수 영역 — 11개 세부유형 완전 분석
   2023~2026 Q15~Q18 전 패턴 커버
   ════════════════════════════════════════════════ */

// 4-1. 집합 원소 나열 연산 (합/교/차집합)  (기출 Q15 패턴A)
function gen_set_elements(){
  const base=[1,2,3,4,5,6,7,8,9];
  const A=shuffle([...base]).slice(0,randInt(3,5)).sort((a,b)=>a-b);
  const B=shuffle([...base]).slice(0,randInt(3,4)).sort((a,b)=>a-b);
  const op=pick(['∪','∩','A−B','B−A']);
  let result,qText;
  if(op==='∪'){result=[...new Set([...A,...B])].sort((a,b)=>a-b);qText='A∪B';}
  else if(op==='∩'){result=A.filter(x=>B.includes(x));qText='A∩B';}
  else if(op==='A−B'){result=A.filter(x=>!B.includes(x));qText='A−B';}
  else{result=B.filter(x=>!A.includes(x));qText='B−A';}
  if(result.length===0)return gen_set_elements();
  const fmt=l=>`{${l.join(', ')}}`,correct=fmt(result);
  /* 오답 : 다른 연산의 결과 · 두 집합 · 원소를 하나 빠뜨린 것 (모두 작은 수부터, 같은 원소는 한 번만) */
  const uni=[...new Set([...A,...B])].sort((a,b)=>a-b),inter=A.filter(x=>B.includes(x)),dA=A.filter(x=>!B.includes(x)),dB=B.filter(x=>!A.includes(x));
  const wrongs=[...new Set([...shuffle([uni,inter,dA,dB]),...shuffle([A,B,result.slice(1),result.slice(0,-1)])].filter(l=>l.length).map(fmt))].filter(w=>w!==correct);
  const left=n=>inter.length?`${n}에서 겹치는 원소 ${inter.join(', ')} 빼기 → ${correct}`:`겹치는 원소가 없으므로 ${n}의 원소가 모두 남음 → ${correct}`;
  const{choices,answer}=makeChoices(correct,wrongs.slice(0,3));
  const opDesc={'∪':'합집합(∪): A 또는 B에 속하는 원소 모두 모읍니다.','∩':'교집합(∩): A와 B 모두에 속하는 원소만 남깁니다.','A−B':'차집합(A−B): A에 있고 B에 없는 원소만 남깁니다.','B−A':'차집합(B−A): B에 있고 A에 없는 원소만 남깁니다.'};
  return{topic:'집합 원소연산',q:`두 집합 A={${A.join(', ')}}, B={${B.join(', ')}}에 대하여 ${qText}는?`,choices,answer,meta:{category:'set',type:'집합과 함수',diff:'기초'},
    sol:[
      opDesc[op],
      `A={${A.join(', ')}}, B={${B.join(', ')}}`,
      op==='∪'?`A∪B = A와 B의 원소를 합치고 중복 제거: ${correct}`
      :op==='∩'?`A∩B = 둘 다 있는 원소: ${A.filter(x=>B.includes(x)).join(', ')||'없음'} → ${correct}`
      :left(op==='A−B'?'A':'B'),
      `따라서 ${qText} = ${correct}입니다.`
    ]};
}

// 4-2. 집합 개수 n(A op B)  (기출 Q15 패턴B)
function gen_set_count(){
  /* 원소는 수(대부분) 또는 글자 a~g (2026-2회 {a, b}, {b, c, d}) */
  const base=Math.random()<0.3?['a','b','c','d','e','f','g']:[1,2,3,4,5,6,7,8,9,10],by=(x,y)=>base.indexOf(x)-base.indexOf(y);
  const A=shuffle([...base]).slice(0,randInt(2,5)).sort(by);
  const B=shuffle([...base]).slice(0,randInt(3,5)).sort(by);
  const unionN=[...new Set([...A,...B])].length;
  const interN=A.filter(x=>B.includes(x)).length;
  const diffABN=A.filter(x=>!B.includes(x)).length;
  const op=pick(['∪','∩','A-B']);
  const ans=op==='∪'?unionN:op==='∩'?interN:diffABN;
  if(ans<1)return gen_set_count();
  const qText=op==='A-B'?'n(A−B)':`n(A${op}B)`;
  const{choices,answer}=makeChoices(String(ans),[ans+1,Math.max(0,ans-1),ans+2].filter(w=>w!==ans&&w>=0).slice(0,3).map(String));
  const inter=A.filter(x=>B.includes(x));
  return{topic:'집합 개수',q:`두 집합 A={${A.join(', ')}}, B={${B.join(', ')}}에 대하여 ${qText}의 값은?`,choices,answer,meta:{category:'set',type:'집합과 함수',diff:'기초'},
    sol:op==='∪'?[
      `n(A∪B) = A 또는 B에 속하는 원소의 개수입니다.`,
      `A∪B = {${[...new Set([...A,...B])].sort(by).join(', ')}}`,
      `원소의 개수 = ${ans}입니다.`
    ]:op==='∩'?[
      `n(A∩B) = A와 B 모두에 속하는 원소의 개수입니다.`,
      `A∩B = ${inter.length?`{${inter.join(', ')}}`:'∅'}`,
      `원소의 개수 = ${ans}입니다.`
    ]:[
      `n(A−B) = A에 있고 B에 없는 원소의 개수입니다.`,
      `A−B = ${A.every(x=>B.includes(x))?'∅':`{${A.filter(x=>!B.includes(x)).join(', ')}}`}`,
      `원소의 개수 = ${ans}입니다.`
    ]};
}

// 4-3. n(A∪B)+n(A∩B) 유형  (기출 Q14/Q15: 2024-1, 2025-1)
function gen_set_union_inter_sum(){
  const base=[1,2,3,4,5,6,7,8,9,10];
  const A=shuffle([...base]).slice(0,randInt(3,5)).sort((a,b)=>a-b);
  const B=shuffle([...base]).slice(0,randInt(3,5)).sort((a,b)=>a-b);
  const unionN=[...new Set([...A,...B])].length;
  const interN=A.filter(x=>B.includes(x)).length;
  const ans=unionN+interN;
  const{choices,answer}=makeChoices(String(ans),[ans+1,ans-1,ans+2].filter(w=>w!==ans).map(String));
  const interArr=A.filter(x=>B.includes(x));
  const unionArr=[...new Set([...A,...B])].sort((a,b)=>a-b);
  return{topic:'합집합+교집합 개수',q:`두 집합 A={${A.join(', ')}}, B={${B.join(', ')}}에 대하여 n(A∪B)+n(A∩B)의 값은?`,choices,answer,meta:{category:'set',type:'집합과 함수',diff:'기초'},
    sol:[
      `n(A∪B)+n(A∩B)를 각각 구해서 더합니다.`,
      `A∪B = {${unionArr.join(', ')}} → n(A∪B) = ${unionN}`,
      `A∩B = ${interArr.length?`{${interArr.join(', ')}}`:'∅'} → n(A∩B) = ${interN}`,
      `n(A∪B)+n(A∩B) = ${unionN}+${interN} = ${ans}입니다.`
    ]};
}

// 4-4. 집합 A=B 조건 → 상수 a  (기출 Q15: 2023-1 한 곳 · 2025-2 두 곳)
function gen_set_equal_const(){
  const e=gedPickEqualSet(Math.random),a=e.a,mn=s=>String(s).replace('-','−'),st=l=>`{${l.map(mn).join(', ')}}`;
  const wr=[...new Set([a+1,a-1,a+2,e.two?e.y:e.t,a+3,a+4])].filter(w=>w!==a&&w>0).slice(0,3);
  const{choices,answer}=makeChoices(String(a),wr.map(String));
  return{topic:'집합 상수 구하기',q:`두 집합 A=${st(e.A)}, B=${st(e.B)}에 대하여 A=B일 때, 상수 a의 값은?`,choices,answer,meta:{category:'set',type:'집합과 함수',diff:'기초'},
    sol:[`A=B이면 두 집합의 원소가 똑같아야 합니다.`,
      ...(e.two?[`두 집합에 모두 있는 ${e.c} 말고 나머지 원소끼리 맞추면 a−${e.e}=${e.x} 이므로 a=${a}`,`확인 : a+${e.d}=${a}+${e.d}=${e.y} 도 맞습니다.`]
        :[`두 집합에 모두 있는 수를 지우면 A에는 ${mn(e.expr)}, B에는 ${e.t}만 남습니다. → ${mn(e.expr)}=${e.t}`]),
      `따라서 a=${a}입니다.`]};
}

// 4-5. 진리집합  (기출 Q16: 2023-2 "전체집합이 …일 때, 다음 조건의 진리집합은?")
function gen_truth_set(){
  const g=gedPickTruth(Math.random),fmt=arr=>`{${arr.join(', ')}}`;
  const{choices,answer}=makeChoices(fmt(g.T),g.wrong.map(fmt));
  const uText=g.n<=10&&Math.random()<0.6?`{${Array.from({length:g.n},(_,i)=>i+1).join(', ')}}`:`{x|x는 ${g.n} 이하의 자연수}`;
  return{topic:'진리집합',q:`전체집합 U가 ${uText}일 때, 조건 'x는 ${g.word}이다.'의 진리집합은?`,choices,answer,meta:{category:'set',type:'집합과 함수',diff:'기초'},
    sol:[`진리집합은 전체집합의 원소 중에서 조건을 참으로 만드는 것만 모은 집합입니다.`,`1부터 ${g.n}까지의 자연수 중 ${g.word}는 ${g.T.join(', ')}입니다.`,`따라서 진리집합은 ${fmt(g.T)}입니다.`]};
}

// 4-6. 명제의 역/대우  (기출 Q16) — 문장 짝은 logicPool.js 의 GED_IMPLY_V3
// 보기는 기출(2022-1 · 2023-1)처럼 역 · 대우 · '앞이 아니면 뒤가 아니다' · '앞이면 뒤가 아니다'. 원래 명제를 보기로 다시 내지 않는다.
function gen_proposition(){
  const{p,q}=gedPickImply(Math.random),askType=pick(['역','대우']);
  const orig=`${p.c} ${q.e}.`,rev=`${q.c} ${p.e}.`,contra=`${q.nc} ${p.ne}.`,inv=`${p.nc} ${q.ne}.`,neg=`${p.c} ${q.ne}.`;
  const correct=askType==='역'?rev:contra;
  const{choices,answer}=makeChoices(correct,[rev,contra,inv,neg].filter(w=>w!==correct));
  return{topic:`명제의 ${askType}`,q:`명제 '${orig}'의 ${askType==='역'?'역은':'대우는'}?`,choices,answer,meta:{category:'set',type:'집합과 함수',diff:'기초'},
    sol:askType==='역'?[
      `역은 앞과 뒤의 자리만 바꾼 명제입니다. '아니다'로 바꾸지 않습니다.`,
      `앞 '${p.e}'와 뒤 '${q.e}'의 자리를 바꿉니다.`,
      `따라서 역은 '${rev}'입니다.`
    ]:[
      `대우는 앞과 뒤의 자리를 바꾸고, 둘 다 부정한 명제입니다.`,
      `뒤 '${q.e}'를 부정해 앞에 쓰고, 앞 '${p.e}'를 부정해 뒤에 씁니다.`,
      `따라서 대우는 '${contra}'입니다.`
    ]};
}

// 4-7. 필요조건/충분조건/필요충분조건  (기출 : 2025-1회 15번 · 2026-1회 16번)
// 실제 기출은 모두 '일차 조건 p 와 이차 조건 q 의 상수 a' 한 단계짜리다 — 세 꼴과 답은 logicPool.js 의 gedPickCondA
function gen_nec_suff(){
  const g=gedPickCondA(Math.random),{c,a,type}=g,b=g.b,sw=Math.random()<0.5,bs=b<0?`−${-b}`:`+${b}`;
  const p=type==='same'?`x=${c}`:`x−${c}=0`,q=type==='sq'?'x²−a=0':type==='quad'?`x²−ax${bs}=0`:'(x−a)²=0';
  const kind=type==='same'?'필요충분조건':sw?'필요조건':'충분조건';
  const wr=[...new Set(type==='sq'?[2*c,c,a+1,a-1,a+2]:[a+1,a-1,c,a+2,a+3])].filter(w=>w!==a&&w>0).slice(0,3);
  const{choices,answer}=makeChoices(String(a),wr.map(String));
  return{topic:kind,q:`두 조건 'p: ${p}', 'q: ${q}'에 대하여 ${kind==='필요조건'?'q가 p':'p가 q'}이기 위한 ${kind}이 되도록 하는 상수 a의 값은?`,choices,answer,meta:{category:'set',type:'집합과 함수',diff:'기초'},
    sol:type==='same'?[
      `필요충분조건이면 두 조건의 해가 똑같습니다.`,
      `p의 해는 x=${c}이고, q의 해는 x=a 하나뿐입니다.`,
      `따라서 a=${a}입니다.`
    ]:[
      `이 말은 'p이면 q이다'가 참이라는 뜻입니다. 그래서 p의 해를 q에 넣어도 식이 맞아야 합니다.`,
      `p의 해는 x=${c}입니다.`,
      type==='sq'?`이 값을 q에 넣으면 ${c*c}−a=0`:`이 값을 q에 넣으면 ${c*c}−${c}a${bs}=0, ${c}a=${c*c+b}`,
      `따라서 a=${a}입니다.`
    ]};
}

// 4-8. 합성함수 (g∘f)(a)  (기출 Q17 패턴A)
function gen_composite_func(){
  const xBase=randInt(1,3);
  const X=[xBase,xBase+1,xBase+2];
  const yOffset=randInt(1,4);
  const Y=shuffle([xBase+yOffset,xBase+yOffset+1,xBase+yOffset+2,xBase+yOffset+3]).slice(0,3).sort((a,b)=>a-b);
  const zOffset=randInt(2,5);
  const Z=Y.map((y,i)=>y+zOffset+i);
  const fPerm=shuffle([0,1,2]),gPerm=shuffle([0,1,2]);
  const f=X.map((x,i)=>[x,Y[fPerm[i]]]);
  const g=Y.map((y,i)=>[y,Z[gPerm[i]]]);
  const inp=pick(X);
  const fx=f.find(([x])=>x===inp)[1];
  const gfx=g.find(([y])=>y===fx)[1];
  const fStr=f.map(([x,y])=>`${x}→${y}`).join(', ');
  const gStr=g.map(([y,z])=>`${y}→${z}`).join(', ');
  const{choices,answer}=makeChoices(String(gfx),[gfx+1,gfx-1,gfx+2,fx].filter(w=>w!==gfx).slice(0,3).map(String));
  return{topic:'합성함수',q:`그림과 같이 두 함수 f: X→Y, g: Y→Z가 있을 때, (g∘f)(${inp})의 값은?`,choices,answer,
    graph:{type:'composite_map',X,Y,Z,f_map:f,g_map:g,inp,fx,gfx},
    meta:{category:'func',type:'집합과 함수',diff:'기초'},
    sol:[
      `(g∘f)(${inp})는 f를 먼저 적용한 뒤, 그 결과에 g를 적용합니다.`,
      `1단계 — f(${inp}): 그림에서 X의 ${inp}이 Y의 어디로 가는지 화살표를 따라갑니다. ${inp}→${fx}이므로 f(${inp})=${fx}`,
      `2단계 — g(${fx}): Y의 ${fx}이 Z의 어디로 가는지 화살표를 따라갑니다. ${fx}→${gfx}이므로 g(${fx})=${gfx}`,
      `따라서 (g∘f)(${inp}) = g(f(${inp})) = g(${fx}) = ${gfx}입니다.`
    ]};
}

// 4-9. 역함수 f⁻¹(a) — 화살표 그림형만  (기출 Q17 패턴B)
// ※ 2023년 2회, 2025년 1·2회, 2026년 1회 기출: 항상 그림(다이어그램)형으로 출제
function gen_inverse_func(){
  const domStart=randInt(1,3);
  const X=[domStart,domStart+1,domStart+2,domStart+3];
  const slope=pick([2,3]),intercept=pick([-1,0,1,2]);
  const f=X.map(x=>[x,slope*x+intercept]);
  const[xV,fxV]=pick(f);
  const Yvals=f.map(([,y])=>y);
  const{choices,answer}=makeChoices(String(xV),[xV+1,xV-1<domStart?xV+2:xV-1,fxV].filter(w=>w!==xV&&w>0).slice(0,3).map(String));
  return{
    topic:'역함수',
    q:`함수 f : X → Y가 그림과 같을 때, f⁻¹(${fxV})의 값은? (단, f⁻¹는 f의 역함수)`,
    choices,answer,
    meta:{category:'func',type:'집합과 함수',diff:'기초'},
    graph:{type:'inverse_map',X,Y:Yvals,f_map:f,ask_y:fxV,ans_x:xV},
    sol:[
      `f⁻¹(${fxV})은 'f를 거치면 ${fxV}가 되는 x'를 거꾸로 찾으라는 뜻입니다.`,
      `즉, f(x)=${fxV}가 되는 x를 그림에서 찾습니다. 화살표가 ${fxV}로 도착하는 출발점을 봅니다.`,
      `${xV} → ${fxV}이므로 f(${xV})=${fxV}입니다.`,
      `따라서 f⁻¹(${fxV})=${xV}입니다.`
    ]
  };
}

// 4-10. 유리함수 점근선 → 상수  (기출 Q18 패턴A: 2021-2, 2022-2, 2023-1, 2026-1)
function gen_rational_asymptote(){
  const p=pick([2,3,4,-2,-3]),q=pick([2,3,4,-1,-2]);
  const k=pick([1,2,-1]);
  const t=pick([1,2,3]);
  const pn=v=>v<0?`(${v})`:`${v}`;
  if(t===1){
    // y=k/(x-a)+b 형태, 점근선 x=a, y=b → a+b 또는 a-b
    const op=pick(['a+b','a-b']);
    const ans=op==='a+b'?p+q:p-q;
    const kStr=k<0?'−':'';const kAbs=Math.abs(k);
    const pStr=p>0?`x−${p}`:`x+${-p}`;
    const qStr=q>=0?`+${q}`:String(q);
    const{choices,answer}=makeChoices(String(ans),[ans+1,ans-1,ans+2,p,q].filter(w=>w!==ans).slice(0,3).map(String));
    return{topic:'유리함수 점근선',q:`유리함수 y=${kStr}${kAbs}/(${pStr})${qStr}의 그래프의 점근선이 x=a, y=b일 때, ${op}의 값은?`,choices,answer,meta:{category:'func',type:'집합과 함수',diff:'기초'},
      graph:{type:'rational',k,p,q},
      sol:[
        `세로 점근선 x=a는 분모를 0으로 만드는 x값, 가로 점근선 y=b는 맨 끝 상수항입니다.`,
        `이 함수의 점근선은 x=${p}, y=${q}이므로 a=${p}, b=${q}입니다.`,
        `${op}=${op==='a+b'?`${p}+${pn(q)}`:`${p}−${pn(q)}`}=${ans}입니다.`
      ]};
  }
  if(t===2){
    // y=1/(x-a)+b가 y=1/x 이동 → a 구하기
    const aV=pick([2,3,4,-2,-3]),bV=pick([3,4,-1,-2]);
    const ans=aV;
    const{choices,answer}=makeChoices(String(ans),[ans+1,ans-1,bV].filter(w=>w!==ans).slice(0,3).map(String));
    const bStr=bV>=0?`+${bV}`:String(bV);
    return{topic:'유리함수 점근선',q:`유리함수 y=1/(x−a)${bStr}의 그래프의 점근선이 두 직선 x=${aV}, y=${bV}일 때, 상수 a의 값은?`,choices,answer,meta:{category:'func',type:'집합과 함수',diff:'기초'},
      graph:{type:'rational',k:1,p:aV,q:bV},
      sol:[
        `세로 점근선 x=a는 분모(x−a)를 0으로 만드는 x값입니다.`,
        `주어진 세로 점근선이 x=${aV}이므로 x=a와 비교합니다.`,
        `따라서 a=${aV}입니다.`
      ]};
  }
  // y=k/(x-a)+b가 y=k/x 이동 → a+b
  const aV=pick([1,2,3,-1,-2]),bV=pick([2,3,4,-1,-2]);
  const ans=aV+bV;
  const kStr=String(Math.abs(k));                 // 분자 (예전에는 '2'+'1/' 가 붙어 21/(x−3) 으로 찍혔다)
  const sign=k<0?'−':'';
  const pStr=aV>0?`x−${aV}`:`x+${-aV}`;
  const bStr=bV>=0?`+${bV}`:String(bV);
  const{choices,answer}=makeChoices(String(ans),[ans+1,ans-1,ans+2].filter(w=>w!==ans).map(String));
  return{topic:'유리함수 평행이동',q:`유리함수 y=${sign}${kStr}/(${pStr})${bStr}의 그래프는 y=${sign}${kStr}/x의 그래프를 x축 방향으로 a만큼, y축 방향으로 b만큼 평행이동한 것이다. 두 상수 a, b에 대하여 a+b의 값은?`,choices,answer,meta:{category:'func',type:'집합과 함수',diff:'기초'},
    graph:{type:'rational',k,p:aV,q:bV},
    sol:[
      `y=k/x를 x축으로 a만큼, y축으로 b만큼 옮기면 분모는 (x−a), 끝에 +b가 붙어 y=k/(x−a)+b가 됩니다.`,
      `주어진 식 y=${sign}${kStr}/(${pStr})${bStr}와 비교하면 a=${aV}, b=${bV}입니다.`,
      `a+b=${aV}+${pn(bV)}=${ans}입니다.`
    ]};
}

// 4-11. 무리함수 평행이동 a+b  (기출 Q18 패턴B: 2021-1, 2022-1, 2023-2, 2024-2, 2025-2)
function gen_radical_translate(){
  const a=pick([1,2,3,4]),b=pick([1,2,3,4,-1,-2]);
  const t=pick([1,2,3]);
  const pn=v=>v<0?`(${v})`:`${v}`;
  if(t===1){
    // y=√(x-a)+b는 y=√x를 x방향 a, y방향 b 이동 → a+b
    const ans=a+b;
    const bStr=b>=0?`+${b}`:String(b);
    const ws=[ans+1,ans-1,a,b,a-b].filter(w=>w!==ans).slice(0,3).map(String);
    const{choices,answer}=makeChoices(String(ans),ws);
    return{topic:'무리함수 평행이동',q:`무리함수 y=√(x−${a})${bStr}의 그래프는 y=√x의 그래프를 x축의 방향으로 a만큼, y축의 방향으로 b만큼 평행이동한 것이다. a+b의 값은?`,choices,answer,meta:{category:'func',type:'집합과 함수',diff:'기초'},
      graph:{type:'radical',a:1,p:a,q:b},
      sol:[
        `y=√x를 x축으로 a만큼, y축으로 b만큼 옮기면 y=√(x−a)+b가 됩니다.`,
        `주어진 식 y=√(x−${a})${bStr}와 비교하면 a=${a}, b=${b}입니다.`,
        `a+b=${a}+${pn(b)}=${ans}입니다.`
      ]};
  }
  if(t===2){
    // a-b 묻기
    const ans2=a-b;
    const bStr2=b>=0?`+${b}`:String(b);
    const{choices,answer}=makeChoices(String(ans2),[ans2+1,ans2-1,ans2+2].filter(w=>w!==ans2).map(String));
    return{topic:'무리함수 평행이동',q:`무리함수 y=√(x−${a})${bStr2}의 그래프는 y=√x의 그래프를 x축의 방향으로 a만큼, y축의 방향으로 b만큼 평행이동한 것이다. 두 상수 a, b에 대하여 a−b의 값은?`,choices,answer,meta:{category:'func',type:'집합과 함수',diff:'기초'},
      graph:{type:'radical',a:1,p:a,q:b},
      sol:[
        `y=√(x−a)+b 꼴과 비교하면 a는 x방향 이동, b는 y방향 이동입니다.`,
        `주어진 식에서 a=${a}, b=${b}입니다.`,
        `a−b=${a}−${pn(b)}=${ans2}입니다.`
      ]};
  }
  // 상수 a의 값 직접 묻기 (시작점)
  const bStr3=b>=0?`+${b}`:String(b);
  const{choices,answer}=makeChoices(String(a),[a+1,a-1<0?a+2:a-1,a+2].filter(w=>w!==a).map(String));
  return{topic:'무리함수 상수',q:`무리함수 y=√(x−a)${bStr3}의 그래프의 시작점이 (${a}, ${b})일 때, 상수 a의 값은?`,choices,answer,meta:{category:'func',type:'집합과 함수',diff:'기초'},
    graph:{type:'radical',a:1,p:a,q:b},
    sol:[
      `무리함수 y=√(x−a)+b의 그래프는 점 (a, b)에서 시작합니다.`,
      `시작점이 (${a}, ${b})이므로 x좌표 a=${a}입니다.`,
      `따라서 상수 a=${a}입니다.`
    ]};
}

// 집합·함수 디스패처 (11개 유형)
function genMockSetFunc(){
  const gens=[[gen_set_elements,5],[gen_set_count,5],[gen_set_union_inter_sum,3],
    [gen_set_equal_const,2],[gen_truth_set,2],[gen_proposition,5],[gen_nec_suff,1],
    [gen_composite_func,4],[gen_inverse_func,5],
    [gen_rational_asymptote,5],[gen_radical_translate,5]];
  return weightedGen(gens.map(([f,w])=>[()=>{try{return f();}catch(e){return gen_set_count();}},w]));
}
// 문제풀이 탭 전용 문항 생성 진입점. MockExamTab/영역 quota/모의고사 상태를 거치지 않는다.
function genPracticeGEDUnitQuestion(unitId,topic){
  const unit=typeof GED_UNITS!=='undefined'&&GED_UNITS.find(u=>u.id===unitId);
  if(!unit)throw new Error(`검정고시 ${topic} 문항 생성기(${unitId})를 찾을 수 없습니다.`);
  for(let i=0;i<30;i++){
    const params=unit.rand(),q=unit.build(params);
    if(!q||q.err||!q.q||!Array.isArray(q.choices)||q.choices.length!==4||!Number.isInteger(q.ans))continue;
    return{...q,topic:params.kind||topic,answer:q.ans,practiceMarkup:true,meta:{category:'set',type:'집합과 명제',diff:'기초'}};
  }
  throw new Error(`검정고시 ${topic} 문항을 만들지 못했습니다.`);
}
function genPracticeSetQuestion(){return genPracticeGEDUnitQuestion('u15','집합');}
function genPracticePropositionQuestion(){return genPracticeGEDUnitQuestion('u16','명제');}
