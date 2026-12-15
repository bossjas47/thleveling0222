// กองเรือพลเรือน: อู่ต่อเรือ เรือประมง เรือสินค้า (แนวคิดจาก gonna5 src/rules/naval.js เขียนใหม่ให้เข้ากับโลกจำลองของเรา)
// · เรือเป็นสถานะถาวรใน s.realm.navy (บันทึกไปกับ realm) · ต่อที่อู่ต่อเรือด้วยช่างต่อเรือ (งาน "ship" ของชาวบ้าน)
// · ออกทะเลต้องมีลูกเรือ (ผู้ใหญ่ที่ไม่มีอาชีพนักสู้) ซึ่งหายจากงานบนบกระหว่างอยู่กลางทะเล และกินเสบียงที่ขนขึ้นเรือ
// · แล่นทีละช่องบนน้ำ (น้ำตื้นและน้ำลึก) ตามเส้นทาง A* ที่คิดครั้งเดียวต่อเที่ยว เก็บไว้ในเรือ (ขากลับใช้เส้นเดิมย้อนกลับ)
// · เรือประมงจับปลาจากฝูงปลารายช่องที่ลดลงและฟื้นคืนเองทุกวัน · เรือสินค้าขนของส่วนเกินไปขายเมืองที่มีท่าเรือ ราคาตามของที่เมืองนั้นมี
// ไม่ใช้ตัวสุ่มเลย คณิตใช้แค่ + − × ÷ และ Math.floor/Math.sqrt จึงตรงกันทุกเครื่อง
import { CFG } from "./config.js";
import { T } from "./world.js";
import { GOODS, capacity } from "./economy.js";
import { relOf, relate } from "./society.js";

const DAY = CFG.DAY;
export const NAVAL = {
  kinds: {
    fishing:  { name: "เรือประมง", wood: 50, gold: 20, work: 1200, crew: 2, speed: 0.75, hold: 40, desc: "จับปลาในน่านน้ำรอบท่าเรือ กลับมาส่งอาหารทุกเย็น" },
    merchant: { name: "เรือสินค้า", wood: 120, gold: 60, work: 2400, crew: 3, speed: 1, hold: 120, desc: "ขนของส่วนเกินไปขายเมืองที่มีท่าเรือ ได้ทองตามที่เมืองนั้นขาดแคลน" },
  },
  max: 6,                 // เรือต่อประเทศ (รวมลำที่กำลังต่อ)
  wrights: 3,             // ช่างต่อเรือพร้อมกันได้
  every: 2,               // ขยับเรือทุก 2 นาทีในเกม (ความเร็วคิดเป็นช่องต่อนาที)
  meals: 3,               // มื้อต่อคนต่อวันกลางทะเล (อาหาร 1 ต่อมื้อ เหมือนบนบก)
  hours: [5, 15, 18],     // เรือประมงออกตั้งแต่ 05:00 ถึงก่อน 15:00 และกลับเข้าท่าไม่เกิน 18:00
  fish: { shallow: 20, deep: 30, regrow: 5, catch: 3, every: 30, reach: 18, min: 4 },
  trade: { goods: ["wood", "stone", "food", "iron", "tools"], keep: 0.5, quay: 60, rest: 360, partner: 1.2, reserve: 50, wait: 3 * DAY },
  sea: { cap: 400000, near: 30000 },  // จำนวนช่องที่ A* ค้นได้มากสุด: เส้นทางค้าไกล · เส้นทางใกล้ท่า
};
export const SHIP_KINDS = Object.keys(NAVAL.kinds);
export const SHIP_ST = { build: "กำลังต่อ", moor: "จอดอยู่ที่ท่า", out: "กำลังแล่นออก", fish: "กำลังจับปลา", quay: "เทียบท่าขายของ", back: "กำลังแล่นกลับ" };
const NAMES = ["นางเงือก", "ลมทะเล", "คลื่นทอง", "ดาวเหนือ", "นางนวล", "มัจฉา", "สายรุ้ง", "จันทรา", "มรกต", "ฟ้าคราม", "ทะเลเงิน", "กระแสลม"];

export const navy = s => s.realm.navy || (s.realm.navy = { ships: [], fish: {}, next: 1 });
export const shipsOf = (s, id) => (s.realm && s.realm.navy ? s.realm.navy.ships.filter(q => q.nat === id) : []);
export const hasPort = (s, nat) => s.buildings.some(b => b.nation === nat.id && b.type === "port");
const yardOf = (s, nat) => s.buildings.find(b => b.nation === nat.id && b.type === "shipyard" && !b.broken);
/** มีเรือสินค้าที่ต่อเสร็จแล้วหรือไม่ (เส้นทางการค้าทางเรือได้รายได้เต็มเมื่อมีเรือวิ่งจริง: civic.js) */
export const hasMerchant = (s, id) => !!(s.realm && s.realm.navy && s.realm.navy.ships.some(q => q.nat === id && q.kind === "merchant" && q.st !== "build"));
const water = t => t <= T.WATER;
const adult = (s, p) => (s.t - p.born) / (DAY * CFG.DAYS_PER_SEASON * 4) >= CFG.ADULT_AGE;

/* ---------- ทะเล ---------- */
/** ช่องน้ำข้างอาคาร b ที่เรือจอด (ไล่วงสี่เหลี่ยมรัศมี 1–3 ตามลำดับตายตัว ด้านหน้า/ล่างก่อน เรือจะไม่ถูกอาคารบัง) · -1 = ไม่มี */
export function berth(s, b) {
  const n = s.world.n, tile = s.world.tile;
  for (let r = 1; r <= 3; r++) for (let dy = r; dy >= -r; dy--) for (let dx = -r; dx <= r; dx++) {
    if (Math.max(dx < 0 ? -dx : dx, dy < 0 ? -dy : dy) !== r) continue;
    const x = b.x + dx, y = b.y + dy; if (x < 0 || y < 0 || x >= n || y >= n) continue;
    if (water(tile[y * n + x])) return y * n + x;
  }
  return -1;
}
// ผืนน้ำที่ต่อกัน: ใช้กรองก่อนค้นเส้นทางไกล (ต่างผืนกัน = ไปไม่ถึงแน่นอน) · น้ำในโลกเปลี่ยนได้ทางเดียวคือสะพาน (civic.js)
// และกลับเป็นแผนที่ตั้งต้นตอนเริ่มฤดูกาลใหม่ จึงจำไว้ตามฤดูกาลกับรายการสะพาน ผลเหมือนคำนวณใหม่ทุกครั้งเสมอ
const SEAS = new WeakMap();
function seaLabels(s) {
  const B = (s.realm.civic && s.realm.civic.bridges) || [];
  let sum = 0; for (const i of B) sum = (sum + i) % 1000000007;
  const key = `${s.realm.season || 0}:${B.length}:${sum}`;
  let c0 = SEAS.get(s.world);
  if (c0 && c0.key === key) return c0.L;
  const n = s.world.n, tile = s.world.tile, L = new Int32Array(n * n).fill(-1), q = []; let c = 0;
  for (let i0 = 0; i0 < n * n; i0++) {
    if (L[i0] >= 0 || !water(tile[i0])) continue;
    L[i0] = c; q.push(i0);
    while (q.length) { const j = q.pop(), x = j % n, y = (j / n) | 0;
      if (x > 0 && L[j - 1] < 0 && water(tile[j - 1])) { L[j - 1] = c; q.push(j - 1); }
      if (x < n - 1 && L[j + 1] < 0 && water(tile[j + 1])) { L[j + 1] = c; q.push(j + 1); }
      if (y > 0 && L[j - n] < 0 && water(tile[j - n])) { L[j - n] = c; q.push(j - n); }
      if (y < n - 1 && L[j + n] < 0 && water(tile[j + n])) { L[j + n] = c; q.push(j + n); } }
    c++;
  }
  SEAS.set(s.world, { key, L });
  return L;
}
const seaId = (s, i) => (i < 0 ? -2 : seaLabels(s)[i]);
/** A* บนน้ำ 8 ทิศ (ไม่ตัดมุมแผ่นดิน) จาก a ถึง b · คืนรายการช่องไม่รวมจุดเริ่ม หรือ null · ใช้พื้นที่ทำงานเดียวกับ A* บนบกใน sim.js */
export function seaPath(s, a, b, cap = NAVAL.sea.near) {
  if (a === b) return [];
  const n = s.world.n, tile = s.world.tile;
  if (a < 0 || b < 0 || !water(tile[b]) || seaId(s, a) !== seaId(s, b)) return null;
  const g = s._g, from = s._from, stamp = s._stamp, gen = ++s._gen, tx = b % n, ty = (b / n) | 0;
  const heap = [], hf = [];
  const push = (i, f) => { let k = heap.length; heap.push(i); hf.push(f); while (k > 0) { const pa = (k - 1) >> 1; if (hf[pa] <= f) break; heap[k] = heap[pa]; hf[k] = hf[pa]; k = pa; } heap[k] = i; hf[k] = f; };
  let topF = 0;
  const pop = () => { const top = heap[0], li = heap.pop(), lf = hf.pop(), len = heap.length; topF = hf.length ? hf[0] : lf;
    if (len) { let k = 0; for (;;) { let c = 2 * k + 1; if (c >= len) break; if (c + 1 < len && hf[c + 1] < hf[c]) c++; if (hf[c] >= lf) break; heap[k] = heap[c]; hf[k] = hf[c]; k = c; } heap[k] = li; hf[k] = lf; }
    return top; };
  const h = i => { let dx = i % n - tx, dy = ((i / n) | 0) - ty; if (dx < 0) dx = -dx; if (dy < 0) dy = -dy; return (dx > dy ? dx + 0.41 * dy : dy + 0.41 * dx) * 1.1; };
  g[a] = 0; stamp[a] = gen; from[a] = -1; push(a, h(a));
  let seen = 0;
  while (heap.length && seen++ < cap) {
    const cur = pop();
    if (topF > g[cur] + h(cur) + 0.01) continue;      // ค่าเก่าที่ค้างในกอง (ช่องนี้เจอทางที่สั้นกว่าไปแล้ว)
    if (cur === b) { const path = []; for (let i = b; i !== a; i = from[i]) path.push(i); return path.reverse(); }
    const cx = cur % n, cy = (cur / n) | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const x = cx + dx, y = cy + dy; if (x < 0 || y < 0 || x >= n || y >= n) continue;
      const ni = y * n + x; if (!water(tile[ni])) continue;
      if (dx && dy && (!water(tile[cy * n + x]) || !water(tile[y * n + cx]))) continue;      // ไม่แล่นตัดมุมแผ่นดิน
      const ng = g[cur] + (dx && dy ? 1.41 : 1);
      if (stamp[ni] === gen && ng >= g[ni] - 0.01) continue;      // เผื่อปัดเศษ (g เก็บเป็น float32) ไม่อย่างนั้นช่องเดิมถูกเปิดซ้ำไม่รู้จบ
      g[ni] = ng; stamp[ni] = gen; from[ni] = cur; push(ni, ng + h(ni));
    }
  }
  return null;
}

/* ---------- ฝูงปลา: เก็บเฉพาะช่องที่ถูกจับไปแล้ว (ช่องที่ไม่อยู่ในรายการ = เต็ม) ---------- */
export const fishMax = (s, i) => (s.world.tile[i] === T.DEEP ? NAVAL.fish.deep : NAVAL.fish.shallow);
export const fishAt = (s, i) => { const F = navy(s).fish[i]; return F === undefined ? fishMax(s, i) : F; };
function takeFish(s, i, k) { const F = navy(s).fish, v = fishAt(s, i) - k; F[i] = v; }
// จุดจับปลา: ช่องน้ำในรัศมีรอบท่าที่ปลาเหลือมาก และไม่ไกลนัก ไม่ซ้ำกับเรือลำอื่นของเรา
function fishSpot(s, sh, home) {
  const n = s.world.n, tile = s.world.tile, R = NAVAL.fish.reach, hx = home % n, hy = (home / n) | 0, sea = seaId(s, home);
  const taken = new Set(navy(s).ships.filter(q => q !== sh && q.spot >= 0 && q.st !== "moor").map(q => q.spot)), L = seaLabels(s);
  let best = -1, bv = -1e9;
  for (let y = Math.max(0, hy - R); y <= Math.min(n - 1, hy + R); y++) for (let x = Math.max(0, hx - R); x <= Math.min(n - 1, hx + R); x++) {
    const i = y * n + x; if (!water(tile[i]) || taken.has(i)) continue;
    const f = fishAt(s, i); if (f < NAVAL.fish.min) continue;
    const dx = x - hx, dy = y - hy, v = f - Math.sqrt(dx * dx + dy * dy) * 0.6;
    if (v > bv && L[i] === sea) { bv = v; best = i; }
  }
  return best;
}

/* ---------- ราคาที่เมืองปลายทางรับซื้อ (แนวคิด gonna5 trade.price): ของที่เขามีน้อยเทียบความจุคลัง ยิ่งได้ราคา ---------- */
export function shipPrice(s, buyer, g, seller) {
  const cap = capacity(s, buyer), k = 1.5 - (buyer[g] || 0) / cap, route = seller && s.realm.civic && s.realm.civic.routes.some(r => (r.a === seller.id && r.b === buyer.id) || (r.a === buyer.id && r.b === seller.id));
  return GOODS[g].base * (k < 0.5 ? 0.5 : k > 1.5 ? 1.5 : k) * (route ? NAVAL.trade.partner : 1);
}
// ของที่เหลือพอขาย: เกินครึ่งความจุคลัง และอาหารต้องเหลือพอกิน 10 วัน
function spare(s, nat, g) {
  let keep = capacity(s, nat) * NAVAL.trade.keep;
  if (g === "food") keep = Math.max(keep, nat.pop * 3 * 10);
  if (g === "tools") keep = Math.max(keep, Math.ceil(nat.adults / 3) + 4);
  return Math.max(0, Math.floor((nat[g] || 0) - keep));
}
export const canTrade = (s, a, b) => b && b !== a && !b.dormant && b.pop > 0 && hasPort(s, b) && relOf(s, a.id, b.id) >= -20;
// คู่ค้าที่ดีที่สุด: เมืองที่มีท่าเรือ ไปถึงได้ (ผืนน้ำเดียวกัน) ให้ราคาของที่เรามีเหลือสูงสุดเทียบระยะทาง
export function bestPartner(s, nat, sh) {
  const from = sh.home >= 0 ? sh.home : sh.i, sea = seaId(s, from), n = s.world.n; let best = null, bv = 0;
  for (const o of s.nations) {
    if (!canTrade(s, nat, o) || (sh.bad && sh.bad[o.id] > s.t)) continue;
    const pb = s.buildings.find(b => b.nation === o.id && b.type === "port"), q = pb ? berth(s, pb) : -1;
    if (q < 0 || seaId(s, q) !== sea) continue;
    let v = 0; for (const g of NAVAL.trade.goods) v += Math.min(spare(s, nat, g), NAVAL.kinds[sh.kind].hold) * shipPrice(s, o, g, nat);
    const dx = (q % n) - (from % n), dy = ((q / n) | 0) - ((from / n) | 0); v /= 1 + Math.sqrt(dx * dx + dy * dy) / 200;
    if (v > bv) { bv = v; best = o; }
  }
  return best;
}

/* ---------- ช่างต่อเรือ (งาน "ship" ของชาวบ้าน · sim.js chooseJob เรียก) ---------- */
export function shipJob(s, p, nat, api) {
  const N = s.realm.navy; if (!N || !N.ships.length || (nat.jc.ship || 0) >= NAVAL.wrights) return false;
  const sh = N.ships.find(q => q.nat === nat.id && q.st === "build"); if (!sh) return false;
  const y = s.buildings[sh.yard]; if (!y || y.type !== "shipyard" || y.broken) return false;
  if (!api.goTo(s, p, y.y * s.world.n + y.x, "go")) return false;
  api.setJob(s, p, "ship"); p.bld = y.id;
  return true;
}
/** ช่างต่อเรือทำงานหนึ่งนาที · false = ไม่มีเรือให้ต่อแล้ว (ปล่อยงาน) */
export function shipWork(s, p, rate, api) {
  const sh = navy(s).ships.find(q => q.nat === p.nation && q.st === "build" && q.yard === p.bld); if (!sh) return false;
  sh.prog += rate;
  if (sh.prog >= NAVAL.kinds[sh.kind].work) { launch(s, sh, api); return false; }
  return true;
}
function launch(s, sh, api) {
  const nat = s.nations[sh.nat], y = s.buildings[sh.yard], D = NAVAL.kinds[sh.kind];
  sh.prog = D.work; sh.i = berth(s, y); sh.st = "moor";
  rehome(s, sh);
  if (sh.home >= 0 && sh.home !== sh.i) { const P = seaPath(s, sh.i, sh.home); if (P) { sh.path = P; sh.pi = 0; sh.acc = 0; sh.st = "back"; } else sh.home = sh.i; }
  api.logEvent(s, nat.id, `ต่อ${D.name} "${sh.name}" เสร็จ`);
  if (nat.player) api.news(s, nat, "merchant", `ต่อ${D.name} "${sh.name}" เสร็จแล้ว${sh.auto ? (sh.kind === "fishing" ? " จะออกจับปลาเองทุกเช้า" : " จะขนของส่วนเกินไปขายเอง") : ""}`, y.x, y.y, "ปล่อยเรือลงน้ำ", "good");
}
// ท่าประจำของเรือ: ท่าเรือที่ใกล้อู่ที่สุด (ไม่มีท่าเรือแล้ว ใช้อู่ หรือที่จอดเดิม)
function rehome(s, sh) {
  const n = s.world.n, ref = sh.i >= 0 ? sh.i : 0, rx = ref % n, ry = (ref / n) | 0;
  let best = null, bd = 1e9;
  for (const b of s.buildings) if (b.nation === sh.nat && b.type === "port") { const d = (b.x - rx) * (b.x - rx) + (b.y - ry) * (b.y - ry); if (d < bd) { bd = d; best = b; } }
  if (!best) best = s.buildings[sh.yard] && s.buildings[sh.yard].type === "shipyard" ? s.buildings[sh.yard] : null;
  sh.port = best ? best.id : -1; sh.home = best ? berth(s, best) : sh.i;
}

/* ---------- ลูกเรือ ---------- */
function board(s, sh, api) {
  const nat = s.nations[sh.nat], k = NAVAL.kinds[sh.kind].crew, n = s.world.n, px = sh.home % n, py = (sh.home / n) | 0;
  const pool = s.people.filter(p => p.alive && p.nation === nat.id && !p.undead && !p.cls && !p.controlled && !p.champ && !p.sea && !p.fixed && !p.carry && !p.atk
    && !(p.post >= 0) && p.order < 0 && p.state !== "sleep" && !(p.sick > s.t) && adult(s, p));
  if (pool.length < k) return false;
  const d = p => (p.x - px) * (p.x - px) + (p.y - py) * (p.y - py);
  pool.sort((a, b) => d(a) - d(b) || a.id - b.id);
  sh.crew = [];
  for (const p of pool.slice(0, k)) { api.release(s, p); p.sea = sh.id; p.state = "idle"; p.path = null; p.wait = 0; if (p.plaza) p.plaza = 0; sh.crew.push(p.id); }
  return true;
}
function ashore(s, sh) {
  const b = s.buildings[sh.port], n = s.world.n, x = b ? b.x : sh.home % n, y = b ? b.y : (sh.home / n) | 0;
  for (const id of sh.crew) { const p = s.people.find(q => q.id === id); if (p && p.sea === sh.id) { delete p.sea; p.x = x + 0.5; p.y = y + 0.5; p.state = "idle"; p.path = null; p.wait = 10; } }
  sh.crew = [];
}
/** เรือที่ไม่ได้อยู่ที่ท่า: ลูกเรือหลุดจากเรือ (เช่น ตาย) ให้ล้างออก */
const aboard = (s, sh) => sh.crew.filter(id => { const p = s.people.find(q => q.id === id); return p && p.alive && p.sea === sh.id; });

/* ---------- ออกเรือ ---------- */
function depart(s, sh, to, path, days, api) {
  const nat = s.nations[sh.nat], need = NAVAL.kinds[sh.kind].crew * NAVAL.meals * days;
  if (nat.food < need + 5 && (sh.kind !== "fishing" || nat.food < 2)) return false;
  if (!board(s, sh, api)) return false;
  const sup = Math.min(need, Math.floor(nat.food)); nat.food -= sup; sh.sup = sup;
  sh.from = sh.i; sh.path = path; sh.pi = 0; sh.acc = 0; sh.st = "out"; sh.to = to;
  return true;
}
function goHome(s, sh) {
  sh.spot = -1;
  if (sh.i === sh.home) { sh.st = "back"; sh.path = []; sh.pi = 0; return; }
  const P = sh.st === "quay" && sh.from >= 0 && sh.path.length ? sh.path.slice(0, -1).reverse().concat([sh.from]) : seaPath(s, sh.i, sh.home, NAVAL.sea.cap);
  sh.st = "back"; sh.path = P || []; sh.pi = 0; sh.acc = 0;
  if (!P) { sh.home = sh.i; }                      // กลับท่าไม่ได้ (เช่น มีสะพานกั้น): ทอดสมอตรงนี้เป็นท่าใหม่
}
function arriveHome(s, sh, api) {
  const nat = s.nations[sh.nat];
  if (sh.load) { nat.food += sh.load; sh.caught = (sh.caught || 0) + sh.load; }
  if (sh.gold) { nat.gold += sh.gold; if (nat.today) nat.today.trade += sh.gold; sh.earned = (sh.earned || 0) + sh.gold; }
  for (const g in sh.cargo) nat[g] = (nat[g] || 0) + sh.cargo[g];
  if (sh.sup) nat.food += sh.sup;
  if (sh.load || sh.gold) sh.trips = (sh.trips || 0) + 1;
  sh.last = sh.kind === "fishing" ? { fish: sh.load || 0 } : sh.last;
  sh.load = 0; sh.gold = 0; sh.cargo = {}; sh.sup = 0; sh.path = []; sh.pi = 0; sh.st = "moor"; sh.spot = -1; sh.to = -1;
  ashore(s, sh);
  if (!sh.auto) sh.task = null;
  sh.rest = s.t + (sh.kind === "merchant" ? NAVAL.trade.rest : 60);
}
// ที่จอดอยู่: ตัดสินใจออกเรือ
function think(s, sh, hour, api) {
  const nat = s.nations[sh.nat], D = NAVAL.kinds[sh.kind];
  if (sh.wait > s.t || sh.rest > s.t) return;
  const task = sh.task ? sh.task.k : sh.auto ? (sh.kind === "fishing" ? "fish" : "trade") : null;
  if (!task || sh.home < 0) return;
  if (task === "fish") {
    if (hour < NAVAL.hours[0] || hour >= NAVAL.hours[1]) return;
    const i = fishSpot(s, sh, sh.home); if (i < 0) { sh.wait = s.t + 120; return; }
    const P = seaPath(s, sh.i, i); if (!P) { sh.wait = s.t + 120; return; }
    if (!depart(s, sh, -1, P, 1, api)) { sh.wait = s.t + 60; return; }
    sh.spot = i; sh.load = 0;
    return;
  }
  const to = sh.task && sh.task.to >= 0 ? s.nations[sh.task.to] : bestPartner(s, nat, sh);
  if (!to || !canTrade(s, nat, to)) { if (sh.task) { sh.task = null; if (nat.player) api.news(s, nat, "merchant", `"${sh.name}" ไปค้าขายที่นั่นไม่ได้แล้ว (ไม่มีท่าเรือหรือความสัมพันธ์แย่เกินไป) จอดรอที่ท่า`, sh.home % s.world.n, (sh.home / s.world.n) | 0, "เรือสินค้ากลับท่า", "bad"); } sh.wait = s.t + 240; return; }
  // ของที่จะขนไป: ราคาดีสุดก่อน
  const cargo = {}; let room = D.hold;
  for (const g of [...NAVAL.trade.goods].sort((a, b) => shipPrice(s, to, b, nat) - shipPrice(s, to, a, nat))) {
    if (room <= 0) break;
    const k = Math.min(room, spare(s, nat, g), Math.max(0, Math.floor(capacity(s, to) - (to[g] || 0))));
    if (k > 0) { cargo[g] = k; room -= k; }
  }
  if (room === D.hold) { sh.wait = s.t + 240; if (sh.task) { sh.task = null; if (nat.player) api.news(s, nat, "merchant", `"${sh.name}" ไม่มีของเหลือพอให้ขาย (เก็บไว้ครึ่งคลังเสมอ) หรือ${to.name}ไม่มีที่เก็บ`, sh.home % s.world.n, (sh.home / s.world.n) | 0, "เรือสินค้าไม่ได้ออก", "bad"); } return; }
  const pb = s.buildings.find(b => b.nation === to.id && b.type === "port"), q = pb ? berth(s, pb) : -1;
  const P = q >= 0 ? seaPath(s, sh.i, q, NAVAL.sea.cap) : null;
  if (!P) { (sh.bad || (sh.bad = {}))[to.id] = s.t + NAVAL.trade.wait; sh.wait = s.t + 60; if (sh.task) { sh.task = null; if (nat.player) api.news(s, nat, "merchant", `"${sh.name}" หาเส้นทางเรือไป${to.name}ไม่ได้ (คนละผืนน้ำหรือไกลเกินไป)`, sh.home % s.world.n, (sh.home / s.world.n) | 0, "ไปไม่ถึง", "bad"); } return; }
  const days = Math.floor((2 * P.length * 1.2) / (D.speed * DAY) + NAVAL.trade.quay / DAY) + 1;
  if (!depart(s, sh, to.id, P, days, api)) { sh.wait = s.t + 60; return; }
  for (const g in cargo) nat[g] -= cargo[g];
  sh.cargo = cargo;
}
// ถึงท่าปลายทาง: ขายของ เขาจ่ายจากคลัง (เก็บสำรองไว้ 50) เท่าที่ที่เก็บพอ
function sell(s, sh, api) {
  const nat = s.nations[sh.nat], to = s.nations[sh.to]; if (!to) return;
  const bits = []; let gold = 0;
  for (const g of Object.keys(sh.cargo)) {
    const p = shipPrice(s, to, g, nat), fits = Math.max(0, Math.floor(capacity(s, to) - (to[g] || 0))), afford = Math.floor(Math.max(0, to.gold - NAVAL.trade.reserve) / p);
    const k = Math.min(sh.cargo[g], fits, afford); if (k <= 0) continue;
    const pay = Math.floor(k * p); to.gold -= pay; to[g] = (to[g] || 0) + k; gold += pay; sh.cargo[g] -= k; if (!sh.cargo[g]) delete sh.cargo[g];
    bits.push(`${GOODS[g].name} ${k}`);
  }
  sh.gold = (sh.gold || 0) + gold; sh.last = { to: to.id, gold, sold: bits.join(" ") };
  if (gold) { relate(s, nat.id, to.id, 1, "การค้าทางเรือ"); if (to.today) to.today.trade -= gold; }
  const x = sh.i % s.world.n, y = (sh.i / s.world.n) | 0;
  api.logEvent(s, nat.id, bits.length ? `เรือ "${sh.name}" ขาย ${bits.join(" ")} ที่${to.name} ได้ทอง ${gold}` : `เรือ "${sh.name}" ขายของที่${to.name}ไม่ได้`);
  if (nat.player) api.news(s, nat, "merchant", bits.length ? `"${sh.name}" ขาย ${bits.join(" ")} ที่${to.name} ได้ทอง ${gold} กำลังแล่นกลับ` : `"${sh.name}" ขายของที่${to.name}ไม่ได้ (เขาไม่มีทองหรือที่เก็บ) ขนกลับบ้าน`, x, y, "เรือสินค้าถึงท่า", bits.length ? "good" : "bad");
  if (to.player && bits.length) api.news(s, to, "merchant", `เรือสินค้าจาก${nat.name}มาขาย ${bits.join(" ")} คลังจ่ายทอง ${gold}`, x, y, "เรือสินค้าต่างเมือง", "");
}

/* ---------- แล่นเรือ: สะสมระยะตามความเร็ว แล้วขยับทีละช่อง (ทแยง 1.41) ---------- */
function sail(s, sh) {
  const n = s.world.n, tile = s.world.tile;
  sh.acc += NAVAL.kinds[sh.kind].speed * NAVAL.every;
  while (sh.pi < sh.path.length) {
    const j = sh.path[sh.pi], cost = j % n !== sh.i % n && ((j / n) | 0) !== ((sh.i / n) | 0) ? 1.41 : 1;
    if (sh.acc < cost) return false;
    if (!water(tile[j])) {                          // มีสะพานสร้างขวางทาง: หาเส้นใหม่ไปจุดหมายเดิม
      const P = seaPath(s, sh.i, sh.path[sh.path.length - 1], NAVAL.sea.cap);
      sh.from = -1;                                  // ขากลับย้อนเส้นเดิมไม่ได้แล้ว ให้หาเส้นใหม่
      if (!P) { sh.path = []; sh.pi = 0; sh.to = -1; sh.spot = -1; return true; }      // ไปต่อไม่ได้: ยกเลิกเที่ยวนี้ (stepNavy จะพากลับท่า)
      sh.path = P; sh.pi = 0; continue;
    }
    sh.acc -= cost; if (j % n !== sh.i % n) sh.dir = j % n > sh.i % n ? 1 : -1;
    sh.i = j; sh.pi++;
  }
  sh.acc = 0; return true;
}

/* ---------- ทุก 2 นาทีในเกม ---------- */
export function stepNavy(s, api) {
  const N = s.realm && s.realm.navy; if (!N || !N.ships.length) return;
  const hour = Math.floor((s.t % DAY) / 60), meal = s.t % CFG.MEAL_EVERY === 0;
  for (const sh of N.ships) {
    if (sh.st === "build") continue;
    const nat = s.nations[sh.nat]; if (!nat || nat.dormant) continue;
    if (meal && sh.st !== "moor") feed(s, sh, api);
    switch (sh.st) {
      case "moor": think(s, sh, hour, api); break;
      case "out":
        if (!sail(s, sh)) break;
        if (sh.to >= 0) { sh.st = "quay"; sh.wait = s.t + NAVAL.trade.quay; }
        else if (sh.spot >= 0 && sh.i === sh.spot) { sh.st = "fish"; sh.wait = s.t + NAVAL.fish.every; }
        else goHome(s, sh);
        break;
      case "fish": {
        if (sh.wait > s.t) break;
        const D = NAVAL.kinds[sh.kind], k = Math.min(NAVAL.fish.catch, Math.max(0, fishAt(s, sh.i)), D.hold - sh.load);
        if (k > 0) { takeFish(s, sh.i, k); sh.load += k; }
        sh.wait = s.t + NAVAL.fish.every;
        if (sh.load >= D.hold || hour >= NAVAL.hours[2] - 1 || hour < NAVAL.hours[0]) { goHome(s, sh); break; }
        if (fishAt(s, sh.i) < NAVAL.fish.min) {        // ฝูงปลาตรงนี้บางแล้ว: ย้ายไปจุดใหม่
          const i = fishSpot(s, sh, sh.home), P = i >= 0 ? seaPath(s, sh.i, i) : null;
          if (P) { sh.spot = i; sh.path = P; sh.pi = 0; sh.acc = 0; sh.st = "out"; } else goHome(s, sh);
        }
        break;
      }
      case "quay":
        if (sh.wait > s.t) break;
        sell(s, sh, api); goHome(s, sh);
        break;
      case "back":
        if (sail(s, sh)) { if (sh.i !== sh.home) { const P = seaPath(s, sh.i, sh.home, NAVAL.sea.cap); if (P && P.length) { sh.path = P; sh.pi = 0; break; } sh.home = sh.i; } arriveHome(s, sh, api); }
        break;
    }
  }
}
// มื้ออาหารกลางทะเล: กินเสบียงก่อน เรือประมงกินปลาที่จับได้ต่อ · ไม่มีกินลูกเรือหิว เรือหันหัวกลับ
function feed(s, sh, api) {
  const live = aboard(s, sh); sh.crew = live;
  for (const id of live) {
    const p = s.people.find(q => q.id === id);
    if (sh.sup >= 1) { sh.sup -= 1; p.hunger = Math.max(0, p.hunger - 30); }
    else if (sh.load >= 1) { sh.load -= 1; p.hunger = Math.max(0, p.hunger - 30); }
    else { p.hunger += 12; if (p.hunger >= 100) api.kill(s, p, "อดอาหารกลางทะเล"); }
  }
  if (sh.sup < sh.crew.length && sh.st !== "back" && sh.st !== "fish") goHome(s, sh);
}

/* ---------- ทุกวัน: ฝูงปลาฟื้น · เรือที่ท่าหายไป · ลูกเรือที่หลงค้าง ---------- */
export function dailyNavy(s) {
  const N = s.realm && s.realm.navy; if (!N) return;
  for (const k in N.fish) { const i = +k, v = N.fish[k] + NAVAL.fish.regrow; if (v >= fishMax(s, i)) delete N.fish[k]; else N.fish[k] = v; }
  for (let j = N.ships.length - 1; j >= 0; j--) {
    const sh = N.ships[j], nat = s.nations[sh.nat];
    if (!nat || nat.dormant) { N.ships.splice(j, 1); continue; }
    if (sh.st === "build") continue;
    const pb = s.buildings[sh.port];
    if (sh.st === "moor" && (!pb || (pb.type !== "port" && pb.type !== "shipyard"))) { const h0 = sh.home; rehome(s, sh); if (sh.home < 0) sh.home = h0; if (sh.home !== sh.i) { const P = seaPath(s, sh.i, sh.home, NAVAL.sea.cap); if (P) { sh.st = "back"; sh.path = P; sh.pi = 0; sh.acc = 0; } else sh.home = sh.i; } }
  }
  for (const p of s.people) if (p.sea && !N.ships.some(q => q.id === p.sea && q.crew.includes(p.id))) { delete p.sea; p.x = s.nations[p.nation].cx + 0.5; p.y = s.nations[p.nation].cy + 1.5; p.state = "idle"; p.path = null; }
}

/* ---------- คำสั่งจากผู้เล่น ---------- */
export function navalCommand(s, nat, cmd, api) {
  const fail = error => ({ ok: false, error });
  const mine = () => { const sh = navy(s).ships.find(q => q.id === cmd.ship); return sh && sh.nat === nat.id ? sh : null; };
  switch (cmd.type) {
    case "shipBuild": {
      const D = NAVAL.kinds[cmd.kind]; if (!D || !Object.hasOwn(NAVAL.kinds, cmd.kind)) return fail("ไม่รู้จักเรือแบบนี้");
      const y = yardOf(s, nat); if (!y) return fail("ต้องมีอู่ต่อเรือที่สร้างเสร็จ (และไม่พัง) ก่อน");
      if (shipsOf(s, nat.id).length >= NAVAL.max) return fail(`มีเรือได้ไม่เกิน ${NAVAL.max} ลำ`);
      if (nat.wood < D.wood || nat.gold < D.gold) return fail(`ต้องใช้ไม้ ${D.wood} ทอง ${D.gold}`);
      nat.wood -= D.wood; nat.gold -= D.gold;
      const N = navy(s), id = N.next++;
      const sh = { id, nat: nat.id, kind: cmd.kind, name: NAMES[(id * 5 + nat.id * 3) % NAMES.length] + (id > NAMES.length ? " " + Math.ceil(id / NAMES.length) : ""), st: "build", prog: 0, yard: y.id, port: -1, home: -1, i: -1,
        path: [], pi: 0, acc: 0, dir: 1, crew: [], sup: 0, load: 0, cargo: {}, gold: 0, auto: cmd.auto === false ? 0 : 1, task: null, to: -1, spot: -1, wait: 0, rest: 0 };
      N.ships.push(sh);
      return { ok: true, id, name: sh.name };
    }
    case "shipAuto": { const sh = mine(); if (!sh) return fail("ไม่พบเรือของคุณ"); sh.auto = cmd.on ? 1 : 0; if (sh.auto) sh.task = null; return { ok: true, on: !!sh.auto }; }
    case "shipSend": {
      const sh = mine(); if (!sh) return fail("ไม่พบเรือของคุณ");
      if (sh.st !== "moor") return fail(sh.st === "build" ? "เรือยังต่อไม่เสร็จ" : "เรือยังไม่กลับเข้าท่า");
      if (cmd.task === "fish") {
        if (sh.kind !== "fishing") return fail("เรือลำนี้ไม่ใช่เรือประมง");
        const h = Math.floor((s.t % DAY) / 60); if (h < NAVAL.hours[0] || h >= NAVAL.hours[1]) return fail("เรือประมงออกได้ 05:00 ถึง 15:00");
        sh.task = { k: "fish", to: -1 };
      } else if (cmd.task === "trade") {
        if (sh.kind !== "merchant") return fail("เรือลำนี้ไม่ใช่เรือสินค้า");
        const to = Number.isInteger(cmd.target) ? s.nations[cmd.target] : null;
        if (to && !canTrade(s, nat, to)) return fail("ปลายทางต้องมีท่าเรือ และความสัมพันธ์ไม่แย่เกินไป");
        sh.task = { k: "trade", to: to ? to.id : -1 };
        if (to && sh.bad) delete sh.bad[to.id];
      } else return fail("เลือกงานของเรือ");
      sh.wait = 0; sh.rest = 0;
      think(s, sh, Math.floor((s.t % DAY) / 60), api);
      if (sh.st === "moor") { const why = sh.task ? "ยังออกไม่ได้ (ลูกเรือหรือเสบียงไม่พอ) จะลองใหม่เรื่อย ๆ" : "สั่งไม่สำเร็จ ดูข่าวของเมือง"; return { ok: true, sailed: false, msg: why }; }
      return { ok: true, sailed: true };
    }
    case "shipRecall": {
      const sh = mine(); if (!sh) return fail("ไม่พบเรือของคุณ");
      if (sh.st === "build") {                         // ยกเลิกเรือที่ยังต่อไม่เสร็จ: ยังไม่เริ่มคืนเต็ม เริ่มแล้วคืนครึ่ง
        const D = NAVAL.kinds[sh.kind], k = sh.prog > 0 ? 0.5 : 1; nat.wood += Math.floor(D.wood * k); nat.gold += Math.floor(D.gold * k);
        navy(s).ships.splice(navy(s).ships.indexOf(sh), 1); return { ok: true, cancelled: true };
      }
      sh.auto = 0; sh.task = null;
      if (sh.st === "moor") return { ok: true };
      if (sh.st === "fish" || sh.st === "out" || sh.st === "quay") { if (sh.st === "quay") sh.to = -1; goHome(s, sh); }
      return { ok: true };
    }
  }
  return null;
}
