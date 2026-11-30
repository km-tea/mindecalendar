// 숲 분위기: 앞의 3개는 무료, 뒤의 2개는 포인트로 구매
export const THEMES = [
  { id: 'spring', name: '봄 정원', emoji: '🌸', price: 0 },
  { id: 'forest', name: '초록 숲', emoji: '🌲', price: 0 },
  { id: 'ocean', name: '바다 숲', emoji: '🌊', price: 0 },
  { id: 'autumn', name: '단풍 숲', emoji: '🍁', price: 40 },
  { id: 'winter', name: '눈 내린 숲', emoji: '⛄', price: 60 },
] as const;
export type ThemeId = (typeof THEMES)[number]['id'];
export const THEME_IDS = THEMES.map(t => t.id) as [ThemeId, ...ThemeId[]];
export const themePrice = (id: string) => THEMES.find(t => t.id === id)?.price ?? 0;
