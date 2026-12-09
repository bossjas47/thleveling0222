// ภาพสัตว์ประหลาด บอส และร่างแปลงของผู้กล้า (ร่างอสูร ร่างมังกร)
// วาดเฉพาะเนื้อสีทีละเฟรม แล้วเดินเส้นขอบเข้มรอบรูปให้อัตโนมัติ ทุกตัวหันขวา แสงมาจากซ้ายบน
import { hex, ramp } from "./grade.js";
import { paint } from "./art.js";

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
  // ร่างอสูรของสายสัตว์ป่า: อสูรหมาป่ายืนสองขา หลังค่อม กรงเล็บยาว (เฟรม 0 ยืน 1 ถึง 2 วิ่ง)
  were: [38, 40, 3, (p, f, color) => {
    const N = hex(color || "#c8281e"), a = f === 1 ? 2 : f === 2 ? -2 : 0, bob = f === 1 ? -1 : 0;
    limb(p, 16, 17 + bob, 12, 26 + bob - a * 0.5, 4.6, [FUR[0], FUR[0], FUR[1], FUR[2]]); p.tri(10, 27 + bob, 8, 31 + bob, 13, 28 + bob, BONE[2]);   // แขนไกล
    p.beam(10, 24 + bob, 4, 19 + bob, 3.6, FUR[1]); p.beam(9.5, 23.5 + bob, 4, 18.5 + bob, 2, FUR[3]); p.tri(4, 20 + bob, 1, 15 + bob, 6, 17 + bob, FUR[2]);   // หาง
    limb(p, 14, 27 + bob, 11 - a, 33, 4.6, FUR); limb(p, 11 - a, 33, 14 - a, 37, 3, FUR); p.rect(13 - a, 37, 5, 2, FUR[0]); p.px(17 - a, 38, WHITE); p.px(15 - a, 38, WHITE);   // ขาหลัง
    p.ellipse(16, 24 + bob, 6.5, 5.5, sh(FURB));                                                                         // สะโพก ท้อง
    p.ellipse(21, 17 + bob, 8.6, 7.6, sh(FURB));                                                                          // อกและไหล่หนา
    p.ellipse(22, 21 + bob, 4.4, 4.2, FUR[3]); p.ellipse(22.5, 21.5 + bob, 2.6, 2.6, FUR[4]);                             // ขนอกสว่าง
    p.line(19, 19 + bob, 25, 19 + bob, FUR[1]); p.line(22, 22 + bob, 22, 25 + bob, FUR[1]);
    p.poly([[12, 26 + bob], [21, 26 + bob], [20, 31 + bob], [17, 29 + bob], [14, 32 + bob]], N); p.line(12, 26 + bob, 21, 26 + bob, K);   // ผ้าคาดเอวสีประจำประเทศ
    limb(p, 21, 27 + bob, 24 + a, 33, 4.6, FUR); limb(p, 24 + a, 33, 22 + a, 37, 3, FUR); p.rect(21 + a, 37, 5, 2, FUR[0]); p.px(25 + a, 38, WHITE); p.px(23 + a, 38, WHITE);
    for (const [x, y, hgt] of [[10, 14, 6], [13, 11, 7], [16, 9, 8], [20, 8, 7]]) p.tri(x, y + bob + 2, x - 1, y - hgt + 3 + bob, x + 3.5, y + bob, FUR[0]);     // แผงขนหลังตั้งชัน
    for (const [x, y] of [[11, 14], [14, 11], [17, 9]]) p.line(x, y + bob, x - 0.5, y - 3 + bob, FUR[2]);
    p.ellipse(28, 11 + bob, 5.4, 5, sh(FUR));                                                                            // หัว
    p.poly([[30, 8.5 + bob], [37, 11 + bob], [37, 13.5 + bob], [30, 14 + bob]], FUR[3]); p.line(30, 9 + bob, 36, 11 + bob, FUR[4]); p.rect(35, 11 + bob, 2, 1, K);   // ปากยาว
    p.poly([[29, 14 + bob], [36, 15.5 + bob], [30, 18.5 + bob]], FUR[0]);                                                 // ขากรรไกรอ้า
    p.px(31, 14 + bob, WHITE); p.px(33, 14 + bob, WHITE); p.px(35, 14 + bob, WHITE); p.px(32, 16 + bob, WHITE); p.px(34, 15 + bob, WHITE); p.px(31, 17 + bob, hex("#d83a3a"));
    p.tri(24, 8 + bob, 22, 1 + bob, 27.5, 6 + bob, FUR[1]); p.tri(27.5, 7 + bob, 28.5, 1 + bob, 31, 7 + bob, FUR[2]); p.line(23.5, 4 + bob, 25.5, 6 + bob, hex("#b06a6a"));
    eye(p, 30, 10 + bob, hex("#ffe23a")); p.line(27, 8 + bob, 31, 9.5 + bob, K);
    limb(p, 24, 16 + bob, 29, 25 + bob + a * 0.5, 5.6, FUR); limb(p, 29, 25 + bob + a * 0.5, 32, 29 + bob + a * 0.5, 4.4, FUR);   // แขนใกล้
    { const hx = 32, hy = 30 + bob + a * 0.5; p.ellipse(hx, hy, 2.8, 2.6, sh(FURB)); p.tri(hx + 1, hy - 1, hx + 5.5, hy + 2.5, hx + 2, hy + 2, BONE[4]); p.tri(hx, hy + 1, hx + 3.5, hy + 6.5, hx - 1, hy + 3, BONE[3]); p.tri(hx - 2, hy + 1, hx - 1, hy + 6, hx - 3, hy + 3, BONE[2]); }
  }],
  // ร่างมังกร: 2 เฟรมกระพือปีก
  dragon: [60, 46, 2, (p, f) => {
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
    eye(p, 50, 9, hex("#ff3a1e")); p.line(47, 7.5, 51, 8.5, K);
    p.light(58, 12, hex("#ff8a2a"), 0.7); p.light(59, 13, hex("#ffd24a"), 0.5);                                           // ไอไฟที่ปาก
    wing(0, 0, [WING[2], WING[3]], GOLDD[3]);                                                                            // ปีกใกล้
  }],
};

const shadowOf = (w, h) => paint(w, h, p => p.ellipse(w / 2, h - 1.6, w * 0.34, 1.7, SHADOW, 0.45));
// คืนแผ่นภาพที่เรียงเฟรมแนวนอน
export function buildBeast(key, color) {
  const [w, h, frames, fn] = BEASTS[key], c = document.createElement("canvas"); c.width = w * frames; c.height = h;
  const g = c.getContext("2d"), sd = shadowOf(w, h);
  for (let f = 0; f < frames; f++) { g.drawImage(sd, f * w, 0); g.drawImage(outline(paint(w, h, p => fn(p, f, color))), f * w, 0); }
  return c;
}
