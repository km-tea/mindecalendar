import {sql} from '@/lib/db';
import {POINTS,STREAK_BONUS} from '@/lib/garden';
const dayNum=(d:string)=>Math.floor(Date.parse(d+'T00:00:00Z')/86400000);
const isWeekend=(d:string)=>{const w=new Date(d+'T00:00:00Z').getUTCDay();return w===0||w===6};
// 연속 기록 일수: 오늘부터 거꾸로, 토·일은 건너뛰고(기록이 없어도 끊기지 않음) 기록이 있는 평일을 센다
export function streakOf(dates:string[],today:string){
 const set=new Set(dates);let d=dayNum(today),n=0;
 for(let i=0;i<60;i++,d--){const s=new Date(d*86400000).toISOString().slice(0,10);if(isWeekend(s)){if(set.has(s))n++;continue}if(set.has(s))n++;else break}
 return n;
}
// 하루 첫 마음 기록 보상 (하루 한 번만). 날씨 종류와 상관없이 같은 포인트를 줍니다.
export async function awardDailyRecord(studentId:string){
 const t=await sql`SELECT to_char(NOW() AT TIME ZONE 'Asia/Seoul','YYYY-MM-DD') AS d`;const today=t[0].d as string;
 const ins=await sql`INSERT INTO point_ledger(student_id,amount,reason,ref_date) VALUES(${studentId},${POINTS.daily},'daily_record',${today}::date) ON CONFLICT DO NOTHING RETURNING id`;
 if(!ins.length)return {points:0,bonus:0,streak:0};
 const rows=await sql`SELECT DISTINCT to_char(recorded_at AT TIME ZONE 'Asia/Seoul','YYYY-MM-DD') AS d FROM mood_entries WHERE student_id=${studentId} ORDER BY d DESC LIMIT 70`;
 const streak=streakOf(rows.map(r=>r.d as string),today);const bonus=STREAK_BONUS[streak]||0;
 if(bonus)await sql`INSERT INTO point_ledger(student_id,amount,reason,ref_date) VALUES(${studentId},${bonus},'streak_bonus',${today}::date) ON CONFLICT DO NOTHING`;
 return {points:POINTS.daily,bonus,streak};
}
