'use client';
import {useId,useState,type ReactNode} from 'react';
import {PlantSvg} from '@/components/GardenArt';
import {roofOf} from '@/lib/roof';
import {HouseView} from '@/components/House';
import {SEED_BY_ID,stageOfPlant} from '@/lib/garden';
import {CHARACTER_TYPES,MAX_STAGE,DAILY_RECORD_LIMIT,levelProgress,charImg,charName,stageOf,untilNext} from '@/lib/characters';

export type GardenPlant={seed_type:string;growth:number};
export type Villager={id:string;roof_index?:number|null;plants?:GardenPlant[]|null;display_name:string;village_name?:string|null;village_theme?:string|null;village_items?:string[]|null;character_type?:string|null;village_public?:boolean;record_count?:number;me?:boolean;shared_today?:{weather:string;note?:string}|null;today_entry?:{weather:string;note?:string;emotions?:string[];self_message?:string;recorded_at?:string}|null};
export const WEATHER:Record<string,{emoji:string;name:string;desc:string}>={sunny:{emoji:'☀️',name:'맑음',desc:'햇살처럼 환해요'},partly_cloudy:{emoji:'🌤️',name:'구름 조금',desc:'여러 마음이 함께 있어요'},cloudy:{emoji:'☁️',name:'흐림',desc:'마음이 조금 무거워요'},rain:{emoji:'🌧️',name:'비',desc:'토닥임이 필요해요'},thunder:{emoji:'⛈️',name:'천둥',desc:'마음이 크게 출렁여요'},unknown:{emoji:'❔',name:'아직 몰라요',desc:'천천히 알아갈래요'}};
export const ITEM_LABELS:[string,string][]=[['tree','🌳 나무'],['flower','🌼 꽃'],['house','🏡 작은 집'],['bench','🪑 벤치'],['pond','💧 연못'],['bird','🐦 새'],['butterfly','🦋 나비'],['rabbit','🐰 토끼'],['sun','☀️ 해'],['cloud','☁️ 구름']];
export {roofOf} from '@/lib/roof';

/* ───────── SVG 조각들 ───────── */
export function HouseSvg({roof,x=0,y=0,s=1}:{roof:string;x?:number;y?:number;s?:number}){
 return <g transform={`translate(${x} ${y}) scale(${s})`}>
  <rect x="6" y="74" width="88" height="7" rx="3.5" fill="#cfe3d6"/>
  <rect x="10" y="32" width="80" height="46" rx="6" fill="#ebd9b4"/>
  <path d="M0 37 50 1l50 36z" fill={roof}/><path d="M0 37 50 1l50 36-6 0L50 8 6 37z" fill="#fff" opacity=".22"/>
  <rect x="68" y="6" width="9" height="16" rx="2" fill={roof} opacity=".85"/>
  <rect x="21" y="43" width="20" height="20" rx="5" fill="#fff"/><path d="M31 45v16M23 53h16" stroke="#a9d3c0" strokeWidth="3"/>
  <path d="M56 78V60a11 11 0 0 1 22 0v18z" fill="#a98d6c"/><circle cx="73" cy="68" r="1.6" fill="#f3e3c4"/>
  <rect x="19" y="63" width="24" height="6" rx="2" fill="#8d6e4c"/><circle cx="25" cy="62" r="3" fill="#ff8fab"/><circle cx="31" cy="61" r="3" fill="#ffd166"/><circle cx="37" cy="62" r="3" fill="#ff8fab"/>
 </g>;
}
const Tree=({x,y,s=1,fruit='#ff8f9f',c=['#4fae5a','#63c36d','#43a050']}:{x:number;y:number;s?:number;fruit?:string;c?:[string,string,string]})=><g transform={`translate(${x} ${y}) scale(${s})`}><ellipse cx="0" cy="2" rx="24" ry="5" fill="#000" opacity=".08"/><rect x="-5" y="-32" width="10" height="34" rx="3" fill="#9a6b45"/><circle cx="0" cy="-54" r="27" fill={c[0]}/><circle cx="-17" cy="-40" r="19" fill={c[1]}/><circle cx="17" cy="-40" r="19" fill={c[2]}/><circle cx="-7" cy="-62" r="8" fill="#8bdc8f" opacity=".7"/><circle cx="12" cy="-46" r="3.2" fill={fruit}/><circle cx="-14" cy="-36" r="3.2" fill={fruit}/><circle cx="2" cy="-30" r="3.2" fill={fruit}/></g>;
const Pine=({x,y,s=1,c=['#4db477','#3ea06a','#2f8c59']}:{x:number;y:number;s?:number;c?:[string,string,string]})=><g transform={`translate(${x} ${y}) scale(${s})`}><rect x="-4" y="-14" width="8" height="16" fill="#8a5f3c"/><path d="M0-86-24-44h48z" fill={c[0]}/><path d="M0-68-28-24h56z" fill={c[1]}/><path d="M0-46-32-4h64z" fill={c[2]}/></g>;
const Flower=({x,y,c}:{x:number;y:number;c:string})=><g transform={`translate(${x} ${y})`}><path d="M0 0v-12" stroke="#4c9a5a" strokeWidth="2"/><g fill={c}><circle cx="0" cy="-18" r="4"/><circle cx="-5" cy="-14" r="4"/><circle cx="5" cy="-14" r="4"/><circle cx="-3" cy="-9" r="4"/><circle cx="3" cy="-9" r="4"/></g><circle cx="0" cy="-13" r="3" fill="#fff4b0"/></g>;
const Bush=({x,y,s=1,c=['#5fba6c','#4fae5a','#6cc578']}:{x:number;y:number;s?:number;c?:[string,string,string]})=><g transform={`translate(${x} ${y}) scale(${s})`}><circle cx="-12" cy="-8" r="11" fill={c[0]}/><circle cx="2" cy="-12" r="14" fill={c[1]}/><circle cx="15" cy="-7" r="10" fill={c[2]}/></g>;
const Pond=({x,y}:{x:number;y:number})=><g transform={`translate(${x} ${y})`}><ellipse cx="0" cy="0" rx="34" ry="11" fill="#7fc6e8"/><ellipse cx="-6" cy="-2" rx="22" ry="6" fill="#a6dcf3"/><ellipse cx="12" cy="1" rx="6" ry="3" fill="#5fb06a"/><circle cx="14" cy="-1" r="2" fill="#ff9fb4"/></g>;
const Bench=({x,y}:{x:number;y:number})=><g transform={`translate(${x} ${y})`}><rect x="-20" y="-20" width="40" height="5" rx="2" fill="#b98a5c"/><rect x="-22" y="-12" width="44" height="6" rx="2" fill="#c99c6b"/><rect x="-18" y="-6" width="4" height="10" fill="#8d6641"/><rect x="14" y="-6" width="4" height="10" fill="#8d6641"/></g>;
const Bird=({x,y}:{x:number;y:number})=><g transform={`translate(${x} ${y})`}><g className="fx-float"><ellipse cx="0" cy="0" rx="10" ry="8" fill="#6fb2ee"/><circle cx="-7" cy="-5" r="6" fill="#8cc6f5"/><path d="M-13-5-19-3-13-2z" fill="#ffb347"/><circle cx="-8" cy="-6" r="1.3" fill="#2d3748"/><path d="M2-2q8-8 12 0q-6 4-12 0z" fill="#4c97d8"/><path d="M10 2l9 2-9 2z" fill="#4c97d8"/></g></g>;
const Butterfly=({x,y}:{x:number;y:number})=><g transform={`translate(${x} ${y})`}><g className="fx-float2"><ellipse cx="-6" cy="-3" rx="6" ry="8" fill="#ff9ec4" transform="rotate(-25 -6 -3)"/><ellipse cx="6" cy="-3" rx="6" ry="8" fill="#c58cff" transform="rotate(25 6 -3)"/><ellipse cx="-4" cy="6" rx="4" ry="5" fill="#ffc2dc"/><ellipse cx="4" cy="6" rx="4" ry="5" fill="#dcb8ff"/><rect x="-1" y="-6" width="2" height="16" rx="1" fill="#5a4a6a"/></g></g>;
const Bunny=({x,y}:{x:number;y:number})=>{const st="#e6dfd3";return <g transform={`translate(${x} ${y}) scale(.78)`}><ellipse cx="0" cy="1" rx="14" ry="3.2" fill="#000" opacity=".09"/><circle cx="13.5" cy="-9" r="4.2" fill="#fff" stroke={st} strokeWidth=".9"/><ellipse cx="0" cy="-10" rx="11.5" ry="10" fill="#fff" stroke={st} strokeWidth=".9"/><ellipse cx="-6.5" cy="-1.6" rx="5.2" ry="3" fill="#fff" stroke={st} strokeWidth=".9"/><ellipse cx="6.5" cy="-1.6" rx="5.2" ry="3" fill="#fff" stroke={st} strokeWidth=".9"/><g><ellipse cx="-6" cy="-39" rx="3.7" ry="10.5" transform="rotate(-9 -6 -39)" fill="#fff" stroke={st} strokeWidth=".9"/><ellipse cx="-6" cy="-38.5" rx="1.9" ry="7.4" transform="rotate(-9 -6 -38.5)" fill="#ffc9d6"/></g><g><ellipse cx="6" cy="-39" rx="3.7" ry="10.5" transform="rotate(9 6 -39)" fill="#fff" stroke={st} strokeWidth=".9"/><ellipse cx="6" cy="-38.5" rx="1.9" ry="7.4" transform="rotate(9 6 -38.5)" fill="#ffc9d6"/></g><circle cx="0" cy="-24" r="11" fill="#fff" stroke={st} strokeWidth=".9"/><circle cx="-7" cy="-21" r="2.5" fill="#ffc9d6" opacity=".75"/><circle cx="7" cy="-21" r="2.5" fill="#ffc9d6" opacity=".75"/><ellipse cx="-4" cy="-25.5" rx="1.7" ry="2.1" fill="#2d2a32"/><ellipse cx="4" cy="-25.5" rx="1.7" ry="2.1" fill="#2d2a32"/><circle cx="-3.5" cy="-26.3" r=".65" fill="#fff"/><circle cx="4.5" cy="-26.3" r=".65" fill="#fff"/><path d="M-1.4 -22.2h2.8l-1.4 1.7z" fill="#ff8fab"/><path d="M0 -20.5v1.3M0 -19.2q-1.9 1.5-3.2.3M0 -19.2q1.9 1.5 3.2.3" stroke="#8a6a70" strokeWidth=".75" fill="none" strokeLinecap="round"/><ellipse cx="-4.2" cy="-8" rx="2.7" ry="3.6" fill="#fff" stroke={st} strokeWidth=".8"/><ellipse cx="4.2" cy="-8" rx="2.7" ry="3.6" fill="#fff" stroke={st} strokeWidth=".8"/></g>};
const Sun=({x,y}:{x:number;y:number})=><g transform={`translate(${x} ${y})`}><g className="fx-spin" stroke="#ffc83d" strokeWidth="3" strokeLinecap="round">{Array.from({length:10},(_,i)=><line key={i} x1="0" y1="-26" x2="0" y2="-33" transform={`rotate(${i*36})`}/>)}</g><circle r="19" fill="#ffd95a"/><circle cx="-6" cy="-6" r="6" fill="#fff3b0" opacity=".7"/></g>;
const Cloud=({x,y,s=1}:{x:number;y:number;s?:number})=><g transform={`translate(${x} ${y}) scale(${s})`}><g className="fx-drift"><g fill="#fff" opacity=".95"><circle cx="-14" cy="2" r="10"/><circle cx="0" cy="-6" r="14"/><circle cx="16" cy="0" r="11"/><rect x="-24" y="2" width="50" height="10" rx="5"/></g></g></g>;

/* ───────── 풍경 ───────── */
type Tone={canopy:[string,string,string];pine:[string,string,string];bush:[string,string,string]};
const TONES:Record<string,Tone>={
 autumn:{canopy:['#e5803a','#f2a247','#cc6030'],pine:['#c9742f','#b8602a','#a04e22'],bush:['#d9742f','#e8923f','#c8602a']},
 winter:{canopy:['#f3f7fa','#e3ecf3','#d3dfe9'],pine:['#f1f6f8','#d9e6ee','#c4d6e2'],bush:['#e9f0f5','#f6f9fb','#dbe6ee']}};
const PAL:Record<string,{sky:[string,string];h1:string;h2:string;ground:string;path:string}>={
 autumn:{sky:['#fbd9b3','#fff2d9'],h1:'#e8c07e',h2:'#d9a45e',ground:'#c98f4c',path:'#f3dfb4'},
 winter:{sky:['#cfe0ee','#f4f8fb'],h1:'#e7eff5',h2:'#d6e3ec',ground:'#f6fafc',path:'#e0eaf1'},
 spring:{sky:['#cdeefc','#fbf6e4'],h1:'#c3e6aa',h2:'#a4d78f',ground:'#8fcb80',path:'#ecdcb4'},
 forest:{sky:['#c7e6d0','#eef6dc'],h1:'#86c593',h2:'#62ad76',ground:'#4f9b64',path:'#d9cba3'},
 ocean:{sky:['#c4ecf6','#e8f8f2'],h1:'#a9ddd1',h2:'#7fcabd',ground:'#e9dbac',path:'#f6ecc8'}};
export function ForestScene({theme='spring',items=[],type,stage=1,roof='#bf9a8a',showChar=true,plants=[],charNode,children}:{theme?:string;items?:string[];type?:string|null;stage?:number;roof?:string;showChar?:boolean;plants?:GardenPlant[];charNode?:ReactNode;children?:ReactNode}){
 const p=PAL[theme]||PAL.spring;const tone=TONES[theme];const has=(k:string)=>items.includes(k);const g=useId().replace(/:/g,'');
 return <div className={'fx-scene '+(stage>=MAX_STAGE?'fx-max':'')}>
  <svg viewBox="0 0 400 260" role="img" aria-label="마음 숲 풍경" preserveAspectRatio="xMidYMid slice">
   <defs><linearGradient id={'s'+g} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={p.sky[0]}/><stop offset="1" stopColor={p.sky[1]}/></linearGradient></defs>
   <rect width="400" height="260" fill={`url(#s${g})`}/>
   {has('sun')&&<Sun x={348} y={46}/>}{has('cloud')&&<><Cloud x={78} y={46}/><Cloud x={205} y={30} s={.75}/></>}
   <path d="M0 178Q70 118 150 160T300 148T400 160V260H0z" fill={p.h1}/>
   {has('house')&&<HouseSvg roof="#c7a0d8" x={298} y={126} s={.42}/>}
   <path d="M0 204Q100 160 200 196T400 186V260H0z" fill={p.h2}/>
   <path d="M0 218Q200 192 400 218V260H0z" fill={p.ground}/>
   {theme==='autumn'&&<g aria-hidden>{[[48,86,0],[150,60,.7],[262,96,1.4],[330,70,.3],[100,130,1],[300,140,1.9],[210,120,2.2]].map(([x,y,d],i)=><path key={i} className="fx-fall" style={{animationDelay:`${d}s`}} d={`M${x} ${y}c3-5 9-4 10 1-3 5-8 5-10-1z`} fill={i%2?'#d9622b':'#f0a03a'}/>)}</g>}
   {theme==='winter'&&<g aria-hidden><ellipse cx="200" cy="262" rx="260" ry="30" fill="#fff" opacity=".8"/>{[[30,40],[80,100],[140,30],[200,80],[250,40],[300,110],[350,60],[380,130],[110,150],[270,150],[60,170],[330,175]].map(([x,y],i)=><circle key={i} className="fx-fall" style={{animationDelay:`${(i%6)*.45}s`}} cx={x} cy={y} r={i%3?1.8:2.8} fill="#fff"/>)}</g>}
   <ellipse cx="185" cy="240" rx="150" ry="13" fill={p.path} opacity=".9"/>
   <ellipse cx="290" cy="243" rx="31" ry="8.5" fill="#a8744a"/><ellipse cx="290" cy="241" rx="26" ry="6" fill="#8d5f3a"/>
   {plants.slice(0,1).map(pl=>{const sd=SEED_BY_ID[pl.seed_type];return sd?<PlantSvg key={pl.seed_type} id={pl.seed_type} stage={stageOfPlant(pl.growth,sd.need)} size={66} x={257} y={186} soil={false}/>:null})}
   <Pine x={372} y={222} s={.9} c={tone?.pine}/><Bush x={112} y={232} c={tone?.bush}/>
   {has('tree')&&<><Tree x={40} y={226} c={tone?.canopy} fruit={theme==='winter'?'#e25b5b':undefined}/><Tree x={92} y={232} s={.62} fruit={theme==='winter'?'#e25b5b':'#ffd166'} c={tone?.canopy}/></>}
   {has('pond')&&<Pond x={356} y={248}/>}{has('bench')&&<Bench x={86} y={232}/>}
   <ellipse cx="172" cy="230" rx="62" ry="7" fill="#000" opacity=".08"/>
   <HouseSvg roof={roof} x={118} y={142} s={1.12}/>
   {has('flower')&&['#ff8fab','#ffd166','#9b8cff','#ff9f6b','#7ad0ff','#ff8fab'].map((c,i)=><Flower key={i} x={128+i*17} y={250-(i%2)*4} c={c}/>)}
   {has('rabbit')&&<Bunny x={64} y={255}/>}{has('butterfly')&&<Butterfly x={108} y={112}/>}{has('bird')&&<Bird x={255} y={74}/>}
  </svg>
  {showChar&&type&&(charNode??<img className="fx-char" src={charImg(type,stage)} alt={charName(type)}/>)}
  {children}
 </div>;
}

/* 친구 마을 카드용 작은 집 + 캐릭터 */
export function MiniHouse({id,roofIndex,type,stage=1}:{id:string;roofIndex?:number|null;type?:string|null;stage?:number}){
 return <div className="fx-mini"><svg viewBox="0 0 110 90"><HouseSvg roof={roofOf(roofIndex,id)} x={4} y={6} s={.92}/></svg>{type?<img src={charImg(type,stage)} alt=""/>:<span className="fx-egg">🥚</span>}</div>;
}


/* ───────── 응원 방명록 ───────── */
export type Cheer={id:string;message:string;created_at:string;from_name?:string;to_name?:string;to_student_id?:string};
export const CHEER_PRESETS=['오늘도 힘내요! 🌟','네 숲이 참 예뻐요 🌳','같은 반이라 좋아요 😊','천천히 해도 괜찮아요 🍀','고마워요 💗','웃는 모습이 좋아요 ☀️'];
const when=(d:string)=>new Intl.DateTimeFormat('ko-KR',{month:'numeric',day:'numeric',hour:'numeric',minute:'2-digit',timeZone:'Asia/Seoul'}).format(new Date(d));
export function Guestbook({items,onDelete,showTo=false,empty='아직 남겨진 응원이 없어요.'}:{items:Cheer[];onDelete?:(id:string)=>void;showTo?:boolean;empty?:string}){
 const PER=10;const [pg,setPg]=useState(1);const pages=Math.max(1,Math.ceil(items.length/PER));const cur=Math.min(pg,pages);
 return <div className="fx-guest">{items.slice((cur-1)*PER,cur*PER).map(c=><article key={c.id} className="fx-note-card"><div className="fx-note-head"><strong>💌 {c.from_name||'친구'}{showTo&&<span className="muted"> → {c.to_name}</span>}</strong><time>{when(c.created_at)}</time></div><p>{c.message}</p>{onDelete&&<button type="button" className="fx-del" onClick={()=>onDelete(c.id)}>지우기</button>}</article>)}{!items.length&&<p className="muted">{empty}</p>}{items.length>PER&&<div className="pagination"><button type="button" className="btn secondary" disabled={cur<=1} onClick={()=>setPg(cur-1)}>이전</button><span>{cur} / {pages} 페이지 · 전체 {items.length}개</span><button type="button" className="btn secondary" disabled={cur>=pages} onClick={()=>setPg(cur+1)}>다음</button></div>}</div>;
}
export function CheerForm({toId,name,onSend}:{toId:string;name:string;onSend:(toId:string,message:string)=>Promise<string|null>}){
 const [pick,setPick]=useState('');const [text,setText]=useState('');const [busy,setBusy]=useState(false);const [res,setRes]=useState<{ok:boolean;msg:string}|null>(null);
 const message=(text.trim()||pick).slice(0,60);
 async function send(){if(!message||busy)return;setBusy(true);const err=await onSend(toId,message);setBusy(false);if(err)setRes({ok:false,msg:err});else{setRes({ok:true,msg:`${name}의 방명록에 응원을 남겼어요 🌟`});setPick('');setText('')}}
 return <div className="fx-cheerform"><h3>💗 {name}에게 응원 남기기</h3><p className="muted">고른 응원은 {name}의 방명록에 내 이름과 함께 남고, 선생님도 볼 수 있어요.</p>
  <div className="chips" style={{justifyContent:'center'}}>{CHEER_PRESETS.map(m=><button type="button" key={m} className={'chip '+(pick===m&&!text.trim()?'selected':'')} onClick={()=>{setPick(m);setText('')}}>{m}</button>)}</div>
  <label className="field"><span>직접 쓰고 싶다면 (선택, 60자까지)</span><input value={text} maxLength={60} onChange={e=>setText(e.target.value)} placeholder="따뜻한 말을 남겨 보세요"/></label>
  <button type="button" className="fx-cheer" disabled={!message||busy} onClick={send}>{busy?'보내는 중…':'응원 남기기'}</button>
  {res&&<p className={res.ok?'success':'error'} style={{marginTop:10}}>{res.msg}</p>}</div>;
}

/* ───────── 친구 숲 산책(목록) ───────── */
export function VillageWalk({villages,onVisit,teacher=false}:{villages:Villager[];onVisit:(v:Villager)=>void;teacher?:boolean}){
 return <div className="fx-walk">
  <div className="fx-eyebrow">OUR FOREST · 함께 사는 숲</div>
  <h2 className="fx-h">{teacher?'우리 반 마음 숲 마을':'친구의 숲에 살짝 들러 볼까요?'}</h2>
  <p className="fx-sub">{teacher?'교사는 모든 학생의 마음 숲과 오늘의 기록을 볼 수 있어요.':'마음 날씨는 친구가 보여 주기로 한 오늘의 것만 볼 수 있어요.'}</p>
  <div className="fx-banner"><span>🌱</span>날씨가 달라도, 말이 없어도 우리는 같은 숲의 친구예요.</div>
  <div className="fx-cards">{villages.map(v=><button type="button" key={v.id} className="fx-card" onClick={()=>onVisit(v)}>
   <span className="fx-leaf">🌿</span><MiniHouse id={v.id} roofIndex={v.roof_index} type={v.character_type} stage={stageOf(v.record_count||0)}/>
   <strong>{v.display_name}{v.me&&<em className="fx-me">나</em>}</strong><span className="fx-small">{v.village_name||'작은 숲'}에 놀러 와요</span>{teacher&&<span className={'fx-pub '+(v.village_public?'on':'')}>{v.village_public?'친구에게 공개 중':'비공개'}</span>}{v.me&&!v.village_public&&<span className="fx-pub">나만 보여요</span>}<span className="fx-go">방문하기 ↗</span></button>)}
   {!villages.length&&<p className="muted">{teacher?'아직 학생이 없어요.':'아직 숲을 공개한 친구가 없어요.'}</p>}</div>
 </div>;
}

/* ───────── 친구 집 방문 화면 ───────── */
export function RoomPeek({studentId,name}:{studentId:string;name:string}){
 const [open,setOpen]=useState(false);const [room,setRoom]=useState<{layout:any[];wall:string;floor:string;pattern?:string}|null>(null);const [err,setErr]=useState('');
 async function toggle(){const n=!open;setOpen(n);if(n&&!room){const r=await fetch('/api/house/view?studentId='+studentId);if(r.ok)setRoom(await r.json());else setErr('방을 볼 수 없어요.')}}
 return <section className="fx-visitcard" style={{marginTop:14}}><button type="button" className="btn secondary" onClick={toggle}>{open?'🏠 방 접기':`🏠 ${name}의 방 구경하기`}</button>{open&&(room?<div style={{marginTop:12}}><HouseView layout={room.layout} wall={room.wall} floor={room.floor} pattern={room.pattern}/>{!room.layout.length&&<p className="muted">아직 꾸미지 않은 빈 방이에요.</p>}</div>:<p className="muted">{err||'방을 불러오는 중…'}</p>)}</section>;
}
export function VisitView({v,onBack,teacher=false,onResetCharacter,onSendCheer,cheers=[],onDeleteCheer,visitor}:{v:Villager;onBack:()=>void;teacher?:boolean;onResetCharacter?:(id:string)=>void;onSendCheer?:(toId:string,message:string)=>Promise<string|null>;cheers?:Cheer[];onDeleteCheer?:(id:string)=>void;visitor?:{type:string;stage:number}|null}){
 const count=v.record_count||0;const stage=stageOf(count);
 const e=teacher?v.today_entry:v.shared_today;const w=e?WEATHER[e.weather]:null;
 return <div className="fx-visit">
  <button type="button" className="fx-back" onClick={onBack}>← {teacher?'우리 반 마을로':'친구 마을로'}</button>
  <div className="fx-eyebrow">A SMALL VISIT · 다정한 방문</div>
  <h2 className="fx-h">{v.display_name}의 작은 숲</h2>
  <p className="fx-sub">{teacher?'학생의 마음 숲과 오늘의 기록이에요. 평가가 아닌 대화를 위한 참고로 봐 주세요.':'잠깐 머물며 친구에게 마음속으로 작은 응원을 보내요.'}</p>
  <section className="fx-visitcard">
   <ForestScene theme={v.village_theme||'spring'} items={v.village_items||[]} type={v.character_type} stage={stage} roof={roofOf(v.roof_index,v.id)} plants={v.plants||[]}>
     {visitor&&!teacher&&!v.me&&<div className="fx-visitor"><span className="fx-hello">👋 안녕!</span><img src={charImg(visitor.type,visitor.stage)} alt="놀러 온 나"/><em>나</em></div>}
    </ForestScene>
   {v.village_name&&<div className="fx-vname">{v.village_name}</div>}
   {v.character_type?<div className="fx-badge">{charName(v.character_type)} · Lv.{stage}{teacher&&` · 마음 기록 ${count}회`}</div>:<div className="fx-badge">아직 함께할 친구를 고르지 않았어요</div>}
   <h3 className="fx-today">{v.display_name}의 오늘</h3>
   {w?<div className="fx-weather"><div className="fx-wemoji">{w.emoji}</div><strong>{w.name}</strong><p className="muted">{w.desc}</p>
     {teacher&&!!(e as any)?.emotions?.length&&<p className="muted">{(e as any).emotions.join(' · ')}</p>}
     {e?.note&&<p className="fx-note">“{e.note}”</p>}{teacher&&(e as any)?.self_message&&<p className="muted">나에게: {(e as any).self_message}</p>}</div>
    :<div className="fx-weather"><div className="fx-wemoji">🌿</div><strong>오늘도 나만의 속도로</strong><p className="muted">{teacher?'오늘은 아직 마음 기록이 없어요.':'공개한 날씨가 없어요. 이야기하고 싶은 만큼만 나눠요.'}</p></div>}
   {!teacher&&<p className="fx-foot">마음글과 지난 날씨는 이곳에 보이지 않아요.</p>}
  </section>
  {(teacher||v.village_public||v.me)&&<RoomPeek studentId={v.id} name={v.display_name}/>}
  {!teacher&&!v.me&&onSendCheer&&<section className="fx-visitcard" style={{marginTop:14}}><CheerForm toId={v.id} name={v.display_name} onSend={onSendCheer}/></section>}
  {teacher&&<section className="fx-visitcard" style={{marginTop:14,textAlign:'left'}}><h3 style={{margin:'0 0 10px'}}>💌 {v.display_name}의 응원 방명록</h3><Guestbook items={cheers.filter(c=>c.to_student_id===v.id)} onDelete={onDeleteCheer} empty="아직 받은 응원이 없어요."/></section>}
  {teacher&&<p className="fx-foot">{v.village_public?'이 학생은 마음 숲을 같은 반 친구에게 공개하고 있어요.':'이 학생은 마음 숲을 비공개로 두었어요. 교사만 볼 수 있어요.'}</p>}{teacher&&v.character_type&&onResetCharacter&&<button type="button" className="btn secondary" onClick={()=>onResetCharacter(v.id)}>캐릭터 다시 고르게 하기</button>}
  <p className="fx-foot">마음 글과 관계 응답은 본인과 담임만 · 날씨는 선택 공개</p>
 </div>;
}

/* ───────── 캐릭터 선택(처음 1회) ───────── */
export function CharacterPicker({onPick}:{onPick:(type:string)=>Promise<void>|void}){
 const [sel,setSel]=useState('');const [busy,setBusy]=useState(false);
 return <section className="panel fx-picker"><div className="fx-eyebrow">FIRST FRIEND · 첫 번째 친구</div><h2 className="fx-h">마음 숲에서 함께할 친구를 골라요</h2>
  <p className="fx-sub">마음을 꾸준히 기록하면 친구가 한 단계씩 자라요. (Lv.1~3은 30번, Lv.4~6은 40번, Lv.7~8은 50번씩, 하루 {DAILY_RECORD_LIMIT}번까지 인정돼요.) 처음 고른 친구와 계속 함께하니 천천히 골라 보세요.</p>
  <div className="fx-pick-grid">{CHARACTER_TYPES.map(c=><button type="button" key={c.id} className={'fx-pick '+(sel===c.id?'on':'')} onClick={()=>setSel(c.id)}><img src={charImg(c.id,1)} alt={c.name}/><strong>{c.name}</strong><small>{c.desc}</small></button>)}</div>
  <button type="button" className="btn" disabled={!sel||busy} onClick={async()=>{setBusy(true);try{await onPick(sel)}finally{setBusy(false)}}}>{sel?`${CHARACTER_TYPES.find(c=>c.id===sel)?.name}와(과) 함께할래요`:'친구를 골라 주세요'}</button></section>;
}

/* ───────── 진화 현황 ───────── */
export function EvolutionPanel({type,count}:{type:string;count:number}){
 const stage=stageOf(count);const left=untilNext(count);
 return <div className="fx-evo"><div className="row" style={{borderBottom:0,padding:'0 0 8px'}}><strong>{charName(type)} · Lv.{stage}{stage>=MAX_STAGE&&' (최고 단계)'}</strong><span className="muted">인정된 마음 기록 {count}회</span></div>
  <div className="fx-bar"><div style={{width:`${levelProgress(count)*100}%`}}/></div>
  <p className="muted">{left===null?'모든 단계로 자랐어요! 대단해요 🎉':`다음 진화까지 마음 기록 ${left}번 남았어요.`}</p>
  <div className="fx-stages">{Array.from({length:MAX_STAGE},(_,i)=>i+1).map(n=><div key={n} className={'fx-stage '+(n<=stage?'on':'')+(n===stage?' now':'')}><img src={charImg(type,n)} alt={`Lv.${n}`}/><small>Lv.{n}</small></div>)}</div></div>;
}
