// ระบบเสริมของผู้กล้า (เก็บในกระเป๋า bag.h ติดตัวข้ามร่าง ไม่แตะสถานะโลก):
// รูนสลักสกิล · ธาตุและปฏิกิริยา · ร่างตื่นพลัง · พาหนะ · สภาพอากาศสุดขั้ว · ท้าทายประจำวัน · ปริศนาซากโบราณ · ลานละเล่น
import { feeK } from "./price.js";
import { CFG } from "./config.js";
import { hash } from "./world.js";

const HX = bag => { if (!bag.h) bag.h = { cb: 1 }; return bag.h; };

/* ---------- ธาตุ ---------- */
export const ELEMENTS = {
  fire: { name: "ไฟ", color: "#ff8a3c" }, frost: { name: "น้ำแข็ง", color: "#8fd8ff" }, venom: { name: "พิษ", color: "#9be04a" },
  shock: { name: "สายฟ้า", color: "#ffe45c" }, dark: { name: "เงา", color: "#b48cff" },
};
// ธาตุประจำสาย (ตามลำดับประเทศ 0..6): เนโครแมนเซอร์ เงา สัตว์ป่า โรคระบาด น้ำแข็ง ไฟ มังกร
export const PATH_EL = ["dark", "dark", null, "venom", "frost", "fire", "fire"];
const REACT = {
  "fire+frost": "ไอน้ำระเบิด", "fire+venom": "เพลิงพิษลาม", "fire+shock": "พลาสมา", "dark+fire": "เพลิงนรก",
  "frost+venom": "ผลึกพิษ", "frost+shock": "ตัวนำยิ่งยวด", "dark+frost": "เหมันต์มืด",
  "shock+venom": "พิษกระตุก", "dark+venom": "เน่าสลาย", "dark+shock": "อัสนีเงา",
};
export const EL_TIME = 6, REACT_MUL = 1.5;
// โดนธาตุ el ใส่ศัตรู m: ถ้ามีธาตุอื่นติดอยู่จะเกิดปฏิกิริยา (คืนชื่อปฏิกิริยา ผู้เรียกคูณความเสียหายเอง) ไม่งั้นติดธาตุไว้
export function applyEl(m, el) {
  if (!el || !ELEMENTS[el]) return null;
  if (m.el && m.el !== el && m.elT > 0) { const k = [m.el, el].sort().join("+"); m.el = null; m.elT = 0; return REACT[k] || "ปฏิกิริยาธาตุ"; }
  m.el = el; m.elT = EL_TIME; return null;
}

/* ---------- รูนสลักสกิล: ช่องสกิลละ 2 รูน ---------- */
export const RUNES = {
  pow: { name: "รูนพลัง", desc: "สกิลนี้แรง +15%" }, swift: { name: "รูนวายุ", desc: "สกิลนี้พักสั้นลง 15%" },
  echo: { name: "รูนเสียงสะท้อน", desc: "โอกาส 20% ใช้แล้วไม่ติดพัก" }, vamp: { name: "รูนโลหิต", desc: "ใช้แล้วฟื้นพลังชีวิต 6%" },
  fire: { name: "รูนเพลิง", desc: "สกิลนี้เป็นธาตุไฟ", el: "fire" }, frost: { name: "รูนเหมันต์", desc: "สกิลนี้เป็นธาตุน้ำแข็ง", el: "frost" },
  venom: { name: "รูนพิษ", desc: "สกิลนี้เป็นธาตุพิษ", el: "venom" }, shock: { name: "รูนอัสนี", desc: "สกิลนี้เป็นธาตุสายฟ้า", el: "shock" },
  dark: { name: "รูนเงา", desc: "สกิลนี้เป็นธาตุเงา", el: "dark" },
  split: { name: "รูนแตกกระจาย", desc: "หลังใช้ เกิดระเบิดย่อย 3 จุดรอบเป้าหมาย จุดละ 35%" },
  pull: { name: "รูนแรงดึงดูด", desc: "ก่อนใช้ ดูดศัตรูรอบตัว 5 ช่องเข้ามากอง" },
  nova: { name: "รูนคลื่นกระแทก", desc: "หลังใช้ ระเบิดรอบตัว 60% และผลักศัตรูออก" },
};
const RKEYS = Object.keys(RUNES);
export const runeBag = bag => { const h = HX(bag); if (!h.runes) h.runes = {}; if (!h.rs) h.rs = {}; return h; };
export function addRune(bag, r) { const h = runeBag(bag), id = RKEYS[Math.floor(r * RKEYS.length) % RKEYS.length]; h.runes[id] = (h.runes[id] || 0) + 1; return id; }
export const runesOf = (bag, slot) => { const h = bag.h; return (h && h.rs && h.rs[slot]) || []; };
export function setRune(bag, slot, id) {           // ใส่รูน (ช่องเต็มจะถอดอันแรกออกคืนคลัง)
  const h = runeBag(bag); if (!RUNES[id] || !(h.runes[id] > 0)) return false;
  const cur = h.rs[slot] || (h.rs[slot] = []); if (cur.includes(id)) return false;
  if (RUNES[id].el) { const k = cur.findIndex(x => RUNES[x].el); if (k >= 0) { h.runes[cur[k]] = (h.runes[cur[k]] || 0) + 1; cur.splice(k, 1); } }   // ธาตุได้อย่างเดียวต่อสกิล
  if (cur.length >= 2) { const out = cur.shift(); h.runes[out] = (h.runes[out] || 0) + 1; }
  h.runes[id]--; cur.push(id); return true;
}
export function removeRune(bag, slot, id) { const h = runeBag(bag), cur = h.rs[slot] || [], k = cur.indexOf(id); if (k < 0) return false; cur.splice(k, 1); h.runes[id] = (h.runes[id] || 0) + 1; return true; }
export function clearRunes(bag, slot) { const h = runeBag(bag); for (const id of h.rs[slot] || []) h.runes[id] = (h.runes[id] || 0) + 1; h.rs[slot] = []; }
export function runeMods(bag, slot) {
  const r = runesOf(bag, slot), o = { pow: 1, cd: 1, echo: 0, vamp: 0, el: null, split: r.includes("split"), pull: r.includes("pull"), nova: r.includes("nova") };
  for (const id of r) { if (id === "pow") o.pow = 1.15; else if (id === "swift") o.cd = 0.85; else if (id === "echo") o.echo = 0.2; else if (id === "vamp") o.vamp = 0.06; else if (RUNES[id] && RUNES[id].el) o.el = RUNES[id].el; }
  return o;
}

/* ---------- ร่างตื่นพลัง ---------- */
export const AWAKE_MAX = 5, AWAKE_TIME = 20;
export const awakeLv = bag => (bag.h && bag.h.awk) || 0;
export const awakePow = L => 1.25 + 0.03 * L;
export const awakeCost = L => 3 * (L + 1);          // ผลึกใต้พิภพ
export function awakeUp(bag) { const h = HX(bag), L = h.awk || 0; if (L >= AWAKE_MAX || (h.crys || 0) < awakeCost(L)) return false; h.crys -= awakeCost(L); h.awk = L + 1; return true; }

/* ---------- พาหนะ ---------- */
export const MOUNT_MAX = 5;
export const MOUNTS = {
  wolf: { name: "หมาป่าศึก", desc: "วิ่งเร็วที่สุด", price: 400, feather: 0, speed: 1.5, art: "wolf" },
  slime: { name: "สไลม์วารี", desc: "ข้ามน้ำได้เต็มความเร็ว", price: 500, feather: 2, speed: 1.3, swim: true, art: "slime" },
  golem: { name: "โกเลมภูผา", desc: "ปีนข้ามภูเขาได้", price: 500, feather: 2, speed: 1.2, climb: true, art: "golem" },
  // พาหนะเงา: ซื้อไม่ได้ สายเงาสกัดบอสสัตว์ยักษ์ในดันชั้น 70–200 แล้วได้มา
  shwyrm: { name: "เงาพญามังกรเกล็ดชาด", desc: "พาหนะเงา บินข้ามน้ำและภูเขาได้ เร็วที่สุด", speed: 1.65, swim: true, climb: true, art: "redwyrm", shade: 1, from: "redwyrm", ms: 0.78, lift: 13 },
  shbear: { name: "เงาพญาหมีหินผา", desc: "พาหนะเงา วิ่งแรง ปีนข้ามภูเขาได้", speed: 1.55, climb: true, art: "rockbear", shade: 1, from: "rockbear", ms: 0.8, lift: 9 },
};
MOUNTS.sswolf = { name: "หมาป่าสุริยัน", desc: "พาหนะรางวัลอันดับ 1 ของฤดูกาล วิ่งเร็วมาก ข้ามน้ำได้ มีรัศมีทอง", speed: 1.62, swim: true, art: "wolf", season: 1 };   // ซื้อไม่ได้
export const SHADE_MOUNT = { redwyrm: "shwyrm", rockbear: "shbear" };      // ชนิดบอส → พาหนะเงา
export function mountGrant(bag, kind) {                                    // ได้พาหนะฟรี (สกัดเงา): คืน true ถ้าเป็นตัวใหม่
  const h = HX(bag), m = mountOf(bag); if (!MOUNTS[kind]) return false;
  if (m) { if (m.own.includes(kind)) return false; m.own.push(kind); m.kind = kind; } else h.mount = { lvl: 1, kind, own: [kind] };
  return true;
}
export const mountOf = bag => { const m = (bag.h && bag.h.mount) || null; if (m && !m.kind) { m.kind = "wolf"; m.own = ["wolf"]; } return m; };
export const mountDef = bag => { const m = mountOf(bag); return m ? MOUNTS[m.kind] || MOUNTS.wolf : null; };
export const mountSpeed = (L, kind) => (MOUNTS[kind] || MOUNTS.wolf).speed + 0.06 * (L - 1);
export const mountCost = L => 2 * L;                // ขนนกฟ้า
export function mountBuy(bag, kind = "wolf") {
  const h = HX(bag), D = MOUNTS[kind], m = mountOf(bag); if (!D || D.shade || D.season || (m && m.own.includes(kind)) || bag.gold < D.price * feeK(bag) || (h.feather || 0) < D.feather) return false;
  bag.gold -= D.price * feeK(bag); h.feather = (h.feather || 0) - D.feather;
  if (m) { m.own.push(kind); m.kind = kind; } else h.mount = { lvl: 1, kind, own: [kind] };
  return true;
}
export function mountPick(bag, kind) { const m = mountOf(bag); if (!m || !m.own.includes(kind)) return false; m.kind = kind; return true; }
export function mountUp(bag) { const h = HX(bag), m = h.mount; if (!m || m.lvl >= MOUNT_MAX || (h.feather || 0) < mountCost(m.lvl)) return false; h.feather -= mountCost(m.lvl); m.lvl++; return true; }

/* ---------- สภาพอากาศสุดขั้ว: คิดจากวันและเมล็ดโลก ทุกเครื่องเห็นตรงกันโดยไม่ต้องเก็บสถานะ ---------- */
export const WEATHER = {
  clear: { name: "ฟ้าโปร่ง", desc: "" },
  blizzard: { name: "พายุหิมะ", desc: "นอกเมืองเดินช้าลง 15% (สายน้ำแข็งไม่โดน) · ธาตุน้ำแข็งแรง +20% · ตัวหัวหน้าออกบ่อยขึ้น", el: "frost", safe: [4], tint: "rgba(190,225,255,.13)" },
  acid: { name: "ฝนกรด", desc: "นอกเมืองรับความเสียหาย +10% (สายโรคระบาดไม่โดน) · ธาตุพิษแรง +20% · ตัวหัวหน้าออกบ่อยขึ้น", el: "venom", safe: [3], tint: "rgba(150,210,80,.12)" },
  fog: { name: "หมอกมรณะ", desc: "นอกเมืองคริติคอล −10% (สายเนโครแมนเซอร์และเงาไม่โดน) · ธาตุเงาแรง +20% · ตัวหัวหน้าออกบ่อยขึ้น", el: "dark", safe: [0, 1], tint: "rgba(120,110,150,.2)" },
  heat: { name: "คลื่นความร้อน", desc: "นอกเมืองยาฟื้นพลังได้ผล −25% (สายไฟและมังกรไม่โดน) · ธาตุไฟแรง +20% · ตัวหัวหน้าออกบ่อยขึ้น", el: "fire", safe: [5, 6], tint: "rgba(255,150,60,.11)" },
};
const WKEYS = ["blizzard", "acid", "fog", "heat"];
export function weatherId(seed, day) { const v = hash(day, 311, seed); return day < 2 || v < 0.55 ? "clear" : WKEYS[Math.floor(hash(day, 313, seed) * 4) % 4]; }
export const weatherOf = sim => weatherId(sim.world.seed, Math.floor(sim.t / CFG.DAY));

/* ---------- ท้าทายประจำวัน ---------- */
export const DAILY_MODS = [
  { id: "nopot", name: "ห้ามใช้ยา", desc: "ใช้ยาฟื้นพลังไม่ได้ตลอดด่าน" },
  { id: "fierce", name: "ศัตรูคลั่ง", desc: "ศัตรูทุกตัวตีแรงขึ้น 35%" },
  { id: "bleed", name: "เลือดไหล", desc: "พลังชีวิตลดลง 1% ต่อวินาทีตลอดด่าน" },
  { id: "glass", name: "ดาบสองคม", desc: "คุณตีแรงขึ้น 30% แต่รับความเสียหาย +50%" },
];
export const dailyMod = (seed, day) => DAILY_MODS[Math.floor(hash(day, 401, seed) * DAILY_MODS.length) % DAILY_MODS.length];
export function dailyDone(bag, day, secs) {         // คืน { first, best }
  const h = HX(bag), first = !h.dc || h.dc.d !== day; if (first) h.dc = { d: day, best: secs }; else h.dc.best = Math.min(h.dc.best, secs);
  return { first, best: h.dc.best };
}

/* ---------- ปริศนาซากโบราณ: จำลำดับสัญลักษณ์ วันละครั้ง ---------- */
export const GLYPHS = ["◆", "●", "▲", "■", "✚", "★"];
export function puzzle(seed, day, salt, len) { const out = []; for (let i = 0; i < len; i++) out.push(Math.floor(hash(day * 31 + i, 501 + salt, seed) * GLYPHS.length) % GLYPHS.length); return out; }
export const puzzleReady = (bag, day) => !(bag.h && bag.h.pz === day);
export const puzzleMark = (bag, day) => { HX(bag).pz = day; };

/* ---------- ลานละเล่น: เดิมพันได้จำกัดต่อวัน ---------- */
export const BET_CAP = 500;
export function betRoom(bag, day) { const h = HX(bag); if (!h.bet || h.bet.d !== day) h.bet = { d: day, amt: 0 }; return BET_CAP - h.bet.amt; }
export function bet(bag, day, amt, win, mul) {      // หักเดิมพัน ถ้าชนะจ่ายคืน amt × mul
  if (amt < 1 || bag.gold < amt || betRoom(bag, day) < amt) return false;
  bag.h.bet.amt += amt; bag.gold -= amt; if (win) bag.gold += Math.round(amt * mul); return true;
}

/* ---------- ลูกน้องสะสม: จับจากตัวหัวหน้าและผู้เฝ้า ติดตัวถาวร พาออกรบได้ 3 ตัว ที่เหลือส่งไปหาของ ---------- */
export const CREW_MAX = 12, TEAM_MAX = 3, STAR_MAX = 5, CREW_LVL = 60;
export const crewOf = bag => { const h = HX(bag); if (!h.crew) h.crew = []; return h.crew; };
export const crewNeed = c => Math.round(25 * Math.pow(c.lvl, 1.5));
// ได้ลูกน้องชนิด kind: ถ้ามีชนิดนี้แล้วดาวขึ้นแทน คืน { c, dup, full }
export function crewAdd(bag, kind, lvl) {
  const L = crewOf(bag), old = L.find(c => c.kind === kind);
  if (old) { if (old.star < STAR_MAX) old.star++; else old.xp += 50; old.lvl = Math.max(old.lvl, Math.min(CREW_LVL, lvl)); return { c: old, dup: true }; }
  if (L.length >= CREW_MAX) return { full: true };
  const c = { id: (bag.h.crewId = (bag.h.crewId || 0) + 1), kind, lvl: Math.max(1, Math.min(CREW_LVL, lvl)), xp: 0, star: 1, on: L.filter(q => q.on).length < TEAM_MAX ? 1 : 0, away: 0 };
  L.push(c); return { c, dup: false };
}
export function crewXp(bag, n) {                    // ตัวที่ออกรบได้ประสบการณ์ คืนตัวที่เลเวลขึ้น
  const up = [];
  for (const c of crewOf(bag)) { if (!c.on || c.lvl >= CREW_LVL) continue; c.xp += n; while (c.xp >= crewNeed(c) && c.lvl < CREW_LVL) { c.xp -= crewNeed(c); c.lvl++; up.push(c); } }
  return up;
}
export const crewStats = (c, def, big) => { const k = big ? 0.3 : 1; return { hp: Math.round(def.hp * 3 * k * (1 + 0.2 * (c.lvl - 1)) * (1 + 0.25 * (c.star - 1))), dmg: def.dmg * 2 * k * (1 + 0.14 * (c.lvl - 1)) * (1 + 0.2 * (c.star - 1)) }; };
export function crewToggle(bag, id) { const L = crewOf(bag), c = L.find(q => q.id === id); if (!c || c.away) return false; if (!c.on && L.filter(q => q.on).length >= TEAM_MAX) return false; c.on = c.on ? 0 : 1; return true; }
export function crewSend(bag, id, day) { const c = crewOf(bag).find(q => q.id === id); if (!c || c.away) return false; c.on = 0; c.away = day + 1; return true; }
export function crewCollect(bag, day) {             // ตัวที่กลับจากหาของ: ทองและประสบการณ์
  let gold = 0, n = 0;
  for (const c of crewOf(bag)) if (c.away && day >= c.away) { c.away = 0; gold += 20 + c.lvl * 10 * c.star; c.xp += 30 + c.lvl * 4; while (c.xp >= crewNeed(c) && c.lvl < CREW_LVL) { c.xp -= crewNeed(c); c.lvl++; } n++; }
  bag.gold += gold; return { gold, n };
}
export function crewFree(bag, id) { const L = crewOf(bag), i = L.findIndex(q => q.id === id); if (i < 0) return false; L.splice(i, 1); return true; }
