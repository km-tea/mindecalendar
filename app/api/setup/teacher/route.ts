import {NextRequest,NextResponse} from 'next/server';
import {z} from 'zod';
import bcrypt from 'bcryptjs';
import {sql} from '@/lib/db';
export async function POST(req:NextRequest){
 try{
  const p=z.object({signupCode:z.string().min(1),email:z.string().email(),name:z.string().min(1),password:z.string().min(1).max(100)}).parse(await req.json());
  const secret=process.env.TEACHER_SIGNUP_CODE;
  if(!secret) return NextResponse.json({error:'교사 가입 코드가 서버에 설정되지 않았습니다. 관리자에게 문의해 주세요.'},{status:503});
  if(p.signupCode!==secret) return NextResponse.json({error:'교사 가입 코드가 올바르지 않습니다.'},{status:403});
  const hash=await bcrypt.hash(p.password,12);
  await sql`INSERT INTO teachers(email,name,password_hash) VALUES(${p.email},${p.name},${hash})`;
  return NextResponse.json({ok:true});
 }catch{return NextResponse.json({error:'교사 계정을 만들지 못했습니다. 이메일 중복 또는 입력값을 확인해 주세요.'},{status:400})}
}
