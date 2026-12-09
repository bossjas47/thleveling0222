// กิจกรรมโลกรายสัปดาห์: ทุกสัปดาห์จริง (เริ่มวันจันทร์ 00:00 เวลาไทย) โลกได้ธีมใหม่ 1 แบบ
// ทั้งเซิร์ฟเวอร์ช่วยกันทำเป้าหมายร่วม · ถึงขั้นทองแดง/เงิน/ทอง ทุกคนรับรางวัลได้ · สถานะอยู่ใน s.realm.wk (ทุกเครื่องเดินตรงกัน)
// เซิร์ฟเวอร์เป็นคนเริ่มสัปดาห์ใหม่ด้วยคำสั่ง wkStart (เครื่องเล่นคนเดียวเริ่มเอง) ตัวจำลองไม่อ่านนาฬิกาจริงเอง

export const WEEK_MS = 7 * 864e5, WEEK_EPOCH = Date.UTC(2023, 11, 31, 17);   // จันทร์ 1 ม.ค. 2024 00:00 เวลาไทย
export const weekNow = now => Math.floor((now - WEEK_EPOCH) / WEEK_MS);
export const weekEnd = n => WEEK_EPOCH + (n + 1) * WEEK_MS;

// ธีม: ผลต่อโลก (sim) · ผลต่อการล่า (mods ฝั่งผู้กล้า) · เป้าหมายร่วม
export const THEMES = [
  { id: "blood", name: "สัปดาห์จันทร์เลือด", icon: "gate", col: "#ff4a4a", col2: "#5a0c10", boss: "bloodknight",
    desc: "ดวงจันทร์สีเลือดปลุกประตูมิติทั่วทวีป เกตเปิดถี่ขึ้นมากและเกตแรงค์สูงโผล่บ่อย",
    fx: ["เกตเปิดถี่ขึ้นเกือบเท่าตัว", "เกตแรงค์ A–S ออกบ่อยขึ้นมาก", "เกตแรงค์ A ขึ้นไปบอสเป็นอัศวินสีเลือด", "ทองจากมอนสเตอร์ +30%"],
    goal: { kind: "gate", need: 150, text: "เคลียร์เกตให้ได้แต้มรวม", unit: "แต้มเกต", how: "เกต E = 1 แต้ม … S = 6 แต้ม" }, mods: { gold: 1.3 } },
  { id: "ice", name: "ยุคน้ำแข็ง", icon: "flake", col: "#8fd8ff", col2: "#0c2a48", boss: "iceemp",
    desc: "ฤดูหนาวไม่สิ้นสุด เอลฟ์น้ำแข็งและหมาป่าหิมะลงมาจากเหนือทวีป ไร่นาเติบโตช้าลง",
    fx: ["ผลผลิตไร่นา −25%", "เอลฟ์น้ำแข็งและหมาป่าออกทั่วแผนที่", "เกตแรงค์ A ขึ้นไปบอสเป็นจักรพรรดิเอลฟ์น้ำแข็ง", "ค่าประสบการณ์จากการล่า +20%"],
    goal: { kind: "ice", need: 1500, text: "ล่าเอลฟ์น้ำแข็ง หมาป่า และโกเลม", unit: "ตัว", how: "ทุกตัวที่ผู้กล้าล้ม และที่บุกเมืองแล้วถูกปราบ" }, mods: { xp: 1.2, spawn: ["iceelf", "wolf", "iceelf", "golem"] } },
  { id: "orc", name: "ออร์กบุกทั้งทวีป", icon: "fist", col: "#9ad84a", col2: "#1e3008", boss: "orcmage",
    desc: "กองทัพออร์กยกพลข้ามทวีป ทุกวันในเกมจะมีทัพออร์กบุกทุกประเทศที่มีผู้เล่น",
    fx: ["ทัพออร์กบุกเมืองทุกวันในเกม", "ออร์กและไฮออร์กออกทั่วแผนที่", "เกตแรงค์ A ขึ้นไปบอสเป็นออร์กยักษ์จอมเวท", "ทองจากมอนสเตอร์ +20%"],
    goal: { kind: "orc", need: 1500, text: "สังหารออร์ก ไฮออร์ก และจอมเวทออร์ก", unit: "ตัว", how: "นับทั้งที่ผู้กล้าล้มและที่ทหารในเมืองปราบได้" }, mods: { gold: 1.2, spawn: ["orc", "orc", "highorc", "ant"] } },
  { id: "harvest", name: "เทศกาลเก็บเกี่ยว", icon: "heart", col: "#ffcf4a", col2: "#4a3008", boss: null,
    desc: "แผ่นดินอุดมสมบูรณ์ ไร่นาให้ผลผลิตงอกงาม ทุกประเทศร่วมส่งเสบียงฉลองเทศกาลใหญ่",
    fx: ["ผลผลิตไร่นา +40%", "ทองจากมอนสเตอร์ +20%", "ส่งเสบียงเข้ากองกลางได้ที่หน้ากิจกรรม"],
    goal: { kind: "food", need: 15000, text: "ส่งเสบียงเข้ากองกลางเทศกาล", unit: "อาหาร", how: "ส่งจากคลังอาหารของประเทศที่หน้ากิจกรรม" }, mods: { gold: 1.2 } },
  { id: "arcane", name: "พายุเวท", icon: "eye", col: "#c79bff", col2: "#2a0c48", boss: null,
    desc: "พายุมานาพัดผ่านโลก เวทมนตร์ทุกสายแรงกล้า ฝึกสกิลได้ไวเป็นพิเศษ",
    fx: ["มานาฟื้นเร็ว 2 เท่า", "พักสกิลสั้นลง 20%", "ดาวชำนาญสกิลได้ไว 2 เท่า"],
    goal: { kind: "kill", need: 6000, text: "สังหารมอนสเตอร์ทุกชนิด", unit: "ตัว", how: "ทุกตัวที่ผู้กล้าล้ม" }, mods: { mp: 1, mx: 2 } },
];
export const THEME = Object.fromEntries(THEMES.map(t => [t.id, t]));
export const themeOf = n => THEMES[(((n + 2) % THEMES.length) + THEMES.length) % THEMES.length];
export const KIND_OF = { ice: ["iceelf", "iceemp", "wolf", "golem"], orc: ["orc", "highorc", "orcmage"] };
// มอนตัวนี้นับเป้าหมายของธีมไหม
export const counts = (kind, mon) => kind === "kill" || (KIND_OF[kind] && KIND_OF[kind].includes(mon));

export const TIERS = [0.34, 0.67, 1], TIER_NAME = ["ทองแดง", "เงิน", "ทอง"], TIER_COL = ["#d88a4a", "#c8d4e4", "#ffd24a"];
export const REWARDS = [
  { gold: 300, gems: 2, text: "ทอง 300 · อัญมณี 2" },
  { gold: 800, gems: 4, sp: 1, gear: "boss", text: "ทอง 800 · อัญมณี 4 · แต้มสกิล 1 · อุปกรณ์ชั้นดี 1" },
  { gold: 2000, gems: 8, sp: 2, gear: "relic", title: 1, text: "ทอง 2000 · อัญมณี 8 · แต้มสกิล 2 · อุปกรณ์ล้ำค่า 1 · ฉายาประจำธีม" },
];
export const wkOf = s => (s.realm && s.realm.wk) || null;
export const tierOf = w => (w ? TIERS.filter(t => w.prog >= Math.ceil(w.need * t)).length : 0);
export const themeNow = s => { const w = wkOf(s); return w ? THEME[w.th] : null; };
export const is = (s, id) => { const w = wkOf(s); return !!w && w.th === id; };

// เริ่มสัปดาห์ใหม่ (คำสั่งจากเซิร์ฟเวอร์) · สัปดาห์ก่อนเก็บไว้ให้รับรางวัลที่ยังไม่ได้รับ
export function weekStart(s, n, news) {
  if (!s.realm || !Number.isInteger(n)) return { ok: false };
  const w = s.realm.wk; if (w && w.n >= n) return { ok: true, n: w.n };
  const th = themeOf(n), N = s.nations.length;
  if (w) s.realm.wkPrev = { n: w.n, th: w.th, prog: w.prog, need: w.need, got: w.got };
  s.realm.wk = { n, th: th.id, prog: 0, need: th.goal.need, by: new Array(N).fill(0), got: new Array(N).fill(0) };
  for (const q of s.nations) if (q.player) news(s, q, "quest", `กิจกรรมโลกสัปดาห์นี้: ${th.name} · ${th.desc} · ทุกประเทศช่วยกัน${th.goal.text} ${th.goal.need.toLocaleString()} ${th.goal.unit}`, q.cx, q.cy, th.name, "good");
  return { ok: true, n };
}
// เพิ่มความคืบหน้า · ข้ามขั้นแล้วประกาศทั้งโลก
export function weekAdd(s, nat, kind, n, news) {
  const w = wkOf(s); if (!w || THEME[w.th].goal.kind !== kind || !(n > 0)) return 0;
  const t0 = tierOf(w); w.prog += n; if (nat) w.by[nat.id] = (w.by[nat.id] || 0) + n;
  const t1 = tierOf(w);
  if (t1 > t0) for (const q of s.nations) if (q.player) news(s, q, "quest", `${THEME[w.th].name} ถึงขั้น${TIER_NAME[t1 - 1]}แล้ว! ทุกคนรับรางวัลได้ที่หน้ากิจกรรม`, q.cx, q.cy, `ขั้น${TIER_NAME[t1 - 1]}`, "good");
  return n;
}
// ผลต่อโลก: ตัวคูณผลผลิตไร่นา
export const wkFarm = s => (is(s, "ice") ? 0.75 : is(s, "harvest") ? 1.4 : 1);

/* ---------- คำสั่ง ---------- */
export function weekCommand(s, nat, cmd, api) {
  const fail = error => ({ ok: false, error });
  if (cmd.type === "wkAdd") {                       // ผู้กล้าล้มมอนที่นับเป้าหมาย (ส่งเป็นชุด)
    const w = wkOf(s); if (!w) return fail("ยังไม่มีกิจกรรม");
    const k = THEME[w.th].goal.kind; if (cmd.k !== k || k === "gate" || k === "food") return fail("ไม่ใช่เป้าหมายของสัปดาห์นี้");
    const n = Math.max(0, Math.min(300, Math.floor(Number(cmd.n) || 0))); if (!n) return fail("ไม่มีอะไรให้นับ");
    weekAdd(s, nat, k, n, api.news); return { ok: true, n, prog: w.prog };
  }
  if (cmd.type === "wkGive") {                      // เทศกาลเก็บเกี่ยว: ส่งอาหารจากคลังประเทศ
    const w = wkOf(s); if (!w || w.th !== "harvest") return fail("ส่งเสบียงได้เฉพาะสัปดาห์เทศกาลเก็บเกี่ยว");
    const amt = Math.max(0, Math.min(Math.floor(nat.food || 0), 5000, Math.floor(Number(cmd.amt) || 0))); if (amt < 1) return fail("อาหารในคลังไม่พอ");
    nat.food -= amt; weekAdd(s, nat, "food", amt, api.news); return { ok: true, amt, prog: w.prog };
  }
  if (cmd.type === "wkClaim") {                     // รับรางวัลขั้น t (0..2) ของสัปดาห์นี้ หรือสัปดาห์ก่อน (prev)
    const w = cmd.prev ? s.realm.wkPrev : wkOf(s), t = Math.floor(Number(cmd.t)); if (!w || !(t >= 0 && t < 3)) return fail("ไม่มีรางวัลนี้");
    if (tierOf(w) <= t) return fail(`ยังไม่ถึงขั้น${TIER_NAME[t]}`);
    if ((w.got[nat.id] || 0) & (1 << t)) return fail("รับรางวัลขั้นนี้แล้ว");
    w.got[nat.id] = (w.got[nat.id] || 0) | (1 << t);
    return { ok: true, t, th: w.th, n: w.n, gold: REWARDS[t].gold };
  }
  return null;
}
