// ผู้ปลุกวิญญาณ (รอบ 7 · ราชันแห่งความตาย): เอฟเฟกต์ pixelfx โทนไฟวิญญาณม่วงดำ → ม่วง → ม่วงอ่อน → ขาวอมฟ้า
// หน่วยเป็นพิกเซลของตัวละคร (ช่อง = 16) · fx.js ใช้ k 1.82 ที่ size 1 ให้ 1 พิกเซลเอฟเฟกต์ = 1 พิกเซลเกม
//   sspear  = หอกไฟวิญญาณพุ่งทะลุแนว (หันตามทิศ, o.len พิกเซล)
//   rhgrab  = มือวิญญาณโปร่งแสงคว้าศัตรูจากด้านบน แล้วยกขึ้น · rhslam = ทุ่มลงพื้น (กระแทก 0.45 วิหลังคว้า)
//   sburst  = ระเบิดควันดำ ถ่านวิญญาณ (สลับวิญญาณ)
//   lroar   = คลื่นคำสั่งบุกสีม่วงแผ่จากตัว (บัญชาทัพ · ตัวเกมขยาย size เท่า)
//   realm   = อาณาเขตราชันมรณะบนพื้น วงรูนหมุน ไฟวิญญาณลุกขอบวง (o.r พิกเซล, o.t วินาที · size 3)
//   realmend = อาณาเขตยุบตัวเข้ากลางแล้วระเบิด
// ไฟและควันใช้สูตร fire ของ pixelfx (ดัดแปลงจากเอฟเฟกต์โอเพนซอร์ส MIT ของ Hugo Duprez / Sprite Fusion)
import { Particles, Lights, P, PF, Rng, fit, clamp, ease, TAU, WHITE, noise, hex, mix, flare, band } from "../vendor/pixelfx/core/index.js";
import { solid, simDraw } from "../vendor/pixelfx/fx/fire/_lib.js";

// ม่วงดำ → ม่วงเข้ม → ม่วง → ม่วงสด → ม่วงอ่อน → ขาวอมฟ้า (แกนร้อน)
const S = fit(["#07040e", "#170a2a", "#2c1050", "#481a80", "#6a28b4", "#8e46de", "#b47cf6", "#d8b6ff", "#f2ecff"], 9);
const H = [...S].reverse();
const SPK = [H[0], H[1], H[2], H[5]], GLOW = mix(S[5], S[7], 0.4), LILAC = S[7], PALE = S[8], SMK = hex("#120a1c");
const RAMP = [H[1], H[3], H[5], H[7]];
const seedOf = s => s + Math.floor(Math.random() * 1e6);
const nz = (t, s) => (rate, seed = 0, off = 0) => noise(t * rate + off, seed + s);
const pf = R => new Particles({ rng: R, sparks: SPK, haze: H[5] });
export const SOULPAL = ["#170a2a", "#2c1050", "#481a80", "#6a28b4", "#8e46de", "#b47cf6", "#d8b6ff", "#f2ecff", "#ffffff"];

/* ---------------- หอกวิญญาณ: หัวหอกไฟม่วงพุ่งไปตามแนว หางไฟยาว ระเบิดเล็กที่ปลาย ---------------- */
export const sspear = {
  meta: { name: "Soul spear", size: [560, 90], origin: [20, 45], duration: 1.1, loop: false, fps: 30, options: { seed: 171, len: 320 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), L = clamp(o.len ?? 320, 60, 520), V = 720, T = L / V, ps = pf(R), N0 = R.int(0, 999), lights = new Lights(); let t = 0, done = false;
    lights.add(0, 0, 18, LILAC, 0.9, 0.12);
    return {
      update(dt) {
        t += dt; ps.update(dt); lights.update(dt);
        if (t < T) { const x = V * t;
          for (let k = 0; k < 6; k++) ps.spawn(P.FIRE, x - R.range(0, 18), R.range(-2, 2), -R.range(60, 160), R.range(-30, 30), R.range(0.15, 0.3), 0, R.range(2, 4.5), 0, R.chance(0.08) ? PF.SMOKES : 0);
          for (let k = 0; k < 3; k++) ps.spawn(P.SPARK, x, R.range(-3, 3), -R.range(80, 260), R.range(-60, 60), R.range(0.12, 0.3)); }
        else if (!done) { done = true; for (let k = 0; k < 24; k++) { const a = R.range(0, TAU), v = R.range(40, 170); ps.spawn(k % 3 ? P.SPARK : P.FIRE, L, 0, Math.cos(a) * v, Math.sin(a) * v * 0.6, R.range(0.2, 0.45), 0, R.range(2, 5)); } }
      },
      draw(p) {
        const N = nz(t, N0), x = Math.min(L, V * t), tail = Math.max(0, x - 150), fade = t < T ? 1 : clamp(1 - (t - T) / 0.3, 0, 1);
        simDraw(p, ps, H, "back");
        if (fade > 0 && x > 4) {
          p.glowLine(tail, 0, x, 0, 16, GLOW, 0.35 * fade);
          const seg = 6, n = Math.ceil((x - tail) / seg);                                            // หางไฟ: กว้างที่หัว เรียวลงไปทางหาง ขอบสั่น
          for (const [wk, c] of [[1.3, S[2]], [1, S[4]], [0.62, S[6]], [0.28, PALE]]) for (let i = 0; i < n; i++) {
            const x0 = tail + i * seg, x1 = Math.min(x, x0 + seg), u = (x1 - tail) / Math.max(1, x - tail), w = (1.5 + 5 * u * u) * wk * fade * (0.85 + 0.3 * N(15, i * 3 + Math.floor(t * 20)));
            if (w > 0.4) p.beam(x0, N(9, i) * 1.2 * (1 - u), x1, N(9, i + 1) * 1.2 * (1 - u), w * 2, c, 1);
          }
        }
        if (t < T) {                                                                                  // หัวหอก: ใบหอกยาวแหลม ขอบม่วงเข้ม ใจกลางขาว
          p.poly([[x + 18, 0], [x - 4, -6], [x - 10, 0], [x - 4, 6]], S[3]); p.poly([[x + 15, 0], [x - 3, -4], [x - 7, 0], [x - 3, 4]], S[6]); p.poly([[x + 11, 0], [x - 1, -1.5], [x - 4, 0], [x - 1, 1.5]], PALE);
          p.glow(x + 4, 0, 16, LILAC, 0.6); p.beam(x - 26, 0, x - 8, 0, 3, S[5], 1);
        } else { const f = (t - T) / 0.25; if (f < 1) { flare(p, L, 0, 22 * (1 - f), 1 - f, RAMP); band(p, L, 0, 4 + 22 * ease.outCubic(f), 1, Math.max(1, 3 * (1 - f)), 1 - f, RAMP); } }
        const f0 = t / 0.1; if (f0 < 1) flare(p, 2, 0, 14 * (1 - f0), 1 - f0, RAMP);
        simDraw(p, ps, H, "front"); lights.draw(p);
      },
    };
  },
};

/* ---------------- หัตถ์ราชัน: มือวิญญาณคว้าแล้วยก · ทุ่มลงพื้น ---------------- */
function ghostHand(p, y, k, al) {                     // มือหงายคว่ำลงจากด้านบน นิ้ว 5 นิ้วงุ้มเข้าหาเป้า (k: 0 กาง → 1 กำ)
  if (al <= 0) return;
  const palmY = y - 26;
  p.glow(0, palmY, 26, GLOW, 0.35 * al);
  p.ellipse(0, palmY, 13, 7, S[2], al * 0.9); p.ellipse(0, palmY, 11, 5.5, S[4], al * 0.85); p.ellipse(-2, palmY - 2, 5, 2.5, S[6], al * 0.8);
  p.beam(0, palmY - 6, 2, palmY - 40, 12, S[2], al * 0.55); p.beam(0, palmY - 6, 2, palmY - 40, 7, S[4], al * 0.45);           // ข้อมือจางขึ้นไปบนฟ้า
  for (const [fx, fl] of [[-2, 0.8], [-1, 1], [0, 1.08], [1, 1], [2, 0.8]]) {
    const sx = fx * 4.5, sy = palmY + 4, spread = 1 - k, ex = fx * (6 + 9 * spread) * 0.9, ey = palmY + 6 + 16 * fl, tx = fx * (1.5 + 6 * spread), ty = ey + 6 * fl;
    p.beam(sx, sy, ex, ey, 3.6, S[2], al); p.beam(sx, sy, ex, ey, 2.2, S[5], al); p.beam(ex, ey, tx, ty, 2.4, S[3], al); p.dot(tx, ty, PALE, al);
  }
}
export const rhgrab = {
  meta: { name: "Ruler's hand grab", size: [70, 110], origin: [35, 92], duration: 0.55, loop: false, fps: 30, options: { seed: 181 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = pf(R); let t = 0, acc = 0;
    return {
      update(dt) { t += dt; ps.update(dt); acc += dt * 30; while (acc >= 1) { acc--; ps.spawn(P.EMBER, R.range(-12, 12), R.range(-36, -8), R.range(-10, 10), -R.range(20, 50), R.range(0.3, 0.6), R.chance(0.5) ? LILAC : S[5]); } },
      draw(p) {
        const a = clamp(t / 0.1, 0, 1) * (t < 0.45 ? 1 : clamp(1 - (t - 0.45) / 0.1, 0, 1)), k = ease.outCubic(clamp((t - 0.05) / 0.25, 0, 1)), lift = -10 * ease.inOutQuad(clamp((t - 0.2) / 0.25, 0, 1));
        p.ellipse(0, 0, 12, 3.5, SMK, 0.45 * a);                                                     // เงาบนพื้นของเป้าที่ถูกยก
        simDraw(p, ps, H, "back"); ghostHand(p, lift, k, a);
        if (k > 0.6) p.glow(0, lift - 8, 14, LILAC, 0.45 * a);
        simDraw(p, ps, H, "front");
      },
    };
  },
};
export const rhslam = {
  meta: { name: "Ruler's hand slam", size: [110, 70], origin: [55, 48], duration: 0.7, loop: false, fps: 30, options: { seed: 191 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = pf(R);
    for (let k = 0; k < 18; k++) { const a = R.range(Math.PI, TAU), v = R.range(40, 140); ps.spawn(P.GRIT, R.range(-6, 6), 0, Math.cos(a) * v, Math.sin(a) * v * 0.7, R.range(0.3, 0.6), R.chance(0.5) ? "#3a3040" : "#5a4a60"); }
    for (let k = 0; k < 14; k++) { const a = R.range(0, TAU), v = R.range(30, 90); ps.spawn(P.SMOKE, Math.cos(a) * 6, Math.sin(a) * 2, Math.cos(a) * v, Math.sin(a) * v * 0.3 - 10, R.range(0.4, 0.7), "#2a1e36", R.range(3, 6)); }
    for (let k = 0; k < 16; k++) { const a = R.range(0, TAU), v = R.range(60, 180); ps.spawn(P.SPARK, 0, -2, Math.cos(a) * v, Math.sin(a) * v * 0.5 - 50, R.range(0.15, 0.35)); }
    let t = 0;
    return {
      update(dt) { t += dt; ps.update(dt); },
      draw(p) {
        const u = clamp(t / 0.4, 0, 1), cr = clamp(1 - (t - 0.2) / 0.5, 0, 1);
        for (const [dx, dy, ex] of [[-1, 0.2, -22], [1, 0.3, 24], [-0.6, -0.2, -14], [0.7, -0.15, 16]]) p.line(dx * 3, dy * 2, ex * ease.outCubic(u), dy * 9, S[1], cr);   // รอยร้าวบนพื้น
        band(p, 0, 0, 6 + 34 * ease.outCubic(u), 0.35, Math.max(1, 3 * (1 - u)), 1.1 - u, RAMP);
        simDraw(p, ps, H, "back");
        const f = t / 0.12; if (f < 1) flare(p, 0, -3, 18 * (1 - f), 1 - f, RAMP);
        simDraw(p, ps, H, "front");
      },
    };
  },
};

/* ---------------- สลับวิญญาณ: ระเบิดควันดำ ถ่านวิญญาณลอยขึ้น ---------------- */
export const sburst = {
  meta: { name: "Soul swap burst", size: [110, 110], origin: [55, 70], duration: 0.9, loop: false, fps: 30, options: { seed: 201 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = pf(R);
    for (let k = 0; k < 22; k++) { const a = R.range(0, TAU), v = R.range(20, 80); ps.spawn(P.SMOKE, Math.cos(a) * 5, Math.sin(a) * 3 - 8, Math.cos(a) * v, Math.sin(a) * v * 0.6 - 20, R.range(0.45, 0.8), k % 3 ? "#1a1024" : "#2e1a44", R.range(4, 8)); }
    for (let k = 0; k < 24; k++) { const a = R.range(0, TAU), v = R.range(50, 150); ps.spawn(k % 2 ? P.FIRE : P.SPARK, 0, -8, Math.cos(a) * v, Math.sin(a) * v * 0.6 - 30, R.range(0.2, 0.45), 0, R.range(2, 4)); }
    let t = 0, acc = 0;
    return {
      update(dt) { t += dt; ps.update(dt); if (t < 0.5) { acc += dt * 30; while (acc >= 1) { acc--; ps.spawn(P.EMBER, R.range(-14, 14), R.range(-10, 4), R.range(-8, 8), -R.range(30, 70), R.range(0.4, 0.8), R.chance(0.5) ? LILAC : S[5]); } } },
      draw(p) {
        const u = clamp(t / 0.35, 0, 1);
        p.ellipse(0, 0, 18 * (1 - u * 0.3), 5, SMK, 0.6 * (1 - u));
        band(p, 0, -6, 6 + 30 * ease.outCubic(u), 0.6, Math.max(1, 3 * (1 - u)), 1.1 - u, RAMP);
        simDraw(p, ps, H, "back");
        const f = t / 0.12; if (f < 1) { flare(p, 0, -8, 20 * (1 - f), 1 - f, RAMP); solid(p, 0, -8, 6 * (1 - f), PALE); }
        simDraw(p, ps, H, "front");
      },
    };
  },
};

/* ---------------- บัญชาทัพ: คลื่นคำสั่งบุกสีม่วงแผ่จากตัว (เส้นวงบาง เพราะตัวเกมขยาย) ---------------- */
export const lroar = {
  meta: { name: "Legion command wave", size: [300, 300], origin: [150, 150], duration: 1.1, loop: false, fps: 30, options: { seed: 211, r: 130 } },
  draw(p, t, o) {
    const RR = clamp(o.r ?? 130, 40, 145);
    for (const [dl, th, kk] of [[0, 2, 1.1], [0.1, 1.5, 0.9], [0.22, 1, 0.75]]) { const u = (t - dl) / 0.8; if (u > 0 && u < 1) band(p, 0, 0, 8 + (RR - 8) * ease.outCubic(u), 0.8, th, kk - u * 0.6, [S[3], S[5], S[7]]); }
  },
};

/* ---------------- อาณาจักรราชันมรณะ: วงรูนบนพื้น ไฟวิญญาณลุกตามขอบ ม่านมืดจาง ๆ ข้างใน ---------------- */
export const realm = {
  meta: { name: "Death monarch realm", size: [360, 300], origin: [180, 150], duration: 15.6, loop: false, fps: 20, options: { seed: 221, r: 160, t: 15 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), RR = clamp(o.r ?? 160, 20, 175), T = clamp(o.t ?? 15, 1, 30), ps = pf(R); let t = 0, acc = 0;
    return {
      update(dt) {
        t += dt; ps.update(dt);
        if (t < T) { acc += dt * 40; while (acc >= 1) { acc--; const a = R.range(0, TAU), x = Math.cos(a) * RR, y = Math.sin(a) * RR * 0.8;      // ไฟวิญญาณลุกขึ้นจากขอบวง และวิญญาณลอยขึ้นจากข้างใน
          ps.spawn(P.FIRE, x, y, R.range(-6, 6), -R.range(20, 45), R.range(0.3, 0.6), 0, R.range(1.5, 3)); if (R.chance(0.35)) { const r2 = R.range(0, RR * 0.85); ps.spawn(P.EMBER, Math.cos(a) * r2, Math.sin(a) * r2 * 0.8, 0, -R.range(10, 25), R.range(0.8, 1.4), R.chance(0.5) ? LILAC : S[5]); } } }
      },
      draw(p) {
        const on = clamp(t / 0.5, 0, 1) * (t < T ? 1 : clamp(1 - (t - T) / 0.5, 0, 1)), grow = ease.outCubic(clamp(t / 0.6, 0, 1)), r = RR * grow;
        if (on <= 0) return;
        for (let y = -r * 0.8; y <= r * 0.8; y += 2) { const w = Math.sqrt(Math.max(0, r * r - (y / 0.8) * (y / 0.8))); for (let x = -w; x <= w; x += 2) if (((x + y) / 2 & 1) === 0) p.blend(x, y, SMK, 0.28 * on); }   // ม่านมืดจาง ๆ ข้างในวง (ลายตาราง)
        band(p, 0, 0, r, 0.8, 1.5, on, [S[3], S[4], S[6]]);                                                              // ขอบวงคู่ + วงในหมุนสวนทาง มีรูนจุดเรียงรอบ
        for (const [rr, sp, n, c] of [[r - 4, 0.25, 24, S[6]], [r * 0.62, -0.4, 14, S[5]]]) { for (let i = 0; i < n; i++) { const a = i / n * TAU + t * sp, x = Math.cos(a) * rr, y = Math.sin(a) * rr * 0.8; p.dot(x, y, i % 3 ? c : PALE, on); if (i % 2 === 0) p.dot(x + Math.cos(a + 1.6) * 1.5, y + Math.sin(a + 1.6) * 1.2, c, on * 0.7); } }
        for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + t * 0.25, b = a + TAU / 3; p.line(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.5, Math.cos(b) * r * 0.62, Math.sin(b) * r * 0.5, S[4], on * 0.6); }   // ดาวหกแฉกกลางวง
        const pl = 0.5 + 0.5 * Math.sin(t * 4); band(p, 0, 0, r * 0.62, 0.8, 1, on * (0.5 + 0.3 * pl), [S[3], S[4], S[5]]);
        simDraw(p, ps, H, "back"); simDraw(p, ps, H, "front");
      },
    };
  },
};
export const realmend = {
  meta: { name: "Death monarch realm collapse", size: [360, 300], origin: [180, 150], duration: 1.1, loop: false, fps: 30, options: { seed: 231, r: 160 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), RR = clamp(o.r ?? 160, 20, 175), ps = pf(R); let t = 0, boom = false;
    return {
      update(dt) { t += dt; ps.update(dt);
        if (!boom && t >= 0.35) { boom = true; for (let k = 0; k < 40; k++) { const a = R.range(0, TAU), v = R.range(60, 220); ps.spawn(k % 3 ? P.SPARK : P.FIRE, 0, 0, Math.cos(a) * v, Math.sin(a) * v * 0.8, R.range(0.25, 0.6), 0, R.range(2, 5)); } } },
      draw(p) {
        if (t < 0.35) { const u = ease.inCubic(t / 0.35), r = RR * (1 - u); band(p, 0, 0, r, 0.8, 2, 1, RAMP); p.glow(0, 0, 10 + 20 * u, LILAC, 0.6 * u); }
        else { const u = clamp((t - 0.35) / 0.6, 0, 1); band(p, 0, 0, 6 + RR * ease.outCubic(u), 0.8, Math.max(1, 4 * (1 - u)), 1.1 - u, RAMP); const f = (t - 0.35) / 0.15; if (f < 1) { flare(p, 0, 0, 40 * (1 - f), 1 - f, RAMP); solid(p, 0, 0, 10 * (1 - f), PALE); } }
        simDraw(p, ps, H, "back"); simDraw(p, ps, H, "front");
      },
    };
  },
};
