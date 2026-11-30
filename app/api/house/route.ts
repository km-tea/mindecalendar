import {NextRequest,NextResponse} from 'next/server';
import {z} from 'zod';
import {sql} from '@/lib/db';
import {requireUser} from '@/lib/auth';
import {DEF_BY_ID,FLOORS,WALLS,settle,type Item} from '@/lib/house';
// 내 집 내부(방) 불러오기 / 저장하기
export async function GET(){
 const {user,response}=await requireUser('student'); if(response)return response;
 const r=await sql`SELECT layout,wall_color,floor_color FROM house_rooms WHERE student_id=${user!.id}`;
 return NextResponse.json(r[0]?{layout:r[0].layout,wall:r[0].wall_color,floor:r[0].floor_color}:{layout:[],wall:'sage',floor:'oak'});
}
const item=z.object({uid:z.string().min(1).max(20),t:z.string().refine(t=>!!DEF_BY_ID[t]),x:z.number().int().min(0).max(10),y:z.number().int().min(0).max(10),z:z.number().min(0).max(10).default(0),r:z.number().int().min(0).max(3),wall:z.enum(['L','R']).optional(),pos:z.number().int().optional(),level:z.number().int().optional()});
export async function PUT(req:NextRequest){
 const {user,response}=await requireUser('student'); if(response)return response;
 try{
  const p=z.object({layout:z.array(item).max(60),wall:z.string().refine(v=>WALLS.some(w=>w.id===v)),floor:z.string().refine(v=>FLOORS.some(f=>f.id===v))}).parse(await req.json());
  const s=settle(p.layout as Item[]); if(!s.ok)return NextResponse.json({error:s.error},{status:400});
  await sql`INSERT INTO house_rooms(student_id,layout,wall_color,floor_color,updated_at) VALUES(${user!.id},${JSON.stringify(s.items)}::jsonb,${p.wall},${p.floor},NOW()) ON CONFLICT (student_id) DO UPDATE SET layout=EXCLUDED.layout,wall_color=EXCLUDED.wall_color,floor_color=EXCLUDED.floor_color,updated_at=NOW()`;
  return NextResponse.json({ok:true});
 }catch{return NextResponse.json({error:'집을 저장하지 못했어요.'},{status:400});}
}
