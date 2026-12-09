// สกิลอาวุธ: อาวุธ (อาชีพ) ละ 5 ท่า · ท่าที่ 1 คือสกิลอาชีพเดิม ท่า 2-5 อยู่ที่นี่
// ปลดตามเลเวลจักรพรรดิ แรงขึ้นตามระดับสกิลอาชีพ · ใช้ร่วมกันทั้งตัวต่อสู้ (action.js) และหน้าจอ ไม่แตะ DOM
//
// kind = รูปแบบท่า (action.js เป็นคนตีความ)
//   arc    ฟันหน้าเป็นมุม n ครั้ง ห่างกัน gap วินาที (step = ก้าวตามต่อครั้ง · lock = ยืนนิ่งหันหาเป้า · fin = ปิดท้ายระเบิดหน้า)
//   circle ฟันรอบตัว n ครั้ง        leap  กระโดดลงใส่เป้าในระยะ r แรงกระแทกรัศมี ar
//   dash   พุ่งไปข้างหน้า r ช่อง     hop   กระโดดถอยหลัง r ช่องแล้วออกท่า then
//   chain  วาร์ปฟันศัตรูทีละตัว n ตัว  shot  ยิง n ลูก กระจาย spread (pierce ทะลุ · boom ระเบิดตอนโดน)
//   wave   คลื่นทะลุแนว n ระลอก    rain  ตกใส่จุดเป้า n ครั้ง
//   pull   ดูดศัตรูรอบตัวเข้ามาแล้วระเบิด   guard ตั้งรับ t วินาที (reflect สะท้อน · taunt ดึงศัตรู)
//   heal   ฟื้นเลือด (n ครั้งต่อเนื่อง)     stealth หายตัว t วินาที ตีครั้งต่อไปแรงพิเศษ
// st/cc = ใส่สถานะให้ศัตรู (ใช้เปิดคอมโบ) · exec = แรงคูณกับตัวที่เลือดต่ำกว่า 30% · crit = ติดคริแน่นอน · kb = ผลักออก
// icon = รูปไอคอน (skillicons.js)

export const WS_REQ = [1, 2, 4, 7, 11];             // เลเวลจักรพรรดิที่ปลดท่า 1..5
export const SWAP_CD = 4;                            // สลับอาวุธได้ทุก 4 วินาที

export const WSK = {
  sword: [
    { name: "ฟันสามจังหวะ", kind: "arc", n: 3, gap: 0.14, r: 2.1, arc: 1.0, pw: 0.8, step: 0.45, cd: 5, mp: 10, icon: "sword", desc: "ฟันไปข้างหน้า 3 ครั้ง ก้าวตามทุกครั้ง" },
    { name: "ฟันรัวพันดาบ", kind: "arc", n: 7, gap: 0.08, r: 2.2, arc: 0.9, pw: 0.45, lock: 1, cd: 9, mp: 18, icon: "swoosh", desc: "ยืนฟันรัว 7 ครั้งใส่ตัวตรงหน้า เหมาะกับศัตรูที่ถูกแช่แข็งหรือตรึงไว้" },
    { name: "ดาบทะยาน", kind: "leap", r: 6, ar: 2.3, pw: 2.0, cd: 10, mp: 20, icon: "dive", desc: "กระโดดฟาดลงใส่ศัตรูไกลถึง 6 ช่อง แรงกระแทกรอบจุดลง" },
    { name: "คลื่นดาบสวรรค์", kind: "wave", n: 3, gap: 0.22, pw: 1.6, r: 10, cd: 24, mp: 40, icon: "waves", ult: 1, desc: "ปล่อยคลื่นดาบทะลุแนว 3 ระลอก" },
  ],
  saber: [
    { name: "แทงรัวสายฟ้า", kind: "arc", n: 5, gap: 0.07, r: 2.5, arc: 0.35, pw: 0.45, cd: 4, mp: 8, icon: "dart", desc: "แทงตรงหน้าเร็ว 5 ครั้ง" },
    { name: "ก้าวถอยตวัด", kind: "hop", r: 2.5, then: "arc", tr: 3.6, tarc: 1.0, pw: 1.4, cd: 6, mp: 10, icon: "dash", desc: "กระโดดถอยหลังแล้วตวัดกระบี่ยาวสวนกลับไปข้างหน้า" },
    { name: "วงกระบี่ร่ายรำ", kind: "circle", n: 4, gap: 0.15, r: 2.3, pw: 0.6, cd: 9, mp: 16, icon: "swoosh", desc: "หมุนตัวฟันรอบทิศ 4 รอบ" },
    { name: "พันแทงเงาวาบ", kind: "chain", n: 6, gap: 0.12, r: 6, pw: 1.3, cd: 22, mp: 40, icon: "cross", ult: 1, desc: "วาร์ปแทงศัตรูรอบตัวทีละตัว สูงสุด 6 ตัว" },
  ],
  great: [
    { name: "หวดกวาด", kind: "arc", n: 1, r: 3.2, arc: 1.6, pw: 1.7, kb: 1, cd: 6, mp: 12, icon: "swoosh", desc: "หวดดาบยักษ์เป็นวงกว้างข้างหน้า ผลักศัตรูกระเด็น" },
    { name: "ทุบแผ่นดินไหว", kind: "circle", n: 1, r: 2.8, pw: 1.5, st: "stun", cc: 1.2, cd: 9, mp: 18, icon: "mountain", desc: "ทุบพื้นรอบตัว ศัตรูมึนงง 1.2 วินาที" },
    { name: "พายุเหล็ก", kind: "circle", n: 6, gap: 0.22, r: 2.6, pw: 0.55, cd: 12, mp: 22, icon: "spikes", desc: "หมุนดาบยักษ์รอบตัว 6 รอบ เดินไปด้วยได้" },
    { name: "ประหารฟ้าผ่า", kind: "leap", r: 7, ar: 3.2, pw: 3.6, exec: 2, cd: 26, mp: 45, icon: "meteor", ult: 1, desc: "กระโดดผ่าลงจากฟ้า ตัวที่เลือดต่ำกว่า 30% โดนแรงสองเท่า" },
  ],
  shield: [
    { name: "กระแทกโล่", kind: "arc", n: 1, r: 1.9, arc: 1.1, pw: 1.1, st: "stun", cc: 1.0, cd: 5, mp: 10, icon: "shield", desc: "กระแทกโล่ใส่ตัวตรงหน้า มึนงง 1 วินาที" },
    { name: "พุ่งชนโล่", kind: "dash", r: 4, pw: 1.2, st: "stun", cc: 0.6, kb: 1, cd: 8, mp: 14, icon: "dash", desc: "พุ่งชนไปข้างหน้า 4 ช่อง ผลักและทำให้มึนงง" },
    { name: "โล่สะท้อน", kind: "guard", t: 3, reflect: 1, pw: 0.2, cd: 12, mp: 18, icon: "spikes", desc: "ตั้งโล่ 3 วินาที รับความเสียหายน้อยลงและสะท้อนกลับใส่ผู้โจมตี" },
    { name: "ป้อมปราการ", kind: "guard", t: 4, taunt: 5, pw: 1.8, cd: 24, mp: 40, icon: "gate", ult: 1, desc: "ดึงศัตรูรอบตัว 5 ช่องเข้ามา กระแทกรอบตัว แล้วตั้งรับ 4 วินาที" },
  ],
  fighter: [
    { name: "หมัดรัว", kind: "arc", n: 6, gap: 0.06, r: 1.6, arc: 0.9, pw: 0.32, cd: 4, mp: 8, icon: "fist", desc: "ต่อยรัว 6 หมัด" },
    { name: "อัปเปอร์คัต", kind: "arc", n: 1, r: 1.7, arc: 1.0, pw: 1.3, st: "air", cc: 1.0, cd: 6, mp: 12, icon: "fist", desc: "ต่อยเสยส่งศัตรูลอยกลางอากาศ 1 วินาที" },
    { name: "เตะกวาด", kind: "circle", n: 1, r: 2.1, pw: 1.0, st: "down", cc: 1.0, cd: 8, mp: 14, icon: "swoosh", desc: "เตะกวาดรอบตัว ศัตรูล้มลง 1 วินาที" },
    { name: "พันหมัดพิโรธ", kind: "arc", n: 12, gap: 0.05, r: 1.8, arc: 1.0, pw: 0.28, lock: 1, fin: 2, cd: 22, mp: 40, icon: "burst", ult: 1, desc: "ต่อยรัว 12 หมัดแล้วปิดท้ายด้วยหมัดระเบิด" },
  ],
  bow: [
    { name: "ลูกศรทะลวง", kind: "shot", n: 1, pw: 1.9, pierce: 1, speed: 22, cd: 5, mp: 10, icon: "dart", desc: "ยิงศรแรงทะลุทุกตัวในแนว" },
    { name: "กระโดดถอยยิง", kind: "hop", r: 3, then: "shot", tn: 2, pw: 0.9, cd: 7, mp: 12, icon: "wing", desc: "กระโดดถอยหลัง 3 ช่องแล้วยิงสวน 2 ดอก" },
    { name: "ฝนธนู", kind: "rain", n: 6, gap: 0.25, r: 2.4, pw: 0.45, cd: 10, mp: 20, icon: "spikes", desc: "ยิงศรขึ้นฟ้าให้ตกใส่จุดเป้า 6 ระลอก" },
    { name: "ศรดาวตก", kind: "shot", n: 1, pw: 3.5, pierce: 1, boom: 2.6, speed: 18, cd: 22, mp: 40, icon: "meteor", ult: 1, desc: "ศรใหญ่ทะลุแนว ระเบิดทุกตัวที่โดน" },
  ],
  mage: [
    { name: "ลูกเวทสามสาย", kind: "shot", n: 3, spread: 0.2, pw: 0.8, cd: 4, mp: 10, icon: "fireball", desc: "ยิงลูกเวท 3 ลูกเป็นพัด" },
    { name: "กับดักเวท", kind: "rain", n: 4, gap: 0.5, r: 2.2, pw: 0.45, st: "root", cc: 0.8, cd: 8, mp: 16, icon: "eye", desc: "วงเวทที่จุดเป้า ตรึงศัตรูและทำดาเมจ 4 ครั้ง" },
    { name: "ห้วงดึงดูด", kind: "pull", r: 6, ar: 2.4, pw: 1.5, cd: 10, mp: 20, icon: "waves", desc: "ดูดศัตรูรอบตัว 6 ช่องเข้ามากองแล้วระเบิด" },
    { name: "ดาวตกห้วงจักรวาล", kind: "rain", n: 5, gap: 0.3, r: 3, pw: 1.2, cd: 24, mp: 45, icon: "meteor", ult: 1, desc: "เรียกดาวตก 5 ลูกลงที่จุดเป้า" },
  ],
  healer: [
    { name: "ลูกแสงศักดิ์สิทธิ์", kind: "shot", n: 1, pw: 1.1, pierce: 1, heal: 0.03, cd: 4, mp: 10, icon: "flake", desc: "ยิงแสงทะลุแนว ฟื้นเลือดตัวเอง 3%" },
    { name: "วงพร", kind: "heal", n: 8, gap: 0.5, heal: 0.04, cd: 10, mp: 18, icon: "heart", desc: "4 วินาที ฟื้นเลือดตัวเองและพวกครั้งละ 4%" },
    { name: "แสงพิพากษา", kind: "rain", n: 1, r: 2.2, pw: 1.7, st: "stun", cc: 0.8, cd: 9, mp: 18, icon: "burst", desc: "แสงฟาดลงที่เป้า ศัตรูมึนงง" },
    { name: "อรุณรุ่งฟื้นคืน", kind: "heal", n: 1, heal: 0.4, all: 1, r: 3, pw: 1.4, cd: 30, mp: 50, icon: "heart", ult: 1, desc: "ฟื้นเลือด 40% พวกเลือดเต็ม และแสงระเบิดรอบตัว" },
  ],
  assassin: [
    { name: "แทงซ้ำ", kind: "arc", n: 2, gap: 0.1, r: 1.5, arc: 0.8, pw: 1.0, crit: 1, cd: 4, mp: 8, icon: "fang", desc: "แทง 2 ครั้ง ติดคริแน่นอน" },
    { name: "ปามีดพิษ", kind: "shot", n: 3, spread: 0.18, pw: 0.55, st: "poison", cd: 6, mp: 10, icon: "dart", desc: "ปามีด 3 เล่ม ศัตรูติดพิษ" },
    { name: "หายตัว", kind: "stealth", t: 3, cd: 12, mp: 16, icon: "eye", desc: "หายตัว 3 วินาที ศัตรูตีไม่โดน ตีครั้งแรกหลังหายตัวแรง 2.5 เท่า" },
    { name: "ระบำเงาสังหาร", kind: "chain", n: 5, gap: 0.15, r: 6, pw: 1.8, crit: 1, cd: 22, mp: 40, icon: "cross", ult: 1, desc: "วาร์ปฟันศัตรูรอบตัว 5 ตัว ติดคริทุกครั้ง" },
  ],
  dual: [
    { name: "กรรไกรเงา", kind: "arc", n: 4, gap: 0.07, r: 2.0, arc: 1.2, pw: 0.5, step: 0.25, cd: 4, mp: 8, icon: "cross", desc: "ฟันไขว้สองมือ 4 ครั้งติดกัน ก้าวตามเป้า" },
    { name: "เขี้ยวคู่ทะลวง", kind: "dash", r: 5, pw: 1.3, st: "down", cc: 0.8, cd: 8, mp: 14, icon: "dash", desc: "พุ่งทะลุแนวด้วยดาบสองเล่ม ศัตรูที่โดนล้มลง 0.8 วินาที" },
    { name: "ระบำใบมีด", kind: "circle", n: 6, gap: 0.12, r: 2.4, pw: 0.42, cd: 10, mp: 18, icon: "swoosh", desc: "หมุนตัวร่ายรำฟันรอบทิศ 6 รอบ เดินไปด้วยได้" },
    { name: "พันคมพายุคู่", kind: "chain", n: 8, gap: 0.1, r: 6.5, pw: 1.15, crit: 1, cd: 22, mp: 40, icon: "fang", ult: 1, desc: "วาร์ปฟันศัตรูรอบตัวทีละตัว 8 ครั้ง ติดคริทุกครั้ง" },
  ],
};

// ท่าที่ j (0..4) ของอาวุธ cls · ท่า 0 คือสกิลอาชีพเดิม (ส่งคืน null ให้ผู้เรียกใช้ CLASSES[cls].skill)
export const wskDef = (cls, j) => (j > 0 && WSK[cls] ? WSK[cls][j - 1] || null : null);

/* ---------- สถานะและคอมโบ ---------- */
// สกิลสายใส่สถานะตามสาย · สกิลอาวุธบางท่าใส่เองได้ · ใช้สกิลอาวุธใส่ตัวที่ติดสถานะ = คอมโบ แรงขึ้นและมีท่าปิดพิเศษ
export const STATUS = {
  frozen: { name: "แช่แข็ง", color: "#bfeaff", fin: "แตกละเอียด", finText: "ระเบิดน้ำแข็งโดนตัวรอบข้าง" },
  root:   { name: "ตรึงเงา", color: "#b9a8ff", fin: "ประหารเงา", finText: "ฟันซ้ำด้วยเงาอีกครั้ง" },
  down:   { name: "ล้มลง", color: "#e8c07a", fin: "กระทืบซ้ำ", finText: "ตีซ้ำตัวที่ล้มอยู่" },
  air:    { name: "ลอยกลางอากาศ", color: "#ffe9a0", fin: "ตบกลางอากาศ", finText: "ลอยค้างนานขึ้นและตีซ้ำ" },
  stun:   { name: "มึนงง", color: "#ffd24a", fin: "ทุบซ้ำ", finText: "ตีซ้ำตัวที่มึนงง" },
  burn:   { name: "ติดไฟ", color: "#ff8a3c", fin: "ระเบิดเพลิง", finText: "ไฟระเบิดโดนตัวรอบข้าง" },
  poison: { name: "ติดพิษ", color: "#9be04a", fin: "พิษกำเริบ", finText: "พิษแรงขึ้นสองเท่า" },
  curse:  { name: "สาปมรณะ", color: "#c79bff", fin: "ดูดวิญญาณ", finText: "ดูดเลือดเข้าตัว" },
};
export const ST_CC = { frozen: 1.2, root: 1.2, down: 0.9, air: 0.9, stun: 1.0 };      // วินาทีที่ขยับไม่ได้ (บอส 40%)
export const PATH_ST = ["curse", "root", "down", "poison", "frozen", "burn", "air"];    // สถานะที่สกิลแต่ละสายใส่ (ตามลำดับประเทศ)
export const ST_TIME = 3;                            // หน้าต่างคอมโบหลังติดสถานะ
export const COMBO_K = 0.2;                          // คอมโบแรงขึ้น 20% (PvP ครึ่งเดียว)
export const CHAIN_K = [1, 1.05, 1.1, 1.2];            // ใช้สกิลต่างท่าต่อกันภายใน 3 วินาที คูณดาเมจเป็นขั้น
export const pvpK = (k, pvp) => (pvp ? 1 + (k - 1) * 0.5 : k);
for (const k in WSK) for (const d of WSK[k]) d.type = d.icon;      // ปุ่มบนจอใช้ type เป็นชื่อไอคอน
