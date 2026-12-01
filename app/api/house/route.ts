import {NextRequest,NextResponse} from 'next/server';
import {z} from 'zod';
import {sql} from '@/lib/db';
import {requireUser} from '@/lib/auth';
import {DEF_BY_ID,FURNITURE_PRICE,isFloorColor,isPattern,isWallColor,settle,type Item} from '@/lib/house';
const balance=async(id:string)=>(await sql`SELECT COALESCE(SUM(amount),0)::int AS p FROM point_ledger WHERE student_id=${id}`)[0].p as number;
const key=(i:{uid:string;t:string})=>i.uid+'|'+i.t;
// 내 집 내부(방) 불러오기 — 처음에는 빈 방이에요
export async function GET(){
 const {user,response}=await requireUser('student'); if(response)return response;
 const r=await sql`SELECT layout,wall_color,floor_color,floor_pattern FROM house_rooms WHERE student_id=${user!.id}`;
 const base=r[0]?{layout:r[0].layout,wall:r[0].wall_color,floor:r[0].floor_color,pattern:r[0].floor_pattern||'plank'}:{layout:[],wall:'sage',floor:'oak',pattern:'plank'};
 return NextResponse.json({...base,points:await balance(user!.id),price:FURNITURE_PRICE});
}
const item=z.object({uid:z.string().min(1).max(20),t:z.string().refine(t=>!!DEF_BY_ID[t]),x:z.number().int().min(0).max(10),y:z.number().int().min(0).max(10),z:z.number().min(0).max(10).default(0),r:z.number().int().min(0).max(3),wall:z.enum(['L','R']).optional(),pos:z.number().int().optional(),level:z.number().int().optional()});
// 저장: 새로 놓은 가구 1개마다 포인트를 쓰고(소모형), 이미 저장돼 있던 가구를 옮기거나 돌리는 건 무료예요. 치운 가구는 환불되지 않아요.
export async function PUT(req:NextRequest){
 const {user,response}=await requireUser('student'); if(response)return response;
 try{
  const p=z.object({layout:z.array(item).max(60),wall:z.string().refine(isWallColor),floor:z.string().refine(isFloorColor),pattern:z.string().refine(isPattern).default('plank')}).parse(await req.json());
  if(new Set(p.layout.map(i=>i.uid)).size!==p.layout.length)return NextResponse.json({error:'가구 정보가 올바르지 않아요.'},{status:400});
  const s=settle(p.layout as Item[]); if(!s.ok)return NextResponse.json({error:s.error},{status:400});
  const prev=await sql`SELECT layout FROM house_rooms WHERE student_id=${user!.id}`;
  const had=new Set(((prev[0]?.layout||[]) as {uid:string;t:string}[]).map(key));
  const fresh=s.items.filter(i=>!had.has(key(i))).length;const cost=fresh*FURNITURE_PRICE;
  const bal=await balance(user!.id);
  if(cost>bal)return NextResponse.json({error:`포인트가 부족해요. 새 가구 ${fresh}개에 ${cost}점이 필요한데 지금은 ${bal}점이에요.`},{status:400});
  await sql`INSERT INTO house_rooms(student_id,layout,wall_color,floor_color,floor_pattern,updated_at) VALUES(${user!.id},${JSON.stringify(s.items)}::jsonb,${p.wall},${p.floor},${p.pattern},NOW()) ON CONFLICT (student_id) DO UPDATE SET layout=EXCLUDED.layout,wall_color=EXCLUDED.wall_color,floor_color=EXCLUDED.floor_color,floor_pattern=EXCLUDED.floor_pattern,updated_at=NOW()`;
  if(cost>0)await sql`INSERT INTO point_ledger(student_id,amount,reason,note) VALUES(${user!.id},${-cost},'furniture',${`가구 ${fresh}개`})`;
  return NextResponse.json({ok:true,charged:cost,points:bal-cost});
 }catch{return NextResponse.json({error:'집을 저장하지 못했어요.'},{status:400});}
}
