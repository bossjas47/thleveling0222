// มิติน้ำแข็ง (อัลติเผ่าน้ำแข็ง): เอฟเฟกต์ pixelfx โทนน้ำแข็ง น้ำเงินเข้ม → ฟ้า → ขาว
// หน่วยเป็นพิกเซลเอฟเฟกต์ · ตัวเกมส่ง size 1.5 (1 พิกเซลเอฟเฟกต์ = 1.5 พิกเซลเกม) และ o.r = รัศมีวงเป็นพิกเซลเอฟเฟกต์
//   dimcast  = วงเวทเกล็ดหิมะวาดตัวเอง น้ำค้างแข็งแผ่บนพื้น ลมหิมะหมุนเข้าหากลาง (0.7 วิ ก่อนเปิดมิติ)
//   dimopen  = โดมมิติน้ำแข็ง: เสาแสงพุ่งขึ้นรอบขอบแล้วประกบเป็นโดม พื้นกลายเป็นน้ำแข็ง หิมะตกในโดม แสงเหนือไหลบนผิวโดม (o.t วินาที)
//   dimbreak = โดมร้าวทั่วแล้วแตกเป็นเศษกระจาย แสงวาบ หมอกเย็นแผ่ออก
import { Particles, P, Rng, clamp, ease, TAU, WHITE, hex, noise } from "../vendor/pixelfx/core/index.js";

const C = { ink: hex("#0e1838"), deep: hex("#1d3f7a"), dark: hex("#2f86bd"), mid: hex("#6fd8f2"), lite: hex("#bfefff"), frost: hex("#eef8ff"), white: WHITE, glow: hex("#3fb6e8"), aur: hex("#7ff0e0"), vio: hex("#9fb8ff") };
const seedOf = s => s + Math.floor(Math.random() * 1e6);
const pf = R => new Particles({ rng: R, ground: () => 1e9, sparks: [WHITE, C.frost, C.lite, C.mid], haze: C.lite });

// เกล็ดหิมะ 6 แฉก มีกิ่ง (k = ขนาด)
function flake(p, x, y, k, rot, c, a) {
  for (let i = 0; i < 6; i++) { const an = rot + i * TAU / 6, ex = x + Math.cos(an) * k, ey = y + Math.sin(an) * k * 0.8;
    p.line(x, y, ex, ey, c, a); const bx = x + Math.cos(an) * k * 0.55, by = y + Math.sin(an) * k * 0.55 * 0.8;
    for (const s of [-1, 1]) p.line(bx, by, bx + Math.cos(an + s * 0.8) * k * 0.3, by + Math.sin(an + s * 0.8) * k * 0.3 * 0.8, c, a); }
  p.dot(x, y, WHITE, a);
}
// วงรีหนาบนพื้น (เส้นวาดถึงมุม sweep เท่านั้น)
function ring(p, r, w, c, a, sweep = TAU, rot = 0) {
  const n = Math.ceil(r * 7 * sweep / TAU); for (let i = 0; i <= n; i++) { const an = rot + i / Math.max(1, n) * sweep, x = Math.cos(an) * r, y = Math.sin(an) * r * 0.8; if (w <= 1) p.dot(x, y, c, a); else p.disc(x, y, w / 2, c, a); }
}
// จุดบนผิวโดม: มุมรอบ ph, มุมเงย th (0 = พื้น, π/2 = ยอด)
const dome = (r, H, ph, th) => [r * Math.cos(th) * Math.cos(ph), r * Math.cos(th) * Math.sin(ph) * 0.8 - H * Math.sin(th)];

export const dimcast = {
  meta: { name: "Ice dimension cast", size: [300, 260], origin: [150, 140], duration: 0.9, loop: false, fps: 30, options: { seed: 301, r: 128 } },
  create(o) {
    const RR = clamp(o.r ?? 128, 30, 145), R = new Rng(seedOf(o.seed)), ps = pf(R); let t = 0;
    return {
      update(dt) { t += dt; ps.update(dt);
        if (t < 0.7) for (let k = 0; k < 4; k++) { const a = R.range(0, TAU), d = RR * R.range(0.8, 1.1), x = Math.cos(a) * d, y = Math.sin(a) * d * 0.8, v = R.range(1.6, 2.4); ps.spawn(P.STREAK, x, y - R.range(0, 20), (-x - y * 0.9) * v, (-y + x * 0.7) * v * 0.8, R.range(0.25, 0.4), k & 1 ? C.lite : C.frost); }
      },
      draw(p) {
        const k = ease.outCubic(clamp(t / 0.6, 0, 1)), a = clamp(1 - (t - 0.75) / 0.15, 0, 1), rot = t * 1.4;
        const fr = RR * k;                                                                          // น้ำค้างแข็งแผ่บนพื้น (โปร่ง)
        for (let y = Math.ceil(-fr * 0.8); y <= fr * 0.8; y += 1) { const w = Math.sqrt(Math.max(0, fr * fr - (y / 0.8) ** 2)); for (let x = Math.ceil(-w); x <= w; x += 1) p.blend(x, y, C.lite, 0.16 * a); }
        ring(p, RR, 3, C.dark, a, TAU * k, -Math.PI / 2); ring(p, RR, 1, C.lite, a, TAU * k, -Math.PI / 2);   // ขอบวงวาดตัวเอง
        if (k > 0.3) { ring(p, RR * 0.78, 1, C.mid, a); ring(p, RR * 0.4, 2, C.glow, a * 0.8); }
        if (k > 0.5) for (let i = 0; i < 6; i++) { const an = rot + i * TAU / 6, bn = an + TAU / 3; p.line(Math.cos(an) * RR * 0.78, Math.sin(an) * RR * 0.62, Math.cos(bn) * RR * 0.78, Math.sin(bn) * RR * 0.62, C.mid, a); }
        if (k > 0.6) for (let i = 0; i < 8; i++) { const an = -rot * 0.8 + i * TAU / 8; flake(p, Math.cos(an) * RR * 0.9, Math.sin(an) * RR * 0.72, 6, rot * 2, C.frost, a); }
        flake(p, 0, 0, 10 * k, -rot, C.white, a);
        ps.draw(p, "back"); ps.draw(p, "front");
        if (t > 0.6 && t < 0.75) p.glow(0, -10, RR * 0.6, C.lite, 0.5 * (1 - (t - 0.6) / 0.15));
      },
    };
  },
};

export const dimopen = {
  meta: { name: "Ice dimension dome", size: [320, 340], origin: [160, 220], duration: 40, loop: false, fps: 20, options: { seed: 311, r: 128, t: 10 } },
  create(o) {
    const RR = clamp(o.r ?? 128, 30, 150), T = clamp(o.t ?? 10, 1, 30), H = RR * 0.72, R = new Rng(seedOf(o.seed)), ps = pf(R); let t = 0;
    const cracks = Array.from({ length: 14 }, (_, i) => { const an = i / 14 * TAU + R.range(-0.2, 0.2), pts = [[0, 0]]; let x = 0, y = 0; for (let q = 1; q <= 5; q++) { const d = RR * q / 5 * R.range(0.85, 1), b = an + R.range(-0.25, 0.25); x = Math.cos(b) * d; y = Math.sin(b) * d * 0.8; pts.push([x, y]); } return pts; });
    const spikes = Array.from({ length: 30 }, (_, i) => ({ an: i / 30 * TAU + R.range(-0.05, 0.05), h: R.range(8, 18), w: R.range(2.5, 4) }));
    const pillars = Array.from({ length: 12 }, (_, i) => ({ an: i / 12 * TAU, d: R.range(0, 0.12) }));
    const glints = Array.from({ length: 28 }, () => ({ ph: R.range(0, TAU), th: R.range(0.1, 1.3), o: R.range(0, 1) }));
    return {
      update(dt) { t += dt; ps.update(dt);
        if (t > 0.3 && t < T) { if (R.chance(dt * 40)) { const a = R.range(0, TAU), d = Math.sqrt(R.next()) * RR * 0.9; ps.spawn(P.FLAKE, Math.cos(a) * d, Math.sin(a) * d * 0.8 - H * R.range(0.4, 0.9), R.range(-6, 6), R.range(14, 26), R.range(1.2, 2.2), R.chance(0.5) ? C.frost : C.lite); }   // หิมะตกในโดม
          if (R.chance(dt * 6)) { const a = R.range(0, TAU), d = Math.sqrt(R.next()) * RR * 0.85; ps.spawn(P.STAR, Math.cos(a) * d, Math.sin(a) * d * 0.8, 0, 0, R.range(0.3, 0.5), WHITE, 2); } }
      },
      draw(p) {
        const on = clamp(t / 0.25, 0, 1) * (t < T + 3 ? 1 : clamp(1 - (t - T - 3) / 0.4, 0, 1)) * (p.fade ?? 1); if (on <= 0) return;   // ตัวเกมสั่ง stopKind ตอนมิติแตก (เผื่อเวลาในเกมช้ากว่า 3 วิ)
        const q = clamp(t / T, 0, 1), gu = ease.outCubic(clamp((t - 0.15) / 0.45, 0, 1));        // gu = โดมประกบเสร็จ
        // พื้นน้ำแข็ง: ฟ้าโปร่ง เข้มขึ้นตามเวลา รอยร้าวน้ำแข็ง
        const fa = (0.1 + 0.1 * q) * on; for (let y = Math.ceil(-RR * 0.8); y <= RR * 0.8; y++) { const w = Math.sqrt(Math.max(0, RR * RR - (y / 0.8) ** 2)); for (let x = Math.ceil(-w); x <= w; x++) p.blend(x, y, C.lite, fa); }
        for (const c of cracks) for (let i = 1; i < c.length; i++) p.line(c[i - 1][0], c[i - 1][1], c[i][0], c[i][1], i < 3 ? C.frost : C.lite, on * 0.7);
        ring(p, RR, 3, C.deep, on); ring(p, RR, 1, C.frost, on);
        for (const s of spikes) { const x = Math.cos(s.an) * RR, y = Math.sin(s.an) * RR * 0.8, h = s.h * gu;     // ผลึกแหลมรอบฐานโดม
          if (h < 1) continue; p.tri(x - s.w, y, x + s.w, y, x + s.w * 0.2, y - h, C.mid, on); p.tri(x - s.w, y, x, y, x + s.w * 0.2, y - h, C.lite, on); p.line(x - s.w * 0.6, y - 1, x + s.w * 0.2, y - h, WHITE, on * 0.8); }
        // เสาแสงพุ่งขึ้นรอบขอบตอนเปิด
        if (t < 0.7) for (const pl of pillars) { const u = clamp((t - pl.d) / 0.25, 0, 1), fd = clamp(1 - (t - 0.35) / 0.35, 0, 1); if (u <= 0 || fd <= 0) continue; const [x, y] = dome(RR, H, pl.an, 0), h = H * 1.5 * ease.outExpo(u); p.beam(x, y, x * 0.9, y - h, 6, C.glow, 0.5 * fd); p.beam(x, y, x * 0.9, y - h, 2, WHITE, fd); }
        // โดม: ผิวโปร่ง ขอบสว่าง (เส้นเมอริเดียนกับเส้นละติจูด) แสงเหนือไหลผ่าน
        if (gu > 0) {
          const Hh = H * gu, da = on;
          for (let k = 0; k < 12; k++) { const ph = k / 12 * TAU, front = Math.sin(ph) > 0; let [x0, y0] = dome(RR, Hh, ph, 0);
            for (let th = 0.08; th <= Math.PI / 2 + 0.01; th += 0.08) { const [x1, y1] = dome(RR, Hh, ph, th); p.line(x0, y0, x1, y1, front ? C.lite : C.glow, da * (front ? 0.75 : 0.35)); x0 = x1; y0 = y1; } }
          for (const th of [0.35, 0.75, 1.15]) { const rr = RR * Math.cos(th), cy = -Hh * Math.sin(th); let px = null, py = null;
            for (let i = 0; i <= 64; i++) { const ph = i / 64 * TAU, x = rr * Math.cos(ph), y = cy + rr * Math.sin(ph) * 0.8; if (px !== null) p.line(px, py, x, y, Math.sin(ph) > 0 ? C.lite : C.glow, da * (Math.sin(ph) > 0 ? 0.6 : 0.3)); px = x; py = y; } }
          const Ht = Math.sqrt((RR * 0.8) ** 2 + Hh * Hh);                                             // เงาโดมที่เห็นจากมุมกล้อง = ครึ่งบนของวงรีใหญ่ · ผิวแก้วโปร่งจาง ๆ
          for (let y = Math.ceil(-Ht); y < 0; y++) { const w = RR * Math.sqrt(Math.max(0, 1 - (y / Ht) ** 2)), wg = RR * Math.sqrt(Math.max(0, 1 - (y / (RR * 0.8)) ** 2)), lt = 1 - (-y / Ht);
            for (let x = Math.ceil(-w); x <= w; x++) { if (Math.abs(x) < wg && y > -RR * 0.8) continue; p.blend(x, y, C.lite, da * (0.04 + 0.06 * lt)); } }
          let ox = null, oy = null;                                                                    // ขอบนอกของโดม (เส้นหนาสว่าง)
          for (let i = 0; i <= 80; i++) { const th = i / 80 * Math.PI, x = RR * Math.cos(th), y = -Math.sqrt(Math.max(0, 1 - (x / RR) ** 2)) * Ht; if (ox !== null) { p.beam(ox, oy, x, y, 3, C.glow, da * 0.45); p.line(ox, oy, x, y, C.frost, da); } ox = x; oy = y; }
          for (let b = 0; b < 3; b++) { const ph0 = t * 0.5 + b * 2.1; let px = null, py = null;        // แสงเหนือไหลบนผิวโดม
            for (let i = 0; i <= 40; i++) { const ph = ph0 + i / 40 * 1.6, th = 0.55 + 0.35 * Math.sin(i / 40 * Math.PI * 2 + t * 1.3 + b), [x, y] = dome(RR, Hh, ph, th); if (Math.sin(ph) < -0.2) { px = null; continue; } if (px !== null) p.beam(px, py, x, y, 2.5, b === 1 ? C.vio : C.aur, da * 0.35 * Math.sin(i / 40 * Math.PI)); px = x; py = y; } }
          for (const g of glints) { const u = (t * 0.6 + g.o) % 1; if (u > 0.2) continue; const [x, y] = dome(RR, Hh, g.ph, g.th); p.dot(x, y, WHITE, da * (1 - u / 0.2)); p.dot(x + 1, y, C.frost, da * 0.6 * (1 - u / 0.2)); p.dot(x - 1, y, C.frost, da * 0.6 * (1 - u / 0.2)); }
        }
        ps.draw(p, "back"); ps.draw(p, "front");
        if (t < 0.6) { const f = clamp(t / 0.6, 0, 1); p.glow(0, -H * 0.5, RR * 0.9, C.lite, 0.55 * (1 - f)); }
      },
    };
  },
};

export const dimbreak = {
  meta: { name: "Ice dimension shatter", size: [340, 360], origin: [170, 230], duration: 1.6, loop: false, fps: 30, options: { seed: 321, r: 128 } },
  create(o) {
    const RR = clamp(o.r ?? 128, 30, 150), H = RR * 0.72, R = new Rng(seedOf(o.seed)), ps = pf(R), CR = 0.28; let t = 0, boom = false;
    const shards = Array.from({ length: 56 }, () => { const ph = R.range(0, TAU), th = R.range(0, 1.4), [x, y] = dome(RR, H, ph, th), out = R.range(60, 160); return { x, y, vx: Math.cos(ph) * out, vy: Math.sin(ph) * out * 0.6 - R.range(30, 110), s: R.range(3, 7), sp: R.range(-8, 8), a0: R.range(0, TAU), front: Math.sin(ph) > 0 }; });
    const cracks = Array.from({ length: 22 }, () => { const ph = R.range(0, TAU), th0 = R.range(0.2, 1.3), pts = []; let p0 = ph, t0 = th0; for (let q = 0; q < 6; q++) { pts.push([p0, t0]); p0 += R.range(-0.25, 0.25); t0 = clamp(t0 + R.range(-0.35, 0.2), 0, 1.5); } return pts; });
    return {
      update(dt) { t += dt; ps.update(dt);
        if (!boom && t >= CR) { boom = true;
          for (let k = 0; k < 60; k++) { const a = R.range(0, TAU), v = R.range(80, 240); ps.spawn(k % 2 ? P.SPARK : P.STAR, R.range(-20, 20), -H * R.range(0.2, 0.7), Math.cos(a) * v, Math.sin(a) * v * 0.6 - 40, R.range(0.3, 0.7), WHITE, 2); }
          for (let k = 0; k < 50; k++) { const a = R.range(0, TAU), d = Math.sqrt(R.next()) * RR; ps.spawn(P.FLAKE, Math.cos(a) * d, Math.sin(a) * d * 0.8 - H * R.range(0, 0.8), R.range(-30, 30), R.range(-40, 10), R.range(0.8, 1.4), C.frost); } } },
      draw(p) {
        if (t < CR) {                                                                                       // โดมร้าวทั่ว สว่างขึ้นเรื่อย ๆ
          const u = t / CR;
          for (let k = 0; k < 12; k++) { const ph = k / 12 * TAU; let [x0, y0] = dome(RR, H, ph, 0); for (let th = 0.1; th <= Math.PI / 2; th += 0.1) { const [x1, y1] = dome(RR, H, ph, th); p.line(x0, y0, x1, y1, C.lite, 0.6); x0 = x1; y0 = y1; } }
          for (const c of cracks) { const n = Math.ceil(c.length * u); for (let i = 1; i < n; i++) { const [a0, b0] = dome(RR, H, c[i - 1][0], c[i - 1][1]), [a1, b1] = dome(RR, H, c[i][0], c[i][1]); p.line(a0, b0, a1, b1, WHITE, 1); p.line(a0 + 1, b0, a1 + 1, b1, C.mid, 0.8); } }
          { const Ht = Math.sqrt((RR * 0.8) ** 2 + H * H); let ox = null, oy = null; for (let i = 0; i <= 60; i++) { const th = i / 60 * Math.PI, x = RR * Math.cos(th), y = -Math.sqrt(Math.max(0, 1 - (x / RR) ** 2)) * Ht; if (ox !== null) p.line(ox, oy, x, y, WHITE, 1); ox = x; oy = y; } }
          p.glow(0, -H * 0.5, RR * (0.4 + 0.6 * u), C.lite, 0.5 * u); return;
        }
        const e = t - CR, u = clamp(e / 0.7, 0, 1);
        const f = e / 0.14; if (f < 1) { p.glow(0, -H * 0.4, RR * 1.2, WHITE, 0.85 * (1 - f)); }      // แสงวาบ
        for (let k = 0; k < 16; k++) { const an = k / 16 * TAU, rr = 10 + RR * 1.05 * ease.outCubic(clamp(e / 0.9, 0, 1)); p.glow(Math.cos(an) * rr, Math.sin(an) * rr * 0.8, 22, C.lite, 0.3 * clamp(1 - e / 1.2, 0, 1)); }   // หมอกเย็นแผ่ออก
        ring(p, 10 + RR * 1.15 * ease.outCubic(u), Math.max(1, 6 * (1 - u)), C.lite, 1.1 - u); ring(p, 6 + RR * 0.8 * ease.outCubic(clamp((e - 0.05) / 0.6, 0, 1)), 2, C.frost, Math.max(0, 0.9 - u));
        ps.draw(p, "back");
        for (const s of shards) { const x = s.x + s.vx * e, y = s.y + s.vy * e + 220 * e * e, a = clamp(1 - e / 1.1, 0, 1), an = s.a0 + s.sp * e, c = Math.cos(an), sn = Math.sin(an);   // เศษผนังโดมปลิว
          if (a <= 0) continue; const pts = [[x + c * s.s, y + sn * s.s], [x - sn * s.s * 0.6, y + c * s.s * 0.6], [x - c * s.s * 0.8, y - sn * s.s * 0.8]];
          p.poly(pts, s.front ? C.lite : C.mid, a * 0.9); p.line(pts[0][0], pts[0][1], pts[2][0], pts[2][1], WHITE, a); }
        ps.draw(p, "front");
      },
    };
  },
};
