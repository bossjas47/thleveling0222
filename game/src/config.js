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
