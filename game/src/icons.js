// ไอคอนพิกเซล 16×16 ของทั้งเกม วาดด้วย Painter แล้วแปลงเป็นรูปใช้ในปุ่มและแผง
import { makeIcons, ICON } from "./g5icons.js";
import { hex } from "../vendor/pixelfx/core/index.js";
import { paint } from "./art.js";

const C = Object.fromEntries(Object.entries({
  k: "#14120c", gold: "#e8c44a", gold2: "#a8822a", goldL: "#fff0a8", wood: "#9a6a3a", wood2: "#5e3b24", woodL: "#c8965a", stone: "#9a9aa2", stone2: "#5c5c66", stoneL: "#d0d0d6",
  iron: "#7f95a8", iron2: "#46586a", ironL: "#c4d4e0", red: "#d8553c", red2: "#8a2a1a", green: "#6fb04a", green2: "#3a7230", greenL: "#b4e07a", blue: "#4a8ad0", blue2: "#24508a", blueL: "#a8d4ff",
  skin: "#e8c8a0", cream: "#ece4cc", cream2: "#b8ae90", purple: "#9a6ce0", purple2: "#5a3a9a", orange: "#f08a2c", yellow: "#ffd84a", white: "#ffffff", grey: "#70706a", bone: "#e4dcc4", ice: "#bfe8ff", pink: "#f07aa0",
}).map(([k, v]) => [k, hex(v)]));

const D = {
  gold(p) { p.ellipse(8, 11, 6, 3, C.gold2); p.ellipse(8, 10, 6, 3, C.gold); p.ellipse(8, 7, 5, 2.5, C.gold2); p.ellipse(8, 6, 5, 2.5, C.gold); p.rect(6, 5, 3, 1, C.goldL); p.rect(5, 9, 2, 1, C.goldL); },
  pop(p) { p.circle(8, 4.5, 2.8, C.skin); p.rect(5, 2, 6, 2, C.wood2); p.rect(4, 8, 8, 7, C.cream); p.rect(4, 8, 8, 1, C.cream2); p.rect(10, 9, 2, 6, C.cream2); },
  food(p) { p.ellipse(8, 10, 6, 4.5, C.wood); p.ellipse(8, 9, 5, 3.5, C.woodL); p.rect(4, 8, 8, 1, C.gold); p.line(8, 2, 8, 6, C.gold2); p.line(6, 3, 8, 6, C.gold); p.line(10, 3, 8, 6, C.gold); p.px(6, 9, C.goldL); },
  wood(p) { p.rect(2, 9, 12, 4, C.wood); p.rect(2, 9, 12, 1, C.woodL); p.rect(2, 12, 12, 1, C.wood2); p.rect(4, 5, 10, 4, C.wood); p.rect(4, 5, 10, 1, C.woodL); p.circle(3, 11, 1.6, C.woodL); p.px(3, 11, C.wood2); p.circle(13, 7, 1.6, C.woodL); p.px(13, 7, C.wood2); },
  stone(p) { p.poly([[2, 13], [3, 7], [7, 4], [12, 5], [14, 10], [13, 13]], C.stone2); p.poly([[3, 12], [4, 7], [7, 5], [11, 6], [13, 10], [12, 12]], C.stone); p.poly([[4, 8], [7, 5], [10, 6], [7, 8]], C.stoneL); },
  iron(p) { p.poly([[2, 12], [4, 7], [12, 7], [14, 12]], C.iron2); p.poly([[3, 11], [5, 8], [11, 8], [13, 11]], C.iron); p.rect(5, 8, 5, 1, C.ironL); p.poly([[5, 6], [6, 3], [10, 3], [11, 6]], C.iron); p.rect(7, 3, 2, 1, C.ironL); },
  tools(p) { p.line(4, 13, 11, 4, C.wood); p.line(5, 13, 12, 4, C.wood2); p.rect(9, 2, 5, 3, C.iron); p.rect(9, 2, 5, 1, C.ironL); p.rect(12, 4, 2, 2, C.iron2); },
  med(p) { p.rect(6, 2, 4, 2, C.wood); p.rect(5, 4, 6, 1, C.cream2); p.poly([[5, 5], [11, 5], [13, 10], [12, 14], [4, 14], [3, 10]], C.ice); p.poly([[4, 10], [12, 10], [12, 13], [4, 13]], C.green); p.rect(5, 10, 6, 1, C.greenL); p.px(6, 7, C.white); },
  arms(p) { p.line(3, 13, 12, 4, C.ironL); p.line(4, 13, 13, 4, C.iron); p.line(12, 3, 13, 3, C.ironL); p.line(3, 10, 6, 13, C.gold2); p.rect(2, 13, 2, 2, C.wood2); },
  happy(p) { p.circle(8, 8, 6.5, C.gold2); p.circle(8, 8, 5.5, C.gold); p.rect(5, 6, 2, 2, C.k); p.rect(9, 6, 2, 2, C.k); p.rect(5, 10, 6, 1, C.k); p.px(4, 9, C.k); p.px(11, 9, C.k); },
  sad(p) { p.circle(8, 8, 6.5, C.iron2); p.circle(8, 8, 5.5, C.iron); p.rect(5, 6, 2, 2, C.k); p.rect(9, 6, 2, 2, C.k); p.rect(5, 10, 6, 1, C.k); p.px(4, 11, C.k); p.px(11, 11, C.k); },
  troop(p) { p.poly([[3, 2], [13, 2], [13, 9], [8, 14], [3, 9]], C.red2); p.poly([[4, 3], [12, 3], [12, 8], [8, 12], [4, 8]], C.red); p.rect(7, 4, 2, 6, C.cream); p.rect(5, 6, 6, 2, C.cream); },
  room(p) { p.poly([[1, 8], [8, 2], [15, 8]], C.red2); p.poly([[3, 8], [8, 4], [13, 8]], C.red); p.rect(3, 8, 10, 6, C.cream); p.rect(7, 10, 3, 4, C.wood2); p.rect(11, 9, 2, 5, C.cream2); },
  water(p) { p.poly([[8, 2], [12, 9], [11, 12], [8, 14], [5, 12], [4, 9]], C.blue2); p.poly([[8, 4], [11, 9], [10, 12], [8, 13], [6, 12], [5, 9]], C.blue); p.rect(6, 9, 1, 2, C.blueL); },
  // แท็บ
  city(p) { p.rect(2, 7, 12, 7, C.stone); p.rect(2, 7, 12, 1, C.stoneL); for (const x of [2, 6, 10, 13]) p.rect(x, 5, x === 13 ? 1 : 2, 2, C.stone); p.rect(6, 2, 4, 5, C.stone); p.rect(6, 2, 4, 1, C.stoneL); p.rect(7, 10, 2, 4, C.wood2); p.rect(12, 8, 2, 6, C.stone2); p.rect(8, 0, 1, 2, C.k); p.rect(9, 0, 3, 2, C.red); },
  build(p) { p.line(3, 13, 10, 6, C.wood); p.line(4, 14, 11, 7, C.wood2); p.poly([[7, 3], [12, 2], [14, 5], [12, 8], [9, 7]], C.iron); p.line(8, 3, 12, 3, C.ironL); p.rect(12, 5, 2, 2, C.iron2); },
  people(p) { p.circle(5, 5, 2.2, C.skin); p.rect(2, 8, 6, 6, C.green); p.circle(11, 6, 2.2, C.skin); p.rect(8, 9, 6, 5, C.blue); p.rect(8, 9, 1, 5, C.blue2); p.rect(3, 3, 4, 1, C.wood2); p.rect(9, 4, 4, 1, C.gold2); },
  army(p) { p.line(3, 13, 12, 3, C.ironL); p.line(4, 13, 13, 3, C.iron); p.line(13, 13, 4, 3, C.ironL); p.line(12, 13, 3, 3, C.iron); p.rect(2, 12, 3, 2, C.gold2); p.rect(11, 12, 3, 2, C.gold2); },
  diplo(p) { p.rect(3, 3, 10, 10, C.cream); p.rect(3, 3, 10, 1, C.white); p.rect(12, 3, 1, 10, C.cream2); for (const y of [5, 7, 9]) p.rect(5, y, 6, 1, C.cream2); p.circle(10, 11.5, 2.2, C.red); p.px(10, 11, C.red2); p.rect(2, 2, 12, 1, C.wood); p.rect(2, 13, 12, 1, C.wood); },
  policy(p) { p.poly([[2, 12], [2, 5], [5, 8], [8, 3], [11, 8], [14, 5], [14, 12]], C.gold2); p.poly([[3, 11], [3, 7], [5, 9], [8, 5], [11, 9], [13, 7], [13, 11]], C.gold); p.rect(2, 12, 12, 2, C.gold2); p.px(8, 9, C.red); p.px(5, 10, C.blue); p.px(11, 10, C.green); p.rect(4, 12, 8, 1, C.goldL); },
  trade(p) { p.rect(7.5, 2, 1, 11, C.wood2); p.rect(3, 3, 10, 1, C.wood); p.line(3, 4, 1, 9, C.stone2); p.line(3, 4, 5, 9, C.stone2); p.line(12, 4, 10, 9, C.stone2); p.line(12, 4, 14, 9, C.stone2); p.rect(1, 9, 5, 2, C.gold); p.rect(10, 9, 5, 2, C.gold); p.rect(5, 13, 6, 1, C.wood2); },
  path(p) { p.poly([[8, 1], [10, 6], [15, 6], [11, 9], [13, 14], [8, 11], [3, 14], [5, 9], [1, 6], [6, 6]], C.purple2); p.poly([[8, 3], [9.5, 7], [13, 7], [10, 9], [11, 12], [8, 10], [5, 12], [6, 9], [3, 7], [6.5, 7]], C.purple); p.px(8, 6, C.white); },
  news(p) { p.rect(3, 2, 10, 12, C.cream); p.rect(12, 2, 1, 12, C.cream2); p.rect(2, 1, 12, 2, C.wood); p.rect(2, 13, 12, 2, C.wood); for (const y of [5, 7, 9, 11]) p.rect(5, y, y === 11 ? 4 : 6, 1, C.grey); },
  world(p) { p.circle(8, 8, 6.5, C.blue2); p.circle(8, 8, 5.5, C.blue); p.poly([[4, 5], [8, 4], [9, 7], [6, 9], [4, 8]], C.green); p.poly([[10, 9], [12, 8], [12, 11], [9, 12]], C.green); p.px(5, 5, C.blueL); },
  // คำสั่ง
  possess(p) { p.ellipse(8, 8, 7, 4.5, C.k); p.ellipse(8, 8, 6, 3.5, C.cream); p.circle(8, 8, 3, C.purple); p.circle(8, 8, 1.4, C.k); p.px(7, 7, C.white); },
  move(p) { p.poly([[5, 2], [9, 2], [9, 9], [14, 11], [14, 14], [5, 14]], C.wood2); p.poly([[6, 3], [8, 3], [8, 10], [13, 12], [13, 13], [6, 13]], C.wood); p.rect(6, 13, 8, 1, C.k); p.rect(6, 3, 2, 1, C.woodL); },
  farm(p) { p.line(4, 14, 11, 3, C.wood); p.rect(9, 2, 5, 2, C.iron); p.rect(12, 4, 2, 3, C.iron); p.rect(9, 2, 5, 1, C.ironL); },
  forage(p) { p.poly([[2, 7], [14, 7], [12, 14], [4, 14]], C.wood2); p.poly([[3, 8], [13, 8], [11, 13], [5, 13]], C.wood); p.rect(3, 10, 10, 1, C.woodL); p.circle(6, 6, 2, C.red); p.circle(10, 6, 2, C.green); p.px(8, 3, C.green2); },
  axe(p) { p.line(4, 14, 10, 4, C.wood); p.line(5, 14, 11, 4, C.wood2); p.poly([[8, 2], [13, 3], [14, 8], [10, 7]], C.iron); p.line(13, 3, 14, 8, C.ironL); },
  post(p) { p.rect(3, 6, 10, 8, C.stone); p.rect(3, 6, 10, 1, C.stoneL); p.poly([[1, 6], [8, 1], [15, 6]], C.wood2); p.poly([[3, 6], [8, 2.5], [13, 6]], C.wood); p.rect(6, 9, 4, 5, C.k); p.rect(7, 11, 2, 3, C.orange); },
  auto(p) { p.circle(8, 8, 5.5, C.stone2); p.circle(8, 8, 4.5, C.stone); for (const [x, y] of [[7, 1], [7, 13], [1, 7], [13, 7]]) p.rect(x, y, 2, 2, C.stone); for (const [x, y] of [[3, 3], [11, 3], [3, 11], [11, 11]]) p.rect(x, y, 2, 2, C.stone2); p.circle(8, 8, 2, C.k); },
  train(p) { p.poly([[1, 4], [8, 6], [8, 14], [1, 12]], C.cream); p.poly([[15, 4], [8, 6], [8, 14], [15, 12]], C.cream2); p.rect(7.5, 5, 1, 9, C.wood2); for (const y of [7, 9, 11]) { p.line(2, y - 1, 6, y, C.grey); p.line(10, y, 14, y - 1, C.grey); } },
  demolish(p) { p.line(3, 3, 12, 12, C.red); p.line(4, 3, 13, 12, C.red2); p.line(12, 3, 3, 12, C.red); p.line(13, 3, 4, 12, C.red2); },
  curse(p) { p.ellipse(8, 7, 5.5, 5, C.bone); p.rect(5, 11, 6, 3, C.bone); p.rect(5, 6, 2, 3, C.k); p.rect(9, 6, 2, 3, C.k); p.px(8, 10, C.k); p.rect(6, 12, 1, 2, C.k); p.rect(8, 12, 1, 2, C.k); p.rect(10, 12, 1, 2, C.k); p.rect(4, 3, 3, 1, C.white); },
  pact(p) { p.poly([[1, 6], [5, 5], [9, 8], [8, 11], [4, 10], [1, 10]], C.skin); p.poly([[15, 6], [11, 5], [7, 8], [8, 11], [12, 10], [15, 10]], C.woodL); p.rect(0, 5, 2, 6, C.blue); p.rect(14, 5, 2, 6, C.red); p.line(6, 8, 9, 10, C.wood2); },
  ally(p) { p.poly([[3, 2], [13, 2], [13, 9], [8, 14], [3, 9]], C.blue2); p.poly([[4, 3], [12, 3], [12, 8], [8, 12], [4, 8]], C.blue); p.poly([[8, 4], [9, 6.5], [11.5, 6.5], [9.5, 8], [10.5, 10.5], [8, 9], [5.5, 10.5], [6.5, 8], [4.5, 6.5], [7, 6.5]], C.gold); },
  breakp(p) { p.poly([[3, 2], [7, 2], [8, 6], [6, 9], [8, 14], [3, 14]], C.cream); p.poly([[10, 2], [13, 2], [13, 14], [11, 14], [9, 9], [11, 6]], C.cream2); p.line(8, 2, 9, 6, C.red); p.line(9, 6, 7, 9, C.red); p.line(7, 9, 9, 14, C.red); },
  gift(p) { p.rect(2, 7, 12, 7, C.red); p.rect(2, 7, 12, 1, C.pink); p.rect(1, 5, 14, 3, C.red2); p.rect(7, 5, 2, 9, C.gold); p.poly([[8, 5], [4, 2], [5, 5]], C.gold); p.poly([[8, 5], [12, 2], [11, 5]], C.gold); },
  envoy(p) { p.rect(3, 1, 1, 14, C.wood2); p.poly([[4, 2], [14, 3], [11, 6], [14, 9], [4, 9]], C.cream); p.poly([[4, 2], [14, 3], [12, 5], [4, 5]], C.white); p.circle(8, 5.5, 1.6, C.blue); },
  tax(p) { p.poly([[4, 5], [12, 5], [14, 10], [12, 14], [4, 14], [2, 10]], C.wood2); p.poly([[5, 6], [11, 6], [13, 10], [11, 13], [5, 13], [3, 10]], C.wood); p.rect(6, 3, 4, 2, C.wood2); p.rect(5, 5, 6, 1, C.gold); p.rect(7, 8, 2, 4, C.gold); p.rect(6, 9, 4, 1, C.gold); },
  feast(p) { p.rect(3, 5, 8, 9, C.wood); p.rect(3, 5, 8, 1, C.woodL); p.rect(3, 8, 8, 1, C.stone2); p.rect(3, 12, 8, 1, C.stone2); p.rect(11, 7, 3, 1, C.wood2); p.rect(13, 7, 1, 5, C.wood2); p.rect(11, 11, 3, 1, C.wood2); p.ellipse(7, 4, 4.5, 2.2, C.white); p.circle(5, 3, 1.5, C.white); p.circle(9, 2.5, 1.6, C.cream); },
  dep(p) { p.rect(2, 9, 12, 5, C.wood); p.rect(2, 9, 12, 1, C.woodL); p.rect(7, 10, 2, 2, C.gold); p.rect(7, 1, 2, 5, C.green); p.poly([[4, 5], [12, 5], [8, 9]], C.green); },
  wd(p) { p.rect(2, 9, 12, 5, C.wood); p.rect(2, 9, 12, 1, C.woodL); p.rect(7, 10, 2, 2, C.gold); p.rect(7, 4, 2, 5, C.gold); p.poly([[4, 5], [12, 5], [8, 1]], C.gold); },
  smith(p) { p.rect(3, 6, 10, 3, C.iron); p.rect(3, 6, 10, 1, C.ironL); p.poly([[1, 6], [3, 6], [3, 8]], C.iron); p.rect(6, 9, 4, 3, C.iron2); p.rect(4, 12, 8, 2, C.iron2); p.px(12, 3, C.orange); p.px(10, 2, C.yellow); p.px(13, 5, C.yellow); },
  // เตือนและสถานะ
  raid(p) { p.poly([[8, 1], [15, 14], [1, 14]], C.red2); p.poly([[8, 3], [13, 13], [3, 13]], C.red); p.rect(7, 6, 2, 4, C.white); p.rect(7, 11, 2, 2, C.white); },
  plague(p) { p.circle(8, 8, 5, C.green2); p.circle(8, 8, 4, C.green); for (const [x, y] of [[8, 1], [8, 14], [1, 8], [14, 8], [3, 3], [12, 3], [3, 12], [12, 12]]) p.rect(x, y, 1.5, 1.5, C.green2); p.px(6, 7, C.greenL); p.px(10, 9, C.k); p.px(7, 10, C.k); },
  drought(p) { p.circle(8, 8, 3.5, C.orange); p.circle(8, 8, 2.5, C.yellow); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; p.line(8 + Math.cos(a) * 5, 8 + Math.sin(a) * 5, 8 + Math.cos(a) * 7, 8 + Math.sin(a) * 7, C.orange); } },
  sick(p) { p.rect(6, 2, 4, 12, C.red); p.rect(2, 6, 12, 4, C.red); p.rect(6, 2, 4, 1, C.pink); p.rect(2, 6, 4, 1, C.pink); },
  home(p) { p.poly([[1, 8], [8, 2], [15, 8]], C.wood2); p.poly([[3, 8], [8, 4], [13, 8]], C.wood); p.rect(3, 8, 10, 6, C.cream); p.rect(7, 10, 3, 4, C.wood2); },
  info(p) { p.circle(8, 8, 6.5, C.blue2); p.circle(8, 8, 5.5, C.blue); p.rect(7, 4, 2, 2, C.white); p.rect(7, 7, 2, 5, C.white); },
  heart(p) { p.circle(5, 6, 3.4, C.red); p.circle(11, 6, 3.4, C.red); p.poly([[2, 7], [14, 7], [8, 14]], C.red); p.px(4, 5, C.pink); p.px(5, 4, C.pink); },
  bag(p) { p.poly([[4, 5], [12, 5], [14, 14], [2, 14]], C.wood2); p.poly([[5, 6], [11, 6], [13, 13], [3, 13]], C.wood); p.rect(6, 2, 4, 3, C.wood2); p.rect(7, 3, 2, 2, C.k); p.rect(6, 8, 4, 3, C.gold2); p.px(8, 9, C.goldL); },
  mpotion(p) { p.rect(6, 1, 4, 2, C.wood); p.rect(7, 3, 2, 3, C.ice); p.circle(8, 10, 4.5, C.ice); p.circle(8, 10.5, 3.6, C.blue); p.px(6, 9, C.ironL); },
  potion(p) { p.rect(6, 1, 4, 2, C.wood); p.rect(7, 3, 2, 3, C.ice); p.circle(8, 10, 4.5, C.ice); p.circle(8, 10.5, 3.6, C.red); p.px(6, 9, C.pink); },
  leave(p) { p.rect(3, 2, 8, 12, C.wood2); p.rect(4, 3, 6, 11, C.wood); p.px(9, 8, C.gold); p.poly([[10, 6], [15, 8], [10, 10]], C.gold); p.rect(8, 7.5, 3, 1, C.gold); },
  atk(p) { p.line(3, 13, 12, 4, C.white); p.line(4, 13, 13, 4, C.ironL); p.line(4, 14, 13, 5, C.iron); p.line(2, 10, 6, 14, C.gold); p.rect(1, 13, 2, 2, C.wood); },
  skill(p) { p.poly([[9, 1], [4, 9], [8, 9], [6, 15], [12, 6], [8, 6]], C.gold2); p.poly([[9, 3], [6, 8], [9, 8], [7, 12], [11, 7], [8, 7]], C.yellow); },
  sound(p) { p.rect(2, 6, 3, 4, C.cream); p.poly([[5, 6], [9, 2], [9, 14], [5, 10]], C.cream); p.line(11, 5, 12, 8, C.cream2); p.line(12, 8, 11, 11, C.cream2); p.line(13, 3, 15, 8, C.cream2); p.line(15, 8, 13, 13, C.cream2); },
  mute(p) { p.rect(2, 6, 3, 4, C.grey); p.poly([[5, 6], [9, 2], [9, 14], [5, 10]], C.grey); p.line(11, 5, 15, 11, C.red); p.line(15, 5, 11, 11, C.red); },
  time(p) { p.circle(8, 8, 6.5, C.wood2); p.circle(8, 8, 5.5, C.cream); p.rect(7.5, 4, 1, 4, C.k); p.rect(8, 8, 3, 1, C.k); },
  rank(p) { p.poly([[2, 3], [8, 7], [14, 3], [14, 6], [8, 10], [2, 6]], C.gold); p.poly([[2, 8], [8, 12], [14, 8], [14, 11], [8, 15], [2, 11]], C.gold2); },
  rel(p) { p.circle(5, 6, 3.2, C.pink); p.circle(11, 6, 3.2, C.pink); p.poly([[2, 7], [14, 7], [8, 14]], C.pink); p.px(4, 5, C.white); },
  ok(p) { p.line(3, 8, 6, 12, C.green); p.line(6, 12, 13, 4, C.green); p.line(3, 9, 6, 13, C.green2); p.line(6, 13, 13, 5, C.green2); },
  caravan(p) { p.rect(2, 6, 10, 5, C.wood); p.rect(2, 3, 10, 3, C.cream); p.rect(2, 3, 10, 1, C.white); p.circle(4, 12, 2, C.wood2); p.circle(10, 12, 2, C.wood2); p.rect(12, 9, 3, 1, C.wood2); },
};
Object.assign(D, {
  bread(p) { p.ellipse(8, 9, 6.5, 4.5, C.wood2); p.ellipse(8, 8.5, 5.5, 3.6, C.woodL); p.ellipse(7, 7.5, 4, 2, C.goldL, 0.6); for (const x of [5, 8, 11]) p.line(x, 6, x + 1, 9, C.wood); },
  quest(p) { p.rect(3, 2, 10, 12, C.cream); p.rect(3, 2, 10, 1, C.white); p.rect(12, 3, 1, 11, C.cream2); p.rect(2, 2, 2, 2, C.cream2); p.rect(12, 12, 2, 2, C.cream2); for (const y of [5, 7, 9]) p.rect(5, y, 6, 1, C.grey); p.circle(10, 11.5, 1.8, C.red); p.px(10, 11, C.white); },
  tech(p) { p.rect(6, 2, 4, 1, C.stoneL); p.rect(7, 3, 2, 4, C.ice); p.poly([[7, 7], [9, 7], [13, 13], [12, 14], [4, 14], [3, 13]], C.ice); p.poly([[5, 11], [11, 11], [12.5, 13.5], [3.5, 13.5]], C.purple); p.px(6, 12, C.white); p.px(9, 10, C.blueL); p.px(8, 5, C.white); },
  crown(p) { p.poly([[2, 12], [2, 5], [5, 8], [8, 3], [11, 8], [14, 5], [14, 12]], C.gold2); p.poly([[3, 11], [3, 7], [5, 9], [8, 5], [11, 9], [13, 7], [13, 11]], C.gold); p.rect(2, 12, 12, 2, C.gold2); p.rect(3, 12, 10, 1, C.goldL); p.px(8, 9, C.red); p.px(5, 10, C.blue); p.px(11, 10, C.blue); },
  chat(p) { p.poly([[2, 3], [14, 3], [14, 10], [8, 10], [5, 14], [5, 10], [2, 10]], C.k); p.poly([[3, 4], [13, 4], [13, 9], [7.5, 9], [6, 11.5], [6, 9], [3, 9]], C.cream); for (const x of [5, 8, 11]) p.px(x, 6.5, C.grey); },
  ping(p) { p.poly([[8, 14], [4, 7], [4, 5], [6, 2], [10, 2], [12, 5], [12, 7]], C.red2); p.poly([[8, 12.5], [5, 7], [5, 5.5], [6.5, 3], [9.5, 3], [11, 5.5], [11, 7]], C.red); p.circle(8, 6, 1.7, C.white); },
  boss(p) { p.circle(8, 7, 5.5, C.k); p.circle(8, 7, 4.6, C.bone); p.rect(5, 10, 6, 4, C.bone); p.rect(5, 6, 2, 2, C.k); p.rect(9, 6, 2, 2, C.k); p.px(5, 6, C.red); p.px(9, 6, C.red); p.rect(7.5, 9, 1, 2, C.k); for (const x of [6, 8, 10]) p.rect(x, 12, 1, 2, C.k); p.tri(3, 1, 2, 5, 5, 4, C.red2); p.tri(13, 1, 14, 5, 11, 4, C.red2); },
  up(p) { p.poly([[8, 2], [14, 8], [10.5, 8], [10.5, 14], [5.5, 14], [5.5, 8], [2, 8]], C.green2); p.poly([[8, 3.5], [12, 7.5], [9.5, 7.5], [9.5, 13], [6.5, 13], [6.5, 7.5], [4, 7.5]], C.green); p.line(8, 4, 6, 7, C.greenL); },
  vassal(p) { for (const [x, y] of [[5, 5], [10, 10]]) { p.circle(x, y, 3.4, C.iron2); p.circle(x, y, 2.2, C.k, 1); p.circle(x, y, 2.1, C.iron); p.circle(x, y, 1.1, C.k); } p.line(7, 7, 8, 8, C.ironL); },
  office(p) { p.circle(8, 6, 3, C.skin); p.poly([[4, 4], [8, 0.5], [12, 4]], C.purple2); p.rect(4, 4, 8, 1, C.gold); p.poly([[3, 15], [4, 10], [12, 10], [13, 15]], C.purple); p.rect(7, 10, 2, 5, C.gold); },
  season(p) { p.poly([[4, 2], [12, 2], [12, 4], [9, 8], [12, 12], [12, 14], [4, 14], [4, 12], [7, 8], [4, 4]], C.wood2); p.poly([[5, 3], [11, 3], [8, 7]], C.ice); p.poly([[8, 9], [11, 13], [5, 13]], C.gold); p.rect(3, 1, 10, 1, C.woodL); p.rect(3, 14, 10, 1, C.woodL); },
  hold(p) { p.rect(3, 6, 10, 8, C.stone); p.rect(3, 6, 10, 1, C.stoneL); for (const x of [3, 7, 11]) p.rect(x, 3, 2, 3, C.stone); p.rect(7, 9, 2, 5, C.wood2); p.rect(12, 7, 1, 7, C.stone2); },
  glory(p) { p.poly([[8, 1], [10, 6], [15, 6], [11, 9], [12.5, 14], [8, 11], [3.5, 14], [5, 9], [1, 6], [6, 6]], C.gold2); p.poly([[8, 3], [9.5, 7], [12.5, 7], [10, 9], [11, 12], [8, 10], [5, 12], [6, 9], [3.5, 7], [6.5, 7]], C.gold); p.px(7, 6, C.goldL); },
  // หน้าจอปกครอง: ตั้งค่า กุญแจล็อก ถนน
  gear(p) { for (const [x, y] of [[7, 0], [7, 13], [0, 7], [13, 7], [2, 2], [11, 2], [2, 11], [11, 11]]) p.rect(x, y, 3, 3, C.stone2); p.circle(8, 8, 5.5, C.stone2); p.circle(8, 8, 4.5, C.stoneL); p.circle(8, 8, 2, C.k); p.px(6, 5, C.white); },
  lock(p) { p.rect(5, 2, 6, 2, C.stone2); p.rect(4, 3, 2, 5, C.stone2); p.rect(10, 3, 2, 5, C.stone2); p.rect(3, 7, 10, 8, C.gold2); p.rect(4, 8, 8, 6, C.gold); p.rect(7, 10, 2, 3, C.k); p.rect(4, 8, 8, 1, C.goldL); },
  road(p) { p.poly([[5, 1], [11, 1], [15, 15], [1, 15]], C.wood2); p.poly([[6, 1], [10, 1], [14, 15], [2, 15]], C.woodL); for (const y of [2, 6, 10]) p.rect(7.5, y, 1, 2.5, C.cream); },
});
// ของประจำสาย 7 ชนิด
const SP = [C.bone, C.purple, C.wood, C.green, C.ice, C.orange, C.gold];
SP.forEach((c, i) => { D["s" + i] = p => { p.poly([[8, 1], [13, 6], [11, 14], [5, 14], [3, 6]], C.k); p.poly([[8, 2.5], [12, 6.5], [10.5, 13], [5.5, 13], [4, 6.5]], c); p.poly([[8, 2.5], [8, 13], [5.5, 13], [4, 6.5]], C.white, 0.25); p.px(7, 5, C.white); }; });

// ไอคอนแบบ gonna5 (พิกเซล 12×12 ขอบดำ) สำหรับชื่อที่มีคู่ · ชื่อที่ไม่มีคู่ใช้ภาพเดิมของเกม
const G5 = {
  gold: "gold", pop: "pop", food: "food", wood: "wood", stone: "stone", iron: "iron", tools: "tools", arms: "arms",
  happy: "happy", sad: "angry", troop: "soldier", room: "house", city: "castle", build: "build", people: "pop",
  army: "squad", diplo: "peace", policy: "crown", trade: "merchantship", path: "road", news: "scroll", world: "map",
  farm: "farm", forage: "basket", axe: "axe", post: "job", train: "recruit", curse: "curse", pact: "peace", ally: "flag",
  gift: "gift", tax: "tax", feast: "festival", plague: "plague", drought: "drought", home: "house", heart: "heart",
  sound: "sound", mute: "mute", time: "sun", rank: "star", crown: "crown", season: "leaf", hold: "castle", glory: "star",
  road: "road", raid: "bandit", smith: "smithy", quest: "scroll", rel: "heart", caravan: "crate", bread: "food",
  demolish: "pick", auto: "system", info: "points", ok: "flag", vassal: "crown", up: "points", bag: "crate", move: "step",
  boss: "war", atk: "war", tech: "plan", office: "hall", water: "rain",
  ship: "merchantship", warship: "warship", boat: "boat", fish: "fishing", shipyard: "shipyard",
};
let g5set = null;
const g5icon = name => {
  const key = G5[name] || (name.startsWith("g5:") ? name.slice(3) : "");      // "g5:ชื่อ" = เรียกไอคอน gonna5 ตรง ๆ ด้วยชื่อในชุด
  if (!key || typeof document === "undefined") return null;
  if (!g5set) g5set = makeIcons();
  const rgba = g5set[key]; if (!rgba) return null;
  const n = ICON, cv = document.createElement("canvas"); cv.width = cv.height = n * 2;
  const src = document.createElement("canvas"); src.width = src.height = n; src.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(rgba), n, n), 0, 0);
  const g = cv.getContext("2d"); g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0, n * 2, n * 2);
  return cv.toDataURL();
};
const cache = {};
export function iconURL(name) {
  if (!cache[name]) cache[name] = g5icon(name) || paint(16, 16, D[name] || D.info).toDataURL();
  return cache[name];
}
// แท็ก <img> พร้อมใช้ในข้อความ HTML
export const ic = (name, size = 16) => `<img class="ic" src="${iconURL(name)}" width="${size}" height="${size}" alt="">`;
export const imgURL = canvas => canvas.toDataURL();
