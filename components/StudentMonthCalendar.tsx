'use client';
import {useEffect,useState} from 'react';
import {WX_EMOJI,WX_NAME} from '@/components/ClassToday';

// 교사: 한 학생의 월간 마음 달력 (날짜를 누르면 그날의 기록을 아래에 보여 줘요)
type Entry={id:string;recorded_at:string;weather:string;emotions:string[]|null;note:string;self_message:string};
const KST='Asia/Seoul';
const dayKey=(s:string|Date)=>new Date(s).toLocaleDateString('sv-SE',{timeZone:KST}); // YYYY-MM-DD (한국 날짜)
const hhmm=(s:string)=>new Intl.DateTimeFormat('ko-KR',{timeStyle:'short',timeZone:KST}).format(new Date(s));
const HEAD=['일','월','화','수','목','금','토'];

export default function StudentMonthCalendar({studentId,name,initialDate}:{studentId:string;name:string;initialDate?:string}){
 const today=dayKey(new Date());const start=initialDate&&/^\d{4}-\d{2}-\d{2}$/.test(initialDate)?initialDate:today; // 오늘의 기록에서 과거 날짜 카드를 눌러 열었다면 그 날짜의 달로 시작해요
 const [ym,setYm]=useState<{y:number;m:number}>({y:Number(start.slice(0,4)),m:Number(start.slice(5,7))});
 const [entries,setEntries]=useState<Entry[]|null>(null);const [err,setErr]=useState(false);
 const [pick,setPick]=useState(start);
 const month=`${ym.y}-${String(ym.m).padStart(2,'0')}`;
 useEffect(()=>{let live=true;setEntries(null);setErr(false);
  fetch(`/api/moods/calendar?month=${month}&studentId=${studentId}`).then(r=>r.ok?r.json():Promise.reject()).then(d=>{if(live)setEntries(d)}).catch(()=>{if(live){setEntries([]);setErr(true)}});
  return()=>{live=false}},[month,studentId]);
 const go=(d:number)=>setYm(v=>{const t=v.y*12+(v.m-1)+d;return {y:Math.floor(t/12),m:t%12+1}});
 const byDay:Record<string,Entry[]>={};
 for(const e of [...(entries||[])].sort((a,b)=>+new Date(a.recorded_at)-+new Date(b.recorded_at))){(byDay[dayKey(e.recorded_at)]??=[]).push(e)}
 const first=new Date(Date.UTC(ym.y,ym.m-1,1)).getUTCDay();const days=new Date(Date.UTC(ym.y,ym.m,0)).getUTCDate();
 const cells:(number|null)[]=[...Array(first).fill(null),...Array.from({length:days},(_,i)=>i+1)];
 const keyOf=(d:number)=>`${month}-${String(d).padStart(2,'0')}`;
 const chosen=byDay[pick]||[];const inMonth=pick.startsWith(month);
 return <div className="panel" style={{margin:'6px 0 14px',background:'#fbfdfb'}}>
  <div className="row" style={{borderBottom:0,paddingTop:0}}><h3 style={{margin:0}}>{name}의 마음 달력</h3>
   <div className="monthnav"><button type="button" className="btn secondary" onClick={()=>go(-1)}>이전 달</button><strong>{ym.y}년 {ym.m}월</strong><button type="button" className="btn secondary" onClick={()=>go(1)}>다음 달</button>
    <a className="btn secondary" href={`/teacher/student/${studentId}`}>상세 기록·상담 메모</a></div></div>
  {err&&<p className="error">기록을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</p>}
  <div className="calendar">{HEAD.map(h=><div className="dayhead" key={h}>{h}</div>)}
   {cells.map((d,i)=>{if(!d)return <div className="day empty" key={'e'+i}/>;const k=keyOf(d);const es=byDay[k]||[];
    return <button type="button" key={k} className={'day'+(k===today?' today':'')+(k===pick?' chosen':'')} onClick={()=>setPick(k)} aria-label={`${ym.m}월 ${d}일 기록 ${es.length}개`}>
     <span className="num">{d}</span><span className="wx">{es.length?es.map(e=>WX_EMOJI[e.weather]||'❔').join(''):<span className="muted">·</span>}</span>{es.length>1&&<small>{es.length}번 기록</small>}</button>})}</div>
  {entries===null&&<p className="muted">불러오는 중…</p>}
  {entries!==null&&<div style={{marginTop:12}}>
   <strong>{inMonth?`${Number(pick.slice(5,7))}월 ${Number(pick.slice(8))}일`:'날짜를 골라 주세요'}</strong>
   {inMonth&&!chosen.length&&<p className="muted" style={{margin:'6px 0 0'}}>이 날은 기록이 없어요.</p>}
   {chosen.map(e=><article className="entry" key={e.id}><div className="entryhead"><strong>{WX_EMOJI[e.weather]} {WX_NAME[e.weather]||e.weather}</strong><time>{hhmm(e.recorded_at)}</time></div>{!!e.emotions?.length&&<div>{e.emotions.join(' · ')}</div>}{e.note&&<p>{e.note}</p>}{e.self_message&&<p className="muted">나에게: {e.self_message}</p>}</article>)}
   <p className="muted" style={{margin:'10px 0 0'}}>이 달 기록 {entries.length}회 · 기록한 날 {Object.keys(byDay).length}일</p></div>}
 </div>;
}
