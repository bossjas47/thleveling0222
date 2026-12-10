// ตำราเผ่า (รอบ 3): ท่าใหม่ อัลติ ทางคืนมานาตามเผ่า ติดตัวประจำเผ่า ความคลั่งของร่างอสูร และบอสต้านท่าที่ใช้ซ้ำ
// ข้อมูลท่าอยู่ใน config.js (PATHS[n].skills 8 ท่า · ults 2 ทาง · book = ข้อความเผ่า) · ไฟล์นี้มีแต่ผลของท่า
// action.js ส่งชุดเครื่องมือ K มาให้ (hit sweep addAlly recruit fieldUnit freeze say nearest moveBy walkable power maxHp isBoss sumLeft formOpen echo)
// เผ่าใหม่: ใส่ข้อมูลใน config.js แล้วเพิ่มท่าใน CAST (ตามชนิด type) และกติกาเผ่าใน RACE (ตาม id ของเผ่า) ไม่ต้องแตะ action.js
import { PATHS, MONSTERS } from "./config.js";
import { clock, isNight } from "./sim.js";
import { manaMax, manaRegen, calmRegen } from "./skills.js";
import { T } from "./world.js";

export const FURY_MAX = 100, FURY_HIT = 4, FURY_HURT = 6, FURY_DECAY = 8, FURY_CALM = 3;   // ความคลั่ง: ตี +4 โดนตี +6 · เลิกสู้ 3 วิลดวิละ 8
export const RESIST_T = 10, RESIST_K = 0.8;                                                // บอสต้านท่าเดิมที่ใช้ซ้ำใน 10 วิ: แรงเหลือ 80%
const BUG = "#9be04a";                                                                     // สีแมลงฝ่ายเรา (ปรสิต ไข่รัง ราชินี)
const idOf = a => (a.hero && PATHS[a.hero.nation] ? PATHS[a.hero.nation].id : "");
const dist = (o, q) => Math.hypot(o.x - q.x, o.y - q.y);
const live = m => m.hp > 0 && !m.pvp && !m.pyl;
export const mana = (a, k) => { const p = a.hero; if (!p) return; const mx = manaMax(a.bag, p.lvl); a.mp = Math.min(mx, a.mp + mx * k); };   // คืนมานา k ของหลอด
export const furyRace = a => { const P = a.hero && PATHS[a.hero.nation]; return !!(P && P.form && P.form.fury); };
export const furyOn = a => a.form === "beast" && furyRace(a);                              // ร่างอสูรใช้ความคลั่งแทนมานาทั้งชุด
const fury = (a, n) => { a.fury = Math.min(FURY_MAX, (a.fury || 0) + n); };
export const inVeil = (a, o) => a.zones.some(z => z.veil && dist(o, z) < z.r);
const isBug = u => u.kind === "roach" || u.tint === BUG;
const undead = u => u.tint === "undead" && u.hp > 0;
const shade = u => u.src && u.src.sum === "shadow" && u.hp > 0;
const bug = (a, K, x, y, life, name) => { const p = a.hero, u = K.addAlly(a, "slime", name || "แมลงกัด", x, y, 30 + p.lvl * 6, 5 + p.lvl * 2, 3.8, life, BUG); return u; };
const infect = (a, m, t) => { if (live(m)) m.inf = Math.max(m.inf || 0, a.now + t); };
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

/* ---------- ท่าในตำรา: c = { p, sk, i, L, lvl, base, tgt, dir, fx, fy, rk, bm, zone, fail, ev, foes, knock, near, want } · คืน false = ใช้ไม่สำเร็จ (ไม่เสียมานา ไม่ติดพัก) ---------- */
const CAST = {
  /* ---------- ผู้ปลุกวิญญาณ ---------- */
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
    c.zone("dark", p.x, p.y, 5, 8, c.base * (0.9 + 0.05 * Math.min(30, us.length)), { bz: "follow" }); c.ev("dark", p.x, p.y, 5); c.ev("soul", p.x, p.y, 3);
    K.say(a, p.x, p.y - 2.8, `พายุราตรี! ${us.length} เงา`, "#c9b2ff");
  },
  /* ---------- ครึ่งคนครึ่งสัตว์ ---------- */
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
  acid(a, K, c) {
    const p = c.p, R = 5 * c.rk; for (const m of c.foes(5.4)) { let da = Math.atan2(m.y - p.y, m.x - p.x) - c.dir; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) < 0.6 && !m.pvp) m.acidT = a.now + 6; }
    K.sweep(a, p.x, p.y, R, c.base * 1.5, c.dir, 0.6); for (let k = 1; k <= 3; k++) c.ev("poison", p.x + c.fx * k * 1.5, p.y + c.fy * k * 1.5, 0.6 + k * 0.3);
  },
  egg(a, K, c) { const t = c.tgt && dist(c.tgt, c.p) < 5 ? c.tgt : null, x = t ? t.x : c.p.x + c.fx * 1.6, y = t ? t.y : c.p.y + c.fy * 1.6; c.zone("toxic", x, y, 0.9, 2, 0, { tick: 99, bz: "egg", pw: c.base }); c.ev("summon", x, y, 0.8); },
  chitin(a, K, c) { a.buff.chitin = 5; c.ev("form", c.p.x, c.p.y, 1.5); K.say(a, c.p.x, c.p.y - 2.2, "เปลือกไคติน", "#c8ff9a"); },
  locust(a, K, c) {
    const t = c.tgt && dist(c.tgt, c.p) < 9 ? c.tgt : null; if (!t) return c.fail("ไม่มีเป้าหมาย");
    c.zone("toxic", t.x, t.y, 1.4, 6, c.base * 1.1, { bz: "swarm", tgt: t }); c.ev("toxic", t.x, t.y, 1.4); K.say(a, t.x, t.y - 2.2, "ฝูงตั๊กแตน!", "#c8ff9a");
  },
  hiveswap(a, K, c) {
    const p = c.p, bs = a.allies.filter(u => isBug(u) && u.hp > 0); if (!bs.length) return c.fail("ยังไม่มีแมลงฝ่ายเราในสนาม");
    const ref = c.tgt || p, b = bs.sort((x, y) => dist(x, ref) - dist(y, ref))[0], x = p.x, y = p.y;
    c.ev("toxic", x, y, 1); p.x = b.x; p.y = b.y; b.x = x; b.y = y; c.ev("toxic", p.x, p.y, 1.2);
    for (const u of bs) u.hp = Math.min(u.max, u.hp + u.max * 0.2);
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
};
export const cast = (a, K, c, type) => { const f = CAST[type || c.sk.type]; return !!f && f(a, K, c) !== false; };

/* ---------- วงพลังของตำรา (z.bz): ทำงานทุกเฟรมก่อนวงทำดาเมจ · คืน true = ลบวงทิ้ง ---------- */
const ZONE = {
  fog(a, K, z, dt) {                                    // หมอกสุสาน: ทหารกระดูกฟื้นเลือด · ศัตรูฟื้นเลือดไม่ได้
    for (const u of a.allies) if (undead(u) && u.hp < u.max && dist(u, z) < z.r) u.hp = Math.min(u.max, u.hp + u.max * 0.04 * dt);
    for (const m of a.monsters) if (live(m) && dist(m, z) < z.r) { if (m.fogT > a.now && m.hp > m.fogHp) m.hp = m.fogHp; m.fogHp = m.hp; m.fogT = a.now + 0.25; }
  },
  follow(a, K, z) { const h = a.hero; if (h) { z.x = h.x; z.y = h.y; } },
  infect(a, K, z) { for (const m of a.monsters) if (live(m) && dist(m, z) < z.r) infect(a, m, 6); },
  egg(a, K, z) {
    const p = a.hero; if (!p) return true;
    if (a.monsters.some(m => live(m) && dist(m, z) < z.r + 0.3)) {           // ศัตรูเหยียบก่อนฟัก: แตกเป็นพิษ
      a.zones.push({ type: "toxic", x: z.x, y: z.y, r: 2.2, life: 4, max: 4, dps: z.pw * 0.8, tick: 0, cx: z.cx }); K.sweep(a, z.x, z.y, 2.2, z.pw * 1.2);
      for (const m of a.monsters) if (live(m) && dist(m, z) < 2.4) infect(a, m, 6); a.events.push({ type: "poison", x: z.x, y: z.y, size: 2.2 }); return true;
    }
    if (z.life <= 0) { for (let k = 0; k < 3; k++) bug(a, K, z.x + Math.cos(k * 2.1) * 0.6, z.y + Math.sin(k * 2.1) * 0.6, 20); a.events.push({ type: "summon", x: z.x, y: z.y, size: 1 }); return true; }
  },
  swarm(a, K, z, dt) {                                  // ฝูงตั๊กแตน: ไล่ตามเป้า เป้าตายกระโดดไปตัวที่ใกล้ที่สุด
    let t = z.tgt; if (!t || !(t.hp > 0) || !a.monsters.includes(t)) { t = null; let bd = 6; for (const m of a.monsters) if (live(m) && dist(m, z) < bd) { bd = dist(m, z); t = m; } z.tgt = t; }
    if (t) { const d = dist(t, z), s = Math.min(d, 9 * dt); if (d > 0.05) { z.x += (t.x - z.x) / d * s; z.y += (t.y - z.y) / d * s; } }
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
};
export const zone = (a, K, z, dt) => { const f = ZONE[z.bz]; return f ? !!f(a, K, z, dt) : false; };

/* ---------- กติกาเผ่า: ทางคืนมานา (mana) ติดตัว (pas) และผลต่อเนื่องของท่า ---------- */
const RACE = {
  necro: {
    hurt(a, K, m, dmg) {                                // โล่กระดูก: ทหารกระดูกในระยะ 6 รับดาเมจแทนตนละ 3% (สูงสุด 15%)
      const p = a.hero, us = a.allies.filter(u => undead(u) && u.hp > 1 && dist(u, p) < 6).slice(0, 5); if (!us.length) return dmg;
      const s = Math.floor(dmg * 0.03 * us.length); if (s < 1) return dmg; for (const u of us) { u.hp = Math.max(1, u.hp - s / us.length); u.flash = 0.14; } return dmg - s;
    },
    hit(a, K, m, dmg) {
      if (m.chainT > a.now && !a.proc) { a.proc = true; for (const o of a.monsters) if (o !== m && o.chainT > a.now && o.chainG === m.chainG && o.hp > 0) K.hit(a, o, dmg * 0.3, 0, 0); a.proc = false; }   // โซ่วิญญาณ
      if (a.byAlly && !a.proc) dmg *= (a.buff.dnight > 0 ? 1.5 : 1) * (a.buff.bonerush > 0 ? 1.4 : 1);
      return dmg;
    },
    kill(a, K, m) {                                     // เก็บหนี้วิญญาณ: ตายในระยะ 6 คืนมานา 2% · ทวงหนี้ · รัตติกาลทวงหนี้
      const p = a.hero, d = dist(m, p), c = a.corpses[a.corpses.length - 1], take = () => { if (c && c.x === m.x && c.y === m.y) a.corpses.pop(); }, nm = (MONSTERS[m.kind] || MONSTERS.skeleton).name;
      if (d < 6) mana(a, 0.02);
      if (m.debt > a.now) { m.debt = 0; take(); mana(a, 0.08);
        if (K.sumLeft(a, "undead") > 0) { const u = K.recruit(a, "undead", m, 1.3, `ทหารชั้นยอด${nm}`, "undead"); u.src.elite = true; }
        else K.addAlly(a, MONSTERS[m.kind] ? m.kind : "skeleton", `ทหารชั้นยอด${nm}`, m.x, m.y, Math.round(Math.min(m.max * 1.3, K.maxHp(a, p) * 4)), Math.min(m.dmg * 1.3, K.power(a, p) * 2.5), 4, 30, "undead");
        K.say(a, m.x, m.y - 2, "ชำระหนี้!", "#c79bff"); a.events.push({ type: "soul", x: m.x, y: m.y, size: 1.5 }); return; }
      if (a.buff.dnight > 0 && d < 12 && a.allies.length < 60) { take(); K.addAlly(a, MONSTERS[m.kind] ? m.kind : "skeleton", `ศพลุก${nm}`, m.x, m.y, Math.round(Math.min(m.max, K.maxHp(a, p) * 3)), Math.min(m.dmg, K.power(a, p) * 2), 3.6, 20, "undead"); }
    },
  },
  shadow: {
    tick(a, K, p, dt) {
      a.crown = isNight(clock(a.sim.t).hour) || inVeil(a, p);                 // มงกุฎเงา: กลางคืนหรือในม่านราตรี
      if (a.crown) { const mx = manaMax(a.bag, p.lvl); a.mp = Math.min(mx, a.mp + (a.mpCalm ? calmRegen(a.bag, p.lvl) : manaRegen(a.bag, p.lvl)) * 0.5 * dt); }   // ฟื้นมานาเร็วขึ้น 50%
      a.devCk = (a.devCk || 0) - dt; if (a.devCk > 0) return; a.devCk = 0.5;
      a.army.forEach((u, k) => { if (!u.devT || a.now < u.devT) return; u.devT = 0; if (!u.in || u.dead) return; u.in = false;     // เงาที่ถูกกลืนหรือสลายเป็นพายุกลับมาเอง
        const an = k * 2.399; let x = p.x + Math.cos(an) * 1.6, y = p.y + Math.sin(an) * 1.6; if (!K.walkable(a, x, y)) { x = p.x; y = p.y; } const al = K.fieldUnit(a, u, x, y); a.events.push({ type: "soul", x: al.x, y: al.y, size: 1 }); });
    },
    mods(a, p, m) { if (a.crown) m.skill *= 1.1; },
    allySpd: (a, u) => (a.crown && u.tint === "shadow" ? 1.15 : 1),
    hit(a, K, m, dmg) { return a.byAlly && !a.proc && inVeil(a, m) ? dmg * 1.3 : dmg; },     // ทหารเงาที่สู้อยู่ในม่านราตรีแรงขึ้น 30%
    kill(a) { if (a.byAlly) mana(a, 0.01); },                                // เงากลืนกิน: ทหารเงาฆ่าศัตรูคืนมานา 1%
  },
  beast: {
    tick(a, K, p, dt) {
      a.lowHp = p.hp < K.maxHp(a, p) * 0.3;
      if (a.buff.herb > 0) { const mh = K.maxHp(a, p); p.hp = Math.min(mh, p.hp + mh * 0.25 / 6 * dt); for (const u of a.allies) if (u.hp > 0 && !u.decoy) u.hp = Math.min(u.max, u.hp + u.max * 0.25 / 6 * dt); }
      if (a.prey && !(a.preyT > a.now && a.prey.hp > 0)) a.prey = null;
    },
    mods(a, p, m) { if (a.lowHp) { m.speed *= 1.25; m.atk *= 1.15; } if (a.buff.bmoon > 0) m.speed *= 1.3; },   // สัญชาตญาณ · จันทร์เลือด
    hit(a, K, m, dmg) {
      if (m === a.prey && a.preyT > a.now) dmg *= 1.25;                     // ตีตราเหยื่อ: เราและฝูงตีแรงขึ้น 25%
      if (a.byAlly && !a.proc && a.buff.phowl > 0) dmg *= 1.4;
      if (!a.byAlly && !a.proc && a.buff.bmoon > 0 && a.hero.hp > 0) { const mh = K.maxHp(a, a.hero); a.hero.hp = Math.min(mh, a.hero.hp + dmg * 0.1); }   // จันทร์เลือด: ดูดเลือด 10%
      return dmg;
    },
    kill(a, K, m) { if (m === a.prey && a.preyT > a.now) { a.prey = null; mana(a, 0.1); K.say(a, m.x, m.y - 2.4, "ล่าสำเร็จ!", "#ffb46a"); } },   // ล่าสำเร็จ: คืนมานา 10%
  },
  plague: {
    tick(a, K, p, dt) {
      let n = 0; for (const u of a.allies) if (isBug(u) && u.hp > 0) n++; a.bugN = n;
      for (const u of a.allies) if (u.queen && u.hp > 0 && (u.eggT -= dt) <= 0) { u.eggT = 2;            // ราชินีรัง: วางไข่ทุก 2 วิ ศัตรูรอบตัวติดเชื้อ
        if (a.allies.length < 60) bug(a, K, u.x + (a.rand() - 0.5) * 2, u.y + (a.rand() - 0.5) * 2, 15);
        for (const m of a.monsters) if (live(m) && dist(m, u) < 4) infect(a, m, 6); }
      a.infT = (a.infT || 0) - dt; if (a.infT > 0) return; a.infT = 1;        // ทุก 1 วิ: เชื้อแพร่ให้ตัวข้าง ๆ · สายใยรัง ฟื้นมานา
      const I = a.monsters.filter(m => live(m) && m.inf > a.now);
      for (const m of I) for (const o of a.monsters) if (o !== m && live(o) && !(o.inf > a.now) && Math.abs(o.x - m.x) + Math.abs(o.y - m.y) < 3 && a.rand() < 0.35) { infect(a, o, 6); if (a.events.length < 60) a.events.push({ type: "toxic", x: o.x, y: o.y, size: 0.6 }); }
      const k = Math.min(6, I.filter(m => dist(m, p) < 8).length); if (k) mana(a, 0.003 * k);
    },
    mods(a, p, m) { if (a.bugN) m.taken *= 1 - 0.01 * Math.min(12, a.bugN); if (a.buff.chitin > 0) m.taken *= 0.6; },   // เปลือกแข็ง · เปลือกไคติน
    hurt(a, K, m, dmg) { const p = a.hero; if (m && a.buff.chitin > 0 && m.id !== undefined && m.hp > 0 && !m.pvp && dist(m, p) < 2.6) m.dot = { t: 4, tk: 1, d: Math.max(1, K.power(a, p) * 0.3) }; return dmg; },
    hit(a, K, m, dmg) { return m.acidT > a.now ? dmg * 1.2 : dmg; },          // ถุยกรด: เกราะลด โดนแรงขึ้น
    kill(a, K, m) { if (m.inf > a.now && a.allies.length < 60) bug(a, K, m.x, m.y, 20, "แมลงเชื้อ"); },   // ติดเชื้อตายแล้วแตกเป็นแมลงฝ่ายเรา
    noPoison: true,                                                            // เปลือกแข็ง: ติดพิษไม่ได้
  },
  ice: {
    tick(a, K, p, dt) {
      a.stillT = Math.hypot(a.hvx || 0, a.hvy || 0) < 0.3 ? (a.stillT || 0) + dt : 0;            // ความนิ่ง: ยืนนิ่งครบ 1 วิ ระหว่างสู้ฟื้นมานา 3 เท่า
      if (a.stillT >= 1 && !a.mpCalm) { const mx = manaMax(a.bag, p.lvl); a.mp = Math.min(mx, a.mp + manaRegen(a.bag, p.lvl) * 2 * dt); }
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
      if (a.monsters.some(m => live(m) && !m.still && m.frozen > 0 && dist(m, p) < 10)) mana(a, 0.02);
    },
    mods(a, p, m) { if (a.coldG) m.taken *= 0.9; if (a.winter) m.skill *= 1.1; },                  // เลือดเย็น · ฤดูหนาว
    hit(a, K, m, dmg) { return m.frozen > 0 && a.zones.some(z => z.bz === "iceage" && dist(m, z) < z.r) ? dmg * 1.6 : dmg; },   // ยุคน้ำแข็ง: ตัวที่แข็งในวง ×1.6 (รวมแช่แข็ง +25% เดิม = 2 เท่า)
    hurt(a, K, m, dmg) {                                // เกราะน้ำค้างแข็ง: โล่ดูดดาเมจจนหมด · ใครตีเราเดินช้าลงครึ่งหนึ่งและตีช้าลง
      if (!(a.buff.frostarmor > 0)) return dmg;
      if (m && m.id !== undefined && m.hp > 0 && !m.pvp) { m.slow = Math.max(m.slow || 0, 3); m.cd = Math.max(0, m.cd || 0) + 0.5; }
      if (!(a.fsh > 0)) return dmg; const s = Math.min(a.fsh, dmg); a.fsh -= s; if (s >= dmg) { const p = a.hero; K.say(a, p.x, p.y - 1.2, "เกราะน้ำแข็งรับไว้", "#bfeaff"); } return dmg - s;
    },
  },
};
const raceOf = a => RACE[idOf(a)];

/* ---------- จุดเชื่อมที่ action.js เรียก ---------- */
// ทุกเฟรม: ความคลั่งลดเมื่อเลิกสู้ · ความเร็วลูกน้องจากบัฟ (u.spB) และติดตัวเผ่า · ผลต่อเนื่องของเผ่า
export function tick(a, K, p, dt) {
  if (a.fury > 0 && a.calm >= FURY_CALM && !(a.buff.bmoon > 0)) a.fury = Math.max(0, a.fury - FURY_DECAY * dt);
  const R = raceOf(a);
  for (const u of a.allies) { const f = (u.spB && u.spB.t > a.now ? u.spB.k : 1) * (R && R.allySpd ? R.allySpd(a, u) : 1), o = u.bkF || 1; if (f !== o) { u.speed *= f / o; u.bkF = f; } }
  if (R && R.tick) R.tick(a, K, p, dt);
}
export function mods(a, p, m) { const R = RACE[PATHS[p.nation] ? PATHS[p.nation].id : ""]; if (R && R.mods) R.mods(a, p, m); }
// ทุกครั้งที่ตีโดน (หลังตัวคูณอื่นครบ): บอสต้านท่าซ้ำ · ผลของเผ่า · ความคลั่ง
export function onHit(a, K, m, dmg, cx) {
  const me = !a.byAlly && !a.proc;
  if (!m.pvp && !m.pyl) {
    if (cx && cx.sid && me && K.isBoss(m)) dmg = resist(a, K, m, dmg, cx);
    const R = raceOf(a); if (R && R.hit) dmg = Math.max(1, Math.round(R.hit(a, K, m, dmg, cx)));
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
export function onKill(a, K, m) { if (m.pvp || m.pyl) return; const R = raceOf(a); if (R && R.kill) R.kill(a, K, m); }
// โดนตี (ก่อนหักเลือด): ผลของเผ่า · ความคลั่ง +6 · m = null เมื่อโดนผู้เล่นด้วยกัน
export function onHurt(a, K, m, dmg) { const R = raceOf(a); if (R && R.hurt) dmg = R.hurt(a, K, m, dmg); if (dmg > 0 && furyRace(a)) fury(a, FURY_HURT); return dmg; }
// ศัตรูที่ยืนในม่านราตรีตีพลาด 40%
export function miss(a, m) { if (!m || m.x === undefined || !a.zones.length || !inVeil(a, m) || a.rand() >= 0.4) return false; if (a.texts.length < 30) a.texts.push({ x: m.x, y: m.y - 1.6, text: "พลาด!", color: "#c9b2ff", t: 0 }); return true; }
export const noPoison = a => { const R = raceOf(a); return !!(R && R.noPoison); };
