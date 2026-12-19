// ดาวตก: ทุก 1.5–2.5 วันในเกม (เมื่อมีประเทศผู้เล่น) ดาวตกลงที่ราบไกลจากเมือง · เตือนล่วงหน้า 6 ชั่วโมงเกม
// ตกแล้วอยู่ 1 วัน ใครพาผู้กล้าไปยืนที่หลุมก่อนกดเก็บ ได้ทองและอุปกรณ์หายากเข้าคลัง (ใช้ api.rand ล้วน ทุกเครื่องได้ผลเท่ากัน)
import { CFG } from "./config.js";
import { hyp } from "./dmath.js";
import { passable, hash } from "./world.js";
import { terr } from "./terr.js";
import { makeGear } from "./gear.js";

const DAY = CFG.DAY;
export const MET = { gapMin: 1.5 * DAY, gapMax: 2.5 * DAY, warn: 0.25 * DAY, stay: DAY, reach: 4, gold: [300, 40] };   // ทอง = 300 + 40 × เลเวลผู้กล้า

export function meteors(s) {
  const R = s.realm; if (!R.met) R.met = { list: [], next: s.t + MET.gapMin, nextId: 1 };
  return R.met;
}
export const metLanded = (s, m) => s.t >= m.land;

// หาที่ตก: พื้นเดินได้ 3×3 ห่างเขตทุกเมืองอย่างน้อย 20 ช่อง
function spot(s, api) {
  const w = s.world, n = w.n, live = s.nations.filter(o => !o.dormant);
  for (let k = 0; k < 400; k++) {
    const x = 40 + Math.floor(api.rand(s) * (n - 80)), y = 40 + Math.floor(api.rand(s) * (n - 80));
    let ok = true; for (let dy = -1; dy <= 1 && ok; dy++) for (let dx = -1; dx <= 1; dx++) if (!passable(w.tile[(y + dy) * n + x + dx])) { ok = false; break; }
    if (!ok || live.some(o => hyp(o.cx - x, o.cy - y) < terr(o) + 20)) continue;
    return { x, y };
  }
  return null;
}

// เรียกทุกชั่วโมงในเกม
export function stepMeteor(s, api) {
  const M = meteors(s);
  for (let i = M.list.length - 1; i >= 0; i--) {
    const m = M.list[i];
    if (!m.told && s.t >= m.land) { m.told = 1; for (const o of s.nations) if (o.player) api.news(s, o, "boss", "ดาวตกลงมาแล้ว! รีบพาผู้กล้าไปเก็บก่อนคนอื่น (อยู่ได้ 1 วัน)", m.x, m.y, "ดาวตก"); }
    if (m.by >= 0 || s.t >= m.land + MET.stay) M.list.splice(i, 1);
  }
  if (s.t < M.next) return;
  if (!s.nations.some(o => o.player && !o.dormant) || M.list.length) { M.next = s.t + 60 * 6; return; }   // ยังไม่มีผู้เล่น หรือยังมีดาวค้างอยู่: ลองใหม่อีก 6 ชั่วโมง
  M.next = s.t + MET.gapMin + Math.floor(api.rand(s) * (MET.gapMax - MET.gapMin));
  const p = spot(s, api); if (!p) return;
  const m = { id: M.nextId++, x: p.x, y: p.y, land: s.t + MET.warn, by: -1 };
  M.list.push(m);
  for (const o of s.nations) if (o.player) api.news(s, o, "boss", "ลูกไฟพาดฟ้า! ดาวตกจะตกในอีก 6 ชั่วโมง ดูตำแหน่งบนแผนที่", m.x, m.y, "ดาวตก");
}

// เก็บดาวตก: เซิร์ฟเวอร์ตรวจแล้วว่าผู้กล้ายืนอยู่ที่หลุม (worker.js vet) · ที่นี่ตรวจแค่ว่ายังอยู่และตกแล้ว
export function meteorCommand(s, nat, cmd, api) {
  if (cmd.type !== "metClaim") return null;
  const fail = error => ({ ok: false, error }), M = meteors(s), m = M.list.find(q => q.id === cmd.id);
  if (!m || m.by >= 0) return fail("ดาวตกนี้มีคนเก็บไปแล้ว");
  if (!metLanded(s, m)) return fail("ดาวยังไม่ตก");
  const hero = s.people.find(q => q.nation === nat.id && q.controlled && q.alive); if (!hero) return fail("ต้องสิงร่างผู้กล้าก่อน");
  const lvl = Math.max(1, Math.min(300, Math.floor(Number(cmd.lvl) || hero.lvl || 1))), gold = MET.gold[0] + MET.gold[1] * lvl; let k = 0;      // cmd.lvl = เลเวลที่เซิร์ฟเวอร์ใส่ให้ (worker vet) ทุกเครื่องได้ผลเท่ากัน
  const rnd = () => hash(m.id * 7717 + nat.id, 29, ++k);
  const it = makeGear(rnd, s.nextId++, [0, 1, 2, 3, 4, 12][Math.floor(rnd() * 6)], rnd() < 0.25 ? 4 : 3, lvl, 4);
  m.by = nat.id; nat.gold += gold; if (!nat.inbox) nat.inbox = []; nat.inbox.push(it);
  for (const o of s.nations) if (o.player) api.news(s, o, "boss", o === nat ? `เก็บดาวตกได้! ทอง +${gold.toLocaleString()} และ${it.name}` : `${nat.name}เก็บดาวตกไปแล้ว`, m.x, m.y, "ดาวตก", o === nat ? "good" : undefined);
  return { ok: true, gold, item: it.name };
}
