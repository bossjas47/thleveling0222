// หน้าจอเกม: วาดโลก รับการเลื่อน/ซูม/แตะ และเดินเวลา
import { CFG, SEASONS, NATIONS, TRAITS } from "./config.js";
import { generateWorld, tileRGB, hash, T } from "./world.js";
import { createSim, step, clock, ageYears, isNight } from "./sim.js";
import { TS, K, buildAtlases, buildSprites, tileSrcX, HOUSE_WIN, CAPITAL_WIN, TOOL } from "./sprites.js";

const world = generateWorld(), sim = createSim(world), n = world.n;
const atlases = buildAtlases(), spr = buildSprites();
const variant = new Uint8Array(n * n);
for (let i = 0; i < n * n; i++) variant[i] = Math.floor(hash(i % n, (i / n) | 0, 3) * 4);

const cv = document.getElementById("cv"), ctx = cv.getContext("2d");
const mapCv = document.createElement("canvas"); mapCv.width = mapCv.height = n;
const mapG = mapCv.getContext("2d");
const cam = { x: 0, y: 0, s: 1 };
const DETAIL = 8;                        // ตั้งแต่กี่พิกเซลต่อช่องจึงวาดลายพื้นและตัวคนแบบละเอียด
let dpr = 1, speed = 30, acc = 0, last = performance.now(), paintedSeason = -1;
let sel = null;                          // { kind: "person" | "nation", id }

/* ---------- แผนที่ภาพรวม 1 พิกเซลต่อช่อง ---------- */
function paintOverview(season) {
  const img = mapG.createImageData(n, n), d = img.data;
  for (let i = 0; i < n * n; i++) {
    const c = tileRGB(world, i, season), j = (hash(i % n, (i / n) | 0, 7) - 0.5) * 16;
    d[i * 4] = c[0] + j; d[i * 4 + 1] = c[1] + j; d[i * 4 + 2] = c[2] + j; d[i * 4 + 3] = 255;
  }
  mapG.putImageData(img, 0, 0);
  paintedSeason = season;
}
function repaintDirty(season) {
  for (const i of sim.dirty) {
    const c = tileRGB(world, i, season);
    mapG.fillStyle = `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
    mapG.fillRect(i % n, (i / n) | 0, 1, 1);
  }
  sim.dirty.length = 0;
}

function kindAt(i, season) {
  const k = world.tile[i], t = world.temp[i] + SEASONS[season].dt;
  if (k <= T.WATER) return t < 0.1 ? K.ICE : k;
  if (k === T.PEAK) return K.PEAK;
  if (k === T.MOUNT) return t < 0.3 ? K.MOUNTSNOW : K.MOUNT;
  if (t < 0.2) return k === T.FOREST ? K.SNOWFOREST : K.SNOW;
  return k === T.SNOW ? K.TUNDRA : k;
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
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = "#0b0d12"; ctx.fillRect(0, 0, W, H);
  const x0 = Math.max(0, Math.floor(-cam.x / s)), x1 = Math.min(n, Math.ceil((W - cam.x) / s));
  const y0 = Math.max(0, Math.floor(-cam.y / s)), y1 = Math.min(n, Math.ceil((H - cam.y) / s));

  if (detail) {
    const atlas = atlases[season], frame = Math.floor(performance.now() / 600) % 2;
    for (let y = y0; y < y1; y++) {
      const dy = SY(y), dh = SY(y + 1) - dy;
      for (let x = x0; x < x1; x++) {
        const i = y * n + x, dx = SX(x);
        ctx.drawImage(atlas, tileSrcX(variant[i], frame), kindAt(i, season) * TS, TS, TS, dx, dy, SX(x + 1) - dx, dh);
      }
    }
  } else ctx.drawImage(mapCv, cam.x, cam.y, n * s, n * s);

  const vis = (x, y, m) => x >= x0 - m && x <= x1 + m && y >= y0 - m && y <= y1 + m;
  const night = nightAlpha(c), lights = [];

  for (const b of sim.buildings) {
    if (b.type === "capital" || !vis(b.x, b.y, 2)) continue;
    const nat = spr.nations[b.nation];
    if (!detail) {
      if (s < 1.5 || b.type === "farm") continue;
      ctx.fillStyle = b.type === "house" ? "#3a2c20" : "#777"; ctx.fillRect(SX(b.x), SY(b.y), Math.max(1, s), Math.max(1, s));
    } else if (b.type === "farm") {
      const st = SEASONS[season].farm === 0 ? 4 : Math.min(3, Math.floor(b.growth / 25));
      ctx.drawImage(spr.farms, st * 16, 0, 16, 16, SX(b.x), SY(b.y), SX(b.x + 1) - SX(b.x), SY(b.y + 1) - SY(b.y));
    } else if (b.type === "site") {
      const st = Math.min(2, Math.floor(b.progress / CFG.HOUSE_WORK * 3));
      ctx.drawImage(spr.site, st * 16, 0, 16, 16, SX(b.x - 0.25), SY(b.y - 0.5), Math.round(s * 1.5), Math.round(s * 1.5));
    } else {
      const px = SX(b.x - 0.25), py = SY(b.y - 0.5), sz = Math.round(s * 1.5);
      ctx.drawImage(nat.house, px, py, sz, sz);
      if (night > 0.2) for (const w of HOUSE_WIN) lights.push([px + w[0] / 16 * sz, py + w[1] / 16 * sz, w[2] / 16 * sz, w[3] / 16 * sz]);
    }
  }
  for (const nat of sim.nations) {
    if (!vis(nat.cx, nat.cy, 3)) continue;
    if (detail) {
      const px = SX(nat.cx - 1), py = SY(nat.cy - 1.6), sz = Math.round(s * 3);
      ctx.drawImage(spr.nations[nat.id].capital, px, py, sz, sz);
      if (night > 0.2) for (const w of CAPITAL_WIN) lights.push([px + w[0] / 48 * sz, py + w[1] / 48 * sz, w[2] / 48 * sz, w[3] / 48 * sz]);
    } else {
      const px = SX(nat.cx + 0.5), py = SY(nat.cy + 0.5), r = 5 * dpr;
      ctx.fillStyle = "#000"; ctx.fillRect(px - r - dpr, py - r - dpr, 2 * r + 2 * dpr, 2 * r + 2 * dpr);
      ctx.fillStyle = nat.color; ctx.fillRect(px - r, py - r, 2 * r, 2 * r);
    }
  }

  drawPeople(c, detail, vis);

  if (night > 0) { ctx.fillStyle = `rgba(8,12,44,${night})`; ctx.fillRect(0, 0, W, H); }
  ctx.fillStyle = "#ffd76a";
  for (const l of lights) ctx.fillRect(Math.round(l[0]), Math.round(l[1]), Math.ceil(l[2]), Math.ceil(l[3]));

  ctx.font = `600 ${12 * dpr}px system-ui,'Noto Sans Thai',sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "bottom";
  for (const nat of sim.nations) {
    if (!vis(nat.cx, nat.cy, 4)) continue;
    const px = SX(nat.cx + 0.5), py = detail ? SY(nat.cy - 1.7) : SY(nat.cy + 0.5) - 8 * dpr;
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

function drawPeople(c, detail, vis) {
  const s = cam.s, list = [];
  for (const p of sim.people) if (p.state !== "sleep" && vis(p.x, p.y, 1)) list.push(p);
  if (!detail) {
    const r = Math.max(1.5 * dpr, s * 0.45);
    for (const p of list) {
      ctx.fillStyle = sim.nations[p.nation].color;
      ctx.fillRect(cam.x + p.x * s - r / 2, cam.y + p.y * s - r / 2, r, r);
    }
  } else {
    list.sort((a, b) => a.y - b.y);
    const w = Math.round(s * 0.5), h = Math.round(s * 0.75), walk = Math.floor(performance.now() / 220) % 2;
    for (const p of list) {
      const child = ageYears(sim, p) < CFG.ADULT_AGE ? 1 : 0;
      const moving = p.path && p.pi < p.path.length && speed > 0;
      const img = spr.nations[p.nation].people[`${p.sex}${moving ? walk : 0}${p.id % 3}${child}`];
      const px = Math.round(cam.x + (p.x + jitter(p.id, 5)) * s - w / 2), py = Math.round(cam.y + (p.y + jitter(p.id, 11)) * s - h + s * 0.2);
      ctx.fillStyle = "rgba(0,0,0,.28)"; ctx.fillRect(px, py + h - Math.ceil(s * 0.06), w, Math.ceil(s * 0.08));
      ctx.drawImage(img, px, py, w, h);
      const u = w / 8;
      if (p.carry) ctx.drawImage(spr.tools, (p.carry.kind === "wood" ? TOOL.log : TOOL.food) * 5, 0, 5, 8, px - u * 3, py + u * 3, u * 5, u * 8);
      else if (p.job && (p.state === "work" || p.state === "go")) {
        const bob = p.state === "work" && Math.floor(performance.now() / 300) % 2 ? u : 0;
        ctx.drawImage(spr.tools, TOOL[p.job] * 5, 0, 5, 8, px + u * 6, py + u * 2 + bob, u * 5, u * 8);
      }
      if (sel && sel.kind === "person" && sel.id === p.id) {
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 2 * dpr; ctx.strokeRect(px - 3 * dpr, py - 3 * dpr, w + 6 * dpr, h + 6 * dpr);
      }
    }
  }
  if (!detail && sel && sel.kind === "person") {
    const p = sim.people.find(q => q.id === sel.id);
    if (p) { ctx.strokeStyle = "#fff"; ctx.lineWidth = 2 * dpr; ctx.strokeRect(cam.x + p.x * s - 6 * dpr, cam.y + p.y * s - 6 * dpr, 12 * dpr, 12 * dpr); }
  }
}

/* ---------- เลื่อน ซูม แตะ ---------- */
const ptrs = new Map(); let pinch = 0, downAt = null;
function zoomAt(px, py, k) {
  const ns = Math.max(0.6 * dpr, Math.min(40 * dpr, cam.s * k)); k = ns / cam.s;
  cam.x = px - (px - cam.x) * k; cam.y = py - (py - cam.y) * k; cam.s = ns;
}
const local = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * dpr, (e.clientY - r.top) * dpr]; };
cv.addEventListener("pointerdown", e => {
  cv.setPointerCapture(e.pointerId); const p = local(e); ptrs.set(e.pointerId, p); pinch = 0;
  downAt = ptrs.size === 1 ? { x: p[0], y: p[1], t: performance.now(), moved: 0 } : null;
});
cv.addEventListener("pointermove", e => {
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
  const p = ptrs.get(e.pointerId); ptrs.delete(e.pointerId); pinch = 0;
  if (p && downAt && downAt.moved < 8 * dpr && performance.now() - downAt.t < 500) tap(p[0], p[1]);
  downAt = null;
}
cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", e => { ptrs.delete(e.pointerId); downAt = null; });
cv.addEventListener("wheel", e => { e.preventDefault(); const p = local(e); zoomAt(p[0], p[1], e.deltaY < 0 ? 1.2 : 1 / 1.2); }, { passive: false });

function tap(px, py) {
  const wx = (px - cam.x) / cam.s, wy = (py - cam.y) / cam.s;
  const reach = Math.max(0.8, 14 * dpr / cam.s);
  let best = null, bd = reach;
  for (const p of sim.people) {
    if (p.state === "sleep") continue;
    const d = Math.hypot(p.x - wx, p.y - 0.3 - wy);
    if (d < bd) { bd = d; best = p; }
  }
  if (best) sel = { kind: "person", id: best.id };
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

/* ---------- ส่วนข้อความ ---------- */
const $ = id => document.getElementById(id);
const pad = v => String(v).padStart(2, "0");
const SPEEDS = [[0, "หยุด"], [1, "1×"], [30, "30×"], [300, "300×"], [1500, "1500×"]];
SPEEDS.forEach(([v, label]) => {
  const b = document.createElement("button"); b.textContent = label; b._v = v;
  b.onclick = () => { speed = v; syncSpeed(); };
  $("speeds").appendChild(b);
});
const syncSpeed = () => [...$("speeds").children].forEach(b => b.setAttribute("aria-pressed", b._v === speed));
syncSpeed();

const chips = sim.nations.map(nat => {
  const b = document.createElement("button");
  b.innerHTML = `<i style="background:${nat.color}"></i>${nat.name} <span></span>`;
  b.onclick = () => focusNation(nat);
  $("nations").appendChild(b);
  return b.querySelector("span");
});

const JOB = { farm: "ทำไร่", forage: "หาอาหาร", wood: "ตัดไม้", build: "ก่อสร้าง" };
function activity(p) {
  if (ageYears(sim, p) < CFG.ADULT_AGE) return p.state === "gohome" ? "กลับบ้าน" : "เล่นแถวบ้าน";
  switch (p.state) {
    case "gohome": return "กลับบ้าน";
    case "go": return "เดินไป" + JOB[p.job];
    case "work": return "กำลัง" + JOB[p.job];
    case "return": return p.carry ? `ขน${p.carry.kind === "wood" ? "ไม้" : "อาหาร"}กลับเมืองหลวง` : "กลับเมืองหลวง";
    default: return "พักผ่อน";
  }
}
const nameOf = id => { const q = sim.people.find(x => x.id === id); return q ? q.name : "—"; };

function renderCard() {
  const card = $("card");
  if (!sel) { card.style.display = "none"; return; }
  let html = "";
  if (sel.kind === "person") {
    const p = sim.people.find(q => q.id === sel.id);
    if (!p) { sel = null; card.style.display = "none"; return; }
    const nat = sim.nations[p.nation];
    html = `<h2><i style="background:${nat.color}"></i>${p.name}<button class="x">ปิด</button></h2><dl>
      <dt>ประเทศ</dt><dd>${nat.name}</dd><dt>เพศ · อายุ</dt><dd>${p.sex === "M" ? "ชาย" : "หญิง"} · ${Math.floor(ageYears(sim, p))} ปี</dd>
      <dt>กำลังทำ</dt><dd>${p.state === "sleep" ? "นอนหลับ" : activity(p)}</dd><dt>นิสัย</dt><dd>${TRAITS[p.trait].name}</dd>
      <dt>ความหิว</dt><dd>${Math.round(p.hunger)}%</dd><dt>คู่ครอง</dt><dd>${p.spouse ? nameOf(p.spouse) : "โสด"}${p.pregnantUntil ? " · ตั้งครรภ์" : ""}</dd></dl>`;
  } else {
    const nat = sim.nations[sel.id];
    const houses = sim.buildings.filter(b => b.nation === nat.id && b.type === "house").length;
    const farms = sim.buildings.filter(b => b.nation === nat.id && b.type === "farm").length;
    html = `<h2><i style="background:${nat.color}"></i>ประเทศ${nat.name}<button class="x">ปิด</button></h2><dl>
      <dt>ประชากร</dt><dd>${nat.pop} / ${nat.popCap} คน</dd><dt>ผู้ใหญ่</dt><dd>${nat.adults} คน</dd>
      <dt>อาหาร</dt><dd>${Math.round(nat.food)} (พอ ${nat.foodDays.toFixed(1)} วัน)</dd><dt>ไม้</dt><dd>${Math.round(nat.wood)}</dd>
      <dt>บ้าน · ไร่</dt><dd>${houses} · ${farms}</dd><dt>เกิด · ตาย</dt><dd>${nat.births} · ${nat.deaths}</dd>
      <dt>งาน</dt><dd style="grid-column:2 / -1">ทำไร่ ${nat.jc.farm} · หาอาหาร ${nat.jc.forage} · ตัดไม้ ${nat.jc.wood} · ก่อสร้าง ${nat.jc.build}</dd></dl>`;
  }
  card.innerHTML = html; card.style.display = "block";
  card.querySelector(".x").onclick = () => { sel = null; renderCard(); };
}

let uiAt = 0, cardWasOpen = false;
function renderUI(c) {
  $("date").textContent = `ปีที่ ${c.year} · ฤดู${SEASONS[c.season].name} · วันที่ ${c.dayOfYear} · ${pad(c.hour)}:${pad(c.minute)}${isNight(c.hour) ? " · กลางคืน" : ""}`;
  sim.nations.forEach((nat, k) => { chips[k].textContent = nat.pop + " คน"; });
  $("feed").innerHTML = sim.log.slice(-3).map(l => `<div><b style="color:${sim.nations[l.nation].color}">${sim.nations[l.nation].name}</b> ${l.text}</div>`).join("");
  if (sel) renderCard();
}

/* ---------- วงรอบหลัก ---------- */
function frame(now) {
  const dt = Math.min(0.25, (now - last) / 1000); last = now;
  acc += dt * speed;
  let ticks = Math.min(400, Math.floor(acc)); acc -= Math.floor(acc);
  while (ticks-- > 0) step(sim);
  const c = clock(sim.t);
  if (c.season !== paintedSeason) { paintOverview(c.season); sim.dirty.length = 0; }
  else if (sim.dirty.length) repaintDirty(c.season);
  const open = $("card").style.display === "block";
  if (open !== cardWasOpen) { cardWasOpen = open; resize(); }
  draw(c);
  if (now - uiAt > 250) { uiAt = now; renderUI(c); }
  requestAnimationFrame(frame);
}
window.addEventListener("resize", resize);
resize(); fit();
requestAnimationFrame(frame);
window.__game = { sim, cam, focusNation, setSpeed: v => { speed = v; syncSpeed(); } };
