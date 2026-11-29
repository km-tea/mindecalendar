'use client';
import {SEED_BY_ID,STAGE_NAMES} from '@/lib/garden';

/* ───────── 열매 그림 (48×48) ───────── */
export function FruitShape({id}:{id:string}){
 switch(id){
  case 'strawberry':return <g><path d="M24 43C11 33 7 21 11 15c4-5 10-2 13-1 3-1 9-4 13 1 4 6 0 18-13 28z" fill="#e8445c"/><path d="M14 18c3-3 7-1 10-1" stroke="#ff9bb0" strokeWidth="2" fill="none" strokeLinecap="round" opacity=".8"/>{[[17,22],[24,20],[31,22],[20,29],[28,29],[24,35]].map(([x,y],i)=><ellipse key={i} cx={x} cy={y} rx="1.2" ry="1.8" fill="#ffe27a"/>)}<path d="M13 13l11-6 11 6-11 3z" fill="#3fa756"/><path d="M24 7v6" stroke="#2f8a45" strokeWidth="2"/></g>;
  case 'tomato':return <g><circle cx="24" cy="28" r="16" fill="#e8463a"/><ellipse cx="18" cy="22" rx="5" ry="3" fill="#ff9a8f" opacity=".75" transform="rotate(-30 18 22)"/><polygon points="24,12 27,18 33,16 31,22 37,24 31,26 24,23 17,26 11,24 17,22 15,16 21,18" fill="#3fa756"/><rect x="22.6" y="7" width="2.8" height="7" rx="1.4" fill="#2f8a45"/></g>;
  case 'carrot':return <g><path d="M24 46 14.5 19c0-4 4.5-6 9.5-6s9.5 2 9.5 6z" fill="#f28a2e"/><path d="M18 24h7M20 31h6M22 38h4" stroke="#d96d12" strokeWidth="1.8" strokeLinecap="round"/><path d="M24 14c-4-8-8-8-9-11 5 0 9 3 9 11z" fill="#3fa756"/><path d="M24 14c4-8 8-8 9-11-5 0-9 3-9 11z" fill="#4fb066"/><path d="M24 14V4" stroke="#2f8a45" strokeWidth="2.4" strokeLinecap="round"/></g>;
  case 'corn':return <g><ellipse cx="24" cy="23" rx="9.5" ry="17" fill="#f6d343"/>{[10,16,22,28,34].flatMap(y=>[19,24,29].map(x=><circle key={x+'-'+y} cx={x} cy={y} r="2.1" fill="#ffe98a" stroke="#e7b900" strokeWidth=".6"/>))}<path d="M24 46C12 41 11 29 14 21c4 6 8 12 10 25z" fill="#4fb066"/><path d="M24 46c12-5 13-17 10-25-4 6-8 12-10 25z" fill="#3fa056"/></g>;
  case 'sunflower':return <g>{Array.from({length:12},(_,i)=><ellipse key={i} cx="24" cy="10" rx="4.2" ry="8" fill="#ffd23f" stroke="#f0b400" strokeWidth=".6" transform={`rotate(${i*30} 24 24)`}/>)}<circle cx="24" cy="24" r="9.5" fill="#7a4a21"/>{[[21,21],[27,21],[24,25],[20,27],[28,27],[24,30]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="1.3" fill="#a56a35"/>)}</g>;
  case 'watermelon':return <g><circle cx="24" cy="26" r="18" fill="#3f9f55"/><path d="M24 8c-6 8-6 28 0 36M24 8c6 8 6 28 0 36M12 15c-3 8-3 14 0 22M36 15c3 8 3 14 0 22" stroke="#2a7a3d" strokeWidth="2.6" fill="none" strokeLinecap="round"/><ellipse cx="17" cy="17" rx="5" ry="3" fill="#8fd9a0" opacity=".6" transform="rotate(-35 17 17)"/><path d="M24 8c0-3 1-5 3-6" stroke="#6b4a2a" strokeWidth="2.4" fill="none" strokeLinecap="round"/></g>;
  case 'grape':return <g>{[[13,19],[21,19],[29,19],[37,19],[17,27],[25,27],[33,27],[21,35],[29,35],[25,42]].map(([x,y],i)=><g key={i}><circle cx={x} cy={y} r="5.4" fill="#7b52c9"/><circle cx={x-1.6} cy={y-1.8} r="1.5" fill="#bda3f2"/></g>)}<path d="M24 14c0-4 2-6 5-8" stroke="#6b4a2a" strokeWidth="2.2" fill="none" strokeLinecap="round"/><path d="M27 7c4-4 10-2 11 3-5 1-10 0-11-3z" fill="#3fa756"/></g>;
  case 'apple':return <g><path d="M24 14c-5-4-15-2-15 11 0 10 7 18 12 18 1 0 2-1 3-1s2 1 3 1c5 0 12-8 12-18 0-13-10-15-15-11z" fill="#e53935"/><ellipse cx="15" cy="23" rx="3.2" ry="5.5" fill="#ff8a80" opacity=".7" transform="rotate(15 15 23)"/><path d="M24 14c0-3 1-6 3-9" stroke="#6b4a2a" strokeWidth="2.6" strokeLinecap="round" fill="none"/><path d="M27 8c4-3 9-2 10 2-4 2-9 1-10-2z" fill="#3fa756"/></g>;
  case 'peach':return <g><path d="M24 14C12 12 7 24 12 34c3 6 9 9 12 9s9-3 12-9c5-10 0-22-12-20z" fill="#ffb199"/><path d="M24 14c-3 9-1 20 0 29" stroke="#f08f78" strokeWidth="1.8" fill="none"/><ellipse cx="33" cy="26" rx="4" ry="7" fill="#ff8f9d" opacity=".5"/><path d="M24 14c-1-5 3-9 9-9-1 5-4 9-9 9z" fill="#4fb066"/></g>;
  case 'tangerine':return <g><ellipse cx="24" cy="29" rx="17" ry="15" fill="#ff9a2e"/><ellipse cx="17" cy="23" rx="5" ry="3" fill="#ffc77a" opacity=".8" transform="rotate(-30 17 23)"/><circle cx="24" cy="15" r="2.6" fill="#5a8a3c"/><path d="M24 14c2-5 8-7 11-5-2 5-7 7-11 5z" fill="#4fb066"/></g>;
  default:return <circle cx="24" cy="24" r="14" fill="#ccc"/>;
 }
}
export function FruitSvg({id,size=48,locked=false}:{id:string;size?:number;locked?:boolean}){
 return <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden style={locked?{filter:'brightness(0) opacity(.18)'}:undefined}><FruitShape id={id}/></svg>;
}

/* ───────── 자라는 식물 (100×100) ───────── */
const Leaf=({x,y,r,c}:{x:number;y:number;r:number;c:string})=><ellipse cx={x} cy={y} rx="9" ry="4.6" fill={c} transform={`rotate(${r} ${x} ${y})`}/>;
export function PlantSvg({id,stage,size=110,x,y,soil=true}:{id:string;stage:number;size?:number;x?:number;y?:number;soil?:boolean}){
 const seed=SEED_BY_ID[id];const top=stage>=3?26:stage===2?44:66;const heights=[74,62,50,38].filter(h=>h>top+6);
 const flowers:[number,number][]=[[50,top],[36,top+16],[64,top+12]];const fruits:[number,number][]=[[34,50],[66,46],[50,30]];
 return <svg x={x} y={y} width={size} height={size} viewBox="0 0 100 100" aria-label={`${seed?.name||''} ${STAGE_NAMES[stage]}`}>
  {soil&&<><ellipse cx="50" cy="89" rx="40" ry="9" fill="#a8744a"/><ellipse cx="50" cy="86" rx="33" ry="7" fill="#8d5f3a"/></>}
  {stage===0&&<g><ellipse cx="50" cy="83" rx="5.5" ry="3.6" fill="#5e3f22"/><path d="M47 82l6 2" stroke="#8a6034" strokeWidth="1"/></g>}
  {stage>=1&&<g className="gd-sway"><path d={`M50 85V${top}`} stroke="#4aa35a" strokeWidth="3.4" strokeLinecap="round"/>
   {stage===1&&<><Leaf x={42} y={65} r={-25} c="#6cc57a"/><Leaf x={58} y={65} r={25} c="#5cb86b"/></>}
   {stage>=2&&heights.map((h,i)=><g key={h}><Leaf x={40} y={h} r={-28} c={i%2?'#5cb86b':'#6cc57a'}/><Leaf x={60} y={h-5} r={28} c={i%2?'#6cc57a':'#5cb86b'}/></g>)}
   {stage>=2&&<><Leaf x={44} y={top+3} r={-40} c="#7ad08a"/><Leaf x={56} y={top+3} r={40} c="#7ad08a"/></>}
   {stage===3&&flowers.map(([x,y],i)=><g key={i}>{[0,72,144,216,288].map(a=><circle key={a} cx={x+Math.cos(a*Math.PI/180)*5.5} cy={y+Math.sin(a*Math.PI/180)*5.5} r="4.6" fill={seed?.flower||'#fff'} stroke="#e8d9a8" strokeWidth=".6"/>)}<circle cx={x} cy={y} r="3.6" fill="#ffcf3a"/></g>)}
   {stage===4&&<>{fruits.map(([x,y],i)=><g key={i} transform={`translate(${x-13} ${y-13}) scale(.54)`}><FruitShape id={id}/></g>)}
    {[[24,20],[78,28],[70,64]].map(([x,y],i)=><path key={i} className="gd-twinkle" style={{animationDelay:`${i*.5}s`}} d={`M${x} ${y-5}l1.6 3.4 3.4 1.6-3.4 1.6-1.6 3.4-1.6-3.4-3.4-1.6 3.4-1.6z`} fill="#ffd23f"/>)}</>}
  </g>}
 </svg>;
}

