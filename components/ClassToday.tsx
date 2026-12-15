'use client';
import {useState} from 'react';

// 교사: 우리 반 학생들의 '오늘' 마음 기록을 한 화면에 모아 보기
export type TodayEntry={weather:string;emotions:string[]|null;at:string};
export type TodayStudent={id:string;display_name:string;today_weather:string|null;today_entries?:TodayEntry[]|null;teacher_request?:boolean};
export const WX_EMOJI:Record<string,string>={sunny:'☀️',partly_cloudy:'🌤️',cloudy:'☁️',rain:'🌧️',thunder:'⛈️',unknown:'❔'};
export const WX_NAME:Record<string,string>={sunny:'맑음',partly_cloudy:'구름 조금',cloudy:'흐림',rain:'비',thunder:'천둥',unknown:'아직 몰라요'};
const hhmm=(s:string)=>new Intl.DateTimeFormat('ko-KR',{timeStyle:'short',timeZone:'Asia/Seoul'}).format(new Date(s));
const dateTxt=()=>new Intl.DateTimeFormat('ko-KR',{dateStyle:'full',timeZone:'Asia/Seoul'}).format(new Date());

export default function ClassToday({students,selectedId,onPick}:{students:TodayStudent[];selectedId:string;onPick:(id:string)=>void}){
 const [only,setOnly]=useState<'all'|'wait'>('all');
 const has=(s:TodayStudent)=>(s.today_entries||[]).length>0;
 const done=students.filter(has).length;
 const shown=only==='wait'?students.filter(s=>!has(s)):students;
 const counts=Object.keys(WX_EMOJI).map(k=>({k,n:students.filter(s=>s.today_weather===k).length})).filter(x=>x.n>0);
 const requests=students.filter(s=>s.teacher_request).length;
 return <section className="panel">
  <h2 style={{marginBottom:4}}>오늘의 마음 기록</h2>
  <div className="muted" style={{marginBottom:12}}>{dateTxt()} · 기록 {done}/{students.length}명 (하루 2번까지 기록해요)</div>
  {!students.length?<p className="muted">아직 등록된 학생이 없어요.</p>:<>
   <div style={{display:'flex',gap:8,flexWrap:'wrap',alignItems:'center',marginBottom:12}}>
    {counts.map(c=><span className="pill" key={c.k}>{WX_EMOJI[c.k]} {WX_NAME[c.k]} {c.n}명</span>)}
    {requests>0&&<span className="pill" style={{borderColor:'#f0b8ae',background:'#fff4f2'}}>💬 대화 요청 {requests}명</span>}
    <span style={{marginLeft:'auto',display:'flex',gap:6}}>
     <button type="button" className={'chip '+(only==='all'?'selected':'')} onClick={()=>setOnly('all')}>전체 {students.length}</button>
     <button type="button" className={'chip '+(only==='wait'?'selected':'')} onClick={()=>setOnly('wait')}>기록 전 {students.length-done}</button></span></div>
   <div className="td-grid">{shown.map(s=>{const es=s.today_entries||[];return <button type="button" key={s.id} className={'td-card'+(es.length?'':' empty')+(selectedId===s.id?' sel':'')} onClick={()=>onPick(s.id)} title={`${s.display_name}의 마음 달력 보기`}>
     <div className="td-name"><strong>{s.display_name}</strong>{s.teacher_request&&<span className="td-req" title="대화 요청">💬</span>}</div>
     {es.length?es.map((e,i)=><div className="td-entry" key={i}><span className="td-wx">{WX_EMOJI[e.weather]||'❔'}</span><span><b>{WX_NAME[e.weather]||e.weather}</b> <span className="muted">{hhmm(e.at)}</span>{!!e.emotions?.length&&<span className="td-emo">{e.emotions.join(' · ')}</span>}</span></div>):<div className="muted">기록 전</div>}
    </button>})}</div>
   {!shown.length&&<p className="muted" style={{marginTop:8}}>모든 학생이 오늘 기록을 남겼어요 🎉</p>}
   <p className="muted" style={{margin:'10px 0 0'}}>카드를 누르면 아래에서 그 학생의 마음 달력을 볼 수 있어요.</p></>}
 </section>;
}
