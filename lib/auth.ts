import { NextResponse } from 'next/server';
import { getSession } from './session';
export async function requireUser(role?:'teacher'|'student') {
 const user=await getSession(); if(!user) return {user:null,response:NextResponse.json({error:'로그인이 필요합니다.'},{status:401})};
 if(role && user.role!==role) return {user:null,response:NextResponse.json({error:'접근 권한이 없습니다.'},{status:403})};
 return {user,response:null};
}
