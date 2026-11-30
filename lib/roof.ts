// 학생마다 다른 지붕 색: 학급 안에서 학생에게 번호(roof_index)를 주고, 번호마다 서로 다른 색을 씁니다. (최대 36명까지 모두 다른 색)
const TIERS: [number, number][] = [[62, 60], [52, 44], [72, 72]]; // [채도 %, 밝기 %]
export const ROOF_COLORS: string[] = Array.from({ length: 36 }, (_, i) => {
  const hue = Math.round((i * 137.508) % 360);
  const [s, l] = TIERS[i % 3];
  return `hsl(${hue} ${s}% ${l}%)`;
});
export function roofOf(index?: number | null, id = ''): string {
  if (typeof index === 'number' && index >= 0) return ROOF_COLORS[index % ROOF_COLORS.length];
  let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; // 번호가 없는 옛 계정은 임시로 이름표(id) 기준
  return ROOF_COLORS[h % ROOF_COLORS.length];
}
