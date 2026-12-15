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
