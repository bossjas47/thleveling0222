// ลิ่มน้ำแข็ง (สกิล 2 เอลฟ์น้ำแข็ง): เอฟเฟกต์ pixelfx จากร่าง docs/fx-drafts/ice-volley.js แยกเป็น 3 ชิ้นให้ใช้ในเกมมุมบนได้ทุกทิศ
//   shard = ก้อนน้ำแข็ง 1 ก้อน (ตัวเกมคุมผ่าน o.ctl: age อายุ, fly กำลังพุ่ง, ang ทิศ, wait เวลาที่เหลือก่อนยิง)
//   shardHalo = วงไอเย็นหลังผู้ร่ายตอนก่อตัว · shardHit = แตกกระจายที่เป้า
import { Particles, Bits, B, Lights, P, Rng, fit, sparkle, flare, clamp, ease, TAU, WHITE } from "../vendor/pixelfx/core/index.js";
import { blade } from "../vendor/pixelfx/fx/ice/_lib.js";

const PAL = ["#151a3d", "#212f6b", "#2c58aa", "#3a8bd8", "#62c8f4", "#a6ecff", "#dcfbff", "#ffffff"];
const LEN = 26, WID = 12, FAR = () => 1e9;

export const shard = {
  meta: { name: "Ice shard", size: [120, 120], origin: [60, 60], duration: 9, loop: true, fps: 30, options: { palette: PAL, seed: 7 } },
  create(o) {
    const C = fit(o.palette, 8), R = new Rng(o.seed), c = o.ctl || { age: 1, fly: 1, ang: 0, wait: 0, i: 0 };
    const ps = new Particles({ rng: R, ground: FAR, sparks: [WHITE, C[6], C[5], C[4]], haze: C[4] }), lights = new Lights();
    let t = 0, born = 0, was = 0, flyT = 0;
    return {
      update(dt) {
        t += dt; ps.update(dt); lights.update(dt);
        if (!born && c.age > 0) { born = 1; lights.add(0, 0, 20, C[5], 0.7, 0.3); for (let k = 0; k < 4; k++) ps.spawn(P.STAR, R.range(-7, 7), R.range(-6, 6), 0, 0, R.range(0.25, 0.5), WHITE, 2, R.range(0, 0.2)); }
        const ca = Math.cos(c.ang), sa = Math.sin(c.ang);
        if (c.fly && !was) { was = 1; lights.add(0, 0, 20, C[6], 0.7, 0.14); for (let k = 0; k < 7; k++) { const b = R.range(40, 190), l = R.range(-90, 90); ps.spawn(P.SPARK, 0, 0, -ca * b - sa * l, -sa * b + ca * l, R.range(0.15, 0.4)); } }
        if (c.fly) {                                 // พุ่งอยู่: เกล็ดกับละอองไหลไปข้างหลัง (กรอบภาพเคลื่อนไปกับก้อนน้ำแข็ง)
          flyT += dt;
          if (R.next() < dt * 55) { const b = R.range(4, 16), l = R.range(-2, 2), v = R.range(140, 260), w = R.range(-30, 30); ps.spawn(P.FLAKE, -ca * b - sa * l, -sa * b + ca * l, -ca * v - sa * w, -sa * v + ca * w, R.range(0.2, 0.4), C[6], R.range(1, 2)); }
          if (R.next() < dt * 40) { const v = R.range(220, 380), w = R.range(-40, 40); ps.spawn(P.MOTE, -ca * 8, -sa * 8, -ca * v - sa * w, -sa * v + ca * w, R.range(0.12, 0.25), C[5]); }
        } else if (c.age > 0 && c.age < 0.4 && R.next() < dt * 30) {      // ก่อตัว: ไอเย็นพุ่งเข้าหาก้อน
          const a = R.range(0, TAU), d = R.range(14, 28); ps.spawn(P.STREAK, Math.cos(a) * d, Math.sin(a) * d, -Math.cos(a) * d * 3.2, -Math.sin(a) * d * 3.2, 0.3, C[5]);
        }
      },
      draw(p) {
        if (!(c.age > 0)) return;
        const fly = !!c.fly, grow = fly ? 1 : ease.outBack(clamp(c.age / 0.22, 0, 1)), wait = fly ? 0 : clamp(c.wait / 0.1, 0, 1);
        const a = c.ang, ca = Math.cos(a), sa = Math.sin(a), cy = fly ? 0 : Math.sin(t * 5 + c.i * 1.7) * 1.2, L = LEN * grow * (fly ? 1.15 : 1), w = WID * (0.4 + 0.6 * grow);
        const bx = -ca * L * 0.5, by = cy - sa * L * 0.5, tx = ca * L * 0.5, ty = cy + sa * L * 0.5;
        if (fly) {                                   // หางน้ำแข็ง: ริบบิ้นเรียวไปข้างหลัง สว่างที่โคน
          const n = Math.min(26, flyT * 400), sx = bx, sy = by;
          for (let k = 0; k < 6; k++) { const u0 = k / 6, u1 = (k + 1) / 6, al = 1 - u0; p.line(sx - ca * n * u0, sy - sa * n * u0, sx - ca * n * u1, sy - sa * n * u1, al > 0.7 ? WHITE : al > 0.4 ? C[6] : C[4], al); if (al > 0.5) p.line(sx - ca * n * u0 - sa, sy - sa * n * u0 + ca, sx - ca * n * u1 - sa, sy - sa * n * u1 + ca, C[4], al * 0.6); }
          p.glowLine(sx - ca * n, sy - sa * n, tx, ty, 7, C[4], 0.14);
        }
        const white = (!fly && c.age > 0.2 && c.age < 0.26) || (fly && flyT < 0.035);
        blade(p, bx + ca * 3, by + sa * 3, bx - ca * 4 - sa * 6, by - sa * 4 + ca * 6, w * 0.6, C, { white });      // เงี่ยงสั้นสองอันที่ท้าย ให้เป็นก้อนผลึกแตกแฉก ไม่ใช่เข็ม
        blade(p, bx + ca * 3, by + sa * 3, bx - ca * 5 + sa * 5, by - sa * 5 - ca * 5, w * 0.55, C, { white });
        blade(p, bx, by, tx, ty, w, C, { white, jag: 0.45, glint: fly ? -1 : ((t * 0.9 + c.i * 0.21) % 1) * 1.6 - 0.3 });
        p.glow(0, cy, fly ? 12 : 11, C[4], fly ? 0.35 : 0.22 * grow);
        p.glow(tx, ty, 4, WHITE, fly ? 0.45 : 0.25 * grow);
        if (!fly && wait < 1 && c.wait < 0.1) p.glow(0, cy, 16, WHITE, 0.5 * (1 - wait));
        ps.draw(p, "back"); ps.draw(p, "front"); lights.draw(p);
      },
    };
  },
};

export const shardHalo = {
  meta: { name: "Ice volley halo", size: [110, 110], origin: [55, 55], duration: 1.1, loop: false, fps: 30, options: { palette: PAL, seed: 7 } },
  create(o) {
    const C = fit(o.palette, 8);
    return {
      draw(p, t) {
        const k = clamp(t / 0.3, 0, 1) * clamp((1.05 - t) / 0.3, 0, 1); if (k <= 0) return;
        p.glow(0, 0, 46, C[3], 0.22 * k);
        const r = 34 * ease.outBack(clamp(t / 0.35, 0, 1)), w = t * 2.2;
        for (let j = 0; j < 3; j++) { p.arc(0, 0, r, 1, w + j * TAU / 3, w + j * TAU / 3 + 1.2, C[5], 0.8 * k); p.arc(0, 0, r - 6, 1, -w * 1.4 + j * TAU / 3, -w * 1.4 + j * TAU / 3 + 0.7, C[4], 0.6 * k); }
        p.glowRing(0, 0, r, 3, C[4], 0.12 * k);
      },
    };
  },
};

export const shardHit = {
  meta: { name: "Ice shard shatter", size: [150, 130], origin: [75, 75], duration: 1.5, loop: false, fps: 30, options: { palette: PAL, seed: 7 } },
  create(o) {
    const C = fit(o.palette, 8), R = new Rng(o.seed + Math.floor(Math.random() * 1e6)), floor = () => 26;      // เศษตกถึงพื้นใต้จุดโดนแล้วเด้ง
    const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[6], C[5], C[4]], haze: C[4] }), bits = new Bits({ ground: floor }), lights = new Lights();
    let t = 0;
    lights.add(0, 0, 30, C[4], 0.5, 0.3); lights.add(0, 0, 9, WHITE, 0.7, 0.1);
    for (let k = 0; k < 9; k++) { const a = R.range(0, TAU), sp = R.range(70, 230); bits.add({ kind: B.SHARD, x: 0, y: 0, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 70, a: R.range(0, TAU), va: R.range(-18, 18), s: R.range(2.5, 5.5), c: C[5], g: 1, drag: 1.2, bounce: 0.4, life: R.range(0.6, 1.1) }); }
    for (let k = 0; k < 16; k++) { const a = R.range(0, TAU), sp = R.range(60, 280); ps.spawn(P.SPARK, 0, 0, Math.cos(a) * sp, Math.sin(a) * sp - 50, R.range(0.2, 0.55)); }
    for (let k = 0; k < 6; k++) ps.spawn(P.VAPOUR, R.range(-6, 6), R.range(-6, 6), R.range(-40, 40), R.range(-40, 5), R.range(0.5, 1), C[6], R.range(4, 8));
    for (let k = 0; k < 5; k++) ps.spawn(P.FLAKE, R.range(-8, 8), R.range(-8, 8), R.range(-55, 55), R.range(-70, -10), R.range(0.7, 1.2), C[6], R.range(1, 2.4));
    for (let k = 0; k < 3; k++) ps.spawn(P.STAR, R.range(-14, 14), R.range(-16, 12), 0, -6, R.range(0.5, 1), WHITE, 2, R.range(0.05, 0.5));
    return {
      update(dt) { t += dt; ps.update(dt); bits.update(dt); lights.update(dt); },
      draw(p) {
        if (t < 0.1) { sparkle(p, 0, 0, 9 * (1 - t / 0.1), WHITE, C[5]); flare(p, 0, 0, 12 * (1 - t / 0.1), 0.45, [C[4], C[6], WHITE]); }
        bits.draw(p); ps.draw(p, "back"); ps.draw(p, "front"); lights.draw(p);
      },
    };
  },
};

// ภูเขาน้ำแข็งถล่ม (สกิล 4): เงาบนพื้นขยาย → ก้อนภูเขาน้ำแข็งกว้างเต็มวงตกจากฟ้าถึงพื้นที่ t = FALL → วาบขาว คลื่นกระแทกแผ่ถึงขอบวง
// → ก้อนค้างอยู่ครู่หนึ่งแล้วร้าวทลาย ไอเย็นลอยขึ้นจากทั้งลาน
// วาดที่ความละเอียดครึ่งเดียว (10 พิกเซลต่อช่อง) เพราะกว้างถึง 30 ช่อง · R = รัศมีวงบนพื้น (แนวตั้งบีบ 0.8 ตามมุมกล้อง)
const FALL = 1.2, R = 150, RY = 120, STAY = 0.55, CRUMBLE = 0.5;
// ยอดของภูเขา [ตำแหน่ง x, สูง, ครึ่งความกว้างฐาน] แถวหน้า และแถวหลังที่สูงกว่า มืดกว่า ให้ก้อนมีความลึก
const PEAK_F = [[-104, 62, 46], [-58, 96, 62], [-6, 122, 74], [50, 88, 60], [100, 58, 48], [-128, 30, 26], [130, 28, 24]];
const PEAK_B = [[-84, 104, 58], [-30, 150, 70], [34, 138, 66], [86, 96, 54]];
const hash = (x, y) => (((Math.floor(x) * 73856093) ^ (Math.floor(y) * 19349663)) >>> 0) % 1000;
export const berg = {
  meta: { name: "Iceberg fall", size: [330, 420], origin: [165, 290], duration: FALL + 3.2, loop: false, fps: 30, options: { palette: PAL, seed: 11 } },
  create(o) {
    const C = fit(o.palette, 8), Rn = new Rng(o.seed), floor = () => 60;
    const ps = new Particles({ rng: Rn, ground: floor, sparks: [WHITE, C[6], C[5], C[4]], haze: C[5] }), bits = new Bits({ ground: (x) => 10 + Math.abs(x) * 0.04 }), lights = new Lights();
    let t = 0, hit = 0, broke = 0, mist = 0;
    // หนึ่งแถวของภูเขา: แต่ละจุดหายอดที่ครอบมันอยู่ ด้านซ้ายของสันรับแสง ด้านขวาเป็นเงา มีชั้นน้ำแข็ง รอยร้าว เกล็ดประกาย และหิมะบนยอด
    function range(p, peaks, oy, dim, a, white, base) {
      const K = (i) => C[clamp(i - dim, 0, 7)];
      p.shade(-R, oy - 160, R, oy + base + 2, (x, y, q) => {
        const ax = Math.abs(x) / (R * 0.96); if (ax >= 1) return;
        const yb = oy + base * Math.sqrt(1 - ax * ax);                      // ขอบล่างโค้งตามวงบนพื้น
        let h = 0, pk = null, h2 = 0;
        for (const P0 of peaks) { const v = P0[1] * (1 - Math.abs(x - P0[0]) / P0[2]); if (v > h) { h2 = h; h = v; pk = P0; } else if (v > h2) h2 = v; }
        if (!pk) return; h += (hash(x * 0.25, 7) % 7) - 3;                    // ขอบบนหยักเล็กน้อย
        const top = oy - h, d = y - top; if (d < 0 || y > yb) return;
        q.a = a; if (white) return (q.c = WHITE);
        if (d < 1.2 || yb - y < 1.2 || ax > 0.985) return (q.c = K(0));      // ขอบเข้ม
        const side = x - pk[0] - d * 0.22 * (pk[0] < 0 ? -1 : 1), u = d / Math.max(1, yb - top), lit = side < 0;      // สันเอียงออกจากยอด ไม่เป็นเส้นดิ่ง
        let c = lit ? (u < 0.22 ? 6 : u < 0.55 ? 5 : 4) : (u < 0.3 ? 4 : u < 0.65 ? 3 : 2);
        if (lit && -side > pk[2] * 0.45) c -= 1;                               // หน้าผาด้านรับแสงมีเหลี่ยมย่อยอีกชั้น
        if (d < 5 + (hash(x * 0.5, 3) % 4)) c = 7;                            // หิมะเกาะยอด
        else if (Math.abs(side) < 1.3) c = 7;                                 // สันกลางยอดจับแสง
        else if (h - h2 < 3) c = lit ? 3 : 1;                                 // ร่องระหว่างยอด
        else { const sv = (y - oy) / 23 + side * 0.035 + (hash(Math.floor(x / 14), 9) % 10) * 0.1; if (!lit && sv - Math.floor(sv) < 0.07) c = Math.max(1, c - 1);      // ชั้นน้ำแข็งบาง ๆ เฉพาะด้านเงา ขาดเป็นช่วง
          const cr = (x * 0.9 + (y - oy) * (lit ? 0.5 : -0.5)); if (hash(Math.floor(cr / 29), 5) < 260 && Math.abs(cr % 29) < 1 && u > 0.2 && u < 0.8) c = lit ? 7 : 5;   // รอยร้าวสะท้อนแสง
          else if (hash(x, y) < (lit ? 38 : 12)) c = lit ? 7 : c + 1; }       // เกล็ดประกาย
        if (u > 0.86) c = Math.min(c, 2);                                     // โคนก้อนจมเงา
        q.c = K(c);
      });
    }
    function mountain(p, y, a, white) { range(p, PEAK_B, y - 12, 2, a, white, RY * 0.55); range(p, PEAK_F, y, 0, a, white, RY * 0.8); if (a > 0.9 && !white) { p.glow(-40, y - 70, 60, C[4], 0.18); p.glow(-6, y - 118, 10, WHITE, 0.5); } }
    const cold = (n, life) => { for (let k = 0; k < n; k++) { const a = Rn.range(0, TAU), d = Math.sqrt(Rn.next()); ps.spawn(P.FLAKE, Math.cos(a) * d * R * 0.95, Math.sin(a) * d * RY * 0.9, Rn.range(-14, 14), -Rn.range(18, 52), Rn.range(life * 0.6, life), C[6], Rn.range(1.5, 3)); } };      // ละอองน้ำแข็งลอยขึ้น (ตัวหมอกไอเย็นวาดนุ่ม ๆ ฝั่งเกม)
    return {
      update(dt) {
        t += dt; ps.update(dt); bits.update(dt); lights.update(dt);
        if (!hit && t >= FALL) {
          hit = 1; lights.add(0, -20, 190, C[5], 0.9, 0.5); lights.add(0, -10, 70, WHITE, 1, 0.22);
          for (let k = 0; k < 90; k++) { const a = Rn.range(0, TAU), sp = Rn.range(160, 520); ps.spawn(P.SPARK, Math.cos(a) * R * 0.8, Math.sin(a) * RY * 0.7, Math.cos(a) * sp, Math.sin(a) * sp * 0.6 - 70, Rn.range(0.25, 0.7)); }
          for (let k = 0; k < 30; k++) { const a = Rn.range(0, TAU), sp = Rn.range(160, 400); bits.add({ kind: B.SHARD, x: Math.cos(a) * R * 0.8, y: Math.sin(a) * RY * 0.5 - Rn.range(0, 30), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.5 - Rn.range(120, 320), a: Rn.range(0, TAU), va: Rn.range(-16, 16), s: Rn.range(4, 10), c: C[5], g: 1, drag: 0.9, bounce: 0.35, life: Rn.range(0.8, 1.5) }); }
          cold(40, 1.4);                              // ไอเย็นพวยขึ้นทันทีที่ก้อนถึงพื้น
        }
        if (hit && t < FALL + 2.6) { mist += dt; while (mist > 0.04) { mist -= 0.04; cold(1, 1.5); if (Rn.next() < 0.35) { const a = Rn.range(0, TAU), d = Math.sqrt(Rn.next()); ps.spawn(P.FLAKE, Math.cos(a) * d * R, Math.sin(a) * d * RY, Rn.range(-12, 12), -Rn.range(20, 60), Rn.range(0.8, 1.5), C[6], Rn.range(1, 2.4)); } } }
        if (!broke && t >= FALL + STAY) {
          broke = 1; lights.add(0, -70, 150, C[6], 0.6, 0.35);
          for (let k = 0; k < 60; k++) { const P0 = PEAK_F[k % 5], x = P0[0] + Rn.range(-P0[2], P0[2]) * 0.7, y = -Rn.range(8, P0[1]); bits.add({ kind: k % 3 ? B.SHARD : B.CHUNK, x, y, vx: x * Rn.range(0.6, 2.2), vy: -Rn.range(30, 220), a: Rn.range(0, TAU), va: Rn.range(-14, 14), s: Rn.range(5, 14), c: C[k % 2 ? 5 : 4], g: 1, drag: 0.8, bounce: 0.3, life: Rn.range(0.7, 1.3) }); }
          for (let k = 0; k < 12; k++) ps.spawn(P.STAR, Rn.range(-110, 110), -Rn.range(10, 120), 0, -8, Rn.range(0.5, 1.1), WHITE, 3, Rn.range(0, 0.4));
          cold(10, 1.6);
        }
      },
      draw(p) {
        const u = clamp(t / FALL, 0, 1);
        if (t < FALL) {                              // เงาบนพื้นเข้มและใหญ่ขึ้นตามก้อนที่ใกล้เข้ามา พร้อมวงเตือนขอบเขต
          p.ellipse(0, 0, R * (0.3 + 0.62 * u), RY * (0.3 + 0.62 * u), C[0], 0.2 + 0.35 * u);
          for (let j = 0; j < 40; j++) { const a = j / 40 * TAU + t * 0.6; if (j % 2) p.rect(Math.cos(a) * R - 1, Math.sin(a) * RY - 1, 3, 2, C[5], 0.5 + 0.4 * u); }
          mountain(p, -470 * (1 - u * u), 1, false);
        } else {
          const d = t - FALL, k = clamp(d / 0.45, 0, 1), e = ease.outQuart(k);
          ps.draw(p, "back");
          if (d < STAY) mountain(p, Math.max(0, 5 * (1 - d / 0.12)), 1, d < 0.06);      // ถึงพื้น: เฟรมแรกขาวล้วน ยุบลงเล็กน้อยแล้วนิ่ง
          else if (d < STAY + CRUMBLE) { const q = (d - STAY) / CRUMBLE; mountain(p, q * q * 34, 1 - q, false); }      // ร้าวทลาย: จมลงและจางเป็นเม็ด
          if (k < 1) for (let j = 0; j < 90; j++) { const a = j / 90 * TAU, x = Math.cos(a) * R * (0.7 + 0.5 * e), y = Math.sin(a) * RY * (0.7 + 0.5 * e); p.rect(x - 2, y - 1, 4, 3, k < 0.4 ? WHITE : C[6], 1 - k); }
          if (d < 0.12) flare(p, 0, 20, 90 * (1 - d / 0.12), 0.45, [C[4], C[6], WHITE]);
          bits.draw(p); ps.draw(p, "front"); lights.draw(p); return;
        }
        bits.draw(p); ps.draw(p, "back"); ps.draw(p, "front"); lights.draw(p);
      },
    };
  },
};

// หนามน้ำแข็ง (สกิล 1): ย้ายมาจากร่างที่ผู้ออกแบบอนุมัติ (วงเวท 0.3 วินาที → หนามพุ่ง เด้ง ค้าง แล้วแตก) 1 พิกเซลเอฟเฟกต์ = 1 พิกเซลเกม (16 ต่อช่อง)
import { hex } from "../vendor/pixelfx/core/color.js";
const IC = { deep: hex("#1d5f96"), dark: hex("#2f86bd"), mid: hex("#6fd8f2"), lite: hex("#bfefff"), white: hex("#ffffff"), ring: hex("#8fe6ff"), glow: hex("#3fb6e8"), frost: hex("#eef8ff"), shade: hex("#3a6a9a") };
const CAST = 0.3, S = 1.45, RX = 38 * S, RYI = RX * 0.36;
const cl = (v, a, b) => (v < a ? a : v > b ? b : v), easeO = (t) => 1 - (1 - t) * (1 - t), back = (t) => { const c = 2.2; t = cl(t, 0, 1); return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
function RS(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const dot = (p, x, y, c, a = 1) => p.rect(Math.round(x), Math.round(y), 1, 1, c, cl(a, 0, 1));
function ln(p, x0, y0, x1, y1, c, a) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0; for (let i = 0; i <= n; i++) dot(p, x0 + (x1 - x0) * i / (n || 1), y0 + (y1 - y0) * i / (n || 1), c, a); }
function oval(p, rx, ry, c, a, dash, rot) { const n = Math.ceil(rx * 7); for (let i = 0; i < n; i++) { const an = i / n * TAU; if (dash && Math.floor((an + (rot || 0)) * dash / TAU * 2) % 2) continue; dot(p, Math.cos(an) * rx, Math.sin(an) * ry, c, a); } }
function magic(p, k, rot, a) {
  const rx = RX * (0.55 + 0.45 * easeO(k)), ry = rx * 0.36;
  p.ellipse(0, 0, rx, ry, IC.glow, 0.16 * a); oval(p, rx, ry, IC.ring, a); oval(p, rx - 1, ry - 0.4, IC.glow, a * 0.7);
  if (k > 0.25) oval(p, rx * 0.72, ry * 0.72, IC.mid, a * 0.9, 12, rot);
  if (k > 0.4) oval(p, rx * 0.3, ry * 0.3, IC.lite, a);
  if (k > 0.5) { const P = []; for (let i = 0; i < 6; i++) { const an = rot + i * 1.0472; P.push([Math.cos(an) * rx * 0.72, Math.sin(an) * ry * 0.72]); } for (let i = 0; i < 6; i++) { const q = P[i], w = P[(i + 2) % 6]; ln(p, q[0], q[1], w[0], w[1], IC.mid, a * 0.75); } }
  if (k > 0.7) for (let i = 0; i < 6; i++) { const an = -rot * 1.5 + i * 1.0472 + 0.5, x = Math.cos(an) * rx * 0.87, y = Math.sin(an) * ry * 0.87; dot(p, x, y, IC.white, a); dot(p, x + 1, y, IC.lite, a); dot(p, x, y - 1, IC.lite, a); }
}
function spk(p, x, y, h, w, lean, a = 1) {
  if (h < 2) return; const tx = x + lean, ty = y - h, sy = y - h * 0.42, sl = lean * 0.42;
  p.poly([[x - w, y], [x - w * 0.85 + sl, sy], [tx, ty], [x + sl * 0.6, sy + h * 0.1], [x, y + 1]], IC.lite, a);
  p.poly([[x, y + 1], [x + sl * 0.6, sy + h * 0.1], [tx, ty], [x + w * 0.9 + sl, sy + h * 0.06], [x + w, y]], IC.mid, a);
  p.poly([[x + w * 0.45, y], [x + w * 0.5 + sl, sy + h * 0.12], [tx, ty], [x + w * 0.9 + sl, sy + h * 0.06], [x + w, y]], IC.dark, a);
  ln(p, x - w + 1, y - 1, x - w * 0.85 + sl + 1, sy, IC.white, a); ln(p, x - w * 0.85 + sl + 1, sy, tx, ty + 1, IC.white, a);
  ln(p, x + w, y, x + w * 0.9 + sl, sy + h * 0.06, IC.deep, a); ln(p, x + w * 0.9 + sl, sy + h * 0.06, tx, ty, IC.deep, a * 0.8);
  if (h > 18) ln(p, x - w * 0.3, y - h * 0.2, x - w * 0.1 + sl * 0.5, y - h * 0.5, IC.white, a * 0.7);
  dot(p, tx, ty, IC.white, a);
}
const SPK = []; { const r = RS(7); SPK.push({ dx: 0, dy: 0, h: 46 * S, w: 6 * S, lean: 1, d: 0 });
  for (let i = 0; i < 7; i++) { const an = i / 7 * TAU + 0.4, rr = 0.52 + r() * 0.2; SPK.push({ dx: Math.cos(an) * RX * rr, dy: Math.sin(an) * 13.7 * S * rr, h: (20 + r() * 11) * S, w: (3.4 + r() * 1.4) * S, lean: Math.cos(an) * (5 + r() * 3) * S, d: 0.02 + i * 0.018 }); }
  for (let i = 0; i < 8; i++) { const an = i / 8 * TAU + 0.1, rr = 0.78 + r() * 0.16; SPK.push({ dx: Math.cos(an) * RX * rr, dy: Math.sin(an) * 13.7 * S * rr, h: (7 + r() * 6) * S, w: 2 * S, lean: Math.cos(an) * 3 * S, d: 0.07 + r() * 0.06 }); }
  SPK.sort((a, b) => a.dy - b.dy); }
export const iceRing = {
  meta: { name: "Ice spike circle", size: [150, 120], origin: [75, 90], duration: 2.0, loop: false, fps: 30 },
  draw(p, t) {
    if (t > CAST) { const a = t < 1.3 ? 0.5 : cl(1 - (t - 1.3) / 0.6, 0, 1) * 0.5, r = RS(11); for (let i = 0; i < 60; i++) { const an = r() * TAU, rr = Math.sqrt(r()); p.rect(Math.round(Math.cos(an) * 36 * S * rr), Math.round(Math.sin(an) * 13 * S * rr), 1 + (r() * 3 | 0), 1, IC.frost, a); } }      // คราบน้ำค้างแข็ง
    const ck = cl(t / CAST, 0, 1), ca = t < CAST ? 0.35 + 0.65 * ck : t < 0.9 ? 1 - (t - CAST) / 0.6 * 0.85 : cl(0.15 - (t - 0.9) / 2, 0, 1);
    if (ca > 0.01) magic(p, ck, t * 2.2, ca);
    { const r = RS(21); for (let i = 0; i < 26; i++) { const an = r() * TAU, st = r() * 0.28, life = 0.35 + r() * 0.3, rr = 0.7 + r() * 0.35, tw = r(), u = (t - st) / life; if (u < 0 || u > 1) continue; const x = Math.cos(an) * RX * rr, y = Math.sin(an) * 13.7 * S * rr - u * (10 + tw * 16) * S, a = u < 0.2 ? u * 5 : 1 - (u - 0.2) / 0.8; dot(p, x, y, tw > 0.5 ? IC.white : IC.lite, a); if (tw > 0.75 && u > 0.3 && u < 0.7) { dot(p, x - 1, y, IC.mid, a * 0.8); dot(p, x + 1, y, IC.mid, a * 0.8); dot(p, x, y - 1, IC.mid, a * 0.8); dot(p, x, y + 1, IC.mid, a * 0.8); } } }
    if (t >= CAST && t < CAST + 0.09) { const a = 1 - (t - CAST) / 0.09; p.ellipse(0, 0, 64, 23, hex("#dff6ff"), 0.55 * a); p.glow(0, -20, 60, IC.lite, 0.4 * a); }
    const shat = t > 1.2, su = cl((t - 1.2) / 0.4, 0, 1);
    for (const s of SPK) { const u = (t - CAST - s.d) / 0.16; if (u <= 0) continue; const h = s.h * back(u);
      if (!shat) { p.rect(Math.round(s.dx - s.w - 1), Math.round(s.dy), Math.round(s.w * 2 + 3), 2, IC.shade, 0.3); spk(p, s.dx, s.dy, h, s.w, s.lean); }
      else { const keep = s.h * (1 - su * 1.15); if (keep > 2) spk(p, s.dx, s.dy, keep, s.w * (1 - su * 0.3), s.lean * (1 - su), 1 - su * 0.6); } }
    for (const [t0, n, seed, up] of [[CAST, 30, 31, 80], [1.2, 50, 41, 40]]) { const r = RS(seed); for (let i = 0; i < n; i++) { const an = r() * TAU, v = (20 + r() * 45) * S, vy = up * (0.5 + r()), life = 0.3 + r() * 0.35, h0 = t0 === CAST ? 0 : r() * 52, ox = t0 === CAST ? 0 : (r() - 0.5) * 72, u = t - t0; if (u < 0 || u > life) continue; const x = ox + Math.cos(an) * v * u, y = -h0 + Math.sin(an) * v * 0.3 * u - vy * u + 150 * u * u, a = 1 - u / life; if (y > 24) continue; dot(p, x, y, i % 3 ? IC.lite : IC.white, a); if (i % 2) dot(p, x + 1, y, IC.mid, a); if (i % 4 === 0) dot(p, x, y + 1, IC.dark, a); } }
    if (t > CAST + 0.15 && t < 1.25) { const r = RS(51); for (let i = 0; i < 9; i++) { const s = SPK[(r() * SPK.length) | 0], ph = r(), hh = r(), u = (t * 1.6 + ph) % 1; if (u > 0.35) continue; const x = Math.round(s.dx + s.lean * hh), y = Math.round(s.dy - s.h * hh), a = 1 - Math.abs(u - 0.17) / 0.18; dot(p, x, y, IC.white, a); dot(p, x - 1, y, IC.white, a * 0.6); dot(p, x + 1, y, IC.white, a * 0.6); dot(p, x, y - 1, IC.white, a * 0.6); dot(p, x, y + 1, IC.white, a * 0.6); }
      const r2 = RS(61); for (let i = 0; i < 14; i++) { const ox = (r2() - 0.5) * 110, ph = r2(), u = (t * 0.7 + ph) % 1; p.rect(Math.round(ox + Math.sin(u * 6 + ph * 9) * 3), Math.round(4 - u * 14), 3 + (r2() * 4 | 0), 1, IC.frost, 0.28 * (1 - u)); } }
  },
};
