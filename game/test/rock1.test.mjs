// เก็บหินยามว่าง: ของพอแล้วแต่หินน้อย → คนว่างไปเก็บหิน (ไม่เกิน 1 ใน 4) · หินถึงเป้าแล้วเลิก · ความสำคัญก่อสร้าง "หยุด" ไม่เก็บ
import { createSim, step, command, ROCK } from "../src/sim.js";
import { generateWorld } from "../src/world.js";
import { CFG } from "../src/config.js";
let fails = 0; const ok = (c, t) => { if (!c) { fails++; console.log("FAIL", t); } };
const W = generateWorld(), orig = Uint8Array.from(W.tile), nid = 5;
const run = (stone, fn) => { W.tile.set(orig); const s = createSim(W), nat = s.nations[nid]; for (let i = 0; i < 3 * CFG.DAY; i++) step(s); if (fn) fn(s, nat);
  let peak = 0, share = 0, got = 0; nat.stone = stone;
  for (let i = 0; i < 2 * CFG.DAY; i++) { nat.food = 5000; nat.wood = 900; const b = nat.stone; step(s); if (nat.stone > b) got += nat.stone - b; const r = nat.jc.rock || 0; if (r > peak) peak = r; if (r / Math.max(1, nat.adults) > share) share = r / Math.max(1, nat.adults); if (stone > 300) nat.stone = Math.max(nat.stone, stone); }
  return { peak, share, got, nat }; };
{ const r = run(0); ok(r.peak >= 1, "หินน้อย: มีคนไปเก็บหิน " + r.peak); ok(r.got >= ROCK.amt, "หินเพิ่มขึ้น " + r.got); ok(r.share <= ROCK.share + 0.15, "ไม่เกินสัดส่วน " + r.share.toFixed(2)); }
{ const r = run(ROCK.max + 50); ok(r.peak === 0, "หินถึงเป้าแล้วไม่เก็บ " + r.peak); }
{ const r = run(0, (s, nat) => { command(s, { type: "join", nation: nid, online: true }); ok(command(s, { type: "policy", nation: nid, pk: "build", pv: -1 }).ok, "ตั้งก่อสร้างเป็นหยุดได้"); }); ok(r.peak === 0, "ก่อสร้างหยุด: ไม่เก็บหิน " + r.peak); }
console.log(fails ? `rock1: ${fails} FAIL` : "rock1: เก็บหินยามว่าง ✔"); process.exit(fails ? 1 : 0);
