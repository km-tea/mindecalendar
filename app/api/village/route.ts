import {NextRequest,NextResponse} from 'next/server';
import {z} from 'zod';
import {sql} from '@/lib/db';
import {requireUser} from '@/lib/auth';
const themes=['spring','forest','ocean'] as const;
const items=['tree','flower','house','bench','pond','bird','butterfly','rabbit','sun','cloud'] as const;
export async function GET(){
 const {user,response}=await requireUser('student'); if(response)return response;
 const rows=await sql`SELECT id,village_name,village_theme,village_items,share_calendar,village_public,character_type,(SELECT COALESCE(SUM(LEAST(c,2)),0)::int FROM (SELECT COUNT(*) AS c FROM mood_entries WHERE student_id=${user!.id} GROUP BY (recorded_at AT TIME ZONE 'Asia/Seoul')::date) d) AS record_count FROM students WHERE id=${user!.id}`;
 return NextResponse.json(rows[0]||{});
}
export async function POST(req:NextRequest){
 const {user,response}=await requireUser('student'); if(response)return response;
 try{
  const p=z.object({name:z.string().min(1).max(20),theme:z.enum(themes),items:z.array(z.enum(items)).max(10),isPublic:z.boolean().default(false)}).parse(await req.json());
  await sql`UPDATE students SET village_name=${p.name},village_theme=${p.theme},village_items=${JSON.stringify(p.items)}::jsonb,village_public=${p.isPublic} WHERE id=${user!.id}`;
  return NextResponse.json({ok:true});
 }catch{return NextResponse.json({error:'마음 숲 마을을 저장하지 못했습니다.'},{status:400});}
}
