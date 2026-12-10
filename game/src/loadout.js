/* ชุดปุ่มสกิล: 2 ชุด ชุดละ 4 ช่อง + ปุ่มอัลติ 1 ปุ่ม · เก็บใน bag.h.ld จึงตามผู้เล่นไปทุกเครื่อง
   ref ที่ใส่ในช่องได้: "p0".."p3" สกิลสาย (ตอนแปลงร่างเป็นท่าของร่างนั้น) · "c" สกิลอาชีพ · "w1".."w4" ท่าอาวุธที่ถืออยู่ · null = ช่องว่าง
   "t0".."t2" ทักษะฝึกฝนแบบกดใช้ (ล่องหน หัตถ์บัญชา สมาธิ ดู train.js TR_ACT)
   ตำราเผ่า (รอบ 3): "p4".."p7" ท่าที่ 5-8 · "u" อัลติที่เลือกไว้ */
export const REFS = ["p0", "p1", "p2", "p3", "c", "w1", "w2", "w3", "w4", "t0", "t1", "t2", "p4", "p5", "p6", "p7", "u", "r"];
export const defLd = () => ({ s: [["p0", "p1", "p2", "p3"], ["c", "w1", "w2", "w3"]], u: "w4" });
const okRef = r => r === null || REFS.includes(r);
const okSet = s => Array.isArray(s) && s.length === 4 && s.every(okRef);

export function ldOf(h) {
  const L = h.ld;
  if (!L || typeof L !== "object" || !Array.isArray(L.s) || L.s.length !== 2 || !L.s.every(okSet) || !okRef(L.u)) h.ld = defLd();
  return h.ld;
}
// ใส่ ref ลงช่อง i (0..3) ของชุด set · ถ้าสกิลนั้นอยู่ช่องอื่นในชุดเดียวกันอยู่แล้ว ให้สลับที่กัน
export function setSlot(h, set, i, r) {
  const L = ldOf(h); if (!okRef(r) || (set !== 0 && set !== 1) || !Number.isInteger(i) || i < 0 || i > 3) return false;
  const s = L.s[set], j = r === null ? -1 : s.indexOf(r);
  if (j >= 0 && j !== i) s[j] = s[i];
  s[i] = r; return true;
}
export function setUlt(h, r) { const L = ldOf(h); if (!okRef(r)) return false; L.u = r; return true; }
export const resetLd = h => { h.ld = defLd(); return h.ld; };

// แปลง ref เป็นสิ่งที่เกมใช้: { kind: "path" | "cls" | "w" | "t", i } · null = ช่องว่าง
// i ของสกิลสาย = ช่องใน h.sl: ท่า 0..3 = 0..3 · ท่า 4..7 = 5..8 (ข้ามช่องสกิลอาชีพ CLS) · อัลติ "u" = CLS + 5
export function refOf(r, CLS) {
  if (!r) return null;
  if (r === "c") return { kind: "cls", i: CLS };
  if (r === "u") return { kind: "path", i: CLS + 5, ult: 1 };
  if (r[0] === "p") { const n = +r[1]; return { kind: "path", i: n < CLS ? n : n + 1 }; }
  if (r[0] === "w") return { kind: "w", i: +r[1] };
  if (r === "r") return { kind: "r", i: 0 };                 // หินรูนบอสที่ใส่อยู่ (bossrune.js)
  if (r[0] === "t") return { kind: "t", i: +r[1] };
  return null;
}
