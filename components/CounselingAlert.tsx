'use client';
import {useEffect,useRef,useState} from 'react';

// 교사 화면에 로그인해 둔 동안 새 상담 요청을 주기적으로 확인해서 알려 줘요.
// - 브라우저 알림(창을 내려 두거나 다른 탭을 보고 있어도 표시), 화면 안 알림 띠, 탭 제목의 (N) 표시
// - 화면을 완전히 닫으면(브라우저 종료·탭 닫기) 알림이 오지 않아요.
// - 학생 개인정보 보호: 알림에는 학생 이름·요청 내용을 담지 않고 인원 수만 보여 줘요.
type Req={id:string;reason:string;status:string;created_at:string;display_name:string;classroom:string};
type Perm='default'|'granted'|'denied'|'unsupported';
const KEY='mf-counsel-notified';
const POLL_MS=20000;
const loadIds=():string[]=>{try{const a=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(a)?a:[]}catch{return[]}};
const saveIds=(a:string[])=>{try{localStorage.setItem(KEY,JSON.stringify(a.slice(-300)))}catch{}};

export default function CounselingAlert({onRows}:{onRows:(rows:Req[])=>void}){
 const [perm,setPerm]=useState<Perm>('default');
 const [fresh,setFresh]=useState(0);
 const baseTitle=useRef('');
 const onRowsRef=useRef(onRows);onRowsRef.current=onRows;

 useEffect(()=>{
  baseTitle.current=document.title;
  setPerm(typeof Notification==='undefined'?'unsupported':(Notification.permission as Perm));
  let stop=false;
  function notify(n:number){
   try{
    if(typeof Notification==='undefined'||Notification.permission!=='granted')return;
    const note=new Notification('💬 상담 요청이 왔어요',{body:n===1?'학생이 선생님께 상담을 요청했어요. 마음 날씨 교실에서 확인해 주세요.':`학생 ${n}명이 상담을 요청했어요. 마음 날씨 교실에서 확인해 주세요.`,tag:'mf-counsel',requireInteraction:true});
    note.onclick=()=>{window.focus();note.close()};
   }catch{/* 일부 모바일 브라우저는 new Notification을 지원하지 않아요. 화면 안 알림으로 대신해요. */}
  }
  async function poll(){
   try{
    const r=await fetch('/api/counseling',{cache:'no-store'});
    if(!r.ok||stop)return;
    const rows:Req[]=await r.json();
    onRowsRef.current(rows);
    const pending=rows.filter(x=>x.status==='pending');
    document.title=(pending.length?`(${pending.length}) 상담 요청 · `:'')+baseTitle.current;
    const done=new Set(loadIds());
    const news=pending.filter(x=>!done.has(x.id));
    if(news.length){saveIds([...done,...news.map(x=>x.id)]);setFresh(f=>f+news.length);notify(news.length)}
   }catch{/* 네트워크가 잠깐 끊겨도 다음 확인 때 다시 시도해요 */}
  }
  poll();
  const t=setInterval(poll,POLL_MS);
  const onVis=()=>{if(document.visibilityState==='visible')poll()};
  document.addEventListener('visibilitychange',onVis);window.addEventListener('focus',poll);
  return()=>{stop=true;clearInterval(t);document.removeEventListener('visibilitychange',onVis);window.removeEventListener('focus',poll);document.title=baseTitle.current};
 },[]);

 async function ask(){try{const p=await Notification.requestPermission();setPerm(p as Perm)}catch{setPerm('unsupported')}}
 const bar:React.CSSProperties={position:'fixed',top:12,left:'50%',transform:'translateX(-50%)',zIndex:1000,maxWidth:'calc(100vw - 24px)',display:'flex',alignItems:'center',gap:10,flexWrap:'wrap',padding:'10px 14px',borderRadius:14,boxShadow:'0 6px 24px rgba(0,0,0,.18)',fontSize:14};
 return <>
  {fresh>0&&<div role="alert" style={{...bar,background:'#fff4f2',border:'1px solid #f0b8ae'}}><strong>💬 새 상담 요청 {fresh}건이 왔어요</strong><button type="button" className="btn secondary" onClick={()=>{setFresh(0);window.scrollTo({top:0,behavior:'smooth'})}}>확인</button></div>}
  {fresh===0&&perm==='default'&&<div style={{...bar,background:'#fff',border:'1px solid #dce7de'}}><span>🔔 창을 내려 두어도 상담 요청을 알려 드릴까요?</span><button type="button" className="btn" onClick={ask}>알림 켜기</button><button type="button" className="btn secondary" onClick={()=>setPerm('unsupported')}>나중에</button></div>}
  {fresh===0&&perm==='denied'&&<div style={{...bar,background:'#fff',border:'1px solid #dce7de'}}><span className="muted">알림이 꺼져 있어요. 주소창 왼쪽의 자물쇠에서 알림을 허용하면 창을 내려도 상담 요청을 알려 드려요.</span><button type="button" className="btn secondary" onClick={()=>setPerm('unsupported')}>닫기</button></div>}
 </>;
}
