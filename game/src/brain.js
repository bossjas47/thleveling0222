// สมองของ AI: ผู้ช่วยปกครอง (คุมประเทศที่ไม่มีคนคุม หรือช่วยผู้เล่นตอนออฟไลน์/ตลอดเวลา) และลำดับสิ่งก่อสร้างตามความจำเป็น
import { CFG, BUILD, PATHS, CLASSES, NPC_CLASSES } from "./config.js";
import { rulerRank, knows } from "./realm.js";
import { civic, routeIncome, seaRoute } from "./civic.js";
import { relOf } from "./society.js";
import { aiZones } from "./zone.js";
import { NAVAL, shipsOf } from "./naval.js";

export const AI_MODES = ["ปิด", "เฉพาะตอนออฟไลน์", "ตลอดเวลา"];
export const aiMode = nat => (nat.ai === undefined ? 1 : nat.ai);
// ประเทศนี้ให้ AI ตัดสินใจแทนอยู่หรือไม่
export const steward = nat => !nat.player || aiMode(nat) === 2 || (aiMode(nat) === 1 && !nat.online);

// สิ่งก่อสร้างถัดไปที่ควรสร้าง: ไล่ตามความจำเป็นจริงของเมือง ข้ามอันที่ยศหรือวิทยาการยังไม่ถึง (ผู้เล่นต้องทำตามกติกา ประเทศ AI ล้วนได้ข้าม)
export function nextBuild(s, nat, skip = () => false) {
  const C = {}; for (const b of s.buildings) if (b.nation === nat.id && b.type !== "gone") C[b.kind] = (C[b.kind] || 0) + 1;   // นับทุกชนิดในรอบเดียว (เดิมไล่อาคารทั้งโลกใหม่ทุกครั้งที่ถาม)
  const count = (s, nat, k) => C[k] || 0, has = k => C[k] > 0, eats = PATHS[nat.id].eat > 0, raided = s.beasts.some(b => b.target === nat.id && !b.gone) || (nat.raidedAt || 0) > s.t - 6 * CFG.DAY;
  const list = [
    [nat.thirsty && has("quarry") && count(s, nat, "well") < Math.ceil((nat.pop - 15) / 20), "well"],
    [!has("quarry"), "quarry"], [!has("market"), "market"], [!has("mine"), "mine"],
    [eats && nat.pop >= 8 && count(s, nat, "ranch") < (nat.pop >= 60 ? 3 : nat.pop >= 30 ? 2 : 1), "ranch"],      // คอกสัตว์: ชาวเมืองต้อนสัตว์ป่ามาเลี้ยง (fauna.js)
    [nat.sickCount > 2 && !has("healer"), "healer"],
    [nat.iron >= 4 && !has("smith"), "smith"],
    [raided && count(s, nat, "tower") < 2, "tower"],
    [eats && nat.food > 250 && !has("bakery"), "bakery"],
    [nat.pop >= 16 && !has("sawmill"), "sawmill"],
    [nat.happy < 50 && count(s, nat, "tavern") < 2, "tavern"],
    [nat.stone >= 60 && !has("academy"), "academy"],
    [(nat.food > 500 || nat.wood > 400) && count(s, nat, "store") < 2, "store"],
    [nat.pop >= 20 && !has("healer"), "healer"],
    [nat.gold >= 250 && nat.pop >= 24 && !has("dojo"), "dojo"],
    [nat.gold >= 300 && !nat.noPort && !has("port"), "port"],
    [nat.gold >= 200 && nat.pop >= 14 && !nat.noYard && !has("shipyard") && s.buildings.some(b => b.nation === nat.id && b.type === "port"), "shipyard"],
  ];
  for (const [need, k] of list) { const d = BUILD[k]; if (!need || !d || skip(k)) continue; if (nat.player && ((d.rank && rulerRank(nat) < d.rank) || (d.tech && !knows(nat, d.tech)))) continue; return k; }
  return null;
}

// ทุกวัน: ปรับนโยบายแรงงาน ภาษี ฝึกนักสู้ และกักโรค ให้ประเทศที่ AI ดูแล
export function dailyBrain(s, api) {
  const command = api.command;
  const year = CFG.DAY * CFG.DAYS_PER_SEASON * 4, season = Math.floor(s.t / (CFG.DAY * CFG.DAYS_PER_SEASON)) % 4;
  for (const nat of s.nations) {
    if (nat.dormant || !steward(nat)) continue;
    const eats = PATHS[nat.id].eat > 0;
    nat.policy = eats && (nat.foodDays < 4 || (season === 2 && nat.foodDays < 14)) ? "food" : nat.wood < 25 + nat.pop ? "wood" : "balanced";
    if (nat.happy < 35 && nat.tax !== "low" && nat.tax !== "none") nat.tax = "low"; else if (nat.happy > 60 && (nat.tax === "low" || nat.tax === "none")) nat.tax = "normal";
    else if (nat.broke && nat.happy >= 50 && nat.tax === "normal") { nat.tax = "high"; nat.taxUp = 1; }       // คลังถังแตกแต่ราษฎรยังพอใจ: ขึ้นภาษีชั่วคราว
    else if (!nat.broke && nat.taxUp && nat.gold > 300) { if (nat.tax === "high") nat.tax = "normal"; delete nat.taxUp; }
    // นักสู้: ให้มีอย่างน้อย 1 คนต่อผู้ใหญ่ 6 คน (ขั้นต่ำ 2) เลือกคนหนุ่มสาวที่ยังไม่มีอาชีพ
    const mine = s.people.filter(p => p.alive && p.nation === nat.id && !p.undead), adults = mine.filter(p => (s.t - p.born) / year >= CFG.ADULT_AGE);
    const fighters = adults.filter(p => p.cls).length, want = Math.max(2, Math.floor(adults.length / 6));
    if (fighters < want && nat.gold >= 60 && adults.length >= 5) {
      const p = adults.filter(q => !q.cls && !q.controlled && (s.t - q.born) / year < 40).sort((a, b) => b.born - a.born || a.id - b.id)[0], keys = NPC_CLASSES;
      if (p) command(s, { type: "train", nation: nat.id, person: p.id, cls: keys[(fighters + nat.id) % keys.length] });
    }
    if (nat.plague > s.t && !nat.quar && nat.gold >= 80) command(s, { type: "quarantine", nation: nat.id });
    // ผังเขต: ประเทศ AI ล้วนทาเขตเอง · ผู้เล่นต้องเปิดผู้ช่วยแบบ "ตลอดเวลา" เท่านั้น (แบบเฉพาะตอนออฟไลน์เป็นค่าเริ่มต้น ไม่ทาเขตให้ใครโดยไม่ได้ขอ) · ทาเพิ่มอย่างเดียว ไม่ลบเขตที่ผู้เล่นทาไว้
    if (nat.autoBuild && (!nat.player || aiMode(nat) === 2)) aiZones(s, nat, cmd => command(s, cmd), api.inTerritory);
    // กองเรือ (naval.js): มีอู่ต่อเรือแล้ว ต่อเรือประมง 1–2 ลำ แล้วเรือสินค้า 1 ลำ วันละไม่เกิน 1 ลำ (ระบบสร้างเองต้องเปิดอยู่)
    if (nat.autoBuild && s.buildings.some(b => b.nation === nat.id && b.type === "shipyard" && !b.broken)) {
      const S = shipsOf(s, nat.id), F = NAVAL.kinds.fishing, M = NAVAL.kinds.merchant, nf = S.filter(q => q.kind === "fishing").length, nm = S.filter(q => q.kind === "merchant").length;
      if (!S.some(q => q.st === "build")) {
        if (eats && nf < (nat.pop >= 24 ? 2 : 1) && nat.wood >= F.wood + 40 && nat.gold >= F.gold + 60) command(s, { type: "shipBuild", nation: nat.id, kind: "fishing" });
        else if (nm < 1 && nat.pop >= 16 && nat.wood >= M.wood + 60 && nat.gold >= M.gold + 120 && s.nations.some(o => o.id !== nat.id && !o.dormant && s.buildings.some(b => b.nation === o.id && b.type === "port"))) command(s, { type: "shipBuild", nation: nat.id, kind: "merchant" });
        else if (!S.some(q => q.kind === "warship") && nat.troops >= 2 && nat.adults >= 14 && nat.wood >= NAVAL.kinds.warship.wood + 80 && nat.gold >= NAVAL.kinds.warship.gold + 200 && (nat.iron || 0) >= NAVAL.kinds.warship.iron + 5) command(s, { type: "shipBuild", nation: nat.id, kind: "warship" });      // เรือรบ 1 ลำ เฝ้าน่านน้ำเอง (naval.js) ใช้ยกพลขึ้นบกตอนยกทัพ
      }
    }
    // ค้าทางเรือ (แทนกองเรือค้าเดิม): ประเทศที่ระบบคุมและมีท่าเรือ เปิดเส้นทางการค้าทางเรือ 1 เส้นไปเมืองที่มีท่าเรือใกล้สุด (รายได้ใกล้เคียงเรือค้าเดิม)
    if (!nat.player && nat.gold >= 200 && s.buildings.some(b => b.nation === nat.id && b.type === "port")) {
      const C = civic(s), mine = C.routes.filter(r => r.a === nat.id);
      if (!mine.length) {
        const to = s.nations.filter(o => o.id !== nat.id && !o.dormant && !mine.some(r => r.b === o.id) && relOf(s, nat.id, o.id) >= -20 && seaRoute(s, nat, o)).sort((a, b) => routeIncome(s, nat, a) - routeIncome(s, nat, b) || a.id - b.id)[0];
        if (to) command(s, { type: "route", nation: nat.id, target: to.id });
      }
    }
  }
}
