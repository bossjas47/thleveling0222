// อากาศประจำเมืองและฟืนหน้าหนาว (ย้ายแนวคิดมาจาก gonna5 src/rules/seasons.js)
// อากาศคิดจากเมล็ดโลก เวลา และประเทศล้วน ๆ จึงไม่ต้องเก็บสถานะ ไม่แตะตัวสุ่มของโลก และทุกเครื่องเห็นตรงกัน
// ใช้แค่ + − × ÷ floor และ Math.imul (ผลตรงกันทุกเอนจิน)
import { CFG } from "./config.js";

const DAY = CFG.DAY, SEASON = DAY * CFG.DAYS_PER_SEASON;

export const SKY = {
  spell: 0.5,                      // วันที่ความชื้นใช้เปลี่ยนหนึ่งช่วง (ฤดูเรายาว 2 วัน: ได้ราว 4 ช่วงต่อฤดู)
  rain: [0.55, 0.7, 0.52, 0.5],    // ความชื้นที่ฝนเริ่มตก (หน้าหนาวเป็นหิมะ) แยกตามฤดู
  cloud: 0.14,                     // ต่ำกว่าเส้นฝนเท่านี้ = ครึ้มฟ้า
  storm: [0.33, 0.2, 0.33, 0.34],  // สูงกว่าเส้นฝนเท่านี้ = พายุ (หน้าหนาวเป็นพายุหิมะ)
  walk: { snow: 0.85, storm: 0.9 }, // ความเร็วเดิน × เท่านี้
  firewood: 0.5,                   // ฟืนที่บ้านหนึ่งหลังเผาต่อวันในหน้าหนาว (ปัดขึ้นทั้งเมือง)
  cold: 15,                        // ความสุขที่หายไปเมื่อฟืนไม่พอ
  spring: 5,                       // ความสุขที่เพิ่มในฤดูใบไม้ผลิ
  names: { clear: "ฟ้าใส", cloudy: "ครึ้มฟ้า", rain: "ฝนตก", storm: "พายุฝนฟ้าคะนอง", snow: "หิมะตก", blizzard: "พายุหิมะ" },
};
// เผ่าที่ไม่ต้องใช้ฟืน: น้ำแข็ง (ทนหนาว) และไฟ (มีกติกาฟืนของตัวเองทุกวันอยู่แล้วใน realm.js)
const NO_FIREWOOD = { 4: 1, 5: 1 };

export const seasonAt = t => Math.floor(t / SEASON) % 4;

function hash01(a, b, c) {
  let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x7f4a7c15, 0xc2b2ae35) ^ Math.imul(c + 0x165667b1, 0x27d4eb2f);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}

/** ความชื้นของท้องฟ้าเหนือประเทศหนึ่ง 0..1: สัญญาณรบกวนเรียบตามเวลา ค่อย ๆ เปลี่ยนระหว่างจุด */
export function wetness(seed, nid, t) {
  const x = t / (DAY * SKY.spell) + nid * 7.31, i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  const a = hash01(seed | 0, i, nid), b = hash01(seed | 0, i + 1, nid);
  return a + (b - a) * u;
}

/** อากาศ ณ เวลา t เหนือประเทศ nid: clear | cloudy | rain | storm | snow | blizzard */
export function skyAt(seed, nid, t) {
  const si = seasonAt(t), w = wetness(seed, nid, t), line = SKY.rain[si];
  if (w >= line + SKY.storm[si]) return si === 3 ? "blizzard" : "storm";
  if (w >= line) return si === 3 ? "snow" : "rain";
  if (w >= line - SKY.cloud) return "cloudy";
  return "clear";
}

// ถามทุกคนทุกติ๊ก: จำไว้ต่อประเทศ คิดใหม่ทุก 10 นาทีเกม
const memo = new WeakMap();
export function skyOf(s, nid) {
  let m = memo.get(s);
  if (!m) memo.set(s, (m = { t: -1, k: [] }));
  const slot = Math.floor(s.t / 10);
  if (m.t !== slot || m.seed !== s.world.seed) { m.t = slot; m.seed = s.world.seed; m.k = []; }
  return m.k[nid] || (m.k[nid] = skyAt(s.world.seed, nid, s.t));
}

/** คนของประเทศนี้เดินเร็ว × เท่านี้ตามอากาศ */
export function skyWalk(s, nid) {
  const k = skyOf(s, nid);
  return k === "snow" ? SKY.walk.snow : k === "blizzard" ? SKY.walk.snow * SKY.walk.storm : k === "storm" ? SKY.walk.storm : 1;
}

export const isWet = k => k === "rain" || k === "storm" || k === "snow" || k === "blizzard";

/** ฟืนต่อวันที่ประเทศนี้ต้องใช้ในหน้าหนาว */
export function firewoodNeed(s, nat) {
  if (NO_FIREWOOD[nat.id]) return 0;
  let h = 0;
  for (const b of s.buildings) if (b.nation === nat.id && b.type === "house" && !b.broken) h++;
  return Math.ceil(h * SKY.firewood);
}

/** เรียกตอนขึ้นวันใหม่ ก่อนคิดความสุข: เผาฟืนหน้าหนาว ตั้ง nat.chill ถ้าฟืนไม่พอ */
export function dailyClimate(s, api) {
  const si = seasonAt(s.t), first = Math.floor(s.t / DAY) % CFG.DAYS_PER_SEASON === 0;
  for (const nat of s.nations) {
    if (nat.dormant || !nat.pop) { nat.chill = 0; continue; }
    if (si !== 3) { nat.chill = 0; continue; }
    const need = firewoodNeed(s, nat);
    if (first && need && nat.wood < need * CFG.DAYS_PER_SEASON) api.news(s, nat, "season", `ฤดูหนาวมาแล้ว บ้านต้องเผาฟืนรวมวันละ ${need} ไม้ ฟืนที่มีอาจไม่พอตลอดหน้าหนาว`, nat.cx, nat.cy, "ฤดูหนาว", "bad");
    if (nat.wood >= need) { nat.wood -= need; nat.chill = 0; continue; }
    nat.wood = 0;
    if (!nat.chill) api.news(s, nat, "cold", "ฟืนไม่พอให้ความอบอุ่น ชาวเมืองหนาวสั่น (ตัดไม้เพิ่มหรือรอฤดูใบไม้ผลิ)", nat.cx, nat.cy, "ชาวเมืองหนาว", "bad");
    nat.chill = (nat.chill || 0) + 1;
  }
}

/** ผลต่อความสุขรายวัน (ใช้ใน society.js) */
export const skyMood = (s, nat) => (nat.chill ? -SKY.cold : seasonAt(s.t) === 0 ? SKY.spring : 0);
