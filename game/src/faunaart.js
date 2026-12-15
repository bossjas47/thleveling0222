// ภาพสัตว์ (src/g5/animals.js จาก gonna5): แผ่นภาพหนึ่งแถว ANCOLS เฟรม หันขวา · สร้างเมื่อใช้ครั้งแรก (ไม่ใช่โค้ดจำลองโลก)
import { makeAnimals, animalKey, AW, AH, AFOOT, ACOLS } from "./g5/animals.js";
let sheets = null; const cache = new Map();
export { AW, AH, AFOOT, ACOLS };
/** canvas ของชนิด sp (young = ลูกสัตว์) หรือ null */
export function animalSheet(sp, young) {
  const k = animalKey(sp, young); let cv = cache.get(k); if (cv !== undefined) return cv;
  if (!sheets) sheets = makeAnimals();
  const src = sheets[k]; if (!src) { cache.set(k, null); return null; }
  cv = document.createElement("canvas"); cv.width = src.w; cv.height = src.h;
  cv.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(src.rgba), src.w, src.h), 0, 0);
  cache.set(k, cv); return cv;
}
