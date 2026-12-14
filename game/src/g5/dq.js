// ตัดมาจาก gonna5 src/terrain/shader.js: dither ค่า 0..1 ลงบน ramp
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const bayer = (sx, sy) => BAYER[((sy & 3) << 2) | (sx & 3)];
export function dq(ramp, v, sx, sy) {
  const n = ramp.length;
  return ramp[clamp(Math.floor(clamp(v) * (n - 1) + bayer(sx, sy)), 0, n - 1)];
}
