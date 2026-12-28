const fs=require('fs');
const vm=require('vm');
const path=require('path');
process.chdir(path.resolve(__dirname,'..'));

const ctx={console,Math};
vm.createContext(ctx);
for(const file of [
  'js/core/utils.js',
  'js/core/examSource.js',
  'js/math/examTex.js',
  'js/generators/shared.js',
  'js/generators/middle.js',
  'js/generators/high/explore.js',
  'js/generators/high/polynomial.js',
  'js/generators/high/equation.js',
  'js/generators/high/geometry.js',
  'js/worksheet/gedCore.js',
  'js/generators/high/logicPool.js','js/worksheet/gedUnits.js',
  'js/generators/high/setFunction.js',
  'js/generators/high/probStat.js'
  ,'js/ui/examFig.js'
  ,'js/ui/examFigShapes.js'
]) vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:file});

const worksheet=fs.readFileSync('js/teacher/worksheet.js','utf8');
const start=worksheet.indexOf('var MOCK_SUBTYPES_MIDDLE=');
const end=worksheet.indexOf('\nfunction WorksheetTab()',start);
if(start<0||end<0)throw new Error('worksheet subtype registry not found');
vm.runInContext(worksheet.slice(start,end),ctx,{filename:'worksheet-subtype-registry'});
const mockExam=fs.readFileSync('js/student/mockExam.js','utf8');
const numberStart=mockExam.indexOf('function assignMockQuestionNumbers(');
const numberEnd=mockExam.indexOf('\nfunction MockQBody(',numberStart);
vm.runInContext(mockExam.slice(numberStart,numberEnd),ctx,{filename:'mock-exam-numbering'});

for(const [level,groups] of [['중졸',ctx.MOCK_SUBTYPES_MIDDLE],['고졸',ctx.MOCK_SUBTYPES_HIGH]]){
  let count=0;
  for(const [domain,items] of Object.entries(groups)){
    for(const [label,gen] of items){
      const q=gen();
      if(!q||!q.q||!Array.isArray(q.choices)||q.choices.length!==4||!Number.isInteger(q.answer))
        throw new Error(`${level} ${domain}/${label} failed to generate a four-choice question`);
      count++;
    }
  }
  console.log(`${level}: ${count} selectable subtypes generated valid questions`);
}
const gedSetKinds=ctx.GED_UNITS.find(u=>u.id==='u15').fields.find(f=>f.k==='kind').sel;
const gedPropKinds=ctx.GED_UNITS.find(u=>u.id==='u16').fields.find(f=>f.k==='kind').sel;
if(gedSetKinds.length<9||gedPropKinds.length<5)throw new Error('exam-backed set/proposition subtype bank is unexpectedly small');
for(const [id,kinds] of [['u15',gedSetKinds],['u16',gedPropKinds]]){
  const unit=ctx.GED_UNITS.find(u=>u.id===id);
  for(const kind of kinds)for(let i=0;i<12;i++){
    const q=unit.build({...unit.def,kind,seed:i+1});
    if(!q||q.err||!q.q||!Array.isArray(q.choices)||q.choices.length!==4||new Set(q.choices.map(String)).size!==4||!Number.isInteger(q.ans)||q.ans<0||q.ans>3)
      throw new Error(`${id} 기출 유형 ${kind} generated invalid four-choice question`);
  }
}
const setPreset=ctx.GED_PRESETS.find(p=>p.k==='set-prop');
if(!setPreset||JSON.stringify(setPreset.ids)!==JSON.stringify(['u15','u16']))throw new Error('focused set/proposition worksheet preset must include only exam items 15-16');
for(const [label,gen] of [['집합',ctx.genPracticeSetQuestion],['명제',ctx.genPracticePropositionQuestion]]){
  for(let i=0;i<30;i++){
    const q=gen();
    if(!q||!q.q||!Array.isArray(q.choices)||q.choices.length!==4||!Number.isInteger(q.answer))
      throw new Error(`${label} focused practice generated an invalid question`);
    const topic=String(q.topic||'');
    const matches=label==='집합'?gedSetKinds.includes(topic):gedPropKinds.includes(topic);
    if(!matches)throw new Error(`${label} focused practice leaked another question type: ${topic}`);
  }
  console.log(`${label}: focused practice generated 30 valid questions`);
}

if(!worksheet.includes('if(!homeworkAll&&!homeworkTargets.length)'))
  throw new Error('unselected homework recipient must be blocked');
if(!worksheet.includes('assignedTo:homeworkAll?null:homeworkTargets'))
  throw new Error('only explicit 전체 selection may assign to all students');
if(!worksheet.includes('이 목록 {homeworkFolderStudents.every'))
  throw new Error('folder-wide select control is missing');
if(!worksheet.includes("homeworkFolder==='__all_students__'"))
  throw new Error('folder based student filtering is missing');
for(const subtype of [0,1,2,3]){
  const q=ctx.genMockProbStat(subtype);
  const svg=ctx.examFigSVG(q);
  if(!q.graph||!svg||!svg.includes('<svg'))throw new Error(`high school counting subtype ${subtype} is missing its figure`);
}
for(let i=0;i<100;i++){
  const q=ctx.genMidCounting();
  if(!q.graph||!ctx.examFigSVG(q))throw new Error('middle school counting story is missing its figure');
}
const highDomains=[['다항식 계산',4],['방정식과 부등식',5],['도형과 기하',5],['집합과 함수',4],['확률과 통계',2]];
const highQs=highDomains.flatMap(([domain,n])=>Array.from({length:n},()=>({_mockDomain:domain})));
const highSorted=ctx.assignMockQuestionNumbers(highQs,'high','random');
const highNumbered=highSorted.map(q=>q.examNo);
if(JSON.stringify(highNumbered)!==JSON.stringify(Array.from({length:20},(_,i)=>i+1)))
  throw new Error('high school full mock must follow actual 1-20 domain positions');
for(const slot of ["'다항식 계산':[1,2,3,4]","'방정식과 부등식':[5,6,7,8,9]","'도형과 기하':[10,11,12,13,14]","'집합과 함수':[15,16,17,18]","'확률과 통계':[19,20]"])
  if(!mockExam.includes(slot))throw new Error(`high school actual exam slot is missing: ${slot}`);
const middleTopics=[['수와 연산','소인수분해'],['문자와 식','식의 값'],['함수','그래프 해석'],['기하','이등변삼각형'],['확률과 통계','도수분포표']];
const middleQs=Array.from({length:20},(_,i)=>{const[domain,topic]=middleTopics[i%middleTopics.length];return{_mockDomain:domain,topic,meta:{level:'middle'}};});
const middleNumbers=ctx.assignMockQuestionNumbers(middleQs,'middle','random').map(q=>q.examNo);
if(new Set(middleNumbers).size!==20||middleNumbers.some(n=>n<1||n>20))
  throw new Error('middle school full mock must have unique realistic question numbers');
if(!mockExam.includes('q.examNo||i+1')||!mockExam.includes('getExamQuestionNumbers(q)'))
  throw new Error('student mock exam should use historical question positions');
// 2단 인쇄 : 왼쪽 단을 위에서 아래로 다 채운 뒤에만 오른쪽 단으로, 오른쪽까지 찬 뒤에만 다음 쪽으로 간다 (ui/examPaper.js)
const examPaper=fs.readFileSync('js/ui/examPaper.js','utf8');
if(!worksheet.includes('openExamPaper({title:examSheet.title,cols')||!examPaper.includes("function next(){if(ci+1<cols){ci++;col=pg.querySelector('.cols').children[ci];}else newPage();}")||!examPaper.includes('if(!over())continue;'))
  throw new Error('two-column GED print should fill the left column top-to-bottom before the right column');
console.log('Homework recipient and folder selection checks: PASS');
