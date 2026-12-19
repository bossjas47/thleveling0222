// ตำราเผ่า (รอบ 3): ท่าใหม่ อัลติ ทางคืนมานาตามเผ่า ติดตัวประจำเผ่า ความคลั่งของร่างอสูร และบอสต้านท่าที่ใช้ซ้ำ
// ข้อมูลท่าอยู่ใน config.js (PATHS[n].skills 8 ท่า · ults 2 ทาง · book = ข้อความเผ่า) · ไฟล์นี้มีแต่ผลของท่า
// action.js ส่งชุดเครื่องมือ K มาให้ (hit sweep addAlly recruit fieldUnit freeze say nearest moveBy walkable power maxHp isBoss sumLeft formOpen echo)
// เผ่าใหม่: ใส่ข้อมูลใน config.js แล้วเพิ่มท่าใน CAST (ตามชนิด type) และกติกาเผ่าใน RACE (ตาม id ของเผ่า) ไม่ต้องแตะ action.js
import { PATHS, MONSTERS } from "./config.js";
import { clock, isNight } from "./sim.js";
import { manaMax, manaRegen, calmRegen, mpBase, ULT } from "./skills.js";
import { T } from "./world.js";
import { NAT_PH } from "./hunter.js";

export const FURY_MAX = 100, FURY_HIT = 4, FURY_HURT = 6, FURY_DECAY = 8, FURY_CALM = 3;   // ความคลั่ง: ตี +4 โดนตี +6 · เลิกสู้ 3 วิลดวิละ 8
export const RESIST_T = 10, RESIST_K = 0.8;                                                // บอสต้านท่าเดิมที่ใช้ซ้ำใน 10 วิ: แรงเหลือ 80%
// อสูรเพลิง: เกจความร้อน 0–100 · ร่ายท่าไฟ +8/+12/+16/+20 ตามขั้น (สูบลมเตา +30) · เกิน 70 สกิลแรงขึ้น 25% (อัลติไม่เพิ่ม) · ถึง 100 หลอมละลาย 5 วิ ไม่ใช้มานา เสียเลือด 2%/วิ แล้วเย็นเหลือ 0 · ไม่ร่าย 4 วิลดวิละ 8
export const HEAT_MAX = 100, HEAT_HOT = 70, HEAT_K = 1.25, MELT_T = 3, MELT_HP = 0.02, HEAT_IDLE = 4, HEAT_DECAY = 8, LAVA_HEAT = 80;
export const HEAT_GAIN = { S: 8, M: 12, L: 16, U: 20, bellows: 30, vent: 0 };
export const BURN_MP = 0.03, FIRE_DR = 0.15, BELLOWS_MP = 0.15, BRAND_T = 8, BRAND_K = 1.5, LAVA_T = 15, LAVA_DR = 0.2;   // คืนมานาเมื่อศัตรูติดไฟตาย · ยืนบนไฟลดดาเมจ · สูบลม · ตีตรา · ร่างลาวา
const HAMMER_K = 2.6, HAMMER_Z = 0.35, WALL_K = 0.5, WALL_BURN = 0.2, VENT_0 = 0.5, VENT_K = 0.03, BRAND_HIT = 1, BRAND_BOOM = 2, BRAND_R = 3, LAVA_BOOM = 2, LAVA_DPS = 0.4, LAVA_BURN = 0.25;   // ตัวคูณพลังสกิลของท่าใหม่
// อสูรเพลิง (รีเวิร์กสายจอมเวทไฟ): หอกเพลิง ห่าหอกเพลิง คุกเพลิง ฝนเพลิง มังกรเพลิงสวรรค์ · ค่าที่ปรับบ่อยรวมไว้ตรงนี้
export const FIRE = {
  spear: { range: 12, speed: 30, k: 2.4 },
  volley: { n: 6, range: 12, k: 0.8, form: 0.45, gap: 0.08, slot: [[0.6, -1.7], [1.0, -1.05], [1.25, -0.35], [1.25, 0.35], [1.0, 1.05], [0.6, 1.7]], order: [4, 2, 0, 1, 3, 5] },
  prison: { range: 10, r: 3, t: 4, hit: 1, dps: 0.6 },
  rain: { range: 14, r: 5, t: 5, k: 0.9, land: 3, landT: 6, landK: 0.25 },
  dragon: { len: 25, w: 2, k: 2.5, pull: 36, tick: 0.05, dur: 0.8, boom: 5, boomK: 3.5, land: 3, landT: 5, landK: 0.4 },   // ลำแสงยาว 25 กว้าง 4 (ครึ่งกว้าง w) ลาก 36 ช่อง/วิ นาน 0.8 วิ แล้วระเบิดรัศมี 5
};
// เผ่ามังกร (รอบ 4 · ราชามังกร) · ค่าที่ปรับบ่อยรวมไว้ตรงนี้
export const DRAGON = {
  claw: { range: 5, dash: 3, r: 2.6, arc: 0.85, k: 0.9, n: 3, gap: 0.12 },               // กรงเล็บราชามังกร: พุ่งเข้าหาไม่เกิน 3 ช่อง ตะปบ 3 รอย
  breath: { len: 10, arc: 0.55, k: 2.2, arm: 5 },                                        // ลมหายใจทำลายล้าง: กรวยยาว 10 · เกราะหลอม 5 วิ (+15% จาก RACE.dragon.hit)
  fear: { r: 6, t: 1.5, boss: 3, beam: { at: 0.5, len: 30, w: 1.9, k: 1.8, go: 0.22 } },   // ลำไฟจากปากหลังร่าย 0.5 วิ ยาว 30 ช่อง (1 ช่อง = 1 เมตร)                                                       // ความหวาดกลัวแห่งมังกร: ขยับไม่ได้ 1.5 วิ · บอสช้าลง 3 วิ
  roar: { r: 35, t: 3, boss: 1.5, pvp: 1.5, beam: { at: 0.35, spin: 2.5, len: 35, w: 2.3, k: 2.4, n: 50 } },                           // กรงเล็บวิญญาณมังกร: ตะปบลงจากฟ้าหลังง้าง 0.45 วิ
  ult: { len: 15, w: 2.6, k: 1.6, n: 3, rise: 0.7, sweep: 1.2, arc: 0.5, land: 2.4, landT: 5, landK: 0.35 },   // มังกรผู้ทำลายสวรรค์: ปรากฏ 0.7 วิ แล้วพ่นกวาดแนวยาว 15 ช่อง 3 รอบ
};
// ชาวเงา (รอบ 4 ชุดหลัง · ราชันแห่งเงา): ท่าตีเองทั้งชุด แรงตามค่าพลัง (กายภาพ) · ค่าที่ปรับบ่อยรวมไว้ตรงนี้
// ชาวแมลง (รอบ 2 · ราชินีแห่งฝูง): เชื้อมี 3 ขั้น (1 เสียเลือด · 2 เกราะผุ +25% · 3 ร่างแตกเป็นแมลง) · พิษสะสม 0–5 ชั้นเพิ่มดาเมจเชื้อ
export const PLG = {
  inf: 8, dot: 0.12, vn: 0.2, vnMax: 5, s2: 1.25,
  spike: { n: 5, fan: 0.45, len: 7, w: 0.55, k: 1.6 },
  swarm: { r: 7, jump: 6, n: 4, bite: 1.5, tick: 0.25, k: 0.38 },
  evo: { r: 8, k: 0.8, burst: 2.6, br: 2.4 },
  coc: { t: 5, dr: 0.4, heal: 0.15, r: 3, k: 1.6 },
  queen: { r: 12, t: 6, tick: 0.5, k: 0.3, fear: 0.7, sting: 6 },
  pas: { bug: 0.02, max: 0.2, fear: 0.1 },
};
export const SHADOW = {
  auth: { len: 10, arc: 0.6, n: 3, at: 1.5, lat: 1.2, out: 0.1, slide: 0.15, hold: 1.4, boss: 0.8, bossPull: 3, hits: 8, t0: 0.3, gap0: 0.16, gap1: 0.08, k: 2.8, fin: 1.2 },   // อำนาจผู้ปกครอง: โซ่พุ่ง 0.1 กระชาก 0.15 · รัวดาบ 7 ครั้ง (รวม 2.8) เร่งขึ้นเรื่อยๆ + ฟันปิดท้าย 1.2 (รวม 4 เท่า)
  stab: { r: 8, k: 2.5 },                                                                // ก้าวเงาสังหาร: แทงหลังคริแน่นอน · ฆ่าได้พักเสร็จทันที
  dag: { n: 7, fan: 0.6, len: 8, w: 0.7, k: 1.2, back: 0.45, mark: 6, markK: 1.15 },   // พายุกริชเงา: ไป-กลับ · ตราเงารับดาเมจเพิ่ม
  seal: { t: 10, atk: 1.2, spd: 1.4, every: 4, len: 6, w: 1, k: 1.5 },                 // ปลดผนึกราชัน
  exec: { r: 18, n: 8, k: 4, boss: 6, dark: 0.5, gap: 0.14, cross: 4, crossK: 2 },     // ประหารราตรี
  pas: 0.04,                                                                             // ราชันแห่งเงา: ต่อขุนพล 1 ตนในสนาม
  guard: { r: 4, nr: 6, t: 4, k: 1.2, wall: 0.3, wr: 6 },                              // ท่าประจำตัวขุนพลผู้พิทักษ์
};
const GEN_PAS = SHADOW.pas;
// เผ่าปีศาจ "จักรพรรดิปีศาจสายฟ้าขาว" · ไฟขาว = เผาต่อเนื่อง ตายขณะติดไฟขาวคืนมานา
export const DMN = {
  dash: { len: 7, w: 1, k: 1.5, trail: 2, tick: 0.25, tk: 0.18 },                  // อสนีพุ่งทะลวง: ทางไฟขาวเผาทุก 0.25 วิ
  breath: { len: 7, arc: 0.5, k: 1.4, n: 3, cr: 5, ck: 0.9 },                       // ลมหายใจอสนี: กรวย แล้วกระโดดต่อ 3 ตัว
  burn: { t: 4, k: 0.15, tick: 0.5 },                                              // ไฟขาว: ต่อวินาที = แรงท่า × k
  gate: { r: 4, k: 1.1, n: 3, life: 15, at: 8 },                                   // ประตูนรก
  blood: { t: 8, r: 8, base: 0.1, per: 0.06, max: 0.5, heal: 0.04, heal0: 0.06 },  // ผลึกโลหิต: ต่อวิญญาณ +6% (สูงสุด +50%) ฟื้นเลือด 4%
  emp: { t: 5, r: 12, tick: 0.4, n: 3, k: 0.8, slam: 6, sr: 4.5 },                // ร่างจักรพรรดิอสนี
  pas: { chain: 0.3, sol: 0.03, max: 0.15, mana: 0.02 },                           // สายเลือดปีศาจ
};
export const DMN_SOL = "ทหารปีศาจ";
export const BUG_TINT = "#9be04a"; const BUG = BUG_TINT;                                                                     // สีแมลงฝ่ายเรา (ปรสิต ไข่รัง ราชินี)
const idOf = a => (a.hero && PATHS[a.hero.nation] ? PATHS[a.hero.nation].id : "");
const dist = (o, q) => Math.hypot(o.x - q.x, o.y - q.y);
const live = m => m.hp > 0 && !m.pvp && !m.pyl;
export const mana = (a, k) => { const p = a.hero; if (!p) return; const mx = manaMax(a.bag, p.lvl); a.mp = Math.min(mx, a.mp + mpBase(p.lvl) * k); };   // คืนมานา k ของหลอด
export const furyRace = a => { const P = a.hero && PATHS[a.hero.nation]; return !!(P && P.form && P.form.fury); };
export const furyOn = a => a.form === "beast" && furyRace(a);                              // ร่างอสูรใช้ความคลั่งแทนมานาทั้งชุด
const fury = (a, n) => { a.fury = Math.min(FURY_MAX, (a.fury || 0) + n); };
export const inVeil = (a, o) => a.zones.some(z => z.veil && dist(o, z) < z.r);
const isBug = u => u.kind === "roach" || u.tint === BUG;
const undead = u => u.tint === "undead" && u.hp > 0;
const shade = u => u.src && u.src.sum === "shadow" && u.hp > 0;
const strPow = (a, K, c) => c.base * K.power(a, c.p, 1) / Math.max(1e-9, K.power(a, c.p, (NAT_PH[c.p.nation] || [1])[0]));   // แรงท่าคิดจากค่าพลัง (กายภาพ) แทนสติปัญญา
const foesBy = (a, p, r) => a.monsters.filter(m => m.hp > 0 && !m.pyl && dist(m, p) < r).sort((x, y) => dist(x, p) - dist(y, p));
const bug = (a, K, x, y, life, name) => { const p = a.hero, u = K.addAlly(a, "slime", name || "แมลงกัด", x, y, 40 + p.lvl * 10, 5 + p.lvl * 2 + K.power(a, p) * 0.15, 3.8, life, BUG); return u; };
const infect = (a, m, t) => { if (live(m)) m.inf = Math.max(m.inf || 0, a.now + t); };
function plgInf(a, m, st) { if (!live(m)) return; m.inf = Math.max(m.inf || 0, a.now + PLG.inf); m.infS = Math.max(m.infS || 1, st); }   // ติดเชื้อขั้นอย่างน้อย st
function plgUp(a, K, m, pw) {                                     // เชื้อวิวัฒน์ 1 ขั้น · ถึงขั้น 3: ร่างแตก ดาเมจรอบตัว แพร่ขั้น 1 ให้ตัวข้าง ๆ ฟักแมลง แล้วกลับเป็นขั้น 1
  const S = PLG.evo; m.inf = Math.max(m.inf || 0, a.now + PLG.inf); m.infS = Math.min(3, (m.infS || 1) + 1);
  K.hit(a, m, pw * S.k * m.infS, 0, 0); a.events.push({ type: "pevo", x: m.x, y: m.y - 0.5, size: 1, o: { st: m.infS } });
  if (m.infS < 3 || !(m.hp > 0)) return; m.infS = 1;
  K.hit(a, m, pw * S.burst, 0, 0); for (const o of a.monsters) if (o !== m && live(o) && dist(o, m) < S.br) { K.hit(a, o, pw * S.burst * 0.4, 0, 0); plgInf(a, o, 1); }
  a.events.push({ type: "pburst", x: m.x, y: m.y - 0.4, size: 1 }); if (m.hp > 0 && a.allies.length < 60) bug(a, K, m.x + 0.6, m.y, 20, "แมลงเชื้อ");
}
function plgSwarm(a, K, p, dt) {                                  // ฝูงกัดกิน: กัดทุก 0.25 วิ (พิษสะสมทุก 2 ครั้ง) · ครบเวลาแล้วกระโดดหาตัวติดเชื้อตัวต่อไป
  const S = PLG.swarm, W = a.swm; let m = W.m;
  if (live(m)) { W.x = m.x; W.y = m.y; W.tk -= dt; if (W.tk <= 0) { W.tk += S.tick; W.n = (W.n || 0) + 1; const sv = [a.noTxt, a.proc]; a.noTxt = W.n % 2 === 0; a.proc = true; K.hit(a, m, W.pw * S.k, 0, 0); [a.noTxt, a.proc] = sv; plgInf(a, m, 1); if (W.n % 2 === 0) m.vn = Math.min(PLG.vnMax, (m.vn || 0) + 1); } }
  W.bt -= dt; if (W.bt > 0 && live(m)) return;
  const nx = W.j + 1 < S.n ? a.monsters.filter(o => live(o) && o.inf > a.now && !W.seen.includes(o) && dist(o, W) < S.jump).sort((x, y) => dist(x, W) - dist(y, W))[0] : null;
  if (!nx) { a.events.push({ type: "pswgo", x: W.x, y: W.y - 0.8, size: 1, ang: Math.atan2(p.y - W.y, p.x - W.x), o: { len: dist(W, p) * 16, back: 1 } }); a.swm = null; return; }   // ฝูงกลับมาหาราชินี
  a.events.push({ type: "pswgo", x: W.x, y: W.y - 0.8, size: 1, ang: Math.atan2(nx.y - W.y, nx.x - W.x), o: { len: dist(nx, W) * 16 } });
  W.m = nx; W.j++; W.bt = S.bite; W.tk = 0.12; W.seen.push(nx);
}
function plgQueen(a, K, p, dt) {                                  // ร่างราชินีวิญญาณ: ฝูงโปรยทุก 0.5 วิ · จบด้วยเหล็กไน
  const S = PLG.queen, Q = a.pq; Q.tk -= dt;
  if (Q.tk <= 0) { Q.tk += S.tick; const sv = [a.proc, a.noTxt]; a.proc = true;
    for (const m of a.monsters) if (live(m) && dist(m, p) < S.r) { K.hit(a, m, Q.pw * S.k, 0, 0); plgInf(a, m, 2); m.fearT = Math.max(m.fearT || 0, a.now + 0.6); m.slow = Math.max(m.slow || 0, 0.6); }
    [a.proc, a.noTxt] = sv; }
  if (a.now < Q.t1) return; a.pq = null;
  const fs = a.monsters.filter(m => live(m) && dist(m, p) < S.r); if (!fs.length) return;
  const t = fs.slice().sort((x, y) => y.hp - x.hp)[0]; K.hit(a, t, Q.pw * S.sting, 0, 0); a.events.push({ type: "pqsting", x: t.x, y: t.y, size: 1 });
  for (const m of fs) if (live(m)) plgUp(a, K, m, Q.pw);
}
export function dmnFire(a, m, pw) { if (!live(m)) return; const S = DMN.burn, d = m.wfT > a.now ? m.wfD || 0 : 0; m.wfT = a.now + S.t; m.wfD = Math.max(d, pw * S.k); }   // ติดไฟขาว
export function dmnChain(a, K, from, n, pw, seen) {                       // สายฟ้ากระโดดหาตัวใกล้สุดที่ยังไม่โดน · สายเลือดปีศาจ: 30% กระโดดเพิ่มอีก 1
  const S = DMN.breath; if (a.rand() < DMN.pas.chain) n++; let o = from;
  for (let j = 0; j < n; j++) {
    const t = a.monsters.filter(m => live(m) && !seen.includes(m) && dist(m, o) < S.cr).sort((x, y) => dist(x, o) - dist(y, o))[0]; if (!t) break;
    const fx = o.x, fy = o.y; seen.push(t); o = t;
    a.seq.push({ t: 0.08 * (j + 1), cx: a.ctx, f: () => { a.events.push({ type: "dmbolt", x: fx, y: fy - 0.6, size: 1, ang: Math.atan2(t.y - fy, t.x - fx), o: { len: Math.max(8, Math.hypot(t.x - fx, t.y - fy) * 16) } }); if (live(t)) { K.hit(a, t, pw * S.ck, 0, 0); dmnFire(a, t, pw); } } });
  }
}
function dmnTick(a, K, p, dt) {
  const B = DMN.burn; a.wfTk = (a.wfTk || 0) - dt;
  if (a.wfTk <= 0) { a.wfTk += B.tick; const sv = [a.proc, a.noTxt]; a.proc = true; a.noTxt = true;            // ไฟขาวเผาทุก 0.5 วิ
    for (const m of a.monsters) if (live(m) && m.wfT > a.now) K.hit(a, m, m.wfD * B.tick, 0, 0); [a.proc, a.noTxt] = sv; }
  const T = a.dTr; if (T) { if (a.now > T.t1) a.dTr = null; else { T.tk -= dt; if (T.tk <= 0) { T.tk += DMN.dash.tick; const vx = T.x2 - T.x1, vy = T.y2 - T.y1, L2 = vx * vx + vy * vy || 1, sv = a.proc; a.proc = true;
    for (const m of a.monsters) { if (!live(m)) continue; const u = Math.max(0, Math.min(1, ((m.x - T.x1) * vx + (m.y - T.y1) * vy) / L2)); if (Math.hypot(m.x - T.x1 - vx * u, m.y - T.y1 - vy * u) < 0.9) { K.hit(a, m, T.pw * DMN.dash.tk, 0, 0); dmnFire(a, m, T.pw); } }
    a.proc = sv; } } }
  const E = a.demp; if (!E) return; const S = DMN.emp; E.tk -= dt;
  if (E.tk <= 0 && a.now < E.t1) { E.tk += S.tick; const fs = a.monsters.filter(m => live(m) && dist(m, p) < S.r);      // ฟ้าผ่าทุก 0.4 วิ
    for (let k = 0; k < S.n && fs.length; k++) { const m = fs.splice(Math.floor(a.rand() * fs.length) % fs.length, 1)[0]; K.hit(a, m, E.pw * S.k, 0, 0); dmnFire(a, m, E.pw); a.events.push({ type: "dmstrike", x: m.x, y: m.y, size: 1 }); dmnChain(a, K, m, 0, E.pw * 0.6, [m]); } }
  if (a.now < E.t1) return; a.demp = null; a.dempFx = { t0: E.t0, t1: a.now + 0.6 };                                       // จบ: ทุบสายฟ้ายักษ์ใส่ตัวที่เลือดมากสุด
  const fs = a.monsters.filter(m => live(m) && dist(m, p) < S.r), t = fs.sort((x, y) => y.hp - x.hp)[0], c = t || { x: p.x + (a.face ? a.face.x : 1) * 3, y: p.y };
  a.events.push({ type: "dmslam", x: c.x, y: c.y, size: 1 });
  for (const m of a.monsters) if (live(m) && dist(m, c) < S.sr) { K.hit(a, m, E.pw * S.slam * (m === t ? 1 : 0.6), (m.x - c.x) * 0.4, (m.y - c.y) * 0.4); dmnFire(a, m, E.pw); }
}
// เอลฟ์น้ำแข็ง (รอบ 3 ชุดหลัง) · ค่าความแรงที่ปรับบ่อยรวมไว้ตรงนี้
const ICEAGE_K = 1.1, SHATTER_K = 2.5, ICEWALL_T = 0.9;                                    // ยุคน้ำแข็ง: แรงต่อครั้ง · ทุบผลึก: ตัวที่แข็ง · กำแพงน้ำแข็ง: ครึ่งความหนา
const ICE_GROUND = { [T.TUNDRA]: 1, [T.SNOW]: 1 };                                          // พื้นที่นับเป็นหิมะ/น้ำแข็ง (เลือดเย็น)
const iceTile = (a, x, y) => { if (a.cave) return -1; const w = a.sim.world; return w.tile[(y | 0) * w.n + (x | 0)]; };
const iceBig = m => !!(m.still || m.beast || m.inst || m.wild);                             // ตัวที่ผลักหรือกันไม่อยู่ (บอส หอรบ)
// ก้าวเกล็ดหิมะ: ทิศ = ลากเล็ง > ทางที่กำลังเดิน > ยืนนิ่งมีศัตรูถอยห่าง ไม่มีศัตรูไปข้างหน้า · ลงได้เฉพาะจุดที่เดินได้ (ข้ามสิ่งกีดขวางกลางทาง) ทางนั้นลงไม่ได้ลองทางกลับ
const iceDir = (a, c) => { if (a.aim) return [a.aim.x, a.aim.y]; const v = Math.hypot(a.hvx || 0, a.hvy || 0); if (v > 0.5) return [a.hvx / v, a.hvy / v]; return c.tgt ? [-c.fx, -c.fy] : [c.fx, c.fy]; };
const iceBlink = (a, K, p, ux, uy, d) => { for (const k of [1, -1]) for (let s = d; s >= 0.5; s -= 0.25) { const x = p.x + ux * k * s, y = p.y + uy * k * s; if (K.walkable(a, x, y, true)) { p.x = x; p.y = y; return s; } } return 0; };
// กำแพงน้ำแข็ง: แนว L (ปลายสองข้าง) · จุดบนแนวที่ใกล้ o ที่สุด (t = 0..1) · อยู่ฝั่งไหนของแนว · เส้น s→h ผ่านแนวไหม
const iceQ = (L, o) => { const vx = L.x2 - L.x1, vy = L.y2 - L.y1, t = Math.max(0, Math.min(1, ((o.x - L.x1) * vx + (o.y - L.y1) * vy) / (vx * vx + vy * vy || 1))); return { x: L.x1 + vx * t, y: L.y1 + vy * t, t }; };
const iceSide = (L, x, y) => Math.sign((L.x2 - L.x1) * (y - L.y1) - (L.y2 - L.y1) * (x - L.x1));
const iceCross = (L, s, h) => { const S = { x1: s.x, y1: s.y, x2: h.x, y2: h.y }; return iceSide(L, s.x, s.y) * iceSide(L, h.x, h.y) < 0 && iceSide(S, L.x1, L.y1) * iceSide(S, L.x2, L.y2) < 0; };
const inArc = (m, p, dir, w) => { if (dist(m, p) < 0.5) return true; let da = Math.atan2(m.y - p.y, m.x - p.x) - dir; da = Math.atan2(Math.sin(da), Math.cos(da)); return Math.abs(da) <= w; };
const cool = a => { a.heat = 0; a.meltOn = false; if (a.buff) a.buff.melt = 0; };                                // เตาเย็น: ความร้อน 0 เลิกหลอมละลาย
const burning = (a, m) => (m.dot && m.dot.t > 0) || (m.st && m.st.t > 0 && m.st.k === "burn") || m.brandT > a.now;
const BURN = { id: -5, st: "burn", cc: 0 };                                               // บริบทของไฟที่ไม่ได้มาจากการร่าย (ลาวา เหล็กร้อนระเบิด): ติดสถานะไฟ
const lava = (a, x, y, r) => {                          // ร่างลาวา: บ่อลาวา 4 วิ (มีได้ 14 บ่อ เก่าสุดหายก่อน) ศัตรูโดนครั้งเดียวทุก 0.5 วิไม่ว่าแตะกี่บ่อ
  const old = a.zones.filter(z => z.lava); if (old.length >= 14) a.zones.splice(a.zones.indexOf(old[0]), 1); a.lavaX = x; a.lavaY = y;
  a.zones.push({ type: "fire", x, y, r, life: 4, max: 4, dps: (a.lavaP || 0) * LAVA_DPS, tick: 99, bz: "wall", w: a.lavaW || (a.lavaW = { hit: new Map(), burn: 0 }), lava: 1, cx: BURN });
};

/* ---------- ท่าในตำรา: c = { p, sk, i, L, lvl, base, tgt, dir, fx, fy, rk, bm, zone, fail, ev, foes, knock, near, want } · คืน false = ใช้ไม่สำเร็จ (ไม่เสียมานา ไม่ติดพัก) ---------- */
const CAST = {
  /* ---------- ผู้ปลุกวิญญาณ ---------- */
  soulspear(a, K, c) {                                  // หอกวิญญาณ: ทะลุแนว 20 ช่อง · ตัวที่ตายเพราะหอกลุกเป็นทหารทันที (ดู RACE.necro.kill)
    const S = K.NECRO.spear, p = c.p, ux = Math.cos(c.dir), uy = Math.sin(c.dir), len = S.len * c.rk, hitL = [];
    for (const m of a.monsters) { if (!(m.hp > 0) || m.pyl) continue; const dx = m.x - p.x, dy = m.y - p.y, u = dx * ux + dy * uy; if (u < -0.3 || u > len) continue; if (Math.abs(-dx * uy + dy * ux) < S.w + (m.r || 0.3)) hitL.push([u, m]); }
    a.events.push({ type: "sspear", x: p.x + ux * 0.6, y: p.y + uy * 0.6 - 0.9, size: 1, ang: c.dir, o: { len: len * 16 } });
    for (const [u, m] of hitL) a.seq.push({ t: Math.max(0.03, u / S.v), cx: a.ctx, f: () => { if (!(m.hp > 0)) return; m.spearT = a.now + 0.1; K.hit(a, m, c.base * S.k, ux * 4, uy * 4); a.events.push({ type: "soul", x: m.x, y: m.y, size: 0.7 }); } });
  },
  rhand(a, K, c) {                                      // หัตถ์ราชัน: คว้าศัตรูในกรวยหน้า ยกลอยแล้วทุ่มลงพื้น
    const S = K.NECRO.hand, p = c.p, fs = c.foes(S.len).filter(m => inArc(m, p, c.dir, S.arc)).sort((x, y) => dist(x, p) - dist(y, p)).slice(0, S.n); if (!fs.length) return c.fail("ไม่มีศัตรูอยู่หน้า");
    for (const m of fs) { if (!m.pvp) { m.cc = Math.max(m.cc || 0, S.at + 0.05); m.wind = 0; } m.rhT = a.now + S.at; a.events.push({ type: "rhgrab", x: m.x, y: m.y, size: 1 }); }
    a.seq.push({ t: S.at, cx: a.ctx, f: () => { for (const m of fs) { if (!(m.hp > 0)) continue; K.hit(a, m, c.base * S.k, 0, 0); if (!m.pvp) { m.cc = Math.max(m.cc || 0, K.isBoss(m) ? S.boss : S.cc); m.wind = 0; } a.events.push({ type: "rhslam", x: m.x, y: m.y, size: 1 }); } K.say(a, p.x, p.y - 2.4, "หัตถ์ราชัน!", "#c9a8ff"); } });
  },
  soulswap(a, K, c) {                                   // สลับวิญญาณ: สลับที่กับทหารที่ใกล้ศัตรูที่สุด ระเบิดควันที่จุดเดิม ทหารรอบจุดใหม่แรงขึ้น
    const S = K.NECRO.swap, p = c.p, mine = a.allies.filter(u => undead(u) && dist(u, p) < S.r); if (!mine.length) return c.fail("ไม่มีทหารวิญญาณในระยะ 40 ช่อง");
    const ref = c.tgt || a.monsters.filter(m => m.hp > 0 && !m.pyl).sort((x, y) => dist(x, p) - dist(y, p))[0];
    const u = ref ? mine.sort((x, y) => dist(x, ref) - dist(y, ref))[0] : mine.sort((x, y) => dist(y, p) - dist(x, p))[0];
    const ox = p.x, oy = p.y, dmg = c.base * S.k; a.seq.push({ t: 0.12, cx: a.ctx, f: () => K.sweep(a, ox, oy, S.boom, dmg) }); c.ev("sboom", ox, oy, 1.4);   // ควันยุบ 0.12 วิ แล้วระเบิด (necrofx SW.boom)
    p.x = u.x; p.y = u.y; u.x = ox; u.y = oy; if (a.onWarp) a.onWarp();
    if (ref) { const dx = ref.x - p.x, dy = ref.y - p.y, q = Math.hypot(dx, dy) || 1; a.face.x = dx / q; a.face.y = dy / q; }
    for (const w of a.allies) if (undead(w) && dist(w, p) < S.br) w.sbT = a.now + S.t;
    const lx = p.x - ox, ly = p.y - oy; a.events.push({ type: "slink", x: ox, y: oy - 0.6, size: 1, ang: Math.atan2(ly, lx), o: { len: Math.hypot(lx, ly) * 16 } });
    c.ev("sarrive", p.x, p.y, 1); K.say(a, p.x, p.y - 2.4, "สลับวิญญาณ", "#c9a8ff");
  },
  legion(a, K, c) {                                     // บัญชาทัพมรณะ: ทหารในระยะ 20 พุ่งใส่เป้าหมาย เร็วและแรงขึ้น 50% · ศัตรูที่ตายระหว่างนี้ลุกเป็นทหารทันที
    const S = K.NECRO.legion, p = c.p, t = c.tgt || a.monsters.filter(m => m.hp > 0 && !m.pyl && dist(m, p) < S.r).sort((x, y) => dist(x, p) - dist(y, p))[0]; if (!t) return c.fail("ไม่มีเป้าหมาย");
    const us = a.allies.filter(u => undead(u) && dist(u, p) < S.r); if (!us.length) return c.fail("ไม่มีทหารวิญญาณในระยะ 20 ช่อง");
    a.buff.legion = S.t; for (const u of us) { u.tm = t; u.rt = S.t; u.spB = { k: 1 + S.k, t: a.now + S.t }; }
    a.legT = t; for (const u of us.slice(0, 14)) { const dx = t.x - u.x, dy = t.y - u.y; a.events.push({ type: "slink", x: u.x, y: u.y - 0.5, size: 1, ang: Math.atan2(dy, dx), o: { len: Math.hypot(dx, dy) * 16, lite: 1 } }); }   // เส้นวิญญาณชี้เป้าจากทหารแต่ละตัว
    a.events.push({ type: "lroar", x: p.x, y: p.y, size: 2, o: { r: 140 } }); K.say(a, p.x, p.y - 2.6, "บุก!", "#c9a8ff");
  },
  deathrealm(a, K, c) {                                 // อาณาจักรราชันมรณะ: เขต 15 ช่อง 15 วิ · แม่ทัพวิญญาณ 3 ตน · หมดเวลายุบตัวระเบิด
    const S = K.NECRO.realm, p = c.p, mh = K.maxHp(a, p), pw = K.power(a, p);
    a.realm = { x: p.x, y: p.y, r: S.r * c.rk, t: a.now + S.t, pw: c.base, done: false };
    c.zone("dark", p.x, p.y, S.r * c.rk, S.t, c.base * 0.15, { slow: true, realm: 1 });
    for (const [k, kind, nm] of [[0, "abyssknight", "อัศวิน"], [1, "rockbear", "สัตว์อสูร"], [2, "archmage", "จอมเวท"]]) {
      const an = c.dir + (k - 1) * 1.2, x = p.x + Math.cos(an) * 2.2, y = p.y + Math.sin(an) * 2.2;
      const u = K.addAlly(a, MONSTERS[kind] ? kind : "skeleton", `แม่ทัพวิญญาณ${nm}`, K.walkable(a, x, y) ? x : p.x, K.walkable(a, x, y) ? y : p.y, Math.round(mh * 2.5), pw * 1.1, 4, S.t, "undead"); u.cmd = true; a.events.push({ type: "sarrive", x: u.x, y: u.y, size: 1.8 });   // แม่ทัพลุกจากประตูเงา
    }
    a.events.push({ type: "realm", x: p.x, y: p.y, size: 1.5, o: { r: S.r * c.rk * 16 / 1.5, t: S.t } });
    for (const u of a.army) if (u.sum === "undead" && u.dead) u.deadAt = -999;                 // ทหารที่สลายอยู่ฟื้นทันที
    K.say(a, p.x, p.y - 3, "อาณาจักรราชันมรณะ!", "#c9a8ff");
  },
  /* ---------- ชาวเงา: ราชันแห่งเงา (ตีเอง แรงตามค่าพลัง) ---------- */
  rauth(a, K, c) {                                      // อำนาจผู้ปกครอง: โซ่เงาดึงศัตรูในกรวยหน้ามาตรึงเรียงแถวตรงหน้า (ตีเราไม่ได้) แล้วรัวดาบเงา 7 ครั้ง + ฟันปิดท้าย
    const S = SHADOW.auth, p = c.p, pw = strPow(a, K, c), fs = c.foes(S.len).filter(m => inArc(m, p, c.dir, S.arc)).sort((x, y) => dist(x, p) - dist(y, p)).slice(0, S.n); if (!fs.length) return c.fail("ไม่มีศัตรูอยู่หน้า");
    const ux = Math.cos(c.dir), uy = Math.sin(c.dir), hp0 = new Map(), T = S.out + S.slide;
    fs.forEach((m, k) => { const lat = (k - (fs.length - 1) / 2) * S.lat, boss = K.isBoss(m); let gx = p.x + ux * S.at - uy * lat, gy = p.y + uy * S.at + ux * lat;
      a.events.push({ type: "schain", x: p.x, y: p.y - 0.4, size: 0.8, ang: Math.atan2(m.y - p.y, m.x - p.x), o: { len: Math.max(8, dist(m, p) * 16 - 6) } });
      if (!m.pvp) { const dx = gx - m.x, dy = gy - m.y, d = Math.hypot(dx, dy); if (boss && d > S.bossPull) { gx = m.x + dx * S.bossPull / d; gy = m.y + dy * S.bossPull / d; }
        if (!K.walkable(a, gx, gy)) { gx = m.x; gy = m.y; } m.authP = { x0: m.x, y0: m.y, x1: gx, y1: gy, t0: a.now + S.out, t1: a.now + T };   // ไถลเข้ามาจริง (RACE.shadow.tick)
        m.cc = Math.max(m.cc || 0, T + (boss ? S.boss : S.hold)); m.wind = 0; m.authT = a.now + T + (boss ? S.boss : S.hold); }
      hp0.set(m, m.hp); });
    let t = T + 0.05; const ts = []; for (let k = 0; k < S.hits - 1; k++) { ts.push(t); t += S.gap0 + (S.gap1 - S.gap0) * k / (S.hits - 2); }   // จังหวะรัวเร่งขึ้น
    ts.forEach((tk, k) => a.seq.push({ t: tk, cx: a.ctx, f: () => { a.noTxt = true;
      const al = fs.filter(m => m.hp > 0);   /* ร่างเงาของราชันวาบฟันสลับข้าง */ for (const m of al) { K.hit(a, m, pw * S.k / (S.hits - 1), ux * 0.4, uy * 0.4); if (a.events.length < 60) a.events.push({ type: "sdpop", x: m.x, y: m.y - 0.6, size: 0.6 }); }
      a.noTxt = false; const P = a.hero;
      if (al.length && P) { const gx = al.reduce((q, m) => q + m.x, 0) / al.length, gy = al.reduce((q, m) => q + m.y, 0) / al.length, sd = k % 2 ? 1 : -1, sp = (al.length - 1) * S.lat / 2 + 0.6;   // ดาบเดียวกวาดผ่านทั้งแถว สลับมุม
        a.events.push({ type: "sslash", x: gx, y: gy - 0.6, size: 0.55 + 0.12 * al.length + 0.03 * k, ang: c.dir + Math.PI / 2 + sd * (0.5 + (k % 3) * 0.25) + (sd > 0 ? Math.PI : 0) });
        a.stabG = [{ x: gx - ux * 1.1 - uy * sd * sp, y: gy - uy * 1.1 + ux * sd * sp }]; a.stabGT = a.now + 0.14; a.stabGD = 0.14; a.swing = 0.1; } if (P) K.say(a, P.x, P.y - 3.2, `×${k + 1}`, "#c9b2ff"); } }));
    a.seq.push({ t, cx: a.ctx, f: () => { for (const m of fs) { if (!(m.hp > 0) && !hp0.has(m)) continue; if (m.hp > 0) K.hit(a, m, pw * S.fin, ux * 3, uy * 3); m.authT = 0; m.cc = Math.min(m.cc || 0, 0.3);
        const tot = Math.round(hp0.get(m) - Math.max(0, m.hp)); if (tot > 0) K.say(a, m.x, m.y - 1.6, `${tot}!`, "#e8d8ff", 2); }
      const P = a.hero, cx = fs.reduce((s, m) => s + m.x, 0) / fs.length, cy = fs.reduce((s, m) => s + m.y, 0) / fs.length; a.events.push({ type: "scross", x: cx, y: cy - 0.6, size: 0.9 + 0.2 * fs.length, ang: c.dir + Math.PI / 2 + 0.35 }); if (P) K.say(a, P.x, P.y - 3.2, "×8", "#ffd86a"); } });
  },
  sstab(a, K, c) {                                      // ก้าวเงาสังหาร: โผล่หลังเป้าแล้วแทง คริแน่นอน · ฆ่าได้ท่านี้พักเสร็จทันที · ไม่มีศัตรูรอบตัว: ก้าวผ่านเงาประชาชนกลับเมือง
    const S = SHADOW.stab, p = c.p, t = c.tgt && dist(c.tgt, p) < S.r ? c.tgt : foesBy(a, p, S.r)[0];
    if (!t) { if (foesBy(a, p, 18).length) return c.fail("ไม่มีศัตรูในระยะ"); if (!(a.homeArm > a.now)) { a.homeArm = a.now + 2; return c.fail("ไม่มีศัตรูในระยะ · กดอีกครั้งเพื่อก้าวเงากลับเมือง"); } a.homeArm = 0; const r = K.shadeHome(a); if (r === true) return; return c.fail(r || "ไม่มีศัตรูในระยะ"); }   // กลับเมืองต้องกดซ้ำใน 2 วิ กันกดพลาด
    const d = dist(t, p) || 1, ux = (t.x - p.x) / d, uy = (t.y - p.y) / d, ox = p.x, oy = p.y; c.ev("ssink", ox, oy, 1);
    let x = t.x + ux * 1, y = t.y + uy * 1; if (!K.walkable(a, x, y)) { x = t.x - ux * 0.8; y = t.y - uy * 0.8; } if (K.walkable(a, x, y)) { p.x = x; p.y = y; } if (a.onWarp) a.onWarp();
    a.events.push({ type: "srun", x: ox, y: oy, size: 1, ang: Math.atan2(p.y - oy, p.x - ox), o: { len: Math.hypot(p.x - ox, p.y - oy) * 16, fast: 1 } }); c.ev("semerge", p.x, p.y, 1);
    a.stabG = [0.2, 0.4, 0.6, 0.8].map(q => ({ x: ox + (p.x - ox) * q, y: oy + (p.y - oy) * q })); a.stabGT = a.now + 0.3; a.stabGD = 0.3; a.swing = 0.16;   // ภาพติดตา (main.js)
    a.face.x = -ux; a.face.y = -uy;
    const sv = a.ctx; a.ctx = { ...(sv || {}), crit: 1 }; K.hit(a, t, strPow(a, K, c) * S.k, -ux * 3, -uy * 3); a.ctx = sv;
    a.events.push({ type: "sthrust", x: t.x + ux * 0.5, y: t.y - 0.5 + uy * 0.5, size: 1, ang: Math.atan2(-uy, -ux) });
    if (!(t.hp > 0)) { const i = c.i; a.seq.push({ t: 0.02, cx: null, f: () => { a.pcd[i] = 0; } }); a.stabRT = a.now + 1.5;   // ฆ่าได้: พักเสร็จทันที ปุ่มกะพริบ
      a.events.push({ type: "slink", x: t.x, y: t.y - 0.5, size: 1, ang: Math.atan2(p.y - t.y, p.x - t.x), o: { len: Math.max(10, dist(t, p) * 16), lite: 1 } }); c.ev("soul", t.x, t.y, 1);
      K.say(a, p.x, p.y - 2.8, "ไล่ต่อ!", "#d8b6ff", 2); }
  },
  sdagger(a, K, c) {                                    // พายุกริชเงา: กริช 7 เล่มเป็นพัด ปักค้าง แล้วดึงกลับเข้ามือทะลุศัตรูอีกรอบ · ตัวที่โดนติดตราเงารับดาเมจเพิ่ม 15%
    const S = SHADOW.dag, p = c.p, pw = strPow(a, K, c), ox = p.x, oy = p.y, got = new Set(), ends = []; a.swing = 0.16;
    for (let k = 0; k < S.n; k++) { const an = c.dir + (k / (S.n - 1) - 0.5) * 2 * S.fan, ux = Math.cos(an), uy = Math.sin(an); let stop = S.len, hit = 0;
      for (const m of a.monsters) { if (!(m.hp > 0) || m.pyl) continue; const rx = m.x - ox, ry = m.y - oy, u = rx * ux + ry * uy; if (u < 0 || u > S.len) continue;
        if (Math.abs(rx * uy - ry * ux) < S.w + (m.r || 0.3)) { got.add(m); if (u < stop) { stop = u; hit = 1; } } }
      const sx = ox + ux * 0.6, sy = oy + uy * 0.6 - 0.6, L = Math.max(0.6, stop - 0.6 + (hit ? 0.25 : 0));   // กริชปักในตัวตัวแรกที่ขวาง หรือปักพื้นที่ปลายระยะ
      a.events.push({ type: "sdag", x: sx, y: sy, size: 1.3, ang: an, o: { len: L * 16 / 1.3, hit, dl: Math.abs(k - (S.n - 1) / 2) * 0.018, wb: k % 2 ? 1 : -1 } }); ends.push({ x: sx + ux * L, y: sy + uy * L }); }
    const fs = [...got]; for (const m of fs) { K.hit(a, m, pw * S.k, 0, 0); m.sdT = a.now + S.mark; }
    a.seq.push({ t: S.back, cx: a.ctx, f: () => { const P = a.hero; if (!P) return; const hx = P.x, hy = P.y - 0.6;
      ends.forEach((e, k) => a.events.push({ type: "sdback", x: e.x, y: e.y, size: 1, ang: Math.atan2(hy - e.y, hx - e.x), o: { len: Math.hypot(hx - e.x, hy - e.y) * 16, dl: (k % 3) * 0.02 } })); a.swing = 0.16;
      for (const m of fs) if (m.hp > 0) { K.hit(a, m, pw * S.k, (P.x - m.x) * 0.3, (P.y - m.y) * 0.3); a.events.push({ type: "sdpop", x: m.x, y: m.y - 0.5, size: 1 }); } } });
    if (fs.length) K.say(a, p.x, p.y - 3.2, `×${fs.length}`, "#c9b2ff");
  },
  sunseal(a, K, c) {                                    // ปลดผนึกราชัน: 10 วิ ค่าพลัง +20% ตีเร็วขึ้น 40% · ตีปกติทุกครั้งที่ 4 ปล่อยคลื่นดาบเงา (unsealWave)
    const p = c.p; a.buff.unseal = SHADOW.seal.t; a.usN = 0; a.usP = strPow(a, K, c); a.usOn = 1; c.ev("sbreak", p.x, p.y, 1);   // โซ่ผนึกแตก (ชื่อท่า pathSkill ขึ้นให้แล้ว)
  },
  sexec(a, K, c) {                                      // ประหารราตรี: ราตรีมาเยือน แล้ววาบฟันศัตรูทีละตัว (สูงสุด 8 ในรัศมี 18) · กลับจุดเดิมฟันกากบาท รอยตัดแตกพร้อมกัน · ระหว่างร่ายไม่โดนดาเมจ
    const S = SHADOW.exec, p = c.p, fs = foesBy(a, p, S.r).slice(0, S.n); if (!fs.length) return c.fail("ไม่มีศัตรูในระยะ");
    const pw = strPow(a, K, c), ox = p.x, oy = p.y, T = S.dark + fs.length * S.gap + 0.25; a.buff.sexec = T + 0.2;
    a.sxN = { t0: a.now, t1: a.now + T, t2: a.now + T + 0.9, x: ox, y: oy };            // ราตรี: มืดลง → ปิดฉาก → จางหาย (main.js วาด)
    fs.forEach((m, k) => a.seq.push({ t: S.dark + k * S.gap, cx: a.ctx, f: () => { const P = a.hero; if (!P || !(m.hp > 0)) return; const d = dist(m, P) || 1, ux = (m.x - P.x) / d, uy = (m.y - P.y) / d, x = m.x + ux * 0.9, y = m.y + uy * 0.9;
      a.events.push({ type: "srun", x: P.x, y: P.y - 0.3, size: 1, ang: Math.atan2(uy, ux), o: { len: d * 16, fast: 1 } });
      a.stabG = [0.25, 0.5, 0.75].map(q => ({ x: P.x + (x - P.x) * q, y: P.y + (y - P.y) * q })); a.stabGT = a.now + 0.22; a.stabGD = 0.22; a.swing = 0.14;   // ร่างติดตาระหว่างทาง + ค้างท่าฟัน
      if (K.walkable(a, x, y)) { P.x = x; P.y = y; }
      K.hit(a, m, pw * (K.isBoss(m) ? S.boss : S.k), ux * 2, uy * 2); a.events.push({ type: "sslash", x: m.x, y: m.y - 0.5, ang: Math.atan2(uy, ux) + (k % 2 ? 0.5 : -0.5), size: 0.9 }); m.scutT = a.now + T - (S.dark + k * S.gap); m.scutA = Math.atan2(uy, ux) + (k % 2 ? 0.5 : -0.5); } }));
    a.seq.push({ t: T, cx: a.ctx, f: () => { const P = a.hero; if (!P) return; P.x = ox; P.y = oy; if (a.onWarp) a.onWarp(); K.sweep(a, ox, oy, S.cross, pw * S.crossK);
      a.events.push({ type: "scross", x: ox, y: oy - 0.6, ang: 0.785, size: 1.2 });                                   // เส้นแรก บนซ้าย→ล่างขวา
      a.seq.push({ t: 0.08, cx: null, f: () => a.events.push({ type: "scross", x: ox, y: oy - 0.6, ang: Math.PI - 0.785, size: 1.2 }) });   // เส้นที่สองตามมา
      for (const m of fs) { m.scutT = 0; a.events.push({ type: "sdpop", x: m.x, y: m.y - 0.5, size: 1.5 }); } } });   // รอยตัดทุกตัวแตกพร้อมกัน
  },
  boneboom(a, K, c) {                                   // ระเบิดศพตอนไม่มีศพ: สั่งทหารกระดูกที่ใกล้ที่สุดระเบิดตัวเอง แรง 2 เท่า
    const p = c.p, u = a.allies.filter(u => undead(u) && dist(u, p) < 7).sort((x, y) => dist(x, p) - dist(y, p))[0]; if (!u) return c.fail("ไม่มีศพหรือทหารกระดูกให้ระเบิด");
    if (u.src) { const k = a.army.indexOf(u.src); if (k >= 0) a.army.splice(k, 1); } a.allies.splice(a.allies.indexOf(u), 1);
    K.sweep(a, u.x, u.y, 3, c.base * 4.4); c.ev("boom", u.x, u.y, 3); K.say(a, u.x, u.y - 1.6, "ระเบิดตัวเอง!", "#e8e0c8"); mana(a, 0.01);
  },
  bonearmor(a, K, c) {
    const p = c.p, n = Math.min(5, a.allies.filter(u => undead(u) && dist(u, p) < 6).length); if (!n) return c.fail("ไม่มีทหารกระดูกอยู่ใกล้");
    a.shield = Math.max(a.shield > 0 && a.shieldT > a.now ? a.shield : 0, K.maxHp(a, p) * 0.06 * n); a.shieldT = a.now + 8; a.buff.bonearmor = 8;
    c.ev("form", p.x, p.y, 1.6); K.say(a, p.x, p.y - 2.4, `เกราะกระดูก ${n} ตน`, "#e8e0c8");
  },
  debt(a, K, c) {
    const t = c.tgt && dist(c.tgt, c.p) < 9 ? c.tgt : null; if (!t) return c.fail("ไม่มีเป้าหมาย");
    if (!t.pvp && !t.pyl) t.debt = a.now + 8; K.hit(a, t, c.base * 1.2, 0, 0); c.ev("soul", t.x, t.y, 1.2); K.say(a, t.x, t.y - 2.2, "ทวงหนี้!", "#c79bff");
  },
  soulchain(a, K, c) {
    const fs = c.foes(6).filter(m => !m.pvp).slice(0, 4); if (!fs.length) return c.fail("ไม่มีศัตรูอยู่ใกล้");
    const g = a.chainN = (a.chainN || 0) + 1; for (const m of fs) { m.chainT = a.now + 6; m.chainG = g; }
    for (const m of fs) { K.hit(a, m, c.base * 1.1, 0, 0); c.ev("dark", m.x, m.y, 0.8); }
  },
  bonerush(a, K, c) {
    const t = c.tgt; if (!t) return c.fail("ไม่มีเป้าหมาย");
    const us = a.allies.filter(undead); if (!us.length) return c.fail("ยังไม่มีทหารกระดูกในสนาม");
    a.buff.bonerush = 5; for (const u of us) { u.tm = t; u.rt = 5; u.spB = { k: 1.4, t: a.now + 5 }; }
    c.ev("roar", c.p.x, c.p.y, 3); K.say(a, t.x, t.y - 2.2, "บุก!", "#e8e0c8");
  },
  gravefog(a, K, c) { const x = c.tgt ? c.tgt.x : c.p.x + c.fx * 3, y = c.tgt ? c.tgt.y : c.p.y + c.fy * 3; c.zone("dark", x, y, 5, 8, c.base * 0.55, { slow: true, bz: "fog" }); c.ev("dark", x, y, 5); },
  debtnight(a, K, c) { a.buff.dnight = 15; c.ev("dark", c.p.x, c.p.y, 7); c.ev("soul", c.p.x, c.p.y, 3); K.say(a, c.p.x, c.p.y - 2.8, "รัตติกาลทวงหนี้!", "#c79bff"); },
  /* ---------- ชาวเงา ---------- */
  veil(a, K, c) { const t = c.tgt && dist(c.tgt, c.p) < 8 ? c.tgt : c.p; c.zone("dark", t.x, t.y, 4.5, 8, c.base * 0.25, { veil: 1 }); c.ev("dark", t.x, t.y, 4.5); K.say(a, t.x, t.y - 2.4, "ม่านราตรี", "#c9b2ff"); },
  pin(a, K, c) {
    const t = K.nearest(a, 8); if (!t) return c.fail("ไม่มีเป้าหมาย");
    K.hit(a, t, c.base * 1.6, 0, 0); c.ev("spikes", t.x, t.y, 1); K.say(a, t.x, t.y - 2.2, "ตรึงเงา!", "#c9b2ff");
    if (t.pvp || t.pyl) return; const big = K.isBoss(t); t.cc = Math.max(t.cc || 0, 2.5 * (big ? 0.4 : 1)); t.wind = 0;
    if (!big) a.seq.push({ t: 2.5, cx: null, f: () => { const h = a.hero; if (!h || !(t.hp > 0)) return;     // ครบเวลาแล้วกระชากเข้าหาเรา
      for (let k = 0; k < 40 && dist(t, h) > 1.2; k++) { const d = dist(t, h), ox = t.x, oy = t.y; K.moveBy(a, t, (h.x - t.x) / d * 0.25, (h.y - t.y) / d * 0.25); if (ox === t.x && oy === t.y) break; }
      a.events.push({ type: "dark", x: t.x, y: t.y, size: 1.2 }); } });
  },
  devour(a, K, c) {
    const p = c.p, u = a.allies.filter(shade).sort((x, y) => dist(x, p) - dist(y, p))[0]; if (!u) return c.fail("ไม่มีทหารเงาในสนามให้กลืน");
    a.allies.splice(a.allies.indexOf(u), 1); u.src.in = true; u.src.devT = a.now + 30;
    const mh = K.maxHp(a, p), g = Math.round(mh * 0.12); p.hp = Math.min(mh, p.hp + g); mana(a, 0.2);
    c.ev("soul", u.x, u.y, 1.2); c.ev("dark", p.x, p.y, 1.4); K.say(a, p.x, p.y - 1.2, `+${g}`, "#c79bff");
  },
  twin(a, K, c) {
    const p = c.p; a.buff.twin = 10; const u = K.addAlly(a, "troop1", "เงาจำแลง", p.x - c.fx * 0.9, p.y - c.fy * 0.9, Math.round(K.maxHp(a, p) * 0.3), 0, 0, 10, "shadow"); u.decoy = 1;
    c.ev("dark", u.x, u.y, 1.4); K.say(a, p.x, p.y - 2.4, "เงาจำแลง!", "#c9b2ff");
  },
  recall(a, K, c) {
    const p = c.p, us = a.allies.filter(u => u.tint === "shadow" && u.hp > 0 && !u.decoy); if (!us.length) return c.fail("ยังไม่มีทหารเงาในสนาม");
    us.forEach((u, k) => { const r = 1.4 + Math.sqrt(k) * 0.45, an = k * 2.399; let x = p.x + Math.cos(an) * r, y = p.y + Math.sin(an) * r; if (!K.walkable(a, x, y)) { x = p.x; y = p.y; } u.x = x; u.y = y; u.tm = null; u.rt = 0; if (k < 20) c.ev("soul", x, y, 1); });
    a.shield = Math.max(a.shield > 0 && a.shieldT > a.now ? a.shield : 0, K.maxHp(a, p) * Math.min(0.25, 0.08 + 0.01 * us.length)); a.shieldT = a.now + 3;
    K.say(a, p.x, p.y - 2.4, `เรียกพล ${us.length} ตน`, "#c9b2ff");
  },
  nightstorm(a, K, c) {
    const p = c.p, us = a.allies.filter(shade); if (!us.length) return c.fail("ยังไม่มีทหารเงาในสนาม");
    for (const u of us) { a.allies.splice(a.allies.indexOf(u), 1); u.src.in = true; u.src.devT = a.now + 8; }      // สลายเป็นพายุ ครบ 8 วิกลับมาเอง
    c.zone("dark", p.x, p.y, 5, 8, c.base * (0.9 + 0.5 * Math.min(30, us.length)), { bz: "follow" }); c.ev("dark", p.x, p.y, 5); c.ev("soul", p.x, p.y, 3);
    K.say(a, p.x, p.y - 2.8, `พายุราตรี! ${us.length} เงา`, "#c9b2ff");
  },
  /* ---------- เผ่าปีศาจ ---------- */
  dmlance(a, K, c) {                                     // อสนีพุ่งทะลวง: พุ่ง 7 ช่องทะลุศัตรู ทิ้งทางไฟขาว 2 วิ
    const S = DMN.dash, p = c.p, ox = p.x, oy = p.y, ux = Math.cos(c.dir), uy = Math.sin(c.dir); let d = 0;
    for (let k = 0; k < S.len * 4; k++) { const x = p.x, y = p.y; K.moveBy(a, p, ux * 0.25, uy * 0.25); if (x === p.x && y === p.y) break; d += 0.25; }
    a.evadeT = Math.max(a.evadeT || 0, a.now + 0.35); a.swing = 0.12; const hs = [];
    for (const m of a.monsters) { if (!live(m)) continue; const rx = m.x - ox, ry = m.y - oy, u = rx * ux + ry * uy; if (u < -0.4 || u > d + 0.9) continue; if (Math.abs(rx * uy - ry * ux) < S.w + (m.r || 0.3)) hs.push(m); }
    a.events.push({ type: "dmdash", x: ox, y: oy - 0.6, size: 1, ang: c.dir, o: { len: Math.max(16, d * 16) } });
    for (let k = 0.6; k <= d; k += 0.9) a.events.push({ type: "dmflame", x: ox + ux * k, y: oy + uy * k, size: 1, o: { dl: k * 0.012 } });   // ไฟขาวตามทาง
    for (const m of hs) { K.hit(a, m, c.base * S.k, 0, 0); dmnFire(a, m, c.base); a.events.push({ type: "dmzap", x: m.x, y: m.y - 0.5, size: 1 }); }
    if (hs.length) dmnChain(a, K, hs[hs.length - 1], 0, c.base, hs.slice());
    a.dTr = { x1: ox, y1: oy, x2: p.x, y2: p.y, t1: a.now + S.trail, tk: S.tick, pw: c.base };
  },
  dmbreath(a, K, c) {                                    // ลมหายใจอสนี: สายฟ้าเป็นกรวย 7 ช่อง ติดไฟขาว แล้วกระโดดต่ออีก 3 ตัว
    const S = DMN.breath, p = c.p, hs = a.monsters.filter(m => live(m) && dist(m, p) < S.len && inArc(m, p, c.dir, S.arc)).sort((x, y) => dist(x, p) - dist(y, p));
    a.events.push({ type: "dmbreath", x: p.x + Math.cos(c.dir) * 0.5, y: p.y + Math.sin(c.dir) * 0.5 - 0.7, size: 1, ang: c.dir }); a.swing = 0.2;
    for (const m of hs) { K.hit(a, m, c.base * S.k, Math.cos(c.dir) * 0.5, Math.sin(c.dir) * 0.5); dmnFire(a, m, c.base); a.events.push({ type: "dmzap", x: m.x, y: m.y - 0.5, size: 1 }); }
    if (hs.length) dmnChain(a, K, hs[hs.length - 1], S.n, c.base, hs.slice());
  },
  dmgate(a, K, c) {                                      // ประตูนรก: ประตูเปิดกลางศัตรู คลื่นกระแทก ทหารปีศาจ 3 ตน 15 วิ
    const S = DMN.gate, p = c.p, t = c.tgt && live(c.tgt) && dist(c.tgt, p) < S.at ? c.tgt : null, x = t ? t.x : p.x + Math.cos(c.dir) * 3, y = t ? t.y : p.y + Math.sin(c.dir) * 3;
    a.events.push({ type: "dmgate", x, y, size: 1 });
    for (const m of a.monsters) if (live(m) && Math.hypot(m.x - x, m.y - y) < S.r) { const d = Math.hypot(m.x - x, m.y - y) || 1; K.hit(a, m, c.base * S.k, (m.x - x) / d, (m.y - y) / d); dmnFire(a, m, c.base); }
    const hp = Math.round(K.maxHp(a, p) * 0.35), dm = 4 + p.lvl * 2 + K.power(a, p) * 0.25;
    const mk = k => { const an = k * 2.094 + 0.5, u = K.addAlly(a, "demon", DMN_SOL, x + Math.cos(an) * 1.3, y + 0.4 + Math.sin(an) * 0.6, hp, dm, 3.8, S.life); u.dmn = 1;   // ทหารปีศาจเดินออกจากประตูทีละตน (ไม่ใช้ควันอัญเชิญ)
      const e = a.events[a.events.length - 1]; if (e && e.type === "dark") a.events.pop(); a.events.push({ type: "dmzap", x: u.x, y: u.y - 0.5, size: 1 }); };
    const N = S.n + (K.BLD && K.BLD(a, "beast", 2) ? 1 : 0); mk(0); for (let k = 1; k < N; k++) a.seq.push({ t: 0.15 * k, cx: a.ctx, f: () => mk(k) });
  },
  dmblood(a, K, c) {                                     // ผลึกโลหิต: ดูดวิญญาณทหารปีศาจของเรา + ศพศัตรูรอบตัว · ตัวใหญ่ขึ้น 8 วิ พลังตามจำนวนวิญญาณ ฟื้นเลือด
    const S = DMN.blood, p = c.p, us = a.allies.filter(u => u.dmn && u.hp > 0), cs = a.corpses.filter(o => dist(o, p) < S.r), n = us.length + cs.length;
    [...us, ...cs].forEach((o, k) => a.events.push({ type: "dmsoul", x: o.x, y: o.y - 0.5, size: 1, ang: Math.atan2(p.y - 0.5 - (o.y - 0.5), p.x - o.x), o: { len: Math.max(8, dist(o, p) * 16), dl: 0.03 * Math.min(8, k) } }));   // วิญญาณพุ่งเข้าตัว แล้วผลึกผุด
    for (const u of us) a.allies.splice(a.allies.indexOf(u), 1); for (const o of cs) a.corpses.splice(a.corpses.indexOf(o), 1);
    a.dbN = n; a.buff.dblood = S.t; const mh = K.maxHp(a, p); p.hp = Math.min(mh, p.hp + mh * (S.heal0 + S.heal * n));
    a.seq.push({ t: n ? 0.4 : 0, cx: a.ctx, f: () => { const h = a.hero; if (h) a.events.push({ type: "dmbloodin", x: h.x, y: h.y, size: 1 }); } }); K.say(a, p.x, p.y - 2.8, n ? `ผลึกโลหิต! วิญญาณ ${n}` : "ผลึกโลหิต!", "#ff6a7a");
  },
  dmemp(a, K, c) {                                   // ร่างจักรพรรดิอสนี: ร่างวิญญาณยักษ์ 5 วิ ฟ้าผ่ารัศมี 12 · จบด้วยทุบสายฟ้ายักษ์
    const S = DMN.emp, p = c.p; a.demp = { t0: a.now, t1: a.now + S.t, tk: 0.5, pw: c.base }; a.buff.demp = S.t; a.events.push({ type: "dmrise", x: p.x, y: p.y, size: 1 });
  },
  /* ---------- ครึ่งคนครึ่งสัตว์ (ชุดเก่า) ---------- */
  prey(a, K, c) {
    const t = c.tgt && dist(c.tgt, c.p) < 9 ? c.tgt : null; if (!t) return c.fail("ไม่มีเป้าหมาย");
    a.prey = t; a.preyT = a.now + 15; K.hit(a, t, c.base, 0, 0); c.ev("crit", t.x, t.y - 0.4, 1.2, c.dir); K.say(a, t.x, t.y - 2.3, "ตีตราเหยื่อ!", "#ffb46a");
  },
  leap(a, K, c) {
    const p = c.p, ox = p.x, oy = p.y; for (let k = 0; k < 16; k++) { const x = p.x, y = p.y; K.moveBy(a, p, -c.fx * 0.25, -c.fy * 0.25); if (x === p.x && y === p.y) break; }
    a.evadeT = Math.max(a.evadeT || 0, a.now + 0.3); c.zone("trap", ox, oy, 1.8, 5, c.base * 0.3, { slow: true }); c.ev("dash", ox, oy); c.ev("trap", ox, oy, 1.6);
  },
  herb(a, K, c) { a.buff.herb = 6; c.ev("heal", c.p.x, c.p.y); K.say(a, c.p.x, c.p.y - 2.2, "สมุนไพรป่า", "#7dff9a"); },
  packhowl(a, K, c) {
    if (!a.allies.some(u => u.hp > 0 && !u.decoy)) return c.fail("ยังไม่มีฝูงในสนาม");
    a.buff.phowl = 10; const t = a.prey && a.prey.hp > 0 && a.preyT > a.now ? a.prey : null;
    for (const u of a.allies) { u.spB = { k: 1.4, t: a.now + 10 }; if (t) { u.tm = t; u.rt = 10; } }
    c.ev("roar", c.p.x, c.p.y, 5); K.say(a, c.p.x, c.p.y - 2.4, t ? "รุมเหยื่อ!" : "หอนประสานฝูง!", "#ffb46a");
  },
  wolfking(a, K, c) {
    const p = c.p; for (let k = 0; k < 6 + (c.bm.s_cap ? 1 : 0); k++) K.addAlly(a, "wolf", "หมาป่ายักษ์", p.x + Math.cos(k * 1.05) * 1.8, p.y + Math.sin(k * 1.05) * 1.8, 90 + c.lvl * 16 + c.L * 16, 12 + c.lvl * 3 + c.L * 2, 4.8, 25);
    for (const u of a.allies) u.hp = u.max; c.ev("roar", p.x, p.y, 4); K.say(a, p.x, p.y - 2.8, "ราชาแห่งฝูง!", "#ffd24a");
  },
  bloodmoon(a, K, c) {
    const p = c.p; a.buff.bmoon = 15;
    if (!a.form && !a.swim && K.formOpen(a.bag, p.nation)) { a.form = "beast"; a.formCd = 2; a.mounted = false; c.ev("form", p.x, p.y, 2.5); }   // แปลงร่างให้ทันที
    c.ev("blast", p.x, p.y, 3); K.say(a, p.x, p.y - 2.8, "จันทร์เลือด!", "#ff5a4a");
  },
  rend(a, K, c) {                                       // ร่างอสูร: ข่วน 3 ครั้ง แล้วเลือดไหล 6 วิ
    const t = K.nearest(a, 2.8); if (!t) return c.fail("เข้าใกล้เป้าหมายก่อน");
    for (let k = 0; k < 3; k++) a.seq.push({ t: 0.12 * k, cx: a.ctx, f: () => { const h = a.hero; if (!h || !(t.hp > 0) || dist(t, h) > 3.4) return; const d = dist(t, h) || 1; K.hit(a, t, c.base * 0.7, (t.x - h.x) / d, (t.y - h.y) / d); a.events.push({ type: "slash", x: t.x, y: t.y - 0.4, ang: 0.8 - k * 0.8, size: 1.3 }); } });
    if (!t.pvp && !t.pyl) { t.bleed = 6; t.bleedD = Math.max(t.bleedD || 0, Math.round(c.base * 0.3)); }
  },
  clawstorm(a, K, c) {                                  // ร่างอสูร: หมุนตะปบรอบตัว 2 วิ
    for (let k = 0; k < 5; k++) a.seq.push({ t: 0.4 * k, cx: a.ctx, f: () => { const h = a.hero; if (!h) return; K.sweep(a, h.x, h.y, 2.4 * c.rk, c.base * 0.75); a.events.push({ type: "slash", x: h.x, y: h.y - 0.4, ang: k * 1.3, size: 2.4 }, { type: "slash", x: h.x, y: h.y - 0.4, ang: k * 1.3 + Math.PI, size: 2.4 }); } });
  },
  /* ---------- ชาวแมลง ---------- */
  pspike(a, K, c) {                                     // เข็มพิษไคติน: เข็ม 5 เล่มเป็นพัด ปักตัวแรกที่ขวาง ติดเชื้อ + พิษสะสม 1 ชั้น
    const S = PLG.spike, p = c.p; a.plgP = c.base; let n = 0;
    for (let k = 0; k < S.n; k++) { const an = c.dir + (k / (S.n - 1) - 0.5) * 2 * S.fan, ux = Math.cos(an), uy = Math.sin(an); let t = null, best = S.len;
      for (const m of a.monsters) { if (!live(m)) continue; const rx = m.x - p.x, ry = m.y - p.y, u = rx * ux + ry * uy; if (u < 0 || u > best) continue; if (Math.abs(rx * uy - ry * ux) < S.w + (m.r || 0.3)) { best = u; t = m; } }
      a.events.push({ type: "pneedle", x: p.x + ux * 0.5, y: p.y + uy * 0.5 - 0.6, size: 1, ang: an, o: { len: Math.max(1, best - 0.5) * 16, hit: t ? 1 : 0, dl: Math.abs(k - (S.n - 1) / 2) * 0.02 } });
      if (t) { K.hit(a, t, c.base * S.k, ux * 0.6, uy * 0.6); plgInf(a, t, 1); t.vn = Math.min(PLG.vnMax, (t.vn || 0) + 1); n++; } }
    a.swing = 0.14;
  },
  pswarm(a, K, c) {                                     // ฝูงกัดกิน: ฝูงแมลงรุมกัดเป้า 1.5 วิ แล้วกระโดดหาตัวติดเชื้อตัวต่อไป (สูงสุด 4 ตัว)
    const S = PLG.swarm, p = c.p, t = c.tgt && live(c.tgt) && dist(c.tgt, p) < S.r ? c.tgt : foesBy(a, p, S.r)[0]; if (!t) return c.fail("ไม่มีศัตรูในระยะ");
    a.plgP = c.base; a.swm = { m: t, j: 0, bt: S.bite, tk: 0, seen: [t], x: t.x, y: t.y, pw: c.base };
    a.events.push({ type: "pswgo", x: p.x, y: p.y - 0.8, size: 1, ang: Math.atan2(t.y - p.y, t.x - p.x), o: { len: dist(t, p) * 16 } }); plgInf(a, t, 1);
  },
  pevolve(a, K, c) {                                    // เชื้อวิวัฒน์: เชื้อทุกตัวในระยะขึ้น 1 ขั้น · ขั้น 3 ร่างแตกเป็นแมลง
    const S = PLG.evo, p = c.p, fs = a.monsters.filter(m => live(m) && m.inf > a.now && dist(m, p) < S.r); a.plgP = c.base;
    if (!fs.length) { const ns = a.monsters.filter(m => live(m) && dist(m, p) < S.r); if (!ns.length) return c.fail("ไม่มีศัตรูในระยะ");   // ยังไม่มีใครติดเชื้อ: ปล่อยเชื้อขั้น 1 ทั้งวงแทน
      a.events.push({ type: "pevpulse", x: p.x, y: p.y, size: 1 }); for (const m of ns) { plgInf(a, m, 1); K.hit(a, m, c.base * S.k, 0, 0); a.events.push({ type: "pevo", x: m.x, y: m.y - 0.5, size: 1, o: { st: 1 } }); } return; }
    a.events.push({ type: "pevpulse", x: p.x, y: p.y, size: 1 });
    fs.forEach((m, k) => a.seq.push({ t: 0.05 + dist(m, p) * 0.03, cx: a.ctx, f: () => { if (!live(m)) return; plgUp(a, K, m, c.base); } }));   // คลื่นวิวัฒน์ไล่จากตัวเราออกไป
  },
  pcocoon(a, K, c) {                                    // รังไคตินฟื้นคืน: 5 วิ ลดดาเมจ 40% ฟื้นเลือด 15% คนตีติดเชื้อ · เปลือกแตกสาดกรดรอบตัว
    const p = c.p; a.buff.pcoc = PLG.coc.t; a.pcocOn = 1; a.plgP = c.base; a.events.push({ type: "pcocin", x: p.x, y: p.y, size: 1 });
  },
  pqueen(a, K, c) {                                     // ร่างราชินีวิญญาณ: 6 วิ ฝูงโปรยรัศมี 12 ทุกตัวติดเชื้อขั้น 2 และตื่นกลัว · จบ: เหล็กไนแทงตัวแรงสุด เชื้อทุกตัววิวัฒน์ +1
    const S = PLG.queen, p = c.p; a.plgP = c.base; a.pq = { t1: a.now + S.t, tk: 0, pw: c.base, t0: a.now }; a.buff.pqueen = S.t;
    for (const m of a.monsters) if (live(m) && dist(m, p) < S.r) { plgInf(a, m, 2); m.fearT = a.now + S.t; }
    a.events.push({ type: "pqrise", x: p.x, y: p.y, size: 1 });
  },
  egg(a, K, c) { const t = c.tgt && dist(c.tgt, c.p) < 5 ? c.tgt : null, x = t ? t.x : c.p.x + c.fx * 1.6, y = t ? t.y : c.p.y + c.fy * 1.6; c.zone("toxic", x, y, 0.9, 2, 0, { tick: 99, bz: "egg", pw: c.base }); c.ev("summon", x, y, 0.8); },
  chitin(a, K, c) { a.buff.chitin = 5; c.ev("form", c.p.x, c.p.y, 1.5); K.say(a, c.p.x, c.p.y - 2.2, "เปลือกไคติน", "#c8ff9a"); },
  locust(a, K, c) {
    const t = c.tgt && dist(c.tgt, c.p) < 9 ? c.tgt : null; if (!t) return c.fail("ไม่มีเป้าหมาย");
    c.zone("toxic", t.x, t.y, 2.5, 6, c.base * 1.1, { bz: "swarm", tgt: t }); c.ev("toxic", t.x, t.y, 2.5); K.say(a, t.x, t.y - 2.2, "ฝูงตั๊กแตน!", "#c8ff9a");
  },
  hiveswap(a, K, c) {
    const p = c.p, bs = a.allies.filter(u => isBug(u) && u.hp > 0);
    if (!bs.length) { for (let k = 0; k < 2; k++) bug(a, K, p.x + c.fx * 1.4 + (k - 0.5) * 0.9, p.y + c.fy * 1.4, 20); c.ev("summon", p.x + c.fx * 1.4, p.y + c.fy * 1.4, 1); return; }   // ไม่มีแมลง: วางแมลง 2 ตัวแทน
    const ref = c.tgt || p, b = bs.sort((x, y) => dist(x, ref) - dist(y, ref))[0], x = p.x, y = p.y;
    K.sweep(a, x, y, 3, c.base * 1.5); for (const m of a.monsters) if (live(m) && dist(m, { x, y }) < 3.2) infect(a, m, 6); c.ev("poison", x, y, 3);      // ระเบิดพิษที่จุดเดิม
    c.ev("toxic", x, y, 1); p.x = b.x; p.y = b.y; b.x = x; b.y = y; c.ev("toxic", p.x, p.y, 1.2);
    for (const u of bs) u.hp = Math.min(u.max, u.hp + u.max * 0.5);
  },
  queen(a, K, c) {
    const p = c.p, u = K.addAlly(a, "spiderq", "ราชินีรัง", p.x + c.fx * 1.6, p.y + c.fy * 1.6, Math.round(K.maxHp(a, p) * 1.5), K.power(a, p) * 1.2, 2.4, 30, BUG);
    u.queen = 1; u.eggT = 1; c.ev("summon", u.x, u.y, 2); K.say(a, u.x, u.y - 2.8, "ราชินีตื่น!", "#c8ff9a");
  },
  /* ---------- เอลฟ์น้ำแข็ง ---------- */
  shatter(a, K, c) {                                    // ทุบผลึก: ตัวที่แข็งอยู่แตกออก (หลุดจากน้ำแข็ง) เศษน้ำแข็งกระเด็นโดนตัวข้าง ๆ (ตัวละครั้ง) · ตัวที่ไม่แข็งโดนเบากว่า
    const fs = c.foes(3.2); if (!fs.length) return c.fail("ไม่มีศัตรูอยู่ใกล้"); const fz = fs.filter(m => m.frozen > 0 && !m.pvp), hs = new Set(fz);
    for (const m of fs) K.hit(a, m, c.base * (m.frozen > 0 && !m.pvp ? SHATTER_K : 1.2), 0, 0);
    a.proc = true; for (const m of fz) { m.frozen = 0; c.ev("frost", m.x, m.y, 1.6); for (const o of a.monsters) if (!hs.has(o) && live(o) && dist(o, m) < 2.2) { hs.add(o); K.hit(a, o, c.base * 0.6, 0, 0); } } a.proc = false;
    c.ev("nova", c.p.x, c.p.y, 3.2); if (fz.length) K.say(a, c.p.x, c.p.y - 2.6, `ผลึกแตก ${fz.length}`, "#c8f0ff");
  },
  icewall(a, K, c) {                                    // กำแพงน้ำแข็ง: วงเล็ก 6 วงเรียงเป็นแนวขวางหน้าห่างตัว 2.5 ช่อง (ที่เห็น) · วงแรกคุมทั้งแนว (ZONE.icewall)
    const p = c.p, cx = p.x + c.fx * 2.5, cy = p.y + c.fy * 2.5, nx = -c.fy, ny = c.fx, L = { x1: cx - nx * 2.5, y1: cy - ny * 2.5, x2: cx + nx * 2.5, y2: cy + ny * 2.5 };
    for (let k = 0; k < 6; k++) { const x = cx + nx * (k - 2.5), y = cy + ny * (k - 2.5); c.zone("frost", x, y, 0.75, 6, 0, k ? { tick: 99 } : { tick: 99, bz: "icewall", wl: L, pw: c.base }); c.ev("spikes", x, y, 1); }
    K.say(a, cx, cy - 2.4, "กำแพงน้ำแข็ง", "#bfeaff");
  },
  snowstep(a, K, c) {                                   // ก้าวเกล็ดหิมะ: วาร์ป 5 ช่อง ทิ้งลานน้ำแข็งลื่นที่จุดเดิม (ZONE.snowstep)
    const p = c.p, ox = p.x, oy = p.y, [ux, uy] = iceDir(a, c); if (!iceBlink(a, K, p, ux, uy, 5 * c.rk)) return c.fail("วาร์ปไปทางนั้นไม่ได้");
    a.evadeT = Math.max(a.evadeT || 0, a.now + 0.25); c.zone("frost", ox, oy, 2.4, 5, c.base * 0.35, { slow: true, bz: "snowstep" }); c.ev("frost", ox, oy, 2); c.ev("dash", ox, oy); c.ev("frost", p.x, p.y, 1.2);
  },
  frostarmor(a, K, c) { const p = c.p; a.fsh = Math.max(a.buff.frostarmor > 0 ? a.fsh || 0 : 0, K.maxHp(a, p) * 0.2); a.buff.frostarmor = 10; c.ev("frost", p.x, p.y, 1.6); c.ev("form", p.x, p.y, 1.4); K.say(a, p.x, p.y - 2.4, "เกราะน้ำค้างแข็ง", "#bfeaff"); },   // โล่แยกของตัวเอง (ดู RACE.ice.hurt)
  iceage(a, K, c) { const p = c.p; c.zone("frost", p.x, p.y, 8, 6, 0, { tick: 99, bz: "iceage", pw: c.base, pk: 0 }); c.ev("nova", p.x, p.y, 8); K.say(a, p.x, p.y - 2.8, "ยุคน้ำแข็ง!", "#bfeaff"); },
  ancient(a, K, c) {                                    // บรรพชนตื่น: ยักษ์น้ำแข็ง 30 วิ ตัวใหญ่ ทุบพื้นแช่แข็งเป็นวงทุก 3 วิ (ดู RACE.ice.tick)
    const p = c.p, u = K.addAlly(a, "golem", "ยักษ์น้ำแข็งบรรพชน", p.x + c.fx * 1.6, p.y + c.fy * 1.6, Math.round(K.maxHp(a, p) * 2), K.power(a, p) * 1.2, 2.6, 30, null);
    u.anc = 1; u.ancT = 0.5; u.pw = c.base; u.sc = 1.45; c.ev("spikes", u.x, u.y, 2.5); c.ev("nova", u.x, u.y, 3.5); K.say(a, u.x, u.y - 3.4, "บรรพชนตื่น!", "#bfeaff");
  },
  /* ---------- เผ่ามังกร (ท่าที่ไม่ควรร่ายซ้ำเองจากเสียงก้อง: a.echoing คืน false เงียบ ๆ) ---------- */
  dclaw(a, K, c) {                                      // พุ่งตะปบ 3 จังหวะ กายภาพล้วน (ร่างคนของมังกรปกติกายภาพ 0.6 ตาม NAT_PH) · จังหวะสุดท้ายเกราะแตก 6 วิ
    const p = c.p, t = K.nearest(a, 4); if (!t) return c.fail("เข้าใกล้เป้าหมายก่อน");
    for (let k = 0; k < 8 && dist(t, p) > 2; k++) { const d = dist(t, p), x = p.x, y = p.y; K.moveBy(a, p, (t.x - p.x) / d * 0.2, (t.y - p.y) / d * 0.2); if (x === p.x && y === p.y) break; }   // ก้าวพุ่งเข้าหาเป้าไม่เกิน 1.6 ช่อง
    const pw = c.base * 0.6 * K.power(a, p, 1) / Math.max(1e-6, K.power(a, p, 0.6));
    for (let k = 0; k < 3; k++) a.seq.push({ t: 0.15 * k, cx: a.ctx, f: () => {                // ตะปบไม่ผลักศัตรูออก จะได้โดนครบ 3 จังหวะ
      const h = a.hero, o = t.hp > 0 ? t : h && K.nearest(a, 3.2); if (!h || !o || dist(o, h) > 3.6) return;
      const dir = Math.atan2(o.y - h.y, o.x - h.x), R = 2.8 * ((a.ctx && a.ctx.rk) || 1);
      for (const m of a.monsters) { if (!(m.hp > 0)) continue; let da = Math.atan2(m.y - h.y, m.x - h.x) - dir; da = Math.atan2(Math.sin(da), Math.cos(da));
        if (m !== o && (dist(m, h) > R + 0.4 || Math.abs(da) > 0.7)) continue; K.hit(a, m, pw, 0, 0); if (k === 2 && live(m)) m.dArm = a.now + 6; }
      a.events.push({ type: "slash", x: o.x, y: o.y - 0.4, ang: dir + (k - 1) * 0.7, size: 1.6 });
    } });
  },
  dwing(a, K, c) {                                      // บินข้ามสิ่งกีดขวาง 6 ช่องไปทางที่เล็ง (มีเป้าทางนั้น: ลงเลยเป้า 1 ช่อง) · ลงพื้นแล้วลมพัดรอบตัว
    if (a.echoing) return false;
    const p = c.p, am = a.aim, ux = am ? am.x : c.fx, uy = am ? am.y : c.fy, t = c.tgt;
    const D = t && (t.x - p.x) * ux + (t.y - p.y) * uy > dist(t, p) * 0.8 ? Math.min(6, dist(t, p) + 1) : 6;
    let L = 0; for (let d = D; d >= 0.5 && !L; d -= 0.25) if (K.walkable(a, p.x + ux * d, p.y + uy * d)) L = d;     // จุดลงไกลสุดที่เป็นพื้น (ข้ามภูเขา น้ำ กำแพง)
    if (!L) return c.fail("ไม่มีที่ลงพื้นทางนั้น");
    c.ev("dash", p.x, p.y); p.x += ux * L; p.y += uy * L; a.face.x = ux; a.face.y = uy; a.mounted = false; a.evadeT = Math.max(a.evadeT || 0, a.now + 0.35);
    K.sweep(a, p.x, p.y, 3, c.base * 1.2); for (const m of c.foes(3.4)) c.knock(m, 10); c.ev("roar", p.x, p.y, 3);
  },
  dboil(a, K, c) {                                      // จ่ายเลือด 10% แทนมานา (ท่านี้ไม่มีขั้นราคามานา) · 10 วิ โจมตี +25% (RACE.dragon.mods) ไฟลุกรอบตัว
    if (a.echoing) return false;
    const p = c.p, mh = K.maxHp(a, p), hp = Math.round(mh * 0.1); if (!(p.hp > hp + 1)) return c.fail("เลือดไม่พอ");
    p.hp -= hp; a.buff.dboil = 10; c.zone("fire", p.x, p.y, 2.4, 10, c.base * 0.3, { bz: "follow" });
    K.say(a, p.x, p.y - 1.2, `-${hp}`, "#ff6a5a"); c.ev("firestorm", p.x, p.y, 2.4); c.ev("form", p.x, p.y, 1.6);
  },
  dgold(a, K, c) {                                      // จ่ายทอง 50 เป็นโล่ 30% ของเลือดเต็ม 12 วิ
    if (a.echoing) return false;
    const p = c.p; if (!((a.bag.gold || 0) >= 50)) return c.fail("ทองไม่พอ ต้องใช้ 50");
    a.bag.gold -= 50; a.shield = Math.max(a.shield > 0 && a.shieldT > a.now ? a.shield : 0, K.maxHp(a, p) * 0.3); a.shieldT = a.now + 12;
    c.ev("form", p.x, p.y, 1.8); K.say(a, p.x, p.y - 2.4, "เกราะทองคำ −50 ทอง", "#ffd24a");
  },
  dsky(a, K, c) {                                       // อัลติ: ฝนไฟวงใหญ่ 6 วิ (ลูกไฟตกทุก 0.3 วิ) · ในวงติดไฟ ศัตรูทั่วไปหวาดกลัว 2 วิ (ZONE.dsky)
    const p = c.p, t = c.tgt && dist(c.tgt, p) < 10 ? c.tgt : null, x = t ? t.x : p.x + c.fx * 4, y = t ? t.y : p.y + c.fy * 4; let b = c.base;
    if (a.form) { const f = a.form; a.form = null; const hb = K.power(a, p, 0.6); a.form = f; b *= hb / Math.max(1e-6, K.power(a, p, 0.8)); }   // ร่างมังกรไม่ทำให้อัลตินี้แรงขึ้น: คิดจากพลังร่างคน
    c.zone("meteor", x, y, 6, 6, b * 3.5, { bz: "dsky", pw: b * 0.3 }); c.ev("firestorm", x, y, 6); K.say(a, x, y - 3.2, "ฟ้าเพลิงมังกร!", "#ff7a3c");
  },
  dheart(a, K, c) {                                     // อัลติ: 20 วิ ร่างมังกรไม่กินมานา (RACE.dragon.drain) ตีแรงขึ้น 25% ตัวใหญ่ขึ้น · แปลงร่างให้ทันที
    if (a.echoing) return false;
    const p = c.p; a.buff.dheart = 20;
    if (!a.form && !a.swim && K.formOpen(a.bag, p.nation)) { a.form = "dragon"; a.formCd = 2; a.mounted = false; c.ev("form", p.x, p.y, 2.5); }
    c.ev("firestorm", p.x, p.y, 3); K.say(a, p.x, p.y - 2.8, "หัวใจมังกรเฒ่า!", "#ffd24a");
  },
  dtail(a, K, c) { const p = c.p; c.zone("fire", p.x, p.y, 3.5, 3, c.base * 0.9, { bz: "dtail" }); c.ev("roar", p.x, p.y, 3.5); },   // ร่างมังกร: พายุหาง 3 วิ ดึงเข้ากลาง (ZONE.dtail)
  droar(a, K, c) {                                      // ร่างมังกร: ศัตรูทั้งจอมึน 1.5 วิ · บอสมึน 40% แต่ง้างท่าช้าลงครึ่งหนึ่ง 5 วิ (RACE.dragon.tick)
    const p = c.p; let n = 0;
    for (const m of c.foes(13)) { if (m.pvp) continue; const big = !!(m.beast || m.inst || K.isBoss(m)); m.cc = Math.max(m.cc || 0, 1.5 * (big ? 0.4 : 1)); m.wind = 0; if (big) m.dWind = a.dWind = a.now + 5; n++; }
    if (!n) return c.fail("ไม่มีศัตรูในระยะ");
    c.ev("roar", p.x, p.y, 9); c.ev("quake", p.x, p.y, 5);
  },
  /* ---------- เผ่ามังกร (รอบ 4 · ราชามังกร) ---------- */
  dking(a, K, c) {                                      // กรงเล็บราชามังกร: พุ่งเข้าหาเป้า แล้วตะปบ 3 รอยเป็นวงหน้า
    const C = DRAGON.claw, p = c.p, t = K.nearest(a, C.range) || c.tgt;
    let dir = c.dir;
    if (t) { dir = Math.atan2(t.y - p.y, t.x - p.x); for (let k = 0; k < C.dash / 0.2 && dist(t, p) > 1.6; k++) { const d = dist(t, p), x = p.x, y = p.y; K.moveBy(a, p, (t.x - p.x) / d * 0.2, (t.y - p.y) / d * 0.2); if (x === p.x && y === p.y) break; } c.ev("dash", p.x, p.y); }
    const base = c.base, cx = a.ctx;
    for (let k = 0; k < C.n; k++) a.seq.push({ t: C.gap * k, cx, f: () => {
      const h = a.hero; if (!h) return; const o = t && t.hp > 0 ? t : null, d = o ? Math.atan2(o.y - h.y, o.x - h.x) : dir, R = C.r * c.rk;
      K.sweep(a, h.x, h.y, R, base * C.k, d, C.arc);
      a.events.push({ type: "dclawx", x: h.x + Math.cos(d) * 1.3, y: h.y - 0.4 + Math.sin(d) * 1.3, size: 1, ang: d, o: { k } });
    } });
  },
  dbreath(a, K, c) {                                    // ลมหายใจทำลายล้าง: พ่นเพลิงเป็นกรวย ตัวที่โดนเกราะหลอม 5 วิ (รับดาเมจเพิ่ม 15%)
    const B = DRAGON.breath, p = c.p, t = c.tgt && dist(c.tgt, p) < B.len + 1 ? c.tgt : null, dir = t ? Math.atan2(t.y - p.y, t.x - p.x) : c.dir, L = B.len * c.rk;
    K.sweep(a, p.x, p.y, L, c.base * B.k, dir, B.arc);
    for (const m of c.foes(L + 0.5)) if (live(m) && inArc(m, p, dir, B.arc + 0.1)) m.dArm = Math.max(m.dArm || 0, a.now + B.arm);
    const mx = p.x + Math.cos(dir) * 0.35, my = p.y - 1.45 + Math.sin(dir) * 0.25;   // พ่นจากปาก (หัวสูงราว 1.5 ช่องจากเท้า)
    a.events.push({ type: "dbreath", x: mx, y: my, size: L * 0.88, ang: dir }, { type: "dblast", x: mx, y: my, size: 1, ang: dir, o: { len: L * 16 } });   // ไฟกรวย (fire-breath ย่อขยายตามระยะ) + ชั้นเสริมให้ดุ
  },
  dfear(a, K, c) {                                      // ความหวาดกลัวแห่งมังกร: ศัตรูรอบตัวขยับไม่ได้ 1.5 วิ · บอสช้าลง 3 วิ · แล้วยิงลำไฟยาว 30 ช่อง (ง้างท่าช้าลงด้วย)
    const F = DRAGON.fear, p = c.p, R = F.r * c.rk; let n = 0;
    for (const m of c.foes(R)) { if (m.pvp || !(m.hp > 0)) continue; n++;
      if (m.beast || m.inst || K.isBoss(m)) { m.slow = Math.max(m.slow || 0, F.boss); m.dWind = a.dWind = Math.max(a.dWind || 0, a.now + F.boss); }
      else { m.cc = Math.max(m.cc || 0, F.t); m.wind = 0; m.kx = m.ky = 0; m.dFear = a.now + F.t; } }
    a.events.push({ type: "dfear", x: p.x, y: p.y, size: 1, o: { r: R * 16 } }); K.say(a, p.x, p.y - 2.6, n ? "ก้มหัวลง!" : "ความหวาดกลัวแห่งมังกร", "#ff4a3a");
    // แล้วยิงลำไฟออกจากปากเป็นทางยาว: เล็งตัวที่ใกล้สุดในระยะ (หรือทางที่หัน) · ลำไฟพุ่งถึงปลายใน 0.22 วิ ตัวที่โดนรับดาเมจครั้งเดียว
    const Bm = F.beam, t = K.nearest(a, Bm.len) || c.tgt, dir = t ? Math.atan2(t.y - p.y, t.x - p.x) : c.dir, ux = Math.cos(dir), uy = Math.sin(dir), cx = a.ctx, base = c.base, hitS = new Set(), seg = 2, N = Math.round(Bm.len / seg);
    a.seq.push({ t: Bm.at, cx, f: () => { const h = a.hero; if (!h) return; a.dbx = h.x; a.dby = h.y; a.events.push({ type: "dbeam", x: h.x + ux * 0.35, y: h.y - 1.45 + uy * 0.25, size: 1, ang: dir, o: { len: Bm.len * 16 } }); } });
    for (let k = 1; k <= N; k++) a.seq.push({ t: Bm.at + Bm.go * k / N, cx, f: () => {
      const ox = a.dbx ?? p.x, oy = a.dby ?? p.y, sx = ox + ux * k * seg, sy = oy + uy * k * seg;
      for (const m of a.monsters) { if (!(m.hp > 0) || m.pyl || hitS.has(m)) continue; const dx = m.x - ox, dy = m.y - oy, al = dx * ux + dy * uy;
        if (al < (k - 1) * seg - 0.5 || al > k * seg + 0.5 || Math.abs(dx * -uy + dy * ux) > Bm.w) continue; hitS.add(m); K.hit(a, m, base * Bm.k, ux, uy); }
      if (k === N) K.sweep(a, sx, sy, 2.5, base * Bm.k * 0.5);
    } });
  },
  dsclaw(a, K, c) {                                     // คำรามราชามังกร: สลายอสูรอัญเชิญทั้งหมดในรัศมี 35 · ศัตรูสตั้น 3 วิ (บอส 1.5 · ผู้เล่น 1.5) · ยืนนิ่งยิงลำไฟยาว 35 หมุนรอบตัว 1 รอบ
    const S = DRAGON.roar, p = c.p, R = S.r * c.rk, Bm = S.beam, base = c.base, cx = a.ctx, hitS = new Set(), ox = p.x, oy = p.y;
    const gone = K.roarSums(a, p.x, p.y, R); let n = 0;
    for (const m of c.foes(S.r)) { if (m.pvp) { m.pvpRoar = [+p.x.toFixed(1), +p.y.toFixed(1), R]; n++; continue; }
      const big = m.beast || m.inst || K.isBoss(m); m.cc = Math.max(m.cc || 0, big ? S.boss : S.t); m.wind = 0; m.kx = m.ky = 0; m.dFear = a.now + (big ? S.boss : S.t); n++; }
    a.rootT = a.now + Bm.at + Bm.spin + 0.1;                                  // ยืนนิ่งจนลำไฟหมุนครบรอบ
    a.events.push({ type: "dfear", x: p.x, y: p.y, size: 1, o: { r: 130 } }, { type: "droar", x: p.x, y: p.y, size: 4, o: { r: 140 } });
    K.say(a, p.x, p.y - 2.6, gone ? `คำรามราชามังกร! สลายอสูร ${gone} ตน` : "คำรามราชามังกร!", "#ff4a3a");
    const t0 = K.nearest(a, Bm.len) || c.tgt, d0 = t0 ? Math.atan2(t0.y - oy, t0.x - ox) : c.dir, W = Math.PI * 2 / Bm.spin;
    a.seq.push({ t: Bm.at, cx, f: () => { a.events.push({ type: "dspin", x: ox + Math.cos(d0) * 0.35, y: oy - 1.45 + Math.sin(d0) * 0.25, size: 1.2, ang: d0, o: { len: Bm.len * 16 / 1.2, spin: W, on: Bm.spin } }); } });
    for (let k = 1; k <= Bm.n; k++) a.seq.push({ t: Bm.at + Bm.spin * k / Bm.n, cx, f: () => {     // ลำไฟกวาดผ่านส่วนโค้งช่วงนี้: โดนตัวละครั้งเดียว
      const A0 = d0 + Math.PI * 2 * (k - 1) / Bm.n, A1 = d0 + Math.PI * 2 * k / Bm.n, ux = Math.cos(A1), uy = Math.sin(A1);
      for (const m of a.monsters) { if (!(m.hp > 0) || m.pyl || hitS.has(m)) continue; const dx = m.x - ox, dy = m.y - oy, r = Math.hypot(dx, dy); if (r > Bm.len + 0.5) continue;
        let da = Math.atan2(dy, dx) - A0; da -= Math.floor(da / (Math.PI * 2)) * Math.PI * 2;
        if (da > A1 - A0 && !(dx * ux + dy * uy > 0 && Math.abs(dx * -uy + dy * ux) < Bm.w)) continue; hitS.add(m); K.hit(a, m, base * Bm.k, dx / (r || 1), dy / (r || 1)); }
    } });
  },
  dheaven(a, K, c) {                                    // อัลติ มังกรผู้ทำลายสวรรค์: ร่างวิญญาณมังกรยักษ์ปรากฏ แล้วพ่นลมหายใจกวาดแนวยาว 3 รอบ (ซ้าย→ขวา) เกราะหลอมทุกตัวที่โดน
    const U = DRAGON.ult, p = c.p, t = c.tgt && dist(c.tgt, p) < U.len ? c.tgt : null, dir = t ? Math.atan2(t.y - p.y, t.x - p.x) : c.dir, cx = a.ctx, base = c.base, ox = p.x, oy = p.y;
    for (let k = 0; k < U.n; k++) a.seq.push({ t: U.rise + U.sweep * (k + 0.5) / U.n, cx, f: () => {
      const d = dir + U.arc * ((k + 0.5) / U.n * 2 - 1), ux = Math.cos(d), uy = Math.sin(d);
      for (const m of a.monsters) { if (!(m.hp > 0) || m.pyl) continue; const dx = m.x - ox, dy = m.y - oy, along = dx * ux + dy * uy; if (along < 0 || along > U.len) continue;
        if (Math.abs(dx * -uy + dy * ux) > U.w) continue; K.hit(a, m, base * U.k, ux, uy); if (live(m)) m.dArm = Math.max(m.dArm || 0, a.now + DRAGON.breath.arm); }
      if (k === U.n - 1) for (let s = 4; s <= U.len; s += 4) { const sx = ox + Math.cos(dir) * s, sy = oy + Math.sin(dir) * s; a.zones.push({ type: "fire", x: sx, y: sy, r: U.land, life: U.landT, max: U.landT, dps: base * U.landK, tick: 0 }); K.scorch(a, sx, sy, U.land, base * 2); }
    } });
    a.events.push({ type: "dheaven", x: p.x, y: p.y - 0.6, size: 0.62, ang: dir, o: { len: U.len * 16 / 0.62 } });   // ภาพย่อ 0.62 ให้หัวมังกรอยู่ในจอ (len คิดเป็นพิกเซลก่อนย่อ) K.say(a, p.x, p.y - 3, "มังกรผู้ทำลายสวรรค์!", "#ff4a3a");
  },
  /* ---------- อสูรเพลิง (สายจอมเวทไฟ) ---------- */
  fspear(a, K, c) {                                     // หอกเพลิง: หอกไฟพุ่งตรง ทะลุทุกตัว (ติดไฟจากสถานะประจำสาย)
    const S = FIRE.spear, p = c.p, t = c.tgt && dist(c.tgt, p) < S.range ? c.tgt : null, dir = t ? Math.atan2(t.y - p.y, t.x - p.x) : c.dir, ux = Math.cos(dir), uy = Math.sin(dir);
    a.shots.push({ x: p.x + ux * 0.6, y: p.y - 0.4 + uy * 0.6, vx: ux * S.speed, vy: uy * S.speed, life: S.range / S.speed, dmg: c.base * S.k, splash: 0, kind: "fspear", big: 1, pierce: new Set(), cx: a.ctx, hfx: "fhit", hfs: 1 });
    c.ev("fcast", p.x + ux * 0.5, p.y - 0.4 + uy * 0.5, 1, dir);
  },
  fbarrage(a, K, c) {                                   // ห่าหอกเพลิง: หอก 6 เล่มลอยหลังตัว แล้วยิงทีละเล่ม ไล่ศัตรูในระยะเรียงตามความใกล้ (วนซ้ำถ้าศัตรูน้อยกว่าหอก)
    const V = FIRE.volley, p = c.p, fx = c.fx, fy = c.fy, ts = c.foes(V.range).sort((x, y) => dist(x, p) - dist(y, p));
    for (let k = 0; k < V.n; k++) {
      const [b, l] = V.slot[k], ox = -fx * b - fy * l, oy = -fy * b + fx * l, o = V.order[k], tg = ts.length ? ts[o % ts.length] : null, h = V.form + o * V.gap;
      a.shots.push({ x: p.x + ox, y: p.y - 0.4 + oy, vx: 0, vy: 0, life: 9, dmg: c.base * V.k, splash: 0, kind: "fspear", hold: h, h0: h, ox, oy, ang: c.dir, tg, tx: p.x + fx * V.range, ty: p.y - 0.4 + fy * V.range, cx: a.ctx, hfx: "fhit", hfs: 0.7 });
    }
    c.ev("fhalo", p.x - fx * 0.9, p.y - 0.9, 1);
  },
  fprison(a, K, c) {                                    // คุกเพลิง: กำแพงไฟวงกลมรอบเป้า ศัตรูในวงหนีไม่ได้ (ดู ZONE.prison) ไฟเผาทุกวินาที
    const Q = FIRE.prison, p = c.p, t = K.nearest(a, Q.range) || c.tgt, x = t ? t.x : p.x + c.fx * 4, y = t ? t.y : p.y + c.fy * 4, r = Q.r * c.rk;
    const ids = a.monsters.filter(m => m.hp > 0 && !m.pyl && Math.hypot(m.x - x, m.y - y) < r && !(K.isBoss(m) || iceBig(m)));
    K.sweep(a, x, y, Q.r, c.base * Q.hit);
    c.zone("fire", x, y, r, Q.t, c.base * Q.dps, { bz: "prison", ids, cx: a.ctx });
    a.events.push({ type: "fprison", x, y, size: 1, o: { r: r * 16, t: Q.t } }); K.say(a, x, y - r - 0.6, "คุกเพลิง!", "#ffb070");
  },
  frain(a, K, c) {                                      // ฝนเพลิง: วงลูกไฟตก (ใช้วง meteor) แล้วทิ้งพื้นไฟลุก
    const R = FIRE.rain, p = c.p, t = K.nearest(a, R.range) || c.tgt, x = t ? t.x : p.x + c.fx * 5, y = t ? t.y : p.y + c.fy * 5;
    c.zone("meteor", x, y, R.r, R.t, c.base * R.k, { cx: a.ctx, fx: "fdrop" });
    c.zone("fire", x, y, R.land, R.landT, c.base * R.landK);
    K.scorch(a, x, y, R.r, c.base * 2); c.ev("frain", x, y, R.r);
  },
  fdragon(a, K, c) {                                    // มังกรเพลิงสวรรค์: ลำแสงไฟยาว 25 ช่อง กว้าง 4 ลากทุกตัวในลำ (บอสด้วย) ไปกองที่ปลายลำ แล้วระเบิดใหญ่รัศมี 5
    const D = FIRE.dragon, p = c.p, t = c.tgt && dist(c.tgt, p) < D.len ? c.tgt : null, dir = t ? Math.atan2(t.y - p.y, t.x - p.x) : c.dir, ux = Math.cos(dir), uy = Math.sin(dir), cx = a.ctx;
    const ox = p.x, oy = p.y, ex = ox + ux * D.len, ey = oy + uy * D.len, hitS = new Set(), base = c.base, w = D.w * c.rk, n = Math.round(D.dur / D.tick);
    for (let k = 1; k <= n; k++) a.seq.push({ t: k * D.tick, cx, f: () => {
      for (const m of a.monsters) { if (!(m.hp > 0) || m.pyl) continue; const dx = m.x - ox, dy = m.y - oy, al = dx * ux + dy * uy, lat = dy * ux - dx * uy;
        if (al < -0.5 || al > D.len + 0.5 || Math.abs(lat) > w) continue;
        if (!hitS.has(m)) { hitS.add(m); K.hit(a, m, base * D.k, ux, uy); }
        if (m.hp > 0 && !m.pvp) { const na = Math.min(D.len, al + D.pull * D.tick), nl = lat * 0.7; K.moveBy(a, m, ox + ux * na - uy * nl - m.x, oy + uy * na + ux * nl - m.y); m.kx = m.ky = 0; } }
    } });
    a.seq.push({ t: D.dur + 0.1, cx, f: () => {
      K.sweep(a, ex, ey, D.boom, base * D.boomK); a.zones.push({ type: "fire", x: ex, y: ey, r: D.land, life: D.landT, max: D.landT, dps: base * D.landK, tick: 0 });
      K.scorch(a, ex, ey, D.boom, base * 3); a.events.push({ type: "firestorm", x: ex, y: ey, size: D.boom }); a.events.push({ type: "form", x: ex, y: ey, size: 2 });
    } });
    a.events.push({ type: "fdragon", x: p.x, y: p.y - 0.6, size: 1, ang: dir, o: { len: D.len * 16 } }); K.say(a, p.x, p.y - 2.8, "มังกรเพลิงสวรรค์!", "#ff7a3c");
  },
  /* ---------- อสูรเพลิง ---------- */
  hammer(a, K, c) {                                     // ค้อนเตาหลอม: ดาเมจกายภาพ (คิดจากค่าพลังแทนสติปัญญา) ทุบวงหน้า กระเด็น ทิ้งเหล็กหลอม 4 วิ
    const p = c.p, pw = c.base * K.power(a, p, 1) / Math.max(1e-9, K.power(a, p, (NAT_PH[p.nation] || [1])[0])), x = p.x + c.fx * 1.4, y = p.y + c.fy * 1.4;
    K.sweep(a, p.x, p.y, 3.4, pw * HAMMER_K, c.dir, 1.05); for (const m of c.foes(3.8)) if (inArc(m, p, c.dir, 1.05)) c.knock(m, 10);
    c.zone("fire", x, y, 1.8, 4, pw * HAMMER_Z); c.ev("quake", x, y, 2.4); c.ev("blast", x, y, 1.6);
  },
  firewall(a, K, c) {                                   // กำแพงเพลิง: ไฟ 7 ท่อนเรียงขวางหน้าเป้า 6 วิ (ท่อนที่ซ้อนกันใช้ตัวนับร่วม ดู ZONE.wall)
    const t = c.tgt && dist(c.tgt, c.p) < 8 ? c.tgt : null, x = t ? t.x : c.p.x + c.fx * 3, y = t ? t.y : c.p.y + c.fy * 3, w = { hit: new Map(), burn: c.base * WALL_BURN };
    for (let k = -3; k <= 3; k++) { const sx = x - c.fy * k, sy = y + c.fx * k; c.zone("fire", sx, sy, 0.8, 6, c.base * WALL_K, { tick: 99, bz: "wall", w }); c.ev("blast", sx, sy, 1); }
    c.ev("firestorm", x, y, 2); K.say(a, x, y - 2.2, "กำแพงเพลิง!", "#ffb070");
  },
  vent(a, K, c) {                                       // ระบายเตา: ระเบิดรอบตัวตามความร้อนที่มี แล้วเตาเย็นเหลือ 0 (หลอมละลายอยู่ก็ดับ) · เสียงก้องใช้ความร้อนของครั้งจริง
    const p = c.p, h = a.echoing ? a.ventH || 0 : a.heat || 0, R = 3.2; if (!a.echoing) { a.ventH = h; cool(a); }
    K.sweep(a, p.x, p.y, R, c.base * (VENT_0 + VENT_K * h)); c.ev("firestorm", p.x, p.y, R); c.ev("blast", p.x, p.y, R); K.say(a, p.x, p.y - 2.6, `ระบายเตา ${Math.round(h)}!`, "#ffb070");
  },
  bellows(a, K, c) {                                    // สูบลมเตา: ดูดไฟบนพื้นของเรารอบตัวเข้าร่าง คืนมานา 15% (ความร้อน +30 ได้ตอนร่ายสำเร็จ ดู RACE.fire.cast)
    if (a.echoing) return false;
    const p = c.p, fs = a.zones.filter(z => z.type === "fire" && dist(z, p) < 6 * c.rk); if (!fs.length) return c.fail("ไม่มีไฟบนพื้นให้ดูด");
    for (const z of fs) { a.zones.splice(a.zones.indexOf(z), 1); if (a.events.length < 50) a.events.push({ type: "blast", x: z.x, y: z.y, size: 0.8 }); }
    const g = Math.round(mpBase(p.lvl) * BELLOWS_MP); mana(a, BELLOWS_MP); c.ev("drain", p.x, p.y, 2.5); K.say(a, p.x, p.y - 2.4, `สูบลมเตา +${g} มานา`, "#7fb8ff");
  },
  brand(a, K, c) {                                      // ตีตราเหล็กร้อน: 8 วิ ไฟทุกชนิดเผาแรงขึ้น 50% ตายแล้วระเบิดลามไฟ (ดู RACE.fire)
    const t = c.tgt && dist(c.tgt, c.p) < 9 ? c.tgt : null; if (!t) return c.fail("ไม่มีเป้าหมาย");
    if (!t.pvp && !t.pyl) { t.brandT = a.now + BRAND_T; t.brandP = c.base; }
    K.hit(a, t, c.base * BRAND_HIT, 0, 0); c.ev("crit", t.x, t.y - 0.4, 1.3, c.dir); c.ev("blast", t.x, t.y, 1); K.say(a, t.x, t.y - 2.3, "ตีตราเหล็กร้อน!", "#ff9a4a");
  },
  lavaform(a, K, c) {                                   // ร่างลาวา: 15 วิ ยักษ์ลาวา ปะทุตอนแปลง เดินทิ้งลาวา ตีติดไฟ ความร้อนค้าง 80–99 (ดู RACE.fire)
    if (a.echoing) return false;
    const p = c.p; a.buff.lava = LAVA_T; a.lavaP = c.base; a.lavaW = { hit: new Map(), burn: c.base * WALL_BURN }; cool(a); a.heat = LAVA_HEAT;
    K.sweep(a, p.x, p.y, 3.5, c.base * LAVA_BOOM); lava(a, p.x, p.y, 1.6); c.ev("firestorm", p.x, p.y, 3.5); c.ev("form", p.x, p.y, 2.4); K.say(a, p.x, p.y - 3, "ร่างลาวา!", "#ff7a2a");
  },
};
export const cast = (a, K, c, type) => { const f = CAST[type || c.sk.type]; return !!f && f(a, K, c) !== false; };

/* ---------- วงพลังของตำรา (z.bz): ทำงานทุกเฟรมก่อนวงทำดาเมจ · คืน true = ลบวงทิ้ง ---------- */
const ZONE = {
  prison(a, K, z) {                                     // คุกเพลิง: ศัตรูที่ติดอยู่ในวงตอนร่ายเดินออกไม่ได้ (ดันกลับเข้าขอบใน) · ตัวที่เดินเข้ามาทีหลังก็ออกไม่ได้
    for (const m of a.monsters) { if (!(m.hp > 0) || m.pyl || m.pvp) continue; const dx = m.x - z.x, dy = m.y - z.y, d = Math.hypot(dx, dy);
      if (d < z.r - 0.5 && !(K.isBoss(m) || iceBig(m)) && !z.ids.includes(m)) z.ids.push(m);
      if (d > z.r - 0.4 && z.ids.includes(m)) { const q = (z.r - 0.4) / (d || 1); m.x = z.x + dx * q; m.y = z.y + dy * q; m.kx = 0; m.ky = 0; } }
  },
  fog(a, K, z, dt) {                                    // หมอกสุสาน: ทหารกระดูกฟื้นเลือด · ศัตรูฟื้นเลือดไม่ได้
    for (const u of a.allies) if (undead(u) && u.hp < u.max && dist(u, z) < z.r) u.hp = Math.min(u.max, u.hp + u.max * 0.04 * dt);
    for (const m of a.monsters) if (live(m) && dist(m, z) < z.r) { if (m.fogT > a.now && m.hp > m.fogHp) m.hp = m.fogHp; m.fogHp = m.hp; m.fogT = a.now + 0.25; }
  },
  follow(a, K, z) { const h = a.hero; if (h) { z.x = h.x; z.y = h.y; } },
  infect(a, K, z) { for (const m of a.monsters) if (live(m) && dist(m, z) < z.r) infect(a, m, 6); },
  egg(a, K, z) {
    const p = a.hero; if (!p) return true;
    if (a.monsters.some(m => live(m) && dist(m, z) < z.r + 0.3)) {           // ศัตรูเหยียบก่อนฟัก: แตกเป็นพิษ
      a.zones.push({ type: "toxic", x: z.x, y: z.y, r: 3, life: 6, max: 6, dps: z.pw * 1, tick: 0, cx: z.cx }); K.sweep(a, z.x, z.y, 3, z.pw * 1.5);
      for (const m of a.monsters) if (live(m) && dist(m, z) < 3.2) infect(a, m, 6); a.events.push({ type: "poison", x: z.x, y: z.y, size: 3 }); return true;
    }
    if (z.life <= 0) { for (let k = 0; k < 3; k++) bug(a, K, z.x + Math.cos(k * 2.1) * 0.6, z.y + Math.sin(k * 2.1) * 0.6, 20); a.events.push({ type: "summon", x: z.x, y: z.y, size: 1 }); return true; }
  },
  swarm(a, K, z, dt) {                                  // ฝูงตั๊กแตน: ไล่ตามเป้า เป้าตายกระโดดไปตัวที่ใกล้ที่สุด
    let t = z.tgt; if (!t || !(t.hp > 0) || !a.monsters.includes(t)) { t = null; let bd = 6; for (const m of a.monsters) if (live(m) && dist(m, z) < bd) { bd = dist(m, z); t = m; } z.tgt = t; }
    if (t) { const d = dist(t, z), s = Math.min(d, 9 * dt); if (d > 0.05) { z.x += (t.x - z.x) / d * s; z.y += (t.y - z.y) / d * s; } }
    if ((z.infT = (z.infT || 0) - dt) <= 0) { z.infT = 1; for (const m of a.monsters) if (live(m) && dist(m, z) < z.r) infect(a, m, 6); }   // ตัวที่อยู่ในฝูงติดเชื้อ
  },
  icewall(a, K, z, dt) {                                // กำแพงน้ำแข็ง (วงแรกคุมทั้งแนว): ศัตรูข้ามไม่ได้ (ดันกลับฝั่งเดิม อ้อมปลายได้ บอสฝ่าได้) · วงเตือนที่ยิงข้ามแนวถูกกัน · ตัวที่ชิดกำแพงช้าลงและเสียเลือด
    const L = z.wl, S = z.side || (z.side = new Map()), ln = Math.hypot(L.x2 - L.x1, L.y2 - L.y1) || 1, nx = -(L.y2 - L.y1) / ln, ny = (L.x2 - L.x1) / ln;
    z.hk = (z.hk || 0) - dt; const tk = z.hk <= 0; if (tk) z.hk = 0.5;
    for (const m of a.monsters) {
      if (!live(m) || iceBig(m) || K.isBoss(m)) continue; const q = iceQ(L, m), d = Math.hypot(m.x - q.x, m.y - q.y), s = iceSide(L, m.x, m.y);
      if (d >= ICEWALL_T) { if (s) S.set(m, s); continue; }
      const s0 = S.get(m) || s || 1, end = (q.t <= 0 || q.t >= 1) && d > 0.05, ux = end ? (m.x - q.x) / d : nx * s0, uy = end ? (m.y - q.y) / d : ny * s0;
      K.moveBy(a, m, q.x + ux * ICEWALL_T - m.x, q.y + uy * ICEWALL_T - m.y);
      if (tk) { m.slow = 0.6; K.hit(a, m, z.pw * 0.2, 0, 0); }
    }
    for (let i = a.hazards.length - 1; i >= 0; i--) { const h = a.hazards[i], o = h.m; if (h.wz || h.goal || h.big || h.vol !== undefined) continue; h.wz = 1; if (!o || o.x === undefined || !iceCross(L, o, h)) continue;
      a.hazards.splice(i, 1); const q = iceQ(L, h); a.events.push({ type: "frost", x: q.x, y: q.y, size: 1.2 }); if (!(z.sayT > a.now)) { z.sayT = a.now + 1; K.say(a, q.x, q.y - 1.6, "กำแพงกัน!", "#bfeaff"); } }
  },
  snowstep(a, K, z, dt) {                               // ลานน้ำแข็งจากก้าวเกล็ดหิมะ: ศัตรูในวงลื่นไถลไปทางสุ่มเป็นพัก ๆ (บอสไม่ลื่น)
    z.sk = (z.sk || 0) - dt; if (z.sk > 0) return; z.sk = 0.6;
    for (const m of a.monsters) if (live(m) && !iceBig(m) && !K.isBoss(m) && dist(m, z) < z.r && !(m.kx || m.ky)) { const an = a.rand() * 6.283; m.kx = Math.cos(an) * 5; m.ky = Math.sin(an) * 5; }
  },
  iceage(a, K, z, dt) {                                 // ยุคน้ำแข็ง: วงตามตัว แช่แข็งทุกตัวในวงแล้วตีซ้ำ ทุก 2 วิ (3 ครั้ง) · ตัวที่แข็งในวงรับดาเมจ 2 เท่า (ดู RACE.ice.hit)
    const h = a.hero; if (h) { z.x = h.x; z.y = h.y; }
    z.pt = (z.pt || 0) - dt; if (z.pt > 0 || z.pk >= 3) return; z.pt = 2; z.pk++;
    const ms = a.monsters.filter(m => live(m) && dist(m, z) < z.r); for (const m of ms) K.freeze(m, 1.8); for (const m of ms) K.hit(a, m, z.pw * ICEAGE_K, 0, 0);
    a.events.push({ type: "nova", x: z.x, y: z.y, size: z.r }, { type: "spikes", x: z.x, y: z.y, size: 4 });
  },
  /* ---------- เผ่ามังกร ---------- */
  dsky(a, K, z) {                                       // ฟ้าเพลิงมังกร: ในวงติดไฟ (เผาทุก 1 วิ) · ศัตรูทั่วไปหวาดกลัว 2 วิ ครั้งเดียวต่อตัว
    const fr = z.fr || (z.fr = new Set());
    for (const m of a.monsters) { if (!live(m) || dist(m, z) > z.r) continue;
      if (!m.dot || m.dot.t < 0.3) m.dot = { t: 3, tk: 1, d: z.pw };
      if (!fr.has(m)) { fr.add(m); if (!m.beast && !m.inst && !K.isBoss(m)) m.fear = Math.max(m.fear || 0, 2); } }
  },
  dtail(a, K, z, dt) {                                  // หางพายุ: ตามตัวเรา ดึงศัตรูทั่วไปเข้ากลาง (บอสไม่ขยับ)
    const h = a.hero; if (!h) return true; z.x = h.x; z.y = h.y;
    for (const m of a.monsters) { if (!live(m) || m.beast || m.inst || K.isBoss(m)) continue; const d = dist(m, z); if (d > 1 && d < z.r + 1.5) { const s = Math.min(d - 1, 5 * dt); K.moveBy(a, m, (z.x - m.x) / d * s, (z.y - m.y) / d * s); } }
    if ((z.sw = (z.sw || 0) - dt) <= 0 && a.events.length < 60) { z.sw = 0.2; a.events.push({ type: "slash", x: h.x, y: h.y - 0.4, ang: a.now * 7, size: z.r }); }
  },
  wall(a, K, z) {                                       // ไฟหลายท่อน (กำแพงเพลิง บ่อลาวา): ทุก 0.5 วิเผาศัตรูที่แตะ (ท่อนที่ซ้อนกันไม่ตีซ้ำ) และติดไฟ 3 วิ
    for (const m of a.monsters) {
      if (!(m.hp > 0) || dist(m, z) > z.r + 0.4 || z.w.hit.get(m) > a.now) continue;
      z.w.hit.set(m, a.now + 0.5); K.hit(a, m, z.dps * 0.5, 0, 0);
      if (m.hp > 0 && z.w.burn > 0 && !m.pvp && !m.pyl && (!m.dot || m.dot.t < 1)) m.dot = { t: 3, tk: 1, d: Math.max(1, z.w.burn) };
    }
  },
};
export const zone = (a, K, z, dt) => { const f = ZONE[z.bz]; return f ? !!f(a, K, z, dt) : false; };

/* ---------- กติกาเผ่า: ทางคืนมานา (mana) ติดตัว (pas) และผลต่อเนื่องของท่า ---------- */
const RACE = {
  necro: {
    tick(a, K, p, dt) {                                 // นับทหารรอบตัว (ติดตัว) · อาณาจักรหมดเวลา: ยุบตัวระเบิด
      a.solCk = (a.solCk || 0) - dt; if (a.solCk <= 0) { a.solCk = 0.5; a.solN = a.allies.filter(u => undead(u) && dist(u, p) < K.NECRO.solR).length; }
      const R = a.realm; if (R && !R.done && a.now >= R.t) { R.done = true; K.sweep(a, R.x, R.y, R.r, R.pw * K.NECRO.realm.end); a.events.push({ type: "realmend", x: R.x, y: R.y, size: 1.5, o: { r: R.r * 16 / 1.5 } }); K.say(a, R.x, R.y - 2.5, "อาณาจักรยุบตัว!", "#c9a8ff"); }
    },
    hit(a, K, m, dmg) {
      if (m.chainT > a.now && !a.proc) { a.proc = true; for (const o of a.monsters) if (o !== m && o.chainT > a.now && o.chainG === m.chainG && o.hp > 0) K.hit(a, o, dmg * 0.3, 0, 0); a.proc = false; }   // โซ่วิญญาณ
      if (a.byAlly && !a.proc) { const u = a.hitU, R = a.realm, N = K.NECRO;
        dmg *= (a.buff.dnight > 0 ? 1.5 : 1) * (a.buff.bonerush > 0 ? 1.2 : 1) * (a.buff.legion > 0 && u && u.tint === "undead" ? 1 + N.legion.k : 1) * (u && u.sbT > a.now ? 1 + N.swap.buff : 1) * (u && R && R.t > a.now && dist(u, R) < R.r ? 1 + N.realm.k : 1); }
      else if (!a.proc) dmg *= 1 + Math.min(K.NECRO.solMax, K.NECRO.perSol * (a.solN || 0));      // ทหารรอบตัวเพิ่มแรงเรา
      return dmg;
    },
    kill(a, K, m) {                                     // เก็บหนี้วิญญาณ: ตายในระยะ 6 คืนมานา 2% · หอกวิญญาณ/บัญชาทัพ: ลุกเป็นทหารทันที
      const p = a.hero, d = dist(m, p), c = a.corpses[a.corpses.length - 1], mine = c && c.x === m.x && c.y === m.y, take = () => { if (mine) a.corpses.pop(); }, nm = (MONSTERS[m.kind] || MONSTERS.skeleton).name;
      if (d < 6) mana(a, 0.02);
      if (mine && (m.spearT > a.now || (a.buff.legion > 0 && d < K.NECRO.legion.r)) && K.sumLeft(a, "undead") > 0) { take(); K.soulRise(a, c); a.events.push({ type: "srise", x: m.x, y: m.y, size: 1 }); return; }
      if (m.debt > a.now) { m.debt = 0; take(); mana(a, 0.08);
        if (K.sumLeft(a, "undead") > 0) { const u = K.recruit(a, "undead", m, 1.3, `ทหารชั้นยอด${nm}`, "undead"); u.src.elite = true; }
        K.say(a, m.x, m.y - 2, "ชำระหนี้!", "#c79bff"); a.events.push({ type: "soul", x: m.x, y: m.y, size: 1.5 }); return; }
    },
  },
  shadow: {
    tick(a, K, p, dt) {
      a.crown = isNight(clock(a.sim.t).hour) || inVeil(a, p);
      if (a.usOn && !(a.buff.unseal > 0)) { a.usOn = 0; a.events.push({ type: "sfade", x: p.x, y: p.y, size: 1 }); K.say(a, p.x, p.y - 2.6, "ผนึกกลับ", "#9d86d6"); }   // ปลดผนึกราชันหมด                 // มงกุฎเงา: กลางคืนหรือในม่านราตรี
      let n = 0; for (const u of a.allies) if (u.gen !== undefined && u.hp > 0) n++; a.genN = n;
      for (const m of a.monsters) { const q = m.authP; if (!q) continue; const u = Math.min(1, Math.max(0, (a.now - q.t0) / (q.t1 - q.t0))); if (u <= 0) continue; const e = 1 - (1 - u) * (1 - u); m.x = q.x0 + (q.x1 - q.x0) * e; m.y = q.y0 + (q.y1 - q.y0) * e; if (u >= 1) m.authP = null; }   // อำนาจผู้ปกครอง: ศัตรูไถลตามโซ่   // ขุนพลในสนาม (ราชันแห่งเงา)
      if (a.crown) { const mx = manaMax(a.bag, p.lvl); a.mp = Math.min(mx, a.mp + (a.mpCalm ? calmRegen(a.bag, p.lvl) : manaRegen(a.bag, p.lvl)) * 0.5 * dt); }   // ฟื้นมานาเร็วขึ้น 50%
      a.devCk = (a.devCk || 0) - dt; if (a.devCk > 0) return; a.devCk = 0.5;
      a.army.forEach((u, k) => { if (!u.devT || a.now < u.devT) return; u.devT = 0; if (!u.in || u.dead) return; u.in = false;     // เงาที่ถูกกลืนหรือสลายเป็นพายุกลับมาเอง
        const an = k * 2.399; let x = p.x + Math.cos(an) * 1.6, y = p.y + Math.sin(an) * 1.6; if (!K.walkable(a, x, y)) { x = p.x; y = p.y; } const al = K.fieldUnit(a, u, x, y); a.events.push({ type: "soul", x: al.x, y: al.y, size: 1 }); });
    },
    mods(a, p, m) {
      if (a.crown) m.skill *= 1.1;
      m.atk *= 1 + GEN_PAS * (a.genN || 0);                                                            // ราชันแห่งเงา: ขุนพลในสนามตนละ +4% ค่าพลัง
      if (a.buff.unseal > 0) { m.atk *= SHADOW.seal.atk; m.atkSpd *= SHADOW.seal.spd; }                     // ปลดผนึกราชัน
      if (a.buff.sexec > 0) m.taken = 0;                                                                     // ประหารราตรี: ไม่โดนดาเมจระหว่างร่าย
    },
    allySpd: (a, u) => (a.crown && u.tint === "shadow" ? 1.15 : 1),
    hit(a, K, m, dmg) {
      if (m.sdT > a.now) dmg *= SHADOW.dag.markK;                                                          // ตราเงา (พายุกริชเงา)
      return a.byAlly && !a.proc && inVeil(a, m) ? dmg * 1.3 : dmg;                                        // ทหารเงาที่สู้อยู่ในม่านราตรีแรงขึ้น 30%
    },
    kill(a, K, m) {
      if (a.byAlly) { mana(a, 0.01); return; }                                // เงากลืนกิน: ทหารเงาฆ่าศัตรูคืนมานา 1%
      if (!a.ctx || a.proc) return; const u = a.army.find(o => o.sum === "shadow" && o.dead), p = a.hero; if (!u || !p) return;   // ราชันแห่งเงา: ท่าของเราฆ่าได้ ทหารเงาที่ล้มอยู่ฟื้นทันที 1 ตน
      u.dead = false; u.deadAt = undefined; if (u.in) return; const al = K.fieldUnit(a, u, m.x, m.y); if (a.events.length < 60) a.events.push({ type: "sarrive", x: al.x, y: al.y, size: 0.8 });
    },
  },
  beast: {
    tick(a, K, p, dt) {
      let n = 0; for (const u of a.allies) if (u.dmn && u.hp > 0) n++; a.dmnN = n;
      if (a.buff.herb > 0) { const mh = K.maxHp(a, p); p.hp = Math.min(mh, p.hp + mh * 0.25 / 6 * dt); for (const u of a.allies) if (u.hp > 0 && !u.decoy) u.hp = Math.min(u.max, u.hp + u.max * 0.25 / 6 * dt); }
      dmnTick(a, K, p, dt);
    },
    mods(a, p, m) {
      const b = 1 + Math.min(DMN.pas.max, DMN.pas.sol * (a.dmnN || 0)) + (a.buff.dblood > 0 ? Math.min(DMN.blood.max, DMN.blood.base + DMN.blood.per * (a.dbN || 0)) : 0);   // สายเลือดปีศาจ · ผลึกโลหิต
      m.atk *= b; m.skill *= b; if (a.buff.bmoon > 0) m.speed *= 1.3;
    },
    hit(a, K, m, dmg) {
      if (a.byAlly && a.hitU && a.hitU.dmn && !a.proc) dmnFire(a, m, K.power(a, a.hero) * 0.5);   // ทหารปีศาจตีแล้วติดไฟขาว
      if (a.byAlly && !a.proc && a.buff.phowl > 0) dmg *= 1.4;
      if (!a.byAlly && !a.proc && a.buff.bmoon > 0 && a.hero.hp > 0) { const mh = K.maxHp(a, a.hero); a.hero.hp = Math.min(mh, a.hero.hp + dmg * 0.1); }   // จันทร์เลือด (ชุดเก่า)
      return dmg;
    },
    kill(a, K, m) { if (m.wfT > a.now && !(a.now - (a.wfMana || -9) < 0.3)) { a.wfMana = a.now; mana(a, DMN.pas.mana); } },   // เถ้าไฟขาว: ศัตรูตายขณะติดไฟขาวคืนมานา 2%
  },
  plague: {
    tick(a, K, p, dt) {
      let n = 0; for (const u of a.allies) if (isBug(u) && u.hp > 0) n++; a.bugN = n;
      if (a.swm) plgSwarm(a, K, p, dt);
      if (a.pq) plgQueen(a, K, p, dt);
      if (a.buff.pcoc > 0) p.hp = Math.min(K.maxHp(a, p), p.hp + K.maxHp(a, p) * PLG.coc.heal / PLG.coc.t * dt);   // รังไคติน: ฟื้นเลือด
      else if (a.pcocOn) { a.pcocOn = 0; const S = PLG.coc, pw = a.plgP || K.power(a, p);                            // เปลือกแตก: สาดกรดรอบตัว
        for (const m of a.monsters) if (live(m) && dist(m, p) < S.r) { K.hit(a, m, pw * S.k, (m.x - p.x) * 0.5, (m.y - p.y) * 0.5); plgInf(a, m, 1); }
        a.events.push({ type: "pcocout", x: p.x, y: p.y, size: 1 }); }
      for (const u of a.allies) if (u.queen && u.hp > 0 && (u.eggT -= dt) <= 0) { u.eggT = 2;            // ราชินีรัง: วางไข่ทุก 2 วิ ศัตรูรอบตัวติดเชื้อ
        if (a.allies.length < 60) bug(a, K, u.x + (a.rand() - 0.5) * 2, u.y + (a.rand() - 0.5) * 2, 15);
        for (const m of a.monsters) if (live(m) && dist(m, u) < 4) infect(a, m, 6); }
      a.infT = (a.infT || 0) - dt; if (a.infT > 0) return; a.infT = 1;        // ทุก 1 วิ: เชื้อแพร่ให้ตัวข้าง ๆ · สายใยรัง ฟื้นมานา
      const I = a.monsters.filter(m => live(m) && m.inf > a.now);
      for (const m of a.monsters) if (m.infS && !(m.inf > a.now)) { m.infS = 0; m.vn = 0; }               // เชื้อหมดเวลา: ขั้นกับพิษสะสมหาย
      if (I.length) { const sv = [a.proc, a.noTxt], pw = a.plgP || K.power(a, p); a.proc = true;                   // ขั้น 1+: เสียเลือดทุก 1 วิ แรงขึ้นตามพิษสะสม
        for (const m of I) K.hit(a, m, pw * PLG.dot * (1 + PLG.vn * (m.vn || 0)), 0, 0); [a.proc, a.noTxt] = sv; }
      for (const m of I) for (const o of a.monsters) if (o !== m && live(o) && !(o.inf > a.now) && Math.abs(o.x - m.x) + Math.abs(o.y - m.y) < 3 && a.rand() < 0.35) { infect(a, o, 6); if (a.events.length < 60) a.events.push({ type: "toxic", x: o.x, y: o.y, size: 0.6 }); }
      const k = Math.min(6, I.filter(m => dist(m, p) < 8).length); if (k) mana(a, 0.003 * k);
    },
    mods(a, p, m) { if (a.bugN) { m.taken *= 1 - 0.01 * Math.min(12, a.bugN); const b = 1 + Math.min(PLG.pas.max, PLG.pas.bug * a.bugN); m.atk *= b; m.skill *= b; }   // เปลือกแข็ง · ราชินีแห่งรัง
      if (a.buff.pcoc > 0) m.taken *= 1 - PLG.coc.dr; },                                                                                // รังไคติน
    hurt(a, K, m, dmg) { if (!m || m.id === undefined) return dmg; if (a.buff.pcoc > 0 && live(m)) plgInf(a, m, 1);                      // รังไคติน: คนตีติดเชื้อ
      return dmg * (m.inf > a.now ? 1 - PLG.pas.fear : 1) * (m.fearT > a.now ? PLG.queen.fear : 1); },                                 // ติดเชื้อ = หวาดกลัว ตีเบาลง
    hit(a, K, m, dmg) { return (m.infS >= 2 && m.inf > a.now && !a.proc) || m.acidT > a.now ? dmg * PLG.s2 : dmg; },                  // ขั้น 2: เกราะผุ
    kill(a, K, m) { if (m.inf > a.now && a.allies.length < 60) bug(a, K, m.x, m.y, 20, "แมลงเชื้อ"); },   // ติดเชื้อตายแล้วแตกเป็นแมลงฝ่ายเรา
    noPoison: true,                                                            // เปลือกแข็ง: ติดพิษไม่ได้
  },
  ice: {
    tick(a, K, p, dt) {
      a.stillT = Math.hypot(a.hvx || 0, a.hvy || 0) < 0.3 ? (a.stillT || 0) + dt : 0;            // ความนิ่ง: ยืนนิ่งครบ 1 วิ ระหว่างสู้ฟื้นมานา 3 เท่า
      if (a.stillT >= 1 && !a.mpCalm) { const mx = manaMax(a.bag, p.lvl); a.mp = Math.min(mx, a.mp + manaRegen(a.bag, p.lvl) * 1 * dt); }
      const t = iceTile(a, p.x, p.y); a.coldG = !!(ICE_GROUND[t] || (t >= 0 && t <= T.WATER && a.buff.bridge > 0) || a.zones.some(z => z.type === "frost" && dist(p, z) < z.r));   // เลือดเย็น: หิมะ น้ำแข็ง ลานน้ำแข็งของเรา
      a.winter = !a.cave && clock(a.sim.t).season === 3;
      if (!(a.buff.frostarmor > 0)) a.fsh = 0; else if ((a.faT = (a.faT || 0) - dt) <= 0) { a.faT = 0.35; const an = a.now * 7; a.events.push({ type: "frost", x: p.x + Math.cos(an) * 0.6, y: p.y - 0.7 + Math.sin(an) * 0.5, size: 0.5 }); }   // เกล็ดน้ำแข็งรอบตัวตอนมีเกราะ
      for (const u of a.allies) if (u.anc && u.hp > 0 && (u.ancT -= dt) <= 0) {                   // ยักษ์บรรพชน: ทุบพื้นแช่แข็งเป็นวงทุก 3 วิ เมื่อมีศัตรูใกล้
        if (!a.monsters.some(m => live(m) && dist(m, u) < 3.5)) { u.ancT = 0.3; continue; } u.ancT = 3;
        a.byAlly = true; a.hitU = u; K.sweep(a, u.x, u.y, 3.5, u.pw * 1.8); a.byAlly = false; a.hitU = null;
        for (const m of a.monsters) if (live(m) && dist(m, u) < 3.5) K.freeze(m, 1.5);
        a.events.push({ type: "spikes", x: u.x, y: u.y, size: 3 }, { type: "nova", x: u.x, y: u.y, size: 3.5 });
      }
      a.frzT = (a.frzT || 0) - dt; if (a.frzT > 0) return; a.frzT = 1;                              // ศัตรูที่แข็งอยู่ใกล้ตัว: คืนมานา 2% ทุก 1 วิ
      if (a.monsters.some(m => live(m) && !m.still && m.frozen > 0 && dist(m, p) < 10)) mana(a, 0.01);
    },
    mods(a, p, m) { if (a.coldG) m.taken *= 0.9; if (a.winter) m.skill *= 1.1; },                  // เลือดเย็น · ฤดูหนาว
    hit(a, K, m, dmg) { return m.frozen > 0 && a.zones.some(z => z.bz === "iceage" && dist(m, z) < z.r) ? dmg * 1.6 : dmg; },   // ยุคน้ำแข็ง: ตัวที่แข็งในวง ×1.6 (รวมแช่แข็ง +25% เดิม = 2 เท่า)
    hurt(a, K, m, dmg) {                                // เกราะน้ำค้างแข็ง: โล่ดูดดาเมจจนหมด · ใครตีเราเดินช้าลงครึ่งหนึ่งและตีช้าลง
      if (!(a.buff.frostarmor > 0)) return dmg;
      if (m && m.id !== undefined && m.hp > 0 && !m.pvp) { m.slow = Math.max(m.slow || 0, 3); m.cd = Math.max(0, m.cd || 0) + 0.5; }
      if (!(a.fsh > 0)) return dmg; const s = Math.min(a.fsh, dmg); a.fsh -= s; if (s >= dmg) { const p = a.hero; K.say(a, p.x, p.y - 1.2, "เกราะน้ำแข็งรับไว้", "#bfeaff"); } return dmg - s;
    },
  },
  dragon: {
    tick(a, K, p, dt) {
      if (a.dGold !== undefined) { const g = (a.bag.gold || 0) - a.dGold; a.dGold = undefined; if (g > 0) mana(a, Math.min(0.2, 0.01 * g / (5 * p.lvl))); }   // หวงสมบัติ: ทองจากตัวที่ล้ม 5×เลเวล ต่อ 1%
      if (a.dWind > a.now) {                                                   // คำรามสะเทือนฟ้า: บอสง้างตีและวงเตือนนับช้าลง
        for (const m of a.monsters) if (m.dWind > a.now && m.wind > 0) m.wind += dt * 0.5;
        for (const z of a.hazards) if (z.m && z.m.dWind > a.now && z.t > 0) z.t = Math.min(z.max, z.t + dt * 0.4);
      }
    },
    mods(a, p, m) {
      if ((a.bag.gold || 0) > 1000) m.atk *= 1.05;                             // เกล็ดหนา: พกทองเกิน 1,000 ตีแรงขึ้น 5%
      if (a.buff.dboil > 0) m.atk *= 1.25;                                       // เลือดมังกรเดือด
      if (a.buff.dheart > 0 && a.form === "dragon") m.atk *= 1.25;                // หัวใจมังกรเฒ่า
    },
    hurt(a, K, m, dmg) { const p = a.hero; return m && m.x !== undefined && p && (m.x - p.x) * a.face.x + (m.y - p.y) * a.face.y > 0 ? Math.max(1, Math.round(dmg * 0.9)) : dmg; },   // เกล็ดหนา: ตีจากด้านหน้าลด 10%
    hit(a, K, m, dmg) { return m.dArm > a.now ? dmg * 1.15 : dmg; },           // กรงเล็บมังกร: เกราะแตก โดนแรงขึ้น 15%
    kill(a) { if (a.dGold === undefined) a.dGold = a.bag.gold || 0; },           // จำทองก่อนทองของตัวที่ล้มเข้ากระเป๋า (คิดคืนมานาที่ tick ถัดไป)
    drain(a, K, p, d) {                                                        // ร่างมังกรกินมานา d: หัวใจมังกรเฒ่าไม่กิน · มานาหมดกินเลือดแทน (มานา 2/วิ = เลือด 1%/วิ)
      if (a.buff.dheart > 0) return true;
      if (a.mp > d) return false;
      const mh = K.maxHp(a, p), hp = mh * 0.5 * d / Math.max(1, K.mpMax(a, p)); if (p.hp - hp < mh * 0.15) return false;   // เลือดเหลือ 15%: คืนร่างตามปกติ · มานาหมด: กินเลือดครึ่งหนึ่งของอัตรามานา (3%/วิ → 1.5%/วิ)
      a.mp = 0; p.hp -= hp; if (!(a.dHpSay > a.now)) { a.dHpSay = a.now + 5; K.say(a, p.x, p.y - 2.4, "มานาหมด ใช้เลือดแทน", "#ff8a8a"); }
      return true;
    },
  },
  fire: {
    tick(a, K, p, dt) {
      if (a.heatH !== p) { a.heatH = p; cool(a); }                              // ร่างใหม่: เตาเริ่มเย็น
      a.onFire = a.zones.some(z => (z.type === "fire" || z.type === "meteor") && dist(z, p) < z.r);   // ยืนบนไฟของตัวเอง
      if (a.onFire) { const mx = manaMax(a.bag, p.lvl); a.mp = Math.min(mx, a.mp + (a.mpCalm ? calmRegen(a.bag, p.lvl) : manaRegen(a.bag, p.lvl)) * dt); }   // เติมเชื้อเพลิง: ฟื้นมานาเร็วขึ้น 2 เท่า
      if (a.buff.lava > 0) {                                                    // ร่างลาวา: ความร้อนค้าง 80–99 ไม่ล้น · เดินแล้วทิ้งลาวาทุก 1.2 ช่อง
        a.heat = Math.min(HEAT_MAX - 1, Math.max(a.heat || 0, LAVA_HEAT)); a.meltOn = false; a.buff.melt = 0;
        if (Math.hypot(p.x - a.lavaX, p.y - a.lavaY) >= 1.2) lava(a, p.x, p.y, 1.2);
        return;
      }
      if (a.meltOn) {                                                           // หลอมละลาย: เสียเลือด 2%/วิ (ไม่ตาย) ครบเวลาแล้วเย็นเหลือ 0
        if (a.buff.melt > 0) { if (p.hp > 1) p.hp = Math.max(1, p.hp - K.maxHp(a, p) * MELT_HP * dt); }
        else { cool(a); K.say(a, p.x, p.y - 2.4, "เตาเย็นลง", "#d8c8b8"); }
        return;
      }
      if (a.heat > 0 && a.now - (a.heatT === undefined ? -99 : a.heatT) > HEAT_IDLE) a.heat = Math.max(0, a.heat - HEAT_DECAY * dt);   // ไม่ร่ายท่าไฟ 4 วิ: ค่อย ๆ เย็น
    },
    mods(a, p, m) { if (a.heat > HEAT_HOT && !(a.ctx && a.ctx.slot === ULT)) m.skill *= HEAT_K; if (a.onFire) m.taken *= 1 - FIRE_DR; if (a.buff.lava > 0) m.taken *= 1 - LAVA_DR; },   // ร้อนจัด (อัลติไม่เพิ่ม) · ไฟไม่ไหม้เจ้าของ · ร่างลาวา
    hit(a, K, m, dmg, cx) {
      const fire = a.proc || a.zt || (cx && cx.st === "burn") || (a.byAlly ? !!(a.hitU && a.hitU.src && a.hitU.src.sum === "fire") : a.buff.lava > 0);
      if (m.brandT > a.now && fire) dmg *= BRAND_K;                             // ตีตราเหล็กร้อน: ไฟทุกชนิด (สกิล ไฟบนพื้น ไฟติดตัว ทหารไฟ ร่างลาวา) แรงขึ้น 50%
      if (a.buff.lava > 0 && !a.byAlly && !a.proc && m.hp > 0 && (!m.dot || m.dot.t < 1)) m.dot = { t: 3, tk: 1, d: Math.max(1, (a.lavaP || 0) * LAVA_BURN) };   // ร่างลาวา: ตีทุกครั้งติดไฟ
      return dmg;
    },
    kill(a, K, m) {                                                             // เติมเชื้อเพลิง: ศัตรูที่ติดไฟตายคืนมานา 3% · ตัวที่ตีตราไว้ระเบิดลามไฟ
      const br = m.brandT > a.now; if (burning(a, m)) mana(a, BURN_MP); if (!br) return; m.brandT = 0;
      const pw = m.brandP || 0, sv = [a.proc, a.byAlly, a.hitU]; a.proc = true; a.byAlly = false; a.hitU = null;
      for (const o of a.monsters) if (o !== m && live(o) && dist(o, m) < BRAND_R + 0.4) { K.hit(a, o, pw * BRAND_BOOM, 0, 0); if (o.hp > 0 && (!o.dot || o.dot.t < 1)) o.dot = { t: 4, tk: 1, d: Math.max(1, pw * 0.3) }; }
      [a.proc, a.byAlly, a.hitU] = sv;
      a.zones.push({ type: "fire", x: m.x, y: m.y, r: 2.2, life: 4, max: 4, dps: pw * 0.3, tick: 0, cx: BURN });
      if (a.events.length < 60) a.events.push({ type: "firestorm", x: m.x, y: m.y, size: BRAND_R }); K.say(a, m.x, m.y - 2.4, "เหล็กร้อนระเบิด!", "#ff9a4a");
    },
    cast(a, K, i, def) {                                                        // ร่ายท่าไฟสำเร็จ: ร้อนขึ้นตามขั้น · ถึง 100 หลอมละลาย (ร่างลาวาไม่ล้น)
      if (a.buff.melt > 0) return;
      const g = def.type in HEAT_GAIN ? HEAT_GAIN[def.type] : HEAT_GAIN[def.tier] || 0; if (!g) return;
      a.heatT = a.now; a.heat = Math.min(HEAT_MAX, (a.heat || 0) + g);
      if (a.buff.lava > 0) { a.heat = Math.min(HEAT_MAX - 1, a.heat); return; }
      if (a.heat >= HEAT_MAX) { const p = a.hero; a.buff.melt = MELT_T; a.meltOn = true; K.say(a, p.x, p.y - 2.8, "หลอมละลาย! สกิลไม่ใช้มานา", "#ff6a2a"); a.events.push({ type: "form", x: p.x, y: p.y, size: 2 }); }
    },
    free: a => a.buff.melt > 0,                                                 // หลอมละลาย: ท่าในตำราและอัลติไม่ใช้มานา
    hud: a => (a.buff.melt > 0 ? ` · หลอม ${Math.ceil(a.buff.melt)} วิ` : ` · ร้อน ${Math.floor(a.heat || 0)}`),   // สั้นไว้ให้พอดีหลอดมานา
  },
};
const raceOf = a => RACE[idOf(a)];

/* ---------- กลไกประจำเผ่า (รอบ 6): แต่ละเผ่ามีวิธีเล่นหลักคนละแบบ ไม่ใช่กดแล้วดาเมจเหมือนกันหมด ----------
   ผู้ปลุกวิญญาณ = เก็บวิญญาณจากศพแล้วเซ่น · ชาวเงา = ตีตราเป้าให้เงารุม · ครึ่งคนครึ่งสัตว์ = ตีต่อเนื่องไม่โดนสวน
   ชาวแมลง = พิษสะสมบนตัวศัตรูจนแตกลาม · เอลฟ์น้ำแข็ง = ความหนาวสะสมจนแข็งแล้วทุบ · เผ่ามังกร = โทสะจากการแลกหมัด
   (อสูรเพลิงมีเกจความร้อนอยู่แล้ว) */
export const SOUL_MAX = 10, SOUL_K = 0.01, RITE_T = 6, RITE_K = 1.3, MARK_T = 6, MARK_K = 1.15, MOMO_MAX = 10, MOMO_ATK = 0.03, MOMO_SPD = 0.012, MOMO_IDLE = 4;
export const TOX_MAX = 8, TOX_T = 6, TOX_BOOM = 0.35, TOX_R = 2.6, CHILL_MAX = 5, CHILL_T = 5, CHILL_FZ = 1.5, WRATH_HIT = 3, WRATH_HURT = 10, WRATH_T = 6, WRATH_K = 1.3, WRATH_DR = 0.2;
const own = a => !a.byAlly && !a.proc;
export const SIG = {
  necro: {
    kill(a, K, m) { const p = a.hero; if (!p || dist(m, p) > 8 || a.soulT > a.now) return; a.souls = Math.min(SOUL_MAX, (a.souls || 0) + 1); if (a.souls === SOUL_MAX && !(a.soulSay > a.now)) { a.soulSay = a.now + 4; K.say(a, p.x, p.y - 2.8, "วิญญาณเต็ม! ร่ายสกิลเพื่อเซ่น", "#b9a8ff"); } },
    cast(a, K) { if ((a.souls || 0) < SOUL_MAX) return; const p = a.hero; a.souls = 0; a.soulT = a.now + RITE_T; for (const u of a.allies) if (u.max) u.hp = u.max; K.say(a, p.x, p.y - 2.8, "พิธีเซ่นวิญญาณ! สกิลแรงขึ้น 30% · ลูกน้องฟื้นเต็ม", "#d8c8ff"); if (a.events.length < 60) a.events.push({ type: "soul", x: p.x, y: p.y, size: 3 }); },
    mods(a, p, m) { m.skill *= a.soulT > a.now ? RITE_K : 1 + SOUL_K * (a.souls || 0); },
    hud: a => (a.soulT > a.now ? ` · เซ่น ${Math.ceil(a.soulT - a.now)} วิ` : ` · วิญญาณ ${a.souls || 0}/${SOUL_MAX}`),
  },
  shadow: {
    hit(a, K, m, dmg) { if (own(a)) { if (a.markM !== m && !(a.markSay > a.now)) { a.markSay = a.now + 1.5; K.say(a, m.x, m.y - 2.2, "ตราเงา: เงารุมตัวนี้แรงขึ้น 15%", "#b9a8ff"); } a.markM = m; a.markT = a.now + MARK_T; return dmg; } return a.byAlly && a.markM === m && a.markT > a.now ? dmg * MARK_K : dmg; },
    kill(a, K, m) { if (a.markM === m) { a.markM = null; if (a.markT > a.now) mana(a, 0.03); } },
    hud: a => (a.markM && a.markT > a.now && a.markM.hp > 0 ? ` · ตราเงา ${Math.ceil(a.markT - a.now)} วิ` : ""),
  },
  beast: {
    hit(a, K, m, dmg) { if (own(a) && !(a.now - (a.momoT || -9) < 0.05)) { a.momoT = a.now; a.momo = Math.min(MOMO_MAX, (a.momo || 0) + 1); } return dmg; },
    hurt(a, K, m, dmg) { if (dmg > 0 && a.momo) a.momo = Math.floor(a.momo / 2); return dmg; },
    tick(a) { if (a.momo && a.now - (a.momoT || 0) > MOMO_IDLE) a.momo = 0; },
    mods(a, p, m) { const n = a.momo || 0; if (n) { m.atk *= 1 + MOMO_ATK * n; m.speed *= 1 + MOMO_SPD * n; } },
    hud: a => (a.momo ? ` · ไล่ล่า ${a.momo}/${MOMO_MAX}` : ""),
  },
  plague: {
    hit(a, K, m, dmg) {
      if (a.proc || m.hp <= 0) return dmg; if (a.now - (m.toxA || -9) < 0.15) return dmg; m.toxA = a.now;
      m.tox = (m.toxT > a.now ? m.tox || 0 : 0) + 1; m.toxT = a.now + TOX_T; if (m.tox < TOX_MAX) return dmg;
      m.tox = 0; const sv = [a.proc, a.byAlly, a.hitU], pw = K.power(a, a.hero) * TOX_BOOM; a.proc = true; a.byAlly = false; a.hitU = null;
      for (const o of a.monsters) if (o !== m && live(o) && dist(o, m) < TOX_R) { K.hit(a, o, pw, 0, 0); if (o.hp > 0) { o.tox = Math.min(TOX_MAX - 1, (o.toxT > a.now ? o.tox || 0 : 0) + 1); o.toxT = a.now + TOX_T; } }
      [a.proc, a.byAlly, a.hitU] = sv; K.say(a, m.x, m.y - 2.2, "พิษแตก! ลามรอบตัว", BUG); if (a.events.length < 60) a.events.push({ type: "poof", x: m.x, y: m.y, kill: 2, ang: 0 });
      return dmg + pw;      // ตัวที่แตกโดนด้วย
    },
  },
  ice: {
    hit(a, K, m, dmg) {
      if (!own(a) || m.hp <= 0 || m.frozen > 0 || (a.ctx && a.ctx.noChill)) return dmg;      // ลิ่มน้ำแข็งไม่สะสมความหนาว · ตัวที่แข็งแล้วได้โบนัสเดิมของเผ่าอยู่แล้ว (+25% และทุบผลึก)
      if (a.now - (m.chlA || -9) < 0.15) return dmg; m.chlA = a.now; m.chl = (m.chlT > a.now ? m.chl || 0 : 0) + 1; m.chlT = a.now + CHILL_T;
      if (m.chl >= CHILL_MAX) { m.chl = 0; K.freeze(m, CHILL_FZ); K.say(a, m.x, m.y - 2.2, "หนาวจนแข็ง! ทุบได้เลย", "#9fe0ff"); }
      return dmg;
    },
  },
  dragon: {
    hit(a, K, m, dmg) { if (own(a) && !(a.wrathT > a.now) && !(a.now - (a.wrA || -9) < 0.05)) { a.wrA = a.now; wrath(a, K, WRATH_HIT); } return dmg; },
    hurt(a, K, m, dmg) { if (dmg > 0 && !(a.wrathT > a.now)) wrath(a, K, WRATH_HURT); return dmg; },
    mods(a, p, m) { if (a.wrathT > a.now) { m.atk *= WRATH_K; m.skill *= WRATH_K; m.taken *= 1 - WRATH_DR; } },
    hud: a => (a.wrathT > a.now ? ` · โทสะมังกร ${Math.ceil(a.wrathT - a.now)} วิ` : ` · โทสะ ${Math.floor(a.wrath || 0)}`),
  },
};
function wrath(a, K, n) { a.wrath = (a.wrath || 0) + n; if (a.wrath < 100) return; a.wrath = 0; a.wrathT = a.now + WRATH_T; const p = a.hero; K.say(a, p.x, p.y - 2.8, "โทสะมังกร! แรงขึ้น 30% รับดาเมจลด 20%", "#ffb84a"); if (a.events.length < 60) a.events.push({ type: "levelup", x: p.x, y: p.y }); }
const sigOf = a => SIG[idOf(a)];


/* ---------- จุดเชื่อมที่ action.js เรียก ---------- */
// ทุกเฟรม: ความคลั่งลดเมื่อเลิกสู้ · ความเร็วลูกน้องจากบัฟ (u.spB) และติดตัวเผ่า · ผลต่อเนื่องของเผ่า
export function tick(a, K, p, dt) {
  if (a.fury > 0 && a.calm >= FURY_CALM && !(a.buff.bmoon > 0)) a.fury = Math.max(0, a.fury - FURY_DECAY * dt);
  const R = raceOf(a);
  for (const u of a.allies) { const f = (u.spB && u.spB.t > a.now ? u.spB.k : 1) * (R && R.allySpd ? R.allySpd(a, u) : 1), o = u.bkF || 1; if (f !== o) { u.speed *= f / o; u.bkF = f; } }
  if (R && R.tick) R.tick(a, K, p, dt);
  const S = sigOf(a); if (S && S.tick) S.tick(a, K, p, dt);
}
export function mods(a, p, m) { const id = PATHS[p.nation] ? PATHS[p.nation].id : "", R = RACE[id], S = SIG[id]; if (R && R.mods) R.mods(a, p, m); if (S && S.mods && a.hero === p) S.mods(a, p, m); }
// ทุกครั้งที่ตีโดน (หลังตัวคูณอื่นครบ): บอสต้านท่าซ้ำ · ผลของเผ่า · ความคลั่ง
export function onHit(a, K, m, dmg, cx) {
  const me = !a.byAlly && !a.proc;
  if (!m.pvp && !m.pyl) {
    if (cx && cx.sid && me && K.isBoss(m)) dmg = resist(a, K, m, dmg, cx);
    const R = raceOf(a), S = sigOf(a); if (R && R.hit) dmg = Math.max(1, Math.round(R.hit(a, K, m, dmg, cx))); if (S && S.hit) dmg = Math.max(1, Math.round(S.hit(a, K, m, dmg, cx)));
  }
  if (me && furyRace(a) && !(a.now - (a.fuT === undefined ? -9 : a.fuT) < 0.05)) { a.fuT = a.now; fury(a, FURY_HIT); }   // ตีโดน +4 (ท่าเดียวโดนหลายตัวนับครั้งเดียว)
  return dmg;
}
// บอสต้านท่าซ้ำ: ท่าเดิม (cx.sid) ใช้กับบอสตัวเดิมอีกภายใน 10 วิ แรงเหลือ 80% · การร่ายครั้งเดียวกัน (cx.r0: วง กระสุน เสียงก้อง) ตัดสินครั้งเดียว
function resist(a, K, m, dmg, cx) {
  const R = m.rsk || (m.rsk = {}), o = R[cx.sid];
  if (o && o.r0 === cx.r0) return o.on ? Math.round(dmg * RESIST_K) : dmg;
  const on = !!(o && a.now - o.t < RESIST_T); R[cx.sid] = { r0: cx.r0, t: a.now, on };
  if (on) { m.rsI = a.now + RESIST_T; if (!(m.rsSay > a.now)) { m.rsSay = a.now + 2; K.say(a, m.x, m.y - 2.8, "ต้านท่าซ้ำ −20%", "#b9c4d8"); } }
  return on ? Math.round(dmg * RESIST_K) : dmg;
}
export function onKill(a, K, m) { if (m.pvp || m.pyl) return; const R = raceOf(a), S = sigOf(a); if (R && R.kill) R.kill(a, K, m); if (S && S.kill) S.kill(a, K, m); }
// โดนตี (ก่อนหักเลือด): ผลของเผ่า · ความคลั่ง +6 · m = null เมื่อโดนผู้เล่นด้วยกัน
export function onHurt(a, K, m, dmg) { const R = raceOf(a), S = sigOf(a); if (R && R.hurt) dmg = R.hurt(a, K, m, dmg); if (S && S.hurt) dmg = S.hurt(a, K, m, dmg); if (dmg > 0 && furyRace(a)) fury(a, FURY_HURT); return dmg; }
// ศัตรูที่ยืนในม่านราตรีตีพลาด 40%
export function miss(a, m) { if (!m || m.x === undefined || !a.zones.length || !inVeil(a, m) || a.rand() >= 0.4) return false; if (a.texts.length < 30) a.texts.push({ x: m.x, y: m.y - 1.6, text: "พลาด!", color: "#c9b2ff", t: 0 }); return true; }
export const noPoison = a => { const R = raceOf(a); return !!(R && R.noPoison); };
// ร่างมังกรกินมานาต่อเนื่อง (d = มานาที่จะหักเฟรมนี้) · คืน true = เผ่าจัดการเอง (ไม่หักมานา ไม่คืนร่าง)
export const drain = (a, K, p, d) => { const R = raceOf(a); return !!(R && R.drain && R.drain(a, K, p, d)); };
// ร่ายท่าในตำราหรืออัลติสำเร็จ (หลังหักมานา): ผลของเผ่า เช่นความร้อนของอสูรเพลิง
export function onCast(a, K, i, def) { const R = raceOf(a), S = sigOf(a); if (R && R.cast) R.cast(a, K, i, def); if (S && S.cast) S.cast(a, K, i, def); }
// ท่าในตำราและอัลติไม่ใช้มานาตอนนี้ไหม (หลอมละลาย) · ข้อความต่อท้ายหลอดมานาบนจอ (ความร้อน)
export const freeCast = a => { const R = raceOf(a); return !!(R && R.free && R.free(a)); };
export const hud = a => { const R = raceOf(a), S = sigOf(a); return (R && R.hud ? R.hud(a) : "") + (S && S.hud ? S.hud(a) : ""); };

// ปลดผนึกราชัน: ตีปกติทุกครั้งที่ 4 ปล่อยคลื่นดาบเงาตัดแนวหน้า (action.js เรียกจากการตีปกติ)
export function unsealWave(a, K, p, dir) {
  if (!(a.buff.unseal > 0) || idOf(a) !== "shadow") return; a.usN = (a.usN || 0) + 1; if (a.usN % SHADOW.seal.every) return;
  const S = SHADOW.seal, ux = Math.cos(dir), uy = Math.sin(dir), sv = [a.ctx, a.proc]; a.ctx = null; a.proc = true;
  for (const m of a.monsters) { if (!(m.hp > 0) || m.pyl) continue; const rx = m.x - p.x, ry = m.y - p.y, t = rx * ux + ry * uy; if (t < 0 || t > S.len) continue; if (Math.abs(rx * uy - ry * ux) < S.w + (m.r || 0.3)) { K.hit(a, m, (a.usP || K.power(a, p, 1)) * S.k, ux * 2, uy * 2); a.events.push({ type: "sdpop", x: m.x, y: m.y - 0.5, size: 1 }); } }
  [a.ctx, a.proc] = sv; a.events.push({ type: "swave", x: p.x + ux * 0.5, y: p.y + uy * 0.5 - 0.6, ang: dir, size: 1.4, o: { len: (S.len - 0.5) * 16 / 1.4 } });
}
