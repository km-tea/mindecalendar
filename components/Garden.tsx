'use client';
import {useCallback,useEffect,useState} from 'react';
import {CARE,SEEDS,SEED_BY_ID,STAGE_NAMES,POINTS,GROW_DAYS,stageOfPlant,type CareKind} from '@/lib/garden';
import {FruitSvg} from '@/components/GardenArt';

export type Plant={id:string;slot:number;seed_type:string;growth:number;water_done:boolean;sun_done:boolean;fert_done:boolean};
type Coll={seed_type:string;count:number;first_at:string;last_praise:string};
export type Gift={id:string;amount:number;note:string|null;created_at:string};
export type GardenState={points:number;plots:number;plants:Plant[];collection:Coll[];harvests:number;opened:string[];gifts:Gift[]};
const fmt=(d:string)=>new Intl.DateTimeFormat('ko-KR',{dateStyle:'medium',timeZone:'Asia/Seoul'}).format(new Date(d));
const DONE:Record<CareKind,'water_done'|'sun_done'|'fert_done'>={water:'water_done',sun:'sun_done',fert:'fert_done'};

/* 씨앗 상태 · 행동 (숲 화면과 돌보기 패널이 함께 사용) */
export function useGarden(){
 const [st,setSt]=useState<GardenState|null>(null);
 const [msg,setMsg]=useState<{ok:boolean;t:string}|null>(null);
 const [picker,setPicker]=useState(false);const [fx,setFx]=useState<{emoji:string;k:number}|null>(null);
 const [reward,setReward]=useState<{seed:string;praise:string;isNew:boolean;points:number}|null>(null);const [busy,setBusy]=useState(false);
 const load=useCallback(async()=>{const r=await fetch('/api/garden');if(r.ok)setSt(await r.json())},[]);
 useEffect(()=>{load()},[load]);
 async function post(body:object){setBusy(true);const r=await fetch('/api/garden',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const d=await r.json().catch(()=>({}));setBusy(false);return {ok:r.ok,d}}
 const plant0=st?.plants.find(p=>p.slot===0)||null;
 const seed0=plant0?SEED_BY_ID[plant0.seed_type]:null;
 const stage0=plant0&&seed0?stageOfPlant(plant0.growth,seed0.need):0;
 async function plant(seedId:string){const {ok,d}=await post({action:'plant',slot:0,seed:seedId});setPicker(false);setMsg(ok?{ok:true,t:(d.opened?`✨ 비밀 씨앗이 열렸어요! ${SEED_BY_ID[seedId].name} 씨앗이었어요. `:`${SEED_BY_ID[seedId].name} 씨앗을 심었어요! `)+'매일 조금씩 돌보면 보름쯤 뒤에 열매가 열려요 🌱'}:{ok:false,t:d.error||'심지 못했어요.'});load();return ok}
 async function ack(){await post({action:'ack'});load()}
 async function care(kind:CareKind){if(!plant0)return false;const {ok,d}=await post({action:'care',plantId:plant0.id,kind});if(ok){setFx({emoji:CARE[kind].emoji,k:Date.now()});setTimeout(()=>setFx(null),1500);setMsg({ok:true,t:`${CARE[kind].emoji} ${CARE[kind].label} 완료! 쑥쑥 자라요 (+${CARE[kind].growth})`})}else setMsg({ok:false,t:d.error||'하지 못했어요.'});load();return ok}
 async function harvest(){if(!plant0)return false;const {ok,d}=await post({action:'harvest',plantId:plant0.id});if(ok){setReward({seed:d.seed,praise:d.praise,isNew:d.isNew,points:d.points});setMsg(null)}else setMsg({ok:false,t:d.error||'수확하지 못했어요.'});load();return ok}
 return {st,msg,setMsg,picker,setPicker,fx,reward,setReward,busy,load,plant,care,harvest,ack,plant0,seed0,stage0};
}
export type GardenApi=ReturnType<typeof useGarden>;

/* 돌보기 패널: 포인트 · 성장 · 물/거름/햇빛 · 수확 */
export function GardenPanel({g}:{g:GardenApi}){
 const {st,plant0:cur,seed0:seed,stage0:stage}=g;
 if(!st)return <section className="panel"><p className="muted">씨앗 밭을 불러오는 중…</p></section>;
 return <section className="panel gd-panel">
  <div className="row" style={{borderBottom:0,padding:0,alignItems:'center'}}>
   <div><div className="fx-eyebrow">SEED GARDEN · 씨앗 키우기</div><h2 className="fx-h" style={{margin:0}}>나의 씨앗 밭</h2></div>
   <div className="gd-points" title="마음을 기록하면 받는 포인트">🌟 {st.points}점</div></div>
  {st.gifts.length>0&&<div className="gd-gift" role="status"><span>🎁</span><div><b>선생님이 포인트를 보냈어요!</b>{st.gifts.map(x=><div key={x.id}>🌟 +{x.amount}점{x.note?` · ${x.note}`:''}</div>)}</div><button type="button" className="btn secondary" onClick={g.ack}>확인</button></div>}
  <p className="muted" style={{margin:'6px 0 12px'}}>마음 날씨를 기록하면 포인트를 받아요 (하루 첫 기록 +{POINTS.daily}점, 연속 기록 보너스!). 포인트로 물·거름·햇빛을 주면 씨앗이 자라서 <b>학교 가는 날 {GROW_DAYS}일(약 보름)</b> 동안 꾸준히 돌보면 열매가 열려요. 돌보지 못한 날이 있어도 시들지 않으니 천천히 키워요 🌿</p>
  {cur&&seed?<div className="gd-care">
   <div className="row" style={{borderBottom:0,padding:'0 0 6px'}}><strong>{seed.name} <span className="muted">· {STAGE_NAMES[stage]}</span></strong><span className="muted">성장 {Math.min(cur.growth,seed.need)}/{seed.need}</span></div>
   <div className="fx-bar"><div style={{width:`${Math.min(100,cur.growth/seed.need*100)}%`}}/></div>
   {stage>=4?<button type="button" className="btn gd-harvest" disabled={g.busy} onClick={g.harvest}>🧺 수확하기</button>
    :<div className="gd-btns">{(Object.keys(CARE) as CareKind[]).map(k=>{const c=CARE[k];const done=cur[DONE[k]];const poor=st.points<c.cost;
     return <button type="button" key={k} className="gd-carebtn" disabled={g.busy||done||poor} onClick={()=>g.care(k)}><span className="gd-ce">{c.emoji}</span><b>{c.label}</b><small>{done?'오늘 완료 ✔':poor?'포인트 부족':`${c.cost}점 · 성장 +${c.growth}`}</small></button>})}</div>}
  </div>:<div className="gd-care"><p style={{margin:'0 0 10px'}}>밭이 비어 있어요. 숲의 밭을 누르거나 아래 버튼으로 씨앗을 심어 보세요.</p><button type="button" className="btn" onClick={()=>g.setPicker(true)}>🌱 씨앗 심기</button></div>}
  {g.msg&&<p className={g.msg.ok?'success':'error'} style={{marginTop:10}}>{g.msg.t}</p>}

  {g.picker&&<div className="gd-modal" role="dialog" aria-modal onClick={()=>g.setPicker(false)}><div className="gd-sheet" onClick={e=>e.stopPropagation()}>
   <div className="row" style={{borderBottom:0,padding:0}}><h3 style={{margin:0}}>어떤 씨앗을 심을까요?</h3><span className="pill">🌟 {st.points}점</span></div>
   <p className="muted" style={{margin:0}}>어떤 씨앗인지는 비밀이에요! 처음 심을 때 포인트를 내면 씨앗이 열려요. 한 번 열린 씨앗은 다음부터 무료로 다시 심을 수 있어요.</p>
   <div className="gd-seeds">{SEEDS.map(s=>{const open=st.opened.includes(s.id);const poor=!open&&st.points<s.cost;
    return <button type="button" key={s.id} className={'gd-seed'+(open?'':' sealed')} disabled={g.busy||poor||!!cur} onClick={()=>g.plant(s.id)} aria-label={open?s.name:`비밀 씨앗 ${s.cost}점`}>
     {open?<FruitSvg id={s.id} size={46}/>:<div className="gd-sealed" aria-hidden>❓</div>}
     <strong>{open?s.name:'비밀 씨앗'}</strong><small>{open?'무료로 심기':(s.cost?`${s.cost}점으로 열기`:'무료로 열기')}</small></button>})}</div>
   {cur&&<p className="muted" style={{margin:0}}>지금 키우는 식물을 수확해야 새 씨앗을 심을 수 있어요.</p>}
   <button type="button" className="btn secondary" onClick={()=>g.setPicker(false)}>닫기</button></div></div>}

  {g.reward&&<div className="gd-modal" role="dialog" aria-modal><div className="gd-sheet gd-reward">
   <div className="gd-burst"><FruitSvg id={g.reward.seed} size={120}/></div>
   <h3 style={{margin:'6px 0'}}>{SEED_BY_ID[g.reward.seed].fruit} 수확 성공! 🎉</h3>
   {g.reward.isNew&&<span className="pill" style={{background:'#fff0b8'}}>✨ 새 열매가 컬렉션에 등록됐어요</span>}
   <div className="gd-praise">“{g.reward.praise}”</div>
   <p className="muted">🌟 포인트 +{g.reward.points}</p>
   <button type="button" className="btn" onClick={()=>g.setReward(null)}>고마워요!</button></div></div>}
 </section>;
}

/* 열매 컬렉션 */
export function CollectionPanel({g}:{g:GardenApi}){
 const [detail,setDetail]=useState<string|null>(null);const st=g.st;
 if(!st)return <section className="panel"><p className="muted">불러오는 중…</p></section>;
 const got=new Set(st.collection.map(c=>c.seed_type));
 return <section className="panel">
  <div className="row" style={{borderBottom:0,padding:0}}><h2 style={{margin:0}}>🍓 열매 컬렉션</h2><span className="pill">{got.size}/{SEEDS.length}</span></div>
  <p className="muted" style={{margin:'6px 0 12px'}}>수확한 열매는 여기에 모이고, 열매마다 칭찬의 한 마디가 함께 와요. 열매를 눌러 보세요.</p>
  <div className="gd-coll">{SEEDS.map(s=>{const c=st.collection.find(x=>x.seed_type===s.id);return <button type="button" key={s.id} className={'gd-card'+(c?'':' off')} onClick={()=>c&&setDetail(s.id)} disabled={!c}>
   <FruitSvg id={s.id} size={58} locked={!c}/><strong>{c?s.name:'???'}</strong><small>{c?`수확 ${c.count}번`:`${s.cost?s.cost+'점':'무료'} 씨앗`}</small></button>})}</div>
  {detail&&(()=>{const s=SEED_BY_ID[detail];const c=st.collection.find(x=>x.seed_type===detail)!;return <div className="gd-modal" role="dialog" aria-modal onClick={()=>setDetail(null)}><div className="gd-sheet gd-reward" onClick={e=>e.stopPropagation()}>
   <FruitSvg id={s.id} size={96}/><h3 style={{margin:'6px 0'}}>{s.fruit}</h3><p className="muted">처음 수확한 날 {fmt(c.first_at)} · 수확 {c.count}번</p>
   <div className="gd-praise">“{c.last_praise}”</div><button type="button" className="btn secondary" onClick={()=>setDetail(null)}>닫기</button></div></div>})()}
 </section>;
}
