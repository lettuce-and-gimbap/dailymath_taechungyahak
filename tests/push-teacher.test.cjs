/* 휴대폰 알림 : sw.js 를 그대로 실행해 서버(worker)가 보내는 알림마다 무엇이 뜨는지 확인한다. */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const worker=read('worker/src/index.js');

async function push(inbox,userAgent){
  const on={};let shown=null;
  const self={addEventListener:(k,f)=>{on[k]=f;},navigator:{userAgent},registration:{
    pushManager:{getSubscription:async()=>({endpoint:'https://example.com/x'})},
    showNotification:async(title,options)=>{shown={title,...options};}}};
  const fetch=async()=>{if(inbox===undefined)throw new Error('offline');return{json:async()=>inbox};};
  vm.runInNewContext(read('sw.js'),{self,fetch,crypto:globalThis.crypto,TextEncoder,Uint8Array,URL,caches:{},location:{origin:'x'}});
  let p;on.push({waitUntil:x=>{p=x;}});await p;return shown;
}
const AND='Mozilla/5.0 (Linux; Android 14) Chrome/140',IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)';
const T='수학 선생님이 할 말 있대요~';

(async()=>{
  // 서버가 실제로 보내는 제목들
  const titles=[...worker.matchAll(/title: "([^"]+)"/g)].map(m=>m[1]);
  assert.equal(titles.length,4,'서버 알림 종류가 바뀌었다 : '+titles.join(' / '));
  for(const title of titles){
    const a=await push({title,body:'본문',url:'./'},AND),i=await push({title,body:'본문',url:'./'},IOS);
    if(/학생 의견/.test(title)){assert.equal(a.title,title);assert.equal(a.image,undefined);assert.equal(a.body,'본문');}
    else{
      assert.equal(a.title,T,title);assert.equal(i.title,'👨‍🏫 '+T);
      assert.equal(a.icon,'assets/push/teacher-icon.png');assert.equal(a.image,'assets/push/teacher-banner.png');
    }
    for(const f of [a.icon,a.image,a.badge])if(f)assert.ok(fs.existsSync(path.join(root,f)),f);
  }
  const voice=worker.match(/doc\.voiceId \? "(선생님 목소리[^"]+)"/)[1];
  assert.equal((await push({title:'💌 선생님의 피드백이 도착했어요',body:voice},AND)).body,voice);
  assert.match((await push({title:'💌 선생님의 피드백이 도착했어요',body:'눌러서 확인해 보세요.'},AND)).body,/피드백이 도착/);
  // 인터넷이 끊겨 문구를 못 받으면 받는 사람을 모르므로 예전 문구
  for(const x of [undefined,null])assert.equal((await push(x,AND)).title,'태청야학 수학반');
  console.log('push-teacher : 통과');
})().catch(e=>{console.error(e);process.exit(1);});
