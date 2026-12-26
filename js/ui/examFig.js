// === js/ui/examFig.js ===
/* --------------------------------------------------------------------
   검정고시 시험지 모양 그림 (2026-10-06)
   쓰는 곳 : student/mockExam.js (MockQBody) · teacher/logQView.js
   문항의 graph 데이터(생성기가 만든 것)를 읽어 SVG 문자열을 돌려준다. 모르는 종류면 null → 예전 GraphPreview.

   그리는 원칙 (2021~2026 기출 그림을 따랐다)
   - 모눈·눈금 숫자를 깔지 않는다. 답을 구하는 데 필요한 점에만 점을 찍고, 그 점에서 두 축으로 점선을 내려
     x값은 x축 아래, y값은 y축 왼쪽에 크게 쓴다. 숫자가 서로 겹치면 한쪽을 비킨다.
   - 정답이 그림에 드러나면 안 된다 (원의 중심을 묻는데 중심 좌표를 쓰지 않는다, 내분점 P 는 찍지 않는다 등).
   - 선은 검정, 글씨는 시험지처럼 기울인 바탕체(문자)·곧은 숫자.
   - 좌표 읽기·평행이동처럼 모눈을 세어야 하는 중학교 문항만 모눈을 깐다(기출도 모눈이 있다).
   -------------------------------------------------------------------- */
var EXF_SERIF="'Times New Roman','Noto Serif','Noto Serif KR',serif";
var EXF_SANS="'Noto Sans KR',sans-serif";

/* 그림 안 수식 글자 : 'y=√(x−3)+2' · 'x^2+y^2=4' 를 tspan 으로. 문자는 기울임, 숫자·기호는 곧게 */
function exfMath(str,size){
  const esc=c=>c==='<'?'&lt;':c==='>'?'&gt;':c==='&'?'&amp;':c;
  let s=String(str).replace(/−/g,'−');
  let o='',rs=0;
  /* 위첨자(지수) 뒤에는 글자 높이를 되돌려야 한다. 빈 tspan 의 dy 는 렌더러마다 무시되므로(지수 뒤 글자가 위로 뜨던 문제),
     되돌림 dy 를 '그다음에 나오는 글자'의 tspan 에 얹는다. */
  const emit=h=>{if(rs){o+=`<tspan dy="${rs}">${h}</tspan>`;rs=0;}else o+=h;};
  for(let i=0;i<s.length;i++){
    const c=s[i];
    if(c==='^'){const m=s.slice(i+1).match(/^(\{[^}]*\}|-?\d+)/);if(m){const t=m[1].replace(/[{}]/g,'');
      emit(`<tspan dy="${-size*0.42}" font-size="${size*0.68}">${t.replace(/-/g,'−')}</tspan>`);rs=size*0.42;i+=m[1].length;continue;}}
    if(c==='√'){
      let body='';if(s[i+1]==='('){let d=0,j=i+1;for(;j<s.length;j++){if(s[j]==='(')d++;else if(s[j]===')'){d--;if(!d)break;}}body=s.slice(i+2,j);i=j;}
      else{const m=s.slice(i+1).match(/^(\d+|[a-z])/);body=m?m[1]:'';i+=body.length;}
      emit(`<tspan font-style="normal">√</tspan><tspan text-decoration="overline">${body.split('').map(ch=>/[a-z]/.test(ch)?`<tspan font-style="italic">${ch}</tspan>`:esc(ch==='-'?'−':ch)).join('')}</tspan>`);continue;}
    if(/[a-zA-Z]/.test(c)&&!/[A-Z]/.test(c))emit(`<tspan font-style="italic">${c}</tspan>`);
    else emit(esc(c==='-'?'−':c));
  }
  return o;
}

/* 좌표평면 하나를 만드는 도구. win : {xmin,xmax,ymin,ymax}, unit : 1 칸의 px(자동) */
function exfPlane(win,opt){
  opt=opt||{};
  const{xmin,xmax,ymin,ymax}=win;
  const maxW=opt.maxW||380,maxH=opt.maxH||330,pad=opt.pad||34;
  /* 한 칸 크기 : 기본은 가로·세로 같게. free:true 면 세로를 따로 줄여(이차함수처럼 값이 큰 그래프) 그림이 길쭉해지지 않게 */
  const ux=Math.min(opt.unit||60,(maxW-pad*2)/(xmax-xmin));
  const uy=opt.free?Math.min(ux,(maxH-pad*2)/(ymax-ymin)):ux;
  const u=opt.free?ux:Math.min(ux,(maxH-pad*2)/(ymax-ymin)),uY=opt.free?uy:u;
  const W=Math.round((xmax-xmin)*u+pad*2),H=Math.round((ymax-ymin)*uY+pad*2);
  const X=x=>+(pad+(x-xmin)*u).toFixed(1),Y=y=>+(pad+(ymax-y)*uY).toFixed(1);
  const FS=opt.fs||22;
  const el=[],top=[],labels=[],axis=[];
  /* 글자 자리는 svg() 에서 한꺼번에 고른다 (GS.labelPlacer) : 축 위의 값 → 이름표 → 원점 O.
     그래야 글자끼리, 글자와 곡선·점이 겹치지 않는다. t.c = 후보 자리들 */
  const G=GS,lp=G.labelPlacer(W,H);let origin=null;
  const lab=(s,fs,c,o)=>labels.push({s,fs,c,...(o||{})});
  const P={u,X,Y,W,H,FS,lp,
    /* 모눈 (중학교 좌표 읽기) */
    grid(step){step=step||1;for(let i=Math.ceil(xmin);i<=xmax;i+=step)el.push(`<line x1="${X(i)}" y1="${Y(ymin)}" x2="${X(i)}" y2="${Y(ymax)}" stroke="#c9ced8" stroke-width="1"/>`);
      for(let j=Math.ceil(ymin);j<=ymax;j+=step)el.push(`<line x1="${X(xmin)}" y1="${Y(j)}" x2="${X(xmax)}" y2="${Y(j)}" stroke="#c9ced8" stroke-width="1"/>`);},
    /* 축 + 눈금 숫자(ticks 가 참일 때만). o.right · o.up : 원점 글자 O 를 보통 자리(왼쪽 아래) 대신 오른쪽·위에 쓴다 */
    axes(ticks,o){
      o=o||{};
      const ax=`stroke="#111" stroke-width="1.8"`;
      axis.push(`<line x1="${X(xmin)-10}" y1="${Y(0)}" x2="${X(xmax)+12}" y2="${Y(0)}" ${ax}/><polygon points="${X(xmax)+20},${Y(0)} ${X(xmax)+9},${Y(0)-5} ${X(xmax)+9},${Y(0)+5}" fill="#111"/>`);
      axis.push(`<line x1="${X(0)}" y1="${Y(ymin)+10}" x2="${X(0)}" y2="${Y(ymax)-12}" ${ax}/><polygon points="${X(0)},${Y(ymax)-20} ${X(0)-5},${Y(ymax)-9} ${X(0)+5},${Y(ymax)-9}" fill="#111"/>`);
      lp.line(X(xmin)-10,Y(0),X(xmax)+20,Y(0),6);lp.line(X(0),Y(ymin)+10,X(0),Y(ymax)-20,6);
      lab('x',FS,[{x:X(xmax)+14,y:Y(0)+FS-2,a:'start'},{x:X(xmax)+12,y:Y(0)-10,a:'start'}],{it:1,pr:0});
      lab('y',FS,[{x:X(0)+9,y:Y(ymax)-8,a:'start'},{x:X(0)-9,y:Y(ymax)-8,a:'end'}],{it:1,pr:0});
      origin={sx:o.right?1:-1,sy:o.up?-1:1};
      if(ticks){const fs=Math.min(FS-2,u*0.62);origin.fs=Math.min(FS,fs);
        for(let i=Math.ceil(xmin);i<=xmax;i++){if(!i)continue;el.push(`<line x1="${X(i)}" y1="${Y(0)-4}" x2="${X(i)}" y2="${Y(0)+4}" stroke="#111" stroke-width="1.5"/>`);
          lab(P.num(i),fs,[{x:X(i),y:Y(0)+fs+2,a:'middle'}],{pr:0});}
        for(let j=Math.ceil(ymin);j<=ymax;j++){if(!j)continue;el.push(`<line x1="${X(0)-4}" y1="${Y(j)}" x2="${X(0)+4}" y2="${Y(j)}" stroke="#111" stroke-width="1.5"/>`);
          lab(P.num(j),fs,[{x:X(0)-7,y:Y(j)+fs*0.36,a:'end'}],{pr:0});}}
    },
    fn(f,from,to,o){o=o||{};let d='',open=false,prev=null;const N=400;
      for(let k=0;k<=N;k++){const x=from+(to-from)*k/N,y=f(x);const ok=isFinite(y)&&y>=ymin-3&&y<=ymax+3;
        if(ok){d+=(open?' L ':' M ')+X(x)+' '+Y(y);if(open&&prev)lp.line(prev[0],prev[1],X(x),Y(y),o.dash?1:3);prev=[X(x),Y(y)];open=true;}else open=false;}
      el.push(`<path d="${d}" fill="none" stroke="${o.color||'#111'}" stroke-width="${o.w||2.6}" ${o.dash?`stroke-dasharray="${o.dash}"`:''} stroke-linecap="round"/>`);},
    seg(x1,y1,x2,y2,o){o=o||{};lp.line(X(x1),Y(y1),X(x2),Y(y2),o.dash?1:4);el.push(`<line x1="${X(x1)}" y1="${Y(y1)}" x2="${X(x2)}" y2="${Y(y2)}" stroke="${o.color||'#111'}" stroke-width="${o.w||2.4}" ${o.dash?`stroke-dasharray="${o.dash}"`:''}/>`);},
    vline(x,o){P.seg(x,ymin,x,ymax,o);lp.line(X(x),Y(ymin),X(x),Y(ymax),5);},hline(y,o){P.seg(xmin,y,xmax,y,o);lp.line(X(xmin),Y(y),X(xmax),Y(y),5);},
    circle(cx,cy,r,o){o=o||{};{const li=[];for(let k=0;k<=48;k++)li.push([X(cx)+r*u*Math.cos(k*Math.PI/24),Y(cy)+r*u*Math.sin(k*Math.PI/24)]);lp.curve(li,5);}el.push(`<circle cx="${X(cx)}" cy="${Y(cy)}" r="${r*u}" fill="${o.fill||'none'}" stroke="#111" stroke-width="${o.w||2.4}"/>`);},
    dot(x,y,o){o=o||{};lp.dot(X(x),Y(y),(o.r||5.5)+1);top.push(`<circle cx="${X(x)}" cy="${Y(y)}" r="${o.r||5.5}" fill="${o.hollow?'#fff':'#111'}" stroke="#111" stroke-width="2"/>`);},
    /* 점에서 두 축으로 점선 */
    guide(x,y){if(y)P.seg(x,0,x,y,{w:1.4,dash:'5 5',color:'#444'});if(x)P.seg(0,y,x,y,{w:1.4,dash:'5 5',color:'#444'});},
    /* 글자. math:true 면 exfMath, 아니면 그대로 */
    text(x,y,s,o){o=o||{};const fs=o.size||FS;
      lab(s,fs,o.cands||[{x:(o.px!=null?o.px:X(x))+(o.dx||0),y:(o.py!=null?o.py:Y(y))+(o.dy||0),a:o.anchor||'middle'}],{math:o.math,sans:o.sans,bold:o.bold,pr:o.cands?2:1});},
    /* 점 이름 : 점 둘레 후보 중 겹치지 않는 곳에. dx,dy 는 먼저 볼 쪽 */
    name(x,y,s,dx,dy,o){P.text(x,y,s,{...(o||{}),cands:G.around(X(x),Y(y),(o&&o.size)||FS,dx,dy,9)});},
    /* 직선·곡선 이름표 : f 를 따라 그림 안에 보이는 곳마다 위·아래 후보를 둔다. t0~t1 = 먼저 볼 x 구간의 시작과 끝 */
    along(f,s,t0,t1,o){const fs=(o&&o.size)||FS,w=G.textW(s,fs),c=[];
      for(let i=0;i<=16;i++){const x=t0+(t1-t0)*i/16,y=f(x);if(!isFinite(y)||y>ymax||y<ymin)continue;
        const dy=(f(x+.05)-f(x-.05))/.1,up=dy>=0?-1:1;                       // 기울기에 맞춰 선에서 가까운 쪽
        [[up,-8],[-up,fs*.76+8]].forEach(([h,v],k)=>{for(const g of[6,14])c.push({x:X(x)+h*g,y:Y(y)+(v<0?v:v),a:h<0?'end':'start',p:i*1.5+k*2+(g>6?3:0)});});}
      P.text(0,0,s,{...(o||{}),cands:c.length?c:[{x:W/2,y:fs+4,a:'middle'}]});},
    num(v){return v<0?'−'+(-v):String(v);},
    /* x축 값(점 아래) · y축 값(축 왼쪽) — 겹치지 않게 기억해 둔다 */
    xval(x,s,below){if(!x&&s==null)return;if(P._xs.includes(x))return;P._xs.push(x);
      const c=[],dn=Y(0)+FS*.76+7,up=Y(0)-8;
      for(const d of[0,-6,6,-12,12])(below===false?[up,dn]:[dn,up]).forEach((y,i)=>c.push({x:X(x)+d,y,a:'middle',p:i*8+Math.abs(d)*1.5}));
      lab(s!=null?s:P.num(x),FS,c,{pr:1});},
    yval(y,s,right){if(!y&&s==null)return;if(P._ys.includes(y))return;P._ys.push(y);
      const c=[];
      for(const d of[0,-6,6,-12,12])(right?[1,-1]:[-1,1]).forEach((h,i)=>c.push({x:X(0)+h*8,y:Y(y)+FS*.36+d,a:h<0?'end':'start',p:i*8+Math.abs(d)*1.5}));
      lab(s!=null?s:P.num(y),FS,c,{pr:1});},
    _xs:[],_ys:[],
    svg(){
      const tx=(t,k)=>`<text x="${+k.x.toFixed(1)}" y="${+k.y.toFixed(1)}" font-size="${t.fs}" text-anchor="${k.a}" font-family="${t.sans?EXF_SANS:EXF_SERIF}" ${t.it?'font-style="italic"':''} ${t.bold?'font-weight="700"':''} paint-order="stroke" stroke="#fff" stroke-width="3" stroke-linejoin="round">${t.math?exfMath(t.s,t.fs):t.s}</text>`;
      let txt='';
      labels.sort((a,b)=>a.pr-b.pr).forEach(t=>{txt+=tx(t,lp.place(t.c,G.textW(t.s,t.fs),t.fs));});
      if(origin){const fs=origin.fs||FS,{sx,sy}=origin,at=(h,v,p)=>({x:X(0)+h*6,y:Y(0)+(v>0?fs*.76+5:-7),a:h<0?'end':'start',p});
        txt+=tx({s:'O',fs},lp.place([at(sx,sy,0),at(-sx,sy,6),at(sx,-sy,7),at(-sx,-sy,9)],fs*.72,fs));}
      return`<svg class="exfig" viewBox="0 0 ${W} ${H}" width="${W}" xmlns="http://www.w3.org/2000/svg" style="max-width:100%;height:auto">`
      +`<rect width="${W}" height="${H}" fill="#fff"/><defs><clipPath id="exc${++exfPlane.n}"><rect x="${X(xmin)-12}" y="${Y(ymax)-12}" width="${(xmax-xmin)*u+24}" height="${(ymax-ymin)*uY+24}"/></clipPath></defs>`
      +`<g clip-path="url(#exc${exfPlane.n})">${el.join('')}</g>${axis.join('')}${top.join('')}${txt}</svg>`;}
  };
  return P;
}
exfPlane.n=0;

/* 축 범위 : 보여야 할 점들을 모두 담고 원점도 넣는다 */
function exfWin(xs,ys,m){m=m==null?1:m;return{xmin:Math.min(0,...xs)-m,xmax:Math.max(0,...xs)+m,ymin:Math.min(0,...ys)-m,ymax:Math.max(0,...ys)+m};}

/* ── 종류별 그림 ── */
var EXAM_FIG={
  /* 이차함수 y=a(x−p)²+q, 범위 [ds,de] — 범위 안은 굵게, 밖은 점선. 범위 끝 x 와 꼭짓점 x 만 쓴다(값은 학생이 구한다) */
  quadratic(g,q){
    const{a,p,ds,de}=g,k=g.q,F=x=>a*(x-p)**2+k;
    const mid=/그래프에 대한 설명|식으로 옳은/.test(q&&q.q||'');      // 중학교 '그래프 설명' — 꼭짓점·절편을 보여 준다
    const xs=[ds,de,p],ys=[F(ds),F(de),k];
    if(mid){                                                        // 꼭짓점 둘레만 — 범위가 넓으면 세로 한 칸이 너무 작아 숫자끼리 붙는다
      const hw=Math.max(1.4,Math.abs(p)+.4,...(g.show||[]).map(([x])=>Math.abs(x-p)+.4));xs.splice(0,3,p-hw+1,p+hw-1);ys.splice(0,3,k,F(p+hw-1));}
    const w=exfWin(xs,ys,1);
    /* 곡선이 그림 위·아래로 잘리지 않게 : 창 양 끝에서의 곡선 높이까지 세로 범위에 넣는다 */
    const ye=[F(w.xmin),F(w.xmax)];w.ymax=Math.max(w.ymax,k+1,...ye.map(v=>v+0.5));w.ymin=Math.min(w.ymin,k-1,...ye.map(v=>v-0.5));
    const P=exfPlane(w,{maxH:320,unit:56,free:true});
    P.axes(false);
    if(mid){
      P.fn(F,w.xmin,w.xmax,{w:2.8});
      P.dot(p,k);P.guide(p,k);if(p)P.xval(p);if(k)P.yval(k,null,p<0);
      const yi=F(0);if(p&&yi>=w.ymin&&yi<=w.ymax){P.dot(0,yi);P.yval(yi,null,true);}
      (g.show||[]).forEach(([x,y])=>{if(x===p&&y===k)return;P.dot(x,y);P.guide(x,y);P.xval(x);P.yval(y);});
      return P.svg();
    }
    P.fn(F,w.xmin,w.xmax,{w:1.6,dash:'6 6',color:'#555'});P.fn(F,ds,de,{w:3.2});
    /* 범위 양 끝과 (범위 안이면) 꼭짓점 : 두 축으로 점선을 내리고 x값·y값을 모두 쓴다 (기출 그림처럼 — x만 주고 식으로 찾게 하지 않는다) */
    const keys=[ds,de].concat(p>ds&&p<de?[p]:[]);
    keys.forEach(x=>{const y=F(x);P.dot(x,y);P.guide(x,y);P.xval(x,null,y<0?false:true);P.yval(y,null,de<=0);});
    return P.svg();
  },
  /* 무리함수 : y=√x 와 옮긴 그래프, 시작점에서 두 축으로 점선, 곡선 이름표 */
  radical(g){
    const a=g.a||1,p=g.p,k=g.q,sg=a<0?-1:1;
    const f0=x=>x<0?NaN:sg*Math.sqrt(x),f=x=>x<p?NaN:sg*Math.sqrt(x-p)+k;
    const xmx=Math.max(7,p+6);
    /* 곡선 끝(오른쪽 끝)의 높이까지 넣어 위가 잘리지 않게 */
    const w={xmin:Math.min(-1,p-1),xmax:xmx,ymin:Math.min(-1,k-1,sg<0?f(xmx)-0.8:0,sg<0?f0(xmx)-0.8:0),ymax:Math.max(3.5,k+1,sg>0?f(xmx)+0.8:0,sg>0?f0(xmx)+0.8:0)};
    const P=exfPlane(w,{unit:44});P.axes(false);
    P.fn(f0,0,w.xmax,{w:2.4});P.fn(f,p,w.xmax,{w:2.8});
    P.dot(p,k);P.guide(p,k);if(p)P.xval(p,null,k<0?false:true);if(k)P.yval(k,null,p<0);
    const lx=w.xmax-0.3;
    /* 곡선 이름표 : 오른쪽 끝에서 위에 있는 곡선은 그 위에, 아래 곡선은 그 아래에 쓴다.
       두 곡선이 가까이 지나가도 이름표끼리 겹치지 않게 최소 간격(글자 두 줄)을 벌린다 */
    const n1='y=√x',n2=`y=√(x${p<0?'+'+(-p):'−'+p})${k?(k<0?'−'+(-k):'+'+k):''}`;
    const y0=P.Y(f0(lx)),y1=P.Y(f(lx));
    const up1=y1<=y0;                                  // 옮긴 그래프가 위(화면 y 가 작음)인가
    let top=Math.min(y0,y1)-12,bot=Math.max(y0,y1)+P.FS+4;
    if(bot-top<P.FS*2.2){const m=(top+bot)/2;top=m-P.FS*1.1;bot=m+P.FS*1.1;}
    top=Math.max(top,P.FS+4);bot=Math.min(bot,P.H-6);
    /* 축이나 곡선에 걸리면 바깥쪽(위 이름표는 위로, 아래 이름표는 아래로)과 왼쪽으로 조금씩 비킨다 */
    const cands=(y,h)=>[0,8,16,24,32].flatMap((d,i)=>[0,-24,-48,-72].map((e,j)=>({x:P.X(lx)+e,y:y+h*d,a:'end',p:i*5+j*4})));
    P.text(lx,0,up1?n1:n2,{math:true,cands:cands(bot,1),size:20});
    P.text(lx,0,up1?n2:n1,{math:true,cands:cands(top,-1),size:20});
    return P.svg();
  },
  /* 유리함수 : 점근선 x=p, y=q (점선) 과 두 갈래 곡선 */
  rational(g){
    const k=g.k||1,p=g.p,q=g.q,F=x=>k/(x-p)+q;
    const w={xmin:Math.min(-1,p-4),xmax:Math.max(1,p+4),ymin:Math.min(-1,q-4),ymax:Math.max(1,q+4)};
    const P=exfPlane(w,{unit:40});P.axes(false);
    P.vline(p,{w:1.5,dash:'7 6',color:'#333'});P.hline(q,{w:1.5,dash:'7 6',color:'#333'});
    P.fn(F,w.xmin,p-0.02,{w:2.8});P.fn(F,p+0.02,w.xmax,{w:2.8});
    if(p)P.xval(p,null,q<0?false:true);if(q)P.yval(q,null,p<0);
    return P.svg();
  },
  /* 원 (2021~2026 기출 13번 그림)
     - 지름 문제(g.A·g.B) : 지름의 양 끝 점 A·B 와 선분 AB, 끝 점마다 'A(−3, 0)' 처럼 좌표를 쓴다.
     - g.show==='center' : 문제에 중심이 주어진 경우 — 중심에서 두 축으로 점선을 내리고 x값·y값을 쓴다.
     - 그 밖(중심·반지름을 묻는 문제) : 원과 중심점만 (숫자를 쓰면 답이 보인다) */
  circle(g,q){
    const{h,k,r}=g;let{A,B}=g;
    /* 예전 기록(graph 에 A·B 가 없음)은 문제 글에서 두 점을 읽는다 */
    const mq=!A&&/지름/.test(q&&q.q||'')&&String(q.q).replace(/−/g,'-').match(/A\((-?\d+),\s*(-?\d+)\),\s*B\((-?\d+),\s*(-?\d+)\)/);
    if(mq){A=[+mq[1],+mq[2]];B=[+mq[3],+mq[4]];}
    const w={xmin:Math.min(-1,h-r-1),xmax:Math.max(1,h+r+1),ymin:Math.min(-1,k-r-1),ymax:Math.max(1,k+r+1)};
    if(A&&B){w.ymax+=0.8;w.ymin-=0.8;w.xmin-=2;w.xmax+=2;}   // 끝 점 이름표 자리
    const P=exfPlane(w,{unit:Math.min(44,300/(2*r+3))});
    /* 원점을 지나거나 두 축에 모두 접하는 원은 선이 원점 가까이를 지난다 → O 를 중심의 반대쪽에 써서 원의 선과 겹치지 않게 한다 */
    const pass=h*h+k*k===r*r,near=!A&&(pass||(Math.abs(h)===r&&Math.abs(k)===r));
    P.axes(false,near?{right:h<0,up:k<0}:null);
    P.circle(h,k,r);P.dot(h,k,{r:4});
    if(A&&B){
      P.seg(A[0],A[1],B[0],B[1],{w:2});
      const fs=19;
      /* 이름표 자리 : 바깥쪽(중심 반대편)부터 위·아래·왼쪽·오른쪽 후보를 보고,
         그림 밖으로 나가거나 축 선을 가로지르거나 다른 이름표와 겹치는 자리는 건너뛴다 */
      const boxes=[[P.X(0)-6-P.FS*0.8,P.Y(0)+2,P.FS*0.8]];       // 원점 O 글자 자리
      [[A,'A'],[B,'B']].forEach(([pt,n])=>{
        const[x,y]=pt;P.dot(x,y);
        const s=`${n}(${P.num(x)}, ${P.num(y)})`,tw=s.length*fs*0.56,X0=P.X(x),Y0=P.Y(y);
        const cand={up:[X0-tw/2,Y0-12-fs,'middle',X0,Y0-12],dn:[X0-tw/2,Y0+10,'middle',X0,Y0+fs+10],
          lf:[X0-12-tw,Y0-fs-4,'end',X0-12,Y0-6],rt:[X0+12,Y0-fs-4,'start',X0+12,Y0-6],
          ul:[X0-6-tw,Y0-fs-14,'end',X0-6,Y0-14],ur:[X0+6,Y0-fs-14,'start',X0+6,Y0-14],
          dl:[X0-6-tw,Y0+8,'end',X0-6,Y0+fs+8],dr:[X0+6,Y0+8,'start',X0+6,Y0+fs+8]};
        const dx=x-h,dy=y-k,order=[];
        if(Math.abs(dx)>=Math.abs(dy))order.push(dx<0?'lf':'rt',dy>=0?'up':'dn',dy>=0?'dn':'up',dx<0?'rt':'lf');
        else order.push(dy>0?'up':'dn',dx<0?'lf':'rt',dx<0?'rt':'lf',dy>0?'dn':'up');
        order.splice(1,0,(dy>=0?'u':'d')+(dx<0?'l':'r'),(dy>=0?'u':'d')+(dx<0?'r':'l'),(dy>=0?'d':'u')+(dx<0?'l':'r'));
        const ax=P.X(0),ay=P.Y(0);
        /* 원의 선을 가로지르는가 (상자 안 가장 가까운 점은 원 안, 가장 먼 꼭짓점은 원 밖) */
        const cX=P.X(h),cY=P.Y(k),R=r*P.u;
        const cut=(l,t)=>{const b=t+fs+4,nx=Math.max(l,Math.min(cX,l+tw)),ny=Math.max(t,Math.min(cY,b));
          const dmin=Math.hypot(nx-cX,ny-cY),dmax=Math.max(...[[l,t],[l+tw,t],[l,b],[l+tw,b]].map(([a,c])=>Math.hypot(a-cX,c-cY)));return dmin<R+3&&dmax>R-3;};
        const ok=([l,t],strict)=>(!strict||!cut(l,t))&&l>=2&&l+tw<=P.W-2&&t>=2&&t+fs+4<=P.H-2&&!(l<ax&&l+tw>ax)&&!(t-2<ay&&t+fs+8>ay)
          &&!boxes.some(([l2,t2,w2])=>l<l2+w2&&l+tw>l2&&t<t2+fs+4&&t+fs+4>t2);
        const key=order.find(c=>ok(cand[c],true))||order.find(c=>ok(cand[c]))||order[0];
        const[l,t,anchor,px,py]=cand[key];boxes.push([l,t,tw]);
        P.text(x,y,s,{math:true,px,py,anchor,size:fs});
      });
    }else if(g.show==='center'||/중심(이|의 좌표가) \(|대칭이동/.test(q&&q.q||'')){
      P.guide(h,k);
      /* 원점을 지나는 원이 축 너머로 조금만 나가면(한 칸) 값 글자가 원의 선에 걸린다 → 원 안쪽, 점선 옆에 쓴다 */
      const inX=pass&&h&&k&&r-Math.abs(k)<2,inY=pass&&h&&k&&r-Math.abs(h)<2;
      if(inX)P.text(h,0,P.num(h),{anchor:h<0?'end':'start',dx:h<0?-6:6,dy:k<0?P.FS:-7});else if(h)P.xval(h,null,k<0?false:'force');
      if(inY)P.text(0,k,P.num(k),{anchor:h<0?'end':'start',dx:h<0?-6:6,dy:k<0?P.FS:-7});else if(k)P.yval(k,null,h<0);
    }
    return P.svg();
  },
  /* 직선과 원 (기출 그림 1) : x²+y²=r² 과 직선 x=a(또는 y=a) — 이름표만 */
  circle_line(g){
    const{r,lineType,lineVal}=g,h=g.h||0,k=g.k||0,off=!!(h||k),nm=g.lbl||'a';
    /* 중심이 원점이 아니면(h,k) 원·직선·방정식 글자가 모두 들어오게 창을 넓힌다. 원점 중심은 예전 그대로 */
    const w=off
      ?{xmin:Math.min(0,h-r,lineType==='v'?lineVal:0)-1.4-Math.ceil(150/Math.min(46,300/(2*r+3))),xmax:Math.max(0,h+r,lineType==='v'?lineVal:0)+1.6,
        ymin:Math.min(0,k-r,lineType==='h'?lineVal:0)-1.4,ymax:Math.max(0,k+r,lineType==='h'?lineVal:0)+1.4}
      :{xmin:-r-1.4,xmax:r+1.6,ymin:-r-1.4,ymax:r+1.4};
    const P=exfPlane(w,{unit:Math.min(46,300/(2*r+3))});P.axes(false);P.circle(h,k,r);
    P.dot(h,k,{r:4});                                     // 원의 중심에 점
    if(off){P.guide(h,k);if(h)P.xval(h,null,k<0?false:'force');if(k)P.yval(k,null,h<0);}   // 중심이 원점이 아니면 두 축으로 점선과 좌표 값
    const v=lineVal;
    if(lineType==='v'){P.vline(v,{w:2.6});P.text(v,w.ymin,'x='+nm,{math:true,dx:8,dy:-4,anchor:'start'});}
    else{P.hline(v,{w:2.6});P.text(w.xmin,v,'y='+nm,{math:true,anchor:'start',dy:-8});}
    const sg=n=>n<0?'+'+(-n):'-'+n,eq=off?`(x${h?sg(h):''})^2+(y${k?sg(k):''})^2=${r*r}`:`x^2+y^2=${r*r}`;
    if(off)P.text(0,0,eq,{math:true,anchor:'start',px:10,py:(lineType==='h'&&v<k)?P.FS+10:P.H-10,size:20});   // 중심을 옮긴 그림 : 방정식은 왼쪽 가장자리(비워 둔 칸)에 쓴다
    else P.text(-r*0.75,-r*0.75,eq,{math:true,anchor:'end',dx:-6,dy:FSo(P,1.2),size:20});
    return P.svg();
  },
  /* 점과 직선 사이의 거리 : 직선 · 점 P · 수선의 발까지 점선 */
  distance(g){
    const{ptX,ptY,la,lb,lc}=g;
    const fx=x=>(-lc-la*x)/lb;
    const t=(la*ptX+lb*ptY+lc)/(la*la+lb*lb),hx=ptX-la*t,hy=ptY-lb*t;
    const xs=[ptX,hx],ys=[ptY,hy];
    const w=exfWin(xs,ys,2);
    const P=exfPlane(w,{unit:40});P.axes(false);
    P.fn(fx,w.xmin,w.xmax,{w:2.6});
    P.seg(ptX,ptY,hx,hy,{w:1.6,dash:'6 5',color:'#333'});P.dot(ptX,ptY);P.dot(hx,hy,{r:3.5});
    P.name(ptX,ptY,'P',1,-1);
    return P.svg();
  },
  /* 두 점 사이의 거리 : A, B 와 선분, 두 축으로 점선과 좌표값 */
  two_point(g){
    const{x1,y1,x2,y2}=g;
    const P=exfPlane(exfWin([x1,x2],[y1,y2],1),{unit:46});P.axes(false);
    P.seg(x1,y1,x2,y2,{w:2.8});
    [[x1,y1,'A'],[x2,y2,'B']].forEach(([x,y,n])=>{P.dot(x,y);P.guide(x,y);if(x)P.xval(x,null,y<0?false:true);if(y)P.yval(y,null,x<0);
      const right=x===0?true:x>=(x1+x2)/2;     // y축 위의 점은 이름을 오른쪽에 (y값 글자와 겹치지 않게)
      P.name(x,y,n,right?1:-1,-1);});
    return P.svg();
  },
  /* 점의 대칭이동 : 점 P 와 대칭축(직선 y=x 등은 점선 이름표) — 옮긴 점은 그리지 않는다 */
  symmetry(g){
    const{px,py,sym}=g;
    const m=Math.max(Math.abs(px),Math.abs(py))+1.5;
    const P=exfPlane({xmin:-m,xmax:m,ymin:-m,ymax:m},{unit:Math.min(44,300/(2*m))});P.axes(false);
    if(sym==='y=x'){P.fn(x=>x,-m,m,{w:1.8,dash:'7 6',color:'#333'});P.along(x=>x,'y=x',m-0.4,-m,{math:true});}
    if(sym==='y=-x'){P.fn(x=>-x,-m,m,{w:1.8,dash:'7 6',color:'#333'});P.along(x=>-x,'y=−x',m-0.4,-m,{math:true});}
    P.dot(px,py);P.guide(px,py);if(px)P.xval(px,null,py<0?false:true);if(py)P.yval(py,null,px<0);
    P.name(px,py,'P',px>=0?1:-1,-1);
    return P.svg();
  },
  /* 내분점(수직선) : 좌표 탭과 같은 기출 그림 (P 의 좌표는 숨긴다) */
  section_1d(g){return typeof divLineSVG==='function'?divLineSVG({a:g.a,b:g.b,m:g.m,n:g.n,p:g.p,icon:g.icon}):null;},
  /* 내분점(좌표평면) : 모눈 위 선분 AB 만 */
  section_2d(g){
    const{ax,ay,bx,by}=g;
    const P=exfPlane(exfWin([ax,bx],[ay,by],1),{unit:40});P.grid();P.axes(true);
    P.seg(ax,ay,bx,by,{w:3});P.dot(ax,ay);P.dot(bx,by);
    P.name(ax,ay,'A',ax<=bx?-1:1,ay<=by?1:-1);
    P.name(bx,by,'B',bx<ax?-1:1,by<ay?1:-1);
    return P.svg();
  },
  /* 절댓값 부등식 : 수직선 위 해 (회색 상자), 왼쪽 끝은 a 로 숨긴다 */
  abs_numline(g){return exfNumline({lo:g.lo,hi:g.hi,inside:!g.ge,closed:true,loLabel:'a'});},
  /* 일차함수 : 직선과 정수인 절편만 */
  linear(g){
    const{a,b}=g;const xi=-b/a;
    const xs=[0,Number.isInteger(xi)?xi:0,g.x0!=null?g.x0:0],ys=[b,g.y0!=null?g.y0:0];
    const w=exfWin(xs,ys,1.5);
    const P=exfPlane(w,{unit:Math.min(44,320/Math.max(w.xmax-w.xmin,w.ymax-w.ymin))});P.axes(false);
    P.fn(x=>a*x+b,w.xmin,w.xmax,{w:2.8});
    if(b){P.dot(0,b,{r:4});P.yval(b,null,a<0);}
    if(Number.isInteger(xi)&&xi){P.dot(xi,0,{r:4});P.xval(xi,null,a*b>0?true:false);}
    return P.svg();
  },
  /* 중학교 : 점의 위치 — 모눈과 눈금이 있는 기출 그림 */
  point_plot(g){return exfGridPts([[g.px,g.py,'P']]);},
  translate_point(g){return exfGridPts([[g.px,g.py,'P']]);},
  symmetry_point(g){return exfGridPts([[g.px,g.py,'P']]);},
};
function FSo(P,k){return Math.round(P.FS*k);}

/* 모눈 좌표평면에 점 몇 개 (이름표만, 좌표는 쓰지 않는다) */
function exfGridPts(pts){
  const m=Math.max(4,...pts.map(([x,y])=>Math.max(Math.abs(x),Math.abs(y))+1));
  const P=exfPlane({xmin:-m,xmax:m,ymin:-m,ymax:m},{unit:Math.min(36,320/(2*m)),fs:20});P.grid();P.axes(true);
  pts.forEach(([x,y,n])=>{P.dot(x,y);if(n)P.name(x,y,n,-1,-1,{sans:true,bold:true,size:19});});
  return P.svg();
}

/* 수직선 위 해 (기출 그림 : 회색 상자 + ●/○) — 보기 그림과 절댓값 부등식 그림에 함께 쓴다
   {lo,hi?,inside,closed,loLabel?,hiLabel?, ticks:[…] } hi 가 없으면 반직선 (dir:'left'|'right') */
function exfNumline(o){
  const W=o.W||340,H=o.H||96,ly=o.ly||64,L=22,R=W-30,FS=o.fs||20;
  const vals=[o.lo,o.hi].filter(v=>v!=null);
  let t0=o.t0!=null?o.t0:Math.min(...vals)-2,t1=o.t1!=null?o.t1:Math.max(...vals)+2;
  const X=v=>+(L+(v-t0)/(t1-t0)*(R-L)).toFixed(1);
  const INK='#111',BOX='#d9dce2',bt=ly-24;
  let s=`<svg class="exfig" viewBox="0 0 ${W} ${H}" width="${W}" xmlns="http://www.w3.org/2000/svg" style="max-width:100%;height:auto">`;
  s+=`<rect width="${W}" height="${H}" fill="#fff"/>`;
  const box=(x1,x2,arrowL,arrowR)=>{let b=`<rect x="${x1}" y="${bt}" width="${x2-x1}" height="${ly-bt}" fill="${BOX}"/>`;
    b+=`<line x1="${x1}" y1="${bt}" x2="${x2}" y2="${bt}" stroke="${INK}" stroke-width="1.6"/>`;
    if(!arrowL)b+=`<line x1="${x1}" y1="${bt}" x2="${x1}" y2="${ly}" stroke="${INK}" stroke-width="1.6"/>`;
    if(!arrowR)b+=`<line x1="${x2}" y1="${bt}" x2="${x2}" y2="${ly}" stroke="${INK}" stroke-width="1.6"/>`;
    if(arrowL)b+=`<polygon points="${x1-6},${bt} ${x1+4},${bt-5} ${x1+4},${bt+5}" fill="${INK}"/>`;
    if(arrowR)b+=`<polygon points="${x2+6},${bt} ${x2-4},${bt-5} ${x2-4},${bt+5}" fill="${INK}"/>`;return b;};
  if(o.hi==null){s+=o.dir==='left'?box(L-6,X(o.lo),true,false):box(X(o.lo),R+4,false,true);}
  else if(o.inside)s+=box(X(o.lo),X(o.hi));
  else s+=box(L-6,X(o.lo),true,false)+box(X(o.hi),R+4,false,true);
  s+=`<line x1="${L-14}" y1="${ly}" x2="${R+12}" y2="${ly}" stroke="${INK}" stroke-width="1.8"/><polygon points="${R+20},${ly} ${R+9},${ly-5} ${R+9},${ly+5}" fill="${INK}"/>`;
  s+=`<polygon points="${L-20},${ly} ${L-9},${ly-5} ${L-9},${ly+5}" fill="${INK}"/>`;
  s+=`<text x="${R+10}" y="${ly+FS+4}" font-size="${FS}" font-style="italic" font-family="${EXF_SERIF}">x</text>`;
  const marks=new Set(vals);
  if(o.ticks!==false)for(let v=Math.ceil(t0);v<=t1;v++){
    if(o.sparse&&!marks.has(v))continue;
    s+=`<line x1="${X(v)}" y1="${ly-5}" x2="${X(v)}" y2="${ly+5}" stroke="${INK}" stroke-width="1.5"/>`;
    const lab=v===o.lo&&o.loLabel?`<tspan font-style="italic">${o.loLabel}</tspan>`:v===o.hi&&o.hiLabel?`<tspan font-style="italic">${o.hiLabel}</tspan>`:(v<0?'−'+(-v):v);
    s+=`<text x="${X(v)}" y="${ly+FS+6}" font-size="${FS}" text-anchor="middle" font-family="${EXF_SERIF}">${lab}</text>`;}
  vals.forEach(v=>{s+=`<circle cx="${X(v)}" cy="${ly}" r="5.5" fill="${o.closed?INK:'#fff'}" stroke="${INK}" stroke-width="2"/>`;});
  return s+'</svg>';
}

/* 보기 글자 → 수직선 그림.  'x≥3' · 'x<−1' · '1≤x≤4' · 'x≤1 또는 x≥6' · '−2<x<3' */
function exfIneqChoice(c,t0,t1){
  const s=String(c).replace(/−/g,'-').replace(/\s/g,'');
  let m;
  const cl=op=>op==='≤'||op==='≥';
  const o={t0,t1,W:300,H:84,ly:50,fs:22};
  if((m=s.match(/^(-?\d+)(<|≤)x(<|≤)(-?\d+)$/)))return exfNumline({...o,lo:+m[1],hi:+m[4],inside:true,closed:cl(m[2])});
  if((m=s.match(/^x(<|≤)(-?\d+)또는x(>|≥)(-?\d+)$/)))return exfNumline({...o,lo:+m[2],hi:+m[4],inside:false,closed:cl(m[1])});
  if((m=s.match(/^x(<|≤|>|≥)(-?\d+)$/)))return exfNumline({...o,lo:+m[2],dir:/[<≤]/.test(m[1])?'left':'right',closed:cl(m[1])});
  return null;
}
/* 보기 4개를 같은 눈금 범위로 그린다 (기출처럼 네 그림의 눈금이 같아야 비교가 된다) */
function exfIneqChoices(choices){
  const nums=choices.join(' ').replace(/−/g,'-').match(/-?\d+/g)||['0'];
  const v=nums.map(Number),t0=Math.min(...v)-1,t1=Math.max(...v)+2;
  const out=choices.map(c=>exfIneqChoice(c,t0,t1));
  return out.every(Boolean)?out:null;
}

/* 진입점 : 문항 → 그림 SVG 문자열 또는 null */
function examFigSVG(q){
  const g=q&&q.graph;if(!g||!EXAM_FIG[g.type])return null;
  try{return EXAM_FIG[g.type](g,q);}catch(e){return null;}
}

/* ── 인쇄용 HTML (선생님 학습지 탭 teacher/worksheet.js) ──
   새 창에 찍는 문자열이라 React 를 못 쓴다. MockQBody 와 같은 재료(자료 상자 · 표 · 그림 · 보기 그림)를 HTML 로. */
function examExtrasHTML(q){
  const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  let h='';
  if(q.boxUnit)h+=`<div style="text-align:right;font-size:12px;margin-top:4px">${esc(q.boxUnit)}</div>`;
  if(q.box)h+=`<div style="border:1.5px solid #888;padding:8px 12px;margin:6px 0;text-align:center;word-spacing:16px">${/^[-−\d.\s,]+$/.test(q.box)?esc(q.box):examHtml(toExamTex(q.box))}</div>`;
  if(q.table){const td='border:1px solid #888;padding:3px 10px;text-align:center';
    h+=`<table style="border-collapse:collapse;margin:8px auto;font-size:13px">${q.table.head?`<tr>${q.table.head.map(c=>`<th style="${td};background:#eee">${examHtml(toExamTex(c))}</th>`).join('')}</tr>`:''}`
      +q.table.rows.map((r,i)=>`<tr>${r.map(c=>`<td style="${td}${q.table.sumRow&&i===q.table.rows.length-1?';background:#eee;font-weight:700':''}">${examHtml(toExamTex(c))}</td>`).join('')}</tr>`).join('')+'</table>';}
  const g=q.graph;
  if(g&&g.type==='system_eq')h+=`<div style="margin:6px 0;text-align:center">${examHtml(`$\\begin{cases}${g.eqs.map(e=>_exRunTex(e)).join('\\\\')}\\end{cases}$`)}</div>`;
  else if(g){const f=examFigSVG(q)||(typeof graphToSVGStr==='function'?graphToSVGStr(g):'');if(f)h+=`<div style="margin:8px auto;max-width:300px">${f}</div>`;}
  return h;
}
/* 보기 : 수직선 그림 보기면 그림, 아니면 글 */
function examChoiceItems(q){return(q.choicePic==='ineq'&&exfIneqChoices(q.choices))||q.choices;}
