import {NextRequest,NextResponse} from 'next/server';import {z} from 'zod';import bcrypt from 'bcryptjs';import {sql} from '@/lib/db';import {requireUser} from '@/lib/auth';
export async function GET(req:NextRequest){const {user,response}=await requireUser('teacher');if(response)return response;const cid=req.nextUrl.searchParams.get('classroomId');const ok=await sql`SELECT id FROM classrooms WHERE id=${cid||''} AND teacher_id=${user!.id}`;if(!ok.length)return NextResponse.json({error:'학급을 찾을 수 없습니다.'},{status:404});const rows=await sql`SELECT s.id,s.student_code,s.display_name,s.share_calendar,COUNT(m.id)::int AS record_count,BOOL_OR(m.teacher_request AND m.mood_date=CURRENT_DATE) AS teacher_request, (SELECT weather FROM mood_records WHERE student_id=s.id AND mood_date=CURRENT_DATE LIMIT 1) AS today_weather FROM students s LEFT JOIN mood_records m ON m.student_id=s.id WHERE s.classroom_id=${cid!} GROUP BY s.id ORDER BY s.display_name`;return NextResponse.json(rows)}
export async function POST(req:NextRequest){const {user,response}=await requireUser('teacher');if(response)return response;try{const p=z.object({classroomId:z.string().uuid(),studentCode:z.string().min(2).max(30),displayName:z.string().min(1).max(40),password:z.string().min(1).max(100)}).parse(await req.json());const c=await sql`SELECT id FROM classrooms WHERE id=${p.classroomId} AND teacher_id=${user!.id}`;if(!c.length)return NextResponse.json({error:'학급 권한이 없습니다.'},{status:403});const hash=await bcrypt.hash(p.password,12);const r=await sql`INSERT INTO students(classroom_id,student_code,display_name,password_hash) VALUES(${p.classroomId},${p.studentCode},${p.displayName},${hash}) RETURNING id,student_code,display_name`;return NextResponse.json(r[0])}catch{return NextResponse.json({error:'학생 계정을 만들지 못했습니다. 아이디 중복 여부를 확인해 주세요.'},{status:400})}}

export async function DELETE(req:NextRequest){
 const {user,response}=await requireUser('teacher');if(response)return response;
 const id=req.nextUrl.searchParams.get('id');
 if(!id)return NextResponse.json({error:'학생 정보가 없습니다.'},{status:400});
 const r=await sql`DELETE FROM students s USING classrooms c WHERE s.id=${id} AND c.id=s.classroom_id AND c.teacher_id=${user!.id} RETURNING s.id`;
 if(!r.length)return NextResponse.json({error:'삭제할 권한이 없거나 학생을 찾을 수 없습니다.'},{status:404});
 return NextResponse.json({ok:true});
}
