// ระบบสร้างอัตโนมัติ: ธงสั่งสร้าง/ห้ามสร้าง · คืนของไซต์ค้าง · ไร่ต่อกันเป็นแถว
import { createSim, step, command, STALL_DAYS } from "../src/sim.js";
import { generateWorld } from "../src/world.js";
import { CFG, BUILD } from "../src/config.js";
let fails = 0; const ok = (c, t) => { if (!c) { fails++; console.log("FAIL", t); } };
const run = (s, n) => { for (let i = 0; i < n; i++) step(s); };
const own = (s, nid, k) => s.buildings.filter(b => b.nation === nid && b.kind === k && b.type !== "gone");
const fresh = () => { const s = createSim(generateWorld()); run(s, CFG.DAY); return s; };
// 1) ตรวจคำสั่ง
{ const s = fresh();
  ok(!command(s, { type: "policy", nation: 2, bkind: "nope", bflag: 1 }).ok, "อาคารที่ไม่มีจริงตั้งธงไม่ได้");
  ok(!command(s, { type: "policy", nation: 2, bkind: "farm", bflag: 1 }).ok, "ไร่สั่งสร้างไม่ได้ (ระบบปลูกตามคนทำไร่)");
  ok(!command(s, { type: "policy", nation: 2, bkind: "house", bflag: 2 }).ok, "ธงต้องเป็น -1 0 1");
  ok(command(s, { type: "policy", nation: 2, bkind: "farm", bflag: -1 }).ok && s.nations[2].bflag.farm === -1, "ห้ามสร้างไร่ได้");
  ok(command(s, { type: "policy", nation: 2, bkind: "farm", bflag: 0 }).ok && !("farm" in s.nations[2].bflag), "ยกเลิกธงแล้วลบออก"); }
// 2) สั่งสร้าง: ผู้เล่นออนไลน์ (AI ปิด) ก็ได้ ขอแค่เปิดสร้างเอง · สร้างก่อนแล้วธงหายไป
{ const s = fresh(), nid = 1, nat = s.nations[nid];
  command(s, { type: "join", nation: nid, online: true }); command(s, { type: "policy", nation: nid, ai: 0 });
  Object.assign(nat, { wood: 500, stone: 300, gold: 500 });
  const k = "tavern", n0 = own(s, nid, k).length;
  ok(command(s, { type: "policy", nation: nid, bkind: k, bflag: 1 }).ok, "สั่งสร้างโรงเตี๊ยม");
  let t = 0; while (own(s, nid, k).length === n0 && t < 240) { step(s); t++; }
  ok(own(s, nid, k).length === n0 + 1, `วางไซต์โรงเตี๊ยมแล้ว (${t} นาที)`);
  ok(!nat.bflag[k], "สั่งแล้ววางไซต์ ธงหาย (สั่ง 1 หลัง)");
  // ของไม่พอ: ธงยังอยู่ รอจนของพอ
  Object.assign(nat, { wood: 0, stone: 0, gold: 0 }); command(s, { type: "policy", nation: nid, bkind: "temple", bflag: 1 }); run(s, 120);
  ok(nat.bflag.temple === 1 && !own(s, nid, "temple").some(b => b.type === "site"), "ของไม่พอ ธงสั่งสร้างยังรออยู่"); }
// 3) ห้ามสร้าง: ประเทศ AI ไม่สร้างตลาดและบ้านเอง
{ const s = fresh(), nid = 3, nat = s.nations[nid], h0 = own(s, nid, "house").length;
  nat.bflag = { market: -1, house: -1 };
  run(s, 4 * CFG.DAY);
  ok(own(s, nid, "market").length === 0, "ห้ามสร้างตลาด: ระบบไม่สร้าง");
  ok(own(s, nid, "house").length === h0, `ห้ามสร้างบ้าน: บ้านคงเดิม ${h0} → ${own(s, nid, "house").length}`); }
// 4) ไซต์ค้าง: ไม่มีใครมาสร้าง STALL_DAYS วัน ยกเลิกและคืนของครึ่งหนึ่ง ห้ามวางช่องเดิมซ้ำชั่วคราว
{ const s = fresh(), nid = 2, nat = s.nations[nid], n = s.world.n;
  command(s, { type: "join", nation: nid, online: true });
  Object.assign(nat, { wood: 900, stone: 900, gold: 900 });
  let site = null;
  for (let r = 6; r < 25 && !site; r++) for (let a = 0; a < 24 && !site; a++) { const x = Math.round(nat.cx + Math.cos(a / 3.8) * r), y = Math.round(nat.cy + Math.sin(a / 3.8) * r); if (command(s, { type: "build", nation: nid, kind: "sawmill", x, y }).ok) site = s.buildings[s.bgrid[y * n + x]]; }
  ok(site && site.type === "site", "วางไซต์โรงเลื่อยได้");
  for (const p of s.people) if (p.nation === nid) p.controlled = true;       // ไม่มีใครว่างมาสร้าง
  run(s, (STALL_DAYS - 1) * CFG.DAY); ok(site.type === "site", "ยังไม่ครบกำหนด ไซต์ยังอยู่");
  run(s, 2 * CFG.DAY);
  ok(site.type === "gone" && s.bgrid[site.y * n + site.x] === -1, "ไซต์ค้างถูกยกเลิก");
  ok(s.news.some(x => x.title === "ยกเลิกไซต์ค้าง" && x.text.includes(`ไม้ ${Math.floor(BUILD.sawmill.wood / 2)}`)), "มีข่าวบอกและคืนของครึ่งหนึ่ง");
  ok(!command(s, { type: "build", nation: nid, kind: "sawmill", x: site.x, y: site.y }).ok, "ช่องที่ยกเลิกไซต์ค้าง วางซ้ำไม่ได้ชั่วคราว"); }
// 5) ไร่ต่อกันเป็นแถว (ไม่มีเขตไร่)
{ const s = fresh(); run(s, 5 * CFG.DAY); const n = s.world.n;
  let farms = 0, near = 0;
  for (const b of s.buildings) if (b.type === "farm") {
    farms++; let has = false;
    for (let dy = -2; dy <= 2 && !has; dy++) for (let dx = -2; dx <= 2 && !has; dx++) { if (!dx && !dy) continue; const q = s.bgrid[(b.y + dy) * n + b.x + dx]; has = q >= 0 && s.buildings[q].type === "farm" && s.buildings[q].nation === b.nation; }
    if (has) near++;
  }
  ok(farms > 10 && near / farms > 0.85, `ไร่ติดแปลงอื่น ${near}/${farms}`); }
console.log(fails ? `build2: ${fails} FAIL` : "build2: สั่งสร้าง/ห้ามสร้าง · คืนของไซต์ค้าง · ไร่เป็นแถว ✔");
process.exit(fails ? 1 : 0);
