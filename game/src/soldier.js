/* ทหารมีตัวตน: ทุกตัวมีชื่อ นิสัย ขวัญกำลังใจ ยอดสังหาร ตำแหน่ง และอาวุธของตัวเอง · ไฟล์นี้ไม่แตะ DOM
   ลูกน้องถาวร (a.army: เงา อันเดด โกเลม แมลงสาบ ทหารไฟ) เก็บตัวตนไว้ที่ u.so · เงาที่เป็นประชาชนเก็บใน bag.so.c[pid]
   ทหารที่รวมพลจากค่ายเก็บเป็นทำเนียบ bag.so.tr[ลำดับ] (คนเดิมออกรบทุกครั้ง ตายแล้วมีคนใหม่มาแทน) · อาวุธที่ติดให้เก็บใน bag.sw[id] */
export const TRAITS = {
  brave:  { name: "กล้าหาญ", dmg: 1.10, hp: 1, sp: 1, desc: "ตีแรง +10%", say: ["ตามข้ามา!", "ไม่มีถอย", "ข้าขอนำหน้า"] },
  calm:   { name: "สุขุม",   dmg: 1, hp: 1.12, sp: 1, desc: "พลังชีวิต +12%", say: ["ใจเย็นไว้", "รอจังหวะก่อน", "ข้าเฝ้าหลังให้"] },
  swift:  { name: "ว่องไว",  dmg: 1, hp: 1, sp: 1.12, desc: "เร็ว +12%", say: ["ช้าไปแล้ว!", "ข้าไปก่อนนะ", "ตามให้ทันล่ะ"] },
  fierce: { name: "ดุดัน",   dmg: 1.15, hp: 0.92, sp: 1, desc: "ตีแรง +15% พลังชีวิต −8%", say: ["บดมันให้แหลก!", "ยังไม่สะใจ", "ใครต่อไป"] },
  loyal:  { name: "ภักดี",   dmg: 1.05, hp: 1.05, sp: 1, desc: "ตีแรงและพลังชีวิต +5%", say: ["เพื่อจักรพรรดิ!", "ข้าอยู่ข้างท่านเสมอ", "ชีวิตนี้เป็นของท่าน"] },
  jolly:  { name: "ร่าเริง", dmg: 1, hp: 1, sp: 1.05, desc: "เร็ว +5% ขวัญขึ้นไวเป็นสองเท่า", say: ["วันนี้อากาศดีนะ", "กลับไปเลี้ยงฉลองกัน", "ฮ่า ๆ สนุกจริง"] },
};
export const TRAIT_IDS = Object.keys(TRAITS);
// ตำแหน่ง: cap = จำนวนสูงสุดทั้งกองทัพ · aura = ทหารทุกตัวตีแรงขึ้นขณะมีแม่ทัพ
export const RANKS = {
  none:    { name: "พลทหาร",      cap: Infinity, hp: 1, dmg: 1, desc: "ไม่มีโบนัส" },
  guard:   { name: "องครักษ์",     cap: 2, hp: 1.30, dmg: 1.05, desc: "พลังชีวิต +30% ตีแรง +5% (มีได้ 2)" },
  captain: { name: "หัวหน้าหน่วย", cap: 3, hp: 1.10, dmg: 1.15, desc: "ตีแรง +15% พลังชีวิต +10% (มีได้ 3)" },
  general: { name: "แม่ทัพ",       cap: 1, hp: 1.40, dmg: 1.30, aura: 1.05, desc: "พลังชีวิต +40% ตีแรง +30% · ทหารทุกตัวตีแรง +5% (มีได้ 1)" },
};
export const RANK_IDS = Object.keys(RANKS), WPN_K = 0.5, MO0 = 60, SW_MAX = 60;      // WPN_K = สัดส่วนพลังโจมตีของอาวุธที่ทหารได้
const A = ["กา", "เร", "โซ", "ธี", "วา", "มิ", "โล", "ฮา", "เค", "ยู", "ดา", "นี", "บรา", "ซิล", "ออร์", "เท"], B = ["รัน", "ลอส", "เวน", "ดริก", "มาร์", "เซีย", "โทร", "นัส", "ริน", "กอร์", "เลน", "ซาน", "วิก", "ดอน", "เรียล", "มุส"];
const hash = n => { let t = (n * 2654435761 + 0x6d2b79f5) | 0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return (t ^ (t >>> 14)) >>> 0; };
export const soBag = bag => { let s = bag.so; if (!s || typeof s !== "object" || !Array.isArray(s.tr)) s = bag.so = { n: 1, tr: [], c: {} }; if (!s.c || typeof s.c !== "object") s.c = {}; if (!bag.sw || typeof bag.sw !== "object") bag.sw = {}; return s; };
export function newSoul(bag, nation, nm) { const S = soBag(bag), id = S.n++, h = hash(id * 31 + (nation | 0) * 977); return { id, nm: nm || A[h % A.length] + B[(h >>> 8) % B.length], tr: TRAIT_IDS[(h >>> 16) % TRAIT_IDS.length], mo: MO0, k: 0, rk: "none" }; }
const okSoul = so => so && typeof so === "object" && so.id > 0 && TRAITS[so.tr] && RANKS[so.rk];
// ตัวตนของลูกน้องถาวร (สร้างให้ถ้ายังไม่มี) · เงาที่เป็นประชาชนใช้ชื่อจริงของคนนั้น
export function soulOf(bag, u, nation) {
  const S = soBag(bag);
  if (u.pid !== undefined) { if (!okSoul(S.c[u.pid])) S.c[u.pid] = newSoul(bag, nation, u.name); return (u.so = S.c[u.pid]); }
  if (!okSoul(u.so)) u.so = newSoul(bag, nation, /^ทหารชั้นยอด/.test(u.name || "") ? u.name : undefined); return u.so;   // ทหารชั้นยอดจากท่าทวงหนี้ใช้ชื่อเดิม
}
export function rosterAt(bag, i, nation) { const S = soBag(bag); while (S.tr.length <= i) S.tr.push(null); if (!okSoul(S.tr[i])) S.tr[i] = newSoul(bag, nation); return S.tr[i]; }
export const wpnOf = (bag, so) => { soBag(bag); return (so && bag.sw[so.id]) || null; };
export const title = so => (so.rk !== "none" ? RANKS[so.rk].name + " " : "") + so.nm;
export const moK = so => 0.9 + 0.2 * Math.max(0, Math.min(100, so.mo)) / 100;                // ขวัญ 0..100 = ตีแรง ×0.9..×1.1
export const mood = so => (so.mo >= 85 ? "ฮึกเหิม" : so.mo >= 60 ? "ปกติ" : so.mo >= 35 ? "หวั่นใจ" : "ขวัญเสีย");
// ทุกตัวตนที่มีอยู่ (ไว้เช็กจำนวนตำแหน่งและมีแม่ทัพไหม)
export function allSouls(bag, army) { const S = soBag(bag), out = []; for (const u of army || []) if (okSoul(u.so) && !out.includes(u.so)) out.push(u.so); for (const so of S.tr) if (okSoul(so)) out.push(so); return out; }
export const hasGeneral = (bag, army) => allSouls(bag, army).some(so => so.rk === "general");
export function mult(bag, so, aura) { const T = TRAITS[so.tr], R = RANKS[so.rk], w = wpnOf(bag, so); return { hp: T.hp * R.hp, dmg: T.dmg * R.dmg * moK(so) * (aura ? RANKS.general.aura : 1), sp: T.sp, add: w ? Math.max(0, w.atk || 0) * WPN_K : 0 }; }
export function appoint(bag, army, so, rk) { if (!RANKS[rk]) return "ไม่มีตำแหน่งนี้"; if (so.rk === rk) return ""; const n = allSouls(bag, army).filter(q => q !== so && q.rk === rk).length; if (n >= RANKS[rk].cap) return `ตำแหน่ง${RANKS[rk].name}เต็มแล้ว (${RANKS[rk].cap}) ปลดคนเดิมก่อน`; so.rk = rk; so.mo = Math.min(100, so.mo + (rk === "none" ? -10 : 15)); return ""; }
// ติดอาวุธจากกระเป๋า (ชิ้นที่ index i ต้องเป็นอาวุธ) · อาวุธเดิมของทหารกลับเข้ากระเป๋า
export function arm(bag, so, i) { soBag(bag); const it = bag.items && bag.items[i]; if (!it || it.slot !== "weapon") return "ชิ้นนี้ไม่ใช่อาวุธ"; if (!bag.sw[so.id] && Object.keys(bag.sw).length >= SW_MAX) return `ติดอาวุธให้ทหารได้สูงสุด ${SW_MAX} ตัว`; const old = bag.sw[so.id]; bag.items.splice(i, 1); if (old) bag.items.push(old); bag.sw[so.id] = it; so.mo = Math.min(100, so.mo + 5); return ""; }
export function disarm(bag, so, max = 30) { soBag(bag); const it = bag.sw[so.id]; if (!it) return "ทหารคนนี้ไม่มีอาวุธ"; if ((bag.items || []).length >= max) return "กระเป๋าเต็ม"; (bag.items || (bag.items = [])).push(it); delete bag.sw[so.id]; return ""; }
export function rename(so, nm) { nm = String(nm || "").trim().slice(0, 18); if (nm.length < 2) return "ชื่อต้องยาว 2 ถึง 18 ตัวอักษร"; so.nm = nm; return ""; }
export function onKill(so) { so.k = (so.k | 0) + 1; so.mo = Math.min(100, so.mo + (so.tr === "jolly" ? 4 : 2)); return so.k === 10 || so.k === 50 || so.k === 100 || so.k === 500; }      // true = ถึงหลักยอดสังหาร
// ทหารล้ม: เพื่อนร่วมรบขวัญตก (แม่ทัพล้มตกหนัก) · ทหารค่ายที่ตายจริงออกจากทำเนียบ อาวุธหายไปกับตัว
export function onFall(bag, army, so, gone) { const big = so.rk === "general"; for (const q of allSouls(bag, army)) if (q !== so) q.mo = Math.max(0, q.mo - (big ? 20 : q.tr === "loyal" ? 2 : 5)); if (gone) { const S = soBag(bag), i = S.tr.indexOf(so); if (i >= 0) S.tr[i] = null; delete bag.sw[so.id]; } }
export const quip = (so, r) => { const L = TRAITS[so.tr].say; return so.mo < 35 ? "ข้า...ยังไหวอยู่" : L[Math.floor(r * L.length) % L.length]; };
// ตัดตัวตนที่ไม่มีเจ้าของแล้วออก (เงาประชาชนที่ตายไป อาวุธของทหารที่หายไป)
export function prune(bag, army, pids) { const S = soBag(bag); for (const k of Object.keys(S.c)) if (!pids.has(+k)) delete S.c[k]; const ids = new Set(allSouls(bag, army).map(q => q.id)); for (const q of Object.values(S.c)) ids.add(q.id); for (const k of Object.keys(bag.sw)) if (!ids.has(+k)) { if ((bag.items || []).length < 30) bag.items.push(bag.sw[k]); delete bag.sw[k]; } }
