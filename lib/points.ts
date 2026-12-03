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
// 마음 기록 1번마다 보상(기록은 하루 2번까지 저장되므로 하루 최대 2번). 날씨 종류와 상관없이 같은 포인트를 줍니다. 연속 기록 보너스는 하루에 한 번만 줘요.
export async function awardDailyRecord(studentId:string){
 const t=await sql`SELECT to_char(NOW() AT TIME ZONE 'Asia/Seoul','YYYY-MM-DD') AS d`;const today=t[0].d as string;
 await sql`INSERT INTO point_ledger(student_id,amount,reason,ref_date) VALUES(${studentId},${POINTS.daily},'record',${today}::date)`;
 const rows=await sql`SELECT DISTINCT to_char(recorded_at AT TIME ZONE 'Asia/Seoul','YYYY-MM-DD') AS d FROM mood_entries WHERE student_id=${studentId} ORDER BY d DESC LIMIT 70`;
 const streak=streakOf(rows.map(r=>r.d as string),today);let bonus=STREAK_BONUS[streak]||0;
 if(bonus){const b=await sql`INSERT INTO point_ledger(student_id,amount,reason,ref_date) VALUES(${studentId},${bonus},'streak_bonus',${today}::date) ON CONFLICT DO NOTHING RETURNING id`;if(!b.length)bonus=0} // 오늘 이미 받았다면 두 번째 기록에서는 다시 주지 않아요
 return {points:POINTS.daily,bonus,streak};
}
