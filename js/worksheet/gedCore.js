// === js/worksheet/gedCore.js ===
/* =====================================================================
   만능 학습지(GED Sheet) 공통 엔진  —  네임스페이스 GS
   - 수식 표기 도우미 (nf, par, xm, ym, tail, tex, poly ...)
   - 보기(4지선다) 생성 도우미 (numChoices, stepChoices, coordChoices ...)
   - SVG 도형 렌더러 (좌표평면 planeSVG, 수직선, 내분점, 조립제법 표, 사상도)
   - 문제 카드 / 학습지 전체 HTML 템플릿 + 인쇄용 CSS
   기존 앱의 전역 이름(pick, shuffle 등)과 충돌하지 않도록 모두 GS 안에 둔다.
   ===================================================================== */
var GS=(function(){
  let UID=0;
  const nf=v=>Number.isInteger(v)?String(v):String(Math.round(v*1000)/1000);
  const par=v=>v<0?`(${nf(v)})`:nf(v);
  const xm=p=>p===0?'x':(p>0?`x-${nf(p)}`:`x+${nf(-p)}`);
  const ym=q=>q===0?'y':(q>0?`y-${nf(q)}`:`y+${nf(-q)}`);
  const tail=q=>q===0?'':(q>0?`+${nf(q)}`:`-${nf(-q)}`);
  const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const tex=t=>`<span class="tx" contenteditable="false" data-tex="${esc(t)}"></span>`;
  const pr=(a,b)=>`(${nf(a)},\\ ${nf(b)})`;
  const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
  const pick=arr=>arr[rnd(0,arr.length-1)];
  const nz=(a,b)=>{let v=rnd(a,b);let g=0;while(v===0&&g++<20)v=rnd(a,b);return v===0?1:v;};
  const CIRC=['①','②','③','④'];
  const isInt=v=>Math.abs(v-Math.round(v))<1e-9;
  const sqrtTex=n=>{const s=Math.round(Math.sqrt(n));return s*s===n?nf(s):`\\sqrt{${nf(n)}}`;};
  const sqrtTxt=n=>{const s=Math.round(Math.sqrt(n));return s*s===n?nf(s):`√${nf(n)}`;};

  function shuffleWith(rng,arr){const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
  const shuffle=arr=>shuffleWith(Math.random,arr);
  function mulberry(seed){let t=seed>>>0;return()=>{t+=0x6D2B79F5;let r=Math.imul(t^t>>>15,1|t);r^=r+Math.imul(r^r>>>7,61|r);return((r^r>>>14)>>>0)/4294967296;};}

  /* 다항식 항 표기 : 계수 c, 변수식 v("x^3","x","" 상수) */
  function term(c,v,first){
    if(c===0)return'';
    let s='';
    if(c<0)s='-';else if(!first)s='+';
    const a=Math.abs(c);
    if(v==='')s+=nf(a);else s+=(a===1?'':nf(a))+v;
    return s;
  }
  function poly(coefs){let s='',first=true;for(const[c,v]of coefs){const t=term(c,v,first);if(t){s+=t;first=false;}}return s||'0';}

  /* ---------- 보기 만들기 ---------- */
  function numChoices(ans){
    let off=rnd(0,3);
    if(ans>=1&&ans-off<1)off=ans-1;
    const lo=ans-off;
    return{list:[0,1,2,3].map(i=>nf(lo+i)),ans:off};
  }
  function stepChoices(ans,step){let off=rnd(0,3);while(ans-off*step<1&&off>0)off--;const lo=ans-off*step;return{list:[0,1,2,3].map(i=>nf(lo+i*step)),ans:off};}
  /* 정답 1개 + 후보 목록에서 서로 다른 오답 3개 → 섞어서 {list, ans} */
  function pickChoices(correct,cands,fallback){
    const seen=new Set([correct]);const wrongs=[];
    for(const c of cands){if(!seen.has(c)){seen.add(c);wrongs.push(c);}if(wrongs.length===3)break;}
    let k=1;while(wrongs.length<3&&fallback){const c=fallback(k++);if(c&&!seen.has(c)){seen.add(c);wrongs.push(c);}if(k>40)break;}
    const sh=shuffle([{c:correct,ok:true},...wrongs.map(c=>({c,ok:false}))]);
    return{list:sh.map(o=>o.c),ans:sh.findIndex(o=>o.ok)};
  }
  /* 좌표 보기 : 정답 (X,Y) + 부호/자리 바꾼 오답 */
  function coordChoices(X,Y){
    const cands=[[Y,X],[-X,Y],[X,-Y],[-X,-Y],[X+1,Y],[X,Y+1],[X-1,Y-1]].map(([a,b])=>pr(a,b));
    return pickChoices(pr(X,Y),cands,k=>pr(X+k,Y-k));
  }
  function choicesHTML(list,one,raw){
    return`<div class="choices${one?' one':''}">`+list.map((c,i)=>`<span class="ch"><span class="ci">${CIRC[i]}</span> ${raw?c:tex(c)}</span>`).join('')+`</div>`;
  }

  /* =====================================================================
     SVG 렌더러
     ===================================================================== */
  const F='font-family="Jua, Gaegu, sans-serif"';
  const NAVY='#123a6b',RED='#c0272d',GREEN='#1b7f3b',GREY='#9aa7b8';

  /* 그림 글자 너비 어림값(px). 태그는 빼고 센다. ^2 처럼 쓴 지수는 작게, √( ) 의 괄호는 그리지 않으므로 뺀다 */
  function textW(str,fs){
    const t=String(str).replace(/<[^>]*>/g,'').replace(/&[a-z]+;/g,'<').replace(/√\(([^()]*)\)/g,'√$1');
    let w=0;
    for(let i=0;i<t.length;i++){let ch=t[i],k=1;if(ch==='^'){ch=t[++i]||'';k=.68;}
      w+=k*(/[가-힣]/.test(ch)?.95:/[A-Z]/.test(ch)?.72:/[(),.:' ]/.test(ch)?.33:/[−+=≤≥<>√-]/.test(ch)?.58:.54);}
    return w*fs;
  }
  /* 이름표 자리 고르기 : 그림 안의 글자가 서로 겹치거나 선에 걸리거나 그림 밖으로 잘리지 않게 한다.
     line·curve·block 으로 먼저 그린 것을 알려 두고, place(후보들,…) 을 부르면 가장 덜 부딪히는 후보를 돌려준다.
     후보는 {x,y,a} (글자 기준점과 text-anchor) 이고 앞에 둔 후보일수록 우선한다. planeSVG 와 시험지 그림(examFig.js)이 함께 쓴다. */
  function labelPlacer(W,H){
    const boxes=[],pts=[];
    const box=(c,w,fs)=>{const l=c.a==='middle'?c.x-w/2:c.a==='end'?c.x-w:c.x;return{l,r:l+w,t:c.y-fs*.76,b:c.y+fs*.08};};
    const P={
      line(x1,y1,x2,y2,k){const n=Math.max(1,Math.ceil(Math.hypot(x2-x1,y2-y1)/4));for(let i=0;i<=n;i++)pts.push([x1+(x2-x1)*i/n,y1+(y2-y1)*i/n,k||6]);},
      curve(list,k){for(let i=1;i<list.length;i++)P.line(list[i-1][0],list[i-1][1],list[i][0],list[i][1],k);},
      block(l,t,r,b,k){boxes.push({l,t,r,b,k:k||60});},
      dot(x,y,r){P.block(x-r,y-r,x+r,y+r,60);},
      cost(q){let v=0;
        v+=40*(Math.max(0,3-q.l)+Math.max(0,q.r-W+3)+Math.max(0,3-q.t)+Math.max(0,q.b-H+3));
        for(const o of boxes){const w=Math.min(q.r,o.r)-Math.max(q.l,o.l)+2,h=Math.min(q.b,o.b)-Math.max(q.t,o.t)+2;if(w>0&&h>0)v+=o.k*(.5+Math.min(4,w*h/40));}
        for(const p of pts)if(p[0]>q.l-1&&p[0]<q.r+1&&p[1]>q.t-1&&p[1]<q.b+1)v+=p[2];
        return v;},
      /* step : 뒤 후보로 갈 때마다 더하는 값 */
      place(cands,w,fs,step){let best=null,bv=Infinity;
        cands.forEach((c,i)=>{const q=box(c,w,fs),v=P.cost(q)+(c.p!=null?c.p:i*(step==null?4:step));if(v<bv-1e-6){bv=v;best=[c,q];}});
        boxes.push({...best[1],k:80});return best[0];},
    };
    return P;
  }
  /* 점 이름처럼 '점 둘레 아무 데나' 붙는 글자의 후보 8곳. dx,dy 의 부호 쪽부터 */
  function around(x,y,fs,dx,dy,gap){
    const g=gap||10,sx=dx<0?-1:1,sy=dy<0?-1:1;
    const at=(hx,vy)=>({x:x+hx*(vy?g*.8:g+2),y:vy<0?y-g:vy>0?y+g+fs*.76:y+fs*.36,a:hx<0?'end':hx>0?'start':'middle'});
    const near=[[sx,sy],[-sx,sy],[sx,-sy],[-sx,-sy],[0,sy],[sx,0],[0,-sy],[-sx,0]].map(c=>at(...c));
    const far=[[sx,sy],[-sx,sy],[sx,-sy],[-sx,-sy]].map(([a,b])=>{const c=at(a,b);return{...c,x:c.x+a*7,y:c.y+b*7};});
    /* '시작점'처럼 긴 이름은 가까운 자리가 모두 막힐 수 있다 → 한두 줄 더 떨어진 자리도 본다 */
    const more=[1,1.9].flatMap(k=>[[sx,sy],[-sx,sy],[0,sy],[0,-sy],[sx,-sy],[-sx,-sy]].map(([a,b])=>{const c=at(a,b);return{...c,y:c.y+b*k*fs};}));
    return near.concat(far,more).map((c,i)=>({...c,p:i*3}));
  }

  /* 좌표평면
     g : {xmin,xmax,ymin,ymax,s?,grid?(기본 true),maxW?}
     items : [{t:'fn'|'circle'|'vline'|'hline'|'seg'|'pt'|'text'|'rangle'|'vdash', ...}] */
  function planeSVG(g,items){
    const{xmin,xmax,ymin,ymax}=g;const pad=g.pad||44;const maxW=g.maxW||440;
    const s=Math.max(14,Math.min(g.s||36,Math.floor((maxW-pad*2)/Math.max(1,xmax-xmin)),Math.floor((maxW-pad*2)/Math.max(1,ymax-ymin))));
    const grid=g.grid!==false;
    const W=(xmax-xmin)*s+pad*2,H=(ymax-ymin)*s+pad*2;
    const X=x=>Math.round((pad+(x-xmin)*s)*10)/10,Y=y=>Math.round((pad+(ymax-y)*s)*10)/10;
    const id='gsclip'+(++UID);
    const fsz=Math.max(17,Math.min(24,Math.round(s*0.76)));
    /* 눈금 숫자 : 칸보다 커지지 않게. x축의 −1 과 y축의 −1 은 원점 왼쪽 아래에서 만나므로 한도(m1)를 더 낮게 둔다 */
    const tf=Math.max(15,Math.min(24,Math.round(s*.64))),m1=Math.max(13,Math.floor((s-4)/1.39));
    const lp=labelPlacer(W,H),late=[];               // late : 도형을 다 그린 뒤 자리를 고르는 글자
    const L=(x1,y1,x2,y2,c,w,dash='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${dash?`stroke-dasharray="${dash}"`:''} stroke-linecap="square"/>`;
    let o=`<svg class="plane" viewBox="0 0 ${W} ${H}" width="${W}" xmlns="http://www.w3.org/2000/svg" ${F}>`;
    o+=`<defs><clipPath id="${id}"><rect x="${X(xmin)-2}" y="${Y(ymax)-2}" width="${(xmax-xmin)*s+4}" height="${(ymax-ymin)*s+4}"/></clipPath></defs>`;
    o+=`<rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>`;
    if(grid){
      for(let i=xmin;i<=xmax;i++)o+=L(X(i),Y(ymin),X(i),Y(ymax),'#8d8d8d',1.3);
      for(let j=ymin;j<=ymax;j++)o+=L(X(xmin),Y(j),X(xmax),Y(j),'#8d8d8d',1.3);
    }
    /* 축 */
    o+=L(X(xmin)-14,Y(0),X(xmax)+14,Y(0),'#000',4)+L(X(0),Y(ymin)+14,X(0),Y(ymax)-14,'#000',4);
    o+=`<polygon points="${X(xmax)+20},${Y(0)} ${X(xmax)+7},${Y(0)-7} ${X(xmax)+7},${Y(0)+7}" fill="#000"/>`;
    o+=`<polygon points="${X(0)},${Y(ymax)-20} ${X(0)-7},${Y(ymax)-7} ${X(0)+7},${Y(ymax)-7}" fill="#000"/>`;
    o+=`<text x="${X(xmax)+24}" y="${Y(0)+9}" font-size="${fsz+4}" font-style="italic">x</text>`;
    o+=`<text x="${X(0)+11}" y="${Y(ymax)-22}" font-size="${fsz+4}" font-style="italic">y</text>`;
    lp.line(X(xmin)-14,Y(0),X(xmax)+14,Y(0),7);lp.line(X(0),Y(ymin)+14,X(0),Y(ymax)-14,7);
    lp.block(X(xmax)+22,Y(0)-8,W,Y(0)+13);lp.block(X(0)+9,Y(ymax)-42,X(0)+11+fsz*.6,Y(ymax)-16);
    /* 눈금 */
    /* 좌표를 알려 주는 점(guide)의 x·y 값은 빨간 굵은 글씨로 그 자리의 검정 눈금 숫자를 '대신'한다 — 겹쳐 쓰면 둘 다 안 읽힌다 */
    const gX=new Set(),gY=new Set();
    for(const it of(items||[]))if(it.t==='pt'&&it.guide&&!it.nolabel){if(it.x&&it.xl===undefined)gX.add(it.x);if(it.y&&it.yl===undefined)gY.add(it.y);}
    if(g.ticks!==false){
      const step=(xmax-xmin)>14?2:1;
      /* 눈금 숫자도 [숫자·수식 크기](--ms)를 따른다. 칸 너비의 0.9배(px)를 넘지 않게 해서 옆 숫자('-6' 두 글자)와 겹치지 않는다 */
      const maxPx=Math.max(14,Math.floor(s*step*0.9));
      const cap=v=>v===-1?Math.min(m1,maxPx):maxPx;
      const tk=v=>`font-size="${Math.min(tf,cap(v))}" style="font-size:min(calc(var(--ms,1)*${tf}px),${cap(v)}px);font-weight:600"`;
      /* 자리는 학생이 글자를 가장 크게 켰을 때(cap)를 기준으로 비워 둔다 */
      const keep=(x,y,a,v)=>{const f=Math.min(cap(v),tf*1.3),w=textW(v,f),l=a==='middle'?x-w/2:x-w;lp.block(l,y-f*.76,l+w,y+1,80);};
      for(let i=xmin;i<=xmax;i++){if(i===0||i%step)continue;o+=L(X(i),Y(0)-5,X(i),Y(0)+5,'#000',2.6);if(gX.has(i))continue;const y=Y(0)+Math.min(tf,cap(i))+5;keep(X(i),y,'middle',i);o+=`<text x="${X(i)}" y="${y}" ${tk(i)} text-anchor="middle">${i}</text>`;}
      for(let j=ymin;j<=ymax;j++){if(j===0||j%step)continue;o+=L(X(0)-5,Y(j),X(0)+5,Y(j),'#000',2.6);if(gY.has(j))continue;const y=Y(j)+Math.round(Math.min(tf,cap(j))*.36+(j===-1&&s<36?s*.16:0));keep(X(0)-9,y,'end',j);o+=`<text x="${X(0)-9}" y="${y}" ${tk(j)} text-anchor="end">${j}</text>`;}
    }
    /* 요소 */
    let c='',dots='';const seenX=new Set(),seenY=new Set();
    /* 축 위의 값 자리 : x값은 축 아래 → 위, y값은 축 왼쪽 → 오른쪽 (flip 이면 거꾸로), 그다음 조금씩 비켜서 */
    const axisAt=(ax,v,fs,flip)=>{
      const out=[];
      if(ax==='x'){const x=X(v),dn=Y(0)+fs*.76+7,up=Y(0)-9;for(const d of[0,-6,6,-12,12])(flip?[up,dn]:[dn,up]).forEach((y,i)=>out.push({x:x+d,y,a:'middle',p:i*9+Math.abs(d)*1.5}));}
      else{const y=Y(v)+fs*.36;for(const d of[0,-6,6,-12,12])(flip?[1,-1]:[-1,1]).forEach((u,i)=>out.push({x:X(0)+u*10,y:y+d,a:u<0?'end':'start',p:i*9+Math.abs(d)*1.5}));}
      return out;};
    for(const it of(items||[])){
      if(it.t==='fn'){
        const col=it.color||NAVY,w=it.width||(it.dash?2.6:4.2);
        const from=it.from!==undefined?it.from:xmin,to=it.to!==undefined?it.to:xmax;
        let d='',open=false;
        for(let k=0;k<=800;k++){const x=from+(to-from)*k/800,y=it.f(x);
          const ok=isFinite(y)&&!isNaN(y)&&y>=ymin-2&&y<=ymax+2;
          if(ok){d+=(open?' L ':' M ')+X(x)+' '+Y(y);open=true;}else open=false;}
        if(!it.dash)for(const part of d.split(' M ')){const q=part.replace(/M|L/g,' ').trim().split(/\s+/).map(Number),li=[];for(let k=0;k+1<q.length;k+=2)li.push([q[k],q[k+1]]);if(li.length>1)lp.curve(li,3);}
        c+=`<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" ${it.dash?`stroke-dasharray="${typeof it.dash==='string'?it.dash:'9 7'}"`:''}/>`;
      }
      else if(it.t==='circle'){const li=[];for(let k=0;k<=48;k++)li.push([X(it.cx)+it.r*s*Math.cos(k*Math.PI/24),Y(it.cy)+it.r*s*Math.sin(k*Math.PI/24)]);lp.curve(li,5);c+=`<circle cx="${X(it.cx)}" cy="${Y(it.cy)}" r="${it.r*s}" fill="none" stroke="${it.color||NAVY}" stroke-width="${it.width||4}"/>`;}
      else if(it.t==='vline'){c+=L(X(it.x),Y(ymin),X(it.x),Y(ymax),it.color||RED,it.width||3,it.dash===undefined?'10 7':it.dash);
        lp.line(X(it.x),Y(ymin),X(it.x),Y(ymax),5);
        if(it.label){const x=X(it.x),t=Y(ymax)+fsz+4,b=Y(ymin)-8;late.push({s:it.label,fs:fsz+1,col:it.color||RED,it:1,c:[t,t+fsz+6,b,b-fsz-6].flatMap(y=>[{x:x+8,y,a:'start'},{x:x-8,y,a:'end'}])});}}
      else if(it.t==='hline'){c+=L(X(xmin),Y(it.y),X(xmax),Y(it.y),it.color||RED,it.width||3,it.dash===undefined?'10 7':it.dash);
        lp.line(X(xmin),Y(it.y),X(xmax),Y(it.y),5);
        if(it.label){const y=Y(it.y),up=y-8,dn=y+fsz+4;late.push({s:it.label,fs:fsz+1,col:it.color||RED,it:1,c:[{x:X(xmax)-8,y:up,a:'end'},{x:X(xmax)-8,y:dn,a:'end'},{x:X(xmin)+4,y:up,a:'start'},{x:X(xmin)+4,y:dn,a:'start'}]});}}
      else if(it.t==='vdash'){c+=L(X(it.x),Y(ymin),X(it.x),Y(ymax),it.color||'#000',1.8,'7 6');}
      else if(it.t==='seg'){lp.line(X(it.x1),Y(it.y1),X(it.x2),Y(it.y2),it.dash?1.5:4);c+=L(X(it.x1),Y(it.y1),X(it.x2),Y(it.y2),it.color||NAVY,it.width||4,it.dash||'');}
      else if(it.t==='pt'){
        const col=it.color||RED;
        if(it.guide){
          c+=L(X(it.x),Y(0),X(it.x),Y(it.y),col,1.8,'6 5')+L(X(0),Y(it.y),X(it.x),Y(it.y),col,1.8,'6 5');
          if(!it.nolabel){
            /* 값이 같은 점이 둘이면(대칭이동한 두 점, 범위 끝과 꼭짓점이 같은 점) 축의 숫자는 한 번만 쓴다 */
            if(it.x&&!(it.xl===undefined&&seenX.has(it.x))){seenX.add(it.x);late.push({s:it.xl!==undefined?it.xl:nf(it.x),fs:it.x===-1?Math.min(fsz,m1):fsz,col,b:1,c:axisAt('x',it.x,it.x===-1?Math.min(fsz,m1):fsz),pr:0});}
            if(it.y&&!(it.yl===undefined&&seenY.has(it.y))){seenY.add(it.y);late.push({s:it.yl!==undefined?it.yl:nf(it.y),fs:it.y===-1?Math.min(fsz,m1):fsz,col,b:1,it:it.yl!==undefined,c:axisAt('y',it.y,it.y===-1?Math.min(fsz,m1):fsz),pr:0});}
          }
        }
        /* 그림 가장자리의 점은 잘리지 않게 클립 밖에 그린다 */
        const dot=`<circle cx="${X(it.x)}" cy="${Y(it.y)}" r="${it.r||7}" fill="${it.hollow?'#fff':col}" stroke="${col}" stroke-width="3.2"/>`;
        if(it.x>=xmin&&it.x<=xmax&&it.y>=ymin&&it.y<=ymax){dots+=dot;lp.dot(X(it.x),Y(it.y),(it.r||7)+1);}else c+=dot;
        if(it.label){const dx=it.lx!==undefined?it.lx:12,dy=it.ly!==undefined?it.ly:-12;
          const px=X(it.x),py=Y(it.y);
          const fs=/[가-힣]{2}/.test(it.label)?fsz-2:fsz+3;             // '시작점' 같은 낱말은 A·P 보다 작게
          late.push({s:it.label,fs,col,b:1,c:[{x:px+dx,y:py+dy,a:'start',p:0},...around(px,py,fs,dx,dy,(it.r||7)+5)]});}
      }
      else if(it.t==='text'){
        const fs=it.size||fsz,a=it.anchor||'start',x=X(it.x),y=Y(it.y),str=it.s!==undefined?it.s:it.text;
        /* ax:'x'|'y' = 축 위의 값(축 건너편으로만 옮긴다) · 그 밖의 글은 준 자리를 먼저 보고 조금씩 비켜 본다 */
        const near=[[0,0],[0,-.5],[0,.5],[.5,0],[-.5,0],[.6,-.6],[-.6,-.6],[.6,.6],[-.6,.6],[0,-1.1],[0,1.1],[1.1,0],[-1.1,0],[1.2,-1.1],[-1.2,-1.1],[1.2,1.1],[-1.2,1.1],
          ...[1.9,2.8,3.8].flatMap(k=>[[0,-k],[0,k],[k,-k*.6],[-k,-k*.6],[k,k*.6],[-k,k*.6],[k,0],[-k,0]])];
        late.push({s:str,fs,col:it.color||'#111',it:it.italic,halo:it.halo,pr:it.ax?0:1,
          c:it.ax?axisAt(it.ax,it.ax==='x'?it.x:it.y,fs,it.flip):it.fixed?[{x,y,a}]:near.map(([u,v],i)=>({x:x+u*fs,y:y+v*fs,a,p:i*3}))});}
      else if(it.t==='rangle'){const px=X(it.x),py=Y(it.y),k=9;const ux=it.u[0]*k,uy=-it.u[1]*k,vx=it.v[0]*k,vy=-it.v[1]*k;
        c+=`<path d="M ${px+ux} ${py+uy} L ${px+ux+vx} ${py+uy+vy} L ${px+vx} ${py+vy}" fill="none" stroke="#000" stroke-width="1.8"/>`;}
    }
    o+=`<g clip-path="url(#${id})">${c}</g>${dots}`;
    /* 글자는 맨 위에, 클립 없이. 축 위의 값 → 이름표 → 원점 O 순서로 자리를 고른다 */
    late.sort((a,b)=>(a.pr==null?1:a.pr)-(b.pr==null?1:b.pr));
    for(const t of late){const k=lp.place(t.c,textW(t.s,t.fs),t.fs);
      o+=`<text x="${+k.x.toFixed(1)}" y="${+k.y.toFixed(1)}" font-size="${t.fs}" fill="${t.col}" text-anchor="${k.a}" ${t.it?'font-style="italic"':''} ${t.halo?'paint-order="stroke" stroke="#fff" stroke-width="3" stroke-linejoin="round" font-weight="600"':t.b?'paint-order="stroke" stroke="#fff" stroke-width="2.5" stroke-linejoin="round" font-weight="700"':''}>${t.s}</text>`;}
    /* O 는 원점 왼쪽 아래가 기본. 눈금 숫자나 곡선이 있으면 다른 구석으로 비킨다. 숫자 0 이나 지수처럼 보이지 않게 기울인 바탕체 */
    const of=Math.max(14,Math.min(19,tf-3)),O=lp.place([[-1,1],[1,1],[-1,-1],[1,-1]].map(([u,v],i)=>({x:X(0)+u*5,y:Y(0)+(v>0?of*.76+5:-6),a:u<0?'end':'start',p:i*5})),of*.72,of);
    o+=`<text x="${O.x}" y="${+O.y.toFixed(1)}" font-size="${of}" text-anchor="${O.a}" font-family="'Times New Roman','Noto Serif',serif" font-style="italic">O</text></svg>`;
    return o;
  }

  /* 핵심 점 찍기(p1) 그림 — 무리함수 시작점 · 유리함수 점근선 교점 · 이차함수 꼭짓점
     kind : 'irr' | 'rat' | 'quad',  (m, n) : 핵심 점,  flip : 뒤집힌 모양
       irr  y=±√(x−m)+n      (flip → 오른쪽 아래로)
       rat  y=±2/(x−m)+n     (flip → 제2·4사분면 쪽)
       quad y=±(x−m)²+n      (flip → 위로 볼록) — lo ≤ x ≤ hi 에서만 굵게, 나머지는 옅은 점선
     opt  : {grid, ring, labels, win:{xmin..}, s, maxW, lo, hi, target:[x,y] (동그라미 칠 점, 기본은 (m,n)), tlabel}
     핵심 점에는 점을 찍지 않는다 — 학생이 그림에서 스스로 찾아 ○ 해야 하기 때문이다.
     ring:true 일 때만 원점과 핵심 점에 검정 동그라미(네임펜 자국)를 그린다 (정답·개념 예시용). */
  function keyPointSVG(kind,m,n,flip,opt){
    opt=opt||{};
    const w=opt.win||{xmin:-6,xmax:6,ymin:-6,ymax:6};
    const g={...w,s:opt.s||30,maxW:opt.maxW||420,grid:opt.grid!==false};
    const sg=flip?-1:1,items=[];
    if(kind==='irr'){
      items.push({t:'fn',f:x=>sg*Math.sqrt(x-m)+n,from:m,to:w.xmax+1,width:4.6});
    }else if(kind==='rat'){
      const f=x=>2*sg/(x-m)+n;
      items.push({t:'vline',x:m},{t:'hline',y:n},
        {t:'fn',f,from:w.xmin-3,to:m-0.03,width:4.6},{t:'fn',f,from:m+0.03,to:w.xmax+3,width:4.6});
    }else{
      const f=x=>sg*(x-m)**2+n;
      if(opt.lo!==undefined)items.push({t:'fn',f,color:'#c3ccd8',dash:'7 7',width:2.2},{t:'fn',f,from:opt.lo,to:opt.hi,width:5});
      else items.push({t:'fn',f,width:4.6});
    }
    const T=opt.target||[m,n];
    if(opt.ring){
      if(kind!=='quad')items.push({t:'circle',cx:0,cy:0,r:.5,color:'#111',width:3.6});   // 이차함수는 원점에 ○ 하지 않는다
      items.push({t:'circle',cx:T[0],cy:T[1],r:.5,color:'#111',width:3.6});
      if(opt.labels){
        /* 이름표는 곡선이 지나가지 않는 쪽에 둔다
           무리함수 : 곡선이 오른쪽으로 뻗으니 왼쪽 위(뒤집힌 모양은 왼쪽 아래) / 유리함수 : 곡선이 없는 사분면 쪽 / 이차함수 : 볼록한 바깥쪽 */
        const L=kind==='irr'?{x:m+.2,y:n+(flip?-1.3:.75),a:'end',s:'시작점'}
          :kind==='rat'?{x:m+(flip?.5:-.5),y:n+.6,a:flip?'start':'end',s:'교점'}
          :opt.lo!==undefined?{x:T[0]+(T[0]<=m?-.6:.6),y:T[1]+.35,a:T[0]<=m?'end':'start',s:opt.tlabel||'그 점'}
          :{x:m,y:n+(flip?.8:-1.3),a:'middle',s:'꼭짓점'};
        items.push({t:'text',x:L.x,y:L.y,s:L.s,anchor:L.a,size:19,halo:true});
      }
    }
    return planeSVG(g,items);
  }

  /* 조립제법 표 */
  function synthSVG(k,coefs,products,bottom,hideR){
    const cols=coefs.length,cw=64,x0=70,W=x0+cw*cols+40,H=150;
    let o=`<svg class="fig-svg" viewBox="0 0 ${W} ${H}" width="${W}" xmlns="http://www.w3.org/2000/svg" ${F} font-size="24">`;
    o+=`<rect x="1" y="1" width="${W-2}" height="${H-2}" fill="#fff" stroke="#000" stroke-width="2"/>`;
    o+=`<text x="34" y="42" text-anchor="middle">${k}</text><line x1="52" y1="22" x2="52" y2="70" stroke="#000" stroke-width="2"/>`;
    coefs.forEach((c,i)=>o+=`<text x="${x0+cw*i+cw/2}" y="42" text-anchor="middle">${c}</text>`);
    products.forEach((c,i)=>o+=`<text x="${x0+cw*(i+1)+cw/2}" y="80" text-anchor="middle">${c}</text>`);
    o+=`<line x1="${x0+8}" y1="96" x2="${x0+cw*cols}" y2="96" stroke="#000" stroke-width="2"/>`;
    bottom.forEach((c,i)=>{const last=i===cols-1;const t=(last&&hideR)?'<tspan font-style="italic">R</tspan>':c;
      o+=`<text x="${x0+cw*i+cw/2}" y="130" text-anchor="middle">${t}</text>`;
      if(last)o+=`<path d="M ${x0+cw*i+6} 104 L ${x0+cw*i+6} 142 L ${x0+cw*i+cw-6} 142" fill="none" stroke="#000" stroke-width="2"/>`;});
    return o+`</svg>`;
  }
  /* 수직선 (부등식의 해) */
  function numlineSVG(a,b,mode,closed){
    const W=380,H=70,x0=40,x1=340,y=44;const lo=Math.min(a,b),hi=Math.max(a,b),span=Math.max(hi-lo,1);
    const X=v=>x0+80+(v-lo)/span*140;
    let o=`<svg class="fig-svg" viewBox="0 0 ${W} ${H}" width="${W}" xmlns="http://www.w3.org/2000/svg" ${F} font-size="20">`;
    const box=(xa,xb)=>`<rect x="${xa}" y="${y-22}" width="${xb-xa}" height="22" fill="#c9d6ea"/>`;
    if(mode==='in')o+=box(X(lo),X(hi));else o+=box(x0,X(lo))+box(X(hi),x1);
    o+=`<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="#000" stroke-width="2.4"/><polygon points="${x1+10},${y} ${x1-2},${y-6} ${x1-2},${y+6}" fill="#000"/><text x="${x1+14}" y="${y+7}" font-style="italic">x</text>`;
    const dot=v=>`<circle cx="${X(v)}" cy="${y}" r="5.5" fill="${closed?'#000':'#fff'}" stroke="#000" stroke-width="2"/><text x="${X(v)}" y="${y+24}" text-anchor="middle">${nf(v)}</text>`;
    return o+dot(lo)+dot(hi)+`</svg>`;
  }
  /* 내분점 수직선 */
  function divSVG(a,b,m,n,showP){
    const W=420,H=96,x0=50,x1=370,y=58;const X=t=>x0+30+t*(x1-x0-60);const P=m/(m+n);
    let o=`<svg class="fig-svg" viewBox="0 0 ${W} ${H}" width="${W}" xmlns="http://www.w3.org/2000/svg" ${F} font-size="20">`;
    o+=`<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="#000" stroke-width="2.4"/><polygon points="${x1+10},${y} ${x1-2},${y-6} ${x1-2},${y+6}" fill="#000"/><text x="${x1+14}" y="${y+7}" font-style="italic">x</text>`;
    const dot=(t,top,bot,col)=>`<circle cx="${X(t)}" cy="${y}" r="5.5" fill="${col||'#000'}"/><text x="${X(t)}" y="${y-14}" text-anchor="middle" fill="${col||'#000'}">${top}</text><text x="${X(t)}" y="${y+26}" text-anchor="middle">${bot}</text>`;
    o+=dot(0,'A',nf(a))+dot(1,'B',nf(b))+dot(P,'P',showP!==undefined?nf(showP):'',RED);
    o+=`<path d="M ${X(0)+4} ${y-30} Q ${(X(0)+X(P))/2} ${y-48} ${X(P)-4} ${y-30}" fill="none" stroke="#000" stroke-width="1.6"/><text x="${(X(0)+X(P))/2}" y="${y-44}" text-anchor="middle">${nf(m)}</text>`;
    o+=`<path d="M ${X(P)+4} ${y-30} Q ${(X(P)+X(1))/2} ${y-48} ${X(1)-4} ${y-30}" fill="none" stroke="#000" stroke-width="1.6"/><text x="${(X(P)+X(1))/2}" y="${y-44}" text-anchor="middle">${nf(n)}</text>`;
    return o+`</svg>`;
  }
  /* 함수 사상도 */
  /* 벤다이어그램 — 두 집합 A, B 와 색칠할 부분
     shade : 'union'(합집합) | 'inter'(교집합) | 'diffAB'(A-B) | 'diffBA'(B-A) | 없음 */
  function vennSVG(A,B,shade,label){
    const W=380,H=200,cy=104,r=66,cxA=148,cxB=232;
    const onlyA=(A||[]).filter(x=>!(B||[]).includes(x));
    const both=(A||[]).filter(x=>(B||[]).includes(x));
    const onlyB=(B||[]).filter(x=>!(A||[]).includes(x));
    const id='gsv'+(++UID);
    let o=`<svg class="fig-svg" viewBox="0 0 ${W} ${H}" width="${W}" xmlns="http://www.w3.org/2000/svg" ${F} font-size="20">`;
    o+=`<rect width="${W}" height="${H}" fill="#fff"/>`;
    if(shade){
      const fill='#bcd3ef';
      o+=`<defs><clipPath id="${id}a"><circle cx="${cxA}" cy="${cy}" r="${r}"/></clipPath><clipPath id="${id}b"><circle cx="${cxB}" cy="${cy}" r="${r}"/></clipPath></defs>`;
      if(shade==='union')o+=`<circle cx="${cxA}" cy="${cy}" r="${r}" fill="${fill}"/><circle cx="${cxB}" cy="${cy}" r="${r}" fill="${fill}"/>`;
      else if(shade==='inter')o+=`<g clip-path="url(#${id}a)"><circle cx="${cxB}" cy="${cy}" r="${r}" fill="${fill}"/></g>`;
      else if(shade==='diffAB')o+=`<circle cx="${cxA}" cy="${cy}" r="${r}" fill="${fill}"/><g clip-path="url(#${id}a)"><circle cx="${cxB}" cy="${cy}" r="${r}" fill="#fff"/></g>`;
      else if(shade==='diffBA')o+=`<circle cx="${cxB}" cy="${cy}" r="${r}" fill="${fill}"/><g clip-path="url(#${id}b)"><circle cx="${cxA}" cy="${cy}" r="${r}" fill="#fff"/></g>`;
    }
    o+=`<circle cx="${cxA}" cy="${cy}" r="${r}" fill="none" stroke="#000" stroke-width="2.8"/>`;
    o+=`<circle cx="${cxB}" cy="${cy}" r="${r}" fill="none" stroke="#000" stroke-width="2.8"/>`;
    o+=`<text x="${cxA-r+4}" y="${cy-r-8}" font-size="23" font-style="italic">A</text>`;
    o+=`<text x="${cxB+r-16}" y="${cy-r-8}" font-size="23" font-style="italic">B</text>`;
    const put=(arr,x)=>{const st=cy+7-(arr.length-1)*12;arr.forEach((v,i)=>{o+=`<text x="${x}" y="${st+i*24}" text-anchor="middle">${v}</text>`;});};
    put(onlyA,cxA-30);put(both,(cxA+cxB)/2);put(onlyB,cxB+30);
    if(label)o+=`<text x="${W/2}" y="${H-8}" text-anchor="middle" font-size="19" fill="${NAVY}">${label}</text>`;
    return o+`</svg>`;
  }
  function mapSVG(sets,maps){
    const n=sets.length,cw=150,W=cw*n+40,H=70+Math.max(...sets.map(s=>s.items.length))*44+20;
    let o=`<svg class="fig-svg" viewBox="0 0 ${W} ${H}" width="${W}" xmlns="http://www.w3.org/2000/svg" ${F} font-size="22">`;
    const pos=(si,ei)=>({x:40+cw*si,y:70+ei*44});
    sets.forEach((st,si)=>{const cx=40+cw*si;o+=`<ellipse cx="${cx}" cy="${70+(st.items.length-1)*22}" rx="34" ry="${st.items.length*24+8}" fill="none" stroke="#000" stroke-width="2"/>`;
      o+=`<text x="${cx}" y="28" text-anchor="middle" font-style="italic">${st.name}</text>`;
      st.items.forEach((it,ei)=>{const p=pos(si,ei);o+=`<circle cx="${p.x}" cy="${p.y}" r="3" fill="#000"/><text x="${p.x-10}" y="${p.y+8}" text-anchor="end">${it}</text>`;});});
    maps.forEach((m,mi)=>{const s1=sets[mi],s2=sets[mi+1];const mx=40+cw*mi+cw/2;
      o+=`<text x="${mx}" y="28" text-anchor="middle" font-style="italic">${m.name}</text>`;
      m.pairs.forEach(([a,b])=>{const i=s1.items.indexOf(a),j=s2.items.indexOf(b);if(i<0||j<0)return;const p=pos(mi,i),q=pos(mi+1,j);
        o+=`<line x1="${p.x+6}" y1="${p.y}" x2="${q.x-8}" y2="${q.y}" stroke="#000" stroke-width="1.8"/><polygon points="${q.x-6},${q.y} ${q.x-16},${q.y-5} ${q.x-16},${q.y+5}" fill="#000" transform="rotate(${Math.atan2(q.y-p.y,q.x-p.x)*180/Math.PI} ${q.x-6} ${q.y})"/>`;});});
    return o+`</svg>`;
  }

  /* =====================================================================
     KaTeX 렌더 (없으면 잠시 후 재시도)
     ===================================================================== */
  function renderTex(root,tries){
    if(!root)return;
    if(typeof window.katex==='undefined'){if((tries||0)<40)setTimeout(()=>renderTex(root,(tries||0)+1),150);return;}
    root.querySelectorAll('.tx[data-tex]').forEach(el=>{
      try{window.katex.render(el.dataset.tex,el,{throwOnError:false,displayMode:false});}
      catch(e){el.textContent=el.dataset.tex;}
    });
  }

  /* =====================================================================
     글자 편집 도구 — 서식(굵게·기울임·밑줄·취소선·글자색·형광펜) · 마크다운 입력 · 수식(LaTeX) 직접 입력
     모두 편집 칸(contenteditable)의 innerHTML 에 그대로 담긴다 → 저장·인쇄·PDF 에 그대로 반영.
     수식은 <span class="tx" data-tex="LaTeX"> 한 덩어리이고, 편집 모드에서 누르면 다시 고칠 수 있다.
     ===================================================================== */
  function editHost(node){const el=node&&(node.nodeType===1?node:node.parentElement);return el&&el.closest?el.closest('[contenteditable="true"]'):null;}
  function fireInput(host){if(host)host.dispatchEvent(new Event('input',{bubbles:true}));}
  function mkTx(tex){
    const s=document.createElement('span');s.className='tx';s.setAttribute('contenteditable','false');s.dataset.tex=tex;
    try{window.katex.render(tex,s,{throwOnError:false,displayMode:false});}catch(e){s.textContent=tex;}
    return s;
  }
  /* 수식 입력창 : LaTeX 를 쓰면 아래에 바로 미리보기. cb({tex}) 또는 cb({del:true}) */
  function mathDialog(init,cb,opts){
    opts=opts||{};
    const ov=document.createElement('div');
    ov.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;background:rgba(0,0,0,.45);z-index:99999;display:flex;align-items:center;justify-content:center;padding:12px';
    ov.innerHTML=`<div style="background:#fff;border-radius:16px;padding:16px;width:min(540px,100%);box-shadow:0 10px 40px rgba(0,0,0,.3);font-family:inherit;color:#111">
      <div style="font-weight:900;font-size:16px;margin-bottom:8px">∑ 수식 입력 (LaTeX)</div>
      <textarea rows="3" style="width:100%;box-sizing:border-box;border:2px solid #cbd5e1;border-radius:10px;padding:8px;font-family:Consolas,monospace;font-size:15px" placeholder="예) (x-2)^2+(y+1)^2=9"></textarea>
      <div class="mprev" style="min-height:58px;margin:8px 0;padding:8px;background:#f8fafc;border-radius:10px;text-align:center;font-size:22px;overflow-x:auto"></div>
      <div style="font-size:11px;color:#64748b;line-height:1.7;margin-bottom:10px">
        제곱 <code>x^2</code> · 아래첨자 <code>a_1</code> · 분수 <code>\\dfrac{1}{2}</code> · 루트 <code>\\sqrt{x+1}</code> · 부등호 <code>\\le \\ge \\ne</code> · 곱 <code>\\times</code> · 괄호 크게 <code>\\left( \\right)</code> · 글자 <code>\\text{가나다}</code></div>
      <div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap"></div></div>`;
    const ta=ov.querySelector('textarea'),pv=ov.querySelector('.mprev'),bar=ov.lastElementChild.lastElementChild;
    ta.value=init||'';
    const draw=()=>{const v=ta.value.trim();if(!v){pv.textContent='미리보기';pv.style.color='#94a3b8';return;}pv.style.color='#111';pv.textContent='';
      try{window.katex.render(v,pv,{throwOnError:false,displayMode:false});}catch(e){pv.textContent=v;}};
    const close=()=>ov.remove();
    const btn=(t,bg,fg,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.style.cssText=`padding:10px 16px;border-radius:12px;border:0;font-weight:800;font-size:14px;background:${bg};color:${fg};cursor:pointer`;b.onclick=fn;bar.appendChild(b);};
    if(opts.canDelete)btn('🗑 수식 삭제','#fee2e2','#b91c1c',()=>{close();cb({del:true});});
    btn('취소','#e5e7eb','#374151',close);
    const ok=()=>{const v=ta.value.trim();if(!v)return;close();cb({tex:v});};
    btn('확인','#4f46e5','#fff',ok);
    ta.addEventListener('input',draw);
    ta.addEventListener('keydown',e=>{if(e.key==='Escape')close();else if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();ok();}});
    ov.addEventListener('mousedown',e=>{if(e.target===ov)close();});
    document.body.appendChild(ov);draw();ta.focus();ta.setSelectionRange(ta.value.length,ta.value.length);
  }
  /* 도구막대 서식 : 선택한 글에 적용 (편집 칸 안에서만) */
  function fmt(root,cmd,val){
    const sel=window.getSelection();if(!sel||!sel.rangeCount)return false;
    const h=editHost(sel.anchorNode);if(!h||!root||!root.contains(h))return false;
    document.execCommand('styleWithCSS',false,true);
    document.execCommand(cmd,false,val);
    return true;
  }
  /* 커서 자리에(또는 선택한 글을 바탕으로) 수식 넣기 */
  function openMath(root){
    const sel=window.getSelection();if(!sel||!sel.rangeCount)return false;
    const host=editHost(sel.anchorNode);if(!host||!root||!root.contains(host))return false;
    const range=sel.getRangeAt(0).cloneRange(),init=sel.toString();
    mathDialog(init,r=>{
      if(!r.tex)return;
      host.focus();const s=window.getSelection();s.removeAllRanges();s.addRange(range);
      range.deleteContents();
      const tx=mkTx(r.tex),z=document.createTextNode('\u200b');
      range.insertNode(z);range.insertNode(tx);
      const nr=document.createRange();nr.setStart(z,1);nr.collapse(true);s.removeAllRanges();s.addRange(nr);
      fireInput(host);
    });
    return true;
  }
  /* 편집 모드에서 수식을 누르면 그 수식을 고친다 */
  function mathClick(e){
    const t=e.target&&e.target.closest?e.target.closest('.tx[data-tex]'):null;
    if(!t)return;const host=editHost(t);if(!host)return;
    e.preventDefault();
    mathDialog(t.dataset.tex,r=>{
      if(r.del)t.remove();
      else if(r.tex){t.dataset.tex=r.tex;t.textContent='';try{window.katex.render(r.tex,t,{throwOnError:false});}catch(x){t.textContent=r.tex;}}
      fireInput(host);
    },{canDelete:true});
  }
  /* 마크다운 입력 : **굵게** · *기울임* · ~~취소선~~ · ==형광펜== · $수식$ — 닫는 기호를 치는 순간 바뀐다 */
  function mdShortcut(e){
    const ne=e.nativeEvent;if(!ne||ne.inputType!=='insertText')return;
    const sel=window.getSelection();if(!sel||!sel.rangeCount||!sel.isCollapsed)return;
    const n=sel.anchorNode;if(!n||n.nodeType!==3||!editHost(n))return;
    const end=sel.anchorOffset,txt=n.data.slice(0,end);
    const rules=[[/\*\*([^*\s][^*]*?)\*\*$/,'b'],[/~~([^~\s][^~]*?)~~$/,'s'],[/==([^=\s][^=]*?)==$/,'mark'],[/\$([^$\s][^$]*?)\$$/,'math'],[/(?<!\*)\*([^*\s][^*]*?)\*$/,'i']];
    for(const[re,kind]of rules){
      const m=re.exec(txt);if(!m)continue;
      const el=kind==='math'?mkTx(m[1]):document.createElement(kind);
      if(kind!=='math')el.textContent=m[1];
      const r=document.createRange();r.setStart(n,m.index);r.setEnd(n,end);r.deleteContents();
      const z=document.createTextNode('\u200b');
      r.insertNode(z);r.insertNode(el);
      const nr=document.createRange();nr.setStart(z,1);nr.collapse(true);sel.removeAllRanges();sel.addRange(nr);
      return;
    }
  }
  /* ── 단축키 · 글자 크기 · 저장용 HTML ─────────────────────────────────
     Ctrl+] / Ctrl+[ : 선택한 글(없으면 커서가 놓인 낱말) 크기 키우기 / 줄이기 (한글 워드프로세서처럼)
     Ctrl+Alt+1~6 : 글자색(빨강·주황·초록·파랑·보라·검정)   Ctrl+Alt+7·8·9·0 : 형광펜(노랑·분홍·연두·하늘)   Ctrl+Alt+- : 형광펜 없애기
     Ctrl+Shift+X : 취소선                              (Ctrl+B · I · U 는 브라우저 기본) */
  const EDIT_COLORS=[['#c0272d','빨강'],['#e8761e','주황'],['#1f8a4c','초록'],['#1b5fc1','파랑'],['#7a3fc4','보라'],['#111111','검정']];
  const EDIT_HL=[['#fff3a3','노랑'],['#ffd6e0','분홍'],['#c8f0d8','연두'],['#cfe4ff','하늘'],['transparent','없음']];
  const SIZE_STEPS=[0.6,0.7,0.8,0.9,1,1.15,1.3,1.5,1.75,2,2.4,2.9];
  /* 편집 칸 host 안의 선택에 서식 적용 (선택이 없으면 이어서 쓰는 글에 적용) */
  function execIn(host,cmd,val){
    const sel=window.getSelection();if(!sel||!sel.rangeCount||editHost(sel.anchorNode)!==host)return false;
    document.execCommand('styleWithCSS',false,true);document.execCommand(cmd,false,val);return true;
  }
  /* 배율 v(1 = 이 칸의 보통 크기)로 바로 맞추기 — 도구막대 [글자 크기] 칸 */
  function setSize(host,v){return sizeStep(host,0,v);}
  /* 문단 정렬 : 커서(선택)가 걸친 문단의 text-align 을 직접 바꾼다.
     execCommand('justifyCenter') 는 <p> 안에 <div> 를 넣는데, 저장한 글을 다시 열면 브라우저가 <p> 를 먼저 닫아 문단이 깨진다. */
  function setAlign(root,a){
    const sel=window.getSelection();if(!sel||!sel.rangeCount)return false;
    const h=editHost(sel.anchorNode);if(!h||!root||!root.contains(h))return false;
    const block=e=>!getComputedStyle(e).display.startsWith('inline');
    const up=n=>{let e=n.nodeType===1?n:n.parentElement;while(e&&e!==h&&(!block(e)||e.closest('.tx')))e=e.parentElement;return e;};
    const r=sel.getRangeAt(0),set=new Set([up(r.startContainer),up(r.endContainer)]);
    if(!sel.isCollapsed){const w=document.createTreeWalker(h,NodeFilter.SHOW_TEXT);let t;while((t=w.nextNode()))if(t.data.trim()&&r.intersectsNode(t))set.add(up(t));}
    if(set.has(h)){set.delete(h);document.execCommand('styleWithCSS',false,true);document.execCommand({left:'justifyLeft',center:'justifyCenter',right:'justifyRight'}[a]);}   // 문단으로 싸이지 않은 글
    set.forEach(e=>{if(e)e.style.textAlign=a;});
    fireInput(h);return true;
  }
  function setFont(root,f){return fmt(root,'fontName',f);}
  /* ── 되돌리기 · 다시 하기 ──
     서식 도구 중에는 화면 요소를 직접 바꾸는 것(수식·글자 크기)이 있어 브라우저 되돌리기가 꼬인다. 편집 칸마다 저장용 HTML 을 쌓아 둔다. */
  const HIST=new WeakMap();
  const caretOf=host=>{const s=window.getSelection();if(!s||!s.rangeCount||!host.contains(s.focusNode))return null;
    const r=document.createRange();r.selectNodeContents(host);r.setEnd(s.focusNode,s.focusOffset);return r.toString().length;};
  function caretTo(host,n){
    const w=document.createTreeWalker(host,NodeFilter.SHOW_TEXT);let t,left=n,last=null;
    while((t=w.nextNode())){if(t.parentElement.closest('.tx')){left-=t.length;continue;}last=t;if(left<=t.length){break;}left-=t.length;}
    if(!last)return;const r=document.createRange();r.setStart(last,Math.max(0,Math.min(left,last.length)));r.collapse(true);
    const s=window.getSelection();s.removeAllRanges();s.addRange(r);}
  function histFocus(host){const h=HIST.get(host),now=cleanHtml(host);if(!h||h.cur!==now)HIST.set(host,{u:[],r:[],cur:now,at:0,pos:0});}
  function histInput(host,html){
    const h=HIST.get(host);if(!h||h.busy||h.cur===html)return;
    const t=Date.now();if(t-h.at>600||!h.u.length){h.u.push([h.cur,h.pos]);if(h.u.length>80)h.u.shift();}
    h.at=t;h.r=[];h.cur=html;h.pos=caretOf(host);
  }
  function undo(host,redo){
    const h=host&&HIST.get(host);if(!h)return false;
    const from=redo?h.r:h.u,to=redo?h.u:h.r;if(!from.length)return false;
    to.push([h.cur,caretOf(host)]);const[html,pos]=from.pop();
    host.innerHTML=html;h.cur=html;h.at=0;h.pos=pos;renderTex(host);caretTo(host,pos==null?1e9:pos);
    h.busy=true;fireInput(host);h.busy=false;return true;
  }
  function sizeStep(host,dir,exact){
    const sel=window.getSelection();if(!sel||!sel.rangeCount||editHost(sel.anchorNode)!==host)return false;
    if(sel.isCollapsed&&sel.modify){sel.modify('move','backward','word');sel.modify('extend','forward','word');}   // 커서만 있으면 그 낱말
    if(sel.isCollapsed)return false;
    const basePx=parseFloat(getComputedStyle(host).fontSize)||16;
    const r0=sel.getRangeAt(0);let sn=r0.startContainer;if(sn.nodeType===1&&sn.childNodes[r0.startOffset])sn=sn.childNodes[r0.startOffset];
    const an=sn.nodeType===1?sn:sn.parentElement;
    const cur=(parseFloat(getComputedStyle(an).fontSize)||basePx)/basePx;
    let i=0,best=1e9;SIZE_STEPS.forEach((v,k)=>{const d=Math.abs(v-cur);if(d<best){best=d;i=k;}});
    const j=Math.max(0,Math.min(SIZE_STEPS.length-1,i+dir));
    if(!exact&&j===i&&Math.abs(SIZE_STEPS[i]-cur)<0.02)return true;      // 더 키우거나 줄일 수 없는 끝
    const target=(exact||SIZE_STEPS[j])*basePx;
    document.execCommand('styleWithCSS',false,false);
    document.execCommand('fontSize',false,'7');
    const spans=[...host.querySelectorAll('font[size="7"]')].map(f=>{
      const s=document.createElement('span');
      const pp=parseFloat(getComputedStyle(f.parentElement).fontSize)||basePx;
      s.style.fontSize=(target/pp).toFixed(3)+'em';
      while(f.firstChild)s.appendChild(f.firstChild);f.replaceWith(s);
      // 이미 크기만 준 span 안에 통째로 들어갔으면 겹치지 않게 바깥 span 에 합친다
      const p=s.parentElement;
      if(p&&p!==host&&p.tagName==='SPAN'&&p.style.fontSize&&p.childNodes.length===1&&p.getAttribute('style').replace(/\s/g,'').replace(/font-size:[^;]+;?/,'')===''){
        const gp=parseFloat(getComputedStyle(p.parentElement).fontSize)||basePx;
        p.style.fontSize=(target/gp).toFixed(3)+'em';
        while(s.firstChild)p.insertBefore(s.firstChild,s);s.remove();return p;
      }
      return s;});
    if(spans.length){const r=document.createRange();r.setStart(spans[0],0);const L=spans[spans.length-1];r.setEnd(L,L.childNodes.length);sel.removeAllRanges();sel.addRange(r);}
    fireInput(host);return true;
  }
  /* 편집 칸의 keydown 에 붙인다 */
  function editKey(e){
    const mod=e.ctrlKey||e.metaKey;if(!mod)return;
    const host=e.currentTarget,c=e.code;
    if(!e.altKey&&(c==='KeyZ'||c==='KeyY')){e.preventDefault();undo(host,c==='KeyY'||e.shiftKey);return;}
    if(!e.altKey&&!e.shiftKey&&(c==='BracketRight'||c==='BracketLeft')){e.preventDefault();sizeStep(host,c==='BracketRight'?1:-1);return;}
    if(e.altKey&&!e.shiftKey){
      const dg={Digit1:0,Digit2:1,Digit3:2,Digit4:3,Digit5:4,Digit6:5}[c];
      if(dg!==undefined){e.preventDefault();execIn(host,'foreColor',EDIT_COLORS[dg][0]);return;}
      const hl={Digit7:0,Digit8:1,Digit9:2,Digit0:3,Minus:4}[c];
      if(hl!==undefined){e.preventDefault();execIn(host,'hiliteColor',EDIT_HL[hl][0]);return;}
    }
    if(e.shiftKey&&!e.altKey&&c==='KeyX'){e.preventDefault();execIn(host,'strikeThrough');}
  }
  /* 저장할 HTML : 수식은 LaTeX(data-tex)만 두고 그려진 KaTeX 조각은 뺀다 (불러올 때 다시 그린다 → 용량이 크게 줄어든다) */
  function cleanHtml(host){const c=host.cloneNode(true);gedPageClean(c);c.querySelectorAll('.tx[data-tex]').forEach(t=>{t.textContent='';});return c.innerHTML;}

  /* 붙여넣기는 글자만 (다른 사이트의 글꼴·색이 따라오지 않게) */
  function plainPaste(e){e.preventDefault();const t=e.clipboardData.getData('text/plain');if(t)document.execCommand('insertText',false,t);}

  /* =====================================================================
     HTML 템플릿
     ===================================================================== */
  /* 개념 설명 속 [[핵심말]] 마커 처리
     - 보통 때  : 진한 글씨
     - 빈칸 모드 : 밑줄 빈칸 (정답 보이기를 켜면 답이 나타난다) */
  function markKw(text,blank){
    return String(text).replace(/\[\[([^\]]+)\]\]/g, (_,w)=>
      blank ? `<span class="bl"><span class="ba">${w}</span></span>` : `<b class="kw">${w}</b>`);
  }
  /* 개념 카드 HTML.
     opts.blank  : 핵심말을 빈칸으로 (기본 false)
     GED_CONCEPTS[unit.id] 가 있으면 그 풍부한 설명을, 없으면 unit.concept 를 쓴다. */
  function conceptHTML(unit,opts){
    opts=opts||{};
    const blank=!!opts.blank;
    const c=(typeof GED_CONCEPTS!=='undefined'&&GED_CONCEPTS[unit.id])||null;
    let h=`<span class="cap">먼저 이것만 기억해요</span>`;
    if(!c){
      const body=Array.isArray(unit.concept)?`<ul>${(unit.concept||[]).map(x=>`<li>${markKw(x,blank)}</li>`).join('')}</ul>`:markKw(unit.concept||'',blank);
      return h+body;
    }
    if(c.head)h+=`<p class="chead">${markKw(c.head,blank)}</p>`;
    if(c.lines&&c.lines.length)h+=`<ul>${c.lines.map(l=>`<li>${markKw(l,blank)}</li>`).join('')}</ul>`;
    if(c.fig){
      const svg=typeof c.fig==='function'?c.fig():c.fig;
      h+=`<div class="cfig">${svg}${c.figCap?`<div class="cfcap">${markKw(c.figCap,blank)}</div>`:''}</div>`;
    }
    if(c.ex&&c.ex.length){
      h+=`<div class="cex"><div class="cexh">${c.exTitle||'이렇게 해 봅시다'}</div>`;
      h+=c.ex.map(([q,a])=>`<div class="cexr"><span class="cexq">${markKw(q,blank)}</span><span class="cexa">${markKw(a,blank)}</span></div>`).join('');
      h+=`</div>`;
    }
    if(c.warn)h+=`<p class="cwarn">⚠️ ${markKw(c.warn,blank)}</p>`;
    if(c.tip)h+=`<p class="ctip">💡 ${markKw(c.tip,blank)}</p>`;
    return h;
  }
  /* 선생님이 고친 개념 HTML을 빈칸/보통 모드에 맞게 바꾼다.
     고친 글은 어느 모드에서 고쳤든 저장해 두었다가, 보여 줄 때 핵심말을
     진한 글씨(<b class="kw">) ↔ 밑줄 빈칸(<span class="bl"><span class="ba">) 으로 바꿔 끼운다. */
  function conceptMode(html,blank){
    if(!html||typeof document==='undefined')return html||'';
    const t=document.createElement('template');t.innerHTML=html;
    if(blank){
      t.content.querySelectorAll('b.kw').forEach(b=>{
        const s=document.createElement('span');s.className='bl';
        const a=document.createElement('span');a.className='ba';a.innerHTML=b.innerHTML;
        s.appendChild(a);b.replaceWith(s);});
    }else{
      t.content.querySelectorAll('span.bl').forEach(s=>{
        const a=s.querySelector('.ba');
        const b=document.createElement('b');b.className='kw';b.innerHTML=a?a.innerHTML:s.innerHTML;
        s.replaceWith(b);});
    }
    return t.innerHTML;
  }
  /* 문제 글 속 맨 숫자(수식 밖에 적힌 3개, 5명 …)를 <span class="nm"> 으로 감싼다.
     수식(KaTeX)과 함께 [숫자·수식 크기] 조절을 받게 하려는 것. 수식·그림·문항 번호는 건드리지 않는다. */
  function numSpan(html){
    if(!html||typeof document==='undefined')return html;
    const t=document.createElement('template');t.innerHTML=html;
    const skip=n=>{for(let p=n.parentNode;p&&p!==t.content;p=p.parentNode){
      if(p.nodeType===1&&(p.matches('.tx,.katex,svg,.qno,.nm,.ci,style,script')))return true;}return false;};
    const w=document.createTreeWalker(t.content,NodeFilter.SHOW_TEXT);const list=[];
    while(w.nextNode()){const n=w.currentNode;if(/\d/.test(n.nodeValue)&&!skip(n))list.push(n);}
    list.forEach(n=>{
      const f=document.createDocumentFragment();
      n.nodeValue.split(/(\d+(?:\.\d+)?)/).forEach((s,i)=>{if(!s)return;
        if(i%2){const sp=document.createElement('span');sp.className='nm';sp.textContent=s;f.appendChild(sp);}
        else f.appendChild(document.createTextNode(s));});
      n.replaceWith(f);});
    return t.innerHTML;
  }
  /* 문제 카드 안쪽 HTML.  idx 0 = 예제(풀이 공개), 그 외 = 실전(풀이는 ansOnly) */
  function probHTML(unit,params,idx,no,opts){
    let r;
    try{r=unit.build(params);}catch(e){r={err:'문제를 만들 수 없는 조건입니다. 숫자를 바꿔 주세요.'};}
    if(!r||r.err)return`<div class="gen err">⚠️ ${r&&r.err||'조건 오류'}</div>`;
    const isEx=idx===0;
    /* noChoices : 보기 없이 그림에 표시만 하는 문제(점 찍기 등)
       figAns    : 정답 그림. 실전 문항은 [정답 보이기]를 켤 때만 문제 그림 대신 보이고, 예제는 처음부터 보인다
       noBlank   : '풀이 & 답' 점선 상자를 두지 않는다    after : 그림 아래에 붙일 HTML(좌표 쓰는 칸 등) */
    const noCh=!!r.noChoices;
    const one=noCh||(r.layout?r.layout==='one':(!r.raw&&r.choices.every(c=>String(c).length<=4)));
    const sol=Array.isArray(r.sol)?r.sol.map(s=>`<p>${s}</p>`).join(''):r.sol;
    const ansBody=r.answerRaw!==undefined?r.answerRaw:tex(r.answerTex!==undefined?r.answerTex:String(r.choices[r.ans]));
    const figure=r.figAns?(isEx?r.figAns:`<div class="qOnly">${r.figure||''}</div><div class="ansOnly">${r.figAns}</div>`):(r.figure||'');
    return`<div class="gen">
      <div class="qtext"><span class="qno">${isEx?'예제':no}</span>${numSpan(r.q)}</div>
      ${figure}
      ${r.after||''}
      ${noCh?'':numSpan(choicesHTML(r.choices,one,r.raw))}
      ${isEx||r.noBlank?'':'<div class="blank">풀이 &amp; 답 :</div>'}
      <div class="sol${isEx?'':' ansOnly'}"><b>${isEx?'함께 풀어봅시다':'풀이'}</b>${numSpan(sol)}</div>
      <div class="ans${isEx?'':' ansOnly'}">정답 &nbsp; ${noCh?'':`<span class="ansIdx">${CIRC[r.ans]}</span> `}${numSpan(ansBody)}</div>
    </div>`;
  }

  /* 쪽 나눔 표시 — 미리보기에서는 점선 안내, 인쇄에서는 다음 쪽으로 넘긴다 */
  const PGBREAK=`<div class="pgbreak"><span>여기서 다음 쪽으로 넘어갑니다</span></div>`;

  /* 학습지 본문(.gsheet 내부) 전체 — groups:[{unit, recs:[{idx,params,override,no}]}] */
  function bodyHTML(cfg,groups){
    let h=`<h1>${esc(cfg.title||'고졸 검정고시 수학 · 만능 학습지')}</h1>`;
    if(cfg.subtitle)h+=`<p class="sub">${esc(cfg.subtitle)}</p>`;
    h+=`<div class="namebox"><span>이름 : ______________</span><span>날짜 : ______ 월 ______ 일</span></div>`;
    if(cfg.intro!==false)h+=`<div class="card concept intro"><span class="cap">이 학습지를 쓰는 방법</span><ul>
      <li>유형마다 <b>[개념] → [예제] → [실전 문제]</b> 순서로 갑니다. 개념은 한 줄만 외우면 됩니다.</li>
      <li>좌표평면 문제는 <b>x축·y축의 눈금을 먼저 손가락으로 짚고</b>, 점의 자리를 읽는 것부터 시작합니다.</li>
      <li>대칭이동은 <b>종이접기</b>, 평행이동은 <b>밀기</b>. 이 두 마디만 기억해도 절반은 끝납니다.</li>
      <li>실전 문제는 시험지와 똑같은 모양입니다. 답을 고르고, 점선 상자에 풀이를 써 보세요.</li></ul></div>`;
    groups.forEach(gr=>{
      const u=gr.unit;
      h+=`<h2 id="${u.id}">${u.tag}. ${esc(u.title)}<small>${u.src||''}</small></h2>`;
      if(cfg.includeConcept!==false){
        h+=`<div class="card concept">${gr.conceptHtml?conceptMode(gr.conceptHtml,cfg.blankConcept):conceptHTML(u,{blank:cfg.blankConcept})}</div>`;
        if(u.pageAfterConcept)h+=PGBREAK;   // 개념은 한 쪽에 따로, 연습은 다음 쪽부터
      }
      const ex=gr.recs.filter(r=>r.idx===0),qs=gr.recs.filter(r=>r.idx!==0);
      ex.forEach(r=>{h+=`<h3>풀이 예시</h3><div class="card ex">${r.override||probHTML(u,r.params,0,'예제')}</div>`;});
      if(qs.length){h+=`<h3>${u.qTitle||'실전 문제'}</h3><div class="qgrid">`;qs.forEach(r=>{h+=`<div class="card">${r.override||probHTML(u,r.params,r.idx,r.no)}</div>`;});h+=`</div>`;}
    });
    return h;
  }

  /* 종이에 찍힐 때의 크기 규칙 — 인쇄(@media print)와 화면의 A4 보기(.gsheet.a4)가 똑같이 써야 쪽 나눈 자리가 맞는다.
     글자는 화면 24px → 종이 21px(약 16pt). [전체 글자]를 바꾸면 종이에서도 같은 비율로 바뀐다. */
  const layoutCSS=g=>`
  ${g}{font-size:calc(var(--fs)*.875)!important}
  ${g} .pgbreak,${g} .ctrl,${g} .noprint{display:none!important}
  ${g} h1{font-size:1.5em!important}
  ${g} .fig svg{max-width:440px!important}
  ${g} .card{padding-left:12px!important;padding-right:12px!important}
  ${g}.cols2 .qgrid{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important;column-gap:6px!important}   /* 좌우 배치 : 칸 사이 간격 좁게 */
  ${g}.cols2 .qgrid .card{padding-left:9px!important;padding-right:9px!important}
  ${g}.cols2 .qgrid .fig svg{max-width:300px!important}
  ${g}.cols2 .qgrid .fig.kpfig svg{max-width:300px!important}   /* 2단 · 한 쪽에 4문항이 꽉 차는 크기 */`;

  /* 학습지 시트 CSS (.gsheet 스코프) — 미리보기와 인쇄창이 같이 쓴다 */
  const SHEET_CSS=`
.gsheet{--fs:24px;--lh:1.7;--ink:#111;--navy:#123a6b;--red:#c0272d;--band:#eef3fa;
  font-family:var(--ff,'Jua','Gaegu','Apple SD Gothic Neo','Malgun Gothic',sans-serif);font-size:var(--fs);line-height:var(--lh,1.7);color:var(--ink);
  background:#fff;padding:36px 34px 50px;box-shadow:0 6px 26px rgba(0,0,0,.18);max-width:1040px;margin:0 auto;box-sizing:border-box;word-break:keep-all}
.gsheet *{box-sizing:border-box}
.gsheet h1{font-size:1.55em;margin:0 0 6px;color:var(--navy);line-height:1.35;font-weight:400}
.gsheet .sub{font-size:.68em;color:#555;margin:0 0 20px}
.gsheet h2{font-size:1.12em;margin:44px 0 12px;color:#fff;background:var(--navy);padding:8px 18px;border-radius:12px;font-weight:400}
.gsheet h2 small{font-size:.66em;opacity:.85;margin-left:12px}
.gsheet h3{font-size:.92em;margin:20px 0 8px;color:var(--navy);font-weight:400}
.gsheet .namebox{display:flex;gap:24px;border:3px solid var(--ink);border-radius:14px;padding:10px 20px;margin-bottom:22px;font-size:.85em}
.gsheet .namebox span{flex:1}
.gsheet .card{position:relative;border:3px solid var(--ink);border-radius:16px;padding:16px 20px 18px;margin:16px 0;background:#fff;font-size:calc(var(--fit,1)*1em);page-break-inside:avoid;break-inside:avoid}
.gsheet .card.concept{border-color:var(--navy);background:var(--band);font-size:calc(var(--cs,1)*var(--fit,1)*1em)}   /* [개념 글자] --cs 배율 · --fit 은 쪽 맞춤이 넣는 배율(gedPager.js) */
.gsheet .card.concept[data-gffit]{padding:9px 18px 10px;margin-top:10px;margin-bottom:10px;line-height:calc(var(--lh,1.7)*.92)}   /* 1쪽에 맞춰 줄일 때는 글자보다 빈 자리를 먼저 줄인다 */
.gsheet .card.intro[data-gfmini]{padding:7px 18px;margin:8px 0;font-size:.82em}   /* 안내를 한 줄로 접은 모양 (gedPager.js) */
.gsheet .card.intro[data-gfmini] .cap,.gsheet .card.intro[data-gfmini] li+li{display:none}
.gsheet .card.intro[data-gfmini] ul{margin:0;padding:0;list-style:none}.gsheet .card.intro[data-gfmini] li{margin:0}
.gsheet .card.ex{border-color:var(--navy);background:#fbfcff}
.gsheet .cap{display:inline-block;background:var(--navy);color:#fff;padding:2px 16px;border-radius:999px;font-size:.68em;margin-bottom:8px}
.gsheet .card.concept ul{margin:6px 0 0;padding-left:1.2em}
.gsheet .card.concept li{margin:5px 0}
.gsheet .chead{margin:4px 0 8px;font-size:1.02em;color:var(--navy);line-height:1.5}
.gsheet .kw{font-weight:700;color:#0f2f57}
.gsheet mark{background:#fff3a3;color:inherit;padding:0 2px;border-radius:3px}
.gsheet.edit .tx{cursor:pointer;border-bottom:2px dotted #9aa8c2}
.gsheet .bl{display:inline-block;min-width:4.2em;border-bottom:3px solid #444;text-align:center;margin:0 3px;line-height:1.25}
.gsheet.noans .bl .ba{visibility:hidden}
.gsheet .cfig{text-align:center;margin:10px 0 4px}
.gsheet .cfig svg{max-width:100%;height:auto;display:block;margin:0 auto}
.gsheet .cfcap{font-size:.66em;color:#555;margin-top:3px}
.gsheet .cex{margin:10px 0 2px;border:2px dashed #9fb4d4;border-radius:12px;padding:8px 14px;background:#fff}
.gsheet .cexh{font-size:.66em;color:var(--navy);font-weight:700;margin-bottom:4px}
.gsheet .cexr{display:flex;gap:12px;align-items:baseline;font-size:.85em;margin:4px 0}
.gsheet .cexq{flex:1}
.gsheet .cexa{color:#1b7f3b;font-weight:700;white-space:nowrap}
.gsheet .ctip{margin:9px 0 0;font-size:.82em;color:#8a5a00;background:#fff8e6;border-radius:10px;padding:6px 12px}
.gsheet .cwarn{margin:9px 0 0;font-size:.82em;color:#a33;background:#fdf0f0;border-radius:10px;padding:6px 12px}
.gsheet .qno{display:inline-block;background:var(--ink);color:#fff;border-radius:10px;padding:1px 13px;margin-right:10px;font-size:.76em}
.gsheet .card.ex .qno{background:var(--navy)}
.gsheet .qtext{margin:4px 0 10px;font-size:calc(var(--qs,1)*1em)}
.gsheet .choices{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,14em),1fr));gap:6px 22px;margin:8px 0 6px 6px;font-size:calc(var(--qs,1)*.95em)}
.gsheet .choices.one{display:flex;flex-wrap:wrap;justify-content:flex-start;gap:6px 34px}
.gsheet .choices .cs{display:inline-block;vertical-align:middle;width:230px;max-width:80%}
.gsheet .choices .cs svg{width:100%;height:auto}
.gsheet .fig{text-align:center;margin:8px 0 6px}
.gsheet .fig svg{max-width:100%;height:auto;display:block;margin:0 auto}
.gsheet .fig .boxk{border:2px solid #000;padding:6px 16px;display:inline-block;min-width:60%;text-align:left}
.gsheet .blank{border:3px dashed #888;border-radius:12px;padding:10px 18px;margin-top:12px;font-size:.85em;min-height:70px;color:#777}
.gsheet .sol{border-left:10px solid var(--navy);background:#f2f6fc;padding:10px 18px;margin-top:14px;border-radius:0 12px 12px 0;font-size:.85em}
.gsheet .sol p{margin:6px 0}
.gsheet .sol>b{display:block;margin-bottom:2px}
.gsheet .ans{margin-top:10px;color:var(--red);font-weight:700;font-size:.9em;border-top:3px dotted var(--red);padding-top:8px}
.gsheet .gen.err{color:#b33;font-size:.85em}
.gsheet.noans .ansOnly{display:none!important}
.gsheet.open .choices,.gsheet.open .ansIdx{display:none!important}
.gsheet .tx{white-space:nowrap}
/* 루트(√) 기호도 svg 다 — 그림용 규칙(height:auto · margin · max-width)이 닿으면 루트가 사라지므로 KaTeX 원래 값으로 되돌린다 */
.gsheet .katex{line-height:1.2!important}   /* 앱 화면(1.25)과 인쇄창(1.2)의 줄 높이를 맞춰야 쪽 나눈 자리가 같다 */
.gsheet .katex svg{display:block!important;max-width:none!important;height:inherit!important;width:100%!important;margin:0!important}
/* [숫자·수식 크기] : --ms 배율. 수식(KaTeX)과 글 속 맨 숫자(.nm)가 같이 커진다 */
.gsheet .katex{font-size:calc(var(--ms,1)*1.05em)!important}
.gsheet .nm{font-size:calc(var(--ms,1)*1em);line-height:1}
.gsheet.cols2 .qgrid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);column-gap:18px;align-items:start}
.gsheet .qgrid>.card,.gsheet .card .gen{min-width:0;max-width:100%}
.gsheet .choices .cs svg,.gsheet .fig-svg{max-width:100%!important;height:auto}
.gsheet .qtext,.gsheet .choices{overflow-wrap:anywhere}
.gsheet.cols2 .qgrid .card{font-size:calc(var(--fit,1)*.8em);padding:12px 14px 14px}
/* 2단은 칸이 좁아서 수식이 칸을 넘기 쉽다 — 숫자·수식 배율은 2단 안에서 1.15배까지만 키운다(식이 잘리지 않게) */
.gsheet.cols2 .qgrid .katex{font-size:calc(min(var(--ms,1),1.15)*1.05em)!important}
.gsheet.cols2 .qgrid .nm{font-size:calc(min(var(--ms,1),1.15)*1em)}
.gsheet.cols2 .qgrid .fig svg{max-width:300px!important}
.gsheet.edit [contenteditable=true]{outline:2px dashed #e8a33c;outline-offset:3px;border-radius:6px}
.gsheet.edit [contenteditable=true]:focus{outline-color:#c0272d;background:#fffdf5}
.gsheet .card.overridden{box-shadow:inset 0 0 0 3px #f2c94c}
.gsheet .ctrl{background:#f4f4f4;border:2px dashed #999;border-radius:12px;padding:8px 12px;margin:10px 0 2px;font-size:14px;
  font-family:'Malgun Gothic','Apple SD Gothic Neo',sans-serif;display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;line-height:1.3}
.gsheet .ctrl label{display:flex;align-items:center;gap:5px;color:#333;font-size:13px}
.gsheet .ctrl input[type=number]{width:66px;font-size:14px;padding:3px 6px;border:2px solid #bbb;border-radius:7px;font-family:inherit;min-height:32px!important;background:#fff;color:#111}
.gsheet .ctrl select{font-size:13px;padding:3px 6px;border:2px solid #bbb;border-radius:7px;font-family:inherit;min-height:32px!important;background:#fff;color:#111}
.gsheet .ctrl .tag{background:var(--navy);color:#fff;border-radius:6px;padding:1px 9px;font-size:12px}
.gsheet .ctrl button{font-family:inherit;font-size:12px;padding:3px 9px;border:2px solid var(--navy);border-radius:7px;background:#fff;color:var(--navy);cursor:pointer;min-height:30px!important;font-weight:700}
.gsheet .ctrl button.danger{border-color:#c0272d;color:#c0272d}
/* 정답 그림(figAns)이 있는 문항 : 정답을 켜면 문제 그림 대신 정답 그림만 보인다 */
.gsheet:not(.noans) .qOnly{display:none!important}
.gsheet .pgbreak{border-top:3px dashed #b9c3d3;margin:26px 0 8px;text-align:center;height:0}
.gsheet .pgbreak span{position:relative;top:-.85em;background:#fff;padding:0 12px;font-size:12px;color:#8a94a6;font-family:'Malgun Gothic','Apple SD Gothic Neo',sans-serif}
/* 핵심 점 찍기 : 개념 카드의 세 그림 나란히 · 좌표 쓰는 칸 */
.gsheet .kptrio{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;align-items:start}
.gsheet .kptrio svg{width:100%;height:auto;display:block}
.gsheet .kpcap{font-size:.7em;text-align:center;margin-top:2px;line-height:1.4}
.gsheet .kpw{margin:8px 0 2px;font-size:calc(var(--qs,1)*.92em)}
.gsheet.cols2 .qgrid .fig.kpfig svg{max-width:330px!important}   /* 네임펜으로 동그라미 칠 그림이라 다른 유형보다 크게 */
${layoutCSS('.gsheet.a4')}
/* 화면에서 A4 쪽 모양 : 흰 종이 297mm + 회색 틈 16px 이 되풀이된다. 숫자는 gedPager.js 의 PH·GAP·MT 와 같아야 한다 */
.gsheet.a4{width:793.7px!important;max-width:none!important;margin:0 auto!important;padding:45.35px 26.45px!important;box-shadow:none!important;
  background:repeating-linear-gradient(180deg,#fff 0,#fff 1122.52px,#9aa5b5 1122.52px,#9aa5b5 1138.52px)}
@media print{
${layoutCSS('.gsheet')}
  .gsheet,.gsheet.a4{box-shadow:none!important;margin:0!important;max-width:none!important;width:100%!important;padding:0!important;min-height:0!important;background:#fff!important}
  .gsheet [data-gfpb]{break-before:page;page-break-before:always;margin-top:0!important}
  .gsheet .qgrid[data-gfgrid]>[data-gfin]{break-before:auto;page-break-before:auto}
  .gsheet .pgbreak+h3{break-before:page;page-break-before:always;margin-top:0}   /* 쪽 맞춤을 거치지 않은 경우의 대비 */
  .gsheet h2,.gsheet h3{page-break-after:avoid;break-after:avoid}
  .gsheet h2,.gsheet .card,.gsheet .sol,.gsheet .ans,.gsheet .cap,.gsheet .qno,
  .gsheet mark,.gsheet [style*="color"],.gsheet font,.gsheet .cex,.gsheet .ctip,.gsheet .cwarn,.gsheet .kw,.gsheet .cexa{-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .gsheet .card{page-break-inside:avoid!important;break-inside:avoid!important}
  .gsheet .card[data-gfsplit]{page-break-inside:auto!important;break-inside:auto!important}
  .gsheet .card[data-gfsplit] li,.gsheet .card[data-gfsplit] .cfig,.gsheet .card[data-gfsplit] p{page-break-inside:avoid;break-inside:avoid}
  .gsheet [contenteditable]{outline:none!important}
  .gsheet .card.overridden{box-shadow:none!important}
}`;

  /* 글꼴 목록 [이름, CSS font-family, 구글 글꼴 주소 조각]. 첫 줄이 기본 글꼴 */
  const FONTS=[['주아 (기본)','Jua','Jua'],['개구 (손글씨)','Gaegu','Gaegu:wght@400;700'],['고딕','Noto Sans KR','Noto+Sans+KR:wght@400;700'],
    ['나눔고딕','Nanum Gothic','Nanum+Gothic:wght@400;700'],['명조 (시험지)','Nanum Myeongjo','Nanum+Myeongjo:wght@400;700'],['고운돋움','Gowun Dodum','Gowun+Dodum']];
  const fontStack=f=>`'${f}','Jua','Malgun Gothic','Apple SD Gothic Neo',sans-serif`;
  const fontsIn=txt=>FONTS.filter((f,i)=>i<2||String(txt).indexOf(f[1])>=0);
  const fontHref=list=>'https://fonts.googleapis.com/css2?'+list.map(f=>'family='+f[2]).join('&')+'&display=swap';
  /* 편집 화면에서 쓸 글꼴을 불러온다 (앱을 켤 때가 아니라 학습지 탭을 열 때 한 번) */
  function loadFonts(){if(document.getElementById('gs-fonts'))return;const l=document.createElement('link');l.id='gs-fonts';l.rel='stylesheet';l.href=fontHref(FONTS.slice(2));document.head.appendChild(l);}
  /* 학습지 설정 → .gsheet 의 CSS 변수 */
  function sheetVars(cfg){
    const f=FONTS.find(x=>x[1]===cfg.font);
    return`--fs:${+cfg.fs||24}px;--qs:${+cfg.qs||1};--ms:${+cfg.ms||1};--cs:${+cfg.cs||1};--lh:${+cfg.lh||1.7}`+(f&&f[1]!=='Jua'?`;--ff:${fontStack(f[1])}`:'');
  }

  /* 독립 문서(새 탭 / 인쇄창) 전체 HTML */
  function docHTML(cfg,groups,opts){
    opts=opts||{};
    const cls=['gsheet','a4',cfg.showAns?'':'noans',cfg.cols2?'cols2':'',cfg.format==='open'?'open':''].filter(Boolean).join(' ');
    const title=esc(cfg.title||'고졸 검정고시 수학 · 만능 학습지');
    const bar=`<div id="gsbar" class="noprint">
      <b>${title}</b>
      <span class="g">전체 글자 <input type="range" id="fsRange" min="16" max="40" value="${cfg.fs||24}"><span id="fsVal">${cfg.fs||24}px</span></span>
      <span class="g">문제 글자 <input type="range" id="qsRange" min="80" max="160" step="5" value="${Math.round((cfg.qs||1)*100)}"><span id="qsVal">${Math.round((cfg.qs||1)*100)}%</span></span>
      <span class="g">개념 글자 <input type="range" id="csRange" min="70" max="160" step="5" value="${Math.round((cfg.cs||1)*100)}"><span id="csVal">${Math.round((cfg.cs||1)*100)}%</span></span>
      <span class="g">숫자·수식 <input type="range" id="msRange" min="80" max="200" step="5" value="${Math.round((cfg.ms||1)*100)}"><span id="msVal">${Math.round((cfg.ms||1)*100)}%</span></span>
      <button id="btnAns" class="${cfg.showAns?'on':''}">${cfg.showAns?'정답 숨기기':'정답 보이기'}</button>
      <button id="btnCols" class="${cfg.cols2?'on':''}">실전문제 2단</button>
      <button id="btnFit" class="${cfg.fit!==false?'on':''}">1쪽 맞춤</button>
      <span class="g">총 <span id="pgN">-</span>쪽</span>
      <button id="btnPrint">🖨️ 인쇄 / PDF 저장</button>
      <span class="hint">아래 흰 종이 한 장이 인쇄 한 쪽입니다. 인쇄창에서 "PDF로 저장"을 고르면 PDF 파일이 됩니다.</span>
    </div>`;
    const script=`
      var sh=document.querySelector('.gsheet'),fitOn=${cfg.fit!==false},tm=0;
      var clean=${gedPageClean.toString()};
      var pageFit=${gedPageFit.toString()};
      function fit(){try{var r=pageFit(sh,{fit:fitOn,split:true},clean);document.getElementById('pgN').textContent=r.pages;window.gsPages=r;}catch(e){clean(sh);sh.style.minHeight='';if(window.console)console.error(e);}}
      function later(){clearTimeout(tm);tm=setTimeout(fit,120);}
      function wait(ms){return new Promise(function(ok){setTimeout(ok,ms);});}
      /* 수식 → 글꼴 → 쪽 나누기 → 인쇄 순서를 지킨다. 글꼴이 오기 전에 인쇄하면 수식 기호가 비거나 다른 글꼴로 찍힌다 */
      function katexOf(){try{return window.katex||(window.opener&&window.opener.katex);}catch(e){return window.katex;}}
      async function ready(){
        for(var i=0;i<70&&!katexOf();i++)await wait(150);
        var K=katexOf();
        document.querySelectorAll('.tx[data-tex]').forEach(function(el){if(!K){el.textContent=el.dataset.tex;return;}try{K.render(el.dataset.tex,el,{throwOnError:false});}catch(e){el.textContent=el.dataset.tex;}});
        if(document.fonts){for(var k=0;k<3;k++){sh.getBoundingClientRect();await Promise.race([document.fonts.ready,wait(8000)]);await wait(30);}}
        fit();
      }
      window.gsReady=ready();
      ${opts.autoPrint?'window.gsReady.then(function(){return wait(200);}).then(function(){window.print();});':''}
      function range(id,out,v,unit,k){document.getElementById(id).oninput=function(e){sh.style.setProperty(v,k?e.target.value/k:e.target.value+'px');document.getElementById(out).textContent=e.target.value+unit;later();};}
      range('fsRange','fsVal','--fs','px',0);range('qsRange','qsVal','--qs','%',100);range('csRange','csVal','--cs','%',100);range('msRange','msVal','--ms','%',100);
      document.getElementById('btnAns').onclick=function(){var on=sh.classList.toggle('noans');this.classList.toggle('on',!on);this.textContent=on?'정답 보이기':'정답 숨기기';fit();};
      document.getElementById('btnCols').onclick=function(){clean(sh);var on=sh.classList.toggle('cols2');this.classList.toggle('on',on);fit();};
      document.getElementById('btnFit').onclick=function(){fitOn=!fitOn;this.classList.toggle('on',fitOn);fit();};
      document.getElementById('btnPrint').onclick=function(){window.gsReady.then(function(){window.print();});};`;
    const body=bodyHTML(cfg,groups);
    return`<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="${fontHref(fontsIn((cfg.font||'')+body))}" rel="stylesheet">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css">
<script src="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.js"><${'/'}script>
<style>
html,body{margin:0;padding:0;background:#9aa5b5}
#gsbar{position:sticky;top:0;z-index:50;background:#123a6b;color:#fff;padding:10px 16px;display:flex;flex-wrap:wrap;gap:10px;align-items:center;font-size:15px;font-family:'Malgun Gothic','Apple SD Gothic Neo',sans-serif}
#gsbar b{font-size:17px;margin-right:6px}
#gsbar button{font-family:inherit;font-size:15px;padding:7px 14px;border:0;border-radius:10px;background:#ffd45e;color:#123a6b;cursor:pointer;font-weight:700}
#gsbar button.on{background:#8ef0b0}
#gsbar .g{display:flex;align-items:center;gap:8px;background:rgba(255,255,255,.12);padding:5px 12px;border-radius:10px}
#gsbar .hint{font-size:13px;opacity:.85}
.wrap{padding:16px 0 60px;overflow-x:auto}
${SHEET_CSS}
@media print{@page{size:A4;margin:12mm 7mm}html,body{background:#fff!important}#gsbar{display:none!important}.wrap{padding:0;overflow:visible}}
</style></head><body>${bar}<div class="wrap"><div class="${cls}" style="${sheetVars(cfg)}">${body}</div></div>
<script>${script}<${'/'}script></body></html>`;
  }

  return{nf,par,xm,ym,tail,esc,tex,pr,rnd,pick,nz,CIRC,isInt,sqrtTex,sqrtTxt,shuffle,shuffleWith,mulberry,term,poly,
    numChoices,stepChoices,pickChoices,coordChoices,choicesHTML,
    textW,labelPlacer,around,planeSVG,keyPointSVG,PGBREAK,synthSVG,numlineSVG,divSVG,mapSVG,vennSVG,renderTex,mathDialog,fmt,openMath,mathClick,mdShortcut,plainPaste,editKey,sizeStep,cleanHtml,FONTS,fontStack,loadFonts,sheetVars,setSize,setAlign,setFont,histFocus,histInput,undo,EDIT_COLORS,EDIT_HL,markKw,conceptHTML,conceptMode,probHTML,bodyHTML,docHTML,SHEET_CSS,
    NAVY,RED,GREEN,GREY};
})();
