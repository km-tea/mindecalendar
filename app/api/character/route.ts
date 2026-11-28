import {NextRequest,NextResponse} from 'next/server';
import {z} from 'zod';
import {sql} from '@/lib/db';
import {requireUser} from '@/lib/auth';
import {CHARACTER_TYPES} from '@/lib/characters';
// 처음 시작할 때 한 번만 선택할 수 있습니다. (다시 고르기는 교사가 초기화)
export async function POST(req:NextRequest){
 const {user,response}=await requireUser('student'); if(response)return response;
 try{
  const ids=CHARACTER_TYPES.map(c=>c.id) as [string,...string[]];
  const p=z.object({type:z.enum(ids)}).parse(await req.json());
  const r=await sql`UPDATE students SET character_type=${p.type} WHERE id=${user!.id} AND character_type IS NULL RETURNING character_type`;
  if(!r.length)return NextResponse.json({error:'이미 캐릭터를 골랐어요.'},{status:409});
  return NextResponse.json({ok:true,type:p.type});
 }catch{return NextResponse.json({error:'캐릭터를 저장하지 못했습니다.'},{status:400});}
}
