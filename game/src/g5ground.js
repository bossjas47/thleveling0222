// สีพื้นแบบ gonna5 (src/terrain/palette.js): โทนยุคกลางมืด อิ่มสีต่ำ เงาเย็น อุ่นเล็กน้อยที่ดินโคลนและไม้
// gonna5 วาดพื้นมืดแล้วให้แสงของวันคูณสีขึ้น (ColorMatrix) · ที่นี่คูณแสงเที่ยงวัน NOON ไว้ในสีพื้นเลย
// แล้วตอนเช้า เย็น กลางคืน ค่อยคูณลงทั้งฉากด้วย skyAt (nightfx.js) ภาพจึงไล่แสงแบบเดียวกัน
import { rgb } from "../vendor/pixelfx/core/index.js";
import { T } from "./world.js";
import { CFG, SEASONS } from "./config.js";

export const NOON = [1.34, 1.3, 1.22];
export const G5 = {
  grass: ["#1a2016", "#222a1b", "#2b3420", "#353f25", "#404a2b", "#4c5532", "#5c623b"],
  deadGrass: ["#2a271c", "#363222", "#433e29", "#514a30", "#615838"],
  mud: ["#1a1813", "#232018", "#2c281e", "#353024", "#3f392b"],
  forest: ["#0f140d", "#151c12", "#1b2417", "#222d1b", "#2a3620", "#334026"],
  litter: ["#21180f", "#2d2014", "#3a2a18", "#4a361e"],
  silt: ["#1f211e", "#282a26", "#32342e", "#3c3e37", "#474940", "#53554b"],
  slate: ["#16171a", "#1e2023", "#272a2d", "#313437", "#3c3f42", "#494c4f", "#585b5d"],
  lichen: ["#262c1c", "#2f3722", "#3a4329"],
  water: ["#081014", "#0c161b", "#101e24", "#15272e", "#1b3138", "#233c42", "#2e4a4f"],
  foam: ["#2c3d3f", "#3c4e4e", "#4f605d"],
  sand: ["#211b13", "#2b2318", "#362c1e", "#423624", "#4f412b", "#5d4d33", "#6c5a3c"],
  grassSpring: ["#18220f", "#1f2c14", "#283818", "#31441d", "#3b5023", "#475c29", "#566a31"],
  grassAutumn: ["#211e12", "#2c2716", "#38311b", "#453c20", "#524626", "#60512c", "#6e5c33"],
  snow: ["#3a414b", "#4a525c", "#5b636d", "#6c747d", "#7e858d", "#90979e", "#a3a9af"],
  ice: ["#26343d", "#2f3f48", "#3a4b53", "#46575e"],
  cliff: ["#0e0a08", "#16100c", "#1f1610", "#281d14", "#322419"],
};
// หมอกเย็นจาง ๆ ทับพื้นทั้งหมด 10% แบบ gonna5 (mix(c, FOG #1a1e24, 0.1)) แล้วคูณแสงเที่ยง
const HAZE = [0x1a, 0x1e, 0x24];
export const lift = h => { const v = parseInt(h.slice(1), 16), c = [v >> 16, (v >> 8) & 255, v & 255]; return c.map((x, k) => Math.min(255, Math.round((x * 0.9 + HAZE[k] * 0.1) * NOON[k]))); };
/** ชุดไล่สี (ABGR สำหรับ ImageData) ที่คูณแสงเที่ยงแล้ว */
export const g5ramp = name => G5[name].map(h => { const c = lift(h); return rgb(c[0], c[1], c[2]); });
const mid = name => lift(G5[name][Math.floor(G5[name].length * 0.55)]);
const SEASON_GRASS = ["grassSpring", "grass", "grassAutumn", "deadGrass"];

/** สีช่องเดียวสำหรับแผนที่ภาพรวม (ซูมออก) ให้เข้ากับพื้นละเอียด */
export function groundRGB(w, i, season) {
  const k = w.tile[i], e = w.elev[i], t = w.temp[i] + SEASONS[season].dt;
  if (k <= T.WATER) {
    if (t < 0.1) return mid("ice");
    const q = Math.max(0, Math.min(1, (e - 0.2) / (CFG.SEA - 0.2))), W = G5.water;
    return lift(W[Math.min(W.length - 1, Math.floor(q * (W.length - 1)))]);
  }
  if (k >= T.MOUNT) return t < 0.3 ? mid("snow") : mid("slate");
  if (t < 0.2) return mid("snow");
  switch (k) {
    case T.BEACH: case T.DESERT: return mid("sand");
    case T.TUNDRA: case T.SNOW: return mid("deadGrass");
    case T.SWAMP: return mid("mud");
    case T.FOREST: return mid("forest");
    default: return mid(SEASON_GRASS[season]);
  }
}
