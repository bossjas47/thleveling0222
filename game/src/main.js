// หน้าจอเกม: วาดโลก รับการเลื่อน/ซูม/แตะ และเดินเวลา
import { terr } from "./terr.js";
import * as BD from "./body.js";
import * as HU from "./hunters.js";
import { initAdmin } from "./admin.js";
import * as PR from "./price.js";
import { ANT_AT, VERSION, WHATS_NEW, CFG, DUAL_CLS, SEASONS, TRAITS, BUILD, MAKES, POLICIES, JOBS, CLASSES, MONSTERS, DEEP_BOSSES, NEW_BOSSES, NATIONS, PATHS, RULER, TECH, OFFICES, SEASON_YEARS, VASSALS_TO_WIN, PATH_MAX, PATH_TIERS, PATH_UP, PATH_UP_TEXT, WTYPES, WEAPONS, craftItem, counter, beats } from "./config.js";
import { lv, rulerRank, knows, upCost, UPGRADABLE, UPTEXT, troopCap, office, lordOf, vassalsOf, bound, seasonYear, houseCap, plv, pathCost, maxHp as bldMaxHp, raidRank, raidUnits, ptyOf, WB_PTY, CITY, clv, cityGoals } from "./realm.js";
import { awayLen } from "./away.js";
import { generateWorld, tileRGB, hash, T, passable } from "./world.js";
import { groundRGB } from "./g5ground.js";
import { groundTile } from "./townground.js";
import { skyAt, haloCanvas, flameFrame, torchPost, torchSpots } from "./nightfx.js";
import * as NFX from "./necrofx.js";
import { createSim, step, clock, ageYears, isNight, command, serializeSim, restoreInto, bflag, wishable, PRIO_GROUPS, PRIO_NAMES, PRIO_STOP, PRIO_STOP_NAME, prioOf, inTerritory } from "./sim.js";
import { shortfall, buyTotal, feastWait, waitText } from "./treasury.js";
import { wallOn, wallState } from "./wall.js";
import { roadOn } from "./airoads.js";
import { buildSprites, TOOL, DECOR, villagerFrame, VIL } from "./sprites.js";
import { gearIc, heldSprite, frontierArt, catapultArt } from "./gearart.js";
import { frontier, POINT_KINDS, DUNGEON_FLOORS, townLimit, threat } from "./frontier.js";
import { waystones, wsNear, wsWarp, WS_FIND, WS_USE } from "./waystone.js";
import { meteors, MET } from "./meteor.js";
import { TOWN_SPECS, lifeMax, gearIt, NPC_SLOTS } from "./war.js";
import { gradeRGB } from "./grade.js";
import * as HN from "./hunter.js";
import * as LGD from "./legend.js";
import * as WLV from "./wlevel.js";
import * as EX from "./extra.js";
import { skyOf, SKY } from "./climate.js";
import { g5, g5Key, g5Hall, g5Site } from "./g5art.js";
import { animalSheet, AW, AH, AFOOT, ACOLS } from "./faunaart.js";
import { ARMY, armyCap, soldiersOf, draftRoom } from "./army.js";
import { faunaStats, SPECIES, penCap } from "./fauna.js";
import { wallArt } from "./wallart.js";
import { FIRE } from "./fire.js";
import { createJuice } from "./juice.js";
import { g5ui } from "./g5ui.js";
import { sysInit, bossBar, sysLevel, sysLow, sysTodo, sysNation, crestUrl } from "./sysui.js";
setInterval(() => sysNation(typeof me === "number" && me >= 0 && NATIONS[me] ? NATIONS[me].color : null, me), 400);
import { grand, RELICS as GRELICS, WONDERS, WONDER_PARTS } from "./grand.js";
import { civic, roadPlan, LUX, LAWS, LAW_MAX, law, RELICS, routeMax, routeIncome, seaRoute } from "./civic.js";
import { ENGINES, eng, morale, moraleName, war2, ransomCost, SUPPLY_RANGE } from "./siege.js";
import * as PTS from "./parts.js";
import * as ORE_FX from "../vendor/pixelfx/fx/pickups/mana-ore.js";
import * as RUNE_FX from "../vendor/pixelfx/fx/pickups/rune-stone.js";
import * as BR from "./bossrune.js";
import * as SOLD from "./soldier.js";
import { paint } from "./art.js";
import { NAVAL, SHIP_ST, shipsOf, berth as shipBerth, shipPrice, canTrade, hasMerchant, shipHp, shipMax } from "./naval.js";
import { shipArt, SHIP_COLS } from "./g5/ships.js";
import { peril, cursed, pillars, GATE_RANKS, GATE_COLORS, gateLvl, gateMobs, gateNeed, GATE_T, GATE_LIVE, GATE_ZONE_R, GATE_MOB_X, GATE_BOSS_DMG, GATE_RED_X, GATE_BOSS_HP, GATE_NODES, GATE_MINE_T, GATE_MINE_SOL, GATE_MINE_CIT, GATE_CIT_MAX, GATE_CIT_HP, gateStones, gateLeft, stonePrice, gateGold, gateEss, gateRep, gateGems, gateName, GATE_SETS, GATE_DAYS, PILLAR_R, CURSE_START, GATE_MOBS, DEEP_K } from "./peril.js";
import { runs, partyHp, runName, RAIDS, RAID_MIN, RAID_HP, EVENT, EVENT_HP, EVENT_HIT } from "./party.js";
import { AI_MODES, aiMode } from "./brain.js";
import { regions, regionAt, SURFACE, UNDER, SURVEY_COST, surveyed, RSIZE } from "./region.js";
import { corps, STANCES, MOUNT_COST, MERC_COST, MERC_DAYS, itemValue } from "./corps.js";
import { saga, CATA_YEAR, CHAMP_COST, CHAMP_SKILLS, champsOf, champLimit } from "./saga.js";
import { buildArt, HOUSE, STORE, CASTLE, CAMP, WONDER } from "./art.js";
import { tierArt, farmTier } from "./tierart.js";
import { fineArt } from "./frontart.js";
import { createNet } from "./net.js";
import { ZONES, ZONE_SIDE, zoneCount } from "./zone.js";
import { GOODS, GOOD_IDS, TAXES, SMITH, SHOP, price, capacity, hasMarket, feastCost, BANK_K, nameOf as dealName } from "./economy.js";
import { ECO } from "./art.js";
import { createTerrain, CH } from "./terrain.js";
import { createFxLayer, fxKnown } from "./fx.js";
import { WSK, WS_REQ, SWAP_CD, STATUS, PATH_ST, CHAIN_K, COMBO_K, wskDef } from "./wskill.js";
import * as SW from "./sword.js";
import { roarStun, addHunters, huntersOut, addMiners, minersOut, minersHome, createAction, enter, leave, shadeField, escort, special, slotInfo, brInfo, cloaked, soRefresh, wslot, wdef, swGauge, swapWeapon, rally, disband, troopsOut, rallyCap, ORDERS, strike, breakBone, shove, iceSlow, tombHit, tombCut, enterCave, leaveCave, finish, update as actUpdate, maxHp, xpNeed, SLOTS, KINDS, RARITY, itemText, itemScore, slotOf, equip, unequip, sellPrice, eqStat, gift as giftItems, giftT, shadeLink, shadeDrop, shadeSync, SHADE_FIELD, trInfo, trialText } from "./action.js";
import { RANKS, rankCounts, allied, leagued, relOf, relName, wellsNeeded, MOOD_BASE } from "./society.js";
import { LOY, loyOf, tribOf, garrOf, loyWhy, loyName, townLoy, townPays, loyFactors } from "./loyalty.js";
import { DIP, repOf, repName, trading, whyOf, offersTo, offerFrom, denounced } from "./diplo.js";
import { ic, iconURL } from "./icons.js";
import { sfx, evSfx, music, unlock, soundOn, toggleSound } from "./sound.js";
import { buildHeroArt, HERO } from "./heroart.js";
import * as SK from "./skills.js";
import * as GR from "./gear.js";
import { buildEmperorArt, EMP } from "./emperorart.js";
import { skillIcon, skillImg } from "./skillicons.js";
import { createLife, persona, moodWhy, family, lifeLog, lineOf, cobble, cityDeco } from "./townlife.js";
import * as WK from "./weekly.js";
import * as NE from "./nightev.js";
import { EM, emDue, emNext, gateShow, gateTrue, gateLabel, gateT, DBL } from "./peril.js";
import * as SS from "./season.js";
import * as MK from "./market.js";
import * as CW from "./cwar.js";
import * as BL from "./blade.js";
import { openSoul, soulOpen } from "./soului.js";
import { openStat, statOpen } from "./statui.js";
import * as SOUL from "./soul.js";
import { NECRO, artInfo, formMp, secMp, artMp, dashDist, heroMods, DASH_MP, gensOf, genRelease, GEN_ROLE, GEN_MAX, genStats } from "./action.js";
import { setOrder, ORDER_TH, ORDER_KEYS, ORDER_DESC, fireUp } from "./action.js";
import * as LD from "./loadout.js";
import * as BK from "./book.js";
import * as PD from "./padui.js";
import * as TRN from "./train.js";
import * as CU from "./cityui.js";
import { cityView, cityViewUpdate, cityDayTrack } from "./cityview.js";

const world = generateWorld(), origTiles = world.tile.slice(), sim = createSim(world, { fresh: true }), n = world.n;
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
const act = createAction(sim), hart = buildHeroArt(NATIONS), EA = buildEmperorArt();
const input = { mx: 0, my: 0, attack: false, skill: false, potion: false, mana: false, awake: false, path: -1, alt: false, aim: null, wsk: 0, swap: false, charge: false, art: false, trk: -1, rune: false, raise: false }, keys = new Set();
let stick = null;                        // จอยสติ๊กลอย: { id, x0, y0, x, y, run } หน่วยพิกเซลจอ
let padCfg = PD.loadPad(), keyCfg = PD.loadKeys(), keyOf = PD.keyMap(keyCfg), shiftOn = false, shiftAt = 0, runTold = false;      // ผังปุ่มและคีย์ที่ตั้งเอง (จำในเครื่อง)
const fxl = createFxLayer();
const juice = createJuice();
let net = null;                          // โหมดหลายคน: ตัวเชื่อมต่อกับเซิร์ฟเวอร์ (null = เล่นคนเดียวในเครื่อง)
window.__errRep = t => { if (net && net.err) net.err(t); };      // error บนจอ (แถบแดง) ส่งไปเซิร์ฟเวอร์ด้วย ผู้ดูแลดูได้ที่ /api/errs?room=
// ทุกคำสั่งต่อโลกผ่านทางนี้: เล่นคนเดียวใช้ทันที หลายคนส่งให้เซิร์ฟเวอร์แล้วรอผล
const order = (cmd, cb) => { if (cmd.type === "policy" && cmd.policy) guideMark("policy"); if (net) net.order(cmd, cb); else { const r = command(sim, cmd); if (cb) cb(r); } };
// บอสในดันปาร์ตี้: ให้คนเดียวคุมการเดินของบอส (เลขประเทศน้อยสุดที่อยู่ในห้อง) แล้วส่งตำแหน่งให้คนอื่น · เดิมต่างคนต่างเดินบอสเอง ตายแล้วเข้าใหม่เห็นบอสคนละที่
// คนคุมบอส: ถ้ามีคนในห้องส่งตำแหน่งบอสอยู่แล้ว ตามคนนั้น (คนเพิ่งตายแล้วกลับเข้ามา/เดินมาถึงทีหลังไม่แย่งคุม ไม่งั้นบอสเด้งกลับจุดเกิด) · ไม่มีใครคุม = คนที่เจอบอสเริ่มคุม · เริ่มพร้อมกันให้เลขประเทศน้อยกว่าคุม
function bossCasters(rid) { return sim.people.filter(q => q.controlled && q.alive && q.nation !== me && q.rh && q.rh.cv && q.rh.cv[0] === rid && q.rh.cv.length >= 5); }
function bossDriver(rid) {
  const cs = bossCasters(rid);
  if (party.drv === rid) { const lo = cs.find(q => q.nation < me); if (!lo) return me; party.drv = 0; return lo.nation; }
  if (cs.length) return cs.reduce((a, q) => (q.nation < a.nation ? q : a)).nation;
  party.drv = rid; return me;      // ยังไม่มีใครคุม: เราเจอบอสก่อน เราคุม (คนมาทีหลังตามเรา ไม่ดึงบอสกลับจุดเกิด)
}
function bossOut() { const C = act.cave, rid = C && C.inst && C.inst.run; if (!rid || party.drv !== rid) return []; const m = act.monsters.find(q => q.inst && q.hp > 0); return m ? [+m.x.toFixed(2), +m.y.toFixed(2)] : []; }
function bossFollow(rid, m) {
  const d = bossDriver(rid); if (d === me) return; const q = sim.people.find(o => o.controlled && o.alive && o.nation === d), cv = q && q.rh && q.rh.cv;
  if (!cv || cv[0] !== rid || cv.length < 5) return; const dx = cv[3] - m.x, dy = cv[4] - m.y, L = Math.hypot(dx, dy);
  if (L > 6) { m.x = cv[3]; m.y = cv[4]; } else { m.x += dx * 0.2; m.y += dy * 0.2; }      // ไกลมาก (เพิ่งเข้าห้อง) วางทันที · ใกล้ค่อยเลื่อนตาม
}
// มอนในโซนดันปาร์ตี้: คุมทีละตัวแบบเดียวกับบอส · ตัวที่เราเห็นใกล้ตัว (20 ช่อง สูงสุด 30 ตัว) ถ้ายังไม่มีใครคุม เราคุมแล้วส่งตำแหน่ง · มีคนคุมอยู่แล้วเดินตามคนนั้น · คุมพร้อมกันให้เลขประเทศน้อยกว่าคุม
const mobOwn = { rid: 0, own: new Set(), out: [] };
function mobCasters(rid) {
  const C = new Map(); for (const q of sim.people) if (q.controlled && q.alive && q.nation !== me && q.rh && q.rh.cv && q.rh.cv[0] === rid && Array.isArray(q.rh.mp)) { const M = q.rh.mp;
    for (let i = 0; i + 2 < M.length; i += 3) { const c = C.get(M[i]); if (!c || q.nation < c.n) C.set(M[i], { n: q.nation, x: M[i + 1], y: M[i + 2] }); } }
  return C;
}
function mobDrive(rid) {
  if (mobOwn.rid !== rid) { mobOwn.rid = rid; mobOwn.own.clear(); }
  const h = act.hero; if (!h) { mobOwn.out = []; return; } const C = mobCasters(rid), own = new Set(), out = [];
  const near = act.monsters.filter(m => m.ck !== undefined && !m.inst && m.hp > 0).map(m => [m, Math.hypot(m.x - h.x, m.y - h.y)]).sort((p, q) => p[1] - q[1]);
  for (const [m, d] of near) {
    if (!m.seenAt) m.seenAt = performance.now(); const c = C.get(m.ck), mine = out.length < 30 && d < 20 && (!c ? performance.now() - m.seenAt > 1000 : mobOwn.own.has(m.ck) && me < c.n);      // เพิ่งเห็นตัวนี้: รอ 1 วิ ดูก่อนว่ามีใครคุมอยู่ไหม
    if (mine) { own.add(m.ck); out.push(m.ck, +m.x.toFixed(2), +m.y.toFixed(2)); continue; }
    if (c) { const dx = c.x - m.x, dy = c.y - m.y; if (dx * dx + dy * dy > 36) { m.x = c.x; m.y = c.y; } else { m.x += dx * 0.2; m.y += dy * 0.2; } }      // คนอื่นคุม: เดินตาม (ไกลมากวางทันที)
  }
  mobOwn.own = own; mobOwn.out = out;
}
function mobOut() { const C = act.cave, rid = C && C.inst && C.inst.run; return rid && mobOwn.rid === rid && mobOwn.out.length ? mobOwn.out : undefined; }
const heroState = p => ({ x: +(act.cave ? act.cave.back.x : p.x).toFixed(2), y: +(act.cave ? act.cave.back.y : p.y).toFixed(2), hp: Math.round(p.hp), max: maxHp(act, p), lvl: p.lvl, xp: Math.round(p.xp), fx: +act.face.x.toFixed(2), fy: +act.face.y.toFixed(2), mv: act.moving ? 1 : 0, sw: act.swing > 0 ? 1 : 0, sc: swN, fm: act.form === "beast" ? 1 : act.form === "dragon" ? 2 : undefined, wc: act.wcls || undefined, ic: act.cave ? 1 : undefined, cv: act.cave && act.cave.inst && (act.cave.inst.run || act.cave.inst.arid) && !act.cave.inst.spec ? [act.cave.inst.run || act.cave.inst.arid, +p.x.toFixed(2), +p.y.toFixed(2), ...bossOut()] : undefined, al: alPack(p), au: auPack(), ev: evTake(), mp: mobOut(), wp: act.wp && act.wp.until > act.now ? act.wp.id : undefined });
// เอฟเฟกต์สกิลให้ผู้เล่นอื่นเห็น: เก็บเหตุการณ์ที่มีภาพ (ไม่รวมฟัน/โดน/ตาย) ส่งไปกับสถานะผู้กล้ารอบถัดไป · ไม่ส่งตอนอยู่ถ้ำคนเดียว
const EV_SKIP = new Set(["hit", "slash", "poof", "levelup", "dark", "summon", "rally", "form", "dash", "dsky"]);
let evOut = [];
const evRoom = () => !act.cave || !!(act.cave.inst && (act.cave.inst.run || act.cave.inst.arid) && !act.cave.inst.spec);
function evShare() {
  if (!act.hero || !evRoom()) return;
  for (const e of act.events) {
    if (evOut.length >= 12 || EV_SKIP.has(e.type) || !fxKnown(e.type) || !Number.isFinite(e.x) || !Number.isFinite(e.y)) continue;
    let o; if (e.o) { o = {}; let ok = true, n = 0; for (const k in e.o) { const v = e.o[k]; if (typeof v === "number" && Number.isFinite(v) || typeof v === "boolean") { if (++n <= 8) o[k] = typeof v === "number" ? +v.toFixed(2) : v; } else { ok = false; break; } } if (!ok) continue; }   // o ที่มีตัวคุมหรือวัตถุซ้อน: ส่งไม่ได้
    evOut.push([e.type, +e.x.toFixed(2), +e.y.toFixed(2), +(e.size || 1).toFixed(2), +(e.ang || 0).toFixed(2), o]);
  }
}
const evTake = () => { if (!evOut.length) return undefined; const r = evOut; evOut = []; return r; };
function remoteFx() {                                  // วาดเอฟเฟกต์สกิลของผู้เล่นอื่นที่อยู่ที่เดียวกับเรา (โลก หรือถ้ำปาร์ตี้เดียวกัน)
  const h = act.hero, rid = act.cave && act.cave.inst && (act.cave.inst.run || act.cave.inst.arid);
  if (act.cave && !rid) return;
  const vx = h ? h.x : (cv.width / 2 - cam.x) / cam.s, vy = h ? h.y : (cv.height / 2 - cam.y) / cam.s;
  for (const q of sim.people) {
    if (!q.controlled || !q.alive || q.nation === me || !q.rh || !Array.isArray(q.rh.ev) || q._ev === q.rh) continue;
    q._ev = q.rh;
    if (rid ? !(q.rh.cv && q.rh.cv[0] === rid) : (q.rh.cv || q.rh.ic)) continue;
    for (const [t, x, y, size, ang, o] of q.rh.ev) if (fxKnown(t) && Math.hypot(x - vx, y - vy) < 45) fxl.spawn(t, x, y, (size || 1) * 0.55, ANGLED.has(t) ? ang || 0 : 0, o || null);
  }
}
// ออร่าปาร์ตี้จากแผนภูมิวิญญาณ (ทัพปาร์ตี้ คุ้มกัน) ส่งให้เพื่อนรอบตัว
const auPack = () => { const r = SOUL.soulFx(HN.H(act.bag)).r, A = Math.min(2, r.aura | 0), E = Math.min(2, r.escort | 0); return A || E ? [A, E] : undefined; };
// รับออร่าจากเพื่อนที่อยู่ใกล้ (พันธมิตรบนแผนที่ หรือปาร์ตี้เดียวกันในดันเจี้ยน) · ไม่ซ้อนกัน เอาค่าสูงสุด
function partyAura() {
  const p = act.hero; if (!p || !net) { act.pAura = null; return; }
  const rid = act.cave && act.cave.inst && (act.cave.inst.run || act.cave.inst.arid); let at = 0, dr = 0;
  for (const q of sim.people) { if (!q.controlled || !q.alive || q.nation === me || !q.rh || !Array.isArray(q.rh.au)) continue;
    const cv = q.rh.cv, wbp = !rid && ptyOf(wbNow(), me), pos = rid ? (cv && cv[0] === rid ? [cv[1], cv[2]] : null) : (!cv && (allied(sim, me, q.nation) || (wbp && wbp.includes(q.nation))) ? [q.x, q.y] : null);   // ปาร์ตี้เรดบอสโลกได้ออร่าเหมือนพันธมิตร
    if (!pos || Math.hypot(pos[0] - p.x, pos[1] - p.y) > 6) continue; at = Math.max(at, 0.03 * q.rh.au[0]); dr = Math.max(dr, 0.05 * q.rh.au[1]); }
  act.pAura = at || dr ? { atk: at, dr } : null;
}
// กองทัพติดตามตัว (สูงสุด 24 ตัวที่ใกล้ที่สุด) ส่งไปกับสถานะผู้กล้า ให้ทุกเครื่องเห็นกองทัพของกันและกัน · ในถ้ำส่งเฉพาะถ้ำปาร์ตี้
function alPack(p) {
  if (!act.allies.length || (act.cave && !(act.cave.inst && (act.cave.inst.run || act.cave.inst.arid) && !act.cave.inst.spec))) return undefined;
  return act.allies.filter(u => u.hp > 0 && MONSTERS[u.kind]).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)).slice(0, 24)
    .map(u => [+u.x.toFixed(1), +u.y.toFixed(1), u.kind, Math.round(Math.max(0, u.hp) / (u.max || 1) * 100), u.tint === "shadow" || u.sum === "shadow" ? 1 : 0, u.id]);
}
// กองทัพของผู้เล่นอื่น (ตัวแทนภาพ ตามตำแหน่งที่เครื่องเขาส่งมา) · rid = ถ้ำปาร์ตี้ที่เราอยู่ (ไม่มี = โลก)
function remoteArmy(ents, rid, visF) {
  for (const q of sim.people) {
    if (!q.controlled || !q.alive || q.nation === me || !q.rh || !Array.isArray(q.rh.al)) continue;
    if (rid ? !(q.rh.cv && q.rh.cv[0] === rid) : q.rh.cv) continue;
    q.rh.al.forEach((e, i) => { if (!MONSTERS[e[2]] || (visF && !visF(e[0], e[1], 2))) return; const g = q._al && q._al[i] && q._al[i].kind === e[2] ? q._al[i] : ((q._al || (q._al = []))[i] = { id: q.id * 100 + i, kind: e[2], flash: 0, cd: 0, dirX: 1, max: 100, ghost: 1 });
      g.dirX = e[0] < (g.x === undefined ? e[0] : g.x) ? -1 : e[0] > g.x ? 1 : g.dirX; g.x = e[0]; g.y = e[1]; g.hp = e[3]; g.tint = e[4] ? "shadow" : undefined; ents.push({ y: g.y, m: g, ally: true }); });
  }
}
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
    const c = groundRGB(world, i, season), j = (hash(i % n, (i / n) | 0, 7) - 0.5) * 6, m = 1 + shade[i] * 1.4;
    d[i * 4] = c[0] * m + j; d[i * 4 + 1] = c[1] * m + j; d[i * 4 + 2] = c[2] * m + j; d[i * 4 + 3] = 255;
  }
  mapG.putImageData(img, 0, 0);
  paintedSeason = season;
}
function repaintDirty(season) {
  for (const i of sim.dirty) {
    terrain.invalidate(i);
    const c = groundRGB(world, i, season);
    mapG.fillStyle = `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
    mapG.fillRect(i % n, (i / n) | 0, 1, 1);
  }
  sim.dirty.length = 0;
}

/* ---------- ตำแหน่งลื่นไหล: ตัวจำลองขยับทีละนาทีเกม หน้าจอไล่ตามให้ต่อเนื่อง ---------- */
const smoothMap = new Map(); let smoothSweep = 0;
function smooth(key, x, y, dur) {
  const now = performance.now(); let m = smoothMap.get(key);
  if (!m) { m = { ax: x, ay: y, bx: x, by: y, t0: now, seen: now }; smoothMap.set(key, m); }
  const k = Math.min(1, (now - m.t0) / dur), cx = m.ax + (m.bx - m.ax) * k, cy = m.ay + (m.by - m.ay) * k;
  if (x !== m.bx || y !== m.by) { const far = Math.abs(x - cx) + Math.abs(y - cy) > (dur > 5000 ? 30 : 5); m.ax = far ? x : cx; m.ay = far ? y : cy; m.bx = x; m.by = y; m.t0 = now; }
  m.seen = now; m.x = cx; m.y = cy;
  return m;
}
/* ---------- ทางดิน: เชื่อมสิ่งก่อสร้างแต่ละหลังกับหลังที่ใกล้สุดที่ต่อถึงเมืองหลวงแล้ว ---------- */
let roads = [], roadKey = "";
// ทางในเมือง = ลานหน้าเมืองหลวง + ทางดินที่ชาวบ้านเดินจนสึกจริงใน sim (paths.js)
function buildRoads() {
  const set = new Set(), P = sim.realm && sim.realm.paths;
  for (const nat of sim.nations) { if (nat.dormant) continue; for (let dx = -1; dx <= 1; dx++) for (let dy = 2; dy <= 3; dy++) set.add((nat.cy + dy) * n + nat.cx + dx); }
  if (P) for (const k in P.on) set.add(+k);
  roads = [...set].filter(i => i >= 0 && i < n * n && world.tile[i] > T.WATER && world.tile[i] !== T.MOUNT && world.tile[i] !== T.PEAK && !(sim.bgrid[i] >= 0));
}

// พื้นในเมือง (townground.js): ช่อง → 0 ดินโคลนรอบอาคาร · 1 ทางดินจากรอยเดิน · 2 ถนนหิน (ถนนที่ผู้เล่นสร้าง และทางในเมืองขั้นตำบลขึ้นไป)
let townGround = new Map(), townKey = "";
const SOILT = new Set([T.GRASS, T.BEACH, T.DESERT, T.TUNDRA, T.SNOW, T.SWAMP]);
function buildTownGround() {
  const m = new Map(), soil = i => i >= 0 && i < n * n && SOILT.has(world.tile[i]);
  const mud = (cx, cy, r) => { for (let dy = -r - 1; dy <= r + 1; dy++) for (let dx = -r - 1; dx <= r + 1; dx++) { const i = (cy + dy) * n + cx + dx; if (soil(i) && !m.has(i) && dx * dx + dy * dy <= (r + 0.5) * (r + 0.5) * (0.6 + 0.8 * hash(cx + dx, cy + dy, 91))) m.set(i, 0); } };      // วงไม่เรียบ ขอบสุ่ม
  for (const nat of sim.nations) if (!nat.dormant) mud(nat.cx, nat.cy, 3);
  for (const b of sim.buildings) if (b.type !== "gone" && b.type !== "farm" && b.kind !== "farm" && b.type !== "palisade" && b.type !== "gate" && b.kind !== "palisade" && b.kind !== "gate") mud(b.x, b.y, 1);
  for (let pass = 0; pass < 2; pass++) {             // เกลี่ยขอบผืนโคลน: อุดช่องเว้าที่โคลนล้อม 3 ด้าน ตัดติ่งที่ยื่นออกไปช่องเดียว ขอบจะไม่เป็นฟันเลื่อย
    const add = [], cut = [], seen = new Set(), nb = i => (m.has(i - n) ? 1 : 0) + (m.has(i + n) ? 1 : 0) + (m.has(i - 1) ? 1 : 0) + (m.has(i + 1) ? 1 : 0);
    for (const i of m.keys()) { if (nb(i) <= (pass ? 0 : 1) && hash(i % n, (i / n) | 0, 93) < 0.7) cut.push(i); for (const j of [i - n, i + n, i - 1, i + 1]) if (!m.has(j) && !seen.has(j)) { seen.add(j); if (soil(j) && Math.abs(j % n - i % n) <= 1 && nb(j) >= 3) add.push(j); } }
    for (const i of cut) m.delete(i); for (const j of add) m.set(j, 0);
  }
  const stone = sim.nations.filter(o => !o.dormant && (o.clv || 1) >= 2);
  for (const i of roads) if (soil(i) || world.tile[i] === T.FOREST) { const x = i % n, y = (i / n) | 0; m.set(i, stone.some(o => Math.abs(o.cx - x) < 16 && Math.abs(o.cy - y) < 16) ? 2 : 1); }
  for (const key in civic(sim).roads) m.set(+key, 2);
  townGround = m;
}

/* ---------- วาด ---------- */
// ตัวคุมความลื่น: เฟรมช้าต่อเนื่อง ลดความละเอียดจอและจำนวนเอฟเฟกต์ลงทีละขั้น · ลื่นแล้วค่อยคืน
let perfQ = 0, perfMs = 16, perfT = 0;
const PERF = [[9, 40, 900, 1], [2, 18, 420, 0.75], [1.5, 9, 200, 0.6]];      // [เพดาน dpr, เอฟเฟกต์สกิลพร้อมกัน, อนุภาค, อัตราเฟรมเอฟเฟกต์]
const bossEl = sysInit(document.getElementById("stage")); g5ui(); let hudAt = 0, viewPx = 30; try { const v = +localStorage.getItem("seven-view"); if (v >= 18 && v <= 40) viewPx = v; } catch { /* ไม่มีที่เก็บ */ }
// มุมมองโหมดผู้กล้า: ขนาดช่องบนจอ (พิกเซล) ยิ่งเล็กยิ่งเห็นกว้าง
function setView(px) { viewPx = Math.max(18, Math.min(40, Math.round(px))); try { localStorage.setItem("seven-view", viewPx); } catch { /* ไม่มีที่เก็บ */ } const h = act.hero; if (h) { cam.s = viewPx * dpr; cam.x = cv.width / 2 - h.x * cam.s; cam.y = cv.height / 2 - (h.y - 0.6) * cam.s; } }
let todoN = 0, lvSeen = [0, 0];
// โหมดปกครอง: เรื่องที่รอเราอยู่ เรียงตามความด่วน แตะแล้วพาไปที่นั้น
function todoTick() {
  if (act.hero || me < 0 || !started || sheetOpen) return sysTodo([]);
  const L = [], nat = sim.nations[me], bs = sim.beasts.filter(b => b.target === me).length, pr = sim.proposals.filter(p => p[1] === me).length, of = sim.offers.filter(o => o.from !== me && (o.to === -1 || o.to === me)).length;
  if (bs) L.push({ t: `สัตว์ร้ายบุกเมือง ${bs} ฝูง`, s: "ดูกองทัพและตั้งรับ", go: "ไป", fn: () => openTab("army") });
  const g = peril(sim).gates.filter(g => Math.hypot(g.x - nat.cx, g.y - nat.cy) < 14).sort((a, b) => a.until - b.until)[0];
  if (g) L.push({ t: `เกตระดับ ${gateLabel(gFace(g))} ใกล้เมือง`, s: `อีก ${Math.max(1, Math.ceil((g.until - sim.t) / 60))} ชม. แตก · เข้าร่างไปเคลียร์`, go: "ดู", fn: () => lookAt(Math.floor(g.x), Math.floor(g.y)) });
  { const A = sim.realm && sim.realm.ant; if (A && A.open && !A.done) L.push({ t: "เกตจักรพรรดิมดเปิดอยู่", s: `${antHpText()} · เข้าร่างผู้กล้า แล้วเข้าที่เมนูผจญภัย`, go: "เข้าร่าง", fn: () => $("enter").click() }); else if (!A && Date.now() < ANT_AT && ANT_AT - Date.now() < 6 * 3600e3) L.push({ t: "เกตพิเศษ: จักรพรรดิมด", s: `เปิด 21:00 น. คืนนี้ · ${antWait()}`, go: "", fn: () => toast("เกตจักรพรรดิมดเปิด 21:00 น. คืนนี้ เข้าก่อนไม่ได้") }); }
  if (pr) L.push({ t: `ข้อเสนอการทูต ${pr} เรื่อง`, s: "รอคำตอบจากเรา", go: "ดู", fn: () => openTab("diplo") });
  if (of) L.push({ t: `ข้อเสนอค้าขาย ${of} รายการ`, s: "ดูที่คลัง", go: "ดู", fn: () => openTab("trade") });
  const nw = sim.news.reduce((a, x) => a + (x.nation === me && x.t > newsSeen), 0); if (nw) L.push({ t: `รายงานใหม่ ${nw} เรื่อง`, s: "ยังไม่ได้อ่าน", go: "อ่าน", fn: () => openTab("news") });
  sysTodo(L);
}
function hudTick(now) {
  if (now - hudAt < 100) return; hudAt = now; const h = act.hero, st = document.getElementById("stage");
  let b = null; if (h) { let bd = 81; for (const m of act.monsters) { if (m.hp <= 0 || m.pvp || !(m.inst || m.beast)) continue; const d = (m.x - h.x) ** 2 + (m.y - h.y) ** 2; if (m.inst) { if (d < 196 || m.hp < m.max) { b = m; break; } } else if (d < bd && m.hp < m.max) { bd = d; b = m; } } }
  let foe = null; if (h && !b) { let bd = 196; for (const m of act.monsters) { if (m.hp <= 0 || !m.pvp || m.pva) continue; const d = (m.x - h.x) ** 2 + (m.y - h.y) ** 2; if ((duel || m.hp < m.max) && d < bd) { bd = d; foe = m; } } }      // คู่ต่อสู้ PvP: แถบเลือดใหญ่ด้านบนแบบบอส (เดิมมีแค่ขีดเล็กใต้ชื่อ มองไม่ออกว่าลด)
  if (foe) { const q = sim.people.find(o => o.id === foe.pvp); b = foe; bossBar(bossEl, foe, `${q && sim.nations[q.nation] ? sim.nations[q.nation].name + " · " : ""}${q ? q.name : "ผู้เล่น"} ลว.${foe.lvl || 1} · ${Math.round(foe.hp)}/${Math.round(foe.max)}`, ""); }
  else bossBar(bossEl, b, b ? (b.name || MONSTERS[b.kind].name) + (b.lvl ? ` ลว.${b.lvl}` : "") : "", b ? BOSS_TIP[b.kind] : "");
  sysLow(!!h && h.hp > 0 && h.hp < maxHp(act, h) * 0.3);
  if (h) { if (lvSeen[0] === h.id && h.lvl > lvSeen[1]) sysLevel(h.lvl); lvSeen = [h.id, h.lvl]; } else lvSeen = [0, 0];
  if (++todoN % 10 === 0) todoTick();
  const f = !!h && act.calm < 3 && h.hp > 0 && act.monsters.some(m => m.hp > 0 && (m.x - h.x) ** 2 + (m.y - h.y) ** 2 < 100); if (st._f !== f) { st._f = f; st.classList.toggle("fight", f); }
}
// โหมดประหยัดแบต: วาด 30 ภาพต่อวินาทีและลดความละเอียดจอ (มือถือเปิดไว้ตั้งแต่แรก ปิดได้ในเมนูปุ่มและมุมมอง)
let ecoOn = (() => { try { const v = localStorage.getItem("seven-eco"); return v === null ? matchMedia("(pointer: coarse)").matches : v === "1"; } catch { return false; } })(), ecoLast = 0;
fxl.fpsMax = ecoOn ? 20 : 30;
function setEco(v) { ecoOn = !!v; try { localStorage.setItem("seven-eco", ecoOn ? "1" : "0"); } catch { /* ไม่มีที่เก็บ */ } perfSet(perfQ); }
function perfSet(q) {
  document.getElementById("stage").classList.toggle("lowfx", q > 0); perfQ = q; perfT = 0; const [, fc, pc, sl] = PERF[q]; fxl.cap = fc; fxl.slow = sl; fxl.fpsMax = ecoOn ? 20 : 30; juice.cap = pc;
  const o = dpr; resize(); if (o > 0 && dpr !== o && started) { const k = dpr / o; cam.x *= k; cam.y *= k; cam.s *= k; }
}
function perfTick(dt) {
  if (dt > 0.2 || document.hidden) return;                       // สลับแอป/โหลดหนักครั้งเดียว ไม่นับ
  perfMs += (dt * 1000 - (ecoOn ? 16.7 : 0) - perfMs) * 0.06;      // โหมดประหยัดตั้งใจวาดช้าลง ไม่นับว่าเครื่องหน่วง
  if (perfMs > 25 && perfQ < 2) { if ((perfT += dt) > 1.2) perfSet(perfQ + 1); }
  else if (perfMs < 17.5 && perfQ > 0) { if ((perfT += dt) > 30) perfSet(perfQ - 1); }   // ขึ้นคุณภาพช้า ๆ (30 วิ) ไม่ให้สลับขนาดจอไปมาทุกครั้งที่ใช้สกิล (สลับแต่ละครั้งกระตุก)
  else perfT = 0;
}
function resize() {
  const r = cv.getBoundingClientRect();
  dpr = Math.min(window.devicePixelRatio || 1, PERF[perfQ][0], ecoOn ? 1.5 : 9);
  cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
  padLayout();
}
function fit() {
  cam.s = Math.min(cv.width, cv.height) / n * 0.98;
  cam.x = (cv.width - n * cam.s) / 2; cam.y = (cv.height - n * cam.s) / 2;
}
const SX = x => Math.round(cam.x + x * cam.s), SY = y => Math.round(cam.y + y * cam.s);

function draw(c) {
  if (act.cave && act.hero) return drawCave(c);
  const W = cv.width, H = cv.height, s = cam.s, season = c.season, detail = s >= DETAIL;
  const sky0 = skyAt(c.hour + c.minute / 60), nightNow = sky0.night, glows = [];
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
  const night = nightNow, lights = [], torches = [];      // ไฟหน้าต่าง · คบเพลิง [x, y จอ ที่โคนเสา, เฟส]
  if (detail) {
    const rk = sim.buildings.length + ":" + Math.floor(sim.t / 30) + ":" + sim.buildings.reduce((a, b) => a + (b.type === "gone" || b.type === "site" ? 1 : 0), 0);
    if (rk !== roadKey) { roadKey = rk; buildRoads(); }
    if (rk !== townKey) { townKey = rk; buildTownGround(); }
    const n2 = n, snowAt = i => season === 3 || world.temp[i] + SEASONS[season].dt < 0.2 ? 0.8 : 0;
    for (let kind = 0; kind < 3; kind++) for (const [i, kd] of townGround) {      // พื้นในเมืองแบบ gonna5 (townground.js): โคลน → ทางดิน → ถนนหิน
      if (kd !== kind) continue; const x = i % n2, y = (i / n2) | 0; if (!vis(x, y, 1)) continue;
      const same = j => { const q = townGround.get(j); return q !== undefined && (kind === 0 || q >= kind); };
      const mask = (same(i - n2) ? 1 : 0) | (same(i + 1) ? 2 : 0) | (same(i + n2) ? 4 : 0) | (same(i - 1) ? 8 : 0) | (same(i - n2 + 1) ? 16 : 0) | (same(i + n2 + 1) ? 32 : 0) | (same(i + n2 - 1) ? 64 : 0) | (same(i - n2 - 1) ? 128 : 0);
      ctx.drawImage(groundTile(kind, mask, (hash(x, y, 57) * 8) | 0, snowAt(i)), SX(x), SY(y), SX(x + 1) - SX(x), SY(y + 1) - SY(y));
    }
  }

  if (!act.cave) { const CV = civic(sim), rs = Math.ceil(s * 1.5), r1 = Math.ceil(s);        // ถนนและสะพานที่ผู้เล่นสร้าง อยู่ใต้สิ่งก่อสร้างและคน (ซูมใกล้: ถนนวาดเป็นถนนหินในพื้นเมืองแล้ว)
    for (const key in CV.roads) { const i = +key, x = i % n, y = (i / n) | 0; if (!vis(x, y, 1)) continue; if (detail) continue; else { ctx.fillStyle = "#8a7a5a"; ctx.fillRect(SX(x), SY(y), r1, r1); } }
    for (const i of CV.bridges) { const x = i % n, y = (i / n) | 0; if (!vis(x, y, 1)) continue; ctx.fillStyle = "#3a2412"; ctx.fillRect(SX(x), SY(y), r1, r1); ctx.fillStyle = "#8a5a34"; ctx.fillRect(SX(x), SY(y + 0.12), r1, Math.ceil(r1 * 0.3)); ctx.fillRect(SX(x), SY(y + 0.58), r1, Math.ceil(r1 * 0.3)); } }
  const ents = [], k = s / 16;                     // k = พิกเซลจอต่อพิกเซลภาพ
  let town = null;                                 // บ้านไหนยังมีคนตื่น (เปิดไฟ) มีคนนอน (z ลอย) หรือกำลังกินข้าว (ควันจากปล่อง)
  if (detail) { const awake = new Set(), eating = new Set(), sleepers = new Map(), byId = new Map();
    for (const p of sim.people) { if (!p.alive) continue; byId.set(p.id, p); if (p.home < 0) continue; if (p.state === "sleep") sleepers.set(p.home, (sleepers.get(p.home) || 0) + 1); else { awake.add(p.home); if (p.state === "eat") eating.add(p.home); } }
    town = { sim, cam, dpr, now: performance.now(), hour: c.hour, season, night, roads, hero: act.hero || null, sel, awake, eating, sleepers, byId, raided: new Set(sim.beasts.map(b => b.target)) }; life.clear(); life.setFest(sim); }
  // วางภาพโดยยึดกึ่งกลางขอบล่างไว้ที่จุด (wx, wy) ของโลก
  const stamp = (im0, sx, sw, wx, wy) => {
    const im = ruinNow ? ruinOf(im0) : im0, w = Math.round(sw * k), h = Math.round(im.height * k), px = Math.round(cam.x + wx * s - w / 2), py = Math.round(cam.y + wy * s - h);
    ctx.drawImage(im, sx, 0, sw, im.height, px, py, w, h);
    if (season === 3) ctx.drawImage(snowCap(im, sx, sw), 0, 0, sw, im.height, px, py, w, h);      // หน้าหนาว: หิมะเกาะหลังคา
    return [px, py, w, h];
  };
  // อาคารจาก gonna5: ยึดกลางฐาน (ox, oy) ไว้ที่จุด (wx, wy) ของโลก · ไฟหน้าต่างตอนกลางคืนจาก lights ของภาพ
  const g5put = (a, wx, wy, lightsOn) => {
    const z = k * (a.sc || 1), w = Math.round(a.w * z), h = Math.round(a.h * z), px = Math.round(cam.x + wx * s - a.ox * z), py = Math.round(cam.y + wy * s - a.oy * z);
    const cv = ruinNow ? ruinOf(a.cv) : a.cv; ctx.drawImage(cv, px, py, w, h);
    if (season === 3) ctx.drawImage(snowCap(cv, 0, a.w), 0, 0, a.w, a.h, px, py, w, h);
    if (ruinNow) return [px, py, w, h];
    if (lightsOn && night > 0.2) for (const L of a.lights) { const r = Math.max(1, Math.sqrt(L.n)); lights.push([px + (a.ox + L.x - r / 2) * k, py + (a.oy + L.y - r / 2) * k, r * k, r * k]); }
    return [px, py, w, h];
  };
  const fenceAt = new Map();                       // กำแพงต่อกันเป็นแนว: ช่องไหนมีกำแพง/ประตูของประเทศไหน
  if (detail) for (const b of sim.buildings) if (b.type === "palisade" || b.type === "gate") fenceAt.set(b.y * n + b.x, b.nation);
  for (const b of sim.buildings) {
    if (b.type === "capital" || b.type === "gone" || !vis(b.x, b.y, 3) || (b.nation !== me && !watched(b.x, b.y))) continue;
    if (!detail) {
      if (s < 1.5 || b.type === "farm") continue;
      ctx.fillStyle = b.type === "house" ? "#3a2c20" : "#777"; ctx.fillRect(SX(b.x), SY(b.y), Math.max(1, s), Math.max(1, s));
    } else if (b.type === "farm") {
      const st = SEASONS[season].farm === 0 ? 4 : Math.min(3, Math.floor(b.growth / 25));
      ctx.drawImage(art.farms, st * 16, 0, 16, 16, SX(b.x), SY(b.y), SX(b.x + 1) - SX(b.x), SY(b.y + 1) - SY(b.y));
      if (lv(b) > 1) ctx.drawImage(farmTier(lv(b)), SX(b.x), SY(b.y - 0.5), SX(b.x + 1) - SX(b.x), SY(b.y + 1) - SY(b.y - 0.5));       // ไร่ขั้น 2–3: รั้ว ขอบหิน ร่องน้ำ หุ่นไล่กา
    } else ents.push({ y: b.y + 1, b });
  }
  if (detail && sim.realm.forest) {                 // ต้นกล้า (forest.js): ยิ่งใกล้วันโตยิ่งสูง
    const n = sim.world.n, day = Math.floor(sim.t / CFG.DAY), px = (x, y, dx, dy, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(SX(x) + dx * k, SY(y) + dy * k, w * k, h * k); };
    for (const key in sim.realm.forest.sap) {
      const i = +key, x = i % n, y = (i / n) | 0; if (!vis(x, y, 1) || !watched(x, y)) continue;
      const g = Math.min(3, Math.max(0, day - sim.realm.forest.sap[key])), h = 3 + g * 2;
      px(x, y, 7, 15, 3, 1, "rgba(0,0,0,.25)");
      px(x, y, 8, 15 - h, 1, h, "#5b3d22");
      px(x, y, 6, 15 - h, 2, 2, "#3f7a2c"); px(x, y, 9, 14 - h, 2, 2, "#4f9436"); if (g >= 2) { px(x, y, 5, 17 - h, 2, 2, "#356a26"); px(x, y, 9, 17 - h, 3, 2, "#3f7a2c"); px(x, y, 7, 12 - h, 3, 2, "#5aa63c"); }
    }
  }
  for (const nat of sim.nations) { if (nat.dormant) continue;
    if (!vis(nat.cx, nat.cy, 6)) continue;
    if (detail) ents.push({ y: nat.cy + 1.5, nat });
    else {
      const px = SX(nat.cx + 0.5), py = SY(nat.cy + 0.5), r = 5 * dpr;
      ctx.fillStyle = "#000"; ctx.fillRect(px - r - dpr, py - r - dpr, 2 * r + 2 * dpr, 2 * r + 2 * dpr);
      ctx.fillStyle = nat.color; ctx.fillRect(px - r, py - r, 2 * r, 2 * r);
    }
  }
  const post = torchPost(), torch = (type, x, y, id) => { if (night < 0.05) return;      // คบเพลิงหน้าอาคาร (nightfx.js): เสาเป็นของในฉาก เปลวไฟวาดทีหลังให้สว่างเหนือความมืด
    for (const [tx, ty] of torchSpots(type, x, y)) { const fx = SX(tx), fy = SY(ty); ctx.drawImage(post, Math.round(fx - 2 * k), Math.round(fy - 12 * k), Math.round(5 * k), Math.round(13 * k)); torches.push([fx, fy - 11 * k, (id * 7 + tx * 3) | 0]); } };
  const lit = (o, wins) => { if (night > 0.2) for (const w of wins) lights.push([o[0] + w[0] * k, o[1] + w[1] * k, w[2] * k, w[3] * k]); };
  if (!detail) { drawPeopleDots(vis); for (const sh of navyShips()) { const q = shipPos(sh); if (!vis(q.x, q.y, 2) || (sh.nat !== me && !watched(q.x | 0, q.y | 0))) continue; const r = Math.max(2 * dpr, s * 0.8); ctx.fillStyle = "#f2ead6"; ctx.fillRect(SX(q.x) - r / 2 - dpr, SY(q.y) - r / 2 - dpr, r + 2 * dpr, r + 2 * dpr); ctx.fillStyle = sim.nations[sh.nat].color; ctx.fillRect(SX(q.x) - r / 2, SY(q.y) - r / 2, r, r); } }
  else {
    const gdHide = new Set(); for (const m of act.monsters) if (m.gd) gdHide.add(m.gd);      // ทหารเงาศัตรูที่ออกมาสู้: วาดเป็นตัวต่อสู้แทน
    for (const p of sim.people) if (p.alive && !p.sea && (p.state !== "sleep" || p === act.hero || p.controlled) && !gdHide.has(p.id) && vis(p.x, p.y, 1) && (p.nation === me || watched(p.x | 0, p.y | 0))) ents.push({ y: p.y, p });
    for (const e of sim.envoys) if (vis(e.x, e.y, 2) && (e.from === me || watched(e.x | 0, e.y | 0))) ents.push({ y: e.y, cv: e, envoy: true });
    for (const m of act.monsters) if (!m.pvp && !cloaked(act, m) && vis(m.x, m.y, 2)) ents.push({ y: m.y, m });
    shadeLod = act.allies.length <= 60; for (const m of act.allies) if (vis(m.x, m.y, 2)) ents.push({ y: m.y, m, ally: true });
    remoteArmy(ents, 0, (x, y, m) => vis(x, y, m) && watched(x | 0, y | 0));
    drawZones();
    if (!act.hero) for (const m of sim.beasts) if (m.dg === undefined && vis(m.x, m.y, 2) && watched(m.x | 0, m.y | 0)) ents.push({ y: m.y, m });
    for (const cv of sim.caravans) if (vis(cv.x, cv.y, 2) && watched(cv.x | 0, cv.y | 0)) ents.push({ y: cv.y, cv });
    for (const sh of navyShips()) { const q = shipPos(sh); if (vis(q.x, q.y, 3) && (sh.nat === me || watched(q.x | 0, q.y | 0))) ents.push({ y: q.y, ship: sh, q }); }
    for (const w of wrecks) if (vis(w.x, w.y, 3)) ents.push({ y: w.y, wreck: w });
    { const F = sim.realm && sim.realm.fauna, tm = performance.now();      // สัตว์ (fauna.js): ในคอกเดินวนช้า ๆ รอบคอก · นอกคอกเลื่อนตามตำแหน่งจริง
      if (F) for (const an of F.list) {
        let x = an.x, y = an.y, mv = 0, dir = 1;
        if (an.st === "pen") { const b = sim.buildings[an.pen]; if (!b) continue; const L = lv(b), ph = an.id * 2.399, u = tm * 0.00012 + ph, rr = 0.55 + 0.2 * L;
          x = b.x + 0.5 + Math.cos(u) * rr * (0.6 + 0.4 * Math.sin(ph * 3)); y = b.y + 0.55 + Math.sin(u * 1.3 + ph) * 0.32 * (0.6 + 0.4 * Math.cos(ph * 5)); dir = Math.sin(u) < 0 ? 1 : -1; mv = Math.sin(tm * 0.0005 + ph) > 0.2 ? 1 : 0;
          if (!vis(x, y, 2) || (b.nation !== me && !watched(b.x, b.y))) continue; ents.push({ y: b.y + 1.02 + (y - b.y) * 0.01, an, ax: x, ay: y, mv, dir }); continue; }
        if (!vis(x, y, 2) || !watched(x | 0, y | 0)) continue;
        const q = smooth("an" + an.id, x, y, an.st === "led" ? 300 : 2200); mv = Math.abs(q.bx - q.x) + Math.abs(q.by - q.y) > 0.03 ? 1 : 0; dir = q.bx < q.ax ? -1 : 1;
        ents.push({ y: q.y, an, ax: q.x, ay: q.y, mv, dir }); } }
    ents.sort((a, b) => a.y - b.y);
    const walk = Math.floor(performance.now() / 220) % 2;
    for (const e of ents) {
      if (e.p) { if (e.p === act.hero) { if (act.dashT > 0 || act.sprint) heroTrail(e.p); else if (act.buff.unseal > 0 && Math.hypot(act.hvx || 0, act.hvy || 0) > 0.5) unsealTrail(e.p); if (act.stabGT > act.now) stabGhosts(e.p); if (act.pq) queenBack(e.p); if (act.demp || act.dempFx && act.dempFx.t1 > act.now) empBack(e.p); if (act.buff.stealth > 0 || act.buff.vanish > 0) ctx.globalAlpha = 0.35; drawHero(e.p, act); ctx.globalAlpha = 1; } else if (e.p.controlled && e.p.cls) drawHero(e.p, remoteHero(e.p)); else { drawPerson(e.p, walk); if (e.p.life !== undefined || e.p.atk) lifeBar(e.p); if (e.p.champ) { const px = SX(e.p.x), py = SY(e.p.y - 1.25), r = Math.max(3, cam.s / 6); ctx.fillStyle = "#000"; ctx.fillRect(px - r - 1, py - r - 1, 2 * r + 2, 2 * r + 2); ctx.fillStyle = "#ffd24a"; ctx.fillRect(px - r, py - r, 2 * r, 2 * r); ctx.fillStyle = sim.nations[e.p.nation].color; ctx.fillRect(px - r / 2, py - r / 2, r, r); } } }
      else if (e.m) drawMonster(e.m, e.ally);
      else if (e.cv) drawCaravan(e.cv, e.envoy);
      else if (e.ship) drawShip(e.ship, e.q);
      else if (e.wreck) drawWreck(e.wreck);
      else if (e.an) { const A = e.an, young = A.age < 3, sh = animalSheet(A.sp, young); if (sh) { const z = k * 0.72, col = e.mv ? ACOLS.walk + Math.floor(performance.now() / 160 + A.id) % 4 : (Math.floor(performance.now() / 2600 + A.id * 0.37) % 3 === 0 ? ACOLS.eat : ACOLS.idle);
        const px = Math.round(cam.x + e.ax * s), py = Math.round(cam.y + e.ay * s), w = Math.round(AW * z), h = Math.round(AH * z);
        if (e.dir < 0) { ctx.save(); ctx.translate(px, 0); ctx.scale(-1, 1); ctx.drawImage(sh, col * AW, 0, AW, AH, -Math.round(AFOOT[0] * z), py - Math.round(AFOOT[1] * z), w, h); ctx.restore(); }
        else ctx.drawImage(sh, col * AW, 0, AW, AH, px - Math.round(AFOOT[0] * z), py - Math.round(AFOOT[1] * z), w, h); } }
      else if (e.nat) { const a = g5(g5Hall(e.nat.clv), e.nat.color); if (a) g5put(a, e.nat.cx + 0.5, e.nat.cy + 1.1, true); else lit(stamp(art.nations[e.nat.id].castle, 0, CASTLE.w, e.nat.cx + 0.5, e.nat.cy + 1.6), CASTLE.win);  torch("capital", e.nat.cx, e.nat.cy, e.nat.id); }
      else {
        const b = e.b, A = art.nations[b.nation]; ruinNow = !!b.broken;
        const gk = b.type === "site" ? g5Site(b.progress / BUILD[b.kind].work) : b.town ? "hall2" : g5Key(b, lv(b)), ga = gk && g5(gk, sim.nations[b.nation].color);
        if (ga) g5put(ga, b.x + 0.5, b.y + 0.75, b.type === "house" ? !town || town.awake.has(b.id) : b.type !== "site");
        else if (b.type === "site") stamp(art.site, Math.min(2, Math.floor(b.progress / BUILD[b.kind].work * 3)) * 30, 30, b.x + 0.5, b.y + 1.05);
        else if (b.town) stamp(frontierArt("town", sim.nations[b.nation].color), 0, 48, b.x + 0.5, b.y + 1.05);
        else { let at; const col = sim.nations[b.nation].color, T = (im, kind, v) => tierArt(im, kind, lv(b), col, v), put = im => stamp(im, 0, im.width, b.x + 0.5, b.y + 1.05);   // อัปเกรดแล้วรูปร่างอาคารโตขึ้นตามขั้น (tierart.js)
          if (b.type === "palisade" || b.type === "gate") { const f = (dx, dy) => fenceAt.get((b.y + dy) * n + b.x + dx) === b.nation; stamp(wallArt((f(0, -1) ? 1 : 0) | (f(1, 0) ? 2 : 0) | (f(0, 1) ? 4 : 0) | (f(-1, 0) ? 8 : 0), b.type === "gate", col, b.x * 7 + b.y), 0, 16, b.x + 0.5, b.y + 1); }
          else if (FRONT.has(b.type)) put(fineArt(artKind(b), col, lv(b)) || T(frontierArt(artKind(b), col), artKind(b)));
          else if (b.type === "store") put(T(A.store, "store"));
          else if (b.type === "camp") put(T(A.camp, "camp"));
          else if (b.type === "wonder") at = stamp(A.wonder, 0, WONDER.w, b.x + 0.5, b.y + 1.05);
          else if (A.eco[b.type]) put(T(A.eco[b.type], b.type));
          else { const v = b.id % HOUSE.n, im = T(A.house[v], "house", v); at = put(im); if (!town || town.awake.has(b.id)) lit(at, im.win || HOUSE.win); } }   // บ้านที่ทุกคนหลับแล้วปิดไฟ
        ruinNow = false; if (b.type !== "site") badge(b);
        if (!b.broken && (b.type !== "house" || !town || town.awake.has(b.id))) torch(b.type, b.x, b.y, b.id);
      }
    }
    drawShots();
  }

  if (detail) canopy(ents, season, k);              // ร่มไม้: ต้นไม้ที่อยู่หน้าตัวละครคลุมทับแบบจาง ๆ ตัวละครเห็นลาง ๆ ใต้ร่มไม้
  if (detail) for (const b of sim.buildings) if (b.type === "farm" && (lv(b) > 1 || b.hp !== undefined) && vis(b.x, b.y, 2)) badge(b);
  if (town) { life.smoke(ctx, town, vis); cityDeco(ctx, town, vis, lights); }
  if (sky0.r < 0.995 || sky0.desat > 0.01) {      // แสงของวันแบบ gonna5: ลดสีแล้วคูณสีทั้งฉาก (กลางคืนฟ้าเย็นอมน้ำเงิน เย็นแดดอุ่น)
    ctx.save();
    if (sky0.desat > 0.01) { ctx.globalCompositeOperation = "saturation"; ctx.globalAlpha = sky0.desat; ctx.fillStyle = "#808080"; ctx.fillRect(0, 0, W, H); }
    ctx.globalCompositeOperation = "multiply"; ctx.globalAlpha = 1; ctx.fillStyle = `rgb(${Math.round(sky0.r * 255)},${Math.round(sky0.g * 255)},${Math.round(sky0.b * 255)})`; ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
  const sky = skyOf(sim, skyNation()); skyLayer(sky, W, H);
  { const wt = EX.WEATHER[EX.weatherOf(sim)].tint; if (wt) { ctx.fillStyle = wt; ctx.fillRect(0, 0, W, H); } }
  { const th = WK.themeNow(sim), tc = th && WK_TINT[th.id]; if (tc) { ctx.fillStyle = night > 0.15 && tc[1] ? tc[1] : tc[0]; ctx.fillRect(0, 0, W, H); } }   // กิจกรรมโลก: โทนสีทั้งฉาก
  { if (!gloom || gloom.w !== W || gloom.h !== H) { const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.32, W / 2, H / 2, Math.hypot(W, H) * 0.62); g.addColorStop(0, "rgba(10,8,28,0)"); g.addColorStop(1, "rgba(6,4,20,.62)"); gloom = { w: W, h: H, g }; } ctx.fillStyle = gloom.g; ctx.fillRect(0, 0, W, H); }   // ขอบจอมืด บรรยากาศยุคมืด
  if (town) life.overlay(ctx, town, vis);             // z ตอนนอน อีโมต บับเบิลคำพูด อยู่เหนือความมืดแต่ใต้หมอก
  if (me >= 0) { fogUpdate(performance.now()); const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; ctx.drawImage(fog.cv, cam.x, cam.y, n * cam.s, n * cam.s); ctx.imageSmoothingEnabled = sm; }
  if (night > 0.02 && (lights.length || torches.length)) {      // ไฟกลางคืน: วงแสงอุ่นบนพื้น (บวกสี) แล้วหน้าต่างกับเปลวไฟสว่างทับ
    const lt = Math.max(0, Math.min(1, (night - 0.1) * 4)), hl = haloCanvas(), fr = Math.floor(performance.now() / 100);
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    for (const l of lights) { const w = 46 * k, h = 34 * k; ctx.globalAlpha = Math.min(0.22, 0.05 * Math.max(1, l[2] * l[3] / (k * k))) * night; ctx.drawImage(hl, l[0] + l[2] / 2 - w / 2, l[1] + l[3] / 2 + 6 * k - h / 2, w, h); }
    for (const t of torches) { const w = 64 * k, h = 48 * k; ctx.globalAlpha = 0.34 * night; ctx.drawImage(hl, t[0] - w / 2, t[1] + 8 * k - h / 2, w, h); }
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = Math.min(1, night * 1.6); ctx.fillStyle = "#ffd76a";
    for (const l of lights) ctx.fillRect(Math.round(l[0]), Math.round(l[1]), Math.ceil(l[2]), Math.ceil(l[3]));
    ctx.globalAlpha = lt; for (const t of torches) ctx.drawImage(flameFrame(fr + t[2]), Math.round(t[0] - 3 * k), Math.round(t[1] - 10 * k), Math.round(7 * k), Math.round(11 * k));
    ctx.restore();
  }
  for (const gl of glows) ctx.drawImage(spr.decor, gl[0] * 16, 16, 16, 16, gl[1], gl[2], gl[3], gl[4]);

  // เอฟเฟกต์ pixelfx: ของประจำเมืองหลวง ควันตอนสร้างเสร็จ และอากาศตามฤดู
  const used = new Set();
  const put = (live, wx, wy, scale) => {
    const k = scale * s / 16;
    ctx.drawImage(live.canvas, Math.round(cam.x + wx * s - live.ox * k), Math.round(cam.y + wy * s - live.oy * k), Math.round(live.w * k), Math.round(live.h * k));
  };
  if (detail) {
    for (const nat of sim.nations) { if (nat.dormant) continue;
      if (!vis(nat.cx, nat.cy, 5)) continue;
      const a = fxl.forCapital(nat.id, night > 0.2);
      if (a) { used.add(a.live); put(a.live, nat.cx + 3.6, nat.cy + 2.0, a.scale); }
    }
    for (const b of fxl.bursts) put(b.live, b.x + 0.5, b.y + 0.9, 0.45);
    for (const id of sim.realm.fires || []) {       // อาคารที่กำลังไหม้ (fire.js): เปลวไฟโตตามความแรง ไฟแรงมีเปลวที่สองบนหลังคา
      const b = sim.buildings[id]; if (!b || !b.fire || !vis(b.x, b.y, 3) || (b.nation !== me && !watched(b.x, b.y))) continue;
      const q = Math.min(1, b.fire.hp / FIRE.max), L = fxl.houseFire(q, id); used.add(L);
      put(L, b.x + 0.5, b.y + 0.55, 0.7 + q * 0.25);                                 // ไฟไหม้หลังคา (gonna5 house-fire): โตตามความแรงไฟ
    }
    for (const f of fxl.actions) {                // เอฟเฟกต์ต่อสู้ หมุนตามทิศที่ฟัน
      const q = f.scale * s / 16, L = f.live;
      ctx.save(); ctx.translate(Math.round(cam.x + f.x * s), Math.round(cam.y + f.y * s)); ctx.rotate(f.ang); if (f.fy) ctx.scale(1, -1);
      ctx.drawImage(L.canvas, -L.ox * q, -L.oy * q, L.w * q, L.h * q); ctx.restore();
    }
    drawShotsAndTexts();
  }
  // หิมะตกเฉพาะเมื่อกลางจออยู่ในเขตหนาว ทะเลทรายหน้าหนาวไม่มีหิมะ
  const ci = Math.max(0, Math.min(n - 1, Math.floor((H / 2 - cam.y) / s))) * n + Math.max(0, Math.min(n - 1, Math.floor((W / 2 - cam.x) / s)));
  // หิมะตกเฉพาะวันที่อากาศเมืองนั้นหิมะตก ใบไม้ร่วงและหิ่งห้อยเฉพาะวันที่ฝนไม่ตก
  let wth = sky === "snow" || sky === "blizzard" ? fxl.weatherFor(3, false) : sky === "rain" || sky === "storm" || season === 3 ? null : fxl.weatherFor(season, night > 0.2);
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
    ctx.beginPath(); ctx.arc(cam.x + (nat.cx + 0.5) * s, cam.y + (nat.cy + 0.5) * s, terr(nat) * s, 0, Math.PI * 2); ctx.stroke();
    for (const b of sim.buildings) if (b.nation === me && b.type === "store") {
      ctx.beginPath(); ctx.arc(cam.x + (b.x + 0.5) * s, cam.y + (b.y + 0.5) * s, CFG.STORE_RADIUS * s, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.setLineDash([]);
  }

  ctx.font = `600 ${12 * dpr}px 'Sarabun',system-ui,'Noto Sans Thai',sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "bottom";
  for (const nat of sim.nations) { if (nat.dormant) continue;
    if (!vis(nat.cx, nat.cy, 4) || !explored(nat.cx, nat.cy)) continue;
    const px = SX(nat.cx + 0.5), py = detail ? SY(nat.cy - 4.5) : SY(nat.cy + 0.5) - 8 * dpr;
    const lord = sim.realm.lord[nat.id], label = lord >= 0 ? `${nat.name} (เมืองขึ้นของ${sim.nations[lord].name})` : nat.name;
    ctx.lineWidth = 3 * dpr; ctx.strokeStyle = "rgba(0,0,0,.85)"; ctx.strokeText(label, px, py);
    ctx.fillStyle = nat.color; ctx.fillText(label, px, py);
    if (nat.hold < 100) {                           // ความมั่นคงของเมืองหลวงตอนถูกล้อม
      const bw = 60 * dpr; ctx.fillStyle = "#000"; ctx.fillRect(px - bw / 2 - 1, py + 1, bw + 2, 5 * dpr + 2);
      ctx.fillStyle = nat.hold < 35 ? "#e0432e" : "#e8c44a"; ctx.fillRect(px - bw / 2, py + 2, bw * nat.hold / 100, 5 * dpr);
    }
  }
  if (!act.cave && mode && (mode.type === "zone" || mode.type === "build") && sim.nations[me] && sim.nations[me].zone) {   // ผังเขตของเรา ตอนทาเขตหรือวางอาคาร
    const Z = sim.nations[me].zone, n = sim.world.n, rs = Math.ceil(cam.s); ctx.globalAlpha = 0.33;
    for (const k in Z) { const i = +k, x = i % n, y = (i / n) | 0, sx = SX(x), sy = SY(y); if (sx < -rs || sy < -rs || sx > cv.width || sy > cv.height) continue; ctx.fillStyle = ZONES[Z[k]].color; ctx.fillRect(sx, sy, rs, rs); }
    ctx.globalAlpha = 1;
  }
  if (!act.cave && mode && mode.type === "zone" && mode.a) { const rs = Math.ceil(cam.s); ctx.strokeStyle = mode.z ? ZONES[mode.z].color : "#fff"; ctx.lineWidth = 2 * dpr; ctx.strokeRect(SX(mode.a[0]), SY(mode.a[1]), rs, rs); }
  if (!act.cave && mode && mode.type === "road" && mode.a) { const rs = Math.ceil(cam.s); ctx.strokeStyle = "#ffe27a"; ctx.lineWidth = 2 * dpr; ctx.strokeRect(SX(mode.a[0]), SY(mode.a[1]), rs, rs); }
  { const P = peril(sim), D = P.curse;                  // แผ่นดินต้องสาป: แถบม่วงจากขอบแผนที่ · วงของเสาชำระ
    if (D > 0 && !act.cave) { const pulse = 0.3 + 0.05 * Math.sin(performance.now() / 700); ctx.fillStyle = `rgba(70,14,96,${pulse})`;
      const R4 = (x, y, w, h) => ctx.fillRect(SX(x), SY(y), w * cam.s, h * cam.s);
      R4(0, 0, n, D); R4(0, n - D, n, D); R4(0, D, D, n - 2 * D); R4(n - D, D, D, n - 2 * D);
      ctx.strokeStyle = "rgba(200,120,255,.55)"; ctx.lineWidth = 2 * dpr; ctx.strokeRect(SX(D), SY(D), (n - 2 * D) * cam.s, (n - 2 * D) * cam.s);
      for (const b of pillars(sim)) if (vis(b.x, b.y, PILLAR_R)) { ctx.strokeStyle = "rgba(127,224,255,.6)"; ctx.fillStyle = "rgba(127,224,255,.08)"; ctx.beginPath(); ctx.arc(SX(b.x + 0.5), SY(b.y + 0.5), PILLAR_R * cam.s, 0, 6.283); ctx.fill(); ctx.stroke(); } } }
  if (cam.s < 9 * dpr) { ctx.save(); ctx.font = `${Math.round(11 * dpr)}px system-ui`; ctx.textAlign = "center";       // ซูมออก: ชื่อของเด่นประจำพื้นที่
    for (const R of regions(sim.world)) { if (!R.surface || !vis(R.x, R.y, RSIZE / 2) || !explored(R.x, R.y)) continue; const t = SURFACE[R.surface].name + (me >= 0 && surveyed(sim.nations[me], R.id) && R.under ? " · " + UNDER[R.under].name : ""), px = SX(R.x), py = SY(R.y);
      ctx.lineWidth = 3 * dpr; ctx.strokeStyle = "rgba(0,0,0,.7)"; ctx.strokeText(t, px, py); ctx.fillStyle = "rgba(232,226,200,.8)"; ctx.fillText(t, px, py); }
    ctx.restore(); }
  { const F = frontier(sim), kf = Math.max(1, cam.s / 16), nowF = performance.now();       // ธงจุดยุทธศาสตร์และปากถ้ำดันเจี้ยน เห็นเมื่อสำรวจถึงแล้ว
    const put = (im, wx, wy, label, col) => { const w = im.width * kf, h = im.height * kf, px = SX(wx + 0.5), py = SY(wy + 1); ctx.drawImage(im, Math.round(px - w / 2), Math.round(py - h), Math.round(w), Math.round(h)); ctx.lineWidth = 3 * dpr; ctx.strokeStyle = "rgba(0,0,0,.85)"; ctx.strokeText(label, px, py - h - 2 * dpr); ctx.fillStyle = col; ctx.fillText(label, px, py - h - 2 * dpr); };
    for (const pt of F.points) if (vis(pt.x, pt.y, 4) && explored(pt.x, pt.y)) { const o = pt.owner >= 0 ? sim.nations[pt.owner] : null; put(frontierArt("flag", o ? o.color : "#b8b2a0"), pt.x, pt.y, `${POINT_KINDS[pt.kind].name}${o ? ` (${o.name})` : ""}${pt.v > 0 && pt.by >= 0 ? ` กำลังถูก${sim.nations[pt.by].name}ยึด ${Math.round(pt.v)}%` : ""}`, o ? o.color : "#e8e2c8"); }
    { const C = CW.cwOf(sim); if (C) for (const w of C.list) if (w.state !== "done" && vis(w.x, w.y, 10)) {     // ธงศึกสงครามเมือง: วงยึด หลอดแต้ม หอรบที่ยังไม่พัง
      const A = sim.nations[w.a], D = sim.nations[w.d], px = SX(w.x), py = SY(w.y), R = CW.CW_R * cam.s, on = w.state === "on";
      ctx.save(); ctx.globalAlpha = on ? 0.18 + 0.08 * Math.sin(nowF / 300) : 0.12; ctx.fillStyle = A.color; ctx.beginPath(); ctx.arc(px, py, R, 0, 6.283); ctx.fill(); ctx.globalAlpha = 0.9; ctx.lineWidth = 2 * dpr; ctx.setLineDash([8 * dpr, 6 * dpr]); ctx.strokeStyle = on ? "#ff5a4a" : "#ffd24a"; ctx.stroke(); ctx.setLineDash([]); ctx.restore();
      put(frontierArt("flag", w.v > 0 ? A.color : D.color), w.x - 0.5, w.y - 1, on ? `ธงศึก ${A.name} ยึด ${Math.floor(w.v)}%` : `ธงศึก · ${A.name} บุกในอีก ${Math.ceil((w.start - sim.t) / 60)} นาที`, on ? "#ff9a7a" : "#ffe27a");
      if (on) { const bw = 60 * dpr, bx = px - bw / 2, by = py + 10 * dpr; ctx.fillStyle = "#000"; ctx.fillRect(bx - dpr, by - dpr, bw + 2 * dpr, 6 * dpr); ctx.fillStyle = A.color; ctx.fillRect(bx, by, bw * w.v / 100, 4 * dpr);
        if (!(act.hero && w.a === act.hero.nation)) CW.cwTowers(D).forEach((T, i) => { if (w.tw[i] > 0 && vis(T.x, T.y, 3)) drawStill({ x: T.x, y: T.y, hp: w.tw[i], max: w.twMax, flash: 0, cwT: i }); }); }
    } }
    if (detail) for (const b of sim.buildings) if (b.type === "port" && vis(b.x, b.y, 4) && !shipsOf(sim, b.nation).some(q => q.st !== "build")) { let w = fishSpot.get(b.id); if (w === undefined) { w = null; for (let r = 2; r < 6 && !w; r++) for (let a = 0; a < 16 && !w; a++) { const x = Math.round(b.x + Math.cos(a * 0.39) * r), y = Math.round(b.y + Math.sin(a * 0.39) * r); if (x >= 0 && y >= 0 && x < n && y < n && world.tile[y * n + x] <= T.WATER) w = [x, y]; } fishSpot.set(b.id, w); }
      if (w) { const k = cam.s / 16, x = SX(w[0] + 0.5 + Math.sin(nowF / 2600 + b.id) * 0.8), y = SY(w[1] + 0.6) + Math.round(Math.sin(nowF / 500 + b.id) * k); ctx.fillStyle = "#14120c"; ctx.fillRect(x - 5 * k, y - 2 * k, 10 * k, 3 * k); ctx.fillStyle = "#8a5a34"; ctx.fillRect(x - 4 * k, y - 1 * k, 8 * k, 1 * k); ctx.fillStyle = "#14120c"; ctx.fillRect(x, y - 8 * k, 1 * k, 6 * k); ctx.fillStyle = "#f4f0e0"; ctx.fillRect(x + 1 * k, y - 8 * k, 3 * k, 4 * k); } }
    if (!act.cave) { const seenW = HN.H(act.bag).ws || []; for (const w of waystones(world)) if (vis(w.x, w.y, 4) && explored(w.x, w.y)) { const k = seenW.includes(w.id); put(frontierArt("waystone", k ? "#7fe0ff" : "#8a8f9a"), w.x, w.y, k ? w.name : `${w.name} (ยังไม่ค้นพบ)`, "#bfefff"); } }
    if (!act.cave) for (const m of meteors(sim).list) if (vis(m.x, m.y, 6) && m.by < 0) {         // ดาวตก: ก่อนตกเป็นวงเตือนกะพริบ · ตกแล้วเป็นหลุมมีหินเรือง
      if (sim.t < m.land) { const px = SX(m.x + 0.5), py = SY(m.y + 0.5), R = MET.reach * cam.s; ctx.save(); ctx.globalAlpha = 0.25 + 0.15 * Math.sin(nowF / 200); ctx.fillStyle = "#ff8a3a"; ctx.beginPath(); ctx.arc(px, py, R, 0, 6.283); ctx.fill(); ctx.globalAlpha = 0.9; ctx.strokeStyle = "#ffd27a"; ctx.lineWidth = 2 * dpr; ctx.setLineDash([6 * dpr, 5 * dpr]); ctx.stroke(); ctx.restore();
        ctx.save(); ctx.font = `bold ${Math.round(12 * dpr)}px system-ui`; ctx.textAlign = "center"; ctx.lineWidth = 3 * dpr; ctx.strokeStyle = "#000"; const tx = `ดาวตกในอีก ${Math.ceil((m.land - sim.t) / 60)} ชม.`; ctx.strokeText(tx, px, py - R - 4 * dpr); ctx.fillStyle = "#ffd27a"; ctx.fillText(tx, px, py - R - 4 * dpr); ctx.restore(); }
      else put(frontierArt("meteor", "#7fd0ff"), m.x, m.y - 0.3, `ดาวตก · เหลือ ${Math.max(0, Math.ceil((m.land + MET.stay - sim.t) / 60))} ชม.`, "#bfe8ff");
    }
    if (!act.cave) civic(sim).ruins.forEach(r => { if (vis(r.x, r.y, 4) && explored(r.x, r.y)) put(frontierArt("ruin", r.ready > sim.t ? "#6a6a72" : "#ffe27a"), r.x, r.y, `${r.name}${r.ready > sim.t ? " (ถูกสำรวจแล้ว)" : ""}`, "#e8dcae"); });
    if (!act.cave) for (const g of peril(sim).gates) if (vis(g.x, g.y, 4) && watched(g.x, g.y)) { const f = gFace(g), c = gCol(g); put(frontierArt("rift", c), g.x, g.y, `เกต${f.em ? "ฉุกเฉิน" : f.red ? "แดง" : ""} ${gateLabel(f)} Lv.${gateLvl(f)}${f === g && (g.red || g.mis) && !g.em ? " ⚠" : ""} · ${gLeft(g)}`, c); }
    F.dungeons.forEach((d, i) => { if (vis(d.x, d.y, 4) && explored(d.x, d.y)) put(frontierArt("cave", "#c79bff"), d.x, d.y - 1.2, `${d.name} ชั้น ${d.floor}`, "#d8c0ff"); });
  }
  if (squad.length && !act.hero) {                 // วงใต้เท้าหน่วยที่เลือก และกรอบที่กำลังลาก
    ctx.strokeStyle = "#7dff9a"; ctx.lineWidth = 2 * dpr;
    for (const id of squad) { const q = sim.people.find(x => x.id === id); if (!q || !q.alive) continue; const r = Math.max(5 * dpr, cam.s * 0.45); ctx.beginPath(); ctx.ellipse(SX(q.x), SY(q.y), r, r * 0.5, 0, 0, 6.283); ctx.stroke(); }
  }
  if (box) { ctx.strokeStyle = "#7dff9a"; ctx.lineWidth = 2 * dpr; ctx.fillStyle = "rgba(125,255,154,.12)"; ctx.fillRect(box.x0, box.y0, box.x1 - box.x0, box.y1 - box.y0); ctx.strokeRect(box.x0, box.y0, box.x1 - box.x0, box.y1 - box.y0); }
  // บอสโลกและหมุดที่ผู้เล่นปัก เห็นได้ทุกระดับการซูม
  const nowMs = performance.now();
  for (const b of sim.beasts) if (b.world && !b.gone && watched(Math.floor(b.x), Math.floor(b.y))) {
    const px = SX(b.x), py = SY(b.y), r = (7 + 3 * Math.sin(nowMs / 250)) * dpr;
    if (!detail) { ctx.fillStyle = "#000"; ctx.fillRect(px - r - 2, py - r - 2, 2 * r + 4, 2 * r + 4); ctx.fillStyle = "#e0432e"; ctx.fillRect(px - r, py - r, 2 * r, 2 * r); }
    const t = `${MONSTERS[b.kind].name} ${Math.ceil(b.hp / b.max * 100)}%`, ty = detail ? py + 12 * dpr : py - r - 4 * dpr;
    ctx.lineWidth = 3 * dpr; ctx.strokeStyle = "rgba(0,0,0,.85)"; ctx.strokeText(t, px, ty); ctx.fillStyle = "#ff8a7a"; ctx.fillText(t, px, ty);
  }
  drawMarks(nowMs);
  for (let i = pings.length - 1; i >= 0; i--) {
    const g = pings[i], age = (nowMs - g.t) / 1000; if (age > 25) { pings.splice(i, 1); continue; }
    const px = SX(g.x + 0.5), py = SY(g.y + 0.5), r = (10 + (age * 14) % 16) * dpr;
    ctx.strokeStyle = g.color; ctx.lineWidth = 3 * dpr; ctx.beginPath(); ctx.arc(px, py, r, 0, 6.283); ctx.stroke();
    ctx.fillStyle = g.color; ctx.fillRect(px - 3 * dpr, py - 3 * dpr, 6 * dpr, 6 * dpr);
    ctx.lineWidth = 3 * dpr; ctx.strokeStyle = "rgba(0,0,0,.85)"; ctx.strokeText(g.name, px, py - 14 * dpr); ctx.fillStyle = "#fff"; ctx.fillText(g.name, px, py - 14 * dpr);
  }
}

// หมอกสงคราม: แผนที่ที่ยังไม่ได้สำรวจมืดสนิท เปิดด้วยสายตาของคนในประเทศเรา (นักสู้มองไกลกว่า) จำไว้ในเครื่องแยกตามห้อง ประเทศ และฤดูกาล
const FOGN = CFG.N >> 2, FOGC = 4, fog = { seen: new Uint8Array(FOGN * FOGN), lit: new Uint8Array(FOGN * FOGN), cv: document.createElement("canvas"), key: "", at: 0, dirty: true, count: 0, savedAt: 0 };
fog.cv.width = fog.cv.height = FOGN;
// เฝ้าอยู่ = ตอนนี้มีคน ทหาร ผู้กล้า หรืออาคารของเรามองเห็นช่องนั้น · ที่เคยสำรวจแต่ไม่มีใครเฝ้าจะมืดสลัว เห็นแต่ภูมิประเทศ ไม่เห็นศัตรู เกต สัตว์ประหลาด อาคารคนอื่น
const watched = (x, y) => me < 0 || (x >= 0 && y >= 0 && x < n && y < n && fog.lit[(y >> 2) * FOGN + (x >> 2)] === 1);
const explored = (x, y) => me < 0 || (x >= 0 && y >= 0 && x < n && y < n && fog.seen[(y >> 2) * FOGN + (x >> 2)] === 1);
function reveal(x, y, r) {
  const x0 = Math.max(0, Math.floor((x - r) / FOGC)), x1 = Math.min(FOGN - 1, Math.floor((x + r) / FOGC)), y0 = Math.max(0, Math.floor((y - r) / FOGC)), y1 = Math.min(FOGN - 1, Math.floor((y + r) / FOGC)), r2 = (r + 2) * (r + 2);
  for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) { const i = cy * FOGN + cx; if (fog.lit[i]) continue; const dx = cx * FOGC + 2 - x, dy = cy * FOGC + 2 - y; if (dx * dx + dy * dy <= r2) { fog.lit[i] = 1; if (!fog.seen[i]) { fog.seen[i] = 1; fog.count++; fog.dirty = true; } } }
}
function fogUpdate(now) {
  if (me < 0 || now - fog.at < 400) return; fog.at = now;
  const key = `seven-fog${FOGN}:${net ? net.room : "solo"}:${me}:${sim.realm.season}`;
  if (key !== fog.key) {                             // เข้าเกม เปลี่ยนประเทศ หรือฤดูกาลใหม่: โหลดที่เคยสำรวจไว้
    fog.key = key; fog.seen.fill(0); fog.count = 0; fog.dirty = true;
    try { const s = atob(localStorage.getItem(key) || ""); for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); for (let b = 0; b < 8; b++) if (c >> b & 1) { fog.seen[i * 8 + b] = 1; fog.count++; } } } catch { /* ไม่มีที่เก็บ */ }
  }
  if (fog.srv) {                                     // ที่สำรวจไว้ที่เก็บบนเซิร์ฟเวอร์ (เปิดจากเบราว์เซอร์ในแอปแชตที่ล้างที่เก็บทุกครั้งก็ไม่หาย)
    if (fog.srv.k === fogTag()) try { const s = atob(fog.srv.d), H = FOGN >> 1; for (let j = 0; j < H * H; j++) if (s.charCodeAt(j >> 3) >> (j & 7) & 1) { const x = (j % H) * 2, y = Math.floor(j / H) * 2; for (const i of [y * FOGN + x, y * FOGN + x + 1, (y + 1) * FOGN + x, (y + 1) * FOGN + x + 1]) if (!fog.seen[i]) { fog.seen[i] = 1; fog.count++; fog.dirty = true; } } } catch { /* ข้อมูลเสีย */ }
    fog.srv = null;
  }
  fog.lit.fill(0);
  const nat = sim.nations[me]; reveal(nat.cx, nat.cy, 16);
  for (const b of sim.buildings) if (b.nation === me && b.type !== "gone") reveal(b.x, b.y, b.type === "tower" ? 24 : 7);
  for (const p of sim.people) if (p.nation === me && p.alive && !(p === act.hero && act.cave)) reveal(p.x, p.y, p === act.hero ? Math.round(22 * (1 + HN.statFx(HN.stEff(HN.H(act.bag))).sight)) : p.cls ? 9 : 5);      // ผู้กล้าเห็นไกลพอครอบทั้งจอมือถือ (เดิม 11 ช่อง ศัตรูที่อยู่ขอบจอจึงล่องหน)
  for (const b of sim.beasts) if (b.from === me) reveal(b.x, b.y, 9);
  if (act.hero && !act.cave) for (const m of act.allies) reveal(m.x, m.y, 7);
  for (const g of peril(sim).gates) reveal(g.x, g.y, 5);      // เกตส่องแสงทะลุหมอก: เปิดแล้วทุกคนเห็นตำแหน่งบนแผนที่ทันที
  const g = fog.cv.getContext("2d"), im = g.createImageData(FOGN, FOGN), d = im.data;
  // หมอกแบบ gonna5 (FogLayer.js): ไม่เคยเห็นทึบสีเย็นเข้ม · เคยเห็นแล้วมืดครึ่ง ๆ · ขอบนุ่มด้วยการเกลี่ยค่า 2 รอบ
  const A = fog.a || (fog.a = new Float32Array(FOGN * FOGN)), B = fog.b || (fog.b = new Float32Array(FOGN * FOGN));
  for (let i = 0; i < FOGN * FOGN; i++) A[i] = fog.lit[i] ? 0 : fog.seen[i] ? 165 : 255;
  const blur = (src, dst) => { for (let y = 0; y < FOGN; y++) for (let x = 0; x < FOGN; x++) {
    let t = 0, c = 0; for (let dy = -1; dy <= 1; dy++) { const yy = y + dy; if (yy < 0 || yy >= FOGN) continue; for (let dx = -1; dx <= 1; dx++) { const xx = x + dx; if (xx < 0 || xx >= FOGN) continue; t += src[yy * FOGN + xx]; c++; } }
    dst[y * FOGN + x] = t / c; } };
  blur(A, B); blur(B, A); A.forEach((v, i) => { B[i] = v; });
  for (let i = 0; i < FOGN * FOGN; i++) { const a = B[i], u = a > 165 ? (a - 165) / 90 : 0; d[i * 4] = 4 + 3 * u; d[i * 4 + 1] = 7 + 6 * u; d[i * 4 + 2] = 9 + 7 * u; d[i * 4 + 3] = a; }
  g.putImageData(im, 0, 0);
  if (fog.dirty && now - fog.savedAt > 5000) { fog.dirty = false; fog.savedAt = now; let s = ""; for (let i = 0; i < FOGN * FOGN; i += 8) { let c = 0; for (let b = 0; b < 8; b++) if (fog.seen[i + b]) c |= 1 << b; s += String.fromCharCode(c); } try { localStorage.setItem(key, btoa(s)); } catch { /* ไม่มีที่เก็บ */ } }
}
const fogTag = () => `${FOGN}:${me}:${sim.realm.season}`;
// ย่อหมอกครึ่งความละเอียด (2×2 ช่องเป็น 1 บิต) ส่งไปเก็บกับกระเป๋าบนเซิร์ฟเวอร์ ~2.4 พันตัวอักษร
function fogPack() {
  if (me < 0 || !fog.key || fog.srv) return undefined; const H = FOGN >> 1, B = new Uint8Array(H * H >> 3);
  for (let y = 0; y < H; y++) for (let x = 0; x < H; x++) { const i = y * 2 * FOGN + x * 2; if (fog.seen[i] | fog.seen[i + 1] | fog.seen[i + FOGN] | fog.seen[i + FOGN + 1]) { const j = y * H + x; B[j >> 3] |= 1 << (j & 7); } }
  let s = ""; for (const c of B) s += String.fromCharCode(c); return { k: fogTag(), d: btoa(s) };
}
const pings = [];                          // หมุดบนแผนที่จากผู้เล่น { x, y, t, color, name }
// ป้ายบนอาคาร: ระดับ (จุดทอง) และความเสียหายจากการถูกล้อม (หลอดเลือดกับควัน)
// หิมะเกาะ: ทุกพิกเซลทึบที่ข้างบนโปร่งใส (ขอบบนหลังคา ชายคา ยอดเสา) ทาขาว คำนวณครั้งเดียวต่อรูป
const snowCache = new Map();
// ซากอาคาร: ส่วนบนพังหายเป็นแนวขรุขระ ที่เหลือไหม้ดำ มีถ่านแดงตามรอยหัก (ใช้กับอาคาร b.broken ทุกชนิด)
let ruinNow = false;
const ruinCache = new WeakMap();
function ruinOf(im) {
  let c = ruinCache.get(im); if (c) return c;
  const w = im.width, h = im.height; c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d"); g.drawImage(im, 0, 0); const img = g.getImageData(0, 0, w, h), d = img.data;
  let top = h, bot = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 200) { if (y < top) top = y; if (y > bot) bot = y; }
  const cut = top + (bot - top) * 0.5;
  for (let x = 0; x < w; x++) {
    const jag = cut + ((x * 7919 + 13) % 7) - 3 + Math.round(Math.sin(x * 0.7) * 2);
    for (let y = 0; y < h; y++) {
      const i = (y * w + x) * 4; if (d[i + 3] < 200) continue;              // เงาโปร่งแสงเก็บไว้
      if (y < jag) { d[i + 3] = 0; continue; }
      const r = (x * 31 + y * 17) % 23, ember = y < jag + 2 && r < 4;
      if (ember) { d[i] = 255; d[i + 1] = 110 + r * 20; d[i + 2] = 30; continue; }
      const soot = r < 6 ? 0.6 : 1;
      d[i] = (d[i] * 0.34 + 16) * soot; d[i + 1] = (d[i + 1] * 0.3 + 13) * soot; d[i + 2] = (d[i + 2] * 0.28 + 12) * soot;
    }
  }
  g.putImageData(img, 0, 0); ruinCache.set(im, c); return c;
}
function snowCap(im, sx, sw) {
  let m = snowCache.get(im); if (!m) snowCache.set(im, m = new Map()); let c = m.get(sx); if (c) return c;
  c = document.createElement("canvas"); c.width = sw; c.height = im.height; const g = c.getContext("2d"); g.drawImage(im, sx, 0, sw, im.height, 0, 0, sw, im.height);
  const d = g.getImageData(0, 0, sw, im.height).data, out = g.createImageData(sw, im.height), o = out.data, A = (x, y) => (y < 0 ? 0 : d[(y * sw + x) * 4 + 3]);
  for (let x = 0; x < sw; x++) for (let y = 0; y < im.height - 4; y++) if (A(x, y) > 100 && A(x, y - 1) < 40) {
    const i = (y * sw + x) * 4; o[i] = 244; o[i + 1] = 248; o[i + 2] = 255; o[i + 3] = 255;
    if (A(x, y + 1) > 100 && (x + y) % 3) { const j = i + sw * 4; o[j] = 206; o[j + 1] = 220; o[j + 2] = 240; o[j + 3] = 230; }
  }
  g.clearRect(0, 0, sw, im.height); g.putImageData(out, 0, 0); m.set(sx, c); return c;
}
// อาคารขั้น 2 มีรั้วไม้กับกระถางดอกไม้ ขั้น 3 ฐานหินก่ออิฐและธงประจำเผ่า (มองแวบเดียวรู้ว่าเมืองไหนโตกว่า)
function badge(b) {
  const s = cam.s, px = cam.x + (b.x + 0.5) * s, top = cam.y + (b.y - (b.type === "farm" ? 0.1 : 1.45)) * s, L = lv(b);
  if (L > 1) {
    const r = Math.max(2, Math.round(s * 0.11));
    for (let i = 0; i < L; i++) { const x = Math.round(px + (i - (L - 1) / 2) * r * 2.8); ctx.fillStyle = "#1a1408"; ctx.fillRect(x - r - 1, top - r - 1, 2 * r + 2, 2 * r + 2); ctx.fillStyle = "#ffd76a"; ctx.fillRect(x - r, top - r, 2 * r, 2 * r); ctx.fillStyle = "#fff6c8"; ctx.fillRect(x - r, top - r, r, r); }
  }
  if (b.broken) {                                    // พัง: ทับเงามืด ไม้คานไขว้ และป้าย "พัง" (เจ้าของซ่อมฟรี)
    const x0 = cam.x + (b.x - 0.1) * s, y0 = cam.y + (b.y - 0.9) * s, w = s * 1.2, h = s * 1.95;
    if (b.type === "farm") { ctx.fillStyle = "rgba(20,14,10,.5)"; ctx.fillRect(x0, y0, w, h); }   // อาคารอื่นวาดเป็นซาก (ruinOf) แล้ว
    if (b.type === "farm") ctx.strokeStyle = "#6a4a2a"; ctx.lineWidth = Math.max(2, s * 0.12); ctx.beginPath(); ctx.moveTo(x0 + w * 0.1, y0 + h * 0.35); ctx.lineTo(x0 + w * 0.9, y0 + h * 0.85); ctx.moveTo(x0 + w * 0.9, y0 + h * 0.35); ctx.lineTo(x0 + w * 0.1, y0 + h * 0.85); if (b.type === "farm") ctx.stroke();
    const lb = b.ruin === "fire" ? "ซาก" : "พัง";
    if (s >= 10 * dpr) { ctx.font = `bold ${Math.max(9 * dpr, Math.round(s * 0.34))}px system-ui`; ctx.textAlign = "center"; ctx.lineWidth = 3 * dpr; ctx.strokeStyle = "#000"; ctx.strokeText(lb, px, y0 + h * 0.3); ctx.fillStyle = b.nation === me ? "#ffd27a" : "#ff8a7a"; ctx.fillText(lb, px, y0 + h * 0.3); }
  }
  if (b.hp !== undefined) {
    const bw = s * 1.6, k = Math.max(0, b.hp / bldMaxHp(sim.nations[b.nation], b)), y = cam.y + (b.y + 1.15) * s;
    ctx.fillStyle = "#000"; ctx.fillRect(px - bw / 2 - 1, y - 1, bw + 2, s * 0.16 + 2); ctx.fillStyle = "#e0432e"; ctx.fillRect(px - bw / 2, y, bw * k, s * 0.16);
    for (let i = 0; i < 4; i++) { const t = (performance.now() / 1100 + i * 0.27 + b.id * 0.13) % 1, q = s * (0.2 + t * 0.25); ctx.fillStyle = `rgba(40,36,34,${0.7 * (1 - t)})`; ctx.fillRect(px + Math.sin(i * 2.4 + b.id) * s * 0.5 - q / 2, cam.y + (b.y + 0.2 - t * 1.8) * s, q, q); }
  }
}
const jitter = (id, k) => (((id * k) % 7) - 3) * 0.07;

// ร่มไม้ (แนวคิด seeThroughTrees ของ gonna5): ต้นไม้ที่โคนอยู่หน้าเท้าตัวละครและกล่องภาพทับตัว วาดซ้ำทับตัวละครแบบโปร่ง
const CANOPY_A = 0.45;
function canopy(ents, season, k) {
  const hit = new Map();
  for (const e of ents) {
    const o = e.p || e.m || null; if (!o || o.x === undefined) continue;
    const fx = SX(o.x), fy = SY(o.y), bw = (o === act.hero ? 7 : 5) * k, bh = (o === act.hero ? 22 : 16) * k, ix = Math.floor(o.x), iy = Math.floor(o.y);
    for (let ty = iy - 1; ty <= iy + 2; ty++) for (let tx = ix - 1; tx <= ix + 1; tx++) {
      if (tx < 0 || ty < 0 || tx >= n || ty >= n) continue;
      const t = world.tile[ty * n + tx]; if (t !== T.FOREST && t !== T.GRASS && t !== T.TUNDRA && t !== T.SNOW && t !== T.SWAMP) continue;
      for (const q of terrain.propsAt(tx, ty, season)) {
        if (!q.tree || q.y <= o.y || q.y - o.y > 2.2) continue;
        const left = SX(q.x) - q.p.ox * k, top = SY(q.y) - q.p.oy * k, w = q.p.cv.width * k, h = q.p.cv.height * k;
        if (fx + bw > left + 2 * k && fx - bw < left + w - 2 * k && fy > top + 2 * k && fy - bh < top + h - 4 * k) hit.set(tx + ":" + ty + ":" + q.x, q);
      }
    }
  }
  if (!hit.size) return;
  const list = [...hit.values()].sort((a, b) => a.y - b.y);
  ctx.globalAlpha = CANOPY_A;
  for (const q of list) ctx.drawImage(q.p.cv, Math.round(SX(q.x) - q.p.ox * k), Math.round(SY(q.y) - q.p.oy * k), Math.round(q.p.cv.width * k), Math.round(q.p.cv.height * k));
  ctx.globalAlpha = 1;
}
function drawPeopleDots(vis) {
  const s = cam.s, r = Math.max(1.5 * dpr, s * 0.45);
  for (const p of sim.people) {
    if (!p.alive || p.sea || p.state === "sleep" || p.state === "eat" || !vis(p.x, p.y, 1) || (p.nation !== me && !watched(p.x | 0, p.y | 0))) continue;
    ctx.fillStyle = sim.nations[p.nation].color;
    ctx.fillRect(cam.x + p.x * s - r / 2, cam.y + p.y * s - r / 2, r, r);
  }
  if (sel && sel.kind === "person") {
    const p = sim.people.find(q => q.id === sel.id);
    if (p) { ctx.strokeStyle = "#fff"; ctx.lineWidth = 2 * dpr; ctx.strokeRect(cam.x + p.x * s - 6 * dpr, cam.y + p.y * s - 6 * dpr, 12 * dpr, 12 * dpr); }
  }
}
const life = createLife();                            // ชาวเมืองมีชีวิต: ท่าทาง บับเบิล อีโมต ควัน (วาดอย่างเดียว ไม่แตะระบบเกม)
const shadeFace = new Map();                          // ทิศที่ประชาชนเงาแต่ละตนหันอยู่ (ตามทางที่เดินล่าสุด)
// ชาวบ้านชุดใหม่: เลือกชุดตามงาน เฟรมตามท่า (ยืน เดิน 4 จังหวะ ทำงาน 2 จังหวะ แบกของ) และหันหน้า/หลังตามทางเดินขึ้นลง
const VJOB = { farm: "plant", forage: "food", wood: "wood", build: "build", rock: "stone" }, VPOST = { quarry: "stone", mine: "stone", smith: "smith", bakery: "food" }, vView = new Map();
function villagerOf(p, moving, child, now) {
  const job = p.job === "post" ? VPOST[(sim.buildings[p.bld] || {}).type] || "idle" : VJOB[p.job] || "idle";
  const age = child ? 1 : ageYears(sim, p) >= CFG.OLD_AGE ? 2 : 0, ph = now / 140 + p.id * 1.37;
  const lv = vView.get(p.id); let view = lv ? lv.v : 0;
  if (moving && lv && Math.abs(p.y - lv.y) > 0.003) view = p.y < lv.y ? 1 : 0; else if (!moving) view = 0;
  vView.set(p.id, { y: p.y, v: view });
  const col = moving ? (p.carry ? VIL.COLS.carry : VIL.COLS.walk) + (Math.floor(ph) & 3) : p.state === "work" && job !== "idle" ? VIL.COLS.work + (Math.floor(ph / 2.4) & 1) : VIL.COLS.idle;
  return villagerFrame(p.nation, job, p.id % 3, p.sex === "F" ? 1 : 0, age, view, col, p.carry ? (p.carry.kind === "wood" ? "wood" : "food") : null);
}

// อากาศประจำเมือง (climate.js): ดูจากเมืองหลวงที่ใกล้กลางจอที่สุด
function skyNation() {
  const cx = (cv.width / 2 - cam.x) / cam.s, cy = (cv.height / 2 - cam.y) / cam.s; let best = me >= 0 ? me : 0, bd = Infinity;
  for (const nat of sim.nations) { if (nat.dormant) continue; const d = (nat.cx - cx) ** 2 + (nat.cy - cy) ** 2; if (d < bd) { bd = d; best = nat.id; } }
  return best;
}
const SKY_TINT = { cloudy: "rgba(30,36,52,.12)", rain: "rgba(24,32,54,.22)", storm: "rgba(14,18,40,.32)", snow: "rgba(210,222,245,.08)", blizzard: "rgba(225,232,250,.22)" };
function skyLayer(k, W, H) {
  if (SKY_TINT[k]) { ctx.fillStyle = SKY_TINT[k]; ctx.fillRect(0, 0, W, H); }
  if (k !== "rain" && k !== "storm") return;
  const now = performance.now(), heavy = k === "storm", n = Math.round(W * H / (heavy ? 7000 : 13000)), len = 13 * dpr, sp = 0.85 * dpr;
  ctx.strokeStyle = heavy ? "rgba(196,210,238,.42)" : "rgba(180,198,230,.32)"; ctx.lineWidth = Math.max(1, Math.round(dpr)); ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const hx = (i * 7919 % 1009) / 1009, hy = (i * 104729 % 997) / 997, y = (hy * (H + len) + now * sp * (0.85 + hx * 0.3)) % (H + len) - len, x = ((hx * W - y * 0.3) % W + W) % W;
    ctx.moveTo(x, y); ctx.lineTo(x - len * 0.3, y + len);
  }
  ctx.stroke();
  if (heavy) { const cyc = Math.floor(now / 5200), ph = now - cyc * 5200, r = (cyc * 2654435761 >>> 0) % 100;   // ฟ้าแลบเป็นจังหวะสุ่ม
    if (r < 55 && (ph < 90 || (ph > 170 && ph < 230))) { ctx.fillStyle = "rgba(235,240,255,.28)"; ctx.fillRect(0, 0, W, H); } }
}

function drawPerson(p, walk) {
  if (p.shade && MONSTERS[p.shade]) {                // เงาที่ปลุกขึ้นมา: ร่างเดิมของสัตว์ประหลาดตัวนั้น ในรูปเงา
    const def = MONSTERS[p.shade], A = def.art === "dragon" ? null : hart.monsters[def.art || p.shade] || hart.monsters.golem;
    if (A) {
      const q = smooth(p.id, p.x, p.y, 1050), k = cam.s / 16 * Math.min(1.2, def.scale || 1) * (p.elite ? 1.1 : 0.8), w = A.w * k, h = A.h * k, px = Math.round(cam.x + (q.x + jitter(p.id, 5)) * cam.s), py = Math.round(cam.y + (q.y + jitter(p.id, 11)) * cam.s + 2 * k), mv = p.path && p.pi < p.path.length && speed > 0;
      ctx.fillStyle = p.elite ? "rgba(150,90,255,.5)" : "rgba(60,30,120,.35)"; ctx.beginPath(); ctx.ellipse(px, py - k, w * (p.elite ? 0.6 : 0.45), (p.elite ? 4 : 2.5) * k, 0, 0, 6.283); ctx.fill();
      // ไม่ให้ยืนแข็งเป็นรูปปั้น: หันตามทางเดิน ยืนอยู่ก็ขยับตัวหายใจและลอยขึ้นลงเบาๆ มีไฟฟ้าห่อตัวแบบทหารเงา
      const lx = shadeFace.get(p.id), dir = lx && Math.abs(q.x - lx.x) > 0.004 ? (q.x < lx.x ? -1 : 1) : lx ? lx.d : (p.id % 2 ? -1 : 1); shadeFace.set(p.id, { x: q.x, d: dir });
      const tt = performance.now() / 1000 + p.id * 0.37, fr = mv ? walk : Math.floor(tt / 0.55) % 2, bob = Math.round(Math.sin(tt * 2.4) * 0.8 * k);
      const sa = fxl.shadeAura(), L = sa.beds[p.id % 3], qq = Math.max(w * 1.2, cam.s) / 44; ctx.globalAlpha = 0.8; ctx.drawImage(L.canvas, px - L.ox * qq, py - L.oy * qq + 1.5 * k, L.w * qq, L.h * qq);
      ctx.save(); ctx.translate(px, py + bob); if (dir < 0) ctx.scale(-1, 1); ctx.globalAlpha = 0.92; ctx.drawImage(A.shadow, fr * A.w, 0, A.w, A.h, -w / 2, -h, w, h); ctx.restore(); ctx.globalAlpha = 1;
      if (sel && sel.kind === "person" && sel.id === p.id) { ctx.strokeStyle = "#fff"; ctx.lineWidth = 2 * dpr; ctx.strokeRect(px - w / 2 - 3 * dpr, py - h - 3 * dpr, w + 6 * dpr, h + 6 * dpr); }
      return;
    }
  }
  const s = cam.s, w = Math.round(s * 0.625), h = Math.round(s * 0.875);
  const child = ageYears(sim, p) < CFG.ADULT_AGE ? 1 : 0;
  const moving = p.path && p.pi < p.path.length && speed > 0;
  const img = spr.nations[p.nation].people[p.undead ? `U${moving ? walk : 0}` : `${p.sex}${moving ? walk : 0}${p.id % 3}${child}`];
  const q = smooth(p.id, p.x, p.y, 1050), now = performance.now(), dir = life.facing(p, q.x, moving), eat = p.state === "eat", kb = s / 16;
  const px = Math.round(cam.x + (q.x + jitter(p.id, 5)) * s - w / 2), py = Math.round(cam.y + (q.y + jitter(p.id, 11)) * s - h + s * 0.2) - (p.mount ? Math.round(s * 0.3) : 0) - Math.round((p.undead || !moving ? life.bob(p, moving, walk, child, now, sim.nations[p.nation]) : 0) * kb);
  const vf = p.undead ? null : villagerOf(p, moving, child, now), ox = px + w / 2 - VIL.FOOT[0] * kb, oy = py + h - (VIL.FOOT[1] + 1) * kb, fw = VIL.FW * kb, fh = VIL.FH * kb;
  if (p.mount) {                                     // ม้า: ลำตัว หัว ขา (ขยับขาตอนเดิน)
    const m = s / 16, hx = px + w / 2 - 8 * m, hy = py + h - 4 * m, R = (a, b, c, d, col) => { ctx.fillStyle = col; ctx.fillRect(Math.round(hx + a * m), Math.round(hy + b * m), Math.ceil(c * m), Math.ceil(d * m)); }, lg = moving && walk ? 1 : 0, col = ["#8a5a34", "#d8d0c0", "#4a3424"][p.id % 3];
    R(0, 0, 16, 7, "#14120c"); R(1, 1, 14, 5, col); R(13, -5, 5, 6, "#14120c"); R(14, -4, 3, 5, col); R(16, -3, 3, 3, "#14120c"); R(16, -2, 2, 1, col); R(14, -6, 1, 2, "#14120c"); R(-1, 1, 2, 5, "#14120c");
    R(2 - lg, 7, 2, 5, "#14120c"); R(5 + lg, 7, 2, 5, "#14120c"); R(10 - lg, 7, 2, 5, "#14120c"); R(13 + lg, 7, 2, 5, "#14120c"); R(5, 1, 6, 2, sim.nations[p.nation].color);
  }
  if (!vf) { ctx.fillStyle = "rgba(0,0,0,.28)"; ctx.fillRect(px, py + h - Math.ceil(s * 0.06), w, Math.ceil(s * 0.08)); }
  const u = w / 10;
  if (eat) {                                         // กินข้าว: นั่งบนเสื่อหน้าบ้าน มีชามข้าวควันกรุ่น
    ctx.fillStyle = "#8a5a34"; ctx.fillRect(px - u * 2, py + h - u * 2, w + u * 4, u * 2); ctx.fillStyle = "#c08a50"; ctx.fillRect(px - u * 2, py + h - u * 2, w + u * 4, u * 0.7);
    const sy = py + Math.round(h * 3 / 14) - u; ctx.save(); if (dir < 0) { ctx.translate(px + w / 2, 0); ctx.scale(-1, 1); ctx.translate(-(px + w / 2), 0); }
    if (vf) ctx.drawImage(vf, 0, 0, VIL.FW, 15, ox, oy + 4 * kb, fw, 15 * kb); else ctx.drawImage(img, 0, 0, img.width, img.height * 11 / 14, px, sy, w, h * 11 / 14); ctx.restore();
    const bx = px + w / 2 + dir * u * 4, by = py + h - u * 3; ctx.fillStyle = "#f4f0e8"; ctx.fillRect(bx - u * 1.5, by, u * 3, u * 1.2); ctx.fillStyle = "#a05a30"; ctx.fillRect(bx - u, by + u * 1.2, u * 2, u * 0.8);
    const ph = (now / 900 + p.id * 0.3) % 1; ctx.globalAlpha = 0.6 * (1 - ph); ctx.fillStyle = "#fff"; ctx.fillRect(Math.round(bx + Math.sin(ph * 6) * u), Math.round(by - ph * u * 5), Math.max(1, u), Math.max(1, u)); ctx.globalAlpha = 1;
    life.note(p, px + w / 2, sy);
    if (sel && sel.kind === "person" && sel.id === p.id) { ctx.strokeStyle = "#fff"; ctx.lineWidth = 2 * dpr; ctx.strokeRect(px - 3 * dpr, sy - 3 * dpr, w + 6 * dpr, h * 11 / 14 + 6 * dpr); }
    return;
  }
  ctx.save(); if (dir < 0) { ctx.translate(px + w / 2, 0); ctx.scale(-1, 1); ctx.translate(-(px + w / 2), 0); }    // หันซ้าย: กลับด้านทั้งตัวและของในมือ
  if (vf) ctx.drawImage(vf, ox, oy, fw, fh); else ctx.drawImage(img, px, py, w, h);
  if (vf) { /* เครื่องมือและของที่แบกวาดอยู่ในเฟรมแล้ว */ }
  else if (p.carry) ctx.drawImage(spr.tools, (p.carry.kind === "wood" ? TOOL.log : TOOL.food) * 5, 0, 5, 8, px - u * 3, py + u * 3, u * 5, u * 8);
  else if (p.job && (p.state === "work" || p.state === "go")) {
    const ti = (TOOL[p.job] === undefined ? TOOL.build : TOOL[p.job]) * 5;
    if (p.state === "work") {                      // เหวี่ยงเครื่องมือเป็นจังหวะ
      const sw = Math.sin(performance.now() / 150 + p.id * 1.7), a = (sw > 0 ? sw * 0.9 : sw * 0.35) - 0.2;
      ctx.save(); ctx.translate(px + u * 7.5, py + u * 9); ctx.rotate(a); ctx.drawImage(spr.tools, ti, 0, 5, 8, -u * 1.5, -u * 7.5, u * 5, u * 8); ctx.restore();
    } else ctx.drawImage(spr.tools, ti, 0, 5, 8, px + u * 6, py + u * 2, u * 5, u * 8);
  }
  if (p.gear && !p.carry) {                          // นักสู้ถืออาวุธที่ตีให้ และมีแถบสีตามเกราะ
    const ga = gearIt(p.gear.armor), gw = gearIt(p.gear.weapon); if (ga) { ctx.fillStyle = RARITY[ga.q].color; if (vf) ctx.fillRect(ox + 6 * kb, oy + 11 * kb, 4 * kb, kb); else ctx.fillRect(px + u * 3, py + u * 7, u * 4, u * 1.2); }
    if (gw) { const im = heldSprite(gw); if (im) { const ww = im.width * u * 0.62, wh = im.height * u * 0.62, sw = p.atk ? Math.sin(performance.now() / 120 + p.id) * 0.5 : 0; ctx.save(); if (vf) ctx.translate(ox + 10.5 * kb, oy + 12 * kb); else ctx.translate(px + u * 8.5, py + u * 9.5); ctx.rotate(0.35 + sw); ctx.drawImage(im, -ww / 2, -wh, ww, wh); ctx.restore(); } }
  }
  ctx.restore();
  if (p.plg && p.sick > sim.t) {                     // ป่วยโรคระบาด: ไอพิษสีเขียวลอยรอบตัวและเงาเขียวใต้เท้า
    ctx.fillStyle = "rgba(110,200,70,.28)"; ctx.beginPath(); ctx.ellipse(px + w / 2, py + h - u, w * 0.55, u * 1.6, 0, 0, 6.283); ctx.fill();
    for (let j = 0; j < 3; j++) { const ph = (now / 1400 + j / 3 + p.id * 0.13) % 1; ctx.globalAlpha = 0.75 * (1 - ph); ctx.fillStyle = j ? "#7ad04a" : "#b4f07a"; ctx.fillRect(Math.round(px + w / 2 + (j - 1) * u * 2.5 + Math.sin(ph * 6 + j) * u), Math.round(py + h * 0.3 - ph * u * 6), Math.max(1, Math.round(u * 1.2)), Math.max(1, Math.round(u * 1.2))); }
    ctx.globalAlpha = 1;
  }
  life.workFx(ctx, sim, p, px, py, w, h, dir, now); life.note(p, px + w / 2, py);
  if (sel && sel.kind === "person" && sel.id === p.id) {
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 2 * dpr; ctx.strokeRect(px - 3 * dpr, py - 3 * dpr, w + 6 * dpr, h + 6 * dpr);
  }
}

/* ---------- โหมดสิงร่าง: วาดตัวเอก สัตว์ประหลาด ลูกธนู และตัวเลข ---------- */
// วงพลังค้างพื้น และแผ่นน้ำแข็งใต้เท้าตอนใช้สะพานน้ำแข็ง
const ZCOL = { berg: "170,225,255", toxic: "120,220,60", frost: "150,215,255", fire: "255,120,40", meteor: "255,90,30", shock: "255,228,92", dark: "120,70,220", trap: "210,160,70" };
function drawZones() {
  const s = cam.s;
  juice.drawDecals(ctx, cam);
  for (const z of act.zones) {
    if (z.type === "tomb") { drawTombZone(z); continue; }
    if (z.type === "dim") continue;                    // มิติน้ำแข็ง: เอฟเฟกต์ dimcast/dimopen วาดเอง
    if (z.type === "berg") {                          // ภูเขาน้ำแข็งถล่ม: ตอนตกเอฟเฟกต์วาดเงากับวงเตือนเอง · ลงแล้วเป็นลานน้ำแข็งมีรอยร้าวกับประกาย
      if (z.fall > 0) continue;
      const X = cam.x + z.x * s, Y = cam.y + z.y * s, rx = z.r * s, ry = rx * 0.8, fa = Math.min(1, z.life / 2) * Math.min(1, (z.max - 1.2 - z.life) / 0.5 + 0.15), tt = performance.now() / 1000;
      const g = ctx.createRadialGradient(X, Y, 0, X, Y, rx); g.addColorStop(0, `rgba(214,244,255,${0.55 * fa})`); g.addColorStop(0.7, `rgba(120,196,240,${0.42 * fa})`); g.addColorStop(1, `rgba(70,150,225,${0.3 * fa})`);
      ctx.save(); ctx.translate(X, Y); ctx.scale(1, 0.8); ctx.translate(-X, -Y); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(X, Y, rx, 0, 6.283); ctx.fill();
      ctx.strokeStyle = `rgba(235,252,255,${0.8 * fa})`; ctx.lineWidth = 2 * dpr; ctx.beginPath();
      for (let j = 0; j < 14; j++) { let an = j * 0.449 + ((j * 7) % 5) * 0.11, r0 = rx * 0.06; ctx.moveTo(X + Math.cos(an) * r0, Y + Math.sin(an) * r0); for (let q = 1; q <= 5; q++) { an += (((j * 13 + q * 29) % 11) - 5) * 0.035; const r1 = rx * (0.06 + 0.185 * q); ctx.lineTo(X + Math.cos(an) * r1, Y + Math.sin(an) * r1); } }
      ctx.stroke(); ctx.strokeStyle = `rgba(190,235,255,${0.8 * fa})`; ctx.lineWidth = 2 * dpr; ctx.beginPath(); ctx.arc(X, Y, rx, 0, 6.283); ctx.stroke(); ctx.restore();
      ctx.fillStyle = "#ffffff"; for (let j = 0; j < 46; j++) { const an = j * 2.399, rr = Math.sqrt((j + 0.5) / 46), tw = Math.sin(tt * 3 + j * 1.7); if (tw < 0.2) continue; ctx.globalAlpha = fa * (tw - 0.2); const pz = Math.max(2, Math.round(2 * dpr)); ctx.fillRect(Math.round(X + Math.cos(an) * rr * rx), Math.round(Y + Math.sin(an) * rr * ry), pz, pz); }
      for (let j = 0; j < 22; j++) { const ph = (tt * 0.16 + j * 0.37) % 1, an = j * 2.399, rr = Math.sqrt((j + 0.5) / 22) * 0.9, mx = X + Math.cos(an) * rr * rx + Math.sin(tt * 0.7 + j) * s * 0.4, my = Y + Math.sin(an) * rr * ry - ph * s * 2.6, mr = s * (1.2 + ph * 1.6);      // ไอเย็นลอยขึ้นจากลานน้ำแข็ง
        const mg = ctx.createRadialGradient(mx, my, 0, mx, my, mr); mg.addColorStop(0, `rgba(225,246,255,${Math.min(0.7, 0.3 * fa * (1 + 1.6 * Math.max(0, 1 - (z.max - 1.2 - z.life) / 3.5))) * Math.sin(ph * 3.1416)})`); mg.addColorStop(1, "rgba(225,246,255,0)"); ctx.fillStyle = mg; ctx.fillRect(mx - mr, my - mr, mr * 2, mr * 2); }
      ctx.globalAlpha = 1; continue;
    }
    const a = Math.min(1, z.life / 1.5) * (0.2 + 0.06 * Math.sin(performance.now() / 180));
    const zc = ZCOL[z.type] || "200,200,200"; ctx.fillStyle = `rgba(${zc},${a})`; ctx.strokeStyle = `rgba(${zc},${a * 2.5})`; ctx.lineWidth = 2 * dpr;
    ctx.beginPath(); ctx.ellipse(cam.x + z.x * s, cam.y + z.y * s, z.r * s, z.r * s * 0.8, 0, 0, 6.283); ctx.fill(); ctx.stroke();
  }
  for (const z of act.hazards) { const k = 1 - z.t / z.max, c = z.col || "255,40,30"; ctx.fillStyle = `rgba(${c},${0.12 + 0.3 * k})`; ctx.strokeStyle = `rgba(${c},.95)`; ctx.lineWidth = 2 * dpr;
    ctx.beginPath(); ctx.ellipse(cam.x + z.x * s, cam.y + z.y * s, z.r * s, z.r * s * 0.8, 0, 0, 6.283); ctx.stroke(); ctx.beginPath(); ctx.ellipse(cam.x + z.x * s, cam.y + z.y * s, z.r * s * k, z.r * s * 0.8 * k, 0, 0, 6.283); ctx.fill(); }
  const h = act.hero;
  if (h && act.buff.bridge > 0) { ctx.fillStyle = "rgba(200,236,255,.85)"; ctx.beginPath(); ctx.ellipse(cam.x + h.x * s, cam.y + h.y * s, s * 0.9, s * 0.6, 0, 0, 6.283); ctx.fill(); }
  if (h && act.buff.domain > 0) { ctx.fillStyle = "rgba(30,16,70,.35)"; ctx.beginPath(); ctx.ellipse(cam.x + h.x * s, cam.y + h.y * s, s * 8, s * 6.4, 0, 0, 6.283); ctx.fill(); }
}
function drawCaravan(c, envoy) {                  // เกวียนสินค้าสีประจำประเทศ หรือทูตถือธง
  const q = smooth((envoy ? "e" : "c") + c.id, c.x, c.y, 61000);
  const k = cam.s / 16, x = Math.round(cam.x + q.x * cam.s), y = Math.round(cam.y + q.y * cam.s), R = (a, b, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x + a * k, y + b * k, w * k, h * k); };
  if (envoy) { const col = sim.nations[c.from].color; R(-4, -2, 8, 2, "#0005"); R(-3, -8, 6, 6, "#6a4a2a"); R(2, -10, 3, 3, "#8a6a40"); R(-3, -2, 1, 2, "#2a1c10"); R(2, -2, 1, 2, "#2a1c10"); R(-1, -13, 3, 5, col); R(-1, -16, 2, 2, "#e8c8a0"); R(-4, -22, 1, 12, "#3a2a1a"); R(-3, -22, 6, 4, "#f2ead6"); R(-3, -22, 6, 1, col); return; }
  R(-7, -3, 14, 2, "#0005"); R(-6, -9, 12, 6, "#6a4a2a"); R(-6, -9, 12, 1, "#8a6a40"); R(-5, -13, 10, 4, sim.nations[c.from].color); R(-5, -13, 10, 1, "#fff6");
  R(-5, -4, 3, 3, "#2a1c10"); R(2, -4, 3, 3, "#2a1c10"); R(-4, -3, 1, 1, "#8a6a40"); R(3, -3, 1, 1, "#8a6a40");
}
// กองเรือ (naval.js): เรือที่ต่อเสร็จแล้ว ตำแหน่งระหว่างช่องคิดจากระยะที่สะสม (acc) แล้วทำให้ลื่นตามความเร็วเกม
const navyShips = () => (sim.realm && sim.realm.navy ? sim.realm.navy.ships.filter(q => q.st !== "build" && q.i >= 0) : []);
function shipPos(sh) {
  let x = sh.i % n + 0.5, y = ((sh.i / n) | 0) + 0.5;
  if ((sh.st === "out" || sh.st === "back" || sh.st === "hunt") && sh.pi < sh.path.length) { const j = sh.path[sh.pi], jx = j % n + 0.5, jy = ((j / n) | 0) + 0.5, f = Math.min(1, sh.acc / (jx !== x && jy !== y ? 1.41 : 1)); x += (jx - x) * f; y += (jy - y) * f; }
  else if (sh.st === "moor") { const k = shipsOf(sim, sh.nat).filter(q => q.st === "moor" && q.i === sh.i).indexOf(sh); x += (k % 3) * 0.9 - 0.9 * (k > 0 ? 1 : 0); y += Math.floor(k / 3) * 0.6; }   // จอดหลายลำที่เดียวกัน: เรียงกัน
  return smooth("ship" + sh.id, x, y, Math.max(80, NAVAL.every * 1000 / Math.max(0.05, speed)));
}
function shipNear(wx, wy, reach) { let best = null, bd = Math.max(1.2, reach); for (const sh of navyShips()) { const q = shipPos(sh), d = Math.hypot(q.x - wx, q.y - 0.4 - wy); if (d < bd && (sh.nat === me || watched(q.x | 0, q.y | 0))) { bd = d; best = sh; } } return best ? (best.port >= 0 && sim.buildings[best.port] && sim.buildings[best.port].type !== "gone" ? best.port : best.yard) : null; }
function drawShip(sh, q) {                           // ภาพเรือแบบ gonna5 ใบเรือสีชาติ หันตามทิศที่แล่น โคลงตามคลื่น มีฟองท้ายเรือตอนแล่น
  const a = shipArt(sh.kind, sim.nations[sh.nat].color), now = performance.now(), k = cam.s / 16, moving = sh.st === "out" || sh.st === "back" || (sh.st === "hunt" && sh.pi < sh.path.length);
  const bob = Math.sin(now / 650 + sh.id * 1.7) * (moving ? 0.9 : 0.5) * k, col = Math.floor(now / 520 + sh.id) % SHIP_COLS;
  const x = Math.round(cam.x + q.x * cam.s), y = Math.round(cam.y + (q.y + 0.25) * cam.s + bob), w = a.fw * k, h = a.fh * k, flip = sh.dir < 0;
  if (moving) {                                      // ร่องคลื่นท้ายเรือ
    ctx.fillStyle = "rgba(225,240,245,.55)";
    for (let i = 1; i <= 4; i++) { const tx = x + (flip ? 1 : -1) * (a.fw * 0.42 + i * 3.2) * k, sp = i * 0.9 * k, wv = Math.sin(now / 300 + i) * k; ctx.globalAlpha = 0.55 - i * 0.11; ctx.fillRect(tx - k, y - sp - k + wv, 2 * k, k); ctx.fillRect(tx - k, y + sp - wv, 2 * k, k); }
    ctx.globalAlpha = 1;
  }
  ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1);
  ctx.drawImage(a.cv, col * a.fw, 0, a.fw, a.fh, Math.round(-a.ox * k), Math.round(-a.oy * k), Math.round(w), Math.round(h)); ctx.restore();
  const fire = shipFire.get(sh.id), ft = fire ? now - fire.t : 1e9;
  if (ft < 900) {                                    // ปืนใหญ่ยิง: แสงวาบที่ปากกระบอกแล้วควันลอยจาง
    const d = fire.dir, mx = x + d * a.fw * 0.2 * k, my = y - a.fh * 0.2 * k;
    if (ft < 140) { ctx.fillStyle = "#fff3b0"; ctx.fillRect(mx - 2 * k, my - 2 * k, 5 * k, 4 * k); ctx.fillStyle = "#ffb23e"; ctx.fillRect(mx + d * 3 * k - k, my - k, 4 * k, 2 * k); }
    const f = ft / 900; ctx.fillStyle = "#d9d4c8";
    for (let i = 0; i < 4; i++) { const r = (2 + i * 0.8 + f * 4) * k; ctx.globalAlpha = Math.max(0, 0.7 - f * 0.8) * (1 - i * 0.15); ctx.fillRect(Math.round(mx + d * (i * 2.5 + f * 7) * k - r / 2), Math.round(my - (i * 1.6 + f * 9) * k - r / 2), Math.round(r), Math.round(r)); }
    ctx.globalAlpha = 1;
  }
  const hp = shipHp(sh), hm = shipMax(sh);
  if (hp < hm) { const bw = 26 * k, bx = Math.round(x - bw / 2), by = Math.round(y - a.oy * k - 6 * k), f = Math.max(0, hp / hm); ctx.fillStyle = "rgba(0,0,0,.65)"; ctx.fillRect(bx - k, by - k, bw + 2 * k, 4 * k); ctx.fillStyle = f > 0.5 ? "#6fcf5f" : f > 0.25 ? "#e8c04a" : "#e0503c"; ctx.fillRect(bx, by, Math.round(bw * f), 2 * k); }
  if (sh.army && sh.army.length && (sh.nat === me || cam.s >= 14)) { ctx.fillStyle = "#c9ccd4"; for (let i = 0; i < Math.min(8, sh.army.length); i++) ctx.fillRect(Math.round(x + (i - Math.min(8, sh.army.length) / 2) * 3 * k), Math.round(y - a.fh * 0.36 * k), Math.round(2 * k), Math.round(3 * k)); }      // หมวกทหารบนดาดฟ้า
  if (sel && sel.kind === "building" && (sel.id === sh.port || sel.id === sh.yard) && sh.nat === me) { ctx.font = `600 ${11 * dpr}px 'Sarabun',system-ui,sans-serif`; ctx.textAlign = "center"; ctx.lineWidth = 3 * dpr; ctx.strokeStyle = "rgba(0,0,0,.85)"; const t = `${sh.name} · ${shipState(sh)}`; ctx.strokeText(t, x, y - a.oy * k - 3 * dpr); ctx.fillStyle = "#f2ead6"; ctx.fillText(t, x, y - a.oy * k - 3 * dpr); }
}
// ปืนใหญ่เรือรบ (naval.js ส่งเหตุการณ์ cannon / sink): แสงวาบและควันที่เรือ ลูกปืนใหญ่ลอยโค้งไปตก เรือที่จมเอียงแล้วค่อย ๆ จมหาย
const shipFire = new Map(), shots = [], wrecks = [];
function drawShots() {
  const now = performance.now(), k = cam.s / 16;
  for (let i = shots.length - 1; i >= 0; i--) {
    const q = shots[i], f = (now - q.t) / 520;
    if (f >= 1) { shots.splice(i, 1); if (!act.cave) { fxl.spawn("hit", q.tx, q.ty - 0.2, 0.6, 0); if (sim.world.tile[(q.ty | 0) * n + (q.tx | 0)] <= 1) fxl.burst(q.tx, q.ty); } continue; }
    const x = q.x + (q.tx - q.x) * f, y = q.y + (q.ty - q.y) * f - Math.sin(f * Math.PI) * 1.4 - 0.5, r = Math.max(2, Math.round(2 * k));
    ctx.fillStyle = "#16171a"; ctx.fillRect(Math.round(cam.x + x * cam.s - r / 2), Math.round(cam.y + y * cam.s - r / 2), r, r);
    ctx.fillStyle = "rgba(217,212,200,.5)"; ctx.fillRect(Math.round(cam.x + (x - (q.tx - q.x) * 0.04) * cam.s - r / 2), Math.round(cam.y + (y + 0.05) * cam.s - r / 2), r, r);
  }
  for (let i = wrecks.length - 1; i >= 0; i--) if (now - wrecks[i].t > 3200) wrecks.splice(i, 1);
}
function drawWreck(w) {
  const f = Math.min(1, (performance.now() - w.t) / 3200), a = shipArt(w.kind, sim.nations[w.nat].color), k = cam.s / 16, x = Math.round(cam.x + w.x * cam.s), y = Math.round(cam.y + (w.y + 0.25) * cam.s);
  ctx.save(); ctx.beginPath(); ctx.rect(x - a.fw * k, y - a.fh * k * 1.5, a.fw * k * 2, a.fh * k * 1.5 + k); ctx.clip();      // ส่วนที่จมใต้ผิวน้ำถูกตัดออก
  ctx.translate(x, y + f * a.fh * 0.75 * k); ctx.rotate((w.dir < 0 ? -1 : 1) * f * 0.5); if (w.dir < 0) ctx.scale(-1, 1);
  ctx.globalAlpha = 1 - f * f * 0.5; ctx.drawImage(a.cv, 0, 0, a.fw, a.fh, Math.round(-a.ox * k), Math.round(-a.oy * k), Math.round(a.fw * k), Math.round(a.fh * k)); ctx.restore(); ctx.globalAlpha = 1;
  ctx.fillStyle = "rgba(225,240,245,.7)";
  for (let i = 0; i < 6; i++) { const ph = (performance.now() / 260 + i * 1.7) % 3, bx = x + Math.sin(i * 2.4) * a.fw * 0.3 * k; ctx.globalAlpha = Math.max(0, 0.7 - ph / 3) * (1 - f * 0.4); ctx.fillRect(Math.round(bx), Math.round(y - ph * 3 * k), Math.round(2 * k), Math.round(2 * k)); }
  ctx.globalAlpha = 1;
}
const natName = id => (sim.nations[id] ? sim.nations[id].name : "");
function warState(sh) {                              // สถานะเรือรบ: เฝ้าน่านน้ำ ยกพลขึ้นบก ยิงถล่ม สกัดเรือ ขนของกลับ
  const tk = sh.task, k = sh.army ? sh.army.length : 0, c = sh.cargo || {}, got = Math.floor((c.food || 0) + (c.wood || 0) + (c.gold || 0));
  if (sh.st === "moor") return sh.guard ? "เฝ้าน่านน้ำอยู่ที่ท่า" : "จอดอยู่ที่ท่า";
  if (sh.st === "hunt") { const q = sim.realm.navy.ships.find(o => o.id === sh.prey); return q ? `ออกสกัด${NAVAL.kinds[q.kind].name}ของ${natName(q.nat)}` : SHIP_ST.hunt; }
  if (sh.st === "out" && tk && tk.k === "land") return `แล่นไปยกพลขึ้นบกที่${natName(tk.to)} พร้อมทหาร ${k} หน่วย`;
  if (sh.st === "out" && tk && tk.k === "bomb") return `แล่นไปยิงถล่มชายฝั่ง${natName(tk.to)}`;
  if (sh.st === "out") return "ลาดตระเวนรอบท่า";
  if (sh.st === "land") return `ทอดสมอที่ชายฝั่ง${natName(tk.to)} รอทหาร ${sim.beasts.filter(b => b.ship === sh.id).length} หน่วยที่ขึ้นบก${got ? ` · ของบนเรือ ${got}` : ""}`;
  if (sh.st === "bomb") return `กำลังยิงถล่มชายฝั่ง${natName(tk.to)} (${tk.hits || 0} ชุด)`;
  return k || got ? `แล่นกลับ${k ? `พร้อมทหาร ${k} หน่วย` : ""}${got ? `${k ? "และ" : "พร้อม"}ของที่ปล้นได้ ${got}` : ""}` : SHIP_ST.back;
}
const shipState = sh => sh.st !== "build" && sh.kind === "warship" ? warState(sh) : sh.st === "build" ? `กำลังต่อ ${Math.floor(sh.prog / NAVAL.kinds[sh.kind].work * 100)}%` : sh.st === "out" && sh.to >= 0 ? `กำลังแล่นไปขายของที่${sim.nations[sh.to].name}` : sh.st === "out" ? "กำลังแล่นไปจุดจับปลา" : sh.st === "quay" ? `เทียบท่า${sim.nations[sh.to] ? sim.nations[sh.to].name : ""} ขายของ` : SHIP_ST[sh.st];
// แผงเรือในการ์ดท่าเรือ/อู่ต่อเรือ: รายการเรือ สถานะ ของบนเรือ เสบียง และปุ่มคำสั่ง
function shipRows(nat, st) {
  const list = shipsOf(sim, nat.id); if (!list.length) return st("กองเรือ", "ยังไม่มีเรือ · สร้างอู่ต่อเรือแล้วสั่งต่อเรือที่การ์ดอู่", null, true);
  return list.map(sh => { const D = NAVAL.kinds[sh.kind], crew = sim.people.filter(p => p.sea === sh.id).length, cargo = Object.entries(sh.cargo || {}).filter(([, v]) => v >= 1).map(([g, v]) => `${GOODS[g] ? GOODS[g].name : g === "gold" ? "ทอง" : g} ${Math.floor(v)}`).join(" ");
    if (sh.kind === "warship") return st(`${D.name} "${sh.name}"`, [shipState(sh), sh.st !== "build" ? `ตัวเรือ ${Math.ceil(shipHp(sh))}/${D.hp}` : "", sh.st !== "build" && sh.st !== "moor" ? `ลูกเรือ ${crew}/${D.crew} · เสบียง ${Math.floor(sh.sup)}` : "", sh.army && sh.army.length ? `ทหารบนเรือ ${sh.army.length}/${D.troops}` : "", cargo ? `ของที่ปล้นได้ ${cargo}` : "",
      sh.st !== "build" ? (sh.guard ? "เฝ้าน่านน้ำ: เปิด" : "เฝ้าน่านน้ำ: ปิด") : "", sh.sunk ? `จม/ยึดเรือศัตรู ${sh.sunk} ลำ` : "", sh.looted ? `ปล้นได้รวม ${sh.looted}` : ""].filter(Boolean).join(" · "), null, true);
    const bits = [shipState(sh), sh.st !== "build" && sh.st !== "moor" ? `ลูกเรือ ${crew}/${D.crew} · เสบียง ${Math.floor(sh.sup)}` : "", sh.load ? `ปลา ${sh.load}/${D.hold}` : "", cargo ? `บรรทุก ${cargo}` : "", sh.gold ? `ทองขาย ${sh.gold}` : "",
      sh.st !== "build" ? (sh.auto ? "อัตโนมัติ" : "รอคำสั่ง") : "", sh.kind === "fishing" && sh.caught ? `จับได้รวม ${sh.caught}` : "", sh.kind === "merchant" && sh.earned ? `ค้าได้รวม ${sh.earned} ทอง` : "", sh.kind === "merchant" && sh.last && sh.last.to >= 0 && sim.nations[sh.last.to] ? `ล่าสุด ${sim.nations[sh.last.to].name} +${sh.last.gold}` : ""].filter(Boolean);
    return st(`${D.name} "${sh.name}"`, bits.join(" · "), null, true); }).join("");
}
// คำสั่งเรือรบ: เฝ้าน่านน้ำ ยกพลขึ้นบก (เลือกเมือง แล้วเลือกจำนวนทหาร) ยิงถล่มชายฝั่ง เรียกกลับ
function warOpts(sh, D, opts, done) {
  const nat = sim.nations[me], W = NAVAL.war, moor = sh.st === "moor";
  const foes = fn => sim.nations.filter(o => o.id !== me && !o.dormant).map(o => { const pal = allied(sim, me, o.id), bd = bound(sim, me, o.id), k = counter(me, o.id);
    return { html: `<b>${o.name}</b><span>${pal ? "มีสนธิสัญญากันอยู่ ต้องฉีกก่อน" : bd ? "เจ้าประเทศราชกับเมืองขึ้นตีกันไม่ได้" : `ความสัมพันธ์ ${relOf(sim, me, o.id)}${k > 1 ? " · ได้เปรียบสาย" : k < 1 ? " · เสียเปรียบสาย" : ""}`}</span>`, off: pal || bd, cls: "bad", fn: () => fn(o) }; });
  opts.push({ html: `<b>เฝ้าน่านน้ำ: ${sh.guard ? "เปิด" : "ปิด"}</b><span>เปิดไว้ ลาดตระเวนรอบท่าทุกเช้า ยิงและออกสกัดเรือของประเทศศัตรูที่เข้ามาใน ${W.sight} ช่องรอบท่า (ศัตรู = ความสัมพันธ์ ${W.hostile} ลงไป หรือกำลังรบกัน ไม่ยิงคู่สนธิสัญญา)</span>`, fn: () => order({ type: "shipGuard", nation: me, ship: sh.id, on: !sh.guard }, r => done({ ...r, msg: r.on ? `"${sh.name}" เฝ้าน่านน้ำแล้ว` : `"${sh.name}" เลิกเฝ้าน่านน้ำ` })) });
  if (moor) {
    const none = !sim.nations.some(o => o.id !== me && !o.dormant), why = none ? "ยังไม่มีประเทศอื่นตั้งเมือง · " : "";
    const cap = Math.min(nat.troops, D.troops), away = sim.beasts.some(q => q.from === me) || shipsOf(sim, me).some(q => q.army && q.army.length);
    opts.push({ html: `<b>ยกพลขึ้นบก</b><span>${why || (nat.troops < 1 ? "ยังไม่มีหน่วยพิเศษ · " : away ? "ทัพชุดก่อนยังไม่กลับ · " : "")}ขน${PATHS[me].unit.name}ไม่เกิน ${D.troops} หน่วยไปขึ้นฝั่งใกล้เมืองหลวงของเป้าหมาย ข้ามการเดินทัพทางบก สู้และปล้นเหมือนยกทัพ ของขนกลับทางเรือ (ความสัมพันธ์ ${W.landing.rel}) เรือจมทหารบนเรือสูญ</span>`, cls: "bad", off: none || nat.troops < 1 || away,
      fn: () => choose(`ยกพลขึ้นบก: "${sh.name}"`, nat.troops < 1 ? "ยังไม่มีหน่วยพิเศษ" : "เลือกเมืองที่จะยกพลขึ้นบก (ต้องมีชายฝั่งที่เรือไปถึง ห่างเมืองหลวงไม่เกิน " + W.landing.reach + " ช่อง)", foes(o =>
        choose(`ยกพลขึ้นบกที่${o.name}`, `มี${PATHS[me].unit.name} ${nat.troops} หน่วย เรือบรรทุกได้ ${D.troops} หน่วย`, [...new Set([cap, Math.ceil(cap / 2), 1])].filter(c => c >= 1).map(c => ({ html: `<b>ส่ง ${c} หน่วย</b><span>${c === cap ? "เต็มกำลังที่ขนได้" : c === 1 ? "หยั่งเชิง" : "ครึ่งหนึ่ง เหลือไว้เฝ้าเมือง"}</span>`, cls: "bad",
          fn: () => order({ type: "shipLand", nation: me, ship: sh.id, target: o.id, count: c }, r => done({ ...r, msg: `"${sh.name}" ออกเรือไปยกพลขึ้นบกที่${o.name} ทหาร ${c} หน่วย ถึงในราว ${r.hours} ชั่วโมง` })) })), () => {})), () => {}) });
    opts.push({ html: `<b>ยิงถล่มชายฝั่ง</b><span>${why}ปืนใหญ่ ${D.cannons} กระบอกยิงสิ่งก่อสร้าง รั้ว และท่าเรือของเป้าหมายในระยะ ${W.bombard.range} ช่องจากน้ำ นานสุด ${W.bombard.time / 60} ชั่วโมง หอคอยยิงสวนได้ (ความสัมพันธ์ ${W.bombard.rel})</span>`, cls: "bad", off: none,
      fn: () => choose(`ยิงถล่มชายฝั่ง: "${sh.name}"`, "เลือกเมืองเป้าหมาย", foes(o => order({ type: "shipBombard", nation: me, ship: sh.id, target: o.id }, r => done({ ...r, msg: `"${sh.name}" ออกเรือไปยิงถล่มชายฝั่ง${o.name} ถึงในราว ${r.hours} ชั่วโมง` }))), () => {}) });
  } else if (sh.st !== "back") opts.push({ html: `<b>${sh.st === "land" ? "เรียกทหารกลับขึ้นเรือ" : "เรียกกลับท่า"}</b><span>${sh.st === "land" ? "ทหารที่ขึ้นบกถอยกลับขึ้นเรือทันที แล้วเรือแล่นกลับ" : "หยุดภารกิจแล้วแล่นกลับ"}</span>`, cls: "bad", fn: () => order({ type: "shipRecall", nation: me, ship: sh.id }, r => done({ ...r, msg: r.embark ? "สั่งถอยทัพกลับขึ้นเรือแล้ว" : `"${sh.name}" กำลังแล่นกลับท่า` })) });
  opts.push({ html: "<b>ดูเรือ</b><span>เลื่อนจอไปที่เรือ</span>", fn: () => { const q = shipPos(sh); lookAt(Math.floor(q.x), Math.floor(q.y)); } });
}
function shipActs(b, acts) {
  const nat = sim.nations[me], list = shipsOf(sim, me), done = r => { toast(r.ok ? r.msg : r.error, r.ok ? "good" : "bad"); renderCard(true); };
  if (b.type === "shipyard" && b.type !== "site") { acts.push({ lab: "สั่งต่อเรือ" });
    for (const [k, D] of Object.entries(NAVAL.kinds)) acts.push({ label: `ต่อ${D.name} · ไม้ ${D.wood} ทอง ${D.gold}${D.iron ? ` เหล็ก ${D.iron}` : ""}`, icon: k === "fishing" ? "boat" : k === "warship" ? "warship" : "ship", cls: "go", off: list.length >= NAVAL.max ? `เรือครบ ${NAVAL.max} ลำ` : b.broken ? "อู่พัง" : lack({ wood: D.wood, gold: D.gold, iron: D.iron || 0 }),
      fn: () => order({ type: "shipBuild", nation: me, kind: k }, r => done({ ...r, msg: `สั่งต่อ${D.name} "${r.name}" แล้ว ช่างต่อเรือจะมาช่วยกันต่อที่อู่ (ลูกเรือ ${D.crew} คน ${k === "warship" ? `ปืนใหญ่ ${D.cannons} กระบอก บรรทุกทหาร ${D.troops} หน่วย` : `ความจุ ${D.hold}`})` })) }); }
  if (list.length) acts.push({ lab: "คำสั่งเรือ" });
  for (const sh of list) {
    const D = NAVAL.kinds[sh.kind], opts = [];
    if (sh.st === "build") opts.push({ html: `<b>ยกเลิกการต่อ</b><span>${sh.prog > 0 ? "เริ่มต่อแล้ว คืนของครึ่งหนึ่ง" : "ยังไม่เริ่ม คืนของเต็ม"}</span>`, cls: "bad", fn: () => order({ type: "shipRecall", nation: me, ship: sh.id }, r => done({ ...r, msg: "ยกเลิกการต่อเรือแล้ว" })) });
    else if (sh.kind === "warship") warOpts(sh, D, opts, done);
    else {
      opts.push({ html: `<b>อัตโนมัติ: ${sh.auto ? "เปิด" : "ปิด"}</b><span>${sh.kind === "fishing" ? "เปิดไว้ ออกจับปลาเองทุกเช้า 05:00–15:00 กลับก่อนค่ำ" : "เปิดไว้ ขนของส่วนเกิน (เกินครึ่งคลัง) ไปขายเมืองที่ให้ราคาดีเอง"}</span>`, fn: () => order({ type: "shipAuto", nation: me, ship: sh.id, on: !sh.auto }, r => done({ ...r, msg: r.on ? `"${sh.name}" ทำงานเองแล้ว` : `"${sh.name}" รอคำสั่ง` })) });
      if (sh.st === "moor" && sh.kind === "fishing") opts.push({ html: `<b>ออกจับปลาเดี๋ยวนี้</b><span>ลูกเรือ ${D.crew} คน กลับมาเมื่อเต็มลำ (${D.hold}) หรือก่อนค่ำ</span>`, fn: () => order({ type: "shipSend", nation: me, ship: sh.id, task: "fish" }, r => done({ ...r, msg: r.sailed ? `"${sh.name}" ออกจับปลาแล้ว` : r.msg })) });
      if (sh.st === "moor" && sh.kind === "merchant") {
        opts.push({ html: "<b>ไปขายของ: เลือกเมืองเอง</b><span>เมืองที่ให้ราคาของที่เรามีเหลือดีที่สุด</span>", fn: () => order({ type: "shipSend", nation: me, ship: sh.id, task: "trade", target: -1 }, r => done({ ...r, msg: r.sailed ? `"${sh.name}" ออกเรือไปขายของแล้ว` : r.msg })) });
        for (const o of sim.nations) if (canTrade(sim, nat, o)) { const best = NAVAL.trade.goods.map(g => [g, shipPrice(sim, o, g, nat)]).sort((x, y) => y[1] - x[1])[0];
          opts.push({ html: `<b>ไปขายที่${o.name}</b><span>ให้ราคาดีสุด: ${GOODS[best[0]].name} ${best[1].toFixed(1)} ทอง/หน่วย</span>`, fn: () => order({ type: "shipSend", nation: me, ship: sh.id, task: "trade", target: o.id }, r => done({ ...r, msg: r.sailed ? `"${sh.name}" ออกเรือไป${o.name}แล้ว` : r.msg })) }); }
      }
      if (sh.st !== "moor") opts.push({ html: "<b>เรียกกลับท่า</b><span>หยุดงานแล้วแล่นกลับ (ปิดอัตโนมัติ)</span>", cls: "bad", fn: () => order({ type: "shipRecall", nation: me, ship: sh.id }, r => done({ ...r, msg: `"${sh.name}" กำลังแล่นกลับท่า` })) });
      opts.push({ html: "<b>ดูเรือ</b><span>เลื่อนจอไปที่เรือ</span>", fn: () => { const q = shipPos(sh); lookAt(Math.floor(q.x), Math.floor(q.y)); } });
    }
    acts.push({ label: `${D.name} "${sh.name}" · ${shipState(sh)}`, icon: sh.kind === "fishing" ? "boat" : sh.kind === "warship" ? "warship" : "ship", fn: () => choose(`${D.name} "${sh.name}"`, shipState(sh), opts, () => {}) });
  }
}
let gloom = null;
// ภาพของอาคาร: โรงช่างใช้ภาพโรงเดิมตามของที่ผลิต
const artKind = b => b.type !== "workshop" ? b.type : b.make === "wine" ? "winery" : b.make === "jewel" ? "jeweler" : "weaver";
// ปุ่มกำแพงเมืองอัตโนมัติ (wall.js): เปิด/ปิด + ความคืบหน้าแนวรั้ว
function wallBtn(nat, again) {
  const on = wallOn(nat), w = on && wallState(sim, nat, inTerritory);
  const st = w ? (w.miss ? ` · ล้อมแล้ว ${w.have}/${w.have + w.miss}` : ` · ล้อมครบ`) : on ? " · เริ่มพรุ่งนี้" : "";
  return [`${ic("auto")}กำแพงเมืองเอง: ${on ? "เปิด" : "ปิด"}${st}`, () => order({ type: "policy", nation: me, wallAuto: !on }, r => { if (r.ok) toast(on ? "หยุดวางกำแพงเมืองเอง (รั้วที่มีอยู่ยังอยู่)" : "เปิดแล้ว: ชาวบ้านจะวางรั้วล้อมเมืองทีละช่วงเท่าที่หินพอ เว้นประตูตรงทางเดิน"); again(); }), on];
}
// ปุ่มถนนอัตโนมัติ (airoads.js): ชาวเมืองวางถนนสายหลักและทางหลวงเองทีละช่วงเมื่อไม้ หิน เหลือพอ
function roadBtn(nat, again) {
  const on = roadOn(nat), k = on && nat.roadP ? nat.roadP.n : 0;
  return [`${ic("auto")}ถนนเอง: ${on ? "เปิด" : "ปิด"}${k ? ` · วางแล้ว ${k} ช่วง` : ""}`, () => order({ type: "policy", nation: me, roadAuto: !on }, r => { if (r.ok) toast(on ? "หยุดวางถนนเอง (ถนนที่มีอยู่ยังอยู่)" : "เปิดแล้ว: วางถนนสายหลักในเมือง แล้วต่อทางหลวงไปเมืองคู่ค้าทีละช่วง เมื่อไม้ หิน เหลือพอ"); again(); }), on];
}
const fishSpot = new Map(), FRONT = new Set(["tower", "siege", "temple", "port", "tavern", "granary", "sawmill", "watch", "dojo", "armory", "bank", "monument", "ranch", "stable", "palisade", "gate", "shaft", "pillar", "hospital", "weaver", "winery", "jeweler", "workshop", "academy"]);
// เครื่องหมายสั่งการ: ลูกศรสี่ทิศหุบเข้าหาจุดหมาย และเส้นประจากหน่วยที่เลือกไปยังจุดหมายหรือเป้าโจมตี
const marks = [];
function drawMarks(nowMs) {
  ctx.lineWidth = 2 * dpr;
  for (const id of squad) {
    const q = sim.people.find(x => x.id === id); if (!q || !q.alive) continue;
    let tx, ty, col = "#7dff9a";
    if (q.atk) { const t = q.atk.k === "p" ? sim.people.find(x => x.id === q.atk.id) : q.atk.k === "m" ? sim.beasts.find(x => x.id === q.atk.id) : sim.buildings[q.atk.id]; if (!t) continue; tx = t.x + (q.atk.k === "b" ? 0.5 : 0); ty = t.y + (q.atk.k === "b" ? 0.5 : 0); col = "#ff6a5a"; }
    else if (q.order >= 0) { tx = q.order % n + 0.5; ty = Math.floor(q.order / n) + 0.5; }
    else if (q.path && q.pi < q.path.length && q.path.length - q.pi > 1) { const e = q.path[q.path.length - 1]; tx = e % n + 0.5; ty = Math.floor(e / n) + 0.5; }
    else continue;
    const x0 = SX(q.x), y0 = SY(q.y), x1 = SX(tx), y1 = SY(ty), trace = () => { ctx.beginPath(); ctx.moveTo(x0, y0); if (!q.atk && q.path && q.pi < q.path.length) for (let i = q.pi; i < q.path.length; i += 2) ctx.lineTo(SX(q.path[i] % n + 0.5), SY(Math.floor(q.path[i] / n) + 0.5)); ctx.lineTo(x1, y1); ctx.stroke(); };
    ctx.strokeStyle = "rgba(0,0,0,.55)"; ctx.lineWidth = 4 * dpr; trace();
    ctx.strokeStyle = col; ctx.lineWidth = 2 * dpr; ctx.setLineDash([7 * dpr, 5 * dpr]); ctx.lineDashOffset = -nowMs / 35; trace(); ctx.setLineDash([]);
    ctx.fillStyle = "#000"; ctx.fillRect(x1 - 4 * dpr, y1 - 4 * dpr, 8 * dpr, 8 * dpr); ctx.fillStyle = col; ctx.fillRect(x1 - 3 * dpr, y1 - 3 * dpr, 6 * dpr, 6 * dpr);
  }
  for (let i = marks.length - 1; i >= 0; i--) {
    const g = marks[i], age = (nowMs - g.t) / 700; if (age > 1) { marks.splice(i, 1); continue; }
    const px = SX(g.x), py = SY(g.y), r = (30 * (1 - age) * (1 - age) + 7) * dpr, a = 6 * dpr;
    for (let k = 0; k < 4; k++) {                    // ลูกศรชี้เข้าหาจุดหมายจากสี่ทิศ
      const ang = k * Math.PI / 2 + Math.PI / 4, cx = px + Math.cos(ang) * r, cy = py + Math.sin(ang) * r;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang + Math.PI);
      for (const [lw, col] of [[5 * dpr, "#000"], [2.5 * dpr, g.color]]) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(-a, -a); ctx.lineTo(0, 0); ctx.lineTo(-a, a); ctx.stroke(); }
      ctx.restore();
    }
    ctx.strokeStyle = g.color; ctx.lineWidth = 2 * dpr; ctx.beginPath(); ctx.arc(px, py, 4 * dpr + 6 * dpr * age, 0, 6.283); ctx.stroke();
  }
}
const NOBUFF = {};
// เงาตามตัวตอนแดช/วิ่งเร็ว
function nightFall(N, h) {                                 // ประหารราตรี: ขอบจอดำลงรอบฮีโร่ + จันทร์เสี้ยวม่วงเหนือหัว แล้วจางหายหลังปิดฉาก
  const W = cv.width, Hh = cv.height, t = act.now, f = Math.min(1, (t - N.t0) / 0.35) * (t > N.t1 ? Math.max(0, 1 - (t - N.t1) / (N.t2 - N.t1)) : 1); if (f <= 0) return;
  const X = cam.x + h.x * cam.s, Y = cam.y + (h.y - 0.5) * cam.s, g = ctx.createRadialGradient(X, Y, cam.s * 2.5, X, Y, Math.hypot(W, Hh) * 0.7);
  g.addColorStop(0, "rgba(6,3,16,0)"); g.addColorStop(0.35, `rgba(6,3,16,${0.55 * f})`); g.addColorStop(1, `rgba(2,1,8,${0.88 * f})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, Hh);
  const pr = Math.min(1, (t - N.t0) / Math.max(0.1, N.t1 - N.t0)), fl = t > N.t1 && t < N.t1 + 0.12 ? 1 - (t - N.t1) / 0.12 : 0;   // จันทร์ค้างเหนือจุดร่าย ค่อยๆ โต วาบตอนปิดฉาก
  const mx = cam.x + N.x * cam.s, my = cam.y + (N.y - 3.1) * cam.s, r = cam.s * (0.4 + 0.35 * pr) * (1 + 0.25 * fl);
  if (fl > 0) { const fg = ctx.createRadialGradient(mx, my, 0, mx, my, r * 5); fg.addColorStop(0, `rgba(230,220,255,${0.7 * fl})`); fg.addColorStop(1, "rgba(160,124,230,0)"); ctx.fillStyle = fg; ctx.fillRect(mx - r * 5, my - r * 5, r * 10, r * 10); } ctx.globalAlpha = f; ctx.shadowColor = "#a07ce6"; ctx.shadowBlur = cam.s * 0.5;
  ctx.fillStyle = "#d4c4ff"; ctx.beginPath(); ctx.arc(mx, my, r, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
  ctx.fillStyle = "#08051a"; ctx.beginPath(); ctx.arc(mx + r * 0.45, my - r * 0.2, r * 0.9, 0, 7); ctx.fill(); ctx.globalAlpha = 1;   // เงาบังให้เป็นเสี้ยว
}
const ease3 = u => 1 - (1 - u) ** 3;
function empBack(p) {                                      // ร่างจักรพรรดิอสนี: ร่างวิญญาณยักษ์ลอยเหนือ-หลังฮีโร่ ผุดขึ้นแล้วจางตอนใกล้จบ
  const E = act.demp || act.dempFx, L = fxl.loop("dmemp"), q = cam.s / 16, u = Math.min(1, (act.now - E.t0) / 0.4), f = act.demp ? 1 : Math.min(1, Math.max(0, (E.t1 - act.now) / 0.6));   // ค้างจนทุบเสร็จแล้วค่อยจาง
  const z = q * 0.95 * (0.7 + 0.3 * ease3(u)); ctx.globalAlpha = 0.95 * u * f; ctx.drawImage(L.canvas, Math.round(cam.x + p.x * cam.s - L.ox * z), Math.round(cam.y + (p.y - 0.3 + (1 - u) * 1.5) * cam.s - L.oy * z), Math.round(L.w * z), Math.round(L.h * z)); ctx.globalAlpha = 1;
}
function queenBack(p) {                                    // ร่างราชินีวิญญาณ: ยืนด้านหลังฮีโร่ ค่อย ๆ ผุดขึ้น แล้วจางตอนใกล้จบ
  const L = fxl.loop("pqueen"), q = cam.s / 16, Q = act.pq, u = Math.min(1, (act.now - Q.t0) / 0.4), f = Math.min(1, Math.max(0, (Q.t1 - act.now) / 0.4));
  const z = q * 0.85; ctx.globalAlpha = 0.95 * u * f; ctx.drawImage(L.canvas, Math.round(cam.x + p.x * cam.s - L.ox * z), Math.round(cam.y + (p.y - 0.2 + (1 - u) * 2) * cam.s - L.oy * z), Math.round(L.w * z), Math.round(L.h * z)); ctx.globalAlpha = 1;
}
function stabGhosts(p) {                                   // ก้าวเงาสังหาร: ภาพติดตาเงา 2 ร่างตามเส้นทางที่มุดมา
  const f = (act.stabGT - act.now) / (act.stabGD || 0.35), n = act.stabG.length; act.stabG.forEach((q, k) => { const g = Object.create(p); g.x = q.x; g.y = q.y; ctx.globalAlpha = Math.min(1, Math.max(0, f * 1.4 - (n - 1 - k) * 0.22)) * (0.22 + 0.3 * (k + 1) / n);   /* ร่างที่อยู่ต้นทางจางก่อน ไล่ไปหาตัวจริง */ ctx.filter = "brightness(0.35) sepia(1) hue-rotate(220deg) saturate(3)"; drawHero(g, act); });
  ctx.filter = "none"; ctx.globalAlpha = 1;
}
function unsealTrail(p) {                                  // ปลดผนึกราชัน: เงาทิ้งภาพติดตาเวลาเดิน
  const v = Math.hypot(act.hvx, act.hvy) || 1, vx = act.hvx / v * 0.3, vy = act.hvy / v * 0.3;
  for (let k = 2; k >= 1; k--) { const g = Object.create(p); g.x = p.x - vx * k; g.y = p.y - vy * k; ctx.globalAlpha = 0.22 / k; ctx.filter = "brightness(0.35) sepia(1) hue-rotate(220deg) saturate(3)"; drawHero(g, act); }
  ctx.filter = "none"; ctx.globalAlpha = 1;
}
function heroTrail(p) {
  const dash = act.dashT > 0, vx = dash ? act.dashV.x / 30 : act.face.x * 0.35, vy = dash ? act.dashV.y / 30 : act.face.y * 0.35;
  for (let k = dash ? 3 : 2; k >= 1; k--) { const g = Object.create(p); g.x = p.x - vx * k; g.y = p.y - vy * k; ctx.globalAlpha = (dash ? 0.3 : 0.16) / k; drawHero(g, act); }
  ctx.globalAlpha = 1;
}
function remoteHero(p) { const h = p.rh || {}; return { face: { x: h.fx || 1, y: h.fy || 0 }, buff: NOBUFF, moving: !!h.mv, guard: 0, hurt: 0, swing: p._swT ? Math.max(0, 0.2 - (performance.now() - p._swT) / 1000) : h.sw ? 0.1 : 0, form: h.fm === 1 ? "beast" : h.fm === 2 ? "dragon" : null, wc: CLASSES[h.wc] ? h.wc : null }; }
const ANGLED = new Set(["dmdash", "dmbolt", "dmbreath", "dmsoul", "pneedle", "pswgo", "scross", "swave", "sdag", "sdback", "srun", "sthrust", "schain", "sslash", "sfinal", "slash", "hit", "flame", "crit", "spikes", "stab", "flurry", "dslash", "bslash", "knife", "brk", "gthrow", "pierce", "slip", "kkill", "kkillx", "icecut", "dxcut", "dfang", "lslash", "lbeam", "lchain", "kfang", "kbreath", "afang", "abeam", "fhit", "fcast", "fdragon", "dclawx", "dheaven", "dbreath", "dblast", "dbeam", "dspin", "dfbeam", "dsky", "sspear", "slink"]);   // เอฟเฟกต์ที่หมุนตามทิศที่ใช้
function heroTag(p, A, top) {                      // ร่างของผู้เล่นอื่น: ฉายาจักรพรรดิ ชื่อ และพลังชีวิต
  if (A === act || !p.rh || !p.rh.max) return;
  const s = cam.s, k = s / 16, px = Math.round(cam.x + p.x * s), bw = 22 * k, by = Math.round(cam.y + p.y * s - top - 4 * k), foe = me >= 0 && p.nation !== me && !allied(sim, me, p.nation);
  ctx.fillStyle = "#000"; ctx.fillRect(px - bw / 2 - 1, by - 1, bw + 2, 3 * k + 2);
  ctx.fillStyle = foe ? "#e0432e" : "#5ac86a"; ctx.fillRect(px - bw / 2, by, Math.max(0, bw * Math.min(1, p.rh.hp / p.rh.max)), 3 * k);
  ctx.font = `600 ${10 * dpr}px 'Sarabun',system-ui,'Noto Sans Thai',sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "bottom"; ctx.lineWidth = 3 * dpr; ctx.strokeStyle = "rgba(0,0,0,.8)";
  const t = `${SK.titleOf(p.nation)} ${p.name} ลว.${p.lvl}`; ctx.strokeText(t, px, by - 2); ctx.fillStyle = sim.nations[p.nation].color; ctx.fillText(t, px, by - 2);
}
function drawAim(p) {                              // ลากปุ่มสกิลค้างไว้: ลูกศรบนพื้นชี้ทิศที่จะใช้
  let aimDrag = null; for (const d of aims.values()) if (d.far) aimDrag = d;
  if (!aimDrag) return;
  const s = cam.s, x = cam.x + p.x * s, y = cam.y + p.y * s, L = Math.hypot(aimDrag.dx, aimDrag.dy) || 1, ux = aimDrag.dx / L, uy = aimDrag.dy / L, R = 6 * s;
  ctx.save(); ctx.globalAlpha = 0.5; ctx.strokeStyle = "#ffe9a0"; ctx.lineWidth = Math.max(3, s * 0.35); ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x + ux * s * 0.8, y + uy * s * 0.8); ctx.lineTo(x + ux * R, y + uy * R); ctx.stroke();
  ctx.fillStyle = "#ffe9a0"; ctx.beginPath(); ctx.moveTo(x + ux * (R + s), y + uy * (R + s)); ctx.lineTo(x + ux * R - uy * s * 0.7, y + uy * R + ux * s * 0.7); ctx.lineTo(x + ux * R + uy * s * 0.7, y + uy * R - ux * s * 0.7); ctx.fill();
  ctx.globalAlpha = 0.18; ctx.beginPath(); ctx.arc(x, y, R, 0, 6.283); ctx.stroke(); ctx.restore();
}
// ร่างราชันย์เงา: ตัวใหญ่ขึ้น ไฟเงาลุกท่วมรอบตัว
function drawHero(p, A) {
  if (A === act && p === act.hero && act.buff.lava > 0) return drawLava(p, A);
  if (A === act && p === act.hero && act.buff.dblood > 0) {           // ผลึกโลหิต: ตัวใหญ่ขึ้น 25% ค่อย ๆ โตตอนเริ่ม หดตอนหมด (บัฟ 8 วิ)
    const b = act.buff.dblood, z = 1 + 0.25 * Math.max(0, Math.min(1, (8 - b) / 0.3, b / 0.3)), px = Math.round(cam.x + p.x * cam.s), py = Math.round(cam.y + p.y * cam.s);
    ctx.save(); ctx.translate(px, py); ctx.scale(z, z); ctx.translate(-px, -py); drawHero0(p, A); ctx.restore(); return;
  }
  if (!(A === act && p === act.hero && act.buff.monarch > 0)) return drawHero0(p, A);
  const s = cam.s, px = Math.round(cam.x + p.x * s), py = Math.round(cam.y + p.y * s), sa = fxl.shadeAura(), t = performance.now();
  for (let j = 0; j < 3; j++) { const L = sa.beds[j], q = s * (1.9 + 0.15 * Math.sin(t / 240 + j * 2)) / 44; ctx.globalAlpha = 0.75; ctx.drawImage(L.canvas, px - L.ox * q, py - L.oy * q - s * (0.2 + j * 0.35), L.w * q, L.h * q); }
  ctx.globalAlpha = 1; ctx.save(); ctx.translate(px, py); ctx.scale(1.3, 1.3); ctx.translate(-px, -py); drawHero0(p, A); ctx.restore();
  ctx.font = `800 ${Math.round(10 * dpr)}px 'Sarabun',system-ui,'Noto Sans Thai',sans-serif`; ctx.textAlign = "center"; ctx.lineWidth = 3 * dpr; ctx.strokeStyle = "#000"; ctx.fillStyle = "#c9b2ff"; const tx = `ราชันย์เงา ${Math.ceil(act.buff.monarch)}`; ctx.strokeText(tx, px, py - s * 3.1); ctx.fillText(tx, px, py - s * 3.1);
}
// ร่างลาวา (อัลติอสูรเพลิง): ตัวใหญ่ขึ้น ไอลาวาแดงส้มเต้นรอบตัว
function drawLava(p, A) {
  const s = cam.s, px = Math.round(cam.x + p.x * s), py = Math.round(cam.y + p.y * s), t = performance.now();
  ctx.fillStyle = `rgba(255,${80 + Math.round(40 * Math.sin(t / 150))},20,${0.3 + 0.1 * Math.sin(t / 110)})`; ctx.beginPath(); ctx.ellipse(px, py - s * 0.9, s * 1.1, s * 1.45, 0, 0, 6.283); ctx.fill();
  ctx.save(); ctx.translate(px, py); ctx.scale(1.35, 1.35); ctx.translate(-px, -py); drawHero0(p, A); ctx.restore();
  ctx.font = `800 ${Math.round(10 * dpr)}px 'Sarabun',system-ui,'Noto Sans Thai',sans-serif`; ctx.textAlign = "center"; ctx.lineWidth = 3 * dpr; ctx.strokeStyle = "#000"; ctx.fillStyle = "#ffb070"; const tx = `ร่างลาวา ${Math.ceil(act.buff.lava)}`; ctx.strokeText(tx, px, py - s * 3.1); ctx.fillText(tx, px, py - s * 3.1);
}
function drawHero0(p, A) {
  const s = cam.s, k = s / 16, now = performance.now(), flip = A.face.x < 0;
  if (p === act.hero) drawAim(p);
  if (A.form === "dragon") {                     // ร่างมังกร (ราชันย์มังกรคนผสมมังกร beastart dragonL · แบบสี่ขา dragonK เก็บไว้สลับได้): ตัวใหญ่ขึ้นตามระดับร่าง · หัวใจมังกรเฒ่าใหญ่ขึ้นอีก 30%
    const D = hart.dragonL, DW = hart.dragonLW, DH = hart.dragonLH, q = k * (1.15 + (A === act ? SK.dragonLv(act.bag) : 1) * 0.004) * (A.buff && A.buff.dheart > 0 ? 1.3 : 1), w = DW * q, hh = DH * q;
    ctx.save(); ctx.translate(Math.round(cam.x + p.x * s), Math.round(cam.y + p.y * s + 2 * k - 6 * k * (1 + Math.sin(now / 200))));
    if (flip) ctx.scale(-1, 1);
    if (A.hurt > 0 && Math.floor(now / 60) % 2) ctx.globalAlpha = 0.5;
    ctx.drawImage(D, (Math.floor(now / 160) % 2) * DW, 0, DW, DH, -w / 2, -hh, w, hh); ctx.restore();
    return heroTag(p, A, hh);
  }
  if (A.form === "beast") {                      // ร่างปีศาจ: ปีศาจอสนีมีเขาและปีก ไอม่วงรอบตัว · เกราะอสนีขาว = สายฟ้าแลบรอบตัว
    const WW = hart.wereW, WH = hart.wereH, q = k * 1.05, w = WW * q, hh = WH * q, fr = A.moving ? 1 + (Math.floor(now / 110) % 2) : 0, px = Math.round(cam.x + p.x * s), py = Math.round(cam.y + p.y * s + 2 * k);
    const pulse = (A.buff.frenzy > 0 ? 0.3 : 0.16) + 0.08 * Math.sin(now / 120); ctx.fillStyle = `rgba(120,110,235,${pulse})`; ctx.beginPath(); ctx.ellipse(px, py - hh * 0.45, w * 0.48, hh * 0.56, 0, 0, 6.283); ctx.fill();
    ctx.save(); ctx.translate(px, py); if (flip) ctx.scale(-1, 1);
    if (A.swing > 0) ctx.translate(3 * k, 0);
    ctx.drawImage((A.hurt > 0 ? hart.wereWhite : hart.were)[p.nation] || hart.were[0], fr * WW, 0, WW, WH, -w / 2, -hh, w, hh); ctx.restore();
    if (A.buff.frenzy > 0 && Math.floor(now / 70) % 3 === 0) {      // สายฟ้าแลบรอบตัว (สุ่มทุกเฟรมที่โชว์ ไม่ต้องตรงกันทุกเครื่อง)
      ctx.strokeStyle = "rgba(230,240,255,0.9)"; ctx.lineWidth = Math.max(1, k * 0.6); ctx.beginPath(); let x = px + (Math.random() - 0.5) * w * 0.8, y = py - hh * (0.2 + Math.random() * 0.7); ctx.moveTo(x, y);
      for (let i = 0; i < 4; i++) { x += (Math.random() - 0.5) * k * 7; y += (Math.random() - 0.5) * k * 7; ctx.lineTo(x, y); } ctx.stroke(); }
    return heroTag(p, A, hh);
  }
  const swim = p === act.hero && act.cave ? !!act.swim : !(p === act.hero && act.ride && act.ride.swim) && !(A.buff.bridge > 0) && world.tile[Math.floor(p.y) * n + Math.floor(p.x)] <= T.WATER;   // ในถ้ำว่ายได้เฉพาะลานทดสอบว่ายน้ำ
  const au = !swim && fxl.aura(p.nation);        // ออร่าจักรพรรดิใต้เท้า ตามสาย
  if (au) { const L = au.live, q = au.scale * s / 16; ctx.drawImage(L.canvas, Math.round(cam.x + p.x * s - L.ox * q), Math.round(cam.y + (p.y + au.dy) * s - L.oy * q), Math.round(L.w * q), Math.round(L.h * q)); }
  const glow = A.buff.thorns > 0 ? "rgba(255,120,40,.35)" : A.buff.scales > 0 ? "rgba(255,200,80,.32)" : A.buff.icearmor > 0 || A.buff.bridge > 0 ? "rgba(140,210,255,.32)" : A.buff.domain > 0 ? "rgba(150,110,255,.3)" : A.buff.hunt > 0 ? "rgba(255,226,120,.3)" : null;
  if (glow) { ctx.fillStyle = glow; ctx.beginPath(); ctx.ellipse(cam.x + p.x * s, cam.y + p.y * s - 15 * k, 14 * k, 20 * k, 0, 0, 6.283); ctx.fill(); }
  if (p === act.hero && act.buff.awake > 0) { const pu = 0.25 + 0.12 * Math.sin(now / 90); ctx.fillStyle = `rgba(255,233,160,${pu})`; ctx.beginPath(); ctx.ellipse(cam.x + p.x * s, cam.y + p.y * s - 15 * k, 16 * k, 22 * k, 0, 0, 6.283); ctx.fill(); ctx.strokeStyle = sim.nations[p.nation].color; ctx.lineWidth = 2 * dpr; ctx.beginPath(); ctx.ellipse(cam.x + p.x * s, cam.y + p.y * s, 12 * k, 5 * k, 0, 0, 6.283); ctx.stroke(); }
  if (p === act.hero && act.chg > 0) { const wL = BL.wmLv(HN.H(act.bag), p.cls), lv = BL.chargeLv(act.chg, wL), g = Math.min(1, act.chg / (wL >= BL.WM_CHARGE2 ? BL.CH_T2 : BL.CH_T1)), cx0 = cam.x + p.x * s, cy0 = cam.y + p.y * s + 1 * k;      // วงชาร์จที่เท้า
    ctx.strokeStyle = lv === 2 ? (wL >= BL.WM_SECRET ? "#ff6a5a" : "#ffb04a") : lv ? "#ffe9a0" : "rgba(255,255,255,.6)"; ctx.lineWidth = (lv ? 2.5 : 1.5) * k; ctx.beginPath(); ctx.ellipse(cx0, cy0, (8 + 7 * g) * k, (3 + 3 * g) * k, 0, -Math.PI / 2, -Math.PI / 2 + g * 6.283); ctx.stroke(); }
  if (p === act.hero && act.mounted) { const MD = EX.mountDef(act.bag) || EX.MOUNTS.wolf, MA = hart.monsters[MD.art] || hart.monsters.wolf, mw = MA.w * k * 1.25 * (MD.ms || 1), mh = MA.h * k * 1.25 * (MD.ms || 1), mf = A.moving ? Math.floor(now / 130) % 2 : 0; ctx.save(); ctx.translate(Math.round(cam.x + p.x * s), Math.round(cam.y + p.y * s + 5 * k)); { const sa = MD.shade && fxl.shadeAura(); if (sa) { const L = sa.beds[0], q = mw * 1.05 / 44; ctx.globalAlpha = 0.85; ctx.drawImage(L.canvas, -L.ox * q, -L.oy * q, L.w * q, L.h * q); ctx.globalAlpha = 1; } } if (MD.season) { const gr = ctx.createRadialGradient(0, -mh * 0.4, 2, 0, -mh * 0.4, mw * 0.75); gr.addColorStop(0, "rgba(255,210,74,.55)"); gr.addColorStop(1, "rgba(255,210,74,0)"); ctx.fillStyle = gr; ctx.fillRect(-mw, -mh * 1.2, mw * 2, mh * 1.6); } if (flip) ctx.scale(-1, 1); ctx.drawImage(MD.shade ? MA.shadow : MA.img, mf * MA.w, 0, MA.w, MA.h, -mw / 2, -mh, mw, mh); ctx.restore(); }
  const f = A.moving ? 1 + (Math.floor(now / 140) % 2) : 0, w = EMP.w * k, h = EMP.h * k, body = (EA[p.sex === "F" ? "F" : "M"] || EA.M)[p.nation] || EA.M[0];
  if (swim) { const rx = Math.round(cam.x + p.x * s), ry = Math.round(cam.y + p.y * s + 2 * k), g = (now / 500) % 1; ctx.strokeStyle = `rgba(255,255,255,${0.7 * (1 - g)})`; ctx.lineWidth = 1.5 * k; ctx.beginPath(); ctx.ellipse(rx, ry, (8 + 8 * g) * k, (3 + 3 * g) * k, 0, 0, 6.283); ctx.stroke(); ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.beginPath(); ctx.ellipse(rx, ry, 7 * k, 2.5 * k, 0, 0, 6.283); ctx.stroke(); }
  const lift = p === act.hero && act.mounted && act.ride && act.ride.lift ? act.ride.lift * k : 0;      // นั่งบนหลังพาหนะตัวใหญ่
  ctx.save(); ctx.translate(Math.round(cam.x + p.x * s), Math.round(cam.y + p.y * s + 2 * k - lift));
  if (swim) { ctx.translate(0, h * 0.45 + Math.sin(now / 300) * k); ctx.beginPath(); ctx.rect(-w * 3, -h * 3, w * 6, h * 3 - h * 0.45); ctx.clip(); }
  if (A.guard > 0) { ctx.strokeStyle = "rgba(160,220,255,.85)"; ctx.lineWidth = 2 * k; ctx.beginPath(); ctx.ellipse(0, -h * 0.45, w * 0.75, h * 0.62, 0, 0, 6.283); ctx.stroke(); }
  if (flip) ctx.scale(-1, 1);
  if (A.hurt > 0 && Math.floor(now / 60) % 2) ctx.globalAlpha = 0.45;
  const th = Math.atan2(A.face.y, Math.abs(A.face.x)), cls = A.wc || p.cls, cw = p === act.hero && cls !== "fighter" ? heldSprite(act.bag.eq.weapon) : null, wp = cw && (Math.floor(act.bag.eq.weapon.craft / 10) === 3) === (cls === "bow") ? cw : hart.weapons[cls], ww = wp.width * k, wh = wp.height * k;
  const op = p === act.hero && act.bag.dw ? heldSprite(act.bag.eq.off) || hart.weapons.off : null;     // ถือสองมือ: วาดของในมือรองจริง
  const hx = (EMP.hand[0] - EMP.w / 2) * k, hy = (EMP.hand[1] - EMP.h) * k, sw = A.swing > 0 ? 1 - Math.min(1, A.swing / 0.2) : -1;
  const weapon = () => {
    if (p === act.hero && act.ss && act.ss.pl) return;            // ขว้างดาบไปปักพื้นแล้ว: มือเปล่า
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
  const offHand = () => {                        // มือรองอยู่ฝั่งไกล (หลังตัว) ฟันสวนจังหวะกับมือหลัก
    ctx.save(); ctx.translate(hx - 9 * k, hy + k); const s2 = sw >= 0 ? Math.min(1, sw * 1.6) : -1;
    ctx.rotate(s2 < 0 ? -0.35 : th + Math.PI / 2 - 0.2 - s2 * 2.2); ctx.drawImage(op, -op.width * k / 2, -op.height * k + k, op.width * k, op.height * k); ctx.restore();
  };
  const back = A.face.y < -0.5;                 // หันขึ้น: อาวุธอยู่หลังตัว
  if (op) offHand();
  if (back) weapon();
  ctx.drawImage(body, f * EMP.w, 0, EMP.w, EMP.h, -w / 2, -h, w, h);
  if (p.nation === 5 && !swim && !back) { const L = fxl.loop("palm"); ctx.drawImage(L.canvas, Math.round((5.5 - EMP.w / 2 - L.ox) * k), Math.round((17 - EMP.h - L.oy + (f === 1 ? -1 : 0)) * k), L.w * k, L.h * k); }   // จอมเวทไฟ: ลูกไฟลอยเหนือมือว่าง
  if (cls === "shield") { const b = hart.weapons.buckler; ctx.drawImage(b, -10 * k, -20 * k + (f === 1 ? -k : 0), b.width * k, b.height * k); }
  if (!back) weapon();
  ctx.restore();
  heroTag(p, A, h);
}
hart.monsters.catapult = catapultArt();
const DRAGON_ART = { img: hart.dragon, white: hart.dragon, shadow: hart.dragon, w: hart.dragonW, h: hart.dragonH };
function drawPylon(m) {                            // เสาพลัง: ผลึกสีตามธาตุ มีเส้นพลังโยงไปหาบอส
  const B = m.pyl.b, py = B.sh && B.sh.py[m.pyl.k]; if (!py) return;
  const s = cam.s, k = s / 16, px = Math.round(cam.x + m.x * s), py0 = Math.round(cam.y + m.y * s), col = EX.ELEMENTS[py.el].color, t = performance.now() / 300;
  ctx.strokeStyle = col; ctx.globalAlpha = 0.35 + 0.25 * Math.sin(t * 2 + m.pyl.k); ctx.lineWidth = 2 * dpr; ctx.setLineDash([6 * dpr, 6 * dpr]); ctx.lineDashOffset = -t * 8;
  ctx.beginPath(); ctx.moveTo(px, py0 - 14 * k); ctx.lineTo(cam.x + B.x * s, cam.y + (B.y - 1.2) * s); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
  const u = Math.max(1, Math.round(k)), bob = Math.round(Math.sin(t + m.pyl.k * 2) * 2 * k);
  ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.fillRect(px - 7 * u, py0 - 2 * u, 14 * u, 4 * u);
  ctx.fillStyle = "#3a3348"; ctx.fillRect(px - 6 * u, py0 - 5 * u, 12 * u, 5 * u);
  ctx.fillStyle = m.flash > 0 ? "#ffffff" : col; ctx.fillRect(px - 3 * u, py0 - 24 * u + bob, 6 * u, 18 * u); ctx.fillRect(px - 5 * u, py0 - 19 * u + bob, 10 * u, 9 * u);
  ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.fillRect(px - 2 * u, py0 - 22 * u + bob, 2 * u, 9 * u);
  ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.fillRect(px + 2 * u, py0 - 17 * u + bob, 3 * u, 8 * u);
  const bw = Math.round(22 * k), bx = px - bw / 2, by = py0 - 30 * k;
  ctx.fillStyle = "#000"; ctx.fillRect(bx - dpr, by - dpr, bw + 2 * dpr, 4 * dpr + 2 * dpr); ctx.fillStyle = col; ctx.fillRect(bx, by, Math.round(bw * Math.max(0, m.hp) / m.max), 4 * dpr);
  ctx.font = `${Math.round(10 * dpr)}px sans-serif`; ctx.textAlign = "center"; ctx.fillStyle = "#fff"; ctx.strokeStyle = "#000"; ctx.lineWidth = 3 * dpr; const tx = `เสา${EX.ELEMENTS[py.el].name}`; ctx.strokeText(tx, px, by - 4 * dpr); ctx.fillText(tx, px, by - 4 * dpr);
}
let shadeLod = true;                                  // ทหารเงาบนจอเยอะมาก: ตัดดวงไฟลอยออก เหลือไฟห่อตัว
// หอรบ (สงครามเมือง) และผลึกเรด: วาดเป็นสิ่งก่อสร้างอยู่กับที่ พร้อมหลอดเลือด
function drawStill(m) {
  const s = cam.s, k = s / 16, u = Math.max(1, Math.round(k)), px = Math.round(cam.x + m.x * s), py = Math.round(cam.y + m.y * s), t = performance.now() / 300, fl = m.flash > 0;
  ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.fillRect(px - 9 * u, py - 2 * u, 18 * u, 4 * u);
  if (m.cwT !== undefined) {                          // หอหิน หลังคาแหลม ธงเล็ก ปากช่องยิงมีไฟ
    ctx.fillStyle = fl ? "#fff" : "#6b6658"; ctx.fillRect(px - 7 * u, py - 26 * u, 14 * u, 26 * u);
    ctx.fillStyle = fl ? "#fff" : "#8a8474"; ctx.fillRect(px - 7 * u, py - 26 * u, 5 * u, 26 * u);
    ctx.fillStyle = "#3b372e"; for (let i = 0; i < 4; i++) ctx.fillRect(px - 8 * u + i * 5 * u, py - 30 * u, 3 * u, 4 * u);
    ctx.fillStyle = "#2a2620"; ctx.fillRect(px - 9 * u, py - 27 * u, 18 * u, 2 * u);
    ctx.fillStyle = `rgba(255,${150 + Math.round(60 * Math.sin(t * 2))},60,.95)`; ctx.fillRect(px - 2 * u, py - 19 * u, 4 * u, 5 * u);
    ctx.fillStyle = "#3b372e"; ctx.fillRect(px + 5 * u, py - 40 * u, u, 12 * u); ctx.fillStyle = "#d8402e"; ctx.fillRect(px + 6 * u, py - 40 * u + Math.round(Math.sin(t) * u), 6 * u, 4 * u);
  } else {                                            // ผลึกเรด: ผลึกม่วงลอย มีเส้นพลังไปหาบอส
    const bob = Math.round(Math.sin(t + (m.rc || 0) * 2) * 2 * k), boss = act.monsters.find(q => q.inst);
    if (boss) { ctx.strokeStyle = "#c79bff"; ctx.globalAlpha = 0.35 + 0.2 * Math.sin(t * 2); ctx.lineWidth = 2 * dpr; ctx.setLineDash([6 * dpr, 6 * dpr]); ctx.lineDashOffset = -t * 8; ctx.beginPath(); ctx.moveTo(px, py - 14 * k); ctx.lineTo(cam.x + boss.x * s, cam.y + (boss.y - 1.2) * s); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; }
    ctx.fillStyle = "#3a3348"; ctx.fillRect(px - 6 * u, py - 5 * u, 12 * u, 5 * u);
    ctx.fillStyle = fl ? "#fff" : "#b07cff"; ctx.fillRect(px - 3 * u, py - 26 * u + bob, 6 * u, 20 * u); ctx.fillRect(px - 5 * u, py - 20 * u + bob, 10 * u, 9 * u);
    ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.fillRect(px - 2 * u, py - 24 * u + bob, 2 * u, 10 * u);
  }
  const bw = Math.round(24 * k), bx = px - bw / 2, by = py - 46 * k;
  ctx.fillStyle = "#000"; ctx.fillRect(bx - dpr, by - dpr, bw + 2 * dpr, 6 * dpr); ctx.fillStyle = m.cwT !== undefined ? "#ff6a4a" : "#c79bff"; ctx.fillRect(bx, by, Math.round(bw * Math.max(0, m.hp) / m.max), 4 * dpr);
}
// โลงน้ำแข็งนิรันดร์: วงเวทตอนร่าย (0.6 วิ) แล้วพื้นเยือกแข็งจางลง
function drawTombZone(z) {
  const s = cam.s, X = cam.x + z.x * s, Y = cam.y + z.y * s, R = z.r * s, tt = performance.now() / 1000;
  ctx.save(); ctx.translate(X, Y); ctx.scale(1, 0.8);
  if (z.cast > 0) {
    const q = 1 - z.cast / 0.6, e = 1 - (1 - q) * (1 - q) * (1 - q), r = R * (0.25 + 0.75 * e), al = 0.35 + 0.65 * q;
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(200,240,255,${0.42 * al})`); g.addColorStop(1, `rgba(90,170,235,${0.26 * al})`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.283); ctx.fill();
    ctx.strokeStyle = `rgba(225,248,255,${0.95 * al})`; ctx.lineWidth = 3 * dpr; ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.283); ctx.stroke();
    ctx.lineWidth = 1.5 * dpr; ctx.beginPath(); ctx.arc(0, 0, r * 0.86, 0, 6.283); ctx.stroke();
    ctx.strokeStyle = `rgba(175,232,255,${al})`; ctx.lineWidth = 3 * dpr; ctx.beginPath();            // ดาวหกแฉก หมุนช้า
    for (let k = 0; k < 2; k++) for (let j = 0; j <= 3; j++) { const an = tt * 0.6 + k * 1.0472 + j * 2.0944, x = Math.cos(an) * r * 0.84, y = Math.sin(an) * r * 0.84; if (j) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
    ctx.stroke(); ctx.fillStyle = `rgba(240,252,255,${al})`;
    for (let j = 0; j < 24; j++) { const an = -tt * 0.9 + j * 0.2618, x = Math.cos(an) * r * 0.93, y = Math.sin(an) * r * 0.93, d = Math.max(2, Math.round((j % 3 ? 2 : 4) * dpr)); ctx.fillRect(Math.round(x - d / 2), Math.round(y - d / 2), d, d); }
  } else {
    const since = (z.max - z.life) - 0.6, fa = Math.max(0, 1 - since / 3) * Math.min(1, z.life / 0.8);
    if (since < 0.35) { const q = since / 0.35, r = R * (0.9 + 0.25 * q); ctx.strokeStyle = `rgba(245,253,255,${1 - q})`; ctx.lineWidth = (8 - 6 * q) * dpr; ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.283); ctx.stroke();
      ctx.fillStyle = `rgba(235,250,255,${0.45 * (1 - q)})`; ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.283); ctx.fill(); }
    if (fa > 0) { const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, `rgba(225,248,255,${0.4 * fa})`); g.addColorStop(0.75, `rgba(140,205,245,${0.28 * fa})`); g.addColorStop(1, "rgba(140,205,245,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, 6.283); ctx.fill(); }
  }
  ctx.restore();
}
// โลงน้ำแข็งครอบตัว: ยิ่งใกล้หลุดยิ่งร้าว · สั่นตอนดิ้น
function drawTombBlock(x, y, w, h, prog, shake, seed) {
  const X = Math.round(x + shake), Y = Math.round(y), L = X - w / 2, Rr = X + w / 2, T = Y - h;
  ctx.save();
  ctx.fillStyle = "rgba(200,240,255,.35)"; ctx.beginPath(); ctx.ellipse(X, Y, w * 0.7, w * 0.22, 0, 0, 6.283); ctx.fill();
  const pts = [[L, Y - h * 0.1], [L - w * 0.06, Y - h * 0.62], [L + w * 0.08, T + h * 0.08], [X - w * 0.12, T - h * 0.06], [X + w * 0.05, T + h * 0.05], [X + w * 0.24, T - h * 0.1], [Rr - w * 0.04, T + h * 0.1], [Rr + w * 0.05, Y - h * 0.55], [Rr, Y - h * 0.08], [X + w * 0.12, Y + h * 0.04], [X - w * 0.15, Y + h * 0.03]];
  const g = ctx.createLinearGradient(L, T, Rr, Y); g.addColorStop(0, "rgba(235,250,255,.62)"); g.addColorStop(0.45, "rgba(150,212,248,.5)"); g.addColorStop(1, "rgba(60,130,205,.58)");
  ctx.fillStyle = g; ctx.beginPath(); pts.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(245,253,255,.95)"; ctx.lineWidth = 2 * dpr; ctx.stroke();
  ctx.strokeStyle = "rgba(120,190,240,.7)"; ctx.lineWidth = 1.5 * dpr; ctx.beginPath(); ctx.moveTo(X + w * 0.05, T + h * 0.05); ctx.lineTo(X + w * 0.1, Y + h * 0.02); ctx.moveTo(X - w * 0.12, T - h * 0.04); ctx.lineTo(L + w * 0.05, Y - h * 0.4); ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.fillRect(Math.round(L + w * 0.08), Math.round(T + h * 0.18), Math.max(2, Math.round(w * 0.07)), Math.round(h * 0.55)); ctx.fillRect(Math.round(L + w * 0.2), Math.round(T + h * 0.22), Math.max(1, Math.round(w * 0.03)), Math.round(h * 0.3));
  const n = Math.floor(prog * 8); ctx.lineWidth = Math.max(1, 1.5 * dpr);
  for (let j = 0; j < n; j++) { const r = k => (((seed * 31 + j * 17 + k * 7) * 2654435761) >>> 0) / 4294967296; let cx = L + w * (0.2 + 0.6 * r(1)), cy = T + h * (0.15 + 0.7 * r(2));
    ctx.strokeStyle = j % 2 ? "rgba(255,255,255,.9)" : "rgba(30,80,140,.75)"; ctx.beginPath(); ctx.moveTo(cx, cy);
    for (let q = 0; q < 3; q++) { cx += (r(3 + q) - 0.5) * w * 0.45; cy += (r(6 + q) - 0.3) * h * 0.25; ctx.lineTo(cx, cy); } ctx.stroke(); }
  ctx.restore();
}
// ชุดท่าดาบ: ดาบใหญ่ที่ปักพื้นอยู่ · สายฟ้าพิษบนตัวศัตรูที่อัมพาต (เขี้ยวพิษคาซาก้า)
function drawSwordFx() {
  if (!act.hero) return;
  const s = cam.s, q = s / 16, put = (L, x, y) => ctx.drawImage(L.canvas, Math.round(cam.x + x * s - L.ox * q), Math.round(cam.y + y * s - L.oy * q), Math.round(L.w * q), Math.round(L.h * q));
  const pl = act.ss && act.ss.pl; if (pl && act.hero) put(fxl.loop("planted"), pl.x, pl.y + 0.15);
  let pz = null; for (const m of act.monsters) if (m.hp > 0 && m.pzT > act.now) { pz = pz || fxl.loop("para"); put(pz, m.x, m.y); }
  for (const m of act.monsters) if (m.hp > 0 && m.authT > act.now) put(fxl.loop("sbind"), m.x, m.y - 5 / 16);   // อำนาจผู้ปกครอง: โซ่เงาพันตัว
  for (const u of act.allies) if (u.sbT > act.now && !u.dead) put(fxl.loop("sbuff"), u.x, u.y);   // ทหารที่ได้บัฟสลับวิญญาณ: ไฟวิญญาณม่วง
  for (const m of act.monsters) if (m.hp > 0 && m.inf > act.now && m.infS) {                         // ชาวแมลง: ฟองเชื้อ + ปุ่มขั้นเชื้อเหนือหัว (เหลืองเมื่อขั้น 3 ใกล้แตก)
    put(fxl.loop("pinf"), m.x, m.y); const X = cam.x + m.x * s, Y = cam.y + (m.y + 0.3) * s, r = Math.max(2, s * 0.07);   /* ใต้เท้า ไม่ทับป้ายชื่อ */
    for (let k = 0; k < 3; k++) { ctx.fillStyle = k < m.infS ? (m.infS >= 2 ? "#e8d24a" : "#9be04a") : "rgba(16,24,14,0.7)"; ctx.fillRect(X + (k - 1) * r * 2.6 - r, Y - r, r * 2, r * 2); } }
  if (act.swm && act.swm.m && act.swm.m.hp > 0) put(fxl.loop("pswarm"), act.swm.m.x, act.swm.m.y);   // ฝูงกัดกิน
  if (act.buff.pcoc > 0) put(fxl.loop("pcoc"), act.hero.x, act.hero.y);
  for (const m of act.monsters) if (m.hp > 0 && m.wfT > act.now) put(fxl.loop("dmwf"), m.x, m.y - 0.3);   // เผ่าปีศาจ: ไฟขาวบนตัวศัตรู
  for (const u of act.allies) if (u.dmn && u.hp > 0) put(fxl.loop("dmsol"), u.x, u.y);                  // ทหารปีศาจ: ไฟฟ้าแลบ
  if (act.buff.dblood > 0) put(fxl.loop("dmblood"), act.hero.x, act.hero.y);
  if (act.demp) { const h = act.hero, E = act.demp, u = Math.min(1, (act.now - E.t0) / 0.5), f = Math.min(1, Math.max(0, (E.t1 - act.now) / 0.5));   // ฟ้ามืดลงรัศมี 12 ช่อง
    ctx.fillStyle = `rgba(10,6,24,${0.4 * u * f})`; ctx.beginPath(); ctx.ellipse(cam.x + h.x * s, cam.y + h.y * s, 12 * s, 12 * s * 0.55, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = `rgba(224,52,90,${0.55 * u * f})`; ctx.lineWidth = Math.max(2, s * 0.12); ctx.beginPath(); ctx.ellipse(cam.x + h.x * s, cam.y + h.y * s, 12 * s, 12 * s * 0.55, 0, 0, 7); ctx.stroke();   // ขอบอาณาเขตจักรพรรดิเรืองแดง
    { const X = cam.x + h.x * s, Y = cam.y + h.y * s, r = 2.6 * s * u, rot = act.now * 0.8; ctx.save(); ctx.globalAlpha = 0.85 * f; ctx.strokeStyle = "#e0345a"; ctx.lineWidth = Math.max(1.5, s * 0.09); ctx.shadowColor = "#ff3050"; ctx.shadowBlur = s * 0.5;   // ตรานรกหมุนใต้เท้า
      ctx.beginPath(); ctx.ellipse(X, Y, r, r * 0.32, 0, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.ellipse(X, Y, r * 0.8, r * 0.256, 0, 0, 7); ctx.stroke();
      ctx.beginPath(); for (let k = 0; k <= 7; k++) { const an = rot + (k * 3 % 7) / 7 * 6.283, px = X + Math.cos(an) * r * 0.8, py = Y + Math.sin(an) * r * 0.256; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); ctx.restore(); } }
  if (act.pq) { const h = act.hero, Q = act.pq, u = Math.min(1, (act.now - Q.t0) / 0.5), f = Math.min(1, Math.max(0, (Q.t1 - act.now) / 0.5)), sz = Math.max(2, s * 0.09);   // ฝูงโปรยเต็มรัศมี 12 ช่อง
    ctx.fillStyle = `rgba(16,28,10,${0.22 * u * f})`; ctx.beginPath(); ctx.ellipse(cam.x + h.x * s, cam.y + h.y * s, 12 * s, 12 * s * 0.55, 0, 0, 7); ctx.fill();
    for (let k = 0; k < 70; k++) { const an = k * 2.399 + act.now * (0.6 + (k % 5) * 0.15) * (k % 2 ? 1 : -1), r = (1.5 + ((k * 37) % 105) / 10) * u, X = cam.x + (h.x + Math.cos(an) * r) * s, Y = cam.y + (h.y - 0.6 + Math.sin(an) * r * 0.55 + Math.sin(act.now * 9 + k) * 0.15) * s;
      ctx.globalAlpha = f; ctx.fillStyle = "rgba(212,242,122,0.75)"; ctx.fillRect(X - sz * 1.1, Y - sz * 0.9, sz * 2.2, sz * 0.4); ctx.fillStyle = k % 6 ? "#0a0f08" : "#e8d24a"; ctx.fillRect(X - sz / 2, Y - sz / 2, sz, sz * 0.8); }
    ctx.globalAlpha = 1; }                              // รังไคติน
  for (const m of act.monsters) if (m.scutT > act.now) {                                              // ประหารราตรี: รอยตัดค้างตามมุมที่ฟัน + เศษเงาหยด
    const X = cam.x + m.x * s, Y = cam.y + (m.y - 0.5) * s, e = 0.75 + 0.25 * Math.sin(act.now * 12 + m.id), L = s * 0.7;
    ctx.save(); ctx.translate(X, Y); ctx.rotate(m.scutA || 0.6); ctx.shadowColor = "#7448c0"; ctx.shadowBlur = s * 0.25;
    ctx.fillStyle = "#0e0a18"; ctx.fillRect(-L, -s * 0.07, 2 * L, s * 0.14); ctx.fillStyle = `rgba(160,124,230,${e})`; ctx.fillRect(-L * 0.9, -s * 0.03, 1.8 * L, s * 0.06); ctx.restore();
    for (let k = 0; k < 3; k++) { const ph = (act.now * 1.6 + k / 3 + m.id * 0.37) % 1, dx = (k - 1) * s * 0.25; ctx.fillStyle = `rgba(116,72,192,${(1 - ph) * 0.9})`; ctx.fillRect(X + dx, Y + ph * s * 0.7, Math.max(2, s * 0.06), Math.max(2, s * 0.09)); }
  }
  if (act.sxN && act.now < act.sxN.t2) nightFall(act.sxN, act.hero);
  if (act.buff.unseal > 0) { const h = act.hero, n = (act.usN || 0) % 4; put(fxl.loop("saura"), h.x, h.y);   // ปลดผนึกราชัน: ไฟเงาท่วมตัว + จุดนับ 3 จุดใต้เท้า (ครบ 3 = ครั้งหน้าออกคลื่น)
    for (let k = 0; k < 3; k++) { const on = k < n, X = cam.x + (h.x + (k - 1) * 0.3) * s, Y = cam.y + (h.y + 0.35) * s, r = Math.max(2, s * 0.07) * (n === 3 ? 1.3 + 0.2 * Math.sin(act.now * 18) : 1);
      ctx.fillStyle = on ? (n === 3 ? "#e6d8ff" : "#9b6cf0") : "rgba(40,24,70,0.7)"; ctx.beginPath(); ctx.arc(X, Y, r, 0, 7); ctx.fill(); } }
  for (const m of act.monsters) if (m.hp > 0 && m.sdT > act.now) put(fxl.loop("smark"), m.x, m.y + 0.05);   // ตราเงาใต้เท้า (พายุกริชเงา)
  if (act.buff.legion > 0) {                                                                     // บัญชาทัพมรณะ: ตรามรณะเหนือเป้า · รอยควันวิญญาณ + ไฟตาของทหารที่บุก
    const T = act.legT; if (T && T.hp > 0) put(fxl.loop("lmark"), T.x, T.y - mHeadT(T) - 0.1);
    const tn = performance.now();
    for (const u of act.allies) { if (u.dead || !(u.spB && u.spB.t > act.now)) { legTrail.delete(u.id); continue; }
      let tr = legTrail.get(u.id); if (!tr) legTrail.set(u.id, tr = []);
      const lp = tr[tr.length - 1]; if (!lp || Math.hypot(u.x - lp.x, u.y - lp.y) > 0.25) { tr.push({ x: u.x, y: u.y, t: tn }); if (tr.length > 8) tr.shift(); }
      for (const q of tr) { const age = (tn - q.t) / 450; if (age >= 1) continue; const r = (0.18 + 0.22 * age) * s, x = cam.x + q.x * s, y = cam.y + (q.y - 0.35) * s;
        ctx.fillStyle = `rgba(26,14,40,${0.55 * (1 - age)})`; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill(); ctx.fillStyle = `rgba(142,70,222,${0.35 * (1 - age)})`; ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.45, 0, 6.283); ctx.fill(); }
      put(fxl.loop("lfury"), u.x, u.y - mHeadT(u) * 0.8); }
  } else if (legTrail.size) legTrail.clear();
  for (const m of act.monsters) if (m.hp > 0) { if (m.kbT > act.now && m.bleed > 0) put(fxl.loop("kburn"), m.x, m.y); if (m.fearT > act.now) put(fxl.loop("kfear"), m.x, m.y); }   // ไฟมังกร / กลัวมังกร
  if (act.ss && act.ss.kw >= 80) put(fxl.loop("kaura"), act.hero.x, act.hero.y);
  for (const m of act.monsters) if (m.hp > 0) { if (m.abT > act.now && m.bleed > 0) put(fxl.loop("aburn"), m.x, m.y); if (m.amT > act.now && m.am > 0) put(fxl.loop("amark" + Math.min(5, m.am)), m.x, m.y); }   // เพลิงทำลาย / ตราทำลาย (เขี้ยวอันทาเรส)   // โทสะมังกรใกล้เต็ม
  if (act.ss && (act.ss.lc >= 100 || (act.ss.fm === "v2" && act.ss.fT > act.now))) put(fxl.loop("lcharged"), act.hero.x, act.hero.y);   // ประจุอัสนีเต็ม
  for (const m of act.monsters) if (m.hp > 0 && m.dbT > act.now && m.bleed > 0) put(fxl.loop("dburn"), m.x, m.y);   // เพลิงทมิฬ (มีดคู่ราชาปีศาจ)
  if (act.ss && ((act.ss.rs >= 6 && act.ss.rsT > act.now) || (act.ss.fm === "s3" && act.ss.fT > act.now))) put(fxl.loop("dtwin"), act.hero.x, act.hero.y);   // แรงสอดประสานเต็ม
  for (const m of act.monsters) if (m.hp > 0 && m.icT > act.now) put(fxl.loop("rime"), m.x, m.y);   // หนาวสั่น (มีดบารูกา)
  const S = act.ss; if (S && ((S.es >= 5 && S.esT > act.now) || (S.fm === "s2" && S.fT > act.now))) put(fxl.loop("elfspd"), act.hero.x, act.hero.y);   // ความเร็วเอลฟ์เต็ม
  for (const m of act.monsters) if (m.hp > 0) { if (m.gpT > act.now) put(fxl.loop("exposed"), m.x, m.y); else if (m.gpE > act.now && m.gp > 0) put(fxl.loop(m.gp > 1 ? "crack2" : "crack1"), m.x, m.y); }   // รอยแยกเกราะ / เกราะแตก (มีดสังหารอัศวิน)
}
function drawTombs() {
  const s = cam.s, now = act.now, put = (x, y, sc, q, sh, id, t0) => { const g = Math.min(1, (now - t0) / 0.16), e = 1 - (1 - g) * (1 - g); drawTombBlock(cam.x + x * s, cam.y + y * s + 2, s * 1.25 * sc * (0.7 + 0.3 * e), s * 1.9 * sc * Math.max(0.08, e), q, sh, id); };      // โลงงอกขึ้นจากพื้น 0.16 วิ
  const pr = o => Math.min(1, Math.max(0, 1 - (o.tomb - now) / (o.tombMax || 1)));
  for (const m of act.monsters) if (m.tomb > now) { const d = MONSTERS[m.kind] || {}; put(m.x, m.y, Math.min(2.6, Math.max(0.9, (d.scale || 1) * (m.sc || 1))), pr(m), 0, m.id, m.tombS); }
  for (const u of act.allies) if (u.tomb > now) { const d = MONSTERS[u.kind] || {}; put(u.x, u.y, Math.min(2.6, Math.max(0.9, (d.scale || 1) * (u.sc || 1))), pr(u), Math.sin(now * 40 + u.id) * (Math.sin(now * 3 + u.id) > 0.6 ? 2 : 0), u.id, u.tombS); }
  const h = act.hero; if (h && act.tomb > now) put(h.x, h.y, 1.05, pr({ tomb: act.tomb, tombMax: act.tombMax }), act.tombSh > now ? (Math.random() - 0.5) * 6 : 0, 7, act.tombS);
}
const legTrail = new Map();
const mHeadT = m => { const def = MONSTERS[m.kind] || {}, A = def.art === "dragon" ? DRAGON_ART : hart.monsters[def.art || m.kind] || hart.monsters.golem; return A.h / 16 * (def.scale || 1) * (m.gen !== undefined ? 0.9 : 1) * (m.sc || 1); };   // ความสูงสไปรต์ (ช่อง)
function drawMonster(m, ally) {
  if (m.pyl) return drawPylon(m);
  if (m.still) return drawStill(m);
  const def = MONSTERS[m.kind], s = cam.s, k = s / 16 * (def.scale || 1) * (m.gen !== undefined ? 0.9 : 1) * (m.sc || 1), A = def.art === "dragon" ? DRAGON_ART : hart.monsters[def.art || m.kind] || hart.monsters.golem, f = Math.floor((performance.now() + m.id * 90) / 260) % 2;   // m.sc = ขนาดเฉพาะตัว (ยักษ์บรรพชน)
  const w = A.w * k, h = A.h * k, px = Math.round(cam.x + m.x * s), py = Math.round(cam.y + m.y * s + 2 * k);
  ctx.save(); ctx.translate(px, py);
  if (m.wind > 0) ctx.translate(m.dirX * 3 * k * Math.sin((0.4 - m.wind) / 0.4 * Math.PI), 0);   // พุ่งเข้าตี
  if (m.lunge > 0) ctx.translate(m.dirX * 3 * k, 0);
  const st = !ally && m.st && m.st.t > 0 ? m.st.k : null;
  if (st === "air" && m.cc > 0) ctx.translate(0, -8 * k); else if (st === "down" && m.cc > 0) ctx.scale(1, 0.6);   // ลอย / ล้ม
  if (m.authT > act.now && !ally) ctx.translate(0, (-5 + Math.sin(act.now * 30) * 0.6) * s / 16);   // อำนาจผู้ปกครอง: ลอยค้างในโซ่ สั่นนิดๆ
  if (m.rhT > 0) { const t = NFX.RH.at - (m.rhT - act.now); if (t >= 0 && t < NFX.RH.at) ctx.translate(0, NFX.rhLift(t) * s / 16); else if (t >= NFX.RH.at && t < NFX.RH.at + 0.14) ctx.scale(1 + 0.25 * (1 - (t - NFX.RH.at) / 0.14), 1 - 0.3 * (1 - (t - NFX.RH.at) / 0.14)); }   // หัตถ์ราชัน: ถูกยกตามกรงเล็บ แล้วแบนตอนทุ่ม
  const sa = (ally || m.gd) && m.tint === "shadow" ? fxl.shadeAura() : null;
  if (sa) { const L = sa.beds[m.id % 3], q = Math.max(w * 1.25, s * 1.1) / 44; ctx.globalAlpha = 0.9; ctx.drawImage(L.canvas, -L.ox * q, -L.oy * q + 1.5 * k, L.w * q, L.h * q); ctx.globalAlpha = 1; }   // ไฟฟ้าห่อตัว (ข้างหลัง)
  if (m.rage && !ally) { const q = 0.55 + 0.25 * Math.sin(performance.now() / 120), g = ctx.createRadialGradient(0, -h * 0.45, 0, 0, -h * 0.45, Math.max(w, h) * 0.75);      // เฟสคลั่ง: ไอแดงเต้นรอบตัวบอส
    g.addColorStop(0, `rgba(255,40,20,${0.45 * q})`); g.addColorStop(1, "rgba(255,40,20,0)"); ctx.fillStyle = g; ctx.fillRect(-w, -h * 1.2, w * 2, h * 1.5); }
  if (m.dirX < 0) ctx.scale(-1, 1);
  ctx.drawImage(m.flash > 0 ? A.white : m.tint === "shadow" ? A.shadow : A.img, m.frozen > 0 ? 0 : f * A.w, 0, A.w, A.h, -w / 2, -h, w, h);
  if (m.frozen > 0) { ctx.fillStyle = "rgba(160,220,255,.55)"; ctx.fillRect(-w / 2, -h, w, h); }
  else if (m.dimT > act.now) { ctx.globalAlpha = 0.12 + 0.45 * (m.dimS || 0); ctx.drawImage(A.white, f * A.w, 0, A.w, A.h, -w / 2, -h, w, h); ctx.globalAlpha = 1; }   // ติดในมิติน้ำแข็ง: น้ำแข็งเกาะตัวหนาขึ้นตามความช้า
  ctx.restore();
  if (sa && shadeLod) { const L = sa.wisp, q = s * 0.55 / 80, t = performance.now() / 1000 + m.id * 1.7;                 // ดวงไฟวิญญาณสองดวงลอยวนรอบตัว
    for (let j = 0; j < 2; j++) { const an = t * 1.6 + j * Math.PI, ox = Math.cos(an) * w * 0.55, oy = -h * 0.55 + Math.sin(an * 1.3) * h * 0.18 + Math.sin(t * 3 + j) * 2 * k; if (Math.sin(an) < 0) ctx.globalAlpha = 0.65;
      ctx.drawImage(L.canvas, px + ox - L.ox * q, py + oy - L.oy * q, L.w * q, L.h * q); ctx.globalAlpha = 1; } }
  if (m.beast && m.beast.sh) { const t = performance.now() / 400, left = Math.max(0, m.beast.sh.until - sim.t); ctx.strokeStyle = `rgba(150,210,255,${0.6 + 0.3 * Math.sin(t * 3)})`; ctx.fillStyle = "rgba(120,190,255,.16)"; ctx.lineWidth = 3 * dpr; ctx.beginPath(); ctx.ellipse(px, py - h / 2, w * 0.62, h * 0.62, 0, 0, 6.283); ctx.fill(); ctx.stroke();
    ctx.font = `bold ${Math.round(12 * dpr)}px sans-serif`; ctx.textAlign = "center"; ctx.lineWidth = 3 * dpr; ctx.strokeStyle = "#000"; ctx.fillStyle = left < 30 ? "#ff8a7a" : "#bfe2ff"; const tx = `เกราะ · เสาเหลือ ${m.beast.sh.py.filter(q => q.hp > 0).length} · ${left} วิ`; ctx.strokeText(tx, px, py - h - 16 * k); ctx.fillText(tx, px, py - h - 16 * k); }
  else if (m.beast && m.beast.brk > sim.t) { ctx.font = `bold ${Math.round(12 * dpr)}px sans-serif`; ctx.textAlign = "center"; ctx.lineWidth = 3 * dpr; ctx.strokeStyle = "#000"; ctx.fillStyle = "#ffd24a"; const tx = `มึน ×1.5 · ${m.beast.brk - sim.t} วิ`; ctx.strokeText(tx, px, py - h - 16 * k); ctx.fillText(tx, px, py - h - 16 * k); }
  if (m.el && m.elU > act.now) { ctx.fillStyle = EX.ELEMENTS[m.el].color; ctx.beginPath(); ctx.arc(px + 12 * k, py - h - 4 * k, 2.6 * dpr, 0, 6.283); ctx.fill(); }
  if (m.parasite) { ctx.fillStyle = "#9be04a"; ctx.fillRect(px - 2 * dpr, py - h - 9 * k, 4 * dpr, 4 * dpr); }
  if (!ally && (m.inf > act.now || m.debt > act.now || m === act.prey)) { ctx.fillStyle = m === act.prey ? "#ffb46a" : m.debt > act.now ? "#c79bff" : "#c8ff9a"; ctx.fillRect(px + 3 * dpr, py - h - 9 * k, 4 * dpr, 4 * dpr); }   // ตำราเผ่า: เหยื่อที่ตีตรา ติดหนี้ ติดเชื้อ
  if (!ally && m.brandT > act.now) { ctx.fillStyle = "#ff7a2a"; ctx.strokeStyle = "#000"; ctx.lineWidth = 1.5 * dpr; ctx.strokeRect(px - 7 * dpr, py - h - 10 * k, 5 * dpr, 5 * dpr); ctx.fillRect(px - 7 * dpr, py - h - 10 * k, 5 * dpr, 5 * dpr); }   // ตีตราเหล็กร้อน (อสูรเพลิง)
  if (!ally && m.rsI > act.now) { const x = px - 12 * k, y = py - h - 8 * k, r = 3.4 * dpr; ctx.fillStyle = "#b9c4d8"; ctx.strokeStyle = "#000"; ctx.lineWidth = 1.5 * dpr; ctx.beginPath(); ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y - r); ctx.lineTo(x + r, y + r * 0.2); ctx.lineTo(x, y + r * 1.5); ctx.lineTo(x - r, y + r * 0.2); ctx.closePath(); ctx.fill(); ctx.stroke(); }   // ไอคอนโล่: บอสต้านท่าที่ใช้ซ้ำ −20%
  if (!ally && m.wind > 0 && !m.pvp && HN.msOn(act.bag.h, "per", 0)) { const t = performance.now() / 90, r = (3 + Math.sin(t)) * dpr; ctx.fillStyle = "rgba(255,200,90,.35)"; ctx.beginPath(); ctx.arc(px, py - h * 0.55, r * 2.2, 0, 6.283); ctx.fill(); ctx.fillStyle = "#ffe07a"; ctx.beginPath(); ctx.arc(px, py - h * 0.55, r, 0, 6.283); ctx.fill(); }   // ตาเห็นจุดอ่อน
  const bw = Math.round(18 * s / 16), bx = px - bw / 2, by = py - h - 5 * k;
  ctx.fillStyle = "#000"; ctx.fillRect(bx - 1, by - 1, bw + 2, 3 * k + 2);
  ctx.fillStyle = ally ? (m.tint === "shadow" ? "#8a6ce0" : "#5ac86a") : "#e0432e"; ctx.fillRect(bx, by, Math.max(0, bw * m.hp / m.max), 3 * k);
  ctx.font = `600 ${10 * dpr}px 'Sarabun',system-ui,'Noto Sans Thai',sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "bottom";
  ctx.lineWidth = 3 * dpr; ctx.strokeStyle = "rgba(0,0,0,.8)"; const label = ally ? m.name : m.gd ? (m.tint === "shadow" ? `ทหารเงา${MONSTERS[m.kind].name} ลว.${m.lvl}` : `ทหาร${m.title || ""} ลว.${m.lvl}`) : m.wild ? `${MONSTERS[m.kind].name} ลว.${m.lvl}` : `${m.elite ? "จ่าฝูง" : ""}${MONSTERS[m.kind].name} ลว.${m.lvl}`;
  if (!m.ghost && (!ally || act.allies.length <= 10 || m.gen !== undefined)) { ctx.strokeText(label, px, by - 2 * dpr); ctx.fillStyle = m.gen !== undefined ? "#ffd86a" : ally ? "#b9e6a8" : m.wind > 0 ? "#ff8a7a" : "#f1e6cf"; ctx.fillText(label, px, by - 2 * dpr); }   // ทหารเยอะ: ไม่เขียนชื่อทุกตน
  if (st) { const S = STATUS[st], ty = by - 14 * dpr; ctx.font = `800 ${10 * dpr}px 'Sarabun',system-ui,'Noto Sans Thai',sans-serif`; ctx.strokeText(S.name, px, ty); ctx.fillStyle = S.color; ctx.fillText(S.name, px, ty); }   // สถานะคอมโบ
}
// แถบพลังชีวิตของคนที่กำลังสู้หรือบาดเจ็บ (สงครามตรง)
function lifeBar(p) {
  const s = cam.s, bw = Math.round(s * 0.8), px = SX(p.x) - (bw >> 1), py = SY(p.y - 1.05), h = Math.max(2, Math.round(s / 10)), v = p.life === undefined ? 1 : Math.max(0, p.life / lifeMax(p));
  ctx.fillStyle = "#000"; ctx.fillRect(px - 1, py - 1, bw + 2, h + 2); ctx.fillStyle = p.nation === me ? "#5ac86a" : "#e0432e"; ctx.fillRect(px, py, Math.round(bw * v), h);
}
// ในถ้ำดันเจี้ยน: วาดแผนที่ถ้ำแทนโลก มืดรอบตัว เห็นเฉพาะร่างเรา พวกพ้อง และสัตว์ประหลาดในถ้ำ
function drawCave(c) {
  const C = act.cave, W = cv.width, H = cv.height, s = cam.s, N = C.n, h0 = act.hero;
  ctx.imageSmoothingEnabled = false; ctx.fillStyle = "#07060b"; ctx.fillRect(0, 0, W, H);
  const x0 = Math.max(0, Math.floor(-cam.x / s)), x1 = Math.min(N, Math.ceil((W - cam.x) / s)), y0 = Math.max(0, Math.floor(-cam.y / s)), y1 = Math.min(N, Math.ceil((H - cam.y) / s));
  if (C.elev) {                                   // ภูมิประเทศแบบโลกจริง: ใช้ตัววาดพื้นโลกชุดเดียวกัน วาดเป็นก้อนแล้วเก็บไว้
    if (!C.ter) C.ter = createTerrain({ n: N, tile: C.tile, elev: C.elev, temp: C.temp }, art, spr.decor, new Int8Array(N * N).fill(-1));
    const season = c ? c.season : 0; frameNo++;
    for (let cy = Math.floor(y0 / CH); cy * CH < y1; cy++) for (let cx = Math.floor(x0 / CH); cx * CH < x1; cx++) {
      const im = C.ter.get(cx, cy, season, frameNo), dx = SX(cx * CH), dy = SY(cy * CH), dw = SX(cx * CH + CH) - dx, dh = SY(cy * CH + CH) - dy;
      if (im) ctx.drawImage(im, dx, dy, dw, dh); else { ctx.fillStyle = "#3d5a34"; ctx.fillRect(dx, dy, dw, dh); }
    }
    C.ter.work(season, (x0 + x1) / 2 / CH - 0.5, (y0 + y1) / 2 / CH - 0.5, 14, frameNo);
  } else {
  const tint = ["#3a3340", "#2f3a3c", "#3c3030"][C.idx % 3], tint2 = ["#443c4c", "#384648", "#483a38"][C.idx % 3];
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const px = SX(x), py = SY(y), w = SX(x + 1) - px, h = SY(y + 1) - py, open = passable(C.tile[y * N + x]);
    if (open) {
      ctx.fillStyle = (x * 7 + y * 13) & 3 ? tint : tint2; ctx.fillRect(px, py, w, h);
      if ((x * 31 + y * 17) % 11 === 0) { ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fillRect(px + (w >> 2), py + (h >> 1), w >> 2, Math.max(1, h >> 3)); }
      if (y > 0 && !passable(C.tile[(y - 1) * N + x])) { ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.fillRect(px, py, w, Math.ceil(h * 0.3)); }
    } else if (y + 1 < N && passable(C.tile[(y + 1) * N + x])) { ctx.fillStyle = "#5a4f66"; ctx.fillRect(px, py, w, h); ctx.fillStyle = "#77698a"; ctx.fillRect(px, py, w, Math.ceil(h * 0.22)); ctx.fillStyle = "#3d3547"; ctx.fillRect(px + (w >> 1), py + (h >> 1), Math.max(1, w >> 3), h >> 1); }
  }
  }
  const now = performance.now(), ex = SX(C.exit.x), ey = SY(C.exit.y), er = s * (0.55 + 0.06 * Math.sin(now / 300));
  ctx.fillStyle = "rgba(142,200,255,.35)"; ctx.beginPath(); ctx.ellipse(ex, ey, er, er * 0.55, 0, 0, 6.283); ctx.fill(); ctx.strokeStyle = "#8ec8ff"; ctx.lineWidth = 2 * dpr; ctx.stroke();
  drawZones();
  if (C.ore) { ctx.textAlign = "center"; ctx.font = `bold ${Math.round(10 * dpr)}px sans-serif`; const fr = Math.floor(now / 1000 * ORE_FX.meta.fps) % ORE_N, k = s / 16;
    for (const q of C.ore.nodes) { const x = SX(q.x), y = SY(q.y); if (x < -60 || y < -60 || x > cv.width + 60 || y > cv.height + 60) continue;
      const lv = q.n <= 0 ? 0 : q.n >= q.max ? 3 : q.n > q.max / 2 ? 2 : 1, im = oreArt(C.ore.rank, lv, lv ? (fr + (q.max * 7 + (q.x | 0) * 3) % ORE_N) % ORE_N : 0), [ox, oy] = ORE_FX.meta.origin;
      ctx.drawImage(im, Math.round(x - ox * k), Math.round(y - oy * k + 2 * k), Math.round(im.width * k), Math.round(im.height * k));
      if (q.n > 0) { ctx.lineWidth = 2.5 * dpr; ctx.fillStyle = "#fff"; ctx.strokeStyle = "#10131c"; ctx.strokeText(String(q.n), x, y + 0.75 * s); ctx.fillText(String(q.n), x, y + 0.75 * s); } } }
  const ents = [{ y: h0.y, p: h0 }];
  for (const m of act.monsters) if (!m.pvp && !cloaked(act, m)) ents.push({ y: m.y, m });
  shadeLod = act.allies.length <= 60; for (const m of act.allies) ents.push({ y: m.y, m, ally: true });
  const rid = C.inst && (C.inst.run || C.inst.arid);                // เพื่อนร่วมปาร์ตี้ หรือคู่ดวล ที่อยู่ในถ้ำเดียวกัน
  if (rid) remoteArmy(ents, rid, null);             // กองทัพของเพื่อนในถ้ำปาร์ตี้
  if (rid) for (const q of sim.people) if (q.controlled && q.alive && q.nation !== me && q.cls && q.rh && q.rh.cv && q.rh.cv[0] === rid) { const g = Object.create(q); g.x = q.rh.cv[1]; g.y = q.rh.cv[2]; ents.push({ y: g.y, p: g, mate: q }); }
  ents.sort((a, b) => a.y - b.y);
  for (const e of ents) if (e.mate) { drawHero(e.p, remoteHero(e.mate)); ctx.font = `${Math.round(11 * dpr)}px sans-serif`; ctx.textAlign = "center"; ctx.fillStyle = NATIONS[e.mate.nation].color; ctx.fillText(e.mate.name, SX(e.p.x), SY(e.p.y) - cam.s * 1.9); } else if (e.p) { if (act.dashT > 0 || act.sprint) heroTrail(e.p); drawHero(e.p, act); } else drawMonster(e.m, e.ally);
  for (const f of fxl.actions) { const q = f.scale * s / 16, L = f.live; ctx.save(); ctx.translate(Math.round(cam.x + f.x * s), Math.round(cam.y + f.y * s)); ctx.rotate(f.ang); if (f.fy) ctx.scale(1, -1); ctx.drawImage(L.canvas, -L.ox * q, -L.oy * q, L.w * q, L.h * q); ctx.restore(); }
  drawShotsAndTexts();
  fxl.tick(frameDt, new Set(), null);
  if (!C.elev) { const g = ctx.createRadialGradient(SX(h0.x), SY(h0.y - 0.5), s * 4, SX(h0.x), SY(h0.y - 0.5), s * 14);       // แสงคบเพลิงรอบตัว (ถ้ำแบบเก่า)
    g.addColorStop(0, "rgba(7,6,11,0)"); g.addColorStop(1, "rgba(7,6,11,.93)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  ctx.font = `600 ${12 * dpr}px 'Sarabun',system-ui,'Noto Sans Thai',sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "bottom"; ctx.lineWidth = 3 * dpr; ctx.strokeStyle = "rgba(0,0,0,.85)";
  ctx.strokeText("ทางออก", ex, ey - er); ctx.fillStyle = "#bfe0ff"; ctx.fillText("ทางออก", ex, ey - er);
  const boss = act.monsters.find(m => m.beast), t = C.inst && C.inst.spec ? "สนามประลอง · กำลังดูการดวล" : C.inst && C.inst.tag === "arena" ? `สนามประลอง · ${duel && performance.now() < duel.t0 ? `เริ่มใน ${Math.ceil((duel.t0 - performance.now()) / 1000)}` : "สู้!"} · แพ้ไม่ตาย ของไม่ตก` : act.trial ? trialText(act) : `${C.name} ชั้น ${C.floor}${C.theme ? ` (${C.theme})` : ""} · ${C.won ? "ผู้เฝ้าล้มแล้ว" : boss ? "ผู้เฝ้าอยู่สุดลานทางเหนือ" : "ผู้เฝ้ายังไม่กลับมา"}`;
  const mb = $("mine"), cb = $("cave"), ob = mb.style.display === "block" ? mb : cb, ty = Math.max(52, ob.offsetWidth && Math.abs(ob.offsetLeft + ob.offsetWidth / 2 - W / dpr / 2) < ob.offsetWidth / 2 + 120 ? ob.offsetTop + ob.offsetHeight + 6 : 0) * dpr;   // ไม่ให้ชื่อชั้นไปซ่อนหลังปุ่มออก/ขุด
  ctx.textBaseline = "top"; ctx.strokeText(t, W / 2, ty); ctx.fillStyle = "#e6d4ff"; ctx.fillText(t, W / 2, ty);
}
// บอสเกตตามแรงค์: A = ออร์กยักษ์จอมเวท (A+) หรือเอลฟ์จักรพรรดิน้ำแข็ง สลับกัน · S = อัศวินสีเลือด · ลูกสมุนในห้องตามบอส
const BOSS_TIP = { orcmage: "วงเขียวคือเสาเวทกับลูกไฟ ออกจากวงก่อนลง มันจะถอยรักษาระยะ เลือดน้อยจะวาร์ปหนี", iceemp: "ฆ่าองครักษ์เอลฟ์ก่อน (มันยิงดักทางและรักษาจักรพรรดิ) วงฟ้าทำให้เดินช้า ระวังมันวาร์ปมาฟันข้างหลัง", bloodknight: "แรงค์ S: ฟันโลหิตง้างสั้นมาก ดูดเลือดฟื้นตัว พุ่งชาร์จเป็นแนววงแดง หลบด้านข้าง",
  archmage: "จอมเวท: วาร์ปหนีเมื่อเข้าใกล้ ลูกแก้วม่วงตกเป็นวง ลำแสงยาวเป็นแนว เรียกภูตเวท ฆ่าภูตก่อน เลือดน้อยจะฝนอุกกาบาตทั้งห้อง",
  stormknight: "อัศวินสายฟ้า: เร็วและแรงที่สุด พุ่งฟันต่อเนื่อง 3 ครั้งเป็นแนวฟ้า หลบข้างทุกครั้ง ฟันวงรอบตัวง้างสั้นมาก เลือดครึ่งจะเร็วขึ้นอีก",
  spiderq: "ราชินีแมงมุม: ใยวงเขียวทำให้เดินช้า ฝนพิษทำให้ติดพิษ วางไข่แมงมุมเพิ่ม ฆ่าลูกก่อนรุม",
  magmatitan: "ยักษ์ลาวา: ช้าแต่ถึกมาก ทุบพื้นเป็นคลื่นวงซ้อน ปาหินลาวาดักทาง บ่อลาวาบนพื้นอย่ายืนแช่",
  nagaking: "ราชานาคา: คลื่นน้ำเป็นแนวยาว น้ำวนดูดเราเข้าหา หางกวาดรอบตัว หนีออกนอกวงฟ้า" };
Object.assign(BOSS_TIP, { redwyrm: "มังกร: พ่นไฟเป็นกรวยด้านหน้า ตีปีกผลักออกเมื่ออยู่ใกล้ ทะยานฟ้าแล้วโฉบลงตรงวงแดง · สายเงาสกัดศพได้เป็นพาหนะบิน",
  rockbear: "หมี: พุ่งชนเป็นแนวตรง ตบพื้นเป็นวงซ้อน คำรามทำให้เดินช้า ขว้างหินจากไกล · สายเงาสกัดศพได้เป็นพาหนะ" });
Object.assign(BOSS_TIP, { antemp: "เร็วและแรงที่สุดในเกม วงแดงขึ้นสั้นมาก ต้องขยับตลอด: เล็งจุดตาย (เส้นตรง เบี่ยงออกข้าง) · วาร์ปมาข้างหลัง (วิ่งออกจากวง) · พายุใบเคียว (ยืนในช่องว่าง) · ฝนกรด · เลือดต่ำกว่า 35% กางปีกโฉบ 4 ครั้งติด", demonemp: "หลบวงแดงทุกวง: ดาบโลหิตผ่าปฐพี (แนวตรง) ฝนดาวโลหิต บัลลังก์นรก (วงใหญ่รอบตัวบอส) · เลือดต่ำกว่า 30% จะคลั่ง ท่าถี่ขึ้น", lichking: "ราชันลิช: วงวิญญาณล้อมรอบตัวเรา วิ่งทะลุออกก่อนระเบิด วงกลางดูดเลือดคืนให้มัน เสาเพลิงเขียวไล่ดักทาง ฆ่าองครักษ์กระดูกก่อน",
  minotaur: "มิโนทอร์: ขวานกวาดครึ่งวงด้านหน้า อ้อมไปข้างหลัง กระทืบพื้นเป็นคลื่นสองชั้น ยืนระหว่างวงในกับวงนอก",
  hydra: "ไฮดรา: สามหัวพ่นพิษสามแนว ยืนในช่องระหว่างแนว ฉกดักทางแล้วทิ้งบ่อพิษ อย่าเดินทางตรง",
  abyssknight: "อัศวินเหวลึก: ฟันกากบาทสองจังหวะ ถอยออกนอกระยะ ดาบม่วงร่วงไล่ตามทางเดิน หักเลี้ยวตลอด",
  eldertreant: "พฤกษาโบราณ: รากแทงเป็นแนวยาวหาเรา หลบข้าง สปอร์โปรยรอบตัวมัน ถอยออกแล้วค่อยกลับเข้าไปตี" });
act.onWild = kd => setTimeout(() => toast(`${MONSTERS[kd].name} ปรากฏกลางลาน! · ${BOSS_TIP[kd]}`, "bad"), 1200);
act.onMount = mk => { toast(`ได้พาหนะเงา: ${EX.MOUNTS[mk].name} · กดปุ่ม "ขี่พาหนะ" นอกดันได้เลย`, "good"); sfx("build"); saveBag(); };
const gLeft = g => g.em ? `${Math.max(1, Math.ceil((g.until - sim.t) / 60))} นาที` : `${Math.max(1, Math.ceil((g.until - sim.t) / 60))} ชม.`;   // เกตฉุกเฉิน: นับเป็นนาทีจริง (1 วินาทีจริง = 1 นาทีเกม)
// ค่าที่ผู้กล้าเห็นจากข้างนอก: เกตแดงแฝงดูเหมือนเกตธรรมดา · เกตวัดพลาดดูต่ำกว่าจริง 1 แรงค์ · ประสาทสัมผัส (sense) มีโอกาสจับพลังผิดปกติได้ (สุ่มคงที่ต่อเกต)
const gSensed = g => !!(g.red || g.mis) && !g.em && ((Math.imul(g.id + 1, 2654435761) >>> 0) / 4294967296) < (act.sf || HN.statFx(HN.stEff(HN.H(act.bag)))).sense;
const gFace = g => { if (g.em || (!g.red && !g.mis) || gSensed(g)) return g; const v = gateShow(g, false); return { ...g, red: 0, mis: 0, rank: v.rank, lv: v.lvl }; };
const gNm = g => { const f = gFace(g); return f === g && (g.red || g.mis) && !g.em ? `${gateTrue(g)} ⚠พลังผิดปกติ` : gateName(f); };
const gCol = g => { const f = gFace(g); return f.em ? "#ff3a8a" : f.red ? "#ff2a2a" : f.sp ? "#ffffff" : GATE_COLORS[f.rank]; };
const gateBoss = g => { const th = WK.themeNow(sim); if (g.rank >= 5) return "demonemp"; if (th && th.boss && g.rank >= 4) return th.boss; return g.rank === 4 ? ["iceemp", "orcmage", "bloodknight", ...DEEP_BOSSES, ...NEW_BOSSES][g.id % 12] : g.rank === 3 && g.id % 2 ? NEW_BOSSES[(g.id >> 1) % 5] : g.rank >= 1 && g.rank <= 2 && g.id % 3 === 0 ? "boss" : "dgboss"; };   // กิจกรรมโลก: บอสประจำธีม
// เข้าถ้ำเฉพาะตัว: run = รหัสปาร์ตี้ (0 = เข้าคนเดียว)
function gateLock(g) { const need = gateNeed(gFace(g)), lv = act.hero ? act.hero.lvl || 1 : 0; if (lv >= need) return false; toast(`${gNm(g)}: ต้องเลเวล ${need} ขึ้นไป (ตอนนี้เลเวล ${lv})`, "bad"); return true; }
const gBossOf = (g, bk) => ({ kind: bk, name: bk === "dgboss" ? `จ้าวเกตระดับ ${gateLabel(g)}` : `${MONSTERS[bk].name} (เกต ${gateLabel(g)}${bk === "orcmage" ? "+" : ""})`, hp: (bk === "demonemp" ? MONSTERS.bloodknight.hp * 1.25 : DEEP_K[bk] ? MONSTERS.bloodknight.hp * DEEP_K[bk][0] : MONSTERS[bk].hp) * (1 + g.rank * 0.3) * (g.red ? 1.3 : 1), dmg: (bk === "demonemp" ? MONSTERS.bloodknight.dmg * 0.6 : DEEP_K[bk] ? MONSTERS.bloodknight.dmg * DEEP_K[bk][1] : MONSTERS[bk].dmg) * (1 + g.rank * 0.1) * (g.red ? 1.15 : 1) * GATE_BOSS_DMG });
function enterGate(g, run) {
  if (gateLock(g)) return;
  guideMark("gate");
  const bk = gateBoss(g), GT = gateT(g), f = gFace(g);
  enterCave(act, 100 + g.id, g.rank + 1, gateTrue(g), { tag: "gate", id: g.id, rank: g.rank, red: g.red, em: g.em, mis: g.mis, sp: g.sp, dbl: g.dbl, run, lvl: gateLvl(g), mobs: gateMobs(g), zones: GT.zones, elite: GT.elite, live: GATE_LIVE, zoneR: GATE_ZONE_R, mobX: GATE_MOB_X * (g.rank === 0 ? 0.88 : 0.9), dead: gateDeadOf(g.id), xhi: GT.lv[1], redX: GATE_RED_X, bossK: GATE_BOSS_HP * (g.em ? EM.boss : 1), stones: gateStones(g), left: gateLeft(sim, g), nodes: GATE_NODES, mineT: GATE_MINE_T, mineS: GATE_MINE_SOL, mineC: GATE_MINE_CIT, kinds: GATE_MOBS[bk] || GATE_SETS[g.id % GATE_SETS.length], boss: gBossOf(g, bk) });
  if (g.red && !f.red) toast(`กับดัก! ประตูด้านหลังกลายเป็นสีแดง นี่คือเกตแดงที่พรางตัว · ออกไม่ได้จนกว่าจะล้มบอส`, "bad");
  if (g.mis && f.mis === 0) toast(`มาตรวัดพลาด! พลังเวทจริงคือแรงค์ ${gateLabel(g)} ไม่ใช่ ${gateLabel(f)} · มอนเลเวล ${gateLvl(g)} · รอดออกไปได้รางวัล ×1.5`, "bad");
  if (g.sp) toast(`เกตเกินมาตรวัด (S+): ระดับพลังที่เครื่องวัดอ่านไม่ได้ · มอนเลเวล ${gateLvl(g)} พร้อมฆ่าคุณทุกเมื่อ · รางวัล ×2`, "bad");
  toast(bk === "dgboss" ? `เกตระดับ ${gateLabel(g)}: จ้าวเกตอยู่ห้องในสุด ระวังวงแดงบนพื้น ออกจากวงก่อนระเบิด` : `เกตระดับ ${gateLabel(g)}: ${MONSTERS[bk].name} รออยู่ห้องในสุด · ${BOSS_TIP[bk]}`);
  toast(`หินมานา${GATE_RANKS[g.rank]} เหลือ ${gateLeft(sim, g)}/${gateStones(g)} ก้อน · ยืนนิ่งข้างแร่เพื่อขุด หรือกดปุ่ม "ขุดหิน" สั่งทหารและประชาชน`);
  toast(`มอนเลเวล ${gateLvl(g)} · ${gateMobs(g)} ตัว · ${GT.zones} โซน · เดินถึงโซนไหนมอนโซนนั้นจึงออกมา`);
  { const n = hunJoin(); if (n) toast(`ปาร์ตี้ฮันเตอร์ ${n} คนตามเข้ามา`, "good"); }
  if (g.em) toast(`เกตฉุกเฉิน: บอสเลือด ×${EM.boss} · ปิดภายใน ${gLeft(g)} ไม่อย่างนั้นมอน ${EM.raid} ตัวบุกเมือง · ทอง ${EM.gold[0]}–${EM.gold[1]} ตามดาเมจ อัญมณี +${EM.gems} คนดาเมจสูงสุดได้อุปกรณ์แรงค์ A`, "bad");
  if (g.red) toast(`เกตแดง: มอน ×${GATE_RED_X} ทั้งจำนวน เลือด และดาเมจ · ออกไม่ได้จนกว่าจะล้มบอส · รางวัลสองเท่า`, "bad");
}
// เกต: มอนที่ล้มแล้วของแต่ละเกต (ดัชนีตัว) จำไว้ในเครื่อง ตายหรือออกแล้วกลับเข้ามาใหม่ไม่เกิดซ้ำ · เกตที่หายไปแล้วถูกลบทิ้ง
const gateDead = (() => { try { const o = JSON.parse(localStorage.getItem("seven-gk") || "{}"); return o && o.seed === world.seed && o.g ? o.g : {}; } catch { return {}; } })();
let gateDeadN = -1;
const gateSent = {};
function gateDeadOf(id) { const L = gateDead[id] || (gateDead[id] = []), g = peril(sim).gates.find(q => q.id === id); if (g && g.kd) for (const k of g.kd) if (!L.includes(k)) L.push(k); return L; }   // รวมกับที่โลกจำไว้ (เพื่อนในปาร์ตี้ฆ่าไปแล้วก็นับ)
function gateDeadSend() { if (me < 0) return; for (const k of Object.keys(gateDead)) { const L = gateDead[k], n = gateSent[k] || 0; if (L.length > n) { gateSent[k] = L.length; order({ type: "gateKill", nation: me, id: +k, ck: L.slice(n) }); } } }
setInterval(() => { if (me < 0) return; try { const live = new Set(peril(sim).gates.map(g => String(g.id))); let n = 0; for (const k of Object.keys(gateDead)) { if (!live.has(k)) delete gateDead[k]; else n += gateDead[k].length; } gateDeadSend(); if (n !== gateDeadN) { gateDeadN = n; localStorage.setItem("seven-gk", JSON.stringify({ seed: world.seed, g: gateDead })); } } catch { /* ไม่มีที่เก็บ */ } }, 4000);
/* ---------- ปาร์ตี้: บอสในถ้ำใช้เลือดก้อนเดียวกันทั้งปาร์ตี้ ---------- */
const party = { pend: 0, unack: 0, at: 0, last: null };
// มอนในถ้ำปาร์ตี้: ความเสียหายที่เราทำส่งไปรวมที่ตัวจำลอง (ส่วนในพันของเลือด) ของเพื่อนมาลดเลือดในจอเรา ตัวที่เพื่อนล้มแล้วหายจากจอเราด้วย
const mob = { rid: 0, acc: new Map(), live: new Set(), at: 0 };
function mobSync(run, rid, now) {
  if (mob.rid !== rid) { mob.rid = rid; mob.acc.clear(); mob.live.clear(); }
  const M = run.mob || {}, here = new Set();
  for (const m of act.monsters) {
    if (m.ck === undefined) continue; here.add(m.ck); mob.live.add(m.ck);
    const mine = (m.rhp === undefined ? m.max : m.rhp) - Math.max(0, m.hp);
    if (mine > 0) mob.acc.set(m.ck, (mob.acc.get(m.ck) || 0) + (m.hp <= 0 ? 1000 : mine / m.max * 1000));
    const f = (M[m.ck] || 0) / 1000;
    if (m.hp > 0 && f > 0) { const tg = f >= 0.995 ? 0 : m.max * (1 - f); if (m.hp > tg) m.hp = tg; }    // เพื่อนตีไปแล้ว / ล้มไปแล้ว (หายเงียบ ไม่ได้ของซ้ำ)
    m.rhp = Math.max(0, m.hp);
  }
  for (const k of mob.live) if (!here.has(k)) { mob.live.delete(k); if (!(M[k] >= 995)) mob.acc.set(k, 1000); }     // ตัวที่เราล้มในเฟรมนี้
  if (mob.acc.size && now - mob.at > 400) {
    mob.at = now; const hits = [];
    for (const [k, v] of mob.acc) { const r = Math.floor(v); if (r >= 1) { hits.push([k, Math.min(1000, r)]); if (v >= 1000) mob.acc.delete(k); else mob.acc.set(k, v - r); } }
    if (hits.length) order({ type: "runMob", nation: me, id: rid, hits }, () => {});
  }
}
const openRuns = () => (net && sim.realm ? runs(sim).filter(r => !r.done && (r.tag === "raid" || peril(sim).gates.some(g => g.id === r.key))) : []);
// เรดปาร์ตี้: บอสเลือดหนา ×2.5 ผนึกจนคนครบ 3 · ผลึกโล่ · แท็งก์/ฮีลเลอร์ · ชนะได้อุปกรณ์ S คนละชิ้น
function enterRaid(key, run) {
  const R = RAIDS[key] || RAIDS[0], D = MONSTERS[R.boss];
  enterCave(act, 900 + key, Math.round(R.lvl / 10), `เรด${R.name}`, { tag: "raid", raid: key, run, lvl: R.lvl, kinds: GATE_MOBS[R.boss], boss: { kind: R.boss, name: `${D.name} (เรด)`, hp: D.hp * RAID_HP, dmg: D.dmg * 1.2 } });
  party.hl = undefined; toast(`เรด${R.name}: ต้องมีผู้กล้า ${RAID_MIN} คนขึ้นไปบอสถึงจะหลุดผนึก · ทำลายผลึกโล่ 3 ก้อนก่อน · อาชีพโล่กดสกิลดึงบอส · อาชีพรักษาฟื้นเลือดทั้งทีม · หลบวงคลื่นมรณะ`);
}
// อีเวนต์บอสโลก: ห้องเดียวทุกคนเข้าได้ เลือดรวม 100 ล้าน · ในดันเจี้ยนตีกันเองไม่ได้
function enterEvent(run) {
  const D = MONSTERS[EVENT.boss];
  const lvl = EVENT.lvl;      // สเกลพลังเดิม: บอสและลูกน้องเลเวล 150 ตายตัวสำหรับทุกคน (ถ้าจะให้ตามเลเวลผู้กล้า: Math.min(EVENT.lvl, act.hero.lvl) และ EVENT_DMG = 1.2)
  enterCave(act, 993, Math.round(lvl / 10), `เกตพิเศษ ${EVENT.name}`, { tag: "event", isle: 1, run, lvl, kinds: EVENT.mobs, boss: { kind: EVENT.boss, name: D.name, hp: D.hp, dmg: D.dmg * EVENT_DMG } });
  toast("จักรพรรดิมด เลือดรวม 20 ล้าน ทุกคนช่วยกันตี · เร็วและแรงที่สุดในเกม วงแดงขึ้นสั้นมาก ขยับตลอด · ระวังโดนวาร์ปมาข้างหลัง", "bad");
}
const EVENT_DMG = 3;      // ตีปกติของจักรพรรดิมด ≈ ครึ่งหลอดของผู้กล้าเลเวลเดียวกันที่ไม่ใส่ของ · ท่าใหญ่คูณ 4–9 จากค่านี้
const antWait = () => { const ms = Math.max(0, ANT_AT - Date.now()), h = Math.floor(ms / 3600e3), m = Math.ceil((ms - h * 3600e3) / 60e3); return h ? `อีก ${h} ชม. ${m} นาที` : `อีก ${m} นาที`; };
const antHpText = () => { const r = sim.realm && sim.realm.runs && sim.realm.runs.find(r => r.tag === "event" && !r.done); return `เลือด ${Math.max(0, Math.ceil((1 - (r ? r.dmg : 0) / EVENT_HP) * 100))}%`; };
function eventJoin() {
  if (!net) return toast("เกตจักรพรรดิมดต้องเล่นออนไลน์กับเพื่อน", "bad");
  { const A = sim.realm && sim.realm.ant; if (A && A.done) return toast("จักรพรรดิมดถูกปราบแล้ว เกตปิดแล้ว"); if (!A || !A.open) return toast(Date.now() < ANT_AT ? `เกตจักรพรรดิมดเปิด 21:00 น. คืนนี้ · ${antWait()}` : "เกตกำลังเปิด รอสักครู่แล้วลองใหม่", "bad"); }
  if (!act.hero || act.cave) return toast("ต้องอยู่ในร่างผู้กล้านอกถ้ำ", "bad");

  order({ type: "runOpen", nation: me, tag: "event" }, x => { if (!x || !x.ok) return toast((x && x.error) || "เข้าอีเวนต์ไม่สำเร็จ", "bad"); if (!act.hero || act.cave) return;
    party.pend = party.unack = 0; party.last = null; party.drv = 0; enterEvent(x.id); });
}
function raidPick() {
  if (!act.hero || act.cave) return toast("ต้องอยู่ในร่างผู้กล้านอกถ้ำ", "bad");
  if (!net) return toast(`เรดต้องเล่นออนไลน์กับเพื่อน ${RAID_MIN}–7 คน`, "bad");
  const open = openRuns().filter(r => r.tag === "raid");
  choose("เรดปาร์ตี้", `ผู้กล้า ${RAID_MIN}–7 คน บอสเลือดรวมก้อนเดียว ชนะแล้วทุกคนได้อุปกรณ์แรงค์ S เข้ากล่องของ · บทบาท: อาชีพโล่ (ตั้งโล่ = ยั่วยุดึงบอส) อาชีพรักษา (ฟื้นพลัง = รักษาทั้งทีม) สายตีทำลายผลึกโล่`, [
    ...open.map(r => ({ html: `<b>ร่วม${runName(r)} ของ${sim.nations[r.leader].name}</b><span>${r.members.length}/7 คน${r.members.length < RAID_MIN ? ` · ขาดอีก ${RAID_MIN - r.members.length}` : ""}</span>`, fn: () => joinRun(r) })),
    ...RAIDS.map((R, i) => ({ html: `<b>เปิดเรด${R.name}</b><span>${MONSTERS[R.boss].name} · เลเวลด่าน ${R.lvl}${act.hero.lvl < R.lvl - 10 ? " · เลเวลคุณยังต่ำ" : ""}</span>`, fn: () => order({ type: "runOpen", nation: me, tag: "raid", key: i }, x => { if (!x || !x.ok) return toast((x && x.error) || "เปิดเรดไม่สำเร็จ", "bad"); party.pend = party.unack = 0; party.last = null; party.drv = 0; enterRaid(i, x.id); }) })),
  ], () => {});
}
function joinRun(r) {
  if (!act.hero || act.cave) return;
  order({ type: "runJoin", nation: me, id: r.id }, x => { if (!x.ok) return toast(x.error, "bad"); if (!act.hero || act.cave) return;
    party.pend = party.unack = 0; party.last = null; party.drv = 0;
    if (r.tag === "raid") enterRaid(r.key, r.id); else if (r.tag === "event") enterEvent(r.id); else { const g = peril(sim).gates.find(g => g.id === r.key); if (g) enterGate(g, r.id); } });
}
/* ---------- หินมานา: ขุดในเกต (ตัวเอง ทหาร ประชาชน) แล้วขายเป็นทอง ---------- */
// โมเดลแร่: เอฟเฟกต์ pixelfx (vendor/pixelfx/fx/pickups/mana-ore.js) อบเป็นภาพทีละเฟรมตามแรงค์และปริมาณที่เหลือ (เก็บไว้ใช้ซ้ำ)
const ORE_N = Math.round(ORE_FX.meta.duration * ORE_FX.meta.fps), oreCache = new Map();
const oreRamp = col => { const v = [1, 3, 5].map(i => parseInt(col.slice(i, i + 2), 16)), h = (k, w) => "#" + v.map(c => Math.round(Math.min(255, c * k) * (1 - w) + 255 * w).toString(16).padStart(2, "0")).join(""); return [h(0.14, 0), h(0.28, 0), h(0.46, 0), h(0.68, 0), h(0.9, 0), h(1, 0.3), h(1, 0.7), "#ffffff"]; };
function oreArt(rank, lv, fr) { const key = rank * 1000 + lv * 100 + fr; let c = oreCache.get(key);
  if (!c) { const o = { ...ORE_FX.meta.options, palette: oreRamp(GATE_COLORS[rank]), level: [0, 0.42, 0.7, 1][lv] }, t = fr / ORE_FX.meta.fps, [w, h] = ORE_FX.meta.size, [ox, oy] = ORE_FX.meta.origin;
    c = paint(w, h, p => { p.place(ox, oy); ORE_FX.drawBack(p, t, o); ORE_FX.draw(p, t, o); }); oreCache.set(key, c); }
  return c; }
const stonesOf = () => act.bag.ms || (act.bag.ms = [0, 0, 0, 0, 0, 0]);
let oreAt = 0;
function oreCredit(r) { if (!r || !r.ok) return; if (r.n > 0) { stonesOf()[r.rank] += r.n; saveBag(); } const O = act.cave && act.cave.ore; if (O) { O.got += r.n; if (r.left <= 0 && O.nodes.some(q => q.n > 0)) { for (const q of O.nodes) q.n = 0; toast("หินมานาของเกตนี้ถูกขุดหมดแล้ว"); } } }
act.onOre = (inst, n) => { if (n > 0 && inst && me >= 0) order({ type: "gateMine", nation: me, id: inst.id, n }, oreCredit); };
/* ---------- ฮันเตอร์: ปาร์ตี้ตามเข้าเกต ---------- */
const hunParty = () => (act.bag.hp = Array.isArray(act.bag.hp) ? act.bag.hp : []), hunHurt = () => (act.bag.hi = act.bag.hi && typeof act.bag.hi === "object" ? act.bag.hi : {});
const hunList = () => (me < 0 ? [] : sim.people.filter(q => q.nation === me && !q.controlled && HU.isHunter(sim, q)).sort((a, b) => HU.hRank(b) - HU.hRank(a) || HU.hLv(b) - HU.hLv(a) || a.id - b.id));
const hunRest = q => { const t = hunHurt()[q.id]; return t > sim.t ? Math.ceil((t - sim.t) / 60) : 0; };      // ชั่วโมงในเกมที่ยังต้องพัก
function hunJoin() {                                 // เรียกปาร์ตี้เข้าเกตที่เราอยู่
  if (!act.cave || !act.hero) return 0; const ids = hunParty(), L = [];
  for (const q of hunList()) if (ids.includes(q.id) && !hunRest(q) && !HU.hBusy(sim, q)) L.push({ pid: q.id, name: q.name, line: HU.hLine(q), rank: HU.hRank(q), lvl: HU.hLevel(q), tag: `[${HU.H_RANKS[HU.hRank(q)]}] ${q.name}` });
  return addHunters(act, L);
}
function hunterMenu() {
  const ids = hunParty(), all = hunList(), cnt = [0, 0, 0, 0, 0, 0]; for (const q of all) cnt[HU.hRank(q)]++;
  for (let i = ids.length - 1; i >= 0; i--) if (!all.some(q => q.id === ids[i])) ids.splice(i, 1);
  const rows = all.slice(0, 40).map(q => { const on = ids.includes(q.id), r = HU.hRank(q), L = HU.H_LINES[HU.hLine(q)], rest = hunRest(q);
    return { html: `<b style="color:${GATE_COLORS[r]}">${on ? "✔ " : ""}[${HU.H_RANKS[r]}] ${esc(q.name)} · ${L.name} ลว.${HU.hLv(q)}/${HU.hCap(r)}</b><span>เลเวลต่อสู้ ${HU.hLevel(q)} · ${L.sk.name}: ${L.sk.desc}${rest ? ` · <i style="color:#ff9a8a">บาดเจ็บ พักอีก ${rest} ชม.</i>` : ""}${HU.hBusy(sim, q) ? ` · <i style="color:#9fd0ff">ออกสำรวจ/พักฟื้น อีก ${Math.ceil((q.exU - sim.t) / 60)} ชม.</i>` : ""}</span>`, fn: () => { if (on) ids.splice(ids.indexOf(q.id), 1); else if (ids.length >= HU.HUN_PARTY) return toast(`ปาร์ตี้เต็ม ${HU.HUN_PARTY} คนแล้ว เอาคนออกก่อน`, "bad"); else ids.push(q.id); saveBag(); hunterMenu(); } }; });
  { const nat = sim.nations[me], stash = (nat.ms || []).reduce((x, n) => x + (n || 0), 0), exs = HU.exOf(sim, me), team = all.filter(q => ids.includes(q.id) && !HU.hBusy(sim, q) && !hunRest(q)), pow = team.reduce((x, q) => x + HU.hPow(q), 0);
    rows.unshift({ html: `<b>${nat.hauto ? "✔ " : ""}ส่งทีมอัตโนมัติ</b><span>ทุกชั่วโมงในเกม ฮันเตอร์ที่ว่างแรงสุด ${HU.HUN_PARTY} คนไปเคลียร์เกตที่โอกาสชนะ ${Math.round(HU.EX_AUTO_P * 100)}% ขึ้นไปเอง</span>`, fn: () => order({ type: "huntAuto", nation: me, on: !nat.hauto }, r => { toast(r.ok ? (r.on ? "เปิดส่งทีมอัตโนมัติ" : "ปิดส่งทีมอัตโนมัติ") : r.error, r.ok ? "good" : "bad"); hunterMenu(); }) });
    rows.unshift({ html: `<b>ส่งปาร์ตี้ไปเคลียร์เกตเอง</b><span>ปาร์ตี้ที่ว่าง ${team.length} คน · พลังรวม ${pow.toFixed(1)} · ใช้ ${HU.EX_TIME * 24} ชม. · กำลังสำรวจ ${exs.length} ทีม</span>`, off: !team.length, fn: () => { const P = peril(sim), busy = new Set((P.ex || []).map(e => e.gate));
      choose("เลือกเกตให้ทีมสำรวจ", "แพ้แล้วมีโอกาสบาดเจ็บ · ถ้าพลังไม่ถึง 60% ของที่เกตต้องการ มีโอกาสตายจริง · ชนะแล้วหินทั้งเกตเข้าคลังหินของเมือง", P.gates.filter(g => !busy.has(g.id)).sort((a, b) => a.rank - b.rank).map(g => ({ html: `<b style="color:${gCol(g)}">${gNm(g)} · ต้องการพลัง ${HU.exNeed(gFace(g))}</b><span>โอกาสสำเร็จ (ตามค่าที่วัดได้) ${Math.round(HU.exChance(pow, gFace(g)) * 100)}% · หิน ${gateLeft(sim, g)} ก้อน${pow < HU.exNeed(gFace(g)) * 0.6 ? " · <i style=\"color:#ff7a6a\">เสี่ยงตาย</i>" : ""}</span>`, fn: () => order({ type: "expedition", nation: me, gate: g.id, ids: team.map(q => q.id) }, r => { toast(r.ok ? `ทีมออกเดินทางแล้ว โอกาสสำเร็จ ${Math.round(r.chance * 100)}%` : r.error, r.ok ? "good" : "bad"); hunterMenu(); }) })), hunterMenu); } });
    if (stash) rows.unshift({ html: `<b>รับหินมานาจากคลังหิน (${stash} ก้อน)</b><span>${(nat.ms || []).map((n, r) => (n ? `${GATE_RANKS[r]} ${n}` : "")).filter(Boolean).join(" · ")} · เข้ากระเป๋าผู้กล้า</span>`, fn: () => order({ type: "stoneTake", nation: me }, r => { if (r.ok) { const M = stonesOf(); r.ms.forEach((n, k) => { M[k] += n; }); saveBag(); toast(`รับหินมานา ${r.ms.reduce((x, n) => x + n, 0)} ก้อน`, "good"); } else toast(r.error, "bad"); hunterMenu(); }) }); }
  if (act.cave) rows.unshift({ html: `<b>เรียกปาร์ตี้เข้ามาตอนนี้</b><span>อยู่ในเกตแล้ว ${huntersOut(act).length} คน</span>`, fn: () => { const n = hunJoin(); toast(n ? `ฮันเตอร์ ${n} คนเข้ามาแล้ว` : "ไม่มีฮันเตอร์ในปาร์ตี้ที่พร้อม", n ? "good" : "bad"); } });
  choose(`ฮันเตอร์ของเมือง · ปาร์ตี้ ${ids.length}/${HU.HUN_PARTY}`, `ประชาชนผู้ใหญ่ทุกคนคือฮันเตอร์ · ${cnt.map((n, r) => `${HU.H_RANKS[r]} ${n}`).join(" · ")} · แตะเพื่อเลือกเข้าปาร์ตี้ คนในปาร์ตี้ตามเข้าเกตเอง ปิดเกตแล้วได้ประสบการณ์ ล้มในเกตต้องพัก ${HU.HUN_REST} วัน`, rows.length ? rows : [{ html: "<b>ยังไม่มีผู้ใหญ่ในเมือง</b>", off: true }], () => {});
}
/* ---------- ทำเนียบทหาร: ทหารทุกตัวมีชื่อ นิสัย ขวัญ ตำแหน่ง อาวุธ (soldier.js) ---------- */
act.onSoul = () => saveBag();
function soldierList() {
  const p = act.hero, out = []; if (!p) return out;
  for (const u of act.army) out.push({ so: SOLD.soulOf(act.bag, u, p.nation), u, kind: u.kind, where: u.dead ? "ล้มอยู่" : u.in ? "อยู่ในร่าง" : act.allies.some(q => q.src === u) ? "ออกสนาม" : "รออยู่" });
  const nat = me >= 0 ? sim.nations[me] : null, n = Math.min(rallyCap(act.bag), Math.max(nat ? nat.troops || 0 : 0, troopsOut(act)));
  for (let i = 0; i < n; i++) out.push({ so: SOLD.rosterAt(act.bag, i, p.nation), ri: i, kind: "troop" + p.nation, where: act.allies.some(q => q.troop && q.ri === i) ? "ออกสนาม" : "อยู่ค่าย" });
  const ord = { general: 0, guard: 1, captain: 2, none: 3 }; return out.sort((a, b) => ord[a.so.rk] - ord[b.so.rk] || b.so.k - a.so.k);
}
const soDone = msg => { soRefresh(act); saveBag(); if (msg) toast(msg, "good"); };
function soldierOne(id) {
  const e = soldierList().find(q => q.so.id === id); if (!e) return soldierMenu(); const so = e.so, B = act.bag, w = SOLD.wpnOf(B, so), T = SOLD.TRAITS[so.tr], M = SOLD.mult(B, so, SOLD.hasGeneral(B, act.army)), items = [];
  items.push({ html: `<b>แต่งตั้งตำแหน่ง</b><span>ตอนนี้: ${SOLD.RANKS[so.rk].name} · ${SOLD.RANKS[so.rk].desc}</span>`, fn: () => choose(`แต่งตั้ง ${esc(so.nm)}`, "ได้ตำแหน่งแล้วขวัญขึ้น ถูกปลดเป็นพลทหารขวัญตก", SOLD.RANK_IDS.map(rk => ({ html: `<b>${so.rk === rk ? "✔ " : ""}${SOLD.RANKS[rk].name}</b><span>${SOLD.RANKS[rk].desc}</span>`, fn: () => { const why = SOLD.appoint(B, act.army, so, rk); if (why) toast(why, "bad"); else soDone(`${esc(so.nm)} เป็น${SOLD.RANKS[rk].name}แล้ว`); soldierOne(id); } })), () => soldierOne(id)) });
  { const ws = B.items.map((it, i) => ({ it, i })).filter(q => q.it.slot === "weapon");
    items.push({ html: `<b>ติดอาวุธ</b><span>${w ? `ถืออยู่: ${esc(w.name)} (ตี +${Math.round((w.atk || 0) * SOLD.WPN_K)})` : "ยังไม่มีอาวุธ"} · อาวุธในกระเป๋า ${ws.length} ชิ้น · ทหารได้ ${SOLD.WPN_K * 100}% ของพลังโจมตีอาวุธ</span>`, off: !ws.length, fn: () => choose(`ติดอาวุธให้ ${esc(so.nm)}`, "อาวุธเดิมของทหารจะกลับเข้ากระเป๋า · ทหารค่ายที่ตายจริง อาวุธหายไปด้วย", ws.map(q => ({ html: `<b>${esc(q.it.name)}</b><span>${GR.rankName ? GR.rankName(q.it.q) : ""} · พลังโจมตี ${q.it.atk || 0} → ทหารตี +${Math.round((q.it.atk || 0) * SOLD.WPN_K)}</span>`, fn: () => { const why = SOLD.arm(B, so, B.items.indexOf(q.it)); if (why) toast(why, "bad"); else soDone(`${esc(so.nm)} ถือ${q.it.name}แล้ว`); soldierOne(id); } })), () => soldierOne(id)) });
    if (w) items.push({ html: "<b>ถอดอาวุธ</b><span>คืนเข้ากระเป๋า</span>", fn: () => { const why = SOLD.disarm(B, so); if (why) toast(why, "bad"); else soDone("ถอดอาวุธแล้ว"); soldierOne(id); } }); }
  items.push({ html: "<b>ตั้งชื่อ</b><span>2 ถึง 18 ตัวอักษร</span>", fn: () => { const nm = window.prompt("ชื่อทหาร (2 ถึง 18 ตัวอักษร)", so.nm); if (nm) { const why = SOLD.rename(so, nm); if (why) toast(why, "bad"); else soDone("ตั้งชื่อแล้ว"); } soldierOne(id); } });
  if (e.u && (e.u.sum === "undead" || e.u.sum === "shadow")) { const th = e.u.sum === "undead" ? "ถอนอันเดด" : "ถอนเงา", cit = e.u.pid !== undefined;
    items.push({ html: `<b>${th}ตนนี้</b><span>${cit ? "เงาตนนี้เป็นประชาชนของเมือง ถอนจากตรงนี้ไม่ได้" : "ปล่อยให้สลายไป เอาคืนไม่ได้ · อาวุธที่ถืออยู่กลับเข้ากระเป๋า"}</span>`, off: cit, fn: () => choose(`${th} ${esc(so.nm)}?`, "สลายไปถาวร เอาคืนไม่ได้", [{ html: `<b>ยืนยัน${th}</b>`, fn: () => { if (SOLD.wpnOf(B, so)) SOLD.disarm(B, so, 99); const i = act.army.indexOf(e.u); if (i >= 0) act.army.splice(i, 1); for (let j = act.allies.length - 1; j >= 0; j--) if (act.allies[j].src === e.u) act.allies.splice(j, 1); SOLD.onFall(B, act.army, so, false); soDone(`${esc(so.nm)} สลายไปแล้ว`); soldierMenu(); } }], () => soldierOne(id)) }); }
  choose(`${esc(SOLD.title(so))} · ${(MONSTERS[e.kind] || {}).name || e.kind}`, `นิสัย${T.name} (${T.desc}) · ขวัญ ${so.mo}/100 ${SOLD.mood(so)} (ตีแรง ×${SOLD.moK(so).toFixed(2)}) · สังหาร ${so.k} · ${e.where} · รวมโบนัส: พลังชีวิต ×${M.hp.toFixed(2)} ตีแรง ×${M.dmg.toFixed(2)}${M.add ? ` +${Math.round(M.add)}` : ""} เร็ว ×${M.sp.toFixed(2)}`, items, soldierMenu);
}
function soldierMenu() {
  const all = soldierList(), B = act.bag, gen = all.find(q => q.so.rk === "general");
  choose(`ทำเนียบทหาร · ${all.length} นาย`, `ทหารทุกตัวมีชื่อ นิสัย และขวัญของตัวเอง · ฆ่าศัตรูแล้วขวัญขึ้น เพื่อนล้มแล้วขวัญตก · แต่งตั้งได้: แม่ทัพ 1 องครักษ์ 2 หัวหน้าหน่วย 3 · ${gen ? `แม่ทัพ: ${gen.so.nm} (ทหารทุกตัวตีแรง +5%)` : "ยังไม่มีแม่ทัพ"}${all.length > 60 ? " · แสดง 60 นายแรก" : ""}`,
    all.slice(0, 60).map(q => { const w = SOLD.wpnOf(B, q.so); return { html: `<b>${q.so.rk !== "none" ? "★ " : ""}${esc(SOLD.title(q.so))} · ${(MONSTERS[q.kind] || {}).name || q.kind}</b><span>นิสัย${SOLD.TRAITS[q.so.tr].name} · ขวัญ ${SOLD.mood(q.so)} · สังหาร ${q.so.k} · อาวุธ: ${w ? esc(w.name) : "ไม่มี"} · ${q.where}</span>`, fn: () => soldierOne(q.so.id) }; }), () => openHero("army"));
}
/* ---------- หินรูนบอส: สกิลพิเศษจากบอส (bossrune.js) · ภาพหิน = เอฟเฟกต์ pixelfx rune-stone อบเป็นรูป ---------- */
const runeImgs = new Map();
function runeImg(id) { let u = runeImgs.get(id);
  if (!u) { const o = { ...RUNE_FX.meta.options, sigil: BR.BR_IDS.indexOf(id), palette: BR.brRamp(BR.BRUNES[id].col) }, [w, h] = RUNE_FX.meta.size, [ox, oy] = RUNE_FX.meta.origin;
    u = paint(w, h, p => { p.place(ox, oy); RUNE_FX.drawBack(p, 0.8, o); RUNE_FX.draw(p, 0.8, o); }).toDataURL(); runeImgs.set(id, u); }
  return u; }
const runeHtml = (id, big) => `<img src="${runeImg(id)}" alt="" style="width:${big ? 66 : 44}px;height:${big ? 78 : 52}px;image-rendering:pixelated;float:left;margin:-2px 8px -2px 0">`;
const runeSlotted = () => { const L = LD.ldOf(HN.H(act.bag)); return L.u === "r" || L.s.some(s => s.includes("r")); };
act.onRuneDrop = (id, r) => { saveBag(); const D = BR.BRUNES[id]; toast(r === 1 ? `ได้หินรูนบอส "${D.name}" จาก${D.from}!${runeSlotted() ? "" : " ใส่ปุ่มได้ที่เมนู > ผจญภัย > หินรูนบอส"}` : `ได้หินรูน "${D.name}" ก้อนซ้ำ +1 (อัประดับหรือส่งให้เพื่อนได้)`, "good"); };
act.onRune = () => {};
function runeSlotPick() {                                                 // วางปุ่มหินรูนลงช่องสกิล
  const h = HN.H(act.bag), L = LD.ldOf(h), items = [];
  for (let s = 0; s < 2; s++) for (let i = 0; i < 4; i++) { const lb = refLabel(L.s[s][i], setCls(s)); items.push({ html: `<b>ชุด ${s + 1} ช่อง ${i + 1}</b><span>ตอนนี้: ${lb.name}</span>`, fn: () => { LD.setSlot(h, s, i, "r"); saveBag(); toast(`วางปุ่มหินรูนที่ชุด ${s + 1} ช่อง ${i + 1}`, "good"); runeMenu(); } }); }
  { const lb = refLabel(L.u, act.hero.cls); items.push({ html: `<b>ปุ่มอัลติ</b><span>ตอนนี้: ${lb.name}</span>`, fn: () => { LD.setUlt(h, "r"); saveBag(); toast("วางปุ่มหินรูนที่ปุ่มอัลติ", "good"); runeMenu(); } }); }
  choose("วางปุ่มหินรูนบอสลงช่องไหน", "สกิลเดิมในช่องนั้นจะถูกแทนที่ (ใส่กลับได้ที่เมนู > ปุ่ม)", items, runeMenu);
}
function runeOne(id) {
  const B = act.bag, b = BR.brOf(B), D = BR.BRUNES[id], L = BR.brLv(B, id), n = BR.brSpare(B, id), on = b.eq === id, items = [];
  items.push({ html: `<b>${on ? "ถอดหินก้อนนี้" : "ใส่หินก้อนนี้"}</b><span>${on ? "ปุ่มหินรูนจะว่าง" : b.eq ? `แทน "${BR.BRUNES[b.eq].name}" ที่ใส่อยู่ (ใส่ได้ทีละ 1 ก้อน)` : "ใส่ได้ทีละ 1 ก้อน"}</span>`, fn: () => { BR.brEquip(B, on ? null : id); act.brCd = Math.max(act.brCd || 0, on ? 0 : 5); saveBag(); toast(on ? "ถอดหินรูนแล้ว" : `ใส่หินรูน "${D.name}"`, "good"); if (!on && !runeSlotted()) return runeSlotPick(); runeMenu(); } });
  items.push({ html: `<b>อัประดับ ${L} → ${Math.min(BR.BR_MAX, L + 1)} · ใช้ก้อนซ้ำ 1 ก้อน</b><span>${L >= BR.BR_MAX ? "ระดับสูงสุดแล้ว" : `แรง ×${BR.brK(L).toFixed(2)} → ×${BR.brK(L + 1).toFixed(2)} · พัก ${BR.brCd(id, L).toFixed(1)} → ${BR.brCd(id, L + 1).toFixed(1)} วิ · มีก้อนซ้ำ ${n}`}</span>`, off: L >= BR.BR_MAX || n < 1, fn: () => { if (BR.brUp(B, id)) { saveBag(); toast(`"${D.name}" ขึ้นระดับ ${L + 1}`, "good"); } runeOne(id); } });
  items.push({ html: `<b>ส่งก้อนซ้ำให้เพื่อน</b><span>${net ? `มีก้อนซ้ำ ${n} ก้อน · ส่งได้เฉพาะก้อนซ้ำ ก้อนหลักอยู่กับเราเสมอ` : "ใช้ได้ตอนเล่นออนไลน์"}</span>`, off: n < 1 || !net || me < 0, fn: () => {
    choose(`ส่งหินรูน "${D.name}" ให้ใคร`, "หินจะไปรออยู่ในตู้หินรูนของชาตินั้น เจ้าของกดรับได้ที่เมนูหินรูนบอส", sim.nations.filter(o => o.id !== me).map(o => ({ html: `<b>${esc(o.name)}</b><span>${PATHS[o.path !== undefined ? o.path : o.id] ? PATHS[o.path !== undefined ? o.path : o.id].race : ""}</span>`, fn: () => { if (!BR.brGive(B, id)) return toast("ไม่มีก้อนซ้ำแล้ว", "bad"); saveBag(); order({ type: "runeGift", nation: me, target: o.id, id }, r => { if (r.ok) toast(`ส่งหินรูน "${D.name}" ให้${o.name}แล้ว`, "good"); else { BR.brRecv(B, id); saveBag(); toast(r.error, "bad"); } }); runeMenu(); } })), () => runeOne(id)); } });
  choose(`${D.name} · ระดับ ${L}/${BR.BR_MAX}`, `หินรูนของ${D.from} · ${D.desc} · มานา ${Math.round(D.mp * 100)}% ของมานาสูงสุด · พัก ${BR.brCd(id, L).toFixed(1)} วิ · แรง ×${BR.brK(L).toFixed(2)}`, items, runeMenu);
}
function runeMenu() {
  const B = act.bag, b = BR.brOf(B), have = BR.BR_IDS.filter(id => b.own[id]), mail = me >= 0 ? (sim.nations[me].rmail || []).length : 0, rows = [];
  if (mail) rows.push({ html: `<b>รับหินรูนที่เพื่อนส่งมา (${mail} ก้อน)</b><span>เข้ากระเป๋าจักรพรรดิร่างนี้</span>`, fn: () => order({ type: "runeTake", nation: me }, r => { if (r.ok) { for (const id of r.ids) BR.brRecv(B, id); saveBag(); toast(`รับหินรูน ${r.ids.length} ก้อน: ${r.ids.map(id => BR.BRUNES[id].name).join(", ")}`, "good"); } else toast(r.error, "bad"); runeMenu(); }) });
  if (b.eq && !runeSlotted()) rows.push({ html: `<b>วางปุ่มหินรูนลงช่องสกิล</b><span>ใส่หินแล้วแต่ยังไม่มีปุ่มบนจอ แตะเพื่อเลือกช่อง</span>`, fn: runeSlotPick });
  for (const id of BR.BR_IDS) { const D = BR.BRUNES[id], own = !!b.own[id], L = BR.brLv(B, id), n = BR.brSpare(B, id);
    rows.push(own ? { html: `${runeHtml(id)}<b style="color:${D.col}">${b.eq === id ? "✔ " : ""}${D.name} · ระดับ ${L}${n ? ` · ก้อนซ้ำ ${n}` : ""}</b><span>${D.from} · ${D.desc}</span>`, fn: () => runeOne(id) }
      : { html: `<b style="opacity:.6">??? · ${D.from}</b><span>${D.need ? `ฆ่าให้ครบ ${D.need} ตัว (ตอนนี้ ${BR.brKills(B, id)}/${D.need}) · มองไม่เห็นตัว ต้องมีประสาทสัมผัสเกิน 20 หรือใช้วงพลัง/คำรามเผยตัว` : "ฆ่าบอสตัวนี้ครั้งแรกได้หินรูนแน่นอน"}</span>`, off: true, fn: () => {} }); }
  choose(`หินรูนบอส · มี ${have.length}/${BR.BR_IDS.length} ก้อน`, `สกิลพิเศษจากบอส บอสละ 1 แบบ · ใส่ได้ทีละ 1 ก้อน · ฆ่าบอสครั้งแรกได้แน่นอน ครั้งต่อไปโอกาส ${Math.round(BR.BR_DROP * 100)}% ได้ก้อนซ้ำ · ก้อนซ้ำใช้อัประดับ (สูงสุด ${BR.BR_MAX}) หรือส่งให้เพื่อน · ใส่อยู่: ${b.eq ? BR.BRUNES[b.eq].name : "ไม่มี"}`, rows, () => openHero("adv"));
}
/* ---------- ร่างกาย: แขนขาหัก/ขาด ---------- */
act.fat = true;
act.onBody = r => { saveBag(); toast(r.lv === 2 ? `${BD.PARTS[r.part]}ขาด! ต้องใช้ยาคืนร่าง (ดรอปจากบอสเกต) หรือตายแล้วเกิดใหม่` : `${BD.PARTS[r.part]}หัก! รักษาด้วยเฝือกหรือฮีลเลอร์ในเมนูร่างกาย`, "bad"); };
function useSplint() {                             // ใช้เฝือกจากสต๊อก 1 ชิ้น รักษาส่วนที่หักทั้งหมด ใช้ได้ทุกที่รวมถึงกลางการต่อสู้
  const B = act.bag, b = BD.bodyOf(B); if (!BD.PART_IDS.some(k => b[k] === 1)) return toast("ไม่มีกระดูกหัก", "bad");
  if (!(B.sp > 0)) {                               // ไม่มีในสต๊อก: ซื้อแล้วใส่ให้ทันทีในปุ่มเดียว
    const cost = BD.BODY.splint * PR.feeK(B); if (B.gold < cost) return toast(`ทองไม่พอซื้อเฝือก ต้องใช้ ${nf(cost)} ทอง`, "bad");
    B.gold -= cost; BD.splint(B); saveBag(); sfx("coin"); return toast(`ซื้อเฝือกและใส่แล้ว −${nf(cost)} ทอง กระดูกกลับมาใช้ได้`, "good");
  }
  B.sp--; BD.splint(B); saveBag(); toast(`ใส่เฝือกแล้ว กระดูกกลับมาใช้ได้ (เหลือ ${B.sp})`, "good");
}
function bodyMenu() {
  const B = act.bag, b = BD.bodyOf(B), cost = BD.BODY.splint * PR.feeK(B), broke = BD.PART_IDS.filter(k => b[k] === 1).length, cut = BD.PART_IDS.filter(k => b[k] === 2).length;
  const doc = me >= 0 && sim.people.some(q => q.nation === me && !q.controlled && HU.isHunter(sim, q) && HU.hLine(q) === "healer");
  const limb = k => `<div class="limb s${b[k]}${b.hand === k ? " hand" : ""}"><small>${BD.PARTS[k]}${b.hand === k ? " · ถืออาวุธ" : ""}</small><b>${BD.ST_TH[b[k]]}</b></div>`;
  const fig = `<div class="limbs">${["la", "ra", "ll", "rl"].map(limb).join("")}</div><p>เฝือก ${B.sp || 0} ชิ้น (ซื้อเพิ่มที่ร้าน) · ยาคืนร่าง ${B.rg || 0} ขวด${doc ? " · เมืองมีฮีลเลอร์" : ""}</p>`;
  const L = [];
  if (broke) L.push({ html: `<b>รักษากระดูกหัก${B.sp > 0 ? "" : ` · ${nf(cost)} ทอง`}</b><span>${B.sp > 0 ? "ใช้เฝือก 1 ชิ้น" : "ซื้อเฝือกแล้วใส่ทันที"} · หายทุกส่วนที่หัก</span>`, off: !(B.sp > 0) && B.gold < cost, cls: "go", fn: () => { useSplint(); bodyMenu(); } });
  if (broke && doc && !act.cave) L.push({ html: "<b>ให้ฮีลเลอร์ของเมืองรักษา · ฟรี</b><span>หายทุกส่วนที่หัก</span>", fn: () => { BD.splint(B); saveBag(); toast("ฮีลเลอร์รักษากระดูกให้แล้ว", "good"); bodyMenu(); } });
  if (cut) L.push({ html: `<b>ใช้ยาคืนร่าง</b><span>มี ${B.rg || 0} ขวด · ต่อส่วนที่ขาด 1 ส่วน</span>`, off: !(B.rg > 0), cls: B.rg > 0 ? "go" : "", fn: () => { const k = BD.regrow(B); saveBag(); toast(k ? `${BD.PARTS[k]}งอกคืนแล้ว` : "ใช้ไม่ได้", k ? "good" : "bad"); bodyMenu(); } });
  L.push({ html: `<b>สลับมือถืออาวุธ</b><span>ตอนนี้ ${BD.PARTS[b.hand]}</span>`, fn: () => { BD.swapHand(B); saveBag(); toast(`ถืออาวุธด้วย${BD.PARTS[b.hand]}`, BD.armOK(B) ? "good" : "bad"); bodyMenu(); } });
  choose("ร่างกาย", `โดนตีครั้งเดียวเกิน ${BD.BODY.breakHit * 100}% ของเลือด = หัก · ส่วนที่หักโดนซ้ำเกิน ${BD.BODY.cutHit * 100}% = ขาด · แขนที่ถืออาวุธเสีย = ตีไม่ได้ · ขาหัก = แดชและวิ่งไม่ได้ · ขาขาด = เดินไม่ได้ · ตายแล้วเกิดใหม่ร่างกายครบ · ยาคืนร่างดรอปจากบอสเกต ${Math.round(BD.BODY.potP * 100)}%`, L, () => {}, fig);
}
act.onHunter = u => { hunHurt()[u.pid] = sim.t + HU.HUN_REST * CFG.DAY; saveBag(); toast(`${u.name} บาดเจ็บถอนตัวจากเกต ต้องพัก ${HU.HUN_REST} วัน`, "bad"); };
act.onMiner = u => { toast(`${u.name} ถูกสัตว์ประหลาดฆ่าในเกต${u.carry ? ` · หินที่ถืออยู่ ${u.carry} ก้อนหายไป` : ""}`, "bad"); if (me >= 0) order({ type: "minerLoss", nation: me, pid: u.pid }, () => {}); };
function oreBar() {                                  // ปุ่มขุดหิน: อยู่ใต้ปุ่มออกจากเกต · ส่งหินที่ขุดได้เข้าบัญชีทุกวินาที
  const b = $("mine"), O = act.hero && act.cave && act.cave.ore, c = $("cave");
  if (!O) { if (b.style.display !== "none") b.style.display = "none"; return; }
  const now = performance.now(); if (O.pend >= 1 && now - oreAt > 1000) { oreAt = now; const n = O.pend; O.pend = 0; act.onOre(act.cave.inst, n); }
  const left = O.nodes.reduce((x, q) => x + q.n, 0), cit = minersOut(act), carry = cit.reduce((x, u) => x + (u.carry || 0), 0);
  if (left <= 0 && !carry && !(O.pend >= 1)) { if (b.style.display !== "none") b.style.display = "none"; return; }      // หินหมดแล้ว: ซ่อน (เดิมค้างเป็นกล่องถูกตัดครึ่งใต้ปุ่มออก)
  const sm = innerHeight <= 430, t = sm ? `⛏ ${act.mining ? "ขุดอยู่… " : ""}ได้ ${O.got + O.pend} · เหลือ ${left}` : `${act.mining ? "กำลังขุด… " : ""}ขุดหิน${GATE_RANKS[O.rank]} · ได้ ${O.got + O.pend}${carry ? ` (+${carry} ประชาชนถือ)` : ""} · เหลือ ${left}${act.mineOrd ? ` · ทหาร: ${act.mineOrd === "mine" ? "ขุด" : "คุ้มกัน"}` : ""}${cit.length ? ` · ประชาชน ${cit.length}` : ""}`;
  if (b._t !== t) { b._t = t; b.textContent = t; }
  const top = c.offsetTop + c.offsetHeight + 4 + "px", k = `${top}|${c.offsetLeft}|${c.offsetWidth}`; if (b._k !== k || b.style.display !== "block") { b._k = k; b.style.display = "block"; b.style.top = top; b.style.left = c.offsetLeft + "px"; b.style.width = (sm ? c.offsetWidth : Math.max(150, c.offsetWidth)) + "px"; }
}
function mineMenu() {
  const O = act.cave && act.cave.ore; if (!O || !act.hero) return;
  const sol = act.allies.filter(u => !u.miner && !u.decoy).length, cit = minersOut(act), free = GATE_CIT_MAX - cit.length, setM = (k, msg) => () => { act.mineOrd = k; toast(msg, "good"); };
  choose(`หินมานา${GATE_RANKS[O.rank]} · ก้อนละ ${stonePrice(O.rank)} ทอง`, `ยืนนิ่งข้างแร่ = ขุดเอง · ทหารขุดเร็ว ${Math.round(GATE_MINE_SOL * 100)}% ของเรา · ประชาชน ${Math.round(GATE_MINE_CIT * 100)}% และถูกมอนฆ่าได้ (ตายจริง หินที่ถือหาย)`, [
    { html: `<b>${act.mineOrd === "mine" ? "✔ " : ""}สั่งทหาร: ขุด</b><span>ทหาร ${sol} หน่วยไปขุดแร่ใกล้เรา ไม่สู้</span>`, off: !sol, fn: setM("mine", "ทหารไปขุดหิน") },
    { html: `<b>${act.mineOrd === "guard" ? "✔ " : ""}สั่งทหาร: คุ้มกันคนขุด</b><span>ล้อมกลุ่มประชาชนที่ขุดอยู่ ตีมอนที่เข้าใกล้</span>`, off: !sol, fn: setM("guard", "ทหารคุ้มกันคนขุด") },
    { html: `<b>${!act.mineOrd ? "✔ " : ""}สั่งทหาร: สู้ตามปกติ</b>`, off: !sol, fn: setM(null, "ทหารกลับมาสู้ตามคำสั่งเดิม") },
    { html: `<b>ส่งประชาชนเข้ามาขุด</b><span>ตอนนี้ ${cit.length}/${GATE_CIT_MAX} คน · ส่งเพิ่มได้ ${free}</span>`, off: free <= 0, fn: () => {
      const used = new Set(act.allies.filter(u => u.miner).map(u => u.pid)), L = sim.people.filter(q => q.alive && q.nation === me && !q.controlled && !q.child && !used.has(q.id)).slice(0, free).map(q => ({ pid: q.id, name: q.name }));
      const n = addMiners(act, L, GATE_CIT_HP); toast(n ? `ประชาชน ${n} คนเข้ามาขุดแล้ว · คุ้มกันให้ดี` : "ไม่มีประชาชนว่างให้ส่ง", n ? "good" : "bad"); } },
    { html: `<b>เรียกประชาชนกลับ</b><span>หินที่ถืออยู่เข้ากระเป๋าเรา</span>`, off: !cit.length, fn: () => { const c = minersHome(act); toast(`ประชาชนกลับเมืองแล้ว · ได้หิน ${c} ก้อน`, "good"); } },
  ], () => {});
}
function stoneMenu() {                               // ขายหินมานา (ทองเข้ากระเป๋าผู้กล้า)
  const M = stonesOf(), rows = [];
  for (let r = 0; r < 6; r++) if (M[r] > 0) { const pr = stonePrice(r); rows.push({ html: `<b style="color:${GATE_COLORS[r]}">หินมานา${GATE_RANKS[r]} × ${M[r]}</b><span>ขายทั้งหมดได้ ${(M[r] * pr).toLocaleString()} ทอง (ก้อนละ ${pr.toLocaleString()})</span>`, fn: () => choose(`ขายหินมานา${GATE_RANKS[r]}`, `มี ${M[r]} ก้อน · ก้อนละ ${pr.toLocaleString()} ทอง`, [1, 10, 100, M[r]].filter((n, i, A) => n <= M[r] && A.indexOf(n) === i).map(n => ({ html: `<b>ขาย ${n} ก้อน</b><span>ได้ ${(n * pr).toLocaleString()} ทอง</span>`, fn: () => { if (M[r] < n) return; M[r] -= n; act.bag.gold += n * pr; saveBag(); sfx("coin"); toast(`ขายหินมานา${GATE_RANKS[r]} ${n} ก้อน ได้ทอง ${(n * pr).toLocaleString()}`, "good"); stoneMenu(); } })), () => stoneMenu()) }); }
  const P = PTS.partsOf(act.bag), CR = PTS.coresOf(act.bag), np = Object.values(P).reduce((x, v) => x + v, 0), nc = CR.reduce((x, v) => x + v, 0);
  choose("หินมานาและคราฟ", `หินมานาขุดจากแร่ในเกต · ชิ้นส่วนได้จากมอนในเกต (ตัวธรรมดา ${Math.round(PTS.PART_P * 100)}% ตัวหัวหน้า ${Math.round(PTS.PART_ELITE * 100)}%) · แก่นจ้าวเกตได้จากบอสเกต`, [
    { html: `<b>คราฟอุปกรณ์</b><span>อาวุธ เกราะ เครื่องประดับ แรงค์ E–S · เลเวลของตามผู้กล้า</span>`, fn: () => craftGear() },
    { html: `<b>ปรุงยา ตำรา และของเข้าคลังเมือง</b><span>ใช้ชิ้นส่วนสายเวทและสายเมือง</span>`, fn: () => craftMisc() },
    { html: `<b>ชิ้นส่วนที่มี ${np} ชิ้น · แก่นจ้าวเกต ${nc}</b><span>${Object.keys(PTS.LINES).map(l => `${PTS.LINES[l]} ${PTS.lineHave(act.bag, l)}`).join(" · ")}</span>`, fn: () => partList() },
    ...rows], () => {});
}
function partList() {
  const P = PTS.partsOf(act.bag), CR = PTS.coresOf(act.bag), rows = [];
  for (let r = 0; r < 6; r++) if (CR[r] > 0) rows.push({ html: `<b style="color:${GATE_COLORS[r]}">แก่นจ้าวเกต${GATE_RANKS[r]} × ${CR[r]}</b><span>ใช้คราฟอุปกรณ์แรงค์ ${GATE_RANKS[r]} ชิ้นละ 1</span>`, off: true, fn: () => {} });
  for (const l of Object.keys(PTS.LINES)) for (const k of Object.keys(P).filter(k => PTS.partOf(k)[0] === l).sort((x, y) => P[y] - P[x])) rows.push({ html: `<b>${PTS.partOf(k)[1]} × ${P[k]}</b><span>สาย${PTS.LINES[l]} · จาก${MONSTERS[k] ? MONSTERS[k].name : k}</span>`, off: true, fn: () => {} });
  choose("ชิ้นส่วนที่มี", rows.length ? "มอนแต่ละชนิดดรอปชิ้นส่วนของตัวเอง ชิ้นส่วนในสายเดียวกันใช้แทนกันได้" : "ยังไม่มีชิ้นส่วน · ล่ามอนในเกต", rows.length ? rows : [{ html: "<b>กลับ</b>", fn: () => stoneMenu() }], () => stoneMenu());
}
function craftGear() {
  choose("คราฟอุปกรณ์", "เลือกสาย", Object.keys(PTS.GEAR_LINES).map(l => ({ html: `<b>${PTS.LINES[l]}</b><span>มีชิ้นส่วนสายนี้ ${PTS.lineHave(act.bag, l)} ชิ้น · ทำได้: ${PTS.GEAR_LINES[l].map(t => GR.TYPES[t].name).join(" ")}</span>`, fn: () =>
    choose(`คราฟ${PTS.LINES[l]}`, "เลือกแรงค์", GATE_RANKS.map((rk, r) => { const R = PTS.gearRecipe(l, r), no = PTS.lack(act.bag, R); return { off: !!no, html: `<b style="color:${GATE_COLORS[r]}">แรงค์ ${rk}</b><span>${PTS.costText(R)}${no ? ` · ขาด: ${no}` : " · ทำได้"}</span>`, fn: () =>
      choose(`คราฟ${PTS.LINES[l]}แรงค์ ${rk}`, PTS.costText(R), PTS.GEAR_LINES[l].map(ty => ({ html: `<b>${GR.TYPES[ty].name}</b>`, fn: () => {
        if (act.bag.items.length >= 30) return toast("กระเป๋าเต็ม (30 ชิ้น) ขายของที่ไม่ใช้ก่อน", "bad"); if (!PTS.pay(act.bag, R)) return toast("ของไม่พอ", "bad");
        const it = GR.makeGear(Math.random, Date.now() % 1e9, ty, r, BL.craftLvl(GATE_T[r].lv[0], act.hero ? act.hero.lvl : 1)); act.bag.items.push(it); saveBag(); sfx("build"); toast(`คราฟ${it.name} (แรงค์ ${rk} เลเวล ${it.lvl}) สำเร็จ อยู่ในกระเป๋า`, "good"); craftGear(); } })), () => craftGear()) }; }), () => craftGear()) })), () => stoneMenu());
}
function craftMisc() {
  choose("ปรุงยา ตำรา และของเข้าคลังเมือง", "", PTS.MISC.map(R => { const no = PTS.lack(act.bag, R); return { off: !!no, html: `<b>${R.name}</b><span>${PTS.costText(R)}${no ? ` · ขาด: ${no}` : " · ทำได้"}</span>`, fn: () => {
    const g = R.give, done = () => { saveBag(); sfx("build"); toast(`ได้${R.name}`, "good"); craftMisc(); };
    if (g.iron || g.ess) { if (me < 0) return; return order({ type: "loot", nation: me, iron: g.iron || 0, ess: g.ess || 0 }, x => { if (!x.ok) return toast(x.error, "bad"); PTS.pay(act.bag, R); done(); }); }
    if (!PTS.pay(act.bag, R)) return toast("ของไม่พอ", "bad");
    if (g.mpots) act.bag.mpots = (act.bag.mpots || 0) + g.mpots; if (g.potions) act.bag.potions += g.potions; if (g.spb) { const h = HN.H(act.bag); h.spb = (h.spb || 0) + g.spb; }
    done(); } }; }), () => stoneMenu());
}
function partyAsk(tag, key, solo) {                 // ออนไลน์: เกตเดียวกัน = ห้องเดียวกันเสมอ (เดิมให้เลือกเข้าคนเดียว เพื่อนเลยไปอยู่คนละที่ และหัวหน้าที่ตายกลับเข้าห้องตัวเองไม่ได้)
  if (!net) return solo();
  const had = runs(sim).find(r => !r.done && r.tag === tag && r.key === key);
  order({ type: "runOpen", nation: me, tag, key }, x => {
    if (!x || !x.ok) { toast((x && x.error) || "เข้าปาร์ตี้ไม่สำเร็จ", "bad"); return; }
    if (!act.hero || act.cave) return; party.pend = party.unack = 0; party.last = null; party.drv = 0;
    const g = peril(sim).gates.find(g => g.id === key); if (!g) return; enterGate(g, x.id);
    toast(had ? "เข้าห้องเดียวกับเพื่อนในเกตนี้แล้ว" : "เข้าเกตแล้ว · เพื่อนที่เข้าเกตนี้จะมาอยู่ห้องเดียวกันเอง", "good");
  });
}
function partyPick() { const rs = openRuns().filter(r => !r.members.includes(me) || !act.cave); if (!rs.length) return toast("ตอนนี้ไม่มีปาร์ตี้เปิดอยู่"); choose("ร่วมปาร์ตี้", "เข้าไปช่วยเพื่อนตีบอสได้จากทุกที่ ออกจากถ้ำแล้วกลับมายืนที่เดิม", rs.map(r => ({ html: `<b>${sim.nations[r.leader].name} · ${runName(r)}</b><span>${r.members.length} คน</span>`, fn: () => joinRun(r) })), () => {}); }
/* ---------- ปาร์ตี้เรดบอสโลก (บนแผนที่): จับกลุ่มผู้เล่นจริงกลุ่มละ 4 คน อันดับนับดาเมจรวม ---------- */
const wbNow = () => sim.beasts.find(b => b.world && b.dg === undefined && !b.gone && !b.gate) || null;
const unitName = u => u.ms.length > 1 ? `ปาร์ตี้${sim.nations[u.lead].name}` : sim.nations[u.lead].name;
function heroHpOf(n) {                               // เลือดของร่างที่ผู้เล่นคนนั้นสิงอยู่ (ของเราอ่านจากเครื่อง ของเพื่อนจากสถานะที่ส่งมา)
  if (n === me && act.hero) return Math.round(act.hero.hp / Math.max(1, maxHp(act, act.hero)) * 100);
  const q = sim.people.find(o => o.nation === n && o.controlled && o.alive && o.rh); return q && q.rh.max ? Math.round(q.rh.hp / q.rh.max * 100) : null;
}
function wbPartyMenu() {
  const wb = wbNow(); if (!wb) return toast("ตอนนี้ไม่มีบอสโลก");
  const mine = ptyOf(wb, me), P = wb.pty || [], done = msg => r => { toast(r.ok ? msg : r.error, r.ok ? "good" : "bad"); if (r.ok) setTimeout(wbPartyMenu, 50); };
  const who = n => { const h = heroHpOf(n); return `${esc(sim.nations[n].name)}${h === null ? "" : ` ❤${h}%`} · ดาเมจ ${Math.round(wb.hit[n] || 0)}`; };
  const rows = [];
  if (mine) {
    rows.push({ html: `<b>ปาร์ตี้ของเรา ${mine.length}/${WB_PTY} คน · ดาเมจรวม ${Math.round(mine.reduce((t, n) => t + (wb.hit[n] || 0), 0))}</b><span>${mine.map((n, i) => (i ? "" : "👑 ") + who(n)).join("<br>")}</span>`, off: true });
    if (mine[0] === me) for (const n of mine.slice(1)) rows.push({ html: `<b>เชิญ ${esc(sim.nations[n].name)} ออก</b><span>หัวหน้าปาร์ตี้เท่านั้น</span>`, fn: () => order({ type: "wbParty", nation: me, op: "kick", who: n }, done("เชิญออกแล้ว")) });
    rows.push({ html: `<b>ออกจากปาร์ตี้</b><span>ดาเมจที่ตีไปแล้วยังเป็นของเรา แต่จะนับอันดับแยก</span>`, fn: () => order({ type: "wbParty", nation: me, op: "leave" }, done("ออกจากปาร์ตี้แล้ว")) });
  } else rows.push({ html: `<b>ตั้งปาร์ตี้เรด</b><span>ผู้เล่นอื่นกดเข้าร่วมได้ สูงสุด ${WB_PTY} คน</span>`, fn: () => order({ type: "wbParty", nation: me, op: "make" }, done("ตั้งปาร์ตี้แล้ว รอเพื่อนกดเข้าร่วม")) });
  for (const g of P) if (g !== mine) rows.push({ html: `<b>เข้าร่วมปาร์ตี้${esc(sim.nations[g[0]].name)} (${g.length}/${WB_PTY})</b><span>${g.map(who).join("<br>")}</span>`, off: g.length >= WB_PTY, fn: () => order({ type: "wbParty", nation: me, op: "join", lead: g[0] }, done("เข้าร่วมปาร์ตี้แล้ว")) });
  choose("ปาร์ตี้เรดบอสโลก", `จับกลุ่มกับผู้เล่นอื่นได้กลุ่มละ ${WB_PTY} คน · อันดับ อัญมณี บารมี นับดาเมจรวมทั้งปาร์ตี้ (สมบัติเอกให้คนที่ตีมากสุดของปาร์ตี้อันดับ 1) · ทองตามดาเมจของตัวเอง · ต้องตีเองอย่างน้อย 1% ถึงได้รางวัล · ได้ออร่าของเพื่อนในปาร์ตี้เมื่ออยู่ใกล้`, rows);
}
function partyTick(now) {                           // ทุกเฟรมในโหมดผู้กล้า
  const el = $("bParty"), box = $("raid"), C = act.cave, rid = C && C.inst && C.inst.run, run = rid ? runs(sim).find(r => r.id === rid) : null;
  const open = !C && act.hero ? openRuns().filter(r => r.leader !== me || !r.members.includes(me)) : [];
  el.style.display = open.length ? "block" : "none"; if (open.length && el._n !== open.length) { el._n = open.length; el.innerHTML = `${ic("people", 26)}<b class="bd">${open.length}</b>`; }
  let text = "", wbTap = false; if (!rid) { party.drv = 0; mobOwn.rid = 0; mobOwn.own.clear(); mobOwn.out = []; }      // ออกจากห้อง/ตาย: เลิกคุมบอส กลับเข้ามาใหม่ต้องตามคนที่คุมอยู่
  if (rid && C.inst.tag === "event") {               // บอสโลก: เลือดจริงอยู่ที่เซิร์ฟเวอร์ ตัวในเครื่องห้ามตายเอง · ห้องหายเกิน 4 วินาที = พาออก
    const bm = act.monsters.find(q => q.inst); if (bm) bm.lock = run && run.done ? 0 : 1;
    if (!run) { party.miss = (party.miss || 0) + 1; if (party.miss > 240) { party.miss = 0; party.last = null; party.pend = party.unack = 0; leaveCave(act); toast("ห้องบอสโลกปิดแล้ว เข้าใหม่ได้จากเมนูผจญภัย", "bad"); return; } } else party.miss = 0;
  }
  if (run) {
    if (!run.done && sim.t - run.at > 60 && now - (party.ka || 0) > 5000) { party.ka = now; order({ type: "runHit", nation: me, id: rid, dmg: 0 }, () => {}); }      // ยังอยู่ในห้อง: ต่ออายุห้อง (เดิมไม่มีใครตีอะไร 4 ชม.เกม ห้องหาย เพื่อนที่ตายกลับเข้ามาเจอบอสเลือดเต็มคนละห้อง)
    const m = act.monsters.find(q => q.inst);
    if (m) {
      if (m.hp > 0) bossFollow(rid, m);
      const ev = run.tag === "event";
      const base = Math.round(m.base || C.inst.boss.hp), max = run.tag === "event" ? EVENT_HP : Math.round(base * partyHp(run.members.length));   // เลือดตั้งต้นตามเลเวลด่าน (เดิมใช้ค่าดิบ บอสปาร์ตี้เลยบางกว่าตอนลงคนเดียว)
      if (party.last !== null && m.hp < party.last) party.pend += party.last - m.hp; if (ev) party.pend = Math.min(EVENT_HIT * 2, party.pend);   // ดาเมจเกินที่ส่งทันถือว่าเสียเปล่า เลือดในจอจึงตรงกับเซิร์ฟเวอร์
      m.max = max; m.hp = Math.max(run.done ? 0 : 1, max - run.dmg - party.unack - party.pend);
      if (run.done || max - run.dmg - party.unack - (ev ? 0 : party.pend) <= (ev ? max * 0.0005 : 0)) { party.last = null; if (!run.done) order({ type: "runHit", nation: me, id: rid, dmg: Math.round(party.pend) }, () => {}); party.pend = 0; finish(act, m); }
      else party.last = m.hp;
      if (party.pend >= 1 && now - party.at > 300) { const d = Math.min(ev ? EVENT_HIT : 1e9, Math.round(party.pend)); party.at = now; party.pend -= d; party.unack += d; order({ type: "runHit", nation: me, id: rid, dmg: d }, () => { party.unack = Math.max(0, party.unack - d); }); }
    }
    if (!run.done) { mobSync(run, rid, now); mobDrive(rid); }
    text = `ปาร์ตี้ ${run.members.length} คน · ` + run.members.map(k => `${sim.nations[k].name} ${Math.round(run.by[k] || 0)}`).join(" · ");
    if (run.tag === "raid" && act.hero) {            // เรด: ผนึก แท็งก์ ฮีล
      act.raidSeal = run.members.length < RAID_MIN;
      const tk = run.tank !== undefined && run.tankT > sim.t && run.tank !== me ? sim.people.find(q => q.controlled && q.alive && q.nation === run.tank && q.rh && q.rh.cv && q.rh.cv[0] === rid) : null;
      act.raidTank = tk ? { x: tk.rh.cv[1], y: tk.rh.cv[2] } : null;
      if (party.hl === undefined) party.hl = run.hl || 0;
      if ((run.hl || 0) > party.hl) { const k = Math.min(3, run.hl - party.hl), mh = maxHp(act, act.hero), g = Math.round(mh * 0.2 * k); party.hl = run.hl; if (run.hlBy !== me) { act.hero.hp = Math.min(mh, act.hero.hp + g); toast(`${sim.nations[run.hlBy] ? sim.nations[run.hlBy].name : "เพื่อน"}รักษาทั้งทีม +${g}`, "good"); } }
      text = (act.raidSeal ? `เรด: ผนึกอยู่ ขาดอีก ${RAID_MIN - run.members.length} คน · ` : run.tank !== undefined && run.tankT > sim.t ? `แท็งก์: ${sim.nations[run.tank].name} · ` : "") + text;
    }
  } else if (!C && act.hero) {                      // เรดบอสโลก: อันดับสด ๆ เมื่ออยู่ใกล้
    const wb = sim.beasts.find(b => b.world && b.dg === undefined && !b.gone && !b.gate && Math.hypot(b.x - act.hero.x, b.y - act.hero.y) < 30);
    if (wb) { const rk = raidUnits(wb), mine = ptyOf(wb, me); text = `เรดบอสโลก ${Math.ceil(wb.hp / wb.max * 100)}%` + (rk.length ? " · " + rk.slice(0, 4).map((u, i) => `${i + 1}.${unitName(u)} ${Math.round(u.d)}`).join(" · ") : " · ยังไม่มีใครตี");
      text += mine ? `\nปาร์ตี้: ${mine.map(n => { const h = heroHpOf(n); return `${sim.nations[n].name}${h === null ? "" : ` ❤${h}%`}`; }).join(" · ")} · แตะเพื่อจัดการ` : (wb.pty && wb.pty.length ? `\nมีปาร์ตี้เรด ${wb.pty.length} ทีม · แตะเพื่อเข้าร่วมหรือตั้งปาร์ตี้` : "\nแตะเพื่อตั้งปาร์ตี้เรด");
      if (!box._wb) { box._wb = 1; box.addEventListener("click", () => { if (!act.cave && wbNow() && act.hero && Math.hypot(wbNow().x - act.hero.x, wbNow().y - act.hero.y) < 30) wbPartyMenu(); }); }
      wbTap = true; }
  }
  if (!text && !C) text = cwText();
  if (box._tap !== wbTap) { box._tap = wbTap; box.style.pointerEvents = wbTap ? "auto" : ""; box.style.cursor = wbTap ? "pointer" : ""; box.style.whiteSpace = wbTap ? "pre-line" : ""; }   // แถบเรดบอสโลกแตะเปิดเมนูปาร์ตี้ได้
  if (run && run.members.length < 2 && run.tag !== "event" && run.tag !== "raid") text = "";      // ลงคนเดียว: ไม่ต้องมีแถบปาร์ตี้ (เดิมทับแถวทองของการ์ดสถานะ)
  box.style.display = text ? "block" : "none"; if (text && box.textContent !== text) box.textContent = text;
  if (text && (box._n = (box._n || 0) + 1) % 20 === 1) {      // วางข้างขวาของการ์ดสถานะ ระหว่างการ์ดกับปุ่มออกจากถ้ำ · จอแคบ: ใต้การ์ด
    const st = $("stage").getBoundingClientRect(), H = $("hud").getBoundingClientRect(), cv = $("cave").getBoundingClientRect(), l = Math.round(H.right - st.left + 6), w = Math.round((cv.width ? cv.left : st.right - 150) - st.left - 6 - l);
    if (w >= 130) { box.style.left = l + "px"; box.style.top = "8px"; box.style.right = "auto"; box.style.width = w + "px"; }
    else { box.style.left = "58px"; box.style.top = Math.round(H.bottom - st.top + 4) + "px"; box.style.right = "8px"; box.style.width = "auto"; }
  }
}
const metHere = h => meteors(sim).list.find(m => m.by < 0 && Math.hypot(m.x + 0.5 - h.x, m.y + 0.5 - h.y) < MET.reach) || null;
// เมนูศิลาเดินทาง: กลับเมืองหลวง หรือไปศิลาที่ค้นพบแล้ว (เรียงใกล้ไปไกล)
function wsMenu() {
  const h = act.hero; if (!h) return; const here = wsNear(world, h.x, h.y, WS_USE), seen = new Set(HN.H(act.bag).ws || []), N = me >= 0 ? sim.nations[me] : null;
  const go = to => { const r = wsWarp(act, world, to, act.now); if (r !== true) return toast(r, "bad"); sfx("skill"); toast(to.id ? `วาร์ปไป${to.name}แล้ว` : "วาร์ปกลับเมืองหลวงแล้ว"); };
  const items = []; if (N && !N.dormant) items.push({ html: `<b>${ic("home", 20)} กลับเมืองหลวง</b><span>${N.name}</span>`, fn: () => go({ id: 0, name: N.name, x: N.cx, y: N.cy + 2 }) });
  for (const w of waystones(world).filter(w => seen.has(w.id) && w !== here).sort((p, q) => Math.hypot(p.x - h.x, p.y - h.y) - Math.hypot(q.x - h.x, q.y - h.y)))
    items.push({ html: `<b>${w.name}</b><span>ห่าง ${Math.round(Math.hypot(w.x - h.x, w.y - h.y))} ช่อง</span>`, fn: () => go(w) });
  const all = waystones(world).length;
  choose(`${here ? here.name : "ศิลาเดินทาง"} · ค้นพบ ${seen.size}/${all}`, items.length > 1 || !N ? "เลือกปลายทาง · พวกพ้องตามไปด้วย · พัก 30 วินาที · มีมอนหรือผู้เล่นศัตรูใกล้วาร์ปไม่ได้" : "ยังไม่ค้นพบศิลาอื่น เดินสำรวจให้เจอศิลาก่อน (มีจุดบนแผนที่ย่อ)", items);
}
let claiming = false; const e_cave_text = () => document.getElementById("cave").textContent || "";
function caveUi() {
  const e = $("cave"), h = act.hero; let t = "";
  if (me >= 0) {
    const nat = sim.nations[me];
    if (nat.inbox && nat.inbox.length && !claiming) { claiming = true; order({ type: "claim", nation: me }, r => { claiming = false; if (r.ok && r.items && r.items.length) { for (const it of r.items) act.bag.items.push(it); saveBag(); toast(`ได้รับของเข้ากระเป๋า: ${r.items.map(it => it.name).join(" · ")}`, "good"); } }); }
  }
  if (h && !act.cave) { const w = wsNear(world, h.x, h.y, WS_FIND), H = HN.H(act.bag); if (w && !(H.ws || (H.ws = [])).includes(w.id)) { H.ws.push(w.id); saveBag(); toast(`ค้นพบ${w.name} · วาร์ปมาที่นี่ได้จากศิลาเดินทางทุกแท่น`, "good"); sfx("skill"); } }
  const gz = h && !act.cave ? peril(sim).gates.find(g => Math.hypot(g.x + 0.5 - h.x, g.y + 0.5 - h.y) < 4) : null;
  const rz = h && !act.cave ? civic(sim).ruins.find(r => r.ready <= sim.t && Math.hypot(r.x + 0.5 - h.x, r.y + 0.5 - h.y) < 4) : null;
  if (rz) t = `บุก${rz.name}`;
  else if (gz) t = `เข้า${gNm(gz)} · มอน Lv.${gateLvl(gFace(gz))} ${gateMobs(gFace(gz))} ตัว (เหลือ ${gLeft(gz)})`;
  else if (h) { if (act.cave) t = act.cave.won ? "ออกจากถ้ำ (ชนะแล้ว)" : act.cave.gate ? (innerHeight <= 430 ? `ออกจากเกต ${act.cave.gate.left}/${act.cave.gate.total}` : `ออกจากเกต · มอนเหลือ ${act.cave.gate.left}/${act.cave.gate.total}`) : "ออกจากถ้ำ"; else { const d = frontier(sim).dungeons.find(d => Math.hypot(d.x + 0.5 - h.x, d.y + 0.5 - h.y) < 4); if (d) t = `เข้า${d.name} ชั้น ${d.floor}`; else if (metHere(h)) t = sim.t < metHere(h).land ? `ดาวตกในอีก ${Math.ceil((metHere(h).land - sim.t) / 60)} ชม. · ถอยออกไป` : "เก็บดาวตก"; else if (wsNear(world, h.x, h.y, WS_USE)) t = "ศิลาเดินทาง · วาร์ป"; else if (PATHS[me].noBirth && !act.swim && (sim.nations[me].callAt || 0) <= sim.t && sim.people.some(p => p.alive && p.nation === me && p.shade && Math.hypot(p.x - h.x, p.y - h.y) > 10)) t = "เรียกกองทัพเงามาที่นี่"; } }
  if (e._t !== t) { e._t = t; e.textContent = t; e.style.display = t ? "block" : "none"; }
}
document.getElementById("mine").onclick = () => mineMenu();
document.getElementById("cave").onclick = () => {
  const h = act.hero; if (!h) return;
  if (act.cave && act.cave.inst && act.cave.inst.red && !act.cave.won && h.hp > 0) { toast("เกตแดง: ออกไม่ได้จนกว่าจะล้มบอส", "bad"); return; }
  if (duel && act.cave && act.cave.inst && act.cave.inst.duel === duel.id) { choose("ยอมแพ้การดวล?", "ออกจากสนามตอนนี้ถือว่าแพ้ ของและเลเวลไม่หาย", [{ html: "<b>ยอมแพ้</b>", fn: () => net && net.duel({ type: "duelEnd", id: duel.id }) }, { html: "<b>สู้ต่อ</b>", fn: () => {} }], () => {}); return; }
  if (act.cave) { const rid = act.cave.inst && act.cave.inst.run; if (rid) { order({ type: "runLeave", nation: me, id: rid }, () => {}); party.last = null; party.pend = party.unack = 0; } leaveCave(act); toast("ออกจากถ้ำแล้ว"); }
  else if (e_cave_text().startsWith("บุก")) {
    const CV = civic(sim), i = CV.ruins.findIndex(r => r.ready <= sim.t && Math.hypot(r.x + 0.5 - h.x, r.y + 0.5 - h.y) < 4); if (i < 0) return; const lvl = 4 + threat(sim) * 2;
    enterCave(act, 900 + i, 3, CV.ruins[i].name, { tag: "ruin", ruin: i, lvl, boss: { kind: "dgboss", name: "ผู้พิทักษ์ซากโบราณ", hp: MONSTERS.dgboss.hp * (1 + lvl * 0.12), dmg: MONSTERS.dgboss.dmg * (1 + lvl * 0.06) } });
    toast("ผู้พิทักษ์ซากโบราณอยู่ห้องในสุด ล้มได้จะพบของวิเศษหรือตำราโบราณ");
  } else if (e_cave_text().startsWith("เข้าเกต")) {
    const g = peril(sim).gates.find(g => Math.hypot(g.x + 0.5 - h.x, g.y + 0.5 - h.y) < 4); if (!g) return;
    if (gateLock(g)) return; partyAsk("gate", g.id, () => enterGate(g, 0));
  } else {
    const F = frontier(sim), i = F.dungeons.findIndex(d => Math.hypot(d.x + 0.5 - h.x, d.y + 0.5 - h.y) < 4);
    if (i < 0 && e_cave_text() === "เก็บดาวตก") { const m = metHere(h); if (m) order({ type: "metClaim", nation: me, id: m.id, lvl: act.hero.lvl }, r => { if (r.ok) { toast(`เก็บดาวตกได้! ทอง +${r.gold.toLocaleString()} · ${r.item} ส่งเข้าคลัง`, "good"); sfx("skill"); } else toast(r.error || "เก็บไม่ได้", "bad"); }); return; }
    if (i < 0 && e_cave_text().startsWith("ศิลาเดินทาง")) return wsMenu();
    if (i < 0) {                                     // เรียกกองทัพเงา
      if (e_cave_text().startsWith("เรียกกองทัพเงา")) return order({ type: "shadeCall", nation: me, x: Math.floor(h.x), y: Math.floor(h.y) }, r => toast(r.ok ? `เงา ${r.n} ตนมาถึงแล้ว จะเข้าตีผู้บุกรุกที่อยู่ใกล้ เรียกได้อีกครั้งในครึ่งวัน` : r.error, r.ok ? "good" : "bad"));
      return;
    }
    enterCave(act, i, F.dungeons[i].floor, F.dungeons[i].name);
    toast(sim.beasts.some(b => b.dg === i && !b.gone) ? "ผู้เฝ้าอยู่ห้องในสุดทางทิศเหนือ ปราบได้ของถ้ำ 1 ชิ้น" : "ผู้เฝ้าชั้นนี้ยังไม่กลับมา แต่ล่าสัตว์ประหลาดในถ้ำได้");
  }
  cam.x = cv.width / 2 - h.x * cam.s; cam.y = cv.height / 2 - (h.y - 0.6) * cam.s; sfx("skill");
};
const shardFx = new WeakMap();
// ประสาทสัมผัส: ท่าที่ศัตรูกำลังง้างและวงเตือนที่อยู่นอกจอ ขึ้นเป็นลูกศรแดงที่ขอบจอ (ระยะรับรู้โตตามค่า)
function drawDanger() {
  const p = act.hero; if (!p || p.hp <= 0) return;
  const sf = act.sf || HN.statFx(HN.stEff(HN.H(act.bag))), R = 18 * (1 + sf.sight), s = cam.s, W = cv.width, Hh = cv.height, pad = 22 * dpr, now = performance.now() / 1000;
  const pts = []; for (const m of act.monsters) if (m.hp > 0 && m.wind > 0 && !m.pvp) pts.push(m); for (const z of act.hazards) pts.push(z);
  for (const o of pts) {
    const dx = o.x - p.x, dy = o.y - p.y; if (dx * dx + dy * dy > R * R) continue;
    const sx = cam.x + o.x * s, sy = cam.y + o.y * s; if (sx > 0 && sx < W && sy > 0 && sy < Hh) continue;
    const cx = W / 2, cy = Hh / 2, vx = sx - cx, vy = sy - cy, k = Math.min((W / 2 - pad) / Math.abs(vx || 1e-6), (Hh / 2 - pad) / Math.abs(vy || 1e-6)), x = cx + vx * k, y = cy + vy * k, an = Math.atan2(vy, vx), r = 9 * dpr * (1 + 0.15 * Math.sin(now * 12));
    ctx.save(); ctx.translate(x, y); ctx.rotate(an); ctx.beginPath(); ctx.moveTo(r * 1.4, 0); ctx.lineTo(-r, r); ctx.lineTo(-r * 0.4, 0); ctx.lineTo(-r, -r); ctx.closePath();
    ctx.fillStyle = "rgba(255,70,50,.85)"; ctx.strokeStyle = "#1a0606"; ctx.lineWidth = 2 * dpr; ctx.fill(); ctx.stroke(); ctx.restore();
  }
}
function drawShotsAndTexts() {
  drawTombs(); drawSwordFx(); drawDanger();
  const s = cam.s, k = s / 16;
  juice.draw(ctx, cam, cv.width, cv.height);
  for (const sh of act.shots) {
    const im = hart.shots[sh.kind] || hart.shots.bow, q = sh.big ? 1.9 : 1;
    if (sh.kind === "shard" || sh.kind === "fspear") {                        // ลิ่มน้ำแข็ง: ก้อนผลึก pixelfx ต่อก้อน (ก่อตัวหลังผู้ร่าย แล้วพุ่งทิ้งหางน้ำแข็ง) วาดตามทิศจริง ไม่หมุนภาพ
      let L = shardFx.get(sh); const now = performance.now();
      if (!L) { const ctl = { age: 0, fly: 0, ang: sh.ang || 0, wait: 1, i: shardFx.n = (shardFx.n || 0) + 1, big: sh.big ? 1 : 0 }; L = sh.kind === "fspear" ? fxl.fspear(ctl) : fxl.shard(ctl); L.at = now; shardFx.set(sh, L); }
      const c = L.fx.options.ctl, held = sh.hold > 0; c.age = held ? sh.h0 - sh.hold + 0.001 : 1; c.wait = held ? sh.hold : 0; c.fly = held ? 0 : 1; c.ang = held ? sh.ang : Math.atan2(sh.vy, sh.vx);
      L.tick(Math.min(0.05, (now - L.at) / 1000), 1000); L.at = now;
      ctx.drawImage(L.canvas, Math.round(cam.x + sh.x * s - L.ox * k), Math.round(cam.y + sh.y * s - L.oy * k), L.w * k, L.h * k); continue;
    }
    ctx.save(); ctx.translate(Math.round(cam.x + sh.x * s), Math.round(cam.y + sh.y * s)); ctx.rotate(Math.atan2(sh.vy, sh.vx));
    if (sh.kind === "wave") { ctx.beginPath(); ctx.arc(-8 * k, 0, 16 * k, -1.15, 1.15); ctx.strokeStyle = "rgba(120,200,255,.45)"; ctx.lineWidth = 9 * k; ctx.stroke(); ctx.strokeStyle = "#eaf6ff"; ctx.lineWidth = 3 * k; ctx.stroke(); ctx.restore(); continue; }   // คลื่นดาบ
    ctx.drawImage(im, -im.width * k * q / 2, -im.height * k * q / 2, im.width * k * q, im.height * k * q); ctx.restore();
  }
  ctx.font = `800 ${14 * dpr}px 'Sarabun',system-ui,'Noto Sans Thai',sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineWidth = 4 * dpr;
  for (const t of act.texts) {
    const px = cam.x + t.x * s, py = cam.y + (t.y - t.t * 0.9) * s;
    ctx.globalAlpha = Math.min(1, (1.1 - t.t) * 3); ctx.strokeStyle = "rgba(0,0,0,.85)";
    if (t.big) {                                     // ตัวเลขความเสียหาย: เด้งขยายตอนโผล่แล้วหดเข้าที่ คริใหญ่กว่าและเอียงเล็กน้อย
      const pop = Math.max(0, 1 - t.t / 0.16), z = (t.big > 1 ? 1.45 : 1) * (1 + pop * pop * (t.big > 1 ? 0.9 : 0.45)), jx = ((t.x * 7.3 + t.y * 3.1) % 1 - 0.5) * 0.5 * s;
      ctx.save(); ctx.translate(px + jx, py); if (t.big > 1) ctx.rotate(((t.x * 5.7) % 1 - 0.5) * 0.24); ctx.scale(z, z); ctx.strokeText(t.text, 0, 0); ctx.fillStyle = pop > 0.5 ? "#ffffff" : t.color; ctx.fillText(t.text, 0, 0); ctx.restore();
    } else { ctx.strokeText(t.text, px, py); ctx.fillStyle = t.color; ctx.fillText(t.text, px, py); }
  }
  ctx.globalAlpha = 1;
  TRN.senseDraw(ctx, act, cam, cv.width, cv.height, dpr);      // สัมผัสอันตราย: ลูกศรเตือนรอบตัว · ป้ายท่าพิเศษ
  if (stick) {
    const run = !!(act.hero && act.sprint); ctx.lineWidth = 2 * dpr;
    if (padCfg.run) { ctx.strokeStyle = run ? "rgba(125,255,138,.9)" : "rgba(255,255,255,.18)"; ctx.setLineDash([5 * dpr, 6 * dpr]); ctx.beginPath(); ctx.arc(stick.x0, stick.y0, 70 * dpr, 0, 6.283); ctx.stroke(); ctx.setLineDash([]); }      // วงนอก: ดันเลยเส้นนี้ = วิ่ง
    ctx.strokeStyle = run ? "rgba(125,255,138,.9)" : "rgba(255,255,255,.5)"; ctx.beginPath(); ctx.arc(stick.x0, stick.y0, 44 * dpr, 0, 6.283); ctx.stroke();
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
const setStick = p => { const r = 44 * dpr, dx = (p[0] - stick.x0) / r, dy = (p[1] - stick.y0) / r, q = Math.hypot(dx, dy), d = Math.max(1, q); input.mx = dx / d; input.my = dy / d; stick.run = !!padCfg.run && q > 1.6;      // ดันเลยวงนอก = วิ่งเร็ว
  if (stick.run && !runTold && act.hero) { runTold = true; toast("ดันจอยสุดขอบ = วิ่งเร็ว (กินมานา) · ปิดได้ที่เมนู > ปุ่ม"); } };
// ควบคุมหน่วยแบบเกมวางแผน: ลากกรอบเลือกคนของเราได้หลายคน แล้วแตะ (หรือคลิกขวา) จุดหมายให้เดินไปเป็นกลุ่ม
let squad = [], box = null, selMode = false, form = 0, squadMode = null, armyMode = false, armyK = 0;
const ARMY_K = [[0, "ทั้งหมด"], [-1, "ครึ่งหนึ่ง"], [10, "10 คน"]];
const FORMS = ["กลุ่ม", "หน้ากระดาน", "ลิ่ม", "วงล้อม"];
const ownUnit = q => q.alive && q.nation === me && !q.controlled && ageYears(sim, q) >= CFG.ADULT_AGE;
function squadBar() {
  squad = squad.filter(id => { const q = sim.people.find(x => x.id === id); return q && ownUnit(q); });
  const on = me >= 0 && !act.hero && (armyMode || selMode || squad.length > 0), old = !armyMode && on;
  $("squadrow").style.display = old ? "" : "none"; $("sqCount").style.display = armyMode ? "" : "none"; $("sqCount").textContent = `จำนวน: ${ARMY_K[armyK][1]}`;
  $("squadbar").style.display = on && !mode ? "flex" : "none"; $("bSel").setAttribute("aria-pressed", armyMode);
  $("squadtext").textContent = armyMode ? "แตะจุดบนแผนที่ แล้วเลือกคำสั่ง" : squadMode === "patrol" ? "แตะจุดปลายทางลาดตระเวน" : squadMode === "rally" ? "แตะจุดรวมพล นักสู้ที่ว่างทุกคนจะมา" : squad.length ? `เลือก ${squad.length} คน · แตะพื้นเพื่อเดิน แตะศัตรูเพื่อโจมตี` : "ลากคลุมคนของคุณเพื่อเลือก";
  $("sqForm").textContent = `ขบวน: ${FORMS[form]}`; for (const [id, m] of [["sqPatrol", "patrol"], ["sqRally", "rally"]]) $(id).setAttribute("aria-pressed", squadMode === m);
}
// แตะโดนคน อาคาร หรือสัตว์ประหลาดของฝ่ายอื่น = สั่งโจมตี ไม่โดนอะไร = สั่งเดิน
function squadAct(wx, wy) {
  if (squadMode) {                                   // คำสั่งพิเศษที่รอจุดหมาย
    const m = squadMode, x = Math.floor(wx), y = Math.floor(wy); squadMode = null; squadBar();
    if (m === "patrol") order({ type: "patrol", nation: me, people: squad, x, y }, r => { toast(r.ok ? `${r.n} คนลาดตระเวนไปกลับระหว่างจุดนี้กับที่ยืนอยู่ กดลาดตระเวนอีกครั้งเพื่อเลิก` : r.error); if (r.ok) marks.push({ x: x + 0.5, y: y + 0.5, t: performance.now(), color: "#7ad0ff" }); });
    else if (m === "rally") order({ type: "rally", nation: me, x, y }, r => { toast(r.ok ? `นักสู้ที่ว่าง ${r.n} คนกำลังมารวมพล` : r.error); if (r.ok) marks.push({ x: x + 0.5, y: y + 0.5, t: performance.now(), color: "#ffe27a" }); });
    sfx("place"); return;
  }
  const tg = foeAt(wx, wy);
  if (!tg) return squadMove(wx, wy);
  let sent = 0, err = "";
  for (const id of squad) order({ type: "assault", nation: me, person: id, kind: tg.kind, id: tg.id }, r => { if (r && !r.ok && !err) { err = r.error; toast(err); } });
  sent = squad.length; marks.push({ x: wx, y: wy, t: performance.now(), color: "#ff6a5a" }); sfx("horn"); if (!err) toast(`สั่ง ${sent} คนเข้าโจมตี${tg.name}`);
}
// สั่งทหารแบบง่าย: แตะจุดบนแผนที่ แล้วเลือก 1 ใน 3 คำสั่ง (ไปเฝ้า · บุกโจมตี · กลับเมือง) ใช้กับทหารตามจำนวนที่ตั้งไว้ เลือกคนที่อยู่ใกล้จุดนั้นที่สุดให้เอง
function armyTap(wx, wy) {
  const x = Math.floor(wx), y = Math.floor(wy), tg = watched(x, y) ? foeAt(wx, wy) : null, all = sim.people.filter(q => ownUnit(q) && q.cls).length;
  if (!all) return toast("ยังไม่มีทหาร ฝึกทหารที่ค่ายก่อน");
  const kk = ARMY_K[armyK][0], k = kk < 0 ? Math.max(1, Math.ceil(all / 2)) : kk, cnt = k ? Math.min(k, all) : all;
  const send = mode => order({ type: "post", nation: me, mode, x, y, k }, r => {
    if (!r.ok) { sfx("error"); return toast(r.error); }
    marks.push({ x: wx, y: wy, t: performance.now(), color: mode === 1 ? "#ff6a5a" : mode === 2 ? "#ffe27a" : "#7dff9a" }); sfx(mode === 1 ? "horn" : "place");
    if (mode === 1 && tg) for (const id of r.ids || []) order({ type: "assault", nation: me, person: id, kind: tg.kind, id: tg.id }, () => {});
    toast(mode === 2 ? `เรียกทหาร ${r.n} คนกลับเมือง` : mode === 1 ? `ทหาร ${r.n} คนบุก${tg ? "โจมตี" + tg.name : "ไปตรงนั้น"}` : `ทหาร ${r.n} คนไปยืนเฝ้า แผนที่รอบจุดนั้นจะสว่างเมื่อไปถึง`);
  });
  choose(`สั่งทหาร ${cnt} คน`, "ทหารที่อยู่ใกล้จุดนี้ที่สุดจะไปก่อน เปลี่ยนจำนวนได้ที่ปุ่ม จำนวน", [
    { html: "<b>ไปเฝ้าตรงนี้</b><span>ยืนประจำจุด ไม่กลับบ้าน เปิดแผนที่รอบตัว และสู้เมื่อศัตรูเข้าใกล้</span>", fn: () => send(0) },
    { html: `<b>บุกโจมตี${tg ? tg.name : "ตรงนี้"}</b><span>${tg ? "เข้าตีเป้าหมายที่แตะ แล้วยึดจุดนั้นไว้" : "เดินทัพไปและเข้าตีศัตรูที่เจอ"}</span>`, fn: () => send(1) },
    { html: "<b>เรียกกลับเมือง</b><span>ทหารที่อยู่ไกลเมืองเลิกเฝ้าและเดินกลับ</span>", fn: () => send(2) },
  ], () => {});
}
function foeAt(wx, wy) {
  let tg = null, bd = Math.max(0.9, 14 * dpr / cam.s);
  for (const b of sim.beasts) if (b.dg === undefined && !b.gone && b.from !== me) { const d = Math.hypot(b.x - wx, b.y - 0.4 - wy); if (d < bd + 0.4) { bd = d; tg = { kind: "m", id: b.id, name: MONSTERS[b.kind].name }; } }
  if (!tg) for (const q of sim.people) if (q.alive && q.nation !== me && !q.controlled && ageYears(sim, q) >= CFG.ADULT_AGE && q.state !== "sleep") { const d = Math.hypot(q.x - wx, q.y - 0.3 - wy); if (d < bd) { bd = d; tg = { kind: "p", id: q.id, name: `${q.name} (${sim.nations[q.nation].name})` }; } }
  if (!tg) { const tx = Math.floor(wx), ty = Math.floor(wy), i = tx >= 0 && ty >= 0 && tx < n && ty < n ? sim.bgrid[ty * n + tx] : -1, b = i >= 0 ? sim.buildings[i] : null; if (b && b.nation !== me && b.type !== "capital" && b.type !== "gone" && !b.broken) tg = { kind: "b", id: b.id, name: `${b.town ? "เมืองรอง" : BUILD[b.kind].name}ของ${sim.nations[b.nation].name}` }; }
  return tg;
}
function squadMove(wx, wy) {
  const tx = Math.floor(wx), ty = Math.floor(wy); let sent = 0;
  const us = squad.map(id => sim.people.find(q => q.id === id)).filter(Boolean), K = us.length, cx = us.reduce((a, q) => a + q.x, 0) / K, cy = us.reduce((a, q) => a + q.y, 0) / K;
  const dl = Math.hypot(tx - cx, ty - cy) || 1, fx = (tx - cx) / dl, fy = (ty - cy) / dl, sx = -fy, sy = fx, used = new Set();
  us.forEach((q, i) => {                             // จุดหมายตามขบวน แล้วหาช่องว่างที่ใกล้ที่สุด ไม่ให้ยืนซ้อนกัน
    let ox = 0, oy = 0;
    if (form === 1) { const row = Math.floor(i / 8), col = i % 8 - (Math.min(8, K - row * 8) - 1) / 2; ox = sx * col * 1.2 - fx * row * 1.4; oy = sy * col * 1.2 - fy * row * 1.4; }
    else if (form === 2) { const r = Math.ceil(i / 2), sd = i % 2 ? 1 : -1; ox = -fx * r * 1.1 + sx * sd * r * 0.9; oy = -fy * r * 1.1 + sy * sd * r * 0.9; }
    else if (form === 3) { const R = Math.max(2, K / 4.5), a = i / K * 6.283; ox = Math.cos(a) * R; oy = Math.sin(a) * R; }
    const bx = Math.round(tx + ox), by = Math.round(ty + oy); let x = bx, y = by;
    for (let k = 0; k < 200; k++) { const r = Math.ceil((Math.sqrt(k + 1) - 1) / 2), a = k * 2.4; x = bx + Math.round(Math.cos(a) * r); y = by + Math.round(Math.sin(a) * r); if (x >= 0 && y >= 0 && x < n && y < n && passable(world.tile[y * n + x]) && sim.bgrid[y * n + x] < 0 && !used.has(y * n + x)) break; }
    used.add(y * n + x); order({ type: "move", nation: me, person: q.id, x, y }, () => {}); sent++;
  });
  marks.push({ x: tx + 0.5, y: ty + 0.5, t: performance.now(), color: "#7dff9a" }); sfx("place"); toast(`สั่ง ${sent} คนเดินไปแล้ว`);
}
function boxDone() {
  const b = box; box = null; if (!b) return;
  const w = Math.abs(b.x1 - b.x0), h = Math.abs(b.y1 - b.y0);
  if (w + h < 10 * dpr) {                            // แตะเฉย ๆ: มีหน่วยเลือกอยู่ = สั่งเดิน ไม่มี = เลือกคนที่แตะ
    const wx = (b.x1 - cam.x) / cam.s, wy = (b.y1 - cam.y) / cam.s;
    if (squad.length) return squadAct(wx, wy);
    let best = null, bd = Math.max(1, 16 * dpr / cam.s); for (const q of sim.people) if (ownUnit(q)) { const d = Math.hypot(q.x - wx, q.y - 0.3 - wy); if (d < bd) { bd = d; best = q; } }
    squad = best ? [best.id] : []; return squadBar();
  }
  const x0 = (Math.min(b.x0, b.x1) - cam.x) / cam.s, x1 = (Math.max(b.x0, b.x1) - cam.x) / cam.s, y0 = (Math.min(b.y0, b.y1) - cam.y) / cam.s, y1 = (Math.max(b.y0, b.y1) - cam.y) / cam.s;
  squad = sim.people.filter(q => ownUnit(q) && q.state !== "sleep" && q.x >= x0 && q.x <= x1 && q.y >= y0 && q.y <= y1).sort((a, b) => (b.cls ? 1 : 0) - (a.cls ? 1 : 0)).slice(0, 24).map(q => q.id);
  if (squad.length) selMode = false;                 // เลือกได้แล้วเลิกโหมดลากกรอบ นิ้วเดียวกลับมาเลื่อนจอได้ แตะเพื่อสั่งเดิน
  toast(squad.length ? `เลือก ${squad.length} คน แตะแผนที่เพื่อสั่งเดิน ลากเพื่อเลื่อนจอ` : "ไม่มีคนของคุณในกรอบ ลองลากใหม่ หรือใช้สองนิ้วเลื่อนจอ"); squadBar();
}
cv.addEventListener("contextmenu", e => { e.preventDefault(); if (!act.hero && me >= 0 && squad.length) { const p = local(e); squadAct((p[0] - cam.x) / cam.s, (p[1] - cam.y) / cam.s); } });
cv.addEventListener("pointerdown", e => {
  cv.setPointerCapture(e.pointerId); const p = local(e);
  if (e.button === 2) return;
  if (box && box.id !== e.pointerId) { ptrs.set(box.id, [box.x1, box.y1]); box = null; }        // นิ้วที่สองลงระหว่างลากกรอบ: ยกเลิกกรอบ แล้วเลื่อนและซูมด้วยสองนิ้ว
  if (!act.hero && me >= 0 && !mode && (selMode || e.shiftKey) && ptrs.size === 0) { box = { id: e.pointerId, x0: p[0], y0: p[1], x1: p[0], y1: p[1] }; return; }
  if (act.hero) { if (!stick) { stick = { id: e.pointerId, x0: p[0], y0: p[1] }; input.mx = input.my = 0; } return; } ptrs.set(e.pointerId, p); pinch = 0;
  downAt = ptrs.size === 1 ? { x: p[0], y: p[1], t: performance.now(), moved: 0 } : null;
});
cv.addEventListener("pointermove", e => {
  if (box && box.id === e.pointerId) { const p = local(e); box.x1 = p[0]; box.y1 = p[1]; return; }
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
  if (box && box.id === e.pointerId) return boxDone();
  if (stick && stick.id === e.pointerId) { stick = null; input.mx = input.my = 0; return; }
  const p = ptrs.get(e.pointerId); ptrs.delete(e.pointerId); pinch = 0;
  if (p && downAt && downAt.moved < 8 * dpr && performance.now() - downAt.t < 500) tap(p[0], p[1]);
  downAt = null;
}
const dropInput = () => { stick = null; input.mx = input.my = 0; input.attack = input.skill = input.charge = false; input.path = -1; input.trk = -1; castQ.length = 0; shiftOn = false; };      // นิ้วหลุดจากจอแบบไม่มีเหตุการณ์ปล่อย (สลับแอป แจ้งเตือนเด้ง) ต้องไม่ค้าง
cv.addEventListener("lostpointercapture", e => { if (stick && stick.id === e.pointerId) { stick = null; input.mx = input.my = 0; } });
window.addEventListener("blur", dropInput); document.addEventListener("visibilitychange", () => { if (document.hidden) { dropInput(); if (net && me >= 0) saveBag(); } }); window.addEventListener("pagehide", () => { if (net && me >= 0) saveBag(); });
cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", e => { if (stick && stick.id === e.pointerId) { stick = null; input.mx = input.my = 0; } ptrs.delete(e.pointerId); downAt = null; });
cv.addEventListener("wheel", e => { e.preventDefault(); if (act.hero) return setView(viewPx * (e.deltaY < 0 ? 1.1 : 1 / 1.1)); const p = local(e); zoomAt(p[0], p[1], e.deltaY < 0 ? 1.2 : 1 / 1.2); }, { passive: false });

function tap(px, py) {
  const wx = (px - cam.x) / cam.s, wy = (py - cam.y) / cam.s;
  if (mode) {
    const x = Math.floor(wx), y = Math.floor(wy);
    if (mode.type === "ping") { if (net) net.ping(x, y); setMode(null); return; }
    if (mode.type === "zone") {
      if (!mode.a) { mode.a = [x, y]; $("modetext").innerHTML = modeText(mode); return; }
      const [ax, ay] = mode.a, z = mode.z; mode.a = null; $("modetext").innerHTML = modeText(mode);
      return order({ type: "zone", nation: me, x: ax, y: ay, x2: x, y2: y, z }, r => { toast(r.ok ? (r.n == null ? "ส่งคำสั่งทาเขตแล้ว" : z ? `ทา${ZONES[z].name} ${r.n} ช่อง` : `ลบเขต ${r.n} ช่อง`) : r.error, r.ok ? "good" : "bad"); sfx(r.ok ? "place" : "error"); });
    }
    if (mode.type === "road") {
      if (!mode.a) { mode.a = [x, y]; $("modetext").innerHTML = modeText(mode); return; }
      const [ax, ay] = mode.a, P = roadPlan(sim, ax, ay, x, y); mode.a = null; $("modetext").innerHTML = modeText(mode);
      if (P.err) return toast(P.err, "bad");
      return order({ type: "road", nation: me, x: ax, y: ay, x2: x, y2: y }, r => { toast(r.ok ? `สร้างถนน ${r.land} ช่อง${r.water ? ` สะพาน ${r.water} ช่อง` : ""} (ไม้ ${P.wood} หิน ${P.stone})` : r.error, r.ok ? "good" : "bad"); sfx(r.ok ? "place" : "error"); });
    }
    const build = mode.type === "build", name = build ? bname(mode.kind) : "";
    order(build ? { type: "build", nation: me, kind: mode.kind, x, y, ...(mode.buy ? { buy: true } : {}) } : { type: "move", nation: me, person: mode.person, x, y },
      r => { toast(r.ok ? (build ? `วาง${name}แล้ว รอคนงานมาสร้าง` : "รับคำสั่งแล้ว") : r.error); sfx(r.ok ? "place" : "error"); });
    if (!build) setMode(null);
    return;
  }
  if (armyMode && !act.hero && me >= 0) return armyTap(wx, wy);          // โหมดสั่งทหาร: แตะจุดไหนก็ได้ (ที่ยังไม่สำรวจก็ส่งไปได้)
  if (squad.length && !act.hero && me >= 0) return squadAct(wx, wy);      // มีหน่วยเลือกอยู่: แตะ = สั่ง ลาก = เลื่อนจอ
  if (!explored(Math.floor(wx), Math.floor(wy))) { toast("ยังไม่ได้สำรวจ ส่งทหารไปสำรวจได้ที่แท็บกองทัพ"); return; }
  const reach = Math.max(0.8, 14 * dpr / cam.s);
  let best = null, bd = reach;
  for (const p of sim.people) {
    if (p.state === "sleep" || p.sea) continue;
    const d = Math.hypot(p.x - wx, p.y - 0.3 - wy);
    if (d < bd) { bd = d; best = p; }
  }
  const bi = wx >= 0 && wy >= 0 && wx < n && wy < n ? sim.bgrid[Math.floor(wy) * n + Math.floor(wx)] : -1;
  const sb = best ? null : shipNear(wx, wy, reach);     // แตะเรือ: เปิดการ์ดท่าเรือ/อู่ของเรือลำนั้น (รายการเรืออยู่ที่นั่น)
  if (best) sel = { kind: "person", id: best.id };
  else if (sb) sel = { kind: "building", id: sb };
  else if (bi >= 0 && sim.buildings[bi].type !== "capital") sel = { kind: "building", id: bi };
  else {
    const nat = sim.nations.find(q => Math.hypot(q.cx + 0.5 - wx, q.cy + 0.5 - wy) < Math.max(2, reach));
    sel = nat ? { kind: "nation", id: nat.id } : null;
  }
  if (sel && sheetOpen) closeSheet();               // การ์ดกับแผงล่างไม่ซ้อนกัน แผนที่จะได้ไม่เหลือนิดเดียว
  renderCard();
}
function focusNation(nat) {
  cam.s = 20 * dpr;
  cam.x = cv.width / 2 - (nat.cx + 0.5) * cam.s; cam.y = cv.height / 2 - (nat.cy + 0.5) * cam.s;
  sel = { kind: "nation", id: nat.id }; renderCard();
}

/* ---------- ส่วนข้อความและแผงควบคุม ---------- */
const $ = id => document.getElementById(id);
// ปุ่มที่ต้องกดได้ระหว่างเดิน: มือถือไม่ส่ง click ถ้ามีอีกนิ้วค้างบนจอ จึงทำงานตั้งแต่นิ้วแตะ (click ที่ตามมาไม่ซ้ำ · คีย์ลัดที่เรียก .click() ยังใช้ได้)
function tapBtn(id, fn) {
  const b = $(id); let pd = 0;
  b.addEventListener("pointerdown", e => { if (e.button > 0) return; e.preventDefault(); pd = performance.now(); fn(); });
  b.onclick = () => { if (performance.now() - pd > 1500) fn(); pd = 0; };
}
const pad = v => String(v).padStart(2, "0");
const syncSpeed = () => {};                // ไม่มีปุ่มเร่งเวลา: 1 นาทีจริง = 1 ชั่วโมงในเกมเสมอ

let toastAt = 0;
const bname = kind => kind === "camp" && me >= 0 ? PATHS[me].unit.building : BUILD[kind].name;
const tradeKey = () => { const nat = sim.nations[me]; return "trade" + JSON.stringify(civic(sim).routes) + Math.floor(nat.gold) + GOOD_IDS.map(g => Math.floor(nat[g]) + ":" + price(sim, g).toFixed(1)).join() + sim.offers.length + sim.caravans.length + JSON.stringify(nat.auto) + act.bag.weapon + act.bag.armor; };
// ข้อความเด้ง: สีขอบบอกผล (เขียว = สำเร็จ แดง = ไม่สำเร็จ) ข้อความยาวค้างนานขึ้น
let toastFor = 2600;
function toast(text, tone) { if (!text) return; const t = $("toast"); t.textContent = text; t.className = "ui " + (tone || ""); t.style.display = "block"; toastAt = performance.now(); toastFor = Math.min(5000, 1800 + String(text).length * 40); layoutStage(); }
// กล่องลอยด้านบนของแผนที่ (โหมดวาง หน่วยที่เลือก ข่าว คู่มือ ข้อความเด้ง) เรียงลงมาไม่ให้ทับกัน
function layoutStage() {
  const hero = $("stage").classList.contains("hero");
  let y = 8;
  for (const id of ["modebar", "squadbar", "news", "guide", "toast"]) {
    const e = $(id);
    if (hero) {                                     // โหมดผู้กล้า: ตำแหน่งตาม CSS เดิม แต่คู่มือหลบป้ายวิธีเล่นที่มุมล่างซ้าย
      if (e.style.top) e.style.top = "";
      if (id === "guide") { const h = $("hint"), b = h && getComputedStyle(h).display !== "none" ? h.offsetHeight + 20 + "px" : ""; if (e.style.bottom !== b) e.style.bottom = b; }
      continue;
    }
    if (id === "guide" && e.style.bottom) e.style.bottom = "";
    if (getComputedStyle(e).display === "none") continue;
    const top = y + "px"; if (e.style.top !== top) e.style.top = top;
    y += e.offsetHeight + 6;
  }
}
const modeText = m => m.type === "zone" ? `${ic("build", 22)}<span>${m.z ? ZONES[m.z].name : "ลบเขต"}: ${m.a ? "แตะมุมตรงข้าม" : `แตะมุมแรกของสี่เหลี่ยม (ครั้งละไม่เกิน ${ZONE_SIDE}×${ZONE_SIDE} ช่อง)`}</span>` : m.type === "road" ? `${ic("road", 22)}<span>${m.a ? "แตะจุดปลายของถนน" : "วางถนน: แตะจุดเริ่ม แล้วแตะจุดปลาย"}</span>` : m.type === "build" ? `${ic("build", 22)}<span>แตะช่องว่างในเขตแดนเพื่อวาง${bname(m.kind)}${m.buy ? " (ซื้อไม้/หินที่ขาดด้วยทอง)" : ""}</span>` : m.type === "ping" ? `${ic("ping", 22)}<span>แตะแผนที่เพื่อปักหมุดให้ทุกคนเห็น</span>` : m.scout ? `${ic("move", 22)}<span>แตะจุดที่จะส่ง ${esc(m.scout)} ไปสำรวจ (ที่มืดก็ได้)</span>` : `${ic("move", 22)}<span>แตะจุดที่ต้องการให้เดินไป</span>`;
function setMode(m) {
  mode = m;
  if (m && sheetOpen) closeSheet();
  $("modebar").style.display = m ? "flex" : "none";
  if (m) { selMode = false; } squadBar();
  if (m) $("modetext").innerHTML = modeText(m);
  layoutStage();
}
$("modedone").onclick = () => { const b = mode && mode.type === "build"; setMode(null); if (b) openTab("city"); };

// เลือกประเทศตอนเริ่ม
// หน้าต่างให้เลือก ใช้ทั้งเลือกประเทศ เลือกอาชีพ และเลือกร่างใหม่
// คำอธิบายยาวย่อเหลือ 2 บรรทัด แตะ "?" เพื่ออ่านเต็ม · ปุ่ม × มุมขวาบนปิดได้เสมอ (ถ้ายกเลิกได้)
function choose(title, desc, items, onCancel, fig) {
  $("picktitle").textContent = title;
  { let F = $("pickfig"); if (!F) { F = document.createElement("div"); F.id = "pickfig"; $("pickbox").insertBefore(F, $("picklist")); } F.innerHTML = fig || ""; F.style.display = fig ? "" : "none"; }
  const D = $("pickdesc"), long = String(desc || "").length > 60; D.textContent = desc || ""; D.className = long ? "clamp" : "";
  let hd = $("pickhd"); if (!hd) { hd = document.createElement("div"); hd.id = "pickhd"; $("pickbox").appendChild(hd); } hd.innerHTML = "";
  const close = fn => () => { $("pick").style.display = "none"; fn(); };
  if (long) { const q = document.createElement("button"); q.textContent = "?"; q.title = "อ่านคำอธิบายเต็ม"; q.setAttribute("aria-label", q.title); q.onclick = D.onclick = () => q.setAttribute("aria-pressed", D.classList.toggle("open")); hd.appendChild(q); } else D.onclick = null;
  if (onCancel) { const x = document.createElement("button"); x.textContent = "×"; x.title = "ปิด"; x.setAttribute("aria-label", "ปิด"); x.onclick = close(onCancel); hd.appendChild(x); }
  const list = $("picklist"); list.innerHTML = "";
  const add = (html, fn, off, cls) => { const b = document.createElement("button"); b.innerHTML = html; b.disabled = !!off; if (cls) b.className = cls; b.onclick = close(fn); list.appendChild(b); };
  for (const it of items) add(it.html, it.fn, it.off, it.cls);
  if (onCancel) add("ยกเลิก", onCancel, false, "cancel");
  $("pick").onclick = onCancel ? e => { if (e.target === $("pick")) close(onCancel)(); } : null;      // แตะนอกแผง = ปิด
  $("pick").style.display = "flex"; list.scrollTop = 0;
}
function rule(id) {                                // เริ่มปกครองประเทศ id (แผงล่างพับไว้ คู่มือจะชี้ว่ากดอะไรต่อ)
  me = id; newsSeen = sim.t; $("ctl").style.display = "block"; closeSheet(); focusNation(sim.nations[id]); sel = null; renderCard();
}
function pickNation(note) {
  const owner = id => net ? net.players.find(p => p.nation === id) : null;
  choose("เจ็ดอาณาจักร", note || (net ? `ห้อง ${net.room} · เลือกประเทศที่คุณจะปกครอง แต่ละสายมีได้คนเดียว` : "เลือกประเทศที่คุณจะปกครอง"), sim.nations.map(nat => ({
    html: `<b><i class="crest" style='background-image:${crestUrl(nat.id, nat.color)}'></i>${nat.name}</b><span>${owner(nat.id) ? "ของ " + esc(owner(nat.id).name) : PATHS[nat.id].race}${nat.dormant ? "" : ""}</span>`, off: !!owner(nat.id),
    fn: () => { if (net) net.claim(nat.id); else { command(sim, { type: "join", nation: nat.id }); rule(nat.id); incarnate(); } },
  })));
}
const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* ---------- สิงร่าง ---------- */
let lastHero = 0;
// จุติ/กลับเข้าร่าง: ใช้ร่างล่าสุดถ้ายังอยู่ ไม่งั้นเลือกนักสู้ที่เก่งที่สุดของประเทศ
function incarnate() {
  if (me < 0 || act.hero) return;
  const ok = q => q.alive && q.nation === me && !q.undead && ageYears(sim, q) >= CFG.ADULT_AGE;
  const c = sim.people.find(q => q.id === lastHero && ok(q)) || sim.people.filter(ok).sort((a, b) => (b.cls ? 1 : 0) - (a.cls ? 1 : 0) || (b.lvl || 1) - (a.lvl || 1))[0];
  if (c) possess(c); else newHero();
}
// ไม่เหลือผู้ใหญ่ในเมือง (ร่างตายหมด): เรียกผู้กล้าคนใหม่มาแล้วเข้าร่างทันที
function newHero() { order({ type: "newHero", nation: me }, r => { if (!r.ok) return toast(r.error, "bad"); const q = sim.people.find(x => x.id === r.person); toast("ไม่เหลือผู้ใหญ่ในเมือง ผู้กล้าคนใหม่เดินทางมาถึงแล้ว"); if (q) possess(q); }); }
// ตำราเผ่าใหม่มาถึง: คืนแต้มสกิลฟรีแล้ว (skSync) บอกผู้เล่นครั้งเดียว
function bookNote() { const h = HN.H(act.bag); if (!h.bkN) return; h.bkN = 0; saveBag(); setTimeout(() => toast("ตำราเผ่าใหม่มาถึง: คืนแต้มสกิลทั้งหมดให้ฟรี 1 ครั้ง · จัดใหม่ที่เมนูฮีโร่ > สกิล · ท่าใหม่ใส่ปุ่มได้ที่เมนู > ปุ่ม", "good"), 2600); }
function possess(p) {
  const go = cls => {
   const re = !!(p.recls && cls);
   order({ type: "possess", nation: me, person: p.id, cls }, r => {
    if (!r.ok) return toast(r.error);
    if (re) { HN.takeDual(HN.H(act.bag), cls); saveBag(); toast(`${p.name} เป็นสาย${CLASSES[cls].name}แล้ว · เลเวลและของคงเดิม`, "good"); }
    if (!p.alive || !p.controlled) p = sim.people.find(q => q.id === p.id) || p;     // ซิงก์ใหม่ระหว่างรอ วัตถุร่างเปลี่ยน
    const home = sim.nations[me];                  // ถ้าอยู่ในปราสาท ให้ออกมายืนหน้าประตู
    if (Math.hypot(p.x - home.cx - 0.5, p.y - home.cy - 0.5) < 1.6) { p.x = home.cx + 0.5; p.y = home.cy + 2.4; }
    guideMark("hero"); lastHero = p.id; SK.skSync(act.bag, p.nation); { const h0 = HN.H(act.bag); if (!(h0.lvls >= p.lvl - 1)) h0.lvls = p.lvl - 1; } enter(act, p); if (keepLv) { const L = keepLv, X = keepXp; keepLv = keepXp = 0; if (L > p.lvl && lvLift(L, `ร่างใหม่รับเลเวล ${L} ต่อจากร่างเดิม`)) { p.xp = X; saveBag(); } } { const top = Math.min(HN.LV_CAP, Math.max((HN.H(act.bag).lvls || 0) + 1, lvSet ? 0 : srvTop)); if (top > p.lvl && lvLift(top, `คืนเลเวล ${top} ที่เคยไปถึงแล้ว`)) saveBag(); }   // ร่างในโลกเลเวลต่ำกว่าที่เคยไปถึง (เช่นเซิร์ฟเวอร์ยังรับเลเวลไม่ทันแล้วรีโหลดหน้า): ยกกลับตามเลเวลสะสมในกระเป๋า      // ตายแล้วเลเวลและประสบการณ์อยู่ครบ
    { const nm = HN.H(act.bag).nm; if (nm && p.name !== nm) order({ type: "rename", nation: me, person: p.id, name: nm }, () => {}); } bookNote(); if (HN.H(act.bag).stNw) setTimeout(() => toast(HN.H(act.bag).stNw === 3 ? `กลับมาลงแต้มสถานะเอง: เลเวลอัปได้ ${HN.STAT_PER_LV} แต้ม · ค่าเดิมเก็บไว้ครบ · ล้างแต้มฟรี 1 ครั้ง · เปิดที่เมนูฮีโร่ > ตัวละคร` : HN.H(act.bag).stNw === 2 ? "ปรับค่าสถานะ: พลังเพิ่มดาเมจกายภาพ สติปัญญาเพิ่มดาเมจเวท (แยกกันแล้ว) · ว่องไวคุ้มขึ้น · ล้างแต้มฟรี 1 ครั้ง · เปิดที่เมนูฮีโร่ > ตัวละคร" : "ค่าสถานะแบบใหม่: ทุกค่ามีผลกับทุกสกิล · ล้างแต้มฟรี 1 ครั้ง · เปิดที่เมนูฮีโร่ > ตัวละคร"), 1500); if (keepLv) { const L = keepLv; keepLv = 0; lvLift(L, `จุติร่างใหม่ เลเวล ${L} ต่อจากร่างเดิม`); } heroGuard(); heroUiInit(); $("stage").classList.add("hero"); $("news").style.display = "none"; setMode(null); sel = null; renderCard();
    for (const id of ["ctl", "feed"]) $(id).style.display = "none"; closeSheet();
    for (const id of ["hud", "pad", "leave", "bHunt", "bHome", "bAwk", "bRally", "hint"]) $(id).style.display = "block"; autoHome = null; rallyOpen = false; $("wrap").classList.add("hero"); resize();
    setTimeout(() => { $("hint").style.display = "none"; }, 3000);
    cam.s = viewPx * dpr;
    toast(`${SK.titleOf(me)} ${p.name} ลงสนาม · แตะรูปหน้าหรือปุ่มเมนูเพื่อดูสกิลและกองทัพ`);
   });
  };
  if (p.cls && !p.recls) return go();
  const re = !!p.recls;                            // อดีตดาบคู่ (ยุบอาชีพในรอบ 6A-1): เลือกสายใหม่ฟรี · ปิดหน้านี้ = ใช้กระบี่ไปก่อน
  choose(re ? `${p.name}: เลือกสายใหม่ฟรี 1 ครั้ง` : `เลือกอาชีพให้ ${p.name}`, re ? "อาชีพดาบคู่ถูกยุบเป็นท่าถือสองมือของสายดาบ กระบี่ และแอสซาซิน (ใส่ดาบสั้นหรือดาบในช่องมือรอง) · เลเวล ของ และความชำนาญดาบคู่ย้ายไปสายใหม่ · ปิดหน้านี้ = ใช้กระบี่ไปก่อน เลือกได้ตอนสิงร่างครั้งหน้า" : "อาชีพกำหนดอาวุธ ท่าโจมตี และสกิลอาชีพ 1 ท่า ส่วนสกิลอีก 4 ท่ามาจากสายของประเทศ", Object.entries(CLASSES).map(([id, c]) => ({
    html: `<b>${c.name}${re && DUAL_CLS.includes(id) ? " · ถือสองมือได้" : ""}</b><span>${c.atk.kind === "shot" ? "ยิงไกล" : "ประชิด"} · ${c.atk.cd <= 0.3 ? "ตีเร็ว" : c.atk.cd >= 0.7 ? "ตีหนัก" : "สมดุล"} · พลังชีวิต ${c.hp}</span>`, fn: () => go(id),
  })), () => { if (re) go(); });
}
function unpossess() {
  const h = act.hero;
  if (h && h.alive && !act.cave && world.tile[Math.floor(h.y) * n + Math.floor(h.x)] <= T.WATER) return toast("กำลังว่ายน้ำอยู่ ขึ้นฝั่งก่อนจึงออกจากร่างได้");
  flushLoot(); flushLoss(true); order({ type: "release", nation: me, h: h && h.alive ? heroState(h) : undefined }); saveBag(); leave(act); $("stage").classList.remove("hero"); stick = null; input.mx = input.my = 0; input.attack = input.skill = input.alt = input.charge = false; input.path = -1; input.aim = null; dropAims();
  heroUiOff();
  for (let i = act.monsters.length - 1; i >= 0; i--) if (act.monsters[i].pvp) act.monsters.splice(i, 1);
  $("ctl").style.display = "block"; $("feed").style.display = "flex";
}
$("leave").onclick = unpossess; $("enter").onclick = incarnate;
$("bSel").onclick = () => { armyMode = !armyMode; squad = []; selMode = false; squadMode = null; if (armyMode) { setMode(null); closeSheet(); toast("แตะจุดบนแผนที่ แล้วเลือก ไปเฝ้า · บุกโจมตี · กลับเมือง"); } squadBar(); };
$("sqCount").onclick = () => { armyK = (armyK + 1) % ARMY_K.length; squadBar(); };
$("sqClear").onclick = () => { squad = []; selMode = false; squadMode = null; armyMode = false; squadBar(); };
$("sqForm").onclick = () => { form = (form + 1) % FORMS.length; squadBar(); toast(`ขบวน${FORMS[form]}: ใช้กับคำสั่งเดินครั้งถัดไป`); };
$("sqStance").onclick = () => { if (!squad.length) return toast("เลือกหน่วยก่อน"); choose("ท่าทีของหน่วยที่เลือก", "ใช้ได้จนกว่าจะเปลี่ยน", [["ปกติ", "ไม่มีผลพิเศษ"], ["ตั้งรับ", "รับความเสียหายน้อยลง 25%"], ["บุกตะลุย", "โจมตีแรงขึ้น 20% แต่เจ็บมากขึ้น 20% และเข้าตีผู้บุกรุกในระยะ 9 ช่องเอง"]].map(([a, b], i) => ({ html: `<b>${a}</b><span>${b}</span>`, fn: () => order({ type: "stance", nation: me, people: squad, stance: i }, r => toast(r.ok ? `${r.n} คนใช้ท่าที${r.name}` : r.error)) })), () => {}); };
$("sqPatrol").onclick = () => { if (!squad.length) return toast("เลือกหน่วยก่อน"); const on = squad.some(id => { const q = sim.people.find(x => x.id === id); return q && q.patrol; }); if (on) return order({ type: "unpatrol", nation: me, people: squad }, r => toast(`เลิกลาดตระเวน ${r.n} คน`)); squadMode = squadMode === "patrol" ? null : "patrol"; squadBar(); };
$("sqRally").onclick = () => { squadMode = squadMode === "rally" ? null : "rally"; squadBar(); };
$("sqFight").onclick = () => { squad = sim.people.filter(q => ownUnit(q) && q.cls).sort((a, b) => (b.lvl || 1) - (a.lvl || 1)).slice(0, 24).map(q => q.id); toast(squad.length ? `เลือกนักสู้ ${squad.length} คน` : "ยังไม่มีนักสู้"); squadBar(); };
act.onRaise = (c, u) => { if (me >= 0 && PATHS[me].noBirth) order({ type: "raise", nation: me, kind: c && c.kind, lvl: c && c.lvl, sk: SK.skLv(act.bag, 0) }, r => { if (r.ok) { shadeLink(act, u, r.id); toast(`ปลุกเงาขึ้นเป็นประชาชนและทหาร: ${r.name}`); } else toast(shadeDrop(act, u) ? `${r.error} · กองทัพเงาส่วนตัวเต็ม เงาตนนี้สลายไป` : `${r.error} · เงาตนนี้อยู่กับคุณเป็นเงาส่วนตัว`); }); };
// ให้นักสู้สวมของคราฟ: มอบของจากกระเป๋าผู้ปกครอง (ฟรี) หรือสั่งตีชิ้นใหม่จากคลัง
function armDialog(p) {
  const nat = sim.nations[me], rank = rulerRank(nat), B = act.bag, items = [], cur = p.gear || {};
  const done = (it, fromBag) => r => { if (r.ok) { if (fromBag) { B.items.splice(B.items.indexOf(it), 1); saveBag(); } sfx("build"); } toast(r.ok ? `${r.who} สวม${r.name}แล้ว` : r.error, r.ok ? "good" : "bad"); renderCard(true); };
  for (const it of B.items.filter(it => NPC_SLOTS.includes(it.slot)).sort((a, b) => itemScore(b) - itemScore(a))) items.push({ html: `มอบจากกระเป๋า ${gearIc(it)}<b style="color:${RARITY[it.q].color}">${it.name}</b><span>${itemText(it)} · ไม่เสียของเพิ่ม</span>`, fn: () => order({ type: "arm", nation: me, person: p.id, it }, done(it, true)) });
  for (const w of [...WEAPONS].sort((a, b) => itemScore(b.item) - itemScore(a.item))) { if (w.rank > rank || (gearIt(cur[w.item.slot]) || {}).craft === w.id) continue; const c = w.cost, can = Object.keys(c).every(k => (nat[k] || 0) >= c[k]); if (!can) continue; items.push({ html: `ตีใหม่ ${gearIc(w.item)}<b style="color:${RARITY[w.item.q].color}">${w.item.name}</b><span>${itemText(w.item)} · ${Object.entries(c).filter(([, v]) => v).map(([k, v]) => `${k === "gold" ? "ทอง" : k === "ess" ? "แก่น" : k === "arms" ? "อาวุธ" : k === "wood" ? "ไม้" : k === "iron" ? "เหล็ก" : "หิน"} ${v}`).join(" ")}</span>`, fn: () => order({ type: "arm", nation: me, person: p.id, item: w.id }, done()) }); }
  const best = items.slice(0, 30);
  const worn = NPC_SLOTS.map(sl => (gearIt(cur[sl]) || {}).name).filter(Boolean).join(" · ");
  choose(`ให้ ${p.name} สวมของ`, `ตอนนี้สวม: ${worn || "ยังไม่มี"} · ของทุกชิ้นในกระเป๋ามอบได้ (รวมของบอสและอาวุธตำนาน) · สวมได้ช่องละ 1 ชิ้น ชิ้นใหม่ทับชิ้นเก่า · ต้องมีโรงตีเหล็ก${best.length ? "" : " · ตอนนี้ของในคลังไม่พอตีชิ้นไหนเลย และไม่มีของในกระเป๋า"}`, best, () => {});
}
// กระเป๋า: ของสวมใส่เป็นชิ้น แตะเพื่อสลับใส่ ขายของที่ไม่ได้ใส่เป็นทองได้
// กระเป๋าและของสวมใส่: 7 ช่อง ดูรายละเอียดทีละชิ้น เทียบกับชิ้นที่ใส่อยู่ ถอด ขาย ตีบวกได้จากหน้าเดียว
function bagDiff(it) {                              // ถ้าใส่ชิ้นนี้ ค่าพลังเปลี่ยนเท่าไร
  const cur = act.bag.eq[slotOf(act.bag, it)], out = [];
  for (const [k, name] of [["atk", "โจมตี"], ["def", "กันภัย"], ["hp", "ชีวิต"]]) { const d = HN.itemStat(it, k) - (cur ? HN.itemStat(cur, k) : 0); if (d) out.push(`<font color="${d > 0 ? "#7dff9a" : "#ff8a7a"}">${name} ${d > 0 ? "+" : ""}${d}</font>`); }
  return out.length ? out.join(" ") : "เท่ากับชิ้นที่ใส่";
}
const itemShort = it => { const sp = GR.spOf(it), n = it.fx ? Object.keys(it.fx).length : 0; return [["atk", "โจมตี"], ["def", "กันภัย"], ["hp", "ชีวิต"]].filter(([k]) => HN.itemStat(it, k)).map(([k, t]) => `${t} +${HN.itemStat(it, k)}`).concat(n ? [`ค่าเสริม ${n}`] : [], sp ? [`★${sp.name}`] : []).join(" · "); };
function bagFix() { const B = act.bag; if (!B.eq) B.eq = {}; if (act.hero) act.hero.hp = Math.min(act.hero.hp, maxHp(act, act.hero)); saveBag(); }
function openBag(view) {
  if (act.hero && (!view || !view.legacy)) { gearSel = view && view.it ? { it: view.it, slot: view.slot } : null; return openHero("gear"); }
  GR.gearSync(act.bag); const B = act.bag, line = it => `${gearIc(it)}<b style="color:${RARITY[it.q].color}"><em class="rk r${it.q}">${RARITY[it.q].short}</em>${it.name}${it.up ? ` +${it.up}` : ""}${GR.spOf(it) ? " ★" : ""}</b>`, back = { html: "<b>กลับ</b>", fn: () => openBag() };
  if (view && view.it) {                            // หน้ารายละเอียดของชิ้นเดียว
    const it = view.it, slot = view.slot, worn = !!slot, S = HN.SETS[it.set];
    const rows = [`${KINDS[it.slot]} · ${RARITY[it.q].name} · เลเวลของ ${it.lvl}`, ...[["atk", "โจมตี"], ["def", "กันภัย"], ["hp", "ชีวิต"]].filter(([k]) => HN.itemStat(it, k)).map(([k, n]) => `${n} +${HN.itemStat(it, k)}${it.up || it.gem === k ? ` (พื้นฐาน ${it[k] || 0})` : ""}`), it.up ? `ตีบวก +${it.up} (ค่าพลัง +${it.up * 8}%)` : "ยังไม่ได้ตีบวก", it.gem ? `ฝัง${HN.GEMS[it.gem][0]}` : "ช่องอัญมณีว่าง", S ? `ชุด${S.name}: ${S.desc}` : "ไม่มีชุดเซ็ต", `ราคาขาย ${sellPrice(it)} ทอง`];
    const sp = GR.spOf(it), T = GR.TYPES[it.ty], fx = GR.fxLines(it), info = [
      { html: `<b><em class="rk r${it.q}">${RARITY[it.q].short}</em>ค่าเสริม ${fx.length} อย่าง</b><span>${fx.length ? fx.join(" · ") : "แรงค์ E ไม่มีค่าเสริม · แรงค์ D ขึ้นไปสุ่มได้ 1-3 อย่าง"}</span>`, off: true, fn: () => {} },
      sp ? { html: `<b style="color:${RARITY[it.q].color}">★ ${sp.name}${sp.lv ? " (ขั้นสูง)" : ""}</b><span>${sp.text(sp.val)}</span>`, off: true, fn: () => {} }
         : T ? { html: `<b>★ ${GR.SPECIALS[T.sp].name} (ล็อก)</b><span>${T.name}แรงค์ A ขึ้นไปจะได้: ${GR.SPECIALS[T.sp].text(GR.SPECIALS[T.sp].v[0])}</span>`, off: true, fn: () => {} } : null,
    ].filter(Boolean);
    return choose(`${it.name}${it.up ? ` +${it.up}` : ""}`, rows.join(" · "), [
      ...info,
      worn ? { html: "<b>ถอดออก</b><span>กลับเข้ากระเป๋า</span>", fn: () => { unequip(B, slot); bagFix(); openBag(); } }
           : { html: `<b>ใส่</b><span>${bagDiff(it)}</span>`, fn: () => { equip(B, it); bagFix(); sfx("build"); openBag(); } },
      ...(!worn && it.slot === "charm" && B.eq.charm && B.eq.charm2 ? ["charm", "charm2"].map(sl => ({ html: `<b>ใส่แทน${SLOTS[sl]}</b><span>${B.eq[sl].name}</span>`, fn: () => { equip(B, it, sl); bagFix(); openBag(); } })) : []),
      ...(!worn && GR.offOK(it) ? [{ html: `<b>ใส่มือรอง</b><span>${DUAL_TXT}</span>`, fn: () => { equip(B, it, "off"); bagFix(); openBag(); } }] : []),
      { html: "<b>ตีบวกและฝังอัญมณี</b><span>ที่สมาคมนักล่า</span>", fn: () => openHunter({ it }) },
      ...(worn ? [] : [{ html: `<b>ขาย ${sellPrice(it)} ทอง</b>`, fn: () => { const k = B.items.indexOf(it); if (k >= 0) { B.items.splice(k, 1); B.gold += sellPrice(it); bagFix(); toast(`ขาย ${it.name} ได้ ${sellPrice(it)} ทอง`); } openBag(); } }]),
      back], () => {});
  }
  const sets = {}; for (const sl in SLOTS) { const it = B.eq[sl]; if (it && it.set !== undefined) sets[it.set] = (sets[it.set] || 0) + 1; }
  const setText = Object.entries(sets).filter(e => e[1] >= 2).map(([k, c]) => `ชุด${HN.SETS[k].name} ${c} ชิ้น`).join(" · ");
  const items = [];
  for (const slot in SLOTS) { const it = B.eq[slot]; items.push(it ? { html: `<small>${SLOTS[slot]}</small> ${line(it)}<span>${itemShort(it)}</span>`, fn: () => openBag({ it, slot }) } : { html: `<small>${SLOTS[slot]}</small> <b style="opacity:.55">ว่าง</b><span>ยังไม่ได้ใส่</span>`, off: true, fn: () => {} }); }
  const rest = [...B.items].sort((a, b) => itemScore(b) - itemScore(a));
  if (rest.some(it => { const c = B.eq[slotOf(B, it)]; return !c || itemScore(it) > itemScore(c); })) items.push({ html: "<b>ใส่ชุดที่ดีที่สุดให้อัตโนมัติ</b><span>เลือกชิ้นคะแนนสูงสุดของทุกช่อง</span>", fn: () => { for (let g = 0; g < 40; g++) { const it = [...B.items].sort((a, b) => itemScore(b) - itemScore(a)).find(x => { const c = B.eq[slotOf(B, x)]; return !c || itemScore(x) > itemScore(c); }); if (!it) break; equip(B, it); } bagFix(); sfx("build"); openBag(); } });
  for (const it of rest) items.push({ html: `${line(it)}<span>${KINDS[it.slot]} · ${bagDiff(it)}</span>`, fn: () => openBag({ it }) });
  const junk = B.items.filter(it => it.q === 0 && !it.up);
  if (junk.length) items.push({ html: `<b>ขายของแรงค์ E ทั้งหมด (${junk.length} ชิ้น)</b><span>ได้ ${junk.reduce((a, it) => a + sellPrice(it), 0)} ทอง</span>`, fn: () => { for (const it of junk) { B.items.splice(B.items.indexOf(it), 1); B.gold += sellPrice(it); } bagFix(); toast("ขายแล้ว ทองเข้ากระเป๋า"); openBag(); } });
  if (B.items.length) items.push({ html: `<b>ขายของที่ไม่ได้ใส่ทั้งหมด</b><span>ได้ ${B.items.reduce((a, it) => a + sellPrice(it), 0)} ทอง</span>`, fn: () => { B.gold += B.items.reduce((a, it) => a + sellPrice(it), 0); B.items.length = 0; bagFix(); toast("ขายแล้ว ทองเข้ากระเป๋า"); } });
  choose(`ของสวมใส่และกระเป๋า (${B.items.length}/30)`, `รวมจากของที่ใส่: โจมตี +${eqStat(act, "atk")} · กันภัย +${eqStat(act, "def")} · ชีวิต +${eqStat(act, "hp")}${setText ? " · " + setText : ""}${(() => { const G = GR.gearBonus(B), f = Object.keys(GR.AFFIX).filter(k => G[k] > 0).map(k => GR.affixText(k, Math.round(G[k] * 10) / 10)), sp = Object.keys(G.sp).map(k => "★" + GR.SPECIALS[k].name); return f.length || sp.length ? " · " + [...f, ...sp].join(" · ") : ""; })()} · แตะของเพื่อดูรายละเอียด ใส่ ถอด ขาย หรือตีบวก`, items, () => {});
}
// ตลาดกลาง: เลือกของแล้วเลือกราคา (ไม่ต้องพิมพ์)
function sellPick(it) {
  const B = act.bag, line = x => `${gearIc(x)}<b style="color:${RARITY[x.q].color}">${x.name}</b><span>${itemText(x)}</span>`, back = () => openTab("trade");
  if (!it) return choose("ตั้งขายในตลาดกลาง", "เลือกของที่จะขาย (ของที่ใส่อยู่ต้องถอดก่อน)", [...B.items].sort((a, b) => itemScore(b) - itemScore(a)).slice(0, 30).map(x => ({ html: line(x), fn: () => sellPick(x) })), back);
  const v = Math.max(10, itemValue(it) + (it.up || 0) * 15 * (it.q + 1)), done = label => r => { if (r.ok) { const i = B.items.indexOf(it); if (i >= 0) B.items.splice(i, 1); saveBag(); } toast(r.ok ? `${label} ${it.name} แล้ว` : r.error, r.ok ? "good" : "bad"); back(); };
  choose(`ตั้งราคา ${it.name}`, `ราคาแนะนำ ${v} ทอง · ขายทันทีอยู่ 2 วัน ประมูลอยู่ 1 วัน ไม่มีคนซื้อของจะกลับเข้ากระเป๋า`, [
    ...[0.6, 1, 1.5, 2.5, 4].map(k => ({ html: `<b>ขายทันที ${Math.round(v * k)} ทอง</b><span>${k < 1 ? "ลดราคา ขายไว" : k === 1 ? "ราคาแนะนำ" : `แพงกว่าแนะนำ ${k} เท่า`}</span>`, fn: () => order({ type: "auction", nation: me, item: it, min: Math.round(v * k), buy: Math.round(v * k) }, done("ตั้งขาย")) })),
    { html: `<b>เปิดประมูล เริ่ม ${Math.round(v * 0.5)} ทอง</b><span>ให้เพื่อนแข่งราคากัน</span>`, fn: () => order({ type: "auction", nation: me, item: it, min: Math.round(v * 0.5) }, done("ลงประมูล")) }], back);
}
$("bBag").onclick = () => openBag(); $("bHome").onclick = startHome; $("bParty").onclick = partyPick;
// สมาคมนักล่า: ระดับ ภารกิจ แต้มสถานะ ผังสกิล คลาสขั้นสูง ตีบวก ฝังอัญมณี ฉายา อันดับ
let hunterSent = -1;
function hunterSync() { const h = HN.H(act.bag), lv = act.hero ? act.hero.lvl : 0, key = `${h.rep}|${h.title}|${h.frame || 0}|${h.sst || ""}|${lv}`; if (me >= 0 && hunterSent !== key) { hunterSent = key; order({ type: "hunter", nation: me, rep: h.rep, title: h.title, fr: h.frame || 0, st: h.sst || "", lv }, () => {}); } }
// รับรางวัลฤดูกาลที่จบแล้ว: ทองผ่านเครดิตเซิร์ฟเวอร์ · ฉายา กรอบรูป พาหนะเก็บในกระเป๋า (ของเดิมไม่หาย)
// สงครามเมือง: ประกาศล่วงหน้า 10/30/60 นาที
function cwDeclare(nat) {
  choose(`ประกาศสงครามเมืองกับ${nat.name}`, `ใช้ทองคลัง ${CW.CW_COST} เป็นมัดจำ · รบ 15 นาทีที่ธงศึกหน้าเมืองหลวงของ${nat.name} · ยืนในวงธงเพื่อดันแต้มยึด (พากองทัพไปช่วยดันเร็วขึ้น) · หอรบ 2 หอยิงผู้บุกและทำให้ดันช้าลงจนกว่าจะพัง · ทหารรักษาเมืองจะออกมาสู้ · ยึดถึง 100% ชนะ ปล้นทอง 30% (สูงสุด 3,000) · หมดเวลาฝ่ายรับได้มัดจำไป`,
    CW.CW_PREP.map(t => ({ html: `<b>เริ่มในอีก ${t / 60} นาที</b><span>ให้เวลาทั้งสองฝ่ายเตรียมตัว</span>`, fn: () => order({ type: "cwDeclare", nation: me, target: nat.id, k: CW.CW_PREP.indexOf(t) }, r => { toast(r && r.ok ? `ประกาศสงครามเมืองแล้ว เริ่มในอีก ${t / 60} นาที` : (r && r.error) || "ไม่สำเร็จ", r && r.ok ? "good" : "bad"); renderCard(true); }) })), () => {});
}
const cwSeen = new Set();
function cwText() {                                  // แถบสถานะสงครามเมืองของเรา (และรางวัลแต้มฤดูกาลเมื่อชนะ)
  if (me < 0) return "";
  const C = CW.cwOf(sim); if (!C) return "";
  for (const w of C.list) if (w.state === "done" && w.win === me && !cwSeen.has(w.id) && (w.a === me || w.d === me)) { cwSeen.add(w.id); if (sim.t - w.doneAt < 120) { const h = HN.H(act.bag); h.rep += 150; saveBag(); toast(`ชนะสงครามเมือง! แต้มสมาคม +150${w.loot ? ` · คลังได้ทอง ${w.loot}` : ""}`, "good"); } }
  const w = CW.cwOpen(sim, me); if (!w) return "";
  const foe = sim.nations[w.a === me ? w.d : w.a].name, mm = t => `${Math.floor(t / 60)}:${String(Math.max(0, t) % 60).padStart(2, "0")}`;
  if (w.state === "prep") return `สงครามเมืองกับ${foe} เริ่มในอีก ${mm(w.start - sim.t)}`;
  return `${w.a === me ? "บุก" : "ป้องกัน"}${foe} · ยึด ${Math.floor(w.v)}% · หอรบ ${w.tw.filter(h => h > 0).length}/2 · เหลือ ${mm(w.end - sim.t)}`;
}
function seasonClaim() {
  if (me < 0) return;
  order({ type: "ssClaim", nation: me }, r => {
    if (!r || !r.ok) { toast((r && r.error) || "รับรางวัลไม่สำเร็จ", "bad"); return openHunter("rank"); }
    const R = SS.SS_REWARD[r.place], B = act.bag, h = HN.H(B);
    B.gold += R.gold; h.gems = (h.gems || 0) + R.gems; if (R.sp) h.spb = (h.spb || 0) + R.sp;
    if (r.place < 3) { h.frame = h.frame ? Math.min(h.frame, r.place + 1) : r.place + 1; h.sst = `${R.title} ${SS.ssLabel(r.n)}`; }
    if (R.mount) EX.mountGrant(B, R.mount);
    hunterSent = -1; hunterSync(); saveBag(); sfx("level"); toast(`รางวัลฤดูกาล ${SS.ssLabel(r.n)}: ${R.text}`, "good"); openHunter("rank");
  });
}
const ssLeft = n => { const ms = Math.max(0, SS.seasonEnd(n) - Date.now()), d = Math.floor(ms / 864e5), hh = Math.floor(ms / 36e5) % 24; return d ? `${d} วัน ${hh} ชม.` : `${hh} ชม. ${Math.floor(ms / 6e4) % 60} นาที`; };
// แผนภูมิวิญญาณ (ผังสกิลติดตัว) · back = เรียกตอนปิด
function openSoulUI(back) {
  const B = act.bag, h = HN.H(B), nat = me >= 0 ? me : act.hero ? act.hero.nation : 0;
  openSoul({ bag: B, h, nation: nat, lv: () => SK.empLv(h), total: () => HN.soulPts(h), rank: () => HN.rankOf(h), learn: id => HN.learn(B, id, nat),
    inFight: () => !!(act.hero && act.calm < 4), save: () => { if (act.hero) act.hero.hp = Math.min(act.hero.hp, maxHp(act, act.hero)); saveBag(); }, sfx, onClose: back });
}
// หน้าต่างสถานะ: ลงแต้มแล้วยืนยัน · ดูผลกับสกิลจริงของร่างนี้และความเร็วเทียบมอน
const STAT_MOBS = ["goblin", "orc", "wolf", "hound", "stormknight", "bloodknight"];
function openStatUI(back, tab) {
  const B = act.bag, h = HN.H(B), p = act.hero, nat = p ? p.nation : me >= 0 ? me : 0, cls = p ? p.cls : "sword", C = CLASSES[cls] || CLASSES.sword;
  const atkCd = C.atk.cd * BL.wmSpd(BL.wmLv(h, cls)), cat = t => { const c = SK.catOf(t); return c === "summon" ? "sum" : c === "buff" || c === "support" ? "buff" : "blast"; };
  const skills = () => { const ph = HN.CLS_PH[cls] === undefined ? 1 : HN.CLS_PH[cls], d = SK.clsDef(cls, B), L = Math.max(1, SK.skLv(B, SK.CLS)), lv = p ? p.lvl : SK.empLv(h), out = [{ n: "ตีปกติ", t: C.name, ph, cd: atkCd, cat: "atk" }, { n: d.name, t: "สกิลอาชีพ", ph, cd: d.cd * SK.skCdK(L), mp: SK.clsMp(L, lv), cat: d.type === "heal" || d.type === "guard" ? "buff" : "blast" }];
    for (const i of SK.slotsOf(nat)) { const df = i === SK.CLS ? null : SK.skDef(nat, i, null, h.ul), l = SK.skLv(B, i); if (df) out.push({ n: df.name, t: l ? `สกิลเผ่า ระดับ ${l}` : "สกิลเผ่า (ยังไม่ปลด)", ph: HN.NAT_PH[nat] ? HN.NAT_PH[nat][0] : 1, cd: df.cd * SK.skCdK(Math.max(1, l)), mp: SK.skMp(df, Math.max(1, l), lv), cat: cat(df.type) }); }
    return out; };
  openStat({ bag: B, h, cls, lvl: p ? p.lvl : SK.empLv(h), clsName: C.name, title: h.title ? HN.titleName(h.title) : null, hp: p ? [Math.max(0, p.hp), maxHp(act, p)] : null, mp: p ? [Math.max(0, act.mp), SK.manaMax(B, p.lvl)] : null, natName: PATHS[nat].race || PATHS[nat].name, speed: C.speed * (PATHS[nat].spd || 1), atkCd, skills,
    mobs: STAT_MOBS.filter(k => MONSTERS[k]).map(k => [MONSTERS[k].name, MONSTERS[k].speed]), dash: dashDist,
    save: () => { if (act.hero) act.hero.hp = Math.min(act.hero.hp, maxHp(act, act.hero)); saveBag(); badgeAt = 0; }, sfx, onClose: back, tab, trial: trialStart, wall: () => Date.now() });
}
// บททดสอบทักษะฝึกฝน (ก่อน Lv3): เข้าลานเฉพาะตัว (ใช้ระบบถ้ำ) · ผ่าน/ไม่ผ่านแล้วพาออกเอง
function trialStart(id) {
  const p = act.hero; if (!p) return toast("ต้องสิงร่างก่อนจึงจะเข้าบททดสอบได้", "bad");
  if (act.cave) return toast("ออกจากถ้ำหรือด่านที่อยู่ก่อน", "bad");
  if (!TRN.trCanTrial(act.bag, id)) return toast("ยังเข้าบททดสอบนี้ไม่ได้ (ต้องเป็น Lv2 และยังไม่ผ่าน)", "bad");
  closeHero(); enterCave(act, 3000 + TRN.TR_IDS.indexOf(id), 3, `บททดสอบ${TRN.TRAIN[id].name}`, { tag: "trial", tr: id, lvl: p.lvl });
  toast(`บททดสอบ${TRN.TRAIN[id].name}: ${TRN.TRAIN[id].trial}`, "good"); sfx("skill");
}
act.onTrain = (id, r) => {                          // ทักษะฝึกฝน: เลเวลขึ้น · แต้มครบรอสอบ · ปลดทักษะใหม่
  const nm = TRN.TRAIN[id].name;
  if (r.up) toast(`${nm} ขึ้น Lv${r.up}! · ${TRN.TRAIN[id].lv[r.up - 1]}`, "good");
  else if (r.ready) toast(`${nm} แต้มครบแล้ว · ผ่านบททดสอบเพื่อขึ้น Lv3 (เมนู > ตัวละคร > ทักษะฝึกฝน)`, "good");
  else if (r.open) toast(`ปลดทักษะ "${nm}" แล้ว · ${TRN.TRAIN[id].kind === "ติดตัว" ? "ทำงานเองตลอด ไม่ต้องใส่ปุ่ม" : "ใส่ปุ่มได้ที่เมนู > ปุ่ม"}`, "good");
  saveBag(); badgeAt = 0; sfx("level");
};
act.onTrial = (id, ok, x) => {
  toast(ok ? `ผ่านบททดสอบ${TRN.TRAIN[id].name}!${x >= 3 ? ` ขึ้น Lv3 แล้ว · ${TRN.TRAIN[id].lv[2]}` : " · สะสมแต้มให้ครบแล้วขึ้น Lv3 ทันที"}` : `ไม่ผ่านบททดสอบ${TRN.TRAIN[id].name}: ${x} · ลองใหม่ได้ทุกเมื่อ`, ok ? "good" : "bad");
  saveBag(); badgeAt = 0; sfx(ok ? "level" : "kill");
  setTimeout(() => { if (act.cave && act.cave.inst && act.cave.inst.tag === "trial") { leaveCave(act); saveBag(); } }, 2500);
};
function openHunter(page) {
  if (page === "stat") return openStatUI(() => { if ($("hmenu").style.display === "flex") openHero("char"); });
  if (act.hero && !page) return heroBack();          // ปุ่ม "กลับ" ของหน้าย่อย: กลับไปเมนูที่เปิดมา
  if (act.hero && page === "active") return openHero("skill");
  if (act.hero && (page === "forge" || (page && page.it))) { if (page.it) forgeSel = page.it; return openHero("forge"); }
  guideMark("hunt");
  const B = act.bag, h = HN.H(B), r = HN.rankOf(h), hero = act.hero, back = { html: "<b>‹ กลับ</b>", fn: () => openHunter() }, re = pg => () => { saveBag(); openHunter(pg); };
  for (const t of HN.achieve(B)) toast(`ได้ฉายา "${t.name}"`);
  hunterSync();
  if (page === "active") { const nat = me >= 0 ? sim.nations[me] : null, nm = i => (i === 3 ? (hero ? CLASSES[hero.cls].skill.name : "สกิลอาชีพ") : PATHS[nat ? nat.id : 0].skills[i].name);
    if (hero) HN.asSync(B, hero.lvl, nat);
    return choose(`สกิลกดใช้ · ตำราสกิล ${h.books || 0} เล่ม`, "สกิลต้องปลดล็อกด้วยเลเวลของร่างและบททดสอบ ปลดแล้วติดตัวคุณข้ามร่าง · ระดับขึ้นจากความชำนาญ คือใช้สกิลตอนมีศัตรูอยู่ใกล้ · ระดับ 1 แรง 60% พักนานขึ้น 30% ถึงระดับ 5 จึงแรงเต็ม 100% · ระดับ 3 ขึ้นไปต้องใช้ตำราสกิลทะลวงขั้น (ได้จากผู้เฝ้าดันเจี้ยน เกต และตัวหัวหน้า)",
      [...HN.AS_ORDER.map(i => { const L = HN.asLv(B, i), q = HN.AS_REQ[i], v = q.have(h, nat), g = L ? HN.asProg(B, i) : null, full = g && g.have >= g.need;
        return L ? { html: `<b>${nm(i)} · ระดับ ${L}/${HN.AS_MAX}</b><span>แรง ${Math.round(HN.asPow(L) * 100)}% · พัก ${Math.round(HN.asCd(L) * 100)}%${g ? ` · ความชำนาญ ${g.have}/${g.need}${g.bk ? ` · ทะลวงขั้นใช้ตำรา ${g.bk} เล่ม${full ? " · แตะเพื่อทะลวง" : ""}` : ""}` : " · สูงสุดแล้ว"}</span>`, off: !full || (h.books || 0) < g.bk, fn: () => { if (HN.asUp(B, i)) { toast(`${nm(i)} เป็นระดับ ${L + 1}`); sfx("level"); } re("active")(); } }
          : { html: `<b>ล็อก · ${nm(i)}</b><span>ร่างเลเวล ${q.lvl} (ตอนนี้ ${hero ? hero.lvl : "-"}) · ${q.text} (${Math.min(v[0], v[1])}/${v[1]})</span>`, off: true, fn: () => {} }; }), back]); }

  { const natH = me >= 0 ? sim.nations[me] : null, snm = i => (i === SK.CLS ? (hero ? CLASSES[hero.cls].skill.name : "สกิลอาชีพ") : (SK.skDef(natH ? natH.id : 0, i, null, h.ul) || { name: "สกิล" }).name), R = EX.runeBag(B), day = Math.floor(sim.t / CFG.DAY);
    const RC = { pow: "#ff9a6a", swift: "#7fe0c8", echo: "#c6a8ff", vamp: "#ff6a7a", split: "#ffc35a", pull: "#8fb0ff", nova: "#ffd27a" },
      rcol = id => EX.RUNES[id].el ? EX.ELEMENTS[EX.RUNES[id].el].color : RC[id] || "#ddd",
      chip = (id, n) => id ? `<i style="display:inline-block;width:auto;height:auto;white-space:nowrap;vertical-align:middle;font-style:normal;margin:2px 4px 2px 0;padding:1px 8px;border-radius:9px;border:1px solid ${rcol(id)};color:${rcol(id)}">${EX.RUNES[id].name}${n ? ` ×${n}` : ""}</i>` : `<i style="display:inline-block;width:auto;height:auto;white-space:nowrap;vertical-align:middle;font-style:normal;margin:2px 4px 2px 0;padding:1px 8px;border-radius:9px;border:1px dashed #777;color:#999">ช่องว่าง</i>`,
      slots = i => { const r = EX.runesOf(B, i); return chip(r[0]) + chip(r[1]); },
      elOf = i => { const r = EX.runesOf(B, i).find(id => EX.RUNES[id].el); if (r) return `ธาตุ${EX.ELEMENTS[EX.RUNES[r].el].name} (จากรูน)`; const e = i !== SK.CLS && me >= 0 ? EX.PATH_EL[me] : null; return e ? `ธาตุ${EX.ELEMENTS[e].name} (ประจำสาย)` : "ไม่มีธาตุ"; },
      own = Object.keys(EX.RUNES).filter(id => R.runes[id] > 0), bagLine = own.map(id => chip(id, R.runes[id])).join("") || "ยังไม่มีรูน · ได้จากผู้เฝ้าดันเจี้ยน ตัวหัวหน้า ท้าทายประจำวัน และซากปริศนา";
    if (page === "rune") return choose("รูนสลักสกิล", "แตะสกิล แล้วเลือกรูนใส่ · สกิลละ 2 ช่อง · รูนธาตุใส่ได้สกิลละ 1 อัน (เปลี่ยนธาตุของสกิล) · ศัตรูติดธาตุหนึ่งแล้วโดนอีกธาตุ แรงขึ้น 50%", [
      ...SK.slotsOf(natH ? natH.id : 0).filter(i => SK.skLv(B, i)).map(i => ({ html: `<b>${snm(i)} ›</b><span>${slots(i)}<br>${elOf(i)}</span>`, fn: () => openHunter("rune:" + i) })),
      { html: `<b>รูนในคลัง</b><span>${bagLine}</span>`, off: true, fn: () => {} }, back]);
    if (page && page.startsWith("rune:")) { const i = +page.slice(5), cur = EX.runesOf(B, i), curEl = cur.find(id => EX.RUNES[id].el),
        what = id => { if (EX.RUNES[id].el && curEl) return `แทน ${EX.RUNES[curEl].name} (ธาตุได้ 1 อัน)`; if (cur.length >= 2) return `ช่องเต็ม: แทน ${EX.RUNES[cur[0]].name}`; return "ใส่ช่องว่าง"; };
      return choose(`รูนของ ${snm(i)}`, `ตอนนี้: ${cur.map(id => EX.RUNES[id].name).join(" + ") || "ยังว่างทั้ง 2 ช่อง"} · ${elOf(i)} · รูนที่ถอดออกจะคืนเข้าคลัง`, [
        ...cur.map(id => ({ html: `<b>✕ ถอด ${EX.RUNES[id].name}</b><span>${EX.RUNES[id].desc} · คืนเข้าคลัง</span>`, cls: "", fn: () => { EX.removeRune(B, i, id); re("rune:" + i)(); } })),
        ...own.filter(id => !cur.includes(id)).map(id => ({ html: `<b>＋ ใส่ <span style="color:${rcol(id)};display:inline">${EX.RUNES[id].name}</span> · มี ${R.runes[id]}</b><span>${EX.RUNES[id].desc}<br>→ ${what(id)}</span>`, fn: () => { EX.setRune(B, i, id); toast(`ใส่${EX.RUNES[id].name}ที่${snm(i)}แล้ว`, "good"); re("rune:" + i)(); } })),
        ...(own.filter(id => !cur.includes(id)).length ? [] : [{ html: `<b>ไม่มีรูนให้ใส่เพิ่ม</b><span>ได้จากผู้เฝ้าดันเจี้ยน ตัวหัวหน้า ท้าทายประจำวัน และซากปริศนา</span>`, off: true, fn: () => {} }]),
        { html: "<b>‹ กลับไปรายการสกิล</b>", fn: () => openHunter("rune") }], () => openHunter("rune"), `<div style="text-align:center;padding:4px 0">${slots(i)}</div>`); }
    if (page === "form") { const L = EX.awakeLv(B), mt = EX.mountOf(B);
      return choose("ร่างตื่นพลังและพาหนะ", `ตื่นพลัง: ตีศัตรูและโดนตีจะสะสมเกจ เต็ม 100% แล้วกดปุ่ม "ตื่นพลัง" ได้ ${EX.AWAKE_TIME} วินาที โจมตีแรงขึ้น เร็วขึ้น 20% พักสกิลสั้นลง 30% · พาหนะ: ขี่แล้วเดินทางเร็วขึ้น ลงเองเมื่อโจมตี ใช้สกิล หรือโดนตี ขี่ในถ้ำไม่ได้ · ผลึกใต้พิภพ ${h.shard || 0} · ขนนกฟ้า ${h.feather || 0}`, [
        { html: `<b>ร่างตื่นพลัง ขั้น ${L}/${EX.AWAKE_MAX}</b><span>โจมตี ×${EX.awakePow(L).toFixed(2)}${L < EX.AWAKE_MAX ? ` · อัปเป็นขั้น ${L + 1}: ผลึกใต้พิภพ ${EX.awakeCost(L)} (มี ${h.crys || 0} · ได้จากบอสเกต)` : " · สูงสุดแล้ว"}</span>`, off: L >= EX.AWAKE_MAX || (h.crys || 0) < EX.awakeCost(L), fn: () => { if (EX.awakeUp(B)) { toast(`ร่างตื่นพลังเป็นขั้น ${L + 1}`); sfx("level"); } re("form")(); } },
        ...(mt ? [{ html: `<b>อัปพาหนะ ขั้น ${mt.lvl}/${EX.MOUNT_MAX}</b><span>ทุกตัวเร็วขึ้น · ${mt.lvl < EX.MOUNT_MAX ? `อัปเป็นขั้น ${mt.lvl + 1}: ขนนกฟ้า ${EX.mountCost(mt.lvl)} (มี ${h.feather || 0} · ได้จากบอสเกต)` : "สูงสุดแล้ว"}</span>`, off: mt.lvl >= EX.MOUNT_MAX || (h.feather || 0) < EX.mountCost(mt.lvl), fn: () => { if (EX.mountUp(B)) { toast(`พาหนะเป็นขั้น ${mt.lvl}`); sfx("level"); } re("form")(); } }] : []),
        ...Object.keys(EX.MOUNTS).map(k => { const D = EX.MOUNTS[k], own = mt && mt.own.includes(k);
          return own ? { html: `<b>${mt.kind === k ? "✔ " : ""}${D.name}</b><span>${D.desc} · เร็ว ×${EX.mountSpeed(mt.lvl, k).toFixed(2)}${mt.kind === k ? " · ใช้อยู่" : " · แตะเพื่อเปลี่ยนมาขี่ตัวนี้"}</span>`, off: mt.kind === k, fn: () => { EX.mountPick(B, k); act.mounted = false; re("form")(); } }
            : D.season ? { html: `<b>${D.name}</b><span>รางวัลอันดับ 1 ของฤดูกาล</span>`, off: true, fn: () => {} }
            : D.shade ? { html: `<b>${D.name}</b><span>${me === 1 ? `ผูกเงา${MONSTERS[D.from].name}ที่ล้มในดันชั้น 70–200 แล้วจะได้มาขี่` : "เฉพาะสายเงา: ผูกเงาบอสสัตว์ยักษ์ในดันชั้น 70–200"}</span>`, off: true, fn: () => {} }
            : { html: `<b>ซื้อ ${D.name}</b><span>${D.desc} · ${D.price * PR.feeK(B)} ทอง${D.feather ? ` + ขนนกฟ้า ${D.feather}` : ""}</span>`, off: B.gold < D.price * PR.feeK(B) || (h.feather || 0) < D.feather, fn: () => { if (EX.mountBuy(B, k)) { toast(`ได้${D.name}แล้ว กดปุ่ม "ขี่พาหนะ" ทางซ้ายของจอ`, "good"); sfx("coin"); } re("form")(); } }; }),
        back]); }
    if (page === "crew") { const L = EX.crewOf(B), got = EX.crewCollect(B, day); if (got.n) { toast(`ลูกน้อง ${got.n} ตัวกลับจากหาของ ได้ ${got.gold} ทอง`, "good"); sfx("coin"); }
      return choose(`ลูกน้องสะสม ${L.length}/${EX.CREW_MAX}`, `ล้มตัวหัวหน้า (โอกาส 10%) หรือผู้เฝ้าดันเจี้ยน (20%) เพื่อจับเป็นลูกน้อง อยู่กับคุณถาวรแม้เปลี่ยนร่าง · ได้ชนิดซ้ำดาวจะขึ้น (สูงสุด ${EX.STAR_MAX} ดาว) · พาออกรบได้ ${EX.TEAM_MAX} ตัว ตัวที่ออกรบได้ประสบการณ์ · ตัวที่เหลือส่งไปหาของได้ 1 วัน · การจัดทีมมีผลตอนเข้าร่างครั้งถัดไป`, [
        ...L.map(c => { const D = MONSTERS[c.kind], st = EX.crewStats(c, D, c.kind === "boss" || c.kind === "dgboss" || c.kind === "wboss"); return { html: `<b>${c.on ? "⚔ " : c.away ? "… " : ""}${D.name} ${"★".repeat(c.star)} ลว.${c.lvl}</b><span>พลังชีวิต ${st.hp} · โจมตี ${Math.round(st.dmg)} · ${c.away ? (day >= c.away ? "กลับมาแล้ว" : "ไปหาของ กลับพรุ่งนี้") : c.on ? "อยู่ในทีมออกรบ" : "พักอยู่"}</span>`, fn: () => openHunter("crew:" + c.id) }; }),
        ...(L.length ? [] : [{ html: "<b>ยังไม่มีลูกน้อง</b><span>ออกไปล้มตัวหัวหน้า (ตัวที่มีชื่อสีทอง) ดู</span>", off: true, fn: () => {} }]), back]); }
    if (page && page.startsWith("crew:")) { const c = EX.crewOf(B).find(q => q.id === +page.slice(5)); if (!c) return openHunter("crew"); const D = MONSTERS[c.kind];
      return choose(`${D.name} ${"★".repeat(c.star)} ลว.${c.lvl}`, `ประสบการณ์ ${c.xp}/${EX.crewNeed(c)}`, [
        { html: `<b>${c.on ? "ให้พัก" : "พาออกรบ"}</b><span>${c.on ? "ออกจากทีม" : `ทีมมีได้ ${EX.TEAM_MAX} ตัว`}</span>`, off: !!c.away || (!c.on && EX.crewOf(B).filter(q => q.on).length >= EX.TEAM_MAX), fn: () => { EX.crewToggle(B, c.id); re("crew")(); } },
        { html: "<b>ส่งไปหาของ 1 วัน</b><span>กลับมาพร้อมทองและประสบการณ์</span>", off: !!c.away, fn: () => { EX.crewSend(B, c.id, day); toast(`${D.name}ออกไปหาของแล้ว`); re("crew")(); } },
        { html: "<b>ปล่อยไป</b><span>เอาคืนไม่ได้</span>", off: !!c.away, fn: () => choose(`ปล่อย${D.name}ไปจริงไหม`, "เอาคืนไม่ได้", [{ html: "<b>ปล่อย</b>", fn: () => { EX.crewFree(B, c.id); re("crew")(); } }, { html: "<b>ไม่ปล่อย</b>", fn: () => openHunter("crew") }]) },
        { html: "<b>กลับ</b>", fn: () => openHunter("crew") }]); }
    if (page === "daily") { const md = EX.dailyMod(sim.world.seed, day), done = h.dc && h.dc.d === day;
      return choose(`ท้าทายประจำวัน · ${md.name}`, `${md.desc} · ด่านเดียวกันทุกคนในวันนี้ จับเวลาตั้งแต่เข้าจนล้มผู้เฝ้า · ผ่านครั้งแรกของวันได้ทอง รูน 1 อัน และแต้มสมาคม 30 · เวลาจะประกาศในแชตให้เพื่อนเทียบ${done ? ` · วันนี้ทำได้ดีที่สุด ${h.dc.best.toFixed(1)} วินาที` : ""}`, [
        { html: `<b>${done ? "ลองทำเวลาใหม่" : "เข้าท้าทาย"}</b><span>ศัตรูเลเวลเท่าร่างของคุณ</span>`, off: !hero || !!act.cave, fn: () => enterDaily() }, back]); }
    if (page === "play") { const room = EX.betRoom(B, day), stake = s => ({ html: `<b>เดิมพัน ${s} ทอง</b>`, off: B.gold < s || room < s, fn: () => openHunter("play:" + s) });
      return choose("ลานละเล่น", `เดิมพันได้อีก ${room} ทองในวันนี้ (วันละ ${EX.BET_CAP}) · ทอยเต๋าสูงต่ำ ชนะได้ 1.9 เท่า · แข่งพาหนะ เลือก 1 ใน 4 ชนะได้ 3.5 เท่า`, [stake(20), stake(50), stake(100), back]); }
    if (page && page.startsWith("play:")) { const s = +page.slice(5), names = ["หมาป่าเทา", "กวางเขาเงิน", "หมูป่าเหล็ก", "นกกระจอกยักษ์"];
      const dice = hi => () => { const d = 1 + Math.floor(Math.random() * 6), win = hi ? d >= 4 : d <= 3; if (EX.bet(B, day, s, win, 1.9)) { toast(`ทอยได้ ${d} · ${win ? `ชนะ ได้ ${Math.round(s * 1.9)} ทอง` : `แพ้ เสีย ${s} ทอง`}`, win ? "good" : "bad"); sfx(win ? "coin" : "bad"); } re("play")(); };
      const race = k => () => { const w = Math.floor(Math.random() * 4), win = w === k; if (EX.bet(B, day, s, win, 3.5)) { toast(`${names[w]}เข้าเส้นชัย · ${win ? `ชนะ ได้ ${Math.round(s * 3.5)} ทอง` : `แพ้ เสีย ${s} ทอง`}`, win ? "good" : "bad"); sfx(win ? "coin" : "bad"); } re("play")(); };
      return choose(`เดิมพัน ${s} ทอง`, "เลือกเกม", [{ html: "<b>ทอยเต๋า: สูง (4-6)</b>", fn: dice(true) }, { html: "<b>ทอยเต๋า: ต่ำ (1-3)</b>", fn: dice(false) }, ...names.map((nm, k) => ({ html: `<b>แข่งพาหนะ: ${nm}</b>`, fn: race(k) })), { html: "<b>กลับ</b>", fn: () => openHunter("play") }]); }
  }
  if (page === "tree") return openSoulUI(() => openHunter());
  if (page === "adv") { const cls = hero ? hero.cls : null, cur = cls ? HN.advOf(B, cls) : null, t = cls ? HN.advTier(B, cls) : 0, nx = cls ? HN.advNext(B, cls) : null, nl = HN.advNextLv(t);
    const evo = cls ? SK.clsDef(cls, B) : null, upB = nx ? [{ html: `<b>เลื่อนขั้น ${t + 1}: ${nx.name}</b><span>${nx.desc}${hero.lvl < nl ? ` · ต้องเลเวล ${nl}` : ""}</span>`, off: hero.lvl < nl, fn: () => { if (HN.advanceUp(B, cls, hero.lvl)) { toast(`เลื่อนขั้นเป็น${nx.name}แล้ว`); sfx("level"); hero.hp = maxHp(act, hero); saveBag(); } re("adv")(); } }] : [];
    if (hero && cur) return choose("คลาสขั้นสูง", `${CLASSES[cls].name} ขั้น ${t}: "${HN.advName(B, cls)}" · สกิลอาชีพ "${evo.name}" · ${t >= 3 ? "ถึงขั้นสูงสุดแล้ว" : `ขั้นต่อไปที่เลเวล ${nl}`} · ตอนนี้เลเวล ${hero.lvl}/${HN.LV_CAP}`, [...upB, back]);
    return choose("คลาสขั้นสูง", !hero ? "ต้องอยู่ในร่างผู้กล้า" : cur ? `${CLASSES[cls].name} ของคุณเป็น "${cur.name}" แล้ว (${cur.desc})` : `ร่างคลาส${CLASSES[cls].name}เลเวล ${HN.ADV_LVL} ขึ้นไปเลือกได้ 1 ทาง เลือกแล้วเปลี่ยนไม่ได้ และติดตัวคุณกับคลาสนี้ตลอด · ตอนนี้เลเวล ${hero.lvl}`,
      [...(hero && !cur ? HN.ADV[cls].map((a, i) => ({ html: `<b>${a.name}</b><span>${a.desc}</span>`, off: hero.lvl < HN.ADV_LVL, fn: () => { if (HN.advance(B, cls, hero.lvl, i)) { toast(`เลื่อนเป็น${a.name}แล้ว`); sfx("level"); hero.hp = maxHp(act, hero); } re()(); } })) : []), back]); }
  if (page === "title") return choose("ฉายาและความสำเร็จ", `ได้แล้ว ${h.got.length}/${HN.ACH.length} · ทุกความสำเร็จเพิ่มโจมตีและชีวิต 1% · แตะฉายาที่ได้แล้วเพื่อใช้แสดง`, [...HN.ACH.map(a => ({ html: `<b>${h.got.includes(a.id) ? (h.title === a.id ? "● " : "") + a.name : "???"}</b><span>${a.desc}</span>`, off: !h.got.includes(a.id), fn: () => { h.title = a.id; re("title")(); } })), back]);
  if (page === "rank") {                              // ฤดูกาลและอันดับ
    const c = SS.ssOf(sim), w = sim.realm && sim.realm.ssPrev, rk = SS.ssRank(c), pl = w ? SS.ssPlace(w, me) : -1, rows = [];
    const who = (id, i) => { const q = sim.nations[id], H2 = q.hunter || {}; return `<b style="${H2.fr ? `color:${SS.FRAMES[H2.fr]}` : ""}">${i + 1}. ${q.name}${H2.st ? ` · ${H2.st}` : ""}</b>`; };
    if (pl >= 0 && !w.got[me]) rows.push({ html: `<b>รับรางวัลฤดูกาล ${SS.ssLabel(w.n)} · ${pl < 3 ? `อันดับ ${pl + 1}` : "ผู้ร่วมฤดูกาล"}</b><span>${SS.SS_REWARD[pl].text}</span>`, fn: seasonClaim });
    rk.forEach((x, i) => { const H2 = sim.nations[x.id].hunter || {}; rows.push({ html: `${who(x.id, i)}<span>แต้มฤดูกาล ${x.pts.toLocaleString()}${H2.lv ? ` · เลเวล ${H2.lv}` : ""} · ระดับ ${HN.HRANKS[HN.rankOf({ rep: H2.rep || 0 })]}${x.id === me ? " · คุณ" : ""}</span>`, off: true, fn: () => {} }); });
    if (!rk.length) rows.push({ html: `<b>ฤดูกาลนี้ยังไม่มีใครได้แต้ม</b><span>ทำภารกิจสมาคม ล่าบอส เคลียร์เกต เพื่อเก็บแต้มสมาคม</span>`, off: true, fn: () => {} });
    if (w) rows.push({ html: `<b>ผลฤดูกาล ${SS.ssLabel(w.n)}</b><span>${w.rank.slice(0, 3).map((id, i) => `${i + 1}. ${sim.nations[id].name} (${w.pts[id]})`).join(" · ") || "ไม่มีผู้ได้แต้ม"}</span>`, off: true, fn: () => {} });
    rows.push({ html: `<b>อันดับนักล่าตลอดกาล</b><span>เรียงตามแต้มสมาคมทั้งหมด</span>`, fn: re("rankAll") });
    return choose(c ? `ฤดูกาล ${SS.ssLabel(c.n)} · เหลือ ${ssLeft(c.n)}` : "อันดับ", `ฤดูกาลละ 4 สัปดาห์ นับแต้มสมาคมที่ได้เพิ่มในฤดูกาล · อันดับ 1–3 ได้ฉายาและกรอบชื่อ อันดับ 1 ได้พาหนะหมาป่าสุริยัน · ทุกคนที่ได้แต้มได้ทองและอัญมณี · เลเวลและของเดิมไม่รีเซ็ต`, [...rows, back]);
  }
  if (page === "rankAll") return choose("อันดับนักล่าในโลกนี้", "นับจากแต้มสมาคมของผู้เล่นแต่ละประเทศ", [...sim.nations.filter(q => !q.dormant && q.hunter).sort((a, b) => b.hunter.rep - a.hunter.rep).map((q, i) => ({ html: `<b>${i + 1}. ${q.name} · ระดับ ${HN.HRANKS[HN.rankOf(q.hunter)]}</b><span>แต้มสมาคม ${q.hunter.rep}${q.hunter.title ? ` · "${HN.titleName(q.hunter.title)}"` : ""}</span>`, off: true, fn: () => {} })), back]);
  if (page === "forge") { const all = [...Object.values(B.eq).filter(Boolean), ...B.items];
    return choose(`ตีบวกและฝังอัญมณี · ทอง ${Math.floor(B.gold)} · อัญมณี ${h.gems}`, "ตีบวกเพิ่มค่าของ 10% ต่อขั้น ถึง +10 · อาวุธเพิ่มดาเมจผู้กล้า 3% ต่อขั้น ชิ้นอื่นเพิ่มชีวิต 1% ต่อขั้น · ตั้งแต่ +3 มีโอกาสพลาด (เสียทองแต่ของไม่แตก) และตั้งแต่ +8 พลาดแล้วลด 1 ขั้น · อัญมณีได้จากตัวหัวหน้า ผู้เฝ้าดันเจี้ยน และเหมืองเหล็กขั้น 2", [...all.map(it => ({ html: `${gearIc(it)}<b style="color:${RARITY[it.q].color}">${it.name}</b><span>${itemText(it)}</span>`, fn: () => openHunter({ it }) })),
      ...(me >= 0 && sim.nations[me].gems ? [{ html: `<b>เบิกอัญมณีจากคลังประเทศ</b><span>ในคลังมี ${sim.nations[me].gems} เม็ด</span>`, fn: () => order({ type: "gemOut", nation: me, n: sim.nations[me].gems }, x => { if (x.ok) h.gems += x.n; re("forge")(); }) }] : []), back]); }
  if (page && page.it) { const it = page.it, up = it.up || 0, again = () => { if (hero) hero.hp = Math.min(hero.hp, maxHp(act, hero)); saveBag(); openHunter({ it }); };
    return choose(`${it.name}`, `${itemText(it)} · ทอง ${Math.floor(B.gold)} · อัญมณี ${h.gems}`, [
      { html: up >= HN.MAX_UP ? "<b>ตีบวกถึง +10 แล้ว</b>" : `<b>ตีบวกเป็น +${up + 1}</b><span>${HN.upPrice(it)} ทอง · โอกาสสำเร็จ ${Math.round(HN.UP_CHANCE[up] * 100)}%</span>`, off: up >= HN.MAX_UP || B.gold < HN.upPrice(it), fn: () => { const x = HN.upgrade(B, it, act.rand()); toast(!x.ok ? x.error : x.win ? `สำเร็จ! เป็น +${x.up}` : `พลาด เหลือ +${x.up}`); sfx(x.win ? "build" : "error"); again(); } },
      ...Object.entries(HN.GEMS).map(([k, g]) => ({ html: `<b>ฝัง${g[0]}</b><span>${k === "atk" && !HN.GEM_ATK[it.slot] ? `ชิ้นนี้นับเป็นชีวิต +${HN.gemBonus({ ...it, gem: k }, "hp")}` : `${g[1]} +${HN.gemBonus({ ...it, gem: k }, k)}`}${it.gem ? " (แทนเม็ดเดิม)" : ""} · ใช้อัญมณี 1 เม็ด</span>`, off: h.gems < 1 || it.gem === k, fn: () => { HN.socket(B, it, k); sfx("good"); again(); } })),
      { html: "<b>กลับ</b>", fn: () => openHunter("forge") }]); }
  if (hero) return heroBack();                     // หน้ารวมสมาคมเดิมซ้ำกับเมนูผู้กล้าทั้งหมด: กลับไปเมนูที่เปิดมาแทน
  const qs = HN.quests(B, sim.world.seed, sim.t), next = HN.HRANK_REP[r + 1], bk = HN.bountyKind(sim.world.seed, Math.floor(sim.t / CFG.DAY)), sets = HN.setsWorn(B);
  choose(`สมาคมนักล่า · ระดับ ${HN.HRANKS[r]}${h.title ? ` · "${HN.titleName(h.title)}"` : ""}`, `แต้มสมาคม ${h.rep}${next ? ` (ระดับถัดไป ${next})` : " (สูงสุด)"} · ล่าไปแล้ว ${h.kills} ตัว · ค่าหัววันนี้: ${MONSTERS[bk].name} (ทอง +50% แต้ม +2)${sets.length ? " · ชุด: " + sets.join(", ") : ""} · ระดับยิ่งสูงโจมตียิ่งแรง (+2% ต่อระดับ)`, [
    ...(h.lvls >= 1 && !h.cb ? [{ html: `<b>รับของชดเชยการรีเซ็ตโลก</b><span>${hero ? `กู้เลเวลร่างนี้เป็น ${Math.max(hero.lvl, Math.min(60, h.lvls + 1))} · ของหายาก 3 ชิ้น · ทอง 250 · แต้มสกิล 2 แต้ม · ${PATHS[me].unit.name} 3 หน่วยและเสบียงให้เมือง · รับได้ครั้งเดียว` : "ต้องอยู่ในร่างผู้กล้า"}</span>`, off: !hero, fn: () => comeback() }] : []),
    ...qs.map((q, i) => ({ html: `<b>${q.done ? "✔ " : ""}ภารกิจ: ${HN.questText(q)}</b><span>${q.done ? "รับรางวัลแล้ว" : `${Math.min(q.have, q.need)}/${q.need} · รางวัล แต้มสมาคม ${q.rep}${q.have >= q.need ? " · แตะเพื่อรับ" : ""}`}</span>`, off: q.done || q.have < q.need, fn: () => { const x = HN.claimQuest(B, i); if (x) { toast(`รับรางวัล ${x.gold} ทอง แต้มสมาคม +${x.rep}`); if (x.all) toast("ทำภารกิจประจำวันครบ ได้แต้มสถานะอิสระ 3 แต้ม", "good"); sfx("coin"); } re()(); } })),
    { html: `<b>สนามประลอง · ท้าดวล</b><span>ดวลกับเพื่อนด้วยเลเวลและของจริง แพ้ไม่ตาย ของไม่ตก · ชนะ ${h.duW || 0} แพ้ ${h.duL || 0}</span>`, fn: () => duelPick() },
    { html: `<b>หน้าต่างสถานะ</b><span>เหลือ ${HN.statLeft(h)} แต้ม · พลัง ${HN.stEff(h).str} อึด ${HN.stEff(h).vit} ว่องไว ${HN.stEff(h).agi} ปัญญา ${HN.stEff(h).int} สัมผัส ${HN.stEff(h).per}</span>`, fn: () => openStatUI(() => openHunter()) },
    { html: `<b>สกิลกดใช้</b><span>ปลดแล้ว ${HN.AS_ORDER.filter(i => HN.asLv(B, i)).length}/4 · ตำราสกิล ${h.books || 0} เล่ม</span>`, fn: () => openHunter("active") },
    { html: `<b>รูนสลักสกิล</b><span>เปลี่ยนธาตุและผลของสกิล · มีรูน ${Object.values(EX.runeBag(B).runes).reduce((a, b) => a + b, 0)} อัน</span>`, fn: () => openHunter("rune") },
    { html: `<b>ร่างตื่นพลังและพาหนะ</b><span>ตื่นพลังขั้น ${EX.awakeLv(B)} · ${EX.mountOf(B) ? EX.mountDef(B).name + " ขั้น " + EX.mountOf(B).lvl : "ยังไม่มีพาหนะ"}</span>`, fn: () => openHunter("form") },
    { html: `<b>ท้าทายประจำวัน</b><span>${EX.dailyMod(sim.world.seed, Math.floor(sim.t / CFG.DAY)).name}${h.dc && h.dc.d === Math.floor(sim.t / CFG.DAY) ? ` · ดีที่สุด ${h.dc.best.toFixed(1)} วิ` : " · ยังไม่ได้ทำวันนี้"}</span>`, fn: () => openHunter("daily") },
    { html: `<b>ซากปริศนา</b><span>${EX.puzzleReady(B, Math.floor(sim.t / CFG.DAY)) ? "จำลำดับสัญลักษณ์ ได้รูน · วันละครั้ง" : "วันนี้ไขไปแล้ว"}</span>`, off: !EX.puzzleReady(B, Math.floor(sim.t / CFG.DAY)), fn: () => puzzleStart() },
    { html: "<b>ลานละเล่น</b><span>ทอยเต๋า แข่งพาหนะ เดิมพันทอง</span>", fn: () => openHunter("play") },
    { html: `<b>คลาสขั้นสูง</b><span>${hero ? (HN.advOf(B, hero.cls) ? HN.advName(B, hero.cls) : `เลือกได้เมื่อร่างเลเวล ${HN.ADV_LVL}`) : "ต้องอยู่ในร่างผู้กล้า"}</span>`, fn: () => openHunter("adv") },
    { html: `<b>ตีบวกและฝังอัญมณี</b><span>ทอง ${Math.floor(B.gold)} · อัญมณี ${h.gems}</span>`, fn: () => openHunter("forge") },
    { html: `<b>ฉายาและความสำเร็จ</b><span>${h.got.length}/${HN.ACH.length}</span>`, fn: () => openHunter("title") },
    { html: `<b>ฤดูกาลและอันดับ</b><span>${SS.ssOf(sim) ? `ฤดูกาล ${SS.ssLabel(SS.ssOf(sim).n)} · เหลือ ${ssLeft(SS.ssOf(sim).n)}` : "ดูอันดับผู้เล่นทุกประเทศ"}</span>`, fn: () => openHunter("rank") },
  ], () => {});
}
$("bHunt").onclick = () => openHero();
const armySave = () => act.army.filter(u => u.pid === undefined).slice(0, 400).map(u => ({ sum: u.sum, kind: u.kind, name: u.name, max: u.max, dmg: u.dmg, speed: u.speed, tint: u.tint, dead: u.dead, in: u.in, lvl0: u.lvl0, elite: u.elite, so: u.so }));    // เงาที่เป็นประชาชนไม่ต้องเก็บ สร้างใหม่จากคนในเมืองทุกครั้งที่สิงร่าง
const saveBag = () => { if (act.hero) { const h = HN.H(act.bag); if (!(h.lvls >= act.hero.lvl - 1)) h.lvls = act.hero.lvl - 1; } if (net) net.save({ bag: act.bag, army: armySave(), fog: fogPack() }); };

/* ---------- ระบบเสริม: ท้าทายประจำวัน ปริศนา ---------- */
function enterDaily() {
  const hero = act.hero; if (!hero || act.cave) return toast("ต้องอยู่ในร่างผู้กล้าและอยู่นอกถ้ำ");
  const day = Math.floor(sim.t / CFG.DAY), md = EX.dailyMod(sim.world.seed, day), lvl = Math.max(3, hero.lvl);
  enterCave(act, 2000 + day, 3, `ท้าทายประจำวัน: ${md.name}`, { tag: "daily", day, mod: md.id, lvl, boss: { kind: "dgboss", name: "ผู้คุมบททดสอบ", hp: MONSTERS.dgboss.hp * (0.5 + lvl * 0.1), dmg: MONSTERS.dgboss.dmg * (0.6 + lvl * 0.05) } });
  toast(`${md.name}: ${md.desc} · เริ่มจับเวลาแล้ว`);
}
function instExtra(inst, h) {                        // รางวัลของแดนพิเศษ คืน true ถ้าจัดการแล้ว
  if (inst.tag === "daily") {
    const secs = (act.cave && act.cave.time) || 0, r = EX.dailyDone(act.bag, inst.day, secs), md = EX.DAILY_MODS.find(m => m.id === inst.mod);
    if (r.first) { const g = 60 + inst.lvl * 10; act.bag.gold += g; h.rep += 30; toast(`ผ่านท้าทายประจำวันใน ${secs.toFixed(1)} วินาที · ได้ทอง ${g} รูน 1 อัน แต้มสมาคม 30`, "good"); }
    else toast(`เวลา ${secs.toFixed(1)} วินาที · ดีที่สุดวันนี้ ${r.best.toFixed(1)} วินาที`, "good");
    if (net) net.chat(`ผ่านท้าทายประจำวัน (${md ? md.name : ""}) ใน ${secs.toFixed(1)} วินาที`);
    return true;
  }
  return false;
}
function puzzleStart() {
  const B = act.bag, h = HN.H(B), day = Math.floor(sim.t / CFG.DAY);
  if (!EX.puzzleReady(B, day)) return toast("วันนี้ไขปริศนาไปแล้ว พรุ่งนี้ (วันในเกม) มาใหม่");
  const len = 4 + Math.min(3, HN.rankOf(h)), seq = EX.puzzle(sim.world.seed, day, h.kills % 97, len);
  const lose = () => { saveBag(); toast("ลำดับผิด ประตูซากโบราณปิดลง พรุ่งนี้ลองใหม่", "bad"); sfx("bad"); };
  const win = () => { const id = EX.addRune(B, Math.random()); B.gold += 40; h.rep += 30; saveBag(); sfx("level"); toast(`ไขปริศนาสำเร็จ · ได้${EX.RUNES[id].name} ทอง 40 แต้มสมาคม 30`, "good"); };
  const ask = k => choose(`สัญลักษณ์ตัวที่ ${k + 1} จาก ${len}`, "แตะสัญลักษณ์ตามลำดับที่จำไว้ ผิดครั้งเดียวจบ", EX.GLYPHS.map((g, j) => ({ html: `<b style="font-size:24px">${g}</b>`, fn: () => (j !== seq[k] ? lose() : k + 1 === len ? win() : ask(k + 1)) })));
  EX.puzzleMark(B, day);
  choose("ซากปริศนา: จำลำดับสัญลักษณ์", `จำลำดับนี้ให้ได้ แล้วกดเริ่มตอบ (ได้วันละครั้ง ยิ่งระดับนักล่าสูงยิ่งยาว)`, [{ html: `<b style="font-size:26px;letter-spacing:0">${seq.map(i => EX.GLYPHS[i]).join(" ")}</b>`, off: true, fn: () => {} }, { html: "<b>จำได้แล้ว เริ่มตอบ</b>", fn: () => ask(0) }]);
}
/* ---------- มหาสมบัติของโลก: สมบัติเอกและโรงประมูล สิ่งมหัศจรรย์ ทหารรับจ้าง (แตะธงมุมซ้ายบน) ---------- */
function grandMenu(page) {
  if (me < 0) return; const G = grand(sim), nat = sim.nations[me], back = { html: "<b>กลับ</b>", fn: () => grandMenu() }, done = pg => r => { if (!r.ok) toast(r.error, "bad"); else sfx("coin"); grandMenu(pg); };
  if (page === "relic") { const A = G.auc;
    return choose("สมบัติเอกและโรงประมูล", "สมบัติเอกมีชิ้นเดียวทั้งโลก ได้จากการทำความเสียหายอันดับ 1 ตอนปราบบอสโลก · เจ้าของเปิดประมูลได้ ทุกประเทศเสนอราคาด้วยทองในคลัง ปิดใน 1 วันในเกม", [
      ...G.relics.map(r => ({ html: `<b>${GRELICS[r.id].name}</b><span>${GRELICS[r.id].desc} · ${r.owner < 0 ? "ยังไม่มีเจ้าของ" : r.owner === me ? "เป็นของคุณ · แตะเพื่อเปิดประมูล" : "เจ้าของ: " + sim.nations[r.owner].name}</span>`, off: r.owner !== me || !!A, fn: () => choose(`เปิดประมูล ${GRELICS[r.id].name}`, "เลือกราคาเริ่มต้น", [200, 500, 1000].map(m => ({ html: `<b>เริ่มที่ ${m} ทอง</b>`, fn: () => order({ type: "relicSell", nation: me, rel: r.id, min: m }, done("relic")) })).concat([back])) })),
      ...(A ? [{ html: `<b>กำลังประมูล: ${GRELICS[A.rel].name}</b><span>ราคา ${A.bid} ทอง${A.by >= 0 ? " โดย" + sim.nations[A.by].name : " (ยังไม่มีผู้เสนอ)"} · ปิดในอีก ${Math.max(1, Math.ceil((A.end - sim.t) / 60))} ชั่วโมงเกม</span>`, off: true, fn: () => {} },
        ...(A.seller !== me ? [0, 50, 200].map(up => { const amt = (A.by < 0 ? A.bid : A.bid + 10) + up; return { html: `<b>เสนอ ${amt} ทอง</b>`, off: nat.gold < amt, fn: () => order({ type: "relicBid", nation: me, amt }, done("relic")) }; }) : [])] : []), back]); }
  if (page === "wonder") return choose("สิ่งมหัศจรรย์ของโลก", `แต่ละแห่งสร้างได้ประเทศเดียวทั้งโลก ใครเริ่มก่อนได้สิทธิ์ · สร้างทีละขั้น ${WONDER_PARTS} ขั้น จ่ายทรัพยากรจากคลังทีละ 1 ใน ${WONDER_PARTS}`, [
    ...Object.entries(WONDERS).map(([key, W]) => { const w = G.wonders[key], mine = !w || w.nat === me, c = k => Math.ceil(W[k] / WONDER_PARTS);
      return { html: `<b>${W.name}${w ? ` · ${w.done ? "สำเร็จ" : `${w.prog}/${WONDER_PARTS}`}${w.nat !== me ? " (" + sim.nations[w.nat].name + ")" : ""}` : ""}</b><span>${W.desc}${w && w.done ? "" : ` · ขั้นละ ไม้ ${c("wood")} หิน ${c("stone")} ทอง ${c("gold")}`}</span>`, off: !mine || (w && w.done) || nat.wood < c("wood") || nat.stone < c("stone") || nat.gold < c("gold"), fn: () => order({ type: "wonder", nation: me, key }, done("wonder")) }; }), back]);
  if (page === "merc") return choose("ทหารรับจ้าง", "นักรบมีชื่อพร้อมกำลังฝีมือดี มาใหม่ทุก 3 วันในเกม · จ้างแล้วได้หน่วยพิเศษเพิ่มทันที · ประเทศอื่นซื้อตัวต่อได้ในราคาแพงกว่า 50% (เสียกำลังชุดนั้นไป)", [
    ...G.mercs.map(m => { const price = m.boss >= 0 ? Math.round(m.cost * 1.5) : m.cost; return { html: `<b>${m.name} ${m.trait}</b><span>กำลัง ${m.pow} หน่วย · ${price} ทอง${m.boss === me ? " · เป็นคนของคุณ" : m.boss >= 0 ? " · ตอนนี้อยู่กับ" + sim.nations[m.boss].name : ""}</span>`, off: m.boss === me || nat.gold < price, fn: () => order({ type: "mercHire", nation: me, id: m.id }, done("merc")) }; }),
    ...(G.mercs.length ? [] : [{ html: "<b>ยังไม่มีทหารรับจ้างผ่านมา</b>", off: true, fn: () => {} }]), back]);
  const mine = G.relics.filter(r => r.owner === me).length, wn = Object.values(G.wonders).filter(w => w.nat === me && w.done).length;
  choose(nat.name, "มหาสมบัติของโลกและการจัดการประเทศ", [
    { html: "<b>สมบัติเอกและโรงประมูล</b><span>" + (G.auc ? "กำลังมีการประมูล · " : "") + `คุณถือ ${mine}/3 ชิ้น</span>`, fn: () => grandMenu("relic") },
    { html: `<b>สิ่งมหัศจรรย์ของโลก</b><span>คุณสร้างเสร็จ ${wn}/3 แห่ง</span>`, fn: () => grandMenu("wonder") },
    { html: `<b>ทหารรับจ้าง</b><span>มีให้จ้าง ${G.mercs.filter(m => m.boss !== me).length} คน</span>`, fn: () => grandMenu("merc") },
    { html: "<b>เปลี่ยนสาย</b><span>สละประเทศนี้แล้วเลือกสายที่ยังว่าง</span>", fn: changePath },
    { html: "<b>ปิด</b>", fn: () => {} }]);
}
// ของชดเชยผู้เล่นเก่า: เลเวลที่เคยไปถึง (นับจากเลเวลอัปสะสมที่ติดตัว) ของ ทอง ตำรา และหน่วยพิเศษให้เมือง
function comeback() {
  const hero = act.hero, h = HN.H(act.bag); if (!hero || h.cb || h.lvls < 1) return;
  h.cb = 1; const L = Math.max(hero.lvl, Math.min(60, h.lvls + 1));
  hero.lvl = L; hero.xp = 0; HN.asSync(act.bag, L, sim.nations[me]); hero.hp = maxHp(act, hero);
  const got = giftItems(act, L, 3); act.bag.gold += 250; h.spb = (h.spb || 0) + 2;
  if (net) net.order({ type: "comeback", nation: me }); else command(sim, { type: "comeback", nation: me });
  saveBag(); sfx("level"); toast(`กู้เลเวลเป็น ${L} · ได้ของ ${got.length} ชิ้น ทอง 250 ตำรา 2 เล่ม และ${PATHS[me].unit.name} 3 หน่วย`, "good"); openHunter();
}
// แตะธงมุมซ้ายบน: เปลี่ยนสาย (สละประเทศนี้ให้ปกครองตัวเอง แล้วเลือกสายที่ยังว่าง)
function changePath() {
  if (me < 0) return;
  if (act.hero) return toast("ออกจากร่างผู้กล้าก่อน");
  choose(`เปลี่ยนสายจาก${sim.nations[me].name}`, "ประเทศนี้จะกลับไปปกครองตัวเอง (บ้านเมืองยังอยู่ คนอื่นมาเลือกต่อได้) แล้วคุณเลือกสายที่ยังว่างได้ใหม่ · ตัวละคร กระเป๋า และความก้าวหน้านักล่าติดตัวไปด้วย", [
    { html: "<b>ยืนยันเปลี่ยนสาย</b><span>ไปหน้าเลือกประเทศ</span>", fn: () => { if (net) net.unclaim(); else { command(sim, { type: "leave", nation: me }); unrule(); } } },
    { html: "<b>ยกเลิก</b>", fn: () => {} }]);
}
function unrule() { me = -1; $("ctl").style.display = "none"; $("res").innerHTML = ""; $("res")._h = ""; $("nname").innerHTML = ""; $("nname")._h = ""; pickNation(); }
$("flag").onclick = () => { if (me >= 0 && !act.hero) grandMenu(); };
// ปุ่มตื่นพลังเอาออกแล้ว (ปุ่มซ่อนใน index.html และไม่มีทางสั่ง input.awake)
tapBtn("bMount", () => { if (!act.hero || act.cave || !EX.mountOf(act.bag) || (act.swim && !EX.mountDef(act.bag).swim)) return; act.mounted = !act.mounted; });
act.onSkill = nm => { toast(`ปลดล็อก "${nm}" แล้ว · เรียนได้ที่เมนู > สกิล (จุดแดงบนปุ่ม = เรียน/อัปได้)`, "good"); saveBag(); sfx("level"); };
// เผาป่า ถล่มภูเขา ทำลายสิ่งก่อสร้าง: ส่งเป็นคำสั่งโลก (เซิร์ฟเวอร์จำกัดความถี่ ทุกคนเห็นแผนที่เปลี่ยนเหมือนกัน)
let burnAt = 0, crushAt = 0;
// เผาป่าและบ้าน: ทุกท่าที่มีไฟ (ดูจากเอฟเฟกต์ไฟที่ท่าปล่อยออกมา) จดวงไหม้ไว้ แล้วส่งรวมทีเดียวทุก 0.6 วิ (วงที่ซ้อนกันรวมเป็นวงเดียว)
// บ้านไม้ของประเทศอื่นติดไฟได้ตลอด (ไม่ต้องสั่งบุก) · บ้านเราไม่ไหม้ · ไฟลามและคนดับไฟเป็นของ fire.js
const burnQ = [];
act.onBurn = (x, y, r) => { if (me < 0 || act.cave || !(r > 0)) return; for (const q of burnQ) if (Math.hypot(q[0] - x, q[1] - y) + r <= q[2] + 0.3) return; burnQ.push([x, y, Math.min(7, r)]); };
// ร่างราชันย์มังกร: ลำแสงทลายภูมิประเทศ (ป่า ภูเขา อาคารประเทศอื่นพังเป็นซาก) ส่งเป็นชุดเหมือนเผา
const razeQ = []; let razeAt = 0;
act.onScour = (x, y, r) => { if (me < 0 || act.cave || !(r > 0) || !Number.isFinite(x) || !Number.isFinite(y)) return; for (const q of razeQ) if (Math.hypot(q[0] - x, q[1] - y) + r <= q[2] + 0.3) return; razeQ.push([x, y, Math.min(9.5, r)]); };
const flushRaze = () => {
  const t = performance.now(); if (!razeQ.length || t - razeAt < 500) return; razeAt = t;
  const pts = razeQ.splice(0, 12).map(q => [+q[0].toFixed(1), +q[1].toFixed(1), +q[2].toFixed(1)]); if (razeQ.length > 96) razeQ.length = 96;
  order({ type: "raze", nation: me, pts }, () => {});
};
const flushBurn = () => {
  const t = performance.now(); if (!burnQ.length || t - burnAt < 600) return; burnAt = t;
  const pts = burnQ.splice(0, 12).map(q => [+q[0].toFixed(1), +q[1].toFixed(1), +q[2].toFixed(1)]); if (burnQ.length > 24) burnQ.length = 24;
  order({ type: "burn", nation: me, pts }, () => {});
};
// เอฟเฟกต์ไฟ → วงไหม้บนพื้น: [แบบ, ยกจากพื้น (ช่อง), ความยาว/รัศมี]  ("c" วงกลม · "v" กรวย · "l" แนวยาว)
const FIRE_EV = {
  firestorm: e => ["c", 0, e.size || 1], fhit: () => ["c", 0, 1], fdrop: () => ["c", 0, 1.2], frain: e => ["c", 0, e.size || 3], fprison: e => ["c", 0, ((e.o && e.o.r) || 48) / 16], dflame: e => ["c", 0, e.size || 2],
  flame: e => ["v", 0.4, e.size || 4], kbreath: e => ["v", 0.4, e.size || 4], dblast: e => ["v", 1.45, ((e.o && e.o.len) || 160) / 16],
  fdragon: e => ["l", 0.6, ((e.o && e.o.len) || 256) / 16], dbeam: e => ["l", 1.45, ((e.o && e.o.len) || 480) / 16], dspin: () => ["s", 1.45, 15], dheaven: e => ["l", 0.6, ((e.o && e.o.len) || 387) * 0.62 / 16],
};
function burnFrom(e) {
  const f = FIRE_EV[e.type]; if (!f || !act.hero) return; const [k, lift, R] = f(e), x = e.x, y = e.y + lift, ux = Math.cos(e.ang || 0), uy = Math.sin(e.ang || 0);
  if (k === "c") return act.onBurn(x, y, R);
  if (k === "s") { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; for (const d of [4, 9, 14]) act.onBurn(x + Math.cos(a) * d, y + Math.sin(a) * d, 1.6); } return; }   // ลำไฟหมุนรอบตัว: เผาเป็นแฉกรอบตัว
  for (let d = k === "v" ? R * 0.3 : 2; d <= R; d += k === "v" ? R * 0.33 : 3) act.onBurn(x + ux * d, y + uy * d, k === "v" ? Math.max(1, d * 0.5) : 1.6);
}
act.onCrush = (x, y, r) => { const t = performance.now(); if (t - crushAt < 8200 || me < 0 || act.cave) return; crushAt = t; order({ type: "crush", nation: me, x: +x.toFixed(1), y: +y.toFixed(1), r: Math.min(9.5, +r.toFixed(1)) }, q => { if (q.ok && q.n) toast(`ภูผาถล่ม ${q.n} ช่อง`, "good"); }); };
act.onRaze = (b, dmg) => { if (me < 0 || !b || b.nation === me) return; order({ type: "heroRaze", nation: me, id: b.id, dmg: Math.round(dmg) }, r => { if (r.ok && r.razed) toast(`ตี${r.razed}พังแล้ว (เจ้าของซ่อมฟรีได้)`, "good"); }); };
// ทหารที่รวมพลล้ม: รวมแล้วแจ้งโลกทีละไม่เกิน 5
let lostTroops = 0, lostAt = 0;
act.onTroop = k => { lostTroops += k; };
function flushLoss(all) { const t = performance.now(); while (lostTroops > 0 && me >= 0 && (all || t - lostAt > 1000)) { const k = Math.min(5, lostTroops); lostTroops -= k; lostAt = t; order({ type: "heroLoss", nation: me, n: k }, () => {}); if (!all) break; } }
// ชั้นหอคอยถัดไป: ใช้ค่าที่สูงกว่าระหว่างกระเป๋ากับสถิติของประเทศที่เก็บในโลก (กระเป๋าหายก็ไม่ต้องเริ่มชั้น 1 ใหม่)
const bldHit = { id: -1, dmg: 0, at: 0, err: 0 };
act.onBld = (b, dmg) => {
  const now = performance.now(); if (bldHit.id !== b.id) { bldHit.id = b.id; bldHit.dmg = 0; }
  bldHit.dmg += dmg; if (now - bldHit.at < 500) return; bldHit.at = now; const d = bldHit.dmg; bldHit.dmg = 0;
  order({ type: "heroRaze", nation: me, id: b.id, dmg: d }, r => { if (r.ok) { if (r.razed) toast(`ตี${r.razed}พังแล้ว (เจ้าของซ่อมฟรีได้)`, "good"); } else if (now - bldHit.err > 4000) { bldHit.err = now; toast(r.error, "bad"); } });
};
act.onInst = inst => {                               // ล้มบอสของเกตหรือหอคอย
  if (!inst) return; const h = HN.H(act.bag);
  if (instExtra(inst, h)) { saveBag(); sfx("level"); return; }
  if (inst.inner) { const f = { id: inst.id, rank: inst.rank }, gold = Math.round(gateGold(f) * DBL.gold), rep = Math.round(gateRep(f) * DBL.rep), gems = gateGems(f) + 1;      // ดันเจี้ยนซ้อน: รางวัลเข้ากระเป๋าตัวเอง (โลกไม่รู้จักดันนี้)
    act.bag.gold += gold; h.rep += rep; h.gems += gems; h.spb = (h.spb || 0) + 2; h.dbl = (h.dbl || 0) + 1; saveBag(); sfx("level");
    toast(`ล้มผู้เฝ้าดันเจี้ยนซ้อนสำเร็จ! ทอง +${gold} · แต้มสมาคม +${rep} · อัญมณี +${gems} · ตำราสกิล: แต้มสกิล +2`, "good"); return; }
  // รางวัลเกต (แต้มสมาคม อัญมณี ตำราสกิล) ให้หลังโลกยืนยันว่าปิดเกตได้จริงเท่านั้น: เกตแตกระหว่างอยู่ข้างใน หรือคนอื่นปิดไปก่อน = ไม่ได้
  const gateWon = () => { const H2 = HN.H(act.bag), bk = inst.rank >= 2 ? 2 : 1; H2.gates = (H2.gates || 0) + 1; H2.spb = (H2.spb || 0) + bk; H2.rep += gateRep(inst); H2.gems += gateGems(inst); saveBag(); sfx("level");
    return `แต้มสมาคม +${gateRep(inst)}${gateGems(inst) ? ` · อัญมณี +${gateGems(inst)}` : ""} · ตำราสกิล: แต้มสกิล +${bk}`; };
  if (inst.run) {
    if (inst.tag === "gate") { order({ type: "runClear", nation: me, id: inst.run }, r => toast(r.ok ? `ปาร์ตี้เคลียร์เกตระดับ ${GATE_RANKS[inst.rank]} สำเร็จ · ${gateWon()}` : r.error, r.ok ? "good" : "bad")); return; }
    order({ type: "runClear", nation: me, id: inst.run }, () => {}); h.rep += 120; toast("ปาร์ตี้ล้มบอสสำเร็จ · แต้มสมาคม +120", "good"); saveBag(); sfx("level"); return; }
  if (inst.tag === "raid") { h.rep += 120; const bit = 1 << Math.max(0, Math.min(7, inst.raid | 0)), first = !((h.rd || 0) & bit); h.rd = (h.rd || 0) | bit; toast(`เรดสำเร็จ! แต้มสมาคม +120 · อุปกรณ์แรงค์ S กำลังเข้ากล่องของ${first ? " · ปราบครั้งแรก: แต้มแผนภูมิวิญญาณ +2" : ""}`, "good"); }
  else if (inst.tag === "ruin") { h.rep += 30; order({ type: "ruinLoot", nation: me, ruin: inst.ruin }, r => toast(r.ok ? `${r.text} · แต้มสมาคม +30` : r.error, r.ok ? "good" : "bad")); }
  else if (inst.tag === "gate") { { const hs = huntersOut(act).map(u => u.pid); if (hs.length) order({ type: "hunterXp", nation: me, ids: hs, xp: HU.hXpGate(inst.rank, inst.red) }, r => { if (r.ok) toast(`ฮันเตอร์ ${hs.length} คนได้ประสบการณ์ ${r.xp}${r.ups && r.ups.length ? ` · ${r.ups.join(", ")} เลื่อนแรงค์!` : ""}`, "good"); }); } order({ type: "gateClear", nation: me, id: inst.id }, r => toast(r.ok ? `เคลียร์เกต${r.red ? "แดง" : ""}ระดับ ${r.sp ? "S+" : GATE_RANKS[r.rank]} คลังได้ทอง ${r.gold} แก่นดันเจี้ยน ${r.ess} · ${gateWon()}` : r.error, r.ok ? "good" : "bad"));
    if (inst.dbl) setTimeout(() => innerOffer(inst), 1800); return; }
  saveBag(); sfx("level");
};
// ดันเจี้ยนซ้อน: หลังล้มบอสเกต พบประตูลับ ข้างในแรงกว่า 1 แรงค์ มีบอสลับ · เข้าได้ครั้งเดียวจากในเกตนั้น
function innerOffer(o) {
  if (!act.cave || !act.cave.inst || act.cave.inst !== o || !act.hero || act.hero.hp <= 0) return;
  const r = Math.min(5, o.rank + 1), T = GATE_T[r];
  choose("พบประตูลับหลังห้องบอส!", `ดันเจี้ยนซ้อน: พลังข้างในราวแรงค์ ${GATE_RANKS[r]} (มอนเลเวล ${T.lv[1]}) · ผู้เฝ้าลับเลือดราว 1.5 เท่าของบอสเกตแรงค์นั้น · ล้มได้ทอง ×${DBL.gold} แต้มสมาคม อัญมณี แต้มสกิล +2 · ออกได้ตลอด แต่ตายข้างในก็คือตาย`,
    [{ html: "<b>เปิดประตูลับ</b>", fn: () => enterInner(o, r) }, { html: "<b>ไม่เสี่ยง</b>", fn: () => {} }], () => {});
}
function enterInner(o, r) {
  if (!act.cave || act.cave.inst !== o) return;
  const T = GATE_T[r], bk = gateBoss({ id: o.id + 5, rank: r }), b = gBossOf({ id: o.id, rank: r }, bk);
  leaveCave(act);       // ออกเกตชั้นนอกก่อน (ส่งหินที่ขุดค้าง พาเงากลับ) แล้วเข้าดันชั้นใน · ออกจากชั้นในกลับมาที่ปากเกตเดิม
  enterCave(act, 9000 + o.id, r + 1, `ดันเจี้ยนซ้อน (แรงค์ ${GATE_RANKS[r]})`, { tag: "gate", inner: 1, id: o.id, rank: r, lvl: T.lv[1], mobs: Math.round(T.mobs * DBL.mobs), zones: DBL.zones, elite: DBL.elite, live: GATE_LIVE, zoneR: GATE_ZONE_R, mobX: GATE_MOB_X * 0.95, dead: [], xhi: T.lv[1], redX: GATE_RED_X, bossK: GATE_BOSS_HP * DBL.boss, stones: 0, kinds: GATE_MOBS[bk] || GATE_SETS[(o.id + 3) % GATE_SETS.length], boss: { ...b, name: `ผู้เฝ้าประตูลับ · ${b.name}` } });
  toast(`ดันเจี้ยนซ้อน: มอนเลเวล ${T.lv[1]} · ผู้เฝ้าลับรออยู่ห้องในสุด · ${BOSS_TIP[bk] || "ระวังวงแดงบนพื้น"}`, "bad");
}
act.onSlay = (id, cause) => order({ type: "slay", nation: me, person: id, cause });
// ชดเชยเลเวลจากเซิร์ฟเวอร์ (ครั้งเดียว): ร่างที่สิงอยู่ขึ้นเป็นเลเวลที่ให้ แล้วแจ้งเซิร์ฟเวอร์ว่ารับแล้ว
let lvGrant = 0, keepLv = 0, keepXp = 0, lvSet = 0, srvTop = 0;      // srvTop: เลเวลสูงสุดที่เซิร์ฟเวอร์เคยรับของผู้เล่นนี้
// รีเซ็ตเลเวลตามที่เซิร์ฟเวอร์สั่ง: เลเวล แต้มสถานะ ผังวิญญาณ และแต้มสกิลกลับไปตามเลเวลใหม่ ของติดตัวอยู่ครบ
function applyLvSet() {
  const L = lvSet, hero = act.hero, h = HN.H(act.bag); lvSet = 0;
  h.lvls = L - 1; h.st = { str: 0, vit: 0, agi: 0, int: 0, per: 0 }; { const T = SOUL.soulOf(h); T.s = T.s.map(() => ({})); T.rev = (T.rev || 0) + 1; } SK.skWipe(act.bag);
  for (const q of sim.people) if (q.nation === me && q.lvl > L) { q.lvl = L; q.xp = 0; }
  hero.lvl = L; hero.xp = 0; hero.hp = maxHp(act, hero); act.mp = SK.manaMax(act.bag, L);
  toast(`รีเซ็ตเลเวลแล้ว: ร่างนี้เป็นเลเวล ${L}`, "good"); if (net) net.lvSetOk(); saveBag();
}
function lvLift(L, why) {
  const hero = act.hero, h = HN.H(act.bag); if (!hero || hero.lvl >= L) return false;
  hero.lvl = L; hero.xp = 0; h.lvls = Math.max(h.lvls || 0, L - 1); HN.asSync(act.bag, L, sim.nations[me]); hero.hp = maxHp(act, hero); act.mp = SK.manaMax(act.bag, L);
  toast(why, "good"); sfx("level"); return true;
}
function applyGrant() { const L = lvGrant; lvGrant = 0; lvLift(L, `ชดเชยบัคเลเวล: ร่างนี้เป็นเลเวล ${L} แล้ว`); if (net) net.grantOk(); saveBag(); }
function reincarnate() {                           // ร่างตาย: เลือกร่างใหม่ เลเวลต่อจากร่างเดิม (เสียทอง 10% และลูกน้องครึ่งหนึ่ง)
  const f = act.fallen; act.fallen = null; { const dead = sim.people.find(q => q.id === f.id); keepXp = (dead && dead.xp) || 0; } unpossess(); keepLv = f.lvl || 0;
  act.texts.length = 0; focusNation(sim.nations[me]); sel = null; renderCard();   // กลับมาดูเมืองของตัวเอง ไม่ค้างอยู่ในหมอกตรงจุดที่ตาย
  const adults = sim.people.filter(q => q.alive && q.id !== f.id && q.nation === me && ageYears(sim, q) >= CFG.ADULT_AGE).sort((a, b) => (b.lvl || 0) - (a.lvl || 0)).slice(0, 12);
  if (!adults.length) return newHero();
  choose(`${f.name} สิ้นชีพ`, `${f.by ? `ถูก${f.by}สังหาร` : "ร่างนี้ตายแล้ว"}ตอนเลเวล ${f.lvl} · เลือกร่างใหม่เพื่อจุติ ร่างใหม่ได้เลเวล ${f.lvl} ต่อจากร่างเดิม · ทอง ลูกน้อง สกิล ยา อาวุธ และเกราะอยู่ครบ`,
    adults.map(q => ({ html: `<b>${q.name}</b><span>${q.sex === "M" ? "ชาย" : "หญิง"} ${Math.floor(ageYears(sim, q))} ปี${q.cls ? ` · ${CLASSES[q.cls].name} ลว.${q.lvl}` : ""}</span>`, fn: () => possess(q) })),
    () => {});
}
/* ---------- ปุ่มต่อสู้: สกิล 2 ชุด ชุดละ 4 ช่อง + ปุ่มอัลติ · แตะ = ใช้กับเป้าที่ใกล้สุด · ลากออกจากปุ่ม = เล็งทิศ · กดค้าง = ดูรายละเอียด ---------- */
const SLOT_IDS = ["bS0", "bS1", "bS2", "bS3", "bUlt"];            // ช่อง 1-4 ของชุดที่ใช้อยู่ + ปุ่มอัลติ
const aims = new Map();                              // นิ้วที่กดปุ่มสกิลค้างอยู่ (หลายนิ้วพร้อมกันได้) · pointerId → { r, x0, y0, dx, dy, far }
const dropAims = () => { for (const d of aims.values()) clearTimeout(d.timer); aims.clear(); };
const castQ = [];                                    // กดหลายสกิลในเฟรมเดียว: ต่อคิวไว้ใช้เฟรมถัดไป
const mouse = { x: 0, y: 0, at: -1e9 };              // เมาส์บนจอ (คอม): กดคีย์สกิลแล้วเล็งไปทางเมาส์
cv.addEventListener("pointermove", e => { if (e.pointerType === "mouse") { const [x, y] = local(e); mouse.x = x; mouse.y = y; mouse.at = performance.now(); } });
const mouseAim = () => { const h = act.hero; if (!h || performance.now() - mouse.at > 4000) return null; return { x: mouse.x - (cam.x + h.x * cam.s), y: mouse.y - (cam.y + (h.y - 0.6) * cam.s) }; };
let ldPage = 0;                                      // ชุดที่เปิดอยู่ตอนไม่มีอาวุธรอง · มีอาวุธรอง: ชุด 1 = อาวุธหลัก ชุด 2 = อาวุธรอง
const baseCls = () => act.base || act.hero.cls;
const altCls = () => { if (act.wcls) return act.wcls; const h = HN.H(act.bag), b = baseCls(); return h.cls2 && CLASSES[h.cls2] && h.cls2 !== b ? h.cls2 : null; };
const setCls = s => (s === 1 && altCls()) || baseCls();             // อาวุธของชุด s
const curSet = () => (!act.hero ? 0 : act.wcls ? 1 : altCls() ? 0 : ldPage);
const refAt = k => { if (!act.hero) return null; const L = LD.ldOf(HN.H(act.bag)); return k === 4 ? L.u : L.s[curSet()][k]; };
const infoRef = r => { const R = LD.refOf(r, SK.CLS); return !R || !act.hero ? null : R.kind === "w" ? wslot(act, R.i) : R.kind === "t" ? trInfo(act, R.i) : R.kind === "r" ? brInfo(act) : slotInfo(act, R.i); };
const castNow = (r, aim) => { const R = LD.refOf(r, SK.CLS); if (!R) return; if (R.kind === "w") input.wsk = R.i; else if (R.kind === "t") input.trk = R.i; else if (R.kind === "r") input.rune = true; else if (R.kind === "cls") input.skill = true; else input.path = R.i; input.aim = aim || null; };
const cast = (r, aim) => { if (input.path >= 0 || input.skill || input.wsk || input.trk >= 0 || input.rune) castQ.push([r, aim]); else castNow(r, aim); };
function lockMsg(r) {
  const R = LD.refOf(r, SK.CLS); if (!R) return "ช่องนี้ว่าง · ใส่สกิลได้ที่เมนู > ปุ่ม";
  if (R.kind === "w") return `ท่านี้ปลดที่เลเวลจักรพรรดิ ${WS_REQ[R.i]}`;
  if (R.kind === "t") return TRN.trLockText(act.bag, TRN.TR_ACT[R.i]);
  if (R.kind === "r") return "ยังไม่ได้ใส่หินรูนบอส · ฆ่าบอสเพื่อรับหินรูน แล้วใส่ที่เมนู > ผจญภัย > หินรูนบอส";
  const why = SK.skWhy(act.bag, R.i, act.hero.nation); if (why === "ไม่มีสกิลนี้") return R.ult ? "เผ่านี้ยังไม่มีอัลติ" : "เผ่านี้ยังไม่มีท่านี้";
  return why === "" ? "ยังไม่ได้เรียนสกิลนี้ · เรียนได้ที่เมนู > สกิล" : why.startsWith("แต้มสกิลไม่พอ") ? "ยังไม่ได้เรียน · ต้องมีแต้มสกิล (ได้ทุกครั้งที่เลเวลอัป)" : why;
}
// ปุ่มสกิลทำงานตอนปล่อยนิ้ว: มือถือยิงคลิกตามมาทีหลังตรงจุดเดิม ถ้าหน้าสกิลเพิ่งเปิดใต้นิ้ว คลิกนั้นจะทะลุไปกดการ์ด/ปุ่มอัป
// เลยกลืนคลิกแรกที่ไม่ได้อยู่บนแผงปุ่ม ภายใน 0.5 วิหลังเปิดหน้า
let padGuard = 0;
document.addEventListener("click", e => { if (performance.now() < padGuard && !(e.target.closest && e.target.closest("#pad"))) { padGuard = 0; e.stopPropagation(); e.preventDefault(); } }, true);
const padOpen = tab => { padGuard = performance.now() + 500; openHero(tab); };
// ใช้สกิลในช่อง: ล็อกอยู่ = บอกวิธีปลด · ยังไม่ได้เรียนแต่เรียนได้แล้ว = เปิดหน้าสกิลให้เลย
function useRef(r, aim) {
  if (!act.hero) return; const inf = infoRef(r); if (!inf) { const R = LD.refOf(r, SK.CLS); if (R && R.ult && SK.skWhy(act.bag, R.i, act.hero.nation) === "เลือกอัลติก่อน") { toast("เลือกอัลติ 1 ใน 2 ได้แล้ว · เปิดหน้าสกิลให้"); return padOpen("skill"); } return toast(lockMsg(r)); }
  if (!inf.open) { const R = LD.refOf(r, SK.CLS); if (R.kind !== "w" && R.kind !== "t" && R.kind !== "r" && SK.skWhy(act.bag, R.i, act.hero.nation) === "") { toast("สกิลนี้เรียนได้แล้ว · เปิดหน้าสกิลให้"); return padOpen("skill"); } return toast(lockMsg(r)); }
  cast(r, aim);
}
// กดค้างที่ปุ่ม = ดูรายละเอียดสกิล (ปล่อยแล้วไม่ใช้)
function showTip(r) {
  const R = LD.refOf(r, SK.CLS), inf = R && infoRef(r); if (!inf || !inf.def) return; const d = inf.def; let t;
  if (R.kind === "w") t = `<b>${d.name}</b> · ${CLASSES[act.hero.cls].name} ท่า ${R.i + 1}${d.sp ? " (สกิลพิเศษ)" : d.ult ? " (ท่าไม้ตาย)" : ""}${inf.set ? ` · ${SW.SETS[inf.set].name}` : ""}<br>${d.desc}<br><i>${swCost(d, inf.mp)} · พัก ${d.cd} วิ${d.st ? ` · ใส่สถานะ${STATUS[d.st].name}` : ""}</i>`;
  else if (R.kind === "r") t = `<b style="color:${BR.BRUNES[inf.id].col}">${d.name}</b> · หินรูนของ${BR.BRUNES[inf.id].from} ระดับ ${inf.L}/${BR.BR_MAX}<br>${d.desc}<br><i>มานา ${inf.mp} · พัก ${inf.max.toFixed(1)} วิ${BR.BRUNES[inf.id].drain ? " · มานาต่อวินาที" : ` · แรง ×${BR.brK(inf.L).toFixed(2)}`}</i>`;
  else if (R.kind === "t") t = `<b>${d.name}</b> · ทักษะฝึกฝน ${inf.L ? `Lv${inf.L}/3` : "(ยังไม่ปลด)"}<br>${d.desc}<br><i>${inf.mp ? `มานา ${inf.mp} · ` : ""}พัก ${inf.max} วิ · ฝึกจาก: ${TRN.TRAIN[inf.id].from}</i>`;
  else { const L = inf.L, Lx = Math.max(1, L), desc = R.kind === "cls" ? CLS_DESC[d.type] || "" : d.desc || "";
    t = `<b>${d.name}</b> · ${L ? `ขั้น ${SK.stageOf(L)}/5` : "ยังไม่ได้เรียน"}<br>${desc}<br><i>${inf.fu ? `ความคลั่ง ${inf.fu}` : `มานา ${inf.mp}${d.tier ? ` (${SK.TIER_TH[d.tier]})` : ""}`}${d.cd ? ` · พัก ${Math.round(d.cd * SK.skCdK(Lx) * 10) / 10} วิ` : ""}</i>`; }
  $("sktip").innerHTML = t + (inf.open ? "" : `<br>${lockMsg(r)}`); $("sktip").style.display = "block";
}
const hideTip = () => { $("sktip").style.display = "none"; };
SLOT_IDS.forEach((id, k) => {
  const b = $(id);
  b.addEventListener("pointerdown", e => {
    e.preventDefault(); unlock(); if (!act.hero) return;
    const d = { id: e.pointerId, r: refAt(k), x0: e.clientX, y0: e.clientY, dx: 0, dy: 0, far: false, tip: false }; aims.set(e.pointerId, d);      // จำสกิลตอนนิ้วแตะ สลับชุดระหว่างกดก็ยังใช้ท่าเดิม
    d.timer = setTimeout(() => { if (aims.get(d.id) === d && !d.far) { d.tip = true; showTip(d.r); } }, 450);
    try { b.setPointerCapture(e.pointerId); } catch { /* บางเครื่องไม่รองรับ */ }
  });
  b.addEventListener("pointermove", e => { const d = aims.get(e.pointerId); if (!d) return; d.dx = e.clientX - d.x0; d.dy = e.clientY - d.y0; d.far = Math.hypot(d.dx, d.dy) > 16; b.classList.toggle("aim", d.far); if (d.far && d.tip) { d.tip = false; hideTip(); } });
  const end = cancel => e => {
    const d = aims.get(e.pointerId); if (!d) return; aims.delete(e.pointerId); clearTimeout(d.timer); b.classList.remove("aim");
    if (d.tip) return hideTip(); if (cancel || !act.hero) return;
    useRef(d.r, d.far ? { x: d.dx, y: d.dy } : mouseAim());
  };
  b.addEventListener("pointerup", end(false)); b.addEventListener("pointercancel", end(true)); b.addEventListener("contextmenu", e => e.preventDefault());
});
// สลับชุดสกิล: มีอาวุธรอง = สลับอาวุธไปด้วย · ไม่มี = สลับหน้าเฉย ๆ
function swapSet() {
  if (!act.hero) return; hideTip();
  if (altCls()) { if (act.swapCd > 0) return toast(`สลับอาวุธได้อีกใน ${Math.ceil(act.swapCd)} วิ`); input.swap = true; }
  else ldPage ^= 1;
}
$("bSet").addEventListener("pointerdown", e => { e.preventDefault(); unlock(); swapSet(); });
// ปุ่มโจมตี: แตะ/กดค้าง = ตี · ปัดขึ้น = สลับชุด · ลากลง = ชาร์จ ปล่อยนิ้วแล้วออกท่า
const canCharge = () => !!(act.hero && BL.CHARGE[act.hero.cls] && !act.form);
{ const b = $("bAtk"); let g = null;
  const end = e => { if (!g || e.pointerId !== g.id) return; g = null; input.attack = false; input.charge = false; };
  b.addEventListener("pointerdown", e => { if (e.button > 0) return; e.preventDefault(); unlock(); if (!act.hero) return; if (act.tomb > act.now) { input.mashN = (input.mashN || 0) + 1; b.classList.add("hit"); setTimeout(() => b.classList.remove("hit"), 90); return; } g = { id: e.pointerId, x0: e.clientX, y0: e.clientY, sw: false }; input.attack = true; try { b.setPointerCapture(e.pointerId); } catch { /* บางเครื่องไม่รองรับ */ } });
  b.addEventListener("pointermove", e => {
    if (!g || e.pointerId !== g.id || g.sw) return; const dx = e.clientX - g.x0, dy = e.clientY - g.y0;
    if (dy < -36 && -dy > Math.abs(dx)) { g.sw = true; input.attack = input.charge = false; swapSet(); }
    else if (dy > 28 && dy > Math.abs(dx) && !input.charge && canCharge()) { input.charge = true; input.attack = false; }
  });
  for (const k of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(k, end);
  b.addEventListener("contextmenu", e => e.preventDefault()); }
function useSp() { if (!act.hero) return; const P = PATHS[act.hero.nation]; if (P.form && !SK.formOpen(act.bag, act.hero.nation)) return toast(`${P.form.name}ปลดที่เลเวลจักรพรรดิ ${SK.formReq(act.hero.nation)}`); input.alt = true; }
$("bSp").addEventListener("pointerdown", e => { e.preventDefault(); useSp(); });
$("bRz").addEventListener("pointerdown", e => { e.preventDefault(); if (act.hero) input.raise = true; });          // ปุ่มปลุกศพแยก (ผู้ปลุกวิญญาณ/ชาวเงา)
tapBtn("bPot", () => { input.potion = true; });
$("bDash").addEventListener("pointerdown", e => { e.preventDefault(); if (act.hero) input.dash = true; });          // แดช
tapBtn("bMp", () => { input.mana = true; });
tapBtn("bSplint", () => useSplint());
$("bArt").addEventListener("pointerdown", e => { e.preventDefault(); if (act.hero) { input.art = true; input.aim = mouseAim(); } });
tapBtn("bRally", () => rallyNow());
tapBtn("bCmd", () => { cmdOpen = !cmdOpen; cmdAuto = 0; });                   // วงคำสั่งลูกน้อง 7 แบบ
$("hudface").onclick = () => openHero();
$("hmx").onclick = () => closeHero();
// แตะที่ว่าง: ปิดแผงเมนูย่อยก่อน · ถ้าไม่มีหน้าเปิดอยู่ข้างหลังก็ปิดเมนูไปเลย · แตะหน้าเนื้อหาตอนแผงย่อยเปิด = ปิดแผงเฉย ๆ
$("hmenu").addEventListener("click", e => { if (e.target === $("hmenu")) closeHero(); });      // แตะพื้นที่ว่างนอกเมนู = ปิด
$("hmenu").addEventListener("pointerdown", e => { if (e.target === $("hmenu")) closeHero(); });
/* ---------- ผังปุ่ม: ขนาด มือซ้าย ลากวางเอง (จำไว้ในเครื่องนี้) ---------- */
function padLayout() { const st = $("stage"), k = PD.layoutPad(padCfg, st.clientWidth, st.clientHeight, id => $(id)); $("pad").style.setProperty("--k", k.toFixed(3)); st.classList.toggle("lefty", !!padCfg.left); }
let padEditOff = null;
function padEditStart() {
  if (padEditOff || !act.hero) return; const st = $("stage"); closeHero(); hideTip(); dropAims();
  st.classList.add("padedit"); $("padbar").style.display = "flex";
  padEditOff = PD.padEditor(st, padCfg, () => st.clientWidth, () => st.clientHeight, padLayout);
}
function padEditEnd() { if (!padEditOff) return; padEditOff(); padEditOff = null; $("stage").classList.remove("padedit"); $("padbar").style.display = "none"; PD.savePad(padCfg); padLayout(); }
$("padok").onclick = () => { padEditEnd(); openHero("pad"); };
$("padrs").onclick = () => { padCfg.pos = {}; PD.savePad(padCfg); padLayout(); };
/* ---------- คีย์บอร์ด: ตั้งเองได้ที่เมนู > ปุ่ม · Shift แตะ = แดช กดค้าง = วิ่ง ---------- */
const KEYMAP = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
function keyMove() { let x = 0, y = 0; for (const k of keys) if (KEYMAP[k]) { x += KEYMAP[k][0]; y += KEYMAP[k][1]; } if (!stick) { input.mx = x; input.my = y; } }
let keyCap = null;                                   // หน้าตั้งปุ่ม: รอผู้เล่นกดคีย์ใหม่ให้คำสั่งนี้
window.addEventListener("keydown", e => {            // ตอนตั้งคีย์: จับคีย์ก่อนทุกอย่าง
  if (!keyCap) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return;
  const id = keyCap; keyCap = null;
  if (e.code === "Escape") toast("ยกเลิกการตั้งคีย์");
  else if (PD.keyFixed(e.code)) toast(`คีย์ ${PD.keyName(e.code)} ใช้เดิน วิ่ง หรือออกอยู่แล้ว ตั้งให้คำสั่งอื่นไม่ได้`);
  else { PD.bindKey(keyCfg, id, e.code); PD.saveKeys(keyCfg); keyOf = PD.keyMap(keyCfg); toast(`ตั้งคีย์ ${PD.keyName(e.code)} แล้ว`); }
  if ($("hmenu").style.display === "flex") openHero("pad");
}, true);
const KEYDO = {
  chg: () => { if (canCharge()) input.charge = true; },
  s0: () => useRef(refAt(0), mouseAim()), s1: () => useRef(refAt(1), mouseAim()), s2: () => useRef(refAt(2), mouseAim()), s3: () => useRef(refAt(3), mouseAim()), ult: () => useRef(refAt(4), mouseAim()),
  set: swapSet, sp: useSp, rz: () => { input.raise = true; }, dash: () => { input.dash = true; }, pot: () => { input.potion = true; }, mpot: () => { input.mana = true; }, art: () => { input.art = true; input.aim = mouseAim(); },
  cls: () => useRef("c", mouseAim()), w1: () => useRef("w1", mouseAim()), w2: () => useRef("w2", mouseAim()), w3: () => useRef("w3", mouseAim()), w4: () => useRef("w4", mouseAim()),
  t0: () => useRef("t0", mouseAim()), t1: () => useRef("t1", mouseAim()), t2: () => useRef("t2", mouseAim()),
  rally: () => rallyNow(), awk: () => {}, mount: () => $("bMount").click(), menu: () => { if ($("hmenu").style.display === "flex") closeHero(); else openHero(); },
};
KEYDO.cmd = () => cmdNext();                          // U: วนคำสั่งลูกน้องทีละแบบ
window.addEventListener("keydown", e => {
  if (!act.hero || soulOpen() || statOpen() || (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName))) return;
  if (KEYMAP[e.code]) { keys.add(e.code); keyMove(); e.preventDefault(); return; }
  if (e.code === "ShiftLeft" || e.code === "ShiftRight") { if (!shiftOn) { shiftOn = true; shiftAt = performance.now(); } return; }
  if (e.code === "Escape") { const x = $("pick").style.display === "flex" && $("pickhd") && $("pickhd").querySelector('button[aria-label="ปิด"]'); if (x) x.click(); else if (padEditOff) padEditEnd(); else if ($("hmenu").style.display === "flex") closeHero(); else unpossess(); return; }   // Esc: ปิดหน้าต่างเลือกก่อน แล้วค่อยเมนู สุดท้ายเลิกสิง
  const id = keyOf[e.code]; if (!id) return; e.preventDefault();
  if (id === "atk") { input.attack = true; return; }
  if (!e.repeat && KEYDO[id]) KEYDO[id]();
});
window.addEventListener("keyup", e => {
  if (KEYMAP[e.code]) { keys.delete(e.code); keyMove(); return; }
  if (e.code === "ShiftLeft" || e.code === "ShiftRight") { if (shiftOn && performance.now() - shiftAt < 220 && act.hero) input.dash = true; shiftOn = false; return; }
  const id = keyOf[e.code]; if (id === "atk") input.attack = false; else if (id === "chg") input.charge = false;
});

/* ---------- หน้าจอฮีโร่ ---------- */
const HERO_UI = ["mine", "hud", "pad", "combo", "leave", "hint", "bBag", "bHunt", "bHome", "bAwk", "bMount", "bRally", "rallybar", "hmenu", "mini", "minilab", "bParty", "raid", "bWeek", "bCmd", "cmdring"];
function heroUiOff() { for (const id of HERO_UI) $(id).style.display = "none"; if ($("wrap").classList.contains("hero")) { $("wrap").classList.remove("hero"); resize(); } dropAims(); hideTip(); padEditEnd(); rallyOpen = false; $("rallybar")._k = ""; cmdOpen = false; $("cmdring")._k = ""; }
function faceInto(c, p) { const g = c.getContext("2d"), sh = (EA[p.sex === "F" ? "F" : "M"] || EA.M)[p.nation] || EA.M[0]; g.imageSmoothingEnabled = false; g.clearRect(0, 0, c.width, c.height); g.drawImage(sh, 2, 0, 20, 20, 0, 0, c.width, c.height); }
function heroUiInit() {
  $("bHome").innerHTML = ic("home", 26); $("bRally").innerHTML = `${ic("troop", 26)}<b class="bd" style="display:none"></b>`;
  $("bAwk").innerHTML = `<i class="gauge"></i>${ic("glory", 26)}`; $("bMount").innerHTML = `<img src="${skillIcon("mount")}" alt="">`;
  $("bHunt").innerHTML = `${ic("crown", 26)}เมนู<b class="bd" style="display:none"></b>`; $("leave").innerHTML = `${ic("leave", 24)}ปกครอง`;
  $("bPot").querySelector(".ico").style.backgroundImage = `url(${iconURL("potion")})`; $("bMp").querySelector(".ico").style.backgroundImage = `url(${iconURL("potion")})`; $("bParty")._n = -1;
  for (const b of [...document.querySelectorAll("#pad .sk"), $("hud"), $("hudlv"), $("hudname"), $("hudhp"), $("hudmp"), $("hudbag"), $("bAwk"), $("bMount")]) for (const k of Object.keys(b)) if (k[0] === "_" && k !== "_built") b[k] = undefined;
  badgeAt = 0;
}
let badgeAt = 0, badges = { char: 0, skill: 0, army: 0, adv: 0 }, rallyOpen = false, cmdOpen = false, cmdAuto = 0;
const setT = (o, k, v, f) => { if (o["_" + k] !== v) { o["_" + k] = v; f(v); } };
// ค่าใช้ท่าของชุดดาบ: มานา / ถังเลือด / เลือด / ความร้อน
const swCost = (d, mp) => d.pas ? "PASSIVE · ทำงานเอง" : d.blood ? `ถังเลือด ${d.blood}` : d.heat ? `ความร้อน ${d.heat}` : d.hp ? `เลือด ${Math.round(d.hp * 100)}%` : `มานา ${mp} (${SK.TIER_TH[SK.wsTier(d)]})`;
function skBtn(b, inf, pal, lockT, canUp) {
  if (!b._built) { b._built = 1; b.innerHTML = `<i class="ico"></i><i class="cdv"></i><b class="cdt"></b><b class="nm"></b><em class="mp"></em><u class="up">+</u>`; }
  const [ico, cdv, cdt, nm, mp, up] = b.children, def = inf.def, lock = !inf.open, cd = Math.max(0, inf.cd || 0);
  setT(b, "ic", def ? def.type + pal : "", () => { ico.style.backgroundImage = def ? `url(${skillIcon(def.type, pal)})` : "none"; });
  setT(b, "nm", def ? def.btn || def.name : "", v => { nm.textContent = v; });
  if (cd > (b._pc || 0) + 0.05) b._max = cd;
  b._pc = cd;
  setT(b, "cdf", cd > 0 && b._max > 0 ? Math.min(1, cd / b._max).toFixed(2) : "0", v => cdv.style.setProperty("--cd", v));
  setT(b, "cdt", lock ? lockT : cd > 0 ? (cd < 1 ? cd.toFixed(1) : String(Math.ceil(cd))) : "", v => { cdt.textContent = v; });
  setT(b, "st", (lock ? "L" : "") + (lock && !canUp && /^(ลว|อว|ล็อก)/.test(lockT || "") ? "V" : "") + (!lock && (inf.fu ? inf.fu > (act.fury || 0) : inf.mp > act.mp || inf.lack) ? "M" : "") + (inf.on || inf.chg ? "O" : "") + (inf.fu ? "F" : ""), v => { b.classList.toggle("lock", v.includes("L")); b.classList.toggle("lv", v.includes("V")); b.classList.toggle("nomp", v.includes("M")); b.classList.toggle("on", v.includes("O")); b.classList.toggle("fu", v.includes("F")); });
  setT(b, "mpv", lock || !(inf.fu || inf.mp || (def && (def.blood || def.heat))) ? "" : String(inf.fu || inf.mp || def.blood || def.heat), v => { mp.textContent = v; mp.style.display = v ? "" : "none"; });
  setT(b, "upv", canUp ? 1 : 0, v => { up.style.display = v ? "block" : "none"; });
  setT(b, "srs", def && def.type === "sstab" && act.stabRT > act.now ? 1 : 0, v => b.classList.toggle("sreset", !!v));   // ก้าวเงาสังหาร: ฆ่าได้ กดต่อได้ทันที
}
function renderHud() {
  const p = act.hero; if (!p) return;
  const B = act.bag, h = HN.H(B), mh = maxHp(act, p), mm = SK.manaMax(B, p.lvl), now = performance.now(), E = SK.empLv(h);
  setT($("hud"), "f", p.nation + p.sex + p.id, () => faceInto($("hudface"), p));
  setT($("hudlv"), "v", String(p.lvl), v => { $("hudlv").textContent = v; });
  setT($("hudname"), "v", `<b>${SK.titleOf(p.nation)}</b> ${p.name}`, v => { $("hudname").innerHTML = v; });
  $("hpbar").firstChild.style.width = Math.max(0, Math.min(1, p.hp / mh)) * 100 + "%"; setT($("hpbar"), "low", p.hp < mh * 0.3 ? 1 : 0, v => $("hpbar").classList.toggle("low", !!v));
  setT($("hudhp"), "t", `${Math.ceil(p.hp)} / ${mh}`, v => { $("hudhp").textContent = v; });
  { const fo = BK.furyOn(act), fu = Math.floor(act.fury || 0);                                   // ร่างอสูร: หลอดนี้เป็นความคลั่งแทนมานา
    $("mpbar").firstChild.style.width = Math.max(0, Math.min(1, fo ? fu / BK.FURY_MAX : act.mp / mm)) * 100 + "%"; setT($("mpbar"), "fu", fo ? 1 : 0, v => $("mpbar").classList.toggle("fury", !!v));
    setT($("hudmp"), "t", fo ? `ความคลั่ง ${fu} / ${BK.FURY_MAX}` : `มานา ${Math.floor(act.mp)} / ${mm}${fu && BK.furyRace(act) ? ` · คลั่ง ${fu}` : ""}${BK.hud(act)}`, v => { $("hudmp").textContent = v; }); }
  { const st = act.st === undefined ? BD.FAT.max : act.st, hp = BD.hurtParts(act.bag); $("stbar").firstChild.style.width = Math.max(0, Math.min(1, st / BD.FAT.max)) * 100 + "%"; setT($("stbar"), "lo", st < 15 ? 1 : 0, v => $("stbar").classList.toggle("low", !!v)); $("stbar").style.display = BD.FAT.on ? "" : "none"; setT($("hudst"), "t", `${BD.FAT.on ? `แรง ${Math.floor(st)}` : ""}${hp.length ? (BD.FAT.on ? " · " : "") + hp.join(" ") : ""}`, v => { $("hudst").textContent = v; }); }
  { const g = swGauge(act), b = $("ssbar");                                                      // เกจกลไกของชุดดาบ (จังหวะ ชาร์จ ถังเลือด ความร้อน ฯลฯ)
    setT(b, "k", g ? g.key : "", v => { b.style.display = v ? "block" : "none"; if (g) b.style.setProperty("--gc", g.color); });
    if (g) { b.firstChild.style.width = Math.max(0, Math.min(1, g.v / g.max)) * 100 + "%"; setT(b, "on", g.on ? 1 : 0, v => b.classList.toggle("on", !!v));
      setT($("hudss"), "t", `${g.en} · ${g.name} ${g.max > 10 ? Math.floor(g.v) : Math.round(g.v * 10) / 10}/${g.max}`, v => { $("hudss").textContent = v; }); } }
  $("xpbar").firstChild.style.width = Math.min(100, p.xp / xpNeed(p.lvl) * 100) + "%";
  const tr = troopsOut(act), sums = act.allies.filter(u => u.src).length;
  setT($("hudbag"), "t", `${ic("gold")}<b>${Math.floor(B.gold)}</b>${tr ? ` ${ic("troop")}<b>${tr}</b>` : ""}${sums ? ` ${ic("skill")}<b>${sums}</b>` : ""}${act.stored ? ` · เงาในร่าง <b>${act.stored}</b>` : ""}${act.fell ? ` · เงาล้ม <b>${act.fell}</b>` : ""}`, v => { $("hudbag").innerHTML = v; });
  if (now - badgeAt > 1000) { badgeAt = now; badges = heroBadges(); const t = badges.char + badges.skill + badges.army + badges.adv, bd = $("bHunt").querySelector(".bd"); if (bd) { bd.style.display = t ? "" : "none"; bd.textContent = t > 99 ? "99+" : t; } }
  { const s = curSet(), L = LD.ldOf(h);                                                       // ช่องสกิล 4 ช่องของชุดที่ใช้อยู่ + ปุ่มอัลติ
    SLOT_IDS.forEach((id, k) => { const r = k === 4 ? L.u : L.s[s][k], b = $(id), R = LD.refOf(r, SK.CLS), inf = R && infoRef(r);
      setT(b, "w", R && R.kind === "w" ? 1 : 0, v => b.classList.toggle("w", !!v));
      if (!inf) return skBtn(b, { def: null, open: false, cd: 0, mp: 0 }, 7, R && R.kind === "r" ? "รูน" : R && R.ult && SK.hasSk(p.nation, SK.ULT) ? (E < SK.SK_REQ[SK.ULT] ? `ลว.${SK.SK_REQ[SK.ULT]}` : "เลือก") : "ว่าง", false);
      skBtn(b, inf, R.kind === "path" ? p.nation : 7, R.kind === "t" || R.kind === "r" ? "ล็อก" : R.kind === "w" ? (inf.sp ? `อว.${SW.SP_WL}` : `ลว.${WS_REQ[R.i]}`) : E < SK.SK_REQ[R.i] ? `ลว.${SK.SK_REQ[R.i]}` : "เรียน", R.kind !== "w" && R.kind !== "t" && R.kind !== "r" && !SK.skWhy(B, R.i, p.nation)); });
    const b = $("bSet"), alt = altCls(), nx = alt ? CLASSES[act.wcls ? act.base : alt] : null;                    // ปุ่มชุด: บอกชุดที่ใช้อยู่และอาวุธที่จะสลับไป
    setT(b, "t", `${s}|${nx ? nx.name : ""}`, () => { b.innerHTML = `<i class="cdv"></i><b>ชุด ${s + 1}</b><small>สลับ: ${nx ? nx.name : `ชุด ${2 - s}`}</small>`; });
    setT(b, "cd", act.swapCd > 0 ? Math.min(1, act.swapCd / SWAP_CD).toFixed(2) : "0", v => b.style.setProperty("--cd", v)); }
  { const c = $("combo"), on = act.now < act.cmbT && act.hitN >= 2, st = act.now - act.chain.t < 3 ? act.chain.step : 0, fin = act.now < act.finT ? act.finName : "";
    setT(c, "t", on || fin || st ? `${on ? `${act.hitN} ฮิต` : ""}${st ? `<small>คอมโบขั้น ${st} · แรง ×${CHAIN_K[st].toFixed(2)}</small>` : ""}${fin ? `<em>${fin}!</em>` : ""}` : "", v => { c.innerHTML = v; c.style.display = v ? "block" : "none"; }); }
  { const b = $("bSp"), P = PATHS[p.nation]; let inf = null, lockT = "";
    if (P.id === "shadow") { const out = act.allies.some(u => u.src && u.src.sum === "shadow" || u.gen !== undefined); inf = { def: { type: "soul", name: out ? "เก็บเงา" : !act.stored && act.fell ? `เงาล้ม ${act.fell}` : "ปล่อยเงา" }, open: true, cd: 0, mp: 0 }; }
    else if (P.form) { inf = { def: { type: P.id === "dragon" ? "wing" : "paw", name: act.form ? "คืนร่าง" : P.form.name }, open: SK.formOpen(B, p.nation), cd: act.formCd, mp: act.form ? 0 : formMp(act, P), on: !!act.form }; lockT = `ลว.${SK.formReq(p.nation)}`; }
    setT(b, "show", inf ? "block" : "none", v => { b.style.display = v; });
    if (inf) skBtn(b, inf, p.nation, lockT, false); }
  { const b = $("bRz"), R = !act.form && PATHS[p.nation].raise;                                           // ปุ่มปลุกศพแยก: พัก 2 วิ มานา 2%
    setT(b, "show", R ? "block" : "none", v => { b.style.display = v; });
    if (R) skBtn(b, { def: { type: R.type, name: R.name, btn: R.type === "raise" ? "ปลุกศพ" : "ผูกเงา" }, open: true, cd: Math.max(0, act.rzCd || 0), mp: Math.max(3, Math.round(SK.manaMax(act.bag, p.lvl) * NECRO.raiseMp)) }, p.nation, "", false); }
  setT($("bAtk"), "ic", act.form || "h", v => { $("bAtk").querySelector(".ico").style.backgroundImage = `url(${skillIcon(v === "h" ? "sword" : "claw", v === "h" ? 7 : p.nation)})`; });
  setT($("bPot"), "n", act.bag.potions, v => { $("potn").textContent = v; $("bPot").classList.toggle("lock", !v); });
  { const on = !!(act.hero && act.tomb > act.now), b = $("bAtk"); setT(b, "mash", on, v => { b.classList.toggle("mash", v); if (!v) { input.mashN = 0; b.classList.remove("hit"); } });      // ติดโลงน้ำแข็ง: ปุ่มตีกลายเป็นปุ่มดิ้น
    if (on) b.style.setProperty("--t", `${Math.round(100 * Math.min(1, (act.now - act.tombS) / Math.max(0.1, act.tomb - act.tombS)))}%`); }
  { const bb = act.hero ? BD.bodyOf(act.bag) : null, brk = bb ? BD.PART_IDS.filter(k => bb[k] === 1).length : 0; setT($("bSplint"), "s", brk ? `${brk}|${act.bag.sp || 0}|${act.bag.gold >= BD.BODY.splint * PR.feeK(act.bag) ? 1 : 0}` : "", v => { const el = $("bSplint"); el.style.display = v ? "" : "none"; if (v) { const c = BD.BODY.splint * PR.feeK(act.bag), has = act.bag.sp > 0; el.textContent = has ? `กระดูกหัก · แตะเพื่อใส่เฝือก (มี ${act.bag.sp})` : `กระดูกหัก · แตะเพื่อซื้อและใส่เฝือก ${nf(c)} ทอง`; el.classList.toggle("lock", !has && act.bag.gold < c); } }); }
  setT($("bMp"), "n", act.bag.mpots || 0, v => { $("mpn").textContent = v; $("bMp").classList.toggle("lock", !v); });
  setT($("bMp"), "cd", act.mpotCd > 0 ? Math.min(1, act.mpotCd / SK.MPOT_CD).toFixed(2) : "0", v => $("bMp").style.setProperty("--cd", v));      // ยามานาพัก 20 วิ
  { const b = $("bAtk"), C = !act.form && BL.CHARGE[p.cls], wL = C ? BL.wmLv(h, p.cls) : 0, lv = C ? BL.chargeLv(act.chg, wL) : 0, sec = lv === 2 && wL >= BL.WM_SECRET && !(act.secCd > 0) && act.mp >= secMp(act);      // ปุ่มโจมตี: ลากลง = ชาร์จ แสดงระดับและวงพลัง
    setT(b, "nm", act.chg > 0 ? (sec ? "ท่าลับ!" : lv ? `ชาร์จ ${lv}` : "ชาร์จ…") : "โจมตี", v => { b.querySelector(".nm").textContent = v; });
    setT(b, "g", act.chg > 0 ? Math.min(1, act.chg / BL.CH_T2).toFixed(2) : "0", v => b.style.setProperty("--g", v));
    setT(b, "can", C ? 1 : 0, v => b.classList.toggle("can", !!v)); }
  { const dk = TRN.DASH_LV[TRN.trLv(B, "dash")] || TRN.DASH_LV[1], b = $("bDash"), L = dashDist(heroMods(act, p).speed) * dk.d, dm = Math.round(DASH_MP * dk.mp);   // แดช (ระยะและมานาตามระดับทักษะฝึกฝน)
    skBtn(b, { def: { type: "dash", name: `แดช ${L.toFixed(1)}` }, open: true, cd: Math.max(0, act.dashCd || 0), mp: dm }, act.mp >= dm ? 7 : 0, "", false); }
  { const b = $("bArt"), I = !act.form && artInfo(act);                                                                    // ท่าติดเล่มของอาวุธธาตุ
    setT(b, "show", I ? "block" : "none", v => { b.style.display = v; });
    if (I) { setT(b, "el", I.E.id, () => b.style.setProperty("--ring", I.E.color)); skBtn(b, { def: { type: I.E.art.icon, name: I.E.art.name }, open: true, cd: I.cd, mp: I.mp }, 7, "", false); } }
  { const b = $("bAwk"), on = act.buff.awake > 0, g = on ? act.buff.awake / EX.AWAKE_TIME : Math.min(1, act.rage / 100);
    setT(b, "g", g.toFixed(2), v => b.style.setProperty("--g", v)); setT(b, "full", !on && act.rage >= 100 ? 1 : 0, v => b.classList.toggle("full", !!v));
    setT(b, "l", on ? `ตื่นพลัง ${Math.ceil(act.buff.awake)}` : act.rage >= 100 ? "ตื่นพลัง!" : `ตื่นพลัง ${Math.floor(act.rage)}%`, v => { b.dataset.l = v; }); }
  { const bm = $("bMount"); setT(bm, "show", EX.mountOf(B) && !act.cave ? "block" : "none", v => { bm.style.display = v; }); setT(bm, "l", act.mounted ? "ลงพาหนะ" : "ขี่พาหนะ", v => { bm.dataset.l = v; }); }
  { const bd = $("bRally").querySelector(".bd"); if (bd) setT(bd, "t", tr ? String(tr) : "", v => { bd.textContent = v; bd.style.display = v ? "" : "none"; }); }
  rallyBar(); cmdBar(); oreBar(); flushLoss(false);
}

/* ---------- รวมพล: ทหารจากค่ายออกรบข้างจักรพรรดิ ล้มแล้วประเทศเสียกำลังพลจริง ---------- */
function heroGuard() { if (me < 0) return; const t = sim.nations[me].troops || 0; if (t < 1) return; order({ type: "heroRally", nation: me, n: Math.min(3, t) }, r => { if (r.ok && act.hero) rally(act, r.n); }); }
const rallyMore = () => { const nat = me >= 0 ? sim.nations[me] : null; return nat && act.hero ? Math.max(0, Math.min(rallyCap(act.bag), nat.troops || 0) - troopsOut(act)) : 0; };
function rallyNow() {
  if (!act.hero || me < 0) return;
  const U = PATHS[me].unit, want = Math.min(rallyCap(act.bag), sim.nations[me].troops || 0);
  if (want < 1) return toast(`ไม่มี${U.name}ในค่าย · กลับไปสร้าง${U.building}และฝึกทหารก่อน`, "bad");
  if (troopsOut(act) >= want) { rallyOpen = !rallyOpen; $("rallybar")._k = ""; if ($("hmenu").style.display === "flex") openHero(); return; }
  order({ type: "heroRally", nation: me, n: want }, r => {
    if (!r.ok) return toast(r.error, "bad"); if (!act.hero) return;
    const made = rally(act, r.n); rallyOpen = true; $("rallybar")._k = "";
    if (made) { toast(`รวมพล${U.name} ${made} หน่วย · กดปุ่มสั่งการ (คีย์ U) เลือกคำสั่ง 7 แบบ`, "good"); sfx("horn"); }
    if ($("hmenu").style.display === "flex") openHero();
  });
}
function rallyBar() {
  const out = act.hero ? troopsOut(act) : 0, bar = $("rallybar"), show = out > 0 && rallyOpen, more = show ? rallyMore() : 0, key = show ? `${act.order}|${out}|${more}` : "";
  if (bar._k === key) return; bar._k = key; bar.style.display = show ? "flex" : "none"; if (!show) return;
  bar.innerHTML = "";
  if (more > 0) bar.appendChild(btn(`+${more}`, rallyNow));
  bar.appendChild(btn("กลับค่าย", () => { const k = disband(act); rallyOpen = false; bar._k = ""; toast(`ทหาร ${k} หน่วยกลับเข้าค่าย`); }));
}
/* ---------- รอบ 4: วงคำสั่งลูกน้อง 7 แบบ (แตะปุ่มสั่งการเปิดวง · คีย์บอร์ด U วนทีละคำสั่ง) ใช้กับลูกน้องทุกชนิด ---------- */
const CMD_LB = { follow: "ตาม", attack: "บุก", retreat: "ถอย", hold: "เฝ้า<br>จุด", focus: "รุม<br>เป้า", spread: "กระจาย", hunt: "ล่า<br>อิสระ" }, CMD_IC = { follow: "move", attack: "atk", retreat: "home", hold: "hold", focus: "boss", spread: "people", hunt: "forage" };
function cmdSet(k) {
  if (!act.hero || !act.allies.length) { toast("ยังไม่มีลูกน้องในสนาม", "bad"); return false; }
  if (!setOrder(act, k)) { toast("ไม่มีศัตรูข้างหน้าให้รุม · หันไปทางศัตรูก่อน", "bad"); return false; }
  toast(`สั่งลูกน้อง: ${ORDER_TH[k]}`, "good"); $("rallybar")._k = ""; $("cmdring")._k = null; return true;
}
function cmdNext() {
  if (!act.hero || !act.allies.length) return toast("ยังไม่มีลูกน้องในสนาม", "bad");
  let i = ORDER_KEYS.indexOf(act.order); for (let n = 0; n < ORDER_KEYS.length; n++) { i = (i + 1) % ORDER_KEYS.length; if (setOrder(act, ORDER_KEYS[i])) break; }   // รุมเป้าที่ชี้ไม่มีเป้า = ข้าม
  toast(`สั่งลูกน้อง: ${ORDER_TH[act.order]}`, "good"); cmdOpen = true; cmdAuto = performance.now() + 2500; $("rallybar")._k = ""; $("cmdring")._k = null;
}
function cmdBar() {
  const b = $("bCmd"), ring = $("cmdring"), rb = $("rallybar"), on = !!act.hero && act.allies.length > 0, o = act.order || "follow";
  if (cmdAuto && performance.now() > cmdAuto) { cmdOpen = false; cmdAuto = 0; }
  if (!on) cmdOpen = false;
  const dv = on ? "block" : "none"; if (b.style.display !== dv) b.style.display = dv;
  if (b._o !== (on ? o : "")) { b._o = on ? o : ""; b.innerHTML = on ? `<span>${CMD_LB[o]}</span>` : ""; }
  const key = on && cmdOpen ? o : "", vis = key ? "hidden" : ""; if (rb.style.visibility !== vis) rb.style.visibility = vis;     // วงเปิดอยู่: ซ่อนแถบรวมพลที่ทับกัน
  if (ring._k === key) return; ring._k = key; ring.style.display = key ? "block" : "none"; b.classList.toggle("on", !!key); ring.innerHTML = ""; if (!key) return;
  ORDER_KEYS.forEach((k, j) => { const e = btn(CMD_LB[k], () => { if (cmdSet(k)) { cmdOpen = false; cmdAuto = 0; } }, { on: o === k, tip: `${ORDER_TH[k]} · ${ORDER_DESC[k]}` }); e.style.setProperty("--a", `${(j - 3) * 24}deg`); ring.appendChild(e); });
}

/* ---------- เมนูจักรพรรดิ: 4 แท็บ ตัวละคร สกิล กองทัพ ผจญภัย (จุดแดง = มีอะไรให้กด) ---------- */
let heroTab = "home";
const HTABS = { home: ["<span class=\"tl\">HOME<small>หน้าหลัก</small></span>", "home"], char: ["<span class=\"tl\">CHARACTER<small>ตัวละคร</small></span>", "crown"], adv: ["<span class=\"tl\">QUESTS<small>ผจญภัย</small></span>", "quest"], gear: ["<span class=\"tl\">EQUIP<small>อุปกรณ์</small></span>", "arms"], skill: ["<span class=\"tl\">SKILLS<small>สกิล</small></span>", "skill"], army: ["<span class=\"tl\">ARMY<small>กองทัพ</small></span>", "troop"], shop: ["<span class=\"tl\">SHOP<small>ร้าน</small></span>", "gold"], market: ["<span class=\"tl\">MARKET<small>ตลาด</small></span>", "trade"], pad: ["<span class=\"tl\">KEYS<small>ปุ่ม</small></span>", "tools"] };
const PCOL = [["#1c0e28", "#5a3a7a"], ["#0c0c20", "#3a3e7a"], ["#2a1808", "#7a5020"], ["#14200a", "#4a6a20"], ["#0e2238", "#3a7aa8"], ["#2a0c06", "#8a3a14"], ["#2a0808", "#8a1a14"], ["#20232e", "#5a6070"]];
const DUAL_TXT = "ใช้ตอนถือสองมือ (สายดาบ กระบี่ แอสซาซิน) · ค่าพลังนับเต็ม มือรองฟันซ้ำ";
const CLS_DESC = { spin: "หมุนตัวฟันศัตรูรอบตัว", dash: "พุ่งแทงทะลวงไปข้างหน้า", slam: "ผ่าพื้นเกิดแรงกระแทกรอบเป้า", guard: "ตั้งโล่ลดความเสียหายที่ได้รับ", punch: "ชกหนักใส่เป้าตรงหน้า", volley: "ยิงลูกศรสามดอกเป็นรูปพัด", blast: "ระเบิดเวทใส่เป้าที่ใกล้ที่สุด", heal: "ฟื้นพลังชีวิตตัวเอง", blink: "พริบตาไปหาเป้าแล้วแทง" };
const SUMS = { undead: ["ทหารอันเดด", "ฟื้นจากศพด้วยสกิลปลุกศพ แรงเต็มเท่าตอนมีชีวิต · ตายแล้วหายไปตลอดกาล"], fire: ["ทหารไฟ", "สกิล \"อัญเชิญทหารไฟ\" เรียกอสูรเพลิงครั้งละ 2 ตน อยู่ถาวร ตีแล้วศัตรูติดไฟ · ตายแล้วหายไป"], shadow: ["ทหารเงา", "ผูกเงาจากศพ (ศัตรูยิ่งแรงยิ่งสำเร็จยาก) · ล้มแล้วฟื้นเองอัตโนมัติหลัง 6 วินาที หักมานาตัวละ 5 + 15% ของเลเวลเงา (ใช้เฉพาะมานาที่เกิน 20% ของหลอด) · ปุ่มเก็บเงาเก็บเข้าร่างได้ (โจมตี +2% ต่อเงา)"], roach: ["แมลงสาบยักษ์", "สกิลแรกเรียกครั้งละ 2 ตัว อยู่ถาวร · ถึกมากแต่ตีเบา"], golem: ["โกเลมน้ำแข็ง", "สกิลแรกเรียก 1 ตัว อยู่ถาวร · สกิลยิ่งสูงโกเลมยิ่งแรงและมีได้มากขึ้น"] };
const closeHero = () => { $("hmenu").style.display = "none"; };
let heroFrom = null;                                               // หน้าย่อยเปิดมาจากหมวดไหนของเมนูผู้กล้า (ปุ่ม "กลับ" พากลับไปที่เดิม)
const toPage = pg => () => { heroFrom = { tab: heroTab }; closeHero(); openHunter(pg); };
function heroBack() { const f = heroFrom || {}; $("pick").style.display = "none"; openHero(f.tab || "home"); }
const hmH = (t, small) => el("div", "hm-h", `<span class="t">${t}</span>${small ? ` <small>${small}</small>` : ""}`);
const goBtn = (label, fn, cls = "", off = false) => btn(label, fn || (() => {}), { cls: "hm-go " + cls, off });
// จัดการลูกน้องจากศพ: ตั้งว่าจะปลุกชนิดไหน และถอนตัวที่ไม่ต้องการออกให้มีที่ว่าง
const SUM_KINDS = ["slime", "wolf", "goblin", "skeleton", "golem", "roach", "boss", "dgboss", "wboss", "demon"];
function sumManage(sum) {
  const h = HN.H(act.bag), noEx = h.noEx || {}, all = act.army.filter(u => u.sum === sum), cnt = k => all.filter(u => u.kind === k).length;
  const kinds = [...new Set([...SUM_KINDS.filter(k => MONSTERS[k]), ...all.map(u => u.kind)])];
  choose(`จัดการ${SUMS[sum][0]} ${all.filter(u => u.pid === undefined).length}${sum === "shadow" ? " (ไม่จำกัด)" : `/${SK.sumCap(act.bag, sum)}`}`, sum === "shadow" ? "แตะชนิดเพื่อเปิด/ปิดการสกัด หรือถอนเงาส่วนตัว · เงาที่เป็นประชาชนเป็นทหารเสมอ ถอนที่นี่ไม่ได้" : "แตะชนิดเพื่อเปิด/ปิดการปลุก หรือถอนตัวที่มีอยู่", [
    ...kinds.map(k => ({ html: `<b>${(MONSTERS[k] || {}).name || k}${cnt(k) ? ` ×${cnt(k)}` : ""}</b><span>${noEx[k] ? "❌ ไม่ปลุกชนิดนี้" : "✅ ปลุกชนิดนี้"}</span>`, fn: () => sumKind(sum, k) })),
    { html: "<b>กลับ</b>", fn: () => openHero("army") }], () => openHero("army"));
}
function sumKind(sum, k) {
  const h = HN.H(act.bag), noEx = h.noEx || (h.noEx = {}), L = act.army.filter(u => u.sum === sum && u.kind === k && u.pid === undefined), nm = (MONSTERS[k] || {}).name || k;   // เงาที่เป็นประชาชนถอนจากตรงนี้ไม่ได้
  const drop = n => { let c = 0; for (const u of L.slice(0, n)) { const i = act.army.indexOf(u); if (i < 0) continue; act.army.splice(i, 1); for (let j = act.allies.length - 1; j >= 0; j--) if (act.allies[j].src === u) act.allies.splice(j, 1); c++; } saveBag(); toast(`ถอน${nm} ${c} ตนแล้ว`, "good"); sumManage(sum); };
  choose(`${nm}${L.length ? ` ×${L.length}` : ""}`, "", [
    { html: `<b>${noEx[k] ? "เปิดการปลุกชนิดนี้" : "ไม่ปลุกชนิดนี้"}</b><span>${noEx[k] ? "สกิลจะปลุกศพชนิดนี้ได้อีก" : "สกิลจะข้ามศพชนิดนี้ไป"}</span>`, fn: () => { if (noEx[k]) delete noEx[k]; else noEx[k] = 1; saveBag(); sumManage(sum); } },
    ...(L.length ? [{ html: "<b>ถอน 1 ตน</b><span>ถอนแล้วเอาคืนไม่ได้</span>", fn: () => drop(1) }] : []),
    ...(L.length > 1 ? [{ html: `<b>ถอนทั้งหมด ${L.length} ตน</b><span>ถอนแล้วเอาคืนไม่ได้</span>`, fn: () => choose(`ถอน${nm}ทั้งหมด ${L.length} ตน?`, "เอาคืนไม่ได้", [{ html: "<b>ถอนทั้งหมด</b>", fn: () => drop(L.length) }, { html: "<b>ไม่ถอน</b>", fn: () => sumManage(sum) }], () => sumManage(sum)) }] : []),
    { html: "<b>กลับ</b>", fn: () => sumManage(sum) }], () => sumManage(sum));
}
function hmCard(src, pal, title, sub, desc, go) {
  const c = el("div", "hm-card"), [c1, c2] = PCOL[pal] || PCOL[7];
  c.innerHTML = `<i class="gi" style="--c1:${c1};--c2:${c2}"><img src="${src}" alt=""></i><div><b>${title}</b>${sub || ""}</div>`;
  c.appendChild(go || el("span")); c.appendChild(el("p", "", desc)); return c;
}
const hmTile = (icon, title, sub, fn, badge, off) => btn(`${icon}<b>${title}</b><span>${sub}</span>${badge ? `<b class="bd">${badge}</b>` : ""}`, fn, { cls: "hm-tile", off });
function heroBadges() {
  const B = act.bag, h = HN.H(B), day = Math.floor(sim.t / CFG.DAY);
  const nt = act.hero ? act.hero.nation : -1, sl = act.hero ? SK.slotsOf(nt) : [], ups = sl.some(i => !SK.skWhy(B, i, nt)), qs = HN.quests(B, sim.world.seed, sim.t).filter(q => !q.done && q.have >= q.need).length;
  return { gear: act.hero ? gUps(B).length + [...B.items, ...Object.values(B.eq)].filter(it => WLV.perkPending(it) >= 0).length : 0, char: Math.max(0, HN.statLeft(h)) + (h.stNw ? 1 : 0) + TRN.TR_IDS.filter(id => TRN.trReady(B, id)).length, skill: (ups ? SK.skPts(B) : 0) + Math.max(0, HN.skillLeft(h)) + sl.filter(i => SK.brPending(B, i) >= 0).length + (act.hero && SK.hasSk(nt, SK.ULT) && SK.ultOf(h) < 0 && SK.empLv(h) >= SK.SK_REQ[SK.ULT] ? 1 : 0) + (act.hero && [1, 2, 3, 4].some(j => SK.empLv(h) >= WS_REQ[j] && BL.wsLv(h, act.hero.cls, j) < BL.WS_MAX) ? Math.max(0, BL.wsLeft(h, act.hero.cls)) : 0), army: 0, adv: qs + (h.lvls >= 1 && !h.cb ? 1 : 0) };
}
function upSkill(i) {
  const B = act.bag, p = act.hero; if (!p) return; const why = SK.skWhy(B, i, p.nation);
  if (why) return toast(why, "bad");
  SK.skUp(B, i, p.nation); guideMark("skup"); const def = skDefOf(p, i), L = SK.skLv(B, i);
  toast(`${def.name} ขั้น ${SK.stageOf(L)}${L > 1 && SK.MILESTONES[L] ? ` · ${SK.MILESTONES[L]}` : ""}`, "good"); sfx("level"); saveBag(); badgeAt = 0;
  if ($("hmenu").style.display === "flex") { openHero(); skBurst(i, L === 1 ? "learn" : SK.BR_LV.includes(L) ? "mile" : "up"); }
  const k = SK.BR_LV.indexOf(L); if (k >= 0 && SK.brOf(B, i)[k] < 0) setTimeout(() => brPicker(i, k), 650);
}
// อัลติ: เลเวลจักรพรรดิ 25 เลือก 1 ใน 2 (ครั้งแรกฟรี เปลี่ยนทีหลังใช้ทอง) · ปุ่มอัลติยังเป็นค่าเริ่มต้น = ใส่ให้เอง
function ultPicker() {
  const p = act.hero; if (!p) return; const B = act.bag, h = HN.H(B), P = PATHS[p.nation], cur = SK.ultOf(h); if (!P.ults) return;
  choose("เลือกอัลติ", cur < 0 ? `เลือกได้ 1 ใน ${P.ults.length} · `+"ครั้งแรกฟรี เปลี่ยนทีหลังใช้ทอง (ระดับที่อัปไว้อยู่ครบ)" : `เปลี่ยนอัลติใช้ ${SK.ultSwapCost(act.bag)} ทอง · ระดับที่อัปไว้อยู่ครบ`,
    P.ults.map((u, k) => ({ html: `<b>${u.name}${k === cur ? " ✔" : ""}</b><span>${u.desc}</span>`, off: k === cur, fn: () => { const why = SK.ultPick(B, p.nation, k); if (why) return toast(why, "bad"); toast(`อัลติ: ${u.name}${LD.ldOf(h).u === "u" ? " · ใส่ปุ่มอัลติให้แล้ว" : ""}`, "good"); sfx("level"); saveBag(); badgeAt = 0; openHero("skill"); } })),
    () => openHero("skill"));
}
/* ---------- หน้าอัปสกิล: หัวแต้มสกิล · การ์ดสกิล (วงแหวนระดับ ดาวชำนาญ ค่าพลังก่อน/หลัง เส้นทางแขนงวิวัฒน์) · หน้ารายละเอียด · เลือกแขนง ---------- */
const TIER_COL = ["#8fa6c4", "#5fd38a", "#b48cff", "#ffcf4a"], TIER_EN = ["NOVICE", "ADEPT", "EXPERT", "MASTER"];
const CAT_EN = { blast: "ATTACK", summon: "SUMMON", buff: "BUFF", control: "CONTROL", support: "SUPPORT" };
const WK_TINT = { blood: ["rgba(120,10,16,0.06)", "rgba(170,12,24,0.2)"], ice: ["rgba(180,225,255,0.11)"], harvest: ["rgba(255,190,80,0.07)"], arcane: ["rgba(150,90,255,0.09)", "rgba(130,70,255,0.14)"] };
const skDefOf = (p, i, form) => (i === SK.CLS ? SK.clsDef(p.cls, act.bag) : SK.skDef(p.nation, i, form || null, HN.H(act.bag).ul));
const skDescOf = (def, i) => (i === SK.CLS ? CLS_DESC[def.type] || "" : def.desc || "");
// ค่าพลังของสกิลที่ระดับ L (แรง % · มานา · พัก วิ) ตามแขนงและดาวชำนาญ
function skStat(B, i, def, L) {
  const Lx = Math.max(1, L), bm = SK.brMods(B, i, def.type);
  const lv = act.hero ? act.hero.lvl : SK.empLv(HN.H(B)), mp = Math.round((i === SK.CLS ? SK.clsMp(Lx, lv) : SK.skMp(def, Lx, lv)) * (bm.mp ? 0.7 : 1));
  const cd = def.cd ? Math.round(def.cd * SK.skCdK(Lx) * (bm.cd ? 0.78 : 1) * 10) / 10 : 0;
  return { pow: Math.round(SK.skPow(Lx) * SK.mxPow(B, i) * (bm.mul ? 1.18 : 1) * 100), mp, cd };
}
const skRing = (src, pal, L, tier) => { const f = Math.min(1, L / SK.SK_MAX), [c1, c2] = PCOL[pal] || PCOL[7];
  return `<span class="skring" style="--t:${TIER_COL[tier]};--c1:${c1};--c2:${c2}"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="29" class="bg"/><circle cx="32" cy="32" r="29" class="fg" stroke-dasharray="${(f * 182.2).toFixed(1)} 182.2" transform="rotate(-90 32 32)"/></svg><img src="${src}" alt=""><b>${L || "–"}</b></span>`; };
const skStars = n => { const st = SK.mxStars(n); return `<span class="skstars" title="ดาวชำนาญ">${[0, 1, 2, 3, 4].map(k => `<u class="${k < st ? "on" : ""}">★</u>`).join("")}</span>`; };
function skHead(B, h, p, pts, E) {
  const sl = SK.slotsOf(p.nation), pend = sl.filter(i => SK.brPending(B, i) >= 0).length, can = sl.some(i => !SK.skWhy(B, i, p.nation));
  const d = el("div", "skhd2");
  d.innerHTML = `<span class="pts${pts > 0 ? " live" : ""}"><b>${pts}</b><small>แต้มสกิล</small></span><p>ได้ 1 แต้มทุกเลเวล · สกิลละ 5 ขั้น ขั้น 3–5 ได้เลือกแขนง${pend ? ` · <em>รอเลือกแขนง ${pend} สกิล</em>` : ""}</p>`;
  d.appendChild(btn("อัปให้อัตโนมัติ", () => skAuto(), { cls: "go", off: !(can || pend) }));
  return d;
}
const skOpen = new Set();                             // การ์ดสกิลที่กางรายละเอียดไว้
// การ์ดสกิลแบบแถวเดียว: ไอคอน ชื่อ จุดบอกขั้น ปุ่มขึ้นขั้นถัดไป · แตะแถวเพื่อกางค่าพลังและแขนง
function skCard(i, B, p, E) {
  const def = skDefOf(p, i), L = SK.skLv(B, i), S = SK.stageOf(L), why = SK.skWhy(B, i, p.nation), pal = i === SK.CLS ? 7 : p.nation, cat = SK.catOf(def.type), br = SK.brOf(B, i), C = SK.BR_CAT[cat];
  const NL = SK.nextLv(L), now = skStat(B, i, def, L), nx = L && L < SK.SK_MAX ? skStat(B, i, def, NL) : null, locked = E < SK.SK_REQ[i], pend = SK.brPending(B, i) >= 0, cost = SK.stageCost(L), st = SK.mxStars(SK.mxOf(B, i));
  const c = el("div", `skr${L ? "" : " off"}${skOpen.has(i) || pend ? " open" : ""}`); c.dataset.sk = i;
  const pips = [1, 2, 3, 4, 5].map(k => `<i class="${k <= S ? "on" : ""}"></i>`).join("");
  const dif = (a, b, u) => (b === undefined || a === b ? `${a}${u}` : `${a}${u} <em>→ ${b}${u}</em>`);
  const nodes = SK.BR_LV.map((lv, k) => { const o = br[k], ok = L >= lv;
    if (o >= 0) { const b = SK.BRANCH[C[k][o]]; return `<button class="bn on" data-k="${k}"><img src="${skillIcon(b.icon, pal)}" alt="">${b.name}</button>`; }
    return ok ? `<button class="bn pick" data-k="${k}">เลือกแขนง</button>` : `<span class="bn lock">ขั้น ${k + 3}</span>`; }).join("");
  c.innerHTML = `<div class="r1"><img class="ico" src="${skillIcon(def.type, pal)}" alt=""><div class="nm"><b>${def.name}</b><span class="pips">${pips}</span><small>${L ? `ขั้น ${S}/5` : locked ? `ปลดที่เลเวลจักรพรรดิ ${SK.SK_REQ[i]}` : "ยังไม่ได้เรียน"} · ${i === SK.CLS ? "อาชีพ · " : i === SK.ULT ? "อัลติ · " : ""}${SK.CAT_NAME[cat]}${st ? ` · ดาว ${st}/5` : ""}</small></div></div>
    <div class="r2"><span>พลัง <b>${dif(now.pow, nx ? nx.pow : undefined, "%")}</b></span><span>มานา <b>${dif(now.mp, nx ? nx.mp : undefined, "")}</b></span>${now.cd ? `<span>คูลดาวน์ <b>${dif(now.cd, nx ? nx.cd : undefined, " วิ")}</b></span>` : ""}
      ${L && L < SK.SK_MAX ? `<p>ขั้น ${S + 1} ได้: ${SK.MILESTONES[NL]}</p>` : ""}<div class="brs"><small>แขนง</small>${nodes}</div></div>`;
  const go = btn(L >= SK.SK_MAX ? "<b>ครบ 5 ขั้น</b>" : why ? `<b>${L ? `ขั้น ${S + 1}` : "เรียน"}</b><small>${why.startsWith("แต้ม") ? `ต้องมี ${cost} แต้ม` : locked ? `เลเวล ${SK.SK_REQ[i]}` : why}</small>` : `<b>${L ? `ขึ้นขั้น ${S + 1}` : "เรียน"}</b><small>ใช้ ${cost} แต้ม</small>`, e => { e.stopPropagation(); upSkill(i); }, { cls: "skup go" + (L >= SK.SK_MAX ? " max" : ""), off: !!why });
  c.firstChild.appendChild(go);
  c.onclick = e => { const n = e.target.closest(".bn"); if (n && n.dataset.k !== undefined && !n.classList.contains("lock")) return brPicker(i, +n.dataset.k);
    if (e.target.closest(".r2 p, .ico")) return skDetail(i);
    if (skOpen.has(i)) skOpen.delete(i); else skOpen.add(i); c.classList.toggle("open", skOpen.has(i) || pend); };
  return c;
}
// อัปให้อัตโนมัติ: ใช้แต้มที่ค้างกับสกิลที่ใช้บ่อยที่สุดก่อน (นับจากความชำนาญ) แล้วเลือกแขนงแรกให้ทุกแขนงที่ค้าง · เปลี่ยนแขนงทีหลังได้ที่การ์ด
function skAuto() {
  const B = act.bag, p = act.hero; if (!p) return; let ups = 0, brs = 0;
  for (let g = 0; g < 80; g++) { const can = SK.slotsOf(p.nation).filter(i => !SK.skWhy(B, i, p.nation)); if (!can.length) break;
    can.sort((a, b) => SK.mxOf(B, b) - SK.mxOf(B, a) || SK.skLv(B, a) - SK.skLv(B, b)); if (!SK.skUp(B, can[0], p.nation)) break; ups++; }
  for (const i of SK.slotsOf(p.nation)) for (let k; (k = SK.brPending(B, i)) >= 0;) { if (SK.brPick(B, i, k, 0)) break; brs++; }
  if (!ups && !brs) return toast("ไม่มีแต้มหรือแขนงให้อัป", "bad");
  guideMark("skup"); saveBag(); badgeAt = 0; sfx("level"); toast(`อัปให้แล้ว ${ups} ขั้น${brs ? ` · เลือกแขนงให้ ${brs} แขนง (แตะแขนงที่การ์ดเพื่อเปลี่ยน)` : ""}`, "good"); if ($("hmenu").style.display === "flex") openHero();
}
// เอฟเฟกต์ตอนอัป: การ์ดเรืองแสง วงแหวนกระพริบ ประกายแตกออก
function skBurst(i, kind) {
  const c = document.querySelector(`.skr[data-sk="${i}"]`); if (!c) return;
  c.classList.add("bump", kind); const r = c.querySelector(".skring"); if (!r) return;
  for (let k = 0; k < (kind === "mile" ? 22 : 14); k++) { const s = el("i", "spk"), an = (k / 14) * 6.283 + Math.random() * 0.4, d = 34 + Math.random() * (kind === "mile" ? 46 : 26); s.style.setProperty("--dx", `${Math.cos(an) * d}px`); s.style.setProperty("--dy", `${Math.sin(an) * d}px`); s.style.animationDelay = `${Math.random() * 0.08}s`; r.appendChild(s); }
  setTimeout(() => { c.classList.remove("bump", kind); r.querySelectorAll(".spk").forEach(s => s.remove()); }, 1100);
}
function skOverlay(cls) { closeSkOv(); const o = el("div", "skov " + (cls || "")); o.id = "skov"; o.onclick = e => { if (e.target === o) closeSkOv(); }; $("hmbox").appendChild(o); return o; }
function closeSkOv() { const o = $("skov"); if (o) o.remove(); }
// หน้ารายละเอียดสกิล: คำอธิบาย ค่าพลัง ดาวชำนาญ และแขนงวิวัฒน์ครบทั้ง 3 ขั้น
function skDetail(i) {
  const p = act.hero; if (!p) return; const B = act.bag, h = HN.H(B), def = skDefOf(p, i), L = SK.skLv(B, i), tier = SK.SK_TIER(L), pal = i === SK.CLS ? 7 : p.nation, cat = SK.catOf(def.type), br = SK.brOf(B, i), C = SK.BR_CAT[cat];
  const n = SK.mxOf(B, i), st = SK.mxStars(n), nextS = SK.MX_STEPS[st], prevS = st ? SK.MX_STEPS[st - 1] : 0, now = skStat(B, i, def, L);
  const P = PATHS[p.nation], fdef = i !== SK.CLS && P.form ? P.form.skills[SK.bookIx(i)] || null : null, fcat = fdef ? SK.catOf(fdef.type) : null;
  const o = skOverlay(), box = el("div", "skbox"); o.appendChild(box); box.style.setProperty("--t", TIER_COL[tier]);
  box.innerHTML = `<button class="skx" aria-label="ปิด">✕</button>
    <div class="skdh">${skRing(skillIcon(def.type, pal), pal, L, tier)}<div><b>${def.name}</b><span style="color:${TIER_COL[tier]}">${L ? `${SK.TIER_NAME[tier]} · ขั้น ${SK.stageOf(L)}/5` : "ยังไม่ได้เรียน"} · ${SK.CAT_NAME[cat]}</span>${skStars(n)}</div></div>
    <p class="skdd">${skDescOf(def, i)}</p>
    <div class="sks big"><span class="ch"><small>PWR แรง</small>${now.pow}%</span><span class="ch"><small>MP มานา</small>${now.mp}</span>${now.cd ? `<span class="ch"><small>CD พัก</small>${now.cd}s</span>` : ""}</div>
    <div class="skmx"><div><b>ดาวชำนาญ ${st}/5</b><span>${nextS ? `ใช้อีก ${nextS - n} ครั้งได้ดาวถัดไป` : "ครบ 5 ดาว แรงขึ้น 15%"}</span></div><i><u style="width:${nextS ? Math.round((n - prevS) / (nextS - prevS) * 100) : 100}%"></u></i></div>
    <div class="skms">ระดับ 3: มานาลด 10% · ระดับ 6: แรงขึ้นอีก 10% · ระดับ 10: พักสั้นลงอีก 7.5%</div>
    <div class="hm-h"><span class="t">วิวัฒน์ <i>แขนงวิวัฒน์</i></span> <small>${fdef && fcat !== cat ? `ในร่างแปลง "${fdef.name}" เป็น${SK.CAT_NAME[fcat]} ได้ผลตามหมวดนั้น · ` : ""}เปลี่ยนทางที่เลือกแล้วใช้ ${SK.brSwapCost(act.bag)} ทอง</small></div>`;
  SK.BR_LV.forEach((lv, k) => {
    const row = el("div", "brrow" + (L >= lv ? "" : " lock")); row.innerHTML = `<span class="brlv">LV<b>${lv}</b></span>`;
    C[k].forEach((id, c) => { const b = SK.BRANCH[id], on = br[k] === c, f2 = fdef && fcat !== cat ? SK.BRANCH[SK.BR_CAT[fcat][k][c]] : null;
      const bt = btn(`<img src="${skillIcon(b.icon, pal)}" alt=""><b>${b.name}${on ? " ✔" : ""}</b><span>${b.desc}</span>${f2 ? `<small>ร่างแปลง: ${f2.name}</small>` : ""}`, () => brChoose(i, k, c), { cls: "brc" + (on ? " on" : ""), off: L < lv });
      row.appendChild(bt); });
    box.appendChild(row);
  });
  box.querySelector(".skx").onclick = closeSkOv;
}
// เลือกแขนงของขั้น k: การ์ดใหญ่สองใบ
function brPicker(i, k) {
  const p = act.hero; if (!p) return; const B = act.bag, def = skDefOf(p, i), L = SK.skLv(B, i), pal = i === SK.CLS ? 7 : p.nation, cat = SK.catOf(def.type), cur = SK.brOf(B, i)[k];
  if (L < SK.BR_LV[k]) return toast(`อัป${def.name}ถึงระดับ ${SK.BR_LV[k]} ก่อน`, "bad");
  const o = skOverlay("pick"), box = el("div", "skbox brpk"); o.appendChild(box);
  box.innerHTML = `<button class="skx" aria-label="ปิด">✕</button><div class="brt"><small>แขนงของขั้น ${k + 3}</small><b>${def.name}</b><span>เลือก 1 ทาง${cur >= 0 ? ` · เปลี่ยนใช้ ${SK.brSwapCost(act.bag)} ทอง` : " · เลือกครั้งแรกฟรี"}</span></div>`;
  const two = el("div", "brtwo"); box.appendChild(two);
  SK.BR_CAT[cat][k].forEach((id, c) => { const b = SK.BRANCH[id];
    two.appendChild(btn(`<span class="bri"><img src="${skillIcon(b.icon, pal)}" alt=""></span><b>${b.name}</b><span>${b.desc}</span><em>${cur === c ? "เลือกอยู่" : cur >= 0 ? `เปลี่ยนเป็นทางนี้ · ${SK.brSwapCost(act.bag)} ทอง` : "เลือกทางนี้"}</em>`, () => brChoose(i, k, c), { cls: "brbig" + (cur === c ? " on" : "") })); });
  box.querySelector(".skx").onclick = closeSkOv;
}
function brChoose(i, k, c) {
  const B = act.bag, p = act.hero; if (!p) return; const cur = SK.brOf(B, i)[k]; if (cur === c) return closeSkOv();
  const why = SK.brPick(B, i, k, c); if (why) return toast(why, "bad");
  const def = skDefOf(p, i), b = SK.BRANCH[SK.BR_CAT[SK.catOf(def.type)][k][c]];
  toast(`${def.name}: แขนง "${b.name}"`, "good"); sfx("build"); saveBag(); badgeAt = 0; closeSkOv();
  if ($("hmenu").style.display === "flex") { openHero(); skBurst(i, "mile"); }
}
const nextUp = L => `ขั้น ${SK.stageOf(SK.nextLv(L))}: ${SK.MILESTONES[SK.nextLv(L)] || ""}`;
/* ---------- หน้าอุปกรณ์: ช่องที่ใส่ · ปุ่มลัด · กระเป๋าพร้อมเทียบกับของที่ใส่ · หน้ารายละเอียดเทียบทีละค่า ---------- */
let gearSel = null, gearF = "all", gearTop = 0;
function gearOpen(sel) { const b = $("hmbody"); gearTop = b.scrollTop; b._tab = null; gearSel = sel; openHero("gear"); }
function gearBack() { const b = $("hmbody"); b._tab = null; gearSel = null; openHero("gear"); b.scrollTop = gearTop; }
const GST = [["atk", "โจมตี"], ["def", "กันภัย"], ["hp", "ชีวิต"]];
const SLOT_IC = { weapon: "sword", off: "fang", helm: "shield", armor: "shield", gloves: "fist", boots: "dash", charm: "heart", charm2: "heart" };
const GF = { all: "ทั้งหมด", weapon: "อาวุธ", helm: "หมวก", armor: "เกราะ", gloves: "ถุงมือ", boots: "รองเท้า", charm: "เครื่องราง" };
const gName = it => `<em class="rk r${it.q}">${RARITY[it.q].short}</em><span style="color:${RARITY[it.q].color}">${it.name}${it.up ? ` +${it.up}` : ""}</span>${GR.spOf(it) ? " ★" : ""}${WLV.wlOf(it) > 1 ? ` <small>Lv${WLV.wlOf(it)}</small>` : ""}${WLV.perkPending(it) >= 0 ? " <b style='color:#ffd24a'>!</b>" : ""}`;
const gStats = it => GST.filter(([k]) => HN.itemStat(it, k)).map(([k, n]) => `${n} +${HN.itemStat(it, k)}`).join(" · ") || "ไม่มีค่าพลังหลัก";
function gCmp(B, it) {                               // เทียบกับชิ้นที่จะถูกแทน: up ดีกว่า · dn แย่กว่า · eq เท่ากัน · new ช่องยังว่าง
  const sl = slotOf(B, it), cur = B.eq[sl];
  if (!cur) return { sl, cur, k: "new", t: "ช่องว่าง<br>ใส่ได้เลย" };
  const d = Math.round(itemScore(it) - itemScore(cur));
  return { sl, cur, d, k: d > 0 ? "up" : d < 0 ? "dn" : "eq", t: d > 0 ? `▲ ดีกว่า<br>+${d}` : d < 0 ? `▼ แย่กว่า<br>${d}` : "= เท่ากัน" };
}
const gUps = B => B.items.filter(it => { const c = gCmp(B, it); return c.k === "up" || c.k === "new"; });
function gAuto(B) { for (let g = 0; g < 40; g++) { const it = [...B.items].sort((a, b) => itemScore(b) - itemScore(a)).find(x => { const c = gCmp(B, x); return c.k === "up" || c.k === "new"; }); if (!it) break; equip(B, it); } }
// เลเวลอาวุธ: แถบ EXP · ความสามารถที่เลือกแล้ว · ปุ่มเลือก 1 ใน 2 เมื่อถึงเลเวล 5/10/15/20
function wlBlock(body, B, it) {
  const L = WLV.wlOf(it), T = WLV.perksOf(it), pk = WLV.perkList(it), t = WLV.perkPending(it), need = WLV.wlNeed(L), x = Number(it.wx) || 0;
  const fxs = f => Object.entries(f).map(([k, v]) => GR.affixText(k, v)).join(" · ");
  const d = el("div", "gnote"); body.appendChild(d);
  d.innerHTML = `<b>เลเวลอาวุธ ${L}/${WLV.WL_MAX}</b> · ค่าพลังหลัก +${Math.round((WLV.wlK(it) - 1) * 100)}%${L < WLV.WL_MAX ? ` · EXP ${Math.floor(x)}/${need}` : " · สูงสุด"}`
    + `<i style="display:block;height:6px;margin:6px 0;border-radius:3px;background:linear-gradient(90deg,#ffd24a ${L >= WLV.WL_MAX ? 100 : Math.round(x / need * 100)}%,#ffffff22 0)"></i>`
    + `<small>ฆ่ามอนตอนถือเล่มนี้ได้ EXP (มือรองได้ครึ่ง) · เลเวล ${WLV.PERK_AT.join("/")} เลือกความสามารถ 1 ใน 2 เลือกแล้วเปลี่ยนไม่ได้</small>`
    + (T ? `<br>${WLV.PERK_AT.map((v, i) => { const c = pk[i]; return `เลเวล ${v}: ${c === undefined ? `<span style="color:#8a8a9a">${T[i][0].name} หรือ ${T[i][1].name}</span>` : `<b style="color:#7dff9a">${T[i][c].name}</b> (${fxs(T[i][c].fx)})`}`; }).join("<br>")}` : "");
  if (t >= 0) { const box = el("div", "gbtns"); body.appendChild(box);
    for (const c of [0, 1]) box.appendChild(goBtn(`เลือก ${T[t][c].name}<small>${fxs(T[t][c].fx)}</small>`, () => choose(`เลือก ${T[t][c].name}?`, "เลือกแล้วเปลี่ยนไม่ได้ อาวุธเล่มนี้จะเป็นแบบนี้ตลอดไป", [{ html: "<b>ยืนยัน</b>", fn: () => { if (WLV.perkPick(it, c)) { saveBag(); sfx("level"); toast(`${it.name}: ได้ความสามารถ ${T[t][c].name}`, "good"); } $("hmbody")._tab = null; openHero("gear"); } }], () => {}), "up")); }
}
function gearDetail(body, B, it, slot) {
  const worn = !!slot, c = worn ? null : gCmp(B, it), cur = c && c.cur, S = HN.SETS[it.set], sp = GR.spOf(it), T = GR.TYPES[it.ty], fx = GR.fxLines(it), back = gearBack;
  body.appendChild(goBtn("← กลับไปหน้าอุปกรณ์", back, "dark"));
  const d = el("div", "gdet"); body.appendChild(d);
  d.innerHTML = `<div class="hd">${gearIc(it, 54)}<div><b>${gName(it)}</b><span>${KINDS[it.slot]}${T ? ` แบบ${T.name}` : ""} · ${RARITY[it.q].name} · เลเวลของ ${it.lvl}${worn ? " · <b style='color:#7dff9a'>ใส่อยู่</b>" : ""}</span></div></div>`
    + `<table class="gtab"><tr><th>ค่าพลัง</th><th>ชิ้นนี้</th>${worn ? "" : `<th>${cur ? "ที่ใส่อยู่" : "ช่องนี้ว่าง"}</th><th>ถ้าใส่</th>`}</tr>${GST.map(([k, n]) => { const a = HN.itemStat(it, k), b = cur ? HN.itemStat(cur, k) : 0, df = a - b; if (!a && !b) return ""; return `<tr><td>${n}</td><td>+${a}</td>${worn ? "" : `<td>${b ? `+${b}` : "<span class='z'>-</span>"}</td><td class="${df > 0 ? "u" : df < 0 ? "d" : "z"}">${df > 0 ? "▲ +" : df < 0 ? "▼ " : ""}${df || "เท่าเดิม"}</td>`}</tr>`; }).join("")}</table>`
    + (LGD.legOf(it) ? `<p><b style="color:#ffb23a">อาวุธตำนาน:</b> ${LGD.legOf(it).text}<br><i style="color:#c8c0a8">${LGD.legOf(it).lore}</i></p>` : it.slot === "weapon" && GR.VNAMES[it.ty] ? `<p><b>แบบ:</b> ${GR.varOf(it).name} — ${GR.varOf(it).desc}</p>` : "")
    + swArtLine(it)
    + `<p><b>ค่าเสริม:</b> ${fx.length ? fx.join(" · ") : "ไม่มี (แรงค์ D ขึ้นไปสุ่มได้ 1-3 อย่าง)"}${cur ? `<br><b>ชิ้นที่ใส่อยู่:</b> ${GR.fxLines(cur).join(" · ") || "ไม่มีค่าเสริม"}` : ""}</p>`
    + `<p><b>พลังพิเศษ ★:</b> ${sp ? `${sp.name} — ${sp.text(sp.val)}` : T ? `${GR.SPECIALS[T.sp].name} (ปลดเมื่อเป็นแรงค์ A ขึ้นไป) — ${GR.SPECIALS[T.sp].text(GR.SPECIALS[T.sp].v[0])}` : "ไม่มี"}</p>`
    + `<p><b>ตีบวก:</b> ${it.up ? `+${it.up} (ค่าพลัง +${it.up * 8}%)` : "ยังไม่ได้ตีบวก"} · <b>อัญมณี:</b> ${it.gem ? HN.GEMS[it.gem][0] : "ช่องว่าง"}${S ? ` · <b>ชุด${S.name}:</b> ${S.desc}` : ""}</p>`
    + (BL.elOf(it) ? `<p><b style="color:${BL.elOf(it).color}">ธาตุ${BL.elOf(it).name}:</b> ตีปกติมีโอกาส ${Math.round(BL.elChance(it) * 100)}% ใส่สถานะ${STATUS[BL.elOf(it).st].name} · ท่าติดเล่ม "${BL.elOf(it).art.name}" (ปุ่มท่าติดเล่มบนจอ หรือคีย์ B · มานา ${artMp(act)} · พัก ${BL.ART_CD} วิ${it.q >= 5 ? " · แรงค์ S แรงขึ้น 30%" : ""})</p>` : it.slot === "weapon" ? `<p><b>ธาตุ:</b> ไม่มี (อาวุธแรงค์ A–S มีธาตุและท่าติดเล่ม)</p>` : "")
    + (it.slot === "weapon" ? `<p style="color:#9fd0ff">อาวุธทุกแบบใช้ได้กับทุกอาชีพ ต่างกันที่ค่าพลังและพลังพิเศษ</p>` : "");
  if (it.slot === "weapon") wlBlock(body, B, it);
  const g = el("div", "gbtns"); body.appendChild(g);
  const done = msg => { bagFix(); if (msg) toast(msg, "good"); $("hmbody")._tab = null; gearSel = null; openHero("gear"); };
  if (worn) g.appendChild(goBtn("ถอดเก็บเข้ากระเป๋า", () => { unequip(B, slot); done(`ถอด${it.name}แล้ว`); }, "dark"));
  else {
    g.appendChild(goBtn(c.k === "dn" ? "ใส่ (แย่กว่าของเดิม)" : "ใส่เลย", () => { equip(B, it, c.sl); sfx("build"); done(`ใส่${it.name}แล้ว`); }, c.k === "dn" ? "dark" : "green"));
    if (it.slot === "charm" && B.eq.charm && B.eq.charm2) for (const sl of ["charm", "charm2"]) if (sl !== c.sl) g.appendChild(goBtn(`ใส่แทน${B.eq[sl].name}`, () => { equip(B, it, sl); sfx("build"); done(`ใส่${it.name}แล้ว`); }, "dark"));
    if (GR.offOK(it) && B.eq.weapon !== it) g.appendChild(goBtn(`ใส่มือรอง${B.eq.off ? ` (แทน${B.eq.off.name})` : ""}<small>${DUAL_TXT}</small>`, () => { equip(B, it, "off"); sfx("build"); done(`ใส่${it.name}ที่มือรองแล้ว`); }, "green"));
    g.appendChild(goBtn(`ขาย ${sellPrice(it)} ทอง`, () => { const k = B.items.indexOf(it); if (k >= 0) { B.items.splice(k, 1); B.gold += sellPrice(it); } done(`ขาย${it.name} ได้ ${sellPrice(it)} ทอง`); }, "dark"));
    { const y = BL.salvage(it); g.appendChild(goBtn(`ย่อยเป็นวัตถุดิบ<small>เหล็ก ${y.iron}${y.ess ? ` · แก่นดันเจี้ยน ${y.ess}` : ""} เข้าคลังประเทศ (ใช้ตีอาวุธ)</small>`, () => salvageItems(B, [it], () => done("")), "dark", me < 0)); }
  }
  g.appendChild(goBtn("ตีบวก / ฝังอัญมณี", () => { closeHero(); openHunter({ it }); }, ""));
}
// ย่อยของในกระเป๋าเป็นเหล็กและแก่นดันเจี้ยน เข้าคลังประเทศ (เพดานรวมต่อวัน)
function salvageItems(B, list, after) {
  if (me < 0 || !list.length) return; const y = BL.salvageAll(list);
  order({ type: "salvage", nation: me, items: list.map(it => ({ q: it.q, up: it.up || 0 })) }, r => {
    if (!r || !r.ok) return toast(r ? r.error : "ย่อยไม่ได้", "bad");
    for (const it of list) { const k = B.items.indexOf(it); if (k >= 0) B.items.splice(k, 1); } bagFix(); sfx("build");
    toast(`ย่อย ${r.n} ชิ้น ได้เหล็ก ${r.iron}${r.ess ? ` แก่นดันเจี้ยน ${r.ess}` : ""} เข้าคลังประเทศ${r.iron < y.iron || r.ess < y.ess ? " (ครบเพดานวันนี้ บางส่วนไม่ได้)" : ""}`, "good"); after();
  });
}
// อาวุธตำนาน 18 ชิ้น: ดรอปจากบอสเกต A/S หรือตีจากเศษบอส (ได้จากบอสเกต B ขึ้นไป)
let legOpen = false;
function legSection(body, B, h, p) {
  const sh = h.shard || 0, have = new Set([...B.items, ...Object.values(B.eq)].filter(Boolean).map(it => it.lg));
  const head = btn(`<b>อาวุธตำนาน ${have.size ? `(มี ${[...have].filter(Boolean).length}/18)` : ""}</b><small>เศษบอส ${sh} · ${legOpen ? "แตะเพื่อพับ" : "แตะเพื่อดูทั้ง 18 ชิ้น"}</small>`, () => { legOpen = !legOpen; $("hmbody")._tab = null; openHero("gear"); }, { cls: "hm-go dark" });
  body.appendChild(head); if (!legOpen) return;
  body.appendChild(el("div", "gnote", "ดรอปจากบอสเกตแรงค์ A (5%) และ S (10%) · หรือตีเองจากเศษบอส (บอสเกต B ได้ 1 · A ได้ 2 · S ได้ 3 · เกตแดงได้สองเท่า) · ไม่ขายในร้าน"));
  for (const id of LGD.LEG_IDS) { if (LGD.LEGENDS[id].ev) continue;      // ของอีเวนต์ ตีเองไม่ได้
    const L = LGD.LEGENDS[id], F = LGD.FORGE[L.q], card = el("div", "gitem tall"), got = have.has(id);
    card.innerHTML = `${gearIc({ slot: "weapon", ty: L.ty, q: L.q }, 42)}<b><em class="rk r${L.q}">${RARITY[L.q].short}</em><span style="color:${RARITY[L.q].color}">${L.name}</span>${got ? " ✔" : ""}</b><span class="cmp">${GR.TYPES[L.ty].name}${L.pair ? " · คู่" : ""}</span><small>${L.text}<br><i>${L.lore}</i></small>`;
    body.appendChild(card);
    const off = sh < F.shard ? `เศษบอสไม่พอ (${sh}/${F.shard})` : B.gold < F.gold ? `ทองไม่พอ (${nf(B.gold)}/${nf(F.gold)})` : B.items.length + (L.pair ? 2 : 1) > 30 ? "กระเป๋าเต็ม" : false;
    body.appendChild(goBtn(`ตี${L.name}<small> · เศษบอส ${F.shard} · ทอง ${nf(F.gold)}</small>`, () => choose(`ตี${L.name}?`, `ใช้เศษบอส ${F.shard} และทอง ${nf(F.gold)} · ได้อาวุธเลเวล ${p.lvl}${L.pair ? " สองเล่ม (ใส่ครบสองมือ)" : ""}`, [{ html: "<b>ยืนยันตี</b><span>เข้ากระเป๋าทันที</span>", fn: () => {
      if ((h.shard || 0) < F.shard || B.gold < F.gold) return toast("ตีไม่ได้", "bad");
      h.shard -= F.shard; B.gold -= F.gold; const got2 = LGD.makeLegend(id, act.nextId, p.lvl); act.nextId += got2.length; B.items.push(...got2); saveBag(); sfx("level"); toast(`ได้${L.name}แล้ว (อยู่ในกระเป๋า)`, "good"); $("hmbody")._tab = null; openHero("gear"); } }], () => {}), "up", off));
  }
}
let gearPick = null;                                   // ของที่แตะเลือกไว้ในหน้าอุปกรณ์ { it, slot? } (slot = ใส่อยู่)
const DOLL_L = ["helm", "armor", "gloves", "boots"], DOLL_R = ["weapon", "off", "charm", "charm2"];
const gRefresh = () => { $("hmbody")._tab = null; openHero("gear"); };
// แผงเทียบ: ค่าพลังหลักชิ้นนี้กับที่ใส่อยู่ (เขียว = ขึ้น แดง = ลง) + ปุ่มสวม/มือรอง/ขาย/ย่อย/รายละเอียด
function gearCmpPanel(B, p, it, slot) {
  const worn = !!slot, c = worn ? null : gCmp(B, it), cur = c && c.cur, d = el("div", "cmpP"), L = LGD.legOf(it), sp = GR.spOf(it);
  const row = ([k, n]) => { const a = HN.itemStat(it, k), b = cur ? HN.itemStat(cur, k) : 0, df = a - b; if (!a && !b) return ""; return `<tr><td>${n}</td><td>${worn ? a : `${b} → <b>${a}</b>`}</td>${worn ? "" : `<td class="${df > 0 ? "up" : df < 0 ? "dn" : ""}">${df > 0 ? "▲ +" + df : df < 0 ? "▼ " + df : "="}</td>`}</tr>`; };
  d.innerHTML = `<div class="ch">${gearIc(it, 40)}<div><b>${gName(it)}</b><small>${KINDS[it.slot]}${GR.TYPES[it.ty] ? ` · ${GR.TYPES[it.ty].name}` : ""} · เลเวลของ ${it.lvl}${worn ? " · ใส่อยู่" : cur ? ` · เทียบกับ ${cur.name}` : " · ช่องนี้ว่าง"}</small></div></div>`
    + `<table>${GST.map(row).join("")}</table>`
    + `<small class="fx">${[...GR.fxLines(it), ...(L ? ["ตำนาน: " + L.text] : sp ? ["★ " + sp.name] : [])].join(" · ") || "ไม่มีค่าเสริม"}</small>`;
  const g = el("div", "cb"); d.appendChild(g);
  const done = msg => { bagFix(); if (msg) toast(msg, "good"); gearPick = null; gRefresh(); };
  if (worn) g.appendChild(goBtn("ถอด", () => { unequip(B, slot); done(`ถอด${it.name}แล้ว`); }, "dark"));
  else {
    g.appendChild(goBtn(c.k === "dn" ? "สวม (แย่กว่า)" : "สวม", () => { equip(B, it, c.sl); sfx("build"); done(`สวม${it.name}แล้ว`); }, c.k === "dn" ? "dark" : "green"));
    if (GR.offOK(it) && DUAL_CLS.includes(p.cls)) g.appendChild(goBtn("มือรอง", () => { equip(B, it, "off"); sfx("build"); done(`ใส่${it.name}ที่มือรองแล้ว`); }, "green"));
    g.appendChild(goBtn(`ขาย ${sellPrice(it)}`, () => { const k = B.items.indexOf(it); if (k >= 0) { B.items.splice(k, 1); B.gold += sellPrice(it); } done(`ขาย${it.name} ได้ ${sellPrice(it)} ทอง`); }, "dark"));
    g.appendChild(goBtn("ย่อย", () => salvageItems(B, [it], () => done()), "dark"));
  }
  g.appendChild(goBtn("รายละเอียด", () => gearOpen({ it, slot }), "dark"));
  return d;
}
function gearPage(body, B, h, p) {
  GR.gearSync(B);
  if (gearSel && (B.items.includes(gearSel.it) || (gearSel.slot && B.eq[gearSel.slot] === gearSel.it))) return gearDetail(body, B, gearSel.it, gearSel.slot);
  gearSel = null;
  if (gearPick && !(B.items.includes(gearPick.it) || (gearPick.slot && B.eq[gearPick.slot] === gearPick.it))) gearPick = null;
  const ups = gUps(B), dual = DUAL_CLS.includes(p.cls), wrap = el("div", "eqv"); body.appendChild(wrap);
  // ซ้าย: ตัวละคร + ช่องรอบตัว
  const doll = el("div", "doll"); wrap.appendChild(doll);
  const slotBtn = sl => {
    const it = B.eq[sl], lock = sl === "off" && !dual, n = lock ? 0 : ups.filter(x => gCmp(B, x).sl === sl).length;
    const b = el("button", "ds" + (it ? "" : " empty") + (lock ? " lock" : "") + (gearPick && gearPick.slot === sl ? " on" : ""));
    b.innerHTML = `${it ? gearIc(it, 36) : skillImg(lock ? "shield" : SLOT_IC[sl], 7, 30)}<small>${lock ? "ล็อก" : SLOTS[sl]}</small>${n ? `<b class="upb">${n}</b>` : ""}${it && WLV.perkPending(it) >= 0 ? `<b class="upb pk">!</b>` : ""}`;
    if (it) b.style.borderColor = RARITY[it.q].color;
    b.onclick = () => {
      if (lock) return toast(`ช่องมือรองใช้ได้เฉพาะสายดาบ กระบี่ แอสซาซิน (ถือสองมือ) · ตอนนี้ร่างนี้เป็น${CLASSES[p.cls].name}`);
      gearF = sl === "charm2" ? "charm" : sl === "off" ? "weapon" : sl; gearPick = it ? { it, slot: sl } : null; gRefresh();
    };
    return b;
  };
  const colL = el("div", "dcol"), mid = el("div", "dmid"), colR = el("div", "dcol");
  for (const sl of DOLL_L) colL.appendChild(slotBtn(sl)); for (const sl of DOLL_R) colR.appendChild(slotBtn(sl));
  const cv = document.createElement("canvas"); cv.width = cv.height = 80; faceInto(cv, p); mid.appendChild(cv);
  mid.appendChild(el("div", "dst", GST.map(([k, n]) => `<span>${n}<b>${eqStat(act, k)}</b></span>`).join("")));
  mid.appendChild(el("div", "dsc", `พลังจากของ <b>${Math.round(Object.entries(B.eq).reduce((t, [sl, it]) => t + (it && (sl !== "off" || act.bag.dw) ? itemScore(it) : 0), 0))}</b>${act.bag.dw ? "<br><span style='color:#7dff9a'>ถือสองมือ</span>" : ""}`));
  doll.append(colL, mid, colR);
  // ขวา: แผงเทียบ · ตัวกรอง · กระเป๋าแบบตาราง
  const R = el("div", "eqr"); wrap.appendChild(R);
  if (gearPick) R.appendChild(gearCmpPanel(B, p, gearPick.it, gearPick.slot));
  else R.appendChild(el("div", "cmpP hint", B.items.length ? "แตะของในกระเป๋าเพื่อเทียบกับที่ใส่อยู่ · แตะช่องรอบตัวเพื่อกรองเฉพาะของช่องนั้น" : "กระเป๋าว่าง · ล่ามอน ลงเกต หรือซื้อจากร้าน"));
  const bar = el("div", "gchips"); R.appendChild(bar);
  for (const [k, n] of Object.entries(GF)) { const c = k === "all" ? B.items.length : B.items.filter(it => it.slot === k).length; if (k !== "all" && !c) continue; bar.appendChild(btn(`${n} ${c}`, () => { gearF = k; gearPick = null; gRefresh(); }, { on: gearF === k })); }
  bar.appendChild(btn(ups.length ? `สวมที่ดีที่สุด (${ups.length})` : "ดีที่สุดแล้ว", () => { gAuto(B); bagFix(); sfx("build"); toast("สวมของที่ดีที่สุดแล้ว", "good"); gearPick = null; gRefresh(); }, { cls: "best", off: !ups.length }));
  const grid = el("div", "bgrid"); R.appendChild(grid);
  const list = B.items.filter(it => gearF === "all" || it.slot === gearF).sort((a, b) => { const ca = gCmp(B, a), cb = gCmp(B, b), o = { new: 0, up: 1, eq: 2, dn: 3 }; return o[ca.k] - o[cb.k] || itemScore(b) - itemScore(a); });
  for (const it of list) {
    const c = gCmp(B, it), b = el("button", "bt" + (gearPick && gearPick.it === it ? " on" : ""));
    b.style.borderColor = RARITY[it.q].color;
    b.innerHTML = `${gearIc(it, 34)}<em class="rk r${it.q}">${RARITY[it.q].short}</em>${c.k === "up" || c.k === "new" ? `<b class="ar up">▲</b>` : c.k === "dn" ? `<b class="ar dn">▼</b>` : ""}${it.lg ? `<b class="lgm">★</b>` : ""}`;
    b.title = it.name; b.onclick = () => { gearPick = { it }; gRefresh(); };
    grid.appendChild(b);
  }
  if (!list.length && B.items.length) grid.appendChild(el("div", "gnote", "ไม่มีของประเภทนี้"));
  // ล่าง: ผลรวม · ขาย/ย่อยของที่แย่กว่า · อาวุธตำนาน
  const G = GR.gearBonus(B), sets = {}; for (const sl in SLOTS) { const it = B.eq[sl]; if (it && it.set !== undefined) sets[it.set] = (sets[it.set] || 0) + 1; }
  const extra = [...Object.keys(GR.AFFIX).filter(k => G[k] > 0).map(k => GR.affixText(k, Math.round(G[k] * 10) / 10)), ...Object.keys(G.sp).map(k => "★" + GR.SPECIALS[k].name), ...Object.entries(sets).filter(e => e[1] >= 2).map(([k, c]) => `ชุด${HN.SETS[k].name} ${c} ชิ้น`)];
  if (extra.length) body.appendChild(el("div", "gnote", `ผลรวมจากของที่ใส่: ${extra.join(" · ")}`));
  const worse = B.items.filter(it => gCmp(B, it).k === "dn" && !it.up && !it.lg && WLV.wlOf(it) < 2), wg = worse.reduce((t, it) => t + sellPrice(it), 0);
  if (worse.length) { const acts = el("div", "gacts"); body.appendChild(acts);
    { const y = BL.salvageAll(worse); acts.appendChild(goBtn(`ย่อยของที่แย่กว่า<small>${worse.length} ชิ้น · เหล็ก ${y.iron}${y.ess ? ` แก่น ${y.ess}` : ""} เข้าคลัง</small>`, () => salvageItems(B, worse, () => { gearPick = null; gRefresh(); }), "dark")); }
    acts.appendChild(goBtn(`ขายของที่แย่กว่า<small>${worse.length} ชิ้น · ได้ ${wg} ทอง</small>`, () => choose("ขายของที่แย่กว่าที่ใส่อยู่?", `${worse.length} ชิ้น ได้ ${wg} ทอง (ไม่รวมของที่ตีบวก อาวุธตำนาน และอาวุธที่มีเลเวล)`, [{ html: "<b>ขายเลย</b>", fn: () => { for (const it of worse) { const k = B.items.indexOf(it); if (k >= 0) B.items.splice(k, 1); } B.gold += wg; bagFix(); sfx("coin"); toast(`ขาย ${worse.length} ชิ้น ได้ ${wg} ทอง`, "good"); gearPick = null; gRefresh(); } }], () => {}), "dark")); }
  legSection(body, B, h, p);
}
// ร้านอาวุธ (รอบ 6B): แรงค์ E–B ทุกประเภท ทุกแบบ จ่ายด้วยทองส่วนตัว · B วันละ 1 ชิ้น · A–S ได้จากบอสเกตเท่านั้น
let shopTy = 0, shopQ = 2;
const nf = n => Math.floor(n).toLocaleString("en-US");
function mmSection(body, B, h, p) {      // พ่อค้าลึกลับ: ศุกร์ 18:00 ถึงอาทิตย์ 24:00 · ของ A–S 4 ชิ้น ซื้อได้ช่องละครั้งต่อสัปดาห์
  const now = Date.now();
  if (!NE.mmOn(now)) { body.appendChild(el("div", "gnote", `<b style="color:#c79bff">พ่อค้าลึกลับ</b> · มาทุกวันศุกร์ 18:00 ถึงวันอาทิตย์เที่ยงคืน ขายของแรงค์ A–S · มาอีกใน ${NE.fmtLeft(NE.mmNext(now) - now)}`)); return; }
  const w = NE.mmWeek(now), got = NE.mmBought(h, w), lvl = p.lvl, rr = () => { $("hmbody")._tab = null; openHero("shop"); };
  body.appendChild(el("div", "gnote", `<b style="color:#c79bff">พ่อค้าลึกลับ</b> · ไปในอีก ${NE.fmtLeft(NE.mmEnd(now) - now)} · ซื้อได้ชิ้นละครั้งต่อสัปดาห์ · จ่ายทอง หรืออัญมณี ${NE.MM.gems} เม็ด (มี ${h.gems || 0}) · เลเวลของ = เลเวลร่าง (${lvl})`));
  const grid = el("div", "shopg"); body.appendChild(grid);
  NE.mmStock(w).forEach((S, i) => {
    const it = NE.mmGear(0, w, i, lvl), price = NE.MM.price[S.q], card = el("div", "shc"), sold = got & (1 << i);
    card.innerHTML = `${gearIc(it, 36)}<div><b style="color:${RARITY[it.q].color}">${gName(it)}</b><small>แรงค์ ${GR.RANKS[it.q].id} · ${gStats(it)}${GR.fxLines(it).length ? `<br>${GR.fxLines(it).join(" · ")}` : ""}</small></div>`;
    grid.appendChild(card);
    const full = B.items.length >= 30 ? "กระเป๋าเต็ม" : false;
    const buy = gems => () => {
      const H2 = HN.H(B), w2 = NE.mmWeek(Date.now());
      if (!NE.mmOn(Date.now()) || w2 !== w || NE.mmBought(H2, w) & (1 << i) || B.items.length >= 30 || (gems ? (H2.gems || 0) < NE.MM.gems : B.gold < price)) return toast("ซื้อไม่ได้", "bad");
      if (gems) H2.gems -= NE.MM.gems; else B.gold -= price;
      NE.mmMark(H2, w, i); const it2 = NE.mmGear(act.nextId++, w, i, lvl); B.items.push(it2); saveBag(); sfx("level"); toast(`ได้ ${it2.name} (แรงค์ ${GR.RANKS[it2.q].id}) แล้ว อยู่ในกระเป๋า`, "good"); rr();
    };
    card.appendChild(goBtn(`${nf(price)}<small>ทอง</small>`, () => choose(`ซื้อ ${it.name}?`, `จ่าย ${nf(price)} ทอง`, [{ html: "<b>ยืนยันซื้อ</b>", fn: buy(false) }], () => {}), "", sold ? "ซื้อแล้ว" : full || (B.gold < price ? `ทองขาด ${nf(price - B.gold)}` : false)));
    card.appendChild(goBtn(`${NE.MM.gems}<small>อัญมณี</small>`, () => choose(`ซื้อ ${it.name}?`, `จ่ายอัญมณี ${NE.MM.gems} เม็ด`, [{ html: "<b>ยืนยันซื้อ</b>", fn: buy(true) }], () => {}), "dark", sold ? "ซื้อแล้ว" : full || ((h.gems || 0) < NE.MM.gems ? "อัญมณีไม่พอ" : false)));
  });
}
// ของใช้: เฝือก ยาฟื้นพลัง ยารีมานา · จ่ายทองส่วนตัว ราคาคูณตามช่วงเลเวล (PR.feeK) · ถือได้ชนิดละ 99
const USE_GOODS = [
  { id: "sp", name: "เฝือก", ico: "heart", base: () => BD.BODY.splint, desc: "รักษากระดูกที่หักทุกส่วน ใช้ได้ทุกที่ (ปุ่มเฝือกบนจอ หรือเมนูร่างกาย)" },
  { id: "potions", name: SHOP.potion.name, ico: "potion", base: () => SHOP.potion.gold, desc: "ฟื้นเลือดทันที (ปุ่มยาบนจอ)" },
  { id: "mpots", name: SHOP.mana.name, ico: "mpotion", base: () => SHOP.mana.gold, desc: "ฟื้นมานาทันที (ปุ่มยามานาบนจอ)" },
];
function useShop(body, B) {
  const rr = () => { $("hmbody")._tab = null; openHero("shop"); };
  body.appendChild(el("div", "gnote", `<b style="color:#8fe0a0">ของใช้</b> · จ่ายทองส่วนตัว · ราคาตามช่วงเลเวล · ถือได้ชนิดละ 99`));
  const grid = el("div", "shopg"); body.appendChild(grid);
  for (const G of USE_GOODS) {
    const one = G.base() * PR.feeK(B), have = B[G.id] || 0, card = el("div", "shc");
    card.innerHTML = `<span class="ico" style="width:36px;height:36px;background:url(${iconURL(G.ico)}) center/contain no-repeat;display:inline-block"></span><div><b>${G.name}</b><small>${G.desc}<br>มีอยู่ ${have} ชิ้น</small></div>`;
    grid.appendChild(card);
    for (const n of [1, 5]) {
      const cost = one * n, off = have + n > 99 ? "เต็มแล้ว" : B.gold < cost ? `ทองขาด ${nf(cost - B.gold)}` : false;
      card.appendChild(goBtn(`×${n} · ${nf(cost)}<small>ทอง</small>`, () => { if (B.gold < cost || (B[G.id] || 0) + n > 99) return toast("ซื้อไม่ได้", "bad"); B.gold -= cost; B[G.id] = (B[G.id] || 0) + n; saveBag(); sfx("coin"); toast(`ซื้อ${G.name} ${n} ชิ้น (มี ${B[G.id]})`, "good"); rr(); }, "", off));
    }
  }
}
// ชุดท่าของดาบ/มีดสั้นในร้าน: ชื่อกลไก + ปุ่มดูสกิล 4 ท่า · ใช้ได้เฉพาะสายดาบ (ดาบปกติต้องเป็นอาชีพนักดาบ)
const swKeyOf = (ty, v) => (ty === 0 ? "v" + v : ty === GR.SHORT ? "s" + v : null);
const swCan = (ty, cls) => (ty === 0 ? cls === "sword" : ["sword", "saber", "assassin"].includes(cls));
function swSkills(key) {
  const S0 = SW.SETS[key]; if (!S0) return;
  choose(`${S0.name} · ${S0.en}`, `${S0.mth} (${S0.mech}) · ${S0.text}`, S0.sk.map((d, i) => ({ html: `<b>${i === 3 ? "★ " : ""}${d.name}${i === 3 ? ` · ปลดเมื่ออาวุธเลเวล ${SW.SP_WL}` : ""}</b><span>${d.desc}</span>`, fn: () => swSkills(key) })).concat([{ html: "<b>กลับ</b>", fn: () => {} }]), () => {});
}
function shopPage(body, B, h, p) {
  mmSection(body, B, h, p);
  useShop(body, B);
  const lvl = p.lvl, day = Math.floor(sim.t / CFG.DAY), bLeft = GR.SHOP_B_DAY - (h.shopB && h.shopB.d === day ? h.shopB.n : 0);
  body.appendChild(el("div", "gnote", `<b style="color:#ffd24a">ร้านอาวุธ</b> · ทองของคุณ <b>${nf(B.gold)}</b><br>แรงค์ E–B ทุกประเภท ค่าเสริมตายตัวตามแบบ · เลเวลของ = เลเวลร่างตอนซื้อ (${lvl}) · แรงค์ B ซื้อได้วันละ ${GR.SHOP_B_DAY} ชิ้น (วันนี้เหลือ ${Math.max(0, bLeft)}) · แรงค์ A–S ไม่มีขาย ได้จากบอสเกตหรือตีจากเศษบอส`));
  const chips = el("div", "gchips"); body.appendChild(chips);
  for (const ty of GR.SHOP_TYPES) chips.appendChild(btn(GR.TYPES[ty].name, () => { shopTy = ty; openHero("shop"); }, { on: shopTy === ty }));
  const rq = el("div", "gchips"); body.appendChild(rq);
  for (const q of GR.SHOP_RANKS) rq.appendChild(btn(`แรงค์ ${GR.RANKS[q].id} · ${nf(GR.shopPrice(0, lvl, q))}+`, () => { shopQ = q; openHero("shop"); }, { on: shopQ === q }));
  body.appendChild(el("div", "shgold", `ทองของคุณ <b>${nf(B.gold)}</b>${shopQ === 3 ? ` · แรงค์ B วันนี้ซื้อได้อีก <b>${Math.max(0, bLeft)}</b> ชิ้น` : ""}`));
  const grid = el("div", "shopg"); body.appendChild(grid);
  for (let v = 0; v < GR.V_N; v++) {
    const q = shopQ, it = GR.shopGear(0, shopTy, v, lvl, q), price = GR.shopPrice(v, lvl, q), V = GR.VARIANT[v], card = el("div", "shc"), sk = swKeyOf(shopTy, v), S0 = sk && SW.SETS[sk];
    card.innerHTML = `${gearIc(it, 36)}<div><b style="color:${RARITY[it.q].color}">${gName(it)}</b><small>${S0 ? `<b style="color:${S0.color}">ชุดท่า ${S0.mth}</b> · ${S0.sk.map(d => d.name).join(" · ")}${swCan(shopTy, p.cls) ? "" : " · <span style='color:#ff8a8a'>ใช้ชุดท่าได้เฉพาะ" + (shopTy === 0 ? "นักดาบ" : "สายดาบ") + "</span>"}<br>` : ""}แบบ${V.name} · ${gStats(it)}${GR.fxLines(it).length ? `<br>${GR.fxLines(it).join(" · ")}` : ""}</small></div>`;
    grid.appendChild(card);
    if (S0) card.appendChild(goBtn("ดูสกิล", () => swSkills(sk), "dark"));
    const off = B.gold < price ? `ทองขาด ${nf(price - B.gold)}` : B.items.length >= 30 ? "กระเป๋าเต็ม" : q === 3 && bLeft <= 0 ? "วันนี้ซื้อครบแล้ว" : false;
    card.appendChild(goBtn(`${nf(price)}<small>ทอง</small>`, () => choose(`ซื้อ ${it.name}?`, `จ่าย ${nf(price)} ทอง · เหลือ ${nf(B.gold - price)}`, [{ html: `<b>ยืนยันซื้อ</b><span>เข้ากระเป๋าทันที</span>`, fn: () => {
      const H2 = HN.H(B), d2 = Math.floor(sim.t / CFG.DAY), used = H2.shopB && H2.shopB.d === d2 ? H2.shopB.n : 0;
      if (B.gold < price || B.items.length >= 30 || (q === 3 && used >= GR.SHOP_B_DAY)) return toast("ซื้อไม่ได้", "bad");
      B.gold -= price; if (q === 3) H2.shopB = { d: d2, n: used + 1 }; const got = GR.shopGear(act.nextId++, shopTy, v, lvl, q); B.items.push(got); saveBag(); sfx("level"); toast(`ได้ ${got.name} แล้ว (อยู่ในกระเป๋า)`, "good"); $("hmbody")._tab = null; openHero("shop"); } }], () => {}), "", off));
  }
}
let mkTab = 0;
const mkWait = new WeakSet();               // ของที่กำลังส่งคำสั่งลงขาย (กันกดซ้ำ)
const MK_BASE = [500, 2000, 8000, 30000, 120000, 500000];
const mkSuggest = it => Math.round(MK_BASE[Math.min(5, it.q || 0)] * (1 + (it.lvl || 1) / 100) * (1 + 0.15 * (it.up || 0)) / 100) * 100 || 100;
const mkCard = (it, extra) => { const sp = GR.spOf(it), c = el("div", "gitem tall"); c.innerHTML = `${gearIc(it, 42)}<b>${gName(it)}</b><span class="cmp">${extra}</span><small>${gStats(it)}${GR.fxLines(it).length ? ` · ${GR.fxLines(it).join(" · ")}` : ""}${sp ? `<br>★ ${sp.name}: ${sp.text(sp.val)}` : ""}</small>`; return c; };
function marketPage(body, B, h, p) {   // ตลาดผู้เล่น: ซื้อ · ลงขาย · ของที่วางขาย
  const M = MK.mkOf(sim), box = M && M.box[me], rr = () => { $("hmbody")._tab = null; openHero("market"); };
  if (!M) return body.appendChild(el("div", "gnote", "ตลาดยังไม่เปิด"));
  body.appendChild(el("div", "gnote", `<b style="color:#8fe0a0">ตลาดผู้เล่น</b> · ทองของคุณ <b>${nf(B.gold)}</b><br>ซื้อขายอุปกรณ์กับผู้เล่นคนอื่นด้วยทองส่วนตัว · ระบบหักค่าธรรมเนียม ${Math.round(MK.MK_FEE * 100)}% จากคนขาย · วางขายได้คนละ ${MK.MK_PER} ชิ้น · เงินจากการขายรอรับที่หน้านี้`));
  if (box && box.gold > 0) body.appendChild(goBtn(`รับเงินจากการขาย<small> · ${nf(box.gold)} ทอง</small>`, () => order({ type: "mkTake", nation: me }, r => { if (!r || !r.ok) { toast((r && r.error) || "ไม่สำเร็จ", "bad"); return rr(); } B.gold += r.gold; saveBag(); sfx("coin"); toast(`รับเงินจากตลาด ${nf(r.gold)} ทอง`, "good"); rr(); })));
  const mine = M.list.filter(l => l.by === me), others = M.list.filter(l => l.by !== me), chips = el("div", "gchips"); body.appendChild(chips);
  ["ซื้อ", "ลงขาย", `ของที่วางขาย (${mine.length})`].forEach((t, i) => chips.appendChild(btn(t, () => { mkTab = i; rr(); }, { on: mkTab === i })));
  if (mkTab === 0) {
    if (!others.length) { body.appendChild(el("div", "gnote", "ยังไม่มีใครวางขาย · ลงของเราขายก่อนได้")); body.appendChild(goBtn("ลงขายของเรา", () => { mkTab = 1; rr(); })); }
    for (const l of others.slice().sort((a, b) => b.it.q - a.it.q || a.price - b.price)) {
      body.appendChild(mkCard(l.it, `${nf(l.price)} ทอง · ${sim.nations[l.by] ? sim.nations[l.by].name : "?"}`));
      const off = B.gold < l.price ? `ทองไม่พอ ขาดอีก ${nf(l.price - B.gold)}` : B.items.length >= 30 ? "กระเป๋าเต็ม (30 ชิ้น)" : false;
      body.appendChild(goBtn(`ซื้อ<small> · ${nf(l.price)} ทอง</small>`, () => choose(`ซื้อ ${l.it.name}?`, `จ่าย ${nf(l.price)} ทอง · เหลือ ${nf(B.gold - l.price)}`, [{ html: "<b>ยืนยันซื้อ</b><span>เข้ากระเป๋าทันที</span>", fn: () => {
        if (B.gold < l.price || B.items.length >= 30) return toast("ซื้อไม่ได้", "bad");
        saveBag(); order({ type: "mkBuy", nation: me, id: l.id, price: l.price }, r => {
          if (!r || !r.ok) { toast((r && r.error) || "ซื้อไม่สำเร็จ", "bad"); return rr(); }
          B.gold = Math.max(0, B.gold - r.price); const it = { ...JSON.parse(JSON.stringify(r.it)), id: act.nextId++ }; B.items.push(it); saveBag(); sfx("level"); toast(`ซื้อ ${it.name} แล้ว (อยู่ในกระเป๋า)`, "good"); rr();
        }); } }], () => {}), "", off));
    }
  } else if (mkTab === 1) {
    if (mine.length >= MK.MK_PER) body.appendChild(el("div", "gnote", `วางขายครบ ${MK.MK_PER} ชิ้นแล้ว`));
    if (!B.items.length) body.appendChild(el("div", "gnote", "กระเป๋าว่าง (ของที่สวมอยู่ต้องถอดก่อนถึงจะขายได้)"));
    for (const it of B.items) {
      const sug = mkSuggest(it); body.appendChild(mkCard(it, `แนะนำ ${nf(sug)} ทอง`));
      body.appendChild(goBtn(`ลงขาย<small> · ตั้งราคา</small>`, () => {
        const sell = price => { if (!B.items.includes(it) || mkWait.has(it)) return; mkWait.add(it); order({ type: "mkSell", nation: me, it, price }, r => { mkWait.delete(it);
          if (!r || !r.ok) { toast((r && r.error) || "ลงขายไม่สำเร็จ", "bad"); return rr(); }
          const i = B.items.indexOf(it); if (i >= 0) B.items.splice(i, 1); saveBag(); sfx("coin"); toast(`วางขาย ${it.name} ราคา ${nf(price)} ทอง · ได้จริง ${nf(MK.mkNet(price))} หลังหักค่าธรรมเนียม`, "good"); rr(); }); };
        choose(`ตั้งราคา ${it.name}`, `ราคาแนะนำ ${nf(sug)} ทอง · ขายได้แล้วได้รับ ${100 - Math.round(MK.MK_FEE * 100)}% ของราคา`, [
          ...[0.5, 1, 2, 5].map(k => { const pr = Math.max(1, Math.round(sug * k)); return { html: `<b>${nf(pr)} ทอง</b><span>ได้จริง ${nf(MK.mkNet(pr))}</span>`, fn: () => sell(pr) }; }),
          { html: "<b>กำหนดราคาเอง</b><span>พิมพ์ตัวเลข</span>", fn: () => { const v = Math.floor(Number(String(window.prompt("ราคา (ทอง)", String(sug)) || "").replace(/[^0-9]/g, ""))); if (v >= 1 && v <= MK.MK_PRICE) sell(v); else toast("ราคาไม่ถูกต้อง", "bad"); } },
        ], () => {});
      }, "", mine.length >= MK.MK_PER ? "วางขายครบแล้ว" : false));
    }
  } else {
    if (!mine.length) body.appendChild(el("div", "gnote", "ยังไม่ได้วางขายอะไร"));
    for (const l of mine) {
      body.appendChild(mkCard(l.it, `${nf(l.price)} ทอง`));
      body.appendChild(goBtn("ถอนกลับเข้ากระเป๋า", () => order({ type: "mkCancel", nation: me, id: l.id }, r => {
        if (!r || !r.ok) { toast((r && r.error) || "ถอนไม่สำเร็จ", "bad"); return rr(); }
        B.items.push({ ...JSON.parse(JSON.stringify(r.it)), id: act.nextId++ }); saveBag(); toast("ถอนของกลับแล้ว", "good"); rr(); }), "", B.items.length >= 30 ? "กระเป๋าเต็ม" : false));
    }
  }
}
// หน้าตีบวก: เลือกชิ้นจากแถบบน · แผงชิ้นที่เลือก (ขั้น 10 ช่อง ค่าก่อน→หลัง โบนัสผู้กล้า โอกาส ราคา) · ฝังอัญมณี
let forgeSel = null, forgeRes = null, forgeGuard = false;
const SLOT_TH = { weapon: "อาวุธ", off: "มือรอง", armor: "เกราะ", helm: "หมวก", gloves: "ถุงมือ", boots: "รองเท้า", charm: "เครื่องราง", ring: "แหวน", neck: "สร้อย" };
function forgePage(body, B, h, p) {
  const rr = () => { $("hmbody")._tab = null; openHero("forge"); };
  const eqd = Object.entries(B.eq).filter(([, it]) => it), all = [...eqd.map(([sl, it]) => [it, sl]), ...B.items.filter(it => it.slot).map(it => [it, null])];
  if (!all.some(([it]) => it === forgeSel)) forgeSel = (B.eq.weapon || (all[0] && all[0][0])) || null;
  body.appendChild(el("div", "gnote", `<b style="color:#ffb86b">ตีบวก</b> · ทอง <b>${nf(B.gold)}</b> · อัญมณี <b>${h.gems || 0}</b><br>ค่าของ +${HN.UP_STAT * 100}% ต่อขั้น · อาวุธที่ใส่อยู่เพิ่มดาเมจผู้กล้า +${HN.UP_ATK * 100}% ต่อขั้น · ชิ้นอื่นที่ใส่อยู่เพิ่มชีวิตผู้กล้า +${HN.UP_HP * 100}% ต่อขั้น · ตั้งแต่ +${HN.UP_SAFE} พลาดแล้วลด 1 ขั้น (ใช้อัญมณีกันได้)`));
  const u0 = HN.upHero(B.eq);
  body.appendChild(el("div", "gnote", `โบนัสตีบวกตอนนี้ · ดาเมจผู้กล้า <b>+${Math.round(u0.atk * 100)}%</b> · ชีวิตผู้กล้า <b>+${Math.round(u0.hp * 100)}%</b>`));
  if (!forgeSel) return body.appendChild(el("div", "gnote", "ยังไม่มีอุปกรณ์ให้ตีบวก"));
  const strip = el("div", "fgstrip"); body.appendChild(strip);
  for (const [it, sl] of all) {
    const c = el("button", "fgpick" + (it === forgeSel ? " on" : ""), `${gearIc(it, 30)}<span>${sl ? `<i>${SLOT_TH[sl] || sl}</i>` : ""}<b style="color:${RARITY[it.q].color}">${it.up ? `+${it.up}` : "+0"}</b></span>`);
    c.title = it.name; c.onclick = () => { forgeSel = it; forgeRes = null; rr(); }; strip.appendChild(c);
  }
  const it = forgeSel, up = it.up || 0, max = up >= HN.MAX_UP, nx = { ...it, up: up + 1 }, sl = eqd.find(([, x]) => x === it), slot = sl ? sl[0] : null;
  const pan = el("div", "fgpanel"); body.appendChild(pan);
  if (forgeRes && forgeRes.it === it) pan.appendChild(el("div", "fgres " + (forgeRes.win ? "win" : "lose"), forgeRes.win ? `สำเร็จ! ตีบวกเป็น +${forgeRes.up}` : forgeRes.drop ? `พลาด · ลดลงเป็น +${forgeRes.up}` : `พลาด · ยังเป็น +${forgeRes.up}${forgeRes.safe ? " (อัญมณีกันลดขั้นไว้)" : ""}`));
  pan.appendChild(el("div", "fghead", `${gearIc(it, 56)}<div><b style="color:${RARITY[it.q].color}">${gName(it)}</b><small>แรงค์ ${GR.RANKS[it.q].id} · ${slot ? `ใส่อยู่ (${SLOT_TH[slot] || slot})` : "อยู่ในกระเป๋า"}${it.gem ? ` · ฝัง${HN.GEMS[it.gem][0]}` : ""}</small></div>`));
  pan.appendChild(el("div", "fgpips", Array.from({ length: HN.MAX_UP }, (_, i) => `<i class="${i < up ? "on" : i === up ? "nx" : ""}${i >= HN.UP_SAFE ? " risk" : ""}">${i + 1}</i>`).join("")));
  const rows = ["atk", "hp", "def"].filter(k => it[k] || HN.gemBonus(it, k)).map(k => { const a0 = HN.itemStat(it, k), a1 = HN.itemStat(nx, k); return `<tr><td>${{ atk: "โจมตี", hp: "ชีวิต", def: "กันภัย" }[k]}</td><td>${a0}</td><td>${max ? "" : `→ <b>${a1}</b> <em>+${a1 - a0}</em>`}</td></tr>`; });
  if (slot === "weapon") rows.push(`<tr><td>ดาเมจผู้กล้า</td><td>+${Math.round(up * HN.UP_ATK * 100)}%</td><td>${max ? "" : `→ <b>+${Math.round((up + 1) * HN.UP_ATK * 100)}%</b>`}</td></tr>`);
  else if (slot && slot !== "off") rows.push(`<tr><td>ชีวิตผู้กล้า</td><td>+${Math.round(up * HN.UP_HP * 100)}%</td><td>${max ? "" : `→ <b>+${Math.round((up + 1) * HN.UP_HP * 100)}%</b>`}</td></tr>`);
  pan.appendChild(el("table", "fgtab", `<tr><th></th><th>+${up}</th><th>${max ? "สูงสุดแล้ว" : `+${up + 1}`}</th></tr>${rows.join("")}`));
  if (!max) {
    const ch = HN.UP_CHANCE[up], cost = HN.upPrice(it), risk = up >= HN.UP_SAFE;
    pan.appendChild(el("div", "fgbar", `<div style="width:${Math.round(ch * 100)}%;background:${ch >= 0.7 ? "#5fd060" : ch >= 0.4 ? "#ffc94a" : "#ff6a5a"}"></div><span>โอกาสสำเร็จ ${Math.round(ch * 100)}% · พลาด${risk ? "แล้วลดเป็น +" + (up - 1) : "แล้วเสียแค่ทอง ของไม่ลดขั้น"}</span>`));
    if (risk) pan.appendChild(btn(`${forgeGuard ? "✔ " : ""}ใช้อัญมณี 1 เม็ดกันลดขั้น (มี ${h.gems || 0})`, () => { forgeGuard = !forgeGuard; rr(); }, { on: forgeGuard, off: !(h.gems >= 1) && "อัญมณีไม่พอ" }));
    const g = risk && forgeGuard;
    pan.appendChild(goBtn(`ตีบวกเป็น +${up + 1}<small> · ${nf(cost)} ทอง${g ? " + อัญมณี 1" : ""}</small>`, () => {
      const x = HN.upgrade(B, it, act.rand(), g); if (!x.ok) return toast(x.error, "bad");
      forgeRes = { ...x, it, safe: g && !x.win }; if (act.hero) act.hero.hp = Math.min(act.hero.hp, maxHp(act, act.hero)); saveBag(); sfx(x.win ? "level" : "error"); rr();
    }, "", B.gold < cost ? `ทองขาด ${nf(cost - B.gold)}` : g && !(h.gems >= 1) ? "อัญมณีไม่พอ" : false));
  }
  pan.appendChild(hmH("ฝังอัญมณี", `ใช้ 1 เม็ด · ฝังใหม่แทนเม็ดเดิม · มี ${h.gems || 0} เม็ด`));
  const gg = el("div", "gchips"); pan.appendChild(gg);
  for (const [k, gm] of Object.entries(HN.GEMS)) {
    const txt = k === "atk" && !HN.GEM_ATK[it.slot] ? `ชีวิต +${HN.gemBonus({ ...it, gem: k }, "hp")}` : `${gm[1]} +${HN.gemBonus({ ...it, gem: k }, k)}`;
    gg.appendChild(btn(`${it.gem === k ? "✔ " : ""}${gm[0]} · ${txt}`, () => { if (HN.socket(B, it, k)) { saveBag(); sfx("good"); toast(`ฝัง${gm[0]}แล้ว`, "good"); } rr(); }, { on: it.gem === k, off: it.gem === k ? "ฝังอยู่" : !(h.gems >= 1) && "อัญมณีไม่พอ" }));
  }
  if (me >= 0 && sim.nations[me].gems) pan.appendChild(goBtn(`เบิกอัญมณีจากคลังประเทศ<small> · มี ${sim.nations[me].gems} เม็ด</small>`, () => order({ type: "gemOut", nation: me, n: sim.nations[me].gems }, x => { if (x.ok) { h.gems += x.n; saveBag(); } rr(); }), "dark"));
}
const HPAGE = {
  shop: shopPage,
  forge: forgePage,
  market: marketPage,
  gear: gearPage,
  char(body, B, h, p) {
    const mh = maxHp(act, p), mm = SK.manaMax(B, p.lvl), left = HN.statLeft(h);
    if (h.frame || h.sst) setTimeout(() => { const cd = body.querySelector(".hm-card"); if (cd) { if (h.frame) cd.style.boxShadow = `0 0 0 2px ${SS.FRAMES[h.frame]}, 0 0 14px ${SS.FRAMES[h.frame]}66`; if (h.sst && !cd.querySelector(".sst")) cd.querySelector("div").insertAdjacentHTML("beforeend", `<small class="sst" style="display:block;color:${SS.FRAMES[h.frame] || "#ffd24a"}">${h.sst}</small>`); } }, 0);
    body.appendChild(hmCard($("hmface").toDataURL(), p.nation, `${CLASSES[p.cls].name}${HN.advOf(B, p.cls) ? ` · ${HN.advName(B, p.cls)}` : ""}`, `<span class="lv">เลเวลร่าง ${p.lvl}</span>`,
      `พลังชีวิต ${Math.ceil(p.hp)}/${mh} · มานา ${Math.floor(act.mp)}/${mm} (ระหว่างสู้ฟื้น ${SK.manaRegen(B, p.lvl).toFixed(1)}/วิ · พัก ${SK.MP_CALM} วิฟื้น ${Math.round(SK.calmRegen(B, p.lvl))}/วิ) · อาวุธ +${B.weapon} เกราะ +${B.armor} · ทอง ${Math.floor(B.gold)}<br><i>เลเวลจักรพรรดิ ${SK.empLv(h)} = เลเวลอัปสะสมทุกร่าง ใช้ปลดสกิล ไม่หายเมื่อร่างตาย</i>`, goBtn("อุปกรณ์", () => openHero("gear"), "blue")));
    body.appendChild(hmH(`ค่าสถานะ · เหลือ ${left} แต้ม`, "ทุกค่ามีผลกับทุกสกิล · ลงแต้มในหน้าต่างสถานะแล้วกดยืนยัน"));
    { const r = el("div", "hm-stat", `<div><b>${(E0 => ["str", "vit", "agi", "int", "per"].map(k => `${HN.STATS[k][0]} ${E0[k]}`).join(" · "))(HN.stEff(h))}</b><span>${h.stNw ? "ระบบค่าสถานะใหม่ · ล้างแต้มฟรี 1 ครั้ง · " : ""}แตะเพื่อเปิดหน้าต่างสถานะ ดูผลต่อสกิล${h.frR ? " · ล้างแต้มฟรี 1 ครั้ง" : ` · ล้างแต้ม ${HN.resetCost(B)} ทอง`}</span></div><em>${left}</em>`);
      r.style.cursor = "pointer"; r.onclick = () => openStatUI(() => { if ($("hmenu").style.display === "flex") openHero("char"); }); r.appendChild(btn("เปิด", () => {}, {})); body.appendChild(r); }
    body.appendChild(hmH("อุปกรณ์และความสามารถ"));
    const g = el("div", "hm-grid"); body.appendChild(g);
    g.appendChild(hmTile(ic("up", 28), "คลาสขั้นสูง", HN.advOf(B, p.cls) ? `ขั้น ${HN.advTier(B, p.cls)} · ${HN.advName(B, p.cls)}` : `เลือกได้เมื่อร่างเลเวล ${HN.ADV_LVL}`, toPage("adv"), (!HN.advOf(B, p.cls) && p.lvl >= HN.ADV_LVL) || (HN.advNext(B, p.cls) && p.lvl >= HN.advNextLv(HN.advTier(B, p.cls))) ? "!" : ""));
    g.appendChild(hmTile(ic("glory", 28), "ตื่นพลังและพาหนะ", `ตื่นพลังขั้น ${EX.awakeLv(B)} · ${EX.mountOf(B) ? EX.mountDef(B).name : "ยังไม่มีพาหนะ"}`, toPage("form")));
    g.appendChild(hmTile(ic("heal", 28), "ร่างกาย", BD.hurtParts(B).join(" ") || "ครบทุกส่วน", bodyMenu, BD.hurtParts(B).length ? "!" : undefined));
    g.appendChild(hmTile(ic("rank", 28), "ตั้งชื่อจักรพรรดิ", `ตอนนี้: ${esc(p.name)} · 2 ถึง 18 ตัวอักษร`, () => { const nm = window.prompt("ชื่อจักรพรรดิ (2 ถึง 18 ตัวอักษร) · ร่างใหม่หลังตายก็ใช้ชื่อนี้", p.name); if (nm) order({ type: "rename", nation: me, person: p.id, name: nm }, r => { if (r.ok) { h.nm = r.name; saveBag(); toast(`ชื่อจักรพรรดิ: ${r.name}`, "good"); } else toast(r.error, "bad"); openHero("char"); }); }));
    g.appendChild(hmTile(ic("rank", 28), "ฉายาและความสำเร็จ", `${h.got.length}/${HN.ACH.length}`, toPage("title")));
    { const rd = TRN.TR_IDS.filter(id => TRN.trReady(B, id)).length; g.appendChild(hmTile(ic("skill", 28), "ทักษะฝึกฝน", rd ? `พร้อมสอบ ${rd} ทักษะ` : TRN.TR_IDS.filter(id => TRN.trLv(B, id)).map(id => `${TRN.TRAIN[id].name} ${TRN.trLv(B, id)}`).join(" · "), () => openStatUI(() => { if ($("hmenu").style.display === "flex") openHero("char"); }, "tr"), rd ? "!" : "")); }
  },
  skill(body, B, h, p) {
    const pts = SK.skPts(B), P = PATHS[p.nation], E = SK.empLv(h);
    body.appendChild(skHead(B, h, p, pts, E));
    if (P.book) body.appendChild(hmCard(skillIcon(P.skills[0].type, p.nation), p.nation, `ตำรา${P.race}`, `<span class="lv">${P.skills.length} ท่า · อัลติเลือก 1 ใน 2</span>`, `${P.book.sig}<br><b>คืนมานา</b> ${P.book.mana}<br><b>ติดตัว</b> ${P.book.pas}<br><small>ท่าที่ 5-8 และอัลติใส่ปุ่มได้ที่เมนู > ปุ่ม</small>`, null));
    for (const i of SK.slotsOf(p.nation)) body.appendChild(i === SK.ULT && SK.ultOf(h) < 0 ? hmCard(skillIcon("burst", p.nation), p.nation, "ULTIMATE <small>อัลติ</small>", `<span class="lv">${E >= SK.SK_REQ[i] ? "เลือกได้แล้ว" : `ปลดที่เลเวลจักรพรรดิ ${SK.SK_REQ[i]}`}</span>`, P.ults.map(u => `<b>${u.name}</b> ${u.desc}`).join("<br>"), goBtn("เลือกอัลติ", ultPicker, "gold", E < SK.SK_REQ[i])) : skCard(i, B, p, E));
    { const cls = p.cls, base = act.base || cls, c2 = h.cls2 && CLASSES[h.cls2] ? h.cls2 : null, ps = PATH_ST[p.nation], S = STATUS[ps];
      const SS = SW.ssKey(act), SD = SS ? SW.SETS[SS] : null;
      if (SD) { const g = swGauge(act), wl = WLV.wlOf(act.bag.eq.weapon), card = el("div", "swart");            // ชุดท่าของดาบที่ถือ: กลไกประจำชุด
        card.style.setProperty("--gc", SD.color);
        card.innerHTML = `<div class="swt"><span>วิชาดาบ</span><b>${SD.en}</b><small>${SD.name}</small></div><div class="swm"><div class="swn"><b>${g ? (g.max > 10 ? Math.floor(g.v) : Math.round(g.v * 10) / 10) : 0}</b><small>/ ${SD.max}</small></div><div class="swx"><span>${SD.mech}</span><small>กลไก: ${SD.mth}</small><p>${SD.text}</p></div></div><div class="swg"><div><span>เลเวลอาวุธ</span><b>${wl}</b></div><div><span>ท่าพิเศษ</span><b class="${wl >= SW.SP_WL ? "ok" : "no"}">${wl >= SW.SP_WL ? "UNLOCKED" : `LV ${SW.SP_WL}`}</b></div><div><span>ท่า</span><b>3 + 1</b></div></div>`;
        body.appendChild(card); }
      body.appendChild(hmH(SD ? `ท่าดาบ <i>ท่าของ${SD.name} · เปลี่ยนตามดาบที่ถือ</i>` : `ท่าอาวุธ <i>${CLASSES[cls].name} (5 ท่า)</i>`, SD ? "ใส่ท่าลงช่องปุ่มได้ที่เมนู > ปุ่ม · ถอดดาบหรือเปลี่ยนเล่ม ท่าจะเปลี่ยนตาม" : "ท่า 1 คือสกิลอาชีพด้านบน · ใส่ท่าไหนลงช่องปุ่มก็ได้ที่เมนู > ปุ่ม (เริ่มต้น: ชุด 2 กับปุ่มอัลติ) · คอมพิวเตอร์กด 6-9 ใช้ได้เลย · แรงขึ้นตามระดับสกิลอาชีพ"));
      { const wL = BL.wmLv(h, cls), x = BL.wmXp(h, cls), nx = BL.WM_XP[Math.min(BL.WM_MAX, wL + 1)], C = BL.CHARGE[cls], S2 = BL.SECRET[cls], pc = BL.parryChance(cls, wL);      // ความชำนาญอาวุธ
        const bar = `<span class="lv">ขั้น ${wL}/${BL.WM_MAX} · ${wL >= BL.WM_MAX ? "สูงสุด" : `${x}/${nx}`}</span><i style="display:block;width:100%;min-width:150px;height:6px;margin-top:4px;border-radius:3px;background:linear-gradient(90deg,#ffb04a ${wL >= BL.WM_MAX ? 100 : Math.round((x - BL.WM_XP[wL]) / (nx - BL.WM_XP[wL]) * 100)}%,#0006 0)"></i>`;
        body.appendChild(hmCard(skillIcon("sword", 7), 7, `ความชำนาญ${CLASSES[cls].name} · ${BL.WM_NAME[wL]}`, bar,
          `ฆ่ามอนตอนถืออาวุธนี้ได้ความชำนาญ (ทั่วไป 1 · หัวหน้า 3 · บอส 10 · มอนที่อ่อนเกินไปไม่นับ) แยกกันทุกอาวุธ<br>ตอนนี้: แรง +${3 * wL}% · ตีเร็วขึ้น ${(1.5 * wL).toFixed(1)}%${pc ? ` · ปัดป้อง ${Math.round(pc * 100)}% สวนกลับแรง ×${BL.riposte(wL).toFixed(2)}` : ""} · ตีปกติชุดละ ${cls === "dual" ? "6 (ท่าพายุคมคู่)" : BL.comboLen(cls)} จังหวะสุดท้ายแรง ×${BL.comboFin(wL).toFixed(2)}${cls === "dual" ? "" : ""}<br>ชาร์จ (กดปุ่มโจมตีค้างแล้วลากนิ้วลง หรือกดค้างคีย์ C): ${C ? `"${C.name}"` : ""} ${wL >= BL.WM_CHARGE2 ? "ชาร์จได้ 2 ระดับ (ค้าง 1.1 วิ = เต็มพลัง แรง ×1.9 วงกว้างขึ้น)" : `ระดับ 1 · ขั้น ${BL.WM_CHARGE2} ชาร์จเต็มได้`}<br>${S2 ? (wL >= BL.WM_SECRET ? `<b style="color:#ffd08a">ท่าลับ "${S2.name}" พร้อมแล้ว</b> ชาร์จเต็มแล้วปล่อย (มานา ${secMp(act)} · พัก ${BL.SECRET_CD} วิ)` : `ขั้น ${BL.WM_SECRET} ปลดท่าลับ "${S2.name}"`) : ""}<br><i>ทุกขั้นได้ 2 แต้มท่า · เหลือ ${BL.wsLeft(h, cls)} แต้ม</i>`,
          BL.wsUsed(h, cls) ? goBtn("ล้างแต้มท่า", () => { BL.wsReset(h, cls); saveBag(); openHero("skill"); }, "dark") : null)); }
      for (let j = 1; j < 5; j++) {
        const d = wdef(act, j) || wskDef(cls, j), sp = SD && d.sp, open = sp ? SW.spOpen(act.bag) : E >= WS_REQ[j], L = BL.wsLv(h, cls, j), b = BL.wsBr(h, cls, j), w = BL.wsMod(h, cls, j, d, ps), left = BL.wsLeft(h, cls), box = el("span", "hm-btns");
        if (open && L < BL.WS_MAX) box.appendChild(goBtn(`อัปเป็นระดับ ${L + 1}<small>ใช้ 1 แต้มท่า</small>`, () => { if (BL.wsUp(h, cls, j)) { sfx("level"); saveBag(); } openHero("skill"); }, "green", left < 1));
        if (open && L >= BL.WS_BR_LV) box.appendChild(goBtn(b ? `แขนง: ${BL.WS_BR[b].name}` : "เลือกแขนง", () => choose(`แขนงของ ${d.name}`, "เปลี่ยนได้ตลอด ไม่เสียแต้ม", [1, 2, 3].map(k => ({ html: `<b>${BL.WS_BR[k].name}${k === b ? " ✔" : ""}</b><span>${k === 3 ? (d.st ? "ศัตรูขยับไม่ได้นานขึ้น 50%" : `ใส่สถานะ${S.name} (เปิดคอมโบ)`) : BL.WS_BR[k].desc}</span>`, fn: () => { BL.wsPick(h, cls, j, k); saveBag(); openHero("skill"); } })), () => openHero("skill")), b ? "" : "gold"));
        const upTxt = L ? `<br><b style="color:#ffd08a">ระดับ ${L}: แรง ×${w.pk.toFixed(2)} · พัก ×${w.ck.toFixed(2)}${w.mk < 1 ? ` · มานา ×${w.mk}` : ""}${L >= BL.WS_MAX ? ` · ขั้นสุด: ${w.d.n > (d.n || 1) ? `จังหวะ ${w.d.n}` : "วงกว้างขึ้น 25%"}` : `${L < BL.WS_BR_LV ? ` · ระดับ ${BL.WS_BR_LV} เลือกแขนง` : ""} · ระดับ ${BL.WS_MAX} ขั้นสุด`}</b>` : "";
        body.appendChild(hmCard(skillIcon(d.icon, 7), 7, `${d.name}${sp ? " <small>(สกิลพิเศษ)</small>" : d.ult ? " <small>(ท่าไม้ตาย)</small>" : ""}`, `<span class="lv">${open ? `${sp ? "SPECIAL" : `MOVE ${SD ? j : j + 1}`} · LV ${L}/${BL.WS_MAX}` : sp ? `LOCKED · ปลดเมื่ออาวุธเลเวล ${SW.SP_WL}` : `LOCKED · ปลดที่เลเวลจักรพรรดิ ${WS_REQ[j]}`}</span>`, `${d.desc}<br><i>${swCost(d, Math.round(SK.wsMp(d, p.lvl) * w.mk))} · พัก ${Math.round(d.cd * w.ck * 10) / 10} วิ${w.d.st ? ` · ใส่สถานะ${STATUS[w.d.st].name}` : ""}</i>${upTxt}`, box.children.length ? box : null));
      }
      body.appendChild(hmH("OFF-HAND <i>อาวุธรอง</i>", `สลับกลางสนามได้ทุก ${SWAP_CD} วินาที (ปุ่ม "ชุด" ปัดปุ่มโจมตีขึ้น หรือคีย์ X · สลับชุดสกิลไปพร้อมกัน) · เลือดคงสัดส่วนเดิม · ออกจากร่างแล้วร่างกลับเป็นอาวุธเดิม`));
      body.appendChild(hmCard(skillIcon("swap", 7), 7, c2 ? `อาวุธรอง: ${CLASSES[c2].name}` : "ยังไม่ได้เลือกอาวุธรอง", `<span class="lv">อาวุธหลักของร่างนี้: ${CLASSES[base].name}</span>`, c2 ? WSK[c2].map(d => d.name).join(" · ") : "เลือกได้ฟรี เปลี่ยนเมื่อไรก็ได้",
        goBtn(c2 ? "เปลี่ยน" : "เลือก", () => choose("เลือกอาวุธรอง", "สลับใช้คู่กับอาวุธหลักของร่าง · สกิลอาวุธเปลี่ยนตามอาวุธที่ถืออยู่", Object.keys(CLASSES).filter(k => k !== base).map(k => ({ html: `<b>${CLASSES[k].name}${k === c2 ? " ✔" : ""}</b><span>${WSK[k].map(d => d.name).join(" · ")}</span>`, fn: () => { h.cls2 = k; saveBag(); toast(`อาวุธรอง: ${CLASSES[k].name}`, "good"); openHero("skill"); } })), () => openHero("skill")), "green")));
      body.appendChild(hmH("คอมโบ", `สกิลสายของคุณใส่สถานะ "${S.name}" 3 วินาที → ใช้สกิลอาวุธใส่ตัวนั้น แรงขึ้น ${Math.round(COMBO_K * 100)}% และครั้งแรกเกิดท่าปิด "${S.fin}" (${S.finText}) · สกิลอาวุธบางท่าก็ใส่สถานะเองได้ (มึนงง ลอย ล้ม ตรึง พิษ) ใช้อีกท่าตามต่อก็เป็นคอมโบ · ใช้สกิลต่างท่าต่อกันภายใน 3 วินาที (รวมสลับอาวุธ) ขั้นคอมโบเพิ่ม แรง ×1.15 / ×1.3 / ×1.5 · สู้กับผู้เล่น โบนัสคอมโบเหลือครึ่ง และไม่ติดอาการขยับไม่ได้`)); }
    if (P.form) {
      const open = SK.formOpen(B, p.nation);
      body.appendChild(hmH(`แปลงร่าง <i>${P.form.name}</i>`, open ? `แตะปุ่มแปลงร่าง (ปุ่มกลมด้านบนปุ่มสกิล) หรือกด T · ${P.form.tier ? `ใช้มานา ${formMp(act, P)}` : "ไม่ใช้มานา"} · ในร่างนี้ปุ่มสกิลเปลี่ยนเป็นชุดด้านล่าง (ใช้ระดับร่วมกับช่องเดียวกัน)` : `ปลดที่เลเวลจักรพรรดิ ${SK.formReq(p.nation)}`));
      if (P.id === "dragon") {
        const dl = SK.dragonLv(B), c = SK.dragonCost(dl, B), R = SK.crushR(dl);
        body.appendChild(hmCard(skillIcon("wing", 6), 6, "ระดับร่างมังกร", `<span class="lv">${dl}/${SK.DRAGON_MAX}</span>`, `ในร่างมังกรโจมตี ×${SK.dragonMul(dl).toFixed(2)} รับความเสียหายครึ่งเดียว แต่มานาค่อย ๆ ลด · ลำแสงเพลิงทลายภูเขาได้ตั้งแต่ขั้นแรก · ขั้นสูงตัวใหญ่ขึ้นและกินมานาน้อยลง`, goBtn(dl >= SK.DRAGON_MAX ? "สูงสุด" : `อัป ${c} ทอง`, () => { if (SK.dragonUp(B)) { sfx("level"); saveBag(); } openHero(); }, "", dl >= SK.DRAGON_MAX || B.gold < c)));
      }
      P.form.skills.forEach((d, i) => body.appendChild(hmCard(skillIcon(d.type, p.nation), p.nation, d.name, `<span class="lv">ท่า ${i + 1} · ระดับ ${SK.skLv(B, SK.BOOK[i])}</span>`, `${d.desc || ""}<br><i>${d.fu ? `ความคลั่ง ${d.fu}` : `มานา ${SK.skMp(d, Math.max(1, SK.skLv(B, SK.BOOK[i])), p.lvl)}${d.tier ? ` (${SK.TIER_TH[d.tier]})` : ""}`} · พัก ${d.cd} วิ</i>`, null)));
    }
    body.appendChild(hmH("เสริมสกิล"));
    const g = el("div", "hm-grid"); body.appendChild(g);
    if (P.ults && P.ults.length > 1 && SK.ultOf(h) >= 0) g.appendChild(hmTile(ic("auto", 28), "เปลี่ยนอัลติ", `${SK.ultSwapCost(act.bag)} ทอง · ระดับที่อัปไว้อยู่ครบ`, ultPicker));
    g.appendChild(hmTile(ic("tech", 28), "รูนสลักสกิล", `มีรูน ${Object.values(EX.runeBag(B).runes).reduce((a, b) => a + b, 0)} อัน · เปลี่ยนธาตุและผลสกิล`, toPage("rune")));
    if (0) g.appendChild(hmTile(ic("path", 28), "แผนภูมิวิญญาณ", `เหลือ ${HN.skillLeft(h)} แต้ม · 5 สาย 65 จุด`, () => openSoulUI(() => { if ($("hmenu").style.display === "flex") openHero("skill"); }), HN.skillLeft(h) > 0 ? HN.skillLeft(h) : ""));
    g.appendChild(hmTile(ic("auto", 28), "ล้างแต้มสกิล", `${SK.skResetCost(B)} ทอง · คืนแต้มสกิลทั้งหมด`, () => choose("ล้างแต้มสกิล", `ใช้ ${SK.skResetCost(B)} ทอง · ทุกสกิลกลับเป็นระดับเริ่มต้น แต้มคืนมาให้อัปใหม่`, [{ html: "<b>ล้างเลย</b>", off: B.gold < SK.skResetCost(B), fn: () => { if (SK.skReset(B)) { saveBag(); toast("ล้างแต้มสกิลแล้ว"); } openHero("skill"); } }, { html: "<b>ไม่ล้าง</b>", fn: () => openHero("skill") }], () => {})));
  },
  army(body, B, h, p) {
    if (PATHS[p.nation].id === "shadow") {                // ขุนพลเงา
      const G = gensOf(B);
      body.appendChild(hmH(`ขุนพลเงา ${G.length}/${GEN_MAX}`, "ผูกเงาจากศพบอสเพื่อได้ขุนพล · เลเวลขึ้นตามราชันย์ · ล้มแล้วฟื้นเองใน 30 วินาที"));
      if (!G.length) body.appendChild(el("div", "gnote", "ยังไม่มีขุนพล · ล้มบอส (ผู้เฝ้าดัน เกต หรือบอสโลก) แล้วใช้ \"ผูกเงา\" กับศพบอส"));
      G.forEach((g, i) => { const R = GEN_ROLE[g.role] || GEN_ROLE.knight, st = genStats(act, g), u = act.allies.find(x => x.gen === i);
        const card = el("div", "gitem tall"); card.innerHTML = `<img class="ic gi" src="${skillIcon(g.role === "mage" ? "eye" : g.role === "beast" ? "jaws" : "sword", 5)}" width="42" height="42"><b style="color:#ffd86a">${R.title} "${g.name}"</b><span class="cmp">${u ? "อยู่ในสนาม" : "รอฟื้น"}</span><small>ร่างเดิม: ${MONSTERS[g.kind] ? MONSTERS[g.kind].name : g.kind} · ชีวิต ${st.max} · แรง ${Math.round(st.dmg)}<br>ท่า "${R.move}": ${R.desc} · พักท่า ${R.cd} วิ${R.ai ? `<br>นิสัย: ${R.ai}` : ""}</small>`;
        body.appendChild(card);
        body.appendChild(goBtn(`ปลดขุนพล${g.name}<small> · คืนที่ว่างให้ขุนพลตนใหม่</small>`, () => choose(`ปลดขุนพล${g.name}?`, "ขุนพลจะสลายไปถาวร", [{ html: "<b>ยืนยันปลด</b>", fn: () => { genRelease(act, i); saveBag(); $("hmbody")._tab = null; openHero("army"); } }], () => {}), "dark")); });
    }
    const nat = sim.nations[me], out = troopsOut(act), cap = rallyCap(B), U = PATHS[p.nation].unit, want = Math.min(cap, nat.troops || 0);
    body.appendChild(hmH("รวมพล", `${U.name}ในค่าย ${nat.troops || 0} · พาออกได้สูงสุด ${cap} หน่วย (เพิ่มตามเลเวลจักรพรรดิ)`));
    body.appendChild(hmCard(iconURL("troop"), p.nation, `${U.name} ออกรบ ${out} หน่วย`, `<span class="lv">คำสั่ง: ${ORDERS[act.order] || ORDERS.follow}</span>`, "ทหารที่ล้มในการรบหายจากประเทศจริง · สั่งกลับค่ายแล้วคนที่เหลือกลับครบ · คีย์บอร์ดกด Y",
      out < want ? goBtn(out ? `เพิ่ม ${want - out}` : `รวมพล ${want}`, () => rallyNow(), "green") : out ? goBtn("กลับค่าย", () => { const k = disband(act); rallyOpen = false; toast(`ทหาร ${k} หน่วยกลับเข้าค่าย`); openHero(); }, "dark") : goBtn("ไม่มีทหาร", null, "", true)));
    if (out || act.allies.length) { const g = el("div", "hm-grid"); body.appendChild(g); for (const [k, name] of Object.entries(ORDERS)) g.appendChild(hmTile(ic(CMD_IC[k] || "move", 28), `${act.order === k ? "✔ " : ""}${name}`, ORDER_DESC[k], () => { if (cmdSet(k)) openHero(); })); }   // คำสั่งลูกน้อง 7 แบบ (คีย์ U)
    { const g = el("div", "hm-grid"); body.appendChild(g); g.appendChild(hmTile(ic("rank", 28), "ทำเนียบทหาร", "ชื่อ นิสัย ขวัญ ตำแหน่ง และอาวุธของทหารทุกตัว", soldierMenu)); }
    const sum = Object.keys(SK.SUMS).find(k => SK.SUMS[k] === p.nation);
    if (sum) {
      if (sum === "shadow") shadeSync(act);
      const all = act.army.filter(u => u.sum === sum), alive = all.filter(u => !u.dead), cap2 = SK.sumCap(B, sum), inn = alive.filter(u => u.in).length, cit = all.filter(u => u.pid !== undefined).length;
      body.appendChild(hmH(sum === "shadow" ? `${SUMS[sum][0]} ${alive.length}` : `${SUMS[sum][0]} ${alive.length}/${cap2}`, sum === "shadow" ? `ประชาชนที่เป็นเงาทุกตนเป็นทหารด้วย ${cit} ตน (ไม่จำกัด ยังทำงานในเมืองตามปกติ) · เงาส่วนตัว ${all.length - cit} (ไม่จำกัด) · ปล่อยออกสนามพร้อมกันได้เท่าเลเวลของคุณ (ตอนนี้ ${shadeField(act)} ตน) · เงาเลเวลขึ้นตามคุณ: ทุกตนอย่างน้อย Lv ${Math.max(1, (act.hero ? act.hero.lvl : 1) - 5)} (เลเวลร่าง − 5) ตีทุก 0.8 วินาที · ล้มในสนามคนในเมืองไม่ตาย ฟื้นด้วยสกิลคืนเงา` : SUMS[sum][1]));
      const names = {}; for (const u of alive) { const k = sum === "shadow" ? `เงา${(MONSTERS[u.kind] || {}).name || u.kind}` : u.name; names[k] = (names[k] || 0) + 1; }
      body.appendChild(hmCard(skillIcon(SK.skDef(p.nation, SK.sumSlot(sum), null).type, p.nation), p.nation, alive.length ? `อยู่กับคุณ ${alive.length} ตน` : "ยังไม่มี", sum === "shadow" ? `<span class="lv">ในร่าง ${inn} · ล้ม ${all.length - alive.length}</span>` : "", alive.length ? Object.entries(names).map(([n2, c]) => `${n2}${c > 1 ? ` ×${c}` : ""}`).join(" · ") : `ใช้สกิล "${SK.skDef(p.nation, 0, null).name}" เพื่อเริ่มสะสม · ${Number.isFinite(cap2) ? `มีได้สูงสุด ${cap2} (เพิ่มตามระดับสกิล)` : "มีได้ไม่จำกัด"}`, goBtn("จัดการ", () => sumManage(sum), "green")));
      { const g = el("div", "hm-grid"); body.appendChild(g); g.appendChild(hmTile(ic("auto", 28), `จัดการ${SUMS[sum][0]}`, "เลือกชนิดที่จะปลุก · ถอนตัวที่ไม่ต้องการ", () => sumManage(sum), "")); }
    }
  },
  adv(body, B, h, p) {
    const day = Math.floor(sim.t / CFG.DAY), qs = HN.quests(B, sim.world.seed, sim.t), bk = HN.bountyKind(sim.world.seed, day);
    if (h.lvls >= 1 && !h.cb) body.appendChild(hmCard(iconURL("gift"), 7, "ของชดเชยการรีเซ็ตโลก", "", `กู้เลเวลร่างนี้เป็น ${Math.max(p.lvl, Math.min(60, h.lvls + 1))} · ของหายาก 3 ชิ้น · ทอง 250 · แต้มสกิล 2 · ทหารและเสบียงให้เมือง · รับได้ครั้งเดียว`, goBtn("รับ", () => { closeHero(); comeback(); }, "green")));
    body.appendChild(hmH("ภารกิจวันนี้", `ค่าหัววันนี้: ${MONSTERS[bk].name} (ทอง +50%)`));
    qs.forEach((q, i) => body.appendChild(hmCard(iconURL("quest"), 7, HN.questText(q), `<span class="lv">${Math.min(q.have, q.need)}/${q.need}</span>`, `รางวัล แต้มสมาคม ${q.rep}`,
      q.done ? goBtn("รับแล้ว", null, "", true) : goBtn(q.have >= q.need ? "รับรางวัล" : "ยังไม่ครบ", () => { const x = HN.claimQuest(B, i); if (x) { toast(`รับรางวัล ${x.gold} ทอง แต้มสมาคม +${x.rep}`); if (x.all) toast("ทำภารกิจประจำวันครบ ได้แต้มสถานะอิสระ 3 แต้ม", "good"); sfx("coin"); saveBag(); badgeAt = 0; } openHero(); }, "green", q.have < q.need))));
    body.appendChild(hmH("สถานที่และกิจกรรม"));
    const g = el("div", "hm-grid"); body.appendChild(g);
    if (net) g.appendChild(hmTile(ic("army", 28), "สนามประลอง", `ท้าดวลเพื่อน · ชนะ ${h.duW || 0} แพ้ ${h.duL || 0}`, () => { closeHero(); duelPick(); }, [...duelLive].some(([, d]) => d.a !== me && d.b !== me) ? "ดู" : ""));
    g.appendChild(hmTile(ic("time", 28), "ท้าทายประจำวัน", `${EX.dailyMod(sim.world.seed, day).name}${h.dc && h.dc.d === day ? ` · ดีสุด ${h.dc.best.toFixed(1)} วิ` : " · ยังไม่ได้ทำ"}`, toPage("daily")));
    g.appendChild(hmTile(ic("army", 28), "ฮันเตอร์", `ปาร์ตี้ ${hunParty().length}/${HU.HUN_PARTY} คน · ตามเข้าเกต`, hunterMenu));
    { const rb = BR.brOf(act.bag), rm = me >= 0 ? (sim.nations[me].rmail || []).length : 0; g.appendChild(hmTile(ic("glory", 28), "หินรูนบอส", `${rb.eq ? BR.BRUNES[rb.eq].name : "ยังไม่ได้ใส่"} · มี ${Object.keys(rb.own).length}/${BR.BR_IDS.length}${rm ? ` · รอรับ ${rm}` : ""}`, runeMenu)); }
    g.appendChild(hmTile(ic("info", 28), "ซากปริศนา", EX.puzzleReady(B, day) ? "จำสัญลักษณ์ ได้รูน" : "วันนี้ไขแล้ว", () => { closeHero(); puzzleStart(); }, EX.puzzleReady(B, day) ? "!" : "", !EX.puzzleReady(B, day)));
    g.appendChild(hmTile(ic("gold", 28), "ลานละเล่น", "ทอยเต๋า แข่งพาหนะ", toPage("play")));
    { const A = sim.realm && sim.realm.ant, open = !!(A && A.open && !A.done); g.appendChild(hmTile(ic("raid", 28), "เกตพิเศษ: จักรพรรดิมด", A && A.done ? "ถูกปราบแล้ว เกตปิดแล้ว" : open ? `เปิดอยู่ · ${antHpText()} · ทุกคนเข้าได้` : Date.now() < ANT_AT ? `เปิด 21:00 น. คืนนี้ · ${antWait()}` : "กำลังเปิด", () => { if (open) closeHero(); eventJoin(); }, open ? "!" : "", !open)); }
    { const n = openRuns().filter(r => r.tag === "raid").length; g.appendChild(hmTile(ic("people", 28), "เรดปาร์ตี้", net ? (n ? `เปิดอยู่ ${n} ห้อง` : `${RAID_MIN}–7 คน · ดรอป S`) : "ต้องเล่นออนไลน์", () => { closeHero(); raidPick(); }, n ? "!" : "")); }
    { const th = WK.themeNow(sim), w = WK.wkOf(sim); if (th) g.appendChild(hmTile(`<img src="${skillIcon(th.icon, 7)}" width="28" height="28" alt="" style="image-rendering:pixelated">`, "กิจกรรมโลก", `${th.name} ${Math.min(100, Math.floor(w.prog / w.need * 100))}%`, () => { closeHero(); weekOpen(); }, wkClaimable() || "")); }
    { const c = SS.ssOf(sim), w = sim.realm && sim.realm.ssPrev, cl = w && SS.ssPlace(w, me) >= 0 && !w.got[me]; g.appendChild(hmTile(ic("rank", 28), "ฤดูกาลและอันดับ", c ? `ฤดูกาล ${SS.ssLabel(c.n)} · แต้ม ${c.pts[me] || 0}` : `ระดับ ${HN.HRANKS[HN.rankOf(h)]}`, toPage("rank"), cl ? "!" : "")); }
  },
};
// ดาบเล่มนี้ให้ชุดท่าไหน (หน้าอุปกรณ์)
function swArtLine(it) {
  const k = it && it.slot === "weapon" ? (LGD.legOf(it) ? (SW.SETS[it.lg] ? it.lg : null) : it.ty === 0 ? "v" + (it.v | 0) : it.ty === 12 ? "s" + (it.v | 0) : null) : null, S = k && SW.SETS[k]; if (!S) return "";
  return `<p class="swline" style="--gc:${S.color}"><b>SWORD ART · ${S.en}</b><br>ชุดท่า${S.name} · กลไก${S.mth}<br><i>${S.sk.map((d, i) => (i === 3 ? "★ " : "") + d.name).join(" · ")}</i><br><small>${k[0] === "s" ? "ใช้ได้เมื่ออาชีพสายดาบถือเป็นอาวุธหลัก · ถือดาบสั้นสองมือ ท่าฟันซ้ำ 40%" : k[0] === "v" ? "ใช้ได้เมื่ออาชีพดาบถือเป็นอาวุธหลัก" : "ใช้ได้เมื่ออาชีพสายดาบถือเป็นอาวุธหลัก"} · ★ ปลดเมื่ออาวุธเลเวล ${SW.SP_WL}</small></p>`;
}
// หน้า "ปุ่ม": จัดสกิลลงช่อง ขนาด/ตำแหน่งปุ่ม และคีย์บอร์ด
function refLabel(r, cls) {
  const R = LD.refOf(r, SK.CLS), p = act.hero; if (!R || !p) return { name: "ว่าง", sub: "ไม่ใส่สกิล", src: "" };
  if (R.kind === "w") { const d = cls === p.cls ? wdef(act, R.i) : wskDef(cls, R.i); return { name: d ? d.name : `ท่าอาวุธ ${R.i + 1}`, sub: `ท่า ${R.i + 1} ของ${CLASSES[cls].name}${d && d.ult ? " (ท่าไม้ตาย)" : ""}`, src: d ? skillIcon(d.icon, 7) : "" }; }
  if (R.kind === "cls") { const d = SK.clsDef(cls, act.bag); return { name: d.name, sub: `สกิลอาชีพ${CLASSES[cls].name}`, src: skillIcon(d.type, 7) }; }
  if (R.kind === "r") { const id = BR.brOf(act.bag).eq, D = id && BR.BRUNES[id]; return D ? { name: D.name, sub: `หินรูนบอส · ${D.from} ระดับ ${BR.brLv(act.bag, id)}`, src: skillIcon(D.icon, 7) } : { name: "หินรูนบอส", sub: "ยังไม่ได้ใส่หิน (ได้จากการฆ่าบอส)", src: "" }; }
  if (R.kind === "t") { const id = TRN.TR_ACT[R.i], T = TRN.TRAIN[id], L = TRN.trLv(act.bag, id); return { name: T.name, sub: `ทักษะฝึกฝน ${L ? `Lv${L}` : "(ยังไม่ปลด)"}`, src: skillIcon(T.icon, 7) }; }
  const d = SK.skDef(p.nation, R.i, null, HN.H(act.bag).ul); if (!d) return { name: R.ult ? "อัลติ" : "ว่าง", sub: R.ult ? "ยังไม่ได้เลือกอัลติ (เลเวลจักรพรรดิ 25)" : "เผ่านี้ยังไม่มีท่านี้", src: "" };
  return { name: d.name, sub: R.ult ? "อัลติที่เลือกไว้" : `สกิลสาย ${SK.bookIx(R.i) + 1}`, src: skillIcon(d.type, p.nation) };
}
function ldPick(set, i) {
  const h = HN.H(act.bag), L = LD.ldOf(h), cur = set < 0 ? L.u : L.s[set][i], cls = set < 0 ? act.hero.cls : setCls(set);
  choose(set < 0 ? "ปุ่มอัลติ" : `ชุด ${set + 1} · ช่อง ${i + 1}`, set < 0 ? "ปุ่มใหญ่สีทอง ใช้ได้ทั้งสองชุด (ท่าอาวุธจะเป็นของอาวุธที่ถืออยู่)" : "เลือกสกิลที่จะใส่ช่องนี้ · ถ้าสกิลนั้นอยู่ช่องอื่นในชุดนี้แล้วจะสลับที่ให้",
    [...LD.REFS.filter(r => { const R = LD.refOf(r, SK.CLS); return R.kind !== "path" || SK.hasSk(act.hero.nation, R.i); }), null].map(r => { const lb = refLabel(r, cls), j = set >= 0 && r ? L.s[set].indexOf(r) : -1;
      return { html: `<b>${lb.name}${r === cur ? " ✔" : ""}</b><span>${lb.sub}${j >= 0 && j !== i ? ` · อยู่ช่อง ${j + 1} (จะสลับที่)` : ""}</span>`, fn: () => { if (set < 0) LD.setUlt(h, r); else LD.setSlot(h, set, i, r); saveBag(); openHero("pad"); } }; }),
    () => openHero("pad"));
}
HPAGE.pad = (body, B, h, p) => {
  const L = LD.ldOf(h), alt = altCls();
  body.appendChild(hmH("ชุดสกิล", alt ? `ชุด 1 ใช้กับ${CLASSES[baseCls()].name} · ชุด 2 ใช้กับ${CLASSES[alt].name} · สลับชุด = สลับอาวุธด้วย` : "แตะปุ่ม \"ชุด\" หรือปัดปุ่มโจมตีขึ้นเพื่อสลับชุด · มีอาวุธรองแล้ว สลับชุด = สลับอาวุธไปด้วย"));
  const cell = (set, i, r) => { const lb = refLabel(r, set < 0 ? p.cls : setCls(set)); return btn(`${lb.src ? `<img src="${lb.src}" alt="">` : "<i>＋</i>"}<b>${lb.name}</b><small>${set < 0 ? "อัลติ" : `ช่อง ${i + 1}`}</small>`, () => ldPick(set, i), { cls: "ld-cell" + (set < 0 ? " ult" : "") }); };
  for (let s = 0; s < 2; s++) { const row = el("div", "ld-row"); row.appendChild(el("b", "ld-h", `ชุด ${s + 1}${alt ? `<small>${CLASSES[setCls(s)].name}</small>` : ""}${curSet() === s ? "<small>ใช้อยู่</small>" : ""}`)); for (let i = 0; i < 4; i++) row.appendChild(cell(s, i, L.s[s][i])); body.appendChild(row); }
  { const row = el("div", "ld-row"); row.appendChild(el("b", "ld-h", "อัลติ")); row.appendChild(cell(-1, 0, L.u)); body.appendChild(row); }
  { const row = el("div", "hm-btns"); row.appendChild(goBtn("คืนชุดสกิลเริ่มต้น", () => { LD.resetLd(h); saveBag(); openHero("pad"); }, "dark")); body.appendChild(row); }
  body.appendChild(hmH("ปุ่มบนจอ", "จำไว้ในเครื่องนี้ · ดันจอยสุดขอบ = วิ่ง (กินมานา)"));
  { const row = el("div", "hm-btns");
    PD.SIZE_TH.forEach((t, i) => row.appendChild(btn(`ขนาด${t}`, () => { padCfg.size = i; PD.savePad(padCfg); padLayout(); openHero("pad"); }, { on: padCfg.size === i })));
    row.appendChild(btn(padCfg.left ? "ปุ่มอยู่ซ้าย (มือซ้าย)" : "ปุ่มอยู่ขวา", () => { padCfg.left = !padCfg.left; PD.savePad(padCfg); padLayout(); openHero("pad"); }, { on: !!padCfg.left }));
    row.appendChild(btn(`ดันจอยสุด = วิ่ง: ${padCfg.run ? "เปิด" : "ปิด"}`, () => { padCfg.run = !padCfg.run; PD.savePad(padCfg); openHero("pad"); }, { on: !!padCfg.run }));
    body.appendChild(row); }
  body.appendChild(hmH("มุมมอง", "เห็นกว้างขึ้น = ตัวละครเล็กลง · คอมพิวเตอร์หมุนล้อเมาส์ได้"));
  { const row = el("div", "hm-btns"); for (const [px, nm] of [[38, "ใกล้"], [30, "ปกติ"], [25, "กว้าง"], [21, "กว้างมาก"], [18, "กว้างสุด"]]) row.appendChild(btn(nm, () => { setView(px); openHero("pad"); }, { on: viewPx === px })); body.appendChild(row); }
  body.appendChild(hmH("ประหยัดแบต", "วาด 30 ภาพต่อวินาทีและลดความคมของภาพ เครื่องร้อนน้อยลง แบตอยู่นานขึ้น"));
  { const row = el("div", "hm-btns"); for (const [v, nm] of [[true, "เปิด (ประหยัด)"], [false, "ปิด (ลื่นสุด)"]]) row.appendChild(btn(nm, () => { setEco(v); openHero("pad"); }, { on: ecoOn === v })); body.appendChild(row); }
  { const row = el("div", "hm-btns"); row.appendChild(goBtn("จัดตำแหน่งปุ่มเอง (ลากวาง)", padEditStart, "gold")); row.appendChild(goBtn("คืนตำแหน่งเดิม", () => { padCfg.pos = {}; PD.savePad(padCfg); padLayout(); toast("คืนตำแหน่งปุ่มแล้ว"); }, "dark")); body.appendChild(row); }
  body.appendChild(hmH("คีย์บอร์ด", "แตะคำสั่งแล้วกดคีย์ใหม่ (Esc = ยกเลิก) · Shift แตะ = แดช กดค้าง = วิ่ง · WASD/ลูกศร = เดิน"));
  { const box = el("div", "kb-list");
    for (const [id, name] of PD.KEYACT) box.appendChild(btn(`<span>${name}</span><b>${keyCap === id ? "กดคีย์…" : keyCfg[id].map(PD.keyName).join(" / ") || "—"}</b>`, () => { keyCap = id; openHero("pad"); toast(`กดคีย์ใหม่สำหรับ "${name}" (Esc = ยกเลิก)`); }, { cls: "kb-row", on: keyCap === id }));
    body.appendChild(box); }
  { const row = el("div", "hm-btns"); row.appendChild(goBtn("คืนคีย์เริ่มต้น", () => { PD.resetKeys(keyCfg); keyOf = PD.keyMap(keyCfg); keyCap = null; openHero("pad"); }, "dark")); body.appendChild(row); }
};
// หน้าหลักของเมนูผู้กล้า: สิ่งที่ค้างอยู่ ของที่ใช้บ่อย และช่องค้นหา (พิมพ์ชื่อสิ่งที่หาแล้วกดไปได้เลย)
let homeQ = "";
function homeIndex(B, h) {
  const go = t => () => openHero(t), M = stonesOf(), ns = M.reduce((x, v) => x + v, 0), sv = M.reduce((x, v, r) => x + v * stonePrice(r), 0), hurt = BD.hurtParts(B), bd = badges || {};
  return [
    ["bag", "กระเป๋าและอุปกรณ์", `สวมใส่ ขาย ย่อยของ${bd.gear ? ` · อัปได้ ${bd.gear} ชิ้น` : ""}`, go("gear"), "ของ ไอเทม อาวุธ เกราะ ชุด ใส่ ขาย ย่อย กระเป๋า อุปกรณ์", bd.gear],
    ["skill", "สกิล", `อัปสกิล เลือกแขนง${bd.skill ? ` · มีแต้มค้าง ${bd.skill}` : ""}`, go("skill"), "ท่า อัลติ แต้มสกิล อัป ตำรา แขนง สกิล", bd.skill],
    ["g5:trait", "ลงแต้มสถานะ", HN.statLeft(h) > 0 ? `เหลือ ${HN.statLeft(h)} แต้ม` : "พลัง ความอึด ความว่องไว สติปัญญา ประสาทสัมผัส", () => openStatUI(() => { if ($("hmenu").style.display === "flex") openHero("home"); }), "สเตตัส ค่าพลัง แต้ม str vit agi int ล้างแต้ม สถานะ", Math.max(0, HN.statLeft(h))],
    ["heart", "ร่างกายและเฝือก", hurt.length ? `${hurt.join(" ")} · มีเฝือก ${B.sp || 0} ชิ้น` : `ครบทุกส่วน · มีเฝือก ${B.sp || 0} ชิ้น`, bodyMenu, "กระดูก หัก ขาด เฝือก รักษา แขน ขา ยาคืนร่าง ร่างกาย", hurt.length ? "!" : 0],
    ["gold", "ขายหินมานาและคราฟ", ns ? `หิน ${ns} ก้อน · ขายได้ ${sv.toLocaleString()} ทอง` : "ยังไม่มีหิน · ขุดแร่ในเกต", stoneMenu, "แร่ หิน ขาย เงิน ทอง คราฟ สร้างของ ปรุงยา ชิ้นส่วน หินมานา", ns ? "!" : 0],
    ["gold", "ร้านอาวุธ", "ซื้ออาวุธ เฝือก ยาเลือด ยามานา", go("shop"), "ซื้อ ร้าน ยา โพชั่น อาวุธ ดาบ ธนู คทา"],
    ["arms", "ตีบวกและฝังอัญมณี", `อัญมณี ${h.gems || 0} เม็ด`, toPage("forge"), "ตีบวก อัปเกรด อัญมณี เจม ฝัง เสริม"],
    ["troop", "กองทัพและลูกน้อง", "รวมพล คำสั่ง จัดการลูกน้อง", go("army"), "ทหาร ลูกน้อง เงา อัญเชิญ รวมพล คำสั่ง กองทัพ ทำเนียบ"],
    ["army", "ฮันเตอร์", `ปาร์ตี้ ${hunParty().length}/${HU.HUN_PARTY} คน`, hunterMenu, "ฮันเตอร์ ปาร์ตี้ ตามเข้าเกต นักล่า"],
    ["quest", "ผจญภัยและภารกิจ", `เกต ท้าทายประจำวัน${bd.adv ? ` · รับรางวัลได้ ${bd.adv}` : ""}`, go("adv"), "ภารกิจ เควส เกต ดันเจี้ยน หอคอย บอส เรด กิจกรรม อีเวนต์ ฤดูกาล อันดับ ประลอง ลานละเล่น", bd.adv],
    ["glory", "ตื่นพลัง พาหนะ และคลาสขั้นสูง", "อยู่ในแท็บตัวละคร", go("char"), "ตื่นพลัง พาหนะ ขี่ คลาส อาชีพ ฉายา ตั้งชื่อ ทักษะฝึกฝน"],
    // แผนภูมิวิญญาณ: ซ่อนไว้ (จะถูกแทนด้วยระบบใหม่)
    ...(net ? [["war", "สนามประลอง", `ท้าดวล · ชนะ ${h.duW || 0} แพ้ ${h.duL || 0}`, () => { closeHero(); duelPick(); }, "ดวล ประลอง สู้ เพื่อน ท้า pvp"]] : []),
    ["trade", "ตลาดผู้เล่น", "ซื้อขายของกับเพื่อน", go("market"), "ตลาด ขายของ ซื้อของ เพื่อน ประมูล"],
    ["tools", "ตั้งค่าปุ่ม", "ย้ายปุ่ม ขนาดปุ่ม มือซ้าย", go("pad"), "ปุ่ม ตั้งค่า ย้าย ขนาด คีย์ มือซ้าย ควบคุม"],
  ];
}
HPAGE.home = (body, B, h) => {
  const L = homeIndex(B, h), tile = e => hmTile(ic(e[0], 28), e[1], e[2], e[3], e[5] || undefined);
  const q = el("input"); q.type = "search"; q.id = "hmq"; q.placeholder = "ค้นหา เช่น เฝือก ขายหิน ตีบวก พาหนะ"; q.value = homeQ; q.setAttribute("enterkeyhint", "search"); body.appendChild(q);
  const out = el("div"); body.appendChild(out);
  const draw = () => {
    out.innerHTML = ""; const k = homeQ.trim().toLowerCase();
    if (k) { const R = L.filter(e => (e[1] + " " + e[4]).toLowerCase().includes(k)); out.appendChild(hmH(R.length ? `พบ ${R.length} รายการ` : "ไม่พบ ลองคำอื่น เช่น เฝือก หิน ยา")); const g = el("div", "hm-grid"); out.appendChild(g); for (const e of R) g.appendChild(tile(e)); return; }
    const todo = L.filter(e => e[5]);
    if (todo.length) { out.appendChild(hmH("ต้องทำตอนนี้")); const g = el("div", "hm-list"); out.appendChild(g); for (const e of todo) { const t = tile(e); t.classList.add("row"); t.insertAdjacentHTML("beforeend", '<i class="go">›</i>'); g.appendChild(t); } }
    if (!todo.length) out.appendChild(hmH("ไม่มีอะไรค้าง"));
    out.insertAdjacentHTML("beforeend", '<p class="hm-tip">เมนูทั้งหมดอยู่ที่แถบไอคอนด้านซ้าย · หรือพิมพ์ค้นหาด้านบน</p>');
  };
  q.oninput = () => { homeQ = q.value; draw(); }; draw();
};
const RAIL = { home: ["หน้าหลัก", "home"], char: ["ตัวละคร", "crown"], adv: ["ผจญภัย", "quest"], gear: ["อุปกรณ์", "arms"], skill: ["สกิล", "skill"], army: ["กองทัพ", "troop"], shop: ["ร้าน", "gold"] };
// ไอคอนแถบซ้ายเปิดหน้าของหมวดนั้นทันที (ทุกเมนูย่อยอยู่ในหน้าแล้ว จึงไม่มีแผงเมนูย่อยซ้ำอีก)
const RAIL_MORE = {                                                // ปุ่มที่เดิมอยู่แค่ในแผงเมนูย่อย: ต่อท้ายหน้าของหมวด
  gear: (B, h) => [["arms", "ตีบวกและฝังอัญมณี", `อัญมณี ${h.gems || 0} เม็ด`, toPage("forge")], ["gold", "ขายหินมานาและคราฟ", (n => n ? `หิน ${n} ก้อน` : "ยังไม่มีหิน · ขุดแร่ในเกต")(stonesOf().reduce((x, v) => x + v, 0)), () => { closeHero(); stoneMenu(); }]],
  skill: () => [["tools", "ตั้งค่าปุ่มและคีย์", "ชุดสกิลบนปุ่ม 2 ชุด ขนาดปุ่ม มุมมอง คีย์บอร์ด", () => openHero("pad")]],
  shop: () => [["trade", "ตลาดผู้เล่น", "ซื้อขายของกับเพื่อน", () => openHero("market")]],
};
function railDraw() {
  const r = $("hmrail"), on = heroTab; r.innerHTML = "";
  const n = v => (v ? `<b class="bd">${v > 99 ? "99+" : v}</b>` : "");
  for (const [k, [name, icn]] of Object.entries(RAIL)) {
    const b = btn(`<span class="dot">${ic(icn, 20)}</span>${name}${n(badges[k])}`, () => openHero(k), { cls: k === on ? "on" : "" });
    b.setAttribute("aria-label", name); r.appendChild(b);
  }
  $("hmenu").classList.remove("fly", "rail");
}
function openHero(tab) {
  if (!act.hero) return;
  if (tab && HPAGE[tab]) heroTab = tab;
  closeSkOv(); guideMark("hunt");
  const B = act.bag, h = HN.H(B), p = act.hero, body = $("hmbody"), same = body._tab === heroTab, top = body.scrollTop;
  SK.skSync(B, p.nation); bookNote(); GR.gearSync(B); for (const t of HN.achieve(B)) toast(`ได้ฉายา "${t.name}"`); hunterSync();
  badges = heroBadges(); badgeAt = performance.now();
  $("hmenu").style.display = "flex"; faceInto($("hmface"), p);
  $("hmttl").innerHTML = `<b>${SK.titleOf(p.nation)} ${p.name}</b><span>เลเวลจักรพรรดิ ${SK.empLv(h)} · นักล่าระดับ ${HN.HRANKS[HN.rankOf(h)]}${h.title ? ` · "${HN.titleName(h.title)}"` : ""}</span>`;
  railDraw();
  body.innerHTML = ""; body._tab = heroTab; HPAGE[heroTab](body, B, h, p);
  if (RAIL_MORE[heroTab]) { body.appendChild(hmH("เมนูอื่นในหมวดนี้")); const g = el("div", "hm-grid"); body.appendChild(g); for (const [i2, nm, ds, fn] of RAIL_MORE[heroTab](B, h)) g.appendChild(hmTile(ic(i2, 28), nm, ds, fn)); }
  if (net && heroTab !== "home") { const live = [...duelLive].some(([, d]) => d.a !== me && d.b !== me), db = btn(`${ic("army", 20)}<b>สนามประลอง · ท้าดวล${live ? " / เข้าดู" : ""}</b> <small>ชนะ ${h.duW || 0} แพ้ ${h.duL || 0}</small>`, () => { closeHero(); duelPick(); }); db.className = "hm-duel"; body.prepend(db); }
  body.scrollTop = same ? top : 0;
}

// แผงล่าง: เมนูไอคอน 7 หมวด แต่ละหมวดเปิดเป็นแผงการ์ด แตะหมวดเดิมซ้ำเพื่อพับแผงดูแผนที่
const TABS = { city: ["เมือง", "city"], people: ["ประชากร", "people"], army: ["กองทัพ", "army"], diplo: ["การทูต", "diplo"], policy: ["ปกครอง", "policy"], trade: ["การค้า", "trade"], news: ["รายงาน", "news"] };
const ALIAS = { build: "city", path: "army:path", world: "diplo" };
// หน้าเมืองหน้าเดียว: แถบล่างเหลือ 4 ปุ่ม เรื่องเมืองทั้งหมดอยู่ใต้ปุ่ม "เมือง" แบ่ง 4 แท็บ (สร้าง ชาวเมือง คลัง ปกครอง)
const CITYG = { town: ["ภาพรวม", "g5:hall"], city: ["สร้าง", "build"], people: ["ชาวเมือง", "people"], trade: ["คลัง", "gold"], policy: ["ปกครอง", "crown"] }, BAR = ["city", "army", "diplo", "news"];
let cityLast = "town";
// ไอคอนของแถบย่อย (ปุ่มไอคอนแบบ gonna5: ชื่อเต็มอยู่ใน tooltip ปุ่มที่เลือกอยู่จึงแสดงชื่อ)
const PILL_IC = { new: "build", jobs: "post", up: "up", land: "world", all: "pop", hero: "army", sad: "sad", sick: "plague", units: "troop", path: "path", front: "hold", lead: "crown", siege: "atk", rule: "tax", quest: "quest", tech: "tech", court: "office", civic: "news", season: "season", mine: "city", log: "world", chat: "g5:volunteer" };
const barOf = k => (CITYG[k] ? "city" : k);
// ได้/ใช้ต่อวัน: จดของในคลังทุกชั่วโมงเกม แล้วคิดอัตราต่อวันจากช่วงที่มี (คำนวณบนเครื่องนี้ ไม่แตะระบบเกม)
const flow = []; let flowNat = -1;
function flowTick() {
  if (me < 0) return; const nat = sim.nations[me]; if (flowNat !== me) { flow.length = 0; flowNat = me; }
  const L = flow[flow.length - 1]; if (L && sim.t - L.t < 60 && sim.t >= L.t) return; if (L && sim.t < L.t) flow.length = 0;
  flow.push({ t: sim.t, food: nat.food, wood: nat.wood, stone: nat.stone, iron: nat.iron, gold: nat.gold, tools: nat.tools || 0, bread: nat.bread || 0 }); if (flow.length > 25) flow.shift();
}
const flowRate = g => { if (flow.length < 3) return null; const a = flow[0], b = flow[flow.length - 1], dt = b.t - a.t; return dt >= 180 ? (b[g] - a[g]) / dt * CFG.DAY : null; };
let tab = "city", sub = "", tabKey = "", sheetOpen = false, newsSeen = 0;
const infoOpen = new Set();                          // คำอธิบาย "?" ที่ผู้เล่นเปิดค้างไว้ (คงไว้ตอนแผงวาดใหม่)
const el = (tag, cls, html) => { const d = document.createElement(tag); if (cls) d.className = cls; if (html !== undefined) d.innerHTML = html; return d; };
// ปุ่ม: o.cls = go (ทำเลย สีเขียว) | up (อัปเกรด สีทอง) | bad (อันตราย สีแดง) · o.off เป็นข้อความ = กดไม่ได้และบอกเหตุผลสั้น ๆ ใต้ปุ่ม
const btn = (html, fn, o = {}) => { const b = el("button", o.cls, html); b.onclick = fn; if (o.on !== undefined) b.setAttribute("aria-pressed", o.on); if (o.off) { b.disabled = true; if (typeof o.off === "string") b.insertAdjacentHTML("beforeend", `<small class="why">${o.off}</small>`); } if (o.tip) { b.title = o.tip; b.setAttribute("aria-label", o.tip); } return b; };
const plain = h => String(h ?? "").replace(/<[^>]*>/g, "");
const RES = { gold: ["gold", "ทอง"], wood: ["wood", "ไม้"], stone: ["stone", "หิน"], iron: ["iron", "เหล็ก"], food: ["food", "อาหาร"], tools: ["tools", "เครื่องมือ"], arms: ["arms", "อาวุธ"], ess: ["path", "แก่น"], mana: ["tech", "มานา"], troops: ["troop", "หน่วย"] };
const chip = (icon, val, tip = "", cls = "") => `<span class="chip ${cls}"${tip ? ` title="${tip}"` : ""}>${icon ? ic(icon, 16) : ""}${val}</span>`;
const tchip = (text, cls = "") => `<span class="chip t ${cls}">${text}</span>`;
// ค่าใช้จ่ายเป็นชิปไอคอน ชิปแดง = ของในคลังไม่พอ
const costChips = (c, nat = sim.nations[me]) => Object.entries(c).filter(([, v]) => v > 0).map(([k, v]) => chip(RES[k] ? RES[k][0] : "info", v, RES[k] ? RES[k][1] : k, (nat[k] || 0) < v ? "no" : "")).join("") || tchip("ไม่ใช้ของ");
// ของไม่พอ: เหตุผลสั้น ๆ ไว้แสดงใต้ปุ่มที่กดไม่ได้
const lack = (c, nat = sim.nations[me]) => { for (const [k, v] of Object.entries(c)) if (v > 0 && (nat[k] || 0) < v) return `${RES[k] ? RES[k][1] : k}ไม่พอ`; return ""; };
// หน้าสร้าง: จัดอาคารเป็นหมวด · แถบสถานะใต้ชื่อบอกจำนวน ขั้นสูงสุด และอาคารที่ยังไม่มีคนประจำ (ไม่มีคนประจำ = ไม่ผลิต)
const BGROUPS = [["บ้านและอาหาร", ["house", "well", "farm", "bakery", "store", "ranch"]], ["ผลิตและการค้า", ["quarry", "mine", "sawmill", "smith", "workshop", "healer", "market", "port", "shipyard"]],
  ["ทหารและป้องกัน", ["camp", "dojo", "stable", "siege", "tower", "wall", "palisade", "gate", "pillar"]], ["ศรัทธา ปัญญา และความสุข", ["temple", "tavern", "monument", "academy", "town", "wonder"]]];
const POSTED = new Set(["quarry", "mine", "smith", "healer", "market", "bakery", "academy"]);
function bstat(kind, mine) {
  const done = mine.filter(b => b.type !== "site"), sites = mine.length - done.length; if (!mine.length) return "";
  const top = done.reduce((m, b) => Math.max(m, lv(b)), 0), idle = POSTED.has(kind) ? done.filter(b => !b.worker && !b.broken).length : 0, broken = done.filter(b => b.broken).length;
  const bits = [done.length ? `มี ${done.length}${UPGRADABLE[kind] && top ? ` ${stars(top)}` : ""}` : "", sites ? `กำลังสร้าง ${sites}` : "", idle ? `<b class="warn">ขาดคนประจำ ${idle}</b>` : "", broken ? `<b class="warn">พัง ${broken}</b>` : ""].filter(Boolean);
  return `<small class="bstat">${bits.join(" · ")}</small>`;
}
const stars = L => `<span class="stars" title="ระดับ ${L}">${"★".repeat(L)}<s>${"★".repeat(Math.max(0, 3 - L))}</s></span>`;
const meter = (v, max, cls = "") => `<span class="meter ${cls}"><i style="width:${Math.max(0, Math.min(100, v / (max || 1) * 100)).toFixed(1)}%"></i></span>`;
const num = v => { v = Math.floor(v); return Math.abs(v) < 10000 ? String(v) : (v / 1000).toFixed(Math.abs(v) < 100000 ? 1 : 0) + "k"; };
const chatLog = [];
const thumbs = {}, faces = {};
function thumb(kind) {                              // รูปสิ่งก่อสร้างของประเทศเรา ใช้ในการ์ด
  const key = me + kind;
  if (!thumbs[key]) {
    const A = art.nations[me]; let im = kind === "house" ? A.house[0] : kind === "store" ? A.store : kind === "camp" ? A.camp : kind === "wonder" ? A.wonder : kind === "town" || FRONT.has(kind) ? fineArt(kind, sim.nations[me].color, 1) || frontierArt(kind, sim.nations[me].color) : A.eco[kind];
    if (kind === "farm") { im = document.createElement("canvas"); im.width = im.height = 16; im.getContext("2d").drawImage(art.farms, 48, 0, 16, 16, 0, 0, 16, 16); }
    const gk = kind === "capital" ? g5Hall(sim.nations[me].clv) : g5Key({ type: kind, id: 0 }, 1), ga = gk && g5(gk, sim.nations[me].color);
    if (ga) {                                         // ภาพอาคารชุดเดียวกับบนแผนที่ (gonna5) ทำให้สว่างขึ้นเท่าแสงกลางวันในเกม
      im = document.createElement("canvas"); im.width = ga.w; im.height = ga.h;
      const g = im.getContext("2d"); g.filter = "brightness(1.5) saturate(1.1)"; g.drawImage(ga.cv, 0, 0);
    }
    thumbs[key] = im.toDataURL();
  }
  return thumbs[key];
}
function face(p) {
  const child = ageYears(sim, p) < CFG.ADULT_AGE ? 1 : 0, k = p.undead ? "U0" : `${p.sex}0${p.id % 3}${child}`, key = p.nation + k;
  if (!faces[key]) faces[key] = spr.nations[p.nation].people[k].toDataURL();
  return faces[key];
}
for (const id of ["card", "ctl", "pick", "login", "modebar", "news", "squadbar", "guide", "toast", "enter", "bSel"]) $(id).classList.add("ui");
document.querySelector("header").classList.add("ui"); $("modedone").classList.add("go");
Object.entries(TABS).filter(([k]) => BAR.includes(k)).forEach(([k, [label, icon]]) => {
  const b = btn(`${ic(icon, 32)}<span>${label}</span><b class="bdg" hidden></b>`, () => { if (barOf(tab) === k && sheetOpen) closeSheet(); else openTab(k === "city" ? cityLast : k); }); b._k = k; b.title = label;
  $("tabs").appendChild(b);
});
// ป้ายแดงบนแท็บ: นับเฉพาะเรื่องที่รอให้ผู้เล่นตัดสินใจ
function tabBadges() {
  const n = {
    news: sim.news.reduce((a, x) => a + (x.nation === me && x.t > newsSeen), 0),
    diplo: sim.proposals.filter(p => p[1] === me).length,
    city: sim.offers.filter(o => o.from !== me && (o.to === -1 || o.to === me)).length,
    army: sim.beasts.filter(b => b.target === me).length,
  };
  for (const b of $("tabs").children) { const v = n[b._k] || 0, e = b.querySelector(".bdg"), t = v > 99 ? "99+" : v ? String(v) : ""; if (e.textContent !== t) { e.textContent = t; e.hidden = !v; } }
}
function closeSheet() { sheetOpen = false; $("sheet").style.display = "none"; document.body.classList.remove("sheeton"); [...$("tabs").children].forEach(b => b.setAttribute("aria-pressed", false)); }
function cityGroups(k) {                              // แถว 4 แท็บของหน้าเมือง
  const g = $("cgrp"); g.innerHTML = ""; g.classList.toggle("on", !!CITYG[k]); $("sheet").classList.toggle("cg", !!CITYG[k]); if (!CITYG[k]) return;
  cityLast = k; for (const [id, [label, icon]] of Object.entries(CITYG)) g.appendChild(btn(`${ic(icon, 24)}<span>${label}</span>`, () => openTab(id), { on: id === k, tip: label }))._id = id;
  g.appendChild(btn("×", closeSheet, { cls: "x", tip: "พับแผง" }));
}
$("sheetx").onclick = closeSheet;
const when = t => { const c = clock(t); return `ปี ${c.year} วัน ${c.dayOfYear}`; };
const KIND = { 1: "สนธิสัญญาไม่รุกราน", 2: "พันธมิตรทางทหาร" };
const adv = id => { const k = counter(me, id); return k > 1 ? `<span class="up2">ได้เปรียบ</span>` : k < 1 ? `<span class="dn2">เสียเปรียบ</span>` : "เสมอกัน"; };
// ลายเซ็นของข้อมูลในแต่ละแผง เปลี่ยนเมื่อไรจึงวาดแผงใหม่
const KEY = {
  town: () => "town:" + me,                         // ภาพรวมเมือง: สร้างครั้งเดียว ตัวเลขอัปเดตสดด้วย cityViewUpdate ไม่วาดแผงใหม่
  city: () => { const nat = sim.nations[me]; return sub + Object.entries(BUILD).map(([k, d]) => (nat.wood >= d.wood && nat.stone >= (d.stone || 0) && nat.gold >= (d.gold || 0) ? 1 : 0)).join("") + sim.buildings.length + sim.buildings.reduce((a, b) => a + (b.nation === me ? (b.type === "gone" ? 1 : lv(b) * 7 + (b.hp !== undefined ? 3 : 0)) : 0), 0) + rulerRank(nat) + Object.keys(nat.tech).length + nat.policy + nat.autoBuild + nat.ai + nat.wallAuto + Math.floor(sim.t / 120) + JSON.stringify(nat.jc) + (sub === "land" ? Object.keys(nat.survey || {}).length + ":" + (nat.gems || 0) + ":" + (nat.gold >= SURVEY_COST) : "") + (sub === "up" ? Math.floor(nat.gold / 20) + ":" + Math.floor(nat.wood / 10) + ":" + Math.floor(nat.stone / 10) : ""); },
  people: () => sub + sim.nations[me].pop + ":" + Math.floor(sim.t / 90) + CU.reqKey(sim.nations[me]),
  policy: () => { const nat = sim.nations[me]; return sub + (sub === "civic" ? JSON.stringify([nat.laws, nat.relics, nat.lux]) + ":" + (nat.ess || 0) + ":" + Math.floor(nat.cloth || 0) + Math.floor(nat.wine || 0) + Math.floor(nat.jewel || 0) + Math.ceil(Math.max(0, (nat.lawAt || 0) - sim.t) / 60) : "") + (sub === "quest" ? CU.cityKey(sim, nat) + ":" + Math.floor(sim.t / 120) : sub === "tech" ? Math.floor(nat.rp) + nat.study + Object.keys(nat.tech).length : sub === "court" ? JSON.stringify(nat.office) + Math.floor(sim.t / 240) : sub === "season" ? sim.nations.map(q => q.glory).join() + sim.realm.season + !!sim.realm.winner + Math.floor(sim.t / 240) : "" + Math.round(nat.gold / 10) + nat.tax + (nat.broke || 0) + nat.smith + nat.policy + nat.autoBuild + nat.wallAuto + Math.floor(sim.t / 120) + nat.happy + act.bag.gold); },
  army: () => { const nat = sim.nations[me]; return sub + (sub === "siege" ? JSON.stringify(nat.eng || 0) + JSON.stringify(war2(sim).prisoners.map(q => q.id)) + Math.round(morale(nat)) + (nat.noSupply || 0) + (nat.blockade || 0) + Math.floor(nat.gold / 10) + Math.floor(sim.t / 720) : "") + (sub === "lead" ? JSON.stringify(saga(sim)) + ":" + Math.floor(nat.gold / 20) + champsOf(sim, me).map(p => p.id + ":" + (p.lvl || 1) + ":" + Math.round(p.life || 0)).join() + Math.floor(sim.t / 60) : "") + (sub === "front" ? JSON.stringify(frontier(sim)) + sim.buildings.map(b => (b.town && b.nation === me ? Math.round(townLoy(b)) : "")).join("") + (nat.ess || 0) + Math.floor(sim.t / 30) + fog.count : "") + (sub === "path" ? plv(nat) + ":" + Math.floor(nat.gold / 10) : "") + nat.troops + ":" + sim.beasts.filter(b => b.from === me).length + (nat.curseAt > sim.t ? Math.ceil((nat.curseAt - sim.t) / 60) : 0) + sim.pacts.length + rankCounts(nat) + Math.floor(nat.arms) + ":" + Math.round(nat.hold) + sim.beasts.reduce((a, b) => a + (b.world ? Math.ceil(b.hp / b.max * 50) + (b.aid[me] ? 100 : 0) : 0), 0) + sim.realm.lord.join(""); },
  diplo: () => Math.floor(sim.nations[me].gold / 10) + JSON.stringify(sim.pacts) + sim.proposals.length + sim.envoys.length + sim.nations.map(q => q.pop + q.troops + (q.online ? "o" : "")).join() + sim.rel.reduce((a, b) => a + Math.round(b), 0) + sim.realm.lord.join("") + JSON.stringify([sim.realm.loy, sim.realm.trib, sim.realm.garr, sim.realm.dip]),
  trade: () => tradeKey(),
  news: () => sub + sim.news.length + (sub === "log" ? sim.log.length + ":" + sim.t : sub === "chat" ? chatLog.length : ""),
};
function openTab(k, s) {
  if (k === "city" || k === "trade") guideMark(k); if (CITYG[k]) guideMark("city");      // แท็บเมืองเปิดมาที่หน้าภาพรวม (town) ก็นับว่าเปิดดูเมืองแล้ว (เดิมคู่มือข้อ 1 ค้าง)
  if (ALIAS[k]) [k, s] = ALIAS[k].split(":");
  if (k !== tab) sub = ""; if (s !== undefined) sub = s;
  tab = k; sheetOpen = true; $("sheet").style.display = "flex"; document.body.classList.add("sheeton");
  if (sel) { sel = null; renderCard(); }            // แผงล่างกับการ์ดไม่ซ้อนกัน
  if (k === "news") newsSeen = sim.t;
  [...$("tabs").children].forEach(b => b.setAttribute("aria-pressed", b._k === barOf(k)));
  $("sheettitle").innerHTML = CITYG[k] ? ic("city", 24) + "เมือง" : ic(TABS[k][1], 24) + TABS[k][0]; cityGroups(k);
  const draft = $("chatinp") ? $("chatinp").value : "", typing = document.activeElement && document.activeElement.id === "chatinp";
  const body = $("tabbody"), keep = body._k === k + sub ? body.scrollTop : 0; body._k = k + sub; body.innerHTML = ""; $("pills").innerHTML = "";
  const nat = sim.nations[me], again = () => openTab(k), P = PATHS[me];
  const add = e => { body.appendChild(e); return e; };
  const toggle = (key, on) => { if (on) infoOpen.add(key); else infoOpen.delete(key); };
  // หัวข้อส่วน: ไอคอน ชื่อสั้น ชิปสรุปด้านขวา และปุ่ม "?" เปิดคำอธิบายยาว
  const sec = (icon, title, info, chips) => {
    const d = add(el("div", "sec", `${icon ? ic(icon, 20) : ""}<span>${title}</span>${chips ? `<span class="chips">${chips}</span>` : ""}`));
    if (info) { const key = k + sub + plain(title), open = infoOpen.has(key), p = el("p", "info" + (open ? " open" : ""), info), q = btn("?", () => { const o = p.classList.toggle("open"); q.setAttribute("aria-pressed", o); toggle(key, o); }, { cls: "q", on: open, tip: "อธิบาย" }); d.insertBefore(q, d.querySelector(".chips")); add(p); }
    // หัวข้อแรกของแท็บที่มีแถบย่อยอยู่แล้ว = ซ้ำกับแถบย่อย: ซ่อนชื่อ ย้ายปุ่ม "?" ไปท้ายแถบย่อย เหลือแถวเดียวเฉพาะเมื่อมีชิปสรุป
    if (body.firstChild === d && $("pills").children.length) { d.classList.add("top"); const q = d.querySelector("button.q"); if (q) { q.classList.add("pq"); $("pills").appendChild(q); } }
    return d;
  };
  const empty = t => add(el("div", "empty", t));
  // การ์ดข้อความ: หัวเรื่องเด่น ข้อความยาวย่อเหลือบรรทัดเดียว แตะ "?" เพื่ออ่านต่อ
  const note = (cls, head, text, fn) => {
    const d = el("div", "nw " + cls), t = plain(text).trim(), long = t.length > 60, key = k + sub + plain(head);
    d.innerHTML = `<div class="nh"><b>${head}</b></div>${t ? `<p class="nt${long ? " clamp" : ""}">${text}</p>` : ""}`;
    if (long) { const open = infoOpen.has(key); if (open) d.classList.add("open"); const q = btn("?", e => { e.stopPropagation(); const o = d.classList.toggle("open"); q.setAttribute("aria-pressed", o); toggle(key, o); }, { cls: "q", on: open, tip: "อ่านต่อ" }); d.firstChild.appendChild(q); }
    if (fn) { d.onclick = fn; d.classList.add("tap"); }
    return add(d);
  };
  const grp = items => { const g = el("div", "grp"); for (const [label, fn, on, off, cls] of items) g.appendChild(btn(label, fn, { on, off, cls })); return add(g); };
  const seg = items => { const g = el("div", "seg"); for (const [label, fn, on, off] of items) g.appendChild(btn(label, fn, { on: !!on, off })); return add(g); };
  const pills = items => { if (!sub) sub = items[0][0]; for (const [id, label] of items) $("pills").appendChild(btn(PILL_IC[id] ? `${ic(PILL_IC[id], 24)}<span>${label}</span>` : label, () => openTab(k, id), { on: sub === id, tip: label }))._id = id; };
  const say = (okText, then) => r => { toast(r.ok ? (typeof okText === "function" ? okText(r) : okText) : r.error, r.ok ? "good" : "bad"); (then || again)(); };
  const look = (x, y) => btn(ic("ping", 20), () => { lookAt(x, y); closeSheet(); }, { cls: "icon", tip: "ดูบนแผนที่" });
  // แถวรายการ: รูปซ้าย ชื่อและรายละเอียดกลาง ปุ่มขวา (คืนที่ใส่ปุ่ม)
  const row = (img, title, subText, extra) => { const r = add(el("div", "lrow", `${img}<div class="mid"><b>${title}</b>${subText ? `<small>${subText}</small>` : ""}${extra || ""}</div>`)), a = el("div", "act"); r.appendChild(a); return a; };

  if (k === "town") {                               // ภาพรวมเมืองแบบ gonna5 (cityview.js)
    add(cityView(sim, nat, { adult: p => ageYears(sim, p) >= CFG.ADULT_AGE, go: (t, s) => openTab(t, s), tip: t => toast(t) }));
  } else if (k === "city") {
    pills([["new", "สร้าง"], ["jobs", "งาน"], ["up", "อัปเกรด"], ["land", "พื้นที่"]]);
    const rk = rulerRank(nat);
    if (sub === "land") {
      const here = regionAt(sim.world, Math.max(0, Math.min(n - 1, Math.floor((cv.width / 2 - cam.x) / cam.s))), Math.max(0, Math.min(n - 1, Math.floor((cv.height / 2 - cam.y) / cam.s)))), home = regionAt(sim.world, nat.cx, nat.cy), d2 = R => (R.x - nat.cx) ** 2 + (R.y - nat.cy) ** 2;
      sec("world", "พื้นที่รอบเมือง", `แผ่นดินแบ่งเป็นพื้นที่ แต่ละพื้นที่มีของเด่นบนดิน 1 อย่าง และอาจมีแร่ใต้ดิน · สำรวจใต้ดินพื้นที่ละ ${SURVEY_COST} ทอง แล้วสร้างเหมืองเหล็กแล้วอัปเป็นขั้น 2 เพื่อขุด`, nat.gems ? chip("glory", nat.gems, "อัญมณี") : "");
      if (nat.gems) note("good", `อัญมณี ${nat.gems} เม็ด`, "ขายได้เม็ดละ 60 ทอง และได้บารมี 1").appendChild(btn("ขายทั้งหมด", () => order({ type: "sellGems", nation: me, n: nat.gems }, say(r => `ขายอัญมณี ${r.n} เม็ด ได้ ${r.gold} ทอง`)), { cls: "go" }));
      for (const R of regions(sim.world).filter(R => R.surface).sort((a, b) => d2(a) - d2(b)).slice(0, 14)) {
        const sv = surveyed(nat, R.id), tag = R === home ? "เมืองหลวง" : R === here ? "กำลังดู" : `ห่าง ${Math.round(Math.sqrt(d2(R)))} ช่อง`;
        const d = note(R === home ? "good" : "", `${SURFACE[R.surface].name} <span class="tag">${tag}</span>`, `ใต้ดิน: ${sv ? (R.under ? UNDER[R.under].name : "ไม่มีแร่") : "ยังไม่สำรวจ"} · ${SURFACE[R.surface].desc}${sv && R.under ? " · " + UNDER[R.under].desc : ""}`);
        d.appendChild(look(R.x, R.y));
        if (!sv) d.appendChild(btn(`สำรวจ ${ic("gold")}${SURVEY_COST}`, () => order({ type: "survey", nation: me, x: R.x, y: R.y }, say(r => r.under ? `พบ${r.name}ใต้ดิน เหมืองเหล็กขั้น 2 ในพื้นที่นี้ขุดได้` : "ใต้ดินพื้นที่นี้ไม่มีแร่")), { cls: "go", off: nat.gold < SURVEY_COST && "ทองไม่พอ" }));
      }
    } else if (sub === "up") {
      sec("up", "อัปเกรด", `อัปเกรดได้ถึงระดับ 3 · ระดับ 3 ต้องค้นคว้า "${TECH.architecture.name}" ก่อน`);
      const mine = sim.buildings.filter(b => b.nation === me && UPGRADABLE[b.type]).sort((x, y) => x.type.localeCompare(y.type) || lv(y) - lv(x));
      if (!mine.length) { empty("ยังไม่มีสิ่งก่อสร้างที่อัปเกรดได้ · สร้างก่อนแล้วกลับมาที่นี่"); add(btn("ไปหน้าสร้าง", () => openTab(k, "new"), { cls: "go" })); }
      for (const b of mine.slice(0, 60)) {
        const c = upCost(b), L = lv(b), why = L === 2 && !knows(nat, "architecture") ? `ต้องวิจัย${TECH.architecture.name}` : lack(c);
        const a = row(`<img class="pic" src="${thumb(b.kind)}" alt="">`, `${bname(b.kind)} ${stars(L)}`, L >= 3 ? "ระดับสูงสุดแล้ว" : `${UPTEXT[b.type]}${b.hp !== undefined ? " · เสียหาย" : ""}`, L < 3 ? `<div class="cost">${costChips(c)}</div>` : "");
        a.appendChild(btn(ic("ping", 20), () => { sel = { kind: "building", id: b.id }; lookAt(b.x, b.y); closeSheet(); renderCard(true); }, { cls: "icon", tip: "ดูบนแผนที่" }));
        if (L < 3) a.appendChild(btn(`${ic("up")}อัปเกรด`, () => order({ type: "upgrade", nation: me, building: b.id }, say(r => `อัปเกรดเป็นระดับ ${r.lv} แล้ว`)), { cls: "up", off: why }));
        if (L < 3 && why && !(L === 2 && !knows(nat, "architecture")) && shortfall(nat, c).gold) { const tot = buyTotal(nat, c);
          a.appendChild(btn(`${ic("gold")}ซื้อของที่ขาด ${shortfall(nat, c).gold} ทอง`, () => order({ type: "upgrade", nation: me, building: b.id, buy: true }, say(r => `ซื้อของแล้วอัปเกรดเป็นระดับ ${r.lv}`)), { cls: "up", off: nat.gold < tot && `ทองไม่พอ ต้องใช้รวม ${tot}` })); }
      }
    } else if (sub === "jobs") {
      sec("people", "งานชาวบ้าน", `เลือกว่าชาวบ้านเน้นงานอะไร · ชิปด้านขวาคือจำนวนคนที่ทำไร่ หาอาหาร ตัดไม้ และก่อสร้างอยู่ตอนนี้ · ชาวบ้านทุกประเทศหนีสัตว์ประหลาดเองอยู่แล้ว${PATHS[nat.id].eat === 0 ? " · ชาวเงาไม่กินอาหาร จึงไม่ทำไร่ งานหลักคือตัดไม้และก่อสร้าง ประชากรเพิ่มจากการเข้าร่างผู้กล้าไปผูกเงาศัตรู (ต้องมีบ้านว่าง)" : ""}`,
        `${chip("farm", nat.jc.farm, "ทำไร่")}${chip("forage", nat.jc.forage, "หาอาหาร")}${chip("axe", nat.jc.wood, "ตัดไม้")}${chip("build", nat.jc.build, "ก่อสร้าง")}`);
      seg(Object.entries(POLICIES).map(([id, name]) => [name, () => order({ type: "policy", nation: me, policy: id }, again), nat.policy === id])).dataset.g = "jobs";
      sec("auto", "ความสำคัญของงาน", "ปรับละเอียดทีละกลุ่ม: สูง = คนไปทำมากขึ้นและอยากสะสมของมากขึ้น · ต่ำ = ทำน้อยลง · หยุด = ไม่ส่งใครไปทำเลย (ยกเว้นอาหารตอนเหลือไม่ถึง 2 วัน · คนที่กำหนดงานรายคนยังทำต่อ) · อาหาร: ถ้าเหลือไม่ถึง 2 วัน ชาวบ้านจะหาอาหารเต็มที่เสมอ · ก่อสร้างสูง: ไซต์ละ 4 คนและสร้างก่อนหาอาหาร (ถ้าอาหารพอ 3 วัน) · ประจำอาคาร: ตลาด โรงช่าง โรงหมอ ฯลฯ");
      for (const [g, gname] of Object.entries(PRIO_GROUPS)) {
        if (g === "food" && P.eat === 0) continue;
        const row = el("div", "prow", `<span>${gname}</span>`), sg = el("div", "seg");
        [[PRIO_STOP, PRIO_STOP_NAME], ...PRIO_NAMES.map((nm, v) => [v, nm])].forEach(([v, nm]) => sg.appendChild(btn(nm, () => order({ type: "policy", nation: me, pk: g, pv: v }, again), { on: prioOf(nat, g) === v })));
        row.appendChild(sg); add(row);
      }
      sec("auto", "ให้ช่วยดูแล", "สร้างบ้านและไร่เอง: สร้างเพิ่มเมื่อบ้านหรืออาหารไม่พอ · ผู้ช่วยปกครอง AI ดูแลเมืองแทนคุณ: สร้างสิ่งจำเป็นตามลำดับ (เหมือง ตลาด หอคอยเมื่อถูกบุก โรงหมอเมื่อมีคนป่วย) ปรับแรงงานและภาษี ฝึกนักสู้ ขายของล้นคลัง และตุนเสบียงก่อนหน้าหนาว · แตะซ้ำเพื่อวนโหมด · กำแพงเมืองเอง: วางรั้วล้อมเมืองทีละช่วงเท่าที่หินพอ เว้นประตูตรงทางเดินและกลางทุกด้าน ถางป่าที่ขวางแนว เมืองโตแล้วขยายแนวให้ รั้วพังซ่อมเอง");
      grp([[`${ic("auto")}สร้างบ้าน·ไร่เอง: ${nat.autoBuild ? "เปิด" : "ปิด"}`, () => order({ type: "policy", nation: me, autoBuild: !nat.autoBuild }, again), nat.autoBuild], wallBtn(nat, again), roadBtn(nat, again),
        [`${ic("auto")}ผู้ช่วย AI: ${AI_MODES[aiMode(nat)]}`, () => order({ type: "policy", nation: me, ai: (aiMode(nat) + 1) % 3 }, again), aiMode(nat) > 0]]);
    } else {
      sec("build", "สร้าง", "กด สร้าง แล้วแตะช่องว่างในเขตแดน (เส้นสีรอบเมือง) ชาวบ้านจะมาสร้างเอง · เลขสีทองมุมซ้ายคือจำนวนที่มีแล้ว · บางอย่างต้องค้นคว้าวิทยาการก่อน");
      const locked = [];
      const card = (kind, d, lock) => {
        const mine = sim.buildings.filter(b => b.nation === me && b.kind === kind && b.type !== "gone"), own = mine.length, cost = { wood: d.wood, stone: d.stone || 0, gold: d.gold || 0 }, why = lock || lack(cost), ok = "b" + kind;
        const desc = kind === "camp" ? `ผลิต${P.unit.name} เก็บได้ ${P.unit.cap} หน่วยต่อหลัง` : kind === "house" ? `รองรับประชากรเพิ่ม ${CFG.HOUSE_CAP + (P.hive || 0)} คน` : d.desc;
        const c = el("div", "bcard" + (lock ? " locked" : "") + (infoOpen.has(ok) ? " open" : ""), `<img class="pic" src="${thumb(kind)}" alt=""><b>${bname(kind)}</b>${own ? `<em title="มีแล้ว">${own}</em>` : ""}<p>${desc}${UPGRADABLE[kind] ? `<br>ต่อขั้น: ${UPTEXT[kind]} (สูงสุด 3 ขั้น)` : ""}</p>${bstat(kind, mine)}<div class="cost">${costChips(cost)}</div>`);
        c.dataset.kind = kind;
        c.appendChild(btn("?", () => toggle(ok, c.classList.toggle("open")), { cls: "q", tip: "รายละเอียด" }));
        c.appendChild(btn(`${why ? "" : ic("build")}สร้าง`, () => setMode({ type: "build", kind }), { cls: "go", off: why }));
        { const sh = shortfall(nat, cost), tot = buyTotal(nat, cost);         // ไม้/หินไม่พอ: ซื้อส่วนที่ขาดด้วยทองแล้ววาง
          if (!lock && why && sh.gold) c.appendChild(btn(`${ic("gold")}ซื้อส่วนที่ขาด ${sh.gold} ทอง แล้วสร้าง`, () => setMode({ type: "build", kind, buy: true }), { cls: "up", off: nat.gold < tot && `ทองไม่พอ ต้องใช้รวม ${tot}`, tip: `ซื้อ${sh.wood ? ` ไม้ ${sh.wood}` : ""}${sh.stone ? ` หิน ${sh.stone}` : ""} จากพ่อค้า` })); }
        { const f = bflag(nat, kind), can = wishable(kind), next = f === 0 ? (can ? 1 : -1) : f === 1 ? -1 : 0;     // ธงระบบสร้างเอง: ปกติ → สั่งสร้าง → ห้ามสร้างเอง → ปกติ
          const lab = f === 1 ? `${ic("auto")}สั่งสร้างแล้ว (รอคิว)` : f === -1 ? `${ic("lock")}ห้ามระบบสร้างเอง` : `${ic("auto")}ระบบสร้างเอง: ปกติ`;
          c.appendChild(btn(lab, () => order({ type: "policy", nation: me, bkind: kind, bflag: next }, r => { if (!r.ok) return say("")(r); toast(next === 1 ? `สั่งสร้าง${bname(kind)}แล้ว ชาวบ้านจะวางไซต์ให้ทันทีที่ของพอ${nat.autoBuild ? "" : " (ต้องเปิด \"สร้างบ้าน·ไร่เอง\" ที่หน้างานด้วย)"}` : next === -1 ? `ระบบจะไม่สร้าง${bname(kind)}เอง (ยังกดสร้างเองได้)` : `${bname(kind)}: ระบบสร้างเองตามปกติ`); again(); }), { cls: "bf" + (f ? " on" : ""), tip: "แตะเพื่อเปลี่ยน: ปกติ → สั่งสร้าง 1 หลัง → ห้ามระบบสร้างเอง" })); }
        return c;
      };
      const seen = new Set(), groups = [...BGROUPS, ["อื่น ๆ", Object.keys(BUILD)]];
      for (const [title, kinds] of groups) {
        let g = null;
        for (const kind of kinds) {
          const d = BUILD[kind]; if (!d || seen.has(kind)) continue; seen.add(kind);
          if ((kind === "farm" || kind === "bakery") && P.eat === 0) continue;             // เผ่าที่ไม่กินอาหารไม่ต้องมีไร่
          const lock = d.rank && rk < d.rank ? `ต้องยศ${RULER[d.rank].name}` : d.tech && !knows(nat, d.tech) ? `ต้องวิจัย${TECH[d.tech].name}` : "";
          if (lock) { locked.push([kind, d, lock]); continue; }
          if (!g) { add(el("div", "bgroup", title)); g = add(el("div", "grid")); }
          g.appendChild(card(kind, d, ""));
        }
      }
      add(el("div", "bgroup", "วางผังเมือง"));
      const grid = add(el("div", "grid"));
      { const c = el("div", "bcard" + (infoOpen.has("broad") ? " open" : ""), `<img class="pic" src="${iconURL("road")}" alt=""><b>ถนนและสะพาน</b><p>คนเดินบนถนนเร็วขึ้น 50% และเส้นทางการค้าที่มีถนนเชื่อมได้ทองมากขึ้น · แตะจุดเริ่มแล้วแตะจุดปลาย ช่วงละไม่เกิน 40 ช่อง · ถนน 2 ช่องใช้ไม้ 1 หิน 1 · สะพานข้ามน้ำช่องละไม้ 4 หิน 2 (ช่วงละไม่เกิน 8 ช่อง) · ทางที่ชาวบ้านเดินผ่านทุกวันจะสึกเป็นทางดินเอง (เร็วขึ้น 20%) ทางที่ไม่มีใครเดิน 6 วันหญ้าจะขึ้นกลบ</p><div class="cost">${costChips({ wood: 1, stone: 1 })}${tchip("ต่อ 2 ช่อง")}</div>`);
        c.appendChild(btn("?", () => toggle("broad", c.classList.toggle("open")), { cls: "q", tip: "รายละเอียด" })); c.appendChild(btn(`${ic("road")}วางถนน`, () => setMode({ type: "road" }), { cls: "go" })); grid.appendChild(c); }
      { const full = nat.zoneFull && sim.t - nat.zoneFull < 1440 * 2, ffull = nat.farmFull && sim.t - nat.farmFull < 1440 * 2, cnt = [1, 2, 3].map(z => `${ZONES[z].name} ${zoneCount(nat, z)} ช่อง`).join(" · ");
        const c = el("div", "bcard" + (infoOpen.has("bzone") ? " open" : ""), `<img class="pic" src="${iconURL("build")}" alt=""><b>ผังเขต</b><p>ทาสีเขตบนแผนที่ แล้วช่างจะสร้างเองเฉพาะในเขต: ${[1, 2, 3].map(z => `<span style="color:${ZONES[z].color}">■</span> ${ZONES[z].name} (${ZONES[z].desc})`).join(" · ")} · ยังไม่ทาเขตชนิดไหน ช่างก็สร้างแบบเดิมรอบเมืองหลวง · แตะมุมหนึ่งแล้วแตะมุมตรงข้าม ครั้งละไม่เกิน ${ZONE_SIDE}×${ZONE_SIDE} ช่อง ทาได้เฉพาะในเขตแดน</p><div class="cost">${tchip(cnt)}${full ? tchip("⚠ เขตบ้านเต็ม ทาเพิ่มให้เมืองโตต่อ") : ""}${ffull ? tchip("⚠ เขตไร่เต็ม ทาเพิ่มให้ปลูกต่อ") : ""}</div>`);
        c.appendChild(btn("?", () => toggle("bzone", c.classList.toggle("open")), { cls: "q", tip: "รายละเอียด" }));
        for (const z of [1, 2, 3]) c.appendChild(btn(`ทา${ZONES[z].name}`, () => setMode({ type: "zone", z }), { cls: "go" }));
        c.appendChild(btn("ลบเขต", () => setMode({ type: "zone", z: 0 }))); grid.appendChild(c); }
      if (locked.length) {
        const open = infoOpen.has("city-locked");
        add(el("div", "more")).appendChild(btn(`${ic("lock")}${open ? "ซ่อนที่ยังล็อก" : `ยังล็อกอยู่ ${locked.length} อย่าง · แตะดู`}`, () => { toggle("city-locked", !open); again(); }, { on: open }));
        if (open) { const g2 = add(el("div", "grid")); for (const x of locked) g2.appendChild(card(...x)); }
      }
    }
  } else if (k === "people") {
    pills([["all", "ทั้งหมด"], ["hero", "นักสู้"], ["sad", "ไม่มีความสุข"], ["sick", "ป่วย"]]);
    const adult = p => ageYears(sim, p) >= CFG.ADULT_AGE;
    let list = sim.people.filter(p => p.alive && p.nation === me && !p.undead);
    const kids = list.filter(p => !adult(p)).length, homeless = list.filter(p => p.home < 0).length;
    sec("pop", `${list.length} คน`, "แตะหมุดเพื่อดูคนนั้นบนแผนที่ · สิงร่าง = เข้าไปควบคุมคนนั้นออกล่าสัตว์ประหลาดเอง · หน้ายิ้มคือความสุข ต่ำกว่า 45 คือไม่มีความสุข",
      `${tchip(`เด็ก ${kids}`)}${chip("home", homeless, "ไม่มีบ้าน", homeless ? "no" : "")}${chip("water", nat.dry || 0, "ขาดน้ำ", nat.dry ? "no" : "")}${chip("sick", nat.sickCount, "ป่วย", nat.sickCount ? "no" : "")}`);
    if (sub === "all") CU.cityMount(body, CU.requestsPanel(sim, nat, { ic, chip, tchip, meter }), me, { order, done: (r, t) => say(t)(r), look: (x, y) => { lookAt(x, y); closeSheet(); } });   // คำขอชาวเมือง (cityui.js)
    if (sub === "hero") list = list.filter(p => p.cls && adult(p)).sort((a, b) => (b.lvl || 0) - (a.lvl || 0));
    else if (sub === "sad") list = list.filter(p => p.mood < 45).sort((a, b) => a.mood - b.mood);
    else if (sub === "sick") list = list.filter(p => p.sick > sim.t);
    else list.sort((a, b) => (b.controlled ? 1 : 0) - (a.controlled ? 1 : 0) || (b.lvl || 0) - (a.lvl || 0));
    if (!list.length) empty("ไม่มีใครในกลุ่มนี้");
    for (const p of list.slice(0, 40)) {
      const flags = (p.sick > sim.t ? chip("sick", "ป่วย", "", "no") : "") + (p.thirst ? chip("water", "ขาดน้ำ", "", "no") : "") + (p.home < 0 ? chip("home", "ไม่มีบ้าน", "", "no") : "");
      const a = row(`<img class="face" src="${face(p)}" alt="">`, p.name, `${p.sex === "M" ? "ชาย" : "หญิง"} ${Math.floor(ageYears(sim, p))} ปี${p.cls && adult(p) ? ` · ${CLASSES[p.cls].name} ลว.${p.lvl}` : ""} · ${activity(p)}`, `<div class="cost">${chip(p.mood >= 45 ? "happy" : "sad", p.mood, "ความสุข")}${flags}</div>`);
      a.appendChild(btn(ic("ping", 20), () => { sel = { kind: "person", id: p.id }; lookAt(Math.floor(p.x), Math.floor(p.y)); closeSheet(); renderCard(true); }, { cls: "icon", tip: "ดูบนแผนที่" }));
      if (adult(p)) a.appendChild(btn(`${ic("possess")}สิงร่าง`, () => possess(p), { cls: "go" }));
    }
    if (list.length > 40) empty(`แสดง 40 จาก ${list.length} คน`);
  } else if (k === "army") {
    pills([["units", "หน่วย"], ["path", "สายสกิล"], ["front", "แนวหน้า"], ["lead", "แม่ทัพ"], ["siege", "การศึก"]]);
    const U = P.unit;
    if (sub === "siege") {
      const W = war2(sim), E = eng(nat), mv = Math.round(morale(nat)), hasS = sim.buildings.some(b => b.nation === me && b.type === "siege");
      sec("army", "ขวัญกำลังใจ", `พลังโจมตีของทหาร ×${(0.8 + 0.4 * mv / 100).toFixed(2)}${nat.noSupply ? " · ขาดเสบียง ×0.7" : ""} · ขวัญขึ้นเมื่อชนะ ลงเมื่อเสียคน ต่ำกว่า 15 ทหารถอนตัวเอง`, tchip(`${mv}/100 ${moraleName(mv)}`, mv < 30 ? "no" : ""));
      add(el("div", "", meter(mv, 100, mv < 30 ? "red" : "green")));
      note(nat.noSupply ? "bad" : "", `เสบียงกองทัพ · ทหารไกลบ้าน ${nat.farTroops || 0} คน`, `ทหารที่ออกศึกไกลเมืองหลวงเกิน ${SUPPLY_RANGE} ช่อง (และไกลเมืองรองเกิน 40) กินอาหารคนละ 1 ต่อวัน อาหารไม่พอ = ขาดเสบียง ขวัญตกวันละ 8 และทหารเริ่มล้มตาย${nat.blockade >= 0 ? ` · เมืองหลวงกำลังถูก${sim.nations[nat.blockade].name}ปิดล้อม เสียอาหารวันละ 12%` : " · ตั้งทหาร 5 คนขึ้นไปตีอยู่ในเขตเมืองหลวงศัตรู = ปิดล้อมให้อด"}`);
      sec("army", "เครื่องล้อมเมือง");
      for (const k in ENGINES) { const G = ENGINES[k], c = { gold: G.gold, wood: G.wood }, d = note(E[k] > 0 ? "good" : "", `${G.name} · เหลือ ${Math.ceil(E[k])} ครั้ง`, G.desc); d.insertAdjacentHTML("beforeend", `<div class="cost">${costChips(c)}</div>`); d.appendChild(btn("สร้าง", () => order({ type: "engine", nation: me, kind: k }, say(r => `ได้${r.name} ใช้ได้ ${Math.ceil(r.left)} ครั้ง`)), { cls: "go", off: G.need && !hasS ? "ต้องมีโรงยิงหิน" : lack(c) })); }
      const held = W.prisoners.filter(q => q.by === me), lost = W.prisoners.filter(q => q.from === me);
      sec("army", "เชลย", "นักสู้ที่กำลังจะตายในสนามรบมีโอกาส 35% ถูกจับเป็นแทน · ปล่อยตัวได้ความสัมพันธ์ +10 · เกลี้ยกล่อมได้เมื่อคุมครบ 3 วัน", `${tchip(`คุมไว้ ${held.length}`)}${tchip(`ถูกจับ ${lost.length}`, lost.length ? "no" : "")}`);
      if (!held.length && !lost.length) empty("ยังไม่มีเชลย");
      for (const q of lost) { const c = ransomCost(q), d = note("bad", `${q.name} · ${CLASSES[q.cls].name} เลเวล ${q.lvl}${q.champ ? " · แม่ทัพ" : ""}`, `ถูก${sim.nations[q.by].name}คุมตัว`); d.appendChild(btn(`ไถ่ตัว ${ic("gold")}${c}`, () => order({ type: "ransom", nation: me, id: q.id }, say(r => `${r.name}กลับบ้านแล้ว`)), { cls: "go", off: lack({ gold: c }) })); }
      for (const q of held) { const d = note("good", `${q.name} · ${CLASSES[q.cls].name} เลเวล ${q.lvl} · จาก${sim.nations[q.from].name}`, `รอค่าไถ่ ${ransomCost(q)} ทอง · คุมมาแล้ว ${Math.floor((sim.t - q.at) / CFG.DAY)} วัน`); const act1 = (a, t) => () => order({ type: "prisoner", nation: me, id: q.id, act: a }, say(t));
        d.appendChild(btn("ปล่อย", act1("free", "ปล่อยตัวแล้ว"), { tip: "ปล่อยตัว ความสัมพันธ์ +10" })); d.appendChild(btn(`เกลี้ยกล่อม ${ic("gold")}20`, act1("press", "เข้าร่วมกองทัพเราแล้ว"), { cls: "go", off: nat.gold < 20 ? "ทองไม่พอ" : sim.t - q.at < 3 * CFG.DAY ? "คุมให้ครบ 3 วัน" : "" })); d.appendChild(btn("ประหาร", act1("kill", "ประหารแล้ว"), { cls: "bad" })); }
    } else if (sub === "lead") {
      const S = saga(sim), ch = champsOf(sim, me), adultP = p => ageYears(sim, p) >= CFG.ADULT_AGE, yr = seasonYear(sim), C = S.cata, gate = sim.beasts.find(b => b.gate && !b.gone);
      sec("boss", "ภัยพิบัติปลายฤดูกาล", `ประตูอสูรจะเปิดกลางแผนที่ในปีที่ ${CATA_YEAR} ของฤดูกาล ฝูงอสูรจะบุกทุกประเทศทุก 2 วันจนกว่าจะมีคนทำลายประตู${C && !C.done ? ` · ระลอกถัดไปในอีก ${Math.max(1, Math.ceil((C.nextAt - sim.t) / 60))} ชม.` : ""}`, chip("glory", nat.cataPts || 0, "เกียรติยศจากภัยพิบัติของเรา"));
      note(C && !C.done ? "bad" : C ? "good" : "", C ? (C.done ? "ประตูอสูรถูกทำลายแล้ว โลกรอดพ้น" : `ประตูอสูรเปิดอยู่ · พลังชีวิต ${gate ? Math.ceil(gate.hp / gate.max * 100) : 0}% · ระลอกที่ ${C.wave}`) : `ประตูอสูรเปิดปีที่ ${CATA_YEAR} (ตอนนี้ปีที่ ${yr})`, "");
      if (gate) grp([[`${ic("ping")}ไปดูประตูอสูร`, () => { lookAt(Math.floor(gate.x), Math.floor(gate.y)); closeSheet(); }], [`${ic("army")}${gate.aid[me] ? "เรียกหน่วยพิเศษกลับ" : "ส่งหน่วยพิเศษไปช่วยตี"}`, () => order({ type: "bossAid", nation: me }, say(r => (r.on ? "ส่งหน่วยพิเศษไปแล้ว" : "เรียกกลับแล้ว"))), !!gate.aid[me]]]);
      sec("army", `แม่ทัพ ${ch.length}/${champLimit(nat)}`, `แต่งตั้งนักสู้เป็นแม่ทัพ (${CHAMP_COST} ทอง): เลือกสกิลติดตัว 1 อย่าง พลังชีวิต 2.5 เท่า โจมตี 2 เท่า นักสู้ในระยะ 6 ช่องตีแรงขึ้น 25% ป้องกันเมืองนับ 3 เท่า · มีกองประจำตัว 6 คนที่ตามทุกคำสั่งเดินและโจมตีไม่ว่าอยู่ที่ไหน · แม่ทัพตายแล้วเสียเลย`);
      for (const p of ch) { const sk = CHAMP_SKILLS[p.champ - 1] || CHAMP_SKILLS[0], bn = sim.people.filter(q => q.lead === p.id && q.alive).length, d = note("good", `${ic("army")}แม่ทัพ ${p.name} · ${CLASSES[p.cls].name} เลเวล ${p.lvl || 1}`, `พลังชีวิต ${Math.ceil(p.life === undefined ? lifeMax(p) : p.life)}/${lifeMax(p)} · กองประจำตัว ${bn}/6 คน · สกิล "${sk.name}": ${sk.desc}`); d.appendChild(look(Math.floor(p.x), Math.floor(p.y))); d.appendChild(btn("เกณฑ์กองใหม่", () => order({ type: "muster", nation: me, person: p.id }, say(r => `กองประจำตัวมี ${r.n} คน`)))); d.appendChild(btn("เลือกกองนี้", () => { squad = [p.id]; selMode = false; closeSheet(); lookAt(Math.floor(p.x), Math.floor(p.y)); squadBar(); toast("เลือกแม่ทัพแล้ว แตะพื้นเพื่อเดิน แตะศัตรูเพื่อโจมตี"); }, { cls: "go" })); }
      if (ch.length < champLimit(nat)) for (const p of sim.people.filter(p => p.alive && p.nation === me && p.cls && !p.champ && !p.undead && adultP(p)).sort((a, b) => (b.lvl || 1) - (a.lvl || 1)).slice(0, 4)) { const d = note("", `${p.name} · ${CLASSES[p.cls].name} เลเวล ${p.lvl || 1}`, ""); d.appendChild(btn(`แต่งตั้ง ${ic("gold")}${CHAMP_COST}`, () => choose(`เลือกสกิลติดตัวของแม่ทัพ ${p.name}`, "เลือกได้ครั้งเดียว เปลี่ยนภายหลังไม่ได้", CHAMP_SKILLS.map((k, i) => ({ html: `<b>${k.name}</b><span>${k.desc}</span>`, fn: () => order({ type: "champion", nation: me, person: p.id, skill: i }, say("แต่งตั้งแม่ทัพแล้ว")) })), () => {}), { cls: "go", off: lack({ gold: CHAMP_COST }) })); }
    } else
    if (sub === "front") {
      const F = frontier(sim), rk = rulerRank(nat), towns = sim.buildings.filter(b => b.nation === me && b.kind === "town" && b.type !== "gone").length, see = (x, y) => look(x, y);
      const dist = (x, y) => Math.round(Math.hypot(x - nat.cx, y - nat.cy));
      { const T = threat(sim); sec("boss", `ระดับภัย ${T}`, `เพิ่มปีละ 1 ตลอดฤดูกาล สัตว์ประหลาดทุกชนิดแกร่งขึ้นตาม (ฝูงบุกเมืองตอนนี้เลเวล ${Math.min(24, 1 + Math.floor(T / 2))}) ของที่ตกและประสบการณ์ก็มากขึ้น · สงครามตรง: กด "เลือกหน่วย" ลากคลุมคนของเรา แล้วแตะคน อาคาร หรือสัตว์ประหลาดของฝ่ายอื่นเพื่อสั่งโจมตี · นักสู้ตีแรงตามเลเวล ชาวบ้านตีเบา · หอคอยศัตรูยิงคนที่บุกเข้าไป · ดักปล้นคาราวานได้โดยให้นักสู้ยืนรอบนเส้นทาง`); }
      sec("army", "จุดยุทธศาสตร์", `7 จุดกลางแผนที่ · ส่งคนไปยืนเฝ้า (ปุ่ม "สั่งทหาร" แล้วแตะจุด เลือกไปเฝ้า · เดิม: สั่งเดิน) ฝ่ายที่มีกำลังมากกว่าจะยึดได้ นักสู้นับ 2 กองทัพนับ 4 · ถือไว้ได้ของทุกวันและเกียรติยศ +15`);
      for (const pt of F.points) { const o = pt.owner >= 0 ? sim.nations[pt.owner] : null, K = POINT_KINDS[pt.kind];
        const d = note(pt.owner === me ? "good" : "", `${ic(pt.kind)}${K.name} · ${explored(pt.x, pt.y) ? (o ? `<i style="background:${o.color}"></i> ${o.name}` : "ยังไม่มีเจ้าของ") : "ยังไม่ได้สำรวจ"}`, `ให้${ic(pt.kind)}${K.amt} ต่อวัน · ห่าง ${dist(pt.x, pt.y)} ช่อง${pt.v > 0 && pt.by >= 0 && explored(pt.x, pt.y) ? ` · ${sim.nations[pt.by].name}กำลังยึด ${Math.round(pt.v)}%` : ""}`); d.appendChild(see(pt.x, pt.y)); }
      { const P = peril(sim), day = Math.floor((sim.t - sim.realm.t0) / CFG.DAY), ps = pillars(sim).length;
        sec("boss", "ภัยของโลก", `เกตแตกแล้วฝูงบุกประเทศที่ใกล้สุด · เกตแรงค์ E–S: เลเวลมอนสุ่มต่อเกต เข้าได้เมื่อผู้กล้าเลเวลถึง`, chip("boss", P.gates.length, "เกตเปิดอยู่"));
        for (const g of P.gates) { const f = gFace(g), d = note("bad", `${gNm(g)} · มอนเลเวล ${gateLvl(f)} · ${gateMobs(f)} ตัว · ผู้กล้าเลเวล ${gateNeed(f)}+${gateBoss(g) !== "dgboss" ? ` · บอส ${MONSTERS[gateBoss(g)].name}` : ""}`, `แตกในอีก ${Math.max(1, Math.ceil((g.until - sim.t) / 60))} ชม. · ห่าง ${dist(g.x, g.y)} ช่อง · เคลียร์ได้ทอง ${gateGold(f)} แก่นดันเจี้ยน ${gateEss(f)} แต้มสมาคม ${gateRep(f)}${f.red ? " · เกตแดง: ออกไม่ได้จนกว่าจะล้มบอส" : ""}`); d.appendChild(see(g.x, g.y)); }
        note(P.curse > 0 ? "bad" : "", `แผ่นดินต้องสาป: ${P.curse > 0 ? `ลึก ${Math.round(P.curse)} ช่องจากขอบ` : `เริ่มวันที่ ${CURSE_START} (ตอนนี้วันที่ ${day})`}`, `ลามวันละ 0.6 ช่อง เสาชำระทุกต้นในโลกชะลอ 0.1 (ตอนนี้ ${ps} ต้น ครบ 6 หยุด มากกว่านั้นถอย) · สิ่งก่อสร้างในเขตสาปทำให้ราษฎรทุกข์และอาหารเน่า${nat.cursedB ? ` · ของเราโดนอยู่ ${nat.cursedB} แห่ง` : ""} · สัตว์ประหลาดในเขตสาปแกร่งกว่าปกติ`);
        if (nat.plague > sim.t || nat.quar) { const d = note("bad", `โรคระบาด${nat.plague > sim.t ? ` · ติดเชื้อ ${nat.plgN || 0} คน (ป่วย ${nat.sickCount || 0}) · คาดว่าอีก ${Math.ceil((nat.plague - sim.t) / CFG.DAY)} วัน` : "สงบแล้ว"}${nat.quar ? " · กำลังกักโรค" : ""}`, "ติดต่อจากคนใกล้ตัว (บ้านเดียวกัน ที่ทำงาน ยืนใกล้กัน) ฟักเชื้อ 1–2 วัน ป่วย 3–5 วัน หายแล้วมีภูมิ 12 วัน · กักโรค: แพร่ในเมืองเหลือราว 1 ใน 3 คนตายลดครึ่งและไม่ติดข้ามแดน แต่เสียทองวันละ 0.3 ต่อคนและความสุขลดวันละ 2 · กระท่อมหมอขั้น 2 ขึ้นไปลดคนตายเพิ่มอีก"); d.appendChild(btn(nat.quar ? "เลิกกักโรค" : "สั่งกักโรค", () => order({ type: "quarantine", nation: me }, say(r => (r.on ? "เริ่มกักโรคแล้ว" : "เลิกกักโรคแล้ว"))), { on: !!nat.quar })); } }
      { const CV = civic(sim), trip = CV.trips.find(t => t.nation === me);
        sec("quest", "ซากโบราณ", "6 แห่ง · ส่งคณะสำรวจ (นักสู้ 3 คน ทอง 40 อาหาร 20) หรือเข้าร่างผู้กล้าไปบุกเองเพื่อของที่ดีกว่า · อาจพบของวิเศษ ตำราเวท หรือทรัพย์สิน · ซากฟื้นทุก 6 วัน", trip ? tchip(`คณะสำรวจกลับใน ${Math.max(1, Math.ceil((trip.back - sim.t) / 60))} ชม.`) : "");
        CV.ruins.forEach((r, i) => { const d = note(r.ready > sim.t ? "" : "good", `${r.name}${r.ready > sim.t ? ` · ฟื้นในอีก ${Math.ceil((r.ready - sim.t) / CFG.DAY)} วัน` : " · พร้อมสำรวจ"}`, explored(r.x, r.y) ? `ห่าง ${dist(r.x, r.y)} ช่อง` : "ยังไม่ได้สำรวจแผนที่ตรงนั้น"); d.appendChild(see(r.x, r.y)); d.appendChild(btn("ส่งคณะสำรวจ", () => order({ type: "expedition", nation: me, ruin: i }, say(x => `${x.names.join(" ")} ออกเดินทางแล้ว กลับใน ${x.hours} ชม. โอกาสสำเร็จ ${x.chance}%`)), { cls: "go", off: r.ready > sim.t ? "ยังไม่ฟื้น" : trip ? "คณะยังไม่กลับ" : lack({ gold: 40, food: 20 }) })); }); }
      sec("boss", "ดันเจี้ยน", `3 แห่ง แห่งละ ${DUNGEON_FLOORS} ชั้น · เข้าร่างแล้วเดินไปที่ปากถ้ำ กดปุ่ม "เข้าถ้ำ" ฝ่าสัตว์ประหลาดไปห้องในสุดเพื่อสู้ผู้เฝ้า ปราบได้ของถ้ำ 1 ชิ้น (แรงกว่าของคราฟ หาที่อื่นไม่ได้) หลายคนช่วยกันได้ รางวัลประเทศแบ่งตามความเสียหาย · แก่นดันเจี้ยนใช้ตีของขั้นเพชรขึ้นไป`, chip("path", nat.ess || 0, "แก่นดันเจี้ยน"));
      F.dungeons.forEach((dg, i) => { const g = sim.beasts.find(b => b.dg === i);
        const d = note("", `${ic("boss")}${dg.name} · ชั้น ${dg.floor}/${DUNGEON_FLOORS}`, `${g ? `ผู้เฝ้า ลว.${g.lvl} พลังชีวิต ${Math.ceil(g.hp)}/${g.max}` : `ชั้นถัดไปเปิดในอีก ${Math.max(1, Math.ceil((dg.readyAt - sim.t) / 60))} ชม.`} · ห่าง ${dist(dg.x, dg.y)} ช่อง`); d.appendChild(see(dg.x, dg.y)); });
      sec("city", `เมืองรอง ${towns}/${townLimit(rk)}`, `${townLimit(rk) ? "วางได้จากแท็บเมือง ห่างเมืองหลวง 30 ถึง 90 ช่อง" : `ต้องมียศ${RULER[2].name}ก่อน`} · หอคอยป้องกันและโรงเครื่องยิงหินสร้างได้จากแท็บเมืองเช่นกัน`);
      for (const b of sim.buildings) if (b.nation === me && b.town) { const tl = Math.round(townLoy(b)), d = note(tl < LOY.town.noTax ? "bad" : "good", `เมืองรอง${b.spec ? ` · เน้น${TOWN_SPECS[b.spec].name}` : " · ยังไม่เลือกการผลิต"} · ภักดี ${tl}`, `ห่าง ${dist(b.x, b.y)} ช่อง · ${townPays(b) ? "ภาษีวันละ 15" : `ไม่ส่งภาษี (ภักดีต่ำกว่า ${LOY.town.noTax}) ถึง 0 จะแยกตัว`}${b.spec ? ` · คาราวานขน${TOWN_SPECS[b.spec].name} ${TOWN_SPECS[b.spec].amt * lv(b)} กลับเมืองหลวงทุกวัน` : " · แตะตัวเมืองรองบนแผนที่เพื่อเลือกการผลิตเฉพาะทาง"} · ภักดีลดเมื่ออยู่ไกล ราษฎรไม่สุข ศัตรูประชิด เพิ่มเมื่อมีหอคอยใกล้ ๆ หรือส่งทองปลอบใจ`); d.insertAdjacentHTML("beforeend", meter(tl, 100, tl < LOY.town.noTax ? "red" : "green")); d.appendChild(see(b.x, b.y)); d.appendChild(btn(`${ic("gift")}ปลอบใจ ${LOY.town.gift}`, () => order({ type: "vGift", nation: me, building: b.id }, say(`ส่งทองปลอบใจแล้ว ภักดี +${LOY.town.giftLoy}`)), { off: tl >= 100 ? "ภักดีเต็ม" : lack({ gold: LOY.town.gift }) })); }
    } else
    if (sub === "path") {
      const L = plv(nat), full = L >= PATH_MAX, c1 = full ? 0 : pathCost(L + 1); let c10 = 0, n10 = 0; for (let i = L + 1; i <= Math.min(PATH_MAX, L + 10); i++) { c10 += pathCost(i); n10++; }
      const stat = Object.entries(PATH_UP[me]).map(([k, v]) => `${PATH_UP_TEXT[k]} +${v}%`).join(" · ");
      const node = i => (i % 10 === 0 ? `ขั้นใหญ่: ${MILE[i]()}` : i % 5 === 0 ? "เวลาพักสกิลทุกท่า −1.5%" : "พลังสกิลทุกท่า +0.4%") + ` · ${stat} · ร่างที่สิง +0.3%`;
      const MILE = { 10: () => `สกิล "${P.skills[0].name}" แรงขึ้น 10%`, 20: () => `สกิล "${P.skills[0].name}" พักสั้นลง 20%`, 30: () => "ร่างที่สิงฟื้นพลังนอกการต่อสู้เร็วสองเท่า", 40: () => `สกิล "${P.skills[1].name}" แรงขึ้น 10%`, 50: () => `สกิล "${P.skills[1].name}" พักสั้นลง 20%`,
        60: () => "ยาฟื้นพลังได้ 75% (จากเดิม 50%)", 70: () => `สกิล "${P.skills[2].name}" แรงขึ้น 10%`, 80: () => `สกิล "${P.skills[2].name}" พักสั้นลง 20%`, 90: () => "พลังชีวิตร่างที่สิง +15%", 100: () => "ทุกสกิลแรงขึ้นอีก 10% และพักสั้นลงอีก 10%" };
      sec("up", `สายสกิล ขั้น ${L}/${PATH_MAX}`, `ตอนนี้: พลังสกิล +${(L * 0.4).toFixed(1)}% · เวลาพักสกิล −${(Math.floor((L + 5) / 10) * 1.5).toFixed(1)}% · ${Object.entries(PATH_UP[me]).map(([k, v]) => `${PATH_UP_TEXT[k]} +${(L * v).toFixed(1)}%`).join(" · ")} · ร่างที่สิง +${(L * 0.3).toFixed(1)}% · ค่ายเก็บหน่วยเพิ่ม ${Math.floor(L / 10)} · แตะช่องเพื่อดูว่าขั้นนั้นให้อะไร ช่องใหญ่คือขั้นใหญ่ทุก 10 ขั้น (ได้ฉายาใหม่และค่ายเก็บหน่วยพิเศษเพิ่ม 1 ด้วย) · ติดตัวข้ามฤดูกาล`, tchip(PATH_TIERS[Math.floor(L / 10)]));
      const up = add(el("div", "nw good"));
      const tr = el("div", "ptrack"), info = el("p", "pinfo", full ? "ครบ 100 ขั้นแล้ว" : `ขั้นถัดไป (${L + 1}): ${node(L + 1)}`);
      for (let i = 1; i <= PATH_MAX; i++) { const c = el("button", (i <= L ? "got" : i === L + 1 ? "next" : "") + (i % 10 === 0 ? " mile" : ""), i % 10 === 0 ? String(i) : ""); c.onclick = () => { info.textContent = `ขั้น ${i}${i <= L ? " (ได้แล้ว)" : ` · ${pathCost(i)} ทอง`}: ${node(i)}`; }; tr.appendChild(c); }
      up.appendChild(tr); up.appendChild(info);
      const ug = el("div", "grp");
      ug.appendChild(btn(full ? "ครบ 100 ขั้นแล้ว" : `${ic("up")}ขึ้น 1 ขั้น · ${ic("gold")}${c1}`, () => order({ type: "pathUp", nation: me, n: 1 }, say(r => `สายสกิลขั้น ${r.lv} แล้ว`)), { cls: "up", off: full || lack({ gold: c1 }) }));
      if (!full) ug.appendChild(btn(`${ic("up")}ขึ้น ${n10} ขั้น · ${ic("gold")}${c10}`, () => order({ type: "pathUp", nation: me, n: 10 }, say(r => `ขึ้น ${r.n} ขั้น เป็นสายสกิลขั้น ${r.lv} แล้ว`)), { cls: "up", off: lack({ gold: c1 }) }));
      up.appendChild(ug);
      note("good", `เผ่า${P.race}`, P.passive); note("bad", "จุดอ่อน", P.weak);
      P.skills.forEach((sk, i) => note("", `${ic("skill")}สกิล ${i + 1} · ${sk.name}`, `${sk.desc} (พัก ${sk.cd} วินาที)`));
      if (P.noBirth) note("good", "ปลุกเงาเป็นประชากร", "เงามีลูกไม่ได้ สิงร่างออกไปล่าสัตว์ประหลาด แล้วใช้สกิล 1 ผูกเงาใกล้ซากที่เพิ่งล้ม เงาทุกตนที่ผูกสำเร็จจะกลับเมืองไปเป็นประชากร (ไม่จำกัดจำนวนต่อวัน)");
      note("", "สกิลอาชีพ", "ท่าที่ 4 มาจากอาชีพของร่างที่สิง เช่น นักดาบฟันหมุน นักเวทย์ระเบิด ผู้รักษาฟื้นพลัง");
      const nm = a => a.map(i => PATHS[i].race).join(" · ") || "ไม่มี";
      note("good", `ได้เปรียบ ${nm(beats(me))}`, "หน่วยพิเศษและการก่อเหตุแรงขึ้น 50%");
      note("bad", `เสียเปรียบ ${nm(PATHS.map((_, i) => i).filter(i => i !== me && beats(i).includes(me)))}`, "หน่วยพิเศษและการก่อเหตุอ่อนลงหนึ่งในสาม");
      note("", `${ic("curse")}ก่อเหตุ · ${P.curse.name}`, `${P.curse.desc} ใช้ได้ทุก 2 วันในเกม`);
    } else {
      const camps = sim.buildings.reduce((a, b) => a + (b.nation === me && b.type === "camp"), 0), rc = rankCounts(nat), away = sim.beasts.filter(b => b.from === me);
      const fighters = sim.people.filter(p => p.alive && p.nation === me && p.cls && ageYears(sim, p) >= CFG.ADULT_AGE).length;
      sec("troop", "กองกำลัง", `ผลิต${U.name}จาก${U.building} ทุก ${U.every / 60} ชม. · ค่าจ้าง ${Math.round(30 * U.power)} ทอง · ใช้งานได้ 4 หลังต่อเมือง (หลังที่เกินไม่ผลิต) · ค่าเลี้ยง ${P.id === "beast" ? "อาหาร 3" : `ทอง ${(2 * U.power).toFixed(1)}`} ต่อวันต่อหน่วย · อาวุธครบทุกหน่วยแรงขึ้น 30% · หน่วยที่ออกศึกและป้องกันเมืองสำเร็จได้ประสบการณ์รายหน่วย · ชาวบ้านมีอาชีพ ${fighters} คนออกสู้ตามอาชีพและเลเวล (ผู้รักษาช่วยลดคนตาย) พันธมิตรทางทหารส่งหน่วยพิเศษครึ่งหนึ่งมาช่วย`);
      { const a = row(`<img class="pic" src="${thumb("camp")}" alt="">`, U.name, `${U.building} ${camps} หลัง · ${RANKS.map((r, i) => (rc[i] ? `${r} ${rc[i]}` : "")).filter(Boolean).join(" · ") || "ยังไม่มีหน่วย"}`, `<div class="cost">${chip("troop", `${nat.troops}/${troopCap(sim, nat)}`, U.name)}${chip("arms", Math.floor(nat.arms), "อาวุธ")}${chip("people", fighters, "นักสู้")}</div>`);
        a.appendChild(btn(`${ic("build")}สร้างค่าย`, () => setMode({ type: "build", kind: "camp" }), { cls: "go", tip: `สร้าง${U.building}` })); }
      if (away.length) note("bad", `${ic("army")}กองทัพออกศึก ${away.length} หน่วย`, `กำลังตี${sim.nations[away[0].target].name} จะกลับเองเมื่อครบ 1 วัน`, () => { lookAt(Math.floor(away[0].x), Math.floor(away[0].y)); closeSheet(); });
      note(nat.hold < 60 ? "bad" : "", `${ic("hold")}เมืองหลวงมั่นคง ${Math.round(nat.hold)}/100`, "กองทัพศัตรูที่มาถึงเมืองหลวงจะบั่นค่านี้และทุบอาคาร หมดเมื่อไรตกเป็นเมืองขึ้น 8 วัน กำแพงช่วยรับความเสียหาย").insertAdjacentHTML("beforeend", meter(nat.hold, 100, nat.hold < 60 ? "red" : "green"));
      const wb = sim.beasts.find(b => b.world && b.dg === undefined && !b.gone);
      if (wb) {
        const d = note("bad", `${ic("boss")}${MONSTERS.wboss.name} ลว.${wb.lvl}`, `อยู่อีก ${Math.max(1, Math.ceil((wb.until - sim.t) / 60))} ชม. · เราทำความเสียหาย ${Math.round(wb.hit[me] || 0)} · สิงร่างไปสู้เองได้ รางวัลแบ่งตามความเสียหาย`);
        d.insertAdjacentHTML("beforeend", meter(wb.hp, wb.max, "red"));
        d.appendChild(look(Math.floor(wb.x), Math.floor(wb.y)));
        d.appendChild(btn(`${ic("troop")}${wb.aid[me] ? "เรียกหน่วยกลับ" : "ส่งหน่วยไปช่วยตี"}`, () => order({ type: "bossAid", nation: me }, say(r => (r.on ? "หน่วยพิเศษออกไปสู้บอสแล้ว" : "เรียกกลับแล้ว"))), { on: !!wb.aid[me] }));
        d.appendChild(btn(`${ic("people")}${ptyOf(wb, me) ? `ปาร์ตี้เรด ${ptyOf(wb, me).length}/${WB_PTY}` : "ปาร์ตี้เรด"}`, wbPartyMenu));
        const rk = raidUnits(wb); if (rk.length) note("", "อันดับความเสียหาย (ปาร์ตี้นับรวม)", rk.slice(0, 7).map((u, i) => `${i + 1}. ${unitName(u)} ${Math.round(u.d)}${i < 3 ? ` (อัญมณี ${3 - i})` : ""}`).join(" · "));
      } else if (sim.realm.bossWarn) { const W = sim.realm.bossWarn, d = note("good", `${ic("boss")}เรดบอสโลกใกล้มาถึง`, `ปรากฏในอีกราว ${Math.max(1, Math.ceil((sim.realm.bossAt - sim.t) / 60))} ชั่วโมงในเกม นัดเพื่อนมารอที่จุดเกิดได้`); d.appendChild(look(W.x, W.y));
      } else note("", `${ic("boss")}บอสโลกมาในอีก ${Math.max(1, Math.ceil((sim.realm.bossAt - sim.t) / 60))} ชม.`, "หลายประเทศช่วยกันปราบได้");
      { const d = note("", `${ic("world")}สำรวจแผนที่แล้ว ${(fog.count / (FOGN * FOGN) * 100).toFixed(1)}%`, "ที่ยังไม่ได้สำรวจจะมืด มองไม่เห็นประเทศอื่นและบอสโลก นักสู้มองไกลกว่าชาวบ้าน กองทัพที่ยกออกไปและร่างที่สิงก็เปิดแผนที่ได้");
        d.insertAdjacentHTML("beforeend", meter(fog.count, FOGN * FOGN));
        d.appendChild(btn(`${ic("move")}ส่งไปสำรวจ`, () => {
          const c = sim.people.filter(q => q.alive && q.nation === me && !q.controlled && !q.undead && ageYears(sim, q) >= CFG.ADULT_AGE).sort((x, y) => (y.cls ? 1 : 0) - (x.cls ? 1 : 0) || (y.lvl || 1) - (x.lvl || 1)).slice(0, 8);
          choose("ส่งใครไปสำรวจ", "เลือกคนแล้วแตะจุดหมายบนแผนที่ เขาจะเดินไปเองและเปิดแผนที่ตามทาง", c.map(q => ({ html: `<b>${q.name}</b><span>${q.cls ? `${CLASSES[q.cls].name} ลว.${q.lvl || 1} · มองไกล` : "ชาวบ้าน · มองใกล้"}</span>`, fn: () => setMode({ type: "move", person: q.id, scout: q.name }) })), () => {});
        }, { cls: "go" })); }
      const wait = nat.curseAt > sim.t ? Math.ceil((nat.curseAt - sim.t) / 60) : 0;
      sec("army", "เป้าหมาย", `ยกทัพ = ส่ง${U.name}ทั้งหมดไปตี กลับเองเมื่อครบ 1 วัน · ก่อเหตุ "${P.curse.name}": ${P.curse.desc} ใช้ได้ทุก 2 วันในเกม · ได้เปรียบ/เสียเปรียบดูจากสายของแต่ละประเทศ · ประเทศที่มีสัญญากันหรือผูกพันเมืองขึ้นโจมตีกันไม่ได้`);
      for (const o of sim.nations) { if (o.dormant || o.id === me) continue;
        const pal = allied(sim, me, o.id), bd = bound(sim, me, o.id), why = pal ? "มีสัญญากันอยู่" : bd ? "ผูกพันเมืองขึ้น" : "";
        const r = add(el("div", "ncard", `<i class="sw" style="background:${o.color}"></i><div class="mid"><b>${o.name}</b><small>${adv(o.id)}${pal ? ` · ${ic("pact", 14)}มีสัญญา` : ""}${bd ? ` · ${ic("vassal", 14)}${lordOf(sim, o.id) === me ? "เมืองขึ้นของเรา" : "เจ้าประเทศราช"}` : ""}</small></div><div class="cost">${chip("pop", o.pop, "ประชากร")}${chip("troop", o.troops, "หน่วยพิเศษ")}${chip("hold", Math.round(o.hold), "ความมั่นคงเมืองหลวง")}</div>`)), g = el("div", "btns");
        g.appendChild(btn(`${ic("army")}ยกทัพ ${nat.troops}`, () => order({ type: "attack", nation: me, target: o.id }, say(`ยกทัพไปตี${o.name}แล้ว`)), { cls: "bad", off: why || (away.length ? "ทัพยังไม่กลับ" : nat.troops < 1 ? "ยังไม่มีหน่วย" : "") }));
        g.appendChild(btn(`${ic("curse")}${P.curse.name}`, () => order({ type: "curse", nation: me, target: o.id }, say(`ก่อเหตุ "${P.curse.name}" ใส่${o.name}แล้ว`)), { off: why || (wait ? `รออีก ${wait} ชม.` : "") }));
        r.appendChild(g);
      }
    }
  } else if (k === "diplo") {
    for (const p of sim.proposals.filter(p => p[1] === me)) {
      const o = sim.nations[p[0]], lv = p[3] || 1, d = note("good", `${ic("envoy")}ทูตจาก${o.name}`, `เสนอ${KIND[lv]}`);
      d.appendChild(btn(`${ic("ok")}ตอบรับ`, () => order({ type: lv === 2 ? "ally" : "pact", nation: me, target: o.id }, say(lv === 2 ? "เป็นพันธมิตรกันแล้ว" : "สนธิสัญญามีผลแล้ว")), { cls: "go" }));
    }
    for (const o of offersTo(sim, me)) {
      const F = sim.nations[o[0]], tr = o[2] === "trade";
      const d = note(tr ? "good" : "bad", `${ic(tr ? "trade" : "gold")}${F.name}${tr ? "เสนอข้อตกลงการค้า" : `เรียกร้องทอง ${o[4]}`}`, tr ? `ทั้งสองฝ่ายได้ทองวันละ ${DIP.trade.gold} และสนิทขึ้นทุกวัน` : "ไม่จ่ายหรือไม่ตอบภายใน 1 วัน ความสัมพันธ์แย่ลง ประเทศที่ไม่พอใจอาจยกทัพมา");
      d.appendChild(btn(`${ic("ok")}${tr ? "ตกลง" : "ยอมจ่าย"}`, () => order({ type: "dipAnswer", nation: me, target: F.id, kind: o[2], yes: true }, say(tr ? "ทำข้อตกลงการค้าแล้ว" : "ส่งทองแล้ว")), { cls: "go" }));
      d.appendChild(btn(tr ? "ปฏิเสธ" : "ไม่จ่าย", () => order({ type: "dipAnswer", nation: me, target: F.id, kind: o[2], yes: false }, say("ตอบปฏิเสธแล้ว")), { cls: "bad" }));
    }
    { const vs = sim.nations.filter(o => !o.dormant && lordOf(sim, o.id) === me);
      if (vs.length) sec("vassal", `เมืองขึ้นของเรา ${vs.length}`, `ความภักดีขึ้นลงทุกวัน: ลดเพราะส่วยหนัก บารมีหรือทัพเราน้อยกว่า อยู่ไกล ราษฎรเขาไม่สุข เราถูกรุกราน · เพิ่มเพราะเวลา ของขวัญ ทหารประจำการ ศัตรูร่วม · ต่ำกว่า ${LOY.warn} เริ่มกระด้างกระเดื่อง ต่ำกว่า ${LOY.revolt} แข็งเมืองทันที · ตั้งแต่ ${LOY.stay} ตอนครบกำหนดสมัครใจอยู่ต่อ ${LOY.stayDays} วัน`);
      for (const v of vs) {
        const l = Math.round(loyOf(sim, v.id)), t = tribOf(sim, v.id), gr = garrOf(sim, v.id), f = loyWhy(sim, v.id).length ? loyWhy(sim, v.id) : loyFactors(sim, v, nat), net = f.reduce((a, x) => a + x[0], 0);
        const d = note(l < LOY.warn ? "bad" : "", `${ic("vassal")}${v.name} · ภักดี ${l} ${loyName(l)} (${net >= 0 ? "+" : ""}${net}/วัน)`, `${f.map(x => `${x[1]} ${x[0] > 0 ? "+" : ""}${x[0]}`).join(" · ")} · อีก ${Math.max(1, Math.ceil((sim.realm.lordUntil[v.id] - sim.t) / CFG.DAY))} วันครบกำหนด`);
        d.insertAdjacentHTML("beforeend", meter(l, 100, l < LOY.warn ? "red" : l >= LOY.stay ? "green" : ""));
        const g = el("div", "seg"); LOY.tribName.forEach((nm, i) => g.appendChild(btn(`ส่วย${nm} ${Math.round(LOY.trib[i] * 100)}%`, () => order({ type: "vTribute", nation: me, target: v.id, rate: i }, say(`ตั้งส่วย${nm}แล้ว`)), { on: t === i }))); d.appendChild(g);
        d.appendChild(btn(`${ic("gift")}ของขวัญ ${LOY.gift}`, () => order({ type: "vGift", nation: me, target: v.id }, say(`ส่งทองแล้ว ภักดี +${LOY.giftLoy}`)), { cls: "go", off: l >= 100 ? "ภักดีเต็ม" : lack({ gold: LOY.gift }) }));
        d.appendChild(btn(`${ic("troop")}ประจำการ ${gr}/${LOY.garrMax}`, () => order({ type: "vGarrison", nation: me, target: v.id, n: 1 }, say(`ส่งทหารไปประจำการแล้ว ภักดี +${LOY.garrLoy} ต่อวันต่อหน่วย`)), { off: gr >= LOY.garrMax ? "เต็ม" : nat.troops < 1 ? "ไม่มีหน่วย" : "" }));
        if (gr) d.appendChild(btn("เรียกกลับ 1", () => order({ type: "vGarrison", nation: me, target: v.id, n: -1 }, say("เรียกทหารกลับแล้ว"))));
      } }
    if (lordOf(sim, me) >= 0) {
      const L = sim.nations[lordOf(sim, me)], ml = Math.round(loyOf(sim, me)), d = note("bad", `${ic("vassal")}เราเป็นเมืองขึ้นของ${L.name}`, `ราษฎรภักดีต่อเจ้า ${ml} (${loyName(ml)}) ต่ำกว่า ${LOY.revolt} จะแข็งเมืองเอง · ส่วย${LOY.tribName[tribOf(sim, me)]} ${Math.round(LOY.trib[tribOf(sim, me)] * 100)}% ของภาษีทุกวัน อีก ${Math.max(1, Math.ceil((sim.realm.lordUntil[me] - sim.t) / CFG.DAY))} วันจึงเป็นอิสระเอง · กู้เอกราชใช้หน่วยพิเศษ 3 และทอง 100`);
      d.appendChild(btn(`${ic("army")}กู้เอกราช`, () => order({ type: "rebel", nation: me }, say("กู้เอกราชสำเร็จ")), { cls: "go", off: nat.troops < 3 ? "ต้องมีหน่วย 3" : lack({ gold: 100 }) }));
    }
    for (const e of sim.envoys.filter(e => e.from === me)) note("", `${ic("envoy")}ทูตกำลังไป${sim.nations[e.to].name}`, `เพื่อเสนอ${KIND[e.level]}`, () => { lookAt(Math.floor(e.x), Math.floor(e.y)); closeSheet(); });
    { const rp = repOf(sim, me); sec("diplo", "ประเทศอื่น", `สนธิสัญญาไม่รุกราน: โจมตีและก่อเหตุใส่กันไม่ได้ · พันธมิตรทางทหาร: ส่งหน่วยพิเศษมาช่วยป้องกันเมืองกัน · ข้อตกลงการค้า: ทองวันละ ${DIP.trade.gold} ทั้งสองฝ่าย · เรียกส่วย: ประเทศที่อ่อนกว่ามากยอมจ่าย ${Math.round(DIP.demand.share * 100)}% ของคลัง · ประณาม: ความสัมพันธ์ ${DIP.denounce.rel} ศัตรูของเขาชอบเรา พันธมิตรของเขาไม่พอใจ · ชื่อเสียง: ฉีกสัญญาเสีย ${DIP.breakRep} ทุกประเทศไม่ไว้ใจ ชื่อเสียงดีทำให้ข้อเสนอผ่านง่าย`, tchip(`ชื่อเสียง ${rp} ${repName(rp)}`, rp < 40 ? "no" : rp >= 60 ? "ok" : "")); }
    if (!sim.nations.some(o => !o.dormant && o.id !== me)) empty("ยังไม่มีประเทศอื่นเกิดขึ้นในโลกนี้");
    for (const o of sim.nations) { if (o.dormant || o.id === me) continue;
      const pal = allied(sim, me, o.id), lg = leagued(sim, me, o.id), rel = Math.round(relOf(sim, me, o.id)), sent = sim.envoys.some(e => e.from === me && e.to === o.id) || sim.proposals.some(p => p[0] === me && p[1] === o.id);
      const tdg = trading(sim, me, o.id), status = (lg ? `<span class="tag good">พันธมิตร</span>` : pal ? `<span class="tag good">สนธิสัญญา</span>` : `<span class="tag">ไม่มีสัญญา</span>`) + (tdg ? `<span class="tag good">ค้าขาย</span>` : "") + (denounced(sim, o.id, me) ? `<span class="tag bad">ประณามเรา</span>` : "");
      const r = add(el("div", "ncard", `<i class="sw" style="background:${o.color}"></i><div class="mid"><b>${o.name}</b><small>${PATHS[o.id].race} · ${ruler(o)}${lordOf(sim, o.id) === me ? ` · <span class="up2">เมืองขึ้นของเรา</span>` : lordOf(sim, o.id) >= 0 ? ` · เมืองขึ้นของ${sim.nations[lordOf(sim, o.id)].name}` : ""}</small></div>${status}<div class="cost">${chip("rel", `${rel > 0 ? "+" : ""}${rel} ${relName(rel)}`, "ความสัมพันธ์", rel < 0 ? "no" : rel >= 20 ? "ok" : "")}${chip("pop", o.pop, "ประชากร")}${chip("troop", o.troops, "หน่วยพิเศษ")}${chip("glory", o.glory, "เกียรติยศ")}</div>`)), g = el("div", "btns");
      if (!pal) g.appendChild(btn(`${ic("pact")}ขอสนธิสัญญา`, () => order({ type: "pact", nation: me, target: o.id }, say(x => (x.made ? "สนธิสัญญามีผลแล้ว" : "ทูตออกเดินทางแล้ว"))), { cls: "go", off: sent && "ส่งทูตแล้ว" }));
      else if (!lg) g.appendChild(btn(`${ic("ally")}ขอเป็นพันธมิตร`, () => order({ type: "ally", nation: me, target: o.id }, say(x => (x.made ? "เป็นพันธมิตรกันแล้ว" : "ทูตออกเดินทางแล้ว"))), { cls: "go", off: sent && "ส่งทูตแล้ว" }));
      g.appendChild(btn(`${ic("trade", 20)}<span>แลก</span>`, () => dealWizard(o, false), { cls: "ib", tip: "เสนอแลกเปลี่ยน" }));
      g.appendChild(btn(`${ic("gift", 20)}<span>ให้</span>`, () => dealWizard(o, true), { cls: "ib", tip: "ส่งบรรณาการ" }));
      g.appendChild(btn(`${ic("ping", 20)}<span>ดู</span>`, () => { closeSheet(); focusNation(o); }, { cls: "ib", tip: "ดูบนแผนที่" }));
      if (pal) g.appendChild(btn(`${ic("breakp", 20)}<span>ฉีก</span>`, () => order({ type: "pactBreak", nation: me, target: o.id }, say("ฉีกสนธิสัญญาแล้ว ทุกประเทศรับรู้")), { cls: "ib bad", tip: `ฉีกสัญญา (ชื่อเสียง −${lg ? DIP.allyBreakRep : DIP.breakRep})` }));
      r.appendChild(g);
      const why = whyOf(sim, me, o.id);
      if (why.length) r.insertAdjacentHTML("beforeend", `<small class="why">ที่มา: ${why.map(e => `${e[0]} ${e[1] > 0 ? "+" : ""}${Math.round(e[1])}`).join(" · ")}</small>`);
      const g2 = el("div", "btns");
      if (!tdg) g2.appendChild(btn(`${ic("trade")}ขอค้าขาย`, () => order({ type: "tradePact", nation: me, target: o.id }, say(x => (x.made ? "ทำข้อตกลงการค้าแล้ว" : "ส่งข้อเสนอการค้าแล้ว"))), { off: offerFrom(sim, me, o.id, "trade") ? "รอคำตอบ" : rel < DIP.trade.need ? "สัมพันธ์ติดลบ" : "" }));
      else g2.appendChild(btn(`${ic("trade")}เลิกค้า`, () => order({ type: "tradeEnd", nation: me, target: o.id }, say("ยกเลิกข้อตกลงการค้าแล้ว")), { cls: "bad" }));
      if (!lg && lordOf(sim, o.id) !== me) g2.appendChild(btn(`${ic("gold")}เรียกส่วย`, () => order({ type: "demand", nation: me, target: o.id }, say(x => (x.pending ? "ส่งคำเรียกร้องแล้ว รอคำตอบ" : x.paid ? `${o.name}ยอมจ่ายทอง ${x.gold}` : `${o.name}ไม่ยอมจ่าย`))), { cls: "bad", off: offerFrom(sim, me, o.id, "demand") ? "รอคำตอบ" : "" }));
      if (!pal) g2.appendChild(btn(`${ic("curse")}ประณาม`, () => order({ type: "denounce", nation: me, target: o.id }, say(`ประณาม${o.name}ต่อหน้าทุกประเทศแล้ว`)), { cls: "bad" }));
      r.appendChild(g2);
    }
  } else if (k === "policy") {
    pills([["rule", "บริหาร"], ["quest", "ระดับเมือง"], ["tech", "วิจัย"], ["court", "ขุนนาง"], ["civic", "กฎหมาย"], ["season", "ฤดูกาล"]]);
    if (sub === "rule") {
      const L = nat.ledger, net1 = Math.round(L.tax + L.upkeep);
      sec("gold", "คลัง", `เมื่อวาน: ภาษี +${Math.round(L.tax)} · รายจ่าย ${Math.round(L.upkeep)} · การค้า ${L.trade >= 0 ? "+" : ""}${Math.round(L.trade)} · ปล้น ${L.loot >= 0 ? "+" : ""}${Math.round(L.loot)}`, `${chip("gold", num(nat.gold), "ทองในคลัง")}${tchip(`${net1 >= 0 ? "+" : ""}${net1} ต่อวัน`, net1 < 0 ? "no" : "ok")}`);
      if (nat.broke) note("bad", `คลังถังแตก ${nat.broke} วัน`, "ทองไม่พอจ่ายค่าบำรุง: ความสุข -15 งานช้าลง 10% ระบบหยุดวางไซต์ใหม่เอง (ยกเว้นบ้านและบ่อน้ำ) หน่วยพิเศษหนีทัพวันละ 1 · ขึ้นภาษี ขายของ หรือฝากทองเข้าคลัง");
      sec(nat.happy >= 45 ? "happy" : "sad", `ความสุข ${nat.happy}`, `ความสุขสูง: งานเร็ว เด็กเกิดมาก · ต่ำกว่า 30: เสี่ยงกบฏ${nat.mood.length ? "" : " · ตอนนี้ไม่มีเรื่องเด่น"}`);
      add(el("div", "", meter(nat.happy, 100, nat.happy < 35 ? "red" : nat.happy >= 60 ? "green" : "")));
      { const goal = nat.moodGoal ?? nat.happy, d = goal - nat.happy;          // สูตรแยกองค์ประกอบ: ฐาน + ทุกเรื่อง = เป้าหมาย แล้วความสุขขยับเข้าหาวันละหนึ่งในสาม
        add(el("p", "pinfo", `เป้าหมาย <b>${goal}</b> = ฐาน ${MOOD_BASE} + เรื่องด้านล่าง (เรื่องรายคนคิดเฉลี่ยทั้งเมือง) · ความสุขขยับเข้าหาเป้าหมายวันละหนึ่งในสาม${Math.abs(d) >= 2 ? ` ตอนนี้กำลัง${d > 0 ? "เพิ่มขึ้น" : "ลดลง"}` : " ตอนนี้ใกล้เป้าแล้ว"}`));
        const ms = nat.mood.slice().sort((a, b) => b[0] - a[0]);
        if (ms.length) add(el("div", "cost", ms.map(m => tchip(`${m[1]} ${m[0] > 0 ? "+" : ""}${m[0]}`, m[0] > 0 ? "ok" : "no")).join(""))); }
      sec("tax", "ภาษี", "ภาษีสูง/ขูดรีด: ได้ทองมาก แต่งานช้าลง เด็กเกิดน้อย ราษฎรไม่พอใจ · ภาษีต่ำ/งดเก็บ: เด็กเกิดเร็วขึ้น ราษฎรพอใจ");
      seg(Object.entries(TAXES).map(([id, t]) => [`${t.name}<small>${t.rate} ทอง/คน · สุข ${t.mood > 0 ? "+" : ""}${t.mood}</small>`, () => order({ type: "tax", nation: me, tax: id }, again), nat.tax === id]));
      sec("people", "แรงงานเน้น");
      seg(Object.entries(POLICIES).map(([id, name]) => [name, () => order({ type: "policy", nation: me, policy: id }, again), nat.policy === id]));
      grp([[`${ic("auto")}สร้างบ้าน·ไร่เอง: ${nat.autoBuild ? "เปิด" : "ปิด"}`, () => order({ type: "policy", nation: me, autoBuild: !nat.autoBuild }, again), nat.autoBuild], wallBtn(nat, again), roadBtn(nat, again)]);
      sec("smith", "โรงตีเหล็กผลิต");
      seg(Object.entries(SMITH).map(([id, name]) => [name, () => order({ type: "smith", nation: me, mode: id }, again), nat.smith === id]));
      sec("gold", "ใช้ทอง", `ทองในกระเป๋าผู้ปกครองใช้ตอนเป็นผู้กล้า ทองในคลังใช้สร้างและบริหารเมือง (1 ทองคลัง = ${BANK_K} ทองกระเป๋า) · งานฉลองทำให้ทั้งเมืองมีความสุข 1 วัน`, chip("bag", act.bag.gold, "ทองในกระเป๋า"));
      const move = (type, amt) => () => {
        if (amt < 1) return toast(type === "deposit" ? `ทองกระเป๋าไม่ถึง ${BANK_K} ลงเกตขุดหินมานามาขายก่อน` : "คลังไม่มีทอง", "bad");
        if (type === "deposit") act.bag.gold -= amt * BANK_K;
        order({ type, nation: me, amt }, r => { if (type === "deposit") act.bag.gold += (amt - (r.ok ? r.amt : 0)) * BANK_K; else if (r.ok) act.bag.gold += r.amt * BANK_K; toast(r.ok ? (type === "deposit" ? `ฝาก ${nf(r.amt * BANK_K)} ทองกระเป๋า เข้าคลัง +${nf(r.amt)}` : `ถอนจากคลัง ${nf(r.amt)} ได้ทองกระเป๋า ${nf(r.amt * BANK_K)}`) : r.error, r.ok ? "good" : "bad"); if (r.ok) sfx("coin"); saveBag(); again(); });
      };
      grp([[`${ic("feast")}จัดงานฉลอง ${ic("gold")}${feastCost(nat)}`, () => order({ type: "feast", nation: me }, say("ทั้งเมืองฉลองกัน")), undefined, feastWait(sim, nat) > 0 ? `จัดได้อีกใน ${waitText(feastWait(sim, nat))}` : lack({ gold: feastCost(nat) }), "up"],
        ...[1, 0.5, 0.1].map(k => { const n = Math.floor(act.bag.gold * k / BANK_K); return [`${ic("dep")}ฝาก ${k === 1 ? "ทั้งหมด" : k === 0.5 ? "ครึ่งหนึ่ง" : "10%"} (คลัง +${nf(n)})`, move("deposit", n), undefined, undefined, k === 1 ? "go" : undefined]; }),
        ...[50, 500, 0].map(k => { const n = k ? Math.min(k, Math.floor(nat.gold)) : Math.floor(nat.gold); return [`${ic("wd")}ถอน ${k ? nf(k) : "ทั้งหมด"} (กระเป๋า +${nf(n * BANK_K)})`, move("withdraw", n)]; })]);
      note("", `ทองกระเป๋า ${BANK_K} = ทองคลัง 1 ทั้งฝากและถอน`, "ฝากถอนได้ไม่จำกัด · คลังไม่รั่วแล้ว");
    } else if (sub === "civic") {
      const Ls = nat.laws || {}, wait = (nat.lawAt || 0) > sim.t ? Math.ceil((nat.lawAt - sim.t) / 60) : 0;
      sec("policy", `กฎหมาย ${Object.keys(Ls).length}/${LAW_MAX}`, "เปลี่ยนกฎหมายแล้วต้องรอ 2 วันจึงเปลี่ยนได้อีก", wait ? tchip(`เปลี่ยนได้ใน ${wait} ชม.`) : "");
      for (const k2 in LAWS) { const d = note(Ls[k2] ? "good" : "", `${LAWS[k2].name}${Ls[k2] ? " · ใช้อยู่" : ""}`, LAWS[k2].desc); d.appendChild(btn(Ls[k2] ? "ยกเลิก" : "ประกาศใช้", () => order({ type: "law", nation: me, law: k2 }, say(r => (r.on ? "ประกาศใช้แล้ว" : "ยกเลิกแล้ว"))), { cls: Ls[k2] ? "" : "go", off: wait > 0 ? `รออีก ${wait} ชม.` : !Ls[k2] && Object.keys(Ls).length >= LAW_MAX ? "ใช้ครบแล้ว" : "" })); }
      sec("trade", "ของฟุ่มเฟือย", `ราษฎรใช้ชนิดละ ${Math.max(1, Math.ceil(nat.pop / 20))} ต่อวัน ความสุข +1 ต่อชนิดที่มีพอ · ส่วนเกินขายเองได้ หรือขายผ่านเส้นทางการค้าได้ราคา 1.5 เท่า`, tchip(`มีพอ ${nat.lux || 0}/3`));
      for (const k2 in LUX) { const have = Math.floor(nat[k2] || 0), d = note(have ? "good" : "", `${LUX[k2].name} ${have}`, `${k2 === "cloth" ? "คอกสัตว์ → โรงช่าง (ผ้า)" : k2 === "wine" ? "อาหาร → โรงช่าง (ไวน์)" : "เหมืองเหล็กขั้น 2 (อัญมณี) → โรงช่าง (เครื่องประดับ)"} · ราคา ${LUX[k2].price} ทอง`); d.appendChild(btn("ขายทั้งหมด", () => order({ type: "sellLux", nation: me, good: k2, n: have }, say(r => `ขายได้ ${r.gold} ทอง`)), { cls: "go", off: !have && "ยังไม่มีของ" })); }
      sec("glory", `ของวิเศษโบราณ ${(nat.relics || []).length}/${Object.keys(RELICS).length}`, "ทั้งโลกมีอย่างละชิ้นเดียว ได้จากซากโบราณ (แท็บกองทัพ หน้าแนวหน้า)");
      for (const k2 of nat.relics || []) note("good", RELICS[k2].name, RELICS[k2].desc);
    } else if (sub === "quest") {                     // ระดับเมือง 5 ขั้น (cityui.js)
      CU.cityMount(body, CU.cityLevelPanel(sim, nat, { ic, chip, tchip, meter }), me, { order, done: (r, t) => say(t)(r), look: (x, y) => { lookAt(x, y); closeSheet(); }, go: to => openTab(...to.split(":")) });
    } else if (sub === "tech") {
      const labs = sim.buildings.reduce((a, b) => a + (b.nation === me && b.type === "academy"), 0);
      sec("tech", "วิทยาการ", labs ? `สำนักปราชญ์ ${labs} หลัง ได้แต้มเฉพาะชั่วโมงที่มีคนประจำ (2 แต้มต่อชั่วโมง)` : `ยังไม่มีสำนักปราชญ์ สร้างที่แท็บ "เมือง" ก่อนจึงเริ่มค้นคว้าได้`, chip("tech", Math.floor(nat.rp), "แต้มวิจัย"));
      if (!labs) note("bad", "ยังไม่มีสำนักปราชญ์", "สร้างที่แท็บเมืองก่อนจึงเริ่มค้นคว้าได้").appendChild(btn(`${ic("build")}ไปสร้าง`, () => openTab("city", "new"), { cls: "go" }));
      for (const [id, t] of Object.entries(TECH)) {
        const known = nat.tech[id], cur = nat.study === id;
        const d = note(known ? "good" : "", `${ic(known ? "ok" : "tech")}${t.name}`, t.desc);
        if (cur) d.insertAdjacentHTML("beforeend", `${meter(nat.rp, t.cost)}<div class="cost">${tchip(`กำลังค้นคว้า ${Math.min(100, Math.floor(nat.rp / t.cost * 100))}%`, "ok")}</div>`);
        else if (!known) { d.insertAdjacentHTML("beforeend", `<div class="cost">${chip("tech", t.cost, "แต้มวิจัย")}</div>`); d.appendChild(btn("ค้นคว้า", () => order({ type: "study", nation: me, tech: id }, again), { cls: "go" })); }
      }
    } else if (sub === "court") {
      sec("office", "ขุนนาง", "แต่งตั้งขุนนางจากประชากร ยิ่งเลเวลสูงยิ่งช่วยมาก · เงินเดือนคนละ 3 ทองต่อวัน · ความสุขต่ำกว่า 30 อาจทรยศ");
      for (const [post, O] of Object.entries(OFFICES)) {
        const p = sim.people.find(q => q.id === nat.office[post] && q.alive);
        const a = p ? row(`<img class="face" src="${face(p)}" alt="">`, `${O.name} · ${p.name}`, `${O.desc} ${Math.round((office(nat, post) - 1) * 100)}%`, `<div class="cost">${p.cls ? tchip(`${CLASSES[p.cls].name} ลว.${p.lvl || 1}`) : ""}${tchip(TRAITS[p.trait].name)}${chip(p.mood >= 45 ? "happy" : "sad", p.mood, "ความสุข", p.mood < 30 ? "no" : "")}</div>`)
          : row(`<img class="face" src="${thumb("house")}" alt="" style="opacity:.3">`, O.name, O.desc, `<div class="cost">${tchip("ตำแหน่งว่าง", "no")}</div>`);
        a.appendChild(btn(`${ic("office")}${p ? "เปลี่ยน" : "แต่งตั้ง"}`, () => {
          const used = Object.values(nat.office), c = sim.people.filter(q => q.alive && q.nation === me && q.cls && !q.undead && !used.includes(q.id) && ageYears(sim, q) >= 16).sort((x, y) => (y.lvl || 1) - (x.lvl || 1)).slice(0, 12);
          choose(`แต่งตั้ง${O.name}`, O.desc, c.map(q => ({ html: `<b>${q.name}</b><span>${CLASSES[q.cls].name} ลว.${q.lvl || 1} · ${TRAITS[q.trait].name} · ความสุข ${q.mood}</span>`, fn: () => order({ type: "appoint", nation: me, post, person: q.id }, say(`แต่งตั้ง ${q.name} เป็น${O.name}แล้ว`)) })), () => {});
        }, { cls: p ? "" : "go" }));
        if (p) a.appendChild(btn("ปลด", () => order({ type: "appoint", nation: me, post, person: 0 }, again), { cls: "bad" }));
      }
    } else {
      const R = sim.realm, y = seasonYear(sim);
      sec("season", `ปีที่ ${y} ของแผ่นดิน`, `โลกนี้ไม่จบฤดูกาลและไม่เริ่มโลกใหม่ เมือง กองทัพ และของทุกอย่างอยู่ต่อไปเรื่อย ๆ · สร้างมหาวิหารเสร็จ หรือมีเมืองขึ้น ${VASSALS_TO_WIN} ประเทศพร้อมกัน จะได้จารึกชื่อลงทำเนียบผู้ยิ่งใหญ่`);
      sec("glory", "อันดับเกียรติยศ", "คิดใหม่ทุกวัน: ประชากร บารมี กองทัพ เมืองขึ้น วิทยาการ ระดับอาคาร");
      const wp = o => { const w = sim.buildings.find(b => b.nation === o.id && b.kind === "wonder" && b.type !== "gone"); return w ? tchip(`มหาวิหาร ${w.type === "site" ? Math.floor(w.progress / BUILD.wonder.work * 100) + "%" : "เสร็จ"}`, "ok") : ""; };
      [...sim.nations].sort((a, b) => b.glory - a.glory).forEach((o, i) => row(`<i class="sw" style="background:${o.color}"></i>`, `${i + 1}. ${o.name}${o.id === me ? " (เรา)" : ""}`, `${RULER[rulerRank(o)].name} · ขั้นสาย ${plv(o)} · เมืองขึ้น ${vassalsOf(sim, o.id)}`, `<div class="cost">${chip("glory", o.glory, "เกียรติยศ")}${wp(o)}</div>`));
      if (R.hall.length) { sec("crown", "ทำเนียบผู้ยิ่งใหญ่"); for (const h of [...R.hall].reverse()) note("", `ฤดูกาลที่ ${h.season}`, `${sim.nations[h.nation].name} — ${h.how}`); }
    }
  } else if (k === "trade") {
    { const L = nat.ledger || {}, sg = v => `${v > 0 ? "+" : ""}${Math.round(v || 0)}`, rows = [["food", "อาหาร"], ["wood", "ไม้"], ["stone", "หิน"], ["iron", "เหล็ก"], ["gold", "ทอง"], ["tools", "เครื่องมือ"], ["bread", "ขนมปัง"]];
      sec("gold", "ได้/ใช้ต่อวัน", "ตัวเลขต่อวันคิดจากของในคลังช่วงที่คุณเปิดเกมอยู่ (เปิดเกมไว้สักพักตัวเลขจะขึ้น) · ทองเมื่อวานแยกตามที่มาและที่ไป");
      add(el("div", "chips flow", `<b class="fl">${ic("gold", 18)}ทองเมื่อวาน</b>${tchip(`รายได้ ${sg(L.tax)}`)}${tchip(`ซื้อขาย ${sg(L.trade)}`)}${tchip(`ปล้น ${sg(L.loot)}`)}${tchip(`ค่าใช้จ่าย ${sg(L.upkeep)}`, (L.upkeep || 0) < 0 ? "no" : "")}`));
      const fl = add(el("div", "chips flow")); for (const [g, nm] of rows) { const r = flowRate(g); fl.insertAdjacentHTML("beforeend", chip(g, `${num(nat[g] || 0)} <small>${r === null ? "· รอข้อมูล" : `${r >= 0 ? "▲+" : "▼"}${Math.round(r)}/วัน`}</small>`, nm, r !== null && r < -1 ? "no" : "")); } }
    const mk = hasMarket(sim, nat);
    sec("trade", "ตลาด", `ซื้อขายกับตลาดกลาง ราคาขึ้นลงตามของในตลาด (▲ แพง ▼ ถูก) · ความจุคลังชนิดละ ${capacity(sim, nat)} เกินแล้วเน่า · อัตโนมัติ: แตะวนเลือก ขายเมื่อเกิน 100 → ขายเมื่อเกิน 200 → ซื้อให้ถึง 20 → ปิด`, `${chip("gold", num(nat.gold), "ทองในคลัง")}${tchip(`จุ ${capacity(sim, nat)}`)}`);
    if (!mk) note("bad", "ยังไม่มีตลาด", "สร้างตลาดก่อนจึงซื้อขายได้").appendChild(btn(`${ic("build")}สร้างตลาด`, () => setMode({ type: "build", kind: "market" }), { cls: "go" }));
    const mine = sim.offers.filter(o => o.from === me), inc = sim.offers.filter(o => o.from !== me && (o.to === -1 || o.to === me));
    for (const o of inc) note("good", `${sim.nations[o.from].name}เสนอ`, `ให้ ${dealName(o.give)} แลก ${dealName(o.want)}`).appendChild(btn(`${ic("ok")}รับ`, () => order({ type: "accept", nation: me, id: o.id }, say("ตกลงแล้ว คาราวานออกเดินทาง")), { cls: "go" }));
    for (const o of mine) note("", "ข้อเสนอของคุณ", `ให้ ${dealName(o.give)} แลก ${dealName(o.want)} ${o.to === -1 ? "(ทุกประเทศ)" : "→ " + sim.nations[o.to].name}`).appendChild(btn("ยกเลิก", () => order({ type: "cancel", nation: me, id: o.id }, again), { cls: "bad" }));
    for (const c of sim.caravans.filter(c => c.to === me)) note("", `${ic("caravan")}คาราวานกำลังมา`, `${dealName(c)} จาก${sim.nations[c.from].name}`, () => { lookAt(Math.floor(c.x), Math.floor(c.y)); closeSheet(); });
    for (const g of GOOD_IDS) {
      const G = GOODS[g], p = price(sim, g), a = nat.auto[g], hi = p > G.base * 1.15, lo = p < G.base * 0.87;
      const r = add(el("div", "grow", `<b>${ic(g, 20)}${G.name}</b>${chip(null, Math.floor(nat[g]), "มีอยู่")}${chip("gold", `${p.toFixed(1)}${hi ? "▲" : lo ? "▼" : ""}`, "ราคาตลาด", hi ? "up" : lo ? "dn" : "")}<div class="btns"></div>`));
      const deal = q => () => order({ type: "trade", nation: me, good: g, qty: q }, x => { toast(x.ok ? `${q > 0 ? "ซื้อ" : "ขาย"}${G.name} ${x.qty} ${q > 0 ? "จ่าย" : "ได้"} ${Math.abs(x.gold)} ทอง` : x.error, x.ok ? "good" : "bad"); if (x.ok) sfx("coin"); again(); });
      r.lastChild.appendChild(btn("ขาย 10", deal(-10), { off: !mk })); r.lastChild.appendChild(btn("ซื้อ 10", deal(10), { cls: "go", off: !mk }));
      const next = !a ? { sell: 100 } : a.sell === 100 ? { sell: 200 } : a.sell === 200 ? { buy: 20 } : {};
      r.lastChild.appendChild(btn(!a ? "อัตโนมัติ" : a.sell !== undefined ? `ขายเกิน ${a.sell}` : `ซื้อให้ถึง ${a.buy}`, () => order({ type: "auto", nation: me, good: g, ...next }, again), { off: !mk, on: a ? true : undefined }));
    }
    { const CV = civic(sim), mine = CV.routes.filter(r => r.a === me), inb = CV.routes.filter(r => r.b === me);
      sec("caravan", `เส้นทางการค้า ${mine.length}/${routeMax(sim, nat)}`, `เปิดเส้นละ 40 ทอง ได้ทองทุกวันตามระยะทาง ถนนเชื่อมถึงกันยิ่งได้มาก (สูงสุด 2 เท่า) · ทั้งสองเมืองมีท่าเรือ = ค้าทางเรือ ได้เต็ม 2 เท่าไม่ต้องมีถนนหรือตลาด และท่าเรือเพิ่มได้อีก 1 เส้น · ปลายทางได้ครึ่งหนึ่ง และขายของฟุ่มเฟือยส่วนเกินให้วันละ 3 ชิ้น${inb.length ? ` · ประเทศอื่นเปิดเส้นทางมาหาเรา ${inb.length} เส้น` : ""}`);
      for (const r of mine) { const o = sim.nations[r.b], d = note("good", `เส้นทาง${seaRoute(sim, nat, o) ? "ทางเรือ" : ""}ไป${o.name}`, `รายได้วันละ ${routeIncome(sim, nat, o)} ทอง${seaRoute(sim, nat, o) && !hasMerchant(sim, me) ? " · มีเรือสินค้าสักลำจะได้เต็ม (ต่อที่อู่ต่อเรือ)" : ""}`); d.appendChild(btn("ปิดเส้นทาง", () => order({ type: "routeEnd", nation: me, target: o.id }, say("ปิดเส้นทางแล้ว")), { cls: "bad" })); }
      if (mine.length < routeMax(sim, nat)) for (const o of sim.nations) if (!o.dormant && o.id !== me && !mine.some(r => r.b === o.id)) { const d = note("", `<i style="background:${o.color}"></i> ${seaRoute(sim, nat, o) ? "ทางเรือ" : ""}ไป${o.name} · ได้วันละ ${routeIncome(sim, nat, o)} ทอง`, ""); d.appendChild(btn(`เปิด ${ic("gold")}40`, () => order({ type: "route", nation: me, target: o.id }, say(r => `เปิดเส้นทาง${r.sea ? "ทางเรือ" : ""}แล้ว รายได้วันละ ${r.income} ทอง`)), { cls: "go", off: !mk && !seaRoute(sim, nat, o) ? "ต้องมีตลาด หรือท่าเรือทั้งสองเมือง" : lack({ gold: 40 }) })); } }
    { const C = corps(sim), mercs = sim.people.filter(p => p.alive && p.nation === me && p.merc);
      sec("bag", "ตลาดกลาง", `ตั้งขายของจากกระเป๋าให้ผู้เล่นทุกประเทศ เลือกได้ทั้งขายทันทีและเปิดประมูล จ่ายด้วยทองในคลัง ของที่ซื้อเข้ากระเป๋าผู้ปกครอง${mk ? "" : " · ต้องมีตลาดจึงตั้งขายได้ (ซื้อได้เลย)"}`, tchip(`${C.lots.length} ชิ้น`));
      if (!C.lots.length) empty("ยังไม่มีของวางขาย");
      for (const L of C.lots) { const need = L.bidder < 0 ? L.min : L.bid + Math.max(5, Math.ceil(L.bid * 0.1)), mineL = L.seller === me, top = L.bidder === me, d = note(top ? "good" : "", `${gearIc(L.item, 24)}<b style="color:${RARITY[L.item.q].color}">${L.item.name}</b> · ${mineL ? "ของเรา" : sim.nations[L.seller].name}`, `${itemText(L.item)} · ${L.buy ? `ซื้อทันที ${L.buy} ทอง · ` : ""}${L.bidder < 0 ? `ประมูลเริ่ม ${L.min} ทอง` : `ประมูลอยู่ที่ ${L.bid} ทอง โดย${sim.nations[L.bidder].name}`} · เหลือ ${Math.max(1, Math.ceil((L.end - sim.t) / 60))} ชม.`);
        if (mineL) d.appendChild(btn("ถอนของคืน", () => order({ type: "buyout", nation: me, lot: L.id }, say(r => `ถอน ${r.name} คืนแล้ว`)), { cls: "bad" }));
        else { if (L.buy) d.appendChild(btn(`ซื้อ ${ic("gold")}${L.buy}`, () => order({ type: "buyout", nation: me, lot: L.id }, say(r => `ซื้อ ${r.name} แล้ว ของเข้ากระเป๋า`)), { cls: "go", off: lack({ gold: L.buy }) })); if (!top && (!L.buy || need < L.buy)) d.appendChild(btn(`ประมูล ${need}`, () => order({ type: "bid", nation: me, lot: L.id, amt: need }, say(r => `ประมูลที่ ${r.amt} ทองแล้ว`)), { off: lack({ gold: need }) })); } }
      if (mk) grp([[`${ic("bag")}ตั้งขายของจากกระเป๋า (${act.bag.items.length} ชิ้น)`, () => { closeSheet(); sellPick(); }, undefined, !act.bag.items.length && "กระเป๋าว่าง", "go"]]);
      sec("army", "ทหารรับจ้าง", `คนละ ${MERC_COST} ทอง อยู่ ${MERC_DAYS} วัน เลเวลตามระดับภัย พร้อมกันได้ 6 คน`, tchip(`มี ${mercs.length}/6`));
      grp([1, 2, 3].map(k => [`จ้าง ${k} คน ${ic("gold")}${MERC_COST * k}`, () => order({ type: "hire", nation: me, n: k }, say(r => `จ้างทหารรับจ้างเลเวล ${r.lvl} จำนวน ${r.n} คนแล้ว อยู่หน้าเมืองหลวง`)), undefined, !mk ? "ต้องมีตลาด" : lack({ gold: MERC_COST * k }), "go"])); }
    sec("bag", "ร้านผู้กล้า", "จ่ายจากคลัง ของเข้ากระเป๋าผู้ปกครอง ใช้ตอนเข้าร่างผู้กล้า");
    const g2 = add(el("div", "grp"));
    for (const [id, it] of Object.entries(SHOP)) { if (it.flat) continue;          // ยาเลือด/ยามานาย้ายไปร้านอาวุธ (ของใช้) จ่ายทองส่วนตัว
      const lvl = id === "weapon" ? act.bag.weapon : id === "armor" ? act.bag.armor : 0, cost = it.flat ? it.gold : it.gold * (lvl + 1);
      g2.appendChild(btn(`${ic(it.flat ? "potion" : id === "weapon" ? "atk" : "troop")}${it.name}${it.flat ? "" : " +" + (lvl + 1)} · ${ic("gold")}${cost} ${ic(it.use)}1`,
        () => order({ type: "shop", nation: me, item: id, lvl }, x => { if (x.ok) { if (id === "potion") act.bag.potions++; else if (id === "mana") act.bag.mpots = (act.bag.mpots || 0) + 1; else act.bag[id]++; saveBag(); sfx("coin"); } toast(x.ok ? `ได้${it.name}แล้ว` : x.error, x.ok ? "good" : "bad"); again(); }), { off: !mk ? "ต้องมีตลาด" : !it.flat && lvl >= 9 ? "สูงสุดแล้ว" : "" }));
    }
    const hasSmith = sim.buildings.some(b => b.nation === me && b.type === "smith");
    const cl = act.hero ? act.hero.lvl : Math.min(60, (HN.H(act.bag).lvls || 0) + 1);
    sec("atk", "ตีอาวุธ", `คราฟได้ 90 ชิ้น (อาวุธ 5 ประเภท เกราะ 2 เครื่องราง 2 × 10 ขั้นวัสดุ) ใช้ของในคลัง ของเข้ากระเป๋าผู้ปกครอง · เลเวลของ = เลเวลผู้กล้า (${cl}) · เหล็กและแก่นดันเจี้ยนได้จากฆ่ามอน (บอสได้แก่นแน่นอน) และย่อยของในกระเป๋า${hasSmith ? "" : " · ต้องสร้างโรงตีเหล็กก่อน"}`, hasSmith ? `${chip("arms", Math.floor(nat.iron || 0), "เหล็ก")}${chip("path", nat.ess || 0, "แก่นดันเจี้ยน")}` : tchip("ต้องมีโรงตีเหล็ก", "no"));
    const g3 = add(el("div", "grp"));
    const costText = c => [c.wood ? `ไม้ ${c.wood}` : "", c.iron ? `เหล็ก ${c.iron}` : "", c.stone ? `หิน ${c.stone}` : "", `ทอง ${c.gold}`, c.ess ? `แก่นดันเจี้ยน ${c.ess}` : "", c.arms ? "อาวุธแปรรูป 1" : ""].filter(Boolean).join(" ");
    WTYPES.forEach((ty, ti) => g3.appendChild(btn(`${gearIc(WEAPONS[ti * 10 + 2].item, 20)}${ty.name}`, () => choose(`ตี${ty.name}`, `${KINDS[ty.slot]} · ${ty.desc} · เลือกขั้นวัสดุ ยิ่งสูงยิ่งแรงและต้องมียศสูงขึ้น`, WEAPONS.filter(w => w.type === ti).map(w => {
      const c = w.cost, lock = rulerRank(nat) < w.rank ? `ต้องมียศ${RULER[w.rank].name}` : "", can = !lock && Object.keys(c).every(k => (nat[k] || 0) >= c[k]);
      const ci = craftItem(w.id, cl);
      return { off: !can, html: `${gearIc(ci)}<b style="color:${RARITY[ci.q].color}">${ci.name} <small>ลว.${ci.lvl}</small></b><span>${itemText(ci)} · ${costText(c)}${lock ? ` · ${lock}` : ""}</span>`,
        fn: () => { if (act.bag.items.length >= 30) return toast("กระเป๋าเต็ม (30 ชิ้น) ขายของที่ไม่ใช้ก่อน", "bad"); order({ type: "craft", nation: me, item: w.id }, r => { if (!r.ok) return toast(r.error, "bad"); const it = { ...craftItem(r.id, cl), id: Date.now() % 1e9 }, sl = slotOf(act.bag, it), cur = act.bag.eq[sl];
          if (!cur || itemScore(it) > itemScore(cur)) { if (cur) act.bag.items.push(cur); act.bag.eq[sl] = it; toast(`ตี${it.name}สำเร็จ และสวมแล้ว`, "good"); } else { act.bag.items.push(it); toast(`ตี${it.name}สำเร็จ อยู่ในกระเป๋า`, "good"); } saveBag(); sfx("build"); again(); }); } };
    }), () => {}), { off: !hasSmith })));
  } else {
    pills(net ? [["mine", "ของเรา"], ["log", "ทั้งโลก"], ["chat", "แชต"]] : [["mine", "ของเรา"], ["log", "ทั้งโลก"]]);
    if (sub === "chat") {
      const row2 = el("div", "chatin"), inp = el("input"); inp.id = "chatinp"; inp.maxLength = 120; inp.placeholder = "พิมพ์ถึงทุกคนในห้อง"; inp.value = draft;
      const send = () => { const t = inp.value.trim(); if (t) { net.chat(t); inp.value = ""; } };
      inp.onkeydown = e => { e.stopPropagation(); if (e.key === "Enter") send(); };
      row2.appendChild(inp); row2.appendChild(btn("ส่ง", send, { cls: "go" })); row2.appendChild(btn(ic("ping", 20), () => setMode({ type: "ping" }), { cls: "icon", tip: "ปักหมุดบนแผนที่" }));
      add(row2); if (typing) inp.focus();
      if (!chatLog.length) empty("ยังไม่มีข้อความ ทักเพื่อนในห้องได้เลย · ปุ่มหมุดใช้ชี้จุดบนแผนที่ให้ทุกคนเห็น");
      for (const m of chatLog.slice(-40).reverse()) note("", `<i style="background:${m.nation >= 0 ? sim.nations[m.nation].color : "#888"}"></i> ${esc(m.name)}`, esc(m.text));
    } else if (sub === "log") { if (!sim.log.length) empty("ยังไม่มีเหตุการณ์"); for (const l of sim.log.slice(-40).reverse()) note("", `<i style="background:${sim.nations[l.nation].color}"></i> ${sim.nations[l.nation].name}`, `${l.text}<small>${when(l.t)}</small>`); }
    else {
      const mine = sim.news.filter(x => x.nation === me).slice(-20).reverse();
      if (!mine.length) empty("ยังไม่มีเหตุการณ์ในประเทศของคุณ");
      for (const x of mine) note(x.tone, x.title, `${x.text}<small>${when(x.t)}</small>`, () => { lookAt(x.x, x.y); closeSheet(); });
    }
  }
  tabKey = KEY[k](); body.scrollTop = keep;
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
  if (p.sea) { const sh = sim.realm.navy && sim.realm.navy.ships.find(q => q.id === p.sea); return sh ? `ลูกเรือ "${sh.name}" · ${shipState(sh)}` : "อยู่กลางทะเล"; }
  if (p.job === "ship") return p.state === "work" ? "กำลังต่อเรือที่อู่" : "เดินไปอู่ต่อเรือ";
  if (p.state === "sleep") return "นอนหลับ";
  if (p.sol && !p.atk) return p.patrol ? "ทหารเกณฑ์ · ลาดตระเวนรอบเมือง" : "ทหารเกณฑ์ · ประจำการ";
  if (p.state === "ordered") return "เดินตามคำสั่ง";
  if (ageYears(sim, p) < CFG.ADULT_AGE) return p.state === "gohome" ? "กลับบ้าน" : "เล่นแถวบ้าน";
  switch (p.state) {
    case "gohome": return "กลับบ้าน";
    case "stroll": return !p.plaza ? "เดินเล่นในเมือง" : sim.buildings.some(b => b.nation === p.nation && b.type === "tavern" && !b.broken) ? "ไปนั่งโรงเตี๊ยมยามเย็น" : "ไปเที่ยวลานเมืองยามเย็น";   // ไปเที่ยวตอนเย็น (evening ใน sim.js เลือกโรงเตี๊ยมก่อนถ้ามี)
    case "tolunch": return "กลับบ้านกินข้าว";
    case "eat": return "กินข้าวเที่ยง";
    case "defend": return "ออกไปตั้งรับผู้บุกรุก";
    case "go": return "เดินไป" + JOBS[p.job];
    case "work": return "กำลัง" + JOBS[p.job];
    case "return": return p.carry ? `ขน${p.carry.kind === "wood" ? "ไม้" : "อาหาร"}ไปส่ง` : "เดินกลับ";
    default: return "พักผ่อน";
  }
}
const nameOf = id => { const q = sim.people.find(x => x.id === id); return q ? q.name : "—"; };
const BNAME = { bakery: "โรงอบขนมปัง", academy: "สำนักปราชญ์", wonder: "มหาวิหาร", well: "บ่อน้ำ", house: "บ้าน", farm: "ไร่", store: "โกดัง", site: "กำลังก่อสร้าง", camp: "ค่ายประจำสาย", quarry: "เหมืองหิน", mine: "เหมืองเหล็ก", market: "ตลาด", smith: "โรงตีเหล็ก", healer: "กระท่อมหมอ", wall: "กำแพง" };

let cardKey = "", cardMore = false;
// การ์ดสิ่งที่เลือกบนแผนที่: หัวการ์ด ชิปตัวเลขสำคัญ ปุ่มหลักหนึ่งปุ่ม แล้วตามด้วยคำสั่งรอง
function renderCard(force) {
  const card = $("card");
  if (!sel) { card.style.display = "none"; cardKey = ""; return; }
  const head = (color, name, subt, more) => `<h2><i style="background:${color}"></i><span>${name}${subt ? `<small>${subt}</small>` : ""}</span>${more ? `<button class="mo" title="ข้อมูลเพิ่ม" aria-label="ข้อมูลเพิ่ม" aria-pressed="${cardMore}">?</button>` : ""}<button class="x" title="ปิด" aria-label="ปิด">×</button></h2>`;
  const st = (label, val, icon, wide) => `<div class="${wide ? "wide" : ""}" title="${label}">${icon ? ic(icon) : `<dt>${label}</dt>`}<dd>${val}</dd></div>`;
  let html = "", acts = [];
  if (sel.kind === "person") {
    const p = sim.people.find(q => q.id === sel.id);
    if (!p) { sel = null; return renderCard(); }
    const nat = sim.nations[p.nation], adult = ageYears(sim, p) >= CFG.ADULT_AGE;
    const ck = clock(sim.t), ps = persona(p), say = lineOf({ sim, hour: ck.hour, season: ck.season, hero: act.hero || null, raided: new Set(sim.beasts.map(m => m.target)) }, p, Math.floor(performance.now() / 5000));
    html = head(nat.color, p.name, `${nat.name} · ${p.sex === "M" ? "ชาย" : "หญิง"} ${Math.floor(ageYears(sim, p))} ปี · ${p.cls ? `${CLASSES[p.cls].name} ลว.${p.lvl}` : "ยังไม่มีอาชีพ"}`, true) + `<dl>
      ${say ? st("พูดว่า", `“${say}”`, null, true) : ""}${st("กำลังทำ", activity(p), null, true)}${st("ความสุข", `${p.mood}${p.thirst ? " · ขาดน้ำ" : ""}`, p.mood >= 45 ? "happy" : "sad")}${st("สุขภาพ", p.sick > sim.t ? (p.plg ? "ป่วยโรคระบาด" : "ป่วย") : p.imm > sim.t ? "หายจากโรคระบาด มีภูมิ" : "ปกติ", "sick")}${st("ความหิว", `${Math.round(p.hunger)}%`, "food")}
      ${st("บ้าน", p.home < 0 ? "ไม่มีบ้าน" : sim.buildings[p.home].type === "capital" ? "เมืองหลวง" : "มีบ้าน", "home")}${st("คู่ครอง", `${p.spouse ? nameOf(p.spouse) : "โสด"}${p.pregnantUntil ? " · ตั้งครรภ์" : ""}`, "rel")}${st("นิสัย", `${(TRAITS[p.trait] || TRAITS[4]).name} · ${ps.quirk}`)}${st("ผลของนิสัย", (TRAITS[p.trait] || TRAITS[4]).desc, null, true)}
      ${cardMore ? (() => { const f = family(sim, p), why = moodWhy(sim, p), log = lifeLog(sim, p), nm = q => q ? esc(q.name) + (q.alive ? "" : " (จากไปแล้ว)") : "";
        return `${st("ชอบ · ความฝัน", `${ps.like} · ${ps.dream}`, null, true)}
        ${st("ครอบครัว", [f.father && "พ่อ " + nm(f.father), f.mother && "แม่ " + nm(f.mother), f.kids.length && `ลูก ${f.kids.map(nm).join(", ")}`].filter(Boolean).join(" · ") || "ไม่มีญาติในเมือง", "rel", true)}
        ${st("อารมณ์มาจาก", why.length ? why.slice(0, 6).map(([v, w]) => `${v > 0 ? "+" : ""}${v} ${w}`).join(" · ") : "ทุกอย่างปกติดี", p.mood >= 45 ? "happy" : "sad", true)}
        ${st("บันทึกชีวิต", log.map(([y, t]) => `อายุ ${Math.floor(y)}: ${esc(t)}`).join("<br>"), null, true)}`; })() : ""}</dl>`;
    if (p.nation === me && adult) {
      const JI = { farm: "farm", forage: "forage", wood: "axe", build: "build", post: "post" }, done = r => { toast(r.ok ? r.msg : r.error, r.ok ? "good" : "bad"); renderCard(true); };
      acts.push({ label: p.cls ? `สิงร่าง · ${CLASSES[p.cls].name} ลว.${p.lvl}` : "สิงร่าง ออกล่าสัตว์ประหลาด", icon: "possess", cls: "go main", fn: () => possess(p) });
      acts.push({ lab: "งานของคนนี้" }, { seg: [["อัตโนมัติ", null], ...Object.entries(JOBS).map(([k, v]) => [v, k])].map(([label, job]) =>
        ({ label, icon: job ? JI[job] : "auto", pressed: (p.fixed || null) === job, fn: () => order({ type: "job", nation: me, person: p.id, job }, r => { if (!r.ok) toast(r.error, "bad"); renderCard(true); }) })) });
      acts.push({ lab: "คำสั่ง" }, { label: "เดินไป", icon: "move", fn: () => setMode({ type: "move", person: p.id }) });
      if (p.cls && !p.undead) acts.push({ label: "ให้อาวุธ", icon: "smith", fn: () => armDialog(p) });
      const more = [];
      if (p.sol) more.push({ html: `<b>ปลดประจำการ</b><span>กลับไปเป็นชาวบ้าน ไม่ต้องจ่ายค่าจ้างวันละ ${ARMY.wage} ทอง</span>`, fn: () => order({ type: "discharge", nation: me, person: p.id }, r => done({ ...r, msg: `${p.name} ปลดประจำการแล้ว` })) });
      if (p.cls && !p.undead && !p.mount && !p.shade) more.push({ html: `<b>ขี่ม้า</b><span>ใช้ม้าโตแล้วจากคอกสัตว์ 1 ตัว · เดินเร็วขึ้น 50% โจมตีแรงขึ้น 25%</span>`, fn: () => order({ type: "mount", nation: me, person: p.id }, r => done({ ...r, msg: `${p.name} ขี่ม้าแล้ว เดินเร็วขึ้น 50% โจมตีแรงขึ้น 25%` })) });
      if (p.shade && !p.elite) more.push({ html: "<b>เลื่อนเป็นเงาชั้นยอด</b><span>แก่น 1 ทอง 50 · พลังชีวิตและโจมตี 1.5 เท่า เลเวล +3</span>", fn: () => order({ type: "shadeUp", nation: me, person: p.id }, r => done({ ...r, msg: `${r.name} เป็นเงาชั้นยอดแล้ว พลังชีวิตและโจมตี 1.5 เท่า เลเวล +3` })) });
      more.push({ html: "<b>ตั้งชื่อ</b><span>2 ถึง 18 ตัวอักษร</span>", fn: () => { const nm = window.prompt("ชื่อใหม่ (2 ถึง 18 ตัวอักษร)", p.name); if (nm) order({ type: "rename", nation: me, person: p.id, name: nm }, r => done({ ...r, msg: `เปลี่ยนชื่อเป็น ${r.name}` })); } });
      more.push({ html: "<b>เปลี่ยนอาชีพ</b><span>20 ทอง · เลเวลเริ่มใหม่ที่ 1</span>", fn: () => choose(`เปลี่ยนอาชีพของ ${p.name}`, "เลเวลจะเริ่มใหม่ที่ 1", Object.entries(CLASSES).filter(([id]) => id !== p.cls).map(([id, c]) => ({ html: `<b>${c.name}</b><span>พลังชีวิต ${c.hp} · ${c.atk.kind === "shot" ? "ยิงไกล" : "ประชิด"}</span>`, fn: () => order({ type: "train", nation: me, person: p.id, cls: id }, r => done({ ...r, msg: "เปลี่ยนอาชีพแล้ว" })) })), () => {}) });
      acts.push({ label: "อื่น ๆ", icon: "info", fn: () => choose(`คำสั่งอื่นสำหรับ ${p.name}`, "", more, () => {}) });
    }
    html += `<div class="acts" data-key="p${p.id}${p.fixed}"></div>`;
  } else if (sel.kind === "building") {
    const b = sim.buildings[sel.id];
    if (!b || b.type === "gone") { sel = null; return renderCard(); }
    const nat = sim.nations[b.nation], name = b.town ? "เมืองรอง" : BNAME[b.type] || BUILD[b.kind].name;
    const detail = b.type === "site" ? `${BUILD[b.kind].name} · คืบหน้า ${Math.floor(b.progress / BUILD[b.kind].work * 100)}%`
      : b.type === "ranch" ? (() => { const q = faunaStats(sim, nat).pens.find(x => x.id === b.id), S = q && SPECIES[q.sp]; return !q || !q.n ? `คอกว่าง จุ ${penCap(b)} ตัว · รอชาวเมืองออกไปต้อนสัตว์ป่ามา` : `${S.name} ${q.n}/${q.cap} ตัว${q.young ? ` (ลูก ${q.young})` : ""} · ${S.food ? `ได้อาหารวันละ ${S.food * (q.n - q.young)}` : S.gold ? `ได้ทองวันละ ${q.n - q.young} (ต้องมีตลาด)` : S.ride ? "ม้าโตแล้วให้นักสู้ขี่ได้" : "เลี้ยงไว้เอาเนื้อเมื่อคอกเต็ม"}`; })()
      : b.type === "farm" ? `พืชโต ${Math.floor(b.growth)}%${b.worker ? " · มีคนดูแล" : " · ว่าง"}` : b.type === "camp" ? `${PATHS[b.nation].unit.building} · มี${PATHS[b.nation].unit.name} ${nat.troops} หน่วย · หน่วยถัดไป ${Math.floor(b.progress / PATHS[b.nation].unit.every * 100)}%` : BUILD[b.kind].desc + (["quarry", "mine", "smith", "healer", "market"].includes(b.type) ? (b.on > sim.t - 60 ? " · มีคนประจำ กำลังผลิต" : " · ไม่มีคนประจำ หยุดผลิต (กลางคืนและช่วงพัก)") : b.type === "house" ? ` · อยู่ ${sim.people.filter(q => q.home === b.id).length}/${houseCap(b)} คน` : "");
    const mineB = b.nation === me, upg = mineB && UPGRADABLE[b.type] && lv(b) < 3, c = upg ? upCost(b) : null;
    html = head(nat.color, name, `ของ${nat.name}`) + `<dl>${st("สถานะ", detail, null, true)}
      ${b.broken ? st("สภาพ", `${b.ruin === "fire" ? "ซากไฟไหม้" : b.ruin === "dragon" ? "ซากจากลำแสงมังกร" : "พัง"} · หยุดทำงานจนกว่าจะซ่อม (${b.ruin === "dragon" ? "ใช้ไม้ 50" : "ซ่อมฟรี"})`, "hold", true) : ""}${b.fire ? st("สภาพ", `ไฟไหม้! ความแรง ${b.fire.hp} · ชาวบ้านกำลังดับ · อีก ${Math.ceil(b.fire.burn / 60)} ชั่วโมงจะไหม้วอด`, "hold", true) : ""}
      ${UPGRADABLE[b.type] ? st("ระดับ", `${stars(lv(b))} ${lv(b)}/3`, "up") + st("ความทนทาน", b.broken ? "พัง" : b.hp === undefined ? "สมบูรณ์" : `${Math.round(b.hp)}/${bldMaxHp(nat, b)}`, "hold") : ""}
      ${upg ? st("ระดับถัดไป", UPTEXT[b.type], null, true) + `<div class="wide" title="ค่าอัปเกรด"><dt>ค่าอัปเกรด</dt><dd class="cost">${costChips(c)}</dd></div>` : ""}${mineB && (b.type === "port" || b.type === "shipyard") ? shipRows(nat, st) : ""}</dl>`;
    let why = "";
    if (upg) {
      const mn = sim.nations[me], L = lv(b); why = L === 2 && !knows(mn, "architecture") ? `ต้องวิจัย${TECH.architecture.name}` : lack(c);
      acts.push({ label: `อัปเกรดเป็นระดับ ${L + 1}`, icon: "up", cls: "up main", off: why, fn: () => order({ type: "upgrade", nation: me, building: b.id }, r => { toast(r.ok ? `อัปเกรดเป็นระดับ ${r.lv} แล้ว` : r.error, r.ok ? "good" : "bad"); if (r.ok) sfx("build"); renderCard(true); }) });
      if (why && !(L === 2 && !knows(mn, "architecture")) && shortfall(mn, c).gold) acts.push({ label: `ซื้อของที่ขาด ${shortfall(mn, c).gold} ทอง แล้วอัปเกรด`, icon: "gold", cls: "up", off: mn.gold < buyTotal(mn, c) && "ทองไม่พอ", fn: () => order({ type: "upgrade", nation: me, building: b.id, buy: true }, r => { toast(r.ok ? `ซื้อของแล้วอัปเกรดเป็นระดับ ${r.lv}` : r.error, r.ok ? "good" : "bad"); if (r.ok) sfx("build"); renderCard(true); }) });
    }
    if (mineB && b.type === "camp") {
      const mn = sim.nations[me], n = soldiersOf(sim, mn).length, cap = armyCap(sim, mn), room = draftRoom(sim, mn), why = room ? "" : n >= cap ? "ค่ายเต็ม" : "เกินครึ่งของผู้ใหญ่";
      const go = (cmd, msg) => order({ ...cmd, nation: me }, r => { toast(r.ok ? msg(r) : r.error, r.ok ? "good" : "bad"); renderCard(true); });
      acts.push({ lab: `ทหารเกณฑ์ ${n}/${cap} คน · ค่าจ้างวันละ ${n * ARMY.wage} ทอง` },
        { label: "เกณฑ์ 1 คน", icon: "army", cls: "go", off: why, fn: () => go({ type: "draft", k: 1 }, r => `เกณฑ์ทหารแล้ว รวม ${r.total} คน`) },
        { label: "เกณฑ์ 5 คน", icon: "army", cls: "go", off: why, fn: () => go({ type: "draft", k: 5 }, r => `เกณฑ์ทหาร ${r.n} คน รวม ${r.total} คน`) },
        { label: "ปลด 1 คน", icon: "pop", off: !n && "ยังไม่มีทหาร", fn: () => go({ type: "discharge", k: 1 }, r => `ปลดทหารแล้ว เหลือ ${r.total} คน`) },
        { label: "ปลดทั้งหมด", icon: "pop", cls: "bad sm", off: !n && "ยังไม่มีทหาร", fn: () => go({ type: "discharge", k: 60 }, r => `ปลดทหาร ${r.n} คนกลับไปทำงาน`) },
        { seg: [{ label: "รับอาสาสมัคร", icon: "happy", pressed: mn.volunteer !== false, fn: () => go({ type: "volunteer", on: mn.volunteer === false }, r => r.on ? "เปิดรับอาสาสมัคร: เมืองมีสุขและคลังพอจ่ายจะมีคนมาสมัครเอง" : "ปิดรับอาสาสมัครแล้ว") }] });
    }
    if (mineB && b.type === "workshop") acts.push({ lab: "โรงช่างผลิต" }, { seg: Object.keys(MAKES).map(k => ({ label: MAKES[k], icon: "build", pressed: (b.make || "cloth") === k, fn: () => order({ type: "make", nation: me, building: b.id, make: k }, r => { toast(r.ok ? `เปลี่ยนเป็นผลิต${r.name}แล้ว` : r.error, r.ok ? "good" : "bad"); renderCard(true); }) })) });
    if (mineB && b.town) acts.push({ lab: "เมืองรองผลิต" }, { seg: Object.keys(TOWN_SPECS).map(k => ({ label: `${TOWN_SPECS[k].name} ${TOWN_SPECS[k].amt * lv(b)}/วัน`, icon: k, pressed: b.spec === k, fn: () => order({ type: "townSpec", nation: me, building: b.id, spec: k }, r => { toast(r.ok ? `เมืองรองเน้น${TOWN_SPECS[k].name} คาราวานจะขนของกลับเมืองหลวงทุกวัน` : r.error, r.ok ? "good" : "bad"); renderCard(true); }) })) });
    if (mineB && (b.type === "port" || b.type === "shipyard")) shipActs(b, acts);
    if (mineB && (b.broken || b.hp !== undefined)) acts.push({ label: b.broken ? (b.ruin === "dragon" ? "ซ่อม (ไม้ 50)" : "ซ่อม (ฟรี)") : "ซ่อมให้เต็ม (ฟรี)", icon: "build", cls: "go main", fn: () => order({ type: "repair", nation: me, building: b.id }, r => { toast(r.ok ? "ซ่อมเสร็จ กลับมาใช้งานได้แล้ว" : r.error, r.ok ? "good" : "bad"); if (r.ok) sfx("build"); renderCard(); }) });
    if (mineB) acts.push({ label: "รื้อ", icon: "demolish", cls: "bad sm", fn: () => choose(`รื้อ${name}?`, "ได้ของคืนครึ่งราคา", [{ html: "<b>รื้อเลย</b>", cls: "bad", fn: () => order({ type: "demolish", nation: me, building: b.id }, r => { toast(r.ok ? "รื้อแล้ว" : r.error, r.ok ? "good" : "bad"); sel = null; renderCard(); }) }], () => {}) });
    html += `<div class="acts" data-key="b${b.id}:${lv(b)}:${b.type === "camp" && mineB ? (sim.nations[me].sol || 0) + "v" + (sim.nations[me].volunteer !== false) + draftRoom(sim, sim.nations[me]) : ""}:${mineB && (b.type === "port" || b.type === "shipyard") ? shipsOf(sim, me).map(q => q.id + q.st + q.auto + (q.guard || 0)).join(",") + sim.nations[me].troops + ((sim.nations[me].iron || 0) >= 20) + (sim.nations[me].wood >= 50) + (sim.nations[me].wood >= 120) : ""}:${b.spec || ""}${b.make || ""}:${why}:${b.broken ? 1 : 0}${b.hp !== undefined ? 1 : 0}"></div>`;
  } else {
    const nat = sim.nations[sel.id];
    const count = t => sim.buildings.filter(b => b.nation === nat.id && b.type === t).length;
    html = head(nat.color, `ประเทศ${nat.name}${nat.id === me ? " (ของคุณ)" : ""}`, `${PATHS[nat.id].race} · ${ruler(nat)}`, true) + `<dl>
      ${st("ประชากร", `${nat.pop}/${nat.popCap}`, "pop")}${st("ความสุข", nat.happy, nat.happy >= 45 ? "happy" : "sad")}${st("คลัง", num(nat.gold), "gold")}${st("อาหาร", `${Math.round(nat.food)} · พอ ${nat.foodDays.toFixed(1)} วัน`, "food")}
      ${st(PATHS[nat.id].unit.name, nat.troops, "troop")}${st("เกียรติยศ", nat.glory, "glory")}${st("ยศ", RULER[rulerRank(nat)].name, "crown")}${st("เมืองหลวงมั่นคง", `${Math.round(nat.hold)}${lordOf(sim, nat.id) >= 0 ? ` · เมืองขึ้นของ${sim.nations[lordOf(sim, nat.id)].name}` : ""}`, "hold")}
      ${cardMore ? `${st("ไม้", Math.round(nat.wood), "wood")}${st("หิน", Math.floor(nat.stone), "stone")}${st("เหล็ก", Math.floor(nat.iron), "iron")}${st("ผู้ใหญ่", `${nat.adults} คน`)}${st("บ้าน · ไร่ · โกดัง", `${count("house")} · ${count("farm")} · ${count("store")}`)}${st("เกิด · ตาย", `${nat.births} · ${nat.deaths}`)}
        ${st("ขั้นสาย", plv(nat))}${st("ของประจำสาย", `${GOODS["s" + nat.id].name} ${Math.floor(nat["s" + nat.id])}`)}
        ${st("งาน", `ทำไร่ ${nat.jc.farm} · หาอาหาร ${nat.jc.forage} · ตัดไม้ ${nat.jc.wood} · ก่อสร้าง ${nat.jc.build}`, null, true)}
        ${nat.troops ? st("ยศทหาร", RANKS.map((r, i) => [r, rankCounts(nat)[i]]).filter(x => x[1]).map(x => x[0] + " " + x[1]).join(" · "), null, true) : ""}
        ${st("สัญญา", sim.nations.filter(o => o.id !== nat.id && allied(sim, o.id, nat.id)).map(o => o.name + (leagued(sim, o.id, nat.id) ? " (พันธมิตร)" : "")).join(" · ") || "ไม่มี", null, true)}` : ""}</dl>`;
    if (me >= 0 && nat.id !== me) {
      const mine = sim.nations[me], wait = mine.curseAt > sim.t ? Math.ceil((mine.curseAt - sim.t) / 60) : 0, C = PATHS[me].curse;
      const U = PATHS[me].unit, away = sim.beasts.some(b => b.from === me), k = counter(me, nat.id), pal = allied(sim, me, nat.id), bd = bound(sim, me, nat.id), rel = Math.round(relOf(sim, me, nat.id));
      const no = pal ? "มีสัญญากันอยู่" : bd ? "ผูกพันเมืองขึ้น" : "", whyA = no || (away ? "ทัพยังไม่กลับ" : mine.troops < 1 ? `ยังไม่มี${U.name}` : ""), whyC = no || (wait ? `รออีก ${wait} ชม.` : "");
      acts.push({ label: `ยกทัพ ${mine.troops} หน่วย${k > 1 ? " · ได้เปรียบ" : k < 1 ? " · เสียเปรียบ" : ""}`, icon: "army", cls: "bad", off: whyA, fn: () => order({ type: "attack", nation: me, target: nat.id }, r => { toast(r.ok ? `ยกทัพไปตี${nat.name}แล้ว` : r.error, r.ok ? "good" : "bad"); renderCard(true); }) });
      { const cw = CW.cwOpen(sim, me), cwd = CW.cwOpen(sim, nat.id), whyW = no || (cw ? "มีสงครามเมืองค้างอยู่" : cwd ? `${nat.name}มีศึกอยู่แล้ว` : mine.gold < CW.CW_COST ? `ต้องใช้ทอง ${CW.CW_COST}` : "");
        acts.push({ label: "สงครามเมือง", icon: "atk", cls: "bad", off: whyW, fn: () => cwDeclare(nat) }); }
      acts.push({ label: C.name, icon: "curse", off: whyC, fn: () => order({ type: "curse", nation: me, target: nat.id }, r => { toast(r.ok ? `ก่อเหตุ "${C.name}" ใส่${nat.name}แล้ว` : r.error, r.ok ? "good" : "bad"); renderCard(true); }) });
      acts.push({ label: `การทูต ${rel > 0 ? "+" : ""}${rel}`, icon: "diplo", fn: () => openTab("diplo") });
      acts.push({ label: "แลกเปลี่ยน", icon: "trade", fn: () => dealWizard(nat, false) }, { label: "บรรณาการ", icon: "gift", fn: () => dealWizard(nat, true) });
      html += `<div class="acts" data-key="n${nat.id}${whyA}${whyC}${mine.troops}${rel}"></div>`;
    }
  }
  // ปุ่มคำสั่งสร้างใหม่เฉพาะเมื่อเปลี่ยนเป้าหมาย เพื่อไม่ให้ปุ่มหายระหว่างกด
  const tmp = document.createElement("div"); tmp.innerHTML = html;
  const newKey = sel.kind + sel.id + cardMore + (tmp.querySelector(".acts")?.dataset.key || "");
  if (!force && newKey === cardKey && card.style.display === "block") {
    card.querySelector("dl").innerHTML = tmp.querySelector("dl").innerHTML;
    return;
  }
  cardKey = newKey;
  card.innerHTML = html; card.style.display = "block";
  card.querySelector(".x").onclick = () => { sel = null; renderCard(); };
  const mo = card.querySelector(".mo"); if (mo) mo.onclick = () => { cardMore = !cardMore; renderCard(true); };
  const host = card.querySelector(".acts");
  if (host) for (const a of acts) {
    if (a.lab) { host.appendChild(el("div", "lab", a.lab)); continue; }
    if (a.seg) { const g = el("div", "seg"); for (const s of a.seg) g.appendChild(btn((s.icon ? ic(s.icon) : "") + s.label, s.fn, { on: !!s.pressed })); host.appendChild(g); continue; }
    host.appendChild(btn((a.icon ? ic(a.icon) : "") + a.label, a.fn, { cls: a.cls, off: a.off, on: a.pressed }));
  }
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
function renderUI(c) {
  const night = isNight(c.hour);
  { const k = skyOf(sim, skyNation()); $("season").textContent = `ฤดู${SEASONS[c.season].name} · ${k === "clear" ? "" : SKY.names[k] + " · "}${night ? "กลางคืน" : "กลางวัน"}`; } $("day").textContent = `ปี ${c.year} วัน ${c.dayOfYear}`;
  $("time").textContent = `${pad(c.hour)}:${pad(c.minute)}`;
  if (me >= 0) {
    const nat = sim.nations[me], L = nat.ledger, net1 = Math.round(L.tax + L.upkeep);
    // ทรัพยากรเป็นชิปไอคอน+ตัวเลข ไม่มีคำบรรยาย แตะชิปเพื่อดูชื่อและรายละเอียด
    const cell = (icon, val, tip, cls = "") => `<span class="cell ${cls}" title="${tip}" data-tip="${tip}">${ic(icon, 20)}<b>${val}</b></span>`;
    let h = cell("gold", num(nat.gold), `ทองในคลัง ${Math.floor(nat.gold)} · ${net1 >= 0 ? "+" : ""}${net1} ต่อวัน`, nat.gold < 5 && net1 < 0 ? "low" : "")
      + cell("food", num(nat.food), PATHS[me].eat === 0 ? "อาหาร · ชาวเผ่านี้ไม่ต้องกิน" : `อาหาร ${Math.round(nat.food)} · พอ ${nat.foodDays.toFixed(0)} วัน`, PATHS[me].eat > 0 && nat.foodDays < 3 ? "low" : "")
      + cell("wood", num(nat.wood), "ไม้") + cell("stone", num(nat.stone), "หิน")
      + cell("pop", `${nat.pop}/${nat.popCap}`, "ประชากร / ที่อยู่อาศัย") + cell(nat.happy < 45 ? "sad" : "happy", nat.happy, "ความสุขเฉลี่ย (เต็ม 100)", nat.happy < 35 ? "low" : "")
      + cell("troop", nat.troops, PATHS[me].unit.name) + cell("iron", num(nat.iron), "เหล็ก") + cell("tools", num(nat.tools), "เครื่องมือ");
    if (net) h += cell("room", net.players.filter(p => sim.nations[p.nation] && sim.nations[p.nation].online).length, `ห้อง ${esc(net.room)} · คนออนไลน์`);
    h += cell("glory", nat.glory, `เกียรติยศ · ยศ${RULER[rulerRank(nat)].name}`);
    if (nat.bread >= 1) h += cell("bread", num(nat.bread), "ขนมปัง");
    const nh = nat.name + rulerRank(nat);
    if ($("nname")._h !== nh) { $("nname")._h = nh; $("nname").innerHTML = `<b>${nat.name}</b><small>${RULER[rulerRank(nat)].name} · ${PATHS[me].race}</small>`; }
    if ($("res")._h !== h) { $("res").innerHTML = h; $("res")._h = h; }
    // ป้ายเตือนใต้แถบบน: แตะแล้วพาไปที่เรื่องนั้น
    const left = t => Math.max(1, Math.ceil((t - sim.t) / CFG.DAY)), al = [];
    const raid = sim.beasts.filter(b => b.target === me);
    if (raid.length) al.push(["raid", raid.some(b => b.from !== undefined) ? `กองทัพ${sim.nations[raid.find(b => b.from !== undefined).from].name}บุก ${raid.length}` : `ถูกบุก ${raid.length} ตัว`, "raid"]);
    const R = sim.realm;
    if (R.lord[me] >= 0) al.push(["vassal", `เป็นเมืองขึ้นของ${sim.nations[R.lord[me]].name}`, "diplo"]);
    if (nat.hold < 100 && raid.some(b => b.from !== undefined)) al.push(["hold", `เมืองหลวงมั่นคง ${Math.round(nat.hold)}`, "army"]);
    const wb = sim.beasts.find(b => b.world && b.dg === undefined && !b.gone); if (wb) al.push(["info:boss", `บอสโลก ${Math.ceil(wb.hp / wb.max * 100)}%`, "boss"]);
    const rivalW = sim.buildings.find(b => b.kind === "wonder" && b.type === "site" && b.nation !== me); if (rivalW) al.push(["info:glory", `${sim.nations[rivalW.nation].name}สร้างมหาวิหาร ${Math.floor(rivalW.progress / BUILD.wonder.work * 100)}%`, "policy:season"]);
    const openQ = nat.study === null && Object.keys(nat.tech).length < Object.keys(TECH).length;
    if (nat.plague > sim.t) al.push(["plague", `โรคระบาด ติดเชื้อ ${nat.plgN || 0} คน`, "news"]);
    if (nat.drought > sim.t) al.push(["drought", `ภัยแล้ง อีก ${left(nat.drought)} วัน`, "news"]);
    if (PATHS[me].eat > 0 && nat.foodDays < 3) al.push(["food", "อาหารใกล้หมด", "trade"]);
    if (nat.broke) al.push(["gold", `คลังถังแตก ${nat.broke} วัน`, "policy"]); else if (nat.gold < 5 && net1 < 0) al.push(["gold", "คลังว่าง กองทัพจะหนี", "policy"]);
    if (nat.thirsty) al.push(["water", `ขาดน้ำ ${nat.dry || 0} คน สร้างบ่อน้ำใกล้บ้าน`, "build"]);
    if (nat.happy < 35) al.push(["sad", "ราษฎรไม่พอใจ เสี่ยงกบฏ", "policy"]);
    if (nat.sickCount > 0) al.push([nat.sickCount > nat.pop * 0.15 ? "sick" : "info:sick", `คนป่วย ${nat.sickCount}`, "people:sick"]);
    if (PATHS[me].noBirth && nat.pop < nat.popCap) al.push(["info:path", "เงามีลูกไม่ได้ ออกล่าแล้วผูกเงา", "path"]);
    const props = sim.proposals.filter(p => p[1] === me).length; if (props) al.push(["info:envoy", `ทูตรอคำตอบ ${props}`, "world"]);
    if (nat.food > capacity(sim, nat) && !PATHS[me].keep) al.push(["info:food", "อาหารเกินความจุ กำลังเน่า", "trade"]);
    { const nb = sim.buildings.reduce((k, b) => k + (b.nation === me && b.broken ? 1 : 0), 0); if (nb) al.push(["demolish", `อาคารพัง ${nb} หลัง · แตะเพื่อซ่อมฟรี`, "repair"]); }
    { const th = WK.themeNow(sim), w = WK.wkOf(sim); if (th) { const cl = wkClaimable(); al.push([cl ? "glory" : "info:glory", `${th.name} ${Math.min(100, Math.floor(w.prog / w.need * 100))}%${cl ? ` · รับรางวัลได้ ${cl}` : ""}`, "week"]); } }
    { const now = Date.now(); if (act.bm) al.push(["raid", `คืนจันทร์เลือด เหลือ ${NE.fmtLeft(NE.bmEnd(now) - now)}`, "bmoon"]); if (NE.mmOn(now)) al.push(["info:trade", "พ่อค้าลึกลับมาแล้ว", "mmshop"]);
      const eg = peril(sim).gates.find(g => g.em); if (eg) al.push(["raid", `เกตฉุกเฉิน ${GATE_RANKS[eg.rank]} เหลือ ${gLeft(eg)}`, "emgate"]); }
    { const wid = EX.weatherOf(sim); if (wid !== "clear") al.push(["info", EX.WEATHER[wid].name, "weather"]); if (grand(sim).auc) al.push(["info:trade", "ประมูลสมบัติเอก", "grand"]); }
    { const L = clv(nat); if (L < CITY.length) {       // ระดับเมือง: เลื่อนขั้นได้ / ขาดอะไรอีก (แตะแล้วไปหน้าระดับเมือง)
      if (goalMemo.t !== sim.t >> 4) goalMemo = { t: sim.t >> 4, gl: cityGoals(sim, nat) };     // นับอาคารทั้งโลก: คิดใหม่ทุก 16 นาทีในเกม
      const gl = goalMemo.gl, miss = gl.filter(g => !g.done), N = CITY[L].name;
      if (!miss.length) al.push(["crown", `เลื่อนเป็น${N}ได้แล้ว`, "policy:quest"]);
      else if (miss.length <= 2) al.push(["info:crown", `สู่${N} ขาด ${miss.map(g => `${g.desc.replace(/ \d+( \S+)?$/, "")} ${g.cur}/${g.goal}`).join(" · ")}`, "policy:quest"]);
    } }
    const inc = sim.offers.filter(o => o.from !== me && (o.to === -1 || o.to === me)).length;
    if (inc) al.push(["info:trade", `ข้อเสนอแลกเปลี่ยน ${inc}`, "trade"]);
    const ah = al.map(a => { const info = a[0].startsWith("info"), icn = info ? a[0].split(":")[1] || "info" : a[0]; return `<span class="alert ${info ? "info" : ""}" data-go="${a[2]}">${ic(icn)}${a[1]}</span>`; }).join("");
    if ($("alerts")._h !== ah) { $("alerts").innerHTML = ah; $("alerts")._h = ah; }
    if (sheetOpen && !act.hero && KEY[tab]() !== tabKey) openTab(tab);
    cityDayTrack(sim, sim.nations[me]); if (sheetOpen && tab === "town" && $("tabbody").firstChild && $("tabbody").firstChild._cells) cityViewUpdate($("tabbody").firstChild, sim, sim.nations[me]);
    tabBadges(); flowTick();
    music(night);
  }
  $("feed").innerHTML = act.hero ? "" : sim.log.slice(-3).map(l => `<div><b style="color:${sim.nations[l.nation].color}">${sim.nations[l.nation].name}</b> ${l.text}</div>`).join("");
  if (performance.now() - toastAt > toastFor) $("toast").style.display = "none";
  if (newsItem && performance.now() - newsAt > 9000) { $("news").style.display = "none"; newsItem = null; }
  if (sel) renderCard();
  { const e = $("enter"), d = me >= 0 && !act.hero && $("pick").style.display === "none" ? "block" : "none"; if (e.style.display !== d) e.style.display = d; if ($("bSel").style.display !== d) { $("bSel").style.display = d; squadBar(); } }
  layoutStage();
  if (me >= 0 && sim.t - seenAt >= 60) { seenAt = sim.t; seenSave(); }
  repCheck();
}
let seenAt = 0, goalMemo = { t: -1, gl: [] };

$("res").onclick = e => { const t = e.target.closest(".cell")?.dataset.tip; if (t) toast(t); };
$("date").onclick = () => toast(`${$("season").textContent} · ${$("day").textContent}`);
$("alerts").onclick = e => { const go = e.target.closest(".alert")?.dataset.go; if (go === "week") return weekOpen();
  if (go === "bmoon") return toast(`คืนจันทร์เลือด (ทุกวันเสาร์ 21:00–22:00 น.): มอนเลือดและดาเมจ ×${NE.BM.hp} · ประสบการณ์และวัตถุดิบ ×${NE.BM.xp} · ${Math.round(NE.BM.relic * 100)}% ได้อุปกรณ์ล้ำค่า`);
  if (go === "mmshop") return act.hero ? openHero("shop") : toast("พ่อค้าลึกลับอยู่ในร้านอาวุธ · เข้าร่างผู้กล้าแล้วเปิดเมนู > ร้านอาวุธ");
  if (go === "emgate") { const eg = peril(sim).gates.find(g => g.em); if (eg) lookAt(eg.x, eg.y); return; } if (go === "repair") return order({ type: "repair", nation: me, building: -1 }, r => { toast(r.ok ? `ซ่อมเสร็จ ${r.n} หลัง กลับมาใช้งานได้แล้ว` : r.error, r.ok ? "good" : "bad"); if (r.ok) sfx("build"); }); if (!go || act.hero) return; if (go === "weather") { const W = EX.WEATHER[EX.weatherOf(sim)]; return toast(`${W.name}: ${W.desc}`); } if (go === "grand") return grandMenu("relic"); if (go === "raid" || go === "boss") { const b = sim.beasts.find(q => (go === "boss" ? q.world && q.dg === undefined : q.target === me)); if (b) lookAt(Math.floor(b.x), Math.floor(b.y)); } else openTab(...go.split(":")); };
/* ---------- คู่มือเริ่มต้น: บอกทีละขั้นว่าต้องทำอะไรต่อ จบแล้วได้ยา 3 ขวด ---------- */
const guide = { f: {}, off: false, at: 0, shown: -1 };
try { const g = JSON.parse(localStorage.getItem("seven-guide") || "null"); if (g) { guide.f = g.f || {}; guide.off = !!g.off; } } catch { /* ไม่มีที่เก็บ */ }
const guideSave = () => { try { localStorage.setItem("seven-guide", JSON.stringify({ f: guide.f, off: guide.off })); } catch { /* ไม่มีที่เก็บ */ } };
// แต่ละขั้น: [ชื่อ, ทิปบรรทัดเดียว (ข้อความหรือฟังก์ชัน), เสร็จหรือยัง, ปุ่มที่ต้องกดต่อ (ลูกศรชี้)]
const tabBtn = k => [...$("tabs").children].find(b => b._k === k);
// ชี้ทีละชั้น: แท็บเมือง → ปุ่มหน้าย่อย → ปุ่มในแผง
const cityStep = (id, want) => () => !sheetOpen || !CITYG[tab] ? tabBtn("city") : tab !== "city" ? [...$("cgrp").children].find(b => b._id === "city") : sub !== id ? [...$("pills").children].find(b => b._id === id) : document.querySelector(want);
const heroBtn = id => () => (act.hero ? $(id) : $("enter"));
const GUIDE = [
  ["เปิดดูเมือง", "แตะแท็บ “เมือง” ที่แถบล่าง", () => guide.f.city, () => tabBtn("city")],
  ["สร้างบ้านหลังแรก", () => (mode && mode.type === "build" ? "แตะพื้นหญ้าว่างใกล้ปราสาท" : "กด “สร้าง” ที่การ์ดบ้าน"), () => sim.buildings.some(b => b.nation === me && b.kind === "house" || b.nation === me && b.type === "house"),
    () => (mode && mode.type === "build" ? null : cityStep("new", '.bcard[data-kind="house"] button.go')())],
  ["สั่งงานชาวบ้าน", "เลือกงานที่ชาวบ้านเน้น เช่น หาอาหาร", () => guide.f.policy, cityStep("jobs", '.seg[data-g="jobs"]')],
  ["เข้าร่างผู้กล้า", "กด “โหมดผู้กล้า” เพื่อเข้าร่าง", () => guide.f.hero, () => $("enter")],
  ["ล่าสัตว์ประหลาด 3 ตัว", () => (act.hero ? `ออกนอกเมือง กดโจมตีค้างไว้ ${Math.min(3, HN.H(act.bag).kills)}/3` : "กด “โหมดผู้กล้า” เพื่อออกล่า"), () => HN.H(act.bag).kills >= 3, heroBtn("bAtk")],
  ["ใส่ของที่เก็บได้", () => (act.hero ? "กด “เมนู” เปิดแท็บ “อุปกรณ์” แล้วแตะของที่จะใส่" : "เข้าร่างแล้วเปิดเมนู"), () => Object.values(act.bag.eq || {}).some(Boolean), heroBtn("bHunt")],
  ["ดูภารกิจประจำวัน", () => (act.hero ? "กด “เมนู” แล้วเปิดแท็บ “ผจญภัย”" : "เข้าร่างแล้วเปิดเมนู"), () => guide.f.hunt, heroBtn("bHunt")],
  ["อัปสกิลครั้งแรก", () => (act.hero ? "กด “เมนู” เปิดแท็บ “สกิล” แล้วกด “อัประดับ” (ได้แต้มทุกเลเวล)" : "เข้าร่างแล้วเปิดเมนู"), () => guide.f.skup || (act.hero && SK.skPts(act.bag) <= 0 && (act.hero.lvl || 1) > 1), heroBtn("bHunt")],
  ["กลับเมืองเอง", () => (act.hero ? "กด “ทางลัด” มุมซ้ายล่าง แล้วกด “กลับเมือง”" : "เข้าร่างแล้วลองกดกลับเมือง"), () => guide.f.home, () => (!act.hero ? $("enter") : $("bHome").offsetWidth ? $("bHome") : [...document.querySelectorAll("#qpanel.on button")].find(b => b.textContent.includes("กลับเมือง")) || $("bFold"))],
  ["ลองเข้าเกต", "เดินไปที่เกตบนแผนที่ แล้วกดเข้าเกต", () => guide.f.tower || guide.f.gate || HN.H(act.bag).tower > 1 || HN.H(act.bag).gates > 0, () => (act.hero && $("cave").style.display !== "none" ? $("cave") : null)],
  ["ดูตลาดกลาง", () => (act.hero ? "กลับโหมดปกครอง แล้วเปิดการค้า" : "เปิดแท็บ “เมือง” แล้วแตะ “คลัง” ดูตลาดกลาง"), () => guide.f.trade, () => (act.hero ? $("leave") : !sheetOpen || !CITYG[tab] ? tabBtn("city") : [...$("cgrp").children].find(b => b._id === "trade"))],
];
let gTarget = null, gSeen = "";
function guideAim(t) {
  if (gTarget === t) return; if (gTarget) gTarget.classList.remove("gpulse"); gTarget = t || null; if (!gTarget) return;
  gTarget.classList.add("gpulse");
  // ปุ่มที่ต้องกดอยู่ในแผงแต่เลื่อนพ้นจอ: เลื่อนให้เห็นครั้งเดียวต่อขั้น (ไม่แย่งการเลื่อนของผู้เล่น)
  const k = guide.shown + tab + sub, B = $("tabbody");
  if (gSeen !== k && B.contains(gTarget)) { gSeen = k; const r = gTarget.getBoundingClientRect(), br = B.getBoundingClientRect(); if (r.bottom > br.bottom) B.scrollTop += r.bottom - br.bottom + 10; else if (r.top < br.top) B.scrollTop -= br.top - r.top + 10; }
}
// ลูกศรสีทองชี้ปุ่มที่ต้องกด: อยู่เหนือปุ่มถ้าปุ่มอยู่ครึ่งล่างของจอ ใต้ปุ่มถ้าอยู่ครึ่งบน ซ่อนเมื่อปุ่มถูกบังหรือมองไม่เห็น
function guideArrow() {
  let a = $("garrow"); if (!a) { a = document.createElement("div"); a.id = "garrow"; document.body.appendChild(a); }
  const t = gTarget; let show = false;
  if (t && t.isConnected && $("pick").style.display === "none") {
    const r = t.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (r.width > 0 && cx >= 0 && cy >= 0 && cx < innerWidth && cy < innerHeight) {
      const hit = document.elementFromPoint(cx, cy);
      if (hit && (hit === t || t.contains(hit))) {
        show = true; const below = cy < innerHeight / 2;
        a.classList.toggle("up", below); a.style.left = cx + "px"; a.style.top = (below ? r.bottom + 4 : r.top - 4) + "px";
      }
    }
  }
  const d = show ? "block" : "none"; if (a.style.display !== d) a.style.display = d;
}
function guideTick(now) {
  const el = $("guide");
  if (guide.off || me < 0) { if (el.style.display !== "none") { el.style.display = "none"; layoutStage(); } guideAim(null); guideArrow(); return; }
  guideArrow();
  if (now - guide.at < 400) return; guide.at = now;
  const i = GUIDE.findIndex(g => !g[2]());
  if (i < 0) { guide.off = true; const first = !guide.f.done; guide.f.done = 1; guideSave(); guideAim(null); el.style.display = "none"; if (first) { act.bag.potions += 3; act.bag.mpots = (act.bag.mpots || 0) + 2; saveBag(); toast("จบคู่มือเริ่มต้นแล้ว ได้ยา 3 ขวด", "good"); } return; }
  const G = GUIDE[i], back = i < 3 && act.hero, tip = back ? "กลับโหมดปกครองก่อน แล้วดูเมือง" : typeof G[1] === "function" ? G[1]() : G[1];       // 3 ขั้นแรกทำในโหมดปกครอง
  if (guide.shown !== i || el._t !== tip) {
    if (guide.shown >= 0 && i > guide.shown) sfx("skill");
    guide.shown = i; el._t = tip;
    el.innerHTML = `<div class="gin"><span class="gn" title="คู่มือขั้นที่ ${i + 1} จาก ${GUIDE.length}">${i + 1}/${GUIDE.length}</span><span class="gt" title="${G[0]}: ${tip}">${tip}</span><button id="guideX" title="ปิดคู่มือ">ข้าม</button></div>`;
    $("guideX").onclick = e => { e.stopPropagation(); guide.off = true; guideSave(); guideAim(null); el.style.display = "none"; layoutStage(); toast("ปิดคู่มือแล้ว เปิดใหม่ได้ที่ปุ่มตั้งค่า"); };
  }
  if (el.style.display !== "block") { el.style.display = "block"; layoutStage(); }
  guideAim(back ? $("leave") : G[3] ? G[3]() : null);
}
const guideMark = k => { if (!guide.f[k]) { guide.f[k] = 1; guideSave(); } };

/* ---------- มินิแมพโหมดผู้กล้า: ภูมิประเทศรอบตัว จุดบ้าน (เมืองหลวง) และเมืองอื่น แตะเพื่อสลับระยะ ---------- */
const MINI = 104, MSPAN = [96, 224, CFG.N]; let miniZoom = 0, miniAt = 0;
function drawMini(now) {
  const el = $("mini"), lab = $("minilab"), h = act.hero; if (!h || act.cave) { el.style.display = lab.style.display = "none"; return; }
  el.style.display = lab.style.display = "block"; if (now - miniAt < 350) return; miniAt = now;
  const w = sim.world, N = w.n, nat = sim.nations[me], span = MSPAN[miniZoom], full = span >= N, g = el.getContext("2d"), img = g.createImageData(MINI, MINI), d = img.data, season = clock(sim.t).season;
  const x0 = full ? 0 : h.x - span / 2, y0 = full ? 0 : h.y - span / 2, k = span / MINI;
  for (let py = 0; py < MINI; py++) for (let px = 0; px < MINI; px++) { const tx = Math.floor(x0 + px * k), ty = Math.floor(y0 + py * k), o = (py * MINI + px) * 4; let c = [10, 11, 16];
    if (tx >= 0 && ty >= 0 && tx < N && ty < N && explored(tx, ty)) { c = groundRGB(w, ty * N + tx, season); if (!watched(tx, ty)) c = [c[0] * 0.45 + 4, c[1] * 0.45 + 4, c[2] * 0.45 + 7]; }
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255; }
  g.putImageData(img, 0, 0);
  const P = (x, y) => [(x - x0) / k, (y - y0) / k], dot = (x, y, r, col) => { g.fillStyle = "#000"; g.fillRect(Math.round(x - r - 1), Math.round(y - r - 1), r * 2 + 2, r * 2 + 2); g.fillStyle = col; g.fillRect(Math.round(x - r), Math.round(y - r), r * 2, r * 2); };
  for (const o of sim.nations) if (o.id !== me && !o.dormant && explored(o.cx, o.cy)) { const [x, y] = P(o.cx + 0.5, o.cy + 0.5); if (x > 2 && y > 2 && x < MINI - 2 && y < MINI - 2) dot(x, y, 2, NATIONS[o.id].color); }
  for (const m of meteors(sim).list) if (m.by < 0) { const [x, y] = P(m.x + 0.5, m.y + 0.5); if (x > 2 && y > 2 && x < MINI - 2 && y < MINI - 2) dot(x, y, 2, sim.t < m.land ? (now % 600 < 300 ? "#ff8a3a" : "#ffd27a") : "#7fd0ff"); }      // ดาวตก
  { const seenW = HN.H(act.bag).ws || []; for (const s of waystones(w)) if (explored(s.x, s.y)) { const [x, y] = P(s.x + 0.5, s.y + 0.5); if (x > 2 && y > 2 && x < MINI - 2 && y < MINI - 2) dot(x, y, 1, seenW.includes(s.id) ? "#7fe0ff" : "#7a7f8a"); } }      // ศิลาเดินทาง: ฟ้า = ค้นพบแล้ว
  { const wb = sim.beasts.find(b => b.world && b.dg === undefined && !b.gone && !b.gate) || sim.realm.bossWarn; if (wb) { let [bx, by] = P(wb.x + 0.5, wb.y + 0.5); if (bx < 5 || by < 5 || bx > MINI - 5 || by > MINI - 5) { const dx = bx - MINI / 2, dy = by - MINI / 2, q = (MINI / 2 - 6) / Math.max(Math.abs(dx), Math.abs(dy)); bx = MINI / 2 + dx * q; by = MINI / 2 + dy * q; } dot(bx, by, 3, "#ff5a4a"); } }      // เรดบอสโลก (หรือจุดที่กำลังจะเกิด) หมุดแดง
  let [hx, hy] = P(nat.cx + 0.5, nat.cy + 0.5); const out = hx < 5 || hy < 5 || hx > MINI - 5 || hy > MINI - 5;
  if (out) { const cx = MINI / 2, cy = MINI / 2, dx = hx - cx, dy = hy - cy, s = (MINI / 2 - 6) / Math.max(Math.abs(dx), Math.abs(dy)); hx = cx + dx * s; hy = cy + dy * s; }      // บ้านอยู่นอกกรอบ: ปักหมุดไว้ที่ขอบตามทิศ
  dot(hx, hy, 3, "#ffd24a"); g.fillStyle = "#7a4a12"; g.fillRect(Math.round(hx) - 1, Math.round(hy) - 1, 2, 2);
  { const sc = Math.min(3, SOUL.soulFx(HN.H(act.bag)).r.scout | 0); if (sc) { const R = 30 * (1 + 0.2 * sc); for (const gt of peril(sim).gates) if (Math.hypot(gt.x - h.x, gt.y - h.y) < R) { const [gx, gy] = P(gt.x + 0.5, gt.y + 0.5); if (gx > 2 && gy > 2 && gx < MINI - 2 && gy < MINI - 2) dot(gx, gy, 2, GATE_COLORS[gt.rank] || "#c79bff"); } } }   // สอดแนม: เห็นเกตบนแผนที่เล็ก
  const [mx, my] = P(h.x, h.y); dot(mx, my, 2, "#fff");
  const dist = Math.round(Math.hypot(h.x - nat.cx - 0.5, h.y - nat.cy - 0.5)), ang = Math.atan2(nat.cy + 0.5 - h.y, nat.cx + 0.5 - h.x), arrow = "→↘↓↙←↖↑↗"[(Math.round(ang / (Math.PI / 4)) + 8) % 8];
  lab.textContent = dist < 4 ? "อยู่ที่บ้าน" : `บ้าน ${arrow} ${dist} ช่อง`;
}
$("mini").onclick = () => { miniZoom = (miniZoom + 1) % MSPAN.length; miniAt = 0; toast(["มินิแมพ: ใกล้ตัว", "มินิแมพ: กว้าง", "มินิแมพ: ทั้งโลก"][miniZoom]); };

/* ---------- เดินกลับเมืองเอง (หลงทาง) ---------- */
// สนามระยะทางจากเมืองหลวง: เดินบนบกเป็นหลัก ว่ายน้ำได้แต่คิดแพงกว่า แล้วไล่ลงตามช่องที่ใกล้เมืองกว่า
let autoHome = null;
function homeField() {
  const w = sim.world, N = w.n, nat = sim.nations[me], dist = new Uint16Array(N * N).fill(65535), start = (nat.cy + 2) * N + nat.cx, buckets = [[start]];
  dist[start] = 0;
  for (let d = 0; d < buckets.length; d++) { const q = buckets[d]; if (!q) continue;
    for (let k = 0; k < q.length; k++) { const i = q[k]; if (dist[i] !== d) continue; const x = i % N, y = (i / N) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= N || Y >= N) continue;
        const j = Y * N + X, t = w.tile[j], c = passable(t) ? 1 : t <= T.WATER ? 4 : 0; if (!c || d + c >= dist[j] || d + c > 60000) continue;
        dist[j] = d + c; (buckets[d + c] || (buckets[d + c] = [])).push(j); } } }
  return dist;
}
function startHome() {
  if (!act.hero) return;
  guideMark("home");
  if (autoHome) { autoHome = null; toast("หยุดเดินกลับเมือง"); return; }
  if (act.cave) { toast("ออกจากถ้ำก่อน แล้วกดอีกครั้ง"); return; }
  autoHome = { dist: homeField(), stuck: 0, lx: act.hero.x, ly: act.hero.y }; toast("กำลังเดินกลับเมือง · แตะจอหรือกดเดินเพื่อหยุด");
}
function homeInput() {                              // ทิศที่ต้องเดินในเฟรมนี้
  const h = act.hero, nat = sim.nations[me], N = sim.world.n, D = autoHome.dist, x = Math.floor(h.x), y = Math.floor(h.y);
  if (stick || keys.size || act.cave || !h.alive) { autoHome = null; return null; }
  if (Math.hypot(h.x - nat.cx - 0.5, h.y - nat.cy - 2.5) < 1.2) { autoHome = null; toast("ถึงเมืองแล้ว"); return null; }
  let best = D[y * N + x], bx = 0, by = 0;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if ((!dx && !dy) || X < 0 || Y < 0 || X >= N || Y >= N) continue;
    if (dx && dy && (D[y * N + X] === 65535 || D[Y * N + x] === 65535)) continue;      // ไม่ตัดมุมผ่านสิ่งกีดขวาง
    const d = D[Y * N + X]; if (d < best) { best = d; bx = dx; by = dy; } }
  let tx, ty; if (bx || by) { tx = x + bx + 0.5; ty = y + by + 0.5; } else { tx = nat.cx + 0.5; ty = nat.cy + 2.5; }      // อยู่บนช่องที่ไปต่อไม่ได้ (เช่น บินอยู่บนเขา): เล็งตรงไปเมือง
  const mx = tx - h.x, my = ty - h.y, l = Math.hypot(mx, my) || 1;
  if ((autoHome.stuck += frameDt) > 1.5) { if (Math.hypot(h.x - autoHome.lx, h.y - autoHome.ly) < 0.3) { h.x = x + 0.5; h.y = y + 0.5; } autoHome.stuck = 0; autoHome.lx = h.x; autoHome.ly = h.y; }   // ติดขอบช่อง: จัดให้อยู่กลางช่อง
  return { ...input, mx: mx / l, my: my / l };
}

/* ---------- วงรอบหลัก ---------- */
let swN = 0, swPrev = 0, heroAt = 0, bagAt = 0, soloSaved = 0, lootAt = 0;
// วัตถุดิบที่เก็บจากมอน (เหล็ก แก่นดันเจี้ยน) ส่งเข้าคลังประเทศเป็นรอบ ๆ
function flushLoot() { const L = act.loot; if (!L || me < 0 || !(L.iron >= 1 || L.ess >= 1)) return; const i = Math.min(BL.LOOT_IRON, L.iron), e = Math.min(BL.LOOT_ESS, L.ess); L.iron -= i; L.ess -= e; order({ type: "loot", nation: me, iron: i, ess: e }, () => {}); }
// ลำแสงทลายฟ้า (ฝั่งภาพ): จอสั่นตลอดการกวาด และทิ้งรอยไหม้เป็นแนวโค้งตามทางที่ลำแสงผ่าน
let skyFx = null, skyZoom = false, realmZ = 0;
function skyTick(dt) {
  const f = skyFx; f.t += dt; if (f.t > f.on + 0.4) { skyFx = null; return; }
  if (f.t > f.on) return; juice.quake(0.62);
  while (f.nx <= f.t) { const a = f.a0 + f.spin * f.nx, c = Math.cos(a), sn = Math.sin(a); f.nx += 0.25;
    juice.scorch(f.x + c * 3, f.y + sn * 3, a + (Math.random() - 0.5) * 0.04, Math.min(f.len, 36) * (0.8 + Math.random() * 0.2), 20 + Math.random() * 6); }
}
function frameBody(now) {
  const dt = Math.min(0.25, (now - last) / 1000); last = now; frameDt = dt;
  acc += dt * speed;
  let ticks = Math.min(400, Math.floor(acc)); acc -= Math.floor(acc);
  if (!net) while (ticks-- > 0) step(sim);
  weekTick(now);
  if (net) net.smooth(now);                        // ร่างผู้เล่นอื่นเลื่อนลื่นทุกเฟรม
  if (act.hero) {                                  // โหมดสิงร่าง: เดินและสู้แบบเรียลไทม์ กล้องตามตัว
    input.sprint = shiftOn || !!(stick && stick.run); actUpdate(act, stopT > 0 ? (stopT -= dt, dt * 0.08) : dt, autoHome && homeInput() || input); input.potion = input.mana = input.skill = input.alt = input.swap = input.art = input.dash = input.raise = false; input.path = -1; input.wsk = 0; input.trk = -1; input.rune = false; input.aim = null; if (castQ.length) castNow(...castQ.shift()); drawMini(now); partyTick(now);
    if (net && act.hero) syncRivals();
    else if (net && duel) { net.duel({ type: "duelEnd", id: duel.id }); duelGone = duel; duel = null; }      // ออกจากร่างกลางการดวล: ยอมแพ้
    if (now - lootAt > 15000) { lootAt = now; flushLoot(); }
    if (act.swing > swPrev + 0.05) swN = (swN + 1) % 1000; swPrev = act.swing;      // นับท่าฟัน ให้อีกเครื่องเล่นท่าครบทุกครั้ง
    if (net && act.hero && now - heroAt > (duel || act.monsters.some(m => m.pvp && !m.pva) ? 50 : 100)) { heroAt = now; partyAura(); net.hero(heroState(act.hero)); if (now - bagAt > 10000) { bagAt = now; saveBag(); } }
    const k = cam.s / 16 / dpr;                    // ขนาดเอฟเฟกต์เทียบกับตัวละคร
    for (const e of act.events) { const H0 = act.hero, d = !H0 || e.x === undefined ? 0 : Math.hypot(e.x - H0.x, e.y - H0.y); sfx(evSfx(e.type), d < 6 ? 1 : Math.max(0, 1 - (d - 6) / 26)); }      // เสียงตามชนิดเอฟเฟกต์ · ไกลตัวเบาลง
    if (act.hurt > 0.2) { sfx("hurt"); juice.hurt(); }
    for (const e of act.events) {
      if (e.type === "blast") juice.blast(e.x, e.y, e.size || 1, e.el || act.el);
      else if (e.type === "kkill" || e.type === "kkillx") hitStop(e.type === "kkillx" ? 0.11 : 0.06);
      else if (e.type === "dxburst") hitStop(0.1);
      else if (e.type === "apill" && e.size >= 1) hitStop(0.05);
      else if (e.type === "hit") { juice.hit(e.x, e.y, e.ang, e.el, e.crit); if (e.crit && e.own) hitStop(0.045); }
      else if (e.type === "poof") { if (e.kill) { juice.kill(e.x, e.y, e.ang, e.el, e.kill > 1); if (e.own && e.kill > 1) hitStop(0.09); } else juice.poof(e.x, e.y); }
      else if (e.type === "levelup") juice.levelup(e.x, e.y);
      else if (e.type === "dark") juice.blast(e.x, e.y, 0.8, "dark");
      else if (e.type === "summon" || e.type === "rally" || e.type === "form") sfx("skill");
      else if (e.type === "quake" || e.type === "firestorm") juice.blast(e.x, e.y, 1.6, e.type === "quake" ? null : "fire");
    }
    for (const e of act.events) fxl.spawn(e.type, e.x, e.y, e.type === "slash" ? (e.size || 1.7) * 0.3 : e.type === "hit" ? 0.4 : e.type === "levelup" ? 0.8 : (e.size || 1) * 0.55, ANGLED.has(e.type) ? e.ang || 0 : 0, e.o || null);
    for (const e of act.events) burnFrom(e);
    if (act.events.some(e => e.type === "rhslam")) { juice.quake(0.45); hitStop(0.07); }   // หัตถ์ราชันทุ่ม: จอสั่น + หยุดภาพแวบ
    if (act.events.some(e => e.type === "sboom")) juice.quake(0.35);
    if (act.events.some(e => e.type === "sfinal")) { juice.quake(0.5); hitStop(0.08); }
    if (act.events.some(e => e.type === "sdback")) juice.quake(0.15);
    if (act.events.some(e => e.type === "sbreak")) { juice.quake(0.35); hitStop(0.06); }   // ปลดผนึกราชัน: โซ่แตก
    if (act.events.some(e => e.type === "swave")) juice.quake(0.15);
    if (act.events.some(e => e.type === "pqsting" || e.type === "pqrise")) { juice.quake(0.45); hitStop(0.06); }   // ร่างราชินี: ผุด · เหล็กไน
    if (act.events.some(e => e.type === "pburst" || e.type === "pcocout")) juice.quake(0.2);
    if (act.events.some(e => e.type === "dmslam")) { juice.quake(0.8); hitStop(0.12); }   // เผ่าปีศาจ: ทุบสายฟ้ายักษ์ · ร่างผุด · ประตูนรก · พุ่ง · ฟ้าผ่า
    if (act.events.some(e => e.type === "dmrise" || e.type === "dmgate")) { juice.quake(0.5); hitStop(0.07); }
    if (act.events.some(e => e.type === "dmdash" || e.type === "dmbreath")) juice.quake(0.28);
    if (act.events.some(e => e.type === "dmstrike")) juice.quake(0.14);
    if (act.events.some(e => e.type === "scross")) { juice.quake(0.4); hitStop(0.06); }   // ประหารราตรี: ฟันกากบาททีละเส้น   // พายุกริชเงา: กริชกลับเข้ามือ
    if (act.events.some(e => e.type === "sthrust")) { juice.quake(0.2); hitStop(0.05); }   // ก้าวเงาสังหาร: แทงหลัง   // อำนาจผู้ปกครอง: ฟันปิดท้าย
    if (act.events.some(e => e.type === "lroar")) juice.quake(0.4);
    for (const e of act.events) if (e.type === "realm") { juice.quake(0.8); hitStop(0.08); realmZ = 2.6; skyZoom = true; }   // อาณาจักรราชันมรณะ: กระทืบพื้น + ถอยกล้องให้เห็นทั้งเขต
      else if (e.type === "dimopen") { juice.quake(0.7); hitStop(0.08); realmZ = 2; skyZoom = true; }   // มิติน้ำแข็งเปิด
      else if (e.type === "dimbreak") { juice.quake(1); hitStop(0.12); fxl.stopKind("dimopen"); }
      else if (e.type === "realmend") { juice.quake(1); hitStop(0.12); fxl.stopKind("realm"); juice.burnRing(e.x, e.y, (e.o && e.o.r || 160) * 1.5 / 16, 12); }
    for (const e of act.events) if (e.type === "dsky") { const g = act.hero || e; skyFx = { x: g.x, y: g.y, a0: e.ang || 0, spin: e.o.spin || 0, on: e.o.on || 3, len: Math.min(60, (e.o.len || 320) * 3 / 16), t: 0, nx: 0 }; juice.quake(0.9); skyZoom = true; }
    if (net) { evShare(); remoteFx(); }
    flushBurn(); flushRaze();
    act.events.length = 0;
    const h = act.hero;
    if (skyFx) skyTick(dt);
    realmZ = Math.max(0, realmZ - dt);
    if (skyZoom) { const zt = viewPx * dpr * (skyFx ? 0.7 : realmZ > 0 ? 0.68 : 1); if (!skyFx && !realmZ && Math.abs(cam.s - zt) < 0.05) { skyZoom = false; cam.s = zt; } else { const ns = cam.s + (zt - cam.s) * Math.min(1, dt * (skyFx || realmZ ? 3 : 1.5)); cam.x = cv.width / 2 - (cv.width / 2 - cam.x) * ns / cam.s; cam.y = cv.height / 2 - (cv.height / 2 - cam.y) * ns / cam.s; cam.s = ns; } }      // ลำแสงทลายฟ้า: ดึงกล้องถอยออกให้เห็นแนวทำลาย แล้วค่อยคืน
    if (h) { const sf = specFocus() || h, tx = cv.width / 2 - sf.x * cam.s, ty = cv.height / 2 - (sf.y - 0.6) * cam.s; cam.x += (tx - cam.x) * Math.min(1, dt * 8); cam.y += (ty - cam.y) * Math.min(1, dt * 8); renderHud(); }
  }
  caveUi();
  if (act.fallen) reincarnate();
  if (lvSet && act.hero) applyLvSet();
  if (lvGrant && act.hero) applyGrant();
  if (!net && me >= 0 && !act.cave && sim.t % 120 === 0 && sim.t !== soloSaved) { soloSaved = sim.t; const sw = act.hero && act.wcls ? act.hero : null; if (sw) sw.cls = act.base; try { localStorage.setItem("seven-solo", JSON.stringify({ n, snap: serializeSim(sim, origTiles), me, bag: act.bag, army: armySave() })); } catch { /* หน้านี้ไม่มีที่เก็บ เล่นได้แต่ไม่บันทึก */ } if (sw) sw.cls = act.wcls; }
  const c = clock(sim.t);
  if (c.season !== paintedSeason) { paintOverview(c.season); sim.dirty.length = 0; }
  else if (sim.dirty.length) repaintDirty(c.season);
  for (const e of sim.events) {
    if (e.type === "built") { fxl.burst(e.x, e.y); if (me >= 0 && sim.bgrid[e.y * n + e.x] >= 0 && sim.buildings[sim.bgrid[e.y * n + e.x]].nation === me) sfx("build"); }
    else if (e.type === "clash") { if (!act.cave) fxl.spawn("hit", e.x, e.y - 0.4, 0.4, 0); }
    else if (e.type === "cannon") { const now = performance.now(); if (e.ship) shipFire.set(e.ship, { t: now, dir: e.tx >= e.x ? 1 : -1 }); if (shots.length < 24) shots.push({ ...e, t: now }); }
    else if (e.type === "sink") { if (wrecks.length < 8) wrecks.push({ ...e, t: performance.now() }); fxl.spawn("blast", e.x, e.y - 0.3, 0.9); }
    else if (e.type === "landing") fxl.burst(e.x + 0.5, e.y + 0.5);
    else if (e.type === "siege") { fxl.spawn("hit", e.x + 0.5, e.y + 0.4, 0.7, 0); fxl.spawn("blast", e.x + 0.5, e.y + 0.6, 0.5); }
    else if (e.type === "season") seasonReset();
    else if (e.type === "win" && started) { const w = sim.nations[e.nation]; sfx(e.nation === me ? "level" : "horn"); if (!act.hero) choose(e.nation === me ? "คุณชนะฤดูกาลนี้" : `${w.name}ชนะฤดูกาลนี้`, `${sim.realm.winner.how} · โลกใหม่จะเริ่มในอีก 1 วันในเกม ทุกประเทศเริ่มต้นใหม่พร้อมกัน ของในกระเป๋าผู้ปกครองยังอยู่`, [{ html: "<b>รับทราบ</b>", fn: () => {} }]); }
    else if (e.type === "fire") fxl.spawn("tfire", e.x + 0.5, e.y + 0.75, 0.55);      // ป่าที่โดนเผา: เปลวลุกแล้วมอด (housefire.js)
    else if (e.type === "news" && e.item.nation === me && started) { showNews(e.item); sfx(e.item.key === "raid" || e.item.key === "war" || e.item.key === "boss" ? "horn" : e.item.tone === "bad" ? "bad" : "good"); }
  }
  sim.events.length = 0;
  const lk = cv.clientWidth + "x" + cv.clientHeight;
  if (lk !== layoutKey) { layoutKey = lk; const ow = cv.width, oh = cv.height; resize(); if (ow > 0 && started) { cam.x += (cv.width - ow) / 2; cam.y += (cv.height - oh) / 2; } }
  juice.tick(dt, act.hero ? act.zones : null);
  const sh = act.hero ? juice.offset(14 * dpr) : [0, 0]; cam.x += sh[0]; cam.y += sh[1];
  try { draw(c); } finally { cam.x -= sh[0]; cam.y -= sh[1]; }
  if (now - uiAt > 250) { uiAt = now; renderUI(c); }
}
// ถ้ามีข้อผิดพลาดในเฟรมใด เกมต้องไม่ค้างทั้งจอ: แจ้งข้อความให้เห็นแล้วเดินเฟรมต่อไป
let frameErr = "", frameErrN = 0;
let stopT = 0, stopAt = 0;                         // จังหวะหยุดตอนคริ/ล้มตัวใหญ่ (ฝั่งแสดงผล): เวลาต่อสู้เดินช้าลงชั่วพริบตา เว้นช่วงไม่ให้หน่วงตอนตีรัว
const hitStop = t => { const n = performance.now(); if (n - stopAt > 350) { stopAt = n; stopT = t; } };
function frame(now) {
  if (ecoOn && now - ecoLast < 30) { requestAnimationFrame(frame); return; } ecoLast = now;      // ประหยัดแบต: ข้ามเฟรมให้เหลือราว 30 ภาพต่อวินาที (จอ 60/90/120 Hz ได้ผลเท่ากัน)
  try { frameBody(now); guideTick(now); perfTick(frameDt); hudTick(now); }
  catch (e) { const m = String(e && e.message || e); frameErrN++; if (m !== frameErr || frameErrN % 600 === 0) { frameErr = m; console.error(e); try { toast(`เกิดข้อผิดพลาด: ${m.slice(0, 90)} · แจ้งผู้ทำเกมได้เลย`, "bad"); } catch (_) {} } }
  requestAnimationFrame(frame);
}
// ฤดูกาลใหม่: โลกถูกสร้างใหม่ในตัวจำลองแล้ว ล้างสิ่งที่หน้าจอจำไว้
function seasonReset() {
  if (act.hero) { leave(act); $("stage").classList.remove("hero"); stick = null; input.mx = input.my = 0; heroUiOff(); $("ctl").style.display = "block"; $("feed").style.display = "flex"; }
  sel = null; renderCard(); roadKey = ""; smoothMap.clear(); setMode(null);
  if (me >= 0) { focusNation(sim.nations[me]); sel = null; renderCard(); toast(`ฤดูกาลที่ ${sim.realm.season} เริ่มแล้ว`); seenSave(); }
}
// สรุป "ตอนคุณไม่อยู่": จำสถานะล่าสุดไว้ในเครื่อง กลับมาแล้วเทียบให้ดู
const seenKey = () => `seven-seen:${net ? net.room : "solo"}:${me}`;
function seenSave() { if (me < 0) return; const nat = sim.nations[me]; try { localStorage.setItem(seenKey(), JSON.stringify({ t: sim.t, season: sim.realm.season, pop: nat.pop, gold: Math.floor(nat.gold), food: Math.round(nat.food), troops: nat.troops, bld: sim.buildings.reduce((a, b) => a + (b.nation === me && b.type !== "gone" && b.type !== "site"), 0), renown: nat.renown })); } catch { /* ไม่มีที่เก็บ */ } }
// ฤดูกาลใหม่เริ่มระหว่างที่ไม่อยู่ (โลกเริ่มใหม่ รายงานของ away.js หายไปด้วย): บอกจากค่าที่จำไว้ในเครื่อง
function awayReport() {
  let o = null; try { o = JSON.parse(localStorage.getItem(seenKey()) || "null"); } catch { /* ไม่มีที่เก็บ */ }
  seenSave();
  if (o && o.season !== sim.realm.season) choose("ตอนคุณไม่อยู่", `ฤดูกาลที่ ${sim.realm.season} เริ่มไปแล้ว`, [{ html: `<b>ฤดูกาลใหม่</b><span>ทุกประเทศเริ่มต้นใหม่พร้อมกัน</span>`, off: true, fn: () => {} }, { html: "<b>เข้าเมือง</b>", fn: () => {} }]);
}
// รายงานตอนกลับมาจากออฟไลน์ (away.js): โลกสรุปไว้ใน nat.awayRep ตอนกลับมาออนไลน์ แสดงครั้งเดียวต่อรายงาน
const repKey = () => `seven-rep:${net ? net.room : "solo"}:${me}`;
function repCheck() {
  if (me < 0 || !started || act.hero || act.cave) return;
  const R = sim.nations[me].awayRep; if (!R) return;
  let last = -1; try { last = +(localStorage.getItem(repKey()) || -1); } catch { /* ไม่มีที่เก็บ */ }
  if (last === R.to || $("pick").style.display !== "none") return;
  try { localStorage.setItem(repKey(), String(R.to)); } catch { /* ไม่มีที่เก็บ */ }
  showAwayRep(R);
}
function showAwayRep(R) {
  const B = R.before, N = R.now, sg = v => (v > 0 ? `+${v}` : `${v}`);
  const ch = k => `${B[k]}\u00a0→\u00a0${N[k]}${N[k] !== B[k] ? `\u00a0(${sg(N[k] - B[k])})` : ""}`;
  const row = (html, span) => ({ html: `<b>${html}</b><span>${span}</span>`, off: true, fn: () => {} });
  const items = [];
  if (N.clv > B.clv) items.push(row(`${ic("crown")}เลื่อนขั้นเป็น${CITY[N.clv - 1].name}`, `จาก${CITY[B.clv - 1].name}`));
  items.push(row(`${ic("pop")}ประชากร ${ch("pop")}`, `เกิด ${R.born} · ตาย ${R.died}`));
  items.push(row(`${ic("build")}อาคาร ${ch("bld")}`, `สร้างเสร็จ ${R.built}${N.ruin ? ` · พัง ${N.ruin} (ซ่อมฟรี)` : ""}`));
  items.push(row(`${ic("food")}อาหาร ${ch("food")}`, `${ic("wood")}ไม้ ${ch("wood")}`));
  items.push(row(`${ic("gold")}ทอง ${ch("gold")}`, `${ic("stone")}หิน ${ch("stone")} · เหล็ก ${ch("iron")}`));
  items.push(row(`${ic("troop")}หน่วยพิเศษ ${ch("troops")}`, `${ic("crown")}บารมี ${ch("renown")}`));
  const log = R.log.slice(-8).reverse();
  for (const x of log) items.push({ html: `<b style="color:${x.tone === "bad" ? "#ff9a8a" : x.tone === "good" ? "#b9e6a8" : "inherit"}">${esc(x.title)}</b><span>วันที่ ${Math.floor(x.t / CFG.DAY) + 1} · ${esc(x.text)}</span>`, off: true, fn: () => {} });
  items.push({ html: "<b>เข้าเมือง</b>", fn: () => {} });
  const bad = R.log.filter(x => x.tone === "bad").length;
  choose("ตอนคุณไม่อยู่", `ไม่อยู่ ${awayLen(R)} · ประชากร ${sg(N.pop - B.pop)} คน · ${R.log.length ? `ข่าวสำคัญ ${R.log.length} เรื่อง (ร้าย ${bad})` : "ไม่มีเรื่องสำคัญ"}`, items);
}
let started = false;
function begin() { if (started) return; started = true; sim.events.length = 0; requestAnimationFrame(frame); }
function startSolo() {
  sim.events.length = 0; sim.dirty.length = 0;
  begin(); pickNation();
}
/* ---------- โหมดหลายคน ---------- */
// ร่างที่ผู้เล่นประเทศอื่นสิงอยู่ กลายเป็นเป้าโจมตีได้ (ยกเว้นประเทศที่มีสนธิสัญญา) ความเสียหายส่งให้เครื่องของเขาตัดสิน
// ใครอยู่ในถ้ำ/ดันเจี้ยน (เราหรือเขา) ตีกันไม่ได้: พิกัดในถ้ำไม่ใช่พิกัดโลก และคนในถ้ำมองไม่เห็นคนข้างนอก
let pvpAt = 0, pvpWarnAt = 0, duel = null, duelGone = null;       // duel = { id, foe, t0 } การดวลในสนามประลองที่กำลังเล่น
// สนามประลอง: ใช้เลเวล ของ สกิล และกองทัพจริงของเรา · แพ้ไม่ตาย ของไม่ตก
const duelLive = new Map();                       // การดวลที่กำลังเล่นอยู่ในห้อง (id → { a, b }) ให้คนอื่นเข้าดู
function duelWatch(id) {
  const d = duelLive.get(id), h = act.hero; if (!d) return toast("การดวลนี้จบแล้ว", "bad"); if (!h) return toast("เข้าร่างผู้กล้าก่อน", "bad"); if (act.cave) return toast("ออกจากถ้ำหรือด่านที่อยู่ก่อน", "bad");
  closeSheet(); enterCave(act, 7000 + id % 40, 1, "สนามประลอง", { tag: "arena", arid: 5e8 + id, spec: 1, watch: id, side: 2, lvl: h.lvl });
  toast(`กำลังดู ${sim.nations[d.a].name} ดวลกับ ${sim.nations[d.b].name} · คู่ดวลมองไม่เห็นเรา กดออกจากถ้ำเมื่อดูพอ`, "good");
}
// ผู้ชม: กล้องตามจุดกึ่งกลางของคู่ดวล (ไม่เจอคู่ดวล = ตามตัวเราเอง)
function specFocus() {
  const I = act.cave && act.cave.inst; if (!I || !I.spec) return null; let x = 0, y = 0, k = 0;
  for (const q of sim.people) if (q.controlled && q.alive && q.rh && q.rh.cv && q.rh.cv[0] === I.arid) { x += q.rh.cv[1]; y += q.rh.cv[2]; k++; }
  return k ? { x: x / k, y: y / k } : null;
}
function duelPick() {
  if (!net) return toast("สนามประลองใช้ได้ในห้องออนไลน์", "bad"); if (!act.hero) return toast("เข้าร่างผู้กล้าก่อน", "bad"); if (act.cave) return toast("ออกจากถ้ำหรือด่านที่อยู่ก่อน", "bad");
  net.duel({ type: "duelList" });
  const L = sim.people.filter(q => q.controlled && q.alive && q.nation !== me && q.cls);
  choose("สนามประลอง · ท้าดวล", L.length ? "เลือกคู่ดวล ใช้เลเวล ของ และสกิลจริงของทั้งคู่ · แพ้ไม่ตาย ของไม่ตก" : "ยังไม่มีผู้เล่นอื่นเข้าร่างผู้กล้าอยู่ตอนนี้", [
    ...[...duelLive].filter(([, d]) => d.a !== me && d.b !== me).map(([id, d]) => ({ html: `<b>เข้าดู: ${sim.nations[d.a].name} ดวลกับ ${sim.nations[d.b].name}</b><span>กำลังสู้กันอยู่ตอนนี้</span>`, fn: () => duelWatch(id) })),
    ...L.map(q => ({ html: `<b>${sim.nations[q.nation].name} · ${q.name}</b><span>เลเวล ${q.lvl} · ${CLASSES[q.cls] ? CLASSES[q.cls].name : ""}</span>`, fn: () => { net.duel({ type: "duel", to: q.nation }); toast("ส่งคำท้าแล้ว รออีกฝ่ายตอบรับ"); } })),
    { html: "<b>ปิด</b>", fn: () => {} }], () => {});
}
function duelMsg(m) {
  if (m.type === "duelNo") return toast(m.text || "คำท้าถูกปฏิเสธ", "bad");
  if (m.type === "duelLive") { const fresh = !duelLive.has(m.id); duelLive.set(m.id, { a: m.a, b: m.b }); if (fresh && m.a !== me && m.b !== me && m.a >= 0 && sim.nations[m.a] && sim.nations[m.b]) toast(`${sim.nations[m.a].name} ดวลกับ ${sim.nations[m.b].name} · เข้าดูได้ที่เมนูสมาคมนักล่า > สนามประลอง`); return; }
  if (m.type === "duelDone") { const d = duelLive.get(m.id); duelLive.delete(m.id);
    if (act.cave && act.cave.inst && act.cave.inst.watch === m.id) { leaveCave(act); toast(`จบการดวล: ${sim.nations[m.win] ? sim.nations[m.win].name : "?"} ชนะ`, "good"); sfx("level"); } return; }
  if (m.type === "duelAsk") {
    if (!act.hero || act.cave) { net.duel({ type: "duelAns", id: m.id, ok: 0 }); return toast(`${m.name} ท้าดวล แต่ตอนนี้เรารับไม่ได้ (ต้องอยู่ในร่างผู้กล้าและไม่อยู่ในถ้ำ)`); }
    sfx("good"); return choose(`${m.name} ท้าดวล!`, "เข้าสนามประลองด้วยเลเวล ของ และสกิลจริงของเรา · แพ้ไม่ตาย ของไม่ตก", [{ html: "<b>รับคำท้า</b>", fn: () => net.duel({ type: "duelAns", id: m.id, ok: act.hero && !act.cave ? 1 : 0 }) }, { html: "<b>ปฏิเสธ</b>", fn: () => net.duel({ type: "duelAns", id: m.id, ok: 0 }) }], () => net.duel({ type: "duelAns", id: m.id, ok: 0 }));
  }
  if (m.type === "duelGo") {
    const h = act.hero; if (!h || act.cave) return net.duel({ type: "duelEnd", id: m.id });
    closeSheet(); duel = { id: m.id, foe: m.foe, t0: performance.now() + 4000 };
    enterCave(act, 7000 + m.id % 40, 1, "สนามประลอง", { tag: "arena", duel: m.id, arid: 5e8 + m.id, side: m.side, lvl: h.lvl });
    h.hp = maxHp(act, h); act.mp = SK.manaMax(act.bag, h.lvl);
    return toast(`ดวลกับ${sim.nations[m.foe].name} · เริ่มใน 4 วินาที`, "good");
  }
  if (m.type === "duelEnd") {
    const D0 = duel && duel.id === m.id ? duel : duelGone && duelGone.id === m.id ? duelGone : null; if (!D0) return; const duelFoe = D0.foe; duel = null; duelGone = null;
    if (act.cave && act.cave.inst && act.cave.inst.duel === m.id) leaveCave(act);
    const h = act.hero, hh = HN.H(act.bag); if (h) h.hp = maxHp(act, h);
    const wn = sim.nations[m.win], fn = sim.nations[m.win === me ? (duelFoe ?? -1) : m.win];      // ผลดวลขึ้นเป็นหน้าต่าง (เดิมเป็นข้อความสั้นที่โดนข้อความแชตทับทันที)
    if (m.win === me) { hh.duW = (hh.duW || 0) + 1; sfx("level"); choose("🏆 ชนะการดวล!", `คุณชนะ${fn ? fn.name : "คู่ดวล"} · สถิติ ชนะ ${hh.duW} แพ้ ${hh.duL || 0}`, [{ html: "<b>ตกลง</b>", fn: () => {} }], () => {}); }
    else { hh.duL = (hh.duL || 0) + 1; sfx("bad"); choose("แพ้การดวล", `${wn ? wn.name : "คู่ดวล"} ชนะ · ของและเลเวลไม่หาย · สถิติ ชนะ ${hh.duW || 0} แพ้ ${hh.duL}`, [{ html: "<b>ตกลง</b>", fn: () => {} }], () => {}); }
    saveBag();
  }
}
act.onDuelLose = () => { if (net && duel) net.duel({ type: "duelEnd", id: duel.id }); };
const rhCave = p => !!(p.rh && (p.rh.ic || p.rh.cv));       // ผู้เล่นคนนั้นอยู่ในถ้ำ (ic) หรือดันเจี้ยนปาร์ตี้ (cv)
const pvpFx = m => { for (let i = 0; i < (m.brk || 0); i++) breakBone(act); if (m.kb) shove(act, m.kb[0], m.kb[1]); if (m.ice) iceSlow(act); if (m.tomb) tombHit(act, m.tomb[0], m.tomb[1], m.tomb[2], m.tomb[3]); if (m.cut) tombCut(act, m.cut); if (m.roar) roarStun(act, m.roar[0], m.roar[1], m.roar[2], 1.5); };      // ผลพิเศษจากสกิลของผู้เล่นอื่น
const alDmg = pid => { const al = []; for (const m of act.monsters) if (m.pva && m.pvp === pid && m.pvpDmg > 0 && al.length < 24) { al.push([m.pva, Math.round(m.pvpDmg)]); m.pvpDmg = 0; } return al.length ? al : undefined; };   // ดาเมจที่ทหารอัญเชิญของผู้เล่นนั้นโดน (ส่งไปพร้อมกัน)
// เลือดคู่ต่อสู้: ตีโดนแล้วหลอดลดทันทีบนเครื่องเรา (ไม่รอเครื่องอีกฝ่ายตอบ) ค้างค่าที่ลดไว้จนข้อมูลจริงตามมาทัน
function rivalHp(m, rh, now) {                     // ดาเมจที่ตีไปแต่เครื่องอีกฝ่ายยังไม่ตอบ: หักไว้ก่อนตามอัตราที่เคยเห็นจริง (เกราะ/ลดดาเมจของเขา)
  const r = Math.max(1, rh.hp || 1), Q = m.pq || (m.pq = []);
  if (m.pvPred > 0) { Q.push([now, m.pvPred]); m.pvPred = 0; }
  if (m.rhs !== undefined && r < m.rhs) {          // เลือดจริงลดแล้ว: ถือว่าครอบคลุมการตีที่เก่ากว่าครึ่งรอบไป-กลับ
    if (Q.length) m.prt = Math.max(30, Math.min(600, (m.prt || 150) * 0.7 + (now - Q[0][0]) * 0.3));   // เวลาไป-กลับโดยประมาณ
    let S = 0; while (Q.length && Q[0][0] < now - (m.prt || 150) * 0.5) S += Q.shift()[1];
    if (S > 0) m.pk = Math.max(0.05, Math.min(1.2, (m.pk || 0.7) * 0.6 + (m.rhs - r) / S * 0.4));
  }
  m.rhs = r; while (Q.length && Q[0][0] < now - 900) Q.shift();
  let P = 0; for (const e of Q) P += e[1];
  m.hp = Math.max(1, Math.round(r - P * (m.pk || 0.7)));
}
function syncRivals() {
  const h = act.hero, now = performance.now();
  if (act.cave) {
    const ar = duel && act.cave.inst && act.cave.inst.duel === duel.id ? act.cave.inst.arid : 0, p = ar && sim.people.find(q => q.controlled && q.alive && q.nation === duel.foe && q.rh && q.rh.cv && q.rh.cv[0] === ar);
    let m = act.monsters.find(q => q.pvp);
    if (!p) { for (let i = act.monsters.length - 1; i >= 0; i--) if (act.monsters[i].pvp) act.monsters.splice(i, 1); }
    else { if (!m) { m = { id: 100000 + p.id, kind: "rival", lvl: p.lvl, x: 0, y: 0, hp: 1, max: 1, dmg: 0, cd: 0, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, pvp: p.id }; act.monsters.push(m); }
      m.x = p.rh.cv[1]; m.y = p.rh.cv[2]; m.max = p.rh.max || 100; rivalHp(m, p.rh, now); m.lvl = p.lvl;
      if (now < duel.t0) { m.pvpDmg = m.pvpBrk = m.pvpIce = m.pvpCut = 0; m.pvpKb = m.pvpTomb = m.pvpRoar = null; } else if ((m.pvpDmg > 0 || m.pvpBrk > 0 || m.pvpKb || m.pvpIce || m.pvpTomb || m.pvpCut || m.pvpRoar) && now - pvpAt > 70) { pvpAt = now; net.pvp(p.id, Math.round(m.pvpDmg || 0), { brk: m.pvpBrk || undefined, kb: m.pvpKb || undefined, ice: m.pvpIce || undefined, tomb: m.pvpTomb || undefined, cut: m.pvpCut || undefined, roar: m.pvpRoar || undefined }); m.pvpDmg = m.pvpBrk = m.pvpIce = m.pvpCut = 0; m.pvpKb = m.pvpTomb = m.pvpRoar = null; } }
    if (duel && now > duel.t0 && !duel.go) { duel.go = 1; toast("เริ่มดวล!", "good"); sfx("level"); }
    return;
  }
  if (duel) { net.duel({ type: "duelEnd", id: duel.id }); duelGone = duel; duel = null; }      // หลุดออกจากสนามกลางคัน: ถือว่ายอมแพ้ (ยังรอผลจากเซิร์ฟเวอร์มาแสดง)
  for (const p of sim.people) {
    if (!p.controlled || !p.alive || p.nation === me || !p.cls || !p.rh || rhCave(p) || allied(sim, me, p.nation)) continue;
    let m = act.monsters.find(q => q.pvp === p.id && !q.pva);
    if (!m && Math.hypot(p.x - h.x, p.y - h.y) < 24) { m = { id: 100000 + p.id, kind: "rival", lvl: p.lvl, x: p.x, y: p.y, hp: 1, max: 1, dmg: 0, cd: 0, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, pvp: p.id }; act.monsters.push(m); }
    if (m) { m.x = p.x; m.y = p.y; m.max = p.rh.max || 100; rivalHp(m, p.rh, now); }
    if (Array.isArray(p.rh.al)) for (const e of p.rh.al) {        // ทหารอัญเชิญของผู้เล่นศัตรู: เป้าที่ตีได้ ดาเมจส่งไปให้เครื่องเจ้าของตัดสิน
      if (!(e[5] > 0) || !MONSTERS[e[2]] || Math.hypot(e[0] - h.x, e[1] - h.y) > 24) continue;
      let u = act.monsters.find(q => q.pvp === p.id && q.pva === e[5]);
      if (!u) { u = { id: 300000 + p.id * 1000 + (e[5] % 1000), kind: e[2], lvl: p.lvl, x: e[0], y: e[1], hp: 1, max: 1, dmg: 0, cd: 0, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, pvp: p.id, pva: e[5] }; act.monsters.push(u); }
      u.x = e[0]; u.y = e[1]; u.seen = now; u.max = Math.max(50, Math.round((p.rh.max || 100) * 0.5)); u.hp = Math.max(1, Math.round(u.max * (e[3] || 1) / 100));   // เลือดตัวแทน: ครึ่งหนึ่งของเจ้าของ × % ที่ส่งมา (ใช้คิดเพดานดาเมจ)
    }
  }
  for (let i = act.monsters.length - 1; i >= 0; i--) {
    const m = act.monsters[i]; if (!m.pvp) continue;
    const p = sim.people.find(q => q.id === m.pvp);
    if (!p || !p.alive || !p.controlled || rhCave(p) || allied(sim, me, p.nation) || Math.hypot(p.x - h.x, p.y - h.y) > 30) { act.monsters.splice(i, 1); continue; }
    if (m.pva) { if (now - m.seen > 600 || Math.hypot(m.x - h.x, m.y - h.y) > 30) act.monsters.splice(i, 1); continue; }     // ตัวที่หายจากรายการ (ตาย/ไกล) ลบทิ้ง · ส่งดาเมจรวมทีหลัง
    if ((m.pvpDmg > 0 || m.pvpBrk > 0 || m.pvpKb || m.pvpIce || m.pvpTomb || m.pvpCut || m.pvpRoar || act.monsters.some(q => q.pva && q.pvp === p.id && q.pvpDmg > 0)) && now - pvpAt > 70) { pvpAt = now; net.pvp(p.id, Math.round(m.pvpDmg || 0), { al: alDmg(p.id), brk: m.pvpBrk || undefined, kb: m.pvpKb || undefined, ice: m.pvpIce || undefined, tomb: m.pvpTomb || undefined, cut: m.pvpCut || undefined, roar: m.pvpRoar || undefined }); m.pvpDmg = m.pvpBrk = m.pvpIce = m.pvpCut = 0; m.pvpKb = m.pvpTomb = m.pvpRoar = null; }
  }
  if (now - pvpAt > 70) for (const m0 of act.monsters) if (m0.pva && m0.pvpDmg > 0 && !act.monsters.some(q => q.pvp === m0.pvp && !q.pva)) {   // เจ้าของอยู่นอกระยะ (ไม่มีร่างให้ตี): ส่งแต่ดาเมจทหาร
    pvpAt = now; net.pvp(m0.pvp, 0, { al: alDmg(m0.pvp) }); break; }

}
function startNet(room, name, pin) {
  const beastAt = new Map();
  net = createNet(sim, {
    init(m, first) {
      if (m.snap && m.snap.n && m.snap.n !== n) { location.reload(); return; }      // เซิร์ฟเวอร์เป็นแผนที่ขนาดใหม่แต่หน้านี้ยังเป็นโค้ดเก่า: โหลดหน้าใหม่
      if (m.save && m.save.fog) fog.srv = m.save.fog;
      if (m.grant) lvGrant = m.grant;
      if (m.top > 0) srvTop = m.top;
      if (m.lvSet) { lvSet = m.lvSet; lvGrant = 0; }
      if (m.save && first) { if (m.save.bag) Object.assign(act.bag, m.save.bag); if (Array.isArray(m.save.army)) { act.army = m.save.army; fireUp(act.army); } }
      for (const mo of act.monsters) if (mo.beast) { const nb = sim.beasts.find(b => b.id === mo.beast.id); if (nb) { mo.beast = nb; nb.wrapped = true; } else mo.beast = { id: -1, gone: true, hp: 0 }; }
      if (act.hero) {                                // ซิงก์ใหม่ระหว่างสิงร่าง: ย้ายไปใช้วัตถุร่างตัวใหม่ คงสถานะที่เล่นอยู่
        const old = act.hero, np = sim.people.find(q => q.id === old.id);
        if (!np || !np.alive) unpossess();
        else { np.x = old.x; np.y = old.y; np.hp = old.hp; np.lvl = old.lvl; np.xp = old.xp; act.hero = np; if (!np.controlled) { np.controlled = true; net.order({ type: "possess", nation: me, person: np.id }); } }
      }
      begin();
      if (Array.isArray(m.chat) && first) { chatLog.length = 0; chatLog.push(...m.chat); }
      if (m.nation >= 0) { if (me < 0) { rule(m.nation); toast(`ยินดีต้อนรับกลับ ${name}`); awayReport(); } }
      else if (first) pickNation();
      if (!first) toast("ซิงก์โลกกับเซิร์ฟเวอร์แล้ว");
    },
    unclaimed() { unrule(); },
    claimed(m) { if (m.ok) { rule(m.nation); toast("เริ่มปกครองแล้ว เพื่อนเข้าห้องเดียวกันด้วยรหัสห้องนี้"); incarnate(); } else pickNation("ประเทศนั้นมีคนเลือกไปแล้ว เลือกประเทศอื่น"); },
    players() { if ($("pick").style.display !== "none" && me < 0) pickNation(); },
    cmd() {},
    duel(m) { duelMsg(m); },
    down(text) { toast(text); },
    pvp(m) {                                       // ถูกผู้เล่นอื่นตี: ไม่รับตอนเราอยู่ในถ้ำ หรือคนตีอยู่ไกลเกินจริง
      if (m.duel) { if (duel && duel.id === m.duel && act.cave && performance.now() >= duel.t0) { strike(act, m.dmg, m.by); pvpFx(m); } return; }
      const h = act.hero; if (!h || act.cave || (Number.isFinite(m.x) && Number.isFinite(m.y) && Math.hypot(m.x - h.x, m.y - h.y) > (m.al ? 40 : 18))) return;
      if (Array.isArray(m.al)) for (const [id, d] of m.al) { const u = act.allies.find(q => q.id === id && q.hp > 0); if (u) { u.hp -= d; u.flash = 0.14; act.texts.push({ x: u.x, y: u.y - 0.8, text: String(d), color: "#ffb0a0", t: 0, big: 1 }); } }   // ทหารอัญเชิญของเราโดนผู้เล่นศัตรูตี
      if (!(m.dmg > 0)) return;
      strike(act, m.dmg, m.by); pvpFx(m); const now = performance.now(); if (act.hero && now - pvpWarnAt > 8000) { pvpWarnAt = now; toast(`โดน${m.by}โจมตี!`, "bad"); }
    },
    chat(m) { chatLog.push(m); if (chatLog.length > 80) chatLog.shift(); if (!(sheetOpen && tab === "news" && sub === "chat")) toast(`${m.name}: ${m.text}`); sfx("click"); },
    ping(m) { pings.push({ x: m.x, y: m.y, t: performance.now(), color: m.nation >= 0 ? sim.nations[m.nation].color : "#fff", name: m.name }); sfx("good"); toast(`${m.name} ปักหมุดบนแผนที่`); },
    kicked(text) { choose("หลุดจากห้อง", text, [{ html: "เข้าใหม่", fn: () => location.reload() }]); },
  });
  act.onPylon = (b, k, dmg) => net.order({ type: "pylon", id: b.id, k, dmg });
  act.onBeast = (b, m, dead) => {                  // รายงานผลการสู้กับผู้บุกรุกให้เซิร์ฟเวอร์ ไม่เกิน 3 ครั้งต่อวินาทีต่อตัว
    const now = performance.now();
    if (!dead && now - (beastAt.get(b.id) || 0) < 350) return;
    beastAt.set(b.id, now);
    if (b.world) {                                 // บอสโลก: ส่งเฉพาะความเสียหายที่เราทำเพิ่ม เพราะหลายคนตีพร้อมกัน
      const d = Math.round((m.rep === undefined ? b.hp : m.rep) - Math.max(0, m.hp)); if (d <= 0 && !dead) return;
      m.rep = Math.max(0, m.hp); const el = m.lel; m.lel = null; return net.order(el ? { type: "beast", id: b.id, dmg: Math.max(0, d), el } : { type: "beast", id: b.id, dmg: Math.max(0, d) });
    }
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
  $("lgo").disabled = !online; $("lsolo").className = online ? "" : "go"; box.style.display = "flex";
  $("lgo").onclick = () => {
    const name = $("lname").value.trim().slice(0, 16), room = $("lroom").value.trim().toLowerCase();
    if (!name) return ($("lnote").textContent = "ใส่ชื่อก่อน");
    if (!/^[a-z0-9ก-๙_-]{1,24}$/.test(room)) return ($("lnote").textContent = "รหัสห้องใช้ตัวอักษร ตัวเลข ขีด ได้ไม่เกิน 24 ตัว ห้ามเว้นวรรค");
    try { localStorage.setItem("seven-login", JSON.stringify({ name, room })); } catch { /* จำชื่อไม่ได้ก็เล่นต่อได้ */ }
    box.style.display = "none"; startNet(room, name, $("lpin").value);
  };
  $("lsolo").onclick = () => { box.style.display = "none"; startSolo(); };
  let save = null; try { save = JSON.parse(localStorage.getItem("seven-solo") || "null"); } catch { /* ไม่มีที่เก็บ */ }
  if (save && save.snap && save.n !== n) { Object.assign(act.bag, save.bag || {}); save = null; }      // เกมที่บันทึกไว้เป็นแผนที่ขนาดเก่า: เริ่มโลกใหม่ เก็บไว้แต่ของติดตัว
  if (save && save.snap) { $("lcont").style.display = ""; $("lcont").onclick = () => { box.style.display = "none"; restoreInto(sim, save.snap, origTiles); Object.assign(act.bag, save.bag || {}); act.army = save.army || []; fireUp(act.army); begin(); rule(save.me); toast("โหลดเกมที่บันทึกไว้แล้ว"); }; }
}
window.addEventListener("pointerdown", e => { unlock(); if (e.target.closest && e.target.closest("button")) sfx("click"); }, true);
// ปุ่มตั้งค่ามุมขวาบน: เสียง คู่มือ และเมนูประเทศ
function settings() {
  const items = [{ html: `<b>${ic(soundOn() ? "sound" : "mute", 20)} เสียง: ${soundOn() ? "เปิด" : "ปิด"}</b><span>แตะเพื่อ${soundOn() ? "ปิด" : "เปิด"}เสียงและเพลง</span>`, fn: () => { toggleSound(); settings(); } },
    { html: `<b>${ic("quest", 20)} คู่มือเริ่มต้น: ${guide.off ? "ปิด" : "เปิด"}</b><span>ทิปบรรทัดเดียวด้านบนกับลูกศรชี้ปุ่มที่ต้องกดต่อ</span>`, fn: () => {
      if (guide.off && (guide.f.done || GUIDE.every(g => g[2]()))) { toast("ทำคู่มือครบทุกขั้นแล้ว"); return settings(); }
      guide.off = !guide.off; guide.shown = -1; guide.at = 0; guideSave(); toast(guide.off ? "ปิดคู่มือแล้ว" : "เปิดคู่มือแล้ว"); } }];
  if (me >= 0 && !act.hero) items.push({ html: `<b>${ic("crown", 20)} เมนูประเทศ</b><span>มหาวิหาร ของวิเศษ และเรื่องใหญ่ของประเทศ</span>`, fn: () => grandMenu() });
  items.push({ html: `<b>${ic("info", 20)} มีอะไรใหม่</b><span>เวอร์ชัน ${VERSION}</span>`, fn: () => whatsNew() });
  choose("ตั้งค่า", `เวอร์ชัน ${VERSION}`, items, () => {});
}
function whatsNew() { choose(`มีอะไรใหม่ · เวอร์ชัน ${VERSION}`, "", WHATS_NEW.flatMap(([v, L]) => L.map(t => ({ html: `<b>${t}</b><span>${v}</span>`, fn: () => whatsNew() }))), () => {}); }
// เข้าเกมครั้งแรกหลังอัปเดต: บอกเลขเวอร์ชันครั้งเดียว ไม่เด้งหน้าต่าง
try { const lv = $("lver"); if (lv) lv.textContent = `เวอร์ชัน ${VERSION}`; if (localStorage.getItem("seven-ver") !== VERSION) { const old = localStorage.getItem("seven-ver"); localStorage.setItem("seven-ver", VERSION); if (old) setTimeout(() => toast(`อัปเดตเป็นเวอร์ชัน ${VERSION} แล้ว · ดูมีอะไรใหม่ได้ที่ปุ่มตั้งค่า`, "good"), 4000); } } catch (e) {}
$("snd").innerHTML = ic("gear", 22); $("snd").title = "ตั้งค่า"; $("snd").setAttribute("aria-label", "ตั้งค่า"); $("snd").onclick = settings;
$("leave").innerHTML = ic("leave") + "กลับโหมดปกครอง"; $("enter").innerHTML = ic("possess") + "โหมดผู้กล้า (เข้าร่าง)"; $("bSel").innerHTML = ic("move") + "สั่งทหาร"; $("bBag").innerHTML = ic("bag") + "กระเป๋า"; $("bHome").innerHTML = ic("home") + "กลับเมือง";
window.addEventListener("resize", resize);
resize(); fit();
(location.protocol.startsWith("http") ? fetch("/api/ping", { cache: "no-store" }).then(r => r.ok && r.text()).then(t => t === "ok") : Promise.resolve(false)).catch(() => false).then(login);
/* ---------- กิจกรรมโลกรายสัปดาห์: ปุ่มบนจอ · หน้ากิจกรรม · นับมอนส่งเซิร์ฟเวอร์ · รับรางวัล ---------- */
let wkAcc = 0, wkK = null, wkFlushAt = 0, wkSeen = -1, wkBtnAt = 0, wkOpenNow = false;
act.onGen = g => { toast(`${GEN_ROLE[g.role].title} "${g.name}" มารับใช้แล้ว`, "good"); sfx("level"); saveBag(); };
act.onWarp = () => { const h = act.hero; if (h) { cam.x = cv.width / 2 - h.x * cam.s; cam.y = cv.height / 2 - (h.y - 0.6) * cam.s; } };
act.onRaid = type => { const rid = act.cave && act.cave.inst && act.cave.inst.run; if (me >= 0 && rid) order({ type, nation: me, id: rid }, () => {}); };   // เรด: ยั่วยุ / รักษาทั้งทีม
act.onCw = c => { if (me >= 0) order({ ...c, nation: me }, () => {}); };      // สงครามเมือง: ดันธง ตีหอรบ
act.onGuard = id => { if (me >= 0) order({ type: "guardSlay", nation: me, id }); };   // ล้มทหารเงาในเมืองศัตรู: ตายในโลกจริงด้วย
act.onKillMob = m => {                               // มอนที่ผู้กล้าล้ม (ผู้บุกรุกในโลกนับฝั่งตัวจำลองแล้ว)
  if (me < 0 || m.pvp || m.beast || m.pyl || m.gd) return; const th = WK.themeNow(sim); if (!th) return;
  const k = th.goal.kind; if (k === "gate" || k === "food" || !WK.counts(k, m.kind)) return;
  wkK = k; wkAcc++; if (!wkFlushAt) wkFlushAt = performance.now() + 4000;
};
function wkFlush() { if (wkAcc > 0 && me >= 0 && wkK) order({ type: "wkAdd", nation: me, k: wkK, n: Math.min(300, wkAcc) }); wkAcc = 0; wkFlushAt = 0; }
addEventListener("pagehide", wkFlush);
let emTryAt = 0;      // เล่นคนเดียว: ลองเปิดเกตฉุกเฉินทุก 30 วินาที (หาที่ไม่เจอจะได้ไม่วนหาทุกเฟรม)
function weekTick(now) {
  if (!net && sim.realm) { const n = WK.weekNow(Date.now()); if (!sim.realm.wk || sim.realm.wk.n < n) command(sim, { type: "wkStart", n, nation: 0 }); const sn = SS.seasonNow(Date.now()); if (!sim.realm.ss || sim.realm.ss.n < sn) command(sim, { type: "ssStart", n: sn, nation: 0 }); }   // เล่นคนเดียว: เครื่องนี้เริ่มสัปดาห์เอง
  const th = WK.themeNow(sim); act.wk = th ? th.mods : null; act.mxK = (th && th.mods.mx) || 1;
  if (!net && sim.realm && now >= emTryAt) { emTryAt = now + 30000; const ek = emDue(Date.now()); if (ek > 0 && ek > (peril(sim).emK || 0)) command(sim, { type: "emGate", k: ek, nation: 0 }); }   // เล่นคนเดียว: เครื่องนี้เปิดเกตฉุกเฉินเอง
  { const bm = NE.bmOn(Date.now()); if (bm !== !!act.bm) { act.bm = bm; if (me >= 0) { toast(bm ? `คืนจันทร์เลือดเริ่มแล้ว! ถึง 22:00 น. · มอนเลือดและดาเมจ ×${NE.BM.hp} · ประสบการณ์และวัตถุดิบ ×${NE.BM.xp} · มีโอกาส ${Math.round(NE.BM.relic * 100)}% ได้อุปกรณ์ล้ำค่า` : "คืนจันทร์เลือดจบแล้ว", bm ? "bad" : ""); if (bm) sfx("horn"); } } }
  if (wkFlushAt && (now > wkFlushAt || wkAcc >= 40)) wkFlush();
  if (now < wkBtnAt) return; wkBtnAt = now + 800; weekBtn();
  const w = WK.wkOf(sim); if (w && me >= 0 && wkSeen !== w.n) { wkSeen = w.n; if (String(localStorage.getItem("wkSeen")) !== String(w.n)) { localStorage.setItem("wkSeen", w.n); setTimeout(() => toast("กิจกรรมโลกสัปดาห์ใหม่เริ่มแล้ว · ดูได้ที่ปุ่มกิจกรรมในโหมดผู้กล้า"), 2200); } }
  if (wkOpenNow && $("wkov")) weekOpen(true);
}
// ขั้นที่รับได้แต่ยังไม่รับ (สัปดาห์นี้ + สัปดาห์ก่อน)
function wkClaimable() {
  if (me < 0) return 0; let n = 0;
  for (const [w, prev] of [[WK.wkOf(sim), 0], [sim.realm && sim.realm.wkPrev, 1]]) if (w) for (let t = 0; t < WK.tierOf(w); t++) if (!(((w.got && w.got[me]) || 0) & (1 << t))) n++;
  return n;
}
function weekBtn() {
  const b = $("bWeek"), th = WK.themeNow(sim), w = WK.wkOf(sim);
  b.style.display = act.hero && th ? "block" : "none"; if (!th) return;
  const pc = Math.min(100, Math.floor(w.prog / w.need * 100)), cl = wkClaimable(), k = `${th.id}|${pc}|${cl}`; if (b._k === k) return; b._k = k;
  b.style.setProperty("--c", th.col); b.style.setProperty("--g", pc / 100); b.dataset.l = `กิจกรรม ${pc}%`;
  b.innerHTML = `<i class="gauge"></i><img src="${skillIcon(th.icon, 7)}" alt="">${cl ? `<b class="bd">${cl}</b>` : ""}`;
}
const wkLeft = n => { const ms = Math.max(0, WK.weekEnd(n) - Date.now()), d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), m = Math.floor(ms % 36e5 / 6e4); return d ? `${d} วัน ${h} ชม.` : h ? `${h} ชม. ${m} นาที` : `${m} นาที`; };
function weekOpen(refresh) {
  const w = WK.wkOf(sim), th = WK.themeNow(sim); if (!w || !th) return toast("ยังไม่มีกิจกรรมโลก");
  let o = $("wkov"); const top = o ? o.querySelector(".wkbox").scrollTop : 0;
  if (!o) { o = el("div", "wkov"); o.id = "wkov"; o.onclick = e => { if (e.target === o) weekClose(); }; $("stage").appendChild(o); }
  else if (!refresh) return;
  wkOpenNow = true;
  const pc = Math.min(1, w.prog / w.need), tier = WK.tierOf(w), nt = WK.themeOf(w.n + 1), got = (w.got && w.got[me]) || 0;
  const box = el("div", "wkbox"); box.style.setProperty("--c", th.col); box.style.setProperty("--c2", th.col2);
  const by = sim.nations.map((q, i) => ({ i, name: q.name, v: (w.by && w.by[i]) || 0, col: (NATIONS[i] || {}).color || "#888", pl: q.player })).filter(x => x.pl || x.v > 0).sort((a, b) => b.v - a.v), mx = Math.max(1, ...by.map(x => x.v));
  box.innerHTML = `<button class="skx" aria-label="ปิด">✕</button>
    <div class="wkban"><span class="wkic"><img src="${skillIcon(th.icon, 7)}" alt=""></span><div><small>กิจกรรมโลก · ทุกคนช่วยกัน</small><b>${th.name}</b><span>${th.desc}</span><em>⏳ เหลือ ${wkLeft(w.n)}</em></div></div>
    <div class="wkfx">${th.fx.map(f => `<span>${f}</span>`).join("")}</div>
    <div class="wkgoal"><div><b>${th.goal.text}</b><span><em>${w.prog.toLocaleString()}</em> / ${w.need.toLocaleString()} ${th.goal.unit}</span></div>
      <div class="wkbar"><u style="width:${(pc * 100).toFixed(1)}%"></u>${WK.TIERS.map((t, k) => `<i class="${tier > k ? "on" : ""}" style="left:${t * 100}%;--m:${WK.TIER_COL[k]}"></i>`).join("")}</div>
      <small>${th.goal.how}</small></div>
    <div class="wkrw">${WK.REWARDS.map((r, k) => { const ok = tier > k, has = got & (1 << k); return `<div class="wkr${ok ? " ok" : ""}${has ? " got" : ""}" style="--m:${WK.TIER_COL[k]}"><span class="md">${["I", "II", "III"][k]}</span><b>ขั้น${WK.TIER_NAME[k]}</b><small>${Math.round(WK.TIERS[k] * 100)}%</small><p>${r.text}${r.title ? ` "${HN.ACH.find(a => a.id === "w_" + th.id).name}"` : ""}</p><button data-t="${k}" ${!ok || has ? "disabled" : ""}>${has ? "รับแล้ว ✔" : ok ? "รับรางวัล" : "ยังไม่ถึง"}</button></div>`; }).join("")}</div>`;
  if (th.id === "harvest" && me >= 0) { const nat = sim.nations[me], f = Math.floor(nat.food || 0), row = el("div", "wkgive", `<span>อาหารในคลัง ${f.toLocaleString()}</span>`);
    for (const a of [100, 500, 2000]) row.appendChild(btn(`ส่ง ${a}`, () => order({ type: "wkGive", nation: me, amt: a }, r => { if (r.ok) { toast(`ส่งเสบียง ${r.amt} เข้ากองกลางเทศกาล`, "good"); sfx("coin"); } else toast(r.error, "bad"); weekOpen(true); }), { off: f < a })); box.appendChild(row); }
  const pv = sim.realm.wkPrev; if (pv && me >= 0) { const pt = WK.tierOf(pv), pg = (pv.got && pv.got[me]) || 0, left = [0, 1, 2].filter(k => k < pt && !(pg & (1 << k)));
    if (left.length) { const row = el("div", "wkprev", `<b>รางวัลสัปดาห์ก่อน (${WK.THEME[pv.th].name})</b>`); for (const k of left) row.appendChild(btn(`รับขั้น${WK.TIER_NAME[k]}`, () => weekClaim(k, 1))); box.appendChild(row); } }
  box.insertAdjacentHTML("beforeend", `<div class="hm-h">ผลงานแต่ละประเทศ <small>${th.goal.unit}</small></div><div class="wkby">${by.map((x, k) => `<div class="${x.i === me ? "me" : ""}"><span class="dot" style="background:${x.col}"></span><b>${k === 0 && x.v > 0 ? "👑 " : ""}${x.name}</b><i><u style="width:${(x.v / mx * 100).toFixed(1)}%;background:${x.col}"></u></i><em>${x.v.toLocaleString()}</em></div>`).join("") || "<small>ยังไม่มีใครเริ่ม</small>"}</div>
    <div class="wknext"><img src="${skillIcon(nt.icon, 7)}" alt="">สัปดาห์หน้า: <b style="color:${nt.col}">${nt.name}</b></div>`);
  box.querySelector(".skx").onclick = weekClose;
  box.querySelectorAll(".wkr button").forEach(b2 => { b2.onclick = () => weekClaim(+b2.dataset.t, 0); });
  o.innerHTML = ""; o.appendChild(box); box.scrollTop = top;
}
function weekClose() { wkOpenNow = false; const o = $("wkov"); if (o) o.remove(); }
function weekClaim(t, prev) {
  if (me < 0) return; wkFlush();
  order({ type: "wkClaim", nation: me, t, prev: prev ? 1 : 0 }, r => {
    if (!r || !r.ok) { toast((r && r.error) || "รับรางวัลไม่สำเร็จ", "bad"); return weekOpen(true); }
    const R = WK.REWARDS[r.t], B = act.bag, h = HN.H(B), L = act.hero ? act.hero.lvl : Math.min(60, (h.lvls || 0) + 1), parts = [`ทอง ${R.gold}`, `อัญมณี ${R.gems}`];
    B.gold += R.gold; h.gems = (h.gems || 0) + R.gems;
    if (R.sp) { h.spb = (h.spb || 0) + R.sp; parts.push(`แต้มสกิล ${R.sp}`); }
    if (R.gear) { const it = giftT(act, L, 1, R.gear === "relic" ? "relic" : "week")[0]; if (it) parts.push(gName(it)); }
    if (R.title) { h.wkt = h.wkt || []; if (!h.wkt.includes(r.th)) h.wkt.push(r.th); for (const a of HN.achieve(B)) parts.push(`ฉายา "${a.name}"`); }
    saveBag(); sfx("level"); badgeAt = 0; toast(`รางวัลขั้น${WK.TIER_NAME[r.t]}: ${parts.join(" · ")}`, "good"); weekOpen(true);
  });
}
$("bWeek").onclick = () => weekOpen();
initAdmin({ act, sim: () => sim, net: () => net, me: () => me, DAY: CFG.DAY, full: p => { p.hp = maxHp(act, p); act.mp = SK.manaMax(act.bag, p.lvl); }, getSpeed: () => speed, setSpeed: v => { speed = v; }, toast, save: saveBag, gate: g => enterGate(g) });
window.__game = { EX, HN, sim, cam, get hart() { return hart; }, get fxl() { return fxl; }, juice, act, input, pick: (kind, id) => { sel = { kind, id }; cardMore = true; renderCard(true); }, set speed(v) { speed = v; }, possess, focusNation, openHero, openHunter, fog, gate: enterGate, duelPick, duelWatch, duelLive, rally: n => rally(act, n), command: c => order(c), get net() { return net; }, get me() { return me; }, order, enterRaid, joinRun, openRuns, partyAsk, enterGate, hurt: n => strike(act, n), kill: m => finish(act, m) };

// หน้าเกมที่เปิดค้างไว้ตั้งแต่ก่อนอัปเดต (เช่นยังเห็นร่าง/อัลติแบบเก่า): เช็กรุ่นกับเซิร์ฟเวอร์ทุก 2 นาทีและตอนกลับเข้าแอป
// กลับเข้าแอปแล้วเจอรุ่นใหม่ = โหลดใหม่ทันที · ระหว่างเล่นอยู่ = ขึ้นปุ่มให้แตะโหลดใหม่เอง (ไม่ตัดจังหวะกลางการต่อสู้)
if (window.__BV) {
  let verBar = null;
  const verCheck = auto => fetch("/api/ver", { cache: "no-store" }).then(r => r.ok ? r.text() : "").then(v => {
    if (!v || v === window.__BV) return;
    if (auto) return location.reload();
    if (verBar) return; verBar = document.createElement("button"); verBar.className = "ui";
    verBar.textContent = "มีเวอร์ชันใหม่ · แตะเพื่อโหลดเกมใหม่";
    verBar.style.cssText = "position:fixed;left:50%;bottom:calc(8px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9999;padding:10px 18px;font:600 15px 'Chakra Petch',sans-serif;color:#1a1408;background:#ffd24a;border:2px solid #8a6a10;border-radius:10px;box-shadow:0 2px 10px #0008";
    verBar.onclick = () => location.reload(); document.body.appendChild(verBar);
  }).catch(() => {});
  setInterval(() => verCheck(false), 120e3);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") verCheck(true); });
}
