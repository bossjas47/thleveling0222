// ชั้นแอ็กชัน: ตอนผู้เล่นสิงร่างตัวละคร เดินและต่อสู้แบบเรียลไทม์ (หน่วยเวลาเป็นวินาทีจริง)
// ไม่แตะ DOM เลย เพื่อย้ายไปรันบนเซิร์ฟเวอร์ได้ภายหลัง ส่วนวาดภาพอ่านสถานะจากที่นี่อย่างเดียว
import * as BD from "./body.js";
import { H_LINES } from "./hunters.js";
import { rankK } from "./price.js";
import { CFG, CLASSES, MONSTERS, PATHS, WILD_BOSSES, DUAL_CLS, CLOAK_PER, CLOAK_SHOW, CLOAK_FROM, CLOAK_W } from "./config.js";
import { T, passable, vnoise, hash } from "./world.js";
import { raidPylon } from "./realm.js";
import { allied } from "./society.js";
import { cwOpen, cwWar, cwTowers, CW_R } from "./cwar.js";
import { inTerritory } from "./sim.js";
import { heroMul, skillPower, skillCd, perk } from "./realm.js";
import { threat } from "./frontier.js";
import { cursed, GATE_HP_K, GATE_BOSS_K } from "./peril.js";
import * as BR from "./bossrune.js";
import * as SOL from "./soldier.js";
import { applyEl, REACT_MUL, ELEMENTS, PATH_EL, runeMods, addRune, RUNES, awakeLv, awakePow, AWAKE_TIME, mountOf, mountDef, mountSpeed, mountGrant, SHADE_MOUNT, MOUNTS, weatherOf, WEATHER, crewOf } from "./extra.js";
import { H, mods, itemStat, SETS, GEMS, onKill, achieve, bountyKind, tire, LV_CAP, statFx, stEff, msOn, CLS_PH, NAT_PH, upHero, STAT_PER_LV } from "./hunter.js";
import { legFx, makeLegend, rollLegend, shardOf } from "./legend.js";
import { wlAdd, wlK, perkPending } from "./wlevel.js";
import { RANKS, makeGear, typeFor, rollRank, gearSync, fxLines, spOf, extraScore, gearBonus, isShort, offOK } from "./gear.js";
import { WSK, WS_REQ, SWAP_CD, wskDef, STATUS, PATH_ST, ST_CC, ST_TIME, COMBO_K, CHAIN_K, pvpK } from "./wskill.js";
import * as BL from "./blade.js";
import { soulFx } from "./soul.js";
import * as TRN from "./train.js";
import { skSync, skLv, intSum, skPow, skCdK, skMp, clsMp, tierMp, wsMp, calmRegen, atkMp, MP_CALM, MPOT_K, MPOT_CD, skDef, clsDef, CLS, formOpen, manaMax, manaRegen, sumCap, dragonLv, dragonMul, crushR, SK_REQ, empLv, brMods, brSum, catOf, mxPow, mxAdd, SUMS, ULT, SL_N, BOOK, hasSk } from "./skills.js";
import * as BK from "./book.js";
import * as SW from "./sword.js";
import * as PTS from "./parts.js";
import { BM } from "./nightev.js";

const SIGHT = 9, WILD = CFG.TERRITORY + 3;         // ระยะที่สัตว์ประหลาดเห็นเรา / ห่างเมืองเท่าไรจึงเริ่มมีสัตว์ประหลาด
const HABITAT = {
  [T.GRASS]: ["slime", "wolf", "goblin", "ant"], [T.FOREST]: ["wolf", "goblin", "goblin", "ant"], [T.SWAMP]: ["slime", "slime", "skeleton"],
  [T.DESERT]: ["skeleton", "ant", "goblin", "ant"], [T.BEACH]: ["slime", "skeleton"], [T.TUNDRA]: ["wolf", "golem", "orc"],
  [T.SNOW]: ["golem", "wolf"], [T.MOUNT]: ["golem", "goblin", "orc", "highorc"],
};

const HARD_HP = 3, HARD_DMG = 3.2;               // ความยากของสัตว์ประหลาดทั่วไป (เดิม 1 และ 1.2)
const METEOR_K = 1.3;                             // พายุไฟจากฟ้า (อัลติอสูรเพลิง): แรงลูกไฟแต่ละลูก × พลังสกิล (ตกทุก 0.3 วิ นาน 6 วิ)
// มอนเลเวลสูงถึกและแรงขึ้นทวีคูณ ให้ทันผู้กล้าที่โตทั้งจากเลเวล อุปกรณ์ และสกิล: เลเวล 10 ลงไปเท่าเดิม · 30 เลือด 2.4 เท่า · 60 เลือด 6 เท่า · ตีแรงขึ้น 2% ต่อเลเวล
export const lvHp = L => (L <= 10 ? 1 : (1 + 0.06 * (L - 10) + 0.0016 * (L - 10) * (L - 10)) * (L > 130 ? Math.pow(130 / L, 0.76) : 1)), lvDmg = L => Math.max(1, 1 + 0.02 * (L - 10));      // เลยเลเวล 130 เลือดโตช้าลง (ตีตายราว 10 วิที่ 300 แทน 19 วิ) แต่ดาเมจมอนไม่ลด: ฟาร์มยังเสี่ยงตายเสมอ
// ความแรงของมอนทั่วไปตามเลเวล (เดิมโต 30% ต่อเลเวล ผู้เล่นเลือดไม่ทัน ลดเหลือ 24%)
const mDmgL = L => (1 + 0.24 * (L - 1)) * lvDmg(L);
export const BOSS_K = 4;                           // บอสด่านถึกขึ้น 4 เท่าหลังลดพลังผู้เล่น · ทหารเงาทุกตนตีเต็มดาเมจของตัวเอง (เดิมล็อกดาเมจรวมไว้เท่า 6 ตน)
export const lvBoss = L => BOSS_K * Math.max(1, 1 + 0.05 * (L - 10));       // บอสในด่านเฉพาะตัว (หอคอย เกต ซาก) ถึกขึ้นอีกชั้น: เลเวล 30 = 2 เท่า · 60 = 3.5 เท่า
export function createAction(sim) {
  let seed = (sim.world.seed ^ 0x5bd1e995) | 0;
  return {
    sim, hero: null, monsters: [], shots: [], texts: [], events: [],
    allies: [], army: [], corpses: [], zones: [], hazards: [], pcd: [0, 0, 0, 0], fcd: [0, 0, 0, 0], wcd: {}, seq: [], castN: 0, chain: { step: 0, t: -9, last: "" }, hitN: 0, cmbT: 0, finT: 0, finName: "", lockT: 0, swapCd: 0, chg: 0, chgCd: 0, secCd: 0, artCd: 0, ac: 0, acT: -9, loot: { iron: 0, ess: 0 }, wcls: null, base: null, ctx: null, buff: {}, mp: 100, form: null, formCd: 0, order: "follow", stored: 0, razeAcc: {}, razeAt: 0,   // พลังประจำสาย: พวกพ้อง ทหารเงาที่เก็บไว้ ศพ วงพลัง คูลดาวน์ บัฟ
    bag: { gold: 0, potions: 2, mpots: 2, weapon: 0, armor: 0, items: [], eq: {} },   // ของติดตัวผู้เล่น อยู่ครบแม้เปลี่ยนร่าง
    rage: 0, mounted: false, now: 0, el: null, rm: null,   // เกจตื่นพลัง ขี่พาหนะ นาฬิกา ธาตุและรูนของท่าที่กำลังใช้
    face: { x: 1, y: 0 }, moving: false, swing: 0, atkCd: 0, skillCd: 0, guard: 0, calm: 0, hurt: 0, spawnIn: 0,
    fallen: null, nextId: 1, dealt: 0, onSlay: null, onRaise: null, onBeast: null,   // onBeast(b, m, dead): โหมดหลายคนรายงานผลการสู้กับผู้บุกรุกผ่านเซิร์ฟเวอร์แทนการแก้ตรง ๆ
       // onSlay(id, cause): ผู้เรียกกำหนดว่าร่างตายแล้วแจ้งใคร (ตัวจำลองในเครื่อง หรือเซิร์ฟเวอร์)
    rand() { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), seed | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; },
  };
}

// ของสวมใส่เป็นชิ้น: 3 ช่อง (อาวุธ เกราะ เครื่องราง) ตกจากสัตว์ประหลาด ยิ่งเลเวลสูงยิ่งดี
// ช่องสวมใส่ 7 ช่อง · ของมี 6 ประเภท (เครื่องรางใส่ได้ 2 ชิ้น)
export const SLOTS = { weapon: "อาวุธ", off: "มือรอง", helm: "หมวก", armor: "เกราะ", gloves: "ถุงมือ", boots: "รองเท้า", charm: "เครื่องราง 1", charm2: "เครื่องราง 2" };
export const KINDS = { weapon: "อาวุธ", helm: "หมวก", armor: "เกราะ", gloves: "ถุงมือ", boots: "รองเท้า", charm: "เครื่องราง" };
// ค่าพลังต่อหน่วยความแรงของแต่ละประเภท
// ของชิ้นนี้ควรลงช่องไหน: เครื่องรางเลือกช่องว่างก่อน ไม่ว่างก็แทนชิ้นที่อ่อนกว่า
export function slotOf(bag, it) {
  if (it.slot !== "charm") return it.slot;
  const a = bag.eq.charm, b = bag.eq.charm2; if (!a) return "charm"; if (!b) return "charm2";
  return itemScore(a) <= itemScore(b) ? "charm" : "charm2";
}
export function equip(bag, it, slot) { slot = slot || slotOf(bag, it); const i = bag.items.indexOf(it); if (i >= 0) bag.items.splice(i, 1); const cur = bag.eq[slot]; if (cur) bag.items.push(cur); bag.eq[slot] = it; return cur; }
export function unequip(bag, slot) { const it = bag.eq[slot]; if (it) { bag.items.push(it); delete bag.eq[slot]; } return it; }
const SELL_K = 0.1;      // ขายได้ 10% ของตัวคูณแรงค์ กันซื้อจากร้านมาขายคืนได้กำไร
export const sellPrice = it => Math.round((5 * (it.q + 1) * (1 + it.lvl) + (it.up || 0) * 10 * (it.q + 1)) * wlK(it) * rankK(it.q) * SELL_K);      // อาวุธเลเวลสูงขายได้มากขึ้น
export const RARITY = RANKS.map(r => ({ name: `แรงค์ ${r.id} · ${r.word}`, short: r.id, color: r.color, k: r.k }));
export const eqStat = (a, key) => { let v = 0; for (const slot in SLOTS) { const it = a.bag.eq && a.bag.eq[slot]; if (it && (slot !== "off" || a.bag.dw)) v += itemStat(it, key); } return v; };   // มือรองนับเฉพาะตอนถือสองมือ
// ถือสองมืออยู่ไหม: สายดาบ กระบี่ แอสซาซิน (รวมอาวุธรองที่สลับมา) + มือรองมีดาบสั้นหรือดาบ · ช่องมือรองนับค่าพลังเต็มเฉพาะตอนนี้
export const dualOn = a => !!(a.hero && DUAL_CLS.includes(a.hero.cls) && offOK(a.bag && a.bag.eq && a.bag.eq.off));
const bladeKey = a => (dualOn(a) ? "dual" : a.hero.cls);      // ท่าชาร์จ/ท่าลับ: ถือสองมือใช้ชุดท่าสองมือ
export const dualPair = a => dualOn(a) && isShort(a.bag.eq && a.bag.eq.weapon) && isShort(a.bag.eq && a.bag.eq.off);
// ตัวคูณของผู้กล้า + ผลจากร่างตื่นพลัง พาหนะ สภาพอากาศ กติกาท้าทาย และสมบัติเอกของประเทศ
const outdoor = a => !a.cave;
const SO = a => soulFx(H(a.bag)), SK = (a, k) => 1 + (SO(a)[k] || 0) / 100;   // ผังวิญญาณ: ค่ารวมเป็น % · SK ได้ตัวคูณ
const SR = (a, id) => Math.max(0, Math.min(5, SO(a).r[id] | 0));                       // ขั้นของจุดในผัง
const BLD = (a, id, n) => !!a.hero && PATHS[a.hero.nation].id === id && SO(a).core >= n;   // แก่นสายเลือดของเผ่าตัวเองถึงขั้น n
const BLOOD_SK = { boom: ["necro", 2, 1.25], miasma: ["plague", 2, 1.2], lance: ["ice", 2, 1.2], breath: ["dragon", 3, 1.25], dfire: ["dragon", 3, 1.25] };
const BLOOD_DOT = { plague: ["miasma", "pandemic", "parasite", "dart"], fire: ["fireball", "flame", "meteor", "fspear", "fbarrage", "fprison", "frain", "fdragon"] };
const bloodSk = (a, type) => { const id = PATHS[a.hero.nation].id, c = SO(a).core, b = BLOOD_SK[type]; return (b && b[0] === id && c >= b[1] ? b[2] : 1) * (c >= 1 && BLOOD_DOT[id] && BLOOD_DOT[id].includes(type) ? 1.15 : 1); };
const rz = a => 1 + 0.15 * SR(a, "rouse");                                              // ตื่นพลังชาร์จไว
const upRank = (a, q) => { const l = SR(a, "luck"); return l && q < 5 && a.rand() < 0.03 * l ? q + 1 : q; };
// ทหารและเงา: ตัวหารดาเมจที่รับ (ชีวิตทหาร ทัพไม่หวั่น สายเลือด)
const allyDef = (a, u) => { const so = SO(a); let k = Math.max(0.3, 1 + (so.ahp || 0) / 100) * (1 + SF(a).sHp) / Math.max(0.2, 1 - 0.08 * SR(a, "legion")); if (!u.troop && BLD(a, "necro", 1)) k *= 1.15; if (!u.troop && BLD(a, "fire", 2)) k *= 1.25; return k; };
const instMod = a => (a.cave && a.cave.inst && a.cave.inst.mod) || "";
// ค่าสถานะ: ผลรวม (คำนวณใหม่ทุกเฟรม) · ขีดทะลุของค่า k ขั้น i
const SF = a => a.sf || (a.sf = statFx(stEff(H(a.bag))));
export const PVP_CAP = 0.35, CD_FLOOR = 0.5, cdFloor = k => Math.max(CD_FLOOR, k);      // คูลดาวน์รวมทุกแหล่งลดได้ไม่เกินครึ่งของค่าเดิม
const MS = (a, k, i) => msOn(a.bag && a.bag.h, k, i);
const phOf = (a, p) => (a.form ? 0.8 : CLS_PH[p.cls] === undefined ? 1 : CLS_PH[p.cls]);
export const heroMods = (a, p) => M(a, p);
const M = (a, p) => {
  const m = mods(a.bag, p.cls), F = m.F, bs = 1 + Math.min(0.6, F.sup);
  if (a.pvpN) { m.speed -= F.move * 0.5; m.atkSpd -= F.aspd * 0.5; }          // สู้ผู้เล่นด้วยกัน: ได้ความเร็วจากความว่องไวครึ่งเดียว
  if (a.buff.awake > 0) { m.atk *= awakePow(awakeLv(a.bag)); m.speed *= 1.2; m.cd *= 0.7; }
  if (a.buff.monarch > 0) { m.atk *= 1 + 0.15 * bs; m.taken *= 0.7; }                     // ร่างราชันย์เงา
  if (PATHS[p.nation].spd) m.speed *= PATHS[p.nation].spd;                      // สายสัตว์ป่าเร็วที่สุด
  if (a.form === "beast") { m.speed *= 1.35; m.atk *= 1.15; }
  else if (a.form === "dragon") { m.atk *= dragonMul(dragonLv(a.bag)); m.taken *= 0.65; m.speed *= 1.25; }
  if (a.buff.scales > 0) m.taken *= 0.5;
  if (a.iceSl > a.now) m.speed *= BERG.slow;                                                        // ยืนบนพื้นน้ำแข็งของผู้เล่นอื่น
  if (a.chill > 0 && !MS(a, "vit", 0)) m.speed *= 0.6;                                              // โดนเวทน้ำแข็งของบอส: เดินช้าลง
  { const u = upHero(a.bag.eq); m.atk *= 1 + u.atk; m.hp *= 1 + u.hp; }          // ตีบวก: อาวุธเพิ่มดาเมจ ชิ้นอื่นเพิ่มชีวิต
  if (a.stored) m.atk *= 1 + Math.min(0.3, a.stored * 0.02);                   // เงาที่เก็บไว้ในร่างเสริมพลังโจมตี
  if (a.mounted) { const mt = mountOf(a.bag); m.speed *= (mt ? mountSpeed(mt.lvl, mt.kind) : 1.5) * m.mount * TRN.rideSp(a.bag); }   // ขี่พาหนะ Lv2 เร็วขึ้น 15%
  if (outdoor(a)) { const w = weatherOf(a.sim), W = WEATHER[w]; if (W.safe && !W.safe.includes(p.nation)) { if (w === "blizzard") m.speed *= 0.85; else if (w === "acid") m.taken *= 1.1; else if (w === "fog") m.crit -= 0.1; else if (w === "heat") m.potion *= 0.75; } }
  if (instMod(a) === "glass") { m.atk *= 1.3; m.taken *= 1.5; }
  const G = a.sim.realm && a.sim.realm.grand; if (G) for (const r of G.relics) if (r.owner === p.nation) { if (r.id === 0) m.atk *= 1.1; else if (r.id === 1) m.taken *= 0.9; else m.cd *= 0.9; }
  if (a.bmods) for (const k in a.bmods) { const b = a.bmods[k]; if (!bmOn(a, b)) continue; if (b.spd) m.speed *= 1 + 0.2 * bs; if (b.dmg) m.atk *= 1 + 0.15 * bs; if (b.def) m.taken *= 0.8; }   // แขนงวิวัฒน์ของสกิลบัฟ
  if (a.wk) { if (a.wk.mp) m.cd *= 0.8; }                                       // กิจกรรมโลก: พายุเวท พักสกิลสั้นลง
  { const so = m.so, r = so.r, id = PATHS[p.nation].id;                          // แผนภูมิวิญญาณ: ผลที่ขึ้นกับสถานการณ์
    if (a.buff.reap > 0) m.atk *= 1.18;
    if (a.frontK) m.atk *= 1 + a.frontK;
    if (a.pAura) { m.atk *= 1 + a.pAura.atk; m.taken *= 1 - a.pAura.dr; }
    if (r.kCalm && a.calm > 3) m.skill += 0.2;
    if (so.core >= 2 && id === "dragon") m.taken *= 0.95;
    if (so.core >= 3 && id === "beast" && a.form === "beast") m.crit += 0.1; }
  BK.mods(a, p, m);                                                             // ตำราเผ่า: ติดตัวประจำเผ่าและบัฟของท่าใหม่
  SW.ssMods(a, m);                                     // ชุดท่าดาบ: ท่วงท่า คำสาบาน ก้าวหิมะ
  return m;
};
// บัฟจากสกิลที่เลือกแขนงไว้ยังทำงานอยู่ไหม (ดูจากคีย์บัฟที่สกิลนั้นตั้ง)
const bmOn = (a, b) => b.keys.some(k => (k === "guard" ? a.guard : a.buff[k]) > 0);
// ค่ามานาของสกิลช่อง i หลังหักแขนงประหยัดมานา
const costOf = (a, i, def, L) => { const lv = a.hero ? a.hero.lvl : 1; if (i !== CLS && def.fu !== undefined && BK.furyOn(a)) return 0; if (i !== CLS && BK.freeCast(a)) return 0; return Math.round((i === CLS ? clsMp(L, lv) : skMp(def, L, lv)) * (brMods(a.bag, i, def.type).mp ? 0.7 : 1)); };
const furyOf = (a, i, def) => (i !== CLS && def && def.fu !== undefined && BK.furyOn(a) ? Math.round(def.fu * (brMods(a.bag, i, def.type).mp ? 0.7 : 1)) : 0);   // ร่างอสูร: ค่าความคลั่งของท่า
const KLIST = ["weapon", "helm", "armor", "gloves", "boots", "charm"];
// ของที่ตกจากศัตรู: แรงค์สุ่มตามตารางของแหล่งที่มา (common elite boss gift relic) ประเภทสุ่มตามช่อง
function rollItem(a, lvl, table = "common") {
  const slot = KLIST[Math.floor(a.rand() * KLIST.length)], ty = typeFor(a.rand, slot), q = upRank(a, rollRank(a.rand, table));
  return makeGear(a.rand, a.nextId++, ty, q, lvl, SETS.length);
}
// ของชดเชย: ของแรงค์ C-B n ชิ้นตามเลเวล ใส่กระเป๋า
export function giftT(a, lvl, n, table) { const out = []; for (let i = 0; i < n && a.bag.items.length < 40; i++) { const it = rollItem(a, lvl, table); a.bag.items.push(it); out.push(it); } return out; }
export function gift(a, lvl, n) { const out = []; for (let i = 0; i < n && a.bag.items.length < 40; i++) { const it = rollItem(a, lvl, "gift"); a.bag.items.push(it); out.push(it); } return out; }
// ของถ้ำ: ตกจากผู้เฝ้าดันเจี้ยนเท่านั้น แรงค์ A หรือ S ยิ่งชั้นลึกยิ่งเลเวลสูง
function relic(a, floor) {
  const slot = KLIST[Math.floor(a.rand() * KLIST.length)], it = makeGear(a.rand, a.nextId++, typeFor(a.rand, slot), upRank(a, rollRank(a.rand, "relic")), floor * 2 + 2, SETS.length);
  it.name = `${it.name} ชั้น ${floor}`; if (it.set === undefined) it.set = Math.floor(a.rand() * SETS.length); return it;
}
function give(a, it) {
  const p = a.hero, slot = slotOf(a.bag, it), cur = a.bag.eq[slot];
  if (!cur || itemScore(it) > itemScore(cur)) { if (cur) a.bag.items.push(cur); a.bag.eq[slot] = it; say(a, p.x, p.y - 1.9, `สวม${it.name}`, RARITY[it.q].color); }
  else { a.bag.items.push(it); say(a, p.x, p.y - 1.9, `ได้${it.name}`, RARITY[it.q].color); }
  if (a.bag.items.length > 30) { a.bag.items.sort((x, y) => itemScore(y) - itemScore(x)); const out = a.bag.items.pop(); a.bag.gold += 5 * (out.q + 1); }
}
export const itemScore = it => itemStat(it, "atk") * 3 + itemStat(it, "def") * 4 + itemStat(it, "hp") * 0.5 + extraScore(it);
export const itemText = it => { const sp = spOf(it); return [RARITY[it.q] ? `แรงค์ ${RARITY[it.q].short}` : "", it.up ? `ตีบวก +${it.up}` : "", itemStat(it, "atk") ? `โจมตี +${itemStat(it, "atk")}` : "", itemStat(it, "def") ? `กันภัย +${itemStat(it, "def")}` : "", itemStat(it, "hp") ? `ชีวิต +${itemStat(it, "hp")}` : "", ...fxLines(it), sp ? `★${sp.name}` : "", BL.elOf(it) ? `ธาตุ${BL.elOf(it).name} (ท่า ${BL.elOf(it).art.name})` : "", it.gem ? `ฝัง${GEMS[it.gem][0]}` : "", it.set !== undefined ? `ชุด${SETS[it.set].name}` : ""].filter(Boolean).join(" · "); };
export const maxHp = (a, p) => Math.round((CLASSES[p.cls].hp + 150 + (p.lvl - 1) * 30 + a.bag.armor * 12 + eqStat(a, "hp")) * 1.3 * PATHS[p.nation].hp * heroMul(a.sim.nations[p.nation]) * (perk(a.sim.nations[p.nation], 90) ? 1.15 : 1) * M(a, p).hp);
export const GATE_EZ_HP = [1, 1, 0.8, 0.8, 0.8, 0.8], GATE_EZ_DMG = 0.85;      // ผ่อนมอนธรรมดาในเกต: เลือด C–S −20% ดาเมจทุกระดับ −15% (บอสไม่ลด)
export const WILD_UP = [0, 0.6, 0.8, 1];      // มอนในแผนที่เทียบเลเวลผู้กล้า ตามวงห่างจากเมือง (วงละ 22 ช่อง)
export const xpNeed = lvl => Math.round(lvl <= 20 ? 60 * Math.pow(lvl, 1.9) : 60 * Math.pow(20, 1.9) * Math.pow(lvl / 20, 1.4));      // เลเวล 20 ขึ้นไปโตช้าลง (เดิมยกกำลัง 1.9 ตลอด ฟาร์มช่วงหลังช้าเกิน)
// ล่ามอนเลเวลต่ำกว่าเรา 3 ขึ้นไปได้น้อยลงเลเวลละ 25% (ต่ำสุด 10%) · สูงกว่าเราได้เพิ่มเลเวลละ 10% (สูงสุด +50%)
// XP จากบอส: บอสทั่วไปไม่เกิน 30% ของหลอดเลเวล · บอสโลกได้ตามดาเมจที่ลง (ครบ 10 ล้านได้เต็ม) สูงสุด 15% ของหลอด
export const MOB_GANG = 4, PACK_K = 0.08, PACK_MAX = 0.4;   // รุมตีพร้อมกันสูงสุด · เผ่าปีศาจ (ผิวปีศาจ): ลดดาเมจ 8% ต่อศัตรูในระยะ 3 ช่อง สูงสุด 40%
export const DG_BOSS_DMG = 0.7;   // บอสในดันทุกแบบ (เกต หอคอย เรด ซาก ผู้เฝ้าถ้ำ) ตีเบาลง 30% · ไม่รวมจักรพรรดิมด
export const gateXpK = L => (L <= 20 ? 0.5 : L >= 40 ? 0.2 : 0.5 - 0.3 * (L - 20) / 20);      // XP มอนธรรมดาในเกต: 50% ช่วงต้น ลดเหลือ 20% ตั้งแต่เลเวล 40 (เกตรอบเดียวขึ้นราว 2–3 เลเวล ไม่ใช่ 6–10)
export const GATE_XP = 0.7;        // มอนธรรมดาในเกตให้ XP และทอง 70% (เกตมีมอนเป็นร้อยตัว ไม่งั้นเคลียร์รอบเดียวขึ้น 2–4 เลเวล) · บอสเกตไม่ลด
export const ALLY_XP = 0.35;     // มอนธรรมดาที่ทหารเงา/อัญเชิญ/ลูกน้องเป็นคนฆ่า ให้ XP 35% (เงาเลเวล 70 ออกสนาม 70 ตัว ยืนเฉยๆ ขึ้น 5 เลเวลใน 3 นาที)
export const MOB_XP = 1.96;      // ประสบการณ์จากมอนทั่วไป ×1.4
export const WBOSS_XP = 1.5, WBOSS_SHARE = 0.03;       // บอสโลกในแมพ (อสูรบรรพกาล): คนที่ร่วมตีได้ XP เท่ากับ 1.5 เลเวลเต็ม · ทำดาเมจไม่ถึง 3% ของเลือดบอสได้ครึ่งเดียว
const wbK = m => ((m.mine || 0) >= (m.max || 1) * WBOSS_SHARE ? 1 : 0.5);
export const BOSS_XP = 0.6, EVENT_XP = 0.3, EVENT_XP_DMG = 1e7;
function bossXp(a, p, m, xp, bossy) {
  const need = xpNeed(p.lvl), I = a.cave && a.cave.inst;
  if (m.inst && I && I.tag === "event") { const R = a.sim.realm && a.sim.realm.runs, run = R && R.find(r => r.id === I.run), mine = (run && run.by && run.by[p.nation]) || 0; return Math.max(1, Math.round(need * EVENT_XP * Math.min(1, mine / EVENT_XP_DMG))); }
  if (m.kind === "wboss" && m.beast && m.beast.world && m.beast.dg === undefined && !m.beast.gate) return Math.round(need * WBOSS_XP * wbK(m));   // บอสโลกในแมพ: 1.5 เลเวลเต็ม (ช่วยน้อยได้ครึ่ง)
  if (m.inst && I && I.tag === "gate") return Math.round(need * (p.lvl <= 30 ? 1.5 : 1) * (I.red ? 2 : 1) * (I.mis ? 1.5 : 1) * (I.sp ? 1.5 : 1) * (I.inner ? 1.5 : 1));      // บอสเกต: 1 เลเวลเต็ม (ช่วงต้น 1.5) · แดง ×2 · วัดพลาด ×1.5 · S+ ×1.5 · ดันซ้อน ×1.5            // บอสเกต: ได้ XP เท่ากับ 2 เลเวลเต็มของผู้กล้า (เดิม 1 เลเวล) (ให้เป็นหน่วย XP)
  return bossy ? Math.min(xp, Math.round(need * BOSS_XP)) : xp;
}
export const gapK = (hl, ml) => { const d = hl - ml; return d >= 3 ? Math.max(0.25, 1 - 0.25 * (d - 2)) : d < 0 ? Math.min(1.5, 1 - 0.1 * d) : 1; };
const BOSSY = { demonemp: 1, antemp: 1, boss: 1, dgboss: 1, wboss: 1, gate: 1, orcmage: 1, iceemp: 1, bloodknight: 1, archmage: 1, stormknight: 1, spiderq: 1, magmatitan: 1, nagaking: 1, redwyrm: 1, rockbear: 1, lichking: 1, minotaur: 1, hydra: 1, abyssknight: 1, eldertreant: 1 };
const NOCALL = { bloodknight: 1, stormknight: 1, redwyrm: 1, rockbear: 1 };      // บอสที่ไม่เรียกลูกสมุนตอนครึ่งเลือด
export const skillOpen = (a, i) => skLv(a.bag, i) > 0;
// สายมังกร: ทองในคลังทุก 200 เพิ่มพลัง 2% สูงสุด 20%
const hoard = (a, p) => (PATHS[p.nation].hoard ? 1 + Math.min(0.2, Math.floor((a.sim.nations[p.nation].gold || 0) / 200) * 0.02) : 1);
// พลังโจมตี: ph = สัดส่วนกายภาพ (พลัง) ที่เหลือเป็นเวท (สติปัญญา) · ไม่ใส่ = ตามอาชีพหรือร่างแปลง
const power = (a, p, ph) => { const m = M(a, p), q = ph === undefined ? phOf(a, p) : ph;
  return (CLASSES[p.cls].atk.dmg + (p.lvl - 1) * 2 + a.bag.weapon * 3 + eqStat(a, "atk") * 0.5) * PATHS[p.nation].dmg * heroMul(a.sim.nations[p.nation]) * hoard(a, p) * m.atk * (1 + m.phys * q + m.mag * (1 - q)) * (a.rm ? a.rm.pow : 1) * (a.buff.frenzy > 0 ? 1 + 0.35 * (1 + Math.min(0.6, m.F.sup)) : 1) * (a.form ? 1 : BL.wmDmg(BL.wmLv(H(a.bag), p.cls))); };

export function enter(a, person) {
  a.hero = person; a.fallen = null;
  if (!(person.hp > 0)) person.hp = maxHp(a, person);
  skSync(a.bag); gearSync(a.bag); a.mp = manaMax(a.bag, person.lvl); a.rbPow = a.rbRed = a.rbLich = null; a.rbAlly = a.rbSpd = a.rbLeech = a.rbBlood = a.rbOn = a.brCd = a.rbCloak = 0; a.form = null; a.formCd = 0; a.fury = 0; a.prey = null; a.order = "follow"; a.ordAt = a.ordM = null; a.razeAcc = {}; a.genLive = {}; a.genDown = {};
  a.atkCd = a.skillCd = a.guard = a.swing = 0; a.pcd = Array(SL_N).fill(0); a.fcd = Array(SL_N).fill(0); a.buff = {}; a.zones.length = 0; a.hazards.length = 0; a.corpses.length = 0;
  a.allies = []; a.seq.length = 0; a.wcls = a.base = a.ctx = null; a.lockT = a.swapCd = a.hitN = 0; a.chain = { step: 0, t: -9, last: "" }; a.bmods = {}; a.linkB = 0;
  TRN.trOf(a.bag); a.tcd = [0, 0, 0]; a.trial = null; a.med = a.medNext = 0; a.handBig = 0;      // ทักษะฝึกฝน: เตรียมข้อมูลเซฟเก่า ล้างพักท่า
  shadeSync(a); a.syncT = 5;
  a.army.forEach((u, i) => { if (!u.sum) u.sum = u.tint === "shadow" ? "shadow" : "undead"; if (u.sum === "undead") u.max = Math.min(u.max, Math.round(maxHp(a, person) * 1.5));   // ศพคืนชีพที่ปลุกไว้ก่อนลดพลัง: เลือดไม่เกิน 1.5 เท่าของเจ้านาย
    if (u.sum === "shadow" && !u.dead && !u.in && shadesOut(a) >= shadeField(a)) u.in = true; if (!u.dead && !u.in && MONSTERS[u.kind]) fieldUnit(a, u, person.x + Math.cos(i * 2.1) * 1.5, person.y + Math.sin(i * 2.1) * 1.5); });
  { const L = crewOf(a.bag), back = L.length * 30 + (a.bag.pet ? 30 : 0); if (back) { a.bag.gold += back; L.length = 0; delete a.bag.pet; say(a, person.x, person.y - 2.4, `ระบบลูกน้องและสัตว์เลี้ยงปิดแล้ว คืนทอง ${back}`, "#ffd24a"); } }   // ไม่มีมอนเป็นพวกแล้ว
}
// รวมพล: หน่วยพิเศษจากค่ายประจำสายออกมาสู้ข้างจักรพรรดิ จนครบ n หน่วย (ล้มจริง ประเทศเสียกำลังพลจริงผ่าน onTroop)
export const rallyCap = bag => Math.min(40, 10 + Math.floor(empLv(H(bag)) / 2)) + 2 * Math.max(0, Math.min(2, soulFx(H(bag)).r.muster | 0));   // รวมพลไว: ทหารเพิ่ม
export const troopsOut = a => a.allies.filter(u => u.troop).length;
export function rally(a, n) {
  const p = a.hero; if (!p) return 0; const kind = "troop" + p.nation, def = MONSTERS[kind], k = 2 * (1 + 0.12 * (p.lvl - 1));      // ทหารค่ายแรงขึ้น: ฐาน ×2 โต 12% ต่อเลเวล (เดิม 6%)
  let made = 0;
  for (let i = troopsOut(a); i < n; i++, made++) { const an = i * 2.4, r = 1.6 + (i % 8) * 0.25; const al = Object.assign(addAlly(a, kind, def.name, p.x + Math.cos(an) * r, p.y + Math.sin(an) * r, Math.round(def.hp * k), def.dmg * k, def.speed + 0.6, Infinity, def.tint), { troop: true }); let ri = 0; const used = new Set(a.allies.filter(q => q.troop && q.ri !== undefined).map(q => q.ri)); while (used.has(ri)) ri++; al.ri = ri; soField(a, al, SOL.rosterAt(a.bag, ri, p.nation)); }      // ทหารค่ายแต่ละคนมีตัวตนในทำเนียบ
  if (made) a.events.push({ type: "rally", x: p.x, y: p.y, size: 3 });
  return made;
}
export const escort = (a, count) => rally(a, count);
// สั่งทหารกลับเข้าเมือง (ไม่เสียกำลังพล) คืนจำนวนที่กลับ
export function disband(a) { const n = troopsOut(a); for (let i = a.allies.length - 1; i >= 0; i--) if (a.allies[i].troop) a.allies.splice(i, 1); return n; }
// ---------- รอบ 4: วงคำสั่งลูกน้อง 7 แบบ · บทบาท แถว แบ่งเป้า ถอยตอนเลือดน้อย · มอนเขตลึกฉลาดขึ้น ----------
export const ORDERS = { follow: "ตามจักรพรรดิ (จัดแถว)", attack: "บุกทุกเป้า ไม่ถอย (ตีบ้านศัตรูได้)", retreat: "ถอยกลับมา", hold: "เฝ้าจุด", focus: "รุมเป้าที่ชี้", spread: "กระจาย (กันท่าวงของบอส)", hunt: "ล่าอิสระ" };
export const ORDER_KEYS = Object.keys(ORDERS), ORDER_TH = { follow: "ตาม", attack: "บุก", retreat: "ถอย", hold: "เฝ้าจุด", focus: "รุมเป้าที่ชี้", spread: "กระจาย", hunt: "ล่าอิสระ" };
export const ORDER_DESC = { follow: "แนวหน้าเดินนำ ตีไกลอยู่หลัง สนับสนุนอยู่กลาง ช่วยตีรอบตัว", attack: "บุกทุกเป้าในระยะไกล รวมถึงสิ่งก่อสร้างศัตรู เลือดน้อยก็ไม่ถอย", retreat: "เลิกสู้ กลับมาอยู่ข้างตัว", hold: "ยืนเฝ้าจุดที่สั่ง ตีเฉพาะศัตรูที่เข้ามาใกล้จุด", focus: "ทุกตนรุมศัตรูตัวข้างหน้าตอนสั่ง ล้มแล้วกลับมาตาม", spread: "ยืนห่างกันและล้อมเป้าคนละมุม ท่าวงของบอสโดนน้อยตัว", hunt: "แยกย้ายไล่ล่าศัตรูไกลตัว แบ่งเป้ากันเอง" };
// บทบาทตามชนิด: 0 แนวหน้า (ยืนขวาง ล่อให้ตี) · 1 สนับสนุน (ยืนกลาง ฮีลตัวเลือดน้อย) · 2 ตีไกล (ยืนหลัง รักษาระยะ) · 3 นักล่า (แนวหน้าที่อ้อมไปตีตัวตีไกลและตัวฮีลของศัตรู)
const ROLE_OF = { troop4: 2, troop6: 2, wraith: 2, orcmage: 2, archmage: 2, iceemp: 2, nagaking: 2, spider: 2, iceelf: 1, wolf: 3, hound: 3, troop2: 3, ant: 3 };
export const allyRole = u => ROLE_OF[u.kind] || 0, ROLE_TH = ["แนวหน้า", "สนับสนุน", "ตีไกล", "นักล่า"];
const PREY = { iceelf: 1, wraith: 1, spider: 1, orcmage: 1, archmage: 1 };          // ตัวตีไกล/ตัวฮีลของศัตรู ที่นักล่าเล็งก่อน
// แบ่งเป้า: รุมตัวเดียวได้ไม่เกิน SPLIT_MAX ตน ตามเลือดที่เหลือ (ราว SPLIT_T ครั้งก็ล้ม) ตัวที่ตีจักรพรรดิได้เพิ่ม 2 · ถอยเมื่อเลือด < RET_HP ฟื้น RET_REG ต่อวิ ถึง RET_BACK แล้วกลับ
export const SPLIT_MAX = 4, SPLIT_T = 3, RET_HP = 0.25, RET_BACK = 0.6, RET_REG = 0.06, RANGE_B = 4.5, SUP_CD = 3, SUP_K = 0.12, HOLD_R = 5;
// มอนฉลาดเฉพาะพื้นที่ลึกถึง SMART_DEPTH (นับเทียบชั้นหอคอย: หอคอยชั้น 50 · เกต A/S · ใต้พิภพ/ถ้ำชั้น 10 · เรด) โลกกว้างและเขตต้นสมองง่ายเหมือนเดิม
export const SMART_DEPTH = 50, GR_HALF = 4, GR_LEASH = 14, TAUNT_K = 2, PACK_ENGAGE = 2, PACK_T = 3.5, DODGE_P = 0.3, DODGE_CD = 3, DODGE_V = 13, MORALE_T = 1.6;
export const zoneDepth = a => { const c = a.cave, I = c && c.inst; if (!c) return 0; if (!I) return (c.floor || 0) * 5;
  return I.tag === "tower" ? I.floor || 0 : I.tag === "gate" ? (I.rank || 0) * 15 : I.tag === "raid" || I.tag === "event" ? 999 : I.tag === "deep" || I.tag === "sky" ? (I.floor || 0) * 5 : I.lvl || 0; };
// วงเตือนสีเดียวกันทั้งเกม: แดง = ดาเมจ · ม่วง = ควบคุม (ดูด ผลัก ช้า พิษ) · เหลือง = ขัดได้
export const TELE = { dmg: "255,56,48", cc: "184,96,255", cut: "255,206,58" };
export const teleCol = z => (z.cut ? TELE.cut : z.pull || z.chill || z.psn ? TELE.cc : TELE.dmg);
// ศัตรูที่ชี้: ตัวใกล้สุดในกรวยหน้าทิศที่หัน/เล็ง ไม่มีในกรวยเอาตัวใกล้สุดในระยะ 6
function pointed(a) {
  const p = a.hero, f = a.aim || a.face; let best = null, bd = 13, nb = null, nd = 6;
  for (const m of a.monsters) { if (!(m.hp > 0)) continue; const dx = m.x - p.x, dy = m.y - p.y, d = Math.hypot(dx, dy) || 0.01; if (d < bd && (dx * f.x + dy * f.y) / d > 0.5) { bd = d; best = m; } if (d < nd) { nd = d; nb = m; } }
  return best || nb;
}
// ตั้งคำสั่ง: เฝ้าจุด = ยึดจุดที่ยืนตอนสั่ง · รุมเป้าที่ชี้ = ศัตรูข้างหน้าตอนสั่ง (ไม่มีเป้าคืน false ไม่เปลี่ยนคำสั่ง)
export function setOrder(a, k) {
  const p = a.hero; if (!p || !ORDERS[k]) return false;
  const m = k === "focus" ? pointed(a) : null; if (k === "focus" && !m) return false;
  a.order = k; a.ordM = m; a.ordAt = k === "hold" ? { x: p.x, y: p.y, fx: a.face.x, fy: a.face.y } : null;
  for (const u of a.allies) { u.rt = 0; if (k === "attack" || k === "focus") u.ret = 0; }
  if (m) { say(a, m.x, m.y - 2.2, "เป้าหมาย!", "#ffd24a"); if (a.events.length < 60) a.events.push({ type: "blast", x: m.x, y: m.y, size: 0.8 }); }
  return true;
}
const rowW = n => Math.max(4, Math.min(14, Math.ceil(Math.sqrt(n * 2))));
const grudge = (m, u, v) => { if (m.gU === u) m.gV += v; else if (v * 1.5 >= (m.gV || 0)) { m.gU = u; m.gV = v; } else m.gV -= v * 0.3; };   // ความแค้นต่อลูกน้อง: จำตัวที่แค้นสุดตัวเดียว
/* ---------- ถ้ำดันเจี้ยน: แผนที่แยก 48×48 สร้างจากเลขดันเจี้ยนและชั้น ทุกคนเห็นผังเดียวกัน ผู้เฝ้าอยู่ห้องในสุด ---------- */
// ดันเจี้ยนทุกแบบ: ภูมิประเทศแบบโลกจริง 67×67 สุ่มใหม่ทุกดัน (ทุ่ง ป่า ทะเลทราย หิมะ บึง มีบ่อน้ำและเนินเขา) ล้อมด้วยเทือกเขา · เข้าทางใต้ ผู้เฝ้าอยู่สุดทางเหนือ
const CAVE_O = 6, CAVE_N = 80, CAVE_CX = CAVE_O + 33.5, CAVE_IN = { x: CAVE_CX, y: CAVE_O + 63.5 }, CAVE_EXIT = { x: CAVE_CX, y: CAVE_O + 64.5 }, CAVE_BOSS = { x: CAVE_CX, y: CAVE_O + 7.5 }, CAVE_KINDS = [["goblin", "wolf", "golem", "orc"], ["slime", "skeleton", "goblin", "ant"], ["skeleton", "ant", "golem", "orc"]];
const CAVE_PACKS = [[17, 50], [49, 50], [10, 34], [33, 35], [56, 34], [19, 19], [47, 19]];      // จุดฝูงมอน (นับจากมุมซ้ายบนของพื้นที่)
const CAVE_THEMES = [                                                // temp: สีพื้นตามอากาศ · wet: ระดับน้ำ · hill: ระดับเนินเขา · land(ความชื้น) → ชนิดพื้น
  { name: "ทุ่งหญ้า", temp: 0.62, wet: 0.3, hill: 0.72, floor: T.GRASS, land: m => m > 0.62 ? T.FOREST : T.GRASS },
  { name: "ป่าทึบ", temp: 0.52, wet: 0.27, hill: 0.74, floor: T.GRASS, land: m => m > 0.42 ? T.FOREST : T.GRASS },
  { name: "ทะเลทราย", temp: 0.9, wet: 0.22, hill: 0.69, floor: T.DESERT, land: m => m > 0.78 ? T.GRASS : T.DESERT },
  { name: "ดินแดนหิมะ", temp: 0.12, wet: 0.29, hill: 0.72, floor: T.TUNDRA, land: m => m > 0.68 ? T.FOREST : m > 0.45 ? T.SNOW : T.TUNDRA },
  { name: "บึงหมอก", temp: 0.6, wet: 0.35, hill: 0.8, floor: T.GRASS, land: m => m > 0.52 ? T.SWAMP : m > 0.34 ? T.GRASS : T.FOREST },
];
export const ISLE_R = 17, CAVE_SIZE = 67, WILD_MIN = 70, WILD_MAX = 200, WILD_P = 0.4;
export function enterCave(a, idx, floor, name, inst) {   // inst = ถ้ำเฉพาะตัว (เกต หอคอย): { tag, id, lvl, boss: { kind, name, hp, dmg } } บอสอยู่ในเครื่องเรา
  const p = a.hero, n = CAVE_N, S = CAVE_SIZE, O = CAVE_O, tile = new Uint8Array(n * n), elev = new Float32Array(n * n), temp = new Float32Array(n * n), T0 = threat(a.sim);
  let seed = (idx * 7919 + floor * 104729 + 12345) | 0;
  const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), seed | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const th = CAVE_THEMES[Math.floor(rnd() * CAVE_THEMES.length)], ns = 1000 + Math.floor(rnd() * 900000), SEA = CFG.SEA;
  const inside = (x, y) => x >= O && y >= O && x < O + S && y < O + S;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y * n + x, e = vnoise(x * 0.085, y * 0.085, ns) * 0.6 + vnoise(x * 0.19, y * 0.19, ns + 1) * 0.3 + vnoise(x * 0.45, y * 0.45, ns + 2) * 0.1, m = vnoise(x * 0.11, y * 0.11, ns + 3) * 0.75 + vnoise(x * 0.3, y * 0.3, ns + 4) * 0.25;
    let t;
    if (!inside(x, y)) t = e > 0.45 || hash(x, y, ns) < 0.55 ? T.PEAK : T.MOUNT;          // เทือกเขาล้อมรอบ
    else if (e < th.wet) t = T.WATER; else if (e > th.hill + 0.07) t = T.PEAK; else if (e > th.hill) t = T.MOUNT;
    else t = e < th.wet + 0.035 && th.temp > 0.3 ? T.BEACH : th.land(m);
    tile[i] = t; elev[i] = t <= T.WATER ? SEA - 0.03 - (th.wet - e) * 0.6 : SEA + 0.03 + Math.max(0, e - th.wet) * 0.45 + (inside(x, y) ? 0 : 0.15);
    temp[i] = th.temp + (vnoise(x * 0.07, y * 0.07, ns + 5) - 0.5) * 0.12;
  }
  const clear = (cx, cy, r) => { for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
    if (!inside(x, y) || Math.hypot(x + 0.5 - cx, y + 0.5 - cy) > r) continue; const i = y * n + x; if (!passable(tile[i])) { tile[i] = th.floor; elev[i] = SEA + 0.04; } } };
  const ph = rnd() * 6.283;                                          // ทางคดเคี้ยวจากทางเข้าถึงผู้เฝ้า (รับประกันว่าเดินถึง)
  for (let y = CAVE_IN.y; y >= CAVE_BOSS.y; y -= 0.5) clear(CAVE_CX + Math.sin(y * 0.13 + ph) * 9 * Math.min(1, (CAVE_IN.y - y) / 8, (y - CAVE_BOSS.y) / 8), y, 1.7);
  clear(CAVE_IN.x, CAVE_IN.y, 3.2); clear(CAVE_BOSS.x, CAVE_BOSS.y, 5.5);
  const GT = inst && inst.tag === "gate" && inst.mobs ? inst : null;      // เกตแบบใหม่: มอนจำนวนมาก เกิดเป็นโซน
  const packs = (GT && GT.zones > 7 ? [...CAVE_PACKS, [33, 46]] : CAVE_PACKS).map(([x, y]) => ({ x: O + x + (rnd() - 0.5) * 6, y: O + y + (rnd() - 0.5) * 4 })); for (const q of packs) clear(q.x, q.y, 2.2);
  // ผังดันเจี้ยน: 0 = ที่โล่ง (ภูมิประเทศเดิม) · 1 = ห้องต่อกันด้วยทางเดินยาวคดไปมา · 2 = โพรงถ้ำ · ใช้กับถ้ำทั่วไป เกต และหอคอย (เรด อีเวนต์ ลานทดสอบคงที่โล่ง)
  const lay = !inst || inst.tag === "gate" || inst.tag === "tower" ? Math.floor(rnd() * 3) : 0;
  if (lay) {
    const orig = tile.slice(), wallAt = i => { tile[i] = hash(i % n, (i / n) | 0, ns + 9) < 0.3 ? T.PEAK : T.MOUNT; elev[i] = SEA + 0.22 + hash(i % n, (i / n) | 0, ns + 8) * 0.12; };
    const carve = (cx, cy, r) => { for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      if (x <= O || y <= O || x >= O + S - 1 || y >= O + S - 1 || Math.hypot(x + 0.5 - cx, y + 0.5 - cy) > r) continue; const i = y * n + x; tile[i] = passable(orig[i]) ? orig[i] : th.floor; elev[i] = SEA + 0.04; } };
    if (lay === 1) {
      for (let y = O; y < O + S; y++) for (let x = O; x < O + S; x++) wallAt(y * n + x);
      const nodes = [{ x: CAVE_IN.x, y: CAVE_IN.y, r: 3.2 }, ...packs.slice().sort((p1, p2) => p2.y - p1.y || p1.x - p2.x).map(q => ({ x: q.x, y: q.y, r: 3.2 + rnd() * 1.6 })), { x: CAVE_BOSS.x, y: CAVE_BOSS.y, r: 6.5 }];
      for (let k = 0; k < nodes.length; k++) {
        const A = nodes[k]; carve(A.x, A.y, A.r); if (k === nodes.length - 1) break;
        const B = nodes[k + 1], hx = k % 2 === 0;                    // ทางเดินรูปตัว L สลับแนวนอนก่อน/แนวตั้งก่อน
        const mx = hx ? B.x : A.x, my = hx ? A.y : B.y, seg = (x0, y0, x1, y1) => { const L = Math.hypot(x1 - x0, y1 - y0); for (let d = 0; d <= L; d += 0.5) carve(x0 + (x1 - x0) * d / (L || 1), y0 + (y1 - y0) * d / (L || 1), 1.9); };
        seg(A.x, A.y, mx, my); seg(mx, my, B.x, B.y);
      }
    } else {
      const N2 = S * S; let w = new Uint8Array(N2); for (let i = 0; i < N2; i++) w[i] = rnd() < 0.46 ? 1 : 0;
      for (let it = 0; it < 4; it++) { const v = new Uint8Array(N2); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { let c = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= S || yy >= S || w[yy * S + xx]) c++; } v[y * S + x] = c >= 5 ? 1 : 0; } w = v; }
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = (y + O) * n + x + O; if (w[y * S + x] || x === 0 || y === 0 || x === S - 1 || y === S - 1) wallAt(i); else { tile[i] = passable(orig[i]) ? orig[i] : th.floor; elev[i] = SEA + 0.04; } }
      for (let y = CAVE_IN.y; y >= CAVE_BOSS.y; y -= 0.5) carve(CAVE_CX + Math.sin(y * 0.13 + ph) * 9 * Math.min(1, (CAVE_IN.y - y) / 8, (y - CAVE_BOSS.y) / 8), y, 1.5);
      carve(CAVE_IN.x, CAVE_IN.y, 3.2); carve(CAVE_BOSS.x, CAVE_BOSS.y, 5.5); for (const q of packs) carve(q.x, q.y, 2.6);
    }
  }
  const reach = new Uint8Array(n * n), st = [Math.floor(CAVE_IN.y) * n + Math.floor(CAVE_IN.x)]; reach[st[0]] = 1;
  while (st.length) { const i = st.pop(); for (const j of [i - 1, i + 1, i - n, i + n]) if (!reach[j] && passable(tile[j])) { reach[j] = 1; st.push(j); } }
  for (let i = 0; i < n * n; i++) if (passable(tile[i]) && !reach[i]) tile[i] = T.MOUNT;      // พื้นที่ปิดตาย เดินไปไม่ถึง: ให้เป็นเนินเขา
  const arena = inst && inst.tag === "arena", ACX = CAVE_CX, ACY = O + S / 2;      // สนามประลอง: ลานกลมโล่ง ไม่มีมอน
  if (arena) for (let y = O; y < O + S; y++) for (let x = O; x < O + S; x++) { const i = y * n + x, d = Math.hypot(x + 0.5 - ACX, y + 0.5 - ACY);
    if (d < 13) { if (!passable(tile[i])) tile[i] = th.floor; elev[i] = SEA + 0.04; reach[i] = 1; } else { tile[i] = d < 14.5 || hash(x, y, ns + 9) < 0.3 ? T.PEAK : T.MOUNT; elev[i] = SEA + 0.25; reach[i] = 0; } }
  const isle = !!(inst && inst.isle);                 // เกตจักรพรรดิมด: เกาะกลมกลางแม่น้ำ น้ำล้อมรอบ ข้ามไม่ได้
  if (isle) for (let y = O; y < O + S; y++) for (let x = O; x < O + S; x++) { const i = y * n + x, d = Math.hypot(x + 0.5 - ACX, y + 0.5 - ACY);
    if (d < ISLE_R) { tile[i] = d > ISLE_R - 2.2 ? T.BEACH : passable(tile[i]) && tile[i] !== T.BEACH ? tile[i] : th.floor; elev[i] = SEA + 0.04; reach[i] = 1; }
    else if (d < ISLE_R + 9 + vnoise(x * 0.3, y * 0.3, ns + 7) * 3) { tile[i] = T.WATER; elev[i] = SEA - 0.06; reach[i] = 0; }
    else { tile[i] = hash(x, y, ns + 9) < 0.3 ? T.PEAK : T.MOUNT; elev[i] = SEA + 0.25; reach[i] = 0; } }
  const spot = (x, y) => { for (let r = 0; r < 24; r += 0.5) for (let k = 0; k < Math.max(1, r * 6); k++) { const an = k / Math.max(1, r * 6) * 6.283, qx = x + Math.cos(an) * r, qy = y + Math.sin(an) * r;
    if (inside(qx | 0, qy | 0) && reach[(qy | 0) * n + (qx | 0)]) return { x: (qx | 0) + 0.5, y: (qy | 0) + 0.5 }; } return { ...CAVE_IN }; };
  for (const m of a.monsters) if (m.beast) m.beast.wrapped = false;
  a.monsters.length = 0; a.shots.length = 0; a.zones.length = 0; a.hazards.length = 0; a.corpses.length = 0;
  a.cave = { n, tile, elev, temp, lay, theme: th.name, o: O, size: S, idx, floor, name, back: { x: p.x, y: p.y }, exit: { ...CAVE_EXIT }, boss: { ...CAVE_BOSS }, won: false, inst: inst || null };
  a.raidTank = null; a.raidSeal = false;
  p.x = CAVE_IN.x; p.y = CAVE_IN.y; if (arena) { p.x = ACX + (inst.side === 2 ? 0 : inst.side ? 8 : -8); p.y = ACY + (inst.side === 2 ? 10 : 0); a.cave.exit = { x: -99, y: -99 }; a.cave.boss = { x: ACX, y: ACY }; }
  if (isle) { p.x = ACX; p.y = ACY + ISLE_R - 4; a.cave.exit = { x: ACX, y: ACY + ISLE_R - 1.5 }; a.cave.boss = { x: ACX, y: ACY - 4 }; a.cave.isle = { x: ACX, y: ACY, r: ISLE_R }; }
  a.allies.forEach((u, i) => { u.x = p.x - 1 + (i % 3); u.y = p.y + 1; });
  const kinds0 = inst && inst.kinds || CAVE_KINDS[idx % 3], lvl = inst ? inst.lvl : floor * 2 + Math.floor(T0 / 2), kinds = lvl >= CLOAK_FROM && !(inst && (inst.tag === "raid" || inst.tag === "event")) ? [...Array(CLOAK_W).fill(kinds0).flat(), "stalker"] : kinds0,      // ถ้ำและเกตเลเวล 10+: มีนักล่าพรางเงาปนมา 1 ส่วนต่อมอนปกติ CLOAK_W ชุด
     soft = lvl <= 3 ? 0.6 : lvl <= 6 ? 0.8 : 1;   // ถ้ำและด่านเลเวลต้นเบาลง ให้ผู้กล้าใหม่ฝึกได้
  if (inst && inst.boss) { const B = inst.boss, hp = Math.round(B.hp * lvHp(lvl) * lvBoss(lvl)); a.monsters.push({ id: a.nextId++, kind: B.kind, lvl, x: CAVE_BOSS.x, y: CAVE_BOSS.y, hp, max: hp, base: hp, elite: true, dmg: B.dmg * lvDmg(lvl) * (inst.tag === "event" ? 1 : DG_BOSS_DMG), cd: 0, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, inst: true, mech: 1, title: B.name });
    const bm = a.monsters[a.monsters.length - 1]; if (B.kind === "iceemp") for (let k = 0; k < 4; k++) addMinion(a, bm, "iceelf", bm.x + Math.cos(k * 1.57 + 0.6) * 3, bm.y + 2 + Math.sin(k * 1.57 + 0.6) * 2, true);
    if (isle) { bm.x = ACX; bm.y = ACY - 4; for (let k = 0; k < 6; k++) addMinion(a, bm, "antguard", ACX + Math.cos(k * 1.047 + 0.5) * 7, ACY - 2 + Math.sin(k * 1.047 + 0.5) * 6, k % 3 === 0); }
    if (inst.tag === "raid") raidSetup(a); }
  const dl = inst ? Math.max(inst.floor || 0, inst.lvl || 0) : 0;      // ดันชั้น/เลเวล 70–200: สุ่มมีบอสสัตว์ยักษ์ (มังกรหรือหมี) เดินอยู่กลางลาน
  let ws = (inst && inst.run ? inst.run * 9973 + (inst.floor || inst.rank || 0) * 31 : 0) | 0;      // ปาร์ตี้: ทุกเครื่องสุ่มบอสสัตว์ยักษ์ได้ผลเดียวกัน
  const wr = inst && inst.run ? () => { ws = (ws + 0x6d2b79f5) | 0; let t = Math.imul(ws ^ (ws >>> 15), ws | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; } : a.rand;
  if (inst && inst.boss && inst.tag !== "event" && inst.boss.kind !== "demonemp" && dl >= WILD_MIN && dl <= WILD_MAX && wr() < WILD_P) { const kd = WILD_BOSSES[wr() < 0.5 ? 0 : 1], B = inst.boss, hp = Math.round(B.hp * 1.3 * lvHp(lvl) * lvBoss(lvl));
    a.monsters.push({ id: a.nextId++, kind: kd, lvl, ...spot(CAVE_CX + (wr() - 0.5) * 8, O + 23 + wr() * 6), hp, max: hp, elite: true, dmg: B.dmg * 1.1 * lvDmg(lvl), cd: 0, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, mech: 1, wild: 1, title: MONSTERS[kd].name, ck: 399 });
    a.cave.wild = kd; if (a.onWild) a.onWild(kd); }
  let ckN = 0;                                       // เลขประจำตัวมอนในถ้ำ ตรงกันทุกเครื่อง (ปาร์ตี้ใช้ซิงก์เลือดและการตาย)
  if (GT) {                                          // เกต: เตรียมมอนทั้งหมดไว้เป็นคิวต่อโซน (ลำดับสุ่มตรงกันทุกเครื่อง) แล้วปล่อยเมื่อผู้กล้าเดินถึง · บอสเลือด = สัดส่วนของเลือดรวมมอนทั้งเกต
    const ord = packs.slice().sort((p1, p2) => p2.y - p1.y || p1.x - p2.x), Z = Math.max(1, Math.min(ord.length, GT.zones)), zs = [], X = GT.mobX * (GT.red ? GT.redX : 1), HK = GATE_HP_K[GT.rank | 0] || 1, EZH = GATE_EZ_HP[GT.rank | 0] || 1; let tot = 0, ref = 0;
    for (let k = 0; k < Z; k++) { const q = ord[Z > 1 ? Math.round(k * (ord.length - 1) / (Z - 1)) : 0]; zs.push({ x: q.x, y: q.y, on: 0, q: [] }); }
    const R = 4 + Math.sqrt(GT.mobs / Z) * 1.1;
    for (let j = 0; j < GT.mobs; j++) { const z = zs[j % Z], kind = kinds[Math.floor(rnd() * kinds.length)], def = MONSTERS[kind], elite = rnd() < GT.elite, hp = Math.round(def.hp * HARD_HP * soft * (1 + 0.35 * (lvl - 1)) * lvHp(lvl) * X * HK * EZH * (elite ? 2.2 : 1)), dmg = def.dmg * HARD_DMG * soft * mDmgL(lvl) * X * GATE_EZ_DMG * (elite ? 1.5 : 1);
      z.q.push({ kind, lvl, ...spot(z.x + (rnd() - 0.5) * R, z.y + (rnd() - 0.5) * R), hp, max: hp, elite, dmg, ck: ckN++ }); if (ckN === 399) ckN++; tot += hp / EZH; if (!elite && dmg / GATE_EZ_DMG > ref) ref = dmg / GATE_EZ_DMG; }      // บอสคิดจากค่าก่อนผ่อน (บอสไม่เบาลง)
    if (Array.isArray(GT.dead) && GT.dead.length) { const D = new Set(GT.dead); for (const z of zs) z.q = z.q.filter(q => !D.has(q.ck)); }   // ตัวที่ล้มไปแล้วในรอบก่อน ไม่เกิดซ้ำ
    a.cave.gate = { zs, live: GT.live, r: GT.zoneR, total: GT.mobs, left: zs.reduce((n, z) => n + z.q.length, 0) };
    if (GT.stones > 0) {                               // หินมานา: แร่ nodes ก้อนต่อโซน แบ่งหินเท่ากัน · gone = หินที่ถูกขุดไปแล้วก่อนเข้ามา (หักจากแร่ก้อนแรกๆ)
      const nodes = [], N = Z * (GT.nodes || 3), per = Math.floor(GT.stones / N); let extra = GT.stones - per * N, gone = Math.max(0, GT.stones - (GT.left === undefined ? GT.stones : GT.left));
      for (let k = 0; k < N; k++) { const z = zs[k % Z], an = rnd() * 6.283, d = 2.5 + rnd() * R * 0.4, max = per + (extra-- > 0 ? 1 : 0), cut = Math.min(max, gone); gone -= cut; nodes.push({ ...spot(z.x + Math.cos(an) * d, z.y + Math.sin(an) * d), n: max - cut, max, acc: 0 }); }
      a.cave.ore = { nodes, rank: GT.rank, total: GT.stones, pend: 0, got: 0, mineT: GT.mineT || 6, sol: GT.mineS || 0.5, cit: GT.mineC || 1 / 3, pop: 0, popT: 0 };
    }
    const bs = a.monsters.find(m => m.inst); if (bs) { bs.hp = bs.max = bs.base = Math.max(1, Math.round(tot * GT.bossK * (GATE_BOSS_K[GT.rank | 0] || 1))); bs.dmg = Math.max(bs.dmg, ref * 2.2 * DG_BOSS_DMG); }
  }
  for (const r of GT || inst && (inst.tag === "trial" || arena || isle) ? [] : packs) for (let j = 0, c = 2 + Math.floor(rnd() * 2) + (floor > 5 ? 1 : 0); j < c; j++) {
    const kind = kinds[Math.floor(rnd() * kinds.length)], def = MONSTERS[kind], elite = rnd() < (soft < 1 ? 0.1 : inst && inst.tag === "gate" && inst.rank >= 3 ? 0.2 + 0.08 * (inst.rank - 2) + (inst.red ? 0.1 : 0) : 0.2), hp = Math.round(def.hp * HARD_HP * soft * (1 + 0.35 * (lvl - 1)) * lvHp(lvl) * (elite ? 2.2 : 1));
    a.monsters.push({ id: a.nextId++, kind, lvl, ...spot(r.x + (rnd() - 0.5) * 4, r.y + (rnd() - 0.5) * 3), hp, max: hp, elite, dmg: def.dmg * HARD_DMG * soft * mDmgL(lvl) * (elite ? 1.5 : 1), cd: 0, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, ck: ckN++ });
  }
  if (inst && inst.mod === "fierce") for (const m of a.monsters) m.dmg *= 1.35;
  a.cave.ak = !inst ? 1 : GT ? GT.mobX * (GT.red ? GT.redX : 1) : inst.tag === "gate" ? 3 : inst.tag === "tower" ? 2 : 1;      // มอนในเกตโหด ×3 · ในหอคอยนิรันดร์ ×2 (บอส ×4 อยู่แล้วจากค่าตั้งต้น)
  if (a.cave.ak > 1) for (const m of a.monsters) if (!m.inst && !m.wild) { m.hp = m.max = Math.round(m.hp * a.cave.ak); m.dmg *= a.cave.ak; }
  if (inst && inst.tag === "gate") { const ref = a.monsters.find(m => !m.inst && !m.wild && !m.elite), bs = a.monsters.find(m => m.inst); if (ref && bs) bs.dmg = Math.max(bs.dmg, ref.dmg * 2.2); }      // บอสเกตต้องตีแรงกว่าลูกสมุนเสมอ (สูตรบอสเดิมโตตามเลเวลช้ากว่ามอน)
  a.trial = null; if (inst && inst.tag === "trial") trialSetup(a);       // ลานทดสอบทักษะฝึกฝน: ลานสร้างโจทย์เอง
}
// เกต: โซนที่ผู้กล้าเดินถึงแล้วปล่อยมอนจากคิว โดยมอนเกตที่มีชีวิตพร้อมกันไม่เกิน G.live
function gateTick(a, p) { const G = a.cave.gate; let live = 0, q = 0; for (const m of a.monsters) if (m.gz && m.hp > 0) live++;
  for (const z of G.zs) { if (!z.on && Math.hypot(z.x - p.x, z.y - p.y) < G.r) z.on = 1;
    if (z.on) while (z.q.length && live < G.live) { a.monsters.push({ id: a.nextId++, ...z.q.shift(), cd: 0.6, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, gz: 1 }); live++; }
    q += z.q.length; }
  G.left = q + live; }
// หินมานา: ขุดแร่ก้อนหนึ่งด้วยอัตรา k เท่าของผู้กล้า คืนจำนวนก้อนเต็มที่ได้ในเฟรมนี้
function oreDig(O, nd, k, dt, w) { if (nd.n <= 0) return 0; w.oa = (w.oa || 0) + nd.max / O.mineT * k * dt; const g = Math.min(nd.n, Math.floor(w.oa)); if (g > 0) { w.oa -= g; nd.n -= g; } return g; }      // w = ผู้ขุด (เก็บเศษของตัวเอง)
const oreNear = (O, x, y, r) => { let b = null, bd = r; for (const nd of O.nodes) if (nd.n > 0) { const d = Math.hypot(nd.x - x, nd.y - y); if (d < bd) { bd = d; b = nd; } } return b; };
function oreHero(a, p, dt, input) { const O = a.cave.ore; O.popT -= dt;
  if (O.pop > 0 && O.popT <= 0) { say(a, p.x, p.y - 2.2, `+${O.pop} หินมานา`, "#8fe0ff"); O.pop = 0; O.popT = 1; }
  const still = !(input && (input.mx || input.my || input.attack)), nd = still ? oreNear(O, p.x, p.y, 1.7) : null; a.mining = nd ? 1 : 0;
  if (nd) { const g = oreDig(O, nd, 1, dt, O); if (g) { O.pend += g; O.pop += g; if (nd.n <= 0 && a.events.length < 60) a.events.push({ type: "blast", x: nd.x, y: nd.y, size: 0.8 }); } } }
// ทหารที่สั่งขุด และประชาชนที่ส่งเข้าเกต: เดินไปแร่ที่ใกล้ที่สุด (ไม่ไกลจากผู้กล้าเกิน 14 ช่อง) แล้วขุด · คืน true = จัดการแล้ว
// ประชาชนขุดแร่: ไปหาแร่ที่ใกล้ตัวเองที่สุดทั้งเกต (เดิมจำกัด 14 ช่องจากผู้กล้า เลยยืนเฉย) · แร่ที่มีคนขุดอยู่แล้วถือว่าไกลขึ้น จะได้กระจายกัน
const O_nodes = O => O.nodes || [];
function oreAlly(a, u, p, dt) { const O = a.cave.ore; let nd = u.nd && u.nd.n > 0 && (u.miner || Math.hypot(u.nd.x - p.x, u.nd.y - p.y) < 30) ? u.nd : null;
  if (!nd) { let bd = 1e9; for (const q of O.nodes) if (q.n > 0 && (u.miner || Math.hypot(q.x - p.x, q.y - p.y) < 28)) { const d = Math.hypot(q.x - u.x, q.y - u.y) + (u.miner ? 0.6 * (q.dig || 0) : 0); if (d < bd) { bd = d; nd = q; } } u.nd = nd; }
  if (!nd) { if (!u.miner) return false; const dx = p.x - u.x, dy = p.y - u.y, d = Math.hypot(dx, dy); if (d > 2.5) { const st = u.speed * dt; moveBy(a, u, dx / d * st, dy / d * st); u.dirX = dx < 0 ? -1 : 1; } return true; }
  const dx = nd.x - u.x, dy = nd.y - u.y, d = Math.hypot(dx, dy);
  if (d > 1.3) { const st = u.speed * dt; moveBy(a, u, dx / d * st, dy / d * st); u.dirX = dx < 0 ? -1 : 1; return true; }
  const g = oreDig(O, nd, u.miner ? O.cit : O.sol, dt, u); if (g) { if (u.miner) u.carry = (u.carry || 0) + g; else { O.pend += g; O.pop += g; } u.lunge = 0.15; }
  return true; }
// ส่งประชาชนเข้าเกต: list = [{ pid, name }] · เลือด = hpK เท่าของเลือดสูงสุดผู้กล้า · ไม่ตี มอนตีได้ ตายแล้วหินที่ถืออยู่หาย
export function addMiners(a, list, hpK) { const p = a.hero; if (!p || !a.cave || !a.cave.ore) return 0; let n = 0;
  for (const c of list) { const an = n * 1.3, hp = Math.max(30, Math.round(maxHp(a, p) * hpK)); Object.assign(addAlly(a, "miner", c.name, p.x + Math.cos(an) * 1.5, p.y + Math.sin(an) * 1.5, hp, 0, 2.6, Infinity), { miner: 1, pid: c.pid, carry: 0, ro: 1 }); n++; }
  return n; }
const fatC = (a, k) => (a.fat ? BD.fatCost(a.bag, k) : 0);      // a.fat = เปิดระบบความเหนื่อยและร่างกาย (เกมจริงเปิดเสมอ ชุดทดสอบเก่าไม่เปิด)
// ---------- ฮันเตอร์: ประชาชนที่ตามจักรพรรดิเข้าเกต สู้ด้วย AI ลูกน้อง + สกิลประจำสาย ----------
export const gateRef = lvl => ({ hp: Math.round(50 * HARD_HP * (1 + 0.35 * (lvl - 1)) * lvHp(lvl) * 3), dmg: 9 * HARD_DMG * mDmgL(lvl) * 3 });      // มอนธรรมดาของเกตเลเวลนั้น
export function addHunters(a, list) { const p = a.hero; if (!p || !a.cave) return 0; let n = 0;
  for (const c of list) { if (a.allies.some(u => u.hun && u.pid === c.pid)) continue; const L = H_LINES[c.line], ref = gateRef(c.lvl), an = n * 1.6 + 0.8;
    Object.assign(addAlly(a, "hun_" + c.line, c.tag || c.name, p.x + Math.cos(an) * 1.6, p.y + Math.sin(an) * 1.6, Math.round(ref.hp * 3 * L.hp), ref.hp / 6 * L.dmg, 3, Infinity, L.tint), { hun: 1, pid: c.pid, line: c.line, ro: L.ro, hr: c.rank, title: c.tag }); n++; }
  return n; }
export const huntersOut = a => a.allies.filter(u => u.hun && u.hp > 0);
export function huntersHome(a) { let n = 0; for (let i = a.allies.length - 1; i >= 0; i--) if (a.allies[i].hun) { a.allies.splice(i, 1); n++; } return n; }
// สกิลประจำสาย: ใช้เองเมื่อคูลดาวน์ครบและมีเป้า
function hunSkill(a, u, tm, p) {
  const L = H_LINES[u.line], S = L.sk, blow = (m, k) => { a.byAlly = true; a.hitU = u; hit(a, m, u.dmg * k, 0, 0); a.byAlly = false; a.hitU = null; }, near = (x, y, r) => a.monsters.filter(m => m.hp > 0 && !m.pyl && Math.hypot(m.x - x, m.y - y) < r);
  const ev = (type, x, y, size) => { if (a.events.length < 60) a.events.push({ type, x, y, size }); }; let ok = true;
  if (S.id === "cleave") { const L2 = near(u.x, u.y, 2.4); if (!L2.length) ok = false; else { for (const m of L2) blow(m, 2); ev("slash", u.x, u.y, 2.4); } }
  else if (S.id === "taunt") { const L2 = near(u.x, u.y, 6); if (!L2.length) ok = false; else { for (const m of L2) if (!m.pvp) { m.tnU = u; m.tnT = a.now + 4; } u.grdT = a.now + 4; ev("roar", u.x, u.y, 3); } }
  else if (S.id === "blast") { if (Math.hypot(tm.x - u.x, tm.y - u.y) > 10) ok = false; else { let bx = tm, bn = 0; for (const m of near(tm.x, tm.y, 5)) { const k = near(m.x, m.y, 2.6).length; if (k > bn) { bn = k; bx = m; } } const x = bx.x, y = bx.y; for (const m of near(x, y, 2.6)) blow(m, 2.5); ev("blast", x, y, 2.6); } }
  else if (S.id === "mend") { const mh = maxHp(a, p), hurt = p.hp < mh * 0.85 || a.allies.some(o => o.hp > 0 && o.hp < o.max * 0.7 && Math.hypot(o.x - u.x, o.y - u.y) < 7); if (!hurt) ok = false; else { if (Math.hypot(p.x - u.x, p.y - u.y) < 7 && p.hp > 0) { p.hp = Math.min(mh, p.hp + Math.round(mh * 0.08)); ev("heal", p.x, p.y, 1); } for (const o of a.allies) if (o.hp > 0 && !o.decoy && Math.hypot(o.x - u.x, o.y - u.y) < 7) o.hp = Math.min(o.max, o.hp + Math.round(o.max * 0.08)); ev("heal", u.x, u.y, 2); } }
  else if (S.id === "pierce") { const c = near(u.x, u.y, 10), t = c.find(m => m.inst) || c.find(m => m.elite) || tm; if (Math.hypot(t.x - u.x, t.y - u.y) > 10) ok = false; else { blow(t, 3); ev("crit", t.x, t.y - 0.4, 1, Math.atan2(t.y - u.y, t.x - u.x)); } }
  else if (S.id === "stab") { let t = null; for (const m of near(u.x, u.y, 9)) if (!m.inst && (!t || m.hp < t.hp)) t = m; t = t || tm; if (Math.hypot(t.x - u.x, t.y - u.y) > 9) ok = false; else { ev("dash", u.x, u.y); u.x = t.x - (t.dirX || 1) * 0.8; u.y = t.y; blow(t, 3.5); ev("crit", t.x, t.y - 0.4, 1.1); } }
  u.sT = ok ? S.cd : 1;
  if (ok && huntersOut(a).length <= 6) say(a, u.x, u.y - 1.4, S.name, L.tint);
}
export const minersOut = a => a.allies.filter(u => u.miner && u.hp > 0);
// เรียกประชาชนกลับ / ออกจากเกต: หินที่คนเป็นถืออยู่เข้ากอง pend
export function minersHome(a) { let c = 0; for (let i = a.allies.length - 1; i >= 0; i--) { const u = a.allies[i]; if (!u.miner) continue; c += u.carry || 0; a.allies.splice(i, 1); } if (a.cave && a.cave.ore) a.cave.ore.pend += c; return c; }
export function leaveCave(a) { a.seq.length = 0; a.dim = null;
  const c = a.cave; if (!c) return;
  huntersHome(a);
  if (c.ore) { minersHome(a); if (a.onOre) a.onOre(c.inst, c.ore.pend); c.ore.pend = 0; } a.mineOrd = null; a.mining = 0;
  let back = 0; for (const u of a.army) if (u.sum === "shadow" && u.dead) { u.dead = false; u.in = true; back++; }      // เงาที่ล้มในถ้ำกลับเข้าร่างตอนออก
  if (back && a.hero) say(a, a.hero.x, a.hero.y - 2.4, `เงาที่ล้ม ${back} ตน กลับเข้าร่างแล้ว`, "#b9a8ff");
  if (a.hero) { a.hero.x = c.back.x; a.hero.y = c.back.y; a.allies.forEach(u => { u.x = c.back.x; u.y = c.back.y; }); }
  for (const m of a.monsters) if (m.beast) m.beast.wrapped = false;
  a.monsters.length = 0; a.shots.length = 0; a.zones.length = 0; a.hazards.length = 0; a.corpses.length = 0; a.cave = null; a.trial = null;
}
export function leave(a) { if (a.bag) a.bag.dw = 0; if (a.hero && a.wcls) a.hero.cls = a.base; a.wcls = a.base = a.ctx = null; a.seq.length = 0; if (a.cave) leaveCave(a); a.hero = null; a.texts.length = 0; a.allies.length = 0; a.zones.length = 0; a.dim = null; a.hazards.length = 0; for (const m of a.monsters) if (m.beast) m.beast.wrapped = false; a.monsters.length = 0; a.shots.length = 0; }

function walkable(a, x, y, hero) {
  const w = a.cave || a.sim.world, n = w.n;
  if (!(x >= 0 && y >= 0 && x < n && y < n)) return false;
  const t = w.tile[(y | 0) * n + (x | 0)];
  if (hero && a.cave && t <= T.WATER && TRN.trWet(a)) return true;   // ลานทดสอบว่ายน้ำ: ในถ้ำลงน้ำได้เฉพาะบททดสอบ
  if (a.cave) return passable(t);
  if (hero && a.mounted && mountDef(a.bag) && mountDef(a.bag).climb) return true;   // พาหนะปีนเขา
  if (hero && t <= T.WATER) return true;             // ผู้กล้าว่ายน้ำได้ (ช้าลง และสู้ไม่ได้ระหว่างว่าย)
  if (hero && (a.form === "dragon" || (a.buff.bridge > 0 && t <= T.WATER))) return true;   // ร่างมังกรบินได้ทุกที่ สะพานน้ำแข็งเดินบนน้ำได้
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
const say = (a, x, y, text, color, big) => a.texts.push({ x, y, text, color, t: 0, big });      // big: 1 = ตัวเลขความเสียหาย (เด้ง) 2 = คริ (ใหญ่และเด้งแรง)

// ---------- ขุนพลเงา: ศพบอสที่สกัดได้กลายเป็นขุนพลมีชื่อ สูงสุด 3 ตน เลเวลตามราชันย์ มีท่าเฉพาะตัว ----------
export const GEN_MAX = 5, GEN_DOWN = 20;
const evA = (a, type, x, y, size) => { if (a.events.length < 60) a.events.push({ type, x, y, size }); };
const GEN_GUARD = { golem: 1, magmatitan: 1, eldertreant: 1, minotaur: 1, rockbear: 1 }, GEN_MAGE = { orcmage: 1, archmage: 1, iceemp: 1, iceelf: 1, wraith: 1, nagaking: 1 }, GEN_BEAST = { spiderq: 1, wolf: 1, hound: 1, ant: 1, spider: 1, naga: 1, dragon: 1 };
export const GEN_ROLE = {
  knight: { title: "ขุนพลอัศวินเงา", move: "ฟันทลายแนว", cd: 8, desc: "พุ่งฟันทะลุแนวศัตรู 5 ช่อง แรง 300%", ai: "ดวลตัวแข็ง: เลือกหัวหน้าฝูงและบอสก่อน ไม่สนโควตารุม" },
  mage: { title: "ขุนพลจอมเวทเงา", move: "ฝนดาวเงา", cd: 10, desc: "ดาวเงาตกใส่กลุ่มศัตรู รัศมี 2.8 แรง 250%", ai: "ถล่มกลุ่ม: ยืนหลังตีไกล ใช้ท่าลงจุดที่ศัตรูรวมกันมากสุด" },
  beast: { title: "ขุนพลอสูรเงา", move: "คำรามสะท้านวิญญาณ", cd: 12, desc: "ศัตรูรอบตัวรัศมี 3.5 มึน 1.5 วินาที แรง 150%", ai: "คุ้มกันและขัดท่า: ไล่ตัวที่ตีจักรพรรดิ คำรามเมื่อศัตรูง้างท่าหรือรวมกัน 2 ตัวขึ้นไป" },
  guard: { title: "ขุนพลผู้พิทักษ์เงา", move: "ปราการเงา", cd: 9, desc: "ยั่วศัตรูรอบตัวรัศมี 4 ให้หันมาตีตัวเอง 4 วินาที รับดาเมจครึ่งเดียว แรง 120%", ai: "แนวหน้า: ยืนขวางหน้าราชัน ดึงศัตรูมาตีตัวเองแทนพวกที่บอบบาง" },
};
const GEN_NAMES = ["นิลกาฬ", "ราตรีกาล", "อัสดง", "ทมิฬ", "จันทร์ดับ", "เมฆาดำ", "วายุมืด", "อนธการ", "สุริยคราส", "ศิลาดำ", "เงาพิรุณ", "กาฬปักษ์"];
export const genRole = kind => (GEN_GUARD[kind] ? "guard" : GEN_MAGE[kind] ? "mage" : GEN_BEAST[kind] ? "beast" : "knight");
export const gensOf = bag => { const h = H(bag); if (!Array.isArray(h.gens)) h.gens = []; return h.gens; };
function genMake(a, c) {
  const p = a.hero, G = gensOf(a.bag); if (G.length >= GEN_MAX || !PATHS[p.nation] || PATHS[p.nation].id !== "shadow") return false;
  const used = new Set(G.map(g => g.name)), free = GEN_NAMES.filter(n => !used.has(n)), name = free[(c.kind.length * 7 + G.length * 3 + (a.mountN || 0)) % free.length], role = genRole(c.kind);
  const g = { kind: MONSTERS[c.kind] ? c.kind : "skeleton", name, role }; G.push(g);
  say(a, c.x, c.y - 2.4, `${GEN_ROLE[role].title} "${name}" ถือกำเนิด!`, "#ffd86a"); evA(a, "soul", c.x, c.y, 3); evA(a, "dark", c.x, c.y, 3);
  if (a.onGen) a.onGen(g); genSync(a, p); return true;
}
export function genStats(a, g) { const st = shadeStats(a, g.kind, a.hero.lvl, true); return { max: Math.round(st.max * 2), dmg: st.dmg * 1.6, speed: st.speed + 0.4 }; }
function genSync(a, p) {
  if (!PATHS[p.nation] || PATHS[p.nation].id !== "shadow" || a.swim) return;
  const G = gensOf(a.bag); if (!a.genDown) a.genDown = {}; if (a.genIn) return;
  for (let i = 0; i < G.length; i++) {
    const g = G[i], u = a.allies.find(x => x.gen === i);
    if (u) { const st = genStats(a, g); if (u.max !== st.max) { const f = u.hp / u.max; u.max = st.max; u.hp = Math.max(1, Math.round(st.max * f)); } u.dmg = st.dmg; continue; }
    if (a.genLive && a.genLive[i]) { a.genLive[i] = 0; a.genDown[i] = a.now + GEN_DOWN; say(a, p.x, p.y - 2.2, `ขุนพล${g.name}ล้ม · ฟื้นใน ${GEN_DOWN} วินาที`, "#a89ad8"); }
    if (a.genDown[i] > a.now) continue;
    const st = genStats(a, g), an = i * 2.1, x = walkable(a, p.x + Math.cos(an) * 1.6, p.y + Math.sin(an) * 1.6) ? p.x + Math.cos(an) * 1.6 : p.x, y = x === p.x ? p.y : p.y + Math.sin(an) * 1.6;
    const al = addAlly(a, g.kind, `ขุนพล${g.name}`, x, y, st.max, st.dmg, st.speed, 1e9, "shadow"); al.gen = i; al.mvT = 2; if (a.genHp && a.genHp[i] > 0) { al.hp = Math.max(1, Math.round(st.max * Math.min(1, a.genHp[i]))); a.genHp[i] = 0; } (a.genLive ||= {})[i] = 1; evA(a, "soul", x, y, 1.5);
  }
}
export function genRelease(a, i) { const G = gensOf(a.bag); if (!G[i]) return false; G.splice(i, 1); for (let j = a.allies.length - 1; j >= 0; j--) { const u = a.allies[j]; if (u.gen === i) a.allies.splice(j, 1); else if (u.gen > i) u.gen--; } a.genLive = {}; a.genDown = {}; for (const u of a.allies) if (u.gen !== undefined) a.genLive[u.gen] = 1; return true; }
// ท่าเฉพาะของขุนพล (คืน true = ใช้ท่าแล้ว เฟรมนี้ไม่ต้องเดิน/ตีปกติ)
function genMove(a, u, tm) {
  const g = u.tgen ? { role: u.tgen } : gensOf(a.bag)[u.gen]; if (!g) return false; const R = GEN_ROLE[g.role] || GEN_ROLE.knight, d = Math.hypot(tm.x - u.x, tm.y - u.y), NT = a.buff.gnight > 0;   // NT = ราตรีแห่งขุนพล: ท่าอัปเกรด
  const blow = (m, k) => { a.byAlly = true; a.hitU = u; hit(a, m, u.dmg * k, 0, 0); a.byAlly = false; a.hitU = null; };
  const BR = NT ? 6 : 3.5, live = m => m.hp > 0 && !m.pyl;
  if (g.role === "beast" && d <= BR) {             // นิสัยอสูร: คำรามเมื่อขัดท่าได้ (ศัตรูกำลังง้าง) หรือศัตรูรวมกัน 2 ตัวขึ้นไป · มีศัตรูตัวเดียวในสนามก็ใช้เลย
    let n = 0, all = 0, cut = false; for (const m of a.monsters) { if (!live(m)) continue; const q = Math.hypot(m.x - u.x, m.y - u.y); if (q < BR) { n++; if (m.wind > 0.1 || m.hold > 0) cut = true; } if (q < 9) all++; }
    if (n < 2 && !cut && all > 1) return false; if (cut) say(a, u.x, u.y - 2.6, "ขัดท่า!", "#ffe08a"); }
  if (g.role === "mage" && d <= 9) {                // นิสัยจอมเวท: ลงท่าที่จุดศัตรูรวมกันมากสุดในระยะ
    let cn = 0; for (const o of a.monsters) { if (!live(o) || Math.hypot(o.x - u.x, o.y - u.y) > 9) continue; let k = 0; for (const q of a.monsters) if (q.hp > 0 && Math.abs(q.x - o.x) + Math.abs(q.y - o.y) < 3.2) k++; if (k > cn) { cn = k; tm = o; } } }
  if (g.role === "guard") { const G = BK.SHADOW.guard, r = NT ? G.nr : G.r; if (d > r) return false;      // ผู้พิทักษ์: ยั่วศัตรูรอบตัวมาตีตัวเอง · ราตรี: วงกว้างขึ้น และกางกำแพงเงาให้ราชัน
    for (const m of a.monsters) if (live(m) && Math.hypot(m.x - u.x, m.y - u.y) < r) { blow(m, G.k); if (!m.pvp) { m.tnU = u; m.tnT = a.now + G.t; } }
    u.grdT = a.now + G.t; if (NT) { a.gwallT = a.now + G.t; a.gwallU = u; } evA(a, "roar", u.x, u.y, r * 0.8); evA(a, "dark", u.x, u.y, r * 0.6); }
  else if (g.role === "mage") { if (d > 9) return false;
    const star = (x, y) => { for (const m of a.monsters) if (live(m) && Math.hypot(m.x - x, m.y - y) < 2.8) blow(m, 2.5); evA(a, "dark", x, y, 2.8); evA(a, "blast", x, y, 2.4); };
    star(tm.x, tm.y); if (NT) { const cx = tm.x, cy = tm.y; for (let k = 0; k < 4; k++) { const an = a.rand() * 6.283, q = 1.5 + a.rand() * 2.5, x = cx + Math.cos(an) * q, y = cy + Math.sin(an) * q; a.seq.push({ t: 0.18 * (k + 1), cx: null, f: () => { if (a.allies.includes(u)) star(x, y); } }); } } }   // ราตรี: ดาวเงาตกเป็นฝน
  else if (g.role === "beast") { if (d > BR) return false; const st = NT ? 2.5 : 1.5;
    for (const m of a.monsters) if (live(m) && Math.hypot(m.x - u.x, m.y - u.y) < BR) { blow(m, 1.5); if (!m.pvp) { m.cc = Math.max(m.cc || 0, st * (BOSSY[m.kind] || m.beast || m.inst ? 0.4 : 1)); m.wind = 0; } } evA(a, "roar", u.x, u.y, BR * 0.85); }
  else { if (d > 6) return false; const a0 = Math.atan2(tm.y - u.y, tm.x - u.x), L = Math.min(5, d + 1.5), sx = u.x, sy = u.y, got = new Set();     // อัศวิน: ฟันทะลุแนว · ราตรี: 3 แนวเป็นพัด
    for (const da of NT ? [-0.35, 0, 0.35] : [0]) { const ux = Math.cos(a0 + da), uy = Math.sin(a0 + da);
      for (const m of a.monsters) { if (!live(m) || got.has(m)) continue; const rx = m.x - sx, ry = m.y - sy, t = rx * ux + ry * uy; if (t < -0.3 || t > L + 0.3) continue; if (Math.abs(rx * uy - ry * ux) < 1.1) { got.add(m); blow(m, 3); } }
      if (da) a.events.push({ type: "slash", x: sx + ux * L * 0.6, y: sy + uy * L * 0.6 - 0.4, ang: a0 + da, size: 2 }); }
    moveBy(a, u, Math.cos(a0) * L, Math.sin(a0) * L); evA(a, "dark", sx, sy, 1.2); a.events.push({ type: "slash", x: u.x, y: u.y - 0.4, ang: a0, size: 2.2 }); }
  u.mvT = R.cd; u.lunge = 0.3; say(a, u.x, u.y - 2.2, R.move, "#ffd86a"); return true;
}
// ก้าวเงากลับเมือง: ต้องมีประชาชนเงาอยู่ในเมือง และไม่อยู่ในถ้ำ (คืน true = ไปแล้ว · ข้อความ = ไปไม่ได้ · null = ไม่เข้าเงื่อนไข ใช้ก้าวไปหาทหารแทน)
function shadeHome(a) {
  const p = a.hero, N = a.sim.nations[p.nation]; if (a.cave || !N) return null;
  if (Math.hypot(p.x - N.cx, p.y - N.cy) < 15) return null;
  const q = a.sim.people.find(o => o.alive && o.nation === p.nation && o.shade && !o.controlled && Math.hypot(o.x - N.cx, o.y - N.cy) < 20);
  if (!q) return "ไม่มีประชาชนเงาในเมืองให้ก้าวผ่าน";
  evA(a, "dark", p.x, p.y, 2); p.x = q.x; p.y = q.y + 0.6; if (!walkable(a, p.x, p.y)) { p.x = N.cx + 0.5; p.y = N.cy + 2.5; }
  for (const u of a.allies) { u.x = p.x + (a.rand() - 0.5) * 2; u.y = p.y + (a.rand() - 0.5) * 2; }
  evA(a, "dark", p.x, p.y, 2.5); say(a, p.x, p.y - 2.2, "ก้าวผ่านเงากลับเมือง", "#c9b2ff"); if (a.onWarp) a.onWarp(); return true;
}
// ทหารเงาในเมืองของประเทศศัตรู: ผู้กล้าบุกเข้าเขตแดน เงาที่อยู่ใกล้ออกมาไล่ตี (ตายที่นี่ = ตายในโลกจริงผ่าน onGuard)
export const GUARD_R = 12, GUARD_MAX = 12;
// เรดปาร์ตี้ 3–7 คน: บอสผนึกจนคนครบ · ผลึก 3 ก้อนเป็นโล่ (ซิงก์ผ่าน ck 390–392) · แท็งก์ (โล่ตั้งรับ) ดึงบอสไปหา · คลื่นมรณะทุก 13 วินาทีต้องหลบ
export const RAID_MIN = 3, RAID_SHIELD = 0.2, RAID_AOE = 13;
export const isRaid = a => !!(a.cave && a.cave.inst && a.cave.inst.tag === "raid");
function raidSetup(a) {
  const B = a.monsters.find(m => m.inst); if (!B) return;
  for (let k = 0; k < 3; k++) { const an = k * 2.094 - 1.57, hp = Math.round(B.max * 0.05); a.monsters.push({ id: a.nextId++, kind: "pylon", lvl: B.lvl, x: B.x + Math.cos(an) * 7, y: B.y + Math.sin(an) * 5 + 1, hp, max: hp, dmg: 0, cd: 0, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, still: 1, rc: k, ck: 390 + k, title: "ผลึกโล่" }); }
  a.raidAoe = RAID_AOE; a.raidTank = null; a.raidSeal = false;
}
// บอสเรดในเครื่องเรา: ถ้ามีเพื่อนเป็นแท็งก์อยู่ บอสเดินไปหาแท็งก์ (เราโดนเฉพาะตอนยืนใกล้) · ปล่อยวงคลื่นมรณะเป็นระยะ
function raidBoss(a, m, p, dt) {
  if (!m.rage && m.hp < m.max * RAGE_AT) { m.rage = true; m.dmg *= RAGE_DMG; say(a, m.x, m.y - 3, `${MONSTERS[m.kind].name}คลั่ง! คลื่นมรณะถี่ขึ้น`, "#ff4a3a", 2); a.events.push({ type: "blast", x: m.x, y: m.y, size: 3 }); }      // เรด: คลั่งที่ครึ่งเลือดเหมือนบอสอื่น
  a.raidAoe -= dt * (m.rage ? 1.5 : 1);
  if (a.raidAoe <= 0 && !a.raidSeal) { a.raidAoe = RAID_AOE; a.hazards.push({ x: m.x, y: m.y, r: 8, t: 2.2, max: 2.2, dmg: m.dmg * 3, m, col: TELE.dmg }); say(a, m.x, m.y - 3, "คลื่นมรณะ! ถอยออกจากวง", "#ff5a5a"); }
  const T = a.raidTank; if (!T) return false;
  const dx = T.x - m.x, dy = T.y - m.y, d = Math.hypot(dx, dy) || 1, sp = (MONSTERS[m.kind].speed || 2) * 0.9;
  if (d > 1.6) { m.x += dx / d * sp * dt; m.y += dy / d * sp * dt; m.dirX = dx < 0 ? -1 : 1; }
  m.cd -= dt; m.flash -= dt;
  if (m.cd <= 0 && Math.hypot(p.x - m.x, p.y - m.y) < 2.6) { m.cd = m.rage ? 0.9 : 1.3; hurtHero(a, m); }        // ยืนใกล้บอสโดนฟาดกวาด
  return true;
}
// อีเวนต์บอสโลก: จักรพรรดิอสูรโลหิต · ทุกท่าใหญ่มีวงเตือนสีแดงก่อนลง · เลือดต่ำกว่า 30% คลั่ง ท่าถี่ขึ้นและเรียกองครักษ์มากขึ้น
export const isEvent = a => !!(a.cave && a.cave.inst && a.cave.inst.tag === "event");
function empBoss(a, m, p, dt) {
  const E = m.emp || (m.emp = { cl: 3, rain: 7, nova: 13, call: 18, rage: false }), rage = m.hp < m.max * RAGE_AT, k = rage ? 0.6 : 1;
  if (rage && !E.rage) { E.rage = m.rage = true; say(a, m.x, m.y - 3.6, "จักรพรรดิคลั่ง! ท่าถี่ขึ้น", "#ff3030"); a.events.push({ type: "bform", x: m.x, y: m.y, size: 4 }); }
  E.cl -= dt; E.rain -= dt; E.nova -= dt; E.call -= dt;
  const dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
  if (E.cl <= 0 && d < 13) {                       // ดาบโลหิตผ่าปฐพี: คลื่นดาบพุ่งเป็นแนวตรงหาผู้กล้า 6 วง
    E.cl = 6 * k;
    for (let i = 1; i <= 6; i++) { const t = 1.0 + i * 0.09; a.hazards.push({ x: m.x + ux * i * 1.8, y: m.y + uy * i * 1.8, r: 1.7, t, max: t, dmg: m.dmg * 3.2, m, col: TELE.dmg, fx: "bquake" }); }
    say(a, m.x, m.y - 3.2, "ดาบโลหิตผ่าปฐพี!", "#ff5a5a");
  }
  if (E.rain <= 0) {                               // ฝนดาวโลหิต: 8 ลูกตกรอบตัวผู้กล้า ลูกแรกตกตรงตัว
    E.rain = 10 * k;
    for (let i = 0; i < 8; i++) { const an = a.rand() * 6.283, r = i ? 1.5 + a.rand() * 4.5 : 0, t = 1.5 + i * 0.12; a.hazards.push({ x: p.x + Math.cos(an) * r, y: p.y + Math.sin(an) * r, r: 2.2, t, max: t, dmg: m.dmg * 2.6, m, col: TELE.dmg, fx: "brain" }); }
    say(a, m.x, m.y - 3.2, "ฝนดาวโลหิต!", "#ff5a5a");
  }
  if (E.nova <= 0) {                               // บัลลังก์นรก: วงใหญ่รอบตัวบอส ต้องวิ่งออกให้พ้น ไม่งั้นโดนหนักมาก
    E.nova = 16 * k;
    a.hazards.push({ x: m.x, y: m.y, r: 9, t: 2.6, max: 2.6, dmg: m.dmg * 6, m, col: TELE.dmg, fx: "bboom" });
    say(a, m.x, m.y - 3.6, "บัลลังก์นรก! วิ่งออกจากวงด่วน", "#ff3030");
  }
  if (E.call <= 0) {                               // องครักษ์โลหิต
    E.call = 22 * k;
    for (let i = 0; i < (rage ? 4 : 2); i++) addMinion(a, m, "demon", m.x + (i - 1.5) * 2.2, m.y + 2.2, true);
    say(a, m.x, m.y - 3.8, "องครักษ์โลหิต จงมา!", "#ff8a8a");
  }
}
// เกตพิเศษ จักรพรรดิมด: เร็วที่สุดและแรงที่สุดในเกม · วงเตือนสั้นกว่าบอสอื่น (0.4–0.9 วิ) ต้องขยับตลอด · เลือดต่ำกว่า 35% กางปีก ท่าถี่ขึ้นและโฉบสังหารต่อเนื่อง
function antBoss(a, m, p, dt) {
  const E = m.ant || (m.ant = { vit: 4, back: 7, storm: 10, acid: 12, call: 15, dive: 6, busy: 2, rage: false, q: [] }), rage = m.hp < m.max * RAGE_AT, k = rage ? 0.6 : 1, I = a.cave && a.cave.isle;
  const on = (x, y) => { if (!I) return { x, y }; const dx = x - I.x, dy = y - I.y, d = Math.hypot(dx, dy), R = I.r - 1.5; return d > R ? { x: I.x + dx / d * R, y: I.y + dy / d * R } : { x, y }; };
  const haz = (x, y, r, t, kd, fx) => a.hazards.push({ x, y, r, t, max: t, dmg: m.dmg * kd, m, col: TELE.dmg, fx });
  const ev = (type, x, y, size) => { if (a.events.length < 70) a.events.push({ type, x, y, size }); };
  const blink = (x, y) => { const q = on(x, y); ev("dark", m.x, m.y, 2.2); m.x = q.x; m.y = q.y; m.kx = m.ky = 0; ev("dark", m.x, m.y, 2.2); if (a.hero) m.dirX = a.hero.x < m.x ? -1 : 1; };
  const later = (t, f) => E.q.push({ t, f });
  for (let i = E.q.length - 1; i >= 0; i--) if ((E.q[i].t -= dt) <= 0) { const f = E.q[i].f; E.q.splice(i, 1); if (a.hero && m.hp > 0) f(a.hero); }
  if (rage && !E.rage) { E.rage = m.rage = true; say(a, m.x, m.y - 4, "จักรพรรดิมดกางปีก! เร็วขึ้นอีก", "#58dcff", 2); ev("bform", m.x, m.y, 4); }
  E.vit -= dt; E.back -= dt; E.storm -= dt; E.acid -= dt; E.call -= dt; E.dive -= dt; E.busy -= dt;
  if (E.busy > 0 || m.frozen > 0) return;
  const dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy) || 1;
  if (rage && E.dive <= 0) {                       // โฉบสังหารต่อเนื่อง (ช่วงคลั่ง): วาร์ปรอบตัวผู้กล้า 4 ครั้ง ฟันทุกครั้ง
    E.dive = 13; E.busy = 3.2; say(a, m.x, m.y - 3.6, "โฉบสังหาร!", "#ff5a5a");
    for (let j = 0; j < 4; j++) later(j * 0.7, h => { const an = a.rand() * 6.283; blink(h.x + Math.cos(an) * 3, h.y + Math.sin(an) * 3); haz(h.x, h.y, 2.4, 0.5, 6, "bquake"); });
  } else if (E.vit <= 0 && d < 16) {               // จุดตาย: เล็ง 0.45 วิ แล้วพุ่งทะลุเป็นเส้นตรง แรงที่สุดในเกม
    E.vit = 7 * k; E.busy = 1.5; say(a, m.x, m.y - 3.6, "เล็งจุดตาย! เบี่ยงออกข้าง", "#ff3030", 2); ev("dark", p.x, p.y, 1.6);
    later(0.45, h => { const ax = h.x - m.x, ay = h.y - m.y, L = Math.hypot(ax, ay) || 1, ux = ax / L, uy = ay / L, far = L + 3;
      for (let s = 1.2; s <= far; s += 1.6) haz(m.x + ux * s, m.y + uy * s, 1.5, 0.5, 9, "bquake");
      const ex = m.x + ux * far, ey = m.y + uy * far; later(0.5, () => blink(ex, ey)); });
  } else if (E.back <= 0 && d < 18) {              // โจมตีจากข้างหลัง: วาร์ปไปอยู่หลังผู้กล้า แล้วฟันทันที
    E.back = 9 * k; E.busy = 1.2; const fx = (a.face && a.face.x) || 1, fy = (a.face && a.face.y) || 0;
    blink(p.x - fx * 2.4, p.y - fy * 2.4); haz(p.x, p.y, 2.6, 0.65, 7, "bquake"); say(a, p.x, p.y - 2.6, "อยู่ข้างหลัง! หลบ", "#ff5a5a");
  } else if (E.storm <= 0 && d < 9) {              // พายุใบเคียว: วงในแล้ววงนอกสลับช่อง
    E.storm = 11 * k; E.busy = 1.6; say(a, m.x, m.y - 3.6, "พายุใบเคียว!", "#ff5a5a"); haz(m.x, m.y, 2.4, 0.8, 5, "bquake");
    for (let j = 0; j < 8; j++) { const an = j * 0.785; haz(m.x + Math.cos(an) * 3.6, m.y + Math.sin(an) * 3.6, 1.8, 0.8, 5, "bquake"); haz(m.x + Math.cos(an + 0.39) * 7, m.y + Math.sin(an + 0.39) * 7, 2, 1.25, 5, "bquake"); }
  } else if (E.acid <= 0) {                        // ฝนกรด: 6 จุดรอบผู้กล้า จุดแรกตรงตัว
    E.acid = 10 * k; E.busy = 1; say(a, m.x, m.y - 3.6, "ฝนกรด!", "#ff5a5a");
    for (let j = 0; j < 6; j++) { const an = a.rand() * 6.283, r = j ? 1.6 + a.rand() * 4 : 0, q = on(p.x + Math.cos(an) * r, p.y + Math.sin(an) * r); haz(q.x, q.y, 2.2, 0.9 + j * 0.1, 4, "brain"); }
  } else if (E.call <= 0) {                        // เรียกมดองครักษ์ (พร้อมกันไม่เกิน 10 ตัว)
    E.call = 20 * k; E.busy = 0.8; let live = 0; for (const o of a.monsters) if (o.kind === "antguard" && o.hp > 0) live++;
    if (live < 10) { for (let j = 0; j < (rage ? 5 : 3); j++) { const q = on(m.x + Math.cos(j * 1.26) * 3, m.y + Math.sin(j * 1.26) * 3); addMinion(a, m, "antguard", q.x, q.y, j === 0); } say(a, m.x, m.y - 3.8, "มดองครักษ์ จงออกมา!", "#8ae0ff"); }
  }
}
// สงครามเมือง (ฝั่งผู้กล้า): หอรบ 2 หอเป็นเป้าอยู่กับที่ ยิงผู้บุก · ยืนในวงธงแล้วรายงานแต้มยึดทุก 2 วินาที (กองทัพในวงช่วยดัน)
export const CW_TOWER_DMG = lvl => 30 + 7 * lvl;
function warTick(a, p) {
  if (a.cwAcc) { for (const k in a.cwAcc) if (a.cwAcc[k] > 0 && a.onCw) a.onCw({ type: "cwHit", id: Math.floor(k / 2), i: k % 2, dmg: Math.round(a.cwAcc[k]) }); a.cwAcc = null; }   // ความเสียหายต่อหอรบ ส่งเป็นชุดทุกครึ่งวินาที
  const w = cwOpen(a.sim, p.nation); if (!w || w.state !== "on") return;
  if (w.a === p.nation) cwTowers(a.sim.nations[w.d]).forEach((T, i) => {
    if (w.tw[i] <= 0 || a.monsters.some(m => m.cwT === i && m.cwW === w.id) || Math.hypot(T.x - p.x, T.y - p.y) > 26) return;
    a.monsters.push({ id: 410000 + w.id * 2 + i, kind: "pylon", lvl: p.lvl, x: T.x, y: T.y, hp: w.tw[i], max: w.twMax, rep: w.tw[i], dmg: CW_TOWER_DMG(p.lvl), cd: 1, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, still: 1, cwT: i, cwW: w.id, title: "หอรบ" });
  });
  if (Math.hypot(p.x - w.x, p.y - w.y) <= CW_R && a.now >= (a.cwAt || 0)) {
    a.cwAt = a.now + 2; const arm = a.allies.filter(u => u.hp > 0 && Math.hypot(u.x - w.x, u.y - w.y) <= CW_R).length;
    if (a.onCw) a.onCw({ type: "cwPush", id: w.id, n: 1 + Math.min(5, Math.floor(arm / 2)) });
  }
}
function guards(a, p) {
  const S = a.sim, shades = new Map(), w = cwOpen(S, p.nation), war = w && w.state === "on" && w.a === p.nation && Math.hypot(p.x - w.x, p.y - w.y) < 30 ? w : null;
  for (const q of S.people) if (q.alive && (q.shade || (war && q.cls && q.nation === war.d && !q.child))) shades.set(q.id, q);   // สงครามเมือง: ทหารฝ่ายรับออกมาสู้ด้วย
  const ok = q => q && q.alive && !q.controlled && q.nation !== p.nation && !allied(S, p.nation, q.nation) && S.nations[q.nation];
  let n = 0; const have = new Set();
  for (let i = a.monsters.length - 1; i >= 0; i--) { const m = a.monsters[i]; if (!m.gd) continue; const q = shades.get(m.gd);
    if (m.hp > 0 && (!ok(q) || (!inTerritory(S, S.nations[q.nation], p.x, p.y) && Math.hypot(m.x - p.x, m.y - p.y) > GUARD_R + 6))) { a.monsters.splice(i, 1); continue; }   // ตายไปแล้ว ทำสนธิสัญญา หรือผู้กล้าออกนอกเขตไปไกล: เงากลับเมือง
    have.add(m.gd); n++; }
  for (const q of shades.values()) {
    if (n >= GUARD_MAX) break;
    if (have.has(q.id) || (a.gdOff && a.gdOff[q.id] > a.now) || Math.hypot(q.x - p.x, q.y - p.y) > GUARD_R || !ok(q) || !inTerritory(S, S.nations[q.nation], p.x, p.y)) continue;
    const kind = q.shade ? (MONSTERS[q.shade] ? q.shade : "skeleton") : "troop" + q.nation, def = MONSTERS[kind], L = Math.max(1, q.lvl || 1), bk = BOSSY[kind] ? 0.4 : 1, el = q.elite ? 1 : 0;
    const hp = Math.round(def.hp * HARD_HP * (1 + 0.4 * (L - 1)) * lvHp(L) * (el ? 2.4 : 1) * bk);
    a.monsters.push({ id: 300000 + q.id, kind, lvl: L, x: q.x, y: q.y, hp, max: hp, elite: !!el, dmg: def.dmg * HARD_DMG * mDmgL(L) * (el ? 1.5 : 1) * (BOSSY[kind] ? 0.6 : 1), cd: 0, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, gd: q.id, tint: q.shade ? "shadow" : undefined, title: q.name });
    have.add(q.id); n++;
    if (!(a.gdSay > a.now)) { a.gdSay = a.now + 8; say(a, q.x, q.y - 2, q.shade ? "ทหารเงาออกมาไล่ผู้บุกรุก!" : "ทหารรักษาเมืองออกมาสู้!", q.shade ? "#c79bff" : "#ff9a7a"); }
  }
}
function spawn(a) {
  if (a.cave) return;                               // ในถ้ำมีสัตว์ประหลาดประจำห้องอยู่แล้ว ไม่เกิดเพิ่ม
  const h = a.hero, ang = a.rand() * 6.283, d = 12 + a.rand() * 9, x = h.x + Math.cos(ang) * d, y = h.y + Math.sin(ang) * d;
  if (!walkable(a, x, y)) return;
  const cd = capitalDist(a, x, y);
  if (cd < WILD) return;
  const kinds = HABITAT[a.sim.world.tile[(y | 0) * a.sim.world.n + (x | 0)]];
  if (!kinds) return;
  let kind = a.wk && a.wk.spawn && a.rand() < 0.45 ? a.wk.spawn[Math.floor(a.rand() * a.wk.spawn.length)] : kinds[Math.floor(a.rand() * kinds.length)]; const ring0 = Math.floor((cd - WILD) / 22); if (kind === "golem" && ring0 < 2) kind = "wolf";      // วงในสุดรอบเมืองไม่มีโกเลม ให้ผู้กล้าเลเวลต้นในแดนหนาวพอล่าได้
  const def = MONSTERS[kind], ring = Math.floor((cd - WILD) / 22), lvl0 = 1 + ring + Math.floor((threat(a.sim) - 1) * Math.min(1, 0.25 + ring * 0.25) / 2),   // ยิ่งไกลเมืองและยิ่งนานยิ่งโหด
    lvl = h.lvl >= 20 && ring >= 1 ? Math.max(lvl0, Math.round(h.lvl * WILD_UP[Math.min(3, ring)])) : lvl0;      // ผู้กล้าเลเวล 20 ขึ้นไป: มอนนอกเมืองไล่ตามเลเวลเรา (วงนอกสุดเท่าเรา) ไม่งั้นทั้งแผนที่อ่อนเกิน ฟาร์มไม่ขึ้น
  const cz = cursed(a.sim, x | 0, y | 0);
  const elite = a.rand() < (cz ? 0.35 : 0.18) * (lvl <= 1 ? 0.3 : lvl === 2 ? 0.6 : 1) * (ring0 >= 2 && weatherOf(a.sim) !== "clear" ? 1.6 : 1);                    // จ่าฝูง: ถึกและแรงกว่า ให้ของมากกว่า
  const ease = lvl <= 1 ? 0.45 : lvl === 2 ? 0.65 : lvl === 3 ? 0.85 : 1;      // มอนเลเวล 1 ถึง 2 หน้าเมืองเบากว่า ให้ผู้กล้าเลเวลต้นพอล่าได้
  const lv2 = lvl + (cz ? 3 : 0), hp = Math.round(def.hp * HARD_HP * ease * (1 + 0.4 * (lv2 - 1)) * lvHp(lv2) * (elite ? 2.4 : 1));
  a.monsters.push({ id: a.nextId++, kind, lvl, x, y, hp, max: hp, elite, dmg: def.dmg * HARD_DMG * ease * mDmgL(lvl) * (elite ? 1.5 : 1), cd: 0, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0 });
}

// มอนล่องหน (MONSTERS[kind].cloak): มองไม่เห็นจนกว่าจะถูกเผยตัว (อยู่ในวงพลัง/อาณาเขต หรือโดนคำราม) · ตีโดนได้เมื่อเผยตัวแล้ว หรือประสาทสัมผัสเกิน CLOAK_PER
export const cloaked = (a, m) => !!(MONSTERS[m.kind] && MONSTERS[m.kind].cloak) && m.hp > 0 && !(m.revT > a.now);
export const senses = a => (((H(a.bag).st || {}).per) || 0) > CLOAK_PER;
function reveal(a, x, y, r, t) { let n = 0; for (const m of a.monsters) if (m.hp > 0 && MONSTERS[m.kind] && MONSTERS[m.kind].cloak && Math.hypot(m.x - x, m.y - y) < r) { if (!(m.revT > a.now)) { n++; if (a.events.length < 60) a.events.push({ type: "dark", x: m.x, y: m.y, size: 0.9 }); say(a, m.x, m.y - 1.8, "เผยตัว!", "#8ff0ff"); } m.revT = Math.max(m.revT || 0, a.now + (t || CLOAK_SHOW)); } return n; }
// ปรับสมดุลรายเผ่า: ตัวคูณดาเมจของผู้กล้าเอง (ไม่รวมลูกน้อง) ตามเลเวล [เลเวล, ตัวคูณ] · NAT_AOE = เป้าที่ 3 ขึ้นไปในจังหวะเดียวกัน (0.3 วิ)
// เอลฟ์น้ำแข็ง (4): ต้นเกมแรงเกิน 60% และตีหมู่แรงเกิน 25–30% ทุกช่วง · ชาวแมลง (3): เป้าเดียวช่วงเลเวล 20 แรงเกิน 30% · เผ่ามังกร (6): ไม่มีลูกน้องอัญเชิญ สู้เผ่าสายอัญเชิญไม่ได้ จึงบวกดาเมจตัวเอง
export const NAT_K = { 4: [[7, 0.6], [22, 0.8], [39, 0.95], [64, 1]], 3: [[12, 1], [22, 0.78], [34, 1]], 6: [[64, 1.25], [94, 1.15], [130, 1.1]] }, NAT_AOE = { 4: [[22, 1], [39, 0.8]] };
export const NAT_HERO = { 2: 1.2, 3: 1.2, 4: 1.2, 5: 1.2, 6: 1.2 }, NAT_ALLY = { 0: 0.85, 1: 0.75 };      // วัดรวมลูกน้องแล้วเงาแรงกว่าเฉลี่ย 2 เท่า ผู้ปลุกวิญญาณ 1.2–1.8 เท่า
const curveK = (T, L) => { if (!T) return 1; if (L <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (L <= T[i][0]) return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * (L - T[i - 1][0]) / (T[i][0] - T[i - 1][0]); return T[T.length - 1][1]; };
export function hit(a, m, dmg, kx, ky) {
  const p = a.hero;
  if (p) dmg *= a.byAlly ? NAT_ALLY[p.nation] || 1 : NAT_HERO[p.nation] || 1;      // สมดุลรวมลูกน้อง: สายอัญเชิญลูกน้องเบาลง เผ่าที่สู้ด้วยตัวเองแรงขึ้น
  if (p && !a.byAlly && (NAT_K[p.nation] || NAT_AOE[p.nation])) {
    dmg *= curveK(NAT_K[p.nation], p.lvl);
    if (NAT_AOE[p.nation]) { if (!(a.aoeT > a.now)) { a.aoeT = a.now + 0.3; a.aoeIds = []; } if (!a.aoeIds.includes(m.id)) a.aoeIds.push(m.id); if (a.aoeIds.indexOf(m.id) >= 2) dmg *= curveK(NAT_AOE[p.nation], p.lvl); }
  }
  if (cloaked(a, m) && !senses(a)) { if (!(a.missSay > a.now)) { a.missSay = a.now + 0.8; say(a, m.x, m.y - 1.4, "ฟันโดนแต่อากาศ", "#9aa8b8"); } return; }
  dmg = Math.max(1, Math.round(dmg * (0.9 + a.rand() * 0.2) * (p && !m.pvp ? raceK(p.nation, p.lvl) : 1)));
  if (a.iceF > a.now && !a.byAlly && p) { dmg = Math.round(dmg * BERG.atk); if (!a.proc && !a.zt) dmg += Math.round(maxHp(a, p) * BERG.hp); }      // ยืนบนพื้นน้ำแข็งของตัวเอง
  if (m.tomb > a.now && !a.byAlly && !a.tombHit) { dmg = Math.round(dmg * TOMB.hitK); if (!(m.tombCutT > a.now)) { m.tombCutT = a.now + TOMB.cutGap; m.tomb = Math.max(a.now + 0.05, m.tomb - TOMB.cut); if (m.pvp) m.pvpCut = (m.pvpCut || 0) + 1; } }      // ตีตัวที่อยู่ในโลงน้ำแข็ง: แรงขึ้นแต่โลงหลุดเร็วขึ้น
  if (a.dim && !a.byAlly && !a.zt && a.dim.ids.includes(m.id)) dmg = Math.round(dmg * (1 + DIM.hero));      // ตีศัตรูที่ติดในมิติน้ำแข็ง
  if (a.rbPow && a.rbPow.t > a.now && !a.byAlly) dmg = Math.round(dmg * a.rbPow.k); else if (a.byAlly && a.rbAlly > a.now) dmg = Math.round(dmg * 1.2);      // หินรูนบอส: สัตย์โลหิต/บัลลังก์โลหิต · คำรามบรรพกาล
  const hm = M(a, p); let crit = a.rand() < (a.buff.hunt > 0 ? 0.5 : 0.1) + hm.crit; if (crit) dmg = Math.round(dmg * hm.critMul);
  const me0 = !a.byAlly && !a.proc && !m.pvp;
  if (!crit && me0 && m.wind > 0 && MS(a, "per", 0)) { crit = true; dmg = Math.round(dmg * hm.critMul); }          // ตาเห็นจุดอ่อน: ตีตอนศัตรูง้าง
  if (!m.pvp) { if (m.vulnT > a.now) dmg = Math.round(dmg * 1.08); if (crit && me0 && MS(a, "per", 2)) m.vulnT = a.now + 3; }   // นัยน์ตานักล่า
  if (me0 && MS(a, "str", 1)) dmg = Math.round(dmg * (m.kind === "pylon" || m.pyl ? 1.3 : m.elite || m.inst || m.beast || BOSSY[m.kind] ? 1.1 : 1));   // แรงกดทับ
  if (me0 && a.dodgeB > a.now) { a.dodgeB = 0; dmg = Math.round(dmg * 1.3); say(a, m.x, m.y - 2.4, "สวนกลับ!", "#7fe8d8"); }      // โลกเชื่องช้า: ตีหลังหลบฉิวเฉียด
  const sp = hm.sp || {};
  const stl0 = a.buff.stealth > 0 || a.buff.vanish > 0, LG = me0 && !a.form ? legFx(a.bag) : null;   // อาวุธตำนานที่ถืออยู่
  const cx = a.proc ? null : a.ctx;                  // สกิลที่กำลังตี: ใส่สถานะ · สกิลอาวุธใส่ตัวที่ติดสถานะจากท่าอื่น = คอมโบ
  if (LG && !m.pvp) {                                 // อาวุธตำนาน: ตัวคูณดาเมจ
    let k = 1; const mh = maxHp(a, p);
    if (LG.lowHp && p.hp < mh * 0.3) k *= 1 + LG.lowHp;
    if (LG.crowd) { let n = 0; for (const o of a.monsters) if (o.hp > 0 && !o.pvp && !o.pyl && Math.hypot(o.x - p.x, o.y - p.y) < 3) n++; k *= 1 + Math.min(0.4, n * LG.crowd); }
    if (LG.far) k *= 1 + Math.min(LG.far, Math.max(0, Math.hypot(m.x - p.x, m.y - p.y) - 2) / 8 * LG.far);
    if (LG.magic && cx && !cx.ally) k *= 1 + LG.magic;
    if (LG.halfCrit && !crit && m.hp < m.max * 0.5 && a.rand() < LG.halfCrit) { crit = true; k *= hm.critMul; }
    dmg = Math.max(1, Math.round(dmg * k));
  }
  if (cx && cx.mul) dmg = Math.max(1, Math.round(dmg * cx.mul));   // แขนงอัดแน่น · เสียงก้อง (แรงลดลง)
  if (cx) {
    if (cx.crit && !crit) { crit = true; dmg = Math.round(dmg * hm.critMul); }
    if (cx.exec && !m.pvp && m.hp < m.max * 0.3) dmg = Math.round(dmg * cx.exec);
    if (!cx.ally) { a.hitN = a.now < a.cmbT ? a.hitN + 1 : 1; a.cmbT = a.now + 2.5; }
    if (cx.w) {
      dmg = Math.round(dmg * pvpK(CHAIN_K[a.chain.step] || 1, m.pvp));
      const st = m.st; if (st && st.t > 0 && st.id !== cx.id) { dmg = Math.round(dmg * pvpK(1 + COMBO_K, m.pvp)); if (!st.fin) dmg = Math.round(dmg * finisher(a, m, st, dmg) * (1 + 0.14 * SR(a, "finish"))); }
    }
    if (cx.st && !m.pyl) setSt(a, m, cx, dmg);
    if (cx.cost && !cx.mpBack && !cx.ally && MS(a, "int", 1)) { cx.mpBack = 1; a.mp = Math.min(manaMax(a.bag, p.lvl), a.mp + cx.cost * 0.1); }   // ธารมานาไหลกลับ
  }
  if (a.ss && !a.form) dmg = SW.ssHit(a, m, dmg, cx, crit, TS);                     // ชุดท่าดาบ: จุดตาย พิษสะสม ความเย็น ถังเลือด ความร้อน
  if (a.buff.stealth > 0 && !a.proc && !a.byAlly) { a.buff.stealth = 0; dmg = Math.round(dmg * (m.pvp ? 1.75 : 2.5)); say(a, m.x, m.y - 2, "ลอบสังหาร!", "#c79bff"); }
  const van = a.buff.vanish > 0 && !a.proc && !a.byAlly && !m.pyl && !m.still;          // ล่องหน (ทักษะฝึกฝน): ตีแรกแรงขึ้น · Lv3 ตีจากหลังแรง 2 เท่า · ตีแล้วหลุด
  if (van) { const S = TRN.STL_LV[a.vanL] || TRN.STL_LV[1], back = S.back && (p.x - m.x) * (m.dirX || 1) < 0; dmg = Math.round(dmg * (back ? S.back : S.k)); say(a, m.x, m.y - 2, back ? "ลอบแทงข้างหลัง!" : "ลอบโจมตี!", "#c79bff"); if (m.pvp) a.buff.vanish = 0; }
  { const b = TRN.trHit(a, m, dmg, me0, crit, TK); if (b) { if (!b.k) return; dmg = Math.round(dmg * b.k); if (b.crit) { crit = true; dmg = Math.round(dmg * hm.critMul); } } }   // ว่ายน้ำ (แรงในน้ำ) · ลอบแทง · หัวหน้าค่ายลานทดสอบ
  if (sp.cleave && !m.pvp && (m.elite || m.beast || m.inst || BOSSY[m.kind])) dmg = Math.round(dmg * (1 + sp.cleave));          // ขวาน: ผ่าเกราะ
  if (sp.bleed && !a.proc && !m.pvp && !m.pyl) { m.bleed = 3; m.bleedD = Math.max(1, Math.round(dmg * sp.bleed / 3)); }         // ดาบ: เลือดไหล 3 วินาที
  if (LG && !m.pvp && !m.pyl) {                       // อาวุธตำนาน: สถานะและดูดเลือด
    if (LG.bleed2 && m.bleed > 0) m.bleedD *= 2;
    if ((LG.burn || LG.poison) && !a.proc) setSt(a, m, { id: -7, st: LG.burn ? "burn" : "poison", cc: 0, dot: 1 }, dmg);
    if (LG.slow) m.slow = Math.max(m.slow || 0, LG.slow);
    if (LG.root && !(m.lgRt > a.now)) { m.lgRt = a.now + 3; setSt(a, m, { id: -8, st: "root", cc: 1 }, dmg); }
    if (LG.freeze && cx && !cx.ally && !(a.lgFz > a.now)) { a.lgFz = a.now + LG.freeze; setSt(a, m, { id: -9, st: "frozen", cc: 1 }, dmg); }
    if (LG.leech && p.hp > 0) p.hp = Math.min(maxHp(a, p), p.hp + Math.max(1, Math.round(dmg * LG.leech)));
  }
  if (crit && sp.blood && p.hp > 0) p.hp = Math.min(maxHp(a, p), p.hp + Math.round(maxHp(a, p) * sp.blood));                    // แหวน: คริแล้วฟื้นชีวิต
  if (!m.pvp && m.hp < m.max * 0.3) dmg = Math.round(dmg * hm.exec);
  if (!m.pvp && hm.boss > 1 && (m.elite || m.inst || m.beast || BOSSY[m.kind])) dmg = Math.round(dmg * hm.boss);   // ผังวิญญาณ: ล่าหัวหน้า
  if (!m.pvp && !m.pyl) { const r = hm.so.r, me = !a.byAlly && !a.proc;          // ผังวิญญาณ: เลือดเดือด ฉวยจังหวะ ซุ่มโจมตี ฉีกเกราะ
    if (me && r.rage && p.hp > 0) dmg = Math.round(dmg * (1 + Math.min(0.12, Math.floor((1 - p.hp / maxHp(a, p)) * 10) * 0.01 * r.rage)));
    if (r.seize && (m.frozen > 0 || m.cc > 0 || (m.st && m.st.t > 0 && ST_CC[m.st.k]))) dmg = Math.round(dmg * (1 + 0.08 * Math.min(2, r.seize)));
    if (me && r.ambush && a.ambush > a.now) { a.ambush = 0; dmg = Math.round(dmg * (1 + 0.18 * Math.min(2, r.ambush))); say(a, m.x, m.y - 2.4, "ซุ่มโจมตี!", "#7fe8d8"); }
    if (m.sunder > a.now) dmg = Math.round(dmg * 1.07);
    else if (crit && r.sunder && me) { m.sunder = a.now + 4; say(a, m.x, m.y - 2.6, "เกราะแตก!", "#ffb08a"); }
    if (me) a.markM = m; }
  if (a.el && !m.pvp) {                              // ธาตุ: ติดสถานะ หรือชนกับธาตุเดิมเกิดปฏิกิริยา
    if (m.el && m.elU < a.now) m.el = null;
    let k = outdoor(a) && WEATHER[weatherOf(a.sim)].el === a.el ? 1.2 : 1; const had = m.el, rx = applyEl(m, a.el); m.elU = a.now + 6; m.lel = a.el;
    if (rx) { k *= REACT_MUL; say(a, m.x, m.y - 1.5, rx, ELEMENTS[a.el].color); if (a.el === "shock" || had === "shock") m.cd = Math.max(m.cd, 1.2); a.events.push({ type: "blast", x: m.x, y: m.y - 0.3, size: 0.8 }); }
    dmg = Math.round(dmg * k);
  }
  if (m.frozen > 0 && !m.pvp && !a.proc && hm.so.core >= 3 && PATHS[p.nation].id === "ice" && a.rand() < 0.2) { a.proc = true; for (const o of a.monsters) if (o !== m && o.hp > 0 && !o.pvp && !o.pyl && Math.hypot(o.x - m.x, o.y - m.y) < 2.2) hit(a, o, dmg * 0.5, 0, 0); a.proc = false; a.events.push({ type: "frost", x: m.x, y: m.y, size: 2.2 }); }   // หัวใจเหมันต์ 3: เศษน้ำแข็ง
  if (m.frozen > 0 && !m.pvp && PATHS[p.nation].id === "ice") { dmg = Math.round(dmg * 1.25); if (!(m.shat > a.now)) { m.shat = a.now + 1; say(a, m.x, m.y - 2, "แตกละเอียด!", "#c8f0ff"); } }
  if (m.beast && m.beast.sh) { dmg = Math.max(1, Math.round(dmg * 0.1)); if (!(m.shSay > a.now)) { m.shSay = a.now + 1.5; say(a, m.x, m.y - 3, "เกราะ! ไปทำลายเสาพลัง", "#9fd0ff"); } }
  else if (m.beast && m.beast.brk > a.sim.t) dmg = Math.round(dmg * 1.5);
  if (m.pyl) { const pe = m.pyl.b.sh && m.pyl.b.sh.py[m.pyl.k] && m.pyl.b.sh.py[m.pyl.k].el; if (a.el && a.el !== pe) dmg *= 2; else if (a.el && a.el === pe) { dmg = Math.round(dmg * 0.5); say(a, m.x, m.y - 2.6, "ธาตุเดียวกับเสา ไม่ค่อยเข้า", "#b0b0b0"); } }
  if (!(a.buff.awake > 0)) a.rage = Math.min(100, a.rage + 2 * rz(a));
  if (hm.leech && p.hp > 0) p.hp = Math.min(maxHp(a, p), p.hp + Math.max(1, Math.round(dmg * hm.leech)));
  if (a.buff.hunt > 0 && m.hp < m.max * 0.4) dmg = Math.round(dmg * 1.5);
  dmg = BK.onHit(a, K, m, dmg, cx);                    // ตำราเผ่า: บอสต้านท่าซ้ำ ผลของท่าใหม่ ความคลั่ง
  a.dealt += dmg;
  if (cx && cx.ls && p.hp > 0) { const mh = maxHp(a, p), g = Math.min(dmg * cx.ls, mh * 0.12 - (cx.lsAcc || 0)); if (g >= 1) { cx.lsAcc = (cx.lsAcc || 0) + g; p.hp = Math.min(mh, p.hp + g); } }   // แขนงดูดวิญญาณ
  if (p && a.form === "beast" && a.buff.frenzy > 0 && !a.proc && !a.byAlly && !m.pvp && BK.furyRace(a)) BK.dmnFire(a, m, power(a, p));   // เกราะอสนีขาว: ทุกการตีติดไฟขาว
  if (m.pvp) {                                       // คู่ต่อสู้เป็นผู้เล่นอีกคน: ส่งความเสียหายไปให้เครื่องเขาตัดสิน ไม่ฆ่าที่นี่
    if (a.byAlly) dmg = Math.max(1, Math.round(dmg * PVP_ALLY));
    { const cap = Math.max(1, Math.round((m.max || 100) * PVP_CAP)), id = cx ? cx.r0 || cx.id : 0;      // ดาเมจต่อการร่ายหนึ่งครั้ง (หรือตีปกติหนึ่งที) ไม่เกินสัดส่วนเลือดสูงสุดของเป้า
      if (id) { if (!m.pvC || m.pvC.id !== id) m.pvC = { id, n: 0 }; dmg = Math.max(0, Math.min(dmg, cap - m.pvC.n)); m.pvC.n += dmg; } else dmg = Math.min(dmg, Math.round(cap * 0.5)); if (dmg <= 0) return; }
    m.pvpDmg = (m.pvpDmg || 0) + dmg; m.pvPred = (m.pvPred || 0) + dmg; m.flash = 0.14;
    say(a, m.x, m.y - 0.8, crit ? `${dmg}!` : String(dmg), "#ffb0a0");
    a.events.push({ type: "hit", x: m.x, y: m.y - 0.4, ang: Math.atan2(ky, kx) });
    return;
  }
  if (m.inst && isRaid(a)) {                         // เรด: บอสถูกผนึกจนคนครบ · ผลึกยังอยู่บอสรับความเสียหายแค่ 20%
    if (a.raidSeal) { dmg = 0; if (!(a.sealSay > a.now)) { a.sealSay = a.now + 2; say(a, m.x, m.y - 2.6, `ผนึกอยู่ ต้องมีผู้กล้า ${RAID_MIN} คนขึ้นไป`, "#c79bff"); } }
    else if (a.monsters.some(q => q.rc !== undefined && q.hp > 0)) { dmg = Math.max(1, Math.round(dmg * RAID_SHIELD)); if (!(a.sealSay > a.now)) { a.sealSay = a.now + 3; say(a, m.x, m.y - 2.6, "โล่ผลึก! ทำลายผลึกก่อน", "#c79bff"); } }
  }
  if (a.smart && !m.still) { if (!a.byAlly) m.gH = (m.gH || 0) + dmg; else if (a.hitU) grudge(m, a.hitU, dmg * (a.hitU.ro === 0 ? TAUNT_K : 1)); }   // ความแค้น (เขตลึก): จำว่าใครตี แนวหน้าล่อได้ ×2
  if (m.beast && m.beast.world) m.mine = (m.mine || 0) + dmg;
  if (a.bm && !m.pvp && !m.beast && !m.pyl && !(a.cave && a.cave.inst && a.cave.inst.tag === "event")) dmg = Math.max(1, Math.round(dmg / BM.hp));   // คืนจันทร์เลือด: มอนถึกขึ้น ×1.5
  m.hp -= dmg; if (m.lock && m.hp < 1 && dmg < 1e8) m.hp = 1; m.flash = 0.14;
  if (!a.byAlly && !a.proc && !m.pvp && p) {                                  // หินรูนบอส: ดูดเลือด · ระเบิดเลือดเป็นวง
    if (a.rbLeech > a.now) { const mh = maxHp(a, p); p.hp = Math.min(mh, p.hp + Math.min(dmg * 0.08, mh * 0.03)); }
    if (a.rbBlood > a.now) { a.proc = true; for (const o of a.monsters) if (o !== m && o.hp > 0 && !o.pyl && !o.pvp && Math.hypot(o.x - m.x, o.y - m.y) < 2.4) hit(a, o, dmg * 0.5, 0, 0); a.proc = false; if (a.events.length < 50) a.events.push({ type: "rune_demonemp", x: m.x, y: m.y, size: 1.6 }); }
  }   // lock = บอสเลือดรวม (บอสโลก): ตายได้เมื่อเซิร์ฟเวอร์นับดาเมจครบเท่านั้น
  if (van) { if (m.hp <= 0) trG(a, "stl", 5); if (m.hp <= 0 && a.vanRe > 0) a.vanRe--; else a.buff.vanish = 0; }   // Lv3 ฆ่าแล้วยังหายตัวต่อได้ 1 ครั้ง
  { const kb = (m.elite ? 2 : 5) * ((cx && cx.kb) || (LG && LG.kb) ? (!m.inst && !BOSSY[m.kind] && !m.beast ? 2.4 : 1) : 1) * (a.byAlly ? 1 : 1 + hm.F.kb); m.kx = kx * kb; m.ky = ky * kb; }
  for (const o of a.monsters) if (o !== m && !o.pvp && Math.abs(o.x - m.x) + Math.abs(o.y - m.y) < (p.lvl <= 3 ? 3.5 : 7)) o.alert = 6;     // ตีตัวหนึ่ง ทั้งฝูงรู้ตัว
  const crowd = a.byAlly && a.allies.length > 12;      // ทหารเยอะ: ตัวเลขและประกายจากทหารแสดงบางส่วน ไม่ให้จอรกและเครื่องหน่วง
  if (!a.noTxt && (!crowd || (crit && a.texts.length < 40) || a.texts.length < 14)) say(a, m.x, m.y - 0.8, crit ? `${dmg}!` : String(dmg), crit ? "#ffd24a" : "#ffffff", crit ? 2 : 1);
  if (!crowd || a.rand() < 12 / a.allies.length) a.events.push({ type: "hit", x: m.x, y: m.y - 0.4, ang: Math.atan2(ky, kx), crit, el: a.el, own: !a.byAlly });
  if (m.hp > 0) return;
  if (a.ss && !a.form && !a.byAlly) SW.ssKill(a, m, TS);
  if (m.still || m.trm) return;                       // หอรบ/ผลึก/มอนลานทดสอบ: ไม่มีของ ไม่มีศพ
  if (LG && !m.pvp && !m.pyl) legKill(a, p, m, LG, stl0);
  if (!a.byAlly && !m.saw && !m.pvp && !m.pyl) trOpenEv(a, TRN.trCount(a.bag, "st"));      // ปลดล่องหน: ฆ่ามอนที่ยังไม่เห็นเรา
  TRN.trKill(a, m, TK);                              // ลอบแทง: ฆ่าจากด้านหลัง +3 · ขี่พาหนะ: ฆ่าตอนขี่ +3
  if (a.smart && m.elite && !m.inst && !m.beast && !m.gd) { let n = 0; for (const o of a.monsters) if (o !== m && o.hp > 0 && !o.elite && !o.mech && !o.inst && !o.beast && !o.pvp && !o.still && !o.pyl && Math.abs(o.x - m.x) + Math.abs(o.y - m.y) < 9) { o.fear = Math.max(o.fear || 0, MORALE_T); o.gH = o.gV = 0; n++; }
    if (n) say(a, m.x, m.y - 2.6, "หัวหน้าฝูงล้ม! ที่เหลือขวัญเสีย", "#c8d0a0"); }   // หัวหน้าฝูงตาย: ที่เหลือแตกฮือชั่วครู่และลืมความแค้น
  if (cx && cx.flow && cx.flow.n < 4) {                // แขนงวงจรมานา: ฆ่าได้คืนมานาและพักสกิลสั้นลง
    cx.flow.n++; a.mp = Math.min(manaMax(a.bag, p.lvl), a.mp + cx.flow.cost * 0.25);
    if (cx.slot === CLS) a.skillCd = Math.max(0, a.skillCd - 0.5); else { const c = a.form ? a.fcd : a.pcd; c[cx.slot] = Math.max(0, c[cx.slot] - 0.5); }
  }
  if (!m.pvp && BR.BRUNES[m.kind] && m.kind !== "antemp") { const r = BR.brDrop(a.bag, m.kind, a.rand); if (r) { say(a, p.x, p.y - 3.8, r === 1 ? `ได้หินรูน: ${BR.BRUNES[m.kind].name}!` : `หินรูน${BR.BRUNES[m.kind].name} +1 ก้อน`, BR.BRUNES[m.kind].col, 2); a.events.push({ type: "rune_" + m.kind, x: m.x, y: m.y, size: 2.4 }); if (a.onRuneDrop) a.onRuneDrop(m.kind, r); } }      // หินรูนบอส: ครั้งแรกได้แน่นอน
  if (a.rbLich && a.rbLich.t > a.now && a.rbLich.n > 0 && !m.pvp && !m.pyl && !m.inst && !m.beast && !BOSSY[m.kind] && Math.hypot(m.x - p.x, m.y - p.y) < 9) { a.rbLich.n--; addAlly(a, "skeleton", "โครงกระดูกโองการ", m.x, m.y, Math.max(1, Math.round(Math.min(m.max * 0.5, maxHp(a, p)))), a.rbLich.P * 0.5, 3.4, 15, "undead"); a.events.push({ type: "rune_lichking", x: m.x, y: m.y, size: 1.2 }); }
  if (a.byAlly && a.hitU && a.hitU.so) { const u = a.hitU; if (SOL.onKill(u.so) && a.texts.length < 30) say(a, u.x, u.y - 1.8, `${u.so.nm} สังหารครบ ${u.so.k}!`, "#ffe27a"); u.dmg = u.b0 ? u.b0.dmg * SOL.mult(a.bag, u.so, SOL.hasGeneral(a.bag, a.army)).dmg + SOL.mult(a.bag, u.so).add : u.dmg; }      // ทหารมีตัวตน: นับยอดสังหาร ขวัญขึ้น
  if (a.onKillMob) a.onKillMob(m);
  if (m.gz && m.ck !== undefined && a.cave && a.cave.inst && Array.isArray(a.cave.inst.dead) && !a.cave.inst.dead.includes(m.ck)) a.cave.inst.dead.push(m.ck);   // เกต: จำตัวที่ล้มแล้ว ตายแล้วกลับเข้ามาใหม่ไม่เกิดซ้ำ
  if (a.cave && a.cave.gate && m.inst && !m.pvp && a.rand() < BD.BODY.potP) { a.bag.rg = (a.bag.rg || 0) + 1; say(a, p.x, p.y - 3.4, "ได้ยาคืนร่าง!", "#8affc8"); }
  if (a.cave && a.cave.gate && (m.gz || m.inst) && !m.pvp) { const d = PTS.partDrop(a.bag, m, a.cave.inst, a.rand); if (d) { if (d.core !== undefined) say(a, p.x, p.y - 3, `ได้แก่นจ้าวเกต${"EDCBAS"[d.core]} ×${d.n}`, "#ffd86a", 2); else if (a.texts.length < 30) say(a, m.x, m.y - 1.6, `+${d.n} ${d.name}`, "#c8f0a8"); } }      // เกตรอบ 3: ชิ้นส่วนมอน และแก่นจากบอส
  soulKill(a, m);
  const guardian = !!(a.cave && (m.inst || (m.beast && m.beast.dg !== undefined)));
  if (guardian || (m.elite && a.rand() < 0.06)) { const id = addRune(a.bag, a.rand()); say(a, p.x, p.y - 2.6, `ได้${RUNES[id].name}`, "#9fe8ff"); }
  if (m.inst && a.cave && a.cave.inst && a.cave.inst.tag === "gate") legDrop(a, p, a.cave.inst);
  if (m.inst && a.cave) { a.cave.won = true; a.bag.potions += 1; a.bag.mpots = (a.bag.mpots || 0) + 1; a.events.push({ type: "levelup", x: p.x, y: p.y }); if (a.onInst) a.onInst(a.cave.inst); }
  else if (guardian) { a.cave.won = true; a.bag.potions += 2; give(a, relic(a, a.cave.floor)); a.events.push({ type: "levelup", x: p.x, y: p.y }); }   // ผู้เฝ้าล้ม: ของถ้ำหนึ่งชิ้น
  const bossy = !!(m.inst || BOSSY[m.kind]), day = Math.floor(a.sim.t / CFG.DAY), inG = !!(a.cave && a.cave.inst && a.cave.inst.tag === "gate"), xl = inG && !bossy ? Math.max(m.lvl, Math.min(p.lvl, a.cave.inst.xhi || m.lvl)) : m.lvl, rk = bossy ? 1 : inG ? Math.max(1, gapK(p.lvl, m.lvl)) : (a.cave ? Math.max(1, gapK(p.lvl, m.lvl)) : gapK(p.lvl, m.lvl)) * tire(a.bag, m.kind, day);      // ในถ้ำ หอคอย ซาก เรด: ไม่หักมอนอ่อน (มีเลเวลด่านกำกับอยู่แล้ว)      // ในเกตไม่นับล่าซ้ำ
  const def = MONSTERS[m.kind], ek = m.elite ? 3 : 1, bk = m.kind === bountyKind(a.sim.world.seed, day) ? 1.5 : 1, gk = !bossy && a.cave && a.cave.inst && a.cave.inst.tag === "gate" ? GATE_XP : 1, xp0 = Math.max(1, Math.round(def.xp * xl * ek * hm.xp * rk * (gk < 1 ? gateXpK(p.lvl) : 1) * (bossy ? 1 : MOB_XP) * (a.wk && a.wk.xp || 1) * (a.bm && !m.pvp ? BM.xp : 1)));
  const gold = m.pvp || m.pyl ? 0 : Math.max(1, Math.round((def.gold || 2) * (1 + 0.5 * m.lvl) * ek * bk * rk * gk * (hm.gold || 1)));      // มอนดรอปทอง: ทองพื้นฐานของชนิด × (1 + เลเวล/2) · อีลีท ×3 · ค่าหัว ×1.5 · มอนในเกต 40%
  const xp = a.byAlly && !bossy && !m.pvp ? Math.max(1, Math.round(bossXp(a, p, m, xp0, bossy) * ALLY_XP)) : bossXp(a, p, m, xp0, bossy);      // ทหารเงา/อัญเชิญเป็นคนฆ่า: ได้ XP น้อยลง (บอสไม่ลด)
  if (!m.beast || guardian) { const k = onKill(a.bag, a.sim.world.seed, a.sim.t, m, gold, guardian, a.cave ? a.cave.floor : 0); if ((m.elite || guardian) && a.rand() < (guardian ? 1 : 0.25)) { H(a.bag).gems++; say(a, p.x, p.y - 2.3, "ได้อัญมณี 1 เม็ด", "#7fd8ff"); } }
  a.events.push({ type: "poof", x: m.x, y: m.y, kill: m.elite || m.inst || BOSSY[m.kind] || m.beast ? 2 : 1, ang: Math.atan2(ky, kx), el: a.el, own: !a.byAlly });
  if (!m.pyl) a.corpses.push({ x: m.x, y: m.y, kind: m.kind, lvl: m.lvl, max: m.max, dmg: m.dmg, t: 30, boss: !!(m.inst || BOSSY[m.kind] || (m.beast && (m.beast.world || m.beast.dg !== undefined))) });
  if (m.parasite) for (let i = 0; i < 2; i++) addAlly(a, "slime", "แมลงปรสิต", m.x + i * 0.5, m.y, 30 + p.lvl * 6, 5 + p.lvl * 2, 3.6, 30, "#9be04a");
  BK.onKill(a, K, m);                                  // ตำราเผ่า: ทางคืนมานา ทวงหนี้ เหยื่อที่ตีตรา ติดเชื้อแตกเป็นแมลง
  a.bag.gold += gold; p.xp += xp; m.xpd = 1;
  say(a, m.x, m.y - 1.3, `+${xp} ประสบการณ์${gold ? ` · +${gold} ทอง` : ""}${rk < 1 ? (gapK(p.lvl, m.lvl) < 1 ? " (มอนอ่อนเกินไป)" : " (ล่าชนิดนี้ซ้ำมากไป)") : ""}`, rk < 1 ? "#a8a8a8" : "#9fe08a");
  if (guardian || (m.elite && !bossy && a.rand() < 0.03)) { H(a.bag).spb = (H(a.bag).spb || 0) + 1; say(a, p.x, p.y - 2.3, "ได้แต้มสกิลพิเศษ 1", "#c79bff"); }
  if (!m.pyl && (bossy || guardian || rk >= 0.5)) {   // ความชำนาญอาวุธที่ถืออยู่ และวัตถุดิบคราฟ (เข้าคลังประเทศ) · มอนที่อ่อนเกินไปไม่ได้
    const up = a.form || a.byAlly ? 0 : BL.wmAdd(H(a.bag), p.cls, BL.wmGain(m, bossy || guardian));
    if (up) { say(a, p.x, p.y - 2.8, `ความชำนาญ${CLASSES[p.cls].name} ขั้น ${up} · ${BL.WM_NAME[up]}`, "#ffd08a"); a.events.push({ type: "levelup", x: p.x, y: p.y }); }
    if (!a.form && !a.byAlly) { const n = BL.wmGain(m, bossy || guardian), W = a.bag.eq.weapon, O = a.bag.dw ? a.bag.eq.off : null;      // เลเวลอาวุธ: มือรองได้ครึ่ง
      for (const [it, k] of [[W, 1], [O, 0.5]]) { const L = wlAdd(it, n * k); if (L) { say(a, p.x, p.y - 3.2, `${it.name} เลเวล ${L}${perkPending(it) >= 0 ? " · เลือกความสามารถได้" : ""}`, "#ffe27a"); a.events.push({ type: "levelup", x: p.x, y: p.y }); } } }
    const md = BL.matDrop(a.rand, m, bossy || guardian, m.lvl), lk = SK(a, "loot"); if (lk > 1 && md.iron && a.rand() < lk - 1) md.iron++; if (lk > 1 && !md.iron && a.rand() < (lk - 1) * 0.12) md.iron = 1;
    if (a.bm) { md.iron *= BM.mat; md.ess *= BM.mat; }   // คืนจันทร์เลือด: วัตถุดิบ ×2
    if (md.iron || md.ess) { a.loot.iron += md.iron; a.loot.ess += md.ess; say(a, m.x, m.y - 2.1, [md.iron ? `เหล็ก +${md.iron}` : "", md.ess ? `แก่นดันเจี้ยน +${md.ess}` : ""].filter(Boolean).join(" · "), md.ess ? "#c79bff" : "#c8d4e8"); }
  }
  const r = a.rand() / (m.elite ? 2.5 : 1);
  if (bossy) give(a, rollItem(a, m.lvl, "boss"));
  else if (r < 0.05) { a.bag.potions++; say(a, p.x, p.y - 1.6, "ได้ยาฟื้นพลัง", "#ff9ab0"); }
  else if (r < 0.06 && a.bag.weapon < 9) { a.bag.weapon++; say(a, p.x, p.y - 1.6, `ได้อาวุธดีขึ้น (+${a.bag.weapon})`, "#ffd24a"); }
  else if (r < 0.07 && a.bag.armor < 9) { a.bag.armor++; say(a, p.x, p.y - 1.6, `ได้เกราะดีขึ้น (+${a.bag.armor})`, "#8fd0ff"); }
  else if (r < 0.14) {                               // ของสวมใส่เป็นชิ้น: ดีกว่าที่ใส่อยู่ก็ใส่ให้เลย กระเป๋าเก็บได้ 12 ชิ้น
    give(a, rollItem(a, m.lvl, m.elite ? "elite" : "common"));
  }
  else if (r < 0.175 && a.cave) { a.bag.mpots = (a.bag.mpots || 0) + 1; say(a, p.x, p.y - 1.6, "ได้ยารีมานา", "#7fb8ff"); }   // ยารีมานา 3.5% (ในด่าน)
  if (a.bm && !m.pvp && !m.pyl && a.rand() < BM.relic) { say(a, p.x, p.y - 2.2, "จันทร์เลือดประทาน!", "#ff5a5a"); give(a, rollItem(a, m.lvl, "relic")); }   // คืนจันทร์เลือด: 3% ได้อุปกรณ์ล้ำค่า (A–S)
  if (p.lvl >= LV_CAP) p.xp = Math.min(p.xp, xpNeed(p.lvl) - 1);
  while (p.lvl < LV_CAP && p.xp >= xpNeed(p.lvl)) {
    p.xp -= xpNeed(p.lvl); p.lvl++; H(a.bag).lvls++; a.sf = null; p.hp = maxHp(a, p); a.mp = manaMax(a.bag, p.lvl);      // เลเวลอัป: ได้แต้มสถานะไปลงเอง แล้วฟื้นเลือดและมานาเต็ม
    a.events.push({ type: "levelup", x: p.x, y: p.y });
    say(a, p.x, p.y - 2, `เลเวลอัป! เลเวล ${p.lvl} · แต้มสถานะ +${STAT_PER_LV} แต้มสกิล +1`, "#ffe27a");
    const EL = empLv(H(a.bag)), P = PATHS[p.nation];
    for (const i of BOOK) if (i && hasSk(p.nation, i) && EL === SK_REQ[i]) { const nm = skDef(p.nation, i).name; say(a, p.x, p.y - 3.1, `ปลดล็อกสกิล "${nm}" ไปอัปได้เลย`, "#c79bff"); if (a.onSkill) a.onSkill(nm); }
    if (P.ults && EL === SK_REQ[ULT]) { skSync(a.bag, p.nation); say(a, p.x, p.y - 3.1, "ปลดอัลติแล้ว!", "#ffd24a"); if (a.onSkill) a.onSkill("อัลติ"); }
    if (P.form && EL === P.form.lvl) { say(a, p.x, p.y - 3.6, `ปลดล็อก${P.form.name}`, "#ffd24a"); if (a.onSkill) a.onSkill(P.form.name); }
  }
  for (const t of achieve(a.bag)) { say(a, p.x, p.y - 2.6, `ได้ฉายา "${t.name}"`, "#ffd24a"); a.events.push({ type: "levelup", x: p.x, y: p.y }); }
}
// ผังวิญญาณตอนฆ่าศัตรู: เพชฌฆาต สัญญาโลหิต และแก่นสายเลือดขั้น 3
function soulKill(a, m) {
  const p = a.hero; if (!p || m.pvp || m.pyl) return; const so = SO(a), r = so.r, id = PATHS[p.nation].id;
  if (r.kReap && !a.byAlly) { a.buff.reap = 4; a.dashCd = Math.min(a.dashCd || 0, 0); }
  if (r.kBlood && !a.byAlly && p.hp > 0) p.hp = Math.min(maxHp(a, p), p.hp + maxHp(a, p) * 0.03);
  if (so.core < 3) return;
  if (id === "necro" && Math.hypot(m.x - p.x, m.y - p.y) < 6) { const mx = manaMax(a.bag, p.lvl); a.mp = Math.min(mx, a.mp + mx * 0.05); }
  if ((id === "plague" || id === "fire") && !a.proc && ((m.dot && m.dot.t > 0) || (m.st && m.st.t > 0 && m.st.k === (id === "fire" ? "burn" : "poison")))) {
    a.proc = true; const pw = power(a, p) * 0.6; for (const o of a.monsters) if (o !== m && o.hp > 0 && !o.pvp && !o.pyl && Math.hypot(o.x - m.x, o.y - m.y) < 2.4) hit(a, o, pw, 0, 0); a.proc = false;
    if (a.events.length < 60) a.events.push({ type: id === "fire" ? "firestorm" : "toxic", x: m.x, y: m.y, size: 2.4 });
  }
}
// อาวุธตำนาน: ฆ่าตอนซ่อนตัว = คืนคูลดาวน์สกิลอาชีพ · คทาผู้ปลุกเงา = ปลุกศพเป็นทหารเงาชั่วคราว
// บอสเกต: เศษบอส (B ขึ้นไป) และโอกาสดรอปอาวุธตำนาน (A/S)
function legDrop(a, p, I) {
  const h = H(a.bag), sh = shardOf(I.rank | 0, I.red); if (sh) { h.shard = (h.shard || 0) + sh; say(a, p.x, p.y - 2.4, `เศษบอส +${sh}`, "#ffb08a"); }
  // ผลึกใต้พิภพ (อัปร่างตื่นพลัง) และขนนกฟ้า (อัปพาหนะ): บอสเกตทุกระดับ E-D 1 · C-B 2 · A-S 3 · เกตแดง ×2
  const ex = (1 + ((I.rank | 0) >> 1)) * (I.red ? 2 : 1); h.crys = (h.crys || 0) + ex; h.feather = (h.feather || 0) + ex;
  say(a, p.x, p.y - 1.8, `ผลึกใต้พิภพ +${ex} · ขนนกฟ้า +${ex}`, "#b8d8ff");
  const id = rollLegend(a.rand, I.rank | 0); if (!id) return;
  for (const it of makeLegend(id, a.nextId, Math.max(1, p.lvl))) { a.nextId++; if (a.bag.items.length < 40) give(a, it); }
  say(a, p.x, p.y - 3, "อาวุธตำนาน!", "#ffb23a"); a.events.push({ type: "levelup", x: p.x, y: p.y });
}
function legKill(a, p, m, LG, stl0) {
  if (LG.stlReset && stl0) { a.skillCd = 0; say(a, p.x, p.y - 2.2, "เงาไร้เสียง!", "#c79bff"); }
  if (LG.raise && !m.inst && !m.beast && MONSTERS[m.kind] && a.rand() < LG.raise && a.allies.filter(u => u.lgS).length < 3) {
    const u = addAlly(a, m.kind, "ทหารเงา", m.x, m.y, Math.round(Math.min(m.max, maxHp(a, p)) * 0.6), power(a, p) * 0.5, MONSTERS[m.kind].speed || 2.5, 20, "#6a4ac8");
    u.lgS = 1; say(a, m.x, m.y - 2, "ลุกขึ้น!", "#b49cff");
  }
}
const SUM_CAP = 8;
function addAlly(a, kind, name, x, y, hp, dmg, speed, life, tint) {
  if (life > 5 && life < 1e8) { const same = a.allies.filter(q => q.name === name && q.life < 1e8); for (let i = 0; i <= same.length - SUM_CAP; i++) { const k = a.allies.indexOf(same[i]); if (k >= 0) a.allies.splice(k, 1); } }   // ตัวที่เรียกมาชั่วคราวชนิดเดียวกันมีได้ไม่เกิน SUM_CAP ตัว (เรียกเพิ่ม = ตัวเก่าสุดหายไป) กันสายสติปัญญาร่ายซ้ำจนมีหมาป่า 30 ตัว
  const u = { id: a.nextId++, kind, name, x, y, hp, max: hp, dmg, speed, life, tint, cd: 0, flash: 0, dirX: 1, fr: a.fr };
  a.allies.push(u); if (a.events.length < 60) a.events.push({ type: "dark", x, y });
  return u;
}
// ลูกน้องถาวร (a.army): ทหารเงา ศพคืนชีพ โกเลมน้ำแข็ง แมลงสาบ · ออกสนามเป็นพวกพ้องที่ชี้กลับมาที่ src
// ทหารไฟ: สูตรเดิม (เลือด ×1.8 โต 2%/เลเวลฮีโร่, ตี ×1.67 โต 1.75%/เลเวลฮีโร่, ระดับสกิลเพิ่มขั้น) แล้วคูณตี ×10 เลือด ×5
// ปรับสมดุล: ทหารไฟ ตี ×2 เลือด ×3 (เดิม ×10/×5) · ดาเมจใส่มอนของผู้ปลุกวิญญาณ ×1.4 ชาวเงา ×1.25 (ทั้งตัวเองและลูกน้อง ไม่มีผลใน PvP)
// ตัวคูณดาเมจตามเผ่าและเลเวล: อสูรเพลิงแรงเกินช่วงต้น (วัดได้ 3 เท่าของค่าเฉลี่ยที่เลเวล 7) จึงเริ่มต่ำแล้วไต่ขึ้น · มังกรอ่อนช่วงต้นจึงได้เสริมจนถึงเลเวล 40
export const raceK = (n, lvl) => (n === 5 ? Math.min(0.85, 0.45 + 0.004 * (lvl || 1)) : n === 6 ? Math.max(1, 1.8 - 0.02 * (lvl || 1)) : RACE_DMG[n] || 1);
export const FIRE_DMG_K = 2, FIRE_HP_K = 3, RACE_DMG = [1.4, 1.25, 1, 1, 1, 1, 1];
export const fireSt = (L, lvl) => { const d = MONSTERS.troop5, gl = 3 + Math.max(1, L || 1), v = Math.max(0, lvl || 0);
  return { max: Math.round(d.hp * HARD_HP * 1.8 * (1 + 0.4 * (gl - 1)) * 0.25 * (1 + 0.1175 * v) * FIRE_HP_K), dmg: d.dmg * HARD_DMG * 1.67 * (1 + 0.3 * (gl - 1)) * 0.5 * (1 + 0.0475 * v) * FIRE_DMG_K }; };      // ฐานครึ่งหนึ่ง โตเร็วขึ้น: เลเวล 80 แรงเท่าสูตรก่อน
// สูตรก่อนหน้า (fv 3): ใช้หาเลเวลตอนอัญเชิญของทหารไฟเก่า แล้วแปลงเป็นสูตรใหม่
const fireOld = (L, v) => { const d = MONSTERS.troop5, gl = 3 + Math.max(1, L || 1); return { max: Math.round(d.hp * HARD_HP * 1.8 * (1 + 0.4 * (gl - 1)) * (1 + 0.02 * v) * FIRE_HP_K), dmg: d.dmg * HARD_DMG * 1.67 * (1 + 0.3 * (gl - 1)) * (1 + 0.0175 * v) * FIRE_DMG_K }; };
// ทหารไฟที่อัญเชิญไว้ก่อน (สูตรเก่า: ×1.6/×1.3 โต 1.5% หรือ ×1.8/×1.67 โต 1.75%): อัปเป็นสูตรใหม่ครั้งเดียวตอนโหลดเซฟ
// หาเลเวลฮีโร่ตอนอัญเชิญจากดาเมจตามสูตรของรุ่นนั้น แล้วเช็กเลือดซ้ำ ถ้าไม่ตรงสูตรไหนเลยไม่แตะ · fv 2 = สูตรปัจจุบัน
export function fireUp(army) {
  const d = MONSTERS.troop5; let n = 0;
  const lvOf = u => +((/ขั้น (\d+)/.exec(u.name || "") || [])[1]);
  for (const u of army || []) if (u && u.sum === "fire" && u.fv !== 3 && u.fv !== 4) {      // รุ่นเก่ากว่า → สูตร fv 3
    const v0 = u.fv; u.fv = 3; if (v0 === 2) { u.dmg *= FIRE_DMG_K / 10; u.max = Math.max(1, Math.round(u.max * FIRE_HP_K / 5)); n++; continue; }      // รุ่น ×10/×5: ลดลงมาเท่าสูตร fv 3
    const L = lvOf(u); if (!(L >= 1) || !(u.dmg > 0)) continue;
    const gl = 3 + L, hb = d.hp * HARD_HP * (1 + 0.4 * (gl - 1)), db = d.dmg * HARD_DMG * (1 + 0.3 * (gl - 1));
    const [hk, dk, gk] = v0 === 1 ? [1.8, 1.67, 0.0175] : [1.6, 1.3, 0.015], lv = (u.dmg / (db * dk) - 1) / gk, lvl = Math.round(lv);
    if (Math.abs(lv - lvl) > 1e-3 || lvl < 0 || lvl > 999 || u.max !== Math.round(hb * hk * (1 + 0.02 * lvl))) continue;
    const st = fireOld(L, lvl); u.max = Math.max(u.max, st.max); u.dmg = Math.max(u.dmg, st.dmg); n++;
  }
  for (const u of army || []) if (u && u.sum === "fire" && u.fv === 3) {      // สูตร fv 3 → fv 4 (ฐานครึ่งหนึ่ง โตเร็วขึ้น)
    u.fv = 4; const L = lvOf(u); if (!(L >= 1) || !(u.dmg > 0)) continue;
    const v = Math.max(0, Math.round((u.dmg / fireOld(L, 0).dmg - 1) / 0.0175)), st = fireSt(L, v); u.max = st.max; u.dmg = st.dmg; n++;
  }
  return n;
}
function fieldUnit(a, u, x, y) { const al = addAlly(a, u.kind, u.name, x, y, u.max, u.dmg, u.speed, Infinity, u.tint); al.src = u; const p = a.hero; if (p && SUMS[u.sum] === p.nation) smod(al, brSum(a.bag, p.nation)); if (p) soField(a, al, SOL.soulOf(a.bag, u, p.nation)); return al; }
// ทหารมีตัวตน (soldier.js): ใส่ชื่อ ตำแหน่ง นิสัย ขวัญ อาวุธ ลงบนตัวที่อยู่ในสนาม · b0 = ค่าก่อนคูณ ไว้คำนวณใหม่เมื่อแต่งตั้งหรือเปลี่ยนอาวุธ
function soField(a, al, so) { al.so = so; al.b0 = { max: al.max, dmg: al.dmg, speed: al.speed, bk: al.bk || 1, dk: al.dk || 1 }; soApply(a, al); al.hp = al.max; }
function soApply(a, al) {
  const so = al.so, b = al.b0; if (!so || !b) return; const M = SOL.mult(a.bag, so, SOL.hasGeneral(a.bag, a.army)), f = al.max > 0 ? al.hp / al.max : 1, add = b.dmg > 0 ? 1 + M.add / b.dmg : 1;
  al.bk = b.bk * M.hp; al.dk = b.dk * M.dmg * add; al.max = Math.max(1, Math.round(b.max * M.hp)); al.dmg = b.dmg * M.dmg + M.add; al.speed = b.speed * M.sp; al.hp = Math.max(1, Math.round(al.max * f)); al.name = SOL.title(so); al.title = SOL.RANKS[so.rk] && so.rk !== "none" ? SOL.RANKS[so.rk].name : al.title;
}
export function soRefresh(a) { for (const al of a.allies) if (al.so && al.b0) soApply(a, al); }
// แขนงวิวัฒน์ของสกิลอัญเชิญ: เลือด ดาเมจ ความเร็ว ระเบิดตอนล้ม ฟื้นเลือดให้เจ้านาย
function smod(al, o) {
  al.bk = o.s_hp ? 1.4 : 1; al.dk = o.s_dmg ? 1.3 : 1;
  if (o.s_hp) { al.max = Math.round(al.max * 1.4); al.hp = Math.round(al.hp * 1.4); }
  if (o.s_dmg) al.dmg *= 1.3;
  if (o.s_spd) { al.speed *= 1.3; al.cdk = 0.8; }
  if (o.s_boom) al.boom = 1; if (o.s_link) al.link = 1;
}
export const sumLeft = (a, sum) => sumCap(a.bag, sum) - a.army.filter(u => u.sum === sum && u.pid === undefined).length;   // ไม่นับเงาที่เป็นประชาชน
// สายเงา: ประชาชนที่เป็นเงาทุกตนเป็นทหารในกองทัพเงาด้วย (เป็นทั้งประชาชนและทหาร) ผูกกับคนในเมืองด้วย pid
// ไม่จำกัดจำนวน · เริ่มต้นอยู่ในร่าง · ล้มในสนามแค่ล้ม (คนในเมืองไม่ตาย) ฟื้นด้วยสกิลคืนเงา · ออกสนามพร้อมกันได้ไม่เกิน SHADE_FIELD
export const SHADE_FIELD = 12, SHADE_FIELD_MAX = 100; // เงาออกสนามพร้อมกัน = เลเวลของผู้กล้า (เลเวล 44 = 44 ตน) · อย่างน้อย 12 สูงสุด 100 (กันเครื่องค้าง)
export const shadeField = a => Math.min(SHADE_FIELD_MAX, Math.max(SHADE_FIELD, a && a.hero ? a.hero.lvl || 1 : 0));
export const shadesOut = a => a.allies.filter(u => u.src && u.src.sum === "shadow").length;
// เพดานความแรงต่อเงาหนึ่งตน เทียบกับตัวจักรพรรดิ (ปรับลดเพราะเงาไม่จำกัดจำนวน) · ค่ามานาฟื้นเงาอัตโนมัติ
export const EXTRACT_TRY = 3;                                                   // ผูกเงาได้ศพละกี่ครั้ง
export const SHADE_HP = 1.5, SHADE_DMG = 1.2, SHADE_REVIVE_T = 6, SHADE_KEEP = 0.2;
export const reviveCost = u => Math.round(5 + (u.lv || 1) * 0.15);
// เงาเลเวลขึ้นตามจักรพรรดิ: เลเวลเงา = เลเวลตอนสกัด หรือเลเวลร่าง − 5 แล้วแต่อันไหนสูงกว่า
export const shadeLv = (a, lvl) => Math.max(1, lvl || 1, a.hero ? a.hero.lvl - 5 : 1);
const citizenStats = (a, q) => shadeStats(a, q.shade, q.lvl, q.elite);
function shadeStats(a, kind, lvl, elite) {
  const p = a.hero, def = MONSTERS[kind] || MONSTERS.skeleton, L = shadeLv(a, lvl), k = 0.85 * (elite ? 1.4 : 1);
  return { lv: L, max: Math.round(Math.min(maxHp(a, p) * SHADE_HP, def.hp * HARD_HP * (1 + 0.35 * (L - 1)) * lvHp(L) * k)), dmg: Math.min(power(a, p) * SHADE_DMG, def.dmg * HARD_DMG * (1 + 0.3 * (L - 1)) * lvDmg(L) * k), speed: (def.speed || 2.5) + 1 };
}
export function shadeSync(a) {
  const p = a.hero; if (!p || !PATHS[p.nation] || PATHS[p.nation].id !== "shadow") return 0;
  const live = new Map(); for (const q of a.sim.people) if (q.alive && q.nation === p.nation && q.shade && q !== p) live.set(q.id, q);
  for (let i = a.army.length - 1; i >= 0; i--) { const u = a.army[i]; if (u.pid === undefined) continue; const q = live.get(u.pid);
    if (!q) { a.army.splice(i, 1); for (let j = a.allies.length - 1; j >= 0; j--) if (a.allies[j].src === u) a.allies.splice(j, 1); continue; }
    Object.assign(u, citizenStats(a, q)); u.name = q.name; live.delete(u.pid); }
  for (const u of a.army) if (u.sum === "shadow" && u.pid === undefined) { const st = shadeStats(a, u.kind, u.lvl0, u.elite); u.max = st.max; u.dmg = st.dmg; u.lv = st.lv; }
  for (const al of a.allies) if (al.src && al.src.sum === "shadow") { const mx = Math.round(al.src.max * (al.bk || 1)), dg = al.src.dmg * (al.dk || 1); if (al.max !== mx || al.dmg !== dg) { const f = al.hp / al.max; al.max = mx; al.hp = Math.max(1, Math.round(mx * f)); al.dmg = dg; } }
  // เงาส่วนตัวชนิดเดียวกันที่ยังไม่ผูก (เช่น เซฟเก่าที่เงาเดียวกันเป็นทั้งเงาส่วนตัวและประชาชน) ผูกกับคนในเมืองแทนการสร้างซ้ำ
  const free = a.army.filter(u => u.sum === "shadow" && u.pid === undefined); let n = 0;
  for (const [id, q] of live) {
    const kind = MONSTERS[q.shade] ? q.shade : "skeleton", j = free.findIndex(u => u.kind === kind);
    if (j >= 0) { const u = free.splice(j, 1)[0]; Object.assign(u, citizenStats(a, q)); u.pid = id; u.name = q.name; continue; }
    a.army.push({ sum: "shadow", kind, name: q.name, ...citizenStats(a, q), tint: "shadow", pid: id, in: true }); n++;
  }
  return n;
}
// เงาที่เพิ่งสกัดได้กลายเป็นประชาชนแล้ว: ผูกทหารตัวนั้นกับคนในเมือง (ถ้าระบบซิงก์สร้างตัวซ้ำไว้ก่อน ลบตัวซ้ำ)
export function shadeLink(a, u, pid) {
  if (!u || pid === undefined) return; u.pid = pid;
  for (let i = a.army.length - 1; i >= 0; i--) { const o = a.army[i]; if (o !== u && o.pid === pid) { a.army.splice(i, 1); for (let j = a.allies.length - 1; j >= 0; j--) if (a.allies[j].src === o) a.allies.splice(j, 1); } }
}
// ส่งเงากลับเมืองไม่สำเร็จ และกองทัพเงาส่วนตัวเต็ม: เงาตัวนั้นสลายไป
export function shadeDrop(a, u) {
  if (!u || u.pid !== undefined || sumLeft(a, "shadow") >= 0) return false;
  const i = a.army.indexOf(u); if (i >= 0) a.army.splice(i, 1); for (let j = a.allies.length - 1; j >= 0; j--) if (a.allies[j].src === u) a.allies.splice(j, 1); return true;
}
// ผู้ปลุกวิญญาณ: ค่าคงที่ของชุดราชันแห่งความตาย
export const NECRO = { raiseR: 8, raiseCd: 2, raiseMp: 0.02, cmdK: 1.5, reviveT: 20, revMp: 0.01, perSol: 0.01, solMax: 0.3, solR: 15,
  spear: { len: 20, w: 1.0, k: 3.2, v: 45 }, hand: { len: 10, arc: 0.6, n: 10, k: 3, cc: 1, boss: 0.4, at: 0.45 }, swap: { r: 40, boom: 3, k: 1.5, buff: 0.3, t: 5, br: 6 },
  legion: { r: 20, t: 8, k: 0.5 }, realm: { r: 15, t: 15, k: 0.5, end: 5 } };
// ศพลุกเป็นทหารวิญญาณแรงเต็ม (ศพบอส = แม่ทัพ แรง 1.5 เท่า เพดานสูงขึ้นตาม)
function soulRise(a, c) {
  const nm = (MONSTERS[c.kind] || MONSTERS.skeleton).name;
  return recruit(a, "undead", c, 1, c.boss ? `แม่ทัพวิญญาณ${nm}` : `ทหารวิญญาณ${nm}`, "undead", c.boss ? NECRO.cmdK : 1);
}
// ปุ่มปลุกศพแยก (ผู้ปลุกวิญญาณ/ชาวเงา): พัก 2 วิ กินมานา 2% ของหลอด
export function raiseBtn(a) {
  const p = a.hero; if (!p || a.form) return false; const P = PATHS[p.nation]; if (!P || !P.raise || a.rzCd > 0) return false;
  const cost = Math.max(3, Math.round(manaMax(a.bag, p.lvl) * NECRO.raiseMp)); if (a.mp < cost) { if (!(a.mpSay > a.now)) { a.mpSay = a.now + 1.2; say(a, p.x, p.y - 2.3, "มานาไม่พอ", "#7fb8ff"); } return false; }
  if (!pathSkill(a, 0, P.raise)) return false;
  a.mp -= cost; a.rzCd = P.raise.cd || NECRO.raiseCd; return true;
}
function recruit(a, sum, c, k, name, tint, boost = 1) {          // ลูกน้องจากศพ: แรงตามตอนมีชีวิต แต่ไม่เกินเพดานเทียบกับตัวจักรพรรดิ (กันบอสโลกกลายเป็นลูกน้อง)
  const p = a.hero, def = MONSTERS[c.kind] || MONSTERS.skeleton;
  const u = { sum, kind: MONSTERS[c.kind] ? c.kind : "skeleton", name, max: Math.round(Math.min(maxHp(a, p) * 1.5, c.max * k)), dmg: Math.min(power(a, p) * 0.8, c.dmg * k), speed: (def.speed || 2.5) + 1, tint };
  if (sum === "shadow") { u.lvl0 = c.lvl || 1; u.elite = !!c.elite; const st = shadeStats(a, u.kind, u.lvl0, u.elite); u.lv = st.lv; u.max = Math.round(Math.min(maxHp(a, p) * SHADE_HP, Math.max(u.max, st.max))); u.dmg = Math.min(power(a, p) * SHADE_DMG, Math.max(u.dmg, st.dmg)); }
  if (boost !== 1) { u.max = Math.round(u.max * boost); u.dmg *= boost; u.cmd = true; }
  a.army.push(u); if (sum === "shadow" && shadesOut(a) >= shadeField(a)) { u.in = true; return { src: u }; }      // สนามเต็ม: เงาใหม่เข้าร่างไปก่อน
  return fieldUnit(a, u, c.x, c.y);
}
function armyLoss(a) {                               // ร่างตาย: ลูกน้องที่อยู่ในสนามสูญไปครึ่งหนึ่ง (ทหารเงาแค่ล้ม ฟื้นได้ด้วยคืนเงา)
  const live = a.army.filter(u => !u.dead && !u.in);
  for (let k = 0; k < Math.ceil(live.length / 2); k++) { const u = live[k]; if (u.sum === "shadow") { u.dead = true; u.deadAt = a.now; } else a.army.splice(a.army.indexOf(u), 1); }
}
// เผาป่าและสิ่งก่อสร้างของประเทศอื่นในวง (ผ่านตัวจำลองโลก จึงเห็นกันทุกคน)
function scorch(a, x, y, r, dmg) {
  if (a.cave || !a.hero) return;
  if (a.onBurn) a.onBurn(x, y, r);
  if (a.order !== "attack") return;                 // บ้านของคนอื่นไหม้เฉพาะตอนสั่งบุก
  for (const b of a.sim.buildings) if (b.nation !== a.hero.nation && b.type !== "gone" && !b.broken && b.type !== "capital" && Math.hypot(b.x + 0.5 - x, b.y + 0.5 - y) < r + 0.6) a.razeAcc[b.id] = (a.razeAcc[b.id] || 0) + Math.round(dmg);
}
// โจมตีทุกตัวในวง (cx, cy, r) ถ้าให้ arc มาด้วยจะนับเฉพาะตัวที่อยู่ในมุมหน้า
function sweep(a, cx, cy, r, dmg, dir, arc) {
  let n = 0; if (a.ctx && a.ctx.rk && !a.zt) r *= a.ctx.rk;
  for (const m of a.monsters) {
    const dx = m.x - cx, dy = m.y - cy, d = Math.hypot(dx, dy);
    if (m.hp <= 0 || d > r + 0.4) continue;
    if (arc !== undefined && d > 0.5) { let da = Math.atan2(dy, dx) - dir; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > arc) continue; }
    hit(a, m, dmg, d > 0.01 ? dx / d : Math.cos(dir), d > 0.01 ? dy / d : Math.sin(dir)); n++;
  }
  return n;
}
// เป้าที่ใกล้ที่สุด · ถ้าผู้เล่นลากปุ่มสกิลเล็งทิศไว้ (a.aim) เลือกตัวที่อยู่ในกรวยทิศนั้นก่อน
function nearest(a, range) {
  let best = null, bd = range, ab = null, ad = range; const am = a.aim;
  for (const m of a.monsters) {
    if (!(m.hp > 0) || cloaked(a, m)) continue; const dx = m.x - a.hero.x, dy = m.y - a.hero.y, d = Math.hypot(dx, dy);
    if (d < bd) { bd = d; best = m; }
    if (am && d < ad && (d < 0.5 || (dx * am.x + dy * am.y) / d > 0.8)) { ad = d; ab = m; }
  }
  return ab || best;
}
const shoot = (a, ang, dmg, c, kind, cx) => a.shots.push({ x: a.hero.x, y: a.hero.y - 0.4, vx: Math.cos(ang) * c.atk.speed, vy: Math.sin(ang) * c.atk.speed, life: c.atk.range / c.atk.speed, dmg, splash: c.atk.splash || 0, kind, cx: cx || null });

// ท่าเปิดร่างตื่นพลังประจำสาย
// แช่แข็ง: บอสและผู้เฝ้าติดสั้นกว่าปกติ จะได้ไม่ถูกล็อกจนขยับไม่ได้
let FZ = 1;                                          // ตัวคูณเวลาแช่แข็งของผู้เล่นเครื่องนี้ (หัวใจเหมันต์ 1) ตั้งทุกเฟรม
// ภูเขาน้ำแข็งถล่ม (สกิล 4 เอลฟ์น้ำแข็ง): ก้อนน้ำแข็งยักษ์กว้าง 30 ช่องตกจากฟ้า · กลางวงโดนทับล้ม รอบนอกกระเด็น 20 ช่อง · ทิ้งพื้นน้ำแข็ง 20 วินาที
export const RING = { range: 10, front: 4, r: 3.5, cast: 0.3, dmg: 2.2, fz: 1 };      // หนามน้ำแข็ง (สกิล 1 เอลฟ์น้ำแข็ง)
// โลงน้ำแข็งนิรันดร์ (อัลติเอลฟ์น้ำแข็ง): วงเวท 0.6 วิ แล้วขังทุกตัวในวงไว้ในโลงน้ำแข็ง · ในโลงไม่อมตะ เสียเลือดทุก 0.5 วิ
// mob/sum/pl/boss = เวลาติด (มอน/ลูกน้องที่ถูกเสก/ผู้เล่น/บอส) · ผู้เล่นกดปุ่มรัวดิ้นหลุดได้ครั้งละ mash วิ (ติดอย่างน้อย min) · ลูกน้องตัวเก่งหลุดเร็วกว่า (gen)
// ผู้ร่ายตีโลง: แรงขึ้น hitK แต่โลงหลุดเร็วขึ้น cut วิ (ไม่เกินครั้งละ cutGap วิ ตีรัวก็ไม่หลุดทันที) · หมดเวลาโลงแตก ดาเมจ end × (สัดส่วนเวลาที่ติดจริง) และ brk โอกาสกระดูกหัก
export const TOMB = { range: 14, r: 12, cast: 0.6, mob: 8, sum: 15, gen: 7.5, pl: 6, boss: 2.5, min: 2, mash: 0.3, cut: 0.5, cutGap: 0.5, hitK: 1.5, tick: 0.5, dot: 0.01, bossDot: 0.25, end: 3, brk: 0.25 };
// มิติน้ำแข็ง (อัลติน้ำแข็ง): ดึงศัตรูในวงเข้ามิติ ออกไม่ได้ ช้าลงเรื่อย ๆ จนแข็งตัว เสียเลือดต่อเนื่อง · เราตีในมิติแรงขึ้น · หมดเวลามิติแตกระเบิด
export const DIM = { range: 14, r: 12, t: 10, cast: 0.7, slow0: 0.3, slow1: 0.85, tick: 0.5, dot: 0.25, hero: 0.3, end: 4, frz: 1.5, bossFrz: 0.5 };
function dimTick(a, z, dt) {
  if (z.cast > 0) {
    z.cast -= dt; if (z.cast > 0) return;
    for (const m of a.monsters) if (m.hp > 0 && !m.pvp && !m.pyl && Math.hypot(m.x - z.x, m.y - z.y) < z.r) z.ids.push(m.id);
    z.life = DIM.t; a.dim = z; a.events.push({ type: "dimopen", x: z.x, y: z.y, size: 1.5, o: { r: z.r * 16 / 1.5, t: DIM.t } }); return;
  }
  const q = Math.min(1, Math.max(0, 1 - z.life / DIM.t)), sl = DIM.slow0 + (DIM.slow1 - DIM.slow0) * q, tk = (z.tick -= dt) <= 0; if (tk) z.tick = DIM.tick;
  for (let k = z.ids.length - 1; k >= 0; k--) {
    const m = a.monsters.find(o => o.id === z.ids[k]); if (!m || !(m.hp > 0)) { z.ids.splice(k, 1); continue; }
    const dx = m.x - z.x, dy = m.y - z.y, d = Math.hypot(dx, dy), lim = z.r - 0.6; if (d > lim) { m.x = z.x + dx / d * lim; m.y = z.y + dy / d * lim; m.kx = m.ky = 0; }   // ผนังมิติ: ออกไม่ได้
    m.dimS = bossy(m) ? sl * 0.5 : sl; m.dimT = a.now + 0.2;
    if (tk) hit(a, m, z.pw * DIM.dot, 0, 0);
  }
  if (z.life <= 0) {                                   // มิติแตก: ระเบิดน้ำแข็งใส่ทุกตัวที่ติดอยู่ แล้วแช่แข็ง
    for (const id of z.ids) { const m = a.monsters.find(o => o.id === id); if (!m || !(m.hp > 0)) continue; hit(a, m, z.pw * DIM.end, 0, 0); if (m.hp > 0) { m.frozen = 0; freeze(m, bossy(m) ? DIM.bossFrz : DIM.frz); } }
    a.events.push({ type: "dimbreak", x: z.x, y: z.y, size: 1.5, o: { r: z.r * 16 / 1.5 } }); if (a.dim === z) a.dim = null;
  }
}
function tombTick(a, z, dt) {
  if (z.cast > 0) {
    z.cast -= dt; if (z.cast > 0) return;
    for (const m of a.monsters) {
      if (!(m.hp > 0) || m.pyl || Math.hypot(m.x - z.x, m.y - z.y) >= z.r) continue;
      if (m.pvp) { m.pvpTomb = [+z.x.toFixed(1), +z.y.toFixed(1), z.r, Math.round(z.pw * TOMB.end)]; m.tomb = a.now + TOMB.pl; m.tombS = a.now; m.tombMax = TOMB.pl; continue; }
      const d = bossy(m) ? TOMB.boss : m.sumd ? TOMB.sum : TOMB.mob;
      m.tomb = a.now + d; m.tombS = a.now; m.tombMax = d; m.tombPw = z.pw; m.tombT = TOMB.tick; m.wind = 0; z.ids.push(m.id);
    }
    z.life = TOMB.sum + 1; if (!z.ids.length) z.life = 0.8; return;
  }
  for (let k = z.ids.length - 1; k >= 0; k--) {
    const m = a.monsters.find(q => q.id === z.ids[k]);
    if (!m || !(m.hp > 0) || !m.tomb) { z.ids.splice(k, 1); continue; }
    if (m.tomb > a.now) {
      m.cc = Math.max(m.cc || 0, 0.1); m.wind = 0; m.kx = m.ky = 0; m.tombT -= dt; if (m.tombT > 0) continue; m.tombT = TOMB.tick;
      const d = Math.max(1, Math.round(bossy(m) ? m.tombPw * TOMB.bossDot : m.max * TOMB.dot));
      if (m.hp > d) { m.hp -= d; a.dealt += d; m.flash = 0.06; } else { a.tombHit = true; hit(a, m, d, 0, 0); a.tombHit = false; }
      continue;
    }
    const served = Math.min(1, Math.max(0, (m.tomb - m.tombS) / m.tombMax)); m.tomb = 0; z.ids.splice(k, 1);
    a.events.push({ type: "tombbreak", x: m.x, y: m.y - 0.85, size: 2.2 });
    a.tombHit = true; hit(a, m, Math.max(1, m.tombPw * TOMB.end * served), 0, 0); a.tombHit = false; boneBreak(a, m, TOMB.brk);
  }
  if (!z.ids.length) z.life = Math.min(z.life, 0.8);
}
// โดนโลงน้ำแข็งของผู้เล่นอื่น (เครื่องเราตัดสิน): ตัวเราในวงติด 6 วิ ดิ้นหลุดได้ · ลูกน้องเราในวงติด 15 วิ (ขุนพลหลุดเร็วกว่า)
export function tombHit(a, x, y, r, burst) {
  const p = a.hero; if (!p || ![x, y, r, burst].every(Number.isFinite)) return;
  if (Math.hypot(p.x - x, p.y - y) < r) { a.tomb = a.now + TOMB.pl; a.tombS = a.now; a.tombMax = TOMB.pl; a.tombB = Math.max(0, burst); a.tombT = TOMB.tick; a.tombK = true; say(a, p.x, p.y - 2.6, "ติดโลงน้ำแข็ง! กดปุ่มรัวๆ เพื่อดิ้นหลุด", "#bfeaff", 2.5); }
  for (const u of a.allies) if (u.hp > 0 && Math.hypot(u.x - x, u.y - y) < r) { const d = u.gen !== undefined ? TOMB.gen : TOMB.sum; u.tomb = a.now + d; u.tombS = a.now; u.tombMax = d; u.tombT = TOMB.tick; }
}
// ผู้ร่ายตีตัวเราตอนอยู่ในโลง: โลงหลุดเร็วขึ้น
export function tombCut(a, n) { if (a.tomb > a.now && n > 0) a.tomb = Math.max(a.now + 0.05, a.tomb - TOMB.cut * Math.min(n, 20)); }
export const BERG = { range: 14, front: 8, r: 15, core: 5, fall: 1.2, push: 20, pushT: 0.5, down: 1.5, hitC: 4, hitO: 2, life: 20, tick: 0.5, dot: 0.005, slow: 0.65, atk: 1.1, hp: 0.03 };
const bossy = m => !!(m.inst || m.beast || BOSSY[m.kind]);
function bergTick(a, z, dt) {
  const p = a.hero;
  if (z.fall > 0) {                                  // ยังตกอยู่: ครบเวลาแล้วกระแทกพื้นครั้งเดียว
    z.fall -= dt; if (z.fall > 0) return;
    a.events.push({ type: "bergland", x: z.x, y: z.y, size: z.r }); z.tick = BERG.tick;
    for (const m of a.monsters.slice()) {
      if (!(m.hp > 0) || m.pyl) continue; const dx = m.x - z.x, dy = m.y - z.y, d = Math.hypot(dx, dy); if (d >= z.r) continue;
      const core = d < BERG.core, hv = heavy(m); hit(a, m, z.pw * (core ? BERG.hitC : BERG.hitO), 0, 0); if (!(m.hp > 0)) continue;
      if (m.pvp) { if (!core) m.pvpKb = [dx / d * BERG.push, dy / d * BERG.push]; continue; }
      m.wind = 0;
      if (core) { m.cc = Math.max(m.cc || 0, BERG.down * (hv ? 0.4 : 1)); if (!hv) m.st = { k: "down", t: BERG.down, id: z.cx ? z.cx.id : 0, fin: 0 }; }
      else if (!hv) { m.psx = dx / d * BERG.push / BERG.pushT; m.psy = dy / d * BERG.push / BERG.pushT; m.psT = BERG.pushT; m.cc = Math.max(m.cc || 0, BERG.pushT + 0.3); }
    }
    return;
  }
  const tk = z.tick <= 0; if (tk) z.tick = BERG.tick;      // พื้นน้ำแข็ง: ช้าลง 35% · ทุก 0.5 วินาทีเสียเลือด 0.5% ของเลือดสูงสุด (บอสไม่โดนดาเมจนี้)
  for (const m of a.monsters.slice()) {
    if (!(m.hp > 0) || m.pyl || Math.hypot(m.x - z.x, m.y - z.y) >= z.r) continue;
    if (m.pvp) { m.pvpIce = 1; if (tk) m.pvpDmg = (m.pvpDmg || 0) + Math.max(1, Math.round((m.max || 100) * BERG.dot)); continue; }
    m.iceS = a.now + 0.3; if (!tk || bossy(m)) continue;
    const d = Math.max(1, Math.round(m.max * BERG.dot)); if (m.hp > d) { m.hp -= d; a.dealt += d; m.flash = 0.08; } else hit(a, m, d, 0, 0);
  }
  if (p && Math.hypot(p.x - z.x, p.y - z.y) < z.r) a.iceF = a.now + 0.3;      // ผู้ร่ายยืนในวง: ทุกการโจมตีแรงขึ้น 10% + 3% ของเลือดสูงสุดตัวเอง
}
// โดนสกิลของผู้เล่นอื่น: กระเด็นไปตามแรงกระแทก / เดินช้าลง 35% บนพื้นน้ำแข็งของเขา
export function shove(a, dx, dy) { if (!a.hero || !Number.isFinite(dx) || !Number.isFinite(dy)) return; a.shv = { x: dx / BERG.pushT, y: dy / BERG.pushT, t: BERG.pushT }; }
export function iceSlow(a) { a.iceSl = a.now + 1.2; }
export const BLIZ = { range: 14, r: 6, air: 1.5 };      // พายุหิมะ (สกิล 3 เอลฟ์น้ำแข็ง): ระยะวาง รัศมีวง เวลาลอย
// ลิ่มน้ำแข็ง (สกิล 2 เอลฟ์น้ำแข็ง): slot = [ถอยหลัง, เยื้องข้าง] ของแต่ละก้อน · order = ลำดับยิง (กลางก่อน)
export const SHARD = { n: 5, range: 12, speed: 26, form: 0.5, gap: 0.085, dmg: 1.12, brk: 0.25, leg: 0.5, arm: 0.7, slot: [[0.7, -1.5], [1.15, -0.8], [1.35, 0], [1.15, 0.8], [0.7, 1.5]], order: [3, 1, 0, 2, 4] };
// กระดูกหัก: ผู้เล่นอื่นส่งไปให้เครื่องเขาตัดสิน (หายด้วยเฝือก) · มอนขาหักเดินช้าลงครึ่งหนึ่ง แขนหักตีเบาลง 30% ไม่หายเอง · บอสกันได้
function boneBreak(a, m, ch) {
  if (!(m.hp > 0) || m.pyl || !(a.rand() < ch)) return;
  if (m.pvp) { m.pvpBrk = (m.pvpBrk || 0) + 1; say(a, m.x, m.y - 2.4, "กระดูกหัก!", "#9fe8ff", 2); return; }
  if (m.inst || m.beast || BOSSY[m.kind]) { say(a, m.x, m.y - 2.4, "บอสต้านทาน", "#b9b4d8"); return; }
  if (a.rand() < 0.5) { if (m.legB) return; m.legB = 1; say(a, m.x, m.y - 2.4, "ขาหัก!", "#9fe8ff", 2); }
  else { if (m.armB) return; m.armB = 1; m.dmg *= SHARD.arm; say(a, m.x, m.y - 2.4, "แขนหัก!", "#9fe8ff", 2); }
  a.events.push({ type: "crit", x: m.x, y: m.y - 0.4, ang: 0 });
}
// โดนลิ่มน้ำแข็งของผู้เล่นอื่น: สุ่มแขนขา 1 ส่วน ถ้ายังปกติอยู่ก็หัก
export function breakBone(a) {
  const p = a.hero; if (!p || !p.alive || !a.fat) return; const b = BD.bodyOf(a.bag), k = BD.PART_IDS[Math.floor(a.rand() * 4) % 4];
  if (b[k] !== 0) return; b[k] = 1; say(a, p.x, p.y - 2.6, `${BD.PARTS[k]}หัก!`, "#ff6a5a", 2); if (a.onBody) a.onBody({ part: k, lv: 1 });
}
function freeze(m, t) { if (m.pvp || m.pyl) return; m.frozen = Math.max(m.frozen || 0, t * FZ * (BOSSY[m.kind] || m.beast || m.inst ? 0.4 : 1)); }
// ชุดเครื่องมือที่ส่งให้ตำราเผ่า (book.js) ใช้สร้างผลของท่าใหม่โดยไม่ต้องแก้ไฟล์นี้
const isBoss = m => !!(m.inst || BOSSY[m.kind] || (m.beast && (m.beast.world || m.beast.dg !== undefined)));
const TS = { hit, sweep, say, nearest, moveBy, walkable, power, maxHp, addAlly, freeze, M, boss: m => isBoss(m), dual: a => dualPair(a) };   // เครื่องมือของชุดท่าดาบ (sword.js)
const K = { mpMax: (a, p) => manaMax(a.bag, p.lvl), BLD: (a, id, n) => BLD(a, id, n), SHADOW: BK.SHADOW, gensOf, genMove, genSync, shadeHome, soulRise, NECRO, roarSums, hit, sweep, addAlly, recruit, fieldUnit, freeze, say, nearest, moveBy, walkable, power, maxHp, isBoss, sumLeft, formOpen, scorch };
// สถานะจากสกิล (หน้าต่างคอมโบ ST_TIME วินาที) · cc = ขยับไม่ได้ (บอส 40% · มีช่วงกันติดซ้ำ · ไม่ใช้กับผู้เล่น)
function setSt(a, m, cx, dmg) {
  const dK = 1 + SF(a).dur, s = m.st; if (s && s.id === cx.id) s.t = ST_TIME * dK; else m.st = { k: cx.st, t: ST_TIME * dK, id: cx.id, fin: 0 };
  if (cx.cc > 0 && !m.pvp && !(m.ccImm > a.now)) { const t = cx.cc * (BOSSY[m.kind] || m.beast || m.inst ? 0.4 : 1); m.cc = Math.max(m.cc || 0, t); m.ccImm = a.now + t + 1; }
  const el = SR(a, "elem"), dk = cx.st === "burn" || cx.st === "poison" || cx.st === "curse";
  if (el && dk && !m.pvp && m.st) m.st.t = ST_TIME * dK * (1 + 0.25 * el);              // ธาตุคงทน: สถานะอยู่นานขึ้น
  if ((cx.w || cx.dot) && !m.pvp && (cx.st === "burn" || cx.st === "poison")) m.dot = { t: 3 * dK * (1 + 0.25 * el), tk: 1, d: Math.max(1, dmg * 0.2) * ((cx.st === "poison" && BLD(a, "plague", 1)) || (cx.st === "burn" && BLD(a, "fire", 1)) ? 1.15 : 1) };
}
// ท่าปิดคอมโบ: ครั้งแรกที่สกิลอาวุธโดนตัวที่ติดสถานะ · คืนตัวคูณดาเมจเพิ่ม
function finisher(a, m, st, dmg) {
  st.fin = 1; const S = STATUS[st.k], p = a.hero, pv = m.pvp;
  say(a, m.x, m.y - 2.3, `${S.fin}!`, S.color); a.finT = a.now + 1.4; a.finName = S.fin; a.events.push({ type: "blast", x: m.x, y: m.y - 0.3, size: 1.3 });
  if (st.k === "frozen" || st.k === "burn") { a.proc = true; for (const o of a.monsters) if (o !== m && o.hp > 0 && Math.hypot(o.x - m.x, o.y - m.y) < 2.6) hit(a, o, dmg * 0.5, 0, 0); a.proc = false; a.events.push({ type: st.k === "frozen" ? "frost" : "firestorm", x: m.x, y: m.y, size: 2.6 }); return pvpK(1.2, pv); }
  if (st.k === "air") { if (!pv) m.cc = (m.cc || 0) + 0.6; return pvpK(1.15, pv); }
  if (st.k === "poison") { if (m.dot && (m.dot.x || 0) < 2) { m.dot.d *= 2; m.dot.x = (m.dot.x || 0) + 1; } return pvpK(1.15, pv); }
  if (st.k === "curse") { if (p) p.hp = Math.min(maxHp(a, p), p.hp + Math.round(dmg * (pv ? 0.15 : 0.3))); return pvpK(1.15, pv); }
  return pvpK(1.2, pv);                              // ตรึง ล้ม มึน: ตีซ้ำแรงขึ้น
}
// ใช้สกิลต่างท่ากันภายใน 3 วินาที ขั้นคอมโบเพิ่ม (สลับอาวุธก็นับ)
function chainStep(a, key) { const c = a.chain; if (a.now - c.t < 3) { if (c.last !== key) c.step = Math.min(CHAIN_K.length - 1, c.step + 1); } else c.step = 0; c.t = a.now; c.last = key; }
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
const FORM_ATK = { beast: { kind: "melee", range: 1.9, arc: 1.2, cd: 0.3 }, dragon: { kind: "beam", range: 8, arc: 1.0, cd: 0.55 } };
// ร่างราชันย์มังกร (คนผสมมังกร): เน้นไฟและลำแสง · fk = ไฟแรงขึ้น 20% (ติดตัว) · ตัวที่โดนเกราะหลอม 5 วิ · ท่า 2–4 ทลายภูมิประเทศ (คำสั่ง raze: ป่า ภูเขา อาคารประเทศอื่นพังเป็นซาก)
export const DFORM = {
  fk: 1.2, arm: 5, atk: { len: 8, w: 1.1, k: 1 },
  bolt: { len: 15, n: 3, gap: 0.12, w: 1.2, k: 1.5 },
  swallow: { charge: 0.8, len: 40, w: 2.5, k: 6, rz: 3 },
  rain: { up: 0.4, n: 12, dur: 2, r: 15, pr: 2.5, k: 2 },
  sky: { charge: 1, len: 60, w: 4, arc: 2.094, dur: 3, tick: 0.5, k: 4, rz: 4 },
};
// ปากของร่างราชันย์มังกร (ภาพ beastart dragonL สูง 78 ปากที่ (37, 24) · ตัวเกมวาดใหญ่ 1.15 + ขั้นร่าง × 0.004 เท่า) · ลำแสงออกจากตรงนี้
const dScale = a => (1.15 + dragonLv(a.bag) * 0.004) * (a.buff.dheart > 0 ? 1.3 : 1);
export function dMouth(a, h, d) { const q = dScale(a) / 16, sx = Math.cos(d) < 0 ? -1 : 1; return { x: h.x + sx * 7 * q + Math.cos(d) * 0.3, y: h.y - 54 * q - 0.4 + Math.sin(d) * 0.2 }; }
// ลำแสงตรง: โดนทุกตัวในแนว (ครั้งเดียวต่อชุด done) และเกราะหลอม
function beamHit(a, ox, oy, ux, uy, len, w, dmg, done) {
  let n = 0;
  for (const m of a.monsters) { if (!(m.hp > 0) || m.pyl || (done && done.has(m))) continue; const dx = m.x - ox, dy = m.y - oy, al = dx * ux + dy * uy;
    if (al < -0.6 || al > len + 0.5 || Math.abs(dx * -uy + dy * ux) > w) continue; if (done) done.add(m); hit(a, m, dmg, ux, uy); if (m.hp > 0) m.dArm = Math.max(m.dArm || 0, a.now + DFORM.arm); n++; }
  return n;
}
const razeLine = (a, ox, oy, ux, uy, len, r, step) => { if (!a.onScour || a.cave) return; for (let d = step / 2; d <= len; d += step) a.onScour(ox + ux * d, oy + uy * d, r); };
// ตีปกติโดนศัตรู: คืนมานาตามความถี่การตี (ร่างแปลงไม่ได้คืน)
function atkRefund(a, cd) { const p = a.hero; if (!p || a.form === "dragon") return; a.mp = Math.min(manaMax(a.bag, p.lvl), a.mp + atkMp(p.lvl, cd)); }
// อาวุธตำนาน: ระยะ/มุมของตีปกติ · หอกแทงทะลุแถว · ธนูสายฟ้าเด้ง
const legK = (k, LG) => (!LG ? k : { ...k, range: k.range * (1 + (LG.range || 0)), arc: k.arc ? k.arc * (1 + (LG.arc || 0)) : k.arc });
function legAtk(a, p, LG, k, dir, pw, tgt) {
  if (LG.pierce && k.kind !== "shot") {
    let n = 0; for (const m of a.monsters) { if (m.hp <= 0 || m.pvp || m.pyl) continue; const dx = m.x - p.x, dy = m.y - p.y, d = Math.hypot(dx, dy) || 1; let da = Math.abs(Math.atan2(dy, dx) - dir); if (da > Math.PI) da = 2 * Math.PI - da;
      if (d > k.range && d <= k.range * 2 && da < 0.4) { hit(a, m, pw * 0.8, dx / d, dy / d); n++; } }
    if (n) a.events.push({ type: "slash", x: p.x + a.face.x * k.range, y: p.y - 0.4 + a.face.y * k.range, ang: dir, size: k.range * 2 });
  }
  if (LG.chain && (a.lgC = (a.lgC || 0) + 1) % LG.chain === 0) {
    const o = tgt || p, L = a.monsters.filter(m => m !== tgt && m.hp > 0 && !m.pvp && !m.pyl && Math.hypot(m.x - o.x, m.y - o.y) < 6).sort((x, y) => Math.hypot(x.x - o.x, x.y - o.y) - Math.hypot(y.x - o.x, y.y - o.y)).slice(0, 3);
    if (L.length) { a.proc = true; for (const m of L) { hit(a, m, pw * 0.6, 0, 0); a.events.push({ type: "blast", x: m.x, y: m.y - 0.3, size: 0.5 }); } a.proc = false; say(a, o.x, o.y - 2, "สายฟ้าเด้ง!", "#ffe45c"); }
  }
}
function attack(a) {
  if (!a.form && !BD.armOK(a.bag)) { a.atkCd = 0.6; if (!(a.bdSay > a.now)) { a.bdSay = a.now + 2; say(a, a.hero.x, a.hero.y - 2.2, BD.anyArm(a.bag) ? "แขนที่ถืออาวุธใช้ไม่ได้ สลับมือในเมนูร่างกาย" : "แขนใช้ไม่ได้ทั้งสองข้าง", "#ff9a8a"); } return; }
  a.el = a.buff.awake > 0 ? PATH_EL[a.hero.nation] : null; a.mounted = false;
  const p = a.hero, c = CLASSES[p.cls], k0 = a.form ? FORM_ATK[a.form] : c.atk, hm0 = M(a, p), sp = hm0.sp || {}, LG = a.form ? null : legFx(a.bag), k = legK(sp.reach && !a.form ? { ...k0, range: k0.range * (1 + sp.reach) } : k0, LG), tgt = nearest(a, k.kind === "shot" ? k.range : k.range + 1.2);
  if (tgt) { const d = Math.hypot(tgt.x - p.x, tgt.y - p.y) || 1; a.face.x = (tgt.x - p.x) / d; a.face.y = (tgt.y - p.y) / d; }
  const dir = Math.atan2(a.face.y, a.face.x);
  const wL = a.form ? 0 : BL.wmLv(H(a.bag), p.cls);
  const nthK = LG && LG.nth && (a.lgN = (a.lgN || 0) + 1) % LG.nth === 0 ? 1.6 : 1;     // ดาบอัศวินศิลา: ตีครั้งที่ 5 ทะลวงเกราะ
  a.atkCd = k.cd * BL.wmSpd(wL) / Math.max(1, hm0.atkSpd) / (1 + ((LG && LG.aspd) || 0)); a.swing = 0.2; a.calm = 0;
  { const fc = fatC(a, "atk"); if (a.st >= fc) a.st -= fc; else { a.st = 0; a.atkCd *= 2; } }      // ความเหนื่อย: หมดแรงแล้วตีช้าลงครึ่งหนึ่ง
  if (!tgt && !a.cave && a.onBld && a.order === "attack") {   // ไม่มีศัตรูในระยะ + สั่ง "บุก" อยู่: ฟันสิ่งก่อสร้างของประเทศอื่นที่อยู่ตรงหน้า (เดินผ่านเฉยๆ ไม่พัง)
    let best = null, bd = (k.kind === "shot" ? Math.min(5, k.range) : k.range + 1.4);
    for (const b of a.sim.buildings) { if (b.nation === p.nation || b.type === "gone" || b.broken || b.type === "capital") continue; const d = Math.hypot(b.x + 0.5 - p.x, b.y + 0.5 - p.y); if (d < bd) { bd = d; best = b; } }
    if (best) { const d = Math.hypot(best.x + 0.5 - p.x, best.y + 0.5 - p.y) || 1; a.face.x = (best.x + 0.5 - p.x) / d; a.face.y = (best.y + 0.5 - p.y) / d; const dmg = Math.round(power(a, p) * (1 + (sp.cleave || 0))); a.onBld(best, dmg); say(a, best.x + 0.5, best.y - 0.4, String(dmg), "#ffcf8a"); a.events.push({ type: "hit", x: best.x + 0.5, y: best.y + 0.2, ang: Math.atan2(a.face.y, a.face.x) }); }
  } else if (!tgt && !a.cave && a.onBld && a.now - (a.bldHint || -99) > 25 && a.sim.buildings.some(b => b.nation !== p.nation && b.type !== "gone" && Math.hypot(b.x + 0.5 - p.x, b.y + 0.5 - p.y) < 2.2)) {
    a.bldHint = a.now; say(a, p.x, p.y - 1.6, "ไม่ตีบ้านคนอื่น (สั่งทหาร \"บุก\" ก่อนถ้าจะโจมตี)", "#ffd27a");
  }
  a.combo = (a.combo || 0) + 1;
  if (tgt && a.buff.unseal > 0) BK.unsealWave(a, K, p, dir);                                          // ปลดผนึกราชัน (ชาวเงา): คลื่นดาบเงาทุกครั้งที่ 4
  let fin = false;                                                                                  // ตีปกติเป็นชุด: จังหวะสุดท้ายแรง กว้าง ผลักศัตรู (ถือสองมือใช้ชุด 6 ของตัวเอง)
  const dw = !a.form && dualOn(a);
  if (!a.form && !dw) { a.ac = a.now - a.acT < BL.COMBO_GAP ? a.ac + 1 : 1; a.acT = a.now; if (a.ac >= BL.comboLen(p.cls)) { a.ac = 0; fin = true; } }
  const big = sp.combo && a.combo % 4 === 0, pw = power(a, p) * nthK * (big ? sp.combo : 1) * (fin ? BL.comboFin(wL) * (1 + 0.14 * SR(a, "combo")) : 1);                 // ถุงมือ: ครั้งที่ 4 แรงพิเศษ
  if (nthK > 1) say(a, p.x, p.y - 1.9, "ทะลวงเกราะ!", "#e0d8c0");
  if (big) { say(a, p.x, p.y - 1.9, "หมัดพายุ!", "#ffe27a"); a.events.push({ type: "blast", x: p.x + a.face.x * 1.2, y: p.y - 0.3 + a.face.y * 1.2, size: 0.9 }); }
  const W = !a.form && a.bag.eq ? a.bag.eq.weapon : null, E = BL.elOf(W), eh = E && a.rand() < BL.elChance(W);          // อาวุธธาตุ: มีโอกาสใส่สถานะของธาตุ
  const ps = !eh && !a.form && a.rand() < hm0.F.stc ? PATH_ST[p.nation] : null, hv = fin && MS(a, "str", 0);   // ประสาทสัมผัส: ติดสถานะประจำสาย · หมัดหนัก: จังหวะสุดท้ายทำให้ล้ม
  const acx = fin || eh || ps ? { id: ++a.castN, kb: fin ? 1 : 0, st: eh ? E.st : ps || (hv ? "down" : undefined), cc: eh ? E.cc : hv ? 0.5 : 0, dot: eh ? 1 : 0 } : null;
  a.ctx = acx;
  if (k.kind === "beam") {                         // ร่างราชันย์มังกร: โจมตีปกติเป็นลำไฟสั้นจากปาก ทะลุทุกตัวในแนว
    const D = DFORM.atk, ux = Math.cos(dir), uy = Math.sin(dir), o = dMouth(a, p, dir);
    beamHit(a, p.x, p.y, ux, uy, D.len, D.w, pw * D.k * DFORM.fk, null); a.events.push({ type: "dfbeam", x: o.x, y: o.y, size: 0.45, ang: dir, o: { len: D.len * 16 / 0.45, on: 0.25 } });
  } else if (k.kind === "shot") { shoot(a, dir, pw, c, p.cls, acx); a.shots[a.shots.length - 1].ba = k.cd; if (fin) { shoot(a, dir + 0.16, pw * 0.5, c, p.cls, acx); shoot(a, dir - 0.16, pw * 0.5, c, p.cls, acx); } }
  else { const R = fin ? k.range * 1.15 : k.range; if (sweep(a, p.x, p.y, R, pw, dir, fin ? k.arc * 1.4 : k.arc) && !a.form) atkRefund(a, k.cd); a.events.push({ type: "slash", x: p.x + a.face.x * 0.8, y: p.y - 0.4 + a.face.y * 0.8, ang: dir, size: R }); }
  a.ctx = null;
  if (!a.form) SW.ssBasic(a, pw, dir, TS, (ang, dmg, rng, st) => { a.ctx = { id: ++a.castN, st, cc: 0, dot: st ? 1 : 0 }; wshot(a, ang, dmg, { r: rng, pierce: 1 }, "wave"); a.ctx = null; });
  if (LG) legAtk(a, p, LG, k, dir, pw, tgt);
  if (fin) { a.finHit = a.now; a.events.push({ type: "blast", x: p.x + a.face.x * 1.3, y: p.y - 0.3 + a.face.y * 1.3, size: 0.8 }); }
  if (eh) a.events.push({ type: "blast", x: p.x + a.face.x * 1.1, y: p.y - 0.3 + a.face.y * 1.1, size: 0.5 });
  if (dw) {                                                                                        // ถือสองมือ: มือรองฟันซ้ำตามทันที
    {
      // แรงฟันซ้ำมือรอง 10% (ค่าพลังมือรองนับเต็มแล้ว) · วัดรอบ 6A-1: ถือสองมือแรงกว่ามือเดียวราว +40%
      const f = 0.1 * (1 + (sp.fang || 0)), d2 = dir + (a.combo % 2 ? 0.35 : -0.35);
      a.seq.push({ t: 0.09, cx: null, f: () => { const h = a.hero; if (!h) return; sweep(a, h.x, h.y, k.range, pw * f, d2, k.arc); a.events.push({ type: "slash", x: h.x + a.face.x * 0.8, y: h.y - 0.4 + a.face.y * 0.8, ang: d2 + Math.PI * 0.15, size: k.range * 0.9 }); } });
      if (dualPair(a)) a.atkCd *= 0.94;                // ดาบสั้นทั้งสองมือ: ฟันเร็วขึ้นอีก 6%
    }
    // ท่าพิเศษถือสองมือ (ออกเอง): ฟันต่อเนื่องครบ 6 = พายุคมคู่ · เป้าเลือดต่ำกว่า 20% = ปิดฉาก
    if (a.now - (a.dwT === undefined ? -9 : a.dwT) > 2.5) a.dwN = 0; a.dwN = (a.dwN || 0) + 1; a.dwT = a.now;
    if (a.dwN >= 6) { a.dwN = 0; a.seq.push({ t: 0.2, cx: null, f: () => { const h = a.hero; if (!h) return; sweep(a, h.x, h.y, 2.6, pw * 1.6); say(a, h.x, h.y - 2.1, "พายุคมคู่!", "#9fe8ff"); a.events.push({ type: "slash", x: h.x, y: h.y - 0.4, ang: dir + 0.8, size: 2.6 }, { type: "slash", x: h.x, y: h.y - 0.4, ang: dir + 0.8 + Math.PI, size: 2.6 }, { type: "slash", x: h.x, y: h.y - 0.4, ang: dir - 0.8, size: 2.6 }); } }); }
    if (tgt && !tgt.pvp && !tgt.pyl && tgt.hp > 0 && tgt.hp < tgt.max * 0.2 && !(a.exT > a.now)) { a.exT = a.now + 4; const T = tgt;
      a.seq.push({ t: 0.15, cx: null, f: () => { const h = a.hero; if (!h || T.hp <= 0) return; const dx = T.x - h.x, dy = T.y - h.y, q = Math.hypot(dx, dy) || 1; if (q > k.range + 1.5) return; hit(a, T, pw * 2, dx / q, dy / q); say(a, T.x, T.y - 1.9, "ปิดฉาก!", "#ff9a6a"); a.events.push({ type: "slash", x: T.x, y: T.y - 0.4, ang: 0.8, size: 1.4 }, { type: "slash", x: T.x, y: T.y - 0.4, ang: -0.8, size: 1.4 }); } }); }
  }
  if (MS(a, "str", 2) && a.rand() < 0.1) a.seq.push({ t: 0.12, cx: null, f: () => { const h = a.hero; if (!h) return; say(a, h.x, h.y - 1.9, "ฟาดซ้ำ!", "#ffb08a");    // ฟาดซ้ำ
    if (k.kind === "shot") shoot(a, dir, pw * 0.5, c, p.cls); else { sweep(a, h.x, h.y, k.range, pw * 0.5, dir, k.arc); a.events.push({ type: "slash", x: h.x + a.face.x * 0.8, y: h.y - 0.4 + a.face.y * 0.8, ang: dir + 0.5, size: k.range }); } } });
  if (sp.twin && a.rand() < sp.twin) {                                                             // ธนู: ลูกซ้อน
    if (k.kind === "shot") shoot(a, dir + 0.12, pw * 0.6, c, p.cls); else sweep(a, p.x, p.y, k.range, pw * 0.6, dir, k.arc);
    say(a, p.x, p.y - 1.6, "ซ้ำ!", "#9fe8ff");
  }
}

function skill(a) {
  const p = a.hero, c = CLASSES[p.cls], sk = clsDef(p.cls, a.bag), SL = skLv(a.bag, CLS), dmg = power(a, p) * sk.power * skillPower(a.sim.nations[p.nation], CLS) * (sk.type === "heal" || sk.type === "guard" ? 1 : skPow(SL) * M(a, p).skill * mxPow(a.bag, CLS));
  const tgt = nearest(a, Math.max(sk.radius, 7));
  if (tgt && sk.type !== "heal" && sk.type !== "guard" && sk.type !== "spin") { const d = Math.hypot(tgt.x - p.x, tgt.y - p.y) || 1; a.face.x = (tgt.x - p.x) / d; a.face.y = (tgt.y - p.y) / d; }
  const dir = Math.atan2(a.face.y, a.face.x);
  a.skCdB = sk.cd; a.skCdK = skillCd(a.sim.nations[p.nation], CLS) * M(a, p).cd * skCdK(SL); a.skillCd = sk.cd * cdFloor(a.skCdK); a.swing = 0.3; a.calm = 0;
  say(a, p.x, p.y - 1.7, sk.name, "#ffe9a0");
  switch (sk.type) {
    case "spin": sweep(a, p.x, p.y, sk.radius, dmg); a.events.push({ type: "slash", x: p.x, y: p.y - 0.4, ang: dir, size: sk.radius * 1.5 }, { type: "slash", x: p.x, y: p.y - 0.4, ang: dir + Math.PI, size: sk.radius * 1.5 }); break;
    case "slam": sweep(a, p.x + a.face.x * 1.6, p.y + a.face.y * 1.6, sk.radius, dmg); a.events.push({ type: "blast", x: p.x + a.face.x * 1.6, y: p.y + a.face.y * 1.6, size: sk.radius }); break;
    case "punch": sweep(a, p.x, p.y, sk.radius, dmg, dir, 1.0); a.events.push({ type: "blast", x: p.x + a.face.x, y: p.y - 0.3 + a.face.y, size: 1.2 }); break;
    case "guard": a.guard = sk.power; sweep(a, p.x, p.y, sk.radius, dmg * 0.1); if (isRaid(a) && a.onRaid) { a.onRaid("runTaunt"); say(a, p.x, p.y - 2.3, "ยั่วยุ! บอสหันมาหาเรา", "#9fd8ff"); } break;
    case "heal": { if (isRaid(a) && a.onRaid) a.onRaid("runHeal");      // เรด: รักษาทั้งปาร์ตี้
      const amt = Math.round(maxHp(a, p) * sk.power * (a.ctx && a.ctx.mul ? a.ctx.mul : 1) * (1 + SF(a).sup)); p.hp = Math.min(maxHp(a, p), p.hp + amt); say(a, p.x, p.y - 1.2, `+${amt}`, "#7dff9a"); a.events.push({ type: "heal", x: p.x, y: p.y }); break; }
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
  if (sk.tier >= 3) a.seq.push({ t: 0.35, cx: a.ctx, f: () => {          // อาชีพขั้น 3: คลื่นพลังซ้ำรอบตัว (ท่าไม้ตาย)
    const h = a.hero; if (!h) return;
    if (sk.type === "heal") { a.guard = Math.max(a.guard, 0.6); a.events.push({ type: "form", x: h.x, y: h.y, size: 1.4 }); return; }
    sweep(a, h.x, h.y, sk.radius + 1.2, dmg * (sk.type === "guard" ? 0.15 : 0.6)); a.events.push({ type: "blast", x: h.x, y: h.y - 0.3, size: sk.radius + 1.2 });
  } });
}

// สกิลประจำสาย ช่อง i = 0..3 (ร่างอสูร/ร่างมังกรใช้ชุดสกิลของร่าง ระดับร่วมกับช่องเดียวกัน) คืน false ถ้าใช้ไม่สำเร็จ (ไม่เสียมานาและไม่ติดพัก)
function pathSkill(a, i, sk0) {
  const p = a.hero, sk = sk0 || skDef(p.nation, i, a.form, H(a.bag).ul), L = sk0 ? Math.max(1, skLv(a.bag, i)) : skLv(a.bag, i), lvl = p.lvl; if (!sk) return false;
  const base = power(a, p, (NAT_PH[p.nation] || [1, 1])[a.form ? 1 : 0]) * skillPower(a.sim.nations[p.nation], i) * skPow(L) * M(a, p).skill * mxPow(a.bag, i) * bloodSk(a, sk.type);
  const rk = (a.ctx && a.ctx.rk) || 1, bm = (a.ctx && a.ctx.bm) || {};
  const tgt = nearest(a, 9);
  if (tgt) { const d = Math.hypot(tgt.x - p.x, tgt.y - p.y) || 1; a.face.x = (tgt.x - p.x) / d; a.face.y = (tgt.y - p.y) / d; }
  const dir = Math.atan2(a.face.y, a.face.x), fx = a.face.x, fy = a.face.y;
  const near = (x, y, r) => a.corpses.filter(c => Math.hypot(c.x - x, c.y - y) < r);
  const noEx = H(a.bag).noEx || {}, want = (x, y, r) => near(x, y, r).filter(c => !noEx[c.kind]);      // ชนิดที่ตั้งไว้ว่าไม่ปลุก ข้ามไป
  const zone = (type, x, y, r, life, dps, extra) => a.zones.push({ type, x, y, r, life, max: life, dps, tick: 0, ...extra });
  const fail = t => { if (!a.echoing) say(a, p.x, p.y - 1.4, t, "#b9b4d8"); return false; };
  const ev = (type, x, y, size, ang) => a.events.push({ type, x, y, size: size && rk !== 1 && type !== "slash" && type !== "crit" ? size * rk : size, ang });
  const foes = r => a.monsters.filter(m => m.hp > 0 && !m.pyl && Math.hypot(m.x - p.x, m.y - p.y) < r * rk);
  const knock = (m, k) => { if (m.inst || m.beast || BOSSY[m.kind]) return; const dx = m.x - p.x, dy = m.y - p.y, d = Math.hypot(dx, dy) || 1; m.kx = dx / d * k; m.ky = dy / d * k; };
  const c = () => ({ p, sk, i, L, lvl, base, tgt, dir, fx, fy, rk, bm, zone, fail, ev, foes, knock, near, want });   // ส่งให้ท่าในตำรา (book.js)
  a.swing = 0.3; a.calm = 0;
  switch (sk.type) {
    /* ---------- เนโครแมนเซอร์ ---------- */
    case "raise": {                                     // ปุ่มปลุกวิญญาณ (ปุ่มแยก): ศพในระยะ 8 ลุกเป็นทหารวิญญาณ แรงเต็ม · ศพบอสเป็นแม่ทัพ แรง 1.5 เท่า
      const R = NECRO.raiseR, cs = want(p.x, p.y, R); if (!cs.length) return fail(near(p.x, p.y, R).length ? "ศพรอบตัวเป็นชนิดที่ตั้งไว้ว่าไม่ปลุก" : "ไม่มีศพให้ปลุก");
      let n = 0;
      for (const c of cs) {
        if (sumLeft(a, "undead") <= 0) { say(a, c.x, c.y - 0.8, "กองทัพเต็ม (เพิ่ม 1 ตนทุก 5 เลเวล)", "#b9b4d8"); break; }
        a.corpses.splice(a.corpses.indexOf(c), 1); soulRise(a, c); ev("summon", c.x, c.y, 1); n++;
      }
      if (!n) return false; BK.mana(a, 0.01 * n); break;
    }
    case "none": return fail("ช่องนี้ยังว่าง รอท่าใหม่");
    case "drain": { a.dealt = 0; sweep(a, p.x, p.y, 3.4, base * 1.5); const heal = Math.round(a.dealt * 0.5); if (heal) { p.hp = Math.min(maxHp(a, p), p.hp + heal); say(a, p.x, p.y - 1.2, `+${heal}`, "#c79bff"); } ev("drain", p.x, p.y, 3); break; }
    case "boom": {
      const cs = near(p.x, p.y, 7).slice(0, 6 + Math.floor(L / 2)); if (!cs.length) { if (!BK.cast(a, K, c(), "boneboom")) return false; break; }   // ไม่มีศพ: ทหารกระดูกระเบิดตัวเอง
      for (const c of cs) { a.corpses.splice(a.corpses.indexOf(c), 1); sweep(a, c.x, c.y, 2.6, base * 0.8); ev("boom", c.x, c.y, 2.6); }
      BK.mana(a, 0.01 * cs.length); break;
    }
    case "knight": {
      addAlly(a, "golem", "อัศวินมรณะ", p.x + fx * 1.5, p.y + fy * 1.5, 220 + lvl * 30 + L * 40, 18 + lvl * 4 + L * 4, 3.4, 45, "undead");
      for (const c of near(p.x, p.y, 8).slice(0, bm.s_cap ? 8 : 6)) { a.corpses.splice(a.corpses.indexOf(c), 1); const d = MONSTERS[c.kind] || MONSTERS.skeleton; addAlly(a, MONSTERS[c.kind] ? c.kind : "skeleton", `ศพเดิน${d.name}`, c.x, c.y, Math.min(c.max, maxHp(a, p) * 3), Math.min(c.dmg, power(a, p) * 0.4), (d.speed || 2.5) + 1, 30, "undead"); ev("summon", c.x, c.y, 1); }
      ev("boom", p.x, p.y, 3); break;
    }
    /* ---------- เงา ---------- */
    case "extract": {
      const cs = want(p.x, p.y, 5); if (!cs.length) return fail(near(p.x, p.y, 5).length ? "ศพรอบตัวเป็นชนิดที่ตั้งไว้ว่าไม่ผูก" : "ไม่มีเงาให้ผูก");
      for (const c of cs) {
        const base = Math.max(0.05, Math.min(0.95, 0.85 - 0.15 * (c.lvl - p.lvl) + 0.02 * L + (brSum(a.bag, p.nation).s_cap ? 0.15 : 0))), ch = c.boss ? Math.max(0.25, base * 0.6) : base;   // ยิ่งเก่งกว่าเรายิ่งติดยาก · บอสอย่างน้อย 25%
        if (a.rand() > ch) { c.tries = (c.tries || 0) + 1; const left = EXTRACT_TRY - c.tries;     // ผูกเงาได้ศพละ 3 ครั้ง ไม่ติดครบ 3 ครั้ง เงาสลายถาวร
          if (left > 0) say(a, c.x, c.y - 0.8, `ผูกเงาไม่สำเร็จ (โอกาส ${Math.round(ch * 100)}%) เหลืออีก ${left} ครั้ง`, "#b9a8ff");
          else { a.corpses.splice(a.corpses.indexOf(c), 1); say(a, c.x, c.y - 0.8, "ผูกเงาไม่สำเร็จครบ 3 ครั้ง เงาสลายไปแล้ว", "#8a86a8"); ev("dark", c.x, c.y, 1); }
          continue; }
        a.corpses.splice(a.corpses.indexOf(c), 1);
        if (!c.boss && !c.elite && BLD(a, "shadow", 3) && a.rand() < 0.15) { c.elite = true; say(a, c.x, c.y - 1.5, "เงาซ้อนเงา: ได้เงาขั้นสูง", "#c9b2ff"); }
        if (c.boss && !SHADE_MOUNT[c.kind] && genMake(a, c)) continue;          // ศพบอส: กลายเป็นขุนพลเงา (ถ้ายังมีที่ว่าง)
        const mk = SHADE_MOUNT[c.kind]; if (mk && mountGrant(a.bag, mk)) { a.mountN = (a.mountN || 0) + 1; say(a, c.x, c.y - 2, `ได้พาหนะ ${MOUNTS[mk].name}!`, "#d8c8ff"); ev("soul", c.x, c.y, 2); if (a.onMount) a.onMount(mk); }   // บอสสัตว์ยักษ์: ปลุกเป็นพาหนะเงาให้ขี่
        // เงาทุกตนที่สกัดได้ส่งกลับเมืองไปเป็นประชาชน (สายเงาไม่มีลูกเอง) และเป็นทหารด้วย · เมืองรับไม่ได้ (บ้านเต็ม ครบโควตาวันนี้) จึงนับเป็นเงาส่วนตัวที่มีเพดาน
        if (!a.onRaise && sumLeft(a, "shadow") <= 0) { say(a, c.x, c.y - 0.8, "กองทัพเงาเต็ม", "#b9a8ff"); continue; }
        const al = recruit(a, "shadow", c, 0.85, `เงา${(MONSTERS[c.kind] || MONSTERS.skeleton).name}`, "shadow"); ev("soul", c.x, c.y, 1);
        if (a.onRaise) a.onRaise(c, al.src);
        say(a, c.x, c.y - 0.8, "ลุกขึ้นมา", "#b9a8ff");
      }
      break;
    }
    case "shspike": {                                   // หนามเงา: แทงขึ้นจากพื้นใต้ศัตรูรอบตัว ลอยขยับไม่ได้
      const fs = foes(4.5 + L * 0.1); if (!fs.length) return fail("ไม่มีศัตรูอยู่ใกล้");
      for (const m of fs.slice(0, 14)) { hit(a, m, base * 1.5, 0, 0); if (!m.pvp) { m.cc = Math.max(m.cc || 0, 1.2 * (BOSSY[m.kind] || m.beast || m.inst ? 0.4 : 1)); m.wind = 0; } ev("spikes", m.x, m.y, 0.9); }
      ev("dark", p.x, p.y, 4.5); break;
    }
    case "swap": {                                      // ก้าวเงา: โผล่ที่ทหารเงาที่ใกล้ศัตรูที่สุด · ไม่มีศัตรูรอบตัว = กลับเมืองผ่านเงาประชาชน
      const danger = a.monsters.some(m => m.hp > 0 && !m.pyl && Math.hypot(m.x - p.x, m.y - p.y) < 12);
      if (!danger) { if (!(a.homeArm > a.now)) { a.homeArm = a.now + 2; return fail("ไม่มีศัตรูรอบตัว · กดอีกครั้งเพื่อก้าวเงากลับเมือง"); } a.homeArm = 0; const r = shadeHome(a); if (r === true) break; if (r) return fail(r); }
      const mine = a.allies.filter(u => u.tint === "shadow" && u.hp > 0);
      if (!mine.length) return fail("ยังไม่มีทหารเงาในสนามให้ก้าวไปหา");
      const ref = tgt || a.monsters.filter(m => m.hp > 0 && !m.pyl).sort((x, y) => Math.hypot(x.x - p.x, x.y - p.y) - Math.hypot(y.x - p.x, y.y - p.y))[0] || p; let best = mine[0], bd = 1e9;
      for (const u of mine) { const d = Math.hypot(u.x - ref.x, u.y - ref.y); if (d < bd) { bd = d; best = u; } }
      ev("dark", p.x, p.y, 1.2); if (BLD(a, "shadow", 2)) Object.assign(addAlly(a, "troop1", "เงาลวง", p.x, p.y, Math.round(maxHp(a, p) * 0.5), 0, 0, 2, "shadow"), { decoy: 1 }); p.x = best.x + (ref.x > best.x ? 0.6 : -0.6); p.y = best.y; if (!walkable(a, p.x, p.y)) { p.x = best.x; p.y = best.y; }
      if (ref !== p) { const dx = ref.x - p.x, dy = ref.y - p.y, q = Math.hypot(dx, dy) || 1; a.face.x = dx / q; a.face.y = dy / q; }
      sweep(a, p.x, p.y, 2.6, base * 2.2); ev("dark", p.x, p.y, 2.6); say(a, p.x, p.y - 2, "ก้าวเงา", "#c9b2ff");
      break;
    }
    case "domain": {                                    // บัลลังก์ราตรี (เดิมชื่อ ร่างราชันย์เงา)
      a.buff.domain = 25; a.buff.monarch = 25; ev("dark", p.x, p.y, 5); ev("soul", p.x, p.y, 3); ev("form", p.x, p.y, 2.5); say(a, p.x, p.y - 2.8, "บัลลังก์ราตรี!", "#c9b2ff");
      for (const u of a.allies) if (u.gen !== undefined) u.mvT = 0;
      break;
    }
    /* ---------- สัตว์ป่า: ร่างมนุษย์ ---------- */
    case "pack": { const n = (L >= 6 ? 4 : 3) + (bm.s_cap ? 1 : 0) + (BLD(a, "beast", 2) ? 2 : 0); for (let k = 0; k < n; k++) addAlly(a, "wolf", "หมาป่าในฝูง", p.x + Math.cos(k * 2.1) * 1.5, p.y + Math.sin(k * 2.1) * 1.5, 50 + lvl * 10 + L * 10, 7 + lvl * 1 + L, 4.6, 40); ev("roar", p.x, p.y, 3); break; }
    case "trap": { const x = tgt && Math.hypot(tgt.x - p.x, tgt.y - p.y) < 5 ? tgt.x : p.x + fx * 2, y = tgt && Math.hypot(tgt.x - p.x, tgt.y - p.y) < 5 ? tgt.y : p.y + fy * 2; zone("trap", x, y, 1.7, 14, base * 0.2, { root: 2.5, dmg: base * 1.6, used: new Set() }); ev("trap", x, y, 1.5); break; }
    case "hunt": a.buff.hunt = 12; ev("form", p.x, p.y, 1.2); break;
    case "dart": a.shots.push({ x: p.x, y: p.y - 0.4, vx: Math.cos(dir) * 20, vy: Math.sin(dir) * 20, life: 0.65, dmg: base * 2, splash: 0, kind: "bow", stun: 3, poison: base * 0.3 }); break;
    /* ---------- เผ่าปีศาจ: ร่างปีศาจ (ใช้ความคลั่ง) ---------- */
    case "pounce": {                                 // อสนีกรงเล็บ: แปลงเป็นสายฟ้าพุ่งถึงเป้า ข่วนติดไฟขาว สายฟ้ากระโดดต่อ 2 ตัว
      const t = nearest(a, 7 + L * 0.3); if (!t) return fail("ไม่มีเป้าหมาย");
      const ox = p.x, oy = p.y, d = Math.hypot(t.x - p.x, t.y - p.y) || 1, ux = (t.x - p.x) / d, uy = (t.y - p.y) / d;
      for (let k = 0; k < d * 4 && Math.hypot(t.x - p.x, t.y - p.y) > 0.9; k++) { const qx = p.x, qy = p.y; moveBy(a, p, ux * 0.25, uy * 0.25); if (qx === p.x && qy === p.y) break; }
      a.evadeT = Math.max(a.evadeT || 0, a.now + 0.25);
      a.events.push({ type: "dmdash", x: ox, y: oy - 0.6, size: 1, ang: Math.atan2(uy, ux), o: { len: Math.max(16, Math.hypot(p.x - ox, p.y - oy) * 16) } });
      hit(a, t, base * 2.2, ux, uy); BK.dmnFire(a, t, base); sweep(a, p.x, p.y, 1.8, base * 0.8);
      ev("dmzap", t.x, t.y - 0.5, 1.3); ev("slash", t.x, t.y - 0.4, 2.2, Math.atan2(uy, ux)); BK.dmnChain(a, K, t, 2, base, [t]); break;
    }
    case "frenzy": a.buff.frenzy = 15; ev("dmstrike", p.x, p.y, 1); ev("dmzap", p.x, p.y - 0.8, 1.6); break;   // 15 วิ แรง+เร็ว · ตีธรรมดาติดไฟขาว
    case "howl": {                                   // ประกาศิตนรก: ตราประตูนรกใต้เท้า ศัตรูรอบตัวมึน 2 วิ โดนสายฟ้าติดไฟขาว
      reveal(a, p.x, p.y, 8); const fs = foes(5 + L * 0.1); ev("dmgate", p.x, p.y, 1);
      for (const m of fs) { freeze(m, 2); m.alert = 0; hit(a, m, base * 0.8, 0, 0); BK.dmnFire(a, m, base); ev("dmzap", m.x, m.y - 0.5, 1); }
      if (!fs.length) say(a, p.x, p.y - 1.4, "ไม่มีใครอยู่ใกล้", "#b9b4d8"); break;
    }
    case "execute": {                                // พิพากษาอสนี: ฟ้าผ่ายักษ์ลงเป้า ใช้ความคลั่งทั้งหมด ศัตรูทั่วไปตายทันที
      const fu = BK.furyOn(a), mx = fu ? BK.FURY_MAX : manaMax(a.bag, lvl), cur = fu ? a.fury || 0 : a.mp; if (cur < mx * 0.5) return fail(fu ? "ต้องมีความคลั่ง 50 ขึ้นไป" : "ต้องมีมานาครึ่งหลอดขึ้นไป");
      const t = nearest(a, 6); if (!t) return fail("ไม่มีเป้าหมายในระยะ 6 ช่อง");
      const frac = Math.min(1, cur / mx); if (!fu) a.mp = 0; else if (!(a.buff.bmoon > 0)) a.fury = 0;   // ใช้ความคลั่งทั้งหมด (จันทร์เลือด: ไม่ลด)
      const big = !!(t.inst || BOSSY[t.kind] || (t.beast && (t.beast.world || t.beast.dg !== undefined)) || t.pyl);
      const d = Math.hypot(t.x - p.x, t.y - p.y) || 1;
      if (t.pvp) hit(a, t, base * 5 * frac, (t.x - p.x) / d, (t.y - p.y) / d);
      else if (big) hit(a, t, base * (6 + L * 0.5) * frac, (t.x - p.x) / d, (t.y - p.y) / d);
      else hit(a, t, t.hp * 1.25 + 10, (t.x - p.x) / d, (t.y - p.y) / d);
      for (const m of foes(99)) if (m !== t && Math.hypot(m.x - t.x, m.y - t.y) < 1.8) { hit(a, m, base * frac, 0, 0); BK.dmnFire(a, m, base); }   // คลื่นรอบจุดผ่า
      say(a, t.x, t.y - 2.4, "พิพากษา!", "#e6f0ff"); ev("dmstrike", t.x, t.y, 1.3); ev("dmslam", t.x, t.y, 0.7); break;
    }
    /* ---------- โรคระบาด ---------- */
    case "roach": {
      const left = sumLeft(a, "roach"); if (left <= 0) return fail("แมลงสาบเต็มจำนวนแล้ว อัปสกิลเพื่อเพิ่ม");
      for (let k = 0; k < Math.min(2, left); k++) { const u = { sum: "roach", kind: "roach", name: "แมลงสาบยักษ์", max: Math.round(200 + 60 * L + 25 * lvl), dmg: 3 + L + lvl * 3, speed: 3.4, tint: null }; a.army.push(u); const al = fieldUnit(a, u, p.x + fx * 1.4 + (k ? 0.8 : -0.8) * fy, p.y + fy * 1.4 - (k ? 0.8 : -0.8) * fx); ev("summon", al.x, al.y, 1); }
      break;
    }
    case "miasma": { const x = p.x + fx * 2, y = p.y + fy * 2, r = 3 + L * 0.15; zone("toxic", x, y, r, 10, base * 0.25, { bz: "infect" }); ev("poison", x, y, r); break; }
    case "parasite": { let k = 0; for (const m of foes(6)) { m.parasite = true; k++; ev("toxic", m.x, m.y, 0.6); } if (!k) return fail("ไม่มีเป้าหมาย"); break; }
    case "pandemic": {
      const zx = tgt ? tgt.x : p.x, zy = tgt ? tgt.y : p.y; zone("toxic", zx, zy, 7, 10, base * 0.8);
      for (const m of a.monsters) if (m.hp > 0 && !m.pvp && !m.pyl && Math.hypot(m.x - zx, m.y - zy) < 7 * rk) { m.parasite = true; m.inf = Math.max(m.inf || 0, a.now + 8); }   // ทุกตัวในวงติดเชื้อ
      let cur = tgt; const done = new Set();
      for (let k = 0; k < 8 && cur; k++) {
        done.add(cur); ev("toxic", cur.x, cur.y, 0.8); const from = cur; hit(a, cur, base * 1.3, 0, 0);
        cur = null; let bd = 5; for (const m of a.monsters) { const d = Math.hypot(m.x - from.x, m.y - from.y); if (m.hp > 0 && !done.has(m) && !m.pyl && d < bd) { bd = d; cur = m; } }
      }
      ev("poison", zx, zy, 7); break;
    }
    /* ---------- น้ำแข็ง ---------- */
    case "icering": {                                 // หนามน้ำแข็ง: วงเวทที่เป้าในระยะ 10 ช่อง 0.3 วินาที แล้วหนามพุ่งขึ้น ดาเมจและแช่แข็งทั้งวง
      const t2 = nearest(a, RING.range) || tgt, zx = t2 ? t2.x : p.x + fx * RING.front, zy = t2 ? t2.y : p.y + fy * RING.front, pw = base * RING.dmg;
      a.events.push({ type: "icering", x: zx, y: zy, size: 1 });
      a.seq.push({ t: RING.cast, cx: a.ctx, f: () => { for (const m of a.monsters) if (m.hp > 0 && !m.pyl && Math.hypot(m.x - zx, m.y - zy) < RING.r * rk) { hit(a, m, pw, 0, 0); if (m.hp > 0) freeze(m, RING.fz); } } });
      break;
    }
    case "lance": {                                   // ลิ่มน้ำแข็ง: เสกก้อนน้ำแข็งแหลม 5 ก้อนลอยหลังตัว แล้วยิงทีละก้อน ไกล 12 ช่อง · โดนแล้ว 25% ต่อก้อนกระดูกหัก
      const tx = tgt ? tgt.x : p.x + fx * SHARD.range, ty = tgt ? tgt.y - 0.4 : p.y - 0.4 + fy * SHARD.range;
      for (let k = 0; k < SHARD.n; k++) { const [b, l] = SHARD.slot[k], ox = -fx * b - fy * l, oy = -fy * b + fx * l;
        a.shots.push({ x: p.x + ox, y: p.y - 0.4 + oy, vx: 0, vy: 0, life: 9, dmg: base * SHARD.dmg, splash: 0, kind: "shard", hold: SHARD.form + SHARD.order[k] * SHARD.gap, h0: SHARD.form + SHARD.order[k] * SHARD.gap, ox, oy, ang: dir, tg: tgt || null, tx, ty, brk: SHARD.brk }); }
      a.events.push({ type: "shardhalo", x: p.x - fx * 0.9, y: p.y - 0.9, size: 1 });
      break; }
    case "blizzard": {                                // พายุหิมะ: วางได้ไกล 14 ช่อง วงกว้าง 12 ช่อง · ศัตรูในวงถูกหนามดันลอย ขยับไม่ได้ 1.5 วินาที (บอสไม่ลอย ชะงัก 40%)
      const t2 = nearest(a, BLIZ.range) || tgt, zx = t2 ? t2.x : p.x + fx * 2.5, zy = t2 ? t2.y : p.y + fy * 2.5; zone("frost", zx, zy, BLIZ.r, 8, base * 0.6, { slow: true, chill: 1 });
      for (const m of a.monsters) if (m.hp > 0 && !m.pvp && !m.pyl && Math.hypot(m.x - zx, m.y - zy) < BLIZ.r * rk) { const hv = heavy(m); m.cc = Math.max(m.cc || 0, BLIZ.air * (hv ? 0.4 : 1)); m.wind = 0; if (!hv) m.st = { k: "air", t: BLIZ.air, id: a.ctx ? a.ctx.id : 0, fin: 0 }; }
      ev("nova", zx, zy, BLIZ.r); ev("spikes2", zx, zy, BLIZ.r); break; }
    case "bridge": {                                  // ภูเขาน้ำแข็งถล่ม: ลงที่เป้าในระยะ 14 ช่อง (ไม่มีเป้า = หน้าตัว 8 ช่อง) ตก 1.2 วินาที
      const t2 = nearest(a, BERG.range) || tgt, zx = t2 ? t2.x : p.x + fx * BERG.front, zy = t2 ? t2.y : p.y + fy * BERG.front;
      a.zones.push({ type: "berg", x: zx, y: zy, r: BERG.r, life: BERG.fall + BERG.life, max: BERG.fall + BERG.life, dps: 0, tick: 0, fall: BERG.fall, pw: base });
      a.events.push({ type: "berg", x: zx, y: zy, size: BERG.r }); break; }
    case "icedim": {                                  // มิติน้ำแข็ง: ลงที่ศัตรูใกล้สุดในระยะ 14 ช่อง (ไม่มีเป้า = หน้าตัว 6 ช่อง) วงรัศมี 12 ช่อง
      if (a.dim) { const k = a.zones.indexOf(a.dim); if (k >= 0) a.zones.splice(k, 1); a.dim = null; }
      const t2 = nearest(a, DIM.range) || tgt, zx = t2 ? t2.x : p.x + fx * 6, zy = t2 ? t2.y : p.y + fy * 6;
      a.zones.push({ type: "dim", x: zx, y: zy, r: DIM.r * rk, life: DIM.cast + DIM.t, max: DIM.cast + DIM.t, dps: 0, tick: 0, cast: DIM.cast, pw: base, ids: [] });
      a.events.push({ type: "dimcast", x: zx, y: zy, size: 1.5, o: { r: DIM.r * rk * 16 / 1.5 } }); say(a, p.x, p.y - 2.8, "มิติน้ำแข็ง!", "#bfeaff"); break; }
    case "icetomb": {                                 // โลงน้ำแข็งนิรันดร์: ลงที่เป้าในระยะ 14 ช่อง (ไม่มีเป้า = หน้าตัว 6 ช่อง) วงกว้าง 24 ช่อง
      const t2 = nearest(a, TOMB.range) || tgt, zx = t2 ? t2.x : p.x + fx * 6, zy = t2 ? t2.y : p.y + fy * 6;
      a.zones.push({ type: "tomb", x: zx, y: zy, r: TOMB.r, life: TOMB.cast + 1, max: TOMB.cast + TOMB.sum + 1, dps: 0, tick: 0, cast: TOMB.cast, pw: base, ids: [] });
      a.events.push({ type: "tombcast", x: zx, y: zy, size: TOMB.r }); say(a, p.x, p.y - 2.8, "โลงน้ำแข็งนิรันดร์!", "#bfeaff"); break; }
    /* ---------- ไฟ ---------- */
    case "fireball": a.shots.push({ x: p.x, y: p.y - 0.4, vx: Math.cos(dir) * 13, vy: Math.sin(dir) * 13, life: 0.7, dmg: base * 2.2, splash: 2.2, kind: "fireball", burn: base * 0.4 }); break;
    case "flame": {
      const R = 6 + L * 0.2; sweep(a, p.x, p.y, R, base * 2, dir, 0.45);
      for (let k = 1; k <= 3; k++) zone("fire", p.x + fx * k * 1.8, p.y + fy * k * 1.8, 1.4, 4, base * 0.25);
      ev("flame", p.x, p.y - 0.4, R, dir); scorch(a, p.x + fx * R * 0.5, p.y + fy * R * 0.5, R * 0.45, base * 2); break;
    }
    case "thorns": a.buff.thorns = 10; ev("form", p.x, p.y, 1.2); break;
    case "firesol": {                                   // อัญเชิญทหารไฟ: อสูรเพลิงถาวรครั้งละ 2 ตน + เกราะเพลิง 10 วิ
      a.buff.thorns = 10; ev("form", p.x, p.y, 1.2);
      const left = sumLeft(a, "fire"); if (left <= 0) { say(a, p.x, p.y - 2.2, "ทหารไฟเต็มจำนวนแล้ว (ได้เกราะเพลิง)", "#ffb070"); break; }
      const d = MONSTERS.troop5, st = fireSt(L, lvl);
      for (let k = 0; k < Math.min(2, left); k++) { const u = { sum: "fire", fv: 4, kind: "troop5", name: `อสูรเพลิง ขั้น ${L}`, max: st.max, dmg: st.dmg, speed: d.speed + 1, tint: null };
        a.army.push(u); const al = fieldUnit(a, u, p.x + fx * 1.5 + (k ? -fy : fy) * 0.9, p.y + fy * 1.5 + (k ? fx : -fx) * 0.9); ev("flame", al.x, al.y - 0.4, 1.4); }
      say(a, p.x, p.y - 2.4, "อสูรเพลิงรับใช้!", "#ffb070"); break;
    }
    case "meteor": { const zx = tgt ? tgt.x : p.x + fx * 4, zy = tgt ? tgt.y : p.y + fy * 4; zone("meteor", zx, zy, 6, 6, base * METEOR_K); scorch(a, zx, zy, 6, base * 3); ev("firestorm", zx, zy, 4); break; }
    /* ---------- มังกร: ร่างมนุษย์ ---------- */
    case "breath": sweep(a, p.x, p.y, 6, base * 2.5, dir, 0.6); ev("flame", p.x, p.y - 0.4, 6, dir); break;
    case "tail": sweep(a, p.x, p.y, 3.2, base * 1.8); for (const m of foes(3.6)) knock(m, 11); ev("roar", p.x, p.y, 3.2); break;
    case "roar": { reveal(a, p.x, p.y, 9 * rk); for (const m of a.monsters) if (Math.hypot(m.x - p.x, m.y - p.y) < 7 * rk && (m.lvl <= p.lvl + 1 && m.kind !== "boss")) m.fear = 4; ev("roar", p.x, p.y, 6); break; }
    case "scales": a.buff.scales = 10; ev("form", p.x, p.y, 1.5); break;
    /* ---------- มังกร: ร่างมังกร ---------- */
    /* ---------- เผ่ามังกร: ร่างราชันย์มังกร (ไฟและลำแสง) ---------- */
    case "dfbolt": {                                    // ลำแสงเพลิงไล่ล่า: ยิงลำไฟ 3 ลำติดกัน ล็อกศัตรู 3 ตัวที่ใกล้สุด
      const B = DFORM.bolt, cx = a.ctx, ts = a.monsters.filter(m => m.hp > 0 && !m.pyl && !cloaked(a, m) && Math.hypot(m.x - p.x, m.y - p.y) < B.len).sort((u, v) => Math.hypot(u.x - p.x, u.y - p.y) - Math.hypot(v.x - p.x, v.y - p.y)).slice(0, B.n);
      for (let k = 0; k < B.n; k++) a.seq.push({ t: k * B.gap, cx, f: () => { const h = a.hero; if (!h) return; const t = ts.length ? ts[k % ts.length] : null, d = t && t.hp > 0 ? Math.atan2(t.y - h.y, t.x - h.x) : dir + (k - 1) * 0.15, ux = Math.cos(d), uy = Math.sin(d), o = dMouth(a, h, d);
        beamHit(a, h.x, h.y, ux, uy, B.len, B.w, base * B.k * DFORM.fk, new Set()); a.events.push({ type: "dbeam", x: o.x, y: o.y, size: 0.6, ang: d, o: { len: B.len * 16 / 0.6 } }); } });
      break;
    }
    case "dfswallow": {                                 // ลมหายใจกลืนขุนเขา: รวมไฟในปาก 0.8 วิ แล้วยิงลำแสงมหึมายาว 40 กว้าง 5 · ภูเขา ป่า อาคารประเทศอื่นในแนวหาย
      const B = DFORM.swallow, cx = a.ctx, d = dir, ux = Math.cos(d), uy = Math.sin(d), o0 = dMouth(a, p, d);
      a.rootT = a.now + B.charge + 0.4; a.events.push({ type: "dcharge", x: o0.x, y: o0.y, size: 1, o: { t: B.charge } }); say(a, p.x, p.y - 5, "ลมหายใจกลืนขุนเขา!", "#ff5a3a");
      a.seq.push({ t: B.charge, cx, f: () => { const h = a.hero; if (!h) return; const o = dMouth(a, h, d);
        a.events.push({ type: "dbeam", x: o.x, y: o.y, size: 2, ang: d, o: { len: B.len * 16 / 2 } }); beamHit(a, h.x, h.y, ux, uy, B.len, B.w, base * B.k * DFORM.fk, new Set()); razeLine(a, h.x, h.y, ux, uy, B.len, B.rz, 4); } });
      break;
    }
    case "dfrain": {                                    // ฝนลำแสงเพลิง: บินขึ้น แล้วลำแสง 12 ลำดิ่งลงทั่ววงรัศมี 15 (เล็งศัตรูก่อน) · แต่ละจุดเป็นหลุม
      // 3 ใน 4 ลำเล็งศัตรูวนไปทีละตัว ที่เหลือลงสุ่มในวง
      const B = DFORM.rain, cx = a.ctx; a.rootT = a.now + B.up + B.dur; ev("form", p.x, p.y, 1.5); say(a, p.x, p.y - 5, "ฝนลำแสงเพลิง!", "#ff5a3a");
      for (let k = 0; k < B.n; k++) a.seq.push({ t: B.up + B.dur * k / B.n, cx, f: () => { const h = a.hero; if (!h) return;
        const live = a.monsters.filter(m => m.hp > 0 && !m.pyl && Math.hypot(m.x - h.x, m.y - h.y) < B.r); let x, y;
        if (live.length && k % 4 !== 3) { const m = live[(k - (k >> 2) + Math.floor(a.rand() * 2)) % live.length]; x = m.x; y = m.y; } else { const an = a.rand() * Math.PI * 2, r = Math.sqrt(a.rand()) * B.r; x = h.x + Math.cos(an) * r; y = h.y + Math.sin(an) * r; }
        a.events.push({ type: "dpillar", x, y, size: 1 }); sweep(a, x, y, B.pr, base * B.k * DFORM.fk);
        for (const m of a.monsters) if (m.hp > 0 && Math.hypot(m.x - x, m.y - y) < B.pr) m.dArm = Math.max(m.dArm || 0, a.now + DFORM.arm);
        if (a.onScour && !a.cave) a.onScour(x, y, B.pr); } });
      break;
    }
    case "dfsky": {                                     // ลำแสงทลายฟ้า: รวมพลัง 1 วิ แล้วลำแสงยาว 60 กว้าง 8 กวาด 120 องศาใน 3 วิ · โดนทุก 0.5 วิที่ยังอยู่ในลำแสง · ทุกอย่างที่กวาดผ่านหาย
      const B = DFORM.sky, cx = a.ctx, d0 = dir - B.arc / 2, W = B.arc / B.dur, N = Math.round(B.dur / B.tick), o0 = dMouth(a, p, dir);
      a.rootT = a.now + B.charge + B.dur + 0.2; a.events.push({ type: "dcharge", x: o0.x, y: o0.y, size: 2, o: { t: B.charge } }); say(a, p.x, p.y - 5, "ลำแสงทลายฟ้า!", "#ff3a2a");
      a.seq.push({ t: B.charge, cx, f: () => { const h = a.hero; if (!h) return; const o = dMouth(a, h, d0); a.events.push({ type: "dsky", x: o.x, y: o.y, size: 3, ang: d0, o: { len: B.len * 16 / 3, spin: W, on: B.dur, thick: 1.3 } }); } });
      for (let k = 0; k <= N; k++) a.seq.push({ t: B.charge + k * B.tick, cx, f: () => { const h = a.hero; if (!h) return;
        const A0 = d0 + W * Math.max(0, k - 1) * B.tick, A1 = d0 + W * Math.min(N, k) * B.tick, ua = Math.cos(A1), va = Math.sin(A1);
        for (const m of a.monsters) { if (!(m.hp > 0) || m.pyl) continue; const dx = m.x - h.x, dy = m.y - h.y, r = Math.hypot(dx, dy); if (r > B.len + 0.5) continue;
          let da = Math.atan2(dy, dx) - A0; da = Math.atan2(Math.sin(da), Math.cos(da)); const near = dx * ua + dy * va > 0 && Math.abs(dx * -va + dy * ua) < B.w;
          if (!near && !(da >= -0.05 && da <= A1 - A0 + 0.05)) continue; hit(a, m, base * B.k * DFORM.fk, dx / (r || 1), dy / (r || 1)); if (m.hp > 0) m.dArm = Math.max(m.dArm || 0, a.now + DFORM.arm); }
        razeLine(a, h.x, h.y, ua, va, B.len, B.rz, 6); } });
      break;
    }
    default: if (!BK.cast(a, K, c())) return false; break;   // ท่าใหม่ในตำราเผ่า (book.js)
  }
  say(a, p.x, p.y - 1.9, sk.name, "#ffe9a0");
  return true;
}
// ปุ่มพิเศษช่องที่ 6: สายสัตว์ป่า/มังกร = แปลงร่าง · สายเงา = เก็บเงาเข้าร่าง/ปล่อยเงา
export function special(a) {
  const p = a.hero; if (!p) return false; const P = PATHS[p.nation];
  if (P.id === "shadow") {
    shadeSync(a);
    const out = a.allies.filter(u => u.src && u.src.sum === "shadow");
    const gout = a.allies.filter(u => u.gen !== undefined);                                   // ขุนพลเงากลับเข้าร่างพร้อมกัน
    if (out.length || gout.length) { for (const u of out) { if (!a.army.includes(u.src)) a.army.push(u.src); u.src.in = true; a.allies.splice(a.allies.indexOf(u), 1); a.events.push({ type: "soul", x: u.x, y: u.y, size: 1 }); }
      for (const u of gout) { (a.genHp ||= {})[u.gen] = u.hp / u.max; a.allies.splice(a.allies.indexOf(u), 1); a.events.push({ type: "soul", x: u.x, y: u.y, size: 1.5 }); } a.genIn = 1; a.genLive = {};
      say(a, p.x, p.y - 2.4, `เก็บเงาเข้าร่าง ${out.length + gout.length} ตน`, "#b9a8ff"); a.events.push({ type: "dark", x: p.x, y: p.y, size: 2 }); return true; }
    const all = a.army.filter(u => u.sum === "shadow" && u.in && !u.dead), inn = all;
    if (a.genIn) { a.genIn = 0; genSync(a, p); if (!inn.length) { say(a, p.x, p.y - 2.4, "ปล่อยขุนพลเงา", "#b9a8ff"); return true; } }
    if (!inn.length) { const fell = a.army.filter(u => u.sum === "shadow" && u.dead).length; say(a, p.x, p.y - 2, fell ? `เงาล้มอยู่ ${fell} ตน · จะฟื้นเองเมื่อมีมานาพอ` : "ยังไม่มีเงาในร่าง", "#b9b4d8"); return false; }
    { const room = Math.max(0, shadeField(a) - shadesOut(a)); if (!room) { say(a, p.x, p.y - 2, `เงาออกสนามเต็ม ${shadeField(a)} ตนแล้ว · ออกได้เท่าเลเวลของคุณ (สูงสุด ${SHADE_FIELD_MAX})`, "#b9b4d8"); return false; } inn.sort((x, y) => y.dmg - x.dmg); if (inn.length > room) { say(a, p.x, p.y - 2.8, `ปล่อยเงาที่แรงสุด ${room} ตน (สนามรับได้ ${shadeField(a)})`, "#b9a8ff"); inn.length = room; } }
    inn.forEach((u, k) => { u.in = false; const r = 1.6 + Math.sqrt(k) * 0.45, an = k * 2.399; let x = p.x + Math.cos(an) * r, y = p.y + Math.sin(an) * r; if (!walkable(a, x, y)) { x = p.x; y = p.y; } const al = fieldUnit(a, u, x, y); if (k < 24) a.events.push({ type: "soul", x: al.x, y: al.y, size: 1 }); });   // วางเป็นวงก้นหอย ไม่ซ้อนกัน
    say(a, p.x, p.y - 2.4, `ปล่อยเงา ${inn.length} ตน`, "#b9a8ff"); return true;
  }
  if (!P.form || a.formCd > 0 || a.swim) return false;
  if (!formOpen(a.bag, p.nation)) { say(a, p.x, p.y - 2, `${P.form.name}ปลดที่เลเวล ${P.form.lvl}`, "#b9b4d8"); return false; }
  if (a.form) { a.form = null; a.formCd = 2; a.events.push({ type: "form", x: p.x, y: p.y, size: 1.5 }); say(a, p.x, p.y - 2.4, "คืนร่างมนุษย์", "#ffe9a0"); return true; }
  const fmp = formMp(a, P);
  if (a.mp < fmp) { say(a, p.x, p.y - 2.3, "มานาไม่พอ", "#7fb8ff"); return false; }
  a.mp -= fmp; a.form = P.id === "dragon" ? "dragon" : "beast"; a.formCd = 2; a.mounted = false;
  a.events.push({ type: "form", x: p.x, y: p.y, size: 2.5 }); say(a, p.x, p.y - 2.6, `${P.form.name}!`, "#ffd24a"); return true;
}
export const formMp = (a, P) => (P.form && P.form.tier ? Math.round(tierMp(P.form.tier, a.hero ? a.hero.lvl : 1) * (1 - 0.15 * SR(a, "rouse"))) : 0);
// ข้อมูลช่องสกิลสำหรับหน้าจอ: ชื่อ ระดับ มานา และเวลาพัก
export function slotInfo(a, i) {
  const p = a.hero; if (!p) return null;
  const L = skLv(a.bag, i), def = i === CLS ? clsDef(p.cls, a.bag) : skDef(p.nation, i, a.form, H(a.bag).ul); if (!def) return null;
  const mp = costOf(a, i, def, L), fu = furyOf(a, i, def);
  return { def, L, mp, fu, cd: i === CLS ? a.skillCd : (a.form && i !== ULT ? a.fcd : a.pcd)[i] || 0, open: L > 0 };
}
function hurtAlly(a, u, m) {
  if (BK.miss(a, m)) return;                           // ม่านราตรี: ศัตรูในม่านตีพลาด
  u.hp -= Math.max(1, Math.round(m.dmg * (0.85 + a.rand() * 0.3) / allyDef(a, u) * (u.grdT > a.now ? 0.5 : 1) * (u.frmT > a.now ? 1 - BK.SHADOW.form.dr : 1))); u.flash = 0.14;
  if (u.hp > 0) return;
  allyFall(a, u);
}
// พวกพ้องล้ม (โดนตี หรือถูกสลายด้วยคำรามราชามังกร): เงากลับเข้าร่างรอฟื้น · ตัวอื่นหายไป
// คำรามราชามังกร: สลายอสูรอัญเชิญในวง · ลูกน้องอัญเชิญของเรา (เงาล้มแล้วฟื้นด้วยมานาตามปกติ) · ลูกน้องที่บอสเรียกมา · ทหารเงาของเมืองศัตรู (กลับเมือง 12 วิ แล้วค่อยออกมาใหม่)
const isSum = u => !!(u.src || u.gen !== undefined || (u.life < 1e8 && !u.troop && !u.hun && !u.miner && !u.decoy));
export function roarSums(a, x, y, r) {
  let n = 0;
  for (const u of a.allies.slice()) if (u.hp > 0 && isSum(u) && Math.hypot(u.x - x, u.y - y) < r) { u.hp = 0; allyFall(a, u); n++; }
  for (let i = a.monsters.length - 1; i >= 0; i--) { const m = a.monsters[i]; if (!(m.hp > 0) || m.pvp || Math.hypot(m.x - x, m.y - y) >= r) continue;
    if (m.lord) { m.hp = 0; if (a.events.length < 60) a.events.push({ type: "dark", x: m.x, y: m.y }); n++; }
    else if (m.gd && m.tint === "shadow") { a.monsters.splice(i, 1); (a.gdOff || (a.gdOff = {}))[m.gd] = a.now + 12; if (a.events.length < 60) a.events.push({ type: "dark", x: m.x, y: m.y }); n++; } }
  return n;
}
// โดนคำรามราชามังกรของผู้เล่นอื่น: อยู่ในวงสตั้น t วิ · อสูรอัญเชิญของเราในวงสลาย
export function roarStun(a, x, y, r, t) {
  const p = a.hero; if (!p || ![x, y, r, t].every(Number.isFinite)) return; r = Math.min(40, r); t = Math.min(3, Math.max(0, t));
  if (Math.hypot(p.x - x, p.y - y) < r) { a.stunT = a.now + t; say(a, p.x, p.y - 2.4, "ขยับไม่ได้! (คำรามราชามังกร)", "#ff6a5a", 1.5); }
  roarSums(a, x, y, r);
}
export function allyFall(a, u) {
  if (!u.rev && !u.decoy && SR(a, "rally") && a.rand() < 0.1 * SR(a, "rally")) { u.rev = 1; u.hp = Math.round(u.max * 0.5); say(a, u.x, u.y - 0.8, "ลุกขึ้นสู้!", "#ffe08a"); return; }   // ไม่ทิ้งกัน
  if (a.buff.domain > 0 && u.tint === "shadow" && u.src) { const c = Math.ceil(reviveCost(u.src) / 2); if (a.mp >= c) { a.mp -= c; u.hp = u.max; say(a, u.x, u.y - 0.8, "ฟื้นคืน", "#b9a8ff"); return; } }   // อาณาเขตราตรี: ฟื้นทันทีด้วยมานาครึ่งราคา
  a.events.push({ type: "dark", x: u.x, y: u.y });
  if (u.boom && a.hero) { const c = a.ctx, by = a.byAlly; a.ctx = null; a.byAlly = true; sweep(a, u.x, u.y, 2.2, power(a, a.hero) * 2); a.byAlly = by; a.ctx = c; if (a.events.length < 60) a.events.push({ type: "blast", x: u.x, y: u.y, size: 2.2 }); }   // แขนงระเบิดวิญญาณ
  if (u.src) { if (u.src.sum === "shadow") { if (!a.army.includes(u.src)) a.army.push(u.src); u.src.dead = true; u.src.deadAt = a.now; say(a, u.x, u.y - 0.8, "เงาล้ม (ฟื้นเองด้วยมานา)", "#8a86a8"); } else if (u.src.sum === "undead") { if (!a.army.includes(u.src)) a.army.push(u.src); u.src.dead = true; u.src.deadAt = a.now; if (a.realm && a.realm.t > a.now && Math.hypot(u.x - a.realm.x, u.y - a.realm.y) < a.realm.r) u.src.deadAt = -999; say(a, u.x, u.y - 0.8, "สลายเป็นควัน (กลับมาใน 20 วิ)", "#a89ac8"); a.events.push({ type: "dark", x: u.x, y: u.y, size: 0.8 }); } else { const k = a.army.indexOf(u.src); if (k >= 0) a.army.splice(k, 1); } }
  if (u.so) { const gone = !!u.troop || (u.src && u.src.sum !== "shadow"); if (a.texts.length < 30) say(a, u.x, u.y - 1.4, u.so.rk === "general" ? `แม่ทัพ${u.so.nm}ล้มแล้ว!` : `${u.so.nm}: ฝากด้วย...`, "#c8c0b0"); SOL.onFall(a.bag, a.army, u.so, gone); soRefresh(a); if (a.onSoul) a.onSoul(); }      // ทหารมีตัวตน: เพื่อนขวัญตก
  if (u.hun && a.onHunter) a.onHunter(u);              // ฮันเตอร์ล้มในเกต: บาดเจ็บ ต้องพัก (ไม่ตายจริง)
  if (u.miner && a.onMiner) a.onMiner(u);              // ประชาชนที่ส่งเข้าเกตตายจริง หินที่ถืออยู่หาย
  if (u.troop && a.onTroop) a.onTroop(1);              // ทหารที่รวมพลมาล้มจริง ประเทศเสียกำลังพล
  a.allies.splice(a.allies.indexOf(u), 1);
}

function hurtHero(a, m) {
  if (m.id !== undefined && cloaked(a, m) && a.events.length < 60) a.events.push({ type: "dark", x: m.x, y: m.y, size: 0.6 });      // มอนล่องหนลงมือ: เห็นแค่ควันวูบตรงที่มันอยู่
  if (m.id !== undefined) m.hitH = a.now;                     // ตัวที่ตีจักรพรรดิ: ลูกน้องเล็งก่อน
  if (a.dashT > 0 || a.evadeT > a.now) return;                // กำลังแดช (และหลบพลิ้วหลังแดช): หลบได้หมด                           // กำลังแดช: หลบได้หมด
  if (a.cave && m.id !== undefined && !m.pvp && !m.inst && !m.beast && !BOSSY[m.kind]) {     // ในดัน: มอนธรรมดารุมตีผู้กล้าพร้อมกันได้ไม่เกิน MOB_GANG ตัว ตัวที่เหลือรอจังหวะ (บอสไม่นับ)
    const A = a.atkers || (a.atkers = new Map()); for (const [k, t] of A) if (a.now - t > 1.5 || t > a.now) A.delete(k);
    if (!A.has(m.id) && A.size >= MOB_GANG) { m.cd = Math.max(m.cd || 0, 0.5); return; } A.set(m.id, a.now); }
  if (TRN.pryPre(a, m, TK)) return;                   // ปัดป้อง Lv2+: กดโจมตีพอดีปัดได้แน่นอน · โอกาสรวม ×1.5
  const p = a.hero, gsp = gearBonus(a.bag).sp;
  if (a.buff.stealth > 0 || BK.miss(a, m)) return;   // หายตัวอยู่ ศัตรูตีไม่โดน · ม่านราตรี: ศัตรูในม่านตีพลาด
  if (dualOn(a) && !a.form && m.id !== undefined && m.hp > 0 && !m.pvp && !(a.parryT > a.now) && a.rand() < Math.max(0.18, BL.parryChance(p.cls, BL.wmLv(H(a.bag), p.cls)))) {    // ถือสองมือ: ปัดป้องแล้วสวนกลับสองดาบ
    a.parryT = a.now + 3; say(a, p.x, p.y - 1.7, "ปัดป้อง!", "#e8f4ff"); const pw = power(a, p) * 0.8;
    TRN.pryHit(a, m, TK);                              // ปัดป้อง (ทักษะฝึกฝน): นับปลด แต้ม ปัดพอดี
    for (let j = 0; j < 2; j++) a.seq.push({ t: 0.08 + j * 0.11, cx: null, f: () => { const h = a.hero; if (!h || m.hp <= 0) return; const dx = m.x - h.x, dy = m.y - h.y, q = Math.hypot(dx, dy) || 1; if (q > 3) return; hit(a, m, pw, dx / q, dy / q); a.events.push({ type: "slash", x: m.x, y: m.y - 0.4, ang: j ? -0.7 : 0.7, size: 1.2 }); } });
    return;
  }
  if (!a.form && !a.bag.dw && BL.parryOK(p.cls) && m.id !== undefined && m.hp > 0 && !m.pvp && !(a.parryT > a.now)) {      // อาวุธประชิด: ปัดป้องแล้วสวนกลับ (โอกาสขึ้นตามความชำนาญ โล่สองเท่า)
    const wL = BL.wmLv(H(a.bag), p.cls);
    if (a.rand() < BL.parryChance(p.cls, wL)) {
      a.parryT = a.now + BL.PARRY_CD * (1 - 0.15 * SR(a, "parry")); a.parried = (a.parried || 0) + 1; a.st = Math.max(0, (a.st || 0) - fatC(a, "parry")); if (SR(a, "parry")) p.hp = Math.min(maxHp(a, p), p.hp + maxHp(a, p) * 0.04 * SR(a, "parry")); say(a, p.x, p.y - 1.7, "ปัดป้อง!", "#e8f4ff"); const pw = power(a, p) * BL.riposte(wL);
      TRN.pryHit(a, m, TK);
      a.seq.push({ t: 0.1, cx: null, f: () => { const h = a.hero; if (!h || m.hp <= 0) return; const dx = m.x - h.x, dy = m.y - h.y, q = Math.hypot(dx, dy) || 1; if (q > 3.2) return; hit(a, m, pw, dx / q, dy / q); a.events.push({ type: "slash", x: m.x, y: m.y - 0.4, ang: Math.atan2(dy, dx), size: 1.4 }); } });
      return;
    }
  }
  if (gsp.dodge && a.rand() < gsp.dodge) { say(a, p.x, p.y - 1.2, "หลบ!", "#bfe8ff"); return; }                         // รองเท้า: ก้าวสายลม
  const sfx0 = SF(a);
  if (sfx0.dodge && a.rand() < sfx0.dodge * (m.pvp ? 0.5 : 1)) { say(a, p.x, p.y - 1.2, "หลบ!", "#bfe8ff"); return; }        // ความว่องไว: หลบอัตโนมัติ
  let dmg = Math.max(1, Math.round(m.dmg * (0.85 + a.rand() * 0.3) - a.bag.armor - eqStat(a, "def")));
  if (sfx0.counter && m.id !== undefined && m.hp > 0 && !(a.ctrT > a.now) && a.rand() < sfx0.counter * (m.pvp ? 0.5 : 1)) {      // ประสาทสัมผัส: รู้ทัน ลดดาเมจครึ่งแล้วตีสวน
    a.ctrT = a.now + 1.5; dmg = Math.max(1, Math.ceil(dmg * 0.5)); say(a, p.x, p.y - 1.7, "รู้ทัน!", "#ffe08a"); const pw = power(a, p);
    a.seq.push({ t: 0.08, cx: null, f: () => { const h = a.hero; if (!h || m.hp <= 0) return; const dx = m.x - h.x, dy = m.y - h.y, q = Math.hypot(dx, dy) || 1; if (q > 3.2) return; hit(a, m, pw, dx / q, dy / q); a.events.push({ type: "slash", x: m.x, y: m.y - 0.4, ang: Math.atan2(dy, dx), size: 1.2 }); } });
  }
  if (PATHS[p.nation].id === "beast" && !m.pvp) { let k = 0; for (const o of a.monsters) if (o.hp > 0 && Math.hypot(o.x - p.x, o.y - p.y) < 3) k++; if (k) dmg = Math.max(1, Math.round(dmg * (1 - Math.min(PACK_MAX, PACK_K * k)))); }   // ผิวปีศาจ (เผ่าปีศาจ): โดนรุมยิ่งทนทาน: ยิ่งโดนล้อมยิ่งถึก
  if (a.guard > 0) dmg = Math.max(1, Math.round(dmg * 0.2));
  if (a.rbRed && a.rbRed.t > a.now) dmg = Math.max(1, Math.ceil(dmg * (1 - a.rbRed.k)));      // หินรูนบอส: ประตูผนึก · ผิวหินผา
  if (a.buff.icearmor > 0) { dmg = Math.ceil(dmg * 0.65); freeze(m, 1.2); a.events.push({ type: "frost", x: m.x, y: m.y, size: 0.8 }); }
  if (a.bm && !m.pvp) dmg = Math.round(dmg * BM.dmg);   // คืนจันทร์เลือด: มอนตีแรงขึ้น ×1.5
  { const hm = M(a, p); dmg = Math.max(1, Math.round(dmg * hm.taken * (a.castG > a.now ? 1 - hm.F.cguard : 1)));        // ความอึด: ระหว่างร่ายทนขึ้น
    if (MS(a, "vit", 2)) { const cap = maxHp(a, p) * 0.2; if (dmg > cap) dmg = Math.round(cap + (dmg - cap) * 0.5); }        // ปราการเนื้อ
    if (dmg >= p.hp && hm.second && !(a.second > 0)) { a.second = hm.second; p.hp = Math.round(maxHp(a, p) * 0.3) + dmg; say(a, p.x, p.y - 2, "ลมหายใจสุดท้าย!", "#ffe27a"); a.events.push({ type: "levelup", x: p.x, y: p.y }); } }
  if (a.buff.scales > 0 && m.id !== undefined && m.hp > 0) hit(a, m, dmg * 0.3, 0, 0);
  if (a.buff.thorns > 0 && m.id !== undefined && m.hp > 0) { hit(a, m, power(a, p) * 0.45, 0, 0); a.events.push({ type: "blast", x: m.x, y: m.y - 0.3, size: 0.7 }); }
  if (gsp.thorns && m.id !== undefined && m.hp > 0 && !m.pvp) { a.proc = true; hit(a, m, dmg * gsp.thorns, 0, 0); a.proc = false; }    // เกราะหนัก: หนามเหล็ก
  { const r = SO(a).r, mh = maxHp(a, p);                                  // ผังวิญญาณ: ใจเหล็ก หนามย้อน โล่วิญญาณ แม่ทัพหน้าศึก
    if (r.will && (m.elite || m.inst || m.beast || BOSSY[m.kind])) dmg = Math.max(1, Math.round(dmg * (1 - 0.04 * Math.min(2, r.will))));
    if (r.thorn && m.id !== undefined && m.hp > 0 && !m.pvp && Math.hypot(m.x - p.x, m.y - p.y) < 2.6) { a.proc = true; hit(a, m, dmg * 0.06 * Math.min(3, r.thorn), 0, 0); a.proc = false; }
    if (r.kVan) { const v = a.allies.find(u => u.hp > 1 && !u.decoy && Math.hypot(u.x - p.x, u.y - p.y) < 4); if (v) { const s = Math.round(dmg * 0.2); dmg -= s; v.hp = Math.max(1, v.hp - s); v.flash = 0.14; } }
    if (r.ward && p.hp - dmg < mh * 0.4 && p.hp > 0 && !(a.wardS > a.now)) { a.wardS = a.now + 30; a.shield = mh * 0.1 * Math.min(2, r.ward); a.shieldT = a.now + 8; say(a, p.x, p.y - 2.2, "โล่วิญญาณ!", "#9fd0ff"); a.events.push({ type: "frost", x: p.x, y: p.y, size: 1 }); }
    if (a.shield > 0 && a.shieldT > a.now) { const s = Math.min(a.shield, dmg); a.shield -= s; dmg -= s; if (dmg <= 0) { say(a, p.x, p.y - 1.2, "โล่ดูดซับ", "#9fd0ff"); return; } } }
  if (a.ss && !a.form) { dmg = SW.ssHurt(a, m, dmg, TS); if (dmg <= 0) return; }   // ชุดท่าดาบ: ม่านดาบ ชาร์จ ประตูที่ไม่ยอมปิด
  dmg = BK.onHurt(a, K, m, dmg); if (dmg <= 0) return;  // ตำราเผ่า: โล่กระดูก เปลือกไคติน ความคลั่ง
  if (a.med >= 3 && a.mp > 0) { const s = Math.min(a.mp, Math.round(dmg * TRN.MED_LV[3].sh)); a.mp -= s; dmg -= s; }      // สมาธิ Lv3: โล่มานา
  p.hp -= dmg; if (a.onHurtN) a.onHurtN(dmg); if (a.fat) { const r = BD.bodyHit(a.bag, dmg / maxHp(a, p), a.rand); if (r) { say(a, p.x, p.y - 2.6, `${BD.PARTS[r.part]}${BD.ST_TH[r.lv]}!`, "#ff6a5a", 2); if (a.onBody) a.onBody(r); } } a.calm = 0; a.hurt = 0.25; a.mounted = a.mounted && TRN.rideKeep(a.bag); if (!(a.buff.awake > 0)) a.rage = Math.min(100, a.rage + 5 * rz(a));
  say(a, p.x, p.y - 1.2, `-${dmg}`, "#ff6a5a");
  if (p.hp > 0 && gsp.ward && p.hp < maxHp(a, p) * 0.3 && !(a.wardT > a.now)) { a.wardT = a.now + gsp.ward; a.guard = Math.max(a.guard, 3); say(a, p.x, p.y - 2.2, "พรผู้พิทักษ์!", "#ffe27a"); a.events.push({ type: "levelup", x: p.x, y: p.y }); }   // สร้อย: โล่ตอนใกล้ตาย
  if (p.hp > 0) return;
  a.fallen = { id: p.id, name: p.name, lvl: p.lvl, by: MONSTERS[m.kind].name }; a.fallen.lost = 0;      // ตายแล้วของอยู่ครบ: ไม่เสียทอง      // ตายเสียทองที่พก 10%
  a.events.push({ type: "poof", x: p.x, y: p.y });
  BD.bodyReset(a.bag); a.onSlay(p.id, `ถูก${MONSTERS[m.kind].name}สังหาร`);
  // ตายแล้วของอยู่ครบ: ลูกน้องไม่หาย (เดิมสูญครึ่งหนึ่ง)                                                    // ร่างตาย ลูกน้องในสนามสูญครึ่งหนึ่ง
  leave(a);
}

// ถูกผู้เล่นอีกคนโจมตี (โหมดหลายคน) raw = ความเสียหายก่อนหักเกราะ
// บอสของปาร์ตี้ถูกเพื่อนปิดฉาก: ให้ตายตามขั้นตอนปกติ (ของตก นับสถิติ เรียก onInst)
export function finish(a, m) { const d = a.dealt; m.hp = 1; hit(a, m, 1e9, 0, 0); a.dealt = d; }
export const PVP_K = 0.8, PVP_ALLY = 0.35;
// วิ่งเร็ว (กินมานาต่อวินาที) · แดชพุ่งไปข้างหน้า ระยะตามความเร็วที่อัป (ว่องไว รองเท้า) ระหว่างพุ่งไม่โดนตี
export const SPRINT_K = 1.55, SPRINT_MP = 6, DASH_MP = 12, DASH_CD = 1.1, DASH_T = 0.16;
export const dashDist = sp => Math.min(9, 2.6 + 9 * Math.max(0, sp - 1));      // ความเสียหายผู้เล่นต่อผู้เล่น · ลูกน้องตีผู้เล่นได้ 35%
export function strike(a, raw, by) {
  const p = a.hero; if (!p || !p.alive) return;
  let dmg = Math.max(1, Math.round(Math.max(raw * 0.25, raw * PVP_K - (a.bag.armor + eqStat(a, "def")) * 0.3)));   // ผู้เล่นสู้กันเอง: เกราะหักแค่ส่วนหนึ่ง (เดิมหักตรง ๆ จนเหลือ 1–2% ของเลือดต่อครั้ง)
  if (a.guard > 0) dmg = Math.max(1, Math.round(dmg * 0.2));
  if (a.form === "dragon" || a.buff.scales > 0 || a.buff.stealth > 0) dmg = Math.ceil(dmg * 0.5);
  dmg = Math.max(1, BK.onHurt(a, K, null, dmg));
  p.hp -= dmg; if (a.onHurtN) a.onHurtN(dmg); if (a.fat) { const r = BD.bodyHit(a.bag, dmg / maxHp(a, p), a.rand); if (r) { say(a, p.x, p.y - 2.6, `${BD.PARTS[r.part]}${BD.ST_TH[r.lv]}!`, "#ff6a5a", 2); if (a.onBody) a.onBody(r); } } a.calm = 0; a.hurt = 0.25; a.mounted = a.mounted && TRN.rideKeep(a.bag);   // ขี่พาหนะขั้น 2: โดนผู้เล่นตีก็ไม่ตก (เหมือนโดนมอน)
  if (!(a.buff.awake > 0)) a.rage = Math.min(100, a.rage + 5 * rz(a));
  say(a, p.x, p.y - 1.2, `-${dmg}`, "#ff6a5a");
  if (p.hp > 0) return;
  if (a.cave && a.cave.inst && a.cave.inst.tag === "arena") { p.hp = 1; a.events.push({ type: "poof", x: p.x, y: p.y }); if (a.onDuelLose) a.onDuelLose(); return; }   // สนามประลอง: แพ้แล้วไม่ตาย ของไม่ตก
  a.fallen = { id: p.id, name: p.name, lvl: p.lvl, by }; a.fallen.lost = 0;      // ตายแล้วของอยู่ครบ: ไม่เสียทอง
  a.events.push({ type: "poof", x: p.x, y: p.y });
  BD.bodyReset(a.bag); a.onSlay(p.id, `ถูก${by}สังหาร`);
  // ตายแล้วของอยู่ครบ: ลูกน้องไม่หาย (เดิมสูญครึ่งหนึ่ง)
  leave(a);
}

/* ---------- ทักษะฝึกฝน (รอบ 2): แต้มจากการใช้จริง · ผลตามระดับ · ท่ากดใช้ 3 ท่า (ช่องปุ่ม t0..t2) · ลานทดสอบก่อน Lv3 ---------- */
const wall = a => (a.wall ? a.wall() : Date.now());                  // นาฬิกาจริงของเครื่อง (โควตาต่อวันตามวันที่จริง) ชุดทดสอบตั้ง a.wall เองได้
const trL = (a, id) => TRN.trLv(a.bag, id);
const tameW = (p, m) => m.kind === "wolf" && !m.beast && PATHS[p.nation].id === "beast" && m.hp === m.max;      // หมาป่าที่หวาดกลัวเผ่าปีศาจ ไม่นับเป็นศัตรู (กันนั่งฟาร์มแต้ม)
const foes = (a, p, r) => a.monsters.some(m => m.hp > 0 && !m.pyl && !m.still && !tameW(p, m) && Math.hypot(m.x - p.x, m.y - p.y) < r);   // มีศัตรูอยู่ในระยะ r ช่อง
const heavy = m => !!(m.inst || m.beast || m.pvp || m.pyl || m.still || m.trb || m.wild || BOSSY[m.kind]);           // ผลัก ยก หรือชนกระเด็นไม่ได้
function trG(a, id, n) {                                               // ได้แต้มฝึก · เลเวลขึ้นหรือแต้มครบรอสอบ แจ้งบนจอและผ่าน onTrain
  const r = TRN.gain(a.bag, id, n, wall(a)), p = a.hero; if (!r) return;
  if (p) { say(a, p.x, p.y - 3, r.up ? `${TRN.TRAIN[id].name} Lv${r.up}!` : `${TRN.TRAIN[id].name}: แต้มครบ รอผ่านบททดสอบ`, "#ffe27a"); if (r.up) a.events.push({ type: "levelup", x: p.x, y: p.y }); }
  if (a.onTrain) a.onTrain(id, r);
}
function trOpenEv(a, id) { if (!id) return; const p = a.hero; if (p) say(a, p.x, p.y - 3.2, `ปลดทักษะ "${TRN.TRAIN[id].name}"`, "#ffe27a"); if (a.onTrain) a.onTrain(id, { open: 1 }); }
function trDash(a, p) {                                                // แดชหลบท่าที่ง้างหรือวงเตือน +4 · แดชตอนมีศัตรูเห็นเรา +1 · ไม่มีศัตรูไม่นับ
  const dodge = a.hazards.some(z => !z.goal && Math.hypot(z.x - p.x, z.y - p.y) < z.r + 0.5) || a.monsters.some(m => m.hp > 0 && m.wind > 0 && !m.pvp && Math.hypot(m.x - p.x, m.y - p.y) < 2.6);
  if (dodge) trG(a, "dash", 4); else if (foes(a, p, SIGHT)) trG(a, "dash", 1);
}
function trRun(a, p, dt, rk, chased) {                                 // วิ่งตอนมีศัตรูไล่ +1/วิ · วิ่งทางไกลนอกเมือง +0.2/วิ · Lv3 วิ่งชนมอนตัวเล็กกระเด็น
  if (chased) trG(a, "run", dt); else if (!a.cave && capitalDist(a, p.x, p.y) > WILD) trG(a, "run", 0.2 * dt);
  if (rk.ram) for (const m of a.monsters) if (m.hp > 0 && !heavy(m) && !m.elite && !(m.ramT > a.now) && Math.hypot(m.x - p.x, m.y - p.y) < 0.9) {
    m.ramT = a.now + 1; const dx = m.x - p.x, dy = m.y - p.y, d = Math.hypot(dx, dy) || 1; for (let k = 0; k < 4; k++) moveBy(a, m, dx / d * 0.5, dy / d * 0.5);
    m.cc = Math.max(m.cc || 0, 0.4); m.wind = 0; a.events.push({ type: "hit", x: m.x, y: m.y - 0.4, ang: Math.atan2(dy, dx) }); }
}
// ข้อมูลปุ่มทักษะกดใช้ช่อง k (0 ล่องหน · 1 หัตถ์บัญชา · 2 สมาธิ) สำหรับหน้าจอ
export function trInfo(a, k) {
  const p = a.hero, id = TRN.TR_ACT[k]; if (!p || !id) return null; const T = TRN.TRAIN[id], L = trL(a, id), big = id === "hand" && L >= 3 && !(a.handBig > a.now);
  return { id, def: { type: T.icon, name: T.name, desc: T.lv[Math.max(0, L - 1)] }, L, mp: TRN.trMp(id, p.lvl, big), cd: Math.max(0, (a.tcd && a.tcd[k]) || 0), max: id === "stl" ? TRN.STL_CD : id === "hand" ? TRN.HAND_CD : TRN.MED_CD, open: L > 0, on: id === "stl" ? a.buff.vanish > 0 : id === "med" ? !!a.med : big };
}
function trCast(a, k) {
  const p = a.hero, id = TRN.TR_ACT[k], L = id ? trL(a, id) : 0; if (!p || !L) return false;
  const tcd = a.tcd || (a.tcd = [0, 0, 0]); if (tcd[k] > 0) return false;
  const big = id === "hand" && L >= 3 && !(a.handBig > a.now), cost = TRN.trMp(id, p.lvl, big);
  if (a.mp < cost) { if (!(a.mpSay > a.now)) { a.mpSay = a.now + 1.2; say(a, p.x, p.y - 2.3, "มานาไม่พอ", "#7fb8ff"); } return false; }
  if (a.aim) { a.face.x = a.aim.x; a.face.y = a.aim.y; }
  if (!(id === "stl" ? stlCast(a, p, L) : id === "hand" ? handCast(a, p, L) : medCast(a, p, L))) return false;
  a.mp -= cost; tcd[k] = id === "stl" ? TRN.STL_CD : id === "hand" ? TRN.HAND_CD : TRN.MED_CD; if (id !== "med") a.calm = 0; a.mounted = false;
  return true;
}
/* ---------- หินรูนบอส (bossrune.js): สกิลพิเศษจากบอส ใส่ได้ทีละก้อน ---------- */
export function brInfo(a) {
  const p = a.hero; if (!p) return null; const id = BR.brOf(a.bag).eq; if (!id) return null; const D = BR.BRUNES[id], L = BR.brLv(a.bag, id);
  return { id, def: { type: D.icon, name: D.name, btn: D.btn, desc: D.desc }, L, mp: D.drain ? Math.round(BR.brDrain(L)) : Math.round(manaMax(a.bag, p.lvl) * D.mp), cd: Math.max(0, a.brCd || 0), max: BR.brCd(id, L), open: true, on: D.drain ? !!a.rbCloak : a.rbOn > a.now };
}
function brCast(a) {
  const p = a.hero, I = p && brInfo(a); if (!I) return false;
  if (I.id === "stalker") {                                             // ม่านพรางเงา: กดเปิด/ปิด ไม่จำกัดเวลา คูลดาวน์เริ่มนับตอนม่านคลาย
    if (a.rbCloak) { a.buff.vanish = 0; return true; } if (a.brCd > 0) return false;
    if (a.mp < BR.BRUNES.stalker.drain) { if (!(a.mpSay > a.now)) { a.mpSay = a.now + 1.2; say(a, p.x, p.y - 2.3, "มานาไม่พอ", "#7fb8ff"); } return false; }
    stlCast(a, p, 2); a.vanL = 3; a.vanRe = 0; a.rbCloak = 1; a.rbMp = a.mp; a.mounted = false; a.events.push({ type: "rune_stalker", x: p.x, y: p.y, size: 2 }); say(a, p.x, p.y - 2.7, BR.BRUNES.stalker.name + "!", BR.BRUNES.stalker.col); if (a.onRune) a.onRune("stalker"); return true;
  }
  if (a.brCd > 0) return false;
  if (a.mp < I.mp) { if (!(a.mpSay > a.now)) { a.mpSay = a.now + 1.2; say(a, p.x, p.y - 2.3, "มานาไม่พอ", "#7fb8ff"); } return false; }
  const tgt = nearest(a, 9);
  if (a.aim) { a.face.x = a.aim.x; a.face.y = a.aim.y; } else if (tgt) { const d = Math.hypot(tgt.x - p.x, tgt.y - p.y) || 1; a.face.x = (tgt.x - p.x) / d; a.face.y = (tgt.y - p.y) / d; }
  const id = I.id, D = BR.BRUNES[id], P = power(a, p) * BR.brK(I.L), fx = a.face.x, fy = a.face.y, now = a.now, ang = Math.atan2(fy, fx), mh = maxHp(a, p), FX = "rune_" + id;
  const ev = (type, x, y, size, an) => { if (a.events.length < 80) a.events.push({ type, x, y, size, ang: an || 0 }); };
  const foes = (x, y, r) => a.monsters.filter(m => m.hp > 0 && !m.pyl && Math.hypot(m.x - x, m.y - y) < r);
  const big = m => m.inst || m.beast || BOSSY[m.kind];
  const later = (t, f) => a.seq.push({ t, cx: null, f: () => { if (a.hero) f(a.hero); } });
  const front = m => { const dx = m.x - p.x, dy = m.y - p.y, d = Math.hypot(dx, dy) || 1; return d < 1.5 || (dx * fx + dy * fy) / d > 0.45; };
  a.swing = 0.3; a.calm = 0; a.mounted = false; ev(FX, p.x, p.y, 2.2);
  switch (id) {
    case "boss": for (const m of foes(p.x, p.y, 6)) if (front(m)) { hit(a, m, P * 2.5, fx * 3, fy * 3); freeze(m, 2); } for (let j = 1; j <= 3; j++) ev("frost", p.x + fx * j * 1.7, p.y + fy * j * 1.7, 0.9 + j * 0.5); break;
    case "dgboss": reveal(a, p.x, p.y, 6); for (const m of foes(p.x, p.y, 5.5)) { hit(a, m, P, 0, 0); freeze(m, 4); ev("pillar", m.x, m.y, 1.2); } a.rbRed = { t: now + 4, k: 0.3 }; a.rbOn = now + 4; break;
    case "wboss": reveal(a, p.x, p.y, 10, 8); for (const m of foes(p.x, p.y, 8)) if (!big(m) && !m.pvp) m.fear = 3; a.rbAlly = now + 8; a.rbOn = now + 8; ev("roar", p.x, p.y, 7); break;
    case "orcmage": for (let j = 0; j < 12; j++) later(0.5 + j * 0.62, h => { let t = null, bd = 6.5; for (const m of foes(h.x, h.y, 6.5)) { const d = Math.hypot(m.x - h.x, m.y - h.y); if (d < bd) { bd = d; t = m; } } if (t) { hit(a, t, P * 0.9, 0, 0); ev(FX, t.x, t.y, 0.9); } }); a.rbOn = now + 8; break;
    case "iceemp": a.zones.push({ type: "frost", x: p.x, y: p.y, r: 6, life: 8, max: 8, dps: P * 0.3, tick: 0, slow: 1, chill: 1 }); a.rbSpd = now + 8; a.rbOn = now + 8; ev("frost", p.x, p.y, 6); break;
    case "bloodknight": p.hp = Math.max(1, p.hp - Math.round(mh * 0.2)); a.rbPow = { t: now + 10, k: 1.6 }; a.rbLeech = now + 10; a.rbOn = now + 10; ev("form", p.x, p.y, 1.4); break;
    case "archmage": { const ox = p.x, oy = p.y; for (let d = 6; d >= 1; d -= 0.5) if (walkable(a, ox + fx * d, oy + fy * d, true)) { p.x = ox + fx * d; p.y = oy + fy * d; break; } ev("dark", ox, oy, 1.4); ev(FX, p.x, p.y, 1.6);
      later(0.8, () => { sweep(a, ox, oy, 3.5, P * 4); ev("blast", ox, oy, 3.5); ev(FX, ox, oy, 3); }); break; }
    case "stormknight": a.evadeT = Math.max(a.evadeT || 0, now + 0.95);
      for (let j = 0; j < 3; j++) later(j * 0.28, h => { let t = null, bd = 8; for (const m of foes(h.x, h.y, 8)) { const d = Math.hypot(m.x - h.x, m.y - h.y); if (d < bd) { bd = d; t = m; } } if (!t) return;
        const dx = t.x - h.x, dy = t.y - h.y, q = Math.hypot(dx, dy) || 1, nx = t.x + dx / q * 1.4, ny = t.y + dy / q * 1.4; ev("dash", h.x, h.y, 1, Math.atan2(dy, dx)); sweep(a, (h.x + t.x) / 2, (h.y + t.y) / 2, 2.4, P * 2); ev("shock", t.x, t.y, 1.6); ev(FX, t.x, t.y, 1.2);
        if (walkable(a, nx, ny, true)) { h.x = nx; h.y = ny; } a.face.x = dx / q; a.face.y = dy / q; }); break;
    case "spiderq": for (const m of foes(p.x, p.y, 6)) { hit(a, m, P * 0.8, 0, 0); freeze(m, 3); ev("trap", m.x, m.y, 1.2); }
      for (let k = 0; k < 4; k++) { const an = k * 1.57 + 0.6; addAlly(a, "spider", "ลูกแมงมุมราชินี", p.x + Math.cos(an) * 1.4, p.y + Math.sin(an) * 1.4, Math.round(mh * 0.35), P * 0.5, 4.2, 12, null); } break;
    case "magmatitan": { const cx = p.x + fx * 2.5, cy = p.y + fy * 2.5; sweep(a, cx, cy, 3.5, P * 3); ev("quake", cx, cy, 3.5); ev(FX, cx, cy, 3); a.zones.push({ type: "fire", x: cx, y: cy, r: 3.5, life: 6, max: 6, dps: P * 0.6, tick: 0 }); break; }
    case "nagaking": for (const m of foes(p.x, p.y, 7)) if (front(m)) { hit(a, m, P * 2, 0, 0); if (m.hp > 0 && !m.pvp) { if (!big(m)) { m.kx = fx * 10; m.ky = fy * 10; } m.dot = { t: 5, tk: 1, d: Math.max(1, P * 0.3) }; ev("toxic", m.x, m.y, 0.9); } } for (let j = 1; j <= 3; j++) ev(FX, p.x + fx * j * 2, p.y + fy * j * 2, 1.6); break;
    case "redwyrm": { const ox = p.x, oy = p.y; a.evadeT = Math.max(a.evadeT || 0, now + 1); ev("flame", ox, oy, 10, ang);
      for (let j = 1; j <= 5; j++) later(0.15 + j * 0.12, () => { const x = ox + fx * 2 * j, y = oy + fy * 2 * j; sweep(a, x, y, 2.2, P * 1.6); a.zones.push({ type: "fire", x, y, r: 2, life: 4, max: 4, dps: P * 0.4, tick: 0 }); ev("fire", x, y, 2); }); break; }
    case "rockbear": a.rbRed = { t: now + 6, k: 0.5 }; a.rbOn = now + 6; later(6, h => { sweep(a, h.x, h.y, 4, P * 3.5); ev("quake", h.x, h.y, 4); ev(FX, h.x, h.y, 3); }); break;
    case "lichking": a.rbLich = { t: now + 8, n: 8, P }; a.rbOn = now + 8; ev("soul", p.x, p.y, 2); break;
    case "minotaur": { const seen = new Set(); let blocked = false, x = p.x, y = p.y; ev("dash", x, y, 1, ang);
      for (let i = 0; i < 14; i++) { const nx = x + fx * 0.5, ny = y + fy * 0.5; if (!walkable(a, nx, ny, true)) { blocked = true; break; } x = nx; y = ny;
        for (const m of foes(x, y, 1.5)) { if (!seen.has(m)) { seen.add(m); hit(a, m, P * 2.5, 0, 0); } if (m.hp > 0 && !big(m) && !m.pvp) moveBy(a, m, fx * 0.5, fy * 0.5); } }
      p.x = x; p.y = y; for (const m of seen) if (m.hp > 0) freeze(m, blocked ? 3 : 1); if (blocked) { ev("quake", x, y, 2.5); say(a, x, y - 2, "อัดผนัง!", D.col); } ev(FX, x, y, 1.6); break; }
    case "hydra": { const T0 = tgt ? { x: tgt.x, y: tgt.y } : { x: p.x + fx * 4, y: p.y + fy * 4 }, heads = [0, 1, 2].map(k => ({ x: T0.x + Math.cos(k * 2.094 + 0.5) * 2.5, y: T0.y + Math.sin(k * 2.094 + 0.5) * 2.5 })); for (const h of heads) ev(FX, h.x, h.y, 1.4);
      for (let j = 0; j < 9; j++) later(0.4 + j * 0.45, () => { const hd = heads[j % 3], el = j % 3; let t = null, bd = 6; for (const m of foes(hd.x, hd.y, 6)) { const d = Math.hypot(m.x - hd.x, m.y - hd.y); if (d < bd) { bd = d; t = m; } } if (!t) return;
        sweep(a, t.x, t.y, 1.8, P * 1.1); if (el === 0) { if (t.hp > 0 && !t.pvp) t.dot = { t: 4, tk: 1, d: Math.max(1, P * 0.25) }; ev("toxic", t.x, t.y, 1.2); } else if (el === 1) { a.zones.push({ type: "fire", x: t.x, y: t.y, r: 1.6, life: 3, max: 3, dps: P * 0.3, tick: 0 }); ev("fire", t.x, t.y, 1.4); } else { if (t.hp > 0) freeze(t, 1); ev("frost", t.x, t.y, 1.2); } }); break; }
    case "abyssknight": { const pt = tgt ? { x: tgt.x, y: tgt.y } : { x: p.x + fx * 4, y: p.y + fy * 4 };
      for (const m of foes(pt.x, pt.y, 6)) { if (!big(m) && !m.pvp) { const dx = pt.x - m.x, dy = pt.y - m.y, d = Math.hypot(dx, dy); if (d > 0.8) moveBy(a, m, dx * (1 - 0.8 / d), dy * (1 - 0.8 / d)); } hit(a, m, P * 2, 0, 0); }
      ev(FX, pt.x, pt.y, 3); ev("slash", p.x + fx, p.y - 0.4 + fy, 2, ang); later(0.6, () => { sweep(a, pt.x, pt.y, 3, P * 2.5); ev("dark", pt.x, pt.y, 3); }); break; }
    case "eldertreant": { const fs = foes(p.x, p.y, 5.5); for (const m of fs) { hit(a, m, P, 0, 0); freeze(m, 2.5); ev("trap", m.x, m.y, 1.2); } const k = 0.05 + 0.03 * Math.min(8, fs.length);
      p.hp = Math.min(mh, p.hp + Math.round(mh * k)); for (const u of a.allies) if (u.hp > 0) u.hp = Math.min(u.max, u.hp + Math.round(u.max * k)); ev("heal", p.x, p.y, 2); say(a, p.x, p.y - 1.6, `+${Math.round(k * 100)}%`, "#8af09a"); break; }
    case "antemp": { let t = tgt && tgt.hp > 0 ? tgt : null, bd = 9; if (!t) for (const m of foes(p.x, p.y, 9)) { const d = Math.hypot(m.x - p.x, m.y - p.y); if (d < bd) { bd = d; t = m; } }
      if (!t) { sweep(a, p.x + fx * 1.6, p.y + fy * 1.6, 2.2, P * 2); ev("slash", p.x + fx, p.y - 0.4 + fy, 2, ang); break; }
      const dx = t.x - p.x, dy = t.y - p.y, d = Math.hypot(dx, dy) || 1, bx = t.x + dx / d * 1.3, by = t.y + dy / d * 1.3; ev("dark", p.x, p.y, 1.4);
      if (walkable(a, bx, by)) { p.x = bx; p.y = by; a.face.x = -dx / d; a.face.y = -dy / d; }
      hit(a, t, P * 4.5, 0, 0); if (t.hp > 0 && !big(t) && !t.pvp) freeze(t, 1.5); ev("slash", t.x, t.y - 0.4, 2.4, Math.atan2(-dy, -dx)); ev(FX, t.x, t.y, 1.6); say(a, t.x, t.y - 2.2, "จุดตาย!", D.col); break; }
    case "demonemp": a.rbPow = { t: now + 12, k: 1.25 }; a.rbBlood = now + 12; a.rbOn = now + 12; ev("form", p.x, p.y, 1.6); break;
  }
  a.mp -= I.mp; a.brCd = I.max; say(a, p.x, p.y - 2.7, D.name + "!", D.col); if (a.onRune) a.onRune(id); return true;
}
function stlCast(a, p, L) {                                            // ล่องหน: มอนที่ไม่ได้ไล่อยู่มองไม่เห็นเรา · Lv2 ขึ้นไปตัวที่ไล่อยู่ก็ลืมเรา
  const S = TRN.STL_LV[L]; a.buff.vanish = S.t; a.vanL = L; a.vanRe = S.re || 0;
  for (const m of a.monsters) { m.vanSaw = !S.lose && m.hp > 0 && m.chT !== undefined && a.now - m.chT < 1; if (S.lose && !m.pvp) { m.alert = 0; if (!heavy(m)) m.wind = 0; } }
  a.events.push({ type: "poof", x: p.x, y: p.y }); say(a, p.x, p.y - 2, "ล่องหน", "#c79bff"); return true;
}
function medCast(a, p, L) {                                            // สมาธิ: นั่งนิ่ง ฟื้นมานาเร็วขึ้นจนกว่าจะขยับ (กดซ้ำ = ลุก)
  if (a.med) { medStop(a); return false; }
  if (a.moving || a.swim || a.dashT > 0) { say(a, p.x, p.y - 2, "ต้องยืนนิ่งก่อน", "#b9b4d8"); return false; }
  a.med = L; a.medT = 0; say(a, p.x, p.y - 2, "นั่งสมาธิ", "#b9a8ff"); a.events.push({ type: "soul", x: p.x, y: p.y, size: 1 }); return true;
}
function medStop(a) { if (a.med >= 2 && a.medT >= 1) a.medNext = TRN.MED_LV[2].next; a.med = 0; }      // Lv2: นั่งครบ 1 วิ สกิลถัดไปแรงขึ้น 10%
// หัตถ์บัญชา: Lv1 ผลัก 3 ช่อง (ไม่มีเป้า = ดึงซากศพ 8 ช่อง) · Lv2 ยกลอย 1.5 วิแล้วโยน · Lv3 ทุก 30 วิ กวาดทั้งวงรัศมี 3 มาทุ่มรวม ขัดท่าใหญ่ของบอสได้
function handCast(a, p, L) {
  const t = nearest(a, 7.5), pw = power(a, p) * M(a, p).skill;
  if (t) { const d = Math.hypot(t.x - p.x, t.y - p.y) || 1; a.face.x = (t.x - p.x) / d; a.face.y = (t.y - p.y) / d; }
  if (!t) { let n = 0; for (const k of a.corpses) { const d = Math.hypot(k.x - p.x, k.y - p.y); if (d < TRN.HAND_LV[1].pull && d > 1.2) { k.x = p.x + (k.x - p.x) / d; k.y = p.y + (k.y - p.y) / d; n++; } }
    if (!n) { say(a, p.x, p.y - 2, "ไม่มีศัตรูหรือซากศพในระยะ", "#b9b4d8"); return false; }
    trG(a, "hand", 1); say(a, p.x, p.y - 2, `ดึงซากศพ ${n}`, "#9fd0ff"); a.events.push({ type: "dark", x: p.x, y: p.y }); return true; }
  if (L >= 3 && !(a.handBig > a.now)) {
    const c = { x: t.x, y: t.y }, grp = a.monsters.filter(m => m.hp > 0 && !m.pyl && !m.still && Math.hypot(m.x - c.x, m.y - c.y) < TRN.HAND_LV[3].sweep); a.handBig = a.now + TRN.HAND_BIG_CD;
    for (const m of grp) { handIntr(a, m, true); if (!heavy(m)) { m.x = c.x + (m.x - c.x) * 0.2; m.y = c.y + (m.y - c.y) * 0.2; m.cc = Math.max(m.cc || 0, 0.8); } hit(a, m, pw * 1.5, 0, 0); }
    if (grp.length >= 2) trG(a, "hand", 3);
    a.events.push({ type: "blast", x: c.x, y: c.y, size: 3 }); say(a, p.x, p.y - 2.4, "หัตถ์บัญชา: ทุ่มรวม!", "#9fd0ff"); return true;
  }
  const it = handIntr(a, t, L >= 3);
  if (L >= 2 && !heavy(t)) { const T = TRN.HAND_LV[2].lift; t.cc = Math.max(t.cc || 0, T); t.wind = 0; say(a, t.x, t.y - 2, "ยกลอย!", "#9fd0ff"); a.events.push({ type: "dark", x: t.x, y: t.y }); a.seq.push({ t: T, cx: null, f: () => handThrow(a, t, pw) }); if (!it) trG(a, "hand", 1); return true; }
  if (!heavy(t)) { const d = Math.hypot(t.x - p.x, t.y - p.y) || 1, n = TRN.HAND_LV[1].push * 2; for (let k = 0; k < n; k++) moveBy(a, t, (t.x - p.x) / d * 0.5, (t.y - p.y) / d * 0.5); t.cc = Math.max(t.cc || 0, 0.5); }
  hit(a, t, pw * 0.6, a.face.x, a.face.y); if (!it) trG(a, "hand", 1); a.events.push({ type: "blast", x: t.x, y: t.y, size: 1.2 }); return true;
}
function handIntr(a, m, boss) {                                        // ขัดท่าที่กำลังง้าง +4 · ท่าใหญ่ของบอสจริงขัดได้เฉพาะ Lv3 (หุ่นบอสในลานทดสอบขัดได้ทุกระดับ)
  let ok = false;
  if (m.big > 0) { m.big = 0; m.bigT = 7.2; for (let i = a.hazards.length - 1; i >= 0; i--) if (a.hazards[i].big === m) a.hazards.splice(i, 1); if (a.trial) a.trial.n++; ok = true; }
  else if (boss && heavy(m) && !m.pvp && a.hazards.some(z => z.m === m)) { for (let i = a.hazards.length - 1; i >= 0; i--) if (a.hazards[i].m === m) a.hazards.splice(i, 1); m.slamT = Math.max(m.slamT || 0, 2.5); ok = true; }
  else if (m.wind > 0 && !heavy(m)) { m.wind = 0; m.cd = Math.max(m.cd, 1); ok = true; }
  if (ok) { trG(a, "hand", 4); say(a, m.x, m.y - 2.4, a.trial && a.trial.id === "hand" ? `ขัดจังหวะ! ${a.trial.n}/5` : "ขัดจังหวะ!", "#ffe27a"); }
  return ok;
}
function handThrow(a, t, pw) {                                         // โยนไปทางที่หันอยู่ตอนปล่อย ชนตัวอื่นเสียเลือดทั้งคู่
  if (!a.hero || t.hp <= 0 || !a.monsters.includes(t)) return; const ux = a.face.x, uy = a.face.y;
  for (let k = 0; k < 10; k++) { moveBy(a, t, ux * 0.5, uy * 0.5); const o = a.monsters.find(o => o !== t && o.hp > 0 && !o.pyl && !o.still && !o.pvp && Math.hypot(o.x - t.x, o.y - t.y) < 1);
    if (o) { hit(a, o, pw * 1.2, ux, uy); hit(a, t, pw * 1.2, ux, uy); o.cc = Math.max(o.cc || 0, 0.6); trG(a, "hand", 3); a.events.push({ type: "blast", x: t.x, y: t.y, size: 1.6 }); say(a, t.x, t.y - 2, "ชน!", "#ffd24a"); return; } }
  hit(a, t, pw * 0.8, ux, uy); a.events.push({ type: "blast", x: t.x, y: t.y, size: 1 });
}
/* ลานทดสอบก่อน Lv3: ถ้ำเฉพาะตัว (enterCave tag "trial") ไม่มีบอสและฝูง ลานสร้างโจทย์ตามคอลัมน์บททดสอบเอง · ผ่าน = ตั้งธง (เกณฑ์ Lv3 ใช้ได้) */
const TR_DUMMY = { kind: "skeleton", dmg: 0, hp: 0 };
const trSpot = (a, x, y) => { for (let r = 0; r < 14; r += 0.5) for (let k = 0, n = Math.max(1, Math.round(r * 6)); k < n; k++) { const an = k / n * 6.283, qx = x + Math.cos(an) * r, qy = y + Math.sin(an) * r; if (walkable(a, qx, qy)) return { x: Math.floor(qx) + 0.5, y: Math.floor(qy) + 0.5 }; } return { ...CAVE_IN }; };
function trMob(a, kind, at, o) { const def = MONSTERS[kind], lvl = a.hero.lvl, hp = Math.round(def.hp * HARD_HP * (1 + 0.35 * (lvl - 1)) * lvHp(lvl)); const m = { id: a.nextId++, kind, lvl, ...trSpot(a, at.x, at.y), hp, max: hp, elite: false, dmg: def.dmg * HARD_DMG * mDmgL(lvl), cd: 0, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, trm: 1, ...o }; a.monsters.push(m); return m; }   // มอนลานทดสอบ: ฆ่าแล้วไม่มีของ (กันฟาร์ม)
const goalRing = (a, at, r) => a.hazards.push({ x: at.x, y: at.y, r, t: 1e6, max: 1e6, dmg: 0, m: TR_DUMMY, col: "120,255,140", fx: "none", goal: 1, ext: 1 });   // วงเขียวเป้าหมาย (ไม่มีวันระเบิด · ext: ไม่ให้ระบบสีวงเตือนทาเป็นสีแดง)
function trArena(a, cx, cy, r) {                       // เปิดลานโล่งรัศมี r (ผนังถ้ำในวงกลายเป็นพื้น) ให้แดชหลบและเดินวนได้
  const c = a.cave, n = c.n, f = c.tile[Math.floor(CAVE_IN.y) * n + Math.floor(CAVE_IN.x)];
  for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
    if (x < CAVE_O || y < CAVE_O || x >= CAVE_O + CAVE_SIZE || y >= CAVE_O + CAVE_SIZE || Math.hypot(x + 0.5 - cx, y + 0.5 - cy) > r) continue;
    const i = y * n + x; if (!passable(c.tile[i])) { c.tile[i] = f; c.elev[i] = CFG.SEA + 0.04; } }
}
const TK = { gain: trG, open: trOpenEv, say, hit, power, maxHp, def: a => a.bag.armor + eqStat(a, "def"), moveBy, foes, heavy, big: m => heavy(m) || !!m.elite || !!m.mech, addAlly, poison, end: trialEnd, arena: trArena, mob: trMob, goal: goalRing, sr: SR, wild: (a, p) => !a.cave && capitalDist(a, p.x, p.y) > WILD, spd: (a, p) => CLASSES[p.cls].speed * M(a, p).speed, DUMMY: TR_DUMMY, CX: CAVE_CX, IN: CAVE_IN, O: CAVE_O, S: CAVE_SIZE };   // ชุดเครื่องมือของทักษะติดตัวรอบ 5A (train.js)
function trialSetup(a) {
  const c = a.cave, id = c.inst.tr, p = a.hero, A = { x: CAVE_CX, y: CAVE_IN.y - 10 }, T = a.trial = { id, t: 0, n: 0, hit: 0, land: 0, done: 0, hv: new Set(), hp: p.hp };
  if (id === "dash" || id === "med" || id === "hand") { trArena(a, A.x, A.y, 9); p.x = A.x; p.y = id === "hand" ? A.y + 4 : A.y; }
  if (id === "run") {                                 // วิ่งหนีฝูงหมาป่าที่ไล่หลังจากปากถ้ำไปถึงวงเขียวปลายลาน · มีหมาป่าดักทางอีก 3 จุด
    const s0 = trSpot(a, CAVE_CX, CAVE_IN.y - 7), wk = PATHS[p.nation].id === "beast" ? "hound" : "wolf"; p.x = s0.x; p.y = s0.y; T.goal = { ...c.boss }; goalRing(a, T.goal, 2);   // สายสัตว์ป่า: หมาป่าธรรมดาไม่ทำร้าย ใช้หมาป่านรกแทน
    for (let k = 0; k < 5; k++) trMob(a, wk, { x: CAVE_IN.x + (k - 2) * 1.2, y: CAVE_IN.y }, { alert: 99, fast: 1, trw: 1 });
    for (const dy of [22, 36, 48]) for (let k = 0; k < 2; k++) trMob(a, wk, { x: CAVE_CX + k, y: CAVE_IN.y - dy }, { fast: 1 });
  } else if (id === "stl") {                          // ค่ายก็อบลิน: ธงวงเขียวกลางค่าย ก็อบลิน 6 ตัวเดินเวรรอบธง
    T.goal = trSpot(a, CAVE_CX, CAVE_IN.y - 24); trArena(a, T.goal.x, T.goal.y, 6); goalRing(a, T.goal, 1.2);
    for (let k = 0; k < 6; k++) { const r = 2.5 + (k % 2) * 2.5; trMob(a, "goblin", { x: T.goal.x + Math.cos(k * 1.05) * r, y: T.goal.y + Math.sin(k * 1.05) * r }, {}); }
  } else if (id === "hand") {                         // หุ่นบอสหอคอย: ง้างท่าใหญ่วงเหลือง (เหลือง = ขัดได้) ทุก 9 วินาที
    const B = T.boss = trMob(a, "golem", { x: A.x, y: A.y - 4 }, { trb: 1, elite: true, title: "หุ่นบอสเกต (ฝึกขัด)", bigT: 4 }); B.hp = B.max = B.hp * 40; B.dmg *= 0.4;
  } else if (id === "med") {                          // วงศัตรูล้อมรอบตัว ตีเบา (ครั้งละราว 0.5% ของชีวิตสูงสุด) เป็นแรงกดดันให้อยากลุก
    T.dm = Math.max(1, maxHp(a, p) * 0.005);
    for (let k = 0; k < 4; k++) trMob(a, k % 2 ? "slime" : "skeleton", { x: p.x + Math.cos(k * 1.57 + 0.4) * 6, y: p.y + Math.sin(k * 1.57 + 0.4) * 6 }, { alert: 99, dmg: T.dm });
  }
  if (TRN.T5[id]) TRN.T5[id].set(a, p, T, TK);       // ลานทดสอบรอบ 5A
}
function trialTick(a, p, dt) {
  const T = a.trial; T.t += dt;
  if (TRN.T5[T.id]) return TRN.T5[T.id].tick(a, p, dt, T, TK);
  if (T.id === "dash") {                              // ลูกธนู 40 ลูกใน 45 วินาที: แนววงเตือนเหลืองกว้าง 1.8 ช่อง เตือนแค่ 0.5 วินาที (เดินหนีไม่ทัน ต้องแดช) · หลัง 20 วินาทียิงไขว้ทีละ 2 ลูก
    T.fire = (T.fire === undefined ? 1.5 : T.fire) - dt;
    if (T.fire <= 0 && T.n < 40) { const two = T.t > 20 && T.n % 3 === 2 && T.n < 39; T.fire = two ? 1.9 : 1.02;
      for (let j = 0; j < (two ? 2 : 1); j++) { T.n++; const an = a.rand() * 6.283, cx = p.x + (a.hvx || 0) * 0.3, cy = p.y + (a.hvy || 0) * 0.3, ux = Math.cos(an), uy = Math.sin(an);   // เล็งดักหน้าทางที่กำลังเดิน
        for (let k = -3; k <= 3; k++) a.hazards.push({ x: cx + ux * k * 1.2, y: cy + uy * k * 1.2, r: 0.9, t: 0.5, max: 0.5, dmg: 0, m: TR_DUMMY, col: "255,214,90", fx: "none", vol: T.n }); } }
    if (T.hit > 3) return trialEnd(a, false, "โดนธนูเกิน 3 ลูก");
    if (T.t >= 45 && T.n >= 40 && !a.hazards.some(z => z.vol !== undefined)) return trialEnd(a, true);
  } else if (T.id === "run") {
    if (p.hp < T.hp - 0.5) return trialEnd(a, false, "โดนหมาป่ากัด");
    for (const m of a.monsters) if (m.trw && m.hp > 0) { const d = Math.hypot(m.x - p.x, m.y - p.y); if (d > 13) { const at = trSpot(a, p.x + (m.x - p.x) / d * 11, p.y + (m.y - p.y) / d * 11); m.x = at.x; m.y = at.y; } }   // ฝูงตามกลิ่น ไม่ทิ้งห่าง
    if (Math.hypot(p.x - T.goal.x, p.y - T.goal.y) < 2) return trialEnd(a, true);
  } else if (T.id === "stl") {
    if (a.monsters.some(m => m.saw && m.hp > 0)) return trialEnd(a, false, "ก็อบลินเห็นเราแล้ว");
    for (const m of a.monsters) if (m.trm && m.hp > 0 && !(m.alert > 0)) { const d = Math.hypot(T.goal.x - m.x, T.goal.y - m.y); if (d > 6) { m.wx = (T.goal.x - m.x) / d; m.wy = (T.goal.y - m.y) / d; m.wt = 2; } }   // เวรยามเดินวนในค่าย ไม่ออกไปไกล
    if (Math.hypot(p.x - T.goal.x, p.y - T.goal.y) < 1.3) return trialEnd(a, true);
  } else if (T.id === "hand") {
    const B = T.boss; if (!B || B.hp <= 0 || !a.monsters.includes(B)) return trialEnd(a, false, "หุ่นพังก่อนขัดครบ");
    if (T.n >= 5) return trialEnd(a, true);
    if (B.big > 0) { B.big -= dt; B.cc = Math.max(B.cc || 0, 0.05); if (B.big <= 0) { T.land++; B.bigT = 7.2; say(a, B.x, B.y - 3, `ท่าใหญ่ลง! ${T.land}/3`, "#ff9a8a"); if (T.land >= 3) return trialEnd(a, false, "ปล่อยให้ท่าใหญ่ลง 3 ครั้ง"); } }
    else if ((B.bigT -= dt) <= 0 && Math.hypot(B.x - p.x, B.y - p.y) < 14) { B.big = 1.8; say(a, B.x, B.y - 3, "ง้างท่าใหญ่! ขัดด้วยหัตถ์บัญชา", "#ffe27a");
      a.hazards.push({ x: p.x, y: p.y, r: 2.6, t: 1.8, max: 1.8, dmg: B.dmg * 1.6, m: B, col: "255,220,60", big: B }, { x: B.x, y: B.y, r: 3.4, t: 1.8, max: 1.8, dmg: B.dmg * 1.3, m: B, col: "255,220,60", big: B }); }
  } else if (T.id === "med") {                        // นั่งสมาธิต่อเนื่อง 30 วินาทีโดยมีศัตรูในระยะ 10 ช่อง · ลุกหรือขยับ = เริ่มนับใหม่
    if (a.med) { if (foes(a, p, 10)) T.n += dt; } else if (T.n > 0) { T.n = 0; say(a, p.x, p.y - 2.2, "หลุดสมาธิ เริ่มนับใหม่", "#ff9a8a"); }
    T.sp = (T.sp || 0) - dt; if (T.sp <= 0 && a.monsters.filter(m => m.hp > 0).length < 3) { T.sp = 3; const an = a.rand() * 6.283; trMob(a, "skeleton", { x: p.x + Math.cos(an) * 6, y: p.y + Math.sin(an) * 6 }, { alert: 99, dmg: T.dm }); }
    if (T.n >= 30) return trialEnd(a, true);
  }
  T.hp = p.hp;
}
function trialArrow(a, p, z) {                        // ลานทดสอบแดช: อยู่ในแนวธนูตอนยิง = โดน (กำลังแดชหรือหลบพลิ้วไม่นับ) · แนวเดียวกันนับครั้งเดียว
  const T = a.trial; if (!T || T.done || a.dashT > 0 || a.evadeT > a.now || T.hv.has(z.vol)) return;
  T.hv.add(z.vol); T.hit++; p.hp = Math.max(1, p.hp - Math.round(maxHp(a, p) * 0.04)); a.calm = 0; a.hurt = 0.25;
  say(a, p.x, p.y - 1.6, `โดนธนู ${T.hit}/3`, "#ff9a8a");
}
function trialEnd(a, ok, why) {
  const T = a.trial, p = a.hero; T.done = ok ? 1 : -1; let L = 0;
  for (let i = a.hazards.length - 1; i >= 0; i--) { const z = a.hazards[i]; if (z.goal || z.vol !== undefined || z.big) a.hazards.splice(i, 1); }
  for (let i = a.monsters.length - 1; i >= 0; i--) if (a.monsters[i].trm) a.monsters.splice(i, 1);      // จบแล้วลานสงบ (ไม่โดนรุมระหว่างรอออก)
  if (ok) { L = TRN.trPass(a.bag, T.id); if (a.cave) a.cave.won = true; }
  if (p) { say(a, p.x, p.y - 2.6, ok ? `ผ่านบททดสอบ${TRN.TRAIN[T.id].name}!` : `ไม่ผ่าน: ${why}`, ok ? "#ffe27a" : "#ff9a8a"); a.events.push({ type: ok ? "levelup" : "poof", x: p.x, y: p.y }); }
  if (a.onTrial) a.onTrial(T.id, ok, ok ? L : why);
}
// ข้อความสถานะลานทดสอบ (แถบบนจอ)
export function trialText(a) {
  const T = a.trial; if (!T) return ""; const nm = `บททดสอบ${TRN.TRAIN[T.id].name}`;
  if (T.done) return `${nm}: ${T.done > 0 ? "ผ่านแล้ว" : "ไม่ผ่าน"}`;
  if (TRN.T5[T.id]) return `${nm} · ${TRN.T5[T.id].txt(a, T)}`;
  return T.id === "dash" ? `${nm} · ธนู ${T.n}/40 · โดน ${T.hit}/3 · ${Math.floor(T.t)}/45 วิ` : T.id === "run" ? `${nm} · วิ่งไปวงเขียวปลายลาน ห้ามโดนกัด` : T.id === "stl" ? `${nm} · แตะธงวงเขียวกลางค่าย ห้ามถูกเห็น`
    : T.id === "hand" ? `${nm} · ขัดแล้ว ${T.n}/5 · ท่าใหญ่ลง ${T.land}/3` : `${nm} · นั่งสมาธิ ${Math.floor(T.n)}/30 วิ (ลุกหรือขยับ = เริ่มใหม่)`;
}

// ร่ายสกิลช่อง i (0..3 สกิลสาย, CLS = สกิลอาชีพ): เช็กพัก มานา ใส่ผลรูน แล้วหักมานาเมื่อสำเร็จ
function tryCast(a, i) {
  const p = a.hero, L = skLv(a.bag, i); if (!L) return false;
  const cds = a.form && i !== ULT ? a.fcd : a.pcd;                              // อัลติไม่เปลี่ยนตามร่าง ใช้เวลาพักชุดเดียว
  if (i === CLS ? a.skillCd > 0 : cds[i] > 0) return false;
  const def = i === CLS ? clsDef(p.cls, a.bag) : skDef(p.nation, i, a.form, H(a.bag).ul); if (!def) return false;
  const sf = SF(a), flow = (1 - (gearBonus(a.bag).sp.flow || 0)) * (1 + ((legFx(a.bag) || {}).mpUp || 0)), cost = Math.round(costOf(a, i, def, L) * flow * (1 - sf.cost)), bm = brMods(a.bag, i, def.type), cat = catOf(def.type);
  const free = MS(a, "int", 2) && ((a.castC || 0) + 1) % 5 === 0, focus = MS(a, "int", 0) && a.now - (a.lastCast === undefined ? -99 : a.lastCast) > 5;   // ร่ายซ้อน · จิตตั้งมั่น
  if (!free && a.mp < cost && !(SR(a, "kSang") && p.hp > (cost - a.mp) * 2 + 1)) { if (!(a.mpSay > a.now)) { a.mpSay = a.now + 1.2; say(a, p.x, p.y - 2.3, "มานาไม่พอ", "#7fb8ff"); } return false; }
  const fu = furyOf(a, i, def); if (fu && def.type !== "execute" && (a.fury || 0) < fu) { if (!(a.mpSay > a.now)) { a.mpSay = a.now + 1.2; say(a, p.x, p.y - 2.3, "ความคลั่งไม่พอ", "#ff8a5a"); } return false; }
  if (a.aim) { a.face.x = a.aim.x; a.face.y = a.aim.y; }
  a.rm = runeMods(a.bag, i); a.el = i === CLS ? a.rm.el : a.rm.el || PATH_EL[p.nation]; pre(a);
  const ps = PATH_ST[p.nation], cx = a.ctx = i === CLS ? { id: ++a.castN, w: 1 } : { id: ++a.castN, st: ps, cc: ps === "down" || ps === "air" || ps === "root" ? ST_CC[ps] : 0 };   // สกิลสายใส่สถานะประจำสาย · สกิลอาชีพ = สกิลอาวุธท่าแรก
  Object.assign(cx, { slot: i, bm, cost, rk: (bm.rk ? 1.3 : 1) * (1 + sf.rad), mul: bm.mul ? 1.18 : 0, ls: bm.ls ? 0.08 : 0, flow: bm.flow ? { n: 0, cost } : null }); if (bm.exec) cx.exec = Math.max(cx.exec || 1, 1.4);
  cx.sid = i === CLS ? "c" : "p" + i; cx.r0 = cx.id;                          // บอสต้านท่าซ้ำ: ชื่อท่า + การร่ายครั้งนี้
  if (focus) { cx.mul = (cx.mul || 1) * 1.2; say(a, p.x, p.y - 2.6, "จิตตั้งมั่น!", "#c9b8ff"); }
  if (a.medNext) { cx.mul = (cx.mul || 1) * a.medNext; a.medNext = 0; }       // สมาธิ Lv2: สกิลถัดไปแรงขึ้น
  const s0 = a.shots.length, z0 = a.zones.length, al0 = a.allies.length, b0 = cat === "buff" ? { ...a.buff, guard: a.guard } : null;
  if (i === CLS) { a.skCdB = 0; skill(a); a.skillCd = a.skCdB ? castFx(a, a.skCdB, a.skCdK * (bm.cd ? 0.78 : 1)) : castFx(a, a.skillCd, 1); }
  else { if (!pathSkill(a, i)) { a.rm = null; a.ctx = null; return false; } cds[i] = castFx(a, def.cd, skillCd(a.sim.nations[p.nation], i) * M(a, p).cd * skCdK(L) * (bm.cd ? 0.78 : 1)); }
  tagCast(a, cx, s0, z0);
  for (let k = z0; k < a.zones.length; k++) { const z = a.zones[k]; z.life *= 1 + sf.dur; z.max *= 1 + sf.dur; }      // สติปัญญา: โซนอยู่นานขึ้น
  for (let k = al0; k < a.allies.length; k++) { const u = a.allies[k]; if (Number.isFinite(u.life)) u.life *= 1 + sf.dur; }
  if (cat === "summon") for (let k = al0; k < a.allies.length; k++) if (!a.allies[k].src) smod(a.allies[k], bm);   // ลูกน้องที่สกิลเรียกตรง ๆ (ฝูงหมาป่า อัศวินมรณะ)
  if (b0) {                                          // สกิลบัฟ: จำคีย์บัฟที่สกิลนี้ตั้ง แล้วใส่ผลแขนง
    const keys = Object.keys(a.buff).filter(k => a.buff[k] > (b0[k] || 0)); if (a.guard > b0.guard) keys.push("guard");
    for (const k of keys) { const x = (bm.b_dur ? 1.5 : 1) * (1 + sf.dur); if (k === "guard") a.guard *= x; else a.buff[k] *= x; }
    if (keys.length) (a.bmods || (a.bmods = {}))[i] = { keys, heal: bm.b_heal, spd: bm.b_spd, dmg: bm.b_dmg, def: bm.b_def };
  }
  castExtras(a, bm);
  if (bm.echo && !NO_ECHO[def.type]) a.seq.push({ t: 0.6, cx: { ...cx, id: ++a.castN, mul: (cx.mul || 1) * 0.45, flow: null, lsAcc: 0 }, f: () => echoCast(a, i) });
  if (a.buff.twin > 0 && i !== ULT && !NO_ECHO[def.type]) a.seq.push({ t: 0.35, cx: { ...cx, id: ++a.castN, mul: (cx.mul || 1) * 0.4, flow: null, lsAcc: 0 }, f: () => echoCast(a, i, "เงาจำแลง!") });   // เงาจำแลง: ร่ายซ้ำแรง 40%
  a.ctx = null; chainStep(a, i === CLS ? "w0" : "p" + i);
  { const r = SO(a).r; let pay = cost;                                    // ผังวิญญาณ: เวทโลหิต วงจรมานา สะท้อนเวท
    if (a.mp < cost && r.kSang) { const hp = Math.round((cost - a.mp) * 2); p.hp = Math.max(1, p.hp - hp); pay = a.mp; say(a, p.x, p.y - 1.7, `-${hp} เลือดแทนมานา`, "#ff8a8a"); }
    if (free) { pay = 0; if (i === CLS) a.skillCd *= 0.5; else cds[i] *= 0.5; say(a, p.x, p.y - 2.9, "ร่ายซ้อน! ไม่ใช้มานา พักครึ่งเดียว", "#c9b8ff"); }
    a.castC = (a.castC || 0) + 1; a.lastCast = a.now; a.castG = a.now + 0.8;
    if (fu && def.type !== "execute" && !(a.buff.bmoon > 0)) a.fury = Math.max(0, (a.fury || 0) - fu);   // จันทร์เลือด: ความคลั่งไม่ลด
    a.mp = Math.max(0, a.mp - pay); if (r.cycle) a.mp = Math.min(manaMax(a.bag, p.lvl), a.mp + cost * 0.08 * Math.min(2, r.cycle));
    if (i === CLS && r.echo && a.rand() < 0.25) { a.skillCd = 0; say(a, p.x, p.y - 2.6, "สะท้อนเวท!", "#c9a8ff"); } }
  if (i !== CLS) BK.onCast(a, K, i, def);           // ตำราเผ่า: ผลหลังร่ายสำเร็จ (ความร้อนของอสูรเพลิง)
  mastery(a, i, 1); return true;
}
const NO_ECHO = { execute: 1, swap: 1, firesol: 1, devour: 1, leap: 1, hiveswap: 1, twin: 1, wolfking: 1, queen: 1, nightstorm: 1 };
// ผูกกระสุนและวงพื้นที่เกิดจากการร่ายครั้งนี้เข้ากับบริบทสกิล (สถานะ แขนง) · วงพื้นที่ขยายตามแขนงขยายวง
function tagCast(a, cx, s0, z0) {
  { let nx = null; for (let k = s0; k < a.shots.length; k++) a.shots[k].cx = a.shots[k].brk ? nx || (nx = { ...cx, st: null, cc: 0, noChill: 1 }) : cx; }      // ลิ่มน้ำแข็ง: ไม่ติดสถานะแช่แข็งประจำสาย ไม่สะสมความหนาว มีแค่ผลกระดูกหัก
  for (let k = z0; k < a.zones.length; k++) { const z = a.zones[k]; z.cx = cx; if (cx.rk) z.r *= cx.rk; }
}
// แขนงที่ทำงานตอนร่าย: คลื่นกระแทก ฟื้นเลือด ม่านกันดาเมจ
function castExtras(a, bm) {
  const p = a.hero; if (!p) return;
  if (bm.wave) { sweep(a, p.x, p.y, 3.2, power(a, p) * 1.2 * M(a, p).skill); for (const m of a.monsters) { const dx = m.x - p.x, dy = m.y - p.y, d = Math.hypot(dx, dy) || 1; if (d < 3.6 && !m.inst && !m.beast && !m.pvp) { m.kx = dx / d * 9; m.ky = dy / d * 9; } } a.events.push({ type: "blast", x: p.x, y: p.y, size: 3.2 }); }
  if (bm.heal) { const mh = maxHp(a, p), g = Math.round(mh * 0.06 * (1 + SF(a).sup)); p.hp = Math.min(mh, p.hp + g); say(a, p.x, p.y - 1.2, `+${g}`, "#7dff9a"); a.events.push({ type: "heal", x: p.x, y: p.y }); }
  if (bm.ward) { a.guard = Math.max(a.guard, 1.2); a.events.push({ type: "form", x: p.x, y: p.y, size: 1.2 }); }
}
// แขนงเสียงก้อง: ร่ายซ้ำเองแรงลดลง ไม่ใช้มานา ไม่เริ่มพักใหม่
function echoCast(a, i, txt) {
  const p = a.hero; if (!p || !skLv(a.bag, i)) return;
  const cx = a.ctx, s0 = a.shots.length, z0 = a.zones.length, cd = a.skillCd; a.echoing = true;
  let ok = true; if (i === CLS) { skill(a); a.skillCd = cd; } else ok = pathSkill(a, i);
  a.echoing = false; if (!ok) return;
  tagCast(a, cx, s0, z0); say(a, p.x, p.y - 2.6, txt || "เสียงก้อง!", txt ? "#c9b2ff" : "#9fe8ff");
}
// ดาวชำนาญ: นับการใช้สกิลจริง ครบเกณฑ์ได้ดาวใหม่
function mastery(a, i, n) {
  const p = a.hero, st = mxAdd(a.bag, i, n * (a.mxK || 1)); if (!st || !p) return;
  say(a, p.x, p.y - 3, `ชำนาญ ${"★".repeat(st)}`, "#ffd24a"); a.events.push({ type: "levelup", x: p.x, y: p.y });
  if (a.onMastery) a.onMastery(i, st);
}
function castFx(a, base, k) {                             // ผลของรูนหลังใช้สกิล: พักสั้นลง เสียงสะท้อน ฟื้นเลือด แตกกระจาย ระเบิดวง
  const p = a.hero, r = a.rm; a.rm = null; a.mounted = false; let cd = base * cdFloor(k * r.cd);
  if (r.echo && a.rand() < r.echo) { cd = 0.4; say(a, p.x, p.y - 2.2, "เสียงสะท้อน", "#9fe8ff"); }
  if (r.vamp) p.hp = Math.min(maxHp(a, p), p.hp + Math.round(maxHp(a, p) * r.vamp));
  if (r.split) { const t = nearest(a, 8) || p, d = power(a, p) * 0.35; for (let k = 0; k < 3; k++) { const x = t.x + Math.cos(k * 2.09 + a.now) * 1.6, y = t.y + Math.sin(k * 2.09 + a.now) * 1.6; sweep(a, x, y, 1.7, d); a.events.push({ type: "blast", x, y, size: 1.5 }); } }
  if (r.nova) { sweep(a, p.x, p.y, 3.3, power(a, p) * 0.6); for (const m of a.monsters) { const dx = m.x - p.x, dy = m.y - p.y, d = Math.hypot(dx, dy) || 1; if (d < 3.5 && !m.inst) { m.kx = dx / d * 9; m.ky = dy / d * 9; } } a.events.push({ type: "blast", x: p.x, y: p.y, size: 3 }); }
  field(a, p);
  return cd;
}
/* ---------- สกิลอาวุธท่า 2-5 (ท่า 1 = สกิลอาชีพ) ---------- */
const wcdOf = (a, cls) => a.wcd[cls] || (a.wcd[cls] = [0, 0, 0, 0]);
export const swGauge = a => (a.hero ? SW.ssGauge(a, maxHp) : null);   // เกจกลไกของชุดดาบสำหรับ HUD
export const wdef = (a, j) => { const p = a.hero; return p ? SW.ssDef(a.bag, p.cls, j, a.form) || wskDef(p.cls, j) : null; };   // ท่าอาวุธช่อง j ตามดาบที่ถือ (ไม่มีชุดดาบ = ท่าของอาชีพ)
export function wslot(a, j) {                        // ข้อมูลปุ่มสกิลอาวุธท่า j (1..4) สำหรับหน้าจอ
  const p = a.hero; if (!p) return null; const sk = SW.ssKey(a), d = wdef(a, j); if (!d) return null;
  const w = BL.wsMod(H(a.bag), p.cls, j, d, PATH_ST[p.nation]), sp = sk && d.sp, s = a.ss || {};
  const lack = d.pas ? 1 : d.kn ? !((s.kn === undefined ? 4 : s.kn) >= 1) : d.blood ? (s.blood || 0) < d.blood : d.heat ? (s.heat || 0) < d.heat : 0;
  return { def: d, L: Math.max(1, skLv(a.bag, CLS)), wl: w.L, mp: d.mp ? Math.round(wsMp(d, p.lvl) * w.mk) : 0, cd: d.pas ? Math.max(0, (s.gateCd || 0) - a.now) : wcdOf(a, sk || p.cls)[j - 1], open: sp ? SW.spOpen(a.bag) : empLv(H(a.bag)) >= WS_REQ[j], req: sp ? SW.SP_WL : WS_REQ[j], sp: sp ? 1 : 0, set: sk, lack: lack ? 1 : 0, chg: s.chg && s.chg.j === j ? 1 : 0 };
}
function wshot(a, ang, dmg, d, kind) {
  const p = a.hero, wave = kind === "wave", sp = d.speed || (wave ? 14 : CLASSES[p.cls].atk.speed || 15), rng = wave ? d.r || 10 : 9;
  a.shots.push({ x: p.x, y: p.y - 0.4, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: rng / sp, dmg, splash: 0, kind: wave ? "wave" : p.cls, pierce: d.pierce || wave ? new Set() : null, boom: d.boom || 0, heal: d.heal || 0, big: d.ult ? 1 : 0, cx: a.ctx });
}
function wcast(a, j) {
  const p = a.hero, sk = SW.ssKey(a), d0 = wdef(a, j); if (!d0) return false;
  const wm = BL.wsMod(H(a.bag), p.cls, j, d0, PATH_ST[p.nation]); let d = wm.d;          // ระดับท่าและแขนงที่อัปไว้
  const msg = (t, c) => { if (!(a.mpSay > a.now)) { a.mpSay = a.now + 1.2; say(a, p.x, p.y - 2.3, t, c); } return false; };
  if (a.form) return msg("คืนร่างมนุษย์ก่อนจึงใช้สกิลอาวุธได้", "#b9b4d8");
  if (sk && d0.sp) { if (!SW.spOpen(a.bag)) return msg(`สกิลพิเศษปลดเมื่ออาวุธเลเวล ${SW.SP_WL}`, "#b9b4d8"); }
  else if (empLv(H(a.bag)) < WS_REQ[j]) return msg(`ปลดที่เลเวลจักรพรรดิ ${WS_REQ[j]}`, "#b9b4d8");
  const cds = wcdOf(a, sk || p.cls); if (cds[j - 1] > 0) return false;
  if (!BD.armOK(a.bag)) return msg("แขนที่ถืออาวุธใช้ไม่ได้", "#ff9a8a"); if (a.st < fatC(a, "ws")) return msg("เหนื่อยเกินไป ยืนนิ่งเพื่อพัก", "#ffcf8a");
  const L = Math.max(1, skLv(a.bag, CLS)), sf = SF(a), cost = !d0.mp ? 0 : Math.round(wsMp(d0, p.lvl) * wm.mk * (1 - (gearBonus(a.bag).sp.flow || 0)) * (1 + ((legFx(a.bag) || {}).mpUp || 0)) * (1 - sf.cost));
  if (a.mp < cost) return msg("มานาไม่พอ", "#7fb8ff");
  if (a.aim) { a.face.x = a.aim.x; a.face.y = a.aim.y; }
  if (d.kind === "chain" && !nearest(a, d.r)) return msg("ไม่มีศัตรูในระยะ", "#b9b4d8");
  let sk0 = 1; if (sk) { const r = SW.ssPre(a, j, d, TS); if (r.err) return msg(r.err, "#b9b4d8"); if (r.defer) return false; d = r.d; sk0 = r.k; }   // ชุดท่าดาบ: ชาร์จ จังหวะ เกจ
  a.rm = runeMods(a.bag, CLS); a.el = a.rm.el; pre(a);
  const nat = a.sim.nations[p.nation], base = power(a, p) * (d.pw || 0) * skillPower(nat, CLS) * skPow(L) * M(a, p).skill * mxPow(a.bag, CLS) * wm.pk * sk0;
  a.ctx = { id: ++a.castN, w: 1, st: d.st, cc: d.cc || 0, crit: d.crit, exec: d.exec, kb: d.kb, rk: 1 + sf.rad, cost, ss: d.tag, base }; a.ctx.sid = "w" + j; a.ctx.r0 = a.ctx.id; if (a.medNext) { a.ctx.mul = a.medNext; a.medNext = 0; }
  chainStep(a, "w" + j); a.castG = a.now + 0.8; a.swing = 0.3; a.calm = 0;
  doW(a, d, base);
  say(a, p.x, p.y - 1.9, d.name, "#ffe9a0");
  cds[j - 1] = castFx(a, d.cd, skillCd(nat, CLS) * M(a, p).cd * skCdK(L) * wm.ck); a.st = Math.max(0, a.st - fatC(a, "ws"));
  if (sk) { if (d.tag === "stand") { a.ss.standT = a.now + d.t; a.ss.standAcc = 0; } SW.ssPost(a, j, d, cds, TS); }
  a.ctx = null; a.mp = Math.max(0, a.mp - cost); mastery(a, CLS, 0.5); return true;
}
function doW(a, d, base) {
  const p = a.hero, cx = a.ctx, n = d.n || 1, gap = d.gap || 0;
  const later = (t, f) => { if (t > 0.001) a.seq.push({ t, f, cx }); else f(); };
  const aimAt = r => { const P = a.hero, t = nearest(a, r); if (t) { const q = Math.hypot(t.x - P.x, t.y - P.y) || 1; a.face.x = (t.x - P.x) / q; a.face.y = (t.y - P.y) / q; } return t; };
  const dir = () => Math.atan2(a.face.y, a.face.x), ev = (type, x, y, size, ang) => a.events.push({ type, x, y, size, ang });
  const slash = (P, r) => ev(d.fx || "slash", P.x + a.face.x * (d.fx ? 0.3 : 0.8), P.y - 0.4 + a.face.y * 0.8, r, dir());
  const drag = (r, to) => { for (const m of a.monsters) { const dx = m.x - p.x, dy = m.y - p.y, q = Math.hypot(dx, dy); if (m.hp > 0 && !m.inst && !m.pyl && !m.pvp && !m.beast && !BOSSY[m.kind] && q > to && q < r) moveBy(a, m, -dx * (1 - to / q), -dy * (1 - to / q)); } };
  switch (d.kind) {
    case "arc":
      aimAt(d.r + 2); if (d.lock) a.lockT = n * gap + 0.15;
      for (let k = 0; k < n; k++) later(k * gap, () => { const P = a.hero; if (!P) return; if (d.lock) aimAt(d.r + 1.5); if (d.step) moveBy(a, P, a.face.x * d.step, a.face.y * d.step); sweep(a, P.x, P.y, d.r, base, dir(), d.arc); slash(P, d.r); a.swing = 0.15; });
      if (d.fin) later(n * gap, () => { const P = a.hero; if (!P) return; const x = P.x + a.face.x * 1.3, y = P.y + a.face.y * 1.3; sweep(a, x, y, 1.9, base * d.fin); ev("blast", x, y - 0.3, 1.9); });
      break;
    case "circle":
      for (let k = 0; k < n; k++) later(k * gap, () => { const P = a.hero; if (!P) return; sweep(a, P.x, P.y, d.r, base); const an = dir() + k * 1.3; if (d.fx) return ev(d.fx, P.x, P.y, d.r); ev("slash", P.x, P.y - 0.4, d.r * 1.4, an); ev("slash", P.x, P.y - 0.4, d.r * 1.4, an + Math.PI); if (n === 1) ev("blast", P.x, P.y, d.r); });
      break;
    case "leap": {
      const t = aimAt(d.r), lx = t ? t.x - a.face.x * 0.8 : p.x + a.face.x * Math.min(d.r, 4), ly = t ? t.y - a.face.y * 0.8 : p.y + a.face.y * Math.min(d.r, 4);
      const dx = lx - p.x, dy = ly - p.y, st = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 0.25));
      ev("poof", p.x, p.y); for (let i = 0; i < st; i++) moveBy(a, p, dx / st, dy / st);
      a.lockT = 0.2; later(0.12, () => { const P = a.hero; if (!P) return; sweep(a, P.x, P.y, d.ar, base); ev("blast", P.x, P.y, d.ar); });
      break;
    }
    case "dash": {
      aimAt(d.r + 1); const got = new Set();
      for (let i = 0; i < d.r * 4; i++) { const ox = p.x, oy = p.y; moveBy(a, p, a.face.x * 0.25, a.face.y * 0.25); if (ox === p.x && oy === p.y) break; for (const m of a.monsters) if (m.hp > 0 && !got.has(m) && Math.hypot(m.x - p.x, m.y - p.y) < 1.2) { got.add(m); hit(a, m, base, a.face.x, a.face.y); } }
      ev(d.fx || "slash", p.x - a.face.x, p.y - (d.fx === "bash" ? 0 : 0.4) - a.face.y, 2.4, dir());
      break;
    }
    case "hop":
      aimAt(9); ev("poof", p.x, p.y); for (let i = 0; i < d.r * 4; i++) moveBy(a, p, -a.face.x * 0.25, -a.face.y * 0.25);
      a.lockT = 0.15;
      later(0.12, () => { const P = a.hero; if (!P) return; aimAt(9);
        if (d.then === "arc") { sweep(a, P.x, P.y, d.tr, base, dir(), d.tarc); slash(P, d.tr); }
        else { const m2 = d.tn || 1; for (let k = 0; k < m2; k++) wshot(a, dir() + (k - (m2 - 1) / 2) * 0.12, base, d); } });
      break;
    case "chain": {
      const done = new Set(); a.lockT = n * gap + 0.1;
      for (let k = 0; k < n; k++) later(k * gap, () => {
        const P = a.hero; if (!P) return; let t = null, bd = d.r;
        for (const m of a.monsters) { if (!(m.hp > 0) || done.has(m)) continue; const q = Math.hypot(m.x - P.x, m.y - P.y); if (q < bd) { bd = q; t = m; } }
        if (!t) for (const m of done) if (m.hp > 0) { t = m; break; }
        if (!t) return; done.add(t);
        const an = k * 2.4, bx = t.x + Math.cos(an) * 0.9, by = t.y + Math.sin(an) * 0.9; ev("poof", P.x, P.y);
        if (walkable(a, bx, by)) { P.x = bx; P.y = by; } const fx = t.x - P.x, fy = t.y - P.y, fd = Math.hypot(fx, fy) || 1; a.face.x = fx / fd; a.face.y = fy / fd;
        hit(a, t, base, a.face.x, a.face.y); ev("slash", t.x, t.y - 0.4, 2, dir());
      });
      break;
    }
    case "shot": aimAt(9); for (let k = 0; k < n; k++) wshot(a, dir() + (k - (n - 1) / 2) * (d.spread || 0), base, d); break;
    case "wave": { aimAt(d.r || 10); const a0 = dir(); for (let k = 0; k < n; k++) later(k * gap, () => { if (a.hero) { wshot(a, a0, base, d, "wave"); a.swing = 0.15; } }); break; }
    case "rain": {
      const t = aimAt(9), x = t ? t.x : p.x + a.face.x * 4, y = t ? t.y : p.y + a.face.y * 4, fx = d.icon === "meteor" ? "firestorm" : d.st === "root" ? "trap" : "blast";
      for (let k = 0; k < n; k++) later(k * gap, () => { if (!a.hero) return; const jx = n > 1 ? (a.rand() - 0.5) * d.r : 0, jy = n > 1 ? (a.rand() - 0.5) * d.r : 0; sweep(a, x + jx, y + jy, d.r, base); ev(fx, x + jx, y + jy, d.r); });
      break;
    }
    case "pull":
      drag(d.r, 1); ev("dark", p.x, p.y, 2);
      later(0.25, () => { const P = a.hero; if (!P) return; sweep(a, P.x, P.y, d.ar, base); ev("blast", P.x, P.y, d.ar); });
      break;
    case "guard":
      a.guard = Math.max(a.guard, d.t); if (d.reflect) a.buff.thorns = Math.max(a.buff.thorns || 0, d.t);
      if (d.taunt) { drag(d.taunt, 1.4); later(0.15, () => { const P = a.hero; if (!P) return; sweep(a, P.x, P.y, 3, base); ev("blast", P.x, P.y, 3); }); }
      else { sweep(a, p.x, p.y, 2, base); ev("blast", p.x, p.y, 1.6); }
      break;
    case "heal":
      if (d.r && d.pw) { sweep(a, p.x, p.y, d.r, base); ev("blast", p.x, p.y, d.r); }
      for (let k = 0; k < n; k++) later(k * gap, () => { const P = a.hero; if (!P) return; const mh = maxHp(a, P), amt = Math.round(mh * d.heal); P.hp = Math.min(mh, P.hp + amt); say(a, P.x, P.y - 1.2, `+${amt}`, "#7dff9a"); ev("heal", P.x, P.y); for (const u of a.allies) if (d.all || Math.hypot(u.x - P.x, u.y - P.y) < 6) u.hp = d.all ? u.max : Math.min(u.max, u.hp + u.max * d.heal); });
      break;
    case "stealth": a.buff.stealth = d.t; ev("poof", p.x, p.y); for (const m of a.monsters) if (!m.pvp) m.alert = 0; break;
    case "x": SW.ssCast(a, d, base, TS); break;      // ท่ารูปแบบเฉพาะของชุดดาบ
  }
}
// ชาร์จฟัน: ปล่อยปุ่มแล้วออกท่าตามเวลาที่ชาร์จ (ระดับ 2 ต้องมีความชำนาญขั้น 3) · ความชำนาญขั้น 10 ชาร์จเต็มแล้วออกท่าลับประจำอาวุธ
const wgo = (a, d, k) => { const p = a.hero; if (!p) return; a.ctx = { id: ++a.castN, w: 1, st: d.st, cc: d.cc || 0, crit: d.crit, kb: d.kb, dot: 1 }; doW(a, d, power(a, p) * M(a, p).skill * (d.pw || 0) * k); a.ctx = null; };
export function release(a) {
  const p = a.hero, t = a.chg; a.chg = 0; a.chgCd = BL.CH_CD; if (!p || a.form) return 0;
  const wL = BL.wmLv(H(a.bag), p.cls), lv = BL.chargeLv(t, wL); if (!lv) return 0;
  if (a.aim) { a.face.x = a.aim.x; a.face.y = a.aim.y; }
  a.swing = 0.3; a.calm = 0;
  const S = BL.SECRET[bladeKey(a)];
  if (lv === 2 && S && wL >= BL.WM_SECRET && !(a.secCd > 0) && a.mp >= secMp(a)) {
    a.mp -= secMp(a); a.secCd = BL.SECRET_CD; a.secN = (a.secN || 0) + 1; chainStep(a, "sec");
    for (const d of S.seq) { if (d.at) a.seq.push({ t: d.at, cx: null, f: () => wgo(a, d, 1) }); else wgo(a, d, 1); }
    say(a, p.x, p.y - 2.6, `ท่าลับ · ${S.name}!`, "#ffd08a"); a.events.push({ type: "levelup", x: p.x, y: p.y }); a.finT = a.now + 1.6; a.finName = S.name;
    return 3;
  }
  const d0 = BL.CHARGE[bladeKey(a)]; if (!d0) return 0;
  const d = lv === 2 ? { ...d0, r: d0.r ? d0.r * 1.2 : d0.r, ar: d0.ar ? d0.ar * 1.2 : d0.ar } : d0;
  chainStep(a, "chg"); wgo(a, d, (lv === 2 ? 1.9 : 1) * (1 + 0.14 * SR(a, "pierce"))); a.chgN = (a.chgN || 0) + 1;
  say(a, p.x, p.y - 2, lv === 2 ? `${d.name} เต็มพลัง!` : d.name, lv === 2 ? "#ffd08a" : "#ffe9a0");
  if (lv === 2) a.events.push({ type: "blast", x: p.x + a.face.x, y: p.y - 0.3 + a.face.y, size: 1.2 });
  return lv;
}
// ท่าติดเล่ม: อาวุธแรงค์ A–S มีธาตุและท่าประจำธาตุ (ปุ่มแยก)
export const secMp = a => tierMp("M", a.hero ? a.hero.lvl : 1), artMp = a => tierMp("M", a.hero ? a.hero.lvl : 1);
export function artInfo(a) { const W = a.bag.eq && a.bag.eq.weapon, E = BL.elOf(W); return E ? { E, W, cd: a.artCd || 0, mp: artMp(a) } : null; }
export function weaponArt(a) {
  const p = a.hero; if (!p) return false; const I = artInfo(a);
  const msg = (t, c) => { if (!(a.mpSay > a.now)) { a.mpSay = a.now + 1.2; say(a, p.x, p.y - 2.3, t, c || "#b9b4d8"); } return false; };
  if (!I) return msg("อาวุธนี้ไม่มีธาตุ (เฉพาะอาวุธแรงค์ A–S)");
  if (a.form) return msg("คืนร่างมนุษย์ก่อนจึงใช้ท่าติดเล่มได้");
  if (a.artCd > 0) return false;
  if (a.mp < artMp(a)) return msg("มานาไม่พอ", "#7fb8ff");
  const d = I.E.art; if (a.aim) { a.face.x = a.aim.x; a.face.y = a.aim.y; }
  if (d.kind === "chain" && !nearest(a, d.r)) return msg("ไม่มีศัตรูในระยะ");
  chainStep(a, "art"); wgo(a, d, BL.elPow(I.W)); a.swing = 0.3; a.calm = 0;
  a.mp -= artMp(a); a.artCd = BL.ART_CD * M(a, p).cd; a.artN = (a.artN || 0) + 1;
  say(a, p.x, p.y - 2, d.name, I.E.color); return true;
}
// สลับอาวุธหลัก (อาชีพของร่าง) กับอาวุธรองที่เลือกไว้ · เลือดคงสัดส่วน · ออกจากร่างแล้วร่างกลับเป็นอาวุธเดิม
export function swapWeapon(a) {
  const p = a.hero; if (!p || a.swapCd > 0) return false; const h = H(a.bag), base = a.base || p.cls, alt = h.cls2 && CLASSES[h.cls2] && h.cls2 !== base ? h.cls2 : null;
  if (!alt && !a.wcls) { say(a, p.x, p.y - 2.2, "ยังไม่ได้เลือกอาวุธรอง (เมนู > สกิล)", "#b9b4d8"); return false; }
  const r = Math.max(0, p.hp) / maxHp(a, p);
  if (a.wcls) { p.cls = a.base; a.wcls = a.base = null; } else { a.base = p.cls; p.cls = a.wcls = alt; }
  p.hp = Math.max(1, Math.round(r * maxHp(a, p))); a.swapCd = SWAP_CD; a.atkCd = 0; a.form = a.form === "beast" ? null : a.form; chainStep(a, "s" + p.cls);
  say(a, p.x, p.y - 2.2, `สลับเป็น${CLASSES[p.cls].name}`, "#ffe9a0"); a.events.push({ type: "form", x: p.x, y: p.y, size: 1 });
  if (dualOn(a) && !a.form) {                           // ชักดาบคู่: สลับเข้าสายถือสองมือแล้วพุ่งฟันไปข้างหน้า 4 ช่อง
    const tg = nearest(a, 6); if (tg) { const q = Math.hypot(tg.x - p.x, tg.y - p.y) || 1; a.face.x = (tg.x - p.x) / q; a.face.y = (tg.y - p.y) / q; }
    const pw = power(a, p) * 1.2, done = new Set();
    for (let i = 0; i < 16; i++) { const ox = p.x, oy = p.y; moveBy(a, p, a.face.x * 0.25, a.face.y * 0.25); if (ox === p.x && oy === p.y) break;
      for (const m of a.monsters) if (m.hp > 0 && !m.pyl && !done.has(m) && Math.hypot(m.x - p.x, m.y - p.y) < 1.4) { done.add(m); hit(a, m, pw, a.face.x, a.face.y); } }
    say(a, p.x, p.y - 1.7, "ชักดาบคู่!", "#9fe8ff"); a.events.push({ type: "slash", x: p.x, y: p.y - 0.4, ang: Math.atan2(a.face.y, a.face.x), size: 2.4 });
  }
  return true;
}
function pre(a) { const p = a.hero; if (a.rm.pull) { for (const m of a.monsters) { const dx = m.x - p.x, dy = m.y - p.y, d = Math.hypot(dx, dy); if (m.hp > 0 && !m.inst && !m.pyl && d > 1.6 && d < 5.5) moveBy(a, m, -dx * (1 - 1.5 / d), -dy * (1 - 1.5 / d)); } a.events.push({ type: "dark", x: p.x, y: p.y }); } }
// input: { mx, my (-1..1), attack, skill, potion, path: 0..3 | -1, alt (แปลงร่าง/เก็บเงา), awake }
// ---------- บอสเกตชุดใหม่และลูกน้องที่ฉลาด ----------
const CALLS = { lichking: "boneguard", minotaur: "bullkin", hydra: "hydraling", abyssknight: "abysssquire", eldertreant: "sproutling", orcmage: "orc", iceemp: "iceelf", archmage: "wraith", spiderq: "spider", magmatitan: "hound", nagaking: "naga" };
const hz = (a, m, x, y, r, t, k, o) => { const z = { x, y, r, t, max: t, dmg: m.dmg * k, m, ...o }; z.col = teleCol(z); a.hazards.push(z); };   // วงเตือนใช้สีกลางของทั้งเกม
function addMinion(a, m, kd, x, y, elite) {
  const df = MONSTERS[kd], ak = a.cave && a.cave.ak || 1, L = m.lvl || 1, hp = Math.round(df.hp * HARD_HP * ak * (1 + 0.35 * (L - 1)) * lvHp(L) * (elite ? 2.2 : 1));
  const o = { id: a.nextId++, kind: kd, lvl: L, x, y, hp, max: hp, elite: !!elite, dmg: df.dmg * HARD_DMG * ak * mDmgL(L) * (elite ? 1.3 : 0.8), cd: 0, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, alert: 20, lord: m.id };
  a.monsters.push(o); a.events.push({ type: kd === "iceelf" ? "frost" : "summon", x, y, size: 1 }); return o;
}
// จุดที่เป้าจะอยู่อีก t วินาที (ยิงดักทาง)
const lead = (a, p, t) => ({ x: p.x + (a.hvx || 0) * t, y: p.y + (a.hvy || 0) * t });
export const RAGE_AT = 0.5, RAGE_DMG = 1.15, RAGE_ASPD = 0.35;      // เฟสคลั่งของบอสทุกตัว: เลือดต่ำกว่า 50% · ดาเมจ ×1.15 · ตีปกติถี่ขึ้น 35%
const MECH = {
  // ---------- บอสชุดดันเจี้ยนใหม่ (แต่ละตัว 2 ท่า ใช้วงเตือนกลางของเกม) ----------
  // ราชันลิช: วงวิญญาณล้อมตัวเราเป็นรูปดาว · เสาเพลิงวิญญาณตามรอยเท้า 3 จุด
  lichking(a, m, p, dt, d) {
    const C = "90,255,170";
    if (m.slamT <= 0 && d < 12) { m.slamT = m.rage ? 4 : 5.8; say(a, m.x, m.y - 3.8, "วงวิญญาณ!", "#8affc0"); const n = m.rage ? 7 : 5, o = a.rand() * 6.283;
      for (let j = 0; j < n; j++) { const an = o + j / n * 6.283; hz(a, m, p.x + Math.cos(an) * 3, p.y + Math.sin(an) * 3, 1.5, 1.1, 1.3, { col: C, fx: "soul" }); } hz(a, m, p.x, p.y, 1.6, 1.9, 1.7, { col: C, fx: "drain", leech: 0.3 }); }
    m.t2 = (m.t2 === undefined ? 2.5 : m.t2) - dt;
    if (m.t2 <= 0 && d < 13) { m.t2 = m.rage ? 3.2 : 4.6; say(a, m.x, m.y - 3.8, "เพลิงวิญญาณ!", "#8affc0"); for (let k = 0; k < 3; k++) { const c = lead(a, p, 0.5 + k * 0.5); hz(a, m, c.x, c.y, 1.7, 0.9 + k * 0.45, 1.4, { col: C, fx: "pillar" }); } }
  },
  // มิโนทอร์จอมขวาน: ขวานกวาดครึ่งวงกว้าง · กระทืบพื้นคลื่นกระแทก 2 ชั้น
  minotaur(a, m, p, dt, d) {
    const C = "255,150,60";
    if (m.slamT <= 0 && d < 5) { m.slamT = m.rage ? 2.8 : 4.2; const dx = p.x - m.x, dy = p.y - m.y, L = Math.hypot(dx, dy) || 1, an = Math.atan2(dy, dx); say(a, m.x, m.y - 3.8, "ขวานกวาด!", "#ffb070"); m.wind = 0.6; m.cd = 1.1;
      for (let j = -2; j <= 2; j++) hz(a, m, m.x + Math.cos(an + j * 0.45) * 2.6, m.y + Math.sin(an + j * 0.45) * 2.6, 1.5, 0.7, 1.8, { col: C, fx: j ? "none" : dx < 0 ? "cleaveL" : "cleave" }); }
    m.t2 = (m.t2 === undefined ? 4 : m.t2) - dt;
    if (m.t2 <= 0 && d < 10) { m.t2 = m.rage ? 5 : 7; say(a, m.x, m.y - 3.8, "กระทืบพสุธา!", "#ffb070"); m.wind = 0.8; m.cd = 1.4; hz(a, m, m.x, m.y, 3, 0.9, 1.6, { col: C, fx: "quake" });
      for (let j = 0; j < 10; j++) { const an = j / 10 * 6.283; hz(a, m, m.x + Math.cos(an) * 5.2, m.y + Math.sin(an) * 5.2, 1.5, 1.5, 1.2, { col: C, fx: j % 3 ? "none" : "quake" }); } }
  },
  // ไฮดราสามหัว: สามหัวพ่นพิษเป็นสามแนว · ฉกดักทางแล้วทิ้งบ่อพิษ
  hydra(a, m, p, dt, d) {
    const C = "120,230,90";
    if (m.slamT <= 0 && d < 11) { m.slamT = m.rage ? 3.6 : 5.2; say(a, m.x, m.y - 3.6, "สามหัวพ่นพิษ!", "#b8ff8a"); const an = Math.atan2(p.y - m.y, p.x - m.x); m.wind = 0.7; m.cd = 1.2;
      for (const o of [-0.5, 0, 0.5]) for (let k = 1; k <= 4; k++) hz(a, m, m.x + Math.cos(an + o) * k * 2.1, m.y + Math.sin(an + o) * k * 2.1, 1.25, 0.7 + k * 0.16, 1.3, { col: C, fx: k % 2 ? "poison" : "none" }); }
    m.t2 = (m.t2 === undefined ? 3 : m.t2) - dt;
    if (m.t2 <= 0 && d > 2.5 && d < 12) { m.t2 = m.rage ? 2.8 : 4; say(a, m.x, m.y - 3.6, "ฉก!", "#b8ff8a"); const c = lead(a, p, 0.8); hz(a, m, c.x, c.y, 1.8, 0.8, 1.7, { col: C, fx: "toxic" });
      for (let k = 1; k <= 3; k++) hz(a, m, c.x, c.y, 1.5, 0.8 + k, 0.4, { col: "90,180,60", fx: "none" }); }
  },
  // อัศวินเหวลึก: ฟันกากบาท 2 จังหวะ · ดาบเหวตกจากฟ้าเรียงเป็นแถวไล่ตาม
  abyssknight(a, m, p, dt, d) {
    const C = "190,110,255";
    if (m.slamT <= 0 && d < 5.5) { m.slamT = m.rage ? 2.6 : 4; const an = Math.atan2(p.y - m.y, p.x - m.x); say(a, m.x, m.y - 3.8, "กางเขนเหว!", "#d0a0ff"); m.wind = 0.55; m.cd = 1.1;
      for (const [o, t] of [[0.785, 0.6], [-0.785, 1.0]]) for (let k = -2; k <= 2; k++) hz(a, m, m.x + Math.cos(an) * 2.4 + Math.cos(an + o + 1.57) * k * 1.3, m.y + Math.sin(an) * 2.4 + Math.sin(an + o + 1.57) * k * 1.3, 1.1, t, 1.6, { col: C, fx: k ? "none" : "dark" }); }
    m.t2 = (m.t2 === undefined ? 3.5 : m.t2) - dt;
    if (m.t2 <= 0 && d < 13) { m.t2 = m.rage ? 3.6 : 5.4; say(a, m.x, m.y - 3.8, "ดาบเหวร่วง!", "#d0a0ff"); const n = m.rage ? 6 : 4; for (let k = 0; k < n; k++) { const c = lead(a, p, 0.3 + k * 0.35); hz(a, m, c.x + (a.rand() - 0.5) * 1.2, c.y + (a.rand() - 0.5) * 1.2, 1.4, 0.8 + k * 0.3, 1.5, { col: C, fx: "boom" }); } }
  },
  // พฤกษาโบราณ: รากแทงขึ้นเป็นแนวยาวหาเรา · สปอร์โปรยเป็นวงกว้างรอบตัว
  eldertreant(a, m, p, dt, d) {
    const C = "150,210,80";
    if (m.slamT <= 0 && d < 13) { m.slamT = m.rage ? 3 : 4; say(a, m.x, m.y - 4, m.rage ? "รากทะลวงสามทาง!" : "รากทะลวง!", "#c8f08a"); const an0 = Math.atan2(p.y - m.y, p.x - m.x); m.wind = 0.6; m.cd = 1.2;
      for (const an of m.rage ? [an0 - 0.5, an0, an0 + 0.5] : [an0]) for (let k = 1; k <= 7; k++) hz(a, m, m.x + Math.cos(an) * k * 1.8, m.y + Math.sin(an) * k * 1.8, 1.3, 0.5 + k * 0.14, 1.6, { col: C, fx: k % 2 ? "trap" : "none" }); }      // คลั่ง: รากแตกสามแนว
    m.t2 = (m.t2 === undefined ? 4 : m.t2) - dt;
    if (m.t2 <= 0 && d < 11) { m.t2 = m.rage ? 4.5 : 6; say(a, m.x, m.y - 4, "ละอองสปอร์!", "#c8f08a"); const n = m.rage ? 12 : 8; for (let j = 0; j < n; j++) { const an = a.rand() * 6.283, r = 2 + a.rand() * 6; hz(a, m, m.x + Math.cos(an) * r, m.y + Math.sin(an) * r, 1.6, 1.2 + a.rand() * 0.8, 1.2, { col: C, fx: j % 2 ? "poison" : "none" }); } }
  },
  // ออร์กยักษ์จอมเวท (A+): เสาเวทเขียวลงตรงเราและรอบตัว · ลูกไฟเวทเป็นแนวจากตัวมันถึงเรา · คลั่งแล้ววาร์ปหนี
  orcmage(a, m, p, dt, d) {
    if (m.slamT <= 0) { m.slamT = m.rage ? 3.4 : 5; say(a, m.x, m.y - 3.4, "เสาเวทอสูร!", "#9aff6a");
      const c = lead(a, p, 0.5); for (let k = 0; k < 3; k++) { const an = k * 2.09 + a.rand(), r = k ? 2.2 : 0, x = c.x + Math.cos(an) * r, y = c.y + Math.sin(an) * r; hz(a, m, x, y, 1.6, 1.05, 1.5, { col: "90,255,90", fx: "none" }); a.events.push({ type: "pillar", x, y, size: 1.6 }); } }
    m.boltT = (m.boltT === undefined ? 2.5 : m.boltT) - dt;
    if (m.boltT <= 0 && d < 12) { m.boltT = m.rage ? 4.5 : 6.5; say(a, m.x, m.y - 3.4, "ลูกไฟเวท!", "#b8ff9a");
      const dx = p.x - m.x, dy = p.y - m.y, L = Math.hypot(dx, dy) || 1; for (let k = 1; k <= 6; k++) { const s = Math.min(L + 1.5, k * 1.6); hz(a, m, m.x + dx / L * s, m.y + dy / L * s, 1.1, 0.45 + k * 0.13, 1.1, { col: "90,255,90", fx: "boom" }); } }
    if (m.rage) { m.blinkT = (m.blinkT === undefined ? 1 : m.blinkT) - dt;
      if (m.blinkT <= 0 && d < 3) { m.blinkT = 7; a.events.push({ type: "dark", x: m.x, y: m.y }); const an = a.rand() * 6.283; moveBy(a, m, Math.cos(an) * 6, Math.sin(an) * 6); a.events.push({ type: "dark", x: m.x, y: m.y }); say(a, m.x, m.y - 3.4, "วาร์ป!", "#9aff6a"); } }
    if (d < 4 && !m.wind) { const dx = m.x - p.x, dy = m.y - p.y, L = Math.hypot(dx, dy) || 1; moveBy(a, m, dx / L * 0.8 * dt, dy / L * 0.8 * dt); }   // จอมเวทค่อยๆ ถอยรักษาระยะ
  },
  // เอลฟ์จักรพรรดิน้ำแข็ง: ฝนหินน้ำแข็งดักทาง · วงน้ำแข็งรอบตัวเมื่อเราเข้าใกล้ (ช้าลง) · วาร์ปไปฟันด้านหลัง
  iceemp(a, m, p, dt, d) {
    if (m.slamT <= 0) { m.slamT = m.rage ? 3.6 : 5.5; say(a, m.x, m.y - 3.6, "ฝนผลึกน้ำแข็ง!", "#bfeaff");
      for (let k = 0; k < 5; k++) { const c = lead(a, p, 0.9), an = a.rand() * 6.283, r = k ? 1.2 + a.rand() * 2 : 0; hz(a, m, c.x + Math.cos(an) * r, c.y + Math.sin(an) * r, 1.25, 1 + k * 0.08, 1.3, { col: "140,210,255", fx: "none", chill: 2 }); a.events.push({ type: "icicle", x: c.x + Math.cos(an) * r, y: c.y + Math.sin(an) * r, size: 1.25 }); } }
    m.novaT = (m.novaT === undefined ? 2 : m.novaT) - dt;
    if (m.novaT <= 0 && d < 3) { m.novaT = 6; say(a, m.x, m.y - 3.6, "ราชันย์เหมันต์!", "#e8f8ff"); hz(a, m, m.x, m.y, 3.4, 0.85, 1.6, { col: "140,210,255", fx: "nova", chill: 3 }); }
    m.blinkT = (m.blinkT === undefined ? 6 : m.blinkT) - dt;
    if (m.blinkT <= 0 && d > 3.5 && d < 14) { m.blinkT = m.rage ? 5 : 8; a.events.push({ type: "frost", x: m.x, y: m.y, size: 1.2 });
      const fx = a.face ? a.face.x : 1, fy = a.face ? a.face.y : 0; m.x = p.x - fx * 1.3; m.y = p.y - fy * 1.3; a.events.push({ type: "frost", x: m.x, y: m.y, size: 1.2 }); m.wind = 0.45; m.cd = 0.9; say(a, m.x, m.y - 3.6, "ข้างหลัง!", "#bfeaff"); }
  },
  // อัศวินสีเลือด (S): ฟันเลือดเป็นวงหน้า (ง้างสั้น) · พุ่งชาร์จหาเรา · ครึ่งเลือดปลดผนึก ดูดเลือดรอบตัว · ตีโดนแล้วฟื้นเลือด
  bloodknight(a, m, p, dt, d) {
    if (m.hold > 0) { m.hold -= dt; m.wind = 0; return true; }                     // ง้างก่อนพุ่ง: ยืนนิ่งให้เห็นแนว
    if (m.dash > 0) { m.dash -= dt; const s = 11 * dt; moveBy(a, m, m.dvx * s, m.dvy * s); if (!m.dashHit && Math.hypot(p.x - m.x, p.y - m.y) < 1.3) { m.dashHit = 1; hurtHero(a, { dmg: m.dmg * 1.5, kind: m.kind, x: m.x, y: m.y }); a.events.push({ type: "hit", x: p.x, y: p.y - 0.4, ang: Math.atan2(m.dvy, m.dvx) }); }
      if (m.dash <= 0 && m.chN > 0) { m.chN--; const c = lead(a, p, 0.4), dx = c.x - m.x, dy = c.y - m.y, L = Math.hypot(dx, dy) || 1; m.dvx = dx / L; m.dvy = dy / L; m.dash = Math.min(0.9, (L + 1) / 11) + 0.45; m.dashHit = 0; say(a, m.x, m.y - 3.6, "ชาร์จซ้ำ!", "#ff2a1a"); for (let k = 1; k <= 4; k++) hz(a, m, m.x + m.dvx * k * 2.2, m.y + m.dvy * k * 2.2, 0.9, 0.4 + k * 0.08, 0.9, { col: "255,30,40", fx: "none" }); m.hold = 0.4; } return true; }      // คลั่ง: พุ่งชาร์จสองจังหวะ
    if (m.slamT <= 0 && d < 4.5) { m.slamT = m.rage ? 2.2 : 3.4; const dx = p.x - m.x, dy = p.y - m.y, L = Math.hypot(dx, dy) || 1, cx = m.x + dx / L * 1.8, cy = m.y + dy / L * 1.8;
      say(a, m.x, m.y - 3.6, "ฟันโลหิต!", "#ff5a4a"); m.wind = 0.5; m.cd = 1; hz(a, m, cx, cy, 2.4, 0.5, 1.9, { col: "255,30,40", fx: "none", leech: 0.4 }); a.events.push({ type: dx < 0 ? "cleaveL" : "cleave", x: m.x, y: m.y, size: 1 });
      if (m.rage) hz(a, m, m.x, m.y, 3, 1.1, 1.2, { col: "255,30,40", fx: "drain", leech: 0.3 }); }
    m.chargeT = (m.chargeT === undefined ? 5 : m.chargeT) - dt;
    if (m.chargeT <= 0 && d > 3.5 && d < 14) { m.chargeT = m.rage ? 3.8 : 6; m.chN = m.rage ? 1 : 0; const c = lead(a, p, 0.5), dx = c.x - m.x, dy = c.y - m.y, L = Math.hypot(dx, dy) || 1; m.dvx = dx / L; m.dvy = dy / L; m.dash = Math.min(0.9, (L + 1) / 11) + 0.45; m.dashHit = 0; m.wind = 0;
      say(a, m.x, m.y - 3.6, "พุ่งชาร์จ!", "#ff5a4a"); for (let k = 1; k <= 4; k++) hz(a, m, m.x + m.dvx * k * 2.2, m.y + m.dvy * k * 2.2, 0.9, 0.45 + k * 0.08, 0.9, { col: "255,30,40", fx: "none" }); m.hold = 0.45; }
    if (!m.seal && m.hp < m.max * 0.5) { m.seal = 1; say(a, m.x, m.y - 3.6, "ปลดผนึกโลหิต!", "#ff2a1a"); m.dmg *= 1.2; hz(a, m, m.x, m.y, 4.5, 1.4, 1.5, { col: "255,30,40", fx: "drain", leech: 1 }); }
  },
  // มหาจอมเวทอเวจี: ลูกแก้วม่วงตกเป็นวงดักทาง · ลำแสงเป็นแนวยาว · ถูกประชิดแล้ววาร์ปหนีทิ้งระเบิดเวท · เรียกภูต · คลั่งแล้วฝนอุกกาบาตทั้งห้อง
  archmage(a, m, p, dt, d) {
    const C = "176,122,255";
    if (m.slamT <= 0) { m.slamT = m.rage ? 3 : 4.5; say(a, m.x, m.y - 3.6, "ลูกแก้วอเวจี!", "#d8b0ff");
      for (let k = 0; k < 4; k++) { const c = lead(a, p, 0.6), an = k * 1.571 + a.rand(), r = k ? 2 : 0; hz(a, m, c.x + Math.cos(an) * r, c.y + Math.sin(an) * r, 1.4, 0.95 + k * 0.08, 1.3, { col: C, fx: "dark" }); } }
    m.beamT = (m.beamT === undefined ? 3 : m.beamT) - dt;
    if (m.beamT <= 0 && d < 13) { m.beamT = m.rage ? 4.5 : 6; say(a, m.x, m.y - 3.6, "ลำแสงอเวจี!", "#d8b0ff"); const c = lead(a, p, 0.3), dx = c.x - m.x, dy = c.y - m.y, L = Math.hypot(dx, dy) || 1;
      for (let k = 1; k <= 9; k++) hz(a, m, m.x + dx / L * k * 1.5, m.y + dy / L * k * 1.5, 0.95, 0.85, 1.6, { col: C, fx: k % 3 ? "none" : "dark" }); }
    m.blinkT = (m.blinkT === undefined ? 2 : m.blinkT) - dt;
    if (m.blinkT <= 0 && d < 3.2) { m.blinkT = m.rage ? 3 : 4.5; hz(a, m, m.x, m.y, 2.3, 0.55, 1.2, { col: C, fx: "dark" });
      for (let t = 0; t < 8; t++) { const an = a.rand() * 6.283, x = p.x + Math.cos(an) * 7, y = p.y + Math.sin(an) * 7; if (walkable(a, x, y)) { a.events.push({ type: "dark", x: m.x, y: m.y }); m.x = x; m.y = y; a.events.push({ type: "dark", x, y }); say(a, m.x, m.y - 3.6, "วาร์ป!", "#d8b0ff"); break; } } }
    if (m.rage) { m.rainT = (m.rainT === undefined ? 0.5 : m.rainT) - dt;
      if (m.rainT <= 0) { m.rainT = 2.6; say(a, m.x, m.y - 3.6, "ฝนอุกกาบาตอเวจี!", "#ff9aff"); for (let k = 0; k < 6; k++) { const an = a.rand() * 6.283, r = k ? 1.5 + a.rand() * 4 : 0; hz(a, m, p.x + Math.cos(an) * r, p.y + Math.sin(an) * r, 1.5, 1.1 + k * 0.1, 1.4, { col: "255,120,255", fx: "boom" }); } } }
    if (d < 4.5 && !m.wind) { const dx = m.x - p.x, dy = m.y - p.y, L = Math.hypot(dx, dy) || 1; moveBy(a, m, dx / L * 1.1 * dt, dy / L * 1.1 * dt); }   // จอมเวทถอยรักษาระยะ
  },
  // อัศวินทมิฬอสนี: เร็วและแรงที่สุด · พุ่งฟันต่อเนื่อง 3 ครั้ง (ครึ่งเลือด 4 ครั้ง ง้างสั้นลง) · ฟ้าผ่ารอบกายง้างสั้น · สายฟ้าผ่าดักทาง
  stormknight(a, m, p, dt, d) {
    const C = "122,216,255", aim = () => { const c = lead(a, p, 0.22), dx = c.x - m.x, dy = c.y - m.y, L = Math.hypot(dx, dy) || 1; m.dvx = dx / L; m.dvy = dy / L; m.dl = Math.min(9, L + 1.6); m.hold = m.fast ? 0.2 : 0.3; m.dashHit = 0;
      for (let k = 1; k <= Math.ceil(m.dl / 1.8); k++) hz(a, m, m.x + m.dvx * k * 1.8, m.y + m.dvy * k * 1.8, 0.8, m.hold + 0.05 + k * 0.03, 0.7, { col: C, fx: "none" }); };
    if (m.hold > 0) { m.hold -= dt; m.wind = 0; if (m.hold <= 0) m.dash = m.dl / 18; m.dirX = m.dvx < 0 ? -1 : 1; return true; }
    if (m.dash > 0) { m.dash -= dt; const s = 18 * dt; moveBy(a, m, m.dvx * s, m.dvy * s);
      if (!m.dashHit && Math.hypot(p.x - m.x, p.y - m.y) < 1.35) { m.dashHit = 1; hurtHero(a, { dmg: m.dmg * 1.25, kind: m.kind, x: m.x, y: m.y }); if (!a.hero) return true; a.events.push({ type: "hit", x: p.x, y: p.y - 0.4, ang: Math.atan2(m.dvy, m.dvx) }); }
      if (m.dash <= 0) { a.events.push({ type: "slash", x: m.x, y: m.y - 0.6, ang: Math.atan2(m.dvy, m.dvx), size: 2 }); if (--m.dashN > 0) aim(); else { m.wind = 0; m.cd = 0.35; } }
      return true; }
    m.chainT = (m.chainT === undefined ? 2.5 : m.chainT) - dt;
    if (m.chainT <= 0 && d > 2.2 && d < 13) { m.chainT = m.fast ? 3.6 : 5; m.dashN = m.fast ? 4 : 3; say(a, m.x, m.y - 3.6, m.fast ? "อสนีพันสาย!" : "ฟันสายฟ้าสามจังหวะ!", "#bfeeff"); aim(); return true; }
    if (m.slamT <= 0 && d < 3.6) { m.slamT = m.fast ? 2.2 : 3.2; m.wind = 0.3; m.cd = 0.7; say(a, m.x, m.y - 3.6, "ฟ้าผ่ารอบกาย!", "#bfeeff"); hz(a, m, m.x, m.y, 2.9, 0.33, 2, { col: C, fx: "nova" }); }
    m.boltT = (m.boltT === undefined ? 3.5 : m.boltT) - dt;
    if (m.boltT <= 0 && d < 12) { m.boltT = m.fast ? 3.4 : 4.6; for (let k = 0; k < 3; k++) { const c = lead(a, p, 0.45 + k * 0.25); hz(a, m, c.x, c.y, 1.25, 0.6 + k * 0.22, 1.4, { col: C, fx: "blast" }); } }
    if (!m.fast && m.hp < m.max * 0.5) { m.fast = 1; m.dmg *= 1.15; say(a, m.x, m.y - 3.6, "ปลดพันธนาการอสนี!", "#7ad8ff"); hz(a, m, m.x, m.y, 4.2, 0.9, 1.3, { col: C, fx: "nova" }); a.events.push({ type: "form", x: m.x, y: m.y, size: 2 }); }
  },
  // ราชินีแมงมุมพิษ: ใยดักทาง (เดินช้า) · ฝนพิษ (ติดพิษ) · กระโจนกัด · วางไข่แมงมุม
  spiderq(a, m, p, dt, d) {
    const C = "154,255,58";
    if (m.hold > 0) { m.hold -= dt; m.wind = 0; if (m.hold <= 0) m.dash = m.dl / 14; return true; }
    if (m.dash > 0) { m.dash -= dt; const s = 14 * dt; moveBy(a, m, m.dvx * s, m.dvy * s);
      if (!m.dashHit && Math.hypot(p.x - m.x, p.y - m.y) < 1.5) { m.dashHit = 1; hurtHero(a, { dmg: m.dmg * 1.35, kind: m.kind }); if (!a.hero) return true; poison(a, 4, m.dmg * 0.12); } return true; }
    if (m.slamT <= 0) { m.slamT = m.rage ? 3.5 : 5; say(a, m.x, m.y - 3, "ใยพิษ!", "#c8ff9a"); for (let k = 0; k < 3; k++) { const c = lead(a, p, 0.7), an = k * 2.09 + a.rand(), r = k ? 2.4 : 0; hz(a, m, c.x + Math.cos(an) * r, c.y + Math.sin(an) * r, 1.8, 0.9, 0.6, { col: C, fx: "toxic", chill: 3 }); } }
    m.rainT = (m.rainT === undefined ? 4 : m.rainT) - dt;
    if (m.rainT <= 0 && d < 12) { m.rainT = m.rage ? 5 : 7; say(a, m.x, m.y - 3, "ฝนพิษ!", "#c8ff9a"); for (let k = 0; k < 6; k++) { const an = a.rand() * 6.283, r = k ? 1 + a.rand() * 3.2 : 0; hz(a, m, p.x + Math.cos(an) * r, p.y + Math.sin(an) * r, 1.1, 1 + k * 0.08, 0.9, { col: C, fx: "poison", psn: 5 }); } }
    m.biteT = (m.biteT === undefined ? 3 : m.biteT) - dt;
    if (m.biteT <= 0 && d > 2 && d < 7) { m.biteT = m.rage ? 3 : 4.5; const c = lead(a, p, 0.3), dx = c.x - m.x, dy = c.y - m.y, L = Math.hypot(dx, dy) || 1; m.dvx = dx / L; m.dvy = dy / L; m.dl = Math.min(8, L + 0.5); m.hold = 0.45; m.dashHit = 0;
      say(a, m.x, m.y - 3, "กระโจนกัด!", "#c8ff9a"); hz(a, m, m.x + m.dvx * m.dl, m.y + m.dvy * m.dl, 1.3, 0.55, 0.5, { col: C, fx: "none" }); return true; }
    m.eggT = (m.eggT === undefined ? 6 : m.eggT) - dt;
    if (m.eggT <= 0) { m.eggT = 12; if (a.monsters.filter(o => o.lord === m.id && o.hp > 0).length < 6) { say(a, m.x, m.y - 3, "วางไข่!", "#e8c8ff"); for (let k = 0; k < 2; k++) addMinion(a, m, "spider", m.x + (k ? 2 : -2), m.y + 1.5); } }
  },
  // ยักษ์ลาวาโบราณ: ทุบพื้นเป็นคลื่นวงซ้อนออกไป · ปาหินลาวาดักทางทิ้งบ่อลาวา · เดินช้าแต่ถึก
  magmatitan(a, m, p, dt, d) {
    const C = "255,122,26";
    if (m.slamT <= 0 && d < 9) { m.slamT = m.rage ? 4 : 5.5; m.wind = 0.6; m.cd = 1.2; say(a, m.x, m.y - 4, "ธรณีลาวาแยก!", "#ffb070"); hz(a, m, m.x, m.y, 2.4, 0.9, 1.8, { col: C, fx: "quake" });
      for (const [n, r, t, k] of [[8, 4, 1.35, 1.2], [12, 6.3, 1.8, 1]]) for (let j = 0; j < n; j++) { const an = j / n * 6.283 + r; hz(a, m, m.x + Math.cos(an) * r, m.y + Math.sin(an) * r, 1.3, t, k, { col: C, fx: j % 2 ? "none" : "flame" }); } }
    m.rockT = (m.rockT === undefined ? 2.5 : m.rockT) - dt;
    if (m.rockT <= 0 && d > 3.5 && d < 13) { m.rockT = m.rage ? 3 : 4.2; say(a, m.x, m.y - 4, "หินลาวา!", "#ffb070"); const c = lead(a, p, 1.1); hz(a, m, c.x, c.y, 2, 1.1, 1.6, { col: C, fx: "boom" });
      for (let k = 1; k <= 3; k++) hz(a, m, c.x, c.y, 1.4, 1.1 + k, 0.45, { col: "255,80,20", fx: k === 3 ? "flame" : "none" }); }   // บ่อลาวาค้าง 3 วิ
  },
  // ราชานาคาเกล็ดดำ: คลื่นยักษ์เป็นแนวกว้าง · น้ำวนดูดเข้าหา · หางกวาดรอบตัว
  // พญามังกรเกล็ดชาด: พ่นไฟเป็นรูปกรวย · ตีปีกผลักออก · ทะยานฟ้าแล้วโฉบลงตรงเรา · คลั่งแล้วฝนไฟตก
  redwyrm(a, m, p, dt, d) {
    const C = "255,96,32";
    if (m.hold > 0) { m.hold -= dt; m.wind = 0; if (m.hold <= 0 && m.dive) { const t = m.dive; m.dive = null; a.events.push({ type: "dark", x: m.x, y: m.y }); if (walkable(a, t.x, t.y)) { m.x = t.x; m.y = t.y; } a.events.push({ type: "blast", x: m.x, y: m.y, size: 2.5 }); } return true; }
    if (m.slamT <= 0 && d < 11) { m.slamT = m.rage ? 2.8 : 3.8; say(a, m.x, m.y - 4, "ลมหายใจเพลิง!", "#ffb070"); const c = lead(a, p, 0.35), dx = c.x - m.x, dy = c.y - m.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
      m.wind = 0.5; m.cd = 1.1; m.dirX = ux < 0 ? -1 : 1;
      for (let k = 1; k <= 7; k++) { const w = 0.4 * k; for (const o of k < 3 ? [0] : [-w, 0, w]) hz(a, m, m.x + ux * k * 1.4 - uy * o, m.y + uy * k * 1.4 + ux * o, 0.75 + k * 0.08, 0.7 + k * 0.06, 1.35, { col: C, fx: o ? "none" : "flame" }); } }
    m.gustT = (m.gustT === undefined ? 3 : m.gustT) - dt;
    if (m.gustT <= 0 && d < 3.8) { m.gustT = m.rage ? 3.5 : 5; m.wind = 0.4; m.cd = 0.9; say(a, m.x, m.y - 4, "ตีปีกพายุ!", "#ffd0a0"); hz(a, m, m.x, m.y, 4, 0.55, 1.5, { col: "255,200,140", fx: "roar", pull: -4 }); }
    m.diveT = (m.diveT === undefined ? 6 : m.diveT) - dt;
    if (m.diveT <= 0 && d > 4 && d < 16) { m.diveT = m.rage ? 5 : 7; const c = lead(a, p, 1); m.dive = { x: c.x, y: c.y }; m.hold = 1.15; say(a, m.x, m.y - 4, "ทะยานฟ้า โฉบลง!", "#ffb070"); hz(a, m, c.x, c.y, 3, 1.15, 2.1, { col: C, fx: "boom" }); a.events.push({ type: "roar", x: m.x, y: m.y, size: 2 }); return true; }
    if (m.rage) { m.rainT = (m.rainT === undefined ? 0.5 : m.rainT) - dt;
      if (m.rainT <= 0) { m.rainT = 3; say(a, m.x, m.y - 4, "ฝนเพลิงมังกร!", "#ff8a4a"); for (let k = 0; k < 6; k++) { const an = a.rand() * 6.283, r = k ? 1.5 + a.rand() * 4 : 0; hz(a, m, p.x + Math.cos(an) * r, p.y + Math.sin(an) * r, 1.4, 1 + k * 0.12, 1.3, { col: C, fx: "flame" }); } } }
  },
  // พญาหมีหินผา: พุ่งชนเป็นแนว · ตบพื้นแผ่นดินแยกเป็นวงซ้อน · คำรามสะเทือนผา (เดินช้า) · ขว้างหินก้อนใหญ่ · คลั่งแล้วตะปบรัว
  rockbear(a, m, p, dt, d) {
    const C = "255,166,58";
    if (m.hold > 0) { m.hold -= dt; m.wind = 0; if (m.hold <= 0) m.dash = m.dl / 13; return true; }
    if (m.dash > 0) { m.dash -= dt; const s = 13 * dt; moveBy(a, m, m.dvx * s, m.dvy * s);
      if (!m.dashHit && Math.hypot(p.x - m.x, p.y - m.y) < 1.6) { m.dashHit = 1; hurtHero(a, { dmg: m.dmg * 1.5, kind: m.kind, x: m.x, y: m.y }); if (!a.hero) return true; a.events.push({ type: "hit", x: p.x, y: p.y - 0.4, ang: Math.atan2(m.dvy, m.dvx) }); }
      if (m.dash <= 0) { m.wind = 0; m.cd = 0.5; a.events.push({ type: "quake", x: m.x, y: m.y, size: 1.5 }); } return true; }
    m.chargeT = (m.chargeT === undefined ? 3 : m.chargeT) - dt;
    if (m.chargeT <= 0 && d > 3 && d < 14) { m.chargeT = m.rage ? 4.5 : 6.5; const c = lead(a, p, 0.4), dx = c.x - m.x, dy = c.y - m.y, L = Math.hypot(dx, dy) || 1; m.dvx = dx / L; m.dvy = dy / L; m.dl = Math.min(11, L + 2); m.hold = 0.55; m.dashHit = 0; m.dirX = m.dvx < 0 ? -1 : 1;
      say(a, m.x, m.y - 3.6, "พุ่งชนภูผา!", "#ffd08a"); for (let k = 1; k <= Math.ceil(m.dl / 1.8); k++) hz(a, m, m.x + m.dvx * k * 1.8, m.y + m.dvy * k * 1.8, 1, 0.6 + k * 0.04, 0.8, { col: C, fx: "none" }); return true; }
    if (m.slamT <= 0 && d < 5) { m.slamT = m.rage ? 3.4 : 5; m.wind = 0.55; m.cd = 1.1; say(a, m.x, m.y - 3.6, "ตบแผ่นดินแยก!", "#ffd08a"); hz(a, m, m.x, m.y, 2.6, 0.75, 1.9, { col: C, fx: "quake" });
      for (let j = 0; j < 10; j++) { const an = j / 10 * 6.283; hz(a, m, m.x + Math.cos(an) * 4.6, m.y + Math.sin(an) * 4.6, 1.3, 1.3, 1.2, { col: C, fx: j % 2 ? "none" : "quake" }); } }
    m.roarT = (m.roarT === undefined ? 5 : m.roarT) - dt;
    if (m.roarT <= 0 && d < 7) { m.roarT = m.rage ? 7 : 10; say(a, m.x, m.y - 3.6, "คำรามสะเทือนผา!", "#ffe0b0"); hz(a, m, m.x, m.y, 6.5, 0.8, 0.6, { col: "255,220,170", fx: "roar", chill: 2.5, txt: "ขาสั่น! เดินช้าลง" }); }
    m.rockT = (m.rockT === undefined ? 2 : m.rockT) - dt;
    if (m.rockT <= 0 && d > 5 && d < 13) { m.rockT = m.rage ? 3 : 4.4; say(a, m.x, m.y - 3.6, "ขว้างหินผา!", "#ffd08a"); const c = lead(a, p, 1); hz(a, m, c.x, c.y, 2, 1.05, 1.6, { col: C, fx: "boom" }); }
    if (m.rage && m.cd > 0.45) m.cd = 0.45;                                       // คลั่ง: ตะปบรัวขึ้น
  },
  nagaking(a, m, p, dt, d) {
    const C = "58,224,255";
    if (m.slamT <= 0 && d < 13) { m.slamT = m.rage ? 3.6 : 5; say(a, m.x, m.y - 4, "คลื่นยักษ์!", "#9af0ff"); const c = lead(a, p, 0.4), dx = c.x - m.x, dy = c.y - m.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
      for (let k = 1; k <= 7; k++) for (const o of [-1.3, 0, 1.3]) hz(a, m, m.x + ux * k * 1.6 - uy * o, m.y + uy * k * 1.6 + ux * o, 0.9, 0.55 + k * 0.1, 1.25, { col: C, fx: o || k % 2 ? "none" : "frost" }); }
    m.poolT = (m.poolT === undefined ? 5 : m.poolT) - dt;
    if (m.poolT <= 0 && d < 11) { m.poolT = m.rage ? 7 : 9; say(a, m.x, m.y - 4, "น้ำวนดูด!", "#9af0ff"); const c = lead(a, p, 0.3); hz(a, m, c.x, c.y, 2.8, 1.7, 1.5, { col: C, fx: "frost", pull: 2.6 }); }
    m.tailT = (m.tailT === undefined ? 2 : m.tailT) - dt;
    if (m.tailT <= 0 && d < 3.6) { m.tailT = m.rage ? 2.8 : 4; m.wind = 0.45; m.cd = 1; say(a, m.x, m.y - 4, "หางกวาด!", "#9af0ff"); hz(a, m, m.x, m.y, 3.6, 0.45, 1.7, { col: C, fx: "roar" }); }
  },
};
// พิษจากบอส/แมงมุม: ลดเลือดทุกวินาทีจนหมดเวลา (ไม่ฆ่า เหลือ 1)
function poison(a, t, d) { const p = a.hero; if (!p || BK.noPoison(a)) return; if (!(a.psn && a.psn.t > 0)) say(a, p.x, p.y - 1.4, "ติดพิษ!", "#9aff3a"); a.psn = { t: Math.max(t, a.psn ? a.psn.t : 0), d: Math.max(1, d) }; }
// องครักษ์เอลฟ์ (A): รักษาระยะ 4–6 ช่อง กระจายล้อมคนละมุม ยิงศรน้ำแข็งดักทางที่เราจะเดินไป หลบเมื่อถูกประชิด รักษาจักรพรรดิเมื่อเลือดน้อย
function elfAI(a, m, p, dt, tu, tx, ty, d) {
  m.shotT = (m.shotT === undefined ? 1 + (m.id % 5) * 0.3 : m.shotT) - dt; m.dodgeT = (m.dodgeT || 0) - dt; m.healT = (m.healT || 0) - dt;
  const lord = m.lord !== undefined && a.monsters.find(o => o.id === m.lord && o.hp > 0);
  if (lord && m.kind === "iceelf" && m.healT <= 0 && lord.hp < lord.max * 0.6 && Math.hypot(lord.x - m.x, lord.y - m.y) < 9) { m.healT = 12; const hp = Math.round(lord.max * 0.04); lord.hp = Math.min(lord.max, lord.hp + hp); say(a, lord.x, lord.y - 3, `+${hp} รักษาจักรพรรดิ!`, "#9fe8ff"); a.events.push({ type: "heal", x: lord.x, y: lord.y, size: 1.4 }); }
  if (m.wind > 0) return false;
  const dx = tx - m.x, dy = ty - m.y, L = d || 0.01, spd = MONSTERS[m.kind].speed * (m.slow > 0 ? 0.5 : 1) * (m.legB ? SHARD.leg : 1) * (m.iceS > a.now ? BERG.slow : 1) * (m.dimT > a.now ? 1 - m.dimS : 1);
  if (d < 2.2 && m.dodgeT <= 0) { m.dodgeT = 4; moveBy(a, m, -dx / L * 2.6, -dy / L * 2.6); a.events.push({ type: "frost", x: m.x, y: m.y, size: 0.6 }); say(a, m.x, m.y - 1.8, "หลบ!", "#bfeaff"); return true; }
  if (d > SIGHT + 6) return false;
  const an = Math.atan2(-dy, -dx) + ((m.id % 3) - 1) * 0.9, want = 5, gx = tx + Math.cos(an) * want - m.x, gy = ty + Math.sin(an) * want - m.y, gl = Math.hypot(gx, gy);
  for (const z of a.hazards) if (Math.hypot(z.x - m.x, z.y - m.y) < z.r + 0.4) { moveBy(a, m, (m.x - z.x) * spd * dt, (m.y - z.y) * spd * dt); return true; }   // หลบวงเตือน
  if (gl > 0.4) { moveBy(a, m, gx / gl * spd * dt, gy / gl * spd * dt); }
  m.dirX = dx < 0 ? -1 : 1;
  if (m.shotT <= 0 && d < 9) { m.shotT = m.elite ? 1.8 : 2.4; const c = tu ? { x: tx, y: ty } : lead(a, p, 0.55); if (m.kind === "wraith") hz(a, m, c.x, c.y, 1, 0.6, 1.1, { col: "176,122,255", fx: "dark" }); else hz(a, m, c.x, c.y, 0.85, 0.55, 1, { col: "140,210,255", fx: "frost", chill: 1.2 }); a.events.push({ type: "slash", x: m.x, y: m.y - 0.4, ang: Math.atan2(c.y - m.y, c.x - m.x), size: 1 }); }
  return true;
}
// เลือกเป้าลูกน้อง: ใกล้ + ตัวที่ตีจักรพรรดิก่อน + เลือดใกล้หมด · ตัวที่รุมครบโควตาแล้วไปตัวอื่น (ไม่มีตัวอื่นค่อยรุมเกิน) · ล่าอิสระโควตาแค่ 2
// นิสัยขุนพลตามบอสเดิม: อัศวินดวลหัวหน้า/บอสไม่สนโควตา · อสูรไล่ตัวที่ตีเรา · นักล่าเล็งตัวตีไกลและตัวฮีลของศัตรู
function allyPick(a, u, rng, far, ax, ay, ord) {
  const p = a.hero, gr = u.gen !== undefined ? genRole(u.kind) : "", now = a.now, cm = ord === "hunt" ? 2 : SPLIT_MAX; let best = null, bs = 1e9;
  for (const m of a.monsters) {
    if (!(m.hp > 0)) continue; const d = Math.hypot(m.x - u.x, m.y - u.y); if (d >= rng || Math.hypot(m.x - ax, m.y - ay) >= far) continue;
    const onH = now - (m.hitH === undefined ? -99 : m.hitH) < 3 || Math.hypot(m.x - p.x, m.y - p.y) < 2, n = (m.aN || 0) - (m === u.tm ? 1 : 0);
    const cap = gr === "knight" ? 1e9 : Math.max(1, Math.min(cm, Math.ceil(m.hp / Math.max(1, u.dmg * SPLIT_T)))) + (onH ? 2 : 0);
    let sc = d - (onH ? (gr === "beast" ? 7 : 3.5) : 0) - (m.hp < m.max * 0.35 ? 2 : 0) + (n >= cap ? 1e3 : n * 0.35);
    if (u.ro === 3 && PREY[m.kind]) sc -= 4;
    if (gr === "knight" && (m.elite || m.inst || m.beast || BOSSY[m.kind])) sc -= 5;
    if (sc < bs) { bs = sc; best = m; }
  }
  return best;
}
// สนับสนุน: ทุก SUP_CD วินาทีฮีลพวกที่เลือดเหลือสัดส่วนน้อยสุด (ต่ำกว่า 75%) ในระยะ · มอนเขตลึกจำคนฮีล
function supHeal(a, u) {
  let w = null, wf = 0.75; for (const o of a.allies) { if (o.decoy || !(o.hp > 0) || o.hp >= o.max * wf || Math.abs(o.x - u.x) + Math.abs(o.y - u.y) > 8) continue; wf = o.hp / o.max; w = o; }
  u.hT = w ? SUP_CD : 0.5; if (!w) return;
  const g = Math.round(w.max * SUP_K); w.hp = Math.min(w.max, w.hp + g); if (a.events.length < 50) a.events.push({ type: "heal", x: w.x, y: w.y, size: 0.8 }); if (a.allies.length <= 20) say(a, w.x, w.y - 1, `+${g}`, "#7dff9a");
  if (a.smart) for (const m of a.monsters) if (m.hp > 0 && !m.pvp && Math.abs(m.x - u.x) + Math.abs(m.y - u.y) < 7) grudge(m, u, g * 0.5);
}
// มอนเขตลึกเห็นภัย: กระสุนช้าที่พุ่งมา · เรากำลังชาร์จหันมาทางมัน · ยืนในวงพลังของเรา → ตั้งทิศหลบ (evx, evy)
function dodgeFrom(a, m, p) {
  for (const s of a.shots) { const v = Math.hypot(s.vx, s.vy); if (v < 0.1 || v > DODGE_V) continue; const rx = m.x - s.x, ry = m.y - 0.4 - s.y, al = (rx * s.vx + ry * s.vy) / v; if (al < 0 || al > 5) continue;
    const pr = (s.vx * ry - s.vy * rx) / v; if (Math.abs(pr) > 1) continue; const sg = pr >= 0 ? 1 : -1; m.evx = -s.vy / v * sg; m.evy = s.vx / v * sg; return true; }
  if (a.chg > 0.3) { const f = a.face, dx = m.x - p.x, dy = m.y - p.y, d = Math.hypot(dx, dy) || 1, sd = f.x * dy - f.y * dx;
    if (d < 4.5 && (dx * f.x + dy * f.y) / d > 0.75) { const sg = sd >= 0 ? 1 : -1; m.evx = -f.y * sg; m.evy = f.x * sg; return true; } }
  for (const z of a.zones) { if (z.root || (!(z.dps > 0) && !z.slow)) continue; const dx = m.x - z.x, dy = m.y - z.y, d = Math.hypot(dx, dy); if (d < z.r) { m.evx = d > 0.01 ? dx / d : 1; m.evy = d > 0.01 ? dy / d : 0; return true; } }
  return false;
}

export function update(a, dt, input) {
  for (let i = a.texts.length - 1; i >= 0; i--) { const t = a.texts[i]; t.t += dt; if (t.t > 1.1) a.texts.splice(i, 1); }
  const p = a.hero;
  if (!p) return;
  if (!p.alive) { a.fallen = { id: p.id, name: p.name, lvl: p.lvl, by: null }; leave(a); return; }   // ตายจากเหตุอื่น เช่น อดอาหารหรือแก่
  if (a.stunT > a.now) input = { mx: 0, my: 0, path: -1, wsk: 0, trk: -1, aim: input.aim };   // สตั้นจากคำรามราชามังกรของผู้เล่นอื่น: ขยับ ตี ร่ายไม่ได้
  if (a.tomb) {                                      // ติดโลงน้ำแข็งของผู้เล่นอื่น: ขยับ/ตี/ร่ายไม่ได้ · กดปุ่มรัวดิ้นหลุด · เสียเลือดทุก 0.5 วิ · หลุดแล้วโลงแตก
    if (a.tomb > a.now) {
      const pr = !!(input.attack || input.skill || input.potion || input.dash || input.awake || input.path >= 0 || input.wsk > 0), tap = Math.min(10, input.mashN | 0) + (pr && !a.tombK ? 1 : 0);   // mashN = จำนวนครั้งที่แตะปุ่มดิ้นบนจอ (แตะเร็วจนไม่ทันเฟรมก็นับ)
      if (input.mashN) input.mashN = 0;
      if (tap) { a.tomb = Math.max(a.tombS + TOMB.min, a.tomb - TOMB.mash * tap); a.tombSh = a.now + 0.12; }
      a.tombK = pr; a.tombT -= dt;
      if (a.tombT <= 0) { a.tombT = TOMB.tick; p.hp = Math.max(1, p.hp - Math.max(1, Math.round(maxHp(a, p) * TOMB.dot))); a.hurt = 0.1; }
      input = { mx: 0, my: 0, path: -1, wsk: 0, trk: -1, aim: input.aim };
    } else {
      const served = Math.min(1, Math.max(0, (a.tomb - a.tombS) / a.tombMax)); a.tomb = 0;
      a.events.push({ type: "tombbreak", x: p.x, y: p.y - 0.85, size: 2.2 }); const d = Math.round(a.tombB * served);
      if (d > 0) strike(a, d, "โลงน้ำแข็ง"); if (a.hero && a.rand() < TOMB.brk) breakBone(a);
      if (!a.hero) return;
    }
  }
  a.bag.dw = dualOn(a) ? 1 : 0;
  if (a.cave && a.cave.gate) gateTick(a, p);
  if (a.cave && a.cave.ore) oreHero(a, p, dt, input);
  { const LG = !a.form && legFx(a.bag); if (LG && LG.counter && !(a.lgCt > a.now)) { const m = a.monsters.find(q => q.hp > 0 && !q.pvp && !q.pyl && !q.still && Math.hypot(q.x - p.x, q.y - p.y) < 1.4);   // หอกยามประตูนรก: แทงสวน
    if (m) { a.lgCt = a.now + 1; const d = Math.hypot(m.x - p.x, m.y - p.y) || 1; hit(a, m, power(a, p) * 0.8, (m.x - p.x) / d, (m.y - p.y) / d); say(a, p.x, p.y - 1.9, "แทงสวน!", "#e8f4ff"); } } }
  const c = CLASSES[p.cls];
  { const am = input.aim, L = am ? Math.hypot(am.x, am.y) : 0; a.aim = L > 0.01 && Number.isFinite(L) ? { x: am.x / L, y: am.y / L } : null; }
  for (let i = 0; i < SL_N; i++) { a.pcd[i] = (a.pcd[i] || 0) - dt; a.fcd[i] = (a.fcd[i] || 0) - dt; }   // ตำรา 8 ท่า + สกิลอาชีพ + อัลติ
  for (const k in a.wcd) for (let i = 0; i < 4; i++) a.wcd[k][i] -= dt;
  a.sf = statFx(stEff(H(a.bag))); const sf = a.sf, cs = 1 / (1 - (a.pvpN ? sf.cast * 0.5 : sf.cast));        // ค่าสถานะ: คำนวณครั้งเดียวต่อเฟรม · ร่ายไว = ท่าต่อเนื่องเดินเร็วขึ้น
  a.pvT = (a.pvT || 0) - dt; if (a.pvT <= 0) { a.pvT = 0.5; a.pvpN = a.monsters.some(m => m.pvp && m.hp > 0 && Math.abs(m.x - p.x) + Math.abs(m.y - p.y) < 16); }
  a.swapCd -= dt; a.lockT -= dt * cs; if (a.wcls && p.cls !== a.wcls) p.cls = a.wcls;      // อาวุธรองที่สลับอยู่
  a.syncT = (a.syncT || 0) - dt; if (a.syncT <= 0) { a.syncT = 5; shadeSync(a); }
  a.formCd -= dt; a.stored = a.fell = 0; for (const u of a.army) { if (u.in && !u.dead) a.stored++; if (u.dead) a.fell++; }
  { const mx = manaMax(a.bag, p.lvl);                // มานา: ระหว่างสู้ฟื้นช้า · ไม่ตีไม่โดนตี 4 วิ (จิตสงบ 2 วิ) ฟื้น 8% ของหลอดต่อวิ · ร่างมังกรกินมานาต่อเนื่อง
    if (a.form === "dragon") { const d = mx * (0.03 - 0.01 * (dragonLv(a.bag) - 1) / 99) * (1 - 0.15 * SR(a, "rouse")) * (BLD(a, "dragon", 1) ? 0.85 : 1) * dt; if (!BK.drain(a, K, p, d) && (a.mp -= d) <= 0) { a.mp = 0; a.form = null; a.formCd = 2; say(a, p.x, p.y - 2.4, "มานาหมด คืนร่างมนุษย์", "#7fb8ff"); a.events.push({ type: "form", x: p.x, y: p.y, size: 1.5 }); } }   // กินมานา 3% ของหลอดต่อวิ (เลเวลมังกร 100 เหลือ 2%)
    else { const kc = SR(a, "kCalm"), calm = a.calm >= (kc ? 2 : MP_CALM); a.mpCalm = calm;
      a.mp = Math.min(mx, a.mp + (calm ? calmRegen(a.bag, p.lvl) : manaRegen(a.bag, p.lvl) * (kc ? 1.5 : 1)) * (a.wk && a.wk.mp ? 2 : 1) * (a.med ? TRN.MED_LV[a.med].k : 1) * dt); }      // สมาธิ: ฟื้น 2–3 เท่า
    if (a.mp > mx) a.mp = mx;
    if (a.mp < mx * 0.05) { if (!a.mpDry && foes(a, p, 10)) { a.mpDry = 1; trOpenEv(a, TRN.trCount(a.bag, "md")); } } else if (a.mp > mx * 0.5) a.mpDry = 0;      // ปลดสมาธิ: มานาหมดระหว่างสู้
    a.mpotCd = (a.mpotCd || 0) - dt;
    if (input.mana && a.mpotCd > 0 && (a.bag.mpots || 0) > 0) { if (!(a.potSay > a.now)) { a.potSay = a.now + 1.2; say(a, p.x, p.y - 1.8, `ยามานาพักอีก ${Math.ceil(a.mpotCd)} วิ`, "#7fb8ff"); } }
    else if (input.mana && (a.bag.mpots || 0) > 0 && a.mp < mx && instMod(a) !== "nopot") { a.bag.mpots--; a.mpotCd = MPOT_CD; const amt = Math.round(mx * MPOT_K); a.mp = Math.min(mx, a.mp + amt); say(a, p.x, p.y - 1.8, `+${amt} มานา`, "#7fb8ff"); a.events.push({ type: "heal", x: p.x, y: p.y, size: 1 }); }   // ยามานา: ฟื้น 40% ของหลอด พัก 20 วิ (แยกจากยาเลือด)
    if (PATHS[p.nation] && PATHS[p.nation].id === "necro") {     // กองทัพไม่มีวันตาย: ทหารวิญญาณที่สลายกลับมาเองใน 20 วิ หักมานา 1% ต่อตน (ในอาณาจักรราชันมรณะ ฟื้นทันทีฟรี)
      a.rvT = (a.rvT || 0) - dt;
      if (a.rvT <= 0) { a.rvT = 0.25; const inR = a.realm && a.realm.t > a.now, u = a.army.find(u => u.sum === "undead" && u.dead && (u.deadAt === -999 || a.now - (u.deadAt === undefined ? -99 : u.deadAt) >= NECRO.reviveT));
        if (u) { const free = u.deadAt === -999 && inR, c = free ? 0 : Math.max(1, Math.round(mx * NECRO.revMp)); if (a.mp >= c) { a.mp -= c; u.dead = false; u.deadAt = undefined;
          const an = a.rand() * 6.283, o = inR ? a.realm : p; let x = o.x + Math.cos(an) * 1.6, y = o.y + Math.sin(an) * 1.6; if (!walkable(a, x, y)) { x = p.x; y = p.y; } const al = fieldUnit(a, u, x, y); a.events.push({ type: "soul", x: al.x, y: al.y, size: 1 }); if (a.texts.length < 30) say(a, al.x, al.y - 1, free ? "ฟื้นทันที" : `ฟื้น -${c} มานา`, "#b9a8ff"); } } } }
    if (PATHS[p.nation] && PATHS[p.nation].id === "shadow") {     // เงาที่ล้มฟื้นเองทีละตน (ทุก 0.5 วิ) หักมานาตามเลเวลเงา · ใช้เฉพาะมานาส่วนที่เกิน 20% ของหลอด
      a.rvT = (a.rvT || 0) - dt;
      if (a.rvT <= 0) { a.rvT = 0.5; const u = a.army.find(u => u.sum === "shadow" && u.dead && !(a.now - (u.deadAt === undefined ? -99 : u.deadAt) < SHADE_REVIVE_T));
        if (u) { const c = reviveCost(u); if (a.mp - c >= mx * SHADE_KEEP) { a.mp -= c; u.dead = false; u.deadAt = undefined; a.revived = (a.revived || 0) + 1; if (!u.in && shadesOut(a) >= shadeField(a)) u.in = true;
          if (!u.in) { const an = a.rand() * 6.283; let x = p.x + Math.cos(an) * 1.6, y = p.y + Math.sin(an) * 1.6; if (!walkable(a, x, y)) { x = p.x; y = p.y; } const al = fieldUnit(a, u, x, y); a.events.push({ type: "soul", x: al.x, y: al.y, size: 1 }); say(a, al.x, al.y - 1, `ฟื้น -${c} มานา`, "#b9a8ff"); } } } } }
  }
  for (const k in a.buff) if (a.buff[k] > 0) { a.buff[k] -= dt; if (k === "bridge" && a.buff[k] <= 0 && !a.cave && !passable(a.sim.world.tile[(p.y | 0) * a.sim.world.n + (p.x | 0)])) a.buff[k] = 0.3; }   // สะพานไม่หายกลางน้ำ
  if (a.ss || SW.ssKey(a)) { const sk = SW.ssKey(a); if (sk && !a.ss) SW.ssGauge(a); const j = SW.ssTick(a, dt, sk ? wcdOf(a, sk) : [0, 0, 0, 0], TS); if (j) wcast(a, j); }   // ชุดท่าดาบ: เกจ คำสาบาน ปล่อยชาร์จเมื่อเต็ม
  BK.tick(a, K, p, dt);                                // ตำราเผ่า: ความคลั่ง ติดตัวเผ่า ผลต่อเนื่องของท่าใหม่
  for (let i = a.corpses.length - 1; i >= 0; i--) if ((a.corpses[i].t -= dt) <= 0) a.corpses.splice(i, 1);
  a.dashCd = (a.dashCd || 0) - dt; a.rzCd = (a.rzCd || 0) - dt; a.atkCd -= dt; a.chgCd -= dt; a.secCd -= dt; a.artCd -= dt; a.skillCd -= dt; a.swing -= dt; a.guard -= dt; a.calm += dt; a.hurt -= dt; if (a.second > 0) a.second -= dt; if (a.tcd) for (let i = 0; i < 3; i++) a.tcd[i] -= dt; a.brCd = (a.brCd || 0) - dt;
  a.soT = (a.soT === undefined ? 6 : a.soT) - dt; if (a.soT <= 0 && a.hero) { a.soT = 9 + a.rand() * 9; const us = a.allies.filter(u => u.so && u.hp > 0 && Math.hypot(u.x - a.hero.x, u.y - a.hero.y) < 9); if (us.length && a.texts.length < 20) { const u = us[Math.floor(a.rand() * us.length)]; say(a, u.x, u.y - 1.7, SOL.quip(u.so, a.rand()), "#e8e0c8"); } }      // ทหารพูดตามนิสัยเป็นระยะ
  if (a.buff.domain > 0 && a.hero) reveal(a, a.hero.x, a.hero.y, 9, 1);      // อาณาเขตราตรี: มอนล่องหนในเขตถูกเผยตัวตลอด
  if (a.rbCloak && a.hero) { const D = BR.BRUNES.stalker, L = BR.brLv(a.bag, "stalker"); a.mp = Math.min(a.mp, a.rbMp === undefined ? a.mp : a.rbMp) - BR.brDrain(L) * dt; a.rbMp = a.mp; if (a.mp <= 0 || !(a.buff.vanish > 0) || BR.brOf(a.bag).eq !== "stalker") { a.mp = Math.max(0, a.mp); a.rbCloak = 0; a.buff.vanish = 0; a.brCd = BR.brCd("stalker", L); say(a, a.hero.x, a.hero.y - 2.3, "ม่านพรางคลาย", D.col); } else a.buff.vanish = Math.max(a.buff.vanish, 0.5); }      // หินรูนล่องหน: กินมานาต่อวินาทีจนหมดหรือลงมือตี

  a.now += dt; a.smart = zoneDepth(a) >= SMART_DEPTH;                    // เขตลึก: มอนใช้สมองเต็ม (ความแค้น สมองฝูง หลบ อ่านทาง)
  if (a.cave) { a.cave.time = (a.cave.time || 0) + dt; a.mounted = false; if (instMod(a) === "bleed" && p.hp > 1) p.hp = Math.max(1, p.hp - maxHp(a, p) * 0.01 * dt); }
  if (TRN.trRiding(a)) a.mounted = true;            // ลานทดสอบขี่พาหนะ: อยู่บนหลังตลอด
  { const md = mountDef(a.bag), tl = a.cave ? T.GRASS : a.sim.world.tile[(p.y | 0) * a.sim.world.n + (p.x | 0)];
    if (md && md.climb && !a.cave && !a.mounted && tl > T.WATER && !passable(tl)) a.mounted = true;      // ยืนอยู่บนเขา ต้องอยู่บนหลังพาหนะต่อ
    a.ride = a.mounted && md ? md : null; }
  a.swim = !a.cave && !(a.ride && a.ride.swim) && a.form !== "dragon" && !(a.buff.bridge > 0) && a.sim.world.tile[(p.y | 0) * a.sim.world.n + (p.x | 0)] <= T.WATER;
  if (a.cave && TRN.trWet(a)) a.swim = a.cave.tile[(p.y | 0) * a.cave.n + (p.x | 0)] <= T.WATER;   // ลานทดสอบว่ายน้ำ
  if (a.swim) { input = TRN.swimIn(a.bag, input); a.mounted = false; if (a.form === "beast") a.form = null; }
  const len = Math.hypot(input.mx, input.my);
  a.moving = len > 0.15 && !(a.lockT > 0) && !(a.rootT > a.now);          // ท่ารัวและวาร์ป: ยืนนิ่งจนจบท่า
  if (a.med && (len > 0.15 || a.swim || input.attack || input.dash || input.charge || input.art || input.alt || input.skill || input.path >= 0 || input.wsk > 0 || (input.trk >= 0 && input.trk !== 2))) medStop(a);   // สมาธิหลุดเมื่อขยับหรือใช้ท่า
  const rk = TRN.RUN_LV[trL(a, "run")] || TRN.RUN_LV[1], chased = !!input.sprint && a.monsters.some(m => m.hp > 0 && m.chT !== undefined && a.now - m.chT < 1 && Math.hypot(m.x - p.x, m.y - p.y) < SIGHT + 6), rfree = rk.free && a.calm >= MP_CALM && !chased;   // วิ่ง (ทักษะฝึกฝน): Lv2 กินมานาน้อยลง · Lv3 นอกการต่อสู้ไม่กินมานา
  if (a.st === undefined) a.st = BD.FAT.max;
  a.sprint = !!input.sprint && a.moving && !a.swim && !(a.chg > 0) && (a.mp > 0.5 || rfree) && a.st > 0 && BD.canDash(a.bag);
  if (a.sprint) a.st = Math.max(0, a.st - fatC(a, "run") * dt);
  { const act1 = a.swing > 0 || a.dashT > 0 || a.chg > 0 || a.sprint, busy = a.moving || act1; a.stIdle = busy ? 0 : (a.stIdle || 0) + dt; a.stRest = act1 ? 0 : (a.stRest || 0) + dt;
    if (a.stIdle >= BD.FAT.wait) a.st = Math.min(BD.FAT.max, a.st + BD.FAT.regen * dt); else if (a.stRest >= BD.FAT.wait) a.st = Math.min(BD.FAT.max, a.st + BD.FAT.walk * dt); }      // ยืนนิ่งฟื้นเร็ว · เดินเฉย ๆ (ไม่วิ่ง ไม่ตี ไม่แดช) ก็ฟื้นช้ากว่า
  if (a.sprint && !rfree) a.mp = Math.max(0, a.mp - SPRINT_MP * rk.mp * (1 - 0.25 * SR(a, "wing")) * dt);
  if (a.sprint) trRun(a, p, dt, rk, chased);
  if (input.dash && SR(a, "kFort")) { if (!(a.dashSay > a.now)) { a.dashSay = a.now + 2; say(a, p.x, p.y - 1.4, "ป้อมปราการ: แดชไม่ได้", "#9fc4ff"); } }
  else if (input.dash && a.dashCd <= 0 && (!a.swim || TRN.swimDash(a.bag)) && !(a.lockT > 0)) {
    const dk = TRN.DASH_LV[trL(a, "dash")] || TRN.DASH_LV[1], dmp = Math.round(DASH_MP * dk.mp);      // แดช (ทักษะฝึกฝน): ระยะ พัก มานาตามระดับ · Lv3 แดช 2 ครั้งติด
    if (!BD.canDash(a.bag) || a.st < fatC(a, "dash")) { if (!(a.dashSay > a.now)) { a.dashSay = a.now + 1.5; say(a, p.x, p.y - 1.4, BD.canDash(a.bag) ? "เหนื่อยเกินไป ยืนนิ่งเพื่อพัก" : "ขาเจ็บ แดชไม่ได้", "#ffcf8a"); } }
    else if (a.mp < dmp) { if (!(a.dashSay > a.now)) { a.dashSay = a.now + 1.5; say(a, p.x, p.y - 1.4, "มานาไม่พอแดช", "#9fc4ff"); } }
    else { a.mp -= dmp; a.st -= fatC(a, "dash"); a.dashCd = DASH_CD * dk.cd * (1 - 0.15 * SR(a, "blink")) * (1 - sf.dashCd); if ((SR(a, "kGale") || dk.two) && !a.galeUsed) { a.galeUsed = true; a.dashCd = 0.2; } else a.galeUsed = false;
      const ux = len > 0.15 ? input.mx / len : a.face.x, uy = len > 0.15 ? input.my / len : a.face.y, L = dashDist(M(a, p).speed) * (1 + 0.15 * SR(a, "blink")) * dk.d;
      if (SR(a, "evade")) a.evadeT = a.now + DASH_T + 0.25 * SR(a, "evade"); if (dk.ev) a.evadeT = Math.max(a.evadeT > a.now ? a.evadeT : 0, a.now + DASH_T) + dk.ev; if (SR(a, "ambush")) a.ambush = a.now + DASH_T + 1.5;
      trDash(a, p);
      a.dashT = DASH_T; a.dashV = { x: ux * L / DASH_T, y: uy * L / DASH_T }; a.face.x = ux; a.face.y = uy; a.events.push({ type: "dash", x: p.x, y: p.y });
      if (MS(a, "agi", 0) && !(a.imgT > a.now)) { a.imgT = a.now + 4; const u = addAlly(a, "troop1", "ภาพติดตา", p.x, p.y, Math.round(maxHp(a, p) * 0.15), 0, 0, 1.6, "shadow"); Object.assign(u, { decoy: 1, troop: false }); }   // ภาพติดตา
      if (MS(a, "agi", 2)) a.dashHit = new Set(); }
  }
  if (a.dashT > 0) { const st = Math.min(dt, a.dashT); a.dashT -= dt; moveBy(a, p, a.dashV.x * st, a.dashV.y * st);
    if (a.dashHit) { const pw = power(a, p) * 0.8; for (const m of a.monsters) if (m.hp > 0 && !m.pyl && !a.dashHit.has(m) && Math.hypot(m.x - p.x, m.y - p.y) < 1.2) { a.dashHit.add(m); hit(a, m, pw, a.face.x, a.face.y); a.events.push({ type: "slash", x: m.x, y: m.y - 0.4, ang: Math.atan2(a.face.y, a.face.x), size: 1.2 }); } if (a.dashT <= 0) a.dashHit = null; } }   // ก้าวไร้เงา
  if (a.moving) {
    const k = Math.min(1, len) / len, sp = (BD.canWalk(a.bag) ? 1 : 0) * (a.swim ? TRN.swimSp(a.bag) : 1) * c.speed * M(a, p).speed * (a.guard > 0 ? 0.6 : 1) * (a.chg > 0 ? 0.5 : 1) * (a.buff.frenzy > 0 ? 1.4 : 1) * (a.rbSpd > a.now ? 1.3 : 1) * (a.sprint ? SPRINT_K * rk.sp : 1) * (a.buff.vanish > 0 ? (TRN.STL_LV[a.vanL] || TRN.STL_LV[1]).slow : 1) * dt;
    moveBy(a, p, input.mx * k * sp, input.my * k * sp);
    if (a.swing <= 0) { a.face.x = input.mx / len; a.face.y = input.my / len; }
  }
  if (input.charge && !a.form && a.chgCd <= 0) a.chg = Math.min(BL.CH_MAX, a.chg + dt * (1 + 0.15 * SR(a, "pierce")));       // กดค้างชาร์จ (เดินช้าลงครึ่งหนึ่ง ไม่ตีปกติ)
  else if (a.chg > 0) release(a);
  if (input.attack && a.atkCd <= 0 && !(a.chg > 0)) attack(a);
  if (input.art) weaponArt(a);
  if (input.awake && a.rage >= 100 && !(a.buff.awake > 0)) { a.rage = 0; a.buff.awake = AWAKE_TIME; say(a, p.x, p.y - 2.4, "ตื่นพลัง!", "#ffe9a0"); a.events.push({ type: "levelup", x: p.x, y: p.y }); awakeBurst(a, p); }
  if (input.alt) special(a); if (input.raise) raiseBtn(a);
  if (input.skill) tryCast(a, CLS);
  if (input.path >= 0 && input.path < SL_N && input.path !== CLS) tryCast(a, input.path);   // ช่อง 0..3 · 5..8 = ตำรา · 9 = อัลติ
  if (input.wsk > 0 && input.wsk < 5) wcast(a, input.wsk);
  if (input.rune) brCast(a);                                         // หินรูนบอส (ช่องปุ่ม r)
  if (input.trk >= 0 && input.trk < 3) trCast(a, input.trk);         // ทักษะฝึกฝนแบบกดใช้ (ช่องปุ่ม t0..t2)
  if (input.swap) swapWeapon(a);
  if (a.shv) { const q = Math.min(dt, a.shv.t) * 0.5; for (let k = 0; k < 2; k++) moveBy(a, p, a.shv.x * q, a.shv.y * q); if ((a.shv.t -= dt) <= 0) a.shv = null; }
  for (let i = 0; i < a.seq.length; i++) { const q = a.seq[i]; if ((q.t -= dt * cs) > 0) continue; a.seq.splice(i--, 1); a.ctx = q.cx; q.f(); a.ctx = null; if (!a.hero) return; }   // จังหวะถัดไปของท่าต่อเนื่อง
  if (input.potion && SR(a, "kBlood")) { if (!(a.potSay > a.now)) { a.potSay = a.now + 2; say(a, p.x, p.y - 1.6, "สัญญาโลหิต: ใช้ยาฟื้นพลังไม่ได้", "#ff8a8a"); } }
  else if (input.potion && a.bag.potions > 0 && p.hp < maxHp(a, p) && instMod(a) !== "nopot") { a.bag.potions--; const amt = Math.round(maxHp(a, p) * (perk(a.sim.nations[p.nation], 60) ? 0.75 : 0.5) * M(a, p).potion); p.hp = Math.min(maxHp(a, p), p.hp + amt); say(a, p.x, p.y - 1.2, `+${amt}`, "#7dff9a"); a.events.push({ type: "heal", x: p.x, y: p.y }); }
  if (a.calm > 5) p.hp = Math.min(maxHp(a, p), p.hp + maxHp(a, p) * (perk(a.sim.nations[p.nation], 30) ? 0.06 : 0.03) * dt);
  { const rg = (a.calm > 4 ? 0.01 * SR(a, "regen") : 0) + (a.form === "beast" && BLD(a, "beast", 1) ? 0.01 : 0) + (MS(a, "vit", 1) ? 0.005 : 0); if (rg && p.hp > 0) p.hp = Math.min(maxHp(a, p), p.hp + maxHp(a, p) * rg * dt); }   // ฟื้นตัว · สัญชาตญาณฝูง 1
  FZ = BLD(a, "ice", 1) ? 1.15 : 1; if (a.shield > 0 && !(a.shieldT > a.now)) a.shield = 0;
  { const rg = gearBonus(a.bag).sp.regen; if (rg && p.hp > 0) p.hp = Math.min(maxHp(a, p), p.hp + maxHp(a, p) * rg * dt); }      // เกราะเบา: ฟื้นชีวิตตลอดเวลา
  if (a.bmods && p.hp > 0) for (const k in a.bmods) { const b = a.bmods[k]; if (b.heal && bmOn(a, b)) p.hp = Math.min(maxHp(a, p), p.hp + maxHp(a, p) * 0.015 * dt); }   // แขนงฟื้นฟูระหว่างบัฟ
  a.linkB = Math.min(maxHp(a, p) * 0.03, (a.linkB || 0) + maxHp(a, p) * 0.03 * dt);                                                // แขนงสายใยชีวิต: เติมโควตาฟื้นเลือดต่อวินาที
  if (a.buff.vanish > 0 && a.monsters.some(m => m.hp > 0 && !m.pyl && !m.still && !m.vanSaw && !tameW(p, m) && Math.hypot(m.x - p.x, m.y - p.y) < 6)) trG(a, "stl", dt);   // อยู่ใกล้ศัตรูโดยไม่ถูกเห็น +1/วิ
  if (a.med) { a.medT = (a.medT || 0) + dt; if (foes(a, p, 10)) trG(a, "med", dt); }                // นั่งสมาธิตอนมีศัตรูในระยะ 10 ช่อง +1/วิ
  TRN.tick5(a, p, dt, input, TK);                    // ทักษะติดตัวรอบ 5A: ว่าย ขี่ ปัด ลอบแทง สัมผัสอันตราย ทรหด
  if (a.trial && !a.trial.done && a.cave) { trialTick(a, p, dt); if (!a.hero) return; }

  // ลูกธนูและลูกเวท
  for (let i = a.shots.length - 1; i >= 0; i--) {
    const s = a.shots[i];
    if (s.hold > 0) {                                 // ลิ่มน้ำแข็งที่ยังลอยรอ: ตามตัวผู้ร่าย ครบเวลาแล้วพุ่งเข้าเป้า (เป้าตายแล้วพุ่งไปจุดเดิม)
      s.hold -= dt; s.x = p.x + s.ox; s.y = p.y - 0.4 + s.oy; if (s.hold > 0) continue;
      const T = s.tg && s.tg.hp > 0 ? s.tg : null, gx = (T ? T.x : s.tx) - s.x, gy = (T ? T.y - 0.4 : s.ty) - s.y, gd = Math.hypot(gx, gy) || 1;
      s.vx = gx / gd * SHARD.speed; s.vy = gy / gd * SHARD.speed; s.life = SHARD.range / SHARD.speed; s.tg = null; a.events.push({ type: "shardgo", x: s.x, y: s.y, ang: Math.atan2(gy, gx) }); continue;
    }
    s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
    let m = null;
    for (const q of a.monsters) if (q.hp > 0 && !(s.pierce && s.pierce.has(q)) && Math.hypot(q.x - s.x, q.y - 0.4 - s.y) < (s.pierce ? 0.9 : 0.65)) { m = q; break; }
    a.ctx = s.cx || null;
    if (m && s.pierce) { s.pierce.add(m); const v = Math.hypot(s.vx, s.vy) || 1; hit(a, m, s.dmg, s.vx / v, s.vy / v); if (s.hfx) a.events.push({ type: s.hfx, x: m.x, y: m.y - 0.5, size: s.hfs || 1, ang: Math.atan2(s.vy, s.vx) }); if (s.freeze) { freeze(m, s.freeze); a.events.push({ type: "frost", x: m.x, y: m.y, size: 0.8 }); } if (s.boom) { sweep(a, m.x, m.y, s.boom, s.dmg * 0.6); a.events.push({ type: "blast", x: m.x, y: m.y, size: s.boom }); } if (s.heal && a.hero) { const mh = maxHp(a, a.hero); a.hero.hp = Math.min(mh, a.hero.hp + Math.round(mh * s.heal)); } m = null; }
    if (m) {
      const d = Math.hypot(s.vx, s.vy); if (s.ba) { atkRefund(a, s.ba); s.ba = 0; }
      if (s.stun) { freeze(m, s.stun); a.zones.push({ type: "toxic", x: m.x, y: m.y, r: 1.4, life: 5, max: 5, dps: s.poison || 0, tick: 0 }); a.events.push({ type: "poison", x: m.x, y: m.y, size: 1.4 }); }
      if (s.burn) a.zones.push({ type: "fire", x: m.x, y: m.y, r: 2, life: 4, max: 4, dps: s.burn, tick: 0 });
      if (s.splash) { sweep(a, m.x, m.y, s.splash, s.dmg); a.events.push({ type: "blast", x: m.x, y: m.y, size: s.splash }); } else hit(a, m, s.dmg, s.vx / d, s.vy / d);
      if (s.brk) { boneBreak(a, m, s.brk); a.events.push({ type: "shardhit", x: m.x, y: m.y - 0.5, size: 1 }); }
      if (s.hfx) a.events.push({ type: s.hfx, x: m.x, y: m.y - 0.5, size: s.hfs || 1, ang: Math.atan2(s.vy, s.vx) });
    }
    else if (s.brk && s.life <= 0) a.events.push({ type: "shardhit", x: s.x, y: s.y, size: 1 });
    a.ctx = null;
    if (m || s.life <= 0 || !walkable(a, s.x, s.y + 0.4) && (a.cave || a.sim.world.tile[((s.y + 0.4) | 0) * a.sim.world.n + (s.x | 0)] >= T.MOUNT)) a.shots.splice(i, 1);
  }

  // สัตว์ประหลาด
  // วงพลังค้างพื้น: พิษ พายุหิมะ ไฟ และฝนเพลิง
  for (let i = a.zones.length - 1; i >= 0; i--) {
    const z = a.zones[i]; z.life -= dt; z.tick -= dt; a.ctx = z.cx || null; a.zt = true; reveal(a, z.x, z.y, z.r, 2);      // วงพลังทุกชนิดเผยตัวมอนล่องหนที่อยู่ในวง
    if (z.type === "tomb") { tombTick(a, z, dt); if (!a.hero) return; if (z.life <= 0) a.zones.splice(i, 1); continue; }
    if (z.type === "dim") { dimTick(a, z, dt); a.ctx = null; a.zt = false; if (!a.hero) return; if (z.life <= 0 && !(z.cast > 0)) a.zones.splice(i, 1); continue; }
    if (z.type === "berg") { bergTick(a, z, dt); a.ctx = null; a.zt = false; if (!a.hero) return; if (z.life <= 0) a.zones.splice(i, 1); continue; }
    if (z.bz && BK.zone(a, K, z, dt)) { a.ctx = null; a.zt = false; a.zones.splice(i, 1); continue; }   // วงของตำราเผ่า (book.js)
    if (z.tick <= 0) {
      z.tick = z.type === "meteor" ? 0.3 : 0.5;
      if (z.type === "meteor") {              // ลูกไฟตกทุก 0.3 วิ: ลูกเว้นลูกเล็งศัตรูที่ยังอยู่ในวง (สุ่มตัว เยื้องไม่เกิน 0.8) ที่เหลือตกจุดสุ่มในวง
        let t = null, c = 0;
        if ((z.k = (z.k | 0) + 1) & 1) for (const m of a.monsters) if (m.hp > 0 && Math.hypot(m.x - z.x, m.y - z.y) < z.r && a.rand() * ++c < 1) t = m;
        const an = a.rand() * 6.283, d = t ? a.rand() * 0.8 : Math.sqrt(a.rand()) * z.r, x = (t ? t.x : z.x) + Math.cos(an) * d, y = (t ? t.y : z.y) + Math.sin(an) * d;
        sweep(a, x, y, 1.6, z.dps); a.events.push(z.fx ? { type: z.fx, x, y, size: 1 } : { type: "firestorm", x, y, size: 1.6 });
      }
      else sweep(a, z.x, z.y, z.r, z.dps * 0.5);
    }
    if (z.root) for (const m of a.monsters) if (m.hp > 0 && !m.pvp && !m.pyl && !z.used.has(m) && Math.hypot(m.x - z.x, m.y - z.y) < z.r) { z.used.add(m); freeze(m, z.root); hit(a, m, z.dmg, 0, 0); a.events.push({ type: "trap", x: m.x, y: m.y, size: 1.2 }); }
    if (z.slow) for (const m of a.monsters) if (Math.hypot(m.x - z.x, m.y - z.y) < z.r) { m.slow = 0.6; if (z.chill && !(m.frozen > 0) && a.rand() < dt * 0.25) freeze(m, 1); }
    a.ctx = null; a.zt = false; if (z.life <= 0) a.zones.splice(i, 1);
  }
  if (a.chill > 0) a.chill -= dt;
  if (a.psn) { a.psn.t -= dt; a.psnT = (a.psnT || 0) - dt; if (a.psnT <= 0) { a.psnT = 1; const dd = Math.min(Math.round(a.psn.d), p.hp - 1); if (dd > 0) { p.hp -= dd; say(a, p.x, p.y - 1.2, `-${dd}`, "#9aff3a"); } } if (a.psn.t <= 0) a.psn = null; }
  { const vx = a.lhx === undefined ? 0 : (p.x - a.lhx) / Math.max(dt, 1e-3), vy = a.lhy === undefined ? 0 : (p.y - a.lhy) / Math.max(dt, 1e-3), L = Math.hypot(vx, vy), k = L > 9 ? 9 / L : 1; a.hvx = vx * k; a.hvy = vy * k; a.lhx = p.x; a.lhy = p.y; }
  for (let i = a.hazards.length - 1; i >= 0; i--) {     // วงเตือนของบอส: ครบเวลาแล้วระเบิด ใครยังอยู่ในวงโดนเต็ม ๆ
    const z = a.hazards[i]; if (!z.ext) { z.ext = 1; z.col = teleCol(z); if (MS(a, "per", 1)) { z.t += 0.3; z.max += 0.3; } }      // สัมผัสภัย: วงเตือนอยู่นานขึ้น
    z.t -= dt / (1 + SF(a).react);                         // ความว่องไว: วงเตือนนับถอยหลังช้าลงในสายตาเรา
    if (z.pull && a.hero) { const dx = z.x - p.x, dy = z.y - p.y, q = Math.hypot(dx, dy); if (q > 0.3 && q < z.r * 1.8) moveBy(a, p, dx / q * z.pull * dt, dy / q * z.pull * dt); }   // น้ำวนดูดเข้าหาศูนย์กลาง
    TRN.hzTick(a, p, z, TK);                             // สัมผัสอันตราย (เห็นเร็วขึ้น หลบพ้น) · ทรหด (ไฟเบาลง)
    if (z.t > 0) continue;
    a.hazards.splice(i, 1); if (z.fx !== "none") a.events.push({ type: z.fx || "blast", x: z.x, y: z.y, size: z.r });
    for (const u of [...a.allies]) if (Math.hypot(u.x - z.x, u.y - z.y) < z.r) hurtAlly(a, u, { dmg: z.dmg * 0.6, kind: z.m.kind });
    if (a.hero && Math.hypot(p.x - z.x, p.y - z.y) < z.r) {
      if (z.vol !== undefined) { trialArrow(a, p, z); continue; }      // ลานทดสอบแดช: ลูกธนูนับโดน ไม่ผ่านขั้นตอนตีปกติ
      hurtHero(a, { dmg: z.dmg, kind: z.m.kind }); if (!a.hero) return;
      if (z.chill) { if (!(a.chill > 0)) say(a, p.x, p.y - 1.4, z.txt || "หนาวเหน็บ! เดินช้าลง", "#bfeaff"); a.chill = Math.max(a.chill || 0, z.chill * (1 - 0.25 * Math.min(2, SR(a, "will")))); }
      if (z.psn) poison(a, z.psn, z.dmg * 0.12);
      if (z.leech && z.m.hp > 0) { z.m.hp = Math.min(z.m.max, z.m.hp + z.dmg * z.leech); a.events.push({ type: "drain", x: z.m.x, y: z.m.y, size: 1.2 }); }
    }
  }
  // พวกพ้อง (รอบ 4): บทบาท แนวหน้า/ตีไกล/สนับสนุน/นักล่า · จัดแถวตอนตาม · แบ่งเป้า (ตัวที่ตีเราได้สิทธิ์ก่อน) · เลือดน้อยถอยไปหลังแนว · วงคำสั่ง 7 แบบ
  const F = a.fr = (a.fr || 0) + 1; for (const m of a.monsters) { m.fr = F; m.aN = 0; }      // ตราเฟรมแทน Set ที่สร้างใหม่ทุกเฟรม · aN = จำนวนลูกน้องที่รุมตัวนี้
  let ord = a.order || "follow"; const ORE = a.cave && a.cave.ore, mOrd = ORE ? a.mineOrd : null; let gAt = null;
  if (mOrd === "guard") { let sx = 0, sy = 0, k = 0; for (const u of a.allies) if (u.miner && u.hp > 0) { sx += u.x; sy += u.y; k++; } ord = "hold"; gAt = k ? { x: sx / k, y: sy / k, fx: a.face.x, fy: a.face.y } : { x: p.x, y: p.y, fx: a.face.x, fy: a.face.y }; }      // คุ้มกันคนขุด: เฝ้าจุดกลางกลุ่มประชาชน (ไม่มีประชาชน = เฝ้าผู้กล้า)
  if (ord === "focus" && !(a.ordM && a.ordM.hp > 0 && a.ordM.fr === F)) { a.order = ord = "follow"; a.ordM = null; say(a, p.x, p.y - 2.4, "เป้าล้มแล้ว ลูกน้องกลับมาตาม", "#ffe08a"); }
  const rng = ord === "attack" ? 12 : ord === "hunt" ? 16 : 7, far = ord === "attack" ? 20 : ord === "hunt" ? 28 : ord === "hold" ? HOLD_R + 3 : 12;
  const bl = ord === "attack" && !a.cave ? a.sim.buildings.filter(b => b.nation !== p.nation && b.type !== "gone" && !b.broken && b.type !== "capital" && Math.abs(b.x - p.x) < 16 && Math.abs(b.y - p.y) < 16) : [];
  let thr = null;                                    // มอนที่เข้าใกล้คนขุดแร่ (5 ช่อง): ทหารใกล้ ๆ ไปกันให้เองโดยไม่ต้องสั่ง
  if (ORE) { for (const q of O_nodes(ORE)) q.dig = 0; for (const u of a.allies) { if (!u.miner || u.hp <= 0) continue; if (u.nd) u.nd.dig = (u.nd.dig || 0) + 1; for (const m of a.monsters) if (m.hp > 0 && !m.pyl && Math.abs(m.x - u.x) < 5 && Math.abs(m.y - u.y) < 5) (thr || (thr = [])).push(m); } }
  const hv = a._hp && dt > 0 ? Math.min(12, Math.hypot(p.x - a._hp[0], p.y - a._hp[1]) / dt) : 0; a._hp = [p.x, p.y];      // ความเร็วจริงของผู้กล้าเฟรมนี้ ให้ลูกน้องเดินตามทัน
  const aSp = SK(a, "aspd") + SF(a).sSpd, aAk = SK(a, "aatk") + SF(a).sAtk, shB = (BLD(a, "shadow", 1) ? 1.08 : 1), mk = SR(a, "mark") && a.markM && a.markM.hp > 0 && a.markM.fr === F ? a.markM : null, mend = SR(a, "mend"), front = SR(a, "front"); let near = 0;
  const RC = a.rcnt || (a.rcnt = [0, 0, 0]); RC[0] = RC[1] = RC[2] = 0;           // นับตามแถว (นักล่าอยู่แถวหน้า) · sk = ลำดับในแถว
  for (const u of a.allies) { u.fr = F; u.pkN = 0; if (u.ro === undefined) u.ro = allyRole(u); u.sk = RC[u.ro === 3 ? 0 : u.ro]++; if (u.tm && u.tm.fr === F && u.tm.hp > 0) u.tm.aN++; }
  const oAt = gAt || a.ordAt, hold = ord === "hold" && oAt, ax0 = hold ? oAt.x : p.x, ay0 = hold ? oAt.y : p.y, spr = ord === "spread" ? 2.1 : 1, W0 = rowW(RC[0]), W1 = rowW(RC[1]), W2 = rowW(RC[2]);
  { const fx = hold ? oAt.fx : a.face.x, fy = hold ? oAt.fy : a.face.y, k = Math.min(1, dt * 4); a.ffx = a.ffx === undefined ? fx : a.ffx + (fx - a.ffx) * k; a.ffy = a.ffy === undefined ? fy : a.ffy + (fy - a.ffy) * k; const L = Math.hypot(a.ffx, a.ffy) || 1; a.ffx /= L; a.ffy /= L; }   // แถวหันตามทิศเราแบบค่อยๆ หมุน
  const fX = a.ffx, fY = a.ffy;
  for (let i = a.allies.length - 1; i >= 0; i--) {
    const u = a.allies[i]; u.life -= dt; u.cd -= dt; u.flash -= dt;
    if (u.life <= 0) { u.fr = -1; a.events.push({ type: "dark", x: u.x, y: u.y }); a.allies.splice(i, 1); continue; }
    if (u.tomb) {                                    // ลูกน้องเราติดโลงน้ำแข็งของผู้เล่นอื่น: ขยับไม่ได้ เสียเลือดทุก 0.5 วิ
      if (u.tomb > a.now) { u.cd = Math.max(u.cd, 0.1); u.tombT -= dt; if (u.tombT <= 0) { u.tombT = TOMB.tick; u.hp -= Math.max(1, Math.round(u.max * TOMB.dot)); u.flash = 0.06; } if (u.hp > 0) continue; }
      else { u.tomb = 0; a.events.push({ type: "tombbreak", x: u.x, y: u.y - 0.85, size: 2.2 }); }
    }
    if (u.decoy) { u.tm = null; continue; }
    if (ORE && (u.miner || mOrd === "mine") && oreAlly(a, u, p, dt)) { if (u.tm) { if (u.tm.fr === F) u.tm.aN--; u.tm = null; } continue; }      // ขุดหินมานา: ไม่สู้                                     // เงาลวง: ยืนล่อเฉย ๆ
    if (!u.ret && u.hp < u.max * RET_HP && ord !== "attack" && ord !== "focus") { u.ret = 1; if (a.allies.length <= 12) say(a, u.x, u.y - 1, "ถอย!", "#9fd0ff"); }   // เลือดน้อย: ถอยไปหลังแนว ฟื้นแล้วกลับมา (บุก/รุมเป้า = ไม่ถอย)
    else if (u.ret && (u.hp >= u.max * RET_BACK || ord === "attack" || ord === "focus")) u.ret = 0;
    if (u.ret) u.hp = Math.min(u.max, u.hp + u.max * RET_REG * dt);
    let tm = null, tb = null; u.rt = (u.rt || 0) - dt;
    if (u.ret || ord === "retreat") tm = null;
    else if (ord === "focus") tm = a.ordM;                                       // รุมเป้าที่ชี้: ทุกตนเป้าเดียว ไม่สนโควตา
    else if (u.rt > 0 && u.tm && u.tm.hp > 0 && u.tm.fr === F) tm = u.tm;       // หาเป้าใหม่เป็นช่วงๆ (ทหารเยอะมากไม่หน่วง)
    else { tm = allyPick(a, u, rng, far, ax0, ay0, ord); u.rt = a.allies.length > 30 ? 0.3 + (i % 7) * 0.03 : 0.12; }
    if (mk && !u.ret && ord !== "retreat" && Math.hypot(mk.x - u.x, mk.y - u.y) < rng + 4) tm = mk;       // ล่าเป้าเดียว
    if (thr && !u.ret && ord !== "retreat" && ord !== "focus") { let b = null, bd = 22; for (const t of thr) { const d = Math.hypot(t.x - u.x, t.y - u.y) + (t.aN || 0) * 1.5; if (d < bd) { bd = d; b = t; } } if (b) tm = b; }      // คุ้มกันคนขุดอัตโนมัติ
    if (tm !== u.tm) { if (u.tm && u.tm.fr === F) u.tm.aN--; if (tm) { u.slot = tm.aN++; u.ta = Math.atan2(u.y - tm.y, u.x - tm.x) + (u.slot & 1 ? -1 : 1) * ((u.slot + 1) >> 1) * 0.75 * spr; } u.tm = tm; }   // จองที่รุม: ตัวที่มาทีหลังอ้อมไปคนละมุม
    if ((mend || front) && Math.hypot(u.x - p.x, u.y - p.y) < 6) { near++; if (mend && u.hp < u.max) u.hp = Math.min(u.max, u.hp + u.max * 0.02 * mend * dt); }
    if (!tm && !u.ret && bl.length) { let bb = 10; for (const b of bl) { const d = Math.hypot(b.x + 0.5 - u.x, b.y + 0.5 - u.y); if (d < bb) { bb = d; tb = b; } } }
    if (u.gen !== undefined || u.tgen) { u.mvT = (u.mvT === undefined ? 2 : u.mvT) - dt * (a.buff.monarch > 0 ? 2 : 1); if (tm && u.mvT <= 0 && genMove(a, u, tm)) continue; }
    if (u.hun && tm && (u.sT = (u.sT === undefined ? 2 + (u.id % 4) : u.sT) - dt) <= 0) hunSkill(a, u, tm, p);      // ฮันเตอร์: สกิลประจำสาย
    if (u.ro === 1 && (u.hT = (u.hT || 0) - dt) <= 0) supHeal(a, u);           // สนับสนุน: ฮีลพวกที่เลือดน้อยสุดในระยะ
    let zh = null; for (const z of a.hazards) if (Math.hypot(z.x - u.x, z.y - u.y) < z.r + 0.3) { zh = z; break; }      // ยืนอยู่ในวงเตือนของบอส: วิ่งออกก่อน
    if (zh) { const ex = u.x - zh.x, ey = u.y - zh.y, ed = Math.hypot(ex, ey) || 1, st = u.speed * 1.3 * dt; moveBy(a, u, ex / ed * st, ey / ed * st); u.dirX = ex < 0 ? -1 : 1; continue; }
    const rg = u.ro === 1 || u.ro === 2; let gx, gy, stop;                       // จุดหมาย: ที่รุมรอบเป้า (ตีไกลยืนห่าง) · บ้านศัตรู · ข้างตัวเรา · จุดถอยหลังแนว · ช่องในแถว
    if (tm) { const R = rg ? (ord === "spread" ? RANGE_B : RANGE_B - 0.6) : 0.6; gx = tm.x + Math.cos(u.ta) * R; gy = tm.y + Math.sin(u.ta) * R; stop = 0.3; }   // R + stop ต้องอยู่ในระยะตีเสมอ
    else if (tb) { gx = tb.x + 0.5; gy = tb.y + 0.8; stop = 1.3; }
    else if (ord === "retreat") { gx = p.x; gy = p.y; stop = 1.4; }
    else if (u.ret) { const lat = ((u.sk % 5) - 2) * 0.9, bk = 3.4 + (u.sk % 3) * 0.6; gx = ax0 - fX * bk - fY * lat; gy = ay0 - fY * bk + fX * lat; stop = 0.5; if (!walkable(a, gx, gy)) { gx = ax0; gy = ay0; stop = 1.4; } }
    else { const L = u.ro === 3 ? 0 : u.ro, w = L === 0 ? W0 : L === 1 ? W1 : W2, c = u.sk % w, r = (u.sk / w) | 0, lat = (c - (w - 1) / 2) * 1.15 * spr, fw = L === 0 ? 1.8 + r * spr : L === 1 ? -0.9 - r * 0.9 * spr : -2.7 - r * spr;
      gx = ax0 + fX * fw - fY * lat; gy = ay0 + fY * fw + fX * lat; stop = 0.45; if (!walkable(a, gx, gy)) { gx = ax0; gy = ay0; stop = 2.2; } }
    const dx = gx - u.x, dy = gy - u.y, d = Math.hypot(dx, dy), dT = tm ? Math.hypot(tm.x - u.x, tm.y - u.y) || 0.01 : 0;
    if (tm && dT <= (rg ? RANGE_B + 0.5 : 1) && !(rg && dT < 2 && u.cd > 0.2)) {     // ถึงระยะ: ตี (ตีไกลโดนประชิดถอยก่อน ตีเมื่อพร้อม)
      if (u.cd <= 0) { const kx = (tm.x - u.x) / dT, ky = (tm.y - u.y) / dT; u.cd = (u.tint === "shadow" ? 0.8 : 1) * (u.cdk || 1) * (rg ? 1.15 : 1); u.lunge = 0.25; u.dirX = kx < 0 ? -1 : 1; a.byAlly = true; a.hitU = u; a.ctx = u.src && p.nation <= 1 ? { id: -1, st: PATH_ST[p.nation], cc: 0, ally: 1 } : null; hit(a, tm, u.dmg * aAk * (u.tint === "shadow" ? shB : 1) * (a.buff.domain > 0 && u.tint === "shadow" ? 1.5 : 1), kx, ky); a.ctx = null; a.byAlly = false; a.hitU = null;
        if (rg && a.allies.length <= 40 && a.events.length < 40) a.events.push({ type: u.ro === 1 || u.kind === "troop4" ? "frost" : "dark", x: tm.x, y: tm.y - 0.3, size: 0.5 });      // ลูกธนู/ลูกเวทของตัวตีไกล
        if (u.src && u.src.sum === "fire" && tm.hp > 0 && !tm.pvp && !tm.pyl) { if (!tm.dot || tm.dot.t < 1) tm.dot = { t: 3, tk: 1, d: u.dmg * 0.25 }; }   // อสูรเพลิง: ตีติดไฟ
        if (u.link && a.linkB > 0 && p.hp > 0) { const g = Math.min(a.linkB, maxHp(a, p) * 0.004); a.linkB -= g; p.hp = Math.min(maxHp(a, p), p.hp + g); } }
    }
    else if (d > 30) { u.x = p.x; u.y = p.y; }
    else if (d > stop) {
      const ox = u.x, oy = u.y, st = Math.min(Math.max(u.speed * aSp * 1.25, !tm && d > 2 ? hv * 1.2 : 0) * dt, d); moveBy(a, u, dx / d * st, dy / d * st); u.dirX = dx < 0 ? -1 : 1;      // ลูกน้องเดินไวขึ้น 25% และเร่งตามเมื่อผู้กล้าทิ้งห่าง
      if (Math.hypot(u.x - ox, u.y - oy) < st * 0.35) {            // ติดซอกหรือติดน้ำ: เลี่ยงออกข้าง ถ้ายังติดอยู่ก็กลับมาข้างตัวผู้กล้า
        u.stuck = (u.stuck || 0) + dt; const sd = (u.id || i) % 2 ? 1 : -1; moveBy(a, u, -dy / d * st * sd, dx / d * st * sd);
        if (u.stuck > 1.2) { const bx = p.x - a.face.x * 0.9, by = p.y - a.face.y * 0.9; if (walkable(a, bx, by)) { u.x = bx; u.y = by; } else { u.x = p.x; u.y = p.y; } u.stuck = 0; a.events.push({ type: "dark", x: u.x, y: u.y }); }
      } else if (u.stuck > 0) u.stuck = Math.max(0, u.stuck - dt * 2);
    }
    else if (tb && u.cd <= 0) { u.cd = 1; u.lunge = 0.25; a.razeAcc[tb.id] = (a.razeAcc[tb.id] || 0) + Math.round(u.dmg); if (a.rand() < 0.3) a.events.push({ type: "hit", x: tb.x + 0.5, y: tb.y + 0.3, ang: Math.atan2(dy, dx) }); }
    if (u.lunge > 0) u.lunge -= dt;
  }
  a.frontK = front ? Math.min(0.08, near * 0.005 * front) : 0;            // ผู้นำแนวหน้า
  // ฝูงที่บุกเมือง (มาจากตัวจำลอง) เข้ามาอยู่ในการต่อสู้เมื่ออยู่ใกล้
  if (a.cave && (p.x < 0 || p.y < 0 || p.x >= CAVE_N || p.y >= CAVE_N || !walkable(a, p.x, p.y, true))) { p.x = CAVE_IN.x; p.y = CAVE_IN.y; }   // ซิงก์ใหม่กลางถ้ำ: กลับไปยืนปากทาง
  for (const m of a.monsters) if (m.beast && m.beast.rx && m.beast.rx !== m.rxSeen) { m.rxSeen = m.beast.rx; say(a, m.x, m.y - 3, "ปฏิกิริยาร่วม! ×1.5", "#ffd24a"); a.events.push({ type: "blast", x: m.x, y: m.y, size: 3 }); }
  const inFight = new Set(); for (const m of a.monsters) if (m.beast) inFight.add(m.beast.id);   // ดูจากตัวที่อยู่ในฉากจริง ไม่พึ่งธง wrapped อย่างเดียว (ธงค้าง = มอนล่องหนตีไม่ได้)
  for (const b of a.sim.beasts) if (b.dead > a.now && !b.gone && b.hp > 0 && !b.world && a.onBeast && a.now >= (b.deadRe || 0)) { b.deadRe = a.now + 1.5; a.onBeast(b, { hp: 0 }, true); }   // ฆ่าแล้วแต่เซิร์ฟเวอร์ยังไม่ได้รับ (คำสั่งหลุด): ส่งซ้ำ
  for (const b of a.sim.beasts) if (!inFight.has(b.id) && !(b.dead > a.now) && !b.gone && b.hp > 0 && (a.cave ? !a.cave.inst && b.dg === a.cave.idx : b.dg === undefined && Math.hypot(b.x - p.x, b.y - p.y) < 30)) {
    b.wrapped = true; const at = a.cave ? a.cave.boss : b;
    a.monsters.push({ id: b.id, kind: b.kind, lvl: b.lvl, x: at.x, y: at.y, hp: b.hp, max: b.max, dmg: b.dmg * (b.world || b.dg !== undefined ? 1 : 2) * (b.dg !== undefined ? DG_BOSS_DMG : 1), cd: 0, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, beast: b });
  }
  if (!a.cave && a.now >= (a.gdAt || 0)) { a.gdAt = a.now + 0.5; guards(a, p); warTick(a, p); }
  if (a.now >= (a.genAt || 0)) { a.genAt = a.now + 1; genSync(a, p); }
  for (const b of a.sim.beasts) {                    // เสาพลังของบอสที่กางเกราะ และข้อความตอนเกราะแตก
    if (!b.world || b.gone || a.cave || Math.hypot(b.x - p.x, b.y - p.y) > 30) continue;
    if (b.sh) b.sh.py.forEach((py, k) => { if (py.hp > 0 && !a.monsters.some(m => m.pyl && m.pyl.b === b && m.pyl.k === k)) a.monsters.push({ id: a.nextId++, kind: "pylon", lvl: b.lvl, x: py.x, y: py.y, hp: py.hp, max: py.max, rep: py.hp, dmg: 0, cd: 0, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, pyl: { b, k } }); });
    if (b.brk > a.sim.t && a.brkSeen !== b.brk) { a.brkSeen = b.brk; say(a, b.x, b.y - 3.4, "เกราะแตก! บอสมึน รับความเสียหาย ×1.5", "#ffd24a"); a.events.push({ type: "blast", x: b.x, y: b.y, size: 3.5 }); }
  }
  if (a.now - a.razeAt > 1) { a.razeAt = a.now; for (const id in a.razeAcc) { const b = a.sim.buildings[+id]; if (b && b.type !== "gone" && a.onRaze) a.onRaze(b, a.razeAcc[id]); } a.razeAcc = {}; }
  a.spawnIn -= dt;
  if (a.spawnIn <= 0) { const cap = p.lvl <= 2 ? 4 : p.lvl <= 5 ? 6 : 10; a.spawnIn = 0.4; if (a.monsters.filter(m => !m.pvp).length < cap) spawn(a); }   // ผู้กล้าเลเวลต้นเจอฝูงเล็กกว่า ไม่โดนรุม
  const van = a.buff.vanish > 0;
  const smart = a.smart, grK = smart ? Math.pow(0.5, dt / GR_HALF) : 1; a.pkH = 0;     // เขตลึก: ความแค้นจางลงครึ่งทุก GR_HALF วิ · pkH = ลำดับในฝูงที่ไล่เรา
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
    if (m.still) {                                    // หอรบสงครามเมือง / ผลึกเรด: อยู่กับที่ ความเสียหายรายงานเข้าตัวจำลอง
      m.flash -= dt; let gone = m.hp <= 0;
      if (m.cwT !== undefined) {
        const w = cwWar(a.sim, m.cwW), hp = w ? w.tw[m.cwT] : 0, d0 = Math.round(m.rep - Math.max(0, m.hp));
        if (d0 > 0) { m.rep = Math.max(0, m.hp); const k = m.cwW * 2 + m.cwT; (a.cwAcc || (a.cwAcc = {}))[k] = (a.cwAcc[k] || 0) + d0; }
        if (hp < m.hp) { m.hp = hp; m.rep = Math.min(m.rep, hp); }
        gone = gone || !w || w.state !== "on" || hp <= 0;
        m.cd -= dt; if (!gone && m.cd <= 0 && Math.hypot(p.x - m.x, p.y - m.y) < 10) { m.cd = 1.4; a.events.push({ type: "siege", x: p.x, y: p.y }); hurtHero(a, { x: m.x, y: m.y, dmg: m.dmg, hp: 1, kind: "catapult" }); }
      } else if (m.rc !== undefined && a.rcTick) gone = a.rcTick(m) || gone;
      if (gone) { a.events.push({ type: "blast", x: m.x, y: m.y, size: 2.4 }); a.monsters.splice(i, 1); }
      continue;
    }
    if (m.st && (m.st.t -= dt) <= 0) m.st = null;
    if (m.pvp) { m.flash -= dt; continue; }           // ร่างของผู้เล่นอื่น: เครื่องเขาเป็นคนขยับ
    if (m.inst && m.hp > 0 && isRaid(a) && raidBoss(a, m, p, dt)) continue;
    if (m.inst && m.hp > 0 && m.kind === "demonemp") empBoss(a, m, p, dt);
    if (m.inst && m.hp > 0 && m.kind === "antemp") antBoss(a, m, p, dt);
    const heroD = Math.hypot(p.x - m.x, p.y - m.y), hid = van && !m.vanSaw && !m.pvp;      // ล่องหน: มอนที่ไม่ได้ไล่อยู่ตอนหายตัวมองไม่เห็นเรา
    let tu = null, td = hid ? 1e9 : heroD;       // เป้าหมาย = ตัวที่ใกล้สุดระหว่างผู้ปกครองกับพวกพ้อง
    const sm = smart && !m.mech && !m.beast && !m.inst && !m.gd && !BOSSY[m.kind];      // sm = มอนเขตลึก (ไม่รวมบอส/สัตว์โลก/ยาม)
    let gu = null; if (sm) { m.gH = (m.gH || 0) * grK; m.gV = (m.gV || 0) * grK; const g = m.gU; if (g && !(g.hp > 0 && g.fr === F)) m.gU = null; else if (g && m.gV > m.gH && Math.hypot(g.x - m.x, g.y - m.y) < GR_LEASH) gu = g; }   // ความแค้น: จำตัวที่ทำร้ายมันมากสุด
    let gk = 0;                                       // ไล่ตัวที่แค้นได้ไกลถึง GR_LEASH (เกินระยะมองปกติ)
    if (gu) { tu = gu; td = Math.hypot(gu.x - m.x, gu.y - m.y); gk = GR_LEASH - SIGHT; }
    else if (sm && !hid && m.gH > 1 && heroD < GR_LEASH) gk = GR_LEASH - SIGHT;      // แค้นจักรพรรดิ: ไล่เราแม้ลูกน้องอยู่ใกล้กว่า (ยกเว้นตอนเราล่องหน)
    else if (a.allies.length > 30) { m.rt = (m.rt || 0) - dt; if (m.rt <= 0 || !(m.tu && m.tu.fr === F && m.tu.hp > 0)) { m.rt = 0.25 + (i % 5) * 0.04; m.tu = null; let bq = 1e9; for (const u of a.allies) { const q = Math.hypot(u.x - m.x, u.y - m.y); if (q < bq) { bq = q; m.tu = u; } } }   // ทหารเยอะ: หาตัวใกล้สุดเป็นช่วงๆ
      if (m.tu) { const q = Math.hypot(m.tu.x - m.x, m.tu.y - m.y); if (q < td) { td = q; tu = m.tu; } } }
    else for (const u of a.allies) { const q = Math.hypot(u.x - m.x, u.y - m.y); if (q < td) { td = q; tu = u; } }
    if (m.tnT > a.now && m.tnU && m.tnU.hp > 0 && m.tnU.fr === F) { tu = m.tnU; td = Math.hypot(tu.x - m.x, tu.y - m.y); }      // โดนแทงค์ยั่วยุ
    const tx = tu ? tu.x : p.x, ty = tu ? tu.y : p.y, blind = hid && !tu;
    let dx = tx - m.x, dy = ty - m.y; const d = Math.hypot(dx, dy) || 0.01;
    let ax = dx, ay = dy;                             // ทิศเข้าหา: ระยะกลางให้อ้อมไปคนละมุม จะได้ล้อมเป้าแทนการเดินต่อแถว
    if (d > 1.6 && d < 6 && !m.mech) { const an = m.id * 2.4, ox = tx + Math.cos(an) * 0.9 - m.x, oy = ty + Math.sin(an) * 0.9 - m.y; ax = ox; ay = oy; }
    if (sm && m.kind !== "iceelf" && m.kind !== "wraith" && d < SIGHT + gk + (m.alert > 0 ? 6 : 0)) {     // สมองฝูง (เขตลึก): 2 ตัวแรกเข้าตรง ตัวถัดไปอ้อมขนาบข้าง/หลัง · ไล่เราแบบดักทางที่เราเดิน
      const T = tu || a, rk = tu ? tu.pkN++ : a.pkH++;
      if (rk === 0) T.pkA = Math.atan2(m.y - ty, m.x - tx);
      if (rk >= PACK_ENGAGE && d > 1.4 && d < 7 && !(m.fl > PACK_T)) { m.fl = (m.fl || 0) + dt; const j = rk - PACK_ENGAGE, ga = T.pkA + (j & 1 ? -1 : 1) * Math.min(Math.PI, 1.6 + 0.55 * (j >> 1)), ca = Math.atan2(m.y - ty, m.x - tx); let df = ga - ca; df -= Math.round(df / 6.2832) * 6.2832;
        const fa = Math.abs(df) > 0.45, na = fa ? ca + Math.sign(df) * 0.9 : ga, rr = fa ? Math.min(3.4, Math.max(2.2, d)) : 0.9; ax = tx + Math.cos(na) * rr - m.x; ay = ty + Math.sin(na) * rr - m.y; }
      else if (!tu && d > 2.2) { const q = lead(a, p, Math.min(0.8, d / Math.max(1, def.speed) * 0.5)); ax = q.x - m.x; ay = q.y - m.y; }
      if (d < 1.2) m.fl = 0;
    }
    const ad = Math.hypot(ax, ay) || 0.01;
    const b = m.beast;
    if (b && (b.gone || b.hp <= 0) && m.hp > 0) m.hp = 0;                    // ชาวบ้านปราบไปแล้ว
    if (b && b.world && b.hp < m.hp) { const d0 = m.hp - b.hp; m.hp -= d0; if (m.rep !== undefined) m.rep -= d0; }     // บอสโลก: คนอื่นตีไปแล้วเท่าไร ตามให้ตรง
    if (b && b.world && m.hp <= 0 && !m.xpd && m.mine > 0 && m.kind === "wboss" && b.dg === undefined && !b.gate) { const x = Math.round(xpNeed(p.lvl) * WBOSS_XP * wbK(m)); m.xpd = 1; p.xp += x; say(a, p.x, p.y - 2.2, `ร่วมปราบบอสโลก +${x} ประสบการณ์`, "#9fe08a", 2); }   // คนอื่นปิดบอส: เราที่ร่วมตีก็ได้ XP เท่ากัน
    const credit = () => { const d0 = b.hp - Math.max(0, m.hp); if (d0 > 0) { b.hit[p.nation] = (b.hit[p.nation] || 0) + d0; b.hp -= d0; } b.hold = a.sim.t + 3; };   // เล่นคนเดียว: นับความเสียหายที่เราทำกับบอสโลก
    if (m.hp <= 0 || heroD > 34 && !a.cave) { if (m.gd && m.hp <= 0) { if (a.onGuard) a.onGuard(m.gd); } if (b) { b.wrapped = false; if (m.hp <= 0) { b.dead = a.now + 5; b.deadRe = a.now + 1.5; if (a.onBeast) a.onBeast(b, m, true); else if (b.world) { credit(); b.hp = 0; b.gone = true; } else { b.hp = 0; b.gone = true; } } } a.monsters.splice(i, 1); continue; }
    if (b) {
      if (heroD > SIGHT + 3) { if (!a.cave) { m.x = b.x; m.y = b.y; } m.hp = Math.min(m.hp, b.hp); continue; }   // ยังไกล ให้ตัวจำลองพาเดิน
      if (a.onBeast) a.onBeast(b, m, false); else if (b.world) credit(); else { b.hold = a.sim.t + 3; b.x = m.x; b.y = m.y; b.hp = m.hp; }
      if (b.world) { const o = a.cave ? a.cave.boss : b, lx = m.x - o.x, ly = m.y - o.y, ld = Math.hypot(lx, ly); if (ld > 4) { m.x = o.x + lx / ld * 4; m.y = o.y + ly / ld * 4; } }   // บอสโลกไม่ออกห่างจากจุดเกิด
    }
    m.flash -= dt; m.cd -= dt;
    if (m.bleed > 0 && m.hp > 0) { m.bleed -= dt; m.bleedT = (m.bleedT || 0) - dt; if (m.bleedT <= 0) { m.bleedT = 1; a.proc = true; hit(a, m, m.bleedD, 0, 0); a.proc = false; if (m.hp <= 0) continue; } }   // ดาบ: เลือดไหล
    if ((m.mech || m.kind === "wboss" || m.kind === "dgboss") && heroD < 14 && !blind) {       // กลไกบอส: ทุบพื้นมีวงเตือน · เลือดครึ่งเรียกลูกสมุน · เลือดน้อยคลั่ง
      m.slamT = (m.slamT === undefined ? 4 : m.slamT) - dt;
      const gA = a.cave && a.cave.inst && a.cave.inst.tag === "gate" && a.cave.inst.rank >= 4;      // บอสเกต A/S: คลั่งแล้วเรียกลูกสมุนอีกระลอก
      if (!m.rage && m.hp < m.max * RAGE_AT) { m.rage = true; m.dmg *= RAGE_DMG; if (gA && m.inst) m.called = false; say(a, m.x, m.y - 2.8, `${MONSTERS[m.kind].name}คลั่ง!`, "#ff4a3a", 2); a.events.push({ type: "blast", x: m.x, y: m.y, size: 3 }); hz(a, m, m.x, m.y, 3.4, 0.7, 1.2, { col: "255,70,50", fx: "nova" }); }      // เฟสคลั่ง: เลือดต่ำกว่าครึ่ง ดาเมจ ×1.15 ตีถี่ขึ้น ท่าถี่ขึ้น
      if (m.rage && m.cd > 0) m.cd -= dt * RAGE_ASPD;
      if (MECH[m.kind]) { if (MECH[m.kind](a, m, p, dt, heroD)) continue; }
      else if (m.slamT <= 0) { m.slamT = m.rage ? 3.2 : 5; const wk = 1.6; a.hazards.push({ x: p.x, y: p.y, r: 2.6, t: 1.3, max: 1.3, dmg: m.dmg * wk, m, col: TELE.dmg });
        if (m.rage) { a.hazards.push({ x: m.x, y: m.y, r: 3.6, t: 1.8, max: 1.8, dmg: m.dmg * 1.3, m, col: TELE.dmg }); for (let k = 1; k <= 2; k++) { const c = lead(a, p, 0.5 * k); hz(a, m, c.x, c.y, 2, 1.3 + 0.3 * k, wk * 0.8, {}); } } }      // คลั่ง: ทุบดักทางเพิ่ม 2 จุด
      if (!MECH[m.kind] && m.rage && !m.emp && !m.ant && heroD < 12) { m.crossT = (m.crossT === undefined ? 1.5 : m.crossT) - dt;      // บอสพื้นฐาน (ผู้เฝ้าดันเจี้ยน จอมอสูรน้ำแข็ง อสูรบรรพกาล) คลั่งแล้วมีท่าใหม่: ระเบิดกากบาท + พุ่งชน
        if (m.crossT <= 0) { m.crossT = 7; const o = (m.crossN = (m.crossN || 0) + 1) % 2 ? 0 : 0.785; say(a, m.x, m.y - 3, "ระเบิดกากบาท!", "#ff6a4a"); for (let j = 0; j < 4; j++) for (let k = 1; k <= 4; k++) hz(a, m, m.x + Math.cos(o + j * 1.571) * k * 1.9, m.y + Math.sin(o + j * 1.571) * k * 1.9, 1.1, 0.9 + k * 0.12, 0.9, {}); }
        m.rushT = (m.rushT === undefined ? 3 : m.rushT) - dt;
        if (m.rushT <= 0 && heroD > 3 && !(m.rush > 0)) { m.rushT = 8; const dx = p.x - m.x, dy = p.y - m.y, L = Math.hypot(dx, dy) || 1; m.rvx = dx / L; m.rvy = dy / L; m.rush = 0.75; m.rushHit = 0; say(a, m.x, m.y - 3, "พุ่งชน!", "#ff6a4a"); for (let k = 1; k <= Math.ceil(Math.min(10, L + 2) / 1.6); k++) hz(a, m, m.x + m.rvx * k * 1.6, m.y + m.rvy * k * 1.6, 0.9, 0.75 + k * 0.04, 0.6, { fx: "none" }); }
        if (m.rush > 0) { m.rush -= dt; m.wind = 0; if (m.rush < 0.5) { const s = 16 * dt; moveBy(a, m, m.rvx * s, m.rvy * s); m.dirX = m.rvx < 0 ? -1 : 1;
          if (!m.rushHit && Math.hypot(p.x - m.x, p.y - m.y) < 1.4) { m.rushHit = 1; hurtHero(a, { dmg: m.dmg, kind: m.kind, x: m.x, y: m.y }); if (!a.hero) return; } } continue; } }
      if (!m.called && m.hp < m.max * 0.5 && !NOCALL[m.kind]) { m.called = true; say(a, m.x, m.y - 2.4, "เรียกลูกสมุน!", "#ff9a8a"); const kd = CALLS[m.kind] || (a.cave ? CAVE_KINDS[a.cave.idx % 3][0] : "skeleton"), df = MONSTERS[kd];
        for (let j = 0; j < 3; j++) { const ak = a.cave && a.cave.ak || 1, hp = Math.round(df.hp * HARD_HP * ak * (1 + 0.35 * (m.lvl - 1)) * lvHp(m.lvl)); a.monsters.push({ id: a.nextId++, kind: kd, lvl: m.lvl, x: m.x + Math.cos(j * 2.1) * 2, y: m.y + Math.sin(j * 2.1) * 2, hp, max: hp, dmg: df.dmg * HARD_DMG * 0.7 * ak * mDmgL(m.lvl), cd: 0, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, alert: 20 }); } }
    }
    if (m.kx || m.ky) { moveBy(a, m, m.kx * dt, m.ky * dt); m.kx *= 0.8; m.ky *= 0.8; if (Math.abs(m.kx) + Math.abs(m.ky) < 0.2) m.kx = m.ky = 0; }
    if (m.dot && m.hp > 0) { m.dot.t -= dt; m.dot.tk -= dt; if (m.dot.tk <= 0) { m.dot.tk = 1; a.proc = true; hit(a, m, m.dot.d, 0, 0); a.proc = false; } if (m.dot.t <= 0) m.dot = null; if (m.hp <= 0) continue; }   // ไฟ/พิษจากสกิลอาวุธ
    if (m.frozen > 0) { m.frozen -= dt; continue; }
    if (m.psT > 0) { const q = Math.min(dt, m.psT) * 0.5; m.psT -= dt; moveBy(a, m, m.psx * q, m.psy * q); moveBy(a, m, m.psx * q, m.psy * q); }      // กระเด็นจากภูเขาน้ำแข็งถล่ม
    if (m.cc > 0) { m.cc -= dt; m.wind = 0; continue; }   // มึน ล้ม ลอย ตรึง
    if (sm && !m.wind) {                                 // เขตลึก: บางครั้งหลบท่าที่เห็นชัด (กระสุนช้า ชาร์จหันมาทางมัน ยืนในวงพลัง)
      if (m.ev > 0) { m.ev -= dt; const s = def.speed * 2.2 * dt; moveBy(a, m, m.evx * s, m.evy * s, true); m.dirX = m.evx < 0 ? -1 : 1; continue; }
      if (!(m.evT > a.now)) { m.evT = a.now + 0.25; if (dodgeFrom(a, m, p) && a.rand() < DODGE_P) { m.ev = 0.3; m.evT = a.now + DODGE_CD; if (a.texts.length < 30) say(a, m.x, m.y - 1.6, "หลบ!", "#d8e0ff"); } }
    }
    if (!m.fled && !m.elite && !b && !m.inst && m.kind === "goblin" && m.hp < m.max * 0.25) { m.fled = 1; m.fear = 1.6; say(a, m.x, m.y - 1.2, "หนี!", "#c8d0a0"); }      // ก็อบลินเลือดน้อยถอยไปตั้งหลัก
    const spd = def.speed * (m.elite ? 1.15 : 1) * (m.slow > 0 ? 0.5 : 1) * (m.legB ? SHARD.leg : 1) * (m.iceS > a.now ? BERG.slow : 1) * (m.dimT > a.now ? 1 - m.dimS : 1) * ((m.kind === "wolf" || m.kind === "hound") && d > 2 && d < 5 ? 1.45 : 1) * (m.fast ? 1.3 : 1);      // หมาป่าพุ่งเข้าใส่ตอนระยะกลาง
    if (m.alert > 0) m.alert -= dt; if (m.slow > 0) m.slow -= dt;      // ช้าลงและตื่นตัวหมดเวลาได้จริง (เดิมอยู่หลังคอมเมนต์ เลยช้าถาวร)
    if (m.fear > 0) { m.fear -= dt; moveBy(a, m, -dx / d * spd * dt, -dy / d * spd * dt, !b); m.dirX = dx < 0 ? 1 : -1; continue; }
    if (blind && !(m.wind > 0)) { wanderM(a, m, def, dt); continue; }
    if ((m.kind === "iceelf" || m.kind === "wraith") && elfAI(a, m, p, dt, tu, tx, ty, d)) continue;           // ลูกน้องเอลฟ์/ภูตเวท: รักษาระยะ ยิงดักทาง หลบ รักษาจักรพรรดิ
    if (!m.wind && m.kind === "lancer" && d < 3.6 && d > 1.3 && !(m.skT > 0)) { m.skT = 4.5; m.wind = 0.55; const ux = (tx - m.x) / d, uy = (ty - m.y) / d; for (let k = 1; k <= 3; k++) hz(a, m, m.x + ux * k * 1.1, m.y + uy * k * 1.1, 0.75, 0.55, 1.35, { col: "255,74,208", fx: "none" }); say(a, m.x, m.y - 2, "แทง!", "#ff9ae8"); }
    if (!m.wind && m.kind === "spider" && d > 2.4 && d < 7 && !(m.skT > 0)) { m.skT = 6; const c = tu ? { x: tx, y: ty } : lead(a, p, 0.6); hz(a, m, c.x, c.y, 1.2, 0.75, 0.45, { col: "154,255,58", fx: "toxic", chill: 2, psn: 3 }); say(a, m.x, m.y - 1.4, "ใย!", "#c8ff9a"); }
    if (!m.wind && m.kind === "naga" && d < 2.6 && !(m.skT > 0)) { m.skT = 5; m.wind = 0.5; hz(a, m, m.x, m.y, 2.3, 0.5, 1.3, { col: "90,255,208", fx: "none" }); say(a, m.x, m.y - 2, "หางกวาด!", "#9affe0"); }
    if (m.skT > 0) m.skT -= dt;
    if (m.kind === "highorc" && d < 3.2 && d > 1.2 && !(m.cleaveT > 0) && !m.wind) { m.cleaveT = 5; m.wind = 0.6; a.hazards.push({ x: tx, y: ty, r: 1.5, t: 0.6, max: 0.6, dmg: m.dmg * 1.4, m, col: TELE.dmg }); say(a, m.x, m.y - 1.8, "ฟาด!", "#ff8a6a"); }
    if (m.cleaveT > 0) m.cleaveT -= dt;
    const tame = m.kind === "wolf" && !b && PATHS[p.nation].id === "beast" && m.hp === m.max;   // หมาป่าหวาดกลัวเผ่าปีศาจ เว้นแต่โดนตีก่อน
    if (m.wind > 0) {                                   // ง้างก่อนตี หลบออกนอกระยะทัน · ความว่องไว: ศัตรูที่ง้างใส่เราง้างนานขึ้น
      if (!tu) m.hitH = a.now;                          // กำลังง้างใส่จักรพรรดิ: ลูกน้องรีบมาช่วยก่อน
      m.wind -= tu ? dt : dt / (1 + SF(a).react);
      if (m.wind <= 0 && !tu && d >= 1.5) TRN.windDodge(a, p, m, TK);   // สัมผัสอันตราย: ท่าง้างใส่เราจบตอนเราหลุดระยะ
      if (m.wind <= 0 && !tu && d >= 1.5 && d < 2.6 && MS(a, "agi", 1) && !(a.nmT > a.now)) { a.nmT = a.now + 2; a.dodgeB = a.now + 2; say(a, p.x, p.y - 1.8, "ฉิวเฉียด!", "#7fe8d8"); a.events.push({ type: "dash", x: p.x, y: p.y }); }   // โลกเชื่องช้า
      if (m.wind <= 0 && d < 1.5) { if (tu) hurtAlly(a, tu, m); else { hurtHero(a, m); if (!a.hero) return; } if (m.kind === "bloodknight") m.hp = Math.min(m.max, m.hp + m.dmg * 0.5); }
    } else if (tame) { /* เดินเล่นเฉยๆ */ }
    else if (d < 1.05) { if (!tu) { m.saw = 1; m.chT = a.now; } if (m.cd <= 0) { m.wind = m.kind === "ant" || m.kind === "stormknight" || m.kind === "hound" ? 0.22 : 0.32; m.cd = m.kind === "ant" || m.kind === "hound" ? 0.75 : m.kind === "stormknight" ? (m.fast ? 0.45 : 0.6) : m.kind === "bloodknight" ? (m.rage ? 0.6 : 0.8) : 1.05; } }
    else if (d < SIGHT + gk + (b ? 3 : 0) + (m.alert > 0 ? 6 : 0) + (m.gd ? 10 : 0)) { if (!tu) { m.saw = 1; m.chT = a.now; } moveBy(a, m, ax / ad * spd * dt, ay / ad * spd * dt, !b); m.dirX = dx < 0 ? -1 : 1; }   // saw = เคยเห็นและไล่เรา (ใช้ปลดล่องหนและลานทดสอบ)
    else wanderM(a, m, def, dt);
  }
}
function wanderM(a, m, def, dt) {                    // ไม่เห็นเป้า: เดินเล่นสุ่มทิศ
  m.wt -= dt;
  if (m.wt <= 0) { m.wt = 1.5 + a.rand() * 3; const an = a.rand() * 6.283, go = a.rand() < 0.6 ? 1 : 0; m.wx = Math.cos(an) * go; m.wy = Math.sin(an) * go; }
  moveBy(a, m, m.wx * def.speed * 0.35 * dt, m.wy * def.speed * 0.35 * dt, true);
  if (m.wx) m.dirX = m.wx < 0 ? -1 : 1;
}
