// Balance probe: how much each upgrade/perk system multiplies a hero's damage and toughness.
// Run: node game/tools/balance.mjs        (read-only: imports game/src, changes nothing on disk)
// Everything is applied through the game's own functions where one exists (skUp, brPick, learn, advance, upgrade,
// socket, setRune, awakeUp, wmAdd/wsUp/wsPick, dragonUp, addStats, achieve ...). Where plain save-data has to be
// written directly (h.rep, h.lvls, nation.plv, it.set, counters behind achievements) it is listed in NOTES.
const SRC = new URL("../src/", import.meta.url).href;
const { generateWorld } = await import(SRC + "world.js");
const S = await import(SRC + "sim.js"), ACT = await import(SRC + "action.js"), GR = await import(SRC + "gear.js"), HN = await import(SRC + "hunter.js");
const CF = await import(SRC + "config.js"), PE = await import(SRC + "peril.js"), SKL = await import(SRC + "skills.js"), BL = await import(SRC + "blade.js");
const SOUL = await import(SRC + "soul.js"), EX = await import(SRC + "extra.js"), PARTY = await import(SRC + "party.js"), WSK = await import(SRC + "wskill.js");

const DT = 1 / 30, T0 = Date.now(), NOTES = new Set(), note = t => NOTES.add(t);
const R0 = n => Math.round(n), R2 = n => (Number.isFinite(n) ? +n.toFixed(2) : n), R1 = n => (Number.isFinite(n) ? +n.toFixed(1) : n);
const big = n => (n >= 1e15 ? n.toExponential(2) : n >= 1e12 ? (n / 1e12).toFixed(2) + "T" : n >= 1e9 ? (n / 1e9).toFixed(2) + "B" : n >= 1e6 ? (n / 1e6).toFixed(2) + "M" : n >= 1e4 ? (n / 1e3).toFixed(1) + "k" : String(Math.round(n)));

/* ---------- systems (each one is a separate toggle) ---------- */
const SYS = {
  rank: "hunter rank S + 16 achievements",
  stats: "stat points (max budget) incl. 15 milestone perks",
  skillLv: "skill levels 10 (8 book slots + ult + class skill)",
  skillBr: "skill evolution branches (needs skill levels)",
  mastery: "skill mastery 5 stars (all slots)",
  weapon: "weapon mastery 10 + weapon-skill lv5 + branch 'sharp'",
  soul: "soul tree (soulPts budget) + 2 keystones + bloodline core",
  adv: "class advancement tier 3",
  enh: "gear enhancement +10 (and legacy bag.weapon/armor +9)",
  gems: "atk gems socketed in every worn piece",
  sets: "set bonuses (3 king + 3 hunter-shadow + 1)",
  runes: "runes (pow + split on path slots, pow + off-element on class slot)",
  awake: "awakening lv5, kept active",
  form: "race form (beast / dragon lv100), kept active",
  nation: "nation path level 100 (heroMul, skillPower, hp perk) + dragon hoard",
};
const ALL = Object.fromEntries(Object.keys(SYS).map(k => [k, 1]));
const only = (...ks) => Object.fromEntries(ks.map(k => [k, 1]));

const GEAR_TYPES = [0, 6, 9, 10, 11, 7, 8];             // sword, heavy armor, helm, gloves, boots, ring, necklace
const SET_OF = { weapon: 3, helm: 3, armor: 3, gloves: 0, boots: 0, charm: 0, charm2: 1 };
const SOUL_ORDER = ["edge", "crit", "cdmg", "combo", "exec", "hunt", "rage", "sunder", "edge2", "seize", "pierce", "kBlade",
  "might", "haste", "flow", "cycle", "focus", "finish", "elem", "might2", "rouse", "kSang", "core", "echo", "brew",
  "cheer", "banner", "muster", "march", "legion", "front", "mark", "rally", "general", "mend", "aura",
  "thick", "skin", "leech", "regen", "parry", "second", "will", "thorn", "thick2", "ward", "escort",
  "swift", "wise", "blink", "wing", "bounty", "evade", "ride", "hawk", "ambush", "scout", "luck"];
// branch choice per category [lv3, lv6, lv10] -> index 0/1 (damage first)
const BR_PICK = { blast: [1, 0, 0], summon: [1, 1, 0], buff: [1, 0, 0], control: [0, 0, 1], support: [1, 0, 1] };

function buildHero(nation, cls, lvl, lvls, sys, opt = {}) {
  const s = S.createSim(generateWorld()); S.command(s, { type: "join", nation });
  const p = s.people.find(q => q.nation === nation && q.alive && !q.child); p.cls = cls; p.lvl = lvl; p.xp = 0;
  const a = ACT.createAction(s); a.onSlay = () => {}; ACT.enter(a, p);
  const log = []; a.texts.push = function (t) { log.push(t); return Array.prototype.push.call(this, t); };      // read-only tap on floating combat text (damage numbers)
  const bag = a.bag, h = HN.H(bag), P = CF.PATHS[nation], info = { nation, cls, lvl, lvls, sys, fail: [] };
  h.lvls = lvls; bag.gold = 0;
  if (sys.rank) { h.rep = 30000; Object.assign(h, { kills: 1500, elites: 80, bosses: 12, floors: 5, goldWon: 2000, maxUp: 10, quests: 10, wkt: ["blood", "ice", "orc", "harvest", "arcane"] }); }
  // gear: rank S at hero level, deterministic roll
  let k = 1, id = 9000; const rnd = () => (k = (k * 16807) % 2147483647) / 2147483647;
  for (const ty of GEAR_TYPES) { const it = GR.makeGear(rnd, id++, ty, 5, lvl, 4, 0); delete it.set; bag.items.push(it); ACT.equip(bag, it); }
  const worn = () => Object.entries(bag.eq).filter(([sl]) => sl !== "off");
  if (sys.sets) for (const [sl, it] of worn()) it.set = SET_OF[sl] ?? 1;
  if (sys.enh) { bag.gold = 1e9; for (const [, it] of worn()) for (let i = 0; i < 400 && (it.up || 0) < HN.MAX_UP; i++) HN.upgrade(bag, it, 0); bag.gold = 0; bag.weapon = 9; bag.armor = 9; }
  if (sys.gems) { h.gems = 20; for (const [, it] of worn()) if (!HN.socket(bag, it, "atk")) info.fail.push("gem"); }
  if (sys.adv) { const A = HN.ADV[cls], i = (A[1].atk || 1) > (A[0].atk || 1) ? 1 : 0; if (!HN.advance(bag, cls, lvl, i)) info.fail.push("adv1"); HN.advanceUp(bag, cls, lvl); HN.advanceUp(bag, cls, lvl); info.adv = HN.advTier(bag, cls); }
  if (sys.rank) HN.achieve(bag);
  if (sys.stats) {
    const budget = HN.statLeft(h), add = { str: 0, per: 0, int: 0, agi: 0, vit: 0 }; let left = budget;
    if (sys.stats === 49) { for (const q in add) { add[q] = Math.min(49, left); left -= add[q]; } }
    else { for (let r = 0; r < 3; r++) for (const q in add) if (left >= 50) { add[q] += 50; left -= 50; } add.str += left; }
    if (!HN.addStats(bag, add)) info.fail.push("stats"); info.st = { ...h.st };
  }
  if (sys.skillLv) {
    SKL.skSync(bag, nation);
    if (P.ults) { const e = SKL.ultPick(bag, nation, 0); if (e) info.fail.push("ult:" + e); }
    for (let L = 0; L < SKL.SK_MAX; L++) for (const i of SKL.SLOTS) if (SKL.hasSk(nation, i)) SKL.skUp(bag, i, nation);
    info.sl = h.sl.join(",");
  }
  if (sys.skillBr) for (const i of SKL.SLOTS) {
    if (!SKL.hasSk(nation, i)) continue; const def = i === SKL.CLS ? SKL.clsDef(cls, bag) : SKL.skDef(nation, i, null, h.ul); if (!def) continue;
    const pick = BR_PICK[SKL.catOf(def.type)]; for (let q = 0; q < 3; q++) if (SKL.skLv(bag, i) >= SKL.BR_LV[q]) SKL.brPick(bag, i, q, pick[q]);
  }
  if (sys.mastery) for (const i of SKL.SLOTS) if (SKL.hasSk(nation, i)) SKL.mxAdd(bag, i, 1000);
  if (sys.weapon) { BL.wmAdd(h, cls, BL.WM_XP[BL.WM_MAX]); for (let j = 1; j <= 4; j++) { for (let q = 0; q < BL.WS_MAX; q++) BL.wsUp(h, cls, j); BL.wsPick(h, cls, j, 1); } }
  if (sys.soul) {
    h.tower = 201; h.rd = (1 << Math.min(8, PARTY.RAIDS.length)) - 1;
    SOUL.soulOf(h); const total = opt.soulInf ? 1e9 : HN.soulPts(h);
    for (let more = true; more;) { more = false; for (const nid of SOUL_ORDER) while (SOUL.soulLearn(h, nid, lvls + 1, total, nation)) more = true; }
    const r = SOUL.ranks(h); info.soul = `${SOUL.spentAll(r)}/${opt.soulInf ? "inf" : total}`; info.keys = Object.keys(r).filter(q => q[0] === "k" && r[q] > 0).join("+"); info.core = r.core || 0;
  }
  if (sys.runes) {
    h.runes = { pow: 12, split: 12, frost: 2, fire: 2 }; h.rs = {};
    for (const i of SKL.SLOTS) { if (!SKL.hasSk(nation, i)) continue; EX.setRune(bag, i, "pow"); EX.setRune(bag, i, i === SKL.CLS ? (EX.PATH_EL[nation] === "frost" ? "fire" : "frost") : "split"); }
  }
  if (sys.awake) { h.shard = 999; for (let i = 0; i < EX.AWAKE_MAX; i++) EX.awakeUp(bag); info.awake = EX.awakeLv(bag); }
  if (sys.form && P.form) { if (P.id === "dragon") { bag.gold = 1e9; while (SKL.dragonUp(bag)); bag.gold = 0; } info.form = SKL.formOpen(bag, nation) ? 1 : 0; if (!info.form) info.fail.push("form locked"); }
  if (sys.nation) { s.nations[nation].plv = CF.PATH_MAX; if (P.hoard) { s.nations[nation].gold = Math.max(s.nations[nation].gold || 0, 2000); bag.gold = 2000; } }
  ACT.enter(a, p); p.hp = ACT.maxHp(a, p);
  return { s, a, p, h, bag, P, info, log, useAwake: !!sys.awake && EX.awakeLv(bag) > 0, useForm: !!(sys.form && info.form) };
}

/* ---------- arena: a gate of the hero's own level ---------- */
const GATE_LV = [10, 30, 60, 100, 150, 220];
function gateOf(lvl) {
  let rank = 0; for (let i = 0; i < GATE_LV.length; i++) if (lvl >= GATE_LV[i]) rank = i; const red = lvl >= 300 ? 1 : 0;
  const bk = rank >= 5 ? "bloodknight" : rank === 4 ? "iceemp" : "dgboss", D = CF.MONSTERS[bk];      // main.js gateBoss() with gate id 0
  return { tag: "gate", id: 0, rank, red, run: 0, lvl, kinds: PE.GATE_MOBS[bk] || PE.GATE_SETS[0],
    boss: { kind: bk, name: bk, hp: D.hp * (1 + rank * 0.3) * (red ? 1.3 : 1), dmg: D.dmg * (1 + rank * 0.1) * (red ? 1.15 : 1) } };   // main.js enterGate()
}
function enterGate(E, lvl) {
  const g = gateOf(lvl); E.gateLvl = lvl; ACT.enterCave(E.a, 100, g.rank + 1, "gate", g);
  const ms = E.a.monsters, norm = ms.filter(m => !m.inst && !m.wild && !m.elite), boss = ms.find(m => m.inst);
  E.gate = g; E.norm = norm; E.boss = boss; E.all = ms.slice();
  E.mobHp = norm.reduce((x, m) => x + m.max, 0) / norm.length; E.mobDmg = norm.reduce((x, m) => x + m.dmg, 0) / norm.length; E.bossHp = boss.max; E.bossDmg = boss.dmg;
  E.px = E.p.x; E.py = E.p.y;
}
const cloneMob = (E, src, o) => ({ ...src, id: E.a.nextId++, st: null, el: null, dot: null, kx: 0, ky: 0, cd: 0.4, wind: 0, flash: 0, ...o });
function wipe(E, keepArmy) {
  const a = E.a; a.zones.length = 0; a.shots.length = 0; a.hazards.length = 0; a.seq.length = 0; a.texts.length = 0; a.events.length = 0;
  if (!keepArmy) { a.allies.length = 0; a.army.length = 0; }
  const aw = a.buff.awake; a.buff = {}; if (aw > 0) a.buff.awake = aw; a.bmods = {}; a.guard = 0; a.shield = 0; a.heat = 0; a.fury = 0; a.chain = { step: 0, t: -9, last: "" }; a.ac = 0; a.acT = -9; a.combo = 0;
  a.chg = 0; a.chgCd = 0; a.secCd = 0; a.atkCd = 0; a.skillCd = 0; a.pcd.fill(0); a.fcd.fill(0); a.wcd = {}; a.castC = 0; a.lastCast = a.now; a.calm = 0; a.second = 0;
  a.mp = SKL.manaMax(a.bag, E.p.lvl); E.p.hp = ACT.maxHp(a, E.p); E.p.x = E.px; E.p.y = E.py; a.face.x = 1; a.face.y = 0;
}
// one frame against target d (pinned next to the hero). Returns { dmg, hits: [numbers shown on screen] }
const NUM = /^(\d+)!?$/;
function frame(E, d, input, heal = true) {
  const a = E.a, p = E.p; if (!a.hero) return { dmg: 0, hits: [] };
  if (d) { d.x = p.x + 1.2; d.y = p.y; d.kx = d.ky = 0; d.hp = d.max; d.fogT = 0; }      // target never dies and never drops below 30% (execute bonuses are not measured)
  if (E.hold && a.buff.awake > 0 && a.buff.awake < 2) a.buff.awake += 10;      // "kept active": top the 20 s awakening timer up
  const h0 = d ? d.hp : 0; E.log.length = 0; ACT.update(a, DT, { mx: 0, my: 0, ...input });
  const hits = []; if (d) for (const t of E.log) { const m = NUM.exec(t.text); if (m && Math.abs(t.x - d.x) < 3 && Math.abs(t.y - d.y) < 3) hits.push(+m[1]); }
  if (heal && a.hero) p.hp = ACT.maxHp(a, p);
  return { dmg: d ? Math.max(0, h0 - d.hp) : 0, hits };
}
function prep(E, keepBurst) {      // awakening / form are held active for the whole measurement
  const a = E.a, p = E.p;
  if (E.useForm && !a.form) { a.formCd = 0; a.mp = SKL.manaMax(a.bag, p.lvl); ACT.special(a); a.formCd = 0; if (!a.form) E.info.fail.push("form not entered"); }
  if (E.useAwake && !(a.buff.awake > 5)) { const z = a.zones.length, al = a.allies.length, d = a.monsters[0], hp = d && d.hp; a.buff.awake = 0; a.rage = 100; ACT.update(a, DT, { mx: 0, my: 0, awake: true });
    if (!(a.buff.awake > 0)) E.info.fail.push("awake not triggered"); if (!keepBurst) { a.zones.length = z; a.allies.length = al; a.buff.hunt = 0; a.buff.frenzy = 0; if (d) d.hp = hp; } }
}
function run(E, d, secs, inputFn, heal) {
  let tot = 0, max = 0, n = 0; const N = Math.round(secs / DT);
  for (let i = 0; i < N; i++) { const r = frame(E, d, inputFn ? inputFn(i) : {}, heal); tot += r.dmg; for (const v of r.hits) { n++; if (v > max) max = v; } if (!r.hits.length && r.dmg > 0 && !max) max = r.dmg; }
  return { tot, max, n, dps: tot / secs };
}
const dummy = (E, src) => { const d = cloneMob(E, src, { hp: 1e18, max: 1e18, dmg: 0, speed: 0, mech: 0, x: E.p.x + 1.2, y: E.p.y }); E.a.monsters.length = 0; E.a.monsters.push(d); return d; };

// damage the hero takes from one landed hit of a same-level normal gate mob (the real mob AI attacks an idle hero).
// Read from the red "-N" text hurtHero() shows. Hero HP is topped up each frame; if a hit still kills (bare hero), the hero re-enters.
function takenTest(E) {
  const a = E.a, p = E.p, gold = a.bag.gold, HURT = /^-(\d+)$/; let sum = 0, n = 0, max = 0, t = 0, deaths = 0, m;
  const setup = () => { wipe(E); prep(E, false); m = cloneMob(E, E.norm[0], { hp: 1e13, max: 1e13, dmg: E.mobDmg, elite: false, alert: 9 }); a.monsters.length = 0; a.monsters.push(m); };
  setup();
  for (; t < 30 && n < 30 && deaths < 20; t += DT) {
    p.hp = ACT.maxHp(a, p); m.x = p.x + 0.9; m.y = p.y; m.kx = m.ky = 0; m.hp = m.max; m.frozen = 0; m.cc = 0; m.st = null; E.log.length = 0;
    ACT.update(a, DT, { mx: 0, my: 0 });
    for (const q of E.log) { const r = q.color === "#ff6a5a" && HURT.exec(q.text); if (r) { sum += +r[1]; n++; max = Math.max(max, +r[1]); } }
    if (!a.hero) { deaths++; a.bag.gold = gold; ACT.enter(a, p); enterGate(E, E.gateLvl); setup(); }
  }
  a.bag.gold = gold; p.hp = ACT.maxHp(a, p);
  return { hit: n ? sum / n : 0, n, perSec: sum / t, max, deaths };
}
// every castable thing, one clean cast each; returns the biggest total and the biggest single number
const CAST_REP = 3, BASIC_S = 30;
function castTest(E) {
  const a = E.a, p = E.p, list = [];
  for (const i of SKL.SLOTS) if (i !== SKL.CLS && SKL.hasSk(p.nation, i) && SKL.skLv(a.bag, i) > 0) list.push(["path" + i, { path: i }]);
  list.push(["class", { skill: true }]);
  if (!E.useForm) { for (let j = 1; j <= 4; j++) if (WSK.wskDef(p.cls, j)) list.push(["weapon" + j, { wsk: j }]); list.push(["charge", null]); }
  let best = { name: "-", tot: 0 }, bestHit = 0;
  for (const [name, inp] of list) {
    let tot = 0, mx = 0;
    const acc = r => { tot += r.tot / CAST_REP; mx = Math.max(mx, r.max); };
    for (let rep = 0; rep < CAST_REP; rep++) {
      wipe(E); const d = dummy(E, E.norm[0]); prep(E, false);
      if (inp) { acc(run(E, d, DT, () => inp)); acc(run(E, d, 2.5, null)); }
      else { acc(run(E, d, 1.3, () => ({ charge: true }))); acc(run(E, d, 2.5, null)); }
    }
    if (tot > best.tot) best = { name, tot }; if (mx > bestHit) bestHit = mx;
  }
  return { best, bestHit };
}
// 20 s: every skill slot whenever ready, basic attack otherwise (allies' damage lands on the same target)
function rotation(E, d, secs) {
  const a = E.a, p = E.p, skip = {}, slots = SKL.SLOTS.filter(i => i !== SKL.CLS && SKL.hasSk(p.nation, i) && SKL.skLv(a.bag, i) > 0).sort((x, y) => (y === SKL.ULT) - (x === SKL.ULT));
  let casts = 0;
  const r = run(E, d, secs, () => {
    const inp = { attack: true }, cds = a.form ? a.fcd : a.pcd;
    if (E.useAwake && a.rage >= 100 && !(a.buff.awake > 0)) inp.awake = true;
    for (const i of slots) { const c = i === SKL.ULT ? a.pcd : cds; if (c[i] <= 0 && !(skip[i] > a.now)) { inp.path = i; skip[i] = a.now + 0.5; break; } }
    if (a.skillCd <= 0) inp.skill = true;
    if (!a.form) { const w = a.wcd[p.cls] || [0, 0, 0, 0]; for (let j = 1; j <= 4; j++) if (w[j - 1] <= 0 && !(skip["w" + j] > a.now)) { inp.wsk = j; skip["w" + j] = a.now + 0.3; break; } }
    return inp;
  });
  return { ...r, casts: a.castC || casts };
}
// necro / shadow need corpses: kill the gate's own pack next to the hero through the real kill path, then undo the level-ups
function seedCorpses(E) {
  const a = E.a, p = E.p, h = E.h, lv = p.lvl, lvls = h.lvls; a.monsters.length = 0;
  for (const m of E.all) if (!m.inst && !m.wild) { m.x = p.x + 1.5; m.y = p.y + (a.monsters.length % 5 - 2) * 0.6; a.monsters.push(m); ACT.finish(a, m); }
  a.monsters.length = 0; p.lvl = lv; p.xp = 0; h.lvls = lvls; a.buff.reap = 0; a.rage = 0; a.texts.length = 0; a.dealt = 0; return a.corpses.length;
}

function measure(nation, cls, lvl, lvls, sys, opt = {}) {
  const E = buildHero(nation, cls, lvl, lvls, sys, opt), a = E.a, p = E.p; enterGate(E, opt.gateLvl || lvl);
  const out = { E, info: E.info, mobHp: E.mobHp, mobDmg: E.mobDmg, bossHp: E.bossHp, bossKind: E.gate.boss.kind };
  wipe(E); prep(E, false); out.hp = ACT.maxHp(a, p); out.form = a.form || "";
  { wipe(E); const d = dummy(E, E.norm[0]); prep(E, true); E.hold = 1; const c0 = a.combo || 0, r = run(E, d, BASIC_S, () => ({ attack: true })); out.swings = (a.combo || 0) - c0; out.basicMax = r.max; out.basicDps = r.dps; out.basicMean = out.swings ? r.tot / out.swings : 0; }
  { const c = castTest(E); out.cast = c.best.tot; out.castName = c.best.name; out.castHit = c.bestHit; }
  { wipe(E); const d = dummy(E, E.boss); prep(E, true); const r = run(E, d, 15, () => ({ attack: true })); out.bossBasicDps = r.dps; out.bossBasicMax = r.max; E.hold = 0; }
  { wipe(E); if (opt.corpses) out.corpses = seedCorpses(E); wipe(E, true); const d = dummy(E, E.boss); a.rage = 0; prep(E, true); const r = rotation(E, d, 20); out.rotDps = r.dps; out.rotMax = r.max; out.casts = r.casts; out.allies = a.allies.length; }
  out.bestHit = Math.max(out.basicMax, out.castHit, out.bossBasicMax || 0, out.rotMax || 0);
  const tk = takenTest(E); out.taken = tk.hit; out.takenN = tk.n; out.takenPerSec = tk.perSec; out.deaths = tk.deaths;      // last: a lethal hit resets the arena
  return out;
}

/* ================= OUTPUT A: marginal multiplier of each system ================= */
function tableA(nation, cls, lvl, lvls) {
  const base = measure(nation, cls, lvl, lvls, {}), P = CF.PATHS[nation];
  console.log(`\n=== A. Marginal multipliers · nation ${nation} (${P.id}) ${cls} · body level ${lvl} · emperor level ${lvls} · target: red rank-S gate, mob level ${lvl} ===`);
  console.log(`bare hero = level ${lvl}, rank-S gear of level ${lvl} (rolled affixes + rank-S specials, no set, +0, no gem), hunter rank E, skills at start values [slot0=1, class=1], weapon skills 1-4 unlocked at lv0`);
  console.log(`bare numbers: basic max hit ${big(base.basicMax)} · basic DPS ${big(base.basicDps)} · best skill cast ${big(base.cast)} (${base.castName}) · rotation DPS on boss ${big(base.rotDps)} · max HP ${big(base.hp)} · mob hit taken ${big(base.taken)} (${R2(base.hp / base.taken)} hits survivable)`);
  console.log(`target: same-level mob HP ${big(base.mobHp)} dmg ${big(base.mobDmg)} · boss (${base.bossKind}) HP ${big(base.bossHp)}`);
  console.log(`columns are multipliers vs the reference row · basic DPS = ${BASIC_S} s of auto-attack (6 s is too noisy with ~47% crit x3.3) · skill cast = mean of ${CAST_REP} clean casts, 2.5 s window · rotation = 20 s all skills on cooldown + basic, on the gate boss`);
  const rows = [], x = (v, b) => (b > 0 ? R2(v / b) : "n/a");
  const row = (label, m, ref, refName) => { rows.push({ system: label, "vs": refName || "bare", "basic max hit x": x(m.basicMax, ref.basicMax), "basic DPS x": x(m.basicDps, ref.basicDps), "best skill cast x": x(m.cast, ref.cast), "cast": m.castName, "rotation DPS x": x(m.rotDps, ref.rotDps), "max HP x": x(m.hp, ref.hp), "mob hit taken x": x(m.taken, ref.taken), "EHP x": x(m.hp / (m.taken || 1), ref.hp / (ref.taken || 1)) }); return m; };
  const one = (key, label, sys, opt) => row(label || SYS[key], measure(nation, cls, lvl, lvls, sys || only(key), opt), base);
  one("rank");
  const st = one("stats"); console.log("   stats allocation:", JSON.stringify(st.info.st));
  one("stats49", "stat points 49 each (245 pts, NO milestone perk)", { stats: 49 });
  const sl = one("skillLv");
  row("  + " + SYS.skillBr, measure(nation, cls, lvl, lvls, only("skillLv", "skillBr")), sl, "skill lv10");
  row("  + " + SYS.mastery, measure(nation, cls, lvl, lvls, only("skillLv", "mastery")), sl, "skill lv10");
  row("  + " + SYS.runes, measure(nation, cls, lvl, lvls, only("skillLv", "runes")), sl, "skill lv10");
  one("mastery", "mastery stars alone (start skills only)"); one("runes", "runes alone (start skills only)");
  one("weapon");
  const so = one("soul"); console.log(`   soul tree: spent ${so.info.soul} · keystones ${so.info.keys} · core ${so.info.core}`);
  const si = one("soul", "soul tree, UNLIMITED points (still max 2 keystones)", only("soul"), { soulInf: 1 }); console.log(`   soul tree unlimited: spent ${si.info.soul} · keystones ${si.info.keys}`);
  one("adv"); one("enh"); one("gems"); one("sets"); one("awake");
  if (P.form) one("form"); else rows.push({ system: SYS.form, vs: "bare", "basic max hit x": "n/a (nation has no form; see table B)" });
  one("nation");
  const all = row("ALL systems together", measure(nation, cls, lvl, lvls, ALL), base);
  const allInf = measure(nation, cls, lvl, lvls, ALL, { soulInf: 1 }); row("ALL systems, soul points unlimited", allInf, base);
  console.table(rows);
  console.log(`   ALL-on soul tree: spent ${all.info.soul} · keystones ${all.info.keys} · core ${all.info.core} | unlimited: spent ${allInf.info.soul}`);
  console.log(`ALL-on absolute: basic max hit ${big(all.basicMax)} · basic DPS ${big(all.basicDps)} · best cast ${big(all.cast)} (${all.castName}) · rotation DPS ${big(all.rotDps)} · max HP ${big(all.hp)} · mob hit taken ${big(all.taken)} (${R2(all.hp / all.taken)} hits survivable)`);
  if (all.info.fail.length) console.log("   could not apply:", [...new Set(all.info.fail)].join(", "));
  return { base, all };
}

/* ================= OUTPUT B: ALL systems on, every nation ================= */
const KEEP = {};
function tableB() {
  console.log(`\n=== B. ALL systems on · class sword for every nation (PATHS define no default class) · lv100 -> rank B gate (mob lv100) · lv300 -> red rank S gate (mob lv300) · last block: lv300 hero in the normal rank S gate (mob lv220) ===`);
  const rows = [];
  for (const [lvl, gl] of [[100, 100], [300, 300], [300, 220]]) for (let n = 0; n < CF.PATHS.length; n++) {
    const P = CF.PATHS[n], vars = P.form ? [["human", { ...ALL, form: 0 }], [P.id === "dragon" ? "dragon form" : "beast form", ALL]] : [["", ALL]];
    for (const [vn, sys] of vars) {
      let m; try { m = measure(n, "sword", lvl, lvl, sys, { gateLvl: gl, corpses: P.id === "necro" || P.id === "shadow" }); } catch (e) { rows.push({ "hero lv": lvl, "mob lv": gl, nation: P.id, error: String(e.message).slice(0, 60) }); continue; }
      if (n === 5) KEEP[lvl + "/" + gl] = m;
      rows.push({ "hero lv": lvl, "mob lv": gl, nation: P.id + (vn ? " (" + vn + ")" : ""), "mob HP": big(m.mobHp), "mean dmg per swing": big(m.basicMean), "swings to kill mob": R1(m.mobHp / (m.basicMean || 1)), "..with max hit": R2(m.mobHp / (m.basicMax || 1)), "best cast / mob HP": R2(m.cast / m.mobHp),
        "boss": m.bossKind, "boss HP": big(m.bossHp), "boss TTK basic s": R1(m.bossHp / (m.bossBasicDps || 1)), "boss TTK rotation s": R2(m.bossHp / (m.rotDps || 1)), "rot DPS": big(m.rotDps), "casts/20s": m.casts, "allies": m.allies,
        "hero HP": big(m.hp), "mob hit": big(m.taken), "mob hits survivable": R1(m.hp / (m.taken || 1)), "best hit % own HP": R0(100 * m.bestHit / m.hp) });
      if (m.info.fail.length) note(`B ${P.id} lv${lvl}: ${[...new Set(m.info.fail)].join(", ")}`);
    }
  }
  console.table(rows);
}

/* ================= OUTPUT C: XP per kill ================= */
function xpKill(E, m) {
  const p = E.p, h = E.h, lv = p.lvl, lvls = h.lvls; p.xp = 0; ACT.finish(E.a, m);
  let xp = p.xp; for (let l = lv; l < p.lvl; l++) xp += ACT.xpNeed(l);
  p.lvl = lv; p.xp = 0; h.lvls = lvls; return xp;
}
function tableC() {
  const EV = PARTY.EVENT, D = CF.MONSTERS[EV.boss];
  console.log(`\n=== C. XP per kill as % of xpNeed(level) · same-level gate (mob level = hero level) · event boss = ${EV.boss} (fixed level ${EV.lvl}) · measured through the real kill path (ACT.finish) ===`);
  const rows = [];
  for (const lvl of [50, 100, 150, 200, 250, 299]) for (const [tag, sys] of [["bare (gear xp affix only)", {}], ["ALL on", ALL]]) {
    const E = buildHero(5, "sword", lvl, lvl, sys), need = ACT.xpNeed(lvl); enterGate(E, lvl);
    const xm = xpKill(E, E.norm[0]), bk = E.gate.boss.kind, xb = xpKill(E, E.boss);
    ACT.leaveCave(E.a); ACT.enterCave(E.a, 993, Math.round(EV.lvl / 10), "event", { tag: "event", run: 0, lvl: EV.lvl, kinds: EV.mobs, boss: { kind: EV.boss, name: D.name, hp: D.hp, dmg: D.dmg * 3 } });   // main.js enterEvent()
    const eb = E.a.monsters.find(m => m.inst), xe = xpKill(E, eb), xpMul = ACT.heroMods(E.a, E.p).xp;
    rows.push({ lvl, hero: tag, "xp mult": R2(xpMul), "xpNeed": big(need), "normal mob xp": big(xm), "mob %": R2(100 * xm / need), "mobs per level": R0(need / xm), "gate boss": bk, "boss xp": big(xb), "boss %": R1(100 * xb / need), "event boss xp": big(xe), "event %": R1(100 * xe / need), "levels gained from event boss": R1(xe / need) });
  }
  console.table(rows);
  console.log("xp formula (action.js:585): xp = MONSTERS[kind].xp * m.lvl * (elite ? 3 : 1) * mods.xp * rk  ·  rk = 1 for bosses (no level-gap penalty), gapK*fatigue for normal mobs");
}

/* ================= OUTPUT D: extras found in action.js ================= */
function tableD(nation, cls, lvl, lvls) {
  console.log(`\n=== D. Extra multipliers checked on the ALL-on hero ===`);
  const rows = [];
  { // combo / status finisher: weapon skill on a target that carries the path status from another cast
    const E = buildHero(nation, cls, lvl, lvls, { ...ALL, awake: 0, runes: 0 }); enterGate(E, lvl);
    const one = pre => { let sum = 0; for (let rep = 0; rep < 8; rep++) for (let j = 1; j <= 4; j++) { wipe(E); const d = dummy(E, E.norm[0]); if (pre) { run(E, d, DT, () => ({ path: 0 })); run(E, d, 1, null); } sum += run(E, d, DT, () => ({ wsk: j })).tot + run(E, d, 2, null).tot; } return sum / 8; };
    const clean = one(false), combo = one(true);
    rows.push({ check: `nation ${nation}: 4 weapon skills, each cast after path skill 0 (status combo + finisher + chain step)`, without: big(clean), with: big(combo), x: R2(combo / clean), formula: "action.js:509-510 CHAIN_K[step] * (1+COMBO_K) * finisher() * (1+0.2*soul.finish) (finisher: first hit only)" });
  }
  { // 6 s vs 30 s noise + what one mob hit does to a hero without toughness systems
    const E = buildHero(nation, cls, lvl, lvls, ALL); enterGate(E, lvl); const a = E.a;
    wipe(E); dummy(E, E.norm[0]); const m0 = ACT.heroMods(a, E.p); a.rage = 100; ACT.update(a, DT, { mx: 0, my: 0, awake: true }); const m1 = ACT.heroMods(a, E.p);
    rows.push({ check: `nation ${nation}: awakening on top of everything else (mods.atk; mods.cd ${R2(m0.cd)} -> ${R2(m1.cd)})`, without: R2(m0.atk), with: R2(m1.atk), x: R2(m1.atk / m0.atk), formula: "action.js:90 m.atk *= awakePow(lv) (1.40 at lv5) - multiplies the whole additive atk sum; cd *= 0.7" });
  }
  try { // stored shadows: +2% atk each, cap +30%
    const E = buildHero(1, cls, lvl, lvls, { ...ALL, awake: 0 }); enterGate(E, lvl); const a = E.a;
    wipe(E); dummy(E, E.norm[0]); const before = ACT.heroMods(a, E.p).atk;
    wipe(E); const nC = seedCorpses(E); a.mp = 1e9;
    for (let i = 0; i < 60 && a.corpses.length; i++) { a.pcd.fill(0); ACT.update(a, DT, { mx: 0, my: 0, path: 0 }); a.mp = 1e9; }
    const out = a.allies.length; ACT.special(a); const army = a.army.slice(); wipe(E, true); for (const u of army) if (!a.army.includes(u)) a.army.push(u);
    dummy(E, E.norm[0]); ACT.update(a, DT, { mx: 0, my: 0 }); const stored = a.stored, atk = ACT.heroMods(a, E.p).atk;
    rows.push({ check: `shadow nation: ${stored} shadows stored in body (${nC} corpses seeded, ${out} extracted by skill) (mods.atk)`, without: R2(before), with: R2(atk), x: R2(atk / before), formula: "action.js:97 m.atk *= 1 + min(0.3, stored*0.02) - multiplies the whole additive atk sum" });
  } catch (e) { rows.push({ check: "stored shadows", without: "could not apply: " + String(e.message).slice(0, 70) }); }
  { // poison finisher doubles the running DoT (action.js finisher(): m.dot.d *= 2, no cap). Sequence dependent, so try a few RNG offsets.
    const res = [];
    for (let k = 0; k < 6; k++) { const E = buildHero(3, cls, lvl, lvls, ALL); enterGate(E, lvl); const a = E.a; for (let q = 0; q < k * 7; q++) a.rand();
      wipe(E); const d = dummy(E, E.boss); a.rage = 0; prep(E, true); let dot0 = 0, dotMax = 0; const r = run(E, d, 20, (() => { const skip = {}; return () => { if (d.dot) { if (!dot0) dot0 = d.dot.d; dotMax = Math.max(dotMax, d.dot.d); }
        const inp = { attack: true }; for (const i of SKL.SLOTS) if (i !== SKL.CLS && a.pcd[i] <= 0 && SKL.skLv(a.bag, i) > 0 && !(skip[i] > a.now)) { inp.path = i; skip[i] = a.now + 0.5; break; } if (a.skillCd <= 0) inp.skill = true;
        const w = a.wcd[cls] || [0, 0, 0, 0]; for (let j = 1; j <= 4; j++) if (w[j - 1] <= 0 && !(skip["w" + j] > a.now)) { inp.wsk = j; skip["w" + j] = a.now + 0.3; break; } return inp; }; })());
      res.push({ dps: r.dps, dot0, dotMax }); }
    const lo = res.reduce((x, y) => (y.dps < x.dps ? y : x)), hi = res.reduce((x, y) => (y.dps > x.dps ? y : x));
    rows.push({ check: "plague nation: 20 s rotation DPS on gate boss, 6 RNG offsets (lowest vs highest run); biggest DoT tick " + big(hi.dotMax) + " from first tick " + big(hi.dot0), without: big(lo.dps), with: big(hi.dps), x: R2(hi.dps / lo.dps), formula: "action.js finisher(): poison -> m.dot.d *= 2 on every finisher, no cap; zones re-stamp the status so finishers repeat" });
  }
  console.table(rows);
}

/* ================= OUTPUT E: why open-world monsters die in one hit ================= */
function tableE(base, all) {
  // action.js:29 HARD_HP = 3 · action.js:490 world mob hp = def.hp * HARD_HP * ease * (1 + 0.4*(lvl-1)) * lvHp(lvl) · gate mobs: (1 + 0.35*(lvl-1)) and x3 (cave.ak)
  const orc = CF.MONSTERS.orc, hpW = L => orc.hp * 3 * (1 + 0.4 * (L - 1)) * ACT.lvHp(L), top = v => { let L = 0; while (L < 400 && hpW(L + 1) <= v) L++; return L; };
  console.log(`\n=== E. Open-world mobs: level is set by distance ring and world threat (action.js:486), NOT by hero level. Highest world-mob level (orc, non-elite) that dies to ONE hit ===`);
  const rows = [], add = (label, m) => rows.push({ hero: label, "mean dmg per swing": big(m.basicMean), "one-swing kill up to mob lv": top(m.basicMean), "max basic hit": big(m.basicMax), "one-shot (max basic) up to mob lv": top(m.basicMax), "best skill cast": big(m.cast), "one-cast kill up to mob lv": top(m.cast), "same-level world mob HP": big(hpW(m.info.lvl)) });
  add("fire sword lv300 bare", base); add("fire sword lv300 ALL on", all); if (KEEP["100/100"]) add("fire sword lv100 ALL on", KEEP["100/100"]);
  console.table(rows);
}

const { base, all } = tableA(5, "sword", 300, 300);
tableB();
tableC();
tableD(5, "sword", 300, 300);
tableE(base, all);

console.log("\n=== NOTES ===");
[
  "Save-data written directly (no setter exists in src): h.lvls, h.rep + kill/quest counters behind achievements (then HN.achieve), h.tower/h.rd (soul point sources), h.gems/h.shard/h.runes stock, bag.gold for costs, it.set, nation.plv / nation.gold, bag.weapon/bag.armor.",
  "Milestone perks (MILES/msOn) are derived from h.st, so they cannot be toggled apart from stat points; the '49 each' row brackets them.",
  "Skill evolution branches cannot be picked without skill levels (brPick needs lv 3/6/10), so branches, mastery and runes are also shown on top of the 'skill lv10' row.",
  "Old talent TREE (hunter.js TREE, h.sk) is dead data: mods() never reads h.sk; soul.js replaced it (soulOf only uses h.sk to flag a refund). Not applied.",
  "Race book passives (book.js RACE[*].mods/hit) have no upgrade state of their own: they come with skill levels and fire inside the casts/rotation measured here.",
  "Not applied (world state or one-shot/conditional): grand relics (atk x1.1 / taken x0.9 / cd x0.9), weather, daily 'glass' modifier (atk x1.3), party aura/front (soul), kReap (+25% atk 4 s after a kill), stealth/vanish first-hit x1.5-2.5 and meditation x1.1 (train.js), weapon element art, charge/secret art inside the rotation, mounts, h.bonus stat points from daily quests (+1/day, no cap).",
  "Awakening/form are held active for every measurement (rage refilled); real uptime of awakening is partial. In form, HP is reset each frame so the dragon form's HP drain is not modelled.",
  "Hero HP and the target HP (1e18) are refilled every frame during damage tests, so low-HP execute bonuses (soul exec +24%, branch exec x1.4, hunt x1.5) and soul rage never trigger; mana is real (full at start, real regen) in the 20 s rotation.",
  "TTK = boss max HP / measured DPS on the real boss object pinned next to the hero (boss-only multipliers and repeat-skill resist apply; boss mechanics/dodging are not modelled). PvP proxy ignores the defender's armor/taken and pvpK.",
  "Gear: affixes are a deterministic roll, not the per-affix maximum; weapon variant 0 (balanced).",
].forEach(t => console.log("- " + t));
for (const t of NOTES) console.log("- " + t);
console.log(`\ndone in ${((Date.now() - T0) / 1000).toFixed(1)} s`);
