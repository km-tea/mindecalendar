import {NextRequest,NextResponse} from 'next/server';
import {z} from 'zod';
import {sql} from '@/lib/db';
import {requireUser} from '@/lib/auth';
const DAILY_LIMIT=3; // 한 친구에게 하루 최대 응원 수
// 내가 받은 응원(방명록)
export async function GET(){
 const {user,response}=await requireUser('student'); if(response)return response;
 const rows=await sql`SELECT c.id,c.message,c.created_at,s.display_name AS from_name FROM cheers c JOIN students s ON s.id=c.from_student_id WHERE c.to_student_id=${user!.id} ORDER BY c.created_at DESC LIMIT 100`;
 return NextResponse.json(rows);
}
// 공개한 같은 반 친구에게 응원 남기기
export async function POST(req:NextRequest){
 const {user,response}=await requireUser('student'); if(response)return response;
 try{
  const p=z.object({toId:z.string().uuid(),message:z.string().trim().min(1).max(60)}).parse(await req.json());
  if(p.toId===user!.id)return NextResponse.json({error:'친구에게 남겨 주세요.'},{status:400});
  const t=await sql`SELECT s.id FROM students s JOIN students me ON me.classroom_id=s.classroom_id WHERE me.id=${user!.id} AND s.id=${p.toId} AND s.village_public=TRUE`;
  if(!t.length)return NextResponse.json({error:'응원을 남길 수 없는 친구예요.'},{status:403});
  const n=await sql`SELECT COUNT(*)::int AS n FROM cheers WHERE from_student_id=${user!.id} AND to_student_id=${p.toId} AND (created_at AT TIME ZONE 'Asia/Seoul')::date=(NOW() AT TIME ZONE 'Asia/Seoul')::date`;
  if(n[0].n>=DAILY_LIMIT)return NextResponse.json({error:`한 친구에게 하루 ${DAILY_LIMIT}번까지 응원할 수 있어요. 내일 또 응원해 주세요!`},{status:429});
  await sql`INSERT INTO cheers(from_student_id,to_student_id,message) VALUES(${user!.id},${p.toId},${p.message})`;
  return NextResponse.json({ok:true});
 }catch{return NextResponse.json({error:'응원을 보내지 못했어요.'},{status:400});}
}
// 내가 받은 응원 지우기
export async function DELETE(req:NextRequest){
 const {user,response}=await requireUser('student'); if(response)return response;
 const id=req.nextUrl.searchParams.get('id')||'';
 const r=await sql`DELETE FROM cheers WHERE id=${id}::uuid AND to_student_id=${user!.id} RETURNING id`.catch(()=>[]);
 if(!r.length)return NextResponse.json({error:'지울 수 없어요.'},{status:404});
 return NextResponse.json({ok:true});
}
