import {NextRequest,NextResponse} from 'next/server';
import {z} from 'zod';
import bcrypt from 'bcryptjs';
import {sql} from '@/lib/db';
import {requireUser} from '@/lib/auth';
const schema=z.object({classroomId:z.string().uuid(),students:z.array(z.object({studentCode:z.string().min(2).max(30),displayName:z.string().min(1).max(40),password:z.string().min(1).max(100)})).min(1).max(100)});
export async function POST(req:NextRequest){
 const {user,response}=await requireUser('teacher');if(response)return response;
 try{
  const p=schema.parse(await req.json());
  const c=await sql`SELECT id FROM classrooms WHERE id=${p.classroomId} AND teacher_id=${user!.id}`;
  if(!c.length)return NextResponse.json({error:'학급 권한이 없습니다.'},{status:403});
  const created:string[]=[];const failed:{studentCode:string;reason:string}[]=[];
  for(const student of p.students){
   try{const hash=await bcrypt.hash(student.password,12);await sql`INSERT INTO students(classroom_id,student_code,display_name,password_hash,roof_index) VALUES(${p.classroomId},${student.studentCode},${student.displayName},${hash},(SELECT COALESCE(MAX(roof_index),-1)+1 FROM students WHERE classroom_id=${p.classroomId}))`;created.push(student.studentCode)}
   catch{failed.push({studentCode:student.studentCode,reason:'아이디 중복 또는 입력값 오류'})}
  }
  return NextResponse.json({created,failed,total:p.students.length});
 }catch{return NextResponse.json({error:'엑셀 자료를 처리하지 못했습니다. 아이디, 이름, 초기 비밀번호 열을 확인해 주세요.'},{status:400})}
}
