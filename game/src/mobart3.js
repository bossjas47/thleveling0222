// ภาพบอสดันเจี้ยนชุดใหม่ (ชุด 3)
import { hex, ramp } from "./grade.js";
import { sh, limb, eye, K, WHITE, BONE, STEEL, GOLDD, LEATHER, IRON } from "./beastart.js";

const ROBE = ramp(["#061418", "#0e2a30", "#1a464c", "#2c6a6c", "#4a9a94"]);          // ผ้าคลุมลิช
const MFUR = ramp(["#190d08", "#36200f", "#573619", "#7c5228", "#a8783e"]);          // ขนมิโนทอร์
const SNOUT = ramp(["#3a241a", "#6a4630", "#96694a", "#c09270", "#e2bc98"]);
const HY = ramp(["#0a2630", "#12485a", "#1c7480", "#38a89a", "#84dcc0"]);            // เกล็ดไฮดรา
const BELLY = ramp(["#6a6a3c", "#a8a060", "#d6cc8c", "#f0e8b4", "#fffbe0"]);
const FIN = ramp(["#4a1408", "#8a2c10", "#c8501c", "#f08838", "#ffc878"]);
const APLATE = ramp(["#0c0a16", "#1e1a38", "#363060", "#585090", "#9088c8"]);
const ACAPE = ramp(["#1a0a2a", "#34124e", "#541e78", "#7a34a4", "#a45ad0"]);
const HIDE = ramp(["#3a2014", "#623c26", "#90603e", "#b8885a", "#deb482"]);        // เกราะเหวลึก
const BARK = ramp(["#24160c", "#48321a", "#70502a", "#9a763e", "#c8a260"]);          // เปลือกไม้
const LEAF = ramp(["#0a2410", "#14401a", "#226226", "#3c8a34", "#70b84c"]);
const SOUL = hex("#7cff6a"), SOULD = hex("#2a8a2a"), SOULM = hex("#62e04a"), SOULW = hex("#e8ffc0");
const VIO = hex("#b060ff"), VIOW = hex("#ecd8ff"), AMBER = hex("#ffb020"), AMBERW = hex("#fff0a0"), RED = hex("#ff3a1e");

// เส้นโค้งเบซิเยร์ 4 จุด → จุดตัวอย่าง
const bez = (P, n = 14) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t, c = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; o.push([0, 1].map(k => c[0] * P[0][k] + c[1] * P[1][k] + c[2] * P[2][k] + c[3] * P[3][k])); } return o; };
// คอไฮดรา: ท่อนโค้งเรียวไล่เฉด ครีบสันหลัง เกล็ดท้องซีด
function hneck(p, P, w0, w1, R, dim) {
  const S = bez(P), n = S.length - 1, W = i => w0 + (w1 - w0) * i / n;
  for (let i = 1; i < n; i += 2) { const [x, y] = S[i], [x2, y2] = S[i + 1], dx = x2 - x, dy = y2 - y, l = Math.hypot(dx, dy) || 1, nx = dy / l, ny = -dx / l, s = ny < 0 ? 1 : -1, h = W(i) / 2;   // ครีบชี้ขึ้นด้านหลัง
    p.tri(x + nx * s * (h - 1), y + ny * s * (h - 1), x + nx * s * (h + 2.6) - dx / l, y + ny * s * (h + 2.6) - dy / l, x2 + nx * s * (h - 1), y2 + ny * s * (h - 1), FIN[dim ? 1 : 2]); }
  for (let i = 0; i < n; i++) p.beam(S[i][0], S[i][1], S[i + 1][0], S[i + 1][1], W(i), R[dim ? 0 : 1]);
  for (let i = 0; i < n; i++) p.beam(S[i][0] - 0.6, S[i][1] - 0.6, S[i + 1][0] - 0.6, S[i + 1][1] - 0.6, Math.max(1, W(i) - 1.8), R[dim ? 1 : 2]);
  for (let i = 0; i < n; i++) { const h = W(i) / 4; p.line(S[i][0] - h, S[i][1] - h, S[i + 1][0] - h, S[i + 1][1] - h, R[dim ? 2 : 3]); }
  for (let i = 0; i < n; i++) { const [x, y] = S[i], [x2, y2] = S[i + 1], dx = x2 - x, dy = y2 - y, l = Math.hypot(dx, dy) || 1, nx = dy / l, ny = -dx / l, s = ny < 0 ? -1 : 1, h = W(i) / 2 - 1.2;   // ท้องอยู่ด้านล่าง/หน้า
    p.line(x + nx * s * h, y + ny * s * h, x2 + nx * s * h, y2 + ny * s * h, BELLY[dim ? 1 : i % 2 ? 2 : 3]); }
}
function hhead(p, x, y, R, dim, open) {
  const d = dim ? 1 : 0;
  p.tri(x - 2, y - 3, x - 8, y - 7, x - 4, y, FIN[2 - d]); p.tri(x - 3, y, x - 9, y - 1, x - 3, y + 3, FIN[1]); p.line(x - 2, y - 3, x - 7, y - 6, FIN[3 - d]);   // ครีบหู
  p.poly([[x, y + 2], [x + 10, y + 3 + open], [x + 9, y + 5 + open], [x + 1, y + 5.5]], R[1 - d]);                                 // กรามล่าง
  p.poly([[x + 3, y + 1], [x + 10, y + 1], [x + 9, y + 3 + open], [x + 3, y + 3]], hex("#7a1420"));                                // ในปาก
  p.ellipse(x, y, 4.8, 4, sh(dim ? [R[0], R[0], R[1], R[2], R[3]] : R));
  p.poly([[x + 1, y - 3.5], [x + 8, y - 2.5], [x + 11.5, y - 0.5], [x + 11, y + 1.5], [x + 2, y + 2]], R[2 - d]); p.line(x + 1, y - 3.5, x + 8, y - 2.5, R[4 - d]); p.line(x + 8, y - 2.5, x + 11, y - 0.5, R[3 - d]);   // จมูกยาว
  p.px(x + 10, y - 0.5, K);
  p.px(x + 10, y + 2, WHITE); p.px(x + 10, y + 3, WHITE); p.px(x + 7, y + 2, WHITE); p.px(x + 5, y + 2, BONE[3]); p.px(x + 8, y + 2 + open, WHITE);   // เขี้ยว
  p.line(x + 1, y - 3, x + 5, y - 1.5, K); p.rect(x + 2, y - 2, 3, 2, K); eye(p, x + 3, y - 1, hex("#ffe23a"));                    // คิ้ว ตาเหลือง
  p.tri(x - 1, y - 4, x - 3, y - 8, x + 2, y - 4, BONE[3 - d]);                                                                    // เขาเล็ก
}

export const ART = {
  // บอส ราชันลิช: โครงกระดูกจอมเวทสวมมงกุฎกระดูก ผ้าคลุมเขียวหม่นขอบทอง ซี่โครงลอยใต้ผ้าคลุม ไม้เท้าเปลวไฟวิญญาณ
  lichking: [52, 60, 2, (p, f) => {
    const b = f ? 1 : 0, w = f ? 1 : 0;
    p.poly([[11, 21 + b], [37, 20 + b], [42, 53], [38, 57], [35, 53], [31, 57], [26, 54], [21, 57], [16, 53], [11, 57], [6 - w, 54], [8, 36]], ROBE[1]);   // ผ้าคลุมขาดวิ่น
    p.poly([[11, 21 + b], [18, 21 + b], [15, 54], [11, 57], [6 - w, 54], [8, 36]], ROBE[2]); p.line(13, 25 + b, 9, 52, ROBE[3]);
    p.line(35, 28 + b, 38, 54, ROBE[0]); p.line(16, 30 + b, 14, 52, ROBE[1]);
    p.poly([[20, 23 + b], [31, 23 + b], [33, 53], [31, 57], [26, 54], [21, 57], [18, 53]], hex("#060c10"));                                         // ช่องเปิดด้านหน้า
    p.glow(25, 33 + b, 8, SOUL, 0.35);
    p.line(25, 24 + b, 25, 46 + b, BONE[1]); for (let i = 0; i < 9; i++) p.px(25, 25 + i * 2.5 + b, BONE[2]);                                     // กระดูกสันหลัง
    for (let i = 0; i < 5; i++) { const y = 27 + i * 3 + b, h = i < 3 ? 4 : 3; p.line(25 - h, y, 25 + h, y, BONE[3]); p.px(25 - h, y + 1, BONE[2]); p.px(25 + h, y + 1, BONE[1]); p.px(25 - h + 1, y, BONE[4]); p.px(25, y, BONE[1]); }   // ซี่โครง
    p.ellipse(25, 46 + b, 3.6, 1.8, sh(BONE)); p.px(25, 46 + b, K);
    p.px(24, 31 + b, SOUL); p.px(26, 34 + b, SOULW); p.light(25, 32 + b, SOUL, 0.8);                                                             // ดวงวิญญาณในอก
    p.line(20, 23 + b, 18, 53, GOLDD[3]); p.line(19, 23 + b, 17, 52, GOLDD[1]); p.line(31, 23 + b, 33, 53, GOLDD[2]); p.line(32, 23 + b, 34, 52, GOLDD[0]);   // ขอบทอง
    for (const [x, y] of [[12, 44], [37, 42], [14, 34], [38, 49]]) { p.px(x, y, SOULM); p.light(x, y, SOUL, 0.4); }
    p.poly([[13, 22 + b], [5, 27 + b], [2 - w, 37 + b], [6, 35 + b], [8, 40 + b], [12, 33 + b], [16, 26 + b]], ROBE[2]); p.line(13, 22 + b, 5, 27 + b, ROBE[4]); p.line(5, 28 + b, 3 - w, 36 + b, ROBE[3]); p.line(12, 27 + b, 8, 38 + b, ROBE[0]);   // แขนเสื้อไกล
    p.line(5, 33 + b, 3, 40 + b, BONE[3]); p.line(4, 40 + b, 1, 43 + b, BONE[3]); p.line(4, 40 + b, 3, 44 + b, BONE[4]); p.line(4, 40 + b, 6, 43 + b, BONE[2]);   // มือกระดูก
    p.poly([[17, 21 + b], [17, 9 + b], [20, 13 + b], [32, 13 + b], [36, 8 + b], [35, 21 + b]], ROBE[0]); p.line(17, 10 + b, 17, 20 + b, GOLDD[2]); p.line(36, 9 + b, 35, 20 + b, GOLDD[1]);   // ปกคอตั้ง
    p.ellipse(13, 21 + b, 6, 4, sh(ROBE)); p.polyline([[7, 22 + b], [10, 24 + b], [16, 24 + b], [19, 22 + b]], GOLDD[3]); p.ellipse(37, 21 + b, 6, 4, sh(ROBE)); p.polyline([[31, 22 + b], [34, 24 + b], [40, 24 + b], [43, 22 + b]], GOLDD[2]);   // บ่า
    p.tri(9, 19 + b, 8, 13 + b, 13, 18 + b, BONE[3]); p.tri(40, 19 + b, 42, 13 + b, 37, 18 + b, BONE[2]);
    p.ellipse(26, 12 + b, 5.4, 5.2, sh(BONE)); p.rect(24, 16 + b, 7, 4, BONE[2]); p.line(24, 16 + b, 24, 19 + b, BONE[3]); p.line(24, 20 + b, 30, 20 + b, BONE[1]);   // กะโหลก กราม
    for (let x = 25; x < 31; x += 2) p.px(x, 18 + b, K); p.line(24, 17 + b, 30, 17 + b, BONE[4]);
    p.rect(24, 11 + b, 3, 3, K); p.rect(29, 11 + b, 3, 3, K); p.px(28, 15 + b, K); eye(p, 25, 12 + b, SOUL); eye(p, 30, 12 + b, SOUL);                // เบ้าตาเรืองเขียว
    p.rect(21, 6 + b, 12, 2, BONE[2]); p.line(21, 6 + b, 32, 6 + b, BONE[4]);                                                                      // มงกุฎกระดูก
    p.tri(21, 6 + b, 20, 0 + b, 23, 6 + b, BONE[3]); p.tri(24, 6 + b, 26.5, 0 + b, 29, 6 + b, BONE[4]); p.tri(30, 6 + b, 33.5, 0 + b, 33, 6 + b, BONE[2]);
    p.rect(26, 5 + b, 2, 3, SOULM); p.px(26, 5 + b, SOULW); p.glow(27, 6 + b, 4, SOUL, 0.5);
    p.beam(45, 57, 45, 11, 2.2, BONE[1]); p.line(44, 56, 44, 11, BONE[3]); for (let y = 18; y < 56; y += 7) p.line(44, y, 45, y, BONE[0]);         // ไม้เท้ากระดูก
    p.poly([[42, 12], [40, 6], [42, 8], [44, 11]], BONE[3]); p.poly([[48, 12], [50, 6], [48, 8], [46, 11]], BONE[2]); p.rect(43, 11, 5, 2, GOLDD[3]);
    p.poly([[42, 7], [43, 2 - w], [45, 0 + w], [47, 3 - w], [48.5, 7], [45, 10.5]], SOULD); p.poly([[43.5, 7], [45, 2 + w], [46.5, 7], [45, 9.5]], SOULM); p.rect(44.5, 6, 1, 3, SOULW);   // เปลวไฟวิญญาณ
    p.glow(45, 6, 10, SOUL, 0.7); p.px(41 + w * 8, 1, SOUL); p.px(49 - w * 8, 3, SOULW);
    p.poly([[35, 22 + b], [41, 23 + b], [48, 29 + b], [46, 36 + b], [42, 41 + b], [39, 34 + b], [35, 28 + b]], ROBE[2]); p.poly([[41, 30 + b], [47, 30 + b], [46, 36 + b], [42, 41 + b]], ROBE[0]); p.line(36, 22 + b, 41, 23 + b, ROBE[4]); p.line(41, 23 + b, 47, 28 + b, ROBE[4]); p.line(37, 25 + b, 43, 29 + b, ROBE[3]); p.line(47, 30 + b, 42, 41 + b, GOLDD[3]); p.line(36, 28 + b, 41, 37 + b, ROBE[1]);   // แขนเสื้อใกล้
    p.rect(43, 30 + b, 2, 4, BONE[2]); for (let k = 0; k < 3; k++) { p.line(44, 30 + k * 2 + b, 47, 30 + k * 2 + b, BONE[k ? 3 : 4]); p.px(47, 30 + k * 2 + b, BONE[2]); }              // มือจับไม้เท้า
  }],

  // บอส มิโนทอร์จอมขวาน: วัวยักษ์ขนน้ำตาลเข้ม เขาโค้งใหญ่ ห่วงจมูก แผลเป็นที่อก กระโปรงหนัง ขวานสองคม
  minotaur: [60, 58, 2, (p, f) => {
    const b = f ? 1 : 0, a = f ? 1 : 0;
    p.beam(13, 36 + b, 5, 43, 2, MFUR[1]); p.circle(4, 45, 2.2, MFUR[0]); p.px(3, 44, MFUR[2]);                                                  // หาง
    limb(p, 20, 40, 16, 50, 6.5, MFUR); p.poly([[12, 50], [21, 50], [21, 55], [11, 55]], IRON[1]); p.line(12, 50, 20, 50, IRON[3]); p.line(16, 52, 16, 55, K);   // ขาไกล กีบ
    limb(p, 32, 40, 35, 50, 7.5, MFUR); p.poly([[31, 50], [41, 50], [42, 55], [31, 55]], IRON[2]); p.line(31, 50, 40, 50, IRON[4]); p.line(37, 52, 37, 55, K);
    p.poly([[14, 36 + b], [39, 36 + b], [41, 46], [37, 44], [33, 48], [29, 44], [25, 48], [21, 44], [16, 47], [13, 45]], LEATHER[2]);            // กระโปรงหนัง
    p.poly([[14, 36 + b], [19, 36 + b], [16, 47], [13, 45]], LEATHER[3]); for (const x of [21, 25, 29, 33, 37]) p.line(x, 38 + b, x, 46, LEATHER[0]);
    for (const x of [18, 27, 35]) p.px(x, 43, STEEL[3]);
    limb(p, 12, 21 + b, 7, 31 + b, 7.5, MFUR); p.rect(3, 29 + b, 8, 3, IRON[2]); p.line(3, 29 + b, 10, 29 + b, IRON[4]); p.ellipse(7, 35 + b, 4.4, 3.8, sh(MFUR)); p.line(5, 36 + b, 9, 36 + b, MFUR[0]);   // แขนไกล
    p.ellipse(24, 26 + b, 13.5, 11.5, sh(MFUR));                                                                                                 // ลำตัว
    p.ellipse(30, 31 + b, 7, 5, HIDE[1]); p.ellipse(29, 30.5 + b, 5.6, 4.2, HIDE[2]);                                                            // หน้าท้อง
    p.ellipse(24.5, 24 + b, 6, 4.8, sh(HIDE)); p.ellipse(34, 25 + b, 5, 4.4, sh([HIDE[0], HIDE[1], HIDE[2], HIDE[2], HIDE[3]]));                 // กล้ามอก
    p.line(30, 22 + b, 30, 28 + b, HIDE[0]); p.line(30, 29 + b, 30, 34 + b, HIDE[1]); p.line(26, 31 + b, 28, 31 + b, HIDE[1]); p.line(32, 31 + b, 34, 31 + b, HIDE[0]); p.line(27, 33 + b, 28, 33 + b, HIDE[1]); p.line(32, 33 + b, 33, 33 + b, HIDE[0]); p.line(26, 29 + b, 28, 29 + b, HIDE[3]); p.px(23, 26 + b, HIDE[0]); p.px(35, 27 + b, HIDE[0]);
    p.line(21, 21 + b, 27, 27 + b, hex("#f0b0a0")); p.line(24, 20 + b, 29, 25 + b, hex("#f0b0a0")); p.px(23, 21 + b, hex("#8a2a26")); p.px(26, 24 + b, hex("#8a2a26")); p.line(33, 30 + b, 35, 33 + b, hex("#d89080"));   // แผลเป็น
    p.rect(14, 35 + b, 26, 3, LEATHER[0]); p.line(14, 35 + b, 39, 35 + b, LEATHER[3]); p.ellipse(27, 36.5 + b, 2.6, 2.4, sh(BONE)); p.px(26, 36 + b, K); p.px(28, 36 + b, K);   // เข็มขัด หัวกะโหลก
    p.poly([[9, 22 + b], [12, 12 + b], [20, 8 + b], [31, 8 + b], [29, 17 + b], [25, 15 + b], [22, 20 + b], [18, 17 + b], [15, 23 + b], [12, 20 + b]], MFUR[0]);   // แผงคอ
    p.line(13, 12 + b, 20, 9 + b, MFUR[2]); p.line(11, 17 + b, 13, 13 + b, MFUR[2]); p.line(17, 12 + b, 16, 16 + b, MFUR[1]); p.line(22, 11 + b, 21, 17 + b, MFUR[1]); p.line(26, 10 + b, 26, 14 + b, MFUR[1]);
    p.ellipse(37, 24 + b, 6.2, 5.6, sh(MFUR)); limb(p, 38, 26 + b, 45, 32 + b, 7, MFUR);                                                          // ไหล่ แขนท่อนบน
    p.poly([[31, 10 + b], [26, 8 + b], [23, 3 + b], [23.5, 0 + b], [26, 3 + b], [29, 6 + b], [33, 7 + b]], BONE[2]); p.line(25, 6 + b, 23.5, 0 + b, BONE[1]);   // เขาไกล
    p.poly([[30, 16 + b], [42, 20 + b], [40, 24 + b], [32, 22 + b]], MFUR[0]);                                                                   // เงาใต้คาง
    p.ellipse(35, 13 + b, 6.4, 6, sh(MFUR)); p.line(32, 9 + b, 36, 9 + b, MFUR[4]); p.line(31, 12 + b, 31, 15 + b, MFUR[3]); p.tri(29, 10 + b, 25, 11 + b, 30, 13 + b, MFUR[3]); p.px(28, 11 + b, hex("#c87a6c"));               // หัว หู
    p.poly([[37, 12 + b], [43, 13 + b], [46.5, 15 + b], [46.5, 19 + b], [44, 21 + b], [37, 20 + b]], SNOUT[2]); p.poly([[37, 12 + b], [43, 13 + b], [46, 15 + b], [40, 15 + b]], SNOUT[3]); p.line(38, 12 + b, 43, 13 + b, SNOUT[4]);   // จมูกวัว
    p.line(38, 20 + b, 44, 21 + b, SNOUT[0]); p.poly([[38, 21 + b], [44, 22 + b], [43, 23.5 + b], [38, 23 + b]], SNOUT[1]); p.px(42, 21 + b, WHITE); p.px(40, 21 + b, WHITE);   // ปาก กราม
    p.rect(44, 16 + b, 2, 2, K); p.px(42, 16 + b, SNOUT[0]);
    p.px(45, 19 + b, GOLDD[3]); p.px(46, 20 + b, GOLDD[4]); p.px(46, 21 + b, GOLDD[3]); p.px(45, 22 + b, GOLDD[2]); p.px(44, 21 + b, GOLDD[4]);  // ห่วงจมูก
    p.line(33, 10 + b, 39, 12 + b, K); p.line(33, 11 + b, 38, 12.5 + b, K); p.rect(36, 13 + b, 2, 1, K); eye(p, 37, 13 + b, RED);                 // คิ้ว ตาแดง
    p.poly([[33, 9 + b], [38, 8 + b], [42, 4 + b], [42.5, 0 + b], [39, 3 + b], [36, 5 + b], [32, 6 + b]], BONE[3]); p.line(34, 7 + b, 39, 4 + b, BONE[4]); p.line(40, 3 + b, 42, 0 + b, BONE[4]); p.line(33, 9 + b, 33, 7 + b, BONE[1]);   // เขาใกล้
    p.beam(52, 55, 52, 4 - a, 2.4, LEATHER[1]); p.line(51, 54, 51, 4 - a, LEATHER[3]); for (let y = 37; y < 52; y += 4) p.line(51, y, 53, y + 1, LEATHER[0]);   // ด้ามขวาน
    p.poly([[51, 5 - a], [47, 2 - a], [45, 6 - a], [45, 16 - a], [47, 20 - a], [51, 17 - a]], STEEL[2]); p.poly([[47, 2 - a], [45, 6 - a], [45, 16 - a], [47, 20 - a], [46.5, 11 - a]], STEEL[4]);   // ใบซ้าย
    p.poly([[53, 5 - a], [57, 2 - a], [59, 6 - a], [59, 16 - a], [57, 20 - a], [53, 17 - a]], STEEL[1]); p.line(58.5, 6 - a, 58.5, 16 - a, STEEL[3]); p.line(57, 3 - a, 58.5, 6 - a, STEEL[3]);
    p.line(48, 8 - a, 50, 14 - a, STEEL[1]); p.px(46, 13 - a, K); p.px(46, 8 - a, K); p.rect(51, 9 - a, 3, 4, IRON[1]); p.px(52, 10 - a, GOLDD[3]); p.tri(51, 4 - a, 52.5, 1 - a, 54, 4 - a, STEEL[3]);
    limb(p, 45, 32 + b, 51, 32 - a, 6, MFUR); p.rect(46, 28 + b, 3, 7, IRON[2]); p.line(46, 28 + b, 46, 34 + b, IRON[4]);                         // แขนท่อนล่าง ปลอกแขน
    p.ellipse(52, 32 - a, 3.8, 3.6, sh(MFUR)); p.line(50, 31 - a, 54, 31 - a, MFUR[0]); p.line(50, 33 - a, 54, 33 - a, MFUR[0]);
  }],

  // บอส ไฮดราสามหัว: ลำตัวขดสีน้ำเงินเขียว สามคอชูสูงต่ำ เขี้ยว ตาเหลือง เกล็ดท้องซีด ครีบสันหลัง
  hydra: [64, 52, 2, (p, f) => {
    const a = f ? 1 : 0, b = f ? 1 : 0;
    p.beam(8, 42, 3, 34, 4, HY[1]); p.beam(3, 34, 6, 26 + a, 3, HY[1]); p.beam(6, 26 + a, 10, 23 + a, 2, HY[2]); p.tri(10, 22 + a, 14, 20 + a, 12, 25 + a, FIN[2]);   // หาง
    hneck(p, [[17, 36], [10, 16], [26, 2 + b], [37 - a, 9 + b]], 8, 5.5, HY, true); hhead(p, 39 - a, 9 + b, HY, true, a);                         // คอไกล (สูงสุด)
    for (let x = 7; x < 30; x += 4) p.tri(x, 33 - Math.sin((x - 4) / 9) * 3, x + 2, 27 - Math.sin((x - 4) / 9) * 3, x + 4.5, 32 - Math.sin((x - 4) / 9) * 3, FIN[2]);   // ครีบหลัง
    p.ellipse(19, 39, 16.5, 9.5, sh(HY));                                                                                                        // ลำตัวขด
    p.arc(19, 39, 11, 1, 3.3, 5.6, HY[1]); p.arc(20, 40, 6, 1, 3.4, 6, HY[1]);
    for (const [x, y] of [[10, 35], [14, 33], [18, 36], [12, 40], [23, 34], [8, 41], [16, 42]]) { p.px(x, y, HY[4]); p.px(x + 1, y + 1, HY[1]); }   // เกล็ด
    p.ellipse(22, 46, 13, 3, BELLY[2]); for (let x = 11; x < 34; x += 3) p.line(x, 44, x, 48, BELLY[1]); p.line(11, 44, 33, 44, BELLY[3]);        // ท้อง
    hneck(p, [[27, 38], [28, 18], [42, 12 - b], [50 + a, 21 - b]], 8, 5.5, HY, false); hhead(p, 51 + a, 21 - b, HY, false, 1 - a);               // คอกลาง
    p.ellipse(33, 43, 9, 5.6, sh(HY)); p.ellipse(34, 46, 7, 2.2, BELLY[2]); for (let x = 29; x < 41; x += 3) p.line(x, 45, x, 47, BELLY[1]);      // ขดหน้า
    hneck(p, [[33, 42], [46, 50], [38, 30 + b], [47, 37 + b]], 7.5, 5.5, HY, false); hhead(p, 48, 37 + b, HY, false, a);                          // คอใกล้ (ต่ำ)
    p.line(59, 41 + b, 62, 42 + b + a, hex("#ff5a6a")); p.px(63, 41 + b + a, hex("#ff5a6a"));                                                     // ลิ้นแฉก
  }],

  // บอส อัศวินเหวลึก: เกราะดำม่วงมีหนาม หมวกเขาช่องตาเรืองม่วง ผ้าคลุมม่วงขาด ดาบใหญ่ปักพื้น โล่หอคอย
  abyssknight: [54, 60, 2, (p, f) => {
    const b = f ? 1 : 0, w = f ? 1 : 0;
    p.poly([[13, 17 + b], [35, 16 + b], [40, 48], [35, 45], [31, 53], [25, 47], [19, 55], [14, 48], [8 - w, 54], [10, 32]], ACAPE[1]);            // ผ้าคลุมขาด
    p.line(22, 20 + b, 20, 50, ACAPE[0]); p.line(30, 20 + b, 31, 50, ACAPE[0]); p.line(36, 20 + b, 38, 46, ACAPE[2]); p.line(37, 20 + b, 39, 46, ACAPE[3]); p.line(8 - w, 54, 14, 48, ACAPE[3]);
    limb(p, 20, 40, 17, 53, 5.6, APLATE); p.poly([[12, 52], [21, 52], [21, 57], [11, 57]], APLATE[1]); p.line(12, 52, 20, 52, APLATE[3]);         // ขา
    limb(p, 30, 40, 33, 53, 6, APLATE); p.poly([[29, 52], [39, 52], [41, 57], [29, 57]], APLATE[2]); p.line(29, 52, 38, 52, APLATE[4]); p.tri(39, 54, 43, 57, 39, 57, APLATE[2]);
    p.ellipse(18.5, 46, 3.2, 2.8, sh(APLATE)); p.tri(17, 44, 16, 41, 20, 44, APLATE[3]); p.ellipse(31.5, 46, 3.4, 2.8, sh(APLATE)); p.tri(31, 44, 33, 41, 34, 44, APLATE[3]);   // สนับเข่าหนาม
    p.poly([[15, 36 + b], [35, 36 + b], [38, 46], [32, 44], [25, 48], [18, 44], [12, 46]], APLATE[1]); p.line(15, 37 + b, 12, 45, APLATE[3]); p.poly([[22, 36 + b], [28, 36 + b], [27, 49], [25, 51], [23, 49]], ACAPE[2]); p.line(24, 37 + b, 24, 49, ACAPE[4]);   // กระโปรงเกราะ
    p.poly([[0, 25 + b], [13, 23 + b], [15, 42 + b], [9, 53 + b], [3, 46 + b]], APLATE[2]); p.poly([[2, 27 + b], [11, 25.5 + b], [13, 41 + b], [9, 49 + b], [4, 44 + b]], APLATE[1]);   // โล่หอคอย
    p.line(0, 25 + b, 13, 23 + b, APLATE[4]); p.line(0, 26 + b, 3, 46 + b, APLATE[3]); p.line(15, 42 + b, 9, 53 + b, APLATE[0]);
    p.poly([[7, 30 + b], [10, 35 + b], [7, 43 + b], [4.5, 35 + b]], VIO); p.line(7, 31 + b, 7, 41 + b, VIOW); p.glow(7, 36 + b, 6, VIO, 0.4); p.px(2, 27 + b, STEEL[4]); p.px(12, 25 + b, STEEL[3]); p.px(9, 50 + b, STEEL[2]);
    p.ellipse(25, 27 + b, 10.5, 10.5, sh(APLATE));                                                                                              // อกเกราะ
    p.poly([[17, 20 + b], [33, 20 + b], [30, 28 + b], [25, 31 + b], [20, 28 + b]], APLATE[3]); p.line(17, 20 + b, 33, 20 + b, APLATE[4]); p.line(25, 21 + b, 25, 35 + b, APLATE[0]);
    for (let y = 31; y < 36; y += 2) p.line(17, y + b, 33, y + b, APLATE[0]);
    p.poly([[25, 22 + b], [27.5, 25 + b], [25, 28.5 + b], [22.5, 25 + b]], VIO); p.px(25, 25 + b, VIOW); p.glow(25, 25 + b, 5, VIO, 0.5);        // แกนเหวกลางอก
    p.rect(15, 34 + b, 20, 3, APLATE[0]); p.line(15, 34 + b, 34, 34 + b, APLATE[2]); p.rect(23, 34 + b, 4, 3, STEEL[2]); p.px(24, 35 + b, VIO);
    p.ellipse(14, 19 + b, 7, 5.4, sh(APLATE)); p.tri(8, 17 + b, 5, 8 + b, 12, 15 + b, APLATE[3]); p.tri(12, 15 + b, 13, 8 + b, 16, 15 + b, APLATE[2]); p.line(8, 16 + b, 5.5, 9 + b, APLATE[4]); p.line(8, 22 + b, 20, 22 + b, VIO, 0.7);   // บ่าหนาม
    p.ellipse(36, 19 + b, 7.2, 5.6, sh(APLATE)); p.tri(38, 15 + b, 42, 7 + b, 42, 16 + b, APLATE[2]); p.tri(33, 15 + b, 36, 8 + b, 38, 15 + b, APLATE[3]); p.line(34, 15 + b, 36, 9 + b, APLATE[4]); p.line(30, 23 + b, 42, 23 + b, VIO, 0.7);
    p.poly([[20, 8 + b], [16, 6 + b], [15, 0 + b], [18, 2 + b], [23, 4 + b]], APLATE[3]); p.line(17, 5 + b, 15.5, 0 + b, APLATE[4]);   // เขาหมวก โค้งไปข้างหน้า
    p.ellipse(25, 10 + b, 6.2, 6.6, sh(APLATE));                                                                                                 // หมวกเกราะ
    p.poly([[30, 8 + b], [35, 6 + b], [37, 0 + b], [33, 2 + b], [28, 4 + b]], APLATE[2]); p.line(33, 3 + b, 36.5, 0 + b, APLATE[4]);
    p.line(21, 6 + b, 26, 4 + b, APLATE[4]); p.line(20, 8 + b, 22, 6 + b, APLATE[4]); p.line(26, 4 + b, 26, 8 + b, APLATE[3]);
    p.rect(22, 9 + b, 10, 2, K); for (let x = 23; x < 32; x += 2) p.px(x, 9.5 + b, VIO); p.px(28, 9.5 + b, VIOW); p.light(27, 10 + b, VIO, 0.6); p.glow(27, 10 + b, 5, VIO, 0.3); p.line(21, 8 + b, 31, 8 + b, APLATE[3]); p.line(21, 11 + b, 31, 11 + b, APLATE[1]);   // ช่องตาเรืองม่วง
    for (let x = 24; x < 31; x += 2) p.line(x, 13 + b, x, 15 + b, K); p.line(20, 16 + b, 30, 16 + b, APLATE[0]);
    p.poly([[40, 33 + b], [48, 33 + b], [47.5, 50], [44, 57], [40.5, 50]], STEEL[1]); p.poly([[40, 33 + b], [43, 33 + b], [43, 55], [40.5, 50]], STEEL[2]); p.line(43, 34 + b, 43, 54, K);   // ดาบใหญ่ปักพื้น
    p.line(47.5, 34 + b, 47, 50, VIO); p.line(47, 50, 44, 56.5, VIO); p.line(46.5, 34 + b, 46, 49, hex("#6a3aa8")); p.line(40, 34 + b, 40.5, 50, STEEL[4]); p.glowLine(48, 34 + b, 47, 54, 4, VIO, 0.45);
    for (const y of [38, 43, 48]) { p.px(44, y + b, VIO); p.light(44, y + b, VIO, 0.5); }
    p.rect(36, 31 + b, 16, 2, APLATE[3]); p.line(36, 31 + b, 51, 31 + b, APLATE[4]); p.tri(36, 31 + b, 34, 35 + b, 39, 33 + b, APLATE[3]); p.tri(52, 31 + b, 53.5, 35 + b, 49, 33 + b, APLATE[2]); p.rect(43, 31 + b, 2, 2, VIO);   // กระบัง
    p.rect(43, 24 + b, 2, 7, LEATHER[2]); p.circle(44, 23 + b, 2, STEEL[3]); p.px(44, 23 + b, VIO); p.px(43, 22 + b, STEEL[4]);
    limb(p, 37, 22 + b, 43, 27 + b, 5.6, APLATE); p.ellipse(44, 27.5 + b, 3.6, 2.8, sh(APLATE)); p.line(42, 28 + b, 46, 28 + b, APLATE[0]); p.line(42, 26 + b, 45, 26 + b, APLATE[4]);         // แขนใกล้ กุมด้าม
  }],

  // บอส พฤกษาโบราณ: ต้นไม้เดินได้ ลำต้นมีหน้า ตากลวงเรืองอำพัน แขนกิ่งไม้ กำปั้นปม รากเป็นเท้า ทรงพุ่มมีผลแดง
  eldertreant: [60, 62, 2, (p, f) => {
    const b = f ? 1 : 0, a = f ? 1 : 0;
    limb(p, 20, 29 + b, 9, 35 + b, 6.5, BARK); limb(p, 9, 35 + b, 6, 44 + a, 6, BARK); p.ellipse(6, 48 + a, 5, 4.6, sh(BARK));                    // แขนไกล
    p.line(3, 48 + a, 9, 48 + a, BARK[0]); p.line(6, 45 + a, 6, 51 + a, BARK[0]); p.px(10, 33 + b, LEAF[3]); p.px(11, 32 + b, LEAF[4]); p.px(12, 33 + b, LEAF[3]);
    p.poly([[19, 44], [41, 44], [45, 52], [52, 58], [42, 58], [38, 54], [34, 59], [29, 54], [24, 59], [18, 55], [8, 58], [15, 52]], BARK[2]);     // รากเป็นเท้า
    p.poly([[34, 46], [41, 44], [45, 52], [52, 58], [42, 58], [38, 54], [34, 59]], BARK[1]);
    p.poly([[19, 44], [25, 44], [22, 56], [18, 55], [8, 58], [15, 52]], BARK[3]); p.line(18, 48, 10, 57, BARK[4]); p.line(30, 47, 29, 54, BARK[0]); p.line(38, 47, 43, 57, BARK[0]); p.line(44, 53, 50, 57, BARK[2]);
    p.poly([[18, 24 + b], [42, 23 + b], [44, 36 + b], [41, 48], [19, 48], [16, 36 + b]], BARK[2]);                                                // ลำต้น
    p.poly([[18, 24 + b], [23, 24 + b], [21, 48], [19, 48], [16, 36 + b]], BARK[3]); p.poly([[38, 23 + b], [42, 23 + b], [44, 36 + b], [41, 48], [37, 48]], BARK[1]); p.line(43, 28 + b, 43, 44, BARK[0]);
    p.line(19, 27 + b, 18, 44, BARK[4]); p.line(24, 26 + b, 23, 31 + b, BARK[1]); p.line(22, 38 + b, 23, 47, BARK[1]); p.line(33, 25 + b, 32, 29 + b, BARK[1]); p.line(30, 45, 31, 48, BARK[1]); p.line(38, 37 + b, 38, 47, BARK[0]);
    p.poly([[22, 29 + b], [30, 33 + b], [29, 37 + b], [23, 35 + b]], K); p.poly([[33, 33 + b], [41, 29 + b], [41, 35 + b], [34, 37 + b]], K);     // ตากลวง
    p.line(21, 27 + b, 30, 31 + b, BARK[4]); p.line(21, 26 + b, 30, 30 + b, BARK[3]); p.line(33, 31 + b, 42, 27 + b, BARK[4]); p.line(33, 30 + b, 42, 26 + b, BARK[3]);
    p.rect(27, 34 + b, 2, 2, AMBER); p.px(27, 34 + b, AMBERW); p.rect(35, 34 + b, 2, 2, AMBER); p.px(35, 34 + b, AMBERW); p.light(26, 35 + b, AMBER, 0.3); p.light(29, 35 + b, AMBER, 0.3); p.light(34, 35 + b, AMBER, 0.3); p.light(37, 35 + b, AMBER, 0.3);
    p.poly([[31, 35 + b], [33, 38 + b], [30, 38 + b]], BARK[3]);                                                                                 // จมูกปม
    p.poly([[22, 40 + b], [41, 39 + b], [40, 45 + b], [36, 47 + b], [27, 47 + b], [23, 45 + b]], K); p.line(22, 39 + b, 41, 38 + b, BARK[1]);
    for (const x of [24, 28, 32, 36]) p.tri(x, 40 + b, x + 1.5, 43 + b, x + 3, 40 + b, BARK[4]); for (const x of [26, 30, 34]) p.tri(x, 47 + b, x + 1.5, 44 + b, x + 3, 47 + b, BARK[3]);   // ปากหยัก
    p.px(30, 44 + b, hex("#a85a10")); p.px(34, 43 + b, hex("#a85a10")); p.px(38, 44 + b, hex("#6a3408"));
    for (const [x, y] of [[17, 30], [18, 31], [17, 32], [40, 38], [41, 39], [22, 46], [23, 47], [36, 49], [14, 53]]) p.px(x, y + (y < 44 ? b : 0), LEAF[3]);   // มอส
    p.ellipse(19, 26 + b, 6, 4.6, sh(BARK)); p.ellipse(42, 26 + b, 6, 4.6, sh(BARK)); p.line(15, 25 + b, 20, 23 + b, LEAF[3]); p.line(39, 23 + b, 44, 24 + b, LEAF[2]);   // ไหล่
    for (const [x, y, rx, ry] of [[14, 15, 9, 7], [46, 15, 9, 7], [30, 10, 13, 9], [22, 19, 8, 5], [39, 19, 8, 5]]) p.ellipse(x + (y < 12 ? a : 0), y + b, rx, ry, sh(LEAF));   // ทรงพุ่ม
    for (const [x, y] of [[10, 12], [13, 10], [24, 4], [28, 3], [22, 7], [33, 6], [42, 10], [17, 16], [30, 12], [36, 14], [46, 12]]) { p.px(x, y + b, LEAF[4]); p.px(x + 1, y + 1 + b, LEAF[4]); }
    for (const [x, y] of [[20, 13], [27, 16], [35, 9], [40, 17], [48, 17], [12, 18], [33, 19], [25, 21]]) { p.px(x, y + b, LEAF[0]); p.px(x + 1, y + b, LEAF[0]); }
    for (const [x, y] of [[17, 12], [37, 16], [29, 8], [45, 18], [23, 19]]) { p.rect(x, y + b, 2, 2, hex("#c81e28")); p.px(x, y + b, hex("#ff7a6a")); }   // ผลแดง
    limb(p, 41, 28 + b, 51, 33 + b, 7, BARK); limb(p, 51, 33 + b, 53, 43 - a, 6.5, BARK); p.ellipse(53, 47 - a, 5.4, 5, sh(BARK));                // แขนใกล้
    p.line(50, 46 - a, 56, 46 - a, BARK[0]); p.line(50, 49 - a, 56, 49 - a, BARK[0]); p.line(53, 43 - a, 53, 51 - a, BARK[1]); p.px(47, 29 + b, LEAF[3]); p.px(48, 29 + b, LEAF[4]); p.px(52, 37, LEAF[3]);
    p.line(51, 31 + b, 55, 27 + b, BARK[2]); p.px(56, 26 + b, LEAF[3]); p.px(57, 27 + b, LEAF[4]); p.px(55, 25 + b, LEAF[2]);                    // กิ่งเล็ก
  }],
};
