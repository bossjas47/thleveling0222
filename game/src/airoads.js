// ถนนอัตโนมัติ: ประเทศที่ระบบคุม (และผู้เล่นที่เปิด nat.roadAuto) วางถนนเองด้วยคำสั่ง "road" เดิม (civic.js) จึงจ่ายไม้ หิน และติดกติกาเดียวกับผู้เล่น
// ขั้นที่ 1 ถนนสายหลักในเมือง: กากบาทสี่ทิศจากหน้าเมืองหลวง → ประตูเมือง → อาคารสำคัญ (ตลาด โกดัง ท่าเรือ เหมือง ...)
// ขั้นที่ 2 ทางหลวง: เมื่อเมืองโตและของเหลือ ต่อถนนทีละช่วงตามแนวเส้นตรงไปเมืองคู่ค้า (เส้นทางการค้าทางบก) หรือเมืองหลวงเพื่อนบ้านที่ใกล้ที่สุด
//   (รายได้เส้นทางการค้านับถนนใกล้แนวเส้นตรงระหว่างสองเมือง จึงเดินตามแนวนั้น)
// งบ: วางได้ช่วงเดียวทุก ROADS.every วัน และต้องเหลือไม้ หิน เกินเกณฑ์หลังจ่าย · เลี่ยงน้ำ ยอมทำสะพานสั้น ๆ ไม่เกิน ROADS.water ช่องต่อช่วง
// หาแนวด้วย Dijkstra ในกรอบเล็ก ๆ รอบต้นทางกับปลายทาง (ต้นทุนเป็นจำนวนเต็ม ผลเหมือนกันทุกเครื่อง) แล้วตัดเป็นช่วงตรงที่ roadPlan ยอมรับ
// สถานะ: nat.roadP = { at: เวลาที่วางช่วงล่าสุด, n: จำนวนช่วง, no: { เป้า: เวลาที่ลองใหม่ได้ }, k: { ประเทศ: ช่วงทางหลวงที่ถึงแล้ว }, pos: { ประเทศ: [x, y] ปลายทางหลวง }, done: { ประเทศ: 1 } }
import { CFG } from "./config.js";
import { terr } from "./terr.js";
import { hyp } from "./dmath.js";
import { T, passable } from "./world.js";
import { civic, roadPlan, ROAD_MAX, seaRoute } from "./civic.js";
import { onPath } from "./paths.js";
import { relOf } from "./society.js";

const DAY = CFG.DAY;
export const ROADS = {
  every: 3,                     // วันระหว่างการวางแต่ละช่วง
  minPop: 6,                    // เมืองเล็กกว่านี้ยังไม่ทำถนน
  keepWood: 60, keepStone: 30,  // ต้องเหลือไม้ หิน อย่างน้อยเท่านี้หลังจ่ายค่าถนน
  cross: 7,                     // ความยาวกากบาทสายหลักจากเมืองหลวง
  trunkPop: 16, trunkWood: 150, trunkStone: 80,      // ทางหลวงไปเมืองอื่น: เมืองต้องใหญ่และของเหลือเท่านี้
  hop: 30,                      // ทางหลวงคืบทีละเท่านี้ตามแนวเส้นตรง
  water: 8,                     // น้ำรวมต่อช่วงไม่เกินเท่านี้ (สะพานสั้น) เกินนี้ถือว่าไปไม่ได้
  far: 420,                     // เมืองที่ไกลกว่านี้ไม่ต่อทางหลวงไปหา
  retry: 20,                    // เป้าที่ไปไม่ได้ ลองใหม่อีกทีหลังกี่วัน
};
const KEY = ["market", "store", "port", "shipyard", "quarry", "mine", "camp", "tavern", "temple", "smith", "academy"];
export const roadOn = nat => nat.roadAuto !== undefined ? !!nat.roadAuto : !nat.player;
const isGate = b => (b.kind || b.type) === "gate" && !b.gone;

// แนวเดินจาก (sx, sy) ไป (tx, ty) ในกรอบรอบสองจุด: คืนรายการช่องตามลำดับ (รวมต้นและปลาย) หรือ null · ผ่านประตูเมืองของตัวเองได้ อาคารอื่นและภูเขาผ่านไม่ได้
export function route(s, nat, sx, sy, tx, ty) {
  const n = s.world.n, tile = s.world.tile, C = civic(s), m = 14, lim = terr(nat);
  const x0 = Math.max(1, Math.min(sx, tx) - m), y0 = Math.max(1, Math.min(sy, ty) - m), x1 = Math.min(n - 2, Math.max(sx, tx) + m), y1 = Math.min(n - 2, Math.max(sy, ty) + m);
  const w = x1 - x0 + 1, h = y1 - y0 + 1, g = new Int32Array(w * h).fill(-1), from = new Int32Array(w * h).fill(-1), done = new Uint8Array(w * h);
  const cost = (x, y) => {
    const i = y * n + x, q = s.bgrid[i];
    if (q >= 0) { const b = s.buildings[q]; return b.nation === nat.id && isGate(b) ? 12 : -1; }
    if (C.roads[i]) return 1;
    const t = tile[i];
    if (t <= T.WATER) return 90;
    if (!passable(t)) return -1;
    if (onPath(s, i)) return 6;
    if (t === T.FOREST) return 24;
    return hyp(x - nat.cx, y - nat.cy) > lim || x % 3 === 0 || y % 3 === 0 ? 10 : 13;      // ในเมือง: เดินตามช่องตารางที่ไร่และบ้านเว้นไว้เป็นถนน
  };
  const heap = [], key = [];
  const push = (i, f) => { let k = heap.length; heap.push(i); key.push(f); while (k > 0) { const pa = (k - 1) >> 1; if (key[pa] <= f) break; heap[k] = heap[pa]; key[k] = key[pa]; k = pa; } heap[k] = i; key[k] = f; };
  const pop = () => { const top = heap[0], li = heap.pop(), lf = key.pop(), len = heap.length; if (len) { let k = 0; for (;;) { let c = 2 * k + 1; if (c >= len) break; if (c + 1 < len && key[c + 1] < key[c]) c++; if (key[c] >= lf) break; heap[k] = heap[c]; key[k] = key[c]; k = c; } heap[k] = li; key[k] = lf; } return top; };
  const si = (sy - y0) * w + sx - x0, gi = (ty - y0) * w + tx - x0;
  g[si] = 0; push(si, 0);
  while (heap.length) {
    const cur = pop(); if (done[cur]) continue; done[cur] = 1;
    if (cur === gi) break;
    const cx = cur % w, cy = (cur - cx) / w;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const x = cx + dx, y = cy + dy; if (x < 0 || y < 0 || x >= w || y >= h) continue;
      const ni = y * w + x; if (done[ni]) continue;
      const c = cost(x + x0, y + y0); if (c < 0) continue;
      if (dx && dy && (cost(cx + x0, y + y0) < 0 || cost(x + x0, cy + y0) < 0)) continue;      // ไม่เฉียงลอดมุมอาคาร
      const ng = g[cur] + (dx && dy ? Math.floor(c * 141 / 100) + 1 : c);
      if (g[ni] >= 0 && ng >= g[ni]) continue;
      g[ni] = ng; from[ni] = cur; push(ni, ng);
    }
  }
  if (!done[gi]) return null;
  const out = [];
  for (let i = gi; i >= 0; i = from[i]) { out.push((((i - i % w) / w) + y0) * n + i % w + x0); if (i === si) break; }
  return out.reverse();
}

// วางถนนหนึ่งช่วงตามแนว path: 1 = วางแล้ว · 0 = แนวนี้มีถนนครบแล้ว · -1 = ของไม่พอ รอก่อน · -2 = วางไม่ได้ (น้ำกว้าง ติดอาคาร)
function lay(s, api, nat, path) {
  const n = s.world.n, C = civic(s), cov = i => C.roads[i] || s.bgrid[i] >= 0;
  let a = 0; while (a < path.length && cov(path[a])) a++;
  if (a >= path.length) return 0;
  let wet = 0; for (const i of path) if (!C.roads[i] && s.world.tile[i] <= T.WATER) wet++;
  if (wet > ROADS.water) return -2;
  const a0 = a > 0 && C.roads[path[a - 1]] ? a - 1 : a, x = path[a0] % n, y = (path[a0] - x) / n;
  for (let j = Math.min(path.length - 1, a0 + ROAD_MAX - 1); j >= a; j--) {
    const e = path[j]; if (s.bgrid[e] >= 0) continue;
    const ex = e % n, ey = (e - ex) / n, P = roadPlan(s, x, y, ex, ey);
    if (P.err || !(P.land + P.water) || P.water > ROADS.water) continue;
    if (nat.wood - P.wood < ROADS.keepWood || (nat.stone || 0) - P.stone < ROADS.keepStone) return -1;
    return api.command(s, { type: "road", nation: nat.id, x, y, x2: ex, y2: ey }).ok ? 1 : -2;
  }
  return -2;
}
const free = (s, x, y) => { const n = s.world.n; if (x < 1 || y < 1 || x >= n - 1 || y >= n - 1) return false; const i = y * n + x; return s.bgrid[i] < 0 && (passable(s.world.tile[i]) || !!civic(s).roads[i]); };
// ช่องว่างข้างอาคาร (x, y) ที่ใกล้ (px, py) ที่สุด หรือ null
function beside(s, x, y, px, py) {
  let best = null, bd = 1e9;
  for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { if (!free(s, x + dx, y + dy)) continue; const d = hyp(x + dx - px, y + dy - py); if (d < bd) { bd = d; best = [x + dx, y + dy]; } }
  return best;
}
// ช่องว่างที่ใกล้ (x, y) ที่สุดในระยะ r (ไล่วงออกไป ลำดับตายตัว)
function snap(s, x, y, r) {
  for (let d = 0; d <= r; d++) for (let dy = -d; dy <= d; dy++) for (let dx = -d; dx <= d; dx++) if (Math.max(Math.abs(dx), Math.abs(dy)) === d && free(s, x + dx, y + dy)) return [x + dx, y + dy];
  return null;
}
const nearRoad = (s, x, y) => { const C = civic(s), n = s.world.n; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (C.roads[(y + dy) * n + x + dx]) return true; return false; };

// เป้าของถนนในเมือง เรียงตามลำดับที่จะทำ: [รหัสเป้า, x, y]
export function streetTargets(s, nat) {
  const out = [], lim = terr(nat), c = ROADS.cross;
  for (const [k, dx, dy] of [["s", 0, c], ["e", c, 0], ["n", 0, -c], ["w", -c, 0]]) { const p = snap(s, nat.cx + dx, nat.cy + dy, 2); if (p) out.push(["x" + k, p[0], p[1]]); }
  for (const b of s.buildings) if (b.nation === nat.id && isGate(b) && hyp(b.x - nat.cx, b.y - nat.cy) <= lim + 2) { const p = beside(s, b.x, b.y, nat.cx, nat.cy); if (p) out.push(["g" + b.id, p[0], p[1]]); }
  for (const k of KEY) { const b = s.buildings.find(q => q.nation === nat.id && q.type === k && !q.gone && hyp(q.x - nat.cx, q.y - nat.cy) <= lim); if (b) { const p = beside(s, b.x, b.y, nat.cx, nat.cy); if (p) out.push(["b" + b.id, p[0], p[1]]); } }
  return out;
}
// เมืองปลายทางของทางหลวง: คู่ค้าทางบกก่อน แล้วเพื่อนบ้านที่ใกล้ที่สุด
export function trunkTargets(s, nat) {
  const C = civic(s), ok = o => o && o.id !== nat.id && !o.dormant && o.pop > 0 && relOf(s, nat.id, o.id) >= -20 && hyp(o.cx - nat.cx, o.cy - nat.cy) <= ROADS.far, out = [];
  for (const r of C.routes) { const o = r.a === nat.id ? s.nations[r.b] : r.b === nat.id ? s.nations[r.a] : null; if (ok(o) && !seaRoute(s, nat, o) && !out.includes(o)) out.push(o); }
  out.sort((a, b) => a.id - b.id);
  const near = s.nations.filter(o => ok(o) && !out.includes(o)).sort((a, b) => hyp(a.cx - nat.cx, a.cy - nat.cy) - hyp(b.cx - nat.cx, b.cy - nat.cy) || a.id - b.id)[0];
  if (near) out.push(near);
  return out;
}

// ลองวางถนนหนึ่งช่วงให้ประเทศนี้ คืน true ถ้าวางได้ (ไม่ดูรอบเวลา ใช้ในเทสได้)
export function roadStep(s, api, nat) {
  const P = nat.roadP || (nat.roadP = { at: 0, n: 0, no: {}, k: {}, pos: {}, done: {} }), o = snap(s, nat.cx, nat.cy + 1, 2);
  if (!o) return false;
  const built = () => { P.at = s.t; P.n++; return true; };
  for (const [id, x, y] of streetTargets(s, nat)) {
    if (P.no[id] > s.t || nearRoad(s, x, y)) continue;
    const path = route(s, nat, o[0], o[1], x, y), r = path ? lay(s, api, nat, path) : -2;
    if (r === 1) return built();
    if (r === -1) return false;
    if (r === -2) P.no[id] = s.t + ROADS.retry * DAY;
  }
  if (nat.pop < ROADS.trunkPop || nat.wood < ROADS.trunkWood || (nat.stone || 0) < ROADS.trunkStone) return false;
  for (const to of trunkTargets(s, nat)) {
    if (P.done[to.id] || P.no[to.id] > s.t) continue;
    const dist = hyp(to.cx - nat.cx, to.cy - nat.cy), hops = Math.max(1, Math.ceil(dist / ROADS.hop));
    for (let guard = 0; guard < hops + 1; guard++) {
      const k = P.k[to.id] || 0;
      if (k >= hops) { P.done[to.id] = 1; if (nat.player) api.news(s, nat, "merchant", `ทางหลวงจากเมืองเราไปถึง${to.name}แล้ว เดินทางเร็วขึ้นและเส้นทางการค้าทางบกได้กำไรเพิ่ม`, to.cx, to.cy, "ทางหลวงเชื่อมสองเมือง", "good"); break; }
      const from = P.pos[to.id] || o, f = Math.min(1, (k + 1) * ROADS.hop / dist), last = k + 1 >= hops;
      const goal = last ? snap(s, to.cx, to.cy + 1, 3) : snap(s, Math.round(nat.cx + (to.cx - nat.cx) * f), Math.round(nat.cy + (to.cy - nat.cy) * f), 6);
      const path = goal ? route(s, nat, from[0], from[1], goal[0], goal[1]) : null, r = path ? lay(s, api, nat, path) : -2;
      if (r === 1) return built();
      if (r === -1) return false;
      if (r === -2) { P.no[to.id] = s.t + ROADS.retry * DAY; break; }
      P.k[to.id] = k + 1; P.pos[to.id] = goal;       // ช่วงนี้มีถนนครบแล้ว (เราเองหรืออีกฝั่งทำมาบรรจบ) ไปช่วงถัดไป
    }
  }
  return false;
}

// ทุกวัน: ประเทศที่เปิดถนนอัตโนมัติ วางได้ช่วงเดียวทุก ROADS.every วัน
export function dailyRoads(s, api) {
  for (const nat of s.nations) {
    if (nat.dormant || !nat.capital || nat.pop < ROADS.minPop || !roadOn(nat)) continue;
    const P = nat.roadP;
    if (P && P.n && s.t - P.at < ROADS.every * DAY) continue;
    if (nat.wood < ROADS.keepWood + 4 || (nat.stone || 0) < ROADS.keepStone + 4) continue;
    roadStep(s, api, nat);
  }
}
