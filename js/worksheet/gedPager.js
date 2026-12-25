// === js/worksheet/gedPager.js ===
/* --------------------------------------------------------------------
   만능 학습지 쪽 나누기 (A4)
   쓰는 곳 : worksheet/gedCore.js 의 docHTML(인쇄창) · teacher/gedWorksheet.js 의 [📄 A4 편집]

   브라우저에 쪽 나눔을 맡기면, 개념 글이 한 줄만 길어져도 개념 카드가 통째로 2쪽으로 밀려
   1쪽에는 제목과 이름·날짜 칸만 남는다. 그래서 인쇄 전에 높이를 재어 어디서 쪽을 나눌지 직접 정한다.
     1) 1쪽의 첫 카드(보통 개념)는 반드시 1쪽에서 시작한다. 넘치면 글자·그림을 조금 줄여(최소 72%) 넣고,
        그래도 안 되면 줄(li·p) 사이에서 잘라 다음 쪽으로 잇는다.
        '이 학습지를 쓰는 방법' 안내가 함께 있어 넘칠 때는 안내를 한 줄로 접는다(data-gfmini).
     2) 제목(h2·h3)은 뒤따르는 카드와 떨어지지 않는다.
     3) 칸보다 긴 수식은 잘리지 않게 그 수식만 줄인다.
   화면(.gsheet.a4)과 인쇄의 폭·글자 크기가 같아서, 화면에서 나눈 자리가 인쇄에서도 그대로다.

   ⚠️ gedPageFit 은 toString() 으로 인쇄창에 그대로 옮겨 쓴다. 바깥 변수·도우미를 쓰지 말고,
      Babel 이 도우미 함수를 끼워 넣는 문법(전개 · 구조분해 · typeof · 클래스)도 쓰지 않는다.
   표시는 style 과 data-gf* 속성으로만 남긴다 → GS.cleanHtml 이 저장할 때 지운다 (gedPageClean).
   -------------------------------------------------------------------- */

/* 쪽 나누기가 남긴 표시를 지운다 */
function gedPageClean(root){
  var i,e,L;
  L=root.querySelectorAll('.qgrid[data-gfgrid]');           // 인쇄창에서 쪽마다 나눠 둔 격자를 하나로 되돌린다
  for(i=0;i<L.length;i++){e=L[i];while(e.firstChild)e.previousElementSibling.appendChild(e.firstChild);e.parentNode.removeChild(e);}
  L=root.querySelectorAll('[data-gfpb]');
  for(i=0;i<L.length;i++){e=L[i];e.style.marginTop='';e.removeAttribute('data-gfpb');if(!e.getAttribute('style'))e.removeAttribute('style');}
  L=root.querySelectorAll('[data-gffit]');
  for(i=0;i<L.length;i++){e=L[i];e.style.removeProperty('--fit');e.removeAttribute('data-gffit');if(!e.getAttribute('style'))e.removeAttribute('style');}
  L=root.querySelectorAll('[data-gfw]');
  for(i=0;i<L.length;i++){e=L[i];e.style.maxWidth=e.getAttribute('data-gfw');e.removeAttribute('data-gfw');if(!e.getAttribute('style'))e.removeAttribute('style');}
  L=root.querySelectorAll('[data-gftx]');
  for(i=0;i<L.length;i++){e=L[i];e.style.fontSize=e.getAttribute('data-gftx');e.removeAttribute('data-gftx');if(!e.getAttribute('style'))e.removeAttribute('style');}
  L=root.querySelectorAll('[data-gfmini]');
  for(i=0;i<L.length;i++)L[i].removeAttribute('data-gfmini');
  L=root.querySelectorAll('[data-gfsplit]');
  for(i=0;i<L.length;i++)L[i].removeAttribute('data-gfsplit');
}

/* sheet : .gsheet.a4 요소.  opts.fit=false → 글자를 줄이지 않고 자르기만 한다 · opts.split → 2단 격자를 쪽마다 나눈다(인쇄창)
   돌려주는 값 {pages, shrunk:[개념 등 줄인 비율], cut:자른 카드 수} */
function gedPageFit(sheet,opts,clean){
  opts=opts||{};
  clean(sheet);
  sheet.style.minHeight='';
  var PH=1122.52,GAP=16,MT=45.35,BODY=1027;        // A4 세로 297mm · 화면의 쪽 사이 틈 · 위 여백 12mm · 본문 273mm(1031.8px)에서 조금 뺀 값
  var MIN=0.72,Z=sheet.getBoundingClientRect().width/793.7||1;
  var res={pages:1,shrunk:[],cut:0},page=0;
  function box(e){var r=e.getBoundingClientRect(),s=sheet.getBoundingClientRect();return{t:(r.top-s.top)/Z,b:(r.bottom-s.top)/Z,w:r.width/Z,h:r.height/Z};}
  function shown(e){return e.getClientRects().length>0;}
  function limit(){return page*(PH+GAP)+MT+BODY;}
  function start(){return page*(PH+GAP)+MT;}
  /* 요소를 다음 쪽 맨 위로 내린다 (같은 줄의 카드는 함께) */
  function push(list){
    page++;
    var k,i,e,m;
    for(i=0;i<list.length;i++){
      e=list[i];e.setAttribute('data-gfpb','1');
      for(k=0;k<3;k++){m=start()-box(e).t;if(Math.abs(m)<0.4)break;
        e.style.marginTop=((parseFloat(e.style.marginTop)||(k?0:parseFloat(getComputedStyle(e).marginTop))||0)+m)+'px';}
    }
  }
  /* 카드의 글자를 f 배, 그림을 g 배로 */
  function scale(card,f,g){
    var S=card.querySelectorAll('svg'),i,s,w;
    if(!card.hasAttribute('data-gffit')){
      for(i=0;i<S.length;i++){s=S[i];if(s.closest('.katex')||!shown(s))continue;s.setAttribute('data-gf0',box(s).w);}
      card.setAttribute('data-gffit','1');
    }
    card.style.setProperty('--fit',f);
    for(i=0;i<S.length;i++){s=S[i];w=s.getAttribute('data-gf0');if(!w)continue;
      if(!s.hasAttribute('data-gfw'))s.setAttribute('data-gfw',s.style.maxWidth||'');
      s.style.setProperty('max-width',(w*g)+'px','important');}
  }
  function unscale(card){
    var S=card.querySelectorAll('[data-gfw]'),i;
    for(i=0;i<S.length;i++){S[i].style.maxWidth=S[i].getAttribute('data-gfw');S[i].removeAttribute('data-gfw');}
    card.style.removeProperty('--fit');card.removeAttribute('data-gffit');
  }
  /* 카드들이 이 쪽에 들어갈 때까지 줄인다. 글자가 덜 작아지도록 그림을 더 많이 줄인다(제곱 배).
     figOnly 면 글자는 그대로 두고 그림만 줄인다. min 까지 줄여도 안 되면 원래 크기로 되돌리고 false */
  function shrink(cards,min,figOnly){
    var f,i;
    if(opts.fit===false)return false;
    for(f=0.98;f>=min-0.001;f-=0.02){
      for(i=0;i<cards.length;i++)scale(cards[i],figOnly?1:f,figOnly?f:Math.max(0.6,f*f));
      if(low(cards)<=limit()){if(!figOnly)res.shrunk.push(Math.round(f*100)/100);return true;}
    }
    for(i=0;i<cards.length;i++)unscale(cards[i]);
    return false;
  }
  /* 카드 안에서 자를 수 있는 가장 작은 덩어리 */
  function leaves(el,out){
    var C=el.children,i,c;
    for(i=0;i<C.length;i++){c=C[i];if(!shown(c))continue;
      if(c.tagName==='UL'||c.tagName==='OL'||c.className==='gen'||c.className==='cex'||c.className.indexOf('sol')===0||c.className==='pslot'||c.className==='cslot')leaves(c,out);
      else if(getComputedStyle(c).display.indexOf('inline')!==0)out.push(c);}
    return out;
  }
  function cut(card){
    var L=leaves(card,[]),i,b;
    card.setAttribute('data-gfsplit','1');res.cut++;
    for(i=0;i<L.length;i++){b=box(L[i]);if(b.b>limit()-14&&b.t>start()+4&&b.h<BODY)push([L[i]]);}
    while(box(card).b>limit()+4)page++;             // 한 덩어리가 한 쪽보다 길 때
  }

  /* 1. 칸보다 긴 수식 줄이기 */
  var T=sheet.querySelectorAll('.tx'),i,j,e,p,w,tw;
  for(i=0;i<T.length;i++){
    e=T[i];if(!shown(e))continue;
    p=e.parentElement;while(p&&p!==sheet&&getComputedStyle(p).display.indexOf('inline')===0)p=p.parentElement;
    if(!p)continue;
    w=p.getBoundingClientRect().width/Z-parseFloat(getComputedStyle(p).paddingLeft)-parseFloat(getComputedStyle(p).paddingRight);
    if(p.className.indexOf('ch')===0)w-=30;
    tw=e.getBoundingClientRect().width/Z;
    if(tw>w+1&&w>40){e.setAttribute('data-gftx',e.style.fontSize||'');e.style.fontSize=Math.max(0.5,w/tw*0.98).toFixed(3)+'em';}
  }

  /* 2. 덩어리 목록 : 제목은 뒤 카드에 붙인다. cards = 줄일 수 있는 카드, els = 맨 앞 요소(들) */
  var chunks=[],cur=null,force=false;
  function add(els,kind){
    if(!cur){cur={first:els,cards:[],last:els,force:force};force=false;}
    cur.last=els;
    if(kind==='card'){cur.cards=els;cur.concept=els[0].className.indexOf('concept')>=0||els[0].className.indexOf(' ex')>=0;chunks.push(cur);cur=null;}
  }
  function walk(el){
    var C=el.children,k,c,row,q;
    for(k=0;k<C.length;k++){
      c=C[k];
      if(c.className==='pgbreak'){force=true;continue;}
      if(!shown(c)||c.className.indexOf('noprint')>=0)continue;
      if(c.className.indexOf('qgrid')>=0){
        for(j=0;j<c.children.length;){row=[c.children[j]];q=box(row[0]).t;j++;
          while(j<c.children.length&&Math.abs(box(c.children[j]).t-q)<2){row.push(c.children[j]);j++;}
          add(row,'card');}
      }else if(/^card( |$)/.test(c.className))add([c],'card');
      else if(c.tagName==='DIV'&&!c.className)walk(c);
      else add([c],'head');
    }
  }
  walk(sheet);
  if(cur)chunks.push(cur);

  /* 3. 앞에서부터 쪽에 담는다 */
  function low(els){var m=0,k;for(k=0;k<els.length;k++)m=Math.max(m,box(els[k]).b+(els[k].parentElement.className.indexOf('qgrid')>=0?13:0));   // 격자 안 카드는 아래 여백이 남아 빈 쪽을 만들 수 있다
   return m;}
  var c,only,prev=null,solo=false;                  // solo : prev 가 이 쪽의 첫 문항이다
  for(i=0;i<chunks.length;i++){
    c=chunks[i];
    only=i===0;                                     // 이 쪽에 앞선 카드가 없다 (제목·이름 칸뿐)
    if(c.force&&i>0){push(c.first);only=true;}
    if(low(c.last)<=limit()){solo=only;prev=c;continue;}
    if(!only){
      /* 안내 상자 + 첫 개념은 1쪽에 함께 넣어 본다. 그 밖의 개념·예제는 살짝(90%까지) 줄여 들어가면 넣는다 */
      if(c.concept&&i===1&&page===0&&prev&&prev.cards[0]&&prev.cards[0].className.indexOf('intro')>=0){
        /* 그래도 안 들어가면 안내 상자를 한 줄로 접고 개념을 1쪽에서 시작한다 (개념이 2쪽으로 밀리면 1쪽이 거의 비므로) */
        if(!shrink([prev.cards[0]].concat(c.cards),0.8)){
          if(opts.fit!==false)prev.cards[0].setAttribute('data-gfmini','1');
          if(low(c.last)>limit()&&!shrink(c.cards,MIN))cut(c.cards[0]);
        }
        solo=true;prev=c;continue;}
      else if(c.concept&&shrink(c.cards,0.9)){prev=c;continue;}
      /* 그림이 큰 문항이 한 쪽에 하나씩만 놓이지 않게, 그림만 줄여(70%까지) 두 문항을 한 쪽에 넣어 본다 */
      else if(!c.concept&&solo&&prev&&!prev.concept&&!prev.cards[0].hasAttribute('data-gffit')&&shrink(prev.cards.concat(c.cards),0.7,true)){solo=false;prev=c;continue;}
      push(c.first);solo=true;
      if(low(c.last)<=limit()){prev=c;continue;}
    }
    if(c.cards.length&&!shrink(c.cards,MIN)){
      if(c.cards.length===1)cut(c.cards[0]);
      else while(low(c.last)>limit())page++;
    }
    prev=c;
  }
  res.pages=page+1;

  /* 4. 인쇄창 : 2단 격자를 쪽마다 따로 떼어, 격자 안 쪽 나눔을 지원하지 않는 브라우저에서도 카드가 잘리지 않게 한다 */
  if(opts.split){
    var G=sheet.querySelectorAll('.qgrid'),g,kids,ng;
    for(i=0;i<G.length;i++){
      g=G[i];kids=[].slice.call(g.children);ng=null;var top=[];
      for(j=0;j<kids.length;j++)top.push(box(kids[j]).t);      // 옮기기 전에 자리를 재어 둔다
      for(j=0;j<kids.length;j++){
        if(j>0&&kids[j].hasAttribute('data-gfpb')&&top[j]>top[j-1]+2){
          e=g.cloneNode(false);e.setAttribute('data-gfgrid','1');e.setAttribute('data-gfpb','1');
          (ng||g).parentNode.insertBefore(e,(ng||g).nextSibling);ng=e;
        }
        if(ng)ng.appendChild(kids[j]);
      }
    }
    G=sheet.querySelectorAll('.qgrid[data-gfgrid]>[data-gfpb]');
    for(i=0;i<G.length;i++)G[i].setAttribute('data-gfin','1');   // 쪽 나눔은 격자가 맡는다
  }
  T=sheet.querySelectorAll('[data-gf0]');for(i=0;i<T.length;i++)T[i].removeAttribute('data-gf0');
  sheet.style.minHeight=((page+1)*(PH+GAP)-GAP)+'px';
  return res;
}
