// ปาร์ตี้: ลงหอคอยหรือเกตด้วยกัน บอสใช้พลังชีวิตก้อนเดียวกัน (ถึกขึ้นตามจำนวนคน) ทุกคนที่อยู่ในปาร์ตี้ได้รางวัล
import { peril, GATE_RANKS, TOWER_TOP, GATE_MOBS, emReward } from "./peril.js";
import { makeGear } from "./gear.js";
import { hash } from "./world.js";
import { makeLegend } from "./legend.js";
import { BR_MAIL } from "./bossrune.js";

// เรดปาร์ตี้ 3–7 คน: บอสผนึกจนคนครบ 3 · ผลึกโล่ · แท็งก์ (โล่ตั้งรับดึงบอส) · ฮีลเลอร์ (ฟื้นพลังรักษาทั้งปาร์ตี้) · ชนะแล้วทุกคนได้อุปกรณ์แรงค์ S
export const RAIDS = [
  { name: "ห้องบัลลังก์ไททันลาวา", boss: "magmatitan", lvl: 60 },
  { name: "วิหารราชานาคา", boss: "nagaking", lvl: 90 },
  { name: "หอสายฟ้าอัศวินทมิฬ", boss: "stormknight", lvl: 120 },
];
export const RAID_MIN = 3, RAID_HP = 2.5, RAID_TAUNT = 20;
// อีเวนต์บอสโลก: ห้องเดียวทุกคนเข้าได้ (สูงสุด 50) เลือดรวม 100 ล้านไม่เพิ่มตามจำนวนคน ไม่หมดอายุจนกว่าจะล้มได้ · ในดันเจี้ยนผู้เล่นตีกันเองไม่ได้
export const EVENT = { name: "รังจักรพรรดิมด", boss: "antemp", lvl: 150, mobs: ["antguard"] }, EVENT_HP = 20000000, EVENT_HIT = 2000000, EVENT_CAP = 50;
// เกตพิเศษจักรพรรดิมด: เซิร์ฟเวอร์สั่ง antStart ตอนถึงเวลา (ANT_AT) เท่านั้น · ก่อนหน้านั้นไม่มีใครเปิดห้องได้ · ล้มแล้วปิดถาวร
export const antOf = s => (s.realm && s.realm.ant) || null;
export function antStart(s, news) {
  if (!s.realm || s.realm.ant) return { ok: false, error: "เปิดไปแล้ว" };
  s.realm.ant = { open: 1, at: s.t, done: 0 };
  for (const o of s.nations) if (o.player && !o.dormant) news(s, o, "boss", "เกตพิเศษเปิดแล้ว! จักรพรรดิมดบนเกาะกลางแม่น้ำ เลือดรวม 20 ล้าน ทุกคนเข้าร่วมได้ ไม่ตีกันเอง · เข้าร่างผู้กล้า แล้วเปิดเมนู > ผจญภัย > จักรพรรดิมด", o.cx, o.cy, "เกตจักรพรรดิมดเปิด", "bad");
  return { ok: true };
}
const RAID_TY = [0, 1, 2, 3, 4, 12], EVENT_GOLD = [6000, 4500, 3500, 2000];      // ทองตามอันดับดาเมจ (อันดับ 4 ลงไปได้เท่ากัน)

export const runs = s => { const R = s.realm; if (!R.runs) { R.runs = []; R.nextRun = 1; } return R.runs; };
export const RUN_HIT = 5000000;                       // ดาเมจต่อคำสั่งของบอสปาร์ตี้ทั่วไป (เดิม 60,000 ทำให้เลือดบอสในจอเพื่อนไม่ตรงกัน)
export const partyHp = n => 1 + 0.7 * (Math.max(1, n) - 1);
export const runName = r => (r.tag === "event" ? `อีเวนต์${EVENT.name}` : r.tag === "tower" ? `หอคอยชั้น ${r.key}` : r.tag === "raid" ? `เรด${(RAIDS[r.key] || RAIDS[0]).name}` : `เกตระดับ ${GATE_RANKS[r.rank] || "?"}`);

export function stepParty(s) {                      // ทุกชั่วโมง: เก็บปาร์ตี้ที่จบแล้วหรือเงียบเกิน 4 ชั่วโมง
  const R = runs(s);
  for (let i = R.length - 1; i >= 0; i--) if ((R[i].done && s.t - R[i].doneAt >= 60) || (R[i].tag === "event" ? !antOf(s) : s.t - R[i].at > 240)) R.splice(i, 1);   // ห้องจักรพรรดิมดอยู่จนกว่าจะล้ม (เลือดที่ตีไปแล้วไม่หาย)
}

function quitRuns(R, id, keep) {
  for (let i = R.length - 1; i >= 0; i--) { const r = R[i]; if (r === keep || r.done || r.tag === "event" || !r.members.includes(id)) { if (r !== keep && !r.done && r.tag !== "event" && r.leader === id && !r.members.length) R.splice(i, 1); continue; }
    r.members = r.members.filter(m => m !== id); if (!r.members.length) R.splice(i, 1); else if (r.leader === id) r.leader = r.members[0]; }
}
export function partyCommand(s, nat, cmd, api) {
  const fail = error => ({ ok: false, error }), R = runs(s), run = R.find(r => r.id === cmd.id), command = api.command;
  switch (cmd.type) {
    case "runOpen": {
      const tag = cmd.tag === "gate" ? "gate" : cmd.tag === "raid" ? "raid" : cmd.tag === "event" ? "event" : "tower"; let key, rank = 0;
      if (tag === "event") {                         // เกตจักรพรรดิมด: มีห้องเดียว ใครกดก็เข้าห้องเดิม · เปิดได้เมื่อเซิร์ฟเวอร์สั่ง antStart แล้วเท่านั้น
        const A = antOf(s); if (!A || !A.open) return fail("เกตจักรพรรดิมดยังไม่เปิด · เปิด 21:00 น. คืนนี้"); if (A.done) return fail("จักรพรรดิมดถูกปราบแล้ว เกตปิดแล้ว");
        for (const r of R) if (!r.done && r.tag !== "event") r.members = r.members.filter(m => m !== nat.id);
        let ev = R.find(r => r.tag === "event" && !r.done);
        if (!ev) { ev = { id: s.realm.nextRun++, tag, key: 0, rank: 0, leader: nat.id, members: [], dmg: 0, by: {}, at: s.t, done: false, doneAt: 0 }; R.push(ev);
          for (const o of s.nations) if (0) api.news(s, o, "boss", `อีเวนต์บอสโลกเปิดแล้ว! จักรพรรดิอสูรโลหิต เลือด 20 ล้าน ทุกคนเข้าร่วมได้ ไม่ตีกันเอง · กดปุ่มร่วมปาร์ตี้ หรือ เมนู > ผจญภัย > อีเวนต์บอสโลก`, o.cx, o.cy, "บอสโลกปรากฏ", "bad"); }
        if (!ev.members.includes(nat.id)) ev.members.push(nat.id); ev.at = s.t;
        return { ok: true, id: ev.id };
      }
      if (tag === "tower") { key = Math.max(1, Math.min(TOWER_TOP, Math.floor(Number(cmd.key) || 1))); }
      else if (tag === "raid") { key = Math.max(0, Math.min(RAIDS.length - 1, Math.floor(Number(cmd.key) || 0))); }
      else { const g = peril(s).gates.find(g => g.id === cmd.key); if (!g) return fail("เกตนี้ปิดไปแล้ว"); key = g.id; rank = g.rank; }
      // เกตเดียวกัน = ห้องเดียวกันเสมอ: มีห้องของเกตนี้อยู่แล้ว (ใครเปิดก็ตาม รวมทั้งหัวหน้าที่ตายแล้วกลับเข้ามา) ก็เข้าห้องนั้น ไม่เปิดห้องใหม่ทับ
      const ex = tag === "gate" ? R.find(r => !r.done && r.tag === "gate" && r.key === key) : null;
      if (ex && !ex.members.includes(nat.id) && ex.members.length >= 7) return fail("ปาร์ตี้เต็มแล้ว");
      quitRuns(R, nat.id, ex);                       // ออกจากห้องอื่น: ห้องที่ยังมีคนอยู่ส่งต่อหัวหน้า ไม่ลบทิ้ง (เดิมหัวหน้าเปิดห้องใหม่ = ห้องเก่าหายทั้งที่เพื่อนยังอยู่ข้างใน)
      if (ex) { if (!ex.members.includes(nat.id)) ex.members.push(nat.id); if (!ex.members.includes(ex.leader)) ex.leader = ex.members[0]; ex.at = s.t; return { ok: true, id: ex.id }; }
      const r = { id: s.realm.nextRun++, tag, key, rank, leader: nat.id, members: [nat.id], dmg: 0, by: {}, at: s.t, done: false, doneAt: 0 }; R.push(r);
      for (const o of s.nations) if (o.player && o.id !== nat.id && !o.dormant) api.news(s, o, "boss", `${nat.name}เปิดปาร์ตี้${runName(r)} เข้าร่างผู้กล้าแล้วกดปุ่ม "ร่วมปาร์ตี้" เพื่อไปช่วยกันตีบอส ทุกคนได้รางวัล`, nat.cx, nat.cy, "เพื่อนเปิดปาร์ตี้", "good");
      return { ok: true, id: r.id };
    }
    case "runJoin": {
      if (!run || run.done) return fail("ปาร์ตี้นี้จบไปแล้ว");
      if (run.members.includes(nat.id)) return { ok: true, id: run.id };
      if (run.members.length >= (run.tag === "event" ? EVENT_CAP : 7)) return fail("ปาร์ตี้เต็มแล้ว");
      quitRuns(R, nat.id, run);
      run.members.push(nat.id); run.at = s.t;
      for (const m of run.members) if (m !== nat.id && s.nations[m].player) api.news(s, s.nations[m], "boss", `${nat.name}เข้าร่วมปาร์ตี้${runName(run)}แล้ว บอสถึกขึ้นตามจำนวนคน`, nat.cx, nat.cy, "เพื่อนเข้าปาร์ตี้", "good");
      return { ok: true, id: run.id };
    }
    case "runHit": {
      if (!run || run.done || !run.members.includes(nat.id)) return fail("ไม่ได้อยู่ในปาร์ตี้นี้");
      const d = Math.max(0, Math.min(run.tag === "event" ? EVENT_HIT : RUN_HIT, Math.round(Number(cmd.dmg) || 0)));   // บอสโลก: รับดาเมจต่อครั้งได้มากกว่า (เลือด 100 ล้าน)
      run.dmg += d; run.by[nat.id] = (run.by[nat.id] || 0) + d; run.at = s.t;
      return { ok: true };
    }
    case "runMob": {                                 // มอนในถ้ำปาร์ตี้: รวมความเสียหาย (ส่วนในพันของเลือด) ทุกเครื่องเห็นเลือดและการตายตรงกัน
      if (!run || run.done || !run.members.includes(nat.id)) return fail("ไม่ได้อยู่ในปาร์ตี้นี้");
      if (!run.mob) run.mob = {};
      for (const h of Array.isArray(cmd.hits) ? cmd.hits.slice(0, 60) : []) {
        const k = Math.floor(Number(h && h[0])), v = Math.floor(Number(h && h[1]));
        if (k >= 0 && k < 400 && v > 0) run.mob[k] = Math.min(1000, (run.mob[k] || 0) + Math.min(1000, v));
      }
      run.at = s.t; return { ok: true };
    }
    case "runTaunt": {                               // แท็งก์: บอสเรดหันไปหาคนนี้ 20 วินาที
      if (!run || run.done || run.tag !== "raid" || !run.members.includes(nat.id)) return fail("ไม่ได้อยู่ในเรด");
      run.tank = nat.id; run.tankT = s.t + RAID_TAUNT; return { ok: true };
    }
    case "runHeal": {                                // ฮีลเลอร์: ทุกคนในเรดฟื้นเลือด (เครื่องของแต่ละคนเห็นตัวนับเพิ่มแล้วฟื้นเอง)
      if (!run || run.done || run.tag !== "raid" || !run.members.includes(nat.id)) return fail("ไม่ได้อยู่ในเรด");
      run.hl = (run.hl || 0) + 1; run.hlBy = nat.id; return { ok: true, hl: run.hl };
    }
    case "runClear": {
      if (!run || !run.members.includes(nat.id)) return fail("ไม่ได้อยู่ในปาร์ตี้นี้");
      if (run.done) return run.lost ? fail("เกตนี้ปิดไปแล้ว") : { ok: true, again: true };
      if (run.tag === "raid" && run.members.length < RAID_MIN) return fail(`เรดต้องมีอย่างน้อย ${RAID_MIN} คน`);
      if (run.tag === "event") {                     // จักรพรรดิมดล้มจริงเมื่อดาเมจรวมครบ 20 ล้าน · ทุกคนที่ลงดาเมจ: อุปกรณ์ S + หินรูนก้าวสังหาร + ทองตามอันดับ · อันดับ 1–3 ได้เคียวจักรพรรดิมด
        if (run.dmg < EVENT_HP * 0.999) return fail("จักรพรรดิมดยังไม่ล้ม");
        run.done = true; run.doneAt = s.t; if (s.realm.ant) { s.realm.ant.done = 1; s.realm.ant.doneAt = s.t; }
        const who = Object.keys(run.by).map(Number).filter(m => run.by[m] > 0 && s.nations[m]).sort((x, y) => run.by[y] - run.by[x]);
        who.forEach((m, rank) => {
          const o = s.nations[m]; let k = 0; const rnd = () => hash(run.id * 131 + m, s.t + 11, ++k), got = [], gold = EVENT_GOLD[Math.min(rank, EVENT_GOLD.length - 1)]; if (!o.inbox) o.inbox = [];
          { const it = makeGear(rnd, s.nextId++, RAID_TY[Math.floor(rnd() * RAID_TY.length)], 5, EVENT.lvl, 4); o.inbox.push(it); got.push(`${it.name} (แรงค์ S)`); }
          if (rank < 3) for (const it of makeLegend("L19", s.nextId, EVENT.lvl)) { s.nextId++; o.inbox.push(it); got.push(`${it.name} (อาวุธตำนาน)`); }
          const box = o.rmail || (o.rmail = []); if (box.length < BR_MAIL) { box.push("antemp"); got.push("หินรูนก้าวสังหาร (รับที่เมนู > ผจญภัย > หินรูนบอส)"); }
          o.gold += gold;
          if (o.player) api.news(s, o, "boss", `จักรพรรดิมดล้มแล้ว! อันดับดาเมจที่ ${rank + 1} (${Math.round(run.by[m]).toLocaleString()}) ได้ ${got.join(" · ")} และทอง ${gold.toLocaleString()}`, o.cx, o.cy, "จักรพรรดิมดพ่าย", "good");
        });
        return { ok: true };
      }
      run.done = true; run.doneAt = s.t;
      if (run.tag === "gate" && !peril(s).gates.some(q => q.id === run.key)) { run.lost = 1; return fail("เกตนี้ปิดไปแล้ว"); }   // เกตแตกหรือมีคนปิดไปก่อน: ไม่มีรางวัล
      const n = run.members.length;
      if (run.tag === "gate") { const g = peril(s).gates.find(q => q.id === run.key); if (g && g.em) emReward(s, g, run.by, run.leader, api); command(s, { type: "gateClear", nation: run.leader, id: run.key, party: 1 }); }
      for (const m of run.members) {
        const o = s.nations[m]; o.gold += 20 * n;
        if (run.tag === "tower") command(s, { type: "towerTop", nation: m, floor: run.key });
        if (run.tag === "raid") {                    // ของเรด: อุปกรณ์แรงค์ S หนึ่งชิ้นต่อคน เข้ากล่องของประเทศ (ทุกเครื่องสุ่มได้ผลเดียวกัน)
          let k = 0; const R0 = RAIDS[run.key] || RAIDS[0], rnd = () => hash(run.id * 131 + m, s.t + 7, ++k), ty = RAID_TY[Math.floor(rnd() * RAID_TY.length)];
          if (!o.inbox) o.inbox = []; const it = makeGear(rnd, s.nextId++, ty, 5, R0.lvl, 4); o.inbox.push(it); o.gold += 180 * n;
          if (o.player) api.news(s, o, "boss", `เรด${R0.name}สำเร็จ! ได้ ${it.name} (แรงค์ S) เข้ากล่องของ และคลังได้ทอง ${180 * n}`, o.cx, o.cy, "เรดสำเร็จ", "good");
          continue;
        }
        if (o.player) api.news(s, o, "boss", `ปาร์ตี้ ${n} คนผ่าน${runName(run)}แล้ว คลังได้ทอง ${20 * n}`, o.cx, o.cy, "ปาร์ตี้สำเร็จ", "good");
      }
      return { ok: true };
    }
    case "runLeave": {
      if (!run) return { ok: true };
      run.members = run.members.filter(m => m !== nat.id);
      if (!run.members.length && !run.done && run.tag !== "event") R.splice(R.indexOf(run), 1);
      else if (run.leader === nat.id && run.members.length) run.leader = run.members[0];
      return { ok: true };
    }
  }
  return null;
}
