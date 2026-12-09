// ชั้นแอ็กชัน: ตอนผู้เล่นสิงร่างตัวละคร เดินและต่อสู้แบบเรียลไทม์ (หน่วยเวลาเป็นวินาทีจริง)
// ไม่แตะ DOM เลย เพื่อย้ายไปรันบนเซิร์ฟเวอร์ได้ภายหลัง ส่วนวาดภาพอ่านสถานะจากที่นี่อย่างเดียว
import { CFG, CLASSES, MONSTERS, PATHS } from "./config.js";
import { T, passable } from "./world.js";
import { raidPylon } from "./realm.js";
import { heroMul, skillPower, skillCd, perk } from "./realm.js";
import { threat } from "./frontier.js";
import { cursed } from "./peril.js";
import { applyEl, REACT_MUL, ELEMENTS, PATH_EL, runeMods, addRune, RUNES, awakeLv, awakePow, AWAKE_TIME, mountOf, mountDef, mountSpeed, weatherOf, WEATHER, crewOf, crewAdd, crewXp, crewStats } from "./extra.js";
import { H, mods, itemStat, SETS, GEMS, onKill, achieve, bountyKind, asLv, asPow, asCd, asSync, asUse, tire, AS_REQ } from "./hunter.js";

const SIGHT = 9, WILD = CFG.TERRITORY + 3;         // ระยะที่สัตว์ประหลาดเห็นเรา / ห่างเมืองเท่าไรจึงเริ่มมีสัตว์ประหลาด
const HABITAT = {
  [T.GRASS]: ["slime", "wolf", "goblin"], [T.FOREST]: ["wolf", "goblin", "goblin"], [T.SWAMP]: ["slime", "slime", "skeleton"],
  [T.DESERT]: ["skeleton", "skeleton", "goblin"], [T.BEACH]: ["slime", "skeleton"], [T.TUNDRA]: ["wolf", "golem"],
  [T.SNOW]: ["golem", "wolf"], [T.MOUNT]: ["golem", "goblin"],
};

const HARD_HP = 3, HARD_DMG = 3.2;               // ความยากของสัตว์ประหลาดทั่วไป (เดิม 1 และ 1.2)
export function createAction(sim) {
  let seed = (sim.world.seed ^ 0x5bd1e995) | 0;
  return {
    sim, hero: null, monsters: [], shots: [], texts: [], events: [],
    allies: [], army: [], corpses: [], zones: [], hazards: [], pcd: [0, 0, 0], buff: {},   // พลังประจำสาย: พวกพ้อง ทหารเงาที่เก็บไว้ ศพ วงพลัง คูลดาวน์ บัฟ
    bag: { gold: 0, potions: 2, weapon: 0, armor: 0, items: [], eq: {} },   // ของติดตัวผู้เล่น อยู่ครบแม้เปลี่ยนร่าง
    rage: 0, mounted: false, now: 0, el: null, rm: null,   // เกจตื่นพลัง ขี่พาหนะ นาฬิกา ธาตุและรูนของท่าที่กำลังใช้
    face: { x: 1, y: 0 }, moving: false, swing: 0, atkCd: 0, skillCd: 0, guard: 0, calm: 0, hurt: 0, spawnIn: 0,
    fallen: null, nextId: 1, dealt: 0, onSlay: null, onRaise: null, onBeast: null,   // onBeast(b, m, dead): โหมดหลายคนรายงานผลการสู้กับผู้บุกรุกผ่านเซิร์ฟเวอร์แทนการแก้ตรง ๆ
       // onSlay(id, cause): ผู้เรียกกำหนดว่าร่างตายแล้วแจ้งใคร (ตัวจำลองในเครื่อง หรือเซิร์ฟเวอร์)
    rand() { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), seed | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; },
  };
}

// ของสวมใส่เป็นชิ้น: 3 ช่อง (อาวุธ เกราะ เครื่องราง) ตกจากสัตว์ประหลาด ยิ่งเลเวลสูงยิ่งดี
// ช่องสวมใส่ 7 ช่อง · ของมี 6 ประเภท (เครื่องรางใส่ได้ 2 ชิ้น)
export const SLOTS = { weapon: "อาวุธ", helm: "หมวก", armor: "เกราะ", gloves: "ถุงมือ", boots: "รองเท้า", charm: "เครื่องราง 1", charm2: "เครื่องราง 2" };
export const KINDS = { weapon: "อาวุธ", helm: "หมวก", armor: "เกราะ", gloves: "ถุงมือ", boots: "รองเท้า", charm: "เครื่องราง" };
// ค่าพลังต่อหน่วยความแรงของแต่ละประเภท
const KSTAT = { weapon: { atk: 2 }, helm: { def: 0.5, hp: 4 }, armor: { def: 1, hp: 6 }, gloves: { atk: 0.9, def: 0.2 }, boots: { def: 0.3, hp: 5 }, charm: { hp: 10, atk: 0.8 } };
// ของชิ้นนี้ควรลงช่องไหน: เครื่องรางเลือกช่องว่างก่อน ไม่ว่างก็แทนชิ้นที่อ่อนกว่า
export function slotOf(bag, it) {
  if (it.slot !== "charm") return it.slot;
  const a = bag.eq.charm, b = bag.eq.charm2; if (!a) return "charm"; if (!b) return "charm2";
  return itemScore(a) <= itemScore(b) ? "charm" : "charm2";
}
export function equip(bag, it, slot) { slot = slot || slotOf(bag, it); const i = bag.items.indexOf(it); if (i >= 0) bag.items.splice(i, 1); const cur = bag.eq[slot]; if (cur) bag.items.push(cur); bag.eq[slot] = it; return cur; }
export function unequip(bag, slot) { const it = bag.eq[slot]; if (it) { bag.items.push(it); delete bag.eq[slot]; } return it; }
export const sellPrice = it => 5 * (it.q + 1) * (1 + it.lvl) + (it.up || 0) * 10 * (it.q + 1);
export const RARITY = [{ name: "ธรรมดา", color: "#d9d3bd", k: 1 }, { name: "ชั้นดี", color: "#7fc0ff", k: 1.6 }, { name: "หายาก", color: "#c79bff", k: 2.4 }, { name: "ตำนาน", color: "#ffb23a", k: 3.6 }, { name: "ของถ้ำ", color: "#ff5ad0", k: 5 }];
const RELIC_NAMES = { weapon: "เขี้ยวผู้เฝ้า", helm: "มงกุฎใต้พิภพ", armor: "เกราะใต้พิภพ", gloves: "กรงเล็บผู้เฝ้า", boots: "ฝีเท้าเงามืด", charm: "ดวงแก่นถ้ำ" };
const ITEM_NAMES = { weapon: ["คมเขี้ยว", "เหล็กกล้า", "ผ่าพายุ", "กลืนตะวัน"], armor: ["หนังฟอก", "เกล็ดเหล็ก", "ผู้พิทักษ์", "เปลือกมังกร"], charm: ["ลูกปัดไม้", "ตราเงิน", "ดวงตาโบราณ", "หัวใจดวงดาว"], helm: ["หนัง", "เหล็ก", "อัศวิน", "มังกร"], gloves: ["ผ้า", "หนังหนา", "นักรบ", "เพลิงกัลป์"], boots: ["หนัง", "นักเดินทาง", "สายลม", "ดาวตก"] };
export const eqStat = (a, key) => { let v = 0; for (const slot in SLOTS) { const it = a.bag.eq && a.bag.eq[slot]; if (it) v += itemStat(it, key); } return v; };
// ตัวคูณของผู้กล้า + ผลจากร่างตื่นพลัง พาหนะ สภาพอากาศ กติกาท้าทาย และสมบัติเอกของประเทศ
const outdoor = a => !a.cave;
const instMod = a => (a.cave && a.cave.inst && a.cave.inst.mod) || "";
const M = (a, p) => {
  const m = mods(a.bag, p.cls);
  if (a.buff.awake > 0) { m.atk *= awakePow(awakeLv(a.bag)); m.speed *= 1.2; m.cd *= 0.7; }
  if (a.mounted) { const mt = mountOf(a.bag); m.speed *= mt ? mountSpeed(mt.lvl, mt.kind) : 1.5; }
  if (outdoor(a)) { const w = weatherOf(a.sim), W = WEATHER[w]; if (W.safe && !W.safe.includes(p.nation)) { if (w === "blizzard") m.speed *= 0.85; else if (w === "acid") m.taken *= 1.1; else if (w === "fog") m.crit -= 0.1; else if (w === "heat") m.potion *= 0.75; } }
  if (instMod(a) === "glass") { m.atk *= 1.3; m.taken *= 1.5; }
  const G = a.sim.realm && a.sim.realm.grand; if (G) for (const r of G.relics) if (r.owner === p.nation) { if (r.id === 0) m.atk *= 1.1; else if (r.id === 1) m.taken *= 0.9; else m.cd *= 0.9; }
  return m;
};
const KLIST = ["weapon", "helm", "armor", "gloves", "boots", "charm"];
function stats(it, k, wk) { const S = KSTAT[it.slot]; for (const key in S) it[key] = Math.round(S[key] * k * (key === "atk" && it.slot === "weapon" ? wk : 1)); return it; }
function rollItem(a, lvl, cap = 1, floorQ = 0) {      // cap = ระดับสูงสุดที่ตกได้: มอนทั่วไป 1 (ชั้นดี) ตัวหัวหน้า 2 (หายาก) บอส 3 (ตำนาน)
  const slot = KLIST[Math.floor(a.rand() * KLIST.length)], r = a.rand(), q = Math.max(floorQ, Math.min(cap, r < 0.06 ? 3 : r < 0.2 ? 2 : r < 0.5 ? 1 : 0)), k = RARITY[q].k * (1 + lvl * 0.25);
  const it = { id: a.nextId++, slot, q, lvl, name: `${KINDS[slot]}${ITEM_NAMES[slot][q]}` };
  if (q >= 1 && a.rand() < 0.6) it.set = Math.floor(a.rand() * SETS.length);
  return stats(it, k, 1);
}
// ของชดเชย: ของหายาก n ชิ้นตามเลเวล ใส่กระเป๋า
export function gift(a, lvl, n) { const out = []; for (let i = 0; i < n && a.bag.items.length < 40; i++) { const it = rollItem(a, lvl, 2, 2); a.bag.items.push(it); out.push(it); } return out; }
// ของถ้ำ: ตกจากผู้เฝ้าดันเจี้ยนเท่านั้น แรงกว่าของคราฟขั้นเดียวกัน ยิ่งชั้นลึกยิ่งแรง
function relic(a, floor) {
  const slot = KLIST[Math.floor(a.rand() * KLIST.length)], lvl = floor * 2 + 2, k = RARITY[4].k * (1 + lvl * 0.25);
  return stats({ id: a.nextId++, slot, q: 4, lvl, name: `${RELIC_NAMES[slot]} ชั้น ${floor}`, set: Math.floor(a.rand() * SETS.length) }, k, 1.1);
}
function give(a, it) {
  const p = a.hero, slot = slotOf(a.bag, it), cur = a.bag.eq[slot];
  if (!cur || itemScore(it) > itemScore(cur)) { if (cur) a.bag.items.push(cur); a.bag.eq[slot] = it; say(a, p.x, p.y - 1.9, `สวม${it.name}`, RARITY[it.q].color); }
  else { a.bag.items.push(it); say(a, p.x, p.y - 1.9, `ได้${it.name}`, RARITY[it.q].color); }
  if (a.bag.items.length > 30) { a.bag.items.sort((x, y) => itemScore(y) - itemScore(x)); const out = a.bag.items.pop(); a.bag.gold += 5 * (out.q + 1); }
}
export const itemScore = it => itemStat(it, "atk") * 3 + itemStat(it, "def") * 4 + itemStat(it, "hp") * 0.5;
export const itemText = it => [it.up ? `ตีบวก +${it.up}` : "", itemStat(it, "atk") ? `โจมตี +${itemStat(it, "atk")}` : "", itemStat(it, "def") ? `กันภัย +${itemStat(it, "def")}` : "", itemStat(it, "hp") ? `ชีวิต +${itemStat(it, "hp")}` : "", it.gem ? `ฝัง${GEMS[it.gem][0]}` : "", it.set !== undefined ? `ชุด${SETS[it.set].name}` : ""].filter(Boolean).join(" · ");
export const maxHp = (a, p) => Math.round((CLASSES[p.cls].hp + (p.lvl - 1) * 14 + a.bag.armor * 12 + eqStat(a, "hp")) * PATHS[p.nation].hp * heroMul(a.sim.nations[p.nation]) * (perk(a.sim.nations[p.nation], 90) ? 1.15 : 1) * M(a, p).hp);
export const xpNeed = lvl => Math.round(60 * Math.pow(lvl, 1.9));
// ล่ามอนเลเวลต่ำกว่าเรา 3 ขึ้นไปได้น้อยลงเลเวลละ 25% (ต่ำสุด 10%) · สูงกว่าเราได้เพิ่มเลเวลละ 10% (สูงสุด +50%)
export const gapK = (hl, ml) => { const d = hl - ml; return d >= 3 ? Math.max(0.1, 1 - 0.25 * (d - 2)) : d < 0 ? Math.min(1.5, 1 - 0.1 * d) : 1; };
const BOSSY = { boss: 1, dgboss: 1, wboss: 1, gate: 1 };
export const skillOpen = (a, i) => asLv(a.bag, i) > 0;
// สายมังกร: ทองในคลังทุก 200 เพิ่มพลัง 2% สูงสุด 20%
const hoard = (a, p) => (PATHS[p.nation].hoard ? 1 + Math.min(0.2, Math.floor((a.sim.nations[p.nation].gold || 0) / 200) * 0.02) : 1);
const power = (a, p) => (CLASSES[p.cls].atk.dmg + (p.lvl - 1) * 2 + a.bag.weapon * 3 + eqStat(a, "atk")) * PATHS[p.nation].dmg * heroMul(a.sim.nations[p.nation]) * hoard(a, p) * M(a, p).atk * (a.rm ? a.rm.pow : 1) * (a.buff.frenzy > 0 ? 1.6 : 1) * (a.buff.wyrm > 0 ? 2 : 1);

export function enter(a, person) {
  a.hero = person; a.fallen = null;
  if (!(person.hp > 0)) person.hp = maxHp(a, person);
  a.atkCd = a.skillCd = a.guard = a.swing = 0; a.pcd = [0, 0, 0]; a.buff = {}; a.zones.length = 0; a.hazards.length = 0; a.corpses.length = 0;
  a.allies = a.army.map((u, i) => ({ ...u, x: person.x + Math.cos(i * 2.1) * 1.5, y: person.y + Math.sin(i * 2.1) * 1.5, hp: u.max, life: Infinity, cd: 0, flash: 0, dirX: 1, src: u }));
  crewOf(a.bag).forEach((c, i) => { if (!c.on || !MONSTERS[c.kind]) return; const st = crewStats(c, MONSTERS[c.kind], !!BOSSY[c.kind]); Object.assign(addAlly(a, c.kind, `${MONSTERS[c.kind].name} ${"★".repeat(c.star)} ลว.${c.lvl}`, person.x + Math.cos(i * 2.1 + 1) * 1.8, person.y + Math.sin(i * 2.1 + 1) * 1.8, st.hp, st.dmg, (MONSTERS[c.kind].speed || 3) + 1.2, Infinity), { crew: c.id }); });
  const pet = a.bag.pet; if (pet && MONSTERS[pet.kind]) Object.assign(addAlly(a, pet.kind, `สัตว์เลี้ยง ${MONSTERS[pet.kind].name}`, person.x - 1, person.y + 0.6, Math.round(pet.max * 1.5), pet.dmg * 1.2, MONSTERS[pet.kind].speed + 1.2, Infinity), { pet: true });
}
// หน่วยพิเศษจากค่ายประจำสายเดินตามผู้ปกครองออกไปสู้ (สูงสุด count หน่วย อยู่จนกว่าจะออกจากร่าง)
export function escort(a, count) {
  const p = a.hero, kind = "troop" + p.nation, def = MONSTERS[kind];
  for (let i = 0; i < count; i++) addAlly(a, kind, def.name, p.x + Math.cos(i * 2.1 + 1) * 1.6, p.y + Math.sin(i * 2.1 + 1) * 1.6, def.hp, def.dmg, def.speed + 0.4, Infinity, def.tint);
}
/* ---------- ถ้ำดันเจี้ยน: แผนที่แยก 48×48 สร้างจากเลขดันเจี้ยนและชั้น ทุกคนเห็นผังเดียวกัน ผู้เฝ้าอยู่ห้องในสุด ---------- */
const CAVE_N = 48, CAVE_KINDS = [["goblin", "wolf", "golem"], ["slime", "skeleton", "goblin"], ["skeleton", "skeleton", "golem"]];
export function enterCave(a, idx, floor, name, inst) {   // inst = ถ้ำเฉพาะตัว (เกต หอคอย): { tag, id, lvl, boss: { kind, name, hp, dmg } } บอสอยู่ในเครื่องเรา
  const p = a.hero, n = CAVE_N, tile = new Uint8Array(n * n).fill(T.PEAK), T0 = threat(a.sim);
  let seed = (idx * 7919 + floor * 104729 + 12345) | 0;
  const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), seed | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const dig = (x0, y0, w, h) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) if (x > 0 && y > 0 && x < n - 1 && y < n - 1) tile[y * n + x] = T.GRASS; };
  const rooms = [{ x: 24, y: 43, w: 5, h: 4 }];
  for (let i = 0; i < 5; i++) rooms.push({ x: 8 + Math.floor(rnd() * 32), y: 36 - i * 6 + Math.floor(rnd() * 3), w: 5 + Math.floor(rnd() * 4), h: 4 + Math.floor(rnd() * 3) });
  rooms.push({ x: 24, y: 6, w: 11, h: 8 });
  rooms.forEach((r, i) => {
    dig(r.x - (r.w >> 1), r.y - (r.h >> 1), r.w, r.h);
    if (i) { const q = rooms[i - 1]; dig(Math.min(q.x, r.x), q.y, Math.abs(q.x - r.x) + 2, 2); dig(r.x, Math.min(q.y, r.y), 2, Math.abs(q.y - r.y) + 2); }
  });
  for (const m of a.monsters) if (m.beast) m.beast.wrapped = false;
  a.monsters.length = 0; a.shots.length = 0; a.zones.length = 0; a.hazards.length = 0; a.corpses.length = 0;
  a.cave = { n, tile, idx, floor, name, back: { x: p.x, y: p.y }, exit: { x: 24.5, y: 44.5 }, boss: { x: 24.5, y: 6.5 }, won: false, inst: inst || null };
  p.x = 24.5; p.y = 43.5; a.allies.forEach((u, i) => { u.x = 23.5 + (i % 3); u.y = 44.5; });
  const kinds = CAVE_KINDS[idx % 3], lvl = inst ? inst.lvl : floor * 2 + Math.floor(T0 / 2), soft = lvl <= 3 ? 0.6 : lvl <= 6 ? 0.8 : 1;   // ถ้ำและด่านเลเวลต้นเบาลง ให้ผู้กล้าใหม่ฝึกได้
  if (inst) { const B = inst.boss, hp = Math.round(B.hp); a.monsters.push({ id: a.nextId++, kind: B.kind, lvl, x: 24.5, y: 6.5, hp, max: hp, elite: true, dmg: B.dmg, cd: 0, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, inst: true, mech: 1, title: B.name }); }
  for (let i = 1; i < rooms.length - 1; i++) for (let j = 0, c = 2 + Math.floor(rnd() * 2) + (floor > 5 ? 1 : 0); j < c; j++) {
    const r = rooms[i], kind = kinds[Math.floor(rnd() * kinds.length)], def = MONSTERS[kind], elite = rnd() < (soft < 1 ? 0.1 : 0.2), hp = Math.round(def.hp * HARD_HP * soft * (1 + 0.35 * (lvl - 1)) * (elite ? 2.2 : 1));
    a.monsters.push({ id: a.nextId++, kind, lvl, x: r.x + (rnd() - 0.5) * (r.w - 2) + 0.5, y: r.y + (rnd() - 0.5) * (r.h - 2) + 0.5, hp, max: hp, elite, dmg: def.dmg * HARD_DMG * soft * (1 + 0.3 * (lvl - 1)) * (elite ? 1.5 : 1), cd: 0, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0 });
  }
  if (inst && inst.mod === "fierce") for (const m of a.monsters) m.dmg *= 1.35;
}
export function leaveCave(a) {
  const c = a.cave; if (!c) return;
  if (a.hero) { a.hero.x = c.back.x; a.hero.y = c.back.y; a.allies.forEach(u => { u.x = c.back.x; u.y = c.back.y; }); }
  for (const m of a.monsters) if (m.beast) m.beast.wrapped = false;
  a.monsters.length = 0; a.shots.length = 0; a.zones.length = 0; a.hazards.length = 0; a.corpses.length = 0; a.cave = null;
}
export function leave(a) { if (a.cave) leaveCave(a); a.hero = null; a.texts.length = 0; a.allies.length = 0; a.zones.length = 0; a.hazards.length = 0; for (const m of a.monsters) if (m.beast) m.beast.wrapped = false; a.monsters.length = 0; a.shots.length = 0; }

function walkable(a, x, y, hero) {
  const w = a.cave || a.sim.world, n = w.n;
  if (!(x >= 0 && y >= 0 && x < n && y < n)) return false;
  const t = w.tile[(y | 0) * n + (x | 0)];
  if (a.cave) return passable(t);
  if (hero && a.mounted && mountDef(a.bag) && mountDef(a.bag).climb) return true;   // พาหนะปีนเขา
  if (hero && t <= T.WATER) return true;             // ผู้กล้าว่ายน้ำได้ (ช้าลง และสู้ไม่ได้ระหว่างว่าย)
  if (hero && (a.buff.wyrm > 0 || (a.buff.bridge > 0 && t <= T.WATER))) return true;   // ร่างมังกรบินได้ทุกที่ สะพานน้ำแข็งเดินบนน้ำได้
  return passable(t);
}
function capitalDist(a, x, y) {
  let d = 1e9;
  for (const nat of a.sim.nations) d = Math.min(d, Math.hypot(nat.cx + 0.5 - x, nat.cy + 0.5 - y));
  return d;
}
function moveBy(a, o, dx, dy, wildOnly) {
  const ok = (x, y) => walkable(a, x, y, o === a.hero) && (!wildOnly || a.cave || capitalDist(a, x, y) > WILD - 2);
  if (ok(o.x + dx, o.y)) o.x += dx;
  if (ok(o.x, o.y + dy)) o.y += dy;
}
const say = (a, x, y, text, color) => a.texts.push({ x, y, text, color, t: 0 });

function spawn(a) {
  if (a.cave) return;                               // ในถ้ำมีสัตว์ประหลาดประจำห้องอยู่แล้ว ไม่เกิดเพิ่ม
  const h = a.hero, ang = a.rand() * 6.283, d = 12 + a.rand() * 9, x = h.x + Math.cos(ang) * d, y = h.y + Math.sin(ang) * d;
  if (!walkable(a, x, y)) return;
  const cd = capitalDist(a, x, y);
  if (cd < WILD) return;
  const kinds = HABITAT[a.sim.world.tile[(y | 0) * a.sim.world.n + (x | 0)]];
  if (!kinds) return;
  let kind = kinds[Math.floor(a.rand() * kinds.length)]; const ring0 = Math.floor((cd - WILD) / 22); if (kind === "golem" && ring0 < 2) kind = "wolf";      // วงในสุดรอบเมืองไม่มีโกเลม ให้ผู้กล้าเลเวลต้นในแดนหนาวพอล่าได้
  const def = MONSTERS[kind], ring = Math.floor((cd - WILD) / 22), lvl = 1 + ring + Math.floor((threat(a.sim) - 1) * Math.min(1, 0.25 + ring * 0.25) / 2);   // ยิ่งไกลเมืองและยิ่งนานยิ่งโหด
  const cz = cursed(a.sim, x | 0, y | 0);
  const elite = a.rand() < (cz ? 0.35 : 0.18) * (lvl <= 1 ? 0.3 : lvl === 2 ? 0.6 : 1) * (ring0 >= 2 && weatherOf(a.sim) !== "clear" ? 1.6 : 1);                    // จ่าฝูง: ถึกและแรงกว่า ให้ของมากกว่า
  const ease = lvl <= 1 ? 0.45 : lvl === 2 ? 0.65 : lvl === 3 ? 0.85 : 1;      // มอนเลเวล 1 ถึง 2 หน้าเมืองเบากว่า ให้ผู้กล้าเลเวลต้นพอล่าได้
  const lv2 = lvl + (cz ? 3 : 0), hp = Math.round(def.hp * HARD_HP * ease * (1 + 0.4 * (lv2 - 1)) * (elite ? 2.4 : 1));
  a.monsters.push({ id: a.nextId++, kind, lvl, x, y, hp, max: hp, elite, dmg: def.dmg * HARD_DMG * ease * (1 + 0.3 * (lvl - 1)) * (elite ? 1.5 : 1), cd: 0, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0 });
}

export function hit(a, m, dmg, kx, ky) {
  const p = a.hero;
  dmg = Math.max(1, Math.round(dmg * (0.9 + a.rand() * 0.2)));
  const hm = M(a, p), crit = a.rand() < (a.buff.hunt > 0 ? 0.5 : 0.1) + hm.crit; if (crit) dmg = Math.round(dmg * hm.critMul);
  if (!m.pvp && m.hp < m.max * 0.3) dmg = Math.round(dmg * hm.exec);
  if (a.el && !m.pvp) {                              // ธาตุ: ติดสถานะ หรือชนกับธาตุเดิมเกิดปฏิกิริยา
    if (m.el && m.elU < a.now) m.el = null;
    let k = outdoor(a) && WEATHER[weatherOf(a.sim)].el === a.el ? 1.2 : 1; const had = m.el, rx = applyEl(m, a.el); m.elU = a.now + 6; m.lel = a.el;
    if (rx) { k *= REACT_MUL; say(a, m.x, m.y - 1.5, rx, ELEMENTS[a.el].color); if (a.el === "shock" || had === "shock") m.cd = Math.max(m.cd, 1.2); a.events.push({ type: "blast", x: m.x, y: m.y - 0.3, size: 0.8 }); }
    dmg = Math.round(dmg * k);
  }
  if (m.frozen > 0 && !m.pvp && PATHS[p.nation].id === "ice") { dmg = Math.round(dmg * 1.4); if (!(m.shat > a.now)) { m.shat = a.now + 1; say(a, m.x, m.y - 2, "แตกละเอียด!", "#c8f0ff"); } }
  if (m.beast && m.beast.sh) { dmg = Math.max(1, Math.round(dmg * 0.1)); if (!(m.shSay > a.now)) { m.shSay = a.now + 1.5; say(a, m.x, m.y - 3, "เกราะ! ไปทำลายเสาพลัง", "#9fd0ff"); } }
  else if (m.beast && m.beast.brk > a.sim.t) dmg = Math.round(dmg * 1.5);
  if (m.pyl) { const pe = m.pyl.b.sh && m.pyl.b.sh.py[m.pyl.k] && m.pyl.b.sh.py[m.pyl.k].el; if (a.el && a.el !== pe) dmg *= 2; else if (a.el && a.el === pe) { dmg = Math.round(dmg * 0.5); say(a, m.x, m.y - 2.6, "ธาตุเดียวกับเสา ไม่ค่อยเข้า", "#b0b0b0"); } }
  if (!(a.buff.awake > 0)) a.rage = Math.min(100, a.rage + 2);
  if (hm.leech && p.hp > 0) p.hp = Math.min(maxHp(a, p), p.hp + Math.max(1, Math.round(dmg * hm.leech)));
  if (a.buff.hunt > 0 && m.hp < m.max * 0.4) dmg *= 2;
  a.dealt += dmg;
  if (m.pvp) {                                       // คู่ต่อสู้เป็นผู้เล่นอีกคน: ส่งความเสียหายไปให้เครื่องเขาตัดสิน ไม่ฆ่าที่นี่
    m.pvpDmg = (m.pvpDmg || 0) + dmg; m.flash = 0.14;
    say(a, m.x, m.y - 0.8, crit ? `${dmg}!` : String(dmg), "#ffb0a0");
    a.events.push({ type: "hit", x: m.x, y: m.y - 0.4, ang: Math.atan2(ky, kx) });
    return;
  }
  m.hp -= dmg; m.flash = 0.14; m.kx = kx * (m.elite ? 2 : 5); m.ky = ky * (m.elite ? 2 : 5);
  for (const o of a.monsters) if (o !== m && !o.pvp && Math.abs(o.x - m.x) + Math.abs(o.y - m.y) < (p.lvl <= 3 ? 3.5 : 7)) o.alert = 6;     // ตีตัวหนึ่ง ทั้งฝูงรู้ตัว
  say(a, m.x, m.y - 0.8, crit ? `${dmg}!` : String(dmg), crit ? "#ffd24a" : "#ffffff");
  a.events.push({ type: "hit", x: m.x, y: m.y - 0.4, ang: Math.atan2(ky, kx), crit, el: a.el });
  if (m.hp > 0) return;
  const guardian = !!(a.cave && (m.inst || (m.beast && m.beast.dg !== undefined)));
  if (!m.beast && MONSTERS[m.kind] && ((m.inst && a.rand() < 0.2) || (!m.inst && m.elite && a.rand() < 0.1))) {      // จับเป็นลูกน้อง
    const r = crewAdd(a.bag, m.kind, m.lvl);
    if (!r.full) { say(a, p.x, p.y - 3.4, r.dup ? `${MONSTERS[m.kind].name} ดาวขึ้นเป็น ${r.c.star}` : `ได้ลูกน้อง ${MONSTERS[m.kind].name}`, "#ffd24a"); if (a.onCrew) a.onCrew(r); }
  }
  for (const c of crewXp(a.bag, 2 + m.lvl * 2)) say(a, p.x, p.y - 3, `${MONSTERS[c.kind].name} เลเวล ${c.lvl}`, "#9fe8ff");
  if (guardian || (m.elite && a.rand() < 0.06)) { const id = addRune(a.bag, a.rand()); say(a, p.x, p.y - 2.6, `ได้${RUNES[id].name}`, "#9fe8ff"); }
  if (m.inst && a.cave) { a.cave.won = true; a.bag.potions += 1; a.events.push({ type: "levelup", x: p.x, y: p.y }); if (a.onInst) a.onInst(a.cave.inst); }
  else if (guardian) { a.cave.won = true; a.bag.potions += 2; give(a, relic(a, a.cave.floor)); a.events.push({ type: "levelup", x: p.x, y: p.y }); }   // ผู้เฝ้าล้ม: ของถ้ำหนึ่งชิ้น
  const bossy = !!(m.inst || BOSSY[m.kind]), day = Math.floor(a.sim.t / CFG.DAY), rk = bossy ? 1 : gapK(p.lvl, m.lvl) * tire(a.bag, m.kind, day);
  const def = MONSTERS[m.kind], ek = m.elite ? 3 : 1, bk = m.kind === bountyKind(a.sim.world.seed, day) ? 1.5 : 1, gold = Math.round(def.gold * 0.6 * rk * ek * m.lvl * (0.7 + a.rand() * 0.6) * (PATHS[a.hero.nation].hunt || 1) * hm.gold * bk), xp = Math.max(1, Math.round(def.xp * m.lvl * ek * hm.xp * rk));
  if (!m.beast || guardian) { const k = onKill(a.bag, a.sim.world.seed, a.sim.t, m, gold, guardian, a.cave ? a.cave.floor : 0); if (k.bounty) say(a, m.x, m.y - 2.2, "ค่าหัว! ทอง +50%", "#ffd24a"); if ((m.elite || guardian) && a.rand() < (guardian ? 1 : 0.25)) { H(a.bag).gems++; say(a, p.x, p.y - 2.3, "ได้อัญมณี 1 เม็ด", "#7fd8ff"); } }
  a.events.push({ type: "poof", x: m.x, y: m.y });
  a.corpses.push({ x: m.x, y: m.y, kind: m.kind, lvl: m.lvl, max: m.max, dmg: m.dmg, t: 30 });
  if (a.tame && !m.beast && !m.elite && m.kind !== "boss" && !a.cave && (!a.bag.pet || m.lvl > a.bag.pet.lvl) && a.rand() < 0.08) {      // มีคอกสัตว์: จับสัตว์ประหลาดมาเป็นคู่หู (ตัวที่เลเวลสูงกว่าแทนตัวเก่า)
    a.bag.pet = { kind: m.kind, lvl: m.lvl, max: m.max, dmg: m.dmg };
    for (let i = a.allies.length - 1; i >= 0; i--) if (a.allies[i].pet) a.allies.splice(i, 1);
    Object.assign(addAlly(a, m.kind, `สัตว์เลี้ยง ${def.name}`, m.x, m.y, Math.round(m.max * 1.5), m.dmg * 1.2, def.speed + 1.2, Infinity), { pet: true });
    say(a, m.x, m.y - 1.9, `จับ${def.name}เลเวล ${m.lvl} เป็นสัตว์เลี้ยงได้!`, "#ffe27a"); if (a.onPet) a.onPet();
  }
  if (m.parasite) for (let i = 0; i < 2; i++) addAlly(a, "slime", "แมลงปรสิต", m.x + i * 0.5, m.y, 30 + p.lvl * 6, 5 + p.lvl * 2, 3.6, 30, "#9be04a");
  a.bag.gold += gold; p.xp += xp;
  say(a, m.x, m.y - 1.3, `+${xp} ประสบการณ์ · +${gold} ทอง${rk < 1 ? (gapK(p.lvl, m.lvl) < 1 ? " (มอนอ่อนเกินไป)" : " (ล่าชนิดนี้ซ้ำมากไป)") : ""}`, rk < 1 ? "#a8a8a8" : "#9fe08a");
  if (guardian || (m.elite && !bossy && a.rand() < 0.03)) { H(a.bag).books = (H(a.bag).books || 0) + 1; say(a, p.x, p.y - 2.3, "ได้ตำราสกิล 1 เล่ม", "#c79bff"); }
  const r = a.rand() / (m.elite ? 2.5 : 1);
  if (bossy) give(a, rollItem(a, m.lvl, 3, 1));
  else if (r < 0.05) { a.bag.potions++; say(a, p.x, p.y - 1.6, "ได้ยาฟื้นพลัง", "#ff9ab0"); }
  else if (r < 0.06 && a.bag.weapon < 9) { a.bag.weapon++; say(a, p.x, p.y - 1.6, `ได้อาวุธดีขึ้น (+${a.bag.weapon})`, "#ffd24a"); }
  else if (r < 0.07 && a.bag.armor < 9) { a.bag.armor++; say(a, p.x, p.y - 1.6, `ได้เกราะดีขึ้น (+${a.bag.armor})`, "#8fd0ff"); }
  else if (r < 0.14) {                               // ของสวมใส่เป็นชิ้น: ดีกว่าที่ใส่อยู่ก็ใส่ให้เลย กระเป๋าเก็บได้ 12 ชิ้น
    give(a, rollItem(a, m.lvl, m.elite ? 2 : 1));
  }
  while (p.xp >= xpNeed(p.lvl)) {
    p.xp -= xpNeed(p.lvl); p.lvl++; p.hp = maxHp(a, p); H(a.bag).lvls++;
    a.events.push({ type: "levelup", x: p.x, y: p.y });
    say(a, p.x, p.y - 2, `เลเวลอัป! เลเวล ${p.lvl}`, "#ffe27a");
  }
  for (const i of asSync(a.bag, p.lvl, a.sim.nations[p.nation])) {
    const nm = i === 3 ? CLASSES[p.cls].skill.name : PATHS[p.nation].skills[i].name; say(a, p.x, p.y - 3.1, `ปลดล็อกสกิล "${nm}"`, "#c79bff"); a.events.push({ type: "levelup", x: p.x, y: p.y }); if (a.onSkill) a.onSkill(nm);
  }
  for (const t of achieve(a.bag)) { say(a, p.x, p.y - 2.6, `ได้ฉายา "${t.name}"`, "#ffd24a"); a.events.push({ type: "levelup", x: p.x, y: p.y }); }
}
function addAlly(a, kind, name, x, y, hp, dmg, speed, life, tint) {
  const u = { id: a.nextId++, kind, name, x, y, hp, max: hp, dmg, speed, life, tint, cd: 0, flash: 0, dirX: 1 };
  a.allies.push(u); a.events.push({ type: "dark", x, y });
  return u;
}
// โจมตีทุกตัวในวง (cx, cy, r) ถ้าให้ arc มาด้วยจะนับเฉพาะตัวที่อยู่ในมุมหน้า
function sweep(a, cx, cy, r, dmg, dir, arc) {
  let n = 0;
  for (const m of a.monsters) {
    const dx = m.x - cx, dy = m.y - cy, d = Math.hypot(dx, dy);
    if (m.hp <= 0 || d > r + 0.4) continue;
    if (arc !== undefined && d > 0.5) { let da = Math.atan2(dy, dx) - dir; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > arc) continue; }
    hit(a, m, dmg, d > 0.01 ? dx / d : Math.cos(dir), d > 0.01 ? dy / d : Math.sin(dir)); n++;
  }
  return n;
}
function nearest(a, range) {
  let best = null, bd = range;
  for (const m of a.monsters) { const d = Math.hypot(m.x - a.hero.x, m.y - a.hero.y); if (m.hp > 0 && d < bd) { bd = d; best = m; } }
  return best;
}
const shoot = (a, ang, dmg, c, kind) => a.shots.push({ x: a.hero.x, y: a.hero.y - 0.4, vx: Math.cos(ang) * c.atk.speed, vy: Math.sin(ang) * c.atk.speed, life: c.atk.range / c.atk.speed, dmg, splash: c.atk.splash || 0, kind });

// ท่าเปิดร่างตื่นพลังประจำสาย
// แช่แข็ง: บอสและผู้เฝ้าติดสั้นกว่าปกติ จะได้ไม่ถูกล็อกจนขยับไม่ได้
function freeze(m, t) { if (m.pvp || m.pyl) return; m.frozen = Math.max(m.frozen || 0, t * (BOSSY[m.kind] || m.beast || m.inst ? 0.4 : 1)); }
function awakeBurst(a, p) {
  const n = p.nation, pw = power(a, p); a.el = PATH_EL[n];
  if (n === 0) for (let k = 0; k < 3; k++) addAlly(a, "skeleton", "ทหารโครงกระดูกตื่นพลัง", p.x + Math.cos(k * 2.1) * 1.6, p.y + Math.sin(k * 2.1) * 1.6, 80 + p.lvl * 16, 10 + p.lvl * 3, 3.4, 25, "shadow");
  else if (n === 1) { a.buff.hunt = AWAKE_TIME; sweep(a, p.x, p.y, 4, pw * 1.5); }
  else if (n === 2) { p.hp = Math.min(maxHp(a, p), p.hp + Math.round(maxHp(a, p) * 0.35)); a.buff.frenzy = AWAKE_TIME; }
  else if (n === 3) a.zones.push({ type: "toxic", x: p.x, y: p.y, r: 5, life: 12, max: 12, dps: pw * 0.5, tick: 0 });
  else if (n === 4) { for (const m of a.monsters) if (Math.hypot(m.x - p.x, m.y - p.y) < 7) freeze(m, 4); a.zones.push({ type: "frost", x: p.x, y: p.y, r: 6, life: 8, max: 8, dps: pw * 0.2, tick: 0, slow: 1 }); }
  else if (n === 5) a.zones.push({ type: "meteor", x: p.x, y: p.y, r: 5, life: 6, max: 6, dps: pw * 0.9, tick: 0 });
  else sweep(a, p.x, p.y, 6, pw * 2.5);
  for (let k = 0; k < 6; k++) a.events.push({ type: "blast", x: p.x + Math.cos(k * 1.05) * 2.6, y: p.y + Math.sin(k * 1.05) * 2.6, size: 1.8 });
  a.events.push({ type: "blast", x: p.x, y: p.y, size: 3 });
}
// สกิลธาตุทิ้งสนามธาตุไว้บนพื้น และมีผลกับสิ่งแวดล้อมตรงนั้น
function field(a, p) {
  const el = a.el; if (!el) return;
  const t = nearest(a, 8), x = t ? t.x : p.x + a.face.x * 2, y = t ? t.y : p.y + a.face.y * 2, pw = power(a, p);
  const tl = a.cave ? T.GRASS : a.sim.world.tile[(y | 0) * a.sim.world.n + (x | 0)], near = (k) => { if (a.cave) return false; const w = a.sim.world; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const X = (p.x | 0) + dx, Y = (p.y | 0) + dy; if (X >= 0 && Y >= 0 && X < w.n && Y < w.n && w.tile[Y * w.n + X] <= k) return true; } return false; };
  if (el === "fire") { const wood = tl === T.FOREST; a.zones.push({ type: "fire", x, y, r: wood ? 3 : 2, life: wood ? 8 : 4, max: wood ? 8 : 4, dps: pw * 0.25, tick: 0, env: 1 }); if (wood) say(a, x, y - 1.6, "ไฟลามป่า", "#ff8a3c"); }
  else if (el === "frost") { a.zones.push({ type: "frost", x, y, r: 2.4, life: 5, max: 5, dps: pw * 0.1, tick: 0, slow: 1, env: 1 }); if (near(T.WATER)) { a.buff.bridge = Math.max(a.buff.bridge || 0, 8); say(a, p.x, p.y - 2.2, "น้ำกลายเป็นน้ำแข็ง", "#8fd8ff"); } }
  else if (el === "venom") { const gr = tl === T.GRASS || tl === T.FOREST; a.zones.push({ type: "toxic", x, y, r: 2.2, life: gr ? 8 : 5, max: gr ? 8 : 5, dps: pw * 0.2, tick: 0, env: 1 }); }
  else if (el === "shock") { const wet = near(T.WATER) || weatherOf(a.sim) === "acid"; if (wet) { sweep(a, x, y, 4, pw * 0.5); say(a, x, y - 1.6, "ไฟฟ้าลัดน้ำ", "#ffe45c"); } a.zones.push({ type: "shock", x, y, r: wet ? 4 : 2, life: 1.2, max: 1.2, dps: 0, tick: 9, env: 1 }); }
  else if (el === "dark") a.zones.push({ type: "dark", x, y, r: 2.4, life: 5, max: 5, dps: pw * 0.15, tick: 0, slow: 1, env: 1 });
}
function attack(a) {
  a.el = a.buff.awake > 0 ? PATH_EL[a.hero.nation] : null; a.mounted = false;
  const p = a.hero, c = CLASSES[p.cls], k = c.atk, tgt = nearest(a, k.kind === "shot" ? k.range : k.range + 1.2);
  if (tgt) { const d = Math.hypot(tgt.x - p.x, tgt.y - p.y) || 1; a.face.x = (tgt.x - p.x) / d; a.face.y = (tgt.y - p.y) / d; }
  const dir = Math.atan2(a.face.y, a.face.x);
  a.atkCd = k.cd; a.swing = 0.2; a.calm = 0;
  if (!tgt && !a.cave && a.onBld) {                  // ไม่มีศัตรูในระยะ: ฟันสิ่งก่อสร้างของประเทศอื่นที่อยู่ตรงหน้าได้เลย
    let best = null, bd = (k.kind === "shot" ? Math.min(5, k.range) : k.range + 1.4);
    for (const b of a.sim.buildings) { if (b.nation === p.nation || b.type === "gone") continue; const d = Math.hypot(b.x + 0.5 - p.x, b.y + 0.5 - p.y); if (d < bd) { bd = d; best = b; } }
    if (best) { const d = Math.hypot(best.x + 0.5 - p.x, best.y + 0.5 - p.y) || 1; a.face.x = (best.x + 0.5 - p.x) / d; a.face.y = (best.y + 0.5 - p.y) / d; const dmg = Math.round(power(a, p)); a.onBld(best, dmg); say(a, best.x + 0.5, best.y - 0.4, String(dmg), "#ffcf8a"); a.events.push({ type: "hit", x: best.x + 0.5, y: best.y + 0.2, ang: Math.atan2(a.face.y, a.face.x) }); }
  }
  if (k.kind === "shot") shoot(a, dir, power(a, p), c, p.cls);
  else { sweep(a, p.x, p.y, k.range, power(a, p), dir, k.arc); a.events.push({ type: "slash", x: p.x + a.face.x * 0.8, y: p.y - 0.4 + a.face.y * 0.8, ang: dir, size: k.range }); }
}

// ความชำนาญสกิล: นับเฉพาะตอนมีศัตรูอยู่ใกล้ (กดเล่นในเมืองไม่ขึ้น)
function train(a, i) {
  const p = a.hero; if (!a.monsters.some(m => m.hp > 0 && Math.abs(m.x - p.x) < 9 && Math.abs(m.y - p.y) < 9)) return;
  const L = asUse(a.bag, i); if (!L) return;
  const nm = i === 3 ? CLASSES[p.cls].skill.name : PATHS[p.nation].skills[i].name; say(a, p.x, p.y - 3.1, `${nm} ระดับ ${L}`, "#c79bff"); a.events.push({ type: "levelup", x: p.x, y: p.y }); if (a.onSkill) a.onSkill(nm, L);
}
function skill(a) {
  const p = a.hero, c = CLASSES[p.cls], sk = c.skill, SL = asLv(a.bag, 3), dmg = power(a, p) * sk.power * skillPower(a.sim.nations[p.nation], 3) * (sk.type === "heal" || sk.type === "guard" ? 1 : asPow(SL) * M(a, p).skill);
  const tgt = nearest(a, Math.max(sk.radius, 7));
  if (tgt && sk.type !== "heal" && sk.type !== "guard" && sk.type !== "spin") { const d = Math.hypot(tgt.x - p.x, tgt.y - p.y) || 1; a.face.x = (tgt.x - p.x) / d; a.face.y = (tgt.y - p.y) / d; }
  const dir = Math.atan2(a.face.y, a.face.x);
  a.skillCd = sk.cd * skillCd(a.sim.nations[p.nation], 3) * M(a, p).cd * asCd(SL); a.swing = 0.3; a.calm = 0;
  say(a, p.x, p.y - 1.7, sk.name, "#ffe9a0");
  switch (sk.type) {
    case "spin": sweep(a, p.x, p.y, sk.radius, dmg); a.events.push({ type: "slash", x: p.x, y: p.y - 0.4, ang: dir, size: sk.radius * 1.5 }, { type: "slash", x: p.x, y: p.y - 0.4, ang: dir + Math.PI, size: sk.radius * 1.5 }); break;
    case "slam": sweep(a, p.x + a.face.x * 1.6, p.y + a.face.y * 1.6, sk.radius, dmg); a.events.push({ type: "blast", x: p.x + a.face.x * 1.6, y: p.y + a.face.y * 1.6, size: sk.radius }); break;
    case "punch": sweep(a, p.x, p.y, sk.radius, dmg, dir, 1.0); a.events.push({ type: "blast", x: p.x + a.face.x, y: p.y - 0.3 + a.face.y, size: 1.2 }); break;
    case "guard": a.guard = sk.power; sweep(a, p.x, p.y, sk.radius, dmg * 0.1); break;
    case "heal": { const amt = Math.round(maxHp(a, p) * sk.power); p.hp = Math.min(maxHp(a, p), p.hp + amt); say(a, p.x, p.y - 1.2, `+${amt}`, "#7dff9a"); a.events.push({ type: "heal", x: p.x, y: p.y }); break; }
    case "volley": for (const o of [-0.24, 0, 0.24]) shoot(a, dir + o, dmg, c, p.cls); break;
    case "blast": { const bx = tgt ? tgt.x : p.x + a.face.x * 4, by = tgt ? tgt.y : p.y + a.face.y * 4; sweep(a, bx, by, sk.radius, dmg); a.events.push({ type: "blast", x: bx, y: by, size: sk.radius }); break; }
    case "dash": {
      for (let i = 0; i < sk.radius * 4; i++) { const ox = p.x, oy = p.y; moveBy(a, p, a.face.x * 0.25, a.face.y * 0.25); if (ox === p.x && oy === p.y) break; if (i % 3 === 0) for (const m of a.monsters) if (m.hp > 0 && !m.dashed && Math.hypot(m.x - p.x, m.y - p.y) < 1.1) { m.dashed = true; hit(a, m, dmg, a.face.x, a.face.y); } }
      for (const m of a.monsters) m.dashed = false;
      a.events.push({ type: "slash", x: p.x - a.face.x, y: p.y - 0.4 - a.face.y, ang: dir, size: 2.4 });
      break;
    }
    case "blink": {
      const m = nearest(a, sk.radius);
      if (m) { const bx = m.x + a.face.x * 0.9, by = m.y + a.face.y * 0.9; a.events.push({ type: "poof", x: p.x, y: p.y }); if (walkable(a, bx, by)) { p.x = bx; p.y = by; a.face.x = -a.face.x; a.face.y = -a.face.y; } hit(a, m, dmg, -a.face.x, -a.face.y); a.events.push({ type: "slash", x: m.x, y: m.y - 0.4, ang: Math.atan2(a.face.y, a.face.x), size: 2 }); }
      else for (let i = 0; i < 12; i++) moveBy(a, p, a.face.x * 0.25, a.face.y * 0.25);
      break;
    }
  }
}

// สกิลประจำสาย ช่อง i = 0..2
function pathSkill(a, i) {
  const p = a.hero, path = PATHS[p.nation], sk = path.skills[i], base = power(a, p) * skillPower(a.sim.nations[p.nation], i) * asPow(asLv(a.bag, i)) * M(a, p).skill;
  const tgt = nearest(a, 9);
  if (tgt) { const d = Math.hypot(tgt.x - p.x, tgt.y - p.y) || 1; a.face.x = (tgt.x - p.x) / d; a.face.y = (tgt.y - p.y) / d; }
  const dir = Math.atan2(a.face.y, a.face.x);
  const near = (x, y, r) => a.corpses.filter(c => Math.hypot(c.x - x, c.y - y) < r);
  const zone = (type, x, y, r, life, dps, extra) => a.zones.push({ type, x, y, r, life, max: life, dps, tick: 0, ...extra });
  a.swing = 0.3; a.calm = 0;
  switch (sk.type) {
    case "raise": {
      const cs = near(p.x, p.y, 6).slice(0, 4);
      for (const c of cs) { addAlly(a, "skeleton", "ทหารโครงกระดูก", c.x, c.y, 40 + p.lvl * 10, 6 + p.lvl * 2, 3, 60); a.corpses.splice(a.corpses.indexOf(c), 1); }
      if (!cs.length) addAlly(a, "skeleton", "ทหารโครงกระดูก", p.x + a.face.x, p.y + a.face.y, 40 + p.lvl * 10, 6 + p.lvl * 2, 3, 60);
      break;
    }
    case "drain": { a.dealt = 0; sweep(a, p.x, p.y, 3.2, base * 1.5); const heal = Math.round(a.dealt * 0.5); if (heal) { p.hp = Math.min(maxHp(a, p), p.hp + heal); say(a, p.x, p.y - 1.2, `+${heal}`, "#c79bff"); } a.events.push({ type: "dark", x: p.x, y: p.y, size: 3 }); break; }
    case "knight": addAlly(a, "golem", "อัศวินมรณะ", p.x + a.face.x * 1.5, p.y + a.face.y * 1.5, 220 + p.lvl * 30, 18 + p.lvl * 4, 3.4, 45, "#b48cff"); break;
    case "extract": {
      const cap = 3 + Math.floor(p.lvl / 2), cs = near(p.x, p.y, 5);
      if (!cs.length) { say(a, p.x, p.y - 1.4, "ไม่มีเงาให้สกัด", "#b9b4d8"); return false; }
      for (const c of cs) {
        a.corpses.splice(a.corpses.indexOf(c), 1);
        if (a.rand() > 0.85 - 0.15 * (c.lvl - p.lvl)) { say(a, c.x, c.y - 0.8, "สกัดไม่สำเร็จ", "#8a86a8"); continue; }
        if (a.onRaise) a.onRaise(c);                 // เงาทุกตนที่สกัดได้ ถูกส่งกลับเมืองไปเป็นประชากรด้วย (สายเงาไม่มีลูกเอง)
        if (a.army.length >= cap) { say(a, c.x, c.y - 0.8, "ส่งกลับเมือง", "#b9a8ff"); continue; }
        const u = { kind: c.kind, name: `เงา${MONSTERS[c.kind].name}`, max: c.max, dmg: c.dmg * 1.2, speed: MONSTERS[c.kind].speed + 1, tint: "shadow" };
        a.army.push(u);
        Object.assign(addAlly(a, u.kind, u.name, c.x, c.y, u.max, u.dmg, u.speed, Infinity, "shadow"), { src: u });
        say(a, c.x, c.y - 0.8, "ลุกขึ้นมา", "#b9a8ff");
      }
      break;
    }
    case "swap": {
      const mine = a.allies.filter(u => u.tint === "shadow");
      if (!mine.length) { say(a, p.x, p.y - 1.4, "ยังไม่มีทหารเงา", "#b9b4d8"); return false; }
      const ref = tgt || p; let best = mine[0], bd = 1e9;
      for (const u of mine) { const d = Math.hypot(u.x - ref.x, u.y - ref.y) + (tgt ? 0 : -1e3 * Math.hypot(u.x - p.x, u.y - p.y)); if (d < bd) { bd = d; best = u; } }
      a.events.push({ type: "dark", x: p.x, y: p.y }); [p.x, best.x] = [best.x, p.x]; [p.y, best.y] = [best.y, p.y];
      sweep(a, p.x, p.y, 2.4, base * 2); a.events.push({ type: "dark", x: p.x, y: p.y, size: 2.4 });
      break;
    }
    case "domain": a.buff.domain = 20; a.events.push({ type: "dark", x: p.x, y: p.y, size: 4 }); break;
    case "frenzy": a.buff.frenzy = 15; a.events.push({ type: "blast", x: p.x, y: p.y, size: 1.5 }); break;
    case "pack": for (let k = 0; k < 3; k++) addAlly(a, "wolf", "หมาป่าในฝูง", p.x + Math.cos(k * 2.1) * 1.5, p.y + Math.sin(k * 2.1) * 1.5, 50 + p.lvl * 10, 7 + p.lvl * 2, 4.6, 40); break;
    case "hunt": a.buff.hunt = 12; break;
    case "miasma": zone("toxic", p.x + a.face.x * 2, p.y + a.face.y * 2, 3, 10, base * 0.6); break;
    case "swarm": {
      if (!tgt) { say(a, p.x, p.y - 1.4, "ไม่มีเป้าหมาย", "#b9b4d8"); return false; }
      let cur = tgt; const done = new Set();
      for (let k = 0; k < 5 && cur; k++) {
        done.add(cur); a.events.push({ type: "toxic", x: cur.x, y: cur.y, size: 0.8 }); const from = cur; hit(a, cur, base * 1.3, 0, 0);
        cur = null; let bd = 4.5;
        for (const m of a.monsters) { const d = Math.hypot(m.x - from.x, m.y - from.y); if (m.hp > 0 && !done.has(m) && d < bd) { bd = d; cur = m; } }
      }
      break;
    }
    case "parasite": { let k = 0; for (const m of a.monsters) if (m.hp > 0 && Math.hypot(m.x - p.x, m.y - p.y) < 6) { m.parasite = true; k++; a.events.push({ type: "toxic", x: m.x, y: m.y, size: 0.6 }); } if (!k) { say(a, p.x, p.y - 1.4, "ไม่มีเป้าหมาย", "#b9b4d8"); return false; } break; }
    case "lance": for (const [o, k] of [[0, 2.6], [-0.28, 1.5], [0.28, 1.5]]) a.shots.push({ x: p.x, y: p.y - 0.4, vx: Math.cos(dir + o) * 18, vy: Math.sin(dir + o) * 18, life: 0.6, dmg: base * k, splash: 0, kind: "lance", pierce: new Set(), freeze: 2.5 }); break;
    case "blizzard": { const zx = tgt ? tgt.x : p.x + a.face.x * 2.5, zy = tgt ? tgt.y : p.y + a.face.y * 2.5; zone("frost", zx, zy, 5, 8, base * 0.6, { slow: true, chill: 1 }); for (const m of a.monsters) if (Math.hypot(m.x - zx, m.y - zy) < 5) freeze(m, 1.5); a.events.push({ type: "blast", x: zx, y: zy, size: 3, el: "frost" }); break; }
    case "bridge": a.buff.bridge = 10; a.buff.icearmor = 10; sweep(a, p.x, p.y, 4, base * 1.5); for (const m of a.monsters) if (Math.hypot(m.x - p.x, m.y - p.y) < 4) freeze(m, 2); a.events.push({ type: "blast", x: p.x, y: p.y, size: 3, el: "frost" }); break;
    case "fireball": a.shots.push({ x: p.x, y: p.y - 0.4, vx: Math.cos(dir) * 13, vy: Math.sin(dir) * 13, life: 0.7, dmg: base * 2.2, splash: 2.2, kind: "fireball", burn: base * 0.4 }); break;
    case "meteor": zone("meteor", tgt ? tgt.x : p.x + a.face.x * 4, tgt ? tgt.y : p.y + a.face.y * 4, 5, 5, base * 1.3); break;
    case "thorns": a.buff.thorns = 10; break;
    case "breath": sweep(a, p.x, p.y, 6, base * 3, dir, 0.6); for (let k = 1; k <= 3; k++) a.events.push({ type: "blast", x: p.x + a.face.x * k * 1.8, y: p.y + a.face.y * k * 1.8, size: 0.8 + k * 0.5 }); break;
    case "roar": { for (const m of a.monsters) if (Math.hypot(m.x - p.x, m.y - p.y) < 7 && (m.lvl <= p.lvl + 1 && m.kind !== "boss")) m.fear = 4; a.events.push({ type: "blast", x: p.x, y: p.y, size: 2.5 }); break; }
    case "wyrm": a.buff.wyrm = 20; a.events.push({ type: "blast", x: p.x, y: p.y, size: 3 }); break;
  }
  say(a, p.x, p.y - 1.9, sk.name, "#ffe9a0");
  return true;
}

function hurtAlly(a, u, m) {
  u.hp -= Math.max(1, Math.round(m.dmg * (0.85 + a.rand() * 0.3))); u.flash = 0.14;
  if (u.hp > 0) return;
  if (a.buff.domain > 0 && u.tint === "shadow") { u.hp = u.max; say(a, u.x, u.y - 0.8, "ฟื้นคืน", "#b9a8ff"); return; }
  a.events.push({ type: "dark", x: u.x, y: u.y });
  if (u.src) { const k = a.army.indexOf(u.src); if (k >= 0) a.army.splice(k, 1); }
  a.allies.splice(a.allies.indexOf(u), 1);
}

function hurtHero(a, m) {
  const p = a.hero;
  let dmg = Math.max(1, Math.round(m.dmg * (0.85 + a.rand() * 0.3) - a.bag.armor - eqStat(a, "def")));
  if (a.guard > 0) dmg = Math.max(1, Math.round(dmg * 0.2));
  if (a.buff.wyrm > 0) dmg = Math.ceil(dmg * 0.5);
  if (a.buff.icearmor > 0) { dmg = Math.ceil(dmg * 0.65); freeze(m, 1.2); a.events.push({ type: "frost", x: m.x, y: m.y, size: 0.8 }); }
  { const hm = M(a, p); dmg = Math.max(1, Math.round(dmg * hm.taken)); if (dmg >= p.hp && hm.second && !(a.second > 0)) { a.second = hm.second; p.hp = Math.round(maxHp(a, p) * 0.3) + dmg; say(a, p.x, p.y - 2, "ลมหายใจสุดท้าย!", "#ffe27a"); a.events.push({ type: "levelup", x: p.x, y: p.y }); } }
  if (a.buff.thorns > 0) { hit(a, m, power(a, p) * 1.2, 0, 0); a.events.push({ type: "blast", x: m.x, y: m.y - 0.3, size: 0.7 }); }
  p.hp -= dmg; a.calm = 0; a.hurt = 0.25; a.mounted = false; if (!(a.buff.awake > 0)) a.rage = Math.min(100, a.rage + 5);
  say(a, p.x, p.y - 1.2, `-${dmg}`, "#ff6a5a");
  if (p.hp > 0) return;
  a.fallen = { id: p.id, name: p.name, lvl: p.lvl, by: MONSTERS[m.kind].name }; a.fallen.lost = Math.floor(a.bag.gold * 0.1); a.bag.gold -= a.fallen.lost;      // ตายเสียทองที่พก 10%
  a.events.push({ type: "poof", x: p.x, y: p.y });
  a.onSlay(p.id, `ถูก${MONSTERS[m.kind].name}สังหาร`);
  a.army.splice(0, Math.ceil(a.army.length / 2));                 // ร่างตาย ทหารเงาสลายครึ่งหนึ่ง
  leave(a);
}

// ถูกผู้เล่นอีกคนโจมตี (โหมดหลายคน) raw = ความเสียหายก่อนหักเกราะ
// บอสของปาร์ตี้ถูกเพื่อนปิดฉาก: ให้ตายตามขั้นตอนปกติ (ของตก นับสถิติ เรียก onInst)
export function finish(a, m) { const d = a.dealt; m.hp = 1; hit(a, m, 1e9, 0, 0); a.dealt = d; }
export function strike(a, raw, by) {
  const p = a.hero; if (!p || !p.alive) return;
  let dmg = Math.max(1, Math.round(raw * 0.6 - a.bag.armor - eqStat(a, "def")));        // ผู้เล่นสู้กันเอง ความเสียหายเหลือ 60% ไม่ให้จบในดาบเดียว
  if (a.guard > 0) dmg = Math.max(1, Math.round(dmg * 0.2));
  if (a.buff.wyrm > 0) dmg = Math.ceil(dmg * 0.5);
  p.hp -= dmg; a.calm = 0; a.hurt = 0.25; a.mounted = false; if (!(a.buff.awake > 0)) a.rage = Math.min(100, a.rage + 5);
  say(a, p.x, p.y - 1.2, `-${dmg}`, "#ff6a5a");
  if (p.hp > 0) return;
  a.fallen = { id: p.id, name: p.name, lvl: p.lvl, by }; a.fallen.lost = Math.floor(a.bag.gold * 0.1); a.bag.gold -= a.fallen.lost;
  a.events.push({ type: "poof", x: p.x, y: p.y });
  a.onSlay(p.id, `ถูก${by}สังหาร`);
  a.army.splice(0, Math.ceil(a.army.length / 2));
  leave(a);
}

// input: { mx, my (-1..1), attack, skill, potion, path: 0..2 | -1 }
export function update(a, dt, input) {
  for (let i = a.texts.length - 1; i >= 0; i--) { const t = a.texts[i]; t.t += dt; if (t.t > 1.1) a.texts.splice(i, 1); }
  const p = a.hero;
  if (!p) return;
  if (!p.alive) { a.fallen = { id: p.id, name: p.name, lvl: p.lvl, by: null }; leave(a); return; }   // ตายจากเหตุอื่น เช่น อดอาหารหรือแก่
  const c = CLASSES[p.cls];
  for (let i = 0; i < 3; i++) a.pcd[i] -= dt;
  for (const k in a.buff) if (a.buff[k] > 0) { a.buff[k] -= dt; if (k === "bridge" && a.buff[k] <= 0 && !a.cave && !passable(a.sim.world.tile[(p.y | 0) * a.sim.world.n + (p.x | 0)])) a.buff[k] = 0.3; }   // สะพานไม่หายกลางน้ำ
  for (let i = a.corpses.length - 1; i >= 0; i--) if ((a.corpses[i].t -= dt) <= 0) a.corpses.splice(i, 1);
  a.atkCd -= dt; a.skillCd -= dt; a.swing -= dt; a.guard -= dt; a.calm += dt; a.hurt -= dt; if (a.second > 0) a.second -= dt;

  a.now += dt; if (a.cave) { a.cave.time = (a.cave.time || 0) + dt; a.mounted = false; if (instMod(a) === "bleed" && p.hp > 1) p.hp = Math.max(1, p.hp - maxHp(a, p) * 0.01 * dt); }
  { const md = mountDef(a.bag), tl = a.cave ? T.GRASS : a.sim.world.tile[(p.y | 0) * a.sim.world.n + (p.x | 0)];
    if (md && md.climb && !a.cave && !a.mounted && tl > T.WATER && !passable(tl)) a.mounted = true;      // ยืนอยู่บนเขา ต้องอยู่บนหลังพาหนะต่อ
    a.ride = a.mounted && md ? md : null; }
  a.swim = !a.cave && !(a.ride && a.ride.swim) && !(a.buff.wyrm > 0) && !(a.buff.bridge > 0) && a.sim.world.tile[(p.y | 0) * a.sim.world.n + (p.x | 0)] <= T.WATER;
  if (a.swim) { input = { ...input, attack: false, skill: false, path: -1 }; a.mounted = false; }
  const len = Math.hypot(input.mx, input.my);
  a.moving = len > 0.15;
  if (a.moving) {
    const k = Math.min(1, len) / len, sp = (a.swim ? 0.55 : 1) * c.speed * M(a, p).speed * (a.guard > 0 ? 0.6 : 1) * (a.buff.frenzy > 0 ? 1.4 : 1) * (a.buff.wyrm > 0 ? 1.5 : 1) * dt;
    moveBy(a, p, input.mx * k * sp, input.my * k * sp);
    if (a.swing <= 0) { a.face.x = input.mx / len; a.face.y = input.my / len; }
  }
  if (input.attack && a.atkCd <= 0) attack(a);
  if (!a.bag.h || !a.bag.h.as || !a.bag.h.as[3]) asSync(a.bag, p.lvl, a.sim.nations[p.nation]);
  if (input.awake && a.rage >= 100 && !(a.buff.awake > 0)) { a.rage = 0; a.buff.awake = AWAKE_TIME; say(a, p.x, p.y - 2.4, "ตื่นพลัง!", "#ffe9a0"); a.events.push({ type: "levelup", x: p.x, y: p.y }); awakeBurst(a, p); }
  const cast = (i, cd) => {                          // ผลของรูนหลังใช้สกิลช่อง i: พักสั้นลง เสียงสะท้อน ฟื้นเลือด
    const r = a.rm; a.rm = null; a.mounted = false; cd *= r.cd;
    if (r.echo && a.rand() < r.echo) { cd = 0.4; say(a, p.x, p.y - 2.2, "เสียงสะท้อน", "#9fe8ff"); }
    if (r.vamp) p.hp = Math.min(maxHp(a, p), p.hp + Math.round(maxHp(a, p) * r.vamp));
    if (r.split) { const t = nearest(a, 8) || p, d = power(a, p) * 0.35; for (let k = 0; k < 3; k++) { const x = t.x + Math.cos(k * 2.09 + a.now) * 1.6, y = t.y + Math.sin(k * 2.09 + a.now) * 1.6; sweep(a, x, y, 1.7, d); a.events.push({ type: "blast", x, y, size: 1.5 }); } }
    if (r.nova) { sweep(a, p.x, p.y, 3.3, power(a, p) * 0.6); for (const m of a.monsters) { const dx = m.x - p.x, dy = m.y - p.y, d = Math.hypot(dx, dy) || 1; if (d < 3.5 && !m.inst) { m.kx = dx / d * 9; m.ky = dy / d * 9; } } a.events.push({ type: "blast", x: p.x, y: p.y, size: 3 }); }
    field(a, p);
    train(a, i); return cd;
  };
  const pre = () => { if (a.rm.pull) { for (const m of a.monsters) { const dx = m.x - p.x, dy = m.y - p.y, d = Math.hypot(dx, dy); if (m.hp > 0 && !m.inst && !m.pyl && d > 1.6 && d < 5.5) moveBy(a, m, -dx * (1 - 1.5 / d), -dy * (1 - 1.5 / d)); } a.events.push({ type: "dark", x: p.x, y: p.y }); } };
  if (input.skill && a.skillCd <= 0 && skillOpen(a, 3)) { a.rm = runeMods(a.bag, 3); a.el = a.rm.el; pre(); skill(a); a.skillCd = cast(3, a.skillCd); }
  if (input.path >= 0 && a.pcd[input.path] <= 0 && skillOpen(a, input.path) && (a.rm = runeMods(a.bag, input.path), a.el = a.rm.el || PATH_EL[p.nation], pre(), true)) { if (pathSkill(a, input.path)) a.pcd[input.path] = cast(input.path, PATHS[p.nation].skills[input.path].cd * skillCd(a.sim.nations[p.nation], input.path) * M(a, p).cd * asCd(asLv(a.bag, input.path))); else a.rm = null; }
  if (input.potion && a.bag.potions > 0 && p.hp < maxHp(a, p) && instMod(a) !== "nopot") { a.bag.potions--; const amt = Math.round(maxHp(a, p) * (perk(a.sim.nations[p.nation], 60) ? 0.75 : 0.5) * M(a, p).potion); p.hp = Math.min(maxHp(a, p), p.hp + amt); say(a, p.x, p.y - 1.2, `+${amt}`, "#7dff9a"); a.events.push({ type: "heal", x: p.x, y: p.y }); }
  if (a.calm > 5) p.hp = Math.min(maxHp(a, p), p.hp + maxHp(a, p) * (perk(a.sim.nations[p.nation], 30) ? 0.06 : 0.03) * dt);

  // ลูกธนูและลูกเวท
  for (let i = a.shots.length - 1; i >= 0; i--) {
    const s = a.shots[i]; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
    let m = null;
    for (const q of a.monsters) if (q.hp > 0 && !(s.pierce && s.pierce.has(q)) && Math.hypot(q.x - s.x, q.y - 0.4 - s.y) < (s.pierce ? 0.9 : 0.65)) { m = q; break; }
    if (m && s.pierce) { s.pierce.add(m); hit(a, m, s.dmg, 0, 0); freeze(m, s.freeze); a.events.push({ type: "frost", x: m.x, y: m.y, size: 0.8 }); m = null; }
    if (m) {
      const d = Math.hypot(s.vx, s.vy);
      if (s.burn) a.zones.push({ type: "fire", x: m.x, y: m.y, r: 2, life: 4, max: 4, dps: s.burn, tick: 0 });
      if (s.splash) { sweep(a, m.x, m.y, s.splash, s.dmg); a.events.push({ type: "blast", x: m.x, y: m.y, size: s.splash }); } else hit(a, m, s.dmg, s.vx / d, s.vy / d);
    }
    if (m || s.life <= 0 || !walkable(a, s.x, s.y + 0.4) && (a.cave || a.sim.world.tile[((s.y + 0.4) | 0) * a.sim.world.n + (s.x | 0)] >= T.MOUNT)) a.shots.splice(i, 1);
  }

  // สัตว์ประหลาด
  // วงพลังค้างพื้น: พิษ พายุหิมะ ไฟ และฝนเพลิง
  for (let i = a.zones.length - 1; i >= 0; i--) {
    const z = a.zones[i]; z.life -= dt; z.tick -= dt;
    if (z.tick <= 0) {
      z.tick = z.type === "meteor" ? 0.3 : 0.5;
      if (z.type === "meteor") { const an = a.rand() * 6.283, d = Math.sqrt(a.rand()) * z.r, x = z.x + Math.cos(an) * d, y = z.y + Math.sin(an) * d; sweep(a, x, y, 1.6, z.dps); a.events.push({ type: "blast", x, y, size: 1.6 }); }
      else sweep(a, z.x, z.y, z.r, z.dps * 0.5);
    }
    if (z.slow) for (const m of a.monsters) if (Math.hypot(m.x - z.x, m.y - z.y) < z.r) { m.slow = 0.6; if (z.chill && !(m.frozen > 0) && a.rand() < dt * 0.25) freeze(m, 1); }
    if (z.life <= 0) a.zones.splice(i, 1);
  }
  for (let i = a.hazards.length - 1; i >= 0; i--) {     // วงเตือนของบอส: ครบเวลาแล้วระเบิด ใครยังอยู่ในวงโดนเต็ม ๆ
    const z = a.hazards[i]; z.t -= dt; if (z.t > 0) continue;
    a.hazards.splice(i, 1); a.events.push({ type: "blast", x: z.x, y: z.y, size: z.r });
    for (const u of [...a.allies]) if (Math.hypot(u.x - z.x, u.y - z.y) < z.r) hurtAlly(a, u, { dmg: z.dmg * 0.6, kind: z.m.kind });
    if (a.hero && Math.hypot(p.x - z.x, p.y - z.y) < z.r) { hurtHero(a, { dmg: z.dmg, kind: z.m.kind }); if (!a.hero) return; }
  }
  // พวกพ้อง: ตามผู้ปกครอง เจอศัตรูใกล้ก็เข้าตี
  for (let i = a.allies.length - 1; i >= 0; i--) {
    const u = a.allies[i]; u.life -= dt; u.cd -= dt; u.flash -= dt;
    if (u.life <= 0) { a.events.push({ type: "dark", x: u.x, y: u.y }); a.allies.splice(i, 1); continue; }
    let tm = null, bd = 7;                           // เลือกเป้า: ตัวที่กำลังรุมผู้กล้าก่อน แล้วตัวที่เลือดใกล้หมด แล้วตัวใกล้สุด
    for (const m of a.monsters) { if (m.hp <= 0 || m.pvp) continue; const d = Math.hypot(m.x - u.x, m.y - u.y), dh = Math.hypot(m.x - p.x, m.y - p.y); if (d >= 7 || dh >= 12) continue; const sc = d - (dh < 2 ? 2.5 : 0) - (m.hp < m.max * 0.35 ? 2 : 0); if (sc < bd) { bd = sc; tm = m; } }
    const hz = a.hazards.find(z => Math.hypot(z.x - u.x, z.y - u.y) < z.r + 0.3);      // ยืนอยู่ในวงเตือนของบอส: วิ่งออกก่อน
    if (hz) { const ex = u.x - hz.x, ey = u.y - hz.y, ed = Math.hypot(ex, ey) || 1, st = u.speed * 1.3 * dt; moveBy(a, u, ex / ed * st, ey / ed * st); u.dirX = ex < 0 ? -1 : 1; continue; }
    const gx = tm ? tm.x : p.x, gy = tm ? tm.y : p.y, dx = gx - u.x, dy = gy - u.y, d = Math.hypot(dx, dy) || 1;
    if (d > 30) { u.x = p.x; u.y = p.y; }
    else if (d > (tm ? 1 : 2.2)) {
      const ox = u.x, oy = u.y, st = u.speed * dt; moveBy(a, u, dx / d * st, dy / d * st); u.dirX = dx < 0 ? -1 : 1;
      if (Math.hypot(u.x - ox, u.y - oy) < st * 0.35) {            // ติดซอกหรือติดน้ำ: เลี่ยงออกข้าง ถ้ายังติดอยู่ก็กลับมาข้างตัวผู้กล้า
        u.stuck = (u.stuck || 0) + dt; const sd = (u.id || i) % 2 ? 1 : -1; moveBy(a, u, -dy / d * st * sd, dx / d * st * sd);
        if (u.stuck > 1.2) { const bx = p.x - a.face.x * 0.9, by = p.y - a.face.y * 0.9; if (walkable(a, bx, by)) { u.x = bx; u.y = by; } else { u.x = p.x; u.y = p.y; } u.stuck = 0; a.events.push({ type: "dark", x: u.x, y: u.y }); }
      } else if (u.stuck > 0) u.stuck = Math.max(0, u.stuck - dt * 2);
    }
    else if (tm && u.cd <= 0) { u.cd = 1; u.lunge = 0.25; hit(a, tm, u.dmg * (a.buff.domain > 0 && u.tint === "shadow" ? 1.5 : 1), dx / d, dy / d); }
    if (u.lunge > 0) u.lunge -= dt;
  }
  // ฝูงที่บุกเมือง (มาจากตัวจำลอง) เข้ามาอยู่ในการต่อสู้เมื่ออยู่ใกล้
  if (a.cave && (p.x < 0 || p.y < 0 || p.x >= CAVE_N || p.y >= CAVE_N || !passable(a.cave.tile[(p.y | 0) * CAVE_N + (p.x | 0)]))) { p.x = 24.5; p.y = 43.5; }   // ซิงก์ใหม่กลางถ้ำ: กลับไปยืนปากทาง
  for (const m of a.monsters) if (m.beast && m.beast.rx && m.beast.rx !== m.rxSeen) { m.rxSeen = m.beast.rx; say(a, m.x, m.y - 3, "ปฏิกิริยาร่วม! ×1.5", "#ffd24a"); a.events.push({ type: "blast", x: m.x, y: m.y, size: 3 }); }
  for (const b of a.sim.beasts) if (!b.wrapped && !b.dead && !b.gone && b.hp > 0 && (a.cave ? !a.cave.inst && b.dg === a.cave.idx : b.dg === undefined && Math.hypot(b.x - p.x, b.y - p.y) < 30)) {
    b.wrapped = true; const at = a.cave ? a.cave.boss : b;
    a.monsters.push({ id: b.id, kind: b.kind, lvl: b.lvl, x: at.x, y: at.y, hp: b.hp, max: b.max, dmg: b.dmg * (b.world || b.dg !== undefined ? 1 : 2), cd: 0, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, beast: b });
  }
  for (const b of a.sim.beasts) {                    // เสาพลังของบอสที่กางเกราะ และข้อความตอนเกราะแตก
    if (!b.world || b.gone || a.cave || Math.hypot(b.x - p.x, b.y - p.y) > 30) continue;
    if (b.sh) b.sh.py.forEach((py, k) => { if (py.hp > 0 && !a.monsters.some(m => m.pyl && m.pyl.b === b && m.pyl.k === k)) a.monsters.push({ id: a.nextId++, kind: "pylon", lvl: b.lvl, x: py.x, y: py.y, hp: py.hp, max: py.max, rep: py.hp, dmg: 0, cd: 0, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, pyl: { b, k } }); });
    if (b.brk > a.sim.t && a.brkSeen !== b.brk) { a.brkSeen = b.brk; say(a, b.x, b.y - 3.4, "เกราะแตก! บอสมึน รับความเสียหาย ×1.5", "#ffd24a"); a.events.push({ type: "blast", x: b.x, y: b.y, size: 3.5 }); }
  }
  a.spawnIn -= dt;
  if (a.spawnIn <= 0) { const cap = p.lvl <= 2 ? 4 : p.lvl <= 5 ? 6 : 10; a.spawnIn = 0.4; if (a.monsters.length < cap) spawn(a); }   // ผู้กล้าเลเวลต้นเจอฝูงเล็กกว่า ไม่โดนรุม
  for (let i = a.monsters.length - 1; i >= 0; i--) {
    const m = a.monsters[i], def = MONSTERS[m.kind];
    if (m.pyl) {                                      // เสาพลังของบอสโลก: อยู่กับที่ ไม่ตี ความเสียหายรายงานเข้าตัวจำลอง
      const B = m.pyl.b, py = B.sh && B.sh.py[m.pyl.k]; m.flash -= dt;
      const d0 = Math.round(m.rep - Math.max(0, m.hp));
      if (d0 > 0 && py) { m.rep = Math.max(0, m.hp); if (a.onPylon) a.onPylon(B, m.pyl.k, d0); else raidPylon(a.sim, a.sim.nations[p.nation], B, m.pyl.k, d0); }
      if (py && py.hp < m.hp) { m.hp = py.hp; m.rep = Math.min(m.rep, py.hp); }
      if (!py || py.hp <= 0 || m.hp <= 0 || B.gone) { if (m.hp > 0 || !py) a.events.push({ type: "blast", x: m.x, y: m.y, size: 2 }); a.monsters.splice(i, 1); }
      continue;
    }
    if (m.pvp) { m.flash -= dt; continue; }           // ร่างของผู้เล่นอื่น: เครื่องเขาเป็นคนขยับ
    let tu = null, td = Math.hypot(p.x - m.x, p.y - m.y);       // เป้าหมาย = ตัวที่ใกล้สุดระหว่างผู้ปกครองกับพวกพ้อง
    const heroD = td;
    for (const u of a.allies) { const q = Math.hypot(u.x - m.x, u.y - m.y); if (q < td) { td = q; tu = u; } }
    const tx = tu ? tu.x : p.x, ty = tu ? tu.y : p.y;
    let dx = tx - m.x, dy = ty - m.y; const d = Math.hypot(dx, dy) || 0.01;
    let ax = dx, ay = dy;                             // ทิศเข้าหา: ระยะกลางให้อ้อมไปคนละมุม จะได้ล้อมเป้าแทนการเดินต่อแถว
    if (d > 1.6 && d < 6 && !m.mech) { const an = m.id * 2.4, ox = tx + Math.cos(an) * 0.9 - m.x, oy = ty + Math.sin(an) * 0.9 - m.y; ax = ox; ay = oy; }
    const ad = Math.hypot(ax, ay) || 0.01;
    const b = m.beast;
    if (b && (b.gone || b.hp <= 0) && m.hp > 0) m.hp = 0;                    // ชาวบ้านปราบไปแล้ว
    if (b && b.world && b.hp < m.hp) { const d0 = m.hp - b.hp; m.hp -= d0; if (m.rep !== undefined) m.rep -= d0; }     // บอสโลก: คนอื่นตีไปแล้วเท่าไร ตามให้ตรง
    const credit = () => { const d0 = b.hp - Math.max(0, m.hp); if (d0 > 0) { b.hit[p.nation] = (b.hit[p.nation] || 0) + d0; b.hp -= d0; } b.hold = a.sim.t + 3; };   // เล่นคนเดียว: นับความเสียหายที่เราทำกับบอสโลก
    if (m.hp <= 0 || heroD > 34 && !a.cave) { if (b) { b.wrapped = false; if (m.hp <= 0) { b.dead = true; if (a.onBeast) a.onBeast(b, m, true); else if (b.world) { credit(); b.hp = 0; b.gone = true; } else { b.hp = 0; b.gone = true; } } } a.monsters.splice(i, 1); continue; }
    if (b) {
      if (heroD > SIGHT + 3) { if (!a.cave) { m.x = b.x; m.y = b.y; } m.hp = Math.min(m.hp, b.hp); continue; }   // ยังไกล ให้ตัวจำลองพาเดิน
      if (a.onBeast) a.onBeast(b, m, false); else if (b.world) credit(); else { b.hold = a.sim.t + 3; b.x = m.x; b.y = m.y; b.hp = m.hp; }
      if (b.world) { const o = a.cave ? a.cave.boss : b, lx = m.x - o.x, ly = m.y - o.y, ld = Math.hypot(lx, ly); if (ld > 4) { m.x = o.x + lx / ld * 4; m.y = o.y + ly / ld * 4; } }   // บอสโลกไม่ออกห่างจากจุดเกิด
    }
    m.flash -= dt; m.cd -= dt;
    if ((m.mech || m.kind === "wboss" || m.kind === "dgboss") && heroD < 14) {       // กลไกบอส: ทุบพื้นมีวงเตือน · เลือดครึ่งเรียกลูกสมุน · เลือดน้อยคลั่ง
      m.slamT = (m.slamT === undefined ? 4 : m.slamT) - dt;
      if (m.slamT <= 0) { m.slamT = m.rage ? 3.5 : 6; a.hazards.push({ x: p.x, y: p.y, r: 2.6, t: 1.3, max: 1.3, dmg: m.dmg * 1.6, m }); if (m.rage) a.hazards.push({ x: m.x, y: m.y, r: 3.6, t: 1.8, max: 1.8, dmg: m.dmg * 1.3, m }); }
      if (!m.called && m.hp < m.max * 0.5) { m.called = true; say(a, m.x, m.y - 2.4, "เรียกลูกสมุน!", "#ff9a8a"); const kd = a.cave ? CAVE_KINDS[a.cave.idx % 3][0] : "skeleton", df = MONSTERS[kd];
        for (let j = 0; j < 3; j++) { const hp = Math.round(df.hp * HARD_HP * (1 + 0.35 * (m.lvl - 1))); a.monsters.push({ id: a.nextId++, kind: kd, lvl: m.lvl, x: m.x + Math.cos(j * 2.1) * 2, y: m.y + Math.sin(j * 2.1) * 2, hp, max: hp, dmg: df.dmg * HARD_DMG * 0.7 * (1 + 0.3 * (m.lvl - 1)), cd: 0, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, alert: 20 }); } }
      if (!m.rage && m.hp < m.max * 0.25) { m.rage = true; m.dmg *= 1.4; say(a, m.x, m.y - 2.4, "คลั่ง!", "#ff4a3a"); a.events.push({ type: "blast", x: m.x, y: m.y, size: 2 }); }
    }
    if (m.kx || m.ky) { moveBy(a, m, m.kx * dt, m.ky * dt); m.kx *= 0.8; m.ky *= 0.8; if (Math.abs(m.kx) + Math.abs(m.ky) < 0.2) m.kx = m.ky = 0; }
    if (m.frozen > 0) { m.frozen -= dt; continue; }
    if (!m.fled && !m.elite && !b && !m.inst && m.kind === "goblin" && m.hp < m.max * 0.25) { m.fled = 1; m.fear = 1.6; say(a, m.x, m.y - 1.2, "หนี!", "#c8d0a0"); }      // ก็อบลินเลือดน้อยถอยไปตั้งหลัก
    const spd = def.speed * (m.elite ? 1.15 : 1) * (m.slow > 0 ? 0.5 : 1) * (m.kind === "wolf" && d > 2 && d < 5 ? 1.45 : 1);      // หมาป่าพุ่งเข้าใส่ตอนระยะกลาง if (m.alert > 0) m.alert -= dt; if (m.slow > 0) m.slow -= dt;
    if (m.fear > 0) { m.fear -= dt; moveBy(a, m, -dx / d * spd * dt, -dy / d * spd * dt, !b); m.dirX = dx < 0 ? 1 : -1; continue; }
    const tame = m.kind === "wolf" && !b && PATHS[p.nation].id === "beast" && m.hp === m.max;   // หมาป่าไม่ทำร้ายสายสัตว์ป่า เว้นแต่โดนตีก่อน
    if (m.wind > 0) {                                   // ง้างก่อนตี หลบออกนอกระยะทัน
      m.wind -= dt;
      if (m.wind <= 0 && d < 1.5) { if (tu) hurtAlly(a, tu, m); else { hurtHero(a, m); if (!a.hero) return; } }
    } else if (tame) { /* เดินเล่นเฉยๆ */ }
    else if (d < 1.05) { if (m.cd <= 0) { m.wind = 0.32; m.cd = 1.05; } }
    else if (d < SIGHT + (b ? 3 : 0) + (m.alert > 0 ? 6 : 0)) { moveBy(a, m, ax / ad * spd * dt, ay / ad * spd * dt, !b); m.dirX = dx < 0 ? -1 : 1; }
    else {
      m.wt -= dt;
      if (m.wt <= 0) { m.wt = 1.5 + a.rand() * 3; const an = a.rand() * 6.283, go = a.rand() < 0.6 ? 1 : 0; m.wx = Math.cos(an) * go; m.wy = Math.sin(an) * go; }
      moveBy(a, m, m.wx * def.speed * 0.35 * dt, m.wy * def.speed * 0.35 * dt, true);
      if (m.wx) m.dirX = m.wx < 0 ? -1 : 1;
    }
  }
}
