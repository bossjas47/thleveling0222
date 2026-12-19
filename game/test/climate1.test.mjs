// อากาศประจำเมืองและฟืนหน้าหนาว (climate.js)
import { skyAt, seasonAt, firewoodNeed, dailyClimate, skyMood, SKY } from "../src/climate.js";
import { createSim, step } from "../src/sim.js";
import { generateWorld } from "../src/world.js";
import { CFG } from "../src/config.js";
let fails = 0; const ok = (c, t) => { if (!c) { fails++; console.log("FAIL", t); } };
const DAY = CFG.DAY, SEASON = DAY * CFG.DAYS_PER_SEASON;
// คิดจากเมล็ด ประเทศ และเวลาล้วน: เรียกซ้ำได้ผลเดิม หน้าหนาวไม่มีฝน หน้าอื่นไม่มีหิมะ
const cnt = {};
for (let t = 0; t < DAY * 8 * 10; t += 30) for (let nid = 0; nid < 7; nid++) {
  const k = skyAt(777, nid, t), si = seasonAt(t); cnt[k] = (cnt[k] || 0) + 1;
  ok(k === skyAt(777, nid, t), "ผลเดิม"); ok(SKY.names[k], "ชื่อ " + k);
  if (si === 3) ok(k !== "rain" && k !== "storm", "หน้าหนาวไม่มีฝน"); else ok(k !== "snow" && k !== "blizzard", "หน้าอื่นไม่มีหิมะ");
}
const tot = Object.values(cnt).reduce((a, b) => a + b, 0);
ok(cnt.clear / tot > 0.25 && cnt.storm > 0 && cnt.blizzard > 0, "มีทั้งฟ้าใสและพายุ " + JSON.stringify(cnt));
{ let diff = 0; for (let t = 0; t < DAY * 8; t += 60) if (skyAt(5, 0, t) !== skyAt(5, 3, t)) diff++; ok(diff > 10, "แต่ละเมืองอากาศไม่เหมือนกัน " + diff); }
// ฟืนหน้าหนาว
const s = createSim(generateWorld());
const api = { news: (s, nat, key, text) => (s._news = (s._news || []).concat(key)) };
const nat = s.nations[0];
for (let i = 0; i < 4; i++) s.buildings.push({ id: s.buildings.length, type: "house", nation: 0, x: 1, y: 1 });
const need = firewoodNeed(s, nat); ok(need >= 2, "บ้านเผาฟืน " + need);
ok(firewoodNeed(s, s.nations[4]) === 0 && firewoodNeed(s, s.nations[5]) === 0, "น้ำแข็งและไฟไม่ใช้ฟืน");
s.t = SEASON * 3; nat.wood = need + 3; dailyClimate(s, api);
ok(nat.wood === 3 && !nat.chill && skyMood(s, nat) === 0, "ฟืนพอ: หักฟืน ไม่หนาว");
nat.wood = 1; s.t += DAY; dailyClimate(s, api);
ok(nat.wood === 0 && nat.chill === 1 && skyMood(s, nat) === -SKY.cold && s._news.includes("cold"), "ฟืนไม่พอ: หนาว ความสุขลด แจ้งข่าว");
s.t = SEASON * 4; dailyClimate(s, api); ok(!nat.chill && skyMood(s, nat) === SKY.spring, "ใบไม้ผลิ: หายหนาว ความสุขเพิ่ม");
s.t = SEASON; nat.wood = 50; dailyClimate(s, api); ok(nat.wood === 50, "หน้าร้อนไม่ใช้ฟืน");
// รันโลกจริงผ่านหน้าหนาว: ไม่พัง และความสุขขึ้นกับความหนาว
const w = createSim(generateWorld()); while (w.t < SEASON * 3 + DAY + 10) step(w);
ok(w.nations.every(q => q.dormant || !q.pop || q.chill >= 0), "nat.chill ตั้งค่าแล้ว");
console.log("หน้าหนาวปีแรก: ไม้/หนาว", w.nations.map(q => `${q.wood | 0}/${q.chill || 0}`).join(" "));
console.log(fails ? `climate1: พัง ${fails}` : "climate1: ผ่าน ✔"); process.exit(fails ? 1 : 0);
