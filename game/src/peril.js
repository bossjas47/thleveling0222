// ภัยของโลก: เกตจัดระดับ E–S (มีเวลาจำกัด ไม่เคลียร์แล้วแตก) · หอคอยนิรันดร์ 200 ชั้น · แผ่นดินต้องสาปลามจากขอบแผนที่ · ภัยธรรมชาติ · โรคระบาดและการกักโรค
import { terr } from "./terr.js";
import { hyp, dsin, dcos, dpow } from "./dmath.js";
import { CFG, MONSTERS, BUILD, DEEP_BOSSES } from "./config.js";
import { passable, hash } from "./world.js";
import { weekAdd, is } from "./weekly.js";
import { makeGear } from "./gear.js";

const DAY = CFG.DAY;
export const GATE_RANKS = ["E", "D", "C", "B", "A", "S"], GATE_COLORS = ["#9fb4c8", "#6fd08a", "#5aa8ff", "#c79bff", "#ff9a4a", "#ff4a4a"];
export const GATE_DAYS = 3, TOWER_TOP = 200, PILLAR_R = 22, CURSE_START = 30, CURSE_MAX = 110;
// บอสเกต/หอคอยและลูกสมุนในห้อง
export const GATE_MOBS = { orcmage: ["orc", "orc", "highorc", "ant"], iceemp: ["iceelf", "golem", "wolf"], bloodknight: ["highorc", "skeleton", "highorc", "orc"],
  lichking: ["boneguard", "boneguard", "ghoul", "wisp"], minotaur: ["bullkin", "bullkin", "lizardman", "ironbeetle"], hydra: ["hydraling", "hydraling", "lizardman", "crystalcrab"],
  abyssknight: ["abysssquire", "abysssquire", "cultist", "gargoyle"], eldertreant: ["sproutling", "sproutling", "fungus", "cavebat"],
  archmage: ["wraith", "wraith", "lancer"], stormknight: ["lancer", "hound", "lancer"], spiderq: ["spider", "spider", "hound"], magmatitan: ["hound", "lancer", "golem"], nagaking: ["naga", "naga", "spider"] };
export const GATE_SETS = [["gargoyle", "cultist", "cavebat", "mimic"], ["lizardman", "ghoul", "ironbeetle"], ["fungus", "crystalcrab", "wisp", "cavebat"], ["goblin", "wolf", "golem", "orc"], ["skeleton", "ant", "ghoul", "orc"]];      // ฝูงมอนของเกตที่บอสเป็นจ้าวเกตธรรมดา (สลับตามเลขเกต)
export const DEEP_K = { archmage: [0.85, 1.1], stormknight: [0.9, 1.35], spiderq: [1, 1], magmatitan: [1.3, 1.1], nagaking: [1.1, 1] };   // ตัวคูณ [เลือด, ดาเมจ] ของบอสชั้นลึก
// สเปกชั้นหอคอย: ชั้น 101–200 = ภัยชั้นลึก บอสชุดใหม่ทุก 5 ชั้น (หมุน 5 ตัว) ชั้น 200 คืออัศวินทมิฬอสนีร่างสมบูรณ์ · เลเวลโตช้าลงหลังชั้น 100
export function towerSpec(f) {
  const big = f % 10 === 0, deep = f > 100, mid = deep && !big && f % 5 === 0, top = f >= TOWER_TOP;
  const tk = top ? "stormknight" : deep && (big || mid) ? DEEP_BOSSES[Math.floor(f / 5) % 5] : big && f >= 20 ? ["orcmage", "iceemp", "bloodknight"][Math.floor(f / 10) % 3] : big ? "boss" : "dgboss";
  const lvl = deep ? 71 + Math.floor((f - 100) * 0.4) : 1 + Math.floor(f * 0.7), fk = deep ? 8.35 + (f - 100) * 0.04 : 0.35 + f * 0.08, dk = deep ? 5.6 + (f - 100) * 0.025 : 0.6 + f * 0.05, K = DEEP_K[tk] || [1, 1];
  const kinds = GATE_MOBS[tk] || (deep ? GATE_MOBS[DEEP_BOSSES[f % 5]] : undefined);
  return { big, deep, mid, top, tk, lvl, kinds, hp: MONSTERS.dgboss.hp * fk * (big ? 2.2 : mid ? 1.5 : 1) * (top ? 1.6 : 1) * K[0], dmg: MONSTERS.dgboss.dmg * dk * (big ? 1.3 : mid ? 1.15 : 1) * (top ? 1.2 : 1) * K[1] };
}
/* ---------- ตารางเกต (แก้ตัวเลขที่นี่ที่เดียว) ----------
   lv = ช่วงเลเวลมอน (สุ่มต่อเกต ทั้งเกตเลเวลเดียวกัน) · need = เลเวลผู้กล้าขั้นต่ำ · mobs = จำนวนมอนที่เลเวลต่ำสุดของช่วง
   zones = จำนวนโซน · elite = โอกาสเป็นตัวหัวหน้า · stones/price = หินมานา (ใช้ในรอบ 2 ยังไม่มีผลในเกม) */
export const GATE_T = [
  { lv: [1, 14],    need: 1,   mobs: 50,  zones: 5, elite: 0.05, stones: 20,  price: 100 },    // E
  { lv: [15, 29],   need: 5,   mobs: 65,  zones: 5, elite: 0.08, stones: 60,  price: 1300 },   // D
  { lv: [30, 49],   need: 20,  mobs: 85,  zones: 6, elite: 0.10, stones: 160, price: 2700 },   // C
  { lv: [50, 79],   need: 40,  mobs: 120, zones: 7, elite: 0.12, stones: 270, price: 4900 },   // B
  { lv: [80, 109],  need: 70,  mobs: 145, zones: 7, elite: 0.15, stones: 460, price: 6700 },   // A
  { lv: [110, 150], need: 100, mobs: 185, zones: 8, elite: 0.18, stones: 570, price: 9800 },   // S
];
// เกตเกินมาตรวัด (S+): แรงค์ 5 ที่พลังเกินเครื่องวัด เปิดเมื่อมีผู้กล้าเลเวล 150 ขึ้นไป · ใช้ตารางของ S แต่แทนค่าตรงนี้
export const GATE_SP = { lv: [151, 300], need: 150, mobs: 230, zones: 8, elite: 0.22 }, GATE_SP_P = 0.4, GATE_SP_REW = 2;
export const GATE_MIS_P = 0.12, GATE_MIS_REW = 1.5;   // วัดแรงค์พลาด: แรงค์จริงสูงกว่าที่วัดได้ 1 ขั้น (รู้ตอนเข้าไปแล้ว) · รอดออกมาได้รางวัล ×1.5
export const GATE_DBL_P = 0.15;     // ดันเจี้ยนซ้อน: ล้มบอสแล้วเจอประตูลับ ข้างในแรงกว่าเกตชั้นนอก 1 แรงค์
export const DBL = { mobs: 0.3, zones: 3, elite: 0.3, boss: 5, gold: 2, rep: 1.5 };      // boss: คูณจากเลือดมอนรวมของดันชั้นใน (มอน 30%) = บอสลับเลือดราว 1.5 เท่าของบอสเกตปกติแรงค์นั้น
export const gateT = g => (g.sp ? { ...GATE_T[5], ...GATE_SP } : GATE_T[g.rank]);
export const gateLabel = g => (g.sp ? "S+" : GATE_RANKS[g.rank]);
export const GATE_GROW = 0.5;       // เลเวลสูงสุดของช่วง: จำนวนมอน (และหิน) เพิ่มสูงสุด 50%
export const GATE_RED_P = 0.10;     // โอกาสเป็นเกตแดง ทุกแรงค์
export const GATE_RED_X = 2;        // เกตแดง: จำนวนมอน เลือดมอน ดาเมจมอน คูณเท่านี้
export const GATE_LIVE = 24;   // (เดิม 40)       // มอนที่มีชีวิตพร้อมกันสูงสุด (ที่เหลือรอเกิดในโซน)
export const GATE_ZONE_R = 12;      // เดินเข้าใกล้ศูนย์กลางโซนกี่ช่องมอนจึงเริ่มเกิด
export const GATE_MOB_X = 3.3, GATE_BOSS_DMG = 1.1;   // บัฟเกตทุกแรงค์ +10% (เดิม 3): มอนถึกและตีแรงขึ้น เลือดบอสขึ้นตาม · ดาเมจพื้นฐานของบอสคูณ 1.1
//        // ตัวคูณเลือดและดาเมจของมอนในเกตเทียบกับมอนเลเวลเดียวกันนอกเกต
export const GATE_HP_K = [1, 1, 1, 0.7, 0.55, 0.45];      // ปรับสมดุล: เลือดมอนเกตแรงค์ B/A/S
export const GATE_BOSS_K = [1, 1, 1, 0.5, 0.5, 0.5];      // เลือดบอสเกต B–S คูณเพิ่มอีกชั้น
export const GATE_BOSS_HP = 0.4;   // (เดิม 0.5)   // เลือดบอส = สัดส่วนของเลือดรวมมอนธรรมดาทั้งเกต
const gfrac = g => { const [a, b] = gateT(g).lv; return Math.max(0, Math.min(1, (gateLvl(g) - a) / (b - a))); };
export const gateLvl = g => { const [a, b] = gateT(g).lv; return g.lv || a + (g.id * 7919) % (b - a + 1); };      // เกตเก่าที่ไม่มีเลเวลติดตัว: คิดจากเลขเกต
export const gateMobs = g => Math.round(gateT(g).mobs * (1 + GATE_GROW * gfrac(g)) * (g.red ? GATE_RED_X : 1));
export const gateNeed = g => gateT(g).need;
// สิ่งที่คนข้างนอกเห็น (ค่าที่วัดได้): เกตแดงดูเป็นเกตธรรมดา · เกตที่วัดพลาดดูต่ำกว่าจริง 1 แรงค์ · sensed = ประสาทสัมผัสจับความผิดปกติได้ (เห็นค่าจริง)
export function gateShow(g, sensed) {
  const mis = g.mis && !sensed, r = mis ? g.rank - 1 : g.rank, T = mis ? GATE_T[r] : gateT(g), lvl = mis ? T.lv[1] - (g.id % 4) : gateLvl(g);
  return { rank: r, label: mis ? GATE_RANKS[r] : gateLabel(g), red: !!g.red && !!sensed, lvl, mobs: mis ? T.mobs : gateMobs(sensed ? g : { ...g, red: 0 }), need: T.need, odd: !!sensed && !!(g.red || g.mis), color: g.em ? "#ff3a8a" : g.red && sensed ? "#ff2a2a" : g.sp ? "#ffffff" : GATE_COLORS[r] };
}
/* ---------- หินมานา (รอบ 2) ---------- */
export const GATE_NODES = 3;        // จำนวนแร่ต่อโซน (หินของเกตแบ่งเท่าๆ กันทุกก้อนแร่)
export const GATE_MINE_T = 6;       // ผู้กล้าขุดแร่หนึ่งก้อนจนหมดใช้กี่วินาที
export const GATE_MINE_SOL = 0.5;   // ทหารขุดเร็วเป็นสัดส่วนของผู้กล้า
export const GATE_MINE_CIT = 1 / 3; // ประชาชนขุดเร็วเป็นสัดส่วนของผู้กล้า
export const GATE_CIT_MAX = 5;      // ส่งประชาชนเข้าเกตได้สูงสุดกี่คน
export const GATE_CIT_HP = 0.3;     // เลือดประชาชนในเกต = สัดส่วนของเลือดสูงสุดผู้กล้า
export const gateStones = g => Math.round(gateT(g).stones * (g.sp ? GATE_SP_REW : 1) * (1 + GATE_GROW * gfrac(g)) * (g.red ? GATE_RED_X : 1));
export const stonePrice = rank => GATE_T[rank].price;
// บัญชีหินของเกต (เก็บในโลก): กันเข้าออกขุดซ้ำ และให้ปาร์ตี้ใช้กองหินเดียวกัน · เกตที่ปิดแล้วยังขุดต่อได้จนบัญชีหมดอายุ
const gmRec = (s, P, id) => { const M = P.gm || (P.gm = {}); for (const k in M) if (M[k].t < s.t - 2 * DAY) delete M[k];
  if (M[id]) return M[id]; const g = P.gates.find(q => q.id === id); return g ? (M[id] = { rank: g.rank, total: gateStones(g), mined: 0, t: s.t }) : null; };
export const gateLeft = (s, g) => { const M = peril(s).gm, r = M && M[g.id]; return r ? r.total - r.mined : gateStones(g); };
const gRew = g => (g.red ? 2 : 1) * (g.mis ? GATE_MIS_REW : 1) * (g.sp ? GATE_SP_REW : 1);      // รางวัลคูณ: แดง · วัดพลาด · เกินมาตรวัด
export const gateGold = g => Math.round(100 * dpow(g.rank + 1, 1.5) / 10 * gRew(g)) * 10, gateEss = g => Math.round((3 + g.rank * 2) * gRew(g));
export const gateRep = g => Math.round((30 + g.rank * 40) * gRew(g)), gateGems = g => Math.round(Math.max(0, g.rank - 1) * gRew(g)) + (g.em ? EM.gems : 0);
export const gateName = g => { const v = gateShow(g, false); return `เกต${g.em ? "ฉุกเฉิน" : ""}ระดับ ${v.label}`; };      // ชื่อที่ทุกคนเห็น (ค่าที่วัดได้ ไม่บอกว่าแดงหรือวัดพลาด)
export const gateTrue = g => `เกต${g.em ? "ฉุกเฉิน" : g.red ? "แดง" : ""}ระดับ ${gateLabel(g)}`;
/* ---------- เกตฉุกเฉิน: เซิร์ฟเวอร์เปิดวันละ 2 ครั้ง (สุ่มเวลา 18:00–23:00 น. เวลาไทย) อยู่ 30 นาทีจริง ----------
   ปิดไม่ทัน = ฝูงมอน 20 ตัวบุกเมืองที่ใกล้ที่สุด · เคลียร์ได้: ทองเข้าคลังตามสัดส่วนดาเมจ คนดาเมจสูงสุดได้อุปกรณ์แรงค์ A */
export const EM = { live: 1800, boss: 1.5, raid: 20, gold: [800, 2000], gems: 3, from: 18 * 60, to: 23 * 60 - 30, win: 10 };
const TH_OFF = 7 * 3600e3, h32 = (a, b) => { let x = (a * 374761393 + b * 668265263) | 0; x = Math.imul(x ^ (x >>> 13), 1274126177); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
export function emSlots(d) {                     // d = เลขวันตามเวลาไทย · คืนเวลาเปิด 2 รอบ (นาทีนับจากเที่ยงคืน) ห่างกันอย่างน้อย 60 นาที
  const span = EM.to - EM.from, a = Math.floor(h32(d, 1) * (span - 60)), b = a + 60 + Math.floor(h32(d, 2) * (span - 60 - a));
  return [EM.from + a, EM.from + b];
}
export function emDue(now) {                     // รอบที่ถึงเวลาเปิดตอนนี้ (เลขรอบ) หรือ -1 · เลยเวลาเปิดไปเกิน 10 นาทีไม่เปิดย้อนหลัง
  const T = now + TH_OFF, d = Math.floor(T / 864e5), m = Math.floor((T % 864e5) / 6e4), S = emSlots(d);
  for (let i = 0; i < 2; i++) if (m >= S[i] && m < S[i] + EM.win) return d * 2 + i;
  return -1;
}
export function emNext(now) {                    // เวลาเปิดรอบถัดไป (ms) ไว้โชว์
  const T = now + TH_OFF, d = Math.floor(T / 864e5);
  for (let k = 0; k < 3; k++) for (const m of emSlots(d + k)) { const at = (d + k) * 864e5 + m * 6e4 - TH_OFF; if (at > now) return at; }
  return 0;
}
export function emOpen(s, k, api) {
  const P = peril(s); if (!(k > (P.emK || 0))) return { ok: false, error: "เปิดรอบนี้ไปแล้ว" };
  const PL = awake(s).filter(q => q.player && q.online), n = s.world.n, A = awake(s); if (!PL.length) return { ok: false, error: "ไม่มีผู้เล่นออนไลน์" };   // เปิดใกล้คนที่ออนไลน์อยู่เท่านั้น (ไม่ให้มอน 20 ตัวไปบุกเมืองคนที่ไม่อยู่)
  const nat = PL[Math.floor(api.rand(s) * PL.length)];
  for (let tries = 0; tries < 200; tries++) {        // หาที่ว่างไกลขึ้นเรื่อยๆ (เกตธรรมดาเปิดได้ไกลถึง 54 ช่อง)
    const an = api.rand(s) * 6.283, d = terr(nat) + 10 + api.rand(s) * (25 + tries * 0.3), x = Math.floor(nat.cx + dcos(an) * d), y = Math.floor(nat.cy + dsin(an) * d);
    if (!(x > 4 && y > 4 && x < n - 4 && y < n - 4) || s.bgrid[y * n + x] >= 0 || !gateSpot(s, x, y, nat)) continue;
    if (A.some(q => hyp(q.cx - x, q.cy - y) < terr(q) + 6) || P.gates.some(g => hyp(g.x - x, g.y - y) < 10)) continue;
    const rank = api.rand(s) < 0.65 ? 4 : 5, [la, lb] = GATE_T[rank].lv;
    const g = { id: P.nextId++, x, y, rank, em: 1, until: s.t + EM.live, lv: la + Math.floor(api.rand(s) * (lb - la + 1)) };
    P.gates.push(g); P.emK = k;
    for (const o of s.nations) if (o.player) api.news(s, o, "boss", `${gateName(g)} เปิดใกล้${nat.name}! ต้องปิดภายใน 30 นาที ไม่อย่างนั้นมอน ${EM.raid} ตัวจะบุกเมืองที่ใกล้ที่สุด · บอสเลือด ×${EM.boss} · ทอง ${EM.gold[0]}–${EM.gold[1]} ตามดาเมจ อัญมณี ${EM.gems} คนดาเมจสูงสุดได้อุปกรณ์แรงค์ A`, x, y, "เกตฉุกเฉิน", "bad");
    return { ok: true, id: g.id };
  }
  return { ok: false, error: "หาที่เปิดเกตไม่ได้" };      // ไม่นับรอบนี้: เซิร์ฟเวอร์ลองใหม่ทุก 30 วินาทีจนหมดช่วง 10 นาที
}
// รางวัลเกตฉุกเฉิน: by = ดาเมจต่อประเทศ (ปาร์ตี้) · คนเดียวได้เต็ม
export function emReward(s, g, by, fallback, api) {
  let who = Object.keys(by || {}).map(Number).filter(m => by[m] > 0 && s.nations[m]);
  if (!who.length) { who = [fallback]; by = { [fallback]: 1 }; }
  who.sort((a, b) => by[b] - by[a]); const top = by[who[0]];
  who.forEach((m, i) => {
    const o = s.nations[m], gold = Math.round(EM.gold[0] + (EM.gold[1] - EM.gold[0]) * by[m] / top); o.gold += gold; let got = "";
    if (i === 0) { let k = 0; const rnd = () => hash(g.id * 977 + m, s.t + 13, ++k), it = makeGear(rnd, s.nextId++, [0, 1, 2, 3, 4, 12][Math.floor(rnd() * 6)], 4, gateLvl(g), 4); if (!o.inbox) o.inbox = []; o.inbox.push(it); got = ` · ดาเมจสูงสุด! ได้ ${it.name} (แรงค์ A) เข้ากล่องของ`; }
    if (o.player) api.news(s, o, "boss", `ปิด${gateName(g)} สำเร็จ! คลังได้ทอง ${gold.toLocaleString()} · อัญมณี +${EM.gems}${got}`, g.x, g.y, "เกตฉุกเฉินปิดแล้ว", "good");
  });
}
export function peril(s) {
  const R = s.realm; if (!R.peril) R.peril = { gates: [], nextGate: s.t + 0.25 * DAY, nextId: 1, curse: 0 };
  return R.peril;
}
const awake = s => s.nations.filter(q => !q.dormant && q.pop > 0);
const built = (s, nat, type) => s.buildings.reduce((a, b) => a + (b.nation === nat.id && b.type === type), 0);
// กระท่อมหมอขั้น 2 ขึ้นไป (รวมโรงพยาบาลเดิม) ลดคนตายจากโรคระบาด
const clinics = (s, nat) => s.buildings.reduce((a, b) => a + (b.nation === nat.id && b.type === "healer" && (b.lv || 1) >= 2), 0);
export const pillars = s => s.buildings.filter(b => b.type === "pillar");
// ช่องนี้ต้องสาปไหม: ใกล้ขอบแผนที่กว่าความลึกปัจจุบัน และไม่มีเสาชำระในรัศมี
export function cursed(s, x, y, ps) {
  const P = s.realm && s.realm.peril; if (!P || P.curse <= 0) return false;
  const n = s.world.n; if (Math.min(x, y, n - 1 - x, n - 1 - y) >= P.curse) return false;
  for (const b of ps || pillars(s)) if (hyp(b.x - x, b.y - y) <= PILLAR_R) return false;
  return true;
}

// เกตต้องเกิดบนที่โล่งที่เดินถึงได้จริง: รอบจุด 2 ช่องเดินได้หมด และเป็นแผ่นดินผืนเดียวกับเมืองหลวง (ไม่ใช่แอ่งที่ภูเขาล้อม)
const LANDS = new WeakMap();
function lands(w) {
  let c = LANDS.get(w); if (c) return c;
  const n = w.n, t = w.tile; c = new Int32Array(n * n); let id = 0; const q = new Int32Array(n * n);
  for (let s0 = 0; s0 < n * n; s0++) { if (c[s0] || !passable(t[s0])) continue; id++; let h = 0, e = 0; q[e++] = s0; c[s0] = id;
    while (h < e) { const i = q[h++], x = i % n; if (x > 0 && !c[i - 1] && passable(t[i - 1])) { c[i - 1] = id; q[e++] = i - 1; } if (x < n - 1 && !c[i + 1] && passable(t[i + 1])) { c[i + 1] = id; q[e++] = i + 1; } if (i >= n && !c[i - n] && passable(t[i - n])) { c[i - n] = id; q[e++] = i - n; } if (i < n * n - n && !c[i + n] && passable(t[i + n])) { c[i + n] = id; q[e++] = i + n; } } }
  LANDS.set(w, c); return c;
}
export function gateSpot(s, x, y, nat) {
  const w = s.world, n = w.n; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (!passable(w.tile[(y + dy) * n + x + dx])) return false;
  const c = lands(w), home = nat ? c[nat.cy * n + nat.cx] || c[(nat.cy + 1) * n + nat.cx] : 0; return !home || c[y * n + x] === home;
}
/* ---------- ทุกชั่วโมง: เกตเปิดใหม่ · เกตหมดเวลาแตกเป็นฝูงบุก ---------- */
export function stepPeril(s, api) {
  const P = peril(s), A = awake(s), n = s.world.n, PL = A.filter(q => q.player); if (!A.length) return;       // เกตเปิดเฉพาะใกล้ประเทศที่มีผู้เล่น
  const blood = is(s, "blood");
  if (is(s, "orc") && s.t % DAY === DAY / 2) for (const q of PL) if (!s.beasts.some(b => b.target === q.id && !b.gone)) {   // ออร์กบุกทั้งทวีป: ทัพออร์กบุกทุกเมืองผู้เล่นวันละครั้ง
    const lv = Math.max(4, Math.min(40, Math.round((q.plv || 8) * 0.8)));
    api.spawnBeasts(s, api, q, "orc", 4, lv); if (api.rand(s) < 0.6) api.spawnBeasts(s, api, q, "highorc", 1 + Math.floor(api.rand(s) * 2), lv + 2);
    api.news(s, q, "raid", `ทัพออร์กบุก${q.name}! (กิจกรรมออร์กบุกทั้งทวีป)`, q.cx, q.cy, "ออร์กบุก", "bad");
  }
  if (!P.gfix2) { P.gfix2 = 1; P.gates = P.gates.filter(g => g.x > 2 && g.y > 2 && g.x < n - 3 && g.y < n - 3 && gateSpot(s, g.x, g.y, null) && A.some(q => lands(s.world)[q.cy * n + q.cx] === lands(s.world)[g.y * n + g.x])); }      // เกตเก่าที่เกิดในภูเขา เข้าไม่ถึง: ลบทิ้ง
  if (!P.gq) { P.gq = 1; if (P.nextGate > s.t + 0.6 * DAY) P.nextGate = s.t + 0.25 * DAY; }      // โลกที่สร้างไว้ก่อนปรับ: ไม่ต้องรอ 2 วัน
  if (s.t >= P.nextGate) {
    P.nextGate = s.t + (0.35 + api.rand(s) * 0.25) * DAY * (blood ? 0.55 : 1);      // เกตเปิดทุก 0.35–0.6 วัน (เดิม 0.6–1 วัน) · เกตแรกของโลกเปิดหลัง 6 ชั่วโมงในเกม (เดิม 2 วัน)
    if (PL.length && P.gates.length < 4 + PL.length * 2 + (blood ? 3 : 0)) {
      const nat = PL[Math.floor(api.rand(s) * PL.length)], th = Math.max(1, Math.floor((s.t - s.realm.t0) / (CFG.DAYS_PER_SEASON * 4 * DAY)) + 1);
      for (let tries = 0; tries < 60; tries++) {
        const an = api.rand(s) * 6.283, d = terr(nat) + 14 + api.rand(s) * 40, x = Math.floor(nat.cx + dcos(an) * d), y = Math.floor(nat.cy + dsin(an) * d);
        if (!(x > 4 && y > 4 && x < n - 4 && y < n - 4) || s.bgrid[y * n + x] >= 0 || !gateSpot(s, x, y, nat)) continue;
        if (A.some(q => hyp(q.cx - x, q.cy - y) < terr(q) + 8) || P.gates.some(g => hyp(g.x - x, g.y - y) < 12)) continue;
        const r0 = api.rand(s), rank = Math.min(5, Math.floor(dpow(r0, blood ? 1.05 : 1.5) * (4.5 + th * 0.8 + (blood ? 1.5 : 0))));
        const g = { id: P.nextId++, x, y, rank, until: s.t + GATE_DAYS * DAY }; if ((r0 * 997) % 1 < GATE_RED_P) g.red = 1;
        { const top = s.people.reduce((m, q) => (q.alive && q.cls && s.nations[q.nation] && s.nations[q.nation].player && q.lvl > m ? q.lvl : m), 0);      // ผู้กล้าเลเวลสูงสุดของผู้เล่น
          if (rank === 5 && top >= GATE_SP.need && (r0 * 4241) % 1 < GATE_SP_P) g.sp = 1;
          if (rank >= 1 && !g.sp && (r0 * 6151) % 1 < GATE_MIS_P) g.mis = 1;
          if (rank <= 4 && (r0 * 3511) % 1 < GATE_DBL_P) g.dbl = 1; }
        { const [la, lb] = gateT(g).lv; g.lv = la + Math.floor(((r0 * 7877) % 1) * (lb - la + 1)); }      // เกตแดง ~13%: โหดกว่าแรงค์ ออกกลางทางไม่ได้ รางวัลสองเท่า (ไม่สุ่มเพิ่ม ใช้เศษของ r0)
        P.gates.push(g);
        for (const o of s.nations) if (o.player) api.news(s, o, "boss", `${gateName(g)} เปิดใกล้${nat.name} เข้าร่างผู้กล้าไปเคลียร์ภายใน ${GATE_DAYS} วัน ไม่อย่างนั้นเกตจะแตก`, x, y, "เกตเปิด", "bad");
        break;
      }
    }
  }
  for (let i = P.gates.length - 1; i >= 0; i--) {
    const g = P.gates[i]; if (s.t < g.until) continue;
    P.gates.splice(i, 1);
    let near = null, bd = 1e9; for (const q of A) { const d = hyp(q.cx - g.x, q.cy - g.y); if (d < bd) { bd = d; near = q; } }
    if (g.em && near) {                            // เกตฉุกเฉินแตก: ฝูงใหญ่ 20 ตัวบุกเมืองที่ใกล้ที่สุด (ไม่สนว่าเมืองโดนบุกอยู่)
      const blv = Math.round((2 + g.rank * 4) * 2.5); api.spawnBeasts(s, api, near, "highorc", Math.round(EM.raid * 0.4), blv); api.spawnBeasts(s, api, near, "orc", EM.raid - Math.round(EM.raid * 0.4), blv);
      for (const o of s.nations) if (o.player) api.news(s, o, "raid", `${gateTrue(g)} แตกแล้ว! มอน ${EM.raid} ตัว (เลเวล ${blv}) กำลังบุก${near.name}`, g.x, g.y, "เกตฉุกเฉินแตก", "bad");
      continue;
    }
    if (!near || s.beasts.filter(b => b.target === near.id && !b.gone).length >= 8) continue;      // เมืองที่โดนบุกหนักอยู่แล้วไม่ซ้ำเติม
    const kind = ["goblin", "ant", "orc", "golem", "highorc", "highorc"][g.rank];
    const gmN = gateMobs(g), cnt = Math.max(1, Math.ceil((5 + g.rank * 3) * (g.red ? 1.5 : 1) * Math.max(0, gmN - (g.kd ? g.kd.length : 0)) / gmN));      // ฝูงที่ออกมา: ตามสัดส่วนมอนที่ยังเหลือในเกต (เหลือน้อยก็ออกน้อย อย่างน้อย 1 ตัว)
    const blv = Math.round((2 + (g.rank + (g.red ? 1 : 0)) * 4) * 2.5); api.spawnBeasts(s, api, near, kind, cnt, blv);      // ฝูงที่บุกเมือง: แรงกว่าเดิม 2.5 เท่า แต่ไม่ใช้เลเวลในเกต (เมืองจะรับไม่ไหว)
    for (const o of s.nations) if (o.player) api.news(s, o, "raid", `${gateTrue(g)} แตกแล้ว ฝูง${MONSTERS[kind].name} ${cnt} ตัว (เลเวล ${blv}) กำลังบุก${near.name}`, g.x, g.y, "เกตแตก", "bad");
  }
}

/* ---------- ทุกวัน: คำสาปลาม · ภัยธรรมชาติ · โรคระบาดแพร่และการกักโรค ---------- */
export const DISASTERS = { quake: "แผ่นดินไหว", flood: "น้ำท่วม", locust: "ฝูงตั๊กแตน", blizzard: "พายุหิมะ" };
export function dailyPeril(s, api) {
  const P = peril(s), day = Math.floor((s.t - s.realm.t0) / DAY), ps = pillars(s);
  if (day >= CURSE_START) P.curse = Math.max(0, Math.min(CURSE_MAX, P.curse + 0.6 - 0.1 * ps.length));
  for (const nat of awake(s)) {
    // คำสาป: สิ่งก่อสร้างที่อยู่ในแผ่นดินต้องสาปทำให้ราษฎรทุกข์และอาหารเน่า
    if (P.curse > 0) {
      let c = 0; for (const b of s.buildings) if (b.nation === nat.id && b.type !== "gone" && cursed(s, b.x, b.y, ps)) c++;
      nat.cursedB = c;
      if (c) { nat.happy = Math.max(0, nat.happy - Math.min(8, c)); nat.food = Math.max(0, nat.food - 3 * c);
        if (day % 5 === 0) api.news(s, nat, "plague", `แผ่นดินต้องสาปกลืนสิ่งก่อสร้างของเรา ${c} แห่ง ราษฎรทุกข์และอาหารเน่า สร้างเสาชำระเพื่อกันคำสาป`, nat.cx, nat.cy, "แผ่นดินต้องสาป", "bad"); }
    }
    // ภัยธรรมชาติ
    const young = nat.bornAt !== undefined && s.t - nat.bornAt < 8 * DAY;
    if (!young && nat.pop >= 8 && day > 6 && !(nat.player && !nat.online) && api.rand(s) < 0.025) {
      const key = Object.keys(DISASTERS)[Math.floor(api.rand(s) * 4)], mine = s.buildings.filter(b => b.nation === nat.id && b.type !== "gone" && b.type !== "site" && b.type !== "capital");
      let text = "";
      if (key === "quake") { let k = 0; for (let i = 0; i < 4 && mine.length; i++) { const b = mine[Math.floor(api.rand(s) * mine.length)]; if (b.hp === undefined) { b.hp = Math.round(api.maxHp(nat, b) * 0.4); k++; } } text = `สิ่งก่อสร้าง ${k} แห่งเสียหายหนัก ช่างจะค่อย ๆ ซ่อม`; }
      else if (key === "flood") { const lost = Math.round(nat.food * 0.25); nat.food -= lost; const f = mine.filter(b => b.type === "farm"); if (f.length) f[Math.floor(api.rand(s) * f.length)].hp = Math.round(api.maxHp(nat, f[0]) * 0.3); text = `น้ำพัดอาหารไป ${lost} และไร่เสียหาย`; }
      else if (key === "locust") { const lost = Math.round(nat.food * 0.35); nat.food -= lost; text = `พืชผลถูกกินเรียบ เสียอาหาร ${lost}`; }
      else { const lost = Math.round(nat.wood * 0.3); nat.wood -= lost; nat.happy = Math.max(0, nat.happy - 5); text = `ต้องเผาไม้ไล่หนาว เสียไม้ ${lost} ราษฎรหนาวสั่น`; }
      nat.disasters = (nat.disasters || 0) + 1;
      api.news(s, nat, "storm", text, nat.cx, nat.cy, DISASTERS[key], "bad");
    }
    // โรคระบาด: โรงพยาบาลและการกักโรคลดคนตาย · ไม่กักโรคมีโอกาสแพร่ไปประเทศใกล้เคียง
    const hosp = Math.min(2, clinics(s, nat));
    nat.plagueK = (nat.quar ? 0.5 : 1) * [1, 0.5, 0.3][hosp];
    if (nat.quar) { nat.gold = Math.max(0, nat.gold - Math.ceil(nat.pop * 0.3)); nat.happy = Math.max(0, nat.happy - 2); if (!(nat.plague > s.t)) nat.quar = 0; }
    if (nat.plague > s.t && !nat.quar) for (const o of awake(s)) {
      if (o === nat || o.plague > s.t || o.quar || (o.immune || 0) > s.t || hyp(o.cx - nat.cx, o.cy - nat.cy) > 160) continue;
      if (api.rand(s) < 0.12 * (clinics(s, o) ? 0.5 : 1)) { o.plague = s.t + 4 * DAY; api.news(s, o, "plague", `โรคระบาดแพร่มาจาก${nat.name} สั่งกักโรคได้ที่แท็บกองทัพ ภัยของโลก`, o.cx, o.cy, "โรคระบาดแพร่มาถึง", "bad"); }
    }
    if (nat.plague > s.t) nat.immune = nat.plague + 10 * DAY;
  }
}

export function perilCommand(s, nat, cmd, api) {
  const fail = error => ({ ok: false, error }), P = peril(s);
  if (cmd.type === "gateKill") {                    // มอนในเกตที่ล้มแล้ว: จำไว้ในโลก กลับเข้ามาไม่เกิดซ้ำ และตอนเกตแตกฝูงที่ออกมาเหลือตามจริง
    const g = P.gates.find(q => q.id === cmd.id); if (!g) return fail("เกตนี้หายไปแล้ว");
    const K = g.kd || (g.kd = []), top = gateMobs(g) + 40;
    for (const c of Array.isArray(cmd.ck) ? cmd.ck.slice(0, 400) : []) { const k = Math.floor(Number(c)); if (k >= 0 && k < top && !K.includes(k) && K.length < top) K.push(k); }
    return { ok: true, n: K.length };
  }
  if (cmd.type === "gateMine") {                    // ขุดหินมานา: ให้ตามที่เหลือในบัญชีของเกต
    const r = gmRec(s, P, cmd.id); if (!r) return fail("เกตนี้หายไปแล้ว");
    const n = Math.max(0, Math.min(r.total - r.mined, Math.floor(Number(cmd.n) || 0))); r.mined += n; r.t = s.t;
    return { ok: true, n, rank: r.rank, left: r.total - r.mined };
  }
  if (cmd.type === "minerLoss") {                   // ประชาชนที่ส่งเข้าเกตถูกมอนฆ่า: ตายจริง
    const q = s.people.find(x => x.id === cmd.pid); if (!q || !q.alive || q.nation !== nat.id || q.controlled) return fail("ไม่พบคนนี้");
    api.kill(s, q, "ถูกสัตว์ประหลาดในเกตฆ่าขณะขุดหินมานา"); return { ok: true };
  }
  if (cmd.type === "gateClear") {
    const i = P.gates.findIndex(g => g.id === cmd.id); if (i < 0) return fail("เกตนี้ปิดไปแล้ว"); gmRec(s, P, cmd.id);
    const g = P.gates[i], gold = gateGold(g), ess = gateEss(g); P.gates.splice(i, 1);
    if (g.em && !cmd.party) emReward(s, g, null, nat.id, api);
    nat.gold += gold; nat.ess = (nat.ess || 0) + ess; nat.renown = (nat.renown || 0) + (g.rank + 1) * (g.red ? 2 : 1); nat.gatesWon = (nat.gatesWon || 0) + 1;
    weekAdd(s, nat, "gate", g.rank + 1, api.news);   // จันทร์เลือด: แต้มเกตตามแรงค์
    for (const o of s.nations) if (o.player) api.news(s, o, "boss", `${nat.name}เคลียร์${gateTrue(g)} สำเร็จ${g.mis ? " (พลังจริงสูงกว่าที่วัดได้)" : ""}`, g.x, g.y, "เกตปิดแล้ว", o === nat ? "good" : "");
    return { ok: true, rank: g.rank, red: g.red, mis: g.mis, sp: g.sp, gold, ess };
  }
  if (cmd.type === "towerTop") {
    const f = Math.max(0, Math.min(TOWER_TOP, Math.floor(cmd.floor || 0))); if (f <= (nat.tower || 0)) return { ok: true, floor: nat.tower || 0 };
    const tens = Math.floor(f / 10) - Math.floor((nat.tower || 0) / 10); nat.tower = f;
    if (tens > 0) { nat.renown = (nat.renown || 0) + 2 * tens; for (const o of s.nations) if (o.player) api.news(s, o, "boss", `${nat.name}พิชิตหอคอยนิรันดร์ถึงชั้น ${f}`, nat.cx, nat.cy, "หอคอยนิรันดร์", o === nat ? "good" : ""); }
    return { ok: true, floor: f };
  }
  if (cmd.type === "quarantine") {
    if (!nat.quar && !(nat.plague > s.t)) return fail("ตอนนี้ไม่มีโรคระบาดในเมือง");
    nat.quar = nat.quar ? 0 : 1; return { ok: true, on: !!nat.quar };
  }
  return null;
}
