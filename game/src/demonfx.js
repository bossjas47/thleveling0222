// เผ่าปีศาจ (จักรพรรดิปีศาจสายฟ้าขาว): เอฟเฟกต์ pixelfx โทนม่วงดำ → ฟ้าซีด → ขาว · เลือดผลึกแดง
// หน่วยเป็นพิกเซลของตัวละคร (ช่อง = 16) · fx.js ใช้ k 1.82 ที่ size 1
//   dmdash = สายฟ้าพุ่ง (หันตามทิศ, o.len) · dmflame = ไฟขาวบนทาง (o.dl หน่วง) · dmzap = ประกายช็อตบนเป้า
//   dmbolt = สายฟ้ากระโดด (หันตามทิศ, o.len) · dmbreath = ลมหายใจสายฟ้าเป็นกรวย (หันตามทิศ)
//   dmgate = ประตูนรกเปิดจากพื้น คลื่นกระแทก · dmsoul = ดวงวิญญาณแดงพุ่งเข้าหาเรา (หันตามทิศ, o.len, o.dl)
//   dmbloodin = ผลึกเลือดผุดรอบตัว · dmblood = (ลูป) ผลึกเลือดหมุนรอบตัว · dmwf = (ลูป) ไฟขาวบนตัวศัตรู
//   dmemp = (ลูป) ร่างวิญญาณจักรพรรดิปีศาจเหนือตัว · dmrise = ร่างผุด · dmstrike = ฟ้าผ่าลงเป้า · dmslam = ทุบสายฟ้ายักษ์
//   dmsol = (ลูป) ไฟฟ้าแลบรอบทหารปีศาจ
import { Particles, P, Rng, fit, clamp, ease } from "../vendor/pixelfx/core/index.js";
import { simDraw } from "../vendor/pixelfx/fx/fire/_lib.js";

const G = fit(["#05040c", "#120c26", "#241a4a", "#3a3478", "#5a62b0", "#8aa2e0", "#bcd4ff", "#e6f0ff", "#ffffff"], 9);
const B = fit(["#12040a", "#3a0a16", "#6e1024", "#a8183a", "#e0345a", "#ff7a90", "#ffd0d8"], 7);   // เลือดผลึก
const H = [...G].reverse(), SPK = [H[0], H[1], H[2], H[4]], INK = G[1], PALE = G[7], WH = G[8];
const seedOf = s => s + Math.floor(Math.random() * 1e6);
const pf = R => new Particles({ rng: R, sparks: SPK, haze: G[4] });
export const DMPAL = ["#120c26", "#3a3478", "#5a62b0", "#8aa2e0", "#bcd4ff", "#ffffff", "#a8183a", "#ff7a90"];

function eRing(p, x, y, rx, ry, w, c, a) {                  // วงรีบนพื้น
  const n = Math.max(16, Math.round(rx * 0.8)); let px = x + rx, py = y;
  for (let k = 1; k <= n; k++) { const an = k / n * 6.283, qx = x + Math.cos(an) * rx, qy = y + Math.sin(an) * ry; p.beam(px, py, qx, qy, w, c, a); px = qx; py = qy; }
}
function bolt(p, x1, y1, x2, y2, R, j, w, a, fork) {      // สายฟ้าหยัก: แกนขาว ขอบฟ้า เรืองม่วง · fork = แตกกิ่ง
  const L = Math.hypot(x2 - x1, y2 - y1) || 1, n = Math.max(2, Math.round(L / 7)), nx = -(y2 - y1) / L, ny = (x2 - x1) / L, pts = [[x1, y1]];
  for (let k = 1; k < n; k++) { const u = k / n, o = R.range(-j, j) * Math.sin(u * Math.PI); pts.push([x1 + (x2 - x1) * u + nx * o, y1 + (y2 - y1) * u + ny * o]); }
  pts.push([x2, y2]);
  for (let k = 1; k < pts.length; k++) { const [ax, ay] = pts[k - 1], [bx, by] = pts[k]; p.glowLine(ax, ay, bx, by, w * 6, B[3], 0.1 * a); p.glowLine(ax, ay, bx, by, w * 3, G[4], 0.35 * a); p.beam(ax, ay, bx, by, w * 1.8, G[5], 0.8 * a); p.beam(ax, ay, bx, by, w * 0.8, WH, a); }
  if (fork) for (let k = 1; k < pts.length - 1; k++) if (R.chance(fork)) { const [ax, ay] = pts[k], an = Math.atan2(y2 - y1, x2 - x1) + R.range(-1, 1), l = R.range(5, 14); p.beam(ax, ay, ax + Math.cos(an) * l, ay + Math.sin(an) * l, w * 0.7, G[6], 0.8 * a); }
}
function sigil(p, r, rot, a) {                              // ตรานรก: วงแดงสองชั้น หนามรอบวง เส้นตัดดาวเจ็ดแฉก (แบนตามพื้น)
  p.ellipse(0, 0, r, r * 0.3, B[1], 0.35 * a); eRing(p, 0, 0, r, r * 0.3, 1.6, B[4], 0.9 * a); eRing(p, 0, 0, r * 0.82, r * 0.246, 0.9, B[5], 0.7 * a);
  const pt = k => { const an = rot + k / 7 * 6.283; return [Math.cos(an) * r * 0.8, Math.sin(an) * r * 0.24]; };
  for (let k = 0; k < 7; k++) { const [ax, ay] = pt(k), [bx, by] = pt(k + 3); p.beam(ax, ay, bx, by, 0.8, B[4], 0.75 * a); }
  for (let k = 0; k < 14; k++) { const an = rot * -1.5 + k / 14 * 6.283, c = Math.cos(an), d = Math.sin(an); p.tri(c * r * 1.02 - d * 2, d * r * 0.306, c * r * 1.02 + d * 2, d * r * 0.306, c * r * 1.14, d * r * 0.342, B[4], 0.8 * a); }
  p.glow(0, 0, r * 0.7, B[3], 0.25 * a);
}
function cracks(p, R, n, r, a) {                             // รอยแยกพื้นเรืองแดง
  for (let k = 0; k < n; k++) { let an = k / n * 6.283 + R.range(-0.3, 0.3), x = 0, y = 0; const l = r * R.range(0.6, 1);
    for (let q = 0; q < 3; q++) { const nx = x + Math.cos(an) * l / 3, ny = y + Math.sin(an) * l / 3 * 0.3; p.beam(x, y, nx, ny, 1.6 - q * 0.4, INK, 0.85 * a); p.beam(x, y, nx, ny, 0.6, B[4], 0.8 * a); x = nx; y = ny; an += R.range(-0.5, 0.5); } }
}
function flame(p, x, y, h, ph, a) {                         // เปลวไฟขาว: ฐานม่วง ตัวฟ้า แกนขาว ปลายแกว่ง
  const s = Math.sin(ph) * 1.4, s2 = Math.sin(ph * 1.7 + 1) * 1;
  p.tri(x - 3.2, y, x + s, y - h, x + 3.2, y, G[4], 0.8 * a); p.tri(x - 2.2, y, x + s * 0.8 + s2, y - h * 0.75, x + 2.2, y, G[6], 0.9 * a); p.tri(x - 1.1, y, x + s2 * 0.5, y - h * 0.45, x + 1.1, y, WH, a);
}

export const dmdash = {                                      // สายฟ้าพุ่ง: เส้นหยักวาบสองชั้น หัวสว่าง แล้วหดหายจากต้นทาง
  meta: { name: "Thunder dash", size: [190, 60], origin: [10, 30], duration: 0.6, loop: false, fps: 30, options: { seed: 501, len: 112 } },
  create(o) {
    const L = clamp(o.len || 112, 8, 150), S = seedOf(o.seed), R = new Rng(S), ps = pf(R); let t = 0, sp = false;
    return {
      update(dt) { t += dt; ps.update(dt); if (!sp) { sp = true; for (let k = 0; k < 18; k++) ps.spawn(k % 2 ? P.SPARK : P.EMBER, R.range(0, L), R.range(-3, 3), R.range(-40, 40), R.range(-50, 20), R.range(0.15, 0.35), k % 3 ? G[6] : WH); } },
      draw(p) {
        const head = L * ease.outExpo(clamp(t / 0.08, 0, 1)), tail = L * ease.inQuad(clamp((t - 0.08) / 0.24, 0, 1)), Rf = new Rng(S + Math.floor(t * 30));
        if (t < 0.6) { const sf = 1 - clamp((t - 0.25) / 0.35, 0, 1); p.beam(0, 3, head, 3, 2.4, INK, 0.7 * sf); p.beam(0, 3, head, 3, 0.8, B[4], 0.8 * sf); p.glowLine(0, 3, head, 3, 8, B[3], 0.25 * sf); }   // รอยไหม้แดงบนพื้นตามทาง
        if (head - tail > 2) { p.glowLine(tail, 0, head, 0, 16, G[4], 0.35); bolt(p, tail, 0, head, 0, Rf, 5, 3.2, 1, 0.45); bolt(p, tail, 0, head, 0, Rf, 9, 1.2, 0.8, 0.3); bolt(p, tail, 0, head, 0, Rf, 12, 0.7, 0.6, 0); }
        if (t > 0.06 && t < 0.4) { const v = ease.outCubic((t - 0.06) / 0.34); eRing(p, L, 2, 6 + 22 * v, (6 + 22 * v) * 0.35, 2 * (1 - v) + 0.5, WH, 0.9 * (1 - v)); eRing(p, L, 2, 4 + 16 * v, (4 + 16 * v) * 0.35, 1, B[4], 0.7 * (1 - v)); }
        if (t < 0.14) p.glow(head, 0, 22, PALE, 0.8 * (1 - t / 0.14));
        if (t < 0.05) p.glow(0, 0, 10, G[6], 0.6);
        simDraw(p, ps, H, "front");
      },
    };
  },
};
export const dmflame = {                                     // ไฟขาวบนทาง 2 วิ: เปลวสามลิ้นติดพื้น ค่อยหรี่แล้วดับ
  meta: { name: "White flame", size: [30, 36], origin: [15, 32], duration: 2.1, loop: false, fps: 20, options: { seed: 503 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = pf(R), DL = o.dl || 0, F = [0, 1, 2].map(k => ({ x: (k - 1) * 4.5 + R.range(-1, 1), h: R.range(7, 12) * (k === 1 ? 1.3 : 1), ph: R.range(0, 6), sp: R.range(9, 14) })); let t = -DL;
    return {
      update(dt) { t += dt; ps.update(dt); if (t > 0 && t < 1.8 && R.chance(0.25)) ps.spawn(P.EMBER, R.range(-6, 6), -R.range(2, 8), R.range(-6, 6), -R.range(15, 35), R.range(0.3, 0.6), R.chance(0.5) ? G[6] : WH); },
      draw(p) {
        if (t < 0) return; const u = clamp(t / 0.12, 0, 1), f = 1 - clamp((t - 1.6) / 0.45, 0, 1);
        p.ellipse(0, 0, 8, 2.2, G[3], 0.45 * f);
        for (const q of F) flame(p, q.x, 0, q.h * u * (0.75 + 0.25 * f), t * q.sp + q.ph, f);
        p.glow(0, -5, 10, G[5], 0.3 * f); simDraw(p, ps, H, "front");
      },
    };
  },
};
export const dmzap = {                                       // ประกายช็อตบนเป้า: กิ่งสายฟ้าสั้นแตกรอบจุด วาบขาว
  meta: { name: "Zap", size: [48, 48], origin: [24, 24], duration: 0.3, loop: false, fps: 30, options: { seed: 505 } },
  create(o) {
    const S = seedOf(o.seed), R = new Rng(S), ps = pf(R); let t = 0, sp = false;
    return {
      update(dt) { t += dt; ps.update(dt); if (!sp) { sp = true; for (let k = 0; k < 10; k++) { const an = R.range(0, 6.28), v = R.range(30, 90); ps.spawn(P.SPARK, 0, 0, Math.cos(an) * v, Math.sin(an) * v, R.range(0.1, 0.25), k % 2 ? WH : G[6]); } } },
      draw(p) {
        const f = 1 - clamp(t / 0.22, 0, 1), Rf = new Rng(S + Math.floor(t * 30));
        if (f > 0) for (let k = 0; k < 4; k++) { const an = Rf.range(0, 6.28), l = Rf.range(8, 16); bolt(p, 0, 0, Math.cos(an) * l, Math.sin(an) * l, Rf, 2.5, 0.8, f, 0); }
        if (t < 0.06) p.glow(0, 0, 12, WH, 0.8); simDraw(p, ps, H, "front");
      },
    };
  },
};
export const dmbolt = {                                      // สายฟ้ากระโดด: วาบทันที กะพริบ 2 ครั้ง แล้วจาง
  meta: { name: "Chain bolt", size: [180, 40], origin: [4, 20], duration: 0.25, loop: false, fps: 30, options: { seed: 507, len: 80 } },
  create(o) {
    const L = clamp(o.len || 80, 8, 170), S = seedOf(o.seed); let t = 0;
    return {
      update(dt) { t += dt; },
      draw(p) {
        const f = 1 - clamp((t - 0.08) / 0.17, 0, 1), fl = Math.floor(t * 30) % 3 === 1 ? 0.55 : 1, Rf = new Rng(S + Math.floor(t * 20));
        if (f > 0) bolt(p, 0, 0, L, 0, Rf, 6, 1.1, f * fl, 0.35);
        if (t < 0.07) { p.glow(L, 0, 10, PALE, 0.7); p.glow(0, 0, 6, G[6], 0.5); }
      },
    };
  },
};
export const dmbreath = {                                    // ลมหายใจอสนี: สายฟ้า 7 เส้นแผ่เป็นพัด ยาวออกไปเร็ว ม่านไฟฟ้าจาง ๆ ในกรวย
  meta: { name: "Thunder breath", size: [140, 100], origin: [4, 50], duration: 0.55, loop: false, fps: 30, options: { seed: 509 } },
  create(o) {
    const S = seedOf(o.seed), R = new Rng(S), ps = pf(R), L = 112, A = 0.5; let t = 0, sp = false;
    return {
      update(dt) { t += dt; ps.update(dt); if (!sp) { sp = true; for (let k = 0; k < 30; k++) { const an = R.range(-A, A), v = R.range(80, 200); ps.spawn(k % 2 ? P.SPARK : P.EMBER, 4, 0, Math.cos(an) * v, Math.sin(an) * v, R.range(0.2, 0.45), k % 3 ? G[6] : WH); } } },
      draw(p) {
        const g = ease.outQuart(clamp(t / 0.14, 0, 1)), f = 1 - clamp((t - 0.25) / 0.3, 0, 1), Rf = new Rng(S + Math.floor(t * 24));
        if (f <= 0) { simDraw(p, ps, H, "front"); return; }
        for (let k = 0; k < 7; k++) { const an = (k / 6 - 0.5) * 2 * A, l = L * g * (0.8 + 0.2 * Math.cos(k * 1.7)); p.glowLine(0, 0, Math.cos(an) * l, Math.sin(an) * l, 10, G[3], 0.12 * f); }
        for (let k = 0; k < 7; k++) { const an = (k / 6 - 0.5) * 2 * A + Rf.range(-0.06, 0.06), l = L * g * Rf.range(0.75, 1); bolt(p, 0, 0, Math.cos(an) * l, Math.sin(an) * l, Rf, 5, k % 2 ? 0.8 : 1.1, f * (k % 2 ? 0.75 : 1), 0.25); }
        p.glow(2, 0, 14, WH, 0.6 * f); simDraw(p, ps, H, "front");
      },
    };
  },
};
export const dmgate = {                                      // ประตูนรก: วงดำแดงเปิดบนพื้น ซุ้มเขาสองข้างผุดขึ้น ปากประตูเรืองขาว คลื่นกระแทก 4 ช่อง
  meta: { name: "Hell gate", size: [230, 180], origin: [115, 146], duration: 1.3, loop: false, fps: 30, options: { seed: 511 } },
  create(o) {
    const S = seedOf(o.seed), R = new Rng(S), ps = pf(R); let t = 0, sp = false;
    return {
      update(dt) { t += dt; ps.update(dt);
        if (!sp && t > 0.18) { sp = true; for (let k = 0; k < 36; k++) { const an = R.range(0, 6.28), v = R.range(40, 130); ps.spawn(k % 3 ? P.EMBER : P.SPARK, Math.cos(an) * 10, Math.sin(an) * 3, Math.cos(an) * v, Math.sin(an) * v * 0.35 - R.range(10, 60), R.range(0.3, 0.6), k % 4 ? G[6] : B[4]); } }
        if (t < 0.8 && R.chance(0.5)) ps.spawn(P.EMBER, R.range(-14, 14), -R.range(5, 30), R.range(-5, 5), -R.range(20, 50), R.range(0.3, 0.5), R.chance(0.5) ? WH : G[6]); },
      draw(p) {
        const op = ease.outBack(clamp(t / 0.2, 0, 1)), cl = clamp((t - 0.9) / 0.35, 0, 1), sz = 1.35 * op * (1 - ease.inQuad(cl)), Rf = new Rng(S + Math.floor(t * 20));
        if (sz > 0) { sigil(p, 40 * sz, t * 1.5, Math.min(1, sz)); cracks(p, new Rng(S), 9, 48 * sz, Math.min(1, sz)); }
        if (sz > 0) {
          p.ellipse(0, 0, 30 * sz, 9 * sz, B[1], 0.85); p.ellipse(0, 0, 22 * sz, 6 * sz, INK, 0.95); eRing(p, 0, 0, 30 * sz, 9 * sz, 1.4, B[4], 0.9); eRing(p, 0, 0, 24 * sz, 7 * sz, 0.8, G[6], 0.6);
          const hh = 48 * sz;                                                                         // ซุ้มประตู: เสาเขาโค้งเข้าหากัน แกนขาวกลาง
          for (const s of [-1, 1]) { p.tri(s * 20 * sz, 0, s * 13 * sz, 0, s * 9 * sz, -hh, B[2], 0.95); p.tri(s * 17 * sz, 0, s * 14 * sz, 0, s * 10 * sz, -hh * 0.92, B[3], 0.9); p.tri(s * 9 * sz, -hh, s * 4 * sz, -hh - 10 * sz, s * 6 * sz, -hh + 6, B[2], 0.95); }
          p.ellipse(0, -hh * 0.45, 9 * sz, hh * 0.45, INK, 0.9); p.ellipse(0, -hh * 0.45, 6 * sz, hh * 0.4, G[3], 0.7); p.ellipse(0, -hh * 0.45, 2.5 * sz, hh * 0.32, PALE, 0.9 * (0.7 + 0.3 * Math.sin(t * 40)));
          p.glow(0, -hh * 0.45, 26 * sz, G[5], 0.4); p.glow(0, -hh * 0.3, 34 * sz, B[3], 0.3);
          for (let k = 0; k < 5; k++) { const x = (k - 2) * 5 * sz, ph = t * 18 + k * 1.7; p.tri(x - 3 * sz, 0, x + Math.sin(ph) * 2, -(14 + 8 * Math.sin(ph * 0.7 + k)) * sz, x + 3 * sz, 0, B[k % 2 ? 3 : 4], 0.85); }   // ไฟนรกเลียออกจากปากประตู
          if (t > 0.3) for (const s of [-1, 1]) { p.beam(s * 1.2 * sz - s * 2.2 * sz, -hh * 0.62, s * 1.2 * sz + s * 1.2 * sz, -hh * 0.6, 1.4 * sz, B[5], 0.95 * Math.min(1, (t - 0.3) * 6)); p.glow(s * 1.2 * sz, -hh * 0.61, 6 * sz, B[4], 0.6); }   // ตาแดงในความมืดของประตู
          if (t > 0.15 && t < 0.7) for (let k = 0; k < 2; k++) { const x = Rf.range(-6, 6) * sz; bolt(p, x, -hh * 0.9, Rf.range(-26, 26) * sz, Rf.range(-4, 4), Rf, 4, 0.7, 0.8, 0); }
        }
        if (t > 0.16) { const v = ease.outCubic(clamp((t - 0.16) / 0.4, 0, 1)), r = 12 + 60 * v; eRing(p, 0, 0, r, r * 0.3, 2.2 * (1 - v) + 0.6, PALE, 0.9 * (1 - v)); eRing(p, 0, 0, r * 0.85, r * 0.26, 1.2, B[4], 0.6 * (1 - v)); }
        if (t > 0.16 && t < 0.24) p.glow(0, -20, 40, WH, 0.5 * (1 - (t - 0.16) / 0.08));
        simDraw(p, ps, H, "back"); simDraw(p, ps, H, "front");
      },
    };
  },
};
export const dmsoul = {                                      // ดวงวิญญาณแดงพุ่งเข้าหาเรา: หัวลูกไฟเลือด หางเรียว เร่งเข้า
  meta: { name: "Soul drain", size: [200, 30], origin: [6, 15], duration: 0.55, loop: false, fps: 30, options: { seed: 513, len: 80 } },
  create(o) {
    const L = clamp(o.len || 80, 8, 190), DL = o.dl || 0, R = new Rng(seedOf(o.seed)), w = R.range(-6, 6); let t = -DL;
    return {
      update(dt) { t += dt; },
      draw(p) {
        if (t < 0) return; if (t < 0.12) { const f = 1 - t / 0.12; p.disc(0, 0, 4 * f + 1, B[3], 0.7 * f); p.glow(0, 0, 8, B[4], 0.5 * f); }
        const u = ease.inCubic(clamp(t / 0.4, 0, 1)); if (u >= 1) { if (t < 0.5) p.glow(L, 0, 8, B[5], 0.6 * (1 - (t - 0.4) / 0.1)); return; }
        const x = L * u, y = w * Math.sin(u * Math.PI);
        for (let k = 1; k <= 5; k++) { const q = Math.max(0, u - k * 0.05), qx = L * q, qy = w * Math.sin(q * Math.PI); p.disc(qx, qy, 3.8 - k * 0.55, k < 3 ? B[4] : B[3], 0.8 - k * 0.12); }
        p.disc(x, y, 4.5, B[3], 1); p.disc(x, y, 3.2, B[4], 1); p.disc(x - 0.8, y - 0.8, 1.8, B[6], 1); p.glow(x, y, 12, B[4], 0.5);
      },
    };
  },
};
function crystal(p, x, y, h, w, a) {                        // ผลึกเลือดแหลม: ด้านมืด ด้านสว่าง ขอบขาว
  p.tri(x - w, y, x, y - h, x + w, y, B[2], a); p.tri(x - w * 0.2, y, x, y - h, x + w, y, B[3], a); p.beam(x, y - h, x + w * 0.5, y - h * 0.5, 0.6, B[6], 0.8 * a);
}
export const dmbloodin = {                                   // ผลึกเลือดผุดเป็นวงรอบตัว แล้วแตกเป็นละอองไหลเข้าตัว
  meta: { name: "Blood crystal", size: [120, 90], origin: [60, 70], duration: 0.75, loop: false, fps: 30, options: { seed: 515 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = new Particles({ rng: R, sparks: [B[6], B[5], B[4], B[3]], haze: B[2] }), C = []; let t = 0, sp = false;
    for (let k = 0; k < 9; k++) { const an = k / 9 * 6.283 + R.range(-0.2, 0.2); C.push({ x: Math.cos(an) * 24, y: Math.sin(an) * 8, h: R.range(14, 26), w: R.range(3, 5), d: R.range(0, 0.12) }); }
    return {
      update(dt) { t += dt; ps.update(dt); if (!sp && t > 0.4) { sp = true; for (const c of C) for (let k = 0; k < 3; k++) ps.spawn(P.EMBER, c.x, c.y - c.h * 0.5, -c.x * R.range(2, 4), -c.y * R.range(2, 4) - R.range(10, 40), R.range(0.25, 0.4), B[k % 2 ? 5 : 4]); } },
      draw(p) {
        const f = 1 - clamp((t - 0.42) / 0.1, 0, 1);
        p.ellipse(0, 0, 28, 9, B[1], 0.5 * (1 - clamp((t - 0.5) / 0.25, 0, 1))); eRing(p, 0, 0, 28, 9, 1, B[4], 0.6 * f);
        C.sort((a, b) => a.y - b.y); for (const c of C) { const u = ease.outBack(clamp((t - c.d) / 0.2, 0, 1)); if (u > 0 && f > 0) crystal(p, c.x, c.y, c.h * u, c.w, f); }
        if (t > 0.4 && t < 0.5) p.glow(0, -14, 30, B[5], 0.6 * (1 - (t - 0.4) / 0.1));
        simDraw(p, ps, H, "front");
      },
    };
  },
};
export const dmblood = {                                     // (ลูป) ผลึกเลือด 4 ชิ้นหมุนรอบตัว ไอแดงลอยขึ้น
  meta: { name: "Blood aura", size: [80, 70], origin: [40, 56], duration: 2, loop: true, fps: 20, options: { seed: 517 } },
  create() { let t = 0; return { update(dt) { t += dt; }, draw(p) {
    const ph = t / 2 * 6.283; p.ellipse(0, 0, 16, 5, B[2], 0.35); eRing(p, 0, 0, 16, 5, 0.8, B[4], 0.5);
    for (let k = 0; k < 4; k++) { const an = ph + k * 1.5708, x = Math.cos(an) * 15, y = -14 + Math.sin(an) * 5, s = 0.75 + 0.25 * Math.sin(an); crystal(p, x, y + 4, 9 * s, 2.4 * s, Math.sin(an) > -0.2 ? 0.95 : 0.55); p.glow(x, y, 5, B[4], 0.25); }
    for (let k = 0; k < 5; k++) { const u = ((t / 2) * 2 + k / 5) % 1; p.dot(Math.sin(k * 2.3) * 12, -u * 36, B[k % 2 ? 5 : 4], 1 - u); }
  } }; },
};
export const dmwf = {                                        // (ลูป) ไฟขาวบนตัวศัตรู: 2 เปลวเล็ก
  meta: { name: "White burn", size: [24, 26], origin: [12, 22], duration: 1, loop: true, fps: 20, options: { seed: 519 } },
  create() { let t = 0; return { update(dt) { t += dt; }, draw(p) { const ph = t * 6.283; flame(p, -4, 0, 11 + Math.sin(ph * 2) * 2, ph * 2, 0.9); flame(p, 4, 1, 8 + Math.sin(ph * 3 + 1) * 1.5, ph * 3 + 2, 0.85); flame(p, 0, 2, 6, ph * 4 + 1, 0.7); p.glow(0, -5, 9, G[5], 0.3); } }; },
};
export const dmsol = {                                       // (ลูป) ไฟฟ้าแลบรอบทหารปีศาจ
  meta: { name: "Demon crackle", size: [40, 50], origin: [20, 44], duration: 1, loop: true, fps: 20, options: { seed: 521 } },
  create() { let t = 0; return { update(dt) { t += dt; }, draw(p) {
    const fr = Math.floor(t * 20), R = new Rng(521 + fr % 20); p.ellipse(0, 0, 10, 3, G[3], 0.5); eRing(p, 0, 0, 10, 3, 0.7, G[5], 0.5);
    for (let k = 0; k < 2; k++) if ((fr + k * 2) % 4 < 2) { const an = R.range(-3.1, 0), r = R.range(8, 14), x = Math.cos(an) * r, y = -16 + Math.sin(an) * r; bolt(p, x * 0.3, -16 + (y + 16) * 0.3, x, y, R, 3, 0.8, 1, 0); p.glow(x, y, 4, G[6], 0.5); }
  } }; },
};
function emperor(p, t, a) {                                 // ร่างวิญญาณจักรพรรดิปีศาจ: ไหล่กว้างเกราะหนาม เขาโค้งใหญ่ ตาขาว ขอบสายฟ้า ล่างเป็นควันวิญญาณ
  const ph = t / 2 * 6.283, Y = Math.sin(ph) * 2 - 74, R = new Rng(523 + Math.floor(t * 12) % 24);
  p.glow(0, Y + 10, 70, B[3], 0.22 * a); p.glow(0, Y + 10, 64, G[4], 0.3 * a);
  for (let k = 0; k < 9; k++) { const x = (k - 4) * 9, ph2 = t * 7 + k * 1.3, hh = 26 + 10 * Math.sin(ph2) + (4 - Math.abs(k - 4)) * 6; p.tri(x - 9, Y + 40, x + Math.sin(ph2 * 1.3) * 5, Y + 40 - hh - 34, x + 9, Y + 40, B[k % 2 ? 2 : 3], 0.75 * a); p.tri(x - 4, Y + 40, x + Math.sin(ph2 * 1.3) * 4, Y + 40 - hh * 0.7 - 20, x + 4, Y + 40, B[4], 0.6 * a); }   // ไฟนรกลุกด้านหลัง
  p.tri(-29, Y + 2, 29, Y + 2, 0, Y + 50, G[5], 0.9 * a); p.ellipse(0, Y + 18, 23, 23, G[5], 0.9 * a); p.ellipse(0, Y - 14, 12.5, 13.5, G[5], 0.9 * a);   // ขอบแสงรอบร่าง (rim light)
  for (const s of [-1, 1]) { p.ellipse(s * 26, Y + 2, 16.5, 12.5, G[5], 0.9 * a); p.beam(s * 26, Y + 6, s * 38, Y + 24, 11, G[5], 0.9 * a); p.beam(s * 38, Y + 24, s * 44, Y + 36, 9, G[5], 0.9 * a); }
  for (let k = 0; k < 6; k++) { const u = k / 5, w = 22 - 14 * u, sw = Math.sin(ph * 2 + k) * 3 * u; p.ellipse(sw, Y + 36 + k * 9, w, 7, k < 3 ? G[2] : G[1], (1 - u * 0.75) * a); }   // ควันวิญญาณช่วงล่าง
  p.tri(-26, Y + 4, 26, Y + 4, 0, Y + 46, G[1], a); p.ellipse(0, Y + 18, 20, 20, G[1], a);                                                       // ลำตัว
  for (const s of [-1, 1]) {
    const hx = s * 44, hy = Y + 40 + Math.sin(ph + s) * 2;
    p.beam(s * 26, Y + 6, s * 38, Y + 24, 8, G[1], a); p.beam(s * 38, Y + 24, hx, hy - 4, 6, G[1], a); p.beam(s * 27, Y + 7, s * 37, Y + 23, 1, G[5], 0.8 * a);   // แขน ขอบแสง
    for (let k = 0; k < 4; k++) p.beam(hx, hy - 4, hx + s * (k - 1) * 2.5, hy + 6 - Math.abs(k - 1.5), 1.4, G[7], a); p.glow(hx, hy, 10, G[6], 0.45 * a);   // กรงเล็บไฟฟ้า
    p.ellipse(s * 26, Y + 2, 14, 10, G[2], a); p.ellipse(s * 25, Y - 1, 9, 5, G[3], a);                                                       // บ่าเกราะ
    for (let k = 0; k < 3; k++) p.tri(s * (17 + k * 6), Y - 4, s * (21 + k * 6), Y - 4, s * (20 + k * 7), Y - 14 - k * 2, G[1], a);            // หนามบ่า
  }
  p.ellipse(0, Y + 6, 16, 12, G[2], a); p.beam(-10, Y + 2, 10, Y + 2, 1, G[4], 0.8 * a); p.beam(0, Y - 2, 0, Y + 16, 1, G[4], 0.7 * a);       // อกเกราะ
  p.ellipse(0, Y - 14, 10, 11, G[1], a); p.ellipse(-2, Y - 17, 5, 4, G[2], a);                                                                 // หัว
  for (const s of [-1, 1]) {                                                                                                                   // เขาใหญ่: ออกข้างแล้วโค้งขึ้น ปลายขาว
    p.beam(s * 7, Y - 20, s * 18, Y - 26, 9, G[5], a); p.beam(s * 18, Y - 26, s * 25, Y - 38, 8, G[5], a); p.beam(s * 25, Y - 38, s * 26, Y - 50, 6, G[5], a); p.beam(s * 26, Y - 50, s * 24, Y - 59, 4, G[5], a);   // ขอบแสงเขา
    p.beam(s * 7, Y - 20, s * 18, Y - 26, 7, G[0], a); p.beam(s * 18, Y - 26, s * 25, Y - 38, 6, G[0], a); p.beam(s * 25, Y - 38, s * 26, Y - 50, 4, G[0], a); p.beam(s * 26, Y - 50, s * 24, Y - 58, 2, G[0], a);
    p.beam(s * 8, Y - 22, s * 18, Y - 28, 1, G[4], 0.9 * a); p.beam(s * 18, Y - 28, s * 24, Y - 40, 1, G[4], 0.9 * a); p.dot(s * 24, Y - 58, WH, a);
    p.beam(s * 2, Y - 15, s * 7, Y - 17, 2.4, WH, a); p.glow(s * 5, Y - 16, 10, B[4], 0.8 * a); p.glow(s * 5, Y - 16, 5, PALE, 0.8 * a); }                                              // ตาขาว
  for (let k = -2; k <= 2; k++) p.tri(k * 3 - 1.2, Y - 7, k * 3 + 1.2, Y - 7, k * 3, Y - 4, G[6], 0.8 * a);
  { const pu = 0.7 + 0.3 * Math.sin(ph * 4); p.disc(0, Y + 8, 4.5, B[3], a); p.disc(0, Y + 8, 2.8, B[5], a); p.dot(0, Y + 8, WH, a); p.glow(0, Y + 8, 18 * pu, B[4], 0.6 * a); }   // แกนหัวใจนรกกลางอก
  for (let k = 0; k < 3; k++) { const Rc = new Rng(611 + Math.floor(t * 10) + k * 7); bolt(p, -24, Y - 58, 24, Y - 58, Rc, 7, 0.8, 0.9 * a, 0.2); }   // มงกุฎสายฟ้าระหว่างปลายเขา
  p.glow(0, Y - 62, 20, PALE, 0.35 * a);                                    // เขี้ยว
  for (let k = 0; k < 4; k++) { const x0 = R.range(-40, 40), y0 = Y + R.range(-20, 40), an = R.range(0, 6.28), l = R.range(10, 20); bolt(p, x0, y0, x0 + Math.cos(an) * l, y0 + Math.sin(an) * l, R, 3, 0.7, 0.9 * a, 0.3); }   // ไฟฟ้าแลบตามตัว
}
export const dmemp = {
  meta: { name: "Demon emperor", size: [190, 160], origin: [95, 146], duration: 2, loop: true, fps: 20, options: { seed: 525 } },
  create() { let t = 0; return { update(dt) { t += dt; }, draw(p) { emperor(p, t, 1); } }; },
};
export const dmrise = {                                      // ร่างผุด: เสาสายฟ้าลงตัวเรา วงไฟฟ้าแผ่บนพื้น
  meta: { name: "Emperor rise", size: [200, 190], origin: [100, 170], duration: 0.85, loop: false, fps: 30, options: { seed: 527 } },
  create(o) {
    const S = seedOf(o.seed), R = new Rng(S), ps = pf(R); let t = 0, sp = false;
    return {
      update(dt) { t += dt; ps.update(dt); if (!sp) { sp = true; for (let k = 0; k < 36; k++) { const an = R.range(0, 6.28), v = R.range(40, 140); ps.spawn(k % 2 ? P.SPARK : P.EMBER, 0, 0, Math.cos(an) * v, Math.sin(an) * v * 0.35 - R.range(10, 50), R.range(0.3, 0.6), k % 3 ? G[6] : WH); } } },
      draw(p) {
        const Rf = new Rng(S + Math.floor(t * 24)), f = 1 - clamp((t - 0.15) / 0.25, 0, 1), v = ease.outCubic(clamp(t / 0.5, 0, 1)), r = 14 + 76 * v;
        sigil(p, 26 + 40 * v, t * 2, 1 - clamp((t - 0.5) / 0.3, 0, 1)); cracks(p, new Rng(S), 10, 70 * v, 1 - clamp((t - 0.5) / 0.3, 0, 1));
        if (f > 0) { p.glowLine(0, -165, 0, 0, 34, B[3], 0.3 * f); p.glowLine(0, -165, 0, 0, 20, G[4], 0.35 * f); for (let k = 0; k < 4; k++) bolt(p, Rf.range(-8, 8), -165, 0, 0, Rf, 10, k ? 1 : 2.6, f, 0.35); }
        eRing(p, 0, 0, r, r * 0.3, 2 * (1 - v) + 0.6, PALE, 0.9 * (1 - v)); eRing(p, 0, 0, r * 0.7, r * 0.21, 1, G[5], 0.6 * (1 - v));
        if (t < 0.1) p.glow(0, -30, 60, WH, 0.6 * (1 - t / 0.1)); simDraw(p, ps, H, "back"); simDraw(p, ps, H, "front");
      },
    };
  },
};
export const dmstrike = {                                    // ฟ้าผ่าลงเป้า: สายหยักจากฟ้า วาบขาว วงไฟฟ้าบนพื้น
  meta: { name: "Thunder strike", size: [70, 180], origin: [35, 168], duration: 0.45, loop: false, fps: 30, options: { seed: 529 } },
  create(o) {
    const S = seedOf(o.seed), R = new Rng(S), ps = pf(R), x0 = R.range(-10, 10); let t = 0, sp = false;
    return {
      update(dt) { t += dt; ps.update(dt); if (!sp && t > 0.04) { sp = true; for (let k = 0; k < 12; k++) { const an = R.range(Math.PI, Math.PI * 2), v = R.range(30, 90); ps.spawn(P.SPARK, 0, 0, Math.cos(an) * v, Math.sin(an) * v * 0.6, R.range(0.15, 0.3), k % 2 ? WH : G[6]); } } },
      draw(p) {
        const Rf = new Rng(S + Math.floor(t * 30)), g = ease.outExpo(clamp(t / 0.05, 0, 1)), f = 1 - clamp((t - 0.1) / 0.2, 0, 1), v = clamp((t - 0.04) / 0.3, 0, 1);
        if (f > 0) { p.glowLine(x0 * 0.5, -160, 0, 0, 14, B[3], 0.25 * f); bolt(p, x0, -160, x0 * (1 - g), -160 + 160 * g, Rf, 8, 2, f * (Math.floor(t * 30) % 3 === 2 ? 0.5 : 1), 0.4); }
        if (t > 0.04) { const q = 1 - v; p.ellipse(0, 0, 14, 4.2, INK, 0.6 * q); eRing(p, 0, 0, 11 + 6 * v, (11 + 6 * v) * 0.3, 1.2, B[4], 0.8 * q); }
        if (t > 0.04) { eRing(p, 0, 0, 6 + 16 * v, (6 + 16 * v) * 0.3, 1.2, PALE, 0.8 * (1 - v)); if (t < 0.1) p.glow(0, -4, 16, WH, 0.8); }
        simDraw(p, ps, H, "front");
      },
    };
  },
};
export const dmslam = {                                      // ทุบสายฟ้ายักษ์: กำปั้นสายฟ้าทิ้งลงจากฟ้า เสาแสงหนา คลื่นกระแทกใหญ่ เศษหินกระเด็น
  meta: { name: "Thunder slam", size: [240, 220], origin: [120, 190], duration: 0.9, loop: false, fps: 30, options: { seed: 531 } },
  create(o) {
    const S = seedOf(o.seed), R = new Rng(S), ps = pf(R), D = 0.16; let t = 0, sp = false;
    return {
      update(dt) { t += dt; ps.update(dt); if (!sp && t >= D) { sp = true; for (let k = 0; k < 60; k++) { const an = R.range(Math.PI, Math.PI * 2), v = R.range(60, 220); ps.spawn(k % 3 ? P.EMBER : P.SPARK, R.range(-10, 10), 0, Math.cos(an) * v, Math.sin(an) * v * 0.6, R.range(0.3, 0.7), k % 4 ? G[6] : k % 8 ? WH : G[3]); } } },
      draw(p) {
        const Rf = new Rng(S + Math.floor(t * 24)), u = ease.inQuad(clamp(t / D, 0, 1)), fy = -180 + 172 * u, f = 1 - clamp((t - D - 0.12) / 0.25, 0, 1);
        if (t < D + 0.06) { p.glowLine(0, -190, 0, fy, 30, G[4], 0.3); p.ellipse(0, fy - 8, 18, 14, G[3], 0.85); p.ellipse(-3, fy - 11, 9, 6, G[5], 0.8);       // กำปั้นสายฟ้า
          for (let k = 0; k < 4; k++) p.ellipse(-12 + k * 8, fy + 2, 4, 4, G[4], 0.9); for (let k = 0; k < 3; k++) bolt(p, Rf.range(-14, 14), fy - 10, Rf.range(-30, 30), fy - Rf.range(20, 50), Rf, 4, 0.7, 0.9, 0); }
        if (t >= D && f > 0) { for (let k = 0; k < 4; k++) bolt(p, Rf.range(-18, 18), -200, Rf.range(-4, 4), 0, Rf, 12, k ? 1 : 2.2, f, 0.35); p.glowLine(0, -200, 0, 0, 24, G[5], 0.35 * f); }
        if (t >= D) { const v = ease.outCubic(clamp((t - D) / 0.55, 0, 1)), r = 16 + 72 * v; p.ellipse(0, 0, r * 0.8, r * 0.24, G[2], 0.5 * (1 - v)); eRing(p, 0, 0, r, r * 0.3, 3 * (1 - v) + 0.8, WH, 0.9 * (1 - v)); eRing(p, 0, 0, r * 0.75, r * 0.22, 1.4, G[5], 0.7 * (1 - v));
          cracks(p, new Rng(S), 12, 30 + 60 * v, 1 - clamp((t - D - 0.4) / 0.3, 0, 1)); sigil(p, 30 + 30 * v, t * 3, 1 - v); }   // รอยร้าว
        if (t >= D && t < D + 0.08) p.glow(0, -30, 90, WH, 0.7 * (1 - (t - D) / 0.08));
        simDraw(p, ps, H, "back"); simDraw(p, ps, H, "front");
      },
    };
  },
};
