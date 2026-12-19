// ระดับเมือง: เป้าหมายบอกวิธีทำและพาไปหน้าที่ทำได้ · เขตแดนขยายตามขั้นเมือง
import { createSim, step, inTerritory } from "../src/sim.js";
import { generateWorld } from "../src/world.js";
import { CFG, PATHS } from "../src/config.js";
import { CITY, cityGoals, terr, terrOf, TERR_STEP } from "../src/realm.js";
import { CITY_MAX } from "../src/terr.js";
import { cityLevelPanel } from "../src/cityui.js";
let fails = 0; const ok = (c, t) => { if (!c) { fails++; console.log("FAIL", t); } };
const s = createSim(generateWorld()), nat = s.nations[2], n = s.world.n;
for (let i = 0; i < 1440; i++) step(s);
// 1) ทุกเป้าหมายทุกขั้นมีคำแนะนำ และปุ่มพาไปหน้าที่มีจริง
ok(CITY.length === CITY_MAX, "CITY_MAX ตรงกับจำนวนขั้นเมือง");
const TABS = { city: ["new", "jobs", "up", "land"], people: ["all"], policy: ["rule", "quest", "tech", "court", "civic"], trade: [undefined] };
for (let L = 1; L < CITY.length; L++) for (const eat of [0, 1]) {
  const fake = { ...nat, clv: L }; const keep = PATHS[nat.id].eat; PATHS[nat.id].eat = eat;
  for (const g of cityGoals(s, fake)) { const [t, sub] = g.go.split(":"); ok(g.hint.length > 5, `ขั้น ${L} ${g.desc} มีคำแนะนำ`); ok(TABS[t] && TABS[t].includes(sub), `ขั้น ${L} ${g.desc} พาไป ${g.go}`); }
  PATHS[nat.id].eat = keep;
}
const html = cityLevelPanel(s, nat);
ok(html.includes('data-cui="go"') && html.includes("ไปทำ"), "แผงระดับเมืองมีปุ่มไปทำ");
ok(html.includes(`เขตแดนกว้างขึ้นเป็น ${CFG.TERRITORY + TERR_STEP} ช่อง`), "บอกว่าเขตแดนกว้างขึ้นเมื่อเลื่อนขั้น");
// 2) เขตแดนตามขั้นเมือง
ok(terrOf(1) === CFG.TERRITORY && terrOf(5) === CFG.TERRITORY + 4 * TERR_STEP && terrOf(9) === terrOf(5), "รัศมีเขตแดนแต่ละขั้น");
const far = CFG.TERRITORY + 2; let spot = null;
for (let a = 0; a < 64 && !spot; a++) { const x = nat.cx + Math.round(far * Math.cos(a / 10)), y = nat.cy + Math.round(far * Math.sin(a / 10)); if (Math.hypot(x - nat.cx, y - nat.cy) > CFG.TERRITORY + 0.5 && Math.hypot(x - nat.cx, y - nat.cy) <= CFG.TERRITORY + TERR_STEP && !s.buildings.some(b => b.nation === nat.id && b.type === "store" && Math.hypot(x - b.x, y - b.y) < 30)) spot = [x, y]; }
ok(spot, "หาจุดทดสอบนอกเขตเดิม");
if (spot) { nat.clv = 1; ok(!inTerritory(s, nat, ...spot), "หมู่บ้าน: จุดนี้อยู่นอกเขต"); nat.clv = 2; ok(inTerritory(s, nat, ...spot), "ตำบล: เขตแดนขยายครอบจุดนี้แล้ว"); }
// 3) เมืองใหญ่: สัตว์บุกยังเกิดนอกเขตแดน
nat.clv = 5; const b0 = s.beasts.length;
const { spawnBeasts } = await import("../src/events.js");
const api = { rand: x => { x.seed = (Math.imul(x.seed ^ (x.seed >>> 15), 2246822507) + 0x6d2b79f5) | 0; return ((x.seed >>> 0) % 1e6) / 1e6; } };
s.seed = s.seed || 7; spawnBeasts(s, api, nat, Object.keys((await import("../src/config.js")).MONSTERS)[0], 6, 1);
const B = s.beasts.slice(b0);
ok(B.length && B.every(b => Math.hypot(b.x - nat.cx, b.y - nat.cy) > terr(nat) - 2), `สัตว์บุกเกิดนอกเขตแดนขั้น 5 (${terr(nat)} ช่อง) ${B.map(b => Math.hypot(b.x - nat.cx, b.y - nat.cy).toFixed(0))}`);
// 4) โลกเดินต่อได้ทั้งที่เขตแดนกว้างขึ้น
for (let i = 0; i < 1440; i++) step(s);
ok(s.t > 2 * 1440 - 2, "โลกเดินต่อได้");
console.log(fails ? `city5: ${fails} FAIL` : "city5: เป้าหมายระดับเมืองและเขตแดนตามขั้น ✔");
process.exit(fails ? 1 : 0);
