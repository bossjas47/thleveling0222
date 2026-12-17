// เอฟเฟกต์ pixel จากไลบรารี pixelfx (vendor/pixelfx, MIT) เล่นสดแล้ววาดลงแคนวาสย่อยของตัวเอง
import { createFrame, clearFrame, createFx, composite } from "../vendor/pixelfx/core/index.js";
import * as campfire from "../vendor/pixelfx/fx/fire/campfire.js";
import * as poof from "../vendor/pixelfx/fx/spawn/poof.js";
import * as snow from "../vendor/pixelfx/fx/weather/snow.js";
import * as leaves from "../vendor/pixelfx/fx/weather/falling-leaves.js";
import * as fireflies from "../vendor/pixelfx/fx/weather/fireflies.js";
import * as shadowFlames from "../vendor/pixelfx/fx/shadow/shadow-flames.js";
import * as necroSkulls from "../vendor/pixelfx/fx/shadow/necro-skulls.js";
import * as toxicPuddle from "../vendor/pixelfx/fx/nature/toxic-puddle.js";
import * as iceCrystal from "../vendor/pixelfx/fx/ice/ice-crystal.js";
import * as swordSlash from "../vendor/pixelfx/fx/melee/sword-slash.js";
import * as hitSpark from "../vendor/pixelfx/fx/impacts/hit-spark.js";
import * as levelUp from "../vendor/pixelfx/fx/ui/level-up.js";
import * as meteor from "../vendor/pixelfx/fx/fire/meteor.js";
import * as fireBreath from "../vendor/pixelfx/fx/fire/fire-breath.js";
import * as spawnPortal from "../vendor/pixelfx/fx/spawn/spawn-portal.js";
import * as soulRise from "../vendor/pixelfx/fx/spawn/soul-rise.js";
import * as iceShatter from "../vendor/pixelfx/fx/ice/ice-shatter.js";
import * as frostNova from "../vendor/pixelfx/fx/ice/frost-nova.js";
import * as iceSpikes from "../vendor/pixelfx/fx/ice/ice-spikes.js";
import * as implosion from "../vendor/pixelfx/fx/explosions/implosion.js";
import * as plasmaBlast from "../vendor/pixelfx/fx/explosions/plasma-explosion.js";
import * as darkBlast from "../vendor/pixelfx/fx/shadow/dark-explosion.js";
import * as poisonCloud from "../vendor/pixelfx/fx/nature/poison-cloud.js";
import * as rootSnare from "../vendor/pixelfx/fx/nature/root-snare.js";
import * as groundSlam from "../vendor/pixelfx/fx/impacts/ground-slam.js";
import * as critHit from "../vendor/pixelfx/fx/impacts/crit-hit.js";
import * as manaBurst from "../vendor/pixelfx/fx/arcane/mana-burst.js";
import * as runeCircle from "../vendor/pixelfx/fx/arcane/rune-circle.js";
import { BRUNES, BR_IDS, brRamp } from "./bossrune.js";
import * as circleCast from "../vendor/pixelfx/fx/arcane/magic-circle-cast.js";
import * as icicleFall from "../vendor/pixelfx/fx/ice/icicle-fall.js";
import * as heavyCleave from "../vendor/pixelfx/fx/melee/heavy-cleave.js";
import * as spiritFlame from "../vendor/pixelfx/fx/fire/spirit-flame.js";
import * as daggerFlurry from "../vendor/pixelfx/fx/melee/dagger-flurry.js";
import * as thrust from "../vendor/pixelfx/fx/melee/thrust.js";
import * as doubleSlash from "../vendor/pixelfx/fx/melee/double-slash.js";
import * as spinSlash from "../vendor/pixelfx/fx/melee/spin-slash.js";
import * as parryFx from "../vendor/pixelfx/fx/impacts/parry.js";
import * as bluntHit from "../vendor/pixelfx/fx/impacts/blunt-hit.js";
import * as smokeBomb from "../vendor/pixelfx/fx/explosions/smoke-bomb.js";

import * as SWX from "./swordfx.js";
import { shard as iceShard, shardHalo, shardHit, berg, iceRing } from "./icevolley.js";
import * as FFX from "./firefx.js";
import * as IDF from "./icedimfx.js";
import * as SHX from "./shadowfx.js";
import * as PLX from "./plaguefx.js";
import * as DMX from "./demonfx.js";
const { spear: fireSpear, fhit, fcast, fhalo, fprison, frain, fdragon, fdrop, faura } = FFX;
import * as NFX from "./necrofx.js";
import * as DFX from "./dragonfx.js";
import { housefire, treefire } from "./housefire.js";

const GOLD = ["#1e1206", "#4a2c08", "#86520c", "#c48412", "#f0b424", "#ffe066", "#fff6c4", "#ffffff"];

// เอฟเฟกต์ตอนต่อสู้: lift = ยกจุดหมุนขึ้นจากเท้ามาที่กลางลำตัว (พิกเซลของเอฟเฟกต์), dx = เลื่อนจุดหมุนไปทางขวา
// k = ตัวคูณขนาด ให้ size 1 ของเหตุการณ์คลุมราว 1 ช่อง: k = 16 / (0.55 * รัศมีเอฟเฟกต์เป็นพิกเซล)
// speed/skip/end/fadeIn = เร่งเวลา ข้ามช่วงง้าง ตัดหาง (ลูปต้องมี end ไม่งั้นไม่จบ) ค่อยๆ โผล่ (วินาทีของเอฟเฟกต์)
// ชนิดที่มีทิศ (หันขวาที่ ang 0): slash hit flame crit; ที่เหลือวางบนพื้นที่ x,y ควรส่ง ang 0
const ACTION = {
  slash: { mod: swordSlash, lift: 22, fps: 30 }, hit: { mod: hitSpark, lift: 20, fps: 30 },
  levelup: { mod: levelUp, lift: 0, fps: 24, opts: { text: " " } }, poof: { mod: poof, lift: 0, fps: 30 },
  heal: { mod: poof, lift: 0, fps: 30, opts: { palette: ["#0c3a1c", "#1c7a3a", "#3cc060", "#8af09a", "#e0ffe0"] } },
  blast: { mod: poof, lift: 0, fps: 30, opts: { palette: ["#3a1408", "#a83a10", "#f07a1c", "#ffc84a", "#fff4c0"] } },
  dark: { mod: poof, lift: 0, fps: 30, opts: { palette: ["#0a0816", "#241a4a", "#4a3690", "#8a6ce0", "#d0c0ff"] } },
  toxic: { mod: poof, lift: 0, fps: 30, opts: { palette: ["#122408", "#2f5a12", "#5a9a1c", "#9be04a", "#e6ffb0"] } },
  // หนามน้ำแข็ง (สกิล 1): 1 พิกเซลเอฟเฟกต์ = 1 พิกเซลเกม · size 1
  icering: { mod: iceRing, lift: 0, fps: 30, k: 1.82 },
  // ภูเขาน้ำแข็งถล่ม: ภาพ 10 พิกเซลต่อช่อง รัศมีวง 150 พิกเซล = size ช่อง (15)
  berg: { mod: berg, lift: 0, fps: 30, k: 0.194 },
  // ลิ่มน้ำแข็ง: วงไอเย็นตอนก่อตัว และแตกกระจายที่เป้า (size 1 = พิกเซลเอฟเฟกต์เท่าพิกเซลตัวละคร)
  // อสูรเพลิง สายจอมเวทไฟ: 1 พิกเซลเอฟเฟกต์ = 1 พิกเซลเกมที่ size 1 · ฝนเพลิง วงเวทรัศมี 40 พิกเซล = size ช่อง
  fhit: { mod: fhit, lift: 0, fps: 30, k: 1.82 }, fcast: { mod: fcast, lift: 0, fps: 30, k: 1.82 }, fhalo: { mod: fhalo, lift: 0, fps: 30, k: 1.82 },
  fprison: { mod: fprison, lift: 0, fps: 30, k: 1.82 }, frain: { mod: frain, lift: 0, fps: 30, k: 0.727 },
  fdragon: { mod: fdragon, lift: 0, fps: 30, k: 1.82, flipY: true },
  dclawx: { mod: DFX.dclawx, lift: -6, fps: 30, k: 1.82, flipY: true }, dfear: { mod: DFX.dfear, lift: 0, fps: 30, k: 1.82 }, dsclaw: { mod: DFX.dsclaw, lift: 0, fps: 30, k: 1.82 },   // เผ่ามังกร (dragonfx.js)
  dheaven: { mod: DFX.dheaven, lift: 0, fps: 30, k: 1.82, flipY: true }, tfire: { mod: treefire, lift: 0, fps: 30, k: 1.82 }, dbeam: { mod: DFX.dbeam, lift: 0, fps: 30, k: 1.82, flipY: true }, dspin: { mod: DFX.dspin, lift: 0, fps: 30, k: 1.82 }, dsky: { mod: DFX.dspin, lift: 0, fps: 30, k: 1.82 }, dfbeam: { mod: DFX.dbeam, lift: 0, fps: 30, k: 1.82, flipY: true }, sspear: { mod: NFX.sspear, lift: 0, fps: 30, k: 1.82, flipY: true }, srise: { mod: NFX.srise, lift: 0, fps: 30, k: 1.82 }, rhgrab: { mod: NFX.rhgrab, lift: 0, fps: 30, k: 1.82 }, rhslam: { mod: NFX.rhslam, lift: 0, fps: 30, k: 1.82 }, sboom: { mod: NFX.sboom, lift: 0, fps: 30, k: 1.82 }, sarrive: { mod: NFX.sarrive, lift: 0, fps: 30, k: 1.82 }, slink: { mod: NFX.slink, lift: 0, fps: 30, k: 1.82, flipY: true }, lroar: { mod: NFX.lroar, lift: 0, fps: 30, k: 1.82 }, lmark: { mod: NFX.lmark, lift: 0, fps: 20, k: 1.82 }, realm: { mod: NFX.realm, lift: 0, fps: 20, k: 1.82 }, realmend: { mod: NFX.realmend, lift: 0, fps: 30, k: 1.82 }, dcharge: { mod: DFX.dcharge, lift: 0, fps: 30, k: 1.82 }, dpillar: { mod: DFX.dpillar, lift: 0, fps: 30, k: 1.82 }, droar: { mod: DFX.droar, lift: 0, fps: 30, k: 1.82 }, dblast: { mod: DFX.dblast, lift: 0, fps: 30, k: 1.82, flipY: true }, dbreath: { mod: fireBreath, lift: 0, fps: 30, k: 0.24, end: 0.85, fadeIn: 0.1, opts: { palette: DFX.BLOODPAL, spread: 0.42 } }, fdrop: { mod: fdrop, lift: 0, fps: 30, k: 1.82 },
  shardhalo: { mod: shardHalo, lift: 0, fps: 30, k: 1.82 }, shardhit: { mod: shardHit, lift: 0, fps: 30, k: 1.82 },
  frost: { mod: poof, lift: 0, fps: 30, opts: { palette: ["#0e2a4a", "#2a6a9a", "#5aa8d8", "#a4d8f4", "#f0fbff"] } },
  // อุกกาบาตไฟพุ่งจากซ้ายบนลงจุดนั้น วงกระแทกรัศมี ≈ size
  firestorm: { mod: meteor, lift: 0, fps: 24, k: 0.32, speed: 2.2, skip: 0.2, end: 2.5 },
  // กรวยไฟพ่นไปทาง ang จุดหมุนที่ปาก ยาว ≈ size
  flame: { mod: fireBreath, lift: 0, fps: 30, k: 0.24, end: 0.85, fadeIn: 0.1 },
  // รอยแยกบนพื้นพ่นวิญญาณขึ้นมา
  summon: { mod: spawnPortal, lift: 0, fps: 30, k: 0.7, speed: 2.3, skip: 0.2, end: 2.6 },
  // ร่างวิญญาณสีม่วงดำลอยขึ้นจากพื้น
  soul: { mod: soulRise, lift: 0, fps: 30, k: 1, speed: 2.8, opts: { palette: ["#06040b", "#1a0e30", "#33185c", "#55289a", "#8a52d8", "#c8a0ff", "#f4ecff"] } },
  // ก้อนน้ำแข็งร้าวแล้วแตกกระจาย (เริ่มตอนร้าวแล้ว)
  shatter: { mod: iceShatter, lift: 0, dx: 2, fps: 30, k: 0.9, speed: 1.8, skip: 0.35, end: 2.2 },
  // วงผลึกน้ำแข็งบนพื้น รัศมี ≈ size
  nova: { mod: frostNova, lift: 0, fps: 24, k: 0.28, speed: 2.2, skip: 0.35, end: 2.6 },
  // โลงน้ำแข็งนิรันดร์: โลงร้าวแล้วแตกตอนหลุด
  tombbreak: { mod: shardHit, lift: 0, fps: 30, k: 1.82 },
  ssink: { mod: SHX.ssink, lift: 0, fps: 30, k: 1.82 }, semerge: { mod: SHX.semerge, lift: 0, fps: 30, k: 1.82 }, srun: { mod: SHX.srun, lift: 0, fps: 30, k: 1.82, flipY: true }, sthrust: { mod: SHX.sthrust, lift: 0, fps: 30, k: 1.82, flipY: true },
  dmdash: { mod: DMX.dmdash, lift: 0, fps: 30, k: 1.82, flipY: true }, dmbolt: { mod: DMX.dmbolt, lift: 0, fps: 30, k: 1.82, flipY: true }, dmbreath: { mod: DMX.dmbreath, lift: 0, fps: 30, k: 1.82, flipY: true }, dmsoul: { mod: DMX.dmsoul, lift: 0, fps: 30, k: 1.82, flipY: true }, dmflame: { mod: DMX.dmflame, lift: 0, fps: 30, k: 1.82 }, dmzap: { mod: DMX.dmzap, lift: 0, fps: 30, k: 1.82 }, dmgate: { mod: DMX.dmgate, lift: 0, fps: 30, k: 1.82 }, dmbloodin: { mod: DMX.dmbloodin, lift: 0, fps: 30, k: 1.82 }, dmrise: { mod: DMX.dmrise, lift: 0, fps: 30, k: 1.82 }, dmstrike: { mod: DMX.dmstrike, lift: 0, fps: 30, k: 1.82 }, dmslam: { mod: DMX.dmslam, lift: 0, fps: 30, k: 1.82 },
  pneedle: { mod: PLX.pneedle, lift: 0, fps: 30, k: 1.82, flipY: true }, pswgo: { mod: PLX.pswgo, lift: 0, fps: 30, k: 1.82, flipY: true }, pevpulse: { mod: PLX.pevpulse, lift: 0, fps: 30, k: 1.82 }, pevo: { mod: PLX.pevo, lift: 0, fps: 30, k: 1.82 }, pburst: { mod: PLX.pburst, lift: 0, fps: 30, k: 1.82 },
  pcocin: { mod: PLX.pcocin, lift: 0, fps: 30, k: 1.82 }, pcocout: { mod: PLX.pcocout, lift: 0, fps: 30, k: 1.82 }, pqrise: { mod: PLX.pqrise, lift: 0, fps: 30, k: 1.82 }, pqsting: { mod: PLX.pqsting, lift: 0, fps: 30, k: 1.82 },
  schain: { mod: SHX.schain, lift: 0, fps: 30, k: 1.82, flipY: true }, sslash: { mod: SHX.sslash, lift: 0, fps: 30, k: 1.82, flipY: true }, sfinal: { mod: SHX.sfinal, lift: 0, fps: 30, k: 1.82, flipY: true },
  sdag: { mod: SHX.sdag, lift: 0, fps: 30, k: 1.82, flipY: true }, sdback: { mod: SHX.sdback, lift: 0, fps: 30, k: 1.82, flipY: true }, sdpop: { mod: SHX.sdpop, lift: 0, fps: 30, k: 1.82 }, smark: { mod: SHX.smark, lift: 0, fps: 20, k: 1.82 },
  sbreak: { mod: SHX.sbreak, lift: 0, fps: 30, k: 1.82 }, saura: { mod: SHX.saura, lift: 0, fps: 20, k: 1.82 }, swave: { mod: SHX.swave, lift: 0, fps: 30, k: 1.82, flipY: true }, sfade: { mod: SHX.sfade, lift: 0, fps: 30, k: 1.82 }, scut: { mod: SHX.scut, lift: 0, fps: 20, k: 1.82 }, scross: { mod: SHX.scross, lift: 0, fps: 30, k: 1.82, flipY: true },
  dimcast: { mod: IDF.dimcast, lift: 0, fps: 30, k: 1.82 }, dimopen: { mod: IDF.dimopen, lift: 0, fps: 20, k: 1.82 }, dimbreak: { mod: IDF.dimbreak, lift: 0, fps: 30, k: 1.82 },
  // ดูดเข้าหาตัวผู้ใช้ทุกทิศ วงนอกรัศมี ≈ size
  drain: { mod: implosion, lift: 0, fps: 30, k: 0.43, speed: 1.4, opts: { palette: ["#14040a", "#3a0a1c", "#6a1238", "#a01c50", "#d43a6a", "#ff8aa8", "#ffffff"] } },
  // ระเบิดมืดแกนดำ แสงเขียวซากศพ (กดลง 30 ให้แกนอยู่ราวตัวศพ)
  boom: { mod: darkBlast, lift: 30, fps: 24, k: 0.55, speed: 2.4, skip: 0.45, end: 2.8, opts: { palette: ["#06040b", "#150c26", "#2a1150", "#3e2266", "#3c7a3a", "#62b04a", "#ace882", "#f0ffe0"] } },
  // หมอกพิษเลื้อยบนพื้น ครึ่งความกว้าง ≈ size
  poison: { mod: poisonCloud, lift: 0, fps: 24, k: 0.27, end: 0.85, fadeIn: 0.2 },
  // กระแทกพื้น วงคลื่น หิน ฝุ่น รัศมี ≈ size
  quake: { mod: groundSlam, lift: 0, fps: 24, k: 0.28, speed: 2, end: 2.1 },
  // วงคลื่นกระแทกแผ่ออกเป็นวงกลม (คำราม/ลมปีก) = ช่วงระเบิดออกของ implosion เล่นช้าลง วงนอกรัศมี ≈ size
  roar: { mod: implosion, lift: 0, fps: 30, k: 0.39, speed: 0.6, skip: 1.0, opts: { palette: ["#1a1208", "#3a2a14", "#6a5030", "#a08050", "#d8c090", "#fff4d8", "#ffffff"] } },
  // ลูกพลังทองแดงระเบิดตอนแปลงร่าง ยกขึ้นราวอก
  form: { mod: plasmaBlast, lift: -16, fps: 30, k: 0.53, speed: 1.2, end: 1.15, opts: { palette: ["#1e0806", "#5a1a0c", "#a8400f", "#e88a18", "#ffc83c", "#fff08a", "#ffffff"], accent: ["#2a0a06", "#7a1a0c", "#d4401c", "#ff8a4a", "#ffe0c8"] } },
  // ดาวแตกคริติคอล จุดหมุนที่จุดโดน หันตาม ang
  crit: { mod: critHit, lift: 26, fps: 30, k: 0.9 },
  // บอสโลก: ระเบิดโลหิตวงใหญ่ (บัลลังก์นรก) และพลังคลั่ง
  bboom: { mod: darkBlast, lift: 30, fps: 24, k: 0.55, speed: 2.4, skip: 0.45, end: 2.8, opts: { palette: ["#0a0204", "#2a0608", "#5a0c10", "#8a1418", "#c8202a", "#ff4a3a", "#ff9a7a", "#fff0e0"] } },
  brain: { mod: meteor, lift: 0, fps: 24, k: 0.36, speed: 2.2, skip: 0.2, end: 2.5, opts: { palette: ["#1a0204", "#4a080c", "#8a1016", "#c81c24", "#ff4a3a", "#ffa08a", "#fff0e0"] } },
  bquake: { mod: groundSlam, lift: 0, fps: 24, k: 0.34, speed: 2, end: 2.1, opts: { palette: ["#1a0204", "#4a080c", "#8a1016", "#c81c24", "#ff4a3a", "#ffa08a"] } },
  bform: { mod: plasmaBlast, lift: -16, fps: 30, k: 0.53, speed: 1.2, end: 1.15, opts: { palette: ["#1a0204", "#4a080c", "#8a1016", "#c81c24", "#ff4a3a", "#ffa08a", "#ffffff"], accent: ["#1a0204", "#5a0a10", "#b01820", "#ff5a4a", "#ffd0c8"] } },
  // แสงทองระเบิดเหนือหัวตอนปลุกใจทัพ
  rally: { mod: manaBurst, lift: 8, fps: 30, k: 0.48, speed: 1.5, opts: { palette: GOLD } },
  // แนวหนามน้ำแข็งพุ่งขึ้นแล้วแตก จุดหมุนกลางแนว ครึ่งแนว ≈ size
  // พายุหิมะ: แนวหนามชุดใหญ่และสูงกว่าเดิม (ผืนภาพสูงขึ้นให้หนามไม่ถูกตัดยอด)
  spikes2: { mod: { meta: { ...iceSpikes.meta, size: [264, 196], origin: [24, 180] }, create: iceSpikes.create, draw: iceSpikes.draw }, lift: 0, dx: 86, fps: 24, k: 0.34, speed: 2.2, end: 2.3, opts: { height: 120 } },
  spikes: { mod: iceSpikes, lift: 0, dx: 86, fps: 24, k: 0.34, speed: 2.2, end: 2.3 },
  // บอสเกต: วงเวทเขียวบนพื้นแล้วเสาแสงพุ่งขึ้น (ลงตรงกับวงเตือน ≈1 วิ) รัศมีวง ≈ size
  pillar: { mod: circleCast, lift: 0, fps: 30, k: 0.62, speed: 1.3, skip: 0.25, end: 2.6, opts: { palette: ["#06140a", "#0c2a12", "#14501c", "#22802a", "#3cb83a", "#7cff6a", "#c8ffb0", "#f4fff0"], seed: 3 } },
  // หินน้ำแข็งห้อยแล้วร่วงแตก (ตก ≈1 วิ) วงแตกรัศมี ≈ size
  icicle: { mod: icicleFall, lift: 0, fps: 30, k: 1.1, end: 2.0, opts: { sky: true } },
  // ฟันโลหิตลงพื้นข้างหน้า (หันขวา / ซ้าย) จุดหมุนที่เท้าผู้ฟัน
  cleave: { mod: heavyCleave, lift: 0, fps: 30, k: 0.9, speed: 1.15, end: 1.5, opts: { palette: ["#14040a", "#3a0a14", "#6a101c", "#a01824", "#d42a30", "#ff5a50", "#ff9a8a", "#ffe6de"] } },
  cleaveL: { mod: heavyCleave, lift: 0, dx: 72, fps: 30, k: 0.9, speed: 1.15, end: 1.5, opts: { palette: ["#14040a", "#3a0a14", "#6a101c", "#a01824", "#d42a30", "#ff5a50", "#ff9a8a", "#ffe6de"], flip: true, x: 140 } },
  // รากไม้พันรัดแล้วขาด
  // ---- ท่าดาบสั้น (รอบ 7C) · ชนิดที่มีทิศ: stab flurry dslash bslash knife ----
  // แทงตรงไปทาง ang ยาว ≈ size
  stab: { mod: thrust, lift: 22, fps: 30, k: 0.24, speed: 1.4 },
  // แทงรัวหลายเล่มเป็นกรวยแคบ ยาว ≈ size
  flurry: { mod: daggerFlurry, lift: 22, fps: 30, k: 0.3, speed: 1.5 },
  // ฟันไขว้สองมือ
  dslash: { mod: doubleSlash, lift: 22, fps: 30, k: 0.28, speed: 1.5 },
  // ฟันไขว้สีเลือด (สายโลหิต)
  bslash: { mod: doubleSlash, lift: 22, fps: 30, k: 0.28, speed: 1.5, opts: { palette: ["#14040a", "#3a0a14", "#6a101c", "#a01824", "#d42a30", "#ff5a50", "#ff9a8a", "#ffe6de"] } },
  // มีดบินพุ่งเป็นเส้นตรง ยาว ≈ size (เหล็กสีม่วงอ่อน)
  knife: { mod: thrust, lift: 22, fps: 30, k: 0.22, speed: 1.6, opts: { palette: ["#120c24", "#2a1e50", "#4a3a88", "#7a68c0", "#a898e8", "#d4c8ff", "#f4f0ff", "#ffffff"] } },
  // หมุนฟันรอบตัว รัศมี ≈ size
  spin: { mod: spinSlash, lift: 16, fps: 30, k: 0.36, speed: 1.2 },
  // ประกายปัดป้องตอนศัตรูเสียหลัก
  parry: { mod: parryFx, lift: 26, fps: 30, k: 0.34, speed: 1.5 },
  // กระแทกทื่อ ฝุ่นกระจาย
  bash: { mod: bluntHit, lift: 8, fps: 30, k: 0.5, speed: 1.4 },
  // ระเบิดควัน คลุมรัศมี ≈ size ราว 3 วินาที
  smoke: { mod: smokeBomb, lift: 0, fps: 24, k: 0.42, speed: 1.3, skip: 0.5, end: 4.4 },
  // ชุดท่าดาบใหม่ (swordfx.js) · 1 พิกเซลเอฟเฟกต์ = 1 พิกเซลเกมที่ size 1
  clang: { mod: SWX.clang, lift: -16, fps: 30, k: 1.82 }, brk: { mod: SWX.brk, lift: -12, fps: 30, k: 1.82 },
  gthrow: { mod: SWX.gthrow, lift: 0, fps: 30, k: 1.82 }, bite: { mod: SWX.bite, lift: -14, fps: 30, k: 1.82 },
  armbrk: { mod: SWX.armbrk, lift: 0, fps: 30, k: 1.82 }, pierce: { mod: SWX.pierce, lift: -6, fps: 30, k: 0.96, flipY: 1 },
  slip: { mod: SWX.slip, lift: 0, fps: 30, k: 0.76, flipY: 1 }, kkill: { mod: SWX.kkill, lift: -6, fps: 30, k: 0.91, flipY: 1 }, kkillx: { mod: SWX.kkillx, lift: -6, fps: 30, k: 0.91, flipY: 1 },
  icecut: { mod: SWX.icecut, lift: -6, fps: 30, k: 0.91, flipY: 1 }, frostblink: { mod: SWX.frostblink, lift: 0, fps: 30, k: 1.82 }, icewhirl: { mod: SWX.icewhirl, lift: 0, fps: 30, k: 0.7 },
  dxcut: { mod: SWX.dxcut, lift: -6, fps: 30, k: 0.91, flipY: 1 }, dfang: { mod: SWX.dfang, lift: 0, fps: 30, k: 0.76, flipY: 1 }, dflame: { mod: SWX.dflame, lift: 0, fps: 30, k: 0.65 },
  dxecho: { mod: SWX.dxecho, lift: 0, fps: 30, k: 1.82 },
  lslash: { mod: SWX.lslash, lift: -6, fps: 30, k: 0.76, flipY: 1 }, lbeam: { mod: SWX.lbeam, lift: -6, fps: 30, k: 1.82, flipY: 1 }, lbolt: { mod: SWX.lbolt, lift: 0, fps: 30, k: 1.82 }, lchain: { mod: SWX.lchain, lift: 0, fps: 30, k: 1.82 },
  kfang: { mod: SWX.kfang, lift: -6, fps: 30, k: 0.87, flipY: 1 }, kbreath: { mod: fireBreath, lift: 0, fps: 30, k: 0.24, end: 0.85, fadeIn: 0.1, opts: { palette: SWX.DRAGON, spread: 0.3 } },
  kroar: { mod: SWX.kroar, lift: 0, fps: 30, k: 1.82 }, kdragon: { mod: SWX.kdragon, lift: 0, fps: 30, k: 1.82 }, dxburst: { mod: SWX.dxburst, lift: 0, fps: 30, k: 1.82 },
  afang: { mod: SWX.afang, lift: -6, fps: 30, k: 0.87, flipY: 1 }, abeam: { mod: SWX.abeam, lift: -6, fps: 30, k: 1.82, flipY: 1 },
  awing: { mod: SWX.awing, lift: 0, fps: 30, k: 1.82 }, adoom: { mod: SWX.adoom, lift: 0, fps: 30, k: 1.82 }, apill: { mod: SWX.apill, lift: 0, fps: 30, k: 1.82 },
  trap: { mod: rootSnare, lift: 0, fps: 30, k: 0.8, speed: 2.2, skip: 0.1, end: 2.4 },
};
// หินรูนบอส: วงเวทสีประจำหินของบอสแต่ละตัว (เหตุการณ์ rune_<id>)
BR_IDS.forEach((id, k) => { ACTION["rune_" + id] = { ...ACTION.pillar, opts: { palette: brRamp(BRUNES[id].col), seed: 3 + k } }; });

// ภาพอากาศเต็มจอ: เก็บเฉพาะจุดทึบกับแสง ทิ้งสีท้องฟ้าโปร่งแสงของเอฟเฟกต์เพื่อไม่ให้บังโลก
function compositeSparse(f, out) {
  const n = f.w * f.h, C = f.color, L = f.light;
  for (let i = 0, j = 0; i < n; i++, j += 4) {
    const c = C[i], l = L[i] & 0xffffff;
    if (c >>> 24 === 255) { out[j] = c & 255; out[j + 1] = (c >>> 8) & 255; out[j + 2] = (c >>> 16) & 255; out[j + 3] = 255; }
    else if (l) { const r = l & 255, g = (l >>> 8) & 255, b = (l >>> 16) & 255; out[j] = r; out[j + 1] = g; out[j + 2] = b; out[j + 3] = Math.max(r, g, b); }
    else out[j + 3] = 0;
  }
}

class Live {
  constructor(mod, opts = {}, sparse = false) {
    const [w, h] = mod.meta.size, [ox, oy] = mod.meta.origin;
    this.w = w; this.h = h; this.ox = ox; this.oy = oy; this.sparse = sparse;
    this.frame = createFrame(w, h);
    this.fx = createFx(mod, { x: ox, y: oy, ...opts });
    this.canvas = document.createElement("canvas"); this.canvas.width = w; this.canvas.height = h;
    this.g = this.canvas.getContext("2d"); this.img = this.g.createImageData(w, h);
    this.acc = 0; this.used = false; this.speed = 1; this.end = Infinity; this.fin = 0;
  }
  // จังหวะเล่น: speed คูณเวลา, skip ข้ามช่วงต้น, end สั่งจบแล้วจางออก 0.3 วิ (ของเอฟเฟกต์), fadeIn ค่อยๆ โผล่
  pace({ speed = 1, skip = 0, end = Infinity, fadeIn = 0 }) {
    this.speed = speed; this.end = end; this.fin = fadeIn;
    if (skip) this.fx.update(skip);
    return this;
  }
  tick(dt, fps) {
    this.acc += dt;
    if (this.acc < 1 / fps) return;
    this.fx.update(this.acc * this.speed); this.acc = 0;
    if (this.fx.t >= this.end) this.fx.stop();
    clearFrame(this.frame); this.fx.draw(this.frame);
    if (this.sparse) compositeSparse(this.frame, this.img.data); else composite(this.frame, this.img.data, null);
    if (this.fin && this.fx.t < this.fin) { const a = this.fx.t / this.fin, D = this.img.data; for (let j = 3; j < D.length; j += 4) D[j] *= a; }
    this.g.putImageData(this.img, 0, 0);
  }
}

// เอฟเฟกต์ประจำเมืองหลวงของแต่ละสาย (ลำดับตรงกับ NATIONS) และกองไฟสำหรับสายที่เหลือ
const AMBIENT = [
  { mod: necroSkulls, scale: 0.5 }, { mod: shadowFlames, scale: 0.5 }, null,
  { mod: toxicPuddle, scale: 0.45 }, { mod: iceCrystal, scale: 0.55 }, { mod: campfire, scale: 0.5, always: true }, null,
];

// ออร่าใต้เท้าจักรพรรดิ (ลำดับตรงกับสาย 0 ศพ 1 เงา 2 อสูร 3 โรคระบาด 4 น้ำแข็ง 5 ไฟ 6 มังกร): ลูปบนพื้น วาดก่อนตัวละคร
// scale = พิกเซลจอต่อพิกเซลเอฟเฟกต์ (คูณกับขนาดช่อง/16) วงกว้างราว 1.6 ช่อง, dy = เลื่อนลงจาก p.y ถึงเท้า (ช่อง)
const AURA = [
  { mod: runeCircle, scale: 0.26, dy: 0.12, opts: { palette: ["#0a0614", "#1a1030", "#2e1a4e", "#4a2a6e", "#7a48c8", "#62b04a", "#a8e07a", "#effce0"], seed: 3 } },
  { mod: runeCircle, scale: 0.26, dy: 0.12, opts: { palette: ["#050308", "#0f0a18", "#1c1230", "#2c1a4a", "#5a2a90", "#7a48c0", "#a878e0", "#e4d0ff"], seed: 5 } },
  { mod: runeCircle, scale: 0.26, dy: 0.12, opts: { palette: ["#140c04", "#2a1a08", "#3a4a14", "#4a6a1c", "#5a9a30", "#e09a2a", "#ffd070", "#fff4c8"], seed: 7 } },
  { mod: toxicPuddle, scale: 0.3, dy: 0.12, opts: {} },
  { mod: runeCircle, scale: 0.26, dy: 0.12, opts: { palette: ["#0c1430", "#162c5c", "#1f4f94", "#2f7fcc", "#58b4ec", "#9bdcff", "#d8f4ff", "#ffffff"], seed: 9 } },
  { mod: faura, scale: 1, dy: 0.1 },                                  // ไฟ: วงไฟเปลวเล็กหมุนรอบเท้า (firefx.js)
  { mod: runeCircle, scale: 0.26, dy: 0.12, opts: { palette: ["#1e0606", "#4a0c0a", "#8a1a10", "#b02a14", "#d8401c", "#f0b424", "#ffe066", "#ffffff"], seed: 13 } },
];

// ไฟสีฟ้าของทหารเงา: กองไฟเงาสีฟ้าห่อรอบตัว (3 ชุดคนละจังหวะ) + ดวงไฟวิญญาณลอยวนรอบตัว ใช้ร่วมกันทุกตัว วาดตัวละไม่กี่ภาพ
const BLUE = ["#020814", "#06142e", "#0a2a5a", "#1450a0", "#2a8ae0", "#5ac8ff", "#b0ecff", "#f0fcff"];
const SHADE_BED = [3, 8, 21].map(seed => ({ mod: shadowFlames, opts: { palette: BLUE, seed } }));
const SHADE_WISP = { mod: spiritFlame, opts: { palette: ["#020814", "#06142e", "#0a2a5a", "#1450a0", "#2a8ae0", "#5ac8ff", "#b0ecff", "#e8faff", "#ffffff"] } };

export const fxKnown = t => Object.hasOwn(ACTION, t);   // ชนิดเอฟเฟกต์ที่วาดได้ (ใช้คัดว่าจะส่งให้ผู้เล่นอื่นเห็น)
export function createFxLayer() {
  const ambient = AMBIENT.map(a => a && { ...a, live: new Live(a.mod) });
  const fire = { live: new Live(campfire), scale: 0.5 }, house = [16, 21, 26].map((height, i) => new Live(housefire, { height, seed: 5 + i * 7 }));   // ไฟไหม้อาคาร 3 ขนาด (gonna5 house-fire)
  const weather = { snow: new Live(snow, {}, true), leaves: new Live(leaves, {}, true), fireflies: new Live(fireflies, {}, true) };
  const bursts = [], actions = [], auras = [], auraUsed = new Set(), shade = { beds: null, wisp: null, used: false }, loops = {};
  return {
    // เอฟเฟกต์ที่ใช้กับเมืองหลวงนี้ตอนนี้ (หรือ null)
    forCapital(nationId, night) {
      const a = ambient[nationId];
      if (a) return a;
      return night ? fire : null;
    },
    // ออร่าจักรพรรดิของสาย pathId ใช้ร่วมกันทุกตัวในสายเดียวกัน คืน { live, scale, dy } หรือ null; เรียกทุกเฟรมที่วาด tick() จะเดินให้เอง
    // วาดก่อน drawHero (อยู่หลังเท้า) แบบเดียวกับ put() ของเมืองหลวง:
    //   const a = fxl.aura(path); if (a) put(a.live, p.x, p.y + a.dy, a.scale);
    // หรือนอกฟังก์ชันที่มี put (เช่นในถ้ำ):
    //   const L = a.live, q = a.scale * cam.s / 16;
    //   ctx.drawImage(L.canvas, Math.round(cam.x + p.x * cam.s - L.ox * q), Math.round(cam.y + (p.y + a.dy) * cam.s - L.oy * q), Math.round(L.w * q), Math.round(L.h * q));
    aura(pathId) {
      const d = AURA[pathId];
      if (!d) return null;
      const a = auras[pathId] || (auras[pathId] = { live: new Live(d.mod, d.opts), scale: d.scale, dy: d.dy });
      auraUsed.add(a.live);
      return a;
    },
    // ไฟฟ้ารอบทหารเงา: คืน { bed(i), wisp } (Live ที่วาดแล้ว) สร้างครั้งแรกที่เรียก
    shadeAura() {
      if (!shade.beds) { shade.beds = SHADE_BED.map(d => new Live(d.mod, d.opts)); shade.wisp = new Live(SHADE_WISP.mod, SHADE_WISP.opts); }
      shade.used = true; return shade;
    },
    shard(ctl) { return new Live(iceShard, { ctl }); },
    fspear(ctl) { return new Live(fireSpear, { ctl }); },      // หอกไฟของหอกเพลิง/ห่าหอกเพลิง คุมผ่าน ctl แบบเดียวกับลิ่มน้ำแข็ง      // ก้อนน้ำแข็งของลิ่มน้ำแข็ง 1 ก้อน ตัวเกมคุมผ่าน ctl แล้วเรียก tick เอง
    blaze() { return fire; },
    houseFire(q, id) { return house[Math.min(2, Math.floor(q * 3))]; },        // q = ความแรงไฟ 0..1
    // ลูปที่ใช้ร่วมกัน (ดาบปักพื้น · สายฟ้าอัมพาต): คืน Live ที่เดินเองตอน tick ถ้าถูกเรียกในเฟรมนั้น
    loop(key) { const L = loops[key] || (loops[key] = { live: new Live(SWX[key] || FFX[key] || NFX[key] || SHX[key] || PLX[key] || DMX[key]), used: false }); L.used = true; return L.live; },                     // เปลวไฟของอาคารที่กำลังไหม้ (fire.js) ใช้ชุดเดียวกับกองไฟ
    burst(x, y) { if (bursts.length < (this.cap < 40 ? 5 : 12)) bursts.push({ x, y, live: new Live(poof) }); },
    bursts, actions, cap: 40, slow: 1, fpsMax: 30,             // cap/slow: ตัวคุมความลื่นปรับตอนเครื่องตามไม่ทัน
    // เอฟเฟกต์ต่อสู้: scale = พิกเซลจอต่อพิกเซลเอฟเฟกต์ (คูณกับขนาดช่อง), ang = หมุนตามทิศที่ฟัน
    spawn(kind, x, y, scale, ang = 0, o = null) {
      const d = ACTION[kind];
      if (!d || actions.length >= this.cap) return;
      if (kind === "tfire" && actions.reduce((n, A) => n + (A.kind === "tfire"), 0) >= 10) return;   // ไฟไหม้ต้นไม้/พื้นจากร่างมังกร: วาดพร้อมกันไม่เกิน 10 กอง (เดิมเผาทีละหลายสิบกอง แต่ละกองวาดแยก)
      const live = new Live(d.mod, o ? { ...d.opts, ...o } : d.opts).pace(d); live.oy -= d.lift || 0; live.ox += d.dx || 0;
      const area = live.w * live.h; actions.push({ kind, x, y, scale: scale * (d.k || 1), ang, live, fps: Math.min(d.fps, area > 200000 ? 12 : area > 90000 ? 15 : area > 50000 ? 20 : 60), fy: !!d.flipY && Math.cos(ang) < 0, spin: (o && o.spin) || 0 });   // spin = หมุนต่อเนื่อง (เรเดียน/วิ) เช่นลำไฟหมุนรอบตัว   // fy = หันซ้ายแล้วพลิกบนลงล่าง ภาพไม่กลับหัว
    },
    stopKind(kind) { for (const A of actions) if (A.kind === kind) A.live.fx.stop(); },     // สั่งเอฟเฟกต์ค้างยาว (โดมมิติ อาณาเขต) ให้จางจบตามเวลาในเกม
    weatherFor(season, night) { return season === 3 ? weather.snow : season === 2 ? weather.leaves : season === 1 && night ? weather.fireflies : null; },
    // เอฟเฟกต์สกิลวาดภาพใหม่ไม่เกิน fpsMax ภาพ/วิ (โหมดประหยัด 20) · ตัวเกมยังเดินลื่นตามเฟรมจอ
    tick(dt, used, w) {
      for (const l of used) l.tick(dt, 20);
      for (const l of auraUsed) if (!used.has(l)) l.tick(dt, 20);
      auraUsed.clear();
      for (const k in loops) if (loops[k].used) { loops[k].live.tick(dt, 20); loops[k].used = false; }
      if (shade.used) { for (const l of shade.beds) l.tick(dt, 15); shade.wisp.tick(dt, 15); shade.used = false; }
      if (w) w.tick(dt, 12);
      for (let i = actions.length - 1; i >= 0; i--) { actions[i].ang += actions[i].spin * dt; actions[i].live.tick(dt, Math.min(this.fpsMax, actions[i].fps) * this.slow); if (actions[i].live.fx.done()) actions.splice(i, 1); }
      for (let i = bursts.length - 1; i >= 0; i--) { bursts[i].live.tick(dt, 30); if (bursts[i].live.fx.done()) bursts.splice(i, 1); }
    },
  };
}
