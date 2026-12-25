// === js/teacher/classOverview.js ===
/* --------------------------------------------------------------------
   학습 기록 모아 보기 — 화면
   - ClassOverview   : 학생관리 탭 맨 위 '반 전체 학습 현황' (먼저 살펴볼 학생 · 학생×영역 정답률 표)
   - StudentSnapshot : 학생 상세 맨 위 '한눈에 보기' (요약 문장 · 4주 달력 · 영역별 정답률)
   - AreaDrill       : 영역을 누르면 펼쳐지는 세부 유형과 틀린 문제 (두 화면이 함께 쓴다)
   계산은 모두 teacher/learningData.js 에 있다. 여기서는 그리기만 한다.
   -------------------------------------------------------------------- */

var LD_PERIODS=[7,14,30];
var LD_PERIOD_KEY='teacherPeriodDays';
function useLdPeriod(){
  const[d,setD]=useState(()=>{try{const v=parseInt(localStorage.getItem(LD_PERIOD_KEY),10);if(LD_PERIODS.includes(v))return v;}catch(e){}return 14;});
  return[d,v=>{setD(v);try{localStorage.setItem(LD_PERIOD_KEY,String(v));}catch(e){}}];
}

/* 정답률 색 — 아침 브리핑·월간 기록지와 같은 경계(80 · 60). 숫자를 늘 함께 써서 색만으로 구분하지 않는다 */
var ldTone=(rate,n)=>n<LD_MIN_Q?'none':rate>=80?'good':rate>=60?'mid':'low';
/* 전역 규칙 button{min-height:54px!important} 이 표를 벌려 놓으므로 .ld 안에서는 높이를 따로 준다 */
var LD_CSS=`
.ld button{min-height:36px!important}
.ld .ld-cell{min-height:44px!important;width:100%;border-radius:10px;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.15}
.ld .ld-row{min-height:44px!important}
.ld .t-good{background:#d1fae5;color:#065f46}.ld .t-mid{background:#fef3c7;color:#854d0e}.ld .t-low{background:#fecaca;color:#991b1b}.ld .t-none{background:#f3f4f6;color:#6b7280}
.ld .b-good{background:#10b981}.ld .b-mid{background:#f59e0b}.ld .b-low{background:#ef4444}.ld .b-none{background:#9ca3af}
.ld .ld-on{outline:3px solid #4f46e5;outline-offset:-1px}
.ld table{border-collapse:separate;border-spacing:3px}
.ld th.ld-name,.ld td.ld-name{position:sticky;left:0;z-index:1;background:#fff}
body.dark .ld th.ld-name,body.dark .ld td.ld-name{background:#1e293b}
body.dark .ld .t-good{background:#064e3b;color:#a7f3d0}body.dark .ld .t-mid{background:#5b3a0a;color:#fde68a}body.dark .ld .t-low{background:#7f1d1d;color:#fecaca}body.dark .ld .t-none{background:#334155;color:#cbd5e1}
body.dark .ld .text-indigo-700{color:#a5b4fc}body.dark .ld .text-red-600{color:#fca5a5}body.dark .ld .text-emerald-700{color:#6ee7b7}`;

function LdChips({list,value,onChange,label}){
  return(<div className="flex items-center gap-1 flex-shrink-0" role="group" aria-label={label}>
    {list.map(([v,l])=><button key={v} onClick={()=>onChange(v)} aria-pressed={value===v}
      className={`text-xs px-2.5 rounded-lg font-black whitespace-nowrap ${value===v?'bg-indigo-600 text-white':'bg-gray-100 text-gray-600'}`}>{l}</button>)}
  </div>);
}
function LdDelta({d}){
  if(d==null)return null;
  if(Math.abs(d)<3)return<span className="text-gray-500">비슷함</span>;
  return<span className={d>0?'text-emerald-700':'text-red-600'}>{d>0?'▲':'▼'} {Math.abs(d)}%p</span>;
}

/* 세부 유형 → 틀린 문제. items 는 한 영역의 문항 목록, showName 이면 학생 이름도 적는다 */
function AreaDrill({title,note,items,showName,onClose}){
  const[open,setOpen]=useState(null);   // 펼친 유형 번호
  const[max,setMax]=useState(3);
  const topics=useMemo(()=>ldTopics(items),[items]);
  useEffect(()=>{setOpen(null);},[items]);
  const t=ldTally(items);
  return(<div className="rounded-2xl border-2 border-indigo-200 p-3 space-y-2">
    <div className="flex items-start gap-2">
      <div className="flex-1 min-w-0">
        <div className="text-sm font-black text-gray-800">{title}</div>
        <div className="text-xs font-bold text-gray-500">{note?`${note} · `:''}{t.n}문항 중 {t.ok}문항 정답 ({t.rate}%){t.blank?` · 안 고른 문항 ${t.blank}개 포함`:''}</div>
      </div>
      {onClose&&<button onClick={onClose} aria-label="닫기" className="px-3 text-sm font-black text-gray-500 bg-gray-100 rounded-lg flex-shrink-0">✕</button>}
    </div>
    {topics.map((x,i)=>{
      const isOpen=open===i;
      return(<div key={x.topic||'-'} className="rounded-xl border border-gray-200 overflow-hidden">
        <button disabled={!x.wrong} onClick={()=>{setOpen(isOpen?null:i);setMax(3);}} aria-expanded={isOpen} className="ld-row w-full flex items-center gap-2 px-3 text-left">
          <span className="flex-1 min-w-0">
            <span className="block text-xs font-black text-gray-800">{x.topic||'세부 유형 기록 없음 (예전 모의고사)'}</span>
            {showName&&x.wrong>0&&<span className="block text-xs text-gray-500">틀린 학생 {x.names.length}명</span>}
          </span>
          <span className={`text-xs font-black px-2 py-1 rounded-lg flex-shrink-0 t-${ldTone(x.rate,x.n)}`}>{x.ok}/{x.n}</span>
          <span className="text-xs font-bold text-indigo-700 flex-shrink-0 w-16 text-right">{x.wrong?`오답 ${x.wrong} ${isOpen?'▲':'▼'}`:'모두 정답'}</span>
        </button>
        {isOpen&&<div className="p-2 space-y-2 bg-gray-50">
          {x.wrongs.slice(0,max).map((w,j)=><div key={`${w.name}|${w.date}|${w.time}|${j}`}>
            <div className="text-xs font-bold text-gray-500 mb-1">{showName?`${w.name} · `:''}{fmtDate(w.date)} · {fmtLogType(w.logType)}{w.blank?' · 답을 고르지 않음':''}</div>
            <LogQView q={w.q} logType={w.logType}/>
          </div>)}
          {x.wrong>max&&<button onClick={()=>setMax(m=>m+5)} className="w-full text-xs font-black text-indigo-700 bg-indigo-50 rounded-lg">틀린 문제 더 보기 ({x.wrong-max}개 남음)</button>}
        </div>}
      </div>);
    })}
  </div>);
}

/* ───────────── 반 전체 학습 현황 (학생관리 탭) ───────────── */
var LD_TRACKS=[['high','고졸'],['mid','중졸']];
function ClassOverview({students,folders,onSelect}){
  const[days,setDays]=useLdPeriod();
  const[folder,setFolder]=useState('all');
  const[trackSel,setTrack]=useState(null);
  const[pick,setPick]=useState(null);       // {name|null, k} — name 이 null 이면 반 전체
  const[moreAlert,setMoreAlert]=useState(false);
  const today=todayStr();
  const f=(folders||[]).find(x=>x.id===folder);
  const list=useMemo(()=>students.filter(s=>!PREVIEW_USERS.includes(s.name||s.id)&&(!f||(f.ids||[]).includes(s.id))),[students,f]);
  const c=useMemo(()=>ldClass(list,days,today),[list,days,today]);
  /* 처음에는 그 기간에 더 많이 푼 쪽(고졸/중졸)을 보여 준다 */
  const count=t=>c.items.filter(x=>LD_AREA[x.area].track===t).length;
  const track=trackSel||(count('mid')>count('high')?'mid':'high');
  const cols=LD_AREAS.filter(a=>a.track===track||a.track==='base');
  const rows=c.active.filter(s=>cols.some(a=>s.areaMap[a.k]));
  const hidden=c.active.length-rows.length;
  const etcN=(c.areas.etc||{n:0}).n;
  const picked=pick&&(pick.name?(c.active.find(s=>s.name===pick.name)||{areaMap:{}}).areaMap[pick.k]:c.areas[pick.k]);
  const go=s=>onSelect(s.student);
  const Cell=({t,name,k})=>{
    if(!t)return<td className="text-center text-xs text-gray-400">·</td>;
    const on=pick&&pick.name===name&&pick.k===k;
    return(<td className="p-0"><button onClick={()=>setPick(on?null:{name,k})} aria-pressed={!!on}
      aria-label={`${name||'반 전체'} ${LD_AREA[k].lbl} ${t.n}문항 중 ${t.ok}문항 정답`} className={`ld-cell t-${ldTone(t.rate,t.n)} ${on?'ld-on':''}`}>
      <span className="text-sm font-black">{t.n<LD_MIN_Q?`${t.ok}/${t.n}`:`${t.rate}%`}</span>
      {t.n>=LD_MIN_Q&&<span className="text-[10px] font-bold">{t.n}문항</span>}
    </button></td>);
  };
  return(<div className="ld bg-white rounded-2xl p-4 shadow-sm space-y-3">
    <style>{LD_CSS}</style>
    <div className="flex items-center gap-1.5 flex-wrap">
      <div className="text-base font-black text-gray-800 mr-auto">반 전체 학습 현황</div>
      <LdChips label="기간" list={LD_PERIODS.map(d=>[d,`${d}일`])} value={days} onChange={v=>{setDays(v);setPick(null);}}/>
    </div>
    {(folders||[]).length>0&&<select value={f?folder:'all'} onChange={e=>{setFolder(e.target.value);setPick(null);}} aria-label="볼 학생 폴더"
      className="w-full border-2 border-gray-200 rounded-xl px-3 text-sm font-bold bg-white text-gray-700" style={{minHeight:40}}>
      <option value="all">전체 학생</option>{folders.map(x=><option key={x.id} value={x.id}>📁 {x.name}</option>)}
    </select>}

    <div className="text-sm font-bold text-gray-700 leading-relaxed">
      최근 {days}일 동안 {list.length}명 중 <b className="text-indigo-700">{c.active.length}명</b>이 공부했고, {c.total.n?<>모두 <b className="text-indigo-700">{c.total.n.toLocaleString()}문항</b>을 풀어 <b className="text-indigo-700">{c.total.rate}%</b>를 맞혔습니다.</>:'푼 문항은 아직 없습니다.'}
    </div>

    {c.alerts.length>0&&<div className="space-y-1.5">
      <div className="text-sm font-black text-gray-800">먼저 살펴볼 학생 {c.alerts.length}명</div>
      {(moreAlert?c.alerts:c.alerts.slice(0,3)).map(({s,reasons})=>(
        <button key={s.name} onClick={()=>go(s)} className="ld-row w-full flex items-center gap-2 text-left rounded-xl border border-gray-200 px-3 py-2">
          <span className="flex-1 min-w-0"><span className="block text-sm font-black text-gray-800">{s.name}</span>
            {reasons.slice(0,2).map((r,i)=><span key={i} className="block text-xs font-bold text-gray-600">{r.t}</span>)}</span>
          <span className="text-xs font-black text-indigo-700 flex-shrink-0">자세히 ›</span>
        </button>))}
      {c.alerts.length>3&&<button onClick={()=>setMoreAlert(v=>!v)} className="w-full text-xs font-black text-gray-600 bg-gray-100 rounded-lg">{moreAlert?'3명만 보기 ▲':`${c.alerts.length-3}명 더 보기 ▼`}</button>}
    </div>}

    {c.risen.length>0&&<div className="text-xs font-bold text-gray-600 leading-relaxed"><b className="text-emerald-700">정답률이 오른 학생</b> · {c.risen.slice(0,5).map(s=>`${s.name} ${s.prev.rate}→${s.cur.rate}%`).join(', ')}</div>}

    {c.active.length>0&&<div className="space-y-2">
      <div className="flex items-center gap-1.5 flex-wrap">
        <div className="text-sm font-black text-gray-800 mr-auto">학생별 · 영역별 정답률</div>
        <LdChips label="과정" list={LD_TRACKS} value={track} onChange={v=>{setTrack(v);setPick(null);}}/>
      </div>
      {rows.length===0
        ?<div className="text-sm font-bold text-gray-500 bg-gray-50 rounded-xl p-3 text-center">이 기간에는 {track==='high'?'고졸':'중졸'} 문제를 푼 기록이 없습니다.</div>
        :<div className="overflow-x-auto" style={{WebkitOverflowScrolling:'touch'}}><table className="w-full" style={{minWidth:460}}>
        <thead><tr><th className="ld-name text-left text-xs font-black text-gray-500 pr-1">학생</th>
          {cols.map(a=><th key={a.k} className="text-xs font-black text-gray-700 px-0.5 pb-1" style={{width:'14%'}}>{a.short}<span className="block text-[10px] font-bold text-gray-500">{a.note}</span></th>)}</tr></thead>
        <tbody>
          <tr><td className="ld-name text-xs font-black text-indigo-700 pr-1 whitespace-nowrap">반 전체</td>{cols.map(a=><Cell key={a.k} t={c.areas[a.k]} name={null} k={a.k}/>)}</tr>
          {rows.map(s=><tr key={s.name}>
            <td className="ld-name p-0"><button onClick={()=>go(s)} className="ld-row text-left text-xs font-black text-gray-800 pr-1" style={{maxWidth:84}}>{s.name}</button></td>
            {cols.map(a=><Cell key={a.k} t={s.areaMap[a.k]} name={s.name} k={a.k}/>)}
          </tr>)}
        </tbody></table></div>}
      <div className="flex gap-1.5 flex-wrap text-[11px] font-bold">
        <span className="px-2 py-0.5 rounded t-good">80% 이상</span><span className="px-2 py-0.5 rounded t-mid">60~79%</span><span className="px-2 py-0.5 rounded t-low">60% 미만</span><span className="px-2 py-0.5 rounded t-none">{LD_MIN_Q}문항 미만 (맞힌 수/푼 수)</span>
      </div>
      {picked
        ?<AreaDrill title={`${pick.name||'반 전체'} · ${LD_AREA[pick.k].lbl}`} note={LD_AREA[pick.k].note} items={picked.items} showName={!pick.name} onClose={()=>setPick(null)}/>
        :<div className="text-xs text-gray-500 font-bold">칸을 누르면 어떤 유형에서 틀렸는지와 실제 틀린 문제가 나옵니다.</div>}
      {(hidden>0||etcN>0)&&<div className="text-xs text-gray-500">{hidden>0&&`${track==='high'?'중졸':'고졸'} 문제만 푼 학생 ${hidden}명은 위에서 과정을 바꾸면 보입니다. `}{etcN>0&&`영역을 가릴 수 없는 예전 기록 ${etcN}문항은 표에서 뺐습니다.`}</div>}
    </div>}

    {c.rest.length>0&&<details className="text-xs text-gray-600"><summary className="font-black cursor-pointer py-2">이 기간에 기록이 없는 학생 {c.rest.length}명</summary>
      <div className="flex flex-wrap gap-1.5 pt-1">{c.rest.map(s=><button key={s.name} onClick={()=>go(s)} className="px-2.5 bg-gray-100 rounded-lg font-bold text-gray-700">{s.name} <span className="text-gray-500">{s.last?daysText(s.gap):'기록 없음'}</span></button>)}</div>
    </details>}
  </div>);
}

/* ───────────── 학생 한눈에 보기 (학생 상세 맨 위) ───────────── */
function LdCalendar({student,today}){
  const byDay=useMemo(()=>{const m={};ldItems(ldLogs(student),'').forEach(x=>{(m[x.date]=m[x.date]||{n:0,ok:0}).n++;if(x.ok)m[x.date].ok++;});return m;},[student]);
  const dow=(new Date(today+'T00:00:00').getDay()+6)%7;           // 월=0
  const start=ldAddDays(today,-dow-21);
  return(<div>
    <div className="grid grid-cols-7 text-center" style={{gap:3}}>
      {DAY_KO.map(d=><div key={d} className="text-[11px] font-bold text-gray-500">{d}</div>)}
      {Array.from({length:28},(_,i)=>{
        const d=ldAddDays(start,i),v=byDay[d];
        if(d>today)return<div key={d}/>;
        const day=Number(d.slice(8));
        return(<div key={d} title={v?`${d} ${v.n}문항 중 ${v.ok}문항 정답`:d} className={`rounded-lg py-1 ${v?`t-${ldTone(Math.round(v.ok/v.n*100),v.n)}`:'text-gray-400'} ${d===today?'ld-on':''}`}>
          <div className="text-[10px] font-bold">{day===1||i===0?`${Number(d.slice(5,7))}/${day}`:day}</div>
          <div className="text-xs font-black">{v?v.n:'·'}</div>
        </div>);
      })}
    </div>
    <div className="text-[11px] text-gray-500 mt-1">칸 안의 큰 숫자는 그날 푼 문항 수, 색은 그날 정답률입니다.</div>
  </div>);
}

function StudentSnapshot({student}){
  const[days,setDays]=useLdPeriod();
  const[openK,setOpenK]=useState(null);
  const today=todayStr();
  const s=useMemo(()=>ldSummary(student,days,today),[student,days,today]);
  const reasons=ldReasons(s);
  const min=Math.round(s.sec/60);
  return(<div className="ld bg-white rounded-2xl p-4 shadow-sm space-y-3">
    <style>{LD_CSS}</style>
    <div className="flex items-center gap-1.5 flex-wrap">
      <div className="text-base font-black text-gray-800 mr-auto">한눈에 보기</div>
      <LdChips label="기간" list={LD_PERIODS.map(d=>[d,`${d}일`])} value={days} onChange={v=>{setDays(v);setOpenK(null);}}/>
    </div>
    <div className="text-sm font-bold text-gray-700 leading-relaxed">
      {s.cur.n
        ?<>최근 {days}일 중 <b className="text-indigo-700">{s.studyDays}일</b> 공부했고, <b className="text-indigo-700">{s.cur.n}문항</b> 중 {s.cur.ok}문항을 맞혔습니다 (<b className="text-indigo-700">{s.cur.rate}%</b>).
          {min>0&&<> 푸는 데 쓴 시간은 약 {min}분입니다.</>}
          {s.delta!=null&&<span className="block text-xs mt-1 text-gray-500">그 전 {days}일 정답률 {s.prev.rate}% → <LdDelta d={s.delta}/></span>}
          {s.cutCur&&<span className="block text-xs mt-1 text-gray-500">기록은 최근 {LD_LOG_CAP}번까지만 남아 있어, 이 기간의 앞부분은 빠졌을 수 있습니다.</span>}</>
        :s.last?`최근 ${days}일에는 학습 기록이 없습니다. 마지막 기록은 ${fmtDate(s.last)}입니다.`:'아직 학습 기록이 없습니다.'}
    </div>
    {reasons.length>0&&<div className="rounded-xl border-2 border-amber-300 px-3 py-2">
      <div className="text-xs font-black text-gray-800 mb-0.5">살펴볼 점</div>
      {reasons.map((r,i)=><div key={i} className="text-sm font-bold text-gray-700">· {r.t}</div>)}
    </div>}
    {s.last&&<div><div className="text-sm font-black text-gray-800 mb-1">4주 학습 달력</div><LdCalendar student={student} today={today}/></div>}
    {s.areas.length>0&&<div className="space-y-1.5">
      <div className="text-sm font-black text-gray-800">영역별 정답률 <span className="text-xs font-bold text-gray-500">누르면 틀린 문제가 나옵니다</span></div>
      {s.areas.map(a=>{const A=LD_AREA[a.k],tone=ldTone(a.rate,a.n),on=openK===a.k;return(<div key={a.k} className="space-y-1.5">
        <button onClick={()=>setOpenK(on?null:a.k)} aria-expanded={on} className={`ld-row w-full rounded-xl border border-gray-200 px-3 py-2 text-left ${on?'ld-on':''}`}>
          <span className="flex items-baseline gap-2">
            <span className="flex-1 min-w-0 text-sm font-black text-gray-800">{A.lbl} <span className="text-xs font-bold text-gray-500">{A.note!=='중졸'?A.note:''}</span></span>
            <span className="text-xs font-bold"><LdDelta d={a.delta}/></span>
            <span className="text-sm font-black text-gray-800">{a.n<LD_MIN_Q?`${a.ok}/${a.n}`:`${a.rate}%`}</span>
            <span className="text-xs font-bold text-gray-500">{a.n}문항</span>
          </span>
          <span className="block h-2 bg-gray-100 rounded-full overflow-hidden mt-1.5"><span className={`block h-full rounded-full b-${tone}`} style={{width:`${a.rate}%`}}/></span>
        </button>
        {on&&<AreaDrill title={A.lbl} note={A.note} items={a.items}/>}
      </div>);})}
      <div className="text-[11px] text-gray-500">회색 막대는 {LD_MIN_Q}문항 미만이라 아직 판단하기 이릅니다. ▲▼는 바로 앞 {days}일과 비교한 값입니다.</div>
    </div>}
  </div>);
}
