// ชีวิตชาวเมือง: หันหน้า โยกตัว ท่าทางตอนทำงาน บับเบิลคำพูด อีโมต คุยกันตอนเย็น ควันจากปล่อง และ z ตอนนอน
// ทั้งหมดคำนวณบนเครื่องแต่ละคนจากสถานะเกมเดียวกัน ไม่แตะระบบเกมเลย จึงไม่ทำให้หลุดซิงก์ และเซิร์ฟเวอร์ไม่ต้องทำงานเพิ่ม
import { CFG, TRAITS, CLASSES, JOBS } from "./config.js";
import { ageYears } from "./sim.js";
import { REQ_GLAD } from "./requests.js";

const H = (a, b = 0) => { let x = (a * 374761393 + b * 668265263) | 0; x = Math.imul(x ^ (x >>> 13), 1274126177); return (x ^ (x >>> 16)) >>> 0; };
const pick = (arr, a, b) => arr[H(a, b) % arr.length];
const YEAR = (s, p) => ageYears(s, p);

/* ---------- นิสัยเสริม (คิดจากเลขประจำตัว ทุกเครื่องเห็นตรงกัน) ---------- */
const LIKES = ["ชอบไปลานเมือง", "ชอบนั่งโรงเตี๊ยม", "ชอบตกปลา", "ชอบเดินเล่นริมป่า", "ชอบคุยกับเพื่อนบ้าน", "ชอบนอนดูดาว", "ชอบร้องเพลง", "ชอบทำอาหาร"];
const QUIRKS = ["กลัวความมืด", "ใจดีกับเด็ก", "พูดเก่ง", "ขี้อาย", "ชอบเล่าเรื่องผี", "ตื่นเช้าเสมอ", "ชอบช่วยเพื่อนบ้าน", "เก็บเงินเก่ง", "ขี้บ่น", "หัวเราะง่าย"];
const DREAMS = ["อยากเป็นผู้กล้า", "อยากมีไร่ของตัวเอง", "อยากเปิดร้านในตลาด", "อยากเห็นทะเล", "อยากมีครอบครัวใหญ่", "อยากสร้างบ้านหลังใหญ่", "อยากเรียนเวท", "อยากล่าบอสสักตัว"];
export const persona = p => ({ like: pick(LIKES, p.id, 1), quirk: pick(QUIRKS, p.id, 2), dream: pick(DREAMS, p.id, 3) });

/* ---------- คำพูด ---------- */
const SAY = {
  hungry: ["หิวจัง ข้าวหมดแล้วเหรอ", "ท้องร้องแล้ว…", "อยากกินข้าวสักจาน"],
  thirst: ["คอแห้ง บ่อน้ำไกลเหลือเกิน", "อยากได้บ่อน้ำใกล้บ้าน", "ขอน้ำหน่อย…"],
  sick: ["ไม่สบายเลย ไอทั้งคืน", "ปวดหัวจัง", "หมออยู่ไหนนะ"],
  homeless: ["ไม่มีที่ซุกหัวนอนเลย", "อยากมีบ้านเป็นของตัวเอง"],
  sad: ["เบื่อจัง ชีวิตลำบาก", "เมื่อไหร่จะดีขึ้นนะ", "เหนื่อยใจ…"],
  tax: ["ภาษีสูงเกินไปแล้ว", "จ่ายภาษีจนหมดตัว"],
  raid: ["ศัตรูบุก! ระวังตัว", "ปิดประตูเร็ว!", "ใครก็ได้ช่วยด้วย!"],
  plague: ["โรคระบาดมาอีกแล้ว", "ล้างมือบ่อยๆ นะ"],
  fest: ["งานรื่นเริงสนุกจัง!", "ไปเต้นที่ลานกัน", "ขนมงานวัดอร่อยมาก"],
  hero: ["ท่านผู้กล้ากลับมาแล้ว!", "ขอบคุณที่ปกป้องเมือง", "สู้ๆ นะท่าน!"],
  farm: ["ข้าวปีนี้งามดี", "อีกไม่นานก็เกี่ยวได้", "ดินดีจริงๆ"],
  wood: ["ไม้ท่อนนี้แข็งจริง", "ฟันอีกสองที", "ระวังต้นไม้ล้ม!"],
  forage: ["เจอเห็ดอีกแล้ว", "ผลไม้สุกพอดี", "ตะกร้าใกล้เต็มแล้ว"],
  build: ["อีกนิดก็เสร็จ", "ตอกตรงนี้อีกหน่อย", "หลังนี้ต้องสวยแน่"],
  smith: ["ตีเหล็กตอนยังร้อน!", "ดาบเล่มนี้คมกริบ"],
  market: ["ของดีราคาถูก มาดูก่อน!", "วันนี้ลดราคา!"],
  bakery: ["ขนมปังเพิ่งออกจากเตา", "หอมกลิ่นขนมปังไหม"],
  healer: ["ทานยาแล้วพักผ่อนนะ", "สมุนไพรหมดอีกแล้ว"],
  quarry: ["หินก้อนนี้ใหญ่จัง", "ฝุ่นเต็มตัวเลย"],
  mine: ["เจอแร่เส้นใหม่!", "ในเหมืองมืดจัง"],
  academy: ["ตำราเล่มนี้น่าสนใจ", "เรียนอีกนิดเดียว"],
  carryWood: ["ไม้มาส่งแล้ว", "หนักเอาเรื่อง"],
  carryFood: ["ได้อาหารมาเพียบ", "ของสดมาแล้ว"],
  lunch: ["ได้เวลากินข้าวเที่ยง", "กลับบ้านไปกินข้าวกัน"],
  eat: ["อร่อยจัง", "ข้าวฝีมือแม่อร่อยที่สุด", "ขออีกจาน"],
  home: ["เลิกงานแล้ว กลับบ้านกัน", "วันนี้เหนื่อยจัง"],
  morning: ["อรุณสวัสดิ์!", "อากาศเช้านี้สดชื่น", "วันนี้ต้องขยัน"],
  day: ["วันนี้แดดดีจัง", "ฟ้าใสดีนะ"],
  evening: ["เย็นนี้กินอะไรดี", "พระอาทิตย์ตกสวยจัง"],
  late: ["ง่วงแล้ว…", "ดึกแล้ว ไปนอนกัน"],
  winter: ["หนาวจัง ขอผ้าห่มหน่อย", "หิมะตกอีกแล้ว"],
  summer: ["ร้อนจนเหงื่อท่วม", "อยากกระโดดน้ำ"],
  kid: ["มาเล่นไล่จับกัน!", "แม่จ๋า ดูนี่สิ", "โตขึ้นจะเป็นผู้กล้า!", "จับไม่ได้หรอก!"],
  fighter: ["ฝึกดาบทุกวันไม่มีพัก", "พร้อมรบทุกเมื่อ"],
  t0: ["งานยังไม่เสร็จ ต้องรีบ", "ขยันไว้ก่อน"],
  t1: ["ขอพักอีกแป๊บนะ", "เดี๋ยวค่อยทำ…"],
  t2: ["เมื่อไหร่จะถึงเวลากินนะ", "หิวอีกแล้ว"],
  t3: ["กินนิดเดียวก็อิ่ม"],
};
const CHATS = [
  ["วันนี้งานหนักไหม", "หนักพอดู แต่ก็สนุก"], ["ได้ข่าวว่ามีประตูมิติเปิดใหม่", "น่ากลัวจัง อย่าเข้าใกล้นะ"],
  ["ข้าวราคาขึ้นอีกแล้ว", "ต้องปลูกเพิ่มแล้วล่ะ"], ["พรุ่งนี้ไปตลาดด้วยกันไหม", "ไปสิ จะซื้อผ้าใหม่"],
  ["ท่านผู้กล้าเก่งจริงๆ", "ได้ยินว่าล้มบอสได้ด้วย"], ["ลูกฉันเริ่มเดินแล้ว", "ยินดีด้วยนะ!"],
  ["หนาวขึ้นทุกวันเลย", "ต้องเก็บฟืนไว้เยอะๆ"], ["เห็นแสงไฟที่ป่าเมื่อคืนไหม", "อย่าไปนะ อาจเป็นสัตว์ประหลาด"],
  ["ช่วงนี้นอนไม่ค่อยหลับ", "ลองดื่มนมอุ่นๆ ดู"], ["ได้ยินเสียงกลองศึกไหม", "หวังว่าจะไม่มีสงครามนะ"],
  ["บ้านใหม่ข้างบ่อน้ำสวยดี", "ใครย้ายมาอยู่ล่ะ"], ["วันนี้ทำงานได้เยอะ", "เก่งมาก พักบ้างนะ"],
];
const SPOUSE_CHAT = [["กลับบ้านกันเถอะที่รัก", "รออีกเดี๋ยวนะ"], ["วันนี้เหนื่อยไหมจ๊ะ", "เห็นหน้าเธอก็หายเหนื่อย"]];
const POSTSAY = { smith: "smith", armory: "smith", market: "market", bakery: "bakery", healer: "healer", hospital: "healer", quarry: "quarry", mine: "mine", shaft: "mine", academy: "academy" };

// คำพูดของคนนี้ในช่วงเวลานี้ (กลุ่มเร่งด่วนก่อน แล้วค่อยตามงาน แล้วค่อยเรื่องทั่วไป)
export function lineOf(env, p, slot) {
  const { sim, hour, season, hero } = env, nat = sim.nations[p.nation], kid = YEAR(sim, p) < CFG.ADULT_AGE;
  const urgent = [], now = [], flavor = [];
  if (env.raided && env.raided.has(p.nation)) urgent.push("raid");
  if (p.sick > sim.t) urgent.push("sick");
  if (p.thirst) urgent.push("thirst");
  if (p.hunger > 40) urgent.push("hungry");
  if (p.home < 0 && !kid) urgent.push("homeless");
  if (nat.plague > sim.t) now.push("plague");
  if (nat.festival && nat.festival > sim.t - CFG.DAY) now.push("fest");
  if (hero && hero.nation === p.nation && Math.hypot(hero.x - p.x, hero.y - p.y) < 5) now.push("hero");
  if (p.carry) now.push(p.carry.kind === "wood" ? "carryWood" : "carryFood");
  else if (p.state === "work" && p.job) {
    if (p.job === "post") { const b = sim.buildings[p.bld], k = b && POSTSAY[b.type]; if (k) now.push(k); }
    else if (SAY[p.job]) now.push(p.job);
  }
  if (p.state === "eat") now.push("eat");
  if (p.state === "tolunch") now.push("lunch");
  if (p.state === "gohome" && hour >= 17) now.push("home");
  if (p.mood < 35) now.push(nat.tax === "high" ? "tax" : "sad");
  if (kid) flavor.push("kid", "kid");
  else {
    flavor.push("t" + Math.min(3, p.trait));
    if (p.cls && p.gear) flavor.push("fighter");
    flavor.push(hour < 9 ? "morning" : hour < 17 ? "day" : hour < 21 ? "evening" : "late");
    if (season === 3) flavor.push("winter"); else if (season === 1) flavor.push("summer");
  }
  const r = H(p.id, slot), grp = urgent.length && r % 10 < 7 ? urgent : now.length && r % 10 < 8 ? now : flavor.length ? flavor : now.length ? now : urgent;
  if (!grp.length) return "";
  const key = grp[(r >>> 4) % grp.length];
  return pick(SAY[key] || SAY.day, p.id, slot + 7);
}

/* ---------- อีโมต: รูปพิกเซล 7 ช่อง ---------- */
const EMO = {
  heart: ["#ff5a7a", [".XX.XX.", "XXXXXXX", "XXXXXXX", ".XXXXX.", "..XXX..", "...X..."]],
  rain: ["#8aa0b8", ["..XXX..", ".XXXXX.", "XXXXXXX", "o......", ".o.o.o.", "o.o.o.."]],
  drop: ["#4ab0ff", ["...X...", "..XXX..", ".XXXXX.", ".XXXXX.", "..XXX.."]],
  food: ["#e0b070", ["o.o.o..", ".o.o.o.", "XXXXXXX", ".XXXXX.", "..XXX.."]],
  sick: ["#e04848", ["..XXX..", "..XXX..", "XXXXXXX", "XXXXXXX", "..XXX..", "..XXX.."]],
  note: ["#ffd24a", ["...XX..", "...X.X.", "...X...", ".XXX...", "XXXX...", ".XX...."]],
  alarm: ["#ff4040", ["..XX...", "..XX...", "..XX...", "..XX...", ".......", "..XX..."]],
  home: ["#c08050", ["...X...", "..XXX..", ".XXXXX.", "XXXXXXX", ".X...X.", ".X.XXX."]],
};
function emoteOf(env, p) {
  if (env.raided && env.raided.has(p.nation)) return "alarm";
  if (p.sick > env.sim.t) return "sick";
  if (p.thirst) return "drop";
  if (p.hunger > 40) return "food";
  if (p.home < 0 && YEAR(env.sim, p) >= CFG.ADULT_AGE) return "home";
  if (p.mood < 35) return "rain";
  if (p.mood >= 80) return "heart";
  { const f = env.sim.nations[p.nation].festival; if (f && f > env.sim.t - CFG.DAY) return "note"; }
  return null;
}
function drawEmote(ctx, kind, cx, by, z) {
  const [col, rows] = EMO[kind], w = 9 * z, h = (rows.length + 2) * z, x = Math.round(cx - w / 2), y = Math.round(by - h);
  ctx.fillStyle = "rgba(10,12,20,.85)"; ctx.fillRect(x - z, y - z, w + 2 * z, h + 2 * z);
  ctx.fillStyle = "#fff8e8"; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = "#fff8e8"; ctx.fillRect(Math.round(cx - z), y + h, 2 * z, z);
  for (let r = 0; r < rows.length; r++) for (let c = 0; c < 7; c++) {
    const ch = rows[r][c]; if (ch === ".") continue;
    ctx.fillStyle = ch === "o" ? (kind === "rain" ? "#4aa8ff" : "#c8c8c8") : col; ctx.fillRect(x + (c + 1) * z, y + (r + 1) * z, z, z);
  }
}

/* ---------- บับเบิลคำพูด ---------- */
function drawBubble(ctx, text, cx, by, dpr, boxes, tint) {
  const fs = Math.round(11 * dpr); ctx.font = `600 ${fs}px "Noto Sans Thai", "Leelawadee UI", Tahoma, sans-serif`;
  const tw = Math.ceil(ctx.measureText(text).width), pw = tw + 12 * dpr, ph = fs + 10 * dpr;
  let x = Math.round(cx - pw / 2), y = Math.round(by - ph - 5 * dpr);
  for (let i = 0; i < 3; i++) { const hit = boxes.find(b => x < b[0] + b[2] && x + pw > b[0] && y < b[1] + b[3] && y + ph > b[1]); if (!hit) break; y = hit[1] - ph - 2 * dpr; }
  boxes.push([x, y, pw, ph]);
  const r = 5 * dpr;
  ctx.fillStyle = "rgba(10,12,20,.9)"; rr(ctx, x - dpr, y - dpr, pw + 2 * dpr, ph + 2 * dpr, r + dpr); ctx.fill();
  ctx.fillStyle = tint || "#fffaf0"; rr(ctx, x, y, pw, ph, r); ctx.fill();
  const tx = Math.round(Math.min(Math.max(cx, x + 8 * dpr), x + pw - 8 * dpr));
  ctx.beginPath(); ctx.moveTo(tx - 4 * dpr, y + ph - dpr); ctx.lineTo(tx, y + ph + 5 * dpr); ctx.lineTo(tx + 3 * dpr, y + ph - dpr); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#2a2018"; ctx.textBaseline = "middle"; ctx.textAlign = "left"; ctx.fillText(text, x + 6 * dpr, y + ph / 2 + dpr * 0.5);
}
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

/* ---------- ฝุ่น ประกายไฟ เศษไม้ ตอนทำงาน ---------- */
const WORKFX = { farm: ["#7a5a32", 1], wood: ["#d8b070", 1], forage: ["#5fae4a", 0], build: ["#c8bea8", 0], smith: ["#ffcf5a", 2], armory: ["#ffcf5a", 2], quarry: ["#a8a8a8", 0], mine: ["#9a9aa8", 0], shaft: ["#9a9aa8", 0], bakery: ["#f4e2c0", 0], jeweler: ["#9ff0ff", 2], weaver: ["#e0a0d0", 0] };
const SMOKY = new Set(["smith", "armory", "bakery", "tavern", "winery", "jeweler", "weaver", "sawmill", "hospital", "healer", "academy", "mine", "shaft"]);

export function createLife() {
  const face = new Map();
  let seen = [];
  return {
    // ทิศที่หัน: ตามทางที่เดินล่าสุด ยืนอยู่ก็หันทางเดิม
    facing(p, x, moving) {
      const f = face.get(p.id); let d = f ? f.d : (p.id % 2 ? -1 : 1);
      if (f && moving && Math.abs(x - f.x) > 0.003) d = x < f.x ? -1 : 1;
      face.set(p.id, { x, d }); return d;
    },
    // โยกตัว: เดินเด้งขึ้นลง ยืนหายใจ เด็กกระโดดเล่น (หน่วยเป็นพิกเซลภาพ)
    bob(p, moving, walk, kid, now) {
      const t = now / 1000 + (p.id % 13) * 0.41;
      if (moving) return walk ? 1 : 0;
      if (kid && (p.state === "idle" || p.state === "stroll")) { const ph = (t * 0.9) % 1; return ph < 0.25 ? Math.round(Math.sin(ph / 0.25 * Math.PI) * 3) : 0; }
      if (p.state === "work") return 0;
      return Math.sin(t * 2.1) > 0.6 ? 1 : 0;
    },
    // เศษของกระเด็นจากเครื่องมือ: สีตามอาชีพหรือตามอาคารที่ประจำ
    workFx(ctx, sim, p, px, py, w, h, dir, now) {
      if (p.state !== "work" || !p.job) return;
      const key = p.job === "post" ? (sim.buildings[p.bld] || {}).type : p.job, f = WORKFX[key]; if (!f) return;
      const k = w / 10, hx = px + w / 2 + dir * w * 0.55, hy = py + h * 0.82;
      for (let i = 0; i < 4; i++) {
        const ph = (now / (f[1] === 2 ? 420 : 640) + i / 4 + (p.id % 7) * 0.13) % 1, sd = H(p.id, i + Math.floor(now / 640 + i / 4)) % 100 / 100;
        const vx = dir * (0.4 + sd * 1.2) * (i % 2 ? 1 : -0.6), up = f[1] === 2 ? 5 + sd * 4 : 3 + sd * 3;
        const x = hx + vx * ph * 6 * k, y = hy - (up * ph - 9 * ph * ph) * k, sz = Math.max(1, Math.round(k * (f[1] === 2 ? 0.8 : 1.1)));
        ctx.globalAlpha = 1 - ph * 0.8; ctx.fillStyle = f[1] === 2 && ph < 0.3 ? "#fff6c0" : f[0]; ctx.fillRect(Math.round(x), Math.round(y), sz, sz);
      }
      ctx.globalAlpha = 1;
    },
    // จดตำแหน่งหัวของทุกคนที่วาดในเฟรมนี้ ไว้วาดบับเบิลและอีโมตทับทีหลัง
    note(p, x, y) { seen.push({ p, x, y }); },
    clear() { seen = []; },
    // ควันจากปล่อง: อาคารที่มีคนทำงานอยู่ และบ้านที่กำลังหุงข้าว (วาดก่อนกลางคืนเพื่อให้มืดตามฉาก)
    smoke(ctx, env, vis) {
      const { sim, cam, now, byId, hour, awake } = env, k = cam.s / 16;
      for (const b of sim.buildings) {
        if (b.type === "gone" || b.type === "site" || b.broken || !vis(b.x, b.y, 2)) continue;
        let on = false;
        if (b.type === "house") on = env.eating.has(b.id) || (hour >= 17 && hour < 20 && awake.has(b.id));
        else if (SMOKY.has(b.type) && b.worker) { const w = byId.get(b.worker); on = !!w && w.state === "work" && w.bld === b.id; }
        if (!on) continue;
        const cx = cam.x + (b.x + 0.68) * cam.s, cy = cam.y + (b.y - 0.15) * cam.s;
        for (let i = 0; i < 3; i++) {
          const ph = (now / 2200 + i / 3 + (b.id % 5) * 0.21) % 1, r = Math.max(1, Math.round((1.5 + ph * 2.5) * k));
          ctx.globalAlpha = 0.5 * (1 - ph); ctx.fillStyle = b.type === "smith" || b.type === "armory" ? "#5a5560" : "#d8d4cc";
          ctx.fillRect(Math.round(cx + Math.sin(ph * 5 + b.id) * 2 * k - r / 2), Math.round(cy - ph * 18 * k - r / 2), r, r);
        }
      }
      ctx.globalAlpha = 1;
    },
    // ชั้นบน: z ลอยจากบ้านที่มีคนนอน อีโมต บับเบิล และคู่ที่คุยกันตอนเย็น
    overlay(ctx, env, vis) {
      const { sim, cam, dpr, now, hour, sel } = env, k = cam.s / 16, z = Math.max(1, Math.round(Math.min(2.2 * dpr, k * 0.9)));
      ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
      for (const [hid, n] of env.sleepers) {                 // คนที่นอนอยู่ในบ้าน: z ลอยขึ้นจากหลังคา
        const b = sim.buildings[hid]; if (!b || b.type !== "house" || !vis(b.x, b.y, 1)) continue;
        const cx = cam.x + (b.x + 0.5) * cam.s, cy = cam.y + (b.y - 0.1) * cam.s;
        for (let i = 0; i < Math.min(2, n); i++) {
          const ph = (now / 2600 + i * 0.5 + (hid % 7) * 0.17) % 1, fs = Math.round((7 + ph * 5) * dpr);
          ctx.globalAlpha = Math.min(1, (1 - ph) * 1.6); ctx.font = `700 ${fs}px sans-serif`; ctx.fillStyle = "#0a0c18"; ctx.fillText("z", cx + (ph * 10 + 1) * dpr + Math.sin(ph * 6) * 3 * dpr, cy - ph * 22 * dpr + dpr);
          ctx.fillStyle = "#cfe0ff"; ctx.fillText("z", cx + ph * 10 * dpr + Math.sin(ph * 6) * 3 * dpr, cy - ph * 22 * dpr);
        }
      }
      ctx.globalAlpha = 1; ctx.restore();
      const boxes = [], said = new Set(), slot = Math.floor(now / 5000), inSlot = now % 5000;
      // คู่ที่ยืนใกล้กันตอนเย็นคุยกันเป็นบทสั้นๆ (มากสุด 2 คู่บนจอ)
      if (hour >= 17 && hour < 21) {
        const idle = seen.filter(e => (e.p.state === "idle" || e.p.state === "stroll") && YEAR(sim, e.p) >= CFG.ADULT_AGE);
        let pairs = 0;
        for (let i = 0; i < idle.length && pairs < 2; i++) for (let j = i + 1; j < idle.length && pairs < 2; j++) {
          const a = idle[i], b = idle[j]; if (said.has(a.p.id) || said.has(b.p.id) || Math.hypot(a.p.x - b.p.x, a.p.y - b.p.y) > 1.8) continue;
          const sl = Math.floor(now / 8000), pid = Math.min(a.p.id, b.p.id) * 7 + Math.max(a.p.id, b.p.id); if (H(pid, sl) % 3 === 0) continue;
          const lines = a.p.spouse === b.p.id ? SPOUSE_CHAT : CHATS, dlg = pick(lines, pid, sl), t = now % 8000, [s1, s2] = a.p.id < b.p.id ? [a, b] : [b, a];
          said.add(a.p.id); said.add(b.p.id); pairs++;
          if (t < 3600) drawBubble(ctx, dlg[0], s1.x, s1.y, dpr, boxes); else if (t < 7200) drawBubble(ctx, dlg[1], s2.x, s2.y, dpr, boxes, "#eef6ff");
        }
      }
      // คนที่เลือกไว้พูดตลอด แล้วสุ่มอีกไม่เกิน 3 คนต่อรอบ 5 วินาที
      const selP = sel && sel.kind === "person" ? seen.find(e => e.p.id === sel.id) : null;
      if (selP && !said.has(selP.p.id)) { const ln = lineOf(env, selP.p, slot); if (ln) { drawBubble(ctx, ln, selP.x, selP.y, dpr, boxes, "#fff4d0"); said.add(selP.p.id); } }
      if (inSlot < 3800) {
        const cand = seen.filter(e => !said.has(e.p.id) && H(e.p.id, slot) % 100 < 9).sort((a, b) => H(a.p.id, slot) - H(b.p.id, slot));
        let shown = 0;
        for (const e of cand) { if (shown >= 3) break; const ln = lineOf(env, e.p, slot); if (!ln) continue; drawBubble(ctx, ln, e.x, e.y, dpr, boxes); said.add(e.p.id); shown++; }
      }
      // อีโมตเหนือหัว: ขึ้นเป็นช่วงๆ ไม่พร้อมกันทั้งเมือง
      for (const e of seen) {
        if (said.has(e.p.id)) continue;
        const kind = emoteOf(env, e.p); if (!kind) continue;
        const ph = (now / 1000 + (e.p.id % 17) * 0.53) % 9; if (ph > 2.6 && kind !== "alarm") continue;
        drawEmote(ctx, kind, e.x, e.y - 2 * z - (ph < 0.2 ? (0.2 - ph) * 20 * z : 0), z);
      }
    },
  };
}

/* ---------- การ์ดคน: ครอบครัว เหตุผลของอารมณ์ และบันทึกชีวิต ---------- */
export function moodWhy(sim, p) {
  const out = [], nat = sim.nations[p.nation];
  if (p.thirst) out.push([-15, "ขาดน้ำ บ่อน้ำไกลบ้าน"]);
  if (p.hunger > 40) out.push([-20, "หิว"]);
  if (p.home < 0) out.push([-15, "ไม่มีบ้าน"]);
  if (p.sick > sim.t) out.push([-10, "ป่วย"]);
  if (p.glad > sim.t) out.push([REQ_GLAD, "ได้ตามที่ขอไว้"]);
  for (const [v, why] of nat.mood || []) if (!/\d+ คน/.test(why)) out.push([v, why]);
  return out.sort((a, b) => Math.abs(b[0]) - Math.abs(a[0]));
}
export function family(sim, p) {
  const by = id => sim.people.find(q => q.id === id);
  const kids = sim.people.filter(q => q.mother === p.id || q.father === p.id);
  return { mother: p.mother ? by(p.mother) : null, father: p.father ? by(p.father) : null, kids };
}
export function lifeLog(sim, p) {
  const YL = CFG.DAY * CFG.DAYS_PER_SEASON * 4, yr = t => Math.max(0, Math.floor((t - p.born) / YL)), out = [], nat = sim.nations[p.nation];
  const moved = (sim.log || []).some(l => l.text && l.text.startsWith(p.name + " อพยพ"));
  out.push([0, moved ? `ย้ายมาอยู่${nat.name}` : `เกิดที่${nat.name}`]);
  if (p.cls && CLASSES[p.cls]) out.push([CFG.ADULT_AGE, `โตเป็นผู้ใหญ่ ได้เป็น${CLASSES[p.cls].name}`]);
  const f = family(sim, p);
  if (p.spouse) { const sp = sim.people.find(q => q.id === p.spouse); const first = f.kids.length ? Math.min(...f.kids.map(k => yr(k.born))) : null; out.push([first !== null ? Math.max(CFG.ADULT_AGE, first - 1) : CFG.ADULT_AGE + 0.5, `แต่งงานกับ${sp ? sp.name : "คู่ครอง"}`]); }
  for (const k of f.kids) out.push([yr(k.born), `มีลูก${k.sex === "M" ? "ชาย" : "สาว"} ชื่อ${k.name}${k.alive ? "" : " (จากไปแล้ว)"}`]);
  for (const l of sim.log || []) if (l.nation === p.nation && l.text && l.text.includes(p.name) && !l.text.startsWith(p.name + " อพยพ")) out.push([yr(l.t), l.text]);
  if (p.sick > sim.t) out.push([ageYears(sim, p), "ป่วยอยู่ตอนนี้"]);
  return out.sort((a, b) => a[0] - b[0]).slice(-8);
}
export const jobName = p => p.job ? JOBS[p.job] : "";
export const traitName = p => TRAITS[p.trait] ? TRAITS[p.trait].name : "";
