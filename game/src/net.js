// ฝั่งผู้เล่นของโหมดหลายคน: ต่อ WebSocket กับเซิร์ฟเวอร์ แล้วเดินตัวจำลองในเครื่องตามจังหวะและคำสั่งที่เซิร์ฟเวอร์ประกาศ
// เซิร์ฟเวอร์ส่งลายนิ้วมือของโลกมาเป็นระยะ ถ้าไม่ตรงกันจะขอสถานะทั้งโลกมาทับใหม่
import { step, command, restoreInto, simHash, applyHero, hashTiles } from "./sim.js";

export function createNet(sim, on) {
  const base = sim.world.tile.slice();            // ชนิดพื้นตอนสร้างโลก (ถูกแทนด้วยของเซิร์ฟเวอร์ถ้าสร้างได้ไม่ตรงกัน)
  const net = { ws: null, room: "", name: "", nation: -1, ready: false, syncing: true, closed: false, seq: 1, waiting: new Map(), resyncs: 0, players: [] };
  const send = m => { if (net.ws && net.ws.readyState === 1) net.ws.send(JSON.stringify(m)); };

  function open() {
    const ws = new WebSocket(`${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/ws?room=${encodeURIComponent(net.room)}`);
    ws.binaryType = "arraybuffer"; net.ws = ws; net.syncing = true;
    ws.onopen = () => send({ type: "hello", name: net.name, pin: net.pin, wh: hashTiles(base) });
    ws.onmessage = e => {
      if (typeof e.data !== "string") { base.set(new Uint8Array(e.data)); return; }
      handle(JSON.parse(e.data));
    };
    ws.onclose = () => {
      if (net.ws !== ws) return;
      net.ready = false; net.waiting.clear();
      if (net.closed) return;
      on.down("การเชื่อมต่อหลุด กำลังต่อใหม่");
      setTimeout(() => { if (!net.closed) open(); }, 2000);
    };
  }
  function resync() { if (net.syncing) return; net.syncing = true; net.resyncs++; send({ type: "sync" }); }

  function handle(m) {
    if (m.type === "init") {
      restoreInto(sim, m.snap, base);
      net.syncing = false; net.nation = m.nation; net.players = m.players;
      const first = !net.loaded; net.loaded = net.ready = true;      // เซฟโหลดครั้งเดียวต่อการเข้าเกม ต่อใหม่ตอนเน็ตหลุดไม่เขียนทับกระเป๋าและกองทัพที่อยู่ในเครื่อง
      return on.init(m, first);
    }
    if (m.type === "kicked") { net.closed = true; return on.kicked(m.text); }
    if (m.type === "denied") { net.closed = true; return on.kicked(m.text); }
    if (m.type === "error") return on.down(m.text);
    if (typeof m.type === "string" && m.type.startsWith("duel")) return on.duel && on.duel(m);
    if (m.type === "players") { net.players = m.players; return on.players(); }
    if (m.type === "unclaimed") { net.nation = -1; return on.unclaimed && on.unclaimed(); }
    if (m.type === "claimed") { if (m.ok) net.nation = m.nation; else net.players = m.players; return on.claimed(m); }
    if (net.syncing) return;                       // ข้อความก่อนสถานะชุดใหม่มาถึง รวมอยู่ในสถานะนั้นแล้ว
    if (m.type === "tick") {
      step(sim);
      if (sim.t !== m.t || (m.h !== undefined && simHash(sim) !== m.h)) resync();
    } else if (m.type === "cmd") {
      const r = command(sim, m.cmd);
      if (m.by === net.nation && m.seq && net.waiting.has(m.seq)) { const cb = net.waiting.get(m.seq); net.waiting.delete(m.seq); cb(r); }
      on.cmd(m.cmd, m.by, r);
    } else if (m.type === "pvp") { on.pvp(m);
    } else if (m.type === "chat") { if (on.chat) on.chat(m);
    } else if (m.type === "ping") { if (on.ping) on.ping(m);
    } else if (m.type === "hero") {
      const p = sim.people.find(q => q.id === m.id);
      if (p) glide(p, m.h);
    }
  }

  // ร่างของผู้เล่นอื่น: ข้อมูลตำแหน่งมาเป็นช่วง ๆ (ราว 10 ครั้ง/วินาที) ถ้าวางตามทันทีตัวจะกระตุก
  // จึงเก็บจุดเดิมกับจุดใหม่ไว้ แล้วให้ net.smooth เลื่อนตัวไปทุกเฟรม (เดินเลยจุดใหม่ได้นิดหน่อยตามความเร็วเดิมถ้าข้อมูลมาช้า)
  const remotes = new Map();
  function glide(p, h) {
    const now = performance.now(), old = p.rh, R = p._rs || (p._rs = {}), ox = p.x, oy = p.y;
    applyHero(sim, p, h);
    const gap = Math.max(60, Math.min(350, now - (R.at || now - 200))); R.at = now; R.t0 = now; R.dur = gap * 1.15;
    if (old && Math.hypot(p.x - ox, p.y - oy) < 10) { R.x0 = ox; R.y0 = oy; R.x1 = p.x; R.y1 = p.y; p.x = ox; p.y = oy; } else R.x1 = undefined;       // ไกลเกิน = วาร์ป วางเลย
    const c = h.cv, oc = old && old.cv;
    if (Array.isArray(c) && Array.isArray(oc) && oc[0] === c[0] && Math.hypot(c[1] - oc[1], c[2] - oc[2]) < 10) { R.c0 = [oc[1], oc[2]]; R.c1 = [c[1], c[2]]; c[1] = oc[1]; c[2] = oc[2]; } else R.c1 = undefined;
    p.rh = h; remotes.set(p.id, p);
  }
  net.smooth = now => {
    for (const [id, p] of remotes) {
      const R = p._rs, h = p.rh; if (!R || !h || !p.alive || now - R.at > 3000) { remotes.delete(id); continue; }
      const k = Math.min(1.35, (now - R.t0) / R.dur);
      if (R.x1 !== undefined) { p.x = R.x0 + (R.x1 - R.x0) * k; p.y = R.y0 + (R.y1 - R.y0) * k; }
      if (R.c1 && h.cv) { h.cv[1] = R.c0[0] + (R.c1[0] - R.c0[0]) * k; h.cv[2] = R.c0[1] + (R.c1[1] - R.c0[1]) * k; }
    }
  };
  net.connect = (room, name, pin) => { net.room = room; net.name = name; net.pin = pin || ""; open(); };
  // ส่งคำสั่งไปเซิร์ฟเวอร์ cb ได้ผลลัพธ์เมื่อคำสั่งถูกใช้กับโลกจริงแล้ว
  net.order = (cmd, cb) => { const seq = net.seq++; if (cb) net.waiting.set(seq, cb); send({ type: "cmd", cmd, seq }); };
  net.claim = nation => send({ type: "claim", nation });
  net.unclaim = () => send({ type: "unclaim" });
  net.hero = h => send({ type: "hero", h });
  net.pvp = (to, dmg, x) => send({ type: "pvp", to, dmg, ...x });      // x = ผลพิเศษ: brk กระดูกหัก · kb [dx, dy] กระเด็น · ice พื้นน้ำแข็ง
  net.save = data => send({ type: "save", data });
  net.err = t => send({ type: "err", t: String(t).slice(0, 400) });      // ส่ง error บนจอผู้เล่นไปให้ผู้ดูแลดูที่ /api/errs
  net.duel = o => send(o);
  net.grantOk = () => send({ type: "grantOk" });
  net.lvSetOk = () => send({ type: "lvSetOk" });
  net.chat = text => send({ type: "chat", text });
  net.ping = (x, y) => send({ type: "ping", x, y });
  return net;
}
