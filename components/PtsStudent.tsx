'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import {AXES,CELLS,axisKeywords,SHOW_BLOCK_COLORS,monthLabel} from '@/lib/pts';
import {Block,PtsBoard} from '@/components/Pts';

type Src={from:'tray'|number;id:string};
const shuffle=<T,>(a:T[])=>{const r=[...a];for(let i=r.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[r[i],r[j]]=[r[j],r[i]]}return r};
type Status={month:string;done:boolean;canTake:boolean;unlocked:boolean};

export default function PtsStudent(){
 const [st,setSt]=useState<Status|null>(null);const [phase,setPhase]=useState<'home'|'test'|'finished'>('home');
 const [step,setStep]=useState<1|2>(1);
 const [g1,setG1]=useState<(string|null)[]>(Array(CELLS).fill(null));const [g2,setG2]=useState<(string|null)[]>(Array(CELLS).fill(null));
 const order=useMemo(()=>({1:shuffle(axisKeywords(1).map(k=>k.id)),2:shuffle(axisKeywords(2).map(k=>k.id))}),[phase==='test']);
 const [sel,setSel]=useState<Src|null>(null);const drag=useRef<Src|null>(null);
 const [msg,setMsg]=useState('');const [busy,setBusy]=useState(false);
 async function load(){const r=await fetch('/api/pts');if(r.ok)setSt(await r.json())}
 useEffect(()=>{load()},[]);
 const grid=step===1?g1:g2;const setGrid=step===1?setG1:setG2;
 const tray=order[step].filter(id=>!grid.includes(id));const full=tray.length===0;

 function moveTo(target:'tray'|number,src:Src){
  setGrid(prev=>{const g=[...prev];
   if(target==='tray'){if(typeof src.from==='number')g[src.from]=null;return g}
   const occupant=g[target];if(occupant===src.id&&src.from===target)return g;
   g[target]=src.id;if(typeof src.from==='number')g[src.from]=occupant;return g});
  setSel(null);drag.current=null;
 }
 function tapCell(i:number){
  if(sel){moveTo(i,sel);return}
  if(grid[i])setSel({from:i,id:grid[i]!});
 }
 function tapTray(id:string){setSel(s=>s&&s.from==='tray'&&s.id===id?null:{from:'tray',id})}
 async function submit(){
  setBusy(true);setMsg('');
  const r=await fetch('/api/pts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({axis1:g1,axis2:g2})});
  setBusy(false);
  if(r.ok){setPhase('finished');load()}else{const d=await r.json().catch(()=>({}));setMsg(d.error||'제출하지 못했어요. 다시 시도해 주세요.')}
 }
 function start(){setG1(Array(CELLS).fill(null));setG2(Array(CELLS).fill(null));setStep(1);setSel(null);setMsg('');setPhase('test')}

 if(!st)return <section className="panel"><p className="muted">불러오는 중…</p></section>;
 if(phase==='finished')return <section className="panel"><h2>🎉 심리 검사를 마쳤어요!</h2><p>정성껏 답해 줘서 고마워요. 결과는 선생님과 함께 이야기 나눌 때 살펴볼 거예요.</p></section>;
 if(phase==='home'){
  return <section className="panel"><div className="fx-eyebrow">PTS · 도형심리 탐색</div><h2 className="fx-h">나를 알아보는 심리 검사</h2>
   <p className="fx-sub">단어 블록 30개를 마음 편한 순서대로 놓아 보는 활동이에요. 정답은 없으니 내 마음에 솔직하게 놓아 주세요. 한 달에 한 번 할 수 있어요.</p>
   <div className="pts-hint">① 에너지 방향 블록 30개 → ② 생활방식 블록 30개를 순서대로 놓아요. 블록을 <b>끌어다 놓거나</b>, 블록을 <b>누른 뒤 칸을 눌러도</b> 돼요.</div>
   {st.canTake?<><p className="muted">{monthLabel(st.month)} 검사{st.done&&' (선생님이 다시 열어 주셨어요)'}</p><button className="btn" onClick={start}>검사 시작하기</button></>
    :<p className="success">{monthLabel(st.month)} 검사를 이미 마쳤어요. 다음 달에 다시 만나요! 선생님이 다시 열어 주면 한 번 더 할 수 있어요.</p>}</section>;
 }
 const ax=AXES[step-1];
 return <section className="panel">
  <div className="pts-steps"><span className={step===1?'on':''}>① 에너지 방향</span><span className={step===2?'on':''}>② 생활방식</span></div>
  <h2 style={{margin:'0 0 6px'}}>{ax.title}</h2>
  <div className="pts-hint">{ax.guide} 맨 위 3칸(▲)에는 <b>가장 편안한</b> 단어를, 맨 아래 3칸(▽)에는 <b>가장 편안하지 않은</b> 단어를 신중하게 놓아요. 블록은 끌어다 놓거나, 누른 뒤 칸을 눌러요.</div>
  <div className="pts-split">
   <div className="pts-left">
    <div className="pts-zonebar">▲ 편안한 단어일수록 위쪽 ▲</div>
    <PtsBoard grid={grid} colors={SHOW_BLOCK_COLORS} selected={sel&&typeof sel.from==='number'?sel.from:null} onCell={tapCell} onDropCell={i=>drag.current&&moveTo(i,drag.current)} onDragCell={i=>{drag.current={from:i,id:grid[i]!}}}/>
    <div className="pts-zonebar bot">▽ 편안하지 않은 단어일수록 아래쪽 ▽</div>
   </div>
   <div className="pts-right">
    <h3 style={{margin:'0 0 6px'}}>남은 블록 {tray.length}개</h3>
    <div className="pts-tray" onClick={e=>{if(e.target===e.currentTarget&&sel&&typeof sel.from==='number')moveTo('tray',sel)}} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();if(drag.current)moveTo('tray',drag.current)}}>
     {tray.map(id=><Block key={id} id={id} colors={SHOW_BLOCK_COLORS} selected={sel?.from==='tray'&&sel.id===id} draggable onDragStart={()=>{drag.current={from:'tray',id}}} onClick={()=>tapTray(id)}/>)}
     {full&&<span className="muted">모든 블록을 놓았어요 👍</span>}</div>
    {sel&&<p className="muted" style={{margin:'8px 0 0'}}>놓을 칸을 눌러 주세요. 칸에 있는 블록을 누르면 서로 바꿀 수 있고, 이 상자를 누르면 되돌려 놓아요.</p>}
    {msg&&<p className="error">{msg}</p>}
    <div className="row" style={{borderBottom:0,marginTop:12,padding:0}}>
     {step===2?<button className="btn secondary" onClick={()=>{setStep(1);setSel(null)}}>← 이전</button>:<button className="btn secondary" onClick={()=>{if(confirm('검사를 그만둘까요? 지금까지 놓은 블록은 저장되지 않아요.'))setPhase('home')}}>그만하기</button>}
     {step===1?<button className="btn" disabled={!full} onClick={()=>{setStep(2);setSel(null)}}>{full?'다음 단계로 →':`블록 ${tray.length}개를 더 놓아요`}</button>
      :<button className="btn" disabled={!full||busy} onClick={()=>{if(confirm('제출하면 이번 달에는 바꿀 수 없어요. 제출할까요?'))submit()}}>{busy?'제출 중…':full?'제출하기':`블록 ${tray.length}개를 더 놓아요`}</button>}</div>
   </div>
  </div>
 </section>;
}
