// อนุภาคและร่องรอยบนพื้นของการต่อสู้ (ฝั่งแสดงผลเท่านั้น ไม่กระทบการจำลอง)
// ประกายแตก คลื่นกระแทก รอยไหม้ รอยน้ำแข็ง แอ่งพิษ สายฟ้าแลบ และจอสั่น
const COL = {
  fire: ["#fff2b0", "#ffb03c", "#ff6a1e", "#b8300c"], frost: ["#ffffff", "#c8f0ff", "#7cc8ff", "#3c7ad0"],
  venom: ["#eaffb0", "#a8f04a", "#58c020", "#2c7010"], shock: ["#ffffff", "#fff59a", "#ffd83c", "#c89010"],
  dark: ["#e0c8ff", "#a070f0", "#6030b8", "#28104c"], none: ["#ffffff", "#ffe9a0", "#ffb860", "#c06830"],
};
const DECAL = { fire: "28,16,10", frost: "190,232,255", venom: "70,150,30", shock: "60,52,20", dark: "30,14,60", none: "40,30,24" };
const ZEL = { fire: "fire", meteor: "fire", frost: "frost", toxic: "venom", shock: "shock", dark: "dark" };
const MAXD = 220; let MAXP = 900;

export function createJuice() {
  const P = [], D = [], R = [], B = [];              // อนุภาค รอยบนพื้น วงคลื่น สายฟ้า
  let shake = 0, flash = 0, flashCol = "255,255,255", seed = 7;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const part = (x, y, vx, vy, life, col, size, g, drag) => { if (P.length < MAXP) P.push({ x, y, vx, vy, life, max: life, col, size, g: g || 0, drag: drag === undefined ? 2.5 : drag }); };
  const J = {
    get shake() { return shake; }, set cap(v) { MAXP = v; },
    // ระเบิดธาตุ: ประกายพุ่งรอบทิศ วงคลื่น รอยบนพื้น จอสั่น
    blast(x, y, size, el) {
      const c = COL[el] || COL.none, n = Math.min(70, Math.round(14 + size * 14));
      for (let i = 0; i < n; i++) { const an = rnd() * 6.283, sp = (2 + rnd() * 6) * (0.6 + size * 0.35); part(x, y, Math.cos(an) * sp, Math.sin(an) * sp * 0.8 - 1.5, 0.35 + rnd() * 0.5, c[(rnd() * 3) | 0], rnd() < 0.3 ? 3 : 2, el === "frost" ? 2 : 6); }
      for (let i = 0; i < n / 3; i++) part(x + (rnd() - 0.5) * size, y + (rnd() - 0.5) * size * 0.6, (rnd() - 0.5) * 1.5, -1.5 - rnd() * 2.5, 0.7 + rnd() * 0.8, c[3], 3, -1, 1);   // ควันลอยขึ้น
      R.push({ x, y, r: 0.3, to: 0.9 + size * 1.1, life: 0.32, max: 0.32, col: c[1] });
      if (size >= 1.2) { D.push({ x, y, r: 0.5 + size * 0.55, life: 14, max: 14, col: DECAL[el] || DECAL.none, el: el || "none" }); if (D.length > MAXD) D.shift(); }
      if (el === "shock") J.bolt(x + (rnd() - 0.5) * 2, y - 7, x, y);
      shake = Math.min(1, Math.max(shake, 0.12 + size * 0.14));
      if (size >= 2.5) { flash = 0.16; flashCol = el === "fire" ? "255,170,80" : el === "frost" ? "190,232,255" : el === "venom" ? "170,255,110" : el === "dark" ? "150,100,255" : "255,255,255"; }
    },
    // ประกายตอนฟันโดน
    hit(x, y, ang, el, crit) {
      const c = COL[el] || COL.none, n = crit ? 14 : 7;
      for (let i = 0; i < n; i++) { const an = (ang || 0) + (rnd() - 0.5) * 1.6, sp = 3 + rnd() * 6; part(x, y - 0.4, Math.cos(an) * sp, Math.sin(an) * sp - 1, 0.18 + rnd() * 0.25, c[(rnd() * 2) | 0], 2, 8); }
      if (crit) {                                    // คริ: วงกระแทกเล็ก + เส้นประกายยาวพุ่งตามแรงฟัน
        shake = Math.max(shake, 0.2); R.push({ x, y: y - 0.4, r: 0.15, to: 1.1, life: 0.18, max: 0.18, col: "#ffffff" });
        for (let i = 0; i < 6; i++) { const an = (ang || 0) + (rnd() - 0.5) * 0.9, sp = 9 + rnd() * 7; part(x, y - 0.4, Math.cos(an) * sp, Math.sin(an) * sp, 0.12 + rnd() * 0.1, "#ffffff", 3, 0, 4); }
      }
    },
    // ศัตรูตาย: เศษกระเด็นตามทิศที่โดนฟัน สีตามธาตุ · big = หัวหน้าฝูง/บอส (วงคลื่น แสงวาบ จอสั่น)
    kill(x, y, ang, el, big) {
      const c = COL[el] || ["#ffffff", "#d8d0e8", "#8a7aa8", "#4a3c66"], n = big ? 46 : 18, dx = Math.cos(ang || 0), dy = Math.sin(ang || 0);
      for (let i = 0; i < n; i++) { const an = rnd() * 6.283, sp = (1 + rnd() * 4) * (big ? 1.5 : 1); part(x, y - 0.4, Math.cos(an) * sp + dx * 4, Math.sin(an) * sp * 0.8 + dy * 4 - 2.5, 0.4 + rnd() * 0.55, c[(rnd() * 4) | 0], rnd() < (big ? 0.5 : 0.25) ? 3 : 2, 10, 1.6); }
      for (let i = 0; i < (big ? 10 : 4); i++) part(x + (rnd() - 0.5) * 0.8, y - rnd() * 0.8, (rnd() - 0.5), -1.2 - rnd() * 1.8, 0.6 + rnd() * 0.7, "#e8e0f4", 2, -1, 1);      // วิญญาณลอยขึ้น
      R.push({ x, y: y - 0.3, r: 0.2, to: big ? 3.2 : 1.3, life: big ? 0.4 : 0.22, max: big ? 0.4 : 0.22, col: c[1] });
      if (big) { R.push({ x, y: y - 0.3, r: 0.2, to: 1.8, life: 0.28, max: 0.28, col: "#ffffff" }); shake = Math.max(shake, 0.5); flash = 0.1; flashCol = "255,255,255"; }
    },
    // เศษกระจายตอนศัตรูตาย
    poof(x, y) { for (let i = 0; i < 16; i++) { const an = rnd() * 6.283, sp = 1 + rnd() * 3.5; part(x, y - 0.3, Math.cos(an) * sp, Math.sin(an) * sp - 2.5, 0.4 + rnd() * 0.5, i & 1 ? "#d8d0e8" : "#8a7aa8", 2, 9); } },
    levelup(x, y) { for (let i = 0; i < 40; i++) { const an = i / 40 * 6.283; part(x + Math.cos(an) * 0.8, y + Math.sin(an) * 0.5, Math.cos(an) * 1.5, -3 - rnd() * 3, 0.7 + rnd() * 0.6, i & 1 ? "#fff2b0" : "#ffd24a", 2, -2, 1); } R.push({ x, y, r: 0.3, to: 3.2, life: 0.5, max: 0.5, col: "#ffe9a0" }); shake = Math.max(shake, 0.3); },
    bolt(x0, y0, x1, y1) { const pts = [[x0, y0]]; for (let i = 1; i < 7; i++) pts.push([x0 + (x1 - x0) * i / 7 + (rnd() - 0.5) * 1.1, y0 + (y1 - y0) * i / 7]); pts.push([x1, y1]); B.push({ pts, life: 0.16 }); },
    hurt() { shake = Math.max(shake, 0.28); },
    quake(v) { shake = Math.min(1, Math.max(shake, v)); },
    // รอยไหม้บนพื้นจากลำแสง: ดำแดง มีถ่านคุช่วงแรก เปลวเล็กๆ ลอยขึ้น
    // รอยไหม้แนวลำแสง: เส้นบางขอบคม วาดครั้งเดียวลงผืนเล็ก (8 พิกเซลต่อช่อง) แล้วขยายแบบพิกเซลตามกล้อง · ขอบถ่านแดงคุ 6 วิแรก
    scorch(x, y, a, len, life) {
      const Q = 8, c = Math.cos(a), sn = Math.sin(a), ex = x + c * len, ey = y + sn * len, bx = Math.min(x, ex) - 1, by = Math.min(y, ey) - 1, W = Math.ceil((Math.abs(ex - x) + 2) * Q), H = Math.ceil((Math.abs(ey - y) + 2) * Q);
      const mk = () => { const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d"); return [cv, g, g.createImageData(W, H)]; };
      const [sc, sg, si] = mk(), [hc, hg, hi] = mk(), ph = rnd() * 6.283;
      for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
        const dx = bx + (px + 0.5) / Q - x, dy = by + (py + 0.5) / Q - y, u = dx * c + dy * sn, v = Math.abs(-dx * sn + dy * c);
        if (u < 0 || u > len) continue; const f = u / len, hw = (0.1 + 0.06 * Math.sin(u * 1.7 + ph) + 0.03 * Math.sin(u * 5.3 + ph * 2)) * (f < 0.06 ? f / 0.06 : f > 0.85 ? (1 - f) / 0.15 : 1);
        if (v > hw + 1.5 / Q) continue; const k = (py * W + px) * 4;
        if (v <= hw) { si.data[k] = 14; si.data[k + 1] = 8; si.data[k + 2] = 6; si.data[k + 3] = v < hw * 0.45 ? 200 : 150; if (v < hw * 0.35) { hi.data[k] = 255; hi.data[k + 1] = 110 + (Math.sin(u * 3 + ph) * 60 | 0); hi.data[k + 2] = 30; hi.data[k + 3] = 220; } }
        else { si.data[k] = 52; si.data[k + 1] = 20; si.data[k + 2] = 10; si.data[k + 3] = 140; }                                   // ขอบคม 1 ชั้นสีน้ำตาลแดงไหม้
      }
      sg.putImageData(si, 0, 0); hg.putImageData(hi, 0, 0);
      D.push({ x, y, r: 0, life, max: life, el: "scar", img: sc, hot: hc, bx, by, iw: W / Q, ih: H / Q }); if (D.length > MAXD) D.shift();
      for (let i = 0; i < 6; i++) { const d = rnd() * len; part(x + c * d, y + sn * d, (rnd() - 0.5) * 0.6, -1.2 - rnd() * 1.6, 0.5 + rnd() * 0.6, i & 1 ? "#ff7a2a" : "#ffd24a", 2, -1, 1); }
    },
    // รอยไหม้วงกลม (อาณาจักรยุบตัว): พื้นดำจางตรงกลาง ขอบวงไหม้เข้ม รอยร้าวแผ่ออก · ขอบไฟวิญญาณม่วงคุ 6 วิแรก
    burnRing(x, y, r, life) {
      const Q = 6, W = Math.ceil((r * 2 + 2) * Q), H = Math.ceil((r * 1.6 + 2) * Q), bx = x - r - 1, by = y - r * 0.8 - 1;
      const mk = () => { const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d"); return [cv, g, g.createImageData(W, H)]; };
      const [sc, sg, si] = mk(), [hc, hg, hi] = mk(), ph = rnd() * 6.283, cr = Array.from({ length: 9 }, (_, i) => i / 9 * 6.283 + rnd() * 0.4);
      for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
        const dx = bx + (px + 0.5) / Q - x, dy = (by + (py + 0.5) / Q - y) / 0.8, d = Math.hypot(dx, dy) / r, an = Math.atan2(dy, dx); if (d > 1.04) continue;
        const k = (py * W + px) * 4, edge = Math.abs(d - 0.97 - 0.02 * Math.sin(an * 7 + ph)) < 0.035;
        let crack = false; if (d > 0.15 && d < 0.95) for (const c of cr) { let da = an - c - 0.08 * Math.sin(d * 9 + c); da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) * d * r < 0.07) { crack = true; break; } }
        if (edge || crack) { si.data[k] = 18; si.data[k + 1] = 8; si.data[k + 2] = 24; si.data[k + 3] = 190; if (edge || d < 0.5) { hi.data[k] = 190; hi.data[k + 1] = 110; hi.data[k + 2] = 255; hi.data[k + 3] = 200; } }
        else if (d < 0.97) { si.data[k] = 14; si.data[k + 1] = 8; si.data[k + 2] = 18; si.data[k + 3] = (d < 0.3 ? 120 : 70) | 0; }
      }
      sg.putImageData(si, 0, 0); hg.putImageData(hi, 0, 0);
      D.push({ x, y, r: 0, life, max: life, el: "scar", img: sc, hot: hc, bx, by, iw: W / Q, ih: H / Q }); if (D.length > MAXD) D.shift();
    },
    // เดินเวลา: สนามธาตุพ่นอนุภาคต่อเนื่อง
    tick(dt, zones) {
      shake = Math.max(0, shake - dt * 2.2); flash = Math.max(0, flash - dt);
      for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.life -= dt; if (p.life <= 0) { P[i] = P[P.length - 1]; P.pop(); continue; } const k = Math.max(0, 1 - p.drag * dt); p.vx *= k; p.vy = p.vy * k + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
      for (let i = R.length - 1; i >= 0; i--) { R[i].life -= dt; if (R[i].life <= 0) R.splice(i, 1); }
      for (let i = B.length - 1; i >= 0; i--) { B[i].life -= dt; if (B[i].life <= 0) B.splice(i, 1); }
      for (let i = D.length - 1; i >= 0; i--) { D[i].life -= dt; if (D[i].life <= 0) D.splice(i, 1); }
      if (zones) for (const z of zones) {
        const el = ZEL[z.type]; if (!el) continue; const c = COL[el], n = Math.min(6, Math.ceil(z.r * z.r * dt * 5));
        for (let i = 0; i < n; i++) {
          const an = rnd() * 6.283, d = Math.sqrt(rnd()) * z.r, x = z.x + Math.cos(an) * d, y = z.y + Math.sin(an) * d * 0.8;
          if (el === "fire") part(x, y, (rnd() - 0.5) * 0.8, -2 - rnd() * 3, 0.4 + rnd() * 0.5, c[(rnd() * 3) | 0], rnd() < 0.3 ? 3 : 2, -2, 1);
          else if (el === "frost") part(x, y - 2 * rnd(), (rnd() - 0.5) * 2, 1 + rnd(), 0.5 + rnd() * 0.5, c[(rnd() * 2) | 0], 2, 0, 0.5);
          else if (el === "venom") part(x, y, 0, -0.6 - rnd(), 0.5 + rnd() * 0.6, c[1 + ((rnd() * 2) | 0)], rnd() < 0.4 ? 3 : 2, 0, 0.5);
          else if (el === "shock") { part(x, y, (rnd() - 0.5) * 8, (rnd() - 0.5) * 8, 0.12 + rnd() * 0.12, c[(rnd() * 2) | 0], 2, 0, 0); if (rnd() < 0.25) J.bolt(x + (rnd() - 0.5) * 1.5, y - 4 - rnd() * 3, x, y); }
          else part(x, y, (z.x - x) * 0.8, (z.y - y) * 0.8 - 0.5, 0.5 + rnd() * 0.4, c[1 + ((rnd() * 3) | 0)], 2, 0, 0);
        }
        if (z.env && !z.dec) { z.dec = 1; D.push({ x: z.x, y: z.y, r: z.r * 0.9, life: z.max + 10, max: z.max + 10, col: DECAL[el], el }); if (D.length > MAXD) D.shift(); }
      }
    },
    // รอยบนพื้น วาดก่อนตัวละคร
    drawDecals(ctx, cam) {
      const s = cam.s;
      for (const d of D) {
        if (d.img) { const X = Math.round(cam.x + d.bx * s), Y = Math.round(cam.y + d.by * s), w = Math.round(d.iw * s), h = Math.round(d.ih * s); ctx.globalAlpha = Math.min(1, d.life / 4) * 0.85; ctx.drawImage(d.img, X, Y, w, h); const hot = (d.life - d.max + 6) / 6; if (hot > 0) { ctx.globalAlpha = hot * (0.75 + 0.25 * Math.sin(d.life * 9 + d.x)); ctx.drawImage(d.hot, X, Y, w, h); } ctx.globalAlpha = 1; continue; }
        const a = Math.min(1, d.life / 4) * (d.el === "frost" ? 0.4 : 0.5), X = cam.x + d.x * s, Y = cam.y + d.y * s, px = Math.max(2, Math.round(s / 8));
        ctx.fillStyle = `rgba(${d.col},${a})`;
        for (let ry = -d.r; ry <= d.r; ry += px / s) {       // วงรีขอบหยักแบบพิกเซล
          const w = Math.sqrt(Math.max(0, d.r * d.r - ry * ry)) * (0.86 + 0.14 * Math.sin(ry * 9 + d.x * 3));
          ctx.fillRect(Math.round((X - w * s) / px) * px, Math.round((Y + ry * s * 0.8) / px) * px, Math.round(2 * w * s / px) * px, px);
        }
        if (d.el === "fire" && d.life > d.max - 6) { ctx.fillStyle = `rgba(255,120,40,${0.35 * (d.life - d.max + 6) / 6})`; for (let i = 0; i < 5; i++) ctx.fillRect(Math.round(X + Math.cos(i * 2.4 + d.y) * d.r * s * 0.6), Math.round(Y + Math.sin(i * 2.4 + d.y) * d.r * s * 0.45), px, px); }
      }
    },
    // อนุภาค วงคลื่น สายฟ้า วาดทับตัวละคร
    draw(ctx, cam, W, H) {
      const s = cam.s, u = Math.max(1, Math.round(s / 14));
      for (const r of R) { const k = 1 - r.life / r.max, rr = (r.r + (r.to - r.r) * (1 - (1 - k) * (1 - k))) * s; ctx.strokeStyle = r.col; ctx.globalAlpha = (1 - k) * 0.9; ctx.lineWidth = Math.max(2, u * 3 * (1 - k)); ctx.beginPath(); ctx.ellipse(cam.x + r.x * s, cam.y + r.y * s, rr, rr * 0.8, 0, 0, 6.283); ctx.stroke(); }
      ctx.globalAlpha = 1;
      for (const p of P) { const k = p.life / p.max, z = Math.max(1, Math.round(p.size * u * (k < 0.3 ? 0.6 : 1))); ctx.fillStyle = p.col; if (k < 0.25) ctx.globalAlpha = k * 4; ctx.fillRect(Math.round(cam.x + p.x * s), Math.round(cam.y + p.y * s), z, z); ctx.globalAlpha = 1; }
      for (const b of B) { for (const [lw, col] of [[u * 4, "rgba(255,216,60,.55)"], [u * 1.5, "#ffffff"]]) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); b.pts.forEach((q, i) => i ? ctx.lineTo(cam.x + q[0] * s, cam.y + q[1] * s) : ctx.moveTo(cam.x + q[0] * s, cam.y + q[1] * s)); ctx.stroke(); } }
      if (flash > 0) { ctx.fillStyle = `rgba(${flashCol},${flash * 1.6})`; ctx.fillRect(0, 0, W, H); }
    },
    offset(px) { if (shake <= 0) return [0, 0]; const m = shake * shake * px; return [Math.round((rnd() - 0.5) * 2 * m), Math.round((rnd() - 0.5) * 2 * m)]; },
    clear() { P.length = D.length = R.length = B.length = 0; shake = flash = 0; },
    count() { return { p: P.length, d: D.length }; },
  };
  return J;
}
