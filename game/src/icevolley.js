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
