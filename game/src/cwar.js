// สงครามเมืองนัดเวลา: ประกาศศึกล่วงหน้า (10/30/60 นาทีจริง) แล้วรบ 15 นาทีที่หน้าเมืองหลวงฝ่ายรับ
// ฝ่ายบุกยืนในวงธงศึกเพื่อดันแต้มยึด (กองทัพที่พามาช่วยดันเร็วขึ้น) · หอรบ 2 หอของฝ่ายรับยิงผู้บุก และทำให้ดันช้าลงจนกว่าจะพัง
// ฝ่ายรับยืนในวงเพื่อดันแต้มกลับ ทหารประจำเมืองในวงก็ช่วยลดแต้ม · ยึดถึง 100 ฝ่ายบุกชนะ หมดเวลาฝ่ายรับชนะ
// ตำแหน่งผู้กล้าไม่อยู่ในการจำลองแบบตรงกันทุกเครื่อง จึงให้เซิร์ฟเวอร์ตรวจระยะก่อนรับคำสั่ง cwPush/cwHit แทน
import { hyp } from "./dmath.js";
import { allied } from "./society.js";

export const CW_COST = 300, CW_PREP = [600, 1800, 3600], CW_BATTLE = 900, CW_R = 7, CW_KEEP = 900;
export const cwTowerHp = nat => 6000 + 3000 * Math.min(4, nat.rank || 0);
export const cwOf = s => (s.realm ? s.realm.cw || (s.realm.cw = { next: 1, list: [] }) : null);
export const cwWar = (s, id) => { const C = cwOf(s); return C ? C.list.find(w => w.id === id) || null : null; };
export const cwOpen = (s, natId) => { const C = cwOf(s); return C ? C.list.find(w => w.state !== "done" && (w.a === natId || w.d === natId)) || null : null; };
export const cwBanner = nat => ({ x: nat.cx + 0.5, y: nat.cy + 4.5 });
export const cwTowers = nat => [{ x: nat.cx - 3.5, y: nat.cy + 3 }, { x: nat.cx + 4.5, y: nat.cy + 3 }];
export const cwGain = (n, up) => (0.5 + 0.25 * (Math.max(1, Math.min(6, n)) - 1)) * (up ? 0.3 : 1);
export const cwLoss = n => 0.6 + 0.3 * (Math.max(1, Math.min(6, n)) - 1);
export const cwLoot = d => Math.min(3000, Math.floor((d.gold || 0) * 0.3));

const say = (s, api, nat, text, title, tone) => { if (nat.player) api.news(s, nat, "war", text, nat.cx, nat.cy, title, tone); };

export function cwarCommand(s, nat, cmd, api) {
  const t = cmd.type; if (t !== "cwDeclare" && t !== "cwPush" && t !== "cwHit") return null;
  const C = cwOf(s), fail = error => ({ ok: false, error }); if (!C) return fail("ยังเปิดสงครามไม่ได้");
  if (t === "cwDeclare") {
    const d = s.nations[cmd.target], k = Math.max(0, Math.min(2, Math.floor(Number(cmd.k) || 0)));
    if (!d || d.id === nat.id || d.dormant) return fail("เลือกเป้าหมายไม่ถูกต้อง");
    if (allied(s, nat.id, d.id)) return fail("เป็นพันธมิตรกันอยู่ ประกาศศึกไม่ได้");
    if (cwOpen(s, nat.id)) return fail("มีสงครามเมืองค้างอยู่แล้ว");
    if (cwOpen(s, d.id)) return fail(`${d.name}กำลังมีสงครามเมืองอยู่`);
    if ((nat.gold || 0) < CW_COST) return fail(`ต้องใช้ทองคลัง ${CW_COST}`);
    nat.gold -= CW_COST;
    const B = cwBanner(d), hp = cwTowerHp(d), w = { id: C.next++, a: nat.id, d: d.id, start: s.t + CW_PREP[k], end: s.t + CW_PREP[k] + CW_BATTLE, v: 0, tw: [hp, hp], twMax: hp, x: B.x, y: B.y, state: "prep", win: -1, by: {} };
    C.list.push(w);
    const mins = Math.round(CW_PREP[k] / 60);
    say(s, api, nat, `ประกาศสงครามเมืองกับ${d.name}แล้ว รบที่หน้าเมืองหลวงของ${d.name}ในอีก ${mins} นาที นาน 15 นาที`, "ประกาศสงครามเมือง", "good");
    say(s, api, d, `${nat.name}ประกาศสงครามเมือง จะบุกเมืองหลวงของเราในอีก ${mins} นาที! เตรียมผู้กล้าและทหารไว้ป้องกันธงศึก`, "ถูกประกาศสงคราม", "bad");
    for (const o of s.nations) if (o.player && o.id !== nat.id && o.id !== d.id) api.news(s, o, "war", `${nat.name}ประกาศสงครามเมืองกับ${d.name} เริ่มในอีก ${mins} นาที`, d.cx, d.cy, "สงครามเมือง", "info");
    return { ok: true, id: w.id, start: w.start };
  }
  const w = cwWar(s, Math.floor(Number(cmd.id))); if (!w || w.state !== "on") return fail("ไม่มีศึกที่กำลังรบ");
  if (t === "cwHit") {
    if (nat.id !== w.a) return fail("เฉพาะฝ่ายบุก");
    const i = Math.floor(Number(cmd.i)), dmg = Math.max(0, Math.min(60000, Math.round(Number(cmd.dmg) || 0)));
    if (!(i === 0 || i === 1) || w.tw[i] <= 0) return fail("หอรบนี้พังแล้ว");
    w.tw[i] = Math.max(0, w.tw[i] - dmg);
    if (w.tw[i] <= 0) { say(s, api, s.nations[w.a], `ทำลายหอรบของ${s.nations[w.d].name}ได้ 1 หอ`, "หอรบพัง", "good"); say(s, api, s.nations[w.d], `หอรบหน้าเมืองหลวงถูกทำลาย 1 หอ`, "หอรบพัง", "bad"); }
    return { ok: true, hp: w.tw[i] };
  }
  // cwPush: ผู้กล้ายืนในวงธง (เซิร์ฟเวอร์ตรวจระยะแล้ว) · n = จำนวนผู้กล้า + กองทัพที่อยู่ในวง (สูงสุด 6)
  if (nat.id !== w.a && nat.id !== w.d) return fail("ไม่ได้อยู่ในศึกนี้");
  const n = Math.max(1, Math.min(6, Math.floor(Number(cmd.n) || 1)));
  if (nat.id === w.a) { const g = cwGain(n, w.tw.some(h => h > 0)); w.v = Math.min(100, w.v + g); w.by[nat.id] = (w.by[nat.id] || 0) + g; }
  else { w.v = Math.max(0, w.v - cwLoss(n)); }
  if (w.v >= 100) cwEnd(s, api, w, w.a);
  return { ok: true, v: w.v };
}

function cwEnd(s, api, w, win) {
  const A = s.nations[w.a], D = s.nations[w.d]; w.state = "done"; w.win = win; w.doneAt = s.t;
  if (win === w.a) {
    const g = cwLoot(D); D.gold -= g; A.gold += g; w.loot = g;
    A.renown = (A.renown || 0) + 20; A.morale = Math.min(100, (A.morale === undefined ? 60 : A.morale) + 10); D.morale = Math.max(0, (D.morale === undefined ? 60 : D.morale) - 10);
    say(s, api, A, `ชนะสงครามเมือง! ยึดธงศึกหน้าเมืองหลวงของ${D.name}ได้ ปล้นทอง ${g} · ชื่อเสียง +20`, "ชนะสงครามเมือง", "good");
    say(s, api, D, `แพ้สงครามเมือง ${A.name}ยึดธงศึกได้ เสียทอง ${g}`, "แพ้สงครามเมือง", "bad");
  } else {
    w.loot = CW_COST; D.gold += CW_COST; D.renown = (D.renown || 0) + 20; D.morale = Math.min(100, (D.morale === undefined ? 60 : D.morale) + 10);
    say(s, api, D, `ป้องกันเมืองหลวงสำเร็จ! ${A.name}ถอยทัพ ได้ทองมัดจำ ${CW_COST} · ชื่อเสียง +20`, "ป้องกันสำเร็จ", "good");
    say(s, api, A, `บุกไม่สำเร็จ หมดเวลาก่อนยึดธงศึกของ${D.name}ได้ (ยึดได้ ${Math.floor(w.v)}%)`, "สงครามเมืองล้มเหลว", "bad");
  }
}
// ทุก 5 วินาที: เริ่มรบตามเวลา · ทหารประจำเมืองฝ่ายรับในวงลดแต้มยึด · หมดเวลาจบศึก · ล้างศึกเก่า
export function stepCwar(s, api) {
  const C = s.realm && s.realm.cw; if (!C || !C.list.length || s.t % 5) return;
  for (let i = C.list.length - 1; i >= 0; i--) {
    const w = C.list[i], D = s.nations[w.d];
    if (w.state === "done") { if (s.t - w.doneAt > CW_KEEP) C.list.splice(i, 1); continue; }
    if (w.state === "prep" && s.t >= w.start) {
      w.state = "on";
      say(s, api, s.nations[w.a], `สงครามเมืองเริ่มแล้ว! ไปยืนในวงธงศึกหน้าเมืองหลวงของ${D.name}`, "เริ่มรบ", "good");
      say(s, api, D, `สงครามเมืองเริ่มแล้ว! ${s.nations[w.a].name}กำลังบุกธงศึกหน้าเมืองหลวง`, "เริ่มรบ", "bad");
    }
    if (w.state !== "on") continue;
    if (s.t % 30 === 0) {                          // ทหารฝ่ายรับที่ยืนในวง (ตำแหน่ง NPC ตรงกันทุกเครื่อง)
      let k = 0; for (const p of s.people) if (p.alive && p.cls && !p.controlled && !p.child && p.nation === w.d && hyp(p.x - w.x, p.y - w.y) <= CW_R) k++;
      if (k) w.v = Math.max(0, w.v - Math.min(1.5, k * 0.15));
    }
    if (s.t >= w.end) cwEnd(s, api, w, w.d);
  }
}
