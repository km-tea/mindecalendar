'use client';
import {useMemo,useState} from 'react';
import {DEFS,DEF_BY_ID,FLOORS,WALLS,PATTERNS,FURNITURE_PRICE,wallHex,floorHex,ROOM,MAX_ITEMS,dimsOf,newUid,settle,worldBoxes,type Box,type Item} from '@/lib/house';

/* ───────── 색·투영 ───────── */
const shade=(hex:string,f:number)=>{const n=parseInt(hex.slice(1,7),16);let r=(n>>16)&255,g=(n>>8)&255,b=n&255;
 if(f>=1){const t=f-1;r+=(255-r)*t;g+=(255-g)*t;b+=(255-b)*t}else{r*=f;g*=f;b*=f}return `rgb(${r|0},${g|0},${b|0})`};
type Proj=(x:number,y:number,z:number)=>[number,number];
const mkProj=(TW:number,TH:number,ZH:number,ox:number,oy:number):Proj=>(x,y,z)=>[ox+(x-y)*TW/2,oy+(x+y)*TH/2-z*ZH];
const pts=(P:Proj,list:[number,number,number][])=>list.map(([x,y,z])=>P(x,y,z).join(',')).join(' ');

// 상자 하나의 보이는 세 면(위·+y면·+x면)
function BoxFaces({b,P,sel}:{b:Box;P:Proj;sel?:boolean}){
 const [x,y,z,w,d,h,c]=b;const st=sel?{stroke:'#e0262d',strokeWidth:1.8,strokeLinejoin:'round' as const}:{stroke:shade(c,.68),strokeWidth:.35,strokeLinejoin:'round' as const};
 return <g>
  <polygon points={pts(P,[[x,y+d,z],[x+w,y+d,z],[x+w,y+d,z+h],[x,y+d,z+h]])} fill={shade(c,.93)} {...st}/>
  <polygon points={pts(P,[[x+w,y,z],[x+w,y+d,z],[x+w,y+d,z+h],[x+w,y,z+h]])} fill={shade(c,.74)} {...st}/>
  <polygon points={pts(P,[[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]])} fill={shade(c,1.12)} {...st}/>
 </g>;
}
// 그리는 순서: 뒤(방 안쪽)·아래에 있는 상자부터
type Ent={b:Box;uid:string};
function order(ents:Ent[]):Ent[]{
 const n=ents.length,E=1e-6,adj:number[][]=Array.from({length:n},()=>[]),indeg=new Array(n).fill(0);
 const cs=ents.map(e=>e.b[0]+e.b[3]/2+e.b[1]+e.b[4]/2+e.b[2]+e.b[5]/2);
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
  const [ax,ay,az,aw,ad,ah]=ents[i].b,[bx,by,bz,bw,bd,bh]=ents[j].b;
  const ab=ax+aw<=bx+E||ay+ad<=by+E||az+ah<=bz+E,ba=bx+bw<=ax+E||by+bd<=ay+E||bz+bh<=az+E;
  let first=-1;
  if(ab&&!ba)first=0;else if(ba&&!ab)first=1;else first=cs[i]<=cs[j]?0:1;
  if(first===0){adj[i].push(j);indeg[j]++}else{adj[j].push(i);indeg[i]++}
 }
 const out:Ent[]=[],used=new Array(n).fill(false);
 for(let k=0;k<n;k++){let pick=-1;for(let i=0;i<n;i++)if(!used[i]&&indeg[i]===0&&(pick<0||cs[i]<cs[pick]))pick=i;
  if(pick<0){for(let i=0;i<n;i++)if(!used[i]&&(pick<0||cs[i]<cs[pick]))pick=i}
  used[pick]=true;out.push(ents[pick]);for(const j of adj[pick])indeg[j]--}
 return out;
}

/* ───────── 입체 방 ───────── */
export function IsoRoom({items,wall,floor,pattern='plank',selected,onSelect,onTile}:{items:Item[];wall:string;floor:string;pattern?:string;selected?:string|null;onSelect?:(uid:string|null)=>void;onTile?:(x:number,y:number)=>void}){
 const P=useMemo(()=>mkProj(40,20,22,210,235),[]);
 const wallC=wallHex(wall),floorC=floorHex(floor);
 const fillFor=(x:number,y:number)=>pattern==='checker'?shade(floorC,(x+y)%2?1.14:.8):pattern==='plank'?shade(floorC,y%2?1.07:.94):shade(floorC,1);
 const strokeC=pattern==='tile'?'#ffffffd9':pattern==='plank'?shade(floorC,.8):pattern==='checker'?shade(floorC,.9):'none';const strokeW=pattern==='tile'?1.5:pattern==='plank'?.6:.3;
 const wallEnts=useMemo(()=>order(items.filter(i=>DEF_BY_ID[i.t]?.wall).flatMap(i=>worldBoxes(i).map(b=>({b,uid:i.uid})))),[items]);
 const floorEnts=useMemo(()=>order(items.filter(i=>DEF_BY_ID[i.t]&&!DEF_BY_ID[i.t].wall).flatMap(i=>worldBoxes(i).map(b=>({b,uid:i.uid})))),[items]);
 const selItem=items.find(i=>i.uid===selected);
 const click=(uid:string)=>(e:React.MouseEvent)=>{e.stopPropagation();onSelect?.(uid)};
 const slab=(a:[number,number,number],b:[number,number,number],c:string)=>{const [x1,y1]=P(...a),[x2,y2]=P(...b);return <polygon points={`${x1},${y1} ${x2},${y2} ${x2},${y2+13} ${x1},${y1+13}`} fill={c}/>};
 return <svg viewBox="0 0 420 456" className="hs-iso" role="img" aria-label="집 안 모습" onClick={()=>onSelect?.(null)}>
  {slab([0,10,0],[10,10,0],'#7a5236')}{slab([10,10,0],[10,0,0],'#8e6246')}
  {Array.from({length:ROOM*ROOM},(_,i)=>{const x=i%ROOM,y=Math.floor(i/ROOM);return <polygon key={i} points={pts(P,[[x,y,0],[x+1,y,0],[x+1,y+1,0],[x,y+1,0]])} fill={fillFor(x,y)} stroke={strokeC} strokeWidth={strokeW} onClick={e=>{e.stopPropagation();onTile?.(x,y)}} style={{cursor:onTile?'pointer':'default'}}/>})}
  <polygon points={pts(P,[[0,0,0],[10,0,0],[10,0,10],[0,0,10]])} fill={shade(wallC,1)}/>
  <polygon points={pts(P,[[0,0,0],[0,10,0],[0,10,10],[0,0,10]])} fill={shade(wallC,.9)}/>
  <polygon points={pts(P,[[0,0,0],[10,0,0],[10,0,.5],[0,0,.5]])} fill="#f6ecd2"/><polygon points={pts(P,[[0,0,0],[0,10,0],[0,10,.5],[0,0,.5]])} fill="#e9dcbc"/>
  {[[[0,0,10],[10,0,10]],[[0,0,10],[0,10,10]]].map(([a,b],i)=>{const [x1,y1]=P(...(a as [number,number,number])),[x2,y2]=P(...(b as [number,number,number]));return <polygon key={i} points={`${x1},${y1} ${x2},${y2} ${x2},${y2-6} ${x1},${y1-6}`} fill="#fbf1d5"/>})}
  {selItem&&!DEF_BY_ID[selItem.t].wall&&(()=>{const {w,d}=dimsOf(selItem.t,selItem.r);return <polygon points={pts(P,[[selItem.x,selItem.y,0],[selItem.x+w,selItem.y,0],[selItem.x+w,selItem.y+d,0],[selItem.x,selItem.y+d,0]])} fill="#ffffff55" stroke="#e0262d" strokeWidth="1.6" strokeDasharray="4 3"/>})()}
  {wallEnts.map((e,i)=><g key={'w'+i} onClick={click(e.uid)} style={{cursor:onSelect?'pointer':'default'}}><BoxFaces b={e.b} P={P} sel={e.uid===selected}/></g>)}
  {floorEnts.map((e,i)=><g key={'f'+i} onClick={click(e.uid)} style={{cursor:onSelect?'pointer':'default'}}><BoxFaces b={e.b} P={P} sel={e.uid===selected}/></g>)}
 </svg>;
}

/* ───────── 가구 아이콘 ───────── */
export function IsoIcon({id,size=64}:{id:string;size?:number}){
 const def=DEF_BY_ID[id];const it:Item={uid:'i',t:id,x:0,y:0,z:0,r:0,...(def.wall?{wall:'R' as const,pos:0,level:0}:{})};
 const P=mkProj(22,11,12,0,0);const boxes=worldBoxes(it);
 const all=boxes.flatMap(([x,y,z,w,d,h])=>[[x,y,z],[x+w,y,z],[x,y+d,z],[x+w,y+d,z],[x,y,z+h],[x+w,y,z+h],[x,y+d,z+h],[x+w,y+d,z+h]] as [number,number,number][]).map(([x,y,z])=>P(x,y,z));
 const x0=Math.min(...all.map(a=>a[0]))-2,x1=Math.max(...all.map(a=>a[0]))+2,y0=Math.min(...all.map(a=>a[1]))-2,y1=Math.max(...all.map(a=>a[1]))+2;
 const ents=order(boxes.map(b=>({b,uid:'i'})));
 return <svg width={size} height={size} viewBox={`${x0} ${y0} ${x1-x0} ${y1-y0}`} aria-hidden>{ents.map((e,i)=><BoxFaces key={i} b={e.b} P={P}/>)}</svg>;
}

/* ───────── 평면도 ───────── */
function PlanView({items,selected,onTap}:{items:Item[];selected:string|null;onTap:(x:number,y:number)=>void}){
 const S=34,M=12;
 const floor=items.filter(i=>!DEF_BY_ID[i.t].wall);const sorted=[...floor.filter(i=>DEF_BY_ID[i.t].flat),...floor.filter(i=>!DEF_BY_ID[i.t].flat&&!DEF_BY_ID[i.t].small),...floor.filter(i=>DEF_BY_ID[i.t].small)];
 return <svg viewBox={`${-M} ${-M} ${ROOM*S+M*2} ${ROOM*S+M*2}`} className="hs-plan" role="img" aria-label="평면도">
  <rect x="0" y="0" width={ROOM*S} height={ROOM*S} fill="#f7e7c6" stroke="#c9b48a"/>
  {Array.from({length:ROOM*ROOM},(_,i)=>{const x=i%ROOM,y=Math.floor(i/ROOM);return <rect key={i} x={x*S} y={y*S} width={S} height={S} fill={(x+y)%2?'#fbefd3':'#f3e1ba'} stroke="#e2cfa3" strokeWidth=".5"/>})}
  {items.filter(i=>DEF_BY_ID[i.t].wall).map(i=>{const d=DEF_BY_ID[i.t];const len=d.w*S,pos=(i.pos??0)*S;return i.wall==='R'?<rect key={i.uid} x={pos} y={-9} width={len} height={8} rx="2" fill={d.boxes[0][6]} stroke={i.uid===selected?'#e0262d':'#8a6b3c'} strokeWidth={i.uid===selected?2.5:1}/>:<rect key={i.uid} x={-9} y={pos} width={8} height={len} rx="2" fill={d.boxes[0][6]} stroke={i.uid===selected?'#e0262d':'#8a6b3c'} strokeWidth={i.uid===selected?2.5:1}/>})}
  {sorted.map(i=>{const d=DEF_BY_ID[i.t];const {w,d:dd}=dimsOf(i.t,i.r);const sel=i.uid===selected;const col=d.boxes[0][6];
   return <g key={i.uid}><rect x={i.x*S+1.5} y={i.y*S+1.5} width={w*S-3} height={dd*S-3} rx="5" fill={col} fillOpacity={d.flat?.55:.92} stroke={sel?'#e0262d':shade(col,.7)} strokeWidth={sel?3:1}/>
    <text x={i.x*S+w*S/2} y={i.y*S+dd*S/2+3} textAnchor="middle" fontSize={d.small?8:10} fontWeight="700" fill="#fff" stroke="#0004" strokeWidth=".4" paintOrder="stroke">{d.name}</text></g>})}
  {Array.from({length:ROOM*ROOM},(_,i)=>{const x=i%ROOM,y=Math.floor(i/ROOM);return <rect key={'h'+i} x={x*S} y={y*S} width={S} height={S} fill="transparent" onClick={()=>onTap(x,y)} style={{cursor:'pointer'}}/>})}
 </svg>;
}

/* ───────── 읽기 전용 ───────── */
export function HouseView({layout,wall,floor,pattern}:{layout:Item[];wall:string;floor:string;pattern?:string}){
 return <div className="hs-view"><IsoRoom items={layout} wall={wall} floor={floor} pattern={pattern}/></div>;
}

/* ───────── 편집기 ───────── */
export type RoomData={layout:Item[];wall:string;floor:string;pattern?:string;points?:number;price?:number};
export default function HouseEditor({initial,onSave,points}:{initial:RoomData;onSave:(d:RoomData)=>Promise<string|null>;points:number}){
 const price=FURNITURE_PRICE;const ikey=(i:Item)=>i.uid+'|'+i.t;
 const [items,setItems]=useState<Item[]>(initial.layout);const [wall,setWall]=useState(initial.wall);const [floor,setFloor]=useState(initial.floor);const [pattern,setPattern]=useState(initial.pattern||'plank');const [saved,setSaved]=useState<Set<string>>(()=>new Set(initial.layout.map(i=>i.uid+'|'+i.t)));
 const [sel,setSel]=useState<string|null>(null);const [pending,setPending]=useState<string|null>(null);const [view,setView]=useState<'iso'|'plan'>('iso');
 const [cat,setCat]=useState<'전체'|'가구'|'소품'|'벽 장식'>('전체');const [msg,setMsg]=useState<{ok:boolean;t:string}|null>(null);const [dirty,setDirty]=useState(false);const [busy,setBusy]=useState(false);
 const fresh=items.filter(i=>!saved.has(ikey(i))).length;const cost=fresh*price;const spendable=Math.max(0,points-cost);
 const cur=items.find(i=>i.uid===sel)||null;const curDef=cur?DEF_BY_ID[cur.t]:null;
 const err=(t:string)=>{setMsg({ok:false,t});return false};
 function apply(next:Item[]){const s=settle(next);if(!s.ok)return err(s.error);setItems(s.items);setDirty(true);setMsg(null);return true}

 function addFloorAt(t:string,x:number,y:number){const {w,d}=dimsOf(t,0);const it:Item={uid:newUid(),t,x:Math.min(x,ROOM-w),y:Math.min(y,ROOM-d),z:0,r:0};if(apply([...items,it])){setSel(it.uid);setPending(null)}}
 function addWall(t:string){const def=DEF_BY_ID[t];for(const wl of ['R','L'] as const)for(const lv of [4,3,5,2,6,1])for(let pos=0;pos<=ROOM-def.w;pos++){
   if(lv+def.h>ROOM)continue;const it:Item={uid:newUid(),t,x:0,y:0,z:0,r:0,wall:wl,pos,level:lv};const s=settle([...items,it]);if(s.ok){setItems(s.items);setSel(it.uid);setPending(null);setDirty(true);setMsg(null);return}}
  err('벽에 놓을 자리가 없어요.')}
 function pickCatalog(t:string){setMsg(null);if(spendable<price){err(`포인트가 부족해요. 가구 1개는 🌟${price}점이에요. (지금 쓸 수 있는 포인트 ${spendable}점)`);return}if(DEF_BY_ID[t].wall){addWall(t);return}if(items.length>=MAX_ITEMS){err(`가구는 ${MAX_ITEMS}개까지 놓을 수 있어요.`);return}setPending(t);setSel(null);
  setMsg({ok:true,t:`${DEF_BY_ID[t].name}을(를) 놓을 칸을 눌러 주세요. (책상·탁자 위에는 작은 소품을 올릴 수 있어요)`})}
 function tapTile(x:number,y:number){
  if(pending){addFloorAt(pending,x,y);return}
  // 평면도: 칸을 누르면 그 자리의 가구를 고르고, 비어 있으면 고른 가구를 옮겨요
  const here=items.filter(i=>!DEF_BY_ID[i.t].wall).filter(i=>{const {w,d}=dimsOf(i.t,i.r);return x>=i.x&&x<i.x+w&&y>=i.y&&y<i.y+d});
  const top=here.find(i=>DEF_BY_ID[i.t].small)||here.find(i=>!DEF_BY_ID[i.t].flat)||here[0];
  if(top&&top.uid!==sel){setSel(top.uid);return}
  if(!top&&cur&&!curDef!.wall){const {w,d}=dimsOf(cur.t,cur.r);apply(items.map(i=>i.uid===cur.uid?{...i,x:Math.min(x,ROOM-w),y:Math.min(y,ROOM-d)}:i));return}
  if(!top)setSel(null)}
 function pickItem(uid:string|null){
  if(pending&&uid){const it=items.find(i=>i.uid===uid);if(it&&!DEF_BY_ID[it.t].wall){addFloorAt(pending,it.x,it.y);return}}
  setSel(uid);setMsg(null)}
 function move(dx:number,dy:number){if(!cur)return;
  if(curDef!.wall)apply(items.map(i=>i.uid===cur.uid?{...i,pos:(i.pos??0)+dx,level:(i.level??0)+dy}:i));
  else apply(items.map(i=>i.uid===cur.uid?{...i,x:i.x+dx,y:i.y+dy}:i))}
 function rotate(n=1){if(!cur)return;
  if(curDef!.wall){const nw=cur.wall==='R'?'L':'R';apply(items.map(i=>i.uid===cur.uid?{...i,wall:nw}:i));return}
  const r=(cur.r+n)%4;const {w,d}=dimsOf(cur.t,r);apply(items.map(i=>i.uid===cur.uid?{...i,r,x:Math.min(i.x,ROOM-w),y:Math.min(i.y,ROOM-d)}:i))}
 function remove(){if(!cur)return;if(saved.has(ikey(cur))&&!confirm('이미 저장한 가구를 치우면 쓴 포인트는 돌아오지 않아요. 치울까요?'))return;const s=settle(items.filter(i=>i.uid!==cur.uid));if(s.ok){setItems(s.items);setSel(null);setDirty(true);setMsg(null)}else err(s.error)}
 function clearAll(){if(!items.length)return;if(!confirm('방의 가구를 모두 치울까요? 저장한 가구는 쓴 포인트가 돌아오지 않아요.'))return;setItems([]);setSel(null);setPending(null);setDirty(true);setMsg(null)}
 async function save(){if(cost>0&&!confirm(`새 가구 ${fresh}개 · 🌟 ${cost}점이 사용돼요. 저장할까요?\n(치운 가구는 포인트가 돌아오지 않아요)`))return;setBusy(true);const e=await onSave({layout:items,wall,floor,pattern});setBusy(false);if(e)err(e);else{setSaved(new Set(items.map(ikey)));setDirty(false);setMsg({ok:true,t:cost>0?`집을 저장했어요! 🏠 포인트 ${cost}점을 썼어요.`:'집을 저장했어요! 🏠'})}}
 const list=DEFS.filter(d=>cat==='전체'||d.cat===cat);
 const size=cur&&curDef?(curDef.wall?`벽 ${curDef.w}×${curDef.h}`:(()=>{const x=dimsOf(cur.t,cur.r);return `${x.w}×${x.d}×${x.h}`})()):'';

 return <div className="hs">
  <div className="hs-top"><div><h2 style={{margin:0}}>🏠 내 방 꾸미기</h2><p className="muted" style={{margin:'2px 0 0'}}>가로 {ROOM}×세로 {ROOM}×높이 {ROOM}칸의 방 · 가구 {items.length}/{MAX_ITEMS} · 새로 놓는 가구 1개당 <b>🌟{price}점</b>(치워도 돌려받지 않아요) · 내 포인트 {points}점{fresh>0&&<b style={{color:'#b7791f'}}> · 이번에 쓸 포인트 {cost}점</b>}{dirty&&<b style={{color:'#c0392b'}}> · 저장하지 않은 변경이 있어요</b>}</p></div>
   <button type="button" className="btn" disabled={!dirty||busy} onClick={save}>{busy?'저장 중…':cost>0?`저장하기 (−${cost}점)`:'저장하기'}</button></div>
  <div className="hs-body">
   <div className="hs-stage">
    <div className="chips" style={{marginBottom:8}}><button type="button" className={'chip '+(view==='iso'?'selected':'')} onClick={()=>setView('iso')}>🧊 입체 보기</button><button type="button" className={'chip '+(view==='plan'?'selected':'')} onClick={()=>setView('plan')}>🗺️ 평면도</button><button type="button" className="chip" onClick={clearAll}>🧹 방 비우기</button></div>
    {view==='iso'?<IsoRoom items={items} wall={wall} floor={floor} pattern={pattern} selected={sel} onSelect={pickItem} onTile={tapTile}/>:<PlanView items={items} selected={sel} onTap={tapTile}/>}
    {msg&&<p className={msg.ok?'success':'error'} style={{margin:'8px 0 0'}}>{msg.t}</p>}
    <details className="hs-colors"><summary>🎨 벽·바닥 색과 무늬 바꾸기 (무료)</summary>
      <div className="muted" style={{margin:'8px 0 4px'}}>벽 색</div><div className="chips">{WALLS.map(w=><button type="button" key={w.id} className={'chip '+(wall===w.id?'selected':'')} onClick={()=>{setWall(w.id);setDirty(true)}}><i className="hs-dot" style={{background:w.c}}/>{w.name}</button>)}
       <label className={'chip '+(wall.startsWith('#')?'selected':'')}>🎨 직접 고르기 <input type="color" aria-label="벽 색 직접 고르기" value={wall.startsWith('#')?wall:wallHex(wall)} onChange={e=>{setWall(e.target.value);setDirty(true)}} style={{width:28,height:22,padding:0,border:0,background:'none',verticalAlign:'middle'}}/></label></div>
      <div className="muted" style={{margin:'8px 0 4px'}}>바닥 색</div><div className="chips">{FLOORS.map(f=><button type="button" key={f.id} className={'chip '+(floor===f.id?'selected':'')} onClick={()=>{setFloor(f.id);setDirty(true)}}><i className="hs-dot" style={{background:f.c}}/>{f.name}</button>)}
       <label className={'chip '+(floor.startsWith('#')?'selected':'')}>🎨 직접 고르기 <input type="color" aria-label="바닥 색 직접 고르기" value={floor.startsWith('#')?floor:floorHex(floor)} onChange={e=>{setFloor(e.target.value);setDirty(true)}} style={{width:28,height:22,padding:0,border:0,background:'none',verticalAlign:'middle'}}/></label></div>
      <div className="muted" style={{margin:'8px 0 4px'}}>바닥 무늬</div><div className="chips">{PATTERNS.map(pt=><button type="button" key={pt.id} className={'chip '+(pattern===pt.id?'selected':'')} onClick={()=>{setPattern(pt.id);setDirty(true)}}>{pt.name}</button>)}</div></details>
   </div>
   <div className="hs-side">
    <div className="hs-ctl">
     {cur&&curDef?<>
      <div className="row" style={{borderBottom:0,padding:'0 0 6px'}}><strong>{curDef.name}</strong><span className="muted">크기 {size}{!curDef.wall&&` · ${cur.r*90}° 회전`}{!curDef.wall&&cur.z>0&&` · 높이 ${cur.z}칸 위`}</span></div>
      <div className="hs-pad">
       {curDef.wall?<><span/><button type="button" aria-label="위로" onClick={()=>move(0,1)}>▲</button><span/><button type="button" aria-label="왼쪽으로" onClick={()=>move(-1,0)}>◀</button><button type="button" className="mid" onClick={()=>rotate()} title="반대편 벽으로">🔄</button><button type="button" aria-label="오른쪽으로" onClick={()=>move(1,0)}>▶</button><span/><button type="button" aria-label="아래로" onClick={()=>move(0,-1)}>▼</button><span/></>
        :view==='iso'?<><button type="button" aria-label="왼쪽 위로" onClick={()=>move(-1,0)}>↖</button><span/><button type="button" aria-label="오른쪽 위로" onClick={()=>move(0,-1)}>↗</button><span/><button type="button" className="mid" onClick={()=>rotate()} title="90도 돌리기">↻</button><span/><button type="button" aria-label="왼쪽 아래로" onClick={()=>move(0,1)}>↙</button><span/><button type="button" aria-label="오른쪽 아래로" onClick={()=>move(1,0)}>↘</button></>
        :<><span/><button type="button" aria-label="위로" onClick={()=>move(0,-1)}>▲</button><span/><button type="button" aria-label="왼쪽으로" onClick={()=>move(-1,0)}>◀</button><button type="button" className="mid" onClick={()=>rotate()} title="90도 돌리기">↻</button><button type="button" aria-label="오른쪽으로" onClick={()=>move(1,0)}>▶</button><span/><button type="button" aria-label="아래로" onClick={()=>move(0,1)}>▼</button><span/></>}
      </div>
      <div className="chips" style={{marginTop:8}}>{curDef.wall?<button type="button" className="chip" onClick={()=>rotate()}>🔄 반대편 벽</button>:<><button type="button" className="chip" onClick={()=>rotate(3)}>↺ 왼쪽 90°</button><button type="button" className="chip" onClick={()=>rotate(1)}>↻ 오른쪽 90°</button><button type="button" className="chip" onClick={()=>rotate(2)}>⟳ 180°</button></>}<button type="button" className="chip" onClick={remove}>🗑 치우기</button><button type="button" className="chip" onClick={()=>{setSel(null);setPending(null)}}>선택 해제</button></div>
      <p className="muted" style={{margin:'6px 0 0',fontSize:12}}>{curDef.wall?'화살표로 벽을 따라 옮기고 높이를 바꿔요.':view==='iso'?'화살표로 한 칸씩 옮겨요. 빈 바닥을 누르면 그 자리로 옮겨져요.':'화살표로 한 칸씩 옮겨요. 빈 칸을 누르면 그 자리로 옮겨져요.'}</p></>
     :<p className="muted" style={{margin:0}}>{pending?`${DEF_BY_ID[pending].name}을(를) 놓을 칸을 눌러요. `:'오른쪽 목록에서 가구를 고르거나, 방 안의 가구를 눌러요.'}{pending&&<button type="button" className="chip" style={{marginLeft:6}} onClick={()=>{setPending(null);setMsg(null)}}>취소</button>}</p>}
    </div>
    <div className="chips" style={{margin:'10px 0 6px'}}>{(['전체','가구','소품','벽 장식'] as const).map(c=><button type="button" key={c} className={'chip '+(cat===c?'selected':'')} onClick={()=>setCat(c)}>{c}</button>)}</div>
    <div className="hs-cat">{list.map(d=><button type="button" key={d.id} className={'hs-it'+(pending===d.id?' on':'')} onClick={()=>pickCatalog(d.id)}><IsoIcon id={d.id} size={58}/><strong>{d.name}</strong><small>{d.wall?`벽 ${d.w}×${d.h}`:`${d.w}×${d.d}×${d.h}`} · {price}점</small></button>)}</div>
   </div>
  </div>
 </div>;
}
