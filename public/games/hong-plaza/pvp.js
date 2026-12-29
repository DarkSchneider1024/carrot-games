import { shakeK } from './system.js?v=78';
// PK 對戰：1P 對電腦，或同一台電腦 2P 對打。三戰兩勝，往後走＝防禦
import { Rig, mix } from './rig.js?v=78';
import { CLIPS, clipPose, LOCO, stepRate, TUCK, flipOn, flipTick, flipDraw } from './moves.js?v=78';
import { whirl } from './whirl.js?v=78';
import { handstand, standing } from './handstand.js?v=78';
const FLOOR = 600, W = 1500, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a);
const hit = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
import { vitals, gem, drawText, title, SERIF } from './hud.js?v=78';
import { FoeRig } from './foes.js?v=78';
import { ink, slam } from './ink.js?v=78';
import { hasPose, lordDraw, lordCut, koDraw } from './pose.js?v=78';
import { bladesMake, bladesStep, bladesDraw, bladesTime, chargeDraw, chLv, CH } from './blades.js?v=78';
import { riftMake, riftStep, riftDraw, riftPost } from './rift.js?v=78';
import { tigerMake, tigerStep, tigerDraw } from './tiger.js?v=78';
import { OUT, MOVES, NAMES, outfitRig, weakText, drawShot } from './outfit.js?v=78';
const cx = c => c.cx || c.hit[1];                                             // 連段可以接下一招的時間
export const CHARS = { hong: { n: '紅', w: 40, h: 160, sp: 330, hp: 100, red: 1 }, kungfu: { n: '功夫紅', w: 40, h: 160, sp: 330, hp: 100, red: 1 }, feather: { n: '羽毛禮服紅', w: 40, h: 160, sp: 300, hp: 82, red: 1 }, knight: { n: '深淵惡魔騎士', w: 92, h: 250, sp: 215, hp: 108, big: 1, top: 345 },
  werewolf: { n: '狼人', w: 62, h: 190, sp: 265, hp: 92, art: 208 }, skeleton: { n: '骷髏', w: 48, h: 182, sp: 300, hp: 82, art: 190 }, troll: { n: '巨魔', w: 130, h: 300, sp: 130, hp: 135, art: 356, big: 1 }, goblin: { n: '哥布林', w: 46, h: 118, sp: 345, hp: 80, art: 128 }, demon: { n: '血月惡魔', w: 84, h: 245, sp: 255, hp: 104, big: 1, top: 330 } };
// 紅學姐大戰5男：出場順序、五連戰血量、弱點（那一招傷害 1.7 倍）、出手後的空檔
export const FIVE = [['knight', 84, null, '連段三下以上', .55], ['werewolf', 72, ['kick2'], '迴旋踢　連踢第二下', .55], ['goblin', 66, ['sweep'], '掃腿　蹲下＋踢', .35], ['troll', 130, ['air', 'dive'], '空中飛踢', .6], ['demon', 125, ['kick3', 'hyakuEnd'], '上踢　連踢第三下', .4]];
const LORD = c => c === 'knight' || c === 'demon';                          // 不用怪物骨架、整張畫的兩個大魔王
// 惡魔騎士招式：起手、判定、收招、傷害、距離
const KN = { atk: { s: .30, a: .15, r: .40, d: 9, x: 245, h: [0, 250], arm: 120, to: -55, mv: 260 }, storm: { s: .42, a: .12, r: .42, d: 6, x: 200, h: [0, 200], arm: 135, to: -40, cost: 18, quake: 1 },
  mill: { s: .22, a: 1.0, r: .38, d: 12, x: 170, h: [0, 130], arm: 130, to: 130, cost: 25, leap: 1 }, hyaku: { s: .34, a: .40, r: .42, d: 12, x: 225, h: [20, 190], arm: 60, to: -8, cost: 35, mv: 880 } };
// 新對手：出手時間（s 起手、a 判定、r 收招）越大隻越慢
const KNS = { knight: KN, demon: { atk: { ...KN.atk, s: .28, x: 225, mv: 320 }, storm: { ...KN.storm, s: .40 }, mill: { ...KN.mill, s: .30 }, hyaku: { ...KN.hyaku, s: .36 } },
  werewolf: { atk: { s: .40, a: .13, r: .38, d: 8, x: 150, h: [0, 185], mv: 260 }, mill: { s: .30, a: 1, r: .38, d: 11, x: 120, h: [0, 120], cost: 25, leap: 1 }, hyaku: { s: .42, a: .32, r: .45, d: 11, x: 135, h: [10, 180], cost: 35, mv: 820 } },
  skeleton: { atk: { s: .34, a: .12, r: .32, d: 7, x: 170, h: [20, 180], mv: 220 }, hyaku: { s: .36, a: .30, r: .42, d: 10, x: 170, h: [20, 170], cost: 35, mv: 760 } },
  troll: { atk: { s: .62, a: .14, r: .58, d: 15, x: 250, h: [0, 260], mv: 120 }, storm: { s: .66, a: .12, r: .55, d: 9, x: 200, h: [0, 200], cost: 18, quake: 1 }, mill: { s: .50, a: 1, r: .65, d: 16, x: 170, h: [0, 130], cost: 25, leap: 1 } },
  goblin: { atk: { s: .32, a: .13, r: .28, d: 6, x: 108, h: [0, 115], mv: 300 }, mill: { s: .24, a: 1, r: .30, d: 9, x: 90, h: [0, 100], cost: 25, leap: 1 }, hyaku: { s: .30, a: .28, r: .38, d: 8, x: 105, h: [0, 110], cost: 35, mv: 900 } } };
// 大魔王的攻擊鍵是三連斬：第二、三斬出手快，前兩下輕、最後一下重
const KS = f => { const k = KNS[f.c][f.act]; return k && f.act === 'atk' && LORD(f.c) ? { ...k, s: f.cn ? .17 : k.s, r: f.cn < 2 ? .36 : k.r + .06, d: [3.5, 3.5, 7][f.cn || 0] } : k; };
const KOH = { knight: 330, demon: 262, werewolf: 208, skeleton: 190, troll: 356, goblin: 128 }, KON = { demon: 'demon1' };
const COST = { storm: 18, mill: 25, hyaku: 35 };
const K1 = { KeyA: 'left', KeyD: 'right', KeyW: 'jump', KeyS: 'down', KeyF: 'atk', KeyG: 'storm', KeyH: 'dash', KeyR: 'mill', KeyT: 'hyaku', KeyY: 'ult', KeyE: 'check' };
const K2 = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'jump', ArrowDown: 'down', KeyJ: 'atk', KeyK: 'storm', KeyL: 'dash', KeyU: 'mill', KeyI: 'hyaku', KeyO: 'ult', KeyP: 'check' };
const ROWS = [['移動', 'A D', '← →'], ['跳', 'W', '↑'], ['蹲', 'S', '↓'], ['攻擊', 'F', 'J'], ['嵐腳', 'G', 'K'], ['閃避', 'H', 'L'], ['提膝格擋', 'E', 'P'], ['風車', 'R', 'U'], ['百裂腿', 'T', 'I'], ['大招', 'Y', 'O']];
export const HELP = `<table class="keys"><tr><th></th>${ROWS.map(r => `<th>${r[0]}</th>`).join('')}</tr>${[1, 2].map(n => `<tr><th>${n}P</th>${ROWS.map(r => `<td>${r[n].split(' ').map(k => `<kbd>${k}</kbd>`).join('')}</td>`).join('')}</tr>`).join('')}</table>往後走＝防禦，紅蹲下＋攻擊＝掃腿，也可以接兩支遊戲手把`;

export function createPvp({ G, ctx, IMG, META, DPR, VW, VH, HS, Snd, face, trail, sheet, glow, petal, drawBoss: drawKnight, ledge, block, ember, burst, text, seq, single }) {
  const drawBoss = o => { const K = o.act && KS(o); if (hasPose(o.c + '_wind')) { let key = ''; if (K && !(o.stun > 0)) { const w = o.at < K.s, e = o.at < K.s + K.a + .24, n = { atk: (o.cn || 0) + 1, storm: 3, hyaku: 1 }[o.act]; key = o.act === 'mill' ? w ? 'wind' : !o.fired ? 'cut2' : 'cut3' : w ? o.act === 'atk' && o.cn ? 'cut' + o.cn : 'wind' : e ? 'cut' + n : ''; } const H = KOH[o.c]; ctx.save(); if (o.flash > 0) ctx.filter = 'brightness(2)'; const ok = lordDraw(ctx, IMG, o.c, o, key, H); if (ok) lordCut(ctx, o, H); ctx.restore(); if (ok) return; } if (o.c !== 'demon') return drawKnight(o); const k = o.act && KNS.demon[o.act], w = k && o.at < k.s, e = k && o.at < k.s + k.a, st = o.stun > 0 || o.fall ? 'stagger' : k ? w ? 'wind' : e ? 'act' : 'rest' : 'idle', T = k ? w ? k.s : k.a : 1, t = k ? w ? k.s - o.at : Math.max(0, k.s + k.a - o.at) : 1; G.beasts.draw({ kind: 'demon', form: 1, vis: 1, x: o.x, y: o.y, dir: o.dir, a: o.a, st, t, T, mv: 'blade', flash: o.flash, vx: o.vx, w: 92, h: 245 }); };
  const M = { f: [], cam: 0, round: 1, wins: [0, 0], cpu: 0, over: null, phase: 'intro', pt: 0, time: 60 }, rigs = [], mons = {};
  const mon = (i, c) => mons[c + i] ||= new FoeRig(c, IMG, CHARS[c].art);
  const fxi = (k, x, y, s, T, o) => G.fx.push({ ink: k, x, y, s, t: 0, T, ...o });
  const hitFx = (x, y, s) => { G.fx.push({ k: 'impact', x, y, s, t: 0, T: .34, rot: Math.random() * 6 }); for (let i = 0; i < 8; i++) ember(x, y); };
  function smack(x, y, d, big) { hitFx(x, y, d < 5 ? 160 : big ? 340 : 240); G.stop = Math.max(G.stop, big ? .11 : d < 5 ? .012 : .055); G.shake = Math.max(G.shake, big ? 12 : d < 5 ? 3 : 6); Snd.fx(big ? 'big' : 'hit'); }
  const make = (i, c, old) => ({ i, c, ...CHARS[c], mx: CHARS[c].hp, x: i ? 980 : 520, y: FLOOR, vx: 0, vy: 0, dir: i ? -1 : 1, en: old ? Math.max(30, old.en) : 30, ground: true, jumps: 0, act: null, at: 0, combo: 0, ct: 0, stun: 0, inv: 0, dash: 0, dcd: 0, lock: 0, flash: 0, ghosts: [], ph: 0, pose: LOCO.idle(0), keys: {}, press: {}, mv: MOVES[c] || CLIPS, set: 0, arm: 0, tilt: 0, a: i, st: '', t: 1, ai: 0, block: 0, taken: 0 });
  const box = f => !f.red ? [f.x - f.w / 2, f.y - f.h, f.x + f.w / 2, f.y] : [f.x - 20, f.y - (f.crouch || f.dash > 0 ? 105 : 160), f.x + 20, f.y];
  const setK = (f, k, d) => { if (d && !f.keys[k]) f.press[k] = .14; f.keys[k] = d; };
  const take = (f, k) => f.press[k] > 0 && ((f.press[k] = 0), true);
  function begin(cpu, chars, level = 1) { M.five = 0; M.cpu = cpu; M.level = level; M.chars = chars; G.labels?.(chars[0]); M.round = 1; M.wins = [0, 0]; M.f = []; round(); Snd.music('boss'); G.mode = 'pvp'; }
  function five(level = 1, ri = 0, hero = M.hero || 'hong') { M.five = 1; M.hero = hero; G.labels?.(hero); M.ri = ri; M.cpu = 1; M.level = level; M.wins = [0, 0]; M.round = 1; M.f = []; M.down = null; next(); Snd.music('boss'); G.mode = 'pvp'; }
  function next() {                                                        // 換下一隻：紅留在原地，新對手從另一側走進來
    const [c, hp] = FIVE[M.ri], old = M.f[0]; M.chars = [M.hero, c]; M.bg = ['bg_plaza', 'bg_w4', 'bg_g4', 'bg_t4', 'bg_d4'][M.ri]; round();
    const [a, b] = M.f; b.hp = b.mx = hp; b.en = 0; if (old) { a.hp = Math.min(a.mx, old.hp + 35); a.x = old.x; a.en = old.en; a.pose = old.pose; } b.x = a.x < W / 2 ? Math.min(W - 60, a.x + 640) : Math.max(60, a.x - 640); a.dir = Math.sign(b.x - a.x); b.dir = -a.dir;
    M.time = 99; M.pt = 1.9; M.card = 0; M.cb = M.cbt = 0; M.tag = null; if (old) M.cx = clamp((a.x + b.x) / 2, VW / 2, W - VW / 2);
  }
  function finale() {                                                      // 五隻倒成一片，紅站中間轉頭看鏡頭
    M.phase = 'end5'; M.end = 0; G.fx = []; G.shots = []; G.texts = []; const a = M.f[0]; a.x = 750; a.y = FLOOR; a.vx = a.vy = 0; a.dir = 1; a.act = null; a.ghosts = []; a.keys = {}; a.stun = a.flash = 0; Snd.fx('bell');
    M.down = [['troll', -225, -6, 0], ['knight', 215, -4, 0], ['werewolf', -400, 44, 1], ['demon', 330, 50, 1], ['goblin', 110, 60, 1]].map(([c, x, y, f]) => { const o = make(1, c); o.x = 750 + x; o.y = FLOOR + y; o.dir = -1; o.front = f; if (!LORD(c)) { o.rig = mon(1, c); o.rig.pose('ko', 9); o.rig.render(); } return o; });
  }
  function round() { M.fz = null; M.ln = null; M.f = M.chars.map((c, i) => make(i, c, M.f[i])); M.phase = 'intro'; M.pt = 1.6; M.time = 60; G.shots = []; G.fx = []; G.texts = []; G.parts = []; M.cam = (W - VW) / 2; M.cx = W / 2; M.z = 1; M.f.forEach((f, i) => { if (OUT.includes(f.c)) { f.rig = outfitRig(f.c, i, IMG); f.rig.res(.185); f.rig.cur = ''; } else if (f.c === 'hong') f.rig = rigs[i] ||= new Rig(META, IMG, .176); else if (!LORD(f.c)) f.rig = mon(i, f.c); }); }
  function damage(o, f, d, kind, s) {                                         // f 打中 o
    if (o.inv > 0 || o.dash > 0 || M.phase !== 'fight') return 0;
    const dir = Math.sign(o.x - f.x) || f.dir, away = o.keys[dir > 0 ? 'right' : 'left'] && !o.keys[dir > 0 ? 'left' : 'right'], guard = away && o.ground && !o.act && o.stun <= 0;
    if (o.act === 'check' && o.at > .03 && o.at < .40 && o.dir === -dir && kind !== 'ult') {                 // 提膝格擋：不扣血，近身的對手被彈開露出破綻
      const x = o.x + o.dir * 58, y = o.y - 92, far = !!s; o.parry = 1; o.vx = dir * 90; o.en = Math.min(100, o.en + 12); if (!far) { f.act = null; f.stun = f.big ? .62 : .52; f.vx = -dir * (f.big ? 190 : 330); }
      hitFx(x, y, 230); G.stop = .13; G.shake = 9; Snd.fx('hit'); Snd.fx('parry'); M.tag = { s: NAMES[o.c].check, t: 0 }; return 1; }
    const y = o.y - o.h * .55;
    if (guard) { o.hp = Math.max(1, o.hp - d * .15); o.block = .22; o.vx = dir * 210; o.en = Math.min(100, o.en + 3); hitFx(o.x - dir * 34, y, 130); Snd.fx('swing'); text(o.x, o.y - o.h - 20, '防禦', '#a9d4ff', 20); return 1; }
    const heavy = kind === 'heavy' || kind === 'ult', lt = s?.act && !s.big && s.k !== 'fire'; let weak = 0; if (M.five && o.i) { M.cb = M.cbt > 0 ? M.cb + 1 : 1; M.cbt = 1.3; const w = FIVE[M.ri][2]; weak = w ? w.includes(s ? s.act : f.act) : M.cb >= 3; if (weak) { d *= 1.7; if (d > 5) M.tag = { s: '弱點命中', t: 0 }; } }
    o.taken = o.ct2 > 0 ? o.taken + 1 : 1; o.ct2 = .7; d *= Math.max(.45, 1 - (o.taken - 1) * .07); o.hp -= d; o.flash = .12; const hx = o.x - dir * o.w * .4; smack(hx, clamp(s?.act ? s.y : f.act === 'sweep' ? o.y - 34 : f.y - 100, o.y - o.h * .92, o.y - 26), d, heavy || (weak && d > 5)); text(o.x, o.y - (o.art || o.h) - 14, Math.max(1, Math.round(d)), weak ? '#ffd66b' : '#ffd9a8', weak ? 30 : 22);
    if (!(o.big && !heavy && o.act && o.at < .35 && o.taken < 2)) { o.act = null; o.stun = heavy ? .48 : lt ? .05 : .26; o.vx = dir * (heavy ? 420 : lt ? 40 : 130) * (o.c === 'troll' ? .5 : 1); if (heavy) o.vy = o.c === 'troll' ? -160 : -380; }
    f.en = Math.min(100, f.en + (f.act === 'hyaku' ? 1.5 : lt ? 4 : 7)); o.en = Math.min(100, o.en + 4); if (heavy || o.taken > 12) { o.inv = .75; o.taken = 0; }
    if (o.hp <= 0) { o.hp = 0; M.phase = 'ko'; M.pt = 2.6; o.stun = 9; o.act = null; o.vx = dir * 420; o.vy = -420; G.slow = .9; G.stop = .2; G.shake = 18; M.ln = { t: 0, x: hx, y, sd: Math.random() * 1e5 | 0 }; Snd.fx('big'); } return 1;
  }
  function riftTick(dt) { const U = M.rift; if (!U) return; const { f, o } = U; if (!M.f.includes(f)) { M.rift = null; return; } f.vx = 0; f.inv = Math.max(f.inv, .4); if (M.phase === 'fight') { o.stun = Math.max(o.stun, .2); o.act = null; o.vx = 0; }
    if (U.t < .62 && f.act === 'storm' && f.at > .3) f.at = .16; for (const e of riftStep(U, dt, Snd)) { const last = e === 'slam'; G.shake = last ? 28 : Math.max(G.shake, 8); o.taken = o.inv = 0; if (last) { G.stop = .1; start(f, 'kick3'); f.at = .2; f.done = 1; } f.act ||= 'storm'; damage(o, f, last ? 23 : 2, last ? 'ult' : ''); f.en = last ? 7 : 0; } if (U.t > 1.6) M.rift = null; }
  function start(f, n) { f.act = n; f.at = 0; f.tick = 0; f.arc = 0; f.fired = 0; f.done = 0; f.sent = 0; f.slam = 0; Snd.fx('swing'); }
  function ult(f, o) { if (OUT.includes(f.c)) { f.en = 0; f.vx = 0; f.dir = Math.sign(o.x - f.x) || f.dir; start(f, 'ult'); f.inv = f.mv.ult.len; f.bl = (f.mv.ult.tiger ? tigerMake : bladesMake)(f, FLOOR); o.inv = o.dash = 0; G.stop = .22; G.shake = 10; Snd.fx('big'); M.tag = { s: NAMES[f.c].ult, t: 0 }; return; } f.en = 0; f.act = null; f.vx = 0; G.mode = 'cut'; Snd.fx('big'); seq([f.c === 'hong' ? 'crescent' : 'phase2'], () => { G.mode = 'pvp'; if (f.c === 'hong') { f.dir = Math.sign(o.x - f.x) || f.dir; f.inv = 2; f.act = null; start(f, 'storm'); f.done = 1; f.fired = 1; f.sent = -1; f.en = 0; o.act = null; o.inv = o.dash = 0; M.rift = riftMake(f.x, f.y, f.dir, [{ x: o.x, y: o.y, h: o.h || 200 }]); M.rift.f = f; M.rift.o = o; return; } G.shake = 24; f.inv = .8; G.fx.push({ k: 'slash', x: f.x + f.dir * 330, y: f.y - 150, s: 1100, t: 0, T: .6, dir: f.dir, rot: 0 }); f.dir = Math.sign(o.x - f.x) || f.dir; f.act = 'ult'; damage(o, f, 32, 'ult'); f.act = null; }); }
  function upd(f, o, dt) {
    flipTick(f, dt); for (const k in f.press) f.press[k] -= dt; for (const k of ['inv', 'dcd', 'lock', 'flash', 'block', 'ct', 'ct2']) f[k] = Math.max(0, (f[k] || 0) - dt); if (!f.ct) f.combo = 0; f.a += dt; f.crouch = 0;
    const go = M.phase === 'fight', face = Math.sign(o.x - f.x) || f.dir, ix = go ? (f.keys.right ? 1 : 0) - (f.keys.left ? 1 : 0) : M.five && f.i && M.phase === 'intro' && Math.abs(o.x - f.x) > 330 ? face : 0;
    if (f.stun > 0) { f.stun -= dt; f.vx *= Math.pow(.04, dt); }
    else if (f.dash > 0) { f.dash -= dt; f.vx = f.dd * (!f.red ? 600 : 760); if (f.dash <= 0) f.vx *= .3; }
    else {
      if (!f.act && f.ground) f.dir = face;
      const can = go && !f.lock && (!f.act || (f.act === 'check' && f.parry) || (/^(kick|sweep)/.test(f.act) && f.at > cx(f.mv[f.act])) || (f.act === 'atk' && LORD(f.c) && f.cn < 2 && f.at > KS(f).s + KS(f).a + .03));
      if (can) {
        if (f.en >= 100 && (f.red || LORD(f.c)) && take(f, 'ult')) return ult(f, o);
        const sk = ['hyaku', 'mill', 'storm'].find(k => f.press[k] > 0 && f.en >= COST[k] && (k !== 'hyaku' || f.ground) && (f.red || (f.ground && KNS[f.c][k])));
        if (sk) { f.press[sk] = 0; f.en -= COST[sk]; f.dir = face; start(f, sk); }
        else if (f.press.check > 0 && f.ground && f.red && f.act !== 'check') { f.press.check = 0; f.dir = face; f.parry = 0; f.vx = 0; start(f, 'check'); }
        else if (f.press.atk > 0) { f.press.atk = 0; if (!f.red) { if (f.ground) { f.dir = face; f.cn = f.act === 'atk' && LORD(f.c) ? f.cn + 1 : 0; start(f, 'atk'); } } else if (!f.ground) { if (!f.act) { if (f.keys.down) { start(f, 'dive'); f.vy = 900; f.vx = f.dir * 160; } else start(f, 'air'); } } else if (f.keys.down) { f.dir = face; start(f, 'sweep'); f.vx = f.dir * 190; } else { f.dir = face; f.combo++; f.ct = .9; start(f, 'kick' + Math.min(3, f.combo)); f.vx = f.dir * (f.c === 'feather' ? 40 : 170); } }
        else if (!f.dcd && take(f, 'dash')) { f.act = null; f.dash = .24; f.dcd = .8; f.dd = ix || -face; f.vy = 0; Snd.fx('dash'); }
      }
      const free = !f.act || f.act === 'air' || (f.act === 'mill' && f.red);
      if (free) { if (f.keys.down && f.ground && !f.act) { f.crouch = 1; f.vx = 0; } else f.vx += (ix * f.sp * (f.act === 'mill' ? .65 : f.red && f.ground ? (ix && ix !== f.dir ? .6 : .79) : ix && ix !== f.dir ? .72 : 1) - f.vx) * (1 - Math.exp(-(f.ground ? 14 : 6) * dt)); } else if (f.act !== 'dive' && !(!f.red && (f.act === 'hyaku' || f.act === 'mill' || f.act === 'atk'))) f.vx *= Math.pow(.004, dt);
      if (go && f.press.jump > 0 && !f.act && (f.ground || (f.red && f.jumps < 2))) { f.press.jump = 0; f.vy = f.ground ? -800 : -700; f.jumps = f.ground ? 1 : 2; if (f.jumps > 1) f.fl = 0; f.ground = false; Snd.fx('jump'); }
    }
    const wasAir = !f.ground; f.vy += (f.dash > 0 ? 0 : f.act === 'mill' && f.red && !f.ground ? 700 : 2100) * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.ground = false; if (f.y >= FLOOR) { f.y = FLOOR; f.vy = 0; f.ground = true; }
    if (wasAir && f.ground) { f.jumps = 0; if (f.act === 'dive') { f.act = null; f.lock = .28; f.slam = 1; G.shake = 12; Snd.fx('big'); fxi('dust', f.x, FLOOR, 110, .45); } else if (f.act === 'air') f.act = null; }
    f.x = clamp(f.x, 50, W - 50);
    if (wasAir && f.ground && f.hp <= 0) { f.vx *= .3; G.shake = Math.max(G.shake, f.big ? 16 : 8); fxi('dust', f.x, FLOOR, f.big ? 170 : 110, .5); Snd.fx('big'); }
    if (f.act) !f.red ? knightAct(f, o, dt) : OUT.includes(f.c) ? outAct(f, o, dt) : hongAct(f, o, dt);
  }
  const try1 = (f, o, b, d, kind) => { if (hit(b, box(o))) { if (damage(o, f, d, kind)) f.done = 1; return true; } };
  const span = (f, x, h) => [f.x + (f.dir > 0 ? -10 : -x), f.y - h[1], f.x + (f.dir > 0 ? x : 10), f.y - h[0]];
  const ARC = { kick2: [20, 96, 96, 1.2, -.9], kick3: [14, 104, 104, 1.0, -1.35], air: [6, 72, 98, 1.3, -.5], storm: [16, 100, 104, 1.1, -1.3], hyakuEnd: [20, 96, 98, 1.2, -.9], sweep: [10, 62, 104, 1.25, .1] };      // 毛筆軌跡：[x, 高, 半徑, 起, 迄]
  function hongAct(f, o, dt) {
    const c = CLIPS[f.act]; f.at += dt; const [a, b] = c.hit, n = f.act;
    if (f.at >= a * .7 && !f.arc && !['dive', 'mill', 'hyaku'].includes(n)) { f.arc = 1; if (ARC[n]) { const [ox, oy, r, a0, a1] = ARC[n], m = q => f.dir > 0 ? q : Math.PI - q; fxi('arc', f.x + f.dir * ox, f.y - oy, r, .26, { a0: m(a0), a1: m(a1) }); } }
    if (n === 'mill' || n === 'hyaku') { const per = n === 'mill' ? .17 : .085; f.tick -= dt; if (n === 'hyaku') f.vx = f.dir * 40; if (f.at > (n === 'mill' ? .14 : .16) && f.at < (n === 'mill' ? 1.12 : 9) && f.tick <= 0) { f.tick = per; f.done = 0; f.arc++; Snd.fx('swing'); if (n !== 'mill') { G.fx.push({ k: 'slash', x: f.x + f.dir * 96, y: f.y - 104 + rnd(-42, 42), s: 170, t: .05, T: .2, dir: f.dir, rot: rnd(-.7, .7) }); ghost(f, .24, '#ff7a8c48'); } }
      if (n === 'hyaku' && (f.at > .7 && !f.keys.hyaku || f.at > 1.3)) return start(f, 'hyakuEnd'); }
    if (f.at >= a && f.at <= b && !f.done) try1(f, o, n === 'mill' ? [f.x - c.reach, f.y - c.h[1], f.x + c.reach, f.y - c.h[0]] : n === 'dive' ? [f.x - 45, f.y - 80, f.x + 45, f.y + 34] : span(f, c.reach, c.h), n === 'hyaku' ? 2.2 : n === 'mill' ? 3.6 : c.dmg * .62, ['kick3', 'hyakuEnd', 'dive'].includes(n) ? 'heavy' : '') && n === 'dive' && (f.vy = -520, f.act = null, f.jumps = 2);
    if (f.act && c.wave && f.at >= c.wave && !f.fired) { f.fired = 1; G.shots.push({ o: f, k: 'cres', x: f.x + f.dir * 70, y: f.y - 100, vx: f.dir * 720, t: 1.1, d: 9 }); }
    if (f.act && f.at >= c.len) { if (n === 'kick3' || n === 'hyakuEnd') { f.combo = 0; f.lock = .3; } f.act = null; }
  }
  function outAct(f, o, dt) {                                               // 功夫紅、羽毛禮服紅
    const c = f.mv[f.act], n = f.act, [a, b] = c.hit; f.at += dt;
    if (n === 'ult') {
      if (c.tiger) { f.bl.x = f.x; f.bl.y = f.y; tigerStep(f.bl, f.at, Snd); }
      if (c.blades) { f.bl.x = f.x; f.bl.y = f.y; bladesStep(f.bl, f.at, [{ x: o.x, y: o.y, w: o.w, h: o.h }], Snd); }
      if (f.at < c.boom && M.phase === 'fight') { o.stun = Math.max(o.stun, .2); o.act = null; o.vx = 0; if (f.c === 'kungfu') f.x += (clamp(o.x - f.dir * (o.w / 2 + 78), 50, W - 50) - f.x) * (1 - Math.exp(-16 * dt)); }
      c.hits.forEach(([t, d], i) => { if (f.at >= t && !(f.sent & 1 << i)) { f.sent |= 1 << i; if (c.tiger) o.taken = o.inv = 0; damage(o, f, c.tiger ? d * .75 : d, ''); if (c.tiger) f.en = 0; o.vx = 0; } });
      if (f.at >= c.boom && !f.fired) { f.fired = 1; G.shake = 22; G.stop = .1; Snd.fx('big'); if (c.tiger) o.taken = o.inv = 0; damage(o, f, c.last, 'ult'); if (c.tiger) f.en = 7; } if (f.at >= c.len) { f.act = null; f.inv = .3; } return; }
    c.shots?.forEach((s, i) => { if (f.at >= s.t && !(f.sent & 1 << i)) { f.sent |= 1 << i; Snd.fx(s.big ? 'dash' : 'swing'); if (f.c === 'feather' && n === 'hyakuEnd') { const l = chLv(f.chg), q = CH[l]; f.vx = -f.dir * 90 * l; return G.shots.push({ o: f, act: n, k: 'bolt', x: f.x + f.dir * (72 + q.z * .5), y: f.y - q.y, vx: f.dir * s.v, vy: 0, t: s.life, d: [6, 8, 12][l], s: q.s, big: 1, z: q.z }); } G.shots.push({ o: f, act: n, k: s.k || 'bolt', x: f.x + f.dir * 72, y: f.y - s.y, vx: f.dir * s.v, vy: s.vy || 0, t: s.life, d: s.d * (f.c === 'feather' ? .6 : 1), s: s.s, big: s.big }); } });
    if (n === 'mill' || n === 'hyaku') { const mill = n === 'mill'; f.tick -= dt; if (!mill) f.vx = c.still ? 0 : f.dir * 40; if (f.at > a && f.at < b && f.tick <= 0) { f.tick = mill ? c.multi : .085; f.done = 0; Snd.fx('swing'); if (!c.still && ++f.arc % 2) ghost(f, .22, f.c === 'kungfu' ? '#ff7a3a48' : '#ffe9b040'); }
      if (!mill && (f.at > .7 && !f.keys.hyaku || f.at > 1.3)) { f.chg = f.at; return start(f, 'hyakuEnd'); } }
    if (f.at >= a && f.at <= b && !f.done) try1(f, o, c.both ? [f.x - c.reach, f.y - c.h[1], f.x + c.reach, f.y - c.h[0]] : n === 'dive' ? [f.x - 45, f.y - 80, f.x + 45, f.y + 34] : span(f, c.reach, c.h), n === 'hyaku' ? c.dmg * .37 : n === 'mill' ? 3.6 : c.dmg * .62, ['kick3', 'hyakuEnd', 'dive'].includes(n) ? 'heavy' : '') && n === 'dive' && (f.vy = -520, f.act = null, f.jumps = 2);
    if (f.act && f.at >= c.len) { if (n === 'kick3' || n === 'hyakuEnd') { f.combo = 0; f.lock = .3; } f.act = null; }
  }
  function knightAct(f, o, dt) {
    const k = KS(f), p = f.at, ps = hasPose(f.c + '_wind'); f.at += dt; const s = k.s, e = s + k.a; if (LORD(f.c) && f.act === 'atk' && f.cn < 2 && p < e + .05 && f.at >= e + .05 && (M.cpu && f.i || M.cpu === 2) && Math.random() < (f.done ? .95 : .55)) f.press.atk = .14; if (p < s && f.at >= s) { if (ps) f.cut = { n: { atk: f.cn, storm: 2, hyaku: 0, mill: 1 }[f.act], a: f.a }; Snd.fx(k.quake ? 'big' : 'swing'); if (k.mv) f.vx = f.dir * k.mv; if (k.leap) { f.vy = -900; f.vx = clamp((o.x - f.x) / .86, -560, 560); f.ground = false; } if (f.act === 'atk') { if (ps) ; else if (LORD(f.c)) G.fx.push({ k: 'slash', x: f.x + f.dir * 150, y: f.y - 130, s: 500, t: 0, T: .4, dir: f.dir, rot: 0 }); else { const m = q => f.dir > 0 ? q : Math.PI - q; fxi('arc', f.x + f.dir * k.x * .3, f.y - f.h * .5, k.x * .62, .24, { a0: m(-1.35), a1: m(.75), col: '#f0b43c' }); } } if (k.quake) { G.shake = 10; G.shots.push({ o: f, k: 'quake', x: f.x + f.dir * 130, y: FLOOR, vx: f.dir * 460, t: 2, d: 9 }); } }
    if (k.leap) { if (f.at > s + .1 && f.ground && !f.fired) { f.fired = 1; f.vx = 0; f.at = e; if (ps) f.cut = { n: 2, a: f.a }; G.shake = 18; Snd.fx('big'); fxi('dust', f.x, FLOOR, k.x * 1.1, .5); if (o.ground) try1(f, o, [f.x - k.x - 20, FLOOR - 60, f.x + k.x + 20, FLOOR + 5], k.d, 'heavy'); } }
    else if (f.at >= s && f.at <= e && !f.done) try1(f, o, span(f, k.x, k.h), k.d, f.act === 'storm' || (f.act === 'atk' && LORD(f.c) && f.cn < 2) ? '' : 'heavy'); if (f.at > e && k.mv) f.vx *= .82; if (f.at >= e + k.r) { f.act = null; if (M.five) { f.lock = FIVE[M.ri][4] * [1.5, 1, .55][M.level]; for (const q in f.press) f.press[q] = 0; } }
  }
  function ghost(f, t, col) { const c = f.ghosts.length < 5 ? document.createElement('canvas') : f.ghosts.shift().c, s = f.rig.canvas; c.width = s.width; c.height = s.height; const g = c.getContext('2d'); g.drawImage(s, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); f.ghosts.push({ c, x: f.x, y: f.y, d: f.dir, t }); }
  function anim(f, dt) {
    for (const g of f.ghosts) g.t -= dt; f.ghosts = f.ghosts.filter(g => g.t > 0); if (f.hp > 0) f.kt = -1; else if (f.kt >= 0) f.kt += dt; else if (f.ground && f.stun < 8.9) f.kt = 0;
    if (OUT.includes(f.c)) { const o = M.f[1 - f.i]; f.rig.live(f, dt, { back: f.dd !== f.dir, win: M.phase === 'ko' && f.hp > 0 && o.hp <= 0, hurt: f.stun > 0, block: f.block > 0 }); if (f.dash > 0) { f.gt = (f.gt || 0) - dt; if (f.gt <= 0) { f.gt = .06; ghost(f, .26, f.i ? '#3a7dffa0' : f.c === 'feather' ? '#ffe2a0a0' : '#ff1f44a0'); } } return; }
    if (!f.red && !LORD(f.c)) {
      const r = f.rig, k = f.act && KNS[f.c][f.act]; if (f.hp <= 0) !f.ground || f.stun > 8.8 ? r.play('launch', dt, false) : r.play('ko', dt, false);
      else if (k) { const e = k.s + k.a; r.pose('attack', f.at < k.s ? .27 * Math.min(1, f.at / k.s) : f.at < e ? (k.leap ? .30 : .27 + .12 * (f.at - k.s) / k.a) : Math.min(.64, .39 + .25 * (f.at - e) / k.r)); }
      else if (f.stun > 0) r.play(f.ground ? 'hit' : 'launch', dt, false); else if (f.block > 0) r.pose('hit', .06); else if (Math.abs(f.vx) > 40) r.play('walk', dt, true, Math.max(.7, Math.abs(f.vx) / (f.c === 'troll' ? 130 : 210)) * Math.sign(f.vx * f.dir) || 1); else r.play(M.phase === 'intro' && M.five ? 'taunt' : 'idle', dt);
      if (r.t < 0) r.t += r.dur[r.cur]; const warn = k && f.at < k.s && f.at > k.s - .16; r.render(f.flash > 0 ? [1, 1, 1, .75] : warn ? [1, .12, .2, .28] : null); return; }
    if (LORD(f.c)) { f.fall = f.hp <= 0 ? Math.min(1, (f.fall || 0) + dt * 2.4) : 0; const k = f.act && KS(f); let arm = 0, tl = Math.abs(f.vx) > 40 ? 4 * Math.sign(f.vx * f.dir) : 0, kk = 8; if (k) { const w = f.at < k.s; arm = w ? k.arm : f.at < k.s + k.a ? k.to : -10; tl = w ? -9 : 13; kk = w ? 14 : 26; f.st = w ? 'x1' : ''; f.t = k.s - f.at; } else f.st = ''; if (f.stun > 0) { arm = -20; tl = -14; } if (f.block > 0) { arm = 75; kk = 30; tl = -5; } const q = 1 - Math.exp(-kk * dt); f.arm += (arm - f.arm) * q; f.tilt += (tl - f.tilt) * q; return; }
    let q, k = 18; if (f.stun > 0 || f.block > 0) q = LOCO.hurt(); else if (f.dash > 0) { q = LOCO.dash(); k = 34; } else if (f.act) { q = clipPose(f.act, f.at); k = f.act === 'hyaku' ? 240 : 60; } else if (flipOn(f)) { q = TUCK(); k = 42; } else if (!f.ground) q = f.vy < 0 ? LOCO.rise() : LOCO.fall(); else if (f.crouch || f.lock > .05) q = LOCO.crouch(); else if (Math.abs(f.vx) > 45) { const v = f.vx * f.dir; f.ph += v * dt * stepRate(v); q = LOCO.move(f.ph, v); k = 24; } else q = LOCO.idle(f.a);
    const pl = f.pose.plant, m = mix(f.pose, q, 1 - Math.exp(-k * dt)); m.sx = f.act === 'mill' ? q.sx : 1; if (pl !== q.plant && q.plant) m.y = 0; f.pose = m; f.rig.render(m, dt, f.vx * f.dir, f.vy, f.flash > 0 ? [1, .1, .2, .35] : null);
    if (f.dash > 0) { f.gt = (f.gt || 0) - dt; if (f.gt <= 0) { f.gt = .045; ghost(f, .3, f.i ? '#3a7dffc0' : '#ff1f44c0'); } }
  }
  function think(f, o, dt) {                                                // 電腦對手：等級 0 輕鬆、1 普通、2 困難
    f.ai -= dt; if (f.ai > 0) return; const L = M.level; f.ai = [.34, .2, .11][L] * rnd(.7, 1.3); for (const k in f.keys) f.keys[k] = false;
    const dx = o.x - f.x, d = Math.abs(dx), to = dx > 0 ? 'right' : 'left', back = dx > 0 ? 'left' : 'right', near = LORD(f.c) ? 230 : f.c === 'feather' ? 270 : !f.red ? KNS[f.c].atk.x * .86 : 112, r = Math.random(), smart = [.15, .4, .7][L] * (M.five ? .45 : 1);
    const threat = (o.act && d < (LORD(o.c) ? 330 : 190)) || G.shots.some(s => s.o === o && Math.abs(s.x - f.x) < 260); if (o.c === 'feather' && d > 170 && G.shots.some(s => s.o === o && Math.abs(s.x - f.x) < 300) && Math.random() < smart + .2) { if (f.red && r < .4) return setK(f, 'check', true); setK(f, to, true); return setK(f, r < .7 ? 'jump' : 'dash', true); }   // 遇到羽彈：擋下或跳過去逼近
    if (threat && Math.random() < smart) { if (f.red && r < .3) setK(f, 'check', true); else if (r < .7) setK(f, back, true); else setK(f, r < .87 ? 'dash' : 'jump', true); return; }
    if (f.en >= 100 && r < .5) return setK(f, 'ult', true); if (d > near) { setK(f, to, true); if (r < .12 + L * .05 && d > 260 && f.en >= 18) setK(f, 'storm', true); else if (r < .2) setK(f, 'jump', true); else if (r < .26 && LORD(f.c) && f.en >= 35) setK(f, 'hyaku', true); return; }
    if (r < [.45, .68, .85][L]) { setK(f, 'atk', true); } else if (r < .92 && f.en >= 35) { setK(f, Math.random() < .5 ? 'hyaku' : 'mill', true); f.ai = .5; } else setK(f, back, true);
  }
  const PAD = [[14, 'left'], [15, 'right'], [12, 'jump'], [13, 'down'], [0, 'jump'], [2, 'atk'], [3, 'storm'], [1, 'dash'], [4, 'mill'], [5, 'hyaku'], [7, 'ult'], [6, 'check']], padPrev = [{}, {}];
  function pads() { let l = []; try { l = [...navigator.getGamepads()].filter(Boolean); } catch {} l.slice(0, M.cpu ? 1 : 2).forEach((p, i) => { const now = {}; for (const [b, k] of PAD) now[k] ||= !!p.buttons[b]?.pressed; if (p.axes[0] < -.45) now.left = true; if (p.axes[0] > .45) now.right = true; if (p.axes[1] > .6) now.down = true; for (const k in now) if (now[k] !== !!padPrev[i][k]) setK(M.f[i], k, now[k]); padPrev[i] = now; }); }
  function step(dt) {
    if (M.tag && (M.tag.t += dt) > .7) M.tag = null; if (M.ln && (M.ln.t += dt) > .45) M.ln = null; M.card = (M.card || 0) + dt; M.cbt = Math.max(0, (M.cbt || 0) - dt);
    if (M.phase === 'end5') { M.end += dt; G.t += dt; const a = M.f[0], u = clamp((M.end - .6) / .5, 0, 1), q = LOCO.idle(G.t); if (OUT.includes(a.c)) a.rig.live(a, dt, { win: M.end > .5 }); else { a.pose = mix(a.pose, q, 1 - Math.exp(-14 * dt)); a.pose.look = u * u * (3 - 2 * u); a.rig.render(a.pose, dt, 0, 0); } G.shake = 0; M.z += (1.04 - M.z) * dt; M.cx += (770 - M.cx) * 4 * dt; M.cam = clamp(M.cx - VW / 2, 0, W - VW); if (M.end > 5.2) { M.phase = 'done'; M.over5(1, M); } return; }
    if (G.stop > 0) { G.stop -= dt; return; } if (G.slow > 0) { G.slow -= dt; dt *= .35; } const [a, b] = M.f; G.t += dt; M.pt -= dt; pads();
    if (M.phase === 'intro' && M.pt <= 0) { M.phase = 'fight'; M.pt = .8; Snd.fx('bell'); }
    if (M.phase === 'fight') { M.time -= dt; if (M.cpu) think(b, a, dt); if (M.cpu === 2) think(a, b, dt); if (M.time <= 0) { M.time = 0; M.phase = 'ko'; M.pt = 2.2; } }
    else if (M.phase === 'ko' && M.pt <= 0 && M.five) { if (a.hp / a.mx <= b.hp / b.mx) { M.phase = 'end'; M.over5(0, M); } else if (++M.ri > 4) { M.ri = 4; finale(); } else next(); return; }
    else if (M.phase === 'ko' && M.pt <= 0) { const ra = a.hp / a.mx, rb = b.hp / b.mx, w = Math.abs(ra - rb) < .005 ? -1 : ra > rb ? 0 : 1; if (w >= 0) M.wins[w]++; M.round++; if (Math.max(...M.wins) >= 2 || M.round > 5) { M.phase = 'end'; const i = M.wins[0] === M.wins[1] ? -1 : M.wins[0] > M.wins[1] ? 0 : 1; M.over(i, M); return; } round(); return; }
    upd(a, b, dt); if (G.mode !== 'pvp') return; upd(b, a, dt); if (G.mode !== 'pvp') return; riftTick(dt);
    const gap = (a.w + b.w) / 2 + 6, dx = b.x - a.x; if (Math.abs(dx) < gap && Math.abs(a.y - b.y) < 120 && !a.dash && !b.dash) { const p = (gap - Math.abs(dx)) / 2 * (Math.sign(dx) || 1); a.x = clamp(a.x - p, 50, W - 50); b.x = clamp(b.x + p, 50, W - 50); }
    for (const s of G.shots) { s.t -= dt; s.x += s.vx * dt; if (s.vy) { s.y += s.vy * dt; if (s.y > FLOOR - 14) { s.t = 0; burst(s.x, FLOOR - 14, 4); } } const o = M.f[1 - s.o.i], z = s.z || (s.big ? 46 : 28), q = s.act ? [s.x - z, s.y - z, s.x + z, s.y + z] : s.k === 'quake' ? [s.x - 26, FLOOR - 85, s.x + 26, FLOOR] : [s.x - 40, s.y - 70, s.x + 40, s.y + 70]; if (hit(q, box(o)) && damage(o, s.o, s.d, s.big ? 'heavy' : 'shot', s)) s.t = 0; } G.shots = G.shots.filter(s => s.t > 0);
    if (G.shots.length > 1) for (const s of G.shots) for (const r of G.shots) if (s.o !== r.o && s.t > 0 && r.t > 0 && Math.abs(s.x - r.x) < 60) { s.t = r.t = 0; burst(s.x, 520, 5); }
    for (const f of G.fx) f.t += dt; G.fx = G.fx.filter(f => f.t < f.T); for (const p of G.parts) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; } G.parts = G.parts.filter(p => p.t > 0); for (const t of G.texts) { t.t -= dt; t.y -= 46 * dt; } G.texts = G.texts.filter(t => t.t > 0);
    G.shake = Math.max(0, G.shake - dt * 40); anim(a, dt); anim(b, dt); const q = 1 - Math.exp(-5 * dt); M.z += (clamp(VW / (Math.abs(a.x - b.x) + 480), .9, 1.42) - M.z) * q; M.cx += (clamp((a.x + b.x) / 2, VW / 2 / M.z, W - VW / 2 / M.z) - M.cx) * q; M.cam = clamp(M.cx - VW / 2, 0, W - VW);
  }
  function draw() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.fillStyle = '#17050a'; ctx.fillRect(0, 0, VW, VH); const bg = IMG[M.bg || 'bg_plaza']; if (bg) { const s = 1400 / bg.width; ctx.drawImage(bg, -(1400 - VW) * M.cam / (W - VW), -(bg.height * s - VH) * .75, 1400, bg.height * s); }
    ctx.fillStyle = 'rgba(10,2,8,.18)'; ctx.fillRect(0, 0, VW, VH); ctx.save(); ctx.translate(VW / 2 + rnd(-1, 1) * G.shake * shakeK(), 628 + rnd(-1, 1) * G.shake * shakeK() * .6); ctx.scale(M.z, M.z); ctx.translate(-M.cx, -FLOOR); block([-60, FLOOR, W + 120, 200]);
    if (M.f.some(f => f.act === 'ult')) { ctx.fillStyle = 'rgba(8,0,12,.55)'; ctx.fillRect(-900, -900, W + 1800, 1500); }
    if (M.rift) riftDraw(ctx, IMG, M.rift, 0); const BL = M.f.filter(f => bladesTime(f, 1 / 60)); for (const f of BL) (f.bl.tiger ? tigerDraw : bladesDraw)(ctx, IMG, f.bl, f.bl.t, 0);
    const lie = o => { ctx.fillStyle = '#0007'; ctx.beginPath(); ctx.ellipse(o.x + 20, o.y + 3, (o.art || 300) * .42, 9, 0, 0, 7); ctx.fill(); if (o.rig) o.rig.draw(ctx, o.x, o.y, o.dir); else fallen(o, 1); }, down = o => koDraw(ctx, IMG, KON[o.c] || o.c, o.x, o.y, o.dir, 9, o.red ? 178 : KOH[o.c], 0) || lie(o); if (M.phase === 'end5' || M.phase === 'done') M.down.filter(o => !o.front).forEach(down);
    for (const f of (M.phase === 'end5' || M.phase === 'done' ? [M.f[0]] : [...M.f]).sort((p, q) => (p.act ? 1 : 0) - (q.act ? 1 : 0))) { ctx.fillStyle = f.i ? '#2f7dff66' : '#ff2f4f66'; ctx.beginPath(); ctx.ellipse(f.x, FLOOR + 3, f.w + 20, 8, 0, 0, 7); ctx.fill(); if (f.hp <= 0 && f.kt >= 0 && koDraw(ctx, IMG, KON[f.c] || f.c, f.x, f.y, f.dir, f.kt, f.red ? 178 : KOH[f.c], f.kt + Math.max(0, M.pt))) ; else if (OUT.includes(f.c)) { for (const g of f.ghosts) { ctx.globalAlpha = Math.min(.5, g.t * 3); f.rig.draw(ctx, g.x, g.y, HS, g.d, g.c); } ctx.globalAlpha = 1; ctx.save(); if (f.i && M.chars[0] === M.chars[1]) { ctx.shadowColor = '#4a92ff'; ctx.shadowBlur = 16; } flipDraw(ctx, f, () => f.rig.draw(ctx, f.x, f.y, HS, f.dir), f.c === 'feather' ? '#ffe9b0' : '#ff5040'); ctx.restore(); } else if (f.rig && f.c === 'hong') { for (const g of f.ghosts) { ctx.globalAlpha = Math.min(.62, g.t * 4); f.rig.draw(ctx, g.x, g.y, HS, g.d, g.c); } ctx.globalAlpha = 1; ctx.save(); if (f.i && M.chars[0] === M.chars[1]) { ctx.shadowColor = '#4a92ff'; ctx.shadowBlur = 16; } const w = q => f.act === 'mill' && whirl(ctx, IMG.fx_whirl, f.x, f.y + 6, f.at, 1.15, q); w(0); if (f.act === 'mill' && META.hs) { ctx.globalAlpha = standing(f.at); if (ctx.globalAlpha > .01) f.rig.draw(ctx, f.x, f.y, HS, f.dir); ctx.globalAlpha = 1; handstand(ctx, IMG, META.hs, f.x, f.y, HS, f.dir, f.at); } else flipDraw(ctx, f, () => f.rig.draw(ctx, f.x, f.y, HS, f.dir)); w(1); ctx.restore(); if (f.act && f.act !== 'mill' && f.at > .06) glow(f.x + f.dir * f.rig.foot[0] * HS, f.y - 1222 * HS + f.rig.foot[1] * HS, 46, '#ff2846', .8); } else if (f.rig) { if (!(M.five && M.phase === 'ko' && f.hp <= 0 && M.pt < .5 && M.pt * 24 % 2 < 1)) f.rig.draw(ctx, f.x, f.y, f.dir); } else fallen(f, f.fall || 0); if (M.phase === 'end5' || M.phase === 'done' || (M.five && M.phase === 'ko')) continue; ctx.textAlign = 'center'; ctx.font = `700 17px HongSans,HongSans2,sans-serif`; ctx.fillStyle = f.i ? '#8fbaff' : '#ff9aaa'; ctx.fillText((M.five ? f.n : f.i && M.cpu ? '電腦' : `${f.i + 1}P`) + ' ▼', f.x, f.y - (f.art || f.top || f.h) - (f.red ? 45 : 14)); }
    if (M.phase === 'end5' || M.phase === 'done') M.down.filter(o => o.front).forEach(down);
    if (M.rift) riftDraw(ctx, IMG, M.rift, 1); for (const f of BL) (f.bl.tiger ? tigerDraw : bladesDraw)(ctx, IMG, f.bl, f.bl.t, 1); for (const f of M.f) if (f.c === 'feather' && f.act === 'hyaku') chargeDraw(ctx, IMG, f.x + f.dir * 78, f.y - 116, f.dir, f.at, G.t);
    for (const s of G.shots) if (s.act) { glow(s.x, s.y, s.z ? s.z * 1.9 : s.big ? 90 : 60, s.k === 'fire' ? '#ff5a20' : '#ffc860', .5); drawShot(ctx, IMG, s); } else if (s.k === 'cres') sheet('slash', { x: s.x, y: s.y, s: 330, t: .46, T: 1, dir: -Math.sign(s.vx), rot: -.65 }); else { glow(s.x, s.y - 40, 90, '#ff2a3c', .8); sheet('slash', { x: s.x, y: s.y - 52, s: 210, t: .42, T: 1, dir: Math.sign(s.vx), rot: 2.2 }); }
    for (const f of G.fx) f.ink ? ink(ctx, f) : sheet(f.k, f); ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const p of G.parts) { ctx.globalAlpha = Math.min(1, p.t * 2); ctx.fillStyle = '#ff5a60'; ctx.fillRect(p.x, p.y, p.r, p.r); } ctx.restore();
    for (const t of G.texts) { ctx.globalAlpha = Math.min(1, t.t * 3); drawText(ctx, t.s, t.x, t.y, { z: t.z, w: 900, col: t.c, align: 'center', line: 5 }); } ctx.globalAlpha = 1; ctx.restore();
    if (M.phase === 'end5' || M.phase === 'done') { if (M.end < .2) { ctx.fillStyle = `rgba(255,248,230,${1 - M.end / .2})`; ctx.fillRect(0, 0, VW, VH); } if (M.end > 1.3) slam(ctx, '下一個', VW / 2, 130, 112, M.end - 1.3, SERIF); if (M.end > 1.9) drawText(ctx, '紅學姐大戰5男　全勝', VW / 2, 262, { z: 32, w: 900, serif: 1, col: '#ffd66b', align: 'center', line: 7, sp: 3 }); return; }
    if (M.rift) riftPost(ctx, IMG, M.rift, VW / 2 + (M.rift.tg[0].x - M.cx) * M.z, 628 + (M.rift.tg[0].y - 110 - FLOOR) * M.z, VW, VH, DPR);
    M.f.forEach((f, i) => { const w = 560, x = i ? VW - 14 - w : 14; vitals(ctx, { x, y: 12, w, hp: f.hp, max: f.mx, trail: trail(f), en: f.en, name: M.five ? f.n : `${i && M.cpu ? '電腦' : i + 1 + 'P'}　${f.n}`, img: face(f.c), t: G.t, flip: !!i, blue: !!i }); if (M.five) { if (i) for (let n = 0; n < 5; n++) gem(ctx, x + 20 + n * 26, 22, 8, n < M.ri || (n === M.ri && f.hp <= 0) ? '#e8274a' : '#2b0c14'); } else for (let n = 0; n < 2; n++) gem(ctx, i ? x + 20 + n * 26 : x + w - 20 - n * 26, 22, 8, M.wins[i] > n ? '#ffcf4d' : '#2b0c14'); if (f.en >= 100) drawText(ctx, '大招可用', i ? VW - 128 : 128, 92, { z: 15, w: 700, col: '#ff9aab', align: i ? 'right' : 'left', line: 4 }); });
    drawText(ctx, Math.ceil(M.time), VW / 2, 66, { z: 46, w: 900, serif: 1, col: M.time < 10 ? '#ff7a7a' : '#fff1dc', align: 'center', line: 7 });
    const big = M.phase === 'intro' ? (M.five ? '' : `第 ${M.round} 回合`) : M.phase === 'fight' && M.pt > 0 ? '開始！' : M.phase === 'ko' ? (M.time <= 0 ? '時間到' : 'K.O.') : ''; if (big === 'K.O.') slam(ctx, big, VW / 2, 230, 130, 2.6 - M.pt, SERIF); else if (big) title(ctx, big, VW / 2, 320, 78);
    if (M.five) {
      if (M.cbt > 0 && M.cb > 1) { const k = 1 + Math.max(0, M.cbt - 1.16) * 3; drawText(ctx, M.cb, 96, 270, { z: 92 * k | 0, w: 900, serif: 1, col: '#ffd66b', align: 'center', line: 15 }); drawText(ctx, '連擊', 180, 268, { z: 34, w: 900, serif: 1, align: 'center', col: '#fff3d6', line: 9 }); }
      if (M.card < 1.9) { const u = 1 - Math.pow(1 - clamp(M.card / .2, 0, 1), 3), ox = (1 - u) * 620 + Math.max(0, M.card - 1.68) * 3800, y = M.ri === 2 ? 196 : 500, w = FIVE[M.ri]; ctx.fillStyle = 'rgba(15,5,12,.93)'; ctx.beginPath(); ctx.moveTo(750 + ox, y); ctx.lineTo(1900, y - 18); ctx.lineTo(1900, y + 146); ctx.lineTo(708 + ox, y + 134); ctx.fill(); ctx.fillStyle = '#e0182d'; ctx.beginPath(); ctx.moveTo(738 + ox, y + 6); ctx.lineTo(757 + ox, y + 6); ctx.lineTo(720 + ox, y + 129); ctx.lineTo(701 + ox, y + 129); ctx.fill();
        drawText(ctx, ['第一位', '第二位', '第三位', '第四位', '最後一位'][M.ri], 776 + ox, y + 34, { z: 24, w: 900, serif: 1, col: '#ffd66b', line: 5 }); drawText(ctx, CHARS[w[0]].n, 770 + ox, y + 92, { z: 58, w: 900, serif: 1, col: '#fff3d6', line: 9 }); drawText(ctx, '弱點　' + weakText(M.hero, M.ri, w[3]), 774 + ox, y + 124, { z: 23, w: 700, col: '#ff8a92', line: 5 }); }
      else if (M.phase === 'fight') drawText(ctx, '弱點　' + weakText(M.hero, M.ri, FIVE[M.ri][3]), VW - 128, 114, { z: 16, w: 700, col: '#ffd66b', align: 'right', line: 4 });
    }
    if (M.tag && M.phase !== 'ko') slam(ctx, M.tag.s, VW / 2, 168, 46, M.tag.t, SERIF);
  }
  function fallen(o, u) { if (!u) return drawBoss(o); const e = u * u; ctx.save(); ctx.translate(o.x, o.y - 46 * e); ctx.rotate(-o.dir * 1.45 * e); ctx.translate(-o.x, -o.y); drawBoss(o); ctx.restore(); }       // 惡魔騎士往後倒
  function key(code, d) { const i = M.cpu ? 0 : K1[code] ? 0 : 1, k = M.cpu ? (single[code] === 'up' ? 'jump' : single[code]) : K1[code] || K2[code]; if (!k || k === 'pause' || !M.f[i]) return false; setK(M.f[i], k, d); return true; }
  const touch = (k, d) => M.f[0] && setK(M.f[0], k === 'up' ? 'jump' : k, d), release = () => M.f.forEach(f => { for (const k in f.keys) if (!(M.cpu && f.i)) f.keys[k] = false; });
  return { M, begin, five, finale, step, draw, key, touch, release };
}
