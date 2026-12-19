// ไอคอนสกิลพิกเซล 20×20 สำหรับปุ่มกลมแบบ MOBA และการ์ดในเมนูจักรพรรดิ
// แต่ละรูปวาดแค่เนื้อ แล้วเติมเส้นขอบดำรอบรูปให้เองทีหลัง สีตามสาย (0..6) หรือสีกลางของสกิลอาชีพ (7)
import { hex } from "../vendor/pixelfx/core/index.js";
import { paint } from "./art.js";

const PAL = [
  ["#3a1850", "#9a5ae0", "#d8ff9a"], ["#14163a", "#5a66f0", "#d4dcff"], ["#4a2808", "#e0962a", "#fff0a0"], ["#1e3208", "#84c834", "#eaff9a"],
  ["#123a62", "#52c0f0", "#f0fcff"], ["#4a1006", "#f2641a", "#ffe680"], ["#4a0a0a", "#e0301e", "#ffd84a"], ["#2c3240", "#b8c6d8", "#fff8e0"],
].map(r => r.map(hex));
const TAU = Math.PI * 2;

const G = {
  skull(p, c) { p.circle(10, 8.5, 6, c[2]); p.rect(6.5, 11, 7, 5, c[2]); p.rect(7, 7, 2.5, 3, c[0]); p.rect(10.5, 7, 2.5, 3, c[0]); p.px(8, 8, c[1]); p.px(11, 8, c[1]); p.rect(9.5, 11, 1, 1.5, c[0]); for (const x of [8, 10, 12]) p.rect(x - 0.5, 14, 1, 2, c[0]); p.glow(8, 8, 3, c[1], 0.6); p.glow(12, 8, 3, c[1], 0.6); },
  drop(p, c) { p.poly([[10, 1.5], [15.5, 11], [14.5, 15.5], [10, 18.5], [5.5, 15.5], [4.5, 11]], c[1]); p.poly([[10, 5], [13, 11], [11, 16], [8, 15]], c[0], 0.5); p.circle(7.6, 12, 1.6, c[2]); },
  burst(p, c) { const pts = []; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = i % 2 ? 4 : 9; pts.push([10 + Math.cos(a) * r, 10 + Math.sin(a) * r]); } p.poly(pts, c[1]); p.circle(10, 10, 4, c[2]); p.glow(10, 10, 7, c[2], 0.5); },
  gate(p, c) { p.rect(3.5, 7, 13, 11, c[1]); p.circle(10, 7.5, 6.5, c[1]); p.rect(6, 9, 8, 9, c[0]); p.circle(10, 9, 4, c[0]); p.rect(9, 10, 2, 5, c[2]); p.rect(7.5, 11.5, 5, 1.5, c[2]); p.glow(10, 12, 5, c[2], 0.4); },
  soul(p, c) { p.circle(10, 7.5, 5.5, c[1]); p.poly([[4.5, 8], [15.5, 8], [13, 14], [11, 18.5], [10, 15], [8, 18], [7, 14]], c[1]); p.circle(10, 7.5, 3.5, c[2]); p.rect(8, 6.5, 1.5, 2, c[0]); p.rect(10.5, 6.5, 1.5, 2, c[0]); p.glow(10, 8, 7, c[2], 0.4); },
  swap(p, c) { p.rect(3, 5, 10, 3, c[2]); p.poly([[12, 2], [18, 6.5], [12, 11]], c[2]); p.rect(7, 12, 10, 3, c[1]); p.poly([[8, 9], [2, 13.5], [8, 18]], c[1]); },
  eye(p, c) { p.ellipse(10, 10, 9, 5.5, c[2]); p.circle(10, 10, 4, c[1]); p.circle(10, 10, 2, c[0]); p.px(11, 8, c[2]); p.glow(10, 10, 8, c[1], 0.4); },
  paw(p, c) { p.ellipse(10, 13, 5, 4, c[1]); for (const [x, y] of [[4.5, 8], [8, 5], [12, 5], [15.5, 8]]) p.ellipse(x, y, 2, 2.6, c[1]); p.ellipse(9, 12, 2, 1.5, c[2]); },
  jaws(p, c) { p.arc(10, 10, 8.5, 3, 0, Math.PI, c[1]); p.arc(10, 10, 8.5, 3, Math.PI, TAU, c[1]); for (let i = 0; i < 5; i++) { const x = 4 + i * 3; p.tri(x - 1.4, 3.5 + (i % 4 ? 0 : 1), x + 1.4, 3.5 + (i % 4 ? 0 : 1), x, 9, c[2]); p.tri(x - 1.4, 16.5 - (i % 4 ? 0 : 1), x + 1.4, 16.5 - (i % 4 ? 0 : 1), x, 11, c[2]); } },
  cross(p, c) { p.ring(10, 10, 7.5, 2, c[1]); p.rect(9, 1, 2, 6, c[2]); p.rect(9, 13, 2, 6, c[2]); p.rect(1, 9, 6, 2, c[2]); p.rect(13, 9, 6, 2, c[2]); p.circle(10, 10, 1.5, c[2]); },
  dart(p, c) { p.beam(3, 17, 14, 6, 2, c[2]); p.poly([[11, 3], [18, 2], [17, 9]], c[1]); p.poly([[2, 13], [6, 14], [7, 18], [4, 18.5], [2, 16]], c[1]); },
  claw(p, c) { for (const d of [-4.5, 0, 4.5]) p.beam(5 + d, 3, 14 + d, 17, 2.6, (u) => (u < 0.25 ? c[2] : c[1])); },
  fang(p, c) { p.poly([[3, 3], [9, 3], [7.5, 17]], c[2]); p.poly([[11, 3], [17, 3], [12.5, 17]], c[2]); p.rect(2, 2, 16, 2.5, c[1]); p.glow(10, 12, 6, c[1], 0.4); },
  bug(p, c) { for (const y of [7, 10.5, 14]) { p.line(4, y - 1, 16, y + 1, c[0]); p.line(16, y - 1, 4, y + 1, c[0]); } p.ellipse(10, 11.5, 4.5, 6.5, c[1]); p.ellipse(10, 4.5, 3, 2.3, c[1]); p.line(9, 3, 6, 0.5, c[1]); p.line(11, 3, 14, 0.5, c[1]); p.rect(9.5, 6.5, 1, 11, c[0]); p.ellipse(8, 9.5, 1.2, 2.5, c[2]); },
  cloud(p, c) { p.circle(6.5, 11.5, 4.5, c[1]); p.circle(11, 8, 5.5, c[1]); p.circle(14.5, 12, 4, c[1]); p.rect(4, 12, 13, 4.5, c[1]); p.circle(10, 7, 2.5, c[2]); for (const x of [6, 10, 14]) p.rect(x, 17.5, 1, 1.5, c[2]); },
  spore(p, c) { p.circle(10, 10, 6.5, c[1]); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; p.circle(10 + Math.cos(a) * 8, 10 + Math.sin(a) * 8, 1.4, c[1]); } p.circle(8, 8.5, 2, c[2]); p.circle(12, 12, 1.4, c[0]); },
  fist(p, c) { p.rect(4, 6, 12, 10, c[1]); for (const x of [4, 7, 10, 13]) { p.rect(x, 4, 3, 4, c[1]); p.px(x + 1, 5, c[2]); } p.rect(4, 15, 12, 3, c[0]); p.rect(3, 9, 3, 6, c[1]); p.rect(5, 9, 10, 1, c[0]); },
  shard(p, c) { p.poly([[17, 2], [13, 10], [4, 18.5], [10, 9]], c[1]); p.poly([[17, 2], [11, 8.5], [13, 10]], c[2]); p.glow(15, 5, 4, c[2], 0.5); },
  flake(p, c) { for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI + Math.PI / 2, x = Math.cos(a) * 8.5, y = Math.sin(a) * 8.5; p.beam(10 - x, 10 - y, 10 + x, 10 + y, 2, c[2]); for (const s of [-1, 1]) { const bx = 10 + x * 0.6 * s, by = 10 + y * 0.6 * s; p.beam(bx, by, bx + Math.cos(a + 0.8 * s) * 3, by + Math.sin(a + 0.8 * s) * 3, 1.3, c[1]); p.beam(bx, by, bx + Math.cos(a - 0.8 * s) * 3, by + Math.sin(a - 0.8 * s) * 3, 1.3, c[1]); } } p.circle(10, 10, 2, c[1]); },
  fireball(p, c) { p.poly([[2, 4], [11, 7], [13, 13], [7, 15]], c[0]); p.poly([[4, 2], [12, 6], [8, 9]], c[1]); p.circle(12.5, 11.5, 5.5, c[1]); p.circle(13, 11, 3.2, c[2]); p.glow(12.5, 11.5, 7, c[2], 0.6); },
  flame(p, c) { p.poly([[10, 1], [15, 8], [16, 13], [13, 18], [7, 18], [4, 13], [5, 9], [8, 11]], c[1]); p.poly([[10, 7], [13, 12], [12, 16], [8, 16], [7, 13]], c[2]); p.glow(10, 13, 6, c[2], 0.5); },
  spikes(p, c) { for (const [x, h] of [[4, 9], [10, 15], [16, 10]]) { p.tri(x - 3, 18, x + 3, 18, x, 18 - h, c[1]); p.tri(x - 1, 17, x + 1, 17, x, 19 - h, c[2]); } p.rect(1, 17, 18, 2, c[0]); },
  fspear(p, c) { p.beam(2.5, 17.5, 13, 7, 1.6, c[1]); p.poly([[18, 2], [11.5, 6], [14, 8.5]], c[2]); for (const [x, y] of [[3, 13], [6, 16], [5, 11.5]]) p.rect(x, y, 1.5, 1.5, c[1]); p.glow(15, 5, 5, c[2], 0.55); },
  fprison(p, c) { p.ellipse(10, 15, 8.5, 3.5, c[0]); for (const [x, h] of [[3, 9], [6.5, 12], [10, 13], [13.5, 12], [17, 9]]) { p.tri(x - 2, 16, x + 2, 16, x, 16 - h, c[1]); p.tri(x - 0.8, 16, x + 0.8, 16, x, 18 - h, c[2]); } p.circle(10, 12, 1.6, c[0]); },
  dfear(p, c) { for (const r of [8.5, 6]) p.ring(10, 10, r, 1, c[0]); p.ellipse(10, 10, 6.5, 3.6, c[1]); p.ellipse(10, 10, 1.2, 3.4, c[0]); p.px(10, 7, c[2]); p.glow(10, 10, 6, c[2], 0.45); },
  sclaw(p, c) { for (const d of [-5, 0, 5]) { p.beam(10 + d * 0.6, 1, 10 + d, 13, 3, (u) => (u < 0.3 ? c[2] : c[1])); p.tri(10 + d - 1.5, 13, 10 + d + 1.5, 13, 10 + d * 1.1, 17, c[2]); } p.ellipse(10, 18, 8, 1.5, c[0]); p.glow(10, 15, 6, c[2], 0.5); },
  dhead(p, c) { p.poly([[3, 9], [9, 5], [15, 6], [19, 10], [14, 12], [17, 15], [10, 16], [4, 14]], c[1]); p.tri(8, 6, 4, 0.5, 10, 5, c[2]); p.tri(12, 5.5, 12, 0, 15, 6, c[2]); p.poly([[14, 12], [19, 10], [19.5, 13], [17, 15]], c[0]); p.px(11, 8, c[2]); p.px(12, 8, c[2]); p.glow(17.5, 12.5, 4, c[2], 0.6); },
  fdragon(p, c) { p.arc(9, 11, 6.5, (u) => 1 + u * 2.4, Math.PI * 0.9, Math.PI * 2.3, c[1]); p.poly([[12, 2], [18.5, 4], [16, 7.5], [12.5, 7]], c[1]); p.tri(13, 2.5, 12, 0, 15, 2.5, c[2]); p.px(15, 4, c[2]); p.poly([[18.5, 4.5], [19.5, 7], [17, 6.5]], c[2]); p.glow(16, 5, 5, c[2], 0.5); },
  meteor(p, c) { p.beam(17, 2, 9, 10, 5, c[0]); p.beam(18, 4, 10, 11, 2, c[1]); p.circle(7.5, 12.5, 5, c[1]); p.circle(7, 13, 3, c[2]); p.glow(7.5, 12.5, 8, c[2], 0.6); p.rect(2, 18, 12, 1, c[0]); },
  swoosh(p, c) { p.arc(10, 10, 8.5, (u) => 0.5 + Math.sin(u * Math.PI) * 3.5, Math.PI * 0.6, Math.PI * 2.1, (u) => (u > 0.7 ? c[2] : c[1])); p.circle(10, 10, 1.5, c[2]); },
  waves(p, c) { p.circle(4, 10, 3, c[2]); for (const [r, k] of [[8, 1], [12, 2], [16, 1]]) p.arc(2, 10, r, 2, -0.9, 0.9, c[k]); },
  shield(p, c) { p.poly([[10, 1.5], [17, 4], [16, 11], [10, 18.5], [4, 11], [3, 4]], c[1]); p.poly([[10, 4], [14.5, 5.5], [14, 10.5], [10, 15.5]], c[2], 0.55); for (const [x, y] of [[7, 7], [10, 10], [7, 12], [12, 6]]) p.rect(x, y, 2, 1, c[0]); },
  wing(p, c) { p.poly([[2, 16], [5, 6], [11, 2], [18, 2], [15, 6], [17, 7], [13, 10], [15, 11.5], [10, 13.5], [11, 15]], c[1]); p.poly([[4, 14], [7, 7], [12, 4], [9, 9]], c[2]); },
  dive(p, c) { p.rect(9, 2, 2, 9, c[2]); p.poly([[3, 9], [17, 9], [10, 18.5]], c[1]); p.tri(6, 10, 14, 10, 10, 15, c[2]); p.rect(4, 3, 1, 5, c[1]); p.rect(15, 3, 1, 5, c[1]); },
  mount(p, c) { p.poly([[2, 18], [5, 10], [10, 7], [17, 2], [18, 6], [14, 10], [15, 18], [12, 18], [11, 13], [7, 14], [6, 18]], c[1]); p.circle(15, 4, 1, c[0]); p.poly([[10, 7], [12, 4], [13, 6]], c[2]); },
  sword(p, c) { p.beam(5, 15, 16.5, 3.5, 3, (u, v) => (v < 0.4 ? c[2] : c[1])); p.beam(2.5, 12, 8, 17.5, 2.2, c[0]); p.beam(2.5, 17.5, 5, 15, 2.5, c[1]); },
  heart(p, c) { p.circle(6.5, 7.5, 4.2, c[1]); p.circle(13.5, 7.5, 4.2, c[1]); p.poly([[2.5, 9], [17.5, 9], [10, 17.5]], c[1]); p.rect(9, 5, 2, 8, c[2]); p.rect(6, 8, 8, 2, c[2]); },
  dash(p, c) { p.poly([[8, 3], [18, 10], [8, 17], [10, 10]], c[1]); for (const [y, w] of [[6, 6], [10, 8], [14, 6]]) p.rect(9 - w, y - 0.5, w - 1, 1.5, c[2]); },
  mountain(p, c) { p.poly([[1, 18], [8, 5], [11, 9], [14, 6], [19, 18]], c[1]); p.poly([[8, 5], [10, 8], [8, 10], [6, 9]], c[2]); p.polyline([[9, 18], [10, 14], [8, 12], [10, 9]], c[0]); p.circle(15, 3, 1.5, c[2]); },
  golem(p, c) { p.rect(5, 6, 10, 9, c[1]); p.rect(7, 2, 6, 5, c[1]); p.rect(8, 4, 1.5, 1.5, c[2]); p.rect(10.5, 4, 1.5, 1.5, c[2]); p.rect(2, 7, 3, 8, c[1]); p.rect(15, 7, 3, 8, c[1]); p.rect(6, 15, 3, 4, c[1]); p.rect(11, 15, 3, 4, c[1]); p.line(7, 9, 10, 12, c[2]); p.glow(10, 5, 4, c[2], 0.4); },
};
// ชนิดสกิล → รูป
const SHAPE = {
  dmlance: "dash", dmbreath: "waves", dmgate: "gate", dmblood: "drop", dmemp: "burst", pspike: "dart", pswarm: "bug", pevolve: "spore", pcocoon: "shield", pqueen: "bug", rauth: "claw", sstab: "dash", sdagger: "dart", sunseal: "burst", sexec: "swoosh", raise: "skull", soulspear: "fspear", rhand: "claw", soulswap: "swap", legion: "skull", deathrealm: "gate", none: "eye", knight: "gate", drain: "drop", boom: "burst", extract: "soul", shspike: "spikes", firesol: "fireball", swap: "swap", domain: "eye",
  pack: "paw", trap: "jaws", hunt: "cross", dart: "dart", pounce: "claw", frenzy: "burst", howl: "gate", execute: "meteor",
  roach: "bug", miasma: "cloud", parasite: "spore", pandemic: "burst", golem: "golem", icering: "spikes", lance: "shard", blizzard: "cloud", bridge: "flake",
  fireball: "fireball", flame: "flame", fspear: "fspear", fbarrage: "fspear", fprison: "fprison", frain: "meteor", fdragon: "fdragon", thorns: "spikes", meteor: "meteor", breath: "flame", tail: "swoosh", roar: "waves", scales: "shield",
  dfire: "fireball", gust: "wing", dive: "dive", crush: "mountain", dfbolt: "fireball", dfswallow: "dhead", dfrain: "meteor", dfsky: "flame",
  dking: "claw", dbreath: "flame", dfear: "dfear", dsclaw: "dhead", dheaven: "dhead", dclaw: "claw", dwing: "wing", dboil: "drop", dgold: "shield", dsky: "meteor", dheart: "heart", dtail: "swoosh", droar: "waves",   // ตำราเผ่ามังกร (รอบ 3)
  spin: "swoosh", dash: "dash", slam: "burst", guard: "shield", punch: "fist", volley: "dart", blast: "burst", heal: "heart", blink: "swap",
  // ตำราเผ่า (รอบ 3)
  bonearmor: "shield", debt: "soul", soulchain: "swoosh", bonerush: "skull", gravefog: "cloud", debtnight: "gate", veil: "eye", pin: "spikes", devour: "soul", twin: "swap", recall: "waves", nightstorm: "burst",
  prey: "cross", leap: "dash", herb: "heart", packhowl: "waves", wolfking: "paw", bloodmoon: "drop", rend: "claw", clawstorm: "swoosh", acid: "drop", egg: "spore", chitin: "shield", locust: "bug", hiveswap: "swap", queen: "bug",
  shatter: "burst", icewall: "spikes", snowstep: "dash", frostarmor: "shield", iceage: "mountain", icetomb: "mountain", icedim: "gate", ancient: "fist",
  hammer: "fist", firewall: "spikes", vent: "burst", bellows: "swoosh", brand: "cross", lavaform: "golem",   // อสูรเพลิง (รอบ 3)
};

function outline(cv) {
  const g = cv.getContext("2d"), W = cv.width, H = cv.height, im = g.getImageData(0, 0, W, H), d = im.data, src = new Uint8ClampedArray(d);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4; if (src[i + 3] > 40) continue;
    let near = false;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < W && Y < H && src[(Y * W + X) * 4 + 3] > 140) near = true; }
    if (near) { d[i] = 10; d[i + 1] = 8; d[i + 2] = 16; d[i + 3] = 255; }
  }
  g.putImageData(im, 0, 0); return cv;
}
const cache = {};
// รูปตามชื่อ (เช่น "sword" "paw") หรือชนิดสกิล (เช่น "meteor") · pal = สาย 0..6 หรือ 7 สีกลาง
export function skillIcon(type, pal = 7) {
  const key = type + pal;
  if (!cache[key]) { const g = G[SHAPE[type] || type] || G.burst, c = PAL[pal] || PAL[7]; cache[key] = outline(paint(20, 20, p => g(p, c))).toDataURL(); }
  return cache[key];
}
export const skillImg = (type, pal, size = 28) => `<img class="ic" src="${skillIcon(type, pal)}" width="${size}" height="${size}" alt="" style="image-rendering:pixelated">`;
