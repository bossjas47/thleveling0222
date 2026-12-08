// ชั้นแอ็กชัน: ตอนผู้เล่นสิงร่างตัวละคร เดินและต่อสู้แบบเรียลไทม์ (หน่วยเวลาเป็นวินาทีจริง)
// ไม่แตะ DOM เลย เพื่อย้ายไปรันบนเซิร์ฟเวอร์ได้ภายหลัง ส่วนวาดภาพอ่านสถานะจากที่นี่อย่างเดียว
import { CFG, CLASSES, MONSTERS } from "./config.js";
import { T, passable } from "./world.js";
import { slay } from "./sim.js";

const SIGHT = 9, WILD = CFG.TERRITORY + 3;         // ระยะที่สัตว์ประหลาดเห็นเรา / ห่างเมืองเท่าไรจึงเริ่มมีสัตว์ประหลาด
const HABITAT = {
  [T.GRASS]: ["slime", "wolf", "goblin"], [T.FOREST]: ["wolf", "goblin", "goblin"], [T.SWAMP]: ["slime", "slime", "skeleton"],
  [T.DESERT]: ["skeleton", "skeleton", "goblin"], [T.BEACH]: ["slime", "skeleton"], [T.TUNDRA]: ["wolf", "golem"],
  [T.SNOW]: ["golem", "wolf"], [T.MOUNT]: ["golem", "goblin"],
};

export function createAction(sim) {
  let seed = (sim.world.seed ^ 0x5bd1e995) | 0;
  return {
    sim, hero: null, monsters: [], shots: [], texts: [], events: [],
    bag: { gold: 0, potions: 2, weapon: 0, armor: 0 },   // ของติดตัวผู้เล่น อยู่ครบแม้เปลี่ยนร่าง
    face: { x: 1, y: 0 }, moving: false, swing: 0, atkCd: 0, skillCd: 0, guard: 0, calm: 0, hurt: 0, spawnIn: 0,
    fallen: null, nextId: 1,
    rand() { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), seed | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; },
  };
}

export const maxHp = (a, p) => CLASSES[p.cls].hp + (p.lvl - 1) * 14 + a.bag.armor * 12;
export const xpNeed = lvl => Math.round(20 * Math.pow(lvl, 1.5));
const power = (a, p) => CLASSES[p.cls].atk.dmg + (p.lvl - 1) * 2 + a.bag.weapon * 3;

export function enter(a, person) {
  a.hero = person; a.fallen = null;
  if (!(person.hp > 0)) person.hp = maxHp(a, person);
  a.atkCd = a.skillCd = a.guard = a.swing = 0;
}
export function leave(a) { a.hero = null; for (const m of a.monsters) if (m.beast) m.beast.wrapped = false; a.monsters.length = 0; a.shots.length = 0; }

function walkable(a, x, y) {
  const n = a.sim.world.n;
  return x >= 0 && y >= 0 && x < n && y < n && passable(a.sim.world.tile[(y | 0) * n + (x | 0)]);
}
function capitalDist(a, x, y) {
  let d = 1e9;
  for (const nat of a.sim.nations) d = Math.min(d, Math.hypot(nat.cx + 0.5 - x, nat.cy + 0.5 - y));
  return d;
}
function moveBy(a, o, dx, dy, wildOnly) {
  const ok = (x, y) => walkable(a, x, y) && (!wildOnly || capitalDist(a, x, y) > WILD - 2);
  if (ok(o.x + dx, o.y)) o.x += dx;
  if (ok(o.x, o.y + dy)) o.y += dy;
}
const say = (a, x, y, text, color) => a.texts.push({ x, y, text, color, t: 0 });

function spawn(a) {
  const h = a.hero, ang = a.rand() * 6.283, d = 12 + a.rand() * 9, x = h.x + Math.cos(ang) * d, y = h.y + Math.sin(ang) * d;
  if (!walkable(a, x, y)) return;
  const cd = capitalDist(a, x, y);
  if (cd < WILD) return;
  const kinds = HABITAT[a.sim.world.tile[(y | 0) * a.sim.world.n + (x | 0)]];
  if (!kinds) return;
  const kind = kinds[Math.floor(a.rand() * kinds.length)], def = MONSTERS[kind], lvl = 1 + Math.floor((cd - WILD) / 22);
  const hp = Math.round(def.hp * (1 + 0.35 * (lvl - 1)));
  a.monsters.push({ id: a.nextId++, kind, lvl, x, y, hp, max: hp, dmg: def.dmg * (1 + 0.25 * (lvl - 1)), cd: 0, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0 });
}

function hit(a, m, dmg, kx, ky) {
  const p = a.hero;
  dmg = Math.max(1, Math.round(dmg * (0.9 + a.rand() * 0.2)));
  const crit = a.rand() < 0.1; if (crit) dmg *= 2;
  m.hp -= dmg; m.flash = 0.14; m.kx = kx * 5; m.ky = ky * 5;
  say(a, m.x, m.y - 0.8, crit ? `${dmg}!` : String(dmg), crit ? "#ffd24a" : "#ffffff");
  a.events.push({ type: "hit", x: m.x, y: m.y - 0.4, ang: Math.atan2(ky, kx) });
  if (m.hp > 0) return;
  const def = MONSTERS[m.kind], gold = Math.round(def.gold * m.lvl * (0.7 + a.rand() * 0.6));
  a.events.push({ type: "poof", x: m.x, y: m.y });
  a.bag.gold += gold; p.xp += def.xp * m.lvl;
  say(a, m.x, m.y - 1.3, `+${def.xp * m.lvl} ประสบการณ์ · +${gold} ทอง`, "#9fe08a");
  const r = a.rand();
  if (r < 0.12) { a.bag.potions++; say(a, p.x, p.y - 1.6, "ได้ยาฟื้นพลัง", "#ff9ab0"); }
  else if (r < 0.16 && a.bag.weapon < 9) { a.bag.weapon++; say(a, p.x, p.y - 1.6, `ได้อาวุธดีขึ้น (+${a.bag.weapon})`, "#ffd24a"); }
  else if (r < 0.2 && a.bag.armor < 9) { a.bag.armor++; say(a, p.x, p.y - 1.6, `ได้เกราะดีขึ้น (+${a.bag.armor})`, "#8fd0ff"); }
  while (p.xp >= xpNeed(p.lvl)) {
    p.xp -= xpNeed(p.lvl); p.lvl++; p.hp = maxHp(a, p);
    a.events.push({ type: "levelup", x: p.x, y: p.y });
    say(a, p.x, p.y - 2, `เลเวลอัป! เลเวล ${p.lvl}`, "#ffe27a");
  }
}
// โจมตีทุกตัวในวง (cx, cy, r) ถ้าให้ arc มาด้วยจะนับเฉพาะตัวที่อยู่ในมุมหน้า
function sweep(a, cx, cy, r, dmg, dir, arc) {
  let n = 0;
  for (const m of a.monsters) {
    const dx = m.x - cx, dy = m.y - cy, d = Math.hypot(dx, dy);
    if (m.hp <= 0 || d > r + 0.4) continue;
    if (arc !== undefined && d > 0.5) { let da = Math.atan2(dy, dx) - dir; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > arc) continue; }
    hit(a, m, dmg, d > 0.01 ? dx / d : Math.cos(dir), d > 0.01 ? dy / d : Math.sin(dir)); n++;
  }
  return n;
}
function nearest(a, range) {
  let best = null, bd = range;
  for (const m of a.monsters) { const d = Math.hypot(m.x - a.hero.x, m.y - a.hero.y); if (m.hp > 0 && d < bd) { bd = d; best = m; } }
  return best;
}
const shoot = (a, ang, dmg, c, kind) => a.shots.push({ x: a.hero.x, y: a.hero.y - 0.4, vx: Math.cos(ang) * c.atk.speed, vy: Math.sin(ang) * c.atk.speed, life: c.atk.range / c.atk.speed, dmg, splash: c.atk.splash || 0, kind });

function attack(a) {
  const p = a.hero, c = CLASSES[p.cls], k = c.atk, tgt = nearest(a, k.kind === "shot" ? k.range : k.range + 1.2);
  if (tgt) { const d = Math.hypot(tgt.x - p.x, tgt.y - p.y) || 1; a.face.x = (tgt.x - p.x) / d; a.face.y = (tgt.y - p.y) / d; }
  const dir = Math.atan2(a.face.y, a.face.x);
  a.atkCd = k.cd; a.swing = 0.2; a.calm = 0;
  if (k.kind === "shot") shoot(a, dir, power(a, p), c, p.cls);
  else { sweep(a, p.x, p.y, k.range, power(a, p), dir, k.arc); a.events.push({ type: "slash", x: p.x + a.face.x * 0.8, y: p.y - 0.4 + a.face.y * 0.8, ang: dir, size: k.range }); }
}

function skill(a) {
  const p = a.hero, c = CLASSES[p.cls], sk = c.skill, dmg = power(a, p) * sk.power;
  const tgt = nearest(a, Math.max(sk.radius, 7));
  if (tgt && sk.type !== "heal" && sk.type !== "guard" && sk.type !== "spin") { const d = Math.hypot(tgt.x - p.x, tgt.y - p.y) || 1; a.face.x = (tgt.x - p.x) / d; a.face.y = (tgt.y - p.y) / d; }
  const dir = Math.atan2(a.face.y, a.face.x);
  a.skillCd = sk.cd; a.swing = 0.3; a.calm = 0;
  say(a, p.x, p.y - 1.7, sk.name, "#ffe9a0");
  switch (sk.type) {
    case "spin": sweep(a, p.x, p.y, sk.radius, dmg); a.events.push({ type: "slash", x: p.x, y: p.y - 0.4, ang: dir, size: sk.radius * 1.5 }, { type: "slash", x: p.x, y: p.y - 0.4, ang: dir + Math.PI, size: sk.radius * 1.5 }); break;
    case "slam": sweep(a, p.x + a.face.x * 1.6, p.y + a.face.y * 1.6, sk.radius, dmg); a.events.push({ type: "blast", x: p.x + a.face.x * 1.6, y: p.y + a.face.y * 1.6, size: sk.radius }); break;
    case "punch": sweep(a, p.x, p.y, sk.radius, dmg, dir, 1.0); a.events.push({ type: "blast", x: p.x + a.face.x, y: p.y - 0.3 + a.face.y, size: 1.2 }); break;
    case "guard": a.guard = sk.power; sweep(a, p.x, p.y, sk.radius, dmg * 0.1); break;
    case "heal": { const amt = Math.round(maxHp(a, p) * sk.power); p.hp = Math.min(maxHp(a, p), p.hp + amt); say(a, p.x, p.y - 1.2, `+${amt}`, "#7dff9a"); a.events.push({ type: "heal", x: p.x, y: p.y }); break; }
    case "volley": for (const o of [-0.24, 0, 0.24]) shoot(a, dir + o, dmg, c, p.cls); break;
    case "blast": { const bx = tgt ? tgt.x : p.x + a.face.x * 4, by = tgt ? tgt.y : p.y + a.face.y * 4; sweep(a, bx, by, sk.radius, dmg); a.events.push({ type: "blast", x: bx, y: by, size: sk.radius }); break; }
    case "dash": {
      for (let i = 0; i < sk.radius * 4; i++) { const ox = p.x, oy = p.y; moveBy(a, p, a.face.x * 0.25, a.face.y * 0.25); if (ox === p.x && oy === p.y) break; if (i % 3 === 0) for (const m of a.monsters) if (m.hp > 0 && !m.dashed && Math.hypot(m.x - p.x, m.y - p.y) < 1.1) { m.dashed = true; hit(a, m, dmg, a.face.x, a.face.y); } }
      for (const m of a.monsters) m.dashed = false;
      a.events.push({ type: "slash", x: p.x - a.face.x, y: p.y - 0.4 - a.face.y, ang: dir, size: 2.4 });
      break;
    }
    case "blink": {
      const m = nearest(a, sk.radius);
      if (m) { const bx = m.x + a.face.x * 0.9, by = m.y + a.face.y * 0.9; a.events.push({ type: "poof", x: p.x, y: p.y }); if (walkable(a, bx, by)) { p.x = bx; p.y = by; a.face.x = -a.face.x; a.face.y = -a.face.y; } hit(a, m, dmg, -a.face.x, -a.face.y); a.events.push({ type: "slash", x: m.x, y: m.y - 0.4, ang: Math.atan2(a.face.y, a.face.x), size: 2 }); }
      else for (let i = 0; i < 12; i++) moveBy(a, p, a.face.x * 0.25, a.face.y * 0.25);
      break;
    }
  }
}

function hurtHero(a, m) {
  const p = a.hero;
  let dmg = Math.max(1, Math.round(m.dmg * (0.85 + a.rand() * 0.3) - a.bag.armor));
  if (a.guard > 0) dmg = Math.max(1, Math.round(dmg * 0.2));
  p.hp -= dmg; a.calm = 0; a.hurt = 0.25;
  say(a, p.x, p.y - 1.2, `-${dmg}`, "#ff6a5a");
  if (p.hp > 0) return;
  a.fallen = { name: p.name, lvl: p.lvl, by: MONSTERS[m.kind].name };
  a.events.push({ type: "poof", x: p.x, y: p.y });
  slay(a.sim, p.id, `ถูก${MONSTERS[m.kind].name}สังหาร`);
  leave(a);
}

// input: { mx, my (-1..1), attack, skill, potion }
export function update(a, dt, input) {
  for (let i = a.texts.length - 1; i >= 0; i--) { const t = a.texts[i]; t.t += dt; if (t.t > 1.1) a.texts.splice(i, 1); }
  const p = a.hero;
  if (!p) return;
  if (!p.alive) { a.fallen = { name: p.name, lvl: p.lvl, by: null }; leave(a); return; }   // ตายจากเหตุอื่น เช่น อดอาหารหรือแก่
  const c = CLASSES[p.cls];
  a.atkCd -= dt; a.skillCd -= dt; a.swing -= dt; a.guard -= dt; a.calm += dt; a.hurt -= dt;

  const len = Math.hypot(input.mx, input.my);
  a.moving = len > 0.15;
  if (a.moving) {
    const k = Math.min(1, len) / len, sp = c.speed * (a.guard > 0 ? 0.6 : 1) * dt;
    moveBy(a, p, input.mx * k * sp, input.my * k * sp);
    if (a.swing <= 0) { a.face.x = input.mx / len; a.face.y = input.my / len; }
  }
  if (input.attack && a.atkCd <= 0) attack(a);
  if (input.skill && a.skillCd <= 0) skill(a);
  if (input.potion && a.bag.potions > 0 && p.hp < maxHp(a, p)) { a.bag.potions--; const amt = Math.round(maxHp(a, p) * 0.5); p.hp = Math.min(maxHp(a, p), p.hp + amt); say(a, p.x, p.y - 1.2, `+${amt}`, "#7dff9a"); a.events.push({ type: "heal", x: p.x, y: p.y }); }
  if (a.calm > 5) p.hp = Math.min(maxHp(a, p), p.hp + maxHp(a, p) * 0.03 * dt);

  // ลูกธนูและลูกเวท
  for (let i = a.shots.length - 1; i >= 0; i--) {
    const s = a.shots[i]; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
    let m = null;
    for (const q of a.monsters) if (q.hp > 0 && Math.hypot(q.x - s.x, q.y - 0.4 - s.y) < 0.65) { m = q; break; }
    if (m) {
      const d = Math.hypot(s.vx, s.vy);
      if (s.splash) { sweep(a, m.x, m.y, s.splash, s.dmg); a.events.push({ type: "blast", x: m.x, y: m.y, size: s.splash }); } else hit(a, m, s.dmg, s.vx / d, s.vy / d);
    }
    if (m || s.life <= 0 || !walkable(a, s.x, s.y + 0.4) && a.sim.world.tile[((s.y + 0.4) | 0) * a.sim.world.n + (s.x | 0)] >= T.MOUNT) a.shots.splice(i, 1);
  }

  // สัตว์ประหลาด
  // ฝูงที่บุกเมือง (มาจากตัวจำลอง) เข้ามาอยู่ในการต่อสู้เมื่ออยู่ใกล้
  for (const b of a.sim.beasts) if (!b.wrapped && !b.gone && b.hp > 0 && Math.hypot(b.x - p.x, b.y - p.y) < 30) {
    b.wrapped = true;
    a.monsters.push({ id: b.id, kind: b.kind, lvl: b.lvl, x: b.x, y: b.y, hp: b.hp, max: b.max, dmg: b.dmg, cd: 0, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, beast: b });
  }
  a.spawnIn -= dt;
  if (a.spawnIn <= 0) { a.spawnIn = 0.4; if (a.monsters.length < 8) spawn(a); }
  for (let i = a.monsters.length - 1; i >= 0; i--) {
    const m = a.monsters[i], def = MONSTERS[m.kind];
    const dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy);
    const b = m.beast;
    if (b && (b.gone || b.hp <= 0) && m.hp > 0) m.hp = 0;                    // ชาวบ้านปราบไปแล้ว
    if (m.hp <= 0 || d > 34) { if (b) { b.wrapped = false; if (m.hp <= 0) { b.hp = 0; b.gone = true; } } a.monsters.splice(i, 1); continue; }
    if (b) {
      if (d > SIGHT + 3) { m.x = b.x; m.y = b.y; m.hp = Math.min(m.hp, b.hp); continue; }   // ยังไกล ให้ตัวจำลองพาเดิน
      b.hold = a.sim.t + 3; b.x = m.x; b.y = m.y; b.hp = m.hp;
    }
    m.flash -= dt; m.cd -= dt;
    if (m.kx || m.ky) { moveBy(a, m, m.kx * dt, m.ky * dt); m.kx *= 0.8; m.ky *= 0.8; if (Math.abs(m.kx) + Math.abs(m.ky) < 0.2) m.kx = m.ky = 0; }
    if (m.wind > 0) {                                   // ง้างก่อนตี หลบออกนอกระยะทัน
      m.wind -= dt;
      if (m.wind <= 0 && d < 1.5) { hurtHero(a, m); if (!a.hero) return; }
    } else if (d < 1.05) { if (m.cd <= 0) { m.wind = 0.4; m.cd = 1.3; } }
    else if (d < SIGHT + (b ? 3 : 0)) { moveBy(a, m, dx / d * def.speed * dt, dy / d * def.speed * dt, !b); m.dirX = dx < 0 ? -1 : 1; }
    else {
      m.wt -= dt;
      if (m.wt <= 0) { m.wt = 1.5 + a.rand() * 3; const an = a.rand() * 6.283, go = a.rand() < 0.6 ? 1 : 0; m.wx = Math.cos(an) * go; m.wy = Math.sin(an) * go; }
      moveBy(a, m, m.wx * def.speed * 0.35 * dt, m.wy * def.speed * 0.35 * dt, true);
      if (m.wx) m.dirX = m.wx < 0 ? -1 : 1;
    }
  }
}
