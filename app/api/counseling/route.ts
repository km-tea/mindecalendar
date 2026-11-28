import {NextRequest,NextResponse} from 'next/server';
import {z} from 'zod';import {sql} from '@/lib/db';import {requireUser} from '@/lib/auth';
export async function POST(req:NextRequest){
 const {user,response}=await requireUser('student');if(response)return response;
 try{const p=z.object({reason:z.string().max(500).default('')}).parse(await req.json());
 const r=await sql`INSERT INTO counseling_requests(student_id,reason) VALUES(${user!.id},${p.reason}) RETURNING id,created_at`;
 return NextResponse.json({ok:true,...r[0]});
 }catch{return NextResponse.json({error:'상담 요청을 보내지 못했습니다.'},{status:400})}
}
export async function GET(){
 const {user,response}=await requireUser('teacher');if(response)return response;
 const rows=await sql`SELECT cr.id,cr.reason,cr.status,cr.created_at,s.display_name,s.student_code,c.name AS classroom FROM counseling_requests cr JOIN students s ON s.id=cr.student_id JOIN classrooms c ON c.id=s.classroom_id WHERE c.teacher_id=${user!.id} ORDER BY cr.created_at DESC LIMIT 100`;
 return NextResponse.json(rows);
}
export async function PATCH(req:NextRequest){
 const {user,response}=await requireUser('teacher');if(response)return response;
 try{const p=z.object({id:z.string().uuid(),status:z.enum(['seen','closed'])}).parse(await req.json());
 const r=await sql`UPDATE counseling_requests cr SET status=${p.status},seen_at=CASE WHEN ${p.status}='seen' THEN NOW() ELSE seen_at END FROM students s JOIN classrooms c ON c.id=s.classroom_id WHERE cr.id=${p.id} AND cr.student_id=s.id AND c.teacher_id=${user!.id} RETURNING cr.id`;
 if(!r.length)return NextResponse.json({error:'요청을 찾을 수 없습니다.'},{status:404});return NextResponse.json({ok:true});
 }catch{return NextResponse.json({error:'상태를 변경하지 못했습니다.'},{status:400})}
}
