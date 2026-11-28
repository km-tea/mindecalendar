// PTS 도형심리 탐색 — 키워드·판 구조·채점 (학생 화면, 서버, 교사 화면, PDF가 모두 이 파일을 사용)
export type Pole = 'E' | 'I' | 'J' | 'P';
export type Kw = { id: string; text: string; pole: Pole };
const mk = (pole: Pole, words: string[]): Kw[] => words.map((text, i) => ({ id: pole + (i + 1), text, pole }));
export const KEYWORDS: Record<Pole, Kw[]> = {
  E: mk('E', ['신속한', '주도적인', '활동적인', '적극적인', '행동지향적인', '말로 표현', '쾌활한', '활기찬', '사교적인', '표현적인', '다양한 관계', '사람들과 더불어', '외부 적응적인', '다수의', '주목받는']),
  I: mk('I', ['차분한', '진지한', '내면적인', '정적인', '글로 표현', '조심성 있는', '신중한', '침착한', '사색적인', '고요한', '말 수가 적은', '소수의', '절제하는', '반추하는', '개별적인']),
  J: mk('J', ['계획적인', '미리 시작하는', '관리하는', '통제하는', '규칙적인', '일정한', '순서', '마감하는', '조직적인', '확정하는', '체계적인', '목록', '구조화', '절차', '정리정돈']),
  P: mk('P', ['즉흥적인', '여유로운', '낙천적인', '개방적 상태', '임기응변', '변화 가능한 계획', '자유로운', '충동성 있는', '느긋한', '민첩한', '유동적인', '유유자적', '모험심 있는', '유보하는', '마감 전 시작하는']),
};
export const AXES = [
  { n: 1 as const, key: 'axis1' as const, title: '에너지 방향', en: 'Extroversion – Introversion', poles: ['E', 'I'] as [Pole, Pole], color: { E: '#2e8b57', I: '#8cc084' }, tint: '#2e8b57',
    guide: '자신에게 가장 편안한 단어일수록 위쪽에, 편안하지 않은 단어일수록 아래쪽에 놓아요.' },
  { n: 2 as const, key: 'axis2' as const, title: '생활방식', en: 'proJect – adaPtation', poles: ['J', 'P'] as [Pole, Pole], color: { J: '#eba33a', P: '#f6d445' }, tint: '#eba33a',
    guide: '자신에게 가장 편안한 단어일수록 위쪽에, 편안하지 않은 단어일수록 아래쪽에 놓아요.' },
];
export const KW_BY_ID: Record<string, Kw> = Object.fromEntries((Object.values(KEYWORDS).flat()).map(k => [k.id, k]));
export const axisKeywords = (n: 1 | 2): Kw[] => (n === 1 ? [...KEYWORDS.E, ...KEYWORDS.I] : [...KEYWORDS.J, ...KEYWORDS.P]);
export const POLE_LABEL: Record<Pole, string> = { E: '외향', I: '내향', J: '계획', P: '적응' };
export const POLE_EN: Record<Pole, string> = { E: 'Extroversion', I: 'Introversion', J: 'proJect', P: 'adaPtation' };

// 마름모 판: 10줄, 줄마다 칸 수 (총 30칸). 앞 15칸(1~5줄)이 점수 계산 대상, 맨 위 3칸=상위가치, 맨 아래 3칸=하위가치
export const ROWS = [1, 2, 3, 4, 5, 5, 4, 3, 2, 1];
export const CELLS = 30;
export const HALF = 15;
export const TOP_N = 3;
export const UPPER_MIN = 10; // 점수(차이×2)가 이 값 이상이면 대문자. (요청: 10보다 작으면 소문자, 10보다 크면 대문자 → 정확히 10일 때의 기준이므로 필요하면 여기서 조정)
export const SHOW_BLOCK_COLORS = true; // 학생 화면에서 키워드 블록의 지표별 색상(진한/연한 초록, 주황/노랑)을 보여줄지

export type AxisResult = {
  pole: Pole; opposite: Pole; letter: string; score: number; diff: number; counts: Record<string, number>; tieBreak: boolean;
  topKeyword: string; bottomKeyword: string; topThree: string[]; bottomThree: string[];
  persona: { tendency: string; top: string; bottom: string };
};
export type PtsResult = { axis1: AxisResult; axis2: AxisResult; shape: { id: string; name: string; code: string }; x: number; y: number; personaLabels: [string, string] };

export function validateGrid(n: 1 | 2, grid: unknown): grid is string[] {
  if (!Array.isArray(grid) || grid.length !== CELLS) return false;
  const want = new Set(axisKeywords(n).map(k => k.id));
  return grid.every(id => typeof id === 'string' && want.has(id)) && new Set(grid).size === CELLS;
}

export function scoreAxis(n: 1 | 2, grid: string[]): AxisResult {
  const [a, b] = AXES[n - 1].poles;
  const half = grid.slice(0, HALF);
  const ca = half.filter(id => KW_BY_ID[id].pole === a).length, cb = HALF - ca;
  const diff = Math.abs(ca - cb);
  let pole: Pole = ca > cb ? a : b;
  // 차이가 1(점수 2)일 때는 맨 윗칸 키워드의 지표를 따른다 (예: 8:7이어도 맨 위가 소수 지표면 그 지표의 소문자)
  const tieBreak = diff === 1 && KW_BY_ID[grid[0]].pole !== pole;
  if (diff === 1) pole = KW_BY_ID[grid[0]].pole;
  const score = diff * 2;
  const letter = score >= UPPER_MIN ? pole : pole.toLowerCase();
  const opposite = pole === a ? b : a;
  // 페르소나: 반대 지표 키워드 중 가장 위에 놓은 것(행동 경향성) / 그다음(최상위가치) / 가장 아래에 놓은 것(최하위가치)
  const opp = grid.filter(id => KW_BY_ID[id].pole === opposite).map(id => KW_BY_ID[id].text);
  return {
    pole, opposite, letter, score, diff, counts: { [a]: ca, [b]: cb }, tieBreak,
    topKeyword: KW_BY_ID[grid[0]].text, bottomKeyword: KW_BY_ID[grid[CELLS - 1]].text,
    topThree: grid.slice(0, TOP_N).map(id => KW_BY_ID[id].text), bottomThree: grid.slice(CELLS - TOP_N).map(id => KW_BY_ID[id].text),
    persona: { tendency: opp[0] || '', top: opp[1] || '', bottom: opp[opp.length - 1] || '' },
  };
}

const SHAPES: Record<string, { name: string }> = { IJ: { name: '정사각형' }, IP: { name: '타원형' }, EP: { name: '정원형' }, EJ: { name: '삼각형' } };
export function computeResult(g1: string[], g2: string[]): PtsResult {
  const axis1 = scoreAxis(1, g1), axis2 = scoreAxis(2, g2);
  const id = axis1.pole + axis2.pole;
  // 좌표: 가로 = 계획(J) 오른쪽(+) / 적응(P) 왼쪽(−), 세로 = 외향(E) 위(+) / 내향(I) 아래(−)
  const x = (axis2.pole === 'J' ? 1 : -1) * axis2.score, y = (axis1.pole === 'E' ? 1 : -1) * axis1.score;
  return { axis1, axis2, shape: { id, name: SHAPES[id].name, code: `${axis1.letter}${axis2.letter}` }, x, y, personaLabels: [POLE_LABEL[axis1.opposite], POLE_LABEL[axis2.opposite]] };
}
export const monthLabel = (m: string) => `${m.slice(0, 4)}년 ${Number(m.slice(5))}월`;
