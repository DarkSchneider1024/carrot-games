// 紅・惡魔來襲的廣場 —— 哥德風橫向探索動作關卡（劇情與演出取自同名 MV）
import { Rig, mix } from './rig.js';
import { CLIPS as CL0, clipPose, LOCO } from './moves.js';
import { whirl } from './whirl.js';
import { handstand, standing } from './handstand.js';
import { stride, solve, drawLeg } from './walk.js';
import { ROOMS } from './level.js';
import { createPvp, CHARS, HELP, FIVE } from './pvp.js';
import { loadFoes } from './foes.js';
import { ink } from './ink.js';
import { OUT, HEROES, MOVES, NAMES, SHORT, tip, loadOutfits, outfitRig, weakText, drawShot } from './outfit.js';
import { vitals, bossBar, keycap, gem, hint, drawText, title as bigTitle } from './hud.js';

const VW = 1280, VH = 720, HS = .088, HIPY = 1222 * HS, GRAV = 2100;
const $ = id => document.getElementById(id), cv = $('cv'), ctx = cv.getContext('2d'), vd = $('vd'), ui = $('ui'), skip = $('skip');
const DPR = Math.min(1.5, Math.max(1, (window.devicePixelRatio || 1) * Math.min(innerWidth, innerHeight * 16 / 9) / VW));
cv.width = VW * DPR | 0; cv.height = VH * DPR | 0;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a), lerp = (a, b, t) => a + (b - a) * t;
const hitBox = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];

// ---------- 素材 ----------
const IMG = {}, V = '?v=' + (window.HONG_V || 1); let META;
const load = (k, u) => new Promise(r => { const i = new Image(); i.onload = () => { IMG[k] = i; r(); }; i.onerror = () => r(); i.src = u; });
async function loadAll() {
  META = await (await fetch('art/meta.json' + V)).json();
  const n = [...Object.keys(META.rig).map(k => 'h_' + k), ...(META.fist || []), ...(META.flow ? ['h_flow'] : []), ...(META.look ? ['h_look'] : []), ...(META.whirl ? ['fx_whirl'] : []), ...(META.hs ? ['fx_spin', ...Object.keys(META.hs).map(k => 'hs_' + k)] : []), ...(META.split_f ? ['h_split_f', 'h_split_b'] : []), ...Object.entries(META.view || {}).flatMap(([v, o]) => Object.keys(o).map(n => `v_${v}_${n}`)), 'bg_plaza', 'bg_hall', 'bg_tower', 'bg_throne', 'fx_impact', 'fx_slash', 'fx_petal', ...Object.keys(META.spr), ...(META.walk ? ['s_top', 's_leg_far', 's_leg_near', ...(META.walk.knight ? ['k_top', 'k_leg_f', 'k_leg_b'] : [])] : []), ...Object.keys(META.knight || {}).filter(k => k !== 'pivot')];
  await Promise.all(['HongSans', 'HongTitle', 'HongSans2', 'HongTitle2'].map(f => document.fonts.load(`20px ${f}`, '紅').catch(() => {})));
  await Promise.all([...n.map(k => load(k, `art/${k}.webp${V}`)), loadFoes(load, V), loadOutfits(load, V)]); if (IMG.fx_whirl) Object.assign(IMG.fx_whirl, { ratio: META.whirl[0], cx: .5, cy: .5 });
}

// ---------- 聲音：MV 配樂＋合成音效 ----------
const Snd = {
  ac: null, cur: null, tr: {},
  init() { if (this.ac) return; try { this.ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
    const b = this.noise = this.ac.createBuffer(1, this.ac.sampleRate, this.ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.out = this.ac.createGain(); this.out.gain.value = .5; this.out.connect(this.ac.destination); },
  music(n) { if (this.cur === n) return; if (this.tr[this.cur]) this.tr[this.cur].pause(); this.cur = n; if (!n) return;
    const a = this.tr[n] ||= Object.assign(new Audio(`media/${n}.mp3${V}`), { loop: n !== 'ending', volume: .55 }); a.currentTime = 0; a.play().catch(() => {}); },
  pause(p) { const a = this.tr[this.cur]; if (a) p ? a.pause() : a.play().catch(() => {}); },
  tone(f0, f1, t, v = .3, type = 'sine', at = 0) { const c = this.ac; if (!c) return; const o = c.createOscillator(), g = c.createGain(), n = c.currentTime + at; o.type = type; o.frequency.setValueAtTime(f0, n); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), n + t); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + t); o.connect(g).connect(this.out); o.start(n); o.stop(n + t); },
  hiss(f0, f1, t, v = .3) { const c = this.ac; if (!c) return; const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), n = c.currentTime; s.buffer = this.noise; f.type = 'bandpass'; f.Q.value = 1.1; f.frequency.setValueAtTime(f0, n); f.frequency.exponentialRampToValueAtTime(f1, n + t); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + t); s.connect(f).connect(g).connect(this.out); s.start(n, Math.random() * .3, t); },
  fx(n) { ({ swing: () => this.hiss(700, 2600, .16, .35), hit: () => { this.tone(190, 45, .16, .7); this.hiss(2400, 500, .12, .6); }, big: () => { this.tone(120, 28, .5, .9); this.hiss(1500, 120, .45, .8); },
    jump: () => this.hiss(400, 900, .1, .15), dash: () => this.hiss(1800, 500, .2, .3), hurt: () => this.tone(320, 110, .22, .35, 'sawtooth'), parry: () => { this.tone(1500, 900, .12, .3, 'square'); this.tone(2300, 1500, .22, .22, 'triangle'); this.hiss(5000, 1800, .1, .5); }, pick: () => { this.tone(880, 890, .15, .2); this.tone(1320, 1330, .25, .2, 'sine', .08); },
    break: () => { this.hiss(3000, 700, .25, .5); this.tone(260, 60, .2, .4, 'triangle'); }, bell: () => [1, 2.02, 2.76, 5.4].forEach((m, i) => this.tone(196 * m, 195 * m, 3.4 / (1 + i * .5), .42 / (1 + i))), warn: () => this.tone(520, 500, .14, .22, 'square') }[n] || (() => {}))(); },
};

// ---------- 輸入 ----------
const keys = {}, press = {}, KEY = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', Space: 'jump', KeyK: 'jump', KeyX: 'jump', KeyJ: 'atk', KeyZ: 'atk', KeyL: 'dash', ShiftLeft: 'dash', ShiftRight: 'dash', KeyC: 'dash', KeyU: 'storm', KeyV: 'storm', KeyI: 'mill', KeyB: 'mill', KeyH: 'hyaku', KeyN: 'hyaku', KeyO: 'ult', KeyQ: 'ult', KeyE: 'check', KeyF: 'check', Escape: 'pause', KeyP: 'pause' };
const setKey = (k, d) => { if (d && !keys[k]) press[k] = .14; keys[k] = d; };
addEventListener('keydown', e => { const k = KEY[e.code]; if (video.on && !e.repeat && ['Escape', 'Enter', 'Space'].includes(e.code)) { e.preventDefault(); video.end(); return; } if (G.mode === 'pvp') { if (k === 'pause' && !['KeyP'].includes(e.code)) { if (!e.repeat) pause(); } else if (pvp.key(e.code, true) || k) e.preventDefault(); return; }
  if (!k || G.mode !== 'play') return; e.preventDefault(); if (k === 'pause') { if (!e.repeat) pause(); } else if (!e.repeat) setKey(k, true); });
addEventListener('keyup', e => { const k = KEY[e.code]; if (pvp) pvp.key(e.code, false); if (k) setKey(k, false); });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; pvp?.release(); if (['play', 'pvp'].includes(G.mode) && !G.test) pause(); });
if (matchMedia('(pointer:coarse)').matches) $('stage').classList.add('touch');
document.querySelectorAll('#touch b').forEach(b => { const s = d => e => { e.preventDefault(); b.classList.toggle('on', d); G.mode === 'pvp' ? pvp.touch(b.dataset.k, d) : setKey(b.dataset.k, d); if (d && b.setPointerCapture) try { b.setPointerCapture(e.pointerId); } catch {} }; b.onpointerdown = s(true); b.onpointerup = b.onpointercancel = s(false); });
const take = k => press[k] > 0 && ((press[k] = 0), true);

// ---------- MV 片段演出 ----------
const video = { on: false, cb: null,
  play(name, cb, sound) { this.on = true; this.cb = cb; vd.muted = !sound; vd.src = `media/${name}.mp4${V}`; vd.style.display = 'block'; skip.style.display = 'block'; const p = vd.play(); if (p) p.catch(() => { vd.muted = true; vd.play().catch(() => this.end()); }); },
  end() { if (!this.on) return; this.on = false; vd.pause(); vd.style.display = skip.style.display = 'none'; const c = this.cb; this.cb = null; c && c(); } };
vd.onended = () => video.end(); vd.onerror = () => video.on && video.end(); skip.onclick = () => video.end();
const seq = (list, cb) => list.length ? video.play(list[0], () => seq(list.slice(1), cb)) : cb();

// ---------- 遊戲狀態 ----------
const store = { get() { try { return JSON.parse(localStorage.getItem('hong-plaza') || 'null'); } catch { return null; } }, set(v) { try { localStorage.setItem('hong-plaza', JSON.stringify(v)); } catch {} } };
const G = window.GAME = { mode: 'load', t: 0, flags: {}, cam: { x: 0, y: 0 }, shake: 0, stop: 0, slow: 0, fx: [], parts: [], shots: [], drops: [], foes: [], items: [], texts: [], boss: null, step, keys, press, setKey };
let rig, P, R, pvp, hero = 'hong', CLIPS = CL0, hrig = null;
// 換裝：故事模式與紅學姐大戰5男共用；觸控按鈕的字跟著換
const TB = Object.fromEntries([...document.querySelectorAll('#touch b')].map(b => [b.dataset.k, b.textContent]));
G.labels = h => document.querySelectorAll('#touch b').forEach(b => { const k = b.dataset.k; b.textContent = h !== 'hong' ? SHORT[h]?.[k] || NAMES[h]?.[k] || TB[k] : TB[k]; });
function setHero(h, keep) { hero = G.hero = HEROES[h] ? h : 'hong'; CLIPS = MOVES[hero] || CL0; hrig = OUT.includes(hero) ? outfitRig(hero, 0, IMG) : null; G.labels(hero); if (keep) try { localStorage.setItem('hong-plaza-hero', hero); } catch {} }
const fresh = () => ({ x: 160, y: 600, vx: 0, vy: 0, dir: 1, hp: 100, max: 100, en: 40, ground: true, jumps: 0, act: null, at: 0, combo: 0, lock: 0, inv: 0, dash: 0, dcd: 0, coy: 0, ph: 0, pose: LOCO.idle(0), ghosts: [], hurt: 0, dead: 0, flash: 0 });

function enter(id, at, dir = 1) {
  const D = ROOMS[id]; R = { id, ...D, S: D.S.filter(s => !(s[4] === 'wall' && G.flags.wall)), P: D.P.map(p => ({ x: p[0], y: p[1], w: p[2], bx: p[0], by: p[1], ax: p[3] || 0, ay: p[4] || 0, T: p[5] || 0 })), t: 0 };
  G.room = R; P.x = at[0]; P.y = at[1]; P.dir = dir; P.vx = P.vy = 0; P.act = null; P.dash = 0; P.on = null;
  G.fx = []; G.shots = []; G.drops = []; G.texts = []; G.boss = null;
  G.foes = D.foes.map(f => spawn(...f));
  G.items = D.items.filter(i => !G.flags[id + i[0] + i[1]] && !(i[0] === 'relic' && G.flags.relic)).map(i => ({ k: i[0], x: i[1], y: i[2], v: i[3], t: rnd(0, 6) }));
  G.fade = 1; G.title = 3.2; cam(1, true); Snd.music(D.boss && !G.bossSeen ? null : D.music);
  if (D.boss) { G.boss = makeBoss(); if (!G.bossSeen) { G.bossSeen = 1; G.mode = 'cut'; seq(['eye'], () => { G.mode = 'play'; Snd.music('boss'); G.boss.wait = 1.6; }); } }
}
function save(x, y) { G.cp = { room: R.id, x, y, flags: { ...G.flags }, max: P.max }; store.set(G.cp); }
function start(cp) {
  P = G.P = fresh(); G.flags = cp ? { ...cp.flags } : {}; G.bossSeen = 0; for (const k in press) press[k] = 0; for (const k in keys) keys[k] = false;
  if (cp) { P.max = cp.max || 100; P.hp = P.max; }
  G.cp = cp || { room: 'plaza', x: 160, y: 600, flags: {}, max: 100 }; ui.className = 'hide'; G.mode = 'play'; G.labels(hero); hrig?.res(.185); enter(G.cp.room, [G.cp.x, G.cp.y]);
}

// ---------- 敵人 ----------
const FOE = { soldier: { hp: 34, w: 40, h: 160, dh: 175, dmg: 14 }, bat: { hp: 12, w: 50, h: 60, dh: 100, dmg: 9 }, wraith: { hp: 26, w: 46, h: 130, dh: 160, dmg: 11 } };
const spawn = (k, x, y) => ({ k, ...FOE[k], x, y, hx: x, hy: y, vx: 0, vy: 0, dir: -1, st: 'idle', t: rnd(0, 1.5), a: rnd(0, 6), flash: 0, mx: FOE[k].hp });
const foeBox = f => f.k === 'boss' ? bossBox(f) : f.k === 'soldier' ? [f.x - f.w / 2, f.y - f.h, f.x + f.w / 2, f.y] : [f.x - f.w / 2, f.y - f.h / 2, f.x + f.w / 2, f.y + f.h / 2];
const plBox = () => [P.x - 20, P.y - (P.crouch || P.dash > 0 ? 105 : 160), P.x + 20, P.y];
function updFoe(f, dt) {
  f.t -= dt; f.a += dt; f.flash = Math.max(0, f.flash - dt); const dx = P.x - f.x, dy = P.y - 90 - f.y, near = Math.abs(dx) < 420 && Math.abs(P.y - f.y) < 260;
  if (f.k === 'soldier') {
    f.vy += GRAV * dt; const spd = 62;
    if (f.st === 'stun') { f.vx *= Math.pow(.02, dt); if (f.t <= 0) { f.st = 'idle'; f.t = .2; } }
    else if (f.st === 'wind') { f.vx = 0; if (f.t <= 0) { f.st = 'thrust'; f.t = .26; f.vx = f.dir * 520; f.did = 0; Snd.fx('swing'); } }
    else if (f.st === 'thrust') { if (!f.did && hitBox([f.x + (f.dir > 0 ? 10 : -120), f.y - 120, f.x + (f.dir > 0 ? 120 : -10), f.y - 60], plBox())) f.did = hurt(f.dmg, f.dir); if (f.t <= 0) { f.st = 'rest'; f.t = .75; } }
    else if (f.st === 'rest') { f.vx *= Math.pow(.01, dt); if (f.t <= 0) f.st = 'idle'; }
    else if (near) { f.dir = Math.sign(dx) || 1; f.vx = Math.abs(dx) > 150 ? f.dir * spd * 1.5 : 0; if (Math.abs(dx) < 190 && Math.abs(P.y - f.y) < 90 && f.t <= 0) { f.st = 'wind'; f.t = .48; Snd.fx('warn'); } }
    else { f.vx = f.dir * spd * .6; if (Math.abs(f.x - f.hx) > 110) f.dir = Math.sign(f.hx - f.x); }
    const nx = f.x + f.vx * dt, foot = floorAt(nx + Math.sign(f.vx) * 24, f.y); if (f.vx && f.ground && !foot) { f.vx = 0; if (!near) f.dir *= -1; } else if (!solidAt(nx + Math.sign(f.vx) * 22, f.y - 40)) f.x = nx; else if (!near) f.dir *= -1;
    f.y += f.vy * dt; f.ground = false; const fl = floorAt(f.x, f.y, f.vy * dt + 4); if (fl !== null && f.vy >= 0) { f.y = fl; f.vy = 0; f.ground = true; }
    if (f.y > R.h + 200) f.hp = 0;
  } else if (f.k === 'bat') {
    if (f.st === 'stun') { f.x += f.vx * dt; f.y += f.vy * dt; if (f.t <= 0) f.st = 'idle'; }
    else if (f.st === 'dive') { f.x += f.vx * dt; f.y += f.vy * dt; f.vy -= 620 * dt; if (f.t <= 0) { f.st = 'idle'; f.t = rnd(1, 1.8); } }
    else { const tx = near ? P.x - Math.sign(dx) * 190 : f.hx; f.x += clamp(tx - f.x, -1, 1) * 80 * dt; f.y = lerp(f.y, (near ? Math.min(P.y - 230, f.hy + 60) : f.hy) + Math.sin(f.a * 3) * 18, 2 * dt); f.dir = Math.sign(dx) || 1; if (near && f.t <= 0) { f.st = 'dive'; f.t = .85; f.vx = clamp(dx * 1.5, -400, 400); f.vy = clamp(dy * 1.5 + 260, 100, 520); } }
  } else {
    if (f.st === 'stun') { f.x += f.vx * dt; f.vx *= .92; if (f.t <= 0) { f.st = 'idle'; f.t = 1; } }
    else { f.dir = Math.sign(dx) || 1; f.y = f.hy + Math.sin(f.a * 1.6) * 26; f.x = lerp(f.x, near ? f.hx + clamp(dx * .3, -80, 80) : f.hx, dt); if (Math.hypot(dx, dy) < 620 && f.t <= 0) { f.t = 2.5; const l = Math.hypot(dx, dy) || 1; G.shots.push({ foe: 1, k: 'orb', x: f.x + f.dir * 40, y: f.y, vx: dx / l * 250, vy: dy / l * 250, r: 15, t: 3.4, dmg: f.dmg }); Snd.fx('warn'); } }
  }
  if (f.st !== 'stun' && f.st !== 'thrust' && hitBox(foeBox(f), plBox())) hurt(f.dmg * .7, Math.sign(dx) || 1);
}
function hitFoe(f, dmg, dir, launch) {
  f.hp -= dmg; f.flash = .12; const b = foeBox(f); burst(f.x, (b[1] + b[3]) / 2, dmg); text(f.x, b[1] - 8, Math.round(dmg), '#ffd9a8');
  if (f !== G.boss) { f.st = 'stun'; f.t = .34; f.vx = dir * (f.k === 'soldier' ? 190 : 260); if (launch) f.vy = -430; else if (f.k === 'bat') f.vy = -60; }
  if (f.hp <= 0 && f !== G.boss) { f.dead = 1; Snd.fx('break'); G.fx.push({ k: 'impact', x: f.x, y: (b[1] + b[3]) / 2, s: 300, t: 0, T: .5 }); for (let i = 0; i < 22; i++) ember(f.x + rnd(-30, 30), rnd(b[1], b[3])); if (Math.random() < .3) drop(f.x, b[1] + 30, Math.random() < .5 ? 'heart' : 'energy'); }
}

// ---------- 魔王：惡魔騎士 ----------
const makeBoss = () => ({ k: 'boss', x: 1500, y: 600, vx: 0, vy: 0, dir: -1, hp: 850, mx: 850, w: 120, h: 280, st: 'idle', t: 1, a: 0, arm: 0, tilt: 0, flash: 0, poise: 0, phase: 1, wait: 99, last: '' });
const bossBox = b => [b.x - b.w / 2, b.y - b.h, b.x + b.w / 2, b.y];
function updBoss(b, dt) {
  b.a += dt; b.flash = Math.max(0, b.flash - dt); if (b.wait > 0) { b.wait -= dt; return; } b.t -= dt;
  const dx = P.x - b.x, d = Math.abs(dx), fast = b.phase === 2 ? .76 : 1, arm = (to, k = 9) => b.arm = lerp(b.arm, to, 1 - Math.exp(-k * dt)); let tilt = 0;
  const strike = (x0, x1, y0, y1, dmg) => { if (!b.did && hitBox([b.x + (b.dir > 0 ? x0 : -x1), b.y - y1, b.x + (b.dir > 0 ? x1 : -x0), b.y - y0], plBox())) b.did = hurt(dmg, b.dir); };
  const go = (st, t) => { b.st = st; b.t = t; b.did = 0; };
  if (b.phase === 1 && b.hp < b.mx * .5) { b.phase = 2; b.poise = 0; G.shots = []; go('idle', 1.4); b.vx = 0; G.mode = 'cut'; seq(['phase2'], () => { G.mode = 'play'; G.shake = 20; Snd.fx('big'); P.inv = 1.2; for (const x of [-60, 60]) drop(P.x + x, 420, 'heart'); }); return; }
  if (b.st === 'idle') { b.dir = Math.sign(dx) || b.dir; arm(0, 5); b.vx = d > 230 ? b.dir * (b.phase === 2 ? 170 : 115) : 0; tilt = b.vx ? 4 : 0;
    if (b.t <= 0) { let o = d < 300 ? ['slash', 'slash', 'wave', 'leap'] : ['wave', 'charge', 'leap', 'charge']; if (b.phase === 2) o.push('rain'); o = o.filter(q => q !== b.last); const c = b.last = o[Math.random() * o.length | 0]; b.vx = 0; go(c + '1', { slash: .62, wave: .75, charge: .7, leap: .6, rain: .8 }[c] * fast); Snd.fx('warn'); } }
  else if (b.st === 'slash1') { arm(120); tilt = -8; if (b.t <= 0) { go('slash2', .2); b.vx = b.dir * 420; Snd.fx('swing'); G.fx.push({ k: 'slash', x: b.x + b.dir * 150, y: b.y - 130, s: 520, t: 0, T: .42, dir: b.dir, rot: 0 }); } }
  else if (b.st === 'slash2') { arm(-55, 26); tilt = 14; strike(0, 290, 0, 260, 20); if (b.t <= 0) { b.vx = 0; go('rest', b.phase === 2 && Math.random() < .55 ? .12 : .8); if (b.t < .2) { go('slash1', .38); } } }
  else if (b.st === 'wave1') { arm(135); tilt = -10; if (b.t <= 0) { go('wave2', .5); G.shake = 14; Snd.fx('big'); for (let i = 0; i < (b.phase === 2 ? 3 : 1); i++) G.shots.push({ foe: 1, k: 'quake', x: b.x + b.dir * 150, y: 600, vx: b.dir * (430 + i * 40), vy: 0, r: 34, t: 3, dmg: 16, wait: i * .42 }); } }
  else if (b.st === 'wave2') { arm(-40, 28); tilt = 12; if (b.t <= 0) go('rest', .7 * fast); }
  else if (b.st === 'charge1') { arm(60); tilt = -12; if (b.t <= 0) { go('charge2', .62); b.vx = b.dir * 900; Snd.fx('dash'); } }
  else if (b.st === 'charge2') { arm(-8, 20); tilt = 18; strike(0, 240, 20, 190, 22); if (b.t <= 0 || b.x < 130 || b.x > 1770) { b.vx = 0; go('rest', .95 * fast); } }
  else if (b.st === 'leap1') { arm(90); tilt = 6; if (b.t <= 0) { go('leap2', 2); b.vy = -1050; b.vx = clamp(dx, -620, 620) / 1.0; } }
  else if (b.st === 'leap2') { arm(130); if (b.y >= 600 && b.vy >= 0 && b.t < 1.9) { b.vx = 0; go('rest', 1.0 * fast); G.shake = 22; Snd.fx('big'); if (P.ground && d < 300) hurt(22, Math.sign(dx) || 1); G.fx.push({ k: 'impact', x: b.x, y: 580, s: 620, t: 0, T: .5 }); for (const s of [-1, 1]) G.shots.push({ foe: 1, k: 'quake', x: b.x + s * 120, y: 600, vx: s * 400, vy: 0, r: 34, t: 2.4, dmg: 14 }); } }
  else if (b.st === 'rain1') { arm(165); tilt = -4; if (b.t <= 0) { go('rest', 1.5); for (let i = 0; i < 9; i++) G.shots.push({ foe: 1, k: 'fire', x: clamp(P.x + (i - 4) * 175 + rnd(-40, 40), 60, 1840), y: -60, vx: 0, vy: 640, r: 22, t: 3, dmg: 14, wait: .55 + (i * 4 % 9) * .16, mark: 1 }); } }
  else if (b.st === 'stagger') { arm(-20, 6); tilt = 16; b.vx = 0; if (b.t <= 0) { b.poise = 0; go('idle', .3); } }
  else if (b.st === 'rest') { arm(-10, 6); b.vx *= .9; if (b.t <= 0) go('idle', rnd(.25, .8) * fast); }
  b.vy += GRAV * dt; b.y += b.vy * dt; if (b.y > 600) { b.y = 600; b.vy = 0; } b.x = clamp(b.x + b.vx * dt, 110, 1790); b.tilt = lerp(b.tilt, tilt, 1 - Math.exp(-8 * dt));
  if (b.st !== 'stagger' && hitBox([b.x - 40, b.y - 240, b.x + 40, b.y], plBox())) hurt(10, Math.sign(dx) || 1);
}
function hitBoss(b, dmg, dir) { if (b.dead || b.wait > 0) return; hitFoe(b, b.st === 'stagger' ? dmg * 1.4 : dmg, dir); if (b.st !== 'stagger') { b.poise += dmg; if (b.poise > 170 && !b.st.startsWith('leap')) { b.st = 'stagger'; b.t = 2.2; text(b.x, b.y - 320, '破綻！', '#fff', 34); Snd.fx('break'); G.slow = .5; drop(b.x - b.dir * 160, 420, 'heart'); } }
  if (b.hp <= 0) { b.dead = 1; b.hp = 0; G.mode = 'cut'; G.flags.clear = 1; Snd.music(null); Snd.fx('big'); seq(['finisher'], ending); } }
function ending() { Snd.music('ending'); G.mode = 'end'; video.play('ending', () => { Snd.music(null); store.set(null); menu(`<h1>天亮了</h1><h2>赤月落下，鐘聲重新響起，鴿子回到廣場。<br>遊玩時間 ${Math.floor(G.t / 60)} 分 ${Math.floor(G.t % 60)} 秒</h2>`, [['再玩一次', () => title()]]); }); }

// ---------- 效果 ----------
const text = (x, y, s, c = '#fff', z = 22) => G.texts.push({ x, y, s, c, z, t: .8 });
const ember = (x, y) => G.parts.length < 260 && G.parts.push({ k: 'e', x, y, vx: rnd(-150, 150), vy: rnd(-240, 40), t: rnd(.4, 1), r: rnd(1.5, 4) });
function burst(x, y, d) { G.fx.push({ k: 'impact', x, y, s: 150 + d * 7, t: 0, T: .34, rot: rnd(0, 6) }); for (let i = 0; i < 10; i++) ember(x, y); G.stop = Math.max(G.stop, d > 15 ? .09 : d < 7 ? .012 : .05); G.shake = Math.max(G.shake, d > 15 ? 9 : 4); Snd.fx(d > 15 ? 'big' : 'hit'); }
const drop = (x, y, k) => G.drops.push({ k, x, y, vy: -260, t: 9 });
const solidAt = (x, y) => R.S.some(s => x > s[0] && x < s[0] + s[2] && y > s[1] && y < s[1] + s[3]);
function floorAt(x, y, d = 6) { let m = null; for (const s of R.S) if (x > s[0] && x < s[0] + s[2] && s[1] >= y - d - 1 && s[1] <= y + 5 && (m === null || s[1] < m)) m = s[1]; for (const p of R.P) if (x > p.x && x < p.x + p.w && p.y >= y - d - 1 && p.y <= y + 5 && (m === null || p.y < m)) m = p.y; return m; }

// ---------- 紅 ----------
function hurt(d, dir) { if (P.inv > 0 || P.dash > 0 || P.dead || G.mode !== 'play') return 0;
  if (P.act === 'check' && P.at > .03 && P.at < .40 && dir === -P.dir) {                                      // 提膝格擋：不扣血，近身的敵人被震退，魔王累積破綻
    const x = P.x + P.dir * 58, y = P.y - 92; P.inv = .45; P.parry = 1; P.vx = dir * 90; P.en = Math.min(100, P.en + 8); for (const [k, T] of [['hit', .26], ['debris', .5]]) G.fx.push({ ink: k, x, y, s: 42, t: 0, T, sd: Math.random() * 1e6 | 0 }); G.stop = .11; G.shake = 9; Snd.fx('hit'); Snd.fx('parry'); text(P.x, P.y - 200, NAMES[hero].check, '#ffd66b', 28);
    for (const f of G.foes) if (!f.dead && Math.abs(f.x - P.x) < 170 && Math.abs(f.y - P.y) < 200 && Math.sign(f.x - P.x) === P.dir) { f.st = 'stun'; f.t = .8; f.vx = P.dir * 240; } const b = G.boss; if (b && Math.abs(b.x - P.x) < 330 && b.st !== 'stagger') b.poise += 40; return 1; } if (G.boss) d *= .6; P.hp -= d; P.inv = G.boss ? 1.4 : 1.1; P.hurt = .3; P.act = null; P.vx = dir * 300; P.vy = -230; P.flash = .15; G.shake = 10; G.stop = .06; Snd.fx('hurt'); text(P.x, P.y - 190, '-' + Math.round(d), '#ff8a9a'); if (P.hp <= 0) { P.hp = 0; P.dead = 1.7; G.slow = .8; } return 1; }
function act(n) { P.sent = 0; P.slam = 0; P.act = n; P.at = 0; P.hitSet = new Set(); P.tick = 0; P.fired = 0; P.arc = 0; Snd.fx('swing'); }
function updPlayer(dt) {
  if (P.dead) { P.dead -= dt; P.vy += GRAV * dt; moveP(dt); if (P.dead <= 0) { P.dead = 0; G.mode = 'over'; menu('<h1>月色未盡</h1><h2>從上一個音樂盒重新開始</h2>', [['再站起來', () => start(G.cp)], ['回標題', title]]); } return; }
  for (const k of ['inv', 'hurt', 'dcd', 'lock', 'flash']) P[k] = Math.max(0, P[k] - dt); P.coy = P.ground ? .1 : P.coy - dt; P.comboT = Math.max(0, (P.comboT || 0) - dt); if (!P.comboT) P.combo = 0;
  const ix = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), c = P.act && CLIPS[P.act]; P.crouch = 0;
  if (P.hurt > 0) { P.vx *= Math.pow(.05, dt); }
  else {
    // 招式：天殘腳、嵐腳、風車、赤月斷界、三連踢
    if (!P.lock && P.dash <= 0) {
      if (P.en >= 100 && take('ult')) return ultimate();
      const can = !P.act || (P.act === 'check' && P.parry) || (/^(kick|sweep)/.test(P.act) && P.at > (CLIPS[P.act].cx || CLIPS[P.act].hit[1]));
      if (can && P.en >= 18 && (press.storm > 0 || (keys.up && press.atk > 0 && !nearDoor()))) { press.storm = press.atk = 0; P.en -= 18; if (ix) P.dir = ix; act('storm'); }
      else if (can && P.en >= 25 && take('mill')) { P.en -= 25; act('mill'); if (!P.ground) P.vy = Math.min(P.vy, -260); }
      else if (P.ground && can && P.en >= 35 && take('hyaku')) { P.en -= 35; if (ix) P.dir = ix; act('hyaku'); }
      else if (!P.ground && keys.down && !P.act && take('atk')) { act('dive'); P.vy = 900; P.vx = 0; }
      else if (!P.ground && !P.act && take('atk')) act('air');
      else if (P.ground && can && P.act !== 'check' && take('check')) { if (ix) P.dir = ix; P.parry = 0; P.vx = 0; act('check'); }
      else if (P.ground && can && keys.down && take('atk')) { if (ix) P.dir = ix; act('sweep'); P.vx = P.dir * 60; }
      else if (P.ground && can && take('atk')) { if (ix) P.dir = ix; P.combo++; act('kick' + Math.min(3, P.combo)); P.comboT = .9; P.vx = P.dir * 60; }
    }
    if (P.dcd <= 0 && P.dash <= 0 && P.act !== 'dive' && take('dash')) { P.act = null; P.dash = .26; P.dcd = .62; if (ix) P.dir = ix; P.inv = Math.max(P.inv, .3); P.vy = 0; Snd.fx('dash'); }
    if (P.dash > 0) { P.dash -= dt; P.vx = P.dir * 780; P.vy = 0; if (P.dash <= 0) P.vx = P.dir * 300; }
    else {
      const free = !P.act || P.act === 'air' || P.act === 'mill', sp = P.act === 'mill' ? 210 : P.ground ? 260 : 330; if (free) { if (keys.down && P.ground && !P.act) { P.crouch = 1; P.vx *= Math.pow(.001, dt); } else { P.vx = lerp(P.vx, ix * sp, 1 - Math.exp(-(P.ground ? 14 : 7) * dt)); if (ix && !P.act) P.dir = ix; } } else if (P.act !== 'dive') P.vx *= Math.pow(.004, dt);
      if (press.jump > 0 && P.act !== 'dive' && !P.lock) {
        if (P.ground && keys.down && P.on) { press.jump = 0; P.dropT = .22; P.y += 6; P.ground = false; P.coy = 0; }
        else if (P.coy > 0) { press.jump = 0; P.vy = -800; P.coy = 0; P.ground = false; P.jumps = 1; P.act = null; Snd.fx('jump'); }
        else if (G.flags.relic && P.jumps < 2) { press.jump = 0; P.vy = -860; P.jumps = 2; P.act = null; Snd.fx('jump'); G.fx.push({ k: 'impact', x: P.x, y: P.y, s: 170, t: .1, T: .35 }); }
      }
      if (P.vy < -300 && !keys.jump && P.act !== 'mill' && P.jumps === 1) P.vy += 1400 * dt;        // 放開跳鍵會跳矮一點；第二段一律跳滿
      P.vy = Math.min(P.act === 'dive' ? 1250 : 950, P.vy + (P.act === 'mill' && !P.ground ? 500 : GRAV) * dt);
    }
  }
  P.dropT = Math.max(0, (P.dropT || 0) - dt); const wasAir = !P.ground, x0 = P.x, y0 = P.y, on0 = P.on; moveP(dt);
  if (!wasAir && !P.ground && P.act && P.act !== 'mill' && !P.dash && P.hurt <= 0 && P.vy >= 0) { P.x = x0 + (on0 && on0.T ? on0.x - on0.px : 0); P.y = on0 ? on0.y : y0; P.vx = P.vy = 0; P.ground = true; P.on = on0; }        // 踢腿踢到平台邊緣會停住，不會掉下去
  if (wasAir && P.ground) { P.jumps = 0; if (P.act === 'dive') { P.act = null; P.lock = .22; P.slam = 1; G.shake = 14; Snd.fx('big'); G.fx.push({ k: 'impact', x: P.x, y: P.y - 10, s: 360, t: 0, T: .4 }); strike([P.x - 130, P.y - 90, P.x + 130, P.y + 10], 14, 1); } else if (P.act === 'air') P.act = null; }
  if (P.act) attack(c || CLIPS[P.act], dt);
  if (P.y > R.h + 160) { P.hp -= 15; P.inv = 1.5; const s = P.safe || [160, 600]; P.x = s[0]; P.y = s[1]; P.vx = P.vy = 0; P.act = null; Snd.fx('hurt'); G.fade = .7; if (P.hp <= 0) { P.hp = 0; P.dead = .6; } }
  else if (P.ground && !P.on && solidAt(P.x - 50, P.y + 10) && solidAt(P.x + 50, P.y + 10)) P.safe = [P.x, P.y];
}
function moveP(dt) {
  if (P.on && P.on.T) { P.x += P.on.x - P.on.px; P.y += P.on.y - P.on.py; }
  const w = 20, h = 150; P.x += P.vx * dt;
  for (const s of R.S) if (P.y > s[1] + 6 && P.y - h < s[1] + s[3] && P.x + w > s[0] && P.x - w < s[0] + s[2]) { P.x = P.x < s[0] + s[2] / 2 ? s[0] - w : s[0] + s[2] + w; P.vx = 0; }
  P.x = clamp(P.x, 24, R.w - 24); const py = P.y; P.y += P.vy * dt; const was = P.on; P.ground = false; P.on = null;
  for (const s of R.S) if (P.x + w > s[0] && P.x - w < s[0] + s[2]) { if (P.vy >= 0 && py <= s[1] + 7 && P.y >= s[1]) { P.y = s[1]; P.vy = 0; P.ground = true; } else if (P.vy < 0 && P.y - h < s[1] + s[3] && py - h >= s[1] + s[3] - 8) { P.y = s[1] + s[3] + h; P.vy = 0; } }
  if (!P.ground && P.vy >= 0 && !P.dropT) for (const p of R.P) if (P.x + w > p.x && P.x - w < p.x + p.w && py <= p.y + (was === p ? 12 : 6) && P.y >= p.y - 1) { P.y = p.y; P.vy = 0; P.ground = true; P.on = p; break; }
}
function attack(c, dt) {
  P.at += dt; const [a, b] = c.hit;
  if (P.act === 'ult') { P.inv = Math.max(P.inv, .3); if (P.at >= c.boom && !P.fired) { P.fired = 1; ultBoom(); if (G.mode !== 'play') return; } if (P.at >= c.len) P.act = null; return; }
  c.shots?.forEach((s, i) => { if (P.at >= s.t && !(P.sent & 1 << i)) { P.sent |= 1 << i; Snd.fx(s.big ? 'dash' : 'swing'); G.shots.push({ act: P.act, k: s.k || 'bolt', x: P.x + P.dir * 72, y: P.y - s.y, vx: P.dir * s.v, vy: s.vy || 0, r: 30, t: s.life, dmg: s.d * 2, s: s.s, big: s.big, set: new Set() }); } });
  if (!hrig && P.at >= a * .7 && !P.arc && P.act !== 'dive') { P.arc = 1; if (!['kick1', 'mill', 'check', 'sweep'].includes(P.act)) G.fx.push({ k: 'slash', x: P.x + P.dir * 78, y: P.y - (P.act === 'kick3' ? 105 : P.act === 'air' ? 80 : 120), s: P.act === 'kick3' ? 330 : 250, t: .05, T: .36, dir: P.dir, rot: { kick2: -.5, kick3: .5, storm: -.4, air: 0 }[P.act] || 0, fol: 1 }); }
  if (P.act === 'mill' && P.at > .14 && P.at < 1.12) { P.tick -= dt; if (P.tick <= 0) { P.tick = c.multi; P.hitSet.clear(); Snd.fx('swing'); } }
  if (P.act === 'hyaku') { P.vx = c.still ? 0 : P.dir * 26; P.tick -= dt; if (P.at > .16 && P.tick <= 0) { P.tick = .085; P.hitSet.clear(); P.arc = (P.arc || 0) + 1; Snd.hiss(900 + Math.random() * 900, 2800, .08, .22);
      if (!hrig) G.fx.push({ k: 'slash', x: P.x + P.dir * 96, y: P.y - 104 + rnd(-42, 42), s: 170, t: .05, T: .2, dir: P.dir, rot: rnd(-.7, .7) }); if (!hrig || (hero === 'kungfu' && P.arc % 2)) ghost(.24, '#ff7a8c48'); }
    if (P.at > .7 && !keys.hyaku || P.at >= c.len) { act('hyakuEnd'); return; } }
  if (P.at >= a && P.at <= b) strike(c.both ? [P.x - c.reach, P.y - c.h[1], P.x + c.reach, P.y - c.h[0]] : P.act === 'dive' ? [P.x - 45, P.y - 80, P.x + 45, P.y + 34] : [P.x + (P.dir > 0 ? -10 : -c.reach), P.y - c.h[1], P.x + (P.dir > 0 ? c.reach : 10), P.y - c.h[0]], c.dmg, c.launch);
  if (c.wave && P.at >= c.wave && !P.fired) { P.fired = 1; G.shots.push({ k: 'cres', x: P.x + P.dir * 70, y: P.y - 100, vx: P.dir * 760, vy: 0, r: 60, t: .95, dmg: 18, set: new Set() }); Snd.fx('dash'); }
  if (P.at >= c.len) { if (P.act === 'kick3' || P.act === 'hyakuEnd' || P.combo >= 3) { P.combo = 0; P.lock = .28; } P.act = null; }
}
function strike(box, dmg, launch) {
  for (const f of G.foes) if (!f.dead && !P.hitSet?.has(f) && hitBox(box, foeBox(f))) { P.hitSet?.add(f); hitFoe(f, dmg, P.dir, launch); if (P.act === 'hyaku') { f.vx = P.dir * 30; f.vy = 0; } P.en = Math.min(100, P.en + (P.act === 'hyaku' ? 1 : 7)); if (P.act === 'dive') { P.vy = -620; P.act = null; P.jumps = 1; } }
  const b = G.boss; if (b && !P.hitSet?.has(b) && hitBox(box, bossBox(b))) { P.hitSet?.add(b); hitBoss(b, dmg, P.dir); P.en = Math.min(100, P.en + (P.act === 'hyaku' ? 1 : 4)); if (P.act === 'dive') { P.vy = -620; P.act = null; P.jumps = 1; } }
  env(box, P.hitSet);
}
function env(box, set) {                                                    // 打得到的場景物件：燭台、大鐘、裂牆
  for (const i of G.items) if (!i.gone && (i.k === 'candle' || i.k === 'bell') && !set?.has(i)) { const h = i.k === 'bell' ? [i.x - 80, i.y - 330, i.x + 80, i.y - 130] : [i.x - 22, i.y - 120, i.x + 22, i.y]; if (hitBox(box, h)) { set?.add(i); hitItem(i); } }
  for (const s of R.S) if (s[4] === 'wall' && hitBox(box, [s[0] - 8, s[1], s[0] + s[2] + 8, s[1] + s[3]])) { R.S = R.S.filter(q => q !== s); G.flags.wall = 1; Snd.fx('big'); G.shake = 14; for (let i = 0; i < 40; i++) ember(s[0] + 30, rnd(s[1], s[1] + s[3])); text(s[0] + 30, s[1] - 10, '牆塌了', '#ffd9a8'); }
}
function hitItem(i) {
  if (i.k === 'candle') { i.gone = 1; Snd.fx('break'); G.fx.push({ k: 'impact', x: i.x, y: i.y - 70, s: 150, t: 0, T: .3 }); drop(i.x, i.y - 60, i.v || (Math.random() < .4 ? 'heart' : 'energy')); return; }
  if (G.flags.bell) return; const n = shards(); if (n < 3) { text(i.x, i.y - 340, `鐘一動也不動……月之碎片 ${n}／3`, '#ffd9a8', 24); Snd.fx('hit'); return; }
  G.flags.bell = 1; i.ring = 6; Snd.fx('bell'); setTimeout(() => Snd.fx('bell'), 1300); setTimeout(() => Snd.fx('bell'), 2600); G.shake = 16; banner('大鐘響了', '薔薇迴廊盡頭的鐵門打開了');
}
const shards = () => ['110', '1150', '190'].filter(x => G.flags['towershard' + x]).length;
const banner = (a, b) => { G.ban = { a, b, t: 4 }; };
function ultBoom() { P.inv = 1.4; G.shake = 26; Snd.fx('big'); const x0 = G.cam.x - 40, x1 = G.cam.x + VW + 40; for (const f of G.foes) if (!f.dead && f.x > x0 && f.x < x1) hitFoe(f, 80, P.dir, 1); G.shots = G.shots.filter(s => !s.foe); if (G.boss) hitBoss(G.boss, 95, P.dir); }
function ultimate() { if (hrig) { P.en = 0; P.vx = 0; act('ult'); G.stop = .22; G.shake = 10; Snd.fx('big'); text(P.x, P.y - 215, NAMES[hero].ult, '#ffd66b', 34); return; } P.en = 0; P.act = null; P.vx = 0; G.mode = 'cut'; const l = G.ulted ? ['crescent'] : ['eye', 'crescent']; G.ulted = 1; Snd.fx('big');
  seq(l, () => { G.mode = 'play'; P.inv = 1.4; G.shake = 26; Snd.fx('big'); act('storm'); P.fired = 1; const x0 = G.cam.x - 40, x1 = G.cam.x + VW + 40; G.fx.push({ k: 'slash', x: P.x + P.dir * 330, y: P.y - 150, s: 1150, t: 0, T: .6, dir: P.dir, rot: 0 }); for (const f of G.foes) if (!f.dead && f.x > x0 && f.x < x1) hitFoe(f, 80, P.dir, 1); G.shots = G.shots.filter(s => !s.foe); if (G.boss) hitBoss(G.boss, 95, P.dir); }); }
const nearDoor = () => R.doors.find(d => d.up && Math.abs(P.x - d.x) < 60 && Math.abs(P.y - d.y) < 12);

// ---------- 每格更新 ----------
function step(dt) {
  if (G.mode !== 'play') return; G.t += dt; R.t += dt; for (const k in press) press[k] -= dt;
  if (G.stop > 0) { G.stop -= dt; return; } if (G.slow > 0) { G.slow -= dt; dt *= .35; }
  for (const p of R.P) { p.px = p.x; p.py = p.y; if (p.T) { const s = Math.sin(R.t * 2 * Math.PI / p.T); p.x = p.bx + p.ax * s; p.y = p.by + p.ay * s; } }
  updPlayer(dt); if (G.mode !== 'play') return;
  for (const f of G.foes) if (Math.abs(f.x - P.x) < 1300) updFoe(f, dt); G.foes = G.foes.filter(f => !f.dead && f.hp > 0); if (G.boss) updBoss(G.boss, dt);
  for (const s of G.shots) {
    if (s.wait > 0) { s.wait -= dt; continue; } s.t -= dt; s.x += s.vx * dt; s.y += s.vy * dt;
    if (s.foe) { const h = s.k === 'quake' ? [s.x - 26, s.y - 95, s.x + 26, s.y] : [s.x - s.r, s.y - s.r, s.x + s.r, s.y + s.r]; if (hitBox(h, plBox()) && hurt(s.dmg, Math.sign(s.vx) || 1) && s.k !== 'quake') s.t = 0; if (s.k === 'fire' && s.y > 590) { s.t = 0; G.fx.push({ k: 'impact', x: s.x, y: 580, s: 220, t: 0, T: .35 }); G.shake = Math.max(G.shake, 5); } }
    else if (s.act) { const z = s.big ? 46 : 28, h = [s.x - z, s.y - z, s.x + z, s.y + z], hit1 = (f, d) => { s.set.add(f); if (s.k !== 'fire') s.t = 0; P.en = Math.min(100, P.en + (/^(kick|air|sweep)/.test(s.act) ? d : 0)); }; env(h, s.set);
      for (const f of G.foes) if (s.t > 0 && !f.dead && !s.set.has(f) && hitBox(h, foeBox(f))) { hit1(f, 7); hitFoe(f, s.dmg, Math.sign(s.vx), s.big); } if (G.boss && s.t > 0 && !s.set.has(G.boss) && hitBox(h, bossBox(G.boss))) { hit1(G.boss, 4); hitBoss(G.boss, s.dmg, Math.sign(s.vx)); if (G.mode !== 'play') return; } if (s.t > 0 && solidAt(s.x, s.y)) { s.t = 0; burst(s.x, s.y, 4); }
      for (const o of G.shots) if (o.foe && o.k !== 'quake' && !(o.wait > 0) && Math.hypot(o.x - s.x, o.y - s.y) < 60) { o.t = 0; burst(o.x, o.y, 4); } }
    else { const h = [s.x - 40, s.y - 75, s.x + 40, s.y + 75]; if (Math.random() < .6) ember(s.x, s.y + rnd(-60, 60));
      for (const f of G.foes) if (!s.set.has(f) && hitBox(h, foeBox(f))) { s.set.add(f); hitFoe(f, s.dmg, Math.sign(s.vx)); } if (G.boss && !s.set.has(G.boss) && hitBox(h, bossBox(G.boss))) { s.set.add(G.boss); hitBoss(G.boss, s.dmg, Math.sign(s.vx)); }
      for (const i of G.items) if (i.k === 'candle' && !i.gone && hitBox(h, [i.x - 20, i.y - 120, i.x + 20, i.y])) hitItem(i); for (const o of G.shots) if (o.foe && o.k !== 'quake' && !(o.wait > 0) && Math.hypot(o.x - s.x, o.y - s.y) < 80) { o.t = 0; burst(o.x, o.y, 4); } }
  }
  if (G.mode !== 'play') return; G.shots = G.shots.filter(s => s.t > 0);
  for (const d of G.drops) { d.t -= dt; d.vy += 1200 * dt; d.y += d.vy * dt; const f = floorAt(d.x, d.y, d.vy * dt + 4); if (f !== null && d.vy > 0) { d.y = f; d.vy = 0; } if (Math.abs(d.x - P.x) < 46 && d.y > P.y - 180 && d.y < P.y + 30) { d.t = 0; Snd.fx('pick'); if (d.k === 'heart') { P.hp = Math.min(P.max, P.hp + 16); text(P.x, P.y - 190, '+16', '#ff9db0'); } else { P.en = Math.min(100, P.en + 22); text(P.x, P.y - 190, '赤月 +22', '#ffcf8a'); } } } G.drops = G.drops.filter(d => d.t > 0);
  for (const i of G.items) { i.t += dt; if (i.ring > 0) i.ring -= dt; if (i.gone || Math.abs(i.x - P.x) > 48 || Math.abs(i.y - P.y) > 110) { i.in = 0; continue; }
    if (i.k === 'save' && !i.in) { i.in = 1; P.hp = P.max; i.open = 1; save(i.x, i.y); if (R.t > .5) banner('音樂盒', '體力回滿，已經記住這裡'); Snd.fx('pick'); }
    if (i.k === 'relic') { i.gone = 1; G.flags.relic = 1; banner('得到「赤月之靴」', '空中可以再跳一次。鐘樓的門開了'); Snd.fx('bell'); }
    if (i.k === 'shard') { i.gone = 1; G.flags['towershard' + i.x] = 1; Snd.fx('pick'); banner(`月之碎片 ${shards()}／3`, shards() === 3 ? '到鐘樓頂端，跳起來踢響大鐘' : '還有碎片藏在鐘樓裡'); }
    if (i.k === 'heal') { i.gone = 1; G.flags[R.id + i.k + i.x] = 1; P.max += 25; P.hp = P.max; Snd.fx('pick'); banner('紅玫瑰', '體力上限增加了'); } } G.items = G.items.filter(i => !i.gone);
  for (const f of G.fx) { f.t += dt; if (f.fol) { f.x += P.vx * dt; f.y += P.vy * dt; } } G.fx = G.fx.filter(f => f.t < f.T); for (const p of G.parts) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.k === 'e') p.vy += 260 * dt; } G.parts = G.parts.filter(p => p.t > 0); for (const t of G.texts) { t.t -= dt; t.y -= 46 * dt; } G.texts = G.texts.filter(t => t.t > 0);
  if (G.ban && (G.ban.t -= dt) <= 0) G.ban = null; G.title = Math.max(0, G.title - dt); G.fade = Math.max(0, G.fade - dt * 1.8); G.shake = Math.max(0, G.shake - dt * 40);
  for (const d of R.doors) { if (d.need && !G.flags[d.need]) { if (d.gate && P.x > d.x - 60) { P.x = d.x - 60; P.vx = 0; } continue; } if (d.up ? nearDoor() === d && P.ground && take('up') : (P.ground || !d.up) && Math.abs(P.x - d.x) < 40 && Math.abs(P.y - d.y) < 200 && (d.dir > 0 ? P.vx > 0 : P.vx < 0)) { enter(d.to, d.at, d.dir); return; } }
  anim(dt); cam(dt);
}
function cam(dt, snap) { const tx = clamp(P.x + P.dir * 90 - VW / 2, 0, R.w - VW), ty = clamp(P.y - 430, 0, R.h - VH), k = snap ? 1 : 1 - Math.exp(-5 * dt); G.cam.x = lerp(G.cam.x, tx, k); G.cam.y = lerp(G.cam.y, ty, k); }
function ghost(t, col) { const c = P.ghosts.length < 5 ? document.createElement('canvas') : P.ghosts.shift().c, src = (hrig || rig).canvas; c.width = src.width; c.height = src.height; const g = c.getContext('2d'); g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); P.ghosts.push({ c, x: P.x, y: P.y, d: P.dir, t }); }
function anim(dt) {
  if (hrig) { P.still = P.ground && !P.act && Math.abs(P.vx) < 12 ? (P.still || 0) + dt : 0; hrig.live(P, dt, { hurt: P.dead || P.hurt > 0, calm: !G.boss && P.still > .8 }); if (P.dash > 0) { P.gt = (P.gt || 0) - dt; if (P.gt <= 0) { P.gt = .06; ghost(.28, hero === 'feather' ? '#ffe2a0a0' : '#ff1f44a0'); } } for (const g of P.ghosts) g.t -= dt; P.ghosts = P.ghosts.filter(g => g.t > 0); return; }
  let q, k = 18; if (P.dead || P.hurt > 0) q = LOCO.hurt(); else if (P.dash > 0) { q = LOCO.dash(); k = 34; } else if (P.act) { q = clipPose(P.act, P.at); k = P.act === 'hyaku' ? 240 : 60; } else if (!P.ground) q = P.vy < 0 ? LOCO.rise() : LOCO.fall(); else if (P.crouch || P.lock > .05) q = LOCO.crouch(); else if (Math.abs(P.vx) > 45) { P.ph += Math.abs(P.vx) * dt * .05; q = LOCO.run(P.ph); k = 24; } else q = LOCO.idle(G.t);
  // 站著不動 2 秒：轉頭 45 度看鏡頭；一有動作就轉回去
  P.still = P.ground && !P.act && !P.dead && P.hurt <= 0 && P.dash <= 0 && !P.crouch && !P.lock && Math.abs(P.vx) < 12 ? (P.still || 0) + dt : 0; if (P.still > 2) { const u = Math.min(1, (P.still - 2) / .5); P.look = u * u * (3 - 2 * u); } else P.look = Math.max(0, (P.look || 0) - dt * 6);
  const pl = P.pose.plant, m = mix(P.pose, q, 1 - Math.exp(-k * dt)); if (P.act === 'mill') m.sx = q.sx; else m.sx = 1; if (pl !== q.plant) m.y = q.plant ? 0 : m.y; m.look = P.look; if (P.look) m.head += 3 * Math.sin(P.look * Math.PI) - 2 * P.look; P.pose = m;
  rig.render(m, dt, P.vx * P.dir, P.vy, P.flash > 0 ? [1, .1, .2, .35] : null);
  if (P.dash > 0) { P.gt = (P.gt || 0) - dt; if (P.gt <= 0) { P.gt = .045; ghost(.32, '#ff1f44c0'); } }
  for (const g of P.ghosts) g.t -= dt; P.ghosts = P.ghosts.filter(g => g.t > 0);
}

// ---------- 畫面 ----------
const petals = Array.from({ length: 46 }, () => ({ x: rnd(0, VW), y: rnd(0, VH), s: rnd(14, 34), v: rnd(24, 70), i: Math.random() * 24 | 0, a: rnd(0, 6) }));
const spr = (k, x, y, h, dir = 1, base = 1) => { const i = IMG[k]; if (!i) return false; const w = i.width * h / i.height; ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); ctx.drawImage(i, -w / 2, base ? -h : -h / 2, w, h); ctx.restore(); return true; };
function sheet(k, f) { const im = IMG['fx_' + k]; if (!im) return; const n = Math.min(15, f.t / f.T * 16 | 0), cw = im.width / 4, ch = im.height / 4, w = f.s, h = w * ch / cw; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(f.x, f.y); ctx.scale(f.dir || 1, 1); ctx.rotate((f.rot || 0) + (k === 'slash' ? -.9 : 0)); ctx.drawImage(im, n % 4 * cw + 1, (n / 4 | 0) * ch + 1, cw - 2, ch - 2, -w / 2, -h / 2, w, h); ctx.restore(); }
function ledge(x, y, w, h) { const i = IMG.ledge; if (i) { const s = h / i.height, m = Math.min(i.width * .2, w * .3 / s); ctx.drawImage(i, 0, 0, m, i.height, x - 6, y - 5, m * s, h); ctx.drawImage(i, m, 0, i.width - m * 2, i.height, x - 6 + m * s, y - 5, w + 12 - 2 * m * s, h); ctx.drawImage(i, i.width - m, 0, m, i.height, x + w + 6 - m * s, y - 5, m * s, h); } else { ctx.fillStyle = '#3a2a38'; ctx.fillRect(x, y, w, 24); } }
function block(s) {
  const [x, y, w, h, k] = s; if (w < 100 && h > 700) { const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#0c0609'); g.addColorStop(1, '#2a1a20'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h); return; }
  const tone = R?.tone || '#17070d'; if (k === 'wall' && IMG.p_wall) { for (let j = 0; j < h; j += 68) ctx.drawImage(IMG.p_wall, x - 4, y + j, w + 8, 70); return; }
  const g = ctx.createLinearGradient(0, y, 0, y + 130); g.addColorStop(0, '#33222c'); g.addColorStop(1, tone); ctx.fillStyle = g; ctx.fillRect(x, y, w, h); const i = IMG.ledge;
  if (i) { ctx.save(); ctx.beginPath(); ctx.rect(x, y - 6, w, h + 6); ctx.clip(); const sw = i.width * .5, sx = i.width * .25, sh = i.height * .62, tw = 330; for (let a = 0; a < w; a += tw) { ctx.save(); if ((a / tw | 0) % 2) { ctx.translate(2 * (x + a) + tw, 0); ctx.scale(-1, 1); } ctx.drawImage(i, sx, 0, sw, sh, x + a, y - 6, tw + 1, 74); ctx.restore(); } const d = ctx.createLinearGradient(0, y + 30, 0, y + 74); d.addColorStop(0, '#0000'); d.addColorStop(1, tone); ctx.fillStyle = d; ctx.fillRect(x, y + 30, w, h); ctx.restore(); }
  else { ctx.fillStyle = '#6d4a58'; ctx.fillRect(x, y, w, 5); }
}
// 會走路的敵人：兩隻腿各兩節，身體跟著步伐上下
const legsOf = (o, n) => n.map(k => ({ ...o[k], img: IMG[k] }));
function soldier(f, h) {
  const M = META.walk.soldier, s = h / M.h, L = legsOf(M, ['s_leg_far', 's_leg_near']), w = stride(f, Math.abs(f.vx) > 8 && f.ground && !['wind', 'thrust', 'stun'].includes(f.st), M.leg * s, 19, G.t), { q, dy } = solve(L, w), b = M.s_top.box;
  ctx.save(); ctx.scale(s, s); ctx.translate(-M.foot[0], -M.foot[1] + dy); drawLeg(ctx, L[0], q[0]); drawLeg(ctx, L[1], q[1]); ctx.translate(M.hip[0], M.hip[1]); ctx.rotate(w.k * Math.sin(w.ph * 2) * .018); ctx.translate(-M.hip[0], -M.hip[1]); ctx.drawImage(IMG.s_top, b[0], b[1], b[2], b[3]); ctx.restore();
}
function drawFoe(f) {
  ctx.save(); if (f.flash > 0) ctx.filter = 'brightness(2.6)'; let x = f.x, y = f.y, h = f.dh, r = 0, sx = 1, sy = 1;
  if (f.k === 'soldier') { const mv = Math.abs(f.vx) > 10 && f.ground && !META.walk; y -= mv ? Math.abs(Math.sin(f.a * 7)) * 5 : 0; r = mv ? Math.sin(f.a * 7) * .03 : 0; sy = 1 + Math.sin(f.a * 2.4) * .008; if (f.st === 'wind') { x -= f.dir * 14 * Math.min(1, (.48 - f.t) * 5); r = -.1 * -1; if (f.t < .2) { ctx.shadowColor = '#ff2040'; ctx.shadowBlur = 26; } } if (f.st === 'thrust') { r = -.14; x += f.dir * 18; } if (f.st === 'stun') r = .18; }
  else if (f.k === 'bat') { sy = 1 + Math.sin(f.a * 15) * .2; sx = 1 - Math.sin(f.a * 15) * .07; r = f.st === 'dive' ? -.25 : 0; } else { r = Math.sin(f.a * 1.3) * .05; sy = 1 + Math.sin(f.a * 2) * .02; if (f.t < .4) { ctx.shadowColor = '#ff3050'; ctx.shadowBlur = 30; } }
  ctx.translate(x, y); ctx.scale(-f.dir * sx, sy); ctx.rotate(r); if (f.k === 'soldier' && META.walk) soldier(f, h); else if (!spr(f.k, 0, 0, h, 1, f.k === 'soldier' ? 1 : 0)) { ctx.fillStyle = '#220a10'; ctx.fillRect(-20, f.k === 'soldier' ? -h : -h / 2, 40, h); ctx.fillStyle = '#ff3048'; ctx.fillRect(-18, f.k === 'soldier' ? -h + 20 : -10, 20, 5); } ctx.restore();
  if (f.hp < f.mx) { const b = foeBox(f); ctx.fillStyle = '#0009'; ctx.fillRect(f.x - 26, b[1] - 14, 52, 5); ctx.fillStyle = '#ff3b57'; ctx.fillRect(f.x - 26, b[1] - 14, 52 * f.hp / f.mx, 5); }
}
function drawBoss(b) {
  const M = META.knight; ctx.save(); ctx.translate(b.x, b.y); const br = Math.sin(b.a * 2) * .006; ctx.scale(-b.dir, 1 + br); if (b.flash > 0) ctx.filter = 'brightness(2)'; if (/1$/.test(b.st) && b.t < .3) { ctx.shadowColor = '#ff2040'; ctx.shadowBlur = 40; }
  if (M) { const [kx, ky, kw, kh] = M.knight, s = 330 / kh, piv = M.pivot || { foot: [kw * .55, kh], sh: [kw * .5, kh * .33], cape: [kw * .6, kh * .25] }, at = (n, p, r) => { const i = IMG[n]; if (!i) return; const m = M[n]; ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(r); ctx.drawImage(i, m[0] - p[0], m[1] - p[1], m[2], m[3]); ctx.restore(); };
    ctx.scale(s, s); ctx.rotate(-b.tilt * Math.PI / 180 * .5); ctx.translate(-piv.foot[0], -piv.foot[1]); at('k_cape', piv.cape, Math.sin(b.a * 2.2) * .035 - clamp(b.vx * -b.dir, -900, 900) * .0003 - b.vy * .0002); if (META.walk?.knight) { const K = META.walk.knight, L = legsOf(K, ['k_leg_b', 'k_leg_f']), w = stride(b, Math.abs(b.vx) > 25 && b.y >= 599 && !/^(slash|leap|stagger|wave|rain)/.test(b.st || '') && !(b.dash > 0) && !b.act && !(b.stun > 0), K.leg * s, 21, G.t), z = solve(L, w); ctx.translate(0, z.dy); drawLeg(ctx, L[0], z.q[0]); drawLeg(ctx, L[1], z.q[1]); const t = K.k_top.box; ctx.drawImage(IMG.k_top, t[0], t[1], t[2], t[3]); }
    else at('k_body', piv.foot, 0); at('k_arm', piv.sh, Math.max(-16, b.arm) * Math.PI / 180); }
  else { ctx.fillStyle = '#1a0a10'; ctx.fillRect(-60, -280, 120, 280); ctx.save(); ctx.translate(-20, -210); ctx.rotate(b.arm * Math.PI / 180 + .7); ctx.fillStyle = '#c0203a'; ctx.fillRect(-8, 0, 16, 230); ctx.restore(); }
  ctx.restore();
}
function drawItem(i) {
  const f = Math.sin(i.t * 2) * 6; if (i.k === 'candle') { glow(i.x, i.y - 105, 80, '#ff9a4a', .32 + Math.sin(i.t * 9) * .05); spr('p_candle', i.x, i.y + 3, 128) || (ctx.fillStyle = '#c99', ctx.fillRect(i.x - 4, i.y - 90, 8, 90)); }
  else if (i.k === 'save') { glow(i.x, i.y - 50, 120, '#ffcf70', i.open ? .5 : .28); spr('p_box', i.x, i.y + 4, 86) || (ctx.fillStyle = '#db7', ctx.fillRect(i.x - 30, i.y - 50, 60, 50)); }
  else if (i.k === 'shard') { glow(i.x, i.y - 60, 110, '#ff3050', .55); spr('p_shard', i.x, i.y - 20 + f, 80) || (ctx.fillStyle = '#f35', ctx.fillRect(i.x - 12, i.y - 90, 24, 50)); }
  else if (i.k === 'relic') { glow(i.x, i.y - 60, 130, '#ff3050', .6); ctx.drawImage(IMG.h_leg_far, 0, IMG.h_leg_far.height * .82, IMG.h_leg_far.width * .5, IMG.h_leg_far.height * .18, i.x - 34, i.y - 78 + f, 68, 62); }
  else if (i.k === 'heal') { glow(i.x, i.y - 45, 90, '#ff5070', .6); petal(i.x, i.y - 45 + f, 46, i.t, 2); petal(i.x + 12, i.y - 52 + f, 40, i.t + 2, 8); petal(i.x - 12, i.y - 50 + f, 40, i.t + 4, 14); }
  else if (i.k === 'bell' && IMG.bell) { const m = IMG.bell, h = 290, w = m.width * h / m.height, top = i.y - 190 - h, r = i.ring > 0 ? Math.sin(i.t * 6) * .16 * Math.min(1, i.ring / 3) : Math.sin(i.t * .9) * .008; if (i.ring > 0 || G.flags.bell) glow(i.x, i.y - 290, 200, '#ffb060', .35); ctx.save(); ctx.translate(i.x, top - 160); ctx.rotate(r); const cu = m.height * .0757, ch = h * .0757; for (let c = 1; c < 24; c++) ctx.drawImage(m, 0, 0, m.width, cu, -w / 2, 160 - c * ch, w, ch + 1); ctx.drawImage(m, -w / 2, 160, w, h); ctx.restore(); }      // 背景那顆鐘拆出來的，上面用同一段鏈子往上接
}
function glow(x, y, r, c, a) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c); g.addColorStop(1, '#0000'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore(); }
function petal(x, y, s, a, i) { const m = IMG.fx_petal; if (!m) return; const cw = m.width / 6, ch = m.height / 4; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(x, y); ctx.rotate(a); ctx.scale(1, .5 + .5 * Math.abs(Math.cos(a * 1.3))); ctx.drawImage(m, i % 6 * cw, (i / 6 | 0) * ch, cw, ch, -s, -s * .84, s * 2, s * 1.69); ctx.restore(); }
function draw(dt) {
  if (!P || !R) return; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); const cx = G.cam.x, cy = G.cam.y, bg = IMG[R.bg]; ctx.fillStyle = R.tone; ctx.fillRect(0, 0, VW, VH);
  if (bg) { const s = Math.max((VW + (R.w - VW) * .12) / bg.width, (VH + (R.h - VH) * .16) / bg.height), w = bg.width * s, h = bg.height * s; ctx.drawImage(bg, -(w - VW) * (R.w > VW ? cx / (R.w - VW) : .5), -(h - VH) * (R.h > VH ? cy / (R.h - VH) : .75), w, h); }
  ctx.fillStyle = 'rgba(10,2,8,.2)'; ctx.fillRect(0, 0, VW, VH); ctx.save(); ctx.translate(-cx + rnd(-1, 1) * G.shake, -cy + rnd(-1, 1) * G.shake * .6);
  for (const d of R.deco) if (d[0] === 'lamp') { glow(d[1], 600 - 262, 130, '#ff9a4a', .4); spr('p_lamp', d[1], 606, 300); } else if (d[0] === 'gear') { if (IMG.p_gear) { ctx.save(); ctx.translate(d[1] + 120, 330); ctx.rotate(R.t * .2); spr('p_gear', 0, 0, 150, 1, 0); ctx.restore(); } } else spr('p_' + d[0], d[1], 604, d[0] === 'pedestal' ? 90 : 230);
  if (R.id === 'tower' && IMG.p_gear) for (const [gx, gy, gr, gs] of [[180, 2150, 300, .3], [1080, 1580, 360, -.25], [200, 1250, 260, .35], [1050, 850, 300, -.3], [240, 600, 220, .4]]) { ctx.save(); ctx.globalAlpha = .55; ctx.translate(gx, gy); ctx.rotate(R.t * gs); spr('p_gear', 0, 0, gr, 1, 0); ctx.restore(); }
  for (const d of R.doors) if (d.up || d.gate) { const open = !d.need || G.flags[d.need]; if (d.up) { const g = ctx.createLinearGradient(0, d.y - 200, 0, d.y); g.addColorStop(0, '#1b0a10'); g.addColorStop(1, open ? '#a01d33' : '#0b0508'); ctx.fillStyle = g; ctx.strokeStyle = '#6e4a3a'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(d.x - 60, d.y); ctx.lineTo(d.x - 60, d.y - 130); ctx.quadraticCurveTo(d.x - 50, d.y - 190, d.x, d.y - 220); ctx.quadraticCurveTo(d.x + 50, d.y - 190, d.x + 60, d.y - 130); ctx.lineTo(d.x + 60, d.y); ctx.fill(); ctx.stroke(); } if (!open || d.gate) spr('p_gate', d.x, d.y + 4 - (d.gate && open ? 200 : 0), d.gate ? 260 : 196); if (d.up && Math.abs(P.x - d.x) < 90) label(d.x, d.y - 240, open ? d.label : '打不開。好像需要什麼'); }
  for (const s of R.S) block(s); for (const p of R.P) ledge(p.x, p.y, p.w, 58); for (const i of G.items) drawItem(i);
  for (const d of G.drops) if (d.t > 2 || d.t * 8 % 2 > 1) { glow(d.x, d.y - 20, 40, d.k === 'heart' ? '#ff4060' : '#ffb050', .7); petal(d.x, d.y - 20, d.k === 'heart' ? 26 : 18, G.t * 2, d.k === 'heart' ? 2 : 9); }
  for (const f of G.foes) if (f.x > cx - 200 && f.x < cx + VW + 200) drawFoe(f); if (G.boss && !G.boss.dead) drawBoss(G.boss);
  for (const g of P.ghosts) { ctx.globalAlpha = Math.min(.62, g.t * 4); (hrig || rig).draw(ctx, g.x, g.y, HS, g.d, g.c); } ctx.globalAlpha = 1;
  if (P.ground) { ctx.fillStyle = '#0007'; ctx.beginPath(); ctx.ellipse(P.x, P.y + 2, 46, 6, 0, 0, 7); ctx.fill(); }
  if (P.act === 'ult') { ctx.fillStyle = 'rgba(8,0,12,.5)'; ctx.fillRect(cx - 40, cy - 40, VW + 80, VH + 80); }
  if (hrig) { if (!(P.inv > 0 && P.act !== 'ult' && P.hurt <= 0 && P.dash <= 0 && G.t * 14 % 2 < .7)) hrig.draw(ctx, P.x, P.y, HS, P.dir); }
  else if (!(P.inv > 0 && P.hurt <= 0 && P.dash <= 0 && G.t * 14 % 2 < .7)) { const w = f => P.act === 'mill' && whirl(ctx, IMG.fx_whirl, P.x, P.y + 6, P.at, 1.15, f); w(0); if (P.act === 'mill' && META.hs) { ctx.globalAlpha = standing(P.at); if (ctx.globalAlpha > .01) rig.draw(ctx, P.x, P.y, HS, P.dir); ctx.globalAlpha = 1; handstand(ctx, IMG, META.hs, P.x, P.y, HS, P.dir, P.at); } else rig.draw(ctx, P.x, P.y, HS, P.dir); w(1); }
  if (!hrig && P.act && P.act !== 'mill' && P.at > .06) glow(P.x + P.dir * rig.foot[0] * HS, P.y - HIPY + rig.foot[1] * HS, 46, '#ff2846', .8);
  for (const s of G.shots) { if (s.wait > 0) { if (s.mark) { ctx.fillStyle = `rgba(255,40,70,${.12 + .1 * Math.sin(G.t * 20)})`; ctx.fillRect(s.x - 20, 0, 40, 600); } continue; } if (s.act) { glow(s.x, s.y, s.big ? 90 : 60, s.k === 'fire' ? '#ff5a20' : '#ffc860', .5); drawShot(ctx, IMG, s); } else if (s.k === 'cres') sheet('slash', { x: s.x, y: s.y, s: 330, t: .46, T: 1, dir: -Math.sign(s.vx), rot: -.65 }); else if (s.k === 'quake') { glow(s.x, s.y - 40, 90, '#ff2a3c', .8); sheet('slash', { x: s.x, y: s.y - 52, s: 210, t: .42, T: 1, dir: Math.sign(s.vx), rot: 2.2 }); if (Math.random() < .5) ember(s.x, s.y - 5); } else { glow(s.x, s.y, s.r * 3, '#ff2a4c', .9); glow(s.x, s.y, s.r * 1.3, '#ffffff', .9); } }
  for (const f of G.fx) f.ink ? ink(ctx, f) : sheet(f.k, f); ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const p of G.parts) { ctx.globalAlpha = Math.min(1, p.t * 2); ctx.fillStyle = p.t > .5 ? '#ffb0a0' : '#ff2846'; ctx.fillRect(p.x, p.y, p.r, p.r); } ctx.restore();
  ctx.textAlign = 'center'; for (const t of G.texts) { ctx.globalAlpha = Math.min(1, t.t * 3); drawText(ctx, t.s, t.x, t.y, { z: t.z, w: 900, col: t.c, align: 'center', line: 5 }); } ctx.globalAlpha = 1;
  ctx.restore();
  for (let n = 0; n < Math.min(46, 26 * R.petal); n++) { const q = petals[n]; q.x -= (q.v * 1.4 + (cx - (G.pcx ?? cx)) / Math.max(dt, .001) * .5) * dt; q.y += q.v * dt; q.a += dt; if (q.x < -40) q.x += VW + 80; if (q.x > VW + 40) q.x -= VW + 80; if (q.y > VH + 30) q.y = -30; petal(q.x, q.y, q.s * .6, q.a, q.i); } G.pcx = cx;
  hud(); if (G.fade > 0) { ctx.fillStyle = `rgba(5,0,3,${G.fade})`; ctx.fillRect(0, 0, VW, VH); }
}
const label = (x, y, s) => hint(ctx, x, y, tip(hero, s));
const face = k => IMG[`o_${k}_head`] ? { i: IMG[`o_${k}_head`], z: 1.75, ox: .52, oy: .56 } : IMG[`m_${k}_head`] ? { i: IMG[`m_${k}_head`], z: { troll: 1.5, skeleton: 1.35 }[k] || 1.9, ox: .5, oy: .5, l: 1 } : k === 'knight' ? (IMG.soldier && { i: IMG.k_body || IMG.soldier, z: 3.2, ox: .5, oy: IMG.k_body ? .2 : .1 }) : (IMG.h_head && { i: IMG.h_head, z: 1.75, ox: .56, oy: .36 });
function trail(o, dt = 1 / 60) { const v = o.hp / (o.mx || o.max); o.tr = o.tr === undefined || o.tr < v ? v : Math.max(v, o.tr - dt * .35); return o.tr; }
function hud() {
  vitals(ctx, { x: 14, y: 12, w: 250 + P.max * 1.5, hp: P.hp, max: P.max, trail: trail(P), en: P.en, name: CHARS[hero].n, num: 1, img: face(hero), t: G.t });
  if (!$('stage').classList.contains('touch')) { let x = 24; for (const [k, n, c] of [['U', NAMES[hero].storm, 18], ['I', NAMES[hero].mill, 25], ['H', NAMES[hero].hyaku, 35], ['O', NAMES[hero].ult, 100]]) x = keycap(ctx, x, 112, k, n, P.en >= c); }
  if (R.id === 'tower') { const n = shards(); for (let i = 0; i < 3; i++) gem(ctx, VW - 92 + i * 30, 40, 9, i < n ? '#ff3157' : '#2b0c14'); drawText(ctx, '月之碎片', VW - 116, 46, { z: 17, w: 700, align: 'right', line: 4 }); }
  const b = G.boss; if (b && b.wait < 9) bossBar(ctx, VW / 2, 664, 700, '深淵惡魔騎士', b.hp / b.mx, trail(b), b.st === 'stagger' ? 1 : b.poise / 170, b.st === 'stagger');
  const s = [...R.say].reverse().find(q => P.x >= q[0] - 60 && P.x < q[0] + 560); if (s && !G.ban && G.title <= .4 && (R.id !== 'tower' || P.y > 2300) && !(R.id === 'hall' && ((s[0] === 560 && G.flags.relic) || (s[0] === 860 && G.flags.wall) || (s[0] === 4180 && G.flags.bell)))) label(VW / 2, 190, s[1]);
  if (G.title > 0) { ctx.globalAlpha = Math.min(1, G.title); bigTitle(ctx, R.name, VW / 2, 262, 48, R.sub); ctx.globalAlpha = 1; }
  if (G.ban) { ctx.globalAlpha = Math.min(1, G.ban.t); const q = ctx.createLinearGradient(0, 0, VW, 0); q.addColorStop(0, '#0a020700'); q.addColorStop(.3, '#0a0207cc'); q.addColorStop(.7, '#0a0207cc'); q.addColorStop(1, '#0a020700'); ctx.fillStyle = q; ctx.fillRect(0, 172, VW, 124); bigTitle(ctx, G.ban.a, VW / 2, 222, 34, G.ban.b); ctx.globalAlpha = 1; }
}

// ---------- 選單 ----------
function menu(html, btns) { ui.innerHTML = html; const r = document.createElement('div'); r.className = 'row'; btns.forEach(([t, f]) => { const b = document.createElement('button'); b.className = 'm'; b.textContent = t; b.onclick = () => { Snd.init(); f(); }; r.append(b); }); ui.append(r); ui.className = G.mode === 'title' ? 'ttl' : ''; r.firstChild?.focus(); }
const again = () => { ui.className = 'hide'; };
function pkMenu() { if (G.mode !== 'title') title(); menu('<h1>PK 對戰</h1><h2>三戰兩勝。1P 和電腦打，2P 兩個人用同一台電腦對打。</h2>', [['1P　對電腦', () => pkLevel()], ['2P　雙人對打', () => pkChar(0, 0, [])], ['返回', title]]); }
function pkLevel() { menu('<h1>選擇難度</h1><h2>電腦對手的強度</h2>', [...['輕鬆', '普通', '困難'].map((n, l) => [n, () => pkChar(1, l, [])]), ['返回', pkMenu]]); }
function pkChar(cpu, lv, got) { const i = got.length; menu(`<h1>${i ? (cpu ? '選擇對手' : '2P 選角色') : '1P 選角色'}</h1><h2>${cpu ? '往後走＝防禦' : HELP}</h2>`, [...Object.entries(CHARS).map(([c, d]) => [d.n, () => { const g = [...got, c]; if (g.length < 2) return pkChar(cpu, lv, g); again(); pvp.M.bg = ['bg_plaza', 'bg_hall', 'bg_tower'][Math.random() * 3 | 0]; pvp.begin(cpu, g, lv); }]), ['返回', pkMenu]]); }
// 紅學姐大戰5男：五連戰
const moves5 = h => { const n = NAMES[h] || NAMES.hong; return `${n.atk} J　${n.sweep} ↓＋J　跳 空白鍵　${n.check} E　閃避 L　${n.storm} U　${n.mill} I　${n.hyaku} H　大招 O`; };
const KEYS5 = () => moves5(hero) + '<br>每隻怪物都有弱點，用對招式傷害變 1.7 倍';
function heroMenu() { menu('<h1>選擇服裝</h1><h2>故事模式和紅學姐大戰5男都會穿這一套<br>功夫紅用拳腳近身連打，羽毛禮服紅用羽彈遠距離攻擊</h2>', [...Object.entries(HEROES).map(([h, n]) => [n, () => { setHero(h, 1); title(); heroMenu(); }]), ['完成', title]]); }
function five() { if (G.mode !== 'title') title(); menu(`<h1>紅學姐大戰5男</h1><h2>${KEYS5()}</h2>`, [...['輕鬆', '普通', '困難'].map((n, l) => [n, () => { again(); pvp.five(l, 0, hero); }]), ['返回', title]]); }
function over5(win, M) { G.mode = 'over'; if (win) return menu('<h1>五連戰 全勝</h1>', [['再打一次', () => { again(); pvp.five(M.level); }], ['回標題', title]]); const n = CHARS[M.chars[1]].n; menu(`<h1>敗給${n}</h1><h2>弱點　${weakText(M.hero, M.ri, FIVE[M.ri][3])}</h2>`, [[`再挑戰${n}`, () => { again(); pvp.five(M.level, M.ri); }], ['從第一位開始', () => { again(); pvp.five(M.level); }], ['回標題', title]]); }
function pkOver(w, M) { G.mode = 'over'; const n = w < 0 ? '平手' : `${w && M.cpu ? '電腦' : w + 1 + 'P'} 獲勝`; menu(`<h1>${n}</h1><h2>${M.wins[0]}：${M.wins[1]}</h2>`, [['再打一場', () => { again(); pvp.begin(M.cpu, M.chars, M.level); }], ['重新選角', pkMenu], ['回標題', title]]); }
function pause() { if (G.mode === 'pvp') { G.mode = 'pause'; Snd.pause(1); menu(`<h1>暫停</h1><h2>${pvp.M.five ? KEYS5() : pvp.M.cpu ? '移動 方向鍵／AD　往後走＝防禦<br>' + moves5(pvp.M.chars[0]) : HELP}</h2>`, [['繼續', () => { again(); G.mode = 'pvp'; Snd.pause(0); }], ['離開對戰', () => pvp.M.five ? five() : pkMenu()], ['回標題', title]]); return; }
  if (G.mode !== 'play') return; G.mode = 'pause'; Snd.pause(1); menu('<h1>暫停</h1><h2>移動 方向鍵／AD　跳 空白鍵・K　閃避 L・Shift<br>' + (n => `${n.atk} J・Z　${n.sweep} ↓＋J　${n.check} E・F　${n.storm} U 或 ↑＋J　${n.dive} 空中 ↓＋J<br>${n.mill} I　${n.hyaku} 按住 H・N　${n.ult} O・Q（能量滿）`)(NAMES[hero]) + '</h2>', [['繼續', () => { ui.className = 'hide'; G.mode = 'play'; Snd.pause(0); }], ['回標題', title]]); }
function title() { G.mode = 'title'; Snd.music(null); P = null; ctx.setTransform(1, 0, 0, 1, 0, 0); const i = IMG.bg_plaza; if (i) ctx.drawImage(i, 0, 0, cv.width, cv.height); G.labels(hero); if (hrig && i) { const s = VH * .84 / 2262 * DPR; hrig.res(Math.min(.5, s * 1.02)); hrig.cur = ''; hrig.tint = null; hrig.pose(hero === 'kungfu' ? 'ready_stance' : 'idle', 0); hrig.draw(ctx, 330 * DPR, 700 * DPR, s, 1); hrig.res(.185); } else if (rig && i) { const s = VH * .84 / 2262 * DPR; for (let n = 0; n < 60; n++) rig.render(LOCO.idle(n / 60), 1 / 60, 260, 0); rig.draw(ctx, 330 * DPR, 700 * DPR, s * 1.0, 1); }
  const cp = store.get(), go = c => { if (c) return start(c); G.mode = 'cut'; G.bossSeen = 0; ui.className = 'hide'; video.play('opening', () => { G.t = 0; start(null); }, true); };
  menu('<h1>紅<br>惡魔來襲的廣場</h1><h2>紅月升起的那一夜，鐘聲停了。</h2>', cp ? [['繼續', () => go(cp)], ['重新開始', () => go(null)], ['紅學姐大戰5男', five], ['PK 對戰', pkMenu], ['換裝', heroMenu]] : [['開始', () => go(null)], ['紅學姐大戰5男', five], ['PK 對戰', pkMenu], ['換裝', heroMenu]]); }

let last = 0, acc = 0;
function loop(t) { requestAnimationFrame(loop); const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; if (G.test) return; acc += dt; while (acc >= 1 / 120) { G.mode === 'pvp' ? pvp.step(1 / 120) : step(1 / 120); acc -= 1 / 120; } if (G.mode === 'pvp') return pvp.draw(); if (P && ['play', 'cut'].includes(G.mode)) draw(dt); }
Object.assign(G, { setHero, draw, start, enter, title, video, ultimate, hitBoss });
loadAll().then(() => { rig = G.rig = new Rig(META, IMG, .176); pvp = G.pvp = createPvp({ G, ctx, IMG, META, DPR, VW, VH, HS, Snd, face, trail, sheet, glow, petal, drawBoss, ledge, block, ember, burst, text, seq, single: KEY }); pvp.M.over = pkOver; pvp.M.over5 = over5; let h0; try { h0 = localStorage.getItem('hong-plaza-hero'); } catch {} setHero(h0 || 'hong'); title(); requestAnimationFrame(loop); });
