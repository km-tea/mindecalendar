'use client';
import {useEffect,useState} from 'react';

// 교사: 우리 반 학생들의 마음 기록을 날짜별로 한 화면에 모아 보기 (기본은 오늘, 이전 날짜로 넘겨 볼 수 있어요)
export type TodayEntry={weather:string;emotions:string[]|null;at:string};
export type TodayStudent={id:string;display_name:string;today_weather:string|null;today_entries?:TodayEntry[]|null;teacher_request?:boolean};
export const WX_EMOJI:Record<string,string>={sunny:'☀️',partly_cloudy:'🌤️',cloudy:'☁️',rain:'🌧️',thunder:'⛈️',unknown:'❔'};
export const WX_NAME:Record<string,string>={sunny:'맑음',partly_cloudy:'구름 조금',cloudy:'흐림',rain:'비',thunder:'천둥',unknown:'아직 몰라요'};
const KST='Asia/Seoul';
const hhmm=(s:string)=>new Intl.DateTimeFormat('ko-KR',{timeStyle:'short',timeZone:KST}).format(new Date(s));
const todayKey=()=>new Date().toLocaleDateString('sv-SE',{timeZone:KST}); // YYYY-MM-DD (한국 날짜)
const shift=(key:string,d:number)=>{const t=new Date(key+'T12:00:00Z');t.setUTCDate(t.getUTCDate()+d);return t.toISOString().slice(0,10)};
const diffDays=(a:string,b:string)=>Math.round((+new Date(a+'T00:00:00Z')-+new Date(b+'T00:00:00Z'))/86400000);
const dateTxt=(key:string)=>new Intl.DateTimeFormat('ko-KR',{dateStyle:'full',timeZone:'UTC'}).format(new Date(key+'T12:00:00Z'));

export default function ClassToday({students,classroomId,selectedId,onPick}:{students:TodayStudent[];classroomId:string;selectedId:string;onPick:(id:string,date:string)=>void}){
 const [only,setOnly]=useState<'all'|'wait'>('all');
 const [date,setDate]=useState(todayKey());
 const [past,setPast]=useState<Record<string,TodayEntry[]>|null>(null);const [err,setErr]=useState(false);
 const today=todayKey();const isToday=date>=today;
 const ago=diffDays(today,date);
 const label=ago<=0?'오늘':ago===1?'어제':`${ago}일 전`;

 useEffect(()=>{setDate(todayKey())},[classroomId]);
 useEffect(()=>{
  if(isToday||!classroomId){setPast(null);setErr(false);return}
  let live=true;setPast(null);setErr(false);
  fetch(`/api/teacher/students/day?classroomId=${classroomId}&date=${date}`).then(r=>r.ok?r.json():Promise.reject()).then((rows:{id:string;entries:TodayEntry[]}[])=>{if(live)setPast(Object.fromEntries(rows.map(r=>[r.id,r.entries])))}).catch(()=>{if(live){setPast({});setErr(true)}});
  return()=>{live=false};
 },[date,classroomId,isToday]);

 const entriesOf=(s:TodayStudent):TodayEntry[]=>isToday?(s.today_entries||[]):(past?.[s.id]||[]);
 const loading=!isToday&&past===null;
 const has=(s:TodayStudent)=>entriesOf(s).length>0;
 const done=students.filter(has).length;
 const shown=only==='wait'?students.filter(s=>!has(s)):students;
 const lastWx=(s:TodayStudent)=>{const e=entriesOf(s);return e.length?e[e.length-1].weather:null};
 const counts=Object.keys(WX_EMOJI).map(k=>({k,n:students.filter(s=>lastWx(s)===k).length})).filter(x=>x.n>0);
 const requests=students.filter(s=>s.teacher_request).length;
 const none=isToday?'기록 전':'기록 없음';
 return <section className="panel">
  <h2 style={{marginBottom:8}}>{isToday?'오늘의 마음 기록':`${label}의 마음 기록`}</h2>
  <div style={{display:'flex',gap:8,flexWrap:'wrap',alignItems:'center',marginBottom:6}}>
   <button type="button" className="btn secondary" onClick={()=>setDate(d=>shift(d,-1))} aria-label="하루 전 기록 보기">◀ 이전 날</button>
   <strong style={{minWidth:190,textAlign:'center'}}>{dateTxt(date)}{!isToday&&<span className="muted"> ({label})</span>}</strong>
   <button type="button" className="btn secondary" disabled={isToday} onClick={()=>setDate(d=>shift(d,1))} aria-label="하루 뒤 기록 보기">다음 날 ▶</button>
   {!isToday&&<button type="button" className="btn" onClick={()=>setDate(today)}>오늘로</button>}
   <label className="muted" style={{display:'inline-flex',gap:6,alignItems:'center',marginLeft:'auto'}}>날짜 선택<input type="date" value={date} max={today} onChange={e=>{const v=e.target.value;if(v)setDate(v>today?today:v)}} style={{width:'auto',padding:'6px 8px'}}/></label></div>
  <div className="muted" style={{marginBottom:12}}>{loading?'불러오는 중…':`기록 ${done}/${students.length}명 (하루 2번까지 기록해요)`}</div>
  {err&&<p className="error">이 날짜의 기록을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</p>}
  {!students.length?<p className="muted">아직 등록된 학생이 없어요.</p>:<>
   <div style={{display:'flex',gap:8,flexWrap:'wrap',alignItems:'center',marginBottom:12}}>
    {counts.map(c=><span className="pill" key={c.k}>{WX_EMOJI[c.k]} {WX_NAME[c.k]} {c.n}명</span>)}
    {requests>0&&<span className="pill" style={{borderColor:'#f0b8ae',background:'#fff4f2'}}>💬 대화 요청 {requests}명</span>}
    <span style={{marginLeft:'auto',display:'flex',gap:6}}>
     <button type="button" className={'chip '+(only==='all'?'selected':'')} onClick={()=>setOnly('all')}>전체 {students.length}</button>
     <button type="button" className={'chip '+(only==='wait'?'selected':'')} onClick={()=>setOnly('wait')}>{none} {loading?'':students.length-done}</button></span></div>
   <div className="td-grid" style={loading?{opacity:.5}:undefined}>{shown.map(s=>{const es=entriesOf(s);return <button type="button" key={s.id} className={'td-card'+(es.length?'':' empty')+(selectedId===s.id?' sel':'')} onClick={()=>onPick(s.id,date)} title={`${s.display_name}의 마음 달력 보기`}>
     <div className="td-name"><strong>{s.display_name}</strong>{s.teacher_request&&<span className="td-req" title="대화 요청">💬</span>}</div>
     {es.length?es.map((e,i)=><div className="td-entry" key={i}><span className="td-wx">{WX_EMOJI[e.weather]||'❔'}</span><span><b>{WX_NAME[e.weather]||e.weather}</b> <span className="muted">{hhmm(e.at)}</span>{!!e.emotions?.length&&<span className="td-emo">{e.emotions.join(' · ')}</span>}</span></div>):<div className="muted">{loading?'…':none}</div>}
    </button>})}</div>
   {!loading&&!shown.length&&<p className="muted" style={{marginTop:8}}>{isToday?'모든 학생이 오늘 기록을 남겼어요 🎉':'이 날은 모든 학생이 기록을 남겼어요.'}</p>}
   <p className="muted" style={{margin:'10px 0 0'}}>카드를 누르면 아래에서 그 학생의 마음 달력을 볼 수 있어요. (이 날짜가 선택돼요)</p></>}
 </section>;
}
