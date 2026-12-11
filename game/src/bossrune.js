/* หินรูนบอส: สกิลพิเศษจากการฆ่าบอส บอสละ 1 ก้อน ไม่ซ้ำกัน · ใส่ได้ทีละ 1 ก้อน (ปุ่ม "r" ในชุดปุ่มสกิล)
   ฆ่าบอสชนิดนั้นครั้งแรกได้แน่นอน ครั้งต่อไปโอกาส BR_DROP ได้ก้อนซ้ำ · ก้อนซ้ำใช้อัประดับ (สูงสุด BR_MAX) หรือส่งให้เพื่อน
   เก็บใน bag.br = { own: { id: { l: ระดับ, n: ก้อนซ้ำ } }, eq: id ที่ใส่อยู่ } · ไฟล์นี้ไม่แตะ DOM (เซิร์ฟเวอร์ใช้ด้วย) */
export const BR_MAX = 5, BR_DROP = 0.10, BR_POW = 0.15, BR_CDK = 0.04, BR_MAIL = 30;
// icon = ชนิดไอคอนสกิลที่มีอยู่ · col = สีแสงของหิน · sig = ลายสลัก (เลขลายในเอฟเฟกต์ pixelfx rune-stone) · cd วินาที · mp = สัดส่วนของมานาสูงสุด
export const BRUNES = {
  boss:        { from: "จอมอสูรน้ำแข็ง",        name: "ลมหายใจเหมันต์", btn: "เหมันต์",   icon: "blizzard", col: "#7fd0ff", cd: 14, mp: 0.12, desc: "พ่นไอเย็นเป็นกรวยไปข้างหน้า แรง 250% แช่แข็งศัตรู 2 วิ" },
  dgboss:      { from: "ผู้เฝ้าดันเจี้ยน",       name: "ประตูผนึก",       btn: "ผนึก",      icon: "knight",   col: "#c9b88a", cd: 22, mp: 0.14, desc: "เสาหินผนึกศัตรูรอบตัวให้ขยับไม่ได้ 4 วิ ระหว่างนั้นเรารับดาเมจ −30%" },
  wboss:       { from: "อสูรบรรพกาล",           name: "คำรามบรรพกาล",    btn: "คำราม",     icon: "roar",     col: "#e8a04a", cd: 24, mp: 0.14, desc: "มอนรอบตัวหวาดกลัววิ่งหนี 3 วิ (บอสไม่กลัว) พวกพ้องตีแรง +20% นาน 8 วิ" },
  orcmage:     { from: "ออร์กยักษ์จอมเวท",       name: "ลูกแก้วมนตร์",     btn: "ลูกแก้ว",   icon: "fireball", col: "#9be04a", cd: 18, mp: 0.16, desc: "ลูกแก้วเวท 3 ลูกวนรอบตัว 8 วิ ยิงศัตรูที่เข้าใกล้เองลูกละ 90%" },
  iceemp:      { from: "เอลฟ์จักรพรรดิน้ำแข็ง", name: "ลานจักรพรรดิ",     btn: "ลานน้ำแข็ง", icon: "bridge",   col: "#bfe8ff", cd: 26, mp: 0.18, desc: "ลานน้ำแข็งวงกว้าง 8 วิ ศัตรูในลานช้าลงและมีโอกาสถูกแช่แข็ง เราวิ่งเร็ว +30%" },
  bloodknight: { from: "อัศวินสีเลือด",          name: "สัตย์โลหิต",       btn: "สัตย์เลือด", icon: "drain",    col: "#e0304a", cd: 30, mp: 0.10, desc: "จ่ายเลือดตัวเอง 20% แลกตีแรง +60% และดูดเลือดจากดาเมจที่ทำ นาน 10 วิ" },
  archmage:    { from: "มหาจอมเวทอเวจี",        name: "ประตูมิติ",        btn: "มิติ",      icon: "swap",     col: "#b07aff", cd: 12, mp: 0.12, desc: "วาร์ปไปข้างหน้า 6 ช่อง ทิ้งระเบิดเวทไว้ที่จุดเดิม ระเบิดแรง 400%" },
  stormknight: { from: "อัศวินทมิฬอสนี",         name: "พุ่งอสนี",         btn: "อสนี",      icon: "dart",     col: "#ffe45a", cd: 16, mp: 0.15, desc: "พุ่งทะลุศัตรู 3 ครั้งติด ครั้งละ 200% ฟ้าผ่าตามรอยที่พุ่งผ่าน" },
  spiderq:     { from: "ราชินีแมงมุมพิษ",        name: "ใยราชินี",         btn: "ใย",        icon: "trap",     col: "#c8e070", cd: 22, mp: 0.15, desc: "ใยตรึงศัตรูรอบตัว 3 วิ แล้วลูกแมงมุม 4 ตัวออกมารุม 12 วิ" },
  magmatitan:  { from: "ยักษ์ลาวาโบราณ",         name: "กำปั้นลาวา",       btn: "ลาวา",      icon: "meteor",   col: "#ff7a2a", cd: 18, mp: 0.16, desc: "ทุบพื้นข้างหน้าแรง 300% แตกเป็นบ่อลาวาเผาต่ออีก 6 วิ" },
  nagaking:    { from: "ราชานาคาเกล็ดดำ",        name: "คลื่นนาคา",        btn: "คลื่น",     icon: "tail",     col: "#3ad0b0", cd: 16, mp: 0.14, desc: "คลื่นน้ำซัดศัตรูข้างหน้าแรง 200% ดันถอยไกลและติดพิษ 5 วิ" },
  redwyrm:     { from: "พญามังกรเกล็ดชาด",       name: "เปลวชาด",          btn: "เปลวชาด",   icon: "dfire",    col: "#ff4a3a", cd: 24, mp: 0.18, desc: "ลอยขึ้นพ้นการโจมตี แล้วพ่นไฟเป็นแนวยาว 10 ช่อง ทิ้งทะเลเพลิงไว้ตามทาง" },
  rockbear:    { from: "พญาหมีหินผา",            name: "ผิวหินผา",         btn: "หินผา",     icon: "scales",   col: "#a89880", cd: 28, mp: 0.14, desc: "เกราะหิน 6 วิ รับดาเมจ −50% หมดเวลาแล้วเกราะแตกระเบิดรอบตัว 350%" },
  lichking:    { from: "ราชันลิช",               name: "โองการลิช",        btn: "โองการ",    icon: "raise",    col: "#8ae0c0", cd: 30, mp: 0.18, desc: "8 วิ ศัตรูที่ตายใกล้เราลุกเป็นโครงกระดูกสู้ให้เรา 15 วิ (สูงสุด 8 ตัว)" },
  minotaur:    { from: "มิโนทอร์จอมขวาน",        name: "ขวิดเขาวงกต",      btn: "ขวิด",      icon: "pounce",   col: "#d08a5a", cd: 14, mp: 0.12, desc: "วิ่งขวิดเป็นเส้นตรง 7 ช่อง แรง 250% ถ้าชนผนัง ศัตรูที่โดนสตัน 3 วิ" },
  hydra:       { from: "ไฮดราสามหัว",            name: "สามเศียร",         btn: "สามเศียร",  icon: "pandemic", col: "#5ac86a", cd: 22, mp: 0.17, desc: "หัวไฮดรา 3 หัวโผล่จากพื้น ยิงพิษ ไฟ น้ำแข็ง สลับกัน 9 นัด นัดละ 110%" },
  abyssknight: { from: "อัศวินเหวลึก",           name: "ดาบเหวลึก",        btn: "เหวลึก",    icon: "domain",   col: "#6a5ad8", cd: 20, mp: 0.16, desc: "ฟันเปิดหลุมดำ ดูดศัตรูมากองรวมกันแรง 200% แล้วระเบิดซ้ำ 250%" },
  eldertreant: { from: "พฤกษาโบราณ",            name: "รากพฤกษา",         btn: "ราก",       icon: "miasma",   col: "#7ac84a", cd: 26, mp: 0.15, desc: "รากรัดศัตรูรอบตัว 2.5 วิ ฟื้นเลือดเราและพวกพ้อง 5% + 3% ต่อศัตรูที่รัดได้" },
  demonemp:    { from: "จักรพรรดิอสูรโลหิต",     name: "บัลลังก์โลหิต",    btn: "บัลลังก์",   icon: "frenzy",   col: "#ff2a5a", cd: 45, mp: 0.25, desc: "ร่างอสูรโลหิต 12 วิ ตีแรง +25% และทุกการตีระเบิดเลือดเป็นวง 50% ของดาเมจ" },
  antemp:      { from: "จักรพรรดิมด",            name: "ก้าวสังหาร",       btn: "ก้าวสังหาร", icon: "dart",     col: "#58dcff", cd: 16, mp: 0.14, desc: "วาร์ปไปข้างหลังศัตรูที่ใกล้สุดในระยะ 9 ช่อง แทงจุดตายแรง 450% ศัตรูที่ไม่ใช่บอสชะงัก 1.5 วิ" },
  // หินจากมอนล่องหน: ไม่ได้มาจากบอส ต้องฆ่าให้ครบ need ตัว · กดเปิด/ปิด กินมานา drain หน่วยต่อวินาที ไม่จำกัดเวลา
  stalker:     { from: "นักล่าพรางเงา",         name: "ม่านพรางเงา",      btn: "พรางเงา",   icon: "domain",     col: "#8ff0ff", cd: 10, mp: 0, need: 40, drain: 20, desc: "ล่องหนไม่จำกัดเวลาจนกว่ามานาจะหมด กินมานา 20 หน่วยต่อวินาที กดซ้ำเพื่อคลายม่าน ลงมือตีแล้วม่านคลาย · คูลดาวน์ 10 วิหลังม่านคลาย" },
};
export const BR_IDS = Object.keys(BRUNES);
export const brDrain = L => BRUNES.stalker.drain * (1 - 0.05 * (Math.max(1, L) - 1));      // ระดับหินสูงขึ้น กินมานาน้อยลง 5% ต่อระดับ
export const brKills = (bag, id) => { const b = brOf(bag); return (b.k && b.k[id]) | 0; };
export const brOf = bag => { let b = bag.br; if (!b || typeof b !== "object" || !b.own || typeof b.own !== "object") b = bag.br = { own: {}, eq: null }; if (b.eq && !b.own[b.eq]) b.eq = null; return b; };
export const brLv = (bag, id) => { const o = brOf(bag).own[id]; return o ? Math.max(1, Math.min(BR_MAX, o.l | 0)) : 0; };
export const brSpare = (bag, id) => { const o = brOf(bag).own[id]; return o ? Math.max(0, o.n | 0) : 0; };
export const brK = L => 1 + BR_POW * (Math.max(1, L) - 1);                 // ตัวคูณแรงตามระดับหิน
export const brCd = (id, L) => BRUNES[id].cd * (1 - BR_CDK * (Math.max(1, L) - 1));
// ฆ่าบอส: 1 = ได้ก้อนแรก (ใส่ให้เลยถ้ายังไม่ได้ใส่ก้อนไหน) · 2 = ได้ก้อนซ้ำ · 0 = ไม่ได้
export function brDrop(bag, id, rand) {
  if (!BRUNES[id]) return 0; const b = brOf(bag), o = b.own[id];
  if (BRUNES[id].need) { const k = b.k || (b.k = {}); k[id] = (k[id] | 0) + 1; if (k[id] % BRUNES[id].need) return 0; if (!o) { b.own[id] = { l: 1, n: 0 }; if (!b.eq) b.eq = id; return 1; } o.n = (o.n | 0) + 1; return 2; }      // หินสะสมยอดฆ่า: ครบทุก need ตัวได้ 1 ก้อน
  if (!o) { b.own[id] = { l: 1, n: 0 }; if (!b.eq) b.eq = id; return 1; }
  if (rand() < BR_DROP) { o.n = (o.n | 0) + 1; return 2; }
  return 0;
}
export function brEquip(bag, id) { const b = brOf(bag); if (id !== null && !b.own[id]) return false; b.eq = id; return true; }
export function brUp(bag, id) { const o = brOf(bag).own[id]; if (!o || (o.n | 0) < 1 || (o.l | 0) >= BR_MAX) return false; o.n--; o.l = (o.l | 0) + 1; return true; }
export function brGive(bag, id) { const o = brOf(bag).own[id]; if (!o || (o.n | 0) < 1) return false; o.n--; return true; }      // ส่งได้เฉพาะก้อนซ้ำ
export function brRecv(bag, id) { if (!BRUNES[id]) return false; const b = brOf(bag), o = b.own[id]; if (!o) { b.own[id] = { l: 1, n: 0 }; if (!b.eq) b.eq = id; } else o.n = (o.n | 0) + 1; return true; }
// คำสั่งโลก: runeGift ฝากหินไว้ที่ตู้ของชาติปลายทาง · runeTake เจ้าของชาติรับทั้งตู้เข้ากระเป๋า
export function runeCommand(s, nat, cmd) {
  const fail = error => ({ ok: false, error });
  if (cmd.type === "runeGift") {
    const t = s.nations[cmd.target]; if (!BRUNES[cmd.id]) return fail("ไม่มีหินรูนนี้"); if (!t || t.id === nat.id || t.dead) return fail("ส่งให้ชาตินี้ไม่ได้");
    const box = t.rmail || (t.rmail = []); if (box.length >= BR_MAIL) return fail("ตู้หินรูนของปลายทางเต็ม"); box.push(cmd.id); return { ok: true, id: cmd.id, to: t.id };
  }
  if (cmd.type === "runeTake") { const ids = (nat.rmail || []).filter(id => BRUNES[id]); if (!ids.length) return fail("ไม่มีหินรูนรอรับ"); nat.rmail = []; return { ok: true, ids }; }
  return null;
}
// ไล่สี 8 ขั้น มืดไปสว่าง จากสีแสงของหิน (ใช้กับเอฟเฟกต์ pixelfx: ตัวหิน rune-stone และวงเวทตอนใช้สกิล)
export const brRamp = col => { const v = [1, 3, 5].map(i => parseInt(col.slice(i, i + 2), 16)), h = (k, w) => "#" + v.map(c => Math.round(Math.min(255, c * k) * (1 - w) + 255 * w).toString(16).padStart(2, "0")).join(""); return [h(0.14, 0), h(0.28, 0), h(0.46, 0), h(0.68, 0), h(0.9, 0), h(1, 0.3), h(1, 0.7), "#ffffff"]; };
