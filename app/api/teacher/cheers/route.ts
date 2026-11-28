import {NextRequest,NextResponse} from 'next/server';
import {sql} from '@/lib/db';
import {requireUser} from '@/lib/auth';
// 교사: 담당 학급의 응원 방명록 전체 조회·삭제
export async function GET(req:NextRequest){
 const {user,response}=await requireUser('teacher'); if(response)return response;
 const cid=req.nextUrl.searchParams.get('classroomId');
 const ok=await sql`SELECT id FROM classrooms WHERE id=${cid||''} AND teacher_id=${user!.id}`;
 if(!ok.length)return NextResponse.json({error:'학급을 찾을 수 없습니다.'},{status:404});
 const rows=await sql`SELECT c.id,c.message,c.created_at,c.to_student_id,f.display_name AS from_name,t.display_name AS to_name FROM cheers c JOIN students f ON f.id=c.from_student_id JOIN students t ON t.id=c.to_student_id WHERE t.classroom_id=${cid!} ORDER BY c.created_at DESC LIMIT 300`;
 return NextResponse.json(rows);
}
export async function DELETE(req:NextRequest){
 const {user,response}=await requireUser('teacher'); if(response)return response;
 const id=req.nextUrl.searchParams.get('id')||'';
 const r=await sql`DELETE FROM cheers c USING students t, classrooms cl WHERE c.id=${id}::uuid AND t.id=c.to_student_id AND cl.id=t.classroom_id AND cl.teacher_id=${user!.id} RETURNING c.id`.catch(()=>[]);
 if(!r.length)return NextResponse.json({error:'삭제할 수 없어요.'},{status:404});
 return NextResponse.json({ok:true});
}
