// หน้าจอเกม: วาดโลก รับการเลื่อน/ซูม/แตะ และเดินเวลา
import { CFG, SEASONS, TRAITS, BUILD, POLICIES, JOBS, CLASSES, MONSTERS, NATIONS, PATHS, counter, beats } from "./config.js";
import { generateWorld, tileRGB, hash, T } from "./world.js";
import { createSim, step, clock, ageYears, isNight, command, serializeSim, restoreInto } from "./sim.js";
import { buildSprites, TOOL, DECOR } from "./sprites.js";
import { buildArt, HOUSE, STORE, CASTLE, CAMP } from "./art.js";
import { createNet } from "./net.js";
import { GOODS, GOOD_IDS, TAXES, SMITH, SHOP, price, capacity, hasMarket, feastCost, nameOf as dealName } from "./economy.js";
import { ECO } from "./art.js";
import { createTerrain, CH } from "./terrain.js";
import { createFxLayer } from "./fx.js";
import { createAction, enter, leave, escort, strike, update as actUpdate, maxHp, xpNeed, SLOTS, RARITY, itemText, itemScore } from "./action.js";
import { RANKS, rankOf, allied, wellsNeeded } from "./society.js";
import { buildHeroArt, HERO } from "./heroart.js";

const world = generateWorld(), origTiles = world.tile.slice(), sim = createSim(world), n = world.n;
const spr = buildSprites(), art = buildArt();
const shade = new Float32Array(n * n);      // แสงเงาตามความชัน แสงมาจากซ้ายบน
const decorOf = new Int8Array(n * n).fill(-1);
for (let i = 0; i < n * n; i++) {
  const x = i % n, y = (i / n) | 0, k = world.tile[i], h = hash(x, y, 91);
  if (x > 0 && y > 0 && x < n - 1 && y < n - 1 && k > T.WATER)
    shade[i] = Math.max(-0.22, Math.min(0.22, (world.elev[i + 1 + n] - world.elev[i - 1 - n]) * 7));
  if (k === T.GRASS) decorOf[i] = h < 0.004 ? DECOR.STONE : h < 0.008 ? DECOR.RUIN : h < 0.03 ? DECOR.FLOWERS : -1;
  else if (k === T.SWAMP) decorOf[i] = h < 0.04 ? DECOR.MUSHROOM : -1;
  else if (k === T.TUNDRA || k === T.SNOW || k === T.MOUNT) decorOf[i] = h < 0.012 ? DECOR.CRYSTAL : -1;
  else if (k === T.DESERT) decorOf[i] = h < 0.008 ? DECOR.BONES : h < 0.011 ? DECOR.RUIN : -1;
}
const terrain = createTerrain(world, art, spr.decor, decorOf);
let frameNo = 0;
const act = createAction(sim), hart = buildHeroArt(NATIONS);
const input = { mx: 0, my: 0, attack: false, skill: false, potion: false, path: -1 }, keys = new Set();
let stick = null;                        // จอยสติ๊กลอย: { id, x0, y0, x, y } หน่วยพิกเซลจอ
const fxl = createFxLayer();
let net = null;                          // โหมดหลายคน: ตัวเชื่อมต่อกับเซิร์ฟเวอร์ (null = เล่นคนเดียวในเครื่อง)
// ทุกคำสั่งต่อโลกผ่านทางนี้: เล่นคนเดียวใช้ทันที หลายคนส่งให้เซิร์ฟเวอร์แล้วรอผล
const order = (cmd, cb) => { if (net) net.order(cmd, cb); else { const r = command(sim, cmd); if (cb) cb(r); } };
const heroState = p => ({ x: +p.x.toFixed(2), y: +p.y.toFixed(2), hp: Math.round(p.hp), max: maxHp(act, p), lvl: p.lvl, xp: Math.round(p.xp), fx: +act.face.x.toFixed(2), fy: +act.face.y.toFixed(2), mv: act.moving ? 1 : 0, sw: act.swing > 0 ? 1 : 0 });
let me = -1;                             // ประเทศของผู้เล่น
let mode = null;                         // null | { type: "build", kind } | { type: "move", person }

const cv = document.getElementById("cv"), ctx = cv.getContext("2d");
const mapCv = document.createElement("canvas"); mapCv.width = mapCv.height = n;
const mapG = mapCv.getContext("2d");
const cam = { x: 0, y: 0, s: 1 };
const DETAIL = 8;                        // ตั้งแต่กี่พิกเซลต่อช่องจึงวาดลายพื้นและตัวคนแบบละเอียด
let frameDt = 0;
let dpr = 1, speed = 1, acc = 0, last = performance.now(), paintedSeason = -1;
let sel = null;                          // { kind: "person" | "nation", id }

/* ---------- แผนที่ภาพรวม 1 พิกเซลต่อช่อง ---------- */
function paintOverview(season) {
  const img = mapG.createImageData(n, n), d = img.data;
  for (let i = 0; i < n * n; i++) {
    const c = tileRGB(world, i, season), j = (hash(i % n, (i / n) | 0, 7) - 0.5) * 16, m = 1 + shade[i] * 1.4;
    d[i * 4] = c[0] * m + j; d[i * 4 + 1] = c[1] * m + j; d[i * 4 + 2] = c[2] * m + j; d[i * 4 + 3] = 255;
  }
  mapG.putImageData(img, 0, 0);
  paintedSeason = season;
}
function repaintDirty(season) {
  for (const i of sim.dirty) {
    terrain.invalidate(i);
    const c = tileRGB(world, i, season);
    mapG.fillStyle = `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
    mapG.fillRect(i % n, (i / n) | 0, 1, 1);
  }
  sim.dirty.length = 0;
}

/* ---------- วาด ---------- */
function resize() {
  const r = cv.getBoundingClientRect();
  dpr = window.devicePixelRatio || 1;
  cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
}
function fit() {
  cam.s = Math.min(cv.width, cv.height) / n * 0.98;
  cam.x = (cv.width - n * cam.s) / 2; cam.y = (cv.height - n * cam.s) / 2;
}
const SX = x => Math.round(cam.x + x * cam.s), SY = y => Math.round(cam.y + y * cam.s);

function draw(c) {
  const W = cv.width, H = cv.height, s = cam.s, season = c.season, detail = s >= DETAIL;
  const nightNow = nightAlpha(c), glows = [];
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = "#0b0d12"; ctx.fillRect(0, 0, W, H);
  const x0 = Math.max(0, Math.floor(-cam.x / s)), x1 = Math.min(n, Math.ceil((W - cam.x) / s));
  const y0 = Math.max(0, Math.floor(-cam.y / s)), y1 = Math.min(n, Math.ceil((H - cam.y) / s));

  ctx.drawImage(mapCv, cam.x, cam.y, n * s, n * s);
  if (detail) {                                   // พื้นแบบละเอียด วาดเป็นก้อนแล้วเก็บไว้ ก้อนที่ยังไม่เสร็จเห็นแผนที่ภาพรวมไปก่อน
    frameNo++;
    for (let cy = Math.floor(y0 / CH); cy * CH < y1; cy++) for (let cx = Math.floor(x0 / CH); cx * CH < x1; cx++) {
      const im = terrain.get(cx, cy, season, frameNo);
      if (im) { const dx = SX(cx * CH), dy = SY(cy * CH); ctx.drawImage(im, dx, dy, SX(cx * CH + CH) - dx, SY(cy * CH + CH) - dy); }
    }
    terrain.work(season, (x0 + x1) / 2 / CH - 0.5, (y0 + y1) / 2 / CH - 0.5, 9, frameNo);
    if (nightNow > 0.2) for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const dc = decorOf[y * n + x];
      if (dc >= 0 && world.tile[y * n + x] !== T.FOREST) glows.push([dc, SX(x), SY(y), SX(x + 1) - SX(x), SY(y + 1) - SY(y)]);
    }
  }

  const vis = (x, y, m) => x >= x0 - m && x <= x1 + m && y >= y0 - m && y <= y1 + m;
  const night = nightAlpha(c), lights = [];

  const ents = [], k = s / 16;                     // k = พิกเซลจอต่อพิกเซลภาพ
  // วางภาพโดยยึดกึ่งกลางขอบล่างไว้ที่จุด (wx, wy) ของโลก
  const stamp = (im, sx, sw, wx, wy) => {
    const w = Math.round(sw * k), h = Math.round(im.height * k), px = Math.round(cam.x + wx * s - w / 2), py = Math.round(cam.y + wy * s - h);
    ctx.drawImage(im, sx, 0, sw, im.height, px, py, w, h);
    return [px, py];
  };
  for (const b of sim.buildings) {
    if (b.type === "capital" || b.type === "gone" || !vis(b.x, b.y, 3)) continue;
    if (!detail) {
      if (s < 1.5 || b.type === "farm") continue;
      ctx.fillStyle = b.type === "house" ? "#3a2c20" : "#777"; ctx.fillRect(SX(b.x), SY(b.y), Math.max(1, s), Math.max(1, s));
    } else if (b.type === "farm") {
      const st = SEASONS[season].farm === 0 ? 4 : Math.min(3, Math.floor(b.growth / 25));
      ctx.drawImage(art.farms, st * 16, 0, 16, 16, SX(b.x), SY(b.y), SX(b.x + 1) - SX(b.x), SY(b.y + 1) - SY(b.y));
    } else ents.push({ y: b.y + 1, b });
  }
  for (const nat of sim.nations) {
    if (!vis(nat.cx, nat.cy, 6)) continue;
    if (detail) ents.push({ y: nat.cy + 1.5, nat });
    else {
      const px = SX(nat.cx + 0.5), py = SY(nat.cy + 0.5), r = 5 * dpr;
      ctx.fillStyle = "#000"; ctx.fillRect(px - r - dpr, py - r - dpr, 2 * r + 2 * dpr, 2 * r + 2 * dpr);
      ctx.fillStyle = nat.color; ctx.fillRect(px - r, py - r, 2 * r, 2 * r);
    }
  }
  const lit = (o, wins) => { if (night > 0.2) for (const w of wins) lights.push([o[0] + w[0] * k, o[1] + w[1] * k, w[2] * k, w[3] * k]); };
  if (!detail) drawPeopleDots(vis);
  else {
    for (const p of sim.people) if (p.alive && (p.state !== "sleep" || p === act.hero) && vis(p.x, p.y, 1)) ents.push({ y: p.y, p });
    for (const m of act.monsters) if (!m.pvp && vis(m.x, m.y, 2)) ents.push({ y: m.y, m });
    for (const m of act.allies) if (vis(m.x, m.y, 2)) ents.push({ y: m.y, m, ally: true });
    drawZones();
    if (!act.hero) for (const m of sim.beasts) if (vis(m.x, m.y, 2)) ents.push({ y: m.y, m });
    for (const cv of sim.caravans) if (vis(cv.x, cv.y, 2)) ents.push({ y: cv.y, cv });
    ents.sort((a, b) => a.y - b.y);
    const walk = Math.floor(performance.now() / 220) % 2;
    for (const e of ents) {
      if (e.p) { if (e.p === act.hero) drawHero(e.p, act); else if (e.p.controlled && e.p.cls) drawHero(e.p, remoteHero(e.p)); else drawPerson(e.p, walk); }
      else if (e.m) drawMonster(e.m, e.ally);
      else if (e.cv) drawCaravan(e.cv);
      else if (e.nat) lit(stamp(art.nations[e.nat.id].castle, 0, CASTLE.w, e.nat.cx + 0.5, e.nat.cy + 1.6), CASTLE.win);
      else {
        const b = e.b, A = art.nations[b.nation];
        if (b.type === "site") stamp(art.site, Math.min(2, Math.floor(b.progress / BUILD[b.kind].work * 3)) * 30, 30, b.x + 0.5, b.y + 1.05);
        else if (b.type === "store") stamp(A.store, 0, STORE.w, b.x + 0.5, b.y + 1.05);
        else if (b.type === "camp") stamp(A.camp, 0, CAMP.w, b.x + 0.5, b.y + 1.05);
        else if (A.eco[b.type]) stamp(A.eco[b.type], 0, ECO.w, b.x + 0.5, b.y + 1.05);
        else lit(stamp(A.house[b.id % 3], 0, HOUSE.w, b.x + 0.5, b.y + 1.05), HOUSE.win);
      }
    }
  }

  if (night > 0) { ctx.fillStyle = `rgba(8,12,44,${night})`; ctx.fillRect(0, 0, W, H); }
  ctx.fillStyle = "#ffd76a";
  for (const l of lights) ctx.fillRect(Math.round(l[0]), Math.round(l[1]), Math.ceil(l[2]), Math.ceil(l[3]));
  for (const gl of glows) ctx.drawImage(spr.decor, gl[0] * 16, 16, 16, 16, gl[1], gl[2], gl[3], gl[4]);

  // เอฟเฟกต์ pixelfx: ของประจำเมืองหลวง ควันตอนสร้างเสร็จ และอากาศตามฤดู
  const used = new Set();
  const put = (live, wx, wy, scale) => {
    const k = scale * s / 16;
    ctx.drawImage(live.canvas, Math.round(cam.x + wx * s - live.ox * k), Math.round(cam.y + wy * s - live.oy * k), Math.round(live.w * k), Math.round(live.h * k));
  };
  if (detail) {
    for (const nat of sim.nations) {
      if (!vis(nat.cx, nat.cy, 5)) continue;
      const a = fxl.forCapital(nat.id, night > 0.2);
      if (a) { used.add(a.live); put(a.live, nat.cx + 3.6, nat.cy + 2.0, a.scale); }
    }
    for (const b of fxl.bursts) put(b.live, b.x + 0.5, b.y + 0.9, 0.45);
    for (const f of fxl.actions) {                // เอฟเฟกต์ต่อสู้ หมุนตามทิศที่ฟัน
      const q = f.scale * s / 16, L = f.live;
      ctx.save(); ctx.translate(Math.round(cam.x + f.x * s), Math.round(cam.y + f.y * s)); ctx.rotate(f.ang);
      ctx.drawImage(L.canvas, -L.ox * q, -L.oy * q, L.w * q, L.h * q); ctx.restore();
    }
    drawShotsAndTexts();
  }
  // หิมะตกเฉพาะเมื่อกลางจออยู่ในเขตหนาว ทะเลทรายหน้าหนาวไม่มีหิมะ
  const ci = Math.max(0, Math.min(n - 1, Math.floor((H / 2 - cam.y) / s))) * n + Math.max(0, Math.min(n - 1, Math.floor((W / 2 - cam.x) / s)));
  let wth = fxl.weatherFor(season, night > 0.2);
  if (season === 3 && world.temp[ci] + SEASONS[3].dt > 0.3) wth = null;
  if (wth) {
    const wk = Math.max(1, Math.round(s / 20)), tw = wth.w * wk, th = 150 * wk;   // ปูซ้ำให้เต็มจอ ขนาดเม็ดคงที่เทียบกับโลก
    ctx.globalAlpha = 0.6;
    for (let ty = 0; ty < H; ty += th) for (let tx = 0; tx < W; tx += tw) ctx.drawImage(wth.canvas, 0, 0, wth.w, 150, tx, ty, tw, th);
    ctx.globalAlpha = 1;
  }
  fxl.tick(frameDt, used, wth);

  if (me >= 0) {                                  // เส้นเขตแดนของเรา
    const nat = sim.nations[me];
    ctx.strokeStyle = mode && mode.type === "build" ? "rgba(255,226,120,.95)" : "rgba(255,226,120,.45)";
    ctx.lineWidth = 2 * dpr; ctx.setLineDash([8 * dpr, 6 * dpr]);
    ctx.beginPath(); ctx.arc(cam.x + (nat.cx + 0.5) * s, cam.y + (nat.cy + 0.5) * s, CFG.TERRITORY * s, 0, Math.PI * 2); ctx.stroke();
    for (const b of sim.buildings) if (b.nation === me && b.type === "store") {
      ctx.beginPath(); ctx.arc(cam.x + (b.x + 0.5) * s, cam.y + (b.y + 0.5) * s, CFG.STORE_RADIUS * s, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.setLineDash([]);
  }

  ctx.font = `600 ${12 * dpr}px system-ui,'Noto Sans Thai',sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "bottom";
  for (const nat of sim.nations) {
    if (!vis(nat.cx, nat.cy, 4)) continue;
    const px = SX(nat.cx + 0.5), py = detail ? SY(nat.cy - 4.5) : SY(nat.cy + 0.5) - 8 * dpr;
    ctx.lineWidth = 3 * dpr; ctx.strokeStyle = "rgba(0,0,0,.85)"; ctx.strokeText(nat.name, px, py);
    ctx.fillStyle = nat.color; ctx.fillText(nat.name, px, py);
  }
}

function nightAlpha(c) {
  const h = c.hour + c.minute / 60;
  if (h >= 21 || h < 4) return 0.5;
  if (h >= 19) return (h - 19) / 2 * 0.5;
  if (h < 6) return (6 - h) / 2 * 0.5;
  return 0;
}
const jitter = (id, k) => (((id * k) % 7) - 3) * 0.07;

function drawPeopleDots(vis) {
  const s = cam.s, r = Math.max(1.5 * dpr, s * 0.45);
  for (const p of sim.people) {
    if (!p.alive || p.state === "sleep" || !vis(p.x, p.y, 1)) continue;
    ctx.fillStyle = sim.nations[p.nation].color;
    ctx.fillRect(cam.x + p.x * s - r / 2, cam.y + p.y * s - r / 2, r, r);
  }
  if (sel && sel.kind === "person") {
    const p = sim.people.find(q => q.id === sel.id);
    if (p) { ctx.strokeStyle = "#fff"; ctx.lineWidth = 2 * dpr; ctx.strokeRect(cam.x + p.x * s - 6 * dpr, cam.y + p.y * s - 6 * dpr, 12 * dpr, 12 * dpr); }
  }
}
function drawPerson(p, walk) {
  const s = cam.s, w = Math.round(s * 0.625), h = Math.round(s * 0.875);
  const child = ageYears(sim, p) < CFG.ADULT_AGE ? 1 : 0;
  const moving = p.path && p.pi < p.path.length && speed > 0;
  const img = spr.nations[p.nation].people[p.undead ? `U${moving ? walk : 0}` : `${p.sex}${moving ? walk : 0}${p.id % 3}${child}`];
  const px = Math.round(cam.x + (p.x + jitter(p.id, 5)) * s - w / 2), py = Math.round(cam.y + (p.y + jitter(p.id, 11)) * s - h + s * 0.2);
  ctx.fillStyle = "rgba(0,0,0,.28)"; ctx.fillRect(px, py + h - Math.ceil(s * 0.06), w, Math.ceil(s * 0.08));
  ctx.drawImage(img, px, py, w, h);
  const u = w / 10;
  if (p.carry) ctx.drawImage(spr.tools, (p.carry.kind === "wood" ? TOOL.log : TOOL.food) * 5, 0, 5, 8, px - u * 3, py + u * 3, u * 5, u * 8);
  else if (p.job && (p.state === "work" || p.state === "go")) {
    const bob = p.state === "work" && Math.floor(performance.now() / 300) % 2 ? u : 0;
    ctx.drawImage(spr.tools, TOOL[p.job] * 5, 0, 5, 8, px + u * 6, py + u * 2 + bob, u * 5, u * 8);
  }
  if (sel && sel.kind === "person" && sel.id === p.id) {
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 2 * dpr; ctx.strokeRect(px - 3 * dpr, py - 3 * dpr, w + 6 * dpr, h + 6 * dpr);
  }
}

/* ---------- โหมดสิงร่าง: วาดตัวเอก สัตว์ประหลาด ลูกธนู และตัวเลข ---------- */
// วงพลังค้างพื้น และแผ่นน้ำแข็งใต้เท้าตอนใช้สะพานน้ำแข็ง
const ZCOL = { toxic: "120,220,60", frost: "150,215,255", fire: "255,120,40", meteor: "255,90,30" };
function drawZones() {
  const s = cam.s;
  for (const z of act.zones) {
    const a = Math.min(1, z.life / 1.5) * (0.2 + 0.06 * Math.sin(performance.now() / 180));
    ctx.fillStyle = `rgba(${ZCOL[z.type]},${a})`; ctx.strokeStyle = `rgba(${ZCOL[z.type]},${a * 2.5})`; ctx.lineWidth = 2 * dpr;
    ctx.beginPath(); ctx.ellipse(cam.x + z.x * s, cam.y + z.y * s, z.r * s, z.r * s * 0.8, 0, 0, 6.283); ctx.fill(); ctx.stroke();
  }
  const h = act.hero;
  if (h && act.buff.bridge > 0) { ctx.fillStyle = "rgba(200,236,255,.85)"; ctx.beginPath(); ctx.ellipse(cam.x + h.x * s, cam.y + h.y * s, s * 0.9, s * 0.6, 0, 0, 6.283); ctx.fill(); }
  if (h && act.buff.domain > 0) { ctx.fillStyle = "rgba(30,16,70,.35)"; ctx.beginPath(); ctx.ellipse(cam.x + h.x * s, cam.y + h.y * s, s * 8, s * 6.4, 0, 0, 6.283); ctx.fill(); }
}
function drawCaravan(c) {                         // เกวียนสินค้าสีประจำประเทศ
  const k = cam.s / 16, x = Math.round(cam.x + c.x * cam.s), y = Math.round(cam.y + c.y * cam.s), R = (a, b, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x + a * k, y + b * k, w * k, h * k); };
  R(-7, -3, 14, 2, "#0005"); R(-6, -9, 12, 6, "#6a4a2a"); R(-6, -9, 12, 1, "#8a6a40"); R(-5, -13, 10, 4, sim.nations[c.from].color); R(-5, -13, 10, 1, "#fff6");
  R(-5, -4, 3, 3, "#2a1c10"); R(2, -4, 3, 3, "#2a1c10"); R(-4, -3, 1, 1, "#8a6a40"); R(3, -3, 1, 1, "#8a6a40");
}
const NOBUFF = {};
function remoteHero(p) { const h = p.rh || {}; return { face: { x: h.fx || 1, y: h.fy || 0 }, buff: NOBUFF, moving: !!h.mv, guard: 0, hurt: 0, swing: h.sw ? 0.1 : 0 }; }
function drawHero(p, A) {
  const s = cam.s, k = s / 16, now = performance.now(), flip = A.face.x < 0;
  if (A.buff.wyrm > 0) {                         // ร่างมังกร
    const D = hart.dragon, q = k * 1.3, w = 44 * q, hh = 34 * q;
    ctx.save(); ctx.translate(Math.round(cam.x + p.x * s), Math.round(cam.y + p.y * s + 2 * k - 6 * k * (1 + Math.sin(now / 200))));
    if (flip) ctx.scale(-1, 1);
    ctx.drawImage(D, (Math.floor(now / 160) % 2) * 44, 0, 44, 34, -w / 2, -hh, w, hh); ctx.restore();
    return;
  }
  if (A.buff.frenzy > 0 || A.buff.thorns > 0 || A.buff.hunt > 0) {
    ctx.fillStyle = A.buff.thorns > 0 ? "rgba(255,120,40,.35)" : A.buff.frenzy > 0 ? "rgba(255,60,40,.3)" : "rgba(255,226,120,.3)";
    ctx.beginPath(); ctx.ellipse(cam.x + p.x * s, cam.y + p.y * s - 12 * k, 13 * k, 17 * k, 0, 0, 6.283); ctx.fill();
  }
  const f = A.moving ? 1 + (Math.floor(now / 140) % 2) : 0, w = HERO.w * k, h = HERO.h * k;
  ctx.save(); ctx.translate(Math.round(cam.x + p.x * s), Math.round(cam.y + p.y * s + 2 * k));
  if (A.guard > 0) { ctx.strokeStyle = "rgba(160,220,255,.85)"; ctx.lineWidth = 2 * k; ctx.beginPath(); ctx.ellipse(0, -h * 0.45, w * 0.75, h * 0.62, 0, 0, 6.283); ctx.stroke(); }
  if (flip) ctx.scale(-1, 1);
  if (A.hurt > 0 && Math.floor(now / 60) % 2) ctx.globalAlpha = 0.45;
  const th = Math.atan2(A.face.y, Math.abs(A.face.x)), cls = p.cls, wp = hart.weapons[cls], ww = wp.width * k, wh = wp.height * k;
  const hx = (HERO.hand[0] - HERO.w / 2) * k, hy = (HERO.hand[1] - HERO.h) * k, sw = A.swing > 0 ? 1 - Math.min(1, A.swing / 0.2) : -1;
  const weapon = () => {
    ctx.save(); ctx.translate(hx, hy);
    if (cls === "bow") { ctx.rotate(sw >= 0 ? th : 0); ctx.drawImage(wp, -ww * 0.3, -wh / 2, ww, wh); }
    else {
      const melee = CLASSES[cls].atk.kind === "melee";
      ctx.rotate(sw < 0 ? 0.55 : melee ? th + Math.PI / 2 - 1.5 + sw * 2.7 : th + Math.PI / 2 - 0.3);
      if (cls === "fighter" && sw >= 0) ctx.translate(0, -5 * k * Math.sin(sw * Math.PI));
      ctx.drawImage(wp, -ww / 2, -wh + k, ww, wh);
    }
    ctx.restore();
  };
  const back = A.face.y < -0.5;                 // หันขึ้น: อาวุธอยู่หลังตัว
  if (back) weapon();
  ctx.drawImage(hart.heroes[cls][p.nation], f * HERO.w, 0, HERO.w, HERO.h, -w / 2, -h, w, h);
  if (cls === "shield") { const b = hart.weapons.buckler; ctx.drawImage(b, -9 * k, -15 * k + (f === 1 ? -k : 0), b.width * k, b.height * k); }
  if (!back) weapon();
  ctx.restore();
  if (A !== act && p.rh && p.rh.max) {             // ร่างของผู้เล่นอื่น: ชื่อประเทศและพลังชีวิต
    const px = Math.round(cam.x + p.x * s), bw = 22 * k, by = Math.round(cam.y + p.y * s - h - 4 * k), foe = me >= 0 && p.nation !== me && !allied(sim, me, p.nation);
    ctx.fillStyle = "#000"; ctx.fillRect(px - bw / 2 - 1, by - 1, bw + 2, 3 * k + 2);
    ctx.fillStyle = foe ? "#e0432e" : "#5ac86a"; ctx.fillRect(px - bw / 2, by, Math.max(0, bw * Math.min(1, p.rh.hp / p.rh.max)), 3 * k);
    ctx.font = `600 ${10 * dpr}px system-ui,'Noto Sans Thai',sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "bottom"; ctx.fillStyle = sim.nations[p.nation].color; ctx.fillText(`${p.name} ลว.${p.lvl}`, px, by - 2);
  }
}
const DRAGON_ART = { img: hart.dragon, white: hart.dragon, shadow: hart.dragon, w: 44, h: 34 };
function drawMonster(m, ally) {
  const def = MONSTERS[m.kind], s = cam.s, k = s / 16 * (def.scale || 1), A = def.art === "dragon" ? DRAGON_ART : hart.monsters[def.art || m.kind] || hart.monsters.golem, f = Math.floor((performance.now() + m.id * 90) / 260) % 2;
  const w = A.w * k, h = A.h * k, px = Math.round(cam.x + m.x * s), py = Math.round(cam.y + m.y * s + 2 * k);
  ctx.save(); ctx.translate(px, py);
  if (m.wind > 0) ctx.translate(m.dirX * 3 * k * Math.sin((0.4 - m.wind) / 0.4 * Math.PI), 0);   // พุ่งเข้าตี
  if (m.lunge > 0) ctx.translate(m.dirX * 3 * k, 0);
  if (m.dirX < 0) ctx.scale(-1, 1);
  ctx.drawImage(m.flash > 0 ? A.white : m.tint === "shadow" ? A.shadow : A.img, m.frozen > 0 ? 0 : f * A.w, 0, A.w, A.h, -w / 2, -h, w, h);
  if (m.frozen > 0) { ctx.fillStyle = "rgba(160,220,255,.55)"; ctx.fillRect(-w / 2, -h, w, h); }
  ctx.restore();
  if (m.parasite) { ctx.fillStyle = "#9be04a"; ctx.fillRect(px - 2 * dpr, py - h - 9 * k, 4 * dpr, 4 * dpr); }
  const bw = Math.round(18 * s / 16), bx = px - bw / 2, by = py - h - 5 * k;
  ctx.fillStyle = "#000"; ctx.fillRect(bx - 1, by - 1, bw + 2, 3 * k + 2);
  ctx.fillStyle = ally ? (m.tint === "shadow" ? "#8a6ce0" : "#5ac86a") : "#e0432e"; ctx.fillRect(bx, by, Math.max(0, bw * m.hp / m.max), 3 * k);
  ctx.font = `600 ${10 * dpr}px system-ui,'Noto Sans Thai',sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "bottom";
  ctx.lineWidth = 3 * dpr; ctx.strokeStyle = "rgba(0,0,0,.8)"; const label = ally ? m.name : `${MONSTERS[m.kind].name} ลว.${m.lvl}`;
  ctx.strokeText(label, px, by - 2 * dpr); ctx.fillStyle = ally ? "#b9e6a8" : m.wind > 0 ? "#ff8a7a" : "#f1e6cf"; ctx.fillText(label, px, by - 2 * dpr);
}
function drawShotsAndTexts() {
  const s = cam.s, k = s / 16;
  for (const sh of act.shots) {
    const im = hart.shots[sh.kind] || hart.shots.bow;
    ctx.save(); ctx.translate(Math.round(cam.x + sh.x * s), Math.round(cam.y + sh.y * s)); ctx.rotate(Math.atan2(sh.vy, sh.vx));
    ctx.drawImage(im, -im.width * k / 2, -im.height * k / 2, im.width * k, im.height * k); ctx.restore();
  }
  ctx.font = `800 ${14 * dpr}px system-ui,'Noto Sans Thai',sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineWidth = 4 * dpr;
  for (const t of act.texts) {
    const px = cam.x + t.x * s, py = cam.y + (t.y - t.t * 0.9) * s;
    ctx.globalAlpha = Math.min(1, (1.1 - t.t) * 3); ctx.strokeStyle = "rgba(0,0,0,.85)"; ctx.strokeText(t.text, px, py); ctx.fillStyle = t.color; ctx.fillText(t.text, px, py);
  }
  ctx.globalAlpha = 1;
  if (stick) {
    ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 2 * dpr; ctx.beginPath(); ctx.arc(stick.x0, stick.y0, 44 * dpr, 0, 6.283); ctx.stroke();
    ctx.fillStyle = "rgba(255,226,120,.6)"; ctx.beginPath(); ctx.arc(stick.x0 + input.mx * 44 * dpr, stick.y0 + input.my * 44 * dpr, 20 * dpr, 0, 6.283); ctx.fill();
  }
}

/* ---------- เลื่อน ซูม แตะ ---------- */
const ptrs = new Map(); let pinch = 0, downAt = null;
function zoomAt(px, py, k) {
  const ns = Math.max(0.6 * dpr, Math.min(40 * dpr, cam.s * k)); k = ns / cam.s;
  cam.x = px - (px - cam.x) * k; cam.y = py - (py - cam.y) * k; cam.s = ns;
}
const local = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * dpr, (e.clientY - r.top) * dpr]; };
const setStick = p => { const r = 44 * dpr, dx = (p[0] - stick.x0) / r, dy = (p[1] - stick.y0) / r, d = Math.max(1, Math.hypot(dx, dy)); input.mx = dx / d; input.my = dy / d; };
cv.addEventListener("pointerdown", e => {
  cv.setPointerCapture(e.pointerId); const p = local(e);
  if (act.hero) { if (!stick) { stick = { id: e.pointerId, x0: p[0], y0: p[1] }; input.mx = input.my = 0; } return; } ptrs.set(e.pointerId, p); pinch = 0;
  downAt = ptrs.size === 1 ? { x: p[0], y: p[1], t: performance.now(), moved: 0 } : null;
});
cv.addEventListener("pointermove", e => {
  if (stick && stick.id === e.pointerId) return setStick(local(e));
  if (!ptrs.has(e.pointerId)) return;
  const prev = ptrs.get(e.pointerId), cur = local(e); ptrs.set(e.pointerId, cur);
  if (ptrs.size === 1) {
    cam.x += cur[0] - prev[0]; cam.y += cur[1] - prev[1];
    if (downAt) downAt.moved += Math.abs(cur[0] - prev[0]) + Math.abs(cur[1] - prev[1]);
  } else if (ptrs.size === 2) {
    const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (pinch) zoomAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, d / pinch);
    pinch = d;
  }
});
function up(e) {
  if (stick && stick.id === e.pointerId) { stick = null; input.mx = input.my = 0; return; }
  const p = ptrs.get(e.pointerId); ptrs.delete(e.pointerId); pinch = 0;
  if (p && downAt && downAt.moved < 8 * dpr && performance.now() - downAt.t < 500) tap(p[0], p[1]);
  downAt = null;
}
cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", e => { if (stick && stick.id === e.pointerId) { stick = null; input.mx = input.my = 0; } ptrs.delete(e.pointerId); downAt = null; });
cv.addEventListener("wheel", e => { e.preventDefault(); if (act.hero) return; const p = local(e); zoomAt(p[0], p[1], e.deltaY < 0 ? 1.2 : 1 / 1.2); }, { passive: false });

function tap(px, py) {
  const wx = (px - cam.x) / cam.s, wy = (py - cam.y) / cam.s;
  if (mode) {
    const x = Math.floor(wx), y = Math.floor(wy);
    const build = mode.type === "build", name = build ? bname(mode.kind) : "";
    order(build ? { type: "build", nation: me, kind: mode.kind, x, y } : { type: "move", nation: me, person: mode.person, x, y },
      r => toast(r.ok ? (build ? `วาง${name}แล้ว รอคนงานมาสร้าง` : "รับคำสั่งแล้ว") : r.error));
    if (!build) setMode(null);
    return;
  }
  const reach = Math.max(0.8, 14 * dpr / cam.s);
  let best = null, bd = reach;
  for (const p of sim.people) {
    if (p.state === "sleep") continue;
    const d = Math.hypot(p.x - wx, p.y - 0.3 - wy);
    if (d < bd) { bd = d; best = p; }
  }
  const bi = wx >= 0 && wy >= 0 && wx < n && wy < n ? sim.bgrid[Math.floor(wy) * n + Math.floor(wx)] : -1;
  if (best) sel = { kind: "person", id: best.id };
  else if (bi >= 0 && sim.buildings[bi].type !== "capital") sel = { kind: "building", id: bi };
  else {
    const nat = sim.nations.find(q => Math.hypot(q.cx + 0.5 - wx, q.cy + 0.5 - wy) < Math.max(2, reach));
    sel = nat ? { kind: "nation", id: nat.id } : null;
  }
  renderCard();
}
function focusNation(nat) {
  cam.s = 20 * dpr;
  cam.x = cv.width / 2 - (nat.cx + 0.5) * cam.s; cam.y = cv.height / 2 - (nat.cy + 0.5) * cam.s;
  sel = { kind: "nation", id: nat.id }; renderCard();
}

/* ---------- ส่วนข้อความและแผงควบคุม ---------- */
const $ = id => document.getElementById(id);
const pad = v => String(v).padStart(2, "0");
const syncSpeed = () => {};                // ไม่มีปุ่มเร่งเวลา: 1 นาทีจริง = 1 ชั่วโมงในเกมเสมอ

let toastAt = 0;
const bname = kind => kind === "camp" && me >= 0 ? PATHS[me].unit.building : BUILD[kind].name;
const tradeKey = () => { const nat = sim.nations[me]; return "trade" + Math.floor(nat.gold) + GOOD_IDS.map(g => Math.floor(nat[g]) + ":" + price(sim, g).toFixed(1)).join() + sim.offers.length + sim.caravans.length + JSON.stringify(nat.auto) + act.bag.weapon + act.bag.armor; };
function toast(text) { $("toast").textContent = text; $("toast").style.display = "block"; toastAt = performance.now(); }
function setMode(m) {
  mode = m;
  $("modebar").style.display = m ? "flex" : "none";
  if (m) $("modetext").textContent = m.type === "build" ? `แตะช่องในเขตแดนเพื่อวาง${bname(m.kind)}` : "แตะจุดที่ต้องการให้เดินไป";
}
$("modedone").onclick = () => setMode(null);

// เลือกประเทศตอนเริ่ม
// หน้าต่างให้เลือก ใช้ทั้งเลือกประเทศ เลือกอาชีพ และเลือกร่างใหม่
function choose(title, desc, items, onCancel) {
  $("picktitle").textContent = title; $("pickdesc").textContent = desc;
  const list = $("picklist"); list.innerHTML = "";
  const add = (html, fn, off) => { const b = document.createElement("button"); b.innerHTML = html; b.disabled = !!off; b.onclick = () => { $("pick").style.display = "none"; fn(); }; list.appendChild(b); };
  for (const it of items) add(it.html, it.fn, it.off);
  if (onCancel) add("ยกเลิก", onCancel);
  $("pick").style.display = "flex";
}
function rule(id) {                                // เริ่มปกครองประเทศ id
  me = id; $("ctl").style.display = "block"; openTab("build"); focusNation(sim.nations[id]); sel = null; renderCard();
}
function pickNation(note) {
  const owner = id => net ? net.players.find(p => p.nation === id) : null;
  choose("เจ็ดอาณาจักร", note || (net ? `ห้อง ${net.room} · เลือกประเทศที่คุณจะปกครอง แต่ละสายมีได้คนเดียว` : "เลือกประเทศที่คุณจะปกครอง"), sim.nations.map(nat => ({
    html: `<i style="background:${nat.color}"></i>${nat.name}<span>${owner(nat.id) ? "ของ " + esc(owner(nat.id).name) : PATHS[nat.id].race}</span>`, off: !!owner(nat.id),
    fn: () => { if (net) net.claim(nat.id); else { command(sim, { type: "join", nation: nat.id }); rule(nat.id); } },
  })));
}
const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* ---------- สิงร่าง ---------- */
function possess(p) {
  const go = cls => {
   order({ type: "possess", nation: me, person: p.id, cls }, r => {
    if (!r.ok) return toast(r.error);
    if (!p.alive || !p.controlled) p = sim.people.find(q => q.id === p.id) || p;     // ซิงก์ใหม่ระหว่างรอ วัตถุร่างเปลี่ยน
    const home = sim.nations[me];                  // ถ้าอยู่ในปราสาท ให้ออกมายืนหน้าประตู
    if (Math.hypot(p.x - home.cx - 0.5, p.y - home.cy - 0.5) < 1.6) { p.x = home.cx + 0.5; p.y = home.cy + 2.4; }
    enter(act, p); escort(act, Math.min(3, sim.nations[me].troops)); $("stage").classList.add("hero"); $("news").style.display = "none"; setMode(null); sel = null; renderCard();
    for (const id of ["ctl", "feed"]) $(id).style.display = "none";
    $("hud").style.display = "block"; $("pad").style.display = "grid"; $("leave").style.display = "block"; $("bBag").style.display = "block"; $("hint").style.display = "block";
    setTimeout(() => { $("hint").style.display = "none"; }, 6000);
    cam.s = Math.max(cam.s, 34 * dpr);
    toast(`สิงร่าง ${p.name} · ออกนอกเขตแดนเพื่อล่าสัตว์ประหลาด`);
   });
  };
  if (p.cls) return go();
  choose(`เลือกอาชีพให้ ${p.name}`, "อาชีพกำหนดอาวุธ ท่าโจมตี และสกิลอาชีพ 1 ท่า ส่วนสกิลอีก 3 ท่ามาจากสายของประเทศ", Object.entries(CLASSES).map(([id, c]) => ({
    html: `<b>${c.name}</b><span>พลังชีวิต ${c.hp} · ${c.atk.kind === "shot" ? "ยิงไกล" : "ประชิด"} · ${c.atk.cd <= 0.3 ? "ตีเร็ว" : c.atk.cd >= 0.7 ? "ตีหนัก" : "สมดุล"}</span>`, fn: () => go(id),
  })), () => {});
}
function unpossess() {
  const h = act.hero;
  order({ type: "release", nation: me, h: h && h.alive ? heroState(h) : undefined }); saveBag(); leave(act); $("stage").classList.remove("hero"); stick = null; input.mx = input.my = 0; input.attack = input.skill = false; input.path = -1;
  for (const id of ["hud", "pad", "leave", "hint", "bBag"]) $(id).style.display = "none";
  for (let i = act.monsters.length - 1; i >= 0; i--) if (act.monsters[i].pvp) act.monsters.splice(i, 1);
  $("ctl").style.display = "block"; $("feed").style.display = "flex";
}
$("leave").onclick = unpossess;
act.onRaise = () => { if (me >= 0 && PATHS[me].noBirth) order({ type: "raise", nation: me }, r => toast(r.ok ? `ปลุกเงาขึ้นเป็นประชากร: ${r.name}` : r.error)); };
// กระเป๋า: ของสวมใส่เป็นชิ้น แตะเพื่อสลับใส่ ขายของที่ไม่ได้ใส่เป็นทองได้
function openBag() {
  const B = act.bag, line = it => `<b style="color:${RARITY[it.q].color}">${it.name}</b><span>${RARITY[it.q].name} · ${itemText(it)}</span>`;
  const items = [];
  for (const slot in SLOTS) { const it = B.eq[slot]; items.push({ html: it ? `${line(it)}` : `<b>${SLOTS[slot]}</b><span>ยังไม่ได้ใส่</span>`, off: true, fn: () => {} }); }
  for (const it of [...B.items].sort((a, b) => itemScore(b) - itemScore(a))) items.push({ html: `ใส่ ${line(it)}`, fn: () => { const cur = B.eq[it.slot]; B.items.splice(B.items.indexOf(it), 1); if (cur) B.items.push(cur); B.eq[it.slot] = it; if (act.hero) act.hero.hp = Math.min(act.hero.hp, maxHp(act, act.hero)); saveBag(); openBag(); } });
  if (B.items.length) items.push({ html: `<b>ขายของที่ไม่ได้ใส่ทั้งหมด</b><span>ได้ ${B.items.reduce((a, it) => a + 5 * (it.q + 1) * (1 + it.lvl), 0)} ทอง</span>`, fn: () => { B.gold += B.items.reduce((a, it) => a + 5 * (it.q + 1) * (1 + it.lvl), 0); B.items.length = 0; saveBag(); toast("ขายแล้ว ทองเข้ากระเป๋า"); } });
  choose("กระเป๋า", "สามช่องบนคือของที่ใส่อยู่ ของตกจากสัตว์ประหลาด ยิ่งเลเวลสูงยิ่งดี", items, () => {});
}
$("bBag").onclick = openBag;
const saveBag = () => { if (net) net.save({ bag: act.bag, army: act.army }); };
act.onSlay = (id, cause) => order({ type: "slay", nation: me, person: id, cause });
function reincarnate() {                           // ร่างตาย: เลือกร่างใหม่ เลเวลเริ่มใหม่ ของอยู่ครบ
  const f = act.fallen; act.fallen = null; unpossess();
  const adults = sim.people.filter(q => q.alive && q.nation === me && ageYears(sim, q) >= CFG.ADULT_AGE).sort((a, b) => (b.lvl || 0) - (a.lvl || 0)).slice(0, 12);
  choose(`${f.name} สิ้นชีพ`, `${f.by ? `ถูก${f.by}สังหาร` : "ร่างนี้ตายแล้ว"}ตอนเลเวล ${f.lvl} · เลือกร่างใหม่เพื่อจุติ เลเวลต้องเก็บใหม่ แต่ทอง ยา อาวุธ และเกราะอยู่ครบ`,
    adults.map(q => ({ html: `<b>${q.name}</b><span>${q.sex === "M" ? "ชาย" : "หญิง"} ${Math.floor(ageYears(sim, q))} ปี${q.cls ? ` · ${CLASSES[q.cls].name} ลว.${q.lvl}` : ""}</span>`, fn: () => possess(q) })),
    () => {});
}
const hold = (id, key) => { const b = $(id); b.addEventListener("pointerdown", e => { e.preventDefault(); input[key] = true; }); for (const ev of ["pointerup", "pointercancel", "pointerleave"]) b.addEventListener(ev, () => { input[key] = false; }); };
hold("bAtk", "attack"); hold("bSk", "skill");
[0, 1, 2].forEach(i => { const b = $("bS" + i); b.addEventListener("pointerdown", e => { e.preventDefault(); input.path = i; }); for (const ev of ["pointerup", "pointercancel", "pointerleave"]) b.addEventListener(ev, () => { if (input.path === i) input.path = -1; }); });
const SKILLKEY = { Digit1: 0, Digit2: 1, Digit3: 2, KeyE: 0, KeyR: 1, KeyF: 2 };   // สกิลอาชีพ: ปุ่ม 4 หรือ K
$("bPot").onclick = () => { input.potion = true; };
const KEYMAP = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
function keyMove() { let x = 0, y = 0; for (const k of keys) if (KEYMAP[k]) { x += KEYMAP[k][0]; y += KEYMAP[k][1]; } if (!stick) { input.mx = x; input.my = y; } }
window.addEventListener("keydown", e => {
  if (!act.hero) return;
  if (KEYMAP[e.code]) { keys.add(e.code); keyMove(); e.preventDefault(); }
  else if (e.code === "Space" || e.code === "KeyJ") { input.attack = true; e.preventDefault(); }
  else if (e.code in SKILLKEY) input.path = SKILLKEY[e.code];
  else if (e.code === "Digit4" || e.code === "KeyK") input.skill = true;
  else if (e.code === "KeyQ") input.potion = true;
  else if (e.code === "Escape") unpossess();
});
window.addEventListener("keyup", e => {
  if (KEYMAP[e.code]) { keys.delete(e.code); keyMove(); }
  else if (e.code === "Space" || e.code === "KeyJ") input.attack = false;
  else if (e.code in SKILLKEY && input.path === SKILLKEY[e.code]) input.path = -1;
  else if (e.code === "Digit4" || e.code === "KeyK") input.skill = false;
});
function renderHud() {
  const p = act.hero; if (!p) return;
  const c = CLASSES[p.cls], mh = maxHp(act, p);
  $("hudname").innerHTML = `<b>${p.name}</b> · ${c.name} เลเวล <b>${p.lvl}</b>`;
  $("hpbar").firstChild.style.width = Math.max(0, p.hp / mh * 100) + "%";
  $("hudhp").textContent = `พลังชีวิต ${Math.ceil(p.hp)} / ${mh}`;
  $("xpbar").firstChild.style.width = p.xp / xpNeed(p.lvl) * 100 + "%";
  $("hudbag").innerHTML = `ทอง <b>${act.bag.gold}</b> · อาวุธ <b>+${act.bag.weapon}</b> · เกราะ <b>+${act.bag.armor}</b>`;
  $("potn").textContent = `เหลือ ${act.bag.potions}`;
  PATHS[p.nation].skills.forEach((sk, i) => { const b = $("bS" + i), cd = act.pcd[i]; b.disabled = cd > 0; const t = cd > 0 ? `${Math.ceil(cd)}` : sk.name; if (b._t !== t) { b._t = t; b.textContent = t; } });
  { const b = $("bSk"), cd = act.skillCd; b.disabled = cd > 0; const t = cd > 0 ? `${Math.ceil(cd)}` : c.skill.name; if (b._t !== t) { b._t = t; b.textContent = t; } }
  $("bPot").disabled = act.bag.potions <= 0;
  const army = act.allies.length ? ` · พวกพ้อง <b>${act.allies.length}</b>` : "";
  $("hudbag").innerHTML += army;
}

// แท็บ: สร้าง / นโยบาย / ประเทศอื่น
const TABS = { build: "สร้าง", policy: "ปกครอง", trade: "การค้า", path: "สาย", news: "ข่าว", world: "โลก" };
let tab = "build", tabKey = "";
Object.entries(TABS).forEach(([k, label]) => {
  const b = document.createElement("button"); b.textContent = label; b._k = k; b.onclick = () => openTab(k);
  $("tabs").appendChild(b);
});
const when = t => { const c = clock(t); return `ปี ${c.year} วัน ${c.dayOfYear}`; };
function openTab(k) {
  tab = k;
  [...$("tabs").children].forEach(b => b.setAttribute("aria-pressed", b._k === k));
  const body = $("tabbody"); body.innerHTML = ""; body.className = k === "build" ? "" : "list";
  const add = (html, fn, pressed) => { const b = document.createElement("button"); b.innerHTML = html; b.onclick = fn; if (pressed !== undefined) b.setAttribute("aria-pressed", pressed); body.appendChild(b); return b; };
  if (k === "build") Object.entries(BUILD).forEach(([kind, d]) => {
    const u = PATHS[me].unit;
    if (kind === "farm" && PATHS[me].eat === 0) return;        // เผ่าที่ไม่กินอาหารไม่ต้องมีไร่
    const cost = [d.wood ? `ไม้ ${d.wood}` : "", d.stone ? `หิน ${d.stone}` : ""].filter(Boolean).join(" + ");
    add(kind === "camp" ? `<b>${u.building}</b><span>${cost} · ผลิต${u.name} สูงสุด ${u.cap} หน่วยต่อหลัง</span>` : `<b>${d.name}</b><span>${cost} · ${d.desc}</span>`, () => setMode({ type: "build", kind }));
  });
  else if (k === "policy") {
    const nat = sim.nations[me], again = () => openTab("policy"), L = nat.ledger;
    const hd = t => { const d = document.createElement("div"); d.className = "hd"; d.textContent = t; body.appendChild(d); };
    const grp = items => { const g = document.createElement("div"); g.className = "grp"; for (const [label, fn, on] of items) { const b = document.createElement("button"); b.innerHTML = label; b.onclick = fn; if (on !== undefined) b.setAttribute("aria-pressed", on); g.appendChild(b); } body.appendChild(g); };
    tabKey = "policy" + Math.round(nat.gold / 10) + nat.tax + nat.smith + nat.policy + nat.autoBuild + nat.happy;
    hd(`คลัง ${Math.floor(nat.gold)} ทอง · เมื่อวาน: ภาษี +${Math.round(L.tax)} · รายจ่าย ${Math.round(L.upkeep)} · การค้า ${L.trade >= 0 ? "+" : ""}${Math.round(L.trade)} · ปล้น ${L.loot >= 0 ? "+" : ""}${Math.round(L.loot)}`);
    hd(`ความสุข ${nat.happy}/100 — ${nat.mood.length ? nat.mood.map(m => `${m[1]} ${m[0] > 0 ? "+" : ""}${m[0]}`).join(" · ") : "ไม่มีเรื่องเด่น"} (สูง: งานเร็วเด็กเกิดมาก · ต่ำกว่า 30: เสี่ยงกบฏ)`);
    hd("อัตราภาษี (สูง: งานช้าลงและเด็กเกิดน้อย · ต่ำ: เด็กเกิดเร็วขึ้น)");
    grp(Object.entries(TAXES).map(([id, t]) => [`${t.name} · ${t.rate} ทอง/คน/วัน`, () => order({ type: "tax", nation: me, tax: id }, again), nat.tax === id]));
    hd("แรงงานเน้น");
    grp([...Object.entries(POLICIES).map(([id, name]) => [name, () => order({ type: "policy", nation: me, policy: id }, again), nat.policy === id]),
      [`สร้างบ้านและไร่เอง: ${nat.autoBuild ? "เปิด" : "ปิด"}`, () => order({ type: "policy", nation: me, autoBuild: !nat.autoBuild }, again), nat.autoBuild]]);
    hd("โรงตีเหล็กผลิต");
    grp(Object.entries(SMITH).map(([id, name]) => [name, () => order({ type: "smith", nation: me, mode: id }, again), nat.smith === id]));
    hd("ใช้ทอง");
    grp([[`จัดงานฉลอง 1 วัน (${feastCost(nat)} ทอง) เด็กเกิดเร็วขึ้น`, () => order({ type: "feast", nation: me }, r => { toast(r.ok ? "ทั้งเมืองฉลองกัน" : r.error); again(); })],
      [`ฝากทองจากกระเป๋าเข้าคลัง (${act.bag.gold})`, () => { const amt = act.bag.gold; if (amt < 1) return toast("กระเป๋าไม่มีทอง ออกไปล่าสัตว์ประหลาดก่อน"); act.bag.gold = 0; order({ type: "deposit", nation: me, amt }, r => { if (!r.ok) act.bag.gold += amt; toast(r.ok ? `ฝาก ${amt} ทองเข้าคลังแล้ว` : r.error); saveBag(); again(); }); }]]);
  } else if (k === "trade") {
    const nat = sim.nations[me], again = () => openTab("trade"), mk = hasMarket(sim, nat);
    const hd = t => { const d = document.createElement("div"); d.className = "hd"; d.textContent = t; body.appendChild(d); };
    tabKey = tradeKey();
    hd(`คลัง ${Math.floor(nat.gold)} ทอง · ความจุชนิดละ ${capacity(sim, nat)}${mk ? "" : " · ยังไม่มีตลาด สร้างตลาดก่อนจึงซื้อขายได้"}`);
    const mine = sim.offers.filter(o => o.from === me), inc = sim.offers.filter(o => o.from !== me && (o.to === -1 || o.to === me));
    for (const o of inc) { const r = document.createElement("div"); r.className = "nw good"; r.innerHTML = `<b>${sim.nations[o.from].name}เสนอ</b>ให้ ${dealName(o.give)} แลก ${dealName(o.want)} `; const b = document.createElement("button"); b.textContent = "รับ"; b.style.cssText = "min-height:28px;padding:1px 12px;float:right"; b.onclick = () => order({ type: "accept", nation: me, id: o.id }, x => { toast(x.ok ? "ตกลงแล้ว คาราวานออกเดินทาง" : x.error); again(); }); r.appendChild(b); body.appendChild(r); }
    for (const o of mine) { const r = document.createElement("div"); r.className = "nw"; r.innerHTML = `<b>ข้อเสนอของคุณ</b>ให้ ${dealName(o.give)} แลก ${dealName(o.want)} ${o.to === -1 ? "(ทุกประเทศ)" : "→ " + sim.nations[o.to].name} `; const b = document.createElement("button"); b.textContent = "ยกเลิก"; b.style.cssText = "min-height:28px;padding:1px 10px;float:right"; b.onclick = () => order({ type: "cancel", nation: me, id: o.id }, again); r.appendChild(b); body.appendChild(r); }
    for (const c of sim.caravans.filter(c => c.to === me)) { const r = document.createElement("div"); r.className = "nw"; r.innerHTML = `<b>คาราวานกำลังมา</b>${dealName(c)} จาก${sim.nations[c.from].name}`; r.onclick = () => lookAt(Math.floor(c.x), Math.floor(c.y)); body.appendChild(r); }
    hd("ของ · มีอยู่ · ราคาตลาด");
    for (const g of GOOD_IDS) {
      const G = GOODS[g], p = price(sim, g), a = nat.auto[g], r = document.createElement("div"); r.className = "row";
      r.innerHTML = `<b>${G.name}</b><span class="n">${Math.floor(nat[g])}</span><span class="n ${p > G.base * 1.15 ? "up" : p < G.base * 0.87 ? "dn" : ""}">${p.toFixed(1)}${p > G.base * 1.15 ? "▲" : p < G.base * 0.87 ? "▼" : ""}</span><div></div>`;
      const btn = (label, fn, on) => { const b = document.createElement("button"); b.textContent = label; b.disabled = !mk; b.onclick = fn; if (on) b.setAttribute("aria-pressed", "true"); r.lastChild.appendChild(b); };
      const deal = q => () => order({ type: "trade", nation: me, good: g, qty: q }, x => { toast(x.ok ? `${q > 0 ? "ซื้อ" : "ขาย"}${G.name} ${x.qty} ${q > 0 ? "จ่าย" : "ได้"} ${Math.abs(x.gold)} ทอง` : x.error); again(); });
      btn("ขาย 10", deal(-10)); btn("ซื้อ 10", deal(10));
      const next = !a ? { sell: 100 } : a.sell === 100 ? { sell: 200 } : a.sell === 200 ? { buy: 20 } : {};
      btn(!a ? "อัตโนมัติ" : a.sell !== undefined ? `ขายเกิน ${a.sell}` : `ซื้อให้ถึง ${a.buy}`, () => order({ type: "auto", nation: me, good: g, ...next }, again), !!a);
      body.appendChild(r);
    }
    hd("ร้านผู้กล้า (จ่ายจากคลัง ของเข้ากระเป๋าผู้ปกครอง)");
    const g2 = document.createElement("div"); g2.className = "grp";
    for (const [id, it] of Object.entries(SHOP)) {
      const lvl = id === "weapon" ? act.bag.weapon : id === "armor" ? act.bag.armor : 0, cost = id === "potion" ? it.gold : it.gold * (lvl + 1);
      const b = document.createElement("button"); b.disabled = !mk || (id !== "potion" && lvl >= 9); b.innerHTML = `${it.name}${id === "potion" ? "" : " +" + (lvl + 1)} · ${cost} ทอง + ${GOODS[it.use].name} 1`;
      b.onclick = () => order({ type: "shop", nation: me, item: id, lvl }, x => { if (x.ok) { if (id === "potion") act.bag.potions++; else act.bag[id]++; saveBag(); } toast(x.ok ? `ได้${it.name}แล้ว` : x.error); again(); });
      g2.appendChild(b);
    }
    body.appendChild(g2);
  } else if (k === "path") {
    const P = PATHS[me], row = (cls, head, text) => { const d = document.createElement("div"); d.className = "nw " + cls; d.innerHTML = `<b>${head}</b>${text}`; body.appendChild(d); };
    row("good", `เผ่า${P.race}`, P.passive);
    row("bad", "จุดอ่อน", P.weak);
    P.skills.forEach((sk, i) => row("", `สกิล ${i + 1} · ${sk.name}`, `${sk.desc} (พัก ${sk.cd} วินาที)`));
    if (P.noBirth) row("good", "ปลุกเงาเป็นประชากร", "เงามีลูกไม่ได้ สิงร่างออกไปล่าสัตว์ประหลาด แล้วใช้สกิล 1 สกัดเงาใกล้ซากที่เพิ่งล้ม เงาทุกตนที่สกัดสำเร็จจะกลับเมืองไปเป็นประชากร (วันละไม่เกิน 8 ตน ต้องมีบ้านว่าง)");
    row("", `สกิลอาชีพ`, "ท่าที่ 4 มาจากอาชีพของร่างที่สิง เช่น นักดาบฟันหมุน นักเวทย์ระเบิด ผู้รักษาฟื้นพลัง");
    const U = P.unit, nm = a => a.map(i => PATHS[i].race).join(" · ") || "ไม่มี";
    row("good", `หน่วยพิเศษ · ${U.name}`, `ผลิตจาก${U.building} (แท็บ "สร้าง") ทุก ${U.every / 60} ชั่วโมงในเกม เก็บได้ ${U.cap} หน่วยต่อหลัง ช่วยป้องกันเมืองเอง และสั่งยกทัพได้ที่การ์ดของประเทศเป้าหมาย`);
    row("good", "ได้เปรียบ", `${nm(beats(me))} — หน่วยพิเศษและการก่อเหตุแรงขึ้น 50%`);
    row("bad", "เสียเปรียบ", `${nm(PATHS.map((_, i) => i).filter(i => i !== me && beats(i).includes(me)))} — หน่วยพิเศษและการก่อเหตุอ่อนลงหนึ่งในสาม`);
    row("", `ก่อเหตุ · ${P.curse.name}`, `${P.curse.desc} — กดที่ประเทศเป้าหมายในแท็บ "ประเทศ" ใช้ได้ทุก 2 วันในเกม`);
  } else if (k === "news") {
    const mine = sim.news.filter(x => x.nation === me).slice(-15).reverse();
    tabKey = "news" + sim.news.length;
    if (!mine.length) body.innerHTML = `<div class="nw">ยังไม่มีเหตุการณ์ในประเทศของคุณ</div>`;
    for (const x of mine) { const d = document.createElement("div"); d.className = "nw " + x.tone; d.innerHTML = `<small>${when(x.t)}</small><b>${x.title}</b>${x.text}`; d.onclick = () => lookAt(x.x, x.y); body.appendChild(d); }
  } else {
    tabKey = "world" + sim.nations.map(q => q.pop).join();
    sim.nations.forEach(nat => add(`<i style="background:${nat.color}"></i>${nat.name}${nat.id === me ? " (คุณ)" : ""}<span style="margin-left:auto">${nat.pop} คน${nat.plague > sim.t ? " · โรคระบาด" : ""}${sim.beasts.some(b => b.target === nat.id) ? " · ถูกบุก" : ""}</span>`, () => focusNation(nat)));
  }
}
function lookAt(x, y) { if (act.hero) return; cam.s = Math.max(cam.s, 20 * dpr); cam.x = cv.width / 2 - (x + 0.5) * cam.s; cam.y = cv.height / 2 - (y + 0.5) * cam.s; }
let newsAt = 0, newsItem = null;
function showNews(x) {
  newsItem = x; newsAt = performance.now();
  $("news").className = x.tone; $("news").style.display = "flex"; $("newstitle").textContent = x.title; $("newstext").textContent = x.text;
  $("newsgo").style.display = act.hero ? "none" : "";
}
$("newsgo").onclick = () => { if (newsItem) lookAt(newsItem.x, newsItem.y); $("news").style.display = "none"; };

function activity(p) {
  if (p.state === "sleep") return "นอนหลับ";
  if (p.state === "ordered") return "เดินตามคำสั่ง";
  if (ageYears(sim, p) < CFG.ADULT_AGE) return p.state === "gohome" ? "กลับบ้าน" : "เล่นแถวบ้าน";
  switch (p.state) {
    case "gohome": return "กลับบ้าน";
    case "go": return "เดินไป" + JOBS[p.job];
    case "work": return "กำลัง" + JOBS[p.job];
    case "return": return p.carry ? `ขน${p.carry.kind === "wood" ? "ไม้" : "อาหาร"}ไปส่ง` : "เดินกลับ";
    default: return "พักผ่อน";
  }
}
const nameOf = id => { const q = sim.people.find(x => x.id === id); return q ? q.name : "—"; };
const BNAME = { well: "บ่อน้ำ", house: "บ้าน", farm: "ไร่", store: "โกดัง", site: "กำลังก่อสร้าง", camp: "ค่ายประจำสาย", quarry: "เหมืองหิน", mine: "เหมืองเหล็ก", market: "ตลาด", smith: "โรงตีเหล็ก", healer: "กระท่อมหมอ", wall: "กำแพง" };

let cardKey = "";
function renderCard(force) {
  const card = $("card");
  if (!sel) { card.style.display = "none"; cardKey = ""; return; }
  let html = "", acts = [];
  if (sel.kind === "person") {
    const p = sim.people.find(q => q.id === sel.id);
    if (!p) { sel = null; return renderCard(); }
    const nat = sim.nations[p.nation], adult = ageYears(sim, p) >= CFG.ADULT_AGE;
    html = `<h2><i style="background:${nat.color}"></i>${p.name}<button class="x">ปิด</button></h2><dl>
      <dt>ประเทศ</dt><dd>${nat.name}</dd><dt>เพศ · อายุ</dt><dd>${p.sex === "M" ? "ชาย" : "หญิง"} · ${Math.floor(ageYears(sim, p))} ปี</dd>
      <dt>กำลังทำ</dt><dd>${activity(p)}</dd><dt>นิสัย</dt><dd>${TRAITS[p.trait].name}</dd>
      <dt>อาชีพ</dt><dd>${p.cls ? `${CLASSES[p.cls].name} ลว.${p.lvl}` : "ยังไม่มี"}</dd><dt>สุขภาพ</dt><dd>${p.sick > sim.t ? "ป่วย" : "ปกติ"}</dd>
      <dt>ความหิว</dt><dd>${Math.round(p.hunger)}%</dd><dt>คู่ครอง</dt><dd>${p.spouse ? nameOf(p.spouse) : "โสด"}${p.pregnantUntil ? " · ตั้งครรภ์" : ""}</dd></dl>`;
    if (p.nation === me && adult) {
      acts = [["อัตโนมัติ", null], ...Object.entries(JOBS).map(([k, v]) => [v, k])].map(([label, job]) =>
        ({ label, pressed: p.fixed === job, fn: () => order({ type: "job", nation: me, person: p.id, job }, r => { if (!r.ok) toast(r.error); renderCard(true); }) }));
      acts.push({ label: "สั่งเดินไป…", fn: () => setMode({ type: "move", person: p.id }) });
      acts.push({ label: "เปลี่ยนอาชีพ (20 ทอง)", fn: () => choose(`เปลี่ยนอาชีพของ ${p.name}`, "เลเวลจะเริ่มใหม่ที่ 1", Object.entries(CLASSES).filter(([id]) => id !== p.cls).map(([id, c]) => ({ html: `<b>${c.name}</b><span>พลังชีวิต ${c.hp} · ${c.atk.kind === "shot" ? "ยิงไกล" : "ประชิด"}</span>`, fn: () => order({ type: "train", nation: me, person: p.id, cls: id }, r => { toast(r.ok ? "เปลี่ยนอาชีพแล้ว" : r.error); renderCard(true); }) })), () => {}) });
      acts.unshift({ label: p.cls ? `สิงร่าง (${CLASSES[p.cls].name} ลว.${p.lvl})` : "สิงร่าง", pressed: true, fn: () => possess(p) });
    }
    html += `<div class="acts" data-key="p${p.id}${p.fixed}"></div>`;
  } else if (sel.kind === "building") {
    const b = sim.buildings[sel.id];
    if (!b || b.type === "gone") { sel = null; return renderCard(); }
    const nat = sim.nations[b.nation];
    const detail = b.type === "site" ? `${BUILD[b.kind].name} · คืบหน้า ${Math.floor(b.progress / BUILD[b.kind].work * 100)}%`
      : b.type === "farm" ? `พืชโต ${Math.floor(b.growth)}%${b.worker ? " · มีคนดูแล" : " · ว่าง"}` : b.type === "camp" ? `${PATHS[b.nation].unit.building} · มี${PATHS[b.nation].unit.name} ${nat.troops} หน่วย · หน่วยถัดไป ${Math.floor(b.progress / PATHS[b.nation].unit.every * 100)}%` : BUILD[b.kind].desc;
    html = `<h2><i style="background:${nat.color}"></i>${BNAME[b.type]} ของ${nat.name}<button class="x">ปิด</button></h2><dl><dt>สถานะ</dt><dd style="grid-column:2 / -1">${detail}</dd></dl>`;
    if (b.nation === me) acts.push({ label: `รื้อ (คืนครึ่งราคา)`, fn: () => order({ type: "demolish", nation: me, building: b.id }, r => { toast(r.ok ? "รื้อแล้ว" : r.error); sel = null; renderCard(); }) });
    html += `<div class="acts" data-key="b${b.id}"></div>`;
  } else {
    const nat = sim.nations[sel.id];
    const count = t => sim.buildings.filter(b => b.nation === nat.id && b.type === t).length;
    html = `<h2><i style="background:${nat.color}"></i>ประเทศ${nat.name}${nat.id === me ? " (ของคุณ)" : ""}<button class="x">ปิด</button></h2><dl>
      <dt>ประชากร</dt><dd>${nat.pop} / ${nat.popCap} คน</dd><dt>ผู้ใหญ่</dt><dd>${nat.adults} คน</dd>
      <dt>อาหาร</dt><dd>${Math.round(nat.food)} (พอ ${nat.foodDays.toFixed(1)} วัน)</dd><dt>ไม้</dt><dd>${Math.round(nat.wood)}</dd>
      <dt>บ้าน · ไร่ · โกดัง</dt><dd>${count("house")} · ${count("farm")} · ${count("store")}</dd><dt>เกิด · ตาย</dt><dd>${nat.births} · ${nat.deaths}</dd>
      <dt>งาน</dt><dd style="grid-column:2 / -1">ทำไร่ ${nat.jc.farm} · หาอาหาร ${nat.jc.forage} · ตัดไม้ ${nat.jc.wood} · ก่อสร้าง ${nat.jc.build}</dd>
      <dt>เผ่า</dt><dd>${PATHS[nat.id].race}</dd><dt>${PATHS[nat.id].unit.name}</dt><dd>${nat.troops} หน่วย · ${RANKS[rankOf(nat)]}</dd><dt>ความสุข</dt><dd>${nat.happy}/100</dd><dt>สนธิสัญญา</dt><dd>${sim.nations.filter(o => o.id !== nat.id && allied(sim, o.id, nat.id)).map(o => o.name).join(" · ") || "ไม่มี"}</dd>
      <dt>คลัง</dt><dd>${Math.floor(nat.gold)} ทอง</dd><dt>หิน · เหล็ก</dt><dd>${Math.floor(nat.stone)} · ${Math.floor(nat.iron)}</dd>
      <dt>ของประจำสาย</dt><dd style="grid-column:2 / -1">${GOODS["s" + nat.id].name} ${Math.floor(nat["s" + nat.id])}</dd>
      <dt>ผู้ปกครอง</dt><dd style="grid-column:2 / -1">${ruler(nat)}</dd></dl>`;
    if (me >= 0 && nat.id !== me) {
      const mine = sim.nations[me], wait = mine.curseAt > sim.t ? Math.ceil((mine.curseAt - sim.t) / 60) : 0, C = PATHS[me].curse;
      acts.push({ label: wait ? `ก่อเหตุได้อีกใน ${wait} ชม.` : `ก่อเหตุ: ${C.name}`, fn: () => order({ type: "curse", nation: me, target: nat.id }, r => { toast(r.ok ? `ก่อเหตุ "${C.name}" ใส่${nat.name}แล้ว` : r.error); renderCard(true); }) });
      const U = PATHS[me].unit, away = sim.beasts.some(b => b.from === me), k = counter(me, nat.id);
      acts.push({ label: away ? "กองทัพยังไม่กลับ" : mine.troops > 0 ? `ยกทัพ${U.name} ${mine.troops} หน่วย${k > 1 ? " (ได้เปรียบ)" : k < 1 ? " (เสียเปรียบ)" : ""}` : `ยังไม่มี${U.name}`,
        fn: () => order({ type: "attack", nation: me, target: nat.id }, r => { toast(r.ok ? `ยกทัพไปตี${nat.name}แล้ว` : r.error); renderCard(true); }) });
      const pal = allied(sim, me, nat.id), asked = sim.proposals.some(p => p[0] === nat.id && p[1] === me), sent = sim.proposals.some(p => p[0] === me && p[1] === nat.id);
      acts.push(pal ? { label: "ฉีกสนธิสัญญา", fn: () => order({ type: "pactBreak", nation: me, target: nat.id }, r => { toast(r.ok ? "ฉีกสนธิสัญญาแล้ว ทุกประเทศรับรู้" : r.error); renderCard(true); }) }
        : { label: asked ? "ตอบรับสนธิสัญญาไม่รุกราน" : sent ? "เสนอสนธิสัญญาแล้ว รอคำตอบ" : "เสนอสนธิสัญญาไม่รุกราน", pressed: asked || undefined, fn: () => order({ type: "pact", nation: me, target: nat.id }, r => { toast(r.ok ? (r.made ? "สนธิสัญญามีผลแล้ว" : "ส่งข้อเสนอแล้ว") : r.error); renderCard(true); }) });
      acts.push({ label: "เสนอแลกเปลี่ยน", fn: () => dealWizard(nat, false) }, { label: "ส่งบรรณาการ", fn: () => dealWizard(nat, true) });
      html += `<div class="acts" data-key="n${nat.id}${wait > 0}${away}${mine.troops}${pal}${asked}${sent}"></div>`;
    }
  }
  // ปุ่มคำสั่งสร้างใหม่เฉพาะเมื่อเปลี่ยนเป้าหมาย เพื่อไม่ให้ปุ่มหายระหว่างกด
  const key = sel.kind + sel.id + (card.querySelector(".acts")?.dataset.key || "");
  const tmp = document.createElement("div"); tmp.innerHTML = html;
  const newKey = sel.kind + sel.id + (tmp.querySelector(".acts")?.dataset.key || "");
  if (!force && newKey === cardKey && card.style.display === "block") {
    card.querySelector("dl").innerHTML = tmp.querySelector("dl").innerHTML;
    return;
  }
  cardKey = newKey;
  card.innerHTML = html; card.style.display = "block";
  card.querySelector(".x").onclick = () => { sel = null; renderCard(); };
  const host = card.querySelector(".acts");
  if (host) for (const a of acts) { const b = document.createElement("button"); b.textContent = a.label; if (a.pressed !== undefined) b.setAttribute("aria-pressed", a.pressed); b.onclick = a.fn; host.appendChild(b); }
}

// ตัวช่วยตั้งข้อเสนอ: เลือกของที่ให้ → จำนวน → (ถ้าแลก) ของที่ขอ → จำนวน
function dealWizard(to, gift) {
  const mine = sim.nations[me], all = [...GOOD_IDS, "gold"], nm = g => (g === "gold" ? "ทอง" : GOODS[g].name), back = () => {};
  const qtys = (max, fn, title) => choose(title, "เลือกจำนวน", [1, 5, 10, 20, 50, 100].filter(q => q <= max).map(q => ({ html: `<b>${q}</b>`, fn: () => fn(q) })), back);
  const mineGoods = all.filter(g => mine[g] >= 1);
  if (!mineGoods.length) return toast("ไม่มีของจะส่ง");
  choose(gift ? `ส่งบรรณาการให้${to.name}` : `เสนอแลกเปลี่ยนกับ${to.name}`, "เลือกของที่จะให้ ของเดินทางด้วยคาราวานและถูกกองทัพปล้นกลางทางได้", mineGoods.map(g => ({ html: `<b>${nm(g)}</b><span>มี ${Math.floor(mine[g])}</span>`, fn: () =>
    qtys(Math.floor(mine[g]), q => {
      if (gift) return order({ type: "gift", nation: me, target: to.id, good: g, qty: q }, r => toast(r.ok ? "คาราวานออกเดินทางแล้ว" : r.error));
      choose("ขออะไรตอบแทน", `ให้ ${nm(g)} ${q}`, all.filter(w => w !== g).map(w => ({ html: `<b>${nm(w)}</b><span>${to.name}มี ${Math.floor(to[w])}</span>`, fn: () =>
        qtys(999, wq => order({ type: "offer", nation: me, to: to.id, give: g, giveQty: q, want: w, wantQty: wq }, r => toast(r.ok ? "ส่งข้อเสนอแล้ว รออีกฝ่ายตอบรับ" : r.error)), `ขอ${nm(w)}เท่าไร`) })), back);
    }, `ให้${nm(g)}เท่าไร`) })), back);
}
const ruler = nat => { const o = net && net.players.find(p => p.nation === nat.id); return o ? `${esc(o.name)} · ${nat.online ? "ออนไลน์" : "ออฟไลน์"}` : nat.id === me ? "คุณ" : "ไม่มีผู้เล่น (ปกครองตัวเอง)"; };
let uiAt = 0, layoutKey = "";
// ไอคอนพิกเซลของแถบทรัพยากร วาดเป็น SVG ขนาด 8×8
const IC = (d, c) => `<svg viewBox="0 0 8 8" shape-rendering="crispEdges"><path fill="${c}" d="${d}"/></svg>`;
const ICON = {
  gold: IC("M2 1h4v1h1v4H6v1H2V6H1V2h1z", "#e8c44a"), pop: IC("M3 0h2v3H3zM1 4h6v4H1z", "#d9d3bd"), food: IC("M3 0h2v1h1v2h1v3H6v2H2V6H1V3h1V1h1z", "#c98a3a"),
  wood: IC("M0 2h8v4H0zM1 3h1v2H1z", "#9a6a3a"), stone: IC("M2 1h4l2 3-1 3H1L0 4z", "#9a9aa2"), iron: IC("M1 2h6v1h1v2H7v1H1V5H0V3h1z", "#7f95a8"),
  happy: IC("M1 1h2v2H1zM5 1h2v2H5zM0 4h1v1h1v1h4V5h1V4h1v2H7v1H1V6H0z", "#d2bb78"),
  troop: IC("M3 0h2v5h2v1H5v2H3V6H1V5h2z", "#d8553c"), room: IC("M0 3l4-3 4 3v5H0zM3 5h2v3H3z", "#8fb56a"),
};
function renderUI(c) {
  const night = isNight(c.hour);
  $("season").textContent = `ฤดู${SEASONS[c.season].name} · ${night ? "กลางคืน" : "กลางวัน"}`; $("day").textContent = `ปี ${c.year} วัน ${c.dayOfYear}`;
  $("time").textContent = `${pad(c.hour)}:${pad(c.minute)}`;
  if (me >= 0) {
    const nat = sim.nations[me], L = nat.ledger, net1 = Math.round(L.tax + L.upkeep);
    const cell = (icon, val, sub, cls = "") => `<span class="cell ${cls}">${icon}<span><b>${val}</b>${sub ? `<small>${sub}</small>` : ""}</span></span>`;
    let h = `<span class="cell name"><span><b>${nat.name}</b><small>${PATHS[me].race}</small></span></span>`
      + cell(ICON.gold, Math.floor(nat.gold), `${net1 >= 0 ? "+" : ""}${net1}/วัน`, nat.gold < 5 && net1 < 0 ? "low" : "")
      + cell(ICON.pop, `${nat.pop}/${nat.popCap}`, "ประชากร") + cell(ICON.happy, nat.happy, "ความสุข", nat.happy < 35 ? "low" : "")
      + cell(ICON.food, Math.round(nat.food), PATHS[me].eat === 0 ? "ไม่ต้องกิน" : `พอ ${nat.foodDays.toFixed(0)} วัน`, nat.foodDays < 3 ? "low" : "")
      + cell(ICON.wood, Math.round(nat.wood), "ไม้") + cell(ICON.stone, Math.floor(nat.stone), "หิน") + cell(ICON.iron, Math.floor(nat.iron), "เหล็ก")
      + cell(ICON.troop, nat.troops, PATHS[me].unit.name);
    if (net) h += cell(ICON.room, net.players.filter(p => sim.nations[p.nation].online).length, `ห้อง ${esc(net.room)}`);
    if ($("res")._h !== h) { $("res").innerHTML = h; $("res")._h = h; $("flag").firstChild.style.background = nat.color; }
    // ป้ายเตือนใต้แถบบน: แตะแล้วพาไปที่เรื่องนั้น
    const left = t => Math.max(1, Math.ceil((t - sim.t) / CFG.DAY)), al = [];
    const raid = sim.beasts.filter(b => b.target === me);
    if (raid.length) al.push(["", raid.some(b => b.from !== undefined) ? `กองทัพ${sim.nations[raid.find(b => b.from !== undefined).from].name}บุก ${raid.length}` : `ถูกบุก ${raid.length} ตัว`, "raid"]);
    if (nat.plague > sim.t) al.push(["", `โรคระบาด อีก ${left(nat.plague)} วัน`, "news"]);
    if (nat.drought > sim.t) al.push(["", `ภัยแล้ง อีก ${left(nat.drought)} วัน`, "news"]);
    if (PATHS[me].eat > 0 && nat.foodDays < 3) al.push(["", "อาหารใกล้หมด", "trade"]);
    if (nat.gold < 5 && net1 < 0) al.push(["", "คลังว่าง กองทัพจะหนี", "policy"]);
    if (nat.thirsty) al.push(["", `น้ำไม่พอ ต้องมีบ่อน้ำ ${wellsNeeded(nat)} บ่อ`, "build"]);
    if (nat.happy < 35) al.push(["", "ราษฎรไม่พอใจ เสี่ยงกบฏ", "policy"]);
    if (nat.sickCount > 0) al.push([nat.sickCount > nat.pop * 0.15 ? "" : "info", `คนป่วย ${nat.sickCount}`, "trade"]);
    if (PATHS[me].noBirth && nat.pop < nat.popCap) al.push(["info", "เงามีลูกไม่ได้ ออกล่าแล้วสกัดเงา", "path"]);
    const props = sim.proposals.filter(p => p[1] === me).length; if (props) al.push(["info", `ข้อเสนอสนธิสัญญา ${props}`, "world"]);
    if (nat.food > capacity(sim, nat) && !PATHS[me].keep) al.push(["info", "อาหารเกินความจุ กำลังเน่า", "trade"]);
    const inc = sim.offers.filter(o => o.from !== me && (o.to === -1 || o.to === me)).length;
    if (inc) al.push(["info", `ข้อเสนอแลกเปลี่ยน ${inc}`, "trade"]);
    const ah = al.map(a => `<span class="alert ${a[0]}" data-go="${a[2]}">${a[1]}</span>`).join("");
    if ($("alerts")._h !== ah) { $("alerts").innerHTML = ah; $("alerts")._h = ah; }
    if (tab === "world" && tabKey !== "world" + sim.nations.map(q => q.pop).join()) openTab("world");
    if (tab === "news" && tabKey !== "news" + sim.news.length) openTab("news");
    if (tab === "trade" && tabKey !== tradeKey()) openTab("trade");
    if (tab === "policy" && tabKey !== "policy" + Math.round(nat.gold / 10) + nat.tax + nat.smith + nat.policy + nat.autoBuild + nat.happy) openTab("policy");
  }
  $("feed").innerHTML = act.hero ? "" : sim.log.slice(-3).map(l => `<div><b style="color:${sim.nations[l.nation].color}">${sim.nations[l.nation].name}</b> ${l.text}</div>`).join("");
  if (performance.now() - toastAt > 2200) $("toast").style.display = "none";
  if (newsItem && performance.now() - newsAt > 9000) { $("news").style.display = "none"; newsItem = null; }
  if (sel) renderCard();
}

$("alerts").onclick = e => { const go = e.target.closest(".alert")?.dataset.go; if (!go || act.hero) return; if (go === "raid") { const b = sim.beasts.find(q => q.target === me); if (b) lookAt(Math.floor(b.x), Math.floor(b.y)); } else openTab(go); };
/* ---------- วงรอบหลัก ---------- */
let heroAt = 0, bagAt = 0, soloSaved = 0;
function frame(now) {
  const dt = Math.min(0.25, (now - last) / 1000); last = now; frameDt = dt;
  acc += dt * speed;
  let ticks = Math.min(400, Math.floor(acc)); acc -= Math.floor(acc);
  if (!net) while (ticks-- > 0) step(sim);
  if (act.hero) {                                  // โหมดสิงร่าง: เดินและสู้แบบเรียลไทม์ กล้องตามตัว
    actUpdate(act, dt, input); input.potion = false;
    if (net && act.hero) syncRivals();
    if (net && act.hero && now - heroAt > 200) { heroAt = now; net.hero(heroState(act.hero)); if (now - bagAt > 10000) { bagAt = now; saveBag(); } }
    const k = cam.s / 16 / dpr;                    // ขนาดเอฟเฟกต์เทียบกับตัวละคร
    for (const e of act.events) fxl.spawn(e.type, e.x, e.y, e.type === "slash" ? (e.size || 1.7) * 0.3 : e.type === "hit" ? 0.4 : e.type === "levelup" ? 0.8 : (e.size || 1) * 0.42, e.type === "slash" || e.type === "hit" ? e.ang : 0);
    act.events.length = 0;
    const h = act.hero;
    if (h) { const tx = cv.width / 2 - h.x * cam.s, ty = cv.height / 2 - (h.y - 0.6) * cam.s; cam.x += (tx - cam.x) * Math.min(1, dt * 8); cam.y += (ty - cam.y) * Math.min(1, dt * 8); renderHud(); }
  }
  if (act.fallen) reincarnate();
  if (!net && me >= 0 && sim.t % 120 === 0 && sim.t !== soloSaved) { soloSaved = sim.t; try { localStorage.setItem("seven-solo", JSON.stringify({ snap: serializeSim(sim, origTiles), me, bag: act.bag, army: act.army })); } catch { /* หน้านี้ไม่มีที่เก็บ เล่นได้แต่ไม่บันทึก */ } }
  const c = clock(sim.t);
  if (c.season !== paintedSeason) { paintOverview(c.season); sim.dirty.length = 0; }
  else if (sim.dirty.length) repaintDirty(c.season);
  for (const e of sim.events) {
    if (e.type === "built") fxl.burst(e.x, e.y);
    else if (e.type === "fire") for (let i = 0; i < 3; i++) fxl.spawn("blast", e.x + 0.5 + (i - 1) * 0.5, e.y + 0.6, 0.9);
    else if (e.type === "news" && e.item.nation === me && started) showNews(e.item);
  }
  sim.events.length = 0;
  const lk = cv.clientWidth + "x" + cv.clientHeight;
  if (lk !== layoutKey) { layoutKey = lk; resize(); }
  draw(c);
  if (now - uiAt > 250) { uiAt = now; renderUI(c); }
  requestAnimationFrame(frame);
}
let started = false;
function begin() { if (started) return; started = true; sim.events.length = 0; requestAnimationFrame(frame); }
function startSolo() {
  for (let i = 0; i < CFG.DAY * 40; i++) step(sim);   // โลกเดินมาแล้ว 40 วันก่อนผู้เล่นเข้ามา
  sim.events.length = 0; sim.dirty.length = 0;
  begin(); pickNation();
}
/* ---------- โหมดหลายคน ---------- */
// ร่างที่ผู้เล่นประเทศอื่นสิงอยู่ กลายเป็นเป้าโจมตีได้ (ยกเว้นประเทศที่มีสนธิสัญญา) ความเสียหายส่งให้เครื่องของเขาตัดสิน
let pvpAt = 0;
function syncRivals() {
  const h = act.hero, now = performance.now();
  for (const p of sim.people) {
    if (!p.controlled || !p.alive || p.nation === me || !p.cls || !p.rh || allied(sim, me, p.nation)) continue;
    let m = act.monsters.find(q => q.pvp === p.id);
    if (!m && Math.hypot(p.x - h.x, p.y - h.y) < 24) { m = { id: 100000 + p.id, kind: "rival", lvl: p.lvl, x: p.x, y: p.y, hp: 1, max: 1, dmg: 0, cd: 0, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, pvp: p.id }; act.monsters.push(m); }
    if (m) { m.x = p.x; m.y = p.y; m.max = p.rh.max || 100; m.hp = Math.max(1, p.rh.hp || 1); }
  }
  for (let i = act.monsters.length - 1; i >= 0; i--) {
    const m = act.monsters[i]; if (!m.pvp) continue;
    const p = sim.people.find(q => q.id === m.pvp);
    if (!p || !p.alive || !p.controlled || allied(sim, me, p.nation) || Math.hypot(p.x - h.x, p.y - h.y) > 30) { act.monsters.splice(i, 1); continue; }
    if (m.pvpDmg > 0 && now - pvpAt > 120) { pvpAt = now; net.pvp(p.id, Math.round(m.pvpDmg)); m.pvpDmg = 0; }
  }
}
function startNet(room, name, pin) {
  const beastAt = new Map();
  net = createNet(sim, {
    init(m, first) {
      if (m.save) { if (m.save.bag) Object.assign(act.bag, m.save.bag); if (Array.isArray(m.save.army)) act.army = m.save.army; }
      for (const mo of act.monsters) if (mo.beast) { const nb = sim.beasts.find(b => b.id === mo.beast.id); if (nb) { mo.beast = nb; nb.wrapped = true; } else mo.beast = { id: -1, gone: true, hp: 0 }; }
      if (act.hero) {                                // ซิงก์ใหม่ระหว่างสิงร่าง: ย้ายไปใช้วัตถุร่างตัวใหม่ คงสถานะที่เล่นอยู่
        const old = act.hero, np = sim.people.find(q => q.id === old.id);
        if (!np || !np.alive) unpossess();
        else { np.x = old.x; np.y = old.y; np.hp = old.hp; np.lvl = old.lvl; np.xp = old.xp; act.hero = np; if (!np.controlled) { np.controlled = true; net.order({ type: "possess", nation: me, person: np.id }); } }
      }
      begin();
      if (m.nation >= 0) { if (me < 0) { rule(m.nation); toast(`ยินดีต้อนรับกลับ ${name}`); } }
      else if (first) pickNation();
      if (!first) toast("ซิงก์โลกกับเซิร์ฟเวอร์แล้ว");
    },
    claimed(m) { if (m.ok) { rule(m.nation); toast("เริ่มปกครองแล้ว เพื่อนเข้าห้องเดียวกันด้วยรหัสห้องนี้"); } else pickNation("ประเทศนั้นมีคนเลือกไปแล้ว เลือกประเทศอื่น"); },
    players() { if ($("pick").style.display !== "none" && me < 0) pickNation(); if (tab === "world" && me >= 0) openTab("world"); },
    cmd(cmd, by) { if (cmd.type === "join" && tab === "world" && me >= 0) openTab("world"); },
    down(text) { toast(text); },
    pvp(m) { if (act.hero) strike(act, m.dmg, m.by); },
    kicked(text) { choose("หลุดจากห้อง", text, [{ html: "เข้าใหม่", fn: () => location.reload() }]); },
  });
  act.onBeast = (b, m, dead) => {                  // รายงานผลการสู้กับผู้บุกรุกให้เซิร์ฟเวอร์ ไม่เกิน 3 ครั้งต่อวินาทีต่อตัว
    const now = performance.now();
    if (!dead && now - (beastAt.get(b.id) || 0) < 350) return;
    beastAt.set(b.id, now);
    net.order(dead ? { type: "beast", id: b.id, gone: true } : { type: "beast", id: b.id, x: +m.x.toFixed(2), y: +m.y.toFixed(2), hp: Math.round(m.hp) });
  };
  net.connect(room, name, pin);
  toast("กำลังเชื่อมต่อเซิร์ฟเวอร์");
}
/* ---------- หน้าเข้าเกม ---------- */
function login(online) {
  const box = $("login"), saved = (() => { try { return JSON.parse(localStorage.getItem("seven-login") || "{}"); } catch { return {}; } })();   // บางหน้าห้ามใช้ที่เก็บในเครื่อง
  $("lname").value = saved.name || ""; $("lroom").value = new URLSearchParams(location.search).get("room") || saved.room || "";
  $("lnote").textContent = online ? "เพื่อนที่ใส่รหัสห้องเดียวกันจะอยู่โลกเดียวกัน ใช้ชื่อเดิมเพื่อกลับมาปกครองประเทศเดิม" : "หน้านี้ไม่ได้ต่อกับเซิร์ฟเวอร์ เล่นได้เฉพาะโหมดคนเดียว (ไม่บันทึก)";
  $("lgo").disabled = !online; box.style.display = "flex";
  $("lgo").onclick = () => {
    const name = $("lname").value.trim().slice(0, 16), room = $("lroom").value.trim().toLowerCase();
    if (!name) return ($("lnote").textContent = "ใส่ชื่อก่อน");
    if (!/^[a-z0-9ก-๙_-]{1,24}$/.test(room)) return ($("lnote").textContent = "รหัสห้องใช้ตัวอักษร ตัวเลข ขีด ได้ไม่เกิน 24 ตัว ห้ามเว้นวรรค");
    try { localStorage.setItem("seven-login", JSON.stringify({ name, room })); } catch { /* จำชื่อไม่ได้ก็เล่นต่อได้ */ }
    box.style.display = "none"; startNet(room, name, $("lpin").value);
  };
  $("lsolo").onclick = () => { box.style.display = "none"; startSolo(); };
  let save = null; try { save = JSON.parse(localStorage.getItem("seven-solo") || "null"); } catch { /* ไม่มีที่เก็บ */ }
  if (save && save.snap) { $("lcont").style.display = ""; $("lcont").onclick = () => { box.style.display = "none"; restoreInto(sim, save.snap, origTiles); Object.assign(act.bag, save.bag || {}); act.army = save.army || []; begin(); rule(save.me); toast("โหลดเกมที่บันทึกไว้แล้ว"); }; }
}
window.addEventListener("resize", resize);
resize(); fit();
(location.protocol.startsWith("http") ? fetch("/api/ping", { cache: "no-store" }).then(r => r.ok && r.text()).then(t => t === "ok") : Promise.resolve(false)).catch(() => false).then(login);
window.__game = { sim, cam, act, input, possess, focusNation, command: c => order(c), get net() { return net; }, get me() { return me; } };
