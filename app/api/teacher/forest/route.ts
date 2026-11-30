import {NextRequest,NextResponse} from 'next/server';
import {z} from 'zod';
import {sql} from '@/lib/db';
import {requireUser} from '@/lib/auth';
// 교사: 담당 학급 학생들의 마음 숲(공개 여부와 관계없이) 조회
export async function GET(req:NextRequest){
 const {user,response}=await requireUser('teacher'); if(response)return response;
 const cid=req.nextUrl.searchParams.get('classroomId');
 const ok=await sql`SELECT id FROM classrooms WHERE id=${cid||''} AND teacher_id=${user!.id}`;
 if(!ok.length)return NextResponse.json({error:'학급을 찾을 수 없습니다.'},{status:404});
 const rows=await sql`
  SELECT s.id,s.display_name,s.village_name,s.village_theme,s.village_items,s.character_type,s.village_public,s.roof_index,
   (SELECT COALESCE(json_agg(json_build_object('seed_type',g.seed_type,'growth',g.growth)),'[]'::json) FROM garden_plants g WHERE g.student_id=s.id AND g.harvested_at IS NULL) AS plants,
   (SELECT COALESCE(SUM(LEAST(c,2)),0)::int FROM (SELECT COUNT(*) AS c FROM mood_entries WHERE student_id=s.id GROUP BY (recorded_at AT TIME ZONE 'Asia/Seoul')::date) d) AS record_count,
   (SELECT json_build_object('weather',e.weather,'note',e.note,'emotions',e.emotions,'self_message',e.self_message,'recorded_at',e.recorded_at) FROM mood_entries e
     WHERE e.student_id=s.id AND (e.recorded_at AT TIME ZONE 'Asia/Seoul')::date=(NOW() AT TIME ZONE 'Asia/Seoul')::date
     ORDER BY e.recorded_at DESC LIMIT 1) AS today_entry
  FROM students s WHERE s.classroom_id=${cid!} ORDER BY s.display_name`;
 return NextResponse.json(rows);
}
// 학생이 캐릭터를 잘못 골랐을 때 교사가 초기화 → 학생이 다시 선택
export async function POST(req:NextRequest){
 const {user,response}=await requireUser('teacher'); if(response)return response;
 try{
  const p=z.object({studentId:z.string().uuid()}).parse(await req.json());
  const r=await sql`UPDATE students s SET character_type=NULL FROM classrooms c WHERE s.id=${p.studentId} AND c.id=s.classroom_id AND c.teacher_id=${user!.id} RETURNING s.id`;
  if(!r.length)return NextResponse.json({error:'권한이 없거나 학생을 찾을 수 없습니다.'},{status:404});
  return NextResponse.json({ok:true});
 }catch{return NextResponse.json({error:'초기화하지 못했습니다.'},{status:400});}
}
