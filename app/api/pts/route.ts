import {NextRequest,NextResponse} from 'next/server';
import {sql} from '@/lib/db';
import {requireUser} from '@/lib/auth';
import {computeResult,validateGrid} from '@/lib/pts';
const MONTH="to_char(NOW() AT TIME ZONE 'Asia/Seoul','YYYY-MM')";
async function status(studentId:string){
 const m=await sql`SELECT to_char(NOW() AT TIME ZONE 'Asia/Seoul','YYYY-MM') AS month`;
 const month=m[0].month as string;
 const done=await sql`SELECT created_at FROM pts_results WHERE student_id=${studentId} AND month=${month} ORDER BY created_at DESC LIMIT 1`;
 const un=await sql`SELECT id FROM pts_unlocks WHERE student_id=${studentId} AND used_at IS NULL LIMIT 1`;
 return {month,done:done.length>0,doneAt:done[0]?.created_at||null,unlocked:un.length>0,canTake:done.length===0||un.length>0};
}
// 학생: 이번 달 검사 가능 여부 (결과는 학생에게 내려주지 않습니다)
export async function GET(){
 const {user,response}=await requireUser('student'); if(response)return response;
 return NextResponse.json(await status(user!.id));
}
// 학생: 검사 제출 (키워드 30개 배치 2판)
export async function POST(req:NextRequest){
 const {user,response}=await requireUser('student'); if(response)return response;
 try{
  const b=await req.json();
  if(!validateGrid(1,b.axis1)||!validateGrid(2,b.axis2))return NextResponse.json({error:'모든 칸을 채워 주세요.'},{status:400});
  const st=await status(user!.id);
  if(!st.canTake)return NextResponse.json({error:'이번 달 검사는 이미 마쳤어요. 선생님이 열어 주면 다시 할 수 있어요.'},{status:403});
  const result=computeResult(b.axis1,b.axis2);
  await sql`INSERT INTO pts_results(student_id,month,axis1,axis2,result) VALUES(${user!.id},${st.month},${JSON.stringify(b.axis1)}::jsonb,${JSON.stringify(b.axis2)}::jsonb,${JSON.stringify(result)}::jsonb)`;
  if(st.done) await sql`UPDATE pts_unlocks SET used_at=NOW() WHERE id=(SELECT id FROM pts_unlocks WHERE student_id=${user!.id} AND used_at IS NULL ORDER BY created_at LIMIT 1)`;
  return NextResponse.json({ok:true});
 }catch{return NextResponse.json({error:'검사를 저장하지 못했어요.'},{status:400});}
}
