/* 선생님 화면 '학습 기록 모아 보기' 계산(js/teacher/learningData.js) 검사 — node tests/teacher-learning-data.test.cjs */
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
process.chdir(path.resolve(__dirname,'..'));
const ctx={console,Math};vm.createContext(ctx);
for(const f of ['core/utils','core/examSource','core/logMetrics','math/examTex','generators/shared','generators/middle','generators/high/explore','generators/high/polynomial','generators/high/equation','generators/high/geometry','worksheet/gedCore','worksheet/gedUnits','generators/high/setFunction','generators/high/probStat','teacher/analysisEngine','teacher/learningData'])
  vm.runInContext(fs.readFileSync(`js/${f}.js`,'utf8'),ctx,{filename:f});

/* 1) 영역 분류 : 기록에 영역이 있는 경우와, 유형 이름만 남은 예전 숙제 기록 */
const HIGH={h_poly:'genMockPoly',h_eq:'genMockEqInequal',h_geo:'genMockGeometry',h_set:'genMockSetFunc',h_st:'genMockProbStat'};
const bad=new Set();
const check=(q,k)=>{
  assert.equal(ctx.ldArea(q,'📝 실전 모의고사'),k,`${q.topic} ${JSON.stringify(q.meta)}`);
  if(ctx.LD_BOTH.includes(q.topic))return;   // 중졸·고졸에 같은 이름이 있어 '분류 안 됨'이 맞다
  const got=ctx.ldArea({meta:{category:'exam5',type:q.topic}},'숙제: x');if(got!==k)bad.add(`${q.topic} : ${k} → ${got}`);
};
for(const[k,g]of Object.entries(HIGH))for(let i=0;i<400;i++)check(ctx[g](),k);
for(const[t,k]of Object.entries(ctx.LD_MID_TYPE))for(let i=0;i<400;i++)check(ctx.genMiddleMock(t),k);
if(bad.size)console.log('숙제 이름만으로 다르게 분류된 유형:\n '+[...bad].join('\n '));
assert.equal(bad.size,0);
for(const[t,k]of Object.entries({'좌표 읽기':'h_geo','평행이동':'h_geo','대칭이동':'h_geo','내분점(수직선)':'h_geo','원의 방정식(접점)':'h_geo','유리함수 평행이동':'h_set','무리함수 평행이동':'h_set','이차함수 최대·최소':'h_eq','이차부등식':'h_eq','무리함수':'h_set','이차함수':'h_eq','점↔직선':'h_geo','원':'h_geo'}))
  assert.equal(ctx.ldArea({meta:{category:'geometry',type:t}},'좌표 10문제 (하)'),k,t);
assert.equal(ctx.ldArea({meta:{category:'stat',type:'순열'}},'좌표 10문제 (경우의 수)'),'h_st');
assert.equal(ctx.ldArea({meta:{category:'div',type:'연산'}},'약수 구하기'),'calc');

/* 2) 기간 · 중복 · 비교 · 살펴볼 점 */
const q=(ok,t='대칭이동')=>({isOk:ok,uAns:ok?'1':'2',meta:{category:'geometry',type:t}});
const log=(date,oks,o)=>({date,time:'10:00',type:'좌표 10문제 (상)',score:'',questions:oks.map(x=>q(x)),totalSec:100,...o});
const R=(n,ok)=>Array.from({length:n},(_,i)=>i<ok);
const T='2026-03-10';
let s=ctx.ldSummary({name:'가',logs:[log(T,R(10,4)),log(T,R(10,4)),log('2026-03-05',R(10,4)),log('2026-02-25',R(10,9)),log('2026-02-24',R(10,9))]},14,T);
assert.equal(s.from,'2026-02-25');
assert.equal(s.cur.n,30);assert.equal(s.prev.n,10);assert.equal(s.delta,57-90);assert.equal(s.studyDays,3);   // 겹친 기록 1건은 뺀다
assert(ctx.ldReasons(s).some(r=>r.t.includes('90%에서 57%')));assert(s.repeats[0].wrongDays===3);
s=ctx.ldSummary({name:'나',logs:[log('2026-02-28',R(10,9))]},7,T);
assert.equal(s.cur.rate,null);assert.equal(s.gap,10);assert(ctx.ldReasons(s)[0].t.startsWith('10일째'));
s=ctx.ldSummary({name:'다',logs:Array.from({length:50},(_,i)=>log(ctx.ldAddDays(T,-Math.floor(i/5)),R(10,5),{time:`${i}`}))},7,T);
assert.equal(s.delta,null);                                                       // 50개 한도로 직전 기간이 잘리면 비교하지 않는다
assert.equal(ctx.ldAddDays('2026-03-01',-1),'2026-02-28');
/* 3) 신호등 : 기록 없음 · 0% 는 '순항 중'이 아니다. 앱만 연 날은 공부한 날이 아니다 */
const today=ctx.todayStr();
assert.equal(ctx.analyzeStudent({lastDate:today,logs:[]}).status.text,'기록 없음');
assert.equal(ctx.analyzeStudent({lastDate:today,logs:[log(today,R(10,0))]}).status.text,'집중 케어 필요');
assert.equal(ctx.analyzeStudent({lastDate:today,logs:[log(ctx.ldAddDays(today,-9),R(10,10))]}).daysInactive,9);
assert.equal(ctx.analyzeStudent({logs:[log(today,R(10,9))]}).status.text,'순항 중');
console.log('학습 기록 모아 보기 검사 통과');
