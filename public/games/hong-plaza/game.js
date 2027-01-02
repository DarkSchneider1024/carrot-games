// 紅 三部曲共用引擎（各部內容在 part1～3） —— 哥德風橫向探索動作關卡（劇情與演出取自同名 MV）
import { PART } from './part.js?v=88';
import { isTouch } from './device.js?v=88';
import { admin, initAdmin, verMark } from './admin.js?v=88';
import { Rig, mix, facing } from './rig.js?v=88';
import { CLIPS as CL0, clipPose, LOCO, stepRate, TUCK, FLIP, flipOn, flipTick, flipDraw, flipXf, flipVel, flipApply, TURN, turnYaw } from './moves.js?v=88';
import { whirl } from './whirl.js?v=88';
import { handstand, standing } from './handstand.js?v=88';
import { stride, solve, drawLeg, loadLegs, sideLegs } from './walk.js?v=88';
import { ROOMS } from './level.js?v=88';
import { STAGES, CHAPTERS, chapterOf } from './stages.js?v=88';
import { DOJO, createTutor } from './tutor.js?v=88';
import { createRecall } from './recall.js?v=88';
import { createBeasts, KIND } from './beasts.js?v=88';
import { createTalk } from './talk.js?v=88';
import { createVoice } from './voice.js?v=88';
import { HOOK } from './story.js?v=88';
import { createTouch } from './touch.js?v=88';
import { loadPose, hasPose, lordDraw, lordCut, koDraw } from './pose.js?v=88';
import { loadSpine, hasSpine, spineActor } from './spine.js?v=88';
import { createSiege } from './siege.js?v=88';
import { createRaid, loadRaid } from './raid.js?v=88';
import { createSky, loadSky } from './sky.js?v=88';
import { createScene } from './scene.js?v=88';
import { createPvp, CHARS, HELP, UNLOCK, pkCast, pkNew } from './pvp.js?v=88';
import { loadFoes, drawBat } from './foes.js?v=88';
import { cloth, limb, loadKin, gearDown } from './kin.js?v=88';
import { createTitle } from './title.js?v=88'; import { loadLive } from './live.js?v=88'; import { createLoading } from './loading.js?v=88';
import { createSave } from './save.js?v=88';
import { createSystem, SET, hurtK, shakeK, cap, padTip } from './system.js?v=88';
import { drawGate, drawDoor, stepGates } from './gate.js?v=88';
import { extend, rest, createAmbush, backup } from './more.js?v=88';
import { SK, setupRewards, createReward } from './reward.js?v=88';
import { createGallery } from './gallery.js?v=88';
import { createOrca } from './orca.js?v=88';
import { createField } from './field.js?v=88';
import { createStatus } from './status.js?v=88';
import { loadLevi } from './levi.js?v=88';
import { loadCrew, NEXT2, crewTall } from './crew.js?v=88';
import { createPanther } from './panther.js?v=88';
import { createChain } from './chain.js?v=88';
import { bladesMake, bladesStep, bladesDraw, bladesTime, chargeDraw, chLv, CH } from './blades.js?v=88';
import { tigerMake, tigerStep, tigerDraw, tigerFront, RUSH, FIRE, REACH } from './tiger.js?v=88';
import { outUltMake, outUltStep, outUltDraw, outUltHit, summonAdd, summonStep, summonDraw, dformStart, dformStep, dformDraw } from './outfx.js?v=88';
import { riftMake, riftStep, riftDraw, riftPost, LEN as RLEN } from './rift.js?v=88';
import { createBeat } from './beat.js?v=88';
import { createBossUlt } from './bossult.js?v=88';
import { DATA, OUT, HEROES, MOVES, NAMES, SHORT, tip, loadOutfits, outfitRig, drawShot } from './outfit.js?v=88';
import { vitals, bossBar, keycap, gem, hint, drawText, title as bigTitle } from './hud.js?v=88';

ROOMS.dojo = DOJO; Object.assign(ROOMS, STAGES); extend(ROOMS, CHAPTERS); rest(ROOMS); setupRewards(ROOMS, CHAPTERS);
const VW = 1280, VH = 720, HS = .088, HIPY = 1222 * HS, GRAV = 2100, UP_GRAV = 2300, DN_GRAV = 3000, JUMP_V = -855, JUMP2_V = -912;
const $ = id => document.getElementById(id), cv = $('cv'), ctx = cv.getContext('2d'), vd = $('vd'), ui = $('ui'), skip = $('skip');
const DPR = Math.min(1.5, Math.max(1, (window.devicePixelRatio || 1) * Math.min(innerWidth, innerHeight * 16 / 9) / VW));
cv.width = VW * DPR | 0; cv.height = VH * DPR | 0;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a), lerp = (a, b, t) => a + (b - a) * t;
const hitBox = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];

// ---------- 素材 ----------
const IMG = {}, V = '?v=' + (window.HONG_V || 1); let META;
let LD = null; const load = (k, u) => { const q = new Promise(r => { const i = new Image(); i.onload = () => { IMG[k] = i; r(); }; i.onerror = () => r(); i.src = u; }); return LD ? LD.count(q) : q; };
async function loadAll() {
  await Promise.all(['tt_sky', 'pet_body', 'pet_wing'].map(k => load(k, `art/stage/${k}.webp${V}`))); // 載入畫面自己要用的先拿
  const DJ = await (await fetch('art/dragon/dragon.json' + V)).json(), SG = await (await fetch('art/stage/stage.json' + V)).json(); IMG.dg = DJ.parts; const DK = await (await fetch('art/drake/drake.json' + V)).json(); IMG.dk = DK.parts; IMG.dkl = DK.legs; SG.list = []; IMG.dm = SG.dm; const extra = SG.img.map(k => load(k, `art/stage/${k}.webp${V}`));
  extra.push(...Object.keys(DK.parts).map(k => load('dk_' + k, `art/drake/${k}.webp${V}`)), ...DK.img.map(k => load(k, `art/drake/${k}.webp${V}`))); extra.push(...DJ.img.map(k => load('dg_' + k, `art/dragon/${k}.webp${V}`)), load('bg_d7', `art/dragon/bg_d7.webp${V}`)); const FJ = await (await fetch('art/front/front.json' + V)).json(); IMG.fr = FJ; extra.push(...FJ.img.map(k => load(k, `art/front/${k}.webp${V}`))); extra.push(loadSpine('werewolf', V).catch(e => console.warn('Spine 狼人讀不到，改用舊畫法', e))); extra.push(loadSpine('knight', V).catch(e => console.warn('Spine 惡魔騎士讀不到，改用舊畫法', e))); extra.push(loadLive(V, ['hong', ...(PART.out || OUT).filter(k => !PART.demo || k !== 'bloodmoon')]).catch(() => {})); META = await (await fetch('art/meta.json' + V)).json();
  const n = [...Object.keys(META.rig).map(k => 'h_' + k), ...(META.fist || []), 'h_leg_far_red', 'h_leg_near_red', 'hs_leg_l_red', 'hs_leg_r_red', ...(META.flow ? ['h_flow'] : []), ...(META.look ? ['h_look', 'h_look_front'] : []), ...(META.whirl ? ['fx_whirl'] : []), ...(META.hs ? ['fx_spin', ...Object.keys(META.hs).map(k => 'hs_' + k)] : []), ...(META.split_f ? ['h_split_f', 'h_split_b'] : []), ...Object.entries(META.view || {}).flatMap(([v, o]) => Object.keys(o).map(n => `v_${v}_${n}`)), 'bg_plaza', 'bg_hall', 'bg_tower', 'bg_throne', 'fx_impact', 'fx_slash', 'fx_petal', ...SG.list, ...Object.keys(META.spr), 'bat_fly', 's_wind', 's_thrust', ...(META.walk ? ['s_top', 's_leg_far', 's_leg_near', ...(META.walk.knight ? ['k_top', 'k_leg_f', 'k_leg_b'] : [])] : []), ...Object.keys(META.knight || {}).filter(k => k !== 'pivot')];
  await Promise.all(['500 20px HongSans', '700 20px HongSans', '900 20px HongSans', '700 20px HongTitle', '900 20px HongTitle'].map(f => document.fonts.load(f, '紅').catch(() => {})));
  await Promise.all([...n.map(k => load(k, `art/${k}.webp${V}`)), loadFoes(load, V), loadOutfits(load, V, (PART.out || OUT).filter(k => !PART.demo || k !== 'bloodmoon')), loadKin(load, V, IMG), loadPose(load, V), PART.crew && loadCrew(load, V), PART.sea && loadLevi(load, V), PART.sea && loadRaid(load, V), PART.fly && loadSky(load, V), loadLegs(load, V, IMG), ...extra]); if (IMG.fx_whirl) Object.assign(IMG.fx_whirl, { ratio: META.whirl[0], cx: .5, cy: .5 });
}

// ---------- 聲音：MV 配樂＋合成音效 ----------
const Snd = {
  ac: null, cur: null, tr: {},
  // 標題音樂：瀏覽器擋自動播放時，第一次點擊或按鍵再播一次；切到別的視窗先停
  wake() { const a = this.tr.title; if (this.ac?.state === 'suspended') this.ac.resume(); if (this.cur === 'title' && a?.paused && !document.hidden) { this.up(a); a.play().catch(() => {}); } },
  init() { if (this.ac) { if (this.ac.state === 'suspended') this.ac.resume(); return; } try { this.ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: .04 }); } catch { return; } this.ac.onstatechange = () => this.route(); this.route();
    const b = this.noise = this.ac.createBuffer(1, this.ac.sampleRate, this.ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.out = this.ac.createGain(); this.out.gain.value = this.sv * .95; const cp = this.ac.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 5; cp.attack.value = .003; cp.release.value = .16; this.out.connect(cp).connect(this.ac.destination); this.load(); },
  // 音樂經過音量節點：換曲、暫停、重擊壓低都用漸變，不會一格一格跳出雜音
  want() { return clamp(.8 * this.mv * (1 - .35 * Math.min(1.6, this.dk)), 0, 1); },
  route() { if (this.ac?.state !== 'running') return; for (const k in this.tr) { const a = this.tr[k]; if (a.g) continue; try { const g = this.ac.createGain(); g.gain.value = a.off ? 0 : this.want(); this.ac.createMediaElementSource(a).connect(g).connect(this.ac.destination); a.g = g.gain; a.volume = 1; } catch {} } },
  up(a) { clearTimeout(a.off); a.off = 0; this.route(); if (a.g) { if (a.paused) a.g.setValueAtTime(0, this.ac.currentTime); a.w = this.want(); a.g.setTargetAtTime(a.w, this.ac.currentTime + .01, .03); } else a.volume = this.want(); },
  down(a) { if (a.off) return; if (!a.g) return a.pause(); a.g.setTargetAtTime(0, this.ac.currentTime, .025); a.off = setTimeout(() => { a.off = 0; a.pause(); }, 160); },
  music(n) { if (this.cur === n) return; if (this.tr[this.cur]) this.down(this.tr[this.cur]); this.cur = n; if (!n) return;
    const a = this.tr[n] ||= Object.assign(new Audio(`media/${n === 'title' ? PART.titleMusic : n}.mp3${V}`), { loop: !['ending', 'finisher'].includes(n) }); this.up(a); a.currentTime = 0; a.play().catch(() => {}); },
  pause(p) { const a = this.tr[this.cur]; if (a) p ? this.down(a) : (this.up(a), a.play().catch(() => {})); },
  // 一個聲音的音量曲線：頭尾淡入淡出，避免硬切的「啪、滋」聲
  env(g, v, n, t, a = .003, z = .014) { g.setValueAtTime(0, n); g.linearRampToValueAtTime(v, n + a); g.setValueAtTime(v, Math.max(n + a, n + t - z)); g.linearRampToValueAtTime(0, n + t - .001); },
  tone(f0, f1, t, v = .3, type = 'sine', at = 0) { const c = this.ac; if (!c) return; const o = c.createOscillator(), g = c.createGain(), n = c.currentTime + .004 + at; o.type = type; o.frequency.setValueAtTime(f0, n); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), n + t); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .006); g.gain.exponentialRampToValueAtTime(.001, n + t); g.gain.linearRampToValueAtTime(0, n + t + .02);
    if (type === 'sawtooth') { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = Math.min(900, Math.max(f0, f1) * 2.2); f.Q.value = .4; o.connect(f).connect(g); } else o.connect(g); g.connect(this.out); o.start(n); o.stop(n + t + .03); },
  hiss(f0, f1, t, v = .3) { const c = this.ac; if (!c) return; const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), n = c.currentTime + .004; s.buffer = this.noise; f.type = 'bandpass'; f.Q.value = 1.1; f.frequency.setValueAtTime(f0, n); f.frequency.exponentialRampToValueAtTime(f1, n + t); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .006); g.gain.exponentialRampToValueAtTime(.001, n + t * .94); g.gain.linearRampToValueAtTime(0, n + t); s.connect(f).connect(g).connect(this.out); s.start(n, Math.random() * .3, t); },
  // 取樣音效：sfx.wav 一個檔、sfx.json 切點；同名多個版本輪流播，音高略微變化，左右聲道跟著位置
  LP: { slash: 7000, uiMove: 4000 },   // 雜訊類音效收掉刺耳的高頻
  buf: null, cut: null, lastT: {}, mv: .7, sv: .8, dk: 0,
  async load() { try { const [j, w] = await Promise.all([fetch('media/sfx.json' + V).then(q => q.json()), fetch('media/sfx.wav' + V).then(q => q.arrayBuffer())]); this.buf = await this.ac.decodeAudioData(w); this.cut = j; } catch {} },
  level(m, f) { this.mv = m; this.sv = f; if (this.out) this.out.gain.value = f * .95; this.vol(); }, vol() { const a = this.tr[this.cur]; if (!a || a.off) return; const w = this.want(); if (!a.g) { a.volume = w; return; } if (Math.abs(w - (a.w ?? -1)) < .02 && this.dk > 0) return; a.w = w; a.g.setTargetAtTime(w, this.ac.currentTime + .02, .07); },
  duck(v) { this.dk = Math.max(this.dk, v); }, voice(d) { this.dk = Math.max(this.dk, 1.2 + d * 2.2); }, tick(dt) { if (this.dk > 0) { this.dk = Math.max(0, this.dk - dt * 2.2); this.vol(); } },
  play(n, x, v = 1, rate = 1) { const c = this.ac, k = this.cut?.[n]; if (!c || !k) return false; const t = c.currentTime + .004; if (t - (this.lastT[n] || -1) < .035) return true; this.lastT[n] = t; const [o, d] = k[Math.random() * k.length | 0], q = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner(); q.buffer = this.buf; const rt = q.playbackRate.value = rate * (.94 + Math.random() * .12); this.env(g.gain, v, t, d / rt); p.pan.value = x === undefined ? 0 : clamp((x - G.cam.x - 640) / 950, -.8, .8); const lp = this.LP[n]; if (lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; f.Q.value = .5; q.connect(f).connect(g); } else q.connect(g); g.connect(p).connect(this.out); q.start(t, o, d); return true; },
  fx(n, x, v, r = 1) { const A = { swing: 'swingL', hit: 'kick', big: 'heavy', parry: 'block' }[n] || n; if (n === 'big') { this.duck(1); SYS?.rumble(.9, .6, 220); } else if (n === 'hurt') SYS?.rumble(.7, .7, 180); else if (n === 'hit') SYS?.rumble(.15, .35, 60);
    if (this.play(A, x, v, r)) return; ({ jump: () => this.hiss(400, 900, .1, .12), pick: () => { this.tone(880, 890, .15, .2); this.tone(1320, 1330, .25, .2, 'sine', .08); }, break: () => { this.play('stone', x, .7) || this.hiss(3000, 700, .25, .5); },
      bell: () => [1, 2.02, 2.76, 5.4].forEach((m, i) => this.tone(196 * m, 195 * m, 3.4 / (1 + i * .5), .42 / (1 + i))), gate: () => { this.tone(96, 150, .75, .16, 'sawtooth'); this.hiss(420, 1500, .7, .2); setTimeout(() => this.fx('stone'), 720); } }[n] || (() => {}))(); },
};

// ---------- 輸入 ----------
const keys = {}, press = {}, KEY = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', Space: 'jump', KeyK: 'jump', KeyX: 'jump', KeyJ: 'atk', KeyZ: 'atk', KeyL: 'dash', ShiftLeft: 'dash', ShiftRight: 'dash', KeyC: 'dash', KeyU: 'storm', KeyV: 'storm', KeyI: 'mill', KeyB: 'mill', KeyH: 'hyaku', KeyN: 'hyaku', KeyO: 'ult', KeyQ: 'ult', KeyE: 'check', KeyF: 'check', Escape: 'pause', KeyP: 'pause' };
const setKey = (k, d) => { if (d && !keys[k]) press[k] = .14; keys[k] = d; };
addEventListener('keydown', e => { const k = KEY[e.code]; if (video.on && !e.repeat && ['Escape', 'Enter', 'Space'].includes(e.code)) { e.preventDefault(); video.end(); return; } if (G.mode === 'pvp') { if (k === 'pause' && !['KeyP'].includes(e.code)) { if (!e.repeat) pause(); } else if (pvp.key(e.code, true) || k) e.preventDefault(); return; }
  if (G.mode === 'talk') { e.preventDefault(); if (e.code === 'Escape') talk.skip(); else if (e.code === 'KeyT') { if (!e.repeat) talk.auto(); } else if (!e.repeat && (k || e.code === 'Enter')) talk.next(); return; }
  if (G.mode === 'siege') { if (k === 'pause') { if (!e.repeat) pause(); } else if (siege.key(e.code, true)) e.preventDefault(); return; }
  if (G.mode === 'raid') { if (k === 'pause') { if (!e.repeat) pause(); } else if (raid.key(e.code, true)) e.preventDefault(); return; }
  if (!k || G.mode !== 'play') return; e.preventDefault(); if (k === 'pause') { if (!e.repeat) pause(); } else if (!e.repeat) setKey(k, true); });
addEventListener('keyup', e => { const k = KEY[e.code]; siege?.key(e.code, false); raid?.key(e.code, false); if (pvp) pvp.key(e.code, false); if (k) setKey(k, false); });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; pvp?.release(); raid?.release(); if (['play', 'pvp', 'siege', 'raid'].includes(G.mode) && !G.test) pause(); });

$('turn').onclick = () => { $('turn').classList.add('no'); try { const q = document.documentElement.requestFullscreen?.(); q?.then(() => screen.orientation?.lock?.('landscape')).catch(() => {}); } catch {} };
const take = k => press[k] > 0 && ((press[k] = 0), true);

// ---------- MV 片段演出 ----------
const video = { on: false, cb: null,
  play(name, cb, sound) { this.on = true; this.cb = cb; vd.muted = !sound; vd.volume = SET.mov / 10; vd.src = `media/${name}.mp4${V}`; vd.style.display = 'block'; skip.style.display = 'block'; const p = vd.play(); if (p) p.catch(() => { vd.muted = true; vd.play().catch(() => this.end()); }); },
  end() { if (!this.on) return; this.on = false; vd.pause(); vd.style.display = skip.style.display = 'none'; const c = this.cb; this.cb = null; c && c(); } };
vd.onended = () => video.end(); vd.onerror = () => video.on && video.end(); skip.onclick = () => video.end();
let SYS = null;
const seq = (list, cb) => list.length ? video.play(list[0], () => seq(list.slice(1), cb)) : cb();

// ---------- 遊戲狀態 ----------
const store = { get() { try { return JSON.parse(localStorage.getItem(PART.key) || 'null'); } catch { return null; } }, set(v) { if (G.replay) return; /* 打王回顧不動主線存檔 */ try { localStorage.setItem(PART.key, JSON.stringify(v)); } catch {} } };
const G = window.GAME = { mode: 'load', t: 0, flags: {}, cam: { x: 0, y: 0 }, shake: 0, stop: 0, slow: 0, fx: [], parts: [], shots: [], drops: [], foes: [], items: [], texts: [], boss: null, step, keys, press, setKey };
let siege, raid, rig, P, R, pvp, hero = 'hong', CLIPS = CL0, hrig = null;
const OUTFIT_KEY = 'hong-outfits-v1';
const gotOutfits = () => { let s = []; try { s = JSON.parse(localStorage.getItem(OUTFIT_KEY) || '[]'); } catch {} return [...new Set([...s, ...Object.keys(HEROES).filter(k => G.flags['outfit_' + k])])]; };
function unlockOutfit(k) { if (!HEROES[k]) return; G.flags['outfit_' + k] = 1; try { const s = gotOutfits(); if (!s.includes(k)) s.push(k); localStorage.setItem(OUTFIT_KEY, JSON.stringify(s)); } catch {} }
// 換裝：故事模式與 PK 共用；觸控按鈕的字跟著換
const availHeroes = () => (PART.heroes ? PART.heroes(prog.get(), NG, gotOutfits()) : Object.keys(HEROES)).filter(h => h === 'hong' || (DATA[h] && (!PART.out || PART.out.includes(h))));
function setHero(h, keep, force) { const ok = HEROES[h] && (h === 'hong' || (DATA[h] && (force || G.test || availHeroes().includes(h)))); hero = G.hero = ok ? h : 'hong'; if (P) { P.dform = 0; P.dfBurst = 0; } CLIPS = MOVES[hero] || CL0; hrig = OUT.includes(hero) && DATA[hero] ? outfitRig(hero, 0, IMG) : null; G.labels(hero); if (keep) try { localStorage.setItem(PART.key + '-hero', hero); } catch {} }
const fresh = () => ({ x: 160, y: 600, vx: 0, vy: 0, dir: 1, pdir: 1, turnT: 0, turnFrom: 1, land: 0, jbuf: 0, brake: 0, gliding: 0, glideLeft: 1.15, glideTap: 0, hp: 100, max: 100, en: 40, ground: true, jumps: 0, act: null, at: 0, combo: 0, lock: 0, inv: 0, dash: 0, dcd: 0, coy: 0, ph: 0, pose: LOCO.idle(0), ghosts: [], hurt: 0, dead: 0, flash: 0 });

function enter(id, at, dir = 1) { if (PART.fly && id === FLY.room && R?.id === FLY.from && !G.flags.flown && !G.replay && G.mode !== 'title') { G.card = null; G.shots = []; P.vx = 0; return talk.start('raid', () => { raidCp(); dive(); }); }
  const D = ROOMS[id], prev = R, fromSec = !!(prev?.secret === id && G.secHold?.id === id);
  if (D.secret && prev && prev.id === D.secret) G.secHold = { id: prev.id, foes: G.foes.filter(f => !f.dead && f.hp > 0), items: G.items.filter(i => !i.gone), bars: prev.bars, S: prev.S, on: prev.on, chase: G.chase }; else if (!fromSec) G.secHold = null;
  R = { id, ...D, doors: D.doors.map(d => ({ ...d, x: d.gate ? Math.min(d.x, D.w - 132) : d.x, o: 0 })), bars: D.S.filter(s => s[4]?.startsWith('bar:')).map(s => ({ s, o: G.flags[s[4].slice(4)] ? 1 : 0, snd: G.flags[s[4].slice(4)] })), H: beasts.setup(D), S: D.S.filter(s => !(s[4] === 'wall' && G.flags[wallKey(id, s)]) && !(s[4]?.startsWith('bar:') && G.flags[s[4].slice(4)])), tide: D.tide, P: D.P.map(p => ({ m: p[6], px: p[0], py: p[1], x: p[0], y: p[1], w: p[2], bx: p[0], by: p[1], ax: p[3] || 0, ay: p[4] || 0, T: p[5] || 0 })), t: 0 };
  G.room = R; P.x = at[0]; P.y = at[1]; P.dir = dir; P.vx = P.vy = 0; P.act = null; P.dash = 0; P.on = null; P.safe = null; P.carry = 0;
  G.fx = []; G.shots = []; G.drops = []; G.texts = []; G.boss = null; G.summons = []; CHN.reset();
  const hold = fromSec ? G.secHold : null; if (fromSec) { G.secHold = null; R.S = hold.S; R.bars = hold.bars; R.on = hold.on; P.inv = Math.max(P.inv, 1.2); }
  G.foes = hold ? hold.foes : D.foes.filter(f => !(f[3] && G.flags[id + f[3]])).map(f => spawn(...f));
  if (hold) for (const f of G.foes) { const fl = f.fly || f.k === 'bat' || f.k === 'wraith'; if (['wind', 'act', 'thrust', 'dive'].includes(f.st)) { f.st = 'idle'; f.vx = 0; } if (Math.abs(f.x - at[0]) < 560 && Math.abs(f.y - at[1]) < 340) f.t = Math.max(f.t || 0, 1.6); if (Math.abs(f.x - at[0]) < (fl ? 380 : 320) && Math.abs(f.y - at[1]) < (fl ? 320 : 170)) { if (Math.abs(f.hx - at[0]) >= (fl ? 380 : 320)) f.x = f.hx; else { const s = f.x < at[0] ? -1 : 1, nx = clamp(at[0] + s * (fl ? 400 : 330), 80, R.w - 80); if (fl || floorAt(nx, f.y, 12) !== null) f.x = nx; } } }
  else for (const f of G.foes) if (Math.abs(f.x - at[0]) < 420 && Math.abs(f.y - at[1]) < 320) f.t = Math.max(f.t || 0, 1.2);
  G.items = hold ? hold.items.filter(i => !i.gone && !G.flags[id + i.k + i.x] && !(i.k === 'rift' && G.flags[i.v || ('rift_' + id)])) : D.items.filter(i => !G.flags[id + i[0] + i[1]] && !(i[0] === 'tag' && (G.replay || G.sec?.includes('tag:' + id))) && !(i[0] === 'skill' && RW.has(i[3])) && !(i[0] === 'rift' && (G.flags[i[3] || ('rift_' + id)] || G.replay)) && !(i[0] === 'relic' && G.flags.relic)).map(i => ({ k: i[0], x: i[1], y: i[2], v: i[3], v2: i[4], t: rnd(0, 6) }));
  G.fade = 1; G.title = fromSec ? 0 : 3.2; RW.enter(id); if (hold?.chase) { G.chase = hold.chase; if (!G.chase.end) G.chase.x = Math.min(G.chase.x, P.x - 470); } PAN.enter(R); TIDE.enter(R); STAT.enter(); beasts.crew.yo.enter(); ORCA.enter(); cam(1, true); Snd.music(D.boss && !G.bossSeen ? null : D.music);
  const T = (d) => { if (!G.heard[id] && talk.has(id)) { G.heard[id] = 1; talk.start(id, d); } else d(); };
  if (D.boss && D.boss !== 1) { if (id === 'n3') G.flags.form = 4; G.boss = D.boss === 'demon' && G.flags.form ? beasts.form(id === 'd4' ? Math.min(3, G.flags.form) : G.flags.form) : beasts.boss((k => { while (NEXT[k] && G.flags[NEXT[k]]) k = NEXT[k]; return k; })(D.boss)); T(() => { G.bossSeen = 1; Snd.music(G.boss.form > 2 || /cap3|levi/.test(G.boss.kind) ? 'demon3' : D.music); G.boss.wait = Math.max(1.1, G.morph || 0); Snd.fx('big'); G.shake = 14; }); return; }
  if (D.boss) { G.boss = makeBoss(); if (!G.bossSeen) { G.bossSeen = 1; G.mode = 'cut'; Snd.music('boss'); seq(['eye'], () => { G.mode = 'play'; T(() => { Snd.music('boss'); G.boss.wait = 1.6; }); }); } }
  else T(() => {});
}
// 房間走到一半的劇情（劇本代號＝房間_m）：站穩、附近沒有怪、不在圍攻戰裡才播，不會打斷戰鬥
function midTalk() {
  const k = R.id + '_m'; if (G.heard[k] || G.replay || G.boss || R.on || !P.ground || P.act || P.on || P.hurt > 0 || P.dead || P.inv > 0 || !talk.has(k)) return;
  const u = R.h > 1000 ? (R.down ? P.y / R.h : 1 - P.y / R.h) : P.x / R.w; if (u < .56 || G.shots.some(s => s.foe) || G.foes.some(f => !f.dead && Math.abs(f.x - P.x) < 420 && Math.abs(f.y - P.y) < 300)) return;
  G.heard[k] = 1; for (const q in press) press[q] = 0; P.vx = 0; talk.start(k, () => { P.inv = Math.max(P.inv, 1); });
}
const keepRun = () => ({ pan: G.pan || 0, learn: G.learn, pw: G.pw || 0, sec: G.sec || [] });
function save(x, y) { G.cp = { room: R.id, x, y, flags: { ...G.flags }, max: P.max, ...keepRun(), heard: { ...G.heard }, t: G.t, hero, at: Date.now(), img: saves.shot() }; store.set(G.cp); }
// 手動存檔的內容：平常記現在站的位置與體力；關主戰、圍攻戰或人在半空中，記上一個音樂盒
function snap() { const c = G.cp, at = !(G.boss && !G.boss.dead) && !R.on && P.ground && !P.on && P.hp > 0; const o = at ? { room: R.id, x: P.x, y: P.y, flags: { ...G.flags }, max: P.max, hp: P.hp, en: P.en, ...keepRun(), heard: { ...G.heard } } : { ...c }; delete o.img; o.t = G.t; return [o, at]; }
const SIEGE = CHAPTERS.findIndex(c => c.siege);
function loadGame(cp, h) { Snd.pause(0); if (G.replay) { if (cp === G.cp) return REC.go(G.replay); G.replay = 0; } if (h) setHero(h, 1); G.t = cp.t || 0; G.sg = G.rd = null; if (cp.raid) { G.cp = { ...cp, hero }; store.set(G.cp); G.boss = null; G.foes = []; G.flags = { ...cp.flags }; G.heard = { ...cp.heard }; G.sec = cp.sec || []; G.pan = cp.pan ?? 1; G.pw = cp.pw || 0; G.learn = !!cp.learn; G.ch = chapterOf(FLY.room); for (const k in press) press[k] = 0; for (const k in keys) keys[k] = false; G.labels(hero); ui.className = 'hide'; return dive(); } if (cp.front || cp.room === 'n2') { G.cp = { ...cp, front: 1, hero }; store.set(G.cp); G.flags = { ...cp.flags }; G.heard = { ...cp.heard }; for (const k in press) press[k] = 0; for (const k in keys) keys[k] = false; G.labels(hero); return faceOff(cp.max || 160); } G.run = null; if (cp.siege) { G.cp = cp; store.set(cp); return chapter(SIEGE, cp.max ? cp.max - baseMax(SIEGE) + baseMax(SIEGE - 1) : 0); } store.set({ ...cp, hero, at: Date.now() }); start(cp); }
const roomInfo = cp => cp ? cp.raid ? { ch: CHAPTERS[chapterOf(FLY.room)].n, room: FLY.n, bg: IMG[FLY.bg]?.src } : cp.siege ? { ch: CHAPTERS[SIEGE].n, room: '攻城戰', bg: IMG.bg_plaza?.src } : { ch: CHAPTERS[chapterOf((cp.room || '').split('~')[0])]?.n || '', room: ROOMS[cp.room]?.name || '', bg: (IMG[ROOMS[cp.room]?.bg] || IMG[backup(cp.room)])?.src } : {};
function start(cp) {
  G.rd = null;
  P = G.P = fresh(); STAT.reset(); G.flags = cp ? { ...cp.flags } : {}; G.heard = { ...(cp?.heard || {}) }; G.ch = Math.max(0, chapterOf((cp?.room || PART.first).split('~')[0])); G.learn = !!cp?.learn && !G.replay; G.pw = cp?.pw || 0; G.sec = cp?.sec || []; G.pan = cp?.pan ?? PART.pan0(G.ch); G.card = G.lesson = G.chase = G.secHold = null; tutor.stop(); G.bossSeen = G.replay ? 1 : 0; for (const k in press) press[k] = 0; for (const k in keys) keys[k] = false;
  if (cp) { P.max = cp.max || 100; P.hp = cp.hp || P.max; if (cp.en !== undefined) P.en = cp.en; } if (PART.relic(G.ch)) G.flags.relic = 1;
  G.cp = cp || { room: PART.first, x: 160, y: 600, flags: {}, max: 100 }; ui.className = 'hide'; G.mode = 'play'; G.labels(hero); hrig?.res(.185); enter(G.cp.room, [G.cp.x, G.cp.y]);
}

// ---------- 敵人 ----------
const LANCE = 165, FOE = { soldier: { hp: 34, w: 46, h: 186, dh: 216, dmg: 14 }, bat: { hp: 12, w: 60, h: 72, dh: 128, dmg: 9 }, wraith: { hp: 26, w: 54, h: 168, dh: 208, dmg: 11 } };
const wallKey = (id, s) => id === 'hall' ? 'wall' : id + 'wall' + s[0];
const spawn = (k, x, y, tag) => KIND[k] ? beasts.make(k, x, y, tag) : ({ k, ...FOE[k], x, y, hx: x, hy: y, vx: 0, vy: 0, dir: -1, st: 'idle', t: rnd(0, 1.5), a: rnd(0, 6), flash: 0, mx: FOE[k].hp });
const foeBox = f => f.k === 'boss' ? bossBox(f) : f.k === 'soldier' || f.gd ? [f.x - f.w / 2, f.y - f.h, f.x + f.w / 2, f.y] : [f.x - f.w / 2, f.y - f.h / 2, f.x + f.w / 2, f.y + f.h / 2];
const plBox = () => [P.x - 16, P.y - (P.crouch || P.dash > 0 ? 96 : 150), P.x + 16, P.y];
function updFoe(f, dt) {
  f.t -= dt; f.a += dt; f.flash = Math.max(0, f.flash - dt); if (f.recoil) f.recoil *= Math.exp(-16 * dt); const dx = P.x - f.x, dy = P.y - 90 - f.y, near = Math.abs(dx) < 420 && Math.abs(P.y - f.y) < 260;
  if (f.gd) return beasts.foe(f, dt);
  if (f.k === 'soldier') {
    f.vy += GRAV * dt; const spd = 62;
    if (f.st === 'stun') { f.vx *= Math.pow(.02, dt); if (f.t <= 0) { f.st = 'idle'; f.t = .2; } }
    else if (f.st === 'wind') { f.vx = 0; if (f.t <= 0) { f.st = 'thrust'; f.t = .3; f.vx = f.dir * 150; f.did = 0; Snd.fx('slash', f.x, .8); } }
    else if (f.st === 'thrust') { const rc = LANCE * Math.min(1, (.3 - f.t) / .07 * .5 + .5); if (!f.did && f.t < .28 && hitBox([f.x + (f.dir > 0 ? 24 : -rc), f.y - 126, f.x + (f.dir > 0 ? rc : -24), f.y - 88], plBox())) f.did = hurt(f.dmg, f.dir); if (f.t <= 0) { f.st = 'rest'; f.t = .75; } }
    else if (f.st === 'rest') { f.vx *= Math.pow(.01, dt); if (f.t <= 0) f.st = 'idle'; }
    else if (near) { f.dir = Math.sign(dx) || 1; f.vx = Math.abs(dx) > 145 ? f.dir * spd * 1.5 : 0; if (Math.abs(dx) < 185 && Math.abs(P.y - f.y) < 90 && f.t <= 0) { f.st = 'wind'; f.t = .48; Snd.fx('warn'); } }
    else { f.vx = f.dir * spd * .6; if (Math.abs(f.x - f.hx) > 110) f.dir = Math.sign(f.hx - f.x); }
    const nx = f.x + f.vx * dt, foot = floorAt(nx + Math.sign(f.vx) * 24, f.y); if (f.vx && f.ground && !foot) { f.vx = 0; if (!near) f.dir *= -1; } else if (!solidAt(nx + Math.sign(f.vx) * 22, f.y - 40)) f.x = nx; else if (!near) f.dir *= -1;
    f.y += f.vy * dt; f.ground = false; const fl = floorAt(f.x, f.y, f.vy * dt + 4); if (fl !== null && f.vy >= 0) { f.y = fl; f.vy = 0; f.ground = true; }
    if (f.y > R.h + 200) f.hp = 0;
  } else if (f.k === 'bat') {
    if (f.st === 'stun') { f.x += f.vx * dt; f.y += f.vy * dt; if (f.t <= 0) f.st = 'idle'; }
    else if (f.st === 'dive') { f.x += f.vx * dt; f.y += f.vy * dt; f.vy -= 620 * dt; if (f.t <= 0) { f.st = 'idle'; f.t = rnd(1, 1.8); } }
    else { const tx = near ? P.x - Math.sign(dx) * 190 : f.hx; f.x += clamp(tx - f.x, -1, 1) * 80 * dt; f.y = lerp(f.y, (near ? Math.min((P.gy ?? P.y) - 195, f.hy + 100) : f.hy) + Math.sin(f.a * 3) * 18, 2 * dt); f.dir = Math.sign(dx) || 1; if (near && f.t <= 0) { f.st = 'dive'; f.t = .85; f.vx = clamp(dx * 1.5, -400, 400); f.vy = clamp(dy * 1.5 + 260, 100, 520); } }
  } else {
    if (f.st === 'stun') { f.x += f.vx * dt; f.vx *= .92; if (f.t <= 0) { f.st = 'idle'; f.t = 1; } }
    else { f.dir = Math.sign(dx) || 1; f.y = f.hy + Math.sin(f.a * 1.6) * 26; f.x = lerp(f.x, near ? f.hx + clamp(dx * .3, -80, 80) : f.hx, dt); if (Math.hypot(dx, dy) < 620 && f.t <= 0 && P.ground && !beasts.nearPit(P.x) && beasts.rangedBusy(f) < 1) { f.t = 2.5; const l = Math.hypot(dx, dy) || 1; G.shots.push({ foe: 1, k: 'orb', x: f.x + f.dir * 40, y: f.y, vx: dx / l * 250, vy: dy / l * 250, r: 15, t: 3.4, dmg: f.dmg }); Snd.fx('warn'); } }
  }
  if (f.st !== 'stun' && f.st !== 'thrust' && hitBox(foeBox(f), plBox())) hurt(f.dmg * .7, Math.sign(dx) || 1);
}
// 打到什麼東西就發什麼聲音；倒下時再叫一聲
const MAT = f => /^(sailor|puppet|rust|mate|shipg)$/.test(f.kind || f.k) ? 'bone' : /^(crab|guard|cap1|fencer|punch|grand|cuckoo|gearg)$/.test(f.kind || f.k) ? 'metal' : /^(bone|arch|axe|bsw|bird|horse|king2?)$/.test(f.kind || f.k) ? 'bone' : /^(soldier|boss|wtk|tank|golem)$/.test(f.kind || f.k) ? 'metal' : /^(colossus|astone)$/.test(f.kind || f.k) ? 'stone' : '';
const CRY = f => { const k = f.kind || f.k; if (/^(shark|eel|mimic|lamp|yoru|octo|isopod|worm)$/.test(k)) return 'growl'; if (/^(bomber|harpoon)$/.test(k)) return 'goblin'; if (/^(shipg|eyes|whale|heart|kraken|cthu|cap3|levi)$/.test(k)) return 'troll'; return MAT(f) === 'bone' ? 'rattle' : /^(wolf|w..|asn|werewolf|dire)$/.test(k) ? 'growl' : /^(gob|gobb|gred|gmage|gxb|grider|elder)$/.test(k) ? 'goblin' : /^(brute|giant|tank|troll|colossus|golem)$/.test(k) ? 'troll' : k === 'bat' ? 'flap' : ''; };
G.cry = f => { const c = CRY(f); if (c) Snd.fx(c, f.x, f.mini || f.kind ? .9 : .6); };
function hitFoe(f, dmg, dir, launch, hx, hy, tier) {
  const mat = MAT(f), tr = tier ?? (dmg > 15 ? 3 : dmg < 7 ? 0 : dmg > 11 ? 2 : 1); if (mat) Snd.fx(mat, f.x, tr >= 3 ? .95 : tr >= 2 ? .72 : .55);
  dmg *= STAT.hitK(f); dmg *= (G.ch > 4 && G.mode === 'play' ? 1.15 : 1) * (1 + .03 * (G.pw || 0)); RW.hit(); if (f.guard && dir === -f.dir && !/act|rest|stun/.test(f.st) && dmg < 60) { dmg *= .4; text(f.x + f.dir * 40, f.y - f.h * .6, '擋', '#bfe4ff', 26); Snd.fx('parry'); } if (f.frz && dmg < 60) { dmg *= .3; f.nk = (f.nk || 0) + 1; text(f.x, f.y - f.h * .7, '石頭', '#e6e2d6', 24); Snd.fx('parry'); } f.hp -= dmg; f.flash = .065; f.recoil = Math.max(f.recoil || 0, tr >= 3 ? 1 : tr === 2 ? .72 : .42); f.rdir = dir; const b = foeBox(f); burst(hx ?? f.x, hy ?? (b[1] + b[3]) / 2, dmg, tr, dir); CHN.hit(f.x - G.cam.x, b[1] - 8 - G.cam.y, dmg, G.rift ? 2 : /ult/.test(P.act || '') ? 1 : 0, SET.num);
  if (f !== G.boss && !(f.frz && f.hp > 0) && !(f.hv && (f.st === 'wind' || f.st === 'act' || dmg < 12))) { f.st = 'stun'; f.t = tr >= 3 ? .42 : .34; f.vx = dir * (f.hv ? (tr >= 3 ? 95 : 60) : (f.k === 'soldier' || f.gd ? 190 : 260) * (tr >= 3 ? 1.25 : 1)); if (launch) f.vy = f.hv ? -140 : -450; else if (f.k === 'bat') f.vy = -60; }
  if (f.hp <= 0 && f !== G.boss) { f.dead = 1; const ko = hasPose('ko_' + f.k) ? f.k : f.fly ? '' : /goblin|wolf|werewolf|skeleton|troll/.exec([f.r, f.body, f.m, f.k].join())?.[0]; if (ko) (G.lie ||= []).push({ k: ko === 'wolf' ? 'werewolf' : ko, x: f.x, y: f.y, dir: f.dir, h: f.gd ? f.h : f.dh || f.h, t: 0, g: hasPose('ko_' + f.k) ? 0 : f.gear, m: f.m }); beasts.killed(f); RW.kill(); G.cry(f); if (!CRY(f)) Snd.fx('break', f.x); G.fx.push({ k: 'impact', x: f.x, y: (b[1] + b[3]) / 2, s: 300, t: 0, T: .5 }); for (let i = 0; i < 22; i++) ember(f.x + rnd(-30, 30), rnd(b[1], b[3])); if (Math.random() < .36) drop(f.x, b[1] + 30, Math.random() < .3 ? 'heart' : 'energy'); }
}

// ---------- 魔王：惡魔騎士 ----------
const makeBoss = () => ({ k: 'boss', x: 1500, y: 600, vx: 0, vy: 0, dir: -1, hp: 1200, mx: 1200, w: 120, h: 280, st: 'idle', t: 1, a: 0, arm: 0, tilt: 0, flash: 0, poise: 0, phase: 1, wait: 99, last: '' });
const bossHit = (h, b) => { const z = b.kind && beasts.zones(b); return z ? z.some(q => hitBox(h, q)) : hitBox(h, bossBox(b)); };   // 龍有好幾個打得到的部位
const bossBox = b => b.kind ? beasts.bossBox(b) : [b.x - b.w / 2, b.y - b.h, b.x + b.w / 2, b.y];
// 碰到 boss 的身體就會受傷（閃避中、剛被打到的無敵時間不算；「破綻」時不算，讓玩家可以貼上去打）
function touchBoss(b) { if (!b || b.dead || b.wait > 0 || b.st === 'stagger' || b.sunk || b.vis === 0) return;
  const z = b.kind && beasts.zones(b), B = bossBox(b), L = z ? b.form === 4 ? z.slice(0, 2) : z : b.form === 3 ? [[B[0], B[1], B[2], B[3] - 60], ...(b.hit || [])] : [B], me = plBox();
  for (const q of L) { const W = q[2] - q[0], w = Math.max(W * (z ? .3 : .13), W / 2 - 72), h = (q[3] - q[1]) * (z ? .22 : .1); if (hitBox([q[0] + w, q[1] + h, q[2] - w, q[3]], me)) { hurt(10, Math.sign(P.x - (q[0] + q[2]) / 2) || 1); return; } } }
function updBoss(b, dt) {
  if (BULT.step(b, dt)) return;
  if (b.kind) return beasts.upd(b, dt);
  b.a += dt; b.flash = Math.max(0, b.flash - dt); if (b.wait > 0) { b.wait -= dt; return; } b.t -= dt;
  const dx = P.x - b.x, d = Math.abs(dx), fast = b.phase > 2 ? .68 : b.phase > 1 ? .76 : 1, arm = (to, k = 9) => b.arm = lerp(b.arm, to, 1 - Math.exp(-k * dt)); let tilt = 0;
  const strike = (x0, x1, y0, y1, dmg) => { if (!b.did && hitBox([b.x + (b.dir > 0 ? x0 : -x1), b.y - y1, b.x + (b.dir > 0 ? x1 : -x0), b.y - y0], plBox())) b.did = hurt(dmg, b.dir); };
  const go = (st, t) => { b.st = st; b.t = t; b.did = 0; };
  if (b.phase === 1 && b.hp < b.mx * .67) { b.phase = 2; b.poise = 0; b.ultQueued = 1; G.shots = []; go('idle', 1.4); b.vx = 0; G.mode = 'cut'; seq(['phase2'], () => { G.mode = 'play'; G.shake = 20; Snd.fx('big'); P.inv = 1.2; drop(P.x, 420, 'heart'); }); return; }
  if (b.phase === 2 && b.hp < b.mx * .33 && b.y >= 600) { b.phase = 3; b.poise = 0; b.ultQueued = 1; G.shots = []; go('rain1', 1); b.vx = 0; G.shake = 26; Snd.fx('big'); banner('深淵解放', '最後的衛兵也醒了'); for (const [k, x, y] of [['soldier', 160, 600], ['soldier', 1740, 600], ['bat', 500, 250], ['bat', 1400, 250]]) { G.foes.push(spawn(k, x, y)); } drop(P.x, 420, 'heart'); return; }
  if (b.st === 'idle') { b.dir = Math.sign(dx) || b.dir; arm(0, 5); b.vx = d > 230 ? b.dir * (b.phase > 1 ? 170 : 115) : 0; tilt = b.vx ? 4 : 0;
    if (b.t <= 0) { let o = d < 300 ? ['slash', 'slash', 'wave', 'leap'] : ['wave', 'charge', 'leap', 'charge']; if (b.phase > 1) o.push('rain'); o = o.filter(q => q !== b.last); const c = b.last = o[Math.random() * o.length | 0]; b.vx = 0; b.cn = 0; go(c + '1', { slash: .62, wave: .75, charge: .7, leap: .6, rain: .8 }[c] * fast); Snd.fx('warn'); } }
  else if (b.st === 'slash1') { arm(120); tilt = -8; if (b.t <= 0) { go('slash2', .24); b.vx = b.dir * [420, 360, 560][b.cn || 0]; Snd.fx('slash', b.x, 1.2); Snd.fx('swingH', b.x); if (b.cn === 2) G.shake = 14; if (hasPose('knight_wind')) b.cut = { n: b.cn || 0, a: b.a }; else G.fx.push({ k: 'slash', x: b.x + b.dir * 150, y: b.y - 130, s: 520, t: 0, T: .42, dir: b.dir, rot: 0 }); } }
  else if (b.st === 'slash2') { arm(-55, 26); tilt = 14; strike(0, 290, 0, 260, [15, 15, 21][b.cn || 0]); if (b.t <= 0) { b.vx = 0; if ((b.cn || 0) < 2) { b.cn = (b.cn || 0) + 1; b.dir = Math.sign(dx) || b.dir; go('slash1', (b.cn === 2 ? .34 : .24) * fast); } else { b.cn = 0; go('rest', 1); } } }
  else if (b.st === 'wave1') { arm(135); tilt = -10; if (b.t <= 0) { go('wave2', .5); b.cut = { n: 2, a: b.a }; G.shake = 14; Snd.fx('big'); for (let i = 0; i < (b.phase > 1 ? 3 : 1); i++) G.shots.push({ foe: 1, k: 'quake', x: b.x + b.dir * 150, y: 600, vx: b.dir * (430 + i * 40), vy: 0, r: 34, t: 3, dmg: 16, wait: i * .42 }); } }
  else if (b.st === 'wave2') { arm(-40, 28); tilt = 12; if (b.t <= 0) go('rest', .7 * fast); }
  else if (b.st === 'charge1') { arm(60); tilt = -12; if (b.t <= 0) { go('charge2', .62); b.cut = { n: 0, a: b.a }; b.vx = b.dir * 900; Snd.fx('dash'); } }
  else if (b.st === 'charge2') { arm(-8, 20); tilt = 18; strike(0, 240, 20, 190, 22); if (b.t <= 0 || b.x < 130 || b.x > 1770) { b.vx = 0; go('rest', .95 * fast); } }
  else if (b.st === 'leap1') { arm(90); tilt = 6; if (b.t <= 0) { go('leap2', 2); b.vy = -1050; b.vx = clamp(dx, -620, 620) / 1.0; } }
  else if (b.st === 'leap2') { arm(130); if (b.y >= 600 && b.vy >= 0 && b.t < 1.9) { b.vx = 0; go('rest', 1.0 * fast); b.cut = { n: 2, a: b.a }; G.shake = 22; Snd.fx('big'); if (P.ground && d < 300) hurt(22, Math.sign(dx) || 1); G.fx.push({ k: 'impact', x: b.x, y: 580, s: 620, t: 0, T: .5 }); for (const s of [-1, 1]) G.shots.push({ foe: 1, k: 'quake', x: b.x + s * 120, y: 600, vx: s * 400, vy: 0, r: 34, t: 2.4, dmg: 14 }); } }
  else if (b.st === 'rain1') { arm(165); tilt = -4; if (b.t <= 0) { go('rest', 1.5); for (let i = 0; i < 9; i++) G.shots.push({ foe: 1, k: 'fire', x: clamp(P.x + (i - 4) * 175 + rnd(-40, 40), 60, 1840), y: -60, vx: 0, vy: 640, r: 22, t: 3, dmg: 14, wait: .55 + (i * 4 % 9) * .16, mark: 1 }); } }
  else if (b.st === 'stagger') { arm(-20, 6); tilt = 16; b.vx = 0; if (b.t <= 0) { b.poise = 0; go('idle', .3); } }
  else if (b.st === 'rest') { arm(-10, 6); b.vx *= .9; if (b.t <= 0) go('idle', rnd(.25, .8) * fast); }
  b.vy += GRAV * dt; b.y += b.vy * dt; if (b.y > 600) { b.y = 600; b.vy = 0; } b.x = clamp(b.x + b.vx * dt, 110, 1790); b.tilt = lerp(b.tilt, tilt, 1 - Math.exp(-8 * dt));
}
function hitBoss(b, dmg, dir) { if (b.dead || b.wait > 0 || beasts.rushed(b)) return; if (b.kind === 'levi' && beasts.levi.low(b)) dmg *= 1.6; if (b.form === 4 && (b.st === 'rest' || b.st === 'wind')) dmg *= 1.25; if (b.expose > 0) dmg *= 1.5; hitFoe(b, b.st === 'stagger' ? dmg * 1.4 : dmg, dir); BULT.onHit(b, dmg); if (b.st !== 'stagger' && !b.ult) { b.poise += dmg; if (b.poise > (b.lim || 170) && !b.st.startsWith('leap') && b.st !== 'wind' && !(b.kind && b.st === 'act')) { b.st = 'stagger'; b.t = 2.0; b.lim = Math.min(340, Math.round((b.lim || 170) * 1.25)); CHN.word(b.x - G.cam.x, b.y - 320 - G.cam.y, '破綻！'); Snd.fx('break'); G.slow = .45; if (!b.stDrop) { b.stDrop = 1; drop(b.x - b.dir * 160, 420, 'heart'); } } }
  if (b.hp <= 0 && b.kind) return bossDown(b);
  if (b.hp <= 0 && G.replay) { b.dead = 1; b.hp = 0; G.foes = []; G.shots = []; G.slow = 1.2; G.shake = 26; P.inv = 9; G.down = { b, t: 0 }; Snd.music(null); Snd.fx('big'); for (let i = 0; i < 60; i++) ember(b.x + rnd(-90, 90), b.y - rnd(0, 300)); G.after = { t: 1.7, f: () => REC.win() }; return; }
  if (b.hp <= 0) { b.dead = 1; b.hp = 0; G.foes = []; G.mode = 'cut'; G.flags.clear = 1; Snd.music(null); Snd.fx('big'); Snd.music('finisher'); seq(['finisher'], () => { Snd.music(null); G.mode = 'play'; talk.start('throne_end', () => chapterClear(G.ch)); }); } }
const NEXT = { king: 'king2', werewolf: 'dire', troll: 'colossus', elder: 'golem', ...NEXT2 };      // 關主的第二型態
function bossDown(b) {
  b.hp = 0; G.shots = []; G.foes = []; G.slow = 1.2; G.stop = .25; G.shake = 26; Snd.fx('big'); P.inv = 3; P.act = null; for (let i = 0; i < 60; i++) ember(b.x + rnd(-90, 90), b.y - rnd(0, b.h));
  if (G.replay && ['drake', 'dtail'].includes(b.kind)) { b.dead = 1; G.down = { b, t: 0 }; Snd.music(null); P.inv = 9; G.after = { t: 1.9, f: () => REC.win() }; return; }
  if (b.kind === 'drake') { b.dead = 1; G.down = { b, t: 0 }; return dragonRoom('d7', b, 'fuse'); } if (b.kind === 'dtail') { G.flags.form = 4; b.dead = 1; G.down = { b, t: 0 }; Snd.music(null); G.after = { t: 1.7, f: () => talk.start('front', () => { G.down = null; frontCp(P.max); faceOff(P.max); }) }; return; }
  if (b.form && b.form < 3) { const n = b.form + 1; b.wait = 9; Snd.music(null); G.flags.form = n; if (G.cp?.room === 'd4') { G.cp.flags = { ...G.cp.flags, form: n }; store.set(G.cp); } talk.start('demon' + n, () => { G.boss = beasts.form(n, b); G.boss.wait = 1.7; G.morph = 1.7; G.shake = 30; Snd.fx('big'); Snd.tone(60, 420, 1.5, .5, 'sawtooth'); Snd.music('demon' + (n === 3 ? '3' : '')); P.hp = Math.min(P.max, P.hp + 45); P.en = Math.min(100, P.en + 40); if (Math.abs(P.x - G.boss.x) < 260) P.x = G.boss.x > 950 ? G.boss.x - 380 : G.boss.x + 380; }); return; }
  const nx = NEXT[b.kind]; if (nx) { b.wait = 9; Snd.music(null); G.flags[nx] = 1; if (G.cp?.room === R.id) { G.cp.flags = { ...G.cp.flags, [nx]: 1 }; store.set(G.cp); } talk.start(nx, () => { const n = G.boss = beasts.boss(nx); Object.assign(n, { x: n.fix || clamp(b.x, 300, 1600), dir: b.dir, wait: 1.9, steed: b.kind === 'king' && { x: b.x, dir: b.x < 950 ? -1 : 1, a: 0, vx: 640, st: 'act', t: 1, flash: 0 } }); G.morph = 1.7; G.shake = 30; Snd.fx('big'); Snd.tone(60, 420, 1.5, .5, 'sawtooth'); Snd.music(nx === 'cap3' || nx === 'levi' ? 'demon3' : nx === 'cthu' ? 'demon' : 'boss'); P.hp = Math.min(P.max, P.hp + 45); P.en = Math.min(100, P.en + 40); if (Math.abs(P.x - n.x) < 300) P.x = n.x > 950 ? n.x - 420 : n.x + 420; }); return; }
  b.dead = 1; G.down = { b, t: 0 }; G.flags.clear = 1; Snd.music(null); if (G.replay) { P.inv = 9; G.after = { t: 1.9, f: () => REC.win() }; return; } G.after = { t: 1.5, f: () => talk.start(R.id + '_end', () => R.id === 'h5' ? talk.start('raid', () => { G.down = null; raidCp(); dive(); }) : chapterClear(G.ch)) };
}
// 二周目：金月龍倒下 → 和惡魔融合，龍尾關（d7）→ 斷尾後打整條血月魔龍（n3）。每一段開頭都存檔，倒下從那一段重來
// 尾巴斷掉以後：城牆上的正面對決（front.js，走攻城戰模式），打贏才進最後的 n3
function frontCp(max) { G.cp = { ...G.cp, room: 'n2', front: 1, x: 160, y: 600, flags: { ...G.flags, form: 4 }, max, hp: 0, heard: { ...(G.heard || {}), n2: 1 }, t: G.t, hero, at: Date.now() }; store.set(G.cp); }
// 第五章打完漩渦巨怪：踩著虎鯨潛進海溝（raid.js），打贏守門巨蟹才算過這一章。開頭存檔，離開再進來從這裡接
const FLY = PART.fly || { room: 'h5', n: '潛入海溝', bg: 'rd_bg2' };      // 彈幕小關卡接在哪裡
function raidCp() { G.cp = { ...G.cp, room: FLY.room, raid: 1, flags: { ...G.flags }, max: P.max, hp: 0, ...keepRun(), heard: { ...G.heard }, t: G.t, hero, at: Date.now() }; store.set(G.cp); }
function dive() { G.boss = null; G.foes = []; G.shots = []; G.fade = 0; ui.className = 'hide'; raid.begin(G.cp.max || 160); }
function faceOff(max) {
  G.boss = null; G.foes = []; G.shots = []; G.ch = NG; G.flags = { ...G.flags, form: 4 }; ui.className = 'hide'; G.fade = 0;
  const goN3 = () => { G.sg = null; const { front, ...cp } = G.cp; G.cp = { ...cp, room: 'n3', x: 160, y: 600, hp: 0, heard: { ...cp.heard, n3: 1 }, t: G.t, at: Date.now() }; store.set(G.cp); start(G.cp); P.en = 70; G.boss.wait = 1.7; G.morph = 1.7; G.shake = 30; Snd.tone(60, 420, 1.5, .5, 'sawtooth'); };
  siege.front(max, () => talk.start('dragon', () => !PART.demo && !G.replay ? (Snd.music(null), G.mode = 'cut', video.play('blood_dragon', goN3, true)) : goN3()));
}
function dragonRoom(id, b, key) {
  b.wait = 9; Snd.music(null); const go = () => { G.down = null; G.cp = { ...G.cp, room: id, x: 160, y: 600, flags: { ...G.flags }, max: P.max, hp: 0, heard: { ...G.heard, [id]: 1 }, t: G.t, hero, at: Date.now() }; store.set(G.cp); P.hp = Math.min(P.max, P.hp + 45); P.en = Math.min(100, P.en + 40); G.bossSeen = 0; enter(id, [160, 600]); G.boss.wait = 1.7; G.morph = 1.7; G.shake = 30; Snd.tone(60, 420, 1.5, .5, 'sawtooth'); };
  G.after = { t: 1.7, f: () => talk.start(key, go) };
}
function chapterClear(i) {
  const c = CHAPTERS[i], n = CHAPTERS[i + 1]; if (!n || n.ng) return ending(MOON && !n); if (i + 1 < NG) prog.set(i + 1); const had = c.siege || G.cp?.raid ? G.cp?.max || 0 : P?.max || 0; G.mode = 'clear'; Snd.music(null); Snd.fx('bell');
  menu(`<h1>得到「${c.pow[0]}」</h1><h2>${c.pow[1]}<br>打倒了${c.boss}${pkTip(i)}${c.rooms ? `<br>隱藏門　${RW.found(i).join('／')}${tally('　　')}` : ''}${HOOK[i] ? `<br><br><b style="color:#ff9aab;font-weight:500">${HOOK[i]}</b>` : ''}</h2>`, [['前往' + n.n, () => chapter(i + 1, had)], ['換裝再前往', () => dress(() => chapter(i + 1, had), () => chapterClear(i))], ['回標題', title]]); ui.classList.add('dim');
}
const MOON = CHAPTERS.some(c => c.ng), NG = MOON ? CHAPTERS.findIndex(c => c.ng) : CHAPTERS.length;   // MOON＝有二周目，打完一周目後標題會多出來
const prog = { get() { if (admin.on()) return MOON ? 9 : NG; try { return +localStorage.getItem(PART.key + '-prog') || 0; } catch { return 0; } }, set(v) { try { if (v > (+localStorage.getItem(PART.key + '-prog') || 0)) localStorage.setItem(PART.key + '-prog', v); } catch {} } };
// 從某一章開始：前面幾章拿回的魔力直接給
// 接著玩下一章時，前一章撿到的體力上限要一起帶過去
const baseMax = i => 100 + (i > 0 ? 10 : 0) + (i > 1 ? 5 : 0) + (i > 2 ? 10 : 0) + (i > 4 ? 15 : 0) + (i > 5 ? 20 : 0);
function chapter(i, had = 0, L) { const q = had ? G.cp || {} : {}, kp = { pan: q.pan ?? PART.pan0(i), learn: L ?? !!q.learn, pw: q.pw || 0, sec: q.sec || [] }, c = CHAPTERS[i], max = Math.max(baseMax(i), had ? had + baseMax(i) - baseMax(i - 1) : 0); G.ch = i; if (c.siege) { G.pw = kp.pw; G.cp = { siege: 1, max, ...kp, flags: {}, t: G.t, hero, at: Date.now() }; store.set(G.cp); ui.className = 'hide'; siege.begin(max); return; } const cp = { room: c.start[0], x: c.start[1], y: c.start[2], flags: {}, max, ...kp, t: G.t, hero, at: Date.now() }; store.set(cp); G.run = null; start(cp); }
const tally = pre => PART.tally ? `${pre}${PART.tally[0]}　${TIDE.count()} ${PART.tally[1]}` : '';
function ending(ng) {
  G.boss = null; const E = ng ? PART.end2 : PART.end; Snd.music('ending'); G.mode = 'end';
  const bmNote = !ng && MOON && PART.n === 1 ? '<br>獲得二周目新服裝「血月裝」（二段跳後按住跳可短暫滑翔）' : '';
  const show = () => { store.set(null); prog.set(ng ? 8 : NG); menu(`<h1>${E.h}</h1><h2>${E.t}${ng ? '' : tally('<br>')}<br>遊玩時間 ${Math.floor(G.t / 60)} 分 ${Math.floor(G.t % 60)} 秒${ng ? '' : pkTip(6)}${bmNote}</h2>`, [...(!ng && MOON ? [['進入二周目', () => dress(() => chapter(NG), title, 'bloodmoon')]] : []), ['回標題', () => title()], ...(E.boss ? [['打王回顧', () => REC.open()]] : []), ['劇情迴廊', () => GAL.open(E.gal)]]); if (PART.demo) { const a = document.createElement('a'); a.id = 'full'; a.href = PART.demo.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = PART.demo.go; ui.append(a); } };
  E.video ? video.play(E.video, () => { Snd.music(null); show(); }) : show();
}

// ---------- 效果 ----------
const CHN = createChain();
const text = (x, y, s, c = '#fff', z = 22) => (SET.num || !/^-?\d+$/.test(s)) && G.texts.push({ x, y, s, c, z, t: .8 });
const ember = (x, y) => G.parts.length < 220 && G.parts.push({ k: 'e', x, y, vx: rnd(-150, 150), vy: rnd(-240, 40), t: rnd(.4, 1), r: rnd(1.5, 4) });
const dust = (x, y, vx, vy) => G.parts.length < 220 && G.parts.push({ k: 'd', x, y, vx, vy, t: rnd(.22, .38), T: .38, r: rnd(3.5, 7) });
function burst(x, y, d, tier, dir = 1) { const tr = tier ?? (d > 15 ? 3 : d < 7 ? 0 : d > 11 ? 2 : 1), sz = [125, 165, 220, 290][tr]; G.fx.push({ k: 'impact', x, y, s: sz, t: 0, T: tr >= 3 ? .38 : .30, rot: rnd(0, 6) }); if (tr >= 2) G.fx.push({ k: 'slash', x, y, s: tr >= 3 ? 250 : 185, t: .04, T: .26, dir, rot: rnd(-.45, .45) }); for (let i = 0; i < (tr >= 3 ? 12 : tr >= 2 ? 9 : 6); i++) ember(x, y); G.stop = Math.max(G.stop, [.014, .036, .062, .10][tr]); G.shake = Math.max(G.shake, [2.5, 4, 7, 11.5][tr]); if (tr >= 3) { Snd.fx('big', x, 1.05, .92); Snd.fx('hit', x, .78, .85); } else if (tr === 2) Snd.fx('hit', x, 1.0, .98); else if (tr === 1) Snd.fx('hit', x, .82, 1.14); else Snd.fx('hit', x, .55, 1.24); if (P && d) { const k = [.28, .5, .75, 1][tr]; P.rk = Math.max(P.rk || 0, k); if (!hrig) rig.jolt(k); } }
const drop = (x, y, k) => G.drops.push({ k, x, y, vy: -260, t: 9 });
const solidAt = (x, y) => R.S.some(s => x > s[0] && x < s[0] + s[2] && y > s[1] && y < s[1] + s[3]);
function floorAt(x, y, d = 6) { let m = null; for (const s of R.S) if (x > s[0] && x < s[0] + s[2] && s[1] >= y - d - 1 && s[1] <= y + 5 && (m === null || s[1] < m)) m = s[1]; for (const p of R.P) if (x > p.x && x < p.x + p.w && p.y >= y - d - 1 && p.y <= y + 5 && (m === null || p.y < m)) m = p.y; return m; }

// ---------- 紅 ----------
function hurt(d, dir, opt = {}) { if (P.inv > 0 || P.dash > 0 || P.dead || G.mode !== 'play') return 0;
  if (P.act === 'check' && P.at > .03 && P.at < .42 && dir === -P.dir) {                                      // 提膝格擋：紅紫大招破防、金光大招直接看穿反制！
    if (opt.unparry) { text(P.x, P.y - 210, '破防！', '#ff4872', 30); Snd.fx('break'); }
    else {
      const x = P.x + P.dir * 58, y = P.y - 92; P.inv = opt.gold ? .8 : .45; P.parry = 1; P.vx = dir * 90; P.en = Math.min(100, P.en + (opt.gold ? 25 : 8)); P.nb = 1; fxHit(x, y, opt.gold ? 360 : 230); G.stop = opt.gold ? .16 : .11; G.shake = opt.gold ? 18 : 9; Snd.fx('hit'); Snd.fx('parry');
      const b = G.boss;
      if (opt.gold && b && b.ult) { b.ult = null; b.st = 'stagger'; b.t = 2.8; b.expose = 3.2; b.poise = 0; b.vx = 0; G.slow = .45; Snd.fx('break'); text(P.x, P.y - 210, '看穿大招！', '#ffe678', 36); drop(b.x - b.dir * 110, 420, 'heart'); return 1; }
      text(P.x, P.y - 200, NAMES[hero].check, '#ffd66b', 28);
      for (const f of G.foes) if (!f.dead && Math.abs(f.x - P.x) < 170 && Math.abs(f.y - P.y) < 200 && Math.sign(f.x - P.x) === P.dir) { f.st = 'stun'; f.t = .8; f.vx = P.dir * 240; } if (b && Math.abs(b.x - P.x) < 330 && b.st !== 'stagger' && !b.ult) b.poise += 45; return 1;
    }
  }
  if (opt.ult) { const pct = [.30, .48, .80][SET.diff] ?? .48; d = Math.round(P.max * pct * (opt.mul || 1)); }
  else { if (G.boss) d *= .85; d *= hurtK(); }
  if (P.dform > 0) {
    d = Math.max(1, Math.round(d * .5)); P.hp -= d; RW.hurt(); P.inv = .55; P.nb = 1; P.flash = .14; G.shake = Math.max(G.shake, 7); Snd.fx('hit'); text(P.x, P.y - 210, '-' + d, '#ffb090', 22);
    if (P.hp <= 0 && !PAN.save()) { P.hp = 0; P.dform = 0; P.dead = 1.7; G.slow = .8; }
    return 1;
  }
  P.hp -= d; RW.hurt(); P.inv = opt.ult ? 1.1 : G.boss ? .85 : 1.05; P.nb = 0; P.hurt = opt.ult ? .4 : .3; P.act = null; P.vx = dir * (opt.ult ? 420 : 300); P.vy = opt.ult ? -310 : -230; P.flash = opt.ult ? .26 : .15; G.shake = opt.ult ? 20 : 10; G.stop = opt.ult ? .11 : .06; Snd.fx(opt.ult ? 'big' : 'hurt'); if (opt.ult) Snd.fx('hurt'); text(P.x, P.y - 190, '-' + Math.round(d), opt.ult ? '#ff3860' : '#ff8a9a', opt.ult ? 34 : 22); STAT.struck(); if (P.hp <= 0 && !PAN.save()) { P.hp = 0; P.dead = 1.7; G.slow = .8; } return 1; }
function act(n) { P.sent = 0; P.slam = 0; P.act = n; P.at = 0; P.go = 0; P.hitSet = new Set(); P.tick = 0; P.fired = 0; P.arc = 0; Snd.fx(/kick3|power|dive|mill|hyakuEnd/.test(n) ? 'swingH' : 'swingL', P.x); if (n === 'power') Snd.fx('charge', P.x, .7); }
function updPlayer(dt) {
  if (P.ground) P.gy = P.y;
  if (P.dead) { P.dead -= dt; P.vy += GRAV * dt; moveP(dt); if (P.dead <= 0) { P.dead = 0; if (G.replay) return REC.over(); G.mode = 'over'; menu('<h1>月色未盡</h1><h2>從上一個音樂盒重新開始</h2>', OVER()); } return; }
  P.held = keys.atk ? (P.held || 0) + dt : 0; if (!P.ground && P.carry) P.x += P.carry * dt;
  for (const k of ['inv', 'hurt', 'dcd', 'lock', 'flash', 'jbuf', 'land', 'turnT']) P[k] = Math.max(0, (P[k] || 0) - dt); P.coy = P.ground ? .1 : P.coy - dt; P.comboT = Math.max(0, (P.comboT || 0) - dt); if (!P.comboT) P.combo = 0;
  if (P.dbgAtk && (P.dbgAtk.t -= dt) <= 0) P.dbgAtk = null;
  if (P.dfBurst > 0 && !(P.dform > 0)) P.dfBurst = Math.max(0, P.dfBurst - dt);
  if (P.dform > 0) {
    const ix_ = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    dformStep(G, P, dt, { keys, take, ix: ix_, Snd, ember, foeBox, hitFoe, hitBoss, bossHit, floorAt, R, fx: (k, x, y, s, T, o) => G.fx.push({ k, x, y, s, t: 0, T, ...o }) });
    moveP(dt);
    if (P.y > R.h - 24) { P.y = R.h - 24; P.vy = Math.min(P.vy, 0); }
    return;
  }
  if (G.ch > 3 && !G.stop && (MOON || PART.demo)) P.en = Math.min(100, P.en + dt * 2.2);
  if (STAT.player(dt, keys, press)) { P.dash = 0; P.combo = 0; P.vy += GRAV * dt; moveP(dt); return; }
  const ix = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), c = P.act && CLIPS[P.act]; P.crouch = 0;
  if (P.hurt > 0) { P.vx *= Math.pow(.05, dt); }
  else {
    // 招式：天殘腳、嵐腳、風車、赤月斷界、三連踢
    if (!P.lock && P.dash <= 0) {
      if (P.en >= 100 && RW.has('ult') && take('ult')) return ultimate();
      const can = !P.act || (P.act === 'check' && P.parry) || (/^(kick|sweep|power)/.test(P.act) && P.at > (CLIPS[P.act].cx || CLIPS[P.act].hit[1]));
      if (can && P.en >= 18 && RW.has('storm') && (press.storm > 0 || (keys.up && press.atk > 0 && !nearDoor()))) { press.storm = press.atk = 0; P.en -= 18; if (ix) P.dir = ix; act('storm'); }
      else if (can && P.en >= 25 && RW.has('mill') && take('mill')) { P.en -= 25; act('mill'); if (!P.ground) P.vy = Math.min(P.vy, -260); }
      else if (P.ground && can && P.en >= 35 && RW.has('hyaku') && take('hyaku')) { P.en -= 35; if (ix) P.dir = ix; act('hyaku'); }
      else if (!P.ground && keys.down && !P.act && take('atk')) { act('dive'); P.dy = P.y; P.vy = 900; P.vx = 0; }
      else if (!P.ground && !P.act && take('atk')) act('air');
      else if (P.ground && P.held > .24 && (can || (/^kick/.test(P.act) && P.at > CLIPS[P.act].hit[1]))) { if (ix) P.dir = ix; P.held = 0; P.combo = 0; P.vx = 0; act('power'); P.chg = 0; }
      else if (P.ground && can && P.act !== 'check' && RW.has('check') && take('check')) { if (ix) P.dir = ix; P.parry = 0; P.vx = 0; act('check'); }
      else if (P.ground && can && keys.down && take('atk')) { if (ix) P.dir = ix; act('sweep'); P.vx = P.dir * 60; }
      else if (P.ground && can && take('atk')) { if (ix) P.dir = ix; P.combo++; act('kick' + Math.min(3, P.combo)); P.comboT = .9; P.vx = P.dir * 60; }
    }
    if (P.dcd <= 0 && P.dash <= 0 && P.act !== 'dive' && take('dash')) { if (ORCA.grab()) { P.dcd = .9; return; } P.act = null; P.dash = .26; P.dcd = G.ch > PART.quick ? .42 : .62; if (ix) P.dir = ix; P.inv = Math.max(P.inv, .3); P.vy = 0; Snd.fx('dash'); }
    if (P.dash > 0) { P.dash -= dt; P.gliding = 0; P.vx = P.dir * 780; P.vy = 0; if (P.dash <= 0) P.vx = P.dir * 300; }
    else {
      const free = !P.act || P.act === 'air' || P.act === 'mill', wet = TIDE.wet();
      if (P.ground) { P.gliding = 0; P.glideLeft = 1.15; P.glideTap = 0; }
      const canGlide = (hero === 'bloodmoon' || hero === 'dragon') && !P.ground && P.jumps >= 2 && !P.act && !P.lock && !wet && P.glideLeft > 0;
      if (wet && !P.ground && press.jump > 0 && P.act !== 'dive' && !P.lock) { press.jump = 0; P.vy = TIDE.top() ? JUMP_V : -470; P.jumps = 1; if (P.act !== 'mill') P.act = null; P.coy = 0; Snd.hiss(500, 900, .16, .1); }
      else if (press.jump > 0 && P.act !== 'dive' && !P.lock) {
        if (P.ground && keys.down && P.on) { press.jump = 0; P.dropT = .22; P.y += 6; P.ground = false; P.coy = 0; }
        else if (P.coy > 0) { press.jump = 0; P.vy = JUMP_V; P.coy = 0; P.ground = false; P.jumps = 1; P.act = null; P.land = 0; Snd.fx('jump'); for (let i = 0; i < 3; i++) dust(P.x + rnd(-14, 14), P.y - 2, rnd(-55, 55), rnd(-22, -6)); }
        else if (P.vy > 180 && floorAt(P.x, P.y + 30, 30) !== null) { press.jump = 0; P.jbuf = .11; }
        else if (G.flags.relic && P.jumps < 2) { press.jump = 0; P.vy = JUMP2_V; P.jumps = 2; P.act = null; P.fl = 0; P.glideLeft = 1.15; P.glideTap = 0; Snd.fx('jump'); Snd.fx('swing'); G.fx.push({ k: 'impact', x: P.x, y: P.y, s: 170, t: .1, T: .35 }); for (let i = 0; i < 7; i++) dust(P.x + rnd(-24, 24), P.y + 2, rnd(-170, 170), rnd(30, 120)); }      // 蹬空：腳下噴一圈氣
        else if (canGlide) { press.jump = 0; P.glideTap = .26; P.vy = Math.min(P.vy, 70); }
        else { press.jump = 0; P.jbuf = .11; }
      }
      if (canGlide && P.vy > -20 && (keys.jump || P.glideTap > 0)) {
        if (!P.gliding) Snd.hiss(380, 720, .14, .09);
        P.gliding = 1; P.glideLeft = Math.max(0, P.glideLeft - dt); P.glideTap = Math.max(0, (P.glideTap || 0) - dt);
        if (Math.random() < .35) ember(P.x - P.dir * rnd(12, 34), P.y - rnd(80, 140));
      } else P.gliding = 0;
      const sp = P.act === 'mill' ? 210 : (P.gliding ? 395 : P.ride ? P.ground ? 390 : 445 : P.ground ? 260 : 355) * (TIDE.weak ? .8 : 1); if (free) { if (keys.down && P.ground && !P.act) { P.crouch = 1; P.vx *= Math.pow(.001, dt); } else { P.vx = lerp(P.vx, ix * sp, 1 - Math.exp(-(P.ground ? 14 : 7.5) * dt)); if (ix && !P.act) P.dir = ix; } } else if (P.act !== 'dive') P.vx *= Math.pow(.004, dt);
      P.brake = P.ground && !P.act && !P.crouch && Math.abs(P.vx) > 130 && (ix === 0 || ix === -Math.sign(P.vx)) ? 1 : 0; if (P.brake && Math.random() < .25) dust(P.x + Math.sign(P.vx) * 14, P.y - 2, Math.sign(P.vx) * rnd(15, 50), rnd(-24, -6));
      if (P.vy < -300 && !keys.jump && P.act !== 'mill' && P.jumps === 1 && !wet) P.vy += 1550 * dt;        // 放開跳鍵會跳矮一點；第二段一律跳滿
      const pg = P.gliding ? 280 : P.act === 'mill' && !P.ground ? 500 : wet && P.vy > -560 ? 720 : P.vy < 0 ? UP_GRAV : DN_GRAV;
      P.vy = Math.min(P.act === 'dive' ? 1250 : P.gliding ? 92 : wet ? 210 : 1050, P.vy + pg * dt);
    }
  }
  if (P.dir !== (P.pdir || P.dir)) { P.turnFrom = P.pdir || P.dir; P.pdir = P.dir; P.turnT = TURN; if (!hrig && rig) rig.jolt(.36); }
  P.dropT = Math.max(0, (P.dropT || 0) - dt); const wasAir = !P.ground, x0 = P.x, y0 = P.y, on0 = P.on, vyPre = P.vy; moveP(dt);
  if (!wasAir && !P.ground && P.act && P.act !== 'mill' && !P.dash && P.hurt <= 0 && P.vy >= 0) { P.x = x0 + (on0 && on0.T ? on0.x - on0.px : 0); P.y = on0 ? on0.y : y0; P.vx = P.vy = 0; P.ground = true; P.on = on0; }        // 踢腿踢到平台邊緣會停住，不會掉下去
  if (wasAir && P.ground) { P.jumps = 0; if (P.act === 'dive') { P.act = null; P.lock = .22; P.slam = 1; G.shake = 14; Snd.fx('big'); G.fx.push({ k: 'impact', x: P.x, y: P.y - 10, s: 360, t: 0, T: .4 }); strike([P.x - 130, P.y - 90, P.x + 130, P.y + 10], 14 + fallK(), 1); } else { if (P.act === 'air') P.act = null; if (P.jbuf > 0 && !P.lock) { P.jbuf = 0; P.vy = JUMP_V; P.ground = false; P.jumps = 1; P.coy = 0; Snd.fx('jump'); for (let i = 0; i < 3; i++) dust(P.x + rnd(-14, 14), P.y - 2, rnd(-55, 55), rnd(-22, -6)); } else if (vyPre > 180) { P.land = Math.min(.14, vyPre / 5200); for (let i = 0; i < 4; i++) dust(P.x + rnd(-18, 18), P.y - 2, rnd(-75, 75), rnd(-32, -8)); } } }
  if (P.act) attack(c || CLIPS[P.act], dt);
  if (P.y > R.h + 160 && !P.dead && ORCA.rescue()) return;
  if (P.y > R.h + 160) { P.hp -= PART.fall; RW.hurt(); P.inv = 1.5; const s = P.safe || [160, 600]; P.x = s[0]; P.y = s[1]; P.vx = P.vy = 0; P.act = null; Snd.fx('hurt'); G.fade = .7; if (P.hp <= 0 && !PAN.save()) { P.hp = 0; P.dead = .6; } }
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
// 天殘腳：落差越大踩得越重
const fallK = () => clamp((P.y - (P.dy ?? P.y)) / 8, 0, 34);
function attack(c, dt) {
  // 蓄力踢：按住時停在收腿的姿勢蓄力，放開才踢出去
  if (P.act === 'power' && P.at >= c.hold && !P.go) { P.at = c.hold; P.vx = 0; if (hero === 'feather') { if (keys.atk) { const o = chLv(P.chg); P.chg += dt; if (keys.left !== keys.right) P.dir = keys.right ? 1 : -1; if (chLv(P.chg) > o) { Snd.fx('parry'); Snd.tone(420 * (o + 1), 900 * (o + 1), .25, .16, 'triangle'); G.shake = 4 + o * 4; } return; } P.go = 1; P.full = P.chg >= .4; P.vx = -P.dir * [40, 120, 260][chLv(P.chg)]; Snd.fx(chLv(P.chg) ? 'big' : 'dash'); G.shake = chLv(P.chg) * 7; if (P.full) G.stop = .05; } else if (keys.atk && P.chg < 1.1) { const o = P.chg; P.chg += dt; if (Math.random() < .5) ember(P.x + P.dir * rnd(-10, 60), P.y - rnd(40, 130)); if (o < .55 && P.chg >= .55) { Snd.fx('parry'); fxHit(P.x + P.dir * 26, P.y - 88, 200); G.shake = 5; } return; } if (!P.go) { P.go = 1; P.full = P.chg >= .55; P.vx = P.dir * (P.full ? 460 : 260); Snd.fx(P.full ? 'big' : 'dash'); if (P.full) G.stop = .05; } }
  P.at += dt; const [a, b] = c.hit;
  if (P.act === 'ult' && c.tiger) { if (!tigerTick(c, dt)) return; }
  if (P.act === 'ult' && c.blades) { if (!bladesTick(c)) return; }
  if (P.act === 'ult' && c.outfx) { if (!outfxTick(c, dt)) return; }
  if (P.act === 'ult') { P.inv = Math.max(P.inv, .3); if (P.at >= c.boom && !P.fired) { P.fired = 1; ultBoom(); if (G.mode !== 'play') return; } if (P.at >= c.len) P.act = null; return; }
  if (c.summon && !(P.act === 'power' && !P.go) && P.at >= (c.sumAt || .18) && !P.fired) { P.fired = 1; const y = floorAt(P.x, P.y + 640, 640); summonAdd(G, P, c.summon, Snd, y === null ? P.y : y); }
  c.shots?.forEach((s, i) => { if (P.act === 'power' && !P.go) return; if (P.at >= s.t && !(P.sent & 1 << i)) { P.sent |= 1 << i; Snd.fx(s.big ? 'dash' : 'swing'); if (hero === 'feather' && /power|hyakuEnd/.test(P.act)) { const l = chLv(P.chg), q = CH[l]; G.shots.push({ act: P.act, k: 'bolt', x: P.x + P.dir * (72 + q.z * .5), y: P.y - q.y, vx: P.dir * s.v, vy: 0, r: 30, t: s.life, dmg: q.d * 2, s: q.s, big: 1, z: q.z, thru: l === 2, set: new Set() }); return; } G.shots.push({ act: P.act, k: s.k || 'bolt', x: P.x + P.dir * 72, y: P.y - s.y, vx: P.dir * s.v, vy: s.vy || 0, r: 30, t: s.life, dmg: s.d * 2 * (P.act === 'power' ? .55 + .75 * Math.min(1, P.chg / .55) : 1), s: s.s, big: s.big, set: new Set() }); } });
  if (!hrig && P.at >= a * .7 && !P.arc && P.act !== 'dive') { P.arc = 1; if (!['kick1', 'mill', 'check', 'sweep'].includes(P.act)) G.fx.push({ k: 'slash', x: P.x + P.dir * 78, y: P.y - (P.act === 'kick3' ? 105 : P.act === 'air' ? 80 : 120), s: P.act === 'kick3' ? 330 : 250, t: .05, T: .36, dir: P.dir, rot: { kick2: -.5, kick3: .5, storm: -.4, air: 0 }[P.act] || 0, fol: 1 }); }
  if (P.act === 'mill' && P.at > .14 && P.at < 1.12) { P.tick -= dt; if (P.tick <= 0) { P.tick = c.multi; P.hitSet.clear(); Snd.fx('swing'); } }
  if (P.act === 'hyaku') { P.vx = c.still ? 0 : P.dir * 26; P.tick -= dt; if (P.at > .16 && P.tick <= 0) { P.tick = .085; P.hitSet.clear(); P.arc = (P.arc || 0) + 1; Snd.fx('swingL', P.x, .7);
      if (!hrig) G.fx.push({ k: 'slash', x: P.x + P.dir * 96, y: P.y - 104 + rnd(-42, 42), s: 170, t: .05, T: .2, dir: P.dir, rot: rnd(-.7, .7) }); if (!hrig || (hero === 'kungfu' && P.arc % 2)) ghost(.24, '#ff7a8c48'); }
    if (P.at > .7 && !keys.hyaku || P.at >= c.len) { P.chg = P.at; act('hyakuEnd'); return; } }
  if (P.at >= a && P.at <= b) strike(c.both ? [P.x - c.reach, P.y - c.h[1], P.x + c.reach, P.y - c.h[0]] : P.act === 'dive' ? [P.x - 45, P.y - 80, P.x + 45, P.y + 34] : [P.x + (P.dir > 0 ? -10 : -c.reach), P.y - c.h[1], P.x + (P.dir > 0 ? c.reach : 10), P.y - c.h[0]], P.act === 'power' ? 16 + 30 * Math.min(1, P.chg / .55) : c.dmg + (P.act === 'dive' ? fallK() : 0), c.launch);
  if (c.wave && P.at >= c.wave && !P.fired) { P.fired = 1; G.shots.push({ k: 'cres', x: P.x + P.dir * 70, y: P.y - 100, vx: P.dir * 760, vy: 0, r: 60, t: .95, dmg: 18, set: new Set() }); Snd.fx('dash'); }
  if (P.at >= c.len) { if (P.act === 'power' || P.act === 'kick3' || P.act === 'hyakuEnd' || P.combo >= 3) { P.combo = 0; P.lock = .28; } P.act = null; }
}
function strike(box, dmg, launch) {
  if (TIDE.weak) dmg *= .7;      // 晒到沒力
  P.dbgAtk = { b: box, t: .12 };
  const tier = P.act === 'hyaku' || P.act === 'mill' ? 0 : /^(kick3|power|dive|hyakuEnd)$/.test(P.act || '') ? 3 : /^(kick2|sweep|air)$/.test(P.act || '') ? 2 : 1;
  const fx0 = !hrig && rig ? P.x + P.dir * rig.foot[0] * HS : (box[0] + box[2]) / 2, fy0 = !hrig && rig ? P.y - HIPY + rig.foot[1] * HS : (box[1] + box[3]) / 2;
  const pt = tb => [clamp(fx0, tb[0] - 8, tb[2] + 8), clamp(fy0, tb[1] + 6, tb[3] - 6)];
  for (const f of G.foes) if (!f.dead && !P.hitSet?.has(f) && hitBox(box, foeBox(f))) { P.hitSet?.add(f); const [hx, hy] = pt(foeBox(f)); hitFoe(f, dmg, P.dir, launch, hx, hy, tier); if (P.act === 'kick3') { PAN.pounce(f); ORCA.ram(f); } if (P.act === 'hyaku') { f.vx = P.dir * 30; f.vy = 0; } P.en = Math.min(100, P.en + (P.act === 'hyaku' ? 1 : 7)); if (P.act === 'dive') { P.vy = -620; P.act = null; P.jumps = 1; } }
  const b = G.boss; if (b && !P.hitSet?.has(b) && bossHit(box, b)) { P.hitSet?.add(b); hitBoss(b, dmg, P.dir); P.en = Math.min(100, P.en + (P.act === 'hyaku' ? 1 : 4)); if (P.act === 'dive') { P.vy = -620; P.act = null; P.jumps = 1; } }
  env(box, P.hitSet); PAN.strike(box, P.hitSet);
}
function env(box, set) {
  for (const s of G.shots) if (s.k === 'ball' && s.foe && !(s.wait > 0) && hitBox(box, [s.x - 34, s.y - 34, s.x + 34, s.y + 34])) { Object.assign(s, { foe: 0, act: 'ball', vx: P.dir * 860, vy: 0, dmg: 42, big: 1, z: 40, t: 1.6, set: new Set(), old: 1 }); Snd.fx('big'); G.stop = .06; G.shake = 10; fxHit(s.x, s.y, 220); text(s.x, s.y - 40, '踢回去！', '#ffd66b', 26); }                                                    // 打得到的場景物件：燭台、大鐘、裂牆
  for (const i of G.items) if (!i.gone && ['candle', 'bell', 'seal', 'rift', 'gong'].includes(i.k) && !set?.has(i)) { const h = i.k === 'bell' ? [i.x - 80, i.y - 330, i.x + 80, i.y - 130] : i.k === 'rift' ? [i.x - 40, i.y - 180, i.x + 40, i.y] : [i.x - 22, i.y - 120, i.x + 22, i.y]; if (hitBox(box, h)) { set?.add(i); hitItem(i); } }
  for (const h of R.H) if (h.k === 'post' && !h.gone && hitBox(box, [h.x - 14, h.y - 90, h.x + 14, h.y])) { h.gone = 1; Snd.fx('break'); burst(h.x, h.y - 50, 5); }
  BEAT.strike(box, set, P.dir);
  for (const s of R.S) if (s[4] === 'wall' && hitBox(box, [s[0] - 8, s[1], s[0] + s[2] + 8, s[1] + s[3]])) { R.S = R.S.filter(q => q !== s); G.flags[wallKey(R.id, s)] = 1; Snd.fx('big'); G.shake = 14; for (let i = 0; i < 40; i++) ember(s[0] + 30, rnd(s[1], s[1] + s[3])); text(s[0] + 30, s[1] - 10, '牆塌了', '#ffd9a8'); }
}
function hitItem(i) {
  if (i.k === 'gong') return TIDE.gong(i);
  if (i.k === 'rift') { i.gone = 1; const rk = i.v || ('rift_' + R.id); G.flags[rk] = 1; Snd.fx('break'); Snd.fx('gate'); G.shake = 12; for (let j = 0; j < 30; j++) ember(i.x + rnd(-40, 40), i.y - rnd(10, 180)); const d = R.doors.find(q => (q.show || q.need) === rk); banner('找到隱密門了', d?.need && !G.flags[d.need] ? (d.lockLabel || '這扇門上了鎖，需要找到鑰匙才能打開') : '站到門前往上，就能進去'); return; }
  if (i.k === 'seal') { i.hp = (i.hp ?? 3) - 1; i.sh = .2; burst(i.x, i.y - 60, 8); if (i.hp > 0) return; i.gone = 1; G.flags[R.id + 'seal' + i.x] = 1; const n = seals(); Snd.fx('break'); G.shake = 12; for (let j = 0; j < 26; j++) ember(i.x, i.y - 60); drop(i.x, i.y - 80, 'energy'); if (n >= R.seal) { G.flags[R.id + 'seal'] = 1; Snd.fx('bell'); } banner(`血月石 ${n}／${R.seal}`, n >= R.seal ? '門上的鎖鏈斷了' : '還有血月石藏在附近'); return; }
  if (i.k === 'candle') { i.gone = 1; Snd.fx('break'); G.fx.push({ k: 'impact', x: i.x, y: i.y - 70, s: 150, t: 0, T: .3 }); drop(i.x, i.y - 60, i.v || (Math.random() < .2 ? 'heart' : 'energy')); return; }
  if (G.flags.bell) return; const n = shards(); if (n < 3) { text(i.x, i.y - 340, `鐘一動也不動……鐘之碎片 ${n}／3`, '#ffd9a8', 24); Snd.fx('hit'); return; }
  G.flags.bell = 1; i.ring = 6; Snd.fx('bell'); setTimeout(() => Snd.fx('bell'), 1300); setTimeout(() => Snd.fx('bell'), 2600); G.shake = 16; banner('大鐘響了', '薔薇迴廊盡頭的鐵門打開了');
}
const seals = () => ROOMS[R.id].items.filter(i => i[0] === 'seal' && G.flags[R.id + 'seal' + i[1]]).length;
const shards = () => ['110', '1150', '190'].filter(x => G.flags['towershard' + x]).length;
const banner = (a, b) => { G.ban = { a, b, t: 4 }; };
// 羽化萬劍：劍群飛出去的時候一段一段扣血，最後一波由 ultBoom 收尾
const onScreen = () => { const x0 = G.cam.x - 40, x1 = G.cam.x + VW + 40; return G.foes.filter(f => !f.dead && f.x > x0 && f.x < x1); };
function bladesTick(c) {
  P.bl.x = P.x; P.bl.y = P.y;
  const T = onScreen().map(f => { const b = foeBox(f); return { x: f.x, y: b[3], w: b[2] - b[0], h: b[3] - b[1] }; }), B = G.boss; if (B && !B.dead && !(B.wait > 0)) { const b = bossBox(B); for (let i = 0; i < 3; i++) T.push({ x: (b[0] + b[2]) / 2, y: b[3], w: (b[2] - b[0]) * .8, h: b[3] - b[1] }); }
  bladesStep(P.bl, P.at, T, Snd);
  for (let i = 0; i < c.hits.length; i++) if (P.at >= c.hits[i][0] && !(P.sent & 1 << i)) { P.sent |= 1 << i; G.shake = Math.max(G.shake, 9); G.shots = G.shots.filter(s => !s.foe); for (const f of onScreen()) { const g = f.guard; f.guard = 0; hitFoe(f, 9, Math.sign(f.x - P.x) || P.dir); f.guard = g; } if (G.boss) { hitBoss(G.boss, 9, P.dir); if (G.mode !== 'play') return false; } }
  return true;
}
// 百烈虎拳波：先衝到最近的敵人面前，連打；虎頭衝到誰身上誰才扣血
function tigerTick(c, dt) {
  const U = P.bl, D = P.dir, t = P.at; U.x = P.x; U.y = P.y; const B = G.boss && !G.boss.dead && !(G.boss.wait > 0) ? G.boss : null, hot = f => { const b = f === B ? bossBox(f) : foeBox(f); return [(b[0] + b[2]) / 2, (b[2] - b[0]) / 2]; };
  if (t < .42) { const L = [...onScreen(), ...(B ? [B] : [])].map(f => { const [x, w] = hot(f); return (x - P.x) * D - w; }).filter(d => d > -60 && d < 520), n = Math.min(...L, 999); P.vx = n < 900 && n > 74 ? D * Math.min(1100, (n - 70) / dt) : 0; } else P.vx = 0;
  tigerStep(U, t, Snd);
  for (let i = 0; i < c.hits.length; i++) if (t >= c.hits[i][0] && !(P.sent & 1 << i)) { P.sent |= 1 << i; G.shake = Math.max(G.shake, 5); const box = [P.x + (D > 0 ? -20 : -REACH), P.y - 205, P.x + (D > 0 ? REACH : 20), P.y - 5]; G.shots = G.shots.filter(s => !s.foe || Math.abs(s.x - P.x) > 260); for (const f of onScreen()) if (hitBox(box, foeBox(f))) { const g = f.guard; f.guard = 0; hitFoe(f, 3, D); f.guard = g; if (f.vx) f.vx = D * 14; } if (B && bossHit(box, B)) { hitBoss(B, 2.5, D); if (G.mode !== 'play') return false; } }
  return true;
}
function tigerHit() {      // 收招之後虎頭還在飛，也要算
  const U = P.bl; if (!U?.tiger || U.R !== R) return; const t = P.act === 'ult' ? P.at : U.t || 9, X = tigerFront(U, t); if (X === null || t > 3.2) return; const D = U.dir, box = [Math.min(U.fx - D * 30, X + D * 60), U.fy - 270, Math.max(U.fx - D * 30, X + D * 60), U.fy + 20]; if (Math.random() < .8) ember(X - D * 40, U.fy - rnd(0, 230));
  for (const s of G.shots) if (s.foe && hitBox(box, [s.x - 20, s.y - 20, s.x + 20, s.y + 20])) s.t = 0;
  for (const f of G.foes) if (!f.dead && !U.set.has(f) && hitBox(box, foeBox(f))) { U.set.add(f); const g = f.guard; f.guard = 0; hitFoe(f, 80, D, 1); f.guard = g; } if (G.boss && !U.set.has(G.boss) && bossHit(box, G.boss)) { U.set.add(G.boss); hitBoss(G.boss, 66, D); }
}
function outfxTick(c, dt) {
  const U = P.bl, D = P.dir, t = P.at; if (!U) return true; U.x = P.x; U.y = P.y;
  outUltStep(U, t, Snd, G);
  for (let i = 0; i < (c.hits || []).length; i++) if (t >= c.hits[i][0] && !(P.sent & 1 << i)) {
    P.sent |= 1 << i; G.shake = Math.max(G.shake, c.outfx === 'dragon' ? 6 : 10);
    G.shots = G.shots.filter(s => !s.foe);
    for (const f of onScreen()) { const g = f.guard; f.guard = 0; hitFoe(f, c.hits[i][1] * 1.4, Math.sign(f.x - P.x) || D); f.guard = g; }
    if (G.boss) { hitBoss(G.boss, c.hits[i][1] * 1.3, D); if (G.mode !== 'play') return false; }
  }
  return true;
}
function ultBoom() { if (CLIPS.ult?.tiger || CLIPS.ult?.outfx === 'dragon') { P.inv = 1; G.shake = 26; G.stop = .06; P.vx = -P.dir * 160; return; } const bl = CLIPS.ult?.blades || CLIPS.ult?.outfx; P.inv = 1.4; G.shake = 26; Snd.fx('big'); const x0 = G.cam.x - 40, x1 = G.cam.x + VW + 40; for (const f of G.foes) if (!f.dead && f.x > x0 && f.x < x1) hitFoe(f, bl ? 66 : 80, P.dir, 1); G.shots = G.shots.filter(s => !s.foe); if (G.boss) hitBoss(G.boss, bl ? 56 : 95, P.dir); }
function ultimate() { TIDE.night(10, 1); if (hrig) { if (CLIPS.ult?.dform) { P.bl = null; P.vx = 0; const y = floorAt(P.x, P.y + 640, 640); dformStart(G, P, { Snd, text, ember, foeBox, hitFoe, hitBoss, bossHit, floor: y === null ? P.y : y, dur: CLIPS.ult.dform }); return; } P.bl = null; P.en = 0; P.vx = 0; act('ult'); if (CLIPS.ult.blades || CLIPS.ult.tiger || CLIPS.ult.outfx) { const y = floorAt(P.x, P.y + 640, 640), fl = y === null ? P.y : y; P.bl = CLIPS.ult.outfx ? outUltMake(CLIPS.ult.outfx, P, fl) : (CLIPS.ult.tiger ? tigerMake : bladesMake)(P, fl); P.bl.R = R; } G.stop = .22; G.shake = 10; Snd.fx('big'); text(P.x, P.y - 215, NAMES[hero].ult, '#ffd66b', 34); return; } P.en = 0; P.act = null; P.vx = 0; G.mode = 'cut'; const l = G.ulted ? ['crescent'] : ['eye', 'crescent']; G.ulted = 1; Snd.fx('big');
  seq(l, () => { G.mode = 'play'; P.inv = RLEN + .9; G.shake = 22; Snd.fx('big'); act('storm'); P.fired = 1; const x0 = G.cam.x - 40, x1 = G.cam.x + VW + 40, L = G.foes.filter(f => !f.dead && f.x > x0 && f.x < x1).map(f => ({ x: f.x, y: f.y, h: f.h || 180, f })), B = G.boss && !G.boss.dead ? G.boss : null; if (B) { const b = bossBox(B); L.unshift({ x: (b[0] + b[2]) / 2, y: b[3], h: b[3] - b[1] }); }
    L.sort((a, b) => (a.x - P.x) * P.dir < 0 ? 1 : Math.abs(a.x - P.x) - Math.abs(b.x - P.x)); G.rift = riftMake(P.x, P.y, P.dir, L.length ? L : [{ x: P.x + P.dir * 330, y: P.y, h: 180 }]); G.rift.R = R; }); }
// 斷界：五道月牙各補一刀，合攏時重擊全畫面
function riftTick(dt) {
  const U = G.rift; if (!U) return; if (U.R !== R || P.dead) { G.rift = null; return; } P.inv = Math.max(P.inv, .5); P.vx = 0; G.shots = G.shots.filter(s => !s.foe); if (P.at > .3 && U.t < .62 && P.act === 'storm') P.at = .16;
  const x0 = G.cam.x - 40, x1 = G.cam.x + VW + 40, on = () => G.foes.filter(f => !f.dead && f.x > x0 && f.x < x1); for (const f of on()) { f.vx = 0; f.t = Math.max(f.t || 0, .3); }
  for (const e of riftStep(U, dt, Snd)) { const last = e === 'slam'; G.shake = last ? 32 : Math.max(G.shake, 9); if (last) { G.stop = .1; act('kick3'); P.at = .2; P.done = 1; } for (const f of on()) { const q = f.guard; f.guard = 0; hitFoe(f, last ? 80 : 5, P.dir, last); f.guard = q; } if (G.boss && !G.boss.dead) hitBoss(G.boss, last ? 85 : 6, P.dir); if (G.mode !== 'play') return; }
  if (U.t > RLEN) G.rift = null;
}
const nearDoor = () => R.doors.find(d => d.up && (!d.hid || G.flags[d.show || d.need]) && Math.abs(P.x - d.x) < 60 && Math.abs(P.y - d.y) < 12);

// ---------- 每格更新 ----------
function step(dt) {
  if (G.mode === 'talk') { for (const k in press) press[k] -= dt; G.fade = Math.max(0, G.fade - dt * 1.8); talk.step(dt); if (press.atk > 0 || press.jump > 0) { press.atk = press.jump = 0; talk.next(); } return; } if (G.mode === 'siege') return siege.step(dt); if (G.mode === 'raid') return raid.step(dt);
  if (G.mode !== 'play') return; if (G.card) { const d = RW.cardStep(dt, press); if (d?.to) enter(d.to, d.at, d.dir); return; } if (G.tut) { tutor.step(dt); if (!G.tut) return; } G.t += dt; G.morph = Math.max(0, (G.morph || 0) - dt); if (G.down) G.down.t += dt; if (G.lie?.length) { for (const o of G.lie) { o.t += dt; const y = o.y; if (o.fl === undefined) { const q = floorAt(o.x, o.y + 260, 262); o.fl = q === null ? 600 : q; } o.y = Math.min(o.fl, y + 900 * dt); } G.lie = G.lie.filter(o => o.t < 1.1); } if (G.after && (G.after.t -= dt) <= 0) { const f = G.after.f; G.after = null; G.down = null; return f(); } R.t += dt; for (const k in press) press[k] -= dt;
  if (G.stop > 0) { G.stop -= dt; return; } if (G.slow > 0) { G.slow -= dt; dt *= .35; }
  for (const p of R.P) { p.px = p.x; p.py = p.y; if (p.T && !p.m) { const s = Math.sin(R.t * 2 * Math.PI / p.T); p.x = p.bx + p.ax * s; p.y = p.by + p.ay * s; } }
  TIDE.step(dt); ORCA.step(dt); beasts.hazards(dt); BEAT.before(); updPlayer(dt); BEAT.step(dt); if (G.mode === 'play') beasts.crew.yo.step(dt, foeBox, hitFoe, hitBoss, bossBox); if (G.mode === 'play') RW.step(dt); if (G.mode === 'play') PAN.step(dt); if (G.mode === 'play') summonStep(G, dt, { foeBox, hitFoe, hitBoss, bossHit, Snd, ember, fx: (k, x, y, s, T, o) => G.fx.push({ k, x, y, s, t: 0, T, ...o }) }); if (P.bl && G.mode === 'play') { tigerHit(); outUltHit(G, P.bl, P.act === 'ult' ? P.at : P.bl.t || 9, { foeBox, hitFoe, hitBoss, bossHit, ember }); } riftTick(dt); midTalk(); if (G.mode !== 'play') return; ambush.step(dt); if (G.mode !== 'play') return;
  for (const f of G.foes) if (Math.abs(f.x - P.x) < 1300 && !STAT.foeStep(f, dt)) { G.by = f.k; updFoe(f, dt * TIDE.slow); } G.foes = G.foes.filter(f => !f.dead && f.hp > 0); if (G.boss && !G.boss.dead) { if (G.rift) G.boss.flash = Math.max(0, (G.boss.flash || 0) - dt); else { G.by = G.boss.kind; STAT.foeStep(G.boss, dt); updBoss(G.boss, dt * TIDE.slow * (G.boss.haste > 0 ? 1.32 : 1)); if (G.boss.haste > 0) G.boss.haste -= dt * TIDE.slow; touchBoss(G.boss); } }
  for (const s of G.shots) {
    const q = s.foe ? dt * TIDE.slow : dt; if (s.wait > 0) { s.wait -= q; continue; } s.t -= q; s.x += s.vx * q; s.y += s.vy * q;
    if (s.foe) { G.by = s.im || s.k; if (beasts.shotStep(s, q)) continue; const h = s.k === 'quake' ? [s.x - 26, s.y - 95, s.x + 26, s.y] : [s.x - s.r, s.y - s.r, s.x + s.r, s.y + s.r]; if (hitBox(h, plBox()) && hurt(s.dmg, Math.sign(s.vx) || 1) && s.k !== 'quake') s.t = 0; if (s.k === 'fire' && s.y > 590) { s.t = 0; G.fx.push({ k: 'impact', x: s.x, y: 580, s: 220, t: 0, T: .35 }); G.shake = Math.max(G.shake, 5); } }
    else if (s.act) { const z = s.z || (s.big ? 46 : 28), h = [s.x - z, s.y - z, s.x + z, s.y + z], near = !s.old && (s.old = 1, h[s.vx > 0 ? 0 : 2] = P.x - Math.sign(s.vx) * 50, h[3] = Math.max(h[3], P.y - 30)), hit1 = (f, d) => { s.set.add(f); if (s.k !== 'fire' && !s.thru) s.t = 0; P.en = Math.min(100, P.en + (/^(kick|air|sweep)/.test(s.act) ? d : 0)); }; env(h, s.set);
      for (const f of G.foes) if (s.t > 0 && !f.dead && !s.set.has(f) && hitBox(h, foeBox(f))) { hit1(f, 7); hitFoe(f, s.dmg, Math.sign(s.vx), s.big); if (s.im === 'fireball') STAT.foe(f, 'burn', 5); } if (G.boss && s.t > 0 && !s.set.has(G.boss) && bossHit(h, G.boss)) { hit1(G.boss, 4); hitBoss(G.boss, s.dmg, Math.sign(s.vx)); if (G.mode !== 'play') return; if (s.im === 'fireball') STAT.foe(G.boss, 'burn', 6); } if (s.t > 0 && solidAt(s.x, s.y)) { s.t = 0; burst(s.x, s.y, 4); }
      for (const o of G.shots) if (o.foe && o.k !== 'quake' && !(o.wait > 0) && Math.hypot(o.x - s.x, o.y - s.y) < 60) { o.t = 0; burst(o.x, o.y, 4); } }
    else { const h = [s.x - 40, s.y - 75, s.x + 40, s.y + 75]; if (Math.random() < .6) ember(s.x, s.y + rnd(-60, 60));
      for (const f of G.foes) if (!s.set.has(f) && hitBox(h, foeBox(f))) { s.set.add(f); hitFoe(f, s.dmg, Math.sign(s.vx)); } if (G.boss && !s.set.has(G.boss) && bossHit(h, G.boss)) { s.set.add(G.boss); hitBoss(G.boss, s.dmg, Math.sign(s.vx)); }
      for (const i of G.items) if (i.k === 'candle' && !i.gone && hitBox(h, [i.x - 20, i.y - 120, i.x + 20, i.y])) hitItem(i); for (const o of G.shots) if (o.foe && o.k !== 'quake' && !(o.wait > 0) && Math.hypot(o.x - s.x, o.y - s.y) < 80) { o.t = 0; burst(o.x, o.y, 4); } }
  }
  if (G.mode !== 'play') return; G.shots = G.shots.filter(s => s.t > 0);
  for (const d of G.drops) { d.t -= dt; d.vy += 1200 * dt; d.y += d.vy * dt; const f = floorAt(d.x, d.y, d.vy * dt + 4); if (f !== null && d.vy > 0) { d.y = f; d.vy = 0; } if (Math.abs(d.x - P.x) < 46 && d.y > P.y - 180 && d.y < P.y + 30) { d.t = 0; Snd.fx('pick'); if (d.k === 'heart') { P.hp = Math.min(P.max, P.hp + 16); text(P.x, P.y - 190, '+16', '#ff9db0'); } else { P.en = Math.min(100, P.en + 22); text(P.x, P.y - 190, '赤月 +22', '#ffcf8a'); } } } G.drops = G.drops.filter(d => d.t > 0);
  for (const i of G.items) { i.t += dt; if (i.ring > 0) i.ring -= dt; if (i.k === 'rift') continue; if (i.k === 'skill' && !i.gone && P.x > i.x - 40) { RW.take(i); continue; } if (i.gone || Math.abs(i.x - P.x) > 48 || Math.abs(i.y - P.y) > 110) { i.in = 0; continue; }
    if (i.k === 'chest') RW.take(i);
    if (i.k === 'save' && !i.in) { const f = 'box_' + R.id + i.x, full = i.v === 'full', n = full ? P.max : G.flags[f] ? 0 : 15, up = Math.round(Math.min(n, P.max - P.hp)); i.in = 1; P.hp += up; G.flags[f] = 1; i.open = 1; save(i.x, i.y); if (up > 0) text(P.x, P.y - 190, '+' + up, '#ff9db0'); if (R.t > .5 && !(G.title > 0)) banner('音樂盒', full ? '體力補滿了。前面有很強的對手' : up > 0 ? `已經記住這裡，體力 +${up}` : '已經記住這裡'); Snd.fx('pick'); }
    if (i.k === 'key') { i.gone = 1; G.flags[i.v] = G.flags[R.id + 'key' + i.x] = 1; Snd.fx('pick'); banner(i.v2 ? `拿到「${i.v2}」` : '拿到鑰匙', i.v2 ? '可以打開關卡裡的隱密門了' : '前面的門可以打開了'); }
    if (i.k === 'relic') { i.gone = 1; G.flags.relic = 1; banner('得到「赤月紅鞋」', '在空中再按一次跳，可以二段跳'); Snd.fx('bell'); }
    if (i.k === 'shard') { i.gone = 1; G.flags['towershard' + i.x] = 1; Snd.fx('pick'); banner(`鐘之碎片 ${shards()}／3`, shards() === 3 ? '到鐘樓頂端，跳起來踢響大鐘' : '還有碎片藏在鐘樓裡'); }
    if (i.k === 'heal') { i.gone = 1; G.flags[R.id + i.k + i.x] = 1; P.max += 25; P.hp = P.max; Snd.fx('pick'); banner('紅玫瑰', '體力上限增加了'); } } G.items = G.items.filter(i => !i.gone);
  for (const f of G.fx) { f.t += dt; if (f.fol) { f.x += P.vx * dt; f.y += P.vy * dt; } } G.fx = G.fx.filter(f => f.t < f.T); for (const p of G.parts) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.k === 'e') p.vy += 260 * dt; } G.parts = G.parts.filter(p => p.t > 0); for (const t of G.texts) { t.t -= dt; t.y -= 46 * dt; } G.texts = G.texts.filter(t => t.t > 0);
  if (G.ban && (G.ban.t -= dt) <= 0) G.ban = null; G.title = Math.max(0, G.title - dt); G.fade = Math.max(0, G.fade - dt * 1.8); G.shake = Math.max(0, G.shake - dt * 40);
  stepGates({ R, P, flags: G.flags, Snd }, dt);
  for (const d of R.doors) { const lock = d.need && !G.flags[d.need]; if (d.gate && (lock || d.o < .8) && P.x > d.x - 60 && Math.abs(P.y - d.y) < 330) { P.x = d.x - 60; P.vx = 0; } if (lock) continue; if (d.up ? nearDoor() === d && P.ground && take('up') : (PART.sea || PART.sun ? d.dir > 0 ? P.x > d.x - 40 : P.x < d.x + 40 : Math.abs(P.x - d.x) < 40) && Math.abs(P.y - d.y) < 200 && (d.dir > 0 ? P.vx > 0 || G.keys.right : P.vx < 0 || G.keys.left)) { if (RW.clear(d)) return; enter(d.to, d.at, d.dir); return; } }
  if (P.ground && !P.gr0 && P.vy0 > 260) Snd.fx('land', P.x, Math.min(1, P.vy0 / 900)); P.gr0 = P.ground; P.vy0 = P.vy; SYS.visit(dt);
  anim(dt); cam(dt);
}
function cam(dt, snap) { const D = G.boss, tx = clamp(D?.form === 4 ? Math.min(P.x - 150, 130 + P.x * .3) : P.x + P.dir * 90 + (D?.kind === 'dtail' ? 130 : 0) - VW / 2, 0, R.w - VW), ty = clamp(P.y - 430, 0, R.h - VH), k = snap ? 1 : 1 - Math.exp(-5 * dt); G.cam.x = lerp(G.cam.x, tx, k); G.cam.y = lerp(G.cam.y, ty, k); }
function ghost(t, col, xf, a) { const c = P.ghosts.length < 5 ? document.createElement('canvas') : P.ghosts.shift().c, src = (hrig || rig).canvas; c.width = src.width; c.height = src.height; const g = c.getContext('2d'); g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); P.ghosts.push({ c, x: P.x, y: P.y, d: P.dir, t, xf, a }); }
function anim(dt) {
  flipTick(P, dt); const tLook = P.turnT > 0 ? Math.sin((1 - P.turnT / TURN) * Math.PI) * .85 : 0;
  if (hrig) { P.still = P.ground && !P.act && Math.abs(P.vx) < 12 ? (P.still || 0) + dt : 0; hrig.live(P, dt, { hurt: P.dead || P.hurt > 0, calm: !G.boss && P.still > .8, look: P.still > 2 || tLook > .25 }); if (P.dash > 0) { P.gt = (P.gt || 0) - dt; if (P.gt <= 0) { P.gt = .06; ghost(.28, { feather: '#ffe2a0a0', bloodmoon: '#e01848a0', dragon: '#ff8020a0', bone: '#60e8ffa0' }[hero] || '#ff1f44a0'); } } else if (flipOn(P) && P.fl < FLIP * .6) { P.gt = (P.gt || 0) - dt; if (P.gt <= 0) { P.gt = .04; ghost(.12, { feather: '#ffe2a0', bloodmoon: '#e01848', dragon: '#ff8020', bone: '#60e8ff' }[hero] || '#ff1f44', flipXf(P), .3); } } for (const g of P.ghosts) g.t -= dt; P.ghosts = P.ghosts.filter(g => g.t > 0); return; }
  let q, k = 18; if (P.dead || P.hurt > 0) q = LOCO.hurt(); else if (P.dash > 0) { q = LOCO.dash(); k = 34; } else if (P.act) { q = clipPose(P.act, P.at); k = P.act === 'hyaku' ? 240 : 60; } else if (flipOn(P)) { q = TUCK(P.fl / FLIP); k = 42; } else if (!P.ground) q = P.vy < 0 ? LOCO.rise() : LOCO.fall(); else if (P.crouch || P.lock > .05) q = LOCO.crouch(); else if (P.land > 0 && Math.abs(P.vx) < 90) { q = mix(LOCO.idle(G.t), LOCO.crouch(), Math.min(.55, P.land * 5)); k = 28; } else if (Math.abs(P.vx) > 45) { const v = P.vx * P.dir; P.ph += v * dt * stepRate(v); q = LOCO.move(P.ph, v); if (P.brake) q = { ...q, lean: q.lean - 7, head: q.head - 4 }; else if (Math.abs(P.vx) < 170) q = { ...q, lean: q.lean + 4 }; k = 24; } else q = LOCO.idle(G.t);
  // 站著不動 2 秒：轉頭 45 度看鏡頭；一有動作就轉回去；轉身時也經由斜正面平滑轉過去
  P.still = P.ground && !P.act && !P.dead && P.hurt <= 0 && P.dash <= 0 && !P.crouch && !P.lock && Math.abs(P.vx) < 12 ? (P.still || 0) + dt : 0; if (P.still > 2) { const u = Math.min(1, (P.still - 2) / .5); P.look = u * u * (3 - 2 * u); } else P.look = Math.max(0, (P.look || 0) - dt * 6);
  const pl = P.pose.plant, m = mix(P.pose, q, 1 - Math.exp(-k * dt)); if (P.act === 'mill') m.sx = q.sx; else m.sx = 1; if (pl !== q.plant) m.y = q.plant ? 0 : m.y; m.look = Math.max(P.look, tLook); if (m.look) m.head += 3 * Math.sin(m.look * Math.PI) - 2 * m.look; P.ty = !P.act && !flipOn(P) && !(P.dash > 0) && !(P.hurt > 0) && !P.dead ? turnYaw(P) : null; if (P.ty != null) { m.yaw = P.ty; m.va = 10; m.look = 0; } P.pose = m;      // 轉身用差分圖真的轉過去
  rig.red = !!G.flags.relic; rig.render(m, dt, P.vx * P.dir + (P.turnT > 0 ? 180 : 0), P.vy, P.flash > 0 ? [1, .1, .2, .35] : null, flipVel(P, P.vx * P.dir, P.vy));
  if (P.dash > 0) { P.gt = (P.gt || 0) - dt; if (P.gt <= 0) { P.gt = .045; ghost(.32, '#ff1f44c0'); } }
  else if (flipOn(P) && P.fl < FLIP * .6) { P.gt = (P.gt || 0) - dt; if (P.gt <= 0) { P.gt = .04; ghost(.12, G.flags.relic ? '#ff3a58' : '#ff8aa0', flipXf(P), .32); } }      // 翻轉殘影：留下前幾格的影子，轉動才有速度感
  for (const g of P.ghosts) g.t -= dt; P.ghosts = P.ghosts.filter(g => g.t > 0);
}

// ---------- 畫面 ----------
const petals = Array.from({ length: 24 }, (_, idx) => ({ x: rnd(0, VW), y: rnd(0, VH), s: rnd(10, 23), v: rnd(18, 48), i: Math.random() * 24 | 0, a: rnd(0, 6), al: rnd(.24, .58), g: rnd(0, 6.28), fg: idx % 5 >= 3 }));
const spr = (k, x, y, h, dir = 1, base = 1) => { const i = IMG[k]; if (!i) return false; const w = i.width * h / i.height; ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); ctx.drawImage(i, -w / 2, base ? -h : -h / 2, w, h); ctx.restore(); return true; };
function sheet(k, f) { const im = IMG['fx_' + k]; if (!im) return; const n = Math.min(15, f.t / f.T * 16 | 0), cw = im.width / 4, ch = im.height / 4, w = f.s, h = w * ch / cw; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(f.x, f.y); ctx.scale(f.dir || 1, 1); ctx.rotate((f.rot || 0) + (k === 'slash' ? -.9 : 0)); ctx.drawImage(im, n % 4 * cw + 1, (n / 4 | 0) * ch + 1, cw - 2, ch - 2, -w / 2, -h / 2, w, h); ctx.restore(); }
const doors25 = part => { for (const b of R.bars) { const s = b.s; drawDoor(ctx, IMG, s[0] + 30, s[1] + s[3] + 4, 300, b.o, glow, b.m || 1, part, G.t); } for (const d of R.doors) if (d.gate) drawDoor(ctx, IMG, d.x, d.y + 4, 270, d.o, glow, d.dir > 0 ? 1 : -1, part, G.t); };
const LED = () => (R && G.mode !== 'pvp' && IMG['ledge' + R.led]) || IMG.ledge;
// 地磚圖上緣是透明的草葉；量出實心面從第幾列開始，底色只能墊在那之下，不然透明處會露出一條方形底
const solidTop = new Map(); const topOf = i => { if (solidTop.has(i)) return solidTop.get(i); const c = document.createElement('canvas'); c.width = 200; c.height = i.height; const x = c.getContext('2d', { willReadFrequently: true }); let r = 0; try { x.drawImage(i, i.width * .25, 0, i.width * .5, i.height, 0, 0, 200, i.height); const d = x.getImageData(0, 0, 200, i.height).data; for (r = 0; r < i.height * .5; r++) { let n = 0; for (let a = 0; a < 200; a++) if (d[(r * 200 + a) * 4 + 3] > 230) n++; if (n > 192) break; } } catch { r = i.height * .3; } solidTop.set(i, r / i.height); return r / i.height; };
G.paint = { block: s => block(s), ledge: (...a) => ledge(...a) };
const RIM = { w: '#c4dcff', s: '#c8ecff', c: '#d8e0ff', g: '#ffe0a8', t: '#ffd4b0', d: '#ffccd8' };
const propTone = () => ({ w: 'brightness(.88) saturate(.88) hue-rotate(-8deg)', s: 'brightness(.86) saturate(.78) hue-rotate(-14deg)', c: 'brightness(.88) saturate(.85)', g: 'brightness(.94) sepia(.14)', t: 'brightness(.92) sepia(.16)', d: 'brightness(.88) saturate(1.06)' }[R?.mid] || '');
const groundShade = (x, y, rx, ry = 5.5) => { ctx.fillStyle = 'rgba(0,0,0,.58)'; ctx.beginPath(); ctx.ellipse(x, y + 1, rx, ry, 0, 0, 7); ctx.fill(); };
function rimLine(x, y, w) {
  const col = RIM[R?.mid] || '#f0d8e0';
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.62)'; ctx.fillRect(x, y + 3, w, 5);
  ctx.globalAlpha = .68; ctx.fillStyle = col; ctx.fillRect(x + 1, y - 1, Math.max(0, w - 2), 3);
  ctx.globalAlpha = .52; ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 3, y - 1, Math.max(0, w - 6), 1.4);
  ctx.restore();
}
function support(x, y, w, h, kind) {
  if (kind) return; // 會塌／移動平台不畫固定支架
  const led = R?.led ?? 1, y0 = y + Math.min(36, h * .58), pad = Math.min(34, w * .18), lx = x + pad, rx = x + w - pad;
  ctx.save();
  if (led === 0) { // 黑森林：深木斜撐托架＋淡出垂蔓
    for (const [bx, d] of [[lx, 1], [rx, -1]]) {
      ctx.strokeStyle = '#1b1416'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(bx, y0 - 2); ctx.lineTo(bx, y0 + 28); ctx.moveTo(bx, y0 + 20); ctx.lineTo(bx + d * 24, y0 - 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(72,94,64,.42)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(bx + d * 2, y0 + 18); ctx.lineTo(bx + d * 22, y0); ctx.stroke();
      const vg = ctx.createLinearGradient(0, y0 + 22, 0, y0 + 62); vg.addColorStop(0, 'rgba(28,42,26,.72)'); vg.addColorStop(1, 'rgba(28,42,26,0)');
      ctx.strokeStyle = vg; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(bx, y0 + 24); ctx.quadraticCurveTo(bx - d * 5, y0 + 44, bx + d * 2, y0 + 62); ctx.stroke();
    }
  } else if (led === 2) { // 礦坑：斜撐木梁與鐵扣
    ctx.strokeStyle = '#2d1c10'; ctx.lineWidth = 8; ctx.lineCap = 'butt';
    for (const [bx, d] of [[lx, 1], [rx, -1]]) {
      ctx.beginPath(); ctx.moveTo(bx, y0 - 2); ctx.lineTo(bx, y0 + 46); ctx.moveTo(bx, y0 + 26); ctx.lineTo(bx + d * 28, y0 - 2); ctx.stroke();
      ctx.fillStyle = '#5a4534'; ctx.fillRect(bx - 5, y0 - 2, 10, 8);
    }
  } else { // 墓園／教堂／要塞／深淵：鐵藝托架＋淡出短鎖鏈
    for (const [bx, d] of [[lx, 1], [rx, -1]]) {
      ctx.strokeStyle = '#282534'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(bx, y0 - 2); ctx.lineTo(bx, y0 + 34); ctx.quadraticCurveTo(bx + d * 18, y0 + 22, bx + d * 26, y0 - 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(130,140,165,.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(bx + d * 2, y0); ctx.quadraticCurveTo(bx + d * 16, y0 + 18, bx + d * 23, y0); ctx.stroke();
      const g = ctx.createLinearGradient(0, y0 + 28, 0, y0 + 76); g.addColorStop(0, 'rgba(30,28,42,.8)'); g.addColorStop(1, 'rgba(30,28,42,0)'); ctx.strokeStyle = g; ctx.lineWidth = 3;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(bx, y0 + 34 + i * 11, i % 2 ? 2.5 : 4.5, 5.5, 0, 0, 7); ctx.stroke(); }
    }
  }
  ctx.restore();
}
function ledge(x, y, w, h, kind) {
  support(x, y, w, h, kind);
  const i = LED();
  if (i) {
    const s = h / i.height, m = Math.min(i.width * .2, w * .3 / s), cw = m * s, midX = x - 6 + cw, midW = Math.max(0, w + 12 - 2 * cw), srcMid = i.width - m * 2, natW = Math.max(48, srcMid * s);
    ctx.drawImage(i, 0, 0, m, i.height, x - 6, y - 5, cw, h);
    if (midW > 0) {
      ctx.save(); ctx.beginPath(); ctx.rect(midX, y - 10, midW, h + 16); ctx.clip();
      for (let a = 0, idx = 0; a < midW; a += natW, idx++) {
        const tw = Math.min(natW, midW - a), sw = srcMid * (tw / natW);
        ctx.save(); if (idx % 2) { ctx.translate(midX + a + tw, 0); ctx.scale(-1, 1); ctx.drawImage(i, m + (srcMid - sw), 0, sw, i.height, 0, y - 5, tw + 1, h); } else ctx.drawImage(i, m, 0, sw, i.height, midX + a, y - 5, tw + 1, h); ctx.restore();
      }
      ctx.restore();
    }
    ctx.drawImage(i, i.width - m, 0, m, i.height, x + w + 6 - cw, y - 5, cw, h);
  } else { ctx.fillStyle = '#3a2a38'; ctx.fillRect(x, y, w, 24); }
  rimLine(x, y, w);
}
function block(s) {
  const [x, y, w, h, k] = s; if (w < 100 && h > 700) { const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#0c0609'); g.addColorStop(1, '#2a1a20'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h); return; }
  const tone = R?.tone || '#17070d'; if (k === 'wall' && IMG.p_wall) { for (let j = 0; j < h; j += 68) ctx.drawImage(IMG.p_wall, x - 4, y + j, w + 8, 70); return; }
  const i = LED(), step = h <= 260 && h > 60 && y + h <= (R?.h || 720) - 119 && IMG.p_wall, top = i ? Math.min(46, topOf(i) / .62 * 74 - 2) : 0;
  const g = ctx.createLinearGradient(0, y, 0, y + 130); g.addColorStop(0, '#33222c'); g.addColorStop(1, tone); ctx.fillStyle = g; ctx.fillRect(x, y + (step ? 24 : i ? 8 : 0), w, h - (step ? 24 : i ? 8 : 0));
  if (step && i) { /* 頂面最後用整片平台畫 */ } else if (i) { ctx.save(); ctx.beginPath(); ctx.rect(x, y - 40, w, h + 40); ctx.clip(); const sw = i.width * .5, sx = i.width * .25, sh = i.height * .62, tw = 330; for (let a = 0; a < w; a += tw) { ctx.save(); if ((a / tw | 0) % 2) { ctx.translate(2 * (x + a) + tw, 0); ctx.scale(-1, 1); } ctx.drawImage(i, sx, 0, sw, sh, x + a, y - 1 - top, tw + 1, 74); ctx.restore(); } const d = ctx.createLinearGradient(0, y + 24, 0, y + 72 - top); d.addColorStop(0, '#0000'); d.addColorStop(1, tone); ctx.fillStyle = d; ctx.fillRect(x, y + 24, w, h); ctx.restore(); }
  else { ctx.fillStyle = '#6d4a58'; ctx.fillRect(x, y, w, 5); }
  // 台階側面：頂面下方接石牆，上緣留陰影
  if (step) { const y1 = y + 24, h1 = h - 24; ctx.save(); ctx.beginPath(); ctx.rect(x, y1, w, h1); ctx.clip(); for (let a = 0; a < w; a += 66) for (let b = 0; b < h1; b += 70) ctx.drawImage(IMG.p_wall, x + a, y1 + b, 67, 71); ctx.globalAlpha = .45; ctx.fillStyle = tone; ctx.fillRect(x, y1, w, h1); ctx.globalAlpha = 1; const q = ctx.createLinearGradient(x, 0, x + w, 0); q.addColorStop(0, '#0009'); q.addColorStop(.1, '#0000'); q.addColorStop(.9, '#0000'); q.addColorStop(1, '#0009'); ctx.fillStyle = q; ctx.fillRect(x, y1, w, h1); const v = ctx.createLinearGradient(0, y1, 0, y1 + 46); v.addColorStop(0, tone); v.addColorStop(1, '#0000'); ctx.fillStyle = v; ctx.fillRect(x, y1, w, 46); ctx.restore(); if (i) ledge(x, y, w, 58, 1); else rimLine(x, y, w); }
  else rimLine(x, y, w);
}
// 會走路的敵人：兩隻腿各兩節，身體跟著步伐上下
const legsOf = (o, n) => n.map(k => ({ ...o[k], img: IMG[k] }));
function soldier(f, h) {
  const M = META.walk.soldier, s = h / M.h, L = legsOf(M, ['s_leg_far', 's_leg_near']), w = stride(f, Math.abs(f.vx) > 8 && f.ground && !['wind', 'thrust', 'stun'].includes(f.st), M.leg * s, 19, G.t), { q, dy } = solve(L, w), b = M.s_top.box;
  ctx.save(); ctx.scale(s, s); ctx.translate(-M.foot[0], -M.foot[1] + dy); drawLeg(ctx, L[0], q[0]); drawLeg(ctx, L[1], q[1]); ctx.translate(M.hip[0], M.hip[1]); ctx.rotate(w.k * Math.sin(w.ph * 2) * .018); ctx.translate(-M.hip[0], -M.hip[1]); ctx.drawImage(IMG.s_top, b[0], b[1], b[2], b[3]); ctx.restore();
}
// 長槍騎士出手：收槍、刺出兩張整圖，刺出的瞬間往前送一小段；o＝[圖上頭頂到腳底的像素, 站立點 x, 腳底 y]
const LAN = { s_wind: [1 / 640, 440, 532], s_thrust: [1 / 640, 505, 532] };
function lancer(f, h) {
  const k = f.st === 'wind' && f.t < .4 ? 's_wind' : f.st === 'thrust' || f.st === 'rest' && f.t > .55 ? 's_thrust' : f.st === 'rest' && f.t > .4 ? 's_wind' : 0, i = k && IMG[k], o = LAN[k]; if (!i || !o) return false;
  const s = h * o[0], push = f.st === 'thrust' ? -26 * Math.max(0, 1 - (.3 - f.t) / .05) : 0; ctx.drawImage(i, -o[1] * s - push, -o[2] * s, i.width * s, i.height * s);
  if (f.st === 'thrust' && f.t > .1) { const q = (f.t - .1) / .2; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .5 * q; const g = ctx.createLinearGradient(-LANCE, 0, -40, 0); g.addColorStop(0, '#ff5a50'); g.addColorStop(1, '#0000'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-LANCE - 14, -108); ctx.lineTo(-40, -108 - 13 * q); ctx.lineTo(-40, -108 + 13 * q); ctx.fill(); ctx.restore(); }
  return true;
}
function drawFoe(f) {
  if (f.gd) return beasts.drawFoe(f);
  ctx.save(); if (f.flash > 0) ctx.filter = f.flash > .03 ? 'brightness(4) saturate(0)' : 'brightness(2.2)'; let x = f.x + (f.rdir || 0) * (f.recoil || 0) * 8, y = f.y, h = f.dh, r = (f.rdir || 0) * (f.recoil || 0) * -.09, sx = 1, sy = 1;
  if (f.k === 'soldier') { const mv = Math.abs(f.vx) > 10 && f.ground && !META.walk; y -= mv ? Math.abs(Math.sin(f.a * 7)) * 5 : 0; r = mv ? Math.sin(f.a * 7) * .03 : 0; sy = 1 + Math.sin(f.a * 2.4) * .008; if (f.st === 'wind') { x -= f.dir * 10 * Math.min(1, (.48 - f.t) * 5); if (f.t < .2) { ctx.shadowColor = '#ff2040'; ctx.shadowBlur = 26; } } if (f.st === 'stun') r = .18; }
  else if (f.k === 'bat') { r = f.st === 'dive' ? -.25 : 0; } else { r = Math.sin(f.a * 1.3) * .05; sy = 1 + Math.sin(f.a * 2) * .02; if (f.t < .4) { ctx.shadowColor = '#ff3050'; ctx.shadowBlur = 30; } }
  ctx.translate(x, y); ctx.scale(-f.dir * sx, sy); ctx.rotate(r); if (f.k === 'soldier' && lancer(f, h)) ; else if (f.k === 'soldier' && META.walk) soldier(f, h); else if (f.k === 'bat' && drawBat(ctx, IMG, h, f.a, f.st === 'dive')) ; else if (!spr(f.k, 0, 0, h, 1, f.k === 'soldier' ? 1 : 0)) { ctx.fillStyle = '#220a10'; ctx.fillRect(-20, f.k === 'soldier' ? -h : -h / 2, 40, h); ctx.fillStyle = '#ff3048'; ctx.fillRect(-18, f.k === 'soldier' ? -h + 20 : -10, 20, 5); } ctx.restore();
  if (f.hp < f.mx) { const b = foeBox(f); ctx.fillStyle = '#0009'; ctx.fillRect(f.x - 26, b[1] - 14, 52, 5); ctx.fillStyle = '#ff3b57'; ctx.fillRect(f.x - 26, b[1] - 14, 52 * f.hp / f.mx, 5); }
}
const KOK = b => crewTall(b.kind) ? [b.kind, crewTall(b.kind)] : b.form === 2 ? ['demon2', 250] : b.form === 1 ? ['demon1', 262] : { werewolf: ['hunter', 300], dire: ['dire', 450], king: ['king', 300], king2: ['king2', 440], elder: ['elder', 260], golem: ['golem', 470], troll: ['trollking', 340], colossus: ['colossus', 525], drake: ['drake', 330] }[b.kind];
function fallen({ b, t }) { if (b.kind === 'levi') return beasts.levi.fall(b, t); const q = KOK(b); if (q && koDraw(ctx, IMG, q[0], b.x, 602, b.dir, t, q[1], 1.5)) return; ctx.save(); ctx.globalAlpha = Math.max(0, 1 - Math.max(0, t - .7) / .8); if (b.form || /^(king2|elder|golem|dire|colossus|dtail|drake)$/.test(b.kind)) { b.flash = .1; b.st = 'stagger'; b.vis = 1; if (!b.form && !/dtail|drake/.test(b.kind)) b.y = 600 + t * 34; beasts.draw(b); } else { const r = beasts.rig(b.kind); r.pose('ko', t * 1.2); r.render(); r.draw(ctx, b.x, 600, b.dir, b.k2 || b.k0); } ctx.restore(); }
// 惡魔騎士：長相和每個動作都在 art/spine/knight（Spine 骨架，編輯器改完匯出覆蓋就好），這裡只決定「播哪個動作」。讀不到 Spine 才用 knightOld 的舊畫法
const KN_POSE = ['wind', 'cut1', 'cut2', 'cut3', 'ko'], KN_PART = ['idle', 'walk', 'rest', 'stagger'], KN_WALK = 114, KN_S = 330 / 560, KN_ACT = new WeakMap();
const KN_MIX = { def: .2, pairs: [...KN_POSE.flatMap(p => [...KN_PART, ...KN_POSE].flatMap(q => [[q, p, 0], [p, q, 0]]))] };
function knightSpine(b) {
  if (!hasSpine('knight')) return false; let A = KN_ACT.get(b); if (!A) { A = spineActor('knight', KN_MIX); if (!A) return false; KN_ACT.set(b, A); }
  const s = b.st || 'idle', lord = s === 'slash1' && b.cn ? 'cut' + b.cn : /^(slash1|wave1|charge1|leap1)$/.test(s) ? 'wind' : s === 'slash2' ? 'cut' + ((b.cn || 0) + 1) : s === 'charge2' ? 'cut1' : s === 'wave2' ? 'cut3' : s === 'leap2' || s === 'rain1' ? 'cut2' : s === 'rest' && b.cut && b.a - b.cut.a < .5 ? 'cut' + (b.cut.n + 1) : '';
  const go = Math.abs(b.vx) > 25 && b.y >= 599 && !/^(slash|leap|stagger|wave|rain)/.test(s) && !(b.dash > 0) && !b.act && !(b.stun > 0);
  const name = lord || (s === 'stagger' ? 'stagger' : go ? 'walk' : s === 'rest' ? 'rest' : 'idle');
  A.set(name, !/^cut/.test(name), name === 'walk' ? Math.abs(b.vx) / KN_WALK : 1); const dt = Math.min(.1, Math.max(0, b.a - (b.sa ?? b.a))); b.sa = b.a; A.update(dt);
  ctx.save(); if (b.flash > 0) ctx.filter = 'brightness(2)'; if (/1$/.test(s) && b.t < .3) { ctx.shadowColor = '#ff2040'; ctx.shadowBlur = 40; }
  const ok = A.draw(ctx, b.x, b.y, b.dir, KN_S); ctx.shadowBlur = 0; if (ok && lord) lordCut(ctx, b, 330); ctx.restore(); return ok;
}
function drawBoss(b) { if (b.kind) return beasts.draw(b); if (!knightSpine(b)) knightOld(b); }
function knightOld(b) {
  if (b.kind) return beasts.draw(b);
  if (hasPose('knight_wind') && b.st) { const s = b.st, key = s === 'slash1' && b.cn ? 'cut' + b.cn : /^(slash1|wave1|charge1|leap1)$/.test(s) ? 'wind' : s === 'slash2' ? 'cut' + ((b.cn || 0) + 1) : s === 'charge2' ? 'cut1' : s === 'wave2' ? 'cut3' : s === 'leap2' || s === 'rain1' ? 'cut2' : s === 'rest' && b.cut && b.a - b.cut.a < .5 ? 'cut' + (b.cut.n + 1) : ''; ctx.save(); if (b.flash > 0) ctx.filter = 'brightness(2)'; if (/1$/.test(s) && b.t < .3) { ctx.shadowColor = '#ff2040'; ctx.shadowBlur = 40; } const ok = lordDraw(ctx, IMG, 'knight', b, key, 330); ctx.shadowBlur = 0; if (ok) lordCut(ctx, b, 330); ctx.restore(); if (ok) return; }
  const M = META.knight; ctx.save(); ctx.translate(b.x, b.y); const br = Math.sin(b.a * 2) * .006; ctx.scale(-b.dir, 1 + br); if (b.flash > 0) ctx.filter = 'brightness(2)'; if (/1$/.test(b.st) && b.t < .3) { ctx.shadowColor = '#ff2040'; ctx.shadowBlur = 40; }
  if (M) { const [kx, ky, kw, kh] = M.knight, s = 330 / kh, piv = M.pivot || { foot: [kw * .55, kh], sh: [kw * .5, kh * .33], cape: [kw * .6, kh * .25] }, at = (n, p, r) => { const i = IMG[n]; if (!i) return; const m = M[n]; ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(r); ctx.drawImage(i, m[0] - p[0], m[1] - p[1], m[2], m[3]); ctx.restore(); };
    ctx.scale(s, s); ctx.rotate(-b.tilt * Math.PI / 180 * .5); ctx.translate(-piv.foot[0], -piv.foot[1]); { const m = M.k_cape; cloth(ctx, IMG.k_cape, m[0], m[1], m[2], m[3], [[piv.cape[0] - m[0], piv.cape[1] - m[1], m[2] * .86, m[3] * .8, 900, 26, 1]], b); } if (META.walk?.knight) { const K = META.walk.knight, L = legsOf(K, ['k_leg_b', 'k_leg_f']), go = Math.abs(b.vx) > 25 && b.y >= 599 && !/^(slash|leap|stagger|wave|rain)/.test(b.st || '') && !(b.dash > 0) && !b.act && !(b.stun > 0), z = sideLegs('knight', b, go, 512, 292, piv.foot[1] - 292, 22, G.t, s) || solve(L, stride(b, go, K.leg * s, 21, G.t)); ctx.translate(0, z.dy); if (z.draw) z.draw(ctx); else { drawLeg(ctx, L[0], z.q[0]); drawLeg(ctx, L[1], z.q[1]); } const t = K.k_top.box; cloth(ctx, IMG.k_top, t[0], t[1], t[2], t[3], [[t[2] * .42, t[3] * .63, t[2] * .42, t[3], t[2] * .15, 8, 1.1, .3]], b); }
    else at('k_body', piv.foot, 0); { const up = /1$/.test(b.st), hit = /2$/.test(b.st), v = Math.max(-16, b.arm) * Math.PI / 180; limb(ctx, b, 'n_arm', piv.sh[0], piv.sh[1], v, up ? .32 : hit ? -.12 : .05 * Math.sin(b.a * 1.8 - .8), up ? .22 : hit ? -.15 : .04 * Math.sin(b.a * 1.8 - 1.5)); } }
  else { ctx.fillStyle = '#1a0a10'; ctx.fillRect(-60, -280, 120, 280); ctx.save(); ctx.translate(-20, -210); ctx.rotate(b.arm * Math.PI / 180 + .7); ctx.fillStyle = '#c0203a'; ctx.fillRect(-8, 0, 16, 230); ctx.restore(); }
  ctx.restore();
}
function drawItem(i) {
  if (TIDE.items[i.k]) return TIDE.items[i.k](i);
  if (i.k === 'seal') { i.sh = Math.max(0, (i.sh || 0) - .016); glow(i.x, i.y - 62, 130, '#ff2040', .5 + .15 * Math.sin(i.t * 4)); beasts.pic('it_seal', i.x + (i.sh ? rnd(-5, 5) : 0), i.y - 58, 122); return; } if (i.k === 'key') { const f = Math.sin(i.t * 2) * 6; glow(i.x, i.y - 60, 110, '#ffd9a0', .6); beasts.pic('it_key', i.x, i.y - 62 + f, 74); return; }
  if (RW[i.k]) return RW[i.k](i); const f = Math.sin(i.t * 2) * 6, pt = propTone(); if (i.k === 'candle') { groundShade(i.x, i.y, 26, 5); glow(i.x, i.y - 105, 80, '#ff9a4a', .32 + Math.sin(i.t * 9) * .05); ctx.save(); if (pt) ctx.filter = pt; spr('p_candle', i.x, i.y + 5, 128) || (ctx.fillStyle = '#c99', ctx.fillRect(i.x - 4, i.y - 90, 8, 90)); ctx.restore(); }
  else if (i.k === 'save') { groundShade(i.x, i.y, 44, 6); glow(i.x, i.y - 50, 120, '#ffcf70', i.open ? .5 : .28); ctx.save(); if (pt) ctx.filter = pt; spr('p_box', i.x, i.y + 6, 86) || (ctx.fillStyle = '#db7', ctx.fillRect(i.x - 30, i.y - 50, 60, 50)); ctx.restore(); }
  else if (i.k === 'shard') { glow(i.x, i.y - 60, 110, '#ff3050', .55); spr('p_shard', i.x, i.y - 20 + f, 80) || (ctx.fillStyle = '#f35', ctx.fillRect(i.x - 12, i.y - 90, 24, 50)); }
  else if (i.k === 'relic') { glow(i.x, i.y - 60, 130, '#ff3050', .6); RS(i.x, i.y - 14 + f); }
  else if (i.k === 'heal') { glow(i.x, i.y - 45, 90, '#ff5070', .6); petal(i.x, i.y - 45 + f, 46, i.t, 2); petal(i.x + 12, i.y - 52 + f, 40, i.t + 2, 8); petal(i.x - 12, i.y - 50 + f, 40, i.t + 4, 14); }
  else if (i.k === 'bell' && IMG.bell) { const m = IMG.bell, h = 290, w = m.width * h / m.height, top = i.y - 190 - h, r = i.ring > 0 ? Math.sin(i.t * 6) * .16 * Math.min(1, i.ring / 3) : Math.sin(i.t * .9) * .008; if (i.ring > 0 || G.flags.bell) glow(i.x, i.y - 290, 200, '#ffb060', .35); ctx.save(); ctx.translate(i.x, top - 160); ctx.rotate(r); const cu = m.height * .0757, ch = h * .0757; for (let c = 1; c < 24; c++) ctx.drawImage(m, 0, 0, m.width, cu, -w / 2, 160 - c * ch, w, ch + 1); ctx.drawImage(m, -w / 2, 160, w, h); ctx.restore(); }      // 背景那顆鐘拆出來的，上面用同一段鏈子往上接
}
function glow(x, y, r, c, a) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c); g.addColorStop(1, '#0000'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore(); }
function petal(x, y, s, a, i, al = 1) { const m = IMG.fx_petal; if (!m || al < .02) return; const cw = m.width / 6, ch = m.height / 4; ctx.save(); ctx.globalAlpha *= al; ctx.globalCompositeOperation = 'lighter'; ctx.translate(x, y); ctx.rotate(a); ctx.scale(1, .5 + .5 * Math.abs(Math.cos(a * 1.3))); ctx.drawImage(m, i % 6 * cw, (i / 6 | 0) * ch, cw, ch, -s, -s * .84, s * 2, s * 1.69); ctx.restore(); }
function drawPetals(fg, cx, dt) {
  const fight = !!(G.boss || G.foes.some(f => !f.dead && Math.abs(f.x - P.x) < 460)); G.pFade = lerp(G.pFade ?? 1, fight ? .5 : 1, 1 - Math.exp(-3 * dt));
  const cap = Math.min(18, Math.round(14 * (R.petal || 0) * G.pFade));
  for (let n = 0; n < cap; n++) { const q = petals[n]; if (!!q.fg !== !!fg) continue;
    const gust = .45 + .55 * Math.sin(G.t * .42 + q.g);
    if (!fg) { q.x -= (q.v * (1.1 + .6 * gust) + (cx - (G.pcx ?? cx)) / Math.max(dt, .001) * .35) * dt; q.y += q.v * (.85 + .35 * gust) * dt; q.a += dt * (1.1 + .4 * gust); }
    else { q.x -= (q.v * (1.4 + .6 * gust) + (cx - (G.pcx ?? cx)) / Math.max(dt, .001) * .5) * dt; q.y += q.v * dt; q.a += dt * 1.3; }
    if (q.x < -40) q.x += VW + 80; if (q.x > VW + 40) q.x -= VW + 80; if (q.y > VH + 30) q.y = -30;
    const edge = fg ? clamp(Math.min(Math.abs(q.x - VW / 2) / 360, 1) * .85 + (q.y < 140 ? .35 : 0), .12, 1) : 1;
    petal(q.x, q.y, q.s * (fg ? .56 : .48), q.a, q.i, q.al * (.55 + .45 * gust) * edge * G.pFade);
  }
}
function drawDbgHit() {
  const box = (b, col, fill) => { ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.strokeRect(b[0], b[1], b[2] - b[0], b[3] - b[1]); if (fill) { ctx.fillStyle = fill; ctx.fillRect(b[0], b[1], b[2] - b[0], b[3] - b[1]); } };
  box(plBox(), '#2aff7a', 'rgba(42,255,122,.16)');
  if (P.dbgAtk) box(P.dbgAtk.b, '#40e8ff', 'rgba(64,232,255,.14)');
  for (const f of G.foes) if (!f.dead) { box(foeBox(f), '#ffd24a', 'rgba(255,210,74,.08)'); if (f.st === 'act' && !f.shoot && !f.far && !f.bomb) { const r = (f.rch || 120) * .88; box(f.dash ? [f.x - f.w * .62, f.y - f.h * .8, f.x + f.w * .62, f.y] : [f.x + (f.dir > 0 ? 0 : -r), f.y - f.h * .80, f.x + (f.dir > 0 ? r : 0), f.y - 14], '#ff3048', 'rgba(255,48,72,.22)'); } else if (f.st === 'thrust') { const rc = LANCE * Math.min(1, (.3 - f.t) / .07 * .5 + .5); box([f.x + (f.dir > 0 ? 24 : -rc), f.y - 126, f.x + (f.dir > 0 ? rc : -24), f.y - 88], '#ff3048', 'rgba(255,48,72,.22)'); } }
  for (const s of G.shots) if (s.foe && !(s.wait > 0)) box(s.k === 'quake' ? [s.x - 26, s.y - 95, s.x + 26, s.y] : [s.x - s.r, s.y - s.r, s.x + s.r, s.y + s.r], '#ff9630', 'rgba(255,150,48,.22)');
}
function draw(dt) {
  if (!P || !R) return; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); const cx = G.cam.x, cy = G.cam.y, bg = IMG[R.bg] || IMG[backup(R.id)]; ctx.fillStyle = R.tone; ctx.fillRect(0, 0, VW, VH); let skyFr = null;      // skyFr＝把天空挖空的同一張背景，疊在太陽和雲的前面
  if (bg) { const s = Math.max((VW + (R.w - VW) * .12) / bg.width, (VH + (R.h - VH) * .16) / bg.height), w = bg.width * s, h = bg.height * s; const bx = -(w - VW) * (R.w > VW ? cx / (R.w - VW) : .5), by = -(h - VH) * (R.h > VH ? cy / (R.h - VH) : .75); ctx.drawImage(bg, bx, by, w, h); skyFr = i => ctx.drawImage(i, bx, by, w, h); }
  scene.back(R, cx, cy, dt, skyFr); drawPetals(0, cx, dt); ctx.save(); const sk = G.shake * shakeK(); ctx.translate(-cx + rnd(-1, 1) * sk, -cy + rnd(-1, 1) * sk * .6);
  const ptD = propTone(); for (const d of R.deco) { ctx.save(); if (ptD) ctx.filter = ptD; if (d[0] === 'lamp') { groundShade(d[1], 600, 34, 6); glow(d[1], 600 - 262, 130, '#ff9a4a', .4); spr('p_lamp', d[1], 608, 300); } else if (d[0] === 'gear') { if (IMG.p_gear) { ctx.translate(d[1] + 120, 330); ctx.rotate(R.t * .2); spr('p_gear', 0, 0, 150, 1, 0); } } else { groundShade(d[1], 600, d[0] === 'pedestal' ? 42 : d[0] === 'leaf' ? 46 : 64, 6); spr('p_' + d[0], d[1], 607, d[0] === 'pedestal' ? 90 : d[0] === 'leaf' ? 110 : 230); } ctx.restore(); }
  if (R.id === 'tower' && IMG.p_gear) for (const [gx, gy, gr, gs] of [[180, 2150, 300, .3], [1080, 1580, 360, -.25], [200, 1250, 260, .35], [1050, 850, 300, -.3], [240, 600, 220, .4]]) { ctx.save(); ctx.globalAlpha = .55; ctx.translate(gx, gy); ctx.rotate(R.t * gs); spr('p_gear', 0, 0, gr, 1, 0); ctx.restore(); }
  for (const d of R.doors) if ((d.up || d.gate) && (!d.hid || G.flags[d.show || d.need])) { const open = !d.need || G.flags[d.need]; if (d.up) { const g = ctx.createLinearGradient(0, d.y - 200, 0, d.y); g.addColorStop(0, '#1b0a10'); g.addColorStop(1, open ? '#a01d33' : '#0b0508'); ctx.fillStyle = g; ctx.strokeStyle = '#6e4a3a'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(d.x - 60, d.y); ctx.lineTo(d.x - 60, d.y - 130); ctx.quadraticCurveTo(d.x - 50, d.y - 190, d.x, d.y - 220); ctx.quadraticCurveTo(d.x + 50, d.y - 190, d.x + 60, d.y - 130); ctx.lineTo(d.x + 60, d.y); ctx.fill(); ctx.stroke(); } if (d.up) drawGate(ctx, IMG.p_gate, d.x, d.y + 4, 196, d.o, glow); if (d.up && Math.abs(P.x - d.x) < 90) label(d.x, d.y - 240, open ? d.label : (d.lockLabel || '打不開。好像需要什麼')); }
  TIDE.drawBack(); BEAT.drawBack(); beasts.drawHaz(0); for (const s of R.S) s[4]?.startsWith('bar:') || s[4] === 'lo' || block(s); for (const p of R.P) BEAT.plat(p) || beasts.plat(p, ledge) || ledge(p.x, p.y, p.w, 58, p.T || p.m ? 1 : 0); BEAT.draw(); for (const i of G.items) drawItem(i);
  doors25(0);
  for (const d of G.drops) if (d.t > 2 || d.t * 8 % 2 > 1) { glow(d.x, d.y - 20, 40, d.k === 'heart' ? '#ff4060' : '#ffb050', .7); petal(d.x, d.y - 20, d.k === 'heart' ? 26 : 18, G.t * 2, d.k === 'heart' ? 2 : 9); }
  // 前後層次：平台在後面、地面在前面。紅站在平台上時，站得比她低的地面怪物畫在她前面；放大招或從空中往下踢就回到前面
  if (P.ground) P.lay = P.on ? P.y : null; else if (P.lay != null && (P.act || P.y > P.lay + 14)) P.lay = null;
  const near = P.lay == null || P.dead || G.rift || P.bl || /^(ult|hyaku)$/.test(P.act || '') ? () => false : o => !o.fly && o.k !== 'bat' && o.k !== 'orb' && o.y > P.lay + 40, foesAt = n => {
  for (const o of G.lie || []) if (near(o) === n) { koDraw(ctx, IMG, o.k, o.x, o.y + 2, o.dir, o.t, o.h * 1.05, 1.1); if (o.g && o.m) gearDown(ctx, o.g, o.m, o.h * 1.05, o.x, o.y, o.dir, o.t, 1.1); }
  for (const f of G.foes) if (near(f) === n && f.x > cx - 200 && f.x < cx + VW + 200) drawFoe(f); }; foesAt(false); if (G.boss && !G.boss.dead) { drawBoss(G.boss); BULT.drawWorld(G.boss); } if (G.down?.b.kind) fallen(G.down);
  RW.chaseDraw(dt); PAN.draw(); ORCA.draw(); TIDE.drawMid(); beasts.crew.yo.draw();
  for (const g of P.ghosts) { ctx.globalAlpha = Math.min(.62, g.t * 4) * (g.a || 1); if (g.xf) { ctx.save(); flipApply(ctx, g.x, g.y, g.xf); } (hrig || rig).draw(ctx, g.x, g.y, HS, g.d, g.c); if (g.xf) ctx.restore(); } ctx.globalAlpha = 1;
  const BT = P.bl && P.bl.R !== R ? 0 : bladesTime(P, dt), BL = BT && P.bl;
  const RK = (P.rk || 0) > .01 ? P.rk : 0; P.rk = RK * Math.exp(-13 * dt); const px0 = P.x; P.x -= P.dir * RK * 9;      // 後座力：踢中時人往後彈一下
  { const sy = P.ground ? P.y : floorAt(P.x, P.y + 440, 440); if (sy !== null && sy >= P.y - 4) { const q = P.ground ? 1 : clamp(1 - Math.max(0, sy - P.y) / 380, .28, 1); ctx.fillStyle = `rgba(0,0,0,${(.46 * q).toFixed(3)})`; ctx.beginPath(); ctx.ellipse(P.x, sy + 2, 46 * q, 6 * q, 0, 0, 7); ctx.fill(); } }
  const py0 = P.y; P.y -= PAN.lift();      // 騎在黑豹背上：人畫高一點
  if (P.act === 'ult') { ctx.fillStyle = 'rgba(8,0,12,.5)'; ctx.fillRect(cx - 40, cy - 40, VW + 80, VH + 80); }
  if (BL) (BL.outfx ? outUltDraw : BL.tiger ? tigerDraw : bladesDraw)(ctx, IMG, BL, BT, 0); if (G.rift) riftDraw(ctx, IMG, G.rift, 0);
  if (P.dform > 0 || P.dfPillars?.length) dformDraw(ctx, IMG, P, G.t, 0);
  const tu = P.turnT > 0 ? 1 - P.turnT / TURN : 1, yt = !hrig && P.ty != null && P.turnT > 0, dDir = yt ? facing(P.ty)[1] : P.turnT > 0 && tu < .45 ? (P.turnFrom || P.dir) : P.dir, tSx = yt ? 1 : P.turnT > 0 ? .74 + .26 * Math.abs(tu - .45) / .55 : 1, lu = P.land > 0 ? Math.sin(clamp(P.land / .14, 0, 1) * Math.PI) : 0, pSx = tSx * (1 + .05 * lu), pSy = 1 - .06 * lu;
  const drawP = fn => { if (pSx === 1 && pSy === 1) return fn(); ctx.save(); ctx.translate(P.x, P.y); ctx.scale(pSx, pSy); ctx.translate(-P.x, -P.y); fn(); ctx.restore(); };
  if (P.dead) P.kt = P.kt >= 0 ? P.kt + dt : P.ground ? 0 : -1; else P.kt = -1; if (P.kt >= 0 && koDraw(ctx, IMG, hero === 'hong' && G.flags.relic ? 'hong_red' : hero, P.x, P.y, P.dir, P.kt, 178)) ; else if (P.dform > 0) { dformDraw(ctx, IMG, P, G.t, 1); } else if (hrig) { if (!(P.inv > 0 && !P.nb && P.act !== 'ult' && P.hurt <= 0 && P.dash <= 0 && G.t * 14 % 2 < .7)) drawP(() => flipDraw(ctx, P, () => hrig.draw(ctx, P.x, P.y, HS, dDir), { feather: '#ffe9b0', bloodmoon: '#ff3060', dragon: '#ff9638', bone: '#78eeff' }[hero] || '#ff5040')); }
  else if (!(P.inv > 0 && !P.nb && P.hurt <= 0 && P.dash <= 0 && G.t * 14 % 2 < .7)) { const w = f => P.act === 'mill' && whirl(ctx, IMG.fx_whirl, P.x, P.y + 6, P.at, 1.15, f); w(0); if (P.act === 'mill' && META.hs) { ctx.globalAlpha = standing(P.at); if (ctx.globalAlpha > .01) rig.draw(ctx, P.x, P.y, HS, P.dir); ctx.globalAlpha = 1; handstand(ctx, IMG, META.hs, P.x, P.y, HS, P.dir, P.at, G.flags.relic); } else drawP(() => flipDraw(ctx, P, () => rig.draw(ctx, P.x, P.y, HS, dDir))); w(1); }
  if (!(P.dform > 0) && P.dfBurst > 0) dformDraw(ctx, IMG, P, G.t, 1);
  if (P.gliding) { const gc = hero === 'dragon' ? ['#ff7820', '#ffaa48'] : ['#ff2658', '#ff5a82']; glow(P.x - P.dir * 26, P.y - 110, 95, gc[0], .32); const u = clamp(P.glideLeft / 1.15, 0, 1); ctx.fillStyle = 'rgba(20,4,10,.65)'; ctx.fillRect(P.x - 24, P.y + 8, 48, 5); ctx.fillStyle = gc[1]; ctx.fillRect(P.x - 23, P.y + 9, 46 * u, 3); }
  P.x = px0; P.y = py0; foesAt(true);
  if (!hrig && P.act && P.act !== 'mill' && P.at > .06) glow(P.x + P.dir * rig.foot[0] * HS, P.y - HIPY + rig.foot[1] * HS, 46, '#ff2846', .8);
  summonDraw(ctx, IMG, G);
  if (BL) (BL.outfx ? outUltDraw : BL.tiger ? tigerDraw : bladesDraw)(ctx, IMG, BL, BT, 1); if (G.rift) riftDraw(ctx, IMG, G.rift, 1);
  if (hero === 'feather') { if (P.act === 'power' && !P.go && P.chg > .02) chargeDraw(ctx, IMG, P.x + P.dir * 78, P.y - 116, P.dir, P.chg, G.t); else if (P.act === 'hyaku') chargeDraw(ctx, IMG, P.x + P.dir * 78, P.y - 116, P.dir, P.at, G.t); } else if (P.act === 'power') powerFx();
  STAT.draw(dt); doors25(1);
  for (const s of G.shots) { if (s.foe && beasts.shotDraw(s)) continue; if (s.k === 'ball') { beasts.crew.ball(s); continue; } if (s.wait > 0) { if (s.mark) beasts.warn(s.x, 90); continue; } if (s.act) { glow(s.x, s.y, s.z ? s.z * 1.9 : s.big ? 90 : 60, { fire: '#ff5a20', bm: '#ff2855', dg: '#ff8828', nc: '#58e8ff' }[s.k] || '#ffc860', .5); drawShot(ctx, IMG, s); } else if (s.k === 'cres') sheet('slash', { x: s.x, y: s.y, s: 330, t: .46, T: 1, dir: -Math.sign(s.vx), rot: -.65 }); else if (s.k === 'quake') { glow(s.x, s.y - 40, 90, '#ff2a3c', .8); beasts.atk('quake', s.x, s.y + 8, 112, { flip: s.vx < 0, sy: 1 + .1 * Math.sin(G.t * 38), a: Math.min(1, s.t * 5) }); if (Math.random() < .5) ember(s.x, s.y - 5); } else { glow(s.x, s.y, s.r * 3, '#ff2a4c', .6); beasts.atk('orb', s.x, s.y, s.r * 5.2, { r: G.t * 7, py: .5 }); } }
  for (const f of G.fx) if (f.k === 'suck') { const i = IMG[f.im], u = f.t / f.T, e = u * u, h = (f.im === 'it_coin' ? 40 : 56) * (1 - .45 * e); if (i) { ctx.save(); ctx.globalAlpha = Math.min(1, u * 5); ctx.translate(f.x + (f.tx - f.x) * e, f.y + (f.ty - f.y) * e); ctx.rotate(u * 7 + f.x); ctx.drawImage(i, -h * i.width / i.height / 2, -h / 2, h * i.width / i.height, h); ctx.restore(); } } else sheet(f.k, f); ctx.save(); for (const p of G.parts) if (p.k === 'd') { ctx.globalAlpha = Math.min(.42, p.t / (p.T || .38) * .42); ctx.fillStyle = '#d6cad0'; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * 1.3, p.r * .65, 0, 0, 7); ctx.fill(); } ctx.globalCompositeOperation = 'lighter'; for (const p of G.parts) if (p.k !== 'd') { ctx.globalAlpha = Math.min(1, p.t * 2); ctx.fillStyle = p.t > .5 ? '#ffb0a0' : '#ff2846'; ctx.fillRect(p.x, p.y, p.r, p.r); } ctx.restore(); if (G.dbgHit) drawDbgHit();
  ctx.textAlign = 'center'; for (const t of G.texts) { ctx.globalAlpha = Math.min(1, t.t * 3); drawText(ctx, t.s, t.x, t.y, { z: t.z, w: 900, col: t.c, align: 'center', line: 5 }); } ctx.globalAlpha = 1;
  TIDE.drawFront(); ctx.restore(); scene.front(R, cx, cy, dt); if (G.rift) riftPost(ctx, IMG, G.rift, G.rift.tg[0].x - cx, G.rift.tg[0].y - G.rift.tg[0].h * .55 - cy, VW, VH, DPR);
  drawPetals(1, cx, dt); G.pcx = cx;
  if (G.boss?.dead && !G.boss.chk) { G.boss.chk = 1; CHN.ko(); } CHN.step(dt); if (G.run) G.run.mc = Math.max(G.run.mc || 0, CHN.n); if (G.mode === 'talk' || G.card) CHN.reset(); else CHN.draw(ctx);
  BEAT.over(VW, VH); BULT.drawHud(G.boss, VW, VH); TIDE.hud(); STAT.hud(P.x - cx, P.y - cy); hud(); RW.hud(); if (!G.tut) PAN.hud(); RW.card(); if (G.morph > 0) { ctx.fillStyle = `rgba(255,${G.morph > 1.2 ? 235 : 40},${G.morph > 1.2 ? 225 : 60},${Math.min(.9, G.morph * .55)})`; ctx.fillRect(0, 0, VW, VH); } if (G.mode === 'talk') talk.draw(); if (G.fade > 0) { ctx.fillStyle = `rgba(5,0,3,${G.fade})`; ctx.fillRect(0, 0, VW, VH); }
}
const fxHit = (x, y, s) => { G.fx.push({ k: 'impact', x, y, s, t: 0, T: .34, rot: rnd(0, 6) }); for (let i = 0; i < 10; i++) ember(x, y); };
// 蓄力踢的光：蓄力時往腳上聚，踢出去拉出一道月弧和電光
function powerFx() {
  const u = Math.min(1, (P.chg || 0) / .55), x = P.x + P.dir * (P.go ? 96 : 34), y = P.y - (P.go ? 118 : 84), F = P.full;
  if (!P.go) { glow(x, y, 40 + 70 * u, F ? '#fff' : '#ff3a5c', .3 + .5 * u); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = u >= 1 ? '#ffe9d8' : '#ff6a86'; ctx.lineWidth = 2; for (let i = 0; i < 7; i++) { const a = i * .9 + G.t * 7, q = 95 * (1 - (G.t * 2.2 + i / 7) % 1) * (.5 + u); ctx.globalAlpha = .7 * u; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); ctx.lineTo(x + Math.cos(a) * q * .7, y + Math.sin(a) * q * .7); ctx.stroke(); } ctx.restore(); return; }
  const k = Math.max(0, 1 - (P.at - CLIPS.power.hold) / .3); if (!k) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(P.x, P.y - 100); ctx.scale(P.dir, 1); ctx.lineCap = 'round';
  for (const [w, c] of [[34 * k, 'rgba(255,30,70,.35)'], [16 * k, 'rgba(255,110,130,.7)'], [6 * k, '#fff']]) { ctx.strokeStyle = c; ctx.lineWidth = w * (F ? 1.25 : .7); ctx.beginPath(); ctx.moveTo(-70, 66); ctx.quadraticCurveTo(20, 78, 128, -18); ctx.stroke(); }
  if (F) for (let j = 0; j < 3; j++) { ctx.strokeStyle = j ? '#ff8aa0' : '#fff3e8'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(110, -14); for (let i = 1; i < 7; i++) ctx.lineTo(110 + i * 24, -14 + rnd(-30, 30)); ctx.stroke(); }
  ctx.restore(); glow(P.x + P.dir * 125, P.y - 116, F ? 130 : 80, '#ff4060', k);
}
const label = (x, y, s) => hint(ctx, x, y, padTip(G, tip(hero, s)));
const face = k => k === 'demon' && IMG.dm_face ? { i: IMG.dm_face, z: 1.35, ox: .5, oy: .42 } : IMG[`o_${k}_head`] ? { i: IMG[`o_${k}_head`], z: 1.75, ox: .52, oy: .56 } : IMG[`m_${k}_head`] ? { i: IMG[`m_${k}_head`], z: { troll: 1.5, skeleton: 1.35 }[k] || 1.9, ox: .5, oy: .5, l: 1 } : k === 'knight' ? (IMG.soldier && { i: IMG.k_body || IMG.soldier, z: 3.2, ox: .5, oy: IMG.k_body ? .2 : .1 }) : (IMG.h_head && { i: hongFace(), z: 1.75, ox: .56, oy: .36 });
// 學院紅頭像：頭已拆成光頭＋前髮＋後髮，頭像要把三層疊回來
// 石臺上的紅鞋；(x,y)＝鞋底中心
function RS(x, y) { const s = IMG.it_shoe; if (!s) return; const w = 66, h = w * s.height / s.width; ctx.drawImage(s, x - 42, y - h - 4, w, h); ctx.drawImage(s, x - 24, y - h, w, h); }
let HF; function hongFace() { const F = IMG.h_hair_front, r = META.rig; if (!F?.width || !r.hair_front) return IMG.h_head; if (HF) return HF; const c = document.createElement('canvas'), h = r.head, k = IMG.h_head.width / h[2]; c.width = IMG.h_head.width; c.height = IMG.h_head.height; const q = c.getContext('2d'); for (const n of ['hair_back', 'neck', 'head', 'hair_front']) { const b = r[n]; if (IMG['h_' + n]?.width) q.drawImage(IMG['h_' + n], (b[0] - h[0]) * k, (b[1] - h[1]) * k, b[2] * k, b[3] * k); } return HF = c; }
function trail(o, dt = 1 / 60) { const v = o.hp / (o.mx || o.max); o.tr = o.tr === undefined || o.tr < v ? v : Math.max(v, o.tr - dt * .35); return o.tr; }
function hud() {
  vitals(ctx, { x: 14, y: 12, w: 250 + P.max * 1.5, hp: P.hp, max: P.max, trail: trail(P), en: P.en, name: CHARS[hero].n, num: 1, img: face(hero), t: G.t });
  if (!G.tut && !$('stage').classList.contains('touch')) { let x = 24; for (const [k, n, c, q] of [['U', NAMES[hero].storm, 18, 'storm'], ['I', NAMES[hero].mill, 25, 'mill'], ['H', NAMES[hero].hyaku, 35, 'hyaku'], ['O', NAMES[hero].ult, 100, 'ult']]) if (RW.has(q)) x = keycap(ctx, x, 112, cap(G, k), n, P.en >= c); }
  if (G.tut) tutor.draw(glow); else if (G.title <= 0) SYS.mini();
  if (R.id === 'tower') { const n = shards(); for (let i = 0; i < 3; i++) gem(ctx, VW - 92 + i * 30, 40, 9, i < n ? '#ff3157' : '#2b0c14'); drawText(ctx, '鐘之碎片', VW - 116, 46, { z: 17, w: 700, align: 'right', line: 4 }); }
  if (R.seal) { const n = seals(); for (let i = 0; i < 3; i++) gem(ctx, VW - 92 + i * 30, 40, 9, i < n ? '#ff3157' : '#2b0c14'); drawText(ctx, '血月石', VW - 116, 46, { z: 17, w: 700, align: 'right', line: 4 }); }
  const b = G.boss; if (b && b.wait < 9 && !b.dead) bossBar(ctx, VW / 2, 664, 700, b.sub ? `${b.nm}　${b.sub.split('　').pop()}` : b.nm || '深淵惡魔騎士', b.hp / b.mx, trail(b), b.st === 'stagger' ? 1 : b.poise / (b.lim || 170), b.st === 'stagger');
  const s = [...R.say].reverse().find(q => P.x >= q[0] - 60 && P.x < q[0] + 560); if (s && !G.ban && G.title <= .4 && (R.id !== 'tower' || P.y > 2300) && !(R.id === 'hall' && ((s[0] === 560 && G.flags.relic) || (s[0] === 860 && G.flags.wall) || (s[0] === 4180 && G.flags.bell)))) label(VW / 2, 190, s[1]);
  if (G.title > 0 && G.mode !== 'pause') { ctx.globalAlpha = Math.min(1, G.title); bigTitle(ctx, R.name, VW / 2, 262, 48, R.sub); ctx.globalAlpha = 1; }
  if (G.ban && G.mode !== 'pause') { ctx.globalAlpha = Math.min(1, G.ban.t); const q = ctx.createLinearGradient(0, 0, VW, 0); q.addColorStop(0, '#0a020700'); q.addColorStop(.3, '#0a0207cc'); q.addColorStop(.7, '#0a0207cc'); q.addColorStop(1, '#0a020700'); ctx.fillStyle = q; ctx.fillRect(0, 172, VW, 124); bigTitle(ctx, G.ban.a, VW / 2, 222, 34, G.ban.b); ctx.globalAlpha = 1; }
}

// ---------- 選單 ----------
function menu(html, btns) { ui.innerHTML = html; const r = document.createElement('div'); r.className = 'row'; const bs = []; btns.forEach(([t, f, go]) => { const b = document.createElement('button'); b.className = 'm'; b.textContent = t; b.onclick = () => { Snd.init(); G.mode === 'title' && TT ? TT.press(b, go, f) : f(); }; b.onmouseenter = () => b.focus(); bs.push(b); r.append(b); }); r.dataset.n = btns.length; if (btns.length > 4) r.classList.add('many'); ui.append(r); ui.className = G.mode === 'title' ? 'ttl' : ''; TT?.reset(); r.firstChild?.focus(); return bs; }
let TT = null;
// 選角：整個畫面是斜切的角色欄，按鈕透明地疊在欄位上
function picker(name, ks, f, cur, back) { const bs = menu('', [...ks.map(k => [TT.WHO[k].n, () => f(k)]), ['返回', back]]); ui.className = 'ttl pick'; ks.forEach((k, i) => { bs[i].dataset.i = i; bs[i].className = 'm slotc'; }); TT.pick(ks, Math.max(0, ks.indexOf(cur)), name, bs); bs[Math.max(0, ks.indexOf(cur))].focus(); }
const again = () => { ui.className = 'hide'; };
const pkTip = i => PART.pk && pkNew(i) ? `<br>「${CHARS[pkNew(i)].n}」加入 PK 對戰` : '';
function pkMenu() { if (G.mode !== 'title') title(); menu(`<h1>PK 對戰</h1><h2>${isTouch() ? '三戰兩勝，和電腦對打。' : '三戰兩勝。1P 和電腦打，2P 兩個人用同一台電腦對打。'}${pkCast(prog.get(), availHeroes()).length < Object.keys(CHARS).length ? '<br>在劇情裡往前打，會有更多角色加入。' : ''}</h2>`, [['1P　對電腦', () => pkLevel()], ...(isTouch() ? [] : [['2P　雙人對打', () => pkChar(0, 0, [])]]), ['返回', title]]); }
function pkLevel() { menu('<h1>選擇難度</h1><h2>電腦對手的強度</h2>', [...['輕鬆', '普通', '困難'].map((n, l) => [n, () => pkChar(1, l, [])]), ['返回', pkMenu]]); }
function pkChar(cpu, lv, got) { const i = got.length, list = pkCast(prog.get(), availHeroes()); picker(i ? (cpu ? '選擇對手' : '2P 選角色') : '1P 選角色', list, c => { const g = [...got, c]; if (g.length < 2) return pkChar(cpu, lv, g); again(); pvp.M.bg = ['bg_plaza', 'bg_hall', 'bg_tower'][Math.random() * 3 | 0]; pvp.begin(cpu, g, lv); }, i ? list.filter(c => c in UNLOCK).sort((a, b) => UNLOCK[a] - UNLOCK[b]).pop() || (got[0] === 'kungfu' ? 'hong' : 'kungfu') : hero, pkMenu); }
const moves5 = h => { const n = NAMES[h] || NAMES.hong; if (!n.check) return `${n.atk} J　跳 空白鍵　閃避 L　${n.storm} U　${n.mill} I　${n.hyaku} H　大招「${n.ult}」O`; return `${n.atk} J　${n.sweep} ↓＋J　跳 空白鍵　${n.check} E　閃避 L　${n.storm} U　${n.mill} I　${n.hyaku} H　大招 O`; };
// 開新關卡前先選服裝；只有一套時直接出發
function dress(go, back, pref) { const ks = availHeroes(); if (ks.length <= 1) { setHero(ks[0] || 'hong', 1); return go(); } G.mode = 'title'; picker('選擇服裝', ks, h => { setHero(h, 1); go(); }, pref && ks.includes(pref) ? pref : hero, back); }
// 遊戲中換裝：位置、體力、能量都不變，選完直接接著玩；返回則回到暫停選單
function redress(m0, resume) { G.mode = 'title'; picker('換裝', availHeroes(), h => { setHero(h, 1); if (P) { P.act = null; P.at = P.combo = P.lock = P.gliding = 0; P.pose = LOCO.idle(0); } hrig?.res(.185); if (G.cp) { G.cp.hero = hero; store.set(G.cp); } for (const k in press) press[k] = 0; for (const k in keys) keys[k] = false; again(); G.mode = m0; Snd.pause(0); }, hero, resume); }
function pkOver(w, M) { G.mode = 'over'; const n = w < 0 ? '平手' : `${w && M.cpu ? '電腦' : w + 1 + 'P'} 獲勝`; menu(`<h1>${n}</h1><h2>${M.wins[0]}：${M.wins[1]}</h2>`, [['再打一場', () => { again(); pvp.begin(M.cpu, M.chars, M.level); }], ['重新選角', pkMenu], ['回標題', title]]); }
const OVER = () => { const m = () => menu('<h1>月色未盡</h1><h2>從上一個音樂盒重新開始</h2>', OVER()); return [['再站起來', () => start({ ...G.cp, hp: 0 })], ['讀取紀錄', () => saves.loadMenu(m)], ['回標題', title]]; };
function pause() { const m0 = G.mode, resume = () => { G.mode = m0; pause(); }; if (G.mode === 'raid') { G.mode = 'pause'; raid.release(); Snd.pause(1); menu(`<h1>暫停</h1><h2>${raid.HELP}</h2>`, [['繼續', () => { again(); G.mode = 'raid'; Snd.pause(0); }], [G.replay ? '重新打這一場' : '從頭開始', () => loadGame(G.cp)], ...(G.replay ? [['選別的王', () => REC.open(REC.BOSSES.indexOf(G.replay))]] : [['存檔', () => saves.saveMenu({ ...G.cp, t: G.t }, resume, '會從' + FLY.n + '的開頭記起')], ['讀取紀錄', () => saves.loadMenu(resume, 1)]]), ['設定', () => SYS.settings(resume)], ['回標題', title]]); return; }
  if (G.mode === 'siege') { G.mode = 'pause'; Snd.pause(1); menu(`<h1>暫停</h1><h2>${siege.HELP}</h2>`, [['繼續', () => { again(); G.mode = 'siege'; Snd.pause(0); }], ['換裝', () => redress(m0, resume)], [G.replay ? '重新打這一場' : '重新開始這一關', () => loadGame(G.cp)], ...(G.replay ? [['選別的王', () => REC.open(REC.BOSSES.indexOf(G.replay))]] : [['存檔', () => saves.saveMenu({ ...G.cp, t: G.t }, resume, '攻城戰會從這一關的開頭記起')], ['讀取紀錄', () => saves.loadMenu(resume, 1)]]), ['設定', () => SYS.settings(resume)], ['回標題', title]]); return; }
  if (G.mode === 'pvp') { G.mode = 'pause'; Snd.pause(1); menu(`<h1>暫停</h1><h2>${pvp.M.cpu ? '移動 方向鍵／AD　往後走＝防禦<br>' + moves5(pvp.M.chars[0]) : HELP}</h2>`, [['繼續', () => { again(); G.mode = 'pvp'; Snd.pause(0); }], ['設定', () => SYS.settings(resume)], ['離開對戰', pkMenu], ['回標題', title]]); return; }
  if (G.mode !== 'play') return; G.mode = 'pause'; Snd.pause(1); draw(0); const gl = hero === 'bloodmoon' || hero === 'dragon' ? (isTouch() ? '<br>二段跳後按住「跳」可短暫滑翔' : '　二段跳後按住跳可短暫滑翔') : ''; const tut = [['跳過這一步', () => { again(); G.mode = 'play'; Snd.pause(0); tutor.next(); }], ['結束教學', () => { again(); G.mode = 'play'; Snd.pause(0); tutor.finish(); }], ['設定', () => SYS.settings(resume)], ['回標題', title]]; menu('<h1>暫停</h1><h2>' + (isTouch() ? n => `「${n.atk}」連按連段　▼＋${n.atk} ${n.sweep}　空中 ▼＋${n.atk} ${n.dive}<br>「技」點一下 ${n.mill}　▲＋技 ${n.storm}　長按 ${n.hyaku}<br>「閃」穿過攻擊　▼＋閃 ${n.check}　能量滿了會出現「${n.ult}」${gl}` : n => `移動 方向鍵／AD　跳 空白鍵・K　閃避 L・Shift${gl}<br>${n.atk} J・Z　${n.sweep} ↓＋J　${n.check} E・F　${n.storm} U 或 ↑＋J　${n.dive} 空中 ↓＋J<br>${n.mill} I　${n.hyaku} 按住 H・N　${n.ult} O・Q（能量滿）`)(Object.fromEntries(Object.entries(NAMES[hero]).map(([k, v]) => [k, k in SK && !RW.has(k) ? '（還沒學會）' : v]))) + '</h2>', [['繼續', () => { ui.className = 'hide'; G.mode = 'play'; Snd.pause(0); }], ...(G.tut ? tut : [['換裝', () => redress(m0, resume)], ...(G.replay ? [['重新打這一場', () => loadGame(G.cp)], ['選別的王', () => REC.open(REC.BOSSES.indexOf(G.replay))]] : [['地圖', () => SYS.openMap(resume)], ['存檔', () => { const [o, at] = snap(); saves.saveMenu(o, resume, at ? undefined : '戰鬥中會從上一個音樂盒記起'); }], ['讀取紀錄', () => saves.loadMenu(resume, 1)]]), ['設定', () => SYS.settings(resume)], ['回標題', title]])]); }
// 手機：章節改成有圖的大格子
function chCards() {
  const top = prog.get(); menu('<h1>選擇章節</h1><h2>打倒這一章的首領，就會打開下一章</h2>', [['返回', title]]);
  GAL.cards(CHAPTERS.slice(0, top >= NG ? CHAPTERS.length : NG).map((c, i) => { const [a, b] = c.n.split('　'), ok = i <= top || i >= NG; return [ok ? (IMG[ROOMS[c.start?.[0]]?.bg] || IMG.bg_q)?.src : '', a, ok ? b : '未解鎖', ok && (() => dress(() => { G.t = 0; chapter(i, 0, learning() && top < NG); }, chMenu))]; }), 'mov', Math.min(top, NG - 1));
}
// 手機的標題只留常用的，其他收在這裡
function moreMenu() {
  menu('<h1>更多玩法</h1><h2>打過的王和劇情，都可以在這裡再來一次</h2>', [...(prog.get() ? [['打王回顧', () => REC.open()]] : []), ...(PART.pk ? [['PK 對戰', pkMenu]] : []), ...(prog.get() ? [['劇情迴廊', () => GAL.open()]] : []), ...(PART.movies ? [['看影片', SYS.movies]] : []), ['返回', title]]);
}
function chMenu() { if (isTouch()) return chCards();                                                          // 打倒前一章的首領才會開下一章；沒開的只顯示鎖住
  const top = prog.get(), bs = menu(`<h1>選擇章節</h1><h2>${top >= NG ? '全部章節都開了，前面拿回的魔力會一起帶著' : '打倒這一章的首領，就會打開下一章'}</h2>`, [...CHAPTERS.slice(0, top >= NG ? CHAPTERS.length : NG).map((c, i) => [i <= top ? c.n : c.n.split('　')[0] + '　未解鎖', () => i <= top && dress(() => { G.t = 0; chapter(i, 0, learning() && top < NG); }, chMenu)]), ['返回', title]]);
  CHAPTERS.forEach((c, i) => { if (i > top && i < NG) { bs[i].disabled = true; bs[i].classList.add('lock'); } }); }
// 從頭開始的紀錄，招式一路學；舊紀錄與破關後的選章全部都會
// 前兩部的紀錄（同一台裝置）：只讀不寫。加成有上限，難度才不會跑掉
const legacy = () => { try { const gp = k => +localStorage.getItem(k + '-prog') || 0, n = Math.min(8, Math.max(...PART.prev.map(gp))); if (!n) return null; const L = PART.prev.flatMap(k => [JSON.parse(localStorage.getItem(k) || 'null'), ...(JSON.parse(localStorage.getItem(k + '-slots') || '[]') || []).map(s => s?.cp)]).filter(Boolean); return { prog: n, hp: Math.min(24, n * 3), pw: Math.min(4, Math.max(n > 6 ? 2 : 0, ...L.map(c => c.pw || 0))) }; } catch { return null; } };
const learning = () => { try { return !!localStorage.getItem(PART.key + '-learn'); } catch { return false; } };
const tutor = createTutor({ G, $, ctx, VW, Snd, spawn });
// 操作教學：第一關就會邊玩邊教，這裡是給想單獨練招的人，從標題選單進來
function lesson(f) { G.t = 0; start({ room: 'dojo', x: 200, y: 600, flags: {}, max: 100 }); tutor.begin(f); }
for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => Snd.wake(), true);
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (Snd.cur === 'title') Snd.tr.title?.pause(); } else Snd.wake(); });
function title() { tutor.stop(); if (G.replay) { G.replay = 0; G.cp = null; G.flags = {}; G.heard = {}; G.boss = G.down = G.after = G.sg = null; } G.mode = 'title'; G.gal = 0; Snd.music('title'); P = null; TT ||= G.TT = createTitle({ G, IMG, ctx, VW, VH, Snd, glow, petal, hero: () => hero }); TT.reset(); G.labels(hero);
  const cp = store.get(), go = c => { if (c) return loadGame(c); Snd.music(null); G.mode = 'cut'; G.bossSeen = 0; ui.className = 'hide'; SYS.forget(); if (PART.opening) return video.play(PART.opening, () => { G.t = 0; try { localStorage.setItem(PART.key + '-learn', 1); } catch {} chapter(0, 0, true); }, true);
    G.t = 0; const old = legacy(), fresh = () => { ui.className = 'hide'; chapter(0, 0, false); }; if (!old) return fresh();
    menu(`<h1>接續${PART.prevName[0]}的紀錄</h1><h2>找到${PART.prevName[1]}的紀錄（打過 ${old.prog} 章）<br>體力 +${old.hp}　傷害 +${old.pw * 3}%　原本的紀錄不會被改動</h2>`, [['接續紀錄開始', () => { ui.className = 'hide'; G.cp = { pan: 1, pw: old.pw, sec: [], from1: 1 }; chapter(0, 100 + old.hp, false); }], ['不接續，重新開始', () => { G.cp = null; fresh(); }]]); };
  const load = ['讀取紀錄', () => saves.loadMenu(title)], rest = [...(MOON && prog.get() > 6 ? [['二周目', () => dress(() => { G.t = 0; chapter(NG); }, title, 'bloodmoon')]] : []), ['操作教學', () => { ui.className = 'hide'; lesson(title); }], ['選擇章節', chMenu], ...(prog.get() ? [['打王回顧', () => REC.open()]] : []), ...(PART.pk ? [['PK 對戰', pkMenu]] : []), ...(prog.get() ? [['劇情迴廊', () => GAL.open()]] : []), ...(PART.movies ? [['看影片', SYS.movies]] : []), ['設定', () => SYS.settings(title)]];
  if (isTouch()) menu(`<h1>紅<br>${PART.name}</h1><h2>${PART.line}</h2>`, [cp ? ['繼續', () => go(cp), 1] : ['開始', () => dress(() => go(null), title)], load, ...(cp ? [['重新開始', () => dress(() => go(null), title)]] : []), ['選擇章節', chMenu], ...(PART.pk || PART.movies || prog.get() ? [['更多玩法', moreMenu]] : []), ['操作教學', () => { ui.className = 'hide'; lesson(title); }], ['設定', () => SYS.settings(title)]]);
  else menu(`<h1>紅<br>${PART.name}</h1><h2>${PART.line}</h2>`, cp ? [['繼續', () => go(cp), 1], load, ['重新開始', () => dress(() => go(null), title)], ...rest] : [['開始', () => dress(() => go(null), title)], load, ...rest]); ui.classList.add('long'); verMark(); }

let last = 0, acc = 0;
function loop(t) { requestAnimationFrame(loop); const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; if (G.mode === 'load') { if (LD.draw(dt) || (G.test && LD.ready)) { TT?.intro(); title(); } return; } SYS.poll(dt); Snd.tick(dt); if (G.test) return; if (G.mode === 'map') return SYS.drawMap(dt); if (G.mode === 'title') return TT.draw(dt, DPR); acc += dt; while (acc >= 1 / 120) { G.mode === 'pvp' ? pvp.step(1 / 120) : step(1 / 120); acc -= 1 / 120; } if (G.mode === 'pvp') return pvp.draw(); if (G.mode === 'end' && !video.on) { const q = IMG[PART.endBg]; if (q) { const z = Math.max(VW / q.width, VH / q.height); ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(q, (VW - q.width * z) / 2, (VH - q.height * z) / 2, q.width * z, q.height * z); if (PART.endDim) { const d = ctx.createLinearGradient(0, 200, 0, VH); d.addColorStop(0, '#0a051400'); d.addColorStop(.32, '#0a0514c8'); d.addColorStop(1, '#0a0514f0'); ctx.fillStyle = d; ctx.fillRect(0, 0, VW, VH); } } return; } if (G.mode === 'talk' && G.gal) { ctx.setTransform(DPR, 0, 0, DPR, 0, 0); return talk.draw(); } if (G.mode === 'raid' || (G.rd && ['talk', 'pause', 'over'].includes(G.mode) && !G.sg)) { if (G.mode !== 'talk') return raid.draw(dt); ctx.setTransform(DPR, 0, 0, DPR, 0, 0); return talk.draw(); } if (G.mode === 'siege' || (G.mode === 'talk' && G.sg)) return siege.draw(dt); if (P && ['play', 'cut', 'talk'].includes(G.mode)) draw(dt); }
// 被天花板壓到：扣血，回到前一個安全的空格
const crush = s => { P.hp -= PART.crush || 16; RW.hurt(); P.inv = 1.2; P.x = s[0]; P.y = s[1]; P.vx = P.vy = 0; P.act = null; P.dash = 0; Snd.fx('hurt'); G.shake = 14; G.fade = .7; if (P.hp <= 0 && !PAN.save()) { P.hp = 0; P.dead = .6; } };
const BEAT = G.beat = createBeat({ G, IMG, ctx, Snd, banner, hurt, glow, ember, hitFoe: (...a) => hitFoe(...a), foeBox, plBox, hit: hitBox, crush });
const BULT = G.bult = createBossUlt({ G, ctx, Snd, hurt, plBox, ember, text, drop, glow, banner });
const beasts = G.beasts = createBeasts({ G, IMG, ctx, Snd, hurt, floorAt: (x, y, d) => floorAt(x, y, d), solidAt: (x, y) => solidAt(x, y), plBox, ember, text, drop, spawn, glow, sheet, banner });
G.floorAt = (...a) => floorAt(...a);
G.solidAt = (...a) => solidAt(...a);
const STAT = G.stat = createStatus({ on: PART.status, G, IMG, ctx, VW, VH, Snd, glow, text, banner, ember, drawText, foeBox, atk: (...a) => beasts.atk(...a), touch: () => $('stage').classList.contains('touch') });      // 異常狀態：灼燒、冰凍、睡著
const TIDE = G.tide = createField({ G, IMG, ctx, VW, VH, Snd, banner, ember, hurt: (...a) => hurt(...a), hitFoe: (...a) => hitFoe(...a), foeBox: f => foeBox(f), plBox, floorAt: (...a) => floorAt(...a), shot: o => G.shots.push({ foe: 1, vx: 0, vy: 0, r: 16, t: 3, dmg: 14, age: 0, ...o }), glow, warn: (...a) => beasts.warn(...a), drawDoor: (x, y, o) => { const h = 320; drawDoor(ctx, IMG, x, y, h, o, glow, 1, 0, G.t); drawDoor(ctx, IMG, x, y, h, o, glow, 1, 1, G.t); }, beasts });
const RW = G.reward = createReward({ G, IMG, ctx, VW, VH, Snd, glow, petal, banner, hurt: (...a) => hurt(...a), floorAt: (...a) => floorAt(...a), spawn, drawFoe: f => drawFoe(f), tutor, isTouch, ember, unlockOutfit, setHero });
const ORCA = G.orca = createOrca({ G, ctx, Snd, glow, spr: (...a) => beasts.crew.spr(...a), ember, banner, hitFoe: (...a) => hitFoe(...a), hitBoss: (...a) => hitBoss(...a), foeBox: f => foeBox(f), bossBox: b => bossBox(b) });
const PAN = G.panther = createPanther({ G, IMG, ctx, VW, Snd, glow, ember, banner, floorAt: (...a) => floorAt(...a), solidAt: (...a) => solidAt(...a), hitFoe: (...a) => hitFoe(...a), hitBoss: (...a) => hitBoss(...a), talk: () => talk, label: (...a) => label(...a) });
const ambush = createAmbush({ G, spawn, banner, drop: (...a) => drop(...a), Snd });
const saves = G.saves = createSave({ G, ui, cv, store, Snd, menu, load: loadGame, info: roomInfo, HEROES });
G.vo = createVoice({ Snd, V }); G.vo.level(SET.vo / 10);
const talk = G.talk = createTalk({ G, IMG, ctx, VW, VH, Snd, face, hero: () => hero, VO: G.vo });
G.keep = () => store.set(G.cp);
const GAL = G.gallery = createGallery({ G, IMG, ui, menu, talk, video, Snd, title: () => title(), V, prog: G.prog = () => prog.get() });   // 迴廊與打王回顧只列打過的章節
const REC = G.recall = createRecall({ G, ui, menu, cards: (...a) => GAL.cards(...a), dress, start: cp => start(cp), siege: () => siege, raid: () => raid, baseMax, title: () => title(), Snd, V, prog: G.prog = () => prog.get() });
const scene = createScene({ G, IMG, ctx, VW, VH, glow });
const touchSend = (k, d) => { if (G.mode === 'pvp') return pvp.touch(k, d); if (G.mode === 'siege') { const c = { ult: 'Space', check: 'ShiftLeft' }[k]; return c && siege.key(c, d); } if (G.mode === 'raid') return k === 'ult' && raid.key('Space', d); setKey(k, d); };
createTouch({ G, $, send: touchSend, pause: () => pause(), energy: m => m === 'play' ? P?.en || 0 : m === 'pvp' ? pvp.M.f[0]?.en || 0 : m === 'siege' || m === 'front' ? siege.S?.en || 0 : m === 'raid' ? raid.S?.en || 0 : 0 });
G.drawKnight = knightOld; G.dev = { makeBoss, spawn, hitFoe, availHeroes }; Object.assign(G, { Snd, pause, snap, loadGame, setHero, draw, start, enter, title, video, ultimate, hitBoss, chapter, ROOMS, CHAPTERS, lesson, tutor });
LD = G.LD = createLoading({ IMG, ctx, VW, VH, DPR, glow }); ui.className = 'hide'; requestAnimationFrame(loop);
loadAll().then(() => { SYS = G.sys = createSystem({ G, IMG, ctx, VW, VH, DPR, ui, Snd, video, vd, menu, drawText, face, glow, title, V, stage: $('stage'), prog: G.prog = () => prog.get() }); initAdmin({ G, ui, Snd, title, toast: SYS.toast, stage: $('stage') }); rig = G.rig = new Rig(META, IMG, .176); pvp = G.pvp = createPvp({ G, ctx, IMG, META, DPR, VW, VH, HS, Snd, face, trail, sheet, glow, petal, drawBoss, ledge, block, ember, burst, text, seq, single: KEY }); siege = G.siege = createSiege({ G, IMG, ctx, VW, VH, DPR, Snd, glow, drawText, vitals, bossBar, face, menu, title, talk, trail, CHARS, hero: () => hero, clear: () => G.replay ? REC.win(siege.S.time) : chapterClear(SIEGE), retry: () => loadGame(G.cp), hide: again }); raid = G.raid = (PART.fly ? createSky : createRaid)({ G, IMG, ctx, VW, VH, DPR, Snd, glow, drawText, vitals, bossBar, title: bigTitle, face, menu, trail, CHARS, hero: () => hero, hide: again, back: title, onWin: q => { Snd.music(null); if (G.replay) return REC.win(q.time); talk.start('raid_end', () => { G.rd = null; if (!PART.fly) return chapterClear(chapterOf('h5')); G.flags.flown = 1; G.cp = { ...G.cp, raid: 0, room: FLY.room, x: 160, y: 600, hp: 0, flags: { ...G.flags }, heard: { ...G.heard }, t: G.t }; store.set(G.cp); start(G.cp); }); } }); pvp.M.over = pkOver; let h0; try { h0 = localStorage.getItem(PART.key + '-hero'); } catch {} setHero(h0 || 'hong'); LD.ready = true; }).catch(e => { LD.fail = true; console.error(e); });
