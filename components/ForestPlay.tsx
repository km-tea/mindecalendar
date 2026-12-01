'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import {ForestScene,WEATHER,type GardenPlant} from '@/components/Forest';
import {charImg,charName} from '@/lib/characters';

type Pt={x:number;y:number}; // 숲 화면 기준 % (x: 왼→오, y: 위→아래). y는 캐릭터의 '발' 위치
const W=400,H=260; // ForestScene의 SVG 좌표
export type Emote={id:string;emoji:string;label:string;anim:string;pt:string;group:'feel'|'play'};
// 마음 기록에서 쓰는 감정 말 12가지(feel) + 기분 놀이(play)
export const EMOTES:Emote[]=[
 {id:'happy',emoji:'😊',label:'기뻐요',anim:'jump',pt:'✨',group:'feel'},{id:'calm',emoji:'😌',label:'편안해요',anim:'sway',pt:'🍃',group:'feel'},
 {id:'flutter',emoji:'🥰',label:'설레요',anim:'pulse',pt:'💗',group:'feel'},{id:'thanks',emoji:'🙏',label:'고마워요',anim:'bow',pt:'🌸',group:'feel'},
 {id:'proud',emoji:'😎',label:'뿌듯해요',anim:'puff',pt:'⭐',group:'feel'},{id:'lonely',emoji:'🥺',label:'외로워요',anim:'droop',pt:'🍂',group:'feel'},
 {id:'hurt',emoji:'😞',label:'서운해요',anim:'droop',pt:'💧',group:'feel'},{id:'worried',emoji:'😟',label:'걱정돼요',anim:'shiver',pt:'💦',group:'feel'},
 {id:'upset',emoji:'😭',label:'속상해요',anim:'droop',pt:'💧',group:'feel'},{id:'tired',emoji:'🥱',label:'지쳤어요',anim:'slump',pt:'💤',group:'feel'},
 {id:'angry',emoji:'😠',label:'화나요',anim:'shake',pt:'💢',group:'feel'},{id:'stuffy',emoji:'😖',label:'답답해요',anim:'stomp',pt:'💢',group:'feel'},
 {id:'love',emoji:'💗',label:'좋아요',anim:'pulse',pt:'💗',group:'play'},{id:'excited',emoji:'🎉',label:'신나요',anim:'spin',pt:'🎉',group:'play'},
 {id:'sad',emoji:'😢',label:'슬퍼요',anim:'droop',pt:'💧',group:'play'},{id:'sleepy',emoji:'😴',label:'졸려요',anim:'sway',pt:'💤',group:'play'},
 {id:'think',emoji:'🤔',label:'생각 중',anim:'tilt',pt:'💭',group:'play'},{id:'surprised',emoji:'😮',label:'깜짝!',anim:'pop',pt:'❗',group:'play'},
 {id:'shy',emoji:'😳',label:'부끄러워요',anim:'wobble',pt:'💕',group:'play'},{id:'wow',emoji:'🤩',label:'대단해요',anim:'puff',pt:'⭐',group:'play'},
];
const WEATHER_EMOTE:Record<string,string>={sunny:'happy',partly_cloudy:'think',cloudy:'sleepy',rain:'sad',thunder:'angry',unknown:'think'};
const clamp=(n:number,a:number,b:number)=>Math.min(b,Math.max(a,n));
const pick=<T,>(a:readonly T[])=>a[Math.floor(Math.random()*a.length)];

// 눌러 볼 수 있는 곳: box=[x,y,w,h] (SVG 좌표), go=캐릭터가 걸어갈 곳(%)
type Hot={id:string;label:string;box:[number,number,number,number];go:Pt;item?:string;lines:string[];emote:string};
const HOTS:Hot[]=[
 {id:'plot',label:'씨앗 밭',box:[254,188,74,62],go:{x:62,y:94},lines:[],emote:'happy'},
 {id:'house',label:'우리 집',box:[118,140,112,92],go:{x:48,y:90},lines:['포근한 우리 집, 내가 제일 좋아해요 ✨','우리 집이야! 🏠'],emote:'love'},
 {id:'tree',label:'나무',box:[14,138,58,92],go:{x:20,y:92},item:'tree',lines:['나무 그늘이 시원해요 🌳','어떤 열매가 열릴까?','나뭇잎 소리가 좋아요'],emote:'happy'},
 {id:'bench',label:'벤치',box:[66,210,46,28],go:{x:27,y:94},item:'bench',lines:['잠깐 앉아서 쉬어 갈까요? 😌','쉬는 시간도 소중해요'],emote:'sleepy'},
 {id:'pond',label:'연못',box:[322,232,72,26],go:{x:82,y:93},item:'pond',lines:['물에 비친 내 모습이 반짝! ✨','퐁당퐁당, 시원해 보여요 💧'],emote:'surprised'},
 {id:'flower',label:'꽃',box:[124,234,112,20],go:{x:44,y:95},item:'flower',lines:['꽃 향기가 좋아요 🌼','예쁘게 피었네요!'],emote:'love'},
 {id:'rabbit',label:'토끼',box:[44,224,36,34],go:{x:24,y:95},item:'rabbit',lines:['토끼야, 안녕! 🐰','깡충깡충 같이 놀자'],emote:'excited'},
 {id:'butterfly',label:'나비',box:[90,96,36,30],go:{x:27,y:84},item:'butterfly',lines:['나비야, 같이 놀자 🦋','팔랑팔랑 따라가 볼까?'],emote:'surprised'},
 {id:'bird',label:'새',box:[236,54,40,32],go:{x:62,y:82},item:'bird',lines:['짹짹! 새가 인사해요 🐦','노랫소리가 들려요 🎵'],emote:'happy'},
 {id:'sun',label:'해',box:[316,10,66,66],go:{x:84,y:84},item:'sun',lines:['햇살이 따뜻해요 ☀️','오늘도 반짝반짝!'],emote:'happy'},
 {id:'cloud',label:'구름',box:[44,24,68,34],go:{x:16,y:84},item:'cloud',lines:['구름이 둥실둥실 ☁️','무슨 모양일까?'],emote:'think'},
 {id:'cottage',label:'작은 집',box:[298,124,46,42],go:{x:78,y:84},item:'house',lines:['저기 작은 집은 누가 살까? 🏡'],emote:'think'},
];
export type Cue={k:number;emote?:string;text?:string;toPlot?:boolean};

export default function ForestPlay({theme,items,type,stage,roof,plants,todayWeather,cue,onPlot,onHouse}:{theme:string;items:string[];type:string;stage:number;roof:string;plants:GardenPlant[];todayWeather?:string|null;cue?:Cue|null;onPlot?:()=>void;onHouse?:()=>void}){
 const [pos,setPos]=useState<Pt>({x:56,y:90});const posRef=useRef<Pt>({x:56,y:90});
 const [flip,setFlip]=useState(false);const [moving,setMoving]=useState(false);const [dur,setDur]=useState(0);
 const [anim,setAnim]=useState<string|null>(null);const [bubble,setBubble]=useState<{emoji:string;text?:string;k:number}|null>(null);
 const [ripple,setRipple]=useState<(Pt&{k:number})|null>(null);
 const timers=useRef<ReturnType<typeof setTimeout>[]>([]);const box=useRef<HTMLDivElement|null>(null);
 const later=(fn:()=>void,ms:number)=>{timers.current.push(setTimeout(fn,ms))};
 useEffect(()=>()=>{timers.current.forEach(clearTimeout)},[]);

 const [parts,setParts]=useState<{k:number;e:string;i:number}[]>([]);
 const show=useCallback((emoji:string,text?:string,a?:string|null,pt?:string,hold=1500)=>{
  setBubble({emoji,text,k:Date.now()});if(a){setAnim(null);requestAnimationFrame(()=>setAnim(a))}
  if(pt){const k=Date.now();setParts(Array.from({length:6},(_,i)=>({k:k+i,e:pt,i})));later(()=>setParts([]),Math.max(2600,hold+400))}
  later(()=>setBubble(b=>b&&Date.now()-b.k>=Math.max(2500,hold+300)?null:b),Math.max(2700,hold+500));later(()=>setAnim(null),hold);
 },[]);
 const emote=useCallback((id:string,text?:string)=>{const e=EMOTES.find(x=>x.id===id)||EMOTES[0];show(e.emoji,text??e.label,e.anim,e.pt)},[show]);
 const goTo=useCallback((pt:Pt,after?:()=>void,speed=9)=>{
  const to={x:clamp(pt.x,8,92),y:clamp(pt.y,80,96)};const from=posRef.current;
  const dist=Math.hypot((to.x-from.x)*W/100,(to.y-from.y)*H/100);const ms=Math.max(300,Math.round(dist*speed));
  if(Math.abs(to.x-from.x)>1.5)setFlip(to.x<from.x);
  setBubble(null);setMoving(true);setDur(ms);posRef.current=to;setPos(to);
  later(()=>{setMoving(false);after?.()},ms+30);
 },[]);

 // 밭 돌보기·수확 같은 사건에 캐릭터가 반응
 const lastCue=useRef(0);
 useEffect(()=>{if(!cue||cue.k===lastCue.current)return;lastCue.current=cue.k;
  const run=()=>emote(cue.emote||'happy',cue.text);
  if(cue.toPlot)goTo(HOTS[0].go,run);else run()},[cue,emote,goTo]);

 function tapGround(e:React.MouseEvent){
  const r=box.current?.getBoundingClientRect();if(!r)return;
  const x=(e.clientX-r.left)/r.width*100,y=(e.clientY-r.top)/r.height*100;
  if(y<68)return; // 하늘·언덕은 걷지 않아요
  setRipple({x,y:clamp(y,80,96),k:Date.now()});later(()=>setRipple(null),700);goTo({x,y});
 }
 function tapHot(h:Hot,e:React.MouseEvent){e.stopPropagation();
  goTo(h.go,()=>{if(h.id==='plot'){onPlot?.();emote('happy','쑥쑥 자라라!')}else if(h.id==='house'&&onHouse){show('🏠','집 안으로 들어가요!','pop');later(onHouse,900)}else show(EMOTES.find(x=>x.id===h.emote)!.emoji,pick(h.lines),EMOTES.find(x=>x.id===h.emote)!.anim,EMOTES.find(x=>x.id===h.emote)!.pt)})}
 function wander(){const pts:Pt[]=[{x:20+Math.random()*60,y:84+Math.random()*10},{x:15+Math.random()*70,y:84+Math.random()*10},{x:30+Math.random()*50,y:84+Math.random()*10}];
  const step=(i:number)=>{if(i>=pts.length){emote('happy','산책 끝! 기분 좋아요');return}goTo(pts[i],()=>step(i+1))};step(0)}
 function runAround(){const pts:Pt[]=[{x:15+Math.random()*70,y:84+Math.random()*10},{x:15+Math.random()*70,y:84+Math.random()*10},{x:15+Math.random()*70,y:84+Math.random()*10},{x:15+Math.random()*70,y:84+Math.random()*10}];const step=(i:number)=>{if(i>=pts.length){show('😆','헉헉, 신나게 달렸어요!','jump','✨');return}goTo(pts[i],()=>step(i+1),4)};step(0)}
 function dance(){setBubble({emoji:'🎵',text:'신나는 춤!',k:Date.now()});setAnim(null);requestAnimationFrame(()=>setAnim('dance'));later(()=>{setAnim(null);setBubble(null)},3200)}
 const w=todayWeather?WEATHER[todayWeather]:null;

 return <>
  <div ref={box} className="fp-wrap" onClick={tapGround}>
   <ForestScene theme={theme} items={items} type={type} stage={stage} roof={roof} plants={plants} showChar
    charNode={<div className="fp-char" style={{left:`${pos.x}%`,top:`${pos.y}%`,transition:`left ${dur}ms linear, top ${dur}ms linear`}} onClick={e=>{e.stopPropagation();emote(pick(['happy','love','excited'] as const))}}>
     {parts.map(p=><span key={p.k} className="fp-pt" style={{left:`${18+p.i*13}%`,animationDelay:`${p.i*.18}s`}} aria-hidden>{p.e}</span>)}
     {bubble&&<div className="fp-bubble" key={bubble.k} role="status"><span>{bubble.emoji}</span>{bubble.text&&<small>{bubble.text}</small>}</div>}
     <div className="fp-flip" style={{transform:`scaleX(${flip?-1:1})`}}><img className={'fp-img'+(moving?' walk':'')+(anim?' a-'+anim:'')} src={charImg(type,stage)} alt={charName(type)} draggable={false}/></div></div>}>
    {HOTS.filter(h=>!h.item||items.includes(h.item)).map(h=><button type="button" key={h.id} className="fp-hot" aria-label={h.label} style={{left:`${h.box[0]/W*100}%`,top:`${h.box[1]/H*100}%`,width:`${h.box[2]/W*100}%`,height:`${h.box[3]/H*100}%`}} onClick={e=>tapHot(h,e)}/>)}
    {ripple&&<span key={ripple.k} className="fp-ripple" style={{left:`${ripple.x}%`,top:`${ripple.y}%`}}/>}
   </ForestScene>
  </div>
  <p className="muted" style={{margin:'8px 0'}}>숲을 눌러 캐릭터를 걷게 해 보세요. 집·나무·꽃·밭을 누르면 가서 반응해요. 캐릭터를 누르면 인사해요!</p>
  <div className="fp-ctl"><strong>마음 표정</strong><div className="chips">{EMOTES.filter(e=>e.group==='feel').map(e=><button type="button" key={e.id} className="chip" onClick={()=>emote(e.id)}>{e.emoji} {e.label}</button>)}</div></div>
  <div className="fp-ctl"><strong>기분 놀이</strong><div className="chips">{EMOTES.filter(e=>e.group==='play').map(e=><button type="button" key={e.id} className="chip" onClick={()=>emote(e.id)}>{e.emoji} {e.label}</button>)}</div></div>
  <div className="fp-ctl"><strong>동작</strong><div className="chips">
   <button type="button" className="chip" onClick={()=>show('👋','안녕!','wave','✨')}>👋 손 흔들기</button>
   <button type="button" className="chip" onClick={()=>show('🙇','안녕하세요!','bow','🌸')}>🙇 인사하기</button>
   <button type="button" className="chip" onClick={()=>show('👏','짝짝짝!','clap','✨',1800)}>👏 박수치기</button>
   <button type="button" className="chip" onClick={()=>show('😘','사랑해요~','pulse','💗',2200)}>😘 하트 날리기</button>
   <button type="button" className="chip" onClick={()=>show('🤸','짜잔!','flip','⭐',1400)}>🤸 재주넘기</button>
   <button type="button" className="chip" onClick={dance}>💃 춤추기</button>
   <button type="button" className="chip" onClick={()=>show('🪑','앉아서 쉬어요','sit',undefined,3000)}>🪑 앉기</button>
   <button type="button" className="chip" onClick={()=>show('😴','쿨쿨…','nap','💤',4500)}>🛌 낮잠 자기</button>
   <button type="button" className="chip" onClick={wander}>🚶 산책하기</button>
   <button type="button" className="chip" onClick={runAround}>🏃 달리기</button>
   <button type="button" className="chip" onClick={()=>goTo(HOTS[1].go,()=>emote('love','집이 최고예요!'))}>🏠 집으로</button>
   <button type="button" className="chip" onClick={()=>goTo(HOTS[0].go,()=>{onPlot?.();emote('happy','밭에 왔어요!')})}>🌱 밭으로</button>
   {onHouse&&<button type="button" className="chip" onClick={()=>goTo(HOTS[1].go,()=>{show('🏠','집 안으로 들어가요!','pop');later(onHouse,900)})}>🛋️ 집 안 꾸미기</button>}
   {w&&todayWeather&&<button type="button" className="chip" onClick={()=>show(w.emoji,`오늘 내 마음: ${w.name}`,EMOTES.find(x=>x.id===WEATHER_EMOTE[todayWeather])?.anim||'pop')}>{w.emoji} 오늘 내 마음 보여주기</button>}</div></div>
 </>;
}
