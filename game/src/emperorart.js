// จักรพรรดิ: ร่างผู้เล่นของ 7 สาย (ชาย/หญิง) สูงเพรียว โค้ตยาวถึงเข่า ผมยุ่งปรกตา ตาเรืองแสง มงกุฎตามสาย
import { paint } from "./art.js";
import { hex, mix } from "./grade.js";
import { hex as rawHex } from "../vendor/pixelfx/core/index.js";

export const EMP = { w: 24, h: 34, frames: 3, hand: [16, 18] };   // hand = จุดจับอาวุธ (หันขวา)
const K = hex("#120e18"), SHADOW = hex("#10141c"), WHITE = hex("#f6f2e6");

// ภาพต้นแบบ: o เส้นขอบ, h/H/L ผม, S/s ผิว, k ขนตา, E ตา, c/C/D โค้ต (มืด กลาง สว่าง), A/a ซับใน/ขอบ, I/i เสื้อใน, B เข็มขัด, G หัวเข็มขัด
const HEAD = {
  M: [
    "...........oo...........",
    ".........ooHHo.o........",
    "........ohHHLHoHo.......",
    ".......ohHHLLHHHHo......",
    ".......ohhHHHHHHHHo.....",
    "........ohhkHHkHHo......",
    "........ohsESSESSo......",
    ".........ohsSSSSo.......",
    "..........oosSSo........",
  ],
  F: [
    "...........o............",
    ".........ooHoo..........",
    "........ohHHHLHo........",
    ".......ohHHLLHHHo.......",
    ".......ohhHHHHHHHo......",
    ".......ohhhkHHkHHo......",
    ".......ohhsESSESHo......",
    ".......ohhhsSSSSHo......",
    ".......ohhhosSSoHo......",
    "......ohhhho...oHo......",
    ".....ohhhhho...oo.......",
    "..ohhHHhhho.............",
    "..ohHhhHho..............",
    "..ohHhhHo...............",
    "...ohHho................",
    "...ohho.................",
    "....oo..................",
  ],
};
const BODY = {   // แถว 8..19: คอเสื้อตั้ง ไหล่ แขน ลำตัว
  M: [
    ".......oo......oo.......",
    "......oDCooossooCo......",
    "....oDDDCcoIIocCCo......",
    "....oDCcCCAIiAcCco......",
    "....oDCcCCAIiAcCco......",
    "....oDCcCCAIiAcCco......",
    "....oDCcCCAIiAcCco......",
    "....oDCcCCABGAcCco......",
    "....oDCcCCAIiAcCco......",
    "....oaacCCA..Acaao......",
    "....oSsocCA..AcSSo......",
    ".....oo........oo.......",
  ],
  F: [
    ".......oo......oo.......",
    "......oDCooossooCo......",
    ".....oDDCcoIIocCo.......",
    ".....oDCcCAIiAcCco......",
    ".....oDCcCAIiAcCco......",
    ".....oDCcCAIiAcCco......",
    ".....oDCcCAIiAcCco......",
    ".....oDCcCABGAcCco......",
    ".....oDCcCAIiAcCco......",
    ".....oaacCA..Acaao......",
    ".....oSsocA..AcSSo......",
    "......oo.......oo.......",
  ],
};
const SKIRT = {  // แถว 16..25: ชายโค้ตยาวถึงเข่า แหวกด้านหน้า
  M: [
    "......oCCCA..AcCo.......",
    "......oCCCA..AcCco......",
    "......oDCCA..AcCco......",
    "......oDCCA...AcCo......",
    ".....oDCCCA...AccCo.....",
    ".....oDCCCA...AccCo.....",
    ".....oDCCCA....AcCo.....",
    "....oDCCCCA....AccCo....",
    "....oaaaaao....oaaao....",
    ".....ooooo......ooo.....",
  ],
  F: [
    "......oCCCA..AcCo.......",
    "......oCCCA..AcCo.......",
    "......oDCCA..AccCo......",
    "......oDCCA...AcCo......",
    ".....oDCCCA...AccCo.....",
    ".....oDCCCA....AcCo.....",
    "....oDCCCCA....AccCo....",
    "...oDCCCCCA....AcccCo...",
    "...oaaaaaao....oaaaao...",
    "....oooooo......oooo....",
  ],
};
// มงกุฎ/เครื่องประดับหัวของแต่ละสาย (ต้นแบบเริ่มที่ x 7, y 0): g โลหะมืด G โลหะ W สว่างสุด J อัญมณี
const CROWN = [
  ["...W.W.W...", "..oWoWoWo..", "..gWWJWWWo."],                 // เนโคร: มงกุฎกระดูก
  ["...........", "...........", "..ogggJggo."],                 // เงา: วงดำ อัญมณีน้ำเงิน
  ["...........", "...........", "..gGgGJGgGo"],                 // สัตว์ป่า: วงสำริด
  ["...........", "...........", "..ogggJggo."],                 // โรคระบาด
  ["..W..W..W..", ".oWo.WJ.Wo.", ".oGWWGJGWWo"],                 // น้ำแข็ง: มงกุฎผลึก
  ["...J..J.J..", "..JGo.GJGo.", "..oGGGWGGGo"],                 // ไฟ: มงกุฎเปลว
  ["W.........W", "GW.......WG", ".GGgGGJGgG."],                 // มังกร: เขาทองโค้ง
];
// เครื่องประดับไหล่/อก (เริ่มที่ y 8): f/F/U ขนสัตว์, G/W/g/J โลหะ
const EXTRA = {
  fur: [".....U.U.......U........", "....oFUFFo....oFUo......", "...oFFUFfFo..ofFFfo.....", "....fFf.f.....f.f.......", ".........G..............", ".........W.............."],
  wing: ["", "", "", ".......W.W..............", "........J...............", "........g..............."],
  pauldron: ["", "....oGGo................", "...oGWGGo...............", "...oGGgGo...............", "....ogo................."],
};
// สีของแต่ละสาย: โค้ต [มืด กลาง สว่าง], ซับใน, เสื้อใน, ผม [มืด กลาง สว่าง], ตา, ผิว, มงกุฎ [มืด กลาง สว่าง อัญมณี]
const PATH = [
  { coat: ["#2a1232", "#4a1e5a", "#6e3486"], acc: "#a35cff", shirt: ["#d8ccd8", "#9a8ca0"], hair: ["#141018", "#2a2034", "#4a3a5c"], eye: "#a04cff", skin: "#d4c8d8", crown: ["#8a8070", "#d8d0bc", "#fffaf0", "#b06cff"] },
  { coat: ["#07070c", "#12131c", "#3a42a0"], acc: "#5a68e8", shirt: ["#2a2c3e", "#1a1c28"], hair: ["#08080c", "#16161e", "#34385a"], eye: "#9ad0ff", skin: "#ffc48a", crown: ["#0a0a10", "#2a2c40", "#6a78ff", "#8ab8ff"], smoke: true },
  { coat: ["#1a1410", "#30261c", "#4a3a2a"], acc: "#c8902e", shirt: ["#8a6a48", "#5e4630"], hair: ["#24160c", "#44281a", "#6e4428"], eye: "#ffb028", skin: "#ffb878", crown: ["#7a4a18", "#c8902e", "#f0c24a", "#ffffff"], fur: ["#6a5038", "#a07c56", "#cba478"], extra: "fur" },
  { coat: ["#1c2210", "#34401c", "#52622c"], acc: "#9ae030", shirt: ["#4a4e32", "#34382a"], hair: ["#10140c", "#1e2818", "#384a2c"], eye: "#c8ff3a", skin: "#f0d8a0", crown: ["#1a2010", "#3a4a20", "#9ae030", "#d8ff6a"], extra: "wing" },
  { coat: ["#8aa0bc", "#c8dcf0", "#f4faff"], acc: "#4ab8e8", shirt: ["#24365a", "#182644"], hair: ["#8a96aa", "#c8d0de", "#f4f8ff"], eye: "#6ff0ff", skin: "#f2e0d4", crown: ["#4a8ab8", "#9ad8f4", "#ffffff", "#6ff0ff"] },
  { coat: ["#16161c", "#2a2a34", "#44444f"], acc: "#c8862e", suit: true, shirt: ["#ece6da", "#b8201a"], hair: ["#e8401a", "#ff5020", "#ff7a3a"], eye: "#ff7a1a", skin: "#ffc48a", crown: ["#8a5010", "#f0b030", "#fff0a0", "#ff5a10"] },   // ไฟ: จอมเวทในสูทลายทาง ผมแดงแสกปรกตา เนคไทแดง แหวนทอง
  { coat: ["#1a080c", "#3e0c16", "#8a1a26"], acc: "#ffc23a", shirt: ["#3a1a1a", "#1a0c0c"], hair: ["#6a0a16", "#b0141f", "#e8323a"], eye: "#ff3a20", skin: "#ffc48a", crown: ["#2a1418", "#6a4a46", "#ffe070", "#ff2a2a"], extra: "pauldron", ember: true, drag: true },   // มังกร: ราชามังกร ผมยาวแดงเลือด เขาดำปลายทอง ตาแดงเรือง เกราะแดงดำขลิบทองหลอม (ชายมีเครา)
];

function stamp(p, rows, x0, y0, pal, shear) {
  rows.forEach((r, j) => { const dx = shear ? shear(j) : 0; for (let i = 0; i < r.length; i++) { const c = pal[r[i]]; if (!c) continue; p.px(x0 + i + dx, y0 + j, c); if (pal.lit[r[i]]) p.light(x0 + i + dx, y0 + j, c, pal.lit[r[i]]); } });
}
// ขาและบูตยาว: ก้าวสลับซ้ายขวา (เท้าหน้าเลื่อนไปทางขวา)
function leg(p, x0, hx, fx, top, pant, boot) {
  const at = y => Math.round(hx + (fx - hx) * (y - top) / (30 - top));
  for (let y = top; y < 30; y++) p.rect(x0 + at(y) - 1, y, 4, 1, K);
  p.rect(x0 + fx - 1, 29, 5, 4, K);
  for (let y = top; y < 30; y++) { p.rect(x0 + at(y), y, 2, 1, y < 26 ? pant : boot); }
  p.rect(x0 + fx, 30, 3, 2, boot); p.px(x0 + at(26), 26, mix(boot, WHITE, 0.3)); p.px(x0 + fx, 30, mix(boot, WHITE, 0.15));
}

// สูทลายทาง (สายไฟ): โค้ตกลางทุก 3 คอลัมน์เป็นเส้นลาย P · มือมีแหวนทอง · ผมหน้าม้าแสกปรกตาข้างไกล
const pin = rows => rows.map(r => [...r].map((ch, x) => ((ch === "C" || ch === "c") && x % 3 === 1 ? "P" : ch)).join(""));
const SUIT = { BODY: { M: pin(BODY.M).map((r, j) => (j === 10 ? r.replace("s", "G") : r)), F: pin(BODY.F).map((r, j) => (j === 10 ? r.replace("s", "G") : r)) }, SKIRT: { M: pin(SKIRT.M), F: pin(SKIRT.F) } };
const FIRE_HEAD = {   // ผมแดงทรงม่านแสกกลาง ปอยขวาปรกตาข้างไกล (แทน HEAD ของสายไฟ)
  M: ["...........ooo..........", ".........ooHLHoo........", "........ohHLLLHHo.......", ".......ohHHLHLHHHo......", ".......ohHHHoHHHHHo.....", ".......ohhHkSHHHHHo.....", "........ohsESSHHHho.....", ".........ohsSSSShho.....", "..........oosSSoho......"],
  F: ["...........ooo..........", ".........ooHLHoo........", "........ohHLLLHHo.......", ".......ohHHLHLHHHo......", ".......ohHHHoHHHHHo.....", ".......ohhHkSHHHHHo.....", ".......ohhsESSHHHho.....", ".......ohhhsSSSShho.....", ".......ohhhosSSoHho.....", "......ohhhho...oHo......", ".....ohhhhho...oo......."],
};
const DRAGON_HEAD = {   // ผมยาวแดงเลือดสยายหลัง (ชาย: เคราสั้นแดงเข้ม) · ผมด้านหลังต่อด้วย HEAD.F แถว 11 ขึ้นไป
  M: ["...........oo...........", ".........ooHHoo.........", "........ohHHLHHo........", ".......ohHHLLHHHo.......", ".......ohhHHHHHHHo......", ".......ohhhkHHkHHo......", ".......ohhsESSESSo......", ".......ohhhshSShSo......", ".......ohhhohhhho.......", "......ohhhho.oo.........", ".....ohhhhho............"],
  F: HEAD.F,
};
function emperorSheet(sex, i) {
  const P = PATH[i], { w, h } = EMP, coat = P.coat.map(hex), hair = P.hair.map(P.drag ? rawHex : hex), cr = P.crown.map(hex), skin = mix(hex(P.skin), hex("#e8d0c0"), 0.5), eye = hex(P.eye);
  const pal = { o: K, h: hair[0], H: hair[1], L: hair[2], S: skin, s: mix(skin, K, 0.22), k: mix(K, eye, 0.15), E: eye, c: coat[0], C: coat[1], D: coat[2],
    A: mix(hex(P.acc), coat[1], 0.45), a: hex(P.acc), I: hex(P.shirt[0]), i: hex(P.shirt[1]), B: hex("#2a1c14"), G: hex("#f0c24a"), g: cr[0], W: cr[2], J: cr[3], lit: { E: 0.4, a: P.ember ? 0.5 : 0, A: P.ember ? 0.25 : 0 } };
  pal.P = mix(coat[1], WHITE, 0.4); const BD = P.suit ? SUIT.BODY : BODY, SK = P.suit ? SUIT.SKIRT : SKIRT;
  const fur = (P.fur || []).map(hex), cpal = { ...pal, G: cr[1], f: fur[0], F: fur[1], U: fur[2], lit: { J: 0.3 } }, pant = hex(P.suit ? "#24242c" : "#3a3846"), boot = hex(P.suit ? "#3a1e14" : "#221e28");
  return paint(w * 3, h, p => {
    for (let f = 0; f < 3; f++) {
      const ox = f * w, y = f === 1 ? -1 : 0, st = [[0, 0], [2, -2], [-2, 2]][f], sw = [0, -1, 1][f];
      p.each(ox + 4, 31, ox + 20, 34, (lx, ly, sx, sy) => { const dx = (lx - ox - 12) / 7, dy = (ly - 32.5) / 1.6; if (dx * dx + dy * dy <= 1) p.blendPx(sx, sy, SHADOW, 0.4); });
      leg(p, ox, 13, 13 + st[1], 16 + y, mix(pant, K, 0.35), mix(boot, K, 0.3));      // ขาไกล
      leg(p, ox, 10, 10 + st[0], 16 + y, pant, boot);                                 // ขาใกล้
      if (sex === "F" || P.drag) stamp(p, HEAD.F.slice(11), ox + Math.min(0, sw), 11 + y, pal);   // ผมยาวด้านหลัง
      stamp(p, SK[sex], ox, 16 + y, pal, j => Math.round(sw * j / 8));
      if (P.smoke) for (let x = 4; x < 20; x++) {                                     // ชายโค้ตขาดรุ่งริ่งเป็นควัน
        const hx = ox + x + sw, d = (x * 7 + f * 3) % 5;
        if (d < 2) { p.px(hx, 25 + y, coat[0]); p.px(hx, 26 + y, K); }
        p.blend(hx, 26 + y + (d % 2), hex("#3a2a6a"), 0.25);
      }
      stamp(p, BD[sex], ox, 8 + y, pal);
      stamp(p, (P.suit ? FIRE_HEAD : P.drag ? DRAGON_HEAD : HEAD)[sex].slice(0, 11), ox, y, pal);
      stamp(p, CROWN[i], ox + 7, y, cpal);
      if (P.extra) stamp(p, EXTRA[P.extra], ox, 8 + y, cpal);
    }
  });
}

export function buildEmperorArt() {
  return { M: PATH.map((_, i) => emperorSheet("M", i)), F: PATH.map((_, i) => emperorSheet("F", i)) };
}
