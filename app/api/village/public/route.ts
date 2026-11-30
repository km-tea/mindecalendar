import {NextResponse} from 'next/server';
import {sql} from '@/lib/db';
import {requireUser} from '@/lib/auth';
// 같은 학급 친구 중 마음 숲을 '공개'한 친구(와 나)의 집과 캐릭터 목록. 마음 기록은 포함하지 않고,
// 오늘 '공개하기'를 선택한 기록의 날씨·한마디만 내려보냅니다.
export async function GET(){
 const {user,response}=await requireUser('student'); if(response)return response;
 const rows=await sql`
  SELECT s.id,s.display_name,s.village_name,s.village_theme,s.village_items,s.character_type,s.village_public,s.roof_index,
   (SELECT COALESCE(json_agg(json_build_object('seed_type',g.seed_type,'growth',g.growth)),'[]'::json) FROM garden_plants g WHERE g.student_id=s.id AND g.harvested_at IS NULL) AS plants,
   (SELECT COALESCE(SUM(LEAST(c,2)),0)::int FROM (SELECT COUNT(*) AS c FROM mood_entries WHERE student_id=s.id GROUP BY (recorded_at AT TIME ZONE 'Asia/Seoul')::date) d) AS record_count,
   (SELECT json_build_object('weather',e.weather,'note',e.note) FROM mood_entries e
     WHERE e.student_id=s.id AND e.share_entry=TRUE
       AND (e.recorded_at AT TIME ZONE 'Asia/Seoul')::date=(NOW() AT TIME ZONE 'Asia/Seoul')::date
     ORDER BY e.recorded_at DESC LIMIT 1) AS shared_today
  FROM students s JOIN students me ON me.classroom_id=s.classroom_id
  WHERE me.id=${user!.id} AND (s.village_public=TRUE OR s.id=me.id) ORDER BY s.display_name`;
 return NextResponse.json(rows.map(r=>({...r,me:r.id===user!.id})));
}
