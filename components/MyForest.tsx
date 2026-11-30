'use client';
import {useEffect,useState} from 'react';
import {CharacterPicker,EvolutionPanel,ForestScene,Guestbook,ITEM_LABELS,roofOf,type Cheer} from '@/components/Forest';
import HouseEditor,{type RoomData} from '@/components/House';
import {THEMES} from '@/lib/themes';
import ForestPlay,{type Cue} from '@/components/ForestPlay';
import {CollectionPanel,GardenPanel,useGarden} from '@/components/Garden';
import {stageOf} from '@/lib/characters';

type Sub='forest'|'house'|'collection'|'decor'|'guest';
export default function MyForest(p:{character:string|null;recordCount:number;myId:string;roofIndex:number|null;unlockedThemes:string[];buyTheme:(id:string)=>Promise<string|null>;villageName:string;setVillageName:(v:string)=>void;villageTheme:string;setVillageTheme:(v:string)=>void;villageItems:string[];setVillageItems:(f:(v:string[])=>string[])=>void;villagePublic:boolean;setVillagePublic:(v:boolean)=>void;cheers:Cheer[];deleteCheer:(id:string)=>void;saveVillage:()=>void;message:string;pickCharacter:(t:string)=>Promise<void>;todayWeather?:string|null;refreshKey:number}){
 const [sub,setSub]=useState<Sub>('forest');const g=useGarden();const [cue,setCue]=useState<Cue|null>(null);const [room,setRoom]=useState<RoomData|null>(null);const [themeMsg,setThemeMsg]=useState('');
 useEffect(()=>{g.load()},[p.refreshKey]);
 useEffect(()=>{if(sub==='house'&&!room)fetch('/api/house').then(r=>r.ok?r.json():null).then(d=>d&&setRoom(d))},[sub,room]);
 async function saveRoom(d:RoomData){const r=await fetch('/api/house',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({layout:d.layout,wall:d.wall,floor:d.floor,pattern:d.pattern||'plank'})});if(r.ok){setRoom(d);g.load();return null}const j=await r.json().catch(()=>({}));return (j.error as string)||'집을 저장하지 못했어요.'}
 async function tryTheme(id:string){const t=THEMES.find(x=>x.id===id)!;const own=t.price===0||p.unlockedThemes.includes(id);if(own){p.setVillageTheme(id);setThemeMsg('');return}if((g.st?.points??0)<t.price){setThemeMsg(`포인트가 부족해요. ${t.name}은(는) ${t.price}점이에요.`);return}if(!confirm(`${t.emoji} ${t.name}을(를) ${t.price}점에 살까요?`))return;const e=await p.buyTheme(id);if(e)setThemeMsg(e);else{setThemeMsg(`${t.name}을(를) 샀어요! 🎉`);p.setVillageTheme(id);g.load()}} // 마음을 기록하면 포인트가 바로 보이도록
 const say=(emote:string,text:string,toPlot=true)=>setCue({k:Date.now(),emote,text,toPlot});
 // 돌보기·수확이 성공하면 캐릭터가 밭으로 가서 반응해요
 const g2={...g,
  care:async(k:Parameters<typeof g.care>[0])=>{const ok=await g.care(k);if(ok)say('excited','쑥쑥 자라라!');return ok},
  harvest:async()=>{const ok=await g.harvest();if(ok)say('love','열매다! 고마워요!');return ok},
  plant:async(id:string)=>{const ok=await g.plant(id);if(ok)say('happy','잘 자라 줘!');return ok}};
 const goPanel=()=>{if(!g.plant0)g.setPicker(true);document.getElementById('gd-panel')?.scrollIntoView({behavior:'smooth',block:'center'})};
 if(!p.character)return <div><CharacterPicker onPick={p.pickCharacter}/>{p.message&&<p className="error">{p.message}</p>}</div>;
 const stage=stageOf(p.recordCount);const plants=(g.st?.plants||[]).map(x=>({seed_type:x.seed_type,growth:x.growth}));
 const tabs:[Sub,string][]=[['forest','🌳 내 숲'],['house','🏠 집 꾸미기'],['collection','🍓 열매 컬렉션'],['decor','🎨 꾸미기·공개'],['guest',`💌 방명록 (${p.cheers.length})`]];
 return <div className="mf">
  <div className="chips mf-tabs" role="tablist">{tabs.map(([id,n])=><button type="button" role="tab" aria-selected={sub===id} key={id} className={'chip '+(sub===id?'selected':'')} onClick={()=>setSub(id)}>{n}</button>)}</div>
  {sub==='forest'&&<>
   <section className="panel village-panel">
    <div className="row" style={{borderBottom:0,padding:0,alignItems:'center'}}><div><h2 style={{margin:0}}>🌳 나의 마음 숲</h2><p className="muted" style={{margin:'4px 0 0'}}>{p.villageName}</p></div><div className="gd-points">🌟 {g.st?.points??'…'}점</div></div>
    <div style={{marginTop:12}}><ForestPlay theme={p.villageTheme} items={p.villageItems} type={p.character} stage={stage} roof={roofOf(p.roofIndex,p.myId)} plants={plants} todayWeather={p.todayWeather} cue={cue} onPlot={goPanel} onHouse={()=>setSub('house')}/></div>
   </section>
   <div id="gd-panel"><GardenPanel g={g2 as typeof g}/></div>
   <section className="panel"><EvolutionPanel type={p.character} count={p.recordCount}/></section>
  </>}
  {sub==='house'&&<section className="panel"><h2 style={{marginTop:0}}>🏠 우리 집 안 꾸미기</h2><p className="muted" style={{margin:'0 0 10px'}}>10×10 칸 방에 가구를 놓아요. 가구 1개를 새로 놓을 때마다 🌟10점이 쓰여요(치워도 돌려받지 않아요). 가구를 고른 뒤 바닥 칸을 누르거나 화살표로 옮기고, 회전 버튼으로 돌려요. 다 꾸미면 꼭 저장해 주세요!</p>{room?<HouseEditor key="room" initial={room} onSave={saveRoom} points={g.st?.points??room.points??0}/>:<p className="muted">방을 불러오는 중…</p>}</section>}
  {sub==='collection'&&<CollectionPanel g={g}/>}
  {sub==='decor'&&<section className="panel village-panel">
   <h2 style={{marginTop:0}}>🎨 숲 꾸미기와 공개</h2>
   <ForestScene theme={p.villageTheme} items={p.villageItems} type={p.character} stage={stage} roof={roofOf(p.roofIndex,p.myId)} plants={plants}/>
   <label className="field" style={{marginTop:12}}><span>마을 이름</span><input value={p.villageName} maxLength={20} onChange={e=>p.setVillageName(e.target.value)}/></label>
   <h3>숲의 분위기 <span className="muted" style={{fontWeight:400}}>· 🌟 {g.st?.points??0}점</span></h3><div className="chips">{THEMES.map(t=>{const own=t.price===0||p.unlockedThemes.includes(t.id);return <button key={t.id} type="button" className={'chip '+(p.villageTheme===t.id?'selected':'')} onClick={()=>tryTheme(t.id)}>{own?`${t.emoji} ${t.name}`:`🔒 ${t.emoji} ${t.name} · ${t.price}점`}</button>})}</div>{themeMsg&&<p className={themeMsg.includes('샀어요')?'success':'error'}>{themeMsg}</p>}
   <h3>숲에 놓을 친구와 공간</h3><div className="chips">{ITEM_LABELS.map(([id,n])=><button key={id} type="button" className={'chip '+(p.villageItems.includes(id)?'selected':'')} onClick={()=>p.setVillageItems(v=>v.includes(id)?v.filter(x=>x!==id):v.length<10?[...v,id]:v)}>{n}</button>)}</div>
   <label className="field" style={{marginTop:16}}><input type="checkbox" checked={p.villagePublic} onChange={e=>p.setVillagePublic(e.target.checked)} style={{width:'auto',marginRight:8}}/>내 마음 숲(집, 캐릭터, 자라는 씨앗)을 같은 반 친구들에게 공개하기</label>
   <p className="muted">공개하면 친구가 내 숲을 방문해 응원을 남길 수 있어요. 마음 기록은 오늘 '공개'를 고른 날씨와 한마디만 보이고, 선생님은 언제나 볼 수 있어요. 언제든 비공개로 바꿀 수 있어요.</p>
   <button type="button" className="btn" onClick={p.saveVillage}>마음 숲 저장하기</button>{p.message&&<p className="success">{p.message}</p>}
  </section>}
  {sub==='guest'&&<section className="panel"><h2 style={{marginTop:0}}>💌 친구들의 응원 방명록 ({p.cheers.length})</h2><p className="muted">친구가 남긴 응원이에요. 마음에 걸리는 글은 지울 수 있고, 선생님께 말씀드려도 좋아요.</p><Guestbook items={p.cheers} onDelete={p.deleteCheer}/></section>}
 </div>;
}
