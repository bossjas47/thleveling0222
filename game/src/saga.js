// มหากาพย์: แม่ทัพ · ท่าเรือและกองเรือ · ภัยพิบัติปลายฤดูกาล · ราชวงศ์และมรดก
// ไม่แตะหน้าจอ ผลซ้ำได้เสมอ เรียกจาก sim.js ผ่าน api
import { CFG, MONSTERS } from "./config.js";
import { T, passable } from "./world.js";
import { allied, relate, relOf, moodAll } from "./society.js";
import { bound, rulerRank, seasonYear } from "./realm.js";
import { raidLvl } from "./frontier.js";
import { spawnBeasts, news } from "./events.js";

const DAY = CFG.DAY, YEAR = DAY * CFG.DAYS_PER_SEASON * 4, hyp = (x, y) => Math.sqrt(x * x + y * y);
const adult = (s, p) => (s.t - p.born) / YEAR >= CFG.ADULT_AGE;
export const CATA_YEAR = 40, CHAMP_COST = 150, SHIP_COST = { wood: 80, gold: 40 };
// แม่ทัพแต่ละคนมีสกิลติดตัว 1 อย่าง (p.champ = ลำดับ + 1)
export const CHAMP_SKILLS = [{ name: "โล่เหล็ก", desc: "รับความเสียหายน้อยลง 40%" }, { name: "คลั่งศึก", desc: "พลังชีวิตต่ำกว่าครึ่ง โจมตีแรงขึ้น 60%" }, { name: "ผู้นำทัพ", desc: "นักสู้ในกองตีแรงขึ้น 45% (ปกติ 25%)" }, { name: "นักล่าอสูร", desc: "ตีสัตว์ประหลาดแรง 2 เท่า" }];
const ISLES = [[0.06, 0.5], [0.94, 0.5], [0.5, 0.05], [0.5, 0.95]];
function isleSpot(s, fx, fy) {
  const n = s.world.n, cx = Math.floor(fx * n), cy = Math.floor(fy * n), sea = (x, y) => { for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= n || Y >= n || s.world.tile[Y * n + X] > T.WATER) return false; } return true; };
  for (let r = 0; r < 80; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; if (sea(cx + dx, cy + dy)) return [cx + dx, cy + dy]; }
  return [cx, cy];
}
// ถมเกาะสมบัติให้เป็นแผ่นดินจริง (ทำครั้งเดียว ในจังหวะของตัวจำลอง เพื่อให้ทุกเครื่องตรงกัน)
function carve(s, S) {
  const w = s.world, n = w.n;
  for (const q of S.isles) for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
    const x = q.x + dx, y = q.y + dy; if (x < 2 || y < 2 || x >= n - 2 || y >= n - 2) continue;
    const i = y * n + x, d = hyp(dx, dy) + ((x * 7 + y * 13) % 5) * 0.3; if (w.tile[i] > T.WATER) continue;
    const k = d < 2.6 ? T.GRASS : d < 5.2 ? T.BEACH : -1; if (k < 0) continue;
    w.tile[i] = k; s.dirty.push(i);
  }
  S.carved = 1;
}
// เส้นทางเดินเรือ: หาทางบนตารางน้ำหยาบ (ช่องละ 4×4) เพื่ออ้อมแผ่นดิน คืนจุดผ่าน [x, y, x, y, ...]
const G = 4;
export function route(s, x0, y0, x1, y1) {
  const w = s.world, n = w.n, m = n / G | 0, sea = new Uint8Array(m * m);
  for (let cy = 0; cy < m; cy++) for (let cx = 0; cx < m; cx++) { let ok = 1; for (let dy = 0; dy < G && ok; dy++) for (let dx = 0; dx < G; dx++) if (w.tile[(cy * G + dy) * n + cx * G + dx] > T.WATER) { ok = 0; break; } sea[cy * m + cx] = ok; }
  const near = (x, y) => { const cx = Math.min(m - 1, Math.max(0, x / G | 0)), cy = Math.min(m - 1, Math.max(0, y / G | 0)); for (let r = 0; r < 24; r++) { let b = -1, bd = 1e9; for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const X = cx + dx, Y = cy + dy; if (X < 0 || Y < 0 || X >= m || Y >= m || !sea[Y * m + X]) continue; const d = hyp(X * G + 2 - x, Y * G + 2 - y); if (d < bd) { bd = d; b = Y * m + X; } } if (b >= 0) return b; } return -1; };
  const a = near(x0, y0), b = near(x1, y1), end = [x1, y1];
  if (a < 0 || b < 0) return end;
  const prev = new Int32Array(m * m).fill(-1), q = new Int32Array(m * m); let h = 0, t = 0; q[t++] = b; prev[b] = b;
  while (h < t && prev[a] < 0) {
    const c = q[h++], cx = c % m, cy = c / m | 0;
    for (let k = 0; k < 8; k++) { const dx = [1, -1, 0, 0, 1, 1, -1, -1][k], dy = [0, 0, 1, -1, 1, -1, 1, -1][k], X = cx + dx, Y = cy + dy; if (X < 0 || Y < 0 || X >= m || Y >= m) continue; const j = Y * m + X; if (!sea[j] || prev[j] >= 0) continue; if (dx && dy && (!sea[cy * m + X] || !sea[Y * m + cx])) continue; prev[j] = c; q[t++] = j; }
  }
  if (prev[a] < 0) return end;
  const out = []; let c = a, lx = 9, ly = 9, px = a % m, py = a / m | 0; out.push(px * G + 2, py * G + 2);
  while (c !== b) { c = prev[c]; const X = c % m, Y = c / m | 0, dx = X - px, dy = Y - py; if (dx === lx && dy === ly) out.length -= 2; out.push(X * G + 2, Y * G + 2); lx = dx; ly = dy; px = X; py = Y; }
  out.push(x1, y1); return out;
}
export const consortOf = (s, host, home) => s.people.find(p => p.alive && p.nation === host && p.consort === home + 1);
function sendConsort(s, api, host, home) {
  const F = host.id < home.id, u = api.addPerson(s, host.id, host.cx + 0.5, host.cy + 1.5, F ? "F" : "M", s.t - 20 * YEAR, 0, 0);
  u.name = `${F ? "เจ้าหญิง" : "เจ้าชาย"}แห่ง${home.name}`; u.consort = home.id + 1; u.royal = true; return u;
}
function sendHome(s, api, p) { const home = s.nations[p.consort - 1]; api.release(s, p); p.consort = 0; p.royal = false; p.nation = home.id; p.home = -1; p.spouse = 0; p.x = home.cx + 0.5; p.y = home.cy + 1.5; p.state = "idle"; p.path = null; p.atk = null; if (p.carry) p.carry = null; }
export function saga(s) {
  const R = s.realm;
  if (!R.saga) R.saga = { cata: null, fleets: [], wed: [], nextFleet: 1 };
  if (!R.saga.isles) R.saga.isles = ISLES.map(([fx, fy], i) => { const [x, y] = isleSpot(s, fx, fy); return { x, y, name: ["เกาะหัวกะโหลก", "เกาะมรกต", "เกาะหมอก", "เกาะใต้สุด"][i], ready: s.t }; });
  for (const nat of s.nations) if (nat.heir === undefined) nat.heir = 0;
  for (const nat of s.nations) if (nat.ships === undefined) Object.assign(nat, { ships: 0, cataPts: 0, gen: nat.gen || 1, legacy: nat.legacy || 0, crownAt: s.t, reign: 10 + (nat.id * 3) % 5 });
  return R.saga;
}
// ตัดระบบขอพร ศรัทธา ปาฏิหาริย์ พลังเทพ และเกราะคุ้มเมืองแล้ว: โลกที่บันทึกก่อนหน้านั้นแปลงศรัทธาที่สะสมไว้เป็นทอง 1 ต่อ 1
// ทำครั้งเดียวตอนโหลด (แปลงแล้ว nat.faith หายไป จึงไม่แปลงซ้ำ) · เรียกจาก restoreInto ทั้งบนเซิร์ฟเวอร์และเครื่องผู้เล่น ผลจึงตรงกันทุกเครื่อง
export const FAITH_GOLD = 1;
export function unfaith(s) {
  for (const nat of s.nations) {
    if (nat.faith === undefined) continue;
    const g = Math.max(0, Math.floor((Number(nat.faith) || 0) * FAITH_GOLD));
    delete nat.faith; delete nat.aegis;
    if (!g) continue;
    nat.gold = (nat.gold || 0) + g;
    if (nat.player) news(s, nat, "quest", `ยกเลิกระบบขอพรและปาฏิหาริย์แล้ว ศรัทธาที่สะสมไว้ ${g} แปลงเป็นทอง ${g} เข้าคลัง`, nat.cx, nat.cy, "ศรัทธาแปลงเป็นทอง", "good");
  }
}
export const wed = (s, a, b) => !!(s.realm.saga && s.realm.saga.wed.some(w => (w[0] === a && w[1] === b) || (w[0] === b && w[1] === a)));
export const spouseOf = (s, a) => { const w = s.realm.saga && s.realm.saga.wed.find(w => w[0] === a || w[1] === a); return w ? (w[0] === a ? w[1] : w[0]) : -1; };
const count = (s, nat, type) => { let k = 0; for (const b of s.buildings) if (b.nation === nat.id && b.type === type) k++; return k; };
export const portOf = (s, nat) => s.buildings.find(b => b.nation === nat.id && b.type === "port");
export const champsOf = (s, id) => s.people.filter(p => p.alive && p.nation === id && p.champ);
export const champLimit = nat => 1 + rulerRank(nat);
// แม่ทัพสั่งการ: นักสู้ใกล้ตัวไม่เกิน 6 คนรับคำสั่งเดียวกัน (fn ตั้งคำสั่งให้แต่ละคน)
export function band(s, p, fn) {
  if (!p.champ) return;
  let k = 0;
  for (const q of s.people) if (q.lead === p.id && q.alive && q.nation === p.nation && !q.controlled && q !== p) { fn(q); k++; }      // กองประจำตัว ตามไปทุกที่
  if (k) return;
  for (const q of s.people) { if (k >= 6) break; if (q !== p && q.alive && q.nation === p.nation && q.cls && !q.champ && !q.controlled && adult(s, q) && hyp(q.x - p.x, q.y - p.y) <= 8) { fn(q); k++; } }
}

/* ---------- ทุกชั่วโมง: กองเรือแล่น · ภัยพิบัติปลายฤดูกาล ---------- */
export function stepSaga(s, api) {
  const S = saga(s); if (!S.carved) carve(s, S);
  for (let i = S.fleets.length - 1; i >= 0; i--) {
    const f = S.fleets[i], from = s.nations[f.from];
    if (!f.path) f.path = route(s, f.x, f.y, f.tx, f.ty);
    for (let step = 12; step > 0 && f.path.length;) { const dx = f.path[0] - f.x, dy = f.path[1] - f.y, d = hyp(dx, dy); if (d <= step) { f.x = f.path[0]; f.y = f.path[1]; f.path.splice(0, 2); step -= d; } else { f.x += dx / d * step; f.y += dy / d * step; step = 0; } }
    if (f.path.length) continue;
    f.path = null;
    if (f.kind === "trade") {                        // เรือค้า: ไปถึงท่าคู่ค้าแล้วกลับ นำทองกลับมา
      if (f.back) { from.gold += f.cargo.gold; if (from.today) from.today.tax += f.cargo.gold; S.fleets.splice(i, 1); }
      else { const port = portOf(s, from) || { x: from.cx, y: from.cy }; f.back = true; f.tx = port.x + 0.5; f.ty = port.y + 0.5; }
      continue;
    }
    if (f.back) {                                    // กลับถึงท่า
      from.ships += f.n; for (const g in f.cargo) from[g] = (from[g] || 0) + f.cargo[g];
      S.fleets.splice(i, 1);
      api.news(s, from, "trade", f.n ? `กองเรือ ${f.n} ลำกลับถึงท่า${f.note ? " " + f.note : ""}` : "กองเรือไม่ได้กลับมาเลยสักลำ", from.cx, from.cy, "กองเรือกลับมา", f.n ? "good" : "bad");
      continue;
    }
    if (f.kind === "ferry") {                        // เรือขนทหาร: ส่งคนขึ้นฝั่งแล้วกลับท่า
      const n = s.world.n, X = Math.floor(f.tx), Y = Math.floor(f.ty); let k = 0;
      for (const id of f.crew || []) { const p = s.people.find(q => q.id === id && q.alive && q.aboard === f.id); if (!p) continue; let x = X, y = Y; for (; k < 200; k++) { const r = Math.ceil((Math.sqrt(k + 1) - 1) / 2), a = k * 2.4; x = X + Math.round(Math.cos(a) * r); y = Y + Math.round(Math.sin(a) * r); if (x > 0 && y > 0 && x < n - 1 && y < n - 1 && passable(s.world.tile[y * n + x])) { k++; break; } } p.aboard = 0; p.x = x + 0.5; p.y = y + 0.5; p.path = null; p.order = -1; p.state = "idle"; }
      f.crew = []; f.note = "ส่งทหารขึ้นฝั่งแล้ว";
    } else if (f.kind === "raid") {
      const to = s.nations[f.to], def = to.ships || 0, lostA = Math.min(f.n, Math.floor(def / 2)), lostD = Math.min(def, Math.ceil(f.n / 2));
      f.n -= lostA; to.ships = def - lostD;
      if (f.n > 0) {
        for (const [g, per] of [["food", 15], ["wood", 10], ["gold", 8]]) { const take = Math.floor(Math.min(to[g] * 0.15, per * f.n)); to[g] -= take; f.cargo[g] = take; }
        f.note = `ปล้นอาหาร ${f.cargo.food} ไม้ ${f.cargo.wood} ทอง ${f.cargo.gold} จาก${to.name}`;
        api.news(s, to, "war", `กองเรือของ${from.name} ${f.n} ลำขึ้นฝั่งปล้นคลัง เสียอาหาร ${f.cargo.food} ไม้ ${f.cargo.wood} ทอง ${f.cargo.gold}${lostD ? ` เรือเราจม ${lostD} ลำ` : ""} · กำแพงกันทางทะเลไม่ได้ ต้องมีเรือรบไว้ป้องกัน`, to.cx, to.cy, "ถูกปล้นทางทะเล", "bad");
      } else api.news(s, to, "war", `เรือรบของเราจมกองเรือของ${from.name}ที่มาปล้นได้ทั้งหมด`, to.cx, to.cy, "ป้องกันชายฝั่งสำเร็จ", "good");
      relate(s, from.id, to.id, -25);
    } else {                                         // ล่าสมบัติกลางทะเล
      const r = api.rand(s), isle = S.isles[f.isle];
      if (r < 0.65 && isle && isle.ready <= s.t) { const g = 80 + Math.floor(api.rand(s) * 50 * f.n); f.cargo.gold = g; isle.ready = s.t + 3 * DAY; f.note = `ขุดสมบัติที่${isle.name} ได้ทอง ${g}`; if (api.rand(s) < 0.25) { f.cargo.ess = 1; f.note += " และแก่นดันเจี้ยน 1"; } }
      else if (isle && isle.ready > s.t && r < 0.65) f.note = `${isle.name}ถูกขุดไปแล้ว สมบัติจะกลับมาในอีก ${Math.ceil((isle.ready - s.t) / DAY)} วัน`;
      else if (r < 0.85) { if (f.n >= 3) { f.cargo.gold = 80; f.note = "ปราบโจรสลัดได้ ได้ค่าหัว 80 ทอง"; } else { f.n--; f.note = "ถูกโจรสลัดโจมตี เสียเรือ 1 ลำ"; } }
      else f.note = "เจอพายุ กลับมามือเปล่า";
    }
    const port = portOf(s, from) || { x: from.cx, y: from.cy };
    f.back = true; f.tx = port.x + 0.5; f.ty = port.y + 0.5;
  }
  // ภัยพิบัติปลายฤดูกาล: ประตูอสูรเปิดกลางแผนที่ ส่งฝูงอสูรตีทุกประเทศเป็นระลอกจนกว่าจะถูกทำลาย
  const R = s.realm;
  if (!S.cata && !R.winner && seasonYear(s) >= CATA_YEAR) {
    const n = s.world.n, players = s.nations.filter(o => o.player).length; let gx = n >> 1, gy = n >> 1;
    for (let r = 0; r < 60; r++) { let ok = false; for (let a = 0; a < 16 && !ok; a++) { const x = Math.round(n / 2 + Math.cos(a * 0.39) * r * 2), y = Math.round(n / 2 + Math.sin(a * 0.39) * r * 2); if (passable(s.world.tile[y * n + x]) && !s.nations.some(q => hyp(q.cx - x, q.cy - y) < CFG.TERRITORY + 10)) { gx = x; gy = y; ok = true; } } if (ok) break; }
    const hp = Math.round(MONSTERS.gate.hp * (1 + 0.5 * Math.max(0, players - 1)));
    s.beasts.push({ id: s.nextId++, kind: "gate", lvl: raidLvl(s), x: gx + 0.5, y: gy + 0.5, hp, max: hp, dmg: MONSTERS.gate.dmg, target: -1, world: true, gate: true, hold: 0, gone: false, until: 1e12, hit: {}, aid: {} });
    S.cata = { wave: 0, nextAt: s.t + DAY, done: false, x: gx, y: gy };
    for (const o of s.nations) if (o.player) api.news(s, o, "boss", `ประตูอสูรเปิดขึ้นกลางแผนที่ ฝูงอสูรจะบุกทุกประเทศทุก 2 วันและแรงขึ้นทุกระลอก จนกว่าจะมีคนทำลายประตู (เข้าร่างไปตี สั่งทหารไปตี หรือส่งหน่วยพิเศษไปช่วยที่แท็บกองทัพ) รางวัลแบ่งตามความเสียหาย`, gx, gy, "ภัยพิบัติปลายฤดูกาล", "bad");
  }
  const C = S.cata;
  if (C && !C.done && s.t >= C.nextAt && s.beasts.some(b => b.gate && !b.gone)) {
    C.wave++; C.nextAt = s.t + 2 * DAY;
    for (const nat of s.nations) if (!(nat.player && !nat.online)) nat.cataPts = (nat.cataPts || 0) - 8;      // ประตูยังเปิด ทุกประเทศเสียเกียรติยศทุกระลอก
    for (const nat of s.nations) {
      if (nat.pop < 6 || (nat.player && !nat.online) || s.beasts.filter(b => b.target === nat.id).length > 14) continue;
      const cnt = Math.min(12, 3 + C.wave), at = spawnBeasts(s, api, nat, "demon", cnt, raidLvl(s) + C.wave);
      if (at) api.news(s, nat, "raid", `ฝูงอสูรระลอกที่ ${C.wave} จำนวน ${cnt} ตัวกำลังเข้าเมือง ปราบได้ตัวละ 2 เกียรติยศ · ประตูยังเปิดอยู่ ทุกประเทศเสียเกียรติยศ 8`, at[0], at[1], `ภัยพิบัติ ระลอก ${C.wave}`, "bad");
    }
  }
}
// ประตูอสูร (เรียกจาก stepWorldBoss ทุกนาทีเกม)
export function stepGate(s, api, b, i) {
  const C = saga(s).cata;
  if (b.gone || b.hp <= 0) {
    s.beasts.splice(i, 1); if (C) C.done = true;
    let total = 0; for (const k in b.hit) total += b.hit[k];
    for (const k in b.hit) {
      const nat = s.nations[k], share = b.hit[k] / Math.max(1, total); if (share < 0.03) continue;
      const g = 200 + Math.round(1500 * share), e = Math.max(1, Math.round(10 * share)), pts = Math.round(150 * share);
      nat.gold += g; nat.ess = (nat.ess || 0) + e; nat.cataPts = (nat.cataPts || 0) + pts;
      api.news(s, nat, "boss", `ประตูอสูรถูกทำลายแล้ว เราทำความเสียหาย ${Math.round(share * 100)}% ได้ทอง ${g} แก่นดันเจี้ยน ${e} และเกียรติยศ ${pts}`, b.x, b.y, "ปิดประตูอสูรสำเร็จ", "good");
    }
    for (const o of s.nations) if (o.player && !(b.hit[o.id] > 0)) api.news(s, o, "boss", "ประตูอสูรถูกประเทศอื่นทำลายแล้ว ฝูงอสูรหยุดบุก", b.x, b.y, "ภัยพิบัติสงบ", "good");
    for (const q of s.beasts) if (q.kind === "demon") q.until = Math.min(q.until || 1e12, s.t + 120);
    return;
  }
  if ((s.t + b.id * 7) % 60 !== 0) return;
  if (Object.keys(b.hit).length) for (const o of s.nations) if (!o.player && o.troops >= 2 && !b.aid[o.id]) b.aid[o.id] = 1;
  for (const k in b.aid) {
    const nat = s.nations[k]; if (nat.troops < 1) continue;
    const d = Math.min(b.hp, nat.troops * 5); b.hp -= d; b.hit[k] = (b.hit[k] || 0) + d;
    if (b.hp <= 0) { b.hp = 0; b.gone = true; break; }
  }
}

/* ---------- ทุกวัน: ท่าเรือ · ราชวงศ์ ---------- */
export function dailySaga(s, api) {
  const S = saga(s), ports = s.nations.map(nat => count(s, nat, "port"));
  for (const nat of s.nations) {
    // ทายาท: คนจริงในเมือง ถ้าตายราษฎรเสียขวัญและต้องตั้งคนใหม่
    let heir = nat.heir ? s.people.find(p => p.id === nat.heir && p.alive && p.nation === nat.id) : null;
    if (nat.heir && !heir) { nat.heir = 0; moodAll(s, nat, -8); api.news(s, nat, "nobles", "ทายาทสิ้นชีวิตแล้ว ราษฎรเสียขวัญ ความสุข −8 ราชสำนักจะตั้งทายาทคนใหม่", nat.cx, nat.cy, "สิ้นทายาท", "bad"); }
    if (!heir) { heir = s.people.filter(p => p.alive && p.nation === nat.id && !p.undead && !p.champ && (s.t - p.born) / YEAR >= 8 && (s.t - p.born) / YEAR < 30).sort((a, b) => b.born - a.born || a.id - b.id)[0]; if (heir) { nat.heir = heir.id; if (nat.player) api.news(s, nat, "jubilee", `${heir.name} ได้รับเลือกเป็นทายาท เปลี่ยนได้ที่แท็บปกครอง ดูแลให้รอดถึงวันผลัดแผ่นดิน`, heir.x, heir.y, "ตั้งทายาท", "good"); } }
    const np = ports[nat.id];
    if (np) {                                        // ประมงและการค้าทางทะเล
      const partners = s.nations.filter(o => o.id !== nat.id && ports[o.id] && relOf(s, nat.id, o.id) > -30), g = 8 * partners.length * np, port = portOf(s, nat);
      nat.food += 30 * np;
      if (g) { const o = partners[Math.floor(s.t / DAY) % partners.length], tp = portOf(s, o); S.fleets.push({ id: S.nextFleet++, from: nat.id, kind: "trade", to: o.id, n: 0, x: port.x + 0.5, y: port.y + 0.5, tx: tp.x + 0.5, ty: tp.y + 0.5, back: false, cargo: { gold: g }, note: "" }); }     // เรือค้าออกไปท่าคู่ค้า กลับมาพร้อมทอง
      if (!nat.player && nat.ships < 2 && nat.gold >= 300 && nat.wood >= 150) { nat.ships++; nat.gold -= SHIP_COST.gold; nat.wood -= SHIP_COST.wood; }
      if (api.rand(s) < 0.04) {                      // โจรสลัด
        if (nat.ships >= 2) { nat.gold += 40; api.news(s, nat, "trade", "เรือรบของเราไล่โจรสลัดที่มาป้วนเปี้ยนหน้าท่า ได้ของกลาง 40 ทอง", nat.cx, nat.cy, "ปราบโจรสลัด", "good"); }
        else { const g2 = Math.min(150, Math.floor(nat.gold * 0.15)); nat.gold -= g2; api.news(s, nat, "trade", `โจรสลัดปล้นท่าเรือ เสียทอง ${g2} · มีเรือรบ 2 ลำขึ้นไปจะป้องกันได้`, nat.cx, nat.cy, "โจรสลัดปล้นท่าเรือ", "bad"); }
      }
    }
    nat.ships = Math.min(nat.ships, np * 3);
    // ราชวงศ์: ครบรัชกาลแล้วผลัดแผ่นดิน
    if ((s.t - nat.crownAt) / YEAR >= nat.reign) {
      nat.gen++; nat.legacy++; nat.crownAt = s.t; nat.reign = 9 + Math.floor(api.rand(s) * 6);
      const heir = nat.heir ? s.people.find(p => p.id === nat.heir && p.alive) : null;
      if (heir) { heir.royal = true; nat.renown = (nat.renown || 0) + Math.min(10, heir.lvl || 0); nat.heir = 0; }       // ทายาทขึ้นครอง ยิ่งฝึกมาดี บารมียิ่งเพิ่ม
      if (nat.happy < 40 || !heir) {
        const g = Math.floor(nat.gold * 0.2), t = Math.floor(nat.troops / 3); nat.gold -= g; nat.troops -= t; if (nat.units) nat.units.length = Math.min(nat.units.length, nat.troops);
        for (const p of s.people) if (p.nation === nat.id && !p.controlled) p.wait = Math.max(p.wait, 480);
        api.news(s, nat, "revolt", `ผู้ปกครององค์ก่อนสิ้นแล้ว ${heir ? "ราษฎรไม่พอใจ" : "ไม่มีทายาท"}จึงเกิดศึกชิงบัลลังก์ เสียทอง ${g}${t ? ` หน่วยพิเศษ ${t} หน่วย` : ""} ทั้งเมืองหยุดงาน 8 ชั่วโมง · องค์ที่ ${nat.gen} ขึ้นครองแล้ว`, nat.cx, nat.cy, "ศึกชิงบัลลังก์", "bad");
      } else { nat.renown = (nat.renown || 0) + 5 + (s.people.some(p => p.alive && p.nation === nat.id && p.consort) ? 3 : 0); moodAll(s, nat, 5); api.news(s, nat, "jubilee", `${heir.name} ขึ้นครองราชย์เป็นองค์ที่ ${nat.gen} อย่างราบรื่น บารมี +${5 + Math.min(10, heir.lvl || 0)} มรดกราชวงศ์สะสม ${nat.legacy} (ฤดูกาลหน้าเริ่มด้วยทองและบารมีเพิ่ม)`, nat.cx, nat.cy, "ผลัดแผ่นดิน", "good"); }
      const sp = spouseOf(s, nat.id); if (sp >= 0) relate(s, nat.id, sp, 10);
    }
  }
  for (let i = S.wed.length - 1; i >= 0; i--) {      // คู่อภิเษกเป็นคนจริง: แต่ละฝ่ายส่งเชื้อพระวงศ์ไปอยู่อีกเมือง ถ้าคนใดสิ้นชีวิตพันธะสิ้นสุด
    const w = S.wed[i], A = s.nations[w[0]], B = s.nations[w[1]];
    if (!w[2]) { sendConsort(s, api, A, B); sendConsort(s, api, B, A); w[2] = 1; }
    const ca = consortOf(s, A.id, B.id), cb = consortOf(s, B.id, A.id);
    if (!ca || !cb) {
      S.wed.splice(i, 1); if (ca) sendHome(s, api, ca); if (cb) sendHome(s, api, cb);
      for (const [o, p] of [[A, B], [B, A]]) { moodAll(s, o, -5); api.news(s, o, "nobles", `คู่อภิเษกระหว่างเรากับ${p.name}สิ้นชีวิตแล้ว พันธะราชวงศ์สิ้นสุด สินสมรสวันละ 10 ทองหมดไป และกลับมาโจมตีกันได้ ความสุข −5`, o.cx, o.cy, "สิ้นคู่อภิเษก", "bad"); }
      continue;
    }
    for (const nat of [A, B]) { nat.gold += 10; if (nat.today) nat.today.tax += 10; }     // สินสมรส
  }
  // ประเทศที่ระบบคุมยกย่องนักสู้เก่งสุดเป็นแม่ทัพ
  for (const nat of s.nations) if (!nat.player && nat.gold >= CHAMP_COST + 300 && champsOf(s, nat.id).length < 1) { const c = s.people.filter(p => p.alive && p.nation === nat.id && p.cls && !p.undead && adult(s, p)).sort((a, b) => (b.lvl || 1) - (a.lvl || 1))[0]; if (c) { c.champ = true; nat.gold -= CHAMP_COST; } }
}
// เริ่มฤดูกาลใหม่: มรดกราชวงศ์จากฤดูกาลก่อนให้ทองและบารมีตั้งต้น
export function sagaSeason(s, keep) {
  saga(s);
  s.nations.forEach((nat, i) => { nat.gen = keep[i][0]; nat.legacy = keep[i][1]; nat.gold += Math.min(500, 50 * nat.legacy); nat.renown = (nat.renown || 0) + Math.min(100, 10 * nat.legacy); });
}

// เกณฑ์กองประจำตัวแม่ทัพ: นักสู้ที่ยังไม่มีสังกัด 6 คนที่อยู่ใกล้ที่สุด
function muster(s, p) {
  for (const q of s.people) if (q.lead === p.id) q.lead = 0;
  const c = s.people.filter(q => q !== p && q.alive && q.nation === p.nation && q.cls && !q.champ && !q.lead && !q.undead && adult(s, q)).sort((a, b) => hyp(a.x - p.x, a.y - p.y) - hyp(b.x - p.x, b.y - p.y) || a.id - b.id).slice(0, 6);
  for (const q of c) q.lead = p.id;
  return c.length;
}
export function sagaCommand(s, nat, cmd, api) {
  const fail = error => ({ ok: false, error }), S = saga(s);
  switch (cmd.type) {
    case "champion": {
      const p = s.people.find(q => q.id === cmd.person);
      if (!p || !p.alive || p.nation !== nat.id || p.undead || !adult(s, p)) return fail("ไม่ใช่ประชากรของคุณ");
      if (!p.cls) return fail("ต้องเป็นนักสู้ที่มีอาชีพแล้ว");
      if (p.champ) return fail("เป็นแม่ทัพอยู่แล้ว");
      if (champsOf(s, nat.id).length >= champLimit(nat)) return fail(`ยศตอนนี้มีแม่ทัพได้ ${champLimit(nat)} คน เลื่อนยศเพื่อเพิ่ม`);
      if (nat.gold < CHAMP_COST) return fail(`ทองไม่พอ ต้องใช้ ${CHAMP_COST}`);
      nat.gold -= CHAMP_COST; p.champ = CHAMP_SKILLS[cmd.skill] ? cmd.skill + 1 : p.id % 4 + 1; p.lvl = Math.min(99, (p.lvl || 1) + 2); p.life = undefined; muster(s, p);
      api.news(s, nat, "hero", `${p.name} ได้รับแต่งตั้งเป็นแม่ทัพ สกิลติดตัว "${CHAMP_SKILLS[p.champ - 1].name}" พลังชีวิต 2.5 เท่า โจมตี 2 เท่า มีกองประจำตัว 6 คนที่ตามไปทุกคำสั่ง`, p.x, p.y, "แต่งตั้งแม่ทัพ", "good");
      return { ok: true };
    }
    case "muster": {
      const p = s.people.find(q => q.id === cmd.person); if (!p || !p.alive || p.nation !== nat.id || !p.champ) return fail("ไม่ใช่แม่ทัพของคุณ");
      return { ok: true, n: muster(s, p) };
    }
    case "heir": {
      const p = s.people.find(q => q.id === cmd.person); if (!p || !p.alive || p.nation !== nat.id || p.undead) return fail("ไม่ใช่ประชากรของคุณ");
      nat.heir = p.id; return { ok: true };
    }
    case "ship": {
      const np = count(s, nat, "port"); if (!np) return fail("ต้องมีท่าเรือก่อน");
      const out = S.fleets.reduce((a, f) => a + (f.from === nat.id ? f.n : 0), 0);
      if (nat.ships + out >= np * 3) return fail(`ท่าเรือ ${np} แห่งมีเรือรบได้ ${np * 3} ลำ`);
      if (nat.wood < SHIP_COST.wood || nat.gold < SHIP_COST.gold) return fail(`ต้องใช้ไม้ ${SHIP_COST.wood} ทอง ${SHIP_COST.gold}`);
      nat.wood -= SHIP_COST.wood; nat.gold -= SHIP_COST.gold; nat.ships++;
      return { ok: true, ships: nat.ships };
    }
    case "sail": {
      const port = portOf(s, nat); if (!port) return fail("ต้องมีท่าเรือก่อน");
      if (nat.ships < 1) return fail("ยังไม่มีเรือรบ");
      if (S.fleets.some(f => f.from === nat.id && f.kind !== "trade")) return fail("กองเรือชุดก่อนยังไม่กลับมา");
      const n = s.world.n, f = { id: S.nextFleet++, from: nat.id, kind: cmd.kind === "raid" ? "raid" : "hunt", to: -1, n: nat.ships, x: port.x + 0.5, y: port.y + 0.5, tx: 0, ty: 0, back: false, cargo: {}, note: "" };
      if (f.kind === "raid") {
        const to = s.nations[cmd.target]; if (!to || to.id === nat.id) return fail("เลือกประเทศเป้าหมายไม่ถูกต้อง");
        if (allied(s, nat.id, to.id)) return fail("มีสนธิสัญญาไม่รุกรานกันอยู่ ต้องฉีกก่อน");
        if (bound(s, nat.id, to.id) || wed(s, nat.id, to.id)) return fail("ประเทศที่ผูกพันกันอยู่ปล้นกันไม่ได้");
        if (to.player && !to.online) return fail("เจ้าของประเทศไม่อยู่ ปล้นทางทะเลไม่ได้");
        const tp = portOf(s, to) || { x: to.cx, y: to.cy }; f.to = to.id; f.tx = tp.x + 0.5; f.ty = tp.y + 0.5;
      } else {                                       // ไปเกาะสมบัติที่ใกล้ที่สุดซึ่งยังมีสมบัติ (ถ้าหมดทุกเกาะก็ไปเกาะใกล้สุด)
        let bi = 0, bd = 1e9; S.isles.forEach((q, i) => { const d = hyp(q.x - port.x, q.y - port.y) + (q.ready > s.t ? 1e5 : 0); if (d < bd) { bd = d; bi = i; } });
        f.isle = bi; f.tx = S.isles[bi].x + 0.5; f.ty = S.isles[bi].y + 0.5;
      }
      nat.ships = 0; S.fleets.push(f);
      return { ok: true, n: f.n };
    }
    case "dig": {                                    // ผู้เล่นเข้าร่างล่องเรือไปขุดสมบัติบนเกาะเอง
      const q = S.isles[cmd.isle]; if (!q) return fail("ไม่พบเกาะ");
      if (!portOf(s, nat)) return fail("ต้องมีท่าเรือก่อน");
      if (!s.people.some(p => p.alive && p.nation === nat.id && p.controlled)) return fail("ต้องเข้าร่างไปขุดเอง");
      if (q.ready > s.t) return fail(`สมบัติถูกขุดไปแล้ว จะกลับมาในอีก ${Math.ceil((q.ready - s.t) / DAY)} วัน`);
      q.ready = s.t + 3 * DAY; nat.gold += 200; nat.ess = (nat.ess || 0) + 1;
      return { ok: true, gold: 200 };
    }
    case "marry": {
      const to = s.nations[cmd.target]; if (!to || to.id === nat.id) return fail("เลือกประเทศไม่ถูกต้อง");
      if (spouseOf(s, nat.id) >= 0) return fail("ราชวงศ์เราเกี่ยวดองกับประเทศอื่นอยู่แล้ว ต้องหย่าก่อน");
      if (spouseOf(s, to.id) >= 0) return fail("ราชวงศ์นั้นเกี่ยวดองกับประเทศอื่นอยู่แล้ว");
      if (bound(s, nat.id, to.id)) return fail("เจ้าประเทศราชกับเมืองขึ้นเกี่ยวดองกันไม่ได้");
      if (to.player ? !allied(s, nat.id, to.id) : relOf(s, nat.id, to.id) < 10) return fail(to.player ? "ต้องมีสนธิสัญญากับผู้เล่นคนนั้นก่อน จึงถือว่าเขายินยอม" : "ความสัมพันธ์ยังไม่ดีพอ (ต้อง +10 ขึ้นไป) ส่งของขวัญก่อน");
      if (nat.gold < 100) return fail("ต้องมีสินสอด 100 ทอง");
      nat.gold -= 100; to.gold += 100; S.wed.push([nat.id, to.id, 1]); relate(s, nat.id, to.id, 30);
      sendConsort(s, api, nat, to); sendConsort(s, api, to, nat);
      api.news(s, to, "jubilee", `ราชวงศ์เราเกี่ยวดองกับ${nat.name}แล้ว ได้สินสอด 100 ทอง ทั้งสองประเทศได้ทองวันละ 10 และโจมตีกันไม่ได้จนกว่าจะหย่า`, to.cx, to.cy, "อภิเษกสมรส", "good");
      api.news(s, nat, "jubilee", `ราชวงศ์เราเกี่ยวดองกับ${to.name}แล้ว เชื้อพระวงศ์ของแต่ละฝ่ายย้ายไปอยู่อีกเมือง ทั้งสองประเทศได้ทองวันละ 10 และโจมตีกันไม่ได้ ตราบที่คู่อภิเษกทั้งสองยังมีชีวิตและยังไม่หย่า`, nat.cx, nat.cy, "อภิเษกสมรส", "good");
      return { ok: true };
    }
    case "divorce": {
      const sp = spouseOf(s, nat.id); if (sp < 0) return fail("ไม่ได้เกี่ยวดองกับใคร");
      S.wed = S.wed.filter(w => w[0] !== nat.id && w[1] !== nat.id); relate(s, nat.id, sp, -40);
      for (const p of s.people) if (p.alive && p.consort && ((p.nation === nat.id && p.consort === sp + 1) || (p.nation === sp && p.consort === nat.id + 1))) sendHome(s, api, p);
      api.news(s, s.nations[sp], "nobles", `${nat.name}ประกาศหย่าขาดจากราชวงศ์เรา`, nat.cx, nat.cy, "ราชวงศ์แตกหัก", "bad");
      return { ok: true };
    }
  }
  return null;
}
