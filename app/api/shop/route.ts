import {NextRequest,NextResponse} from 'next/server';
import {z} from 'zod';
import {sql} from '@/lib/db';
import {requireUser} from '@/lib/auth';
import {THEMES,THEME_IDS} from '@/lib/themes';
// 포인트로 사는 숲 분위기
export async function GET(){
 const {user,response}=await requireUser('student'); if(response)return response;
 const un=await sql`SELECT key FROM shop_unlocks WHERE student_id=${user!.id} AND kind='theme'`;
 const b=await sql`SELECT COALESCE(SUM(amount),0)::int AS p FROM point_ledger WHERE student_id=${user!.id}`;
 return NextResponse.json({points:b[0].p,unlocked:un.map(r=>r.key as string)});
}
export async function POST(req:NextRequest){
 const {user,response}=await requireUser('student'); if(response)return response;
 try{
  const p=z.object({key:z.enum(THEME_IDS)}).parse(await req.json());
  const t=THEMES.find(x=>x.id===p.key)!; if(t.price<=0)return NextResponse.json({error:'이미 사용할 수 있는 분위기예요.'},{status:400});
  const own=await sql`SELECT 1 FROM shop_unlocks WHERE student_id=${user!.id} AND kind='theme' AND key=${t.id}`;
  if(own.length)return NextResponse.json({error:'이미 가지고 있어요.'},{status:409});
  const b=await sql`SELECT COALESCE(SUM(amount),0)::int AS p FROM point_ledger WHERE student_id=${user!.id}`;
  if((b[0].p as number)<t.price)return NextResponse.json({error:'포인트가 부족해요.'},{status:400});
  const ins=await sql`INSERT INTO shop_unlocks(student_id,kind,key) VALUES(${user!.id},'theme',${t.id}) ON CONFLICT DO NOTHING RETURNING id`;
  if(!ins.length)return NextResponse.json({error:'이미 가지고 있어요.'},{status:409});
  await sql`INSERT INTO point_ledger(student_id,amount,reason,note) VALUES(${user!.id},${-t.price},'theme',${t.name})`;
  return NextResponse.json({ok:true});
 }catch{return NextResponse.json({error:'구매하지 못했어요.'},{status:400});}
}
