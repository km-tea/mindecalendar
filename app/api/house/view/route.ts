import {NextRequest,NextResponse} from 'next/server';
import {sql} from '@/lib/db';
import {requireUser} from '@/lib/auth';
// 친구(공개한 학생) 또는 담당 학생의 집 내부 구경하기 (읽기 전용)
export async function GET(req:NextRequest){
 const {user,response}=await requireUser(); if(response)return response;
 const id=req.nextUrl.searchParams.get('studentId')||'';
 const ok=user!.role==='teacher'
  ? await sql`SELECT s.id FROM students s JOIN classrooms c ON c.id=s.classroom_id WHERE s.id=${id}::uuid AND c.teacher_id=${user!.id}`.catch(()=>[])
  : await sql`SELECT s.id FROM students s JOIN students me ON me.classroom_id=s.classroom_id WHERE me.id=${user!.id} AND s.id=${id}::uuid AND (s.village_public=TRUE OR s.id=me.id)`.catch(()=>[]);
 if(!ok.length)return NextResponse.json({error:'볼 수 없는 집이에요.'},{status:403});
 const r=await sql`SELECT layout,wall_color,floor_color,floor_pattern FROM house_rooms WHERE student_id=${id}::uuid`;
 return NextResponse.json(r[0]?{layout:r[0].layout,wall:r[0].wall_color,floor:r[0].floor_color,pattern:r[0].floor_pattern||'plank'}:{layout:[],wall:'sage',floor:'oak',pattern:'plank'});
}
