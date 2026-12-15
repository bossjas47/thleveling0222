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
