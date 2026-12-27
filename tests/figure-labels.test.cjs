// 그림 글자가 잘리거나 겹치지 않는지, 수식·표가 깨지지 않는지 (2026-12-26)
const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path'),os=require('os');
process.chdir(path.resolve(__dirname,'..'));
const ctx={console};ctx.window=ctx;vm.createContext(ctx);
for(const f of ['core/utils','core/replay','core/examSource','math/expr','math/examTex','generators/shared','generators/middle','generators/high/explore','generators/high/polynomial','generators/high/equation',
  'generators/high/geometry','worksheet/gedCore','worksheet/gedConcepts','worksheet/gedUnits','generators/high/logicPool','generators/high/setFunction','generators/high/probStat','ui/examFig','ui/examFigShapes','student/coordDaily'])
  {const s=fs.readFileSync(`js/${f}.js`,'utf8');vm.runInContext(/React|<div|<span/.test(s)&&/^function [A-Z]\w*\(\{/m.test(s)?jsx(s):s,ctx,{filename:f});}
function jsx(s){const B=require(process.env.BABEL_STANDALONE_PATH||path.join(os.tmpdir(),'taechung-babel-standalone-7.23.10.js'));return B.transform(s,{presets:[['react',{runtime:'classic'}]],sourceType:'script'}).code;}

/* svg 안의 글자 상자 (어림 너비 GS.textW) */
const at=(t,k)=>{const m=t.match(new RegExp('\\s'+k+'="(-?[\\d.]+)"'));return m?+m[1]:0;};
function boxes(svg){return[...svg.matchAll(/<text\b([^>]*)>([\s\S]*?)<\/text>/g)].map(([,t,s])=>{const fs=at(t,'font-size'),w=ctx.GS.textW(s,fs)*.9,x=at(t,'x'),y=at(t,'y');
  const l=/"middle"/.test(t)?x-w/2:/"end"/.test(t)?x-w:x;return{s:s.replace(/<[^>]*>/g,''),l,r:l+w,t:y-fs*.7,b:y};});}
let figs=0;
function check(svg,where){
  if(!svg||!/^<svg/.test(svg))return;figs++;
  const v=svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number),bs=boxes(svg);
  assert(!/NaN|undefined/.test(svg),where+' : 그림에 NaN·undefined');
  for(const b of bs)assert(b.l>=v[0]-4&&b.r<=v[0]+v[2]+4&&b.t>=v[1]-3&&b.b<=v[1]+v[3]+3,`${where} : 글자 '${b.s}' 가 그림 밖으로 잘림`);
  for(let i=0;i<bs.length;i++)for(let j=i+1;j<bs.length;j++){const a=bs[i],b=bs[j],w=Math.min(a.r,b.r)-Math.max(a.l,b.l),h=Math.min(a.b,b.b)-Math.max(a.t,b.t);
    if(w>0&&h>0&&w*h>.4*Math.min((a.r-a.l)*(a.b-a.t),(b.r-b.l)*(b.b-b.t)))assert.fail(`${where} : 글자 '${a.s}' 와 '${b.s}' 가 겹침`);}
}
const gens=Object.keys(ctx).filter(k=>/^gen(_|Mid)/.test(k)&&typeof ctx[k]==='function');
for(const g of gens)for(let s=1;s<=40;s++){const q=ctx.withSeed(s,()=>ctx[g]());if(!q||!Array.isArray(q.choices))continue;
  /* 메뉴·길·주머니처럼 줄바꿈(tspan)이 있는 이야기 그림은 따로 다룬다 */
  if(q.graph&&!['menu','route','ballbag','dice'].includes(q.graph.type))check(ctx.examFigSVG(q),`${g}#${s}`);
  if(q.table)for(const r of q.table.rows)for(const c of r)assert(!/\d\.\d{3,}/.test(String(c)),`${g}#${s} : 표에 긴 소수 ${c}`);}
for(const lv of['low','mid','high','rat','irr','quad','circ'])for(let s=1;s<=40;s++){const q=ctx.withSeed(s,()=>ctx.genCoordQ(lv));check(q.svg,`좌표 ${lv}#${s}`);check(q.svgAfter,`좌표 ${lv}#${s} 정답 뒤`);}
for(const u of ctx.GED_UNITS)for(let s=1;s<=15;s++){const h=ctx.withSeed(s,()=>ctx.GS.probHTML(u,u.rand(),1,1));for(const m of h.matchAll(/<svg class="(?:plane|exfig)"[\s\S]*?<\/svg>/g))check(m[0],`학습지 ${u.id}#${s}`);}
assert(figs>1000,'검사한 그림이 너무 적음 : '+figs);

/* 수식 글 */
const T=ctx.toExamTex;
assert.strictEqual(T('x+y=3, x−y=1 일 때'),'$x+y=3$, $x-y=1$ 일 때');
assert(T('5   9').includes('\\;'),'줄기와 잎의 잎 사이 간격이 사라지면 안 됨');
assert(T('a cm').includes('\\mathrm{cm}'),"'a cm' 의 단위는 바로 선 글씨");
assert(!/²/.test(ctx.inlineGeoTex('√((3−1)²+(2)²) = √8')),'겹친 루트 식이 글자로 남음');
/* KaTeX 는 앱보다 먼저 와야 첫 화면 수식이 글자로 보이지 않는다 */
assert(!/<script[^>]*\b(defer|async)\b[^>]*katex/.test(fs.readFileSync('index.html','utf8')),'index.html 의 KaTeX 에 defer·async 를 붙이지 말 것');
console.log(`그림 ${figs}개 · 수식 표기 : PASS`);
