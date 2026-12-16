// ผู้ปลุกวิญญาณ (รอบ 7 · ราชันแห่งความตาย): เอฟเฟกต์ pixelfx โทนไฟวิญญาณม่วงดำ → ม่วง → ม่วงอ่อน → ขาวอมฟ้า
// หน่วยเป็นพิกเซลของตัวละคร (ช่อง = 16) · fx.js ใช้ k 1.82 ที่ size 1 ให้ 1 พิกเซลเอฟเฟกต์ = 1 พิกเซลเกม
//   sspear  = หอกไฟวิญญาณพุ่งทะลุแนว (หันตามทิศ, o.len พิกเซล)
//   rhgrab  = กรงเล็บโครงกระดูกผุดจากรอยแยกใต้เป้า กำแล้วยกขึ้น · rhslam = ทุ่มลงพื้น (กระแทก 0.45 วิหลังคว้า)
//   sboom/sarrive/slink/sbuff = สลับวิญญาณ: ระเบิดจุดเดิม · เงาโผล่จุดใหม่ · เส้นเชื่อม · ไฟวิญญาณบนทหารที่ได้บัฟ
//   lroar/lmark/lfury = บัญชาทัพ: คลื่นคำรามควันดำ · ตรามรณะเหนือเป้า · ไฟตาทหารที่บุก (+ slink lite ชี้เป้า)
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
  meta: { name: "Soul spear", size: [600, 130], origin: [24, 65], duration: 1.3, loop: false, fps: 30, options: { seed: 171, len: 320 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), L = clamp(o.len ?? 320, 60, 540), V = 720, T = L / V, ps = pf(R), N0 = R.int(0, 999), lights = new Lights(), K = 1.5; let t = 0, done = false;
    lights.add(0, 0, 24, LILAC, 0.9, 0.12);
    return {
      update(dt) {
        t += dt; ps.update(dt); lights.update(dt);
        if (t < T) { const x = V * t;
          for (let k = 0; k < 8; k++) ps.spawn(P.FIRE, x - R.range(0, 26), R.range(-3, 3), -R.range(60, 170), R.range(-40, 40), R.range(0.15, 0.32), 0, R.range(3, 6.5), 0, R.chance(0.1) ? PF.SMOKES : 0);
          for (let k = 0; k < 4; k++) ps.spawn(P.SPARK, x, R.range(-4, 4), -R.range(80, 260), R.range(-70, 70), R.range(0.12, 0.3)); }
        else if (!done) { done = true;                                                              // ระเบิดปลายทาง: ไฟวิญญาณ ประกาย ควันดำก้อนใหญ่
          for (let k = 0; k < 36; k++) { const a = R.range(0, TAU), v = R.range(50, 210); ps.spawn(k % 3 ? P.SPARK : P.FIRE, L, 0, Math.cos(a) * v, Math.sin(a) * v * 0.6, R.range(0.25, 0.55), 0, R.range(3, 7)); }
          for (let k = 0; k < 16; k++) { const a = R.range(0, TAU), v = R.range(15, 60); ps.spawn(P.SMOKE, L + Math.cos(a) * 6, Math.sin(a) * 4, Math.cos(a) * v, Math.sin(a) * v * 0.5 - 18, R.range(0.5, 0.9), k % 3 ? "#140c1e" : "#2a1840", R.range(6, 11)); } }
      },
      draw(p) {
        const N = nz(t, N0), x = Math.min(L, V * t), tail = Math.max(0, x - 170), fade = t < T ? 1 : clamp(1 - (t - T) / 0.3, 0, 1);
        simDraw(p, ps, H, "back");
        if (fade > 0 && x > 4) {
          p.glowLine(tail, 0, x, 0, 24, GLOW, 0.4 * fade);
          const seg = 6, n = Math.ceil((x - tail) / seg);                                            // หางไฟ: กว้างที่หัว เรียวลงไปทางหาง ขอบสั่น
          for (const [wk, c] of [[1.35, S[1]], [1.15, S[3]], [0.85, S[5]], [0.5, S[7]], [0.22, PALE]]) for (let i = 0; i < n; i++) {
            const x0 = tail + i * seg, x1 = Math.min(x, x0 + seg), u = (x1 - tail) / Math.max(1, x - tail), w = K * (1.5 + 5 * u * u) * wk * fade * (0.85 + 0.3 * N(15, i * 3 + Math.floor(t * 20)));
            if (w > 0.4) p.beam(x0, N(9, i) * 1.8 * (1 - u), x1, N(9, i + 1) * 1.8 * (1 - u), w * 2, c, 1);
          }
        }
        if (t < T) {                                                                                  // หัวหอก (ใหญ่ 1.5 เท่า) + หัวกะโหลกวิญญาณ 3 หัวลอยวนรอบ
          const sk = k => { const a = t * 12 + k * TAU / 3, sx = x - 10 + Math.cos(a) * 18, sy = Math.sin(a) * 14; return [sx, sy, Math.sin(a)]; };
          for (let k = 0; k < 3; k++) { const [sx, sy, z] = sk(k); if (z < 0) skull(p, sx, sy, 0.75, 1.4); }
          p.glow(x + 6, 0, 26, LILAC, 0.7);
          p.poly([[x + 27, 0], [x - 6, -9], [x - 15, 0], [x - 6, 9]], S[2]); p.poly([[x + 24, 0], [x - 5, -7], [x - 12, 0], [x - 5, 7]], S[4]);
          p.poly([[x + 20, 0], [x - 3, -4.5], [x - 9, 0], [x - 3, 4.5]], S[6]); p.poly([[x + 15, 0], [x - 1, -2], [x - 5, 0], [x - 1, 2]], PALE);
          p.beam(x - 40, 0, x - 12, 0, 4.5, S[5], 1); p.beam(x - 40, 0, x - 12, 0, 2, S[7], 1);
          for (let k = 0; k < 3; k++) { const [sx, sy, z] = sk(k); if (z >= 0) skull(p, sx, sy, 1, 1.6); }
        } else { const f = (t - T) / 0.35; if (f < 1) { flare(p, L, 0, 34 * (1 - f), 1 - f, RAMP); band(p, L, 0, 6 + 34 * ease.outCubic(f), 0.8, Math.max(1, 4 * (1 - f)), 1.1 - f, RAMP); solid(p, L, 0, 8 * (1 - f), PALE); } }
        const f0 = t / 0.1; if (f0 < 1) flare(p, 2, 0, 20 * (1 - f0), 1 - f0, RAMP);
        simDraw(p, ps, H, "front"); lights.draw(p);
      },
    };
  },
};
// หัวกะโหลกวิญญาณเล็ก ๆ (กว้าง ~7 พิกเซล): กะโหลกม่วงอ่อน เบ้าตาดำมีแสงม่วง ขากรรไกร
function skull(p, x, y, al, k = 1) {
  p.glow(x, y, 8 * k, S[5], 0.4 * al);
  p.circle(x, y - 0.5 * k, 4.2 * k, S[1], al); p.circle(x, y - 0.8 * k, 3.5 * k, LILAC, al); p.rect(x - 2.4 * k, y + 1.6 * k, 4.8 * k, 2.4 * k, LILAC, al); p.rect(x - 2.4 * k, y + 3.6 * k, 4.8 * k, 0.8 * k, S[1], al);
  for (const s of [-1, 1]) { p.rect(x + s * 1.6 * k - 0.9 * k, y - 1.2 * k, 1.8 * k, 1.8 * k, S[0], al); p.dot(x + s * 1.6 * k, y - 0.4 * k, S[6], al); }
  p.dot(x, y + 1 * k, S[2], al); for (const s of [-1, 0, 1]) p.dot(x + s * 1.2 * k, y + 3 * k, S[2], al);
}
// ศัตรูลุกเป็นทหารวิญญาณ: เสาควันม่วงพุ่งขึ้นจากพื้น วงรูนเล็ก วิญญาณหัวกะโหลกลอยขึ้น
export const srise = {
  meta: { name: "Soul rise", size: [80, 120], origin: [40, 100], duration: 1.1, loop: false, fps: 30, options: { seed: 241 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = pf(R); let t = 0, acc = 0;
    for (let k = 0; k < 14; k++) { const a = R.range(0, TAU), v = R.range(20, 60); ps.spawn(P.SMOKE, Math.cos(a) * 5, Math.sin(a) * 2, Math.cos(a) * v * 0.4, -R.range(30, 80), R.range(0.5, 0.9), k % 2 ? "#2a1840" : "#140c1e", R.range(4, 7)); }
    return {
      update(dt) { t += dt; ps.update(dt); if (t < 0.6) { acc += dt * 60; while (acc >= 1) { acc--; ps.spawn(P.FIRE, R.range(-6, 6), R.range(-2, 2), R.range(-10, 10), -R.range(60, 140), R.range(0.25, 0.45), 0, R.range(2.5, 5)); if (R.chance(0.4)) ps.spawn(P.EMBER, R.range(-10, 10), R.range(-20, 0), 0, -R.range(30, 70), R.range(0.5, 0.9), R.chance(0.5) ? LILAC : S[5]); } } },
      draw(p) {
        const u = clamp(t / 0.3, 0, 1), on = clamp(1 - (t - 0.6) / 0.4, 0, 1);
        band(p, 0, 0, 4 + 14 * ease.outCubic(u), 0.4, 1, on, [S[3], S[5], S[7]]);
        simDraw(p, ps, H, "back");
        const sy = -20 - 50 * ease.outCubic(clamp(t / 0.9, 0, 1)); skull(p, 0, sy, on, 1.5);
        simDraw(p, ps, H, "front");
      },
    };
  },
};

/* ---------------- หัตถ์ราชัน: มือวิญญาณคว้าแล้วยก · ทุ่มลงพื้น ---------------- */
export const RH = { lift: 20, at: 0.45 };                     // ยกสูงสุด (พิกเซลเกม) · เวลาทุ่ม — main.js ใช้ยกตัวศัตรูให้ตรงกับมือ
export const rhLift = t => -RH.lift * ease.inOutQuad(clamp((t - 0.16) / 0.27, 0, 1));
// กระดูกหนึ่งท่อน: ขอบดำ เนื้อกระดูกม่วงอ่อน ไฮไลต์ด้านบน
function bone(p, x0, y0, x1, y1, w, al) { p.beam(x0, y0, x1, y1, w + 1.6, S[0], al); p.beam(x0, y0, x1, y1, w, S[5], al); p.beam(x0, y0 - 0.4, x1, y1 - 0.4, Math.max(0.8, w * 0.45), S[7], al); }
function knob(p, x, y, r, al) { p.circle(x, y, r + 0.8, S[0], al); p.circle(x, y, r, S[6], al); p.dot(x - 0.4, y - 0.4, PALE, al); }
// กรงเล็บโครงกระดูกผุดจากรอยแยกใต้เป้า: ฝ่ามืออยู่ใต้เท้า นิ้วงอขึ้นโอบตัว ปลายเล็บแหลมงุ้มเข้า (k: 0 กาง → 1 กำ)
function boneClaw(p, py, k, al, rise) {
  if (al <= 0) return;
  const Z = 1.45, pal = py + 3;
  p.glow(0, pal - 14, 34, GLOW, 0.4 * al);
  for (const s of [-1, 1]) bone(p, s * 3, 7, s * 4, pal + 2, 3, al * rise);                    // กระดูกแขนสองท่อนโผล่จากรอยแยก
  // นิ้ว: [ข้าง, ฐาน x, ความยาว] — สองนิ้วซ้าย (นิ้วโป้ง+นิ้วชี้) สามนิ้วขวา · นิ้วชี้ขึ้นเกือบตรง กางเล็กน้อย แล้วงุ้มเข้าหาหัวเป้า
  for (const [s, bx, L] of [[-1, -10, 0.85], [-1, -6, 1.05], [1, 4.5, 1.1], [1, 8, 1], [1, 11, 0.8]]) {
    const sp = 1 - k;
    let x = bx, y = pal - 1, an = -Math.PI / 2 + s * (0.12 + 0.5 * sp);
    const seg = [6.5 * L * Z, 5.5 * L * Z, 4 * L * Z], bend = -s * (0.05 + 0.42 * k);
    for (let j = 0; j < 3; j++) {
      const nx = x + Math.cos(an) * seg[j] * rise, ny = y + Math.sin(an) * seg[j] * rise;
      bone(p, x, y, nx, ny, 2.6 - j * 0.5, al); knob(p, x, y, 1.5 - j * 0.3, al);
      x = nx; y = ny; an += bend;
    }
    an += bend * 0.8; const tx = x + Math.cos(an) * 5 * rise, ty = y + Math.sin(an) * 5 * rise;   // เล็บแหลมงุ้ม
    p.beam(x, y, tx, ty, 2.2, S[0], al); p.beam(x, y, tx, ty, 1.1, PALE, al); p.dot(tx, ty, WHITE, al);
  }
  p.ellipse(0, pal, 13, 3.6, S[0], al); p.ellipse(0, pal - 0.6, 11, 2.6, S[4], al); p.ellipse(-3, pal - 1.3, 5, 1, S[7], al);   // ฝ่ามือใต้เท้า
}
function rift(p, w, al) {                                       // รอยแยกดำบนพื้น ขอบไฟวิญญาณ
  if (al <= 0) return;
  p.ellipse(0, 0, w + 3, 3.4, S[3], al * 0.8); p.ellipse(0, 0, w, 2.4, S[0], al); p.ellipse(0, -0.6, w * 0.6, 1, S[1], al);
  for (const [dx, ex, ey] of [[-1, -w - 7, 2], [1, w + 8, -1.5], [-0.5, -w - 3, -2.5], [0.6, w + 4, 2.5]]) p.line(dx * w, 0, ex, ey, S[1], al);
}
export const rhgrab = {
  meta: { name: "Ruler's hand grab", size: [80, 110], origin: [40, 92], duration: 0.55, loop: false, fps: 30, options: { seed: 181 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = pf(R); let t = 0, acc = 0;
    for (let n = 0; n < 10; n++) { const a = R.range(Math.PI, TAU); ps.spawn(P.GRIT, R.range(-5, 5), 0, Math.cos(a) * R.range(20, 60), -R.range(40, 90), R.range(0.3, 0.5), R.chance(0.5) ? "#3a3040" : "#5a4a60"); }
    return {
      update(dt) { t += dt; ps.update(dt); acc += dt * 40; while (acc >= 1) { acc--; ps.spawn(P.EMBER, R.range(-12, 12), R.range(-6, 2) + rhLift(t), R.range(-10, 10), -R.range(20, 60), R.range(0.3, 0.6), R.chance(0.5) ? LILAC : S[5]); } },
      draw(p) {
        const a = clamp(t / 0.06, 0, 1) * (t < 0.45 ? 1 : clamp(1 - (t - 0.45) / 0.08, 0, 1)), rise = ease.outBack(clamp(t / 0.14, 0, 1)), k = ease.outCubic(clamp((t - 0.1) / 0.14, 0, 1)), ly = rhLift(t);
        rift(p, 8 + 6 * ease.outCubic(clamp(t / 0.1, 0, 1)), a);
        p.ellipse(0, 1, 13 * (1 + ly / 60), 3, SMK, 0.45 * a);                                    // เงาเป้า เล็กลงเมื่อลอยสูง
        simDraw(p, ps, H, "back"); boneClaw(p, ly, k, a, rise);
        if (t < 0.08) p.glow(0, -6, 20, LILAC, 0.7 * (1 - t / 0.08));
        simDraw(p, ps, H, "front");
      },
    };
  },
};
export const rhslam = {
  meta: { name: "Ruler's hand slam", size: [160, 90], origin: [80, 60], duration: 0.9, loop: false, fps: 30, options: { seed: 191 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = pf(R);
    for (let k = 0; k < 26; k++) { const a = R.range(Math.PI * 1.05, TAU * 0.98), v = R.range(50, 170); ps.spawn(P.GRIT, R.range(-6, 6), 0, Math.cos(a) * v, Math.sin(a) * v * 0.8, R.range(0.35, 0.7), R.chance(0.5) ? "#3a3040" : "#5a4a60"); }
    for (let k = 0; k < 8; k++) { const a = R.range(Math.PI * 1.1, TAU * 0.9), v = R.range(40, 110); ps.spawn(P.GRIT, R.range(-4, 4), -1, Math.cos(a) * v, Math.sin(a) * v - 30, R.range(0.5, 0.8), "#2a2030"); }
    for (let k = 0; k < 22; k++) { const a = R.range(0, TAU), v = R.range(40, 110); ps.spawn(P.SMOKE, Math.cos(a) * 8, Math.sin(a) * 2.5, Math.cos(a) * v, Math.sin(a) * v * 0.3 - 8, R.range(0.5, 0.85), k % 3 ? "#3a3040" : "#241a30", R.range(4, 8)); }
    for (let k = 0; k < 20; k++) { const a = R.range(0, TAU), v = R.range(70, 200); ps.spawn(P.SPARK, 0, -2, Math.cos(a) * v, Math.sin(a) * v * 0.5 - 60, R.range(0.15, 0.35)); }
    const cracks = []; for (let n = 0; n < 7; n++) { const an = n / 7 * TAU + R.range(-0.3, 0.3), L = R.range(20, 34); cracks.push([an, L, R.range(-0.4, 0.4)]); }
    let t = 0;
    return {
      update(dt) { t += dt; ps.update(dt); },
      draw(p) {
        const u = clamp(t / 0.35, 0, 1), cr = clamp(1 - (t - 0.45) / 0.45, 0, 1);
        p.ellipse(0, 0, 16, 5, S[0], 0.7 * cr);                                                      // หลุมยุบ
        for (const [an, L, kk] of cracks) { const e = L * ease.outExpo(clamp(t / 0.12, 0, 1)), mx = Math.cos(an) * e * 0.55, my = Math.sin(an) * e * 0.55 * 0.4, ex = Math.cos(an + kk) * e, ey = Math.sin(an + kk) * e * 0.4;
          p.line(0, 0, mx, my, S[0], cr); p.line(mx, my, ex, ey, S[0], cr); if (t < 0.3) p.line(mx, my - 0.5, ex, ey - 0.5, S[5], cr * (1 - t / 0.3)); }       // รอยร้าวแตกแขนง ไฟวิญญาณลอดรอย
        band(p, 0, 0, 8 + 60 * ease.outCubic(u), 0.4, Math.max(1, 5 * (1 - u)), 1.15 - u, RAMP);    // คลื่นกระแทกหลัก
        if (t > 0.05) { const u2 = clamp((t - 0.05) / 0.35, 0, 1); band(p, 0, 0, 6 + 40 * ease.outCubic(u2), 0.4, Math.max(1, 3 * (1 - u2)), 1 - u2, RAMP); }
        simDraw(p, ps, H, "back");
        const f = t / 0.1; if (f < 1) { flare(p, 0, -4, 28 * (1 - f), 1 - f, RAMP); p.glow(0, -4, 40, PALE, 0.6 * (1 - f)); }
        simDraw(p, ps, H, "front");
      },
    };
  },
};

/* ---------------- สลับวิญญาณ: ระเบิดจุดเดิม · เงาโผล่จุดใหม่ · เส้นวิญญาณเชื่อม · ไฟวิญญาณบนทหารที่ได้บัฟ ---------------- */
export const SW = { boom: 0.12 };                                // ควันดำยุบตัวก่อนระเบิด (วิ) — book.js หน่วงดาเมจเท่ากัน
// จุดเดิม: ควันดำม้วนยุบเข้ากลาง ขอบม่วง → ระเบิด แสงวาบ คลื่นกระแทก ประกาย ควันหัวกะโหลกลอยขึ้น
export const sboom = {
  meta: { name: "Soul swap blast", size: [140, 130], origin: [70, 92], duration: 1.15, loop: false, fps: 30, options: { seed: 203 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = pf(R), B = SW.boom; let t = 0, fired = false;
    const curl = Array.from({ length: 12 }, (_, i) => ({ a: i / 12 * TAU, r: R.range(14, 22), s: R.range(3, 5) }));
    return {
      update(dt) {
        t += dt; ps.update(dt);
        if (!fired && t >= B) { fired = true;
          for (let k = 0; k < 26; k++) { const a = R.range(0, TAU), v = R.range(30, 100); ps.spawn(P.SMOKE, Math.cos(a) * 6, Math.sin(a) * 3 - 8, Math.cos(a) * v, Math.sin(a) * v * 0.5 - 18, R.range(0.55, 0.95), k % 3 ? "#1a1024" : "#2e1a44", R.range(5, 9)); }
          for (let k = 0; k < 34; k++) { const a = R.range(0, TAU), v = R.range(70, 190); ps.spawn(k % 2 ? P.FIRE : P.SPARK, 0, -8, Math.cos(a) * v, Math.sin(a) * v * 0.55 - 40, R.range(0.2, 0.45), 0, R.range(2, 4.5)); }
          for (let k = 0; k < 14; k++) { const a = R.range(Math.PI, TAU), v = R.range(50, 130); ps.spawn(P.GRIT, R.range(-5, 5), 0, Math.cos(a) * v, Math.sin(a) * v * 0.8, R.range(0.35, 0.6), R.chance(0.5) ? "#3a3040" : "#5a4a60"); }
        }
        if (fired && t < B + 0.5 && R.chance(0.6)) ps.spawn(P.EMBER, R.range(-16, 16), R.range(-14, 2), R.range(-8, 8), -R.range(30, 70), R.range(0.4, 0.8), R.chance(0.5) ? LILAC : S[5]);
      },
      draw(p) {
        if (t < B) {                                                                                  // ควันม้วนเข้ากลาง
          const u = t / B;
          p.glow(0, -8, 22, S[4], 0.3 + 0.4 * u);
          for (const c of curl) { const r = c.r * (1 - 0.75 * u), an = c.a + u * 2.5; p.disc(Math.cos(an) * r, -8 + Math.sin(an) * r * 0.55, c.s, SMK, 0.85); p.dot(Math.cos(an) * (r + c.s * 0.6), -8 + Math.sin(an) * r * 0.55 - c.s * 0.5, S[5], 0.9); }
          p.circle(0, -8, 3 + 3 * u, S[0], 1); p.circle(0, -8, 1.5 + 2 * u, S[6], 1);
          return;
        }
        const e = t - B, u = clamp(e / 0.4, 0, 1);
        p.ellipse(0, 0, 20, 5.5, S[0], 0.6 * (1 - u));
        band(p, 0, 0, 8 + 50 * ease.outCubic(u), 0.4, Math.max(1, 4 * (1 - u)), 1.15 - u, RAMP);
        band(p, 0, -8, 4 + 30 * ease.outCubic(u), 0.7, Math.max(1, 2.5 * (1 - u)), 1 - u, RAMP);
        simDraw(p, ps, H, "back");
        const f = e / 0.1; if (f < 1) { flare(p, 0, -8, 30 * (1 - f), 1 - f, RAMP); solid(p, 0, -8, 9 * (1 - f), PALE); p.glow(0, -8, 44, PALE, 0.55 * (1 - f)); }
        const su = clamp((e - 0.08) / 0.85, 0, 1); if (su > 0 && su < 1) skull(p, 0, -18 - 34 * ease.outCubic(su), Math.min(1, (1 - su) * 2.2), 1.9);   // หัวกะโหลกควันลอยขึ้น
        simDraw(p, ps, H, "front");
      },
    };
  },
};
// จุดใหม่: เสาเงาดำพุ่งขึ้นจากพื้นแล้วแตกออก ราชันก้าวออกมา วงรูนเล็กหมุนใต้เท้า
export const sarrive = {
  meta: { name: "Soul swap arrive", size: [90, 120], origin: [45, 100], duration: 0.9, loop: false, fps: 30, options: { seed: 207 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = pf(R); let t = 0, burst = false;
    return {
      update(dt) { t += dt; ps.update(dt);
        if (!burst && t > 0.16) { burst = true; for (let k = 0; k < 16; k++) { const a = R.range(0, TAU), v = R.range(30, 80); ps.spawn(P.SMOKE, Math.cos(a) * 4, -R.range(4, 30), Math.cos(a) * v, Math.sin(a) * v * 0.4 - 10, R.range(0.35, 0.65), k % 2 ? "#1a1024" : "#0e0a14", R.range(3, 6)); } }
        if (t < 0.6 && R.chance(0.7)) ps.spawn(P.EMBER, R.range(-12, 12), R.range(-4, 2), R.range(-6, 6), -R.range(30, 80), R.range(0.4, 0.7), R.chance(0.5) ? LILAC : S[5]);
      },
      draw(p) {
        const ra = clamp(t / 0.1, 0, 1) * clamp(1 - (t - 0.55) / 0.3, 0, 1), rr = 15 * ease.outBack(clamp(t / 0.15, 0, 1)), sp = t * 3;
        if (ra > 0) {                                                                                   // วงรูนใต้เท้า
          p.ellipse(0, 0, rr + 2, (rr + 2) * 0.4, S[2], ra * 0.5);
          for (let k = 0; k < 24; k++) { const an = k / 24 * TAU + sp; if (k % 3 !== 1) p.dot(Math.cos(an) * rr, Math.sin(an) * rr * 0.4, S[6], ra); }
          for (let k = 0; k < 6; k++) { const an = k / 6 * TAU - sp * 1.4, x = Math.cos(an) * rr * 0.62, y = Math.sin(an) * rr * 0.62 * 0.4; p.rect(x - 1, y - 0.5, 2, 1, LILAC, ra); }
          p.ellipse(0, 0, rr * 0.35, rr * 0.14, S[5], ra * 0.6);
        }
        const pu = clamp(t / 0.12, 0, 1), pd = clamp((t - 0.14) / 0.2, 0, 1), ph = 46 * ease.outExpo(pu), pw = 9 * (1 - pd);   // เสาเงา
        if (pw > 0.3) { p.beam(0, 0, 0, -ph, pw + 3, S[2], 0.8); p.beam(0, 0, 0, -ph, pw, S[0], 0.95); p.beam(-pw * 0.3, 0, -pw * 0.3, -ph * 0.9, Math.max(0.8, pw * 0.2), S[5], 0.9); p.glow(0, -ph * 0.5, 22, S[4], 0.35 * (1 - pd)); }
        simDraw(p, ps, H, "back"); simDraw(p, ps, H, "front");
        if (t > 0.14 && t < 0.24) p.glow(0, -16, 26, LILAC, 0.6 * (1 - (t - 0.14) / 0.1));
      },
    };
  },
};
// เส้นวิญญาณเชื่อมสองจุด (หันตามทิศ, o.len พิกเซล): ลำแสงม่วงวาบ วิญญาณสองดวงวิ่งสวนกัน ราชัน (ม่วงขาว) ↔ ทหาร (ฟ้าวิญญาณ)
const TEAL = [hex("#0c2a2e"), hex("#1f6a6a"), hex("#48c8c0"), hex("#b8fff4")];
export const slink = {
  meta: { name: "Soul swap link", size: [720, 60], origin: [20, 30], duration: 0.5, loop: false, fps: 30, options: { seed: 211, len: 200 } },
  create(o) {
    const lite = !!o.lite, L = clamp(o.len || 200, 16, 680), R = new Rng(seedOf(o.seed)), ps = pf(R); let t = 0;
    const orb = (p, x, cs, dir) => { for (let k = 6; k > 0; k--) p.disc(x - dir * k * 4, Math.sin(k + t * 30) * 0.8, 3.2 - k * 0.4, cs[1], 0.35 * (1 - k / 7)); p.glow(x, 0, 14, cs[2], 0.55); p.circle(x, 0, 4, cs[1], 1); p.circle(x, 0, 2.8, cs[2], 1); p.circle(x - dir * 0.6, -0.6, 1.4, cs[3], 1); };
    return {
      update(dt) { t += dt; ps.update(dt); if (t < 0.25) for (let k = 0; k < (lite ? 1 : 3); k++) ps.spawn(P.EMBER, R.range(0, L), R.range(-3, 3), R.range(-6, 6), -R.range(10, 40), R.range(0.25, 0.5), R.chance(0.5) ? LILAC : S[5]); },
      draw(p) {
        const a = clamp(1 - (t - 0.12) / 0.3, 0, 1) * (lite ? clamp(t / 0.08, 0, 1) : 1), w = (lite ? 0.4 : 1) + (lite ? 1.2 : 3) * clamp(1 - t / 0.2, 0, 1);
        if (a > 0) { p.beam(0, 0, L, 0, w + 3, S[2], a * 0.5); p.beam(0, 0, L, 0, w, S[5], a * 0.8); p.beam(0, 0, L, 0, Math.max(0.8, w * 0.35), PALE, a); }
        for (let x = 0; x < L; x += 9) { const j = noise(x * 0.2 + t * 20, 5) * 6 - 3; p.dot(x, j, S[6], a * 0.8); }   // ไฟวิญญาณสั่นตามเส้น
        const u = ease.inOutQuad(clamp(t / 0.3, 0, 1)), ov = clamp(1 - (t - 0.3) / 0.12, 0, 1);
        if (ov > 0 && !lite) { orb(p, L * u, [S[0], S[4], S[6], PALE], 1); orb(p, L * (1 - u), TEAL, -1); }
        simDraw(p, ps, H, "back"); simDraw(p, ps, H, "front");
      },
    };
  },
};
// ทหารที่ได้บัฟ (ลูป): เปลวไฟวิญญาณม่วงเลียรอบเท้าและตัว ถ่านลอยขึ้น
export const sbuff = {
  meta: { name: "Soul swap buff", size: [44, 60], origin: [22, 52], duration: 1, loop: true, fps: 20, options: { seed: 213 } },
  create() {
    const R = new Rng(213), fl = Array.from({ length: 7 }, (_, i) => ({ x: (i - 3) * 3.2 + R.range(-0.8, 0.8), o: R.range(0, 1), h: R.range(6, 12) })), em = Array.from({ length: 8 }, (_, i) => ({ x: R.range(-10, 10), o: i / 8, s: R.range(22, 34) }));
    let t = 0;
    return {
      update(dt) { t += dt; },
      draw(p) {
        p.ellipse(0, 0, 12, 3, S[3], 0.45);
        for (const f of fl) { const ph = (t + f.o) % 1, h = f.h * (0.7 + 0.3 * Math.sin(ph * TAU)), y0 = 0.5; p.tri(f.x - 1.8, y0, f.x + 1.8, y0, f.x + Math.sin(ph * TAU) * 1.2, y0 - h, S[4], 0.85); p.tri(f.x - 0.9, y0, f.x + 0.9, y0, f.x + Math.sin(ph * TAU) * 0.8, y0 - h * 0.6, S[6], 0.9); }
        for (const e of em) { const u = (t + e.o) % 1; p.dot(e.x + Math.sin(u * 7 + e.o * 9) * 2, -u * e.s, u < 0.5 ? LILAC : S[5], 1 - u); }
      },
    };
  },
};

// บัญชาทัพ: ราชันคำราม คลื่นควันดำไฟวิญญาณหนาแผ่ออก รัศมีแสงพุ่ง หัวกะโหลกควันใหญ่ลอยเหนือตัว (ตัวเกมขยาย size 2, o.r พิกเซล)
export const lroar = {
  meta: { name: "Legion command roar", size: [300, 300], origin: [150, 170], duration: 1.3, loop: false, fps: 30, options: { seed: 211, r: 130 } },
  create(o) {
    const RR = clamp(o.r ?? 130, 40, 140), R = new Rng(seedOf(o.seed)), ps = pf(R); let t = 0;
    const puffs = Array.from({ length: 64 }, (_, i) => ({ a: i / 64 * TAU + R.range(-0.05, 0.05), k: R.range(0.8, 1.06), s: R.range(6, 11), c: R.chance(0.35), d: R.range(0, 0.12) }));
    const rays = Array.from({ length: 10 }, (_, i) => ({ a: i / 10 * TAU + R.range(-0.15, 0.15), l: R.range(0.22, 0.4) }));
    for (let k = 0; k < 30; k++) ps.spawn(P.EMBER, R.range(-14, 14), R.range(-30, 0), R.range(-20, 20), -R.range(40, 100), R.range(0.5, 1), R.chance(0.5) ? LILAC : S[5]);
    return {
      update(dt) { t += dt; ps.update(dt); },
      draw(p) {
        const u = ease.outCubic(clamp(t / 0.7, 0, 1)), fade = clamp(1 - (t - 0.45) / 0.65, 0, 1), r = 10 + (RR - 10) * u;
        for (const y of rays) { const ru = clamp(t / 0.25, 0, 1), ra = clamp(1 - t / 0.5, 0, 1); if (ra > 0) { const ex = Math.cos(y.a) * RR * y.l * ru, ey = -14 + Math.sin(y.a) * RR * y.l * ru * 0.8; p.beam(0, -14, ex, ey, 3.5 * ra, S[4], ra * 0.6); p.beam(0, -14, ex, ey, 1.4 * ra, S[7], ra * 0.8); } }   // รัศมีแสงพุ่ง
        for (const q of puffs) { const uq = ease.outCubic(clamp((t - q.d) / 0.7, 0, 1)), rq = 10 + (RR - 10) * uq, x = Math.cos(q.a) * rq * q.k, y = Math.sin(q.a) * rq * q.k * 0.8, sz = q.s * (0.5 + 0.7 * uq);   // กำแพงควันดำขอบไฟวิญญาณ
          p.disc(x, y, sz, q.c ? hex("#241634") : SMK, 0.6 * fade); if (q.c) p.disc(x - Math.cos(q.a) * sz * 0.3, y - sz * 0.4, sz * 0.4, S[4], 0.45 * fade); }
        band(p, 0, 0, r * 0.97, 0.8, Math.max(1, 4 * (1 - u)), fade * 1.1, RAMP);
        if (t > 0.08) { const u2 = ease.outCubic(clamp((t - 0.08) / 0.7, 0, 1)); band(p, 0, 0, 8 + (RR * 0.7 - 8) * u2, 0.8, Math.max(1, 2.5 * (1 - u2)), (1 - u2) * fade, RAMP); }
        const f = t / 0.14; if (f < 1) { flare(p, 0, -16, 34 * (1 - f), 1 - f, RAMP); p.glow(0, -16, 50, S[6], 0.5 * (1 - f)); }
        const sa = clamp(t / 0.15, 0, 1) * clamp(1 - (t - 0.7) / 0.5, 0, 1), sy = -50 - 18 * ease.outCubic(clamp(t / 1.2, 0, 1));   // หัวกะโหลกควันใหญ่
        if (sa > 0) { p.disc(0, sy + 4, 18, SMK, 0.5 * sa); skull(p, 0, sy, sa, 3.4); }
        simDraw(p, ps, H, "back"); simDraw(p, ps, H, "front");
      },
    };
  },
};
// ตรามรณะบนเป้าหมายของทัพ (ลูป): วงรูนหมุน หัวกะโหลกกลาง ลูกศรชี้ลง
export const lmark = {
  meta: { name: "Legion death mark", size: [48, 48], origin: [24, 40], duration: 1.2, loop: true, fps: 20, options: { seed: 215 } },
  create() {
    let t = 0;
    return {
      update(dt) { t += dt; },
      draw(p) {
        const ph = t / 1.2 * TAU, bob = Math.sin(ph) * 1.2, cy = -20 + bob;
        p.glow(0, cy, 16, S[5], 0.35);
        p.ring(0, cy, 11, 1.4, S[2], 0.9); p.ring(0, cy, 10, 0.9, S[5], 1);
        for (let k = 0; k < 6; k++) { const an = k / 6 * TAU + ph; p.rect(Math.cos(an) * 10 - 1, cy + Math.sin(an) * 10 - 1, 2, 2, LILAC, 1); }
        skull(p, 0, cy - 0.5, 1, 1.15);
        p.tri(-3, cy + 13, 3, cy + 13, 0, cy + 17, S[6], 0.9 + 0.1 * Math.sin(ph * 2));
      },
    };
  },
};
// ทหารที่กำลังบุก (ลูป): ไฟวิญญาณม่วงลุกโชนที่ระดับตา สะบัดไปข้างหลัง (วางที่หัวทหาร)
export const lfury = {
  meta: { name: "Legion fury eyes", size: [32, 28], origin: [16, 18], duration: 0.6, loop: true, fps: 20, options: { seed: 217 } },
  create() {
    let t = 0;
    return {
      update(dt) { t += dt; },
      draw(p) {
        const ph = t / 0.6 * TAU;
        p.glow(0, 0, 10, S[5], 0.45);
        for (const s of [-1, 1]) { const x = s * 2.5, h = 7 + Math.sin(ph * 2 + s) * 2;
          p.tri(x - 1.6, 0.8, x + 1.6, 0.8, x + Math.sin(ph + s) * 1.5, -h, S[4], 0.9); p.tri(x - 0.8, 0.8, x + 0.8, 0.8, x + Math.sin(ph + s) * 1, -h * 0.55, S[6], 1); p.dot(x, 0, PALE, 1); }
      },
    };
  },
};

/* ---------------- อาณาจักรราชันมรณะ: วงรูนบนพื้น ไฟวิญญาณลุกตามขอบ ม่านมืดจาง ๆ ข้างใน ---------------- */
// มือโครงกระดูกเล็กโผล่จากพื้นในเขต: งอกขึ้น กำ แล้วจมกลับ (u 0→1)
function miniHand(p, x, y, u, al) {
  const Z = 1.2, up = Z * (u < 0.25 ? ease.outBack(u / 0.25) : u > 0.75 ? 1 - ease.inCubic((u - 0.75) / 0.25) : 1), k = clamp((u - 0.3) / 0.25, 0, 1), h = 6 * up;
  if (h <= 0.3) return;
  p.ellipse(x, y, 8, 2.4, S[0], al * 0.9);
  bone(p, x, y, x, y - h, 2.6, al);
  for (const [s, L] of [[-1.5, 0.8], [-0.5, 1], [0.5, 1], [1.5, 0.85]]) { const an = -Math.PI / 2 + s * 0.5 * (1 - k * 0.6), mx = x + Math.cos(an) * 5 * L * up, my = y - h + Math.sin(an) * 5 * L * up, a2 = an - s * 0.8 * k, ex = mx + Math.cos(a2) * 4 * L * up, ey = my + Math.sin(a2) * 4 * L * up;
    p.beam(x, y - h, mx, my, 1.8, S[6], al); p.beam(mx, my, ex, ey, 1.4, S[6], al); p.dot(ex, ey, PALE, al); }
}
// อาณาเขตราชันมรณะ: เปิดตัวด้วยแสงวาบ คลื่นควันดำ วงรูนหนาเรืองแสง · ข้างในมืดแบบม่านความตาย หมอกดำลอยต่ำ · ขอบเป็นกำแพงไฟวิญญาณ · มือโครงกระดูกโผล่เป็นระยะ
export const realm = {
  meta: { name: "Death monarch realm", size: [360, 300], origin: [180, 160], duration: 40, loop: false, fps: 20, options: { seed: 221, r: 160, t: 15 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), RR = clamp(o.r ?? 160, 20, 172), T = clamp(o.t ?? 15, 1, 30), ps = pf(R); let t = 0, acc = 0, hacc = 0;
    const puffs = Array.from({ length: 70 }, (_, i) => ({ a: i / 70 * TAU + R.range(-0.04, 0.04), k: R.range(0.85, 1.05), s: R.range(7, 13), c: R.chance(0.35), d: R.range(0, 0.1) }));
    const fog = Array.from({ length: 16 }, () => ({ a: R.range(0, TAU), r: R.range(0.1, 0.8), s: R.range(14, 26), v: R.range(-0.15, 0.15), ph: R.range(0, TAU) }));
    const tongues = Array.from({ length: 64 }, (_, i) => ({ a: i / 64 * TAU, ph: R.range(0, TAU), h: R.range(18, 32), w: R.range(3.5, 6) }));
    const hands = [];
    return {
      update(dt) {
        t += dt; ps.update(dt);
        if (t < T + 3) { acc += dt * 70; while (acc >= 1) { acc--; const a = R.range(0, TAU), x = Math.cos(a) * RR, y = Math.sin(a) * RR * 0.8;      // ไฟวิญญาณลุกจากขอบ วิญญาณลอยจากข้างใน
          ps.spawn(P.FIRE, x, y, R.range(-6, 6), -R.range(35, 70), R.range(0.35, 0.7), 0, R.range(2.5, 5)); if (R.chance(0.3)) { const r2 = R.range(0, RR * 0.85); ps.spawn(P.EMBER, Math.cos(a) * r2, Math.sin(a) * r2 * 0.8, 0, -R.range(10, 25), R.range(0.8, 1.4), R.chance(0.5) ? LILAC : S[5]); } }
          if (t > 0.8) { hacc += dt * 2.5; while (hacc >= 1) { hacc--; const a = R.range(0, TAU), r2 = Math.sqrt(R.next()) * RR * 0.82; hands.push({ x: Math.cos(a) * r2, y: Math.sin(a) * r2 * 0.8, t0: t, d: R.range(0.9, 1.4) }); } } }
        for (let i = hands.length - 1; i >= 0; i--) if (t - hands[i].t0 > hands[i].d) hands.splice(i, 1);
      },
      draw(p) {
        const on = clamp(t / 0.3, 0, 1) * (t < T + 3 ? 1 : clamp(1 - (t - T - 3) / 0.4, 0, 1)) * (p.fade ?? 1), grow = ease.outCubic(clamp(t / 0.55, 0, 1)), r = RR * grow;
        if (on <= 0) return;
        const ry = r * 0.8, dk = 0.42 * on;                                                                   // ม่านความตาย: มืดทั้งเขต (โปร่งจริง)
        for (let y = Math.ceil(-ry); y <= ry; y++) { const w = Math.sqrt(Math.max(0, r * r - (y / 0.8) * (y / 0.8))); for (let x = Math.ceil(-w); x <= w; x++) p.blend(x, y, SMK, dk); }
        for (const f of fog) { const an = f.a + t * f.v, x = Math.cos(an) * f.r * r, y = Math.sin(an) * f.r * r * 0.8 + Math.sin(t + f.ph) * 2; p.disc(x, y, f.s * (0.8 + 0.2 * Math.sin(t * 0.7 + f.ph)), hex("#0a0610"), 0.22 * on); }   // หมอกดำลอยต่ำ
        // วงรูน: ขอบหนาเรืองแสง วงในหมุนสวนทาง รูนสี่เหลี่ยม ดาวหกแฉกเส้นหนา
        p.glow(0, 0, r * 0.7, S[3], 0.12 * on);
        band(p, 0, 0, r, 0.8, 3, on, [S[2], S[4], S[6]]); band(p, 0, 0, r - 7, 0.8, 1.2, on * 0.8, [S[3], S[5], S[6]]);
        for (const [rr, sp, n, c] of [[r - 3.5, 0.2, 36, S[6]], [r * 0.62, -0.35, 18, S[6]]]) for (let i = 0; i < n; i++) { const an = i / n * TAU + t * sp, x = Math.cos(an) * rr, y = Math.sin(an) * rr * 0.8; if (i % 3 === 0) p.rect(x - 1.5, y - 1, 3, 2, PALE, on); else p.rect(x - 1, y - 0.5, 2, 1, c, on); }
        const pl = 0.5 + 0.5 * Math.sin(t * 3);
        for (let k = 0; k < 6; k++) { const an = k / 6 * TAU + t * 0.2, bn = an + TAU / 3, x0 = Math.cos(an) * r * 0.62, y0 = Math.sin(an) * r * 0.62 * 0.8, x1 = Math.cos(bn) * r * 0.62, y1 = Math.sin(bn) * r * 0.62 * 0.8;
          p.beam(x0, y0, x1, y1, 3, S[3], on * 0.5); p.beam(x0, y0, x1, y1, 1.4, S[5 + (pl > 0.5 ? 1 : 0)], on * 0.9); }
        band(p, 0, 0, r * 0.62, 0.8, 2, on * (0.6 + 0.3 * pl), [S[3], S[5], S[7]]);
        for (const h of hands) miniHand(p, h.x, h.y, (t - h.t0) / h.d, on);
        if (t < 0.9) {                                                                                         // เปิดตัว: คลื่นควันดำ + แสงวาบ
          for (const q of puffs) { const uq = ease.outCubic(clamp((t - q.d) / 0.6, 0, 1)), rq = 10 + (RR - 10) * uq, fa = clamp(1 - (t - 0.45) / 0.45, 0, 1), sz = q.s * (0.5 + 0.7 * uq);
            p.disc(Math.cos(q.a) * rq * q.k, Math.sin(q.a) * rq * q.k * 0.8, sz, q.c ? hex("#241634") : SMK, 0.65 * fa); }
          const u = clamp(t / 0.5, 0, 1); band(p, 0, 0, 10 + (RR + 6) * ease.outCubic(u), 0.8, Math.max(1, 6 * (1 - u)), 1.2 - u, RAMP);
          const f = t / 0.15; if (f < 1) { flare(p, 0, -6, 46 * (1 - f), 1 - f, RAMP); solid(p, 0, -6, 12 * (1 - f), PALE); p.glow(0, -6, 70, PALE, 0.6 * (1 - f)); }
        }
        // กำแพงไฟวิญญาณรอบขอบ (ลิ้นไฟสั่นตาม noise)
        const wh = on * clamp((t - 0.2) / 0.4, 0, 1);
        if (wh > 0) for (const g of tongues) { const an = g.a, x = Math.cos(an) * r, y = Math.sin(an) * r * 0.8, h = g.h * wh * (0.7 + 0.5 * noise(t * 3 + g.ph, 7)), sw = Math.sin(t * 6 + g.ph) * 2;
          p.tri(x - g.w, y, x + g.w, y, x + sw, y - h, S[3], 0.75 * on); p.tri(x - g.w * 0.55, y, x + g.w * 0.55, y, x + sw * 0.7, y - h * 0.62, S[5], 0.9 * on); p.tri(x - g.w * 0.25, y, x + g.w * 0.25, y, x + sw * 0.5, y - h * 0.3, S[7], on); }
        simDraw(p, ps, H, "back"); simDraw(p, ps, H, "front");
      },
    };
  },
};
// อาณาเขตยุบตัว: กำแพงไฟวิ่งเข้ากลางเร็ว ๆ → ระเบิดใหญ่ แสงวาบ คลื่นกระแทกหนา หัวกะโหลกควันยักษ์ ประกาย เศษหิน ควัน
export const realmend = {
  meta: { name: "Death monarch realm collapse", size: [360, 300], origin: [180, 170], duration: 1.6, loop: false, fps: 30, options: { seed: 231, r: 160 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), RR = clamp(o.r ?? 160, 20, 165), ps = pf(R), IN = 0.3; let t = 0, boom = false;
    const tongues = Array.from({ length: 48 }, (_, i) => ({ a: i / 48 * TAU, ph: R.range(0, TAU), h: R.range(10, 18) }));
    return {
      update(dt) { t += dt; ps.update(dt);
        if (!boom && t >= IN) { boom = true;
          for (let k = 0; k < 60; k++) { const a = R.range(0, TAU), v = R.range(80, 260); ps.spawn(k % 3 ? P.SPARK : P.FIRE, 0, -6, Math.cos(a) * v, Math.sin(a) * v * 0.7 - 30, R.range(0.25, 0.65), 0, R.range(3, 6)); }
          for (let k = 0; k < 40; k++) { const a = R.range(0, TAU), v = R.range(40, 150); ps.spawn(P.SMOKE, Math.cos(a) * 10, Math.sin(a) * 6 - 6, Math.cos(a) * v, Math.sin(a) * v * 0.5 - 20, R.range(0.7, 1.2), k % 3 ? "#1a1024" : "#2e1a44", R.range(8, 14)); }
          for (let k = 0; k < 24; k++) { const a = R.range(Math.PI, TAU), v = R.range(70, 200); ps.spawn(P.GRIT, R.range(-8, 8), 0, Math.cos(a) * v, Math.sin(a) * v * 0.8, R.range(0.4, 0.8), R.chance(0.5) ? "#3a3040" : "#5a4a60"); } } },
      draw(p) {
        if (t < IN) { const u = ease.inCubic(t / IN), r = RR * (1 - u);
          band(p, 0, 0, r, 0.8, 3, 1, RAMP);
          for (const g of tongues) { const x = Math.cos(g.a) * r, y = Math.sin(g.a) * r * 0.8, h = g.h * (1 + u) * (0.7 + 0.5 * noise(t * 8 + g.ph, 3)); p.tri(x - 4, y, x + 4, y, x, y - h, S[4], 0.85); p.tri(x - 2, y, x + 2, y, x, y - h * 0.6, S[6], 1); }
          p.glow(0, -6, 14 + 40 * u, LILAC, 0.7 * u); p.circle(0, -6, 4 + 8 * u, S[0], 1); p.circle(0, -6, 2 + 6 * u, S[6], 1); }
        else { const e = t - IN, u = clamp(e / 0.6, 0, 1);
          p.ellipse(0, 0, 40 * (1 - u * 0.4), 12, S[0], 0.7 * (1 - u));
          band(p, 0, 0, 10 + (RR + 4) * ease.outCubic(u), 0.8, Math.max(1, 9 * (1 - u)), 1.25 - u, RAMP);
          if (e > 0.06) { const u2 = clamp((e - 0.06) / 0.55, 0, 1); band(p, 0, 0, 8 + RR * 0.7 * ease.outCubic(u2), 0.8, Math.max(1, 5 * (1 - u2)), 1.1 - u2, RAMP); }
          simDraw(p, ps, H, "back");
          const f = e / 0.16; if (f < 1) { flare(p, 0, -8, 70 * (1 - f), 1 - f, RAMP); solid(p, 0, -8, 18 * (1 - f), PALE); p.glow(0, -8, 110, PALE, 0.7 * (1 - f)); }
          const su = clamp((e - 0.05) / 1.1, 0, 1); if (su > 0 && su < 1) { const sy = -30 - 60 * ease.outCubic(su), sa = Math.min(1, (1 - su) * 2); p.disc(0, sy + 8, 30, SMK, 0.5 * sa); skull(p, 0, sy, sa, 6); }
          simDraw(p, ps, H, "front"); return; }
        simDraw(p, ps, H, "back"); simDraw(p, ps, H, "front");
      },
    };
  },
};
