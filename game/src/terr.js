// เขตแดนขยายตามระดับเมือง (แนวคิดจาก gonna5 LEVELS.radius): หมู่บ้าน CFG.TERRITORY ช่อง แล้วกว้างขึ้นขั้นละ TERR_STEP
// แยกไฟล์ไว้ให้ทุกโมดูลเรียกได้โดยไม่วนกลับไปพึ่ง realm.js · CITY_MAX ต้องเท่ากับ CITY.length ใน realm.js (มีเทสตรวจ)
import { CFG } from "./config.js";
export const TERR_STEP = 3, CITY_MAX = 5;
export const terrOf = L => CFG.TERRITORY + TERR_STEP * (Math.max(1, Math.min(CITY_MAX, L || 1)) - 1);
export const terr = nat => terrOf(nat.clv);
