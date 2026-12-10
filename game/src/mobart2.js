// ภาพมอนสเตอร์ดันเจี้ยนชุดใหม่ (ชุด 2)
import { hex, ramp } from "./grade.js";
import { sh, limb, eye, K, WHITE, BONE, STEEL, LEATHER } from "./beastart.js";

const SCALE = ramp(["#0c2a2c", "#14504a", "#1f7c66", "#3cae82", "#8ee0a8"]);     // เกล็ดกิ้งก่า
const BELLY = ramp(["#6a5a30", "#a89450", "#d4c47c", "#eee4a8", "#fffad8"]);     // ท้องซีด
const CREST = ramp(["#4a1008", "#8a2410", "#c84a18", "#f08a2a", "#ffd060"]);     // หงอน
const SHELL = ramp(["#2a0e1c", "#58182c", "#8c2c3c", "#c0504c", "#f09070"]);     // กระดองปู
const CRYS = ramp(["#143a6a", "#2470b0", "#3cb4e0", "#86e8f8", "#eaffff"]);      // ผลึกฟ้า
const AMET = ramp(["#2c1458", "#55289a", "#8a4cd8", "#be8cf6", "#f0dcff"]);      // ผลึกม่วง
const GHOUL = ramp(["#16261e", "#30503a", "#5a8260", "#90b688", "#d2e6ba"]);     // เนื้อศพ
const RAG = ramp(["#18100e", "#30201a", "#4c3428", "#6a4c3a", "#8c6c54"]);       // ผ้าขี้ริ้ว
const BEET = ramp(["#06080e", "#0e1626", "#1a2c4a", "#305a8c", "#7ab4e8"]);      // เปลือกด้วง
const WFL = ramp(["#0a3a48", "#0e7880", "#1ec0a8", "#7af0d0", "#eafff4"]);       // เปลวไฟวิญญาณ

export const ART = {
  // นักรบกิ้งก่า: ยืนสองขา หงอนส้ม ท้องซีด หางยาว ถือหอกชี้ไปข้างหน้า สร้อยกระดูก
  lizardman: [32, 34, 2, (p, f) => {
    const a = f ? 1 : 0, b = f ? 1 : 0;
    p.beam(11, 23 + b, 5, 27 + a, 4, SCALE[1]); p.beam(10.5, 22.5 + b, 5, 26.5 + a, 2.4, SCALE[2]); p.beam(5, 27 + a, 2, 24 + a, 2.2, SCALE[1]); p.line(4, 26 + a, 2, 23 + a, SCALE[2]); p.px(1, 22 + a, SCALE[3]);   // หาง
    p.line(11, 21 + b, 6, 25 + a, SCALE[3]); for (let i = 0; i < 3; i++) p.px(9 - i * 2, 21.5 + i * 1.4 + b, CREST[2]);
    limb(p, 13, 24, 11 + a, 29, 3, SCALE); p.rect(10 + a, 30, 5, 2, SCALE[1]); p.px(14 + a, 31, BONE[3]);                    // ขาไกล
    limb(p, 14, 13 + b, 11, 18 + b, 2.6, SCALE);                                                                            // แขนไกล
    p.ellipse(15, 18 + b, 5.4, 7, sh(SCALE));                                                                               // ลำตัว
    p.ellipse(17.5, 19 + b, 3, 5.2, BELLY[2]); p.line(16, 14 + b, 16, 23 + b, BELLY[3]); for (let y = 16; y < 24; y += 2) p.line(16, y + b, 20, y + b, BELLY[1]);   // เกล็ดท้อง
    p.px(11, 15 + b, SCALE[4]); p.px(12, 13 + b, SCALE[4]); p.px(11, 19 + b, SCALE[1]); p.px(13, 21 + b, SCALE[1]);
    p.poly([[10, 23 + b], [21, 23 + b], [20, 28], [17, 26], [14, 28], [11, 27]], LEATHER[1]); p.line(10, 23 + b, 20, 23 + b, LEATHER[3]); p.px(15, 24 + b, BONE[3]);   // ผ้าเตี่ยวหนัง
    limb(p, 17, 25, 19 - a, 29, 3.4, SCALE); p.rect(18 - a, 30, 6, 2, SCALE[2]); p.line(18 - a, 30, 22 - a, 30, SCALE[3]); p.px(23 - a, 31, WHITE); p.px(21 - a, 31, WHITE);   // ขาใกล้ เล็บ
    limb(p, 16, 12 + b, 19, 8 + b, 4, SCALE);                                                                               // คอ
    p.ellipse(20, 6.5 + b, 4.4, 3.8, sh(SCALE));                                                                            // หัว
    p.poly([[21, 4.5 + b], [28, 6 + b], [29, 8 + b], [22, 9 + b]], SCALE[3]); p.line(21, 4.5 + b, 28, 6 + b, SCALE[4]); p.px(28, 7 + b, K);   // จมูกยาว
    p.poly([[21, 9 + b], [28, 9 + b], [27, 11 + b], [21, 11 + b]], SCALE[1]); p.line(22, 9 + b, 28, 9 + b, hex("#5a1414"));   // กรามล่าง
    p.px(24, 9 + b, WHITE); p.px(26, 9 + b, WHITE); p.px(28, 9 + b, WHITE);
    p.poly([[21, 3.5 + b], [20, 1.2 + b], [17, 2.5 + b], [15, 1.4 + b], [14, 4 + b], [11.5, 4.5 + b], [14, 8 + b], [15.5, 11 + b], [17, 5 + b]], CREST[2]); p.line(20, 1 + b, 19, 3.5 + b, CREST[4]); p.line(15, 1.5 + b, 17, 4.5 + b, CREST[4]); p.line(12, 5 + b, 16, 6.5 + b, CREST[3]);   // หงอน
    p.rect(21, 5.5 + b, 2, 2, K); eye(p, 22, 6 + b, hex("#ffd23a")); p.line(20, 4.5 + b, 23, 5 + b, SCALE[0]);
    p.line(12, 12 + b, 20, 13 + b, LEATHER[1]); for (const [x, y] of [[12, 12], [14, 13], [16, 13], [18, 13], [20, 13]]) p.px(x, y + b, BONE[4]); p.px(14, 14 + b, BONE[3]); p.px(16, 14 + b, WHITE); p.px(16, 15 + b, BONE[3]); p.px(18, 14 + b, BONE[3]);   // สร้อยกระดูก
    p.beam(5, 23 - a, 26, 17 - a, 1.5, LEATHER[2]); p.line(5, 22 - a, 26, 16 - a, LEATHER[4]);                              // ด้ามหอก
    p.poly([[25, 14.5 - a], [30.6, 15.5 - a], [26, 19 - a]], STEEL[2]); p.poly([[25, 14.5 - a], [30.6, 15.5 - a], [25.5, 16.8 - a]], STEEL[4]); p.rect(23, 16 - a, 2, 3, CREST[2]); p.px(23, 19 - a, CREST[3]); p.px(24, 16 - a, CREST[4]);   // ใบหอก พู่แดง
    limb(p, 15, 14 + b, 18, 18 - a, 3, SCALE); p.circle(18.5, 18.5 - a, 1.9, SCALE[3]); p.px(18, 18 - a, SCALE[4]);           // แขนใกล้จับหอก
  }],
  // ปูผลึก: ตัวเตี้ยกว้าง หลังเป็นผลึกแหลมฟ้าม่วง ก้ามคู่ ปลายผลึกเรืองแสง
  crystalcrab: [32, 22, 2, (p, f) => {
    const a = f ? 1 : 0, b = f ? 1 : 0;
    const leg = (x0, y0, x1, y1, x2, y2, R, k) => { p.beam(x0, y0 + b, x1, y1 + b - k, 1.6, R[0]); p.line(x0, y0 + b - 0.6, x1, y1 + b - k - 0.6, R[1]); p.beam(x1, y1 + b - k, x2, y2, 1.3, R[0]); p.line(x1 - 0.5, y1 + b - k, x2 - 0.5, y2, R[1]); p.px(x1, y1 + b - k - 1, R[2]); };
    leg(8, 13, 4, 11.5, 1.5, 17, [SHELL[1], SHELL[2], SHELL[3]], a);                                                          // ขาหลัง
    leg(8, 15, 4.5, 14.5, 2.5, 20, [SHELL[1], SHELL[2], SHELL[4]], 1 - a);
    leg(21, 16, 24, 16, 25, 20, [SHELL[1], SHELL[2], SHELL[3]], a);
    p.ellipse(14.5, 14 + b, 8.6, 4.2, sh(SHELL));                                                                             // กระดอง
    p.ellipse(15.5, 16.5 + b, 6.5, 1.6, SHELL[1]); p.line(11, 17.5 + b, 20, 17.5 + b, SHELL[0]); p.px(20, 17 + b, BONE[3]); p.px(18, 17 + b, BONE[3]);   // ใต้ท้อง ปาก
    const cr = (x, y, w, h, R, lean) => { const tx = x + lean, ty = y - h; p.poly([[x - w, y], [tx, ty], [x + w, y]], R[2]); p.poly([[x - w, y], [tx, ty], [x - w * 0.2, y]], R[3]); p.poly([[x + w * 0.35, y], [tx, ty], [x + w, y]], R[1]); p.line(x - w + 1, y - 1, tx, ty, R[4]); p.px(tx, ty, R[4]); p.light(tx, ty, R[4], 0.8); p.light(tx, ty - 1, R[3], 0.4); };
    cr(8.5, 12.5 + b, 1.8, 5, AMET, -1.5); cr(19, 12.5 + b, 1.8, 5, CRYS, 1.5); cr(11, 12 + b, 2.4, 8, CRYS, -1); cr(16.5, 12 + b, 2.2, 7, AMET, 1); cr(13.5, 12 + b, 2.8, 10.5, CRYS, 0.5);   // ผลึกบนหลัง
    p.px(12, 7 + b, WHITE); p.px(16, 9 + b, AMET[4]);
    p.line(8, 13 + b, 13, 13 + b, SHELL[4]); p.px(7, 14 + b, SHELL[4]); p.px(15, 13 + b, SHELL[3]);
    leg(11, 17, 8, 17, 7, 20, [SHELL[2], SHELL[3], SHELL[4]], a); leg(17, 17.5, 19.5, 18, 20, 20, [SHELL[2], SHELL[3], SHELL[4]], 1 - a);   // ขาหน้า
    p.rect(17, 14 + b, 2, 2, K); p.rect(20, 14 + b, 2, 2, K); eye(p, 18, 14 + b, hex("#ffe25a")); eye(p, 21, 14 + b, hex("#ffe25a"));   // ก้านตา
    limb(p, 8, 12.5 + b, 5, 10, 2, SHELL); p.ellipse(4, 7.5 - a, 2.6, 2.6, sh(SHELL));                                       // ก้ามเล็กด้านหลัง
    p.tri(2, 6 - a, 1.5, 2.6 - a, 4, 5.5 - a, CRYS[3]); p.tri(4.5, 6 - a, 6.5, 3.5 - a, 6, 6.5 - a, CRYS[2]); p.px(1.5, 3 - a, CRYS[4]); p.px(4, 5 - a, K);
    limb(p, 21, 14.5 + b, 25.5, 12.5, 2.6, SHELL); p.ellipse(27, 10.5 - a, 3.8, 3.4, sh(SHELL)); p.px(25, 8.5 - a, WHITE);        // ก้ามใหญ่
    p.poly([[25, 8 - a], [26.5, 2.5 - a], [28.5, 4 - a], [28, 7.5 - a]], CRYS[2]); p.line(25.5, 7.5 - a, 26.5, 3 - a, CRYS[4]); p.light(26.5, 3 - a, CRYS[4], 0.7);
    p.poly([[29, 8 - a], [30.6, 4.5 - a], [30.9, 8 - a], [30, 10.5 - a]], CRYS[1]); p.line(29.5, 8 - a, 30.6, 5 - a, CRYS[3]); p.line(28.5, 5 - a, 28.5, 8 - a, K);
  }],
  // กูลกินศพ: หลังค่อม ผิวเทาเขียวซีด แขนยาวกรงเล็บเกือบแตะพื้น อ้าปาก ตาเหลืองลึก ผ้าขาดรุ่งริ่ง
  ghoul: [26, 28, 2, (p, f) => {
    const a = f ? 1 : 0, b = f ? 1 : 0, D = [GHOUL[0], GHOUL[1], GHOUL[1], GHOUL[2], GHOUL[3]];
    limb(p, 15, 12 + b, 20, 17 + b, 2.4, D); limb(p, 20, 17 + b, 21 + a, 22, 1.8, D); p.line(21 + a, 22.5, 21 + a, 24, BONE[1]); p.line(22.5 + a, 22.5, 23.5 + a, 24, BONE[2]);   // แขนไกล
    limb(p, 9, 18, 7 + a, 22, 3, D); p.rect(6 + a, 23, 5, 2, GHOUL[1]); p.px(10 + a, 24, BONE[2]);                             // ขาไกล
    p.poly([[6, 15 + b], [14, 15 + b], [13, 20], [8, 20]], GHOUL[1]);                                                         // เอวคอด
    p.ellipse(9.5, 10.5 + b, 5.6, 5.6, sh(GHOUL));                                                                            // หลังค่อม
    for (let i = 0; i < 4; i++) p.px(5 + i * 2 + (i > 1 ? 1 : 0), [7, 5, 4.5, 5.5][i] + b, BONE[4]);                             // ปุ่มกระดูกสันหลัง
    for (let y = 10; y < 15; y += 2) p.line(9, y + b, 13, y + 1 + b, GHOUL[0]); p.px(11, 9 + b, GHOUL[4]); p.px(7, 12 + b, hex("#6a8a3a")); p.px(12, 15 + b, hex("#8a2a24"));   // ซี่โครง แผล
    p.poly([[5, 16 + b], [15, 16 + b], [15, 21], [13, 19], [11, 22], [9, 19], [6, 21]], RAG[2]); p.poly([[5, 16 + b], [8, 16 + b], [7, 19], [6, 21]], RAG[4]); p.line(5, 16 + b, 14, 16 + b, RAG[3]); p.line(11, 17 + b, 11, 21, RAG[0]);   // ผ้าขาด
    limb(p, 12, 19, 13 - a, 22, 3.2, GHOUL); p.rect(11 - a, 23, 6, 2, GHOUL[2]); p.line(11 - a, 23, 15 - a, 23, GHOUL[3]); p.px(16 - a, 24, GHOUL[4]);   // ขาใกล้
    limb(p, 13, 8 + b, 16, 8 + b, 3, GHOUL);                                                                                  // คอยื่น
    p.ellipse(18.5, 6.5 + b, 3.8, 3.6, sh(GHOUL)); p.px(16, 3.5 + b, GHOUL[4]); p.px(17, 3 + b, GHOUL[4]);                      // กะโหลกหัวล้าน
    p.poly([[19, 7 + b], [24, 8 + b], [24, 10 + b], [18, 10 + b]], GHOUL[3]); p.px(24, 8.5 + b, K);                             // ขากรรไกรบน
    p.poly([[18, 10 + b], [23.5, 10 + b], [23, 13 + b + a], [19, 13.5 + b + a]], hex("#3a0a10"));                              // ปากอ้า
    p.line(18, 13.5 + b + a, 23, 13.5 + b + a, GHOUL[2]); p.px(17.5, 12 + b, GHOUL[2]); p.px(17.5, 11 + b, GHOUL[1]);
    p.px(20, 10 + b, WHITE); p.px(22, 10 + b, WHITE); p.px(23.5, 10 + b, WHITE); p.px(21, 12.5 + b + a, BONE[3]); p.px(23, 12.5 + b + a, BONE[3]); p.px(20, 11.5 + b, hex("#a82420"));
    p.rect(19, 5 + b, 3, 2, K); eye(p, 20, 6 + b, hex("#ffe04a")); p.line(18, 4 + b, 22, 4.5 + b, GHOUL[1]);                    // ตาลึก
    p.poly([[6, 6 + b], [12, 5 + b], [13, 9 + b], [10, 8 + b], [8, 10 + b]], RAG[2]); p.line(6, 6 + b, 12, 5 + b, RAG[4]); p.px(9, 8 + b, RAG[0]);   // เศษผ้าพาดบ่า
    limb(p, 12, 10 + b, 15, 17 + b, 2.8, GHOUL); limb(p, 15, 17 + b, 16 - a, 21.5, 2.2, GHOUL); p.circle(12, 10 + b, 1.8, GHOUL[3]); p.px(11, 9 + b, GHOUL[4]);   // แขนใกล้ยาว
    p.circle(16 - a, 22, 1.5, GHOUL[3]); p.line(15 - a, 23.5, 14.5 - a, 25, BONE[3]); p.line(17 - a, 23.5, 17.5 - a, 25.5, BONE[4]); p.px(18.5 - a, 23, BONE[4]); p.px(19 - a, 24, BONE[4]);   // กรงเล็บ
  }],
  // ด้วงเกราะเหล็ก: เปลือกน้ำเงินดำมันวาว เขาแรด หกขา
  ironbeetle: [32, 22, 2, (p, f) => {
    const a = f ? 1 : 0, b = f ? 1 : 0;
    for (const [x, s] of [[8, 1], [14, 0], [20, 1]]) { const k = s ? a : 1 - a; p.line(x, 15, x - 1 - k, 18, BEET[1]); p.line(x - 1 - k, 18, x - 2 - k, 20, BEET[2]); }   // ขาไกล
    p.ellipse(12.5, 10.5 + b, 10.5, 7, sh(BEET));                                                                             // ปีกแข็ง
    p.ellipse(13, 15.5 + b, 9, 1.8, BEET[0]);
    p.arc(12.5, 11.5 + b, 8.5, 1.2, Math.PI * 1.08, Math.PI * 1.62, BEET[4]); p.line(5, 8 + b, 8, 5.5 + b, hex("#c8e4ff")); p.px(6, 7 + b, WHITE); p.px(7, 6 + b, WHITE); p.px(10, 4.6 + b, hex("#c8e4ff")); p.px(13, 5 + b, BEET[4]); p.px(15, 5.5 + b, BEET[4]);   // แถบแสงสะท้อน
    p.line(4, 12 + b, 21, 12.5 + b, BEET[0]); p.line(12, 4 + b, 20, 5 + b, BEET[1]);                                           // รอยต่อปีก
    for (const x of [8, 12, 16]) p.px(x, 9 + b, BEET[1]);
    p.ellipse(22.5, 11 + b, 3.6, 5, sh(BEET)); p.line(20, 7 + b, 20, 15 + b, BEET[0]); p.px(22, 7.5 + b, BEET[4]); p.px(23, 7 + b, BEET[4]);   // อก
    p.ellipse(26.5, 13 + b, 2.8, 2.8, sh(BEET));                                                                              // หัว
    p.poly([[25.5, 11.5 + b], [29, 13 + b], [30.6, 6 + b], [30, 1.2 + b], [27.5, 5 + b]], STEEL[2]); p.line(26, 11 + b, 28, 5 + b, STEEL[4]); p.line(28, 5 + b, 30, 1.6 + b, STEEL[4]); p.line(29, 12.5 + b, 30.6, 6 + b, STEEL[1]);   // เขาแรด
    p.tri(23, 7 + b, 25, 3.5 + b, 25.5, 7.5 + b, STEEL[2]); p.px(25, 4 + b, STEEL[4]);                                         // เขาเล็กบนอก
    eye(p, 27, 13 + b, hex("#ff6a2a")); p.px(29, 15 + b, BEET[3]); p.px(30, 16 + b, BEET[2]);
    for (const [x, s] of [[9, 0], [15, 1], [22, 0]]) { const k = s ? a : 1 - a; limb(p, x, 15 + b, x + 2 + k, 17.5, 1.8, BEET); p.beam(x + 2 + k, 17.5, x + 1 + k, 20, 1.3, BEET[3]); p.px(x + 2 + k, 20, BEET[4]); }   // ขาใกล้
  }],
  // ดวงวิญญาณหลอน: กะโหลกเล็กห่อเปลวไฟฟ้าเขียว หางไฟเรียวลงล่าง ลอยขึ้นลง
  wisp: [22, 28, 2, (p, f) => {
    const y = f ? 2 : 1, s = f ? 1 : 0;   // ลอยขึ้นลง ปลายเปลวไหว
    p.glow(11, 10 + y, 11, WFL[2], 0.35);
    p.poly([[4, 11 + y], [3.5, 6 + y], [5 - s, 1.5 + y], [7, 6 + y], [8, 3 + y], [10.5 + s, -0.4 + y], [12.5, 4.5 + y], [14, 2.5 + y], [16.5 - s, 0.6 + y + s], [17, 6 + y], [18.5, 10 + y], [17.5, 14 + y], [15, 18 + y], [12, 21 + y], [9, 22.5 + y], [6 + s, 24.6], [4.5 + s, 23.5], [7, 21.5 + y], [8, 19 + y], [5.5, 15 + y]], WFL[1]);   // เปลวนอก
    p.poly([[5.5, 11 + y], [5, 6 + y], [5.5 - s, 4 + y], [7.5, 8 + y], [9, 5 + y], [10.5 + s, 2 + y], [12, 6.5 + y], [14, 5 + y], [16 - s, 3 + y + s], [16, 8 + y], [17, 11 + y], [15.5, 15 + y], [12.5, 19 + y], [9, 21 + y], [7, 22.5 + y / 2], [9.5, 18 + y], [7, 15 + y]], WFL[2]);
    p.poly([[6.5, 10 + y], [7.5, 8 + y], [10, 8 + y], [10.5 + s, 4.5 + y], [12.5, 8 + y], [15, 8 + y], [15.5, 11 + y], [13.5, 15.5 + y], [11, 18.5 + y], [8.5, 15 + y]], WFL[3]);
    p.ellipse(11, 10.5 + y, 4.2, 4, sh(BONE)); p.rect(9, 13.5 + y, 5, 2, BONE[2]); p.line(9, 15.5 + y, 13, 15.5 + y, BONE[1]);     // กะโหลก
    p.rect(8.5, 9.5 + y, 2, 3, K); p.rect(12, 9.5 + y, 2, 3, K); eye(p, 9.5, 10.5 + y, hex("#6affe0")); eye(p, 13, 10.5 + y, hex("#6affe0")); p.px(11, 13 + y, K);
    p.px(10, 15 + y, K); p.px(12, 15 + y, K);
    p.px(6, 7 + y, WFL[4]); p.px(7, 5 + y, WFL[4]); p.px(12 + s, 3 + y, WFL[4]); p.px(9.5 - s, 20 + y, WFL[4]);
    p.px(3 + s, 3 - y / 2 + 2, WFL[3]); p.px(18 - s, 17 + y, WFL[2]); p.px(15 + s, 22 - s * 2 + y, WFL[3]); p.light(3 + s, 5 - y / 2, WFL[3], 0.5);   // ประกายลอย
  }],
};
