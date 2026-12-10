// ราคาทองฝั่งผู้กล้า: คูณตามแรงค์ของของ (E..S) · ค่าบริการราคาคงที่คูณตามช่วงเลเวลผู้กล้า (ช่วงเดียวกับเลเวลมอนของเกต)
// แก้ตัวเลขที่นี่ที่เดียว
export const PRICE_K = [1, 20, 60, 120, 200, 300];      // E D C B A S
export const lvRank = lvl => (lvl < 15 ? 0 : lvl < 30 ? 1 : lvl < 50 ? 2 : lvl < 80 ? 3 : lvl < 110 ? 4 : 5);
export const rankK = q => PRICE_K[Math.max(0, Math.min(5, q | 0))];
export const heroLv = bag => ((bag && bag.h && bag.h.lvls) || 0) + 1;      // เลเวลผู้กล้าโดยประมาณจากจำนวนครั้งที่เลเวลอัป
export const feeK = bag => PRICE_K[lvRank(heroLv(bag))];
