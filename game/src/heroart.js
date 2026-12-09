// ภาพตัวละครตอนสิงร่าง (เห็นชุดและอาวุธตามอาชีพ) และสัตว์ประหลาด วาดด้วย Painter ของ pixelfx
import { hex, mix, ramp } from "./grade.js";
import { paint } from "./art.js";
import { BEASTS, buildBeast } from "./beastart.js";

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
function heroSheet(color, cls, race) {
  const L = LOOK[cls], N = hex(color), N2 = mix(N, K, 0.4), { w, h } = HERO, R = RACE[race] || {};
  const SKIN = hex(R.skin || "#f0c39a"), SKIN2 = mix(SKIN, K, 0.25), EYE = R.eye ? hex(R.eye) : K, eyes = [];
  const sheet = paint(w * 3, h, p => {
    for (let f = 0; f < 3; f++) {
      const ox = f * w, bob = f === 1 ? -1 : 0;
      p.ellipse(ox + 10, 24.5, 6, 1.6, SHADOW, 0.45);
      // ขา
      if (L.robe) { p.rect(ox + 5, 17 + bob, 10, 7 - bob, L.body2); p.rect(ox + 6, 17 + bob, 5, 7 - bob, L.body); p.rect(ox + 5, 23, 10, 1, L.trim || N); }
      else {
        const a = f === 1 ? 1 : 0, b = f === 2 ? 1 : 0;
        p.rect(ox + 6, 19, 3, 5 - a, L.legs); p.rect(ox + 11, 19, 3, 5 - b, L.legs);
        p.rect(ox + 6, 23 - a, 3, 1, K); p.rect(ox + 11, 23 - b, 3, 1, K);
      }
      // ลำตัว
      p.rect(ox + 4, 11 + bob, 12, 9, K);
      p.rect(ox + 5, 12 + bob, 10, 7, L.body); p.rect(ox + 12, 12 + bob, 3, 7, L.body2);
      if (L.tabard) { p.rect(ox + 8, 12 + bob, 4, 7, N); p.rect(ox + 11, 12 + bob, 1, 7, N2); p.px(ox + 9, 14 + bob, GOLD); }
      if (L.sash) { p.line(ox + 5, 12 + bob, ox + 14, 18 + bob, N); p.rect(ox + 5, 17 + bob, 10, 1, N2); }
      else p.rect(ox + 5, 17 + bob, 10, 1, LEATHER[0]);
      if (L.fur) { p.rect(ox + 4, 11 + bob, 12, 2, hex("#8a7458")); p.px(ox + 6, 13 + bob, hex("#8a7458")); p.px(ox + 12, 13 + bob, hex("#6a5640")); }
      if (L.trim) { p.rect(ox + 9, 12 + bob, 2, 5, L.trim); p.rect(ox + 8, 13 + bob, 4, 1, L.trim); }
      // แขน
      const arm = L.bare ? SKIN : L.body2;
      p.rect(ox + 3, 12 + bob, 2, 6, K); p.rect(ox + 3, 12 + bob, 2, 5, arm); p.rect(ox + 3, 17 + bob, 2, 1, SKIN2);
      p.rect(ox + 15, 12 + bob, 2, 6, K); p.rect(ox + 15, 12 + bob, 2, 5, arm); p.rect(ox + 15, 17 + bob, 2, 1, SKIN);
      if (L.bare) { p.rect(ox + 3, 15 + bob, 2, 2, N); p.rect(ox + 15, 15 + bob, 2, 2, N); }
      // หัว
      p.rect(ox + 5, 3 + bob, 10, 9, K);
      p.rect(ox + 6, 4 + bob, 8, 7, SKIN); p.rect(ox + 12, 4 + bob, 2, 7, SKIN2);
      p.px(ox + 10, 7 + bob, EYE); p.px(ox + 13, 7 + bob, EYE); eyes.push([ox + 10, 7 + bob], [ox + 13, 7 + bob]);
      const y = bob;
      switch (L.hat) {
        case "helm": p.rect(ox + 5, 2 + y, 10, 4, STEEL[2]); p.rect(ox + 5, 2 + y, 10, 1, STEEL[4]); p.rect(ox + 12, 3 + y, 3, 3, STEEL[1]); p.rect(ox + 9, 5 + y, 1, 3, STEEL[2]); p.rect(ox + 8, 0 + y, 3, 2, N); p.px(ox + 7, 1 + y, N2); break;
        case "greathelm": p.rect(ox + 5, 2 + y, 10, 9, STEEL[3]); p.rect(ox + 12, 2 + y, 3, 9, STEEL[1]); p.rect(ox + 5, 2 + y, 10, 1, STEEL[4]); p.rect(ox + 8, 6 + y, 7, 1, K); p.rect(ox + 11, 4 + y, 1, 6, K); p.rect(ox + 9, 0 + y, 2, 2, N); break;
        case "horns": p.rect(ox + 5, 2 + y, 10, 4, STEEL[1]); p.rect(ox + 5, 2 + y, 10, 1, STEEL[2]); p.rect(ox + 3, 1 + y, 2, 3, WHITE); p.px(ox + 3, 0 + y, WHITE); p.rect(ox + 15, 1 + y, 2, 3, WHITE); p.px(ox + 16, 0 + y, WHITE); p.rect(ox + 9, 5 + y, 1, 3, STEEL[1]); break;
        case "feather": p.rect(ox + 3, 4 + y, 14, 1, hex("#2a2230")); p.rect(ox + 5, 1 + y, 10, 3, hex("#3a3040")); p.rect(ox + 5, 3 + y, 10, 1, N); p.line(ox + 6, 2 + y, ox + 2, -1 + y, WHITE); p.px(ox + 3, 1 + y, N); break;
        case "band": p.rect(ox + 6, 2 + y, 8, 2, hex("#3a2414")); p.rect(ox + 5, 4 + y, 10, 1, N); p.rect(ox + 4, 5 + y, 1, 3, N); p.px(ox + 3, 7 + y, N2); break;
        case "wizard": p.tri(ox + 11, -2 + y, ox + 4, 5 + y, ox + 16, 5 + y, L.body); p.tri(ox + 11, -1 + y, ox + 11, 5 + y, ox + 16, 5 + y, L.body2); p.rect(ox + 2, 4 + y, 16, 1, L.body2); p.rect(ox + 5, 3 + y, 10, 1, N); p.px(ox + 9, 3 + y, GOLD); break;
        case "hood": p.rect(ox + 5, 2 + y, 10, 3, L.hood); p.rect(ox + 5, 5 + y, 3, 6, L.hood); p.rect(ox + 5, 2 + y, 10, 1, mix(L.hood, WHITE, 0.3)); p.px(ox + 14, 5 + y, L.hood); p.rect(ox + 4, 10 + y, 12, 2, mix(L.hood, K, 0.25));
          if (L.mask) { p.rect(ox + 8, 8 + y, 6, 3, K); p.rect(ox + 6, 10 + y, 9, 2, N); } break;
      }
      // จุดเด่นของเผ่า วาดทับหมวก
      if (R.ears) { const E = hex(R.ears); p.tri(ox + 5, 3 + y, ox + 5, -1 + y, ox + 8, 3 + y, E); p.tri(ox + 12, 3 + y, ox + 15, -1 + y, ox + 15, 3 + y, E); p.px(ox + 6, 2 + y, SKIN); p.px(ox + 14, 2 + y, SKIN); }
      if (R.tail) { const T2 = hex(R.tail); p.line(ox + 4, 19, ox + 1, R.long ? 22 : 16, T2); p.line(ox + 3, 19, ox + 0, R.long ? 22 : 16, mix(T2, K, 0.3)); }
      if (R.antenna) { p.line(ox + 8, 2 + y, ox + 6, -2 + y, K); p.line(ox + 12, 2 + y, ox + 14, -2 + y, K); p.px(ox + 6, -2 + y, hex("#9be04a")); p.px(ox + 14, -2 + y, hex("#9be04a")); }
      if (R.pointy) { p.rect(ox + 3, 6 + y, 2, 1, SKIN); p.px(ox + 2, 5 + y, SKIN); p.px(ox + 15, 6 + y, SKIN2); p.px(ox + 16, 5 + y, SKIN2); }
      if (R.horns) { const Hn = hex(R.horns); p.rect(ox + 5, 0 + y, 1, 3, Hn); p.rect(ox + 14, 0 + y, 1, 3, Hn); if (R.long) { p.line(ox + 5, 0 + y, ox + 2, -2 + y, Hn); p.line(ox + 14, 0 + y, ox + 17, -2 + y, Hn); } }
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
  for (const k of ["slime", "wolf", "goblin", "skeleton", "golem", "demon", "icelord", "guardian"]) {      // ภาพสัตว์ประหลาดและบอสอยู่ใน beastart.js
    const img = buildBeast(k), [w, h] = BEASTS[k];
    monsters[k] = { img, white: whiteOf(img), shadow: shadowify(img), w, h };
  }
  shots.lance = paint(16, 5, p => { p.rect(0, 2, 12, 1, hex("#a4d8f4")); p.tri(10, 0, 16, 2.5, 10, 5, hex("#e0f6ff")); p.rect(2, 1, 8, 3, hex("#5aa8d8"), 0.6); p.px(14, 2, hex("#ffffff")); });
  shots.fireball = paint(13, 9, p => { p.circle(8, 4.5, 4.3, hex("#c8281e")); p.circle(8.5, 4.5, 3.1, hex("#ff8a2a")); p.circle(9, 4.5, 1.8, hex("#ffe26b")); p.px(2, 4, hex("#ff8a2a")); p.px(0, 3, hex("#c8281e")); p.px(3, 6, hex("#c8281e")); p.px(1, 5, hex("#f2561d")); });
  const dragon = buildBeast("dragon"), were = nations.map(n => buildBeast("were", n.color));      // ร่างแปลง: มังกร และอสูร (สีผ้าคาดเอวตามประเทศ)
  return { heroes, weapons, shots, monsters, dragon, dragonW: BEASTS.dragon[0], dragonH: BEASTS.dragon[1], were, wereW: BEASTS.were[0], wereH: BEASTS.were[1], wereWhite: were.map(whiteOf) };

}
