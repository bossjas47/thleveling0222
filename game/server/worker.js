// เซิร์ฟเวอร์ของเจ็ดอาณาจักร: Cloudflare Worker + Durable Object หนึ่งตัวต่อหนึ่งรหัสห้อง
// เซิร์ฟเวอร์เป็นเจ้าของโลกตัวจริง เดินเวลา 1 นาทีเกมต่อวินาที แล้วบอกทุกเครื่องให้เดินตามพร้อมคำสั่งชุดเดียวกัน
// ตัวจำลองให้ผลซ้ำเดิมได้ทุกครั้ง เครื่องผู้เล่นจึงได้โลกเดียวกันโดยไม่ต้องส่งสถานะทั้งโลกทุกวินาที
import { DurableObject } from "cloudflare:workers";
import STATIC from "./static.gen.js";
import { CFG, NATIONS, CLASSES, ANT_AT } from "../src/config.js";
import { generateWorld } from "../src/world.js";
import { wsNear, wsById, WS_USE, WS_CD } from "../src/waystone.js";
import { meteors, MET } from "../src/meteor.js";
import { RANKS, RANK_MAX, gearUp, cleanFx, offOK } from "../src/gear.js";
import { legOf } from "../src/legend.js";
import { MAT_DAY, LOOT_IRON, LOOT_ESS, salvageAll } from "../src/blade.js";
import { allied } from "../src/society.js";
import { weekNow } from "../src/weekly.js";
import { emDue } from "../src/peril.js";
import { seasonNow } from "../src/season.js";
import { CW_R, cwTowers } from "../src/cwar.js";
import { createSim, step, command, serializeSim, restoreSim, simHash, applyHero, hashTiles } from "../src/sim.js";
import { news } from "../src/events.js";
import { PRICE_K, lvRank } from "../src/price.js";
import { stonePrice } from "../src/peril.js";
import { BANK_K } from "../src/economy.js";
import { recountCap } from "../src/realm.js";

const TICK_MS = 1000;            // 1 วินาทีจริง = 1 นาทีเกม
const OFFLINE_SPEED = 2;         // ไม่มีใครออนไลน์ โลกเดินเร็ว 2 เท่า
const CATCH_CHUNK = CFG.DAY * 2;   // เดินย้อนหลังได้ครั้งละไม่เกิน 2 วันเกม (ที่เหลือ alarm ทำต่อทันที)
const MAX_CATCHUP = CFG.DAY * 60;   // ตามเวลาย้อนหลังได้มากสุด 60 วันเกมต่อครั้ง
const ALARM_MS = 5 * 60 * 1000;  // ตอนไม่มีใครอยู่ ตื่นมาเดินโลกทุก 5 นาที
const IDLE_STOP_MS = 14 * 86400 * 1000;   // ไม่มีใครเข้าเกิน 14 วัน หยุดตื่นเอง (เข้ามาใหม่ก็เดินตามให้)
const CHUNK = 900000;
const ALLOWED = new Set(["draft", "raze", "metClaim", "discharge", "volunteer", "shipBuild", "shipAuto", "shipSend", "shipRecall", "shipLand", "shipBombard", "shipGuard", "wkAdd", "wkGive", "wkClaim", "ssClaim", "mkSell", "mkBuy", "mkCancel", "mkTake", "cwDeclare", "cwPush", "cwHit", "runTaunt", "runHeal", "build", "demolish", "repair", "policy", "job", "move", "possess", "newHero", "comeback", "relicSell", "relicBid", "wonder", "mercHire", "release", "curse", "attack", "slay", "beast", "pylon", "burn", "crush", "heroRally", "heroLoss", "gateMine", "gateKill", "minerLoss", "hunterXp", "expedition", "huntAuto", "stoneTake", "runeGift", "runeTake",
  "tax", "smith", "trade", "auto", "feast", "deposit", "loot", "salvage", "make", "zone", "shop", "offer", "accept", "cancel", "gift", "raise", "train", "pact", "pactBreak", "ally", "withdraw", "upgrade", "study", "appoint", "rebel", "bossAid", "wbParty", "pathUp", "craft", "cityUp", "reqGive", "assault", "townSpec", "champion", "muster", "arm", "stance", "patrol", "unpatrol", "rally", "post", "mount", "rename", "shadeUp", "shadeCall", "auction", "bid", "buyout", "heroRaze", "runOpen", "runJoin", "runHit", "runClear", "runLeave", "claim", "hire", "survey", "sellGems", "gemOut", "hunter", "gateClear", "towerTop", "quarantine", "engine", "ransom", "prisoner", "road", "route", "routeEnd", "sellLux", "law", "expedition", "ruinLoot", "guardSlay", "runMob", "vGift", "vTribute", "vGarrison", "tradePact", "tradeEnd", "demand", "dipAnswer", "denounce"]);
const num = v => typeof v === "number" && Number.isFinite(v), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
async function pinHash(name, pin) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`seven-realms\n${name}\n${pin}`));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, "0")).join("");
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === "/api/ver") return new Response(STATIC["/ver"] || "", { headers: { "cache-control": "no-store" } });
    if (url.pathname === "/api/ping") return new Response("ok", { headers: { "cache-control": "no-store" } });
    if (url.pathname === "/api/rs") {             // สถานะห้องแบบย่อ (ฤดูกาล จำนวนผู้เล่น) ระบุด้วยรหัสภายในของห้อง ไม่มีชื่อผู้เล่น
      let id; try { id = env.WORLD.idFromString(String(url.searchParams.get("id") || "")); } catch { return new Response("bad id", { status: 400 }); }
      try { return await env.WORLD.get(id).fetch("https://room/__status"); }
      catch (e) { return Response.json({ stubError: String(e && e.message || e).slice(0, 600), remote: !!(e && e.remote), retryable: !!(e && e.retryable), overloaded: !!(e && e.overloaded) }); }
    }
    if (url.pathname === "/api/errs") { const room = (url.searchParams.get("room") || "").trim().toLowerCase(); if (!/^[a-z0-9ก-๙_-]{1,24}$/.test(room)) return new Response("bad room", { status: 400 });
      return env.WORLD.get(env.WORLD.idFromName(room)).fetch("https://room/__errs"); }
    if (url.pathname === "/ws") {
      const room = (url.searchParams.get("room") || "").trim().toLowerCase();
      if (!/^[a-z0-9ก-๙_-]{1,24}$/.test(room)) return new Response("รหัสห้องไม่ถูกต้อง", { status: 400 });
      if (req.headers.get("Upgrade") !== "websocket") return new Response("ต้องเชื่อมต่อแบบ WebSocket", { status: 426 });
      return env.WORLD.get(env.WORLD.idFromName(room)).fetch(req);
    }
    const path = url.pathname === "/" ? "/index.html" : url.pathname, body = STATIC[path];
    if (body === undefined) return new Response("ไม่พบหน้านี้", { status: 404 });
    const type = path.endsWith(".html") ? "text/html" : path.endsWith(".js") ? "text/javascript" : path.endsWith(".svg") ? "image/svg+xml" : path.endsWith(".css") ? "text/css" : "application/json";
    return new Response(body, { headers: { "content-type": type + "; charset=utf-8", "cache-control": "no-cache" } });
  },
};

export class World extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sim = null; this.orig = null; this.players = {}; this.lastReal = 0; this.lastSeen = 0;
    this.conns = new Map(); this.chat = [];      // ws → { name, nation }
    this.timer = null; this.ready = null;
  }

  load() {
    return this.ready ||= (async () => {
      const world = generateWorld(); this.orig = world.tile.slice();
      const meta = await this.ctx.storage.get("meta");
      if (meta && meta.n !== world.n) {                // แผนที่เปลี่ยนขนาด: เริ่มโลกใหม่ เก็บบัญชีและของติดตัวผู้เล่นไว้ ทุกคนเลือกสายใหม่
        this.sim = createSim(world, { fresh: true }); this.players = meta.players || {}; this.mig = meta.mig || {};      // จดการแก้ครั้งเดียวไว้ต่อ ไม่อย่างนั้นการชดเชยเก่าจะทำซ้ำ
        for (const k in this.players) { this.players[k].nation = -1; if (this.players[k].save) this.players[k].save.army = []; }
        this.lastReal = this.lastSeen = Date.now();
        await this.save();
      } else if (meta) {
        const parts = await this.ctx.storage.get(Array.from({ length: meta.chunks }, (_, i) => "snap" + i));
        let json = ""; for (let i = 0; i < meta.chunks; i++) json += parts.get("snap" + i);
        const d = JSON.parse(json); this.hadWin = !!(d.realm && d.realm.winner);
        this.sim = restoreSim(world, d);
        this.players = meta.players; this.lastReal = meta.lastReal; this.lastSeen = meta.lastSeen || meta.lastReal;
        this.mig = meta.mig || {}; this.migrate();
        try { await this.unseason(); } catch (e) { console.log(`unseason error: ${e && e.message}`); }
      } else {
        this.sim = createSim(world, { fresh: true });   // โลกใหม่ว่างเปล่า ประเทศเกิดเมื่อมีผู้เล่นเลือกสาย
        this.mig = { unburn: 1, lv40s: 1, lv40x: 1, lvDick: 1, stone80: 1 };   // ห้องใหม่ไม่ต้องรับการชดเชยของห้องเก่า
        this.lastReal = this.lastSeen = Date.now();
        await this.save();
      }
      world.elev = world.temp = world.moist = null;   // เซิร์ฟเวอร์ไม่ได้วาดพื้น ใช้แค่ world.land (สร้างใน createSim แล้ว) · คืนหน่วยความจำ ~30 MB
    })();
  }
  // แก้ข้อมูลผู้เล่นครั้งเดียวหลังอัปเดต (จดไว้ใน meta.mig ไม่ทำซ้ำ)
  migrate() {
    const M = this.mig || (this.mig = {});
    if (!M.unburn) { M.unburn = 1; M.unburnN = this.unburn(); }   // บ้านที่ไฟไหม้หายไปก่อนแก้บัค: คืนกลับมาเป็นสภาพพัง
    if (M.lv40s && !M.lv40x) for (const k in this.players) { const pl = this.players[k]; if (pl) delete pl.grant; }   // การชดเชยเลเวล 40 ทำซ้ำหลังเริ่มโลกใหม่ (บัค): ยกเลิกที่ยังไม่ได้รับ
    M.lv40x = 1;
    if (!M.lv40s) { M.lv40s = 1; for (const k in this.players) { const pl = this.players[k]; if (pl && pl.nation === 1) pl.grant = Math.max(pl.grant || 0, 40); } }   // ชดเชยบัคเลเวลหลังตาย: สายเงาได้ร่างเลเวล 40
    if (!M.lvBoss) { M.lvBoss = 1; for (const k in this.players) if (k.trim().toLowerCase() === "boss") { const pl = this.players[k]; pl.lvSet = 1; delete pl.grant; delete pl.lvOk; } }   // เจ้าของขอรีเซ็ตเลเวลบัญชี Boss ที่เด้งเป็น 40 จากบัคชดเชยซ้ำ กลับเป็นเลเวล 1
    if (M.lvPiran && !M.lvPiranX) for (const k in this.players) { const pl = this.players[k]; if (pl) delete pl.lvSet; }   // การหาเจ้าของจากชื่อตัวละครจับผิดคนได้ (ชื่อซ้ำกันข้ามประเทศ): ยกเลิกคำสั่งรีเซ็ตที่ยังค้าง
    M.lvPiran = 1; M.lvPiranX = 1;
    if (!M.lvNec170) { M.lvNec170 = 1; for (const k in this.players) { const pl = this.players[k]; if (pl && pl.nation === 0) { pl.grant = Math.max(pl.grant || 0, 170); delete pl.lvSet; } } }   // เจ้าของแจ้ง: ผู้เล่นเนโครเลเวลตกจาก 170 เหลือ 107 · คืนเป็น 170
    if (!M.lvDrag200) { M.lvDrag200 = 1; for (const k in this.players) { const pl = this.players[k]; if (pl && pl.nation === 6) { pl.grant = Math.max(pl.grant || 0, 200); delete pl.lvSet; } } }   // เจ้าของสั่งคืนเลเวลผู้เล่นสายมังกรเป็น 200 (เลเวลตกหลังตีบอสมด) · รับตอนสิงร่าง
    if (!M.stone80) { M.stone80 = 1; for (const o of this.sim.nations) if (o.player && !o.dormant) o.stone = (o.stone || 0) + 80; }   // หินหายากเกินไป: แจกหิน 80 ให้ประเทศผู้เล่นครั้งเดียว พร้อมเร่งเหมืองหิน
    if (!M.lvDick) { M.lvDick = 1; for (const k in this.players) { const pl = this.players[k], nm = pl && pl.save && pl.save.bag && pl.save.bag.h && pl.save.bag.h.nm; if (pl && (k.trim().toLowerCase() === "dick" || (typeof nm === "string" && nm.trim().toLowerCase() === "dick"))) pl.grant = Math.max(pl.grant || 0, 15); } }   // คืนเลเวล 15 ให้ผู้เล่น Dick ที่เลเวลเด้งกลับเป็น 4 หลังตาย (บัคร่างใหม่รับเลเวลต่อ)
  }
  // ก่อนแก้บัค ไฟไหม้ (เหตุสุ่มและคำสาปสายไฟ) ลบอาคารทิ้งถาวร · หาจากบันทึกข่าวที่ยังเหลือ แล้วคืนอาคารนั้นในสภาพพังให้เจ้าของกดซ่อมฟรี
  unburn() {
    const s = this.sim, n = s.world.n, TYPE = { house: "house", farm: "farm", store: "store", town: "store" }; let k = 0;
    for (const it of s.news || []) {
      const txt = String(it.text || ""); if (!((it.key === "fire" && txt.includes("ไฟไหม้วอด")) || (it.key === "curse" && txt.includes("ไฟลุกไหม้สิ่งก่อสร้างวอด"))) || !num(it.x) || !num(it.y)) continue;
      const b = s.buildings.find(q => q.type === "gone" && q.nation === it.nation && q.x === it.x && q.y === it.y && TYPE[q.kind]);
      if (!b || s.bgrid[b.y * n + b.x] >= 0) continue;
      b.type = TYPE[b.kind]; b.gone = false; b.broken = 1; b.hp = 0; b.worker = 0; s.bgrid[b.y * n + b.x] = b.id; k++;
    }
    if (k) for (const nat of s.nations) recountCap(s, nat);
    return k;
  }
  // ผู้เล่นไม่เอาฤดูกาลที่ 2 ที่รีเซ็ตทุกเมือง: เกมปิดการจบฤดูกาลแล้ว และห้องที่เพิ่งถูกรีเซ็ตถูกย้อนกลับไปก่อนรีเซ็ตด้วย PITR ของ Durable Object
  // ก่อนย้อน ฝากข้อมูลผู้เล่นล่าสุด (ร่าง เลเวล ของ กองทัพ) ไว้อีกห้องหนึ่งที่ไม่ถูกย้อน แล้วใส่คืนหลังย้อน ทำครั้งเดียวต่อห้อง
  async unseason() {
    const M = this.mig; if (M.unseason) return;
    const R = this.sim.realm, id = this.ctx.id.toString(), tag = id.slice(0, 8), box = this.env.WORLD.get(this.env.WORLD.idFromName("keep:" + id));
    const call = (method, body) => box.fetch("https://keep/__keep", { method, body: body === undefined ? undefined : JSON.stringify(body) }).then(r => r.json()).catch(() => ({}));
    if (R && R.season >= 2) {
      const at = this.lastReal - Math.max(0, this.sim.t - (R.t0 || 0)) * TICK_MS - 10 * 60e3;   // โลกเดินอย่างน้อย 1 นาทีเกมต่อวินาทีจริง ย้อนเท่านี้จึงถึงก่อนรีเซ็ตเสมอ
      let restoring = false;
      if (Date.now() - at < 5 * 86400e3) {
        try {
          const r = await call("PUT", { kept: JSON.stringify(this.players) });
          if (!(r.tries >= 1)) { console.log(`unseason ${tag}: keep box unavailable, retry next load`); return; }
          if (r.tries <= 4) {
            const bm = await this.ctx.storage.getBookmarkForTime(at), undo = await this.ctx.storage.onNextSessionRestoreBookmark(bm);
            await call("PUT", { undo });
            console.log(`unseason ${tag}: season ${R.season}, restore to ${new Date(at).toISOString()} try ${r.tries} undo ${undo}`);
            restoring = true;
          } else console.log(`unseason ${tag}: season ${R.season}, gave up after ${r.tries} tries`);
        } catch (e) { console.log(`unseason ${tag}: restore failed: ${e && e.message}`); }
      } else console.log(`unseason ${tag}: season ${R.season} started long ago, no restore`);
      if (restoring) { this.ctx.abort("ย้อนโลกกลับไปก่อนฤดูกาลที่ 2"); return; }   // เริ่มห้องใหม่ทันที ระบบจะคืนข้อมูลตาม bookmark ก่อนโหลด
    }
    let back = 0;                                     // ย้อนเสร็จแล้ว (หรือไม่ต้องย้อน): ใส่ข้อมูลผู้เล่นล่าสุดคืน
    const k = await call("GET"), still = !!(R && R.season >= 2);
    if (k && k.kept) { if (!still) try { const P = JSON.parse(k.kept); for (const name in P) { this.players[name] = P[name]; back++; } } catch { back = 0; } await call("DELETE"); }
    if (still) console.log(`unseason ${tag}: still season ${R.season}, world not restored`);
    const had = this.hadWin || !!(R && R.winner); if (R) R.winner = null;
    if (back || had) for (const q of this.sim.nations) if (q.player) news(this.sim, q, "quest", back ? "ย้อนโลกกลับไปก่อนเริ่มฤดูกาลที่ 2 แล้ว เมืองทุกเมืองกลับมาเหมือนเดิม ข้อมูลร่างและของล่าสุดอยู่ครบ และโลกจะไม่รีเซ็ตอีก" : "ยกเลิกการเริ่มโลกใหม่แล้ว โลกนี้จะไม่รีเซ็ต เล่นต่อได้เลย", q.cx, q.cy, "โลกเดิมกลับมาแล้ว", "good");
    if (back || had) console.log(`unseason ${tag}: season ${R ? R.season : "-"}, players restored ${back}, winner cleared ${had}`);
    M.unseason = 1; M.unseasonInfo = { season: R ? R.season : 0, back, had, still, at: Date.now() }; await this.save();
  }
  // ที่ฝากข้อมูลผู้เล่นตอนย้อนโลก: เป็น Durable Object คนละตัว จึงไม่ถูกย้อนไปด้วย · เรียกได้จากในเซิร์ฟเวอร์เท่านั้น
  async keepBox(req) {
    const S = this.ctx.storage;
    if (req.method === "PUT") {
      const b = await req.json();
      if (b.kept && !(await S.get("kept"))) await S.put("kept", b.kept);
      if (b.undo) { await S.put("undo", b.undo); return Response.json({ ok: 1 }); }
      const tries = ((await S.get("tries")) || 0) + 1; await S.put("tries", tries); return Response.json({ tries });
    }
    if (req.method === "DELETE") { await S.deleteAll(); return Response.json({ ok: 1 }); }
    return Response.json({ kept: (await S.get("kept")) || null, tries: (await S.get("tries")) || 0 });
  }
  step1() { const s = this.sim; step(s); s.events.length = 0; s.dirty.length = 0; if (s.news.length > 150) s.news.splice(0, s.news.length - 100); }
  async save() {
    const json = JSON.stringify(serializeSim(this.sim, this.orig)), put = {}, chunks = Math.ceil(json.length / CHUNK);
    for (let i = 0; i < chunks; i++) put["snap" + i] = json.slice(i * CHUNK, (i + 1) * CHUNK);
    put.meta = { n: this.sim.world.n, chunks, players: this.players, lastReal: this.lastReal, lastSeen: this.lastSeen, mig: this.mig || {} };
    await this.ctx.storage.put(put);
  }
  // เดินโลกตามเวลาจริงที่ผ่านไปตอนไม่มีใครออนไลน์
  catchUp() {
    // ทำทีละก้อนไม่เกิน CATCH_CHUNK: โลกใหญ่แล้ว (คนหลายพัน) การเดินย้อนหลังหลายสิบวันในครั้งเดียวกิน CPU เกินเพดานของ Durable Object
    // ส่วนที่เหลือเก็บไว้ (lastReal ขยับเท่าที่เดินไปจริง) ให้ alarm รอบถัดไปทำต่อ · ค้างเกิน MAX_CATCHUP ทิ้งส่วนเกินเหมือนเดิม
    // เกตฉุกเฉินเปิดอยู่: เดินความเร็วจริง 1 เท่า (เกตอยู่ 30 นาทีจริง ไม่ใช่ 15 นาทีตอนทุกคนออกจากเกม)
    const R = this.sim.realm, sp = R && R.peril && R.peril.gates.some(g => g.em) ? 1 : OFFLINE_SPEED;
    const now = Date.now(), want = Math.min(MAX_CATCHUP, Math.floor((now - this.lastReal) / TICK_MS * sp)), ticks = Math.min(CATCH_CHUNK, want);
    for (let i = 0; i < ticks; i++) this.step1();
    this.lastReal = want > ticks ? now - (want - ticks) * TICK_MS / sp : now;
    return want - ticks;
  }

  async fetch(req) {
    const U = new URL(req.url), path = U.pathname;
    if (path === "/ws") this.room = (U.searchParams.get("room") || "").trim().toLowerCase();
    if (path === "/__keep") return this.keepBox(req);
    if (path === "/__errs") return Response.json(this.errs || []);
    if (path === "/__status") {
      const meta = await this.ctx.storage.get("meta"); if (!meta) return Response.json({ empty: true });
      try { await this.load(); } catch (e) { this.ready = null; return Response.json({ error: String(e && (e.stack || e.message) || e).slice(0, 900), chunks: meta.chunks, n: meta.n, mig: meta.mig || null, lastReal: meta.lastReal }); }
      const R = this.sim.realm, M = this.mig || {}, BZ = {};       // สรุปฝูงที่บุกเมือง (นับตามชนิด/เป้า/ต้นทาง) ไว้ตรวจบัค ไม่มีชื่อผู้เล่น
      for (const b of this.sim.beasts) { const k = `${b.kind}|to${b.target}|from${b.from ?? "-"}|lv${b.lvl}${b.gone ? "|gone" : ""}${b.hp > 0 ? "" : "|dead"}${b.leave !== undefined ? "|left" + Math.round(b.leave - this.sim.t) : ""}`; BZ[k] = (BZ[k] || 0) + 1; }
      return Response.json({ beasts: this.sim.beasts.length, bz: BZ, season: R ? R.season : 0, winner: !!(R && R.winner), hall: R ? R.hall.length : 0, t: this.sim.t, t0: R ? R.t0 : 0, players: Object.keys(this.players).length, online: this.conns.size, unburn: M.unburnN ?? null, unseason: !!M.unseason, info: M.unseasonInfo || null, lastReal: this.lastReal });
    }
    await this.load();
    const pair = new WebSocketPair(), ws = pair[1];
    ws.accept();
    if (this.conns.size === 0 && !this.timer) { this.catchUp(); this.timer = setInterval(() => this.tick(), TICK_MS); }
    this.conns.set(ws, { name: null, nation: -1 });
    ws.addEventListener("message", e => { try { this.onMessage(ws, JSON.parse(e.data)); } catch (err) { this.send(ws, { type: "error", text: String(err && err.message || err) }); } });
    const bye = () => this.onClose(ws);
    ws.addEventListener("close", bye); ws.addEventListener("error", bye);
    return new Response(null, { status: 101, webSocket: pair[0] });
  }

  send(ws, m) { try { ws.send(JSON.stringify(m)); } catch { /* หลุดไปแล้ว */ } }
  cast(m, except) { const j = JSON.stringify(m); for (const ws of this.conns.keys()) if (ws !== except) { try { ws.send(j); } catch { /* หลุดไปแล้ว */ } } }
  taken() { return Object.entries(this.players).map(([name, p]) => ({ name, nation: p.nation })); }
  // ใช้คำสั่งกับโลกตัวจริง แล้วให้ทุกเครื่องใช้คำสั่งเดียวกันในลำดับเดียวกัน
  apply(cmd, by, seq) {
    const r = command(this.sim, cmd); this.cast({ type: "cmd", cmd, by, seq });
    if (r && r.ok && (cmd.type === "mkBuy" || cmd.type === "mkTake")) for (const p of Object.values(this.players)) if (p.nation === by) { if (cmd.type === "mkBuy") p.debit = (p.debit || 0) + r.price; else p.credit = (p.credit || 0) + r.gold; }   // ตลาด: หักทองผู้ซื้อ เติมทองผู้ขาย
    if (cmd.type === "stoneTake" && r && r.ok) { const v = r.ms.reduce((x, n, k) => x + n * stonePrice(k), 0); for (const p of Object.values(this.players)) if (p.nation === by) p.credit = (p.credit || 0) + v; }   // หินจากทีมสำรวจ
    if (cmd.type === "gateMine" && r && r.ok && r.n > 0) for (const p of Object.values(this.players)) if (p.nation === by) p.credit = (p.credit || 0) + r.n * stonePrice(r.rank);   // หินมานาที่ขุดได้ ขายเป็นทองได้
    if ((cmd.type === "wkClaim" || cmd.type === "ssClaim") && r && r.ok && r.gold) for (const p of Object.values(this.players)) if (p.nation === by) p.credit = (p.credit || 0) + r.gold;   // ทองรางวัลกิจกรรมเข้ากระเป๋าได้
  }
  // กิจกรรมโลกรายสัปดาห์: เวลาจริงขึ้นสัปดาห์ใหม่ (จันทร์ 00:00 เวลาไทย) สั่งทุกเครื่องเริ่มธีมใหม่พร้อมกัน
  weekCheck() { const R = this.sim.realm, n = weekNow(Date.now()); if (R && (!R.wk || R.wk.n < n)) this.apply({ type: "wkStart", n, nation: 0 }, -1); const sn = seasonNow(Date.now()); if (R && (!R.ss || R.ss.n < sn)) this.apply({ type: "ssStart", n: sn, nation: 0 }, -1);
    { const ek = emDue(Date.now()); if (R && ek > 0 && ek > ((R.peril && R.peril.emK) || 0)) this.apply({ type: "emGate", k: ek, nation: 0 }, -1); }   // เกตฉุกเฉินวันละ 2 รอบ
    if (R && !R.ant && Date.now() >= ANT_AT) this.apply({ type: "antStart", nation: 0 }, -1); }      // เกตจักรพรรดิมด: เปิดตามนาฬิกาเซิร์ฟเวอร์เท่านั้น (antStart ไม่อยู่ในรายการคำสั่งที่ผู้เล่นส่งได้)
  sendInit(ws, c) {
    this.send(ws, { type: "init", snap: serializeSim(this.sim, this.orig), nation: c.nation, players: this.taken(), chat: this.chat, save: c.name && this.players[c.name] ? this.players[c.name].save || null : null, grant: c.name && this.players[c.name] && this.players[c.name].grant || 0, lvSet: c.name && this.players[c.name] && this.players[c.name].lvSet || 0, top: c.name && this.players[c.name] && this.players[c.name].top || 0 });
  }

  // ค่าที่เครื่องผู้เล่นรายงานเกี่ยวกับร่างที่สิง: รับเฉพาะตัวเลข อยู่ในช่วงที่เป็นไปได้ เลเวลขึ้นได้ทีละขั้น ตำแหน่งกระโดดไกลไม่ได้
  // วาร์ปศิลาเดินทาง: ยอมให้ร่างย้ายไกลทันทีเมื่อเดิมยืนที่ศิลา และปลายทางคือศิลาที่บอก (wp) หรือเมืองหลวงตัวเอง (wp 0) · พักตามศิลา
  wsJump(h, p, c, now) {
    if (!Number.isInteger(h.wp) || now - (c.wsAt || 0) < (WS_CD - 3) * 1000 || !wsNear(this.sim.world, p.x, p.y, WS_USE + 2)) return false;
    const N = this.sim.nations[p.nation], st = h.wp ? wsById(this.sim.world, h.wp) : N && { x: N.cx, y: N.cy + 2 };
    if (!st || Math.hypot(h.x - st.x - 0.5, h.y - st.y - 0.5) > 4) return false;
    c.wsAt = now; return true;
  }
  cleanHero(h, p, c) {
    const o = {}, now = Date.now();
    if (num(h.x) && num(h.y)) {                      // กระโดดไกลเกินจริงถูกทิ้ง (ยอมตามเมื่อค้างเกิน 2 วินาที กันร่างค้างหลังเน็ตสะดุด)
      if (Math.abs(h.x - p.x) + Math.abs(h.y - p.y) < 14 || this.wsJump(h, p, c, now) || (c.miss = (c.miss || 0) + 1) > 20) { o.x = h.x; o.y = h.y; c.miss = 0; }
    }
    if (num(h.max)) o.max = clamp(Math.round(h.max), 1, 200000);
    if (num(h.hp)) o.hp = clamp(Math.round(h.hp), 0, o.max || 200000);
    if (num(h.lvl) && h.lvl > (p.lvl || 1) && now - (c.lvlAt || 0) > 1500) {
      const pl = this.players[c.name], had = Math.max(pl && pl.save && pl.save.bag && pl.save.bag.h ? Math.min(300, (pl.save.bag.h.lvls || 0) + 1) : 1, (pl && (pl.grant || pl.lvOk)) || 0, (pl && pl.top) || 0);   // เลเวลที่เคยไปถึงแล้วกู้คืนได้ทันที
      o.lvl = h.lvl <= had ? Math.floor(h.lvl) : (p.lvl || 1) + 1; c.lvlAt = now;
    }
    { const pl = this.players[c.name], L = o.lvl || p.lvl || 1; if (pl && !pl.lvSet && L > (pl.top || 0)) pl.top = L; }   // เลเวลสูงสุดที่เซิร์ฟเวอร์เคยรับ: ร่างใหม่หลังตายรับต่อได้ทันที (เดิมไต่ทีละ 1 แล้วเด้งกลับ)
    if (num(h.xp)) o.xp = clamp(h.xp, 0, 1e8);
    for (const k of ["fx", "fy"]) if (num(h[k])) o[k] = clamp(h[k], -1, 1);
    o.mv = h.mv ? 1 : 0; o.sw = h.sw ? 1 : 0; if (num(h.sc)) o.sc = clamp(Math.floor(h.sc), 0, 999); if (h.fm === 1 || h.fm === 2) o.fm = h.fm;   // ร่างแปลง: 1 อสูร 2 มังกร
    if (typeof h.wc === "string" && Object.hasOwn(CLASSES, h.wc)) o.wc = h.wc;      // อาวุธรองที่สลับถืออยู่ (ให้เพื่อนเห็น ไม่เปลี่ยนอาชีพของร่าง)
    if (Array.isArray(h.al)) o.al = h.al.slice(0, 24).filter(e => Array.isArray(e) && num(e[0]) && num(e[1]) && typeof e[2] === "string").map(e => [clamp(e[0], 0, 4096), clamp(e[1], 0, 4096), e[2].slice(0, 16), clamp(Math.round(Number(e[3]) || 0), 0, 100), e[4] ? 1 : 0, clamp(Math.floor(Number(e[5]) || 0), 0, 1e9)]);   // กองทัพติดตามตัว ให้คนอื่นเห็น
    if (Array.isArray(h.au) && h.au.length === 2) o.au = [clamp(Math.floor(Number(h.au[0]) || 0), 0, 2), clamp(Math.floor(Number(h.au[1]) || 0), 0, 2)];   // ออร่าปาร์ตี้จากแผนภูมิวิญญาณ
    if (Array.isArray(h.cv) && (h.cv.length === 3 || h.cv.length === 5) && h.cv.every(num)) o.cv = [Math.floor(h.cv[0]), ...h.cv.slice(1).map(v => clamp(v, 0, 84))];      // ตำแหน่งในถ้ำของปาร์ตี้ ให้เพื่อนเห็นกัน (+ ตำแหน่งบอสจากคนคุมบอส)
    if (o.cv && Array.isArray(h.mp) && h.mp.length <= 90 && h.mp.length % 3 === 0 && h.mp.every(num)) o.mp = h.mp.map((v, i) => (i % 3 ? clamp(v, 0, 84) : clamp(Math.floor(v), 0, 400)));      // ตำแหน่งมอนในโซนที่เครื่องนี้คุม [ck, x, y, ...]      // ตำแหน่งในถ้ำของปาร์ตี้ ให้เพื่อนเห็นกัน
    if (Array.isArray(h.ev)) o.ev = h.ev.slice(0, 12).filter(e => Array.isArray(e) && typeof e[0] === "string" && num(e[1]) && num(e[2])).map(e => {   // เอฟเฟกต์สกิลให้คนอื่นเห็น (ภาพอย่างเดียว)
      let x; if (e[5] && typeof e[5] === "object" && !Array.isArray(e[5])) { x = {}; let n = 0; for (const k of Object.keys(e[5]).slice(0, 8)) { const v = e[5][k]; if (k.length <= 8 && (num(v) || typeof v === "boolean")) { x[k] = num(v) ? clamp(v, -1e4, 1e4) : v; n++; } } if (!n) x = undefined; }
      return [e[0].slice(0, 12), clamp(e[1], 0, 4096), clamp(e[2], 0, 4096), clamp(Number(e[3]) || 1, 0, 40), clamp(Number(e[4]) || 0, -20, 20), x]; });
    o.ic = h.ic ? 1 : 0; c.cave = !!h.ic;           // อยู่ในถ้ำ/ดันเจี้ยน: ตีกับคนบนโลกไม่ได้ทั้งสองทาง (เครื่องรุ่นเก่าไม่ส่งมา = ถือว่าอยู่บนโลก)
    return o;
  }
  cleanItem(it, MAXL) {                           // ตรวจอุปกรณ์หนึ่งชิ้น (ใช้ทั้งตอนเก็บกระเป๋าและตอนวางขายในตลาด)
    const K = RANKS.map(r => r.k), int = (v, lo, hi) => clamp(Math.floor(Number(v) || 0), lo, hi);
    if (!it || typeof it !== "object" || !["weapon", "helm", "armor", "gloves", "boots", "charm"].includes(it.slot)) return null;
    gearUp(it);                                   // ของรุ่นเก่า (ความหายาก 5 ขั้น) แปลงเป็นแรงค์ก่อนตรวจ
    const q = int(it.q, 0, RANK_MAX), lvl = int(it.lvl, 1, MAXL), k = K[q] * (1 + lvl * 0.25), o = { id: int(it.id, 0, 1e9), slot: it.slot, q, lvl, name: String(it.name || "").slice(0, 40) };
    if (it.slot === "weapon") { o.atk = int(it.atk, 0, Math.round(2.65 * k)); const df = int(it.def, 0, Math.round(0.5 * k)), hp = int(it.hp, 0, Math.round(5 * k)); if (df) o.def = df; if (hp) o.hp = hp; } else if (it.slot === "armor") { o.def = int(it.def, 0, Math.round(k)); o.hp = int(it.hp, 0, Math.round(6 * k)); } else if (it.slot !== "charm") { const at = int(it.atk, 0, Math.round(k)), df = int(it.def, 0, Math.round(0.6 * k)), hp = int(it.hp, 0, Math.round(5 * k)); if (at) o.atk = at; if (df) o.def = df; if (hp) o.hp = hp; } else { o.hp = int(it.hp, 0, Math.round(10 * k)); o.atk = int(it.atk, 0, Math.round(0.8 * k)); }
    if (Number.isInteger(it.craft)) o.craft = int(it.craft, 0, 89);
    if (it.up) o.up = int(it.up, 0, 10); if (["atk", "hp", "def"].includes(it.gem)) o.gem = it.gem; if (Number.isInteger(it.set)) o.set = int(it.set, 0, 9);   // ตีบวก อัญมณี ชุดเซ็ต ต้องอยู่ครบ
    cleanFx(it, o);                               // ประเภท ค่าเสริมตามแรงค์ (ไม่เกินเพดาน)
    const L = legOf(it); if (L && o.ty === L.ty && o.q >= L.q) { o.lg = it.lg; o.name = L.name; }   // อาวุธตำนาน: ประเภทและแรงค์ต้องตรงตาราง ชื่อตามตาราง
    return o;
  }
  // กระเป๋าที่เครื่องผู้เล่นส่งมาเก็บ: ทองเพิ่มได้ไม่เกินที่หาได้จริงตามเวลา ของแต่ละชิ้นต้องอยู่ในช่วงที่เกมสุ่มให้ได้
  cleanSave(d, c, pl) {
    if (!d || typeof d !== "object") return null;
    const top = this.sim.people.reduce((a, q) => (q.nation === c.nation && q.alive && q.lvl > a ? q.lvl : a), 1), now = Date.now();
    const b = d.bag && typeof d.bag === "object" ? d.bag : {}, old = pl.save && pl.save.bag ? pl.save.bag : null, int = (v, lo, hi) => clamp(Math.floor(Number(v) || 0), lo, hi);
    const mins = clamp((now - (pl.saveAt || now)) / 60000, 2, 30), room = (old ? old.gold || 0 : 200) + (pl.credit || 0) - (pl.debit || 0) + Math.round(mins * (80 + 50 * top) * PRICE_K[lvRank(top)]);      // เผื่อทองจากการขายของ (ราคาคูณตามแรงค์แล้ว)
    const K = RANKS.map(r => r.k), MAXL = Math.max(top + 12, 20, ((old && old.h && old.h.lvls) || 0) + 13);   // นับเลเวลสะสมของผู้เล่นด้วย: หลังโลกรีเซ็ตร่างใหม่เลเวล 1 ของเดิมต้องไม่ถูกบีบ
    const item = it => this.cleanItem(it, MAXL);
    const bag = { gold: int(b.gold, 0, room), potions: int(b.potions, 0, 99), mpots: int(b.mpots, 0, 99), weapon: int(b.weapon, 0, 9), armor: int(b.armor, 0, 9), items: (Array.isArray(b.items) ? b.items : []).slice(0, 40).map(item).filter(Boolean), eq: {} };
    // ความก้าวหน้าสมาคมนักล่าและสัตว์เลี้ยง: เก็บตามที่ส่งมา (จำกัดขนาด) ถ้าไม่ส่งมาให้คงของเดิม
    const keep = (v, max) => { try { const j = JSON.stringify(v); return j && j.length < max ? JSON.parse(j) : null; } catch { return null; } };
    const h = b.h && typeof b.h === "object" ? keep(b.h, 200000) : null; if (h) bag.h = h; else if (old && old.h) { bag.h = old.h; if (b.h && Number(b.h.lvls) > (old.h.lvls || 0)) old.h.lvls = Math.min(299, Math.floor(Number(b.h.lvls)), Math.max(old.h.lvls || 0, (pl.top || 1) - 1)); }   // ข้อมูลความก้าวหน้าใหญ่เกินจะคงของเดิม แต่เลเวลสะสมต้องไม่ค้าง (เดิมเพดาน 60000 ตัวอักษร ผู้เล่นเลเวลสูงเซฟไม่ติดแล้วเลเวลย้อน)
    if (b.pet && typeof b.pet === "object" && typeof b.pet.kind === "string") bag.pet = { kind: b.pet.kind.slice(0, 16), lvl: int(b.pet.lvl, 1, MAXL + 20), max: int(b.pet.max, 1, 1e6), dmg: clamp(Number(b.pet.dmg) || 1, 1, 1e5) };
    for (const slot of ["weapon", "off", "helm", "armor", "gloves", "boots", "charm", "charm2"]) { const it = b.eq && item(b.eq[slot]); if (it && it.slot === (slot === "charm2" ? "charm" : slot === "off" ? "weapon" : slot) && (slot !== "off" || offOK(it))) bag.eq[slot] = it; }   // มือรองรับเฉพาะดาบสั้น
    // ของที่เพิ่มมาในรอบหลัง: หินมานา ร่างกาย ยาคืนร่าง ปาร์ตี้ฮันเตอร์ หินรูนบอส ทำเนียบทหารและอาวุธของทหาร (จำกัดขนาด)
    const soul = q => ({ id: int(q.id, 1, 1e9), nm: String(q.nm || "").slice(0, 18), tr: String(q.tr || "").slice(0, 8), mo: int(q.mo, 0, 100), k: int(q.k, 0, 1e7), rk: String(q.rk || "none").slice(0, 8) });
    if (Array.isArray(b.ms)) bag.ms = [0, 1, 2, 3, 4, 5].map(k => int(b.ms[k], 0, 1e6)); else if (old && old.ms) bag.ms = old.ms;
    bag.rg = int(b.rg, 0, 99); bag.sp = int(b.sp, 0, 99);
    for (const k of ["bd", "hp", "hi", "br"]) { const v = b[k] && typeof b[k] === "object" ? keep(b[k], 6000) : null; if (v) bag[k] = v; else if (old && old[k]) bag[k] = old[k]; }
    if (b.so && typeof b.so === "object") { const S = b.so, c = {}; let n = 0; for (const k of Object.keys(S.c && typeof S.c === "object" ? S.c : {})) if (n++ < 300 && S.c[k] && typeof S.c[k] === "object") c[int(k, 0, 1e9)] = soul(S.c[k]); bag.so = { n: int(S.n, 1, 1e9), tr: (Array.isArray(S.tr) ? S.tr : []).slice(0, 80).map(q => (q && typeof q === "object" ? soul(q) : null)), c }; } else if (old && old.so) bag.so = old.so;
    if (b.sw && typeof b.sw === "object") { bag.sw = {}; let n = 0; for (const k of Object.keys(b.sw)) { const it = n < 60 ? item(b.sw[k]) : null; if (it && it.slot === "weapon") { bag.sw[int(k, 1, 1e9)] = it; n++; } } } else if (old && old.sw) bag.sw = old.sw;
    { const cr = pl.credit || 0, left = (old ? old.gold || 0 : 200) + cr - (pl.debit || 0) - bag.gold; pl.credit = Math.max(0, Math.min(cr, left)); }   // สิทธิ์ทองที่ยังไม่ได้ใช้ (เช่น หินมานาที่ขุดแล้วยังไม่ขาย) เก็บไว้ถึงตอนขายจริง เดิมถูกล้างทุกครั้งที่เซฟ ขายทีหลังทองเลยหาย
    pl.saveAt = now; pl.debit = 0;
    // ลูกน้องถาวร: ทหารเงา ศพคืนชีพ โกเลม แมลงสาบ (เก็บเฉพาะค่าที่ใช้ และจำกัดจำนวน)
    const SUM = ["shadow", "undead", "golem", "roach", "fire"], army = (Array.isArray(d.army) ? d.army : []).slice(0, 400).filter(u => u && typeof u === "object" && typeof u.kind === "string").map(u => {
      const o = { sum: SUM.includes(u.sum) ? u.sum : "shadow", kind: u.kind.slice(0, 16), name: String(u.name || "").slice(0, 40), max: int(u.max, 1, 2e5), dmg: clamp(Number(u.dmg) || 1, 1, 2e4), speed: clamp(Number(u.speed) || 2.5, 0.5, 8) };
      if (typeof u.tint === "string") o.tint = u.tint.slice(0, 12); if (u.dead) o.dead = true; if (u.in) o.in = true; if (u.lvl0) o.lvl0 = int(u.lvl0, 1, 300); if (u.elite) o.elite = true; if (u.so && typeof u.so === "object") o.so = soul(u.so); return o; });
    const f = d.fog, fog = f && typeof f.k === "string" && typeof f.d === "string" && f.d.length <= 9000 && /^[A-Za-z0-9+/=]*$/.test(f.d) ? { k: f.k.slice(0, 40), d: f.d } : pl.save && pl.save.fog ? pl.save.fog : undefined;   // แผนที่ที่สำรวจแล้ว
    return { bag, army, fog };
  }
  heroOf(nation) { return this.sim.people.find(q => q.nation === nation && q.controlled && q.alive); }
  // ตรวจและปรับคำสั่งที่อาศัยค่าจากเครื่องผู้เล่น ก่อนใช้กับโลกจริง คืน false ถ้าต้องทิ้ง
  vet(cmd, c) {
    const hero = this.heroOf(c.nation), lvl = hero ? hero.lvl || 1 : 1, pl = this.players[c.name];
    if (cmd.type === "release" && cmd.h) cmd.h = hero ? this.cleanHero(cmd.h, hero, c) : undefined;
    if (cmd.type === "deposit" && pl) {              // ฝากทองได้จำกัดต่อวันในเกม ตามเลเวลสูงสุดของนักสู้ในประเทศ
      const amt = clamp(Math.floor(Number(cmd.amt) || 0), 0, 1e9);      // หน่วยเป็นทองคลัง · ไม่จำกัดต่อวันแล้ว
      cmd.amt = amt; pl.debit = (pl.debit || 0) + amt * BANK_K;
    }
    if ((cmd.type === "loot" || cmd.type === "salvage") && pl) {   // วัตถุดิบเข้าคลัง: จำกัดรวมต่อผู้เล่นต่อวันในเกม (ดรอปและย่อยรวมกัน)
      const day = Math.floor(this.sim.t / CFG.DAY); if (!pl.mat || pl.mat.day !== day) pl.mat = { day, iron: 0, ess: 0 };
      const ri = Math.max(0, MAT_DAY.iron - pl.mat.iron), re = Math.max(0, MAT_DAY.ess - pl.mat.ess);
      if (cmd.type === "loot") { cmd.iron = clamp(Math.floor(Number(cmd.iron) || 0), 0, Math.min(LOOT_IRON, ri)); cmd.ess = clamp(Math.floor(Number(cmd.ess) || 0), 0, Math.min(LOOT_ESS, re)); pl.mat.iron += cmd.iron; pl.mat.ess += cmd.ess; }
      else { if (!Array.isArray(cmd.items)) return false; cmd.items = cmd.items.slice(0, 40).map(x => ({ q: clamp(Math.floor(Number(x && x.q) || 0), 0, 5), up: clamp(Math.floor(Number(x && x.up) || 0), 0, 10) })); const o = salvageAll(cmd.items); cmd.cap = { iron: Math.min(o.iron, ri), ess: Math.min(o.ess, re) }; pl.mat.iron += cmd.cap.iron; pl.mat.ess += cmd.cap.ess; }
    }
    if (cmd.type === "burn" || cmd.type === "crush") {   // เปลี่ยนแผนที่ถาวร: จำกัดความถี่ต่อผู้เล่น
      if (!hero || !pl) return false; const now = Date.now(), k = cmd.type + "At";
      if (now - (pl[k] || 0) < (cmd.type === "burn" ? 1200 : 8000)) return false; pl[k] = now;
    }
    if (cmd.type === "guardSlay") {                  // ล้มทหารเงาในเมืองศัตรู: ต้องอยู่ในร่าง และไม่ถี่เกินไป
      if (!hero || !pl) return false; const now = Date.now(); if (now - (pl.gdAt || 0) < 300) return false; pl.gdAt = now;
    }
    if (cmd.type === "gateMine") { if (!hero) return false; cmd.n = clamp(Math.floor(Number(cmd.n) || 0), 0, 4000); cmd.id = Math.floor(Number(cmd.id) || 0); if (cmd.n < 1) return false; }
    if (cmd.type === "hunterXp") { if (!hero || !pl) return false; const now = Date.now(); if (now - (pl.hxAt || 0) < 20000) return false; pl.hxAt = now; cmd.xp = clamp(Math.floor(Number(cmd.xp) || 0), 0, 960); if (cmd.xp < 1 || !Array.isArray(cmd.ids)) return false; cmd.ids = cmd.ids.slice(0, 4).map(x => Math.floor(Number(x) || 0)); }
    if (cmd.type === "expedition" && cmd.ruin !== undefined) { cmd.ruin = Math.floor(Number(cmd.ruin) || 0); delete cmd.gate; delete cmd.ids; }
    else if (cmd.type === "expedition") { cmd.gate = Math.floor(Number(cmd.gate) || 0); if (!Array.isArray(cmd.ids)) return false; cmd.ids = cmd.ids.slice(0, 4).map(x => Math.floor(Number(x) || 0)); }
    if (cmd.type === "huntAuto") cmd.on = !!cmd.on;
    if (cmd.type === "runeGift") { cmd.id = String(cmd.id || "").slice(0, 20); cmd.target = cmd.target | 0; }
    if (cmd.type === "gateKill") { if (!hero) return false; cmd.id = Math.floor(Number(cmd.id) || 0); if (!Array.isArray(cmd.ck) || !cmd.ck.length) return false; cmd.ck = cmd.ck.slice(0, 400).map(x => clamp(Math.floor(Number(x) || 0), 0, 4000)); }
    if (cmd.type === "metClaim") { cmd.id = Math.floor(Number(cmd.id) || 0); const m = meteors(this.sim).list.find(q => q.id === cmd.id); if (!hero || !m || Math.hypot(hero.x - m.x - 0.5, hero.y - m.y - 0.5) > MET.reach + 2) return false; cmd.lvl = lvl; }   // ต้องยืนที่หลุมดาวตกจริง
    if (cmd.type === "minerLoss") { if (!hero) return false; cmd.pid = Math.floor(Number(cmd.pid) || 0); }
    if (cmd.type === "heroLoss") { if (!hero) return false; cmd.n = clamp(Math.floor(Number(cmd.n) || 0), 0, 5); if (cmd.n < 1) return false; }
    if (cmd.type === "pylon") { if (!hero) return false; cmd.k = clamp(Math.round(Number(cmd.k) || 0), 0, 2); cmd.dmg = clamp(Math.round(Number(cmd.dmg) || 0), 0, 150 + 80 * lvl); if (cmd.dmg < 1) return false; }
    if (cmd.type === "beast") {                      // ความเสียหายต่อผู้บุกรุกต่อครั้งมีเพดานตามเลเวล
      if (!hero) return false;
      const b = this.sim.beasts.find(q => q.id === cmd.id), cap = 150 + 80 * lvl;
      if (typeof cmd.el !== "string" || cmd.el.length > 8) delete cmd.el;
      if (b && b.world) { delete cmd.gone; delete cmd.hp; delete cmd.x; delete cmd.y; cmd.dmg = clamp(Math.round(Number(cmd.dmg) || 0), 0, cap); if (cmd.dmg < 1) return false; }
      else delete cmd.dmg;
      if (b && !b.world) { if (cmd.gone && b.hp > cap) { delete cmd.gone; cmd.hp = b.hp - cap; } else if (num(cmd.hp)) cmd.hp = Math.max(cmd.hp, b.hp - cap); }
    }
    if (cmd.type === "withdraw" && pl) { const a = Math.floor(Number(cmd.amt) || 0); if (a >= 1 && this.sim.nations[c.nation].gold >= a) pl.credit = (pl.credit || 0) + a * BANK_K; }   // ทองที่ถอนจากคลังเข้ากระเป๋า เซิร์ฟเวอร์รู้เอง
    if (cmd.type === "slay" && !hero) return false;
    if (cmd.type === "cwPush" || cmd.type === "cwHit") {    // สงครามเมือง: ต้องอยู่ในร่างและอยู่ในวงธง/ใกล้หอรบจริง (ตำแหน่งตามเซิร์ฟเวอร์) ไม่ถี่เกินไป
      const w = this.sim.realm && this.sim.realm.cw && this.sim.realm.cw.list.find(x => x.id === Math.floor(Number(cmd.id)) && x.state === "on"), now = Date.now();
      if (!hero || !pl || !w) return false;
      if (cmd.type === "cwPush") { if (now - (pl.cwAt || 0) < 1500 || Math.hypot(hero.x - w.x, hero.y - w.y) > CW_R + 3) return false; pl.cwAt = now; }
      else { const T = cwTowers(this.sim.nations[w.d])[Math.floor(Number(cmd.i))]; if (!T || now - (pl.cwhAt || 0) < 350 || Math.hypot(hero.x - T.x, hero.y - T.y) > 16) return false; pl.cwhAt = now; cmd.dmg = clamp(Math.round(Number(cmd.dmg) || 0), 0, 600 + lvl * 90); }
    }
    if (cmd.type === "arm" && cmd.it !== undefined) { cmd.it = this.cleanItem(cmd.it, 213); if (!cmd.it) return false; }   // มอบของให้นักสู้: ค่าต้องผ่านการตรวจ
    if (cmd.type === "mkSell") { cmd.it = this.cleanItem(cmd.it, 213); cmd.price = clamp(Math.floor(Number(cmd.price) || 0), 1, 1e8); }   // ตลาด: ของต้องผ่านการตรวจค่า
    if (cmd.type === "mkBuy") { const mk = this.sim.realm && this.sim.realm.mk, L = mk && mk.list.find(l => l.id === Math.floor(Number(cmd.id))), g = pl && pl.save && pl.save.bag ? pl.save.bag.gold || 0 : 0; if (L && g < L.price) cmd.poor = 1; else delete cmd.poor; }
    if (cmd.type === "raise") { const sl = pl && pl.save && pl.save.bag && pl.save.bag.h && pl.save.bag.h.sl; cmd.sk = clamp(Math.floor(Number(cmd.sk) || 0), 0, Array.isArray(sl) ? clamp(Math.floor(Number(sl[0]) || 1), 1, 10) : 1); }   // เลเวลสกัดเงาไม่เกินที่เซฟไว้
    if (cmd.type === "comeback") { if (!pl || pl.cb || !(pl.save && pl.save.bag && pl.save.bag.h && pl.save.bag.h.lvls >= 1)) return false; pl.cb = 1; }   // คนละครั้ง เฉพาะผู้เล่นที่มีความก้าวหน้าเดิม
    return true;
  }
  async hello(ws, c, m) {
        const name = String(m.name || "").trim().slice(0, 16);
        if (!name) return this.send(ws, { type: "error", text: "ต้องใส่ชื่อ" });
        if (name === "CP67" && this.room === "2026" && this.mig && !this.mig.delCP67) { this.mig.delCP67 = 1; const pl = this.players.CP67; if (pl && pl.nation === 4) { this.apply({ type: "leave", nation: 4 }, 4); delete this.players.CP67; this.cast({ type: "players", players: this.taken() }); await this.save(); } }   // เจ้าของสั่งลบบัญชี CP67 (ลืมรหัส) ให้สมัครใหม่ · ประเทศน้ำแข็งว่างให้เลือกใหม่
        const pin = String(m.pin || "").slice(0, 24), known = this.players[name], ph = pin ? await pinHash(name, pin) : "";
        if (!this.conns.has(ws)) return;
        // รหัสลับเก็บเป็นค่าแฮช · บันทึกเก่าที่เก็บตัวรหัสตรง ๆ ถูกแปลงตอนเข้าครั้งแรก
        if (known && (known.ph ? known.ph !== ph : known.pin && known.pin !== pin)) { this.send(ws, { type: "denied", text: "รหัสลับของชื่อนี้ไม่ถูกต้อง" }); return; }
        if (known && known.pin !== undefined) { if (known.pin) known.ph = ph; delete known.pin; }
        c.ph = ph;
        this.helloDone(ws, c, m, name);
  }
  onMessage(ws, m) {
    const c = this.conns.get(ws); if (!c) return;
    const now = Date.now(); c.tok = Math.min(120, (c.tok === undefined ? 120 : c.tok) + (now - (c.tokAt || now)) / 1000 * 60); c.tokAt = now;
    if (c.tok < 1) return; c.tok -= 1;                // กันส่งข้อความรัว
    if (m.type === "hello") return void this.hello(ws, c, m).catch(err => this.send(ws, { type: "error", text: String(err && err.message || err) }));
    this.onMessage2(ws, c, m);
  }
  helloDone(ws, c, m, name) {
    {
      {
        for (const [o, oc] of this.conns) if (o !== ws && oc.name === name) { this.send(o, { type: "kicked", text: "มีการเข้าเล่นด้วยชื่อนี้จากอีกเครื่อง" }); this.conns.delete(o); try { o.close(4000, "replaced"); } catch { /* ปิดไปแล้ว */ } }
        c.name = name; c.nation = this.players[name] ? this.players[name].nation : -1;
        this.lastSeen = Date.now();
        if (m.wh !== hashTiles(this.orig)) ws.send(this.orig);       // เครื่องนี้สร้างแผนที่ได้ไม่ตรงกัน ส่งแผนที่ตัวจริงไปให้
        this.sendInit(ws, c);
        if (c.nation >= 0) this.apply({ type: "join", nation: c.nation, online: true }, c.nation);
        return;
      }
    }
  }
  onMessage2(ws, c, m) {
    switch (m.type) {
      case "lvSetOk": {                              // เครื่องผู้เล่นตั้งเลเวลใหม่แล้ว: ลดเลเวลร่างในโลกและเลเวลสะสมที่จำไว้
        const pl = c.name && this.players[c.name]; if (!pl || !pl.lvSet) return; const L = pl.lvSet; delete pl.lvSet; delete pl.lvOk; delete pl.grant; delete pl.top;
        if (pl.save && pl.save.bag && pl.save.bag.h) pl.save.bag.h.lvls = L - 1;
        for (const q of this.sim.people) if (q.nation === c.nation && q.lvl > L) { q.lvl = L; q.xp = 0; }      // ทุกร่างของประเทศนี้ ไม่อย่างนั้นสิงร่างเก่าแล้วเลเวลเด้งกลับ
        return; }
      case "grantOk": { const pl = c.name && this.players[c.name]; if (pl && pl.grant) { pl.lvOk = Math.max(pl.lvOk || 0, pl.grant); delete pl.grant; } return; }   // เครื่องผู้เล่นรับเลเวลชดเชยแล้ว
      case "claim": {                                // ผู้เล่นใหม่เลือกประเทศ (สาย) ห้ามซ้ำกับคนอื่น
        if (!c.name || c.nation >= 0) return;
        const id = m.nation | 0;
        if (!NATIONS[id] || this.taken().some(p => p.nation === id)) return this.send(ws, { type: "claimed", ok: false, players: this.taken() });
        { const old = this.players[c.name]; this.players[c.name] = { nation: id, save: old ? old.save || null : null, ph: (old && old.ph) || c.ph || "" }; } c.nation = id;
        this.apply({ type: "join", nation: id, online: true }, id);
        this.send(ws, { type: "claimed", ok: true, nation: id });
        this.cast({ type: "players", players: this.taken() });
        this.ctx.waitUntil(this.save());
        return;
      }
      case "unclaim": {                              // สละประเทศเพื่อไปเลือกสายอื่น (เลือกผิด หรือหลังโลกรีเซ็ต)
        const pl = this.players[c.name]; if (!pl || c.nation < 0) return;
        const id = c.nation; this.apply({ type: "leave", nation: id }, id);
        pl.nation = -1; c.nation = -1;
        this.send(ws, { type: "unclaimed" }); this.cast({ type: "players", players: this.taken() });
        this.ctx.waitUntil(this.save());
        return;
      }
      case "cmd": {
        if (c.nation < 0 || !m.cmd || !ALLOWED.has(m.cmd.type)) return;
        const cmd = { ...m.cmd, nation: c.nation };
        if (this.vet(cmd, c)) this.apply(cmd, c.nation, m.seq);
        return;
      }
      case "hero": {                                 // ตำแหน่งและสถานะของร่างที่สิงอยู่ ส่งต่อให้คนอื่นเห็น
        if (c.nation < 0 || !m.h) return;
        const p = this.sim.people.find(q => q.nation === c.nation && q.controlled && q.alive);
        if (!p) return;
        const h = this.cleanHero(m.h, p, c);
        applyHero(this.sim, p, h);
        this.cast({ type: "hero", id: p.id, h }, ws);
        return;
      }
      case "duel": {                                 // ท้าดวลในสนามประลอง: ส่งคำท้าให้อีกฝ่าย
        const to = Math.floor(Number(m.to)), now = Date.now(), D = this.duels || (this.duels = new Map());
        for (const [id, d] of D) if (d.state === "ask" && now - d.at > 30000) D.delete(id);
        if (c.nation < 0 || to === c.nation || !this.heroOf(c.nation) || now - (c.duelAt || 0) < 3000) return;
        const busy = k => [...D.values()].some(d => d.a === k || d.b === k);
        if (!this.heroOf(to) || ![...this.conns.values()].some(oc => oc.nation === to)) return this.send(ws, { type: "duelNo", text: "อีกฝ่ายยังไม่ได้เข้าร่างผู้กล้า" });
        if (busy(c.nation) || busy(to)) return this.send(ws, { type: "duelNo", text: "มีคำท้าหรือการดวลค้างอยู่ รอสักครู่" });
        c.duelAt = now; const id = (this.duelId = (this.duelId || 0) + 1); D.set(id, { a: c.nation, b: to, state: "ask", at: now });
        for (const [o, oc] of this.conns) if (oc.nation === to) this.send(o, { type: "duelAsk", id, from: c.nation, name: c.name });
        return;
      }
      case "duelAns": {
        const did = Math.floor(Number(m.id)), D = this.duels, d = D && D.get(did); if (!d || d.state !== "ask" || d.b !== c.nation) return;
        if (!m.ok || !this.heroOf(d.a) || !this.heroOf(d.b)) { D.delete(did); for (const [o, oc] of this.conns) if (oc.nation === d.a) this.send(o, { type: "duelNo", text: `${c.name} ไม่รับคำท้า` }); return; }
        d.state = "on"; d.at = Date.now(); this.cast({ type: "duelLive", id: did, a: d.a, b: d.b });
        for (const [o, oc] of this.conns) if (oc.nation === d.a || oc.nation === d.b) this.send(o, { type: "duelGo", id: did, foe: oc.nation === d.a ? d.b : d.a, side: oc.nation === d.a ? 0 : 1 });
        return;
      }
      case "duelList": { if (this.duels) for (const [id, d] of this.duels) if (d.state === "on") this.send(ws, { type: "duelLive", id, a: d.a, b: d.b }); return; }
      case "duelEnd": { this.duelOver(Math.floor(Number(m.id)), c.nation); return; }      // ฝ่ายที่ส่งมาคือผู้แพ้ (ล้มหรือยอมแพ้)
      case "pvp": {
        const brk = clamp(Math.floor(Number(m.brk) || 0), 0, 5), ice = m.ice ? 1 : 0, cut = clamp(Math.floor(Number(m.cut) || 0), 0, 20) || undefined, tomb = Array.isArray(m.tomb) && m.tomb.length === 4 && m.tomb.every(Number.isFinite) ? [m.tomb[0], m.tomb[1], clamp(m.tomb[2], 0, 12), clamp(m.tomb[3], 0, 1e8)] : undefined, kb = Array.isArray(m.kb) && Number.isFinite(m.kb[0]) && Number.isFinite(m.kb[1]) ? [clamp(m.kb[0], -20, 20), clamp(m.kb[1], -20, 20)] : undefined, roar = Array.isArray(m.roar) && m.roar.length === 3 && m.roar.every(Number.isFinite) ? [m.roar[0], m.roar[1], clamp(m.roar[2], 0, 40)] : undefined;                                  // ผู้เล่นโจมตีร่างของผู้เล่นอีกคน: ส่งต่อให้เครื่องของผู้ถูกตีตัดสิน
        const du = this.duels && [...this.duels.entries()].find(([, d]) => d.state === "on" && (d.a === c.nation || d.b === c.nation));
        if (du) { const foe = du[1].a === c.nation ? du[1].b : du[1].a, now = Date.now(); if (now - (c.pvpAt || 0) < 60) return; c.pvpAt = now;
          const dmg = clamp(Number(m.dmg) || 0, 1, 1e8); for (const [o, oc] of this.conns) if (oc.nation === foe) this.send(o, { type: "pvp", dmg, brk, kb, ice, tomb, cut, roar, by: c.name, duel: du[0] }); return; }
        const me = c.nation >= 0 && !c.cave && this.heroOf(c.nation); if (!me) return;     // คนตีอยู่ในถ้ำ: พิกัดในถ้ำไม่ใช่พิกัดโลก ตีคนข้างนอกไม่ได้
        const p = this.sim.people.find(q => q.id === m.to && q.controlled && q.alive), now = Date.now();
        if (!p || p.nation === c.nation || allied(this.sim, c.nation, p.nation)) return;
        const al = Array.isArray(m.al) && m.al.length ? m.al.slice(0, 24).filter(e => Array.isArray(e) && Number.isFinite(e[0]) && Number.isFinite(e[1])).map(e => [Math.floor(e[0]), clamp(Math.round(e[1]), 0, 3 * (60 + 30 * (me.lvl || 1)))]) : undefined;   // ดาเมจที่ทหารอัญเชิญของเป้าโดน
        const far = Math.hypot(me.x - p.x, me.y - p.y); if (far > (roar ? 36 : al ? 40 : 16) || now - (c.pvpAt || 0) < 60) return;   // คำรามราชามังกรไปได้ไกลถึง 35 ช่อง (ไกลเกิน 16 ได้แค่สตั้น ไม่มีดาเมจ)   // ต้องอยู่ใกล้กันจริง และไม่ส่งรัวเกินไป
        for (const oc of this.conns.values()) if (oc.nation === p.nation && oc.cave) return;   // เป้าอยู่ในถ้ำ: ไม่โดน
        c.pvpAt = now; const dmg = al && !(Number(m.dmg) > 0) ? 0 : far > 16 ? 1 : clamp(Number(m.dmg) || 0, 1, 60 + 30 * (me.lvl || 1)); if (tomb) tomb[3] = Math.min(tomb[3], 3 * (60 + 30 * (me.lvl || 1)));
        for (const [o, oc] of this.conns) if (oc.nation === p.nation) this.send(o, { type: "pvp", dmg, brk, kb, ice, tomb, cut, roar, al, by: c.name, x: +me.x.toFixed(1), y: +me.y.toFixed(1) });
        return;
      }
      case "err": {                                  // error จากเครื่องผู้เล่น (ดูได้ที่ /api/errs?room=) เก็บในหน่วยความจำ 60 อันล่าสุด
        if ((c.errN = (c.errN || 0) + 1) > 20) return; const E = this.errs || (this.errs = []);
        E.push({ at: new Date().toISOString(), nation: c.nation, t: String(m.t || "").slice(0, 400) }); if (E.length > 60) E.shift(); return;
      }
      case "save": {                                 // กระเป๋าและกองทัพของผู้เล่น เก็บไว้ให้ตอนกลับมา
        const pl = this.players[c.name]; if (!pl) return;
        const j = JSON.stringify(m.data); if (j && j.length < 300000) { const v = this.cleanSave(m.data, c, pl); if (v) pl.save = v; }
        return;
      }
      case "chat": {                                 // แชตในห้อง: เก็บ 40 ข้อความล่าสุดไว้ให้คนที่เข้ามาทีหลัง
        const text = String(m.text || "").replace(/\s+/g, " ").trim().slice(0, 120), now = Date.now();
        if (!c.name || !text || now - (c.chatAt || 0) < 700) return;
        c.chatAt = now; const msg = { type: "chat", name: c.name, nation: c.nation, text, at: now };
        this.chat.push(msg); if (this.chat.length > 40) this.chat.shift();
        this.cast(msg); return;
      }
      case "ping": {                                 // ปักหมุดบนแผนที่ให้ทุกคนเห็น
        const now = Date.now(); if (c.nation < 0 || !num(m.x) || !num(m.y) || now - (c.pingAt || 0) < 2000) return;
        c.pingAt = now; this.cast({ type: "ping", name: c.name, nation: c.nation, x: clamp(Math.floor(m.x), 0, CFG.N - 1), y: clamp(Math.floor(m.y), 0, CFG.N - 1) }); return;
      }
      case "sync": return this.sendInit(ws, c);
    }
  }

  // จบการดวล: loser = ประเทศที่แพ้ · แจ้งทั้งสองฝ่ายและประกาศในแชต
  duelOver(id, loser) {
    const D = this.duels, d = D && D.get(id); if (!d || (d.a !== loser && d.b !== loser)) return; D.delete(id);
    if (d.state !== "on") return;
    const win = d.a === loser ? d.b : d.a, nm = k => { const e = Object.entries(this.players).find(([, p]) => p.nation === k); return e ? e[0] : "?"; };
    for (const [o, oc] of this.conns) if (oc.nation === d.a || oc.nation === d.b) this.send(o, { type: "duelEnd", id, win });
    this.cast({ type: "duelDone", id, win });
    const msg = { type: "chat", name: "สนามประลอง", nation: -1, text: `${nm(win)} ชนะ ${nm(loser)} ในการดวล`, at: Date.now() }; this.chat.push(msg); if (this.chat.length > 40) this.chat.shift(); this.cast(msg);
  }
  onClose(ws) {
    const c = this.conns.get(ws); if (!c) return;
    this.conns.delete(ws);
    if (this.duels && c.nation >= 0 && ![...this.conns.values()].some(oc => oc.nation === c.nation)) for (const [id, d] of [...this.duels]) if (d.a === c.nation || d.b === c.nation) { if (d.state === "on") this.duelOver(id, c.nation); else this.duels.delete(id); }
    if (c.nation >= 0) {
      this.apply({ type: "release", nation: c.nation }, c.nation);
      this.apply({ type: "join", nation: c.nation, online: false }, c.nation);
    }
    this.lastSeen = Date.now();
    if (this.conns.size === 0) {
      clearInterval(this.timer); this.timer = null; this.lastReal = Date.now();
      this.ctx.waitUntil(this.save().then(() => this.ctx.storage.setAlarm(Date.now() + ALARM_MS)));
    }
  }

  tick() {
    if (this.conns.size === 0) return;
    this.step1(); this.lastReal = Date.now();
    if (this.sim.t % 30 === 0) this.weekCheck();
    const t = this.sim.t, m = { type: "tick", t };
    if (t % 30 === 0) m.h = simHash(this.sim);
    this.cast(m);
    if (t % 60 === 0) this.ctx.waitUntil(this.save());
  }

  async alarm() {
    await this.load();
    if (this.conns.size > 0) return;
    const left = this.catchUp();
    await this.save();
    if (left > 0) await this.ctx.storage.setAlarm(Date.now() + 1000);      // ยังค้าง: ทำก้อนถัดไปเลย
    else if (Object.keys(this.players).length && Date.now() - this.lastSeen < IDLE_STOP_MS) await this.ctx.storage.setAlarm(Date.now() + ALARM_MS);
  }
}

