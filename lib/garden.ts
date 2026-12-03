// 씨앗 키우기 — 씨앗/열매 목록, 포인트·성장 규칙 (서버와 화면이 함께 사용)
export const POINTS = { daily: 20, welcome: 10, harvest: 5 }; // 마음 기록 1번마다 +20(하루 최대 2번), 처음 시작 +10, 수확 +5
export const STREAK_BONUS: Record<number, number> = { 3: 5, 7: 10, 14: 20, 21: 20, 30: 30 }; // 연속 기록(주말 제외) 보너스
// [보름에 열매 한 종류] 밭은 1칸(한 번에 한 종류). 열매가 열리려면 성장 44가 필요하고 하루 최대 +4(물1+햇빛1+거름2) →
// 학교 가는 날마다 모두 챙기면 11일 ≈ 달력으로 보름(주말 제외). 돌봄 비용은 하루 7점(물2+햇빛2+거름3)이라 열매 하나에 약 77점이 들고,
// 매일 기록하면 보름 동안 약 110~125점을 받으므로 '기록·돌봄을 꾸준히 하면 보름에 한 종류'가 되도록 맞춰져 있어요(남는 포인트로 비싼 씨앗을 사요).
export const GROW_NEED = 44;
export const GROW_DAYS = 11;
export const CARE = {
  water: { label: '물 주기', emoji: '💧', cost: 2, growth: 1, col: 'last_water_on' },
  fert: { label: '거름 주기', emoji: '🌱', cost: 3, growth: 2, col: 'last_fert_on' },
  sun: { label: '햇빛 비추기', emoji: '☀️', cost: 2, growth: 1, col: 'last_sun_on' },
} as const;
export type CareKind = keyof typeof CARE;
export const STAGE_NAMES = ['씨앗', '새싹', '쑥쑥 자라는 중', '꽃이 활짝', '열매가 열렸어요!'];
export const PLOT_UNLOCKS = [0]; // 밭은 1칸 — 한 번에 한 종류만 키워서 보름에 한 종류씩 수확해요

export type Seed = { id: string; name: string; fruit: string; cost: number; need: number; flower: string; praises: [string, string, string] };
export const SEEDS: Seed[] = [
  { id: 'strawberry', name: '딸기', fruit: '딸기', cost: 0, need: GROW_NEED, flower: '#ffffff', praises: ['꾸준히 돌본 마음이 빨갛게 익었어요!', '오늘도 나를 챙긴 네가 정말 멋져요.', '작은 정성이 모여 달콤한 열매가 됐어요.'] },
  { id: 'tomato', name: '토마토', fruit: '토마토', cost: 0, need: GROW_NEED, flower: '#ffe04a', praises: ['포기하지 않고 돌본 네 끈기가 대단해요!', '천천히 자라도 괜찮아요. 너는 잘 자라고 있어요.', '매일 마음을 살핀 네가 자랑스러워요.'] },
  { id: 'carrot', name: '당근', fruit: '당근', cost: 0, need: GROW_NEED, flower: '#ffffff', praises: ['보이지 않는 곳에서도 자라는 건 너 같아요!', '기다릴 줄 아는 네 마음이 참 단단해요.', '꾸준함이 이렇게 큰 당근이 되었네요.'] },
  { id: 'corn', name: '옥수수', fruit: '옥수수', cost: 10, need: GROW_NEED, flower: '#ffd36b', praises: ['알알이 맺힌 건 네가 쌓아 온 하루하루예요.', '한 걸음씩 걸어온 네가 멋져요!', '오늘의 너에게 박수를 보내요.'] },
  { id: 'sunflower', name: '해바라기', fruit: '해바라기', cost: 10, need: GROW_NEED, flower: '#ffd23f', praises: ['너는 주변을 환하게 비추는 사람이에요.', '해를 바라보듯 꾸준히 너를 바라봐 줬어요.', '밝게 웃는 네가 우리 반의 햇살이에요.'] },
  { id: 'watermelon', name: '수박', fruit: '수박', cost: 20, need: GROW_NEED, flower: '#fff6a3', praises: ['오래 기다린 만큼 속이 꽉 찼어요!', '끝까지 해낸 너, 정말 대단해요.', '시원한 열매처럼 마음도 시원해지길 바라요.'] },
  { id: 'grape', name: '포도', fruit: '포도', cost: 20, need: GROW_NEED, flower: '#d9c4ff', praises: ['하루하루가 송이송이 모였어요.', '함께 있으면 더 달콤한 법! 너도 소중한 한 알이에요.', '꾸준히 마음을 돌본 네가 참 든든해요.'] },
  { id: 'apple', name: '사과', fruit: '사과', cost: 25, need: GROW_NEED, flower: '#ffc4d6', praises: ['오래 걸려도 끝내 열매 맺는 너를 응원해요.', '네가 쏟은 정성은 하나도 사라지지 않았어요.', '빨갛게 익은 사과처럼 네 마음도 반짝여요.'] },
  { id: 'peach', name: '복숭아', fruit: '복숭아', cost: 25, need: GROW_NEED, flower: '#ffb3c7', praises: ['부드러운 마음을 가진 네가 참 좋아요.', '천천히, 그래도 꾸준히 — 정말 잘했어요!', '오늘도 나를 아껴 준 너에게 고마워요.'] },
  { id: 'tangerine', name: '귤', fruit: '귤', cost: 30, need: GROW_NEED, flower: '#ffffff', praises: ['가장 오래 기다린 열매예요. 정말 최고예요!', '끝까지 돌본 네 정성이 노랗게 빛나요.', '이 열매는 너의 끈기가 만든 보물이에요.'] },
];
export const SEED_BY_ID: Record<string, Seed> = Object.fromEntries(SEEDS.map(s => [s.id, s]));
export const stageOfPlant = (growth: number, need: number) => (growth <= 0 ? 0 : growth >= need ? 4 : growth / need < 0.34 ? 1 : growth / need < 0.67 ? 2 : 3);
export const plotCount = (harvests: number) => PLOT_UNLOCKS.filter(n => harvests >= n).length;
export const growDays = (_s?: Seed) => GROW_DAYS; // 매일 물·거름·햇빛을 모두 줄 때 걸리는 날 수
