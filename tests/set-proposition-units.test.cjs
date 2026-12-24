/* 집합(u15)·명제(u16) 생성 검사 : 종류마다 N 번 — 오류 0 · 보기 4개 · 중복 없음 · 정답 번호 일치 · KaTeX 오류 0(KATEX_PATH 를 주면)
   실행 : node tests/set-proposition-units.test.cjs [종류마다 횟수=3000] */
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
process.chdir(path.resolve(__dirname,'..'));
const N=Number(process.argv[2])||3000,katex=process.env.KATEX_PATH?require(process.env.KATEX_PATH):null;
const load=()=>{const c={console,Math};vm.createContext(c);
  for(const f of ['js/core/utils.js','js/generators/shared.js','js/worksheet/gedCore.js','js/worksheet/gedUnits.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c,{filename:f});return c;};
const ctx=load(),unit=id=>ctx.GED_UNITS.find(u=>u.id===id);
const texOk=new Set();
const checkTex=h=>{if(!katex)return;for(const m of String(h).matchAll(/data-tex="([^"]*)"/g)){if(texOk.has(m[1]))continue;katex.renderToString(m[1].replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&'),{throwOnError:true});texOk.add(m[1]);}};
/* 문제 글만 보고 정답을 따로 구해 build 의 정답 번호와 견준다 */
const nums=t=>[...t.matchAll(/data-tex="([AB])=\\\{([^"]*?)\\\}"/g)].reduce((o,m)=>(o[m[1]]=m[2].split(',\\ '),o),{});
const plain=h=>String(h).replace(/<span class="tx"[^>]*data-tex="([^"]*)"[^>]*>.*?<\/span>/g,'$1').replace(/<[^>]+>/g,'');
const VAGUE=/(크다|작다|큰 수이다|작은 수이다|맛있다|재미있다|좋다|예쁘다|덥다|아름답다|귀엽다|멋있다|어렵다|쉽다|즐겁다|무겁다)\.$/;
function expected(kind,q){
  const S=nums(q.q);
  if(S.A&&S.B&&kind!=='A=B 상수 a'){const A=S.A,B=S.B,I=A.filter(x=>B.includes(x)),U=[...new Set([...A,...B])],D=A.filter(x=>!B.includes(x));
    const n={'n(A∪B) 개수':U.length,'n(A∩B) 개수':I.length,'n(A−B) 개수':D.length,'n(A) 개수':A.length,'n(B) 개수':B.length,'n(A∪B)+n(A∩B)':U.length+I.length}[kind];
    return n!==undefined?String(n):{set:(kind.startsWith('A∪')?U:kind.startsWith('A∩')?I:D).slice().sort().join()};}
  if(kind==='A=B 상수 a'){const e=S.A.find(x=>/a/.test(x)),v=S.B.find(x=>!S.A.includes(x)),d=Number(e.slice(1));return String(Number(v)-d);}
  if(kind==='명제 고르기'){const it=[...q.figure.matchAll(/<div>([ㄱ-ㄹ])\. (.*?)<\/div>/g)];assert.equal(it.length,4);return it.filter(m=>!VAGUE.test(plain(m[2]))).map(m=>m[1]).join(', ');}
  return null;
}
for(const id of ['u15','u16']){const u=unit(id),kinds=u.fields[0].sel;
  for(const kind of kinds){const seen=new Set();let checked=0;
    for(let i=0;i<N;i++){
      const p={...u.rand(),kind},q=u.build(p),tag=id+' '+kind+' '+JSON.stringify(p);
      assert(q&&!q.err&&q.q,tag+' '+(q&&q.err));assert.equal(q.choices.length,4,tag);
      assert.equal(new Set(q.choices.map(String)).size,4,tag+' 보기 중복');assert(Number.isInteger(q.ans)&&q.ans>=0&&q.ans<4,tag);
      const right=String(q.choices[q.ans]),shown=q.answerRaw!==undefined?q.answerRaw:q.answerTex;assert.equal(plain(right),plain(shown),tag+' 정답 번호');
      const e=expected(kind,q);if(e!==null){checked++;assert.equal(typeof e==='string'?plain(right):plain(right).replace(/[\\{} ]/g,'').split(',').sort().join(),typeof e==='string'?e:e.set,tag+' 따로 구한 정답과 다름');}
      const all=[q.q,q.figure||'',...q.choices,...q.sol].join('');assert(!/undefined|NaN|대우은/.test(all),tag);
      if(katex){checkTex(q.q+(q.figure||'')+q.sol.join(''));if(q.raw)checkTex(q.choices.join(''));else q.choices.forEach(c=>checkTex(`data-tex="${c}"`));}
      seen.add(q.qk||q.q);
    }
    console.log(`${id} ${kind} : ${N}회 오류 0 · 서로 다른 문제 ${seen.size}${checked?' · 정답 따로 계산해 일치':''}`);
  }}
/* 문장 모음에 같은 문장이 두 번 들어가지 않는지 · 예전 저장본(v 없음)은 그대로인지 */
for(let i=0;i<N;i++)assert(!['부정 (아닌 것)','필요·충분조건'].includes(unit('u16').rand().kind),'기출에 없는 종류가 무작위로 나옴');
const crypto=require('crypto'),u16=unit('u16'),h=crypto.createHash('sha1');
for(let s=1;s<=999;s++){const q=u16.build({kind:'명제 고르기',seed:s});h.update(q.q+q.figure+q.choices+q.ans+q.sol.join(''));}
assert.equal(h.digest('hex'),'2e726adbfabd1edad37d6e78eea7c792aca71206','v 없는 예전 명제 고르기 카드의 문제가 바뀌었다');
const u15=unit('u15'),old={nA:3,nB:3,k:1,ask:'교집합'};
assert(u15.build(old).q.includes('A=\\{a,\\ b,\\ c\\}'),'seed 없는 예전 집합 카드가 바뀌었다');
assert(u15.fix({...old,kind:'A=B 상수 a'},'kind').seed>0&&u15.fix({...old,kind:'n(A) 개수'},'kind').seed===undefined);
console.log('예전 저장본 호환 : PASS'+(katex?' · KaTeX 식 '+texOk.size+'가지 오류 0':''));
