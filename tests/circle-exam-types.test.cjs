/* 고졸 13번 기출 꼴 '원점을 지남' · 'x축과 y축에 동시에 접함' 검증 (문제풀이·모의고사 생성기 + 만능학습지 u13) */
const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
process.chdir(path.resolve(__dirname,'..'));
const ctx={console,Math};vm.createContext(ctx);
for(const f of ['js/core/utils.js','js/core/examSource.js','js/math/examTex.js','js/generators/shared.js','js/generators/high/explore.js','js/generators/high/geometry.js',
  'js/worksheet/gedCore.js','js/worksheet/gedUnits.js','js/ui/examFig.js','js/ui/examFigShapes.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f});

/* 식 '(x−3)²+(y+4)²=25' 또는 '(x-3)^2+(y+4)^2=25' → [중심 x, 중심 y, r²] */
const parse=s=>{
  const t=String(s).replace(/−/g,'-').replace(/²/g,'^2').replace(/[()]/g,'');
  const m=t.match(/^x([+-]\d+)?\^2\+y([+-]\d+)?\^2=(\d+)$/);
  assert(m,'식 모양 오류: '+s);return[-(+m[1]||0),-(+m[2]||0),+m[3]].map(v=>v||0);
};
const same=(a,b)=>a.every((v,i)=>v===b[i]);
const checkCircle=(kind,[h,k,r2],where)=>{
  assert(Number.isInteger(Math.sqrt(r2)),where+' 반지름이 정수가 아님');
  if(kind==='origin')assert(h*h+k*k===r2,where+' 원점을 지나지 않음');
  else assert(h*h===r2&&k*k===r2,where+' 두 축에 접하지 않음');
};
const bad=/NaN|undefined|(^|[^0-9.])[01](x|y)(?![0-9])|[+−-]\s*0(?![0-9.x²³])/;
const checkChoices=(list,ans,truth,where)=>{
  assert(list.length===4&&new Set(list).size===4,where+' 보기 4개·중복');
  const ok=list.map(parse).map(c=>same(c,truth));
  assert(ok.filter(Boolean).length===1&&ok[ans],where+' 정답 번호');
  list.forEach(c=>assert(!bad.test(c),where+' 표기: '+c));
};
const N=500;
for(const [kind,gen,src] of [['origin',ctx.gen_circle_through_origin,['2021년도 제1회','2022년도 제2회']],['both',ctx.gen_circle_both_axes,['2024년도 제1회']]]){
  const seen=new Set(),srcs=new Set();
  for(let i=0;i<N;i++){
    const q=gen(),[,h,k]=q.q.match(/\((-?\d+), (-?\d+)\)/).map(Number),c=parse(q.choices[q.answer]);
    assert(c[0]===h&&c[1]===k,'중심 불일치 '+q.q);checkCircle(kind,c,q.q);checkChoices(q.choices,q.answer,c,q.q);
    assert(!bad.test(q.q)&&!/NaN|undefined|√/.test(q.sol.join('')),'글 표기 '+q.sol);
    const svg=ctx.examFigSVG(q);assert(svg&&!/NaN|undefined/.test(svg),'그림');
    const labels=[...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map(m=>m[1].replace('−','-')).filter(t=>/\d/.test(t)).map(Number);
    assert(labels.every(v=>v===h||v===k),'그림에 중심 좌표가 아닌 숫자가 있음 '+labels);
    seen.add(q.q);const s=ctx.getExamSource(q);assert(src.some(x=>s.startsWith(x))&&s.includes('13번'),'출처 '+s);srcs.add(s);
  }
  assert(srcs.size===src.length);console.log(`${kind}: ${N}회 정상, 서로 다른 문제 ${seen.size}가지`);
}
/* 직선과 원이 만나지 않을 때 (2025-1회 12번) */
{
  const seen=new Set();
  for(let i=0;i<N;i++){
    const q=ctx.gen_circle_line_apart(),[,ax,r2]=q.q.match(/^직선 ([xy])=a와 원 x²\+y²=(\d+)[이가] 만나지 않을 때, 자연수 a의 최솟값은\?$/),r=Math.sqrt(+r2);
    const v=q.choices.map(Number);assert(Number.isInteger(r)&&v.length===4&&new Set(v).size===4&&v.every(n=>Number.isInteger(n)&&n>0),q.q);
    assert(v[q.answer]===r+1&&Math.min(...v.filter(n=>n>r))===r+1,'정답 '+q.q);
    assert(q.graph.lineType===(ax==='x'?'v':'h')&&q.graph.lineVal>r&&!/NaN|undefined|√/.test(q.sol.join('')),q.q);
    const nums=[...ctx.examFigSVG(q).matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map(m=>m[1]).filter(t=>/^\s*[−-]?\d+\s*$/.test(t));
    assert(!nums.includes(String(r+1)),'그림에 답이 보임');
    const s=ctx.getExamSource(q);assert(s.startsWith('2025년도 제1회')&&s.includes('12번'),'출처 '+s);seen.add(q.q);
  }
  assert(seen.size===8);console.log(`apart: ${N}회 정상, 서로 다른 문제 ${seen.size}가지`);
}
const topics=new Set();for(let i=0;i<500;i++)topics.add(ctx.gen_circle_eq_mock().topic);
for(const t of ['원의 방정식','원의 방정식(원점을 지남)','원의 방정식(두 축에 접함)','직선과 원','직선과 원(만나지 않음)'])assert(topics.has(t),'모의고사 갈래 누락 '+t);

const u=ctx.GED_UNITS.find(x=>x.id==='u13'),kinds=u.fields[0].sel,grids=u.fields.find(f=>f.k==='grid').sel;
const cnt={};
for(let i=0;i<4000;i++){const p=u.rand();assert(kinds.includes(p.kind));cnt[p.kind]=(cnt[p.kind]||0)+1;run(p);}
assert(kinds.every(k=>cnt[k]>=200),'종류가 고르게 나오지 않음 '+JSON.stringify(cnt));
/* 조건 상자에서 넣을 수 있는 모든 숫자 */
for(const kind of ['원점을 지나는 원','x축·y축에 동시에 접함'])for(const grid of grids)for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++)for(let r=1;r<=4;r++)run({...u.def,kind,grid,a,b,r});
function run(p){
  const q=u.build(p),where=JSON.stringify(p);
  assert(q&&!q.err&&q.figure&&q.choices.length===4&&new Set(q.choices.map(String)).size===4&&q.ans>=0&&q.ans<4,where);
  assert(!/NaN|undefined/.test(JSON.stringify(q)),where);
  const kind={'원점을 지나는 원':'origin','x축·y축에 동시에 접함':'both'}[p.kind];if(!kind)return;
  const c=parse(q.choices[q.ans]);checkCircle(kind,c,where);checkChoices(q.choices,q.ans,c,where);
  assert(!/sqrt|√/.test(q.sol.join('')),'루트 풀이 금지');assert(u.hint(p),'안내');
}
/* 예전 저장본 : '원점을 지남'·'지름의 양 끝점' 카드는 지금까지처럼 '반지름 주어짐'으로 열린다 */
for(const kind of ['원점을 지남','지름의 양 끝점'])for(const grid of [undefined,...grids])for(const [a,b] of [[3,4],[-1,2],[2,-1],[1,1]]){
  const o=u.build({kind,a,b,r:2,dir:'x=a',ex:2,ey:2,grid}),n=u.build({kind:'반지름 주어짐',a,b,r:2,dir:'x=a',grid});
  assert(o.q===n.q&&o.answerTex===n.answerTex&&o.sol.join()===n.sol.join(),'옛 저장본이 바뀜');
}
console.log('만능학습지 13번:',JSON.stringify(cnt));
console.log('Circle exam types: PASS');
