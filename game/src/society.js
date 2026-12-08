// สังคมและการทูต: ความสุข น้ำ การป่วยรายคน อาชีพของชาวบ้าน ยศของหน่วยพิเศษ สนธิสัญญา และการปลุกเงาเป็นประชากร
// ไม่แตะหน้าจอ เป็นส่วนหนึ่งของตัวจำลอง
import { CFG, PATHS, CLASSES, counter } from "./config.js";
import { TAXES } from "./economy.js";

const DAY = CFG.DAY;
export const RANKS = ["พลทหาร", "ชำนาญศึก", "ยอดฝีมือ", "ตำนาน"];
export const rankOf = nat => (nat.vet >= 150 ? 3 : nat.vet >= 60 ? 2 : nat.vet >= 20 ? 1 : 0);
export const vetBonus = nat => 1 + 0.15 * rankOf(nat);                 // ยศสูงขึ้น หน่วยพิเศษแรงขึ้นขั้นละ 15%
export const allied = (s, a, b) => s.pacts.some(p => (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a));
export const happyWork = nat => 0.85 + 0.25 * nat.happy / 100;         // 0.85–1.10
export const happyBirth = nat => 0.6 + 0.8 * nat.happy / 100;          // 0.6–1.4
export const wellsNeeded = nat => Math.max(0, Math.ceil((nat.pop - 15) / 20));
const count = (s, nat, type) => { let k = 0; for (const b of s.buildings) if (b.nation === nat.id && b.type === type) k++; return k; };
const CLASS_IDS = Object.keys(CLASSES);

export function initSociety(s) {
  s.pacts = []; s.proposals = [];
  for (const nat of s.nations) Object.assign(nat, { happy: 60, mood: [], vet: 0, thirsty: false, sickCount: 0, raisedDay: 0, pactAt: 0 });
}

export function dailySociety(s, api) {
  const year = DAY * CFG.DAYS_PER_SEASON * 4;
  for (const nat of s.nations) {
    const P = PATHS[nat.id], living = P.eat > 0;                       // เผ่าที่ไม่กินอาหาร (เงา) ไม่ต้องการน้ำและไม่ป่วย
    nat.thirsty = living && count(s, nat, "well") < wellsNeeded(nat);
    // ความสุข: รวมเหตุทั้งหมด แล้วขยับเข้าหาค่าเป้าหมายวันละหนึ่งในสาม
    const m = [];
    const add = (v, why) => { if (v) m.push([v, why]); };
    add(nat.tax === "low" ? 10 : nat.tax === "high" ? -15 : 0, nat.tax === "low" ? "ภาษีต่ำ" : "ภาษีสูง");
    add(living && nat.foodDays < 2 ? -20 : 0, "อาหารขาดแคลน");
    add(nat.thirsty ? -15 : 0, "น้ำไม่พอ");
    add(nat.pop >= nat.popCap ? -10 : 0, "บ้านไม่พอ");
    add(nat.plague > s.t ? -15 : 0, "โรคระบาด");
    add(nat.sickCount > nat.pop * 0.15 ? -10 : 0, "คนป่วยมาก");
    add(s.beasts.some(b => b.target === nat.id) ? -15 : 0, "ถูกบุก");
    add(nat.festival > s.t - DAY ? 15 : 0, "เพิ่งฉลอง");
    add(count(s, nat, "market") ? 5 : 0, "มีตลาด");
    add(count(s, nat, "healer") ? 5 : 0, "มีหมอ");
    add(count(s, nat, "wall") ? 5 : 0, "มีกำแพง");
    add(nat.tools > 0 ? 5 : 0, "มีเครื่องมือ");
    nat.mood = m;
    const want = Math.max(0, Math.min(100, 60 + m.reduce((a, x) => a + x[0], 0)));
    nat.happy = Math.round(nat.happy + (want - nat.happy) / 3);
    // การป่วยรายคน และอาชีพของชาวบ้านเมื่อโตเป็นผู้ใหญ่
    let sick = 0;
    const healer = count(s, nat, "healer") > 0;
    for (const p of s.people) {
      if (!p.alive || p.nation !== nat.id || p.undead) continue;
      if (!p.cls && (s.t - p.born) / year >= CFG.ADULT_AGE) { p.cls = CLASS_IDS[Math.floor(api.rand(s) * CLASS_IDS.length)]; p.lvl = 1; p.xp = 0; p.hp = -1; }
      if (!living || p.controlled) continue;
      if (p.sick) {
        if (nat.med >= 1) { nat.med -= 1; p.sick = 0; }                // มียาก็หาย
        else if (p.sick <= s.t) p.sick = 0;                            // หายเอง
        else if (api.rand(s) < (healer ? 0.03 : 0.07)) { api.kill(s, p, "ป่วยตาย"); continue; }
        else sick++;
      } else if (api.rand(s) < 0.008 * (nat.thirsty ? 3 : 1) * (healer ? 0.5 : 1) * (nat.plague > s.t ? 4 : 1)) { p.sick = s.t + 3 * DAY; sick++; }
    }
    nat.sickCount = sick; nat.raisedDay = 0;
    // สายที่ไม่มีลูก (เงา): ประเทศที่ไม่มีผู้เล่นคุมมีเงาเร่ร่อนมาเข้าร่วมเอง ไม่อย่างนั้นจะสูญพันธุ์
    if (P.noBirth && !nat.player && nat.pop < nat.popCap && api.rand(s) < 0.5) addShadow(s, api, nat);
  }
  // ข้อเสนอสนธิสัญญาถึงประเทศที่ไม่มีผู้เล่น: ตอบรับเองถ้าไม่ได้เปรียบสายอีกฝ่าย
  for (let i = s.proposals.length - 1; i >= 0; i--) {
    const [from, to, t] = s.proposals[i], A = s.nations[from], B = s.nations[to];
    if (B.player) { if (s.t - t > 3 * DAY) s.proposals.splice(i, 1); continue; }
    s.proposals.splice(i, 1);
    if (counter(to, from) <= 1 && api.rand(s) < 0.75) { s.pacts.push([from, to]); api.news(s, A, "pact", `${B.name}ตอบรับสนธิสัญญาไม่รุกราน`, B.cx, B.cy, "สนธิสัญญามีผล", "good"); }
    else api.news(s, A, "pact", `${B.name}ปฏิเสธสนธิสัญญา`, B.cx, B.cy, "ถูกปฏิเสธ", "bad");
  }
}
function addShadow(s, api, nat) {
  const year = DAY * CFG.DAYS_PER_SEASON * 4;
  return api.addPerson(s, nat.id, nat.cx + 0.5, nat.cy + 1.5, api.rand(s) < 0.5 ? "M" : "F", s.t - (16 + api.rand(s) * 6) * year, 0, 0);
}

export function socCommand(s, nat, cmd, api) {
  const fail = error => ({ ok: false, error });
  switch (cmd.type) {
    case "raise": {                                  // สายเงา: ปลุกเงาของสัตว์ประหลาดที่ล่าได้ขึ้นมาเป็นประชากร
      if (!PATHS[nat.id].noBirth) return fail("สายนี้ปลุกเงาเป็นประชากรไม่ได้");
      if (!s.people.some(p => p.nation === nat.id && p.controlled && p.alive)) return fail("ต้องสิงร่างออกไปล่าเอง");
      if (nat.pop >= nat.popCap) return fail("บ้านไม่พอ สร้างบ้านเพิ่มก่อน");
      if (nat.raisedDay >= 8) return fail("วันนี้ปลุกเงาครบ 8 ตนแล้ว");
      const p = addShadow(s, api, nat); nat.raisedDay++; nat.pop++; nat.births++;
      api.logEvent(s, nat.id, `ปลุกเงาขึ้นเป็นประชากร: ${p.name}`);
      return { ok: true, name: p.name };
    }
    case "train": {                                  // เปลี่ยนอาชีพของประชากร
      const p = s.people.find(q => q.id === cmd.person);
      if (!p || !p.alive || p.nation !== nat.id || p.undead) return fail("ไม่ใช่ประชากรของคุณ");
      if (!CLASSES[cmd.cls] || p.cls === cmd.cls) return fail("เลือกอาชีพไม่ถูกต้อง");
      if (nat.gold < 20) return fail("ทองไม่พอ ต้องใช้ 20");
      nat.gold -= 20; p.cls = cmd.cls; p.lvl = 1; p.xp = 0; p.hp = -1;
      return { ok: true };
    }
    case "pact": {                                   // เสนอสนธิสัญญาไม่รุกราน
      const to = s.nations[cmd.target];
      if (!to || to.id === nat.id) return fail("เลือกประเทศไม่ถูกต้อง");
      if (allied(s, nat.id, to.id)) return fail("มีสนธิสัญญากันอยู่แล้ว");
      if (s.t < nat.pactAt) return fail(`เพิ่งฉีกสนธิสัญญา รออีก ${Math.ceil((nat.pactAt - s.t) / 60)} ชั่วโมงในเกม`);
      const back = s.proposals.findIndex(p => p[0] === to.id && p[1] === nat.id);
      if (back >= 0) {                               // อีกฝ่ายเสนอมาก่อนแล้ว = ตกลง
        s.proposals.splice(back, 1); s.pacts.push([to.id, nat.id]);
        api.news(s, to, "pact", `${nat.name}ตอบรับสนธิสัญญาไม่รุกราน`, nat.cx, nat.cy, "สนธิสัญญามีผล", "good");
        return { ok: true, made: true };
      }
      if (s.proposals.some(p => p[0] === nat.id && p[1] === to.id)) return fail("เสนอไปแล้ว รอคำตอบ");
      s.proposals.push([nat.id, to.id, s.t]);
      api.news(s, to, "pact", `${nat.name}เสนอสนธิสัญญาไม่รุกราน ตอบรับได้ที่การ์ดของประเทศนั้น`, nat.cx, nat.cy, "มีข้อเสนอสนธิสัญญา", "good");
      return { ok: true };
    }
    case "pactBreak": {
      const k = s.pacts.findIndex(p => (p[0] === nat.id && p[1] === cmd.target) || (p[1] === nat.id && p[0] === cmd.target));
      if (k < 0) return fail("ไม่มีสนธิสัญญากับประเทศนี้");
      s.pacts.splice(k, 1); nat.pactAt = s.t + 2 * DAY; nat.happy = Math.max(0, nat.happy - 15);
      for (const o of s.nations) if (o.id !== nat.id) api.news(s, o, "pact", `${nat.name}ฉีกสนธิสัญญากับ${s.nations[cmd.target].name}`, nat.cx, nat.cy, "สนธิสัญญาถูกฉีก", "bad");
      return { ok: true };
    }
  }
  return null;
}
