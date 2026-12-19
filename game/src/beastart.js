// ภาพสัตว์ประหลาด บอส และร่างแปลงของผู้กล้า (ร่างอสูร ร่างมังกร)
// วาดเฉพาะเนื้อสีทีละเฟรม แล้วเดินเส้นขอบเข้มรอบรูปให้อัตโนมัติ ทุกตัวหันขวา แสงมาจากซ้ายบน
import { hex, ramp } from "./grade.js";
import { paint } from "./art.js";
import { hex as rawHex } from "../vendor/pixelfx/core/index.js";

const K = hex("#120e18"), SHADOW = hex("#10141c"), WHITE = hex("#f6f2e6"), BONE = ramp(["#4a4638", "#8e8670", "#c4bca2", "#e6e0c8", "#fbf8ea"]);
// ไล่เฉดก้อนกลมตามทิศแสง
const sh = R => (d, a) => { const l = -(Math.cos(a) * 0.55 + Math.sin(a) * 0.8) * d; return l > 0.62 ? R[4] : l > 0.25 ? R[3] : l > -0.2 ? R[2] : l > -0.6 ? R[1] : R[0]; };
// ไล่เฉดท่อน (แขน ขา คอ): ขอบบนซ้ายสว่าง ขอบล่างขวามืด
const limb = (p, x0, y0, x1, y1, w, R) => { p.beam(x0, y0, x1, y1, w, R[1]); p.beam(x0 - 0.6, y0 - 0.6, x1 - 0.6, y1 - 0.6, Math.max(1, w - 1.6), R[2]); p.line(x0 - w / 4, y0 - w / 4, x1 - w / 4, y1 - w / 4, R[3]); };
const eye = (p, x, y, c) => { p.px(x, y, c); p.light(x, y, c, 0.9); p.light(x + 1, y, c, 0.35); p.light(x - 1, y, c, 0.35); p.light(x, y - 1, c, 0.3); };

function outline(c) {
  const g = c.getContext("2d"), w = c.width, h = c.height, img = g.getImageData(0, 0, w, h), d = img.data, src = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) src[i] = d[i * 4 + 3] > 110 ? 1 : 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (src[i]) { d[i * 4 + 3] = 255; continue; }
    if ((x > 0 && src[i - 1]) || (x < w - 1 && src[i + 1]) || (y > 0 && src[i - w]) || (y < h - 1 && src[i + w])) { d[i * 4] = K[0]; d[i * 4 + 1] = K[1]; d[i * 4 + 2] = K[2]; d[i * 4 + 3] = 255; }
  }
  g.putImageData(img, 0, 0); return c;
}

/* ---------- ไล่สี ---------- */
const FUR = ramp(["#1c0e12", "#43201c", "#733626", "#a45636", "#da8c58"]);          // ร่างอสูร
const FURB = [FUR[0], FUR[1], FUR[2], FUR[2], FUR[3]];                                  // ลำตัว: ไม่ให้ไฮไลต์จ้าเกิน
const GREY = ramp(["#1e1e28", "#3c3e4c", "#5e6274", "#8a90a2", "#c4c8d4"]);         // หมาป่า
const GOB = ramp(["#1e3414", "#38601e", "#588a2a", "#82b440", "#b8dc6c"]);
const ICE = ramp(["#132a48", "#255a8c", "#4a94c4", "#8accec", "#e2f8ff"]);
const PLATE = ramp(["#0c1420", "#1a2a42", "#2c4666", "#48698e", "#7a9cc0"]);
const STEEL = ramp(["#20232c", "#3c4252", "#646e84", "#98a4ba", "#d8e0ee"]);
const CAPE = ramp(["#140a1c", "#28163a", "#402458", "#5c3878", "#7e56a0"]);
const DEMON = ramp(["#1a0508", "#480e14", "#801a1a", "#ba3822", "#f27a3a"]);
const GOLDD = ramp(["#3a2408", "#7a5210", "#b8861c", "#e8b830", "#ffe890"]);
const CREAM = ramp(["#6a4a20", "#a8823c", "#d8b868", "#f2dc98", "#fff6d0"]);
const WING = ramp(["#3c0e0c", "#701c14", "#a83420", "#d85a2c", "#f6924a"]);
const SLIME = ramp(["#0c4426", "#178442", "#34bc5c", "#7eec78", "#e2ffc8"]);
const LEATHER = ramp(["#2a1a0e", "#4c3018", "#704a24", "#966a36", "#c09252"]);
const RUST = ramp(["#2a1c14", "#5a3a22", "#8a5a30", "#b88448", "#dcb478"]);
const ROACH = ramp(["#1a0c06", "#3e1e0c", "#6a3614", "#9a5a24", "#d0924a"]);                // แมลงสาบเปลือกมัน

/* ---------- รูปแต่ละชนิด: [กว้าง, สูง, จำนวนเฟรม, วาด(p, f, สีประเทศ)] ---------- */
// มังกร: ใช้ร่วมกันระหว่างร่างมังกรของผู้กล้ากับบอสมังกร (สลับชุดสีได้)
function dragonArt(p, f, GOLDD, CREAM, WING, EYE = hex("#ff3a1e")) {
    const k = f ? -0.62 : 1, W = (x, y, dx = 0, dy = 0) => [x + dx, 23 - (23 - y) * k + dy];                               // ปีก: เฟรม 0 ยกขึ้น เฟรม 1 ตีลง
    const wing = (dx, dy, C, bone) => {
      const P0 = W(17, 1, dx, dy), P1 = W(5, 5, dx, dy), P2 = W(2, 17, dx, dy), S0 = [28 + dx, 22 + dy];
      p.poly([S0, P0, W(12, 7, dx, dy), P1, W(7, 12, dx, dy), P2, W(10, 19, dx, dy), [21 + dx, 25 + dy]], C[0]);
      p.poly([S0, W(12, 7, dx, dy), P1, W(7, 12, dx, dy), [20 + dx, 21 + dy]], C[1]);
      for (const t of [P0, P1, P2]) { p.line(S0[0], S0[1], t[0], t[1], bone); p.px(t[0], t[1], CREAM[4]); }
      p.beam(S0[0], S0[1], (S0[0] + P0[0]) / 2, (S0[1] + P0[1]) / 2, 2.4, bone);
    };
    wing(5, -1, [WING[0], WING[0]], GOLDD[1]);                                                                           // ปีกไกล
    p.beam(17, 32, 7, 37, 5, GOLDD[1]); p.beam(16.5, 31.5, 7, 36.5, 3, GOLDD[2]); p.beam(7, 37, 2, 33, 2.6, GOLDD[2]); p.tri(2, 34, 0.5, 29, 5, 32, GOLDD[4]);   // หาง
    for (let x = 8; x < 17; x += 3) p.tri(x, 33.5 - (x - 8) * 0.5, x + 1, 30 - (x - 8) * 0.5, x + 2.5, 33 - (x - 8) * 0.5, GOLDD[0]);
    p.ellipse(19, 33, 5.5, 5.2, sh(GOLDD)); limb(p, 19, 36, 21, 41, 3.4, GOLDD); p.rect(20, 42, 6, 2, GOLDD[1]); p.px(25, 43, WHITE); p.px(23, 43, WHITE); p.px(21, 43, WHITE);   // ขาหลัง
    p.ellipse(28, 29, 12.5, 8.4, sh(GOLDD));                                                                             // ลำตัว
    p.ellipse(29, 33.5, 9, 3.4, CREAM[2]); for (let x = 23; x < 37; x += 3) p.line(x, 32, x, 36, CREAM[1]); p.line(21, 31, 37, 31, CREAM[3]);   // เกล็ดท้อง
    limb(p, 35, 32, 37, 41, 3.8, GOLDD); p.rect(36, 42, 6, 2, GOLDD[1]); p.px(41, 43, WHITE); p.px(39, 43, WHITE); p.px(37, 43, WHITE);
    p.beam(36, 25, 45, 13, 7, GOLDD[1]); p.beam(35.3, 24.3, 44.3, 12.3, 5, GOLDD[2]); p.line(34, 22, 43, 10, GOLDD[4]); p.line(38.5, 26, 47, 15, CREAM[2]);   // คอ
    for (let i = 0; i < 4; i++) p.tri(33 + i * 3, 22 - i * 4, 31 + i * 3, 17 - i * 4, 35.5 + i * 3, 19 - i * 4, GOLDD[0]);                                // หนามสันคอ
    for (let x = 18; x < 33; x += 4) p.tri(x, 21.5, x + 1.5, 17, x + 3.5, 21, GOLDD[0]);
    p.ellipse(48, 10, 5.2, 4.4, sh(GOLDD));                                                                              // หัว
    p.poly([[50, 7], [58.5, 9.5], [58.5, 12.5], [50, 13.5]], GOLDD[3]); p.line(50, 7.5, 58, 10, GOLDD[4]); p.px(57, 10, K);
    p.poly([[49, 13.5], [57, 14.5], [50, 17.5]], GOLDD[1]); p.px(52, 13, WHITE); p.px(54, 13, WHITE); p.px(56, 13, WHITE); p.px(53, 15, WHITE); p.px(51, 16, hex("#ff6a2a"));
    p.poly([[46, 7], [48, 5], [41, 0.5], [38, 1.5], [43, 4.5]], CREAM[3]); p.line(46, 7, 39, 1.5, CREAM[1]); p.poly([[49, 6], [50.5, 4.5], [46, 0.5], [44, 1.5]], CREAM[2]);   // เขา
    eye(p, 50, 9, EYE); p.line(47, 7.5, 51, 8.5, K);
    p.light(58, 12, hex("#ff8a2a"), 0.7); p.light(59, 13, hex("#ffd24a"), 0.5);                                           // ไอไฟที่ปาก
    wing(0, 0, [WING[2], WING[3]], GOLDD[3]);                                                                            // ปีกใกล้
}

/* ---------- ร่างมังกรของจักรพรรดิเผ่ามังกร: ราชามังกรเกล็ดแดงเลือด ขอบทองหลอม (ตัวใหญ่กว่ามังกรทั่วไป) ---------- */
// ใช้สีดิบ (ไม่ผ่าน grade) เพราะ grade ทำแดงจัดให้หม่น · เฟรม 0 ปีกยก เฟรม 1 ปีกตีลง
const rr = l => l.map(rawHex);
const KBL = rr(["#1c0307", "#480a12", "#7c111b", "#b01d24", "#e2463a"]), KGD = rr(["#3c2206", "#7e500e", "#c28c1e", "#f2c444", "#fff2a8"]), KMEM = rr(["#22040a", "#4e0a12", "#80141e", "#b42a2a", "#e05a3a"]);
function dragonKing(p, f) {
  const k = f ? -0.6 : 1, W = (x, y, dx = 0, dy = 0) => [x + dx, 34 - (34 - y) * k + dy];
  const wing = (dx, dy, C, edge, far) => {                    // ปีกค้างคาว 3 ซี่: แผงเยื่อสลับเฉด ขอบเว้า ขอบทอง แขนปีกแดงขอบทอง เล็บทองที่ข้อปีก
    const S0 = [42 + dx, 33 + dy], J = W(29, 4, dx, dy), T = [W(9, 5, dx, dy), W(3, 19, dx, dy), W(10, 30, dx, dy)], E = [33 + dx, 38 + dy];
    const sc = [W(17, 12, dx, dy), W(13, 24, dx, dy), W(22, 29, dx, dy)];                      // จุดเว้าขอบปีกระหว่างซี่
    p.poly([J, T[0], sc[0], T[1]], C[1]); p.poly([J, T[1], sc[1], T[2]], C[far ? 1 : 2]); p.poly([J, T[2], sc[2], E, S0], C[1]);
    if (!far) { p.poly([J, W(20, 9, dx, dy), sc[0]], C[2]); p.poly([J, sc[2], E, S0], C[0]); }
    for (let n = 0; n < 3; n++) { const a = T[n], b = sc[n], c = n < 2 ? T[n + 1] : E; p.line(a[0], a[1], b[0], b[1], edge[2]); p.line(b[0], b[1], c[0], c[1], edge[2]); }   // ขอบเยื่อทอง
    for (const t of T) { p.line(J[0], J[1], t[0], t[1], edge[far ? 1 : 3]); p.px(t[0], t[1], edge[4]); }                 // ซี่ปีกทอง
    p.beam(S0[0], S0[1], J[0], J[1], far ? 2.6 : 3.6, far ? KBL[0] : KBL[2]); p.line(S0[0] - 1, S0[1] - 1.2, J[0] - 1, J[1] - 1, edge[far ? 1 : 3]);   // แขนปีก
    p.tri(J[0] - 1.2, J[1] + 0.5, J[0] + 0.8, J[1] - 4.5, J[0] + 2, J[1] + 0.5, edge[4]);                                   // เล็บข้อปีก
  };
  wing(6, -2, [KMEM[0], KMEM[0], KMEM[1]], [KGD[0], KGD[1], KGD[1], KGD[2], KGD[2]], true);   // ปีกไกล
  // หาง: โค้งยาว หนามทองตลอดแนว ปลายเป็นใบหอกทอง
  const tail = [[34, 47], [24, 52], [14, 53], [7, 49], [3, 43]];
  for (let i = 0; i < tail.length - 1; i++) { const [a, b] = [tail[i], tail[i + 1]], w = 6.5 - i * 1.4; p.beam(a[0], a[1], b[0], b[1], w, KBL[1]); p.beam(a[0] - 0.4, a[1] - 0.7, b[0] - 0.4, b[1] - 0.7, Math.max(1, w - 2.2), KBL[2]); p.line(a[0], a[1] + w / 2 - 0.6, b[0], b[1] + w / 2 - 0.6, KGD[2]); }
  for (let i = 0; i < tail.length - 1; i++) { const [x, y] = tail[i]; p.tri(x - 2, y - 2.5 + i * 0.4, x - 0.5, y - 6 + i * 0.6, x + 1.5, y - 2.5 + i * 0.4, KGD[3]); }
  p.poly([[3, 43], [0, 37], [4.5, 39.5], [8, 36.5], [6, 44]], KGD[3]); p.line(1, 38, 5, 42, KGD[4]);
  // ขาหลัง
  p.ellipse(30, 47, 7, 6.5, sh(KBL)); limb(p, 30, 51, 32, 58, 4.4, KBL); p.rect(31, 59, 8, 2.4, KBL[1]); for (const x of [32, 35, 38]) p.tri(x, 61, x + 1, 58.5, x + 2.2, 61, KGD[4]);
  // ลำตัว + เกราะท้องทอง
  p.ellipse(42, 42, 16.5, 11, sh(KBL));
  p.ellipse(44, 48, 12, 4.6, KGD[2]); for (let x = 34; x < 56; x += 3.5) p.line(x, 45, x + 0.6, 52, KGD[1]); p.line(32, 45.5, 55, 44.5, KGD[3]);
  for (let i = 0; i < 9; i++) { const x = 30 + i * 3, y = 32 - Math.sin(i / 8 * 3.1) * 2.2; p.px(x, y + 3, KBL[4]); p.px(x + 1, y + 5, KBL[3]); }   // เกล็ดไฮไลต์หลัง
  // ขาหน้า
  limb(p, 51, 46, 53, 58, 5, KBL); p.rect(51, 59, 8, 2.4, KBL[1]); for (const x of [52, 55, 58]) p.tri(x, 61, x + 1, 58.5, x + 2.2, 61, KGD[4]);
  p.line(48, 44, 50, 52, KGD[2]);
  // คอหนาโค้งขึ้นหาหัว
  const neck = [[52, 36], [57, 28], [61, 21], [64, 16]];
  for (let i = 0; i < neck.length - 1; i++) { const [a, b] = [neck[i], neck[i + 1]], w = 10 - i * 1.6; p.beam(a[0], a[1], b[0], b[1], w, KBL[1]); p.beam(a[0] - 0.8, a[1] - 0.6, b[0] - 0.8, b[1] - 0.6, w - 2.6, KBL[2]); p.line(a[0] + w / 2 - 1, a[1] + 1, b[0] + w / 2 - 1, b[1] + 1, KGD[2]); }
  for (let i = 0; i < 4; i++) { const x = 57 + i * 2.6, y = 30 - i * 5; p.line(x - 1, y + 1, x + 3, y, KGD[1]); }            // ปล้องคอทอง
  // หนามสันหลังและคอ: แดงปลายทอง
  for (let i = 0; i < 6; i++) { const x = 28 + i * 4.2, y = 32 - Math.sin(i / 5 * 3.1) * 2; p.tri(x, y + 1, x + 1.6, y - 5, x + 3.6, y + 1, KBL[3]); p.tri(x + 0.9, y - 2, x + 1.6, y - 5, x + 2.4, y - 2, KGD[3]); }
  for (let i = 0; i < 4; i++) { const x = 50 + i * 3.2, y = 30 - i * 5.5; p.tri(x, y, x - 2.5, y - 4.5, x + 2.5, y - 2, KBL[3]); p.px(x - 2, y - 4, KGD[4]); }
  // หัว: กะโหลกยาว จมูกยื่น กรามล่าง ฟัน ตาทองลุกโชน เขาทองคู่ยาวลู่หลัง
  p.ellipse(66, 14, 6.5, 5.4, sh(KBL));
  p.poly([[67, 10], [80, 12.5], [81.5, 15.5], [79, 17], [67, 18]], KBL[3]); p.poly([[67, 14.5], [81, 15.2], [79, 17], [67, 18]], KBL[2]); p.line(68, 10.5, 80, 13, KBL[4]); p.px(80, 13.5, KBL[0]);
  p.poly([[66, 18], [78, 19], [76, 21.5], [67, 22]], KBL[1]); p.line(67, 21.5, 76, 21, KGD[2]);
  for (const x of [70, 73, 76]) { p.px(x, 18, WHITE); p.px(x + 1, 19, WHITE); }
  p.poly([[63, 9], [61, 5], [52, 1], [49, 2], [56, 6]], KGD[3]); p.line(62, 8, 51, 2, KGD[1]); p.px(50, 1.5, KGD[4]);        // เขาหลัก
  p.poly([[66, 8], [66, 4], [60, 0.5], [58, 1.5], [63, 6]], KGD[2]); p.line(65, 6, 60, 1, KGD[4]);
  p.tri(70, 10, 72, 7, 74, 11, KGD[3]);                                                                                // นอจมูก
  p.line(60, 16, 57, 20, KGD[3]); p.line(61, 18, 59, 22, KGD[2]);                                                        // ครีบแก้มทอง
  p.line(66, 11, 71, 12, K); eye(p, 69, 12, rawHex("#ffd23a")); p.px(70, 12, rawHex("#ff7a1a"));
  p.light(81, 17, rawHex("#ff7a2a"), 0.8); p.light(82, 18, rawHex("#ffd24a"), 0.55); p.light(78, 20, rawHex("#ff4a1a"), 0.4);   // ไฟคุที่ปาก
  wing(0, 0, KMEM.slice(1), KGD, false);                                                                                // ปีกใกล้
}

/* ---------- ร่างราชันย์มังกร (คนผสมมังกร): ยืนสองขา ปีกใหญ่ เขาดำปลายทอง ผมยาวแดงเลือด เกราะแดงดำขอบทอง หาง กรงเล็บทอง (ออกแบบเอง) ---------- */
const DSK = rr(["#7a4a3a", "#c08a6a", "#f0c8a2", "#ffe2c4"]), DAR = rr(["#12040a", "#2c0810", "#4e0e18", "#7a1620", "#a8262a"]), DHR = rr(["#3a050c", "#6a0a16", "#b0141f", "#e8323a", "#ff6a5a"]), DHN = rr(["#140c10", "#2a1c22", "#4a3238", "#6e525a"]);
function dragonLord(p, f) {
  const up = f ? 0 : 1, WY = (x, y) => [x, 40 - (40 - y) * (up ? 1 : 0.5)];
  const wing = (sx, sy, dir, sc, C, edge) => {                 // ปีกค้างคาว 4 ซี่ ขอบเว้า ขอบทอง (dir -1 = กางไปซ้าย)
    const P = (x, y) => { const q = WY(sy + (y - sy) * sc, sy + (y - sy) * sc); return [sx + (x - sx) * sc * dir, q[1]]; };
    const J = P(sx + 12, 8), T = [P(sx + 30, 2), P(sx + 33, 16), P(sx + 30, 30), P(sx + 22, 40)], V = [P(sx + 24, 13), P(sx + 25, 25), P(sx + 21, 34)], B = [sx + 3 * dir, sy + 10];
    for (let n = 0; n < 3; n++) p.poly([J, T[n], V[n], T[n + 1]], C[n % 2 ? 1 : 2]); p.poly([J, T[3], B, [sx, sy]], C[0]);
    for (let n = 0; n < 3; n++) { p.line(T[n][0], T[n][1], V[n][0], V[n][1], edge[2]); p.line(V[n][0], V[n][1], T[n + 1][0], T[n + 1][1], edge[2]); } p.line(T[3][0], T[3][1], B[0], B[1], edge[2]);
    for (const t of T) { p.line(J[0], J[1], t[0], t[1], edge[3]); p.px(t[0], t[1], edge[4]); }
    p.beam(sx, sy, J[0], J[1], 3 * sc, DAR[3]); p.line(sx, sy - 1, J[0], J[1] - 1, edge[3]); p.tri(J[0] - 1, J[1], J[0] + dir * 0.5, J[1] - 4.5, J[0] + 1.5, J[1], edge[4]);
  };
  // ปีกสองข้างหลังตัว (ข้างไกลเล็กกว่า)
  wing(36, 31, 1, 0.75, [KMEM[0], KMEM[1], KMEM[1]], [KGD[0], KGD[1], KGD[1], KGD[2], KGD[3]]);
  wing(27, 31, -1, 0.84, KMEM.slice(1), KGD);
  // หาง: โค้งลงไปด้านหลัง หนามทอง ปลายใบหอก
  const tl = [[27, 50], [20, 58], [13, 64], [6, 66], [2, 62]];
  for (let i = 0; i < tl.length - 1; i++) { const [a, b] = [tl[i], tl[i + 1]], w = 5.5 - i * 1.1; p.beam(a[0], a[1], b[0], b[1], w, KBL[1]); p.beam(a[0] - 0.3, a[1] - 0.6, b[0] - 0.3, b[1] - 0.6, Math.max(1, w - 2), KBL[2]); p.tri(a[0] - 1, a[1] - w / 2, a[0] - 3, a[1] - w / 2 - 3, a[0] + 0.5, a[1] - w / 2 - 0.5, KGD[3]); }
  p.poly([[2, 62], [0, 56], [3.5, 58.5], [7, 56], [5, 63]], KGD[3]); p.line(1, 57, 4, 61, KGD[4]);
  // ผมยาวด้านหลัง
  p.poly([[26, 16], [36, 14], [34, 26], [31, 40], [26, 46], [22, 42], [24, 30]], DHR[1]); p.poly([[27, 18], [33, 17], [30, 32], [25, 40], [25, 28]], DHR[2]); p.line(29, 20, 24, 40, DHR[3]);
  // ขาไกล (ขาพับแบบมังกร)
  limb(p, 29, 49, 31, 57, 4.4, DAR); p.ellipse(31, 57, 2, 1.8, KGD[1]); limb(p, 31, 57, 27, 65, 3.6, KBL); limb(p, 27, 65, 28, 72, 3, KBL); p.rect(26, 72, 6, 2.4, KBL[1]); for (const x of [28, 30, 32]) p.px(x, 74, KGD[3]);
  // ลำตัว: เกราะแดงดำ ขอบทอง เกล็ดท้อง
  p.poly([[25, 30], [40, 30], [38, 40], [36, 47], [28, 47], [26, 40]], DAR[2]); p.poly([[27, 31], [37, 31], [35, 39], [29, 39]], DAR[3]); p.poly([[29, 32], [35, 32], [32, 37]], KGD[1]); p.px(32, 33, rawHex("#ff3a2a"));   // ตราทองกลางอก
  p.line(25, 30, 27, 46, KGD[2]); p.line(40, 30, 37, 46, KGD[1]); p.line(32, 31, 32, 46, KGD[1]);
  for (let y = 40; y < 47; y += 2) p.line(29, y, 35, y, KBL[2]);
  p.rect(27, 46, 11, 2, KGD[2]); p.px(32, 46, KGD[4]); p.px(33, 47, rawHex("#ff3a2a"));                                // เข็มขัดทอง อัญมณีแดง
  p.poly([[27, 48], [37, 48], [38, 54], [33, 52], [28, 55]], DAR[1]); p.line(28, 54, 33, 51, KGD[2]);                   // ผ้าคาดเอว
  // ขาใกล้
  limb(p, 35, 49, 38, 57, 4.8, DAR); p.ellipse(38, 57, 2.4, 2.2, KGD[2]); p.px(37, 56, KGD[4]); limb(p, 38, 57, 34, 65, 3.8, KBL); limb(p, 34, 65, 35, 72, 3.2, KBL); p.rect(33, 72, 7, 2.4, KBL[1]); for (const x of [35, 37, 39]) p.px(x, 74, KGD[4]);
  // แขนไกล: ห้อยลง กรงเล็บทอง
  limb(p, 26, 32, 23, 41, 4, KBL); limb(p, 23, 41, 24, 48, 3.4, KBL); for (const d of [-1, 0, 1]) p.line(24 + d, 48, 23 + d * 1.5, 51, KGD[3]);
  // บ่าเกราะหนามทอง
  p.ellipse(25.5, 31, 3.6, 3, sh(DAR)); p.tri(23, 30, 21, 25, 26, 28.5, KGD[3]); p.ellipse(39.5, 31, 3.8, 3.2, sh(DAR)); p.tri(38, 29, 40, 23.5, 42, 29, KGD[3]); p.line(36, 33, 43, 32, KGD[2]);
  // คอ + หัว (หน้าคน เกล็ดข้างแก้ม ตาทองเรือง)
  p.rect(30, 25, 4, 5, DSK[1]); p.ellipse(33, 20, 5, 5.8, DSK[2]); p.ellipse(34, 21, 3.4, 4, DSK[3]); p.poly([[36, 21], [38.5, 23], [36, 24]], DSK[2]);
  p.px(31, 22, KBL[3]); p.px(30, 23, KBL[2]); p.px(31, 24, KBL[3]);                                                    // เกล็ดแก้ม
  p.line(34, 18.5, 37, 19, DHN[0]); eye(p, 36, 20, rawHex("#ffc23a")); p.px(35, 20, rawHex("#ff6a1a")); p.line(35, 24.5, 37, 24.3, DSK[0]);
  // ผมหน้า + เขาดำปลายทองโค้งไปด้านหลัง
  p.poly([[28, 15], [37, 13.5], [39, 17], [35, 16.5], [33, 19], [31, 17], [28, 21]], DHR[2]); p.line(30, 15, 36, 14.5, DHR[3]);
  p.beam(34, 13, 30, 8, 2.4, DHN[1]); p.beam(30, 8, 27, 3, 1.6, DHN[1]); p.tri(26, 1, 28, 3.5, 26.5, 4, KGD[3]);                     // เขาไกล
  p.beam(31, 14, 26, 9, 3.4, DHN[2]); p.beam(26, 9, 21, 6, 2.6, DHN[2]); p.beam(21, 6, 17, 6, 1.8, DHN[2]); p.line(30, 12.5, 21, 5, DHN[3]); p.tri(14, 6, 17.5, 4.8, 17.5, 7.2, KGD[3]); p.px(19, 6, KGD[2]);   // เขาใกล้ โค้งลู่หลัง ปลายทอง
  // แขนใกล้: งอยื่นหน้า มือกรงเล็บถือลูกไฟ
  limb(p, 39, 32, 43, 40, 4.2, KBL); p.ellipse(43, 40, 2.2, 2, KGD[2]); limb(p, 43, 40, 47, 37, 3.4, KBL);
  for (const [dx, dy] of [[2, -3], [3, -1], [3, 1]]) p.line(48, 37, 48 + dx, 37 + dy, KGD[3]);
  const fl = f ? 1 : 0; p.ellipse(50, 33 - fl, 3 + fl * 0.5, 3.5 + fl * 0.5, rawHex("#ff5a1a")); p.ellipse(50, 33.5 - fl, 1.8, 2.2, rawHex("#ffd23a")); p.px(50, 34 - fl, rawHex("#fff6c0"));
  p.tri(48.5, 31 - fl, 50, 25 - fl * 2, 51.5, 31 - fl, rawHex("#ff7a2a"));
  p.light(50, 33, rawHex("#ff7a2a"), 0.9); p.light(50, 32, rawHex("#ffd24a"), 0.6); p.light(36, 20, rawHex("#ffc23a"), 0.3);
}

export const BEASTS = {
  slime: [20, 16, 2, (p, f) => {
    const ry = f ? 5 : 6, rx = f ? 8.5 : 7.5, cy = 14 - ry;
    p.ellipse(10, cy, rx, ry, sh(SLIME));
    p.ellipse(7, cy + 2, 2, 1.6, SLIME[1]); p.px(7, cy + 2, hex("#e8ff7a")); p.px(4, cy + 1, SLIME[1]); p.px(9, cy + 4, SLIME[1]); // แกนกลางเรือง
    p.rect(5, cy - 3, 2, 1, SLIME[4]); p.px(5, cy - 2, SLIME[4]); p.px(8, cy - 4, SLIME[4]);
    p.rect(12, cy - 1, 2, 2, K); p.rect(15, cy - 1, 2, 2, K); p.px(12, cy - 1, hex("#ffe25a")); p.px(15, cy - 1, hex("#ffe25a"));
    p.line(12, cy + 3, 16, cy + 3, K); p.px(13, cy + 4, WHITE); p.px(15, cy + 4, WHITE);
    p.px(3, 13, SLIME[2]); p.px(17, 14, SLIME[2]); if (f) p.px(2, 14, SLIME[3]);
  }],
  wolf: [30, 20, 2, (p, f) => {
    const a = f ? 1 : 0;
    p.beam(8, 9, 3, 5 + a * 2, 3.4, GREY[1]); p.beam(7.5, 8.5, 3, 4.5 + a * 2, 2, GREY[3]); p.px(2, 4 + a * 2, GREY[4]);   // หางพวง
    limb(p, 9, 12, 7 + a, 16, 2.6, GREY); p.rect(6 + a, 17, 3, 1, GREY[0]);                                              // ขาหลังไกล
    limb(p, 20, 12, 21 - a, 17, 2.4, GREY); p.rect(20 - a, 17, 3, 1, GREY[0]);                                            // ขาหน้าไกล
    p.ellipse(13, 10, 8, 4.6, sh(GREY)); p.ellipse(19, 9.5, 5, 5, sh(GREY));                                              // ลำตัว อก
    p.line(7, 6, 18, 5, GREY[0]); p.line(9, 6, 16, 5, GREY[1]);                                                           // แนวขนหลังเข้ม
    for (let x = 9; x < 19; x += 3) p.tri(x, 6, x + 1, 3.5, x + 2.5, 6, GREY[1]);                                         // ขนหลังตั้งชัน
    p.ellipse(19, 12.5, 3.2, 2.4, GREY[4]);                                                                              // ขนอกสว่าง
    limb(p, 11, 13, 12 - a, 17, 2.8, GREY); p.rect(11 - a, 17, 3, 1, GREY[0]); p.px(13 - a, 18, WHITE);
    limb(p, 22, 13, 23 + a, 17, 2.8, GREY); p.rect(22 + a, 17, 3, 1, GREY[0]); p.px(24 + a, 18, WHITE);
    p.ellipse(23.5, 6.5, 3.6, 3.4, sh(GREY));                                                                            // หัว
    p.poly([[25, 5], [29.5, 7], [29.5, 9], [25, 9.5]], GREY[3]); p.rect(28, 7, 2, 1, K);                                   // จมูกยาว
    p.poly([[24, 9.5], [29, 10.5], [25, 11.5]], GREY[0]); p.px(26, 10, WHITE); p.px(28, 10, WHITE); p.px(27, 9, WHITE);    // ปากอ้า เขี้ยว
    p.tri(21, 4.5, 20.5, 0.5, 23.5, 3.5, GREY[1]); p.tri(23.5, 4, 24.5, 0.5, 26, 4, GREY[2]); p.px(24, 2, hex("#c88a8a"));
    eye(p, 25, 6, hex("#ffd23a")); p.line(23, 5, 26, 5, GREY[0]);
  }],
  goblin: [22, 24, 2, (p, f) => {
    const a = f ? 1 : 0;
    limb(p, 8, 16, 7, 21 - a, 2.6, GOB); p.rect(6, 21 - a, 3, 1, LEATHER[0]);
    limb(p, 12, 16, 13, 21 - (1 - a), 2.6, GOB); p.rect(12, 21 - (1 - a), 3, 1, LEATHER[0]);
    p.ellipse(10, 13, 5, 4.8, sh(LEATHER)); p.rect(6, 15, 9, 2, LEATHER[1]); p.poly([[7, 16], [9, 20], [11, 16]], RUST[2]); p.px(10, 15, hex("#d8b24a"));   // เสื้อหนัง ผ้าเตี่ยว
    limb(p, 6, 11, 4, 15 + a, 2.2, GOB);                                                                                 // แขนไกล
    p.ellipse(11, 6, 5.4, 4.8, sh(GOB));                                                                                 // หัวโต
    p.poly([[6.5, 5], [0.5, 1.5], [1.5, 4.5], [6, 8]], GOB[3]); p.line(2, 3, 6, 6, GOB[1]);                              // หูซ้ายกาง
    p.poly([[15, 4], [21, 0.5], [20, 4], [16, 7.5]], GOB[2]); p.line(19, 2.5, 16, 5.5, GOB[0]);
    p.poly([[13, 6], [17.5, 7.5], [13.5, 8.5]], GOB[3]);                                                                  // จมูกงุ้ม
    eye(p, 10, 5, hex("#ff4a32")); eye(p, 14, 5, hex("#ff4a32")); p.line(8, 3.5, 11, 4, GOB[0]); p.line(13, 4, 16, 3.5, GOB[0]);
    p.line(9, 9, 15, 9, K); p.px(10, 10, WHITE); p.px(12, 8, WHITE); p.px(14, 10, WHITE);
    limb(p, 14, 12, 17, 14 - a, 2.4, GOB);                                                                               // แขนถือกระบอง
    p.beam(17, 15 - a, 19.5, 4 - a, 2.2, LEATHER[2]); p.ellipse(19.5, 4.5 - a, 2.4, 3, sh(LEATHER));
    p.px(17, 3 - a, STEEL[4]); p.px(21, 5 - a, STEEL[4]); p.px(20, 1 - a, STEEL[4]); p.px(18, 6 - a, STEEL[3]);            // ตะปูบนกระบอง
  }],
  roach: [26, 16, 2, (p, f) => {                       // แมลงสาบยักษ์ของสายโรคระบาด: ตัวเตี้ยกว้าง ขา 6 ข้างสลับก้าว หนวดยาว
    const a = f ? 1 : 0;
    for (const [x, d] of [[7, 0], [12, 1], [17, 0]]) { const s2 = (d + a) % 2 ? 1 : -1; p.line(x, 11, x - 2 + s2, 14, ROACH[0]); p.line(x - 2 + s2, 14, x - 4 + s2, 15, ROACH[1]); }   // ขาฝั่งไกล
    p.ellipse(12, 9, 10, 4.6, sh(ROACH)); p.ellipse(12, 8, 8, 2.6, ROACH[3]);                      // เปลือกหลัง
    p.line(5, 7, 19, 6, ROACH[4]); p.line(7, 6, 15, 5, hex("#f2c87a"));                             // เงามันบนเปลือก
    p.line(12, 5, 12, 13, ROACH[0]); p.line(9, 6, 8, 12, ROACH[1]);                                 // รอยแยกปีก
    p.ellipse(22, 10, 3.2, 2.8, sh(ROACH)); eye(p, 23, 9, hex("#c8ff5a"));                           // หัว ตาเรืองพิษ
    p.line(24, 8, 26 - a, 2, ROACH[2]); p.line(23, 8, 25, 1 + a, ROACH[1]);                          // หนวด
    for (const [x, d] of [[9, 1], [14, 0], [19, 1]]) { const s2 = (d + a) % 2 ? 1 : -1; p.line(x, 12, x + 1 + s2, 15, ROACH[1]); p.px(x + 1 + s2, 15, ROACH[3]); }   // ขาฝั่งใกล้
    p.light(23, 9, hex("#c8ff5a"), 0.5);
  }],
  skeleton: [22, 26, 2, (p, f) => {
    const a = f ? 1 : 0;
    p.poly([[6, 10], [14, 10], [15, 20], [12, 18], [10, 21], [7, 18], [5, 20]], CAPE[1]); p.poly([[6, 10], [9, 10], [8, 18], [5, 20]], CAPE[2]);   // ผ้าคลุมขาด
    p.beam(9, 16, 8, 23 - a, 1.6, BONE[2]); p.rect(6, 23 - a, 4, 1, BONE[1]); p.beam(13, 16, 14, 23 - (1 - a), 1.6, BONE[2]); p.rect(13, 23 - (1 - a), 4, 1, BONE[1]);
    p.px(8, 19, BONE[4]); p.px(14, 19, BONE[4]);
    p.rect(8, 15, 7, 2, BONE[1]); p.rect(9, 15, 5, 1, BONE[3]);                                                          // เชิงกราน
    p.rect(11, 9, 1, 7, BONE[1]);                                                                                         // สันหลัง
    for (let y = 10; y < 15; y += 2) { p.rect(7, y, 9, 1, BONE[3]); p.px(15, y, BONE[1]); p.px(7, y, BONE[4]); }
    p.ellipse(11.5, 5, 4.6, 4.4, sh(BONE)); p.rect(9, 8, 6, 2, BONE[2]); p.rect(9, 9, 6, 1, BONE[1]);                      // กะโหลก กราม
    p.rect(9, 4, 2, 3, K); p.rect(13, 4, 2, 3, K); eye(p, 10, 5, hex("#6af0ff")); eye(p, 14, 5, hex("#6af0ff")); p.px(12, 7, K);
    p.px(10, 9, K); p.px(12, 9, K); p.px(14, 9, K); p.line(8, 1, 10, 2, BONE[0]);                                         // ซี่ฟัน รอยร้าว
    p.beam(7, 10, 4, 15, 1.6, BONE[2]); p.ellipse(4, 15.5, 3.4, 3.8, sh(RUST)); p.ellipse(4, 15.5, 1.4, 1.6, STEEL[3]);     // แขนซ้าย โล่สนิม
    p.beam(15, 10, 18, 14 - a, 1.6, BONE[2]);
    p.beam(18, 15 - a, 20, 2 - a, 1.8, STEEL[2]); p.line(18.4, 14 - a, 20, 2 - a, STEEL[4]); p.rect(16, 14 - a, 5, 1, RUST[3]); p.px(19, 6 - a, RUST[2]);   // ดาบสนิม
  }],
  golem: [32, 34, 2, (p, f) => {
    const b = f ? 1 : 0;
    limb(p, 11, 24, 10, 30, 6, ICE); p.rect(6, 30, 8, 3, ICE[1]); p.rect(6, 30, 8, 1, ICE[3]);
    limb(p, 21, 24, 22, 30, 6, ICE); p.rect(19, 30, 8, 3, ICE[0]); p.rect(19, 30, 8, 1, ICE[2]);
    p.poly([[6, 9 + b], [26, 9 + b], [24, 25], [8, 25]], ICE[2]); p.poly([[6, 9 + b], [14, 9 + b], [12, 25], [8, 25]], ICE[3]); p.poly([[20, 9 + b], [26, 9 + b], [24, 25], [19, 25]], ICE[1]);   // ลำตัวเหลี่ยม
    p.line(7, 10 + b, 25, 10 + b, ICE[4]);
    p.line(10, 13 + b, 14, 18 + b, ICE[0]); p.line(14, 18 + b, 12, 22 + b, ICE[0]); p.line(19, 12 + b, 22, 17 + b, ICE[0]);   // รอยร้าว
    p.circle(16, 17 + b, 2.6, hex("#bff6ff")); p.circle(16, 17 + b, 1.3, hex("#ffffff")); p.glow(16, 17 + b, 5, hex("#7fdcff"), 0.5);   // แก่นกลางอก
    limb(p, 4, 12 + b, 3, 22 + b, 5.5, ICE); p.ellipse(3.5, 24.5 + b, 3.4, 3.4, sh(ICE));
    limb(p, 28, 12 + b, 29, 22 + b, 5.5, ICE); p.ellipse(28.5, 24.5 + b, 3.4, 3.4, sh(ICE));
    p.tri(1, 11 + b, 3, 3 + b, 6, 10 + b, ICE[4]); p.tri(4, 10 + b, 7, 5 + b, 9, 10 + b, ICE[3]);                         // ผลึกบนไหล่
    p.tri(23, 10 + b, 26, 4 + b, 28, 10 + b, ICE[3]); p.tri(27, 11 + b, 30, 5 + b, 31, 11 + b, ICE[2]);
    p.poly([[11, 2 + b], [21, 2 + b], [22, 9 + b], [10, 9 + b]], ICE[3]); p.poly([[17, 2 + b], [21, 2 + b], [22, 9 + b], [18, 9 + b]], ICE[1]);
    p.rect(11, 4 + b, 10, 3, ICE[0]); p.line(11, 3 + b, 15, 5 + b, K); p.line(21, 3 + b, 17, 5 + b, K);                    // ร่องตาลึก คิ้วขมวด
    p.rect(12, 5 + b, 3, 1, hex("#fff6a0")); p.rect(18, 5 + b, 3, 1, hex("#fff6a0")); p.light(13, 5 + b, hex("#fff6a0"), 0.8); p.light(19, 5 + b, hex("#fff6a0"), 0.8);
    p.rect(13, 8 + b, 7, 1, K); p.px(14, 8 + b, ICE[4]); p.px(16, 8 + b, ICE[4]); p.px(18, 8 + b, ICE[4]);
  }],
  // อสูรล้างโลก: ปีศาจแดงมีปีก
  demon: [28, 30, 2, (p, f) => {
    const a = f ? 1 : 0, wy = f ? 3 : 0;
    p.poly([[11, 12], [1, 2 + wy], [3, 10 + wy], [6, 9 + wy], [7, 15 + wy], [11, 16]], WING[1]); p.line(11, 12, 1, 2 + wy, DEMON[1]); p.line(11, 13, 6, 9 + wy, DEMON[1]);   // ปีกซ้าย
    p.poly([[17, 12], [27, 2 + wy], [25, 10 + wy], [22, 9 + wy], [21, 15 + wy], [17, 16]], WING[0]); p.line(17, 12, 27, 2 + wy, DEMON[0]);
    p.beam(11, 20, 5, 24, 1.8, DEMON[2]); p.tri(5, 22, 2, 25, 6, 26, DEMON[3]);                                           // หางหัวลูกศร
    limb(p, 12, 20, 11, 26 - a, 3, DEMON); p.rect(10, 26 - a, 4, 1, K); limb(p, 16, 20, 17, 26 - (1 - a), 3, DEMON); p.rect(16, 26 - (1 - a), 4, 1, K);
    p.ellipse(14, 16, 5, 5.6, sh(DEMON)); p.line(12, 15, 16, 15, DEMON[1]); p.line(12, 18, 16, 18, DEMON[1]); p.line(14, 13, 14, 20, DEMON[1]);   // กล้ามอก
    limb(p, 9, 13, 7, 19 + a, 2.6, DEMON); p.px(6, 21 + a, WHITE); p.px(8, 21 + a, WHITE);
    limb(p, 19, 13, 21, 19 - a, 2.6, DEMON); p.px(20, 21 - a, WHITE); p.px(22, 21 - a, WHITE);
    p.ellipse(14, 8, 4.4, 4.2, sh(DEMON));
    p.poly([[10.5, 6], [8, 0.5], [12, 4.5]], BONE[3]); p.poly([[17.5, 6], [20, 0.5], [16, 4.5]], BONE[2]);                 // เขา
    eye(p, 12, 8, hex("#ffe25a")); eye(p, 16, 8, hex("#ffe25a")); p.line(11, 6.5, 13, 7, K); p.line(15, 7, 17, 6.5, K);
    p.line(12, 11, 16, 11, K); p.px(13, 11, WHITE); p.px(15, 11, WHITE);
  }],
  // จอมอสูรน้ำแข็ง / อสูรบรรพกาล: ยักษ์เกราะน้ำแข็ง เขาโง้ง แก่นพลังกลางอก
  icelord: [50, 54, 2, (p, f) => {
    const b = f ? 1 : 0, cx = 25;
    limb(p, 19, 38, 17, 48, 7, PLATE); p.poly([[11, 48], [22, 48], [22, 52], [10, 52]], PLATE[2]); p.line(11, 48, 22, 48, PLATE[4]); p.px(10, 52, WHITE); p.px(13, 52, WHITE);
    limb(p, 31, 38, 33, 48, 7, PLATE); p.poly([[28, 48], [39, 48], [40, 52], [28, 52]], PLATE[1]); p.line(28, 48, 39, 48, PLATE[3]); p.px(37, 52, WHITE); p.px(40, 52, WHITE);
    p.poly([[18, 34], [32, 34], [30, 41], [20, 41]], PLATE[1]); p.poly([[21, 36], [29, 36], [25, 44]], ICE[2]);            // เอว ผ้าเกราะ
    p.ellipse(cx, 26 + b, 13, 11.5, sh(PLATE));                                                                          // อกเกราะ
    p.poly([[14, 20 + b], [cx, 17 + b], [36, 20 + b], [cx, 23 + b]], PLATE[3]); p.line(14, 20 + b, cx, 17 + b, PLATE[4]);
    for (let i = 0; i < 3; i++) p.line(17 + i, 30 + i * 2 + b, 33 - i, 30 + i * 2 + b, PLATE[0]);                         // เกล็ดท้อง
    p.circle(cx, 26 + b, 3.6, ICE[3]); p.circle(cx, 26 + b, 2.4, hex("#c8f8ff")); p.circle(cx, 26 + b, 1.1, hex("#ffffff")); p.glow(cx, 26 + b, 8, hex("#6ad8ff"), 0.6);
    p.line(cx - 4, 22 + b, cx - 7, 19 + b, ICE[3]); p.line(cx + 4, 22 + b, cx + 7, 19 + b, ICE[3]); p.line(cx, 30 + b, cx, 34 + b, ICE[3]);   // เส้นพลังจากแก่น
    limb(p, 9, 21 + b, 6, 34 + b, 7, ICE); p.ellipse(6, 37 + b, 4.6, 4.4, sh(ICE));                                        // แขนซ้าย กำปั้น
    p.tri(2, 39 + b, 1, 45 + b, 5, 41 + b, WHITE); p.tri(5, 41 + b, 6, 46 + b, 8, 41 + b, WHITE); p.tri(8, 40 + b, 10, 45 + b, 10, 39 + b, ICE[4]);
    limb(p, 41, 21 + b, 44, 34 + b, 7, ICE); p.ellipse(44, 37 + b, 4.6, 4.4, sh(ICE));
    p.tri(40, 39 + b, 40, 45 + b, 42, 41 + b, ICE[4]); p.tri(42, 41 + b, 44, 46 + b, 45, 41 + b, WHITE); p.tri(45, 41 + b, 49, 45 + b, 48, 39 + b, ICE[3]);
    p.ellipse(9, 18 + b, 7, 5.5, sh(PLATE)); p.ellipse(41, 18 + b, 7, 5.5, sh(PLATE));                                    // เกราะไหล่
    p.tri(3, 16 + b, 2, 5 + b, 8, 14 + b, ICE[4]); p.tri(7, 14 + b, 9, 7 + b, 12, 14 + b, ICE[3]); p.tri(11, 15 + b, 14, 10 + b, 15, 16 + b, ICE[2]);   // ผลึกแหลมบนไหล่
    p.tri(47, 16 + b, 48, 5 + b, 42, 14 + b, ICE[3]); p.tri(43, 14 + b, 41, 7 + b, 38, 14 + b, ICE[2]); p.tri(39, 15 + b, 36, 10 + b, 35, 16 + b, ICE[1]);
    p.ellipse(cx, 11 + b, 6, 5.6, sh(PLATE));                                                                            // หัวสวมหมวกเกราะ
    p.poly([[20, 8 + b], [22, 5 + b], [15, 1 + b], [11, 3 + b], [16, 5 + b]], BONE[3]); p.line(20, 8 + b, 12, 3 + b, BONE[1]);   // เขาโง้งซ้าย
    p.poly([[30, 8 + b], [28, 5 + b], [35, 1 + b], [39, 3 + b], [34, 5 + b]], BONE[2]); p.line(30, 8 + b, 38, 3 + b, BONE[0]);
    p.tri(23, 6 + b, cx, 0 + b, 27, 6 + b, ICE[4]); p.line(cx, 1 + b, cx, 6 + b, hex("#ffffff"));                          // ยอดผลึกกลางหน้าผาก
    p.rect(21, 10 + b, 3, 2, K); p.rect(26, 10 + b, 3, 2, K); eye(p, 22, 11 + b, hex("#ffe25a")); eye(p, 27, 11 + b, hex("#ffe25a"));
    p.line(21, 9 + b, 24, 10 + b, PLATE[0]); p.line(26, 10 + b, 29, 9 + b, PLATE[0]);
    p.rect(22, 14 + b, 7, 2, K); for (let x = 22; x < 29; x += 2) p.px(x, 14 + b, WHITE); p.px(23, 15 + b, WHITE); p.px(27, 15 + b, WHITE);   // ปากเขี้ยว
  }],
  // ผู้เฝ้าดันเจี้ยน: ราชันย์โครงกระดูกสวมเกราะ ถือดาบยักษ์
  guardian: [40, 48, 2, (p, f) => {
    const b = f ? 1 : 0, s = f ? 1 : 0;
    p.poly([[9, 15 + b], [27, 15 + b], [31 + s, 42], [26, 39], [22, 44], [17, 40], [12, 45], [7 - s, 41]], CAPE[1]);        // ผ้าคลุมขาดวิ่น
    p.poly([[9, 15 + b], [14, 15 + b], [12, 45], [7 - s, 41]], CAPE[2]); p.line(18, 16 + b, 17, 40, CAPE[0]); p.line(23, 16 + b, 24, 38, CAPE[0]);
    p.beam(15, 31, 14, 43, 2.2, BONE[2]); p.rect(12, 35, 5, 6, STEEL[1]); p.rect(12, 35, 2, 6, STEEL[3]); p.rect(11, 43, 6, 2, STEEL[1]); p.line(11, 43, 16, 43, STEEL[3]);
    p.beam(22, 31, 23, 43, 2.2, BONE[1]); p.rect(21, 35, 5, 6, STEEL[0]); p.rect(21, 35, 2, 6, STEEL[2]); p.rect(21, 43, 6, 2, STEEL[0]); p.line(21, 43, 26, 43, STEEL[2]);
    p.poly([[10, 15 + b], [27, 15 + b], [25, 31], [12, 31]], STEEL[2]); p.poly([[10, 15 + b], [16, 15 + b], [15, 31], [12, 31]], STEEL[3]); p.poly([[23, 15 + b], [27, 15 + b], [25, 31], [22, 31]], STEEL[1]);
    p.line(11, 16 + b, 26, 16 + b, STEEL[4]); p.line(18.5, 17 + b, 18.5, 28, STEEL[0]);
    for (let y = 20; y < 28; y += 3) { p.line(13, y + b, 17, y + 1 + b, STEEL[0]); p.line(20, y + 1 + b, 24, y + b, STEEL[0]); }   // ลายซี่โครงบนเกราะ
    p.rect(12, 29, 14, 2, RUST[1]); p.rect(17, 29, 3, 2, hex("#e8b830")); p.poly([[14, 31], [23, 31], [21, 37], [18.5, 34], [16, 37]], CAPE[3]);
    p.ellipse(9, 16 + b, 5, 4, sh(STEEL)); p.tri(5, 14 + b, 4, 8 + b, 9, 13 + b, STEEL[3]); p.tri(9, 13 + b, 11, 9 + b, 13, 13 + b, STEEL[2]);   // เกราะไหล่มีหนาม
    p.ellipse(28, 16 + b, 5, 4, sh(STEEL)); p.tri(32, 14 + b, 33, 8 + b, 28, 13 + b, STEEL[2]); p.tri(28, 13 + b, 26, 9 + b, 24, 13 + b, STEEL[1]);
    p.beam(8, 19 + b, 6, 28 + b, 2, BONE[2]); p.ellipse(6, 30 + b, 2.6, 2.6, sh(STEEL)); p.px(4, 33 + b, BONE[4]); p.px(6, 33 + b, BONE[4]); p.px(8, 32 + b, BONE[3]);
    p.ellipse(18.5, 8 + b, 5.6, 5.4, sh(BONE)); p.rect(15, 12 + b, 8, 3, BONE[2]); p.rect(15, 14 + b, 8, 1, BONE[1]);       // กะโหลก
    p.rect(15, 7 + b, 3, 3, K); p.rect(20, 7 + b, 3, 3, K); eye(p, 16, 8 + b, hex("#6af0ff")); eye(p, 21, 8 + b, hex("#6af0ff")); p.px(18, 11 + b, K); p.px(19, 11 + b, K);
    for (let x = 16; x < 23; x += 2) p.px(x, 13 + b, K);
    p.rect(13, 3 + b, 12, 2, hex("#e8b830")); p.rect(13, 3 + b, 12, 1, hex("#ffe890"));                                    // มงกุฎ
    for (let x = 13; x < 25; x += 4) p.tri(x, 3 + b, x + 1.5, -0.5 + b, x + 3, 3 + b, hex("#e8b830")); p.px(18, 4 + b, hex("#e0432e"));
    p.beam(29, 19 + b, 32, 27 - s, 2, BONE[2]); p.ellipse(32.5, 28 - s, 2.4, 2.4, sh(STEEL));                              // แขนถือดาบ
    p.poly([[31, 27 - s], [35, 27 - s], [38, 5 - s], [36.5, 1 - s], [34, 5 - s]], STEEL[3]); p.poly([[33, 27 - s], [35, 27 - s], [38, 5 - s], [36.5, 1 - s]], STEEL[1]); p.line(32, 26 - s, 35, 5 - s, STEEL[4]);
    p.rect(29, 27 - s, 9, 2, RUST[3]); p.rect(32, 29 - s, 3, 5, LEATHER[1]); p.circle(33.5, 35 - s, 1.5, hex("#e8b830")); p.glow(36, 12 - s, 4, hex("#6af0ff"), 0.35);
  }],
  // ร่างปีศาจของเผ่าปีศาจ: ปีศาจอสนีสูงใหญ่ เขาโค้งคู่ ปีกค้างคาวขาดวิ่น หางปลายศร ผิวม่วงดำ เส้นสายฟ้าขาวแล่นตามตัว กรงเล็บเรืองแสง
  // (เฟรม 0 ยืน 1 ถึง 2 วิ่ง) · ชื่อคีย์ยังเป็น were เพื่อไม่ต้องแก้ตัวโหลดภาพ
  were: [40, 44, 3, (p, f, color) => {
    const N = hex(color || "#c8281e"), a = f === 1 ? 2 : f === 2 ? -2 : 0, b = f === 1 ? -1 : 0, wf = f === 2 ? 1 : 0;
    const DS = ramp(["#0a0714", "#1e1636", "#352a5c", "#54468a", "#7c6cb8"]), DSB = [DS[0], DS[1], DS[2], DS[2], DS[3]];
    const VEIN = hex("#bcd4ff"), WHT = hex("#ffffff"), MEM = ramp(["#0c0818", "#1c1232", "#2e1f4e", "#46327a", "#6a52a8"]);
    const horn = (x0, y0, cx, cy, x1, y1, w0) => { const q = t => [(1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1, (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1];
      for (let i = 0; i < 8; i++) { const [ax, ay] = q(i / 8), [bx, by] = q((i + 1) / 8), wd = Math.max(1, w0 * (1 - i / 9)); p.beam(ax, ay, bx, by, wd, BONE[0]); if (wd > 1.6) p.beam(ax - 0.5, ay - 0.5, bx - 0.5, by - 0.5, wd - 1.1, BONE[i < 5 ? 1 : 2]); } p.px(x1, y1, BONE[3]); };
    const vein = pts => { for (let i = 1; i < pts.length; i++) { p.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], VEIN); } p.light(pts[0][0], pts[0][1], VEIN, 0.25); };
    p.glow(20, 42, 14, hex("#3a3478"), 0.35);                                                                               // ไอม่วงบนพื้น
    // ปีกค้างคาวขาดวิ่น (หลังตัว) กระพือตามเฟรมวิ่ง
    { const wy = 13 + b - wf * 2; p.poly([[17, wy + 1], [6, wy - 9], [1, wy - 5], [0, wy + 3], [3, wy + 1], [3, wy + 8], [7, wy + 4], [9, wy + 10], [12, wy + 5], [16, wy + 8]], MEM[1]);
      p.poly([[17, wy + 1], [6, wy - 9], [4, wy - 6], [9, wy + 4], [12, wy + 5], [16, wy + 8]], MEM[2]);
      p.line(17, wy + 1, 6, wy - 9, BONE[1]); p.line(6, wy - 9, 0, wy + 3, BONE[0]); p.line(6, wy - 9, 3, wy + 8, BONE[0]); p.line(6, wy - 9, 9, wy + 10, BONE[0]); p.px(6, wy - 10, BONE[3]); }
    // หางยาวปลายศร
    p.beam(14, 28 + b, 8, 32 + b, 2.2, DS[1]); p.beam(8, 32 + b, 4, 29 + b, 1.8, DS[1]); p.beam(4, 29 + b, 3, 24 + b, 1.4, DS[2]);
    p.tri(1, 24 + b, 3, 19 + b, 5.5, 24 + b, DS[3]); p.px(3, 21 + b, VEIN); p.light(3, 22 + b, VEIN, 0.5);
    // ขาไกล (ขาแพะปีศาจ ข้อพับหลัง)
    limb(p, 15, 29 + b, 12 - a, 34, 4.4, DS); limb(p, 12 - a, 34, 15 - a, 38, 3, DS); limb(p, 15 - a, 38, 14 - a, 41, 2.4, DS); p.rect(12 - a, 41, 5, 2, BONE[0]); p.px(17 - a, 42, BONE[2]);
    // แขนไกล
    limb(p, 18, 18 + b, 14, 25 + b - a * 0.5, 3.6, DS); p.tri(13, 25 + b, 11, 29 + b, 15.5, 27 + b, VEIN);
    // ลำตัว: เอวคอด อกกว้าง
    p.ellipse(17.5, 27 + b, 5, 4.6, sh(DSB));                                                                               // สะโพก
    p.poly([[13, 22 + b], [23, 22 + b], [21, 27 + b], [15, 27 + b]], DS[1]);                                                 // เอว
    p.ellipse(21, 17 + b, 7.6, 6.6, sh(DSB));                                                                               // อกและไหล่
    p.ellipse(23.5, 17.5 + b, 3.4, 3, DS[3]); p.line(20, 20 + b, 26, 20 + b, DS[1]); p.line(23, 21 + b, 23, 24 + b, DS[1]);   // กล้ามอก ร่องท้อง
    vein([[19, 13 + b], [21, 16 + b], [20, 19 + b], [22, 22 + b]]); vein([[25, 14 + b], [24, 17 + b], [26, 19 + b]]);           // เส้นสายฟ้าบนอก
    p.px(21, 16 + b, WHT); p.light(21, 17 + b, VEIN, 0.35);
    // ผ้าเอวสีประจำประเทศ ชายแหลม
    p.poly([[13, 26 + b], [22, 26 + b], [21, 32 + b], [18.5, 29 + b], [16, 33 + b], [14, 29 + b]], N); p.line(13, 26 + b, 22, 26 + b, K); p.rect(16.5, 26 + b, 2, 2, BONE[2]);
    // ขาใกล้
    limb(p, 20, 29 + b, 23 + a, 34, 4.8, DS); limb(p, 23 + a, 34, 20 + a, 38, 3.2, DS); limb(p, 20 + a, 38, 22 + a, 41, 2.6, DS); p.rect(20 + a, 41, 6, 2, BONE[1]); p.px(26 + a, 42, BONE[3]);
    vein([[22 + a, 33], [21.5 + a, 36], [21 + a, 38]]);
    // หัว: คางแหลม ปากฉีกเขี้ยว ตาขาวเรือง เขาคู่โค้งไปหลัง
    p.ellipse(27.5, 9 + b, 4.6, 4.8, sh(DS));
    p.poly([[29, 10 + b], [34, 11.5 + b], [32.5, 14 + b], [28, 14 + b]], DS[2]); p.line(29.5, 12 + b, 33.5, 12 + b, K);        // ขากรรไกร
    p.px(30, 12 + b, WHITE); p.px(32, 12 + b, WHITE); p.px(31, 13 + b, WHITE);                                               // เขี้ยว
    p.line(27, 7 + b, 31, 8 + b, K); eye(p, 30, 8 + b, WHT); p.light(30.5, 8 + b, VEIN, 0.6); p.px(31, 8 + b, VEIN);           // ตาเรืองขาว
    horn(24.5, 6 + b, 19.5, 3 + b, 16, 2 + b, 3); horn(28.5, 5.5 + b, 28.5, 1.5 + b, 33, 1.2 + b, 2.6);                        // เขาหลังโค้ง เขาหน้าชี้ขึ้น
    vein([[26, 11 + b], [25, 13 + b]]);
    // แขนใกล้ยื่นไปหน้า กรงเล็บยาวเรืองสายฟ้า
    limb(p, 23, 15 + b, 28, 22 + b + a * 0.4, 5, DS); limb(p, 28, 22 + b + a * 0.4, 32, 25 + b + a * 0.4, 3.8, DS);
    vein([[24, 16 + b], [27, 20 + b], [30, 23 + b + a * 0.4]]);
    { const hx = 32.5, hy = 26 + b + a * 0.4; p.ellipse(hx, hy, 2.4, 2.2, sh(DSB));
      for (const [dx, dy, l] of [[1, -1, 5], [1.5, 1, 5.5], [0.5, 2.5, 4.5]]) { p.beam(hx + dx, hy + dy, hx + dx + l, hy + dy + l * 0.35, 1, VEIN); p.px(hx + dx + l, hy + dy + l * 0.35, WHT); }
      p.light(hx + 4, hy + 2, VEIN, 0.6); p.glow(hx + 3, hy + 1, 4, hex("#8aa2e0"), 0.35); }
  }],
  // ร่างมังกร: 2 เฟรมกระพือปีก
  dragon: [60, 46, 2, (p, f) => dragonArt(p, f, GOLDD, CREAM, WING)],
  dragonK: [84, 64, 2, (p, f) => dragonKing(p, f)],
  dragonL: [60, 78, 2, (p, f) => dragonLord(p, f)],
};

/* ---------- ชุดใหม่: มดสองขา ออร์ก ไฮออร์ก และบอสเกต ---------- */
const ANT = ramp(["#160a08", "#3a140e", "#6a2414", "#a03c1c", "#e0743a"]), GLOSS = hex("#f4c09a");
const ORC = ramp(["#1c2a18", "#345028", "#527a36", "#7aa04a", "#b4d070"]);
const HORC = ramp(["#121816", "#222c28", "#36463a", "#506650", "#7a9078"]);
const IRON = ramp(["#16161c", "#2c2e36", "#4a4e5a", "#727888", "#b4bac6"]);
const ROYAL = ramp(["#0a1230", "#16285a", "#24408a", "#3a64b8", "#6a9ae0"]), SKIN_E = ramp(["#5a4a6a", "#9a88aa", "#d0c4da", "#ece4f0", "#fff8ff"]), FROST = ramp(["#14223a", "#2a4468", "#46709c", "#80b0d8", "#d4eeff"]), HAIR = ramp(["#5a5078", "#8a80aa", "#b8b0d4", "#dcd6ee", "#f6f2ff"]);
const BPLATE = ramp(["#0e0608", "#2a141c", "#46222e", "#6a3644", "#a05a66"]);
const BLOOD = ramp(["#1a0406", "#420a0c", "#741414", "#a8241c", "#e04a32"]);
Object.assign(BEASTS, {
  // มดทหารเดินสองขา: หัวโต เขี้ยวคีม ท้องปล้องด้านหลัง แขนบนถือหอกปลายเหล็ก แขนล่างกางกรงเล็บ
  ant: [28, 30, 2, (p, f) => {
    const a = f ? 1 : 0, b = f ? 1 : 0;
    limb(p, 12, 19, 9, 23 + a, 1.8, ANT); p.beam(9, 23 + a, 11 - a, 28, 1.2, ANT[2]); p.rect(10 - a, 28, 3, 1, ANT[0]); p.px(9, 23 + a, ANT[4]);
    p.ellipse(6.5, 17 + b, 5.6, 4.4, sh(ANT));                                                                               // ท้องปล้อง
    p.line(5, 13.5 + b, 4, 20.5 + b, ANT[1]); p.line(8, 13 + b, 7.5, 21 + b, ANT[1]);
    p.px(3, 14 + b, GLOSS); p.px(4, 13 + b, GLOSS); p.px(5, 13 + b, ANT[4]); p.px(3, 15 + b, ANT[4]);
    p.circle(11.5, 17 + b, 1.5, ANT[2]); p.px(11, 16 + b, ANT[4]);                                                            // ข้อเอวคอด
    limb(p, 14, 19, 17, 23 - a, 2, ANT); p.beam(17, 23 - a, 16 + a, 28, 1.3, ANT[3]); p.rect(15 + a, 28, 4, 1, ANT[1]); p.px(17, 23 - a, ANT[4]);
    p.ellipse(14.5, 13.5 + b, 3.2, 5, sh(ANT)); p.line(13, 10 + b, 13, 15 + b, ANT[4]); p.px(13, 9 + b, GLOSS);              // อก
    limb(p, 13, 15 + b, 10, 19 + b, 1.4, ANT); p.tri(9, 19 + b, 7, 21 + b, 10.5, 21 + b, BONE[2]);                          // แขนล่างไกล
    p.ellipse(19.5, 6.5 + b, 5.2, 4.6, sh(ANT)); p.px(16, 3 + b, GLOSS); p.px(17, 2.5 + b, GLOSS); p.px(18, 2.5 + b, ANT[4]);   // หัวโต เงามัน
    p.line(17, 3 + b, 15, -0.5 + b, ANT[3]); p.line(15, -0.5 + b, 11, 0 + b, ANT[3]); p.px(11, 1 + b, ANT[4]);              // หนวดหักศอก
    p.line(21, 2.5 + b, 23, -0.5 + b, ANT[4]); p.line(23, -0.5 + b, 27, 0 + b, ANT[4]); p.px(27, 1 + b, GLOSS);
    p.ellipse(21.5, 5.5 + b, 2, 1.7, hex("#2a0800")); eye(p, 22, 5 + b, hex("#ffc23a")); p.px(21, 4.5 + b, hex("#fff0b0"));    // ตารวมเรืองแสง
    p.poly([[22, 8.5 + b], [26, 7 + b], [27.5, 8 + b], [27, 10 + b], [25.5, 8.5 + b]], BONE[3]); p.line(23, 8.5 + b, 26.5, 7.3 + b, BONE[4]);   // เขี้ยวคีมบน
    p.poly([[21.5, 10 + b], [25, 10.5 + b], [26.5, 12 + b], [24, 11.5 + b]], BONE[2]); p.px(26, 12 + b, BONE[4]);           // เขี้ยวคีมล่าง
    limb(p, 16, 16 + b, 20, 18.5 + b, 1.5, ANT); p.tri(20, 17 + b, 24, 17.5 + b, 20.5, 20 + b, BONE[3]); p.px(23, 17.5 + b, BONE[4]);   // กรงเล็บ
    p.beam(12, 26 - a, 24, 2 - a, 1.2, CREAM[1]); p.line(12, 25 - a, 23.5, 2 - a, CREAM[3]);                                  // หอกด้ามไม้ซีด
    p.tri(22.5, 4 - a, 25.5, -1 - a, 26.5, 3 - a, STEEL[3]); p.line(24, 2.5 - a, 25.8, -0.6 - a, STEEL[4]); p.rect(22, 4 - a, 2, 2, BLOOD[3]);
    limb(p, 15, 11 + b, 19, 12.5 + b, 1.6, ANT); p.circle(19.5, 12.5 + b, 1.3, ANT[4]);                                       // แขนบนกำหอก
  }],
  // ออร์ก: ร่างหนา ผิวเขียวหม่น งาขึ้นจากกรามล่าง สายหนังไขว้อก บ่าเหล็ก ผ้าขนสัตว์ ถือขวานหยาบ
  orc: [30, 32, 2, (p, f) => {
    const a = f ? 1 : 0, b = f ? 1 : 0;
    limb(p, 11, 22, 9 + a, 28, 3.4, ORC); p.rect(6 + a, 28, 6, 2, LEATHER[0]); p.line(6 + a, 28, 11 + a, 28, LEATHER[2]);
    limb(p, 7, 13 + b, 4, 21 + b, 3.2, ORC); p.circle(4, 22 + b, 2.2, ORC[2]); p.px(3, 21 + b, ORC[4]); p.rect(3, 17 + b, 3, 1, LEATHER[1]);   // แขนไกล ปลอกแขนหนัง
    p.ellipse(14, 17 + b, 7.6, 6.8, sh(ORC)); p.line(11, 15 + b, 13, 17 + b, ORC[1]); p.line(16, 15 + b, 14, 17 + b, ORC[1]); p.px(13, 20 + b, ORC[1]); p.px(15, 20 + b, ORC[1]);   // ลำตัว กล้ามอก
    p.beam(8, 12 + b, 19, 22 + b, 1.6, LEATHER[1]); p.line(8, 11.5 + b, 19, 21.5 + b, LEATHER[3]); p.px(13, 16 + b, IRON[4]);   // สายหนังไขว้
    p.rect(7, 21 + b, 14, 2, LEATHER[0]); p.rect(12, 21 + b, 3, 2, BONE[3]); p.px(13, 21 + b, K);                            // เข็มขัดหัวกะโหลก
    p.poly([[8, 23 + b], [18, 23 + b], [17, 26], [14, 25], [12, 27], [9, 26]], hex("#6a5236")); p.line(9, 23 + b, 17, 23 + b, hex("#9a7a52"));   // ผ้าขนสัตว์
    limb(p, 17, 22, 19 - a, 28, 3.6, ORC); p.rect(16 - a, 28, 7, 2, LEATHER[1]); p.line(16 - a, 28, 22 - a, 28, LEATHER[3]);
    p.ellipse(17.5, 8.5 + b, 5.2, 4.8, sh(ORC));                                                                              // หัวจมระหว่างบ่า
    p.line(14, 6 + b, 22, 5.5 + b, ORC[1]); p.line(14, 5 + b, 21, 4.5 + b, ORC[3]);                                          // คิ้วหนา
    p.rect(17, 6 + b, 5, 2, K); eye(p, 18, 7 + b, hex("#ff3a1c")); eye(p, 21, 7 + b, hex("#ff3a1c"));
    p.rect(17, 10 + b, 6, 2, ORC[3]); p.line(17, 12 + b, 22, 12.5 + b, ORC[0]);                                              // กรามล่างยื่น
    p.rect(18, 8 + b, 1, 2, WHITE); p.px(18, 7.5 + b, BONE[2]); p.rect(22, 8 + b, 1, 2, WHITE); p.px(22, 7.5 + b, BONE[2]);   // งา
    p.poly([[14, 4 + b], [17, 2 + b], [20, 4 + b]], hex("#241812")); p.beam(15, 2.5 + b, 11, 0.5 + b, 1.6, hex("#2e1e14")); p.px(11, 1 + b, hex("#5a4030"));   // จุกผมมัด
    p.ellipse(8.5, 12 + b, 4.4, 3.4, sh(IRON)); p.tri(5.5, 10 + b, 5.5, 6 + b, 8.5, 9 + b, IRON[4]); p.line(5, 13 + b, 11, 13 + b, IRON[1]); p.px(7, 11 + b, IRON[4]);   // บ่าเหล็ก
    limb(p, 20, 13 + b, 23, 18 - a, 3.2, ORC); p.circle(24, 18 - a, 2.2, ORC[3]); p.px(23, 17 - a, ORC[4]);                  // แขนถือขวาน
    p.beam(24, 23 - a, 27, 4 - a, 1.6, LEATHER[2]); p.line(23.5, 22 - a, 26.5, 4 - a, LEATHER[4]);
    p.poly([[25, 4 - a], [29.5, 2 - a], [29.5, 11 - a], [25.5, 9 - a]], IRON[3]); p.line(29, 2.5 - a, 29, 10.5 - a, IRON[4]); p.poly([[25, 4 - a], [27, 3.5 - a], [27, 9.5 - a], [25.5, 9 - a]], IRON[1]);
    p.px(28, 6 - a, BLOOD[3]); p.px(27, 8 - a, BLOOD[2]);
  }],
  // ไฮออร์ก: ออร์กชั้นสูง เกราะเหล็กหนักขอบแดง หมวกเปิดหน้ามีเขา ลายศึกแดงบนหน้า ผ้าคลุมแดงขาด ดาบปังตอสองมือ
  highorc: [36, 40, 2, (p, f) => {
    const a = f ? 1 : 0, b = f ? 1 : 0;
    p.poly([[8, 13 + b], [19, 13 + b], [20, 33], [15, 31], [11, 36], [7, 32], [2 - a, 35], [4, 22]], BLOOD[2]); p.poly([[8, 13 + b], [11, 13 + b], [6, 33], [2 - a, 35], [4, 22]], BLOOD[3]);
    p.line(9, 16 + b, 7, 32, BLOOD[1]); p.line(14, 15 + b, 13, 32, BLOOD[1]);                                                // ผ้าคลุมแดงขาด
    limb(p, 13, 27, 11 + a, 35, 4, HORC); p.poly([[8 + a, 34], [15 + a, 34], [15 + a, 37], [7 + a, 37]], IRON[1]); p.line(8 + a, 34, 14 + a, 34, IRON[3]);
    limb(p, 9, 16 + b, 7, 25 + b, 3.6, HORC); p.line(6, 19 + b, 9, 19 + b, BLOOD[4]); p.line(6, 21 + b, 9, 21 + b, BLOOD[4]); p.circle(7, 26 + b, 2.3, HORC[3]);   // แขนไกล ลายศึก
    p.ellipse(16, 21 + b, 8.6, 8, sh(IRON));                                                                                // เกราะอก
    p.poly([[10, 15 + b], [22, 14 + b], [21.5, 19 + b], [10.5, 20 + b]], IRON[3]); p.line(10, 15 + b, 22, 14 + b, IRON[4]); p.line(10, 14 + b, 22, 13 + b, BLOOD[3]);
    p.line(16, 20 + b, 16, 27 + b, IRON[1]); p.line(9, 23 + b, 23, 22 + b, IRON[1]);
    p.poly([[13, 17 + b], [19, 16.5 + b], [16, 23 + b]], BLOOD[3]); p.line(13, 17 + b, 19, 16.5 + b, BLOOD[4]); p.px(16, 19 + b, hex("#ffd0a0"));   // ตราแดงกลางอก
    p.rect(8, 27 + b, 16, 3, BLOOD[1]); p.line(8, 27 + b, 23, 27 + b, BLOOD[3]); p.rect(14, 27 + b, 4, 3, GOLDD[3]); p.px(15, 28 + b, GOLDD[4]);   // ผ้าคาดเอวแดง หัวเข็มขัดทอง
    p.poly([[10, 30 + b], [15, 30 + b], [14, 33], [11, 33]], IRON[2]); p.poly([[17, 30 + b], [22, 30 + b], [21, 33], [18, 33]], IRON[1]);
    limb(p, 20, 28, 22 - a, 35, 4.2, HORC); p.poly([[19 - a, 34], [27 - a, 34], [27 - a, 37], [19 - a, 37]], IRON[2]); p.line(19 - a, 34, 26 - a, 34, IRON[4]);
    p.ellipse(9, 14 + b, 5.4, 4.2, sh(IRON)); p.line(4, 15 + b, 14, 15 + b, BLOOD[3]); p.tri(5, 12 + b, 3, 6 + b, 9, 11 + b, BONE[3]); p.tri(9, 11 + b, 10, 6 + b, 12, 11 + b, BONE[4]);   // บ่าขอบแดง หนามกระดูก
    p.ellipse(20, 8.5 + b, 5.2, 5, sh(HORC));                                                                                 // หน้า
    p.poly([[14.5, 3 + b], [24, 2 + b], [25, 5.5 + b], [15, 7 + b]], IRON[2]); p.line(15, 3 + b, 24, 2 + b, IRON[4]); p.line(15, 6.5 + b, 25, 5 + b, IRON[0]);   // หมวกเปิดหน้า
    p.poly([[16, 3 + b], [12, -1 + b], [10, 0 + b], [14, 6 + b]], BONE[2]); p.poly([[22, 2.5 + b], [25, -1 + b], [27.5, -0.5 + b], [24.5, 4.5 + b]], BONE[3]); p.line(23, 2 + b, 26, -0.5 + b, BONE[4]);   // เขา
    p.rect(19, 7 + b, 6, 2, K); eye(p, 21, 8 + b, hex("#ff2a1a")); eye(p, 24, 8 + b, hex("#ff2a1a"));
    p.line(18, 9.5 + b, 25, 9.5 + b, BLOOD[4]); p.line(22, 6 + b, 22, 12 + b, BLOOD[3]);                                     // ลายศึกแดง
    p.rect(20, 11 + b, 5, 2, HORC[3]); p.rect(20, 10 + b, 1, 2, WHITE); p.rect(24, 10 + b, 1, 2, WHITE);                      // กราม งา
    limb(p, 22, 16 + b, 25, 22 - a, 3.8, HORC); p.line(23, 18 + b, 25, 19 + b, BLOOD[4]); p.circle(26, 22 - a, 2.4, HORC[3]);   // แขนจับดาบ
    p.rect(25, 21 - a, 3, 6, LEATHER[1]); p.rect(23, 20 - a, 7, 2, GOLDD[2]); p.line(23, 20 - a, 29, 20 - a, GOLDD[4]);      // ด้าม กระบังทอง
    p.poly([[25.5, 20 - a], [29.5, 20 - a], [34, 5 - a], [31.5, 3 - a], [27, 8 - a]], IRON[2]); p.poly([[29.5, 20 - a], [34, 5 - a], [32.5, 4 - a], [28.5, 19 - a]], IRON[4]);   // ใบปังตอ
    p.line(28, 18 - a, 31.5, 5 - a, IRON[3]); p.px(28, 10 - a, K); p.px(29, 8 - a, K); p.rect(27, 13 - a, 2, 3, BLOOD[3]); p.px(28, 16 - a, BLOOD[2]);
  }],
  // บอส ออร์กยักษ์จอมเวท: ออร์กหลังค่อมในเสื้อคลุมม่วง สวมกะโหลกสัตว์มีเขา สร้อยกะโหลก ถือไม้เท้าหัวผลึก มืออีกข้างก่อลูกไฟเวทสีเขียว
  orcmage: [56, 60, 2, (p, f) => {
    const b = f ? 1 : 0, o = f ? 0.8 : 1;
    p.poly([[12, 22 + b], [38, 21 + b], [44, 56], [38, 53], [33, 57], [27, 54], [21, 57], [15, 53], [8, 56]], CAPE[1]); p.line(8, 56, 44, 56, GOLDD[2]);          // เสื้อคลุมยาว
    p.poly([[12, 22 + b], [20, 21 + b], [17, 54], [15, 53], [8, 56]], CAPE[2]); p.line(14, 26 + b, 11, 54, CAPE[3]);
    p.line(24, 28 + b, 22, 55, CAPE[0]); p.line(31, 27 + b, 33, 55, CAPE[0]); p.line(37, 26 + b, 41, 54, CAPE[0]);
    for (const [x, y] of [[16, 44], [26, 48], [36, 45], [20, 38], [33, 36]]) { p.px(x, y, hex("#7cff6a")); p.light(x, y, hex("#7cff6a"), 0.5); }   // อักขระเรืองแสงบนผ้า
    p.poly([[19, 25 + b], [31, 25 + b], [30, 38 + b], [20, 38 + b]], ORC[2]); p.ellipse(25, 30 + b, 5.6, 5, sh(ORC));          // ท้องโผล่
    p.rect(16, 38 + b, 20, 3, LEATHER[1]); p.line(16, 38 + b, 35, 38 + b, LEATHER[3]); p.circle(25, 39.5 + b, 2, GOLDD[3]); p.px(24, 39 + b, GOLDD[4]);
    limb(p, 14, 23 + b, 7, 15 - b, 5, ORC); p.circle(6, 13 - b, 3.4, ORC[3]); p.px(5, 12 - b, ORC[4]);                         // แขนไกลชูขึ้นร่ายเวท
    p.circle(5, 6 - b, 4.2 * o, hex("#2a8a2a")); p.circle(5, 6 - b, 3 * o, hex("#62e04a")); p.circle(4.5, 5.5 - b, 1.6, hex("#e8ffc0")); p.glow(5, 6 - b, 11, hex("#7cff6a"), 0.75);   // ลูกไฟเวท
    for (let k = 0; k < 4; k++) { const an = k * 1.57 + f * 0.8; p.px(5 + Math.cos(an) * 6, 6 - b + Math.sin(an) * 6, hex("#b8ff9a")); }
    for (const [x, fl] of [[14, 0], [36, 1]]) { p.ellipse(x, 21 + b, 5.6, 4.4, sh(BONE)); p.rect(x - 3 + fl, 19 + b, 2, 2, K); p.rect(x + fl, 19 + b, 2, 2, K); p.px(x - 2 + fl, 19.5 + b, hex("#7cff6a")); p.px(x + 1 + fl, 19.5 + b, hex("#7cff6a")); for (let k = -2; k < 3; k += 2) p.px(x + k + fl, 23 + b, K); }   // บ่ากะโหลก
    for (let k = 0; k < 6; k++) { const x = 18 + k * 3, y = 25 + Math.abs(k - 2.5) * 0.8 + b; p.circle(x, y, 1.4, BONE[3]); p.px(x, y, K); }   // สร้อยกะโหลกเล็ก
    p.ellipse(27, 15 + b, 7.6, 6.6, sh(ORC));                                                                                   // หัว
    p.ellipse(27, 8 + b, 6.2, 3.8, sh(BONE)); p.rect(24, 7.5 + b, 2, 2, K); p.rect(29, 7.5 + b, 2, 2, K); p.px(27, 9.5 + b, K);   // กะโหลกสัตว์ครอบหัว
    p.poly([[22, 8 + b], [16, 2 + b], [11, 3 + b], [14, 5 + b], [20, 11 + b]], BONE[2]); p.line(21, 8 + b, 13, 3 + b, BONE[4]);   // เขาโค้ง
    p.poly([[32, 7 + b], [37, 0.5 + b], [42, 0.5 + b], [39, 3.5 + b], [34, 10 + b]], BONE[3]); p.line(33, 7 + b, 40, 1 + b, BONE[4]);
    p.line(21, 12 + b, 33, 11.5 + b, ORC[0]); p.rect(23, 13 + b, 9, 2, K); eye(p, 25, 14 + b, hex("#9aff6a")); eye(p, 30, 14 + b, hex("#9aff6a"));   // คิ้ว ตาเรืองเขียว
    p.px(27, 16 + b, ORC[1]); p.rect(23, 18 + b, 10, 3, ORC[3]); p.line(23, 21 + b, 32, 21 + b, ORC[1]);                         // กรามล่าง
    p.rect(24, 16 + b, 1, 3, WHITE); p.rect(31, 16 + b, 1, 3, WHITE); p.px(24, 15.5 + b, BONE[2]); p.px(31, 15.5 + b, BONE[2]);   // งาใหญ่
    p.poly([[26, 21 + b], [30, 21 + b], [29, 27 + b], [27, 27 + b]], hex("#d8d8c8")); p.line(28, 22 + b, 28, 27 + b, hex("#a0a090"));   // เคราถักสีขาว
    limb(p, 38, 24 + b, 43, 31 + b, 5, ORC); p.circle(44.5, 31 + b, 3, ORC[3]);                                                // แขนถือไม้เท้า
    p.beam(46, 57, 47, 6, 2.4, LEATHER[1]); p.line(45.5, 56, 46.5, 6, LEATHER[3]); p.px(46, 40, LEATHER[0]); p.px(47, 22, LEATHER[0]);   // ไม้เท้าบิดเบี้ยว
    p.ellipse(47, 6, 3.6, 3.2, sh(BONE)); p.rect(46, 5, 1, 2, K); p.rect(48, 5, 1, 2, K);
    p.poly([[47, -0.5 + b], [50, 3 + b], [47, 4 + b], [44.5, 3 + b]], hex("#b070ff")); p.line(47, 0 + b, 47, 3.5 + b, hex("#f0d8ff")); p.glow(47, 2 + b, 7, hex("#b070ff"), 0.6);   // ผลึก
    p.line(43, 8, 51, 8, BONE[2]); p.px(42, 9, BLOOD[3]); p.px(52, 9, BLOOD[3]);
  }],
  // บอส เอลฟ์จักรพรรดิน้ำแข็ง: เอลฟ์สูงสง่า ผมเงินยาว มงกุฎผลึก ชุดเกราะขาวฟ้า ผ้าคลุมน้ำเงินขอบขนขาว ถือดาบน้ำแข็ง มือหนึ่งก่อเกล็ดหิมะ
  iceemp: [46, 60, 2, (p, f) => {
    const b = f ? 1 : 0, w = f ? 1 : 0;
    p.poly([[13, 18 + b], [28, 18 + b], [33, 56], [26, 54], [20, 57], [12, 55], [5 - w, 57]], ROYAL[1]); p.poly([[13, 18 + b], [17, 18 + b], [10, 55], [5 - w, 57]], ROYAL[2]);   // ผ้าคลุม
    p.line(6 - w, 56, 31, 55, WHITE); p.line(6 - w, 57, 31, 56, ICE[3]);                                                         // ขอบขนขาว
    p.poly([[13, 8 + b], [19, 6 + b], [15, 30], [9, 44], [6, 40], [8, 24]], HAIR[2]); p.poly([[13, 8 + b], [16, 7 + b], [10, 30], [6, 40], [8, 24]], HAIR[3]); p.line(14, 10 + b, 8, 38, HAIR[1]); p.line(12, 12 + b, 7, 34, HAIR[4]);   // ผมเงินยาวด้านหลัง
    limb(p, 18, 38, 16, 54, 3.6, FROST); p.poly([[13, 53], [19, 53], [19, 56], [12, 56]], STEEL[2]); p.line(13, 53, 18, 53, STEEL[4]);
    limb(p, 24, 38, 26, 54, 3.8, FROST); p.poly([[23, 53], [30, 53], [31, 56], [23, 56]], STEEL[3]); p.line(23, 53, 30, 53, WHITE);
    p.poly([[15, 34 + b], [28, 34 + b], [31, 46], [12, 46]], ROYAL[2]); p.poly([[19, 34 + b], [24, 34 + b], [23, 46], [20, 46]], WHITE); p.line(21.5, 35 + b, 21.5, 46, ICE[2]);   // กระโปรงเกราะ
    p.ellipse(21, 27 + b, 7.4, 8.4, sh(FROST));                                                                                   // อกเกราะ
    p.poly([[16, 22 + b], [26, 22 + b], [24, 30 + b], [18, 30 + b]], WHITE); p.line(17, 23 + b, 21, 29 + b, ICE[3]); p.line(25, 23 + b, 21, 29 + b, ICE[3]);
    p.circle(21, 25 + b, 1.8, hex("#5ae0ff")); p.px(21, 25 + b, WHITE); p.glow(21, 25 + b, 5, hex("#5ae0ff"), 0.5);           // อัญมณีกลางอก
    p.rect(14, 33 + b, 15, 2, STEEL[3]); p.line(14, 33 + b, 28, 33 + b, WHITE);
    limb(p, 14, 21 + b, 8, 28 + b, 2.6, FROST); p.circle(7, 29 + b, 1.8, SKIN_E[3]);                                             // แขนไกลแบมือ
    for (let k = 0; k < 6; k++) { const an = k * 1.047 + w * 0.5, x = 5 + Math.cos(an) * 3.2, y = 30 + b + Math.sin(an) * 3.2; p.line(5, 30 + b, x, y, ICE[4]); }   // เกล็ดหิมะเวท
    p.px(5, 30 + b, WHITE); p.glow(5, 30 + b, 7, hex("#8ae8ff"), 0.7);
    p.ellipse(14.5, 20 + b, 4.6, 3.4, sh(FROST)); p.ellipse(28, 20 + b, 4.4, 3.2, sh(FROST)); p.tri(11, 18 + b, 13, 13 + b, 15, 18 + b, ICE[4]); p.tri(29, 18 + b, 31, 13 + b, 32, 19 + b, ICE[3]);
    p.ellipse(22, 12 + b, 4.6, 5.4, sh(SKIN_E));                                                                                 // หน้า
    p.poly([[16.5, 8 + b], [27, 7 + b], [27, 9.5 + b], [24, 9 + b], [20, 11 + b], [18, 17 + b], [16, 15 + b]], HAIR[3]); p.line(17.5, 8 + b, 26, 7.5 + b, HAIR[4]); p.line(18, 11 + b, 17, 16 + b, HAIR[1]);   // ผมหน้าม้า
    p.poly([[26, 11 + b], [32, 7 + b], [28, 13 + b]], SKIN_E[3]); p.line(27, 11 + b, 31, 8 + b, SKIN_E[4]);                   // หูแหลม
    p.line(21.5, 11 + b, 24, 11.5 + b, HAIR[1]); p.line(25, 11.5 + b, 27, 11 + b, HAIR[1]); p.rect(22, 12 + b, 2, 1, K); p.rect(25, 12 + b, 2, 1, K); eye(p, 23, 12 + b, hex("#7aeaff")); eye(p, 26, 12 + b, hex("#7aeaff"));
    p.px(25, 14 + b, SKIN_E[1]); p.line(23, 16 + b, 25, 16 + b, hex("#7a5a8a"));
    p.rect(17, 6 + b, 11, 2, ICE[3]); p.line(17, 6 + b, 27, 6 + b, WHITE);                                                     // มงกุฎผลึก
    p.tri(17, 6 + b, 18, 1 + b, 20, 6 + b, ICE[3]); p.tri(20, 6 + b, 22, -0.5 + b, 24, 6 + b, WHITE); p.tri(24, 6 + b, 26, 2 + b, 27.5, 6 + b, ICE[4]); p.glow(22, 2 + b, 6, hex("#9af0ff"), 0.55);
    limb(p, 27, 22 + b, 31, 30 + b, 2.8, FROST); p.circle(32, 31 + b, 1.9, SKIN_E[3]);                                            // แขนถือดาบ
    p.rect(30, 30 + b, 5, 2, STEEL[4]); p.rect(31.5, 31 + b, 2, 3, ROYAL[3]);
    p.poly([[31, 29 + b], [34, 29 + b], [44, 4 + b], [42, 3 + b]], ICE[2]); p.poly([[33, 29 + b], [34, 29 + b], [44, 4 + b], [43, 4 + b]], ICE[4]); p.line(32.5, 28 + b, 42.5, 4 + b, WHITE);   // ดาบน้ำแข็ง
    p.glow(38, 17 + b, 8, hex("#8ae8ff"), 0.45);
  }],
  // ลูกน้องเอลฟ์น้ำแข็ง (A): นักธนูสวมฮู้ดฟ้า ผ้าพันคอปลิว ธนูผลึกเรืองแสง
  iceelf: [26, 32, 2, (p, f) => {
    const a = f ? 1 : 0, b = f ? 1 : 0;
    p.poly([[7, 10 + b], [14, 10 + b], [15, 26], [10, 25], [5 - a, 28]], ROYAL[1]); p.line(8, 12 + b, 7, 26, ROYAL[0]);          // ผ้าคลุม
    limb(p, 11, 21, 9 + a, 28, 2.2, ROYAL); p.rect(7 + a, 28, 4, 2, STEEL[1]);
    limb(p, 14, 21, 16 - a, 28, 2.4, ROYAL); p.rect(14 - a, 28, 5, 2, STEEL[2]); p.line(14 - a, 28, 18 - a, 28, STEEL[4]);
    p.ellipse(12.5, 16 + b, 4.4, 5.6, sh(ICE)); p.line(9, 14 + b, 16, 19 + b, LEATHER[1]); p.rect(9, 20 + b, 8, 1, STEEL[3]);   // ตัว เข็มขัด
    p.beam(7, 11 + b, 5, 20 + b, 2, LEATHER[1]); for (let k = 0; k < 3; k++) p.line(5 + k, 9 + b - k * 0.3, 6 + k, 11 + b, WHITE);   // ซองลูกศรขนนกขาว
    p.ellipse(14, 7.5 + b, 3.6, 4, sh(SKIN_E));                                                                                 // หน้า
    p.poly([[9, 8 + b], [11, 2 + b], [16, 1.5 + b], [18.5, 5 + b], [15, 4.5 + b], [12, 10 + b]], ROYAL[2]); p.line(11, 2.5 + b, 16, 2 + b, ROYAL[4]);   // ฮู้ด
    p.poly([[16, 7 + b], [20.5, 4 + b], [17.5, 9 + b]], SKIN_E[3]);                                                             // หูแหลม
    p.px(15, 7 + b, K); p.px(17, 7 + b, K); eye(p, 15, 7 + b, hex("#7aeaff")); eye(p, 17, 7 + b, hex("#7aeaff"));
    p.poly([[10, 11 + b], [16, 11 + b], [11, 13 + b], [6 - a, 14 + b]], ICE[3]);                                                // ผ้าพันคอปลิว
    limb(p, 15, 13 + b, 20, 14 + b, 2, ICE); p.circle(20.5, 14 + b, 1.3, SKIN_E[3]);                                            // แขนจับธนู
    p.arc(19, 14 + b, 8, 1.2, -1.25, 1.25, ICE[4]); p.arc(19, 14 + b, 8, 0.6, -1.2, 1.2, WHITE); p.glow(25, 14 + b, 5, hex("#8ae8ff"), 0.5);   // ธนูผลึก
    p.line(22, 6.5 + b, 22, 21.5 + b, hex("#d8f4ff")); p.line(14 - a, 14 + b, 25, 14 + b, CREAM[3]); p.tri(25, 13 + b, 25, 15 + b, 27, 14 + b, ICE[4]);   // สาย ลูกศร
  }],
  // บอส อัศวินสีเลือด (S): เกราะดำแดงมีรอยร้าวเรืองแดง หมวกเขาช่องตาแดง ผ้าคลุมเลือดขาดวิ่น ดาบใหญ่ใบแดงมีเลือดหยด
  bloodknight: [54, 60, 2, (p, f) => {
    const b = f ? 1 : 0, w = f ? 1 : 0;
    p.poly([[12, 16 + b], [32, 15 + b], [36, 50], [30, 47], [26, 53], [20, 48], [14, 55], [9, 49], [3 - w, 54], [6, 32]], BLOOD[1]);   // ผ้าคลุมใหญ่
    p.poly([[12, 16 + b], [17, 16 + b], [9, 49], [3 - w, 54], [6, 32]], BLOOD[2]); p.line(14, 19 + b, 10, 48, BLOOD[3]); p.line(22, 18 + b, 20, 47, BLOOD[0]); p.line(29, 18 + b, 30, 46, BLOOD[0]);
    limb(p, 18, 38, 15, 52, 5, BPLATE); p.poly([[10, 51], [19, 51], [19, 55], [9, 55]], BPLATE[1]); p.line(10, 51, 18, 51, BPLATE[3]);   // ขา
    limb(p, 27, 38, 30, 52, 5.4, BPLATE); p.poly([[26, 51], [36, 51], [37, 55], [26, 55]], BPLATE[2]); p.line(26, 51, 35, 51, BPLATE[4]);
    p.ellipse(16.5, 44, 3, 2.6, sh(BPLATE)); p.ellipse(28.5, 44, 3, 2.6, sh(BPLATE));                                            // สนับเข่า
    p.poly([[14, 35 + b], [32, 35 + b], [34, 45], [12, 45]], BPLATE[1]); p.poly([[20, 35 + b], [26, 35 + b], [25, 47], [21, 47]], BLOOD[2]); p.line(23, 36 + b, 23, 46, BLOOD[4]);   // กระโปรงเกราะ ผ้าแดงหน้า
    p.ellipse(23, 26 + b, 10, 10, sh(BPLATE));                                                                                  // อกเกราะ
    p.poly([[15, 19 + b], [31, 19 + b], [29, 26 + b], [17, 26 + b]], BPLATE[3]); p.line(15, 19 + b, 31, 19 + b, BPLATE[4]);
    p.line(23, 20 + b, 23, 34 + b, BPLATE[0]); for (let y = 28; y < 35; y += 3) p.line(15, y + b, 31, y + b, BPLATE[0]);
    p.line(19, 22 + b, 21, 27 + b, hex("#ff3a2a")); p.line(21, 27 + b, 20, 31 + b, hex("#ff3a2a")); p.light(20, 27 + b, hex("#ff3a2a"), 0.7);   // รอยร้าวเรืองแดง
    p.line(27, 21 + b, 26, 25 + b, hex("#ff3a2a")); p.light(26, 23 + b, hex("#ff3a2a"), 0.6);
    p.rect(14, 33 + b, 18, 3, BLOOD[0]); p.rect(21, 33 + b, 4, 3, GOLDD[2]); p.px(22, 34 + b, BLOOD[4]);
    limb(p, 14, 21 + b, 10, 31 + b, 4.4, BPLATE); p.ellipse(10, 33 + b, 3, 2.8, sh(BPLATE));                                    // แขนไกล
    p.ellipse(13, 19 + b, 7, 5.4, sh(BPLATE)); p.tri(8, 16 + b, 6, 8 + b, 12, 15 + b, BPLATE[3]); p.tri(12, 15 + b, 14, 9 + b, 16, 15 + b, BPLATE[2]); p.line(7, 22 + b, 19, 22 + b, BLOOD[3]);   // บ่าหนาม
    p.ellipse(33, 19 + b, 6.6, 5.2, sh(BPLATE)); p.tri(37, 16 + b, 40, 9 + b, 34, 15 + b, BPLATE[2]); p.line(27, 22 + b, 39, 22 + b, BLOOD[3]);
    p.ellipse(24, 10 + b, 6, 6.4, sh(BPLATE));                                                                                   // หมวกเกราะ
    p.poly([[19, 6 + b], [14, -0.5 + b], [12, 0 + b], [17, 9 + b]], BPLATE[3]); p.poly([[29, 6 + b], [34, -0.5 + b], [36, 0 + b], [31, 9 + b]], BPLATE[2]);   // เขาหมวก
    p.line(18, 5 + b, 13, 0 + b, BPLATE[4]);
    p.rect(20, 9 + b, 10, 2, K); p.rect(24, 9 + b, 2, 6, K);                                                                     // ช่องตารูปตัว T
    for (let x = 21; x < 30; x += 2) p.px(x, 9.5 + b, hex("#ff4a2a")); p.light(25, 10 + b, hex("#ff3a1a"), 1); p.glow(25, 10 + b, 6, hex("#ff2a1a"), 0.55);
    p.line(19, 14 + b, 29, 14 + b, BPLATE[0]); p.line(24, 3 + b, 24, 7 + b, BPLATE[4]);
    limb(p, 32, 22 + b, 35, 30 + b, 4.6, BPLATE); p.ellipse(36, 32 + b, 3, 2.8, sh(BPLATE));                                    // แขนจับดาบ
    p.rect(34, 30 + b, 4, 6, LEATHER[0]); p.rect(31, 29 + b, 10, 2, GOLDD[2]); p.line(31, 29 + b, 40, 29 + b, GOLDD[4]); p.circle(36, 37 + b, 1.6, BLOOD[3]);   // ด้าม กระบัง
    p.poly([[33, 29 + b], [39, 29 + b], [52, 2 + b], [49, 0 + b]], BLOOD[2]); p.poly([[36, 29 + b], [39, 29 + b], [52, 2 + b], [50.5, 1 + b]], BLOOD[4]);   // ใบดาบแดง
    p.line(35, 28 + b, 50, 1 + b, BLOOD[0]); p.line(38.5, 28 + b, 51.5, 2 + b, hex("#ff9a7a")); p.glow(45, 14 + b, 9, hex("#ff2a1a"), 0.5);
    p.px(41, 22 + b + w, BLOOD[3]); p.px(41, 24 + b + w * 2, BLOOD[2]); p.px(46, 13 + b + w, BLOOD[3]);                           // เลือดหยด
    p.glow(23, 56, 14, hex("#a8141a"), 0.35);
  }],
});
/* ---------- ชุดหอคอยชั้น 101–200: ภัยจากเกตชั้นลึก (ออกแบบใหม่ทั้งหมด) + ทหารสายไฟ ---------- */
const HELL = ramp(["#120606", "#2a0c0c", "#461414", "#6a1e18", "#94302a"]), FLAME = ramp(["#7a1a08", "#c83a10", "#f07a1c", "#ffc040", "#fff2a0"]);
const VOID = ramp(["#0c0a1a", "#1c1636", "#2e2456", "#463a7e", "#6a5aa8"]), DSKIN = ramp(["#1e1424", "#3a2440", "#5a3a5e", "#7e5880", "#a884a8"]);
const VEN = ramp(["#120e18", "#2a2436", "#403a52", "#5c5474", "#857ca0"]), QV = ramp(["#100616", "#26102e", "#3e1a48", "#5a2a66", "#82448c"]), TOX = hex("#9aff3a");
const NSC = ramp(["#06201e", "#0e3a36", "#1a5a52", "#2e8276", "#5ab4a0"]), BSC = ramp(["#0a0e12", "#182028", "#26323c", "#384a56", "#58707e"]);
const GHO = ramp(["#0a0814", "#1a1430", "#2c2250", "#443474", "#6a5aa0"]), AR = ramp(["#0a0c24", "#141c48", "#20306e", "#334a98", "#5070c0"]), SKINP = ramp(["#3a3448", "#6a627e", "#9a92ae", "#c8c2d8", "#ece8f6"]);
const OBS = ramp(["#0a0c14", "#181e2c", "#2a3346", "#40506a", "#6a7c9a"]), ROCK = ramp(["#140e0c", "#2a1e18", "#43302a", "#5e463c", "#7e6254"]), OBSI = ramp(["#08060a", "#1a1420", "#2e2638", "#4a4058", "#6e6280"]);
const EMB = ramp(["#2a0a06", "#5a1608", "#922a0c", "#c8481a", "#f0802e"]);
// แมงมุม (ตัวธรรมดากับราชินีใช้โครงเดียวกัน ขยายตามสเกล s)
function arach(p, f, s, q) {
  const a = f ? 1 : 0, oy = q ? 6 : 0, X = x => x * s, Y = y => y * s + oy, W = w => w * s, R = q ? QV : VEN;
  const L = [[17, 14, 12, 4, 6], [19, 14, 17, 3, 14], [21, 14, 25, 4, 27], [23, 14, 30, 5, 34]];
  const legs = far => L.forEach(([bx, by, kx, ky, fx], k) => {
    const sw = (k + a + far) % 2 ? 1 : -1, d = far ? 1.6 : 0, kx2 = kx + d + sw * 0.7, ky2 = ky + far + (sw > 0 ? -0.5 : 0.5), fx2 = fx + d + sw;
    const c = far ? R[0] : R[1];
    p.beam(X(bx + d), Y(by - 1), X(kx2), Y(ky2), W(1.5), c); p.beam(X(kx2), Y(ky2), X(fx2), Y(20.5), W(1.15), c);
    if (!far) { p.line(X(bx - 0.3), Y(by - 1.5), X(kx2), Y(ky2 - 0.5), R[3]); p.line(X(kx2), Y(ky2 - 0.3), X(fx2 - 0.4), Y(20), R[2]); p.px(X(kx2), Y(ky2 - 0.4), R[4]); }
  });
  legs(1);
  if (q) for (let k = 0; k < 5; k++) { const ex = X(2.5 + k * 1.6), ey = Y(17.5 + (k % 2) * 0.8); p.circle(ex, ey, W(1), CREAM[2 + (k % 2)]); p.px(ex - 0.5, ey - 0.5, CREAM[4]); }   // ถุงไข่
  p.ellipse(X(10), Y(11), W(8.6), W(7), sh(R));                                                                              // ท้องใหญ่
  p.poly([[X(7), Y(6.5)], [X(10), Y(9)], [X(13), Y(6.5)], [X(11.4), Y(11)], [X(13), Y(15.5)], [X(10), Y(13)], [X(7), Y(15.5)], [X(8.6), Y(11)]], q ? hex("#c04aff") : TOX);   // ลายนาฬิกาทราย
  p.line(X(8.6), Y(8.5), X(11.4), Y(8.5), q ? hex("#f0b0ff") : hex("#e2ffb0")); p.light(X(10), Y(11), q ? hex("#c04aff") : TOX, 0.6);
  p.tri(X(1.2), Y(12), X(2.6), Y(10), X(2.6), Y(14), R[1]);                                                                 // ปลายชักใย
  if (q) for (let k = 0; k < 5; k++) { const x = 4 + k * 3.1, t = 11 - 7 * Math.sqrt(Math.max(0, 1 - ((x - 10) / 8.6) ** 2)); p.tri(X(x - 1), Y(t + 0.8), X(x + 0.2), Y(t - 2.6 - (k === 2 ? 1.2 : 0)), X(x + 1.2), Y(t + 0.8), BONE[2]); p.px(X(x + 0.2), Y(t - 2.2 - (k === 2 ? 1.2 : 0)), BONE[4]); }   // หนามมงกุฎบนหลัง
  p.ellipse(X(19.5), Y(13), W(4.6), W(3.6), sh(R)); p.ellipse(X(24.5), Y(13.5), W(3.4), W(3), sh(R));                       // อก หัว
  legs(0);
  const ec = q ? hex("#ff3aa0") : hex("#ff3a2a");
  eye(p, X(25.2), Y(12.4), ec); eye(p, X(27), Y(12.8), ec); p.px(X(24), Y(11.6), ec); p.px(X(26.2), Y(11.4), ec);         // ตาเป็นกลุ่ม
  p.poly([[X(25.5), Y(15)], [X(28.4), Y(15.2)], [X(27.4), Y(18.6)]], R[3]); p.px(X(27.4), Y(18.2), TOX); p.px(X(27.4), Y(19.2 + a * 0.6), TOX);   // เขี้ยวพิษ หยดพิษ
  if (q) { for (const [x, h] of [[23, 2.2], [24.4, 3], [25.8, 2.2]]) p.tri(X(x - 0.5), Y(11.2), X(x), Y(11.2 - h), X(x + 0.5), Y(11.2), GOLDD[3]); p.light(X(24.4), Y(9), GOLDD[4], 0.5); p.glow(X(10), Y(11), 12, hex("#a03aff"), 0.3); }   // มงกุฎ
}
Object.assign(BEASTS, {
  // หมาป่านรก: ขนดำแดง แผงคอเป็นเปลวไฟ กระดูกซี่โครงเรืองแดง หางไฟ
  hound: [32, 22, 2, (p, f) => {
    const a = f ? 1 : 0, G = hex("#ff8a2a");
    p.beam(8, 11, 3, 7 + a * 2, 3, HELL[1]); p.tri(0.5, 5 + a * 2, 4.5, 8 + a * 2, 3, 2.5 + a, FLAME[2]); p.px(2, 4.5 + a * 2, FLAME[4]); p.light(2, 5 + a * 2, G, 0.6);   // หางไฟ
    limb(p, 9, 14, 7 + a, 19, 2.6, HELL); p.rect(6 + a, 19, 3, 1, HELL[0]); limb(p, 22, 14, 23 - a, 19, 2.4, HELL); p.rect(22 - a, 19, 3, 1, HELL[0]);
    p.ellipse(14, 12, 8.5, 4.6, sh(HELL)); p.ellipse(21, 11.5, 5, 5, sh(HELL));
    for (let x = 11; x < 18; x += 2) { p.line(x, 11, x + 1, 14.5, FLAME[1]); p.light(x + 0.5, 13, G, 0.25); }                 // ซี่โครงเรือง
    for (let k = 0; k < 6; k++) { const x = 8 + k * 2.4, hh = 2.6 + (k * 7 % 3) + ((k + a) % 2); p.tri(x, 8.4, x + 1.2, 8.4 - hh, x + 2.6, 8.4, FLAME[1]); p.tri(x + 0.7, 8.4, x + 1.3, 9.4 - hh, x + 2, 8.4, FLAME[3]); }   // แผงคอไฟ
    p.light(15, 5, G, 0.5);
    limb(p, 12, 15, 10 - a, 20, 2.8, HELL); p.rect(9 - a, 20, 4, 1, HELL[0]); p.px(12 - a, 20, BONE[3]);
    limb(p, 19, 15, 20 + a, 20, 2.8, HELL); p.rect(19 + a, 20, 4, 1, HELL[0]); p.px(22 + a, 20, BONE[3]);
    p.ellipse(25, 9, 4.2, 3.6, sh(HELL)); p.poly([[26, 8], [31, 9], [31, 11.5], [26, 12]], HELL[2]); p.line(27, 8.4, 30.5, 9.2, HELL[4]); p.px(31, 9.4, K);
    p.tri(22, 7, 21.5, 1.5, 24.5, 6, BONE[2]); p.tri(24, 6.5, 25.5, 2, 26, 6.5, BONE[3]);                                   // เขาเล็ก
    eye(p, 27, 8, hex("#ffb020"));
    p.line(27, 11.6, 31, 11, K); p.px(28, 12, WHITE); p.px(30, 12, WHITE); p.px(29, 13 + a, FLAME[3]); p.light(29, 13 + a, G, 0.5);
  }],
  // ปีศาจทหารหอก: ผิวม่วงคล้ำ เกราะดำม่วงมีอักขระเรือง หมวกมีเขา ถือหอกยาวตั้งท่าแทง
  lancer: [30, 38, 2, (p, f) => {
    const a = f ? 1 : 0, b = f ? 1 : 0, M = hex("#ff4ad0");
    p.beam(9, 25, 4, 31 + a, 1.6, DSKIN[1]); p.tri(2, 31 + a, 5.4, 29.6 + a, 4, 34 + a, DSKIN[2]);                       // หางปลายแหลม
    limb(p, 12, 25, 10 + a, 34, 3, DSKIN); p.rect(8 + a, 34, 4, 2, VOID[0]);
    limb(p, 11, 15 + b, 13, 20 + b, 2.4, DSKIN);
    p.ellipse(14, 19 + b, 5.6, 6.6, sh(VOID)); p.line(9, 18 + b, 19, 18 + b, VOID[0]); p.line(9, 21 + b, 19, 21 + b, VOID[0]);
    p.px(14, 16 + b, M); p.px(14, 17 + b, M); p.light(14, 16.5 + b, M, 0.6);
    p.rect(9, 24 + b, 11, 2, LEATHER[0]); p.poly([[9, 26 + b], [19, 26 + b], [18, 30], [10, 30]], VOID[1]); p.line(14, 26 + b, 14, 30, VOID[3]);
    limb(p, 16, 26, 18 - a, 34, 3.2, DSKIN); p.rect(16 - a, 34, 5, 2, VOID[0]); p.line(16 - a, 34, 20 - a, 34, VOID[3]);
    p.ellipse(10, 13 + b, 4, 3, sh(VOID)); p.tri(7, 12 + b, 7.5, 7 + b, 10, 11 + b, BONE[3]);
    p.ellipse(17, 8 + b, 4, 4.2, sh(DSKIN));
    p.poly([[13, 6 + b], [21, 5 + b], [21, 8 + b], [13, 9 + b]], VOID[2]); p.line(13, 5.5 + b, 21, 4.5 + b, VOID[4]);
    p.poly([[14, 5 + b], [10, 0.5 + b], [9, 1.5 + b], [13, 7 + b]], BONE[2]); p.poly([[19, 4.5 + b], [22, 0.5 + b], [23.5, 1 + b], [21, 5.5 + b]], BONE[3]);
    p.rect(17, 8 + b, 4, 1, K); eye(p, 18, 8 + b, M); eye(p, 20, 8 + b, M);
    p.rect(17, 10 + b, 4, 2, DSKIN[2]); p.px(18, 12 + b, WHITE); p.px(20, 12 + b, WHITE);
    p.beam(0.5, 19.5 + b, 24, 15 + b, 1.4, LEATHER[1]); p.line(0.5, 19 + b, 24, 14.5 + b, LEATHER[3]);                     // ด้ามหอก
    p.poly([[23.5, 13 + b], [29.6, 14.4 + b], [24, 17 + b]], STEEL[3]); p.line(24.5, 14.4 + b, 29.2, 14.5 + b, STEEL[4]); p.tri(22.5, 12.5 + b, 24.5, 10.5 + b, 25, 14.5 + b, STEEL[2]);
    p.tri(22, 15.5 + b, 20.6, 20 + a + b, 23, 18.5 + b, BLOOD[3]);                                                          // พู่แดง
    p.circle(12, 17.4 + b, 1.3, DSKIN[3]);
    limb(p, 17, 14 + b, 20.5, 16.4 + b, 2.6, DSKIN); p.circle(21, 16 + b, 1.4, DSKIN[3]);
  }],
  // แมงมุมพิษยักษ์: กระดองม่วงดำ ลายนาฬิกาทรายเขียวพิษเรือง เขี้ยวหยดพิษ
  spider: [36, 22, 2, (p, f) => arach(p, f, 1, false)],
  // นาคานักรบ: ท่อนล่างเป็นงูขดเกล็ดเขียวคราม อกเกราะทอง ถือโล่กับตรีศูล
  naga: [32, 36, 2, (p, f) => {
    const a = f ? 1 : 0, b = f ? 1 : 0, AQ = hex("#5affd0");
    p.beam(4, 30, 1.5, 24 - a, 2, NSC[2]); p.px(1.5, 23.5 - a, NSC[3]);                                                    // ปลายหาง
    p.ellipse(12, 30, 11, 4.4, sh(NSC)); p.ellipse(12, 29.4, 7, 2, NSC[1]);                                                 // ขดตัว
    for (let x = 3; x < 22; x += 2) { const y = 30 + 4.4 * Math.sqrt(Math.max(0, 1 - ((x - 12) / 11) ** 2)) - 1; p.px(x, y, CREAM[2]); p.px(x + 1, y, CREAM[3]); }   // เกล็ดท้อง
    p.beam(16, 30, 16, 20 + b, 5, NSC[1]); p.beam(15.4, 29.4, 15.4, 20 + b, 3, NSC[2]);
    for (let y = 21; y < 29; y += 2) p.line(17.6, y + b * 0.5, 18.6, y + b * 0.5, CREAM[2]);
    limb(p, 13, 14 + b, 9, 18 + b, 2.2, NSC);
    p.ellipse(16.5, 16 + b, 5, 5.6, sh(NSC)); p.poly([[13, 13 + b], [20, 13 + b], [19, 18 + b], [14, 18 + b]], GOLDD[2]); p.line(13, 13 + b, 20, 13 + b, GOLDD[4]); p.px(16.5, 15 + b, AQ);
    p.ellipse(8, 19 + b, 3.2, 4.6, sh(GOLDD)); p.ellipse(8, 19 + b, 1.6, 2.6, NSC[3]); p.px(8, 19 + b, AQ); p.light(8, 19 + b, AQ, 0.6);   // โล่
    p.poly([[13, 4 + b], [16, 2 + b], [19, 3 + b], [15.5, 10 + b], [12, 9 + b]], NSC[2]); p.tri(14, 3 + b, 12.5, -0 + b + 0.5, 16, 2.2 + b, NSC[4]);   // ครีบหัว
    p.ellipse(18, 8 + b, 3.8, 4, sh(NSC));
    p.poly([[19, 9 + b], [23, 9.5 + b], [22.4, 11 + b], [18.5, 11 + b]], NSC[3]);
    eye(p, 19.5, 7.5 + b, hex("#ffe04a")); eye(p, 21.5, 7.8 + b, hex("#ffe04a"));
    p.line(22.6, 10.6 + b, 24.6, 11 + b, hex("#ff3a5a")); p.px(25.2, 10.5 + b, hex("#ff3a5a")); p.px(25.2, 11.5 + b, hex("#ff3a5a"));   // ลิ้นแฉก
    p.beam(23, 33, 25.6, 5.5, 1.2, GOLDD[1]); p.line(22.6, 32, 25.2, 5.5, GOLDD[3]);                                       // ตรีศูล
    p.line(23.4, 5.5, 28, 5.5, STEEL[2]); p.beam(25.8, 5.5, 26.2, 0.6, 1.1, STEEL[3]); p.line(23.4, 5.5, 23.4, 1.8, STEEL[3]); p.line(28, 5.5, 28, 1.8, STEEL[3]);
    p.px(26, 0.6, STEEL[4]); p.px(23.4, 1.6, STEEL[4]); p.px(28, 1.6, STEEL[4]);
    limb(p, 19, 13 + b, 23, 16 + b, 2.3, NSC); p.circle(23.8, 16 + b, 1.3, NSC[3]);
  }],
  // ภูตเวทมืด: เสื้อคลุมฮู้ดลอยตัว ไม่มีขา ใบหน้ากะโหลกในเงามืด ร่ายลูกแก้วเวทสีม่วง
  wraith: [26, 34, 2, (p, f) => {
    const b = f ? 1 : 0, M = hex("#b07aff");
    p.glow(12, 30, 7, hex("#8a5aff"), 0.35);
    p.poly([[6, 16 + b], [18, 16 + b], [20, 26 + b], [17, 31 - b], [14, 27 + b], [11, 32], [9, 27 + b], [5, 30 + b], [6, 24]], GHO[1]);
    p.poly([[6, 16 + b], [10, 16 + b], [8, 27 + b], [5, 30 + b], [6, 24]], GHO[2]); p.line(13, 18 + b, 14, 27 + b, GHO[0]);
    p.ellipse(12, 16 + b, 6, 7, sh(GHO));
    limb(p, 9, 13 + b, 5, 18 + b, 2.2, GHO); p.line(4.5, 18 + b, 3, 19.5 + b, BONE[3]);
    p.poly([[7, 10 + b], [11, 3 + b], [16, 3 + b], [19, 8 + b], [18, 13 + b], [9, 14 + b]], GHO[2]); p.line(11, 3.5 + b, 16, 3.5 + b, GHO[4]); p.tri(9, 6 + b, 8, 1.5 + b, 12, 3.5 + b, GHO[3]);
    p.ellipse(15, 9 + b, 2.8, 3, K); p.ellipse(15.5, 9.2 + b, 2, 2.3, BONE[2]); p.rect(14.4, 8.4 + b, 1, 1, K); p.rect(16.4, 8.4 + b, 1, 1, K);
    eye(p, 14.8, 8.6 + b, hex("#e0b0ff")); eye(p, 16.8, 8.6 + b, hex("#e0b0ff")); p.line(14.5, 11 + b, 16.6, 11 + b, K);
    limb(p, 15, 13 + b, 20, 15 + b, 2.6, GHO); p.line(20, 15 + b, 21.6, 13.8 + b, BONE[3]); p.line(20, 15.6 + b, 21.6, 16.2 + b, BONE[3]);
    p.circle(23, 14 + b, 2.2, hex("#5a1ac0")); p.circle(23, 14 + b, 1.3, M); p.px(22.5, 13.5 + b, WHITE); p.glow(23, 14 + b, 6, M, 0.7);
    for (const [x, y] of [[3, 6], [21, 5], [2, 24]]) { p.px(x, y + b, M); p.light(x, y + b, M, 0.4); }
  }],
  // บอส มหาจอมเวทอเวจี: จอมเวทร่างสูงลอยตัว ฮู้ดคอตั้ง หน้าในเงามืด ตาม่วง วงอักขระลอย ไม้เท้าเสี้ยวจันทร์ ลูกแก้วโคจรรอบตัว
  archmage: [52, 64, 2, (p, f) => {
    const b = f ? 1 : 0, o = f ? 1 : 0, M = hex("#b07aff"), MW = hex("#e8d8ff");
    p.glow(24, 60, 12, hex("#7a4aff"), 0.4); p.px(18, 61 - b, M); p.px(31, 60 + b, M); p.px(25, 62, MW);
    for (let k = 0; k < 3; k++) { const an = k * 2.09 + o * 0.6 + 3.4; if (Math.sin(an) < 0) { const x = 25 + Math.cos(an) * 19, y = 36 + Math.sin(an) * 5; p.circle(x, y, 1.6, hex("#5a24c0")); p.glow(x, y, 4, M, 0.4); } }   // ลูกแก้วด้านหลัง
    p.poly([[16, 20 + b], [32, 20 + b], [38, 54 + b], [33, 51 + b], [29, 56 + b], [24, 52 + b], [19, 57 + b], [14, 52 + b], [9, 55 + b]], AR[1]);
    p.poly([[16, 20 + b], [21, 20 + b], [15, 53 + b], [9, 55 + b]], AR[2]); p.line(17, 24 + b, 12, 53 + b, AR[3]);
    p.line(23, 27 + b, 22, 52 + b, AR[0]); p.line(30, 27 + b, 33, 51 + b, AR[0]);
    p.beam(26, 22 + b, 26.5, 54 + b, 3, GOLDD[1]); p.line(25.4, 22 + b, 25.9, 54 + b, GOLDD[3]);
    for (let y = 28; y < 52; y += 5) { p.px(26.2, y + b, M); p.light(26.2, y + b, M, 0.5); }
    p.rect(17, 31 + b, 16, 2, GOLDD[1]); p.line(17, 31 + b, 32, 31 + b, GOLDD[3]);
    limb(p, 18, 23 + b, 10, 16 + b, 4, AR); p.circle(9, 15 + b, 1.8, SKINP[3]); p.line(8, 13.6 + b, 7.4, 12 + b, SKINP[3]);
    p.ring(8, 8 + b, 5, 1, M); p.ring(8, 8 + b, 2.6, 1, MW); p.glow(8, 8 + b, 10, hex("#9a5aff"), 0.6);   // วงอักขระเหนือมือ
    for (let k = 0; k < 6; k++) { const an = k * 1.047 + o * 0.5; p.px(8 + Math.cos(an) * 5, 8 + b + Math.sin(an) * 5, WHITE); }
    p.poly([[13, 22 + b], [18, 12 + b], [22, 18 + b], [30, 18 + b], [34, 12 + b], [38, 22 + b], [34, 25 + b], [17, 25 + b]], AR[2]);
    p.line(18, 12 + b, 22, 18 + b, GOLDD[3]); p.line(34, 12 + b, 30, 18 + b, GOLDD[3]); p.poly([[20, 17 + b], [32, 17 + b], [30, 22 + b], [22, 22 + b]], AR[0]);
    p.poly([[20, 15 + b], [23, 4 + b], [29, 3 + b], [33, 9 + b], [32, 17 + b], [21, 18 + b]], AR[2]); p.line(23, 4.5 + b, 29, 3.5 + b, AR[4]); p.line(21, 15 + b, 23.5, 5 + b, AR[3]);
    p.ellipse(28.4, 11.5 + b, 3.2, 4.2, K); eye(p, 27.6, 10.6 + b, hex("#d8a0ff")); eye(p, 30.2, 10.6 + b, hex("#d8a0ff")); p.px(29, 14 + b, hex("#8a5aff"));
    for (let k = 0; k < 5; k++) { const x = 21.5 + k * 2.6, y = 1.2 + Math.abs(k - 2) * 0.5; p.px(x, y + b * 0.5, GOLDD[4]); p.light(x, y + b * 0.5, GOLDD[4], 0.5); }   // มงกุฎอักขระลอย
    limb(p, 33, 23 + b, 39, 30 + b, 3.8, AR); p.circle(40, 30 + b, 1.8, SKINP[3]);
    p.beam(39, 60, 42, 7 + b, 1.8, hex("#2a1e30")); p.line(38.6, 59, 41.6, 7 + b, hex("#5a4466"));
    p.arc(42.4, 5.6 + b, 4.4, 1.4, -2.9, 0.7, GOLDD[3]); p.circle(42.5, 5.5 + b, 2.6, hex("#3a1a8a")); p.circle(42.5, 5.5 + b, 1.6, hex("#a070ff")); p.px(42, 4.6 + b, WHITE); p.glow(42.5, 5.5 + b, 9, hex("#a070ff"), 0.75);
    for (let k = 0; k < 3; k++) { const an = k * 2.09 + o * 0.6 + 3.4; if (Math.sin(an) >= 0) { const x = 25 + Math.cos(an) * 19, y = 36 + Math.sin(an) * 5; p.circle(x, y, 1.7, hex("#7a3aff")); p.px(x - 0.5, y - 0.5, MW); p.glow(x, y, 5, M, 0.55); } }   // ลูกแก้วด้านหน้า
  }],
  // บอส อัศวินทมิฬอสนี: เกราะดำเพรียว รอยร้าวสายฟ้าฟ้าเรือง พู่หมวกยาวปลิว ย่อตัวพร้อมพุ่ง ดาบยาวเรียวมีสายฟ้าพัน
  stormknight: [56, 60, 2, (p, f) => {
    const b = f ? 1 : 0, w = f ? 1 : 0, Z = hex("#7ad8ff"), ZW = hex("#e8faff");
    p.poly([[16, 18 + b], [26, 17 + b], [22, 40], [16, 46], [12, 42], [6, 48 - w], [3, 40], [8, 28]], OBS[1]); p.poly([[16, 18 + b], [19, 18 + b], [8, 40], [6, 48 - w], [3, 40], [8, 28]], OBS[2]); p.line(17, 20 + b, 7, 44, hex("#1c4a7a"));
    limb(p, 22, 37, 15, 49, 4.4, OBS); limb(p, 15, 49, 13, 55, 3.6, OBS); p.poly([[8, 54], [16, 54], [16, 57], [7, 57]], OBS[2]); p.line(8, 54, 15, 54, OBS[3]);
    limb(p, 28, 37, 34, 46, 4.8, OBS); limb(p, 34, 46, 33, 55, 4, OBS); p.poly([[30, 54], [39, 54], [40, 57], [30, 57]], OBS[3]); p.line(30, 54, 39, 54, OBS[4]);
    p.ellipse(34, 46, 2.8, 2.4, sh(OBS)); p.line(33, 48, 34, 53, Z); p.light(33.5, 50, Z, 0.5);
    p.poly([[19, 33 + b], [31, 33 + b], [33, 40], [18, 40]], OBS[1]); p.line(25, 34 + b, 25, 40, Z); p.light(25, 37, Z, 0.4);
    p.ellipse(26, 25 + b, 7.6, 9, sh(OBS)); p.poly([[20, 20 + b], [31, 19 + b], [30, 25 + b], [21, 26 + b]], OBS[3]); p.line(20, 20 + b, 31, 19 + b, OBS[4]);
    p.polyline([[22, 22 + b], [24, 25 + b], [23, 28 + b], [26, 31 + b]], Z); p.polyline([[29, 22 + b], [28, 26 + b], [30, 29 + b]], Z); p.light(24, 26 + b, Z, 0.7); p.light(28.5, 25 + b, Z, 0.5);   // รอยร้าวสายฟ้า
    p.rect(19, 32 + b, 13, 2, OBS[0]); p.px(25, 33 + b, ZW); p.glow(25, 33 + b, 4, Z, 0.5);
    limb(p, 21, 20 + b, 17, 28 + b, 3.6, OBS); p.ellipse(16.5, 29 + b, 2.4, 2.2, sh(OBS));
    p.poly([[16, 17 + b], [24, 15 + b], [26, 20 + b], [17, 22 + b]], OBS[3]); p.tri(16, 17 + b, 12, 12 + b, 19, 16 + b, OBS[2]); p.line(16, 17 + b, 24, 15 + b, Z);
    p.poly([[29, 16 + b], [36, 17 + b], [35, 22 + b], [28, 21 + b]], OBS[2]); p.tri(34, 16 + b, 38, 11 + b, 36, 18 + b, OBS[3]);
    p.poly([[26, 5 + b], [20, 3 + b], [11, 6 + w], [5, 4 + w * 2], [14, 8.5 + b], [24, 8 + b]], hex("#1a3a66")); p.line(25, 5.4 + b, 9, 5.4 + w, hex("#3a7ac0")); p.px(5, 4 + w * 2, Z);   // พู่หมวก
    p.ellipse(28.5, 10 + b, 5, 5.6, sh(OBS)); p.poly([[25, 6 + b], [31, 4 + b], [33.5, 6 + b], [27, 8 + b]], OBS[4]);
    p.rect(27, 10 + b, 7, 1, K); eye(p, 30, 10 + b, Z); eye(p, 32.6, 10 + b, Z); p.glow(31, 10 + b, 5, Z, 0.5); p.line(27, 13 + b, 33, 12.5 + b, OBS[0]);
    limb(p, 31, 19 + b, 38, 27 + b, 3.8, OBS); p.ellipse(38.5, 28 + b, 2.6, 2.4, sh(OBS));
    p.beam(36, 30.5 + b, 40, 27 + b, 1.4, LEATHER[0]); p.beam(38.4, 25 + b, 41.6, 29.6 + b, 1.2, OBS[4]);
    p.beam(41, 27 + b, 54.5, 6.5 + b, 1.8, STEEL[3]); p.line(41.5, 26.4 + b, 54.5, 6.5 + b, ZW); p.glow(48, 17 + b, 8, Z, 0.55);   // ดาบยาว
    p.polyline((f ? [[44, 24], [46, 19], [45, 17], [49, 13], [48, 10]] : [[43, 21], [46, 22], [47, 17], [51, 15], [50, 11]]).map(([x, y]) => [x, y + b]), Z);
    p.px(36 + w * 4, 57, Z); p.px(22 - w * 3, 58, Z); p.glow(26, 57, 12, hex("#2a6aaa"), 0.3);
  }],
  // บอส ราชินีแมงมุมพิษ: แมงมุมยักษ์กระดองม่วง หนามมงกุฎบนหลัง ถุงไข่ใต้ท้อง มงกุฎทองบนหัว
  spiderq: [64, 44, 2, (p, f) => arach(p, f, 1.75, true)],
  // บอส ยักษ์ลาวาโบราณ: หินภูเขาไฟหลังค่อม แกนลาวากลางอก รอยแยกลาวา หนามออบซิเดียนบนบ่า กำปั้นยักษ์
  magmatitan: [62, 64, 2, (p, f) => {
    const b = f ? 1 : 0, G = hex("#ff7a1a");
    const crack = pts => { p.polyline(pts, FLAME[2]); for (const [x, y] of pts) p.light(x, y, G, 0.35); };
    p.glow(30, 62, 16, G, 0.3);
    limb(p, 20, 46, 17, 58, 7, ROCK); p.poly([[10, 57], [22, 57], [23, 61], [9, 61]], ROCK[1]); p.line(10, 57, 21, 57, ROCK[3]); crack([[18, 50], [17, 55]]);
    limb(p, 34, 46, 37, 58, 7.4, ROCK); p.poly([[31, 57], [44, 57], [45, 61], [31, 61]], ROCK[2]); p.line(31, 57, 43, 57, ROCK[4]); crack([[36, 49], [38, 54]]);
    limb(p, 17, 24 + b, 9, 40 + b, 7, ROCK); p.ellipse(8, 46 + b, 6.4, 6, sh(ROCK)); crack([[5, 44 + b], [8, 47 + b], [11, 45 + b]]);
    p.ellipse(28, 32 + b, 15, 14, sh(ROCK));
    crack([[30, 28 + b], [28, 23 + b], [29, 20 + b]]); crack([[26, 33 + b], [20, 35 + b], [17, 40 + b]]); crack([[33, 35 + b], [36, 40 + b], [35, 44 + b]]); crack([[34, 29 + b], [39, 26 + b]]);
    p.circle(30, 32 + b, 4.6, FLAME[1]); p.circle(30, 32 + b, 3.2, FLAME[3]); p.circle(29.5, 31.5 + b, 1.6, FLAME[4]); p.glow(30, 32 + b, 12, G, 0.7);   // แกนลาวา
    p.ellipse(17, 22 + b, 7, 6, sh(ROCK)); p.ellipse(39, 21 + b, 7.4, 6.4, sh(ROCK));
    p.tri(12, 19 + b, 11, 10 + b, 16, 17 + b, OBSI[2]); p.tri(17, 17 + b, 19.5, 8 + b, 22, 17 + b, OBSI[3]); p.tri(37, 16 + b, 40.5, 6 + b, 43, 17 + b, OBSI[3]); p.tri(42, 18 + b, 46, 12 + b, 45, 20 + b, OBSI[2]);
    for (const [x, y] of [[11.2, 11], [19.5, 9], [40.5, 7], [45.6, 13]]) { p.px(x, y + b, FLAME[3]); p.light(x, y + b, G, 0.5); }
    p.ellipse(30, 16 + b, 5.6, 5, sh(ROCK)); p.line(25, 14 + b, 35, 13 + b, ROCK[0]);
    p.rect(27, 15 + b, 7, 2, K); eye(p, 29, 16 + b, FLAME[4]); eye(p, 32.5, 16 + b, FLAME[4]); p.line(28, 19 + b, 33, 19 + b, FLAME[2]); p.light(30.5, 19 + b, G, 0.5);
    limb(p, 40, 25 + b, 48, 38 + b, 7.4, ROCK); p.ellipse(50, 44 + b, 7, 6.6, sh(ROCK)); p.line(45, 40 + b, 55, 40 + b, ROCK[0]); crack([[46, 43 + b], [50, 46 + b], [54, 43 + b]]);
    p.px(50, 52 + b + (f ? 1 : 0), FLAME[3]); p.px(8, 53 + b, FLAME[2]);
  }],
  // บอส ราชานาคาเกล็ดดำ: งูยักษ์เกล็ดดำท้องทอง แผ่แม่เบี้ยมีลายตาทอง มงกุฎ ลูกแก้วน้ำในมือซ้าย ตรีศูลทองในมือขวา
  nagaking: [58, 64, 2, (p, f) => {
    const b = f ? 1 : 0, w = f ? 1 : 0, AQ = hex("#3ae0ff");
    p.beam(5, 54, 1.5, 46 - w, 3, BSC[2]); p.beam(1.5, 46 - w, 3.5, 42 - w, 2, BSC[3]);
    p.ellipse(24, 56, 20, 6, sh(BSC)); p.ellipse(24, 55, 14, 3, BSC[1]);
    for (let x = 6; x < 43; x++) { const y = 56 + 6 * Math.sqrt(Math.max(0, 1 - ((x - 24) / 20) ** 2)) - 1; p.px(x, y, GOLDD[(x >> 1) % 2 ? 2 : 3]); }   // ท้องทอง
    p.ellipse(21, 48, 14, 5, sh(BSC));
    p.beam(26, 50, 27, 28 + b, 9, BSC[1]); p.beam(25, 50, 26, 28 + b, 6, BSC[2]);
    for (let y = 30; y < 48; y += 2.5) p.line(29.6, y, 31.2, y, GOLDD[3]);
    p.ellipse(27, 25 + b, 8, 8, sh(BSC)); p.poly([[21, 20 + b], [33, 20 + b], [30, 27 + b], [24, 27 + b]], GOLDD[2]); p.line(21, 20 + b, 33, 20 + b, GOLDD[4]);
    p.circle(27, 23 + b, 1.6, AQ); p.glow(27, 23 + b, 4, AQ, 0.5);
    limb(p, 21, 22 + b, 13, 26 + b, 3.4, BSC); p.circle(12, 26 + b, 2, BSC[3]);
    p.circle(11, 20 + b, 3.4, hex("#0a5a8a")); p.circle(11, 20 + b, 2.2, AQ); p.px(10, 19 + b, WHITE); p.ring(11, 20 + b, 5 + w * 0.6, 1, hex("#8af0ff"), 0.6); p.glow(11, 20 + b, 9, AQ, 0.65);   // ลูกแก้วน้ำวน
    p.poly([[19, 16 + b], [18, 8 + b], [22, 2 + b], [30, 1 + b], [36, 4 + b], [38, 12 + b], [35, 19 + b]], BSC[2]);       // แม่เบี้ย
    p.poly([[22, 14 + b], [22, 7 + b], [26, 4 + b], [32, 4 + b], [35, 9 + b], [33, 15 + b]], BSC[1]);
    p.ellipse(23.4, 9 + b, 1.4, 1.8, GOLDD[3]); p.ellipse(34.4, 9.5 + b, 1.4, 1.8, GOLDD[3]); p.px(23.4, 9 + b, K); p.px(34.4, 9.5 + b, K);
    p.ellipse(30, 11 + b, 4.4, 4.6, sh(BSC)); p.poly([[31, 10 + b], [37, 11 + b], [36, 14 + b], [30, 14 + b]], BSC[3]);
    eye(p, 32, 10 + b, hex("#ffd23a")); eye(p, 34.6, 10.4 + b, hex("#ffd23a"));
    p.px(34, 14.6 + b, WHITE); p.px(36, 14.2 + b, WHITE); p.line(37, 13 + b, 40, 13.6 + b, hex("#ff3a5a")); p.px(40.6, 13 + b, hex("#ff3a5a")); p.px(40.6, 14.2 + b, hex("#ff3a5a"));
    p.rect(26, 5 + b, 8, 2, GOLDD[2]); p.tri(26, 5 + b, 27, 1.5 + b, 28, 5 + b, GOLDD[3]); p.tri(29, 5 + b, 30, 0.5 + b, 31, 5 + b, GOLDD[4]); p.tri(32, 5 + b, 33, 2 + b, 34, 5 + b, GOLDD[3]); p.px(30, 6 + b, AQ);
    p.beam(38, 58, 44, 7, 1.8, GOLDD[1]); p.line(37.6, 57, 43.6, 7, GOLDD[3]);                                              // ตรีศูลทอง
    p.beam(40.5, 8.4, 47.5, 9.6, 1.4, GOLDD[2]); p.beam(44, 8, 45, 0.8, 1.4, STEEL[3]); p.beam(41, 8.4, 40.6, 2.4, 1.2, STEEL[3]); p.beam(47.4, 9.6, 48.6, 3.2, 1.2, STEEL[3]);
    p.px(45, 0.6, WHITE); p.px(40.6, 2.2, STEEL[4]); p.px(48.6, 3, STEEL[4]); p.glow(44.5, 4, 6, AQ, 0.5);
    limb(p, 32, 21 + b, 39, 27 + b, 3.6, BSC); p.circle(40, 28 + b, 2, BSC[3]); p.rect(35.5, 23.5 + b, 3, 2, GOLDD[2]);
  }],
  // ทหารสายไฟ (อสูรเพลิง): อสูรผิวถ่านไฟ ผมเป็นเปลวไฟ เขาโค้ง เกราะเหล็กดำรอยต่อเรืองไฟ โล่กลมตราเปลวไฟ ดาบไฟ
  firesoldier: [30, 36, 2, (p, f) => {
    const a = f ? 1 : 0, b = f ? 1 : 0, G = hex("#ff8a2a");
    limb(p, 12, 24, 10 + a, 32, 3, EMB); p.rect(8 + a, 32, 5, 2, IRON[1]); p.line(8 + a, 32, 12 + a, 32, IRON[3]);
    limb(p, 10, 15 + b, 7, 20 + b, 2.6, EMB);
    p.ellipse(14, 19 + b, 5.6, 6.4, sh(IRON)); p.poly([[10, 15 + b], [18, 15 + b], [17, 20 + b], [11, 20 + b]], IRON[3]); p.line(10, 15 + b, 18, 15 + b, IRON[4]);
    p.line(14, 16 + b, 14, 24 + b, FLAME[2]); p.line(10, 21 + b, 18, 21 + b, FLAME[1]); p.light(14, 20 + b, G, 0.5);
    p.rect(9, 24 + b, 11, 2, LEATHER[0]); p.rect(13, 24 + b, 3, 2, GOLDD[3]); p.poly([[9, 26 + b], [19, 26 + b], [18, 29], [10, 29]], IRON[2]); p.line(14, 26 + b, 14, 29, IRON[0]);
    limb(p, 16, 25, 18 - a, 32, 3.2, EMB); p.rect(16 - a, 32, 6, 2, IRON[2]); p.line(16 - a, 32, 21 - a, 32, IRON[4]);
    p.ellipse(6, 21 + b, 4, 5, sh(IRON)); p.ellipse(6, 21 + b, 2.4, 3.2, IRON[1]); p.tri(4.8, 23.4 + b, 6, 17.6 + b, 7.2, 23.4 + b, FLAME[2]); p.px(6, 21.4 + b, FLAME[4]); p.light(6, 21 + b, G, 0.45);   // โล่ตราไฟ
    p.ellipse(10, 13.5 + b, 3.6, 2.8, sh(IRON)); p.tri(8, 12 + b, 7.5, 8.5 + b, 10.5, 12 + b, IRON[3]);
    p.poly([[12, 5 + b], [15, 3.5 + b], [17, 4.5 + b], [13, 9 + b], [8, 10.5 + b], [4.5, 7 + a], [9, 7 + b]], FLAME[1]); p.poly([[12, 5.5 + b], [15, 4 + b], [13, 8 + b], [8, 8.6 + b], [6.5, 7 + a]], FLAME[3]);   // ผมเปลวไฟ
    p.px(4.5, 7 + a, FLAME[4]); p.light(9, 7.5 + b, G, 0.55);
    p.ellipse(16, 8.5 + b, 3.8, 4, sh(EMB));
    p.poly([[13, 6 + b], [10, 2 + b], [10.6, 1 + b], [14, 4.5 + b]], BONE[3]); p.poly([[18, 5 + b], [20, 1 + b], [21, 1.6 + b], [19.6, 6 + b]], BONE[2]);
    p.rect(16, 8 + b, 4, 1, K); eye(p, 17, 8 + b, hex("#ffe24a")); eye(p, 19, 8 + b, hex("#ffe24a"));
    p.rect(16, 10.5 + b, 4, 1.5, EMB[1]); p.px(18, 11.5 + b, WHITE);
    limb(p, 18, 14 + b, 21, 18 + b, 2.6, EMB);
    p.beam(20.5, 20.5 + b, 22, 17.5 + b, 1.2, LEATHER[1]); p.beam(20, 16.6 + b, 24, 18.6 + b, 1.2, GOLDD[2]); p.circle(21.4, 18.6 + b, 1.4, EMB[3]);
    p.beam(22.6, 17 + b, 28, 3 + b, 2, IRON[3]); p.line(23.2, 16 + b, 28, 3 + b, FLAME[3]);                                 // ดาบไฟ
    p.tri(24, 12 + b, 26.6, 7.6 + b - a, 25.6, 12.8 + b, FLAME[2]); p.tri(26, 7 + b, 29, 1.6 + b - a, 27.6, 7.5 + b, FLAME[3]); p.glow(26, 9 + b, 6, G, 0.6);
    p.px(24 + a * 2, 2 + a, FLAME[4]); p.px(29 - a, 9 + a, FLAME[3]);
  }],
});
const shadowOf = (w, h) => paint(w, h, p => p.ellipse(w / 2, h - 1.6, w * 0.34, 1.7, SHADOW, 0.45));
// คืนแผ่นภาพที่เรียงเฟรมแนวนอน
export function buildBeast(key, color) {
  const [w, h, frames, fn] = BEASTS[key], c = document.createElement("canvas"); c.width = w * frames; c.height = h;
  const g = c.getContext("2d"), sd = shadowOf(w, h);
  for (let f = 0; f < frames; f++) { g.drawImage(sd, f * w, 0); g.drawImage(outline(paint(w, h, p => fn(p, f, color))), f * w, 0); }
  return c;
}

/* ---------- บอสสัตว์ยักษ์ในดันเจี้ยนชั้น 70–200 (ออกแบบเอง): พญามังกรเกล็ดชาด และพญาหมีหินผา ---------- */
const CRIM = ramp(["#16060a", "#3e0c12", "#741818", "#b02c1c", "#ec6a30"]), ASH = ramp(["#2c1e1a", "#5a3e30", "#8e6a50", "#c09a72", "#ead2a4"]), EMBW = ramp(["#120408", "#2a0810", "#4a1018", "#7a1c1c", "#b8402a"]);
const BEAR = ramp(["#24160e", "#4c3220", "#7c5434", "#aa7a48", "#d8aa6c"]), SLATE = ramp(["#1a1c22", "#363a44", "#5a5f6c", "#868c9a", "#bcc2cc"]);
Object.assign(BEASTS, {
  redwyrm: [60, 46, 2, (p, f) => { dragonArt(p, f, CRIM, ASH, EMBW, hex("#ffe24a"));
    for (const [x, y] of [[24, 25], [29, 23], [34, 25], [27, 29]]) { p.px(x, y, hex("#ffb03a")); p.light(x, y, hex("#ff7a2a"), 0.45); }       // รอยเกล็ดคุไฟ
  }],
  rockbear: [58, 44, 2, (p, f) => {
    const a = f ? 1 : 0, GL = hex("#ffa63a");
    limb(p, 15, 28, 13 + a, 38, 5, BEAR); p.rect(10 + a, 38, 7, 3, BEAR[0]);                                            // ขาหลังไกล
    limb(p, 39, 28, 41 - a, 38, 5, BEAR); p.rect(38 - a, 38, 7, 3, BEAR[0]);                                            // ขาหน้าไกล
    p.ellipse(25, 25, 17, 11, sh(BEAR)); p.ellipse(35, 19, 10, 9, sh(BEAR));                                            // ลำตัว และโหนกไหล่
    p.ellipse(26, 32, 12, 3.4, BEAR[1]); p.ellipse(8.5, 22, 3, 3, BEAR[2]);                                              // ท้อง หางกุด
    for (const [x, y, w, h] of [[12, 15, 7, 5], [19, 11, 8, 6], [28, 8, 9, 7], [37, 10, 7, 5]]) {                           // แผ่นหินบนหลัง
      p.poly([[x, y + h], [x + 1, y + 1], [x + w * 0.45, y - 2], [x + w - 1, y], [x + w, y + h]], SLATE[2]);
      p.poly([[x + 1, y + 1], [x + w * 0.45, y - 2], [x + w * 0.6, y + 1.5]], SLATE[4]); p.line(x + 1, y + h - 1, x + w - 1, y + h - 1, SLATE[1]); }
    p.line(22, 14, 25, 17, GL); p.line(31, 11, 33, 14, GL); p.light(24, 16, GL, 0.5); p.light(32, 13, GL, 0.5);      // รอยแยกเรืองไฟในหิน
    limb(p, 19, 28, 18 - a, 38, 6, BEAR); p.rect(14 - a, 38, 9, 3.4, BEAR[1]); for (let k = 0; k < 3; k++) p.px(20 - a + k, 41, SLATE[4]);   // ขาหลังใกล้ อุ้งเล็บเหล็ก
    limb(p, 41, 27, 42 + a, 38, 6.4, BEAR); p.rect(40 + a, 38, 9, 3.4, BEAR[1]); for (let k = 0; k < 3; k++) p.px(46 + a + k, 41, SLATE[4]);
    p.ellipse(41, 24, 5, 6, BEAR[3]); for (let y = 20; y < 30; y += 3) p.tri(37, y, 39, y + 2, 41, y, BEAR[4]);             // ขนแผงคอสว่าง
    p.ellipse(47, 20, 7.2, 6.4, sh(BEAR));                                                                               // หัว
    p.circle(44, 13.6, 2.4, BEAR[2]); p.px(44, 14, BEAR[0]); p.circle(50, 14.2, 2, BEAR[2]);                               // หู
    p.poly([[50, 17.5], [57.5, 20], [57.5, 24], [50, 25.5]], BEAR[4]); p.line(50, 18, 57, 20.5, hex("#f0d4a0")); p.rect(55.5, 19.6, 2.4, 2.2, K);                           // จมูกยาว
    p.poly([[49, 25], [56, 25], [50, 28.5]], hex("#3a0c0c")); p.px(51, 25, SLATE[4]); p.px(54, 25, SLATE[4]); p.px(51, 27, SLATE[4]);   // ปากอ้า เขี้ยวเหล็ก
    p.tri(45, 14, 47, 8.5, 48.5, 14, SLATE[3]); p.line(46, 13, 47, 9.5, SLATE[4]);                                       // เขาหินกลางหน้าผาก
    eye(p, 50, 18, GL); p.line(48, 16.6, 52, 17.4, BEAR[0]);
  }],
});

/* ---------- บอสโลก จักรพรรดิอสูรโลหิต (ออกแบบเอง): จักรพรรดิอสูรร่างยักษ์ในเกราะดำแดง มงกุฎเขากระดูก ผ้าคลุมเลือดขาดวิ่น ---------- */
const EMP = ramp(["#060305", "#180a0e", "#30121a", "#902828", "#c05a48"]), EMPB = [EMP[0], EMP[1], EMP[2], EMP[2], EMP[3]];   // เกราะดำ เงาแดงหม่น
const CAPEB = ramp(["#1c0204", "#3c0006", "#600008", "#ff1010", "#ff4a2a"]), HOT = ramp(["#600008", "#ff4a2a", "#ff7a1e", "#ffc04a", "#fff08a"]);
Object.assign(BEASTS, {
  // บอสโลก จักรพรรดิอสูรโลหิต: ร่างยักษ์เกราะดำ อกซี่โครงกระดูกมีแกนไฟร้อนขาวเรือง มงกุฎเขากระดูก หน้ามืดตาเรืองทอง เขี้ยว ผ้าคลุมเลือดขาดวิ่น มือเท้าสะเอว ดาบยักษ์ใบหยักปักพื้น หยดไฟโลหิต
  demonemp: [76, 80, 2, (p, f) => {
    const b = f ? 1 : 0, w = f ? 1 : 0, G = hex("#ff3a1a"), EYE = hex("#ffe04a");
    const spike = (x0, y0, tx, ty, x1, y1, d = 1) => { p.tri(x0, y0, tx, ty, x1, y1, BONE[d]); p.tri(x0, y0, tx, ty, (x0 + x1) / 2, (y0 + y1) / 2, BONE[d + 2]); };   // หนามกระดูก ด้านซ้ายรับแสง
    const horn = (x0, y0, cx, cy, x1, y1, w0) => {                                                                                // เขาโค้งเรียวปลาย
      const q = t => [(1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1, (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1];
      for (let i = 0; i < 10; i++) { const [ax, ay] = q(i / 10), [bx, by] = q((i + 1) / 10), wd = Math.max(1, w0 * (1 - i / 11)); p.beam(ax, ay, bx, by, wd, BONE[1]); if (wd > 1.8) p.beam(ax - 0.6, ay - 0.6, bx - 0.6, by - 0.6, wd - 1.3, BONE[i < 6 ? 2 : 3]); }
      p.px(x1, y1, BONE[4]);
    };
    p.glow(38, 76, 24, hex("#a8141a"), 0.4);                                                                                     // ไอเลือดบนพื้น
    // ผ้าคลุมใหญ่ปลิวไปด้านหลัง ชายขาดวิ่น
    p.poly([[20, 23 + b], [50, 23 + b], [54, 46], [50, 64], [46, 71], [42, 66], [38, 74 - w], [33, 67], [28, 75], [24, 68 + w], [19, 76 - w], [15, 69], [10, 75], [6, 67 + w], [1 - w, 74], [2, 58], [6, 42], [13, 28 + b]], CAPEB[1]);
    p.poly([[20, 23 + b], [25, 23 + b], [19, 44], [16, 69], [15, 69], [10, 75], [6, 67 + w], [1 - w, 74], [2, 58], [6, 42], [13, 28 + b]], CAPEB[2]);
    p.line(14, 30 + b, 4, 60, CAPEB[3]); p.line(18, 31 + b, 11, 66, CAPEB[3]); p.line(16, 33 + b, 8, 64, CAPEB[1]); p.line(23, 33 + b, 21, 68, CAPEB[0]); p.line(30, 60, 29, 70, CAPEB[0]);   // รอยพับผ้า
    p.line(28, 75, 28, 70, CAPEB[0]); p.line(19, 76 - w, 18, 71, CAPEB[0]); p.line(38, 74 - w, 37, 70, CAPEB[0]);                // รอยขาด
    // ขา
    limb(p, 30, 54, 26, 63, 7, EMP); limb(p, 26, 63, 25, 72, 6, EMP); p.ellipse(26, 63, 3.4, 3, sh(EMPB)); spike(24, 62, 20, 57, 27, 61);
    p.poly([[18, 71], [28, 71], [31, 73.5], [33.5, 76.5], [16, 76.5]], EMP[1]); p.line(18, 71, 28, 71, EMP[3]); p.line(29, 72, 31, 74, EMP[2]); p.px(33, 76, BONE[2]);
    limb(p, 43, 54, 46, 63, 7.4, EMP); limb(p, 46, 63, 47, 72, 6.4, EMP); p.ellipse(46, 63, 3.6, 3.2, sh(EMPB)); spike(45, 61, 49, 55, 49, 63);
    p.poly([[41, 71], [52, 71], [56, 73.5], [59.5, 76.5], [40, 76.5]], EMP[2]); p.line(41, 71, 52, 71, EMP[4]); p.line(53, 72, 56, 74, EMP[3]); p.px(59, 76, BONE[3]);
    p.line(28, 66, 27, 70, HOT[0]); p.line(47, 66, 47, 70, HOT[0]);                                                                // รอยร้าวแดงที่แข้ง
    // กระโปรงเกราะ ผ้าเลือดหน้า
    p.poly([[23, 47 + b], [50, 47 + b], [54, 59], [48, 57], [43, 60], [37, 57], [31, 60], [25, 57], [19, 59]], EMP[1]); p.line(23, 48 + b, 50, 48 + b, EMP[3]);
    p.line(30, 49 + b, 28, 58, EMP[0]); p.line(43, 49 + b, 45, 58, EMP[0]); p.line(22, 49 + b, 20, 58, EMP[3]); p.line(31, 50 + b, 29.5, 58, EMP[2]); p.line(44, 50 + b, 46, 57, EMP[2]);
    p.poly([[32, 48 + b], [42, 48 + b], [43, 66], [40, 63], [37.5, 68 + w], [35, 63], [31, 66]], CAPEB[2]); p.line(33, 49 + b, 32, 64, CAPEB[3]); p.line(38, 50 + b, 38, 65, CAPEB[1]);
    // อกเกราะซี่โครงกระดูก แกนไฟร้อน
    p.ellipse(36.5, 36 + b, 13.6, 13, K); p.ellipse(36.5, 36 + b, 13, 12.4, sh(EMPB));
    for (let k = 0; k < 3; k++) { const y = 30 + k * 4 + b; p.line(26 + k * 0.5, y, 33, y + 1.5, BONE[3 - (k > 1 ? 1 : 0)]); p.line(26 + k * 0.5, y + 1, 33, y + 2.5, K); p.line(41, y + 1.5, 47 - k * 0.5, y, BONE[2 - (k > 1 ? 1 : 0)]); p.line(41, y + 2.5, 47 - k * 0.5, y + 1, K); }
    p.poly([[37, 25 + b], [41.5, 32 + b], [41, 39 + b], [37, 46 + b], [33, 39 + b], [32.5, 32 + b]], HOT[0]); p.poly([[37, 27.5 + b], [40, 33 + b], [39.6, 39 + b], [37, 43 + b], [34.4, 39 + b], [34, 33 + b]], HOT[1]);
    p.poly([[37, 30 + b], [38.8, 34 + b], [37, 40 + b], [35.2, 34 + b]], HOT[3]); p.line(37, 32 + b, 37, 37 + b, HOT[4]);
    p.glow(37, 35 + b, 17, G, 0.8); p.light(37, 34 + b, hex("#ffd27a"), 0.7);
    p.rect(23, 45 + b, 28, 3, EMP[0]); p.line(23, 47 + b, 50, 47 + b, CAPEB[2]); p.ellipse(37, 46 + b, 2.8, 2.6, sh(BONE)); p.px(36, 46 + b, HOT[2]); p.px(38, 46 + b, HOT[2]);   // เข็มขัด หัวกะโหลก
    // แขนไกล เท้าสะเอว
    limb(p, 21, 32 + b, 14, 40 + b, 6.4, EMP); limb(p, 14, 40 + b, 20, 46 + b, 5.6, EMP); spike(13, 38 + b, 7, 36 + b, 12, 42 + b, 0);
    p.ellipse(21, 47 + b, 3.4, 3.2, sh(EMPB)); p.px(23, 49 + b, BONE[3]); p.px(24, 47 + b, BONE[2]);
    // บ่าไกล หนามกระดูก
    p.ellipse(22, 29 + b, 8.6, 7, K); p.ellipse(22, 29 + b, 8, 6.4, CAPEB[3]); p.ellipse(22, 28 + b, 7.8, 5.6, sh(EMPB));
    spike(14, 27 + b, 10, 16 + b, 18, 24 + b); spike(19, 24 + b, 20, 13 + b, 24, 23 + b);
    // หัว หน้ามืด ตาเรือง เขี้ยว มงกุฎเขา
    p.ellipse(37.5, 25.5 + b, 8, 3.8, K); p.ellipse(37.5, 25.5 + b, 7.4, 3.2, sh(EMPB)); p.line(31, 27 + b, 44, 27 + b, CAPEB[2]);    // ปลอกคอเกราะ
    p.ellipse(37.5, 17.5 + b, 7.6, 8, K); p.ellipse(37.5, 17.5 + b, 7, 7.4, sh(EMPB));
    p.poly([[32.5, 14 + b], [38.5, 16.5 + b], [44.5, 13.5 + b], [45, 20 + b], [42.5, 24 + b], [37, 25 + b], [33.5, 21 + b]], K);   // หน้ามืด คิ้วขมวดเป็นตัววี
    p.px(35, 16 + b, EYE); p.px(36, 17 + b, EYE); p.px(41, 17 + b, EYE); p.px(42, 16 + b, EYE); p.light(35.5, 16.5 + b, EYE, 0.9); p.light(41.5, 16.5 + b, EYE, 0.9); p.glow(38.5, 17 + b, 7, G, 0.65);   // ตาเฉียงเรืองทอง
    p.polyline([[34.5, 20 + b], [35.5, 22 + b], [36.5, 20 + b], [37.5, 21.5 + b], [38.5, 20 + b], [39.5, 23 + b], [40.5, 20 + b], [41.5, 21.5 + b], [42.5, 20 + b], [43, 21.5 + b]], BONE[3]);   // ปากเขี้ยวซี่ฟันเลื่อย
    horn(31, 12 + b, 22, 10 + b, 22, 0 + b, 4); horn(43.5, 11 + b, 52, 9 + b, 52.5, 0 + b, 4);
    spike(32.5, 11 + b, 34, 3 + b, 36, 11 + b, 1); spike(35.5, 11 + b, 37.5, 0 + b, 39.5, 11 + b, 2); spike(39, 11 + b, 41, 4 + b, 42.5, 11 + b, 1);
    p.rect(30, 10 + b, 15, 2, BONE[1]); p.line(30, 10 + b, 44, 10 + b, BONE[3]); p.circle(37.5, 10.6 + b, 1.3, HOT[2]); p.light(37.5, 10.6 + b, G, 0.6);
    // แขนใกล้ บ่าใกล้
    limb(p, 51, 32 + b, 58, 37 + b, 6.6, EMP); limb(p, 58, 36 + b, 55.5, 40.5, 5.8, EMP);
    p.ellipse(51, 29 + b, 9, 7.4, K); p.ellipse(51, 29 + b, 8.4, 6.8, CAPEB[2]); p.ellipse(51, 28 + b, 8.2, 6, sh(EMPB));
    spike(49, 24 + b, 53, 12 + b, 55, 24 + b); spike(55, 26 + b, 62, 17 + b, 59, 29 + b, 0);
    // ดาบยักษ์ปักพื้น: สันดำหยักฟันเลื่อย ใบร้อนแดงไล่ถึงคมไฟ
    const gx = 57.5, gy = 44.5, L = 36, dx = 0.369, dy = 0.929, nx = 0.929, ny = -0.369, at = (t, s) => [gx + dx * t + nx * s, gy + dy * t + ny * s];
    for (let t = 4; t < 26; t += 6) p.tri(...at(t, 5), ...at(t + 1.2, 8), ...at(t + 3.6, 5), EMP[1]);                                // ฟันเลื่อยสันดาบ
    p.poly([at(0, -5.4), at(0, 5.2), at(29, 4.6), at(L, 0), at(29, -4.8)], EMP[2]); p.line(...at(1, 4.4), ...at(29, 3.9), EMP[3]);
    p.poly([at(0, -5.4), at(0, 0), at(31, 0), at(L, 0), at(29, -4.8)], CAPEB[2]); p.poly([at(0, -5.4), at(0, -2.6), at(30, -2.2), at(L, 0), at(29, -4.8)], CAPEB[3]);
    p.line(...at(0.5, -4.4), ...at(29, -3.9), HOT[1]); p.line(...at(0.5, -5.2), ...at(29, -4.6), HOT[2]); p.line(...at(29, -4.6), ...at(L - 0.5, 0), HOT[2]);
    p.line(...at(4, -0.2), ...at(24, -0.2), EMP[0]); for (let t = 3; t < 32; t += 4) p.light(...at(t, -5), G, 0.5);
    p.beam(...at(0, -8.5), ...at(0, 8.5), 3.2, EMP[2]); p.line(...at(-1.2, -8.5), ...at(-1.2, 8.5), EMP[3]); spike(...at(0, -8.5), ...at(-5, -10.5), ...at(0, -5.8), 1); spike(...at(0, 5.8), ...at(-5, 10.5), ...at(0, 8.5), 0);   // กระบังหนาม
    p.circle(gx, gy, 1.7, HOT[3]); p.px(gx - 0.5, gy - 0.5, HOT[4]); p.light(gx, gy, G, 0.7);
    p.beam(...at(-1, 0), ...at(-9, 0), 2.4, EMP[0]); p.circle(...at(-10.5, 0), 1.6, BONE[2]);                                         // ด้าม
    p.ellipse(55.6, 41, 3.6, 3.3, sh(EMPB)); p.px(54, 43, BONE[3]); p.px(56.5, 43.4, BONE[2]);                                        // มือกำด้าม
    // ไฟโลหิตลุกบนสันดาบ หยดลงพื้น
    for (let k = 0; k < 3; k++) { const t = 6 + k * 7 + w * 1.5, [x, y] = at(t, 5.6), hgt = 6 + ((k + f) % 2) * 2.5; p.tri(x - 1.6, y + 1.5, x + 0.6 - w * 0.6, y - hgt, x + 1.8, y + 1.5, HOT[1]); p.tri(x - 0.6, y + 1.5, x + 0.3, y - hgt * 0.45, x + 1, y + 1.5, HOT[3]); p.light(x, y - 1, G, 0.6); }
    for (const [t, l] of [[7, 2 + w], [15, 3 - w], [23, 2]]) { const [x, y] = at(t, -5.8); p.line(x, y, x, y + l, HOT[1]); p.px(x, y + l + 2 + w, CAPEB[3]); p.light(x, y + l, G, 0.4); }
    p.ellipse(70, 77.4, 6.4, 1.4, CAPEB[2]); p.line(65, 77, 74, 77, HOT[1]); p.px(70, 77, HOT[3]); p.glow(70, 76.5, 10, G, 0.65);          // แอ่งไฟโลหิตที่ปลายดาบ
  }],
});

// เครื่องมือวาดและไล่สีที่ไฟล์ภาพมอนชุดใหม่ (mobart*.js) ใช้ร่วมกัน
/* ---------- อีเวนต์เกตพิเศษ จักรพรรดิมด (ออกแบบเอง): ร่างสูงเกราะไคตินดำด้าน มงกุฎหนามสามแฉก ตาฟ้าเรือง ปีกใสพับลงเป็นผ้าคลุม ใบเคียวงอกจากปลายแขน ---------- */
const CHT = ramp(["#040406", "#0e0f14", "#1b1d26", "#2f323e", "#565b6c"]), WGR = ramp(["#1c1f2a", "#2e3344", "#474d62", "#6a7188", "#a0a8bc"]), CYN = ramp(["#06283c", "#0c5a86", "#18a0d8", "#58dcff", "#d8f8ff"]), BLD = ramp(["#0a0c12", "#1c2436", "#3a4868", "#6c86b4", "#c4dcf8"]);
const antEmp = (p, f, o) => {
  const b = f ? 1 : 0, w = f ? 1 : 0, M = x => 72 - x, EYE = CYN[3], G = hex("#2aa8e8");
  const blade = (s, pts, c) => p.poly(pts.map(([x, y]) => [s > 0 ? x : M(x), y]), c);
  p.glow(36, 80, 22, hex("#0c4a78"), 0.35);
  for (const s of [1, -1]) {                                                                              // ปีกใสพับลงสองข้าง เส้นปีกสว่าง
    const X = x => (s > 0 ? x : M(x));
    p.poly([[X(28), 30 + b], [X(17), 33 + b], [X(6), 50], [X(1 - w), 75], [X(6), 71], [X(9), 78 - w], [X(13), 70], [X(16), 74 - w], [X(21), 58], [X(25), 44]], K); p.poly([[X(27.4), 31 + b], [X(17.4), 34 + b], [X(7), 50.4], [X(2.4 - w), 73], [X(6.4), 69.6], [X(9), 76 - w], [X(13), 68], [X(15.6), 72 - w], [X(20), 58], [X(24), 44]], WGR[1]);
    p.poly([[X(26), 32 + b], [X(18), 35 + b], [X(9), 52], [X(5), 68], [X(14), 54], [X(22), 42]], WGR[2]);
    p.line(X(25), 32 + b, X(3.4 - w), 72, WGR[4]); p.line(X(24), 38 + b, X(9.4), 74, WGR[3]); p.line(X(23), 44, X(15), 70, WGR[3]); p.line(X(17), 35 + b, X(7), 51, WGR[4]); p.line(X(12), 52, X(6.4), 69, WGR[0]);
  }
  p.ellipse(36, 60, 5.4, 8.5, CHT[0]); p.line(32, 58, 40, 58, CHT[2]); p.line(32.5, 62, 39.5, 62, CHT[2]); p.px(36, 68, CYN[1]);   // ท้องปล้องห้อยหลังขา
  for (const s of [1, -1]) {                                                                              // ขาข้อพับกลับ เท้ากรงเล็บสามแฉก
    const X = x => (s > 0 ? x : M(x)), k = s > 0 ? 0 : 0.6;
    p.beam(X(31.5), 57 + b, X(26), 67, 7.2, K); p.beam(X(26), 67, X(29), 76, 5.6, K); limb(p, X(31.5), 57 + b, X(26), 67, 5.6 + k, CHT); limb(p, X(26), 67, X(29), 76, 4 + k, CHT); p.line(X(30), 57 + b, X(25), 66, CHT[4]); p.ellipse(X(26), 67, 2.8, 2.6, sh(CHT));
    p.tri(X(25), 65, X(20), 60, X(27), 64, CHT[3]); p.line(X(25), 65, X(20.5), 60.5, CHT[4]);                                    // หนามเข่า
    p.poly([[X(27), 75], [X(31), 75], [X(34), 80.5], [X(30), 79], [X(28), 81], [X(26), 79], [X(22), 80.5]], CHT[1]); p.line(X(27), 75, X(31), 75, CHT[3]); p.px(X(34), 80, CHT[4]); p.px(X(22), 80, CHT[4]);
    p.line(X(28), 70, X(28.5), 74, CYN[0]);
  }
  p.poly([[29, 52 + b], [43, 52 + b], [42, 59 + b], [36, 63 + b], [30, 59 + b]], CHT[1]); p.line(29.5, 52.5 + b, 42.5, 52.5 + b, CHT[3]); p.line(36, 54 + b, 36, 62 + b, CHT[0]);   // กระดองสะโพก
  limb(p, 36, 43 + b, 36, 53 + b, 5.4, CHT); for (let y = 45; y < 53; y += 2.4) p.line(33.6, y + b, 38.4, y + b, CHT[0]);                                                       // เอวคอดเป็นปล้อง
  p.poly([[25, 30 + b], [47, 30 + b], [46, 39 + b], [41, 45 + b], [36, 47 + b], [31, 45 + b], [26, 39 + b]], K);                                                                 // อกเกราะเหลี่ยม
  p.poly([[26, 30.6 + b], [46, 30.6 + b], [45, 38.6 + b], [40.6, 44.2 + b], [36, 46 + b], [31.4, 44.2 + b], [27, 38.6 + b]], CHT[2]);
  p.poly([[26, 30.6 + b], [36, 30.6 + b], [36, 46 + b], [31.4, 44.2 + b], [27, 38.6 + b]], CHT[3]); p.line(27, 31 + b, 35, 31 + b, CHT[4]); p.line(27, 32 + b, 28, 38 + b, CHT[4]);
  p.poly([[36, 31 + b], [39, 36 + b], [36, 45 + b], [33, 36 + b]], CHT[0]); p.poly([[36, 34 + b], [37.4, 37 + b], [36, 42 + b], [34.6, 37 + b]], CYN[1]); p.line(36, 36 + b, 36, 39.5 + b, CYN[3]); p.glow(36, 38 + b, 8, G, 0.55);   // ตราจักรพรรดิกลางอก
  p.line(29, 40 + b, 33, 42 + b, CHT[1]); p.line(43, 40 + b, 39, 42 + b, CHT[1]);
  for (const s of [1, -1]) {                                                                              // แขน ใบเคียว บ่าหนาม
    const X = x => (s > 0 ? x : M(x)), R = s > 0 ? [CHT[1], CHT[2], CHT[3], CHT[4], BLD[4]] : [CHT[0], CHT[1], CHT[2], CHT[3], CHT[4]];
    p.beam(X(24), 33 + b, X(19.5), 44 + b, 6.4, K); p.beam(X(19.5), 44 + b, X(18.6), 53 + b, 5.6, K); limb(p, X(24), 33 + b, X(19.5), 44 + b, 4.8, R); limb(p, X(19.5), 44 + b, X(18.6), 53 + b, 4, R); p.line(X(22.6), 34 + b, X(18.4), 43 + b, R[4]); p.ellipse(X(19.5), 44 + b, 2.6, 2.4, sh(R));
    blade(s, [[21, 46 + b], [14, 49 + b], [10, 60 + w], [10.4, 78 + w], [16, 68 + w], [19.6, 59 + b], [21.6, 54 + b]], K); blade(s, [[20, 47.4 + b], [14.6, 50 + b], [11, 60 + w], [11.2, 75 + w], [15.2, 67 + w], [18.6, 59 + b], [20.6, 54 + b]], BLD[3]); blade(s, [[20, 47.4 + b], [17, 52 + b], [15, 62 + w], [11.6, 74 + w], [15.2, 67 + w], [18.6, 59 + b], [20.6, 54 + b]], BLD[2]);
    p.line(X(14.6), 50 + b, X(11), 60 + w, BLD[4]); p.line(X(11), 60 + w, X(11.2), 74 + w, CYN[3]); p.px(X(11.2), 76 + w, CYN[4]); p.light(X(11), 68 + w, G, 0.7); p.light(X(11), 74 + w, G, 0.7);   // คมใบเคียวเรืองฟ้า
    p.tri(X(17), 54 + b, X(15), 59 + b, X(19), 56 + b, R[3]); p.tri(X(19), 55 + b, X(19.5), 60 + b, X(21), 55.5 + b, R[2]);                                              // นิ้วกรงเล็บ
    p.poly([[X(28), 29 + b], [X(22), 26 + b], [X(15), 18 + b], [X(18.5), 27 + b], [X(11), 25 + b], [X(17), 31.5 + b], [X(13), 34 + b], [X(22), 35.5 + b], [X(28), 34 + b]], K);
    p.poly([[X(27.4), 29.6 + b], [X(22), 27 + b], [X(16.4), 20 + b], [X(19.4), 28 + b], [X(13), 26.2 + b], [X(18), 31.4 + b], [X(15), 33.4 + b], [X(22), 34.6 + b], [X(27.4), 33.4 + b]], R[2]);
    p.line(X(22), 27 + b, X(16.4), 20 + b, R[4]); p.line(X(26), 30 + b, X(20), 29 + b, R[3]); p.px(X(15.6), 19 + b, CYN[3]);
  }
  p.rect(33.5, 26 + b, 5, 5, CHT[0]); p.line(33.5, 28 + b, 38, 28 + b, CHT[2]);                                                                                                // คอ
  p.poly([[36, 10 + b], [42, 13 + b], [44.6, 19 + b], [41, 25 + b], [36, 30.6 + b], [31, 25 + b], [27.4, 19 + b], [30, 13 + b]], K);                                              // หัวทรงหมวกเหลี่ยม
  p.poly([[36, 10.8 + b], [41.4, 13.6 + b], [43.8, 19 + b], [40.4, 24.6 + b], [36, 29.6 + b], [31.6, 24.6 + b], [28.2, 19 + b], [30.6, 13.6 + b]], CHT[2]);
  p.poly([[36, 10.8 + b], [36, 29.6 + b], [31.6, 24.6 + b], [28.2, 19 + b], [30.6, 13.6 + b]], CHT[3]); p.line(31, 14 + b, 35.4, 11.4 + b, CHT[4]); p.line(29, 18 + b, 30.6, 14.4 + b, CHT[4]);
  p.poly([[36, 14 + b], [37.6, 19 + b], [36, 26 + b], [34.4, 19 + b]], CHT[1]);                                                                                                // สันจมูกเกราะ
  p.tri(30, 17.4 + b, 35, 20.6 + b, 31, 22 + b, EYE); p.tri(42, 17.4 + b, 37, 20.6 + b, 41, 22 + b, EYE);                                                                      // ตาเฉียงเรืองฟ้า
  p.px(31, 19 + b, CYN[4]); p.px(41, 19 + b, CYN[4]); p.light(31.6, 20 + b, EYE, 0.9); p.light(40.4, 20 + b, EYE, 0.9); p.glow(36, 20 + b, 9, G, 0.6);
  p.tri(33, 26 + b, 32, 31 + b, 35.4, 27.6 + b, CHT[4]); p.tri(39, 26 + b, 40, 31 + b, 36.6, 27.6 + b, CHT[3]);                                                                // เขี้ยวคีม
  p.tri(32, 13 + b, 29.5, 6 + b, 34, 11.4 + b, CHT[3]); p.tri(40, 13 + b, 42.5, 6 + b, 38, 11.4 + b, CHT[2]); p.tri(34.4, 11.6 + b, 36, 3 + b, 37.6, 11.6 + b, CHT[3]);       // มงกุฎหนามสามแฉก
  p.line(34.8, 11 + b, 36, 3.6 + b, CHT[4]); p.px(36, 9 + b, CYN[3]); p.light(36, 9 + b, G, 0.7);
  for (const s of [1, -1]) { const X = x => (s > 0 ? x : M(x)), q = t => [X((1 - t) * (1 - t) * 31 + 2 * (1 - t) * t * 24 + t * t * 13), (1 - t) * (1 - t) * 12 + 2 * (1 - t) * t * -4 + t * t * (6 + w * 2) + b];   // หนวดยาวโค้ง
    for (let i = 0; i < 9; i++) { const [ax, ay] = q(i / 9), [bx, by] = q((i + 1) / 9); p.line(ax, ay, bx, by, s > 0 ? CHT[3] : CHT[2]); } }
};
Object.assign(BEASTS, {
  antemp: [72, 84, 2, antEmp],
  // มดองครักษ์: มดดำตาฟ้า เดินสองขา ถือใบเคียวคู่ (ลูกน้องของจักรพรรดิมด)
  antguard: [28, 30, 2, (p, f) => {
    const a = f ? 1 : 0, b = f ? 1 : 0;
    p.poly([[11, 11 + b], [6, 13 + b], [1, 22], [4, 20], [9, 17 + b]], WGR[2]); p.line(10, 12 + b, 2, 21, WGR[4]);                    // ปีกสั้น
    limb(p, 12, 19, 9, 23 + a, 1.8, CHT); p.beam(9, 23 + a, 11 - a, 28, 1.2, CHT[2]); p.rect(10 - a, 28, 3, 1, CHT[0]);
    p.ellipse(7, 18 + b, 4.6, 3.8, sh(CHT)); p.line(6, 15 + b, 5.5, 21 + b, CHT[0]);
    limb(p, 14, 19, 17, 23 - a, 2, CHT); p.beam(17, 23 - a, 16 + a, 28, 1.3, CHT[3]); p.rect(15 + a, 28, 4, 1, CHT[1]);
    p.ellipse(14.5, 13.5 + b, 3.2, 5, sh(CHT)); p.line(13, 10 + b, 13, 15 + b, CHT[4]); p.px(14.5, 14 + b, CYN[2]);
    p.ellipse(19.5, 6.5 + b, 4.8, 4.2, sh(CHT)); p.px(17, 3 + b, CHT[4]);
    p.line(17, 3 + b, 14, -0.5 + b, CHT[3]); p.line(14, -0.5 + b, 10, 1 + b, CHT[3]); p.line(21, 2.5 + b, 24, -0.5 + b, CHT[4]); p.line(24, -0.5 + b, 27, 1 + b, CHT[4]);
    p.tri(19.5, 5 + b, 23.5, 6.5 + b, 20.5, 7.6 + b, CYN[3]); p.light(21.5, 6.4 + b, CYN[3], 0.9); p.px(20.5, 6 + b, CYN[4]);
    p.tri(22, 9 + b, 26, 9 + b, 23, 11.5 + b, CHT[4]);
    limb(p, 15, 12 + b, 20, 15 + b, 1.6, CHT); p.poly([[20, 14 + b], [25, 15 - a], [27.5, 21 - a], [24, 17.5 - a], [20, 16.5 + b]], CHT[3]); p.line(25, 15 - a, 27.4, 20.6 - a, CYN[2]);   // ใบเคียวหน้า
    limb(p, 13, 15 + b, 10, 19 + b, 1.4, CHT); p.tri(9, 19 + b, 6, 23 + b, 10.5, 21 + b, CHT[4]);
  }],
});

export { sh, limb, eye, K, WHITE, BONE, FUR, GREY, GOB, ICE, PLATE, STEEL, CAPE, DEMON, GOLDD, CREAM, WING, SLIME, LEATHER, RUST, IRON, BLOOD };
