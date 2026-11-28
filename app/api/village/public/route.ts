import {NextResponse} from 'next/server';
import {sql} from '@/lib/db';
import {requireUser} from '@/lib/auth';
export async function GET(){
 const {user,response}=await requireUser('student'); if(response)return response;
 const rows=await sql`SELECT s.id,s.display_name,s.village_name,s.village_theme,s.village_items FROM students s JOIN students me ON me.classroom_id=s.classroom_id WHERE me.id=${user!.id} AND s.id<>${user!.id} AND s.share_calendar=TRUE ORDER BY s.display_name`;
 return NextResponse.json(rows);
}
