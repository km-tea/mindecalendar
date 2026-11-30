import {NextRequest,NextResponse} from 'next/server';
import {z} from 'zod';
import {sql} from '@/lib/db';
import {requireUser} from '@/lib/auth';
// 교사: 학급 학생들의 포인트 현황 + 최근 보낸 포인트
export async function GET(req:NextRequest){
 const {user,response}=await requireUser('teacher'); if(response)return response;
 const cid=req.nextUrl.searchParams.get('classroomId')||'';
 const ok=await sql`SELECT id FROM classrooms WHERE id=${cid} AND teacher_id=${user!.id}`.catch(()=>[]);
 if(!ok.length)return NextResponse.json({error:'학급을 찾을 수 없습니다.'},{status:404});
 const students=await sql`SELECT s.id,s.display_name,COALESCE((SELECT SUM(amount) FROM point_ledger l WHERE l.student_id=s.id),0)::int AS points FROM students s WHERE s.classroom_id=${cid} ORDER BY s.display_name`;
 const history=await sql`SELECT l.id,l.amount,l.note,l.created_at,s.display_name FROM point_ledger l JOIN students s ON s.id=l.student_id WHERE s.classroom_id=${cid} AND l.reason='teacher_gift' ORDER BY l.created_at DESC LIMIT 40`;
 return NextResponse.json({students,history});
}
// 교사: 선택한 학생들에게 포인트 보내기 (활동 후 개별 지급)
export async function POST(req:NextRequest){
 const {user,response}=await requireUser('teacher'); if(response)return response;
 try{
  const p=z.object({studentIds:z.array(z.string().uuid()).min(1).max(60),amount:z.number().int().min(1).max(100),note:z.string().trim().max(40).optional()}).parse(await req.json());
  let sent=0;
  for(const id of p.studentIds){
   const r=await sql`INSERT INTO point_ledger(student_id,amount,reason,note) SELECT s.id,${p.amount},'teacher_gift',${p.note||null} FROM students s JOIN classrooms c ON c.id=s.classroom_id WHERE s.id=${id} AND c.teacher_id=${user!.id} RETURNING id`;
   sent+=r.length;
  }
  if(!sent)return NextResponse.json({error:'보낼 수 있는 학생이 없어요.'},{status:404});
  return NextResponse.json({ok:true,sent});
 }catch{return NextResponse.json({error:'포인트를 보내지 못했어요. (1~100점, 메모는 40자까지)'},{status:400});}
}
