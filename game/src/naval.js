// กองเรือพลเรือน: อู่ต่อเรือ เรือประมง เรือสินค้า (แนวคิดจาก gonna5 src/rules/naval.js เขียนใหม่ให้เข้ากับโลกจำลองของเรา)
// · เรือเป็นสถานะถาวรใน s.realm.navy (บันทึกไปกับ realm) · ต่อที่อู่ต่อเรือด้วยช่างต่อเรือ (งาน "ship" ของชาวบ้าน)
// · ออกทะเลต้องมีลูกเรือ (ผู้ใหญ่ที่ไม่มีอาชีพนักสู้) ซึ่งหายจากงานบนบกระหว่างอยู่กลางทะเล และกินเสบียงที่ขนขึ้นเรือ
// · แล่นทีละช่องบนน้ำ (น้ำตื้นและน้ำลึก) ตามเส้นทาง A* ที่คิดครั้งเดียวต่อเที่ยว เก็บไว้ในเรือ (ขากลับใช้เส้นเดิมย้อนกลับ)
// · เรือประมงจับปลาจากฝูงปลารายช่องที่ลดลงและฟื้นคืนเองทุกวัน · เรือสินค้าขนของส่วนเกินไปขายเมืองที่มีท่าเรือ ราคาตามของที่เมืองนั้นมี
// · เรือรบ (กองเรือรบ ท้ายไฟล์): มีปืนใหญ่ บรรทุกหน่วยพิเศษไปยกพลขึ้นบก ยิงถล่มชายฝั่ง เฝ้าน่านน้ำและสกัดเรือศัตรู เรือทุกลำมีพลังชีวิต จมได้
// ตัวสุ่มใช้เฉพาะตอนวางทหารที่ขึ้นบก (ตัวสุ่มของโลกจำลอง) คณิตใช้แค่ + − × ÷ และ Math.floor/Math.sqrt จึงตรงกันทุกเครื่อง
import { CFG, BUILD } from "./config.js";
import { T, passable } from "./world.js";
import { GOODS, capacity } from "./economy.js";
import { relOf, relate, allied, takeUnits, returnUnit } from "./society.js";
import { isFence, batter } from "./fence.js";

const DAY = CFG.DAY;
export const NAVAL = {
  kinds: {
    fishing:  { name: "เรือประมง", wood: 50, gold: 20, work: 1200, crew: 2, speed: 0.75, hold: 40, hp: 40, desc: "จับปลาในน่านน้ำรอบท่าเรือ กลับมาส่งอาหารทุกเย็น" },
    merchant: { name: "เรือสินค้า", wood: 120, gold: 60, work: 2400, crew: 3, speed: 1, hold: 120, hp: 80, desc: "ขนของส่วนเกินไปขายเมืองที่มีท่าเรือ ได้ทองตามที่เมืองนั้นขาดแคลน" },
    warship:  { name: "เรือรบ", wood: 180, gold: 120, iron: 20, work: 3600, crew: 4, speed: 1.1, hold: 150, hp: 160, troops: 8, cannons: 2, desc: "ปืนใหญ่ 2 กระบอก บรรทุกหน่วยพิเศษไปยกพลขึ้นบก ยิงถล่มชายฝั่ง และเฝ้าน่านน้ำ" },
  },
  max: 6,                 // เรือต่อประเทศ (รวมลำที่กำลังต่อ)
  wrights: 3,             // ช่างต่อเรือพร้อมกันได้
  every: 2,               // ขยับเรือทุก 2 นาทีในเกม (ความเร็วคิดเป็นช่องต่อนาที)
  meals: 3,               // มื้อต่อคนต่อวันกลางทะเล (อาหาร 1 ต่อมื้อ เหมือนบนบก)
  hours: [5, 15, 18],     // เรือประมงออกตั้งแต่ 05:00 ถึงก่อน 15:00 และกลับเข้าท่าไม่เกิน 18:00
  fish: { shallow: 20, deep: 30, regrow: 5, catch: 3, every: 30, reach: 18, min: 4 },
  trade: { goods: ["wood", "stone", "food", "iron", "tools"], keep: 0.5, quay: 60, rest: 360, partner: 1.2, reserve: 50, wait: 3 * DAY },
  // เรือรบ: ตรวจระยะทุก every นาที · ปืนใหญ่ยิงไกล range ช่อง แรง dmg ต่อกระบอกต่อชุด · เรือเฝ้าน่านน้ำเห็นศัตรูในรัศมี sight รอบท่า ออกลาดตระเวนวันละรอบ
  // เป็นศัตรู = ความสัมพันธ์ ≤ hostile หรือเพิ่งรบกันทางเรือใน flag นาที (ไม่ใช่คู่สนธิสัญญา/เจ้ากับเมืองขึ้น) · จอดท่าซ่อมวันละ repair · เรือที่ยึดได้เหลือพลังชีวิต prize
  war: { every: 10, range: 6, dmg: 9, sight: 24, patrol: 9, patrolAt: 8, hostile: -40, flag: 3 * DAY, repair: 25, prize: 0.3,
    bombard: { dmg: 8, range: 7, time: 360, rel: -25, tower: 6 },      // ยิงอาคาร 8 ต่อกระบอกต่อชุด นานสุด 6 ชั่วโมง หอคอยในระยะยิงสวน 6 ต่อหอ (นับไม่เกิน 2 หอ)
    landing: { reach: 40, rel: -40 } },                                // ชายหาดต้องห่างเมืองหลวงเป้าหมายไม่เกิน reach ช่อง
  sea: { cap: 400000, near: 30000 },  // จำนวนช่องที่ A* ค้นได้มากสุด: เส้นทางค้าไกล · เส้นทางใกล้ท่า
};
export const SHIP_KINDS = Object.keys(NAVAL.kinds);
export const SHIP_ST = { build: "กำลังต่อ", moor: "จอดอยู่ที่ท่า", out: "กำลังแล่นออก", fish: "กำลังจับปลา", quay: "เทียบท่าขายของ", back: "กำลังแล่นกลับ", land: "ทอดสมอรอทหารที่ขึ้นบก", bomb: "กำลังยิงถล่มชายฝั่ง", hunt: "ออกสกัดเรือศัตรู" };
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
  if (nat.player) api.news(s, nat, "merchant", `ต่อ${D.name} "${sh.name}" เสร็จแล้ว${sh.kind === "warship" ? " เฝ้าน่านน้ำรอบท่าให้เอง สั่งยกพลขึ้นบกหรือยิงถล่มชายฝั่งได้ที่การ์ดท่าเรือ" : sh.auto ? (sh.kind === "fishing" ? " จะออกจับปลาเองทุกเช้า" : " จะขนของส่วนเกินไปขายเอง") : ""}`, y.x, y.y, "ปล่อยเรือลงน้ำ", "good");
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
  for (const id of sh.crew) { const p = s.people.find(q => q.id === id); if (p && p.sea === sh.id) { p.sea = undefined; p.x = x + 0.5; p.y = y + 0.5; p.state = "idle"; p.path = null; p.wait = 10; } }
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
  if (sh.kind === "warship") homecoming(s, sh, api);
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
  if (sh.kind === "warship") return thinkWar(s, sh, hour, api);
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
        if (sh.kind === "warship") arriveWar(s, sh, api);
        else if (sh.to >= 0) { sh.st = "quay"; sh.wait = s.t + NAVAL.trade.quay; }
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
      case "hunt": sail(s, sh); break;              // ไล่ตามเรือศัตรู (warTick ปรับเส้นทางให้)
      case "land":                                  // ทหารขึ้นบกอยู่: ครบกำหนดกลับขึ้นเรือ (events.js เรียก embark) หรือไม่เหลือใครแล้ว จึงถอนสมอ
        if (!s.beasts.some(b => b.ship === sh.id)) leaveBeach(s, sh, api);
        break;
      case "back":
        if (sail(s, sh)) { if (sh.i !== sh.home) { const P = seaPath(s, sh.i, sh.home, NAVAL.sea.cap); if (P && P.length) { sh.path = P; sh.pi = 0; break; } sh.home = sh.i; } arriveHome(s, sh, api); }
        break;
    }
  }
  if (s.t % NAVAL.war.every === 0) warTick(s, api);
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
  if (sh.sup < sh.crew.length && sh.st !== "back" && sh.st !== "fish" && sh.st !== "land") goHome(s, sh);
}

/* ---------- ทุกวัน: ฝูงปลาฟื้น · เรือที่ท่าหายไป · ลูกเรือที่หลงค้าง ---------- */
export function dailyNavy(s) {
  const N = s.realm && s.realm.navy; if (!N) return;
  if (N.war) for (const k in N.war) if (N.war[k] <= s.t) delete N.war[k];
  for (const k in N.fish) { const i = +k, v = N.fish[k] + NAVAL.fish.regrow; if (v >= fishMax(s, i)) delete N.fish[k]; else N.fish[k] = v; }
  for (let j = N.ships.length - 1; j >= 0; j--) {
    const sh = N.ships[j], nat = s.nations[sh.nat];
    if (!nat || nat.dormant) { N.ships.splice(j, 1); continue; }
    if (sh.st === "build") continue;
    if (sh.st === "moor" && sh.hp !== undefined) { sh.hp += NAVAL.war.repair; if (sh.hp >= shipMax(sh)) delete sh.hp; }      // จอดท่า: ซ่อมเรือ
    const pb = s.buildings[sh.port];
    if (sh.st === "moor" && (!pb || (pb.type !== "port" && pb.type !== "shipyard"))) { const h0 = sh.home; rehome(s, sh); if (sh.home < 0) sh.home = h0; if (sh.home !== sh.i) { const P = seaPath(s, sh.i, sh.home, NAVAL.sea.cap); if (P) { sh.st = "back"; sh.path = P; sh.pi = 0; sh.acc = 0; } else sh.home = sh.i; } }
  }
  for (const p of s.people) if (p.sea && !N.ships.some(q => q.id === p.sea && q.crew.includes(p.id))) { p.sea = undefined; p.x = s.nations[p.nation].cx + 0.5; p.y = s.nations[p.nation].cy + 1.5; p.state = "idle"; p.path = null; }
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
      if (nat.wood < D.wood || nat.gold < D.gold || (D.iron && (nat.iron || 0) < D.iron)) return fail(`ต้องใช้ไม้ ${D.wood} ทอง ${D.gold}${D.iron ? ` เหล็ก ${D.iron}` : ""}`);
      nat.wood -= D.wood; nat.gold -= D.gold; if (D.iron) nat.iron -= D.iron;
      const N = navy(s), id = N.next++;
      const sh = { id, nat: nat.id, kind: cmd.kind, name: NAMES[(id * 5 + nat.id * 3) % NAMES.length] + (id > NAMES.length ? " " + Math.ceil(id / NAMES.length) : ""), st: "build", prog: 0, yard: y.id, port: -1, home: -1, i: -1,
        path: [], pi: 0, acc: 0, dir: 1, crew: [], sup: 0, load: 0, cargo: {}, gold: 0, auto: cmd.auto === false || cmd.kind === "warship" ? 0 : 1, task: null, to: -1, spot: -1, wait: 0, rest: 0 };
      if (cmd.kind === "warship") { sh.guard = 1; sh.army = []; }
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
        const D = NAVAL.kinds[sh.kind], k = sh.prog > 0 ? 0.5 : 1; nat.wood += Math.floor(D.wood * k); nat.gold += Math.floor(D.gold * k); if (D.iron) nat.iron = (nat.iron || 0) + Math.floor(D.iron * k);
        navy(s).ships.splice(navy(s).ships.indexOf(sh), 1); return { ok: true, cancelled: true };
      }
      if (sh.kind === "warship") {                     // เรือรบ: ทหารที่ขึ้นบกแล้วถอยกลับขึ้นเรือก่อน เรือจึงแล่นกลับ
        if (sh.st === "land") { for (const b of s.beasts) if (b.ship === sh.id) b.leave = s.t; return { ok: true, embark: true }; }
        if (sh.st !== "moor" && sh.st !== "back") { goHome(s, sh); sh.wait = s.t + 240; }      // พักที่ท่าสักครู่ก่อนออกสกัดรอบใหม่
        return { ok: true };
      }
      sh.auto = 0; sh.task = null;
      if (sh.st === "moor") return { ok: true };
      if (sh.st === "fish" || sh.st === "out" || sh.st === "quay") { if (sh.st === "quay") sh.to = -1; goHome(s, sh); }
      return { ok: true };
    }
    case "shipGuard": {
      const sh = mine(); if (!sh) return fail("ไม่พบเรือของคุณ");
      if (sh.kind !== "warship") return fail("เฉพาะเรือรบเท่านั้นที่เฝ้าน่านน้ำได้");
      sh.guard = cmd.on ? 1 : 0;
      if (!sh.guard && (sh.st === "hunt" || (sh.task && sh.task.k === "patrol" && sh.st === "out"))) goHome(s, sh);
      return { ok: true, on: !!sh.guard };
    }
    case "shipLand": case "shipBombard": {
      const sh = mine(); if (!sh) return fail("ไม่พบเรือของคุณ");
      const D = NAVAL.kinds[sh.kind], land = cmd.type === "shipLand", W = NAVAL.war;
      if (sh.kind !== "warship") return fail("ต้องใช้เรือรบ");
      if (sh.st !== "moor") return fail(sh.st === "build" ? "เรือยังต่อไม่เสร็จ" : "เรือยังไม่กลับเข้าท่า");
      const tgt = Number.isInteger(cmd.target) ? s.nations[cmd.target] : null;
      if (!tgt || tgt.id === nat.id || tgt.dormant) return fail("เลือกประเทศเป้าหมายไม่ถูกต้อง");
      if (allied(s, nat.id, tgt.id)) return fail("มีสนธิสัญญาไม่รุกรานกันอยู่ ต้องฉีกก่อน");
      if (bound(s, nat.id, tgt.id)) return fail("เจ้าประเทศราชกับเมืองขึ้นยกทัพใส่กันไม่ได้");
      const count = land ? Math.floor(cmd.count || Math.min(nat.troops, D.troops)) : 0;
      if (land) {
        if (!(count >= 1) || count > nat.troops) return fail("ไม่มีหน่วยพิเศษพอ");
        if (count > D.troops) return fail(`เรือรบบรรทุกได้ไม่เกิน ${D.troops} หน่วย`);
        if (s.beasts.some(b => b.from === nat.id) || navy(s).ships.some(q => q.nat === nat.id && q.army && q.army.length)) return fail("กองทัพชุดก่อนยังไม่กลับมา");
      }
      const B = land ? beachFor(s, sh.i, tgt) : bombSpot(s, sh.i, tgt);
      if (!B) return fail(land ? `หาชายฝั่งใกล้${tgt.name}ที่เรือไปถึงไม่ได้ (คนละผืนน้ำ หรือเมืองอยู่ห่างทะเลเกิน ${W.landing.reach} ช่อง)` : `${tgt.name}ไม่มีสิ่งก่อสร้างในระยะปืนใหญ่จากผืนน้ำที่เรือไปถึง`);
      const P = seaPath(s, sh.i, B.water, NAVAL.sea.cap); if (!P) return fail("หาเส้นทางเรือไปไม่ได้ (ไกลเกินไป)");
      const days = Math.floor((2 * P.length * 1.2) / (D.speed * DAY)) + 2;
      if (!depart(s, sh, -1, P, days, api)) return fail(`ออกเรือไม่ได้: ต้องมีลูกเรือว่าง ${D.crew} คน และอาหาร ${D.crew * NAVAL.meals * days + 5}`);
      sh.cargo = {}; sh.task = { k: land ? "land" : "bomb", to: tgt.id, at: B.water, land: land ? B.land : -1, n: count, until: 0 };
      if (land) { sh.army = takeUnits(nat, count); nat.troops -= count; }
      relate(s, nat.id, tgt.id, land ? W.landing.rel : W.bombard.rel, land ? "ยกพลขึ้นบก" : "เรือรบยิงถล่มชายฝั่ง"); setWar(s, nat.id, tgt.id);
      const n = s.world.n, x = B.water % n, y = (B.water / n) | 0, hrs = Math.ceil(P.length * 1.2 / (D.speed * 60));
      api.logEvent(s, nat.id, land ? `เรือรบ "${sh.name}" บรรทุกหน่วยพิเศษ ${count} หน่วยไปยกพลขึ้นบกที่${tgt.name}` : `เรือรบ "${sh.name}" ออกไปยิงถล่มชายฝั่ง${tgt.name}`);
      api.news(s, nat, "war", land ? `เรือรบ "${sh.name}" บรรทุกหน่วยพิเศษ ${count} หน่วยออกจากท่า จะยกพลขึ้นบกที่ชายฝั่ง${tgt.name}ในราว ${hrs} ชั่วโมง ของที่ปล้นได้ขนกลับทางเรือ` : `เรือรบ "${sh.name}" ออกจากท่าไปยิงถล่มชายฝั่ง${tgt.name} ถึงในราว ${hrs} ชั่วโมง`, x, y, land ? "ยกพลขึ้นบก" : "ออกเรือไปยิงถล่ม", "good");
      api.news(s, tgt, "war", land ? `เรือรบของ${nat.name}บรรทุกทหารออกจากท่า มุ่งหน้ามายกพลขึ้นบกที่ชายฝั่งของเรา เตรียมรับมือ (เรือรบที่เฝ้าน่านน้ำจะออกสกัด)` : `เรือรบของ${nat.name}ออกจากท่า มุ่งหน้ามายิงถล่มชายฝั่งของเรา`, x, y, `${nat.name}ยกทัพเรือมา`, "bad");
      return { ok: true, hours: hrs, count };
    }
  }
  return null;
}

/* ================= กองเรือรบ: พลังชีวิต ปืนใหญ่ ยกพลขึ้นบก ยิงถล่มชายฝั่ง เฝ้าน่านน้ำ ================= */
export const shipMax = sh => NAVAL.kinds[sh.kind].hp;
/** พลังชีวิตเรือ (เรือจากเซฟเก่าไม่มีช่อง hp = เต็ม) */
export const shipHp = sh => (sh.hp === undefined ? shipMax(sh) : sh.hp);
const shipById = (s, id) => (s.realm && s.realm.navy ? s.realm.navy.ships.find(q => q.id === id && !q.dead) : null);
const bound = (s, a, b) => !!s.realm.lord && (s.realm.lord[a] === b || s.realm.lord[b] === a);
const warKey = (a, b) => (a < b ? a * 7 + b : b * 7 + a);
function setWar(s, a, b) { const N = navy(s); (N.war || (N.war = {}))[warKey(a, b)] = s.t + NAVAL.war.flag; }
/** สองประเทศเป็นศัตรูกันทางเรือหรือไม่: ไม่มีสนธิสัญญา/ไม่ใช่เจ้ากับเมืองขึ้น และ (ความสัมพันธ์ ≤ −40 หรือมีกองทัพของฝ่ายหนึ่งตีอีกฝ่ายอยู่ หรือเพิ่งรบกันทางเรือใน 3 วัน) */
export function hostile(s, a, b) {
  if (a === b || allied(s, a, b) || bound(s, a, b)) return false;
  if (relOf(s, a, b) <= NAVAL.war.hostile) return true;
  const W = s.realm.navy && s.realm.navy.war; if (W && W[warKey(a, b)] > s.t) return true;
  return s.beasts.some(q => (q.from === a && q.target === b) || (q.from === b && q.target === a));
}
/** ชายหาดยกพล: ช่องบกเดินได้ที่ติดผืนน้ำเดียวกับเรือ ใกล้เมืองหลวงเป้าหมายที่สุด (เลือกจุดที่เดินตรงเข้าเมืองได้ก่อน) · คืน { land, water } หรือ null */
export function beachFor(s, from, tgt) {
  const n = s.world.n, tile = s.world.tile, L = seaLabels(s), sea = seaId(s, from), R = NAVAL.war.landing.reach; if (sea < 0) return null;
  let best = null, bv = 1e9;
  for (let y = Math.max(1, tgt.cy - R); y <= Math.min(n - 2, tgt.cy + R); y++) for (let x = Math.max(1, tgt.cx - R); x <= Math.min(n - 2, tgt.cx + R); x++) {
    const i = y * n + x; if (!passable(tile[i]) || s.bgrid[i] >= 0) continue;
    const dx = x - tgt.cx, dy = y - tgt.cy, d2 = dx * dx + dy * dy; if (d2 > R * R) continue;
    const w = L[i - 1] === sea ? i - 1 : L[i + 1] === sea ? i + 1 : L[i + n] === sea ? i + n : L[i - n] === sea ? i - n : -1; if (w < 0) continue;
    let v = Math.sqrt(d2); if (v >= bv) continue;
    for (let k = 1; k < 16; k++) { const lx = x + 0.5 + (tgt.cx - x) * k / 16, ly = y + 0.5 + (tgt.cy - y) * k / 16; if (!passable(tile[(ly | 0) * n + (lx | 0)])) { v += 30; break; } }
    if (v < bv) { bv = v; best = { land: i, water: w }; }
  }
  return best;
}
const shellable = (b, id) => b.nation === id && b.type !== "gone" && b.type !== "site" && b.type !== "capital" && !b.broken;
// จุดยิงถล่ม: ช่องน้ำ (ผืนเดียวกับเรือ) ที่ใกล้สิ่งก่อสร้างของเป้าหมายที่สุด ท่าเรือ อู่ และหอคอยมาก่อน
function bombSpot(s, from, tgt) {
  const n = s.world.n, L = seaLabels(s), sea = seaId(s, from), R = NAVAL.war.bombard.range - 2; if (sea < 0) return null;
  let best = null, bv = 1e9;
  for (const b of s.buildings) {
    if (!shellable(b, tgt.id)) continue;
    const pr = b.type === "port" || b.type === "shipyard" || b.type === "tower" ? 0 : 3;
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
      const x = b.x + dx, y = b.y + dy; if (x < 0 || y < 0 || x >= n || y >= n || L[y * n + x] !== sea) continue;
      const v = Math.sqrt(dx * dx + dy * dy) + pr; if (v < bv && v <= R + pr) { bv = v; best = { water: y * n + x, b: b.id }; }
    }
  }
  return best;
}
/** ของที่ปล้นได้ของทัพที่ขึ้นบกจากเรือ id ขึ้นเรือลำนั้น (events.js) · null = เรือไม่อยู่แล้ว ของส่งกลับบ้านตามปกติ */
export function shipHold(s, id) {
  const sh = shipById(s, id); if (!sh || sh.st !== "land") return null;
  const c = sh.cargo; c.food = c.food || 0; c.wood = c.wood || 0; c.gold = c.gold || 0;
  return { cargo: c, full: c.food + c.wood + c.gold >= NAVAL.kinds[sh.kind].hold };
}
/** หน่วยที่ครบกำหนดถอยทัพกลับขึ้นเรือที่ทอดสมอรออยู่ (events.js) · false = เรือไม่อยู่แล้ว เดินกลับบ้านเอง */
export function embark(s, b) {
  const sh = shipById(s, b.ship); if (!sh || sh.st !== "land") return false;
  (sh.army || (sh.army = [])).push(b.vx || 0); return true;
}
function leaveBeach(s, sh, api) {
  const nat = s.nations[sh.nat], tgt = s.nations[sh.task.to], k = sh.army ? sh.army.length : 0, c = sh.cargo, n = s.world.n;
  const got = Math.floor((c.food || 0) + (c.wood || 0) + (c.gold || 0));
  api.news(s, nat, "war", k ? `หน่วยพิเศษ ${k} จาก ${sh.task.n} หน่วยกลับขึ้นเรือรบ "${sh.name}" แล้ว${got ? ` พร้อมของที่ปล้นได้ (อาหาร ${Math.floor(c.food || 0)} ไม้ ${Math.floor(c.wood || 0)} ทอง ${Math.floor(c.gold || 0)})` : ""} กำลังแล่นกลับ` : `หน่วยพิเศษที่ขึ้นบกที่${tgt.name}ไม่เหลือรอดกลับมา เรือรบ "${sh.name}" ถอนสมอกลับ`, sh.i % n, (sh.i / n) | 0, k ? "ถอนทัพกลับลงเรือ" : "ทัพขึ้นบกพ่ายแพ้", k ? "good" : "bad");
  goHome(s, sh);
}
// เรือรบกลับถึงท่า: หน่วยพิเศษบนเรือกลับเข้าประจำการ (ของที่ปล้นได้ arriveHome ขนเข้าคลัง)
function homecoming(s, sh, api) {
  const nat = s.nations[sh.nat], k = sh.army ? sh.army.length : 0, c = sh.cargo || {}, got = Math.floor((c.food || 0) + (c.wood || 0) + (c.gold || 0));
  if (k) for (const xp of sh.army) returnUnit(nat, xp);
  if (k || got) { sh.looted = (sh.looted || 0) + got; api.news(s, nat, "war", `เรือรบ "${sh.name}" กลับถึงท่า${k ? ` หน่วยพิเศษ ${k} หน่วยกลับเข้าประจำการ` : ""}${got ? ` ขนของที่ปล้นได้เข้าคลัง (อาหาร ${Math.floor(c.food || 0)} ไม้ ${Math.floor(c.wood || 0)} ทอง ${Math.floor(c.gold || 0)})` : ""}`, nat.cx, nat.cy, "กองเรือกลับบ้าน", "good"); }
  sh.army = []; sh.prey = 0;
}
// ถึงจุดหมาย: ยกพลขึ้นบก (หน่วยเดินทัพ สู้ ปล้น ด้วยกติกากองทัพเดิมใน events.js) หรือเริ่มยิงถล่ม · ลาดตระเวนครบรอบ/ไปไม่ถึง/เพิ่งทำสนธิสัญญา = กลับท่า
function arriveWar(s, sh, api) {
  const tk = sh.task, nat = s.nations[sh.nat], n = s.world.n;
  const tgt = tk && tk.to >= 0 ? s.nations[tk.to] : null;
  if (!tk || !tgt || sh.i !== tk.at || allied(s, nat.id, tgt.id) || bound(s, nat.id, tgt.id)) { goHome(s, sh); return; }
  const x = sh.i % n, y = (sh.i / n) | 0;
  if (tk.k === "land") {
    const lx = tk.land % n, ly = (tk.land / n) | 0, k = sh.army.length, name = api.landTroops(s, api, nat, tgt, sh.army, lx, ly, sh.id);
    sh.army = []; sh.st = "land"; setWar(s, nat.id, tgt.id);
    s.events.push({ type: "landing", x: lx, y: ly, nat: nat.id });
    api.news(s, tgt, "war", `${name} ${k} หน่วยของ${nat.name}ยกพลขึ้นบกจากเรือรบ กำลังเดินทัพเข้าเมือง สิงร่างออกไปสู้ หรือให้ชาวบ้านและหน่วยพิเศษรับมือ`, lx, ly, `${nat.name}ยกพลขึ้นบก`, "bad");
    api.news(s, nat, "war", `${name} ${k} หน่วยขึ้นบกที่ชายฝั่ง${tgt.name}แล้ว เรือรบ "${sh.name}" ทอดสมอรอรับกลับ`, lx, ly, "ยกพลขึ้นบกสำเร็จ", "good");
  } else {
    sh.st = "bomb"; tk.until = s.t + NAVAL.war.bombard.time; setWar(s, nat.id, tgt.id);
    api.news(s, tgt, "war", `เรือรบของ${nat.name}เปิดฉากยิงปืนใหญ่ถล่มชายฝั่งของเรา หอคอยในระยะจะยิงสวน`, x, y, "ถูกยิงถล่มจากทะเล", "bad");
    api.news(s, nat, "war", `เรือรบ "${sh.name}" ถึงชายฝั่ง${tgt.name} เริ่มยิงถล่มแล้ว`, x, y, "เริ่มยิงถล่มชายฝั่ง", "good");
  }
}
// เรือรบที่จอดเฝ้าน่านน้ำ: ออกลาดตระเวนรอบท่าวันละรอบ (ลูกเรือลงเรือช่วงสั้น ๆ)
const DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
function thinkWar(s, sh, hour, api) {
  const W = NAVAL.war;
  if (sh.plan) { if (s.t >= sh.plan.t) runPlan(s, sh, api); return; }
  if (!sh.guard || sh.wait > s.t || sh.rest > s.t || sh.home < 0 || hour !== W.patrolAt) return;
  const day = Math.floor(s.t / DAY); if (sh.pday === day) return; sh.pday = day;
  if (shipHp(sh) * 2 < shipMax(sh)) return;
  const n = s.world.n, tile = s.world.tile, hx = sh.home % n, hy = (sh.home / n) | 0, sea = seaId(s, sh.home);
  for (let k = 0; k < 8; k++) { const d = DIRS[(day + sh.id + k) % 8];
    for (let r = W.patrol; r >= 5; r -= 2) {
      const x = hx + d[0] * r, y = hy + d[1] * r; if (x < 0 || y < 0 || x >= n || y >= n) continue;
      const i = y * n + x; if (!water(tile[i]) || seaId(s, i) !== sea) continue;
      const P = seaPath(s, sh.i, i); if (!P || !P.length) continue;
      if (depart(s, sh, -1, P, 1, api)) sh.task = { k: "patrol", to: -1, at: i };
      return;
    }
  }
}
// เรือถูกยิง: หมดพลังชีวิต เรือพลเรือนถูกยึด (ถ้าฝ่ายยิงยังมีที่ในกองเรือ) นอกนั้นจม ลูกเรือและทหารบนเรือสูญ
function hitShip(s, sh, dmg, by, api) {
  sh.hp = shipHp(sh) - dmg; if (sh.hp > 0) return;
  const nat = s.nations[sh.nat], foe = s.nations[by], n = s.world.n, x = sh.i % n, y = (sh.i / n) | 0, D = NAVAL.kinds[sh.kind];
  if (sh.kind !== "warship" && shipsOf(s, by).length < NAVAL.max) {      // ยึดเรือ: ลูกเรือถูกปล่อยกลับบ้าน เรือและของบนเรือเป็นของผู้ยึด แล่นไปท่าของผู้ยึด
    ashore(s, sh);
    sh.nat = by; sh.hp = Math.floor(D.hp * NAVAL.war.prize); sh.task = null; sh.to = -1; sh.spot = -1; sh.auto = 1; sh.wait = 0; sh.rest = 0; delete sh.bad; sh.yard = -1; sh.from = -1;
    const yd = yardOf(s, foe); if (yd) sh.yard = yd.id;
    rehome(s, sh);
    const P = sh.home >= 0 && sh.home !== sh.i ? seaPath(s, sh.i, sh.home, NAVAL.sea.cap) : null;
    if (P) { sh.st = "back"; sh.path = P; sh.pi = 0; sh.acc = 0; } else { sh.home = sh.i; sh.st = "back"; sh.path = []; sh.pi = 0; }
    relate(s, by, nat.id, -5, "ยึดเรือกลางทะเล");
    api.logEvent(s, nat.id, `${D.name} "${sh.name}" ถูก${foe.name}ยึด`);
    api.news(s, nat, "war", `${D.name} "${sh.name}" ถูกเรือรบของ${foe.name}ยิงจนยอมแพ้และยึดไป ลูกเรือถูกปล่อยกลับบ้าน`, x, y, "เรือถูกยึด", "bad");
    api.news(s, foe, "war", `ยึด${D.name} "${sh.name}" ของ${nat.name}ได้ เรือกำลังแล่นมาท่าของเราพร้อมของบนเรือ`, x, y, "ยึดเรือศัตรูได้", "good");
    return;
  }
  let lost = 0; for (const id of sh.crew) { const p = s.people.find(q => q.id === id); if (p && p.alive && p.sea === sh.id) { p.sea = undefined; api.kill(s, p, "จมไปกับเรือ"); lost++; } }
  const army = sh.army ? sh.army.length : 0;
  sh.dead = 1; sh.crew = []; sh.army = [];
  s.events.push({ type: "sink", x: x + 0.5, y: y + 0.5, kind: sh.kind, nat: nat.id, dir: sh.dir });
  relate(s, by, nat.id, -10, "จมเรือ");
  api.logEvent(s, nat.id, `${D.name} "${sh.name}" ถูก${foe.name}ยิงจม`);
  api.news(s, nat, "war", `${D.name} "${sh.name}" ถูก${foe.name}ยิงจม${lost ? ` ลูกเรือ ${lost} คน` : ""}${army ? `${lost ? "และ" : " "}หน่วยพิเศษ ${army} หน่วยบนเรือ` : ""}${lost || army ? "สูญไปกับเรือ" : ""}`, x, y, "เรือจม", "bad");
  api.news(s, foe, "war", `ยิง${D.name} "${sh.name}" ของ${nat.name}จมแล้ว`, x, y, "จมเรือศัตรู", "good");
}
// ยิงถล่มชายฝั่งหนึ่งชุด: อาคารของเป้าหมายที่ใกล้เรือที่สุดในระยะ (รั้ว/ประตูใช้กติกากำแพงเดิม อาคารอื่นใช้พลังชีวิตอาคารเดิม พังแล้วซ่อมฟรีได้) · หอคอยในระยะยิงสวน
function volley(s, sh, api) {
  const B = NAVAL.war.bombard, D = NAVAL.kinds[sh.kind], nat = s.nations[sh.nat], tgt = s.nations[sh.task.to], n = s.world.n, x = sh.i % n, y = (sh.i / n) | 0;
  let best = null, bd = B.range * B.range + 1, towers = 0;
  if (tgt && s.t < sh.task.until && !allied(s, nat.id, tgt.id)) for (const b of s.buildings) {
    if (!shellable(b, tgt.id)) continue;
    const dx = b.x - x, dy = b.y - y, d2 = dx * dx + dy * dy; if (d2 > (B.range + 2) * (B.range + 2)) continue;
    if (b.type === "tower") towers++;
    if (d2 < bd) { bd = d2; best = b; }
  }
  if (!best) {
    api.news(s, nat, "war", `เรือรบ "${sh.name}" หยุดยิงถล่ม${tgt ? tgt.name : ""}แล้ว (${sh.task.hits || 0} ชุด พังไป ${sh.task.wrecked || 0} หลัง) กำลังแล่นกลับ`, x, y, "ยิงถล่มเสร็จ", "good");
    goHome(s, sh); return;
  }
  const dmg = D.cannons * B.dmg; sh.task.hits = (sh.task.hits || 0) + 1; tgt.raidedAt = s.t;
  s.events.push({ type: "cannon", x: x + 0.5, y: y + 0.5, tx: best.x + 0.5, ty: best.y + 0.5, ship: sh.id });
  let broke = false;
  if (isFence(best.type)) broke = batter(s, best, dmg);
  else { best.hp = (best.hp === undefined ? api.maxHp(tgt, best) : best.hp) - dmg; s.events.push({ type: "siege", x: best.x, y: best.y }); if (best.hp <= 0) { api.wreck(s, tgt, best); broke = true; } }
  if (broke) { sh.task.wrecked = (sh.task.wrecked || 0) + 1; api.news(s, tgt, "war", `${BUILD[best.kind] ? BUILD[best.kind].name : "อาคาร"}ถูกปืนใหญ่เรือรบของ${nat.name}ยิงพัง (ซ่อมฟรีได้)`, best.x, best.y, "อาคารพัง", "bad"); }
  if (towers) { s.events.push({ type: "cannon", x: best.x + 0.5, y: best.y + 0.5, tx: x + 0.5, ty: y + 0.5 }); hitShip(s, sh, Math.min(towers, 2) * B.tower, tgt.id, api); }
}
// ทุก 10 นาที: จัดเรือลงตาราง 32 ช่อง แล้วให้เรือรบยิงเรือศัตรูในระยะ · เรือเฝ้าน่านน้ำออกสกัด/ไล่ตาม · เรือที่ยิงถล่มยิงหนึ่งชุด
function warTick(s, api) {
  const N = s.realm.navy; let any = false;
  for (const sh of N.ships) if (sh.kind === "warship" && sh.st !== "build") { any = true; break; }
  if (!any) return;
  const n = s.world.n, W = NAVAL.war, grid = new Map(), H = {};
  for (const sh of N.ships) { if (sh.st === "build" || sh.i < 0) continue; const k = (((sh.i / n) | 0) >> 5) * 4096 + ((sh.i % n) >> 5); let g = grid.get(k); if (!g) grid.set(k, g = []); g.push(sh); }
  const foeOf = (a, b) => { const k = a * 7 + b; return H[k] === undefined ? (H[k] = hostile(s, a, b)) : H[k]; };
  const d2 = (i, j) => { const dx = i % n - j % n, dy = ((i / n) | 0) - ((j / n) | 0); return dx * dx + dy * dy; };
  // เรือศัตรูของประเทศ me ที่ใกล้ช่อง i ที่สุดภายในรัศมี r (≤ 32) · เสมอกันเลือกรหัสเรือน้อยกว่า
  const nearest = (me, i, r) => { const cx = (i % n) >> 5, cy = ((i / n) | 0) >> 5; let best = null, bd = r * r;
    for (let gy = cy - 1; gy <= cy + 1; gy++) for (let gx = cx - 1; gx <= cx + 1; gx++) { const g = grid.get(gy * 4096 + gx); if (!g) continue;
      for (const o of g) { if (o.dead || o.nat === me) continue; const d = d2(o.i, i); if (d > bd || (d === bd && best && best.id < o.id) || !foeOf(me, o.nat)) continue; bd = d; best = o; } }
    return best; };
  for (const sh of N.ships.slice()) {
    if (sh.dead || sh.kind !== "warship" || sh.st === "build") continue;
    const nat = s.nations[sh.nat]; if (!nat || nat.dormant) continue;
    if (sh.st === "moor" ? !sh.guard : !sh.crew.length) continue;      // จอดท่าต้องเปิดเฝ้าน่านน้ำ (ทหารท่าประจำปืน) กลางทะเลต้องมีลูกเรือ
    const D = NAVAL.kinds[sh.kind], foe = nearest(sh.nat, sh.i, W.range);
    if (foe) {                                         // ยิงเรือศัตรูในระยะปืนใหญ่
      s.events.push({ type: "cannon", x: sh.i % n + 0.5, y: ((sh.i / n) | 0) + 0.5, tx: foe.i % n + 0.5, ty: ((foe.i / n) | 0) + 0.5, ship: sh.id });
      setWar(s, sh.nat, foe.nat); sh.dir = foe.i % n >= sh.i % n ? 1 : -1;
      const was = foe.nat; hitShip(s, foe, D.cannons * W.dmg, sh.nat, api);
      if (foe.dead || foe.nat !== was) { sh.sunk = (sh.sunk || 0) + 1; H[sh.nat * 7 + was] = undefined; }
    } else if (sh.st === "bomb") { volley(s, sh, api); continue; }
    if (sh.st === "hunt") {                            // ไล่ตามเหยื่อ: หลุดระยะเฝ้ารอบท่า หรือเหยื่อจม/ถูกยึด/เลิกเป็นศัตรู = กลับท่า
      const prey = N.ships.find(q => q.id === sh.prey && !q.dead);
      if (!prey || prey.nat === sh.nat || !foeOf(sh.nat, prey.nat) || d2(prey.i, sh.home) > (W.sight + W.range) * (W.sight + W.range) || !sh.guard) { sh.prey = 0; goHome(s, sh); continue; }
      if (d2(prey.i, sh.i) > (W.range - 2) * (W.range - 2)) { const P = seaPath(s, sh.i, prey.i); if (P) { sh.path = P; sh.pi = 0; } else { sh.prey = 0; goHome(s, sh); } }
      else { sh.path = []; sh.pi = 0; }
      continue;
    }
    if (!sh.guard || foe || sh.home < 0 || sh.wait > s.t) continue;
    const patrol = sh.task && sh.task.k === "patrol" && (sh.st === "out" || sh.st === "back");
    if (sh.st !== "moor" && !patrol) continue;
    if (shipHp(sh) * 4 < shipMax(sh)) continue;      // เรือเสียหายหนัก ไม่ออกสกัด
    const prey = nearest(sh.nat, sh.home, W.sight); if (!prey) continue;
    const P = seaPath(s, sh.i, prey.i); if (!P) { sh.wait = s.t + 60; continue; }
    if (sh.st === "moor") { if (!depart(s, sh, -1, P, 1, api)) { sh.wait = s.t + 60; continue; } }
    else { sh.path = P; sh.pi = 0; }
    sh.st = "hunt"; sh.prey = prey.id; sh.task = { k: "hunt", to: -1, at: -1 };
    if (nat.player) api.news(s, nat, "war", `เรือรบ "${sh.name}" ออกสกัด${NAVAL.kinds[prey.kind].name}ของ${s.nations[prey.nat].name}ที่เข้ามาในน่านน้ำ`, prey.i % n, (prey.i / n) | 0, "สกัดเรือศัตรู", "");
  }
  if (N.ships.some(q => q.dead)) { for (let j = N.ships.length - 1; j >= 0; j--) if (N.ships[j].dead) N.ships.splice(j, 1); }
}
/** AI ยกทัพ (sim.js API.attack): มีเรือรบจอดอยู่ และเมืองเป้าหมายอยู่ไกลหรือมีกำแพง/รั้ว ใช้ยกพลขึ้นบกแทนการเดินทัพ สองในสามครั้ง (ตามวันและคู่ประเทศ ไม่สุ่ม) · null = เดินทัพทางบกตามเดิม */
export function seaAttack(s, a, b, api) {
  const nat = s.nations[a], tgt = s.nations[b]; if (!nat || !tgt || nat.player || nat.troops < 2 || !s.realm || !s.realm.navy) return null;
  const sh = shipsOf(s, a).find(q => q.kind === "warship" && q.st === "moor" && shipHp(q) * 2 >= shipMax(q)); if (!sh) return null;
  if ((Math.floor(s.t / DAY) + a * 3 + b) % 3 === 0) return null;
  const dx = nat.cx - tgt.cx, dy = nat.cy - tgt.cy, far = dx * dx + dy * dy > 200 * 200;
  if (!far && !s.buildings.some(q => q.nation === b && !q.broken && q.type !== "gone" && (q.kind === "wall" || isFence(q.type)))) return null;
  if (allied(s, a, b) || bound(s, a, b) || s.beasts.some(q => q.from === a) || !beachFor(s, sh.i, tgt)) return null;
  sh.plan = { to: b, t: s.t + NAVAL.war.patrolAt * 60 };      // การตัดสินใจรายวันเกิดตอนเที่ยงคืน (ลูกเรือหลับ): ออกเรือตอน 08:00
  return { ok: true, planned: true };
}
// ถึงเวลาตามแผนของ AI: ออกเรือยกพลขึ้นบก ออกไม่ได้ (ลูกเรือ/เสบียง/เส้นทาง) ก็เดินทัพทางบกตามเดิม
function runPlan(s, sh, api) {
  const pl = sh.plan, nat = s.nations[sh.nat]; delete sh.plan;
  if (nat.player || nat.troops < 1 || s.beasts.some(q => q.from === nat.id)) return;
  const r = api.command(s, { type: "shipLand", nation: nat.id, ship: sh.id, target: pl.to, count: Math.min(nat.troops, NAVAL.kinds[sh.kind].troops) });
  if (!r || !r.ok) api.command(s, { type: "attack", nation: nat.id, target: pl.to });
}
