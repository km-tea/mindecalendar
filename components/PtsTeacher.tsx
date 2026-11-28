'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import {monthLabel,type PtsResult} from '@/lib/pts';
import {PtsChart,PtsDiamondSheet,PtsResultSheet,ShapeIcon,fmtDate} from '@/components/Pts';

type Row={id:string;display_name:string;latest:{id:string;month:string;created_at:string;result:PtsResult}|null;done_this_month:boolean;unlocked:boolean;total:number};
type Rec={id:string;month:string;axis1:string[];axis2:string[];result:PtsResult;created_at:string};
const PAGE_SIZE=5;

export default function PtsTeacher({classroomId,classroomName}:{classroomId:string;classroomName?:string}){
 const [rows,setRows]=useState<Row[]>([]);const [month,setMonth]=useState('');const [msg,setMsg]=useState('');
 const [q,setQ]=useState('');const [page,setPage]=useState(1);
 const [open,setOpen]=useState<{id:string;name:string}|null>(null);
 const [recs,setRecs]=useState<Rec[]>([]);const [recId,setRecId]=useState('');const [detail,setDetail]=useState(false);const [pdfBusy,setPdfBusy]=useState(false);
 const host=useRef<HTMLDivElement|null>(null);const [checked,setChecked]=useState<string[]>([]);const [mode,setMode]=useState<'full'|'result'>('full');

 async function load(){if(!classroomId)return;const r=await fetch('/api/teacher/pts?classroomId='+classroomId);if(r.ok){const d=await r.json();setRows(d.students);setMonth(d.month)}}
 useEffect(()=>{load()},[classroomId]);
 async function openStudent(id:string,name:string){setOpen({id,name});setRecs([]);setDetail(false);setMsg('');setChecked([]);const r=await fetch('/api/teacher/pts?studentId='+id);if(r.ok){const d=await r.json();setRecs(d.results);setRecId(d.results[0]?.id||'')}}
 async function unlock(body:object,confirmMsg?:string){if(confirmMsg&&!confirm(confirmMsg))return;const r=await fetch('/api/teacher/pts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const d=await r.json().catch(()=>({}));setMsg(r.ok?(d.opened?`${d.opened}명에게 검사를 다시 열어 주었어요.`:'이미 열려 있거나, 이번 달 검사를 마친 학생이 없어요.'):(d.error||'열지 못했어요.'));load()}

 // 목록: 이름 검색 + 5명씩 나누기
 const filtered=useMemo(()=>{const t=q.trim().toLowerCase();return t?rows.filter(r=>r.display_name.toLowerCase().includes(t)):rows},[rows,q]);
 const pageCount=Math.max(1,Math.ceil(filtered.length/PAGE_SIZE));const cur=Math.min(page,pageCount);
 const shown=filtered.slice((cur-1)*PAGE_SIZE,cur*PAGE_SIZE);

 // 검사 기록: 오래된 순으로 1차, 2차 …
 const asc=useMemo(()=>[...recs].sort((a,b)=>new Date(a.created_at).getTime()-new Date(b.created_at).getTime()),[recs]);
 const numOf=(id:string)=>asc.findIndex(r=>r.id===id)+1;
 const rec=recs.find(x=>x.id===recId);const recN=rec?numOf(rec.id):0;

 // PDF로 만들 회차: 체크한 회차가 있으면 그 회차들, 없으면 지금 보고 있는 회차
 const targets=useMemo(()=>{const ids=checked.length?checked:(recId?[recId]:[]);return asc.filter(r=>ids.includes(r.id))},[checked,recId,asc]);
 async function downloadPdf(){
  if(!targets.length||!open||!host.current)return;setPdfBusy(true);setMsg('');
  try{
   await new Promise(r=>setTimeout(r,50));
   const els=Array.from(host.current.querySelectorAll<HTMLElement>('.pts-page'));
   const [{default:html2canvas},{jsPDF}]=await Promise.all([import('html2canvas'),import('jspdf')]);
   const pdf=new jsPDF({orientation:'portrait',unit:'mm',format:'a4'});
   for(let i=0;i<els.length;i++){const canvas=await html2canvas(els[i],{scale:2,backgroundColor:'#ffffff',useCORS:true});if(i>0)pdf.addPage();pdf.addImage(canvas.toDataURL('image/jpeg',0.92),'JPEG',0,0,210,297)}
   const nums=targets.map(r=>numOf(r.id)).join(',');
   pdf.save(`PTS도형심리_${open.name}_${nums}차.pdf`);
  }catch(e){setMsg('PDF를 만들지 못했어요. 잠시 후 다시 시도해 주세요.')}
  setPdfBusy(false);
 }
 const toggle=(id:string)=>setChecked(c=>c.includes(id)?c.filter(x=>x!==id):[...c,id]);

 if(open){
  const dateTxt=rec?`${fmtDate(rec.created_at)} (${recN}차)`:'';
  return <section className="panel">
   <button type="button" className="fx-back" onClick={()=>{setOpen(null);load()}}>← 심리 검사 목록으로</button>
   <h2 style={{margin:'0 0 4px'}}>{open.name}의 PTS 도형심리 검사</h2>
   {!recs.length?<p className="muted">아직 검사 기록이 없어요.</p>:<>
    <div className="row" style={{borderBottom:0,flexWrap:'wrap',gap:8,justifyContent:'flex-start'}}>
     <label className="muted">검사 기록 <select value={recId} onChange={e=>setRecId(e.target.value)}>{asc.map((x,i)=><option key={x.id} value={x.id}>{i+1}차 · {fmtDate(x.created_at)} · {x.result.shape.name}</option>)}</select></label>
     <button type="button" className="btn secondary" onClick={()=>setDetail(d=>!d)}>{detail?'세부 지표 접기':'세부 지표 보기'}</button>
     <label className="muted">PDF 내용 <select value={mode} onChange={e=>setMode(e.target.value as 'full'|'result')}><option value="full">결과 + 세부 지표 (회차당 3쪽)</option><option value="result">결과만 (회차당 1쪽)</option></select></label>
     <button type="button" className="btn" disabled={pdfBusy||!targets.length} onClick={downloadPdf}>{pdfBusy?'PDF 만드는 중…':checked.length?`선택한 ${checked.length}개 회차 PDF 다운로드`:`${recN}차 PDF 다운로드`}</button></div>
    {msg&&<p className="error">{msg}</p>}
    {rec&&<>
     <div style={{marginTop:12,border:'1px solid #e1e5df',borderRadius:14}}><PtsResultSheet r={rec.result} name={open.name} date={dateTxt} classroom={classroomName}/></div>
     {detail&&<div style={{display:'grid',gap:14,marginTop:14}}><div style={{border:'1px solid #e1e5df',borderRadius:14}}><PtsDiamondSheet n={1} grid={rec.axis1} r={rec.result}/></div><div style={{border:'1px solid #e1e5df',borderRadius:14}}><PtsDiamondSheet n={2} grid={rec.axis2} r={rec.result}/></div></div>}
     <div className="pts-sheet" style={{marginTop:14,border:'1px solid #e1e5df'}}>
      <h3 style={{margin:'0 0 4px'}}>검사 기록과 변화 ({asc.length}회)</h3>
      <p className="muted" style={{margin:'0 0 8px'}}>번호는 검사 차수예요. 점이 움직인 흐름을 함께 살펴보세요. 인쇄할 회차는 표 왼쪽 칸에서 골라 위의 PDF 버튼을 누르면 그 회차만 PDF로 만들어져요.</p>
      <PtsChart x={rec.result.x} y={rec.result.y} trail={asc.map((r,i)=>({x:r.result.x,y:r.result.y,n:i+1}))} selectedN={recN}/>
      <div style={{overflowX:'auto'}}><table className="pts-table" style={{minWidth:560}}><thead><tr><th><input type="checkbox" aria-label="전체 회차 선택" checked={checked.length===asc.length&&asc.length>0} onChange={e=>setChecked(e.target.checked?asc.map(r=>r.id):[])}/></th><th>차수</th><th>검사일</th><th>도형 유형</th><th>에너지 방향</th><th>생활방식</th><th>최상위가치</th><th>최하위가치</th><th>이전 대비</th><th></th></tr></thead>
       <tbody>{asc.map((r,i)=>{const prev=asc[i-1]?.result;const a=r.result.axis1,b=r.result.axis2;
        const change=!prev?'첫 검사':prev.shape.id!==r.result.shape.id?`${prev.shape.name} → ${r.result.shape.name}`:prev.shape.code!==r.result.shape.code?`유형 같음 (${prev.shape.code} → ${r.result.shape.code})`:'변화 없음';
        return <tr key={r.id} style={r.id===recId?{background:'#fff4f2'}:undefined}>
         <td><input type="checkbox" aria-label={`${i+1}차 선택`} checked={checked.includes(r.id)} onChange={()=>toggle(r.id)}/></td><td><strong>{i+1}차</strong></td><td>{fmtDate(r.created_at)}</td><td>{r.result.shape.name} ({r.result.shape.code})</td>
         <td>{a.letter} · {a.score}점</td><td>{b.letter} · {b.score}점</td><td>{a.topKeyword}<br/>{b.topKeyword}</td><td>{a.bottomKeyword}<br/>{b.bottomKeyword}</td><td>{change}</td>
         <td><button type="button" className="btn secondary" onClick={()=>setRecId(r.id)} disabled={r.id===recId}>{r.id===recId?'보는 중':'보기'}</button></td></tr>})}</tbody></table></div>
     </div>
     <div className="pts-pdfhost" aria-hidden ref={host}>
      {targets.map(t=>{const n=numOf(t.id);const dt=`${fmtDate(t.created_at)} (${n}차)`;return <div key={t.id}>
       {mode==='full'&&<><div className="pts-page"><PtsDiamondSheet n={1} grid={t.axis1} r={t.result}/></div><div className="pts-page"><PtsDiamondSheet n={2} grid={t.axis2} r={t.result}/></div></>}
       <div className="pts-page"><PtsResultSheet r={t.result} name={open.name} date={dt} classroom={classroomName}/></div></div>})}</div></>}</>}
  </section>;
 }
 const doneCount=rows.filter(r=>r.done_this_month).length;
 return <section className="panel">
  <h2 style={{margin:'0 0 4px'}}>PTS 도형심리 검사</h2>
  <p className="muted">{month&&monthLabel(month)} · 이번 달 {doneCount}/{rows.length}명 완료. 목록에는 가장 최근 검사 결과만 보이고, 전체 기록과 변화는 <b>결과 보기</b>에서 확인해요. 결과는 교사만 볼 수 있어요.</p>
  <div className="row" style={{borderBottom:0,justifyContent:'flex-start',gap:8,flexWrap:'wrap'}}>
   <input type="search" value={q} onChange={e=>{setQ(e.target.value);setPage(1)}} placeholder="🔍 학생 이름 검색" aria-label="학생 이름 검색" style={{flex:'1 1 200px',maxWidth:280}}/>
   <button type="button" className="btn secondary" onClick={()=>unlock({classroomId},'이번 달 검사를 마친 모든 학생에게 검사를 한 번 더 열어 줄까요?')}>이번 달 완료 학생 모두 다시 열기</button></div>
  {msg&&<p className="success">{msg}</p>}
  <div style={{display:'grid',gap:8,marginTop:10}}>{shown.map(r=><div key={r.id} className="row" style={{alignItems:'center',gap:10,flexWrap:'wrap'}}>
   <strong style={{minWidth:70}}>{r.display_name}</strong>
   <span className="pill">{r.done_this_month?'이번 달 완료':'미실시'}</span>
   {r.latest?<span className="muted" style={{display:'inline-flex',alignItems:'center',gap:6}}><ShapeIcon id={r.latest.result.shape.id} size={28} active/>{r.latest.result.shape.name} ({r.latest.result.shape.code}) · 최근 {monthLabel(r.latest.month)} · 총 {r.total}회</span>:<span className="muted">검사 기록 없음</span>}
   <span style={{marginLeft:'auto',display:'flex',gap:6}}>
    {r.unlocked?<span className="pill">다시 열려 있음</span>:r.done_this_month&&<button type="button" className="btn secondary" onClick={()=>unlock({studentId:r.id})}>다시 열기</button>}
    <button type="button" className="btn secondary" disabled={!r.total} onClick={()=>openStudent(r.id,r.display_name)}>결과 보기</button></span></div>)}
   {!shown.length&&<p className="muted">{rows.length?'검색 결과가 없어요.':'학생이 없어요.'}</p>}</div>
  {filtered.length>PAGE_SIZE&&<nav className="row" style={{borderBottom:0,justifyContent:'center',gap:6,flexWrap:'wrap',marginTop:12}} aria-label="학생 목록 쪽 이동">
   <button type="button" className="btn secondary" disabled={cur<=1} onClick={()=>setPage(cur-1)}>‹ 이전</button>
   {Array.from({length:pageCount},(_,i)=>i+1).map(n=><button type="button" key={n} className={'btn '+(n===cur?'':'secondary')} onClick={()=>setPage(n)} aria-current={n===cur?'page':undefined}>{n}</button>)}
   <button type="button" className="btn secondary" disabled={cur>=pageCount} onClick={()=>setPage(cur+1)}>다음 ›</button></nav>}
  {!!filtered.length&&<p className="muted" style={{textAlign:'center',marginTop:8}}>{filtered.length}명 중 {(cur-1)*PAGE_SIZE+1}–{Math.min(cur*PAGE_SIZE,filtered.length)}번째</p>}
 </section>;
}
