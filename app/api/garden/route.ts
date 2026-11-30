import {NextRequest,NextResponse} from 'next/server';
import {z} from 'zod';
import {sql} from '@/lib/db';
import {requireUser} from '@/lib/auth';
import {CARE,POINTS,SEEDS,SEED_BY_ID,plotCount,type CareKind} from '@/lib/garden';

async function balance(id:string){const r=await sql`SELECT COALESCE(SUM(amount),0)::int AS p FROM point_ledger WHERE student_id=${id}`;return r[0].p as number}
async function harvestTotal(id:string){const r=await sql`SELECT COUNT(*)::int AS n FROM garden_harvests WHERE student_id=${id}`;return r[0].n as number}
const bad=(error:string,status=400)=>NextResponse.json({error},{status});

// 내 밭 · 포인트 · 컬렉션
export async function GET(){
 const {user,response}=await requireUser('student'); if(response)return response;
 const id=user!.id;
 await sql`INSERT INTO point_ledger(student_id,amount,reason,ref_date) VALUES(${id},${POINTS.welcome},'welcome','2000-01-01') ON CONFLICT DO NOTHING`;
 const plants=await sql`SELECT id,slot,seed_type,growth,
   COALESCE(last_water_on=(NOW() AT TIME ZONE 'Asia/Seoul')::date,FALSE) AS water_done,
   COALESCE(last_sun_on=(NOW() AT TIME ZONE 'Asia/Seoul')::date,FALSE) AS sun_done,
   COALESCE(last_fert_on=(NOW() AT TIME ZONE 'Asia/Seoul')::date,FALSE) AS fert_done
  FROM garden_plants WHERE student_id=${id} AND harvested_at IS NULL ORDER BY slot`;
 const collection=await sql`SELECT seed_type,COUNT(*)::int AS count,MIN(created_at) AS first_at,(array_agg(praise ORDER BY created_at DESC))[1] AS last_praise FROM garden_harvests WHERE student_id=${id} GROUP BY seed_type`;
 const total=collection.reduce((a,c)=>a+(c.count as number),0);
 const opened=await sql`SELECT DISTINCT seed_type FROM garden_plants WHERE student_id=${id}`;
 const gifts=await sql`SELECT id,amount,note,created_at FROM point_ledger WHERE student_id=${id} AND reason='teacher_gift' AND seen_at IS NULL ORDER BY created_at`;
 return NextResponse.json({points:await balance(id),plots:plotCount(total),plants,collection,harvests:total,opened:opened.map(o=>o.seed_type as string),gifts});
}

const body=z.discriminatedUnion('action',[
 z.object({action:z.literal('ack')}),
 z.object({action:z.literal('plant'),slot:z.number().int().min(0).max(2),seed:z.string()}),
 z.object({action:z.literal('care'),plantId:z.string().uuid(),kind:z.enum(['water','fert','sun'])}),
 z.object({action:z.literal('harvest'),plantId:z.string().uuid()}),
]);

export async function POST(req:NextRequest){
 const {user,response}=await requireUser('student'); if(response)return response;
 const id=user!.id;
 let p:z.infer<typeof body>;
 try{p=body.parse(await req.json())}catch{return bad('요청을 이해하지 못했어요.')}

 if(p.action==='ack'){await sql`UPDATE point_ledger SET seen_at=NOW() WHERE student_id=${id} AND reason='teacher_gift' AND seen_at IS NULL`;return NextResponse.json({ok:true})}
 if(p.action==='plant'){
  const seed=SEED_BY_ID[p.seed]; if(!seed)return bad('없는 씨앗이에요.');
  if(p.slot>=plotCount(await harvestTotal(id)))return bad('아직 열리지 않은 밭이에요.');
  // 처음 심을 때 포인트를 내면 '비밀 씨앗'이 열리고, 한 번 열린 씨앗은 다음부터 무료로 다시 심을 수 있어요
  const wasOpen=(await sql`SELECT 1 FROM garden_plants WHERE student_id=${id} AND seed_type=${seed.id} LIMIT 1`).length>0;
  const price=wasOpen?0:seed.cost;
  if(price>0&&await balance(id)<price)return bad('포인트가 부족해요. 마음 기록을 남기면 포인트를 받을 수 있어요.');
  try{await sql`INSERT INTO garden_plants(student_id,slot,seed_type) VALUES(${id},${p.slot},${seed.id})`}
  catch{return bad('이 밭에는 이미 식물이 자라고 있어요.',409)}
  if(price>0)await sql`INSERT INTO point_ledger(student_id,amount,reason,note) VALUES(${id},${-price},'plant',${'비밀 씨앗 열기'})`;
  return NextResponse.json({ok:true,opened:!wasOpen,seed:seed.id});
 }

 const rows=await sql`SELECT id,seed_type,growth FROM garden_plants WHERE id=${p.plantId} AND student_id=${id} AND harvested_at IS NULL`;
 if(!rows.length)return bad('식물을 찾을 수 없어요.',404);
 const plant=rows[0] as {id:string;seed_type:string;growth:number};
 const seed=SEED_BY_ID[plant.seed_type]; if(!seed)return bad('알 수 없는 씨앗이에요.');

 if(p.action==='care'){
  const kind=p.kind as CareKind; const c=CARE[kind];
  if(plant.growth>=seed.need)return bad('이미 다 자랐어요. 수확해 주세요!');
  if(await balance(id)<c.cost)return bad('포인트가 부족해요. 마음 기록을 남기면 포인트를 받을 수 있어요.');
  const cap=seed.need,g=c.growth;
  const r=kind==='water'
   ? await sql`UPDATE garden_plants SET growth=LEAST(${cap},growth+${g}),last_water_on=(NOW() AT TIME ZONE 'Asia/Seoul')::date WHERE id=${plant.id} AND student_id=${id} AND harvested_at IS NULL AND (last_water_on IS NULL OR last_water_on<(NOW() AT TIME ZONE 'Asia/Seoul')::date) RETURNING growth`
   : kind==='sun'
   ? await sql`UPDATE garden_plants SET growth=LEAST(${cap},growth+${g}),last_sun_on=(NOW() AT TIME ZONE 'Asia/Seoul')::date WHERE id=${plant.id} AND student_id=${id} AND harvested_at IS NULL AND (last_sun_on IS NULL OR last_sun_on<(NOW() AT TIME ZONE 'Asia/Seoul')::date) RETURNING growth`
   : await sql`UPDATE garden_plants SET growth=LEAST(${cap},growth+${g}),last_fert_on=(NOW() AT TIME ZONE 'Asia/Seoul')::date WHERE id=${plant.id} AND student_id=${id} AND harvested_at IS NULL AND (last_fert_on IS NULL OR last_fert_on<(NOW() AT TIME ZONE 'Asia/Seoul')::date) RETURNING growth`;
  if(!r.length)return bad(`오늘은 이미 ${c.label}를 했어요. 내일 또 해 주세요!`,409);
  await sql`INSERT INTO point_ledger(student_id,amount,reason) VALUES(${id},${-c.cost},${'care_'+kind})`;
  return NextResponse.json({ok:true,growth:r[0].growth,need:seed.need});
 }

 // harvest
 if(plant.growth<seed.need)return bad('아직 다 자라지 않았어요.');
 const done=await sql`UPDATE garden_plants SET harvested_at=NOW() WHERE id=${plant.id} AND student_id=${id} AND harvested_at IS NULL RETURNING id`;
 if(!done.length)return bad('이미 수확했어요.',409);
 const prev=await sql`SELECT COUNT(*)::int AS n FROM garden_harvests WHERE student_id=${id} AND seed_type=${seed.id}`;
 const praise=seed.praises[Math.floor(Math.random()*seed.praises.length)];
 await sql`INSERT INTO garden_harvests(student_id,seed_type,praise) VALUES(${id},${seed.id},${praise})`;
 await sql`INSERT INTO point_ledger(student_id,amount,reason) VALUES(${id},${POINTS.harvest},'harvest')`;
 return NextResponse.json({ok:true,seed:seed.id,praise,isNew:prev[0].n===0,points:POINTS.harvest,collected:(await harvestTotal(id))});
}
