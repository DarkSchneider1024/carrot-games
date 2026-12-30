// 第五章尾聲　潛入海溝：紅踩在虎鯨背上，一路往海溝衝。直向捲軸彈幕射擊，自動連射，專心閃就好
//   紅寶石＝月刃（扇形）　藍寶石＝鯨歌（貫穿光束）　小魚＝追蹤魚雷　名牌＝分數與能量　擦過子彈也會集能量
//   大招：三隻虎鯨的影子衝過整個畫面，把子彈全部清掉
// 流程：照時間出怪 → 幽靈旗艦 → 第二段 → 吞海巨鯨（嘴巴 → 肚子 → 寄生女王 → 噴氣孔）→ 第二段後半 → 守門巨蟹。頭目在場時時間停住
// 重來點 from：0 開頭、1 旗艦之後、3 巨鯨肚子裡、4 離開巨鯨之後、2 巨蟹之前
import { PART } from './part.js?v=84';
import { isTouch } from './device.js?v=84';
import { shakeK, hurtK } from './system.js?v=84';
const { sin, cos, PI, abs, max, min, hypot, atan2, random, floor, ceil } = Math, TAU = PI * 2, clamp = (v, a, b) => min(b, max(a, v)), rnd = (a, b) => a + random() * (b - a), mix = (a, b, u) => a + (b - a) * u, ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const L = 90, R = 1190, HITR = 6, GRAZE = 34, FULL = 5;
export const loadRaid = (load, V) => Promise.all(['pl', 'e0', 'e1', 'e2', 'e3', 'e4', 'e5', 'ship', 'crab', 'claw', 'bg1', 'bg2', 'e6', 'e7', 'e8', 'e9', 'pod', 'queen', 'jup', 'jlo', 'whale', 'whale2', 'bg3'].map(k => load('rd_' + k, `art/raid/${k}.webp${V}`)));
// h＝畫面上的高、r＝被打中的半徑
const E = {
  fish: { i: 0, hp: 20, h: 86, r: 29, sc: 60 }, shark: { i: 1, hp: 120, h: 168, r: 40, sc: 240 }, manta: { i: 2, hp: 250, h: 150, r: 58, sc: 420 },
  jelly: { i: 3, hp: 170, h: 122, r: 46, sc: 320 }, squid: { i: 4, hp: 400, h: 186, r: 50, sc: 700 }, boat: { i: 5, hp: 430, h: 176, r: 52, sc: 800 },
  leech: { i: 6, hp: 150, h: 150, r: 36, sc: 320 }, cell: { i: 7, hp: 90, h: 104, r: 42, sc: 260 }, barn: { i: 8, hp: 240, h: 116, r: 46, sc: 480 }, chest: { i: 9, hp: 340, h: 118, r: 46, sc: 900 }, pod: { hp: 1900, h: 132, r: 52, sc: 3000 },
};
// [秒, 種類, 隊形或位置, 數量, 掉落]
const ONE = [
  [1.5, 'fish', 'v', 7], [5, 'fish', 'snakeL', 8, 'gem'], [8.5, 'fish', 'snakeR', 8], [12, 'jelly', [.3, .7]], [13, 'fish', 'v', 5], [17, 'boat', [.5], 1, 'gem'], [19, 'fish', 'sides', 8], [24, 'shark', [.25, .5, .75]], [28, 'manta', [.35, .65], 1, 'fishy'],
  [31, 'fish', 'snakeL', 10], [35, 'jelly', [.2, .5, .8]], [38, 'shark', [.2, .8]], [40, 'boat', [.3, .7], 1, 'gem'], [45, 'fish', 'v', 9], [48, 'squid', [.5], 1, 'heart'], [54, 'shark', [.15, .4, .6, .85]], [58, 'fish', 'sides', 12, 'gem'], [64, 'ship'],
];
const TWO = [
  [2, 'fish', 'sides', 12], [5, 'manta', [.25, .75], 1, 'gem'], [9, 'shark', [.2, .4, .6, .8]], [12, 'jelly', [.2, .4, .6, .8]], [17, 'squid', [.3, .7], 1, 'fishy'], [23, 'fish', 'snakeL', 10], [24.5, 'fish', 'snakeR', 10], [28, 'boat', [.2, .5, .8], 1, 'gem'], [33, 'whale'],
  [35, 'shark', [.1, .3, .5, .7, .9]], [38, 'manta', [.5], 1, 'heart'], [40, 'jelly', [.15, .85]], [44, 'squid', [.5], 1, 'gem'], [46, 'fish', 'v', 9], [48, 'fish', 'v', 9], [51, 'manta', [.2, .5, .8]], [58, 'crab'],
];
// 巨鯨的肚子：sq＝胃壁縮起來、tide＝胃酸漲上來
const GUT = [
  [1.2, 'cell', [.3, .7]], [3.5, 'leech', [.5]], [6, 'barn', [0, 1]], [8, 'fish', 'v', 5], [10, 'sq'], [11.5, 'cell', [.2, .5, .8]], [15, 'leech', [.25, .75], 1, 'gem'], [18.5, 'tide'], [20, 'barn', [0]], [21.5, 'barn', [1]],
  [25, 'chest', [.5], 1, 'heart'], [28, 'sq'], [29, 'cell', [.25, .75]], [31, 'leech', [.15, .5, .85]], [35, 'queen'],
], WI = TWO.findIndex(w => w[1] === 'whale'), HOLD = ['ship', 'crab', 'whale', 'queen'];
const LV = ['', 'Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ', 'Ⅴ'], BEST = PART.key + '-raid';
export function createRaid({ G, IMG, ctx, VW, VH, DPR, Snd, glow, drawText, vitals, bossBar, title, face, menu, trail, CHARS, hero, hide, back, onWin }) {
  let S = null; const keys = {}, cv = ctx.canvas, best = () => { try { return +localStorage.getItem(BEST) || 0; } catch { return 0; } };
  // ───── 子彈圖先畫好存起來，幾百顆也不會慢 ─────
  const dot = (r, a, b, long = 0) => { const c = document.createElement('canvas'), w = r * 4; c.width = w * 2; c.height = (w + long) * 2; const q = c.getContext('2d'); q.scale(2, 2); q.translate(w / 2, (w + long) / 2); const body = s => { q.beginPath(); long ? q.ellipse(0, 0, r * s, (r + long / 2) * s, 0, 0, 7) : q.arc(0, 0, r * s, 0, 7); q.fill(); }; const g = q.createRadialGradient(0, 0, r * .6, 0, 0, r * 2); g.addColorStop(0, b); g.addColorStop(1, b.slice(0, 7) + '00'); q.fillStyle = g; q.globalAlpha = .55; body(1.9); q.globalAlpha = 1; q.fillStyle = '#1a0410'; body(1.18); q.fillStyle = b; body(1); q.fillStyle = a; body(.62); return { c, w, h: w + long }; };
  const SH = { o: dot(9, '#fff6dc', '#ff8a1e'), m: dot(7, '#fff0fa', '#ff3aa0'), v: dot(12, '#f6ecff', '#a24bff'), n: dot(5, '#fff4ea', '#ff5a3a', 20) };
  const HR = { o: 7, m: 5.5, v: 9.5, n: 5 };
  // ───── 開始 ─────
  function begin(mx, from = 0, keep) {
    S = G.rd = { max: mx, hp: mx, en: keep ? max(40, keep.en) : 40, x: 640, y: 860, vx: 0, vy: 0, inv: 3, hit: 0, shake: 0, stop: 0, t: 0, time: keep?.time || 0, score: keep?.score || 0, w: keep?.w || 'red', lv: keep?.lv || 1, mis: keep?.mis || 0, cd: 0, mc: 0, part: from ? 1 : 0, wt: 0, i: 0, scr: 0, bg: from ? 1 : 0, foes: [], bul: [], my: [], fx: [], it: [], boss: null, ult: 0, msg: null, intro: 1.3, gut: from === 3 ? 1 : 0, sq: 0, sqz: 0, tide: null, wh: null, hud: 0, graze: 0, end: 0, combo: 0, ct: 0, sfx: 0 };
    S.ck = { from, en: S.en, time: S.time, score: S.score, w: S.w, lv: S.lv, mis: S.mis }; drag = null; for (const k in keys) keys[k] = 0; G.mode = 'raid'; Snd.music(from === 2 || from === 3 ? 'demon3' : 'siege'); if (from === 2) { S.i = TWO.length - 1; S.wt = 57; } else if (from === 3) inside(); else { if (from === 4) { S.i = WI + 1; S.wt = TWO[WI][0]; } say(from ? '海溝深處' : '潛入海溝', from ? '越往下，子彈越多' : isTouch() ? '手指在畫面上拖曳，虎鯨會跟著動' : '方向鍵移動，按住 Shift 可以慢慢閃', 3.4); }
  }
  const lo = () => S?.gut ? 330 + S.sq : L, hi = () => S?.gut ? 1000 - S.sq : R;   // 能活動的左右邊界
  const say = (n, s, t = 2.8) => { S.msg = { n, s, t, T: t }; }, save = from => { S.ck = { from, en: S.en, time: S.time, score: S.score, w: S.w, lv: S.lv, mis: S.mis }; };
  // ───── 操作 ─────
  const MAP = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ShiftLeft: 's', ShiftRight: 's', KeyK: 's', KeyL: 's' }, ULT = ['Space', 'KeyO', 'KeyQ', 'KeyX'];
  function key(c, d) { if (MAP[c]) { keys[MAP[c]] = d ? 1 : 0; return true; } if (ULT.includes(c)) { if (d) ult(); return true; } return c === 'KeyJ' || c === 'KeyZ'; }
  let drag = null; const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * VW, (e.clientY - r.top) / r.height * VH]; };
  cv.addEventListener('pointerdown', e => { if (G.mode !== 'raid' || drag || e.button > 0) return; const p = pos(e); drag = { id: e.pointerId, p, tx: S.x, ty: S.y }; try { cv.setPointerCapture(e.pointerId); } catch {} });
  cv.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id || G.mode !== 'raid') return; const p = pos(e), k = 1.35; drag.tx = clamp(drag.tx + (p[0] - drag.p[0]) * k, lo(), hi()); drag.ty = clamp(drag.ty + (p[1] - drag.p[1]) * k, 90, VH - 60); drag.p = p; });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(n, e => { if (drag && e.pointerId === drag.id) drag = null; });
  cv.addEventListener('touchstart', e => { if (G.mode === 'raid') e.preventDefault(); }, { passive: false }); cv.addEventListener('contextmenu', e => G.mode === 'raid' && e.preventDefault());
  // ───── 特效小工具 ─────
  const spark = (x, y, n, c = '#ffd9a0', v = 260) => { for (let i = 0; i < n && S.fx.length < 260; i++) { const a = rnd(0, TAU), q = rnd(.2, 1) * v; S.fx.push({ k: 's', x, y, vx: cos(a) * q, vy: sin(a) * q, t: rnd(.25, .6), T: .6, r: rnd(1.5, 4), c }); } };
  const bubbles = (x, y, n, w = 30) => { for (let i = 0; i < n && S.fx.length < 260; i++) S.fx.push({ k: 'b', x: x + rnd(-w, w), y: y + rnd(-w, w), vx: rnd(-20, 20), vy: rnd(40, 160), t: rnd(.4, 1), T: 1, r: rnd(2, 7) }); };
  const boom = (x, y, r, big) => { S.fx.push({ k: 'boom', x, y, r, t: big ? .7 : .42, T: big ? .7 : .42 }); spark(x, y, big ? 30 : 9, '#ffc27a', big ? 520 : 260); bubbles(x, y, big ? 16 : 5, r * .5); };
  const num = (x, y, s, c = '#ffe9b0', z = 20) => S.fx.push({ k: 'n', x, y, s, c, z, vx: 0, vy: -50, t: .8, T: .8 });
  const sfx = (n, v = 1) => { if (S.sfx > 0 && v < .5) return; S.sfx = .07; Snd.fx(n, undefined, v); };
  const shot = (x, y, a, v, k = 'o', o) => { if (S.bul.length < 520) S.bul.push({ x, y, vx: cos(a) * v, vy: sin(a) * v, k, r: HR[k], a, t: 0, ...o }); }, aim = (x, y) => atan2(S.y - y, S.x - x);
  const fan = (x, y, a, n, sp, v, k) => { for (let i = 0; i < n; i++) shot(x, y, a + (i - (n - 1) / 2) * sp, v, k); }, ring = (x, y, n, v, k, a = 0) => { for (let i = 0; i < n; i++) shot(x, y, a + i * TAU / n, v, k); };
  const drop = (k, x, y) => S.it.push({ k, x, y, vx: rnd(-60, 60), vy: k === 'tag' ? rnd(-150, -40) : -90, t: 0, a: rnd(0, 6) });
  // 把畫面上的子彈全部變成名牌（換階段、大招）
  const wipe = tag => { for (const b of S.bul) { if (tag && random() < .35) drop('tag', b.x, b.y); S.fx.length < 240 && S.fx.push({ k: 's', x: b.x, y: b.y, vx: 0, vy: -30, t: .3, T: .3, r: 5, c: '#ffe0ee' }); } S.bul = []; };
  // ───── 出怪 ─────
  const X = u => mix(lo() + 40, hi() - 40, u);
  const mk = (k, x, y, o) => { const f = { k, ...E[k], x, y, x0: x, t: 0, n: 0, cd: rnd(.6, 1.4), fl: 0, a: rnd(0, 6), rot: 0, st: 0, ...o }; f.mx = f.hp *= S.part ? 1.35 : 1; S.foes.push(f); return f; };
  function spawn([, k, w, n = 1, it]) {
    if (k === 'ship') return ship(); if (k === 'crab') return crab(); if (k === 'whale') return whale(); if (k === 'queen') return queen(); if (k === 'sq') return squeeze(); if (k === 'tide') return tide();
    if (k === 'barn') return w.forEach(u => mk('barn', 0, -80, { s: u ? 1 : -1, it }));
    if (k === 'fish') { for (let i = 0; i < n; i++) { const m = (n - 1) / 2, d = abs(i - m); if (w === 'v') mk('fish', 640 + (i - m) * 88, -50 - d * 62, { path: 'v' }); else if (w === 'sides') { const s = i % 2 ? 1 : -1, j = i >> 1; mk('fish', s < 0 ? -50 - j * 80 : VW + 50 + j * 80, 90 + j * 26, { path: 'side', s: -s }); } else mk('fish', 0, -60, { path: 'snake', s: w === 'snakeL' ? 1 : -1, wait: i * .26 }); } if (it) S.foes[S.foes.length - 1].it = it; return; }
    w.forEach((u, i) => mk(k, X(u), -110 - (k === 'shark' ? 0 : i * 26), { wait: k === 'shark' ? i * .35 : 0, it: i === (w.length >> 1) ? it : 0 }));
  }
  function stepFoe(f, dt) {
    f.t += dt; f.a += dt; f.fl = max(0, f.fl - dt); f.cd -= dt; const p = S.part, on = f.y > 20 && f.y < 520;
    if (f.path === 'suck') ; else if (f.k === 'fish') {
      if (f.path === 'v') { f.y += 205 * dt; f.x = f.x0 + sin(f.t * 1.5) * 60; f.rot = -cos(f.t * 1.5) * .3; } else if (f.path === 'side') { f.x += f.s * 250 * dt; f.y += (60 + f.t * 34) * dt; f.rot = -f.s * 1.05; }
      else { const u = f.t - f.wait; if (u < 0) return; const x = f.s > 0 ? mix(lo(), hi(), .5 - .46 * cos(u * 1.25)) : mix(lo(), hi(), .5 + .46 * cos(u * 1.25)), q = x - f.x; f.x = x; f.y = -60 + u * 138; f.rot = u < .05 ? 0 : clamp(-q / dt / 400, -1, 1); }
      if (on && f.cd <= 0 && f.n < 1 + p) { f.n++; f.cd = 1.7; if (random() < .42 + p * .2) shot(f.x, f.y + 24, aim(f.x, f.y), 215 + 30 * p, 'm'); }
    } else if (f.k === 'shark') {   // 先探頭瞄準，亮出紅線，再直衝
      const u = f.t - f.wait; if (u < 0) return; if (u < .7) f.y = mix(-110, 96, ease(u / .7)); else if (u < 1.55) { f.x += clamp(S.x - f.x, -120, 120) * dt * 1.4; f.y = 96 - 22 * ease((u - .7) / .85); f.warn = (u - .7) / .85; } else { if (f.warn) { f.warn = 0; Snd.fx('dash'); f.trail = 0; } f.y += (760 + 90 * p) * dt; if (random() < .6) bubbles(f.x, f.y - 60, 1, 14); if (p && (f.trail -= dt) <= 0) { f.trail = .16; shot(f.x, f.y, 0, 95, 'm'); shot(f.x, f.y, PI, 95, 'm'); } }
    } else if (f.k === 'manta') { f.y += (f.y < 170 ? 150 : 16) * dt; f.x = clamp(f.x0 + sin(f.t * .9) * 170, L, R); f.rot = -cos(f.t * .9) * .22; if (on && f.cd <= 0) { f.cd = 1.65; fan(f.x, f.y + 40, aim(f.x, f.y), 5 + 2 * p, .17, 235, 'o'); sfx('fire', .3); } if (f.t > 13) f.y += 240 * dt; }
    else if (f.k === 'jelly') { f.y += (52 + 26 * max(0, sin(f.t * 3))) * dt; f.x = f.x0 + sin(f.t * .8) * 40; if (on && f.cd <= 0) { f.cd = 2.1; f.n++; ring(f.x, f.y, 14 + 4 * p, 128, 'v', f.n * .13); sfx('pick', .2); } }
    else if (f.k === 'squid') { if (f.y < 165) f.y += 190 * dt; else if (f.t > 11) f.y -= 260 * dt; f.x = f.x0 + sin(f.t * 1.1) * 90; f.rot = sin(f.t * 1.7) * .1; if (on && f.t < 11 && f.cd <= 0) { f.cd = .13; f.n++; if (f.n % 26 < 17) { const a = PI / 2 + sin(f.n * .16) * 1.15; shot(f.x, f.y + 70, a, 210, 'm'); if (p) shot(f.x, f.y + 70, PI - a, 210, 'm'); } } }
    else if (f.k === 'boat') { f.y += (f.y < 130 ? 120 : 30) * dt; f.x = f.x0 + sin(f.t * .6) * 30; if (on && f.cd <= 0) { f.n++; const m = f.n % 4; f.cd = m ? .2 : 1.5; if (m) { const a = aim(f.x, f.y + 80); for (const s of p ? [-.28, 0, .28] : [0]) shot(f.x, f.y + 78, a + s, 300, 'o'); S.fx.push({ k: 'boom', x: f.x, y: f.y + 84, r: 22, t: .16, T: .16 }); sfx('fire', .35); } } }
    else if (f.k === 'leech') { f.y += (f.y < 150 ? 170 : 62) * dt; const x = f.x; f.x = clamp(f.x0 + sin(f.t * 1.9) * 95, lo() + 30, hi() - 30); f.rot = clamp((x - f.x) / dt / 420, -.7, .7); if (on && f.cd <= 0) { f.cd = 1.55; fan(f.x, f.y + 50, aim(f.x, f.y), 3, .22, 225, 'm'); sfx('fire', .25); } }
    else if (f.k === 'cell') { f.y += 74 * dt; f.x = clamp(f.x0 + sin(f.t * 1.3 + f.x0) * 55, lo() + 40, hi() - 40); }
    else if (f.k === 'barn') { f.y += 90 * dt; f.x = f.s < 0 ? lo() + 12 : hi() - 12; if (on && f.cd <= 0) { f.cd = 1.35; fan(f.x - f.s * 34, f.y, aim(f.x, f.y), 3, .2, 215, 'o'); sfx('fire', .3); } }
    else if (f.k === 'chest') { f.y += (f.y < 190 ? 150 : 14) * dt; f.x = clamp(f.x + clamp(S.x - f.x, -70, 70) * dt, lo() + 50, hi() - 50); f.rot = sin(f.t * 5) * .06; if (on && f.cd <= 0) { f.cd = 1.7; f.n++; ring(f.x, f.y, 14, 165, 'o', f.n * .2); sfx('pick', .3); } if (f.t > 14) f.y += 200 * dt; }
    else if (f.k === 'pod') { f.x = 640 + sin(f.t * .8) * 40; f.y = 205 + sin(f.t * 1.7) * 10; }
    if (f.path === 'suck') { f.y -= (190 + f.t * 60) * dt; f.x += (640 - f.x) * .22 * dt; f.rot = PI + sin(f.t * 4) * .2; }
    if (f.y > VH + 140 || f.t > 3 && (f.y < -160 || f.path === 'side' && (f.x < -160 && f.s < 0 || f.x > VW + 160 && f.s > 0))) f.gone = 1;
  }
  function kill(f) { f.gone = 1; if (f.k === 'cell') ring(f.x, f.y, 9, 115, 'v', f.a); S.score += f.sc * (1 + min(4, floor(S.combo / 20))); S.combo++; S.ct = 2.4; S.en = min(100, S.en + (f.k === 'fish' ? 1.1 : 4)); boom(f.x, f.y, f.r * 1.5, f.mx > 200); sfx(f.mx > 100 ? 'big' : 'break', f.mx > 100 ? 1 : .4); if (f.mx > 200) { S.shake = max(S.shake, 8); S.stop = .03; } for (let i = 0, n = f.k === 'fish' ? +(random() < .5) : 3; i < n; i++) drop('tag', f.x + rnd(-20, 20), f.y); if (f.it) drop(f.it, f.x, f.y); }
  function hurtFoe(f, d) { if (f.gone || f.y < -20) return; f.hp -= d; f.fl = .06; if (f.hp <= 0) kill(f); }
  // ───── 頭目：身體＋可以打壞的部位 ─────
  const part = (x, y, r, hp, o) => ({ x, y, r, hp, mx: hp, fl: 0, ...o });
  function ship() { S.boss = { k: 'ship', n: '幽靈旗艦', x: 640, y: -420, ty: 178, hp: 10500, mx: 10500, t: 0, a: 0, fl: 0, m: 0, mt: 2.4, n1: 0, cd: 0, p: 0, parts: [-1, 1].flatMap(s => [-.34, -.02, .3].map((v, i) => part(s * 96, v * 520, 34, 700, { s, i }))) }; Snd.music('boss'); warn('幽靈旗艦', '先打壞兩邊的砲，子彈會少很多'); }
  function crab() { S.boss = { k: 'crab', n: '守門巨蟹', x: 640, y: -320, ty: 192, hp: 26000, mx: 26000, t: 0, a: 0, fl: 0, m: 0, mt: 3, n1: 0, cd: 0, p: 0, parts: [-1, 1].map(s => part(s * 176, 204, 60, 3200, { s, cl: 1, ext: 0, r0: 0, tw: 0 })) }; Snd.music('demon3'); warn('守門巨蟹', '鉗子舉起來就要離開那一直線'); }
  // 寄生女王：四顆卵還在的時候殼很硬，先打卵。血剩一半時卵會再孵一次
  function queen() { S.boss = { k: 'queen', n: '寄生女王', x: 665, y: -260, ty: 196, hp: 12000, mx: 12000, t: 0, a: 0, fl: 0, m: 0, mt: 2.6, n1: 0, cd: 0, p: 0, parts: [[-1, -58], [1, -58], [-1, 74], [1, 74]].map(([s, y], i) => part(s * (i < 2 ? 178 : 150), y, 42, 800, { s, i, pod: 1 })) }; Snd.music('boss'); warn('寄生女王', '四顆卵護著牠。先打卵，牠的殼才會變軟'); }
  const warn = (n, s) => { say(n, s, 3.6); S.msg.w = 1; Snd.fx('warn'); Snd.tone(110, 70, 1.6, .4, 'sawtooth'); S.shake = 10; };
  const live = b => b.parts.filter(q => q.hp > 0), PAT = { ship: [['side', 'aimed', 'side', 'broad'], ['cross', 'broad', 'aimed', 'cross']], crab: [['slam', 'fanx', 'rings', 'slam', 'curtain'], ['spiral', 'slam', 'curtain', 'rings', 'fanx'], ['beam', 'spiral', 'curtain', 'flower']], queen: [['pods', 'rings', 'acid', 'fanx'], ['spiral', 'pods', 'press', 'curtain', 'acid', 'flower']] };
  const LEN = { side: 5, aimed: 3.6, broad: 4.6, cross: 6, slam: 3.4, fanx: 4, rings: 4.4, curtain: 5.2, spiral: 6, beam: 5, flower: 6, pods: 4.2, acid: 5.6, press: 5 };
  function stepBoss(b, dt) {
    b.t += dt; b.a += dt; b.fl = max(0, b.fl - dt); for (const q of b.parts) q.fl = max(0, q.fl - dt);
    if (b.dead) { b.dead -= dt; b.y += 34 * dt; if (random() < .35) { boom(b.x + rnd(-300, 300) * (b.k === 'crab' ? 1 : .4), b.y + rnd(-160, 160), rnd(40, 90)); sfx('break', .6); S.shake = max(S.shake, 7); } if (b.dead <= 0) { boom(b.x, b.y, 320, 1); S.shake = 30; Snd.fx('big'); S.boss = null; bossOver(b); } return; }
    b.y += (b.ty - b.y) * min(1, 1.6 * dt); b.x = (b.k === 'queen' ? 665 : 640) + sin(b.a * .5) * ({ ship: 210, crab: 90, queen: 75 })[b.k] * min(1, b.t / 5); if (b.t < 2.6) return;
    const np = b.k !== 'crab' ? +(b.hp < b.mx * .5) : b.hp < b.mx * .33 ? 2 : +(b.hp < b.mx * .68); if (np > b.p) { b.p = np; b.m = 0; b.mt = 1.6; b.mv = 0; wipe(1); S.shake = 18; Snd.fx('big'); for (const q of b.parts) if (b.k === 'crab' && np === 2 && q.hp > 0) hurtPart(b, q, 1e5); if (b.k === 'queen') { for (const q of b.parts) { q.hp = q.mx * .7; q.fl = .5; } say('卵又孵出來了', '把卵打破，牠就擋不住了'); } else say(b.k === 'ship' ? '骷髏船首睜開眼睛了' : np === 2 ? '最後的殼裂開了' : '巨蟹生氣了', b.k === 'ship' ? '子彈會交叉，看準空隙再鑽' : np === 2 ? '看到光束的預備線，先往旁邊移' : '名牌可以補能量，多撿一點'); drop('heart', b.x, b.y + 90); }
    b.mt -= dt; if (b.mt <= 0) { if (b.mv) { b.mv = 0; b.mt = .75; for (const q of b.parts) q.ext = q.act = 0; } else { const P = PAT[b.k][b.p]; let v = P[b.m++ % P.length]; if (v === 'slam' && !live(b).length) v = 'rings'; b.mv = v; b.mt = b.T = LEN[v]; b.cd = .2; b.n1 = 0; b.q = random() < .5 ? 1 : -1; b.bx = S.x; } } else if (b.mv) PATT[b.mv](b, dt, b.T - b.mt);
  }
  // 鉗子接在肩膀上：平常往外垂，要砸人時先移到目標上方，再直直砸下去
  function claw(b, q) { const ix = b.x + q.x, iy = b.y + q.y + sin(b.a * 2 + q.s) * 6; if (!q.act) return { x: ix, y: iy, r: -q.s * (.55 + .05 * sin(b.a * 1.7)) }; const w = q.w ? ease(q.w * 1.3) : 1, e = max(0, q.ext), x = mix(ix, q.tx, w); return { x, y: mix(mix(iy, b.y + 150, w), 560, e), r: -q.s * .55 * (1 - w) }; }
  const every = (b, s, dt) => (b.cd -= dt) <= 0 && ((b.cd += s), b.n1++, true), gun = (b, q) => [b.x + q.x, b.y + q.y];
  const PATT = {
    pods(b, dt) { if (every(b, .3, dt)) { const P = live(b), q = P[b.n1 % (P.length || 1)]; if (q) { const [x, y] = gun(b, q); fan(x, y, aim(x, y), 3, .2, 230 + 25 * b.p, 'm'); } else if (b.n1 % 3 === 0) fan(b.x, b.y + 60, aim(b.x, b.y), 7, .2, 235, 'o'); sfx('fire', .3); } },
    acid(b, dt, t) { if (t < .05 + dt && !S.tide) tide(); if (t > 1.2 && every(b, .55, dt)) { ring(b.x, b.y, 14 + 4 * b.p, 150, 'v', b.n1 * .17); sfx('pick', .25); } },
    press(b, dt, t) { if (t < .05 + dt) squeeze(4.6); if (t > 1 && every(b, .62, dt)) { fan(b.x, b.y + 60, PI / 2 + sin(b.n1 * .9) * .3, 9, .24, 190, 'o'); sfx('fire', .35); } },
    side(b, dt) { if (every(b, .42, dt)) { const L0 = live(b); for (const q of L0) { const [x, y] = gun(b, q); shot(x + q.s * 20, y, q.s > 0 ? .55 + .13 * sin(b.n1 * .7) : PI - .55 - .13 * sin(b.n1 * .7), 200, 'o'); } if (L0.length && b.n1 % 3 === 0) sfx('fire', .35); if (b.n1 % 4 === 0) fan(b.x, b.y + 230, aim(b.x, b.y + 230), 3, .24, 240, 'm'); } },
    aimed(b, dt) { if (every(b, .5, dt)) { for (const q of live(b)) if ((q.i + b.n1) % 3 === 0) { const [x, y] = gun(b, q); shot(x, y, aim(x, y), 285, 'o'); } fan(b.x, b.y + 230, aim(b.x, b.y + 230), 5, .2, 220, 'n'); sfx('fire', .4); } },
    broad(b, dt) { if (every(b, 1.05, dt)) { const g = 640 + (b.n1 % 2 ? -1 : 1) * rnd(60, 330); for (let x = L - 30; x <= R + 30; x += 46) if (abs(x - g) > 92) shot(x, b.y + 60 - abs(x - 640) * .12, PI / 2, 190, 'o'); sfx('big', .7); S.shake = max(S.shake, 5); } },
    cross(b, dt) { if (every(b, .15, dt)) { const u = b.n1 * .115; for (const s of [-1, 1]) shot(b.x + s * 60, b.y + 215, PI / 2 + s * (sin(u) * .95), 215, 'v'); if (b.n1 % 9 === 0) fan(b.x, b.y + 230, aim(b.x, b.y + 230), 3, .16, 290, 'n'); } },
    slam(b, dt, t) { const i = min(2, floor(t / 1.1)), L0 = live(b); if (!L0.length) return; const q = L0[i % L0.length], u = t - i * 1.1; if (b.sl !== i || q.act === undefined || !q.act) { b.sl = i; for (const z of b.parts) { z.act = 0; z.hit = 0; } q.act = 1; q.tx = clamp(S.x, L + 30, R - 30); Snd.fx('warn'); } q.ext = u < .68 ? -.12 * ease(u / .4) : u < .8 ? mix(-.12, 1, (u - .68) / .12) : 1 - ease((u - .86) / .24); q.w = u < .68 ? u / .68 : 0; if (u > .8 && !q.hit) { q.hit = 1; S.shake = 16; Snd.fx('big'); const x = q.tx, y = 610; for (let j = 0; j < 9 + 3 * b.p; j++) shot(x, y, PI + (j + .5) * PI / (9 + 3 * b.p), 230, 'o'); bubbles(x, y, 18, 60); } if (u > .7 && u < .95 && abs(S.x - q.tx) < 66 && S.y > 170) take(26); },
    fanx(b, dt) { if (every(b, .62, dt)) { fan(b.x, b.y + 40, aim(b.x, b.y + 40) + (b.n1 % 2 ? .08 : -.08), 7 + 2 * b.p, .2, 225 + 20 * b.p, 'o'); sfx('fire', .4); } },
    rings(b, dt) { if (every(b, .7, dt)) { ring(b.x, b.y, 24 + 4 * b.p, 165, 'v', b.n1 % 2 * .12); if (b.n1 % 2) fan(b.x, b.y, aim(b.x, b.y), 3, .12, 300, 'n'); sfx('pick', .25); } },
    curtain(b, dt) { if (every(b, .3, dt)) { const A = lo(), Z = hi(), c = (A + Z) / 2 + sin(b.n1 * .3 * b.q) * ((Z - A) / 2 - 180); for (let x = A - 20; x <= Z + 20; x += 58) if (abs(x - c) > 98) shot(x, -20, PI / 2, 185, 'm'); } },
    spiral(b, dt) { if (every(b, .075, dt)) { const n = 3 + (b.p > 1), a = b.n1 * .135 * b.q; for (let i = 0; i < n; i++) shot(b.x, b.y + 20, a + i * TAU / n, 185, i % 2 ? 'm' : 'v'); if (b.n1 % 16 === 0) fan(b.x, b.y, aim(b.x, b.y), 3, .2, 250, 'o'); } },
    flower(b, dt) { if (every(b, .24, dt)) { const a = b.n1 * .19; for (let i = 0; i < 6; i++) for (const s of [-1, 1]) shot(b.x, b.y + 20, s * a + i * TAU / 6, 150 + 40 * sin(b.n1 * .3), s > 0 ? 'm' : 'v'); } },
    beam(b, dt, t) { const u = (t - 1.1) / 3.6; b.bm = t < 1.1 ? { w: t / 1.1 } : u < 1 ? { on: min(1, u * 12, (1 - u) * 9) } : 0; const a0 = b.q * .62; b.ba = t < 1.1 ? a0 : a0 * (1 - 2 * ease(u)); if (t < 1.1 && b.cd > .1) { b.cd = .1; Snd.tone(80, 620, 1.1, .3, 'sawtooth'); } if (b.bm?.on > .6) { S.shake = max(S.shake, 5); const y = S.y - b.y - 40, x = b.x + Math.tan(b.ba) * y; if (y > 0 && abs(S.x - x) < 44) take(24); if (every(b, .5, dt)) ring(b.x, b.y + 20, 12, 150, 'm', b.n1 * .2); } },
  };
  function hurtPart(b, q, d) { if (q.hp <= 0) return; q.hp -= d; q.fl = .06; if (q.hp <= 0) { q.hp = 0; q.ext = q.act = q.w = 0; const [x, y] = gun(b, q); boom(x, y, q.r * 2, 1); Snd.fx('break'); S.shake = max(S.shake, 12); S.score += 2500; b.hp = max(b.mx * .02, b.hp - q.mx * .35); for (let i = 0; i < 5; i++) drop('tag', x, y); if (q.cl) { drop('gem', x, y); wipe(1); } if (q.pod && !live(b).length) { drop('gem', b.x, b.y + 60); say('殼變軟了', '趁現在', 1.6); } } }
  function hurtBoss(b, d) { if (b.dead || b.t < 2.2) return; if (b.k === 'queen' && live(b).length) d *= .45; b.hp -= d; b.fl = .05; if (b.hp <= 0) { b.hp = 0; b.mv = 0; b.bm = 0; b.dead = 2.4; wipe(1); S.score += ({ ship: 20000, queen: 35000, crab: 60000 })[b.k]; S.stop = .16; S.shake = 24; Snd.music(null); Snd.fx('big'); S.inv = 9; for (let i = 0; i < 16; i++) drop('tag', b.x + rnd(-200, 200), b.y + rnd(-60, 120)); } }
  function bossOver(b) {
    if (b.k === 'queen') { S.tide = null; S.sqz = 0; S.foes = []; S.wh = { ph: 'out', t: 0 }; S.inv = 9; Snd.fx('storm'); Snd.tone(60, 420, 1.6, .4, 'sawtooth'); say('往上衝', '巨鯨要噴水了', 1.8); return; }
    if (b.k === 'ship') { drop('heart', 640, 200); drop('gem', 560, 180); drop('gem', 720, 180); S.part = 1; S.wt = 0; S.i = 0; S.inv = 2; Snd.music('siege'); say('海溝深處', '越往下，子彈越多', 4); save(1); return; }
    S.end = 2.2; const n = S.score > best(); try { if (n) localStorage.setItem(BEST, S.score); } catch {} say('海溝的門打開了', `分數 ${S.score}${n ? '　新紀錄' : ''}`, 9);
  }
  // ───── 巨鯨 ─────
  function whale() { S.wh = { ph: 'come', t: 0, up: 60, dn: 760, cy: 380, e: 0, n: 0, ft: 0, rt: 1.2 }; wipe(1); Snd.music('boss'); warn('吞海巨鯨', '牠把整片海都吸進嘴裡了'); Snd.tone(95, 48, 2.4, .5, 'sine'); }
  function inside() { S.gut = 1; S.bul = []; S.my = []; S.foes = []; S.i = 0; S.wt = 0; S.sq = 0; S.inv = max(S.inv, 2.4); Snd.music('demon3'); say('巨鯨的肚子裡', '有東西寄生在裡面，牠才會發狂', 3.6); }
  function squeeze(t = 5) { S.sqz = t; Snd.tone(70, 40, 1.1, .4, 'sine'); if (!S.msg) say('胃壁縮起來了', '待在中間', 1.5); }
  function tide() { S.tide = { t: 0, a: 0 }; Snd.fx('warn'); if (!S.msg) say('胃酸漲上來了', '往上躲', 1.5); }
  const TT = 6.2, tideY = () => { const t = S.tide.t; return mix(790, 505, t < 1.3 ? .1 * ease(t / 1.3) : t < 2.3 ? mix(.1, 1, ease(t - 1.3)) : t < 4.9 ? 1 : 1 - ease((t - 4.9) / 1.3)) + sin(t * 3) * 5; };
  function stepGut(dt) {
    const s = S; s.sqz = max(0, s.sqz - dt); const w = s.sqz > 0 ? 88 + 8 * sin(s.t * 5) : 10 + 10 * sin(s.t * 1.6); s.sq += (w - s.sq) * min(1, 2.2 * dt);
    if (s.tide) { s.tide.t += dt; if (s.tide.t > TT) s.tide = null; else { const y = tideY(); if (random() < .5) s.fx.length < 240 && s.fx.push({ k: 's', x: rnd(lo(), hi()), y: y + rnd(0, 40), vx: 0, vy: -90, t: .5, T: .5, r: rnd(2, 5), c: '#d8ff7a' }); if (s.tide.t > 1.5 && s.y + 14 > y) take(14); } }
  }
  // 嘴巴：每一輪先亮紅色區，再咬下來；只有中間那一條縫咬不到。咬四次之後整個吞下去
  function stepWhale(dt) {
    const s = S, w = s.wh; w.t += dt;
    if (w.ph === 'come') { s.shake = max(s.shake, 3 + w.t); if (w.t > 3.4) { w.ph = 'mouth'; w.t = 0; mk('pod', 640, 205, { it: 'gem' }); Snd.fx('big'); s.shake = 22; } }
    else if (w.ph === 'mouth') {
      const C = 3.1, u = w.t - 1.6, n = floor(u / C), q = u - n * C; s.y = max(90, s.y - 34 * dt); if (drag) drag.ty = max(90, drag.ty - 34 * dt); w.warn = 0; let e = 0;
      if (u >= 0 && n < 4) { if (w.n <= n) { w.n = n + 1; w.cy = rnd(290, 440); Snd.fx('warn'); } if (q < 1.15) w.warn = q / 1.15; else if (q < 1.3) e = (q - 1.15) / .15; else if (q < 1.75) { e = 1; if (w.b !== n) { w.b = n; s.shake = 24; Snd.fx('big'); for (let i = 0; i < 6; i++) spark(rnd(120, 1160), w.cy + (i % 2 ? 80 : -80), 4, '#fff0d8', 300); } } else e = 1 - ease((q - 1.75) / .6); if (e > .8 && abs(s.y - w.cy) > 74) take(22); }
      if (G.mode !== 'raid') return; w.e = e; w.up = mix(96, w.cy - 84, e); w.dn = mix(655, w.cy + 84, e);
      if (w.t < 13.2) { if ((w.ft -= dt) <= 0) { w.ft = .62; mk('fish', rnd(L + 40, R - 40), VH + 50, { path: 'suck' }); } if ((w.rt -= dt) <= 0) { w.rt = 1.75; ring(640, 230, 13, 150, 'v', random()); sfx('pick', .25); } }
      if (random() < .7) s.fx.length < 240 && s.fx.push({ k: 'b', x: rnd(L, R), y: VH, vx: rnd(-40, 40), vy: -rnd(500, 900), t: .9, T: .9, r: rnd(2, 6) });
      if (w.t > 14.6) { w.ph = 'gulp'; w.t = 0; w.u0 = w.up; w.d0 = w.dn; s.bul = []; for (const f of s.foes) f.gone = 1; s.inv = 3; Snd.music(null); }
    } else if (w.ph === 'gulp') { const e = ease(w.t / .55); w.up = mix(w.u0, 385, e); w.dn = mix(w.d0, 385, e); s.inv = max(s.inv, 1); if (w.t > .5 && !w.b2) { w.b2 = 1; s.shake = 30; Snd.fx('big'); } w.k = clamp((w.t - .6) / .6, 0, 1); if (w.t > 1.7) { s.y = 560; s.x = 665; if (drag) { drag.tx = s.x; drag.ty = s.y; } inside(); save(3); s.wh = { ph: 'in', t: 0, k: 1 }; } }
    else if (w.ph === 'in') { w.k = 1 - clamp(w.t / .9, 0, 1); if (w.t > .9) s.wh = null; }
    else if (w.ph === 'out') {   // 噴氣孔：水柱把紅沖上去 → 白光 → 回到海裡，醒過來的巨鯨從旁邊游過
      s.inv = max(s.inv, 1); if (w.t < 1.6) { s.x += (665 - s.x) * min(1, 4 * dt); s.y += (150 - s.y) * min(1, 2.4 * w.t * dt); if (drag) { drag.tx = s.x; drag.ty = s.y; } s.shake = max(s.shake, 6 + 9 * w.t); s.scr += 900 * w.t * dt; if (random() < .9) bubbles(665, 700, 3, 150); w.k = 0; w.wh = clamp((w.t - 1.15) / .45, 0, 1); }
      else { if (s.gut) { s.gut = 0; s.sq = 0; s.y = 540; s.x = 640; s.bul = []; s.i = WI + 1; s.wt = TWO[WI][0]; Snd.music('siege'); Snd.fx('big'); drop('heart', 520, 200); drop('gem', 640, 160); drop('fishy', 760, 200); save(4); say('巨鯨醒過來了', '牠不再發狂，把路讓了出來', 4); if (drag) { drag.tx = s.x; drag.ty = s.y; } } w.wh = 1 - clamp((w.t - 1.6) / .7, 0, 1); if (w.t > 6.4) s.wh = null; }
    }
  }
  const boss2 = () => { save(2); wipe(0); };
  // ───── 玩家 ─────
  function take(d) { if (S.inv > 0 || S.ult > 0 || S.end) return; S.hp -= d * hurtK(); S.inv = 1.7; S.hit = .5; S.shake = 14; S.stop = .07; S.combo = 0; Snd.fx('hurt'); boom(S.x, S.y, 60); for (const b of S.bul) if (hypot(b.x - S.x, b.y - S.y) < 170) b.dead = 1; if (S.hp <= 0) { S.hp = 0; lose(); } }
  function lose() {
    if (G.replay) return G.recall.over(); const c = S.ck, m = S.max; G.mode = 'over'; Snd.music(null); drag = null;
    menu(`<h1>月色未盡</h1><h2>${isTouch() ? '真正會被打中的，只有中間那顆亮點' : '按住 Shift 會慢下來。真正會被打中的，只有中間那顆亮點'}<br>快撐不住就放大招，子彈會全部消失</h2>`, [[['再來一次', '從海溝深處再來', '從巨蟹前再來', '從巨鯨肚子裡再來', '從海溝後半再來'][c.from], () => { hide(); begin(m, c.from, c); }], ...(c.from ? [['從頭開始', () => { hide(); begin(m); }]] : []), ['回標題', back]]);
  }
  function ult() { if (!S || G.mode !== 'raid' || S.en < 100 || S.ult > 0 || S.end) return; S.en = 0; S.ult = 1.7; S.inv = max(S.inv, 2.6); wipe(1); S.shake = 20; Snd.fx('big'); Snd.tone(240, 1500, .9, .3, 'sine'); Snd.tone(360, 1900, 1.1, .2, 'sine', .12); say('鯨歌', '', 1.1); }
  function fire(dt) {
    if ((S.cd -= dt) <= 0) { S.cd = .095; const y = S.y - 84, l = S.lv, my = (x, a, v, d, o) => S.my.push({ x, y, vx: sin(a) * v, vy: -cos(a) * v, d, a, ...o });
      if (S.w === 'red') { const n = [0, 2, 3, 4, 5, 7][l], sp = keys.s ? .035 : .085; for (let i = 0; i < n; i++) { const q = i - (n - 1) / 2; my(S.x + q * 13, q * sp, 1050, l > 3 ? 7 : 7.6, { k: 'c', s: 1 + l * .06 }); } }
      else my(S.x, 0, 1500, [0, 14, 19, 24, 30, 37][l], { k: 'l', w: 10 + l * 5, set: new Set() }); S.fire = !S.fire; }
    if (S.mis && (S.mc -= dt) <= 0) { S.mc = [0, .8, .62, .46][S.mis]; for (const s of [-1, 1]) S.my.push({ k: 'm', x: S.x + s * 46, y: S.y, vx: s * 190, vy: -160, d: 26, t: 0 }); }
  }
  const targets = () => [...S.foes.filter(f => !f.gone && f.y > 0), ...(S.boss && !S.boss.dead && S.boss.t > 2.2 ? [S.boss, ...live(S.boss).map(q => ({ x: S.boss.x + q.x, y: S.boss.y + q.y }))] : [])];
  // 頭目的身體用橢圓判定，砲與鉗子各自一個圓
  function strike(m) {
    const wd = m.k === 'l' ? m.w : 9; for (const f of S.foes) if (!f.gone && f.y > -10 && !m.set?.has(f) && abs(f.x - m.x) < f.r + wd && abs(f.y - m.y) < f.r + (m.k === 'l' ? 40 : 12)) { hurtFoe(f, m.d); spark(m.x, f.y + f.r * .6, 1, '#fff2d8', 160); sfx('hit', .12); if (m.k === 'l') m.set.add(f); else return true; }
    const b = S.boss; if (!b || b.dead || b.t < 2.2) return false; for (const q of b.parts) if (q.hp > 0 && !m.set?.has(q)) { const c = q.cl ? claw(b, q) : 0, x = c ? c.x : b.x + q.x, y = c ? c.y : b.y + q.y; if (hypot(x - m.x, y - m.y) < q.r + wd) { hurtPart(b, q, m.d); spark(m.x, m.y, 1, '#ffd9a0', 180); sfx('hit', .12); if (m.k === 'l') m.set.add(q); else return true; } }
    const [w, h] = { ship: [70, 230], crab: [190, 95], queen: [112, 104] }[b.k]; if (!m.set?.has(b) && ((m.x - b.x) / w) ** 2 + ((m.y - b.y) / h) ** 2 < 1) { const core = abs(m.x - b.x) < 62; hurtBoss(b, m.d * (core ? 1.15 : .8)); spark(m.x, m.y, 1, core ? '#ffe07a' : '#cfe8ff', 180); sfx('hit', .12); if (m.k === 'l') m.set.add(b); return m.k !== 'l'; } return false;
  }
  // ───── 每一步 ─────
  function step(dt) {
    if (!S) return; S.hud += dt; if (S.stop > 0) { S.stop -= dt; return; } const s = S; s.t += dt; s.sfx -= dt; s.shake *= Math.exp(-7 * dt); s.hit = max(0, s.hit - dt); s.inv = max(0, s.inv - dt); if (s.msg && (s.msg.t -= dt) <= 0) s.msg = null; if ((s.ct -= dt) <= 0) s.combo = 0; if (!s.end) s.time += dt;
    s.bg += clamp((s.part ? 1 : 0) - s.bg, -dt * .4, dt * .4); s.scr += dt * (s.gut ? 90 : s.boss ? 60 : 150) * (s.end ? 3 : 1);
    // 移動
    if (s.intro > 0) { s.intro -= dt; s.y += (560 - s.y) * min(1, 4 * dt); } else if (s.end) { s.end -= dt; s.y -= (200 + (2.2 - s.end) * 700) * dt; if (s.end <= 0) { const q = S; G.t += q.time; G.score = q.score; onWin(q); return; } }
    else { const v = keys.s ? 215 : 455; let dx = (keys.r || 0) - (keys.l || 0) + (keys.ax || 0), dy = (keys.d || 0) - (keys.u || 0) + (keys.ay || 0); const n = max(1, hypot(dx, dy)); let vx = dx / n * v, vy = dy / n * v; if (drag) { if (dx || dy) { drag.tx = s.x; drag.ty = s.y; } else { vx = clamp((drag.tx - s.x) * 20, -1500, 1500); vy = clamp((drag.ty - s.y) * 20, -1500, 1500); } } s.x = clamp(s.x + vx * dt, lo(), hi()); s.y = clamp(s.y + vy * dt, 90, VH - 60); s.vx += (clamp(vx, -520, 520) - s.vx) * min(1, 9 * dt); s.vy = vy; if (random() < .4) bubbles(s.x, s.y + 100, 1, 16); fire(dt); }
    if (s.end) s.vx *= .9;
    // 大招
    if (s.ult > 0) { s.ult -= dt; s.bul = []; const d = 330 * dt; for (const f of s.foes) hurtFoe(f, d * 1.6); if (s.boss && !s.boss.dead) { hurtBoss(s.boss, d * 1.9); if (s.boss) for (const q of s.boss.parts) hurtPart(s.boss, q, d); } }
    if (s.gut) stepGut(dt); if (s.wh) stepWhale(dt); if (G.mode !== 'raid') return;
    // 出怪
    const W = s.gut ? GUT : s.part ? TWO : ONE; if (!s.boss && !s.wh && !s.end && s.intro <= 0) { s.wt += dt; while (s.i < W.length && W[s.i][0] <= s.wt) { const w = W[s.i++]; if (HOLD.includes(w[1])) { if (s.foes.length) { s.i--; s.wt = w[0]; break; } if (w[1] === 'crab') boss2(); } spawn(w); } }
    for (const f of s.foes) stepFoe(f, dt); if (s.boss) stepBoss(s.boss, dt); if (G.mode !== 'raid') return;
    for (const f of s.foes) if (!f.gone && hypot(f.x - s.x, f.y - s.y) < f.r * .72 + 12) { take(18); if (G.mode !== 'raid') return; hurtFoe(f, 60); } s.foes = s.foes.filter(f => !f.gone); const bb = s.boss; if (bb && !bb.dead && bb.t > 2.6) { const [w, h] = { ship: [66, 225], crab: [185, 95], queen: [104, 96] }[bb.k]; if (((s.x - bb.x) / w) ** 2 + ((s.y - bb.y) / h) ** 2 < 1) take(18); } if (G.mode !== 'raid') return;
    // 我方子彈
    for (const m of s.my) {
      if (m.k === 'm') { m.t += dt; let T = null, D = 700; for (const q of targets()) { const d = hypot(q.x - m.x, q.y - m.y); if (d < D) { D = d; T = q; } } const a = T ? atan2(T.y - m.y, T.x - m.x) : -PI / 2, k = min(1, (m.t < .15 ? 1 : 7) * dt); m.vx += (cos(a) * 760 - m.vx) * k; m.vy += (sin(a) * 760 - m.vy) * k; if (m.t > 2.4) m.dead = 1; }
      m.x += m.vx * dt; m.y += m.vy * dt; if (strike(m)) m.dead = 1; else if (m.y < -50 || m.x < -30 || m.x > VW + 30) m.dead = 1;
    } s.my = s.my.filter(m => !m.dead);
    // 敵彈：擦過去會集能量
    for (const b of s.bul) { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; const d = hypot(b.x - s.x, b.y - s.y); if (d < b.r + HITR) { if (s.inv <= 0) { take(14); if (G.mode !== 'raid') return; b.dead = 1; } } else if (d < GRAZE && !b.g && s.inv <= 0) { b.g = 1; s.graze++; s.score += 20; s.en = min(100, s.en + .7); if (s.fx.length < 240) s.fx.push({ k: 's', x: (b.x + s.x) / 2, y: (b.y + s.y) / 2, vx: rnd(-60, 60), vy: -90, t: .3, T: .3, r: 3, c: '#bfe9ff' }); if (s.sfx <= 0) { s.sfx = .05; Snd.tone(1500, 1900, .05, .05, 'sine'); } } if (b.x < -40 || b.x > VW + 40 || b.y < -60 || b.y > VH + 40) b.dead = 1; } s.bul = s.bul.filter(b => !b.dead);
    // 道具
    for (const o of s.it) { o.t += dt; o.a += dt; const d = hypot(o.x - s.x, o.y - s.y), pull = o.k === 'tag' ? 150 : 95; if (d < pull || s.end || s.ult > 0 && o.k === 'tag') { const k = 900 * dt / (d || 1); o.x += (s.x - o.x) * min(1, k); o.y += (s.y - o.y) * min(1, k); } else { o.vy += (95 - o.vy) * min(1, 2 * dt); o.vx *= 1 - min(1, 2 * dt); o.x = clamp(o.x + (o.vx + (o.k === 'tag' ? 0 : cos(o.a) * 60)) * dt, lo(), hi()); o.y += o.vy * dt * (o.k === 'tag' ? 1 : .62); } if (d < 40) { o.dead = 1; got(o); } else if (o.y > VH + 40) o.dead = 1; } s.it = s.it.filter(o => !o.dead);
    for (const f of s.fx) { f.t -= dt; if (f.vx !== undefined) { f.x += f.vx * dt; f.y += f.vy * dt; if (f.k === 's') { f.vx *= 1 - 3 * dt; f.vy *= 1 - 3 * dt; } } } s.fx = s.fx.filter(f => f.t > 0);
  }
  const gemK = o => (o.t / 2.6 | 0) % 2 ? 'blue' : 'red';
  function got(o) {
    const s = S; if (o.k === 'tag') { s.score += 100 + s.combo; s.en = min(100, s.en + .9); if (s.sfx <= 0) { s.sfx = .05; Snd.tone(1250, 1700, .07, .07, 'triangle'); } return; } Snd.fx('pick'); spark(o.x, o.y, 14, '#fff3c8');
    if (o.k === 'heart') { s.hp = min(s.max, s.hp + s.max * .35); num(o.x, o.y - 30, '體力回復', '#ffc0cc', 22); } else if (o.k === 'fishy') { s.mis = min(3, s.mis + 1); num(o.x, o.y - 30, `追蹤魚雷 ${LV[s.mis]}`, '#bff5e0', 22); }
    else { const k = gemK(o); if (k === s.w || s.lv < FULL) { if (s.lv < FULL) s.lv++; else { s.score += 3000; s.en = min(100, s.en + 25); } } s.w = k; num(o.x, o.y - 30, `${k === 'red' ? '月刃' : '鯨歌光束'} ${LV[s.lv]}`, k === 'red' ? '#ffc0c8' : '#c6ecff', 22); }
  }
  // ───── 畫面 ─────
  const img = (k, x, y, h, rot = 0, fl = 0, sx = 1) => { const i = IMG['rd_' + k]; if (!i) { ctx.fillStyle = '#7fb0c8'; ctx.beginPath(); ctx.arc(x, y, h * .4, 0, 7); ctx.fill(); return; } const w = i.width * h / i.height; ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); if (sx !== 1) ctx.scale(sx, 1); ctx.drawImage(i, -w / 2, -h / 2, w, h); if (fl > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= .55; ctx.drawImage(i, -w / 2, -h / 2, w, h); } ctx.restore(); };
  // 游泳：切成橫條，只讓尾巴那一段左右擺。up＝尾巴在上面（敵人頭朝下）
  let off = null;   // 半透明時先畫到暫存畫布再整張貼上，橫條之間才不會有接縫
  function swim(k, x, y, h, a, amp, up, rot = 0, fl = 0, sx = 1, from = .55) {
    if (ctx.globalAlpha < .99 && IMG['rd_' + k]) { off ||= document.createElement('canvas'); const q = off.getContext('2d'), W = 760, al = ctx.globalAlpha, main = ctx; if (off.width !== W) off.width = off.height = W; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, W, W); const i = IMG['rd_' + k], n = 28, w = i.width * h / i.height; for (let j = 0; j < n; j++) { const v = (j + .5) / n, e = max(0, ((up ? 1 - v : v) - from) / (1 - from)); q.drawImage(i, 0, j * i.height / n, i.width, i.height / n, W / 2 - w / 2 + sin(a - e * 1.8) * amp * e * e, W / 2 - h / 2 + j * h / n, w, h / n + .8); } main.save(); main.translate(x, y); if (rot) main.rotate(rot); if (sx !== 1) main.scale(sx, 1); main.globalAlpha = al; main.drawImage(off, -W / 2, -W / 2); main.restore(); return; }
    const i = IMG['rd_' + k]; if (!i) return img(k, x, y, h, rot, fl); const n = 14, w = i.width * h / i.height, sh = i.height / n, dh = h / n; ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); if (sx !== 1) ctx.scale(sx, 1);
    for (let q = 0; q < (fl > 0 ? 2 : 1); q++) { if (q) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= .55; } for (let j = 0; j < n; j++) { const v = (j + .5) / n, e = max(0, ((up ? 1 - v : v) - from) / (1 - from)), o = sin(a - e * 1.8) * amp * e * e; ctx.drawImage(i, 0, j * sh, i.width, sh, -w / 2 + o, -h / 2 + j * dh, w, dh + .8); } } ctx.restore();
  }
  const back2 = (k, al) => { const i = IMG[k]; if (!i || al <= 0) return; ctx.globalAlpha = al; const h = VW * i.height / i.width, o = S.scr % (h * 2); for (let j = -1; j < 3; j++) { const y = (j - 1) * h + o; if (y > VH || y < -h) continue; const flip = ((j % 2) + 2) % 2; ctx.save(); ctx.translate(0, y + (flip ? h : 0)); if (flip) ctx.scale(1, -1); ctx.drawImage(i, 0, 0, VW, h + 1); ctx.restore(); } ctx.globalAlpha = 1; };
  // 胃：背景照畫，左右兩片胃壁另外切出來往中間擠
  let wall = null; const GW = 1536, GH = 2048;
  function gutBg() {
    const i = IMG.rd_bg3; if (!i) return; const o = S.scr % (GH * 2); if (!wall) wall = [0, 1].map(k => { const c = document.createElement('canvas'), q = c.getContext('2d'), W = 620; c.width = W / 2; c.height = GH / 2; q.scale(.5, .5); q.drawImage(i, k ? W - GW : 0, 0, GW, GH); q.globalCompositeOperation = 'destination-in'; const g = q.createLinearGradient(k ? W : 0, 0, k ? 0 : W, 0); g.addColorStop(.72, '#000'); g.addColorStop(1, '#0000'); q.fillStyle = g; q.fillRect(0, 0, W, GH); return c; });
    for (let j = -1; j < 3; j++) { const y = (j - 1) * GH + o; if (y > VH || y < -GH) continue; const f = ((j % 2) + 2) % 2; ctx.save(); ctx.translate(0, y + (f ? GH : 0)); if (f) ctx.scale(1, -1); ctx.drawImage(i, 665 - GW / 2 - 25, 0, GW, GH + 1); ctx.restore(); }
    ctx.fillStyle = 'rgba(2,10,16,.3)'; ctx.fillRect(0, 0, VW, VH); if (S.sq > 1) for (let j = -1; j < 3; j++) { const y = (j - 1) * GH + o; if (y > VH || y < -GH) continue; const f = ((j % 2) + 2) % 2; ctx.save(); ctx.translate(0, y + (f ? GH : 0)); if (f) ctx.scale(1, -1); ctx.drawImage(wall[0], 640 - GW / 2 + S.sq, 0, 620, GH + 1); ctx.drawImage(wall[1], 640 + GW / 2 - 620 - S.sq, 0, 620, GH + 1); ctx.restore(); }
    if (S.sqz > 0) for (const k of [0, 1]) { const x = k ? hi() : lo(), g = ctx.createLinearGradient(x, 0, x + (k ? -70 : 70), 0); g.addColorStop(0, `rgba(255,60,70,${.3 + .12 * sin(S.t * 12)})`); g.addColorStop(1, 'rgba(255,60,70,0)'); ctx.fillStyle = g; ctx.fillRect(k ? x - 70 : x, 0, 70, VH); }
  }
  function acid() { const y = tideY(), t = S.t, w = S.tide.t < 1.5; if (w) { ctx.fillStyle = `rgba(190,255,60,${.1 + .08 * sin(t * 14)})`; ctx.fillRect(0, 505, VW, VH); } const g = ctx.createLinearGradient(0, y, 0, y + 230); g.addColorStop(0, 'rgba(214,255,96,.82)'); g.addColorStop(.12, 'rgba(128,200,40,.62)'); g.addColorStop(1, 'rgba(36,84,20,.8)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, VH + 20); for (let x = 0; x <= VW; x += 32) ctx.lineTo(x, y + sin(x * .021 + t * 3.4) * 7 + sin(x * .047 - t * 2.1) * 4); ctx.lineTo(VW, VH + 20); ctx.fill(); ctx.strokeStyle = '#f4ffc4'; ctx.lineWidth = 3; ctx.stroke(); }
  function throat(w) {   // 嘴巴裡面：往喉嚨收進去的肉環
    ctx.fillStyle = '#160308'; ctx.fillRect(-20, -20, VW + 40, VH + 40); 
    const R0 = []; for (let i = 0; i < 9; i++) R0.push(1 - ((i / 9 + S.t * .16) % 1)); R0.sort((a, b) => b - a); for (const u of R0) { const r = 50 + u * u * 1080; ctx.fillStyle = `rgb(${24 + 88 * u | 0},${5 + 16 * u | 0},${12 + 28 * u | 0})`; ctx.beginPath(); ctx.ellipse(640, 235 + u * 120, r, r * .66, 0, 0, 7); ctx.fill(); ctx.strokeStyle = `rgba(255,140,140,${.05 + .12 * u})`; ctx.lineWidth = 3 + 9 * u; ctx.stroke(); }
    const g = ctx.createRadialGradient(640, 235, 20, 640, 235, 330); g.addColorStop(0, '#050003'); g.addColorStop(1, '#05000300'); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
    ctx.strokeStyle = 'rgba(200,240,255,.16)'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 22; i++) { const x = (i * 173) % VW, u = (S.t * 1.3 + i * .37) % 1, y = mix(VH + 40, 260, u), X2 = mix(x, 640, u * u); ctx.moveTo(X2, y); ctx.lineTo(mix(x, 640, (u - .07) ** 2), y + 60); } ctx.stroke();
  }
  function jaws(w) {
    if (w.warn) { const a = .16 + .24 * w.warn + .07 * sin(S.t * 30); ctx.fillStyle = `rgba(255,30,40,${a})`; ctx.fillRect(-20, -20, VW + 40, w.cy - 84 + 20); ctx.fillRect(-20, w.cy + 84, VW + 40, VH); ctx.strokeStyle = 'rgba(255,240,220,.85)'; ctx.lineWidth = 3; ctx.setLineDash([26, 16]); ctx.beginPath(); for (const y of [w.cy - 84, w.cy + 84]) { ctx.moveTo(0, y); ctx.lineTo(VW, y); } ctx.stroke(); ctx.setLineDash([]); }
    const u = IMG.rd_jup, d = IMG.rd_jlo, z = 6 * sin(S.t * 2.1) * (1 - w.e); if (u) ctx.drawImage(u, 640 - 780, w.up - 410 + z, 1560, 640); if (d) ctx.drawImage(d, 640 - 780, w.dn - 104 - z, 1560, 500);
  }
  function item(o) {
    const x = o.x, y = o.y, s = 1 + .07 * sin(o.a * 6); ctx.save(); ctx.translate(x, y); if (o.k !== 'tag') ctx.scale(s, s);
    if (o.k === 'tag') { ctx.rotate(sin(o.a * 5) * .35); ctx.fillStyle = '#3a2208'; ctx.beginPath(); ctx.roundRect(-9, -13, 18, 26, 5); ctx.fill(); ctx.fillStyle = '#e3aa48'; ctx.beginPath(); ctx.roundRect(-7, -11, 14, 22, 4); ctx.fill(); ctx.fillStyle = '#ffe9a8'; ctx.fillRect(-5, -9, 4, 17); ctx.fillStyle = '#3a2208'; ctx.beginPath(); ctx.arc(0, -7, 2, 0, 7); ctx.fill(); }
    else { const k = o.k === 'gem' ? gemK(o) : o.k, C = { red: ['#ff2f55', '#ffd0d8', '#7a0820'], blue: ['#2f9dff', '#d8f2ff', '#08306a'], heart: ['#ff5f8a', '#ffe0ea', '#7a1034'], fishy: ['#2fc89a', '#dcfff2', '#06483a'] }[k]; glow(0, 0, 62, C[0], .85); ctx.lineWidth = 4; ctx.strokeStyle = '#ffe2a0'; ctx.fillStyle = C[2]; ctx.beginPath(); ctx.arc(0, 0, 25, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = C[0]; ctx.strokeStyle = C[1]; ctx.lineWidth = 2; ctx.beginPath(); if (k === 'heart') { ctx.moveTo(0, 14); ctx.bezierCurveTo(-24, -4, -10, -19, 0, -7); ctx.bezierCurveTo(10, -19, 24, -4, 0, 14); } else if (k === 'fishy') { ctx.ellipse(0, -2, 7, 13, 0, 0, 7); ctx.moveTo(0, 8); ctx.lineTo(-8, 17); ctx.lineTo(8, 17); ctx.closePath(); } else if (k === 'red') { ctx.arc(0, 0, 15, .5, TAU - .5); ctx.quadraticCurveTo(-7, 0, 15 * cos(.5), 15 * sin(.5)); } else { ctx.moveTo(0, -16); ctx.lineTo(7, 0); ctx.lineTo(0, 16); ctx.lineTo(-7, 0); ctx.closePath(); } ctx.fill(); ctx.stroke(); } ctx.restore();
  }
  function mine() {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const m of S.my) {
      if (m.k === 'c') { ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(m.a); ctx.scale(m.s, m.s); ctx.fillStyle = 'rgba(255,60,90,.55)'; ctx.beginPath(); ctx.arc(0, 8, 15, PI * 1.08, PI * 1.92); ctx.quadraticCurveTo(0, -4, -14, 4); ctx.fill(); ctx.fillStyle = 'rgba(255,225,225,.8)'; ctx.beginPath(); ctx.arc(0, 7, 11, PI * 1.12, PI * 1.88); ctx.quadraticCurveTo(0, -2, -10, 3); ctx.fill(); ctx.restore(); }
      else if (m.k === 'l') { const g = ctx.createLinearGradient(0, m.y - 74, 0, m.y + 74); g.addColorStop(0, 'rgba(120,210,255,0)'); g.addColorStop(.3, 'rgba(90,190,255,.5)'); g.addColorStop(1, 'rgba(60,120,255,0)'); ctx.fillStyle = g; ctx.fillRect(m.x - m.w / 2, m.y - 74, m.w, 148); ctx.fillStyle = 'rgba(235,250,255,.75)'; ctx.fillRect(m.x - m.w * .17, m.y - 60, m.w * .34, 110); }
      else { ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(atan2(m.vy, m.vx) + PI / 2); ctx.fillStyle = '#7dffd2'; ctx.beginPath(); ctx.ellipse(0, 0, 4.5, 11, 0, 0, 7); ctx.moveTo(0, 8); ctx.lineTo(-6, 17); ctx.lineTo(6, 17); ctx.fill(); ctx.restore(); glow(m.x, m.y, 18, '#39e0a8', .5); }
    } ctx.restore();
  }
  function drawBoss(b) {
    const a = b.dead ? clamp(b.dead / 1.2, 0, 1) : 1, jx = b.dead ? rnd(-5, 5) : 0; ctx.globalAlpha = a;
    if (b.k === 'ship') { glow(b.x, b.y, 330, '#3affb0', .16 * a); img('ship', b.x + jx, b.y, 560, sin(b.a * .8) * .02, b.fl); for (const q of b.parts) { const [x, y] = gun(b, q); if (q.hp > 0) { ctx.fillStyle = '#20140c'; ctx.beginPath(); ctx.arc(x, y, 25, 0, 7); ctx.fill(); ctx.strokeStyle = q.fl > 0 ? '#fff' : '#d49a4a'; ctx.lineWidth = 5; ctx.stroke(); const r = aim(x, y); ctx.save(); ctx.translate(x, y); ctx.rotate(r); const g = ctx.createLinearGradient(0, -9, 0, 9); g.addColorStop(0, '#f0c070'); g.addColorStop(.5, '#a8692a'); g.addColorStop(1, '#4a2a10'); ctx.fillStyle = g; ctx.strokeStyle = '#1c0f06'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(-12, -10, 48, 20, 6); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#120803'; ctx.fillRect(31, -7, 6, 14); ctx.restore(); } else if (random() < .25) S.fx.push({ k: 'b', x, y, vx: rnd(-10, 10), vy: -60, t: .8, T: 1, r: rnd(3, 8) }); } }
    else if (b.k === 'queen') { const i = IMG.rd_queen, pu = 1 + .025 * sin(b.a * 3); glow(b.x, b.y, 300, '#ff2a50', .22 * a); img('queen', b.x + jx, b.y, i ? 440 * i.height / i.width * pu : 320, sin(b.a * .8) * .04, b.fl, 1 + .02 * sin(b.a * 2.2)); glow(b.x, b.y, 80 + 14 * sin(b.a * 5), '#ff3a50', .5 * a);
      for (const q of b.parts) { const [x, y] = gun(b, q); if (q.hp <= 0) { if (random() < .2) S.fx.push({ k: 'b', x, y, vx: rnd(-10, 10), vy: -60, t: .7, T: 1, r: rnd(3, 7) }); continue; } ctx.globalAlpha = a; ctx.strokeStyle = `rgba(255,70,100,${.35 + .2 * sin(b.a * 6 + q.i)})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(x, y); ctx.stroke(); glow(x, y, 66, '#ff3a60', .5 * a); img('pod', x, y, 96 * (1 + .06 * sin(b.a * 5 + q.i)), sin(b.a + q.i) * .1, q.fl); } }
    else {
      for (const q of b.parts) if (q.hp > 0 || b.dead) { if (q.hp <= 0) continue; const c = claw(b, q); if (q.w) { const g = ctx.createLinearGradient(q.tx - 66, 0, q.tx + 66, 0); g.addColorStop(0, 'rgba(255,40,30,0)'); g.addColorStop(.5, `rgba(255,60,40,${.16 + .24 * q.w + .08 * sin(b.a * 40)})`); g.addColorStop(1, 'rgba(255,40,30,0)'); ctx.fillStyle = g; ctx.fillRect(q.tx - 66, 0, 132, VH); } const px = b.x + q.s * 122, py = b.y + 118, H = 226, tx = c.x + sin(c.r) * H * .4, ty = c.y - cos(c.r) * H * .4, d = hypot(tx - px, ty - py), i = IMG.rd_claw, n = ceil(d / 34), ar = atan2(ty - py, tx - px) - PI / 2; if (i) for (let j = 0; j < n; j++) { const u = (j + .5) / n; ctx.save(); ctx.translate(mix(px, tx, u), mix(py, ty, u)); ctx.rotate(ar); ctx.drawImage(i, i.width * .16, i.height * .02, i.width * .5, i.height * .17, -31, -24, 62, 48); ctx.restore(); } img('claw', c.x, c.y, H, c.r, q.fl, q.s); }
      ctx.globalAlpha = a; glow(b.x, b.y, 420, '#ff7a20', .12 + .08 * sin(b.a * 3)); const i = IMG.rd_crab; img('crab', b.x + jx, b.y + sin(b.a * 1.6) * 5, i ? 630 * i.height / i.width : 360, sin(b.a * .9) * .018, b.fl, 1 + .008 * sin(b.a * 3.2)); glow(b.x, b.y, 90 + 16 * sin(b.a * 5), b.p > 1 ? '#ff3a20' : '#ffb040', .55 * a);
      if (b.bm) { const y0 = b.y + 30, len = 900; ctx.save(); ctx.translate(b.x, y0); ctx.rotate(-b.ba); if (b.bm.w) { ctx.strokeStyle = `rgba(255,90,60,${.35 + .4 * b.bm.w})`; ctx.lineWidth = 3 + 5 * b.bm.w; ctx.setLineDash([22, 14]); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, len); ctx.stroke(); } else { const w = 100 * b.bm.on * (1 + .06 * sin(b.a * 50)); for (const [k, c] of [[1.5, 'rgba(255,60,20,.4)'], [1, 'rgba(255,140,40,.8)'], [.5, '#fff4d0']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-w * k * .32, 0); ctx.lineTo(-w * k / 2, 90); ctx.lineTo(-w * k / 2, len); ctx.lineTo(w * k / 2, len); ctx.lineTo(w * k / 2, 90); ctx.lineTo(w * k * .32, 0); ctx.fill(); } } ctx.restore(); }
    } ctx.globalAlpha = 1;
  }
  function draw() {
    if (!S) return; const s = S, k = shakeK(), sx = rnd(-1, 1) * s.shake * k, sy = rnd(-1, 1) * s.shake * k; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#04121a'; ctx.fillRect(0, 0, VW, VH); const wh = s.wh, mo = wh && (wh.ph === 'mouth' || wh.ph === 'gulp'); if (mo) throat(wh); else if (s.gut) gutBg(); else { back2('rd_bg1', 1 - s.bg); back2('rd_bg2', s.bg); ctx.fillStyle = `rgba(2,12,20,${.4 + .02 * s.bg})`; ctx.fillRect(0, 0, VW, VH); }
    ctx.save(); ctx.translate(sx, sy); ctx.fillStyle = '#bfeaff'; for (let i = 0; i < 34; i++) { const v = 1.2 + i % 5 * .5, y = (i * 137 + s.scr * v) % (VH + 40) - 20, x = (i * 271) % VW + sin(s.t + i) * 12; ctx.globalAlpha = .1 + i % 4 * .05; ctx.beginPath(); ctx.arc(x, y, 1.4 + i % 3, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
    if (wh?.ph === 'come') { const u = ease(wh.t / 3.4), h = mix(760, 1900, u * u); ctx.globalAlpha = min(1, wh.t * 2); swim('whale', 640, mix(-470, -330, u), h, s.t * 2.4, 34, 1); ctx.globalAlpha = 1; glow(640, 330, 500 * u, '#ff2a40', .1 * u); }
    if (wh?.ph === 'out' && !s.gut) swim('whale2', 270, mix(1150, -760, clamp((wh.t - 1.7) / 4.6, 0, 1)), 1000, s.t * 2.6, 40, 1, PI);
    if (s.boss) drawBoss(s.boss);
    for (const f of s.foes) { if (f.wait && f.t < f.wait) continue; if (f.warn) { ctx.fillStyle = `rgba(255,50,40,${.1 + .22 * f.warn})`; ctx.fillRect(f.x - 24, f.y, 48, VH); } if (f.k === 'jelly') { const q = sin(f.t * 3); glow(f.x, f.y, 100, '#5affe0', .3); img('e3', f.x, f.y, f.h * (1 - .07 * q), sin(f.a) * .1, f.fl, 1 + .1 * q); } else if (f.k === 'boat') { glow(f.x, f.y, 100, '#4affb0', .18); img('e5', f.x, f.y, f.h, sin(f.a * 1.6) * .05, f.fl); } else if (f.k === 'manta') img('e2', f.x, f.y, f.h, f.rot, f.fl, 1 - .13 * max(0, sin(f.a * 3.4))); else if (f.k === 'cell') { const q = sin(f.a * 4); glow(f.x, f.y, 90, '#7affc0', .25); img('e7', f.x, f.y, f.h * (1 - .06 * q), sin(f.a) * .15, f.fl, 1 + .08 * q); } else if (f.k === 'barn' || f.k === 'chest') img('e' + f.i, f.x, f.y, f.h * (1 + .04 * sin(f.a * 5)), f.rot, f.fl); else if (f.k === 'pod') { glow(f.x, f.y, 130, '#ff2a50', .5 + .2 * sin(f.a * 6)); img('pod', f.x, f.y, f.h * (1 + .05 * sin(f.a * 6)), sin(f.a) * .06, f.fl); } else swim('e' + f.i, f.x, f.y, f.h, f.a * (f.k === 'fish' ? 15 : 9), f.h * .13, 1, f.rot, f.fl); }
    if (mo) jaws(wh); for (const o of s.it) item(o); mine();
    // 紅與虎鯨：轉向時整隻微微側傾，只有尾巴會擺
    if (G.mode !== 'over') { const bl = s.inv > 0 && s.ult <= 0 && !s.end && s.intro <= 0 && sin(s.t * 34) > .2; glow(s.x, s.y, 120, s.w === 'red' ? '#ff4a6a' : '#5ac0ff', .2); if (s.en >= 100) glow(s.x, s.y, 150, '#ff3a5a', .3 + .15 * sin(s.t * 7)); ctx.globalAlpha = bl ? .45 : 1; swim('pl', s.x, s.y + 14, 226, s.t * (7 + abs(s.vy) * .006), 20, 0, s.vx * .00034, 0, 1 - abs(s.vx) * .00026, .62); ctx.globalAlpha = 1;
      if (!s.end) { const r = keys.s || isTouch() ? 8 : 6; glow(s.x, s.y, 22, '#ffffff', .8); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#ff2448'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, 7); ctx.fill(); ctx.stroke(); if (keys.s) { ctx.strokeStyle = '#ffffff70'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(s.x, s.y, GRAZE, 0, 7); ctx.stroke(); } } }
    if (s.ult > 0) { const u = 1 - s.ult / 1.7; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = 26 * (1 - u); for (let i = 0; i < 4; i++) { const r = (u * 1.5 - i * .14) * 900; if (r > 0) { ctx.strokeStyle = `rgba(${i % 2 ? '255,110,140' : '130,215,255'},${(1 - u) * .7})`; ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, 7); ctx.stroke(); } } ctx.restore(); ctx.globalAlpha = .8 * min(1, u * 6, (1 - u) * 5); for (const [x, d] of [[330, .12], [950, .2], [640, 0]]) swim('pl', x, mix(1050, -420, clamp((u - d) * 1.35, 0, 1)), 560, s.t * 12 + d * 9, 46, 0, 0, 1, 1, .62); ctx.globalAlpha = 1; }
    if (s.tide) acid();
    if (wh?.ph === 'out' && s.gut) { const u = min(1, wh.t / 1.2); ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const x = 665 + (i - 4) * 62 + sin(s.t * 9 + i) * 14, g = ctx.createLinearGradient(x - 60, 0, x + 60, 0); g.addColorStop(0, 'rgba(120,210,255,0)'); g.addColorStop(.5, `rgba(190,235,255,${.34 * u})`); g.addColorStop(1, 'rgba(120,210,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - 60, VH * (1 - u * 1.2), 120, VH * 1.4); } ctx.restore(); }
    for (const b of s.bul) { const q = SH[b.k], z = min(1, b.t * 9 + .3); if (b.k === 'n') { ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a - PI / 2); ctx.drawImage(q.c, -q.w / 2 * z, -q.h / 2 * z, q.w * z, q.h * z); ctx.restore(); } else ctx.drawImage(q.c, b.x - q.w / 2 * z, b.y - q.h / 2 * z, q.w * z, q.h * z); }
    for (const f of s.fx) { const u = f.t / f.T; if (f.k === 's') { ctx.globalAlpha = min(1, u * 1.6); ctx.fillStyle = f.c; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * u + .5, 0, 7); ctx.fill(); } else if (f.k === 'b') { ctx.globalAlpha = min(.55, u); ctx.strokeStyle = '#d8f6ff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7); ctx.stroke(); } else if (f.k === 'boom') { const r = f.r * (1.25 - u * .8); glow(f.x, f.y, r * 1.9, '#ff8a3a', u); ctx.globalAlpha = u; ctx.strokeStyle = '#ffe9c0'; ctx.lineWidth = 9 * u; ctx.beginPath(); ctx.arc(f.x, f.y, r, 0, 7); ctx.stroke(); ctx.fillStyle = '#fff6dc'; ctx.globalAlpha = u * u * .8; ctx.beginPath(); ctx.arc(f.x, f.y, r * .5 * u, 0, 7); ctx.fill(); } else { ctx.globalAlpha = min(1, u * 2); drawText(ctx, f.s, f.x, f.y, { z: f.z, w: 700, col: f.c, align: 'center', line: 4 }); } } ctx.globalAlpha = 1;
    ctx.restore(); if (wh?.k > 0) { ctx.fillStyle = `rgba(6,0,4,${wh.k})`; ctx.fillRect(0, 0, VW, VH); } if (wh?.wh > 0) { ctx.fillStyle = `rgba(235,250,255,${wh.wh})`; ctx.fillRect(0, 0, VW, VH); } hud();
  }
  function hud() {
    const s = S; vitals(ctx, { x: 14, y: 12, w: 250 + s.max * 1.1, hp: s.hp, max: s.max, trail: trail(s), en: s.en, name: CHARS[hero()].n, num: 1, img: face(hero()), t: s.t }); if (s.en >= 100 && !isTouch()) drawText(ctx, '空白鍵　鯨歌', 104, 108, { z: 18, w: 700, col: '#cfeaff', line: 4 });
    drawText(ctx, `分數 ${s.score}`, VW - 24, 38, { z: 22, w: 900, align: 'right', line: 4 }); drawText(ctx, `最高 ${max(best(), s.score)}`, VW - 24, 64, { z: 17, align: 'right', col: '#ffd9c9', line: 4 }); if (s.combo > 4) drawText(ctx, `連擊 ${s.combo}　x${1 + min(4, floor(s.combo / 20))}`, VW - 24, 92, { z: 18, w: 700, align: 'right', col: '#ffe29a', line: 4 });
    const y = VH - 26; drawText(ctx, `${s.w === 'red' ? '月刃' : '鯨歌光束'} ${LV[s.lv]}${s.mis ? `　魚雷 ${LV[s.mis]}` : ''}`, 24, y, { z: 19, w: 700, col: s.w === 'red' ? '#ffb8c2' : '#bfe6ff', line: 4 });
    const b = s.boss; if (b && !b.dead && b.t > 1) { const n = live(b).length; bossBar(ctx, isTouch() ? 880 : 690, 60, isTouch() ? 370 : 470, b.n, b.hp / b.mx, trail(b), n / b.parts.length, !n); }
    if (s.msg && G.mode === 'raid') { const m = s.msg, a = min(1, m.t * 2, (m.T - m.t) * 5); ctx.globalAlpha = a; if (m.w) { ctx.fillStyle = `rgba(120,0,16,${.34 + .14 * sin(s.t * 12)})`; ctx.fillRect(0, 252, VW, 132); } title(ctx, m.n, 640, 326, 48, m.s); ctx.globalAlpha = 1; }
    if (s.hit > 0) { const g = ctx.createRadialGradient(640, 360, 260, 640, 360, 760); g.addColorStop(0, '#ff002000'); g.addColorStop(1, `rgba(255,20,50,${s.hit})`); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH); } cv.style.cursor = G.mode === 'raid' ? 'none' : '';
  }
  return { begin, step, draw, key, keys, ult, get S() { return S; }, release() { for (const k in keys) keys[k] = 0; drag = null; },
    get HELP() { return isTouch() ? '手指在畫面上拖曳，虎鯨跟著動，會自動射擊<br>真正會被打中的，只有中間那顆亮點<br>寶石的顏色會變：紅色＝月刃，藍色＝鯨歌光束<br>能量滿了按「鯨歌」，清掉所有子彈' : '方向鍵或 WASD 移動，按住 Shift 慢慢閃，會自動射擊<br>真正會被打中的，只有中間那顆亮點<br>寶石的顏色會變：紅色＝月刃，藍色＝鯨歌光束<br>能量滿了按空白鍵，鯨歌會清掉所有子彈'; } };
}
