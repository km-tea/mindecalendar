import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
const key = new TextEncoder().encode(process.env.SESSION_SECRET || 'development-only-change-this-secret-please');
export type SessionUser = { id: string; role: 'teacher'|'student'; name: string; classroomId?: string };
export async function createSession(user: SessionUser) {
 const token = await new SignJWT(user).setProtectedHeader({alg:'HS256'}).setIssuedAt().setExpirationTime('30d').sign(key);
 const jar = await cookies(); jar.set('maeum_session', token, {httpOnly:true, secure:process.env.NODE_ENV==='production', sameSite:'lax', path:'/', maxAge:60*60*24*30});
}
export async function getSession(): Promise<SessionUser|null> {
 const token=(await cookies()).get('maeum_session')?.value; if(!token) return null;
 try { const {payload}=await jwtVerify(token,key); if(typeof payload.id!=='string'||(payload.role!=='teacher'&&payload.role!=='student')||typeof payload.name!=='string') return null; return payload as unknown as SessionUser; } catch { return null; }
}
export async function clearSession(){(await cookies()).delete('maeum_session');}
