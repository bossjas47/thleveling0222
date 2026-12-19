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
        const u = ease.outCubic(clamp(t / 0.1, 0, 1)), v = ease.inQuad(clamp((t - 0.05) / 0.16, 0, 1)), f = clamp(1 - (t - 0.12) / 0.12, 0, 1), A = -1.25, a1 = A + 2.5 * u, a0 = A + 2.5 * v;   // หัวกวาดนำ หางตามไล่จนหมด
        if (f > 0 && a1 - a0 > 0.04) { const hd = Math.max(a0, a1 - 0.5);
          p.arc(-8, 0, 30, 7 * f, a0, a1, INK, 0.7 * f); p.arc(-8, 0, 30, 4.5 * f, a0, a1, S[3], 0.9 * f);
          p.arc(-8, 0, 31.5, 2.2 * f, Math.max(a0, a1 - 1.4), a1, S[6], f); p.arc(-8, 0, 32.5, 1.1, hd, a1, PALE, f);
          if (t < 0.11) p.glow(-8 + Math.cos(a1) * 31, Math.sin(a1) * 31, 7, S[6], 0.6);   // ประกายที่ปลายดาบ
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

/* ---------------- ก้าวเงาสังหาร: จมลงเงา · เงาวิ่งเลียดพื้น · ผุดขึ้นหลังเป้า · กริชเงาแทงทะลุ ---------------- */
export const ssink = {                                       // วงเงาใต้เท้าแผ่ออกแล้วหดหาย ร่างจมลง (หมอกดำพุ่งขึ้นเล็กน้อย)
  meta: { name: "Shadow sink", size: [60, 50], origin: [30, 38], duration: 0.35, loop: false, fps: 30, options: { seed: 311 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = pf(R); let t = 0, sp = false;
    return {
      update(dt) { t += dt; ps.update(dt); if (!sp) { sp = true; for (let k = 0; k < 7; k++) ps.spawn(P.EMBER, R.range(-8, 8), R.range(-2, 1), R.range(-10, 10), -R.range(20, 50), R.range(0.15, 0.3), R.chance(0.5) ? S[4] : S[3]); } },
      draw(p) {
        const g = t < 0.08 ? ease.outQuad(t / 0.08) : 1 - ease.inQuad(clamp((t - 0.08) / 0.24, 0, 1)), r = 11 * g;
        if (r > 0.5) { p.ellipse(0, 0, r, r * 0.32, INK, 0.9); p.ellipse(0, 0, r * 0.7, r * 0.2, S[0], 1); p.ring(0, 0, r, 1, S[4], 0.5 * g); }
        const hgt = 18 * (1 - clamp(t / 0.14, 0, 1)); if (hgt > 1) p.rect(-4, -hgt, 8, hgt, INK, 0.75);          // ร่างเงาจมลง
        simDraw(p, ps, H, "front");
      },
    };
  },
};
export const srun = {                                        // เส้นเงาวิ่งเลียดพื้นจากจุดเดิมไปจุดโผล่ (หันตามทิศ, o.len พิกเซล)
  meta: { name: "Shadow run", size: [300, 24], origin: [6, 12], duration: 0.3, loop: false, fps: 30, options: { seed: 313, len: 100 } },
  create(o) {
    const L = clamp(o.len || 100, 8, 290); let t = 0;
    return {
      update(dt) { t += dt; },
      draw(p) {
        const F = o.fast, head = L * ease.outQuad(clamp(t / (F ? 0.05 : 0.08), 0, 1)), tail = L * ease.inQuad(clamp((t - (F ? 0.02 : 0.04)) / (F ? 0.11 : 0.2), 0, 1));
        if (head - tail < 1) return;
        if (F) { for (let x = tail; x < head; x += 3) { const y = Math.sin(x * 0.18 - t * 50) * 2.2 * (x - tail) / (head - tail + 1), w = 1 + 2.5 * (x - tail) / (head - tail + 1);   // พลิ้วเป็นคลื่น หางเรียว
            p.beam(x, y, x + 3, Math.sin((x + 3) * 0.18 - t * 50) * 2.2 * (x + 3 - tail) / (head - tail + 1), w, INK, 0.75); p.dot(x, y, S[4], 0.9); }
          p.beam(Math.max(tail, head - 10), 0, head, 0, 1, S[6], 1); return; }
        p.beam(tail, 0, head, 0, 5, INK, 0.75); p.beam(tail, 0, head, 0, 2.4, S[3], 0.9); p.beam(Math.max(tail, head - 14), 0, head, 0, 1, S[6], 1);
        for (let x = tail; x < head; x += 6) p.dot(x, Math.sin(x * 0.7 + t * 40) * 1.6, S[4], 0.8);
      },
    };
  },
};
export const semerge = {                                     // ผุดขึ้นจากวงเงาหลังเป้า: วงแผ่ เงาพุ่งขึ้นแล้วกลายเป็นร่าง
  meta: { name: "Shadow emerge", size: [60, 60], origin: [30, 46], duration: 0.4, loop: false, fps: 30, options: { seed: 315 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = pf(R); let t = 0, sp = false;
    return {
      update(dt) { t += dt; ps.update(dt); if (!sp) { sp = true; for (let k = 0; k < 10; k++) ps.spawn(P.EMBER, R.range(-6, 6), R.range(-20, 0), R.range(-14, 14), -R.range(30, 70), R.range(0.15, 0.35), R.chance(0.4) ? S[6] : S[4]); } },
      draw(p) {
        const g = clamp(1 - (t - 0.12) / 0.28, 0, 1), r = 12 * ease.outQuad(clamp(t / 0.08, 0, 1));
        if (g > 0) { p.ellipse(0, 0, r, r * 0.32, INK, 0.9 * g); p.ring(0, 0, r, 1, S[5], 0.6 * g); }
        const hgt = 22 * clamp(1 - (t - 0.05) / 0.15, 0, 1) * clamp(t / 0.05, 0, 1); if (hgt > 1) { p.rect(-4, -hgt, 8, hgt, INK, 0.7); p.rect(-1, -hgt, 2, hgt, S[5], 0.6); }
        simDraw(p, ps, H, "front");
      },
    };
  },
};
export const sthrust = {                                     // กริชเงาแทงทะลุ: เส้นตรงดำม่วง ปลายขาวพุ่งออกหน้าเป้า เศษเงาปลิวตามแนวแทง
  meta: { name: "Shadow thrust", size: [120, 50], origin: [40, 25], duration: 0.4, loop: false, fps: 30, options: { seed: 317 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = pf(R); let t = 0, sp = false;
    return {
      update(dt) { t += dt; ps.update(dt); if (!sp && t > 0.03) { sp = true; for (let k = 0; k < 14; k++) ps.spawn(R.chance(0.6) ? P.SPARK : P.EMBER, R.range(10, 30), R.range(-3, 3), R.range(80, 220), R.range(-50, 50), R.range(0.1, 0.3), R.chance(0.4) ? PALE : R.chance(0.5) ? S[6] : S[4]); } },
      draw(p) {
        const u = ease.outExpo(clamp(t / 0.06, 0, 1)), f = clamp(1 - (t - 0.08) / 0.22, 0, 1), x0 = -30, x1 = -30 + 85 * u;
        if (t < 0.05) p.glow(0, 0, 22, PALE, 0.55);
        if (f > 0) { p.glowLine(x0, 0, x1, 0, 7, S[4], 0.5 * f); p.beam(x0, 0, x1, 0, 6 * f + 1, INK, 0.85 * f); p.beam(x0 + 6, 0, x1, 0, 3 * f + 0.6, S[5], f); p.beam(x1 - 18, 0, x1, 0, 1.2, PALE, f);
          p.tri(x1, -3 * f - 1, x1 + 8, 0, x1, 3 * f + 1, S[7], f); }
        simDraw(p, ps, H, "back"); simDraw(p, ps, H, "front");
      },
    };
  },
};

/* ---------------- พายุกริชเงา: กริชเรียวบินออก ปักค้าง (sdag) · ดึงกลับเข้ามือ (sdback) · ประกายแตกตอนทะลุ (sdpop) · ตราใต้เท้า (smark ลูป) ---------------- */
export const DG = { out: 0.12, hold: 0.45, back: 0.12 };        // ตรงกับ SHADOW.dag.back ใน book.js
function dagger(p, x, a, ang = 0, y = 0) {                     // ใบกริชหันขวา ปลายที่ (x, y): ด้ามมืด ใบดำขอบม่วง ปลายขาว
  p.rect(x - 13, y - 1, 4, 2, INK, a); p.rect(x - 9, y - 2.5, 1.5, 5, S[4], a);
  p.tri(x - 8, y - 2, x + 1, y, x - 8, y + 2, INK, a); p.tri(x - 7.5, y - 1, x, y, x - 7.5, y + 0.4, S[6], a); p.dot(x, y, PALE, a);
}
export const sdag = {                                          // หันตามทิศ · o.len = ระยะที่ปัก (พิกเซล) · o.hit = ปักในตัวศัตรู
  meta: { name: "Shadow dagger", size: [180, 24], origin: [8, 12], duration: 0.5, loop: false, fps: 30, options: { seed: 321, len: 120 } },
  create(o) {
    const L = clamp(o.len || 120, 10, 170), R = new Rng(seedOf(o.seed)), ps = pf(R), DL = o.dl || 0; let t = -DL, T0 = 0, sp = false;   // o.dl = หน่วงก่อนปล่อย (ปล่อยไล่กันเป็นพัด)
    return {
      update(dt) { t += dt; T0 += dt; ps.update(dt); if (t < 0) return;
        if (t < DG.out && R.chance(0.6)) ps.spawn(P.EMBER, L * ease.outQuart(t / DG.out) - R.range(4, 14), R.range(-1, 1), -R.range(10, 30), -R.range(4, 14), R.range(0.15, 0.3), S[4]);
        if (!sp && t >= DG.out) { sp = true; for (let k = 0; k < (o.hit ? 6 : 3); k++) ps.spawn(P.SPARK, L, 0, -R.range(20, 70), R.range(-40, 40), R.range(0.08, 0.2), R.chance(0.5) ? PALE : S[6]); } },
      draw(p) {
        if (t < 0) return;
        const u = ease.outQuart(clamp(t / DG.out, 0, 1)), x = L * u, a = clamp((DG.hold + 0.03 - T0) / 0.04, 0, 1), wb = Math.sin(u * Math.PI) * 2.5 * (o.wb || 1);   // ส่ายเป็นโค้งเล็กน้อยระหว่างบิน
        if (t < DG.out + 0.04) { const tl = Math.max(0, x - 40 * (1 - u * 0.6)); p.beam(tl, wb * 0.4, x - 8, wb, 2.2, INK, 0.5); p.beam(tl + 6, wb * 0.4, x - 8, wb, 1, S[4], 0.6); }   // หางควันม่วง
        if (a > 0) { const dy = t < DG.out ? wb : 0; dagger(p, x, a, 0, dy); if (t < DG.out + 0.03) p.glow(x, dy, 6, S[6], 0.5); }
        simDraw(p, ps, H, "front");
      },
    };
  },
};
export const sdback = {                                        // กริชพุ่งย้อนเข้ามือ: วาดจากจุดปัก (0) ไปมือฮีโร่ (o.len) · หันตามทิศ
  meta: { name: "Shadow dagger return", size: [340, 24], origin: [8, 12], duration: 0.3, loop: false, fps: 30, options: { seed: 323, len: 120 } },
  create(o) {
    const L = clamp(o.len || 120, 10, 330); let t = -(o.dl || 0);
    return {
      update(dt) { t += dt; },
      draw(p) {
        if (t < 0) { dagger(p, 6, 1); return; }                // ยังปักรอ: กริชสั่นเตรียมดึง
        const u = ease.inQuad(clamp(t / DG.back, 0, 1)), x = L * u, f = clamp(1 - (t - DG.back) / 0.12, 0, 1);
        if (f <= 0) return; const tl = Math.max(0, x - 70);
        p.glowLine(tl, 0, x, 0, 5, S[4], 0.35 * f); p.beam(tl, 0, x, 0, 2.4 * f + 0.4, INK, 0.7 * f); p.beam(tl + 10, 0, x, 0, 1, S[5], f);
        if (t < DG.back) dagger(p, x + 6, 1); else p.glow(L, 0, 7, S[6], 0.6 * f);   // ถึงมือ: วาบม่วง
      },
    };
  },
};
export const sdpop = {                                         // กริชทะลุตัวขากลับ: ประกายแตก + เศษเงา
  meta: { name: "Shadow dagger pop", size: [48, 48], origin: [24, 24], duration: 0.3, loop: false, fps: 30, options: { seed: 325 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = pf(R); let t = 0, sp = false;
    return {
      update(dt) { t += dt; ps.update(dt); if (!sp) { sp = true; for (let k = 0; k < 9; k++) { const an = R.range(0, Math.PI * 2), v = R.range(40, 110); ps.spawn(R.chance(0.6) ? P.SPARK : P.EMBER, 0, 0, Math.cos(an) * v, Math.sin(an) * v, R.range(0.08, 0.22), R.chance(0.4) ? PALE : S[5]); } } },
      draw(p) {
        const f = clamp(1 - t / 0.12, 0, 1); if (f > 0) { p.glow(0, 0, 9, S[6], 0.6 * f); const r = 3 + 8 * (1 - f); p.beam(-r, -r, r, r, 1.4 * f, PALE, f); p.beam(-r, r, r, -r, 1.4 * f, S[6], f); }
        simDraw(p, ps, H, "front");
      },
    };
  },
};
export const smark = {                                         // (ลูป) ตราเงาใต้เท้า: วงรูนม่วงเล็กหมุนช้า
  meta: { name: "Shadow mark", size: [36, 16], origin: [18, 8], duration: 2, loop: true, fps: 20, options: { seed: 327 } },
  create() {
    let t = 0;
    return {
      update(dt) { t += dt; },
      draw(p) {
        const ph = t / 2 * Math.PI * 2, pl = 0.75 + 0.25 * Math.sin(ph * 2);
        p.ellipse(0, 0, 11, 3.6, INK, 0.45); p.ring(0, 0, 10, 0.8, S[4], 0.8 * pl);
        for (let k = 0; k < 6; k++) { const an = ph + k / 6 * Math.PI * 2; p.dot(Math.cos(an) * 7.5, Math.sin(an) * 2.4, k % 2 ? S[6] : S[5], pl); }
        p.dot(0, 0, S[6], 0.7 * pl);
      },
    };
  },
};

/* ---------------- ปลดผนึกราชัน: โซ่ 3 วงแตก + คลื่นกระแทก (sbreak) · ไฟเงาท่วมตัว (saura ลูป) · คลื่นดาบเงา (swave) · ผนึกกลับ (sfade) ---------------- */
export const sbreak = {
  meta: { name: "Shadow seal break", size: [120, 90], origin: [60, 66], duration: 0.6, loop: false, fps: 30, options: { seed: 331 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = pf(R); let t = 0, sp = false; const BR = 0.16;   // โซ่รัดอยู่ 0.16 วิ แล้วแตก
    return {
      update(dt) { t += dt; ps.update(dt);
        if (!sp && t >= BR) { sp = true; for (let k = 0; k < 26; k++) { const an = R.range(0, Math.PI * 2), v = R.range(50, 140); ps.spawn(k % 3 ? P.SPARK : P.EMBER, Math.cos(an) * 8, -12 + Math.sin(an) * 8, Math.cos(an) * v, Math.sin(an) * v * 0.7 - 20, R.range(0.15, 0.4), k % 4 ? S[5] : PALE); } } },
      draw(p) {
        if (t < BR) { const sq = 1 - 0.25 * ease.inQuad(t / BR), jit = t > BR * 0.6 ? (Math.floor(t * 90) % 2 ? 1 : -1) : 0;   // โซ่รัดแน่นเข้า สั่นก่อนแตก
          for (const [cy, rx] of [[-4, 10], [-12, 9], [-20, 8]]) { const n = Math.round(rx * 1.4); for (let k = 0; k < n; k++) { const an = k / n * Math.PI * 2 + cy * 0.2; link(p, Math.cos(an) * rx * sq + jit, cy + Math.sin(an) * rx * 0.3, k, 0.9, 0.7); } } }
        else { const u = clamp((t - BR) / 0.35, 0, 1), r = 8 + 52 * ease.outQuart(u), f = 1 - u;
          if (f > 0) { p.ellipse(0, 0, r, r * 0.32, INK, 0.35 * f); p.ring(0, 0, r, 2 * f + 0.5, S[5], 0.9 * f); p.ring(0, 0, r * 0.8, 1, S[3], 0.6 * f); }
          if (t < BR + 0.06) { p.glow(0, -12, 26, PALE, 0.6); p.glow(0, -12, 14, S[6], 0.8); } }
        simDraw(p, ps, H, "back"); simDraw(p, ps, H, "front");
      },
    };
  },
};
export const saura = {                                         // (ลูป) ไฟเงาดำขอบม่วงลุกท่วมตัว + ประกายตาม่วง
  meta: { name: "Shadow aura", size: [40, 60], origin: [20, 50], duration: 1, loop: true, fps: 20, options: { seed: 333 } },
  create() {
    let t = 0;
    return {
      update(dt) { t += dt; },
      draw(p) {
        const ph = t * Math.PI * 2;
        p.ellipse(0, 1, 9, 2.6, INK, 0.5);
        for (let k = 0; k < 9; k++) {                           // ลิ้นไฟ: วนรอบเป็นวงจร ลอยขึ้นแล้วหรี่
          const u = (t * 1.4 + k / 9) % 1, x = Math.sin(k * 2.3) * 7 * (1 - u * 0.5) + Math.sin(ph + k) * 1.2, y = -2 - u * 30, w = 3.2 * (1 - u) + 0.8, a = (1 - u) * 0.8;
          p.ellipse(x, y, w, w * 1.6, INK, a * 0.8); p.ellipse(x, y + 1, w * 0.55, w, S[4], a); if (u < 0.3) p.dot(x, y - w, S[6], a);
        }
        const e = 0.6 + 0.4 * Math.sin(ph * 2); p.dot(-2, -25, S[7], e); p.dot(2, -25, S[7], e); p.glow(0, -25, 4, S[6], 0.4 * e);   // ตาม่วง
      },
    };
  },
};
export const swave = {                                         // คลื่นดาบเงา: พระจันทร์เสี้ยวแกนดำขอบม่วงขาว พุ่ง 6 ช่อง (o.len พิกเซล) แล้วสลายเป็นเศษเงา
  meta: { name: "Shadow sword wave", size: [140, 64], origin: [10, 32], duration: 0.45, loop: false, fps: 30, options: { seed: 335, len: 96 } },
  create(o) {
    const L = clamp(o.len || 96, 16, 120), R = new Rng(seedOf(o.seed)), ps = pf(R); let t = 0, done = false; const T = 0.22;
    return {
      update(dt) { t += dt; ps.update(dt); const x = L * ease.outQuad(clamp(t / T, 0, 1));
        if (t < T && R.chance(0.8)) ps.spawn(P.EMBER, x - 4, R.range(-14, 14), -R.range(20, 60), R.range(-10, 10), R.range(0.15, 0.3), R.chance(0.3) ? S[6] : S[4]);
        if (!done && t >= T) { done = true; for (let k = 0; k < 14; k++) ps.spawn(P.EMBER, x, R.range(-14, 14), R.range(10, 50), R.range(-30, 30), R.range(0.15, 0.35), R.chance(0.3) ? S[6] : S[3]); } },
      draw(p) {
        const u = clamp(t / T, 0, 1), x = L * ease.outQuad(u), f = clamp(1 - (t - T) / 0.08, 0, 1), sc = 0.7 + 0.3 * ease.outQuad(u);
        if (f > 0) { const r = 16 * sc, op = 0.6 + 0.55 * ease.outQuad(u);   // เสี้ยวคลี่กว้างขึ้นระหว่างพุ่ง
          for (const [lag, al] of [[0.3, 0.25], [0.15, 0.45]]) { const xl = L * ease.outQuad(clamp(t / T - lag, 0, 1)); if (xl > 2) p.arc(xl - r * 0.9 + 1.5, 0, r, 2.5 * f, -op * 0.85, op * 0.85, S[4], al * f); }   // ภาพติดตาเสี้ยวด้านหลัง
          p.glowLine(x - 6, -r, x - 6, r, 6, S[4], 0.35 * f);
          p.arc(x - r * 0.9, 0, r, 6 * f, -op, op, INK, 0.9 * f); p.arc(x - r * 0.9 + 1.5, 0, r, 3 * f, -op * 0.92, op * 0.92, S[5], f); p.arc(x - r * 0.9 + 3, 0, r, 1.2, -op * 0.78, op * 0.78, PALE, f);
          p.beam(Math.max(0, x - 40), 0, x - 10, 0, 2 * f, S[3], 0.5 * f); }
        simDraw(p, ps, H, "back"); simDraw(p, ps, H, "front");
      },
    };
  },
};
export const sfade = {                                         // บัฟหมด: ไฟเงาดับเป็นควันบางๆ ลอยขึ้น
  meta: { name: "Shadow fade", size: [50, 70], origin: [25, 56], duration: 0.6, loop: false, fps: 30, options: { seed: 337 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = pf(R); let t = 0, sp = false;
    return {
      update(dt) { t += dt; ps.update(dt); if (!sp) { sp = true; for (let k = 0; k < 12; k++) ps.spawn(P.EMBER, R.range(-7, 7), R.range(-26, 0), R.range(-8, 8), -R.range(15, 40), R.range(0.3, 0.55), R.chance(0.3) ? S[5] : S[3]); } },
      draw(p) { const f = clamp(1 - t / 0.3, 0, 1); if (f > 0) p.ellipse(0, 1, 9 * (1 + (1 - f)), 2.6, INK, 0.5 * f); simDraw(p, ps, H, "front"); },
    };
  },
};

/* ---------------- ประหารราตรี: รอยตัดม่วงค้างบนตัวศัตรู (scut ลูป) ---------------- */
export const scut = {
  meta: { name: "Shadow cut mark", size: [36, 36], origin: [18, 18], duration: 0.5, loop: true, fps: 20, options: { seed: 341 } },
  create() {
    let t = 0;
    return {
      update(dt) { t += dt; },
      draw(p) {
        const e = 0.75 + 0.25 * Math.sin(t / 0.5 * Math.PI * 2);
        p.glowLine(-11, 9, 11, -9, 4, S[4], 0.35 * e); p.beam(-11, 9, 11, -9, 2.2, INK, 0.8); p.beam(-10, 8, 10, -8, 1, S[6], e); p.dot(0, 0, PALE, e);
      },
    };
  },
};

export const scross = {                                        // ฟันกากบาทปิดฉาก (ทีละเส้น): ปลายเหวี่ยงกวาดเร็ว หางจาง แล้วแตกเป็นเศษเงาตามแนว · หันตามทิศ
  meta: { name: "Shadow cross sweep", size: [240, 60], origin: [120, 30], duration: 0.5, loop: false, fps: 30, options: { seed: 343 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = pf(R), L = 100, SW = 0.09; let t = 0, sp = false;
    return {
      update(dt) { t += dt; ps.update(dt);
        if (!sp && t >= SW + 0.05) { sp = true; for (let k = 0; k < 30; k++) { const x = R.range(-L, L); ps.spawn(k % 3 ? P.EMBER : P.SPARK, x, R.range(-1, 1), R.range(-20, 20), R.range(-30, 30) - 10, R.range(0.2, 0.45), k % 4 ? S[4] : S[6]); } } },
      draw(p) {
        const u = ease.outCubic(clamp(t / SW, 0, 1)), head = -L + 2 * L * u, f = clamp(1 - (t - SW - 0.02) / 0.06, 0, 1);
        if (f > 0) { const tail = Math.max(-L, head - 2 * L * (t < SW ? 0.6 : 1));
          p.glowLine(tail, 0, head, 0, 6, S[4], 0.35 * f); p.beam(tail, 0, head, 0, 3.4 * f + 0.4, INK, 0.85 * f); p.beam(tail + 8, 0, head, 0, 1.6 * f + 0.3, S[5], f); p.beam(Math.max(tail, head - 30), 0, head, 0, 0.8, PALE, f);
          if (t < SW) { p.tri(head - 6, -2.5, head + 6, 0, head - 6, 2.5, PALE, 1); p.glow(head, 0, 8, S[6], 0.6); } }
        if (t >= SW && t < SW + 0.05) p.glow(0, 0, 26, PALE, 0.5 * (1 - (t - SW) / 0.05));
        simDraw(p, ps, H, "back"); simDraw(p, ps, H, "front");
      },
    };
  },
};
