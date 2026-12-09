// ตลาดผู้เล่น: วางขายอุปกรณ์ให้ผู้เล่นคนอื่นซื้อด้วยทองส่วนตัว · หักค่าธรรมเนียม 5% · คนขายมารับเงินทีหลังได้
// ของที่วางขายเก็บใน s.realm.mk (เซิร์ฟเวอร์ตรวจค่าของชิ้นนั้นก่อนรับคำสั่ง) · ทองผู้ซื้อหัก/ผู้ขายรับผ่านบัญชีเครดิตของเซิร์ฟเวอร์
export const MK_FEE = 0.05, MK_MAX = 60, MK_PER = 8, MK_PRICE = 100000000;
export const mkOf = s => (s.realm ? s.realm.mk || (s.realm.mk = { next: 1, list: [], box: {} }) : null);
export const mkNet = price => price - Math.ceil(price * MK_FEE);
const SLOTS = { weapon: 1, helm: 1, armor: 1, gloves: 1, boots: 1, charm: 1 };

export function marketCommand(s, nat, cmd) {
  const t = cmd.type; if (t !== "mkSell" && t !== "mkBuy" && t !== "mkCancel" && t !== "mkTake") return null;
  const M = mkOf(s), fail = error => ({ ok: false, error }); if (!M) return fail("ยังไม่มีตลาด");
  if (t === "mkSell") {
    const it = cmd.it, price = Math.floor(Number(cmd.price) || 0);
    if (!it || typeof it !== "object" || !SLOTS[it.slot]) return fail("ของชิ้นนี้ขายไม่ได้");
    if (!(price >= 1 && price <= MK_PRICE)) return fail("ราคาไม่ถูกต้อง");
    if (M.list.filter(l => l.by === nat.id).length >= MK_PER) return fail(`วางขายได้คนละ ${MK_PER} ชิ้น`);
    if (M.list.length >= MK_MAX) return fail("ตลาดเต็ม");
    const l = { id: M.next++, by: nat.id, it, price, t: s.t }; M.list.push(l); return { ok: true, id: l.id };
  }
  if (t === "mkTake") {
    const b = M.box[nat.id]; if (!b || !(b.gold > 0)) return fail("ยังไม่มีเงินจากการขาย");
    const gold = b.gold; b.gold = 0; return { ok: true, gold };
  }
  const i = M.list.findIndex(l => l.id === Math.floor(Number(cmd.id))), l = M.list[i]; if (!l) return fail("ของชิ้นนี้ขายไปแล้วหรือถูกถอนออก");
  if (t === "mkCancel") { if (l.by !== nat.id) return fail("ไม่ใช่ของคุณ"); M.list.splice(i, 1); return { ok: true, it: l.it }; }
  if (l.by === nat.id) return fail("ซื้อของตัวเองไม่ได้");                  // mkBuy
  if (cmd.poor) return fail("ทองในกระเป๋าไม่พอ");                             // เซิร์ฟเวอร์ตรวจทองที่บันทึกล่าสุดแล้ว
  if (Math.floor(Number(cmd.price)) !== l.price) return fail("ราคาเปลี่ยนแล้ว ลองเปิดตลาดใหม่");
  M.list.splice(i, 1); const b = M.box[l.by] || (M.box[l.by] = { gold: 0, sold: 0 }); b.gold += mkNet(l.price); b.sold = (b.sold || 0) + 1;
  return { ok: true, it: l.it, price: l.price, by: l.by };
}
