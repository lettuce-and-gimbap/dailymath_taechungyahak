// === js/ui/examPaper.js ===
/* --------------------------------------------------------------------
   시험지 인쇄창 (A4)
   쓰는 곳 : teacher/worksheet.js (모의고사 문제지) · teacher/wrongNotePanel.js (오답 문제지) · ui/sessionPrint.js (회차 인쇄)

   예전에는 화면마다 인쇄 HTML 을 따로 만들고 문제 글을 평문 그대로 찍었다. 그래서
     - x² · √ · a/b 가 시험지 모양이 아니었고, 'x<3' 처럼 < 뒤에 글자가 오면 브라우저가 태그로 읽어 글이 사라졌다.
     - 글꼴이 오기 전에 정해진 시간(0.2~0.9초)만 기다리고 인쇄해 기호가 비었다.
   이제 여기 한 군데에서 만든다 : 글은 examHtml(KaTeX)로, 쪽은 문항 높이를 재어 나누고, 글꼴이 다 온 뒤에 인쇄한다.

   openExamPaper({title, meta, cols:1|2, fs, showAns, ansToggle, items:[{html, head:true?}], css})
     head:true 인 줄(분류 제목)은 다음 문항과 떨어지지 않는다. 정답·해설은 class="aonly" 로 감싼다.
   -------------------------------------------------------------------- */

/* 평문(또는 $…$ 가 섞인 글) → 시험지 모양 HTML */
function paperText(t){const s=String(t==null?'':t);return examHtml(/\$[^$]+\$/.test(s)?s:toExamTex(s));}
/* 기록(회차·오답) 문항의 그림·표·자료 상자 — 학생 화면과 같은 기출 모양 그림을 쓰고, 모르는 그림은 예전 그림(old)으로 */
function paperFig(q,graph,old){
  let h='';try{h=examExtrasHTML({...q,q:q.qFull||q.q||q.qTxt||'',graph});}catch(e){}
  return h||(graph&&old?old():'')||'';
}
/* 해설 : 단계별 풀이가 있으면 그것을, 없으면 쉬운 해설을 */
function paperSolHtml(q){
  if(Array.isArray(q.sol)&&q.sol.length)return`<div class="exp aonly"><b>풀이</b>${q.sol.map(s=>`<div>${paperText(s)}</div>`).join('')}</div>`;
  const e=easyExplanation(q);return e?`<div class="exp aonly"><b>쉬운 해설</b> ${paperText(e)}</div>`:'';
}
/* 모의고사 문항 하나 (q.q · choices · answer · graph …) */
function paperExamItem(q,no){
  const ORD=['①','②','③','④','⑤'],pics=examChoiceItems(q)!==q.choices?examChoiceItems(q):null;
  const len=c=>String(c).replace(/\s/g,'').length,long=pics||q.choices.some(c=>len(c)>13);
  return`<div class="q"><div class="qt"><span class="qnum">${no}.</span>${examQHtml(q)}<span class="qtag">${examHtml(q.topic||'')}</span></div>
    ${examExtrasHTML(q)}
    <div class="choices${long?' one':''}">${q.choices.map((c,j)=>`<div class="choice">${ORD[j]} ${pics?pics[j]:paperText(c)}</div>`).join('')}</div>
    <div class="ans aonly">정답 ${ORD[q.answer]} ${paperText(q.choices[q.answer])}</div>${paperSolHtml(q)}</div>`;
}

/* 문항을 쪽·단에 담는다. ⚠️ toString() 으로 인쇄창에 옮겨 쓰므로 바깥 변수와 전개·구조분해 문법을 쓰지 않는다 */
function examPaperFit(root,items,head,cols){
  var i,j,pg=null,col=null,ci=0,it,K,k,w,kw,f,prev,A4W=793.7;
  root.innerHTML='';
  function newPage(){
    pg=document.createElement('div');pg.className='pg';
    if(!root.children.length)pg.appendChild(head);
    var c=document.createElement('div');c.className='cols';
    for(var n=0;n<cols;n++){var d=document.createElement('div');d.className='col';c.appendChild(d);}
    pg.appendChild(c);
    var foot=document.createElement('div');foot.className='foot';pg.appendChild(foot);
    root.appendChild(pg);ci=0;col=c.children[0];
  }
  function over(){var c=pg.querySelector('.cols').getBoundingClientRect(),l=col.lastElementChild;return l&&l.getBoundingClientRect().bottom>c.bottom+0.5;}
  function next(){if(ci+1<cols){ci++;col=pg.querySelector('.cols').children[ci];}else newPage();}
  newPage();
  for(i=0;i<items.length;i++){
    it=items[i];it.style.fontSize='';col.appendChild(it);
    K=it.querySelectorAll('.katex');
    for(j=0;j<K.length;j++){                         // 단보다 긴 수식은 그 수식만 줄인다
      k=K[j];k.style.fontSize='';w=k.parentElement;while(w!==it&&getComputedStyle(w).display.indexOf('inline')===0)w=w.parentElement;
      kw=k.getBoundingClientRect().width;w=w.getBoundingClientRect().width-(w.className==='choice'?26:4);
      if(kw>w&&w>30)k.style.fontSize=Math.max(0.55,1.1*w/kw).toFixed(3)+'em';
    }
    if(!over())continue;
    prev=it.previousElementSibling;
    if(prev){
      if(prev.className.indexOf('headline')<0)prev=null;
      next();if(prev)col.appendChild(prev);col.appendChild(it);
      if(!over())continue;
    }
    for(f=0.96;f>=0.6;f-=0.04){it.style.fontSize=f+'em';if(!over())break;}   // 문항 하나가 한 단보다 길 때
    if(over()){it.style.fontSize='';pg.className='pg tall';}
  }
  K=root.children;
  for(i=0;i<K.length;i++)K[i].querySelector('.foot').textContent=(i+1)+' / '+K.length;
  return K.length;
}

function openExamPaper(o){
  const w=window.open('','_blank','width=960,height=1000,scrollbars=yes');
  if(!w){alert('팝업이 차단되었습니다. 브라우저에서 팝업을 허용한 뒤 다시 눌러 주세요.');return;}
  w.document.open();w.document.write(examPaperHTML(o));w.document.close();
}
function examPaperHTML(o){
  const esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const fs=o.fs||16,cols=o.cols===2?2:1;
  return`<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(o.title)}</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css">
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;700&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box}
html,body{margin:0;padding:0;background:#9aa5b5}
body{font-family:'Noto Sans KR','Malgun Gothic','Apple SD Gothic Neo',sans-serif;color:#111;word-break:keep-all;overflow-wrap:break-word;-webkit-print-color-adjust:exact;print-color-adjust:exact}
#bar{position:sticky;top:0;z-index:5;background:#123a6b;color:#fff;padding:10px 16px;display:flex;flex-wrap:wrap;gap:10px;align-items:center;font-size:15px}
#bar button{font:700 15px inherit;font-family:inherit;padding:8px 14px;border:0;border-radius:10px;background:#ffd45e;color:#123a6b;cursor:pointer}
#bar button.on{background:#8ef0b0}
#paper{--fs:${fs}px;padding:16px 0 50px;overflow-x:auto}
.pg{width:793.7px;height:1122.5px;margin:0 auto 16px;background:#fff;padding:44px 48px 30px;display:flex;flex-direction:column;font-size:var(--fs);line-height:1.65}
.pg.tall{height:auto;min-height:1122.5px}
.ttl{border-bottom:2px solid #000;padding-bottom:10px;margin-bottom:14px;text-align:center}
.ttl h1{font-size:22px;margin:0;line-height:1.4}.ttl .meta{font-size:12.5px;color:#555;margin-top:3px}
.ttl .name{display:flex;gap:24px;justify-content:flex-end;font-size:14px;margin-top:8px}
.cols{flex:1;min-height:0;display:flex;gap:26px}
.col{flex:1;min-width:0;display:flow-root}
.col+.col{border-left:1px solid #bbb;padding-left:26px;margin-left:-13px}
.foot{height:22px;padding-top:6px;text-align:center;font-size:12px;color:#666;line-height:1.3}
.q{margin:0 0 1.5em}
.qt{font-weight:700}.qt .katex{font-weight:400}
.qnum{font-weight:900;color:#1e3a8a;margin-right:6px}
.qtag{font-size:.66em;background:#eef2ff;color:#4338ca;padding:2px 8px;border-radius:20px;margin-left:6px;font-weight:700;white-space:nowrap}
.q svg{max-width:100%;height:auto}
.q .fig svg,.q>div>svg{display:block;margin:0 auto}
.choices{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.3em 1em;margin:.5em 0 0 1em}
.choices.one{grid-template-columns:minmax(0,1fr)}
.choice.ok{font-weight:700;color:#15803d}
.ans{margin:.5em 0 0 1em;font-size:.9em;color:#c0272d;font-weight:700}
.exp{margin:.4em 0 0 1em;padding:.5em .8em;background:#fffbeb;border:1px solid #fde68a;border-radius:8px;font-size:.82em;line-height:1.65;color:#5b2c0c}
.exp.cm{background:#f0fdf4;border-color:#86efac;color:#14532d}
.headline{font-size:.92em;font-weight:900;color:#5b21b6;background:#ede9fe;padding:3px 10px;border-radius:6px;margin:0 0 .7em}
.noans .aonly{display:none!important}
.katex{font-size:1.1em;line-height:1.2}
.q .katex svg{display:block;max-width:none;height:inherit;margin:0}   /* 루트 기호도 svg 다 — 그림용 규칙이 닿으면 루트가 사라진다 */
${o.css||''}
@media print{@page{size:A4;margin:0}html,body{background:#fff}#bar{display:none!important}#paper{padding:0;overflow:visible}
  .pg{margin:0;height:296.6mm;break-after:page;page-break-after:always;overflow:hidden}.pg.tall{height:auto;overflow:visible}.pg:last-child{break-after:auto;page-break-after:auto}
  .q{break-inside:avoid;page-break-inside:avoid}}
</style></head><body>
<div id="bar"><b>${esc(o.title)}</b><span>글자 크기 <input type="range" id="fsR" min="12" max="26" value="${fs}"> <span id="fsV">${fs}px</span></span>
<button id="b1">1단</button><button id="b2">2단</button>${o.ansToggle?`<button id="bA">정답·해설</button>`:''}<span>총 <span id="pgN">-</span>쪽</span><button id="bP">🖨️ 인쇄 / PDF 저장</button></div>
<div id="paper" class="${o.showAns===false?'noans':''}"></div>
<div id="src" style="display:none"><div class="ttl"><h1>${esc(o.title)}</h1>${o.meta?`<div class="meta">${esc(o.meta)}</div>`:''}<div class="name"><span>이름 ______________</span><span>점수 ________</span></div></div>
${o.items.map(it=>it.head?`<div class="it headline">${it.html}</div>`:it.html.replace('class="q"','class="it q"')).join('')}</div>
<script>
var fitFn=${examPaperFit.toString()};
var P=document.getElementById('paper'),H=document.querySelector('#src .ttl'),I=[].slice.call(document.querySelectorAll('#src>.it')),cols=${cols};
function $(i){return document.getElementById(i);}
function fit(){$('pgN').textContent=fitFn(P,I,H,cols);$('b1').className=cols===1?'on':'';$('b2').className=cols===2?'on':'';if($('bA'))$('bA').className=P.className==='noans'?'':'on';}
function wait(ms){return new Promise(function(r){setTimeout(r,ms);});}
/* 글꼴이 다 온 뒤에 쪽을 나누고 인쇄한다 */
async function go(){fit();for(var k=0;k<3;k++){if(document.fonts)await Promise.race([document.fonts.ready,wait(8000)]);await wait(40);}fit();}
window.gsReady=go();
$('fsR').oninput=function(){P.style.setProperty('--fs',this.value+'px');$('fsV').textContent=this.value+'px';fit();};
$('b1').onclick=function(){cols=1;fit();};$('b2').onclick=function(){cols=2;fit();};
if($('bA'))$('bA').onclick=function(){P.className=P.className==='noans'?'':'noans';fit();};
$('bP').onclick=function(){window.gsReady.then(function(){window.print();});};
${o.autoPrint===false?'':'window.gsReady.then(function(){return wait(150);}).then(function(){window.print();});'}
<${'/'}script></body></html>`;
}
