// 黑豹夥伴：第一章救出來之後，在某些關卡來幫忙
//   一起打（限時關）：三連踢踢中，牠就撲同一隻　騎乘（追逐關）：站在牠背上衝，撞飛擋路的怪
//   尋寶：靠近還沒打開的隱藏門，牠會坐在旁邊等　救場：在黑豹關拿到 A 以上存一次，快倒下時衝進來
import { PART } from './part.js?v=87';
import { drawText } from './hud.js?v=87';
const FIGHT = new Set(PART.pan.fight), K = .52, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), LIFT = 74;
export function createPanther({ G, IMG, ctx, VW, Snd, glow, ember, banner, floorAt, solidAt, hitFoe, hitBoss, talk, label }) {
  let c = null, dashR = null, net = null, room = '', trip = 0;
  const has = () => !G.replay && !G.tut && PART.pan.has(G), rides = R => !!R.chase, here = id => FIGHT.has(id) || !!G.ROOMS[id]?.chase;
  const below = (x, y) => floorAt(x, y + 700, 702);
  const make = (x, y, dir = 1) => ({ x, y, dir, st: 'go', t: 0, a: 0, v: 0, al: 0, cd: 0, idle: 0, off: 0 });
  // 網子的位置：靠近出口、平的地面、旁邊沒有機關
  function netSpot(R) {
    const ok = x => [-170, 0, 170].every(d => floorAt(x + d, 600) === 600) && !R.S.some(s => s[4] === undefined && s[0] < x + 190 && s[0] + s[2] > x - 190 && s[1] < 590 && s[1] + s[3] > 440) && !(R.haz || []).some(h => Math.abs(h[1] - x) < 240) && !R.items.some(i => i[0] !== 'candle' && Math.abs(i[1] - x) < 150) && !R.P.some(p => p.x < x + 150 && p.x + p.w > x - 150 && p.y > 400);
    for (let x = R.w - 480; x > 700; x -= 40) if (ok(x)) return x; return R.w - 480;
  }
  function enter(R) { c = null; dashR = null; net = null; room = R.id; trip = 0; G.P.ride = 0; if (R.id === 'w8' && !G.flags.pan && !G.replay) net = { x: netSpot(R), y: 600, n: 3, sh: 0, t: 0 }; if (FIGHT.has(R.id) && has()) { c = make(G.P.x - 130 * G.P.dir, G.P.y, G.P.dir); if (!G.flags.pan_f) { G.flags.pan_f = 1; trip = 3.4; } } }
  const puff = (x, y, n = 16) => { for (let i = 0; i < n; i++) ember(x + (Math.random() - .5) * 120, y - Math.random() * 110); };
  function hop(x, y, T, then, up = 90) { Object.assign(c, { st: 'hop', x0: c.x, y0: c.y, x1: x, y1: y, t: 0, T, up, then, dir: Math.sign(x - c.x) || c.dir }); }
  function follow(dt) {
    const P = G.P; c.al = Math.min(1, c.al + dt * 3); c.cd -= dt; c.a += dt; c.idle += dt;
    if (c.st === 'hop') {
      c.t += dt; const u = Math.min(1, c.t / c.T), f = c.f; if (f && !f.dead && f.hp > 0) { c.x1 = f.x - c.dir * 34; c.y1 = f.y - (f.fly || f.k === 'bat' ? 0 : 20); }
      c.x = c.x0 + (c.x1 - c.x0) * u; c.y = c.y0 + (c.y1 - c.y0) * u - Math.sin(u * Math.PI) * c.up; if (u >= 1) { const g = c.then; c.st = 'go'; c.f = null; c.idle = 0; g?.(); } return;
    }
    if (c.st === 'claw') { c.t -= dt; if (c.t <= 0) { const y = below(c.x, c.y - 4); if (y === null) hop(P.x, P.y, .4); else if (y - c.y > 14) hop(c.x + c.dir * 30, below(c.x + c.dir * 30, c.y - 4) ?? y, .22, null, 6); else { c.y = y; c.st = 'go'; } } return; }
    const tx = P.x - P.dir * 125, d = tx - c.x, far = Math.abs(d); let v = 0; if (far > 60 || c.v && far > 14) v = Math.sign(d) * clamp(far * 3.2, 120, 470); c.v += (v - c.v) * Math.min(1, 10 * dt);
    if (Math.abs(c.v) < 12) c.v = 0; else { c.idle = 0; c.dir = Math.sign(c.v); } c.off = P.ground && Math.abs(P.y - c.y) > 50 ? c.off + dt : 0; const nx = c.x + c.v * dt, y = floorAt(nx, c.y, 14), stuck = c.v && (y === null || solidAt(nx + c.dir * 40, c.y - 40));
    if (!stuck) { c.x = nx; if (y !== null) c.y = y; } if ((stuck || c.off > .35 || far > 900) && P.ground) { const q = below(tx, P.y - 6), near = q !== null && Math.abs(q - P.y) < 8; if (far > 900) { c.x = tx - P.dir * 500; c.y = P.y; c.al = 0; } hop(near ? tx : P.x, P.y, .46, null, 110); c.off = 0; }
    if (c.v && Math.abs(P.x - c.x) < 40 === false && v === 0) c.dir = c.dir; if (!c.v && far < 60) c.dir = P.dir;
  }
  // 三連踢踢中：撲上去補一擊
  function pounce(f) {
    if (!c || c.cd > 0 || c.st === 'claw' || G.P.ride || f.dead || !FIGHT.has(room)) return; c.cd = 1.5; c.f = f; Snd.fx('growl', c.x, .8);
    hop(f.x, f.y, .24, () => { c.st = 'claw'; c.t = .26; if (!f.dead && f.hp > 0) { hitFoe(f, 22, c.dir, 1); claw(f.x, f.y - 80, c.dir); if (f.hp <= 0) G.P.en = Math.min(100, G.P.en + 8); } }, 70); c.f = f;
  }
  function claw(x, y, dir) { for (let i = -1; i < 2; i++) G.fx.push({ k: 'slash', x: x + i * 16, y: y + i * 26, s: 230, t: .03, T: .32, dir, rot: .55 }); Snd.fx('slash', x); G.shake = Math.max(G.shake, 8); }
  // 騎乘：追逐開始時跑來，追逐結束就跑掉
  function ride(dt, R) {
    const P = G.P, q = G.chase; if (!P.ride) { if (!q || q.end || P.dead || c?.st === 'leave') return; if (!c) { c = make(P.x - 420, P.y, 1); Snd.fx('growl'); banner(PART.pan.ride, '站在牠背上往前衝，撞飛擋路的怪'); } c.al = Math.min(1, c.al + dt * 5); c.a += dt; c.x += (P.x - c.x) * Math.min(1, 7 * dt) + 160 * dt; c.v = 460; c.dir = 1; if (P.ground) c.y += (P.y - c.y) * Math.min(1, 12 * dt); if (c.x > P.x - 46 && P.ground) { P.ride = 1; P.ph0 = 0; Snd.fx('jump'); puff(P.x, P.y, 12); } return; }
    c.x = P.x; c.y = P.y; c.dir = P.dir; c.v = Math.abs(P.vx); c.a += dt * (.35 + c.v / 420); c.air = !P.ground; if (P.ground && !P.act && P.dash <= 0) P.crouch = 1; if (P.ground && c.v > 200 && Math.random() < .3) ember(P.x - P.dir * 70, P.y - 6);
    if (Math.abs(P.vx) > 180) for (const f of G.foes) if (!f.dead && !(f.ram > G.t) && (f.x - P.x) * P.dir > -50 && (f.x - P.x) * P.dir < 135 && Math.abs(f.y - P.y) < 150) { f.ram = G.t + .7; hitFoe(f, 26, P.dir, 1); if (!f.dead && f.st === 'stun') { f.t = .7; f.vx = P.dir * 420; } P.en = Math.min(100, P.en + 5); }
    if (!q || q.end || P.dead) { P.ride = 0; c.st = 'leave'; c.t = 0; c.v = 560; c.air = 0; if (!P.dead) { P.vy = -360; P.ground = false; } Snd.fx('growl', P.x, .6); }
  }
  // 救場
  function save() {
    const P = G.P; if (!has() || !(G.pan > 0) || dashR) return false; G.pan = 0; if (G.cp) G.cp.pan = 0; P.hp = Math.round(P.max * .4); P.dead = 0; P.inv = 2.6; P.nb = 0; P.hurt = 0; P.act = null; P.vx = 0; P.en = Math.min(100, P.en + 40); G.slow = .5; G.shake = 18; dashR = { x: P.x - P.dir * 600, y: P.gy ?? P.y, dir: P.dir, x1: P.x + P.dir * 860, set: new Set(), a: 0 }; if (P.ride) { dashR.x = P.x - P.dir * 160; dashR.hide = 1; } Snd.fx('growl', P.x, 1); Snd.fx('big'); G.shots = G.shots.filter(s => !s.foe); banner('黑豹衝進來救了妳！', `體力回復 ${P.hp}，站穩再打回去`); puff(P.x, P.y - 40, 30); return true;
  }
  function rescue(dt) {
    const r = dashR; r.a += dt; r.x += r.dir * 1500 * dt; if (Math.random() < .8) ember(r.x - r.dir * 60, r.y - 40); for (const f of G.foes) if (!f.dead && !r.set.has(f) && Math.abs(f.x - r.x) < 120 && Math.abs(f.y - r.y) < 260) { r.set.add(f); hitFoe(f, 45, r.dir, 1); claw(f.x, f.y - 70, r.dir); }
    const b = G.boss; if (b && !b.dead && !r.set.has(b) && Math.abs(b.x - r.x) < 160) { r.set.add(b); claw(b.x, Math.min(b.y - 90, r.y - 60), r.dir); hitBoss(b, 60, r.dir); } if ((r.x - r.x1) * r.dir > 0) { dashR = null; if (c && FIGHT.has(room) && !G.P.dead) Object.assign(c, { x: G.P.x - G.P.dir * 125, y: G.P.y, st: 'hop', f: null, al: 0 }) && hop(c.x, c.y, .05, null, 0); }
  }
  // 尋寶：沒打開的隱藏門在附近，牠從影子裡走出來坐在旁邊
  function hint(dt, R) {
    const P = G.P, i = has() && G.items.find(q => q.k === 'rift' && !q.gone); const d = i ? Math.hypot(P.x - i.x, (P.y - i.y) * 1.3) : 1e9; if (!c) { if (d > 460) return; const s = floorAt(i.x - 70, i.y) === i.y ? -1 : 1; c = make(i.x + s * 62, i.y, -s); c.hint = i; c.st = 'sit'; Snd.fx('growl', c.x, .45); }
    c.a += dt; const on = c.hint && !c.hint.gone && d < 620; c.al = clamp(c.al + (on ? 2.4 : -2.4) * dt, 0, 1); if (!on && c.al <= 0) c = null;
  }
  function step(dt) {
    const R = G.room, P = G.P; if (R.id !== room) return; if (trip > 0 && G.title <= .3 && !G.ban && (trip -= dt) <= 2.6) { trip = 0; banner('黑豹跟在妳身邊', '三連踢踢中時，' + PART.pan.how + ''); }
    if (net) { net.t += dt; net.sh = Math.max(0, net.sh - dt); if (!G.heard.w8_pan && P.ground && !P.act && !(P.hurt > 0) && !R.on && Math.abs(P.x - net.x) < 330 && !G.foes.some(f => !f.dead && Math.abs(f.x - P.x) < 420)) { G.heard.w8_pan = 1; P.vx = 0; for (const k in G.press) G.press[k] = 0; talk().start('w8_pan', () => {}); return; } if (net.n <= 0 && P.ground && !(P.hurt > 0)) return free(); }
    if (dashR) rescue(dt); if (c?.st === 'leave') { c.t += dt; c.a += dt * 1.6; c.x += c.v * dt; const y = below(c.x, c.y - 30); if (y !== null && y - c.y < 60) c.y = y; c.al = clamp(1.6 - c.t, 0, 1); if (c.t > 1.6) c = { gone: 1, st: 'leave', al: 0, t: 0, v: 0, x: -999, y: 0, a: 0, dir: 1 }; return; }
    if (rides(R)) { if (has()) ride(dt, R); } else if (FIGHT.has(R.id)) { if (c && !P.dead && !dashR) follow(dt); } else if (!net) hint(dt, R);
  }
  function free() {
    const x = net.x; net = null; G.heard.w8_pan = 1; G.flags.pan = 1; G.pan = 1; if (G.cp?.room === 'w8') { G.cp.flags = { ...G.cp.flags, pan: 1 }; G.cp.pan = 1; G.keep?.(); } c = make(x, 600, -1); c.st = 'sit'; c.al = 1; c.hint = { gone: 0, x, y: 600 }; for (const k in G.press) G.press[k] = 0; G.P.vx = 0; G.P.act = null; G.P.combo = 0;
    talk().start('w8_pan2', () => { c.st = 'leave'; c.t = 0; c.v = 460; c.dir = 1; banner('黑豹成為夥伴了', '快倒下的時候，牠會衝進來救妳一次'); Snd.fx('bell'); });
  }
  const strike = (box, set) => { if (!net || net.n <= 0 || set?.has(net) || box[2] < net.x - 170 || box[0] > net.x + 170 || box[3] < net.y - 150 || box[1] > net.y) return; set?.add(net); net.n--; net.sh = .25; Snd.fx(net.n ? 'hit' : 'break', net.x); puff(net.x, net.y, net.n ? 8 : 30); G.shake = 7; };
  // ── 畫面 ──
  // 黑毛在暗背景裡看不清楚：外圍描一圈月光（只算一次）
  const RIM = {}; function rim(k) { if (RIM[k]) return RIM[k]; const i = IMG['pan_' + k]; if (!i?.width) return null; const m = 8, W = i.width + m * 2, H = i.height + m * 2, mk = () => { const q = document.createElement('canvas'); q.width = W; q.height = H; return q; }, a = mk(), b = mk(), x = a.getContext('2d'), y = b.getContext('2d'); x.drawImage(i, m, m); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#ff8fa4'; x.fillRect(0, 0, W, H); for (const [r, al] of [[6, .05], [3.5, .11], [1.6, .3]]) { y.globalAlpha = al; for (let n = 0; n < 12; n++) y.drawImage(a, Math.cos(n * .5236) * r, Math.sin(n * .5236) * r); } y.globalAlpha = 1; y.drawImage(i, m, m); return RIM[k] = b; }
  function put(k, x, y, dir, al, o = {}) { const i = rim(k); if (!i || al <= 0) return; const s = o.k || K, w = i.width * s, h = i.height * s; ctx.save(); ctx.globalAlpha = al; ctx.translate(x, y + (o.dy || 0)); if (o.r) ctx.rotate(o.r * dir); ctx.scale(dir * (o.sx || 1), o.sy || 1); ctx.drawImage(i, -w / 2, -h + 3 + 8 * s, w, h); ctx.restore(); }
  const shade = (x, y, al, w = 92) => { ctx.fillStyle = `rgba(0,0,0,${.45 * al})`; ctx.beginPath(); ctx.ellipse(x, y + 2, w, 8, 0, 0, 7); ctx.fill(); }, FR = [0, 1, 2, 3, 4, 5], DY = [-9, 0, 0, 0, 0, -5], run = a => { const n = FR[(a * 13 | 0) % 6]; return ['r' + n, DY[n]]; };
  function body(o) {
    if (PART.sea && rides(G.room)) return G.orca.ride(o.x, o.y, o.dir, o.a, o.air, o.al);
    const v = Math.abs(o.v || 0); if (o.st === 'hop') { const u = o.t / o.T; put('leap', o.x, o.y + 6, o.dir, o.al, { r: (u - .5) * .5 }); return; } if (o.st === 'claw') { put('leap', o.x, o.y + 6, o.dir, o.al, { r: .2 }); return; } if (o.air) { put('leap', o.x, o.y + 4, o.dir, o.al, { r: clamp((G.P.vy || 0) / 2600, -.24, .24) }); return; }
    shade(o.x, o.y, o.al); if (v > 170) { const [f, dy] = run(o.a); put(f, o.x, o.y, o.dir, o.al, { dy }); } else if (v > 12) { const u = Math.sin(o.a * 9); put(u > 0 ? 'walk' : 'stand', o.x, o.y, o.dir, o.al, { dy: -Math.abs(u) * 2 }); } else { const b = 1 + .012 * Math.sin(o.a * 2.6), s = o.st === 'sit' || o.idle > 2.4 ? 'sit' : FIGHT.has(room) && G.foes.some(f => Math.abs(f.x - o.x) < 420) ? 'low' : 'stand'; put(s, o.x, o.y, o.dir, o.al, { sy: b }); }
  }
  function draw() {   // 在紅的後面
    if (net) { shade(net.x, net.y, 1, 150); const q = net.sh > 0 ? Math.sin(net.sh * 90) * 5 : 0; put('net', net.x + q, net.y + 6, 1, 1, { k: .48, sy: 1 + .01 * Math.sin(net.t * 2) }); if (Math.abs(G.P.x - net.x) < 420 && G.heard.w8_pan && net.n > 0) label(net.x, net.y - 210, `踢破網子　還有 ${net.n} 下`); }
    if (dashR && !dashR.hide) { const [f, dy] = run(dashR.a * 1.5); for (let i = 3; i >= 0; i--) put(f, dashR.x - dashR.dir * i * 46, dashR.y, dashR.dir, i ? .16 : 1, { dy, k: K * 1.12 }); glow(dashR.x + dashR.dir * 80, dashR.y - 90, 70, '#ff2846', .5); }
    if (c && !c.gone && (!dashR || dashR.hide)) { if (c.hint && c.st === 'sit') glow(c.x, c.y - 70, 110, '#7f9be0', .22 * c.al); if (!G.P.ride || !G.P.dead) body(c); }
  }
  const lift = () => G.P.ride ? LIFT + (G.P.ground && Math.abs(G.P.vx) > 170 ? Math.sin(c.a * 13 * Math.PI / 3) * 4 : 0) : 0;
  function hud() {   // 爪印：亮著＝牠會來救一次
    if (!has() || G.mode === 'pause' || G.mode === 'menu') return; const P = G.P, x = 120 + (144 + P.max * 1.5) * .66 + 26, y = 71, on = G.pan > 0; ctx.save(); if (on) glow(x, y, 26, '#ff4060', .5 + .15 * Math.sin(G.t * 3)); ctx.fillStyle = on ? '#ffd9a8' : '#5a4148'; ctx.strokeStyle = '#1a060c'; ctx.lineWidth = 2; for (const [a, b, r, q] of [[0, 4, 6.6, 5.4], [-8.4, -2.4, 2.7, 3.7], [-3.1, -6.6, 2.8, 3.9], [3.1, -6.6, 2.8, 3.9], [8.4, -2.4, 2.7, 3.7]]) { ctx.beginPath(); ctx.ellipse(x + a, y + b, r, q, 0, 0, 7); ctx.stroke(); ctx.fill(); } ctx.restore();
  }
  // 黑豹關拿到 A 以上：再存一次救場
  const reward = (id, g) => { if (!here(id) || !has() || g === 'B' || G.pan > 0) return 0; G.pan = 1; return 1; };
  return { enter, step, draw, hud, save, pounce, strike, lift, reward, has, get c() { return c; }, get net() { return net; } };
}
