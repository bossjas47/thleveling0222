// เผ่าอสูรเพลิง สายจอมเวทไฟ: เอฟเฟกต์ pixelfx ของหอกเพลิง ห่าหอกเพลิง คุกเพลิง ฝนเพลิง มังกรเพลิงสวรรค์
// หน่วยเป็นพิกเซลของตัวละคร (ช่อง = 16) · ใช้ใน fx.js ด้วย k 1.82 ที่ size 1 ให้ 1 พิกเซลเอฟเฟกต์ = 1 พิกเซลเกม
//   spear = หอกไฟ 1 เล่ม (ตัวเกมคุมผ่าน o.ctl: age อายุ, fly กำลังพุ่ง, ang ทิศ, wait เวลาก่อนยิง, i ลำดับ, big หอกเดี่ยว)
//   fhit = ไฟแตกที่เป้า (หันตามทิศ) · fcast = ประกายไฟตอนปาหอก · fhalo = วงไฟหลังตัวตอนเสกหอก
//   fprison = กำแพงไฟวงกลม (o.r รัศมีพิกเซล, o.t วินาที) · frain = วงเวทไฟบนพื้นตอนเรียกฝน
//   fdragon = มังกรไฟพุ่งเป็นแนว (หันตามทิศ, o.len ระยะเป็นพิกเซล)
import { Particles, Lights, P, PF, Rng, fit, clamp, ease, TAU, WHITE, noise } from "../vendor/pixelfx/core/index.js";
import { flameBlade, flameTongue, firePuff, solid, LAYERS } from "../vendor/pixelfx/fx/fire/_lib.js";

// ไฟแดงส้มทองแบบจอมเวทไฟ (ขอบแดงเข้ม แกนทองเกือบขาว)
const FL = ["#1a0604", "#4a0e08", "#8c1c0c", "#cc3a10", "#f2701f", "#ffae35", "#ffe27a", "#fff8d6"];
const C = fit(FL, 8), H = [...C].reverse();               // H = ร้อนก่อน (0 ขาว → 7 แดงดำ) ตามที่ _lib ใช้
const SPK = [WHITE, C[6], C[5], C[4]];
const seedOf = s => s + Math.floor(Math.random() * 1e6);
const noiseAt = (t, s) => (rate, seed = 0, off = 0) => noise(t * rate + off, seed + s);

// หอกไฟ: แกนทองยาว หัวหอกสามเหลี่ยม เปลวไฟไหลไปทางท้าย
function spearShape(p, t, ang, L, w, fly, n, white) {
  const ux = Math.cos(ang), uy = Math.sin(ang), nx = -uy, ny = ux, N = noiseAt(t, n * 13);
  const tx = ux * L * 0.5, ty = uy * L * 0.5, bx = -ux * L * 0.5, by = -uy * L * 0.5;
  flameBlade(p, tx - ux * 4, ty - uy * 4, -ux, -uy, L * (fly ? 1.5 : 1.05), w, Math.sin(t * 9 + n) * 2, N, n, H, LAYERS, 0.6, fly ? 0.6 : 1.4);
  p.glowLine(bx, by, tx, ty, 7, C[4], 0.22);
  p.line(bx + ux * 3, by + uy * 3, tx, ty, white ? WHITE : C[6], 1);
  p.line(bx + ux * 6 + nx * 0.7, by + uy * 6 + ny * 0.7, tx - ux * 2 + nx * 0.7, ty - uy * 2 + ny * 0.7, C[5], 1);
  const hx = tx + ux * 6, hy = ty + uy * 6, hw = 3;
  p.poly([[tx - ux + nx * hw, ty - uy + ny * hw], [hx, hy], [tx - ux - nx * hw, ty - uy - ny * hw], [tx + ux * 1.5, ty + uy * 1.5]], white ? WHITE : C[6], 1);
  p.line(tx, ty, hx, hy, WHITE, 1);
  p.glow(hx, hy, 6, WHITE, 0.45); p.glow(0, 0, L * 0.5, C[4], 0.16);
}

export const spear = {
  meta: { name: "Flame spear", size: [140, 140], origin: [70, 70], duration: 9, loop: true, fps: 30, options: { seed: 11 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), c = o.ctl || { age: 1, fly: 1, ang: 0, wait: 0, i: 0, big: 0 };
    const ps = new Particles({ rng: R, sparks: SPK, haze: C[4] }), lights = new Lights();
    let t = 0, born = 0, was = 0, flyT = 0;
    return {
      update(dt) {
        t += dt; ps.update(dt); lights.update(dt);
        if (!born && c.age > 0) { born = 1; lights.add(0, 0, 22, C[5], 0.7, 0.3); for (let k = 0; k < 6; k++) ps.spawn(P.EMBER, R.range(-8, 8), R.range(-6, 6), R.range(-10, 10), R.range(-40, -10), R.range(0.3, 0.6), C[5]); }
        const ca = Math.cos(c.ang), sa = Math.sin(c.ang);
        if (c.fly && !was) { was = 1; lights.add(0, 0, 24, C[6], 0.8, 0.15); for (let k = 0; k < 8; k++) { const b = R.range(40, 190), l = R.range(-90, 90); ps.spawn(P.SPARK, 0, 0, -ca * b - sa * l, -sa * b + ca * l, R.range(0.15, 0.4)); } }
        if (c.fly) {                                 // พุ่งอยู่: ลูกไฟเล็กหลุดจากหางไปข้างหลัง
          flyT += dt;
          if (R.next() < dt * 45) { const b = R.range(8, 22), l = R.range(-3, 3), v = R.range(60, 160); ps.spawn(P.FIRE, -ca * b - sa * l, -sa * b + ca * l, -ca * v, -sa * v - 20, R.range(0.15, 0.3), 0, R.range(2, 3.5), 0, PF.SMOKES); }
          if (R.next() < dt * 30) { const v = R.range(160, 300), w = R.range(-50, 50); ps.spawn(P.SPARK, -ca * 10, -sa * 10, -ca * v - sa * w, -sa * v + ca * w, R.range(0.12, 0.25)); }
        } else if (c.age > 0 && R.next() < dt * 14) ps.spawn(P.EMBER, R.range(-10, 10), R.range(-3, 3), 0, R.range(-40, -20), R.range(0.3, 0.5), C[5]);
      },
      draw(p) {
        if (!(c.age > 0)) return;
        const fly = !!c.fly, grow = fly ? 1 : ease.outBack(clamp(c.age / 0.22, 0, 1)), big = c.big ? 1.35 : 1;
        const bob = fly ? 0 : Math.sin(t * 6 + c.i * 1.9) * 1.2, L = 26 * grow * big * (fly ? 1.1 : 1), w = 4.2 * big * (0.5 + 0.5 * grow);
        const white = (!fly && c.age > 0.2 && c.age < 0.26) || (fly && flyT < 0.04);
        ps.draw(p, "back");
        if (bob) p.glow(0, bob, 10, C[4], 0.12);
        spearShape(p, t, c.ang, L, w, fly, (c.i | 0) + 1, white);
        if (!fly && c.wait < 0.1) p.glow(0, 0, 16, WHITE, 0.45 * (1 - clamp(c.wait / 0.1, 0, 1)));
        ps.draw(p, "front"); lights.draw(p);
      },
    };
  },
};

// ไฟแตกที่เป้า: ลูกไฟระเบิดออกครึ่งหน้า (ตามทิศหอก) ประกายไฟ แล้วกลายเป็นควัน
export const fhit = {
  meta: { name: "Flame spear hit", size: [110, 100], origin: [50, 55], duration: 0.9, loop: false, fps: 30, options: { seed: 21 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = new Particles({ rng: R, sparks: SPK, haze: C[4] }), lights = new Lights();
    lights.add(0, 0, 34, C[5], 0.9, 0.35);
    for (let k = 0; k < 12; k++) { const a = R.range(-1.2, 1.2), v = R.range(40, 150); ps.spawn(P.FIRE, 0, 0, Math.cos(a) * v, Math.sin(a) * v - 20, R.range(0.25, 0.5), 0, R.range(3, 6), R.range(0, 0.05), PF.SMOKES); }
    for (let k = 0; k < 14; k++) { const a = R.range(-1.4, 1.4), v = R.range(100, 260); ps.spawn(P.SPARK, 0, 0, Math.cos(a) * v, Math.sin(a) * v, R.range(0.15, 0.4)); }
    let t = 0;
    return {
      update(dt) { t += dt; ps.update(dt); lights.update(dt); },
      draw(p) {
        const f = clamp(1 - t / 0.16, 0, 1);
        if (f > 0) { solid(p, 0, 0, 9 * ease.outQuart(1 - f) + 3, f > 0.6 ? WHITE : C[6]); p.glow(0, 0, 22, C[5], 0.6 * f); }
        ps.draw(p, "back"); ps.draw(p, "front"); lights.draw(p);
      },
    };
  },
};

// ประกายไฟที่มือตอนปาหอก
export const fcast = {
  meta: { name: "Flame cast flash", size: [60, 60], origin: [20, 30], duration: 0.4, loop: false, fps: 30, options: { seed: 31 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = new Particles({ rng: R, sparks: SPK });
    for (let k = 0; k < 8; k++) { const a = R.range(-0.7, 0.7), v = R.range(80, 200); ps.spawn(P.SPARK, 0, 0, Math.cos(a) * v, Math.sin(a) * v, R.range(0.1, 0.25)); }
    let t = 0;
    return {
      update(dt) { t += dt; ps.update(dt); },
      draw(p) {
        const k = clamp(1 - t / 0.2, 0, 1); if (k > 0) { p.glow(0, 0, 14, C[5], 0.6 * k); p.ring(0, 0, 4 + 10 * (1 - k), 1, C[6], k); solid(p, 0, 0, 3 * k, WHITE); }
        ps.draw(p, "front");
      },
    };
  },
};

// วงไฟหลังผู้ร่ายตอนเสกหอก 6 เล่ม: วงแหวนไฟหมุนสองชั้น
export const fhalo = {
  meta: { name: "Flame volley halo", size: [110, 110], origin: [55, 55], duration: 1.1, loop: false, fps: 30, options: { seed: 7 } },
  create() {
    return {
      draw(p, t) {
        const k = clamp(t / 0.25, 0, 1) * clamp((1.05 - t) / 0.3, 0, 1); if (k <= 0) return;
        p.glow(0, 0, 44, C[3], 0.24 * k);
        const r = 32 * ease.outBack(clamp(t / 0.35, 0, 1)), w = t * 2.6;
        for (let j = 0; j < 3; j++) { p.arc(0, 0, r, 1.5, w + j * TAU / 3, w + j * TAU / 3 + 1.3, C[5], 0.9 * k); p.arc(0, 0, r - 6, 1, -w * 1.4 + j * TAU / 3, -w * 1.4 + j * TAU / 3 + 0.8, C[4], 0.7 * k); }
        p.glowRing(0, 0, r, 3, C[4], 0.14 * k);
      },
    };
  },
};

// คุกเพลิง: เสาไฟพุ่งขึ้นทีละต้นวนรอบวง แล้วลุกค้างจนครบเวลา ค่อยยุบลง
export const fprison = {
  meta: { name: "Flame prison", size: [200, 190], origin: [100, 115], duration: 4.5, loop: false, fps: 30, options: { seed: 41, r: 48, t: 4 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), rad = clamp(o.r ?? 48, 16, 88), T = o.t ?? 4, ry = rad * 0.78;
    const n = Math.max(10, Math.round(TAU * rad / 8)), cols = Array.from({ length: n }, (_, i) => ({ a: i / n * TAU + R.range(-0.08, 0.08), h: R.range(16, 24), w: R.range(3.2, 4.4), d: (i / n) * 0.35, s: R.range(0, 9) }));
    const ps = new Particles({ rng: R, sparks: SPK, haze: C[3] }), lights = new Lights();
    lights.add(0, 0, rad * 1.4, C[4], 0.5, T);
    let t = 0;
    return {
      update(dt) {
        t += dt; ps.update(dt); lights.update(dt);
        if (t < T && R.next() < dt * 30) { const a = R.range(0, TAU); ps.spawn(P.EMBER, Math.cos(a) * rad, Math.sin(a) * ry - R.range(4, 14), R.range(-8, 8), R.range(-50, -20), R.range(0.4, 0.8), C[5]); }
        if (t < T && R.next() < dt * 8) { const a = R.range(0, TAU); ps.spawn(P.SMOKE, Math.cos(a) * rad, Math.sin(a) * ry - 18, R.range(-5, 5), R.range(-20, -10), R.range(0.6, 1.1), 0, R.range(3, 5)); }
      },
      draw(p) {
        const end = clamp((T + 0.45 - t) / 0.45, 0, 1); if (end <= 0) return;
        const N = noiseAt(t, 3);
        p.glow(0, 0, rad * 1.1, C[2], 0.18 * end);
        p.ellipse(0, 0, rad, ry, C[1], 0.35 * end);
        p.glowRing(0, 0, rad, 3, C[4], 0.25 * end);
        ps.draw(p, "back");
        const one = (q, front) => {
          const s = Math.sin(q.a); if ((s >= 0) !== front) return;
          const up = ease.outBack(clamp((t - q.d) / 0.22, 0, 1)); if (up <= 0) return;
          const x = Math.cos(q.a) * rad, y = s * ry, h = q.h * up * end * (0.85 + 0.15 * Math.sin(t * 7 + q.s));
          if (t - q.d < 0.08) p.glow(x, y - 6, 8, WHITE, 0.6);
          flameTongue(p, x, y, h, q.w * (0.7 + 0.3 * end), Math.sin(t * 3 + q.s) * 2, N, (q.s * 10) | 0, H);
          solid(p, x, y, 1.6, C[6]);
        };
        for (const q of cols) one(q, false);
        ps.draw(p, "front");
        for (const q of cols) one(q, true);
        lights.draw(p);
      },
    };
  },
};

// วงเวทไฟบนพื้นตอนเรียกฝนเพลิง: วงสองชั้น ขีดอักขระ หมุนช้า สว่างแล้วจาง (รัศมี 40 พิกเซล)
export const frain = {
  meta: { name: "Flame rain sigil", size: [110, 90], origin: [55, 45], duration: 1.4, loop: false, fps: 30, options: { seed: 51 } },
  create() {
    return {
      draw(p, t) {
        const k = clamp(t / 0.2, 0, 1) * clamp((1.4 - t) / 0.5, 0, 1); if (k <= 0) return;
        const r = 40 * ease.outQuart(clamp(t / 0.3, 0, 1)), ry = 0.78, w = t * 1.2;
        p.glow(0, 0, r, C[3], 0.2 * k);
        const ring = (rr, c, a) => { for (let i = 0; i < 48; i++) { const a0 = i / 48 * TAU, a1 = (i + 1) / 48 * TAU; p.line(Math.cos(a0) * rr, Math.sin(a0) * rr * ry, Math.cos(a1) * rr, Math.sin(a1) * rr * ry, c, a); } };
        ring(r, C[5], k); ring(r * 0.82, C[4], k * 0.8);
        for (let i = 0; i < 6; i++) { const a = w + i / 6 * TAU, b = a + TAU / 3; p.line(Math.cos(a) * r * 0.82, Math.sin(a) * r * 0.82 * ry, Math.cos(b) * r * 0.82, Math.sin(b) * r * 0.82 * ry, C[4], 0.7 * k); }
        for (let i = 0; i < 12; i++) { const a = -w * 1.5 + i / 12 * TAU, x = Math.cos(a) * r * 0.91, y = Math.sin(a) * r * 0.91 * ry; p.line(x - 1.5, y, x + 1.5, y, C[6], k); p.line(x, y - 1, x, y + 1, C[6], k); }
        solid(p, 0, 0, 2.5 * k, C[6]);
      },
    };
  },
};

// มังกรเพลิงสวรรค์: หัวมังกรไฟพุ่งไปตามแนว ลำตัวเป็นลูกไฟคดเคี้ยวตามหลัง ถึงปลายทางแล้วสลายเป็นเปลวไฟ
export const fdragon = {
  meta: { name: "Celestial fire dragon", size: [320, 140], origin: [16, 74], duration: 1.6, loop: false, fps: 30, options: { seed: 61, len: 256 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), L = clamp(o.len ?? 256, 48, 296), TRAV = 0.4, SEG = 30, GAP = 5.5;
    const ps = new Particles({ rng: R, sparks: SPK, haze: C[4] }), lights = new Lights();
    lights.add(0, 0, 40, C[5], 0.9, 0.3);
    const path = x => Math.sin(x * 0.045) * 10 * Math.min(1, x / 40);      // ลำตัวคดเป็นคลื่นตามแนว
    let t = 0, boom = false;
    return {
      update(dt) {
        t += dt; ps.update(dt); lights.update(dt);
        const hx = L * clamp(t / TRAV, 0, 1);
        if (t < TRAV) { for (let k = 0; k < 2; k++) { const x = hx - R.range(4, 40); ps.spawn(P.FIRE, x, path(x) + R.range(-6, 6), R.range(-60, -10), R.range(-40, -5), R.range(0.25, 0.55), 0, R.range(3, 6), 0, PF.SMOKES); }
          if (R.next() < dt * 40) ps.spawn(P.SPARK, hx, path(hx), R.range(-200, -60), R.range(-90, 90), R.range(0.15, 0.35)); }
        if (!boom && t >= TRAV) { boom = true; lights.add(L, path(L), 60, C[6], 1, 0.4);
          for (let k = 0; k < 18; k++) { const a = R.range(0, TAU), v = R.range(40, 160); ps.spawn(P.FIRE, L, path(L), Math.cos(a) * v, Math.sin(a) * v * 0.7 - 20, R.range(0.3, 0.6), 0, R.range(4, 8), 0, PF.SMOKES); }
          for (let k = 0; k < 20; k++) { const a = R.range(0, TAU), v = R.range(120, 300); ps.spawn(P.SPARK, L, path(L), Math.cos(a) * v, Math.sin(a) * v, R.range(0.2, 0.5)); } }
      },
      draw(p) {
        const hd = L * ease.outQuad(clamp(t / TRAV, 0, 1)), fade = clamp(1 - (t - TRAV) / 0.7, 0, 1);
        ps.draw(p, "back");
        if (fade > 0) {
          p.glowLine(Math.max(0, hd - SEG * GAP), 0, hd, 0, 22, C[3], 0.25 * fade);
          for (let i = SEG - 1; i >= 0; i--) {                    // ลำตัว: ปล้องไฟจากหางมาคอ ใหญ่ขึ้นใกล้หัว
            const x = hd - 8 - i * GAP; if (x < 0) continue;
            const u = i / SEG, y = path(x) + Math.sin(t * 14 - i * 0.6) * 2 * u, r = (9.5 - 7.5 * u) * (0.55 + 0.45 * fade);
            firePuff(p, x, y, 0.35 + 0.6 * (1 - u) * fade, r, u * 0.6, H, 0.12);
            if (i % 4 === 1 && u < 0.8) { const s = i % 8 === 1 ? -1 : 1; p.tri(x - 3, y - s * r * 0.6, x + 3, y - s * r * 0.6, x - 4, y - s * (r + 5 - 3 * u), C[5], fade); }   // ครีบหลัง
          }
        }
        if (t < TRAV + 0.12) {                                   // หัวมังกร: หันขวา ขากรรไกรอ้า เขาสองข้าง ตาขาว
          const x = hd, y = path(hd), a = clamp((TRAV + 0.12 - t) / 0.12, 0, 1), al = t < TRAV ? 1 : a;
          p.glow(x, y, 26, C[5], 0.45 * al);
          p.poly([[x - 10, y - 8], [x + 4, y - 9], [x + 14, y - 5], [x + 18, y - 2], [x + 6, y], [x - 10, y + 6]], C[4], al);   // กะโหลกบน
          p.poly([[x - 8, y + 2], [x + 6, y + 2], [x + 15, y + 7], [x - 6, y + 9]], C[3], al);                               // ขากรรไกรล่าง
          p.poly([[x - 6, y - 7], [x + 6, y - 7], [x + 12, y - 4], [x - 4, y - 2]], C[6], al);
          p.tri(x - 8, y - 8, x - 4, y - 8, x - 18, y - 18, C[6], al); p.tri(x - 4, y - 8, x, y - 9, x - 10, y - 20, C[5], al);   // เขา
          p.tri(x + 4, y + 2, x + 6, y + 2, x + 5, y + 5, WHITE, al); p.tri(x + 9, y + 3, x + 11, y + 4, x + 10, y + 6, WHITE, al);   // เขี้ยว
          p.line(x + 3, y - 4, x + 6, y - 4, WHITE, al); p.glow(x + 5, y - 4, 4, WHITE, 0.6 * al);                         // ตา
          for (let k = 0; k < 3; k++) p.line(x - 8, y - 2 + k * 3, x - 18 - k * 3, y - 6 + k * 5, C[5], al * 0.8);           // แผงคอ
        }
        if (boom) { const b = clamp(1 - (t - TRAV) / 0.25, 0, 1); if (b > 0) { solid(p, L, path(L), 6 + 18 * (1 - b), b > 0.6 ? WHITE : C[6]); p.glow(L, path(L), 40, C[5], 0.6 * b); } }
        ps.draw(p, "front"); lights.draw(p);
      },
    };
  },
};
