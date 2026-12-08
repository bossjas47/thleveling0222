// เซิร์ฟเวอร์ของเจ็ดอาณาจักร: Cloudflare Worker + Durable Object หนึ่งตัวต่อหนึ่งรหัสห้อง
// เซิร์ฟเวอร์เป็นเจ้าของโลกตัวจริง เดินเวลา 1 นาทีเกมต่อวินาที แล้วบอกทุกเครื่องให้เดินตามพร้อมคำสั่งชุดเดียวกัน
// ตัวจำลองให้ผลซ้ำเดิมได้ทุกครั้ง เครื่องผู้เล่นจึงได้โลกเดียวกันโดยไม่ต้องส่งสถานะทั้งโลกทุกวินาที
import { DurableObject } from "cloudflare:workers";
import STATIC from "./static.gen.js";
import { CFG, NATIONS } from "../src/config.js";
import { generateWorld } from "../src/world.js";
import { allied } from "../src/society.js";
import { createSim, step, command, serializeSim, restoreSim, simHash, applyHero, hashTiles } from "../src/sim.js";

const TICK_MS = 1000;            // 1 วินาทีจริง = 1 นาทีเกม
const OFFLINE_SPEED = 2;         // ไม่มีใครออนไลน์ โลกเดินเร็ว 2 เท่า
const MAX_CATCHUP = CFG.DAY * 60;   // ตามเวลาย้อนหลังได้มากสุด 60 วันเกมต่อครั้ง
const ALARM_MS = 5 * 60 * 1000;  // ตอนไม่มีใครอยู่ ตื่นมาเดินโลกทุก 5 นาที
const IDLE_STOP_MS = 14 * 86400 * 1000;   // ไม่มีใครเข้าเกิน 14 วัน หยุดตื่นเอง (เข้ามาใหม่ก็เดินตามให้)
const CHUNK = 900000;
const ALLOWED = new Set(["build", "demolish", "policy", "job", "move", "possess", "release", "curse", "attack", "slay", "beast",
  "tax", "smith", "trade", "auto", "feast", "deposit", "shop", "offer", "accept", "cancel", "gift", "raise", "train", "pact", "pactBreak"]);

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === "/api/ping") return new Response("ok", { headers: { "cache-control": "no-store" } });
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
    this.conns = new Map();      // ws → { name, nation }
    this.timer = null; this.ready = null;
  }

  load() {
    return this.ready ||= (async () => {
      const world = generateWorld(); this.orig = world.tile.slice();
      const meta = await this.ctx.storage.get("meta");
      if (meta) {
        const parts = await this.ctx.storage.get(Array.from({ length: meta.chunks }, (_, i) => "snap" + i));
        let json = ""; for (let i = 0; i < meta.chunks; i++) json += parts.get("snap" + i);
        this.sim = restoreSim(world, JSON.parse(json));
        this.players = meta.players; this.lastReal = meta.lastReal; this.lastSeen = meta.lastSeen || meta.lastReal;
      } else {
        this.sim = createSim(world);
        for (let i = 0; i < CFG.DAY * 40; i++) this.step1();     // โลกเดินมาแล้ว 40 วันก่อนผู้เล่นคนแรกเข้ามา
        this.lastReal = this.lastSeen = Date.now();
        await this.save();
      }
    })();
  }
  step1() { const s = this.sim; step(s); s.events.length = 0; s.dirty.length = 0; if (s.news.length > 150) s.news.splice(0, s.news.length - 100); }
  async save() {
    const json = JSON.stringify(serializeSim(this.sim, this.orig)), put = {}, chunks = Math.ceil(json.length / CHUNK);
    for (let i = 0; i < chunks; i++) put["snap" + i] = json.slice(i * CHUNK, (i + 1) * CHUNK);
    put.meta = { chunks, players: this.players, lastReal: this.lastReal, lastSeen: this.lastSeen };
    await this.ctx.storage.put(put);
  }
  // เดินโลกตามเวลาจริงที่ผ่านไปตอนไม่มีใครออนไลน์
  catchUp() {
    const now = Date.now(), ticks = Math.min(MAX_CATCHUP, Math.floor((now - this.lastReal) / TICK_MS * OFFLINE_SPEED));
    for (let i = 0; i < ticks; i++) this.step1();
    this.lastReal = now;
    return ticks;
  }

  async fetch(req) {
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
  apply(cmd, by, seq) { command(this.sim, cmd); this.cast({ type: "cmd", cmd, by, seq }); }
  sendInit(ws, c) {
    this.send(ws, { type: "init", snap: serializeSim(this.sim, this.orig), nation: c.nation, players: this.taken(), save: c.name && this.players[c.name] ? this.players[c.name].save || null : null });
  }

  onMessage(ws, m) {
    const c = this.conns.get(ws); if (!c) return;
    switch (m.type) {
      case "hello": {
        const name = String(m.name || "").trim().slice(0, 16);
        if (!name) return this.send(ws, { type: "error", text: "ต้องใส่ชื่อ" });
        const pin = String(m.pin || "").slice(0, 24), known = this.players[name];
        if (known && known.pin && known.pin !== pin) { this.send(ws, { type: "denied", text: "รหัสลับของชื่อนี้ไม่ถูกต้อง" }); return; }
        c.pin = pin;
        for (const [o, oc] of this.conns) if (o !== ws && oc.name === name) { this.send(o, { type: "kicked", text: "มีการเข้าเล่นด้วยชื่อนี้จากอีกเครื่อง" }); this.conns.delete(o); try { o.close(4000, "replaced"); } catch { /* ปิดไปแล้ว */ } }
        c.name = name; c.nation = this.players[name] ? this.players[name].nation : -1;
        this.lastSeen = Date.now();
        if (m.wh !== hashTiles(this.orig)) ws.send(this.orig);       // เครื่องนี้สร้างแผนที่ได้ไม่ตรงกัน ส่งแผนที่ตัวจริงไปให้
        this.sendInit(ws, c);
        if (c.nation >= 0) this.apply({ type: "join", nation: c.nation, online: true }, c.nation);
        return;
      }
      case "claim": {                                // ผู้เล่นใหม่เลือกประเทศ (สาย) ห้ามซ้ำกับคนอื่น
        if (!c.name || c.nation >= 0) return;
        const id = m.nation | 0;
        if (!NATIONS[id] || this.taken().some(p => p.nation === id)) return this.send(ws, { type: "claimed", ok: false, players: this.taken() });
        this.players[c.name] = { nation: id, save: null, pin: c.pin || "" }; c.nation = id;
        this.apply({ type: "join", nation: id, online: true }, id);
        this.send(ws, { type: "claimed", ok: true, nation: id });
        this.cast({ type: "players", players: this.taken() });
        this.ctx.waitUntil(this.save());
        return;
      }
      case "cmd": {
        if (c.nation < 0 || !m.cmd || !ALLOWED.has(m.cmd.type)) return;
        this.apply({ ...m.cmd, nation: c.nation }, c.nation, m.seq);
        return;
      }
      case "hero": {                                 // ตำแหน่งและสถานะของร่างที่สิงอยู่ ส่งต่อให้คนอื่นเห็น
        if (c.nation < 0 || !m.h) return;
        const p = this.sim.people.find(q => q.nation === c.nation && q.controlled && q.alive);
        if (!p) return;
        applyHero(this.sim, p, m.h);
        this.cast({ type: "hero", id: p.id, h: m.h }, ws);
        return;
      }
      case "pvp": {                                  // ผู้เล่นโจมตีร่างของผู้เล่นอีกคน: ส่งต่อให้เครื่องของผู้ถูกตีตัดสิน
        if (c.nation < 0 || !this.sim.people.some(q => q.nation === c.nation && q.controlled && q.alive)) return;
        const p = this.sim.people.find(q => q.id === m.to && q.controlled && q.alive);
        if (!p || p.nation === c.nation || allied(this.sim, c.nation, p.nation)) return;
        const dmg = Math.max(1, Math.min(400, Number(m.dmg) || 0));
        for (const [o, oc] of this.conns) if (oc.nation === p.nation) this.send(o, { type: "pvp", dmg, by: c.name });
        return;
      }
      case "save": {                                 // กระเป๋าและกองทัพของผู้เล่น เก็บไว้ให้ตอนกลับมา
        const pl = this.players[c.name]; if (!pl) return;
        const j = JSON.stringify(m.data); if (j.length < 8000) pl.save = m.data;
        return;
      }
      case "sync": return this.sendInit(ws, c);
    }
  }

  onClose(ws) {
    const c = this.conns.get(ws); if (!c) return;
    this.conns.delete(ws);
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
    const t = this.sim.t, m = { type: "tick", t };
    if (t % 30 === 0) m.h = simHash(this.sim);
    this.cast(m);
    if (t % 60 === 0) this.ctx.waitUntil(this.save());
  }

  async alarm() {
    await this.load();
    if (this.conns.size > 0) return;
    this.catchUp();
    await this.save();
    if (Object.keys(this.players).length && Date.now() - this.lastSeen < IDLE_STOP_MS) await this.ctx.storage.setAlarm(Date.now() + ALARM_MS);
  }
}

