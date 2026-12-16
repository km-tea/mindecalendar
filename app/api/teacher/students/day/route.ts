import {NextRequest,NextResponse} from 'next/server';
import {sql} from '@/lib/db';
import {requireUser} from '@/lib/auth';

// 교사: 우리 반 학생들의 '특정 날짜(한국 시간 기준)' 마음 기록을 한 번에 가져와요.
// GET /api/teacher/students/day?classroomId=...&date=YYYY-MM-DD
export async function GET(req:NextRequest){
 const {user,response}=await requireUser('teacher');if(response)return response;
 const cid=req.nextUrl.searchParams.get('classroomId')||'';
 const date=req.nextUrl.searchParams.get('date')||'';
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||Number.isNaN(Date.parse(date+'T00:00:00Z'))||new Date(date+'T00:00:00Z').toISOString().slice(0,10)!==date)
  return NextResponse.json({error:'날짜 형식이 올바르지 않습니다.'},{status:400});
 const ok=await sql`SELECT id FROM classrooms WHERE id=${cid} AND teacher_id=${user!.id}`;
 if(!ok.length)return NextResponse.json({error:'학급을 찾을 수 없습니다.'},{status:404});
 const rows=await sql`SELECT e.student_id AS id,json_agg(json_build_object('weather',e.weather,'emotions',e.emotions,'at',e.recorded_at) ORDER BY e.recorded_at) AS entries FROM mood_entries e JOIN students s ON s.id=e.student_id WHERE s.classroom_id=${cid} AND (e.recorded_at AT TIME ZONE 'Asia/Seoul')::date=${date}::date GROUP BY e.student_id`;
 return NextResponse.json(rows);
}
