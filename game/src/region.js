// ทรัพยากรประจำพื้นที่: แผนที่แบ่งเป็นพื้นที่ 8×8 แต่ละพื้นที่มีของเด่นบนดิน 1 อย่าง และแหล่งแร่ใต้ดิน (ต้องสำรวจก่อนจึงรู้)
// คำนวณจากรหัสโลกล้วน ๆ ทุกเครื่องได้ผลตรงกัน ไม่ต้องบันทึก
import { CFG } from "./config.js";
import { T, hash } from "./world.js";
import { seasonRep } from "./season.js";

export const RSIZE = 64;
export const SURFACE = {
  fertile: { name: "ดินอุดม", desc: "ไร่ในพื้นที่นี้ได้อาหารเพิ่มวันละ 1 ต่อไร่" },
  timber:  { name: "ป่าไม้เนื้อดี", desc: "โกดังและโรงเลื่อยในพื้นที่นี้ได้ไม้เพิ่มวันละ 6" },
  game:    { name: "ฝูงสัตว์ป่า", desc: "คอกสัตว์ในพื้นที่นี้ได้อาหารเพิ่มวันละ 10" },
  fish:    { name: "แหล่งปลาชุม", desc: "ท่าเรือในพื้นที่นี้ได้อาหารเพิ่มวันละ 15" },
  horses:  { name: "ทุ่งม้าป่า", desc: "คอกม้าในพื้นที่นี้ให้ขี่ม้าได้ฟรี และขายม้าได้ทองวันละ 4" },
  herbs:   { name: "สมุนไพรหายาก", desc: "สถานรักษาในพื้นที่นี้ขายยาได้ทองวันละ 4 และราษฎรมีความสุขขึ้นวันละ 1" },
  rock:    { name: "หินผาแกร่ง", desc: "เหมืองหินในพื้นที่นี้ได้หินเพิ่มวันละ 5" },
};
export const UNDER = {
  iron:    { name: "สายแร่เหล็ก", desc: "เหมืองแร่ในพื้นที่นี้ได้เหล็กเพิ่มวันละ 2 · ขุดใต้ดินได้เหล็กวันละ 8" },
  gold:    { name: "สายแร่ทอง", desc: "เหมืองแร่ขุดใต้ดินได้ทองวันละ 25" },
  gems:    { name: "อัญมณี", desc: "เหมืองแร่ขุดใต้ดินได้อัญมณีวันละ 1 (ใช้ฝังของ ขายได้ และเพิ่มบารมี)" },
  crystal: { name: "ผลึกเวท", desc: "เหมืองแร่ขุดใต้ดินได้มานาวันละ 4 และแก่นดันเจี้ยน 1 ทุก 4 วัน" },
  coal:    { name: "ถ่านหิน", desc: "เหมืองแร่ขุดใต้ดินได้เครื่องมือวันละ 2 และอาวุธวันละ 1" },
};
const SK = Object.keys(SURFACE), UK = Object.keys(UNDER);
const cache = new WeakMap();
export function regions(world) {
  let R = cache.get(world); if (R) return R;
  const n = world.n, m = Math.ceil(n / RSIZE); R = [];
  for (let ry = 0; ry < m; ry++) for (let rx = 0; rx < m; rx++) {
    const c = { water: 0, forest: 0, grass: 0, mount: 0, land: 0 };
    for (let y = ry * RSIZE + 4; y < Math.min(n, (ry + 1) * RSIZE); y += 8) for (let x = rx * RSIZE + 4; x < Math.min(n, (rx + 1) * RSIZE); x += 8) {
      const t = (world.base || world.tile)[y * n + x];
      if (t <= T.WATER) c.water++; else { c.land++; if (t === T.FOREST || t === T.SWAMP) c.forest++; else if (t >= T.MOUNT) c.mount++; else c.grass++; }
    }
    const id = ry * m + rx, h = hash(rx, ry, world.seed + 77), h2 = hash(rx, ry, world.seed + 78), h3 = hash(rx, ry, world.seed + 79), tot = c.water + c.land;
    let surface = null, under = null;
    if (c.land >= 6) {
      const pool = [];
      if (c.water / tot > 0.25) pool.push("fish", "fish");
      if (c.forest / c.land > 0.35) pool.push("timber", "timber", "game", "herbs");
      if (c.grass / c.land > 0.4) pool.push("fertile", "fertile", "horses", "game");
      if (c.mount / c.land > 0.12) pool.push("rock", "rock");
      if (!pool.length) pool.push(...SK);
      surface = pool[Math.floor(h * pool.length)];
      if (h2 < 0.78) { const up = c.mount / c.land > 0.1 ? ["iron", "iron", "coal", "gold", "gems", "crystal"] : ["iron", "coal", "gold", "gems", "crystal", "crystal"]; under = up[Math.floor(h3 * up.length)]; }
    }
    R.push({ id, rx, ry, x: rx * RSIZE + RSIZE / 2, y: ry * RSIZE + RSIZE / 2, surface, under, land: c.land });
  }
  cache.set(world, R); return R;
}
export const regionAt = (world, x, y) => regions(world)[Math.floor(y / RSIZE) * Math.ceil(world.n / RSIZE) + Math.floor(x / RSIZE)];
export const SURVEY_COST = 25;
export const surveyed = (nat, id) => !!(nat.survey && nat.survey[id]);

const lv = b => b.lv || 1;
// เหมืองแร่ที่ขุดแร่ใต้ดิน (รวมเหมืองลึกเดิม): พื้นที่มีแร่ และเหมืองขั้น 3 หรือเจ้าของสำรวจพื้นที่แล้ว · ประเทศหนึ่งขุดได้พื้นที่ละ 2 เหมือง (ขั้นสูงก่อน)
export function deepMines(s, nat) {
  const by = new Map();
  for (const b of s.buildings) {
    if (b.nation !== nat.id || b.type !== "mine" || b.broken) continue;
    const R = regionAt(s.world, b.x, b.y); if (!R || !R.under || !(lv(b) >= 3 || surveyed(nat, R.id))) continue;
    const a = by.get(R.id) || []; a.push(b); by.set(R.id, a);
  }
  const out = []; for (const a of by.values()) out.push(...a.sort((p, q) => lv(q) - lv(p) || p.id - q.id).slice(0, 2));
  return out;
}
/* ---------- ทุกวัน: อาคารที่ตรงกับของเด่นของพื้นที่ได้ผลผลิตเพิ่ม · เหมืองแร่ขุดแร่ใต้ดิน ---------- */
export function dailyRegion(s, api) {
  const day = Math.floor(s.t / CFG.DAY), deep = new Set();
  for (const nat of s.nations) { nat.horseLand = 0; if (!nat.dormant) for (const b of deepMines(s, nat)) deep.add(b); }
  for (const b of s.buildings) {
    if (b.gone || b.type === "gone" || b.type === "site" || b.type === "capital") continue;
    const nat = s.nations[b.nation], R = regionAt(s.world, b.x, b.y); if (!R || nat.dormant) continue;
    const S = R.surface, U = R.under, t = b.type;
    if (S === "fertile" && t === "farm") nat.food += 1;
    else if (S === "timber" && (t === "store" || t === "sawmill")) nat.wood += 6;
    else if (S === "game" && t === "ranch") nat.food += 10;
    else if (S === "fish" && t === "port") nat.food += 15;
    else if (S === "horses" && t === "stable") { nat.gold += 4; nat.horseLand = 1; }
    else if (S === "herbs" && t === "healer") { nat.gold += 4; nat.happy = Math.min(100, nat.happy + 1); }
    else if (S === "rock" && t === "quarry") nat.stone += 5;
    if (U === "iron" && t === "mine") nat.iron = (nat.iron || 0) + 2;
    if (deep.has(b) && (lv(b) >= 3 || (day + b.id) % 2 === 0)) {      // ขั้น 3 ขุดเต็มทุกวัน · ขั้น 1–2 บนพื้นที่ที่สำรวจแล้ววันเว้นวัน
      if (U === "iron") nat.iron = (nat.iron || 0) + 8;
      else if (U === "gold") { nat.gold += 25; if (nat.today) nat.today.tax += 25; }
      else if (U === "gems") nat.gems = (nat.gems || 0) + 1;
      else if (U === "crystal") { if (day % 4 === 0) nat.ess = (nat.ess || 0) + 1; }
      else if (U === "coal") { nat.tools = (nat.tools || 0) + 2; nat.arms = (nat.arms || 0) + 1; }
    }
  }
}
export function regionCommand(s, nat, cmd) {
  const fail = error => ({ ok: false, error }), n = s.world.n;
  if (cmd.type === "survey") {
    if (!(cmd.x >= 0 && cmd.y >= 0 && cmd.x < n && cmd.y < n)) return fail("อยู่นอกแผนที่");
    const R = regionAt(s.world, cmd.x, cmd.y); if (!R || !R.surface) return fail("ตรงนั้นเป็นทะเล ไม่มีอะไรให้สำรวจ");
    if (surveyed(nat, R.id)) return fail("สำรวจพื้นที่นี้แล้ว");
    if (nat.gold < SURVEY_COST) return fail(`ต้องใช้ทอง ${SURVEY_COST}`);
    nat.gold -= SURVEY_COST; if (!nat.survey) nat.survey = {}; nat.survey[R.id] = 1;
    return { ok: true, under: R.under, name: R.under ? UNDER[R.under].name : "" };
  }
  if (cmd.type === "gemOut") {                       // เบิกอัญมณีจากคลังให้ผู้กล้าไปฝังของ
    const k = Math.min(nat.gems || 0, Math.max(1, Math.floor(cmd.n || 1))); if (k < 1) return fail("คลังไม่มีอัญมณี");
    nat.gems -= k; return { ok: true, n: k };
  }
  if (cmd.type === "hunter") {                       // ประกาศระดับนักล่าของผู้เล่นให้ทั้งห้องเห็น
    nat.hunter = { rep: Math.max(0, Math.min(999999, Math.floor(cmd.rep || 0))), title: String(cmd.title || "").slice(0, 4), fr: Math.max(0, Math.min(3, Math.floor(Number(cmd.fr) || 0))), st: String(cmd.st || "").slice(0, 28), lv: Math.max(0, Math.min(200, Math.floor(Number(cmd.lv) || 0))) };
    seasonRep(s, nat, nat.hunter.rep);
    return { ok: true };
  }
  if (cmd.type === "sellGems") {
    const k = Math.min(nat.gems || 0, Math.max(1, Math.floor(cmd.n || 1))); if (k < 1) return fail("ไม่มีอัญมณี");
    nat.gems -= k; nat.gold += 60 * k; nat.renown = (nat.renown || 0) + k; return { ok: true, n: k, gold: 60 * k };
  }
  return null;
}
// กฎการวางเหมืองแร่: ติดภูเขา (ห่างไม่เกิน 2 ช่อง) หรืออยู่บนพื้นที่ที่สำรวจพบแร่ใต้ดินแล้ว (นอกภูเขาได้พื้นที่ละ 2 แห่ง)
export function shaftRule(s, nat, x, y) {
  const R = regionAt(s.world, x, y);
  if (!R || !surveyed(nat, R.id)) return "ต้องสำรวจใต้ดินของพื้นที่นี้ก่อน (แท็บเมือง ทรัพยากรพื้นที่)";
  if (!R.under) return "ใต้ดินพื้นที่นี้ไม่มีแร่";
  if (s.buildings.filter(b => b.nation === nat.id && b.kind === "mine" && b.type !== "gone" && regionAt(s.world, b.x, b.y) === R && !nearMount(s, b.x, b.y)).length >= 2) return "พื้นที่หนึ่งมีเหมืองแร่นอกภูเขาได้ 2 แห่ง";
  return null;
}
const nearMount = (s, x, y) => { const n = s.world.n; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const t = s.world.tile[(y + dy) * n + x + dx]; if (t === T.MOUNT || t === T.PEAK) return true; } return false; };
export function mineRule(s, nat, x, y) {
  if (nearMount(s, x, y)) return null;
  const e = shaftRule(s, nat, x, y), R = regionAt(s.world, x, y);
  return !e ? null : R && surveyed(nat, R.id) && R.under ? e : "เหมืองแร่ต้องอยู่ห่างภูเขาไม่เกิน 2 ช่อง หรืออยู่บนพื้นที่ที่สำรวจพบแร่ใต้ดินแล้ว (นอกภูเขาได้พื้นที่ละ 2 แห่ง)";
}
