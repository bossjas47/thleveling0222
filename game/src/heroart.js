// ภาพตัวละครตอนสิงร่าง (เห็นชุดและอาวุธตามอาชีพ) และสัตว์ประหลาด วาดด้วย Painter ของ pixelfx
import { hex, mix, ramp } from "./grade.js";
import { paint } from "./art.js";
import { BEASTS, buildBeast } from "./beastart.js";
import { ART as MA1 } from "./mobart1.js"; import { ART as MA2 } from "./mobart2.js"; import { ART as MA3 } from "./mobart3.js"; import { ART as MA4 } from "./mobart4.js";
Object.assign(BEASTS, MA1, MA2, MA3, MA4);      // มอน บอส และลูกน้องดันเจี้ยนชุดใหม่

const K = hex("#16121c"), SKIN = hex("#f0c39a"), SKIN2 = hex("#c98f6a"), SHADOW = hex("#10141c");
const STEEL = ramp(["#3a3f4c", "#6a7284", "#9aa4b8", "#cdd6e4", "#f4f8ff"]);
const LEATHER = ramp(["#3a2414", "#5c3a20", "#82562e", "#a8773e"]);
const GOLD = hex("#f0c24a"), WHITE = hex("#f6f2e6");
export const HERO = { w: 20, h: 26, frames: 3, hand: [13, 17] };   // hand = จุดจับอาวุธ (หันขวา)

// ชุดของแต่ละอาชีพ: สีเสื้อ กางเกง หมวก และรายละเอียดเฉพาะ
const LOOK = {
  sword:    { body: STEEL[2], body2: STEEL[1], legs: STEEL[1], hat: "helm", tabard: true },
  saber:    { body: hex("#f2ead8"), body2: hex("#c9bfa6"), legs: hex("#3a3040"), hat: "feather", sash: true },
  great:    { body: hex("#4a4452"), body2: hex("#2e2a36"), legs: hex("#2e2a36"), hat: "horns", fur: true },
  shield:   { body: STEEL[3], body2: STEEL[2], legs: STEEL[2], hat: "greathelm", tabard: true },
  fighter:  { body: LEATHER[2], body2: LEATHER[1], legs: hex("#6a5a44"), hat: "band", bare: true },
  bow:      { body: hex("#4a7a3a"), body2: hex("#32582a"), legs: LEATHER[1], hat: "hood", hood: hex("#3d6a32") },
  mage:     { body: hex("#5a3c9a"), body2: hex("#3c2670"), legs: null, hat: "wizard", robe: true },
  healer:   { body: WHITE, body2: hex("#cfc8b4"), legs: null, hat: "hood", hood: WHITE, robe: true, trim: GOLD },
  assassin: { body: hex("#2a2634"), body2: hex("#1a1722"), legs: hex("#1a1722"), hat: "hood", hood: hex("#2a2634"), mask: true, sash: true },
};

// หน้าตาตามเผ่าของแต่ละสาย (ลำดับตรงกับ NATIONS)
const RACE = [
  { skin: "#c4ccbe", eye: "#9646dc" }, { shadow: true }, { skin: "#deb080", ears: "#96603a", tail: "#96603a" },
  { skin: "#b0c878", antenna: true, eye: "#141414" }, { skin: "#cee8f6", pointy: true, eye: "#2a6ec8" },
  { skin: "#d66040", horns: "#32201e", eye: "#ffe25a" }, { skin: "#ccb260", horns: "#f6ecc8", long: true, tail: "#ccb260", eye: "#c8281e" },
];
function shadowify(src, eyes) {
  const c = document.createElement("canvas"); c.width = src.width; c.height = src.height;
  const g = c.getContext("2d"); g.drawImage(src, 0, 0);
  const img = g.getImageData(0, 0, c.width, c.height), d = img.data;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { const l = (d[i] + d[i + 1] + d[i + 2]) / 765; d[i] = 10 + l * 44; d[i + 1] = 8 + l * 36; d[i + 2] = 26 + l * 84; }
  g.putImageData(img, 0, 0);
  g.fillStyle = "#aabeff"; for (const [x, y] of eyes || []) g.fillRect(x, y, 1, 1);
  return c;
}
// ทรงนักล่า: หัวเล็ก ตัวสูงเพรียว โค้ตยาวคอตั้ง ผมแหลม ตาเรืองแสง (แบบของเกมนี้เอง)
const HAIR = { sword: "#1c1a26", saber: "#e8e2d0", great: "#3a2a22", shield: "#2a3040", fighter: "#5a2c1a", bow: "#2a3a22", mage: "#2c1c4a", healer: "#d8d0b8", assassin: "#12101a" };
function heroSheet(color, cls, race) {
  const L = LOOK[cls], N = hex(color), N2 = mix(N, K, 0.4), { w, h } = HERO, R = RACE[race] || {};
  const SKIN = hex(R.skin || "#f0c39a"), SKIN2 = mix(SKIN, K, 0.25), EYE = hex(R.eye || "#7fd0ff"), eyes = [];
  const HR = hex(HAIR[cls]), HR2 = mix(HR, WHITE, 0.35), C = L.body, C2 = L.body2, C3 = mix(L.body2, K, 0.35), LEG = L.legs || mix(L.body2, K, 0.5);
  const sheet = paint(w * 3, h, p => {
    for (let f = 0; f < 3; f++) {
      const ox = f * w, bob = f === 1 ? -1 : 0, a = f === 1 ? 1 : 0, b = f === 2 ? 1 : 0, y = bob;
      p.ellipse(ox + 10, 24.5, 5.5, 1.5, SHADOW, 0.45);
      // ชายโค้ตด้านหลัง ปลิวตามจังหวะก้าว
      const tail = L.robe ? 23 : 21;
      p.rect(ox + 5 - b, 15 + y, 10 + a + b, tail - 15 - y, K); p.rect(ox + 6 - b, 15 + y, 8 + a + b, tail - 16 - y, C3);
      // ขายาว
      p.rect(ox + 7, 17, 3, 7 - a, K); p.rect(ox + 10, 17, 3, 7 - b, K);
      p.rect(ox + 8, 17, 2, 6 - a, LEG); p.rect(ox + 10, 17, 2, 6 - b, mix(LEG, K, 0.25));
      p.rect(ox + 7, 22 - a, 3, 2, K); p.rect(ox + 10, 22 - b, 3, 2, K); p.px(ox + 8, 22 - a, STEEL[1]); p.px(ox + 11, 22 - b, STEEL[1]);
      // ลำตัวเพรียว ไหล่กว้าง
      p.rect(ox + 5, 9 + y, 10, 3, K); p.rect(ox + 6, 11 + y, 8, 7, K);
      p.rect(ox + 6, 10 + y, 8, 2, C); p.rect(ox + 7, 12 + y, 6, 5, C); p.rect(ox + 11, 10 + y, 3, 7, C2);
      // สาบเสื้อเปิด เห็นเสื้อด้านในสีประเทศ
      p.rect(ox + 9, 10 + y, 2, 7, N); p.px(ox + 10, 11 + y, N2); p.px(ox + 10, 13 + y, N2); p.px(ox + 10, 15 + y, N2);
      p.rect(ox + 7, 16 + y, 6, 1, LEATHER[0]); p.px(ox + 9, 16 + y, GOLD);
      // ชายโค้ตด้านหน้า แหวกกลาง
      { const fr = L.robe ? tail - 18 - y : 2; p.rect(ox + 6, 17 + y, 2, fr, C); p.rect(ox + 12, 17 + y, 2, fr, C2); }
      if (L.robe) { p.rect(ox + 6, tail - 2, 3, 1, L.trim || N); p.rect(ox + 11, tail - 2, 3, 1, L.trim || N2); }
      // คอตั้ง
      p.rect(ox + 6, 9 + y, 2, 2, C2); p.rect(ox + 12, 9 + y, 2, 2, C3); p.px(ox + 6, 8 + y, C2); p.px(ox + 13, 8 + y, C3);
      if (L.tabard) { p.rect(ox + 5, 9 + y, 2, 2, STEEL[3]); p.rect(ox + 13, 9 + y, 2, 2, STEEL[1]); p.px(ox + 5, 9 + y, STEEL[4]); }   // เกราะไหล่
      if (L.fur) { p.rect(ox + 5, 9 + y, 10, 2, hex("#8a7458")); p.px(ox + 7, 11 + y, hex("#8a7458")); p.px(ox + 12, 11 + y, hex("#6a5640")); }
      if (L.sash) p.line(ox + 6, 10 + y, ox + 13, 15 + y, N);
      if (L.trim) { p.rect(ox + 6, 12 + y, 1, 5, L.trim); p.px(ox + 9, 12 + y, L.trim); p.px(ox + 10, 12 + y, L.trim); }
      // แขนยาว
      const arm = L.bare ? SKIN : C2;
      p.rect(ox + 4, 10 + y, 2, 8, K); p.rect(ox + 4, 10 + y, 2, 6, arm); p.rect(ox + 4, 16 + y, 2, 1, SKIN2);
      p.rect(ox + 14, 10 + y, 2, 8, K); p.rect(ox + 14, 10 + y, 2, 6, L.bare ? SKIN2 : C3); p.rect(ox + 14, 16 + y, 2, 1, SKIN);
      if (L.bare) { p.rect(ox + 4, 14 + y, 2, 2, N); p.rect(ox + 14, 14 + y, 2, 2, N); }
      // หัวเล็ก คางเรียว
      p.rect(ox + 6, 2 + y, 8, 7, K); p.rect(ox + 7, 8 + y, 6, 1, K);
      p.rect(ox + 7, 3 + y, 6, 5, SKIN); p.rect(ox + 8, 8 + y, 4, 1, SKIN); p.rect(ox + 12, 4 + y, 1, 4, SKIN2); p.px(ox + 11, 8 + y, SKIN2);
      p.px(ox + 9, 6 + y, EYE); p.px(ox + 12, 6 + y, EYE); eyes.push([ox + 9, 6 + y], [ox + 12, 6 + y]);
      p.px(ox + 9, 7 + y, SKIN2); p.px(ox + 10, 8 + y, SKIN2);
      // ผมแหลมปรกหน้า
      const hair = () => {
        p.rect(ox + 6, 1 + y, 8, 3, HR); p.rect(ox + 6, 3 + y, 1, 4, HR); p.px(ox + 13, 4 + y, HR);
        p.px(ox + 7, 0 + y, HR); p.px(ox + 9, 0 + y, HR); p.px(ox + 10, -1 + y, HR); p.px(ox + 10, 0 + y, HR); p.px(ox + 12, 0 + y, HR); p.px(ox + 5, 2 + y, HR); p.px(ox + 14, 1 + y, HR);
        p.px(ox + 7, 4 + y, HR); p.px(ox + 8, 4 + y, HR); p.px(ox + 10, 4 + y, HR); p.px(ox + 7, 5 + y, HR);          // ปอยผมตกลงมา
        p.px(ox + 8, 1 + y, HR2); p.px(ox + 9, 1 + y, HR2); p.px(ox + 11, 2 + y, HR2);
      };
      switch (L.hat) {
        case "greathelm": p.rect(ox + 6, 1 + y, 8, 7, STEEL[3]); p.rect(ox + 12, 1 + y, 2, 7, STEEL[1]); p.rect(ox + 6, 1 + y, 8, 1, STEEL[4]); p.rect(ox + 8, 5 + y, 6, 1, K); p.px(ox + 9, 5 + y, EYE); p.px(ox + 12, 5 + y, EYE); p.rect(ox + 9, -1 + y, 2, 2, N); break;
        case "wizard": hair(); p.tri(ox + 11, -4 + y, ox + 5, 2 + y, ox + 15, 2 + y, C); p.tri(ox + 11, -3 + y, ox + 11, 2 + y, ox + 15, 2 + y, C2); p.rect(ox + 3, 2 + y, 14, 1, C2); p.rect(ox + 6, 1 + y, 8, 1, N); p.px(ox + 9, 1 + y, GOLD); break;
        case "hood": p.rect(ox + 6, 1 + y, 8, 3, L.hood); p.rect(ox + 6, 3 + y, 2, 5, L.hood); p.px(ox + 13, 4 + y, L.hood); p.rect(ox + 6, 1 + y, 8, 1, mix(L.hood, WHITE, 0.3)); p.px(ox + 9, 0 + y, L.hood); p.px(ox + 10, 0 + y, L.hood); p.px(ox + 8, 4 + y, HR);
          if (L.mask) { p.rect(ox + 8, 7 + y, 5, 2, K); p.rect(ox + 7, 9 + y, 6, 1, N); } break;
        case "horns": hair(); p.rect(ox + 4, 0 + y, 2, 3, WHITE); p.px(ox + 4, -1 + y, WHITE); p.rect(ox + 14, 0 + y, 2, 3, WHITE); p.px(ox + 15, -1 + y, WHITE); break;
        case "band": hair(); p.rect(ox + 6, 3 + y, 8, 1, N); p.rect(ox + 5, 4 + y, 1, 3, N); p.px(ox + 4, 6 + y, N2); break;
        case "feather": hair(); p.line(ox + 7, 1 + y, ox + 3, -2 + y, N); p.px(ox + 4, 0 + y, WHITE); break;
        default: hair();
      }
      // จุดเด่นของเผ่า วาดทับผม
      if (R.ears) { const E = hex(R.ears); p.tri(ox + 6, 2 + y, ox + 6, -2 + y, ox + 9, 2 + y, E); p.tri(ox + 11, 2 + y, ox + 14, -2 + y, ox + 14, 2 + y, E); p.px(ox + 7, 1 + y, SKIN); p.px(ox + 13, 1 + y, SKIN); }
      if (R.tail) { const T2 = hex(R.tail); p.line(ox + 5, 18, ox + 2, R.long ? 22 : 15, T2); p.line(ox + 4, 18, ox + 1, R.long ? 22 : 15, mix(T2, K, 0.3)); }
      if (R.antenna) { p.line(ox + 8, 1 + y, ox + 6, -3 + y, K); p.line(ox + 12, 1 + y, ox + 14, -3 + y, K); p.px(ox + 6, -3 + y, hex("#9be04a")); p.px(ox + 14, -3 + y, hex("#9be04a")); }
      if (R.pointy) { p.rect(ox + 4, 5 + y, 2, 1, SKIN); p.px(ox + 3, 4 + y, SKIN); p.px(ox + 14, 5 + y, SKIN2); p.px(ox + 15, 4 + y, SKIN2); }
      if (R.horns) { const Hn = hex(R.horns); p.rect(ox + 6, -1 + y, 1, 3, Hn); p.rect(ox + 13, -1 + y, 1, 3, Hn); if (R.long) { p.line(ox + 6, -1 + y, ox + 3, -3 + y, Hn); p.line(ox + 13, -1 + y, ox + 16, -3 + y, Hn); } }
    }
  });
  return R.shadow ? shadowify(sheet, eyes) : sheet;
}

/* ---------- อาวุธ: วาดชี้ขึ้น จุดหมุนอยู่กึ่งกลางขอบล่าง ---------- */
const blade = (p, cx, top, bot, half, R) => { p.rect(cx - half, top + 1, half * 2 + 1, bot - top, K); p.rect(cx - half + 0.5, top + 1, half * 2, bot - top - 1, R[3]); p.rect(cx, top + 1, half, bot - top - 1, R[1]); p.px(cx, top, R[4]); };
const WEAPONS = {
  sword: [7, 17, p => { blade(p, 3, 0, 12, 1, STEEL); p.rect(1, 12, 5, 1, GOLD); p.rect(3, 13, 1, 3, LEATHER[1]); p.px(3, 16, GOLD); }],
  saber: [7, 17, p => { p.line(4, 0, 3, 12, K); p.line(3, 0, 2, 12, STEEL[4]); p.line(2, 2, 2, 12, STEEL[2]); p.rect(1, 12, 5, 1, GOLD); p.px(5, 13, GOLD); p.px(5, 14, GOLD); p.rect(3, 13, 1, 3, LEATHER[0]); }],
  great: [9, 25, p => { blade(p, 4, 0, 18, 2, STEEL); p.rect(4, 3, 1, 14, STEEL[2]); p.rect(1, 18, 7, 2, hex("#7a6a50")); p.rect(4, 20, 1, 4, LEATHER[1]); p.px(4, 24, STEEL[2]); }],
  shield: [7, 14, p => { p.rect(1, 0, 5, 5, K); p.rect(2, 1, 3, 3, STEEL[2]); p.px(2, 1, STEEL[4]); p.px(1, 2, STEEL[3]); p.px(5, 2, STEEL[1]); p.rect(3, 5, 1, 8, LEATHER[2]); p.px(3, 13, STEEL[1]); }],
  fighter: [5, 5, p => { p.rect(0, 0, 5, 5, K); p.rect(1, 1, 3, 3, LEATHER[3]); p.px(1, 1, hex("#d8b070")); }],
  bow: [9, 19, p => { p.arc(0, 9.5, 8, 1.6, -1.25, 1.25, LEATHER[2]); p.line(3, 1.5, 3, 17.5, WHITE); p.px(7, 9, LEATHER[0]); p.px(7, 10, LEATHER[0]); }],
  mage: [7, 22, p => { p.rect(3, 6, 1, 16, LEATHER[1]); p.circle(3.5, 3.5, 3.2, K); p.circle(3.5, 3.5, 2.4, hex("#9a6cff")); p.px(3, 2, hex("#e8d8ff")); p.px(2, 6, GOLD); p.px(4, 6, GOLD); }],
  healer: [7, 22, p => { p.rect(3, 5, 1, 17, hex("#d8c898")); p.rect(1, 2, 5, 1, GOLD); p.rect(3, 0, 1, 5, GOLD); p.px(3, 2, WHITE); p.px(2, 6, GOLD); p.px(4, 6, GOLD); }],
  assassin: [5, 11, p => { p.rect(1, 0, 3, 7, K); p.rect(2, 0, 1, 7, STEEL[4]); p.rect(1, 7, 3, 1, hex("#6a5aa0")); p.rect(2, 8, 1, 3, K); }],
};
WEAPONS.off = [5, 12, p => { p.rect(1, 0, 3, 8, K); p.rect(2, 0, 1, 8, STEEL[4]); p.px(1, 1, STEEL[3]); p.rect(0, 8, 5, 1, GOLD); p.rect(2, 9, 1, 2, LEATHER[1]); p.px(2, 11, GOLD); }];     // ดาบสั้นมือรองสำรอง (ถือสองมือ ตอนของในมือรองไม่มีภาพ)
WEAPONS.buckler = [9, 11, p => { p.ellipse(4.5, 5.5, 4.5, 5.5, K); p.ellipse(4.5, 5.5, 3.5, 4.5, (d, a) => (Math.cos(a) < -0.2 ? STEEL[4] : STEEL[2])); p.rect(4, 2, 1, 7, GOLD); p.rect(2, 5, 5, 1, GOLD); }];
const SHOTS = {
  bow: [10, 3, p => { p.rect(0, 1, 8, 1, LEATHER[3]); p.px(8, 1, STEEL[4]); p.px(9, 1, STEEL[3]); p.px(7, 0, STEEL[2]); p.px(7, 2, STEEL[2]); p.px(0, 0, WHITE); p.px(0, 2, WHITE); }],
  mage: [9, 7, p => { p.circle(5.5, 3.5, 3.3, hex("#5a2cc8")); p.circle(5.5, 3.5, 2.2, hex("#b48cff")); p.px(6, 3, WHITE); p.px(1, 3, hex("#7a4ce8")); p.px(0, 2, hex("#5a2cc8")); p.px(2, 5, hex("#5a2cc8")); }],
  healer: [8, 7, p => { p.circle(4.5, 3.5, 3.2, hex("#e8b830")); p.circle(4.5, 3.5, 2.1, hex("#fff2a8")); p.px(4, 3, WHITE); p.px(0, 3, hex("#e8b830")); }],
};

// สำเนาสีขาวล้วนของภาพ ใช้กะพริบตอนโดนตี
function whiteOf(src) {
  const c = document.createElement("canvas"); c.width = src.width; c.height = src.height;
  const g = c.getContext("2d"); g.drawImage(src, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
  return c;
}

export function buildHeroArt(nations) {
  const heroes = {}, weapons = {}, shots = {}, monsters = {};
  for (const cls of Object.keys(LOOK)) heroes[cls] = nations.map((n, i) => heroSheet(n.color, cls, i));
  for (const [k, [w, h, fn]] of Object.entries(WEAPONS)) weapons[k] = paint(w, h, fn);
  for (const [k, [w, h, fn]] of Object.entries(SHOTS)) shots[k] = paint(w, h, fn);
  for (const k of ["slime", "wolf", "goblin", "skeleton", "golem", "demon", "icelord", "guardian", "roach", "ant", "orc", "highorc", "iceelf", "orcmage", "iceemp", "bloodknight", "hound", "lancer", "spider", "naga", "wraith", "archmage", "stormknight", "spiderq", "magmatitan", "nagaking", "firesoldier", "redwyrm", "rockbear", "demonemp", "antemp", "antguard", ...Object.keys(MA1), ...Object.keys(MA2), ...Object.keys(MA3), ...Object.keys(MA4)]) {      // ภาพสัตว์ประหลาดและบอสอยู่ใน beastart.js
    const img = buildBeast(k), [w, h] = BEASTS[k];
    monsters[k] = { img, white: whiteOf(img), shadow: shadowify(img), w, h };
  }
  if (!monsters.demonemp) {                   // จักรพรรดิอสูรโลหิต (อีเวนต์บอสโลก): ใช้ภาพของตัวเองถ้ามี ไม่งั้นยืมอัศวินสีเลือดไปก่อน
    if (BEASTS.demonemp) { const img = buildBeast("demonemp"), [w, h] = BEASTS.demonemp; monsters.demonemp = { img, white: whiteOf(img), shadow: shadowify(img), w, h }; } else monsters.demonemp = monsters.bloodknight;
  }
  // ลิ่มน้ำแข็ง: ก้อนผลึกแหลมขนาดกลาง ปลายชี้ขวา ท้ายแตกเป็นแฉก
  shots.shard = paint(28, 13, p => {
    const D = hex("#1c4a7a"), M = hex("#3f8fd0"), L = hex("#8fd0f4"), W = hex("#e6f8ff");
    p.tri(1, 3, 12, 0, 12, 13, D); p.tri(12, 0, 28, 6.5, 12, 13, D); p.tri(0, 9, 9, 6, 9, 12, D);
    p.tri(3, 4, 12, 1.5, 12, 11.5, M); p.tri(12, 1.5, 26, 6.5, 12, 11.5, M);
    p.tri(6, 4, 13, 2.5, 13, 6.5, L); p.tri(13, 2.5, 25, 6.3, 13, 6.5, L);
    p.rect(9, 4, 9, 1, W); p.rect(18, 5, 4, 1, W); p.px(25, 6, hex("#ffffff")); p.px(26, 6, hex("#ffffff")); p.px(5, 5, L); p.px(4, 9, M);
  });
  shots.lance = paint(16, 5, p => { p.rect(0, 2, 12, 1, hex("#a4d8f4")); p.tri(10, 0, 16, 2.5, 10, 5, hex("#e0f6ff")); p.rect(2, 1, 8, 3, hex("#5aa8d8"), 0.6); p.px(14, 2, hex("#ffffff")); });
  shots.fireball = paint(13, 9, p => { p.circle(8, 4.5, 4.3, hex("#c8281e")); p.circle(8.5, 4.5, 3.1, hex("#ff8a2a")); p.circle(9, 4.5, 1.8, hex("#ffe26b")); p.px(2, 4, hex("#ff8a2a")); p.px(0, 3, hex("#c8281e")); p.px(3, 6, hex("#c8281e")); p.px(1, 5, hex("#f2561d")); });
  const dragon = buildBeast("dragon"), were = nations.map(n => buildBeast("were", n.color));      // ร่างแปลง: มังกร และอสูร (สีผ้าคาดเอวตามประเทศ)
  return { heroes, weapons, shots, monsters, dragon, dragonW: BEASTS.dragon[0], dragonH: BEASTS.dragon[1], were, wereW: BEASTS.were[0], wereH: BEASTS.were[1], wereWhite: were.map(whiteOf) };

}
