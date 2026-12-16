// ชาวเงา (รอบ 4 · ราชันแห่งเงา): เอฟเฟกต์ pixelfx โทนเงาดำ → ม่วงเข้ม → ม่วง → ขาว (คมดาบ)
// หน่วยเป็นพิกเซลของตัวละคร (ช่อง = 16) · fx.js ใช้ k 1.82 ที่ size 1 ให้ 1 พิกเซลเอฟเฟกต์ = 1 พิกเซลเกม
//   schain = โซ่เงาพุ่งจากเท้าราชันไปพันเป้า แล้วกระชากกลับ (หันตามทิศ, o.len พิกเซล)
//   sbind  = (ลูป) โซ่เงาพันรอบตัวศัตรูที่ถูกตรึง
//   sslash = รอยดาบเงา (หันตามทิศ) · sfinal = ฟันปิดท้ายตัดผ่าน โซ่ขาดเป็นเศษเงา
import { Particles, P, Rng, fit, clamp, ease, noise, mix } from "../vendor/pixelfx/core/index.js";
import { simDraw } from "../vendor/pixelfx/fx/fire/_lib.js";

const S = fit(["#040308", "#0e0a18", "#1d1230", "#33205a", "#4f2f8c", "#7448c0", "#a07ce6", "#d4c4ff", "#ffffff"], 9);
const H = [...S].reverse(), SPK = [H[0], H[1], H[3], H[5]], EDGE = S[7], PALE = S[8], INK = S[1];
const seedOf = s => s + Math.floor(Math.random() * 1e6);
const pf = R => new Particles({ rng: R, sparks: SPK, haze: S[4] });
export const SHPAL = ["#0e0a18", "#1d1230", "#33205a", "#4f2f8c", "#7448c0", "#a07ce6", "#d4c4ff", "#ffffff"];
export const CH = { out: 0.1, pull: 0.15 };                 // โซ่พุ่งออก 0.1 วิ แล้วกระชากกลับ 0.15 วิ (ตรงกับ SHADOW.auth.slide ใน book.js)

// ข้อโซ่: วงรีโปร่งสลับแนวนอน/แนวตั้ง ขอบมืด ไฮไลต์ม่วงด้านบน
function link(p, x, y, k, a, z = 1) {                      // k คู่ = ข้อโซ่หันหน้า (วงรีมีรู) · k คี่ = ข้อโซ่หันข้าง (แท่ง) · z = ขนาด
  if (k % 2 === 0) { p.ellipse(x, y, 3.6 * z, 2.4 * z, INK, a); p.ellipse(x, y, 2.7 * z, 1.6 * z, S[4], a); if (z > 0.8) p.ellipse(x, y, 1.5, 0.6, INK, a); p.dot(x - z, y - 1.4 * z, S[6], a); }
  else { p.rect(x - 3.2 * z, y - 1.2 * z, 6.4 * z, 2.4 * z, INK, a); p.rect(x - 2.4 * z, y - 0.6 * z, 4.8 * z, 1.2 * z, S[5], a); p.dot(x - z, y - 0.6 * z, S[7], a); }
}
function links(p, x0, x1, y, a, ph = 0) {
  if (x1 <= x0 + 1) return; const off = (ph * 5) % 10;
  for (let x = x0 + off, k = 0; x < x1; x += 5, k++) link(p, x, y + Math.sin(x * 0.3) * 0.5, k, a);
}

/* ---------------- โซ่เงา: หัวโซ่ (ตะขอ) พุ่งไปถึงเป้า แล้วม้วนกลับพร้อมเป้า ---------------- */
export const schain = {
  meta: { name: "Shadow chain", size: [560, 40], origin: [10, 20], duration: 0.5, loop: false, fps: 30, options: { seed: 301, len: 120 } },
  create(o) {
    const L = clamp(o.len || 120, 16, 520), R = new Rng(seedOf(o.seed)), ps = pf(R); let t = 0;
    const e = () => (t < CH.out ? ease.outQuad(t / CH.out) : 1 - ease.inQuad(clamp((t - CH.out) / CH.pull, 0, 1)) * 0.92);
    return {
      update(dt) { t += dt; ps.update(dt); if (t < CH.out + CH.pull) if (R.chance(0.5)) ps.spawn(P.EMBER, R.range(0, L * e()), R.range(-2, 2), R.range(-8, 8), -R.range(6, 24), R.range(0.2, 0.4), R.chance(0.5) ? S[4] : S[3]); },
      draw(p) {
        const x1 = L * e(), a = clamp(1 - (t - CH.out - CH.pull) / 0.15, 0, 1); if (a <= 0) { simDraw(p, ps, H, "front"); return; }
        p.glowLine(0, 0, x1, 0, 7, S[3], 0.3 * a);
        links(p, 3, x1 - 5, 0, a, t < CH.out ? 0 : (t - CH.out) * 60);
        p.tri(x1 - 4, -5, x1 + 6, 0, x1 - 4, 5, INK, a); p.tri(x1 - 3, -3.2, x1 + 4, 0, x1 - 3, 3.2, S[5], a); p.dot(x1, -1, S[7], a);      // ตะขอหัวโซ่
        p.glow(x1, 0, 8, S[5], 0.5 * a); if (t < CH.out + 0.04) p.glow(x1, 0, 5, PALE, 0.6);
        p.disc(0, 1, 5, INK, 0.6 * a); p.glow(0, 0, 6, S[4], 0.4 * a);                              // เงาใต้เท้าที่โซ่โผล่
        simDraw(p, ps, H, "back"); simDraw(p, ps, H, "front");
      },
    };
  },
};

/* ---------------- (ลูป) โซ่พันตัว: วงโซ่เอียงสองวงหมุนรอบลำตัว + โซ่ยึดพื้น + เงาดำใต้เท้า ---------------- */
export const sbind = {
  meta: { name: "Shadow bind", size: [48, 56], origin: [24, 46], duration: 1, loop: true, fps: 20, options: { seed: 303 } },
  create() {
    let t = 0;
    return {
      update(dt) { t += dt; },
      draw(p) {
        const ph = t * Math.PI * 2;
        p.ellipse(0, 2, 10, 2.8, INK, 0.55); p.ellipse(0, 2, 7, 1.8, S[2], 0.5);
        for (const [cy, rx, tilt, sp] of [[-7, 8.5, 0.35, 1], [-14, 7.5, -0.3, -1]]) {
          const n = Math.round(rx * 1.6), L = [];
          for (let k = 0; k < n; k++) { const an = ph * sp * 0.25 + k / n * Math.PI * 2, x = Math.cos(an) * rx; L.push([x, cy + Math.sin(an) * rx * 0.3 + x * tilt * 0.3, Math.sin(an) > 0, k]); }
          for (const [x, y, f, k] of L) if (!f) link(p, x, y, k, 0.45, 0.65);
          for (const [x, y, f, k] of L) if (f) link(p, x, y, k, 1, 0.65);
        }
        for (const sx of [-7, 6]) { for (let y = 1; y > -7; y -= 2) p.dot(sx + (y + 7) * (sx < 0 ? 0.4 : -0.4), y, y % 4 ? S[3] : INK, 0.9); }   // โซ่ยึดลงพื้น
        p.glow(0, -11, 11, S[4], 0.2 + 0.08 * Math.sin(ph * 2));
      },
    };
  },
};

/* ---------------- รอยดาบเงา: เสี้ยวจันทร์ดำม่วง ขอบขาว ตวัดเร็วแล้วสลาย ---------------- */
export const sslash = {
  meta: { name: "Shadow slash", size: [90, 60], origin: [45, 30], duration: 0.26, loop: false, fps: 30, options: { seed: 305 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = pf(R); let t = 0, sp = false;
    return {
      update(dt) { t += dt; ps.update(dt); if (!sp && t > 0.04) { sp = true; for (let k = 0; k < 8; k++) ps.spawn(P.SPARK, R.range(-6, 18), R.range(-8, 8), R.range(30, 110), R.range(-50, 50), R.range(0.1, 0.25), R.chance(0.5) ? EDGE : S[5]); } },
      draw(p) {
        const u = ease.outQuart(clamp(t / 0.09, 0, 1)), f = clamp(1 - (t - 0.08) / 0.18, 0, 1), a0 = -1.25, a1 = a0 + 2.5 * u;
        if (f > 0) {
          p.arc(-8, 0, 30, 9 * f, a0, a1, INK, 0.75 * f); p.arc(-8, 0, 30, 6 * f, a0, a1, S[3], 0.9 * f);
          p.arc(-8, 0, 31.5, 2.6 * f, a0 + 0.2, a1, S[6], f); p.arc(-8, 0, 32.5, 1.1, a0 + 0.4, a1 - 0.1, PALE, f);
          p.glow(18, 0, 16, S[5], 0.45 * f);
        }
        simDraw(p, ps, H, "front");
      },
    };
  },
};

/* ---------------- ฟันปิดท้าย: ดาบเงายาวตัดผ่าน แสงขาวแวบ เศษเงาและข้อโซ่ขาดปลิว ---------------- */
export const sfinal = {
  meta: { name: "Shadow final cut", size: [260, 140], origin: [130, 70], duration: 0.7, loop: false, fps: 30, options: { seed: 307, w: 80 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = pf(R), W = clamp(o.w || 80, 30, 120); let t = 0, sp = false;
    const bits = Array.from({ length: 16 }, () => ({ x: R.range(-W * 0.6, W * 0.6), y: R.range(-14, 6), vx: R.range(-60, 60), vy: R.range(-90, -20), r: R.range(0, 6.28), ch: R.chance(0.5) }));
    return {
      update(dt) { t += dt; ps.update(dt); if (!sp && t > 0.05) { sp = true; for (let k = 0; k < 26; k++) ps.spawn(R.chance(0.6) ? P.SPARK : P.EMBER, R.range(-W, W), R.range(-6, 6), R.range(-160, 160), R.range(-90, 40), R.range(0.15, 0.45), R.chance(0.4) ? PALE : R.chance(0.5) ? EDGE : S[5]); } if (t > 0.05) for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 220 * dt; } },
      draw(p) {
        const u = ease.outExpo(clamp(t / 0.07, 0, 1)), f = clamp(1 - (t - 0.1) / 0.35, 0, 1), x0 = -W - 20, x1 = x0 + (2 * W + 40) * u;
        if (t < 0.06) p.glow(0, 0, 50, PALE, 0.5);
        if (f > 0) {
          p.glowLine(x0, 8, x1, -8, 18, S[4], 0.55 * f);
          p.beam(x0, 8, x1, -8, 18 * f + 3, INK, 0.85 * f); p.beam(x0, 8, x1, -8, 11 * f + 2, S[3], f); p.beam(x0, 8, x1, -8, 5 * f + 1, S[6], f); p.beam(x0 + 20, 7, x1 - 10, -7, 1.6 * f + 0.6, PALE, f);
        }
        if (t > 0.05) for (const b of bits) { const a = clamp(1 - (t - 0.3) / 0.35, 0, 1); if (a <= 0) continue;
          if (b.ch) link(p, b.x, b.y, (b.r * 10) | 0, a); else p.disc(b.x, b.y, 2 * a + 0.5, mix(S[2], S[4], 0.5), a * 0.8); }
        simDraw(p, ps, H, "back"); simDraw(p, ps, H, "front");
      },
    };
  },
};
