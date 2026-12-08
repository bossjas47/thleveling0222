// ค่าคงที่ของเกมทั้งหมดอยู่ที่นี่ ปรับสมดุลได้จากไฟล์เดียว
export const CFG = {
  SEED: 20261208,
  N: 512,
  SEA: 0.45,
  DAY: 1440,              // นาทีในเกมต่อวัน (1 นาทีในเกม = 1 วินาทีจริงที่ความเร็ว 1×)
  DAYS_PER_SEASON: 2,     // 1 ปี = 8 วันในเกม
  WALK: 0.1,              // ช่องต่อนาทีในเกม (6 ช่องต่อชั่วโมง)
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
  WOOD_YIELD: 5,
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
};
export const POLICIES = { balanced: "สมดุล", food: "เน้นอาหาร", wood: "เน้นไม้" };
export const JOBS = { farm: "ทำไร่", forage: "หาอาหาร", wood: "ตัดไม้", build: "ก่อสร้าง" };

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
// สัตว์ประหลาดในป่านอกเขตแดน ยิ่งไกลเมืองยิ่งเลเวลสูง
export const MONSTERS = {
  slime:    { name: "สไลม์",        hp: 22, dmg: 4,  speed: 1.8, xp: 6,  gold: 2 },
  wolf:     { name: "หมาป่า",       hp: 30, dmg: 6,  speed: 3.6, xp: 9,  gold: 3 },
  goblin:   { name: "ก็อบลิน",      hp: 36, dmg: 7,  speed: 2.8, xp: 11, gold: 6 },
  skeleton: { name: "โครงกระดูก",   hp: 44, dmg: 9,  speed: 2.4, xp: 14, gold: 7 },
  golem:    { name: "โกเลมน้ำแข็ง", hp: 90, dmg: 14, speed: 1.6, xp: 30, gold: 14 },
  boss:     { name: "จอมอสูรน้ำแข็ง", hp: 520, dmg: 20, speed: 1.9, xp: 160, gold: 120, art: "golem", scale: 1.8 },
};
