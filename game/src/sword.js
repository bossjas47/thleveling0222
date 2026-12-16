// รอบ 7: ท่าอาวุธตามดาบที่ถือ · ดาบปกติ 5 แบบ (ตาม it.v) และดาบตำนาน 6 เล่ม (L01–L06)
// แต่ละชุด: กลไกประจำชุด 1 อย่าง · ท่า 3 ท่า · สกิลพิเศษ 1 ท่า (ช่องที่ 4 ปลดเมื่ออาวุธเลเวล SP_WL)
// ไฟล์นี้ไม่ใช้ DOM · action.js เรียกผ่าน hook: ssPre ssCast ssPost ssHit ssBasic ssTick ssHurt ssKill ssMods
// T = เครื่องมือจาก action.js { hit, sweep, say, nearest, moveBy, walkable, power, maxHp, addAlly, freeze, M, boss }
import { legOf } from "./legend.js";
import { wlOf } from "./wlevel.js";

export const SP_WL = 10;                             // เลเวลอาวุธที่ปลดสกิลพิเศษ
const SW_CLS = { sword: 1, saber: 1, assassin: 1 }, LEG_SET = { L01: 1, L02: 1, L03: 1, L04: 1, L05: 1, L06: 1 };
const S = (name, kind, o) => ({ name, kind, ...o, type: o.icon });

export const SETS = {
  v0: { name: "ดาบเหล็กเก่า", en: "CHIPPED STEEL", mech: "CHIP", mth: "รอยบิ่น", color: "#c9d3dc", max: 5,
    text: "ปะทะของแข็งแล้วดาบบิ่น 1 รอย (สูงสุด 5): รับดาบสำเร็จ ฟาดสันดาบ หรือตีโดนบอส อีลิท และศัตรูเกราะหนา · รอยละเลือดไหลแรงขึ้น 10% · ครบ 5 รอยใช้ท่าพิเศษได้",
    sk: [
      S("ฟันเฉียงสองจังหวะ", "arc", { n: 2, gap: 0.14, r: 2.1, arc: 1.0, pw: 0.9, step: 0.45, tag: "chip1", cd: 4, mp: 8, icon: "sword", desc: "ก้าวฟันเฉียงไปข้างหน้า 2 ครั้ง · ติดเลือดไหล 3 วินาที แรงขึ้นตามรอยบิ่น" }),
      S("รับดาบ", "x", { x: "guard", t: 0.6, pw: 1.8, cd: 7, mp: 10, icon: "shield", desc: "ยกดาบตั้งรับ 0.6 วินาที · ถ้าโดนตีในช่วงนั้น ไม่เสียเลือด ได้รอยบิ่น 1 รอย แล้วสวนทันที" }),
      S("ฟาดสันดาบ", "arc", { n: 1, r: 2.2, arc: 0.9, pw: 1.2, st: "stun", cc: 0.5, tag: "bash", fx: "bash", cd: 10, mp: 14, icon: "fist", desc: "ฟาดสันดาบตรงหน้า มึน 0.5 วินาที · ทำลายเกราะ เป้ารับดาเมจเพิ่ม 15% นาน 4 วินาที · ได้รอยบิ่น 1 รอย" }),
      S("ฟันสุดท้ายของดาบหัก", "x", { x: "lastcut", r: 4, pw: 5, sp: 1, cd: 45, mp: 30, icon: "burst", ult: 1, desc: "ต้องมีรอยบิ่นครบ 5 · ฟันกวาดเต็มแรงเป็นแนวกว้างข้างหน้า · จากนั้นดาบหัก 6 วินาที ฟันปกติแรงเหลือ 60% แล้วซ่อมกลับ รอยบิ่นเป็น 0" }),
    ] },
  v1: { name: "ดาบใหญ่ทหารรับจ้าง", en: "MERCENARY GREATSWORD", mech: "PLANT", mth: "ดาบปัก", color: "#ffb86b", max: 8,
    text: "ขว้างดาบออกไปปักพื้นได้ · ระหว่างดาบไม่อยู่ในมือ ต่อยมือเปล่า (แรง 60% เร็วขึ้น 40%) ใช้ท่าอื่นไม่ได้ · เดินไปถึงดาบเพื่อถอน ฟันเสยรอบดาบ · ไม่ถอนภายในเวลา ดาบกลับมือเอง",
    sk: [
      S("ผ่าลงหนัก", "arc", { n: 1, r: 2.4, arc: 1.1, pw: 1.7, st: "stun", cc: 0.6, fx: "bash", cd: 6, mp: 10, icon: "sword", desc: "ยกดาบใหญ่ผ่าลงตรงหน้า แรง 1.7 เท่า ศัตรูล้มลง 0.6 วินาที" }),
      S("เหวี่ยงกวาด", "circle", { n: 1, r: 2.8, pw: 1.1, kb: 1, fx: "spin", cd: 9, mp: 14, icon: "swoosh", desc: "เหวี่ยงดาบรอบตัวหนึ่งรอบ ศัตรูกระเด็นออก" }),
      S("ขว้างดาบ", "x", { x: "toss", r: 8, pw: 1.8, cd: 8, mp: 12, icon: "dart", desc: "ขว้างดาบพุ่งไปข้างหน้า 8 ช่อง ทะลุทุกตัวในแนว แรง 1.8 เท่า แล้วปักลงที่ตัวสุดท้ายที่โดน (บอสหยุดดาบไว้ · ไม่โดนใครปักสุดระยะ) · ปักค้าง 6 วินาที" }),
      S("ปักแผ่นดิน", "x", { x: "skyfall", r: 5, pw: 4, sp: 1, cd: 50, mp: 35, icon: "mountain", ult: 1, desc: "ขว้างดาบขึ้นฟ้า ตกปักใส่เป้า (ไกล 10 ช่อง) วงกว้าง 5 ช่อง แรง 4 เท่า ศัตรูมึน 1.5 วินาที (บอส 0.5) · ถอนดาบคืนได้แรงระเบิดอีกรอบ" }),
    ] },
  v2: { name: "ดาบยาวราชาปีศาจ", en: "DEMON KING'S LONGSWORD", mech: "STORM CHARGE", mth: "ประจุอัสนี", color: "#a8b4ff", max: 100,
    text: "ตีโดนสะสมประจุอัสนี 0–100 (ฟันปกติ 6 · ท่า 4 · ฟันสายฟ้า 10) ไม่สู้ 3 วินาทีค่อย ๆ จาง · ประจุ 50 ขึ้นไปฟันปกติมีสายฟ้ากระโดดไปอีก 1 ตัว แรง 30% · เต็ม 100 ท่าถัดไปอัสนีเต็มพิกัด แรง +50% และสายฟ้ากระโดด 3 ตัว แล้วประจุหมด",
    sk: [
      S("ฟันสายฟ้า", "arc", { n: 1, r: 2.4, arc: 1.2, pw: 1.5, tag: "bolt", fx: "lslash", cd: 5, mp: 10, icon: "sword", desc: "ฟันกว้างสายฟ้า ทุกตัวที่โดนปล่อยสายฟ้ากระโดดไปอีก 2 ตัว แรง 40%" }),
      S("แทงทะลวงฟ้า", "x", { x: "lthrust", r: 5, pw: 1.8, cd: 8, mp: 12, icon: "dash", desc: "แทงหอกสายฟ้าเป็นแนวตรงยาว 5 ช่อง ทะลุทุกตัวในแนว" }),
      S("เรียกอัสนี", "x", { x: "lstrike", n: 3, r: 6, pw: 1.6, cd: 12, mp: 16, icon: "burst", desc: "ฟ้าผ่าศัตรู 3 ตัวที่ใกล้ที่สุดในระยะ 6 ช่อง มึน 0.5 วินาที (บอส 0.2)" }),
      S("ราชาแห่งพายุ", "x", { x: "lstorm", t: 6, r: 6, pw: 1.2, sp: 1, cd: 50, mp: 40, icon: "burst", ult: 1, desc: "6 วินาที ฟ้าผ่าศัตรูรอบตัวทุก 0.6 วินาที · ทุกท่าเป็นอัสนีเต็มพิกัดตลอด" }),
    ] },
  v3: { name: "ความโกรธของคามิช", en: "KAMISH'S WRATH", mech: "DRAGON WRATH", mth: "โทสะมังกร", color: "#ff9a3a", max: 100,
    text: "ตีโดนสะสมโทสะมังกร 0–100 (ฟันปกติ 3 · ท่า 8 · เขี้ยวมังกรคู่ 14 · โดนตี 10) ไม่สู้ 4 วินาทีค่อย ๆ จาง · ทุก 5 แต้มดาเมจ +1% (สูงสุด +20%) · ท่าไฟมังกรทำให้ไหม้ 3 วินาที",
    sk: [
      S("เขี้ยวมังกรคู่", "arc", { n: 1, r: 2.1, arc: 0.9, pw: 2.3, tag: "fang", fx: "kfang", cd: 4, mp: 8, icon: "fang", desc: "งับด้วยเขี้ยวคู่บนล่างเหมือนขากรรไกรมังกร · ได้โทสะ 14" }),
      S("ลมหายใจมังกร", "x", { x: "kbreath", r: 4.5, pw: 2.2, tag: "fire", cd: 10, mp: 16, icon: "burst", desc: "พ่นไฟมังกรเป็นกรวยยาว 4.5 ช่อง ทุกตัวไหม้ 3 วินาที" }),
      S("คำรามมังกร", "x", { x: "kroar", r: 5, pw: 0.9, cd: 14, mp: 14, icon: "eye", desc: "คำรามความกลัวมังกร ศัตรูในระยะ 5 ช่องช้าลง 3 วินาที และตีเราเบาลง 25% นาน 4 วินาที · ได้โทสะ 20" }),
      S("โทสะคามิช", "x", { x: "kwrath", r: 3.2, pw: 2.6, tag: "fire", sp: 1, cd: 45, mp: 35, icon: "burst", ult: 1, desc: "ใช้โทสะทั้งหมด ระเบิดไฟมังกรใส่จุดที่ศัตรูใกล้ที่สุด กว้าง 3.2 ช่อง · ยิ่งโทสะมากยิ่งแรง สูงสุด ×2 ที่โทสะ 100" }),
    ] },
  v4: { name: "เขี้ยวอันทาเรส", en: "FANG OF ANTARES", mech: "DESTRUCTION", mth: "ตราทำลาย", color: "#d04cff", max: 5,
    text: "ท่าที่โดนศัตรูประทับตราทำลาย (สูงสุด 5 ชั้น อยู่ 6 วินาที ตีโดนแล้วต่ออายุ) · ทุกชั้นศัตรูรับดาเมจจากเรา +6% · ครบ 5 ชั้นเปลวไฟทำลายลุกท่วมตัว ไหม้ต่อเนื่อง",
    sk: [
      S("เขี้ยวราชามังกร", "arc", { n: 1, r: 2.3, arc: 1.1, pw: 2.0, tag: "amark2", fx: "afang", cd: 4, mp: 8, icon: "fang", desc: "ฟันโค้งเป็นเขี้ยวมังกรดำ · ประทับตราทำลาย 2 ชั้น" }),
      S("เปลวไฟทำลายล้าง", "x", { x: "abeam", r: 5.5, pw: 1.8, tag: "aburn", cd: 9, mp: 14, icon: "burst", desc: "ปล่อยเปลวไฟดำเป็นแนวตรงยาว 5.5 ช่อง ทะลุทุกตัว ไหม้ 3 วินาที · ตรา 1 ชั้น" }),
      S("ปีกราชามังกร", "x", { x: "awing", r: 3, pw: 1.4, tag: "amark", cd: 12, mp: 14, icon: "swoosh", desc: "กางปีกมังกรตีลมรอบตัว 3 ช่อง ศัตรูกระเด็นและช้าลง 2 วินาที · ตรา 1 ชั้น" }),
      S("ราชาแห่งการทำลาย", "x", { x: "adoom", r: 6, pw: 1.4, sp: 1, cd: 45, mp: 35, icon: "burst", ult: 1, desc: "จุดระเบิดตราทำลายของศัตรูทุกตัวในระยะ 6 ช่อง เป็นเสาเพลิงดำ · ตราละแรง +50% (5 ชั้น ×3.5) แล้วตราหมด" }),
    ] },
  L01: { name: "ดาบเขี้ยวมังกรเพลิง", en: "DRAGONFANG", mech: "HEAT", mth: "ความร้อน", color: "#ff8a3c", max: 100,
    text: "ฟันโดนได้ความร้อน +5 (0–100) · ท่าใช้ความร้อนเสริมแรง · ความร้อนเต็มจึงใช้สกิลพิเศษได้",
    sk: [
      S("ลมหายใจเขี้ยวไฟ", "x", { x: "cone", n: 3, gap: 0.2, r: 4, pw: 0.9, st: "burn", cd: 8, mp: 14, icon: "fireball", desc: "พ่นไฟเป็นกรวย 3 ระลอก ติดไฟ · มีความร้อน 30 ใช้แล้วแรง ×1.5" }),
      S("ขย้ำเขี้ยวจม", "dash", { r: 5, pw: 1.8, tag: "detonate", cd: 9, mp: 14, icon: "fang", desc: "พุ่ง 5 ช่องฟัน · ถ้าเป้าติดไฟอยู่ จุดระเบิดไฟที่เหลือทั้งหมดทันที (×2)" }),
      S("วงเพลิงเกล็ดมังกร", "x", { x: "firering", n: 2, gap: 0.2, r: 2.6, pw: 0.8, cd: 12, mp: 18, icon: "burst", desc: "หมุนฟันรอบตัว 2 รอบ ทิ้งวงไฟ 5 วินาที · ได้ความร้อน +20" }),
      S("ร่างมังกรเดือด", "x", { x: "form", t: 10, heat: 100, pw: 4, sp: 1, cd: 60, mp: 0, icon: "meteor", ult: 1, desc: "ใช้ได้เมื่อความร้อน 100 · 10 วินาที ทุกการฟันปล่อยคลื่นไฟ · จบร่างด้วยดาวตกเพลิงรัศมี 4" }),
    ] },
  L02: { name: "ดาบผู้เฝ้าเกตแดง", en: "RED GATE KEEPER", mech: "BLOOD PRICE", mth: "เลือดแลกพลัง", color: "#ff5a6a", max: 100,
    text: "ท่าของเล่มนี้จ่ายด้วยเลือดแทนมานา (ไม่ทำให้ตาย) · ยิ่งเลือดน้อยท่ายิ่งแรง สูงสุด +50%",
    sk: [
      S("ฟันจ่ายเลือด", "arc", { n: 1, gap: 0.16, r: 2.2, arc: 0.9, pw: 3.6, hp: 0.08, tag: "pay", cd: 6, mp: 0, icon: "sword", desc: "เสียเลือด 8% ฟันหนัก · เลือดต่ำกว่า 30% ฟันซ้ำอีกครั้งฟรี" }),
      S("ยืนขวางประตู", "guard", { t: 3, taunt: 4, reflect: 1, pw: 1.0, hp: 0.05, tag: "stand", cd: 14, mp: 0, icon: "gate", desc: "ตั้งรับ 3 วินาที ดึงศัตรูเข้าหาและสะท้อนดาเมจ · ดาเมจที่รับไว้กลายเป็นโล่ตอนจบท่า" }),
      S("ฝ่าทางออก", "dash", { r: 7, pw: 2.4, hp: 0.06, tag: "exit", cd: 10, mp: 0, icon: "dash", desc: "พุ่งทะลุ 7 ช่อง ฟันทุกตัวที่ผ่าน · ทุกตัวที่โดนคืนเลือด 3%" }),
      S("ประตูที่ไม่ยอมปิด", "x", { x: "passive", sp: 1, cd: 120, mp: 0, icon: "heart", ult: 1, pas: 1, desc: "ทำงานเอง: โดนตีจนตายเหลือเลือด 1 แทน อมตะ 3 วินาที แล้ว 8 วินาทีดาเมจ ×2 ท่าไม่เสียเลือด · ทุก 120 วินาที" }),
    ] },
  L03: { name: "ดาบคำสาบานอัศวินศิลา", en: "STONE OATH", mech: "OATH", mth: "คำสาบาน", color: "#e8c07a", max: 8,
    text: "ใช้ท่าแล้วได้คำสาบาน 1 ข้อ 8 วินาที · รักษาได้จนหมดเวลาได้รางวัล ผิดคำสาบานรางวัลหาย",
    sk: [
      S("คำสาบานไม่ถอย", "leap", { r: 6, ar: 2.3, pw: 2.6, oath: "back", cd: 10, mp: 16, icon: "dive", desc: "กระโดดฟาดลง · สาบาน: ห้ามถอยห่างจากจุดลงเกิน 4 ช่อง → โจมตี +25% 10 วินาที" }),
      S("คำสาบานไม่หลบ", "guard", { t: 2, pw: 0.5, oath: "dash", cd: 12, mp: 14, icon: "shield", desc: "ตั้งรับ 2 วินาที · สาบาน: ห้ามแดช → ฟื้นเลือด 20%" }),
      S("คำสาบานไม่พลาด", "arc", { n: 1, r: 2.4, arc: 0.9, pw: 2.4, oath: "miss", cd: 9, mp: 14, icon: "sword", desc: "ฟันเดียวทะลวงเกราะ · สาบาน: ฟันปกติห้ามพลาด → คืนคูลดาวน์ท่าอาวุธทั้งหมด" }),
      S("รูปปั้นตื่น", "x", { x: "statue", t: 15, sp: 1, cd: 60, mp: 40, icon: "mountain", ult: 1, desc: "เรียกอัศวินศิลามาสู้ข้างตัว 15 วินาที แรงครึ่งหนึ่งของเรา · ถ้ากำลังได้รางวัลคำสาบานอยู่ แรงเท่าเรา" }),
    ] },
  L04: { name: "เขี้ยวคู่ราชาอสรพิษ", en: "SERPENT FANGS", mech: "VENOM", mth: "พิษสะสม", color: "#9be04a", max: 10,
    text: "ฟันโดนเพิ่มพิษ 1 ชั้นบนเป้า (สูงสุด 10) · ชั้นละดาเมจ +3% และเป้าช้าลง",
    sk: [
      S("เขี้ยวรัว", "arc", { n: 8, gap: 0.07, r: 1.8, arc: 0.8, pw: 0.55, lock: 1, step: 0.2, cd: 6, mp: 10, icon: "fang", desc: "แทงสลับสองมือ 8 ครั้ง ทุกครั้งเพิ่มพิษ 1 ชั้น" }),
      S("รัดอสรพิษ", "pull", { r: 5, ar: 2.2, pw: 1.6, st: "root", cc: 1.5, tag: "coil", cd: 12, mp: 18, icon: "waves", desc: "ดูดศัตรูรัศมี 5 เข้ามาตรึง 1.5 วินาที · ตัวที่มีพิษ 5 ชั้นขึ้นไปตรึงนานสองเท่า" }),
      S("ลอกคราบ", "x", { x: "shed", r: 3, pw: 2.0, tag: "vn3", cd: 10, mp: 14, icon: "wing", desc: "กระโดดถอย ทิ้งคราบงูล่อศัตรู 2 วินาที แล้วคราบระเบิดพิษ +3 ชั้นรอบวง" }),
      S("พิษตัดเส้น", "x", { x: "purge", r: 8, pw: 0.7, sp: 1, cd: 45, mp: 40, icon: "spikes", ult: 1, desc: "ล้างพิษทุกชั้นบนศัตรูรัศมี 8 เป็นดาเมจตามจำนวนชั้น · ได้เลือดคืน 10% ของดาเมจที่ทำ" }),
    ] },
  L05: { name: "กริชหิมะเผ่าเอลฟ์ขาว", en: "SNOW ELF DIRK", mech: "FROST", mth: "ความเย็น", color: "#bfeaff", max: 5,
    text: "ฟันโดนเป้าเย็นขึ้น 1 ขั้น ครบ 5 ขั้นแข็ง 1.5 วินาที · ตัวที่แข็งอยู่โดนท่าทลายน้ำแข็งแรงพิเศษ",
    sk: [
      S("เกล็ดหิมะพริ้ว", "dash", { r: 6, pw: 1.7, tag: "cold2", re: 2, cd: 7, mp: 10, icon: "flake", desc: "พุ่งทะลุ 6 ช่อง เย็น +2 ขั้น · ใช้ซ้ำได้อีกครั้งภายใน 2 วินาที" }),
      S("พายุในวงหิมะ", "x", { x: "storm", r: 3, t: 4, pw: 0.7, cd: 14, mp: 18, icon: "waves", desc: "ลมหิมะรอบตัว 4 วินาที ศัตรูในวงช้าลงและเย็น +1 ทุกวินาที" }),
      S("ทลายน้ำแข็ง", "arc", { n: 1, r: 2.1, arc: 0.8, pw: 2.2, tag: "shatter", cd: 8, mp: 12, icon: "burst", desc: "ฟันเดียว · ถ้าเป้าแข็งอยู่ แรง ×3 และเศษน้ำแข็งกระเด็นโดนตัวรอบข้าง" }),
      S("ก้าวหิมะไร้รอย", "x", { x: "form", t: 8, sp: 1, cd: 60, mp: 40, icon: "wing", ult: 1, desc: "8 วินาที เร็วขึ้น 40% · ทุกครั้งที่แดชทิ้งระเบิดน้ำแข็งเย็น +3 · ฟันปกติใส่ตัวที่แข็งก็ทลายได้" }),
    ] },
  L06: { name: "คมเงาไร้เสียง", en: "SILENT EDGE", mech: "SILENCE", mth: "ความเงียบ", color: "#b9a8ff", max: 2,
    text: "ไม่มีศัตรูไล่ตาม 2 วินาทีได้ \"เงียบ\" · ตีครั้งแรกจากความเงียบติดคริแน่นอน · ฆ่าได้ตอนเงียบหรือหายตัว หายตัวต่ออีก 1.5 วินาที",
    sk: [
      S("กลืนเข้าเงา", "stealth", { t: 3, cd: 10, mp: 12, icon: "eye", desc: "หายตัว 3 วินาที ตีครั้งต่อไปแรงพิเศษ" }),
      S("ย้ายผ่านเงา", "x", { x: "blink", r: 7, pw: 1.2, cd: 6, mp: 10, icon: "dash", desc: "วาร์ปไปหลังเป้าที่ใกล้ที่สุดในระยะ 7 ช่องแล้วฟันทันที · ไม่มีเป้าจะสลับที่กับลูกน้องที่อยู่ไกลสุด" }),
      S("ร้อยแผลในความมืด", "chain", { n: 6, gap: 0.12, r: 7, pw: 1.0, tag: "thread", cd: 16, mp: 22, icon: "cross", desc: "วาร์ปฟันศัตรู 6 ตัวทีละตัว · ทุกตัวที่ตายระหว่างท่าฟันเพิ่มอีก 1 ครั้ง (สูงสุด 4)" }),
      S("ราชาแห่งความเงียบ", "x", { x: "dark", r: 7, t: 8, sp: 1, cd: 60, mp: 40, icon: "eye", ult: 1, desc: "เขตมืดรัศมี 7 นาน 8 วินาที ศัตรูในเขตมองไม่เห็นเรา และเราได้ \"เงียบ\" ใหม่ทุก 1 วินาที" }),
    ] },

  // ---------- ดาบสั้นปกติ 5 แบบ (รอบ 7C) · ถือดาบสั้นสองมือ: ทุกท่าฟันซ้ำอีกครั้งแรง 40% ----------
  s0: { name: "เขี้ยวพิษคาซาก้า", en: "VENOM FANG", mech: "VENOM", mth: "ต่อมพิษ", color: "#7be0a0", max: 3,
    text: "ต่อมพิษ 0–3 โด๊ส งอกคืน 1 โด๊สทุก 4 วินาที · ฟันปกติมีโอกาส 10% ทำให้อัมพาต 0.5 วินาที · ท่าที่ฉีดพิษใช้ 1 โด๊สทำให้อัมพาตแน่นอน · ศัตรูที่อัมพาตอยู่โดนแรงขึ้น 20% · ท่าทุกท่าที่โดนติดเลือดไหล",
    sk: [
      S("เขี้ยวกัด", "arc", { n: 2, gap: 0.1, r: 1.9, arc: 0.7, pw: 1.0, lock: 1, step: 0.2, tag: "fang", fx: "stab", cd: 4, mp: 8, icon: "fang", desc: "แทงเร็ว 2 ครั้ง ติดเลือดไหล · ถ้ามีโด๊ส ใช้ 1 โด๊สฉีดพิษ อัมพาต 1.2 วินาที (บอส 0.3)" }),
      S("ฉกงู", "x", { x: "lunge", r: 5, pw: 1.9, fx: "dslash", cd: 7, mp: 10, icon: "dash", desc: "พุ่งฉกใส่ศัตรูที่ใกล้ที่สุดในระยะ 5 ช่อง แรง 1.9 เท่า · เป้าที่อัมพาตอยู่ติดคริแน่นอน" }),
      S("ไอพิษพ่น", "circle", { n: 1, r: 2.6, pw: 1.0, tag: "fog", fx: "spin", cd: 12, mp: 16, icon: "spore", desc: "พ่นไอพิษรอบตัว · ทุกตัวที่เลือดไหลอยู่อัมพาต 1 วินาที (บอส 0.3) ไม่ใช้โด๊ส" }),
      S("พิษเต็มเขี้ยว", "x", { x: "form", t: 8, sp: 1, cd: 50, mp: 40, icon: "drop", ult: 1, desc: "8 วินาที ต่อมพิษไม่หมด ทุกท่าฉีดพิษได้ และเลือดไหลแรงเป็น 2 เท่า" }),
    ] },
  s1: { name: "มีดสังหารอัศวิน", en: "KNIGHT KILLER", mech: "ARMOR GAP", mth: "รอยแยกเกราะ", color: "#ffb86b", max: 3,
    text: "ศัตรูหุ้มเกราะ (บอส ศัตรูเก่ง โกเลม โครงกระดูก ออร์คใหญ่ อัศวิน) โดนแรงขึ้น 30% · ท่าที่โดนเจาะรอยแยก 1 ชั้น (แทงร่องเกราะใส่ตัวหุ้มเกราะได้ 2 ชั้น) ค้าง 6 วินาที · ครบ 3 ชั้นเกราะแตก รับดาเมจทุกทาง +30% นาน 5 วินาที",
    sk: [
      S("แทงร่องเกราะ", "arc", { n: 1, r: 1.9, arc: 0.6, pw: 1.8, lock: 1, step: 0.2, tag: "gap", fx: "pierce", cd: 5, mp: 9, icon: "fang", desc: "แทงเข้าร่องเกราะตัวเดียว เจาะรอยแยก 1 ชั้น · ตัวหุ้มเกราะเจาะได้ 2 ชั้น" }),
      S("สไลด์ลอดเกราะ", "dash", { r: 3, pw: 1.4, tag: "slip", fx: "slip", cd: 8, mp: 12, icon: "dash", desc: "พุ่งลอดใต้การ์ด 3 ช่อง ฟันทุกตัวที่ผ่าน เจาะรอยแยก 1 ชั้น" }),
      S("ตัดสายรัดเกราะ", "arc", { n: 1, r: 2.5, arc: 1.6, pw: 1.6, tag: "strap", cd: 10, mp: 14, icon: "sword", desc: "ฟันกว้างตัดสายรัดทุกตัวด้านหน้า เจาะรอยแยกตัวละ 1 ชั้น และช้าลง 3 วินาที" }),
      S("ปลิดอัศวิน", "x", { x: "lunge", r: 6, pw: 5, tag: "exec", fx: "kkill", sp: 1, cd: 45, mp: 35, icon: "dash", ult: 1, desc: "พุ่งแทงทะลุเกราะตัวที่ใกล้ที่สุดในระยะ 6 ช่อง · เกราะแตกอยู่โดนแรง ×1.8 · ยังไม่แตกก็แตกทันที" }),
    ] },
  s2: { name: "มีดบารูกา", en: "BARUKA'S DAGGER", mech: "ELF SPEED", mth: "ความเร็วเอลฟ์", color: "#9fe0ff", max: 5,
    text: "ตีโดน (ฟันปกติหรือท่า) ได้ความเร็วเอลฟ์ 1 ชั้น สูงสุด 5 ไม่ตีนาน 2.5 วินาทีหายหมด · ชั้นละเดินและโจมตีเร็วขึ้น 5% · ครบ 5 ชั้นทุกท่าทำให้ศัตรูหนาวสั่น (ช้าลง 2 วินาที)",
    sk: [
      S("ฟันเกล็ดน้ำแข็ง", "arc", { n: 2, gap: 0.1, r: 2.0, arc: 0.9, pw: 1.3, tag: "ice", fx: "icecut", cd: 4, mp: 8, icon: "sword", desc: "ฟันไขว้สองจังหวะ ศัตรูหนาวสั่นเสมอ · ได้ความเร็วเอลฟ์เพิ่มอีก 1 ชั้น" }),
      S("ก้าวหิมะ", "x", { x: "snowstep", r: 6, pw: 2.3, cd: 8, mp: 12, icon: "dash", desc: "หายตัวไปโผล่หลังศัตรูที่ใกล้ที่สุดในระยะ 6 ช่องแล้วแทง · ความเร็วเอลฟ์ครบ 5 ชั้นติดคริแน่นอน" }),
      S("พายุมีดเอลฟ์", "circle", { n: 2, gap: 0.3, r: 2.6, pw: 1.15, tag: "ice", fx: "icewhirl", cd: 11, mp: 16, icon: "spin", desc: "หมุนตัวฟันรอบทิศสองรอบ ทุกตัวหนาวสั่น" }),
      S("ล่องหนของบารูกา", "x", { x: "form", t: 7, sp: 1, cd: 50, mp: 40, icon: "burst", ult: 1, desc: "ล่องหน 2 วินาที แล้ว 7 วินาทีความเร็วเอลฟ์เต็ม 5 ชั้นตลอด · ท่าที่โดนศัตรูหนาวสั่นอยู่ติดคริแน่นอน" }),
    ] },
  s3: { name: "มีดคู่ราชาปีศาจ", en: "DEMON KING'S DAGGERS", mech: "TWO AS ONE", mth: "สองเป็นหนึ่ง", color: "#ff4a5a", max: 6,
    text: "ตีโดนสะสมแรงสอดประสาน 0–6 (ท่าคู่ได้ 2 · ฟันปกติได้ 1 ทุก 0.4 วินาที) ไม่ตี 4 วินาทีหายหมด · ครบ 6 ท่าถัดไปมีเงามีดปีศาจฟันซ้ำทุกเป้าแรง 60% แล้วเริ่มนับใหม่",
    sk: [
      S("ฟันคู่ไขว้", "arc", { n: 2, gap: 0.08, r: 2.0, arc: 1.0, pw: 1.0, tag: "twin", fx: "dxcut", cd: 4, mp: 8, icon: "cross", desc: "มีดสองเล่มฟันไขว้เป็นกากบาท · ได้แรงสอดประสาน 2" }),
      S("เขี้ยวปีศาจพุ่ง", "dash", { r: 4, pw: 1.5, tag: "twin", fx: "dfang", cd: 8, mp: 12, icon: "dash", desc: "พุ่ง 4 ช่องฟันทุกตัวที่ผ่าน · ได้แรงสอดประสาน 2" }),
      S("วงเพลิงทมิฬ", "circle", { n: 1, r: 2.8, pw: 1.2, tag: "burn", fx: "dflame", cd: 12, mp: 16, icon: "burst", desc: "หมุนมีดจุดเพลิงดำรอบตัว ทุกตัวไหม้ 3 วินาที" }),
      S("สองเป็นหนึ่ง", "x", { x: "twinone", r: 3.2, pw: 3.5, t: 6, sp: 1, cd: 50, mp: 40, icon: "cross", ult: 1, desc: "มีดสองเล่มรวมเป็นหนึ่ง ฟันกากบาทยักษ์รอบตัว · 6 วินาทีแรงสอดประสานเต็มตลอด ทุกท่ามีเงามีดฟันซ้ำ" }),
    ] },
  s4: { name: "มีดกระหาย", en: "RED HUNGER", mech: "FRENZY", mth: "กระหาย", color: "#ff5a6a", max: 100,
    text: "ฆ่าศัตรูหรือฟันตัวที่เลือดไหลอยู่ได้ความกระหาย 0–100 ลดเองเมื่อไม่ได้สู้ · เกิน 50 ตีเร็วขึ้น 15% · เต็ม 100 ตีเร็วขึ้น 30% แต่รับดาเมจเพิ่ม 10%",
    sk: [
      S("กรีดเปิดแผล", "arc", { n: 2, gap: 0.12, r: 2.0, arc: 0.9, pw: 0.7, tag: "cut", fx: "bslash", cd: 4, mp: 8, icon: "swoosh", desc: "ฟัน 2 ครั้ง ใส่เลือดไหลซ้อนได้ 3 ชั้น" }),
      S("ฉีกแผล", "arc", { n: 1, r: 2.0, arc: 0.8, pw: 0.8, tag: "rip", fx: "bslash", cd: 8, mp: 10, icon: "fang", desc: "ระเบิดเลือดไหลทุกชั้นบนเป้า แรงคูณจำนวนชั้น · ได้ความกระหาย +15" }),
      S("กระโจนเหยื่อ", "x", { x: "pounce", r: 6, pw: 1.5, cd: 9, mp: 12, icon: "dive", desc: "กระโดดใส่ตัวที่เลือดน้อยสุดในระยะ 6 ช่อง · ถ้าฆ่าได้ไม่ติดพัก" }),
      S("งานเลี้ยงสีแดง", "x", { x: "form", t: 8, sp: 1, cd: 60, mp: 40, icon: "heart", ult: 1, desc: "8 วินาที ความกระหายเต็มตลอดโดยไม่รับดาเมจเพิ่ม · ฆ่าได้ต่อเวลาตัวละ 1 วินาที (สูงสุด +4)" }),
    ] },
};
export const SET_IDS = Object.keys(SETS);

// ชุดท่าของดาบที่ถือในมือหลัก (null = ใช้ท่าอาชีพเดิม)
export function setKeyOf(bag, cls, form) {
  if (form || !SW_CLS[cls]) return null; const it = bag && bag.eq && bag.eq.weapon; if (!it || it.slot !== "weapon") return null;
  const lg = legOf(it); if (lg) return LEG_SET[it.lg] ? it.lg : null;
  const v = Number.isInteger(it.v) && it.v >= 0 && it.v < 5 ? it.v : 0;
  return it.ty === 12 ? "s" + v : cls === "sword" && it.ty === 0 ? "v" + v : null;
}
export const ssKey = a => (a.hero ? setKeyOf(a.bag, a.hero.cls, a.form) : null);
export const ssSet = a => SETS[ssKey(a)] || null;
export const ssDef = (bag, cls, j, form) => { const s = SETS[setKeyOf(bag, cls, form)]; return s && j >= 1 && j <= 4 ? s.sk[j - 1] : null; };
export const spOpen = bag => wlOf(bag && bag.eq && bag.eq.weapon) >= SP_WL;
const st = a => a.ss || (a.ss = { chip: 0, brkT: 0, flow: 0, lastJ: 0, fT: -9, blood: 0, heat: 0, q: 0, vd: 3, vdT: 0, es: 0, esT: 0, rs: 0, rsT: 0, fz: 0 });
const formOn = (a, k) => { const s = a.ss; return !!s && s.fm === k && s.fT > a.now; };
const mine = a => !a.byAlly && !a.proc;
const heal = (a, T, n) => { const p = a.hero, mh = T.maxHp(a, p); p.hp = Math.min(mh, p.hp + Math.max(0, Math.round(n))); };
const bossy = (T, m) => !!(m.pvp || T.boss(m));
const ARMOR = { skeleton: 1, golem: 1, highorc: 1, bloodknight: 1, stormknight: 1, knight: 1, magmatitan: 1 };   // ศัตรูหุ้มเกราะของมีดสังหารอัศวิน
const armored = (T, m) => !!(bossy(T, m) || m.elite || m.mech || ARMOR[m.kind]);

// เกจของกลไกสำหรับ HUD: { name, en, v, max, color, on }
export function ssGauge(a, mh) {
  const k = ssKey(a), S0 = SETS[k]; if (!S0) return null; const s = st(a); let v = 0;
  if (k === "v0") v = s.brkT > a.now ? 0 : s.chip; else if (k === "v1") v = s.pl ? Math.max(0, s.pl.t - a.now) : 0;
  else if (k === "v2") v = formOn(a, k) ? 100 : Math.floor(s.lc || 0); else if (k === "v3") v = Math.floor(s.kw || 0);
  else if (k === "v4") { for (const m of a.monsters) if (m.hp > 0 && m.amT > a.now) v = Math.max(v, m.am || 0); } else if (k === "L01") v = s.heat; else if (k === "L02") { const p = a.hero; v = p && mh ? Math.max(0, Math.min(100, 100 - Math.round(100 * Math.max(0, p.hp) / Math.max(1, mh(a, p))))) : 0; }
  else if (k === "L03") v = s.oath ? Math.max(0, s.oath.t - a.now) : 0; else if (k === "L04") { for (const m of a.monsters) if (m.hp > 0 && m.vnT > a.now) v = Math.max(v, m.vn || 0); }
  else if (k === "L05") { for (const m of a.monsters) if (m.hp > 0) v = Math.max(v, m.frozen > 0 ? 5 : m.cold || 0); } else if (k === "L06") v = s.silent ? 2 : Math.min(2, s.q);
  else if (k === "s0") v = formOn(a, k) ? 3 : s.vd; else if (k === "s1") { for (const m of a.monsters) if (m.hp > 0) v = Math.max(v, m.gpT > a.now ? 3 : m.gpE > a.now ? m.gp || 0 : 0); } else if (k === "s2") v = formOn(a, k) ? 5 : s.esT > a.now ? s.es || 0 : 0;
  else if (k === "s3") v = formOn(a, k) ? 6 : s.rsT > a.now ? s.rs || 0 : 0; else if (k === "s4") v = formOn(a, k) ? 100 : s.fz;
  return { key: k, name: S0.mth, en: S0.mech, v, max: S0.max, color: S0.color, on: s.fT > a.now && s.fm === k };
}

// ก่อนร่าย: คืน { err } หรือ { defer } (เริ่มชาร์จ ยังไม่ออกท่า) หรือ { k, d, free }
export function ssPre(a, j, d, T) {
  const key = ssKey(a), s = st(a), p = a.hero, out = { k: 1, d };
  if (d.pas) return { err: "ทำงานเองเมื่อกำลังจะตาย" };
  if (d.blood && s.blood < d.blood) return { err: `ถังเลือดไม่พอ (${Math.floor(s.blood)}/${d.blood})` };
  if (d.heat && s.heat < d.heat) return { err: `ความร้อนไม่พอ (${Math.floor(s.heat)}/${d.heat})` };
  if ((d.x === "pounce" || d.x === "throw") && !T.nearest(a, d.r)) return { err: "ไม่มีศัตรูในระยะ" };
  if (d.ch) {                                         // สายพลัง: กดครั้งแรกเริ่มชาร์จ กดซ้ำ (หรือครบเวลา) ปล่อย
    if (!s.chg || s.chg.j !== j) { s.chg = { j, t: 0, hold: d.hold || 0 }; T.say(a, p.x, p.y - 2.2, "ชาร์จ…", "#ffb86b"); return { defer: 1 }; }
    if (d.hold && s.chg.t < d.hold) return { defer: 1 };
    const lv = d.hold ? 3 : s.chg.t >= 1.5 ? 3 : s.chg.t >= 1 ? 2 : s.chg.t >= 0.5 ? 1 : 0, c = d.ch[Math.max(0, lv - 1)]; s.chg = null;
    out.k = (c[0] / d.pw) * (lv ? 1 : 0.7);
    out.d = d.kind === "wave" ? { ...d, r: c[1] } : d.kind === "arc" ? { ...d, cc: c[1] } : { ...d, n: c[1] };
    if (lv) T.say(a, p.x, p.y - 2.6, `ชาร์จขั้น ${lv}`, "#ffb86b");
  }
  if (key === "v1" && s.pl) return { err: "ดาบไม่อยู่ในมือ · เดินไปถอนดาบ" };
  if (d.x === "lastcut" && s.chip < 5) return { err: `รอยบิ่นไม่พอ (${s.chip}/5)` };
  if (key === "L02") { const mh = T.maxHp(a, p), r = Math.max(0, p.hp) / mh; out.k *= 1 + 0.5 * (1 - r); if (d.tag === "pay" && r < 0.3) out.d = { ...d, n: 2 }; }
  if (key === "L01" && d.x === "cone" && s.heat >= 30) { s.heat -= 30; out.k *= 1.5; }
  return out;
}
// หลังร่ายสำเร็จ: จ่ายเกจ · นับท่วงท่า · ตั้งคำสาบาน · แก้คูลดาวน์ (cds = คูลดาวน์ของชุดนี้)
export function ssPost(a, j, d, cds, T) {
  const key = ssKey(a), s = st(a), p = a.hero;
  if (d.blood) s.blood = Math.max(0, s.blood - d.blood);
  if (d.heat && d.x !== "form") s.heat = Math.max(0, s.heat - d.heat);
  if (d.hp && !(s.rage > a.now)) p.hp = Math.max(1, p.hp - Math.round(T.maxHp(a, p) * d.hp));
  if (d.tag === "hair" && s.refund) { cds[j - 1] *= 0.5; s.refund = 0; }
  if (d.re) { if (s.reT > a.now) s.reT = 0; else { s.reT = a.now + d.re; cds[j - 1] = 0.3; } }
  if (s.pkill) { s.pkill = 0; cds[j - 1] = 0; }
  if (d.oath) { s.oath = { k: d.oath, t: a.now + 8, x: p.x, y: p.y }; T.say(a, p.x, p.y - 2.7, "สาบานแล้ว!", "#e8c07a"); }
}
// ท่ารูปแบบพิเศษ (kind "x") · คืน true ถ้าจัดการแล้ว
export function ssCast(a, d, base, T) {
  const p = a.hero, s = st(a), cx = a.ctx, key = ssKey(a);
  const later = (t, f) => a.seq.push({ t, f, cx }), dir = () => Math.atan2(a.face.y, a.face.x), ev = (type, x, y, size, ang) => a.events.push({ type, x, y, size, ang });
  const aimAt = r => { const t = T.nearest(a, r); if (t) { const q = Math.hypot(t.x - p.x, t.y - p.y) || 1; a.face.x = (t.x - p.x) / q; a.face.y = (t.y - p.y) / q; } return t; };
  switch (d.x) {
    case "cross": { aimAt(d.r + 2); const d0 = dir(); cx.seen = new Set();
      for (let k = 0; k < 2; k++) later(0.02 + k * 0.14, () => { const P = a.hero; if (!P) return; const an = d0 + (k ? -0.45 : 0.45); T.sweep(a, P.x, P.y, d.r, base, an, 0.75); ev("slash", P.x + Math.cos(an) * 0.8, P.y - 0.4 + Math.sin(an) * 0.8, d.r, an + (k ? -0.6 : 0.6)); });
      return true; }
    case "form": { s.fm = key; s.fT = a.now + d.t; if (key === "s2") { a.buff.stealth = Math.max(a.buff.stealth || 0, 2); ev("frostblink", p.x, p.y, 1.4); } if (d.heat) s.fEnd = base; ev("form", p.x, p.y, 1.4); ev("levelup", p.x, p.y); return true; }
    case "zig": { aimAt(d.r * 3); const d0 = dir(); a.evadeT = Math.max(a.evadeT || 0, a.now + 0.55);
      for (let k = 0; k < 3; k++) later(0.01 + k * 0.13, () => { const P = a.hero; if (!P) return; const an = d0 + (k % 2 ? -0.6 : 0.6), fx = Math.cos(an), fy = Math.sin(an), got = new Set();
        for (let i = 0; i < d.r * 4; i++) { const ox = P.x, oy = P.y; T.moveBy(a, P, fx * 0.25, fy * 0.25); if (ox === P.x && oy === P.y) break; for (const m of a.monsters) if (m.hp > 0 && !got.has(m) && Math.hypot(m.x - P.x, m.y - P.y) < 1.3) { got.add(m); T.hit(a, m, base, fx, fy); } }
        ev("slash", P.x - fx, P.y - 0.4 - fy, 2.2, an); });
      return true; }
    case "guard": case "veil": s.veil = a.now + d.t; s.veilD = base; a.lockT = Math.max(a.lockT, d.t); if (d.x === "guard") ev("parry", p.x + a.face.x * 0.4, p.y, 0.8); else ev("frost", p.x, p.y, 0.9); return true;
    case "lastcut": { aimAt(d.r + 2); const d0 = dir(); s.chip = 0; s.brkT = a.now + 6; a.lockT = Math.max(a.lockT, 0.35);
      later(0.12, () => { const P = a.hero; if (!P) return; T.sweep(a, P.x, P.y, d.r, base, d0, 1.2); ev("slash", P.x + Math.cos(d0) * 1.2, P.y - 0.4 + Math.sin(d0) * 1.2, d.r * 1.3, d0); ev("quake", P.x + Math.cos(d0) * 2, P.y + Math.sin(d0) * 2, d.r * 0.8); T.say(a, P.x, P.y - 2.6, "ดาบหัก!", "#c9d3dc"); a.events.push({ type: "brk", x: P.x + Math.cos(d0) * 0.6, y: P.y + Math.sin(d0) * 0.6, size: 1, ang: d0 }); });
      return true; }
    case "toss": { aimAt(d.r + 1); const fx = a.face.x, fy = a.face.y, got = new Set(); let x = p.x, y = p.y, lx = null, ly = 0;
      for (let i = 0; i < d.r * 4; i++) { const nx = x + fx * 0.25, ny = y + fy * 0.25; if (!T.walkable(a, nx, ny)) break; x = nx; y = ny; let stop = false;
        for (const m of a.monsters) if (m.hp > 0 && !got.has(m) && Math.hypot(m.x - x, m.y - y) < 0.9) { got.add(m); T.hit(a, m, base, fx, fy); lx = m.x; ly = m.y; if (bossy(T, m)) stop = true; }
        if (stop) break; }
      if (lx !== null) { x = lx; y = ly; }
      a.events.push({ type: "gthrow", x: p.x, y: p.y, size: 1, ang: Math.atan2(y - p.y, x - p.x), o: { len: Math.hypot(x - p.x, y - p.y) * 16 } }); s.pl = { x, y, t: a.now + 6, ok: a.now + 0.4, d: base, r: 2.2, vT: 0 }; return true; }
    case "skyfall": { const t = T.nearest(a, 10), x = t ? t.x : p.x + a.face.x * 5, y = t ? t.y : p.y + a.face.y * 5; s.pl = { x, y, t: a.now + 8.5, ok: a.now + 0.7, d: base * 0.5, r: 3, vT: 0.5 };
      later(0.5, () => { if (!a.hero) return; T.sweep(a, x, y, d.r, base); for (const m of a.monsters) if (m.hp > 0 && !m.pvp && Math.hypot(m.x - x, m.y - y) < d.r) m.cc = Math.max(m.cc || 0, bossy(T, m) ? 0.5 : 1.5); ev("quake", x, y, d.r); ev("blast", x, y, 2); ev("clang", x, y - 0.5, 1.4); T.say(a, x, y - 2.4, "ปักแผ่นดิน!", "#ffb86b"); });
      return true; }
    case "lunge": { const t = T.nearest(a, d.r); if (!t) return true; const q = Math.hypot(t.x - p.x, t.y - p.y) || 1, fx = (t.x - p.x) / q, fy = (t.y - p.y) / q; ev("poof", p.x, p.y);
      for (let i = 0; i < 24 && Math.hypot(t.x - p.x, t.y - p.y) > 1; i++) T.moveBy(a, p, fx * 0.25, fy * 0.25);
      a.face.x = fx; a.face.y = fy; if (t.pzT > a.now) a.ctx.crit = 1; const xf = d.tag === "exec" && t.gpT > a.now ? "kkillx" : d.fx; T.hit(a, t, base, fx, fy); ev(xf || "slash", p.x + fx * 0.4, p.y - 0.4 + fy * 0.4, 2, dir()); return true; }
    case "petal": s.petal = { n: d.n, t: a.now + d.t, d: base, tk: 0 }; ev("blast", p.x, p.y, 1.2); return true;
    case "ramp": { const t = aimAt(d.r + 2); a.lockT = d.n * d.gap + 0.1;
      for (let k = 0; k < d.n; k++) later(0.01 + k * d.gap, () => { const P = a.hero; if (!P) return; const m = t && t.hp > 0 ? t : T.nearest(a, d.r + 1); if (!m || Math.hypot(m.x - P.x, m.y - P.y) > d.r + 1.5) return; const q = Math.hypot(m.x - P.x, m.y - P.y) || 1; T.hit(a, m, base * Math.pow(1.35, k), (m.x - P.x) / q, (m.y - P.y) / q); ev("slash", m.x, m.y - 0.4, 1.6 + k * 0.3, dir() + (k % 2 ? 0.5 : -0.5)); });
      return true; }
    case "exec": { let t = null, bd = d.r + 2; for (const m of a.monsters) { if (!(m.hp > 0) || !(m.dpT > a.now)) continue; const q = Math.hypot(m.x - p.x, m.y - p.y); if (q < bd) { bd = q; t = m; } }
      if (!t) return true; const q = bd || 1, n = t.dp || 1; a.face.x = (t.x - p.x) / q; a.face.y = (t.y - p.y) / q; t.dp = 0; t.dpT = 0;
      if (!bossy(T, t) && t.hp < t.max * 0.25) { T.say(a, t.x, t.y - 2.4, "เส้นตาย!", "#ff8f86"); T.hit(a, t, t.max * 20, a.face.x, a.face.y); } else T.hit(a, t, base * n, a.face.x, a.face.y);
      ev("slash", t.x, t.y - 0.4, 3, dir()); ev("blast", t.x, t.y - 0.3, 1.4); return true; }
    case "cone": { aimAt(d.r + 2); const d0 = dir(); for (let k = 0; k < d.n; k++) later(0.01 + k * d.gap, () => { const P = a.hero; if (!P) return; T.sweep(a, P.x, P.y, d.r, base, d0, 0.6); ev("firestorm", P.x + Math.cos(d0) * 2.2, P.y + Math.sin(d0) * 2.2, 1.8); }); return true; }
    case "firering": { for (let k = 0; k < d.n; k++) later(0.01 + k * d.gap, () => { const P = a.hero; if (!P) return; T.sweep(a, P.x, P.y, d.r, base); ev("slash", P.x, P.y - 0.4, d.r * 1.4, dir() + k * 1.3); });
      a.zones.push({ type: "fire", x: p.x, y: p.y, r: 3, life: 5, max: 5, dps: base * 0.35, tick: 0 }); s.heat = Math.min(100, s.heat + 20); return true; }
    case "statue": { const strong = s.oathAtk > a.now, u = T.addAlly(a, "golem", "อัศวินศิลา", p.x - a.face.x * 1.2, p.y - a.face.y * 1.2, Math.round(T.maxHp(a, p) * 1.5), T.power(a, p) * (strong ? 1 : 0.5), 5, d.t, null); u.big = 1; ev("blast", u.x, u.y, 2); return true; }
    case "shed": { const ox = p.x, oy = p.y; aimAt(9); ev("poof", p.x, p.y); for (let i = 0; i < d.r * 4; i++) T.moveBy(a, p, -a.face.x * 0.25, -a.face.y * 0.25);
      const u = T.addAlly(a, "troop1", "คราบงู", ox, oy, Math.round(T.maxHp(a, p) * 0.4), 0, 0, 2, "shadow"); u.decoy = 1; u.troop = false;
      later(2, () => { if (!a.hero) return; T.sweep(a, ox, oy, 3, base); ev("blast", ox, oy, 3); }); return true; }
    case "purge": { let tot = 0; for (const m of a.monsters) { if (!(m.hp > 0) || !(m.vn > 0) || Math.hypot(m.x - p.x, m.y - p.y) > d.r) continue; const n = m.vn, h0 = m.hp; m.vn = 0; m.vnT = 0; T.hit(a, m, base * n, 0, 0); tot += Math.max(0, h0 - Math.max(0, m.hp)); ev("blast", m.x, m.y - 0.3, 1); }
      if (tot > 0) heal(a, T, Math.min(T.maxHp(a, p) * 0.3, tot * 0.1)); else T.say(a, p.x, p.y - 2.2, "ไม่มีเป้าที่ติดพิษ", "#b9b4d8"); ev("toxic", p.x, p.y, d.r); return true; }
    case "storm": s.storm = { t: a.now + d.t, d: base, r: d.r, tk: 0 }; ev("frost", p.x, p.y, d.r); return true;
    case "blink": { const t = T.nearest(a, d.r); ev("poof", p.x, p.y);
      if (t) { const q = Math.hypot(t.x - p.x, t.y - p.y) || 1, fx = (t.x - p.x) / q, fy = (t.y - p.y) / q, bx = t.x + fx * 0.9, by = t.y + fy * 0.9; if (T.walkable(a, bx, by)) { p.x = bx; p.y = by; a.face.x = -fx; a.face.y = -fy; } else { a.face.x = fx; a.face.y = fy; } T.hit(a, t, base, a.face.x, a.face.y); ev("slash", t.x, t.y - 0.4, 2, dir()); }
      else { let u = null, bd = 2; for (const o of a.allies) { if (o.decoy || !(o.hp > 0)) continue; const q = Math.hypot(o.x - p.x, o.y - p.y); if (q > bd) { bd = q; u = o; } } if (u) { const x = p.x, y = p.y; p.x = u.x; p.y = u.y; u.x = x; u.y = y; } else T.say(a, p.x, p.y - 2.2, "ไม่มีเป้าในระยะ", "#b9b4d8"); }
      ev("dark", p.x, p.y, 1); return true; }
    case "lthrust": { aimAt(d.r + 1); const fx = a.face.x, fy = a.face.y;
      for (const m of a.monsters) { if (!(m.hp > 0)) continue; const dx = m.x - p.x, dy = m.y - p.y, pr = dx * fx + dy * fy, pp = Math.abs(dx * fy - dy * fx); if (pr > -0.3 && pr < d.r + 0.5 && pp < 0.9) T.hit(a, m, base, fx, fy); }
      a.events.push({ type: "lbeam", x: p.x + fx * 0.4, y: p.y - 0.4 + fy * 0.4, size: 1, ang: dir(), o: { len: d.r * 16 } }); return true; }
    case "lstrike": { const L = a.monsters.filter(m => m.hp > 0 && Math.hypot(m.x - p.x, m.y - p.y) < d.r).sort((u, v) => Math.hypot(u.x - p.x, u.y - p.y) - Math.hypot(v.x - p.x, v.y - p.y)).slice(0, d.n);
      if (!L.length) { T.say(a, p.x, p.y - 2.2, "ไม่มีเป้าในระยะ", "#b9b4d8"); return true; }
      L.forEach((m, i) => later(0.02 + i * 0.1, () => { if (!a.hero || !(m.hp > 0)) return; T.hit(a, m, base, 0, 0); if (!m.pvp) m.cc = Math.max(m.cc || 0, bossy(T, m) ? 0.2 : 0.5); ev("lbolt", m.x, m.y, 1); })); return true; }
    case "lstorm": { s.fm = key; s.fT = a.now + d.t; s.lst = { t: a.now + d.t, tk: 0.2, d: base, r: d.r }; s.lc = 100; ev("lbolt", p.x, p.y, 1.4); T.say(a, p.x, p.y - 2.6, "ราชาแห่งพายุ!", "#a8b4ff"); return true; }
    case "kbreath": { aimAt(d.r); const an = dir();
      for (const m of a.monsters) { if (!(m.hp > 0)) continue; const dx = m.x - p.x, dy = m.y - p.y, q = Math.hypot(dx, dy); if (q > d.r + 0.4) continue; let da = Math.abs(Math.atan2(dy, dx) - an); if (da > Math.PI) da = 2 * Math.PI - da; if (q < 0.8 || da < 0.6) T.hit(a, m, base, dx / (q || 1), dy / (q || 1)); }
      ev("kbreath", p.x + a.face.x * 0.3, p.y - 0.4, d.r, an); return true; }
    case "kroar": { s.kw = Math.min(100, (s.kw || 0) + 20); s.kwT = a.now + 4; ev("kroar", p.x, p.y, 1); T.say(a, p.x, p.y - 2.6, "คำรามมังกร!", "#ff9a3a");
      for (const m of a.monsters) { if (!(m.hp > 0) || Math.hypot(m.x - p.x, m.y - p.y) > d.r) continue; T.hit(a, m, base, 0, 0); if (!m.pvp) { m.slow = Math.max(m.slow || 0, 3); m.fearT = a.now + 4; } } return true; }
    case "kwrath": { const t = T.nearest(a, 7), x = t ? t.x : p.x + a.face.x * 3, y = t ? t.y : p.y + a.face.y * 3, mul = 1 + Math.min(100, s.kw || 0) / 100; s.kw = 0; a.lockT = 0.3;
      ev("kdragon", x, y, 1); T.say(a, p.x, p.y - 2.6, "โทสะคามิช!", "#ff9a3a");
      later(0.35, () => { if (!a.hero) return; T.sweep(a, x, y, d.r, base * mul); }); return true; }
    case "abeam": { aimAt(d.r + 1); const fx = a.face.x, fy = a.face.y;
      for (const m of a.monsters) { if (!(m.hp > 0)) continue; const dx = m.x - p.x, dy = m.y - p.y, pr = dx * fx + dy * fy, pp = Math.abs(dx * fy - dy * fx); if (pr > -0.3 && pr < d.r + 0.5 && pp < 0.95) T.hit(a, m, base, fx, fy); }
      a.events.push({ type: "abeam", x: p.x + fx * 0.4, y: p.y - 0.4 + fy * 0.4, size: 1, ang: dir(), o: { len: d.r * 16 } }); return true; }
    case "awing": { ev("awing", p.x, p.y, 1); a.lockT = Math.max(a.lockT, 0.2);
      for (const m of a.monsters) { if (!(m.hp > 0)) continue; const dx = m.x - p.x, dy = m.y - p.y, q = Math.hypot(dx, dy); if (q > d.r) continue; T.hit(a, m, base, dx / (q || 1), dy / (q || 1)); if (!m.pvp) m.slow = Math.max(m.slow || 0, 2); } return true; }
    case "adoom": { const L = a.monsters.filter(m => m.hp > 0 && !m.pyl && Math.hypot(m.x - p.x, m.y - p.y) < d.r).map(m => [m, m.amT > a.now ? m.am || 0 : 0]); a.lockT = Math.max(a.lockT, 0.35);
      ev("adoom", p.x, p.y, 1); T.say(a, p.x, p.y - 2.6, "ราชาแห่งการทำลาย!", "#d04cff");
      for (const [m, n] of L) { m.am = 0; m.amT = 0; }
      L.forEach(([m, n], i) => later(0.3 + i * 0.04, () => { if (!a.hero || !(m.hp > 0)) return; T.hit(a, m, base * (1 + 0.5 * n), 0, 0); ev("apill", m.x, m.y, n >= 5 ? 1.2 : 1); })); return true; }
    case "snowstep": { const t = T.nearest(a, d.r); ev("frostblink", p.x, p.y, 1); if (!t) return true;
      const q = Math.hypot(t.x - p.x, t.y - p.y) || 1, fx = (t.x - p.x) / q, fy = (t.y - p.y) / q, bx = t.x + fx * 0.9, by = t.y + fy * 0.9;
      if (T.walkable(a, bx, by)) { p.x = bx; p.y = by; a.face.x = -fx; a.face.y = -fy; } else { a.face.x = fx; a.face.y = fy; }
      if (formOn(a, key) || (s.esT > a.now && s.es >= 5)) a.ctx.crit = 1; ev("frostblink", p.x, p.y, 1); T.hit(a, t, base, a.face.x, a.face.y); ev("icecut", t.x - a.face.x * 0.3, t.y - 0.4, 2, dir()); return true; }
    case "twinone": { s.fm = key; s.fT = a.now + d.t; a.lockT = 0.35; ev("dxburst", p.x, p.y, 1); T.say(a, p.x, p.y - 2.6, "สองเป็นหนึ่ง!", "#ff4a5a");
      later(0.18, () => { if (!a.hero) return; const c0 = a.ctx; a.ctx = { ...c0, ech: 1 }; T.sweep(a, a.hero.x, a.hero.y, d.r, base); a.ctx = c0; }); return true; }
    case "pounce": { let t = null, bv = 9; for (const m of a.monsters) { if (!(m.hp > 0) || m.pyl || Math.hypot(m.x - p.x, m.y - p.y) > d.r) continue; const v = m.hp / (m.max || 1); if (v < bv) { bv = v; t = m; } }
      if (!t) return true; const q = Math.hypot(t.x - p.x, t.y - p.y) || 1, fx = (t.x - p.x) / q, fy = (t.y - p.y) / q, n = Math.max(1, Math.ceil((q - 0.9) / 0.25)); ev("poof", p.x, p.y);
      for (let i = 0; i < n && Math.hypot(t.x - p.x, t.y - p.y) > 1; i++) T.moveBy(a, p, fx * 0.25, fy * 0.25);
      a.face.x = fx; a.face.y = fy; T.hit(a, t, base, fx, fy); ev("bslash", p.x + fx * 0.4, p.y - 0.4 + fy * 0.4, 2.2, dir()); if (t.hp <= 0) { s.pkill = 1; T.say(a, p.x, p.y - 2.4, "ล่าต่อ!", "#ff5a6a"); } return true; }
    case "dark": s.dark = { x: p.x, y: p.y, r: d.r, t: a.now + d.t, tk: 0 }; s.silent = true; ev("dark", p.x, p.y, d.r); return true;
  }
  return false;
}
// ดาเมจที่กำลังจะลงเป้า: คืนดาเมจใหม่ · crit = ติดคริไปแล้วหรือยัง
export function ssHit(a, m, dmg, cx, crit, T) {
  const key = ssKey(a); if (!key || !mine(a)) return dmg; const s = st(a), p = a.hero, tag = cx && cx.ss, now = a.now;
  if (m.shT > now) dmg = Math.round(dmg * (1 + (m.shK || 0)));
  if (s.rage > now) dmg *= 2;
  if (tag === "bleed" && !m.pvp && !m.pyl) { m.bleed = 3; m.bleedD = Math.max(1, Math.round(dmg * 0.1)); }
  if (key[0] === "s" && cx && cx.w && T.dual(a) && !m.pyl) { const e = dmg * 0.4, x = m; a.seq.push({ t: 0.07, cx: null, f: () => { if (!a.hero || !(x.hp > 0)) return; a.proc = true; T.hit(a, x, e, 0, 0); a.proc = false; a.events.push({ type: "dslash", x: x.x - 0.5, y: x.y - 0.4, size: 1.4, ang: now * 9 % 6.28 }); } }); }   // ดาบสั้นสองมือ: มืออีกข้างฟันซ้ำ
  switch (key) {
    case "v2":
      if (!a.proc && !m.pyl) {
        const sk = cx && cx.w, fm = formOn(a, key);
        const zap = (m0, e, n, r) => { const got = new Set([m0]); let from = m0; for (let i = 0; i < n; i++) { let b = null, bd = r; for (const o of a.monsters) if (o.hp > 0 && !got.has(o) && !o.pyl) { const q = Math.hypot(o.x - from.x, o.y - from.y); if (q < bd) { bd = q; b = o; } } if (!b) break; got.add(b); const f = from, t = b;
          a.events.push({ type: "lchain", x: f.x, y: f.y - 0.6, size: 1, ang: Math.atan2(t.y - f.y, t.x - f.x), o: { len: bd * 16 } }); a.seq.push({ t: 0.05 * (i + 1), cx: null, f: () => { if (!a.hero || !(t.hp > 0)) return; a.proc = true; T.hit(a, t, e, 0, 0); a.proc = false; } }); from = b; } };
        if (!(s.lcH > now)) { s.lcH = now + 0.1; s.lc = Math.min(100, (s.lc || 0) + (sk ? (tag === "bolt" ? 10 : 4) : 6)); } s.lcT = now + 3;
        if (sk && !cx.oc) { cx.oc = 1; if (fm || s.lc >= 100) { cx.ocOn = 1; if (!fm) { s.lc = 0; T.say(a, p.x, p.y - 2.4, "อัสนีเต็มพิกัด!", "#a8b4ff"); } a.events.push({ type: "lbolt", x: m.x, y: m.y, size: 1.2 }); } }
        if (sk && cx.ocOn) { dmg *= 1.5; zap(m, dmg * 0.5, 3, 5); }
        else if (sk && tag === "bolt") zap(m, dmg * 0.4, 2, 4);
        else if (!sk && s.lc >= 50) zap(m, dmg * 0.3, 1, 4);
      }
      break;
    case "s0":
      if (!m.pvp && !m.pyl) {
        const boss = bossy(T, m), fm = formOn(a, key), para = t => { if (boss && m.pzI > now) return; m.cc = Math.max(m.cc || 0, boss ? Math.min(t, 0.3) : t); m.pzT = now + (boss ? Math.min(t, 0.3) : t); if (boss) m.pzI = now + 3; if (!(m.biteT > now)) { m.biteT = now + 0.25; a.events.push({ type: t >= 1 ? "bite" : "toxic", x: m.x, y: m.y, size: t >= 1 ? 1 : 0.6 }); } };
        if (m.pzT > now) dmg *= 1.2;
        if (cx && cx.w) { m.bleed = 3; m.bleedD = Math.max(1, Math.round(dmg * 0.1 * (fm ? 2 : 1))); }
        if (tag === "fang" || (fm && cx && cx.w && tag !== "fog")) { if (fm) para(1.2); else if (!cx.vd && s.vd >= 1) { s.vd--; cx.vd = 1; } if (cx.vd) para(1.2); }
        else if (tag === "fog") { if (m.bleed > 0) para(1); }
        else if (!(cx && cx.w) && a.rand() < 0.1) para(0.5);
      }
      break;
    case "s1":
      if (!m.pvp && !m.pyl) {
        const arm = armored(T, m), brk = m.gpT > now, sk = cx && cx.w;
        if (arm) dmg *= 1.3;
        if (tag === "exec" && brk) { dmg *= 1.8; T.say(a, m.x, m.y - 2.4, "ปลิดอัศวิน!", "#ffb86b"); }
        if (tag === "strap") m.slow = Math.max(m.slow || 0, 3);
        if (sk && !brk && (tag === "gap" || tag === "slip" || tag === "strap" || tag === "exec")) {
          if (!(m.gpE > now)) m.gp = 0; m.gpE = now + 6; m.gp = tag === "exec" ? 3 : (m.gp || 0) + (tag === "gap" && arm ? 2 : 1);
          if (m.gp >= 3) { m.gp = 0; m.gpT = now + 5; m.shT = now + 5; m.shK = 0.3; T.say(a, m.x, m.y - 2.4, "เกราะแตก!", "#ffb86b"); a.events.push({ type: "armbrk", x: m.x, y: m.y, size: 1 }); }
          else a.events.push({ type: "clang", x: m.x, y: m.y, size: 0.45 });
        }
      }
      break;
    case "s2":
      if (!m.pyl) {
        const fm = formOn(a, key), sk = cx && cx.w, up = n => { s.es = Math.min(5, (now > s.esT ? 0 : s.es || 0) + n); s.esT = now + 2.5; };
        if (!(s.esH > now)) { s.esH = now + 0.2; up(tag === "ice" && sk && !(cx.esI) ? 2 : 1); if (tag === "ice" && sk) cx.esI = 1; }
        if (fm && sk && m.icT > now && !crit) dmg *= T.M(a, p).critMul;
        if (sk && (tag === "ice" || fm || s.es >= 5) && !m.pvp) { m.slow = Math.max(m.slow || 0, 2); m.icT = now + 2; }
      }
      break;
    case "s3":
      if (!m.pyl) {
        const fm = formOn(a, key), sk = cx && cx.w;
        if (now > s.rsT) s.rs = 0;
        if (!(s.rsH > now)) { s.rsH = now + (sk ? 0.12 : 0.4); s.rs = Math.min(6, (s.rs || 0) + (sk && tag === "twin" ? 2 : 1)); s.rsT = now + 4; }
        if (tag === "burn" && !m.pvp) { m.bleed = 3; m.bleedD = Math.max(1, Math.round(dmg * 0.15)); m.dbT = now + 3; }
        if (sk && !a.proc && (fm || cx.ech || s.rs >= 6)) {
          if (!fm && !cx.ech) { s.rs = 0; T.say(a, p.x, p.y - 2.4, "เงามีดปีศาจ!", "#ff4a5a"); } cx.ech = 1;
          const e = dmg * 0.6, x = m; a.seq.push({ t: 0.12, cx: null, f: () => { if (!a.hero || !(x.hp > 0)) return; a.proc = true; T.hit(a, x, e, 0, 0); a.proc = false; a.events.push({ type: "dxecho", x: x.x, y: x.y, size: 1 }); } });
        }
      }
      break;
    case "s4":
      if (!m.pvp && !m.pyl) {
        if (m.bleed > 0 && !(s.fzH > now)) { s.fzH = now + 0.15; s.fz = Math.min(100, s.fz + 3); }
        if (tag === "cut") { m.bl = Math.min(3, (m.bleed > 0 ? m.bl || 0 : 0) + 1); m.bleed = 4; m.bleedD = Math.max(1, Math.round(dmg * 0.08 * m.bl)); }
        if (tag === "rip") { const n = m.bleed > 0 ? m.bl || 1 : 0; if (n) { dmg *= n; m.bl = 0; m.bleed = 0; a.events.push({ type: "blast", x: m.x, y: m.y - 0.3, size: 0.6 + n * 0.3 }); T.say(a, m.x, m.y - 2.4, `ฉีก ×${n}`, "#ff5a6a"); } s.fz = Math.min(100, s.fz + 15); }
      }
      break;
    case "v0": {
      const brk = s.brkT > now, gain = () => { if (brk || s.chip >= 5) return; s.chip++; T.say(a, p.x, p.y - 2.2, `บิ่น ${s.chip}`, "#c9d3dc"); a.events.push({ type: "clang", x: (p.x + m.x) / 2, y: (p.y + m.y) / 2, size: 0.7 }); };
      if (brk && !(cx && cx.w)) dmg *= 0.6;
      if ((tag === "chip1" || tag === "bleed") && !m.pvp && !m.pyl) { m.bleed = 3; m.bleedD = Math.max(1, Math.round(dmg * 0.1 * (1 + 0.1 * s.chip))); }
      if (tag === "bash") { if (!m.pvp) { m.shT = now + 4; m.shK = 0.15; } if (!cx.chip) { cx.chip = 1; gain(); } }
      else if ((bossy(T, m) || m.elite || m.mech) && !(s.chH > now)) { s.chH = now + 1.5; gain(); }
      break; }
    case "v1": if (s.pl && !(cx && cx.w)) dmg *= 0.6; break;
    case "v3":
      if (!m.pyl) {
        const sk = cx && cx.w;
        if (!(s.kwH > now)) { s.kwH = now + 0.1; s.kw = Math.min(100, (s.kw || 0) + (sk ? (tag === "fang" ? 14 : 8) : 3)); } s.kwT = now + 4;
        dmg *= 1 + Math.min(100, s.kw || 0) / 500;
        if (tag === "fire" && !m.pvp) { m.bleed = 3; m.bleedD = Math.max(1, Math.round(dmg * 0.12)); m.kbT = now + 3; }
      }
      break;
    case "v4":
      if (!m.pyl) {
        const sk = cx && cx.w, live = m.amT > now ? m.am || 0 : 0;
        dmg *= 1 + 0.06 * live; if (live) m.amT = now + 6;
        if (sk && (tag === "amark" || tag === "amark2" || tag === "aburn")) { const n = Math.min(5, live + (tag === "amark2" ? 2 : 1)); m.am = n; m.amT = now + 6; if (n >= 5 && live < 5) { T.say(a, m.x, m.y - 2.4, "ตราทำลายครบ!", "#d04cff"); a.events.push({ type: "apill", x: m.x, y: m.y, size: 0.6 }); } }
        if (!m.pvp && (tag === "aburn" || (m.amT > now && m.am >= 5))) { m.bleed = 3; m.bleedD = Math.max(1, Math.round(dmg * 0.1)); m.abT = now + 3; }
      }
      break;
    case "L01":
      if (!(s.hT > now)) { s.hT = now + 0.12; s.heat = Math.min(100, s.heat + 5); }
      if (tag === "detonate" && m.dot && !m.pvp) { const x = m.dot.d * Math.max(1, m.dot.t) * 2; m.dot = null; dmg += x; a.events.push({ type: "firestorm", x: m.x, y: m.y, size: 1.6 }); T.say(a, m.x, m.y - 2.3, "จุดระเบิด!", "#ff8a3c"); }
      break;
    case "L02": if (tag === "exit") heal(a, T, T.maxHp(a, p) * 0.03); break;
    case "L03": s.hitAt = now; break;
    case "L04":
      if (!m.pvp && !m.pyl) { const add = tag === "vn3" ? 3 : 1; m.vn = Math.min(10, (m.vnT > now ? m.vn || 0 : 0) + add); m.vnT = now + 8; m.slow = Math.max(m.slow || 0, 0.5 + m.vn * 0.1); dmg *= 1 + 0.03 * m.vn;
        if (tag === "coil" && m.vn >= 5) m.cc = Math.max(m.cc || 0, 3 * (bossy(T, m) ? 0.4 : 1)); }
      break;
    case "L05":
      if (!m.pvp && !m.pyl) {
        const fz = m.frozen > 0;
        if (fz && (tag === "shatter" || (formOn(a, key) && !(cx && cx.w)))) { dmg *= tag === "shatter" ? 3 : 2; m.frozen = 0; a.events.push({ type: "frost", x: m.x, y: m.y, size: 1.6 }); T.say(a, m.x, m.y - 2.3, "ทลาย!", "#bfeaff");
          a.proc = true; for (const o of a.monsters) if (o !== m && o.hp > 0 && Math.hypot(o.x - m.x, o.y - m.y) < 2.2) T.hit(a, o, dmg * 0.4, 0, 0); a.proc = false; }
        else if (!fz && !(m.coldT > now)) { m.coldT = now + 0.1; m.cold = (m.cold || 0) + (tag === "cold2" ? 2 : tag === "cold3" ? 3 : 1); if (m.cold >= 5) { m.cold = 0; T.freeze(m, 1.5); a.events.push({ type: "frost", x: m.x, y: m.y, size: 1 }); } }
      }
      break;
    case "L06":
      if (s.silent) { s.silent = false; s.q = 0; if (!crit) dmg *= T.M(a, p).critMul; T.say(a, m.x, m.y - 2.4, "จากความเงียบ!", "#b9a8ff"); }
      break;
  }
  return Math.max(1, Math.round(dmg));
}
// ฟันปกติหนึ่งครั้ง (pw = แรงฟัน, dir = ทิศ) · shot(ang, dmg, range) ยิงคลื่นทะลุ
export function ssBasic(a, pw, dir, T, shot) {
  const key = ssKey(a); if (!key) return; const s = st(a), p = a.hero;
  if (key === "L01" && formOn(a, key)) shot(dir, pw * 0.6, 6, "burn");
  else if (key === "L03") s.swAt = a.now;
}
export function ssKill(a, m, T) {
  const key = ssKey(a);
  if (key === "s4") { const s = st(a); s.fz = Math.min(100, s.fz + 15); if (formOn(a, key) && (s.fExt || 0) < 4) { s.fExt = (s.fExt || 0) + 1; s.fT += 1; } }
  if (key !== "L06") return; const s = st(a), cx = a.ctx;
  if (a.buff.stealth > 0 || s.wasSilent > a.now) a.buff.stealth = Math.max(a.buff.stealth || 0, 1.5);
  if (cx && cx.ss === "thread" && (cx.extra || 0) < 4) { cx.extra = (cx.extra || 0) + 1; const base = cx.base || 0; a.seq.push({ t: 0.1, cx, f: () => { const P = a.hero, t = P && T.nearest(a, 7); if (!t) return; const q = Math.hypot(t.x - P.x, t.y - P.y) || 1; T.hit(a, t, base, (t.x - P.x) / q, (t.y - P.y) / q); a.events.push({ type: "slash", x: t.x, y: t.y - 0.4, size: 2, ang: 0.6 }); } }); }
}
// ดาเมจที่ผู้กล้ากำลังจะรับ · คืนดาเมจใหม่ (0 = ไม่โดน)
export function ssHurt(a, m, dmg, T) {
  const key = ssKey(a); if (!key) return dmg; const s = st(a), p = a.hero, now = a.now, live = m && m.id !== undefined && m.hp > 0;
  const counter = (pw, crit) => { if (!live) return; const q = Math.hypot(m.x - p.x, m.y - p.y) || 1; if (q > 4) return; const c0 = a.ctx; a.ctx = { id: ++a.castN, w: 1, crit }; T.hit(a, m, pw, (m.x - p.x) / q, (m.y - p.y) / q); a.ctx = c0; a.events.push({ type: "slash", x: m.x, y: m.y - 0.4, size: 1.8, ang: Math.atan2(m.y - p.y, m.x - p.x) }); };
  if (key === "v0" && s.veil > now) { s.veil = 0; T.say(a, p.x, p.y - 1.8, "รับดาบ!", "#c9d3dc"); if (!(s.brkT > now) && s.chip < 5) s.chip++; a.events.push({ type: "clang", x: p.x + a.face.x * 0.6, y: p.y + a.face.y * 0.6, size: 1.1 }); counter(s.veilD || T.power(a, p), 0); return 0; }
  if (m && m.fearT > now) dmg = Math.round(dmg * 0.75);                          // ความกลัวมังกร
  if (key === "v3" && dmg > 0 && !(s.kwHurt > now)) { s.kwHurt = now + 0.5; s.kw = Math.min(100, (s.kw || 0) + 10); s.kwT = now + 4; }
  if (key === "L02") {
    if (s.immT > now) return 0;
    if (s.standT > now) s.standAcc = (s.standAcc || 0) + dmg;
    if (dmg >= p.hp && spOpen(a.bag) && !(s.gateCd > now)) { s.gateCd = now + 120; s.immT = now + 3; s.rage = now + 11; p.hp = 1; T.say(a, p.x, p.y - 2.4, "ประตูที่ไม่ยอมปิด!", "#ff5a6a"); a.events.push({ type: "levelup", x: p.x, y: p.y }); return 0; }
  }
  return dmg;
}
// ตัวคูณของผู้กล้า (เรียกจาก M)
export function ssMods(a, m) {
  const key = a.hero && a.ss ? ssKey(a) : null; if (!key) return; const s = a.ss;
  if (key === "v1" && s.pl) m.atkSpd *= 1.4;
  if (key === "L03" && s.oathAtk > a.now) m.atk *= 1.25;
  if (key === "L05" && formOn(a, key)) m.speed *= 1.4;
  if (key === "s2") { const f = formOn(a, key) ? 5 : s.esT > a.now ? s.es || 0 : 0; if (f) { m.speed *= 1 + 0.05 * f; m.atkSpd *= 1 + 0.05 * f; } }
  if (key === "s4") { const f = formOn(a, key) ? 100 : s.fz; if (f >= 100) { m.atkSpd *= 1.3; if (!formOn(a, key)) m.taken *= 1.1; } else if (f >= 50) m.atkSpd *= 1.15; }
}
// ทุกเฟรม · คืนเลขท่าที่ต้องปล่อยเอง (ชาร์จครบ) หรือ 0 · cds = คูลดาวน์ของชุดนี้
export function ssTick(a, dt, cds, T) {
  const key = ssKey(a), s = a.ss; if (!s) return 0; const p = a.hero, now = a.now; let auto = 0;
  if (!key) { s.chg = null; return 0; }
  if (s.chg) { s.chg.t += dt; a.lockT = Math.max(a.lockT, 0.12); a.calm = 0; const lim = s.chg.hold || 1.6; if (s.chg.t >= lim) auto = s.chg.j; if (key !== "v1" || s.chg.t > lim + 0.3) s.chg = null; }
  if (key === "v0" && s.brkT && now >= s.brkT) { s.brkT = 0; T.say(a, p.x, p.y - 2.2, "ซ่อมดาบแล้ว", "#c9d3dc"); }
  if (s.pl) { const q = s.pl; if (key !== "v1") s.pl = null;
    else if (Math.hypot(p.x - q.x, p.y - q.y) < 1.4 && now > q.ok) { s.pl = null; const c0 = a.ctx; a.ctx = { id: ++a.castN, w: 1 }; T.sweep(a, q.x, q.y, q.r, q.d); a.ctx = c0; a.events.push({ type: "quake", x: q.x, y: q.y, size: q.r }); a.events.push({ type: "clang", x: q.x, y: q.y - 0.4, size: 1 }); T.say(a, p.x, p.y - 2.2, "ถอนดาบ!", "#ffb86b"); }
    else if (now >= q.t) { s.pl = null; T.say(a, p.x, p.y - 2.2, "ดาบกลับมือ", "#ffb86b"); }
  }
  if (key === "s0" && s.vd < 3) { s.vdT += dt; if (s.vdT >= 4) { s.vdT = 0; s.vd++; } }
  if (key === "s2" && s.es && now > s.esT && !formOn(a, key)) s.es = 0;
  if (key === "s4") { if (!formOn(a, key)) { if (s.fExt) s.fExt = 0; if (a.calm > 3 && s.fz > 0) s.fz = Math.max(0, s.fz - 5 * dt); } }
  if (key === "v3" && s.kw > 0 && now > s.kwT) s.kw = Math.max(0, s.kw - 5 * dt);
  if (key === "v2" && s.lc > 0 && now > s.lcT && !formOn(a, key)) s.lc = Math.max(0, s.lc - 8 * dt);
  if (s.lst) { const q = s.lst; if (key !== "v2" || now > q.t) s.lst = null; else { q.tk -= dt; if (q.tk <= 0) { q.tk = 0.6; const L = a.monsters.filter(m => m.hp > 0 && !m.pyl && Math.hypot(m.x - p.x, m.y - p.y) < q.r); if (L.length) { const m = L[Math.floor(a.rand() * L.length)], c0 = a.ctx; a.ctx = { id: ++a.castN, w: 1 }; T.hit(a, m, q.d, 0, 0); a.ctx = c0; a.events.push({ type: "lbolt", x: m.x, y: m.y, size: 1 }); } } } }
  if (s.petal) { const q = s.petal; q.tk -= dt; if (q.tk <= 0) { q.tk = 0.22; const m = T.nearest(a, 2.3); if (m) { q.n--; const c0 = a.ctx; a.ctx = null; T.hit(a, m, q.d, 0, 0); a.ctx = c0; a.events.push({ type: "slash", x: m.x, y: m.y - 0.4, size: 1.2, ang: now * 7 }); } } if (q.n <= 0 || now > q.t) s.petal = null; }
  if (key === "L01") { if (!formOn(a, key) && a.calm > 4 && s.heat > 0) s.heat = Math.max(0, s.heat - 3 * dt); if (s.fm === key && s.fT > 0 && s.fT <= now && s.fEnd) { const d = s.fEnd; s.fEnd = 0; s.heat = 0; T.sweep(a, p.x, p.y, 4, d); a.events.push({ type: "firestorm", x: p.x, y: p.y, size: 4 }); T.say(a, p.x, p.y - 2.4, "ดาวตกเพลิง!", "#ff8a3c"); } }
  if (key === "L02" && s.standT && now >= s.standT) { const mh = T.maxHp(a, p), g = Math.min(mh * 0.3, s.standAcc || 0); s.standT = 0; s.standAcc = 0; if (g > 0) { a.shield = g; a.shieldT = now + 8; T.say(a, p.x, p.y - 2.2, "โล่จากบาดแผล", "#9fd0ff"); } }
  if (key === "L03" && s.oath) {
    const o = s.oath; let brk = false;
    if (o.k === "back") brk = Math.hypot(p.x - o.x, p.y - o.y) > 4; else if (o.k === "dash") brk = a.dashT > 0; else if (o.k === "miss") brk = s.swAt > 0 && now - s.swAt > 0.35 && !(s.hitAt >= s.swAt);
    if (o.k === "miss" && s.swAt > 0 && now - s.swAt > 0.35) s.swAt = 0;
    if (brk) { s.oath = null; T.say(a, p.x, p.y - 2.4, "ผิดคำสาบาน", "#b9b4d8"); }
    else if (now >= o.t) { s.oath = null; T.say(a, p.x, p.y - 2.4, "รักษาคำสาบาน!", "#ffe27a"); a.events.push({ type: "levelup", x: p.x, y: p.y });
      if (o.k === "back") s.oathAtk = now + 10; else if (o.k === "dash") heal(a, T, T.maxHp(a, p) * 0.2); else for (let i = 0; i < 4; i++) cds[i] = 0; }
  }
  if (s.storm) { const q = s.storm; q.tk -= dt; if (q.tk <= 0) { q.tk = 1; const c0 = a.ctx; a.ctx = null; for (const m of a.monsters) if (m.hp > 0 && Math.hypot(m.x - p.x, m.y - p.y) < q.r) { m.slow = Math.max(m.slow || 0, 1.2); T.hit(a, m, q.d, 0, 0); } a.ctx = c0; a.events.push({ type: "frost", x: p.x, y: p.y, size: q.r }); } if (now > q.t) s.storm = null; }
  if (key === "L05" && formOn(a, key)) { const d = a.dashT > 0; if (d && !s.wasDash) { const x = p.x, y = p.y, pw = T.power(a, p) * 0.8; a.seq.push({ t: 0.4, cx: { id: ++a.castN, w: 1, ss: "cold3" }, f: () => { if (!a.hero) return; T.sweep(a, x, y, 2.5, pw); a.events.push({ type: "frost", x, y, size: 2.5 }); } }); } s.wasDash = d; }
  if (key === "L06") {
    const chased = a.monsters.some(m => m.hp > 0 && !m.pvp && m.alert > 0 && Math.hypot(m.x - p.x, m.y - p.y) < 9);
    if (s.dark) { const q = s.dark, inz = Math.hypot(p.x - q.x, p.y - q.y) < q.r; for (const m of a.monsters) if (m.hp > 0 && !m.pvp && !T.boss(m) && Math.hypot(m.x - q.x, m.y - q.y) < q.r) m.alert = 0; q.tk -= dt; if (inz && q.tk <= 0) { q.tk = 1; s.silent = true; } if (now > q.t) s.dark = null; }
    else if (chased) { s.q = 0; } else if (!s.silent) { s.q += dt; if (s.q >= 2) { s.silent = true; T.say(a, p.x, p.y - 2.2, "เงียบ", "#b9a8ff"); } }
    if (s.silent) s.wasSilent = now + 0.4;
  }
  return auto;
}
