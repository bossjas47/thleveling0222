// สร้างโลกจากรหัสโลก ไม่แตะ DOM เพื่อให้ย้ายไปรันบนเซิร์ฟเวอร์ได้ภายหลัง
import { CFG, NATIONS, SEASONS } from "./config.js";

export const T = { DEEP: 0, WATER: 1, BEACH: 2, GRASS: 3, FOREST: 4, DESERT: 5, SWAMP: 6, TUNDRA: 7, SNOW: 8, MOUNT: 9, PEAK: 10 };
export const passable = t => t >= T.BEACH && t <= T.SNOW;
export const buildable = t => t === T.GRASS || t === T.BEACH || t === T.DESERT || t === T.TUNDRA;

export function hash(x, y, s) {
  let h = (x * 374761393 + y * 668265263 + s * 1274126177) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export function vnoise(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y, s, oct) {
  let sum = 0, amp = 0.5, norm = 0;
  for (let i = 0; i < oct; i++) { sum += amp * vnoise(x, y, s + i * 17); norm += amp; x *= 2; y *= 2; amp *= 0.5; }
  return sum / norm;
}

export function generateWorld(seed = CFG.SEED, n = CFG.N) {
  const f = n / 64, SEA = CFG.SEA;
  const elev = new Float32Array(n * n), temp = new Float32Array(n * n), moist = new Float32Array(n * n);
  const tile = new Uint8Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const nx = x / n * 2 - 1, ny = y / n * 2 - 1, i = y * n + x;
    const d = Math.max(Math.abs(nx), Math.abs(ny));
    const e = fbm(x / n * f, y / n * f, seed, 6) * 1.15 + 0.06 - 0.5 * Math.pow(d, 3);
    const m = fbm(x / n * f * 1.3 + 40, y / n * f * 1.3 + 40, seed + 999, 4);
    const t = 0.12 + 0.78 * (y / n) + (fbm(x / n * f + 90, y / n * f + 90, seed + 555, 3) - 0.5) * 0.3
            - Math.max(0, e - 0.55) * 0.9;
    elev[i] = e; moist[i] = m; temp[i] = t;
    let k;
    if (e <= SEA) k = e < 0.33 ? T.DEEP : T.WATER;
    else if (e > 0.83) k = T.PEAK;
    else if (e > 0.73) k = T.MOUNT;
    else if (t < 0.2) k = T.SNOW;
    else if (e < SEA + 0.015) k = T.BEACH;
    else if (t < 0.3) k = T.TUNDRA;
    else if (t > 0.68 && m < 0.42) k = T.DESERT;
    else if (m > 0.66 && e < 0.52 && t > 0.45) k = T.SWAMP;
    else if (m > 0.52) k = T.FOREST;
    else k = T.GRASS;
    tile[i] = k;
  }
  const world = { seed, n, elev, temp, moist, tile, base: tile.slice(), caps: [] };   // base = พื้นตอนสร้างโลก ไม่เปลี่ยนตามการตัดป่า (ใช้คิดของเด่นประจำพื้นที่ให้ทุกเครื่องตรงกัน)
  world.caps = placeCapitals(world);
  return world;
}

function placeCapitals(w) {
  const { n, elev, temp, seed } = w, SEA = CFG.SEA;
  const hab = i => elev[i] > SEA + 0.02 && elev[i] < 0.62 && temp[i] > 0.24;
  const woods = (cx, cy) => { let c = 0; for (let y = cy - 15; y <= cy + 15; y += 3) for (let x = cx - 15; x <= cx + 15; x += 3) if (w.tile[y * n + x] === T.FOREST) c++; return c; };   // เมืองหลวงต้องมีป่าใกล้พอให้ตัดไม้
  const step = Math.max(2, n >> 6), mg = Math.round(n * 0.1), cand = [];
  for (let y = mg; y < n - mg; y += step) for (let x = mg; x < n - mg; x += step)
    if (hab(y * n + x) && buildable(w.tile[y * n + x]) && woods(x, y) >= 8) cand.push([x, y]);
  const caps = [cand[Math.floor(hash(1, 2, seed) * cand.length)]];
  while (caps.length < NATIONS.length) {
    let best = null, bestD = -1;
    for (const c of cand) {
      let d = Infinity;
      for (const k of caps) d = Math.min(d, Math.hypot(c[0] - k[0], c[1] - k[1]));
      if (d > bestD) { bestD = d; best = c; }
    }
    caps.push(best);
  }
  return caps;
}

// สีของช่องตามชนิดพื้นและฤดู
export function tileRGB(w, i, season) {
  const k = w.tile[i], e = w.elev[i], t = w.temp[i] + SEASONS[season].dt;
  if (k <= T.WATER) {
    if (t < 0.1) return [196, 222, 236];
    const q = Math.max(0, Math.min(1, (e - 0.2) / (CFG.SEA - 0.2)));
    return [24 + 34 * q, 58 + 72 * q, 122 + 78 * q];
  }
  if (k === T.PEAK) return [238, 240, 245];
  if (k === T.MOUNT) return t < 0.3 ? [205, 210, 218] : [122, 116, 110];
  if (t < 0.2) return [234, 238, 244];
  switch (k) {
    case T.BEACH: return [222, 205, 150];
    case T.TUNDRA: case T.SNOW: return [152, 162, 142];
    case T.DESERT: return [218, 190, 118];
    case T.SWAMP: return [70, 104, 78];
    case T.FOREST: return SEASONS[season].forest;
    default: return SEASONS[season].grass;
  }
}
