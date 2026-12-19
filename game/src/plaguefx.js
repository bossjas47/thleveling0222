// ชาวแมลง (รอบ 2 · ราชินีแห่งฝูง): เอฟเฟกต์ pixelfx โทนดำไคติน → เขียวพิษ → เหลืองหนอง
// หน่วยเป็นพิกเซลของตัวละคร (ช่อง = 16) · fx.js ใช้ k 1.82 ที่ size 1 ให้ 1 พิกเซลเอฟเฟกต์ = 1 พิกเซลเกม
//   pneedle = เข็มไคตินบินแล้วปัก (หันตามทิศ, o.len, o.dl หน่วง) · pswgo = สายฝูงแมลงบินจากจุดหนึ่งไปอีกจุด (หันตามทิศ, o.len)
//   pswarm  = (ลูป) ฝูงรุมกัดรอบตัวเป้า · pinf = (ลูป) ฟองเชื้อลอยจากตัวที่ติดเชื้อ
//   pevpulse = คลื่นวิวัฒน์แผ่จากตัวเรา · pevo = เชื้อกลายพันธุ์บนตัวเป้า (o.st ขั้น) · pburst = ขั้น 3 ร่างแตก แมลงพุ่งออก
//   pcocin / pcoc (ลูป) / pcocout = เปลือกไคตินประกอบรอบตัว · ห่อตัว · แตกสาดกรด
//   pqueen = (ลูป) ร่างวิญญาณราชินีแมลงด้านหลัง · pqrise = ร่างผุดขึ้น · pqsting = เหล็กไนยักษ์แทงลง
import { Particles, P, Rng, fit, clamp, ease } from "../vendor/pixelfx/core/index.js";
import { simDraw } from "../vendor/pixelfx/fx/fire/_lib.js";

const G = fit(["#06080a", "#10180e", "#1d2e14", "#2f4a18", "#4a7418", "#6fa81e", "#9be04a", "#d4f27a", "#fff6c0"], 9);
const [SHELL, SHEEN, PUS] = fit(["#2c3440", "#6a7c8c", "#e8d24a"], 3);                // สีต้องผ่าน fit (ตัววาดรับเลขสี ไม่รับสตริง)
const H = [...G].reverse(), SPK = [H[0], H[1], H[3], H[5]], INK = G[1], PALE = G[8];
const seedOf = s => s + Math.floor(Math.random() * 1e6);
const pf = R => new Particles({ rng: R, sparks: SPK, haze: G[4] });
export const PLPAL = ["#10180e", "#2f4a18", "#4a7418", "#6fa81e", "#9be04a", "#d4f27a", "#e8d24a", "#fff6c0"];

function eRing(p, x, y, rx, ry, w, c, a) {                  // วงรีบนพื้น (มุมมองเอียง) แทน ring ที่เป็นวงกลมตั้ง
  const n = Math.max(16, Math.round(rx * 0.8)); let px = x + rx, py = y;
  for (let k = 1; k <= n; k++) { const an = k / n * 6.283, qx = x + Math.cos(an) * rx, qy = y + Math.sin(an) * ry; p.beam(px, py, qx, qy, w, c, a); px = qx; py = qy; }
}
function bugDot(p, x, y, ph, a = 1, z = 1) {              // แมลงตัวจิ๋ว: ตัวดำ ปีกกระพือ (ph 0..1)
  const w = (ph % 1 < 0.5 ? 1.6 : 0.6) * z; p.ellipse(x - 0.6 * z, y - 1 * z, w, 0.7 * z, G[6], 0.55 * a); p.ellipse(x + 0.6 * z, y - 1 * z, w, 0.7 * z, G[6], 0.55 * a);
  p.ellipse(x, y, 1.1 * z, 0.8 * z, INK, a); p.dot(x + 0.6 * z, y - 0.2 * z, G[7], a);
}
function needle(p, x, y, a) {                               // เข็มไคติน หันขวา ปลายที่ (x, y): โคนดำ ใบเงา ปลายเขียวหยดพิษ
  p.tri(x - 12, y - 1.6, x + 1, y, x - 12, y + 1.6, SHELL, a); p.tri(x - 10, y - 0.6, x, y, x - 10, y + 0.2, SHEEN, a); p.dot(x, y, G[7], a); p.dot(x - 1, y + 0.6, G[6], a);
}

export const pneedle = {
  meta: { name: "Chitin needle", size: [150, 24], origin: [6, 12], duration: 0.6, loop: false, fps: 30, options: { seed: 401, len: 100 } },
  create(o) {
    const L = clamp(o.len || 100, 8, 140), R = new Rng(seedOf(o.seed)), ps = pf(R), DL = o.dl || 0, OUT = 0.11; let t = -DL, sp = false;
    return {
      update(dt) { t += dt; ps.update(dt); if (t < 0) return;
        if (t < OUT && R.chance(0.7)) ps.spawn(P.EMBER, L * ease.outQuart(t / OUT) - R.range(3, 10), R.range(-1, 1), -R.range(10, 30), R.range(4, 16), R.range(0.15, 0.3), G[5]);   // หยดพิษร่วงตามทาง
        if (!sp && t >= OUT) { sp = true; for (let k = 0; k < (o.hit ? 7 : 3); k++) ps.spawn(k % 2 ? P.SPARK : P.EMBER, L, 0, -R.range(10, 60), R.range(-40, 40), R.range(0.1, 0.3), k % 3 ? G[6] : PUS); } },
      draw(p) {
        if (t < 0) return; const u = ease.outQuart(clamp(t / OUT, 0, 1)), x = L * u, f = clamp((0.5 - t) / 0.1, 0, 1), wb = Math.sin(u * Math.PI) * 1.5;
        if (t < OUT + 0.03) { p.beam(Math.max(0, x - 30), wb * 0.3, x - 10, wb, 1.6, G[3], 0.5); p.beam(Math.max(0, x - 20), wb * 0.3, x - 10, wb, 0.7, G[6], 0.6); }
        if (f > 0) { const y = t < OUT ? wb : 0; needle(p, x, y, f); if (t < OUT + 0.04) p.glow(x, y, 6, G[6], 0.5); if (o.hit && t > OUT) p.ellipse(x - 1, y + 1, 2.5, 1.2, G[5], 0.6 * f); }
        simDraw(p, ps, H, "front");
      },
    };
  },
};

export const pswgo = {                                       // สายฝูงแมลง: 18 ตัวบินเป็นสายคลื่น หัวนำ หางตาม
  meta: { name: "Swarm stream", size: [360, 40], origin: [10, 20], duration: 0.4, loop: false, fps: 30, options: { seed: 403, len: 120 } },
  create(o) {
    const L = clamp(o.len || 120, 10, 340), R = new Rng(seedOf(o.seed)), B = []; let t = 0;
    for (let k = 0; k < 18; k++) B.push({ d: R.range(0, 0.12), o: R.range(-7, 7), f: R.range(2, 5), ph: R.range(0, 6.28) });
    return {
      update(dt) { t += dt; },
      draw(p) {
        for (const b of B) { const u = clamp((t - b.d) / 0.26, 0, 1); if (u <= 0 || u >= 1) continue; const e = ease.inOutQuad(u), x = L * e, y = b.o * Math.sin(u * Math.PI) + Math.sin(b.ph + t * 30 * b.f) * 1.5;
          bugDot(p, x, y, t * 12 + b.ph, 1 - Math.max(0, u - 0.85) / 0.15, 1.4); }
      },
    };
  },
};

export const pswarm = {                                      // (ลูป) ฝูงรุมกัด: แมลง 14 ตัววนรอบเป้าเป็นวงรีสองชั้น พุ่งเข้าออกเป็นจังหวะกัด
  meta: { name: "Biting swarm", size: [64, 56], origin: [32, 40], duration: 1, loop: true, fps: 20, options: { seed: 405 } },
  create() {
    let t = 0; const B = Array.from({ length: 16 }, (_, k) => ({ a: k / 16 * 6.283, r: 8 + (k % 3) * 4, h: -6 - (k % 4) * 4, s: k % 2 ? 1 : -1, ph: k * 0.37 }));
    return {
      update(dt) { t += dt; },
      draw(p) {
        const ph = t * Math.PI * 2;
        for (const b of B) { const an = b.a + ph * b.s, dive = Math.max(0, Math.sin(ph * 2 + b.ph * 6)) * 0.55, r = b.r * (1 - dive);
          bugDot(p, Math.cos(an) * r, b.h + Math.sin(an) * r * 0.35, t * 14 + b.ph, 1, 1.5); if (dive > 0.5) p.dot(Math.cos(an) * r * 0.6, b.h * 0.8, PUS, 0.8); }
      },
    };
  },
};

export const pinf = {                                        // (ลูป) ฟองเชื้อเขียวผุดลอยจากตัว
  meta: { name: "Infection bubbles", size: [30, 44], origin: [15, 36], duration: 1.2, loop: true, fps: 20, options: { seed: 407 } },
  create() {
    let t = 0;
    return {
      update(dt) { t += dt; },
      draw(p) {
        for (let k = 0; k < 4; k++) { const u = (t / 1.2 + k / 4) % 1, x = Math.sin(k * 2.1 + u * 4) * 5, y = -4 - u * 26, r = 0.9 + (k % 2) * 0.6;
          p.ring(x, y, r + 0.4, 0.6, G[6], 0.7 * (1 - u)); p.dot(x - 0.4, y - 0.4, G[7], 0.8 * (1 - u)); }
      },
    };
  },
};

export const pevpulse = {                                    // คลื่นวิวัฒน์: วงสปอร์เขียวแผ่ 8 ช่อง เส้นใยกิ่งก้านวิ่งตามวง
  meta: { name: "Evolve pulse", size: [300, 120], origin: [150, 60], duration: 0.55, loop: false, fps: 30, options: { seed: 409 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = pf(R); let t = 0, sp = false;
    return {
      update(dt) { t += dt; ps.update(dt); if (!sp) { sp = true; for (let k = 0; k < 24; k++) { const an = R.range(0, 6.283), v = R.range(60, 200); ps.spawn(P.EMBER, 0, 0, Math.cos(an) * v, Math.sin(an) * v * 0.38, R.range(0.25, 0.5), k % 3 ? G[5] : G[7]); } } },
      draw(p) {
        const u = ease.outCubic(clamp(t / 0.4, 0, 1)), r = 10 + 118 * u, f = 1 - clamp((t - 0.2) / 0.35, 0, 1);
        if (f > 0) { p.ellipse(0, 0, r, r * 0.36, G[2], 0.18 * f); eRing(p, 0, 0, r, r * 0.36, 2.2 * f + 0.5, G[5], 0.85 * f); eRing(p, 0, 0, r * 0.86, r * 0.31, 1, G[3], 0.6 * f);
          for (let k = 0; k < 10; k++) { const an = k / 10 * 6.283 + 0.3; p.beam(Math.cos(an) * r * 0.55, Math.sin(an) * r * 0.2, Math.cos(an) * r, Math.sin(an) * r * 0.36, 0.8, G[4], 0.6 * f); } }
        if (t < 0.08) p.glow(0, -8, 18, G[7], 0.6 * (1 - t / 0.08));
        simDraw(p, ps, H, "back"); simDraw(p, ps, H, "front");
      },
    };
  },
};

export const pevo = {                                        // เชื้อกลายพันธุ์บนตัวเป้า: วงเกลียวบีบเข้า แล้วปุ่มขั้นสว่างขึ้นเหนือหัว (o.st)
  meta: { name: "Mutation", size: [50, 60], origin: [25, 44], duration: 0.5, loop: false, fps: 30, options: { seed: 411, st: 1 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = pf(R), st = o.st || 1; let t = 0, sp = false;
    return {
      update(dt) { t += dt; ps.update(dt); if (!sp && t > 0.12) { sp = true; for (let k = 0; k < 6 + st * 3; k++) ps.spawn(P.EMBER, R.range(-5, 5), R.range(-16, -2), R.range(-20, 20), -R.range(20, 60), R.range(0.2, 0.4), st === 3 ? PUS : G[6]); } },
      draw(p) {
        const u = clamp(t / 0.14, 0, 1), r = 14 * (1 - ease.inQuad(u)) + 3, f = clamp(1 - (t - 0.2) / 0.3, 0, 1);
        if (t < 0.16) for (let k = 0; k < 3; k++) { const an = t * 30 + k * 2.09; p.arc(0, -10, r, 1.4, an, an + 1.4, G[6], 0.9); }
        if (t >= 0.12 && f > 0) { p.glow(0, -10, 10, st === 3 ? PUS : G[6], 0.5 * f); for (let k = 0; k < 3; k++) { const on = k < st; p.disc((k - 1) * 4, -26, 1.4, on ? (st === 3 ? PUS : G[7]) : INK, f); } }
        simDraw(p, ps, H, "front");
      },
    };
  },
};

export const pburst = {                                      // ขั้น 3: เปลือกแตก หนองเขียวสาด แมลงพุ่งออกรอบทิศ
  meta: { name: "Plague burst", size: [90, 70], origin: [45, 48], duration: 0.6, loop: false, fps: 30, options: { seed: 413 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = pf(R), B = Array.from({ length: 8 }, (_, k) => ({ an: k / 8 * 6.283 + R.range(-0.2, 0.2), v: R.range(30, 46) })); let t = 0, sp = false;
    return {
      update(dt) { t += dt; ps.update(dt); if (!sp) { sp = true; for (let k = 0; k < 22; k++) { const an = R.range(0, 6.283), v = R.range(40, 120); ps.spawn(k % 3 ? P.EMBER : P.SPARK, 0, -8, Math.cos(an) * v, Math.sin(an) * v * 0.6 - 30, R.range(0.2, 0.45), k % 4 ? G[5] : PUS); } } },
      draw(p) {
        const f = clamp(1 - t / 0.25, 0, 1);
        if (f > 0) { p.glow(0, -8, 22, G[7], 0.6 * f); p.disc(0, -8, 10 * (1 - f) + 4, G[5], 0.5 * f); p.ellipse(0, 2, 16 * (1.2 - f * 0.4), 4, G[3], 0.6 * f); }
        for (const b of B) { const u = clamp(t / 0.45, 0, 1); if (u >= 1) continue; const d = b.v * ease.outCubic(u); bugDot(p, Math.cos(b.an) * d, -8 + Math.sin(b.an) * d * 0.55 - 10 * Math.sin(u * Math.PI), t * 14 + b.an, 1 - u * 0.6, 1.2); }
        simDraw(p, ps, H, "back"); simDraw(p, ps, H, "front");
      },
    };
  },
};

function plates(p, k, n, ph, a, r = 12) {                  // โดมไคติน: เปลือกโปร่งเขียว ขอบดำหนา ลายแผ่นหกเหลี่ยมเรือง (k/n = ส่วนที่ประกอบแล้ว)
  const u = k / n, R = r + 2, Hh = 22; if (u <= 0) return;
  p.ellipse(0, -Hh * 0.5, R, Hh * 0.62 * u + 2, G[3], 0.4 * a);
  const top = -Hh * 0.5 - Hh * 0.62 * u;
  for (let i = 0; i < 9; i++) { const an = Math.PI + (i + 0.5) / 9 * Math.PI, x0 = Math.cos(an) * R, y0 = -Hh * 0.5 + Math.sin(an) * (Hh * 0.62 * u + 2);   // แผ่นเรียงตามขอบโดม
    if (i / 9 > u) continue; p.ellipse(x0 * 0.92, y0 * 0.96 + 1, 3.6, 2.6, SHELL, a); p.ellipse(x0 * 0.92 - 0.6, y0 * 0.96 + 0.3, 2.2, 1.3, SHEEN, a); p.dot(x0 * 0.92 - 1, y0 * 0.96, G[6], a * (0.5 + 0.5 * Math.sin(ph + i))); }
  for (let i = 0; i < 3; i++) { const yy = -4 - i * 6; if (yy < top) break; p.beam(-R + 2 + i * 2, yy, R - 2 - i * 2, yy, 0.8, G[6], 0.55 * a); }   // รอยต่อแผ่นเรืองเป็นแนว
  p.beam(-R, -Hh * 0.5 + 2, -R + 1, 0, 1.4, SHELL, a); p.beam(R, -Hh * 0.5 + 2, R - 1, 0, 1.4, SHELL, a);
}
export const pcocin = {                                      // เปลือกไคตินประกอบตัว: แผ่นบินเข้าหาตัวจากรอบทิศ
  meta: { name: "Cocoon form", size: [60, 60], origin: [30, 44], duration: 0.35, loop: false, fps: 30, options: { seed: 415 } },
  create() {
    let t = 0;
    return {
      update(dt) { t += dt; },
      draw(p) { const u = ease.outCubic(clamp(t / 0.28, 0, 1)); plates(p, Math.round(15 * u), 15, t * 10, 1, 12 + 14 * (1 - u)); if (t < 0.3) p.glow(0, -12, 14, G[6], 0.4 * (1 - u)); },
    };
  },
};
export const pcoc = {                                        // (ลูป) เปลือกห่อตัว: แผ่นไคตินครอบ เส้นเขียวเรืองตามรอยต่อ หยดกรดไหล
  meta: { name: "Cocoon", size: [60, 60], origin: [30, 44], duration: 1.2, loop: true, fps: 20, options: { seed: 417 } },
  create() {
    let t = 0;
    return {
      update(dt) { t += dt; },
      draw(p) {
        const ph = t / 1.2 * 6.283, e = 0.6 + 0.4 * Math.sin(ph); p.ellipse(0, 1, 13, 3.4, INK, 0.5); p.arc(0, -12, 14, 1.2, Math.PI * 1.05, Math.PI * 1.95, G[6], 0.5 * e);
        plates(p, 15, 15, ph, 1);
        for (let k = 0; k < 2; k++) { const u = (t / 1.2 + k * 0.5) % 1; p.dot((k ? 6 : -7), -6 + u * 7, G[6], 1 - u); }
      },
    };
  },
};
export const pcocout = {                                     // เปลือกแตก: แผ่นปลิวออก กรดสาดเป็นวง 3 ช่อง
  meta: { name: "Cocoon break", size: [120, 70], origin: [60, 46], duration: 0.6, loop: false, fps: 30, options: { seed: 419 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = pf(R), S = Array.from({ length: 12 }, (_, k) => ({ an: k / 12 * 6.283, v: R.range(30, 55), sp: R.range(-8, 8) })); let t = 0, sp = false;
    return {
      update(dt) { t += dt; ps.update(dt); if (!sp) { sp = true; for (let k = 0; k < 20; k++) { const an = R.range(0, 6.283), v = R.range(40, 110); ps.spawn(P.EMBER, 0, -8, Math.cos(an) * v, Math.sin(an) * v * 0.45 - 20, R.range(0.2, 0.45), k % 3 ? G[5] : PUS); } } },
      draw(p) {
        const u = ease.outCubic(clamp(t / 0.35, 0, 1)), r = 8 + 40 * u, f = 1 - clamp((t - 0.15) / 0.4, 0, 1);
        if (f > 0) { p.ellipse(0, 2, r, r * 0.34, G[4], 0.35 * f); eRing(p, 0, 2, r, r * 0.34, 1.6 * f + 0.4, G[6], 0.8 * f); }
        for (const s of S) { const d = s.v * u, fa = 1 - clamp((t - 0.25) / 0.3, 0, 1); if (fa <= 0) continue; const x = Math.cos(s.an) * d, y = -10 + Math.sin(s.an) * d * 0.5 + 30 * t * t;
          p.ellipse(x, y, 2.6, 1.8, SHELL, fa); p.dot(x - 0.6, y - 0.6, SHEEN, fa); }
        if (t < 0.06) p.glow(0, -10, 20, G[7], 0.6);
        simDraw(p, ps, H, "back"); simDraw(p, ps, H, "front");
      },
    };
  },
};

/* ---------------- ร่างราชินีวิญญาณ: ร่างแมลงปีกใสขนาดยักษ์ โปร่งแสงเขียวทอง ยืนด้านหลังฮีโร่ ---------------- */
function queen(p, t, a) {                                  // หันหน้าหาเรา: ปีกสองคู่กางซ้ายขวา ท้องปล้องห้อยลง ตาเหลือง มงกุฎหนาม
  const ph = t * 6.283 * 2.2, flap = Math.sin(ph) * 0.16, bob = Math.sin(t * 6.283 * 0.6) * 2, Y = -62 + bob;
  for (const s of [-1, 1]) for (const [L, wd, an0, fill] of [[58, 26, -0.55, G[4]], [44, 18, 0.15, G[5]]]) {   // ปีก: พื้นโปร่ง + ขอบ + เส้นปีกเรือง
    const an = an0 + flap * (an0 < 0 ? 1 : 0.5), ex = s * Math.cos(an) * L, ey = Math.sin(an) * L, cx = s * 6 + ex * 0.5, cy = Y - 8 + ey * 0.5, rot = Math.atan2(ey, ex);
    for (let k = 0; k <= 8; k++) { const u = k / 8, w = Math.sin(u * Math.PI) * wd * 0.5, x = s * 6 + ex * u, y = Y - 8 + ey * u; p.beam(x - Math.sin(rot) * w, y + Math.cos(rot) * w, x + Math.sin(rot) * w, y - Math.cos(rot) * w, 2.2, fill, 0.6 * a); }
    p.beam(s * 6, Y - 8, s * 6 + ex, Y - 8 + ey, 1.2, G[7], 0.9 * a); p.beam(s * 6 + ex * 0.3, Y - 8 + ey * 0.3, s * 6 + ex * 0.85 - Math.sin(rot) * wd * 0.3, Y - 8 + ey * 0.85 + Math.cos(rot) * wd * 0.3, 0.8, G[6], 0.8 * a); }
  for (let k = 0; k < 6; k++) { const w = 8 - k * 0.9, y = Y + 8 + k * 6; p.ellipse(0, y, w, 3.6, k % 2 ? G[2] : G[3], a); p.beam(-w + 1, y + 2, w - 1, y + 2, 0.8, G[6], 0.8 * a); }   // ท้องเป็นปล้อง
  p.ellipse(0, Y, 7.5, 8, G[3], a); p.ellipse(-1.5, Y - 2, 4, 3.5, G[4], a);                                                                      // อก
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) p.beam(s * 5, Y + 2 + k * 3, s * (16 + k * 3), Y + 10 + k * 7 + Math.sin(ph * 0.5 + k) * 1.5, 1.1, G[2], a);   // ขา
  p.ellipse(0, Y - 13, 6, 5.5, G[3], a); p.ellipse(-1, Y - 14.5, 3, 2.4, G[4], a);                                                               // หัว
  for (const s of [-1, 1]) { p.disc(s * 2.6, Y - 13, 1.5, PUS, a); p.glow(s * 2.6, Y - 13, 5, PUS, 0.5 * a);                                    // ตา
    p.beam(s * 2, Y - 17, s * 8, Y - 28 + Math.sin(ph + s) * 1.5, 0.9, G[5], a); p.dot(s * 8, Y - 28 + Math.sin(ph + s) * 1.5, G[7], a); }      // หนวด
  for (let k = 0; k < 3; k++) p.tri(-4.5 + k * 3.5, Y - 17, -3 + k * 3.5, Y - 23 - (k === 1 ? 3 : 0), -1.5 + k * 3.5, Y - 17, PUS, a);        // มงกุฎหนาม
  p.glow(0, Y, 40, G[5], 0.22 * a);
}
export const pqueen = {
  meta: { name: "Spectral queen", size: [150, 110], origin: [75, 100], duration: 2, loop: true, fps: 20, options: { seed: 421 } },
  create() { let t = 0; return { update(dt) { t += dt; }, draw(p) { queen(p, t, 1); } }; },
};
export const pqrise = {                                      // ร่างผุดขึ้น: วงรังเขียวบนพื้น ร่างโผล่จากล่างขึ้นบน แสงวาบ
  meta: { name: "Queen rise", size: [200, 120], origin: [100, 104], duration: 0.6, loop: false, fps: 30, options: { seed: 423 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = pf(R); let t = 0, sp = false;
    return {
      update(dt) { t += dt; ps.update(dt); if (!sp) { sp = true; for (let k = 0; k < 30; k++) ps.spawn(P.EMBER, R.range(-40, 40), R.range(-4, 2), R.range(-15, 15), -R.range(40, 120), R.range(0.3, 0.6), k % 3 ? G[6] : PUS); } },
      draw(p) {
        const u = ease.outCubic(clamp(t / 0.45, 0, 1)), r = 20 + 60 * u, f = 1 - clamp((t - 0.3) / 0.3, 0, 1);
        p.ellipse(0, 0, r, r * 0.3, INK, 0.5 * f); eRing(p, 0, 0, r, r * 0.3, 1.6, G[6], 0.8 * f);
        if (t < 0.12) p.glow(0, -40, 50, G[7], 0.5 * (1 - t / 0.12));
        simDraw(p, ps, H, "back"); simDraw(p, ps, H, "front");
      },
    };
  },
};
export const pqsting = {                                     // เหล็กไนยักษ์แทงลงจากฟ้า: ปลายแหลมดำทอง พุ่งลงเร็ว แล้วพิษระเบิดที่พื้น
  meta: { name: "Queen sting", size: [80, 160], origin: [40, 150], duration: 0.6, loop: false, fps: 30, options: { seed: 425 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = pf(R), D = 0.12; let t = 0, sp = false;
    return {
      update(dt) { t += dt; ps.update(dt); if (!sp && t >= D) { sp = true; for (let k = 0; k < 26; k++) { const an = R.range(Math.PI, Math.PI * 2), v = R.range(50, 140); ps.spawn(k % 3 ? P.EMBER : P.SPARK, 0, -2, Math.cos(an) * v, Math.sin(an) * v * 0.7, R.range(0.2, 0.5), k % 4 ? G[5] : PUS); } } },
      draw(p) {
        const u = ease.inQuad(clamp(t / D, 0, 1)), tip = -78 + 76 * u, f = 1 - clamp((t - D - 0.15) / 0.25, 0, 1);
        if (f > 0) { p.glowLine(0, tip - 60, 0, tip, 8, G[5], 0.35 * f); p.tri(-10, tip - 60, 0, tip, 10, tip - 60, G[6], f); p.tri(-8, tip - 58, 0, tip - 3, 8, tip - 58, SHELL, f); p.tri(-4, tip - 56, 0, tip - 6, 1, tip - 56, SHEEN, f); p.beam(0, tip - 50, 0, tip - 1, 1, PUS, 0.95 * f);
          for (let k = 0; k < 3; k++) p.ellipse(0, tip - 64 - k * 9, 10 - k, 4, k % 2 ? SHELL : G[3], 0.8 * f); }
        if (t >= D) { const v = clamp((t - D) / 0.3, 0, 1); p.ellipse(0, 0, 10 + 36 * v, (10 + 36 * v) * 0.3, G[5], 0.5 * (1 - v)); eRing(p, 0, 0, 10 + 36 * v, (10 + 36 * v) * 0.3, 1.4, PUS, 0.8 * (1 - v)); if (t < D + 0.05) p.glow(0, -6, 26, PALE, 0.6); }
        simDraw(p, ps, H, "back"); simDraw(p, ps, H, "front");
      },
    };
  },
};
