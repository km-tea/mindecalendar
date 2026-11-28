'use client';
import {AXES,CELLS,ROWS,KW_BY_ID,POLE_LABEL,POLE_EN,TOP_N,monthLabel,type Pole,type PtsResult} from '@/lib/pts';

export const POLE_STYLE:Record<Pole,{bg:string;fg:string}>={E:{bg:'#2e8b57',fg:'#fff'},I:{bg:'#9fcf92',fg:'#1f3f1d'},J:{bg:'#eba33a',fg:'#3d2600'},P:{bg:'#f7d94c',fg:'#4a3b00'}};

/* ───────── 키워드 블록 ───────── */
export function Block({id,colors=true,selected=false,onClick,draggable,onDragStart,onDragEnd}:{id:string;colors?:boolean;selected?:boolean;onClick?:()=>void;draggable?:boolean;onDragStart?:()=>void;onDragEnd?:()=>void}){
 const k=KW_BY_ID[id];const st=colors?POLE_STYLE[k.pole]:{bg:'#e9efe6',fg:'#2b3a2b'};
 return <div role={onClick?'button':undefined} tabIndex={onClick?0:undefined} className={'pts-block'+(selected?' sel':'')} style={{background:st.bg,color:st.fg}} draggable={draggable} onClick={onClick} onKeyDown={e=>{if(onClick&&(e.key==='Enter'||e.key===' ')){e.preventDefault();onClick()}}} onDragStart={e=>{e.dataTransfer.setData('text/plain',id);e.dataTransfer.effectAllowed='move';onDragStart?.()}} onDragEnd={onDragEnd}>{k.text}</div>;
}

/* ───────── 마름모 판 (30칸) ───────── */
export function PtsBoard({grid,colors=true,selected=null,onCell,onDropCell,onDragCell,size='md'}:{grid:(string|null)[];colors?:boolean;selected?:number|null;onCell?:(i:number)=>void;onDropCell?:(i:number)=>void;onDragCell?:(i:number)=>void;size?:'md'|'lg'}){
 let idx=0;
 return <div className={'pts-board '+size}>{ROWS.map((n,r)=><div className="pts-row" key={r}>{Array.from({length:n},()=>{const i=idx++;const id=grid[i];const zone=i<TOP_N?'ztop':i>=CELLS-TOP_N?'zbot':'';
  return <div key={i} className={'pts-cell '+zone+(selected===i?' sel':'')+(id?' filled':'')} onClick={()=>onCell?.(i)} onDragOver={e=>{if(onDropCell)e.preventDefault()}} onDrop={e=>{e.preventDefault();onDropCell?.(i)}}>
   {id?<Block id={id} colors={colors} selected={selected===i} draggable={!!onDragCell} onDragStart={()=>onDragCell?.(i)}/>:<span className="pts-empty">{i<TOP_N?'▲':i>=CELLS-TOP_N?'▽':''}</span>}</div>})}</div>)}</div>;
}

/* ───────── 결과 좌표 (PTS 도형심리 탐색 결과 그래프) ───────── */
export function PtsChart({x,y,trail,selectedN}:{x:number;y:number;trail?:{x:number;y:number;n:number}[];selectedN?:number}){
 const C={x:210,y:170},U=4; // 1점 = 4px, ±30점
 const px=C.x+x*U,py=C.y-y*U;
 const ticks=[10,20,30];
 return <svg viewBox="0 0 420 372" className="pts-chart" role="img" aria-label="도형심리 좌표">
  <rect x={C.x-30*U} y={C.y-30*U} width={60*U} height={60*U} fill="#fff" stroke="#9aa1a6" strokeWidth="1"/>
  <rect x={C.x-10*U} y={C.y-10*U} width={20*U} height={20*U} fill="#fdeee2"/>
  <line x1={C.x-30*U} y1={C.y} x2={C.x+30*U} y2={C.y} stroke="#666" strokeWidth="1"/><line x1={C.x} y1={C.y-30*U} x2={C.x} y2={C.y+30*U} stroke="#666" strokeWidth="1"/>
  {ticks.flatMap(t=>[t,-t]).map(t=><g key={t} fontSize="8" fill="#555" textAnchor="middle"><line x1={C.x+t*U} y1={C.y-3} x2={C.x+t*U} y2={C.y+3} stroke="#666"/><text x={C.x+t*U} y={C.y+14}>{Math.abs(t)}</text><line x1={C.x-3} y1={C.y-t*U} x2={C.x+3} y2={C.y-t*U} stroke="#666"/><text x={C.x+13} y={C.y-t*U+3}>{Math.abs(t)}</text></g>)}
  <g textAnchor="middle" fill="#222"><text x={C.x} y="22" fontSize="12" fontWeight="700">외향</text><text x={C.x} y="34" fontSize="9" fill="#666">Extroversion</text>
   <text x={C.x} y="332" fontSize="12" fontWeight="700">내향</text><text x={C.x} y="344" fontSize="9" fill="#666">Introversion</text></g>
  <g fill="#222"><text x="6" y={C.y-2} fontSize="12" fontWeight="700">적응</text><text x="6" y={C.y+11} fontSize="9" fill="#666">adaPtation</text>
   <text x="378" y={C.y-2} fontSize="12" fontWeight="700" textAnchor="middle">계획</text><text x="378" y={C.y+11} fontSize="9" fill="#666" textAnchor="middle">proJect</text></g>
  <g fontSize="9" fontWeight="700"><text x="60" y="52" fill="#e5532d" textAnchor="middle">적응성 Adaptability</text><text x="360" y="52" fill="#d12a2a" textAnchor="middle">임무 Mission</text>
   <text x="60" y="322" fill="#2e9b57" textAnchor="middle">참여 Involvement</text><text x="360" y="322" fill="#2f6fd0" textAnchor="middle">일관성 Consistency</text></g>
  {trail&&trail.length>0?<g>
   {trail.length>1&&<polyline points={trail.map(t=>`${C.x+t.x*U},${C.y-t.y*U}`).join(' ')} fill="none" stroke="#7f93c9" strokeWidth="1.5" strokeDasharray="4 3"/>}
   {trail.map(t=>{const on=t.n===selectedN;return <g key={t.n}><circle cx={C.x+t.x*U} cy={C.y-t.y*U} r={on?9:8} fill={on?'#e0262d':'#5b7fd6'} stroke="#fff" strokeWidth="1.5"/><text x={C.x+t.x*U} y={C.y-t.y*U+3} fontSize="9" fontWeight="700" fill="#fff" textAnchor="middle">{t.n}</text></g>})}</g>
  :<circle cx={px} cy={py} r="6" fill="#e0262d" stroke="#fff" strokeWidth="1.5"/>}
 </svg>;
}

/* ───────── 도형 아이콘 ───────── */
export function ShapeIcon({id,size=60,active=false}:{id:string;size?:number;active?:boolean}){
 const sw=active?7:5,op=active?1:.55;
 return <svg width={size} height={size} viewBox="0 0 64 64" style={{opacity:op}} aria-hidden>
  {id==='IJ'&&<rect x="8" y="8" width="48" height="48" fill="none" stroke="#1f3fa8" strokeWidth={sw}/>}
  {id==='IP'&&<ellipse cx="32" cy="32" rx="28" ry="15" fill="none" stroke="#1f8a3d" strokeWidth={sw}/>}
  {id==='EP'&&<circle cx="32" cy="32" r="25" fill="none" stroke="#e8c200" strokeWidth={sw}/>}
  {id==='EJ'&&<path d="M32 8 58 54H6z" fill="none" stroke="#d02727" strokeWidth={sw} strokeLinejoin="miter"/>}</svg>;
}
const SHAPE_LIST=[['IJ','정사각형 (IJ)'],['IP','타원형 (IP)'],['EP','정원형 (EP)'],['EJ','삼각형 (EJ)']];

/* ───────── 결과 시트 (교사 기본 화면 / PDF 3쪽) ───────── */
export function PtsResultSheet({r,name,date,classroom}:{r:PtsResult;name:string;date:string;classroom?:string}){
 const a=r.axis1,b=r.axis2;
 return <div className="pts-sheet">
  <h2 className="pts-title">PTS 도형심리 탐색 결과</h2>
  <table className="pts-info"><tbody><tr><th>이름</th><td>{name}</td><th>검사일</th><td>{date}</td><th>학급</th><td>{classroom||'-'}</td><th>도형 유형</th><td><strong>{r.shape.name}</strong> ({r.shape.code})</td></tr></tbody></table>
  <PtsChart x={r.x} y={r.y}/>
  <p className="pts-cap">에너지 방향 {a.letter}({a.score}점) · 생활방식 {b.letter}({b.score}점) &nbsp;|&nbsp; 점수는 위쪽 15칸에서 두 지표 개수 차이의 2배예요.{(a.tieBreak||b.tieBreak)&&' (차이 1칸은 맨 위 칸 키워드의 지표로 판정)'}</p>
  <table className="pts-table"><thead><tr><th colSpan={3}>도형심리유형 <small>(Psycho-Geometric Type)</small></th><th colSpan={2}>페르소나 유형 <small>(Persona Type)</small></th></tr></thead>
   <tbody>
    <tr><th>심리지표의 탐색</th><td>{POLE_LABEL[a.pole]}</td><td>{POLE_LABEL[b.pole]}</td><td>{POLE_LABEL[a.opposite]}</td><td>{POLE_LABEL[b.opposite]}</td></tr>
    <tr><th>행동 경향성</th><td>{a.letter}</td><td>{b.letter}</td><td>{a.persona.tendency}</td><td>{b.persona.tendency}</td></tr>
    <tr><th>최상위가치<small>(의식)</small></th><td>{a.topKeyword}</td><td>{b.topKeyword}</td><td>{a.persona.top}</td><td>{b.persona.top}</td></tr>
    <tr><th>최하위가치<small>(무의식)</small></th><td>{a.bottomKeyword}</td><td>{b.bottomKeyword}</td><td>{a.persona.bottom}</td><td>{b.persona.bottom}</td></tr></tbody></table>
  <div className="pts-shapes">{SHAPE_LIST.map(([id,label])=><div key={id} className={'pts-shape '+(id===r.shape.id?'on':'')}><ShapeIcon id={id} active={id===r.shape.id}/><small>{label}</small></div>)}</div>
  <p className="pts-foot">PTS 도형심리 탐색은 현재의 선호를 키워드로 살펴보는 활동으로, 학생을 평가·분류하기 위한 검사가 아닙니다. 페르소나 칸은 상담 대화의 참고 자료로만 활용해 주세요.</p>
 </div>;
}

/* ───────── 세부 지표 시트 (블록이 채워진 마름모) ───────── */
export function PtsDiamondSheet({n,grid,r}:{n:1|2;grid:string[];r:PtsResult}){
 const ax=AXES[n-1];const res=n===1?r.axis1:r.axis2;
 return <div className="pts-sheet" style={{'--accent':ax.tint} as React.CSSProperties}>
  <div className="pts-axis-head"><span className="pts-num">{n}</span><div><h2>{ax.title}</h2><div className="pts-en">{ax.en}</div></div></div>
  <div className="pts-axis-body">
   <div className="pts-axis-side"><div className="pts-box"><small>심리지표의 탐색</small><strong>{POLE_LABEL[res.pole]}({res.letter})</strong></div>
    <div className="pts-legend"><span><i style={{background:POLE_STYLE[ax.poles[0]].bg}}/>{ax.poles[0]} {POLE_LABEL[ax.poles[0]]} ({res.counts[ax.poles[0]]}개)</span><span><i style={{background:POLE_STYLE[ax.poles[1]].bg}}/>{ax.poles[1]} {POLE_LABEL[ax.poles[1]]} ({res.counts[ax.poles[1]]}개)</span><small>위쪽 15칸 기준 · 점수 {res.score}점</small></div></div>
   <div className="pts-axis-main">
    <div className="pts-zone"><strong>심리적 상위가치 TOP 3</strong><span>{res.topThree.join(' · ')}</span></div>
    <PtsBoard grid={grid} size="lg"/>
    <div className="pts-zone"><strong>심리적 하위가치 BOTTOM 3</strong><span>{res.bottomThree.join(' · ')}</span></div></div></div>
  <p className="pts-foot">Psychological Type Searching</p></div>;
}
export const fmtDate=(d:string)=>new Intl.DateTimeFormat('ko-KR',{dateStyle:'long',timeZone:'Asia/Seoul'}).format(new Date(d));
export {monthLabel,POLE_EN};
