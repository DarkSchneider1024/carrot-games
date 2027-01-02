// 示範模式：index.html?demo=角色/動作 → 不進標題，直接在真的關卡裡重複放那一招（場景、特效、音效都是遊戲本身的）
// 外層網頁可以用 postMessage({ hong: '角色/動作' }) 換動作，pl=0 不畫紅、hud=0 不畫血條、mute=1 靜音
Storage.prototype.setItem = () => {};   // 示範不寫存檔，不動到玩家的進度
let G; const D = 1 / 120, q = new URLSearchParams(location.search), ROOM = { knight: 'throne', werewolf: 'w4', dire: 'w4', king: 's4', king2: 's4', elder: 'g4', golem: 'g4', troll: 't4', colossus: 't4', demon1: 'd4', demon2: 'd4', demon3: 'd4', drake: 'n1', dtail: 'd7', demon4: 'n3' };
const FR = k => /^(wolf|w..|asn|h_.*)$/.test(k) ? 'w4' : /^(bone|arch|axe|bsw|bird|horse)$/.test(k) ? 's4' : /^(gob|gobb|gred|gmage|gxb|grider|giant)$/.test(k) ? 'g4' : /^(brute|tank)$/.test(k) ? 't4' : 'throne';
const WT = { knight: { slash: .62, wave: .75, charge: .7, leap: .6, rain: .8 }, dtail: { slam: .95, stab: .8, sweep: .8, thorns: .7, burrow: .9, rain: .8 }, drake: { claw: .55, bite: .48, tail: .7, breath: .85, soar: .6, moonfall: .8, wave: .6 }, demon4: { claw: .8, bite: .62, breath: .95, tstab: .85, gust: .8, meteor: .85, pillars: .8, lava: .9 }, _: { gclaw: .85, axes: .6, bite: .45, magma: .75, cut: .52, charge: .72, fist: .8, rake: .7, impale: .65, staff: .5, warp: .42, fballs: .6, firerain: .75, ring: .75, claw: .5, pounce: .55, howl: .9, rush: .62, swipe: .6, leap: .62, smash: .78, blade: .5, blink: .42, slam: .75, sweep: .85, beam: .9 } };
let id = '', an = '', X = 0, t = 0, busy = 0, room = '', bad = '';
const A = () => G.dev, P = () => G.P;
function clean() { G.shots = []; G.foes = []; G.fx = []; G.texts = []; G.drops = []; G.lie = []; G.down = null; G.after = null; G.ban = null; G.stop = G.slow = 0; G.morph = 0; G.shake = 0; }
function hero(x, dir) { const p = P(); if (Math.abs(p.x - x) > 1) p.x = x; p.y = 600; p.vx = p.vy = 0; p.ground = true; p.dir = dir; }
function go(k, a) {
  id = k; an = a; t = 0; busy = 0; bad = ''; X = { bad: 1 };
  if (k.startsWith('q_')) { room = ''; G.replay = 0; G.flags = {}; G.heard = { q: 1 }; G.boss = null; const s = G.siege; k === 'q_front' ? s.front(160, () => {}) : s.begin(160); if (k !== 'q_front') { s.S.fresh = 0; s.S.w = 2; s.S.i = 99; } X = QS(k.slice(2), a); return; }
  const r = ROOM[k] || FR(k); if (room !== r || G.mode !== 'play') { room = r; G.replay = 0; G.t = 0; G.sg = null; G.start({ room: r, x: 700, y: 600, flags: k === 'demon4' ? { form: 4 } : {}, max: 160, heard: { [r]: 1 }, t: 0 }); }
  clean(); G.boss = null; G.setHero(k.startsWith('h_') ? k.slice(2) : 'hong'); X = k.startsWith('h_') ? skill(a) : ROOM[k] ? boss(k, a) : foe(k, a); G.mode = 'play'; hero(P().x, P().dir); G.cam.x = -1; for (let i = 0; i < 2; i++) step(D); snapCam();
}
const VWD = 1280; function snapCam() { const c = X.cam; if (c === undefined) return; G.cam.x = Math.max(0, Math.min(G.room.w - VWD, c)); }
// ───── 王 ─────
function boss(k, a) {
  const B = G.beasts, fm = /^demon(\d)$/.exec(k)?.[1] | 0, mk = () => k === 'knight' ? A().makeBoss() : fm ? B.form(fm) : B.boss(k), fix = /dtail|demon[34]/.test(k), x0 = 1120, m = a.startsWith('m_') ? a.slice(2) : '', far = /pounce|leap|swoop|charge|rush|bull|axes|rock|wave|orbs|fan|soar|breath|gust|meteor|skulls|bones|quarry|firerain|fballs|carts|magma/.test(m); let b;
  const put = () => { clean(); G.boss = b = mk(); b.wait = 0; b.a = 1; b.t = 99; b.st = 'idle'; if (!fix) { b.x = x0; b.dir = -1; } hero(k === 'demon4' ? 330 : k === 'dtail' ? 860 : fix ? 700 : x0 - (a === 'walk' ? 700 : m ? far ? 520 : 240 : 330), 1); if (P().x > b.x) P().dir = -1; }; put();
  return { cam: fix ? undefined : x0 - 830, pre() { const b = G.boss; if (!b) return; b.hp = b.mx; b.phase = 1; b.poise = 0; if (b.st === 'idle') { b.t = 99; if (a !== 'walk') b.vx = 0; } },
    tick() { const b = G.boss;
      if (a === 'walk') { if (b && b.x < x0 - 330) { const n = x0 + 170 - b.x; b.x += n; if (b.qx) b.qx += n; if (b.wk) b.wk.x += n; } if (b) hero(b.x > x0 - 330 ? x0 - 700 : P().x, 1); return; }
      if (a === 'idle') return; if (a === 'ko') { if (t > .6 && !busy) { busy = 1; G.boss = null; G.down = { b, t: 0 }; b.dead = 1; } else if (busy && G.down) G.down.t += D; if (t > 3) { t = 0; busy = 0; put(); } return; }
      if (!b) return; if (!busy && t > .55) { busy = 1; if (a === 'stagger') { b.st = 'stagger'; b.t = b.T = 1.6; } else if (a === 'rage') { b.st = 'rage'; b.t = b.T = 1.3; } else { b.mv = b.last = m; b.cn = b.n = 0; b.ag = 1; b.did = 0; b.tx = P().x; b.side = k === 'demon3' ? 1 : 0; if (k === 'knight') { b.st = m + '1'; b.t = WT.knight[m]; } else { b.st = 'wind'; b.t = b.T = WT[k]?.[m] || WT._[m] || .7; } } busy = 2; }
      if (busy && t > .8 && b.st === 'idle' && !(b.y < 598 && !fix && k !== 'demon2')) { X.end = X.end || t; if (t > X.end + 1.5 || t > 9) { t = 0; busy = 0; X.end = 0; put(); } } if (t > 11) { t = 0; busy = 0; X.end = 0; put(); } } };
}
// ───── 紅的招式：ult 大招、charge 蓄力、storm / mill / power 召喚技，對著兩個不會動的士兵重複放 ─────
function skill(a) {
  const key = (c, d) => dispatchEvent(new KeyboardEvent(d ? 'keydown' : 'keyup', { code: c })); let F = [], fin = 0, stepN = 0; const put = () => { key('KeyJ', 0); key('KeyU', 0); key('KeyI', 0); clean(); G.summons = []; F = a === 'jump2' ? [] : [1130, 1260].map(x => { const f = A().spawn('soldier', x, 600); f.dir = -1; f.hp = f.mx = 1e5; f.t = 9; return f; }); G.foes = F; const p = P(); p.act = null; p.lock = 0; p.dform = 0; p.dfBurst = 0; p.dfPillars = []; hero(720, 1); fin = busy = t = stepN = 0; }; put();
  return { cam: 420, pre() { for (const f of F) { f.hp = f.mx; f.vx = 0; if (f.st === 'idle') f.t = 9; } }, tick() { const p = P(); if (G.mode !== 'play' || G.rift) { t = Math.min(t, 1.6); return; }
    if (id === 'h_dragon' && a === 'ult') {
      if (!busy && t > .55) { busy = 1; p.en = 100; G.ulted = 1; G.ultimate(); }
      if (busy && p.dform > 0) {
        if (stepN === 0 && t > 1.20) { stepN = 1; p.dir = 1; key('KeyJ', 1); key('KeyJ', 0); }
        else if (stepN === 1 && t > 1.95) { stepN = 2; p.dir = 1; key('KeyU', 1); key('KeyU', 0); }
        else if (stepN === 2 && t > 2.80) { stepN = 3; p.dir = -1; key('KeyJ', 1); key('KeyJ', 0); }
        else if (stepN === 3 && t > 3.60) { stepN = 4; p.dir = -1; key('KeyU', 1); key('KeyU', 0); }
        else if (stepN === 4 && t > 4.55) { stepN = 5; p.dform = .03; }
      }
      if (busy && stepN >= 5 && !(p.dform > 0) && t > 5.55) put();
      if (t > 9) put();
      return;
    }
    // 二段跳：落地站一下→跳→快到頂點再跳一次，落地後重來
    if (a === 'jump2') { G.flags.relic = 1; if (!busy && t > .55) { busy = 1; key('Space', 1); } else if (busy === 1 && t > .78) { busy = 2; key('Space', 0); } else if (busy === 2 && t > .86) { busy = 3; key('Space', 1); } else if (busy === 3 && t > .95) { busy = 4; key('Space', 0); } if (busy === 4 && p.ground && t > 1.3) { fin ||= t; if (t > fin + .8) put(); } if (t > 6) put(); return; }
    if (!busy && t > .55) { busy = 1; p.en = 100; if (a === 'ult') { G.ulted = 1; G.ultimate(); } else if (a === 'storm') { key('KeyU', 1); key('KeyU', 0); } else if (a === 'mill') { key('KeyI', 1); key('KeyI', 0); } else key('KeyJ', 1); } if (busy === 1 && (a === 'charge' || a === 'power') && p.act === 'power' && p.chg > (a === 'power' ? .5 : 1.3)) { busy = 2; key('KeyJ', 0); } if (busy && !p.act && !(G.summons?.length) && t > 1.5) { fin ||= t; if (t > fin + 1.1) put(); } if (t > 9) put(); } };
}
// ───── 小怪 ─────
function foe(k, a) {
  const x0 = 1050; let f, fly = /^(bat|wraith|bird)$/.test(k), fin = 0; const far = f => f.shoot ? 420 : f.dash || f.bomb ? 420 : a === 'throw' ? 330 : k === 'soldier' ? 165 : fly ? 300 : (f.rch || 150) * .6;
  const put = () => { clean(); f = A().spawn(k, x0, 600); f.dir = -1; f.t = 9; f.ground = true; f.hp = f.mx; if (fly) f.y = f.hy = 400; G.foes = [f]; hero(x0 - (/attack|throw/.test(a) ? far(f) : 260), 1); fin = 0; }; put();
  return { cam: x0 - 760, pre() { if (f.st === 'idle') { f.t = 9; f.vx = 0; } if (f.st === 'idle' && a !== 'walk') f.spd0 ??= f.spd; if (a !== 'ko') f.hp = f.mx; G.foes = f.dead || f.hp <= 0 ? [] : [f]; if (a === 'walk' || a === 'idle' || (!busy && f.st === 'idle') || busy === 2) { f.a += D; f.vx = 0; f.flash = 0; if (a === 'walk') { f.vx = -(f.spd || 93); f.x += f.vx * D; if (f.x < x0 - 300) { const n = 420; f.x += n; if (f.qx) f.qx += n; if (f.wk) f.wk.x += n; } } G.foes = []; X.draw = [f]; } else X.draw = null; },
    tick() { if (X.draw && !G.foes.length && !f.dead) G.foes = [f]; if (a === 'walk' || a === 'idle') return;
      if (!busy && t > .5) { busy = 1; if (a === 'hit' || a === 'launch') { f.guard = 0; A().hitFoe(f, 1, 1, a === 'launch'); } else if (a === 'ko') { f.hp = 1; f.guard = 0; A().hitFoe(f, 14, 1); } else { f.far = a === 'throw' ? 1 : 0; if (k === 'bat') { f.st = 'dive'; f.t = .85; f.vx = -250; f.vy = 420; } else { f.st = 'wind'; f.t = f.T0 = f.wind || .48; if (f.fly) f.n = a === 'attack' ? 0 : 1; } } }
      if (busy === 1 && t > .7 && f.st === 'idle') busy = 2; if (busy && (a === 'ko' ? t > 2.1 : busy === 2)) { fin ||= t; if (t > fin + 1) { t = 0; busy = 0; put(); } } if (t > 8) { t = 0; busy = 0; put(); } } };
}
// ───── 圍城 ─────
function QS(k, a) {
  const g = G.siege, S = () => g.S, X1 = { z: 1, st: 'up' }; let f, L, fired = 0; const lad = o => { const L = { i: 1, st: 'carry', z: .35, hp: 1e5, mx: 1e5, t: 0, a: 0, fall: 0, flash: 0, ...o }; S().lads.push(L); return L; }, scrub = () => { const s = S(); s.foes = []; s.lads = []; s.shots = []; s.fx = []; t = 0; fired = 0; s.up = 1; };
  if (k === 'front') { const F = () => g.FR.F, W = { rain: ['wind', 'rain', .95], volley: ['wind', 'volley', .95], beam: ['wind', 'beam', 2.3], pant: ['pant', '', 3.4], stun: ['stun', '', 3.4], in: ['in', '', 2.8], ko: ['dead', '', 3] }[a]; return { pre() { const s = S(); if (!s) return; s.hp = s.max; s.inv = 1; s.w = 0; const f = F(); if (!f) return; f.nx = f.na = 9; if (a !== 'ko') f.hp = f.mx; if (f.st === 'idle') f.t = 9; if (!fired && t > .5 && W) { fired = 1; f.st = W[0]; f.mv = W[1]; f.t = f.T = W[2]; f.n = 0; } if (fired && t > 1.2 && f.st === 'idle') { X.end ||= t; if (t > X.end + 1.6) { t = fired = X.end = 0; } } if (a === 'ko' && t > 3.2) { t = fired = 0; f.hp = f.mx; f.st = 'idle'; f.t = 9; } }, tick() {} }; }
  if (k === 'beast') { const mv = { aim: 1, fire: 0, cannon: 2, curtain: 3 }[a]; const mk = () => { scrub(); S().boss = { x: 0, z: .62, hp: 7500, mx: 7500, a: 0, st: 'in', t: a === 'in' ? 2.2 : .01, core: 0, cores: [], n: 0, flash: 0 }; }; mk(); return { pre() { const s = S(); s.hp = s.max; s.inv = 1; s.cover = 100; s.ln = 99; const b = s.boss; if (b.st === 'idle') b.t = 9; if (!fired && t > .7 && a !== 'idle' && a !== 'in') { fired = 1; if (mv !== undefined) { b.st = 'aim'; b.mv = mv; b.n = mv === 3 ? 3 : 1; b.t = b.T = mv === 2 ? 2.4 : 1.4; } else if (a === 'down') { b.st = 'down'; b.t = 3; b.cores = []; } else { b.st = 'dead'; b.t = 2.4; b.cores = []; } } if (b.st === 'dead' && b.t < .05 || a !== 'idle' && t > (a === 'ko' ? 3.1 : 5)) mk(); }, tick() {} }; }
  const mk = () => { scrub(); const kk = k === 'ladder' ? 'gob' : k; const M = o => { const f = g.mk(kk, o); f.hp = f.mx = 1e5; S().foes.push(f); return f; };
    if (k === 'ladder' || /climb|top|fall/.test(a)) { if (a === 'carry') { L = lad({}); for (const s of [-1, 1]) M({ L, side: s, st: 'carry', x: 0 }); } else if (a === 'raise') L = lad({ st: 'raise', t: 1.1, z: 1 }); else { const w = a.startsWith('climb_') ? a.slice(6) : kk; L = lad({ st: 'up', z: 1 }); f = g.mk(w, { L, st: 'climb', v: a === 'top' ? .66 : a === 'fall' || a === 'break' ? .4 : 0, z: 1, x: g.laneOf(1) }); f.hp = f.mx = 1e5; S().foes.push(f); if (a === 'break') { const h = g.mk('gob', { L, st: 'climb', v: .66, z: 1, x: g.laneOf(1) }); S().foes.push(h); } } return; }
    f = M({ x: .001, z: a === 'walk' ? .15 : .86, stop: a === 'walk' ? 1.2 : .86, a: 1, t: a === 'attack' ? .4 : 99 }); if (f.fly) f.tx = 0; }; mk();
  return { pre() { const s = S(); s.hp = s.max; s.inv = 1; s.cover = 100; s.next = s.ln = 99; s.i = 99; s.boss = null; s.score = 0; if (/fall|break/.test(a) && !fired && t > .8) { fired = 1; g.snapL(L); } if (a === 'ko' && !fired && t > .8) { fired = 1; f.hp = 1; g.dmg(f); } if (a === 'idle' && f) { f.st = 'go'; f.t = 9; } if (t > (a === 'carry' ? 3 : a === 'raise' ? 2.4 : a === 'walk' ? 5 : /climb|top/.test(a) ? 8 : a === 'attack' ? 6 : 2.6)) mk(); }, tick() {} };
}
function step(d) { t += d; X.pre?.(); if (P()) { P().inv = 9; P().nb = 1; P().hp = P().max; } G.fade = G.title = 0; G.ban = null; G.mode === 'siege' ? G.siege.step(d) : G.mode === 'play' && G.step(d); X.tick?.(); if (G.mode === 'cut' && id === 'h_hong') return; if (G.mode !== 'siege' && G.mode !== 'play') { const [k, a] = [id, an]; room = ''; go(k, a); } if (G.boss && P() && !X.moved) snapCam(); else snapCam(); }
function draw(dt) { if (G.mode === 'siege') return G.siege.draw(); G.draw(dt); }
function sound(v) { G.Snd.level(v ? .7 : 0, v ? .9 : 0); if (v) G.Snd.init?.(); }
window.DEMO = { speed: +(q.get('speed') || 1),  go, step, draw, set: s => { const [k, a] = s.split('/'); go(k, a || 'idle'); parent !== window && parent.postMessage({ hongNow: s }, '*'); }, get id() { return id + '/' + an; } };
const hold = setInterval(() => { G ||= window.GAME; if (!G) return; G.test = 1; if (G.mode !== 'title' || !G.siege) return; clearInterval(hold); document.body.classList.add('demo'); sound(q.get('sound') === '1' ? 1 : 0); DEMO.set(q.get('demo') || 'knight/idle'); let last = 0, acc = 0; if (q.get('run') !== '0') (function loop(n) { requestAnimationFrame(loop); const dt = Math.min(.05, (n - last) / 1000 || 0); last = n; acc += dt * (DEMO.speed ?? 1); while (acc >= D) { step(D); acc -= D; } draw(dt); })(0); parent !== window && parent.postMessage({ hongReady: 1 }, '*'); }, 60);
addEventListener('message', e => { const d = e.data || {}; if (!G?.siege || G.mode === 'load') return; if (typeof d.hong === 'string') DEMO.set(d.hong); if (d.hongSpeed !== undefined) DEMO.speed = +d.hongSpeed; if (d.hongStep) for (let i = 0; i < 4; i++) step(D); if (d.hongSound !== undefined) sound(+d.hongSound); });
