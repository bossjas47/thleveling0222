// การศึกขั้นสูง: เครื่องล้อมเมือง · น้ำมันเดือด · ปิดล้อมให้อด · เชลยและค่าไถ่ · ขวัญกำลังใจและเสบียงกองทัพ
import { terr } from "./terr.js";
import { hyp } from "./dmath.js";
import { CFG, PATHS, CLASSES } from "./config.js";
import { relate } from "./society.js";

const DAY = CFG.DAY, clamp = v => Math.max(0, Math.min(100, v));
export const ENGINES = {
  ram:    { name: "เครื่องกระทุ้ง", gold: 60, wood: 40, uses: 40, need: "siege", desc: "ตีกำแพงและประตูแรงขึ้น 2.5 เท่า ใช้ได้ 40 ครั้ง" },
  tower:  { name: "หอรบ", gold: 90, wood: 70, uses: 60, need: "siege", desc: "ทหารข้ามกำแพงเมืองได้ กำแพงไม่ช่วยลดความเสียหายของอาคารอื่น ใช้ได้ 60 ครั้ง" },
  ladder: { name: "บันไดพาด", gold: 30, wood: 30, uses: 60, desc: "ทหารปีนข้ามรั้วไม้ของศัตรูได้โดยไม่ต้องทุบ ใช้ได้ 60 ครั้ง" },
  oil:    { name: "น้ำมันเดือด", gold: 25, wood: 10, uses: 12, desc: "ฝ่ายตั้งรับ: ราดศัตรูที่ทุบกำแพง ประตู หรืออาคารในเมืองที่มีกำแพง ครั้งละ 25 ใช้ได้ 12 ครั้ง" },
};
export const eng = nat => nat.eng || (nat.eng = { ram: 0, tower: 0, ladder: 0, oil: 0 });
export const useEng = (nat, k, n = 1) => { const e = nat.eng; if (!e || !(e[k] > 0)) return false; e[k] = Math.max(0, e[k] - n); return true; };
export const morale = nat => (nat.morale === undefined ? 60 : nat.morale);
export const addMorale = (nat, d) => { nat.morale = clamp(morale(nat) + d); };
export const moraleMul = nat => (0.8 + 0.4 * morale(nat) / 100) * (nat.noSupply ? 0.7 : 1);      // 0.8–1.2 · ขาดเสบียงเหลือ 70%
export const moraleName = v => (v >= 80 ? "ฮึกเหิม" : v >= 55 ? "มั่นคง" : v >= 30 ? "หวั่นไหว" : v >= 15 ? "ขวัญเสีย" : "แตกพ่าย");
export function war2(s) { const R = s.realm; if (!R.war2) R.war2 = { prisoners: [], nextId: 1 }; return R.war2; }
export const ransomCost = q => Math.round((30 + (q.lvl || 1) * 10) * (q.champ ? 3 : 1));
export const SUPPLY_RANGE = 70;

// นักสู้ที่กำลังจะตายด้วยมือทหารศัตรู: มีโอกาส 35% ถูกจับเป็นเชลยแทน คืน true ถ้าจับได้
export function capture(s, api, captor, t) {
  const W = war2(s); if (!t.cls || t.controlled || t.shade || t.undead || W.prisoners.filter(q => q.by === captor.id).length >= 12 || api.rand(s) >= 0.35) return false;
  const q = { id: W.nextId++, by: captor.id, from: t.nation, name: t.name, cls: t.cls, lvl: t.lvl || 1, sex: t.sex, born: t.born, champ: t.champ || 0, gear: t.gear || null, at: s.t };
  W.prisoners.push(q); const home = s.nations[t.nation];
  api.kill(s, t, `ถูก${captor.name}จับเป็นเชลย`);
  addMorale(captor, 2); addMorale(home, -2);
  api.news(s, home, "war", `${q.name} (${CLASSES[q.cls].name} เลเวล ${q.lvl}) ถูก${captor.name}จับเป็นเชลย ไถ่ตัวได้ ${ransomCost(q)} ทอง ที่แท็บกองทัพ`, home.cx, home.cy, "คนของเราถูกจับ", "bad");
  api.news(s, captor, "war", `จับ ${q.name} ของ${home.name}เป็นเชลยได้`, captor.cx, captor.cy, "จับเชลยได้", "good");
  return true;
}
function bringHome(s, api, q, nat) {
  const p = api.addPerson(s, nat.id, nat.cx + 0.5, nat.cy + 1.5, q.sex, q.born);
  p.name = q.name; p.cls = q.cls; p.lvl = q.lvl; if (q.gear) p.gear = q.gear; return p;
}

/* ---------- ทุกวัน: ขวัญกลับสู่ปกติ · เสบียงของทหารที่อยู่ไกลบ้าน · ปิดล้อมให้อด · เชลย ---------- */
export function dailySiege(s, api) {
  const W = war2(s), YEAR = DAY * CFG.DAYS_PER_SEASON * 4;
  for (const nat of s.nations) {
    if (nat.dormant) continue;
    const m = morale(nat); nat.morale = m + Math.sign(60 - m) * Math.min(3, Math.abs(60 - m));
    // เสบียง: ทหารที่ออกศึกไกลเมืองหลวงและเมืองรองเกิน 70 ช่องกินอาหารคนละ 1 ต่อวัน ไม่พอ = ขาดเสบียง
    const far = s.people.filter(p => p.alive && p.nation === nat.id && (p.atk || p.patrol) && !p.controlled && hyp(p.x - nat.cx, p.y - nat.cy) > SUPPLY_RANGE && !s.buildings.some(b => b.nation === nat.id && b.town && b.type !== "gone" && hyp(p.x - b.x, p.y - b.y) <= 40));
    nat.farTroops = far.length;
    if (far.length && PATHS[nat.id].eat !== 0) {
      if (nat.food >= far.length) { nat.food -= far.length; nat.noSupply = 0; }
      else { nat.noSupply = 1; addMorale(nat, -8); for (const p of far) api.wound(s, api, p, 6, "อดตายกลางศึก"); api.news(s, nat, "war", `ทหาร ${far.length} คนที่ออกศึกไกลบ้านขาดเสบียง ขวัญตกและเริ่มล้มตาย ส่งอาหารเข้าคลังหรือเรียกกลับ`, nat.cx, nat.cy, "กองทัพขาดเสบียง", "bad"); }
    } else nat.noSupply = 0;
    if (morale(nat) < 15) { let k = 0; for (const p of far) { p.atk = null; p.patrol = null; k++; } if (k) api.news(s, nat, "war", `ขวัญทหารแตกพ่าย ${k} คนถอนตัวจากแนวหน้า`, nat.cx, nat.cy, "ทหารถอนตัว", "bad"); }
    // ปิดล้อม: ทหารศัตรู 5 คนขึ้นไปตั้งอยู่ในเขตเมืองหลวง = เมืองถูกปิดล้อม เสบียงร่อยหรอ
    const c = [0, 0, 0, 0, 0, 0, 0];
    for (const p of s.people) if (p.alive && p.nation !== nat.id && p.cls && p.atk && p.atk.n === nat.id && hyp(p.x - nat.cx, p.y - nat.cy) <= terr(nat)) c[p.nation]++;
    let by = -1, top = 4; for (let i = 0; i < 7; i++) if (c[i] > top) { top = c[i]; by = i; }
    if (by >= 0) {
      const lost = Math.round(nat.food * 0.12); nat.food -= lost; nat.happy = Math.max(0, nat.happy - 3); nat.hold = Math.max(0, (nat.hold === undefined ? 100 : nat.hold) - 4); addMorale(nat, -3);
      if (nat.blockade !== by || Math.floor(s.t / DAY) % 2 === 0) api.news(s, nat, "war", `เมืองหลวงถูก${s.nations[by].name}ปิดล้อม เสบียงเข้าเมืองไม่ได้ เสียอาหาร ${lost} ต้องตีฝ่าวงล้อมออกไป`, nat.cx, nat.cy, "ถูกปิดล้อม", "bad");
      nat.blockade = by;
    } else nat.blockade = -1;
  }
  // เชลย: ประเทศที่ระบบคุมไถ่คนของตัวเองเมื่อมีทองพอ · ผู้คุมที่เป็นระบบปล่อยเชลยเมื่อครบ 10 วัน
  for (let i = W.prisoners.length - 1; i >= 0; i--) {
    const q = W.prisoners[i], home = s.nations[q.from], cap = s.nations[q.by], cost = ransomCost(q);
    if (home.dormant || home.pop <= 0) { W.prisoners.splice(i, 1); continue; }
    if (!home.player && home.gold >= cost * 2) { home.gold -= cost; cap.gold += cost; bringHome(s, api, q, home); W.prisoners.splice(i, 1); api.news(s, cap, "war", `${home.name}จ่ายค่าไถ่ ${cost} ทอง แลกตัว ${q.name}`, cap.cx, cap.cy, "ได้ค่าไถ่", "good"); continue; }
    if (!cap.player && s.t - q.at > 10 * DAY) { bringHome(s, api, q, home); W.prisoners.splice(i, 1); api.news(s, home, "war", `${cap.name}ปล่อยตัว ${q.name} กลับบ้าน`, home.cx, home.cy, "เชลยได้กลับบ้าน", "good"); }
  }
}

export function siegeCommand(s, nat, cmd, api) {
  const fail = error => ({ ok: false, error }), W = war2(s);
  switch (cmd.type) {
    case "engine": {
      const E = ENGINES[cmd.kind]; if (!E) return fail("ไม่รู้จักเครื่องล้อมเมืองนี้");
      if (E.need && !s.buildings.some(b => b.nation === nat.id && b.type === E.need)) return fail("ต้องมีโรงเครื่องยิงหินก่อน");
      if (cmd.kind === "oil" && !s.buildings.some(b => b.nation === nat.id && (b.type === "wall" || b.type === "palisade" || b.type === "gate"))) return fail("ต้องมีกำแพงหรือรั้วก่อน");
      if (nat.gold < E.gold || nat.wood < E.wood) return fail(`ต้องใช้ทอง ${E.gold} ไม้ ${E.wood}`);
      if (eng(nat)[cmd.kind] >= E.uses * 3) return fail("เก็บได้ไม่เกิน 3 ชุด");
      nat.gold -= E.gold; nat.wood -= E.wood; eng(nat)[cmd.kind] += E.uses; return { ok: true, name: E.name, left: nat.eng[cmd.kind] };
    }
    case "ransom": {                                 // ประเทศต้นสังกัดจ่ายค่าไถ่
      const i = W.prisoners.findIndex(q => q.id === cmd.id && q.from === nat.id); if (i < 0) return fail("ไม่พบเชลยคนนี้");
      const q = W.prisoners[i], cost = ransomCost(q); if (nat.gold < cost) return fail(`ต้องใช้ทอง ${cost}`);
      nat.gold -= cost; s.nations[q.by].gold += cost; bringHome(s, api, q, nat); W.prisoners.splice(i, 1); addMorale(nat, 3);
      api.news(s, s.nations[q.by], "war", `${nat.name}จ่ายค่าไถ่ ${cost} ทอง แลกตัว ${q.name}`, nat.cx, nat.cy, "ได้ค่าไถ่", "good");
      return { ok: true, name: q.name, cost };
    }
    case "prisoner": {                               // ผู้คุม: ปล่อย ประหาร หรือเกลี้ยกล่อมเข้ากองทัพ
      const i = W.prisoners.findIndex(q => q.id === cmd.id && q.by === nat.id); if (i < 0) return fail("ไม่พบเชลยคนนี้");
      const q = W.prisoners[i], home = s.nations[q.from];
      if (cmd.act === "free") { bringHome(s, api, q, home); relate(s, nat.id, home.id, 10, "ปล่อยเชลย"); api.news(s, home, "war", `${nat.name}ปล่อยตัว ${q.name} กลับบ้านโดยไม่เรียกค่าไถ่`, home.cx, home.cy, "เชลยได้กลับบ้าน", "good"); }
      else if (cmd.act === "kill") { relate(s, nat.id, home.id, -15, "ประหารเชลย"); addMorale(nat, 3); addMorale(home, -5); api.news(s, home, "war", `${nat.name}ประหาร ${q.name} เชลยของเรา`, home.cx, home.cy, "เชลยถูกประหาร", "bad"); }
      else if (cmd.act === "press") { if (s.t - q.at < 3 * DAY) return fail("ต้องคุมตัวไว้ครบ 3 วันก่อนจึงเกลี้ยกล่อมได้"); if (nat.gold < 20) return fail("ต้องใช้ทอง 20"); nat.gold -= 20; bringHome(s, api, q, nat); relate(s, nat.id, home.id, -5, "เกลี้ยกล่อมเชลย"); }
      else return fail("เลือกวิธีจัดการเชลย");
      W.prisoners.splice(i, 1); return { ok: true, name: q.name, act: cmd.act };
    }
  }
  return null;
}
