'use client';
import {useEffect,useMemo,useState} from 'react';

type Stu={id:string;display_name:string;points:number};
type Hist={id:string;amount:number;note:string|null;created_at:string;display_name:string};
const when=(d:string)=>new Intl.DateTimeFormat('ko-KR',{month:'numeric',day:'numeric',hour:'numeric',minute:'2-digit',timeZone:'Asia/Seoul'}).format(new Date(d));
const PRESETS=[5,10,20,30,50];

export default function PointsTeacher({classroomId}:{classroomId:string}){
 const [students,setStudents]=useState<Stu[]>([]);const [history,setHistory]=useState<Hist[]>([]);
 const [sel,setSel]=useState<string[]>([]);const [amount,setAmount]=useState(10);const [note,setNote]=useState('');const [q,setQ]=useState('');
 const [busy,setBusy]=useState(false);const [msg,setMsg]=useState<{ok:boolean;t:string}|null>(null);
 async function load(){const r=await fetch('/api/teacher/points?classroomId='+classroomId);if(r.ok){const d=await r.json();setStudents(d.students);setHistory(d.history)}}
 useEffect(()=>{load()},[classroomId]);
 const shown=useMemo(()=>{const t=q.trim().toLowerCase();return t?students.filter(s=>s.display_name.toLowerCase().includes(t)):students},[students,q]);
 const toggle=(id:string)=>setSel(c=>c.includes(id)?c.filter(x=>x!==id):[...c,id]);
 const allShown=shown.length>0&&shown.every(s=>sel.includes(s.id));
 async function send(){
  if(!sel.length||amount<1)return;
  const names=students.filter(s=>sel.includes(s.id)).map(s=>s.display_name);
  if(!confirm(`${names.length>3?`${names.slice(0,3).join(', ')} 외 ${names.length-3}명`:names.join(', ')}에게 🌟 ${amount}점씩 보낼까요?${note?`\n활동: ${note}`:''}`))return;
  setBusy(true);setMsg(null);
  const r=await fetch('/api/teacher/points',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({studentIds:sel,amount,note:note.trim()||undefined})});
  const d=await r.json().catch(()=>({}));setBusy(false);
  if(r.ok){setMsg({ok:true,t:`${d.sent}명에게 ${amount}점씩 보냈어요. 학생이 다음에 접속하면 알려 줘요 🎁`});setSel([]);setNote('');load()}else setMsg({ok:false,t:d.error||'보내지 못했어요.'});
 }
 return <section className="panel">
  <h2 style={{margin:'0 0 4px'}}>🎁 포인트 보내기</h2>
  <p className="muted">발표, 독서, 봉사처럼 다양한 활동을 한 뒤 학생에게 개별로 포인트를 보낼 수 있어요. 받은 학생에게는 숲의 씨앗 밭 화면에 알림이 떠요.</p>
  <div className="row" style={{borderBottom:0,gap:8,flexWrap:'wrap',justifyContent:'flex-start',padding:'6px 0'}}>
   <input type="search" value={q} onChange={e=>setQ(e.target.value)} placeholder="🔍 학생 이름 검색" aria-label="학생 이름 검색" style={{flex:'1 1 180px',maxWidth:260}}/>
   <button type="button" className="btn secondary" onClick={()=>setSel(c=>allShown?c.filter(id=>!shown.some(s=>s.id===id)):[...new Set([...c,...shown.map(s=>s.id)])])}>{allShown?'보이는 학생 선택 해제':'보이는 학생 모두 선택'}</button>
   <span className="pill">{sel.length}명 선택</span></div>
  <div className="pt-grid">{shown.map(s=><label key={s.id} className={'pt-stu'+(sel.includes(s.id)?' on':'')}><input type="checkbox" checked={sel.includes(s.id)} onChange={()=>toggle(s.id)}/><span>{s.display_name}</span><small>🌟 {s.points}점</small></label>)}{!shown.length&&<p className="muted">학생이 없어요.</p>}</div>
  <div className="pt-send">
   <div><strong>보낼 점수</strong><div className="chips" style={{marginTop:6}}>{PRESETS.map(n=><button type="button" key={n} className={'chip '+(amount===n?'selected':'')} onClick={()=>setAmount(n)}>{n}점</button>)}
    <label className="muted" style={{display:'inline-flex',alignItems:'center',gap:6}}>직접 <input type="number" min={1} max={100} value={amount} onChange={e=>setAmount(Math.max(1,Math.min(100,Number(e.target.value)||1)))} style={{width:72}}/></label></div></div>
   <label className="field" style={{margin:0}}><span>어떤 활동이었나요? (선택, 40자까지)</span><input value={note} maxLength={40} onChange={e=>setNote(e.target.value)} placeholder="예: 독서 발표, 학급 봉사"/></label>
   <button type="button" className="btn" disabled={!sel.length||busy} onClick={send}>{busy?'보내는 중…':sel.length?`선택한 ${sel.length}명에게 🌟 ${amount}점 보내기`:'학생을 선택해 주세요'}</button>
   {msg&&<p className={msg.ok?'success':'error'}>{msg.t}</p>}</div>
  <h3 style={{margin:'18px 0 6px'}}>최근 보낸 포인트</h3>
  <div style={{display:'grid',gap:6}}>{history.map(h=><div key={h.id} className="row" style={{padding:'6px 0',gap:8,flexWrap:'wrap'}}><strong style={{minWidth:64}}>{h.display_name}</strong><span className="pill">🌟 +{h.amount}</span><span className="muted">{h.note||'메모 없음'}</span><span className="muted" style={{marginLeft:'auto'}}>{when(h.created_at)}</span></div>)}{!history.length&&<p className="muted">아직 보낸 포인트가 없어요.</p>}</div>
 </section>;
}
