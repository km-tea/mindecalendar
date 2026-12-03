import {NextRequest,NextResponse} from 'next/server';
import {z} from 'zod';
import {sql} from '@/lib/db';
import {requireUser} from '@/lib/auth';
async function ownsClass(teacherId:string,cid:string|null){const r=await sql`SELECT id FROM classrooms WHERE id=${cid||''} AND teacher_id=${teacherId}`.catch(()=>[]);return r.length>0}
// 교사: ?classroomId= → 학급 학생별 이번 달 상태·최근 결과 / ?studentId= → 해당 학생 검사 기록 전체(세부 배치 포함)
export async function GET(req:NextRequest){
 const {user,response}=await requireUser('teacher'); if(response)return response;
 const sid=req.nextUrl.searchParams.get('studentId');
 if(sid){
  const ok=await sql`SELECT s.id,s.display_name,c.name AS classroom_name FROM students s JOIN classrooms c ON c.id=s.classroom_id WHERE s.id=${sid} AND c.teacher_id=${user!.id}`.catch(()=>[]);
  if(!ok.length)return NextResponse.json({error:'학생을 찾을 수 없습니다.'},{status:404});
  const rows=await sql`SELECT id,month,axis1,axis2,result,created_at FROM pts_results WHERE student_id=${sid} ORDER BY created_at DESC LIMIT 24`;
  return NextResponse.json({student:ok[0],results:rows});
 }
 const cid=req.nextUrl.searchParams.get('classroomId');
 if(!(await ownsClass(user!.id,cid)))return NextResponse.json({error:'학급을 찾을 수 없습니다.'},{status:404});
 const rows=await sql`
  SELECT s.id,s.display_name,
   (SELECT json_build_object('id',r.id,'month',r.month,'created_at',r.created_at,'result',r.result) FROM pts_results r WHERE r.student_id=s.id ORDER BY r.created_at DESC LIMIT 1) AS latest,
   EXISTS(SELECT 1 FROM pts_results r WHERE r.student_id=s.id AND r.month=to_char(NOW() AT TIME ZONE 'Asia/Seoul','YYYY-MM')) AS done_this_month,
   EXISTS(SELECT 1 FROM pts_unlocks u WHERE u.student_id=s.id AND u.used_at IS NULL AND to_char(u.created_at AT TIME ZONE 'Asia/Seoul','YYYY-MM')=to_char(NOW() AT TIME ZONE 'Asia/Seoul','YYYY-MM')) AS unlocked,
   (SELECT COUNT(*)::int FROM pts_results r WHERE r.student_id=s.id) AS total
  FROM students s WHERE s.classroom_id=${cid!} ORDER BY s.display_name`;
 return NextResponse.json({month:(await sql`SELECT to_char(NOW() AT TIME ZONE 'Asia/Seoul','YYYY-MM') AS m`)[0].m,students:rows});
}
// 교사: 이번 달 이미 검사를 마친 학생에게 한 번 더 열어 주기 (아직 검사 전인 학생은 이미 할 수 있으므로 제외) (학생 1명 또는 학급 전체)
export async function POST(req:NextRequest){
 const {user,response}=await requireUser('teacher'); if(response)return response;
 try{
  const p=z.object({studentId:z.string().uuid().optional(),classroomId:z.string().uuid().optional()}).refine(v=>!!v.studentId!==!!v.classroomId).parse(await req.json());
  const r=p.studentId
   ? await sql`INSERT INTO pts_unlocks(student_id) SELECT s.id FROM students s JOIN classrooms c ON c.id=s.classroom_id WHERE s.id=${p.studentId} AND c.teacher_id=${user!.id} AND EXISTS(SELECT 1 FROM pts_results r WHERE r.student_id=s.id AND r.month=to_char(NOW() AT TIME ZONE 'Asia/Seoul','YYYY-MM')) AND NOT EXISTS(SELECT 1 FROM pts_unlocks u WHERE u.student_id=s.id AND u.used_at IS NULL AND to_char(u.created_at AT TIME ZONE 'Asia/Seoul','YYYY-MM')=to_char(NOW() AT TIME ZONE 'Asia/Seoul','YYYY-MM')) RETURNING id`
   : await sql`INSERT INTO pts_unlocks(student_id) SELECT s.id FROM students s JOIN classrooms c ON c.id=s.classroom_id WHERE c.id=${p.classroomId!} AND c.teacher_id=${user!.id} AND EXISTS(SELECT 1 FROM pts_results r WHERE r.student_id=s.id AND r.month=to_char(NOW() AT TIME ZONE 'Asia/Seoul','YYYY-MM')) AND NOT EXISTS(SELECT 1 FROM pts_unlocks u WHERE u.student_id=s.id AND u.used_at IS NULL AND to_char(u.created_at AT TIME ZONE 'Asia/Seoul','YYYY-MM')=to_char(NOW() AT TIME ZONE 'Asia/Seoul','YYYY-MM')) RETURNING id`;
  return NextResponse.json({ok:true,opened:r.length});
 }catch{return NextResponse.json({error:'설문을 열지 못했습니다.'},{status:400});}
}
