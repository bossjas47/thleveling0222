// ฮันเตอร์รอบ 2: ทีมสำรวจเคลียร์เกตเอง คลังหิน ส่งอัตโนมัติ
import { peril, gateStones, stonePrice } from "../src/peril.js";
import * as HU from "../src/hunters.js";
import { CFG } from "../src/config.js";
import { createSim, command, step } from "../src/sim.js";
import { generateWorld } from "../src/world.js";
let fails = 0; const ok = (c, t) => { if (!c) { fails++; console.log("FAIL", t); } };
const s = createSim(generateWorld()), N = 5, nat = s.nations[N], P = peril(s); nat.player = true; P.gfix2 = 1; P.gq = 1; P.nextGate = 1e15;   // เกตในเทสวางตรงไหนก็ได้ ไม่ให้ตัวล้างเกตติดภูเขาลบทิ้ง
const hs = s.people.filter(q => q.nation === N && HU.isHunter(s, q)); ok(hs.length >= 4, `ผู้ใหญ่ ${hs.length} คน`);
const run = h => { for (let i = 0; i < h * 60; i++) step(s, 1); }, gate = (id, rank, red) => { const g = { id, x: nat.cx + 30, y: nat.cy, rank, lv: 1, until: s.t + 99 * CFG.DAY }; if (red) g.red = 1; P.gates.push(g); return g; };
ok(HU.exChance(3, { rank: 0 }) === 0.5 && HU.exChance(6, { rank: 0 }) === 0.95 && HU.exChance(0.5, { rank: 0 }) === 0.05 && HU.exNeed({ rank: 2, red: 1 }) === 48, "สูตรโอกาสและพลังที่ต้องการ");
// ชนะ: ทีมแรงค์ S 4 คน ไปเกต E
{ const team = hs.slice(0, 4); for (const p of team) { p.hr = 5; p.hl = 1; p.hx = 0; } P.gates.length = 0; const g = gate(9001, 0), n = gateStones(g);
  const r = command(s, { type: "expedition", nation: N, gate: g.id, ids: team.map(p => p.id) }); ok(r.ok && r.chance === 0.95 && team.every(p => HU.hBusy(s, p)), "ส่งทีมได้ ฮันเตอร์ไม่ว่าง");
  ok(!command(s, { type: "expedition", nation: N, gate: g.id, ids: [hs[0].id] }).ok, "เกตเดียวกันส่งซ้ำไม่ได้");
  let tries = 0; while (P.gates.includes(g) && tries < 6) { run(13); if (P.gates.includes(g) && !HU.exOf(s, N).length) command(s, { type: "expedition", nation: N, gate: g.id, ids: team.map(p => p.id) }); tries++; }
  ok(!P.gates.includes(g), "ทีมเคลียร์เกตได้"); ok((nat.ms || [])[0] === n, `หินทั้งเกตเข้าคลังหิน (${(nat.ms || [])[0]}/${n})`); ok(team.some(p => (p.hx || 0) > 0 || p.hl > 1), "ทีมได้ประสบการณ์");
  const t = command(s, { type: "stoneTake", nation: N }); ok(t.ok && t.ms[0] === n && nat.ms[0] === 0 && !command(s, { type: "stoneTake", nation: N }).ok, "รับหินจากคลังได้ครั้งเดียว"); }
// แพ้: ทีมแรงค์ E 1 คนไปเกต S หลายรอบ ต้องมีทั้งบาดเจ็บหรือตาย และเกตไม่ถูกปิด
{ const weak = hs.slice(4).concat(s.people.filter(q => q.nation === N && q.alive && !hs.includes(q))).filter(q => HU.isHunter(s, q)); P.gates.length = 0; const g = gate(9002, 5); let bad = 0, sent = 0, won = 0;
  for (const p of hs) { p.hr = 0; p.hl = 1; p.exU = 0; }
  for (const p of hs.slice(0, 4)) { if (!p.alive) continue; const r = command(s, { type: "expedition", nation: N, gate: g.id, ids: [p.id] }); if (!r.ok) continue; sent++; run(13); if (!p.alive || HU.hBusy(s, p)) bad++; if (!P.gates.includes(g)) { won++; P.gates.push(g); } }
  ok(sent >= 3 && won <= 1, `ทีมอ่อนส่งไป ${sent} รอบ เคลียร์เกต S ได้ ${won} รอบ (โอกาส 5% ต่อรอบ)`); ok(bad >= 1, `มีคนบาดเจ็บหรือตาย ${bad}/${sent}`); }
// อัตโนมัติ: เปิดแล้วทีมออกไปเองเมื่อโอกาสถึง
{ P.gates.length = 0; (P.ex || []).length = 0; const live = s.people.filter(q => q.nation === N && HU.isHunter(s, q)); for (const p of live) { p.hr = 4; p.hl = 1; p.exU = 0; }
  const g = gate(9003, 1), hard = gate(9004, 5); ok(command(s, { type: "huntAuto", nation: N, on: true }).ok && nat.hauto === 1, "เปิดส่งอัตโนมัติ"); run(2);
  const ex = HU.exOf(s, N); ok(ex.length === 1 && ex[0].gate === g.id, `ทีมอัตโนมัติเลือกเกตที่ชนะได้ ไม่ไปเกต S (${ex.map(e => e.gate)})`); command(s, { type: "huntAuto", nation: N, on: false }); ok(nat.hauto === 0, "ปิดได้"); }
console.log(fails ? `ฮันเตอร์รอบ 2: ไม่ผ่าน ${fails} ข้อ` : "ฮันเตอร์รอบ 2: ผ่านทั้งหมด"); process.exit(fails ? 1 : 0);
