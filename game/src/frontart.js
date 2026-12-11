// อาคาร 14 แบบที่เดิมเป็นภาพแบนเส้นขอบดำ วาดใหม่ให้มีมิติแบบเดียวกับบ้าน: มุมเฉียง เห็นผนังหน้า ผนังข้างด้านเงา หลังคามุงเป็นแถว
// ทุกแบบมี 3 ขั้น (อัปเกรดแล้วโตขึ้นจริง) วาดด้วย Painter ของ pixelfx ผ่านชุดเครื่องมือ KIT ของ art.js
import { paint, KIT } from "./art.js";
import { hex, mix, RAMP } from "./grade.js";

const { cottage, bricks, barrel, crate, fence, yard, banner, groundShadow, roofRamp, STONE, TIMBER, SHINGLE, CLAY, STRAW, LIT } = KIT;
const GOLD = hex("#ffd76a"), WHITE = hex("#ffffff"), INK = hex("#14121c"), W = RAMP.wood;
const lamp = (p, x, base) => { p.rect(x, base - 8, 1, 8, TIMBER[0]); p.rect(x - 1, base - 10, 3, 3, TIMBER[1]); p.px(x, base - 9, LIT); p.glow(x + 0.5, base - 8.5, 4, hex("#ffb84a"), 0.55); };
const flag = (p, x, y, h, B) => { p.rect(x, y, 1, h, TIMBER[0]); p.rect(x + 1, y, 6, 4, B[3]); p.rect(x + 1, y + 3, 6, 1, B[1]); p.rect(x + 1, y, 6, 1, B[5]); p.px(x + 6, y + 4, B[3]); p.px(x, y - 1, GOLD); };
const smoke = (p, x, y) => { for (const [dx, dy, r, c] of [[0, 0, 1.5, "#8e8a96"], [2, -3, 2, "#a8a4b0"], [1, -7, 2.4, "#c2bec8"], [4, -11, 1.6, "#d8d4dc"]]) { p.circle(x + dx, y + dy, r, hex(c)); p.px(x + dx - 1, y + dy - 1, hex("#ecebf0")); } };
const steps = (p, x, base, w) => { p.rect(x - 1, base, w + 2, 2, STONE[3]); p.rect(x - 1, base, w + 2, 1, STONE[6]); p.rect(x, base - 1, w, 1, STONE[5]); p.rect(x - 1, base + 1, w + 2, 1, STONE[2]); };
const hay = (p, x, y) => { p.rect(x, y, 6, 4, STRAW[3]); p.rect(x, y, 6, 1, STRAW[5]); p.rect(x + 5, y, 1, 4, STRAW[1]); p.rect(x, y + 3, 6, 1, STRAW[1]); p.rect(x + 2, y, 1, 4, STRAW[2]); };
const logs = (p, x, y, n = 3) => { for (let i = 0; i < n; i++) { const lx = x + i * 4; p.rect(lx, y, 4, 3, W[2]); p.rect(lx, y, 4, 1, W[4]); p.px(lx + 1, y + 1, hex("#e8c890")); p.px(lx + 2, y + 1, W[5]); } };
// กล่องหินมุมเฉียง: ผนังหน้าอิฐ ผนังข้างเงา ด้านบนสว่าง · crenel = ใบเสมา
function keep(p, x, base, w, h, o = {}) {
  const dx = o.dx ?? 6, dy = o.dy ?? 4, top = base - h, S = o.S || STONE;
  p.poly([[x + w, base + 1], [x + w + dx + 1, base - dy + 1], [x + w + dx + 1, top - dy], [x + w, top]], S[0]);
  p.poly([[x + w, base], [x + w + dx, base - dy], [x + w + dx, top - dy], [x + w, top]], (px, py) => { const v = py + (px - x - w) * dy / dx; return Math.floor(v) % 3 === 0 || Math.floor(px + Math.floor(v / 3) * 2) % 4 === 0 ? S[1] : S[2]; });
  bricks(p, x, top, w, h, S, o.seed || 7, 5, 3);
  p.poly([[x, top], [x + w, top], [x + w + dx, top - dy], [x + dx, top - dy]], S[5]); p.line(x, top, x + w, top, S[6]);
  if (o.crenel) { for (let i = 0; i + 2 < w + 1; i += 4) { p.rect(x + i, top - 3, 3, 3, S[4]); p.rect(x + i, top - 3, 3, 1, S[6]); p.px(x + i + 2, top - 2, S[2]); } for (let i = 1; i < dx; i += 3) { const yy = top - Math.round(i * dy / dx); p.rect(x + w + i, yy - 3, 2, 3, S[2]); p.px(x + w + i, yy - 3, S[4]); } }
  for (const [wx, wy] of o.slits || []) { p.rect(x + wx - 1, top + wy - 1, 4, 6, S[1]); p.rect(x + wx, top + wy, 2, 4, LIT); p.px(x + wx, top + wy, WHITE); }
  if (o.door) { const d0 = x + Math.floor(w / 2) - 3; p.rect(d0 - 1, base - 9, 8, 9, S[1]); p.rect(d0, base - 8, 6, 8, TIMBER[2]); p.rect(d0 + 3, base - 8, 1, 8, TIMBER[0]); p.rect(d0, base - 5, 6, 1, STONE[2]); }
}
// หลังคาทรงปิรามิดของหอ: หน้าสว่าง ข้างเงา มุงเป็นแถว
function spire(p, x, top, w, h, R, o = {}) {
  const dx = o.dx ?? 6, dy = o.dy ?? 4, ax = x + (w + dx) / 2, ay = top - dy / 2 - h;
  p.poly([[x - 2, top + 1], [x + w + 1, top + 1], [x + w + dx + 2, top - dy + 1], [ax, ay - 1]], R[0]);
  p.poly([[x + w, top], [x + w + dx + 1, top - dy], [ax, ay]], (px, py) => (Math.floor(py) % 2 ? R[1] : R[2]));
  p.poly([[x - 1, top], [x + w, top], [ax, ay]], (px, py) => { const t = Math.floor(py - ay); return t % 2 ? R[2] : Math.floor(px + t) % 4 ? R[4] : R[3]; });
  p.line(x - 1, top, ax, ay, R[5]); p.line(x - 1, top, x + w, top, R[0]); p.px(ax, ay - 1, GOLD); p.px(ax, ay - 2, GOLD);
}

/* ---------- อาคารทรงเรือน: ขั้น 1 เรือนเดี่ยว · ขั้น 2 สองชั้น + เรือนข้าง · ขั้น 3 เพิ่มหอหลังคาสีประเทศ บันไดหิน โคม ---------- */
const HALLS = {
  tavern: { wall: "timber", roof: () => roofRamp("#9a3422"), chimney: 1 },
  sawmill: { wall: "plank", roof: () => SHINGLE, wins: 0 },
  stable: { wall: "plank", roof: () => STRAW, thatch: true, wide: 1, nodoor: 1 },
  weaver: { wall: "timber", roof: () => roofRamp("#8a5aa8") },
  winery: { wall: "stone", roof: () => CLAY },
  jeweler: { wall: "timber", roof: () => roofRamp("#2a6a8a") },
  siege: { wall: "plank", roof: () => roofRamp("#6a2418"), wide: 1, bigdoor: 1, wins: 0 },
  academy: { wall: "stone", roof: () => roofRamp("#4a3a9a"), narrow: 1 },
  temple: { wall: "stone", roof: () => roofRamp("#c8502a"), nodoor: 1, wins: 0 },
};
const EXTRA = {
  tavern(p, L, G, B) {                                 // ป้ายแขวนรูปแก้ว ถังเบียร์ ระเบียงชั้นสอง ควันปล่อง
    const sx = G.x + G.w + 2, sy = G.top + 2; p.rect(sx, sy, 6, 1, TIMBER[0]); p.rect(sx + 2, sy + 1, 4, 5, W[3]); p.rect(sx + 2, sy + 1, 4, 1, W[5]); p.rect(sx + 3, sy + 3, 2, 2, GOLD); p.px(sx + 3, sy + 2, WHITE);
    barrel(p, G.x - 5, G.base - 5); if (L >= 2) barrel(p, G.x - 9, G.base - 5);
    if (L >= 2) { const by = G.top + 9; p.rect(G.x - 1, by, G.w + 1, 1, W[5]); p.rect(G.x - 1, by + 1, G.w + 1, 1, W[2]); for (let x = G.x; x < G.x + G.w; x += 3) p.rect(x, by - 3, 1, 3, W[3]); p.rect(G.x - 1, by - 4, G.w + 1, 1, W[4]); }
    if (L >= 3) smoke(p, G.x + G.chim + 2, G.ridge - 8);
  },
  sawmill(p, L, G, B) {                                // ใบเลื่อยวงเดือน กองซุง ปั้นจั่นยกซุง
    const cx = G.x + G.w + 12, cy = G.base - 8, r = L >= 2 ? 7 : 6;
    p.rect(cx - 8, G.base - 3, 17, 3, W[2]); p.rect(cx - 8, G.base - 3, 17, 1, W[4]); p.circle(cx, cy, r, STONE[1]); p.circle(cx, cy, r - 1, STONE[4]); p.circle(cx - 1, cy - 1, r - 3, STONE[5]); p.circle(cx, cy, 1.6, STONE[1]);
    for (let a = 0; a < 10; a++) p.px(Math.round(cx + Math.cos(a * 0.628) * r), Math.round(cy + Math.sin(a * 0.628) * r), STONE[6]);
    logs(p, G.x - 9, G.base - 3, 2); if (L >= 2) { logs(p, G.x - 11, G.base - 3, 3); logs(p, G.x - 9, G.base - 6, 2); }
    if (L >= 3) { const mx = cx + 5; p.rect(mx, G.top - 12, 2, G.base - G.top + 12, W[3]); p.rect(mx + 1, G.top - 12, 1, G.base - G.top + 12, W[1]); p.line(mx, G.top - 11, mx - 12, G.top - 5, W[4]); p.rect(mx - 12, G.top - 5, 1, 7, STONE[1]); logs(p, mx - 14, G.top + 2, 1); }
  },
  stable(p, L, G, B) {                                 // ซองม้า 3 ช่อง หัวม้าโผล่ ฟ่อนฟาง
    const n = 3, sw = Math.floor((G.w - 4) / n);
    for (let i = 0; i < n; i++) { const x = G.x + 2 + i * (sw + 1); p.rect(x, G.base - 9, sw, 9, TIMBER[0]); p.rect(x + 1, G.base - 8, sw - 2, 8, hex("#1c120a")); p.rect(x + 1, G.base - 4, sw - 2, 4, W[3]); p.rect(x + 1, G.base - 4, sw - 2, 1, W[5]);
      if (i !== 1 || L >= 2) { const c = [hex("#8a5a34"), hex("#d8d0c0"), hex("#4a3424")][i]; p.rect(x + 2, G.base - 8, 3, 4, c); p.rect(x + 1, G.base - 6, 2, 2, c); p.px(x + 3, G.base - 7, INK); p.px(x + 3, G.base - 9, c); } }
    hay(p, G.x + G.w + 3, G.base - 4); if (L >= 2) { hay(p, G.x + G.w + 8, G.base - 4); hay(p, G.x + G.w + 5, G.base - 8); }
    if (L >= 2) { p.rect(G.x + G.w / 2 - 3, G.top + 2, 6, 5, TIMBER[0]); p.rect(G.x + G.w / 2 - 2, G.top + 3, 4, 4, STRAW[3]); p.rect(G.x + G.w / 2 - 2, G.top + 3, 4, 1, STRAW[5]); }
  },
  weaver(p, L, G, B) {                                 // ราวตากผ้าย้อมสี ถังย้อม
    const x0 = G.x - 10, x1 = G.x - 1, y = G.base - 12; p.rect(x0, y, 1, 12, W[2]); p.line(x0, y, x1 + 2, y + 1, TIMBER[1]);
    [hex("#e05a8a"), hex("#5ab0e0"), hex("#e8c44a")].slice(0, L >= 2 ? 3 : 2).forEach((c, i) => { p.rect(x0 + 1 + i * 3, y + 1, 3, 6 + (i % 2), c); p.rect(x0 + 1 + i * 3, y + 1, 1, 6 + (i % 2), mix(c, WHITE, 0.35)); p.rect(x0 + 3 + i * 3, y + 1, 1, 6 + (i % 2), mix(c, INK, 0.3)); });
    if (L >= 2) { const vx = G.x + G.w + 4; p.rect(vx, G.base - 5, 6, 5, W[3]); p.rect(vx, G.base - 5, 6, 1, hex("#bfe4f8")); p.rect(vx + 1, G.base - 4, 4, 1, hex("#5ab0e0")); p.rect(vx + 5, G.base - 5, 1, 5, W[1]); }
    if (L >= 3) for (let i = 0; i < 5; i++) { const bx = G.x + 2 + i * 5, by = G.top - 2 + (i % 2); p.rect(bx, by, 3, 4, [B[3], hex("#f2ead6"), hex("#e8c44a")][i % 3]); p.px(bx + 1, by + 4, [B[3], hex("#f2ead6"), hex("#e8c44a")][i % 3]); }
  },
  winery(p, L, G, B) {                                 // ถังไวน์ซ้อน ซุ้มองุ่น
    const bx = G.x - 9, by = G.base; barrel(p, bx, by - 5); barrel(p, bx + 4, by - 5); if (L >= 2) barrel(p, bx + 2, by - 10);
    const tx = G.x + G.w + 4; for (let i = 0; i < (L >= 2 ? 4 : 2); i++) { const x = tx + i * 3; p.rect(x, by - 9, 1, 9, W[2]); p.px(x + 1, by - 7, hex("#4a9a3a")); p.px(x - 1, by - 5, hex("#7a2a8a")); p.px(x + 1, by - 3, hex("#9a3aaa")); p.px(x - 1, by - 8, hex("#5ab04a")); } p.rect(tx - 1, by - 9, (L >= 2 ? 4 : 2) * 3, 1, W[4]);
  },
  jeweler(p, L, G, B) {                                // ป้ายอัญมณี ตู้โชว์ ยอดคริสตัลเรืองแสง
    const sx = G.x + G.w + 2, sy = G.top + 2; p.rect(sx, sy, 6, 1, TIMBER[0]); p.poly([[sx + 4, sy + 1], [sx + 7, sy + 4], [sx + 4, sy + 7], [sx + 1, sy + 4]], hex("#2a8ab0")); p.poly([[sx + 4, sy + 2], [sx + 6, sy + 4], [sx + 4, sy + 6], [sx + 2, sy + 4]], hex("#7fe0ff")); p.px(sx + 3, sy + 3, WHITE);
    const cx = G.x - 8; p.rect(cx, G.base - 6, 7, 6, W[3]); p.rect(cx, G.base - 6, 7, 3, hex("#bfe4f8")); p.rect(cx, G.base - 6, 7, 1, WHITE); p.px(cx + 1, G.base - 5, hex("#ff5a8a")); p.px(cx + 3, G.base - 5, GOLD); p.px(cx + 5, G.base - 5, hex("#6ae08a"));
    if (L >= 3 && G.tower) { const [tx, ty] = G.tower; p.poly([[tx, ty - 9], [tx + 3, ty - 4], [tx, ty + 1], [tx - 3, ty - 4]], hex("#2a8ab0")); p.poly([[tx, ty - 8], [tx + 2, ty - 4], [tx, ty], [tx - 2, ty - 4]], hex("#7fe0ff")); p.poly([[tx, ty - 8], [tx, ty], [tx - 2, ty - 4]], hex("#d8f6ff")); p.glow(tx, ty - 4, 6, hex("#7fe0ff"), 0.55); }
  },
  siege(p, L, G, B) {                                  // คานเครื่องยิงหินพาดเหนือหลังคา ถ่วงน้ำหนัก กองกระสุนหิน
    const ax = G.x + 4, ay = G.top - 1, bx = G.x + G.w + 8, by = G.ridge - (L >= 2 ? 12 : 8);
    for (let t = -1; t <= 1; t++) p.line(ax, ay + t, bx, by + t, t < 0 ? W[5] : t ? W[1] : W[3]); p.rect(ax - 3, ay - 1, 6, 6, STONE[2]); p.rect(ax - 3, ay - 1, 6, 1, STONE[5]); p.rect(ax + 2, ay - 1, 1, 6, STONE[1]);
    p.line(bx, by, bx + 2, by + 5, TIMBER[0]); p.circle(bx + 2, by + 7, 2.4, STONE[1]); p.circle(bx + 2, by + 7, 1.6, STONE[4]); p.px(bx + 1, by + 6, STONE[6]);
    for (const [x, y] of (L >= 2 ? [[0, 0], [4, 0], [8, 0], [2, -3], [6, -3], [4, -6]] : [[0, 0], [4, 0], [2, -3]])) { p.circle(G.x - 10 + x, G.base - 2 + y, 2, STONE[1]); p.circle(G.x - 10 + x, G.base - 2 + y, 1.3, STONE[4]); p.px(G.x - 11 + x, G.base - 3 + y, STONE[6]); }
  },
  academy(p, L, G, B) {                                // ธงดาว กองตำรา โดมหอดูดาว
    banner(p, G.x + 2, G.top + 8, B); p.px(G.x + 3, G.top + 10, GOLD);
    if (L >= 2) { const x = G.x + G.w + 5, y = G.base; for (let i = 0; i < 3; i++) { p.rect(x + (i % 2), y - 2 - i * 2, 5, 2, [hex("#8a3020"), hex("#2a6a8a"), hex("#4a8a3a")][i]); p.rect(x + (i % 2), y - 2 - i * 2, 5, 1, hex("#f2ead6")); } }
    if (L >= 3 && G.tower) { const [tx, ty] = G.tower; p.line(tx + 2, ty - 6, tx + 8, ty - 12, STONE[1]); p.line(tx + 3, ty - 6, tx + 9, ty - 12, STONE[5]); p.px(tx + 9, ty - 13, GOLD); }
  },
  temple(p, L, G, B) {                                 // เสาหินหน้าวิหาร ประตูโค้ง ตราอาทิตย์ทอง
    const n = G.w >= 26 ? 5 : 4; for (let i = 0; i < n; i++) { const x = Math.round(G.x + 1 + i * (G.w - 4) / (n - 1)); p.rect(x, G.top + 2, 3, G.base - G.top - 2, STONE[5]); p.rect(x, G.top + 2, 1, G.base - G.top - 2, STONE[6]); p.rect(x + 2, G.top + 2, 1, G.base - G.top - 2, STONE[3]); p.rect(x - 1, G.top + 2, 5, 1, STONE[6]); p.rect(x - 1, G.base - 1, 5, 1, STONE[4]); }
    const dc = G.x + Math.floor(G.w / 2); p.rect(dc - 3, G.base - 9, 6, 9, TIMBER[0]); p.rect(dc - 2, G.base - 8, 4, 8, hex("#3a2412")); p.px(dc - 2, G.base - 9, TIMBER[0]); p.px(dc + 1, G.base - 9, TIMBER[0]); p.px(dc, G.base - 4, GOLD);
    const sy = G.top - 5; p.circle(dc + 4, sy, 3, hex("#a87820")); p.circle(dc + 4, sy, 2, GOLD); p.px(dc + 3, sy - 1, WHITE); p.glow(dc + 4, sy, 5, GOLD, 0.35);
    steps(p, G.x - 1, G.base, G.w + 1);
  },
};
function hall(kind, color, L) {
  const D = HALLS[kind], B = roofRamp(color), R = D.roof(), wd = D.wide ? 6 : D.narrow ? -7 : 0;
  const cw = [50, 60, 70][L - 1] + (D.wide ? 6 : 0), ch = [46, 54, 68][L - 1] + (D.narrow ? 8 : 0);
  return paint(cw, ch, p => {
    const g = ch - 4, G = { base: g };
    const mx = [12, 16, 20][L - 1] + (D.narrow ? 3 : 0), mw = [24, 26, 28][L - 1] + wd, wh = [11, 18, 19][L - 1] + (D.narrow ? 8 : 0), rh = [12, 13, 14][L - 1] + (D.narrow ? 3 : 0);
    yard(p, cw / 2, g, cw / 2 - 2, 3.2); groundShadow(p, mx + mw / 2 + 4, g, mw / 2 + 6, 2.2);
    if (L >= 3) {                                      // หอสูงด้านหลัง หลังคาสีประเทศ
      const tx = mx - 13, th = wh + 14;
      if (kind === "academy" || kind === "temple") { keep(p, tx, g - 2, 11, th, { seed: 31, slits: [[4, 5], [4, 16]] }); const cx = tx + 8.5, cy = g - 2 - th - 4; p.circle(cx, cy, 8, kind === "temple" ? hex("#a87820") : B[0]); p.circle(cx, cy, 7, kind === "temple" ? GOLD : B[3]); p.circle(cx - 2, cy - 2, 3, kind === "temple" ? hex("#fff2b0") : B[5]); p.rect(tx - 1, g - 2 - th - 3, 19, 2, STONE[5]); p.rect(tx - 1, g - 2 - th - 1, 19, 1, STONE[2]); p.rect(cx, cy - 12, 1, 5, GOLD); if (kind === "temple") p.rect(cx - 2, cy - 10, 5, 1, GOLD); G.tower = [cx, cy]; }
      else { cottage(p, { x: tx, base: g - 2, w: 12, wh: th, dx: 7, dy: 4, rh: 14, wall: "stone", roof: B, wins: [[4, 4, 3, 4], [4, 15, 3, 4]], seed: 131, sideWin: false }); flag(p, tx + 9, g - 2 - th - 2 - 14 - 9, 10, B); G.tower = [tx + 9.5, g - 2 - th - 2 - 14 - 1]; }
    }
    if (L >= 2) cottage(p, { x: mx - (L >= 3 ? 5 : 12), base: g - 1, w: 11, wh: 9, dx: 6, dy: 4, rh: 9, wall: D.wall, roof: R, thatch: D.thatch, wins: [[4, 3]], seed: 83, sideWin: false });
    const wins = D.wins === 0 ? (L >= 2 ? [[3, 2], [mw - 7, 2]] : []) : L >= 2 ? [[3, 2], [Math.floor(mw / 2) - 2, 2], [mw - 7, 2], [3, 11], [mw - 7, 11]] : [[3, 3], [mw - 7, 3]];
    const door = D.nodoor ? undefined : Math.floor(mw / 2) - (D.bigdoor ? 5 : 2), chim = D.chimney ? mw - 9 : undefined;
    cottage(p, { x: mx, base: g, w: mw, wh, dx: 9, dy: 5, rh, wall: D.wall, roof: R, thatch: D.thatch, wins, door, doorW: D.bigdoor ? 10 : L >= 2 ? 5 : 4, doorH: D.bigdoor ? 10 : 7, doorC: D.bigdoor ? hex("#1c120a") : undefined, chimney: chim, seed: 41 + kind.length * 7 });
    Object.assign(G, { x: mx, w: mw, top: g - wh, ridge: g - 2.5 - wh - rh, chim: chim || 0 });
    if (door !== undefined && !D.bigdoor) banner(p, mx + door + (L >= 2 ? 7 : 6), g - 9, B);
    EXTRA[kind](p, L, G, B);
    if (L >= 3) { if (kind !== "temple" && door !== undefined) steps(p, mx + door - 2, g, 9); lamp(p, mx - 2, g + 2); lamp(p, mx + mw + 3, g + 1); }
  });
}

/* ---------- แบบเฉพาะ ---------- */
const CUSTOM = {
  // หอคอยป้องกัน: หอหินมีผนังข้าง ใบเสมา · สูงขึ้นตามขั้น · ขั้น 3 มีป้อมบริวารหลังคาแหลม
  tower(color, L) {
    const B = roofRamp(color), h = [34, 42, 50][L - 1], cw = L >= 3 ? 56 : 36, ch = h + 26;
    return paint(cw, ch, p => {
      const g = ch - 4, x = cw / 2 - 9; yard(p, cw / 2, g, cw / 2 - 3, 3); groundShadow(p, cw / 2 + 3, g, 13, 2.2);
      if (L >= 3) for (const sx of [x - 13, x + 17]) { keep(p, sx, g - 1, 9, 24, { dx: 5, dy: 3, seed: sx, slits: [[3, 6]] }); spire(p, sx, g - 25, 9, 11, roofRamp("#8a3020"), { dx: 5, dy: 3 }); }
      if (L >= 2) { keep(p, x - 3, g, 20, 6, { dx: 7, dy: 4, seed: 5 }); }
      keep(p, x, g - (L >= 2 ? 4 : 0), 14, h, { seed: 11, slits: L >= 2 ? [[6, 8], [6, 22]] : [[6, 10]], door: true });
      const top = g - (L >= 2 ? 4 : 0) - h; keep(p, x - 2, top + 1, 18, 5, { dx: 7, dy: 4, crenel: true, seed: 13 });      // เชิงเทินยื่น
      if (L >= 3) { p.rect(x - 1, top + 9, 16, 2, W[2]); p.rect(x - 1, top + 9, 16, 1, W[4]); for (let i = 0; i < 16; i += 5) p.rect(x - 1 + i, top + 11, 1, 3, W[1]); }
      flag(p, x + 9, top - 20, 13, B); if (L >= 2) { lamp(p, x - 5, g + 2); } if (L >= 3) lamp(p, x + 24, g + 1);
    });
  },
  // อนุสาวรีย์: เสาโอเบลิสก์สองหน้า (สว่าง/เงา) บนฐานหินสามมิติ · ขั้น 2 กระถางไฟ · ขั้น 3 ฐานขั้นบันได ยอดทอง ธง
  monument(color, L) {
    const B = roofRamp(color), h = [30, 38, 46][L - 1], cw = L >= 3 ? 52 : 36, ch = h + 22;
    return paint(cw, ch, p => {
      const g = ch - 4, cx = cw / 2; yard(p, cx, g, cw / 2 - 3, 3); groundShadow(p, cx + 3, g, 12, 2);
      if (L >= 3) keep(p, cx - 15, g, 26, 3, { dx: 6, dy: 3, seed: 3 });
      const by = g - (L >= 3 ? 3 : 0); keep(p, cx - 10, by, 16, 5, { dx: 5, dy: 3, seed: 4 }); keep(p, cx - 7, by - 5, 10, 5, { dx: 4, dy: 2, seed: 6 });
      p.rect(cx - 5, by - 9, 6, 2, GOLD); p.rect(cx - 5, by - 9, 6, 1, hex("#fff2b0"));
      const y0 = by - 10, ty = y0 - h;
      p.poly([[cx - 6, y0], [cx - 1, y0], [cx - 1, ty + 5], [cx - 4, ty + 5]], (px, py) => (Math.floor(py) % 7 === 0 ? STONE[4] : px < cx - 4 ? STONE[6] : STONE[5]));
      p.poly([[cx - 1, y0], [cx + 3, y0 - 2], [cx + 1, ty + 4], [cx - 1, ty + 5]], (px, py) => (Math.floor(py) % 7 === 0 ? STONE[1] : STONE[2]));
      p.poly([[cx - 4, ty + 5], [cx - 1, ty + 5], [cx - 1.5, ty]], L >= 3 ? GOLD : STONE[6]); p.poly([[cx - 1, ty + 5], [cx + 1, ty + 4], [cx - 1.5, ty]], L >= 3 ? hex("#a87820") : STONE[3]);
      for (let y = y0 - 8; y > ty + 10; y -= 9) { p.rect(cx - 4, y, 2, 2, B[3]); p.px(cx - 4, y, B[5]); }
      if (L >= 3) p.glow(cx - 1.5, ty + 2, 5, GOLD, 0.4);
      if (L >= 2) for (const bx of [cx - 15, cx + 9]) { p.rect(bx, g - 6, 5, 2, STONE[2]); p.rect(bx, g - 6, 5, 1, STONE[5]); p.rect(bx + 2, g - 4, 1, 4, STONE[1]); p.px(bx + 2, g - 7, hex("#ff7a2c")); p.px(bx + 1, g - 7, GOLD); p.px(bx + 2, g - 8, LIT); p.glow(bx + 2.5, g - 7, 4, hex("#ff9a3a"), 0.5); }
      if (L >= 3) { flag(p, cx - 21, g - 30, 30, B); flag(p, cx + 16, g - 30, 30, B); }
      p.rect(cx - 14, g - 2, 2, 2, hex("#3a7a3a")); p.px(cx - 14, g - 3, hex("#ff8ab0")); p.rect(cx + 10, g - 2, 2, 2, hex("#3a7a3a")); p.px(cx + 11, g - 3, hex("#ffd84a"));
    });
  },
  // ลานฝึก: ลานดิน รั้ว หุ่นฟาง ราวอาวุธ · ขั้น 2 โรงฝึกมีหลังคา · ขั้น 3 โรงฝึกสองชั้นหลังคาซ้อน ธงคู่
  dojo(color, L) {
    const B = roofRamp(color), cw = [50, 58, 66][L - 1], ch = [40, 50, 62][L - 1];
    return paint(cw, ch, p => {
      const g = ch - 5, R = roofRamp("#8a3020"); yard(p, cw / 2, g, cw / 2 - 2, 5);
      if (L >= 2) { const hx = cw / 2 - 15; groundShadow(p, cw / 2 + 4, g - 6, 18, 2);
        cottage(p, { x: hx, base: g - 7, w: 26, wh: L >= 3 ? 16 : 11, dx: 9, dy: 5, rh: 11, wall: "plank", roof: R, door: 9, doorW: 8, doorH: 8, doorC: hex("#1c120a"), wins: L >= 3 ? [[3, 2], [19, 2]] : [], seed: 51, sideWin: false });
        if (L >= 3) { const ty = g - 7 - 16 - 2.5 - 11; cottage(p, { x: hx + 6, base: ty + 4, w: 14, wh: 4, dx: 7, dy: 4, rh: 8, wall: "plank", roof: R, seed: 53, sideWin: false }); p.px(hx + 16, ty - 9, GOLD); p.px(hx + 17, ty - 9, GOLD); } }
      else { p.rect(8, g - 16, 1, 12, W[2]); p.rect(22, g - 16, 1, 12, W[2]); p.poly([[5, g - 15], [26, g - 15], [22, g - 21], [9, g - 21]], SHINGLE[0]); p.poly([[6, g - 16], [25, g - 16], [21, g - 20], [10, g - 20]], (x, y) => (Math.floor(y) % 2 ? SHINGLE[2] : SHINGLE[4])); }
      const dx = 7, dy = g - 2;                         // หุ่นฟาง
      p.rect(dx + 2, dy - 12, 1, 12, W[2]); p.rect(dx - 1, dy - 9, 7, 1, W[3]); p.rect(dx, dy - 9, 5, 6, STRAW[3]); p.rect(dx, dy - 9, 1, 6, STRAW[5]); p.rect(dx + 4, dy - 9, 1, 6, STRAW[1]); p.rect(dx + 1, dy - 13, 3, 3, STRAW[4]); p.px(dx + 2, dy - 6, hex("#c8402a"));
      const rx = cw - 17;                                // ราวอาวุธ
      p.rect(rx, dy - 9, 1, 9, W[2]); p.rect(rx + 9, dy - 9, 1, 9, W[2]); p.rect(rx, dy - 8, 10, 1, W[4]); p.rect(rx + 2, dy - 13, 1, 12, STONE[5]); p.px(rx + 2, dy - 14, STONE[6]); p.rect(rx + 5, dy - 12, 1, 11, W[3]); p.poly([[rx + 4, dy - 12], [rx + 7, dy - 12], [rx + 5.5, dy - 16]], STONE[5]); p.rect(rx + 7, dy - 11, 1, 10, STONE[4]); p.rect(rx + 6, dy - 9, 3, 1, GOLD);
      fence(p, 2, g + 3, cw - 4); flag(p, cw / 2 + 12, g - (L >= 2 ? 34 + (L - 2) * 6 : 24), 12, B);
      if (L >= 3) { flag(p, 2, g - 22, 20, B); lamp(p, cw / 2 - 8, g + 2); lamp(p, cw / 2 + 6, g + 2); }
    });
  },
  // คอกสัตว์: ทุ่งหญ้าล้อมรั้ว โรงนา วัว ไก่ · ขั้น 2 โรงนาใหญ่ ฟ่อนฟาง · ขั้น 3 ไซโลหินหลังคาแหลม
  ranch(color, L) {
    const B = roofRamp(color), cw = [52, 60, 70][L - 1], ch = [40, 48, 62][L - 1];
    return paint(cw, ch, p => {
      const g = ch - 5, R = roofRamp("#7a2a1e"), GR = ["#3a6a2c", "#4c8438", "#62a048", "#7ab85a"].map(hex), sx = L >= 3 ? 14 : 2;
      p.ellipse(cw / 2, g, cw / 2 - 1, 6, GR[0]); p.ellipse(cw / 2, g - 0.5, cw / 2 - 3, 5, (d, a) => (Math.floor(a * 11 + d * 9) % 5 ? GR[1] : GR[2]));
      if (L >= 3) { keep(p, 2, g - 4, 10, 34, { dx: 5, dy: 3, seed: 9, slits: [[4, 8]] }); spire(p, 2, g - 38, 10, 12, B, { dx: 5, dy: 3 }); for (let y = g - 32; y < g - 6; y += 7) p.rect(2, y, 10, 1, STONE[2]); }
      groundShadow(p, sx + 16, g - 6, 15, 2);
      cottage(p, { x: sx, base: g - 7, w: L >= 2 ? 22 : 17, wh: L >= 2 ? 14 : 10, dx: 8, dy: 5, rh: L >= 2 ? 12 : 10, wall: "plank", roof: R, door: L >= 2 ? 7 : 5, doorW: 7, doorH: 8, doorC: hex("#5a1c14"), seed: 61, sideWin: false });
      { const dx0 = sx + (L >= 2 ? 7 : 5), by = g - 7; p.line(dx0, by - 8, dx0 + 6, by - 1, hex("#f2ead6")); p.line(dx0 + 6, by - 8, dx0, by - 1, hex("#f2ead6")); if (L >= 2) { p.rect(sx + 9, by - 13, 4, 3, hex("#1c120a")); p.rect(sx + 9, by - 13, 4, 1, STRAW[4]); } }
      const cx = cw - 20, cy = g - 4;                   // วัว
      p.rect(cx, cy - 4, 8, 4, hex("#f0ece0")); p.rect(cx, cy - 4, 8, 1, WHITE); p.rect(cx + 2, cy - 4, 3, 2, hex("#3a2c20")); p.rect(cx + 6, cy - 2, 2, 2, hex("#3a2c20")); p.rect(cx + 8, cy - 5, 3, 3, hex("#f0ece0")); p.px(cx + 10, cy - 4, INK); p.px(cx + 8, cy - 6, hex("#c8b8a0")); p.rect(cx + 1, cy, 1, 2, hex("#c8c0b0")); p.rect(cx + 6, cy, 1, 2, hex("#c8c0b0")); p.px(cx + 10, cy - 3, hex("#f0a0a0"));
      p.rect(cw - 28, g, 2, 2, WHITE); p.px(cw - 26, g - 1, hex("#e04a3a")); p.px(cw - 25, g, hex("#e8a030"));                // ไก่
      if (L >= 2) { hay(p, cw - 10, g - 9); hay(p, cw - 15, g - 8); if (L >= 3) { hay(p, cw - 12, g - 13); lamp(p, sx + 28, g + 1); flag(p, 9, g - 62, 10, B); } }
      fence(p, 3, g + 4, cw - 6);
    });
  },
  // ท่าเรือ: น้ำ สะพานไม้มีหน้าตัด กระท่อมท่า เรือใบธงประเทศ · ขั้น 2 โกดังและปั้นจั่น · ขั้น 3 ประภาคารมีไฟ
  port(color, L) {
    const B = roofRamp(color), cw = [56, 64, 72][L - 1], ch = [46, 52, 66][L - 1];
    return paint(cw, ch, p => {
      const g = ch - 8, WT = ["#1c4a78", "#2a6498", "#3c82b8", "#6aaad8", "#a8d4f0"].map(hex), hx = L >= 3 ? 16 : 4;
      p.rect(0, g, cw, 8, WT[1]); for (let y = 0; y < 8; y += 2) for (let x = (y * 3) % 7; x < cw; x += 7) p.rect(x, g + y, 3, 1, y < 2 ? WT[3] : WT[2]); p.rect(0, g, cw, 1, WT[4], 0.5); p.rect(0, g + 7, cw, 1, WT[0]);
      const pw = hx + (L >= 2 ? 34 : 26);               // สะพานท่า
      for (let x = 3; x < pw; x += 8) { p.rect(x, g - 2, 2, 9, W[1]); p.px(x, g - 2, W[3]); }
      p.rect(1, g - 5, pw, 3, W[4]); for (let x = 1; x < pw; x += 4) p.rect(x, g - 5, 1, 3, W[2]); p.rect(1, g - 5, pw, 1, W[5]); p.rect(1, g - 2, pw, 2, W[2]); p.rect(1, g - 1, pw, 1, W[1]);
      if (L >= 3) {                                    // ประภาคาร
        const lx = 3, lb = g - 5, lh = 38; p.poly([[lx + 9, lb], [lx + 13, lb - 3], [lx + 12, lb - lh - 2], [lx + 9, lb - lh]], (x, y) => (Math.floor((lb - y) / 8) % 2 ? hex("#7a2418") : hex("#b0a898")));
        p.poly([[lx, lb], [lx + 9, lb], [lx + 8, lb - lh], [lx + 1, lb - lh]], (x, y) => { const red = Math.floor((lb - y) / 8) % 2; return x < lx + 2 ? (red ? hex("#e06a48") : WHITE) : red ? hex("#b84a2c") : hex("#ece6d8"); });
        p.rect(lx - 1, lb - lh - 2, 14, 2, STONE[5]); p.rect(lx - 1, lb - lh - 1, 14, 1, STONE[2]); p.rect(lx + 1, lb - lh - 8, 9, 6, STONE[1]); p.rect(lx + 2, lb - lh - 7, 7, 4, LIT); p.rect(lx + 4, lb - lh - 7, 3, 4, WHITE); p.glow(lx + 5.5, lb - lh - 5, 9, hex("#ffe08a"), 0.6);
        spire(p, lx + 1, lb - lh - 8, 9, 8, B, { dx: 3, dy: 2 }); p.rect(lx + 3, lb - 7, 3, 7, TIMBER[2]); p.rect(lx + 3, lb - 22, 2, 3, hex("#22304a"));
      }
      if (L >= 2) cottage(p, { x: hx + 12, base: g - 6, w: 18, wh: 15, dx: 8, dy: 4, rh: 11, wall: "plank", roof: SHINGLE, wins: [[3, 3], [11, 3]], door: 6, doorW: 6, doorH: 7, seed: 73, sideWin: false });
      cottage(p, { x: hx, base: g - 5, w: 14, wh: 9, dx: 7, dy: 4, rh: 9, wall: "plank", roof: roofRamp("#8a3020"), door: 5, doorW: 4, doorH: 6, wins: [[1, 2]], seed: 71, sideWin: false });
      barrel(p, hx + 16, g - 10); crate(p, hx + 21, g - 10, 5);
      if (L >= 2) { const kx = hx + 36; p.rect(kx, g - 26, 2, 22, W[3]); p.rect(kx + 1, g - 26, 1, 22, W[1]); p.line(kx, g - 25, kx + 9, g - 20, W[4]); p.rect(kx + 9, g - 20, 1, 6, STONE[1]); crate(p, kx + 7, g - 14, 5); }
      const bx = cw - 21, by = g + 2;                    // เรือใบ
      p.poly([[bx, by - 3], [bx + 18, by - 3], [bx + 15, by + 3], [bx + 3, by + 3]], W[1]); p.poly([[bx + 1, by - 3], [bx + 17, by - 3], [bx + 14, by + 2], [bx + 4, by + 2]], W[3]); p.rect(bx + 1, by - 3, 16, 1, W[5]);
      p.rect(bx + 8, by - 24, 1, 21, TIMBER[0]); p.poly([[bx + 9, by - 23], [bx + 18, by - 12], [bx + 9, by - 6]], (x, y) => (x > bx + 13 ? B[2] : Math.floor(y) % 4 === 0 ? B[2] : B[4])); p.line(bx + 9, by - 23, bx + 9, by - 6, B[5]); p.poly([[bx + 7, by - 20], [bx + 2, by - 8], [bx + 7, by - 8]], hex("#e8e0cc")); p.px(bx + 8, by - 25, GOLD);
      if (L >= 3) lamp(p, hx + 30, g - 4);
    });
  },
};

const cache = new Map();
export const FINE = new Set([...Object.keys(HALLS), ...Object.keys(CUSTOM)]);
// ภาพอาคารมีมิติของชนิด kind ขั้น L (1–3) · ไม่มีแบบ = null (ใช้ภาพเดิม)
export function fineArt(kind, color, L = 1) {
  if (!FINE.has(kind)) return null;
  L = Math.max(1, Math.min(3, L | 0)); const key = `${kind}:${L}:${color}`; let im = cache.get(key);
  if (!im) { im = HALLS[kind] ? hall(kind, color, L) : CUSTOM[kind](color, L); cache.set(key, im); }
  return im;
}
