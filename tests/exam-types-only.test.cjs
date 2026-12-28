/* 생성기가 기출에 나온 유형만 내는지 확인한다 (CLAUDE.md '문제는 기출에 나온 유형만 변형한다') */
const fs=require('fs'),vm=require('vm'),path=require('path');
process.chdir(path.resolve(__dirname,'..'));
const ctx={console,Math};vm.createContext(ctx);
for(const f of ['js/core/utils.js','js/core/examSource.js','js/math/examTex.js','js/generators/shared.js','js/generators/middle.js',
  'js/generators/high/explore.js','js/generators/high/polynomial.js','js/generators/high/equation.js','js/generators/high/geometry.js',
  'js/worksheet/gedCore.js','js/generators/high/logicPool.js','js/worksheet/gedUnits.js','js/generators/high/setFunction.js','js/generators/high/probStat.js',
  'js/ui/examFig.js','js/ui/examFigShapes.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f});
/* geoTex 는 JSX 파일(expr.js) 안에 있어 그 함수만 떼어 온다 */
const expr=fs.readFileSync('js/math/expr.js','utf8'),gi=expr.indexOf('var _texCore=');
vm.runInContext(expr.slice(gi,expr.indexOf('/* 글 속에 섞인',gi)),ctx,{filename:'geoTex'});
let katex=null;
try{katex=require(process.env.KATEX_STANDALONE_PATH||process.env.KATEX_PATH||'katex');}catch(e){console.log('katex 없음 — 수식 변환 검사는 건너뜀');}

const N=+process.env.N||1500,errs=new Map();
const fail=(k,q)=>{if(!errs.has(k))errs.set(k,JSON.stringify(q).slice(0,400));};
const texOk=s=>{if(!katex)return true;for(const m of String(s).matchAll(/\$([^$]+)\$/g)){try{katex.renderToString(m[1],{throwOnError:true});}catch(e){return false;}}return true;};
function check(name,q){
  if(!q||!q.q||!Array.isArray(q.choices)||q.choices.length!==4)return fail(name+': 보기 4개 아님',q);
  if(new Set(q.choices.map(String)).size!==4)fail(name+'/'+q.topic+': 보기 중복',q);
  if(!Number.isInteger(q.answer)||q.answer<0||q.answer>3)fail(name+'/'+q.topic+': 정답 번호',q);
  const all=[q.q,...q.choices,...(q.sol||[])].join('\n');
  if(/NaN|undefined|Infinity/.test(all))fail(name+'/'+q.topic+': NaN',q);
  const body=[q.q,...q.choices].join('\n');
  if(/(^|[^0-9.])[01](x|y)(?![0-9])/.test(body)||/[+−-]\s*0(?![0-9.x²³])/.test(body))fail(name+'/'+q.topic+': 1x·+0 표기',q);
  if(q.graph&&/^(menu|route)$/.test(q.graph.type)&&!ctx.examFigSVG(q))fail(name+'/'+q.topic+': 그림 없음',q);
  for(const s of [q.q,...q.choices,...(q.sol||[])])if(!texOk(ctx.toExamTex(String(s))))fail(name+'/'+q.topic+': 수식 오류',s);
  if(q.qTex&&!texOk(q.qTex))fail(name+'/'+q.topic+': qTex 오류',q.qTex);
}
const topics={};
for(const [lv,gens,table] of [
  ['고졸',['genMockPoly','genMockEqInequal','genMockGeometry','genMockInternalAny','genMockSetFunc','genMockProbStat'],ctx.HIGH_Q_SPECIFIC],
  ['중졸',['genMiddleMock'],ctx.MID_Q_SPECIFIC]]){
  topics[lv]={};
  for(const g of gens)for(let i=0;i<N;i++){
    const q=ctx[g]();check(lv+' '+g,q);topics[lv][q.topic]=(topics[lv][q.topic]||0)+1;
    if(!table[q.topic]||!table[q.topic].length)fail(lv+' 출처 없는 유형: '+q.topic,q);
    if(lv==='고졸'&&(/확률/.test(q.topic)||/확률은/.test(q.q)))fail('고졸 확률 문제',q);
    if(q.topic==='절댓값 부등식'&&/≥/.test(q.q))fail('절댓값 ≥ 꼴',q);
  }
}
for(let i=0;i<N;i++)for(const g of ctx.GEO_GENS){
  const q=g();check('기하학 탭',q);
  if(/직선 y\s*=\s*[−-]\s*x/.test(q.q)&&/대칭/.test(q.q+q.topic))fail('y=−x 대칭',q);
  if(q.topic==='점과 직선 거리'&&!(q.graph.ptX===0&&q.graph.ptY===0&&/^\d+(\/5)?$/.test(q.choices[q.answer])))fail('원점이 아닌 점에서의 거리',q);
}
/* 정답을 따로 계산해 맞춰 본다 */
const right=(k,q,v)=>{if(String(q.choices[q.answer])!==String(v))fail(k+' 정답 틀림 (맞는 값 '+v+')',q);};
const num=s=>+String(s).replace(/−/g,'-');
for(let i=0;i<N;i++){
  let q=ctx.gen_origin_line_dist(),m=q.q.match(/(\d+)x\+(\d+)y([+−-])(\d+)=0/);
  {const h=Math.hypot(+m[1],+m[2]),[a,b=1]=q.choices[q.answer].split('/').map(Number);if(Math.abs(+m[4]/h-a/b)>1e-9)fail('원점 거리 정답',q);}
  q=ctx.gen_quad_two_roots();{const c=+q.q.match(/ax\+(\d+)=0/)[1];let a=1;while(a*a-4*c<=0)a++;right('판별식',q,a);}
  q=ctx.genMockProbStat(2);{const[a,b]=[...q.q.matchAll(/길은 (\d+)가지/g)].map(x=>+x[1]);right('길',q,a*b);}
  q=ctx.genMockProbStat(3);{const[a,b]=[...q.q.matchAll(/1부터 (\d+)까지/g)].map(x=>+x[1]),k=+q.q.match(/합이 (\d+)의 배수/)[1];let n=0;for(let x=1;x<=a;x++)for(let y=1;y<=b;y++)if((x+y)%k===0)n++;right('합의 법칙',q,n);}
  q=ctx.gen_abs_ineq();{const t=q.q.match(/\|x(?:([−+-])(\d+))?\|≤(\d+)/);const c=t[1]?(t[1]==='+'?-t[2]:+t[2]):0;if(num(q.choices[q.answer])!==c-t[3])fail('절댓값 정답',q);}
}
/* 만능학습지 : 기출 근거가 없는 종류는 랜덤으로 나오지 않는다 (직접 고르면 만들 수 있어야 한다) */
for(const [id,kind] of [['u6','한 근 대입'],['u10','실생활 상황 (두 지점)'],['u12','점과 직선']]){
  const u=ctx.GED_UNITS.find(x=>x.id===id);
  if(!u.fields[0].sel.includes(kind))fail(id+' 선택칸에서 사라짐: '+kind,{});
  for(let i=0;i<N;i++)if(u.rand().kind===kind)fail(id+' 랜덤에 나옴: '+kind,{});
  let ok=false;for(let i=0;i<60&&!ok;i++){const r=u.build({...u.rand(),kind});ok=r&&!r.err;}if(!ok)fail(id+' 직접 골라도 안 만들어짐: '+kind,{});
}
if(process.env.SHOW)console.log(topics);
for(const [k,v] of errs)console.log('✗',k,'\n   ',v);
if(errs.size){console.log(errs.size+'종 실패');process.exit(1);}
console.log('기출 유형 검사 PASS');
