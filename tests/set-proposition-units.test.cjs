/* 집합(u15)·명제(u16) 생성 검사 : 종류마다 N 번 — 오류 0 · 보기 4개 · 중복 없음 · 정답 번호 일치 · KaTeX 오류 0(KATEX_PATH 를 주면)
   실행 : node tests/set-proposition-units.test.cjs [종류마다 횟수=3000] */
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
process.chdir(path.resolve(__dirname,'..'));
const N=Number(process.argv[2])||3000,katex=process.env.KATEX_PATH?require(process.env.KATEX_PATH):null;
const load=()=>{const c={console,Math};vm.createContext(c);
  for(const f of ['js/core/utils.js','js/generators/shared.js','js/worksheet/gedCore.js','js/generators/high/logicPool.js','js/worksheet/gedUnits.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c,{filename:f});return c;};
const ctx=load(),unit=id=>ctx.GED_UNITS.find(u=>u.id===id);
const texOk=new Set();
const checkTex=h=>{if(!katex)return;for(const m of String(h).matchAll(/data-tex="([^"]*)"/g)){if(texOk.has(m[1]))continue;katex.renderToString(m[1].replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&'),{throwOnError:true});texOk.add(m[1]);}};
/* 문제 글만 보고 정답을 따로 구해 build 의 정답 번호와 견준다 */
const nums=t=>[...t.matchAll(/data-tex="([AB])=\\\{([^"]*?)\\\}"/g)].reduce((o,m)=>(o[m[1]]=m[2].split(',\\ '),o),{});
const plain=h=>String(h).replace(/<span class="tx"[^>]*data-tex="([^"]*)"[^>]*>.*?<\/span>/g,'$1').replace(/<[^>]+>/g,'');
const VAGUE=/((?<!보다 )크다|(?<!보다 )작다|큰 수이다|작은 수이다|도형이다|높은 산이다|긴 강이다|맛있다|재미있다|좋다|예쁘다|아름답다|귀엽다|멋있다|어렵다|쉽다|즐겁다|무겁다)\.$/;
function expected(kind,q0){const q={...q0,q:q0.q.replace(/&lt;/g,'<').replace(/&gt;/g,'>')};
  const S=nums(q.q);
  if(S.A&&S.B&&kind!=='A=B 상수 a'){const A=S.A,B=S.B,I=A.filter(x=>B.includes(x)),U=[...new Set([...A,...B])],D=A.filter(x=>!B.includes(x));
    const n={'n(A∪B) 개수':U.length,'n(A∩B) 개수':I.length,'n(A−B) 개수':D.length,'n(A) 개수':A.length,'n(B) 개수':B.length,'n(A∪B)+n(A∩B)':U.length+I.length}[kind];
    return n!==undefined?String(n):{set:(kind.startsWith('A∪')?U:kind.startsWith('A∩')?I:D).slice().sort().join()};}
  if(kind==='A=B 상수 a'){   // a 에 1~20 을 넣어 두 집합이 정말 같아지는 값이 하나뿐인지 본다
    const at=(l,a)=>l.map(x=>{const m=x.match(/^a([+-]\d+)$/);return m?a+Number(m[1]):Number(x);}).sort((x,y)=>x-y).join();
    const ok=[];for(let a=1;a<=20;a++)if(at(S.A,a)===at(S.B,a)&&new Set(at(S.A,a).split(',')).size===3)ok.push(a);
    assert.equal(ok.length,1,q.q);return String(ok[0]);}
  if(kind==='명제 고르기'){const it=[...q.figure.matchAll(/<div>([ㄱ-ㄹ])\. (.*?)<\/div>/g)];assert.equal(it.length,4);return it.filter(m=>!VAGUE.test(plain(m[2]))).map(m=>m[1]).join(', ');}
  if(kind==='집합 고르기'){const NO=/(큰|유명한|예쁜|맛있는|매운|작은|가까운|귀여운|재미있는|좋은|친절한|착한|잘하는|높은|아름다운|어려운|무거운|비싼) /,no=t=>NO.test(t)&&!/보다/.test(t);
    if(q.figure){const it=[...q.figure.matchAll(/<div>([ㄱ-ㄹ])\. (.*?)<\/div>/g)];assert.equal(it.length,4);return it.filter(m=>!no(m[2])).map(m=>m[1]).join(', ');}
    const y=q.choices.filter(c=>!no(c));assert.equal(y.length,1,q.choices.join());return y[0];}
  if(kind==='진리집합'){const w=plain(q.figure).match(/x는 (.*)이다\./)[1],U=plain(q.q),n=Number((U.match(/는 (\d+) 이하/)||U.match(/(\d+)\\\}/))[1]),d=parseInt(w,10);
    const f=w==='짝수'?x=>x%2===0:w==='홀수'?x=>x%2===1:/배수/.test(w)?x=>x%d===0:x=>d%x===0;
    return{set:Array.from({length:n},(_,i)=>String(i+1)).filter(x=>f(Number(x))).sort().join()};}
  if(kind==='조건과 상수 a'){const c=Number(plain(q.q).match(/p: x[-=](\d+)/)[1]),e=plain(q.q).match(/q: (.*?)=0/)[1],right=[];
    for(let a=1;a<=100;a++){const v=e==='x^2-a'?c*c-a:e==='(x-a)^2'?(c-a)**2:c*c-a*c+Number(e.match(/ax([+-]\d+)/)[1]);if(v===0)right.push(a);}
    assert.equal(right.length,1);return String(right[0]);}
  if(kind==='역'||kind==='대우'){const o=plain(q.q).match(/명제 '(.*?)이면 (.*?)이다\.'/);if(!o)return null;   // 뒤의 '~는' 은 앞에 올 때 '~가'
    const neg=s=>/[=≠]|\\ne/.test(s)?s.replace('=','\\ne '):/>/.test(s)?s.replace('>','\\le '):/</.test(s)?s.replace('<','\\ge '):s+(((s.charCodeAt(s.length-1)-0xAC00)%28)?'이':'가')+' 아니';
    const j=(s,f)=>s.replace(/^(a)(가|는) /,`$1${f} `),p=o[1],r=o[2],N=s=>{const t=neg(s);return / 아니$/.test(t)?[t+'면',t+'다']:[t+'이면',t+'이다'];};
    return kind==='역'?`${j(r,'가')}이면 ${j(p,'는')}이다.`:`${N(j(r,'가'))[0]} ${N(j(p,'는'))[1]}.`;}
  return null;
}
/* 문장 모음 : 같은 문장이 두 번 없는지, 역·대우의 원래 명제가 모두 참인지 */
{const V=ctx.GED_PROP_POOL_V3,S=ctx.GED_SET_POOL_V3,all=[...V.calc,...V.num,...V.shape,...V.fact].map(x=>x[0]).concat(V.size,V.feel,S.yes.map(x=>x[0]),S.no.map(x=>x[0]));
  assert.equal(new Set(all).size,all.length,'문장 모음에 같은 문장이 있음');
  for(const [t,ok] of V.calc){const js=t.slice(2,-2).replace(/\\times/g,'*').replace(/\\div/g,'/').replace(/\^/g,'**').replace(/=/,'===');assert.equal(eval(js),!!ok,t);}
  for(const [t,ok] of V.num){const m=t.match(/^(\d+)[은는] (?:(\d+)(의 배수|의 약수|보다 크|보다 작)|(짝수|홀수|소수))/),a=+m[1],b=+m[2],k=m[3]||m[4];
    const v={'의 배수':a%b===0,'의 약수':b%a===0,'보다 크':a>b,'보다 작':a<b,짝수:a%2===0,홀수:a%2===1,소수:a>1&&![2,3,5,7].some(d=>d<a&&a%d===0)}[k];assert.equal(v,!!ok,t);}
  const I=ctx.GED_IMPLY_V3(),val=(s,x)=>{let m;s=s.replace(/^a는 /,'').replace(/이다$/,'');
    if(m=s.match(/^(\d+)의 배수$/))return x%m[1]===0;if(m=s.match(/^(\d+)의 약수$/))return x>0&&m[1]%x===0;if(s==='짝수')return x%2===0;
    if(m=s.match(/^x([<>])(\d+)$/))return m[1]==='<'?x<m[2]:x>m[2];
    m=s.match(/^(\d*)x([²³⁴]?)(?:\+(\d+))?=(\d+)$/);return m?(m[1]||1)*x**({'²':2,'³':3,'⁴':4}[m[2]]||1)+Number(m[3]||0)===Number(m[4]):null;};
  let n=0;for(const e of [...I.eq,...I.num,...I.ineq])for(let x=-130;x<=130;x++){const a=val(e.p.e,x),b=val(e.q.e,x);if(a===null||b===null)continue;n++;assert(!a||b,e.p.c+' '+e.q.e+' 거짓');}
  console.log(`문장 모음 : 명제 고르기 ${V.calc.length+V.num.length+V.shape.length+V.fact.length+V.size.length+V.feel.length} · 집합 고르기 ${S.yes.length+S.no.length} · 역·대우 짝 ${Object.values(I).reduce((s,a)=>s+a.length,0)} · 중복 0, 참·거짓 표시 확인`);}
for(const id of ['u15','u16']){const u=unit(id),kinds=u.fields[0].sel;
  for(const kind of kinds){const seen=new Set();let checked=0;
    for(let i=0;i<N;i++){
      const p={...u.rand(),kind},q=u.build(p),tag=id+' '+kind+' '+JSON.stringify(p);
      assert(q&&!q.err&&q.q,tag+' '+(q&&q.err));assert.equal(q.choices.length,4,tag);
      assert.equal(new Set(q.choices.map(String)).size,4,tag+' 보기 중복');assert(Number.isInteger(q.ans)&&q.ans>=0&&q.ans<4,tag);
      const right=String(q.choices[q.ans]),shown=q.answerRaw!==undefined?q.answerRaw:q.answerTex;assert.equal(plain(right),plain(shown),tag+' 정답 번호');
      const e=expected(kind,q);if(e!==null){checked++;assert.equal(typeof e==='string'?plain(right).replace(/&lt;/g,'<').replace(/&gt;/g,'>'):plain(right).replace(/[\\{} ]/g,'').split(',').sort().join(),typeof e==='string'?e:e.set,tag+' 따로 구한 정답과 다름');}
      const all=[q.q,q.figure||'',...q.choices,...q.sol].join('');assert(!/undefined|NaN|대우은/.test(all),tag);
      if(katex){checkTex(q.q+(q.figure||'')+q.sol.join(''));if(q.raw)checkTex(q.choices.join(''));else q.choices.forEach(c=>checkTex(`data-tex="${c}"`));}
      seen.add(q.qk||q.q);
    }
    console.log(`${id} ${kind} : ${N}회 오류 0 · 서로 다른 문제 ${seen.size}${checked?' · 정답 따로 계산해 일치':''}`);
  }}
/* 기출에 없는 종류가 무작위로 나오지 않는지 · 예전 저장본(v 없음 · v:2)은 그대로인지 */
for(let i=0;i<N;i++)assert(!['부정 (아닌 것)','필요·충분조건'].includes(unit('u16').rand().kind),'기출에 없는 종류가 무작위로 나옴');
const crypto=require('crypto'),u16=unit('u16'),h=crypto.createHash('sha1');
for(let s=1;s<=999;s++){const q=u16.build({kind:'명제 고르기',seed:s});h.update(q.q+q.figure+q.choices+q.ans+q.sol.join(''));}
assert.equal(h.digest('hex'),'2e726adbfabd1edad37d6e78eea7c792aca71206','v 없는 예전 명제 고르기 카드의 문제가 바뀌었다');
const u15=unit('u15'),old={nA:3,nB:3,k:1,ask:'교집합'};
assert(u15.build(old).q.includes('A=\\{a,\\ b,\\ c\\}'),'seed 없는 예전 집합 카드가 바뀌었다');
assert(u15.fix({...old,kind:'A=B 상수 a'},'kind').seed>0&&u15.fix({...old,kind:'n(A) 개수'},'kind').seed===undefined);
console.log('예전 저장본 호환 : PASS'+(katex?' · KaTeX 식 '+texOk.size+'가지 오류 0':''));
