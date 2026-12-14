// คณิตที่ให้ผลตรงกันทุกเครื่อง (deterministic) สำหรับโค้ดจำลองโลกที่เซิร์ฟเวอร์และทุกเบราว์เซอร์ต้องคำนวณเหมือนกันเป๊ะ
// สเปก JS บังคับให้ + − × ÷ และ Math.sqrt ปัดเศษแบบเดียวกันทุกเครื่อง แต่ Math.hypot / sin / cos / pow / exp / log / ** เป็นค่าประมาณ
// ที่แต่ละเอนจิน (V8 ของ Chrome กับ JavaScriptCore ของ Safari) ให้ผลต่างกันได้ในหลักท้าย → โลกของสองเครื่องเดินแยกกัน (desync)
// ไฟล์นี้จึงใช้แค่ + − × ÷ Math.sqrt Math.round Math.floor ล้วน ๆ · ห้ามใช้ Math.hypot/sin/cos/pow/exp/log/** ในไฟล์ sim (มีเทสตรวจใน sim.test.mjs)

export const hyp = (x, y) => Math.sqrt(x * x + y * y);

const PI = 3.141592653589793, TAU = 6.283185307179586, HALF = 1.5707963267948966;
// sin บนช่วง [−π/2, π/2] ด้วยอนุกรมเทย์เลอร์ถึงพจน์ x^17 (คลาดไม่เกินราว 1e−15)
function sinCore(x) {
  const x2 = x * x;
  let t = x, s = x;
  for (let k = 1; k <= 8; k++) { t = -t * x2 / ((2 * k) * (2 * k + 1)); s += t; }
  return s;
}
export function dsin(x) {
  x = x - TAU * Math.round(x / TAU);              // ย่อมาอยู่ใน [−π, π]
  if (x > HALF) x = PI - x; else if (x < -HALF) x = -PI - x;
  return sinCore(x);
}
export const dcos = x => dsin(x + HALF);

const LN2 = 0.6931471805599453;
// ln x (x > 0): ย่อด้วยการคูณ/หาร 2 (ค่าแม่นตรง) ให้อยู่ราว [0.75, 1.5] แล้วใช้อนุกรม atanh
export function dlog(x) {
  if (!(x > 0)) return x === 0 ? -Infinity : NaN;
  let k = 0;
  while (x > 1.5) { x /= 2; k++; }
  while (x < 0.75) { x *= 2; k--; }
  const z = (x - 1) / (x + 1), z2 = z * z;
  let t = z, s = z;
  for (let i = 3; i <= 41; i += 2) { t *= z2; s += t / i; }
  return 2 * s + k * LN2;
}
// e^x: แยก x = k·ln2 + r (|r| ≤ ln2/2) แล้วใช้อนุกรมเทย์เลอร์ คูณ 2^k ด้วยการคูณ 2 ทีละครั้ง (แม่นตรง)
export function dexp(x) {
  if (x > 700) return Infinity; if (x < -700) return 0;
  const k = Math.round(x / LN2), r = x - k * LN2;
  let t = 1, s = 1;
  for (let i = 1; i <= 20; i++) { t = t * r / i; s += t; }
  if (k > 0) for (let i = 0; i < k; i++) s *= 2; else for (let i = 0; i < -k; i++) s /= 2;
  return s;
}
// a^b: เลขชี้กำลังจำนวนเต็มคูณตรง ๆ · ครึ่ง (x.5) ใช้ sqrt · นอกนั้น e^(b·ln a)
export function dpow(a, b) {
  if (Number.isInteger(b) && Math.abs(b) <= 64) { let r = 1; for (let i = 0; i < Math.abs(b); i++) r *= a; return b < 0 ? 1 / r : r; }
  if (Number.isInteger(b * 2) && a >= 0) return dpow(a, b - 0.5) * Math.sqrt(a);
  if (a === 0) return b > 0 ? 0 : Infinity;
  return dexp(b * dlog(a));
}
