import { isTouch } from './device.js?v=87';
import { createJolt } from './jolt.js?v=87';
import { createFront, FX } from './front.js?v=87';
import { shakeK, hurtK } from './system.js?v=87';
// 第五章　圍城之夜：站在高牆上往下守城。怪物從城門湧出 → 跑到牆腳 → 哥布林扛梯子來架 → 沿梯子爬上來；射斷梯子，上面的全部摔下去
// 按住滑鼠＝起身拉弓、放開＝躲回城垛並裝填，R 裝填，空白鍵＝月光大招。擊倒怪物累積月光，月之弓分五型越來越強
import { foeRig, drawBat } from './foes.js?v=87';
import { koDraw, hasPose, poseOf } from './pose.js?v=87';
import { KIND } from './beasts.js?v=87';
import { equip, gearDown, armsOf } from './kin.js?v=87';
const WEAR = { mage: KIND.gmage };   // 圍城的法師和地面關卡同一套帽子、法杖、披風
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a), mix = (a, b, u) => a + (b - a) * u, TAU = Math.PI * 2;
const ART = { werewolf: 208, skeleton: 190, troll: 356, goblin: 128 };
// hp、體型（k=1 時的高）、走速、climb＝每秒爬幾成、預警秒數、傷害、弱點（比例）
const E = {
  gob: { m: 'goblin', hp: 40, h: 172, v: .24, climb: .115, warn: 1.0, dmg: 7, weak: .82, r: 60 }, bone: { m: 'skeleton', hp: 62, h: 225, v: .17, climb: .085, warn: 1.15, dmg: 8, weak: .9, r: 64, shoot: 1 },
  wolf: { m: 'werewolf', hp: 78, h: 240, v: .34, climb: .17, warn: .85, dmg: 11, weak: .86, r: 78 }, bat: { bat: 1, hp: 16, h: 120, v: .09, warn: .9, dmg: 6, weak: .5, r: 60, fly: 1, shoot: 1 },
  mage: { m: 'goblin', hp: 70, h: 205, v: .2, warn: 1.7, dmg: 6, weak: .82, r: 66, shoot: 1, mage: 1 },   // 遠遠站著放彈幕
  troll: { m: 'troll', hp: 420, h: 430, v: .1, warn: 1.5, dmg: 18, weak: .86, r: 140, shoot: 1, rock: 1 },
};
const WAVES = [   // hp＝怪物血量倍率、cap＝場上同時幾隻、lad＝同時幾座梯子
  { n: '第一波　哥布林先鋒', lad: 1, hp: 1, cap: 8, q: [['gob', 4], ['gob', 5], ['bat', 3], ['gob', 6]] }, { n: '第二波　骸骨弓隊', lad: 2, hp: 1.4, cap: 10, q: [['bone', 4], ['gob', 5], ['mage', 1], ['bat', 4], ['bone', 5], ['mage', 2], ['gob', 6]] },
  { n: '第三波　狼群', lad: 2, hp: 1.8, cap: 11, q: [['wolf', 4], ['bone', 4], ['mage', 2], ['bat', 4], ['wolf', 5], ['mage', 2], ['gob', 6], ['wolf', 5]] }, { n: '第四波　攻城巨魔', lad: 3, hp: 2.3, cap: 13, q: [['troll', 1], ['gob', 7], ['mage', 3], ['bone', 5], ['troll', 1], ['bat', 5], ['mage', 2], ['wolf', 5]] },
  { n: '第五波　血月總攻', lad: 3, hp: 2.9, cap: 15, q: [['wolf', 6], ['bone', 5], ['mage', 3], ['troll', 2], ['gob', 8], ['bat', 5], ['mage', 3], ['wolf', 6], ['troll', 2]] },
];
// 月之弓五型：n＝一次幾支箭、d＝每支傷害、gap＝箭的間隔、col＝箭的顏色、boom＝命中爆開半徑、chain＝月光跳到旁邊幾隻、disc＝每幾箭射出一次月輪
const BOW = [
  { n: '新月弓', kill: 0, s: 1, d: 13, gap: 0, w: 1, col: ['#e8f2ff', '120,170,255'], ult: '月光齊射', u: 130 },
  { n: '弦月弓', kill: 15, s: 2, d: 9, gap: 20, w: 1.15, col: ['#eef6ff', '110,190,255'], ult: '月光齊射', u: 150, tip: '一次射出兩支箭' },
  { n: '盈月弓', kill: 45, s: 3, d: 8, gap: 22, w: 1.3, col: ['#f2f0ff', '150,150,255'], disc: 5, ult: '月雨', u: 190, tip: '三支箭，每五箭射出一次月輪，大招變成月雨' },
  { n: '滿月弓', kill: 85, s: 3, d: 9, gap: 22, w: 1.6, col: ['#fff6ff', '205,150,255'], disc: 4, chain: 2, ult: '月雨', u: 220, tip: '月光會跳到旁邊的敵人身上' },
  { n: '月神之弓', kill: 130, s: 5, d: 8, gap: 21, w: 1.9, col: ['#fffbe6', '255,214,120'], disc: 3, chain: 2, boom: 62, ult: '滿月降臨', u: 300, tip: '五支箭，命中就爆開，大招變成滿月降臨' },
];
const GATE = 278, BASE = 438, KB = .55, AMMO = 14, RELOAD = 1.15, CORE = 300;
export const WALL = { y: 632, h: 330, slots: [190, 420, 850, 1075], stand: 640, hide: 524, gap: .27 };   // 城垛缺口底、缺口中心、紅起身與躲藏的位置（build_siege.py 量圖後對過）
export function createSiege({ G, IMG, ctx, VW, VH, DPR, Snd, glow, drawText, vitals, bossBar, face, menu, title, talk, trail, CHARS, hero, clear, retry, hide }) {
  let S = null; const cv = ctx.canvas, keys = {}, M = { x: 640, y: 330, down: false };
  const at = e => { const r = cv.getBoundingClientRect(); M.x = clamp((e.clientX - r.left) / r.width * VW, 10, VW - 10); M.y = clamp((e.clientY - r.top) / r.height * VH, 10, VH - 10); };
  addEventListener('mousemove', e => { if (G.mode === 'siege') at(e); }); cv.addEventListener('mousedown', e => { if (G.mode === 'siege') { at(e); if (e.button === 0) M.down = true; else if (e.button === 2) { if (S.front) M.guard = true; else burst(); } } else if (G.mode === 'talk') talk.next(); }); addEventListener('mouseup', e => { if (e.button === 0) M.down = false; if (e.button === 2) M.guard = false; }); addEventListener('blur', () => { M.down = M.guard = false; });
  // 觸控：手指按在畫面上＝瞄準並連射
  const tch = e => { if (G.mode !== 'siege') return; const t = e.targetTouches[0]; if (t) { at(t); M.down = true; } else M.down = false; e.preventDefault(); }; for (const n of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) cv.addEventListener(n, tch, { passive: false });
  cv.addEventListener('contextmenu', e => G.mode === 'siege' && e.preventDefault());
  // 視差：背景、怪物、梯子、城垛一起動，準心換算回同一個座標，才不會滑步或打偏
  const off = () => ({ x: -(M.x - 640) / 640 * 30, y: -(M.y - 360) / 360 * 14 }), aim = () => { const o = off(); return { x: M.x - o.x, y: M.y - o.y }; };
  const lv = () => S.lv, bow = () => BOW[S.lv];
  // ───── 場景座標 ─────
  const field = (x, z) => { z = clamp(z, 0, 1.05); return { x: mix(672, 640, z) + x * (26 + 508 * Math.pow(z, 1.15)), y: GATE + (BASE - GATE) * Math.pow(z, 1.25), k: .13 + (KB - .13) * Math.pow(z, 1.12) }; };
  const footX = i => (WALL.slots[i] - 640) * .74 + 640, laneOf = i => (footX(i) - 640) / 534;
  // 梯子上第 v 成的位置（含近大遠小）：v=0 牆外地面、v=1 搭在城垛缺口
  function rung(L, v) {
    const u = L.st === 'raise' ? 1 - Math.pow(1 - clamp(1 - L.t / 1.1, 0, 1), 2) : 1, a = { x: footX(L.i), y: BASE + 4 }, b = { x: mix(a.x, WALL.slots[L.i], u), y: mix(BASE - 170, WALL.y - 6, u * u), k: mix(KB, 1.02, u) };
    const d0 = 1 / KB, d1 = 1 / b.k, d = mix(d0, d1, v), f = L.st === 'break' ? L.fall : 0; return { x: mix(a.x * d0, b.x * d1, v) / d + f * f * 40 * (L.i < 2 ? -1 : 1) * v, y: mix(a.y * d0, b.y * d1, v) / d - Math.sin(Math.min(1, f) * 1.5) * 190 * v * v, k: 1 / d };
  }
  const scr = e => {
    if (e.st === 'climb') { const p = rung(e.L, e.v); return { ...p, y: p.y + 4 }; } if (e.st === 'top') return { x: WALL.slots[e.i], y: WALL.y + e.h * .52 + Math.max(0, e.rise) * e.h * .6, k: 1.02 }; if (e.st === 'fall') return { x: e.fx, y: e.fy, k: e.fk };
    const p = field(e.x, e.z); return e.fly ? { ...p, y: p.y - 60 - 150 * p.k - Math.sin(e.a * 2.2) * 40 * p.k, k: p.k * 1.15 } : p;
  };
  const depth = f => f.st === 'top' ? 4 : f.st === 'climb' ? 2 + f.v : f.z;
  // ───── 開場、波次 ─────
  // 二周目的正面對決也走這裡：同一座城牆、同一把弓，對手換成 front.js 的魔龍
  let FC = null; function front(max, cb) { FC = cb || FC; begin(max, null, 1); M.guard = false; }
  const rush = max => begin(max, { w: WAVES.length, kill: BOW[4].kill, score: 0, time: 0 });      // 打王回顧：直接打攻城獸
  function begin(max, ck, fr) {
    S = G.sg = { hp: max, max, en: ck ? 60 : 0, cover: 100, ammo: AMMO, rel: 0, up: 0, cd: 0, w: ck ? ck.w - 1 : -1, i: 0, t: 0, time: ck?.time || 0, next: 1.2, score: ck?.score || 0, kill: ck?.kill || 0, lv: 0, n: 0, foes: [], lads: [], ln: 2, shots: [], arrows: [], fx: [], ult: null, msg: null, boss: null, inv: 0, hit: 0, shake: 0, lup: 0, fresh: 1 };
    if (fr) { S.front = FR.make(); S.kill = BOW[4].kill; S.en = 40; S.lv = 4; S.up = 1; M.down = false; M.x = 640; M.y = 330; G.mode = 'siege'; Snd.music('demon3'); return; }
    while (S.lv < 4 && S.kill >= BOW[S.lv + 1].kill) S.lv++; M.down = false; M.x = 640; M.y = 330; G.mode = 'siege'; G.t = G.t || 0; Snd.music('siege'); if (!G.heard?.q) { (G.heard ||= {}).q = 1; talk.start('q', () => { G.mode = 'siege'; }); }
  }
  const say = (n, s, t = 2.8) => { S.msg = { n, s, t }; };
  function wave() {
    S.w++; S.ck = { w: S.w, kill: S.kill, score: S.score, time: S.time }; for (const L of S.lads) if (L.st !== 'break') snap(L, 1);
    if (S.w < WAVES.length) { S.i = 0; S.next = 1.6; S.ln = .8; say(WAVES[S.w].n, S.w ? '城垛補好了一些' : '牠們會扛梯子來爬牆，把梯子射斷'); S.cover = Math.min(100, S.cover + 35); S.hp = Math.min(S.max, S.hp + 25); Snd.fx('bell'); chat(S.w === 1 ? 'q2' : ''); }
    else if (!S.boss) { S.boss = { x: 0, z: .62, hp: 7500, mx: 7500, a: 0, st: 'in', t: 2.2, core: 0, cores: [], n: 0, flash: 0 }; S.cover = 100; S.hp = Math.min(S.max, S.hp + 40); say('血月攻城獸', '打掉發光的紅色核心，讓牠停下來'); Snd.music('boss'); Snd.fx('big'); S.shake = 16; chat('q3'); }
  }
  // 波與波之間的插話，每個紀錄只播一次
  function chat(k) { if (!k || G.replay || !talk.has(k) || (G.heard ||= {})[k]) return; G.heard[k] = 1; M.down = false; talk.start(k, () => { G.mode = 'siege'; }); }
  const mk = (k, o) => { const c = { ...E[k] }; c.hp = Math.round(c.hp * (S.boss ? 2.6 : WAVES[S.w]?.hp || 1)); return { ...c, k, x: 0, z: 0, a: rnd(0, 5), mx: c.hp, st: 'go', t: rnd(1, 2.6), stop: 1, flash: 0, tx: rnd(-.7, .7), ...o }; };
  const spawn = (k, n) => { for (let i = 0; i < n; i++) { const c = E[k], arch = c.shoot && (k !== 'bone' || i % 2 === 0); S.foes.push(mk(k, { x: clamp(((i + .5) / n * 2 - 1) * .9 + rnd(-.1, .1), -.95, .95), z: rnd(0, .03) - i * .035, shoot: arch ? 1 : 0, stop: arch ? c.mage ? rnd(.3, .42) : k === 'troll' ? rnd(.72, .82) : rnd(.45, .75) : 1 })); } };
  const freeSlot = () => { const q = [0, 1, 2, 3].filter(i => !S.lads.some(L => L.i === i && L.st !== 'break') && !S.foes.some(f => f.st === 'top' && f.i === i && f.hp > 0)); return q.length ? q[Math.random() * q.length | 0] : -1; };
  function team() { const i = freeSlot(); if (i < 0) return false; const mx = 190 + 110 * Math.min(4, S.w), L = { i, st: 'carry', z: 0, hp: mx, mx, t: 0, a: 0, fall: 0, flash: 0 }; S.lads.push(L); for (const s of [-1, 1]) S.foes.push(mk('gob', { L, side: s, st: 'carry', x: laneOf(i), hp: 70 + 48 * Math.min(4, S.w), mx: 70 + 48 * Math.min(4, S.w) })); Snd.fx('warn'); return true; }
  // ───── 受傷、擊倒 ─────
  const lose = () => { if (G.replay) return G.recall.over(); G.mode = 'over'; Snd.music(null); menu('<h1>月色未盡</h1><h2>' + (isTouch() ? '按住「護罩」撐開' : '按住右鍵撐開') + '血月護罩，快打到的瞬間開可以彈回去；胸口的核心亮開時再射</h2>', [['再站起來', () => { hide(); front(S.max); }], ['回標題', title]]); };
  function hurt(d, past) {
    d *= hurtK(); if (S.inv > 0) return; if (S.hid) { const c = S.cover; S.cover = Math.max(0, c - d * (past ? .5 : .8)); S.shake = 7; Snd.fx('parry'); if (c > 0 && S.cover <= 0) { say('城垛被打碎了', '躲著還是安全，但拉弦會變慢'); Snd.fx('break'); } return; }   // 蹲下＝一定不會受傷；城垛碎了只會讓拉弦變慢
    S.hp -= d; S.hit = .5; S.inv = .35; S.shake = 13; Snd.fx('hurt'); if (S.hp <= 0) { S.hp = 0; if (G.replay) return G.recall.over(); G.mode = 'over'; Snd.music(null); const ck = S.ck, mx = S.max; menu('<h1>城牆失守</h1><h2>紅圈收緊時放開滑鼠躲好；梯子一架起來就先射斷</h2>', [['從這一波再守', () => { hide(); begin(mx, ck); }], ['整關重來', retry], ['回標題', title]]); }
  }
  function kill(f, how) {
    if (f.dead) return; const p = scr(f), y = p.y - (f.fly ? 0 : f.h * p.k * .5); f.dead = f.fly || f.st === 'climb' || f.st === 'top' ? .5 : .9; f.hp = 0; S.score += (f.mx * 3 | 0) + (how ? 40 : 0); S.en = Math.min(100, S.en + 2.2); spark(p.x, y, 18); Snd.fx('break'); if (f.m === 'troll') S.shake = 14; if (S.boss?.st === 'dead') return;
    const v = f.k === 'troll' ? 4 : 1; S.kill += v; for (let i = 0; i < 2 + v; i++) S.fx.push({ k: 'soul', x: p.x, y, sx: rnd(-90, 90), sy: rnd(-110, 30), t: rnd(.6, .95), T: .95 });
    if (S.lv < 4 && S.kill >= BOW[S.lv + 1].kill) { S.lv++; S.lup = 1.3; S.inv = Math.max(S.inv, .8); S.ammo = AMMO; S.rel = 0; S.shake = 10; say(`月之弓　${BOW[S.lv].n}`, BOW[S.lv].tip, 3); Snd.fx('bell'); Snd.tone(660, 1320, .5, .3, 'triangle'); Snd.tone(990, 1980, .7, .25, 'sine', .12); }
  }
  // 梯子斷掉：上面的怪物全部摔下去
  function snap(L, quiet) {
    if (L.st === 'break') return; const was = L.st; let n = 0; if (was !== 'carry') { for (const f of S.foes) if (f.L === L && f.st === 'climb' && f.hp > 0) { const p = scr(f); Object.assign(f, { fx: p.x, fy: p.y, fk: p.k, vx: rnd(-90, 90), vy: -190, rot: 0, vr: rnd(-7, 7) }); kill(f, 1); f.st = 'fall'; f.dead = .95; n++; } } else for (const f of S.foes) if (f.L === L && f.st === 'carry') { f.st = 'go'; f.z = L.z; f.L = null; }
    const m = was === 'carry' ? field(laneOf(L.i), L.z) : rung(L, .55); L.was = was; L.st = 'break'; L.t = .9; L.at = m; for (let i = 0; i < 14; i++) S.fx.push({ k: 'wood', x: m.x + rnd(-30, 30), y: m.y + rnd(-70, 60), vx: rnd(-260, 260), vy: rnd(-320, 20), a: rnd(0, 6), va: rnd(-12, 12), w: rnd(10, 34) * m.k, t: rnd(.6, 1.1) });
    if (!quiet) { S.score += 150 + n * 100; S.en = Math.min(100, S.en + 6); S.shake = 12; Snd.fx('break'); Snd.fx('big'); num(m.x, m.y - 40, n ? `梯子斷了　${n} 隻摔下去` : '梯子斷了', 1); }
  }
  const cores = b => { const p = bossPos(b); return b.cores.filter(c => c.hp > 0).map(c => ({ c, x: p.x + c.x * p.h, y: p.y - c.y * p.h, r: 34 })); }, bossPos = b => ({ x: 640 + b.x * 420, y: 586 + Math.sin(b.a * 1.4) * 5, h: 470 });
  const ladHit = (L, x, y, g) => { if (L.st === 'break' || L.st === 'carry' && L.z < NEAR) return false; if (L.st === 'carry') { const p = field(laneOf(L.i), L.z); return Math.abs(x - p.x) < 95 * p.k + g && Math.abs(y - (p.y - 118 * p.k)) < 24 * p.k + g; } for (let v = .04; v <= 1; v += .06) { const p = rung(L, v); if (Math.abs(x - p.x) < 52 * p.k + g && Math.abs(y - p.y) < 22 * p.k + g) return true; } return false; };
  const far = z => .2 + .8 * clamp((z - .25) / .6, 0, 1);   // 太遠的箭沒力，靠近才痛
  function hitFoe(f, x, y, d, head) { const p = scr(f); if (/^(go|aim|carry|wait)$/.test(f.st) && !f.fly) d *= far(f.z); f.hp -= d * (head ? 2 : 1); f.flash = .1; if (f.st === 'aim' && (f.m !== 'troll' || head)) f.t += .1; if (f.st === 'climb') f.v = Math.max(0, f.v - .012); num(x, y, Math.round(d * (head ? 2 : 1)), head); S.en = Math.min(100, S.en + .55); S.score += 10; if (f.hp <= 0) kill(f); return p; }
  const box = (f, x, y, big) => { const p = scr(f), h = f.h * p.k, cy = f.fly ? p.y : p.y - h * .5; return Math.abs(x - p.x) < f.r * p.k * big + 7 && Math.abs(y - cy) < h * .52 * big + 6; }, NEAR = .3;   // 還沒走出城門霧氣的射不到
  function dmgAt(x, y, d, big) {
    if (S.front) return FR.hit(x, y, d, big); const B = bow(), g = big ? 26 : 5; for (const s of S.shots) { const p = shotPos(s); if (s.u > 0 && Math.hypot(x - p.x, y - p.y) < 30 + 40 * s.u) { s.dead = 1; S.score += 20; spark(p.x, p.y, 10); Snd.fx('parry'); return true; } }
    const near = S.foes.filter(f => f.hp > 0 && f.z > (f.fly ? 0 : NEAR) && box(f, x, y, big ? 1.7 : 1)).sort((a, b) => depth(b) - depth(a)); let f = near[0]; const L = S.lads.find(l => l.st !== 'carry' && ladHit(l, x, y, g)) || !f && S.lads.find(l => l.st === 'carry' && ladHit(l, x, y, g));
    if (L && (!f || depth(f) < 2 || big)) { L.hp -= d; L.flash = .08; num(x, y, Math.round(d), 0); spark(x, y, 4, '#d9b48a'); Snd.fx('stone'); S.en = Math.min(100, S.en + .8); if (L.hp <= 0) snap(L); if (!big) return true; }
    if (f) {
      const p = scr(f), head = !f.fly && y < p.y - f.h * p.k * (f.weak - .14); if (big) for (const q of near) hitFoe(q, x, y, d, 0); else hitFoe(f, x, y, d, head); spark(x, y, 5); Snd.fx('hit');
      if (B.chain && Math.random() < .5) { let from = { x, y }; for (const q of S.foes.filter(q => q !== f && q.hp > 0 && q.z > 0).map(q => { const s = scr(q); return { q, x: s.x, y: s.y - (q.fly ? 0 : q.h * s.k * .5) }; }).filter(o => Math.hypot(o.x - x, o.y - y) < 230).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)).slice(0, B.chain)) { S.fx.push({ k: 'bolt', x: from.x, y: from.y, x1: q.x, y1: q.y, t: .22 }); hitFoe(q.q, q.x, q.y, 7, 0); from = q; } }
      return true;
    }
    if (L) return true; const b = S.boss; if (b && b.hp > 0 && b.st !== 'in') { for (const c of cores(b)) if (Math.hypot(x - c.x, y - c.y) < c.r + (big ? 34 : 12)) { c.c.hp -= d; b.hp -= d; b.flash = .06; num(x, y, Math.round(d), 1); spark(x, y, 7); S.en = Math.min(100, S.en + 1.2); Snd.fx('hit'); if (c.c.hp <= 0) { Snd.fx('big'); S.shake = 14; spark(c.x, c.y, 40); if (!b.cores.some(q => q.hp > 0)) { b.st = 'down'; b.t = 5; say('核心全碎', '現在打哪裡都有效'); } } bossCheck(); return true; }
      const p = bossPos(b); if (Math.abs(x - p.x) < p.h * .42 && y > p.y - p.h * .95 && y < p.y) { const q = b.st === 'down' ? d * 1.35 : d * .3; b.hp -= q; b.flash = .06; num(x, y, Math.max(1, Math.round(q)), b.st === 'down'); spark(x, y, 4); S.en = Math.min(100, S.en + .8); Snd.fx('hit'); bossCheck(); return true; } }
    return false;
  }
  function bossCheck() { const b = S.boss; if (b.hp > 0 || b.st === 'dead') return; b.hp = 0; b.st = 'dead'; b.t = 2.4; S.shots = []; for (const L of S.lads) snap(L, 1); S.foes = []; S.shake = 28; S.score += 5000; Snd.music(null); Snd.fx('big'); }
  const num = (x, y, s, c) => S.fx.push({ k: 'n', x: x + rnd(-14, 14), y: y - 14, s, c, t: typeof s === 'string' ? 1.3 : .6 }), spark = (x, y, n, c) => { for (let i = 0; i < n && S.fx.length < 300; i++) { const a = rnd(0, 6.3), v = rnd(60, 340); S.fx.push({ k: 'e', c, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, t: rnd(.2, .6), r: rnd(2, 5) }); } };
  const shotPos = s => { const w = Math.sin(clamp(s.u, 0, 1) * Math.PI), q = s.sw ? s.sa + s.u * 7 : 0; return { x: s.x0 + (s.x1 - s.x0) * s.u + (s.sw ? Math.cos(q) * s.sw * w : 0), y: s.y0 + (s.y1 - s.y0) * s.u - w * (s.rock ? 170 : s.orb ? 20 : 60) + (s.sw ? Math.sin(q) * s.sw * .55 * w : 0) }; };
  // 彈幕：0 扇形（左到右掃過城牆）、1 螺旋（繞著圈收過來）。只有落在紅附近的會痛，躲回城垛或射掉都行
  function curtain(x, y, k, n, dmg = 6) { for (let i = 0; i < n; i++) { const e = n > 1 ? i / (n - 1) * 2 - 1 : 0; S.shots.push({ x0: x, y0: y, x1: k ? 610 + rnd(-70, 70) : 610 + e * 430, y1: k ? 600 : 612, u: -i * (k ? .085 : .06), T: k ? 1.9 : 1.6, dmg, orb: 1, sw: k ? 150 : 0, sa: i * TAU / n * 2 }); } Snd.tone(520, 1250, .5, .16, 'triangle'); }
  // ───── 大招：齊射 → 月雨 → 滿月降臨 ─────
  function burst() { if (G.mode !== 'siege' || S.en < 100 || S.ult) return; const B = bow(), k = S.lv < 2 ? 0 : S.lv < 4 ? 1 : 2, a = aim(); S.en = 0; S.inv = [1.2, 1.8, 3.2][k]; S.ult = { k, t: 0, T: [.9, 1.5, 3][k], hit: 0, x: a.x, y: a.y, rain: Array.from({ length: k ? 34 : 0 }, () => ({ x: rnd(60, 1220), y: rnd(270, 560), t: rnd(.15, .95) })) }; say(B.ult, '', 1.2); S.shake = 14; Snd.fx('big'); Snd.tone(1200, 200, .9, .4, 'triangle'); Snd.tone(330, 990, 1.1, .2, 'sine', .1); S.shots = []; }
  function ultHit() {
    const d = bow().u, k = S.ult.k; S.shake = 24 + k * 6; Snd.fx('big'); S.shots = []; if (S.front) return FR.ult(d); for (const L of S.lads) if (L.st !== 'break') { if (k) snap(L); else { L.hp -= 80; if (L.hp <= 0) snap(L); } }
    for (const f of S.foes) if (f.hp > 0 && f.z > 0) { const p = scr(f); f.hp -= d; f.flash = .2; num(p.x, p.y - 60 * p.k, d, 1); if (f.hp <= 0) kill(f); } if (k === 2) S.cover = Math.min(100, S.cover + 40);
    const b = S.boss; if (b && b.hp > 0 && b.st !== 'in') { b.hp -= d * 1.3; for (const c of b.cores) c.hp -= d * .45; if (b.cores.length && !b.cores.some(q => q.hp > 0) && b.st !== 'down') { b.st = 'down'; b.t = 5; } bossCheck(); }
  }
  const handAt = () => { const r = hero() === 'feather' ? -1 : 1; return { x: (S.front ? FX : WALL.stand) + r * 84, y: 452 }; };
  function shoot() {
    const B = bow(), a = aim(), h = handAt(); S.ammo--; S.n++; S.cd = .16; JO.kick(.55 + S.lv * .1); const disc = B.disc && S.n % B.disc === 0; for (let i = 0; i < B.s; i++) { const o = i - (B.s - 1) / 2; S.arrows.push({ x0: h.x, y0: h.y, x: a.x + o * B.gap + rnd(-4, 4), y: a.y + Math.abs(o) * 5 + rnd(-4, 4), b: o * 26, t: .13, d: B.d }); } if (disc) S.arrows.push({ x0: h.x, y0: h.y, x: a.x, y: a.y, b: 0, t: .2, T: .2, d: 16 + S.lv * 5, disc: 1 });
    Snd.hiss(3200 + S.lv * 500, 900, .08, .16); Snd.tone(980 + S.lv * 130, 420, .09, .12, 'triangle'); if (disc) Snd.tone(1500, 700, .25, .14, 'sine'); if (S.ammo === 0) S.rel = RELOAD;
  }
  // ───── 每格 ─────
  function step(dt) {
    if (!S) return; S.t += dt; S.time += dt; for (const k of ['cd', 'inv', 'hit', 'lup']) S[k] = Math.max(0, S[k] - dt); S.shake *= Math.pow(.02, dt); if (S.msg && (S.msg.t -= dt) <= 0) S.msg = null;
    const sp = 620 * dt; if (keys.KeyA || keys.ArrowLeft) M.x = Math.max(10, M.x - sp); if (keys.KeyD || keys.ArrowRight) M.x = Math.min(VW - 10, M.x + sp); if (keys.KeyW || keys.ArrowUp) M.y = Math.max(10, M.y - sp); if (keys.KeyS || keys.ArrowDown) M.y = Math.min(VH - 10, M.y + sp);
    const gd = S.front?.g, want = (M.down || keys.KeyJ) && S.rel <= 0 && !gd; S.up = S.front ? 1 : clamp(S.up + (want ? dt * 8 : -dt * 9), 0, 1); S.hid = !S.front && S.up < (want ? .3 : .85); if (S.rel > 0 && (S.rel -= dt * (S.front || S.cover > 0 ? 1 : .6)) <= 0) { S.ammo = AMMO; Snd.fx('pick'); } if (!want && S.rel <= 0 && S.ammo < AMMO && (S.up <= 0 || gd)) S.rel = RELOAD * (.45 + .55 * (1 - S.ammo / AMMO));
    if (want && S.up >= .8 && S.cd <= 0 && S.ammo > 0) shoot();
    for (const a of S.arrows) if ((a.t -= dt) <= 0 && !a.hit) { a.hit = 1; dmgAt(a.x, a.y, a.d, a.disc); const r = bow().boom; if (r && !a.disc && Math.random() < .4) { S.fx.push({ k: 'boom', x: a.x, y: a.y, r, t: .3 }); for (const f of S.foes) if (f.hp > 0 && f.z > 0) { const p = scr(f), y = p.y - (f.fly ? 0 : f.h * p.k * .5); if (Math.hypot(p.x - a.x, y - a.y) < r) hitFoe(f, p.x, y, 5, 0); } } } S.arrows = S.arrows.filter(a => a.t > -.08);
    if (S.ult) { const u = S.ult; u.t += dt; if (!u.hit && u.t > u.T * (u.k === 2 ? .5 : u.k ? .5 : .25)) { u.hit = 1; ultHit(); JO.kick(2.4); } if (u.t >= u.T) S.ult = null; }
    if (S.front) { FR.step(dt); if (S) fxStep(dt); return; }
    const live = S.foes.filter(f => f.hp > 0).length; if (S.boss && !S.fresh) boss(dt); else { if (S.fresh) { S.fresh = 0; wave(); } const W = WAVES[S.w]; S.next -= dt; if (W && S.i < W.q.length && (S.next <= 0 && live < W.cap || !live && S.next < 1)) { spawn(...W.q[S.i++]); S.next = 3.6; } else if (W && S.i >= W.q.length && !live && S.next < 4.8) wave(); }
    // 梯隊：牆腳有怪在等、或這一波還沒出完，就再派一組扛梯子來
    if (S.boss ? S.boss.st !== 'dead' && S.boss.st !== 'in' : S.w >= 0) { const act = S.lads.filter(L => L.st !== 'break').length, wait = S.foes.some(f => f.hp > 0 && !f.shoot && !f.fly && f.st !== 'top'), lim = S.boss ? 1 : WAVES[S.w]?.lad || 0; S.ln -= dt; if (S.ln <= 0 && act < lim && (wait || !S.boss && S.i > 0 && S.i < WAVES[S.w].q.length)) { team(); S.ln = S.boss ? 11 : 6.5 - S.w * .4; } }
    for (const L of S.lads) ladder(L, dt); S.lads = S.lads.filter(L => L.st !== 'break' || L.t > 0);
    for (const f of S.foes) { foe(f, dt); if (G.mode !== 'siege') return; } S.foes = S.foes.filter(f => f.hp > 0 || (f.dead -= dt) > 0).sort((a, b) => depth(a) - depth(b));
    for (const s of S.shots) { s.u += dt / s.T; if (s.u >= 1 && !s.dead) { s.dead = 1; if (!s.orb || Math.abs(s.x1 - 610) < 100) hurt(s.dmg); spark(s.x1, s.y1, s.orb ? 7 : 14, s.orb ? '#d9a0ff' : 0); } } S.shots = S.shots.filter(s => !s.dead); if (G.mode !== 'siege') return;
    fxStep(dt);
  }
  function fxStep(dt) {
    for (const p of S.fx) { p.t -= dt; if (p.k === 'e' || p.k === 'wood') { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.k === 'wood' ? 900 : 500) * dt; if (p.va) p.a += p.va * dt; } else if (p.k === 'n') p.y -= 46 * dt; } S.fx = S.fx.filter(p => p.t > 0);
  }
  function ladder(L, dt) {
    L.a += dt; L.flash = Math.max(0, L.flash - dt); if (L.st === 'break') { L.t -= dt; L.fall += dt * 1.5; return; }
    if (L.st === 'carry') { const q = S.foes.filter(f => f.L === L && f.st === 'carry' && f.hp > 0); if (!q.length) return snap(L, L.z < .02); L.z += (q.length > 1 ? L.z < NEAR ? .4 : .24 : .1) * dt; L.slow = q.length < 2; for (const f of q) { f.z = L.z; const p = field(0, L.z); f.x = laneOf(L.i) * Math.min(1, L.z * 1.6) + f.side * 74 * p.k / (26 + 508 * Math.pow(clamp(L.z, 0, 1), 1.15)); } if (L.z >= 1) { L.st = 'raise'; L.t = 1.1; for (const f of q) { f.st = 'wait'; f.t = 1; } Snd.fx('warn'); say('梯子架上來了', '射斷它，爬上來的會一起摔下去', 1.8); } }
    else if (L.st === 'raise' && (L.t -= dt) <= 0) { L.st = 'up'; S.shake = 6; Snd.fx('stone'); spark(WALL.slots[L.i], WALL.y - 6, 10, '#d9b48a'); }
  }
  const fire = (x, y, f) => S.shots.push({ x0: x, y0: y, x1: 610 + rnd(-60, 60), y1: 610, u: 0, T: f.rock ? 1.25 : .85, dmg: f.dmg, rock: f.rock });
  function foe(f, dt) {
    f.a += dt; f.flash = Math.max(0, f.flash - dt); if (f.st === 'fall') { f.fx += f.vx * dt; f.fy += f.vy * dt; f.vy += 900 * dt; f.fk = Math.max(.3, f.fk - dt * .5); f.rot += f.vr * dt; return; } if (f.hp <= 0) return; f.t -= dt;
    if (f.st === 'carry') return;
    if (f.st === 'go') {
      f.z += f.v * dt * (f.z < 0 ? 4 : f.z < NEAR ? 1.7 : 1); if (f.fly) f.x += (f.tx - f.x) * dt * .5; if (f.fly && f.t <= -1) { f.tx = rnd(-.85, .85); f.t = 2; }
      if (f.z >= f.stop) { f.z = f.stop; if (!f.shoot) { f.st = 'wait'; f.t = .2; } else if (f.t <= 0) { f.st = 'aim'; f.t = f.warn; Snd.fx('warn'); } }
    } else if (f.st === 'aim') { if (f.t <= 0) { const p = scr(f); if (f.mage) { curtain(p.x, p.y - f.h * p.k * 1.25, f.vn = f.vn ? 0 : 1, 6 + S.w); } else fire(p.x, p.y - f.h * p.k * .6, f); f.st = 'go'; f.t = f.mage ? rnd(3, 4.4) : rnd(1.8, 3.4); } }
    else if (f.st === 'wait') {   // 牆腳：找最近一座架好的梯子，排隊往上爬
      const up = S.lads.filter(L => L.st === 'up' || L.st === 'raise').sort((a, b) => Math.abs(laneOf(a.i) - f.x) - Math.abs(laneOf(b.i) - f.x))[0]; f.run = 0; const to = up ? laneOf(up.i) : f.x, gap = to - f.x, side = up && S.foes.some(o => o !== f && o.hp > 0 && o.L === up && o.st === 'climb' && o.v < .3);
      if (up && Math.abs(gap) > (side || up.st === 'raise' ? .13 : .015)) { f.x += Math.sign(gap) * Math.min(Math.abs(gap), dt * (f.k === 'wolf' ? .55 : .32)); f.run = 1; } else if (up?.st === 'up' && !side) { f.st = 'climb'; f.L = up; f.v = 0; f.z = 1; }
    } else if (f.st === 'climb') { f.v += f.climb * dt; if (!f.w1 && f.v > .45) { f.w1 = 1; Snd.fx('warn'); } if (f.v >= .74) { if (S.foes.some(o => o !== f && o.hp > 0 && o.st === 'top' && o.i === f.L.i)) f.v = .74; else { f.st = 'top'; f.i = f.L.i; f.rise = .5; f.t = 1.3; f.warn = 1.3; } } }
    else if (f.st === 'top') { f.rise = Math.max(0, f.rise - dt * 1.4); if (f.t <= 0) { hurt(f.dmg * 1.3, 1); S.fx.push({ k: 'claw', x: mix(WALL.slots[f.i], 640, .72), y: 560, t: .3 }); f.t = f.warn = 1.7; } }
  }
  function boss(dt) {
    const b = S.boss; b.a += dt; b.t -= dt; b.flash = Math.max(0, b.flash - dt);
    if (b.st === 'dead') { if (Math.random() < .5) { const p = bossPos(b); spark(p.x + rnd(-150, 150), p.y - rnd(40, 400), 12); S.shake = 12; } if (b.t <= 0) { const s = S; talk.start('q_end', () => { G.sg = null; G.score = s.score; clear(); }); } return; }
    if (b.st === 'in') { if (b.t <= 0) grow(b); return; } if (b.st === 'down') { if (b.t <= 0) grow(b); return; }
    b.x = Math.sin(b.a * .35) * .5; if (b.st === 'idle' && b.t <= 0) { b.n++; b.st = 'aim'; b.mv = b.n % 4; b.t = b.T = b.mv === 2 ? 2.4 : 1.4; Snd.fx('warn'); if (b.n % 4 === 0 && S.foes.length < 4) spawn(b.hp < b.mx / 2 ? 'bone' : 'bat', 3); }
    else if (b.st === 'aim' && b.t <= 0) { const p = bossPos(b); if (b.mv === 2) { hurt(24); S.fx.push({ k: 'beam', x: p.x, y: p.y - p.h * .55, t: .45 }); S.shake = 24; Snd.fx('big'); } else if (b.mv === 3) { curtain(p.x, p.y - p.h * .6, b.n % 8 === 3 ? 0 : 1, 13, 7); } else for (let i = 0; i < 3; i++) { fire(p.x + (i - 1) * 120, p.y - p.h * .7, { dmg: 10, rock: b.mv === 1 }); S.shots.at(-1).u = -i * .22; } b.st = 'idle'; b.t = b.hp < b.mx / 2 ? 1.7 : 2.5; }
  }
  const grow = b => { b.st = 'idle'; b.t = 1.8; const hp = CORE; b.cores = [{ x: -.27, y: .62, hp }, { x: .27, y: .62, hp }, { x: 0, y: .42, hp }]; };
  // ───── 畫面 ─────
  function draw() {
    if (!S) return; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); const o = off(), sh = S.shake * shakeK(), fr = S.front, bg = fr ? IMG.bg_n2 || IMG.bg_d7 : IMG.bg_q; ctx.save(); ctx.translate(rnd(-1, 1) * sh + o.x, rnd(-1, 1) * sh * .6 + o.y);
    if (bg) { const w = VW * 1.08, h = w * bg.height / bg.width; ctx.drawImage(bg, -(w - VW) / 2, -50, w, h); } else { ctx.fillStyle = '#1a0a14'; ctx.fillRect(-60, -40, VW + 120, VH + 80); }
    if (fr) { FR.dragon(); FR.shots(false); ultBack(); parapet(); player(); FR.beamDraw(); FR.shots(true); FR.shield(); fxDraw(); ultFront(); ctx.restore(); hudDraw(); if (talk.on) talk.draw(); return; }
    const F = S.foes; for (const f of F) if (depth(f) < 2 && f.st !== 'fall' && f.st !== 'carry') drawFoe(f); for (const L of S.lads) if (L.st === 'carry' || L.was === 'carry') drawCarry(L); if (S.boss) drawBoss(S.boss);
    for (const L of S.lads) if (L.st !== 'carry' && L.was !== 'carry') { drawLadder(L); for (const f of F) if (f.L === L && f.st === 'climb') drawFoe(f); } for (const f of F) if (f.st === 'fall' || f.st === 'top') drawFoe(f);
    for (const L of S.lads) if (L.st === 'up' && L.hp < L.mx) { const p = rung(L, .5), w = 74; bar(p.x - w / 2, p.y - 6, w, L.hp / L.mx, '#ffb45a'); }
    ultBack(); parapet(); for (const s of S.shots) { if (s.u < 0) continue; const p = shotPos(s), r = s.orb ? 6 + 20 * s.u : 9 + 34 * s.u; if (s.orb) { for (let i = 1; i < 4; i++) { const q = shotPos({ ...s, u: Math.max(0, s.u - i * .022) }); ctx.globalAlpha = .5 - i * .12; glow(q.x, q.y, r * 1.5, '#b040ff', .8); } ctx.globalAlpha = 1; glow(p.x, p.y, r * 2.5, '#b040ff', .95); ctx.fillStyle = '#f6e6ff'; ctx.beginPath(); ctx.arc(p.x, p.y, r * .55, 0, 7); ctx.fill(); if (Math.abs(s.x1 - 610) < 100 && s.u > .35) ring(p.x, p.y, r * 1.5, 1 - s.u); continue; } glow(p.x, p.y, r * 2.2, '#ff3050', .8); if (s.rock) G.beasts.pic('it_rock', p.x, p.y, r * 3, s.u * 9); else { ctx.fillStyle = '#ffe6da'; ctx.beginPath(); ctx.arc(p.x, p.y, r * .5, 0, 7); ctx.fill(); } ring(p.x, p.y, r * 1.9, 1 - s.u); }
    player(); fxDraw(); ultFront(); ctx.restore(); hudDraw(); if (talk.on) talk.draw();
  }
  const ring = (x, y, r, u) => { ctx.strokeStyle = '#ff4a62'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r + 46 * u, 0, 7); ctx.stroke(); }, bar = (x, y, w, u, c) => { ctx.fillStyle = '#000a'; ctx.fillRect(x - 1, y - 1, w + 2, 7); ctx.fillStyle = c; ctx.fillRect(x, y, w * clamp(u, 0, 1), 5); };
  function parapet() { const w = IMG.siege_parapet; if (!w) return; const W = VW + 90, H = W * w.height / w.width; ctx.save(); ctx.drawImage(w, -45, WALL.y - H * WALL.gap, W, H); ctx.restore(); }
  // 梯子：直立正面圖切成橫條，依近大遠小貼到斜面上
  function drawLadder(L) {
    const im = IMG.siege_ladder; if (!im) return; ctx.save(); if (L.st === 'break') ctx.globalAlpha = clamp(L.t * 2, 0, 1); const N = 44, sh = im.height / N, r = im.width / im.height; let a = rung(L, 0);
    ctx.fillStyle = '#0007'; ctx.beginPath(); ctx.ellipse(a.x, a.y, 40 * a.k, 9 * a.k, 0, 0, 7); ctx.fill(); if (L.flash > 0) ctx.filter = 'brightness(1.7)';
    for (let i = 0; i < N; i++) { const b = rung(L, (i + 1) / N), w = 104 * (a.k + b.k) / 2, y0 = Math.min(a.y, b.y), h = Math.abs(b.y - a.y); ctx.drawImage(im, 0, im.height - (i + 1) * sh, im.width, sh, (a.x + b.x) / 2 - w / 2, y0 - .4, w, h + .9); a = b; }
    ctx.restore();
  }
  function drawCarry(L) {
    const p = field(laneOf(L.i) * Math.min(1, L.z * 1.6), L.z); const Q = S.foes.filter(f => f.L === L && f.st === 'carry'), im = IMG.siege_ladder; if (!im) return Q.forEach(drawFoe); const len = 300 * p.k, w = len * im.width / im.height * .55, bob = Math.sin(L.a * 11) * 3 * p.k;
    ctx.save(); ctx.globalAlpha = L.st === 'break' ? clamp(L.t * 2, 0, 1) : Math.min(1, L.z * 14); ctx.translate(p.x, p.y - (L.st === 'break' ? 10 : (Q[0]?.h || 124) * 1.03) * p.k + bob); ctx.rotate(Math.PI / 2 + (L.st === 'break' ? .1 : L.slow ? .2 : .04)); if (L.flash > 0) ctx.filter = 'brightness(1.7)'; ctx.drawImage(im, -w / 2, -len / 2, w, len); ctx.restore(); Q.forEach(drawFoe);   // 梯子在手後面，舉高的手握住它
  }
  function drawFoe(f) {
    if (f.z < 0) return; const p = scr(f), h = f.h * p.k, up = f.st === 'climb' || f.st === 'top' || f.st === 'fall', cl = f.st === 'climb' ? f.v * 26 : f.a * (f.st === 'top' ? 2.4 : 9), im = up && (hasPose('climb_' + f.m + '_b') ? IMG[['climb_' + f.m, 'ps_climb_' + f.m + '_m', 'ps_climb_' + f.m + '_b', 'ps_climb_' + f.m + '_m'][(cl | 0) % 4]] : IMG['climb_' + f.m]); ctx.save(); ctx.globalAlpha = f.hp > 0 ? Math.min(1, f.z * 14) : clamp(f.dead * 2, 0, 1);
    if (!f.fly && !up) { ctx.fillStyle = '#0008'; ctx.beginPath(); ctx.ellipse(p.x, p.y, f.r * p.k * 1.1, 11 * p.k, 0, 0, 7); ctx.fill(); }
    if (im) { const c = cl / 2, s = 1, q = c % 1, m0 = IMG['climb_' + f.m], H = h * 1.12 * (im === m0 ? 1 : (q => q.h / q.hh)(poseOf('climb_' + f.m + ((cl | 0) % 2 ? '_m' : '_b')))), W = H * im.width / im.height; ctx.translate(p.x, p.y - (f.st === 'fall' ? H / 2 : 0)); if (f.st === 'fall') { ctx.rotate(f.rot); ctx.translate(0, H / 2); } ctx.scale(s, 1); if (f.flash > 0) ctx.filter = 'brightness(1.8)'; ctx.drawImage(im, -W / 2, -H - Math.sin(q * Math.PI) * 5 * p.k, W, H); }
    else if (f.hp <= 0 && !f.fly && koDraw(ctx, IMG, f.bat ? 'bat' : f.k === 'mage' ? 'gmage' : f.m, p.x, p.y, f.x > 0 ? -1 : 1, .9 - f.dead, h, .9)); else if (f.bat) { ctx.translate(p.x, p.y); ctx.scale(f.tx > f.x ? -1 : 1, 1); if (f.flash > 0) ctx.filter = 'brightness(2)'; drawBat(ctx, IMG, h, f.a, 0); }
    else { const r = foeRig(f.m, 1, IMG, ART[f.m]), go = f.st === 'carry' || f.st === 'go' && f.z < f.stop || f.run; if (f.hp <= 0) r.pose('ko', .5 - f.dead); else if (f.st === 'aim' && WEAR[f.k]) r.pose('idle', f.a % .8, { arm_b: -40 - 18 * Math.sin(Math.min(1, 1 - f.t / f.warn) * 2.6), arm_b2: 0 }); else if (f.st === 'aim') r.pose('attack', .27 * (1 - Math.max(0, f.t) / f.warn)); else if (go) r.pose('walk', f.a * (f.k === 'wolf' ? 1.5 : 1.15) % .56, f.st === 'carry' ? { arm_b: -120, arm_b2: -60 } : undefined); else r.pose('idle', f.a % .8); r.render(f.flash > 0 ? [1, .9, .85, .6] : [.25, .05, .12, .38 * (1 - f.z)], f.st === 'carry' || WEAR[f.k] && armsOf({ gear: WEAR[f.k].gear, st: f.st }, 1), WEAR[f.k]?.gear.hd); const dir = f.x > 0 ? -1 : 1, K = h / ART[f.m], q = WEAR[f.k] && { x: p.x, y: p.y, dir, m: f.m, gear: WEAR[f.k].gear, st: f.st }; if (q) equip(ctx, r, K, q, 1, 1); r.draw(ctx, p.x, p.y, dir, K); if (q) equip(ctx, r, K, q, 1, 0); }
    ctx.restore(); if (f.hp > 0) { const w = 70 * p.k + 14, y = (f.fly ? p.y - h * .5 : p.y - h * (up ? 1.12 : 1)) - 12; if (f.hp < f.mx) bar(p.x - w / 2, y, w, f.hp / f.mx, '#ff3b57'); if (f.st === 'aim' || f.st === 'top') { ring(p.x, f.fly ? p.y : p.y - h * (up ? .75 : .55), f.r * p.k * .9, Math.max(0, f.t / f.warn)); drawText(ctx, '！', p.x, y - 8, { z: 26, w: 900, col: '#ff5a70', align: 'center', line: 4 }); } }
  }
  function drawBoss(b) {
    const p = bossPos(b), pk = b.st === 'down' || b.st === 'dead' ? 'down' : b.st === 'aim' ? b.mv > 1 ? 'roar' : 'throw' : '', im = pk && IMG['ps_beast_' + pk] || IMG.siege_beast, a = b.st === 'in' ? 1 - b.t / 2.2 : b.st === 'dead' ? Math.max(0, b.t / 2.4) : 1; ctx.save(); ctx.globalAlpha = clamp(a, 0, 1); glow(p.x, p.y - p.h * .5, p.h * .8, '#ff1c40', .35 * a); if (b.flash > 0) ctx.filter = 'brightness(1.5)'; const np = im !== IMG.siege_beast, lean = np ? 0 : b.st === 'down' ? 26 : b.st === 'aim' ? -10 : 0; if (b.pk !== pk) { b.pk = pk; b.pa = b.a; } const pu = clamp((b.a - (b.pa || 0)) / .22, 0, 1), pop = np ? .06 * Math.sin(pu * Math.PI) : 0, br = Math.sin(b.a * 2.1), hv = b.st === 'idle' ? Math.abs(Math.sin(b.a * 1.05)) : 0;
    if (im) { const bs = IMG.siege_beast, k = np ? p.h / poseOf('beast_' + pk).hh : p.h / bs.height, w = im.width * k, h = im.height * k; ctx.translate(p.x + (b.st === 'aim' ? Math.sin(b.a * 38) * 2.5 : 0), p.y + lean); ctx.transform(1, 0, Math.sin(b.a * 1.05) * (b.st === 'idle' ? .03 : .008), 1, 0, 0); ctx.scale(1 - br * .012 + pop, 1 + br * .022 - pop - hv * .012); ctx.drawImage(im, -w / 2, -h, w, h); } else { const r = foeRig('troll', 1, IMG, ART.troll); b.st === 'aim' ? r.pose('attack', .2) : r.pose('idle', b.a % .8); r.render([.6, 0, .1, .4]); r.draw(ctx, p.x, p.y, 1, p.h / 356); } ctx.restore();
    if (b.st !== 'dead') for (const c of cores(b)) { glow(c.x, c.y, 74, '#ff3050', .7 + .2 * Math.sin(b.a * 7)); ctx.fillStyle = '#fff0ea'; ctx.beginPath(); ctx.arc(c.x, c.y, 13, 0, 7); ctx.fill(); ctx.strokeStyle = '#ff5a72'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(c.x, c.y, 27, -1.57, -1.57 + 6.283 * c.c.hp / CORE); ctx.stroke(); }
    if (b.st === 'aim') { const u = Math.max(0, b.t / b.T); if (b.mv === 2) { glow(p.x, p.y - p.h * .55, 80 + 160 * (1 - u), '#ff2040', .9); drawText(ctx, '大砲要來了，躲好', 640, 200, { z: 28, w: 900, col: '#ff8a98', align: 'center', line: 5 }); } ring(p.x, p.y - p.h * .55, 80, u); }
  }
  // 月牙：外圓減內圓
  const moon = (x, y, r, a, c, bite = .78) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, 0, r, .62, TAU - .62); ctx.quadraticCurveTo(-r * (bite - .3), 0, r * Math.cos(.62), r * Math.sin(.62)); ctx.fill(); ctx.restore(); };
  function arrow(a) {
    const B = bow(), [c, rgb] = B.col, T = a.T || .13, u = clamp(1 - a.t / T, 0, 1), P = q => ({ x: mix(a.x0, a.x, q) + Math.sin(q * Math.PI) * a.b, y: mix(a.y0, a.y, q) - Math.sin(q * Math.PI) * (26 + Math.abs(a.b) * .3) }), p = P(u), k = 1.25 - u * .75;
    if (a.disc && S.lv > 2 && IMG.fx_mring) { glow(p.x, p.y, 90 * k + 20, `rgb(${rgb})`, .5); fxPic('fx_mring', p.x, p.y, 230 * k, S.t * 14, 1); return; }
    if (a.disc) { glow(p.x, p.y, 110 * k + 30, `rgb(${rgb})`, .7); moon(p.x, p.y, 62 * k, S.t * 26, c); moon(p.x, p.y, 40 * k, -S.t * 20, `rgba(${rgb},.8)`); return; }
    if (S.lv > 2 && IMG.fx_marrow) { const f = P(Math.min(1, u + .06)), g = P(Math.max(0, u - .06)); fxPic('fx_marrow', p.x, p.y, 230 * k * (.7 + u * .4), Math.atan2(f.y - g.y, f.x - g.x), .95, .9); if (Math.random() < .3) S.fx.push({ k: 'dust', x: p.x + rnd(-8, 8), y: p.y + rnd(-8, 8), t: rnd(.25, .5), T: .5, r: rnd(2, 4), a: rnd(0, 3), c }); return; }
    const q0 = Math.max(0, u - .4), n = 7; for (const [w, col] of [[15 * B.w, `rgba(${rgb},.28)`], [7 * B.w, `rgba(${rgb},.6)`], [3, c]]) { ctx.strokeStyle = col; ctx.lineCap = 'round'; for (let i = 0; i < n; i++) { const s = P(mix(q0, u, i / n)), e = P(mix(q0, u, (i + 1) / n)); ctx.lineWidth = w * k * (i + 1) / n; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(e.x, e.y); ctx.stroke(); } }
    const ang = Math.atan2(a.y - a.y0, a.x - a.x0); glow(p.x, p.y, 26 * B.w * k, `rgb(${rgb})`, .9); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(ang); ctx.scale(k * B.w * .8, k * B.w * .8); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(-6, -6); ctx.lineTo(-1, 0); ctx.lineTo(-6, 6); ctx.fill(); if (S.lv > 2) { ctx.fillStyle = `rgba(${rgb},.8)`; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-8, 0); ctx.quadraticCurveTo(-26, s * 5, -44, s * 20); ctx.quadraticCurveTo(-30, s * 2, -8, 0); ctx.fill(); } } ctx.restore();
    if (S.lv > 0 && Math.random() < .25 + S.lv * .12) S.fx.push({ k: 'dust', x: p.x + rnd(-8, 8), y: p.y + rnd(-8, 8), t: rnd(.25, .5), T: .5, r: rnd(2, 3.4) + S.lv * .5, a: rnd(0, 3), c });
  }
  function star(x, y, r, a) { ctx.beginPath(); for (let i = 0; i < 8; i++) { const q = a + i * Math.PI / 4, R = i % 2 ? r * .28 : r; ctx.lineTo(x + Math.cos(q) * R, y + Math.sin(q) * R); } ctx.fill(); }
  function fxDraw() {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const [c0, rgb] = bow().col; for (const a of S.arrows) if (!a.hit) arrow(a); else { const u = clamp(-a.t / .08, 0, 1); glow(a.x, a.y, (S.lv > 2 ? 34 : 40 + S.lv * 13) * (a.disc ? 1.9 : 1), `rgb(${rgb})`, .8 * (1 - u)); if (S.lv > 1 || a.disc) { ctx.fillStyle = c0; ctx.globalAlpha = 1 - u; star(a.x, a.y, (18 + S.lv * 7) * (.6 + u), .4); ctx.globalAlpha = 1; } }
    for (const p of S.fx) {
      if (p.k === 'soul') { const u = 1 - p.t / p.T, e = u * u, h = handAt(), x = mix(p.x + p.sx * Math.sin(u * 3.1), h.x, e), y = mix(p.y + p.sy * Math.sin(u * 3.1), h.y, e); glow(x, y, 20, `rgb(${rgb})`, .9); ctx.fillStyle = '#fff'; star(x, y, 8, u * 6); }
      else if (p.k === 'dust') { ctx.globalAlpha = p.t / p.T; ctx.fillStyle = p.c; star(p.x, p.y, p.r * 1.8, p.a); ctx.globalAlpha = 1; }
      else if (p.k === 'bolt') { ctx.globalAlpha = p.t / .22; for (const [w, c] of [[9, `rgba(${rgb},.5)`], [3, '#fff']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(p.x, p.y); const mx = (p.x + p.x1) / 2, my = (p.y + p.y1) / 2 - 46; ctx.quadraticCurveTo(mx, my, p.x1, p.y1); ctx.stroke(); } glow(p.x1, p.y1, 36, `rgb(${rgb})`, .8); ctx.globalAlpha = 1; }
      else if (p.k === 'burn') { const u = 1 - p.t / .3; glow(p.x, p.y, p.r * (1 + u * 1.4), '#ff7a30', .9 * (1 - u)); }
      else if (p.k === 'boom') { const u = 1 - p.t / .3; if (S.lv > 2 && IMG.fx_mburst) { fxPic('fx_mburst', p.x, p.y + 14, p.r * (1.5 + u * 1.1), 0, (1 - u) * .9, .5, .7); continue; } glow(p.x, p.y, p.r * (1 + u), `rgb(${rgb})`, .7 * (1 - u)); ctx.strokeStyle = `rgba(255,250,225,${1 - u})`; ctx.lineWidth = 7 * (1 - u); ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (.3 + u * .9), 0, 7); ctx.stroke(); moon(p.x, p.y, p.r * .5 * (1 - u * .4), u * 5, `rgba(255,244,200,${.8 * (1 - u)})`); }
    } ctx.restore();
    for (const p of S.fx) { if (p.k === 'e') { ctx.globalAlpha = Math.min(1, p.t * 3); ctx.fillStyle = p.c || '#ffc9b8'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; } else if (p.k === 'wood') { ctx.save(); ctx.globalAlpha = Math.min(1, p.t * 2); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = '#20120c'; ctx.fillRect(-p.w / 2 - 1.5, -4.5, p.w + 3, 9); ctx.fillStyle = '#8a5a38'; ctx.fillRect(-p.w / 2, -3, p.w, 6); ctx.restore(); } else if (p.k === 'n') { ctx.globalAlpha = Math.min(1, p.t * 3); drawText(ctx, String(p.s), p.x, p.y, { z: p.c ? 28 : 19, w: 900, col: p.c ? '#ffd45a' : '#fff', align: 'center', line: 4 }); ctx.globalAlpha = 1; } else if (p.k === 'claw') { ctx.strokeStyle = `rgba(255,80,100,${p.t * 3})`; ctx.lineWidth = 9; for (let i = -1; i < 2; i++) { ctx.beginPath(); ctx.moveTo(p.x + i * 34 - 40, p.y - 70); ctx.lineTo(p.x + i * 34 + 30, p.y + 80); ctx.stroke(); } } else if (p.k === 'beam') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(p.x, p.y, 610, 640); g.addColorStop(0, '#ff3050'); g.addColorStop(1, '#fff0e8'); ctx.strokeStyle = g; ctx.globalAlpha = p.t * 2; ctx.lineWidth = 120; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(610, 640); ctx.stroke(); ctx.restore(); } }
  }
  const beam = (x, y, w, al, rgb) => { const g = ctx.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(.5, `rgba(255,255,250,${al})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(x - w, -60, w * 2, y + 60); };
  // 圖的發光疊加：中心 (x, y)、寬 w、轉角 a、透明度 al
  const fxPic = (n, x, y, w, a, al, ox = .5, oy = .5, sq = 1) => { const i = IMG[n]; if (!i || al <= 0 || w <= 0) return; const h = w * i.height / i.width; ctx.save(); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = Math.min(1, al); ctx.translate(x, y); ctx.scale(1, sq); ctx.rotate(a); ctx.drawImage(i, -w * ox, -h * oy, w, h); ctx.restore(); };
  // 落點：主擊在正中央，兩側晚一拍；箭雨先落
  const MB = [[640, 452, 1180, .5], [250, 420, 560, .55], [1040, 424, 600, .585], [450, 396, 420, .63], [860, 392, 430, .655]];
  function fullMoon(U, u, fade) {
    const e = 1 - Math.pow(1 - clamp(u / .34, 0, 1), 3), y = mix(-240, 196, e), R = 158 * (1 + .04 * Math.sin(S.t * 3)), hit = clamp((u - .5) / .5, 0, 1), out = clamp((1 - u) * 4, 0, 1), big = 1 + .16 * Math.max(0, 1 - Math.abs(u - .5) * 14);
    ctx.globalCompositeOperation = 'source-over'; const v = ctx.createRadialGradient(640, y, 60, 640, y, 900); v.addColorStop(0, `rgba(40,62,120,${.45 * fade})`); v.addColorStop(1, `rgba(3,5,22,${.72 * fade})`); ctx.fillStyle = v; ctx.fillRect(-60, -40, VW + 120, VH + 80);
    ctx.globalCompositeOperation = 'lighter'; glow(640, y, R * 3.2, 'rgb(120,160,255)', .42 * out * e); glow(640, y, R * 1.9, 'rgb(255,226,160)', .3 * out * e);
    const rg = clamp((u - .06) / .22, 0, 1), rs = (1.9 - .9 * (1 - Math.pow(1 - rg, 3))) * big; fxPic('fx_mring', 640, y, R * 3.72 * rs, S.t * .35, rg * out); fxPic('fx_mring', 640, y, R * 5.3 * rs, -S.t * .2, rg * out * .34);
    // 箭雨：從月亮射向戰場
    for (let i = 0; i < 34; i++) { const r = U.rain[i], t0 = .2 + i * .0088, q = (u - t0) / .085; if (q <= 0) continue; const tx = r.x, x0 = 640 + (tx - 640) * .42, y0 = -150, ty = mix(360, 520, (r.y - 270) / 290); if (q < 1) { const p = q * q, x = mix(x0, tx, p), yy = mix(y0, ty, p); fxPic('fx_marrow', x, yy, 360 * (.75 + .25 * q), Math.atan2(ty - y0, tx - x0), Math.min(1, q * 5), .92); } else { const k = clamp((q - 1) / 2.6, 0, 1); if (k < 1) { fxPic('fx_mburst', tx, ty, 170 + 170 * k, 0, (1 - k), .5, .7); } } }
    // 光柱落下，接著大爆發
    const pq = clamp((u - .455) / .05, 0, 1), po = clamp((.8 - u) / .22, 0, 1); if (pq > 0 && po > 0) { const im = IMG.fx_mpillar; if (im) { const bot = mix(y, 470, pq), w = 330 * (.5 + .5 * po) * (1 + .05 * Math.sin(S.t * 40)); ctx.save(); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = po; const hh = Math.max(1, bot + 60), sc = im.height / 720, off = (S.t * 520) % im.height; ctx.beginPath(); ctx.rect(640 - w, -60, w * 2, hh); ctx.clip(); for (const m of [-1, 0, 1]) ctx.drawImage(im, 640 - w / 2, -60 + (m * im.height + off) / sc, w, im.height / sc + 1); ctx.restore(); } }
    for (const [x, by, w, t0] of MB) { const k = (u - t0) / .36; if (k <= 0 || k >= 1) continue; const o = 1 - Math.pow(1 - Math.min(1, k * 2.6), 3), al = Math.min(1, (1 - k) * 1.7); fxPic('fx_mburst', x, by, w * (.42 + .62 * o + .08 * k), 0, al, .5, .7); if (w > 1000) { ctx.globalCompositeOperation = 'lighter'; glow(x, by - 40, 420 * (1 - k * .4), 'rgb(255,226,160)', .5 * al); } }
    ctx.globalCompositeOperation = 'source-over'; const dm = IMG.fx_moon; if (dm) { const d = R * 2 * big; ctx.globalAlpha = Math.min(1, e * 3) * out; ctx.drawImage(dm, 640 - d / 2, y - d / 2, d, d); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = out * .5 * Math.max(0, 1 - Math.abs(u - .5) * 8); ctx.drawImage(dm, 640 - d / 2, y - d / 2, d, d); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
    if (hit > 0 && hit < .06) S.shake = Math.max(S.shake, 26);
  }
  function ultBack() {
    const U = S.ult; if (!U) return; const u = U.t / U.T, [c, rgb] = bow().col, fade = Math.min(1, (1 - u) * 3, u * 8); ctx.save(); ctx.fillStyle = `rgba(8,10,40,${.55 * fade})`; ctx.fillRect(-60, -40, VW + 120, VH + 80); ctx.globalCompositeOperation = 'lighter';
    if (U.k === 1) for (const r of U.rain) { const q = clamp((u - r.t * .7) / .16, 0, 1), after = clamp((u - r.t * .7 - .16) / .2, 0, 1); if (q <= 0 || after >= 1) continue; const y = mix(-120, r.y, q), x = r.x + (1 - q) * 130; if (q < 1) { for (const [w, col] of [[16, `rgba(${rgb},.4)`], [4, c]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x + 40, y - 190); ctx.lineTo(x, y); ctx.stroke(); } moon(x, y, 20, 2.2, c); } else { glow(r.x, r.y, 80 + 60 * after, `rgb(${rgb})`, 1 - after); ctx.strokeStyle = `rgba(${rgb},${1 - after})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(r.x, r.y, 80 * after, 26 * after, 0, 0, 7); ctx.stroke(); } }
    if (U.k === 2) fullMoon(U, u, fade);
    ctx.restore();
  }
  function ultFront() {
    const U = S.ult; if (!U) return; const u = U.t / U.T, [, rgb] = bow().col; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    if (U.k === 0) { ctx.fillStyle = `rgba(225,235,255,${.7 * Math.max(0, 1 - Math.abs(u - .25) * 3)})`; ctx.fillRect(-60, -40, VW + 120, VH + 80); ctx.strokeStyle = `rgba(200,220,255,${1 - u})`; ctx.lineWidth = 26 * (1 - u); ctx.beginPath(); ctx.arc(U.x, U.y, 60 + 900 * u, 0, 7); ctx.stroke(); }
    const fl = U.k ? Math.max(0, 1 - Math.abs(u - .505) * (U.k === 2 ? 26 : 8)) : 0; if (fl > 0) { ctx.fillStyle = U.k === 2 ? `rgba(196,214,255,${fl * .42})` : `rgba(255,252,240,${fl * .5})`; ctx.fillRect(-60, -40, VW + 120, VH + 80); }
    ctx.restore();
  }
  const JO = createJolt(); let jt = 0;
  const FR = createFront({ G, IMG, ctx, VW, VH, Snd, glow, drawText, ring, num, spark, say, keys, M, get S() { return S; }, lose, win: () => { const q = S; G.score = q.score; G.t += q.time; FC && FC(q); } });
  function player() {
    const jd = Math.min(.05, Math.max(0, S.t - jt)); jt = S.t; JO.step(jd);
    const id = hero(), up = S.up, k = CHARS[id] ? id : 'hong', hi = S.lv > 1, pic = s => (hi && IMG[`sg2_${k}_${s}`]) || IMG[`sg_${k}_${s}`] || (hi && IMG[`sg2_hong_${s}`]) || IMG[`sg_hong_${s}`], a = pic('up'), c = pic('down'), bx = S.front ? FX : mix(WALL.hide, WALL.stand, up * up * (3 - 2 * up)), by = VH + 60, rec = S.cd > 0 ? S.cd * 60 : 0, h = handAt(), [col, rgb] = bow().col;
    // 背後的月輪：型越高越完整
    if (S.lv > 0 && up > .3) { const R = 74 + S.lv * 13, x = h.x - (h.x > bx ? 26 : -26), y = h.y, al = (up - .3) * (.5 + S.lv * .1); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, al); glow(x, y, R * 1.7, `rgb(${rgb})`, .5); if (S.lv < 3) moon(x, y, R, S.t * .5, `rgba(${rgb},.5)`); else if (IMG.fx_mring) fxPic('fx_mring', x, y, R * 2.7, S.t * .5, Math.min(1, al)); else { ctx.strokeStyle = `rgba(${rgb},.8)`; ctx.lineWidth = 3; for (const q of [1, .84]) { ctx.beginPath(); ctx.arc(x, y, R * q, 0, 7); ctx.stroke(); } ctx.fillStyle = col; const n = S.lv > 3 ? 12 : 8; for (let i = 0; i < n; i++) { const q = S.t * .8 + i * TAU / n; star(x + Math.cos(q) * R, y + Math.sin(q) * R, i % 2 ? 7 : 12, q); } moon(x, y, R * .8, -S.t * .6, `rgba(${rgb},.34)`); }
      if (S.lv > 3) for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { ctx.save(); ctx.translate(bx, 520); ctx.scale(s, 1); ctx.rotate(-1.05 + i * .26 + Math.sin(S.t * 2.4 + i * .4) * .05); const L = 250 - i * 24; const g = ctx.createLinearGradient(0, 0, L, 0); g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(.4, `rgba(${rgb},.5)`); g.addColorStop(1, 'rgba(255,255,245,.75)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(20, 0); ctx.quadraticCurveTo(L * .6, -26, L, 0); ctx.quadraticCurveTo(L * .6, 16, 20, 0); ctx.fill(); ctx.restore(); } ctx.restore(); }
    const one = (im, H, dy, s) => { if (im) JO.draw(ctx, im, k + '_' + s, bx, by + dy, H); }; if (S.inv > 0 && S.hit > 0) ctx.filter = 'brightness(1.5)'; if (up > .5) one(a, 420, (1 - up) * 90 + rec, 'up'); else one(c || a, 330, up * -40 + Math.sin(S.t * 2.4) * 2, 'down'); ctx.filter = 'none';
    if (up > .8) glow(h.x, h.y, 60 + S.lv * 12 + rec * 6, `rgb(${rgb})`, .4); if (S.lup > 0) { const u = 1 - S.lup / 1.3; ctx.save(); ctx.globalCompositeOperation = 'lighter'; beam(bx, 740, 150 * (1 - u) + 20, .7 * (1 - u), rgb); ctx.strokeStyle = `rgba(${rgb},${1 - u})`; ctx.lineWidth = 16 * (1 - u); ctx.beginPath(); ctx.arc(bx, 520, 40 + 620 * u, 0, 7); ctx.stroke(); ctx.fillStyle = col; for (let i = 0; i < 14; i++) star(bx + Math.cos(i * 2.4) * (60 + 240 * u), 560 + Math.sin(i * 2.4) * 90 - 260 * u, 13 * (1 - u), u * 5 + i); ctx.restore(); }
  }
  function hudDraw() {
    const B = bow(), nx = BOW[S.lv + 1], [, rgb] = B.col; vitals(ctx, { x: 14, y: 12, w: 250 + S.max * 1.5, hp: S.hp, max: S.max, trail: trail(S), en: S.en, name: CHARS[hero()].n, num: 1, img: face(hero()), t: S.t }); if (S.en >= 100) drawText(ctx, `${isTouch() ? '「月光」鈕' : '空白鍵'}　${B.ult}`, 104, 108, { z: 18, w: 700, col: '#cfe0ff', line: 4 });
    const m = S.time | 0; drawText(ctx, `${S.front ? '正面對決' : S.w >= WAVES.length ? '攻城獸' : `第 ${Math.max(1, S.w + 1)}／${WAVES.length} 波`}`, VW - 24, 38, { z: 22, w: 900, align: 'right', line: 4 }); drawText(ctx, `${(m / 60 | 0)}:${String(m % 60).padStart(2, '0')}　分數 ${S.score}`, VW - 24, 64, { z: 17, align: 'right', col: '#ffd9c9', line: 4 });
    const box = (x, w, h = 40) => { ctx.fillStyle = '#14060bd0'; ctx.beginPath(); ctx.roundRect(x, VH - 24 - h, w, h, 8); ctx.fill(); }; if (S.front) FR.barDraw(); else { box(24, 236); drawText(ctx, '城垛', 32, VH - 38, { z: 17, w: 700 }); ctx.fillStyle = '#3a1c26'; ctx.fillRect(84, VH - 50, 160, 12); ctx.fillStyle = S.cover < 30 ? '#ff6a4a' : '#9fc0ff'; ctx.fillRect(84, VH - 50, 160 * S.cover / 100, 12); }
    // 月之弓：月相＝目前第幾型，下面是離下一型的月光
    box(VW - 270, 246, 58); const x = VW - 238, y = VH - 53; ctx.fillStyle = '#2a2740'; ctx.beginPath(); ctx.arc(x, y, 19, 0, 7); ctx.fill(); glow(x, y, 34 + S.lv * 5, `rgb(${rgb})`, .35 + S.lv * .1); ctx.save(); ctx.beginPath(); ctx.arc(x, y, 19, 0, 7); ctx.clip(); ctx.fillStyle = `rgb(${rgb.split(',').map(v => Math.min(255, +v + 70))})`; ctx.fillRect(x - 19, y - 19, 38, 38); if (S.lv < 4) { ctx.fillStyle = '#2a2740'; ctx.beginPath(); ctx.arc(x + 9 + S.lv * 8.5, y, 20, 0, 7); ctx.fill(); } ctx.restore();
    drawText(ctx, B.n, VW - 206, VH - 56, { z: 19, w: 900, col: '#eef3ff', line: 3 }); drawText(ctx, nx ? `${S.kill}／${nx.kill}` : '最強', VW - 38, VH - 56, { z: 15, w: 700, align: 'right', col: '#cfe0ff', line: 3 }); ctx.fillStyle = '#2b2440'; ctx.fillRect(VW - 206, VH - 45, 168, 9); ctx.fillStyle = `rgb(${rgb})`; ctx.fillRect(VW - 206, VH - 45, 168 * (nx ? clamp((S.kill - B.kill) / (nx.kill - B.kill), 0, 1) : 1), 9);
    if (S.front && S.front.st !== 'dead') bossBar(ctx, 790, 60, 440, '血月魔龍　正面', S.front.hp / S.front.mx, trail(S.front), FR.charge() ? Math.max(0, 1 - S.front.cut / (210 + 60 * FR.ph())) : FR.soft() ? 0 : 1, FR.soft());
    if (S.boss && S.boss.st !== 'dead') bossBar(ctx, 640, 60, 620, '血月攻城獸', S.boss.hp / S.boss.mx, trail(S.boss), S.boss.cores.filter(c => c.hp > 0).length / 3, S.boss.st === 'down');
    const r = S.rel > 0 ? 28 : 20 + S.cd * 60; if (S.ult?.k !== 2) { const x = M.x, y = M.y; ctx.save(); ctx.strokeStyle = S.rel > 0 ? '#ffb45a' : '#eaf2ff'; ctx.shadowColor = '#000'; ctx.shadowBlur = 6; ctx.lineWidth = 2.5; if (S.rel > 0) { ctx.beginPath(); ctx.arc(x, y, r, -1.57, -1.57 + 6.283 * (1 - S.rel / RELOAD)); ctx.stroke(); drawText(ctx, '拉弦中', x + 40, y + 6, { z: 17, w: 700, col: '#ffcf90', line: 4 }); } else { for (let i = 0; i < 4; i++) { const q = i * 1.5708; ctx.beginPath(); ctx.moveTo(x + Math.cos(q) * r, y + Math.sin(q) * r); ctx.lineTo(x + Math.cos(q) * (r + 13), y + Math.sin(q) * (r + 13)); ctx.stroke(); } ctx.fillStyle = '#ff5a72'; ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill(); for (let i = 0; i < AMMO; i++) { ctx.strokeStyle = i < S.ammo ? '#cfe0ff' : '#ffffff30'; ctx.lineWidth = 4; const q = -.62 + i * 1.24 / (AMMO - 1); ctx.beginPath(); ctx.arc(x, y, 48, q - .034, q + .034); ctx.stroke(); } drawText(ctx, `${S.ammo}／${AMMO}`, x + 60, y + 6, { z: 16, w: 700, line: 4 }); } ctx.restore(); }
    if (S.msg) { ctx.globalAlpha = Math.min(1, S.msg.t * 2); drawText(ctx, S.msg.n, 640, 150, { z: 38, w: 900, serif: 1, align: 'center', line: 6, col: '#ffe9dc', sp: 3 }); drawText(ctx, S.msg.s, 640, 188, { z: 20, align: 'center', line: 5 }); ctx.globalAlpha = 1; }
    if (S.hit > 0) { const g = ctx.createRadialGradient(640, 360, 260, 640, 360, 760); g.addColorStop(0, '#ff002000'); g.addColorStop(1, `rgba(255,20,50,${S.hit})`); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH); } cv.style.cursor = G.mode === 'siege' ? 'none' : '';
  }
  return { mk, laneOf, snapL: snap, dmg: f => { const p = scr(f); hitFoe(f, p.x, p.y - f.h * p.k * .5, 9, 0); }, begin, front, rush, FR, step, draw, M, keys, burst, scr, shotPos, cores, bossPos, rung, off, team, get S() { return S; }, get HELP() { if (isTouch()) return S?.front ? '點住畫面瞄準，會自動連射<br>左下角按住「護罩」擋火焰，快打到的瞬間開可以彈回去<br>胸口的核心亮開時射，傷害最高<br>右邊「月光」＝滿月降臨' : '點住畫面瞄準射擊，放開就躲回城垛（躲著不會受傷）<br>射斷梯子，爬上來的會一起摔下去<br>擊倒怪物累積月光，月之弓會變強<br>右邊「月光」＝月光大招'; return S?.front ? '滑鼠瞄準，按住左鍵連射<br>按住右鍵（或 Shift、K）＝血月護罩，快打到的瞬間開可以彈回去<br>護罩要休息才會補，撐太久會碎<br>胸口的核心亮開時射，傷害最高<br>空白鍵＝滿月降臨，R＝拉弦' : '滑鼠瞄準，按住左鍵拉弓，放開躲回城垛（躲著不會受傷）<br>射斷梯子，爬上來的會一起摔下去<br>擊倒怪物累積月光，月之弓會變強<br>空白鍵或右鍵＝月光大招，R＝拉弦'; }, key(c, v) { if (G.mode !== 'siege' && v) return false; keys[c] = v; if (v && c === 'Space') burst(); if (v && c === 'KeyR' && S.ammo < AMMO && S.rel <= 0) S.rel = RELOAD; return /^(Arrow|Space|Shift|Key[WASDRJKL])/.test(c); } };
}
