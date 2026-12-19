// ไฟไหม้อาคารและป่า (นำมาจาก gonna5 src/fx/house-fire.js): แถวเปลวไฟตามสันหลังคา เปลวที่ฉีกขาดออก ควันเอนตามลม ลูกไฟ
// สร้างจากสูตรไฟของ pixelfx (fire/_lib.js burn) · จุดกำเนิดอยู่ที่ฐานหลังคา · ตัวอาคารที่อยู่ข้างใต้คือสิ่งที่กำลังไหม้
//   housefire = อาคารที่ไหม้อยู่ (ลูป, o.height ความสูงเปลวกลาง) · treefire = ป่าที่โดนเผา ลุกแล้วมอดเอง (ครั้งเดียว 2.8 วิ)
import { fit, clamp } from "../vendor/pixelfx/core/index.js";
import { noiseFor, hotFirst, burn } from "../vendor/pixelfx/fx/fire/_lib.js";

const PAL = ["#4a1712", "#8a1f17", "#c9281f", "#f2561d", "#ff8a2a", "#ffc23d", "#ffe26b", "#fff3a6", "#ffffff"];
const D = 2.4, NL = noiseFor(D), H = hotFirst(fit(PAL, 9));
// [x, y จากจุดกำเนิด, สัดส่วนความสูง, ครึ่งความกว้าง, แถวหลัง?]: แถวหลังก่อน แล้วจากนอกเข้าใน
const TONGUES = [[-9, -13, 0.55, 2.2, 1], [8, -14, 0.6, 2.2, 1], [-15, -6, 0.32, 2, 0], [15, -7, 0.36, 2, 0], [-11, -9, 0.5, 2.4, 0], [11, -10, 0.54, 2.4, 0], [-5, -12, 0.78, 3, 0], [5, -13, 0.84, 3, 0], [0, -15, 1, 3.4, 0]];
const TREE = [[-4, -4, 0.6, 2, 1], [4, -5, 0.65, 2, 1], [-6, -1, 0.45, 2, 0], [6, -1, 0.5, 2, 0], [0, -3, 1, 2.8, 0]];

export const housefire = {
  meta: { name: "House fire", size: [112, 144], origin: [56, 120], duration: D, loop: true, fps: 30, options: { height: 20, seed: 5 } },
  draw(p, t, o) {
    burn(p, t, TONGUES, { H, D, NL, S: o.seed ?? 5, x: 0, y: 0, height: o.height ?? 20, lean: 0.16, spread: 12,
      puffs: 10, licks: 5, smoke: 16, smokeSize: 4.2, smokeLife: [2, 3], embers: 9, glowR: 48, glow: 0.8, wind: 4 });
  },
};

export const treefire = {
  meta: { name: "Forest fire", size: [72, 110], origin: [36, 92], duration: 2.8, loop: false, fps: 30, options: { height: 14, seed: 9 } },
  draw(p, t, o) {
    const env = Math.min(clamp(t / 0.3, 0, 1), clamp((2.8 - t) / 1.2, 0, 1));                 // ลุกเร็ว แล้วมอดช้า ๆ
    if (env <= 0.02) return;
    burn(p, t % D, TREE, { H, D, NL, S: o.seed ?? 9, x: 0, y: 0, height: (o.height ?? 14) * env, lean: 0.14, spread: 7,
      puffs: Math.round(6 * env), licks: 3, smoke: Math.round(9 * env), smokeSize: 3.4, smokeLife: [1.6, 2.4], embers: 6, glowR: 30, glow: 0.7 * env, wind: 3 });
  },
};
