// ภาพ pixel ทั้งหมดวาดด้วยโค้ด ไม่มีไฟล์รูป: ชุดพื้น 16×16 ตามฤดู สิ่งก่อสร้าง และตัวคน
import { SEASONS, NATIONS } from "./config.js";
import { gradeRGB } from "./grade.js";
import { paintFrame, rampOf, FW, FH, FOOT, COLS } from "./villagerart.js";

export const TS = 16;
export const K = { DEEP: 0, WATER: 1, BEACH: 2, GRASS: 3, FOREST: 4, DESERT: 5, SWAMP: 6, TUNDRA: 7, SNOW: 8, MOUNT: 9, PEAK: 10, ICE: 11, SNOWFOREST: 12, MOUNTSNOW: 13 };
const NK = 14, VAR = 4, FR = 2;

const css = c => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
const sh = (c, k) => [Math.min(255, c[0] * k), Math.min(255, c[1] * k), Math.min(255, c[2] * k)];
const hex = h => gradeRGB(parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16));
function rng(seed) {
  let a = seed | 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function canvas(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
function P(g, x, y, c, w = 1, h = 1) { g.fillStyle = css(c); g.fillRect(x, y, w, h); }
function speck(g, R, c, count) { for (let i = 0; i < count; i++) P(g, Math.floor(R() * TS), Math.floor(R() * TS), c); }

function tree(g, cx, cy, r, leaf, snow) {
  P(g, cx - 2, cy + r + 2, [20, 40, 24], 5, 1);                      // เงาใต้ต้น
  P(g, cx - 1, cy + r - 1, [104, 72, 44], 2, 4); P(g, cx, cy + r - 1, [78, 52, 32], 1, 4);
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    const d2 = dx * dx + dy * dy * 1.25;
    if (d2 > r * r) continue;
    const edge = d2 > (r - 1.2) * (r - 1.2);
    let c = edge ? sh(leaf, 0.55) : dx + dy < -r * 0.5 ? sh(leaf, 1.28) : dx + dy > r * 0.55 ? sh(leaf, 0.76) : leaf;
    if (snow && !edge && dy < -r * 0.15) c = dx + dy < -r * 0.5 ? [250, 252, 255] : [222, 232, 244];
    P(g, cx + dx, cy + dy, c);
  }
}
function peak(g, ax, top, rock, snowTo) {
  for (let y = top; y <= 14; y++) {
    const half = Math.ceil((y - top) * 0.55);
    for (let x = ax - half; x <= ax + half; x++) {
      if (x < 0 || x > 15) continue;
      const left = x <= ax, snow = y < snowTo + (x % 2);
      const c = snow ? (left ? [250, 252, 255] : [206, 218, 234]) : left ? sh(rock, 1.22) : sh(rock, 0.72);
      P(g, x, y, x === ax - half || x === ax + half ? sh(rock, 0.5) : c);
    }
  }
}

function drawTile(g, kind, v, f, season, R) {
  const S = SEASONS[season];
  const fill = c => P(g, 0, 0, c, TS, TS);
  switch (kind) {
    case K.DEEP: case K.WATER: {
      const b = kind === K.DEEP ? [28, 66, 134] : [50, 114, 184];
      fill(b); speck(g, R, sh(b, 0.9), 8);
      for (let i = 0; i < 3; i++) {
        const x = (Math.floor(R() * 12) + f * 2) % 13, y = 2 + Math.floor(R() * 12);
        P(g, x, y, sh(b, 1.3), 3, 1); P(g, x + 1, y + 1, sh(b, 0.82), 2, 1);
      }
      break;
    }
    case K.ICE: {
      fill([196, 222, 236]); speck(g, R, [226, 240, 248], 10);
      let x = Math.floor(R() * 10), y = Math.floor(R() * 6);
      for (let i = 0; i < 7; i++) { P(g, x, y, [150, 190, 214]); x += R() < 0.6 ? 1 : 0; y += 1; }
      break;
    }
    case K.BEACH:
      fill([222, 205, 150]); speck(g, R, [200, 182, 128], 12); speck(g, R, [238, 226, 180], 8);
      if (v === 1) { P(g, 5, 9, [246, 240, 232], 2, 1); P(g, 5, 10, [214, 170, 160]); }
      break;
    case K.GRASS: {
      const b = S.grass; fill(b); speck(g, R, sh(b, 0.86), 12); speck(g, R, sh(b, 1.12), 8);
      for (let i = 0; i < 2 + v % 2; i++) {
        const x = 1 + Math.floor(R() * 13), y = 2 + Math.floor(R() * 12), c = sh(b, 0.7);
        P(g, x, y, c); P(g, x + 1, y - 1, c); P(g, x + 2, y, c);
      }
      if (season === 0 && v < 2) { const x = 2 + Math.floor(R() * 12), y = 2 + Math.floor(R() * 12); P(g, x, y, v ? [250, 220, 90] : [240, 150, 190]); }
      if (season === 3) speck(g, R, [226, 234, 240], 6);
      break;
    }
    case K.FOREST: case K.SNOWFOREST: {
      const snow = kind === K.SNOWFOREST, leaf = S.forest;
      const ground = snow ? [226, 232, 240] : sh(S.grass, 0.78);
      fill(ground); speck(g, R, sh(ground, 0.88), 10);
      if (v < 2) tree(g, 7 + v, 6, 5, leaf, snow);
      else { tree(g, 4, 4, 3, sh(leaf, 0.92), snow); tree(g, 11, 8, 4, leaf, snow); }
      break;
    }
    case K.DESERT: {
      const b = [218, 190, 118]; fill(b); speck(g, R, sh(b, 1.08), 10);
      for (let i = 0; i < 2; i++) { const x = Math.floor(R() * 9), y = 3 + Math.floor(R() * 10); P(g, x, y, sh(b, 0.84), 5, 1); P(g, x + 5, y + 1, sh(b, 0.84), 2, 1); }
      if (v === 3) { P(g, 8, 6, [74, 130, 70], 2, 6); P(g, 6, 8, [74, 130, 70], 2, 1); P(g, 6, 7, [74, 130, 70]); P(g, 10, 9, [74, 130, 70]); P(g, 9, 6, [50, 96, 52], 1, 6); }
      break;
    }
    case K.SWAMP: {
      const b = [70, 104, 78]; fill(b); speck(g, R, sh(b, 0.85), 12);
      const x = 2 + Math.floor(R() * 6), y = 4 + Math.floor(R() * 6);
      P(g, x, y, [44, 70, 76], 7, 3); P(g, x + 1, y - 1, [44, 70, 76], 5, 5); P(g, x + 2, y, [70, 100, 108], 3, 1);
      P(g, x + 7, y - 3, [120, 140, 70], 1, 4); P(g, x + 7, y - 4, [96, 66, 40], 1, 2);
      break;
    }
    case K.TUNDRA: {
      const b = [152, 162, 142]; fill(b); speck(g, R, sh(b, 0.86), 12);
      P(g, 2 + Math.floor(R() * 10), 3 + Math.floor(R() * 10), [120, 122, 124], 2, 1);
      P(g, Math.floor(R() * 11), Math.floor(R() * 12), [226, 232, 238], 4, 2);
      break;
    }
    case K.SNOW:
      fill([234, 238, 244]); speck(g, R, [212, 222, 236], 10); speck(g, R, [255, 255, 255], 8);
      break;
    case K.MOUNT: case K.MOUNTSNOW: case K.PEAK: {
      const rock = kind === K.MOUNT ? [122, 116, 110] : [150, 150, 158];
      fill(sh(rock, kind === K.MOUNT ? 0.8 : 1.15)); speck(g, R, sh(rock, 0.62), 10);
      const snowTo = kind === K.PEAK ? 9 : kind === K.MOUNTSNOW ? 7 : 0;
      if (v % 2) { peak(g, 4, 6, rock, snowTo); peak(g, 10, 2, rock, snowTo); }
      else peak(g, 7 + (v >> 1), 1, rock, snowTo);
      break;
    }
  }
}

export function buildAtlases() {
  return SEASONS.map((_, season) => {
    const c = canvas(VAR * FR * TS, NK * TS), g = c.getContext("2d");
    for (let k = 0; k < NK; k++) for (let v = 0; v < VAR; v++) for (let f = 0; f < FR; f++) {
      g.save(); g.translate((f * VAR + v) * TS, k * TS);
      g.beginPath(); g.rect(0, 0, TS, TS); g.clip();
      drawTile(g, k, v, f, season, rng(k * 97 + v * 13 + 5));
      g.restore();
    }
    return c;
  });
}
export const tileSrcX = (v, f) => (f * VAR + v) * TS;

/* ---------- สิ่งก่อสร้าง ---------- */
const WALL = [214, 196, 160], STONE = [172, 172, 182], WOODC = [112, 78, 46], DOOR = [70, 46, 28], GLASS = [44, 62, 96];

const PLASTER = [232, 222, 196], TIMBER = [84, 58, 36];

// บ้านโครงไม้ปูนขาวแบบยุคกลาง หลังคาชันสีประจำประเทศ มีปล่องไฟหิน
function house(color) {
  const c = canvas(16, 16), g = c.getContext("2d");
  P(g, 2, 15, [24, 34, 26], 12, 1);
  P(g, 11, 2, STONE, 2, 4); P(g, 12, 2, sh(STONE, 0.7), 1, 4); P(g, 11, 1, sh(STONE, 0.55), 2, 1);
  for (let r = 0; r < 7; r++) {
    const x0 = 7 - r, w = 2 + r * 2, y = 2 + r;
    P(g, x0, y, sh(color, r % 2 ? 0.82 : 1.02), w, 1);
    P(g, 8, y, sh(color, r % 2 ? 0.62 : 0.76), r + 1, 1);
    P(g, x0, y, sh(color, 0.42)); P(g, x0 + w - 1, y, sh(color, 0.42));
  }
  P(g, 1, 9, sh(color, 0.38), 14, 1);
  P(g, 3, 10, PLASTER, 10, 5); P(g, 10, 10, sh(PLASTER, 0.86), 3, 5);
  P(g, 3, 10, TIMBER, 1, 5); P(g, 12, 10, TIMBER, 1, 5); P(g, 3, 14, TIMBER, 10, 1); P(g, 6, 10, TIMBER, 1, 4);
  P(g, 4, 10, TIMBER); P(g, 5, 11, TIMBER); P(g, 4, 13, TIMBER); P(g, 5, 12, TIMBER);
  P(g, 7, 11, DOOR, 2, 4); P(g, 8, 13, [214, 176, 80]);
  P(g, 10, 11, GLASS, 2, 2); P(g, 9, 11, TIMBER, 1, 2); P(g, 12, 11, TIMBER, 1, 2);
  return c;
}
export const HOUSE_WIN = [[10, 11, 2, 2]];

// โกดังไม้ มีถังและลังวางข้าง
function store(color) {
  const c = canvas(16, 16), g = c.getContext("2d"), PLANK = [150, 108, 66], SLATE = [96, 92, 104];
  P(g, 1, 15, [24, 34, 26], 14, 1);
  for (let r = 0; r < 5; r++) { P(g, 6 - r, 3 + r, sh(SLATE, r % 2 ? 0.85 : 1.05), 4 + r * 2, 1); P(g, 8, 3 + r, sh(SLATE, 0.7), 2 + r, 1); }
  P(g, 1, 8, sh(SLATE, 0.5), 14, 1);
  P(g, 2, 9, PLANK, 12, 6);
  for (let x = 2; x < 14; x += 2) P(g, x, 9, sh(PLANK, 0.78), 1, 6);
  P(g, 5, 10, DOOR, 6, 5); P(g, 8, 10, sh(DOOR, 0.6), 1, 5); P(g, 5, 10, sh(color, 0.9), 6, 1);
  P(g, 13, 12, [120, 84, 50], 3, 3); P(g, 13, 13, [60, 60, 66], 3, 1);
  P(g, 0, 12, [176, 140, 86], 3, 3); P(g, 0, 12, sh([176, 140, 86], 0.7), 3, 1); P(g, 1, 13, sh([176, 140, 86], 0.7), 1, 2);
  return c;
}

// ของประดับแฟนตาซีบนพื้น: แถวบนคือภาพกลางวัน แถวล่างคือส่วนที่เรืองแสงตอนกลางคืน
export const DECOR = { STONE: 0, RUIN: 1, FLOWERS: 2, MUSHROOM: 3, CRYSTAL: 4, BONES: 5 };
function decor() {
  const c = canvas(16 * 6, 32), g = c.getContext("2d");
  const at = (i, row, fn) => { g.save(); g.translate(i * 16, row * 16); fn(); g.restore(); };
  const ROCK = [128, 130, 140], RUNE = [110, 240, 255], PALE = [222, 216, 200];
  at(0, 0, () => {
    P(g, 4, 14, [24, 34, 26], 8, 1);
    P(g, 6, 3, ROCK, 4, 11); P(g, 7, 2, ROCK, 2, 1); P(g, 6, 3, sh(ROCK, 1.25), 1, 11); P(g, 9, 3, sh(ROCK, 0.65), 1, 11);
    P(g, 7, 5, RUNE, 2, 1); P(g, 8, 6, RUNE, 1, 2); P(g, 7, 9, RUNE, 1, 2); P(g, 8, 11, RUNE);
  });
  at(0, 1, () => { P(g, 7, 5, RUNE, 2, 1); P(g, 8, 6, RUNE, 1, 2); P(g, 7, 9, RUNE, 1, 2); P(g, 8, 11, RUNE); });
  at(1, 0, () => {
    P(g, 3, 14, [24, 34, 26], 10, 1);
    P(g, 4, 6, PALE, 3, 8); P(g, 6, 6, sh(PALE, 0.7), 1, 8); P(g, 3, 5, PALE, 5, 1); P(g, 3, 13, sh(PALE, 0.8), 5, 1);
    P(g, 5, 4, PALE, 2, 1); P(g, 9, 11, PALE, 3, 3); P(g, 11, 11, sh(PALE, 0.7), 1, 3); P(g, 12, 13, sh(PALE, 0.8), 2, 1);
    P(g, 5, 8, [96, 150, 80]); P(g, 4, 10, [96, 150, 80], 1, 2);
  });
  at(2, 0, () => {
    P(g, 4, 9, [58, 122, 62], 8, 5); P(g, 5, 8, [58, 122, 62], 6, 1); P(g, 4, 13, [40, 92, 48], 8, 1);
    for (const [x, y, col] of [[5, 9, [240, 120, 170]], [8, 8, [250, 220, 90]], [10, 10, [240, 120, 170]], [6, 11, [250, 250, 250]], [9, 12, [250, 220, 90]]]) P(g, x, y, col);
  });
  at(3, 0, () => {
    P(g, 4, 14, [24, 34, 26], 8, 1);
    P(g, 7, 8, [232, 224, 204], 2, 6); P(g, 8, 8, [196, 186, 166], 1, 6);
    P(g, 4, 5, [196, 52, 60], 8, 3); P(g, 5, 4, [196, 52, 60], 6, 1); P(g, 6, 3, [220, 76, 80], 4, 1); P(g, 4, 7, [140, 34, 46], 8, 1);
    P(g, 5, 5, [255, 240, 230]); P(g, 8, 4, [255, 240, 230]); P(g, 10, 6, [255, 240, 230]);
  });
  at(3, 1, () => { P(g, 5, 5, [255, 220, 200]); P(g, 8, 4, [255, 220, 200]); P(g, 10, 6, [255, 220, 200]); });
  const shard = (x, y, h, col) => { P(g, x, y, col, 2, h); P(g, x, y, sh(col, 1.5), 1, h); P(g, x, y - 1, sh(col, 1.5)); P(g, x + 1, y + h - 1, sh(col, 0.6)); };
  at(4, 0, () => { P(g, 3, 14, [24, 34, 26], 10, 1); shard(4, 8, 6, [120, 110, 230]); shard(7, 4, 10, [150, 130, 250]); shard(10, 9, 5, [100, 170, 240]); });
  at(4, 1, () => { P(g, 4, 7, [200, 190, 255], 1, 6); P(g, 7, 3, [220, 210, 255], 1, 10); P(g, 10, 8, [190, 230, 255], 1, 5); });
  at(5, 0, () => {
    const B = [236, 232, 220];
    P(g, 3, 12, B, 9, 1); for (let x = 4; x < 12; x += 2) P(g, x, 8, B, 1, 4); P(g, 4, 7, B, 7, 1);
    P(g, 12, 10, B, 2, 2); P(g, 13, 11, [60, 50, 50]);
  });
  return c;
}

function capital(color) {
  const c = canvas(48, 48), g = c.getContext("2d"), R = rng(77);
  P(g, 5, 44, [30, 40, 30], 38, 2);
  const tower = (x, y, w, h) => {
    P(g, x, y, STONE, w, h); P(g, x + w - 2, y, sh(STONE, 0.75), 2, h); P(g, x, y, sh(STONE, 1.15), 1, h);
    for (let i = 0; i < w; i += 2) P(g, x + i, y - 2, STONE, 1, 2);
    const mid = x + w / 2;
    for (let r = 0; r < 7; r++) { P(g, mid - r * 0.6 - 1, y - 9 + r, sh(color, 1.1), r * 1.2 + 2, 1); P(g, mid, y - 9 + r, sh(color, 0.72), r * 0.6 + 1, 1); }
    P(g, x + (w >> 1) - 1, y + 5, GLASS, 2, 3);
  };
  P(g, 9, 24, STONE, 30, 21); P(g, 9, 44, sh(STONE, 0.6), 30, 1);
  for (let i = 0; i < 40; i++) P(g, 10 + Math.floor(R() * 28), 25 + Math.floor(R() * 18), sh(STONE, R() < 0.5 ? 0.86 : 1.1), 2, 1);
  for (let i = 0; i < 30; i += 3) P(g, 9 + i, 22, STONE, 2, 2);
  tower(4, 20, 8, 25); tower(36, 20, 8, 25); tower(18, 12, 12, 33);
  P(g, 21, 34, DOOR, 6, 11); P(g, 22, 33, DOOR, 4, 1); P(g, 21, 34, sh(DOOR, 0.6), 1, 11); P(g, 24, 36, sh(DOOR, 1.5), 1, 9);
  for (const x of [13, 32]) { P(g, x, 27, sh(color, 1.1), 3, 7); P(g, x + 2, 27, sh(color, 0.7), 1, 7); P(g, x + 1, 34, sh(color, 1.1)); }
  P(g, 23, 0, [60, 50, 40], 1, 5); P(g, 24, 0, sh(color, 1.2), 4, 3);
  return c;
}
export const CAPITAL_WIN = [[7, 25, 2, 3], [39, 25, 2, 3], [23, 17, 2, 3]];

function farms() {
  // ระยะ 0–3 ของพืช และแถวสุดท้ายคือไร่ในฤดูหนาว
  const c = canvas(16 * 5, 16), R = rng(31);
  const g = c.getContext("2d"), soil = [122, 86, 54];
  for (let st = 0; st < 5; st++) {
    g.save(); g.translate(st * 16, 0);
    P(g, 0, 0, soil, 16, 16);
    for (let y = 2; y < 16; y += 3) P(g, 0, y, sh(soil, 0.72), 16, 1);
    for (let y = 1; y < 16; y += 3) for (let x = (y % 2); x < 16; x += 2) {
      if (st === 1) P(g, x, y, [96, 170, 70]);
      if (st === 2) { P(g, x, y, [70, 150, 60]); P(g, x, y - 1, [110, 190, 80]); }
      if (st === 3) { P(g, x, y, [96, 150, 60]); P(g, x, y - 1, [232, 196, 72]); }
    }
    if (st === 4) for (let i = 0; i < 40; i++) P(g, Math.floor(R() * 16), Math.floor(R() * 16), [232, 238, 244]);
    P(g, 0, 0, sh(soil, 0.55), 16, 1); P(g, 0, 15, sh(soil, 0.55), 16, 1); P(g, 0, 0, sh(soil, 0.55), 1, 16); P(g, 15, 0, sh(soil, 0.55), 1, 16);
    g.restore();
  }
  return c;
}
function site() {
  const c = canvas(16 * 3, 16), g = c.getContext("2d");
  for (let st = 0; st < 3; st++) {
    g.save(); g.translate(st * 16, 0);
    P(g, 2, 13, [136, 104, 70], 12, 2);
    for (const x of [3, 12]) P(g, x, 5, WOODC, 1, 9);
    P(g, 3, 5, WOODC, 10, 1);
    if (st > 0) P(g, 4, 10, WALL, 8, 3);
    if (st > 1) { P(g, 4, 7, WALL, 8, 3); P(g, 3, 5, sh(WOODC, 1.3), 10, 1); }
    g.restore();
  }
  return c;
}

/* ---------- ตัวคน 8×12 ---------- */
const SKIN = [236, 188, 148], HAIRS = [[52, 38, 30], [150, 96, 48], [214, 180, 96]], PANTS = [58, 52, 70], SHOE = [34, 28, 28];

// หน้าตาประชากรตามสาย (ลำดับตรงกับ NATIONS): สีผิว สีผม และจุดเด่นของเผ่า
const RACES = [
  { skin: [196, 204, 190], hairs: [[40, 30, 52], [70, 52, 90], [200, 200, 210]], eye: [150, 70, 220] },                  // เนโครแมนเซอร์: ซีดเซียว ตาม่วง
  { shadow: true },                                                                                                       // เงา: เป็นเงาทั้งตัว
  { skin: [206, 170, 150], hairs: [[40, 30, 44], [90, 40, 60], [220, 220, 235]], horns: [44, 34, 52], tail: true, eye: [190, 120, 255] },   // ปีศาจ: เขาดำ หาง ตาม่วง
  { skin: [176, 200, 120], hairs: [[60, 80, 40], [90, 70, 110], [40, 50, 40]], antenna: true, eye: [20, 20, 20] },        // โรคระบาด: ชาวแมลง
  { skin: [206, 232, 246], hairs: [[236, 244, 252], [170, 210, 236], [200, 200, 230]], pointy: true, eye: [40, 110, 200] }, // น้ำแข็ง: เอลฟ์
  { skin: [214, 96, 64], hairs: [[30, 20, 20], [70, 24, 16], [250, 180, 60]], horns: [50, 30, 30], eye: [255, 226, 90] },  // ไฟ: อสูรเขาสั้น
  { skin: [204, 178, 96], hairs: [[120, 90, 40], [80, 110, 70], [230, 210, 140]], horns: [246, 236, 200], long: true, tail: true, eye: [200, 40, 30] }, // มังกร
];
const BONE = [226, 220, 200];
// ภาพ 10×14: ตัวคนอยู่ที่ (1,2) เว้นขอบไว้ให้หู เขา และหาง
function person(color, sex, frame, hair, child, race, undead) {
  const c = canvas(10, 14), g = c.getContext("2d"), R = RACES[race] || {};
  const SK = undead ? BONE : R.skin || SKIN, H = undead ? BONE : (R.hairs || HAIRS)[hair];
  g.translate(1, 2);
  const top = child ? 3 : 0;                                     // เด็กตัวเตี้ยกว่า
  P(g, 2, top, H, 4, 1); P(g, 1, top + 1, H, 6, 1);
  P(g, 1, top + 2, SK, 6, 3); P(g, 1, top + 2, H); P(g, 6, top + 2, H);
  if (sex === "F" && !undead) { P(g, 1, top + 3, H, 1, child ? 2 : 3); P(g, 6, top + 3, H, 1, child ? 2 : 3); }
  const eye = undead ? [30, 24, 40] : R.eye || [40, 30, 30];
  P(g, 2, top + 3, eye); P(g, 5, top + 3, eye);
  const by = top + 5, bh = child ? 2 : 4;
  if (undead) { P(g, 3, by, BONE, 2, bh); for (let y = by; y < by + bh; y += 2) P(g, 1, y, BONE, 6, 1); P(g, 3, top + 4, [30, 24, 40], 2, 1); }
  else { P(g, 1, by, color, 6, bh); P(g, 5, by, sh(color, 0.72), 2, bh); P(g, 0, by, sh(color, 0.85), 1, 1); P(g, 7, by, sh(color, 0.6), 1, 1); }
  P(g, 0, by + 1, SK, 1, child ? 1 : 2); P(g, 7, by + 1, sh(SK, 0.85), 1, child ? 1 : 2);
  if (!child && !undead) P(g, 1, by + 3, sh(color, 0.5), 6, 1);
  const ly = by + bh, lh = 12 - ly, PA = undead ? BONE : PANTS, SH = undead ? sh(BONE, 0.7) : SHOE;
  if (frame === 0) { P(g, 2, ly, PA, undead ? 1 : 2, lh); P(g, undead ? 5 : 4, ly, sh(PA, 0.8), undead ? 1 : 2, lh); P(g, 2, 11, SH, 2, 1); P(g, 4, 11, SH, 2, 1); }
  else { P(g, 1, ly, PA, undead ? 1 : 2, lh); P(g, 5, ly, sh(PA, 0.8), undead ? 1 : 2, lh - 1); P(g, 1, 11, SH, 2, 1); P(g, 5, 10, SH, 2, 1); }
  if (!undead) {
    if (R.ears) { P(g, 1, top - 1, H); P(g, 6, top - 1, H); P(g, 1, top - 2, sh(H, 0.8)); P(g, 6, top - 2, sh(H, 0.8)); }
    if (R.tail) { P(g, -1, by + bh - 1, R.long ? SK : H, 1, 1); P(g, -1, by + bh - 2, R.long ? sh(SK, 0.8) : H, 1, 1); if (R.long) P(g, 8, by + bh, SK, 1, 1); }
    if (R.antenna) { P(g, 2, top - 1, [30, 40, 20]); P(g, 5, top - 1, [30, 40, 20]); P(g, 1, top - 2, [30, 40, 20]); P(g, 6, top - 2, [30, 40, 20]); }
    if (R.pointy) { P(g, 0, top + 3, SK); P(g, 7, top + 3, sh(SK, 0.85)); }
    if (R.horns) { P(g, 1, top - 1, R.horns); P(g, 6, top - 1, R.horns); if (R.long) { P(g, 0, top - 2, R.horns); P(g, 7, top - 2, R.horns); } }
  }
  if (R.shadow && !undead) {                                     // เงา: ย้อมทั้งตัวเป็นเงาดำอมม่วง ขอบสว่างนิด ตาเรืองแสง ขาเป็นควัน
    g.setTransform(1, 0, 0, 1, 0, 0);
    const img = g.getImageData(0, 0, 10, 14), d = img.data;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { const l = (d[i] + d[i + 1] + d[i + 2]) / 765; d[i] = 14 + l * 30; d[i + 1] = 12 + l * 26; d[i + 2] = 30 + l * 60; }
    g.putImageData(img, 0, 0); g.translate(1, 2);
    P(g, 2, top + 3, [170, 190, 255]); P(g, 5, top + 3, [170, 190, 255]);
    g.clearRect(frame ? 2 : 3, 11, 1, 1); g.clearRect(frame ? 5 : 4, 10, 1, 1); g.clearRect(1, 11, 1, 1);
  }
  return c;
}


/* ---------- ชาวบ้านชุดใหม่ (ท่าทางจาก gonna5): ทาสีทีละเฟรมเมื่อถูกขอครั้งแรก แล้วเก็บไว้ ----------
   เสื้อเป็นสีชาติ ผิว ผม และลักษณะเผ่าตาม RACES อาชีพดูจากหมวก ผ้ากันเปื้อน ฮู้ด และเครื่องมือ */
export const VIL = { FW, FH, FOOT, COLS };
const vLooks = new Map(), vFrames = new Map();
function vLook(nation, hair, fem, load) {
  const key = `${nation}|${hair}|${fem}|${load}`;
  let L = vLooks.get(key);
  if (!L) {
    const R = RACES[nation] || {}, col = hex(NATIONS[nation].color);
    L = { tunic: rampOf(col), skin: rampOf(R.skin || SKIN), hair: rampOf((R.hairs || HAIRS)[hair]), fem: !!fem, load: load || null,
      eye: R.eye ? rampOf(R.eye) : null, ears: R.ears, tail: R.tail, long: R.long, pointy: R.pointy,
      horns: R.horns ? rampOf(R.horns) : null, antenna: R.antenna, antennaP: rampOf([30, 40, 20]), shadow: R.shadow };
    vLooks.set(key, L);
  }
  return L;
}
/** เฟรมชาวบ้าน FW×FH หันขวา (view 0 = เดินลงจอ, 1 = เดินขึ้นจอ) เท้าอยู่ที่ FOOT */
export function villagerFrame(nation, job, hair, fem, age, view, col, load) {
  const key = `${nation}|${job}|${hair}|${fem}|${age}|${view}|${col}|${load || ""}`;
  let c = vFrames.get(key);
  if (c) return c;
  const L = vLook(nation, hair, fem, load), rgba = paintFrame(age === 1 ? "child" : job, hair, view, col, age === 2, null, L);
  if (L.shadow) for (let i = 0; i < rgba.length; i += 4) if (rgba[i + 3] > 200) {   // เผ่าเงา: ย้อมเป็นเงาม่วงดำ ตาเรืองแสง
    const l = (rgba[i] + rgba[i + 1] + rgba[i + 2]) / 765; rgba[i] = 14 + l * 40; rgba[i + 1] = 12 + l * 34; rgba[i + 2] = 34 + l * 80;
  }
  c = canvas(FW, FH); c.getContext("2d").putImageData(new ImageData(rgba, FW, FH), 0, 0);
  vFrames.set(key, c);
  return c;
}

function tools() {
  // เครื่องมือ 5×8 ต่อชิ้น: ขวาน จอบ ค้อน ตะกร้า กระสอบ ท่อนไม้
  const c = canvas(5 * 6, 8), g = c.getContext("2d"), IRON = [176, 182, 194], HANDLE = [128, 92, 56];
  const at = (i, fn) => { g.save(); g.translate(i * 5, 0); fn(); g.restore(); };
  at(0, () => { P(g, 2, 1, HANDLE, 1, 7); P(g, 3, 1, IRON, 2, 3); P(g, 4, 2, sh(IRON, 0.7)); });
  at(1, () => { P(g, 2, 1, HANDLE, 1, 7); P(g, 0, 0, IRON, 3, 1); P(g, 0, 1, sh(IRON, 0.7)); });
  at(2, () => { P(g, 2, 2, HANDLE, 1, 6); P(g, 1, 0, IRON, 3, 2); P(g, 3, 1, sh(IRON, 0.7)); });
  at(3, () => { P(g, 0, 4, [178, 136, 78], 5, 3); P(g, 0, 7, [128, 92, 56], 5, 1); P(g, 1, 3, [200, 70, 70]); P(g, 3, 3, [120, 170, 70]); });
  at(4, () => { P(g, 0, 3, [196, 168, 120], 4, 4); P(g, 1, 2, [150, 120, 80], 2, 1); P(g, 3, 4, [160, 134, 92], 1, 3); });
  at(5, () => { P(g, 0, 4, [134, 94, 54], 5, 2); P(g, 0, 4, [196, 160, 110], 1, 2); P(g, 1, 6, [100, 68, 40], 4, 1); });
  return c;
}
export const TOOL = { wood: 0, farm: 1, build: 2, forage: 3, food: 4, log: 5 };

export function buildSprites() {
  const nations = NATIONS.map(n => {
    const col = hex(n.color), people = {};
    const race = NATIONS.indexOf(n);
    for (const sex of ["M", "F"]) for (let f = 0; f < 2; f++) for (let h = 0; h < 3; h++) for (let ch = 0; ch < 2; ch++)
      people[`${sex}${f}${h}${ch}`] = person(col, sex, f, h, !!ch, race);
    for (let f = 0; f < 2; f++) people[`U${f}`] = person(col, "M", f, 0, false, race, true);
    return { house: house(col), store: store(col), capital: capital(col), people };
  });
  return { nations, farms: farms(), site: site(), tools: tools(), decor: decor() };
}
