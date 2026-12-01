// 집 내부 꾸미기 — 10×10×10 칸의 방, 가구 목록, 회전·충돌·쌓기 규칙 (서버 검증과 화면이 함께 사용)
export const ROOM = 10;       // 가로·세로·높이(칸)
export const MAX_ITEMS = 40;  // 방에 놓을 수 있는 가구 수
// 상자(Box): [x, y, z, 가로, 세로, 높이, 색]  — 가구 안쪽 좌표(회전 0도 기준)
export type Box = [number, number, number, number, number, number, string];
export type Def = { id: string; name: string; cat: '가구' | '소품' | '벽 장식'; w: number; d: number; h: number; flat?: boolean; surface?: boolean; small?: boolean; wall?: boolean; boxes: Box[] };

const C = { wood: '#cf9f66', woodD: '#a97c4a', cream: '#f4e6c8', orange: '#e2713f', orangeL: '#f2915f', green: '#47855a', leaf: '#3fa756', leaf2: '#5cc16d', white: '#fbfbf8', gray: '#8c929b', black: '#2f343b', red: '#d9534f', yellow: '#f6d445', pink: '#f4a6b8', brown: '#7b4b2a', blue: '#4f8fc7', sky: '#8ed0e2', pot: '#c2703d', purple: '#8e6bbf' };
const leg = (x: number, y: number, h: number): Box => [x, y, 0, 0.25, 0.25, h, C.woodD];

export const DEFS: Def[] = [
  { id: 'sofa', name: '소파', cat: '가구', w: 2, d: 3, h: 2, boxes: [[0, 0, 0, 2, 3, 1, C.orange], [0, 0, 1, 0.6, 3, 1, '#c95d2f'], [0.6, 0, 1, 1.4, 0.5, 0.6, '#c95d2f'], [0.6, 2.5, 1, 1.4, 0.5, 0.6, '#c95d2f'], [0.6, 0.5, 1, 1.4, 2, 0.25, C.orangeL]] },
  { id: 'armchair', name: '1인 소파', cat: '가구', w: 2, d: 2, h: 2, boxes: [[0, 0, 0, 2, 2, 1, C.orange], [0, 0, 1, 0.6, 2, 1, '#c95d2f'], [0.6, 0, 1, 1.4, 0.5, 0.6, '#c95d2f'], [0.6, 1.5, 1, 1.4, 0.5, 0.6, '#c95d2f'], [0.6, 0.5, 1, 1.4, 1, 0.25, C.orangeL]] },
  { id: 'bed', name: '침대', cat: '가구', w: 3, d: 4, h: 2, boxes: [[0, 0, 0, 3, 4, 0.9, C.wood], [0.1, 0.1, 0.9, 2.8, 3.8, 0.35, C.white], [0.1, 1.5, 1.25, 2.8, 2.4, 0.25, C.orange], [0.25, 0.2, 1.25, 1.1, 0.8, 0.28, C.cream], [1.65, 0.2, 1.25, 1.1, 0.8, 0.28, C.cream], [0, 0, 0.9, 3, 0.25, 1.1, C.woodD]] },
  { id: 'desk', name: '책상', cat: '가구', w: 4, d: 2, h: 2, surface: true, boxes: [[0, 0, 1.7, 4, 2, 0.3, C.wood], leg(0.05, 0.05, 1.7), leg(3.7, 0.05, 1.7), leg(0.05, 1.7, 1.7), leg(3.7, 1.7, 1.7), [2.7, 0.15, 0.25, 1.1, 1.7, 1.45, C.woodD]] },
  { id: 'chair', name: '의자', cat: '가구', w: 1, d: 1, h: 2, boxes: [leg(0.05, 0.05, 0.9), leg(0.7, 0.05, 0.9), leg(0.05, 0.7, 0.9), leg(0.7, 0.7, 0.9), [0.05, 0.05, 0.9, 0.9, 0.9, 0.2, C.orange], [0.05, 0.05, 1.1, 0.2, 0.9, 0.9, C.woodD]] },
  { id: 'bookshelf', name: '책장', cat: '가구', w: 2, d: 1, h: 4, surface: true, boxes: [[0, 0, 0, 2, 1, 4, C.wood], ...[0.25, 1.2, 2.15, 3.1].flatMap((z): Box[] => [[0.15, 0.8, z, 0.5, 0.25, 0.7, C.green], [0.7, 0.8, z, 0.5, 0.25, 0.7, C.red], [1.25, 0.8, z, 0.55, 0.25, 0.7, C.blue]])] },
  { id: 'lowshelf', name: '낮은 책장', cat: '가구', w: 3, d: 1, h: 2, surface: true, boxes: [[0, 0, 0, 3, 1, 2, C.wood], ...[0.2, 1.1].flatMap((z): Box[] => [[0.15, 0.8, z, 0.7, 0.25, 0.6, C.blue], [0.95, 0.8, z, 0.7, 0.25, 0.6, C.orange], [1.75, 0.8, z, 0.9, 0.25, 0.6, C.green]])] },
  { id: 'table', name: '탁자', cat: '가구', w: 2, d: 2, h: 1, surface: true, boxes: [[0, 0, 0.75, 2, 2, 0.25, C.wood], leg(0.05, 0.05, 0.75), leg(1.7, 0.05, 0.75), leg(0.05, 1.7, 0.75), leg(1.7, 1.7, 0.75)] },
  { id: 'coffee', name: '좌탁', cat: '가구', w: 3, d: 2, h: 1, surface: true, boxes: [[0, 0, 0.6, 3, 2, 0.3, C.wood], [0.1, 0.1, 0, 0.3, 1.8, 0.6, C.woodD], [2.6, 0.1, 0, 0.3, 1.8, 0.6, C.woodD]] },
  { id: 'rug', name: '러그', cat: '가구', w: 4, d: 3, h: 0, flat: true, boxes: [[0, 0, 0, 4, 3, 0.08, C.orange], [0.35, 0.35, 0.08, 3.3, 2.3, 0.02, '#f6a273']] },
  { id: 'plant', name: '큰 화분', cat: '가구', w: 1, d: 1, h: 2, boxes: [[0.2, 0.2, 0, 0.6, 0.6, 0.5, C.pot], [0.38, 0.38, 0.5, 0.25, 0.25, 1.3, C.leaf], [0.12, 0.4, 0.7, 0.3, 0.2, 0.9, C.leaf2], [0.58, 0.32, 0.9, 0.3, 0.25, 0.8, C.leaf2]] },
  { id: 'floorlamp', name: '스탠드', cat: '가구', w: 1, d: 1, h: 3, boxes: [[0.3, 0.3, 0, 0.4, 0.4, 0.1, C.gray], [0.45, 0.45, 0.1, 0.1, 0.1, 2.0, C.gray], [0.2, 0.2, 2.1, 0.6, 0.6, 0.8, C.yellow]] },
  { id: 'tv', name: '텔레비전', cat: '가구', w: 3, d: 1, h: 2, boxes: [[0, 0, 0, 3, 1, 0.9, C.woodD], [0.25, 0.35, 0.9, 2.5, 0.2, 1.0, C.black], [0.35, 0.55, 1.0, 2.3, 0.03, 0.8, '#5b86ad']] },
  { id: 'wardrobe', name: '옷장', cat: '가구', w: 2, d: 1, h: 4, boxes: [[0, 0, 0, 2, 1, 4, C.wood], [0.12, 0.95, 0.2, 0.8, 0.06, 3.6, C.woodD], [1.08, 0.95, 0.2, 0.8, 0.06, 3.6, C.woodD], [0.82, 1.0, 1.9, 0.08, 0.06, 0.4, C.cream], [1.1, 1.0, 1.9, 0.08, 0.06, 0.4, C.cream]] },
  { id: 'dresser', name: '서랍장', cat: '가구', w: 2, d: 1, h: 2, surface: true, boxes: [[0, 0, 0, 2, 1, 2, C.wood], ...[0.15, 0.7, 1.25].map((z): Box => [0.12, 0.95, z, 1.76, 0.06, 0.5, '#b88a58'])] },
  { id: 'nightstand', name: '협탁', cat: '가구', w: 1, d: 1, h: 1, surface: true, boxes: [[0.08, 0.08, 0, 0.84, 0.84, 0.95, C.wood], [0.15, 0.92, 0.45, 0.7, 0.05, 0.35, '#b88a58']] },
  { id: 'beanbag', name: '빈백', cat: '가구', w: 2, d: 2, h: 1, boxes: [[0.1, 0.1, 0, 1.8, 1.8, 0.7, '#7fb6e6'], [0.35, 0.35, 0.7, 1.3, 1.3, 0.2, '#9cc8ee']] },
  { id: 'piano', name: '피아노', cat: '가구', w: 3, d: 1, h: 3, boxes: [[0, 0, 0, 3, 1, 2.6, C.black], [0.1, 0.5, 1.5, 2.8, 0.5, 0.1, C.white], [0.2, 0.7, 2.0, 2.6, 0.05, 0.5, '#555a63']] },
  { id: 'aquarium', name: '어항', cat: '가구', w: 2, d: 1, h: 2, boxes: [[0, 0, 0, 2, 1, 1, C.wood], [0.1, 0.1, 1, 1.8, 0.8, 0.9, '#aee3ee'], [0.8, 0.35, 1.3, 0.3, 0.2, 0.2, C.orange]] },
  { id: 'toybox', name: '장난감 상자', cat: '가구', w: 2, d: 1, h: 1, boxes: [[0, 0, 0, 2, 1, 0.8, '#e8b04a'], [0, 0, 0.8, 2, 1, 0.15, C.red]] },
  { id: 'stool', name: '스툴', cat: '가구', w: 1, d: 1, h: 1, boxes: [leg(0.15, 0.15, 0.6), leg(0.6, 0.15, 0.6), leg(0.15, 0.6, 0.6), leg(0.6, 0.6, 0.6), [0.1, 0.1, 0.6, 0.8, 0.8, 0.25, C.orange]] },
  { id: 'globe', name: '지구본', cat: '소품', w: 1, d: 1, h: 1, small: true, boxes: [[0.3, 0.3, 0, 0.4, 0.4, 0.1, C.gray], [0.2, 0.2, 0.1, 0.6, 0.6, 0.75, '#3a8fc4'], [0.3, 0.55, 0.3, 0.3, 0.25, 0.3, '#4fae5a']] },
  { id: 'books', name: '책 더미', cat: '소품', w: 1, d: 1, h: 1, small: true, boxes: [[0.1, 0.1, 0, 0.8, 0.7, 0.22, C.red], [0.15, 0.1, 0.22, 0.7, 0.65, 0.22, C.blue], [0.1, 0.15, 0.44, 0.8, 0.7, 0.22, C.green]] },
  { id: 'desklamp', name: '탁상 조명', cat: '소품', w: 1, d: 1, h: 1, small: true, boxes: [[0.25, 0.25, 0, 0.5, 0.5, 0.1, C.gray], [0.45, 0.45, 0.1, 0.1, 0.1, 0.55, C.gray], [0.2, 0.2, 0.65, 0.6, 0.55, 0.3, C.yellow]] },
  { id: 'monitor', name: '컴퓨터', cat: '소품', w: 2, d: 1, h: 1, small: true, boxes: [[0.8, 0.4, 0, 0.4, 0.3, 0.1, C.gray], [0.1, 0.4, 0.1, 1.8, 0.14, 0.9, C.black], [0.18, 0.54, 0.18, 1.64, 0.03, 0.74, '#6ab0d8']] },
  { id: 'minplant', name: '작은 화분', cat: '소품', w: 1, d: 1, h: 1, small: true, boxes: [[0.25, 0.25, 0, 0.5, 0.5, 0.35, C.pot], [0.4, 0.4, 0.35, 0.2, 0.2, 0.5, C.leaf], [0.2, 0.45, 0.45, 0.25, 0.2, 0.4, C.leaf2], [0.55, 0.35, 0.5, 0.25, 0.2, 0.35, C.leaf2]] },
  { id: 'teddy', name: '곰 인형', cat: '소품', w: 1, d: 1, h: 1, small: true, boxes: [[0.22, 0.25, 0, 0.56, 0.5, 0.5, '#b97a4a'], [0.28, 0.28, 0.5, 0.44, 0.44, 0.34, '#c98a58'], [0.25, 0.28, 0.78, 0.14, 0.14, 0.14, '#b97a4a'], [0.61, 0.28, 0.78, 0.14, 0.14, 0.14, '#b97a4a']] },
  { id: 'cushion', name: '쿠션', cat: '소품', w: 1, d: 1, h: 1, small: true, boxes: [[0.15, 0.15, 0, 0.7, 0.7, 0.3, C.pink], [0.3, 0.3, 0.3, 0.4, 0.4, 0.05, '#f7c4d0']] },
  // 벽 장식: w=벽을 따라 길이, h=높이, 두께는 d 만큼 방 안쪽으로 나와요
  { id: 'window', name: '창문', cat: '벽 장식', w: 3, d: 0.15, h: 3, wall: true, boxes: [[0, 0, 0, 3, 0.15, 3, C.white], [0.2, 0.12, 0.2, 2.6, 0.05, 2.6, '#8fd0e0'], [1.4, 0.1, 0.2, 0.2, 0.08, 2.6, C.white], [0.2, 0.1, 1.4, 2.6, 0.08, 0.2, C.white]] },
  { id: 'frame', name: '액자', cat: '벽 장식', w: 2, d: 0.15, h: 2, wall: true, boxes: [[0, 0, 0, 2, 0.15, 2, C.wood], [0.15, 0.12, 0.15, 1.7, 0.05, 1.7, '#2f6f5f'], [0.5, 0.15, 0.7, 1.0, 0.03, 0.15, '#f1c75b'], [0.5, 0.15, 1.05, 1.0, 0.03, 0.15, '#f1c75b']] },
  { id: 'clock', name: '시계', cat: '벽 장식', w: 1, d: 0.15, h: 1, wall: true, boxes: [[0, 0, 0, 1, 0.15, 1, C.white], [0.45, 0.14, 0.5, 0.08, 0.03, 0.35, C.black], [0.5, 0.14, 0.47, 0.3, 0.03, 0.08, C.black]] },
  { id: 'wallshelf', name: '벽 선반', cat: '벽 장식', w: 3, d: 0.7, h: 1, wall: true, boxes: [[0, 0, 0.3, 3, 0.7, 0.12, C.wood], [0.2, 0.1, 0.42, 0.3, 0.5, 0.6, C.red], [0.55, 0.1, 0.42, 0.3, 0.5, 0.5, C.blue], [2.1, 0.15, 0.42, 0.6, 0.4, 0.4, C.green]] },
  { id: 'poster', name: '포스터', cat: '벽 장식', w: 2, d: 0.1, h: 3, wall: true, boxes: [[0, 0, 0, 2, 0.1, 3, '#f4d36b'], [0.3, 0.08, 0.5, 1.4, 0.04, 1.4, '#e2713f'], [0.5, 0.1, 2.1, 1.0, 0.03, 0.3, C.white]] },
];
export const DEF_BY_ID: Record<string, Def> = Object.fromEntries(DEFS.map(d => [d.id, d]));
export const FURNITURE_PRICE = 10; // 가구(소품·벽 장식 포함) 1개를 새로 놓을 때 쓰는 포인트 (치워도 돌려받지 않는 소모형)
export const WALLS = [
  { id: 'sage', name: '연두', c: '#a8c293' }, { id: 'cream', name: '크림', c: '#f1e3c3' }, { id: 'sky', name: '하늘', c: '#a9d0e8' }, { id: 'pink', name: '분홍', c: '#f2c4cf' },
  { id: 'lavender', name: '보라', c: '#cdbfe6' }, { id: 'mint', name: '민트', c: '#b3e0cf' }, { id: 'white', name: '하양', c: '#f4f4ef' }, { id: 'butter', name: '노랑', c: '#f6e39a' },
  { id: 'coral', name: '살구', c: '#f0b29a' }, { id: 'denim', name: '남청', c: '#8fa6c9' }];
export const FLOORS = [
  { id: 'oak', name: '밝은 나무', c: '#f0b36b' }, { id: 'walnut', name: '진한 나무', c: '#a8714a' }, { id: 'light', name: '연한 나무', c: '#f3dcae' }, { id: 'gray', name: '회색', c: '#b9bec6' },
  { id: 'tile', name: '하늘 타일', c: '#d8e8ee' }, { id: 'grass', name: '잔디', c: '#9ccf7a' }, { id: 'white', name: '하양', c: '#f1f1ee' }, { id: 'rose', name: '분홍', c: '#f2c7d0' },
  { id: 'blue', name: '파랑', c: '#b9d4ee' }, { id: 'charcoal', name: '짙은 회색', c: '#5f636c' }];
export const PATTERNS = [{ id: 'plank', name: '마루' }, { id: 'tile', name: '타일' }, { id: 'checker', name: '체크' }, { id: 'plain', name: '민무늬' }] as const;
export type PatternId = (typeof PATTERNS)[number]['id'];
const HEX = /^#[0-9a-fA-F]{6}$/;
export const isWallColor = (v: string) => WALLS.some(w => w.id === v) || HEX.test(v);   // 준비된 색 이름 또는 직접 고른 #rrggbb
export const isFloorColor = (v: string) => FLOORS.some(f => f.id === v) || HEX.test(v);
export const isPattern = (v: string): v is PatternId => PATTERNS.some(p => p.id === v);
export const wallHex = (v: string) => (HEX.test(v) ? v : (WALLS.find(w => w.id === v) || WALLS[0]).c);
export const floorHex = (v: string) => (HEX.test(v) ? v : (FLOORS.find(f => f.id === v) || FLOORS[0]).c);

// 방에 놓인 가구 한 개. 바닥 가구는 x,y,z,r(회전 0~3 = 0·90·180·270도), 벽 장식은 wall('L'|'R'),pos,level
export type Item = { uid: string; t: string; x: number; y: number; z: number; r: number; wall?: 'L' | 'R'; pos?: number; level?: number };

export function dimsOf(t: string, r: number) { const d = DEF_BY_ID[t]; const odd = r % 2 === 1; return { w: odd ? d.d : d.w, d: odd ? d.w : d.d, h: d.h }; }
// 회전한 상자 좌표 (가구 안쪽 좌표)
function rotBox(b: Box, w: number, d: number, r: number): Box {
  const [x, y, z, bw, bd, bh, c] = b;
  if (r === 1) return [d - (y + bd), x, z, bd, bw, bh, c];
  if (r === 2) return [w - (x + bw), d - (y + bd), z, bw, bd, bh, c];
  if (r === 3) return [y, w - (x + bw), z, bd, bw, bh, c];
  return b;
}
// 방 안의 실제 좌표로 바꾼 상자들 (그림 그릴 때 사용)
export function worldBoxes(it: Item): Box[] {
  const def = DEF_BY_ID[it.t]; if (!def) return [];
  if (def.wall) {
    const pos = it.pos ?? 0, lv = it.level ?? 0;
    return def.boxes.map(([x, y, z, w, d, h, c]): Box => (it.wall === 'L' ? [y, pos + x, lv + z, d, w, h, c] : [pos + x, y, lv + z, w, d, h, c]));
  }
  return def.boxes.map(b => { const [x, y, z, w, d, h, c] = rotBox(b, def.w, def.d, it.r); return [it.x + x, it.y + y, it.z + z, w, d, h, c] as Box; });
}

const overlap2 = (a: { x: number; y: number; w: number; d: number }, b: { x: number; y: number; w: number; d: number }) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.d && b.y < a.y + a.d;
export type Settled = { ok: true; items: Item[] } | { ok: false; error: string };

// 규칙: ① 방 밖으로 나가면 안 돼요 ② 가구끼리 겹치면 안 돼요 ③ 책상·탁자·선반 위에는 작은 소품만 올릴 수 있고, 소품은 올려진 높이에 자동으로 맞춰져요
export function settle(list: Item[]): Settled {
  if (list.length > MAX_ITEMS) return { ok: false, error: `가구는 ${MAX_ITEMS}개까지 놓을 수 있어요.` };
  const seen = new Set<string>(); const out: Item[] = [];
  const bigs: { it: Item; x: number; y: number; w: number; d: number; top: number; surface: boolean }[] = [];
  const smalls: { x: number; y: number; w: number; d: number; z: number; h: number }[] = [];
  const flats: { x: number; y: number; w: number; d: number }[] = [];
  const walls: { wall: string; pos: number; level: number; w: number; h: number }[] = [];
  const floorItems = list.filter(i => !DEF_BY_ID[i.t]?.wall), wallItems = list.filter(i => DEF_BY_ID[i.t]?.wall);
  for (const it of list) { if (!DEF_BY_ID[it.t]) return { ok: false, error: '알 수 없는 가구예요.' }; if (seen.has(it.uid)) return { ok: false, error: '같은 가구가 겹쳐 있어요.' }; seen.add(it.uid); }
  // 1) 큰 가구와 러그
  for (const it of floorItems) {
    const def = DEF_BY_ID[it.t]; if (def.small) continue;
    if (![0, 1, 2, 3].includes(it.r) || !Number.isInteger(it.x) || !Number.isInteger(it.y)) return { ok: false, error: '위치가 올바르지 않아요.' };
    const { w, d, h } = dimsOf(it.t, it.r);
    if (it.x < 0 || it.y < 0 || it.x + w > ROOM || it.y + d > ROOM) return { ok: false, error: '방 밖으로 나가요.' };
    const fp = { x: it.x, y: it.y, w, d };
    if (def.flat) { if (flats.some(f => overlap2(f, fp))) return { ok: false, error: '러그끼리는 겹칠 수 없어요.' }; flats.push(fp); out.push({ ...it, z: 0 }); continue; }
    if (bigs.some(b => overlap2(b, fp))) return { ok: false, error: '다른 가구와 겹쳐요.' };
    bigs.push({ it, ...fp, top: h, surface: !!def.surface }); out.push({ ...it, z: 0 });
  }
  // 2) 작은 소품 (가구 위에 올라가요)
  for (const it of floorItems) {
    const def = DEF_BY_ID[it.t]; if (!def.small) continue;
    if (![0, 1, 2, 3].includes(it.r) || !Number.isInteger(it.x) || !Number.isInteger(it.y)) return { ok: false, error: '위치가 올바르지 않아요.' };
    const { w, d, h } = dimsOf(it.t, it.r);
    if (it.x < 0 || it.y < 0 || it.x + w > ROOM || it.y + d > ROOM) return { ok: false, error: '방 밖으로 나가요.' };
    const fp = { x: it.x, y: it.y, w, d }; let z = 0;
    for (const b of bigs) if (overlap2(b, fp)) { if (!b.surface) return { ok: false, error: '여기에는 올려 둘 수 없어요.' }; z = Math.max(z, b.top); }
    if (z + h > ROOM) return { ok: false, error: '천장에 닿아요.' };
    if (smalls.some(s => overlap2(s, fp) && s.z < z + h && z < s.z + s.h)) return { ok: false, error: '다른 소품과 겹쳐요.' };
    smalls.push({ ...fp, z, h }); out.push({ ...it, z });
  }
  // 3) 벽 장식
  for (const it of wallItems) {
    const def = DEF_BY_ID[it.t];
    if (it.wall !== 'L' && it.wall !== 'R') return { ok: false, error: '벽을 골라 주세요.' };
    const pos = it.pos ?? -1, level = it.level ?? -1;
    if (!Number.isInteger(pos) || !Number.isInteger(level) || pos < 0 || level < 0 || pos + def.w > ROOM || level + def.h > ROOM) return { ok: false, error: '벽 밖으로 나가요.' };
    if (walls.some(w => w.wall === it.wall && pos < w.pos + w.w && w.pos < pos + def.w && level < w.level + w.h && w.level < level + def.h)) return { ok: false, error: '다른 벽 장식과 겹쳐요.' };
    walls.push({ wall: it.wall, pos, level, w: def.w, h: def.h }); out.push({ ...it, x: 0, y: 0, z: 0, r: 0 });
  }
  // 입력 순서를 유지
  const byUid = new Map(out.map(o => [o.uid, o]));
  return { ok: true, items: list.map(i => byUid.get(i.uid)!) };
}
export const newUid = () => Math.random().toString(36).slice(2, 9);
