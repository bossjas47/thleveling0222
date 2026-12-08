// หน้าจอเกม: วาดโลก รับการเลื่อน/ซูม/แตะ และเดินเวลา
import { CFG, SEASONS, TRAITS, BUILD, POLICIES, JOBS } from "./config.js";
import { generateWorld, tileRGB, hash, T } from "./world.js";
import { createSim, step, clock, ageYears, isNight, command } from "./sim.js";
import { TS, K, buildAtlases, buildSprites, tileSrcX, HOUSE_WIN, CAPITAL_WIN, TOOL, DECOR } from "./sprites.js";
import { createFxLayer } from "./fx.js";

const world = generateWorld(), sim = createSim(world), n = world.n;
const atlases = buildAtlases(), spr = buildSprites();
const variant = new Uint8Array(n * n);
const shade = new Float32Array(n * n);      // แสงเงาตามความชัน แสงมาจากซ้ายบน
const decorOf = new Int8Array(n * n).fill(-1);
for (let i = 0; i < n * n; i++) {
  const x = i % n, y = (i / n) | 0, k = world.tile[i], h = hash(x, y, 91);
  variant[i] = Math.floor(hash(x, y, 3) * 4);
  if (x > 0 && y > 0 && x < n - 1 && y < n - 1 && k > T.WATER)
    shade[i] = Math.max(-0.22, Math.min(0.22, (world.elev[i + 1 + n] - world.elev[i - 1 - n]) * 7));
  if (k === T.GRASS) decorOf[i] = h < 0.004 ? DECOR.STONE : h < 0.008 ? DECOR.RUIN : h < 0.03 ? DECOR.FLOWERS : -1;
  else if (k === T.SWAMP) decorOf[i] = h < 0.04 ? DECOR.MUSHROOM : -1;
  else if (k === T.TUNDRA || k === T.SNOW || k === T.MOUNT) decorOf[i] = h < 0.012 ? DECOR.CRYSTAL : -1;
  else if (k === T.DESERT) decorOf[i] = h < 0.008 ? DECOR.BONES : h < 0.011 ? DECOR.RUIN : -1;
}
const fxl = createFxLayer();
let me = -1;                             // ประเทศของผู้เล่น
let mode = null;                         // null | { type: "build", kind } | { type: "move", person }

const cv = document.getElementById("cv"), ctx = cv.getContext("2d");
const mapCv = document.createElement("canvas"); mapCv.width = mapCv.height = n;
const mapG = mapCv.getContext("2d");
const cam = { x: 0, y: 0, s: 1 };
const DETAIL = 8;                        // ตั้งแต่กี่พิกเซลต่อช่องจึงวาดลายพื้นและตัวคนแบบละเอียด
let frameDt = 0;
let dpr = 1, speed = 0, acc = 0, last = performance.now(), paintedSeason = -1;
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
  const nightNow = nightAlpha(c), glows = [];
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
        const kind = kindAt(i, season), dw = SX(x + 1) - dx;
        ctx.drawImage(atlas, tileSrcX(variant[i], frame), kind * TS, TS, TS, dx, dy, dw, dh);
        const sd = shade[i];
        if (sd > 0.03 || sd < -0.03) { ctx.fillStyle = sd > 0 ? `rgba(255,250,220,${sd})` : `rgba(10,10,40,${-sd})`; ctx.fillRect(dx, dy, dw, dh); }
        if (kind <= K.WATER && x > 0 && y > 0 && x < n - 1 && y < n - 1) {       // ฟองคลื่นริมฝั่ง
          const f = Math.max(1, Math.round(s / 8)), tl = world.tile;
          ctx.fillStyle = "rgba(226,244,255,.8)";
          if (tl[i - n] > T.WATER) ctx.fillRect(dx, dy, dw, f);
          if (tl[i + n] > T.WATER) ctx.fillRect(dx, dy + dh - f, dw, f);
          if (tl[i - 1] > T.WATER) ctx.fillRect(dx, dy, f, dh);
          if (tl[i + 1] > T.WATER) ctx.fillRect(dx + dw - f, dy, f, dh);
        }
        const dc = decorOf[i];
        if (dc >= 0 && sim.bgrid[i] < 0 && world.tile[i] !== T.FOREST) {
          ctx.drawImage(spr.decor, dc * 16, 0, 16, 16, dx, dy, dw, dh);
          if (nightNow > 0.2) glows.push([dc, dx, dy, dw, dh]);
        }
      }
    }
  } else ctx.drawImage(mapCv, cam.x, cam.y, n * s, n * s);

  const vis = (x, y, m) => x >= x0 - m && x <= x1 + m && y >= y0 - m && y <= y1 + m;
  const night = nightAlpha(c), lights = [];

  for (const b of sim.buildings) {
    if (b.type === "capital" || b.type === "gone" || !vis(b.x, b.y, 2)) continue;
    const nat = spr.nations[b.nation];
    if (!detail) {
      if (s < 1.5 || b.type === "farm") continue;
      ctx.fillStyle = b.type === "house" ? "#3a2c20" : "#777"; ctx.fillRect(SX(b.x), SY(b.y), Math.max(1, s), Math.max(1, s));
    } else if (b.type === "farm") {
      const st = SEASONS[season].farm === 0 ? 4 : Math.min(3, Math.floor(b.growth / 25));
      ctx.drawImage(spr.farms, st * 16, 0, 16, 16, SX(b.x), SY(b.y), SX(b.x + 1) - SX(b.x), SY(b.y + 1) - SY(b.y));
    } else if (b.type === "site") {
      const st = Math.min(2, Math.floor(b.progress / BUILD[b.kind].work * 3));
      ctx.drawImage(spr.site, st * 16, 0, 16, 16, SX(b.x - 0.25), SY(b.y - 0.5), Math.round(s * 1.5), Math.round(s * 1.5));
    } else {
      const px = SX(b.x - 0.25), py = SY(b.y - 0.5), sz = Math.round(s * 1.5);
      ctx.drawImage(b.type === "store" ? nat.store : nat.house, px, py, sz, sz);
      if (night > 0.2 && b.type === "house") for (const w of HOUSE_WIN) lights.push([px + w[0] / 16 * sz, py + w[1] / 16 * sz, w[2] / 16 * sz, w[3] / 16 * sz]);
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
      if (a) { used.add(a.live); put(a.live, nat.cx + 2.3, nat.cy + 1.3, a.scale); }
    }
    for (const b of fxl.bursts) put(b.live, b.x + 0.5, b.y + 0.9, 0.45);
  }
  // หิมะตกเฉพาะเมื่อกลางจออยู่ในเขตหนาว ทะเลทรายหน้าหนาวไม่มีหิมะ
  const ci = Math.max(0, Math.min(n - 1, Math.floor((H / 2 - cam.y) / s))) * n + Math.max(0, Math.min(n - 1, Math.floor((W / 2 - cam.x) / s)));
  let wth = fxl.weatherFor(season, night > 0.2);
  if (season === 3 && world.temp[ci] + SEASONS[3].dt > 0.3) wth = null;
  if (wth) {
    const k = Math.max(W / wth.w, H / 150);
    ctx.globalAlpha = 0.85;
    ctx.drawImage(wth.canvas, 0, 0, wth.w, 150, Math.round((W - wth.w * k) / 2), Math.round((H - 150 * k) / 2), Math.round(wth.w * k), Math.round(150 * k));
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
  if (mode) {
    const x = Math.floor(wx), y = Math.floor(wy);
    const r = mode.type === "build" ? command(sim, { type: "build", nation: me, kind: mode.kind, x, y })
                                    : command(sim, { type: "move", nation: me, person: mode.person, x, y });
    toast(r.ok ? (mode.type === "build" ? `วาง${BUILD[mode.kind].name}แล้ว รอคนงานมาสร้าง` : "รับคำสั่งแล้ว") : r.error);
    if (mode.type === "move") setMode(null);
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
const SPEEDS = [[0, "หยุด"], [1, "1×"], [30, "30×"], [300, "300×"], [1500, "1500×"]];
SPEEDS.forEach(([v, label]) => {
  const b = document.createElement("button"); b.textContent = label; b._v = v;
  b.onclick = () => { speed = v; syncSpeed(); };
  $("speeds").appendChild(b);
});
const syncSpeed = () => [...$("speeds").children].forEach(b => b.setAttribute("aria-pressed", b._v === speed));
syncSpeed();

let toastAt = 0;
function toast(text) { $("toast").textContent = text; $("toast").style.display = "block"; toastAt = performance.now(); }
function setMode(m) {
  mode = m;
  $("modebar").style.display = m ? "flex" : "none";
  if (m) $("modetext").textContent = m.type === "build" ? `แตะช่องในเขตแดนเพื่อวาง${BUILD[m.kind].name} (ไม้ ${BUILD[m.kind].wood})` : "แตะจุดที่ต้องการให้เดินไป";
}
$("modedone").onclick = () => setMode(null);

// เลือกประเทศตอนเริ่ม
sim.nations.forEach(nat => {
  const b = document.createElement("button");
  b.innerHTML = `<i style="background:${nat.color}"></i>${nat.name}`;
  b.onclick = () => { me = nat.id; $("pick").style.display = "none"; $("ctl").style.display = "block"; openTab("build"); focusNation(nat); sel = null; renderCard(); speed = 30; syncSpeed(); };
  $("picklist").appendChild(b);
});

// แท็บ: สร้าง / นโยบาย / ประเทศอื่น
const TABS = { build: "สร้าง", policy: "นโยบาย", world: "ประเทศ" };
let tab = "build";
Object.entries(TABS).forEach(([k, label]) => {
  const b = document.createElement("button"); b.textContent = label; b._k = k; b.onclick = () => openTab(k);
  $("tabs").appendChild(b);
});
function openTab(k) {
  tab = k;
  [...$("tabs").children].forEach(b => b.setAttribute("aria-pressed", b._k === k));
  const body = $("tabbody"); body.innerHTML = "";
  const add = (html, fn, pressed) => { const b = document.createElement("button"); b.innerHTML = html; b.onclick = fn; if (pressed !== undefined) b.setAttribute("aria-pressed", pressed); body.appendChild(b); return b; };
  if (k === "build") Object.entries(BUILD).forEach(([kind, d]) =>
    add(`<b>${d.name}</b> <span>ไม้ ${d.wood} · ${d.desc}</span>`, () => setMode({ type: "build", kind })));
  else if (k === "policy") {
    const nat = sim.nations[me];
    Object.entries(POLICIES).forEach(([id, name]) => add(name, () => { command(sim, { type: "policy", nation: me, policy: id }); openTab("policy"); }, nat.policy === id));
    add(`สร้างบ้านและไร่อัตโนมัติ: <b>${nat.autoBuild ? "เปิด" : "ปิด"}</b>`, () => { command(sim, { type: "policy", nation: me, autoBuild: !nat.autoBuild }); openTab("policy"); }, nat.autoBuild);
  } else sim.nations.forEach(nat => add(`<i style="background:${nat.color}"></i>${nat.name} <span>${nat.pop} คน</span>`, () => focusNation(nat)));
}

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
const BNAME = { house: "บ้าน", farm: "ไร่", store: "โกดัง", site: "กำลังก่อสร้าง" };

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
      <dt>ความหิว</dt><dd>${Math.round(p.hunger)}%</dd><dt>คู่ครอง</dt><dd>${p.spouse ? nameOf(p.spouse) : "โสด"}${p.pregnantUntil ? " · ตั้งครรภ์" : ""}</dd></dl>`;
    if (p.nation === me && adult) {
      acts = [["อัตโนมัติ", null], ...Object.entries(JOBS).map(([k, v]) => [v, k])].map(([label, job]) =>
        ({ label, pressed: p.fixed === job, fn: () => { const r = command(sim, { type: "job", nation: me, person: p.id, job }); if (!r.ok) toast(r.error); renderCard(true); } }));
      acts.push({ label: "สั่งเดินไป…", fn: () => setMode({ type: "move", person: p.id }) });
    }
    html += `<div class="acts" data-key="p${p.id}${p.fixed}"></div>`;
  } else if (sel.kind === "building") {
    const b = sim.buildings[sel.id];
    if (!b || b.type === "gone") { sel = null; return renderCard(); }
    const nat = sim.nations[b.nation];
    const detail = b.type === "site" ? `${BUILD[b.kind].name} · คืบหน้า ${Math.floor(b.progress / BUILD[b.kind].work * 100)}%`
      : b.type === "farm" ? `พืชโต ${Math.floor(b.growth)}%${b.worker ? " · มีคนดูแล" : " · ว่าง"}` : BUILD[b.kind].desc;
    html = `<h2><i style="background:${nat.color}"></i>${BNAME[b.type]} ของ${nat.name}<button class="x">ปิด</button></h2><dl><dt>สถานะ</dt><dd style="grid-column:2 / -1">${detail}</dd></dl>`;
    if (b.nation === me) acts.push({ label: `รื้อ (คืนไม้ ${Math.floor(BUILD[b.kind].wood / 2)})`, fn: () => { const r = command(sim, { type: "demolish", nation: me, building: b.id }); toast(r.ok ? "รื้อแล้ว" : r.error); sel = null; renderCard(); } });
    html += `<div class="acts" data-key="b${b.id}"></div>`;
  } else {
    const nat = sim.nations[sel.id];
    const count = t => sim.buildings.filter(b => b.nation === nat.id && b.type === t).length;
    html = `<h2><i style="background:${nat.color}"></i>ประเทศ${nat.name}${nat.id === me ? " (ของคุณ)" : ""}<button class="x">ปิด</button></h2><dl>
      <dt>ประชากร</dt><dd>${nat.pop} / ${nat.popCap} คน</dd><dt>ผู้ใหญ่</dt><dd>${nat.adults} คน</dd>
      <dt>อาหาร</dt><dd>${Math.round(nat.food)} (พอ ${nat.foodDays.toFixed(1)} วัน)</dd><dt>ไม้</dt><dd>${Math.round(nat.wood)}</dd>
      <dt>บ้าน · ไร่ · โกดัง</dt><dd>${count("house")} · ${count("farm")} · ${count("store")}</dd><dt>เกิด · ตาย</dt><dd>${nat.births} · ${nat.deaths}</dd>
      <dt>งาน</dt><dd style="grid-column:2 / -1">ทำไร่ ${nat.jc.farm} · หาอาหาร ${nat.jc.forage} · ตัดไม้ ${nat.jc.wood} · ก่อสร้าง ${nat.jc.build}</dd></dl>`;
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

let uiAt = 0, layoutKey = "";
function renderUI(c) {
  $("date").textContent = `ปีที่ ${c.year} · ฤดู${SEASONS[c.season].name} · วันที่ ${c.dayOfYear} · ${pad(c.hour)}:${pad(c.minute)}${isNight(c.hour) ? " · กลางคืน" : ""}`;
  if (me >= 0) {
    const nat = sim.nations[me];
    $("res").innerHTML = `<i style="background:${nat.color}"></i><b>${nat.name}</b> คน <b>${nat.pop}/${nat.popCap}</b> · อาหาร <b>${Math.round(nat.food)}</b> · ไม้ <b>${Math.round(nat.wood)}</b>`;
    if (tab === "world") openTab("world");
  }
  $("feed").innerHTML = sim.log.slice(-3).map(l => `<div><b style="color:${sim.nations[l.nation].color}">${sim.nations[l.nation].name}</b> ${l.text}</div>`).join("");
  if (performance.now() - toastAt > 2200) $("toast").style.display = "none";
  if (sel) renderCard();
}

/* ---------- วงรอบหลัก ---------- */
function frame(now) {
  const dt = Math.min(0.25, (now - last) / 1000); last = now; frameDt = dt;
  acc += dt * speed;
  let ticks = Math.min(400, Math.floor(acc)); acc -= Math.floor(acc);
  while (ticks-- > 0) step(sim);
  const c = clock(sim.t);
  if (c.season !== paintedSeason) { paintOverview(c.season); sim.dirty.length = 0; }
  else if (sim.dirty.length) repaintDirty(c.season);
  for (const e of sim.events) if (e.type === "built") fxl.burst(e.x, e.y);
  sim.events.length = 0;
  const lk = cv.clientWidth + "x" + cv.clientHeight;
  if (lk !== layoutKey) { layoutKey = lk; resize(); }
  draw(c);
  if (now - uiAt > 250) { uiAt = now; renderUI(c); }
  requestAnimationFrame(frame);
}
window.addEventListener("resize", resize);
resize(); fit();
requestAnimationFrame(frame);
window.__game = { sim, cam, focusNation, setSpeed: v => { speed = v; syncSpeed(); }, command: c => command(sim, c) };
