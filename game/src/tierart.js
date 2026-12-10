// รูปร่างอาคารตามขั้น: อัปเกรดแล้วอาคารโตขึ้นจริง ไม่ใช่แค่ติดของประดับ
// ขั้น 2 = ต่อเติม (ปีกข้าง ชั้นสอง ของใช้หน้าบ้าน) · ขั้น 3 = ยิ่งใหญ่ (หอสูงหลังคาสีประเทศ ธง โคม)
// วาดด้วย Painter ของ pixelfx ซ้อนเป็น 3 ชั้น: ส่วนต่อเติมด้านหลัง → ภาพอาคารเดิม → ของด้านหน้า
import { paint, KIT, HOUSE } from "./art.js";
import { hex, mix, RAMP } from "./grade.js";

const { cottage, bricks, barrel, crate, fence, yard, banner, groundShadow, roofRamp, HOUSES, STONE, TIMBER, SLATE, SHINGLE, CLAY, STRAW, LIT } = KIT;
const K = hex("#14121c"), GOLD = hex("#ffd76a"), WHITE = hex("#ffffff"), BLACK = hex("#000000");
const ST = ["#3c3f48", "#5c606c", "#80848f", "#a6aab4", "#c8ccd4"].map(hex), ROOF = ["#5a1c12", "#8a3020", "#b84a2c", "#d86a40"].map(hex), TIM = ["#3a2412", "#5e3b24", "#8a5a34", "#b07c48"].map(hex);
const tri = c => { const v = typeof c === "string" ? hex(c) : c; return [mix(v, BLACK, 0.32), v, mix(v, WHITE, 0.22)]; };   // [เงา กลาง สว่าง]
const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };

// ซ้อนชั้น: pad = [ข้างละ, บน] · back/front วาดในพิกัดของภาพเดิม (0,0 = มุมซ้ายบนของภาพเดิม)
function layer(base, pad, back, front) {
  const [ps, pt] = pad, W = base.width + ps * 2, H = base.height + pt, c = canvas(W, H), g = c.getContext("2d");
  if (back) g.drawImage(paint(W, H, p => { p.place(ps, pt); back(p); }), 0, 0);
  g.drawImage(base, ps, pt);
  if (front) g.drawImage(paint(W, H, p => { p.place(ps, pt); front(p); }), 0, 0);
  c.ox = ps; c.oy = pt; return c;
}
// ยืดความสูง: แทรกแถบซ้ำ dh แถวที่ระดับ cut (หอคอย อนุสาวรีย์สูงขึ้นจริง)
function extrude(base, cut, dh, band = 6) {
  const w = base.width, h = base.height, c = canvas(w, h + dh), g = c.getContext("2d");
  g.drawImage(base, 0, 0, w, cut, 0, 0, w, cut);
  for (let y = 0; y < dh; y += band) g.drawImage(base, 0, cut, w, Math.min(band, dh - y), 0, cut + y, w, Math.min(band, dh - y));
  g.drawImage(base, 0, cut, w, h - cut, 0, cut + dh, w, h - cut);
  return c;
}

// แทรกชั้นสอง: ยกหลังคาขึ้น dh แล้ววาดผนังชั้นใหม่คั่น (อาคารสูงขึ้นจริงเป็นสองชั้น)
function storey(base, cut, dh, x0, x1, wall, wins, lift) {   // lift = ช่วง x ที่ยกขึ้น (ของข้างอาคาร เช่น ใบเลื่อย ไม่ยกตาม)
  const w = base.width, h = base.height, c = canvas(w, h + dh), g = c.getContext("2d"), [la, lb] = lift || [0, w];
  g.drawImage(base, 0, 0, w, h, 0, dh, w, h); g.clearRect(la, dh, lb - la, cut); g.drawImage(base, la, 0, lb - la, cut, la, 0, lb - la, cut);
  g.drawImage(paint(w, h + dh, p => { p.rect(x0, cut, x1 - x0, dh, K); p.rect(x0 + 1, cut, x1 - x0 - 2, dh, wall[1]); p.rect(x0 + 1, cut, 2, dh, wall[2]); p.rect(x1 - 3, cut, 2, dh, wall[0]); p.rect(x0 + 1, cut, x1 - x0 - 2, 1, wall[0]);
    p.rect(x0, cut + dh - 1, x1 - x0, 1, K); p.rect(x0 - 1, cut + dh - 2, x1 - x0 + 2, 1, TIM[0]);                 // คานคั่นชั้น
    for (const wx of wins) { winB(p, wx, cut + 2, GOLD, 5, 6); p.rect(wx - 1, cut + 8, 7, 1, TIM[1]); } }), 0, 0);
  return c;
}

/* ---------- ชิ้นส่วนลายเส้นขอบดำ (อาคารชุด gearart) ---------- */
const bodyB = (p, x, y, w, h, c) => { p.rect(x, y, w, h, K); p.rect(x + 1, y + 1, w - 2, h - 2, c[1]); p.rect(x + 1, y + 1, 2, h - 2, c[2]); p.rect(x + w - 3, y + 1, 2, h - 2, c[0]); p.rect(x + 1, y + 1, w - 2, 1, c[0]); };
const gableB = (p, x0, x1, top, base, r) => { const cx = (x0 + x1) / 2; p.poly([[x0 - 3, base + 1], [cx, top - 2], [x1 + 3, base + 1]], K); p.poly([[x0 - 1, base], [cx, top], [x1 + 1, base]], r[1]); p.poly([[x0 - 1, base], [cx, top], [cx, base]], r[2]); };
const winB = (p, x, y, c = GOLD, w = 4, h = 5) => { p.rect(x, y, w, h, K); p.rect(x + 1, y + 1, w - 2, h - 2, c); };
const doorB = (p, x, y, w, h) => { p.rect(x, y, w, h, K); p.rect(x + 1, y + 1, w - 2, h - 1, TIM[1]); };
const flagB = (p, x, y, h, F) => { p.rect(x, y, 1, h, K); p.poly([[x + 1, y], [x + 8, y + 2], [x + 1, y + 5]], K); p.poly([[x + 1, y + 1], [x + 6, y + 2], [x + 1, y + 4]], F[1]); p.px(x + 1, y + 1, F[2]); };
const towerB = (p, x, base, w, h, wall, roof, o = {}) => {   // หอสี่เหลี่ยมหลังคาแหลม · o.flag = สีธง · o.rh = ความสูงหลังคา
  const top = base - h, rh = o.rh || Math.round(w * 0.9);
  bodyB(p, x, top, w, h, wall); for (let y = top + 5; y < base - 3; y += 6) p.rect(x + 2 + (Math.floor(y / 6) % 2) * 3, y, 3, 1, wall[0]);
  gableB(p, x, x + w - 1, top - rh, top, roof); winB(p, x + Math.floor(w / 2) - 2, top + 4);
  if (h > 26) winB(p, x + Math.floor(w / 2) - 2, top + 15);
  if (o.flag) flagB(p, x + Math.floor(w / 2), top - rh - 8, 8, o.flag); else p.px(x + Math.floor(w / 2), top - rh - 2, GOLD);
};
const wingB = (p, x, base, w, h, wall, roof, o = {}) => { bodyB(p, x, base - h, w, h, wall); gableB(p, x, x + w - 1, base - h - (o.rh || 6), base - h, roof); if (o.door) doorB(p, x + Math.floor(w / 2) - 2, base - 7, 5, 7); else winB(p, x + Math.floor(w / 2) - 2, base - h + 3, o.win || GOLD); };
const lampB = (p, x, base) => { p.rect(x, base - 9, 1, 9, K); p.rect(x - 1, base - 12, 3, 4, K); p.px(x, base - 11, GOLD); p.px(x, base - 10, hex("#ff9a3a")); p.glow(x + 0.5, base - 10.5, 4, hex("#ffb84a"), 0.55); };
const crateB = (p, x, y, s = 5) => { p.rect(x, y, s, s, K); p.rect(x + 1, y + 1, s - 2, s - 2, TIM[2]); p.px(x + 1, y + 1, TIM[3]); };
const barrelB = (p, x, y) => { p.rect(x, y, 5, 6, K); p.rect(x + 1, y + 1, 3, 4, TIM[2]); p.rect(x + 1, y + 2, 3, 1, ST[1]); };
const stepsB = (p, x, base, w) => { p.rect(x - 1, base - 2, w + 2, 3, K); p.rect(x, base - 1, w, 1, ST[4]); p.rect(x + 1, base - 2, w - 2, 1, ST[3]); };
const hayB = (p, x, y) => { p.rect(x, y, 7, 5, K); p.rect(x + 1, y + 1, 5, 3, hex("#d8b050")); p.px(x + 2, y + 1, hex("#f0d078")); p.rect(x + 3, y + 1, 1, 3, hex("#a8823a")); };

// อาคารทรงบ้านชุดขอบดำ: ขั้น 2 = ขึ้นชั้นสอง + ปีกข้าง · ขั้น 3 = เพิ่มของเด่นประจำอาคาร บันไดหิน โคม ธงประเทศ
const HALL_B = {                                       // [ผนัง, หลังคา, ด้านปีก, x ประตู, ระดับชายคา, x0, x1 ของตัวอาคาร, หน้าต่างชั้นสอง]
  tavern: ["#b07c48", "#8a3020", "L", 15, 17, 3, 33, [7, 24]], sawmill: ["#8a5a34", "#4a2e1a", "L", 9, 15, 2, 24, [5, 15], [0, 27]], stable: ["#8a5a34", "#c8a040", "R", 17, 15, 3, 37, [8, 18, 28]],
  weaver: ["#b07c48", "#8a5aa8", "R", 15, 15, 3, 33, [7, 24]], winery: ["#80848f", "#8a3020", "L", 15, 15, 3, 33, [7, 24]], jeweler: ["#d8d2c0", "#2a6a8a", "R", 14, 14, 3, 31, [6, 22]],
  siege: ["#5e3b24", "#8a3020", "L", 17, 23, 4, 40, [9, 30]],
};
const SIG_B = {                                        // ของเด่นขั้น 3 (วาดด้านหลัง, ด้านหน้า) · h = ความสูงภาพหลังขึ้นชั้นสอง
  tavern: [(p, w, h, F) => { p.rect(24, -2, 5, 12, K); p.rect(25, -1, 3, 11, ST[2]); p.rect(23, -3, 7, 2, K); p.rect(24, -3, 5, 1, ST[4]); smoke(p, 26, -6); },
    (p, w, h, F) => { p.rect(2, h - 21, 32, 2, K); p.rect(3, h - 21, 30, 1, TIM[3]); for (let x = 3; x < 33; x += 3) p.rect(x, h - 24, 1, 3, TIM[1]); p.rect(3, h - 25, 30, 1, TIM[3]);       // ระเบียงชั้นสอง
      p.rect(33, h - 30, 6, 1, K); p.rect(34, h - 29, 5, 6, K); p.rect(35, h - 28, 3, 4, F[1]); p.px(36, h - 27, GOLD); }],
  sawmill: [(p, w, h, F) => { p.rect(30, -4, 2, h - 2, K); p.rect(30, -4, 1, h - 3, TIM[2]); p.line(31, -3, 44, 4, K); p.line(31, -4, 44, 3, TIM[3]); p.rect(44, 4, 1, 8, K); p.rect(41, 12, 7, 4, K); p.rect(42, 13, 5, 2, TIM[2]); flagB(p, 31, -12, 8, F); },
    (p, w, h, F) => { for (const [x, y] of [[-8, h - 4], [-3, h - 4], [-6, h - 7], [-8, h - 10]]) { p.rect(x, y, 6, 4, K); p.rect(x + 1, y + 1, 4, 2, TIM[2]); p.px(x + 1, y + 1, hex("#e8c890")); } }],
  stable: [(p, w, h, F) => { towerB(p, 2, h - 1, 11, h + 3, tri(ST[2]), tri("#c8a040"), { rh: 10 }); p.rect(7, -22, 1, 7, K); p.rect(4, -20, 7, 1, K); p.px(10, -21, GOLD); p.px(4, -20, GOLD); },
    (p, w, h, F) => { hayB(p, 38, h - 5); hayB(p, 41, h - 9); p.rect(15, h - 26, 10, 1, K); p.rect(16, h - 25, 8, 5, F[1]); p.rect(16, h - 25, 8, 1, F[2]); p.px(19, h - 23, GOLD); p.px(20, h - 23, GOLD); }],
  weaver: [(p, w, h, F) => { p.rect(-9, 6, 1, h - 6, K); p.rect(44, 2, 1, h - 2, K); for (let x = -8; x < 44; x += 6) { const y = 6 - Math.round((x + 9) / 53 * 4) + Math.round(Math.sin((x + 9) / 53 * Math.PI) * 3), c = [hex("#e05a8a"), hex("#5ab0e0"), hex("#e8c44a"), hex("#8a5aa8"), hex("#6ab04a")][Math.abs(x) % 5]; p.rect(x, y, 5, 1, K); p.rect(x, y + 1, 5, 7, K); p.rect(x + 1, y + 1, 3, 6, c); p.rect(x + 1, y + 1, 1, 6, mix(c, WHITE, 0.3)); } },
    (p, w, h, F) => { p.rect(-7, h - 8, 7, 8, K); p.rect(-6, h - 7, 5, 6, hex("#5ab0e0")); p.rect(-6, h - 7, 5, 1, hex("#bfe4f8")); barrelB(p, 37, h - 7); flagB(p, 18, -8, 8, F); }],
  winery: [(p, w, h, F) => { towerB(p, w - 13, h - 1, 12, h + 2, tri(ST[2]), tri(ROOF[1]), { flag: F, rh: 10 }); },
    (p, w, h, F) => { for (const [x, y] of [[-9, h - 7], [-4, h - 7], [-7, h - 12]]) { p.circle(x + 3, y + 3, 3.6, K); p.circle(x + 3, y + 3, 2.6, TIM[2]); p.circle(x + 3, y + 3, 1.2, TIM[1]); p.px(x + 3, y + 3, hex("#7a2a4a")); }
      for (let x = 36; x < 46; x += 3) { p.rect(x, h - 10, 1, 10, K); p.px(x + 1, h - 8, hex("#6ab04a")); p.px(x - 1, h - 6, hex("#7a2a8a")); p.px(x + 1, h - 4, hex("#7a2a8a")); } p.rect(35, h - 10, 11, 1, TIM[1]); }],
  jeweler: [(p, w, h, F) => { towerB(p, 0, h - 1, 11, h + 2, tri("#d8d2c0"), tri("#2a6a8a"), { rh: 9 }); p.poly([[5.5, -22], [9, -17], [5.5, -11], [2, -17]], K); p.poly([[5.5, -21], [8, -17], [5.5, -12], [3, -17]], hex("#7fe0ff")); p.poly([[5.5, -21], [5.5, -12], [3, -17]], hex("#d8f6ff")); p.glow(5.5, -17, 6, hex("#7fe0ff"), 0.5); },
    (p, w, h, F) => { p.rect(33, h - 9, 8, 9, K); p.rect(34, h - 8, 6, 3, hex("#bfe4f8")); p.rect(34, h - 5, 6, 4, TIM[2]); p.px(35, h - 7, hex("#ff5a8a")); p.px(37, h - 7, GOLD); p.px(39, h - 7, hex("#6ae08a")); flagB(p, 28, -6, 8, F); }],
  siege: [(p, w, h, F) => { bodyB(p, 36, 6, 14, h - 6, tri(ST[2])); for (const x of [35, 40, 45]) { p.rect(x, 1, 5, 6, K); p.rect(x + 1, 2, 3, 5, ST[3]); } winB(p, 41, 14); flagB(p, 43, -10, 11, F); },
    (p, w, h, F) => { for (const [x, y] of [[-8, h - 4], [-4, h - 4], [0, h - 4], [-6, h - 7], [-2, h - 7], [-4, h - 10]]) { p.circle(x + 2, y + 2, 2.4, K); p.circle(x + 2, y + 2, 1.4, ST[3]); } }],
};
function hallB(kind) {
  const [wc, rc, side, door, cut, x0, x1, wins, lift] = HALL_B[kind], sig = SIG_B[kind];
  return (base, L, color) => {
    const wall = tri(wc), roof = tri(rc), F = tri(color), left = side === "L", tall = storey(base, cut, 10, x0, x1, wall, wins, lift), w = tall.width, h = tall.height;
    const wx = left ? -8 : w - 6;
    return layer(tall, L >= 3 ? [12, 14] : [9, 0], p => {
      if (L >= 3) sig[0](p, w, h, F);
      wingB(p, wx, h - 1, 14, 14, wall, roof, { rh: 6 });
    }, p => {
      if (L >= 3) { sig[1](p, w, h, F); stepsB(p, door - 2, h, 10); lampB(p, door - 5, h); lampB(p, door + 10, h); }
      else if (left) barrelB(p, w - 3, h - 7); else barrelB(p, -3, h - 7);
    });
  };
}

/* ---------- ชิ้นส่วนลายเส้นระบายแสงเงา (อาคารชุด art.js ใช้ cottage) ---------- */
const lampA = (p, x, base) => { p.rect(x, base - 8, 1, 8, TIMBER[0]); p.rect(x - 1, base - 10, 3, 3, TIMBER[1]); p.px(x, base - 9, LIT); p.glow(x + 0.5, base - 8.5, 4, hex("#ffb84a"), 0.55); };
const smoke = (p, x, y) => { for (const [dx, dy, r, c] of [[0, 0, 1.5, "#8e8a96"], [2, -3, 2, "#a8a4b0"], [1, -7, 2.4, "#c2bec8"], [4, -11, 1.6, "#d8d4dc"]]) { p.circle(x + dx, y + dy, r, hex(c)); p.px(x + dx - 1, y + dy - 1, hex("#ecebf0")); } };
const flagA = (p, x, y, h, B) => { p.rect(x, y, 1, h, TIMBER[0]); p.rect(x + 1, y, 6, 4, B[3]); p.rect(x + 1, y + 3, 6, 1, B[1]); p.rect(x + 1, y, 6, 1, B[5]); p.px(x + 6, y + 4, B[3]); p.px(x, y - 1, GOLD); };
const sack = (p, x, y) => { p.rect(x, y, 4, 4, STRAW[3]); p.rect(x, y, 4, 1, STRAW[5]); p.rect(x + 3, y, 1, 4, STRAW[1]); p.px(x + 1, y - 1, STRAW[2]); };
const blockA = (p, x, y, w, h, c = 4) => { p.rect(x, y, w, h, STONE[c]); p.rect(x, y, w, 1, STONE[6]); p.rect(x, y, 1, h, STONE[5]); p.rect(x + w - 1, y, 1, h, STONE[1]); p.rect(x, y + h - 1, w, 1, STONE[1]); };
// อาคารทรงกระท่อม: ขั้น 2 ต่อเรือนข้าง · ขั้น 3 เพิ่มของเด่นประจำอาคารด้านหลัง ธงประเทศ และโคม
const tallA = (p, x, g, B, wall, o = {}) => { cottage(p, { x, base: g - 4, w: 15, wh: 25, dx: 7, dy: 4, rh: 11, wall, roof: B, wins: [[3, 3, 3, 4], [9, 3, 3, 4]], seed: 91, ...o }); flagA(p, x + 11, g - 4 - 25 - 2 - 11 - 9, 10, B); };
const SIG_A = {
  store: (p, g, B) => { tallA(p, 14, g, B, "plank"); p.rect(8, g - 27, 8, 1, TIMBER[1]); p.rect(9, g - 26, 1, 5, STONE[1]); crate(p, 7, g - 21, 5); },                       // เรือนเก็บของสูง มีคานชักรอก
  healer: (p, g, B) => { tallA(p, 13, g, B, "timber"); p.rect(19, g - 20, 5, 5, hex("#f2ead6")); p.rect(21, g - 19, 1, 3, hex("#3a8a4a")); p.rect(20, g - 18, 3, 1, hex("#3a8a4a")); },   // หอผู้ป่วย ป้ายกากบาทเขียว
  smith: (p, g, B) => { bricks(p, 22, g - 44, 10, 36, STONE, 97, 4, 3); p.rect(21, g - 46, 12, 2, STONE[5]); p.rect(21, g - 44, 12, 1, STONE[1]); p.rect(24, g - 48, 6, 2, hex("#2a2630")); p.px(26, g - 49, hex("#ff7a2c")); p.px(28, g - 50, LIT);
    p.glow(27, g - 48, 6, hex("#ff7a2c"), 0.6); smoke(p, 26, g - 53); flagA(p, 12, g - 36, 10, B); },                                                                       // ปล่องเตาหลอมหินสูง มีประกายไฟและควัน
  bakery: (p, g, B) => { const cx = 15, cy = g - 44, CR = hex("#f2ead6"), CD = hex("#cfc6ae");
    p.poly([[cx - 7, g - 6], [cx + 7, g - 6], [cx + 4, cy + 4], [cx - 4, cy + 4]], STONE[1]); p.poly([[cx - 6, g - 6], [cx + 6, g - 6], [cx + 3, cy + 5], [cx - 3, cy + 5]], (x) => (x < cx - 1 ? hex("#ebe0c2") : x > cx + 2 ? hex("#b5a684") : hex("#d6c8a4")));
    p.poly([[cx - 6, cy + 5], [cx + 6, cy + 5], [cx, cy - 4]], B[0]); p.poly([[cx - 5, cy + 4], [cx + 5, cy + 4], [cx, cy - 3]], (x) => (x < cx ? B[4] : B[2])); p.rect(cx - 1, cy + 9, 3, 4, hex("#22304a")); p.rect(cx - 1, cy + 18, 3, 4, hex("#22304a"));
    for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const nx = -dy, ny = dx;      // ใบกังหัน 4 ใบ: แกนไม้ + ผืนผ้าใบตาราง
      for (let t = 3; t <= 14; t++) { p.px(cx + dx * t, cy + dy * t, TIMBER[0]); if (t >= 5) for (let u = 1; u <= 4; u++) p.px(cx + dx * t + nx * u, cy + dy * t + ny * u, u === 4 || t === 5 || t === 14 ? TIMBER[2] : (t + u) % 3 === 0 ? CD : CR); } }
    p.rect(cx - 1, cy - 1, 3, 3, TIMBER[0]); p.px(cx, cy, GOLD); },                                                                                                           // กังหันลมโม่แป้ง
  camp: (p, g, B) => { for (const x of [10, 22]) { p.rect(x, g - 40, 2, 36, RAMP.wood[2]); p.rect(x, g - 40, 1, 36, RAMP.wood[4]); } p.line(11, g - 10, 22, g - 24, RAMP.wood[1]); p.line(22, g - 10, 11, g - 24, RAMP.wood[1]);
    p.rect(6, g - 42, 22, 3, RAMP.wood[3]); p.rect(6, g - 42, 22, 1, RAMP.wood[5]); for (let x = 6; x < 28; x += 3) p.rect(x, g - 47, 1, 5, RAMP.wood[2]); p.rect(6, g - 48, 22, 1, RAMP.wood[4]);
    p.poly([[4, g - 51], [30, g - 51], [17, g - 60]], B[0]); p.poly([[5, g - 52], [29, g - 52], [17, g - 59]], (x) => (x < 17 ? B[4] : B[2])); p.rect(8, g - 51, 1, 4, RAMP.wood[1]); p.rect(25, g - 51, 1, 4, RAMP.wood[1]); flagA(p, 17, g - 69, 10, B); },   // หอสังเกตการณ์ไม้
};
const HALL_A = {                                       // [ผนัง, หลังคา, x เรือนข้าง, ของหน้าบ้าน]
  store: ["plank", SHINGLE, -8, "crate"], smith: ["stone", SLATE, -8, "anvil"], healer: ["timber", STRAW, -8, "herb"], bakery: ["timber", CLAY, -8, "sack"], camp: ["plank", SHINGLE, -8, "crate"],
};
function hallA(kind) {
  const [wall, roof, ax, prop] = HALL_A[kind];
  return (base, L, color) => {
    const h = base.height, g = h - 3, B = roofRamp(color), w = base.width;
    return layer(base, L >= 3 ? [10, kind === "camp" ? 30 : kind === "bakery" ? 24 : 18] : [9, 2], p => {
      if (L >= 3) SIG_A[kind](p, g, B);
      yard(p, ax + 9, g, 10, 2.4);
      cottage(p, { x: ax, base: g - 1, w: 12, wh: L >= 3 ? 10 : 8, dx: 6, dy: 4, rh: 9, wall, roof, thatch: roof === STRAW, wins: [[4, 3]], seed: 83, sideWin: false });
    }, p => {
      const x0 = ax + 1, y = g;
      if (prop === "crate") { crate(p, x0, y - 5, 5); crate(p, x0 + 5, y - 4, 4); if (L >= 3) { crate(p, x0 + 2, y - 9, 4); barrel(p, x0 + 10, y - 5); } }
      if (prop === "sack") { sack(p, x0, y - 4); sack(p, x0 + 4, y - 3); if (L >= 3) { sack(p, x0 + 2, y - 7); barrel(p, x0 + 9, y - 5); } }
      if (prop === "herb") { for (let i = 0; i < (L >= 3 ? 4 : 2); i++) { p.rect(x0 + i * 3, y - 2, 2, 2, hex("#3a7a3a")); p.px(x0 + i * 3, y - 3, [hex("#ff8ab0"), hex("#ffd84a"), hex("#b48cff"), hex("#8fe0ff")][i]); } }
      if (prop === "anvil") { p.rect(x0 + 1, y - 3, 5, 1, STONE[1]); p.rect(x0, y - 5, 7, 2, STONE[2]); p.rect(x0, y - 5, 7, 1, STONE[5]); p.rect(x0 + 2, y - 2, 3, 2, STONE[1]); if (L >= 3) barrel(p, x0 + 9, y - 5); }
      if (L >= 3) { lampA(p, 14, y + 1); lampA(p, w - 5, y + 1); }
    });
  };
}

/* ---------- แบบเฉพาะของแต่ละอาคาร ---------- */
const DESIGN = {
  // บ้าน: วาดใหม่ทั้งหลัง · ขั้น 2 บ้านสองชั้น · ขั้น 3 คฤหาสน์หินมีหอ หลังคาหอสีประเทศ
  house(base, L, color, v) {
    const H = HOUSES[v % HOUSES.length], B = roofRamp(color);
    if (L === 2) {
      const c = paint(46, 46, p => {
        yard(p, 22, 43, 21, 3); groundShadow(p, 25, 43, 18, 2);
        cottage(p, { ...H, x: 6, base: 43, w: 25, wh: 17, dx: 9, dy: 5, rh: 13, seed: 105 + v * 7, wins: [[3, 2], [11, 2], [19, 2], [3, 10], ...(H.door > 11 ? [] : [[19, 10]])], door: H.door, doorH: 6, chimney: H.chimney === undefined ? 6 : H.chimney });
        banner(p, 6 + H.door + 5, 35, B); fence(p, 0, 44, 7);
        p.rect(8, 36, 5, 1, TIMBER[2]); p.px(9, 35, hex("#ff8ab0")); p.px(11, 35, hex("#ffd84a"));          // กระบะดอกไม้ใต้หน้าต่าง
      });
      c.win = [[9, 28, 3, 3], [17, 28, 3, 3], [9, 36, 3, 3]]; c.ox = 3; c.oy = 8; return c;
    }
    const c = paint(56, 56, p => {
      yard(p, 28, 53, 26, 3); groundShadow(p, 31, 53, 23, 2.2);
      cottage(p, { x: 2, base: 52, w: 12, wh: 27, dx: 7, dy: 4, rh: 14, wall: "stone", roof: B, wins: [[4, 4, 3, 4], [4, 14, 3, 4]], seed: 131 + v, sideWin: false });   // หอ
      flagA(p, 11, 52 - 27 - 2 - 14 - 9, 10, B);
      cottage(p, { ...H, x: 13, base: 53, w: 28, wh: 18, dx: 9, dy: 5, rh: 14, wall: v % 2 ? "stone" : "timber", seed: 141 + v * 7, wins: [[3, 2], [11, 2], [20, 2], [3, 11], [20, 11]], door: 11, doorW: 6, doorH: 7, chimney: 20 });
      banner(p, 13 + 8, 44, B); banner(p, 13 + 19, 44, B); p.rect(22, 53, 10, 1, STONE[5]); p.rect(23, 54, 8, 1, STONE[3]);      // ธงคู่ บันไดหิน
      lampA(p, 20, 54); lampA(p, 34, 54); barrel(p, 45, 48); fence(p, 44, 54, 9);
    });
    c.win = [[16, 37, 3, 3], [24, 37, 3, 3], [33, 37, 3, 3], [16, 46, 3, 3], [33, 46, 3, 3], [6, 29, 3, 4], [6, 39, 3, 4]]; c.ox = 8; c.oy = 18; return c;
  },
  store: hallA("store"), smith: hallA("smith"), healer: hallA("healer"), bakery: hallA("bakery"), camp: hallA("camp"),
  // เหมืองหิน: ขั้น 2 หินตัดกองโต ปั้นจั่นตัวที่สอง · ขั้น 3 โรงเก็บหิน รถเข็น โคม
  quarry(base, L, color) {
    const B = roofRamp(color);
    return layer(base, L >= 3 ? [10, 8] : [8, 2], p => {
      p.rect(-4, 10, 2, 28, RAMP.wood[3]); p.rect(-3, 10, 1, 28, RAMP.wood[1]); p.line(-4, 11, 8, 15, RAMP.wood[4]); p.rect(8, 15, 1, 5, STONE[1]); p.rect(6, 20, 5, 3, STONE[5]);   // ปั้นจั่นซ้าย
      if (L >= 3) { cottage(p, { x: 30, base: 34, w: 13, wh: 9, dx: 6, dy: 4, rh: 9, wall: "stone", roof: B, door: 4, doorW: 5, doorH: 6, seed: 151, sideWin: false }); flagA(p, 40, 4, 9, B); }
    }, p => {
      blockA(p, -6, 33, 7, 5, 4); blockA(p, 0, 34, 6, 4, 3); blockA(p, -4, 29, 6, 4, 5);
      if (L >= 3) { blockA(p, 38, 34, 7, 5, 4); blockA(p, 44, 35, 6, 4, 3); blockA(p, 40, 30, 6, 4, 5); p.rect(27, 35, 8, 3, RAMP.wood[3]); p.rect(27, 35, 8, 1, RAMP.wood[5]); p.rect(28, 38, 2, 2, STONE[1]); p.rect(32, 38, 2, 2, STONE[1]); blockA(p, 28, 32, 5, 3, 5); lampA(p, 13, 40); }
    });
  },
  // เหมืองเหล็ก: ขั้น 2 รางและรถแร่ โครงไม้ค้ำปาก · ขั้น 3 ปล่องเตาหลอมหิน มีไฟ ธง
  mine(base, L, color) {
    const B = roofRamp(color);
    return layer(base, L >= 3 ? [10, 12] : [8, 2], p => {
      if (L >= 3) { bricks(p, 30, 2, 9, 34, STONE, 163, 4, 3); p.rect(29, 0, 11, 2, STONE[5]); p.rect(29, 2, 11, 1, STONE[1]); p.rect(32, -4, 5, 4, hex("#3a3440")); p.rect(33, -7, 3, 3, hex("#55505c")); p.px(34, 1, hex("#ff7a2c")); flagA(p, 4, 2, 9, B); }
      p.rect(-5, 20, 2, 18, RAMP.wood[3]); p.rect(-4, 20, 1, 18, RAMP.wood[1]); p.rect(-6, 19, 12, 2, RAMP.wood[4]); p.rect(-6, 20, 12, 1, RAMP.wood[2]); p.line(-4, 24, 2, 20, RAMP.wood[2]);
    }, p => {
      for (let x = 14; x < 50; x += 3) p.rect(x, 39, 2, 1, RAMP.wood[2]); p.rect(14, 38, 36, 1, STONE[2]);                 // ราง
      p.rect(38, 33, 8, 5, STONE[1]); p.rect(38, 33, 8, 1, STONE[4]); p.rect(39, 31, 6, 2, hex("#6a4a3a")); p.px(40, 31, hex("#e8c44a")); p.px(43, 32, hex("#c8ccd4")); p.rect(39, 38, 2, 2, STONE[0]); p.rect(43, 38, 2, 2, STONE[0]);
      if (L >= 3) { crate(p, -6, 34, 5); barrel(p, -1, 34); lampA(p, 10, 40); lampA(p, 33, 40); }
    });
  },
  // ตลาด: ขั้น 2 แผงที่สาม ผ้าใบสีประเทศ · ขั้น 3 หอนาฬิกาตลาดด้านหลัง ธงราวข้ามแผง
  market(base, L, color) {
    const B = roofRamp(color), stall = (p, x, y, w) => { p.rect(x, y + 7, 1, 9, RAMP.wood[2]); p.rect(x + w - 1, y + 7, 1, 9, RAMP.wood[2]); p.rect(x, y + 11, w, 5, RAMP.wood[3]); p.rect(x, y + 11, w, 1, RAMP.wood[5]);
      for (let i = 0; i < w + 2; i++) { const s = Math.floor(i / 2) % 2; p.rect(x - 1 + i, y, 1, 7, s ? B[3] : hex("#f2ead6")); p.rect(x - 1 + i, y + 5, 1, 2, s ? B[1] : hex("#cfc6ae")); }
      p.rect(x + 2, y + 9, 2, 2, hex("#e05a3a")); p.rect(x + 5, y + 9, 2, 2, hex("#e8c44a")); p.rect(x + 8, y + 9, 2, 2, hex("#6ab04a")); };
    return layer(base, L >= 3 ? [10, 16] : [9, 2], p => {
      if (L >= 3) { cottage(p, { x: 14, base: 24, w: 14, wh: 22, dx: 7, dy: 4, rh: 12, wall: "timber", roof: B, wins: [[5, 10, 3, 4]], seed: 171, sideWin: false }); p.circle(21, 6, 4, GOLD); p.circle(21, 6, 3, hex("#f2ead6")); p.px(21, 6, K); p.px(21, 5, K); p.px(21, 4, K); p.px(22, 6, K); flagA(p, 24, -16, 9, B); }
      stall(p, -8, 14, 12);
    }, p => {
      crate(p, -8, 33, 5); barrel(p, -2, 33);
      if (L >= 3) { for (let x = -6; x < 48; x += 5) { const y = 12 + Math.round(Math.sin((x + 6) / 54 * Math.PI) * 3); p.px(x, y, TIMBER[1]); p.px(x + 1, y, TIMBER[1]); p.rect(x + 2, y, 2, 3, [B[3], hex("#f2ead6"), hex("#e8c44a")][Math.abs(x) % 3]); } lampA(p, 20, 41); crate(p, 46, 34, 5); }
    });
  },
  // บ่อน้ำ: ขั้น 2 รางน้ำหิน ถัง ดอกไม้ · ขั้น 3 ศาลาหินครอบบ่อ หลังคาสีประเทศ ยอดทอง
  well(base, L, color) {
    const B = roofRamp(color);
    return layer(base, L >= 3 ? [8, 10] : [6, 2], L >= 3 ? p => { for (const x of [5, 36]) { p.rect(x, 8, 3, 30, STONE[4]); p.rect(x, 8, 1, 30, STONE[6]); p.rect(x + 2, 8, 1, 30, STONE[2]); p.rect(x - 1, 36, 5, 2, STONE[3]); } } : null, p => {
      p.rect(-4, 34, 10, 4, STONE[3]); p.rect(-4, 34, 10, 1, STONE[6]); p.rect(-3, 35, 8, 2, hex("#2a5a9a")); p.px(-2, 35, hex("#8fc8f0"));                 // รางน้ำ
      p.rect(8, 35, 2, 2, hex("#3a7a3a")); p.px(8, 34, hex("#ff8ab0")); p.px(36, 35, hex("#ffd84a")); p.rect(35, 36, 2, 2, hex("#3a7a3a"));
      if (L >= 3) {
        for (const x of [3, 38]) { p.rect(x, 12, 3, 27, STONE[4]); p.rect(x, 12, 1, 27, STONE[6]); p.rect(x + 2, 12, 1, 27, STONE[2]); p.rect(x - 1, 37, 5, 2, STONE[3]); p.rect(x - 1, 12, 5, 1, STONE[6]); }
        p.poly([[-3, 13], [47, 13], [36, -1], [8, -1]], B[0]); p.poly([[-2, 12], [46, 12], [35, 0], [9, 0]], (x, y) => (Math.floor(y) % 2 ? B[1] : Math.floor(x + y) % 4 ? B[3] : B[2])); p.rect(9, 0, 27, 1, B[5]); p.rect(-2, 12, 49, 1, B[0]);
        p.rect(21, -5, 2, 5, GOLD); p.px(21, -6, WHITE); lampA(p, -1, 40); lampA(p, 45, 40);
      }
    });
  },
  // กำแพง: ขั้น 2 ป้อมกลางสูงขึ้นมีคบไฟ · ขั้น 3 หอคู่หลังคาแหลมสีประเทศ ธงใหญ่
  wall(base, L, color) {
    const B = roofRamp(color), keep = (p, x, top, w, h) => { bricks(p, x, top, w, h, STONE, 181 + x, 5, 3); for (let i = 0; i < w; i += 4) p.rect(x + i, top - 3, 2, 3, STONE[4]); p.rect(x, top, w, 1, STONE[6]); };
    const torch = (p, x, y) => { p.rect(x, y, 1, 4, TIMBER[1]); p.px(x, y - 1, hex("#ff7a2c")); p.px(x, y - 2, LIT); };
    return layer(base, L >= 3 ? [8, 16] : [6, 8], p => {
      keep(p, 13, 0, 18, 22); p.rect(20, 6, 3, 5, K); p.rect(21, 7, 1, 3, LIT);
      if (L >= 3) for (const x of [-5, 38]) { keep(p, x, 2, 11, 38); p.poly([[x - 2, 0], [x + 13, 0], [x + 5.5, -13]], B[0]); p.poly([[x - 1, -1], [x + 12, -1], [x + 5.5, -12]], (px) => (px < x + 5.5 ? B[4] : B[2])); p.rect(x + 4, 10, 3, 5, K); p.rect(x + 5, 11, 1, 3, LIT); p.px(x + 5, -14, GOLD); }
    }, p => { torch(p, 9, 22); torch(p, 34, 22); if (L >= 3) { flagA(p, 21, -16, 13, B); torch(p, -1, 26); torch(p, 44, 26); } });
  },
  tavern: hallB("tavern"), sawmill: hallB("sawmill"), stable: hallB("stable"), weaver: hallB("weaver"), winery: hallB("winery"), jeweler: hallB("jeweler"), siege: hallB("siege"),
  // หอคอยป้องกัน: สูงขึ้นจริง · ขั้น 3 มีป้อมบริวารสองข้าง หลังคาแหลม
  tower(base, L, color) {
    const F = tri(color), tall = extrude(base, 34, L >= 3 ? 12 : 6), h = tall.height, wall = tri(ST[2]);
    return layer(tall, L >= 3 ? [10, 0] : [6, 0], p => {
      p.rect(3, h - 6, 26, 6, K); p.rect(4, h - 5, 24, 4, ST[2]); p.rect(4, h - 5, 24, 1, ST[4]);                     // ฐานหินกว้าง
      if (L >= 3) for (const x of [-8, 30]) towerB(p, x, h - 1, 10, 26, wall, tri(ROOF[1]), { rh: 9 });
    }, p => { if (L >= 3) { p.rect(6, 18, 20, 3, K); p.rect(7, 19, 18, 1, TIM[2]); for (const x of [8, 14, 20]) p.rect(x, 21, 2, 3, TIM[1]); lampB(p, 3, h); lampB(p, 28, h); } else { crateB(p, 24, h - 5); } });
  },
  // อนุสาวรีย์: สูงขึ้นจริง มีกระถางไฟ · ขั้น 3 ฐานขั้นบันไดกว้าง ยอดทอง ธงประเทศสองข้าง
  monument(base, L, color) {
    const F = tri(color), tall = extrude(base, 30, L >= 3 ? 12 : 6, 3), h = tall.height;
    const brazier = (p, x) => { p.rect(x, h - 8, 5, 3, K); p.rect(x + 1, h - 7, 3, 1, ST[3]); p.rect(x + 2, h - 5, 1, 5, K); p.px(x + 2, h - 9, hex("#ff7a2c")); p.px(x + 1, h - 9, GOLD); p.px(x + 3, h - 10, GOLD); };
    return layer(tall, L >= 3 ? [10, 2] : [7, 0], p => {
      if (L >= 3) { p.rect(-7, h - 4, 42, 4, K); p.rect(-6, h - 3, 40, 2, ST[3]); p.rect(-6, h - 3, 40, 1, ST[4]); p.rect(-2, h - 8, 32, 5, K); p.rect(-1, h - 7, 30, 3, ST[4]); for (const x of [-5, 31]) { flagB(p, x, h - 30, 27, F); } }
    }, p => { brazier(p, L >= 3 ? -5 : -4); brazier(p, L >= 3 ? 28 : 27); if (L >= 3) { p.rect(13, 0, 2, 5, GOLD); p.px(13, 0, WHITE); p.px(14, -1, GOLD); p.px(13, -1, GOLD); } });
  },
  // ลานฝึก: ขั้น 2 โรงฝึกมีหลังคาด้านหลัง · ขั้น 3 หลังคาสองชั้น ซุ้มประตู ธงคู่
  dojo(base, L, color) {
    const F = tri(color), wall = tri(TIM[2]), roof = tri(ROOF[1]);
    return layer(base, L >= 3 ? [8, 14] : [6, 6], p => {
      bodyB(p, 4, 8, 32, 17, wall); for (const x of [10, 19, 28]) p.rect(x, 9, 1, 15, wall[0]); gableB(p, 3, 36, -2, 8, roof);
      if (L >= 3) { bodyB(p, 12, -6, 16, 6, wall); gableB(p, 11, 28, -13, -6, roof); p.px(19, -15, GOLD); p.px(20, -15, GOLD); flagB(p, -5, 2, 31, F); flagB(p, 43, 2, 31, F); }
    }, p => { if (L >= 3) { lampB(p, 0, 34); lampB(p, 39, 34); } barrelB(p, -5, 27); });
  },
  // คอกสัตว์: ขั้น 2 ยุ้งใหญ่ด้านหลัง ฟ่อนฟาง · ขั้น 3 ไซโลหลังคาแหลม ธง
  ranch(base, L, color) {
    const F = tri(color), wall = tri(ROOF[1]), roof = tri(TIM[1]);
    return layer(base, L >= 3 ? [10, 16] : [7, 8], p => {
      bodyB(p, 18, 4, 20, 18, wall); p.line(20, 20, 36, 6, tri(WHITE)[0]); p.line(20, 6, 36, 20, tri(WHITE)[0]); gableB(p, 17, 38, -6, 4, roof); doorB(p, 25, 13, 7, 9);
      if (L >= 3) { bodyB(p, -8, -4, 10, 34, tri(ST[3])); for (let y = 2; y < 28; y += 6) p.rect(-7, y, 8, 1, ST[1]); gableB(p, -8, 1, -13, -4, tri(color)); flagB(p, -3, -22, 8, F); }
    }, p => { hayB(p, 34, 26); hayB(p, 40, 27); if (L >= 3) { hayB(p, 37, 22); lampB(p, 16, 32); } });
  },
  // ท่าเรือ: ขั้น 2 โกดังริมท่า ปั้นจั่น · ขั้น 3 ประภาคารมีไฟ
  port(base, L, color) {
    const F = tri(color), wall = tri(TIM[3]), roof = tri(ROOF[1]);
    return layer(base, L >= 3 ? [10, 18] : [8, 4], p => {
      bodyB(p, 14, 6, 16, 21, wall); gableB(p, 13, 30, -2, 6, roof); winB(p, 20, 11); p.rect(30, 2, 1, 25, K); p.line(30, 3, 38, 8, K); p.rect(38, 8, 1, 5, K); crateB(p, 36, 13, 5);
      if (L >= 3) { bodyB(p, -8, -6, 10, 34, tri(WHITE)); for (let y = 0; y < 26; y += 10) p.rect(-7, y, 8, 5, ROOF[2]); bodyB(p, -9, -12, 12, 7, tri(ST[1])); p.rect(-7, -10, 8, 3, GOLD); p.rect(-5, -10, 4, 3, WHITE); gableB(p, -8, 1, -18, -12, tri(color)); p.rect(-10, -5, 14, 2, K); }
    }, p => { barrelB(p, -4, 21); if (L >= 3) { crateB(p, 22, 21); lampB(p, 2, 27); } });
  },
  // วิหาร: ขั้น 2 ระเบียงเสาสองปีก · ขั้น 3 หอระฆังโดมทองด้านหลัง
  temple(base, L, color) {
    const F = tri(color), wall = tri(ST[4]), roof = tri(ROOF[2]);
    const arcade = (p, x) => { p.rect(x, 26, 13, 3, K); p.rect(x + 1, 27, 11, 1, roof[1]); p.rect(x, 29, 13, 10, K); p.rect(x + 1, 29, 11, 9, ST[1]); for (const c of [1, 5, 9]) { p.rect(x + c, 29, 3, 9, K); p.rect(x + c + 1, 29, 1, 9, ST[4]); } p.rect(x - 1, 38, 15, 5, K); p.rect(x, 39, 13, 3, ST[3]); };
    return layer(base, L >= 3 ? [10, 18] : [9, 2], p => {
      if (L >= 3) { bodyB(p, 14, -6, 12, 30, wall); p.rect(18, -2, 4, 7, K); p.rect(19, -1, 2, 5, GOLD); p.circle(20, -8, 6.5, K); p.circle(20, -8, 5.4, GOLD); p.circle(18.5, -9.5, 2, hex("#fff2b0")); p.rect(14, -7, 12, 2, K); p.rect(15, -6, 10, 1, ST[4]); p.rect(19, -18, 2, 5, K); p.rect(17, -16, 6, 2, K); p.px(19, -17, GOLD); p.px(20, -16, GOLD); }
      arcade(p, -8); arcade(p, 35);
    }, p => { if (L >= 3) { lampB(p, 13, 44); lampB(p, 26, 44); flagB(p, 41, 18, 9, F); } });
  },
  // สำนักปราชญ์: ขั้น 2 หอสมุดปีกข้าง · ขั้น 3 หอดูดาวโดม ธง
  academy(base, L, color) {
    const F = tri(color), wall = tri("#5a5078"), roof = tri("#3a2a6a");
    return layer(base, L >= 3 ? [12, 6] : [9, 0], p => {
      wingB(p, -7, 43, 17, 15, wall, roof, { rh: 7, win: hex("#ffe9a8") });
      if (L >= 3) { bodyB(p, 24, 14, 13, 29, wall); winB(p, 28, 20, hex("#ffe9a8")); winB(p, 28, 30, hex("#ffe9a8")); p.circle(30.5, 13, 7.5, K); p.circle(30.5, 13, 6.4, tri(color)[1]); p.circle(28.5, 11, 2.4, tri(color)[2]); p.rect(24, 13, 13, 2, K); p.rect(25, 14, 11, 1, roof[2]); p.line(31, 9, 37, 3, K); p.line(32, 9, 38, 3, ST[4]); flagB(p, 1, 17, 11, F); }
    }, p => { if (L >= 3) { lampB(p, 13, 44); lampB(p, 21, 44); p.px(5, 20, GOLD); } crateB(p, -8, 39, 4); });
  },
};

const cache = new Map();
// ภาพอาคารตามขั้น (L ≥ 2) · ได้แคนวาสใหม่ที่ใหญ่กว่าเดิม จุดยึดกึ่งกลางล่างเหมือนเดิม · im.ox/im.oy = ตำแหน่งภาพเดิมในภาพใหม่
export function tierArt(base, kind, L, color, v = 0) {
  if (!(L >= 2) || !DESIGN[kind]) return base;
  L = Math.min(3, L | 0); const key = `${kind}:${L}:${color}:${v}`; let im = cache.get(key);
  if (!im) { im = DESIGN[kind](base, L, color, v) || base; cache.set(key, im); }
  return im;
}
export const TIER_KINDS = Object.keys(DESIGN);

// ไร่: ขั้น 2 รั้วไม้และหุ่นไล่กา · ขั้น 3 ขอบหิน ร่องน้ำ หุ่นไล่กา (วาดทับช่องไร่ 16×16 สูงเกินช่องได้ 8 px)
const farmCache = {};
export function farmTier(L) {
  L = Math.min(3, L | 0); if (farmCache[L]) return farmCache[L];
  return (farmCache[L] = paint(16, 24, p => {
    p.place(0, 8);
    if (L >= 3) { for (let i = 0; i < 16; i += 4) { p.rect(i, 0, 3, 1, STONE[5]); p.rect(i, 15, 3, 1, STONE[3]); p.rect(0, i, 1, 3, STONE[5]); p.rect(15, i, 1, 3, STONE[3]); } p.rect(1, 7, 14, 1, hex("#2a5a9a")); p.px(4, 7, hex("#8fc8f0")); p.px(11, 7, hex("#8fc8f0")); }
    else for (let i = 0; i < 16; i += 5) { p.rect(i, 13, 1, 3, RAMP.wood[4]); p.rect(i, -1, 1, 3, RAMP.wood[3]); p.rect(0, 14, 16, 1, RAMP.wood[2], i ? 0 : 1); }
    p.rect(11, -4, 1, 9, RAMP.wood[2]); p.rect(8, -2, 7, 1, RAMP.wood[3]); p.rect(10, -2, 3, 3, L >= 3 ? hex("#b84a2c") : hex("#8a6a3a")); p.rect(10, -6, 3, 2, hex("#e8d8a0")); p.rect(9, -7, 5, 1, STRAW[3]); p.px(11, -5, K);
  }));
}
