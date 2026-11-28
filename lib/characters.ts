// 마음 숲 캐릭터 설정 (이미지: public/characters/{type}_{stage}.webp)
export const EVOLVE_EVERY = 30; // 마음 기록 30회마다 진화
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
export const stageOf = (count: number) => Math.min(MAX_STAGE, 1 + Math.floor(Math.max(0, count) / EVOLVE_EVERY));
export const charImg = (type: string, stage: number) => `/characters/${type}_${Math.min(MAX_STAGE, Math.max(1, stage))}.webp`;
export const charName = (type?: string | null) => CHARACTER_TYPES.find(c => c.id === type)?.name || '';
// 다음 진화까지 남은 기록 횟수 (최고 단계면 null)
export const untilNext = (count: number) => (stageOf(count) >= MAX_STAGE ? null : EVOLVE_EVERY - (count % EVOLVE_EVERY));
