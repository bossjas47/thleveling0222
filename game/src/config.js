// ค่าคงที่ของเกมทั้งหมดอยู่ที่นี่ ปรับสมดุลได้จากไฟล์เดียว
import { CRAFT_RANK, craftAffixes } from "./gear.js";
import { elSync } from "./blade.js";
export const CFG = {
  SEED: 20261208,
  N: 960,
  SEA: 0.45,
  DAY: 1440,              // นาทีในเกมต่อวัน (1 นาทีในเกม = 1 วินาทีจริงที่ความเร็ว 1×)
  DAYS_PER_SEASON: 2,     // 1 ปี = 8 วันในเกม
  WALK: 0.5,              // ช่องต่อนาทีในเกม (30 ช่องต่อชั่วโมง) · เดินตามคำสั่งผู้เล่นเร็วกว่านี้ 1.8 เท่า
  START_POP: 8,
  START_FOOD: 80,
  START_WOOD: 30,
  CAPITAL_CAP: 10,
  HOUSE_CAP: 4,
  HOUSE_WOOD: 10,
  HOUSE_WORK: 240,
  FARM_WOOD: 5,
  FARM_SESSION: 120,
  FARM_YIELD: 16,
  FORAGE_WORK: 90,
  FORAGE_YIELD: 5,
  WOOD_WORK: 90,
  WOOD_YIELD: 8,
  FOREST_HP: 5,
  ADULT_AGE: 14,
  OLD_AGE: 50,
  MEAL_EVERY: 480,
  PREGNANCY_DAYS: 3,
  TERRITORY: 28,          // รัศมีเขตแดนรอบเมืองหลวง (ช่อง)
  STORE_RADIUS: 12,       // โกดังขยายเขตแดนรอบตัวเอง
};

// สิ่งก่อสร้างที่สั่งสร้างได้
export const BUILD = {
  house: { name: "บ้าน",   wood: 10, work: 240, desc: "รองรับประชากรเพิ่ม 4 คน" },
  farm:  { name: "ไร่",    wood: 5,  work: 60,  desc: "ปลูกพืชได้ทุกฤดูยกเว้นหน้าหนาว" },
  store: { name: "โกดัง",  wood: 20, work: 300, desc: "จุดส่งของใกล้แหล่งทรัพยากร และขยายเขตแดน" },
  camp:  { name: "ค่ายประจำสาย", wood: 40, work: 480, desc: "ผลิตหน่วยพิเศษของสาย ใช้ป้องกันเมืองและยกทัพไปตีประเทศอื่น" },
  quarry: { name: "เหมืองหิน", wood: 20, work: 300, desc: "ได้หิน 1 ก้อนต่อชั่วโมง" },
  mine:   { name: "เหมืองเหล็ก", wood: 30, stone: 10, work: 420, desc: "ได้เหล็ก 1 ก้อนทุก 2 ชั่วโมง ต้องอยู่ติดภูเขา" },
  market: { name: "ตลาด", wood: 30, stone: 10, work: 360, desc: "เปิดการซื้อขายกับตลาดกลางและร้านผู้กล้า ค่าดูแล 3 ทองต่อวัน" },
  smith:  { name: "โรงตีเหล็ก", wood: 30, stone: 20, work: 420, desc: "แปรรูปเหล็กเป็นเครื่องมือและอาวุธ ค่าดูแล 3 ทองต่อวัน" },
  healer: { name: "กระท่อมหมอ", wood: 25, work: 300, desc: "ผลิตยาจากอาหาร 3 และสมุนไพรพิษ 1" },
  well:   { name: "บ่อน้ำ", wood: 10, stone: 5, work: 180, desc: "น้ำสำหรับ 20 คน ขาดน้ำแล้วคนไม่มีความสุขและป่วยง่าย" },
  wall:   { name: "กำแพง", wood: 0, stone: 40, work: 480, rank: 1, desc: "ลดของที่ถูกปล้นและความเสียหายตอนถูกล้อมเมืองลงครึ่งหนึ่ง รับการโจมตีแทนอาคารอื่น" },
  bakery: { name: "โรงอบขนมปัง", wood: 25, stone: 10, work: 300, rank: 1, desc: "อบอาหาร 3 กับไม้ 1 เป็นขนมปัง 2 ก้อน ขนมปัง 1 ก้อนอิ่มเท่าอาหาร 2 และคนมีความสุขขึ้น" },
  academy: { name: "สำนักปราชญ์", wood: 40, stone: 30, work: 480, rank: 1, desc: "มีคนประจำจึงได้แต้มวิจัย ใช้ปลดล็อกวิทยาการ" },
  wonder: { name: "มหาวิหาร", wood: 300, stone: 300, gold: 400, work: 9000, rank: 3, tech: "philosophy", desc: "สิ่งมหัศจรรย์ สร้างเสร็จแล้วจารึกชื่อลงทำเนียบผู้ยิ่งใหญ่ (โลกไม่รีเซ็ต)" },
  tower:  { name: "หอคอยป้องกัน", wood: 40, stone: 40, work: 600, rank: 1, desc: "ยิงผู้บุกรุกและกองทัพศัตรูในระยะ 7 ช่อง ชั่วโมงละครั้ง" },
  siege:  { name: "โรงเครื่องยิงหิน", wood: 80, stone: 40, gold: 100, work: 900, rank: 2, desc: "ทุกครั้งที่ยกทัพจะมีเครื่องยิงหิน 1 คันไปด้วย ตราบที่มันยังไม่พัง กองทัพล้อมเมืองแรงขึ้น 60%" },
  temple: { name: "วิหาร", wood: 80, stone: 60, gold: 60, work: 900, rank: 1, desc: "สะสมศรัทธาวันละ 6 ต่อวิหาร (บวกประชากรทุก 10 คนอีก 1) ใช้ขอปาฏิหาริย์ที่แท็บปกครอง" },
  port:   { name: "ท่าเรือ", wood: 120, stone: 40, gold: 80, work: 1200, rank: 1, desc: "ต้องอยู่ติดน้ำ · ประมงได้อาหารวันละ 30 · ค้าทางทะเลกับประเทศที่มีท่าเรือ · ต่อเรือรบได้ 3 ลำไว้ปล้นทางทะเลและล่าสมบัติ" },
  town:   { name: "เมืองรอง", wood: 150, stone: 100, gold: 200, work: 2400, rank: 2, desc: "ตั้งนอกเขตแดนได้ ห่างเมืองหลวง 30 ถึง 90 ช่อง ขยายเขตแดนรัศมี 18 เก็บของได้ และเก็บภาษีเพิ่มวันละ 15" },
};
BUILD.mine.rank = 1; BUILD.smith.rank = 1;
Object.assign(BUILD, {
  tavern:   { name: "โรงเตี๊ยม", wood: 40, gold: 30, work: 360, desc: "ราษฎรมีความสุขขึ้นวันละ 2 ต่อโรง (นับสูงสุด 2 โรง) ค่าดูแล 2 ทองต่อวัน" },
  granary:  { name: "ยุ้งฉาง", wood: 50, stone: 10, work: 360, desc: "ความจุคลังทุกชนิด +150 ของไม่ล้นจนเน่า" },
  sawmill:  { name: "โรงเลื่อย", wood: 30, stone: 10, work: 360, desc: "แปรรูปไม้เองวันละ 12 ท่อน ไม่ต้องใช้คนงาน" },
  watch:    { name: "หอสังเกตการณ์", wood: 30, work: 240, desc: "เปิดหมอกรัศมี 24 ช่องรอบหอ เห็นศัตรูที่เข้ามาแต่ไกล" },
  dojo:     { name: "ลานฝึกทหาร", wood: 60, stone: 30, gold: 50, work: 600, rank: 1, desc: "ทุกวันนักสู้เลเวลต่ำสุด 2 คนได้เลเวล +1 (ฝึกได้ถึงเลเวล 10)" },
  armory:   { name: "คลังอาวุธ", wood: 50, stone: 40, gold: 40, work: 600, rank: 1, desc: "นักสู้ทุกคนโจมตีแรงขึ้น 15% ต่อคลัง (นับสูงสุด 2 คลัง)" },
  bank:     { name: "ธนาคาร", wood: 20, stone: 60, gold: 150, work: 900, rank: 2, desc: "ดอกเบี้ยวันละ 2% ของทองในคลัง สูงสุด 40 ทองต่อธนาคาร" },
  monument: { name: "อนุสาวรีย์", wood: 0, stone: 120, gold: 100, work: 1200, rank: 2, desc: "บารมี +1 ทุก 3 วัน (นับแห่งเดียว) ราษฎรมีความสุขขึ้นวันละ 1" },
});
Object.assign(BUILD, {
  ranch:    { name: "คอกสัตว์", wood: 40, work: 360, desc: "เลี้ยงวัวและไก่ ได้อาหารวันละ 18 ไม่ต้องใช้คนงาน" },
  stable:   { name: "คอกม้า", wood: 60, stone: 10, gold: 40, work: 480, rank: 1, desc: "ให้นักสู้ขี่ม้าได้ 6 คนต่อคอก (คนละ 30 ทอง อาหาร 20) เดินเร็วขึ้น 50% โจมตีแรงขึ้น 25%" },
  palisade: { name: "กำแพง (ช่อง)", wood: 0, stone: 6, work: 60, fence: true, desc: "วางต่อกันเป็นแนวได้ ขวางสัตว์ประหลาด กองทัพ และคนของประเทศอื่น ต้องพังก่อนจึงผ่านได้ คนของเราเดินผ่านได้" },
  gate:     { name: "ประตูเมือง", wood: 12, stone: 4, work: 90, fence: true, desc: "เหมือนกำแพง แต่เปิดให้ประเทศที่มีสนธิสัญญากับเราผ่านได้" },
});
BUILD.shaft = { name: "เหมืองลึก", wood: 60, stone: 40, gold: 60, work: 900, rank: 1, desc: "ขุดแร่ใต้ดินของพื้นที่ (ต้องสำรวจก่อน): เหล็ก ทอง อัญมณี ผลึกเวท หรือถ่านหิน พื้นที่ละ 2 แห่ง" };
BUILD.pillar = { name: "เสาชำระ", wood: 40, stone: 80, gold: 80, work: 900, rank: 1, desc: "กันแผ่นดินต้องสาปในรัศมี 22 ช่อง และทุกต้นชะลอคำสาปทั้งโลก ครบ 6 ต้นคำสาปเริ่มถอย" };
BUILD.hospital = { name: "โรงพยาบาล", wood: 60, stone: 40, gold: 50, work: 800, rank: 1, desc: "ลดคนตายจากโรคระบาดครึ่งหนึ่ง (2 หลังเหลือ 30%) และโรคแพร่เข้ามายากขึ้น" };
BUILD.weaver = { name: "โรงทอผ้า", wood: 50, stone: 10, gold: 30, work: 700, rank: 1, desc: "ทอขนสัตว์เป็นผ้าวันละ 2 (คอกสัตว์ 1 แห่งเลี้ยงโรงทอได้ 2 โรง) ราษฎรมีผ้าใช้แล้วมีความสุข" };
BUILD.winery = { name: "โรงบ่มไวน์", wood: 50, stone: 20, gold: 30, work: 700, rank: 1, desc: "ใช้อาหาร 6 บ่มไวน์วันละ 2 (พื้นที่ดินอุดมได้ 2 เท่า)" };
BUILD.jeweler = { name: "ร้านเพชรพลอย", wood: 40, stone: 40, gold: 80, work: 800, rank: 2, desc: "ใช้อัญมณี 1 กับทอง 10 ทำเครื่องประดับวันละ 1 ชิ้น ขายได้ 80 ทอง ขุนนางชอบมาก" };
BUILD.academy = { name: "หอเวท", wood: 60, stone: 80, gold: 100, work: 1200, rank: 1, desc: "มานา +10 ต่อวัน เก็บมานาได้เพิ่ม 100 และเรียนเวทใหม่ได้ด้วยแก่นดันเจี้ยน (สูงสุด 2 หลัง)" };
export const WORKS = ["tavern", "granary", "sawmill", "watch", "dojo", "armory", "bank", "monument", "ranch", "stable", "palisade", "gate", "shaft", "pillar", "hospital", "weaver", "winery", "jeweler", "academy"];
// ยศผู้ปกครอง: ได้จากบารมี (ทำภารกิจสำเร็จ) ยศสูงขึ้นปลดล็อกสิ่งก่อสร้างและการอัปเกรด
export const RULER = [{ name: "ผู้ใหญ่บ้าน", at: 0 }, { name: "เจ้าเมือง", at: 30 }, { name: "เจ้าแคว้น", at: 80 }, { name: "ราชา", at: 160 }, { name: "จักรพรรดิ", at: 300 }];
export const SEASON_YEARS = 60;       // (เลิกใช้) เดิมฤดูกาลโลกจบที่ 60 ปีแล้วรีเซ็ตทุกเมือง · ตอนนี้โลกไม่จบฤดูกาล
export const VASSALS_TO_WIN = 3;
// วิทยาการ: cost = แต้มวิจัย
export const TECH = {
  farming:      { name: "ปลูกพืชหมุนเวียน", cost: 40,  desc: "ไร่ให้ผลผลิตเพิ่ม 20%" },
  irrigation:   { name: "ชลประทาน",        cost: 60,  desc: "บ่อน้ำรองรับเพิ่ม 10 คน และภัยแล้งไม่มีผล" },
  craft:        { name: "ช่างฝีมือ",        cost: 60,  desc: "ทุกคนทำงานเร็วขึ้น 8%" },
  medicine:     { name: "การแพทย์",        cost: 60,  desc: "คนป่วยน้อยลงครึ่งหนึ่ง" },
  masonry:      { name: "งานก่ออิฐ",        cost: 60,  desc: "เมืองหลวงทนการล้อมเพิ่ม 30% อาคารทนขึ้น" },
  coinage:      { name: "เหรียญกษาปณ์",     cost: 80,  desc: "เก็บภาษีได้เพิ่ม 15%" },
  logistics:    { name: "การขนส่ง",        cost: 80,  desc: "คลังเก็บของเพิ่มชนิดละ 100 คาราวานและทูตเดินทางเร็วขึ้น" },
  tactics:      { name: "ตำราพิชัยสงคราม",  cost: 100, desc: "หน่วยพิเศษแรงขึ้น 15% ทั้งรุกและรับ" },
  architecture: { name: "สถาปัตยกรรม",     cost: 120, desc: "อัปเกรดสิ่งก่อสร้างถึงระดับ 3 ได้" },
  philosophy:   { name: "ปรัชญา",          cost: 200, desc: "สร้างมหาวิหารได้ และราษฎรมีความสุขขึ้น" },
};
// ตำแหน่งขุนนาง: แต่งตั้งจากประชากร ยิ่งเลเวลสูงยิ่งช่วยได้มาก ความสุขต่ำอาจทรยศ
export const OFFICES = {
  treasurer: { name: "ขุนคลัง", desc: "เก็บภาษีได้เพิ่ม" },
  general:   { name: "แม่ทัพ", desc: "หน่วยพิเศษแรงขึ้น" },
  steward:   { name: "เสนาบดี", desc: "ทุกคนทำงานเร็วขึ้น" },
};
export const POLICIES = { balanced: "สมดุล", food: "หาอาหาร", wood: "ตัดไม้" };
export const JOBS = { farm: "ทำไร่", forage: "หาอาหาร", wood: "ตัดไม้", build: "ก่อสร้าง", post: "ประจำอาคาร" };

export const SEASONS = [
  { name: "ใบไม้ผลิ", dt: 0,     farm: 1,   forage: 1,   grass: [112, 178, 84],  forest: [52, 128, 62] },
  { name: "ร้อน",     dt: 0.08,  farm: 1.2, forage: 1,   grass: [96, 160, 62],   forest: [36, 108, 50] },
  { name: "ใบไม้ร่วง", dt: -0.05, farm: 1,   forage: 1.2, grass: [164, 152, 74],  forest: [186, 108, 42] },
  { name: "หนาว",     dt: -0.22, farm: 0,   forage: 0.4, grass: [136, 152, 116], forest: [74, 102, 84] },
];

export const NATIONS = [
  { name: "เนโครแมนเซอร์", color: "#a35cff" },
  { name: "เงา",          color: "#7a80c4" },
  { name: "สัตว์ป่า",      color: "#4fc46a" },
  { name: "โรคระบาด",     color: "#c9d23a" },
  { name: "น้ำแข็ง",       color: "#6fd8f2" },
  { name: "ไฟ",           color: "#ff6a2b" },
  { name: "มังกร",        color: "#f2c230" },
];

export const TRAITS = [
  { name: "ขยัน",    work: 1.25, eat: 1 },
  { name: "ขี้เกียจ", work: 0.75, eat: 1 },
  { name: "ตะกละ",   work: 1,    eat: 1.5 },
  { name: "กินน้อย",  work: 1,    eat: 0.75 },
  { name: "ธรรมดา",  work: 1,    eat: 1 },
];

// อาชีพสำหรับโหมดสิงร่าง: โจมตีปกติ 1 แบบ + สกิล 1 อย่าง
// kind: melee (ฟันเป็นวง) | shot (ยิง)   range = ช่อง, arc = ครึ่งมุมเป็นเรเดียน, cd = วินาที
export const CLASSES = {
  sword:    { name: "ดาบ",      hp: 110, speed: 4.4, atk: { kind: "melee", dmg: 11, range: 1.7, arc: 1.1, cd: 0.42 }, skill: { name: "ฟันหมุน",    type: "spin",   cd: 6,  power: 2.0, radius: 2.4 } },
  saber:    { name: "กระบี่",    hp: 95,  speed: 4.8, atk: { kind: "melee", dmg: 7,  range: 2.0, arc: 0.5, cd: 0.26 }, skill: { name: "แทงทะลวง",  type: "dash",   cd: 5,  power: 2.4, radius: 4.5 } },
  great:    { name: "ดาบยักษ์",  hp: 130, speed: 3.8, atk: { kind: "melee", dmg: 22, range: 2.2, arc: 1.3, cd: 0.9 },  skill: { name: "ผ่าปฐพี",    type: "slam",   cd: 8,  power: 2.6, radius: 3.0 } },
  shield:   { name: "โล่",       hp: 170, speed: 4.0, atk: { kind: "melee", dmg: 8,  range: 1.5, arc: 1.0, cd: 0.5 },  skill: { name: "ตั้งโล่",     type: "guard",  cd: 10, power: 4.0, radius: 2.0 } },
  fighter:  { name: "ไฟเตอร์",   hp: 120, speed: 4.8, atk: { kind: "melee", dmg: 6,  range: 1.3, arc: 0.9, cd: 0.2 },  skill: { name: "หมัดทะลวง",  type: "punch",  cd: 5,  power: 3.2, radius: 1.8 } },
  bow:      { name: "ธนู",       hp: 85,  speed: 4.6, atk: { kind: "shot",  dmg: 9,  range: 9,   speed: 16, cd: 0.5 },  skill: { name: "ยิงสามดอก",  type: "volley", cd: 5,  power: 1.3, radius: 0 } },
  mage:     { name: "เวทย์",     hp: 75,  speed: 4.2, atk: { kind: "shot",  dmg: 12, range: 8,   speed: 11, cd: 0.7, splash: 1.1 }, skill: { name: "ระเบิดเวท", type: "blast", cd: 7, power: 2.6, radius: 2.6 } },
  healer:   { name: "รักษา",     hp: 90,  speed: 4.3, atk: { kind: "shot",  dmg: 7,  range: 7,   speed: 12, cd: 0.55 }, skill: { name: "ฟื้นพลัง",    type: "heal",   cd: 8,  power: 0.45, radius: 0 } },
  assassin: { name: "แอสซาซิน",  hp: 80,  speed: 5.4, atk: { kind: "melee", dmg: 8,  range: 1.3, arc: 0.8, cd: 0.22 }, skill: { name: "พริบตา",     type: "blink",  cd: 6,  power: 3.5, radius: 6 } },
};
export const NPC_CLASSES = Object.keys(CLASSES);      // อาชีพที่ชาวเมืองสุ่มได้ (ดาบคู่เป็นอาวุธของผู้กล้าที่ผู้เล่นเลือกเอง)
// ดาบคู่: ถือดาบสั้นสองมือ ฟันเร็ว มือรองฟันซ้ำทุกครั้ง (ใส่ดาบสั้นช่อง "มือรอง" แรงขึ้นตามของ)
CLASSES.dual = { name: "ดาบคู่", hp: 100, speed: 5.0, atk: { kind: "melee", dmg: 6, range: 1.6, arc: 1.15, cd: 0.32, dual: 1 }, skill: { name: "กากบาทคู่", type: "xslash", cd: 5, power: 1.25, radius: 2.7 } };
// สัตว์ประหลาดในป่านอกเขตแดน ยิ่งไกลเมืองยิ่งเลเวลสูง
export const BOSS_K = 4;                             // บอสทุกชนิด (จอมอสูร ผู้เฝ้าดัน บอสโลก ประตูอสูร และบอสในเกต/หอคอย) พลังชีวิตและแรงตี ×4
export const MONSTERS = {
  slime:    { name: "สไลม์",        hp: 22, dmg: 4,  speed: 1.8, xp: 6,  gold: 2 },
  wolf:     { name: "หมาป่า",       hp: 30, dmg: 6,  speed: 3.6, xp: 9,  gold: 3 },
  goblin:   { name: "ก็อบลิน",      hp: 36, dmg: 7,  speed: 2.8, xp: 11, gold: 6 },
  skeleton: { name: "โครงกระดูก",   hp: 44, dmg: 9,  speed: 2.4, xp: 14, gold: 7 },
  golem:    { name: "โกเลมน้ำแข็ง", hp: 90, dmg: 14, speed: 1.6, xp: 30, gold: 14 },
  boss:     { name: "จอมอสูรน้ำแข็ง", hp: 1040, dmg: 40, speed: 1.9, xp: 160, gold: 120, art: "icelord", scale: 1.1 },
  dgboss:   { name: "ผู้เฝ้าดันเจี้ยน", hp: 1800, dmg: 40, speed: 1.5, xp: 220, gold: 90, art: "guardian", scale: 1.15 },
  pylon:    { name: "เสาพลัง", hp: 100, dmg: 0, speed: 0, xp: 0, gold: 0 },
  roach:    { name: "แมลงสาบยักษ์", hp: 60, dmg: 3, speed: 2.6, xp: 0, gold: 0 },
  wboss:    { name: "อสูรบรรพกาล", hp: 5200, dmg: 52, speed: 1.4, xp: 500, gold: 260, art: "icelord", scale: 1.6 },
};

// 7 สาย (ลำดับตรงกับ NATIONS): พลังติดตัวประเทศ สกิลผู้ปกครอง 3 ท่า (ใช้ตอนสิงร่าง) และเหตุการณ์ที่ก่อใส่ประเทศอื่น
// ตัวเลขพลังติดตัว: eat = กินอาหารกี่เท่า, walk/forage/work = ตัวคูณ, birth = ตัวคูณโอกาสเกิด, hp/dmg = ตัวคูณของร่างที่สิง
// ของคราฟ 90 ชิ้น = 9 ประเภท × 10 ขั้นวัสดุ (อาวุธ 5 ประเภท 50 ชิ้น · เกราะ 2 ประเภท · เครื่องราง 2 ประเภท) ตีที่โรงตีเหล็กจากของในคลัง เข้ากระเป๋าผู้ปกครอง
// atk/def/hp = ค่าต่อหน่วยความแรง k ของขั้นนั้น · ขั้นวัสดุกำหนดความหายาก (q) เลเวลของ และยศที่ต้องมี · รหัสของ = ประเภท × 10 + ขั้น
export const WTYPES = [
  { slot: "weapon", name: "ดาบ", atk: 2, def: 0, hp: 0, desc: "โจมตีสมดุล" }, { slot: "weapon", name: "ขวาน", atk: 2.3, def: 0, hp: 0, desc: "โจมตีแรงที่สุด" },
  { slot: "weapon", name: "หอก", atk: 1.7, def: 0.5, hp: 0, desc: "โจมตีพร้อมกันภัย" }, { slot: "weapon", name: "ธนู", atk: 1.8, def: 0, hp: 3, desc: "โจมตีและเพิ่มพลังชีวิตเล็กน้อย" },
  { slot: "weapon", name: "คทา", atk: 1.6, def: 0, hp: 5, desc: "โจมตีเบาแต่พลังชีวิตมาก" },
  { slot: "armor", name: "เกราะหนัง", atk: 0, def: 0.6, hp: 6, desc: "พลังชีวิตมาก กันภัยปานกลาง" }, { slot: "armor", name: "เกราะแผ่น", atk: 0, def: 1, hp: 3.5, desc: "กันภัยสูงสุด" },
  { slot: "charm", name: "แหวน", atk: 0.8, def: 0, hp: 4, desc: "เพิ่มโจมตี" }, { slot: "charm", name: "สร้อย", atk: 0.3, def: 0, hp: 10, desc: "เพิ่มพลังชีวิตมาก" },
];
export const WTIERS = [["ไม้", 0, 0], ["สำริด", 0, 0], ["เหล็ก", 0, 0], ["เหล็กกล้า", 1, 1], ["เงิน", 1, 1], ["ทอง", 1, 2], ["มิธริล", 2, 2], ["เพชร", 2, 3], ["เกล็ดมังกร", 3, 3], ["เทพประทาน", 3, 4]].map(([name, q, rank]) => ({ name, q, rank }));
export const WEAPONS = [];
// ของคราฟรหัส id ที่เลเวล lvl (ไม่ต่ำกว่าเลเวลฐานของขั้นวัสดุ = ขั้น × 2) · ค่าพลังโตตามเลเวลแบบเดียวกับของดรอป
export function craftItem(id, lvl) {
  const i = Math.floor(id / 10), j = id % 10, ty = WTYPES[i], tr = WTIERS[j]; if (!ty || !tr) return null;
  const L = Math.max((j + 1) * 2, Math.min(200, lvl | 0)), k = [1, 1.6, 2.4, 3.6][tr.q] * (1 + L * 0.25), q = CRAFT_RANK[j], item = { slot: ty.slot, q, ty: i, gv: 2, lvl: L, name: `${ty.name}${tr.name}`, craft: id };
  for (const s of ["atk", "def", "hp"]) if (ty[s]) item[s] = Math.round(k * ty[s]);
  const fx = craftAffixes(id, ty.slot, q); if (Object.keys(fx).length) item.fx = fx;     // ค่าเสริมของคราฟคงที่ตามรหัสของ
  elSync(item);                                     // ขั้นเกล็ดมังกรและเทพประทาน (แรงค์ A–S) ของอาวุธมีธาตุประจำ
  return item;
}
WTYPES.forEach((ty, i) => WTIERS.forEach((tr, j) => {
  const t = j + 1, item = craftItem(i * 10 + j, 0);
  const cost = ty.slot === "charm" ? { stone: 3 * j, gold: 15 * t * t, arms: 0 } : { wood: 2 * t + 4, iron: (ty.slot === "armor" ? 4 : 3) * j, gold: 10 * t * t, arms: ty.slot === "weapon" && t >= 6 ? 1 : 0 };
  if (t >= 8) cost.ess = [2, 4, 8][t - 8];          // สามขั้นบนสุดต้องใช้แก่นดันเจี้ยน
  WEAPONS.push({ id: i * 10 + j, type: i, tier: t, rank: tr.rank, item, cost });
}));
// ขั้นสาย: อัปเกรดได้ 100 ขั้น แต่ละขั้นเพิ่มโบนัสเล็กน้อยตามจุดเด่นของสาย (ร้อยละต่อขั้น) และติดตัวข้ามฤดูกาล
export const PATH_MAX = 100;
export const PATH_TIERS = ["ผู้เริ่มต้น", "ผู้ฝึกหัด", "ผู้ชำนาญ", "ผู้เชี่ยวชาญ", "ปรมาจารย์", "ผู้พิชิต", "ตำนาน", "กึ่งเทพ", "เทพ", "ผู้เป็นนิรันดร์", "ผู้เป็นนิรันดร์"];
export const PATH_UP = [
  { war: 0.5, work: 0.2 }, { war: 0.4, tax: 0.3 }, { farm: 0.5, war: 0.3 }, { work: 0.4, farm: 0.3 },
  { tax: 0.3, farm: 0.2, war: 0.3 }, { war: 0.6, work: 0.1 }, { tax: 0.5, war: 0.3 },
];
export const PATH_UP_TEXT = { war: "พลังกองทัพและการป้องกัน", tax: "ภาษี", work: "ความเร็วทำงาน", farm: "ผลผลิตไร่" };
export const PATHS = [
  { id: "necro", race: "ผู้ปลุกวิญญาณ", eat: 1, walk: 1, forage: 1, work: 1, birth: 0.8, hp: 1, dmg: 1,
    passive: "ผู้ใหญ่ที่ตายลุกเป็นโครงกระดูกแรงงานทุกคน ผู้บุกรุกที่ถูกปราบในเมืองก็ลุกขึ้นมารับใช้ โครงกระดูกไม่กิน ไม่นอน อยู่ได้ 1 ปี",
    weak: "ประชากรเกิดช้าลง โครงกระดูกทำงานได้ 60% ของคนเป็น",
    skills: [{ name: "ปลุกชีพ", type: "raise", tier: "M", cd: 5, mp: 30, desc: "ศพรอบตัวลุกขึ้นรับใช้ตลอดไป แรงเท่าตอนมีชีวิต ตายอีกครั้งจะหายไปตลอดกาล" },
             { name: "คำสาปเหี่ยวเฉา", type: "drain", tier: "S", cd: 7, mp: 25, desc: "ดูดเลือดศัตรูรอบตัวมาเติมตัวเอง" },
             { name: "ระเบิดศพ", type: "boom", tier: "M", cd: 8, mp: 30, desc: "ศพทุกศพรอบตัวระเบิดเป็นวงพลังมรณะ" },
             { name: "ประตูสุสาน", type: "knight", tier: "U", cd: 60, mp: 70, desc: "เรียกอัศวินมรณะ 45 วินาที และศพรอบตัวลุกขึ้นสู้ชั่วคราว" }],
    curse: { name: "คืนคนตายเดิน", desc: "ฝูงโครงกระดูกบุกเมืองเป้าหมาย" } },
  { id: "shadow", race: "ชาวเงา", eat: 0, sleepless: true, walk: 1, forage: 1, work: 1, birth: 0.5, hp: 1, dmg: 1,
    passive: "ประชากรเป็นเงา ไม่กินอาหาร ไม่เหนื่อย ไม่แก่ตาย ไม่ป่วย ทำงานได้ทั้งวันทั้งคืน ผู้ปกครองสกัดเงาศัตรูที่ฆ่าเป็นทหารถาวรและเป็นประชากรได้",
    weak: "เงามีลูกไม่ได้ ประชากรเพิ่มทางเดียวคือสิงร่างออกไปล่าสัตว์ประหลาดแล้วใช้สกิลสกัดเงา (วันละ 8 ตน +2 ต่อเลเวลสกิลสกัดเงา และต้องมีบ้านว่าง) ร่างที่สิงตายแล้วทหารเงาสลายครึ่งหนึ่ง",
    skills: [{ name: "สกัดเงา", type: "extract", tier: "S", cd: 3, mp: 20, desc: "สั่งศพให้ลุกขึ้นรับใช้ราชันย์เป็นทหารถาวร แรง 85% (ยกเว้นมนุษย์ ตัวที่เก่งกว่าเราติดยาก) · ศพบอสกลายเป็นขุนพลเงามีชื่อ สูงสุด 3 ตน มีท่าเฉพาะตัวและเลเวลขึ้นตามราชันย์" },
             { name: "หนามเงา", type: "shspike", tier: "M", cd: 9, mp: 30, desc: "หนามเงาพุ่งขึ้นจากพื้นใต้ศัตรูรอบตัว (รัศมี 4.5) ลอยขึ้นขยับไม่ได้ 1.2 วินาที · ทหารเงาที่ล้มฟื้นเองอัตโนมัติ หักมานาทุกครั้งที่ฟื้น" },
             { name: "ก้าวเงา", type: "swap", tier: "S", cd: 6, mp: 20, desc: "ก้าวเข้าไปในเงา แล้วโผล่ที่ทหารเงาตนที่ใกล้ศัตรูที่สุด ฟันรอบตัว · ถ้ารอบตัวไม่มีศัตรู จะก้าวผ่านเงาของประชาชนกลับเมืองหลวงทันที" },
             { name: "ร่างราชันย์เงา", type: "domain", tier: "U", cd: 75, mp: 90, desc: "25 วินาที ร่างใหญ่ขึ้น ไฟเงาลุกท่วมตัว โจมตี +40% รับดาเมจ −30% · ทหารเงาแรงขึ้นครึ่งหนึ่ง ล้มแล้วฟื้นทันทีด้วยมานาครึ่งราคา · ขุนพลเงาใช้ท่าทันทีและพักท่าเร็วขึ้นเท่าตัว" }],
    lore: "เมื่อบัลลังก์ราตรีล่มสลาย มงกุฎเงาเลือกราชันย์องค์ใหม่จากเจ็ดอาณาจักร ผู้ถือมงกุฎสั่งให้ผู้ตายลุกขึ้นรับใช้ และก้าวผ่านเงาของไพร่พลไปได้ทุกที่",
    curse: { name: "เงาแฝงตัว", desc: "ลอบขนอาหารและไม้ 15% จากคลังเป้าหมายมาเป็นของเรา" } },
  { id: "beast", race: "ครึ่งคนครึ่งสัตว์", eat: 1.25, walk: 1.3, forage: 1.3, work: 1, birth: 1, defend: 2, hp: 1.1, dmg: 1, spd: 1.2,
    passive: "ประชากรเดินเร็วและหาอาหารเก่งขึ้น 30% สู้ผู้บุกรุกเก่ง 2 เท่า สัตว์ศึกไม่กินทอง กินอาหารวันละ 3 แทน หมาป่าในป่าไม่ทำร้ายผู้ปกครอง",
    weak: "กินอาหารมากกว่าปกติ 25% อาหารหมดเมื่อไรสัตว์ศึกหนีเข้าป่า",
    skills: [{ name: "คำรามเรียกฝูง", type: "pack", tier: "M", cd: 15, mp: 30, desc: "เรียกหมาป่ามาช่วยสู้ 40 วินาที (3 ตัว ระดับ 6 ขึ้นไป 4 ตัว)" },
             { name: "กับดักหนาม", type: "trap", tier: "S", cd: 8, mp: 20, desc: "วางกับดักตรงหน้า ศัตรูที่เหยียบติดอยู่กับที่และเสียเลือด" },
             { name: "ประสาทนักล่า", type: "hunt", tier: "M", cd: 18, mp: 25, desc: "12 วินาที คริติคอลครึ่งหนึ่ง แรง 1.5 เท่าใส่เป้าเลือดน้อย" },
             { name: "ลูกดอกยาชา", type: "dart", tier: "M", cd: 10, mp: 30, desc: "ยิงลูกดอกไกล ศัตรูชาขยับไม่ได้ 3 วินาทีและติดพิษ" }],
    form: { name: "ร่างอสูร", lvl: 6, mp: 0, desc: "แปลงเป็นอสูรร่างใหญ่ เร็วที่สุดในเกม ตีแรงขึ้น สกิลเปลี่ยนทั้งชุด",
      skills: [{ name: "ตะปบพุ่ง", type: "pounce", tier: "S", cd: 3, mp: 15, desc: "พุ่งตะปบเป้าหมายจากระยะไกล" },
               { name: "คลั่งเลือด", type: "frenzy", tier: "M", cd: 18, mp: 30, desc: "15 วินาที ตีแรงขึ้น 35% วิ่งเร็วขึ้น 40%" },
               { name: "คำรามสะท้าน", type: "howl", tier: "M", cd: 12, mp: 25, desc: "ศัตรูรอบตัวมึนขยับไม่ได้ 2 วินาที" },
               { name: "เขี้ยวปลิดชีพ", type: "execute", cd: 20, mp: 0, desc: "ใช้มานาทั้งหมด (ต้องมีครึ่งหลอดขึ้นไป) ศัตรูทั่วไปตายในทีเดียว บอสโดนแรงตามมานาที่ใช้" }] },
    curse: { name: "ฝูงล่าเหยื่อ", desc: "ฝูงหมาป่าบุกเมืองเป้าหมายและเหยียบไร่เสียหาย" } },
  { id: "plague", race: "ชาวแมลง", eat: 1, anyFood: true, old: -12, hive: 2, defend: 2, walk: 1, forage: 1, work: 1, birth: 1.3, hp: 0.85, dmg: 1,
    passive: "บ้านเป็นรัง อยู่ได้หลังละ 6 ตัว ประชากรไม่ติดโรค กินได้ทุกอย่างจึงหาอาหารได้เต็มที่ทุกฤดู เกิดเร็วขึ้น 30% ผู้บุกรุกติดพิษ ถูกปราบเร็ว 2 เท่า",
    weak: "อายุสั้นกว่าเผ่าอื่น 12 ปี ร่างที่สิงเลือดน้อยกว่าปกติ",
    skills: [{ name: "เสกแมลงสาบ", type: "roach", tier: "M", cd: 45, mp: 25, desc: "เสกแมลงสาบ 2 ตัว อยู่ตลอดไป ถึกมากแต่ตีเบา" },
             { name: "หมอกพิษ", type: "miasma", tier: "M", cd: 8, mp: 25, desc: "วงพิษค้างพื้น 10 วินาที" },
             { name: "ปรสิต", type: "parasite", tier: "M", cd: 14, mp: 30, desc: "ฝังปรสิตใส่ศัตรูรอบตัว ตายแล้วแตกเป็นแมลงฝ่ายเรา" },
             { name: "โรคระบาดใหญ่", type: "pandemic", tier: "U", cd: 60, mp: 80, desc: "หมอกพิษวงใหญ่ ฝูงแมลงกัดกระโดด 8 ตัว และฝังปรสิตทุกตัวในวง" }],
    curse: { name: "ปล่อยโรคระบาด", desc: "โรคระบาด 3 วันในเมืองเป้าหมาย" } },
  { id: "ice", race: "เอลฟ์น้ำแข็ง", eat: 1, old: 25, walk: 1, forage: 1, work: 1, birth: 0.85, hp: 1, dmg: 1,
    passive: "ผู้กล้าตีศัตรูที่ถูกแช่แข็งแรงขึ้น 40% · ประชากรอายุยืนกว่าปกติ 25 ปี ฤดูหนาวไร่ยังโตได้ครึ่งหนึ่ง และป้องกันเมืองเก่งขึ้น 2 เท่าในฤดูหนาว ไม่เดือดร้อนจากภัยแล้ง อาหารไม่เน่า",
    weak: "ประชากรเกิดช้าลง",
    skills: [{ name: "อัญเชิญโกเลม", type: "golem", tier: "M", cd: 30, mp: 40, desc: "เสกโกเลมน้ำแข็ง 1 ตน อยู่ตลอดไป แรงเท่ามอนเลเวล 4 ระดับสกิลยิ่งสูงยิ่งแรงและมีได้มากขึ้น" },
             { name: "หอกน้ำแข็ง", type: "lance", tier: "S", cd: 5, mp: 20, desc: "ยิงหอก 3 เล่มกระจายเป็นพัด ทะลุทั้งแนว แช่แข็ง 2.5 วินาที" },
             { name: "พายุหิมะ", type: "blizzard", tier: "L", cd: 12, mp: 35, desc: "วงพายุกว้าง 8 วินาที แช่แข็งทันที แล้วช้าลง เสียเลือดต่อเนื่อง และมีโอกาสถูกแช่แข็งซ้ำ" },
             { name: "เหมันต์นิรันดร์", type: "bridge", tier: "L", cd: 30, mp: 60, desc: "แช่แข็งศัตรูรอบตัวทั้งหมด 3 วินาที · 12 วินาที: รับความเสียหายลด 35% ใครตีเราถูกแช่แข็ง และเดินบนน้ำได้" }],
    curse: { name: "หนาวจัดผิดฤดู", desc: "ไร่ของเป้าหมายหยุดโต 2 วัน" } },
  { id: "fire", race: "อสูรเพลิง", eat: 1, build: 1.5, walk: 1, forage: 1, work: 1, birth: 1, hp: 1, dmg: 1.0,
    passive: "ประชากรเป็นช่างฝีมือ ก่อสร้างเร็วขึ้น 50% สิ่งก่อสร้างไม่ไหม้ ฤดูร้อนทำงานเร็วขึ้น 30% กองทัพเผาอาคารศัตรูตอนล้อมเมืองได้เร็ว 2 เท่า",
    weak: "ต้องเผาไม้เป็นเชื้อเพลิงทุกวัน (1 ท่อนต่อ 10 คน) ไม้หมดแล้วไฟมอด ทำงานช้าลง 15% เช่นเดียวกับฤดูหนาว",
    skills: [{ name: "ลูกไฟ", type: "fireball", tier: "S", cd: 4, mp: 20, desc: "ระเบิดเป็นวง ทิ้งไฟลุกบนพื้น" },
             { name: "พ่นเปลวเพลิง", type: "flame", tier: "M", cd: 8, mp: 30, desc: "พ่นไฟเป็นแนวยาว เผาทุกสิ่ง ป่าไหม้ สิ่งก่อสร้างศัตรูพัง" },
             { name: "อัญเชิญทหารไฟ", type: "firesol", tier: "M", cd: 20, mp: 40, desc: "เรียกอสูรเพลิง 2 ตน อยู่ถาวร (มีได้ 2 + ครึ่งหนึ่งของระดับสกิล) ตีแล้วศัตรูติดไฟ · ได้เกราะเพลิง 10 วินาที ใครตีเราโดนไฟสะท้อน" },
             { name: "พายุไฟจากฟ้า", type: "meteor", tier: "U", cd: 45, mp: 80, desc: "ไฟถล่มจากฟ้าเป็นวงใหญ่ 6 วินาที เผาป่าและสิ่งก่อสร้าง" }],
    curse: { name: "ไฟไหม้ลาม", desc: "เผาสิ่งก่อสร้างของเป้าหมายจนพัง 2 หลัง (เจ้าของซ่อมฟรีได้)" } },
  { id: "dragon", race: "เผ่ามังกร", eat: 1.5, old: 30, defend: 3, walk: 1, forage: 1, work: 1.2, birth: 0.75, hp: 1.5, dmg: 1.05,
    passive: "ประชากรแข็งแรง ทำงานเก่งขึ้น 20% อายุยืนกว่าปกติ 30 ปี สู้ผู้บุกรุกเก่ง 3 เท่า หวงสมบัติ: ทองในคลังทุก 100 ทำให้ทั้งเมืองทำงานเร็วขึ้น 2% (สูงสุด 30%) ร่างที่สิงเลือดมากขึ้น 50% ตีแรงขึ้น 5%",
    weak: "กินอาหาร 1.5 เท่า และเกิดช้าที่สุด",
    skills: [{ name: "ลมหายใจมังกร", type: "breath", tier: "M", cd: 6, mp: 25, desc: "พ่นไฟเป็นกรวยกว้างไกล" },
             { name: "หางฟาด", type: "tail", tier: "S", cd: 6, mp: 20, desc: "ฟาดหางรอบตัว ศัตรูกระเด็น" },
             { name: "คำรามข่มขวัญ", type: "roar", tier: "S", cd: 12, mp: 20, desc: "ศัตรูรอบตัวที่เลเวลไม่สูงกว่าเราหนีกระเจิง 4 วินาที" },
             { name: "เกล็ดมังกร", type: "scales", tier: "M", cd: 25, mp: 40, desc: "10 วินาที รับความเสียหายครึ่งเดียว และสะท้อนกลับ 30%" }],
    form: { name: "ร่างมังกร", lvl: 10, mp: 50, tier: "L", desc: "แปลงเป็นมังกร บินข้ามทุกอย่าง ถึกและแรงที่สุด กินมานาต่อเนื่อง อัปร่างมังกรด้วยทองได้ถึงขั้น 100",
      skills: [{ name: "เพลิงมังกร", type: "dfire", tier: "M", cd: 5, mp: 30, desc: "พ่นเพลิงยักษ์ เผาป่าและสิ่งก่อสร้าง" },
               { name: "กระพือปีก", type: "gust", tier: "M", cd: 8, mp: 25, desc: "ลมพายุพัดศัตรูกระเด็นและมึน" },
               { name: "ดิ่งถล่ม", type: "dive", tier: "L", cd: 10, mp: 35, desc: "พุ่งลงใส่เป้าหมาย ระเบิดวงใหญ่" },
               { name: "ถล่มภูผา", type: "crush", tier: "L", cd: 30, mp: 60, desc: "ทุบพื้นวงใหญ่ ร่างมังกรขั้น 50 ทำลายภูเขาได้ ขั้น 100 ถล่มได้ทั้งลูก" }] },
    curse: { name: "เงามังกรเหนือเมือง", desc: "ประชากรเป้าหมายหวาดกลัว หยุดงานครึ่งวัน ไม่มีเด็กเกิด 2 วัน" } },
];
export const CURSE_COOLDOWN = 2 * 1440;   // ก่อเหตุใส่ประเทศอื่นได้ทุก 2 วันในเกม

// หน่วยพิเศษของแต่ละสาย ผลิตจากค่ายประจำสาย: every = นาทีเกมต่อ 1 หน่วย, cap = จำนวนสูงสุดต่อค่าย, power = ความแกร่งเทียบหน่วยมาตรฐาน
const UNITS = [
  { building: "สุสานอัศวิน",   name: "อัศวินมรณะ",    every: 720,  cap: 3, power: 1.3, art: "skeleton", scale: 1.25 },
  { building: "แท่นเงา",       name: "ทหารเงา",       every: 600,  cap: 4, power: 1.0, art: "wolf", tint: "shadow" },
  { building: "คอกสัตว์ศึก",   name: "สัตว์ศึก",       every: 480,  cap: 4, power: 1.0, art: "wolf", scale: 1.2 },
  { building: "รังแมลง",       name: "แมลงนักรบ",     every: 240,  cap: 6, power: 0.6, art: "slime" },
  { building: "หอธนูน้ำแข็ง",  name: "พลธนูน้ำแข็ง",  every: 600,  cap: 3, power: 1.1, art: "golem", scale: 0.7 },
  { building: "เตาหลอมอสูร",   name: "อสูรเพลิง",     every: 480,  cap: 4, power: 1.0, art: "firesoldier", scale: 0.95 },
  { building: "รังไข่มังกร",   name: "มังกรรุ่นเยาว์", every: 2880, cap: 1, power: 3.0, art: "dragon", scale: 0.8 },
];
// ตัวคูณทางเศรษฐกิจของสาย: smith = ความเร็วตีเหล็ก, fuel = ไม้ต่อเครื่องมือ, fee = ค่าธรรมเนียมตลาด, keep = อาหารไม่เน่า, hunt = ทองจากการล่า, hoard = ทองในคลังเพิ่มพลัง
const ECON = [{}, { noBirth: true, birth: 0, old: 9999 }, { smith: 0.5, hunt: 1.25 }, { fee: 0.2 }, { keep: true }, { smith: 2, fuel: 2 }, { hoard: true }];
MONSTERS.catapult = { name: "เครื่องยิงหิน", hp: 320, dmg: 6, speed: 1.2, xp: 60, gold: 40, art: "catapult" };
MONSTERS.demon = { name: "อสูรล้างโลก", hp: 70, dmg: 11, speed: 2.6, xp: 25, gold: 10, art: "demon", scale: 1.1 };
MONSTERS.gate = { name: "ประตูอสูร", hp: 15000, dmg: 34, speed: 0, xp: 900, gold: 400, art: "golem", scale: 3.2 };
// ชุดใหม่: มดสองขา (เร็ว ตีถี่) ออร์ก ไฮออร์ก (ฟาดเป็นวง) องครักษ์เอลฟ์ (ยิงไกล ฉลาด) และบอสเกตระดับ A–S
MONSTERS.ant = { name: "มดสองขา", hp: 38, dmg: 7, speed: 3.1, xp: 13, gold: 6 };
MONSTERS.orc = { name: "ออร์ก", hp: 72, dmg: 12, speed: 2.4, xp: 22, gold: 11 };
MONSTERS.highorc = { name: "ไฮออร์ก", hp: 130, dmg: 17, speed: 2.2, xp: 40, gold: 20, scale: 1.05 };
MONSTERS.iceelf = { name: "องครักษ์เอลฟ์น้ำแข็ง", hp: 95, dmg: 14, speed: 3.4, xp: 45, gold: 22 };
MONSTERS.orcmage = { name: "ออร์กยักษ์จอมเวท", hp: 2300, dmg: 44, speed: 1.3, xp: 420, gold: 230, scale: 1.05 };
MONSTERS.iceemp = { name: "เอลฟ์จักรพรรดิน้ำแข็ง", hp: 2200, dmg: 42, speed: 2.4, xp: 460, gold: 250, scale: 1.05 };
MONSTERS.bloodknight = { name: "อัศวินสีเลือด", hp: 3600, dmg: 56, speed: 2.5, xp: 720, gold: 400, scale: 1.05 };
// ชุดเกตชั้นลึก (หอคอยชั้น 101–200): ออกแบบใหม่ทั้งหมด
MONSTERS.hound = { name: "หมาป่านรก", hp: 85, dmg: 14, speed: 3.7, xp: 30, gold: 14 };
MONSTERS.lancer = { name: "ปีศาจทหารหอก", hp: 120, dmg: 18, speed: 2.6, xp: 38, gold: 18 };
MONSTERS.spider = { name: "แมงมุมพิษยักษ์", hp: 90, dmg: 12, speed: 3.0, xp: 32, gold: 15, scale: 1.05 };
MONSTERS.naga = { name: "นาคานักรบ", hp: 150, dmg: 16, speed: 2.4, xp: 44, gold: 22 };
MONSTERS.wraith = { name: "ภูตเวทมืด", hp: 80, dmg: 16, speed: 3.0, xp: 46, gold: 24 };
MONSTERS.archmage = { name: "มหาจอมเวทอเวจี", hp: 2600, dmg: 46, speed: 1.6, xp: 800, gold: 450, scale: 1.05 };
MONSTERS.stormknight = { name: "อัศวินทมิฬอสนี", hp: 3400, dmg: 64, speed: 3.6, xp: 950, gold: 520, scale: 1.05 };
MONSTERS.spiderq = { name: "ราชินีแมงมุมพิษ", hp: 3800, dmg: 48, speed: 2.1, xp: 820, gold: 460, scale: 1.05 };
MONSTERS.magmatitan = { name: "ยักษ์ลาวาโบราณ", hp: 5200, dmg: 60, speed: 1.2, xp: 880, gold: 480, scale: 1.1 };
MONSTERS.nagaking = { name: "ราชานาคาเกล็ดดำ", hp: 4200, dmg: 52, speed: 1.8, xp: 860, gold: 470, scale: 1.05 };
export const DEEP_BOSSES = ["archmage", "stormknight", "spiderq", "magmatitan", "nagaking"];
// บอสสัตว์ยักษ์ที่สุ่มโผล่ในดันเจี้ยนชั้น/เลเวล 70–200 (ออกแบบเอง) · สายเงาสกัดได้แล้วขี่เป็นพาหนะ
MONSTERS.redwyrm = { name: "พญามังกรเกล็ดชาด", hp: 5600, dmg: 62, speed: 2.3, xp: 1300, gold: 700, scale: 1.3 };
MONSTERS.rockbear = { name: "พญาหมีหินผา", hp: 6400, dmg: 66, speed: 2.6, xp: 1300, gold: 700, scale: 1.25 };
export const WILD_BOSSES = ["redwyrm", "rockbear"];
for (const k of ["boss", "dgboss", "wboss", "gate", "orcmage", "iceemp", "bloodknight", ...DEEP_BOSSES, ...WILD_BOSSES]) { MONSTERS[k].hp *= BOSS_K; MONSTERS[k].dmg *= BOSS_K; }
MONSTERS.rival = { name: "ผู้ปกครองศัตรู", hp: 100, dmg: 0, speed: 0, xp: 0, gold: 0, art: "golem" };
PATHS.forEach((p, i) => {
  p.unit = UNITS[i];
  Object.assign(p, ECON[i]);
  MONSTERS["troop" + i] = { name: UNITS[i].name, hp: Math.round(70 * UNITS[i].power), dmg: Math.round(9 * UNITS[i].power), speed: 2.6, xp: Math.round(20 * UNITS[i].power), gold: Math.round(10 * UNITS[i].power), art: UNITS[i].art, scale: UNITS[i].scale, tint: UNITS[i].tint };
});
// วงจรแพ้ชนะ: สายซ้ายได้เปรียบสายในรายการขวา คืนตัวคูณ 1.5 (ได้เปรียบ) / 0.67 (เสียเปรียบ) / 1
const BEATS = { fire: ["plague", "ice"], ice: ["beast", "dragon"], plague: ["beast", "dragon"], necro: ["plague"], shadow: ["necro"], beast: ["shadow"], dragon: ["fire", "shadow"] };
export function counter(from, to) {
  const a = PATHS[from].id, b = PATHS[to].id;
  return BEATS[a].includes(b) ? 1.5 : BEATS[b].includes(a) ? 0.67 : 1;
}
export const beats = id => BEATS[PATHS[id].id].map(x => PATHS.findIndex(p => p.id === x));
