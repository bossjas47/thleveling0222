// ภาพมอนสเตอร์ดันเจี้ยนชุดใหม่ (ชุด 1)
import { hex, ramp } from "./grade.js";
import { sh, limb, eye, K, WHITE, BONE, STEEL, GOLDD } from "./beastart.js";
const STONE = ramp(["#1c2230", "#36405a", "#566684", "#8494b0", "#c0cce0"]);      // หินเทาอมฟ้า
const STONED = [STONE[0], STONE[0], STONE[1], STONE[2], STONE[3]];                 // หินฝั่งไกล
const WOOD = ramp(["#24140c", "#472812", "#70421c", "#9a6430", "#c89050"]);       // ไม้หีบ
const MAW = ramp(["#1c0410", "#4a0c20", "#8a1a34", "#c8405a", "#f48a94"]);        // ปาก ลิ้น
const BATF = ramp(["#190e1c", "#36202e", "#583642", "#80525a", "#b08478"]);       // ขนค้างคาวม่วงน้ำตาล
const BATW = ramp(["#170a1c", "#30163a", "#4c2654", "#6c3c70", "#96608e"]);       // พังผืดปีก
const ROBE = ramp(["#18040a", "#3a0a14", "#621220", "#8e2230", "#be4a4c"]);       // ผ้าคลุมแดงเลือดหมู
const CAP = ramp(["#200c34", "#44185e", "#70308e", "#a054c0", "#d294e8"]);        // หมวกเห็ดม่วง
const STEM = ramp(["#4a3c40", "#84706c", "#b8a690", "#e0d4b4", "#f8f2dc"]);       // ก้านเห็ด
const ORANGE = hex("#ffa02a"), RED = hex("#ff2a1e"), SPORE = hex("#b8ff6a"), RUNE = hex("#ff6a3a");

export const ART = {
  // การ์กอยล์หิน: ปีศาจหินมีปีกนั่งยอง ตาเรืองส้ม ปีกร้าว
  gargoyle: [34, 34, 2, (p, f) => {
    const a = f ? 1 : 0, b = f ? 1 : 0;
    const wing = (dx, dy, R, crack) => {
      const S = [13 + dx, 16 + dy + b], T0 = [10 + dx, 1 + dy + a], T1 = [2 + dx, 6 + dy + a * 2], T2 = [1 + dx, 17 + dy + a * 2];
      p.poly([S, T0, [8 + dx, 7 + dy + a], T1, [5 + dx, 12 + dy + a], T2, [7 + dx, 18 + dy + b], [11 + dx, 21 + dy + b]], R[1]);
      p.poly([S, T0, [8 + dx, 7 + dy + a], T1, [6 + dx, 11 + dy + a]], R[2]);
      for (const t of [T0, T1, T2]) p.line(S[0], S[1], t[0], t[1], R[3]);
      p.beam(S[0], S[1], (S[0] + T0[0]) / 2, (S[1] + T0[1]) / 2, 2, R[3]); p.px(T0[0], T0[1], R[4]); p.px(T1[0], T1[1], R[4]);
      if (crack) { p.line(7 + dx, 9 + a, 9 + dx, 12 + a, R[0]); p.px(8 + dx, 13 + a, R[0]); p.line(4 + dx, 14 + a, 6 + dx, 16 + a, R[0]); p.px(3 + dx, 10 + a * 2, K); }
    };
    wing(6, 0, STONED, false);                                                                                  // ปีกไกล
    p.beam(9, 27, 3, 30, 2.4, STONE[1]); p.beam(3, 30, 1.5, 25 + a, 1.8, STONE[2]); p.tri(0, 25 + a, 2, 21 + a, 3.5, 25 + a, STONE[3]);   // หาง
    limb(p, 19, 19 + b, 22, 28, 3, STONED); p.rect(21, 29, 5, 2, STONE[1]);                                     // แขนไกล
    p.ellipse(15, 21 + b, 7, 7.4, sh(STONE));                                                                   // ลำตัวค่อม
    p.line(13, 17 + b, 16, 20 + b, STONE[1]); p.line(16, 20 + b, 15, 23 + b, STONE[1]); p.px(17, 21 + b, STONE[0]);   // รอยร้าวที่อก
    p.ellipse(11, 25, 5.4, 5, sh(STONE)); p.line(8, 27, 13, 29, STONE[1]);                                      // ต้นขาพับ
    p.rect(9, 29, 8, 2, STONE[2]); p.line(9, 29, 16, 29, STONE[3]); p.px(17, 30, WHITE); p.px(15, 30, WHITE); p.px(13, 30, WHITE);   // เท้า กรงเล็บ
    limb(p, 17, 17 + b, 25, 28, 3.6, STONE); p.rect(24, 29, 6, 2, STONE[2]); p.line(24, 29, 29, 29, STONE[4]);   // แขนใกล้ยันพื้น
    p.px(30, 30, WHITE); p.px(28, 30, WHITE); p.px(26, 30, WHITE);
    p.ellipse(23, 11 + b, 4.8, 4.4, sh(STONE));                                                                 // หัว
    p.poly([[25, 10 + b], [31, 12 + b], [31, 14 + b], [25, 15 + b]], STONE[3]); p.line(25, 10 + b, 30, 12 + b, STONE[4]);   // ปากยื่น
    p.line(25, 15 + b, 30, 15 + b, STONE[0]); p.px(27, 15 + b, WHITE); p.px(29, 15 + b, WHITE); p.px(30, 12 + b, K);
    p.poly([[20, 8 + b], [17, 2 + b], [15, 3 + b], [18, 10 + b]], STONE[2]); p.line(19, 8 + b, 16, 3 + b, STONE[4]);   // เขา
    p.poly([[24, 7 + b], [26, 2 + b], [28, 3 + b], [26, 8 + b]], STONE[3]);
    p.tri(18, 11 + b, 15, 9 + b, 19, 13 + b, STONE[1]);                                                         // หูแหลม
    p.rect(23, 10 + b, 4, 2, K); eye(p, 24, 10 + b, ORANGE); eye(p, 26, 10 + b, ORANGE); p.line(22, 9 + b, 27, 9.5 + b, STONE[0]);
    wing(0, 0, STONE, true);                                                                                    // ปีกใกล้
  }],
  // หีบกินคน: หีบสมบัติฝาอ้ามีฟัน ลิ้นยาว ขอบทอง ตาข้างใน
  mimic: [26, 24, 2, (p, f) => {
    const a = f ? 1 : 0;
    p.poly([[3, 12], [5, 4 - a], [18, 1 - a], [23, 4 - a], [22, 9 - a]], WOOD[2]);                              // ฝาหีบ
    p.poly([[5, 4 - a], [18, 1 - a], [21, 2.5 - a], [6, 6 - a]], WOOD[3]); p.line(6, 4 - a, 18, 1 - a, WOOD[4]);
    p.line(9, 4 - a, 8, 10.5 - a * 0.5, GOLDD[2]); p.line(15, 2 - a, 15, 8.5 - a, GOLDD[2]); p.px(9, 4 - a, GOLDD[4]); p.px(15, 2 - a, GOLDD[4]);   // แถบทองบนฝา
    p.poly([[3, 12], [22, 5 - a], [23, 7 - a], [3, 13]], GOLDD[3]); p.line(4, 11.5, 22, 5 - a, GOLDD[4]);       // ขอบทองฝา
    p.poly([[3, 13], [23, 7 - a], [22, 14], [3, 14]], MAW[0]);                                                  // ในปาก
    p.poly([[5, 13], [20, 9 - a], [21, 14], [5, 14]], MAW[1]);
    p.circle(10, 11.5, 1.8, WHITE); p.px(11, 12, K); p.px(10, 11, hex("#ffe25a")); p.light(10, 11, hex("#ffe25a"), 0.6);   // ตาข้างใน
    for (let i = 0; i < 5; i++) { const x = 7 + i * 3.4, y = 11.6 - (x - 3) * 0.33 - a * (x - 3) / 20; p.tri(x, y, x + 1, y + 2.6, x + 2, y - 0.6, WHITE); }   // ฟันบน
    p.rect(3, 14, 20, 8, WOOD[2]); p.rect(3, 14, 5, 8, WOOD[3]); p.rect(19, 14, 4, 8, WOOD[1]);                 // ตัวหีบ
    p.line(8, 16, 8, 21, WOOD[1]); p.line(13, 16, 13, 21, WOOD[1]); p.line(18, 16, 18, 21, WOOD[0]); p.line(4, 18, 6, 18, WOOD[4]);
    p.rect(3, 14, 20, 2, GOLDD[2]); p.line(3, 14, 21, 14, GOLDD[4]); p.rect(3, 21, 20, 1, GOLDD[1]);            // ขอบทองตัวหีบ
    p.rect(3, 14, 2, 8, GOLDD[3]); p.rect(21, 14, 2, 8, GOLDD[1]); p.px(3, 14, GOLDD[4]);
    for (let x = 6; x < 21; x += 3) p.tri(x, 14, x + 1, 11.4, x + 2, 14, WHITE);                                // ฟันล่าง
    p.beam(14, 12.5, 22, 12.5 + a, 2.6, MAW[2]); p.beam(22, 12.5 + a, 24, 18 + a, 2.4, MAW[3]); p.line(14, 12, 22, 12 + a, MAW[4]); p.px(24, 19 + a, MAW[4]); p.px(23, 15 + a, MAW[1]);   // ลิ้นยาว
    p.rect(11, 16, 4, 4, GOLDD[3]); p.line(11, 16, 14, 16, GOLDD[4]); p.rect(12, 17, 2, 2, K);                  // กลอน
  }],
  // ค้างคาวถ้ำยักษ์: ปีกยกเฟรม 0 ตีลงเฟรม 1 ขนม่วงน้ำตาล ตาแดง เขี้ยว
  cavebat: [32, 24, 2, (p, f) => {
    const b = f ? -1 : 1, cy = 12 + b;
    const wing = (s, R) => {                                                                                    // s = -1 ปีกซ้าย(ไกล), 1 ปีกขวา
      const X = x => 16 + s * x, sy = cy - 1;
      const pts = f ? [[3, sy], [9, sy - 2], [15, sy + 6], [12, sy + 5], [11, sy + 9], [8, sy + 5], [6, sy + 8], [4, sy + 3]]
                    : [[3, sy], [8, sy - 6], [15, sy - 11], [13, sy - 6], [14, sy - 2], [10, sy - 2], [9, sy + 2], [6, sy], [5, sy + 3]];
      p.poly(pts.map(([x, y]) => [X(x), y]), R[1]);
      const el = f ? [9, sy - 2] : [8, sy - 6], tip = f ? [15, sy + 6] : [15, sy - 11], m1 = f ? [11, sy + 9] : [14, sy - 2], m2 = f ? [6, sy + 8] : [9, sy + 2];
      p.poly([[X(3), sy], [X(el[0]), el[1]], [X(tip[0]), tip[1]], [X((el[0] + m1[0]) / 2 + 1), (el[1] + m1[1]) / 2]], R[2]);
      p.line(X(el[0]), el[1], X(m1[0]), m1[1], R[0]); p.line(X(el[0]), el[1], X(m2[0]), m2[1], R[0]);
      p.beam(X(3), sy, X(el[0]), el[1], 1.6, R[3]); p.line(X(el[0]), el[1], X(tip[0]), tip[1], R[3]); p.px(X(el[0]), el[1], R[4]); p.px(X(tip[0]), tip[1], WHITE);
    };
    wing(-1, [BATW[0], BATW[0], BATW[1], BATW[2], BATW[3]]); wing(1, BATW);
    p.ellipse(16, cy + 2, 4.4, 5, sh(BATF)); p.ellipse(16.5, cy + 3, 2.4, 3, BATF[3]); p.px(16, cy + 2, BATF[4]);   // ตัว ขนอก
    p.line(14, cy + 7, 14, cy + 8, BATF[1]); p.line(18, cy + 7, 18, cy + 8, BATF[1]); p.px(14, cy + 9, WHITE); p.px(18, cy + 9, WHITE);   // เท้าเล็บ
    p.ellipse(17, cy - 3, 4, 3.6, sh(BATF));                                                                    // หัว
    p.tri(13, cy - 4, 12, cy - 10, 16, cy - 6, BATF[2]); p.px(13, cy - 7, MAW[3]); p.tri(18, cy - 6, 21, cy - 10, 21, cy - 4, BATF[3]); p.px(20, cy - 7, MAW[3]);   // หูใหญ่
    p.rect(16, cy - 4, 5, 2, K); eye(p, 17, cy - 4, RED); eye(p, 20, cy - 4, RED);
    p.px(19, cy - 2, BATF[0]); p.rect(16, cy - 1, 5, 2, MAW[0]); p.px(17, cy - 1, WHITE); p.px(17, cy, WHITE); p.px(20, cy - 1, WHITE); p.px(20, cy, WHITE);   // ปาก เขี้ยว
  }],
  // สาวกมืด: คนสวมฮู้ดคลุมยาวแดงคล้ำ หน้ามืดเห็นแต่ตาเรือง ถือมีดโค้ง อักขระบนอก
  cultist: [22, 30, 2, (p, f) => {
    const a = f ? 1 : 0, b = f ? 1 : 0;
    p.rect(6 + a, 26, 4, 2, K); p.rect(12 - a, 26, 4, 2, hex("#2a1a1c")); p.line(12 - a, 26, 15 - a, 26, hex("#4a3030"));   // รองเท้า
    p.poly([[5, 11 + b], [15, 11 + b], [17, 26], [14, 25], [11, 27], [8, 25], [3 - a, 27]], ROBE[2]);          // ผ้าคลุม
    p.poly([[5, 11 + b], [8, 11 + b], [6, 25], [3 - a, 27]], ROBE[3]); p.poly([[13, 12 + b], [15, 11 + b], [17, 26], [14, 25]], ROBE[1]);
    p.line(9, 15 + b, 8, 25, ROBE[1]); p.line(12, 16 + b, 12, 26, ROBE[1]); p.line(5, 14 + b, 4, 24, ROBE[4]);
    p.rect(6, 18 + b, 10, 1, GOLDD[2]); p.px(6, 18 + b, GOLDD[4]); p.line(10, 19 + b, 9, 23 + b, GOLDD[1]);     // เชือกคาดเอว
    p.px(10, 13 + b, RUNE); p.px(9, 14 + b, RUNE); p.px(11, 14 + b, RUNE); p.px(10, 15 + b, RUNE); p.px(10, 16 + b, RUNE); p.light(10, 14 + b, RUNE, 0.5);   // อักขระบนอก
    limb(p, 6, 12 + b, 4, 18 + b, 3, ROBE); p.px(4, 20 + b, BONE[3]);                                          // แขนไกล
    p.ellipse(10.5, 6.5 + b, 5.4, 5.6, sh(ROBE));                                                              // ฮู้ด
    p.tri(6, 3 + b, 3, 8 + b, 7, 9 + b, ROBE[2]); p.px(10, 0.5 + b, ROBE[3]);
    p.ellipse(12, 7.5 + b, 3.4, 3.6, K); eye(p, 11, 7 + b, ORANGE); eye(p, 14, 7 + b, ORANGE);                  // หน้ามืด
    p.poly([[5, 11 + b], [16, 11 + b], [15, 13 + b], [6, 13 + b]], ROBE[3]); p.line(5, 11 + b, 15, 11 + b, ROBE[4]);   // ปกฮู้ด
    limb(p, 14, 13 + b, 18, 17 - a, 3, ROBE); p.rect(18, 16 - a, 2, 2, BONE[3]);                                // แขนถือมีด
    p.rect(18, 15 - a, 3, 1, GOLDD[3]);
    p.poly([[18.5, 15 - a], [20.5, 15 - a], [21.5, 10 - a], [20, 6 - a], [19.5, 10 - a]], STEEL[3]); p.line(20, 14 - a, 21, 10 - a, STEEL[4]); p.px(20, 7 - a, WHITE);   // มีดโค้ง
  }],
  // เห็ดพิษเดินได้: หมวกม่วงจุดขาว ขาสั้น หน้าบึ้งบนก้าน สปอร์เรือง
  fungus: [24, 26, 2, (p, f) => {
    const a = f ? 1 : 0, b = f ? 1 : 0;
    p.rect(7 + a, 21, 4, 3, STEM[1]); p.rect(6 + a, 23, 5, 1, STEM[0]); p.rect(13 - a, 21, 4, 3, STEM[2]); p.rect(13 - a, 23, 6, 1, STEM[1]);   // ขาสั้น
    p.ellipse(12, 17 + b, 5.2, 5.4, sh(STEM));                                                                  // ก้าน
    limb(p, 7, 16 + b, 4, 19 - a, 2, STEM); limb(p, 17, 16 + b, 21, 18 + a, 2, STEM);                           // แขนเล็ก
    p.ellipse(12, 9 + b, 10.6, 7.4, sh(CAP)); p.rect(1, 12 + b, 22, 5, [0, 0, 0, 0]);
  }],
};
