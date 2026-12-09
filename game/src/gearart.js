// รูปร่างของอาวุธ เกราะ เครื่องราง: ไอคอน 16×16 และภาพอาวุธในมือ สีตามขั้นวัสดุ วาดด้วยโค้ด
import { hex } from "./grade.js";
import { paint } from "./art.js";

// สีวัสดุ 10 ขั้น: ไม้ สำริด เหล็ก เหล็กกล้า เงิน ทอง มิธริล เพชร เกล็ดมังกร เทพประทาน
const MAT = ["#9a6a3a", "#c08a4a", "#7f8c9c", "#a8bccc", "#dfe8ee", "#e8c44a", "#5fd8cc", "#8ec8ff", "#d8553c", "#fff0a8"];
const RAR = ["#b8b2a0", "#7fc0ff", "#c79bff", "#ffb23a", "#ff5ad0"];
const shade = (c, f) => "#" + [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(c.slice(i, i + 2), 16) * f))).toString(16).padStart(2, "0")).join("");
const pal = c => ({ m: hex(c), l: hex(shade(c, 1.35)), d: hex(shade(c, 0.6)) });
const K = hex("#14120c"), WOOD = hex("#7a5230"), WOOD2 = hex("#4e3018"), GOLD = hex("#e8c44a"), STR = hex("#f4f0e0");

// ไอคอน 16×16 ตามประเภท (ลำดับเดียวกับ WTYPES ใน config.js)
const ICON = [
  (p, c) => { p.line(4, 13, 12, 3, K); p.line(5, 13, 13, 3, K); p.line(5, 12, 12, 3, c.m); p.line(4, 12, 11, 3, c.l); p.px(13, 2, c.l); p.line(3, 9, 7, 13, GOLD); p.rect(2, 13, 2, 2, WOOD2); },                        // ดาบ
  (p, c) => { p.line(4, 14, 11, 3, WOOD); p.line(5, 14, 12, 3, WOOD2); p.poly([[8, 2], [13, 1], [15, 5], [13, 9], [10, 7]], K); p.poly([[9, 3], [13, 2], [14, 5], [12, 8], [10, 6]], c.m); p.line(9, 3, 13, 2, c.l); p.line(13, 7, 14, 5, c.d); },   // ขวาน
  (p, c) => { p.line(2, 14, 11, 5, WOOD); p.line(3, 14, 11, 6, WOOD2); p.poly([[10, 6], [10, 3], [14, 1], [13, 6]], K); p.poly([[11, 5], [11, 3], [13, 2], [12, 5]], c.m); p.px(13, 2, c.l); p.px(8, 8, c.d); p.px(7, 9, c.d); },             // หอก
  (p, c) => { p.arc(3, 8, 8, 1.6, -1.2, 1.2, K); p.arc(3, 8, 7, 1.4, -1.15, 1.15, c.m); p.line(6, 1, 6, 15, STR); p.line(3, 8, 13, 8, WOOD); p.px(14, 8, c.l); p.px(13, 7, c.d); p.px(13, 9, c.d); },                                        // ธนู
  (p, c) => { p.line(4, 14, 10, 6, WOOD); p.line(5, 14, 11, 6, WOOD2); p.circle(11, 4, 3.6, K); p.circle(11, 4, 2.7, c.m); p.px(10, 3, c.l); p.px(12, 5, c.d); p.px(8, 8, GOLD); p.px(9, 7, GOLD); },                                    // คทา
  (p, c) => { p.poly([[3, 3], [6, 2], [8, 4], [10, 2], [13, 3], [14, 7], [12, 8], [12, 14], [4, 14], [4, 8], [2, 7]], K); p.poly([[4, 4], [6, 3], [8, 5], [10, 3], [12, 4], [13, 6], [11, 7], [11, 13], [5, 13], [5, 7], [3, 6]], c.m); p.line(8, 6, 8, 12, c.d); p.rect(5, 10, 6, 1, WOOD2); p.px(5, 4, c.l); p.px(6, 4, c.l); },   // เกราะหนัง
  (p, c) => { p.poly([[2, 3], [6, 2], [8, 3], [10, 2], [14, 3], [14, 8], [12, 9], [12, 14], [4, 14], [4, 9], [2, 8]], K); p.poly([[3, 4], [6, 3], [8, 4], [10, 3], [13, 4], [13, 7], [11, 8], [11, 13], [5, 13], [5, 8], [3, 7]], c.m); p.rect(5, 5, 6, 1, c.l); p.rect(5, 9, 6, 1, c.d); p.rect(5, 11, 6, 1, c.d); p.rect(7, 6, 2, 3, c.l); p.px(3, 4, c.l); p.px(12, 4, c.l); },   // เกราะเหล็ก
  (p, c) => { p.circle(8, 10, 5, K); p.circle(8, 10, 4.2, c.m); p.circle(8, 10, 2.4, K); p.circle(8, 10, 1.6, 0); p.poly([[6, 5], [8, 2], [10, 5], [8, 7]], K); p.poly([[7, 5], [8, 3], [9, 5], [8, 6]], c.l); p.px(5, 8, c.l); p.px(11, 12, c.d); },   // แหวน
  (p, c) => { p.arc(8, 3, 5.5, 1.2, 0.3, 2.84, GOLD); p.poly([[8, 7], [12, 10], [8, 15], [4, 10]], K); p.poly([[8, 8], [11, 10], [8, 14], [5, 10]], c.m); p.poly([[8, 8], [8, 14], [5, 10]], c.l); p.px(9, 11, c.d); p.px(8, 6, GOLD); },         // สร้อย
];
ICON.push(
  (p, c) => { p.poly([[3, 12], [3, 6], [6, 3], [10, 3], [13, 6], [13, 12], [10, 12], [10, 9], [6, 9], [6, 12]], K); p.poly([[4, 11], [4, 7], [6, 4], [10, 4], [12, 7], [12, 11], [11, 11], [11, 8], [5, 8], [5, 11]], c.m); p.line(6, 4, 10, 4, c.l); p.line(8, 1, 8, 3, GOLD); p.px(12, 9, c.d); p.px(4, 9, c.d); },   // หมวก
  (p, c) => { p.poly([[4, 14], [4, 7], [5, 3], [7, 3], [7, 6], [8, 2], [10, 2], [10, 6], [11, 4], [13, 5], [12, 10], [12, 14]], K); p.poly([[5, 13], [5, 8], [6, 4], [6, 8], [8, 7], [9, 3], [9, 8], [11, 6], [12, 6], [11, 10], [11, 13]], c.m); p.rect(5, 11, 7, 1, c.d); p.px(6, 5, c.l); p.px(9, 4, c.l); },   // ถุงมือ
  (p, c) => { p.poly([[4, 2], [9, 2], [9, 9], [14, 11], [14, 14], [4, 14]], K); p.poly([[5, 3], [8, 3], [8, 10], [13, 12], [13, 13], [5, 13]], c.m); p.line(5, 3, 5, 12, c.l); p.rect(5, 13, 9, 1, WOOD2); p.rect(5, 5, 3, 1, c.d); },   // รองเท้า
);
// เครื่องยิงหิน 2 จังหวะ (ภาพหน่วยที่เดินไปกับกองทัพ)
export function catapultArt() {
  const W = 30, H = 24, T1 = hex("#8a5c34"), T2 = hex("#5c3a1e"), S1 = hex("#9aa0a8"), S2 = hex("#6a7078");
  const img = paint(W * 2, H, p => { for (let f = 0; f < 2; f++) { const o = f * W;
    p.rect(o + 4, 15, 22, 4, K); p.rect(o + 5, 16, 20, 2, T1); p.line(o + 8, 15, o + 13, 7, K); p.line(o + 9, 15, o + 14, 7, T2); p.line(o + 20, 15, o + 15, 7, K); p.line(o + 19, 15, o + 14, 7, T2);
    if (f) { p.line(o + 14, 8, o + 25, 3, K); p.line(o + 14, 7, o + 25, 2, T1); p.circle(o + 26, 2, 2, K); p.circle(o + 26, 2, 1, S1); }
    else { p.line(o + 14, 8, o + 4, 5, K); p.line(o + 14, 7, o + 4, 4, T1); p.circle(o + 3, 4, 2.5, K); p.circle(o + 3, 4, 1.6, S1); p.px(o + 3, 3, S2); }
    p.circle(o + 8, 20, 3.4, K); p.circle(o + 8, 20, 2.4, T2); p.px(o + 8, 20, GOLD); p.circle(o + 22, 20, 3.4, K); p.circle(o + 22, 20, 2.4, T2); p.px(o + 22, 20, GOLD); } });
  return { img, white: img, shadow: img, w: W, h: H };
}
const SLOT_ICON = { weapon: 0, armor: 6, charm: 8, helm: 9, gloves: 10, boots: 11 };
const icons = {};
// รูปไอคอนของของชิ้นหนึ่ง: ของคราฟใช้ประเภทและสีวัสดุ ของที่ตกจากสัตว์ประหลาดใช้รูปตามช่องและสีความหายาก
export function gearIconURL(it) {
  const crafted = Number.isInteger(it.craft), t = crafted ? Math.floor(it.craft / 10) : SLOT_ICON[it.slot] ?? 0, col = crafted ? MAT[it.craft % 10] : RAR[it.q] || RAR[0], key = t + col;
  if (!icons[key]) icons[key] = paint(16, 16, p => ICON[t](p, pal(col))).toDataURL();
  return icons[key];
}
export const gearIc = (it, size = 28) => `<img class="gi" src="${gearIconURL(it)}" width="${size}" height="${size}" alt="">`;

// ภาพอาวุธในมือของร่างที่สิง (ด้ามอยู่ล่าง ปลายชี้ขึ้น) เฉพาะอาวุธคราฟ
const HELD = [
  [7, 18, (p, c) => { p.rect(2, 0, 3, 13, K); p.rect(3, 0, 1, 13, c.m); p.rect(2, 1, 1, 12, c.l); p.px(3, 0, c.l); p.rect(1, 13, 5, 1, GOLD); p.rect(3, 14, 1, 3, WOOD2); p.px(3, 17, GOLD); }],
  [9, 20, (p, c) => { p.rect(4, 2, 1, 18, WOOD); p.poly([[5, 1], [8, 0], [8, 9], [5, 8]], K); p.poly([[5, 2], [7, 1], [7, 8], [5, 7]], c.m); p.line(7, 1, 7, 8, c.l); p.poly([[3, 2], [0, 3], [0, 6], [3, 7]], K); p.rect(1, 4, 2, 2, c.d); }],
  [5, 26, (p, c) => { p.rect(2, 6, 1, 20, WOOD); p.poly([[2, 0], [4, 4], [2, 7], [0, 4]], K); p.rect(2, 1, 1, 5, c.m); p.px(1, 4, c.l); p.px(3, 4, c.d); p.px(2, 8, GOLD); }],
  [9, 19, (p, c) => { p.arc(0, 9.5, 8, 1.6, -1.25, 1.25, c.m); p.arc(0, 9.5, 7, 1, -1.2, 1.2, c.d); p.line(3, 1.5, 3, 17.5, STR); p.px(7, 9, c.l); p.px(7, 10, c.l); }],
  [7, 22, (p, c) => { p.rect(3, 6, 1, 16, WOOD); p.circle(3.5, 3.5, 3.2, K); p.circle(3.5, 3.5, 2.4, c.m); p.px(3, 2, c.l); p.px(4, 4, c.d); p.px(2, 6, GOLD); p.px(4, 6, GOLD); }],
];
const held = {};
export function heldSprite(it) {
  if (!it || !Number.isInteger(it.craft) || it.craft >= 50) return null;
  if (!held[it.craft]) { const [w, h, fn] = HELD[Math.floor(it.craft / 10)]; held[it.craft] = paint(w, h, p => fn(p, pal(MAT[it.craft % 10]))); }
  return held[it.craft];
}

// ภาพอาคารแนวหน้า: หอคอยป้องกัน โรงเครื่องยิงหิน เมืองรอง (สีธงตามประเทศ) และธงจุดยุทธศาสตร์ ปากถ้ำดันเจี้ยน
const ST = ["#3c3f48", "#5c606c", "#80848f", "#a6aab4", "#c8ccd4"].map(hex), ROOF = ["#5a1c12", "#8a3020", "#b84a2c", "#d86a40"].map(hex), TIM = ["#3a2412", "#5e3b24", "#8a5a34", "#b07c48"].map(hex);
const frontCache = {};
export function frontierArt(kind, color) {
  const key = kind + color; if (frontCache[key]) return frontCache[key];
  const F = hex(color), FD = hex(shade(color, 0.6));
  const draw = {
    tavern: [36, 36, p => { p.rect(3, 16, 30, 19, K); p.rect(4, 17, 28, 17, TIM[3]); p.rect(4, 17, 28, 2, TIM[1]); for (const x of [4, 13, 22, 31]) p.rect(x, 17, 1, 17, TIM[0]); p.poly([[0, 17], [18, 3], [36, 17]], K); p.poly([[3, 16], [18, 5], [33, 16]], ROOF[1]); p.poly([[3, 16], [18, 5], [18, 16]], ROOF[2]);
      p.rect(15, 24, 6, 10, K); p.rect(16, 25, 4, 9, TIM[1]); p.rect(6, 22, 6, 6, K); p.rect(7, 23, 4, 4, GOLD); p.rect(24, 22, 6, 6, K); p.rect(25, 23, 4, 4, GOLD); p.rect(26, 6, 3, 8, K); p.rect(27, 4, 1, 3, ST[3]);
      p.rect(31, 19, 5, 1, K); p.rect(31, 20, 5, 6, K); p.rect(32, 21, 3, 4, F); p.px(33, 22, GOLD); }],
    granary: [32, 40, p => { p.rect(6, 14, 20, 25, K); p.rect(7, 15, 18, 23, hex("#d8b070")); p.rect(7, 15, 4, 23, hex("#f0d090")); p.rect(21, 15, 4, 23, hex("#a8824a")); for (let y = 19; y < 38; y += 5) p.rect(7, y, 18, 1, TIM[1]);
      p.poly([[3, 15], [16, 2], [29, 15]], K); p.poly([[6, 14], [16, 4], [26, 14]], hex("#c8a040")); p.poly([[6, 14], [16, 4], [16, 14]], hex("#e8c860")); p.rect(13, 28, 6, 10, K); p.rect(14, 29, 4, 9, TIM[1]); p.rect(14, 20, 4, 4, K); p.rect(15, 21, 2, 2, hex("#2a1c10"));
      p.rect(1, 33, 5, 6, K); p.rect(2, 34, 3, 4, hex("#e8d8a0")); p.rect(27, 35, 4, 4, K); p.rect(28, 36, 2, 2, hex("#e8d8a0")); }],
    sawmill: [40, 34, p => { p.rect(2, 14, 22, 19, K); p.rect(3, 15, 20, 17, TIM[2]); p.rect(3, 15, 20, 2, TIM[1]); for (const x of [8, 13, 18]) p.rect(x, 17, 1, 15, TIM[1]); p.poly([[0, 15], [13, 4], [26, 15]], K); p.poly([[3, 14], [13, 6], [23, 14]], TIM[0]); p.poly([[3, 14], [13, 6], [13, 14]], TIM[1]);
      p.rect(9, 23, 7, 9, K); p.rect(10, 24, 5, 8, hex("#2a1c10")); p.circle(31, 20, 6.5, K); p.circle(31, 20, 5.4, ST[3]); p.circle(31, 20, 3, ST[2]); p.circle(31, 20, 1.2, K); for (let a = 0; a < 8; a++) p.px(Math.round(31 + Math.cos(a * 0.785) * 6), Math.round(20 + Math.sin(a * 0.785) * 6), ST[4]);
      p.rect(25, 26, 14, 2, K); p.rect(26, 26, 12, 1, TIM[3]); for (const [x, y] of [[26, 29], [31, 29], [36, 29], [28, 31], [34, 31]]) { p.rect(x - 1, y, 5, 3, K); p.rect(x, y, 3, 2, TIM[2]); p.px(x + 1, y, hex("#e8c890")); } }],
    watch: [26, 50, p => { p.line(6, 49, 10, 18, K); p.line(7, 49, 11, 18, TIM[2]); p.line(20, 49, 16, 18, K); p.line(19, 49, 15, 18, TIM[1]); p.line(8, 40, 18, 30, TIM[1]); p.line(18, 40, 8, 30, TIM[1]); p.rect(8, 28, 11, 1, TIM[0]); p.rect(7, 40, 13, 1, TIM[0]);
      p.rect(5, 12, 16, 8, K); p.rect(6, 13, 14, 6, TIM[3]); p.rect(6, 13, 14, 2, TIM[2]); for (const x of [6, 10, 14, 18]) p.rect(x, 13, 1, 6, TIM[1]); p.poly([[3, 12], [13, 3], [23, 12]], K); p.poly([[5, 11], [13, 5], [21, 11]], ROOF[1]); p.poly([[5, 11], [13, 5], [13, 11]], ROOF[2]);
      p.rect(13, 0, 1, 5, K); p.poly([[14, 0], [20, 2], [14, 4]], F); p.rect(12, 14, 2, 3, hex("#e8b890")); }],
    dojo: [40, 34, p => { p.rect(1, 24, 38, 9, K); p.rect(2, 25, 36, 7, hex("#c8a878")); for (let x = 3; x < 38; x += 5) p.rect(x, 27 + (x % 2), 2, 1, hex("#a88858")); for (const x of [1, 10, 19, 28, 37]) { p.rect(x, 17, 2, 9, K); p.px(x, 18, TIM[2]); p.px(x + 1, 18, TIM[2]); } p.rect(1, 20, 38, 1, TIM[1]);
      p.rect(9, 12, 2, 14, K); p.rect(6, 15, 8, 2, K); p.rect(7, 15, 6, 1, hex("#d8b070")); p.rect(8, 9, 4, 4, K); p.rect(9, 10, 2, 2, hex("#d8b070")); p.rect(8, 17, 4, 6, hex("#d8b070")); p.px(9, 19, ROOF[2]); p.px(10, 19, ROOF[2]);
      p.rect(24, 12, 12, 2, K); p.rect(25, 12, 10, 1, TIM[2]); p.rect(25, 14, 1, 11, TIM[0]); p.rect(34, 14, 1, 11, TIM[0]); p.rect(28, 6, 1, 18, K); p.rect(28, 6, 1, 8, ST[4]); p.rect(31, 8, 1, 16, K); p.poly([[30, 8], [33, 8], [31, 4]], ST[4]);
      p.rect(19, 2, 1, 16, K); p.poly([[20, 2], [28, 5], [20, 8]], K); p.poly([[20, 3], [26, 5], [20, 7]], F); }],
    armory: [36, 36, p => { p.rect(3, 12, 30, 23, K); p.rect(4, 13, 28, 21, ST[2]); p.rect(4, 13, 4, 21, ST[3]); p.rect(28, 13, 4, 21, ST[1]); for (let y = 17; y < 33; y += 5) for (let x = 6 + (y % 2 ? 3 : 0); x < 30; x += 7) p.rect(x, y, 4, 1, ST[1]);
      for (const x of [2, 9, 16, 23, 30]) { p.rect(x, 7, 5, 6, K); p.rect(x + 1, 8, 3, 5, ST[3]); } p.rect(14, 24, 8, 11, K); p.rect(15, 25, 6, 10, TIM[1]); p.rect(15, 29, 6, 1, ST[1]);
      p.poly([[13, 14], [23, 14], [23, 19], [18, 23], [13, 19]], K); p.poly([[14, 15], [22, 15], [22, 19], [18, 22], [14, 19]], F); p.poly([[14, 15], [18, 15], [18, 22], [14, 19]], FD); p.line(6, 16, 11, 21, ST[4]); p.line(11, 16, 6, 21, ST[4]); p.line(25, 16, 30, 21, ST[4]); p.line(30, 16, 25, 21, ST[4]); }],
    bank: [38, 36, p => { p.rect(1, 31, 36, 4, K); p.rect(2, 32, 34, 2, ST[4]); p.rect(4, 14, 30, 18, K); p.rect(5, 15, 28, 16, ST[3]); for (const x of [6, 12, 24, 30]) { p.rect(x, 15, 4, 16, K); p.rect(x + 1, 15, 2, 16, ST[4]); p.px(x + 1, 16, hex("#ffffff")); }
      p.poly([[1, 15], [19, 3], [37, 15]], K); p.poly([[4, 14], [19, 5], [34, 14]], ST[4]); p.poly([[19, 5], [34, 14], [19, 14]], ST[3]); p.circle(19, 10, 3, K); p.circle(19, 10, 2.1, GOLD); p.px(19, 10, hex("#a87820"));
      p.rect(16, 21, 6, 10, K); p.rect(17, 22, 4, 9, hex("#3a2c14")); p.px(20, 26, GOLD); p.rect(0, 26, 1, 9, K); p.poly([[1, 26], [5, 27], [1, 29]], F); }],
    monument: [28, 48, p => { p.rect(3, 42, 22, 5, K); p.rect(4, 43, 20, 3, ST[3]); p.rect(6, 36, 16, 7, K); p.rect(7, 37, 14, 5, ST[4]); p.rect(7, 37, 4, 5, hex("#ffffff")); p.rect(9, 38, 10, 2, GOLD);
      p.poly([[9, 37], [11, 8], [14, 2], [17, 8], [19, 37]], K); p.poly([[10, 36], [12, 9], [14, 4], [14, 36]], ST[4]); p.poly([[14, 4], [16, 9], [18, 36], [14, 36]], ST[2]); p.px(14, 3, GOLD); p.rect(13, 14, 2, 2, F); p.rect(13, 20, 2, 2, F); p.rect(13, 26, 2, 2, F);
      p.rect(1, 40, 2, 3, hex("#5aa84a")); p.rect(25, 40, 2, 3, hex("#5aa84a")); p.px(1, 39, hex("#ff8aa0")); p.px(26, 39, hex("#ffd76a")); }],
    ranch: [40, 32, p => { p.rect(1, 22, 38, 9, K); p.rect(2, 23, 36, 7, hex("#7aa84a")); for (let x = 4; x < 37; x += 6) p.px(x, 25 + (x % 3), hex("#5a8a3a")); for (const x of [1, 10, 19, 28, 37]) { p.rect(x, 15, 2, 9, K); p.px(x, 16, TIM[2]); p.px(x + 1, 16, TIM[2]); } p.rect(1, 18, 38, 1, TIM[1]); p.rect(1, 21, 38, 1, TIM[1]);
      p.rect(3, 8, 12, 11, K); p.rect(4, 9, 10, 9, ROOF[1]); p.poly([[2, 9], [9, 3], [16, 9]], K); p.poly([[4, 8], [9, 5], [14, 8]], TIM[1]); p.rect(7, 13, 4, 5, K); p.rect(8, 14, 2, 4, hex("#2a1c10"));
      p.rect(20, 23, 9, 5, K); p.rect(21, 24, 7, 3, hex("#f0ece0")); p.rect(23, 24, 2, 2, hex("#3a2c20")); p.rect(28, 22, 4, 4, K); p.rect(29, 23, 2, 2, hex("#f0ece0")); p.px(21, 28, K); p.px(27, 28, K);
      p.rect(33, 26, 3, 3, K); p.px(34, 27, hex("#ffffff")); p.px(35, 25, ROOF[2]); p.rect(15, 27, 3, 3, K); p.px(16, 28, hex("#e8c860")); }],
    shaft: [36, 38, p => { p.rect(4, 24, 28, 13, K); p.rect(5, 25, 26, 11, ST[1]); p.rect(5, 25, 26, 2, ST[2]); p.rect(12, 27, 12, 10, K); p.rect(13, 28, 10, 9, hex("#0c0a10")); p.rect(13, 28, 10, 1, TIM[1]);
      for (const x of [8, 26]) { p.rect(x, 4, 3, 22, K); p.rect(x + 1, 5, 1, 20, TIM[2]); } p.rect(7, 3, 23, 3, K); p.rect(8, 4, 21, 1, TIM[3]); p.rect(15, 6, 7, 7, K); p.rect(16, 7, 5, 5, ST[3]); p.px(18, 9, K); p.rect(18, 13, 1, 15, hex("#b8b2a0"));
      p.rect(16, 27, 5, 4, K); p.rect(17, 28, 3, 2, TIM[3]); p.rect(26, 31, 8, 6, K); p.rect(27, 32, 6, 4, ST[0]); p.px(28, 33, hex("#e8c44a")); p.px(31, 34, hex("#7fd8ff")); p.px(29, 35, ST[3]); p.rect(2, 2, 5, 4, K); p.rect(3, 3, 3, 2, F); }],
    rift: [30, 40, p => { for (let y = 2; y < 38; y++) { const w = Math.round(Math.sqrt(Math.max(0, 1 - ((y - 20) / 18) ** 2)) * 12); p.rect(15 - w - 1, y, 2 * w + 2, 1, K); } for (let y = 3; y < 37; y++) { const w = Math.round(Math.sqrt(Math.max(0, 1 - ((y - 20) / 17) ** 2)) * 11); p.rect(15 - w, y, 2 * w, 1, FD); if (w > 3) p.rect(15 - w + 2, y, 2 * w - 4, 1, hex("#0a0814")); if (w > 5 && y % 5 === 0) p.rect(15 - w + 3, y, 3, 1, F); if (w > 5 && y % 7 === 3) p.rect(15 + w - 6, y, 3, 1, F); }
      p.rect(13, 16, 4, 8, F); p.rect(14, 18, 2, 4, hex("#ffffff")); p.px(15, 1, F); p.px(14, 39, F); }],
    pillar: [20, 40, p => { p.rect(4, 34, 12, 5, K); p.rect(5, 35, 10, 3, ST[1]); p.rect(6, 8, 8, 27, K); p.rect(7, 9, 6, 25, ST[3]); p.rect(7, 9, 2, 25, ST[4]); p.rect(11, 9, 2, 25, ST[2]); for (let y = 13; y < 32; y += 6) { p.rect(9, y, 2, 3, hex("#7fe0ff")); }
      p.rect(5, 5, 10, 4, K); p.rect(6, 6, 8, 2, ST[4]); p.rect(8, 0, 4, 6, K); p.rect(9, 1, 2, 4, hex("#bff4ff")); p.px(9, 1, hex("#ffffff")); }],
    hospital: [36, 36, p => { p.rect(3, 14, 30, 21, K); p.rect(4, 15, 28, 19, hex("#d8d2c0")); p.rect(4, 15, 28, 2, hex("#a8a290")); p.poly([[0, 15], [18, 3], [36, 15]], K); p.poly([[3, 14], [18, 5], [33, 14]], hex("#7a8a9a")); p.poly([[3, 14], [18, 5], [18, 14]], hex("#93a3b3"));
      p.rect(15, 24, 6, 10, K); p.rect(16, 25, 4, 9, TIM[1]); p.rect(6, 20, 6, 6, K); p.rect(7, 21, 4, 4, hex("#8fd0ff")); p.rect(24, 20, 6, 6, K); p.rect(25, 21, 4, 4, hex("#8fd0ff")); p.rect(16, 8, 4, 8, K); p.rect(14, 10, 8, 4, K); p.rect(17, 9, 2, 6, hex("#e0432e")); p.rect(15, 11, 6, 2, hex("#e0432e")); p.rect(1, 30, 4, 4, K); p.rect(2, 31, 2, 2, F); }],
    weaver: [36, 34, p => { p.rect(3, 14, 30, 19, K); p.rect(4, 15, 28, 17, TIM[3]); p.poly([[0, 15], [18, 3], [36, 15]], K); p.poly([[3, 14], [18, 5], [33, 14]], hex("#8a5aa8")); p.poly([[3, 14], [18, 5], [18, 14]], hex("#a878c8")); p.rect(15, 22, 6, 10, K); p.rect(16, 23, 4, 9, TIM[0]); for (const x of [6, 25]) { p.rect(x, 19, 6, 8, K); p.rect(x + 1, 20, 4, 6, hex("#e8e0d0")); p.rect(x + 1, 22, 4, 1, hex("#c85a5a")); p.rect(x + 1, 24, 4, 1, hex("#5a8ac8")); } p.rect(1, 30, 4, 3, K); p.rect(2, 31, 2, 1, F); }],
    winery: [36, 34, p => { p.rect(3, 14, 30, 19, K); p.rect(4, 15, 28, 17, ST[2]); p.rect(4, 15, 28, 2, ST[1]); p.poly([[0, 15], [18, 4], [36, 15]], K); p.poly([[3, 14], [18, 6], [33, 14]], ROOF[1]); p.poly([[3, 14], [18, 6], [18, 14]], ROOF[2]); p.rect(14, 22, 8, 10, K); p.rect(15, 23, 6, 9, hex("#2a1c10")); for (const x of [5, 25]) { p.rect(x, 24, 7, 8, K); p.rect(x + 1, 25, 5, 6, TIM[2]); p.rect(x + 1, 27, 5, 1, ST[0]); p.rect(x + 1, 29, 5, 1, ST[0]); } p.rect(16, 9, 4, 4, K); p.rect(17, 10, 2, 2, hex("#8a2a5a")); p.rect(1, 30, 3, 3, K); p.px(2, 31, F); }],
    jeweler: [34, 34, p => { p.rect(3, 13, 28, 20, K); p.rect(4, 14, 26, 18, hex("#d8d2c0")); p.rect(4, 14, 26, 2, hex("#a8a290")); p.poly([[0, 14], [17, 3], [34, 14]], K); p.poly([[3, 13], [17, 5], [31, 13]], hex("#2a6a8a")); p.poly([[3, 13], [17, 5], [17, 13]], hex("#3a8aaa")); p.rect(14, 22, 6, 10, K); p.rect(15, 23, 4, 9, TIM[1]); p.rect(6, 19, 6, 6, K); p.rect(7, 20, 4, 4, hex("#102030")); p.px(8, 21, hex("#7fd8ff")); p.px(10, 22, hex("#ff5a7a")); p.rect(22, 19, 6, 6, K); p.rect(23, 20, 4, 4, hex("#102030")); p.px(24, 22, hex("#ffe27a")); p.px(26, 21, hex("#8aff9a")); p.rect(15, 7, 4, 4, K); p.px(16, 8, hex("#7fd8ff")); p.px(17, 9, hex("#ffffff")); p.rect(1, 30, 3, 3, K); p.px(2, 31, F); }],
    academy: [34, 44, p => { p.rect(8, 16, 18, 27, K); p.rect(9, 17, 16, 25, hex("#5a5078")); p.rect(9, 17, 4, 25, hex("#7468a0")); p.rect(21, 17, 4, 25, hex("#40385a")); p.poly([[5, 17], [17, 1], [29, 17]], K); p.poly([[8, 16], [17, 4], [26, 16]], hex("#3a2a6a")); p.poly([[8, 16], [17, 4], [17, 16]], hex("#5a48a0")); p.rect(14, 32, 6, 10, K); p.rect(15, 33, 4, 9, hex("#201838")); for (const y of [20, 26]) { p.rect(15, y, 4, 4, K); p.rect(16, y + 1, 2, 2, hex("#bfa8ff")); } p.rect(16, 0, 2, 3, hex("#e8d8ff")); p.px(16, 0, hex("#ffffff")); p.rect(2, 38, 5, 5, K); p.rect(3, 39, 3, 3, F); p.rect(27, 38, 5, 5, K); p.rect(28, 39, 3, 3, hex("#bfa8ff")); }],
    ruin: [40, 34, p => { p.rect(2, 28, 36, 5, K); p.rect(3, 29, 34, 3, ST[1]); for (const [x, h] of [[5, 20], [13, 12], [24, 17], [32, 9]]) { p.rect(x - 1, 29 - h, 6, h + 1, K); p.rect(x, 30 - h, 4, h, ST[3]); p.rect(x, 30 - h, 1, h, ST[4]); p.rect(x + 3, 30 - h, 1, h, ST[2]); p.px(x + 1, 30 - h + 3, hex("#5a8a3a")); p.px(x + 2, 30 - h + 7, hex("#5a8a3a")); } p.rect(4, 8, 8, 3, K); p.rect(5, 9, 6, 1, ST[4]); p.rect(17, 24, 6, 5, K); p.rect(18, 25, 4, 3, F); p.px(19, 26, hex("#ffffff")); }],
    stable: [40, 34, p => { p.rect(3, 14, 34, 19, K); p.rect(4, 15, 32, 17, TIM[2]); p.rect(4, 15, 32, 2, TIM[1]); p.poly([[0, 15], [20, 3], [40, 15]], K); p.poly([[3, 14], [20, 5], [37, 14]], hex("#c8a040")); p.poly([[3, 14], [20, 5], [20, 14]], hex("#e8c860"));
      for (const x of [6, 17, 28]) { p.rect(x, 19, 8, 13, K); p.rect(x + 1, 20, 6, 12, hex("#2a1c10")); p.rect(x + 1, 26, 6, 1, TIM[3]); }
      p.rect(8, 21, 4, 5, hex("#8a5a34")); p.rect(9, 20, 2, 2, hex("#8a5a34")); p.px(9, 22, K); p.px(8, 20, hex("#3a2412")); p.rect(19, 21, 4, 5, hex("#d8d0c0")); p.rect(20, 20, 2, 2, hex("#d8d0c0")); p.px(20, 22, K);
      p.rect(18, 8, 4, 4, K); p.rect(19, 9, 2, 2, F); }],
    palisade: [16, 24, p => { for (const x of [0, 4, 8, 12]) { p.rect(x, 6, 4, 18, K); p.rect(x + 1, 7, 2, 16, ST[2]); p.px(x + 1, 7, ST[4]); p.px(x + 2, 12 + x % 5, ST[1]); } p.rect(0, 2, 5, 5, K); p.rect(1, 3, 3, 4, ST[3]); p.rect(11, 2, 5, 5, K); p.rect(12, 3, 3, 4, ST[3]); p.rect(0, 14, 16, 1, ST[1]); p.rect(0, 22, 16, 2, ST[0]); }],
    gate: [16, 26, p => { p.rect(0, 4, 16, 22, K); p.rect(1, 5, 14, 20, ST[2]); p.rect(1, 5, 3, 20, ST[3]); p.rect(12, 5, 3, 20, ST[3]); p.rect(3, 10, 10, 15, K); p.rect(4, 11, 8, 14, TIM[1]); p.rect(7, 11, 1, 14, TIM[0]); p.rect(4, 15, 8, 1, ST[1]); p.rect(4, 21, 8, 1, ST[1]); p.px(6, 18, hex("#ffd76a")); p.px(9, 18, hex("#ffd76a"));
      p.rect(0, 0, 4, 5, K); p.rect(1, 1, 2, 4, ST[3]); p.rect(6, 0, 4, 5, K); p.rect(7, 1, 2, 4, ST[3]); p.rect(12, 0, 4, 5, K); p.rect(13, 1, 2, 4, ST[3]); p.rect(6, 6, 4, 3, F); }],
    temple: [40, 44, p => { p.rect(4, 38, 32, 5, K); p.rect(5, 39, 30, 3, ST[3]); p.rect(7, 16, 26, 23, K); p.rect(8, 17, 24, 21, ST[4]); for (const x of [9, 15, 21, 27]) { p.rect(x, 17, 4, 21, K); p.rect(x + 1, 17, 2, 21, ST[3]); p.px(x + 1, 18, ST[4]); }
      p.poly([[3, 17], [20, 4], [37, 17]], K); p.poly([[6, 16], [20, 6], [34, 16]], ROOF[2]); p.poly([[6, 16], [20, 6], [20, 16]], ROOF[3]); p.circle(20, 12, 2.5, K); p.circle(20, 12, 1.6, hex("#ffd76a")); p.rect(17, 28, 6, 10, K); p.rect(18, 29, 4, 9, hex("#2a1c10"));
      p.rect(19, 0, 2, 6, K); p.rect(17, 2, 6, 2, K); p.px(19, 1, hex("#ffd76a")); p.px(20, 2, hex("#ffd76a")); p.rect(1, 30, 1, 9, K); p.poly([[2, 30], [7, 32], [2, 35]], F); }],
    port: [44, 40, p => { p.rect(0, 30, 44, 8, hex("#2f6f9f")); for (let x = 1; x < 44; x += 6) p.rect(x, 32 + (x % 4), 3, 1, hex("#7fc0e8")); p.rect(2, 26, 26, 4, K); p.rect(3, 27, 24, 2, TIM[2]); for (const x of [4, 12, 20, 26]) p.rect(x, 29, 2, 8, TIM[0]);
      p.rect(4, 12, 16, 15, K); p.rect(5, 13, 14, 13, TIM[3]); p.rect(5, 13, 3, 13, TIM[2]); p.poly([[2, 13], [12, 5], [22, 13]], K); p.poly([[4, 12], [12, 7], [20, 12]], ROOF[1]); p.rect(10, 19, 4, 7, K); p.rect(11, 20, 2, 6, hex("#ffd76a"));
      p.poly([[27, 30], [42, 30], [39, 36], [30, 36]], K); p.poly([[29, 31], [40, 31], [38, 35], [31, 35]], TIM[1]); p.rect(34, 10, 1, 21, K); p.poly([[35, 11], [43, 20], [35, 27]], K); p.poly([[35, 13], [41, 20], [35, 26]], F); p.poly([[35, 13], [38, 17], [35, 20]], FD); }],
    isle: [34, 26, p => { p.ellipse(17, 20, 16, 5, hex("#7fc0e8")); p.ellipse(17, 19, 13, 4, K); p.ellipse(17, 18, 12, 3.4, hex("#e8d8a0")); p.ellipse(15, 17, 7, 2, hex("#6aa84a")); p.line(20, 17, 23, 6, K); p.line(21, 17, 24, 6, TIM[2]); p.poly([[24, 6], [31, 5], [27, 9]], K); p.poly([[24, 6], [17, 4], [21, 9]], K); p.poly([[24, 6], [29, 6], [27, 8]], hex("#4a8a3a")); p.poly([[24, 6], [19, 5], [21, 8]], hex("#6aa84a")); p.rect(9, 13, 6, 5, K); p.rect(10, 14, 4, 3, TIM[2]); p.rect(10, 15, 4, 1, hex("#ffd76a")); p.px(12, 13, F); }],
    tower: [32, 52, p => { p.rect(9, 16, 14, 34, K); p.rect(10, 17, 12, 32, ST[2]); p.rect(10, 17, 3, 32, ST[3]); p.rect(19, 17, 3, 32, ST[1]); for (let y = 22; y < 48; y += 6) for (let x = 11 + (y % 12 ? 0 : 3); x < 21; x += 6) p.rect(x, y, 3, 1, ST[1]);
      p.rect(7, 11, 18, 6, K); p.rect(8, 12, 16, 4, ST[3]); for (const x of [7, 12, 17, 22]) { p.rect(x, 7, 4, 5, K); p.rect(x + 1, 8, 2, 4, ST[3]); } p.rect(14, 26, 4, 6, K); p.rect(15, 27, 2, 4, hex("#ffd76a")); p.rect(13, 42, 6, 8, K); p.rect(14, 43, 4, 7, TIM[1]);
      p.rect(15, 0, 1, 8, K); p.poly([[16, 0], [23, 2], [16, 5]], FD); p.poly([[16, 1], [21, 2], [16, 4]], F); }],
    siege: [44, 42, p => { p.rect(4, 22, 36, 18, K); p.rect(5, 23, 34, 16, TIM[1]); for (let x = 7; x < 38; x += 5) p.rect(x, 23, 1, 16, TIM[0]); p.poly([[2, 23], [22, 10], [42, 23]], K); p.poly([[5, 22], [22, 12], [39, 22]], ROOF[1]); p.poly([[5, 22], [22, 12], [22, 22]], ROOF[2]);
      p.rect(17, 28, 10, 12, K); p.rect(18, 29, 8, 11, hex("#1c1408")); p.line(8, 20, 34, 3, K); p.line(8, 19, 34, 2, TIM[3]); p.line(8, 21, 34, 4, TIM[2]); p.circle(35, 3, 3, K); p.circle(35, 3, 2, ST[3]); p.rect(6, 18, 5, 5, K); p.rect(7, 19, 3, 3, ST[1]);
      p.circle(10, 39, 3, K); p.circle(10, 39, 2, TIM[2]); p.circle(34, 39, 3, K); p.circle(34, 39, 2, TIM[2]); p.rect(30, 26, 6, 5, FD); p.rect(31, 27, 4, 3, F); }],
    town: [48, 56, p => { p.rect(6, 28, 36, 26, K); p.rect(7, 29, 34, 24, ST[3]); p.rect(7, 29, 8, 24, ST[4]); p.rect(33, 29, 8, 24, ST[2]); for (let y = 33; y < 52; y += 5) for (let x = 9 + (y % 10 ? 0 : 3); x < 39; x += 7) p.rect(x, y, 4, 1, ST[2]);
      p.poly([[3, 29], [24, 14], [45, 29]], K); p.poly([[6, 28], [24, 16], [42, 28]], ROOF[1]); p.poly([[6, 28], [24, 16], [24, 28]], ROOF[2]); p.rect(19, 4, 10, 14, K); p.rect(20, 5, 8, 13, ST[3]); p.rect(20, 5, 2, 13, ST[4]); p.poly([[17, 6], [24, 0], [31, 6]], K); p.poly([[19, 5], [24, 1], [29, 5]], ROOF[2]);
      p.rect(22, 9, 4, 5, K); p.rect(23, 10, 2, 3, hex("#ffd76a")); p.rect(19, 40, 10, 14, K); p.rect(20, 41, 8, 13, TIM[1]); p.rect(24, 41, 1, 13, TIM[0]); for (const x of [10, 34]) { p.rect(x, 36, 5, 7, K); p.rect(x + 1, 37, 3, 5, hex("#ffd76a")); }
      p.rect(38, 8, 1, 21, K); p.poly([[39, 8], [47, 11], [39, 15]], FD); p.poly([[39, 9], [45, 11], [39, 14]], F); }],
    flag: [20, 28, p => { p.ellipse(10, 25, 8, 3, K); p.ellipse(10, 25, 7, 2, ST[2]); p.rect(9, 2, 2, 23, K); p.rect(9, 2, 1, 22, TIM[3]); p.poly([[11, 2], [20, 6], [11, 11]], K); p.poly([[11, 3], [18, 6], [11, 10]], F); p.poly([[11, 3], [18, 6], [11, 6]], FD); p.px(9, 1, hex("#ffd76a")); p.px(10, 1, hex("#ffd76a")); }],
    cave: [36, 30, p => { p.poly([[1, 29], [5, 12], [13, 4], [24, 3], [32, 11], [35, 29]], K); p.poly([[3, 28], [7, 13], [14, 6], [23, 5], [30, 12], [33, 28]], ST[1]); p.poly([[7, 13], [14, 6], [23, 5], [18, 10], [9, 16]], ST[3]); p.poly([[10, 28], [12, 17], [18, 12], [24, 17], [26, 28]], K);
      p.poly([[13, 28], [14, 19], [18, 15], [22, 19], [23, 28]], hex("#1a0a24")); p.px(16, 21, F); p.px(20, 21, F); p.px(16, 22, hex("#ffffff")); p.px(20, 22, hex("#ffffff")); p.rect(5, 20, 2, 5, TIM[2]); p.px(5, 18, hex("#ffb23a")); p.px(6, 19, hex("#ff7a2c")); p.rect(29, 20, 2, 5, TIM[2]); p.px(29, 18, hex("#ffb23a")); p.px(30, 19, hex("#ff7a2c")); }],
  }[kind];
  return (frontCache[key] = paint(draw[0], draw[1], draw[2]));
}
