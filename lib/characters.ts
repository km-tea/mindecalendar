// 마음 숲 캐릭터 설정 (이미지: public/characters/{type}_{stage}.webp)
// 진화 기준: Lv1~3은 레벨당 30번, Lv4~6은 40번, Lv7~8은 50번 기록 (Lv1→2:30, 2→3:30, 3→4:30, 4→5:40, 5→6:40, 6→7:40, 7→8:50)
export const LEVEL_COSTS = [30, 30, 30, 40, 40, 40, 50]; // 각 단계에서 다음 단계로 가는 데 필요한 기록 수
export const THRESHOLDS = LEVEL_COSTS.reduce<number[]>((a, c) => [...a, a[a.length - 1] + c], [0]); // [0,30,60,90,130,170,210,260]
export const DAILY_RECORD_LIMIT = 2; // 하루에 남길 수 있는 마음 기록(진화에 반영되는 기록) 수
export const MAX_STAGE = 8;
export const CHARACTER_TYPES = [
  { id: 'adventure', name: '모험 병아리', desc: '새로운 하루가 늘 궁금해요' },
  { id: 'dreamer', name: '꿈꾸는 곰', desc: '포근하고 느긋한 친구예요' },
  { id: 'funny', name: '웃음 토끼', desc: '웃음이 폴짝폴짝 자라요' },
  { id: 'heart', name: '따뜻한 고양이', desc: '마음을 살뜰히 살펴 줘요' },
  { id: 'detective', name: '탐정 강아지', desc: '마음 속 이야기를 잘 찾아요' },
  { id: 'science', name: '과학자 파랑새', desc: '하늘 높이 생각을 날려요' },
] as const;
export type CharacterId = (typeof CHARACTER_TYPES)[number]['id'];
export const isCharacterId = (v: unknown): v is CharacterId => CHARACTER_TYPES.some(c => c.id === v);
export const stageOf = (count: number) => { const c = Math.max(0, count); let st = 1; for (let i = 1; i < THRESHOLDS.length; i++) if (c >= THRESHOLDS[i]) st = i + 1; return Math.min(MAX_STAGE, st); };
export const charImg = (type: string, stage: number) => `/characters/${type}_${Math.min(MAX_STAGE, Math.max(1, stage))}.webp`;
export const charName = (type?: string | null) => CHARACTER_TYPES.find(c => c.id === type)?.name || '';
// 다음 진화까지 남은 기록 횟수 (최고 단계면 null)
export const untilNext = (count: number) => { const st = stageOf(count); return st >= MAX_STAGE ? null : THRESHOLDS[st] - Math.max(0, count); };
// 현재 단계 안에서의 진행률(0~1)
export const levelProgress = (count: number) => { const st = stageOf(count); if (st >= MAX_STAGE) return 1; const a = THRESHOLDS[st - 1], b = THRESHOLDS[st]; return Math.min(1, Math.max(0, (count - a) / (b - a))); };
