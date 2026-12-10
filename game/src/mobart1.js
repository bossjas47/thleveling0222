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
const STEM = ramp(["#5a4034", "#96785c", "#c8b088", "#ead8ac", "#fbf4d8"]);       // ก้านเห็ด
const STEMB = [STEM[2], STEM[2], STEM[3], STEM[3], STEM[4]];
const ORANGE = hex("#ffa02a"), RED = hex("#ff2a1e"), SPORE = hex("#b8ff6a"), RUNE = hex("#ff6a3a");

const VEIL = ramp(["#0a1019", "#172636", "#284256", "#40647c", "#78a4b4"]);       // ผ้าพรางเทาอมเขียวน้ำทะเล
const VEILD = [VEIL[0], VEIL[0], VEIL[1], VEIL[2], VEIL[3]];
const WISP = hex("#8ff0ff"), WISPD = hex("#3aa0c0");
export const ART = {
  // นักล่าพรางเงา: นักฆ่าผอมย่อตัวต่ำ ผ้าพรางเทาเขียว ฮู้ดแหลม หน้ากากดำเห็นแต่ตาฟ้าเรือง ผ้าพันคอยาวปลิวไปข้างหลัง มีดโค้งสองมือ ขาจางเป็นหมอก
  stalker: [30, 30, 2, (p, f) => {
    const a = f ? 1 : 0, b = f ? 1 : 0;
    p.poly([[9, 9 + b], [2 - a, 7 + b + a], [0, 10 + b], [4, 11 + b], [1 - a, 14 + b], [6, 13 + b], [10, 12 + b]], VEIL[1]);            // ผ้าพันคอปลิว
    p.line(9, 9 + b, 2 - a, 7 + b + a, VEIL[3]); p.line(4, 11 + b, 1 - a, 14 + b, VEIL[2]); p.px(0, 10 + b, WISPD); p.px(1 - a, 14 + b, WISPD);
    limb(p, 12, 14 + b, 7, 19 + b - a, 2.6, VEILD); p.poly([[7, 19 + b - a], [3, 17 + b - a], [1, 14 + b - a], [2, 18 + b - a], [5, 21 + b - a]], STEEL[2]); p.line(3, 17 + b - a, 1, 14 + b - a, STEEL[4]);   // แขนไกล มีดหงายหลัง
    for (const [x, y, c] of [[10, 27, 1], [12, 28, 0], [14, 27, 1], [16, 28, 0], [18, 27, 1], [20, 28, 0], [11, 29, 0], [15, 29, 0], [19, 29, 0], [9, 28, 0], [21, 27, 0]]) p.px(x + (c ? a : -a), y, c ? VEIL[2] : VEIL[1]);   // ปลายขาจางเป็นหมอก
    limb(p, 13, 20 + b, 10 + a, 26, 3, VEILD); limb(p, 16, 20 + b, 19 - a, 26, 3.2, VEIL);                                              // ขาย่อ
    p.poly([[10, 12 + b], [18, 11 + b], [20, 17 + b], [18, 22 + b], [12, 22 + b], [9, 18 + b]], VEIL[2]);                                // ลำตัวเอนไปข้างหน้า
    p.poly([[10, 12 + b], [13, 12 + b], [12, 22 + b], [9, 18 + b]], VEIL[3]); p.poly([[17, 12 + b], [18, 11 + b], [20, 17 + b], [18, 22 + b]], VEIL[1]);
    p.line(11, 17 + b, 19, 16 + b, VEIL[0]); p.line(11, 18 + b, 19, 17 + b, VEIL[4]); p.px(15, 17 + b, WISP); p.light(15, 17 + b, WISP, 0.5);   // สายคาดอก หัวเข็มขัดเรือง
    p.line(13, 13 + b, 12, 21 + b, VEIL[1]); p.line(16, 13 + b, 17, 21 + b, VEIL[1]);
    p.ellipse(16, 7.5 + b, 5, 5, sh(VEIL)); p.tri(11, 6 + b, 8, 1 + b + a, 14, 3 + b, VEIL[2]); p.line(11, 6 + b, 8, 1 + b + a, VEIL[4]);   // ฮู้ดแหลมลู่ไปข้างหลัง
    p.ellipse(17.5, 8.5 + b, 3.4, 3.2, K); p.line(15, 11 + b, 20, 11 + b, VEIL[0]);                                                      // หน้ากากดำ
    p.rect(16, 8 + b, 2, 1, WISP); p.px(20, 8 + b, WISP); p.light(17, 8 + b, WISP, 0.9); p.light(20, 8 + b, WISP, 0.7); p.px(15, 8 + b, WISPD);   // ตาเป็นขีดเรือง
    p.poly([[11, 11 + b], [21, 10 + b], [20, 13 + b], [11, 13 + b]], VEIL[3]); p.line(11, 11 + b, 20, 10 + b, VEIL[4]);                  // ปกคอ
    limb(p, 18, 14 + b, 23, 18 + b - a, 2.8, VEIL); p.rect(23, 17 + b - a, 2, 2, VEIL[4]);                                               // แขนใกล้ยื่นมีด
    p.beam(24.5, 17.5 + b - a, 27.5, 14 + b - a, 2.2, STEEL[2]); p.beam(27.5, 14 + b - a, 28.5, 9.5 + b - a, 1.6, STEEL[3]); p.line(25, 17 + b - a, 28, 13 + b - a, STEEL[4]); p.line(28, 13 + b - a, 29, 9 + b - a, WHITE); p.px(29, 8 + b - a, WISP); p.light(29, 8 + b - a, WISP, 0.7);   // มีดโค้ง ปลายเรือง
  }],
  // การ์กอยล์หิน: ปีศาจหินมีปีกนั่งยอง ตาเรืองส้ม ปีกร้าว
  gargoyle: [34, 34, 2, (p, f) => {
    const a = f ? 1 : 0, b = f ? 1 : 0;
    p.poly([[17, 14 + b], [16, 1 + a], [11, 4 + a], [13, 9 + a], [12, 14 + b]], STONE[0]); p.line(17, 14 + b, 16, 1 + a, STONE[1]); p.px(16, 1 + a, STONE[2]);   // ปีกไกล
    p.beam(10, 28, 4, 30, 2.4, STONE[1]); p.line(10, 27, 4, 29, STONE[2]); p.beam(4, 30, 2, 25 + a, 1.8, STONE[2]); p.tri(1.2, 25 + a, 2.5, 21 + a, 4, 25 + a, STONE[3]);   // หาง
    limb(p, 21, 17 + b, 26, 28, 3, STONED); p.rect(25, 29, 6, 2, STONE[1]); p.px(31, 30, BONE[2]); p.px(29, 30, BONE[2]);   // แขนไกล
    p.ellipse(16, 20 + b, 6, 6.6, sh(STONE));                                                                   // ลำตัวค่อม
    p.ellipse(18, 22 + b, 2.6, 3.4, STONE[1]); p.line(16, 20 + b, 20, 20 + b, STONE[0]); p.line(17, 23 + b, 20, 23 + b, STONE[0]);   // ท้องเป็นร่อง
    p.line(12, 17 + b, 14, 19 + b, STONE[0]); p.line(14, 19 + b, 13, 22 + b, STONE[0]);                         // รอยร้าว
    p.ellipse(13, 25.5, 5.6, 4.4, sh(STONE)); p.line(9, 29, 17, 29, STONE[0]); p.line(17, 23, 18.5, 27, STONE[0]);   // ต้นขาพับ
    p.rect(12, 29, 8, 2, STONE[2]); p.line(12, 29, 19, 29, STONE[3]); p.px(20, 30, WHITE); p.px(18, 30, WHITE); p.px(16, 30, WHITE);   // เท้า กรงเล็บ
    limb(p, 19.5, 16 + b, 22, 28, 3.6, STONE); p.line(21.5, 18 + b, 23.5, 27, STONE[0]);                        // แขนใกล้ยันพื้น
    p.rect(21, 29, 6, 2, STONE[3]); p.line(21, 29, 26, 29, STONE[4]); p.px(27, 30, WHITE); p.px(25, 30, WHITE); p.px(23, 30, WHITE);
    p.ellipse(18, 15 + b, 3.4, 3, sh(STONE));                                                                   // หัวไหล่
    p.poly([[19, 13 + b], [24, 12 + b], [24, 16 + b], [20, 16 + b]], STONE[1]);                                 // คอ
    p.ellipse(23, 10 + b, 4.8, 4.4, sh(STONE));                                                                 // หัว
    p.poly([[25, 9 + b], [31, 11 + b], [31.5, 13 + b], [25, 13 + b]], STONE[3]); p.line(25, 9 + b, 30, 11 + b, STONE[4]); p.px(30, 11 + b, K);   // ปากบน
    p.poly([[23, 13 + b], [30, 13 + b], [29, 16 + b + a], [24, 16 + b]], STONE[1]); p.rect(24, 13 + b, 6, 1, K);   // กรามล่างอ้า
    p.px(26, 13 + b, WHITE); p.px(28, 13 + b, WHITE); p.px(30, 13 + b, WHITE); p.px(27, 14 + b + a, WHITE);
    p.poly([[20, 7 + b], [17, 1 + b], [15, 2 + b], [18, 9 + b]], STONE[2]); p.line(19.5, 7 + b, 16.5, 2 + b, STONE[4]);   // เขา
    p.poly([[24, 6 + b], [26, 1 + b], [28, 2 + b], [26.5, 7 + b]], STONE[3]); p.line(24.5, 6 + b, 26, 2 + b, STONE[4]);
    p.tri(19, 10 + b, 15, 9 + b, 19.5, 12.5 + b, STONE[1]); p.line(19, 10 + b, 16, 9 + b, STONE[3]);            // หูแหลม
    p.rect(23, 9 + b, 4, 2, K); eye(p, 24, 9 + b, ORANGE); eye(p, 26, 9 + b, ORANGE); p.line(22, 7.5 + b, 27, 8.5 + b, STONE[0]);
    const S = [14, 15 + b], W0 = [8, 2 + a], T1 = [1, 4 + a * 2], T2 = [1, 12 + a * 2], T3 = [4, 19 + a];      // ปีกใกล้
    p.poly([S, W0, T1, [4, 8 + a * 2], T2, [5, 14 + a], T3, [8, 17 + b], [11, 21 + b]], STONE[1]);
    p.poly([S, W0, T1, [4, 8 + a * 2], [9, 9 + a]], STONE[2]);
    p.line(W0[0], W0[1], T1[0], T1[1], STONE[3]); p.line(W0[0], W0[1], T2[0], T2[1], STONE[3]); p.line(W0[0], W0[1], T3[0], T3[1], STONE[3]);
    p.beam(S[0], S[1], W0[0], W0[1], 2.2, STONE[3]); p.line(S[0] - 1, S[1] - 1, W0[0] - 1, W0[1], STONE[4]); p.px(W0[0], W0[1] - 1, WHITE);
    p.line(S[0] + 1, S[1] + 1, 12, 21 + b, STONE[0]);
    p.line(9, 11 + a, 7, 14 + a, STONE[0]); p.line(7, 14 + a, 8, 16 + a, STONE[0]); p.px(6, 13 + a, STONE[0]); p.line(4, 6 + a * 2, 5, 9 + a * 2, STONE[0]); p.px(10, 18 + b, K); p.px(3, 12 + a * 2, K);   // รอยร้าวบนปีก
  }],
  // หีบกินคน: หีบสมบัติฝาอ้ามีฟัน ลิ้นยาว ขอบทอง ตาข้างใน
  mimic: [26, 26, 2, (p, f) => {
    const a = f ? 0 : -1, ey = x => 15 - (x - 3) * (0.47 + a * 0.06);                                            // เส้นขอบล่างของฝา
    p.poly([[3, 15], [1, 11], [4, 6 - a * 0.5], [12, 2 - a], [20, 1 - a], [24, 4 - a], [22, ey(22)]], WOOD[2]);   // ฝาหีบ
    p.poly([[1, 11], [4, 6 - a * 0.5], [12, 2 - a], [20, 1 - a], [21, 3 - a], [13, 4 - a], [6, 8 - a * 0.5], [3, 12]], WOOD[3]); p.line(4, 6 - a * 0.5, 12, 2 - a, WOOD[4]); p.line(12, 2 - a, 19, 1 - a, WOOD[4]);
    p.poly([[20, 1 - a], [24, 4 - a], [22, ey(22)], [19, ey(19) - 1]], WOOD[1]);
    for (const x of [8, 15]) { p.beam(x, ey(x), x - 2.4, ey(x) - 5.6, 1.5, GOLDD[2]); p.px(x - 3, ey(x) - 6, GOLDD[4]); }   // แถบทองบนฝา
    p.beam(3, 14.5, 22, ey(22) - 0.5, 1.8, GOLDD[3]); p.line(3, 14, 21, ey(21) - 1, GOLDD[4]); p.px(22, ey(22) - 1, WHITE);   // ขอบทองฝา
    p.poly([[3, 15.5], [22, ey(22) + 0.5], [23, 9], [22, 17], [3, 17]], MAW[0]);                                // ในปาก
    p.poly([[8, 15], [21, 9 - a], [21, 17], [8, 17]], MAW[1]);
    p.circle(10.5, 13.5, 2.2, WHITE); p.rect(10, 13, 2, 2, RED); p.px(11, 13, K); p.px(10, 14, hex("#8a0c10"));   // ตาข้างใน
    for (let x = 13.5; x < 22; x += 3) { const y = ey(x) + 0.6; p.tri(x, y, x + 1, y + 3.2, x + 2.2, y - 1, WHITE); p.px(x + 1, y + 0.5, BONE[2]); }   // ฟันบน
    p.rect(3, 16, 20, 8, WOOD[2]); p.rect(3, 16, 5, 8, WOOD[3]); p.rect(19, 16, 4, 8, WOOD[1]);                 // ตัวหีบ
    p.line(8, 18, 8, 23, WOOD[1]); p.line(13, 18, 13, 23, WOOD[1]); p.line(18, 18, 18, 23, WOOD[0]); p.line(5, 20, 7, 20, WOOD[4]);
    p.rect(3, 16, 20, 2, GOLDD[2]); p.line(3, 16, 21, 16, GOLDD[4]); p.rect(3, 23, 20, 1, GOLDD[1]);            // ขอบทองตัวหีบ
    p.rect(3, 16, 2, 8, GOLDD[3]); p.rect(21, 16, 2, 8, GOLDD[1]); p.px(3, 16, WHITE);
    for (const x of [5.5, 13.5]) { p.tri(x, 16.5, x + 1, 13, x + 2, 16.5, WHITE); p.px(x + 1, 16, BONE[2]); }   // ฟันล่าง
    p.beam(17, 15.5, 23, 14.5 + a, 2.8, MAW[2]); p.beam(23, 14.5 + a, 23.6, 20 + a, 2.2, MAW[3]); p.line(17, 14.5, 23, 13.5 + a, MAW[4]); p.px(23, 21 + a, MAW[4]); p.line(22, 16 + a, 22, 19 + a, MAW[1]);   // ลิ้นยาว
    p.px(24, 23 - a, hex("#9adcf0"));                                                                               // น้ำลายหยด
    p.rect(11, 18, 4, 4, GOLDD[3]); p.line(11, 18, 14, 18, GOLDD[4]); p.rect(12, 19, 2, 2, K);                  // กลอน
  }],
  // ค้างคาวถ้ำยักษ์: ปีกยกเฟรม 0 ตีลงเฟรม 1 ขนม่วงน้ำตาล ตาแดง เขี้ยว
  cavebat: [32, 24, 2, (p, f) => {
    const b = f ? -1 : 1, cy = 12 + b;
    const wing = (s, R) => {                                                                                    // s = -1 ปีกซ้าย(ไกล), 1 ปีกขวา
      const X = x => 16 + s * x, sy = cy - 1;
      const pts = f ? [[3, sy], [9, sy - 2], [14, sy + 6], [12, sy + 5], [11, sy + 9], [8, sy + 5], [6, sy + 8], [4, sy + 3]]
                    : [[3, sy], [8, sy - 6], [14, sy - 11], [13, sy - 6], [14, sy - 2], [10, sy - 2], [9, sy + 2], [6, sy], [5, sy + 3]];
      p.poly(pts.map(([x, y]) => [X(x), y]), R[1]);
      const el = f ? [9, sy - 2] : [8, sy - 6], tip = f ? [14, sy + 6] : [14, sy - 11], m1 = f ? [11, sy + 9] : [14, sy - 2], m2 = f ? [6, sy + 8] : [9, sy + 2];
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
    p.px(19, cy - 2, BATF[0]); p.px(16, cy - 6, BATF[4]); p.px(17, cy - 6, BATF[4]); p.rect(16, cy - 1, 5, 2, MAW[0]); p.px(17, cy - 1, WHITE); p.px(17, cy, WHITE); p.px(20, cy - 1, WHITE); p.px(20, cy, WHITE);   // ปาก เขี้ยว
  }],
  // สาวกมืด: คนสวมฮู้ดคลุมยาวแดงคล้ำ หน้ามืดเห็นแต่ตาเรือง ถือมีดโค้ง อักขระบนอก
  cultist: [24, 30, 2, (p, f) => {
    const a = f ? 1 : 0, b = f ? 1 : 0;
    p.rect(6 + a, 26, 4, 2, K); p.rect(12 - a, 26, 4, 2, hex("#2a1a1c")); p.line(12 - a, 26, 15 - a, 26, hex("#4a3030"));   // รองเท้า
    p.poly([[5, 11 + b], [15, 11 + b], [17, 26], [14, 25], [11, 27], [8, 25], [3 - a, 27]], ROBE[2]);          // ผ้าคลุม
    p.poly([[5, 11 + b], [8, 11 + b], [6, 25], [3 - a, 27]], ROBE[3]); p.poly([[13, 12 + b], [15, 11 + b], [17, 26], [14, 25]], ROBE[1]);
    p.line(9, 15 + b, 8, 25, ROBE[1]); p.line(12, 16 + b, 12, 26, ROBE[1]); p.line(5, 14 + b, 4, 24, ROBE[4]);
    p.rect(6, 18 + b, 10, 1, GOLDD[2]); p.px(6, 18 + b, GOLDD[4]); p.line(10, 19 + b, 9, 23 + b, GOLDD[1]);     // เชือกคาดเอว
p.line(8, 16 + b, 12, 16 + b, RUNE); p.line(8, 16 + b, 10, 13 + b, RUNE); p.line(12, 16 + b, 10, 13 + b, RUNE); p.px(10, 15 + b, hex("#ffd0a0")); p.light(10, 15 + b, RUNE, 0.6);   // อักขระบนอก
    limb(p, 6, 12 + b, 4, 18 + b, 3, ROBE); p.px(4, 20 + b, BONE[3]);                                          // แขนไกล
    p.ellipse(10.5, 6.5 + b, 5.4, 5.6, sh(ROBE));                                                              // ฮู้ด
    p.tri(6, 3 + b, 3, 8 + b, 7, 9 + b, ROBE[2]);
    p.ellipse(12, 7.5 + b, 3.4, 3.6, K); eye(p, 11, 7 + b, ORANGE); eye(p, 14, 7 + b, ORANGE);                  // หน้ามืด
    p.poly([[5, 11 + b], [16, 11 + b], [15, 13 + b], [6, 13 + b]], ROBE[3]); p.line(5, 11 + b, 15, 11 + b, ROBE[4]);   // ปกฮู้ด
    limb(p, 14, 13 + b, 18, 17 - a, 3, ROBE); p.rect(18, 16 - a, 2, 2, BONE[3]);                                // แขนถือมีด
    p.rect(18, 15 - a, 3, 1, GOLDD[3]);
    p.poly([[18.5, 15 - a], [20.5, 15 - a], [21.6, 10 - a], [22.5, 5 - a], [20, 8 - a], [19, 11 - a]], STEEL[3]); p.line(19, 14 - a, 19.5, 10 - a, STEEL[4]); p.line(19.5, 10 - a, 21, 7 - a, STEEL[4]); p.px(22, 5 - a, WHITE); p.line(20.5, 14 - a, 21.5, 10 - a, STEEL[1]);   // มีดโค้ง
  }],
  // เห็ดพิษเดินได้: หมวกม่วงจุดขาว ขาสั้น หน้าบึ้งบนก้าน สปอร์เรือง
  fungus: [24, 26, 2, (p, f) => {
    const a = f ? 1 : 0, b = f ? 1 : 0;
    p.rect(7 + a, 21, 4, 3, STEM[1]); p.rect(6 + a, 23, 5, 1, STEM[0]); p.rect(13 - a, 21, 4, 3, STEM[2]); p.rect(13 - a, 23, 6, 1, STEM[1]);   // ขาสั้น
    p.ellipse(12, 17 + b, 6, 5.4, sh(STEMB));                                                                  // ก้าน
    p.beam(7, 17 + b, 4, 20 - a, 2, STEM[2]); p.rect(3, 20 - a, 2, 2, STEM[3]); p.beam(18, 18 + b, 20, 19 + a, 2, STEM[2]); p.rect(20, 19 + a, 2, 2, STEM[4]);                           // แขนเล็ก
    const cs = sh(CAP), cyy = 10 + b;
    p.ellipse(12, cyy, 10.8, 8.6, (d, an) => d * Math.sin(an) > 0.3 ? 0 : cs(d, an));                              // หมวกเห็ดทรงโดม
    p.line(2, cyy + 2, 21, cyy + 2, CAP[0]); p.line(4, cyy + 3, 20, cyy + 3, STEM[1]); for (let x = 5; x < 20; x += 2) p.px(x, cyy + 3, STEM[0]);   // ครีบใต้หมวก
    p.ellipse(7, cyy - 4, 2.2, 1.6, STEM[4]); p.ellipse(14, cyy - 6, 1.6, 1.2, STEM[4]); p.ellipse(17.5, cyy - 2, 1.8, 1.4, STEM[3]); p.rect(3, cyy - 1, 2, 2, STEM[3]); p.px(11, cyy - 1, STEM[3]); p.px(12, cyy, STEM[3]); p.px(21, cyy, STEM[2]);   // จุดขาว
    p.line(9, cyy + 5, 11, cyy + 6, STEM[0]); p.line(14, cyy + 6, 16, cyy + 5, STEM[0]);                        // คิ้วขมวด
    p.rect(10, cyy + 7, 2, 2, K); p.rect(14, cyy + 7, 2, 2, K); p.px(11, cyy + 7, RED); p.px(15, cyy + 7, RED);   // ตา
    p.line(11, cyy + 10, 14, cyy + 10, K); p.px(10, cyy + 11, K); p.px(15, cyy + 11, K);                        // ปากบึ้ง
    for (const [x, y] of f ? [[2, 4], [22, 6], [19, 1]] : [[1, 6], [22, 3], [20, 1]]) { p.px(x, y, SPORE); p.light(x, y, SPORE, 0.6); p.light(x + 1, y, SPORE, 0.25); p.light(x, y + 1, SPORE, 0.25); }   // สปอร์
  }],
};
