// เผ่าอสูรเพลิง สายจอมเวทไฟ: เอฟเฟกต์ pixelfx ของหอกเพลิง ห่าหอกเพลิง คุกเพลิง ฝนเพลิง มังกรเพลิงสวรรค์ และตัวจักรพรรดิ
// หน่วยเป็นพิกเซลของตัวละคร (ช่อง = 16) · ใช้ใน fx.js ด้วย k 1.82 ที่ size 1 ให้ 1 พิกเซลเอฟเฟกต์ = 1 พิกเซลเกม
//   spear = หอกไฟ 1 เล่ม (ตัวเกมคุมผ่าน o.ctl: age อายุ, fly กำลังพุ่ง, ang ทิศ, wait เวลาก่อนยิง, i ลำดับ, big หอกเดี่ยว)
//   fhit = หอกปักแล้วไฟระเบิด (หันตามทิศ) · fcast = ประกายไฟที่มือตอนปา · fhalo = วงเวทไฟหลังตัวตอนเสกหอก
//   fprison = กำแพงไฟวงกลม (o.r รัศมีพิกเซล, o.t วินาที) · frain = วงเวทไฟบนพื้น · fdrop = ลูกไฟ 1 ลูกของฝนเพลิงตกกระแทกพื้น
//   fdragon = มังกรไฟพุ่งเป็นแนว (หันตามทิศ, o.len ระยะเป็นพิกเซล)
//   faura = วงไฟใต้เท้าจักรพรรดิ (ลูป) · palm = ลูกไฟลอยเหนือฝ่ามือ (ลูป)
// ไฟกับควันที่หลุดออกไปและแสงกระแทกใช้สูตรเดียวกับ fire/meteor ของ pixelfx (ดัดแปลงจากเอฟเฟกต์โอเพนซอร์สของ Sprite Fusion, MIT, Hugo Duprez)
import { Particles, Lights, P, PF, Rng, fit, clamp, smooth, ease, TAU, WHITE, noise, rand, hex, mix, flare, band } from "../vendor/pixelfx/core/index.js";
import { flameBlade, flameTongue, firePuff, solid, soft, simDraw, floorLight, noiseFor, LAYERS } from "../vendor/pixelfx/fx/fire/_lib.js";

// ไฟจอมเวท: ขอบแดงเลือดหมู ส้ม ทอง แกนขาวอมเหลือง (เหมือนอุกกาบาตของ pixelfx แต่ทองกว่า)
const F = fit(["#2a0a0a", "#5a120e", "#9a1e14", "#d8361a", "#f6681e", "#ffa42e", "#ffd650", "#fff2a0", "#ffffff"], 9);
const H = [...F].reverse();                                   // ร้อนก่อน: H[0] ขาว … H[8] แดงดำ
const SPK = [H[1], H[2], H[3], H[4]], GLOW = mix(mix(H[3], H[4], 0.5), WHITE, 0.2), SOOT = hex("#140c10"), SOOT2 = hex("#22141a");
const seedOf = s => s + Math.floor(Math.random() * 1e6);
const nz = (t, s) => (rate, seed = 0, off = 0) => noise(t * rate + off, seed + s);
const pf = (R) => new Particles({ rng: R, sparks: SPK, haze: H[4] });

// วงเวทแบนบนพื้น (มุมบน ry = 0.78) วงนอก วงใน ขีดอักขระ ดาวหกแฉกหมุน
function sigil(p, x, y, r, rot, k, ry = 0.78) {
  if (k <= 0 || r < 2) return;
  const ring = (rr, c, a) => { const m = Math.max(16, Math.round(rr * 1.6)); for (let i = 0; i < m; i++) { const a0 = i / m * TAU, a1 = (i + 1) / m * TAU; p.line(x + Math.cos(a0) * rr, y + Math.sin(a0) * rr * ry, x + Math.cos(a1) * rr, y + Math.sin(a1) * rr * ry, c, a); } };
  ring(r, F[6], k); ring(r * 0.86, F[4], k * 0.9);
  for (let i = 0; i < 6; i++) { const a = rot + i / 6 * TAU, b = a + TAU / 3, q = r * 0.84; p.line(x + Math.cos(a) * q, y + Math.sin(a) * q * ry, x + Math.cos(b) * q, y + Math.sin(b) * q * ry, F[5], 0.75 * k); }
  for (let i = 0; i < 12; i++) { const a = -rot * 1.4 + i / 12 * TAU, gx = x + Math.cos(a) * r * 0.93, gy = y + Math.sin(a) * r * 0.93 * ry; p.dot(gx, gy, F[7], k); if (i % 2) p.dot(gx + 1, gy, F[6], k); else p.dot(gx, gy - 1, F[6], k); }
  ring(r * 0.3, F[5], k * 0.8);
}

/* ---------------- หอกไฟ ---------------- */
// หอกหันไปทาง ang: หางไฟสามแฉกไหลไปข้างหลัง ด้ามทอง หัวหอกใบไม้มีขอบเข้ม คมหน้าเป็นสีขาว
function spearBody(p, t, ang, L, w, fly, n, white, alpha = 1) {
  const ux = Math.cos(ang), uy = Math.sin(ang), nx = -uy, ny = ux, N = nz(t, n * 13);
  const tx = ux * L * 0.5, ty = uy * L * 0.5, bx = -ux * L * 0.5, by = -uy * L * 0.5;
  const tails = fly ? [[1.7, 1, 0], [1.25, 0.8, -2.2], [1.25, 0.8, 2.2]] : [[1.0, 0.9, 0]];
  tails.forEach(([lk, wk, off], i) => flameBlade(p, tx - ux * 5 + nx * off, ty - uy * 5 + ny * off, -ux, -uy, L * lk * (0.88 + 0.18 * N(6, n + i)), w * wk, N(3, n + i + 4) * 3, N, n * 7 + i, H, LAYERS, 0.55, fly ? 0.7 : 1.6));
  p.glowLine(bx, by, tx, ty, 8, GLOW, 0.24 * alpha);
  p.line(bx + ux * 2 - nx, by + uy * 2 - ny, tx - nx, ty - ny, F[3], alpha);             // ด้าม: ขอบล่างเข้ม เส้นกลางทอง ขอบบนสว่าง
  p.line(bx + ux * 2, by + uy * 2, tx, ty, white ? WHITE : F[6], alpha);
  p.line(bx + ux * 4 + nx * 0.8, by + uy * 4 + ny * 0.8, tx + nx * 0.8, ty + ny * 0.8, F[7], alpha);
  const hl = 9, hw = 3.4, hx = tx + ux * hl, hy = ty + uy * hl, mx = tx + ux * 3, my = ty + uy * 3;      // หัวหอก
  const leaf = s => [[tx - ux * 1 + nx * hw * 0.5 * s, ty - uy * 1 + ny * hw * 0.5 * s], [mx + nx * hw * s, my + ny * hw * s], [hx + ux * s * 0.5, hy + uy * s * 0.5]];
  p.poly([...leaf(1.25), [hx + ux, hy + uy], ...leaf(-1.25).reverse()], F[2], alpha);
  p.poly([...leaf(1), [hx, hy], ...leaf(-1).reverse()], white ? WHITE : F[6], alpha);
  p.poly([[mx, my], [mx + nx * hw * 0.7, my + ny * hw * 0.7], [hx, hy]], F[7], alpha);
  p.line(tx, ty, hx, hy, WHITE, alpha);
  p.dot(tx - ux * 1.5 + nx * 2, ty - uy * 1.5 + ny * 2, F[5], alpha); p.dot(tx - ux * 1.5 - nx * 2, ty - uy * 1.5 - ny * 2, F[5], alpha);   // ปลอกรัดคอหอก
  p.glow(hx, hy, 7, WHITE, 0.4 * alpha); p.glow(0, 0, L * 0.55, GLOW, 0.14 * alpha);
}

export const spear = {
  meta: { name: "Flame spear", size: [150, 150], origin: [75, 75], duration: 9, loop: true, fps: 30, options: { seed: 11 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), c = o.ctl || { age: 1, fly: 1, ang: 0, wait: 0, i: 0, big: 0 }, ps = pf(R), lights = new Lights();
    let t = 0, born = 0, was = 0, flyT = 0;
    return {
      update(dt) {
        t += dt; ps.update(dt); lights.update(dt);
        const ca = Math.cos(c.ang), sa = Math.sin(c.ang);
        if (!born && c.age > 0) { born = 1; lights.add(0, 0, 22, GLOW, 0.8, 0.3);                       // ก่อตัว: ไฟพวยพุ่งรวมเป็นหอก
          for (let k = 0; k < 8; k++) { const a = R.range(0, TAU), d = R.range(10, 18); ps.spawn(P.FIRE, Math.cos(a) * d, Math.sin(a) * d, -Math.cos(a) * d * 4, -Math.sin(a) * d * 4, R.range(0.18, 0.3), 0, R.range(2, 3.5)); } }
        if (c.fly && !was) { was = 1; lights.add(0, 0, 26, WHITE, 0.9, 0.12);                          // ยิงออก: แรงระเบิดหลังหอก
          for (let k = 0; k < 10; k++) { const b = R.range(40, 200), l = R.range(-110, 110); ps.spawn(P.SPARK, -ca * 8, -sa * 8, -ca * b - sa * l, -sa * b + ca * l, R.range(0.15, 0.4)); }
          for (let k = 0; k < 5; k++) { const l = R.range(-60, 60); ps.spawn(P.FIRE, -ca * 10, -sa * 10, -ca * 40 - sa * l, -sa * 40 + ca * l, R.range(0.25, 0.4), 0, R.range(3, 5), 0, PF.SMOKES); } }
        if (c.fly) {                                 // พุ่ง: ลูกไฟหลุดจากหางกลายเป็นควัน ประกายพรม
          flyT += dt;
          if (R.chance(dt * 50)) { const b = R.range(12, 30), l = R.range(-3, 3), v = R.range(40, 120); ps.spawn(P.FIRE, -ca * b - sa * l, -sa * b + ca * l, -ca * v + R.range(-15, 15), -sa * v - R.range(10, 40), R.range(0.2, 0.4), 0, R.range(2, 4), 0, R.chance(0.5) ? PF.SMOKES : 0); }
          if (R.chance(dt * 35)) { const v = R.range(150, 280), w = R.range(-60, 60); ps.spawn(P.SPARK, -ca * 12, -sa * 12, -ca * v - sa * w, -sa * v + ca * w, R.range(0.12, 0.3)); }
        } else if (c.age > 0 && R.chance(dt * 16)) ps.spawn(P.EMBER, R.range(-12, 12), R.range(-4, 4), R.range(-6, 6), R.range(-45, -20), R.range(0.4, 0.7), H[3]);
      },
      draw(p) {
        if (!(c.age > 0)) return;
        const fly = !!c.fly, grow = fly ? 1 : ease.outBack(clamp(c.age / 0.22, 0, 1)), big = c.big ? 1.3 : 1;
        const L = 26 * grow * big * (fly ? 1.1 : 1), w = 4.4 * big * (0.5 + 0.5 * grow), white = (!fly && c.age > 0.2 && c.age < 0.26) || (fly && flyT < 0.04);
        simDraw(p, ps, H, "back");
        if (!fly) {                                  // ลอยรอ: วงเวทเล็กหมุนหลังหอก
          const g = clamp(c.age / 0.3, 0, 1); sigil(p, 0, 0, 9 * g, t * 3 + c.i, 0.8 * g, 1);
          if (c.wait < 0.1) p.glow(0, 0, 18, WHITE, 0.5 * (1 - clamp(c.wait / 0.1, 0, 1)));
        }
        spearBody(p, t, c.ang, L, w, fly, (c.i | 0) + 1, white);
        simDraw(p, ps, H, "front"); lights.draw(p);
      },
    };
  },
};

/* ---------------- หอกปักแล้วระเบิด ---------------- */
export const fhit = {
  meta: { name: "Flame spear burst", size: [130, 120], origin: [55, 66], duration: 1.1, loop: false, fps: 30, options: { seed: 21 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = pf(R), lights = new Lights();
    lights.add(0, 0, 44, GLOW, 0.95, 0.4); lights.add(0, 0, 18, WHITE, 0.9, 0.08);
    for (let k = 0; k < 16; k++) { const a = R.range(-1.1, 1.1), v = R.range(40, 170); ps.spawn(P.FIRE, R.range(-2, 2), R.range(-2, 2), Math.cos(a) * v, Math.sin(a) * v * 0.8 - 25, R.range(0.3, 0.6), 0, R.range(3.5, 7), 0, R.chance(0.6) ? PF.SMOKES : 0); }
    for (let k = 0; k < 5; k++) ps.spawn(P.FIRE, R.range(-3, 3), 0, R.range(-20, 20), -R.range(60, 120), R.range(0.4, 0.6), 0, R.range(4, 6), R.range(0, 0.06), PF.SMOKES | PF.BIG);
    for (let k = 0; k < 30; k++) { const a = R.range(-1.5, 1.5), v = R.range(110, 300); ps.spawn(P.SPARK, 0, 0, Math.cos(a) * v, Math.sin(a) * v, R.range(0.15, 0.45)); }
    for (let k = 0; k < 10; k++) { const a = R.range(0, TAU), v = R.range(30, 90); ps.spawn(P.EMBER, 0, 0, Math.cos(a) * v, Math.sin(a) * v - 50, R.range(0.6, 1), H[3]); }
    let t = 0;
    return {
      update(dt) { t += dt; ps.update(dt); lights.update(dt); },
      draw(p) {
        simDraw(p, ps, H, "back");
        const k = t / 0.35; if (k < 1) band(p, 0, 0, 30 * ease.outCubic(k), 0.75, Math.max(1, 4 * (1 - k)), 1.1 - k, [H[6], H[4], H[2], H[1]]);
        const f = t / 0.09; if (f < 1) { p.circle(0, 0, 10 * (1 - f * 0.3) + 1.5, H[3]); p.circle(0, 0, 10 * (1 - f * 0.3), f < 0.5 ? H[1] : H[2]); p.circle(0, 0, 6 * (1 - f * 0.3), f < 0.5 ? WHITE : H[1]); }
        const fr = t / 0.22; if (fr < 1) flare(p, 0, 0, 30 * Math.pow(1 - fr, 1.4), 1 - fr, [H[6], H[4], H[2], H[1]]);
        simDraw(p, ps, H, "front"); lights.draw(p);
      },
    };
  },
};

/* ---------------- ประกายที่มือตอนปาหอก ---------------- */
export const fcast = {
  meta: { name: "Flame cast flash", size: [70, 60], origin: [22, 30], duration: 0.45, loop: false, fps: 30, options: { seed: 31 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = pf(R);
    for (let k = 0; k < 10; k++) { const a = R.range(-0.8, 0.8), v = R.range(90, 220); ps.spawn(P.SPARK, 0, 0, Math.cos(a) * v, Math.sin(a) * v, R.range(0.1, 0.25)); }
    for (let k = 0; k < 4; k++) { const a = R.range(-0.6, 0.6), v = R.range(40, 90); ps.spawn(P.FIRE, 0, 0, Math.cos(a) * v, Math.sin(a) * v - 10, R.range(0.15, 0.3), 0, R.range(2, 3.5)); }
    let t = 0;
    return {
      update(dt) { t += dt; ps.update(dt); },
      draw(p) {
        const k = 1 - t / 0.22; if (k > 0) { flare(p, 0, 0, 16 * k, k, [H[6], H[4], H[2], H[1]]); solid(p, 0, 0, 3.5 * k, WHITE); p.glow(0, 0, 14, GLOW, 0.6 * k); }
        simDraw(p, ps, H);
      },
    };
  },
};

/* ---------------- วงเวทไฟหลังตัวตอนเสกหอก 6 เล่ม ---------------- */
export const fhalo = {
  meta: { name: "Flame volley sigil", size: [110, 110], origin: [55, 60], duration: 1.2, loop: false, fps: 30, options: { seed: 7 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = pf(R), tg = Array.from({ length: 10 }, (_, i) => ({ a: i / 10 * TAU, h: R.range(5, 9), s: R.range(0, 9) }));
    let t = 0;
    return {
      update(dt) { t += dt; ps.update(dt); if (t < 0.8 && R.chance(dt * 30)) { const a = R.range(0, TAU); ps.spawn(P.EMBER, Math.cos(a) * 26, Math.sin(a) * 26, 0, -R.range(30, 60), R.range(0.4, 0.7), H[3]); } },
      draw(p) {
        const k = clamp(t / 0.2, 0, 1) * clamp((1.15 - t) / 0.35, 0, 1); if (k <= 0) return simDraw(p, ps, H);
        const r = 28 * ease.outBack(clamp(t / 0.3, 0, 1)), N = nz(t, 5);
        p.glow(0, 0, 40, F[3], 0.25 * k);
        sigil(p, 0, 0, r, t * 2.2, k, 1);
        for (const q of tg) { const a = q.a + t * 2.2, x = Math.cos(a) * r, y = Math.sin(a) * r; flameTongue(p, x, y + 1, q.h * k * (0.8 + 0.3 * N(8, q.s)), 1.8, N(4, q.s) * 1.5, N, (q.s * 10) | 0, H); }
        simDraw(p, ps, H);
      },
    };
  },
};

/* ---------------- คุกเพลิง ---------------- */
export const fprison = {
  meta: { name: "Flame prison", size: [220, 200], origin: [110, 120], duration: 4.6, loop: false, fps: 30, options: { seed: 41, r: 48, t: 4 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), rad = clamp(o.r ?? 48, 16, 92), T = o.t ?? 4, RY = 0.72, ry = rad * RY;
    const n = Math.max(12, Math.round(TAU * rad / 5.5));
    const cols = Array.from({ length: n }, (_, i) => ({ a: (i + R.range(-0.25, 0.25)) / n * TAU, h: R.range(18, 30) * (i % 3 ? 0.8 : 1.15), w: R.range(3, 4.6), d: (i / n) * 0.3, s: R.range(0, 99) | 0, lit: false }));
    const cracks = Array.from({ length: Math.round(rad * 3) }, () => ({ a: R.range(0, TAU), d: R.range(-3, 3) }));
    const ps = pf(R), lights = new Lights();
    lights.add(0, -10, rad * 1.5, GLOW, 0.55, T);
    let t = 0, boom = false;
    return {
      update(dt) {
        t += dt; ps.update(dt); lights.update(dt);
        for (const q of cols) if (!q.lit && t >= q.d) {                         // เสาไฟพุ่งขึ้น: ไฟพวยกับประกาย
          q.lit = true; const x = Math.cos(q.a) * rad, y = Math.sin(q.a) * ry;
          for (let k = 0; k < 2; k++) ps.spawn(P.FIRE, x, y - 4, R.range(-15, 15), -R.range(80, 150), R.range(0.3, 0.5), 0, R.range(3, 5), 0, PF.SMOKES);
          for (let k = 0; k < 3; k++) ps.spawn(P.SPARK, x, y, R.range(-60, 60), -R.range(80, 220), R.range(0.2, 0.4));
        }
        if (!boom && t > 0.32) { boom = true; lights.add(0, 0, rad * 1.6, WHITE, 0.5, 0.15); }
        if (t < T) {
          if (R.chance(dt * 40)) { const a = R.range(0, TAU); ps.spawn(P.EMBER, Math.cos(a) * rad, Math.sin(a) * ry - R.range(6, 22), R.range(-10, 10), R.range(-60, -25), R.range(0.5, 1), H[3]); }
          if (R.chance(dt * 10)) { const a = R.range(0, TAU); ps.spawn(P.SMOKE, Math.cos(a) * rad, Math.sin(a) * ry - 26, R.range(-6, 6), R.range(-24, -12), R.range(0.8, 1.4), 0, R.range(4, 7), 0, PF.BIG); }
          if (R.chance(dt * 18)) { const a = R.range(0, TAU); ps.spawn(P.FIRE, Math.cos(a) * rad, Math.sin(a) * ry - 16, R.range(-8, 8), -R.range(30, 60), R.range(0.25, 0.45), 0, R.range(2, 3.5), 0, PF.SMOKES); }
        } else if (t - dt < T) for (const q of cols) if (q.s % 2) ps.spawn(P.FIRE, Math.cos(q.a) * rad, Math.sin(q.a) * ry - 6, R.range(-10, 10), -R.range(30, 70), R.range(0.3, 0.5), 0, R.range(2.5, 4), 0, PF.SMOKES);
      },
      draw(p) {
        const end = clamp((T + 0.5 - t) / 0.5, 0, 1), on = clamp(t / 0.3, 0, 1), N = nz(t, 3);
        if (end > 0) {                                                           // พื้น: แสงในวง รอยไหม้เป็นวง รอยร้าวเรือง
          floorLight(p, 0, 0, rad * 1.05, ry * 1.05, GLOW, 0.5 * on * end);
          for (const q of cracks) { const x = Math.cos(q.a) * (rad + q.d), y = Math.sin(q.a) * (rad + q.d) * RY, h = rand(Math.round(x), Math.round(y), 5); p.dot(x, y, h < 0.25 * end ? H[3] : h < 0.6 ? SOOT : SOOT2, on * (0.6 + 0.4 * end)); }
          p.glowRing(0, 0, rad, 4, H[4], 0.18 * on * end);
        }
        simDraw(p, ps, H, "back");
        const k = (t - 0.3) / 0.45; if (k > 0 && k < 1) band(p, 0, 0, rad + 14 * ease.outCubic(k), RY, Math.max(1, 4 * (1 - k)), 1.1 - k, [H[6], H[4], H[2], H[1]]);
        const one = (q, front) => {
          const s = Math.sin(q.a); if ((s >= 0) !== front) return;
          const up = ease.outBack(clamp((t - q.d) / 0.2, 0, 1)); if (up <= 0 || end <= 0) return;
          const x = Math.cos(q.a) * rad, y = s * ry, br = 0.82 + 0.18 * N(6, q.s), h = q.h * up * (0.25 + 0.75 * end) * br * (front ? 1 : 0.85);
          if (t - q.d < 0.07) { solid(p, x, y - 5, 4, WHITE); p.glow(x, y - 6, 10, WHITE, 0.6); }
          flameTongue(p, x, y, h, q.w * (0.6 + 0.4 * end), N(2, q.s + 3) * 3 - 1, N, q.s, H, LAYERS, 0.6, 1.4);
          if (front) solid(p, x, y, 1.4, H[2]);
        };
        for (const q of cols) one(q, false);
        if (end > 0) p.glow(0, -8, rad * 0.9, GLOW, 0.12 * on * end);
        for (const q of cols) one(q, true);
        simDraw(p, ps, H, "front"); lights.draw(p);
      },
    };
  },
};

/* ---------------- วงเวทฝนเพลิงบนพื้น (รัศมี 40 พิกเซล) ---------------- */
export const frain = {
  meta: { name: "Flame rain sigil", size: [110, 100], origin: [55, 55], duration: 1.6, loop: false, fps: 30, options: { seed: 51 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = pf(R), tg = Array.from({ length: 16 }, (_, i) => ({ a: i / 16 * TAU, h: R.range(4, 8), s: R.range(0, 99) | 0 }));
    let t = 0;
    return {
      update(dt) { t += dt; ps.update(dt); if (t < 1 && R.chance(dt * 40)) { const a = R.range(0, TAU), d = R.range(0, 40); ps.spawn(P.EMBER, Math.cos(a) * d, Math.sin(a) * d * 0.78, 0, -R.range(40, 90), R.range(0.5, 0.9), H[3]); } },
      draw(p) {
        const k = clamp(t / 0.18, 0, 1) * clamp((1.6 - t) / 0.6, 0, 1); if (k <= 0) return simDraw(p, ps, H);
        const r = 40 * ease.outQuart(clamp(t / 0.3, 0, 1)), N = nz(t, 9);
        floorLight(p, 0, 0, r * 1.1, r * 0.86, GLOW, 0.6 * k);
        sigil(p, 0, 0, r, t * 1.3, k);
        for (const q of tg) { const x = Math.cos(q.a - t) * r, y = Math.sin(q.a - t) * r * 0.78; flameTongue(p, x, y, q.h * k * (0.8 + 0.3 * N(7, q.s)), 1.8, N(3, q.s) * 1.5, N, q.s, H); }
        solid(p, 0, 0, 2.5 * k, F[7]); p.glow(0, 0, 10, WHITE, 0.4 * k);
        simDraw(p, ps, H);
      },
    };
  },
};

/* ---------------- ลูกไฟ 1 ลูกของฝนเพลิง: ดิ่งจากฟ้าเฉียงลงแล้วกระแทกพื้น ---------------- */
export const fdrop = {
  meta: { name: "Flame rain drop", size: [130, 140], origin: [78, 110], duration: 1.2, loop: false, fps: 30, options: { seed: 71 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = pf(R), lights = new Lights(), HIT = 0.26, FX = -34 + R.range(-6, 6), FY = -90, n = R.int(0, 999);
    const len = Math.hypot(FX, FY), ux = -FX / len, uy = -FY / len;
    let t = 0, hit = false;
    return {
      update(dt) {
        t += dt; ps.update(dt); lights.update(dt);
        if (t < HIT) { const k = t / HIT, x = FX * (1 - k), y = FY * (1 - k); if (R.chance(dt * 60)) ps.spawn(P.FIRE, x - ux * 6, y - uy * 6, R.range(-15, 15), R.range(-25, 0), R.range(0.2, 0.35), 0, R.range(2, 3.5), 0, PF.SMOKES); }
        else if (!hit) { hit = true; lights.add(0, -10, 44, GLOW, 0.9, 0.35); lights.add(0, -6, 16, WHITE, 0.9, 0.08);
          for (let k = 0; k < 12; k++) { const a = -Math.PI / 2 + R.range(-1.3, 1.3), v = R.range(40, 150); ps.spawn(P.FIRE, R.range(-4, 4), -2, Math.cos(a) * v, Math.sin(a) * v * 0.7 - 20, R.range(0.35, 0.7), 0, R.range(3.5, 6.5), 0, R.chance(0.6) ? PF.SMOKES | PF.BIG : 0); }
          for (let k = 0; k < 22; k++) { const a = -Math.PI / 2 + R.range(-1.4, 1.4), v = R.range(90, 240); ps.spawn(P.SPARK, 0, -2, Math.cos(a) * v, Math.sin(a) * v, R.range(0.2, 0.5)); }
          for (let k = 0; k < 8; k++) { const a = R.range(0, TAU), v = R.range(30, 90); ps.spawn(P.EMBER, 0, -4, Math.cos(a) * v, Math.sin(a) * v - 60, R.range(0.6, 1.1), H[3]); } }
      },
      draw(p) {
        const a = t - HIT, N = nz(t, n);
        if (a > 0) {                                                              // หลุมเรืองไฟที่พื้น ค่อยเย็นเป็นเขม่า
          const e = 1 - smooth(0.7, 1.15, t), rx = 14 * Math.min(1, a / 0.06);
          for (let y = -2; y <= 2; y++) for (let x = Math.floor(-rx); x <= Math.ceil(rx); x++) {
            const dx = (x + 0.5) / rx, dy = (y + 0.5) / 4, d = Math.sqrt(dx * dx + dy * dy); if (d > 1) continue;
            const T0 = Math.pow(clamp(1 - a / 0.8), 1.3) * (1.2 - d) - rand(x * 7 + y, n) * 0.3;
            p.dot(x, y, T0 > 0.05 ? H[Math.min(8, Math.floor((1 - Math.min(1, T0)) * 8))] : d < 0.6 ? SOOT : SOOT2, e);
          }
        }
        simDraw(p, ps, H, "back");
        if (t < HIT) { const k = t / HIT, x = FX * (1 - k), y = FY * (1 - k);
          floorLight(p, 0, 0, 10 + 14 * k, 5, GLOW, 0.5 * k * k);
          [[26, 5.5, 0], [18, 5, -2], [18, 5, 2]].forEach(([L, w, off], i) => flameBlade(p, x - uy * off, y + ux * off, -ux, -uy, L * (0.85 + 0.25 * N(5, i)), w, N(3, i + 3) * 2, N, n + i, H, LAYERS, 0.5, 1.4));
          solid(p, x, y, 4, H[2]); solid(p, x - 0.6, y - 0.8, 2.8, H[0]); p.glow(x, y, 22, GLOW, 0.5); }
        const f = a / 0.08; if (f > 0 && f < 1) { p.circle(0, -4, 8 * (1 - f * 0.3) + 1.5, H[3]); p.circle(0, -4, 8 * (1 - f * 0.3), f < 0.5 ? H[1] : H[2]); p.circle(0, -4, 5 * (1 - f * 0.3), f < 0.5 ? WHITE : H[1]); }
        const b = a / 0.4; if (b > 0 && b < 1) band(p, 0, 0, 28 * ease.outCubic(b), 0.4, Math.max(1, 4 * (1 - b)), 1.1 - b, [H[6], H[4], H[2], H[1]]);
        const fr = a / 0.2; if (fr > 0 && fr < 1) flare(p, 0, -4, 26 * Math.pow(1 - fr, 1.4), 1 - fr, [H[6], H[4], H[2], H[1]]);
        simDraw(p, ps, H, "front"); lights.draw(p);
      },
    };
  },
};

/* ---------------- มังกรเพลิงสวรรค์ ---------------- */
// หัวมังกรหันขวาที่ (x, y): แผงคอไฟ เขาโค้งไปหลัง ปากอ้าเห็นไฟในคอ เขี้ยว ตาขาว หนวดยาวพลิ้ว
function dragonHead(p, x, y, t, N, al, S = 1.9) {
  const O = F[0], Q = pts => pts.map(([a, b]) => [x + a * S, y + b * S]);
  for (let k = 0; k < 4; k++) flameBlade(p, x - 8 * S, y + (-5 + k * 3) * S, -0.92, -0.42 + k * 0.2, (24 + k * 3 + N(6, 40 + k) * 4) * S, 4.5 * S, N(3, 50 + k) * 4, N, 60 + k, H, LAYERS, 0.6, 1.6);   // แผงคอ
  const horn = (bx, by, s, c) => { p.poly(Q([[bx + 1, by + 1], [bx - 10, by - 6 * s], [bx - 24, by - 10 * s], [bx - 15, by - 4 * s], [bx - 5, by]]), O, al); p.poly(Q([[bx, by], [bx - 10, by - 5 * s], [bx - 21, by - 8.5 * s], [bx - 7, by - 1.5 * s]]), c, al); };
  horn(-4, -6, 0.65, F[5]); horn(-2, -8, 1, F[7]);
  const top = [[-12, -7], [-2, -11], [8, -9], [18, -6], [26, -4], [27, -1], [12, -1], [-12, 3]];
  const jaw = [[-9, 2], [10, 2], [22, 6], [20, 9], [4, 10], [-8, 8]];
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1]]) { p.poly(Q(top).map(([a, b]) => [a + dx, b + dy]), O, al); p.poly(Q(jaw).map(([a, b]) => [a + dx, b + dy]), O, al); }
  p.poly(Q([[6, -1], [26, -1], [21, 6], [8, 3]]), H[1], al); p.glow(x + 18 * S, y + 2 * S, 14, WHITE, 0.55 * al);   // ในปาก: ไฟขาวร้อน
  p.poly(Q(jaw), F[2], al); p.poly(Q([[-6, 3], [10, 3], [19, 6], [4, 7]]), F[4], al);
  p.poly(Q(top), F[3], al); p.poly(Q([[-9, -7], [-1, -10], [8, -8], [20, -5], [10, -3.5], [-6, -2]]), F[5], al); p.poly(Q([[-4, -9], [6, -8.5], [16, -6], [6, -6]]), F[7], al);
  for (const sx of [12, 17, 22]) { p.poly(Q([[sx, -1], [sx + 2, -1], [sx + 1, 2.2]]), WHITE, al); p.poly(Q([[sx - 2, 4.5], [sx, 4.5], [sx - 1, 1.8]]), F[8], al); }   // เขี้ยว
  const ex = x + 5 * S, ey = y - 5.5 * S;                                                             // ตาเรืองขาว คิ้วเข้ม
  p.poly([[ex - 4 * S, ey - 2.2 * S], [ex + 3 * S, ey - 1.6 * S], [ex + 3 * S, ey - 0.9 * S], [ex - 3 * S, ey - 1.2 * S]], O, al); p.poly([[ex - 2 * S, ey - 0.8 * S], [ex + 2.6 * S, ey - 0.6 * S], [ex + 1.6 * S, ey + 0.9 * S], [ex - 1.6 * S, ey + 0.5 * S]], WHITE, al); p.rect(ex + 0.6 * S, ey - 0.4 * S, 2, 2, F[1], al); p.glow(ex, ey, 10, WHITE, 0.75 * al);
  p.dot(x + 24 * S, y - 3.5 * S, O, al);                                                             // รูจมูก
  for (const [sy, s] of [[-3, -1], [3, 1]]) { const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push([x + (24 - u * 44) * S, y + (sy + s * u * 11) * S + Math.sin(t * 12 - u * 6) * 3 * u]); } p.polyline(pts, F[7], al); }   // หนวด
}

export const fdragon = {
  meta: { name: "Celestial fire dragon", size: [400, 200], origin: [18, 104], duration: 1.9, loop: false, fps: 30, options: { seed: 61, len: 256 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), L = clamp(o.len ?? 256, 48, 300), TRAV = 0.5, SEG = 44, GAP = 4.6, S = R.int(0, 999);
    const ps = pf(R), lights = new Lights();
    lights.add(0, 0, 50, GLOW, 0.9, 0.35);
    const yAt = (x, tt) => Math.sin(x * 0.04 - tt * 9) * 11 * Math.min(1, x / 50);     // ลำตัวเลื้อยเป็นคลื่น
    const head = tt => L * ease.outQuad(clamp(tt / TRAV, 0, 1));
    let t = 0, boom = false;
    return {
      update(dt) {
        t += dt; ps.update(dt); lights.update(dt);
        const hx = head(t);
        if (t < TRAV) {
          for (let k = 0; k < 3; k++) { const x = hx - R.range(10, SEG * GAP); if (x > 0) ps.spawn(P.FIRE, x, yAt(x, t) + R.range(-8, 6), R.range(-50, 10), R.range(-60, -15), R.range(0.3, 0.6), 0, R.range(3, 6), 0, R.chance(0.5) ? PF.SMOKES | PF.BIG : PF.SMOKES); }
          if (R.chance(dt * 60)) ps.spawn(P.SPARK, hx, yAt(hx, t), R.range(-260, -60), R.range(-120, 120), R.range(0.15, 0.4));
          if (R.chance(dt * 30)) ps.spawn(P.EMBER, hx - R.range(0, 60), yAt(hx, t), R.range(-40, 20), -R.range(30, 90), R.range(0.6, 1.2), H[3]);
        }
        if (!boom && t >= TRAV) { boom = true; const y = yAt(L, t); lights.add(L, y, 80, WHITE, 1, 0.12); lights.add(L, y, 90, GLOW, 1, 0.6);
          for (let k = 0; k < 28; k++) { const a = R.range(0, TAU), v = R.range(50, 210); ps.spawn(P.FIRE, L, y, Math.cos(a) * v, Math.sin(a) * v * 0.7 - 30, R.range(0.4, 0.9), 0, R.range(5, 9), 0, R.chance(0.6) ? PF.SMOKES | PF.BIG : 0); }
          for (let k = 0; k < 50; k++) { const a = R.range(0, TAU), v = R.range(120, 340); ps.spawn(P.SPARK, L, y, Math.cos(a) * v, Math.sin(a) * v, R.range(0.2, 0.6)); }
          for (let k = 0; k < 16; k++) { const a = R.range(0, TAU), v = R.range(40, 130); ps.spawn(P.EMBER, L, y, Math.cos(a) * v, Math.sin(a) * v - 70, R.range(0.9, 1.6), H[3]); }
          for (let i = 0; i < SEG; i += 2) { const x = L - 8 - i * GAP; if (x > 0) ps.spawn(P.FIRE, x, yAt(x, t), R.range(-20, 20), -R.range(20, 70), R.range(0.3, 0.6), 0, R.range(4, 7) * (1 - i / SEG * 0.6), R.range(0, 0.2), PF.SMOKES); } }
      },
      draw(p) {
        const hx = head(t), N = nz(t, S), dis = clamp((t - TRAV) / 0.45, 0, 1);
        simDraw(p, ps, H, "back");
        floorLight(p, hx * 0.6, 0, hx * 0.6 + 20, 26, GLOW, 0.45 * (1 - dis));
        // ลำตัว: จุดตามแนวจากหางมาคอ ใหญ่ขึ้นใกล้หัว วาดทีละชั้น ขอบแดงเข้ม → ส้ม → ทอง → แกนขาว ให้ต่อกันเป็นท่อไฟ
        const pts = [];
        for (let i = SEG - 1; i >= 0; i--) { const x = hx - 10 - i * GAP; if (x < -4) continue; const u = i / SEG, gone = clamp(dis * 1.6 - u * 0.8, 0, 1); if (gone >= 1) continue;
          pts.push({ x, y: yAt(x, t) + Math.sin(t * 16 - i * 0.5) * 1.5 * u, r: (3 + 10 * Math.pow(1 - u, 0.8)) * (1 - gone), u, i }); }
        for (const [lay, kr, dy] of [[0, 1.15, 0], [1, 1, 0], [3, 0.82, -0.12], [5, 0.6, -0.2], [7, 0.32, -0.25]]) for (const q of pts) if (q.r * kr > 0.5) solid(p, q.x, q.y + q.r * dy, q.r * kr + (lay ? 0 : 1.5), F[lay === 0 ? 0 : lay === 1 ? 2 : lay]);
        for (const q of pts) {
          if (q.i % 3 === 0) flameTongue(p, q.x, q.y - q.r * 0.7, (5 + 9 * (1 - q.u)) * (0.75 + 0.35 * N(7, q.i)), 2.4 + 1.6 * (1 - q.u), -6 - 4 * (1 - q.u), N, S + q.i, H, LAYERS, 0.5, 1.3);   // ครีบไฟบนหลัง ลู่ไปหลัง
          if (q.i % 4 === 2) p.arc(q.x, q.y + q.r * 0.25, q.r * 0.7, 1, 0.3, Math.PI - 0.3, F[3], 1);                                                                                     // เกล็ดท้อง
          if (q.i === 9 || q.i === 25) for (const s of [-1, 1]) { const lx = q.x - 2, ly = q.y + q.r * 0.6, kx = lx + 4 + Math.sin(t * 20 + q.i) * 2, ky = ly + 7 * s * 0.5 + 6;         // ขาและกรงเล็บ
            p.line(lx, ly, kx, ky, F[3], 1); p.line(lx + 1, ly, kx + 1, ky, F[5], 1); for (const c of [-2, 0, 2]) p.line(kx, ky, kx + 3, ky + 2 + c * 0.5, F[7], 1); }
        }
        if (pts.length) p.glowLine(pts[0].x, pts[0].y, hx, yAt(hx, t), 20, GLOW, 0.22 * (1 - dis));
        if (t < TRAV + 0.1) dragonHead(p, hx, yAt(hx, t), t, N, t < TRAV ? 1 : clamp((TRAV + 0.1 - t) / 0.1, 0, 1));
        const a = t - TRAV, y = yAt(L, t);
        const f = a / 0.1; if (f > 0 && f < 1) { p.circle(L, y, 18 * (1 - f * 0.3) + 2, H[3]); p.circle(L, y, 18 * (1 - f * 0.3), f < 0.5 ? H[1] : H[2]); p.circle(L, y, 11 * (1 - f * 0.3), f < 0.5 ? WHITE : H[1]); }
        const b = a / 0.5; if (b > 0 && b < 1) band(p, L, y, 64 * ease.outCubic(b), 0.7, Math.max(1, 6 * (1 - b)), 1.15 - b, [H[6], H[4], H[2], H[1]]);
        const fr = a / 0.28; if (fr > 0 && fr < 1) flare(p, L, y, 56 * Math.pow(1 - fr, 1.4), 1 - fr, [H[6], H[4], H[2], H[1]]);
        simDraw(p, ps, H, "front"); lights.draw(p);
      },
    };
  },
};

/* ---------------- จักรพรรดิเผ่าไฟ: วงไฟใต้เท้า และลูกไฟเหนือฝ่ามือ (ลูป 1:1 พิกเซลเกม) ---------------- */
const AD = 2.4, NA = noiseFor(AD);
export const faura = {
  meta: { name: "Flame emperor aura", size: [56, 40], origin: [28, 26], duration: AD, loop: true, fps: 24, options: { seed: 3 } },
  draw(p, t) {
    const N = (rate, seed = 0, off = 0) => NA(t, rate, seed, off), ph = t / AD * TAU, rx = 14, ry = 5;
    floorLight(p, 0, 0, rx + 4, ry + 2, GLOW, 0.4 + 0.1 * Math.sin(ph * 2));
    for (let i = 0; i < 36; i++) { const a = i / 36 * TAU, x = Math.cos(a) * rx, y = Math.sin(a) * ry; p.dot(x, y, (i + Math.round(t / AD * 36)) % 6 === 0 ? F[7] : i % 2 ? F[4] : F[3], 0.85); }
    const back = [], front = [];
    for (let i = 0; i < 6; i++) { const a = ph + i / 6 * TAU; (Math.sin(a) < 0 ? back : front).push([a, i]); }
    const tongue = ([a, i]) => flameTongue(p, Math.cos(a) * rx, Math.sin(a) * ry, 5 + 2.5 * N(2, i), 1.6, N(1, i + 9) * 1.2, N, i * 7, H);
    back.forEach(tongue); front.forEach(tongue);
    for (let i = 0; i < 4; i++) { const u = (t / AD * 2 + i / 4) % 1, a = i * 1.7 + 0.4; p.dot(Math.cos(a) * rx * 0.8 + Math.sin(u * 9 + i) * 1.5, Math.sin(a) * ry - u * 18, u < 0.4 ? F[7] : u < 0.7 ? F[5] : F[3], 1 - u); }
  },
};
export const palm = {
  meta: { name: "Palm flame", size: [24, 34], origin: [12, 24], duration: AD, loop: true, fps: 24, options: { seed: 5 } },
  draw(p, t) {
    const N = (rate, seed = 0, off = 0) => NA(t, rate, seed, off), bob = Math.sin(t / AD * TAU * 2) * 1;
    p.glow(0, bob - 3, 12, GLOW, 0.35);
    flameTongue(p, 0, bob, 10 + 2 * N(2, 1), 3.2, N(1, 2) * 2, N, 11, H, LAYERS, 0.5, 1.2);
    solid(p, 0, bob - 1, 1.6, WHITE);
    for (let i = 0; i < 3; i++) { const u = (t / AD * 3 + i / 3) % 1; p.dot(Math.sin(u * 8 + i * 2) * 2.5, bob - 8 - u * 12, u < 0.5 ? F[6] : F[4], 1 - u); }
  },
};
