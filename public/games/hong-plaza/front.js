// 二周目　正面對決：站在城牆上，正前方就是整隻血月魔龍。牠像下雨一樣噴火 → 用血月護罩擋 → 等胸口的魔力核心亮開再射
// 走圍城同一套瞄準、拉弓、手把、觸控（siege.js 的 S），這裡只管魔龍、火雨、護罩、核心
import { isTouch } from './device.js?v=88';
import { shakeK, hurtK } from './system.js?v=88';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a), mix = (a, b, u) => a + (b - a) * u, TAU = Math.PI * 2, ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const HP = 12500, PX = 300, DX = 730, PERFECT = .22, GUARD = ['ShiftLeft', 'ShiftRight', 'KeyK', 'KeyL'];
const PLAN = [['rain', 'volley', 'beam'], ['rain', 'beam', 'volley'], ['storm', 'beam', 'volley']];   // 三個階段輪流出的招
const WARN = { get rain() { return ['火雨', isTouch() ? '按住「護罩」鈕，撐開血月護罩' : '按住右鍵撐開血月護罩']; }, storm: ['血月火雨', '撐住，護罩快沒力就把火球射掉'], volley: ['連續火球', '快打到的瞬間開護罩，可以彈回去'], beam: ['龍炎', '趁牠吸氣，射胸口的核心打斷牠'] };
export const FX = PX;
export function createFront(H) {
  const { G, IMG, ctx, VW, VH, Snd, glow, drawText, ring, num, spark, say, keys, M } = H; let F = null; const S = () => H.S;
  const go = (st, t) => { F.st = st; F.t = F.T = t; F.n = 0; }, ph = () => F.hp > F.mx * .66 ? 0 : F.hp > F.mx * .33 ? 1 : 2, soft = () => F.st === 'pant' || F.st === 'stun', charge = () => F.st === 'wind' && F.mv === 'beam';
  function make() { F = { hp: HP, mx: HP, st: 'in', t: 2.8, T: 2.8, n: 0, k: 0, a: 0, mv: '', flash: 0, sh: 100, g: 0, gt: 0, on: 0, idle: 0, brk: 0, pop: 0, bump: 0, cut: 0, shots: [], back: [], q: { y: 0, r: 0, hx: 0, hy: 0, jaw: 0, flap: 0, open: 0 } }; return F; }
  // ───── 座標：整張正面圖等比放到畫面上 ─────
  const J = () => IMG.fr, K = () => 1120 / J().size[0], at = ([x, y]) => ({ x: DX + (x - J().core[0]) * K() + F.q.r * -300, y: J().top + y * K() + F.q.y }), core = () => at(J().core), mouth = () => { const p = at(J().mouth); return { x: p.x + F.q.hx, y: p.y + F.q.hy }; };
  // ───── 護罩、受傷 ─────
  function guard(dt) {
    const want = (GUARD.some(k => keys[k]) || M.guard) && F.brk <= 0 && F.st !== 'dead'; if (want && !F.g) { F.g = 1; F.gt = 0; Snd.tone(240, 620, .22, .2, 'triangle'); Snd.tone(480, 960, .3, .1, 'sine', .04); } if (!want) F.g = 0;
    if (F.g) { F.gt += dt; F.idle = 0; F.sh -= 13 * dt; } else { F.idle += dt; if (F.idle > .4 && F.brk <= 0) F.sh = Math.min(100, F.sh + 24 * dt); }
    if (F.g && F.sh <= 0) { F.sh = 0; F.g = 0; F.brk = 2.6; F.pop = .5; S().shake = 14; Snd.fx('break'); say('護罩碎了', '用箭把火球射掉，撐到它重新聚起來'); for (let i = 0; i < 30; i++) spark(PX + rnd(-180, 180), 480 + rnd(-160, 120), 1, '#ff5a78'); }
    if (F.brk > 0 && (F.brk -= dt) <= 0) { F.sh = 45; Snd.fx('pick'); } F.on = clamp(F.on + (F.g ? dt * 9 : -dt * 7), 0, 1); F.pop = Math.max(0, F.pop - dt); F.bump = Math.max(0, F.bump - dt * 3);
  }
  function take(d, x, y, line) {   // 回傳 2＝完美防禦、1＝擋住、0＝受傷
    const s = S(); if (F.g) { if (!line && F.gt < PERFECT) { F.sh = Math.min(100, F.sh + 12); F.pop = .5; s.en = Math.min(100, s.en + 8); s.score += 150; s.shake = 8; Snd.fx('parry'); Snd.tone(880, 1760, .3, .25, 'triangle'); num(x, y - 40, '完美防禦', 1); return 2; } F.sh -= d * (line ? .95 : 1.15); F.bump = 1; if (!line) { s.shake = 6; Snd.fx('parry'); spark(x, y, 8, '#ff7a90'); } return 1; }
    if (s.inv > 0) return 0; s.hp -= d * hurtK(); s.hit = .5; s.inv = line ? .12 : .35; s.shake = 13; Snd.fx('hurt'); if (s.hp <= 0) { s.hp = 0; H.lose(); } return 0;
  }
  // ───── 被箭射中 ─────
  const pos = b => { const u = clamp(b.u, 0, 1), w = Math.sin(u * Math.PI); return { x: mix(b.x0, b.x1, u) + (b.bx || 0) * w, y: mix(b.y0, b.y1, u) - (b.by || 0) * w, k: b.rain ? mix(.45, 1, u) : mix(.3, 1.35, u * u) }; };
  function drain(d, x, y, c) { F.hp -= d; F.flash = .07; num(x, y, Math.max(1, Math.round(d)), c); S().score += d * 2 | 0; if (F.hp <= 0) { F.hp = 0; go('dead', 3); F.shots = []; F.back = []; S().shake = 30; S().score += 8000; Snd.music(null); Snd.fx('big'); } }
  function hit(x, y, d, big) {
    if (F.st === 'dead' || F.st === 'in') return false; for (const b of F.shots) { if (b.u < .08 || b.dead) continue; const p = pos(b); if (Math.hypot(x - p.x, y - p.y) < 26 + 34 * p.k + (big ? 30 : 0)) { b.hp -= d; spark(p.x, p.y, 4, '#ffb45a'); if (b.hp <= 0) { b.dead = 1; S().score += 30; S().en = Math.min(100, S().en + 1.5); spark(p.x, p.y, 16, '#ff9a4a'); Snd.fx('break'); } else Snd.fx('hit'); return true; } }
    const c = core(), near = Math.hypot(x - c.x, y - c.y) < 62 + (big ? 30 : 0); if (near && soft()) { drain(d * (F.st === 'stun' ? 1.25 : 1), x, y, 1); spark(x, y, 8); S().en = Math.min(100, S().en + .9); Snd.fx('hit'); return true; }
    if (near && charge()) { F.cut += d; drain(d * .5, x, y, 1); spark(x, y, 7, '#ffd45a'); S().en = Math.min(100, S().en + .7); Snd.fx('hit'); if (F.st !== 'dead' && F.cut >= need()) { F.st = 'stun'; go('stun', 5); S().shake = 22; Snd.fx('big'); Snd.fx('break'); spark(c.x, c.y, 50); say('打斷了', '核心整個露出來了，現在全力射'); } return true; }
    if (near || Math.abs(x - DX) < 330 && y > 90 && y < 560) { drain(d * .06, x, y, 0); spark(x, y, 3, near ? '#c86bff' : 0); if (near && !(F.ting > 0)) { F.ting = .22; Snd.fx('parry'); } return true; } return false;
  }
  const need = () => 210 + 60 * ph();
  function ult(d) { const c = core(); F.shots = []; drain(d * (soft() ? 2.4 : .9), c.x, c.y - 40, 1); if (F.st !== 'dead' && charge()) { F.cut = 1e4; go('stun', 5); say('打斷了', '核心整個露出來了，現在全力射'); } }
  // ───── 出招 ─────
  const aimed = () => PX + rnd(-34, 34);
  function drop(me) { const x1 = me ? aimed() : Math.random() < .12 ? rnd(-10, 110) : rnd(490, 1270); F.shots.push({ rain: 1, me, x0: x1 + rnd(120, 260) * (Math.random() < .5 ? -1 : 1), y0: -70, x1, y1: me ? 520 : rnd(470, 640), u: 0, T: me ? 1.35 : rnd(.95, 1.3), hp: 14, dmg: 13, s: me ? 1.15 : rnd(.7, 1) }); }
  function ball() { const m = mouth(), i = F.k2 = -(F.k2 || 1); F.shots.push({ me: 1, x0: m.x, y0: m.y, x1: aimed(), y1: 500, bx: i * rnd(60, 220), by: rnd(20, 110), u: 0, T: 1.15 - .1 * ph(), hp: 34, dmg: 16, s: 1.25 }); Snd.fx('fire'); F.q.kick = 1; }
  const sweep = u => u < .28 ? mix(F.dir > 0 ? 60 : 1220, PX, ease(u / .28)) : u < .7 ? PX + Math.sin(u * 40) * 14 : mix(PX, F.dir > 0 ? 1240 : 40, ease((u - .7) / .3));
  function step(dt) {
    const s = S(), p = ph(); F.a += dt; F.t -= dt; F.flash = Math.max(0, F.flash - dt); F.ting = Math.max(0, (F.ting || 0) - dt); guard(dt); const u = clamp(1 - F.t / F.T, 0, 1);
    if (F.st === 'dead') { if (Math.random() < .6) { const c = core(); spark(c.x + rnd(-260, 260), c.y + rnd(-260, 120), 12); s.shake = 14; } if (F.t <= 0 && !F.end) { F.end = 1; H.win(); } return pose(dt); }
    if (F.st === 'in') { if (F.t <= 0) { go('idle', .8); say('血月魔龍　正面', '擋住火雨，等胸口的核心亮開再射', 3.4); } }
    else if (F.st === 'idle') { if (F.t <= 0) { F.mv = PLAN[p][F.k++ % 3]; F.cut = 0; go('wind', F.mv === 'beam' ? 2.3 - .15 * p : .95); say(...WARN[F.mv], 2); Snd.fx('warn'); Snd.tone(90, F.mv === 'beam' ? 320 : 180, F.T, .3, 'sawtooth'); } }
    else if (F.st === 'wind') { if (F.t <= 0) { go('act', { rain: 5.2 + .4 * p, storm: 6.4, volley: .62 * (4 + 2 * p) + .3, beam: 2.9 }[F.mv]); F.nx = F.na = 0; F.dir = Math.random() < .5 ? 1 : -1; Snd.fx('big'); s.shake = 14; } }
    else if (F.st === 'act') {
      if (F.mv === 'rain' || F.mv === 'storm') { if (F.t > 1) { if ((F.nx -= dt) <= 0) { drop(0); F.nx = [.06, .05, .04][p]; if (Math.random() < .5) Snd.fx('fire', undefined, .4); } if ((F.na -= dt) <= 0) { drop(1); F.na = [1, .8, .7][p]; } if (F.mv === 'storm' && F.n < 2 && u > .3 + F.n * .3) { F.n++; ball(); } } s.shake = Math.max(s.shake, 2.5); }
      else if (F.mv === 'volley') { if (F.n < 4 + 2 * p && (F.T - F.t) > F.n * .62) { F.n++; ball(); } }
      else { const x = sweep(u); s.shake = Math.max(s.shake, 7); if (Math.abs(x - PX) < 80) take(34 * dt * (F.g ? 1 : 4), x, 520, 1); if (G.mode !== 'siege') return; if (Math.random() < .6) spark(x + rnd(-50, 50), 600, 2, '#ffb45a'); if ((F.nx -= dt) <= 0) { F.nx = .16; Snd.hiss?.(700, 240, .2, .25); } }
      if (F.t <= 0) { go('pant', 3.5 - .2 * p); say('核心打開了', '就是現在，射胸口', 1.6); Snd.fx('bell'); }
    } else if (F.t <= 0) go('idle', .7);
    for (const b of F.shots) { b.u += dt / b.T; if (b.u >= 1 && !b.dead) { b.dead = 1; if (b.me) { const r = take(b.dmg, b.x1, b.y1); if (G.mode !== 'siege') return; if (r === 2 && F.st !== 'dead') { const c = core(); F.back.push({ x0: b.x1, y0: b.y1, x1: c.x, y1: c.y, u: 0 }); } } else if (Math.random() < .5) s.shake = Math.max(s.shake, 4); spark(b.x1, b.y1, b.me ? 14 : 6, '#ff9a4a'); s.fx.push({ k: 'burn', x: b.x1, y: b.y1, r: 60 * b.s, t: .3 }); } } F.shots = F.shots.filter(b => !b.dead);
    for (const b of F.back) if ((b.u += dt / .42) >= 1 && F.st !== 'dead') { const c = core(); drain(soft() ? 190 : 110, c.x, c.y - 30, 1); spark(c.x, c.y, 26, '#ff5a78'); s.shake = 10; Snd.fx('hit'); } F.back = F.back.filter(b => b.u < 1); pose(dt);
  }
  // 姿勢：頭、下顎、翅膀、身體往目標慢慢靠過去
  function pose(dt) {
    const q = F.q, u = clamp(1 - F.t / F.T, 0, 1), o = { y: Math.sin(F.a * 1.5) * 6, r: Math.sin(F.a * .7) * .012, hx: Math.sin(F.a * .9) * 6, hy: Math.sin(F.a * 1.5 + .8) * 5, hr: Math.sin(F.a * .8) * .02, jaw: 0, flap: Math.sin(F.a * 1.9) * .05, open: 0 };
    if (F.st === 'in') { o.y = 260 * (1 - ease(u * 1.4)); o.jaw = u > .55 ? 1 : 0; o.flap = Math.sin(F.a * 7) * .16; }
    else if (F.st === 'wind') { o.hy = -26 * ease(u * 1.6); o.y -= 10; o.flap = -.1; if (F.mv === 'beam') { o.open = .8; o.hy = -40; o.r += Math.sin(F.a * 40) * .004; } }
    else if (F.st === 'act') { o.jaw = 1; o.flap = Math.sin(F.a * 9) * .08; if (F.mv === 'beam') { o.hx = (sweep(u) - DX) * .1; o.hr = -(sweep(u) - DX) * .0003; o.hy = 16; } else if (F.mv === 'volley') { o.hy = 14; } else { o.hy = -34; o.y += Math.sin(F.a * 22) * 2; } }
    else if (F.st === 'pant') { o.open = 1; o.hy = -14 + Math.sin(F.a * 6) * 9; o.hx = 40; o.hr = .12; o.y += 14 + Math.sin(F.a * 6) * 5; o.flap = .13; o.jaw = Math.sin(F.a * 6) > 0 ? 1 : 0; }
    else if (F.st === 'stun') { o.open = 1; o.hx = -46; o.hr = -.2; o.hy = 6; o.y += 8; o.r = -.03 + Math.sin(F.a * 3) * .01; o.flap = .2; o.jaw = 1; }
    else if (F.st === 'dead') { o.open = 1; o.y = 330 * ease(u); o.hr = -.3 * u; o.r = -.06 * u; o.flap = .3; o.jaw = 1; }
    const k = 1 - Math.exp(-dt * (F.st === 'act' ? 14 : 7)); for (const i in o) if (i !== 'jaw') q[i] = mix(q[i] || 0, o[i], k); q.jaw = o.jaw; q.kick = Math.max(0, (q.kick || 0) - dt * 5);
  }
  // ───── 畫面 ─────
  function part(k, px, py, rot, sy = 1, src) { const im = IMG['fr_' + k], b = J().parts[k]; if (!im || !b) return; ctx.save(); ctx.translate(px, py); ctx.rotate(rot); ctx.scale(1, sy); const [ax, ay] = src; ctx.drawImage(im, (b.x - ax), (b.y - ay), b.w, b.h); ctx.restore(); }
  function dragon() {
    const j = J(), q = F.q, k = K(), a = F.st === 'dead' ? clamp(F.t / 1.1, 0, 1) : F.st === 'in' ? clamp((1 - F.t / F.T) * 2.4, 0, 1) : 1, c = core(); glow(c.x, c.y, 520, '#ff1c30', .3 * a); ctx.save(); ctx.globalAlpha = a;
    if (F.flash > 0) ctx.filter = 'brightness(1.35)'; ctx.translate(DX, j.top + q.y); ctx.scale(k, k); ctx.translate(-j.core[0], 0); ctx.translate(j.core[0], j.size[1]); ctx.rotate(q.r); ctx.scale(1, 1 + Math.sin(F.a * 1.5) * .006); ctx.translate(-j.core[0], -j.size[1]);
    for (const [n, d] of [['wing_l', 1], ['wing_r', -1]]) part(n, ...j[n], q.flap * d, 1 - Math.abs(q.flap) * .25, j[n]); part('body', 0, 0, 0, 1, [0, 0]); part(q.jaw && IMG.fr_head_open ? 'head_open' : 'head', j.neck[0] + q.hx / k, j.neck[1] + q.hy / k - (q.kick || 0) * 14, q.hr || 0, 1, j.neck); ctx.restore(); if (a < .3) return;
    // 魔力核心：平常罩著紫色封印，喘氣或吸氣時封印打開
    const o = q.open, R = 58; ctx.save(); ctx.globalCompositeOperation = 'lighter'; if (o > .05) { glow(c.x, c.y, 130 + 40 * Math.sin(F.a * 9), soft() ? '#ff3a50' : '#ffb040', o); ctx.strokeStyle = soft() ? `rgba(255,120,140,${o})` : `rgba(255,205,90,${o})`; ctx.lineWidth = 4; for (let i = 0; i < 3; i++) { const e = (F.a * 1.3 + i / 3) % 1; ctx.globalAlpha = (1 - e) * o; ctx.beginPath(); ctx.arc(c.x, c.y, R + 90 * e, 0, 7); ctx.stroke(); } } ctx.restore();
    if (o < .95 && F.st !== 'dead') { const e = 1 - o; ctx.save(); ctx.translate(c.x, c.y); ctx.globalAlpha = e * a; ctx.scale(1 + o * .7, 1 + o * .7); ctx.fillStyle = '#1a0418b8'; ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fill(); ctx.strokeStyle = '#c86bff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.stroke(); ctx.lineWidth = 2; for (const [r, w] of [[R * .92, F.a * .6], [R * .92, -F.a * .6 + .52]]) { ctx.beginPath(); for (let i = 0; i <= 3; i++) ctx.lineTo(Math.cos(w + i * TAU / 3) * r, Math.sin(w + i * TAU / 3) * r); ctx.stroke(); } ctx.beginPath(); ctx.arc(0, 0, R * .42, 0, 7); ctx.stroke(); ctx.restore(); }
    if (charge()) { ctx.lineWidth = 9; ctx.strokeStyle = '#000a'; ctx.beginPath(); ctx.arc(c.x, c.y, R + 22, 0, 7); ctx.stroke(); ctx.strokeStyle = '#ffd45a'; ctx.beginPath(); ctx.arc(c.x, c.y, R + 22, -1.57, -1.57 + TAU * clamp(F.cut / need(), 0, 1)); ctx.stroke(); drawText(ctx, '打斷', c.x, c.y + R + 56, { z: 22, w: 900, col: '#ffe29a', align: 'center', line: 5 }); }
    const m = mouth(); if (F.st === 'wind') { const e = 1 - F.t / F.T; glow(m.x, m.y, 60 + 130 * e, '#ff7a30', .9); for (let i = 0; i < 6; i++) { const v = (F.a * 1.6 + i / 6) % 1, w = i * 1.7; glow(m.x + Math.cos(w) * 190 * (1 - v), m.y + Math.sin(w) * 130 * (1 - v), 22, '#ffb45a', v); } }
    if (F.st === 'act' && (F.mv === 'rain' || F.mv === 'storm') && F.t > .9) for (let i = 0; i < 14; i++) { const v = (F.a * 1.5 + i / 14) % 1, w = Math.sin(i * 7.3) * .5, x = m.x + w * 520 * v, y = m.y - 520 * v; flame(x, y, 30 + 34 * v, Math.atan2(-520, w * 520), 1 - v * .5); }
  }
  function flame(x, y, r, ang, al = 1) { glow(x, y, r * 2.1, '#ff6a20', .6 * al); ctx.save(); ctx.globalAlpha *= al; ctx.translate(x, y); ctx.rotate(ang); const g = ctx.createLinearGradient(r, 0, -r * 2.6, 0); g.addColorStop(0, '#fff3c8'); g.addColorStop(.28, '#ffb23c'); g.addColorStop(.62, '#f0401c'); g.addColorStop(1, '#a0101000'); ctx.fillStyle = g; const w = Math.sin(F.a * 31 + x) * r * .16; ctx.beginPath(); ctx.moveTo(r, 0); ctx.bezierCurveTo(r, -r * .95, -r * .4, -r * .9, -r * 2.6, w); ctx.bezierCurveTo(-r * 1.2, r * .2, -r * .4, r * .95, r, 0); ctx.fill(); ctx.fillStyle = '#fffbe8'; ctx.beginPath(); ctx.ellipse(r * .3, 0, r * .38, r * .3, 0, 0, 7); ctx.fill(); ctx.restore(); }
  function beamDraw() {
    if (F.st !== 'act' || F.mv !== 'beam') return; const u = 1 - F.t / F.T, x0 = sweep(u), m = mouth(), a = Math.min(1, u * 14, (1 - u) * 9), on = F.g && Math.abs(x0 - PX) < 150, sl = Math.hypot(m.x - PX, m.y - 500), x = on ? PX + (m.x - PX) / sl * 205 : x0, y1 = on ? 500 + (m.y - 500) / sl * 205 : 640, n = 22, L = Math.hypot(x - m.x, y1 - m.y) || 1, nx = (y1 - m.y) / L, ny = -(x - m.x) / L; ctx.save(); ctx.globalAlpha = a;
    for (const [w0, w1, c] of [[46, 250, 'rgba(255,60,20,.5)'], [30, 165, 'rgba(255,140,40,.8)'], [14, 84, '#fff2c4']]) { ctx.fillStyle = c; ctx.beginPath(); for (let i = 0; i <= n; i++) { const e = i / n, w = mix(w0, w1, e * e) * (1 + .13 * Math.sin(e * 24 - F.a * 38)) / 2; ctx.lineTo(mix(m.x, x, e) - w * nx, mix(m.y, y1, e) - w * ny); } for (let i = n; i >= 0; i--) { const e = i / n, w = mix(w0, w1, e * e) * (1 + .13 * Math.sin(e * 24 - F.a * 38 + 2)) / 2; ctx.lineTo(mix(m.x, x, e) + w * nx, mix(m.y, y1, e) + w * ny); } ctx.fill(); }
    glow(m.x, m.y, 130, '#ff8a30', .9); glow(x, y1, 230, '#ff7a30', .9); ctx.restore(); if (on) for (let i = 0; i < 7; i++) { const w = -Math.PI + (i + .5) * Math.PI / 7; flame(PX + Math.cos(w) * 220, 500 + Math.sin(w) * 205, 24 + 8 * Math.sin(F.a * 20 + i), w + Math.PI / 2 * (w < -1.57 ? -1 : 1), a); }
  }
  function shots(front) { for (const b of F.shots) { if (b.u < 0 || !!b.me !== front) continue; const p = pos(b), q = pos({ ...b, u: b.u - .03 }), r = 27 * p.k * b.s; if (!b.me && b.y1 < 560) ctx.globalAlpha = .85; flame(p.x, p.y, r, Math.atan2(p.y - q.y, p.x - q.x)); ctx.globalAlpha = 1; if (b.me && b.u > .3) ring(p.x, p.y, r * 1.35, 1 - b.u); } if (front) for (const b of F.back) { const u = b.u, x = mix(b.x0, b.x1, u), y = mix(b.y0, b.y1, u) - Math.sin(u * Math.PI) * 60, r = mix(40, 16, u); glow(x, y, r * 3, '#ff2a4a', .95); ctx.fillStyle = '#ffe0e4'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.fillStyle = '#ff5a72'; ctx.beginPath(); ctx.arc(x + r * .25, y, r * .8, 0, 7); ctx.fill(); } }
  // 血月護罩：半透明的紅月亮罩住紅，被打到的瞬間往內凹、完美防禦時放出一圈光
  function shield() {
    const o = ease(F.on), y = 500; if (F.pop > 0) { const u = 1 - F.pop / .5; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,170,185,${1 - u})`; ctx.lineWidth = 26 * (1 - u); ctx.beginPath(); ctx.arc(PX, y, 200 + 360 * u, 0, 7); ctx.stroke(); ctx.restore(); } if (o <= .01) return;
    const R = 214 * (.55 + .45 * o) * (1 - F.bump * .05), low = F.sh < 28 && Math.sin(F.a * 22) > 0; ctx.save(); ctx.globalAlpha = o; ctx.translate(PX, y); const g = ctx.createRadialGradient(-40, -50, R * .2, 0, 0, R); g.addColorStop(0, 'rgba(255,60,80,.05)'); g.addColorStop(.7, 'rgba(220,20,50,.2)'); g.addColorStop(.94, `rgba(255,70,95,${low ? .3 : .6})`); g.addColorStop(1, 'rgba(255,180,190,.9)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(120,0,24,.24)'; for (const [a, d, r] of [[.4, .74, .13], [1.5, .8, .09], [2.6, .7, .15], [3.7, .78, .11], [4.6, .72, .16], [5.5, .8, .1]]) { ctx.beginPath(); ctx.arc(Math.cos(a + F.a * .15) * R * d, Math.sin(a + F.a * .15) * R * d, R * r, 0, 7); ctx.fill(); }
    ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,${low ? 90 : 150},165,${.75 + F.bump * .25})`; ctx.lineWidth = 4 + F.bump * 9; ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.stroke(); ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 0, R + 12, F.a * .9 + i * TAU / 3, F.a * .9 + i * TAU / 3 + 1.1); ctx.stroke(); } ctx.restore(); glow(PX, y, R * 1.35, '#ff2040', .22 * o);
  }
  const barDraw = () => { const x = 24, y = VH - 64; ctx.fillStyle = '#14060bd0'; ctx.beginPath(); ctx.roundRect(x, y, 306, 40, 8); ctx.fill(); drawText(ctx, '血月護罩', 32, VH - 38, { z: 17, w: 700 }); ctx.fillStyle = '#3a1c26'; ctx.fillRect(124, VH - 50, 190, 12); ctx.fillStyle = F.brk > 0 ? '#7a5a62' : F.sh < 28 ? '#ff6a4a' : '#ff4a68'; ctx.fillRect(124, VH - 50, 190 * (F.brk > 0 ? 1 - F.brk / 2.6 : F.sh / 100), 12); };
  return { make, step, pose, hit, ult, dragon, beamDraw, shots, shield, barDraw, core, soft, charge, get F() { return F; }, ph };
}
