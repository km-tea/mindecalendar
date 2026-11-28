'use client';
import {useEffect,useRef,useState} from 'react';
import {monthLabel,type PtsResult} from '@/lib/pts';
import {PtsDiamondSheet,PtsResultSheet,ShapeIcon,fmtDate} from '@/components/Pts';

type Row={id:string;display_name:string;latest:{id:string;month:string;created_at:string;result:PtsResult}|null;done_this_month:boolean;unlocked:boolean;total:number};
type Rec={id:string;month:string;axis1:string[];axis2:string[];result:PtsResult;created_at:string};

export default function PtsTeacher({classroomId,classroomName}:{classroomId:string;classroomName?:string}){
 const [rows,setRows]=useState<Row[]>([]);const [month,setMonth]=useState('');const [msg,setMsg]=useState('');
 const [open,setOpen]=useState<{id:string;name:string}|null>(null);
 const [recs,setRecs]=useState<Rec[]>([]);const [recId,setRecId]=useState('');const [detail,setDetail]=useState(false);const [pdfBusy,setPdfBusy]=useState(false);
 const pages=useRef<(HTMLDivElement|null)[]>([]);

 async function load(){if(!classroomId)return;const r=await fetch('/api/teacher/pts?classroomId='+classroomId);if(r.ok){const d=await r.json();setRows(d.students);setMonth(d.month)}}
 useEffect(()=>{load()},[classroomId]);
 async function openStudent(id:string,name:string){setOpen({id,name});setRecs([]);setDetail(false);const r=await fetch('/api/teacher/pts?studentId='+id);if(r.ok){const d=await r.json();setRecs(d.results);setRecId(d.results[0]?.id||'')}}
 async function unlock(body:object,confirmMsg?:string){if(confirmMsg&&!confirm(confirmMsg))return;const r=await fetch('/api/teacher/pts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const d=await r.json().catch(()=>({}));setMsg(r.ok?(d.opened?`${d.opened}명에게 검사를 다시 열어 주었어요.`:'이미 열려 있거나, 이번 달 검사를 마친 학생이 없어요.'):(d.error||'열지 못했어요.'));load()}

 const rec=recs.find(x=>x.id===recId);
 async function downloadPdf(){
  if(!rec||!open)return;setPdfBusy(true);
  try{
   const [{default:html2canvas},{jsPDF}]=await Promise.all([import('html2canvas'),import('jspdf')]);
   const pdf=new jsPDF({orientation:'portrait',unit:'mm',format:'a4'});
   for(let i=0;i<3;i++){const el=pages.current[i];if(!el)continue;const canvas=await html2canvas(el,{scale:2,backgroundColor:'#ffffff',useCORS:true});if(i>0)pdf.addPage();pdf.addImage(canvas.toDataURL('image/jpeg',0.92),'JPEG',0,0,210,297)}
   pdf.save(`PTS도형심리_${open.name}_${rec.month}.pdf`);
  }catch(e){setMsg('PDF를 만들지 못했어요. 잠시 후 다시 시도해 주세요.')}
  setPdfBusy(false);
 }

 if(open){
  return <section className="panel">
   <button type="button" className="fx-back" onClick={()=>{setOpen(null);load()}}>← 심리 검사 목록으로</button>
   <h2 style={{margin:'0 0 4px'}}>{open.name}의 PTS 도형심리 검사</h2>
   {!recs.length?<p className="muted">아직 검사 기록이 없어요.</p>:<>
    <div className="row" style={{borderBottom:0,flexWrap:'wrap',gap:8,justifyContent:'flex-start'}}>
     <label className="muted">검사 기록 <select value={recId} onChange={e=>setRecId(e.target.value)}>{recs.map(x=><option key={x.id} value={x.id}>{monthLabel(x.month)} · {fmtDate(x.created_at)} · {x.result.shape.name}</option>)}</select></label>
     <button type="button" className="btn secondary" onClick={()=>setDetail(d=>!d)}>{detail?'세부 지표 접기':'세부 지표 보기'}</button>
     <button type="button" className="btn" disabled={pdfBusy} onClick={downloadPdf}>{pdfBusy?'PDF 만드는 중…':'PDF 다운로드'}</button></div>
    {msg&&<p className="error">{msg}</p>}
    {rec&&<>
     <div style={{marginTop:12,border:'1px solid #e1e5df',borderRadius:14}}><PtsResultSheet r={rec.result} name={open.name} date={fmtDate(rec.created_at)} classroom={classroomName}/></div>
     {detail&&<div style={{display:'grid',gap:14,marginTop:14}}><div style={{border:'1px solid #e1e5df',borderRadius:14}}><PtsDiamondSheet n={1} grid={rec.axis1} r={rec.result}/></div><div style={{border:'1px solid #e1e5df',borderRadius:14}}><PtsDiamondSheet n={2} grid={rec.axis2} r={rec.result}/></div></div>}
     <div className="pts-pdfhost" aria-hidden>
      <div className="pts-page" ref={el=>{pages.current[0]=el}}><PtsDiamondSheet n={1} grid={rec.axis1} r={rec.result}/></div>
      <div className="pts-page" ref={el=>{pages.current[1]=el}}><PtsDiamondSheet n={2} grid={rec.axis2} r={rec.result}/></div>
      <div className="pts-page" ref={el=>{pages.current[2]=el}}><PtsResultSheet r={rec.result} name={open.name} date={fmtDate(rec.created_at)} classroom={classroomName}/></div></div></>}</>}
  </section>;
 }
 const doneCount=rows.filter(r=>r.done_this_month).length;
 return <section className="panel">
  <h2 style={{margin:'0 0 4px'}}>PTS 도형심리 검사</h2>
  <p className="muted">{month&&monthLabel(month)} · 이번 달 {doneCount}/{rows.length}명 완료. 학생은 한 달에 한 번 검사할 수 있고, 필요하면 아래에서 이미 마친 학생에게 다시 열어 줄 수 있어요. 결과는 교사만 볼 수 있어요.</p>
  <div className="row" style={{borderBottom:0,justifyContent:'flex-start',gap:8,flexWrap:'wrap'}}>
   <button type="button" className="btn secondary" onClick={()=>unlock({classroomId},'이번 달 검사를 마친 모든 학생에게 검사를 한 번 더 열어 줄까요?')}>이번 달 완료 학생 모두 다시 열기</button></div>
  {msg&&<p className="success">{msg}</p>}
  <div style={{display:'grid',gap:8,marginTop:10}}>{rows.map(r=><div key={r.id} className="row" style={{alignItems:'center',gap:10,flexWrap:'wrap'}}>
   <strong style={{minWidth:70}}>{r.display_name}</strong>
   <span className="pill">{r.done_this_month?'이번 달 완료':'미실시'}</span>
   {r.latest&&<span className="muted" style={{display:'inline-flex',alignItems:'center',gap:6}}><ShapeIcon id={r.latest.result.shape.id} size={28} active/>{r.latest.result.shape.name} ({r.latest.result.shape.code}) · {monthLabel(r.latest.month)}</span>}
   <span style={{marginLeft:'auto',display:'flex',gap:6}}>
    {r.unlocked?<span className="pill">다시 열려 있음</span>:r.done_this_month&&<button type="button" className="btn secondary" onClick={()=>unlock({studentId:r.id})}>다시 열기</button>}
    <button type="button" className="btn secondary" disabled={!r.total} onClick={()=>openStudent(r.id,r.display_name)}>결과 보기</button></span></div>)}
   {!rows.length&&<p className="muted">학생이 없어요.</p>}</div>
 </section>;
}
