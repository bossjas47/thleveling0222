// เอฟเฟกต์ของชุดท่าดาบใหม่ (ดาบเหล็กเก่า · ดาบใหญ่ทหารรับจ้าง · เขี้ยวพิษคาซาก้า) แบบ pixelfx
// หน่วยเป็นพิกเซลของตัวละคร (ช่อง = 16) · ใช้ใน fx.js ด้วย k 1.82 ที่ size 1 ให้ 1 พิกเซลเอฟเฟกต์ = 1 พิกเซลเกม
//   clang = ประกายเหล็กตอนรับดาบ/บิ่น · brk = ใบดาบร้าวแตกตอนดาบหัก (หันตามทิศ)
//   gthrow = ดาบใหญ่หมุนลอยไปปักพื้น (หันตามทิศ, o.len = ระยะเป็นพิกเซล) · planted = ดาบปักพื้น (ลูป)
//   bite = รอยเขี้ยวพิษงับ · para = สายฟ้าพิษอัมพาตบนตัวศัตรู (ลูป)
import { Particles, Bits, B, Lights, P, Rng, fit, clamp, ease, TAU, WHITE, bolt, star, hex } from "../vendor/pixelfx/core/index.js";
import { blade } from "../vendor/pixelfx/fx/ice/_lib.js";

const STEEL = ["#0e1016", "#232833", "#3c4454", "#5d6878", "#8693a4", "#b4c0cc", "#dde5ec", "#ffffff"];
const HOT = ["#ffffff", "#fff3b0", "#ffc94a", "#ff8a2a"].map(hex);
const VENOM = ["#06140a", "#0f3a18", "#1d6a2a", "#2fa040", "#5fd060", "#9bf07a", "#d8ffc0", "#ffffff"];
const GRIP = hex("#4a2c18"), GUARD = hex("#2a2f3a"), GOLD = hex("#c89a3a");
const seedOf = s => s + Math.floor(Math.random() * 1e6);

// ดาบใหญ่หนึ่งเล่ม: โคนใบที่ (x,y) ใบชี้ไปทาง ang ยาว L · ด้ามและกระบังอยู่ด้านหลัง
function greatsword(p, x, y, ang, C, o = {}) {
  const L = o.len ?? 30, ca = Math.cos(ang), sa = Math.sin(ang), nx = -sa, ny = ca;
  const gx = x - ca * 9, gy = y - sa * 9;                                  // ปลายด้าม
  p.line(x - ca * 2, y - sa * 2, gx, gy, GRIP, o.a ?? 1); p.line(x - ca * 2 + nx * 0.6, y - sa * 2 + ny * 0.6, gx + nx * 0.6, gy + ny * 0.6, hex("#2a180c"), o.a ?? 1);
  p.disc(gx - ca, gy - sa, 1.6, GOLD, o.a ?? 1);
  for (let d = -6; d <= 6; d += 0.5) { const c = Math.abs(d) > 5 ? GOLD : GUARD; p.dot(x + nx * d, y + ny * d, c, o.a ?? 1); p.dot(x + nx * d - ca, y + ny * d - sa, c, o.a ?? 1); }
  blade(p, x + ca, y + sa, x + ca * L, y + sa * L, o.w ?? 7, C, { white: o.white, glint: o.glint ?? -1, a: o.a ?? 1 });
  p.line(x + ca * 3, y + sa * 3, x + ca * (L - 6), y + sa * (L - 6), C[2], 0.7 * (o.a ?? 1));      // ร่องเลือดกลางใบ
}

// ประกายเหล็ก: แสงขาววาบ ดาวสี่แฉก วงกระแทก ประกายไฟสาดขึ้น
export const clang = {
  meta: { name: "Steel clang", size: [110, 100], origin: [55, 60], duration: 0.8, loop: false, fps: 30, options: { palette: STEEL, seed: 3 } },
  create(o) {
    const C = fit(o.palette, 8), R = new Rng(seedOf(o.seed)), floor = () => 34;
    const ps = new Particles({ rng: R, ground: floor, sparks: HOT }), lights = new Lights();
    lights.add(0, 0, 34, hex("#ffd27a"), 0.7, 0.35); lights.add(0, 0, 10, WHITE, 1, 0.12);
    for (let k = 0; k < 18; k++) { const a = -Math.PI / 2 + R.range(-1.5, 1.5), sp = R.range(90, 260); ps.spawn(P.SPARK, R.range(-2, 2), R.range(-2, 2), Math.cos(a) * sp, Math.sin(a) * sp, R.range(0.25, 0.6)); }
    for (let k = 0; k < 5; k++) ps.spawn(P.STAR, R.range(-12, 12), R.range(-14, 8), 0, -10, R.range(0.3, 0.6), WHITE, 2, R.range(0.04, 0.25));
    let t = 0;
    return {
      update(dt) { t += dt; ps.update(dt); lights.update(dt); },
      draw(p) {
        const f = clamp(1 - t / 0.16, 0, 1), r = 4 + 22 * ease.outQuart(clamp(t / 0.3, 0, 1)), ra = clamp(1 - t / 0.35, 0, 1);
        if (ra > 0) { p.ring(0, 0, r, 2, C[6], ra * 0.9); for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + 0.2; p.line(Math.cos(a) * (r - 3), Math.sin(a) * (r - 3), Math.cos(a) * (r + 5), Math.sin(a) * (r + 5), C[7], ra * 0.8); } p.glowRing(0, 0, r, 3, hex("#ffd27a"), 0.25 * ra); }
        if (f > 0) {
          const L = 6 + 16 * f; p.glow(0, 0, 14, WHITE, 0.8 * f);
          p.poly(star(0, 0, 1.5, L, 4, t * 2), WHITE, f); p.poly(star(0, 0, 1, L * 0.55, 4, Math.PI / 4 + t * 2), hex("#fff3b0"), f);
        }
        ps.draw(p, "back"); ps.draw(p, "front"); lights.draw(p);
      },
    };
  },
};

// ใบดาบร้าวแล้วแตก: หันขวาที่ ang 0 · เศษเหล็กกระเด็น ประกาย ฝุ่นเหล็ก
export const brk = {
  meta: { name: "Blade break", size: [150, 120], origin: [60, 66], duration: 1.4, loop: false, fps: 30, options: { palette: STEEL, seed: 5 } },
  create(o) {
    const C = fit(o.palette, 8), R = new Rng(seedOf(o.seed)), floor = () => 30;
    const ps = new Particles({ rng: R, ground: floor, sparks: HOT }), bits = new Bits({ ground: floor }), lights = new Lights();
    const cracks = [0, 1, 2].map(k => bolt(R, 10 + k * 9, -4, 14 + k * 9, 4, { jag: 0.5, depth: 3 }));
    let t = 0, broke = false;
    return {
      update(dt) {
        t += dt; ps.update(dt); bits.update(dt); lights.update(dt);
        if (!broke && t >= 0.22) {
          broke = true; lights.add(22, 0, 40, hex("#ffd27a"), 0.7, 0.3); lights.add(22, 0, 12, WHITE, 1, 0.12);
          for (let k = 0; k < 7; k++) { const a = R.range(-2.6, 0.4), sp = R.range(80, 220); bits.add({ kind: B.CHUNK, x: 8 + k * 5, y: R.range(-2, 2), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, a: R.range(0, TAU), va: R.range(-16, 16), s: R.range(1.6, 3), ramp: STEEL.slice(1, 7), bounce: 0.35, life: R.range(0.8, 1.2) }); }
          for (let k = 0; k < 10; k++) { const a = R.range(0, TAU), sp = R.range(60, 200); bits.add({ kind: B.SHARD, x: 22, y: 0, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, a: R.range(0, TAU), va: R.range(-20, 20), s: R.range(2, 4), c: C[5], bounce: 0.3, life: R.range(0.6, 1) }); }
          for (let k = 0; k < 20; k++) { const a = R.range(0, TAU), sp = R.range(80, 260); ps.spawn(P.SPARK, 22, 0, Math.cos(a) * sp, Math.sin(a) * sp - 40, R.range(0.25, 0.6)); }
        }
      },
      draw(p) {
        if (!broke) {                                 // ใบดาบสั่น ร้าวเรืองแสง
          const sh = Math.sin(t * 90) * 0.8, g = clamp(t / 0.22, 0, 1);
          blade(p, 0, sh, 46, sh, 10, C, { white: t > 0.17, glint: g * 1.4 - 0.2 });
          cracks.forEach((c, k) => { if (g > k * 0.25) p.polyline(c.map(([x, y]) => [x, y + sh]), hex("#ffd27a"), 1); });
          p.glow(22, 0, 18, hex("#ffd27a"), 0.3 * g);
        } else {                                      // เหลือโคนดาบหัก
          const a = clamp(1 - (t - 0.22) / 0.9, 0, 1);
          if (a > 0) blade(p, 0, 0, 10, 1, 10, C, { a, jag: 0.5 });
          p.glow(22, 0, 22, WHITE, 0.6 * clamp(1 - (t - 0.22) / 0.12, 0, 1));
        }
        bits.draw(p); ps.draw(p, "back"); ps.draw(p, "front"); lights.draw(p);
      },
    };
  },
};

// ดาบใหญ่หมุนลอยไปตามทิศ ang 0 ไกล o.len พิกเซล แล้วปักลงพื้น ฝุ่นและประกายตอนปัก
export const gthrow = {
  meta: { name: "Greatsword throw", size: [300, 120], origin: [40, 70], duration: 1.0, loop: false, fps: 30, options: { palette: STEEL, seed: 9, len: 96 } },
  create(o) {
    const C = fit(o.palette, 8), R = new Rng(seedOf(o.seed)), L = clamp(o.len ?? 96, 16, 250), T = 0.12 + L / 900, floor = () => 22;
    const ps = new Particles({ rng: R, ground: floor, sparks: HOT }), lights = new Lights();
    let t = 0, hit = false;
    return {
      update(dt) {
        t += dt; ps.update(dt); lights.update(dt);
        const u = clamp(t / T, 0, 1), x = L * ease.outQuad(u);
        if (!hit && R.next() < dt * 60) ps.spawn(P.STREAK, x - 6, R.range(-6, 6), -R.range(120, 220), 0, 0.15, C[6]);
        if (!hit && u >= 1) {
          hit = true; lights.add(L, 14, 30, hex("#ffd27a"), 0.6, 0.3);
          for (let k = 0; k < 14; k++) { const a = -Math.PI / 2 + R.range(-1.3, 1.3), sp = R.range(70, 200); ps.spawn(P.SPARK, L, 18, Math.cos(a) * sp, Math.sin(a) * sp, R.range(0.25, 0.5)); }
          for (let k = 0; k < 7; k++) ps.spawn(P.DUST, L + R.range(-6, 6), 20, R.range(-50, 50), R.range(-24, -6), R.range(0.5, 0.9), hex("#8a7a5a"), R.range(4, 7));
        }
      },
      draw(p) {
        const u = clamp(t / T, 0, 1), x = L * ease.outQuad(u);
        if (!hit) {
          const spin = t * 26, r = 13;                 // หมุนรอบกลางดาบ ทิ้งวงลมหมุน
          for (let k = 1; k <= 3; k++) p.arc(x, 0, r + 4, 1.4, spin - k * 0.5 - 0.6, spin - k * 0.5, C[6 - k], 0.5 / k);
          p.glowLine(Math.max(0, x - 50), 0, x, 0, 6, C[5], 0.18);
          greatsword(p, x - Math.cos(spin) * r, -Math.sin(spin) * r, spin, C, { len: 30, w: 8 });
        } else {
          const a = clamp(1 - (t - T) / 0.25, 0, 1);  // จังหวะปัก: ดาบตั้งเฉียงลงพื้นแล้วจางให้ภาพดาบปักรับช่วงต่อ
          if (a > 0) greatsword(p, L - 4, -18, 1.35, C, { len: 38, w: 9, a, white: t - T < 0.05 });
          p.glow(L, 16, 18, hex("#ffd27a"), 0.4 * a);
        }
        ps.draw(p, "back"); ps.draw(p, "front"); lights.draw(p);
      },
    };
  },
};

// ดาบใหญ่ปักพื้น (ลูป): ใบจมดินเฉียง ประกายวิ่งบนใบ วงทองเต้นบอกว่าถอนได้ ฝุ่นเล็กที่โคน
export const planted = {
  meta: { name: "Planted greatsword", size: [70, 80], origin: [35, 66], duration: 2, loop: true, fps: 20, options: { palette: STEEL, seed: 11 } },
  create(o) {
    const C = fit(o.palette, 8);
    return {
      draw(p, t) {
        const ph = (t % 2) / 2, pulse = 0.5 + 0.5 * Math.sin(ph * TAU);
        p.glow(0, 0, 14 + pulse * 3, hex("#ffd27a"), 0.18 + 0.14 * pulse); for (let x = -7; x <= 7; x++) p.dot(x, 0, hex("#1a140c"), 1); for (let x = -5; x <= 5; x++) p.dot(x, 1, hex("#1a140c"), 1);
        for (let k = 0; k < 5; k++) { const a = k * 1.25 + 0.4; p.line(Math.cos(a) * 4, 0, Math.cos(a) * 9, Math.sin(a) * 2, hex("#3a2c1a"), 0.7); }   // ดินแตก
        greatsword(p, 6, -42, 1.75, C, { len: 41, w: 9, glint: (ph * 1.8) - 0.4 });
        p.glow(5, -20, 16, hex("#ffd27a"), 0.1 + 0.08 * pulse);
      },
    };
  },
};

// เขี้ยวพิษงับ: เขี้ยวขาวสองคู่หุบเข้าหากัน น้ำพิษสาด ไอพิษ
export const bite = {
  meta: { name: "Venom bite", size: [90, 90], origin: [45, 50], duration: 0.9, loop: false, fps: 30, options: { palette: VENOM, seed: 13 } },
  create(o) {
    const C = fit(o.palette, 8), R = new Rng(seedOf(o.seed)), floor = () => 30;
    const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[6], C[5], C[4]], haze: C[4] }), bits = new Bits({ ground: floor }), lights = new Lights();
    let t = 0, shut = false;
    return {
      update(dt) {
        t += dt; ps.update(dt); bits.update(dt); lights.update(dt);
        if (!shut && t >= 0.1) {
          shut = true; lights.add(0, 0, 26, C[5], 0.6, 0.3);
          for (let k = 0; k < 12; k++) { const a = R.range(0, TAU), sp = R.range(50, 170); bits.add({ kind: B.DRIP, x: 0, y: 0, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 50, c: R.next() < 0.5 ? C[5] : C[4], life: 0.8 }); }
          for (let k = 0; k < 10; k++) { const a = R.range(0, TAU), sp = R.range(60, 180); ps.spawn(P.SPARK, 0, 0, Math.cos(a) * sp, Math.sin(a) * sp, R.range(0.2, 0.4)); }
          for (let k = 0; k < 5; k++) ps.spawn(P.VAPOUR, R.range(-6, 6), R.range(-6, 6), R.range(-25, 25), R.range(-35, -5), R.range(0.5, 0.8), C[4], R.range(4, 7));
        }
      },
      draw(p) {
        const c = ease.inQuad(clamp(t / 0.1, 0, 1)), open = 14 * (1 - c), fade = clamp(1 - (t - 0.25) / 0.35, 0, 1);
        if (fade > 0) for (const sx of [-7, 7]) {     // เขี้ยวโค้งคู่บนลง คู่ล่างขึ้น มีขอบเข้มและแสงที่สัน
          for (const dn of [1, -1]) {
            const by = dn > 0 ? -open - 13 : open + 12, ty = dn > 0 ? -open + 3 : open - 2, hw = dn > 0 ? 3.2 : 2.6, bend = sx < 0 ? 2.2 : -2.2;
            const pts = [[sx - hw, by], [sx + hw, by], [sx + hw * 0.6 + bend * 0.5, (by + ty) / 2], [sx + bend, ty], [sx - hw * 0.4 + bend * 0.4, (by + ty) / 2]];
            p.poly(pts.map(([x, y]) => [x + (x < sx + bend * 0.5 ? -0.7 : 0.7), y + (y === ty ? dn * 0.8 : 0)]), C[1], fade);
            p.poly(pts, c > 0.95 ? WHITE : hex("#efe8d2"), fade);
            p.line(sx - hw * 0.4, by, sx + bend * 0.7, ty - dn * 2, WHITE, fade * 0.8);
            p.dot(sx + bend, ty, C[6], fade); p.glow(sx + bend, ty, 3, C[5], 0.4 * fade);
          }
        }
        if (shut) { const g = clamp(1 - (t - 0.1) / 0.3, 0, 1); p.glow(0, 0, 16, C[5], 0.5 * g); p.ring(0, 0, 4 + 14 * (1 - g), 1, C[5], g); }
        bits.draw(p); ps.draw(p, "back"); ps.draw(p, "front"); lights.draw(p);
      },
    };
  },
};

// สายฟ้าพิษอัมพาต (ลูป): สายฟ้าเขียวเหลืองกระตุกรอบตัว เปลี่ยนรูปทุก 0.07 วินาที ประกายแตกเป็นระยะ
export const para = {
  meta: { name: "Venom paralysis", size: [60, 70], origin: [30, 50], duration: 1.2, loop: true, fps: 20, options: { palette: VENOM, seed: 17 } },
  create(o) {
    const C = fit(o.palette, 8), R = new Rng(o.seed);
    let t = 0, k0 = -1, arcs = [];
    return {
      update(dt) { t += dt; },
      draw(p) {
        const k = Math.floor(t / 0.07);
        if (k !== k0) {
          k0 = k; arcs = [];
          for (let i = 0; i < 4; i++) { const x0 = R.range(-11, 11), y0 = R.range(-26, -2), a = R.range(0, TAU), l = R.range(8, 15); arcs.push(bolt(R, x0, y0, x0 + Math.cos(a) * l, y0 + Math.sin(a) * l, { jag: 0.4, depth: 3 })); }
        }
        p.glow(0, -13, 18, C[4], 0.18 + 0.06 * Math.sin(t * 20));
        arcs.forEach((a, i) => { p.polyline(a, i ? C[5] : hex("#f4ff8a"), 1); p.glowLine(a[0][0], a[0][1], a[a.length - 1][0], a[a.length - 1][1], 3, C[5], 0.12); });
        if (k % 5 === 0) { const a = arcs[0][arcs[0].length >> 1]; p.dot(a[0], a[1], WHITE, 1); p.glow(a[0], a[1], 4, WHITE, 0.5); }
      },
    };
  },
};

// ---------- มีดสังหารอัศวิน ----------
//   crack1/crack2 = รอยแยกส้มเรืองบนตัวศัตรู (ลูป) · armbrk = แผ่นเกราะระเบิดหลุด · exposed = เกราะแตกอยู่ (ลูป)
//   pierce = รอยแทงแหลม (หันตามทิศ) · slip = เงาลอดผ่าน (หันตามทิศ ทิ้งไว้ด้านหลัง) · kkill/kkillx = แทงทะลุ / แทงทะลุใส่เกราะแตก
const EMBER = hex("#ff8a2a"), EMBER2 = hex("#ffc94a"), PALE = hex("#fff3b0"), SOOT = hex("#2a0e04");
const crackMod = n => ({
  meta: { name: `Armor gap ${n}`, size: [50, 50], origin: [25, 40], duration: 1.2, loop: true, fps: 20, options: { seed: 21 } },
  create() {
    const R = new Rng(21), L = [[-8, -25, 3, -9], [7, -23, -2, -6]].slice(0, n).map(([a, b, c, d]) => bolt(R, a, b, c, d, { jag: 0.6, depth: 3 }));
    let t = 0;
    return {
      update(dt) { t += dt; },
      draw(p) {
        const pu = 0.6 + 0.4 * Math.sin(t * TAU / 0.6);
        for (const c of L) {
          p.polyline(c.map(([x, y]) => [x + 1, y + 1]), SOOT, 0.8); p.polyline(c, EMBER, 1); p.polyline(c, PALE, 0.55 * pu);
          const m = c[c.length >> 1]; p.glow(m[0], m[1], 7, EMBER, 0.3 * pu); p.dot(c[0][0], c[0][1], EMBER2, 1);
        }
      },
    };
  },
});
export const crack1 = crackMod(1), crack2 = crackMod(2);

// เกราะแตก: วาบส้ม วงกระแทก แผ่นเกราะเทาเงินหมุนกระเด็นรอบตัว ประกายไฟ
export const armbrk = {
  meta: { name: "Armor shatter", size: [130, 110], origin: [65, 70], duration: 1.3, loop: false, fps: 30, options: { palette: STEEL, seed: 23 } },
  create(o) {
    const C = fit(o.palette, 8), R = new Rng(seedOf(o.seed)), floor = () => 30;
    const ps = new Particles({ rng: R, ground: floor, sparks: HOT }), bits = new Bits({ ground: floor }), lights = new Lights();
    lights.add(0, -12, 44, EMBER, 0.8, 0.4); lights.add(0, -12, 14, WHITE, 1, 0.12);
    const plates = Array.from({ length: 8 }, (_, k) => { const a = -Math.PI / 2 + (k - 3.5) * 0.48 + R.range(-0.15, 0.15), sp = R.range(110, 210); return { x: Math.cos(a) * 4, y: -12 + Math.sin(a) * 5, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 50, r: R.range(0, TAU), vr: R.range(-12, 12), w: R.range(4, 6.5), h: R.range(2.5, 4), life: R.range(0.85, 1.2) }; });
    for (let k = 0; k < 8; k++) { const a = R.range(0, TAU), sp = R.range(70, 180); bits.add({ kind: B.SHARD, x: 0, y: -12, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 50, a: R.range(0, TAU), va: R.range(-20, 20), s: R.range(1.6, 3), c: C[6], bounce: 0.3, life: R.range(0.5, 0.9) }); }
    for (let k = 0; k < 22; k++) { const a = R.range(0, TAU), sp = R.range(90, 260); ps.spawn(P.SPARK, 0, -12, Math.cos(a) * sp, Math.sin(a) * sp - 30, R.range(0.25, 0.6)); }
    for (let k = 0; k < 4; k++) ps.spawn(P.DUST, R.range(-8, 8), 26, R.range(-40, 40), R.range(-20, -4), R.range(0.5, 0.8), hex("#6a6470"), R.range(4, 6));
    let t = 0;
    return {
      update(dt) {
        t += dt; ps.update(dt); bits.update(dt); lights.update(dt);
        for (const q of plates) { q.vy += 420 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vr * dt; if (q.y > 28) { q.y = 28; q.vy *= -0.3; q.vx *= 0.6; q.vr *= 0.5; } }
      },
      draw(p) {
        for (const q of plates) {                     // แผ่นเกราะ: ขอบเข้ม หน้าเทาเงิน แสงขอบบน หมุดทอง
          const a = clamp((q.life - t) / 0.3, 0, 1); if (a <= 0) continue;
          const c = Math.cos(q.r), sn = Math.sin(q.r), P = (u, v) => [q.x + u * c - v * sn, q.y + u * sn + v * c], W = q.w, Hh = q.h;
          p.poly([P(-W - 0.8, -Hh - 0.8), P(W + 0.8, -Hh - 0.8), P(W + 0.8, Hh + 0.8), P(-W - 0.8, Hh + 0.8)], C[1], a);
          p.poly([P(-W, -Hh), P(W, -Hh), P(W, Hh), P(-W, Hh)], C[4], a); p.poly([P(-W, -Hh), P(W, -Hh), P(W, -Hh * 0.2), P(-W, -Hh * 0.2)], C[6], a);
          const [rx, ry] = P(W * 0.6, Hh * 0.4); p.dot(rx, ry, GOLD, a);
        }
        const f = clamp(1 - t / 0.12, 0, 1), r = 6 + 30 * ease.outQuart(clamp(t / 0.35, 0, 1)), ra = clamp(1 - t / 0.4, 0, 1);
        if (f > 0) { p.glow(0, -12, 22, WHITE, 0.9 * f); p.poly(star(0, -12, 2, 10 + 14 * f, 8, 0.2), PALE, f); }
        if (ra > 0) { p.ring(0, -12, r, 2.5, EMBER, ra); p.ring(0, -12, r - 3, 1, PALE, ra * 0.7); p.glowRing(0, -12, r, 4, EMBER, 0.3 * ra); }
        bits.draw(p); ps.draw(p, "back"); ps.draw(p, "front"); lights.draw(p);
      },
    };
  },
};

// เกราะแตกอยู่ (ลูป): วงส้มเต้นที่เท้า ถ่านไฟลอยขึ้นช้า ๆ
export const exposed = {
  meta: { name: "Armor exposed", size: [60, 60], origin: [30, 46], duration: 1.5, loop: true, fps: 20, options: { seed: 29 } },
  create() {
    const R = new Rng(29), motes = Array.from({ length: 6 }, (_, i) => ({ x: R.range(-10, 10), o: i / 6, s: R.range(16, 28) }));
    let t = 0;
    return {
      update(dt) { t += dt; },
      draw(p) {
        const ph = (t % 1.5) / 1.5, pu = 0.5 + 0.5 * Math.sin(ph * TAU * 2);
        for (let k = 0; k < 40; k++) { const a = k * TAU / 40; p.dot(Math.cos(a) * (11 + pu), Math.sin(a) * (4 + pu * 0.4), k % 4 ? EMBER : PALE, 0.55 + 0.35 * pu); }
        p.glow(0, 0, 14, EMBER, 0.12 + 0.1 * pu);
        for (const m of motes) { const u = (ph + m.o) % 1, y = -u * m.s - 4, a = Math.sin(u * Math.PI); p.dot(m.x + Math.sin((u + m.o) * TAU) * 1.5, y, u < 0.5 ? EMBER2 : EMBER, a); if (u < 0.3) p.glow(m.x, y, 3, EMBER, 0.3 * a); }
      },
    };
  },
};

// รอยแทงแหลม: เส้นแทงพุ่งออกขวาเร็ว ปลายแหลมขาว ดาววาบตรงปลาย เส้นความเร็ว
export const pierce = {
  meta: { name: "Gap pierce", size: [90, 50], origin: [10, 25], duration: 0.45, loop: false, fps: 30, options: { palette: STEEL, seed: 31 } },
  create(o) {
    const C = fit(o.palette, 8), R = new Rng(seedOf(o.seed)), ps = new Particles({ rng: R, sparks: HOT }), L = 34;
    let t = 0, tip = false;
    return {
      update(dt) {
        t += dt; ps.update(dt);
        if (!tip && t >= 0.06) { tip = true; for (let k = 0; k < 9; k++) { const a = R.range(-0.9, 0.9), sp = R.range(80, 200); ps.spawn(P.SPARK, L, 0, Math.cos(a) * sp, Math.sin(a) * sp, R.range(0.15, 0.35)); } }
      },
      draw(p) {
        const u = ease.outExpo(clamp(t / 0.06, 0, 1)), x = L * u, fa = clamp(1 - (t - 0.1) / 0.25, 0, 1);
        if (fa > 0) {
          p.glowLine(0, 0, x, 0, 4, C[5], 0.25 * fa);
          p.tri(2, -1.6, 2, 1.6, x, 0, C[4], fa); p.tri(4, -0.8, 4, 0.8, x + 2, 0, t < 0.12 ? WHITE : C[6], fa);
          for (const dy of [-5, 5]) p.line(x * 0.2, dy, x * 0.75, dy * 0.6, C[5], 0.5 * fa);
        }
        if (tip) { const g = clamp(1 - (t - 0.06) / 0.16, 0, 1); if (g > 0) { p.poly(star(L, 0, 1, 4 + 9 * g, 4, 0), WHITE, g); p.glow(L, 0, 10, EMBER2, 0.6 * g); } }
        ps.draw(p, "back"); ps.draw(p, "front");
      },
    };
  },
};

// เงาลอดผ่าน: เงาร่างเตี้ยลอด 3 เงาไล่จางไปทางซ้าย (ด้านหลัง) เส้นลมยาว ฝุ่นที่พื้น
export const slip = {
  meta: { name: "Low slip", size: [110, 60], origin: [90, 36], duration: 0.55, loop: false, fps: 30, options: { palette: STEEL, seed: 37 } },
  create(o) {
    const C = fit(o.palette, 8), R = new Rng(seedOf(o.seed)), ps = new Particles({ rng: R, ground: () => 10 });
    for (let k = 0; k < 6; k++) ps.spawn(P.DUST, -R.range(0, 60), 8, -R.range(10, 40), R.range(-14, -4), R.range(0.35, 0.55), hex("#6a5a44"), R.range(3, 5));
    const lines = Array.from({ length: 5 }, () => ({ y: R.range(-14, 6), l: R.range(30, 60), x: -R.range(0, 20) }));
    let t = 0;
    return {
      update(dt) { t += dt; ps.update(dt); },
      draw(p) {
        const fa = clamp(1 - t / 0.45, 0, 1);
        for (let k = 3; k >= 1; k--) {                       // เงาย่อตัว: หัว ลำตัวเอียง มีดชี้หน้า
          const x = -(k - 1) * 16 - 2, a = t < 0.42 - k * 0.1 ? 1 : 0, sh = C[5 - k];   // เงาทึบ ไม่ใช้ความโปร่ง (โปร่งแล้วเป็นตาราง) · เงาไกลหายก่อน
          if (a <= 0) continue;
          p.disc(x + 2, -14, 3.8, C[1], a); p.poly([[x - 7, -12], [x + 5, -13], [x + 7, -1], [x - 5, 3]], C[1], a);
          p.disc(x + 2, -14, 3, sh, a); p.poly([[x - 6, -11], [x + 4, -12], [x + 6, -2], [x - 4, 2]], sh, a); p.line(x - 5, -11, x + 4, -12, C[6], a);
          p.line(x + 6, -6, x + 15, -7, C[7], a); p.glow(x + 2, -8, 8, C[5], 0.25 / k);
        }
        for (const L of lines) p.line(L.x, L.y, L.x - L.l * fa, L.y, C[5], 1);
        p.glowLine(-50, -6, 0, -6, 5, C[5], 0.2 * fa);
        ps.draw(p, "back"); ps.draw(p, "front");
      },
    };
  },
};

// แทงทะลุ: ก้าวพุ่ง เส้นแทงยาวทะลุไปด้านหลังเป้า (เป้าห่าง ~10 พิกเซลจากจุดเกิด) · x = ใส่เกราะแตก กากบาทแสงส้มระเบิด
const killMod = big => ({
  meta: { name: big ? "Knight kill (exposed)" : "Knight kill", size: [160, 100], origin: [30, 50], duration: big ? 1.1 : 0.8, loop: false, fps: 30, options: { palette: STEEL, seed: 41 } },
  create(o) {
    const C = fit(o.palette, 8), R = new Rng(seedOf(o.seed)), ps = new Particles({ rng: R, sparks: HOT }), lights = new Lights(), H = 14, L = 92;
    let t = 0, hit = false;
    return {
      update(dt) {
        t += dt; ps.update(dt); lights.update(dt);
        if (!hit && t >= 0.05) {
          hit = true; lights.add(H, 0, big ? 60 : 34, big ? EMBER : PALE, 0.8, big ? 0.5 : 0.3); lights.add(H, 0, 14, WHITE, 1, 0.12);
          for (let k = 0; k < (big ? 34 : 16); k++) { const a = R.range(-0.7, 0.7) + (R.next() < 0.25 ? Math.PI : 0), sp = R.range(100, big ? 320 : 220); ps.spawn(P.SPARK, H, 0, Math.cos(a) * sp, Math.sin(a) * sp, R.range(0.2, 0.55)); }
          if (big) for (let k = 0; k < 6; k++) ps.spawn(P.STAR, H + R.range(-18, 18), R.range(-18, 18), 0, -8, R.range(0.3, 0.6), WHITE, 2, R.range(0.05, 0.3));
        }
      },
      draw(p) {
        const u = ease.outExpo(clamp(t / 0.07, 0, 1)), x = -10 + (L + 10) * u, fa = clamp(1 - (t - 0.12) / 0.4, 0, 1);
        if (fa > 0) {
          const w = 3 * fa + 1;
          p.glowLine(-10, 0, x, 0, 8, big ? EMBER : C[5], 0.35 * fa);
          p.poly([[-10, -w * 0.5], [x - 10, -w], [x, 0], [x - 10, w], [-10, w * 0.5]], C[5], fa);
          p.line(-8, 0, x - 2, 0, t < 0.14 ? WHITE : C[7], fa);
          for (let k = 0; k < 4; k++) { const y = (k - 1.5) * 7; p.line(-30 + k * 6, y, -30 + k * 6 + 40 * fa, y * 0.5, C[5], 0.4 * fa); }
        }
        if (hit) {
          const g = clamp(1 - (t - 0.05) / (big ? 0.5 : 0.25), 0, 1);
          if (g > 0) {
            p.glow(H, 0, big ? 26 : 14, WHITE, 0.7 * g);
            if (big) { const s = 10 + 34 * ease.outQuart(1 - g); for (const a of [Math.PI / 4, -Math.PI / 4]) { p.beam(H - Math.cos(a) * s, -Math.sin(a) * s, H + Math.cos(a) * s, Math.sin(a) * s, 5 * g + 1, EMBER, g); p.line(H - Math.cos(a) * s * 0.9, -Math.sin(a) * s * 0.9, H + Math.cos(a) * s * 0.9, Math.sin(a) * s * 0.9, PALE, g); } p.ring(H, 0, s * 0.8, 2, EMBER2, g * 0.8); }
            else p.poly(star(H, 0, 1.5, 6 + 12 * g, 4, 0), WHITE, g);
          }
        }
        ps.draw(p, "back"); ps.draw(p, "front"); lights.draw(p);
      },
    };
  },
});
export const kkill = killMod(false), kkillx = killMod(true);

// ---------- มีดบารูกา (เอลฟ์น้ำแข็ง) ----------
//   icecut = ฟันไขว้น้ำแข็ง (หันตามทิศ) · frostblink = หายตัว/โผล่เป็นละอองหิมะ · icewhirl = วงมีดน้ำแข็งหมุนรอบตัว
//   rime = เกล็ดน้ำแข็งเกาะเท้าศัตรูที่หนาวสั่น (ลูป) · elfspd = ลมหิมะพันรอบตัวตอนความเร็วเอลฟ์เต็ม (ลูป)
const ICE = ["#081626", "#12304e", "#1f5a86", "#3a8cc0", "#6cc0e8", "#a8e4fa", "#dcf6ff", "#ffffff"];
const ICEI = ICE.map(hex), FROSTG = hex("#8fe0ff");

// เสี้ยวพระจันทร์ทึบ: วงโค้งรัศมี r จากมุม a0 ถึง a1 หนาสุด w กลางเส้น ปลายแหลม · ชั้นสี เข้ม→สว่าง แล้วขอบคมขาว
function crescent(p, cx, cy, r, a0, a1, w, cols, al) {
  const n = 18, band = (w0, w1, c) => { const out = [], inn = []; for (let i = 0; i <= n; i++) { const u = i / n, a = a0 + (a1 - a0) * u, s = Math.sin(Math.PI * u); out.push([cx + Math.cos(a) * (r - w0 * s), cy + Math.sin(a) * (r - w0 * s)]); inn.push([cx + Math.cos(a) * (r - w1 * s), cy + Math.sin(a) * (r - w1 * s)]); } p.poly(out.concat(inn.reverse()), c, al); };
  band(-0.6, w, cols[3]); band(-0.3, w * 0.65, cols[2]); band(0, w * 0.35, cols[1]);
  const edge = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; edge.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } p.polyline(edge, cols[0], al);
}

export const icecut = {
  meta: { name: "Frost cross-cut", size: [80, 70], origin: [24, 35], duration: 0.6, loop: false, fps: 30, options: { seed: 43 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), floor = () => 26, ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, ICEI[6], ICEI[5]] }), bits = new Bits({ ground: floor }), lights = new Lights();
    lights.add(14, 0, 30, FROSTG, 0.5, 0.3);
    for (let k = 0; k < 8; k++) { const a = R.range(-1.2, 1.2), sp = R.range(70, 190); bits.add({ kind: B.SHARD, x: 16, y: R.range(-4, 4), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, a: R.range(0, TAU), va: R.range(-18, 18), s: R.range(1.6, 3.2), c: R.next() < 0.5 ? ICEI[6] : ICEI[5], bounce: 0.3, life: R.range(0.4, 0.6) }); }
    for (let k = 0; k < 10; k++) { const a = R.range(-1.4, 1.4), sp = R.range(60, 160); ps.spawn(P.SPARK, 16, 0, Math.cos(a) * sp, Math.sin(a) * sp, R.range(0.15, 0.35)); }
    for (let k = 0; k < 4; k++) ps.spawn(P.VAPOUR, 14 + R.range(-6, 6), R.range(-6, 6), R.range(-10, 20), R.range(-20, -4), R.range(0.4, 0.6), ICEI[5], R.range(4, 6));
    let t = 0;
    return {
      update(dt) { t += dt; ps.update(dt); bits.update(dt); lights.update(dt); },
      draw(p) {
        const cols = [ICEI[7], ICEI[6], ICEI[5], ICEI[4]];
        for (const [d, rot, cy] of [[0, 0.55, -5], [0.07, -0.55, 5]]) {   // สองเสี้ยวเอียงสวนกันเป็นกากบาท ห่างกัน 0.07 วินาที
          const u = clamp((t - d) / 0.08, 0, 1), fa = clamp(1 - (t - d - 0.1) / 0.25, 0, 1); if (u <= 0 || fa <= 0) continue;
          const a0 = rot - 1.0 * Math.sign(rot), a1 = a0 + (rot > 0 ? 2.0 : -2.0) * ease.outQuart(u);
          crescent(p, -4, cy, 22, a0, a1, 7 * fa + 1, cols, fa);
          p.glowLine(-4 + Math.cos(a0) * 22, cy + Math.sin(a0) * 22, -4 + Math.cos(a1) * 22, cy + Math.sin(a1) * 22, 5, FROSTG, 0.2 * fa);
        }
        const g = clamp(1 - (t - 0.05) / 0.15, 0, 1); if (g > 0 && t > 0.05) p.poly(star(16, 0, 1, 4 + 8 * g, 6, 0.3), WHITE, g);
        bits.draw(p); ps.draw(p, "back"); ps.draw(p, "front"); lights.draw(p);
      },
    };
  },
};

// หายตัว/โผล่: ผลึกน้ำแข็งหกแฉกวาบ วงหิมะขยาย ละอองหิมะพุ่งขึ้นแล้วร่วงช้า ๆ
export const frostblink = {
  meta: { name: "Frost blink", size: [80, 80], origin: [40, 56], duration: 0.9, loop: false, fps: 30, options: { seed: 47 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = new Particles({ rng: R, ground: () => 20, sparks: [WHITE, ICEI[6]] }), lights = new Lights();
    lights.add(0, -12, 30, FROSTG, 0.6, 0.35);
    const flakes = Array.from({ length: 14 }, () => ({ x: R.range(-4, 4), y: R.range(-20, -4), vx: R.range(-50, 50), vy: R.range(-90, -30), w: R.range(0, TAU), s: R.range(1, 2) }));
    for (let k = 0; k < 6; k++) ps.spawn(P.VAPOUR, R.range(-6, 6), R.range(-14, 2), R.range(-20, 20), R.range(-18, -4), R.range(0.45, 0.7), ICEI[6], R.range(5, 8));
    let t = 0;
    return {
      update(dt) { t += dt; ps.update(dt); lights.update(dt); for (const f of flakes) { f.vx *= 1 - 2.5 * dt; f.vy = f.vy * (1 - 3 * dt) + 22 * dt; f.x += (f.vx + Math.sin(t * 6 + f.w) * 8) * dt; f.y += f.vy * dt; } },
      draw(p) {
        const f = clamp(1 - t / 0.14, 0, 1), r = 4 + 18 * ease.outQuart(clamp(t / 0.35, 0, 1)), ra = clamp(1 - t / 0.45, 0, 1);
        if (f > 0) { p.glow(0, -12, 16, WHITE, 0.8 * f); for (let k = 0; k < 6; k++) { const a = k * TAU / 6; p.line(0, -12, Math.cos(a) * 12 * (0.5 + f), -12 + Math.sin(a) * 12 * (0.5 + f), k % 2 ? ICEI[6] : WHITE, f); } }
        if (ra > 0) for (let k = 0; k < 36; k++) { const a = k * TAU / 36; p.dot(Math.cos(a) * r, 6 + Math.sin(a) * r * 0.35, k % 3 ? ICEI[6] : WHITE, ra); }
        for (const q of flakes) { const al = clamp(1 - (t - 0.4) / 0.5, 0, 1); if (al <= 0) continue; p.dot(q.x, q.y, WHITE, al); if (q.s > 1.5) { p.dot(q.x - 1, q.y, ICEI[6], al * 0.8); p.dot(q.x + 1, q.y, ICEI[6], al * 0.8); p.dot(q.x, q.y - 1, ICEI[6], al * 0.8); p.dot(q.x, q.y + 1, ICEI[6], al * 0.8); } }
        ps.draw(p, "back"); ps.draw(p, "front"); lights.draw(p);
      },
    };
  },
};

// วงมีดน้ำแข็งหมุน: มีดหกเล่มโคจรรอบตัว ทิ้งวงลมหนาว เกล็ดกระจายออกนอกวง (r ~ 40 พิกเซล)
export const icewhirl = {
  meta: { name: "Elf blade whirl", size: [120, 90], origin: [60, 50], duration: 0.7, loop: false, fps: 30, options: { seed: 53 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = new Particles({ rng: R, ground: () => 34, sparks: [WHITE, ICEI[6], ICEI[5]] }), lights = new Lights();
    lights.add(0, -6, 46, FROSTG, 0.5, 0.45);
    for (let k = 0; k < 18; k++) { const a = R.range(0, TAU), sp = R.range(80, 170); ps.spawn(P.SPARK, Math.cos(a) * 30, -6 + Math.sin(a) * 14, Math.cos(a) * sp, Math.sin(a) * sp * 0.5 - 20, R.range(0.25, 0.5)); }
    let t = 0;
    return {
      update(dt) { t += dt; ps.update(dt); lights.update(dt); },
      draw(p) {
        const u = ease.outQuad(clamp(t / 0.4, 0, 1)), spin = u * TAU * 1.25, fa = clamp(1 - (t - 0.35) / 0.3, 0, 1), rx = 14 + 26 * ease.outQuart(clamp(t / 0.15, 0, 1)), ry = rx * 0.45;
        if (fa <= 0) { ps.draw(p, "back"); ps.draw(p, "front"); return; }
        for (let k = 0; k < 3; k++) { const c = [ICEI[6], ICEI[5], ICEI[4]][k]; for (let i = 0; i < 24; i++) { const a = spin - k * 0.35 - i * 0.06; p.dot(Math.cos(a) * rx, -6 + Math.sin(a) * ry, c, fa * (1 - i / 24) * (1 - k * 0.25)); } }
        p.glowRing(0, -6, rx * 0.8, 4, FROSTG, 0.12 * fa);
        for (let k = 0; k < 6; k++) {                    // มีดชี้ตามแนวหมุน
          const a = spin + k * TAU / 6, x = Math.cos(a) * rx, y = -6 + Math.sin(a) * ry, tx = x - Math.sin(a) * 13, ty = y + Math.cos(a) * 6, nx = (ty - y) / 14, ny = -(tx - x) / 14;
          p.poly([[x + nx * 2.6, y + ny * 2.6], [tx, ty], [x - nx * 2.6, y - ny * 2.6]], ICEI[1], fa); p.poly([[x + nx * 1.8, y + ny * 1.8], [tx, ty], [x - nx * 1.8, y - ny * 1.8]], ICEI[5], fa);
          p.line(x, y, tx, ty, ICEI[7], fa); p.disc(x, y, 1.4, hex("#4a3a6a"), fa); p.glow(tx, ty, 3, WHITE, 0.4 * fa);
        }
        ps.draw(p, "back"); ps.draw(p, "front"); lights.draw(p);
      },
    };
  },
};

// หนาวสั่น (ลูป): ผลึกน้ำแข็งแหลมเกาะรอบเท้า เกล็ดหิมะร่วงช้า ๆ รอบตัว ไอเย็นจาง ๆ
export const rime = {
  meta: { name: "Rime chill", size: [50, 56], origin: [25, 44], duration: 1.6, loop: true, fps: 20, options: { seed: 59 } },
  create() {
    const R = new Rng(59), spikes = Array.from({ length: 7 }, (_, i) => ({ x: -10 + i * 3.3 + R.range(-1, 1), h: R.range(3, 7), l: R.range(-0.5, 0.5) })), flakes = Array.from({ length: 5 }, (_, i) => ({ x: R.range(-10, 10), o: i / 5 }));
    let t = 0;
    return {
      update(dt) { t += dt; },
      draw(p) {
        const ph = (t % 1.6) / 1.6;
        p.glow(0, -2, 12, FROSTG, 0.14);
        for (const s of spikes) { p.tri(s.x - 1.5, 1, s.x + 1.5, 1, s.x + s.l * s.h, 1 - s.h, ICEI[4], 0.95); p.line(s.x - 0.5, 1, s.x + s.l * s.h, 1 - s.h, ICEI[6], 0.95); }
        for (let x = -11; x <= 11; x++) p.dot(x, 1, x % 3 ? ICEI[5] : WHITE, 0.8);
        for (const f of flakes) { const u = (ph + f.o) % 1, y = -28 + u * 28, a = Math.sin(u * Math.PI); p.dot(f.x + Math.sin((u + f.o) * TAU) * 2, y, WHITE, a); }
      },
    };
  },
};

// ความเร็วเอลฟ์เต็ม (ลูป): เส้นลมหิมะพันรอบตัวเป็นเกลียว ประกายเกล็ดวิบวับ
export const elfspd = {
  meta: { name: "Elf speed aura", size: [56, 64], origin: [28, 50], duration: 1.0, loop: true, fps: 20, options: { seed: 61 } },
  create() {
    let t = 0;
    return {
      update(dt) { t += dt; },
      draw(p) {
        const ph = (t % 1) * TAU;
        for (let k = 0; k < 2; k++) {
          for (let i = 0; i < 26; i++) { const a = ph * 2 + k * Math.PI - i * 0.12, y = -2 - k * 10 - i * 0.7, x = Math.cos(a) * 12; if (Math.sin(a) < -0.35) continue; const c = i < 5 ? WHITE : i < 14 ? ICEI[6] : ICEI[5]; p.dot(x, y, c, 1); p.dot(x, y - 1, c, 0.7); }
        }
        for (let k = 0; k < 4; k++) { const a = ph + k * 2.1, x = Math.cos(a * 1.3) * 9, y = -6 - k * 7; if (Math.sin(ph * 3 + k * 1.7) > 0.3) p.poly(star(x, y, 0.5, 2.5, 4, 0), WHITE, 1); }
      },
    };
  },
};

// ---------- มีดคู่ราชาปีศาจ ----------
//   dxcut = กากบาทแดงดำสองเส้น (หันตามทิศ) · dfang = รอยพุ่งเขี้ยวปีศาจ (หันตามทิศ ทิ้งไว้ด้านหลัง) · dflame = วงเพลิงทมิฬรอบตัว
//   dxecho = เงามีดปีศาจฟันซ้ำบนเป้า · dxburst = กากบาทยักษ์ "สองเป็นหนึ่ง" · dburn = เพลิงดำไหม้ตัวศัตรู (ลูป) · dtwin = มีดคู่ลอยวนรอบตัว (ลูป)
const DEMON = ["#0a0206", "#2a0610", "#5a0c1c", "#9a1426", "#d82a3a", "#ff6a5a", "#ffc0a8", "#ffffff"].map(hex);
const VOID = hex("#1a0820"), VIOL = hex("#5a2a7a"), RED = DEMON[4];

// รอยฟันตรงแหลมสองหัว: จาก (x0,y0) ไป (x1,y1) หนา w · ขอบดำ แกนแดง เส้นสว่างกลาง
function slashLine(p, x0, y0, x1, y1, w, al, core = DEMON[6]) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  p.poly([[x0, y0], [mx + nx * (w + 1.2), my + ny * (w + 1.2)], [x1, y1], [mx - nx * (w + 1.2), my - ny * (w + 1.2)]], DEMON[1], al);
  p.poly([[x0, y0], [mx + nx * w, my + ny * w], [x1, y1], [mx - nx * w, my - ny * w]], RED, al);
  p.poly([[x0 + dx * 0.1, y0 + dy * 0.1], [mx + nx * w * 0.4, my + ny * w * 0.4], [x1 - dx * 0.1, y1 - dy * 0.1], [mx - nx * w * 0.4, my - ny * w * 0.4]], core, al);
}

export const dxcut = {
  meta: { name: "Demon twin cross", size: [80, 70], origin: [20, 35], duration: 0.55, loop: false, fps: 30, options: { seed: 67 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = new Particles({ rng: R, sparks: [WHITE, DEMON[6], DEMON[5], DEMON[4]] }), lights = new Lights();
    lights.add(20, 0, 30, RED, 0.6, 0.3);
    for (let k = 0; k < 14; k++) { const a = R.range(-1.3, 1.3), sp = R.range(70, 200); ps.spawn(P.SPARK, 20, 0, Math.cos(a) * sp, Math.sin(a) * sp, R.range(0.15, 0.4)); }
    for (let k = 0; k < 4; k++) ps.spawn(P.VAPOUR, 20 + R.range(-6, 6), R.range(-6, 6), R.range(-10, 20), R.range(-20, -4), R.range(0.35, 0.55), VIOL, R.range(4, 6));
    let t = 0;
    return {
      update(dt) { t += dt; ps.update(dt); lights.update(dt); },
      draw(p) {
        for (const [d, s] of [[0, 1], [0.06, -1]]) {      // เล่มซ้ายแล้วเล่มขวา ไขว้เป็นกากบาท
          const u = ease.outExpo(clamp((t - d) / 0.06, 0, 1)), fa = clamp(1 - (t - d - 0.08) / 0.22, 0, 1); if (u <= 0 || fa <= 0) continue;
          const x0 = 4, y0 = -18 * s, x1 = 4 + 34 * u, y1 = y0 + 36 * s * u;
          slashLine(p, x0, y0, x1, y1, 4.5 * fa + 0.5, fa, t - d < 0.1 ? WHITE : DEMON[6]);
          p.glowLine(x0, y0, x1, y1, 5, RED, 0.25 * fa);
        }
        const g = clamp(1 - (t - 0.06) / 0.18, 0, 1); if (t > 0.06 && g > 0) { p.glow(21, 0, 12, DEMON[5], 0.7 * g); p.poly(star(21, 0, 1, 4 + 8 * g, 4, Math.PI / 4), WHITE, g); }
        ps.draw(p, "back"); ps.draw(p, "front"); lights.draw(p);
      },
    };
  },
};

// พุ่งเขี้ยวปีศาจ: แถบแดงดำยาวจากด้านหลังถึงจุดจบ ปลายเป็นเขี้ยวคู่ ถ่านแดงปลิวตาม
export const dfang = {
  meta: { name: "Demon fang dash", size: [120, 60], origin: [96, 32], duration: 0.6, loop: false, fps: 30, options: { seed: 71 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = new Particles({ rng: R, sparks: [DEMON[6], DEMON[5], DEMON[4]] });
    for (let k = 0; k < 16; k++) ps.spawn(P.SPARK, -R.range(0, 70), R.range(-6, 6), -R.range(20, 80), R.range(-40, 10), R.range(0.25, 0.5));
    for (let k = 0; k < 5; k++) ps.spawn(P.VAPOUR, -R.range(0, 60), R.range(-4, 4), -R.range(5, 25), R.range(-15, -4), R.range(0.35, 0.55), VIOL, R.range(4, 7));
    let t = 0;
    return {
      update(dt) { t += dt; ps.update(dt); },
      draw(p) {
        const fa = clamp(1 - (t - 0.06) / 0.35, 0, 1), L = 74 * (0.4 + 0.6 * ease.outExpo(clamp(t / 0.08, 0, 1)));
        if (fa > 0) {
          for (const s of [-1, 1]) slashLine(p, -L, s * 2, 14, s * 3.5, 3 * fa + 0.6, fa);
          p.glowLine(-L, 0, 14, 0, 7, RED, 0.25 * fa);
          for (const s of [-1, 1]) p.tri(10, s * 1, 10, s * 7, 20, s * 2, t < 0.12 ? WHITE : DEMON[6], fa);   // เขี้ยวคู่ที่ปลาย
        }
        ps.draw(p, "back"); ps.draw(p, "front");
      },
    };
  },
};

// เปลวไฟดำหนึ่งลิ้น: โคน (x,y) สูง h · ขอบแดง ไส้ดำม่วง
function darkTongue(p, x, y, h, w, sway, al) {
  const tip = [x + sway, y - h];
  p.poly([[x - w, y], [x - w * 0.5 + sway * 0.4, y - h * 0.55], tip, [x + w * 0.5 + sway * 0.5, y - h * 0.5], [x + w, y]], RED, al);
  p.poly([[x - w * 0.6, y], [x + sway * 0.4, y - h * 0.6], [x + w * 0.6, y]], VOID, al);
  p.dot(tip[0], tip[1], DEMON[5], al);
}

export const dflame = {
  meta: { name: "Black flame ring", size: [130, 90], origin: [65, 54], duration: 0.9, loop: false, fps: 30, options: { seed: 73 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = new Particles({ rng: R, sparks: [DEMON[6], DEMON[5], DEMON[4]] }), lights = new Lights();
    lights.add(0, -6, 50, RED, 0.6, 0.6);
    const fl = Array.from({ length: 16 }, (_, i) => ({ a: i * TAU / 16 + R.range(-0.1, 0.1), h: R.range(11, 19), w: R.range(4.5, 6), ph: R.range(0, TAU) }));
    for (let k = 0; k < 20; k++) { const a = R.range(0, TAU), sp = R.range(60, 140); ps.spawn(P.SPARK, Math.cos(a) * 30, Math.sin(a) * 12, Math.cos(a) * sp * 0.4, -R.range(40, 120), R.range(0.35, 0.7)); }
    let t = 0;
    return {
      update(dt) { t += dt; ps.update(dt); lights.update(dt); },
      draw(p) {
        const g = ease.outQuart(clamp(t / 0.2, 0, 1)), fa = clamp(1 - (t - 0.45) / 0.4, 0, 1), rx = 10 + 34 * g, ry = rx * 0.4;
        if (fa <= 0) { ps.draw(p, "back"); ps.draw(p, "front"); return; }
        for (let i = 0; i < 48; i++) { const a = i * TAU / 48; p.dot(Math.cos(a) * rx, Math.sin(a) * ry, i % 3 ? RED : DEMON[6], fa); }
        p.glowRing(0, 0, rx * 0.8, 4, RED, 0.15 * fa);
        const sorted = fl.slice().sort((u, v) => Math.sin(u.a) - Math.sin(v.a));   // หลังก่อนหน้า
        for (const f of sorted) { const x = Math.cos(f.a + t * 2) * rx, y = Math.sin(f.a + t * 2) * ry; darkTongue(p, x, y, f.h * fa * (0.8 + 0.2 * Math.sin(t * 20 + f.ph)), f.w, Math.sin(t * 14 + f.ph) * 2, 1); }
        ps.draw(p, "back"); ps.draw(p, "front"); lights.draw(p);
      },
    };
  },
};

// เงามีดปีศาจฟันซ้ำ: ร่างมีดม่วงดำโผล่ปาดกากบาทแล้วแตกเป็นควัน
export const dxecho = {
  meta: { name: "Demon dagger echo", size: [60, 60], origin: [30, 40], duration: 0.5, loop: false, fps: 30, options: { seed: 79 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = new Particles({ rng: R, sparks: [DEMON[6], VIOL] });
    for (let k = 0; k < 4; k++) ps.spawn(P.VAPOUR, R.range(-6, 6), -12 + R.range(-6, 6), R.range(-15, 15), R.range(-20, -5), R.range(0.3, 0.5), VIOL, R.range(4, 6));
    let t = 0;
    return {
      update(dt) { t += dt; ps.update(dt); },
      draw(p) {
        for (const [d, s] of [[0, 1], [0.05, -1]]) {
          const u = ease.outExpo(clamp((t - d) / 0.07, 0, 1)), fa = clamp(1 - (t - d - 0.1) / 0.2, 0, 1); if (u <= 0 || fa <= 0) continue;
          const x0 = -14 * s, y0 = -26, x1 = x0 + 28 * s * u, y1 = y0 + 24 * u;
          slashLine(p, x0, y0, x1, y1, 3 * fa + 0.5, fa, hex("#d0a0ff")); p.glowLine(x0, y0, x1, y1, 4, VIOL, 0.35 * fa);
        }
        ps.draw(p, "back"); ps.draw(p, "front");
      },
    };
  },
};

// สองเป็นหนึ่ง: วงมืดยุบเข้า แล้วกากบาทแดงยักษ์ระเบิดออก วงกระแทก เปลวดำพุ่ง ประกายเต็มจอ
export const dxburst = {
  meta: { name: "Two as one", size: [180, 150], origin: [90, 90], duration: 1.3, loop: false, fps: 30, options: { seed: 83 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = new Particles({ rng: R, ground: () => 40, sparks: [WHITE, DEMON[6], DEMON[5], DEMON[4]] }), lights = new Lights();
    let t = 0, boom = false;
    return {
      update(dt) {
        t += dt; ps.update(dt); lights.update(dt);
        if (!boom && t >= 0.18) {
          boom = true; lights.add(0, -12, 80, RED, 0.9, 0.6); lights.add(0, -12, 20, WHITE, 1, 0.15);
          for (let k = 0; k < 40; k++) { const a = R.range(0, TAU), sp = R.range(120, 340); ps.spawn(P.SPARK, 0, -12, Math.cos(a) * sp, Math.sin(a) * sp * 0.7 - 40, R.range(0.3, 0.7)); }
          for (let k = 0; k < 8; k++) ps.spawn(P.VAPOUR, R.range(-30, 30), R.range(-20, 10), R.range(-40, 40), R.range(-40, -10), R.range(0.6, 1), VIOL, R.range(6, 10));
        }
      },
      draw(p) {
        if (!boom) { const u = t / 0.18, r = 46 * (1 - ease.inQuad(u)); for (let i = 0; i < 40; i++) { const a = i * TAU / 40 + t * 6; p.dot(Math.cos(a) * r, -12 + Math.sin(a) * r * 0.5, i % 2 ? VIOL : RED, 0.9); } p.glow(0, -12, 10 + 10 * u, RED, 0.5 * u); }
        else {
          const e = t - 0.18, g = ease.outQuart(clamp(e / 0.12, 0, 1)), fa = clamp(1 - (e - 0.25) / 0.6, 0, 1), S = 58 * g;
          if (fa > 0) {
            for (const s of [1, -1]) { slashLine(p, -S, -12 - S * 0.6 * s, S, -12 + S * 0.6 * s, 7 * fa + 1, fa, e < 0.08 ? WHITE : DEMON[6]); p.glowLine(-S, -12 - S * 0.6 * s, S, -12 + S * 0.6 * s, 9, RED, 0.3 * fa); }
            const r = 10 + 60 * ease.outQuart(clamp(e / 0.4, 0, 1)), ra = clamp(1 - e / 0.5, 0, 1);
            if (ra > 0) { for (let i = 0; i < 64; i++) { const a = i * TAU / 64; p.dot(Math.cos(a) * r, 4 + Math.sin(a) * r * 0.4, i % 4 ? RED : DEMON[6], ra); } p.glowRing(0, 4, r * 0.7, 5, RED, 0.2 * ra); }
            for (let k = 0; k < 10; k++) { const a = k * TAU / 10, x = Math.cos(a) * 34, y = 4 + Math.sin(a) * 13; darkTongue(p, x, y, 20 * fa * (0.7 + 0.3 * Math.sin(e * 18 + k)), 5.5, Math.sin(e * 12 + k) * 2, 1); }
          }
          const f = clamp(1 - e / 0.1, 0, 1); if (f > 0) p.glow(0, -12, 30, WHITE, 0.9 * f);
        }
        ps.draw(p, "back"); ps.draw(p, "front"); lights.draw(p);
      },
    };
  },
};

// เพลิงดำไหม้ (ลูป): ลิ้นไฟดำขอบแดงสามลิ้นบนตัว ถ่านลอยขึ้น
export const dburn = {
  meta: { name: "Black burn", size: [44, 50], origin: [22, 40], duration: 1.2, loop: true, fps: 20, options: { seed: 89 } },
  create() {
    let t = 0;
    return {
      update(dt) { t += dt; },
      draw(p) {
        const ph = (t % 1.2) / 1.2 * TAU;
        for (let k = 0; k < 3; k++) { const x = -7 + k * 7, y = -4 - (k === 1 ? 8 : 2); darkTongue(p, x, y, 10 + 3 * Math.sin(ph * 2 + k * 2), 4.5, Math.sin(ph * 3 + k) * 1.5, 1); }
        for (let k = 0; k < 4; k++) { const u = ((t / 1.2) * 2 + k / 4) % 1, x = -6 + k * 4 + Math.sin(u * TAU + k) * 2; p.dot(x, -10 - u * 18, u < 0.5 ? DEMON[6] : RED, 1 - u); }
      },
    };
  },
};

// มีดคู่ลอยวนรอบตัว (ลูป): มีดแดงดำสองเล่มโคจรสวนกัน หางม่วง
export const dtwin = {
  meta: { name: "Twin dagger orbit", size: [60, 64], origin: [30, 46], duration: 1.0, loop: true, fps: 20, options: { seed: 97 } },
  create() {
    let t = 0;
    return {
      update(dt) { t += dt; },
      draw(p) {
        const ph = (t % 1) * TAU;
        for (const k of [0, 1]) {
          const a = ph + k * Math.PI, x = Math.cos(a) * 14, y = -14 + Math.sin(a) * 5, front = Math.sin(a) > 0;
          for (let i = 1; i <= 6; i++) { const b = a - i * 0.18; p.dot(Math.cos(b) * 14, -14 + Math.sin(b) * 5, VIOL, 1 - i / 7); }
          const tx = x, ty = y - 13;
          p.poly([[x - 2.6, y], [tx, ty], [x + 2.6, y]], DEMON[1], 1); p.poly([[x - 1.7, y], [tx, ty + 1], [x + 1.7, y]], front ? DEMON[5] : DEMON[3], 1); p.line(x, y - 1, tx, ty + 2, front ? DEMON[7] : DEMON[5], 1);
          p.line(x - 3.5, y, x + 3.5, y, DEMON[2], 1); p.line(x, y, x, y + 3, VOID, 1); p.glow(x, y - 4, 4, RED, front ? 0.35 : 0.15);
        }
      },
    };
  },
};

// ---------- ดาบยาวราชาปีศาจ (อัสนี) ----------
//   lslash = ฟันสายฟ้าเสี้ยวกว้าง (หันตามทิศ) · lbeam = หอกสายฟ้าแนวตรง (หันตามทิศ, o.len) · lbolt = ฟ้าผ่าลงเป้า
//   lchain = สายฟ้ากระโดดระหว่างสองตัว (หันตามทิศ, o.len) · lcharged = ประจุเต็ม ประกายไฟฟ้ารอบตัว (ลูป)
const ELEC = ["#0a0820", "#1c1450", "#3a2a9a", "#6a5ae0", "#9a9aff", "#c8d8ff", "#f0f4ff", "#ffffff"].map(hex);
const ZAP = hex("#b8c4ff"), ZAPY = hex("#fff6a0");

// สายฟ้าหนึ่งเส้นแบบมีชั้น: เงาม่วงหนา แกนฟ้า ไส้ขาว + แสง
function zapLine(p, pts, al, glow = 0.3) {
  p.polyline(pts.map(([x, y]) => [x + 1, y + 1]), ELEC[2], al); p.polyline(pts, ELEC[4], al);
  for (let i = 1; i < pts.length; i++) p.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], i % 2 ? WHITE : ELEC[6], al);
  if (glow) p.glowLine(pts[0][0], pts[0][1], pts[pts.length - 1][0], pts[pts.length - 1][1], 5, ELEC[4], glow * al);
}

export const lslash = {
  meta: { name: "Lightning slash", size: [90, 80], origin: [24, 40], duration: 0.55, loop: false, fps: 30, options: { seed: 101 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = new Particles({ rng: R, sparks: [WHITE, ELEC[6], ELEC[5], ZAPY] }), lights = new Lights();
    lights.add(16, 0, 40, ELEC[4], 0.7, 0.35);
    for (let k = 0; k < 16; k++) { const a = R.range(-1.4, 1.4), sp = R.range(80, 220); ps.spawn(P.SPARK, 16 + Math.cos(a) * 20, Math.sin(a) * 20, Math.cos(a) * sp, Math.sin(a) * sp, R.range(0.15, 0.35)); }
    let t = 0, k0 = -1, arcs = [];
    return {
      update(dt) { t += dt; ps.update(dt); lights.update(dt); },
      draw(p) {
        const u = ease.outExpo(clamp(t / 0.07, 0, 1)), fa = clamp(1 - (t - 0.1) / 0.3, 0, 1), a0 = -1.25, a1 = a0 + 2.5 * u;
        if (fa > 0) {
          crescent(p, -6, 0, 26, a0, a1, 8 * fa + 1, [WHITE, ELEC[6], ELEC[5], ELEC[3]], fa);
          const k = Math.floor(t / 0.05); if (k !== k0) { k0 = k; arcs = []; for (let i = 0; i < 4; i++) { const a = a0 + (a1 - a0) * R.next(), x = -6 + Math.cos(a) * 26, y = Math.sin(a) * 26, b = a + R.range(-0.6, 0.6); arcs.push(bolt(R, x, y, x + Math.cos(b) * 12, y + Math.sin(b) * 12, { jag: 0.5, depth: 2 })); } }
          for (const c of arcs) zapLine(p, c, fa, 0.15);
          p.glowLine(-6 + Math.cos(a0) * 26, Math.sin(a0) * 26, -6 + Math.cos(a1) * 26, Math.sin(a1) * 26, 7, ELEC[4], 0.3 * fa);
        }
        ps.draw(p, "back"); ps.draw(p, "front"); lights.draw(p);
      },
    };
  },
};

// หอกสายฟ้า: เส้นตรงยาว o.len พุ่งออกเร็ว เกลียวสายฟ้าพันรอบ ปลายแตกเป็นแฉก
export const lbeam = {
  meta: { name: "Lightning lance", size: [130, 60], origin: [10, 30], duration: 0.6, loop: false, fps: 30, options: { seed: 103, len: 80 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), L = clamp(o.len ?? 80, 16, 115), ps = new Particles({ rng: R, sparks: [WHITE, ELEC[6], ELEC[5]] }), lights = new Lights();
    lights.add(L * 0.6, 0, 50, ELEC[4], 0.7, 0.35);
    let t = 0, k0 = -1, sp = [], tip = false;
    return {
      update(dt) {
        t += dt; ps.update(dt); lights.update(dt);
        if (!tip && t >= 0.06) { tip = true; for (let k = 0; k < 14; k++) { const a = R.range(-1, 1), v = R.range(80, 200); ps.spawn(P.SPARK, L, 0, Math.cos(a) * v, Math.sin(a) * v, R.range(0.15, 0.35)); } }
      },
      draw(p) {
        const x = L * ease.outExpo(clamp(t / 0.06, 0, 1)), fa = clamp(1 - (t - 0.12) / 0.35, 0, 1);
        if (fa > 0) {
          p.glowLine(0, 0, x, 0, 8, ELEC[4], 0.35 * fa); p.beam(0, 0, x, 0, 3 * fa + 1, ELEC[5], fa); p.line(0, 0, x, 0, WHITE, fa);
          const k = Math.floor(t / 0.045); if (k !== k0) { k0 = k; sp = [0, 1].map(() => bolt(R, 0, 0, 1, 0, { jag: 0.06, depth: 5 })); }
          for (const c of sp) zapLine(p, c.map(([u, y]) => [u * x, y * x]), fa, 0);
          if (tip) for (let i = 0; i < 3; i++) { const a = (i - 1) * 0.7; zapLine(p, bolt(R, x, 0, x + Math.cos(a) * 12, Math.sin(a) * 12, { jag: 0.5, depth: 2 }), fa * 0.9, 0); }
        }
        ps.draw(p, "back"); ps.draw(p, "front"); lights.draw(p);
      },
    };
  },
};

// ฟ้าผ่า: สายฟ้าหนาจากฟ้าลงเป้า วาบขาวทั้งจอ วงไฟฟ้าที่พื้น ประกายกระเด็น รอยไหม้
export const lbolt = {
  meta: { name: "Lightning strike", size: [80, 150], origin: [40, 128], duration: 0.7, loop: false, fps: 30, options: { seed: 107 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = new Particles({ rng: R, ground: () => 8, sparks: [WHITE, ELEC[6], ZAPY] }), lights = new Lights();
    lights.add(0, -8, 50, ELEC[4], 0.9, 0.4); lights.add(0, -8, 16, WHITE, 1, 0.12);
    for (let k = 0; k < 20; k++) { const a = -Math.PI / 2 + R.range(-1.5, 1.5), v = R.range(80, 220); ps.spawn(P.SPARK, 0, 0, Math.cos(a) * v, Math.sin(a) * v, R.range(0.2, 0.5)); }
    let t = 0, k0 = -1, main = [], fork = [];
    return {
      update(dt) { t += dt; ps.update(dt); lights.update(dt); },
      draw(p) {
        const fa = clamp(1 - (t - 0.12) / 0.25, 0, 1);
        if (fa > 0) {
          const k = Math.floor(t / 0.04); if (k !== k0) { k0 = k; main = bolt(R, R.range(-6, 6), -125, 0, 0, { jag: 0.18, depth: 5 }); fork = [0, 1].map(() => { const q = main[1 + Math.floor(R.next() * (main.length - 3))]; return bolt(R, q[0], q[1], q[0] + R.range(-18, 18), q[1] + R.range(12, 26), { jag: 0.5, depth: 3 }); }); }
          p.glowLine(main[0][0], main[0][1], 0, 0, 10, ELEC[4], 0.35 * fa);
          p.polyline(main.map(([x, y]) => [x + 1.5, y]), ELEC[3], fa); p.polyline(main.map(([x, y]) => [x - 1, y]), ELEC[5], fa); p.polyline(main, WHITE, fa);
          for (const f of fork) zapLine(p, f, fa * 0.9, 0.1);
        }
        const f = clamp(1 - t / 0.1, 0, 1); if (f > 0) p.glow(0, -6, 26, WHITE, 0.8 * f);
        const r = 4 + 18 * ease.outQuart(clamp(t / 0.3, 0, 1)), ra = clamp(1 - t / 0.5, 0, 1);
        if (ra > 0) for (let i = 0; i < 30; i++) { const a = i * TAU / 30; p.dot(Math.cos(a) * r, Math.sin(a) * r * 0.4, i % 3 ? ELEC[5] : WHITE, ra); }
        const sc = clamp(1 - (t - 0.3) / 0.4, 0, 1); if (sc > 0) for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.3; p.line(Math.cos(a) * 2, Math.sin(a) * 1, Math.cos(a) * 8, Math.sin(a) * 3, ELEC[1], sc); }
        ps.draw(p, "back"); ps.draw(p, "front"); lights.draw(p);
      },
    };
  },
};

// สายฟ้ากระโดด: สายฟ้าเส้นเดียวยาว o.len จากตัวแรกไปตัวถัดไป สั่นเปลี่ยนรูปเร็ว วาบที่ปลายทาง
export const lchain = {
  meta: { name: "Chain lightning", size: [120, 50], origin: [10, 25], duration: 0.35, loop: false, fps: 30, options: { seed: 109, len: 60 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), L = clamp(o.len ?? 60, 8, 105);
    let t = 0, k0 = -1, pts = [];
    return {
      update(dt) { t += dt; },
      draw(p) {
        const fa = clamp(1 - (t - 0.12) / 0.2, 0, 1); if (fa <= 0) return;
        const k = Math.floor(t / 0.035); if (k !== k0) { k0 = k; pts = bolt(R, 0, 0, L, 0, { jag: 0.35, depth: 4 }); }
        zapLine(p, pts, fa, 0.3); p.glow(L, 0, 8, WHITE, 0.6 * fa); p.poly(star(L, 0, 0.8, 5 * fa + 2, 4, 0), WHITE, fa);
      },
    };
  },
};

// ประจุเต็ม (ลูป): สายฟ้าเล็กกระตุกรอบตัวเปลี่ยนรูปทุก 0.06 วินาที วงไฟฟ้าจาง ๆ ที่เท้า
export const lcharged = {
  meta: { name: "Storm charge aura", size: [60, 70], origin: [30, 52], duration: 1.2, loop: true, fps: 20, options: { seed: 113 } },
  create() {
    const R = new Rng(113);
    let t = 0, k0 = -1, arcs = [];
    return {
      update(dt) { t += dt; },
      draw(p) {
        const k = Math.floor(t / 0.06);
        if (k !== k0) { k0 = k; arcs = []; for (let i = 0; i < 4; i++) { const a = R.range(0, TAU), b = a + R.range(0.8, 1.6), x0 = Math.cos(a) * 13, y0 = -14 + Math.sin(a) * 16; arcs.push(bolt(R, x0, y0, Math.cos(b) * 13, -14 + Math.sin(b) * 16, { jag: 0.4, depth: 3 })); } }
        p.glow(0, -14, 20, ELEC[4], 0.14 + 0.06 * Math.sin(t * 25));
        for (const c of arcs) zapLine(p, c, 1, 0.1);
        for (let i = 0; i < 24; i++) { const a = i * TAU / 24 + t * 3; if ((i + k) % 3) p.dot(Math.cos(a) * 11, Math.sin(a) * 4, ELEC[5], 0.7); }
      },
    };
  },
};

// ---------- ความโกรธของคามิช (มังกรไฟ) ----------
//   kfang = ขากรรไกรมังกรงับ (หันตามทิศ) · kroar = คลื่นคำรามมังกร · kdragon = หัวมังกรไฟพุ่งลงแล้วระเบิด
//   kburn = ไฟมังกรไหม้ตัว (ลูป) · kfear = รอยสั่นกลัวเหนือหัว (ลูป) · kaura = โทสะเต็ม ถ่านไฟลอยรอบตัว (ลูป)
export const DRAGON = ["#4a1712", "#8a1f17", "#c9281f", "#f2561d", "#ff8a2a", "#ffc23d", "#ffe26b", "#fff3a6", "#ffffff"];
const DR = DRAGON.map(hex), GOLDF = hex("#ffc23d");

// เปลวไฟส้มหนึ่งลิ้น (สีแทนของ darkTongue)
function fireTongue(p, x, y, h, w, sway, al) {
  const tip = [x + sway, y - h];
  p.poly([[x - w, y], [x - w * 0.5 + sway * 0.4, y - h * 0.55], tip, [x + w * 0.5 + sway * 0.5, y - h * 0.5], [x + w, y]], DR[3], al);
  p.poly([[x - w * 0.65, y], [x + sway * 0.4, y - h * 0.68], [x + w * 0.65, y]], DR[5], al);
  p.poly([[x - w * 0.3, y], [x + sway * 0.3, y - h * 0.35], [x + w * 0.3, y]], DR[7], al);
}

export const kfang = {
  meta: { name: "Dragon jaw", size: [80, 80], origin: [16, 40], duration: 0.55, loop: false, fps: 30, options: { seed: 127 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = new Particles({ rng: R, sparks: [WHITE, DR[7], DR[5], DR[4]] }), lights = new Lights();
    let t = 0, shut = false;
    return {
      update(dt) {
        t += dt; ps.update(dt); lights.update(dt);
        if (!shut && t >= 0.08) { shut = true; lights.add(24, 0, 40, DR[4], 0.8, 0.35); for (let k = 0; k < 18; k++) { const a = R.range(-1.6, 1.6), v = R.range(70, 210); ps.spawn(P.SPARK, 26, 0, Math.cos(a) * v, Math.sin(a) * v - 20, R.range(0.2, 0.5)); } for (let k = 0; k < 4; k++) ps.spawn(P.VAPOUR, 24 + R.range(-6, 6), R.range(-5, 5), R.range(-10, 20), R.range(-25, -8), R.range(0.4, 0.6), hex("#5b5566"), R.range(4, 7)); }
      },
      draw(p) {
        const c = ease.inQuad(clamp(t / 0.08, 0, 1)), open = 20 * (1 - c), fa = clamp(1 - (t - 0.15) / 0.3, 0, 1);
        if (fa > 0) for (const s of [-1, 1]) {             // ขากรรไกรบน (s=-1) และล่าง (s=1) หุบเข้าหากัน ฟันเขี้ยวเรียง
          const y0 = s * (open + 2);
          if (s < 0) crescent(p, 24, y0 + 16, 20, -Math.PI + 0.45, -0.45, 6 * fa + 1, [DR[8], DR[7], DR[5], DR[3]], fa);   // ขากรรไกรบนโค้งคว่ำ
          else crescent(p, 24, y0 - 16, 20, Math.PI - 0.45, 0.45, 6 * fa + 1, [DR[8], DR[7], DR[5], DR[3]], fa);               // ขากรรไกรล่างโค้งหงาย
          for (let i = 0; i < 4; i++) { const x = 12 + i * 7, y = y0 + s * (i === 3 ? -1 : 0); p.tri(x - 2, y, x + 2, y, x + 0.5, y - s * (5 + (i % 2) * 2), c > 0.95 ? WHITE : hex("#fff0d0"), fa); }
        }
        if (shut) { const g = clamp(1 - (t - 0.08) / 0.2, 0, 1); if (g > 0) { p.glow(26, 0, 16, DR[6], 0.7 * g); p.poly(star(26, 0, 1.5, 6 + 10 * g, 6, 0.2), WHITE, g); } }
        ps.draw(p, "back"); ps.draw(p, "front"); lights.draw(p);
      },
    };
  },
};

// คลื่นคำราม: วงคลื่นเสียงสามชั้นขยายออก เส้นแรงลมพุ่งออก ฝุ่นกระเด็นที่พื้น แสงแดงวาบ
export const kroar = {
  meta: { name: "Dragon roar", size: [190, 120], origin: [95, 74], duration: 0.9, loop: false, fps: 30, options: { seed: 131 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = new Particles({ rng: R, ground: () => 10 }), lights = new Lights();
    lights.add(0, -14, 60, DR[3], 0.6, 0.5);
    for (let k = 0; k < 14; k++) { const a = R.range(0, TAU); ps.spawn(P.DUST, Math.cos(a) * 10, Math.sin(a) * 4 + 6, Math.cos(a) * R.range(60, 140), Math.sin(a) * R.range(20, 50) - 10, R.range(0.4, 0.7), hex("#6a5a44"), R.range(3, 6)); }
    const rays = Array.from({ length: 14 }, (_, i) => ({ a: i * TAU / 14 + R.range(-0.1, 0.1), l: R.range(14, 26) }));
    let t = 0;
    return {
      update(dt) { t += dt; ps.update(dt); lights.update(dt); },
      draw(p) {
        for (let k = 0; k < 3; k++) {
          const e = t - k * 0.1, u = ease.outQuart(clamp(e / 0.5, 0, 1)), fa = clamp(1 - e / 0.6, 0, 1); if (e <= 0 || fa <= 0) continue;
          const rx = 10 + 80 * u, ry = rx * 0.5;
          for (let i = 0; i < 72; i++) { const a = i * TAU / 72; p.dot(Math.cos(a) * rx, -14 + Math.sin(a) * ry, i % 4 ? DR[4] : DR[7], fa); p.dot(Math.cos(a) * (rx - 2), -14 + Math.sin(a) * (ry - 1), DR[2], fa * 0.7); }
        }
        const rf = clamp(1 - t / 0.35, 0, 1);
        if (rf > 0) for (const r of rays) { const d0 = 16 + 60 * (1 - rf), x0 = Math.cos(r.a) * d0, y0 = -14 + Math.sin(r.a) * d0 * 0.5; p.line(x0, y0, x0 + Math.cos(r.a) * r.l, y0 + Math.sin(r.a) * r.l * 0.5, DR[6], rf); }
        const f = clamp(1 - t / 0.12, 0, 1); if (f > 0) p.glow(0, -14, 24, DR[5], 0.7 * f);
        ps.draw(p, "back"); ps.draw(p, "front"); lights.draw(p);
      },
    };
  },
};

// หัวมังกรไฟ: หัวมังกรเปลวไฟพุ่งเฉียงลงจากฟ้าเข้าจุดเป้า แล้วระเบิดเป็นโดมไฟ ลิ้นไฟรอบวง ถ่านกระจาย ควันลอย
export const kdragon = {
  meta: { name: "Kamish's wrath", size: [200, 200], origin: [100, 140], duration: 1.6, loop: false, fps: 30, options: { seed: 137 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = new Particles({ rng: R, ground: () => 30, sparks: [WHITE, DR[7], DR[6], DR[5], DR[4]] }), lights = new Lights(), HIT = 0.35;
    let t = 0, boom = false;
    const tongues = Array.from({ length: 14 }, (_, i) => ({ a: i * TAU / 14 + R.range(-0.1, 0.1), h: R.range(16, 26), ph: R.range(0, TAU) }));
    return {
      update(dt) {
        t += dt; ps.update(dt); lights.update(dt);
        if (!boom && t < HIT && R.next() < dt * 50) { const u = t / HIT, hx = -70 * (1 - u), hy = -12 - 110 * (1 - u); ps.spawn(P.SPARK, hx, hy, R.range(-40, 40) - 80, R.range(-60, 0) - 120, R.range(0.2, 0.4)); }
        if (!boom && t >= HIT) {
          boom = true; lights.add(0, -16, 90, DR[4], 1, 0.7); lights.add(0, -16, 24, WHITE, 1, 0.15);
          for (let k = 0; k < 46; k++) { const a = R.range(0, TAU), v = R.range(120, 330); ps.spawn(P.SPARK, 0, -10, Math.cos(a) * v, Math.sin(a) * v * 0.7 - 60, R.range(0.35, 0.8)); }
          for (let k = 0; k < 10; k++) ps.spawn(P.VAPOUR, R.range(-30, 30), R.range(-30, 0), R.range(-30, 30), R.range(-50, -15), R.range(0.8, 1.2), hex("#4a4450"), R.range(8, 13));
        }
      },
      draw(p) {
        if (!boom) {                                       // หัวมังกร: จมูกยาว ขากรรไกรอ้า เขาสองเขา ตาขาว ขนาดใหญ่ขึ้นตามความเร็ว
          const u = ease.inQuad(t / HIT), hx = -70 * (1 - u), hy = -12 - 110 * (1 - u), S = 1.4 + 0.6 * u, an = Math.atan2(110, 70);
          const ca = Math.cos(an), sa = Math.sin(an), P2 = (x, y) => [hx + (x * ca - y * sa) * S, hy + (x * sa + y * ca) * S];
          p.glowLine(hx - ca * 60, hy - sa * 60, hx, hy, 14, DR[4], 0.35);
          for (let k = 1; k <= 4; k++) p.disc(hx - ca * 9 * k * S, hy - sa * 9 * k * S, (9 - k * 1.5) * S, DR[5 - Math.min(3, k)], 0.9);   // คอเปลวไฟไล่หลัง
          p.poly([P2(-14, -10), P2(6, -9), P2(22, -4), P2(24, 0), P2(6, 1), P2(-10, 6)], DR[3], 1);       // หัวบน
          p.poly([P2(-10, 6), P2(4, 4), P2(20, 9), P2(-4, 12)], DR[2], 1);                                  // ขากรรไกรล่าง
          p.poly([P2(-10, -8), P2(6, -7), P2(18, -3), P2(-4, -2)], DR[5], 1);
          p.poly([P2(-12, -9), P2(-22, -20), P2(-6, -10)], DR[6], 1); p.poly([P2(-4, -9), P2(-10, -22), P2(2, -9)], DR[6], 1);   // เขา
          const [ex, ey] = P2(4, -5); p.disc(ex, ey, 1.6 * S, WHITE, 1); p.glow(ex, ey, 5, DR[7], 0.6);
          for (let i = 0; i < 3; i++) { const [fx, fy] = P2(8 + i * 5, 2); p.tri(fx - 1, fy, fx + 1, fy, fx, fy + 3 * S, WHITE, 1); }
        } else {
          const e = t - HIT, g = ease.outQuart(clamp(e / 0.3, 0, 1)), fa = clamp(1 - (e - 0.4) / 0.7, 0, 1), rx = 12 + 50 * g, ry = rx * 0.42;
          const f = clamp(1 - e / 0.12, 0, 1); if (f > 0) p.glow(0, -14, 40, WHITE, 0.9 * f);
          if (fa > 0) {
            const dm = clamp(fa * 1.6 - 0.3, 0, 1);              // โดมไฟทึบ ยุบลงแทนการโปร่ง (โปร่งแล้วเป็นตาราง)
            if (dm > 0) { p.ellipse(0, -10 * dm, rx * 0.75 * dm, ry * 1.6 * dm, DR[3], 1); p.ellipse(0, -8 * dm, rx * 0.5 * dm, ry * 1.1 * dm, DR[5], 1); p.ellipse(0, -6 * dm, rx * 0.25 * dm, ry * 0.6 * dm, DR[7], 1); }
            for (let i = 0; i < 80; i++) { const a = i * TAU / 80; p.dot(Math.cos(a) * rx, Math.sin(a) * ry, i % 3 ? DR[4] : DR[7], fa); }
            const sorted = tongues.slice().sort((u2, v) => Math.sin(u2.a) - Math.sin(v.a));
            for (const q of sorted) fireTongue(p, Math.cos(q.a) * rx * 0.9, Math.sin(q.a) * ry * 0.9, q.h * fa * (0.75 + 0.25 * Math.sin(e * 16 + q.ph)), 5, Math.sin(e * 10 + q.ph) * 2.5, 1);
          }
        }
        ps.draw(p, "back"); ps.draw(p, "front"); lights.draw(p);
      },
    };
  },
};

// ไฟมังกรไหม้ (ลูป)
export const kburn = {
  meta: { name: "Dragonfire burn", size: [44, 50], origin: [22, 40], duration: 1.2, loop: true, fps: 20, options: { seed: 139 } },
  create() {
    let t = 0;
    return {
      update(dt) { t += dt; },
      draw(p) {
        const ph = (t % 1.2) / 1.2 * TAU;
        p.glow(0, -8, 12, DR[4], 0.2);
        for (let k = 0; k < 3; k++) fireTongue(p, -7 + k * 7, -3 - (k === 1 ? 7 : 1), 10 + 3 * Math.sin(ph * 2 + k * 2), 4, Math.sin(ph * 3 + k) * 1.5, 1);
        for (let k = 0; k < 4; k++) { const u = ((t / 1.2) * 2 + k / 4) % 1; p.dot(-6 + k * 4 + Math.sin(u * TAU + k) * 2, -10 - u * 18, u < 0.5 ? DR[7] : DR[4], 1 - u); }
      },
    };
  },
};

// กลัวมังกร (ลูป): เส้นสั่นแดงเข้มสองเส้นเหนือหัว + หยดเหงื่อ
export const kfear = {
  meta: { name: "Dragon fear", size: [40, 60], origin: [20, 50], duration: 0.8, loop: true, fps: 20, options: { seed: 149 } },
  create() {
    let t = 0;
    return {
      update(dt) { t += dt; },
      draw(p) {
        const j = Math.floor(t * 20) % 2 ? 1 : -1;
        for (const s of [-1, 1]) { const x = s * 6 + j * 0.5; p.polyline([[x, -40], [x + s * 2, -37], [x, -34], [x + s * 2, -31]], hex("#a01c3a"), 1); p.polyline([[x - 0.5, -40], [x + s * 2 - 0.5, -37], [x - 0.5, -34]], hex("#ff5a6a"), 0.7); }
        const u = (t % 0.8) / 0.8; p.dot(9, -30 + u * 6, hex("#9fd8ff"), 1 - u); p.dot(9, -31 + u * 6, hex("#dff4ff"), 1 - u);
      },
    };
  },
};

// โทสะเต็ม (ลูป): ถ่านไฟลอยขึ้นรอบตัว ไอร้อนแดงที่เท้า
export const kaura = {
  meta: { name: "Dragon wrath aura", size: [56, 64], origin: [28, 50], duration: 1.0, loop: true, fps: 20, options: { seed: 151 } },
  create() {
    const R = new Rng(151), em = Array.from({ length: 10 }, (_, i) => ({ x: R.range(-13, 13), o: i / 10, s: R.range(20, 34) }));
    let t = 0;
    return {
      update(dt) { t += dt; },
      draw(p) {
        const ph = t % 1;
        p.glow(0, -2, 14, DR[3], 0.18 + 0.06 * Math.sin(ph * TAU * 2));
        for (let i = 0; i < 30; i++) { const a = i * TAU / 30; p.dot(Math.cos(a) * 12, Math.sin(a) * 4, i % 3 ? DR[3] : DR[5], 0.6); }
        for (const m of em) { const u = (ph + m.o) % 1, y = -u * m.s, x = m.x + Math.sin((u + m.o) * TAU) * 2; p.dot(x, y, u < 0.4 ? DR[7] : u < 0.7 ? DR[5] : DR[3], 1 - u * 0.8); if (u < 0.3) p.glow(x, y, 3, DR[5], 0.3); }
      },
    };
  },
};

// ---------- เขี้ยวอันทาเรส (v4): เพลิงทำลายล้างดำม่วงของราชามังกร ----------
//   afang = ฟันโค้งเขี้ยวดำ (หันตามทิศ) · abeam = เปลวไฟดำเป็นแนวตรง (o.len) · awing = ปีกมังกรกางตีลมรอบตัว
//   adoom = ตามังกรดำเหนือหัว + คลื่นทำลายล้าง · apill = เสาเพลิงดำที่เป้า · amark1..5 / aburn = ลูปบนตัวศัตรู
export const ANT = ["#0a0410", "#22082e", "#4a0f52", "#7a1c78", "#b02e9a", "#e050b0", "#ff9ad8", "#ffe0f4", "#ffffff"];
const AN = ANT.map(hex), ANG = hex("#c040ff");

function antTongue(p, x, y, h, w, sway, al) {
  const tip = [x + sway, y - h];
  p.poly([[x - w, y], [x - w * 0.5 + sway * 0.4, y - h * 0.55], tip, [x + w * 0.5 + sway * 0.5, y - h * 0.5], [x + w, y]], AN[4], al);
  p.poly([[x - w * 0.7, y], [x - w * 0.2 + sway * 0.3, y - h * 0.5], [x + sway * 0.6, y - h * 0.85], [x + w * 0.7, y]], AN[2], al);
  p.poly([[x - w * 0.4, y], [x + sway * 0.4, y - h * 0.5], [x + w * 0.4, y]], AN[0], al);
  p.dot(tip[0], tip[1], AN[6], al);
}

export const afang = {
  meta: { name: "Antares fang", size: [84, 80], origin: [20, 40], duration: 0.6, loop: false, fps: 30, options: { seed: 157 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = new Particles({ rng: R, sparks: [WHITE, AN[7], AN[6], AN[5]] }), lights = new Lights();
    lights.add(20, 0, 34, ANG, 0.6, 0.3);
    for (let k = 0; k < 14; k++) { const a = R.range(-1.3, 1.3), v = R.range(70, 190); ps.spawn(P.SPARK, 22, 0, Math.cos(a) * v, Math.sin(a) * v - 20, R.range(0.2, 0.45)); }
    for (let k = 0; k < 5; k++) ps.spawn(P.VAPOUR, 18 + R.range(-8, 8), R.range(-8, 8), R.range(-10, 20), R.range(-30, -10), R.range(0.4, 0.6), AN[2], R.range(4, 7));
    const wisps = Array.from({ length: 6 }, (_, i) => ({ a: -1.1 + i * 0.44, h: R.range(6, 11), ph: R.range(0, TAU) }));
    let t = 0;
    return {
      update(dt) { t += dt; ps.update(dt); lights.update(dt); },
      draw(p) {
        const u = ease.outExpo(clamp(t / 0.07, 0, 1)), fa = clamp(1 - (t - 0.1) / 0.3, 0, 1), a0 = -1.25, a1 = a0 + 2.5 * u, cx = -6, r = 28;
        if (fa > 0) {
          crescent(p, cx, 0, r, a0, a1, 9 * fa + 1, [t < 0.1 ? WHITE : AN[7], AN[5], AN[3], AN[1]], fa);
          for (let i = 0; i < 5; i++) { const a = a0 + 0.35 + i * 0.45; if (a > a1) break; const w = 9 * fa + 1, bx = cx + Math.cos(a) * (r - w * 0.9), by = Math.sin(a) * (r - w * 0.9), tx = cx + Math.cos(a) * (r - w - 6), ty = Math.sin(a) * (r - w - 6), nx = -Math.sin(a) * 2, ny = Math.cos(a) * 2;
            p.tri(bx - nx, by - ny, bx + nx, by + ny, tx, ty, AN[7], fa); }       // เขี้ยวด้านใน
          p.glowLine(cx + Math.cos(a0) * r, Math.sin(a0) * r, cx + Math.cos(a1) * r, Math.sin(a1) * r, 6, ANG, 0.25 * fa);
        }
        const wf = clamp(1 - (t - 0.15) / 0.4, 0, 1);
        if (t > 0.1 && wf > 0) for (const q of wisps) antTongue(p, cx + Math.cos(q.a) * r, Math.sin(q.a) * r, q.h * wf, 2.5, Math.sin(t * 12 + q.ph) * 2, 1);
        const g = clamp(1 - (t - 0.05) / 0.15, 0, 1); if (t > 0.05 && g > 0) p.poly(star(22, 0, 1, 4 + 9 * g, 4, 0.4), WHITE, g);
        ps.draw(p, "back"); ps.draw(p, "front"); lights.draw(p);
      },
    };
  },
};

export const abeam = {
  meta: { name: "Flames of destruction", size: [140, 70], origin: [10, 40], duration: 0.9, loop: false, fps: 30, options: { seed: 163, len: 88 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), L = clamp(o.len ?? 88, 16, 125), ps = new Particles({ rng: R, sparks: [AN[7], AN[6], AN[5]] }), lights = new Lights();
    lights.add(L * 0.5, 0, 60, ANG, 0.7, 0.5);
    const fl = Array.from({ length: Math.round(L / 7) }, (_, i) => ({ x: 6 + i * 7 + R.range(-2, 2), h: R.range(8, 16), ph: R.range(0, TAU), w: R.range(3, 4.5) }));
    for (let k = 0; k < 10; k++) ps.spawn(P.VAPOUR, R.range(0, L), R.range(-4, 4), R.range(-10, 10), R.range(-30, -10), R.range(0.5, 0.8), AN[2], R.range(4, 8));
    let t = 0, tip = false;
    return {
      update(dt) {
        t += dt; ps.update(dt); lights.update(dt);
        if (!tip && t >= 0.08) { tip = true; for (let k = 0; k < 16; k++) { const a = R.range(-1.1, 1.1), v = R.range(80, 220); ps.spawn(P.SPARK, L, 0, Math.cos(a) * v, Math.sin(a) * v, R.range(0.2, 0.45)); } }
        if (t < 0.5 && R.next() < dt * 40) ps.spawn(P.SPARK, R.range(0, L * Math.min(1, t / 0.08)), R.range(-3, 3), R.range(-20, 40), R.range(-80, -30), R.range(0.25, 0.5));
      },
      draw(p) {
        const x = L * ease.outExpo(clamp(t / 0.08, 0, 1)), fa = clamp(1 - (t - 0.2) / 0.5, 0, 1), w = (6 + 2 * Math.sin(t * 30)) * fa;
        if (fa > 0) {
          const wave = (s, k) => { const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16; pts.push([u * x, s * (k * (0.5 + 0.5 * Math.sin(Math.PI * Math.min(1, u * 1.4)))) + Math.sin(u * 14 - t * 40) * 1.2]); } return pts; };
          const band = (k, c) => { const top = wave(-1, k), bot = wave(1, k).reverse(); p.poly(top.concat([[x + k * 0.8, 0]], bot), c, 1); };
          p.glowLine(0, 0, x, 0, 12, ANG, 0.3 * fa);
          band(w + 3, AN[4]); band(w + 1.5, AN[2]); band(w * 0.55, AN[0]); p.line(0, 0, x, 0, t < 0.12 ? WHITE : AN[5], 1);
          for (const q of fl) if (q.x < x) antTongue(p, q.x, -w * 0.6, q.h * fa * (0.7 + 0.3 * Math.sin(t * 18 + q.ph)), q.w, Math.sin(t * 10 + q.ph) * 2, 1);
          if (tip) { const g = clamp(1 - (t - 0.08) / 0.2, 0, 1); if (g > 0) { p.glow(x, 0, 14, AN[6], 0.7 * g); p.poly(star(x, 0, 1.5, 5 + 10 * g, 6, 0.3), WHITE, g); } }
        }
        ps.draw(p, "back"); ps.draw(p, "front"); lights.draw(p);
      },
    };
  },
};

// ปีกค้างคาวมังกร: โคนที่ (x,y) กางไปทาง s (−1 ซ้าย, 1 ขวา) · e = 0..1 การกาง
function wing(p, x, y, s, e, al) {
  const tips = [[30, -26], [42, -10], [38, 6], [26, 14]].map(([dx, dy]) => [x + s * dx * e, y + dy * e - 4 * (1 - e)]);
  const arm = [x + s * 16 * e, y - 22 * e];
  const mem = [[x, y]]; for (let i = 0; i < tips.length; i++) { mem.push(tips[i]); if (i < tips.length - 1) { const a = tips[i], b = tips[i + 1]; mem.push([(a[0] + b[0]) / 2 - s * 4 * e, (a[1] + b[1]) / 2 + 1]); } }
  mem.push([x + s * 6 * e, y + 8 * e]);
  p.poly(mem, AN[1], al); p.poly(mem.map(([u, v]) => [x + (u - x) * 0.8, y + (v - y) * 0.8]), AN[2], al);
  p.line(x, y, arm[0], arm[1], AN[4], al); for (const tp of tips) p.line(arm[0], arm[1], tp[0], tp[1], AN[3], al);
  p.tri(arm[0] - 1.5, arm[1], arm[0] + 1.5, arm[1], arm[0] + s * 2, arm[1] - 5, AN[6], al);
}

export const awing = {
  meta: { name: "Dragon king wings", size: [200, 130], origin: [100, 80], duration: 0.9, loop: false, fps: 30, options: { seed: 167 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = new Particles({ rng: R, ground: () => 14 }), lights = new Lights(), FLAP = 0.16;
    lights.add(0, -16, 50, ANG, 0.5, 0.5);
    let t = 0, gust = false;
    return {
      update(dt) {
        t += dt; ps.update(dt); lights.update(dt);
        if (!gust && t >= FLAP) { gust = true; for (let k = 0; k < 20; k++) { const a = R.range(0, TAU); ps.spawn(P.DUST, Math.cos(a) * 14, Math.sin(a) * 6 + 6, Math.cos(a) * R.range(90, 170), Math.sin(a) * R.range(30, 60), R.range(0.4, 0.7), AN[2], R.range(3, 6)); }
          for (let k = 0; k < 16; k++) { const a = R.range(0, TAU), v = R.range(100, 200); ps.spawn(P.SPARK, Math.cos(a) * 10, -10 + Math.sin(a) * 5, Math.cos(a) * v, Math.sin(a) * v * 0.5 - 30, R.range(0.25, 0.5), AN[R.int(5, 7)]); } }
      },
      draw(p) {
        const e = t < FLAP ? ease.outBack(clamp(t / FLAP, 0, 1)) : 1 - 0.35 * ease.outQuart(clamp((t - FLAP) / 0.12, 0, 1)), wf = clamp(1 - (t - 0.45) / 0.35, 0, 1);
        if (wf > 0) { const wy = -22, sc = Math.min(1.25, e) * (0.6 + 0.4 * wf); wing(p, -3, wy, -1, sc, 1); wing(p, 3, wy, 1, sc, 1); }
        for (let k = 0; k < 2; k++) {                      // คลื่นลมสองชั้นขยายรอบตัว (วงรีบนพื้น)
          const g = t - FLAP - k * 0.08, u = ease.outQuart(clamp(g / 0.4, 0, 1)), fa = clamp(1 - g / 0.5, 0, 1); if (g <= 0 || fa <= 0) continue;
          const rx = 12 + 78 * u, ry = rx * 0.42;
          for (let i = 0; i < 90; i++) { const a = i * TAU / 90; p.dot(Math.cos(a) * rx, Math.sin(a) * ry, i % 3 ? AN[4] : AN[6], fa); p.dot(Math.cos(a) * (rx - 2), Math.sin(a) * (ry - 1), AN[2], fa); }
          for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + k * 0.3 + t * 2; p.line(Math.cos(a) * (rx - 10), Math.sin(a) * (ry - 4), Math.cos(a + 0.25) * rx, Math.sin(a + 0.25) * ry, AN[5], fa); }
        }
        ps.draw(p, "back"); ps.draw(p, "front"); lights.draw(p);
      },
    };
  },
};

export const adoom = {
  meta: { name: "King of destruction", size: [220, 200], origin: [110, 120], duration: 1.3, loop: false, fps: 30, options: { seed: 173 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = new Particles({ rng: R, ground: () => 20, sparks: [WHITE, AN[7], AN[6], AN[5]] }), lights = new Lights(), OPEN = 0.3;
    lights.add(0, -52, 50, ANG, 0.6, 0.5);
    let t = 0, wave = false;
    return {
      update(dt) {
        t += dt; ps.update(dt); lights.update(dt);
        if (t < OPEN && R.next() < dt * 60) { const a = R.range(0, TAU), d = R.range(40, 60); ps.spawn(P.SPARK, Math.cos(a) * d, -52 + Math.sin(a) * d, -Math.cos(a) * 140, -Math.sin(a) * 140, 0.3, AN[R.int(4, 7)]); }   // พลังดูดเข้าหาตา
        if (!wave && t >= OPEN) { wave = true; lights.add(0, -10, 100, ANG, 1, 0.6); lights.add(0, -46, 30, WHITE, 1, 0.15);
          for (let k = 0; k < 40; k++) { const a = R.range(0, TAU), v = R.range(140, 300); ps.spawn(P.SPARK, 0, -6, Math.cos(a) * v, Math.sin(a) * v * 0.45 - 30, R.range(0.35, 0.7)); }
          for (let k = 0; k < 10; k++) ps.spawn(P.VAPOUR, R.range(-40, 40), R.range(-10, 10), R.range(-40, 40), R.range(-40, -10), R.range(0.7, 1.1), AN[1], R.range(8, 13)); }
      },
      draw(p) {
        const op = ease.outQuart(clamp(t / OPEN, 0, 1)), ef = clamp(1 - (t - 0.7) / 0.5, 0, 1), ey = -52;
        if (ef > 0) {                                   // ตามังกรดำ: ดวงดำ ขอบม่วงชมพู ม่านตาแดงเรียวเปิดขึ้น
          const R0 = 22 * op * (0.8 + 0.2 * ef);
          p.disc(0, ey, R0 + 3, AN[4], 1); p.disc(0, ey, R0 + 1, AN[1], 1); p.disc(0, ey, R0 * 0.75, AN[0], 1);
          const lh = R0 * 0.9 * op, lw = 3 + 2 * Math.sin(t * 20);
          p.poly([[0, ey - lh], [lw, ey], [0, ey + lh], [-lw, ey]], hex("#ff2a4a"), 1); p.poly([[0, ey - lh * 0.7], [lw * 0.4, ey], [0, ey + lh * 0.7], [-lw * 0.4, ey]], hex("#ffd0a0"), 1);
          p.glowRing(0, ey, R0 + 3, 4, ANG, 0.35 * ef);
          for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + t * 1.5; antTongue(p, Math.cos(a) * (R0 + 2), ey + Math.sin(a) * (R0 + 2) + 2, 7 * op * ef, 2.5, Math.sin(t * 10 + i) * 2, 1); }
        }
        if (wave) {
          const g = t - OPEN, f = clamp(1 - g / 0.1, 0, 1); if (f > 0) { p.glow(0, -10, 50, AN[6], 0.8 * f); p.line(0, ey + 20, 0, -6, WHITE, f); p.line(1, ey + 20, 1, -6, AN[6], f); }
          for (let k = 0; k < 3; k++) { const e = g - k * 0.07, u = ease.outQuart(clamp(e / 0.5, 0, 1)), fa = clamp(1 - e / 0.65, 0, 1); if (e <= 0 || fa <= 0) continue;
            const rx = 10 + 98 * u, ry = rx * 0.42;
            for (let i = 0; i < 110; i++) { const a = i * TAU / 110; p.dot(Math.cos(a) * rx, Math.sin(a) * ry, k === 0 ? (i % 3 ? AN[5] : AN[7]) : AN[3], fa); p.dot(Math.cos(a) * (rx - 2), Math.sin(a) * (ry - 1), AN[1], fa); } }
        }
        ps.draw(p, "back"); ps.draw(p, "front"); lights.draw(p);
      },
    };
  },
};

export const apill = {
  meta: { name: "Destruction pillar", size: [90, 160], origin: [45, 136], duration: 0.9, loop: false, fps: 30, options: { seed: 179 } },
  create(o) {
    const R = new Rng(seedOf(o.seed)), ps = new Particles({ rng: R, ground: () => 10, sparks: [WHITE, AN[7], AN[6], AN[5]] }), lights = new Lights();
    lights.add(0, -40, 50, ANG, 0.8, 0.5); lights.add(0, -10, 16, WHITE, 1, 0.12);
    for (let k = 0; k < 22; k++) { const a = -Math.PI / 2 + R.range(-0.5, 0.5), v = R.range(120, 300); ps.spawn(P.SPARK, R.range(-8, 8), -4, Math.cos(a) * v, Math.sin(a) * v, R.range(0.3, 0.7)); }
    for (let k = 0; k < 6; k++) ps.spawn(P.VAPOUR, R.range(-12, 12), R.range(-60, -10), R.range(-15, 15), R.range(-40, -15), R.range(0.6, 0.9), AN[1], R.range(6, 10));
    const tg = Array.from({ length: 7 }, (_, i) => ({ x: -12 + i * 4, h: R.range(20, 34), ph: R.range(0, TAU) }));
    let t = 0;
    return {
      update(dt) { t += dt; ps.update(dt); lights.update(dt); },
      draw(p) {
        const u = ease.outExpo(clamp(t / 0.08, 0, 1)), fa = clamp(1 - (t - 0.15) / 0.55, 0, 1), H = 110 * u * (0.4 + 0.6 * fa), W = 14 * (0.5 + 0.5 * fa);
        const f = clamp(1 - t / 0.1, 0, 1); if (f > 0) p.glow(0, -30, 30, WHITE, 0.8 * f);
        if (fa > 0) {
          const col = (w, c) => p.poly([[-w, 0], [-w * 0.8, -H * 0.6], [-w * 0.3, -H], [w * 0.3, -H * 0.95], [w * 0.8, -H * 0.55], [w, 0]], c, 1);
          col(W + 3, AN[4]); col(W + 1, AN[2]); col(W * 0.55, AN[0]); p.line(0, -2, 0, -H * 0.9, t < 0.12 ? WHITE : AN[5], 1);
          for (const q of tg) antTongue(p, q.x, 0, q.h * fa * (0.7 + 0.3 * Math.sin(t * 16 + q.ph)), 3.5, Math.sin(t * 10 + q.ph) * 2, 1);
          for (let i = 0; i < 40; i++) { const a = i * TAU / 40, r = 14 + 14 * u; p.dot(Math.cos(a) * r, Math.sin(a) * r * 0.42, i % 3 ? AN[4] : AN[6], fa); }
        }
        ps.draw(p, "back"); ps.draw(p, "front"); lights.draw(p);
      },
    };
  },
};

// ตราทำลาย (ลูป) n ชั้น: เพชรรูนดำเหนือหัว เม็ดตราเรียงโค้ง · ครบ 5 ชั้นเรืองแสงเต้น
const markMod = n => ({
  meta: { name: `Destruction mark ${n}`, size: [40, 30], origin: [20, 46], duration: 1, loop: true, fps: 20, options: {} },
  create() {
    let t = 0;
    return {
      update(dt) { t += dt; },
      draw(p) {
        const ph = (t % 1) * TAU, y = -38 + Math.sin(ph) * 1, full = n >= 5, c = full ? AN[6] : AN[5];
        if (full) p.glow(0, y, 9, ANG, 0.35 + 0.15 * Math.sin(ph * 2));
        p.poly([[0, y - 5], [4, y], [0, y + 5], [-4, y]], AN[1], 1); p.poly([[0, y - 3.5], [2.5, y], [0, y + 3.5], [-2.5, y]], full ? AN[5] : AN[3], 1); p.dot(0, y, full ? WHITE : AN[6], 1);
        for (let i = 0; i < 5; i++) { const a = Math.PI + (i + 0.5) * Math.PI / 5, x = Math.cos(a) * 9, yy = y + 3 + Math.sin(a) * -5 + 6; p.dot(x, yy, i < n ? c : AN[1], 1); p.dot(x + 1, yy, i < n ? c : AN[1], 1); }
      },
    };
  },
});
export const amark1 = markMod(1), amark2 = markMod(2), amark3 = markMod(3), amark4 = markMod(4), amark5 = markMod(5);

export const aburn = {
  meta: { name: "Destruction burn", size: [44, 50], origin: [22, 40], duration: 1.2, loop: true, fps: 20, options: {} },
  create() {
    let t = 0;
    return {
      update(dt) { t += dt; },
      draw(p) {
        const ph = (t % 1.2) / 1.2 * TAU;
        p.glow(0, -8, 12, ANG, 0.2);
        for (let k = 0; k < 3; k++) antTongue(p, -7 + k * 7, -3 - (k === 1 ? 7 : 1), 11 + 3 * Math.sin(ph * 2 + k * 2), 4, Math.sin(ph * 3 + k) * 1.5, 1);
        for (let k = 0; k < 4; k++) { const u = ((t / 1.2) * 2 + k / 4) % 1; p.dot(-6 + k * 4 + Math.sin(u * TAU + k) * 2, -10 - u * 18, u < 0.5 ? AN[6] : AN[4], 1 - u); }
      },
    };
  },
};
