// โทนภาพยุคมืด: ทุกสีของฉากผ่านตัวปรับนี้ก่อนลงภาพ
// หม่นลง มืดลง เงาอมน้ำเงินม่วง แต่แสงไฟ ทอง และพลังเวทยังสว่างเด่นตัดกับความมืด
import { hex as rawHex, rgb, red, green, blue, mix as rawMix, RAMP } from "../vendor/pixelfx/core/index.js";

export function gradeRGB(r, g, b, ground) {
  const L = 0.3 * r + 0.59 * g + 0.11 * b;
  if (L < 30) return [r, g, b];                                   // เส้นขอบดำคงเดิม
  const warm = !ground && r > g && g >= b && r - b > 110 && L > 120;   // ทอง เปลวไฟ แสงหน้าต่าง
  const arcane = !ground && b > r + 25 && r > g + 8;              // ม่วงของพลังเวท
  const des = warm ? 0.04 : arcane ? -0.12 : ground ? 0.46 : 0.36, dark = warm ? 0.97 : arcane ? 0.95 : (ground ? 0.56 : 0.68) + 0.12 * (L / 255);
  const k = 1 - L / 255;
  r = (r + (L - r) * des) * dark + 4 * k; g = (g + (L - g) * des) * dark + 3 * k; b = (b + (L - b) * des) * dark + 22 * k;
  return [Math.max(0, Math.min(255, r)), Math.max(0, Math.min(255, g)), Math.max(0, Math.min(255, b))];
}
export const grade = c => { const o = gradeRGB(red(c), green(c), blue(c)); return rgb(Math.round(o[0]), Math.round(o[1]), Math.round(o[2])); };
export const hex = h => grade(rawHex(h));
export const ramp = list => list.map(hex);
export const mix = rawMix;
export { RAMP };
export const groundRamp = list => list.map(h => { const c = rawHex(h), o = gradeRGB(red(c), green(c), blue(c), true); return rgb(Math.round(o[0]), Math.round(o[1]), Math.round(o[2])); });
