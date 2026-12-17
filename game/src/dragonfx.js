// เผ่ามังกร (รอบ 4 · ราชามังกร): เอฟเฟกต์ pixelfx โทนแดงเลือดกับทองหลอม (ต่างจากเผ่าไฟที่ส้มทอง)
// หน่วยเป็นพิกเซลของตัวละคร (ช่อง = 16) · ใช้ใน fx.js ด้วย k 1.82 ที่ size 1 ให้ 1 พิกเซลเอฟเฟกต์ = 1 พิกเซลเกม
//   dclawx = กรงเล็บ 3 รอย (หันตามทิศ, o.k จังหวะที่ 0-2 สลับทางฟัน) · ลมหายใจทำลายล้างใช้ fire-breath ของ pixelfx สีแดงเลือด (BLOODPAL, fx.js)
//   dfear = แรงกดดันของราชามังกร: คลื่นแดงเข้มบนพื้น ดวงตามังกรลืมเหนือหัว (o.r รัศมีพิกเซล)
//   dsclaw = กรงเล็บวิญญาณยักษ์ตะปบลงจากฟ้า (o.r รัศมีพิกเซล · กระแทกที่ 0.45 วิ ตรงกับ DRAGON.spirit.delay)
//   dheaven = อัลติ ร่างวิญญาณมังกรยักษ์ผุดขึ้นหลังผู้ร่าย แล้วพ่นลมหายใจกวาดแนวยาว (หันตามทิศ, o.len)
// ไฟ ควัน ประกาย ใช้สูตรเดียวกับ fire ของ pixelfx (ดัดแปลงจากเอฟเฟกต์โอเพนซอร์ส MIT ของ Hugo Duprez / Sprite Fusion)
import { Particles, Lights, P, PF, Rng, fit, clamp, ease, TAU, WHITE, noise, hex, mix, flare, band } from "../vendor/pixelfx/core/index.js";
import { flameBlade, flameTongue, solid, simDraw, floorLight, LAYERS } from "../vendor/pixelfx/fx/fire/_lib.js";

// แดงเลือด → แดงสด → ทองหลอม → ขาว (แกนร้อน)
const D = fit(["#160306", "#3a0710", "#6c0e1a", "#a8161f", "#dc2a24", "#f4602a", "#ffaa36", "#ffdf78", "#fffbe8"], 9);
const H = [...D].reverse();
const SPK = [H[1], H[2], H[3], H[6]], GLOW = mix(D[4], D[6], 0.45), GOLD = D[6], GOLD2 = D[7], BLOOD = D[3], VOID = hex("#0c0206");
const seedOf = s => s + Math.floor(Math.random() * 1e6);
const nz = (t, s) => (rate, seed = 0, off = 0) => noise(t * rate + off, seed + s);
const pf = (R) => new Particles({ rng: R, sparks: SPK, haze: H[4] });
const RAMP = [H[7], H[5], H[3], H[1]], SHADE0 = hex("#24040a");
export const BLOODPAL = ["#3a0710", "#6c0e1a", "#a8161f", "#dc2a24", "#f4602a", "#ffaa36", "#ffdf78", "#fff3c0", "#ffffff"];

// รอยกรงเล็บโค้ง เรียวหัวท้าย: ขอบดำแดง → แดง → ทอง → แกนขาว (k = ความสด 1 → 0)
function gash(p, pts, w, k, rev = 1) {
  const n = pts.length - 1, show = Math.max(1, Math.round(n * rev));
  for (const [kw, c, a] of [[1.6, D[1], 1], [1, D[3], 1], [0.55, k > 0.55 ? GOLD2 : GOLD, 1], [0.22, k > 0.6 ? WHITE : GOLD2, k > 0.3 ? 1 : 0]]) {
    if (!a) continue;
    for (let i = 0; i < show; i++) { const u = (i + 0.5) / n, ww = w * Math.sin(Math.PI * u) * kw * (0.35 + 0.65 * k) + (kw > 1 ? 1 : 0); if (ww < 0.4) continue; p.beam(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], ww, c, 1); }
  }
}
const curve = (x0, y0, x1, y1, bend, n = 14) => { const mx = (x0 + x1) / 2 - (y1 - y0) * bend, my = (y0 + y1) / 2 + (x1 - x0) * bend, o = []; for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u; o.push([v * v * x0 + 2 * v * u * mx + u * u * x1, v * v * y0 + 2 * v * u * my + u * u * y1]); } return o; };

/* ---------------- กรงเล็บราชามังกร: 3 รอยฟาดเฉียง ---------------- */
export const dclawx = {
  meta: { name: "Dragon king claw", size: [120, 120], origin: [60, 62], duration: 0.9, loop: false, fps: 30, options: { seed: 71, k: 0 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = pf(R), s = (o.k ?? 0) % 2 ? -1 : 1, lights = new Lights();
    lights.add(4, 0, 34, GLOW, 0.8, 0.25);
    for (let k = 0; k < 22; k++) { const a = R.range(-0.9, 0.9), v = R.range(80, 220); ps.spawn(P.SPARK, R.range(-4, 10), R.range(-12, 12), Math.cos(a) * v, Math.sin(a) * v, R.range(0.12, 0.35)); }
    for (let k = 0; k < 6; k++) ps.spawn(P.EMBER, R.range(0, 12), R.range(-14, 14), R.range(20, 70), R.range(-60, -10), R.range(0.4, 0.7), H[3]);
    const marks = [-11, 0, 11].map((d, i) => curve(-12 + d * 0.85, (-26 - d * 0.52) * s, 16 + d * 0.85, (24 - d * 0.52) * s, 0.2 * s, 16).map(([x, y]) => [x + (i === 1 ? 4 : 0), y]));
    // ละอองตามรอยเล็บ: จุดบนรอยที่ถูกฟันผ่านแล้วพ่นเปลวเล็ก ประกาย และฝุ่นทองลอยขึ้น
    const done = marks.map(() => 0);
    const spray = (m, i, j) => { const [x, y] = m[j], [x2, y2] = m[Math.min(m.length - 1, j + 1)], l = Math.hypot(x2 - x, y2 - y) || 1, nx = -(y2 - y) / l, ny = (x2 - x) / l, sd = R.chance(0.5) ? 1 : -1;
      if (R.chance(0.7)) ps.spawn(P.FIRE, x, y, nx * sd * R.range(10, 40) + 20, ny * sd * R.range(10, 40) - 20, R.range(0.18, 0.32), 0, R.range(1.5, 3.2), 0, R.chance(0.08) ? PF.SMOKES : 0);
      if (R.chance(0.8)) { const v = R.range(60, 160); ps.spawn(P.SPARK, x, y, nx * sd * v + 40, ny * sd * v, R.range(0.1, 0.28)); }
      ps.spawn(P.MOTE, x + R.range(-1, 1), y, R.range(-8, 14), -R.range(12, 40), R.range(0.45, 0.8), R.chance(0.6) ? GOLD2 : D[4], 1, R.range(0.05, 0.25));
      if (R.chance(0.35)) ps.spawn(P.EMBER, x, y, R.range(-10, 30), -R.range(20, 60), R.range(0.5, 0.8), R.chance(0.5) ? GOLD : BLOOD); };
    let t = 0;
    return {
      update(dt) { t += dt; ps.update(dt); lights.update(dt);
        const rev = clamp(t / 0.08, 0, 1);
        marks.forEach((m, i) => { const n = Math.round((m.length - 1) * clamp(rev * 1.3 - i * 0.12, 0, 1)); for (; done[i] < n; done[i]++) spray(m, i, done[i]); }); },
      draw(p) {
        const rev = clamp(t / 0.08, 0, 1), k = 1 - clamp((t - 0.06) / 0.36, 0, 1);
        if (k > 0) { p.glowLine(-8, -20 * s, 16, 20 * s, 20, GLOW, 0.35 * k); marks.forEach((m, i) => gash(p, m, i === 1 ? 7.5 : 6, k, clamp(rev * 1.3 - i * 0.12, 0, 1))); }
        const f = t / 0.07; if (f < 1) flare(p, 6, 0, 18 * (1 - f), 1 - f, RAMP);
        simDraw(p, ps, H); lights.draw(p);
      },
    };
  },
};

/* ---------------- ลมหายใจทำลายล้าง (ชั้นเสริม): ซ้อนบน fire-breath ให้ดุขึ้น ---------------- */
// แรงระเบิดที่ปาก วงกระแทก ลำเพลิงแกนขาวทองพุ่งสุดระยะ ก้อนไฟพลุ่งตามแนว ประกายพุ่งไปหน้า พื้นไหม้เป็นแนว (o.len = ยาวเป็นพิกเซล)
export const dblast = {
  meta: { name: "Ruinous breath blast", size: [260, 170], origin: [24, 86], duration: 1.25, loop: false, fps: 30, options: { seed: 85, len: 160 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), L = clamp(o.len ?? 160, 48, 220), ps = pf(R), lights = new Lights(), S = R.int(0, 999), ON = 0.8, ARC = 0.42;
    lights.add(0, 0, 18, WHITE, 0.8, 0.1); lights.add(L * 0.5, 0, L * 0.55, GLOW, 0.9, 1.0);
    for (let k = 0; k < 26; k++) { const a = R.range(-1.2, 1.2), v = R.range(140, 320); ps.spawn(P.SPARK, 2, 0, Math.cos(a) * v, Math.sin(a) * v, R.range(0.1, 0.3)); }   // ระเบิดที่ปาก
    let t = 0;
    return {
      update(dt) {
        t += dt; ps.update(dt); lights.update(dt);
        if (t < ON) {
          const reach = L * ease.outExpo(clamp(t / 0.16, 0, 1));
          for (let k = 0; k < 9; k++) { const u = Math.sqrt(R.range(0.04, 1)), d = Math.max(10, reach * u), a = R.range(-ARC, ARC) * (0.3 + 0.7 * u), v = R.range(50, 120);      // ก้อนไฟพลุ่งตามแนว ยิ่งไกลยิ่งใหญ่
            ps.spawn(P.FIRE, Math.cos(a) * d, Math.sin(a) * d, Math.cos(a) * v, Math.sin(a) * v - 15, R.range(0.16, 0.3), 0, 1.5 + 10 * u * u, 0, 0); }
          for (let k = 0; k < 3; k++) { const a = R.range(-ARC, ARC) * 0.8, v = R.range(280, 460); ps.spawn(P.SPARK, R.range(4, 20), R.range(-3, 3), Math.cos(a) * v, Math.sin(a) * v, R.range(0.2, 0.45)); }
          if (R.chance(dt * 30)) { const d = R.range(0.3, 1) * reach, a = R.range(-ARC, ARC); ps.spawn(P.EMBER, Math.cos(a) * d, Math.sin(a) * d, R.range(10, 50), -R.range(30, 90), R.range(0.6, 1.1), R.chance(0.5) ? GOLD : BLOOD); }
        }
      },
      draw(p) {
        const N = nz(t, S), on = t < ON ? clamp(t / 0.05, 0, 1) : clamp(1 - (t - ON) / 0.2, 0, 1), reach = L * ease.outExpo(clamp(t / 0.16, 0, 1)), burn = clamp(1 - (t - ON) / 0.45, 0, 1);
        // พื้นไหม้เป็นแนวกรวย แล้วค่อยเย็นลง
        floorLight(p, reach * 0.55, 6, reach * 0.55, 20, GLOW, 0.55 * burn);
        for (let i = 0; i < 26; i++) { const u = (i + 0.5) / 26, d = reach * u; if (d < 8) continue; const w = Math.tan(ARC) * d * 0.55; p.line(d, 8 - w * 0.2, d, 8 + w * 0.2, burn > 0.5 ? D[4] : D[2], 0.35 * burn); }
        simDraw(p, ps, H, "back");
        if (on > 0) {
          p.glowLine(reach * 0.15, 0, reach, 0, 30, GLOW, 0.3 * on); p.glowLine(0, 0, reach * 0.7, 0, 8, GOLD2, 0.35 * on);
          for (const [lk, ak, w] of [[0.6, -0.65, 4], [0.6, 0.65, 4], [0.85, -0.3, 5.5], [0.85, 0.3, 5.5], [1, 0, 7]]) {
            const a = ak * ARC + N(6, lk * 9 + ak) * 0.05, len = reach * lk * (0.92 + 0.12 * N(9, ak * 7 + 3));
            flameBlade(p, 3, 0, Math.cos(a), Math.sin(a), len, w * on, N(4, ak * 5) * 5, N, S + Math.round(ak * 50 + lk * 9), H, LAYERS, 0.6, 1.4);
          }
          flameBlade(p, 3, 0, 1, 0, reach * 0.6, 2.5 * on, 0, N, S + 77, H.slice(0, 5), LAYERS, 0.3, 0.6);       // แกนขาวทองตรงกลาง
          solid(p, 3, 0, 2.5 * on, WHITE); p.glow(3, 0, 10, GOLD2, 0.5 * on);
        }
        // วงกระแทกที่ปาก 2 ชั้น (ตั้งฉากกับทิศพ่น) + แฟลช
        for (const [dl, R0] of [[0, 8], [0.07, 13]]) { const u = (t - dl) / 0.28; if (u > 0 && u < 1) band(p, 8 + 26 * ease.outCubic(u), 0, R0 * (0.4 + 0.6 * ease.outCubic(u)), 2.2, Math.max(1, 2.5 * (1 - u)), 1.1 - u, RAMP); }
        const f = t / 0.12; if (f < 1) flare(p, 4, 0, 16 * (1 - f), 1 - f, RAMP);
        simDraw(p, ps, H, "front"); lights.draw(p);
      },
    };
  },
};

/* ---------------- ความหวาดกลัวแห่งมังกร: คลื่นกดดัน + ดวงตาราชามังกร ---------------- */
function dragonEye(p, x, y, w, open, k) {
  if (open <= 0.05 || k <= 0) return;
  const h = w * 0.38 * open;
  p.glow(x, y, w * 1.3, BLOOD, 0.55 * k);
  p.ellipse(x, y, w + 1.5, h + 1.5, D[1], k);
  p.ellipse(x, y, w, h, GOLD, k);
  p.ellipse(x, y - h * 0.25, w * 0.8, h * 0.55, GOLD2, k);
  p.ellipse(x, y, Math.max(0.8, w * 0.14), Math.max(0.8, h * 0.95), VOID, k);            // รูม่านตาเรียวแบบสัตว์เลื้อยคลาน
  p.dot(x + w * 0.35, y - h * 0.4, WHITE, k);
  for (const s of [-1, 1]) p.line(x - w - 3, y + s * 0.5, x - w * 0.6, y, D[2], k), p.line(x + w * 0.6, y, x + w + 3, y + s * 0.5, D[2], k);
}
// เงาหัวมังกรหันหน้าเข้าหาจอ อยู่หลังดวงตา (x, y = ระดับตา) · sc สเกล · k ความทึบ 0..1 · jaw อ้าปาก 0..1
function shadowHead(p, x, y, sc, k, jaw, t) {
  if (k <= 0) return;
  const P2 = (dx, dy) => [x + dx * sc, y + dy * sc], al = Math.min(1, k * 1.25);
  p.glow(x, y + 4 * sc, 46 * sc, BLOOD, 0.45 * k);
  for (const s of [-1, 1]) {                                                               // เขาโค้งออกข้างและขึ้นบน
    gash(p, curve(...P2(s * 12, -14), ...P2(s * 40, -46), -0.22 * s, 12), 7 * sc, 0.45, 1);
    gash(p, curve(...P2(s * 18, -6), ...P2(s * 38, -16), -0.15 * s, 8), 4 * sc, 0.35, 1);
  }
  const head = [P2(0, -22), P2(14, -18), P2(24, -6), P2(22, 6), P2(14, 14), P2(10, 26), P2(5, 34), P2(-5, 34), P2(-10, 26), P2(-14, 14), P2(-22, 6), P2(-24, -6), P2(-14, -18)];
  p.poly(head.map(([a, b]) => [a + (a - x) * 0.06, b + (b - y) * 0.06]), GOLD, al * 0.9);              // ขอบทองหลอม
  p.poly(head, SHADE0, al); p.poly([P2(0, -20), P2(12, -15), P2(6, 6), P2(-6, 6), P2(-12, -15)], D[1], al);
  for (const s of [-1, 1]) { p.poly([P2(s * 6, -8), P2(s * 18, -10), P2(s * 14, -3)], D[2], al); p.line(...P2(s * 22, 4), ...P2(s * 30, 10), GOLD, al); p.line(...P2(s * 20, 10), ...P2(s * 27, 18), D[4], al); }   // คิ้วโหนก หนวดเครา
  const jy = 22 + jaw * 8;                                                                   // ปาก: เขี้ยวบนล่าง แสงไฟในคอ
  if (jaw > 0.05) { p.poly([P2(-8, 22), P2(8, 22), P2(5, jy + 4), P2(-5, jy + 4)], VOID, al); p.glow(...P2(0, 24 + jaw * 4), 10 * sc * jaw, GOLD, 0.8 * jaw * k); solid(p, ...P2(0, 25 + jaw * 3), 2.5 * sc * jaw, GOLD2); }
  for (const fx of [-6, -2.5, 2.5, 6]) { p.tri(...P2(fx - 1.2, 21), ...P2(fx + 1.2, 21), ...P2(fx, 25), WHITE, al); p.tri(...P2(fx - 1, jy + 3), ...P2(fx + 1, jy + 3), ...P2(fx, jy), GOLD2, al); }
  for (const s of [-1, 1]) p.dot(...P2(s * 3, 30), GOLD, al * (0.6 + 0.4 * Math.sin(t * 20)));   // รูจมูกเรือง
}
export const dfear = {
  meta: { name: "Dragon king dread", size: [300, 240], origin: [150, 170], duration: 1.6, loop: false, fps: 30, options: { seed: 91, r: 96 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), RR = clamp(o.r ?? 96, 40, 130), ps = pf(R), lights = new Lights(), EY = -46;
    lights.add(0, EY, 40, GLOW, 0.9, 1.1); lights.add(0, 0, RR, BLOOD, 0.6, 0.9);
    const streaks = Array.from({ length: 26 }, (_, i) => ({ a: i / 26 * TAU + R.range(-0.12, 0.12), d: R.range(0.3, 1), dl: R.range(0.05, 0.4), h: R.range(12, 26) }));
    for (let k = 0; k < 18; k++) { const a = R.range(0, TAU), d = R.range(0.3, 1) * RR; ps.spawn(P.EMBER, Math.cos(a) * d, Math.sin(a) * d * 0.5, 0, R.range(20, 50), R.range(0.5, 0.9), BLOOD, 1, R.range(0, 0.3)); }
    for (let k = 0; k < 34; k++) { const a = R.range(0, TAU), v = R.range(90, 200); ps.spawn(P.DUST, Math.cos(a) * 10, Math.sin(a) * 5, Math.cos(a) * v, Math.sin(a) * v * 0.5, R.range(0.4, 0.8), 0, R.range(3, 6), R.range(0, 0.1)); }   // ฝุ่นปลิวตามคลื่น
    let t = 0;
    return {
      update(dt) { t += dt; ps.update(dt); lights.update(dt); },
      draw(p) {
        const end = clamp(1 - (t - 1.25) / 0.35, 0, 1), on = clamp(t / 0.15, 0, 1);
        floorLight(p, 0, 0, RR * 0.8, RR * 0.4, BLOOD, 0.5 * end * on);
        for (const [dl, th, kk] of [[0, 12, 1.3], [0.12, 8, 1.1], [0.26, 5, 0.9]]) { const u = (t - dl) / 0.55; if (u > 0 && u < 1) band(p, 0, 0, RR * ease.outCubic(u), 0.5, Math.max(1.5, th * (1 - u)), kk - u * 0.8, [D[1], D[3], D[5], D[7]]); }
        simDraw(p, ps, H, "back");
        for (const s of streaks) { const u = (t - s.dl) / 0.4; if (u <= 0 || u >= 1) continue; const x = Math.cos(s.a) * s.d * RR, y = Math.sin(s.a) * s.d * RR * 0.5, top = y - s.h * (1 - ease.inQuad(u)) - 6;   // แรงกดดันทิ่มลงพื้น
          p.beam(x, top - 8, x, y, 2, D[2], 1 - u); p.line(x, top, x, y, BLOOD, 1 - u * 0.5); p.dot(x, y, GOLD2, 1 - u); }
        const head = t < 0.3 ? ease.outCubic(clamp(t / 0.3, 0, 1)) : end, open = t < 0.28 ? ease.outBack(clamp((t - 0.05) / 0.23, 0, 1)) : t < 1.2 ? 1 : clamp(1 - (t - 1.2) / 0.15, 0, 1);
        const jaw = clamp((t - 0.45) / 0.12, 0, 1) * clamp((1.15 - t) / 0.2, 0, 1);              // อ้าปากตอนราชามังกรพ่นไฟ
        shadowHead(p, 0, EY - 4 + (1 - head) * 10, 1.0, head, jaw, t);
        dragonEye(p, 0, EY + Math.sin(t * 6) * 0.6, 17, open, end > 0 ? 1 : 0);
        simDraw(p, ps, H, "front"); lights.draw(p);
      },
    };
  },
};

/* ลำไฟเป็นชั้นสี: วาดเป็นแถบแนวตั้งทีละคอลัมน์ (ไม่หมุนภาพ) เร็วกว่า p.beam ที่เรียกฟังก์ชันทุกพิกเซลหลายเท่า · หมุนอยู่ก็ใช้ p.beam ทีละชั้น */
function bandSeg(p, x0, y0, x1, y1, RA, RB, LY) {
  if (p.sn !== 0 || p.cs !== 1) { for (let k = 0; k < LY.length; k++) p.beam(x0, y0, x1, y1, RA[k] * 2, LY[k][1], 1); return; }
  const a = p.toX(x0, 0), b = p.toX(x1, 0), sx0 = Math.floor(Math.min(a, b)), sx1 = Math.ceil(Math.max(a, b)) - 1, span = x1 - x0 || 1;
  for (let sx = sx0; sx <= sx1; sx++) {
    const lx = (sx + 0.5 - p.tx) / p.fx, u = Math.max(0, Math.min(1, (lx - x0) / span)), yc = p.ty + y0 + (y1 - y0) * u;
    const v = u * u * (3 - 2 * u);
    for (let k = 0; k < LY.length; k++) { const r = RA[k] + (RB[k] - RA[k]) * v, c = LY[k][1]; for (let sy = Math.ceil(yc - r - 0.5); sy <= Math.floor(yc + r - 0.5); sy++) p.put(sx, sy, c, 1); }
  }
}

/* ---------------- ลำไฟมังกร (หลังความหวาดกลัว): ยิงจากปากเป็นทางยาว ดุ (o.len = ยาวเป็นพิกเซล) ---------------- */
export const dbeam = {
  meta: { name: "Dragon king fire beam", size: [560, 230], origin: [24, 115], duration: 1.4, loop: false, fps: 30, options: { seed: 121, len: 480 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), L = clamp(o.len ?? 480, 80, 520), ps = pf(R), lights = new Lights(), S = R.int(0, 999), ON = clamp(o.on ?? 0.8, 0.3, 4), GO = 0.22, TH = clamp(o.thick ?? 1, 1, 2), WK = 1.35 * TH;
    lights.add(0, 0, 30, WHITE, 1, 0.15); lights.add(L * 0.5, 0, L * 0.5, GLOW, 0.8, 1.1);
    for (let k = 0; k < 30; k++) { const a = R.range(-1.4, 1.4), v = R.range(150, 340); ps.spawn(P.SPARK, 4, 0, Math.cos(a) * v, Math.sin(a) * v, R.range(0.12, 0.3)); }
    let t = 0;
    const reachAt = tt => L * ease.outQuart(clamp(tt / GO, 0, 1));
    return {
      update(dt) {
        t += dt; ps.update(dt); lights.update(dt);
        if (t < ON) {
          const reach = reachAt(t);
          for (let k = 0; k < 6; k++) { const d = R.range(0.05, 1) * reach, side = R.chance(0.5) ? 1 : -1, v = R.range(30, 110);           // ไฟพลุ่งออกข้างตลอดลำ
            ps.spawn(P.FIRE, d, R.range(-4, 4) * WK, R.range(40, 140), side * v * 0.6 - 10, R.range(0.18, 0.36), 0, R.range(3, 7) * WK * (0.6 + 0.6 * d / L), 0, R.chance(0.05) ? PF.SMOKES : 0); }
          for (let k = 0; k < 4; k++) { const v = R.range(380, 620), a = R.range(-0.12, 0.12); ps.spawn(P.SPARK, R.range(0, reach * 0.8), R.range(-3, 3) * WK, Math.cos(a) * v, Math.sin(a) * v, R.range(0.15, 0.35)); }
          if (t > GO * 0.8) for (let k = 0; k < 4; k++) { const a = R.range(0, TAU), v = R.range(40, 160); ps.spawn(P.FIRE, reach, 0, Math.cos(a) * v + 30, Math.sin(a) * v * 0.7, R.range(0.25, 0.45), 0, R.range(6, 11) * WK, 0, R.chance(0.1) ? PF.SMOKES | PF.BIG : 0); }   // ระเบิดที่ปลายลำ
          if (R.chance(dt * 40)) ps.spawn(P.EMBER, R.range(0, reach), R.range(-6, 6) * WK, R.range(-10, 40), -R.range(30, 90), R.range(0.6, 1.2), R.chance(0.5) ? GOLD : BLOOD);
        }
      },
      draw(p) {
        const N = nz(t, S), on = t < ON ? clamp(t / 0.04, 0, 1) : clamp(1 - (t - ON) / 0.25, 0, 1), reach = reachAt(t), burn = clamp(1 - (t - ON) / 0.6, 0, 1);
        floorLight(p, reach * 0.5, 10, reach * 0.52, 22 * WK, GLOW, 0.6 * burn);
        simDraw(p, ps, H, "back");
        if (on > 0 && reach > 4) {
          p.glowLine(0, 0, reach, 0, 34 * WK, GLOW, 0.32 * on); p.glowLine(0, 0, reach, 0, 14 * WK, GOLD2, 0.3 * on);
          const seg = 10, n = Math.ceil(reach / seg);   // ช่วงละ 10 พิกเซล (เดิม 6) วาดน้อยลงเกือบครึ่ง ภาพแทบเหมือนเดิม                                                 // ลำไฟ: ชั้นขอบแดงดำ → แดง → ส้ม → ทอง → แกนขาว ขอบกระเพื่อมตามสัญญาณรบกวน
          const LY = TH > 1 ? [[1.45, D[0]], [1.25, D[1]], [1, D[3]], [0.72, D[5]], [0.5, GOLD2], [0.3, WHITE]] : [[1.25, D[1]], [1, D[3]], [0.72, D[5]], [0.45, GOLD2], [0.2, WHITE]];
          const rs = i => { const u = i * seg / Math.max(1, reach), w = WK * (7 + 12 * Math.min(1, u * 4) * (1 - u * 0.25)) * on * (0.85 + 0.3 * N(11, i * 5 + 1));
            return LY.map(([m]) => w * m * (m > 1.4 ? 0.92 + 0.25 * N(17, i * 7 + Math.floor(t * 24)) : 1)); };
          let RA = rs(0);
          for (let i = 0; i < n; i++) {                       // ชั้นสีไล่ระยะจากแกน รัศมีไล่ต่อเนื่องระหว่างช่วง (เดิม p.beam ซ้อน 5–6 ชั้น ช้ากว่าราว 3 เท่า)
            const x0 = i * seg, x1 = Math.min(reach, x0 + seg), u = x0 / Math.max(1, reach), RB = rs(i + 1);
            bandSeg(p, x0, N(7, i * 3) * 2.2 * u, x1, N(7, i * 3 + 3) * 2.2 * u, RA, RB, LY); RA = RB;
          }
          for (let i = 1; i < n; i += 2) { const x = i * seg, up = (i >> 1) % 2 ? -1 : 1, h = (6 + 10 * N(5, i)) * on * WK;     // เปลวเลียออกข้างลำ
            flameBlade(p, x, up * 9 * WK, 0.5, up * 0.85, h * 1.3, 3, -4, N, S + i, H, LAYERS, 0.5, 1.2); }
          solid(p, 3, 0, 5 * on * WK, WHITE); p.glow(3, 0, 18 * WK, GOLD2, 0.6 * on);
          if (t > GO * 0.7) { const q = (10 + 4 * N(13, 9)) * WK; p.circle(reach, 0, q * on + 2, D[3]); p.circle(reach, 0, q * on, D[5]); p.circle(reach, 0, q * 0.55 * on, GOLD2); }   // ลูกไฟที่ปลายลำ
        }
        for (const [dl, R0] of [[0, 10], [0.06, 18]]) { const u = (t - dl) / 0.3; if (u > 0 && u < 1) band(p, 8 + 34 * ease.outCubic(u), 0, R0 * WK * (0.4 + 0.6 * ease.outCubic(u)), 2.2, Math.max(1, 3 * (1 - u)), 1.15 - u, RAMP); }
        const f = t / 0.12; if (f < 1) flare(p, 4, 0, 26 * WK * (1 - f), 1 - f, RAMP);
        simDraw(p, ps, H, "front"); lights.draw(p);
      },
    };
  },
};

// ลำไฟหมุนของคำรามราชามังกร: ลำไฟเดียวกับท่าที่สาม แต่ค้างนาน (o.on วิ) · ตัวเกมหมุนทั้งภาพตาม o.spin
export const dspin = { meta: { ...dbeam.meta, name: "Dragon king spinning beam", duration: 3.4, options: { seed: 131, len: 467, on: 2.5 } }, create: o => dbeam.create({ ...o, on: o.on ?? 2.5 }) };
// คลื่นคำราม: วงกระแทกแดง-ทองหลายชั้นแผ่ออกจากตัวถึงขอบรัศมี (o.r พิกเซล · ตัวเกมขยายภาพ 4 เท่าให้ถึง 35 ช่อง)
export const droar = {
  meta: { name: "Dragon king roar wave", size: [300, 300], origin: [150, 150], duration: 1.2, loop: false, fps: 30, options: { seed: 141, r: 140 } },
  draw(p, t, o) {                                   // ตัวเกมขยาย 4 เท่า: ใช้แต่เส้นวงบาง ๆ ไม่มีก้อนแสงหรือฝุ่น (ขยายแล้วเป็นก้อนสี่เหลี่ยม)
    const RR = clamp(o.r ?? 140, 40, 145);
    for (const [dl, th, kk] of [[0, 2, 1.1], [0.12, 1.5, 0.9], [0.26, 1, 0.75]]) { const u = (t - dl) / 0.85; if (u > 0 && u < 1) band(p, 0, 0, 8 + (RR - 8) * ease.outCubic(u), 1, th, kk - u * 0.6, [D[3], D[5], D[7]]); }
  },
};

// รวมไฟในปากก่อนยิงลำแสง: ประกายไฟถูกดูดเข้าหาจุดกลาง ลูกไฟโตขึ้น วงแสงหดเข้า (o.t = เวลารวมพลัง)
export const dcharge = {
  meta: { name: "Dragon lord charge", size: [140, 140], origin: [70, 70], duration: 1.3, loop: false, fps: 30, options: { seed: 151, t: 0.8 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), T = clamp(o.t ?? 0.8, 0.2, 1.2), ps = pf(R); let t = 0, acc = 0;
    return {
      update(dt) { t += dt; ps.update(dt); if (t < T) { acc += dt * 70; while (acc >= 1) { acc--; const a = R.range(0, TAU), r = R.range(40, 62), v = r / R.range(0.25, 0.4); ps.spawn(R.chance(0.6) ? P.SPARK : P.EMBER, Math.cos(a) * r, Math.sin(a) * r, -Math.cos(a) * v, -Math.sin(a) * v, R.range(0.25, 0.4), R.chance(0.5) ? GOLD : BLOOD); } } },
      draw(p) {
        const u = clamp(t / T, 0, 1), out = t > T ? clamp(1 - (t - T) / 0.15, 0, 1) : 1, rr = (3 + 13 * ease.inQuad(u)) * out;
        p.glow(0, 0, 18 + 30 * u, GLOW, 0.5 * u * out);
        for (const q of [0, 0.33, 0.66]) { const v = (u * 2 + q) % 1; if (out > 0 && u < 1) band(p, 0, 0, 56 * (1 - v), 1, 1, (0.9 - v * 0.6) * u, [D[3], D[5], D[7]]); }
        simDraw(p, ps, H, "back");
        if (rr > 0.5) { p.circle(0, 0, rr + 2, D[3]); p.circle(0, 0, rr, D[5]); p.circle(0, 0, rr * 0.65, GOLD2); solid(p, 0, 0, rr * 0.35, WHITE); }
        simDraw(p, ps, H, "front");
      },
    };
  },
};
// เสาลำแสงเพลิงดิ่งจากฟ้าลงพื้น: ลำแสงพุ่งลง 0.1 วิ ค้าง แล้วหด · กระแทกพื้นเป็นวง ไฟกระจาย รอยไหม้
export const dpillar = {
  meta: { name: "Dragon lord sky pillar", size: [80, 280], origin: [40, 262], duration: 1, loop: false, fps: 30, options: { seed: 161 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = pf(R), N0 = R.int(0, 999); let t = 0, boom = false;
    return {
      update(dt) { t += dt; ps.update(dt);
        if (!boom && t >= 0.1) { boom = true; for (let k = 0; k < 26; k++) { const a = R.range(0, TAU), v = R.range(50, 160); ps.spawn(P.FIRE, Math.cos(a) * 4, Math.sin(a) * 2, Math.cos(a) * v, Math.sin(a) * v * 0.45 - 40, R.range(0.3, 0.55), 0, R.range(3, 7), 0, R.chance(0.3) ? PF.SMOKES : 0); }
          for (let k = 0; k < 20; k++) { const a = R.range(0, TAU), v = R.range(100, 260); ps.spawn(P.SPARK, 0, 0, Math.cos(a) * v, Math.sin(a) * v * 0.5 - 90, R.range(0.2, 0.45)); } } },
      draw(p) {
        const N = nz(t, N0), down = clamp(t / 0.1, 0, 1), hold = t < 0.45 ? 1 : clamp(1 - (t - 0.45) / 0.2, 0, 1), y0 = -262, y1 = y0 + 262 * ease.outQuart(down), burn = clamp(1 - (t - 0.1) / 0.8, 0, 1);
        floorLight(p, 0, 0, 34, 12, GLOW, 0.8 * burn);
        if (t >= 0.1) { const u = (t - 0.1) / 0.35; if (u < 1) band(p, 0, 0, 6 + 30 * ease.outCubic(u), 0.4, Math.max(1, 4 * (1 - u)), 1.1 - u, RAMP); }
        simDraw(p, ps, H, "back");
        if (hold > 0) { const w = (9 + 2 * N(14, 1)) * hold;
          p.glowLine(0, y0, 0, y1, w * 3, GLOW, 0.3 * hold);
          for (const [wk, c] of [[1.3, D[1]], [1, D[3]], [0.7, D[5]], [0.42, GOLD2], [0.18, WHITE]]) p.beam(N(9, 2) * 1.5, y0, 0, y1, w * 2 * wk, c, 1);
          if (t > 0.08) { solid(p, 0, -2, 7 * hold, WHITE); p.glow(0, -2, 26, GOLD2, 0.7 * hold); } }
        const f = (t - 0.1) / 0.12; if (f > 0 && f < 1) flare(p, 0, -3, 30 * (1 - f), 1 - f, RAMP);
        simDraw(p, ps, H, "front");
      },
    };
  },
};

/* ---------------- กรงเล็บวิญญาณมังกร: กรงเล็บยักษ์โปร่งแสงตะปบลงจากฟ้า ---------------- */
// กรงเล็บหันลง (นิ้วโค้งลงพื้น) ปลายที่ (x, y) · al = ความทึบ · spread = นิ้วกาง 0..1
function ghostClaw(p, x, y, sc, al, spread, t) {
  if (al <= 0) return;
  const A = al * 0.85, palmY = y - 30 * sc, top = palmY - 150, ax = x + 10;
  // แขน: ท่อเกล็ดแดงเลือดโปร่งแสง ขอบทอง ลายเกล็ดบั้ง
  p.glowLine(x, palmY, ax, top, 26 * sc, BLOOD, 0.3 * al);
  p.beam(x, palmY, ax, top, 22 * sc + 3, D[1], A); p.beam(x, palmY, ax, top, 22 * sc, D[3], A); p.beam(x - 3 * sc, palmY, ax - 3 * sc, top, 9 * sc, D[4], A);
  for (const s of [-1, 1]) p.line(x + s * 11 * sc, palmY + 2, ax + s * 11 * sc, top, GOLD, al);
  for (let i = 1; i < 9; i++) { const u = i / 9, cx = x + (ax - x) * u * 0.6, cy = palmY - (palmY - top) * u * 0.6; p.line(cx - 9 * sc, cy - 3, cx, cy + 2, D[5], A * (1 - u)); p.line(cx, cy + 2, cx + 9 * sc, cy - 3, D[5], A * (1 - u)); }
  // ฝ่ามือ
  p.ellipse(x, palmY, 15 * sc + 1.5, 9 * sc + 1.5, GOLD, al); p.ellipse(x, palmY, 15 * sc, 9 * sc, D[3], A); p.ellipse(x - 3, palmY - 3, 8 * sc, 4 * sc, D[4], A);
  // นิ้ว 4 นิ้ว: ข้อนิ้วทอง แล้วเล็บโค้งทองหลอมจิกลงพื้น
  for (const [fx, fl] of [[-1.5, 0.9], [-0.5, 1.1], [0.5, 1.1], [1.5, 0.9]]) {
    const bx = x + fx * 8 * sc, by = palmY + 5 * sc, kx = x + fx * (11 + 9 * spread) * sc, ky = palmY + 16 * sc;
    p.beam(bx, by, kx, ky, 7 * sc + 2, D[1], al); p.beam(bx, by, kx, ky, 7 * sc, D[3], A); p.dot(kx, ky, GOLD2, al);
    gash(p, curve(kx, ky, kx + fx * 3 * sc, y + 2, -0.25 * Math.sign(fx), 10), 7 * fl * sc, 0.8, 1);
  }
}
export const dsclaw = {
  meta: { name: "Spectral dragon claw", size: [260, 260], origin: [130, 190], duration: 1.45, loop: false, fps: 30, options: { seed: 101, r: 64 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), RR = clamp(o.r ?? 64, 32, 110), sc = clamp(RR / 64, 0.8, 1.4), HIT = 0.45, ps = pf(R), lights = new Lights();
    const cracks = Array.from({ length: 7 }, (_, i) => { const a = i / 7 * TAU + R.range(-0.2, 0.2); let x = 0, y = 0; const pts = [[0, 0]]; for (let s = 0; s < 4; s++) { const l = RR * R.range(0.16, 0.26), b = a + R.range(-0.4, 0.4); x += Math.cos(b) * l; y += Math.sin(b) * l * 0.5; pts.push([x, y]); } return pts; });
    let t = 0, boom = false;
    return {
      update(dt) {
        t += dt; ps.update(dt); lights.update(dt);
        if (!boom && t >= HIT) { boom = true; lights.add(0, 0, RR * 1.1, WHITE, 1, 0.1); lights.add(0, 0, RR * 1.3, GLOW, 0.9, 0.7);
          for (let k = 0; k < 30; k++) { const a = R.range(0, TAU), v = R.range(60, 200); ps.spawn(P.FIRE, Math.cos(a) * RR * 0.2, Math.sin(a) * RR * 0.1, Math.cos(a) * v, Math.sin(a) * v * 0.45 - 30, R.range(0.35, 0.7), 0, R.range(4, 8), 0, R.chance(0.6) ? PF.SMOKES | PF.BIG : PF.SMOKES); }
          for (let k = 0; k < 46; k++) { const a = R.range(0, TAU), v = R.range(120, 320); ps.spawn(P.SPARK, 0, 0, Math.cos(a) * v, Math.sin(a) * v * 0.6 - 60, R.range(0.2, 0.55)); }
          for (let k = 0; k < 20; k++) { const a = R.range(0, TAU), v = R.range(40, 140); ps.spawn(P.GRIT, Math.cos(a) * 6, 0, Math.cos(a) * v, -R.range(80, 200), R.range(0.5, 0.9), D[1], 1); }
          for (let k = 0; k < 16; k++) { const a = R.range(0, TAU), d = R.range(0.3, 1) * RR; ps.spawn(P.DUST, Math.cos(a) * d, Math.sin(a) * d * 0.5, Math.cos(a) * 30, -10, R.range(0.6, 1.1), 0, R.range(4, 8)); } }
      },
      draw(p) {
        const a = t - HIT;
        // ก่อนตก: วงเตือนแดงบนพื้นหดเข้า
        if (a < 0) { const u = clamp(t / HIT, 0, 1); band(p, 0, 0, RR * (1.15 - 0.15 * u), 0.5, 1.5, 0.5 + 0.5 * u, [D[1], D[2], D[3], D[4]]); p.disc(0, 0, RR, BLOOD, (d) => 0.18 * u * (1 - d)); }
        // หลังตก: รอยแยกเรืองทอง แล้วเย็นเป็นดำ
        if (a >= 0) { const cool = clamp(a / 0.9, 0, 1), c1 = cool < 0.35 ? GOLD2 : cool < 0.7 ? D[5] : D[3];
          floorLight(p, 0, 0, RR * 0.8, RR * 0.4, GLOW, 0.6 * (1 - cool));
          for (const c of cracks) { const n = Math.round(clamp(a / 0.12, 0, 1) * (c.length - 1)); for (let i = 0; i < n; i++) { p.beam(c[i][0], c[i][1], c[i + 1][0], c[i + 1][1], 2.6 - i * 0.4, D[1], 1); p.line(c[i][0], c[i][1], c[i + 1][0], c[i + 1][1], c1, 1 - cool * 0.7); } }
          const b = a / 0.45; if (b < 1) band(p, 0, 0, RR * 1.1 * ease.outCubic(b), 0.5, Math.max(1, 6 * (1 - b)), 1.15 - b, RAMP);
          const b2 = (a - 0.08) / 0.5; if (b2 > 0 && b2 < 1) band(p, 0, 0, RR * 0.75 * ease.outCubic(b2), 0.5, Math.max(1, 4 * (1 - b2)), 1 - b2, [D[1], D[2], D[3], D[5]]); }
        simDraw(p, ps, H, "back");
        // กรงเล็บ: ตกเร่ง (inQuad) ลงมาจากฟ้า กางนิ้วตอนใกล้พื้น แล้วจางขึ้นไป
        const fall = clamp((t - 0.1) / (HIT - 0.1), 0, 1), cy = -150 * (1 - ease.inQuad(fall)) + (a > 0 ? -a * 40 : 0);
        const al = t < 0.1 ? t / 0.1 : a > 0.15 ? clamp(1 - (a - 0.15) / 0.35, 0, 1) : 1;
        if (t > 0.03) { ghostClaw(p, 0, cy, sc * 1.35, al, ease.outCubic(clamp(fall * 1.4 - 0.4, 0, 1)), t); }
        const f = a / 0.1; if (f > 0 && f < 1) { p.circle(0, 0, 14 * (1 - f * 0.3) + 2, H[3]); p.circle(0, 0, 14 * (1 - f * 0.3), f < 0.5 ? H[1] : H[2]); p.circle(0, 0, 8 * (1 - f * 0.3), f < 0.5 ? WHITE : H[1]); }
        const fr = a / 0.25; if (fr > 0 && fr < 1) flare(p, 0, 0, 44 * Math.pow(1 - fr, 1.4), 1 - fr, RAMP);
        simDraw(p, ps, H, "front"); lights.draw(p);
      },
    };
  },
};

/* ---------------- อัลติ มังกรผู้ทำลายสวรรค์: ร่างวิญญาณมังกรยักษ์ + ลมหายใจกวาดแนวยาว ---------------- */
// หัวมังกรด้านข้างหันขวา (x, y = จมูก) · jaw = อ้าปาก 0..1 · al = ความทึบ · S = สเกล
function spiritHead(p, x, y, jaw, al, S, t, N) {
  if (al <= 0) return;
  const P2 = (dx, dy) => [x + dx * S, y + dy * S], ja = 0.45 * jaw;
  // แผงคอเปลวแดงเลือดลู่ไปหลัง
  for (let i = 0; i < 5; i++) flameBlade(p, ...P2(-26 - i * 3, -8 + i * 3), -0.9, -0.35 + i * 0.12, (16 + 6 * N(4, i)) * S, 4 * S, N(2, i + 3) * 3, N, 400 + i, H, LAYERS, 0.5, 1.1);
  // เขาโค้งไปหลัง
  for (const [hx, hy, l] of [[-22, -10, 1], [-17, -12, 0.75]]) { const pts = curve(...P2(hx, hy), ...P2(hx - 22 * l, hy - 16 * l), 0.25, 8); gash(p, pts, 4.5 * S * l, 0.6, 1); }
  // หัวบน (กะโหลก + จมูก)
  const top = [P2(2, -2), P2(-6, -8), P2(-18, -12), P2(-28, -8), P2(-30, 2), P2(-14, 2), P2(0, 1)];
  p.poly(top.map(([a, b]) => [a + 0, b - 1.2]), GOLD, al); p.poly(top, BLOOD, al * 0.9);
  p.poly([P2(-4, -5), P2(-16, -9), P2(-26, -6), P2(-16, -4)], D[4], al * 0.8);
  // ขากรรไกรล่าง หมุนลงตามการอ้าปาก
  const jr = (dx, dy) => { const c = Math.cos(ja), s = Math.sin(ja), ox = -24, oy = 2; return P2(ox + (dx - ox) * c - (dy - oy) * s, oy + (dx - ox) * s + (dy - oy) * c); };
  const jw = [jr(-2, 3), jr(-26, 3), jr(-28, 9), jr(-12, 9)];
  p.poly(jw.map(([a, b]) => [a, b + 1.2]), GOLD, al); p.poly(jw, D[2], al * 0.9);
  for (let i = 0; i < 4; i++) { const [a, b] = P2(-3 - i * 5, 2); p.tri(a - 1.2, b, a + 1.2, b, a, b + 3 * S, WHITE, al); const [c, d] = jr(-4 - i * 5, 3); p.tri(c - 1.2, d, c + 1.2, d, c, d - 2.5 * S, GOLD2, al); }
  if (jaw > 0.2) { const [mx, my] = jr(-6, 4); p.glow(mx, my - 1, 10 * S, GOLD, 0.6 * al * jaw); solid(p, mx, my - 1, 3 * S * jaw, WHITE); }
  // ตาเรืองทอง รูม่านตาเรียว
  const [ex, ey] = P2(-17, -6); p.ellipse(ex, ey, 3.2 * S, 1.5 * S, GOLD2, al); p.line(ex, ey - 1.2 * S, ex, ey + 1.2 * S, VOID, al); p.glow(ex, ey, 9 * S, GOLD, 0.55 * al);
  for (const s of [-1, 1]) { const pts = curve(...P2(0, s * 1.5), ...P2(16 + 6 * N(3, s + 5), s * 6 + 8 * N(2, s)), 0.2 * s, 8); for (let i = 0; i < pts.length - 1; i++) p.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], i < 4 ? GOLD : D[4], al * (1 - i / pts.length)); }   // หนวดมังกร
}
export const dheaven = {
  meta: { name: "Heaven-ruining dragon", size: [560, 500], origin: [120, 300], duration: 2.6, loop: false, fps: 30, options: { seed: 111, len: 240 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), L = clamp(o.len ?? 240, 80, 420), RISE = 0.7, SW = 1.2, ARC = 0.5, S = R.int(0, 999), SC = 2.4;
    const ps = pf(R), lights = new Lights();
    lights.add(-30, -80, 70, BLOOD, 0.8, 2.0);
    // คอและลำตัว: เส้นโค้งจากหลังจอขึ้นมาที่หัว
    const neck = u => { const tt = clamp(t / RISE, 0, 1), rise = ease.outCubic(tt); return [-70 + u * 46 + Math.sin(u * 4 + t * 2) * 6, 40 - u * (40 + 96 * rise) + Math.cos(u * 3 + t * 2.5) * 4]; };
    const headAt = () => { const [nx, ny] = neck(1); return [nx + 52, ny - 4]; };
    const sweepA = () => { const u = clamp((t - RISE) / SW, 0, 1); return -ARC + 2 * ARC * ease.inOutSine(u); };
    let t = 0;
    return {
      update(dt) {
        t += dt; ps.update(dt); lights.update(dt);
        if (t < RISE) for (let k = 0; k < 2; k++) { const u = R.range(0, 1), [x, y] = neck(u); ps.spawn(P.EMBER, x + R.range(-12, 12), y, R.range(-10, 10), -R.range(40, 90), R.range(0.6, 1.1), R.chance(0.5) ? GOLD : BLOOD); }
        if (t > RISE && t < RISE + SW) {
          const a = sweepA(), [hx, hy] = headAt(), mx = hx - 6, my = hy + 6;
          for (let k = 0; k < 6; k++) { const d = R.range(0.15, 1) * L, gx = Math.cos(a) * d, gy = Math.sin(a) * d, dx = gx - mx, dy = gy - my, l = Math.hypot(dx, dy), v = R.range(500, 700);
            ps.spawn(P.FIRE, mx, my, dx / l * v, dy / l * v, l / v, 0, R.range(4, 8), 0, 0);                                 // เปลวจากปากพุ่งลงพื้น
            ps.spawn(P.FIRE, gx + R.range(-6, 6), gy + R.range(-4, 4), R.range(-30, 30), -R.range(30, 90), R.range(0.35, 0.7), 0, R.range(4, 8), l / v, R.chance(0.15) ? PF.SMOKES : 0); }   // ไฟลุกบนพื้นตามแนว
          if (R.chance(dt * 50)) { const d = R.range(0.3, 1) * L; ps.spawn(P.SPARK, Math.cos(a) * d, Math.sin(a) * d, R.range(-200, 200), -R.range(60, 220), R.range(0.2, 0.5)); }
        }
      },
      draw(p) {
        const N = nz(t, S), rise = clamp(t / RISE, 0, 1), out = clamp((t - RISE - SW - 0.1) / 0.6, 0, 1), al = Math.min(ease.outCubic(rise), 1 - out);
        const sweeping = t > RISE && t < RISE + SW, a = sweepA(), [hx, hy] = headAt();
        // ทางเพลิงบนพื้น: แนวที่กวาดผ่านแล้วเรืองแดง
        if (t > RISE) { const a0 = -ARC, a1 = a; for (let s = 0; s <= 12; s++) { const aa = a0 + (a1 - a0) * s / 12; p.glowLine(20 * Math.cos(aa), 20 * Math.sin(aa), L * Math.cos(aa), L * Math.sin(aa), 8, BLOOD, 0.08 * (1 - out)); } }
        simDraw(p, ps, H, "back");
        if (al > 0) {
          p.glow(hx - 40, hy + 30, 90, BLOOD, 0.3 * al);
          // ลำตัวโปร่งแสง ขอบทอง เกล็ดสันหลัง
          const pts = Array.from({ length: 25 }, (_, i) => { const u = i / 24, [x, y] = neck(u); return { x, y, r: 8 + 12 * (1 - u) * (1 - u * 0.3), i }; }), A = al * 0.88;
          for (const [kw, add, c, ak, dy] of [[2, 3, GOLD, al, 0], [2, 0, D[3], A, 0], [1.1, 0, D[4], A, -0.35], [0.4, 0, D[5], A, -0.55]]) for (let i = 0; i < 24; i++) { const q = pts[i], w = pts[i + 1]; p.beam(q.x, q.y + q.r * dy, w.x, w.y + w.r * dy, q.r * kw + add, c, ak * clamp(i / 9, 0.08, 1)); }
          for (const q of pts) { if (q.i % 2 === 0 && q.i < 23 && q.i > 4) p.tri(q.x - 3, q.y - q.r + 1, q.x + 3, q.y - q.r + 1, q.x - 3, q.y - q.r - 6, GOLD, al); if (q.i % 3 === 1) p.arc(q.x, q.y + q.r * 0.3, q.r * 0.55, 1, 0.4, Math.PI - 0.4, D[2], A); }
          spiritHead(p, hx, hy, sweeping ? 1 : clamp((t - RISE + 0.15) / 0.15, 0, 1) * (t < RISE + SW + 0.1 ? 1 : 0), al, SC, t, N);
        }
        if (sweeping) {                                                                            // ลำเพลิงจากปากลงไปที่แนวพื้น
          const mx = hx - 6, my = hy + 6, ex = Math.cos(a) * L * 0.75, ey = Math.sin(a) * L * 0.75, dx = ex - mx, dy = ey - my, l = Math.hypot(dx, dy);
          p.glowLine(mx, my, ex, ey, 26, GLOW, 0.32);
          for (const [lk, w, off] of [[1, 12, 0], [0.85, 8, -0.07], [0.85, 8, 0.07]]) { const ang = Math.atan2(dy, dx) + off; flameBlade(p, mx, my, Math.cos(ang), Math.sin(ang), l * lk, w, N(4, w) * 6, N, S + w, H, LAYERS, 0.55, 0.8); }
          floorLight(p, ex, ey, 40, 14, GLOW, 0.7);
        }
        simDraw(p, ps, H, "front"); lights.draw(p);
      },
    };
  },
};
