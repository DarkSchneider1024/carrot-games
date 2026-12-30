// 金月龍（二周目第一個王，kind 'drake'）：地上會抓、咬、甩尾、噴火，也會飛起來丟火球再俯衝。圖一律面向左，座標用定稿圖 1200×675
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a), ease = u => u * u * (3 - 2 * u);
const GY = 600, S = .66, FOOT = [500, 641], NECK = [372, 415], WN = [460, 373], WF = [452, 330], MOUTH = [205, 262], CRES = [337, 447], HEADC = [250, 200];
const HP = 2300, W = { claw: .55, bite: .48, tail: .7, breath: .85, soar: .6, moonfall: .8, wave: .6 };
// 四條腿：nf 近前、ff 遠前、nh 近後、fh 遠後；o＝步伐先後。腳貼地往後推、抬起往前收，膝蓋用兩節反推
const STEP = 60.5, SW = 55, LEG = { leg_nf: 0, leg_fh: .06, leg_ff: .5, leg_nh: .56 };
const step = (ph, o) => { const u = (((ph / 2 + o) % 1) + 1) % 1; return u < .6 ? [-SW + 2 * SW * u / .6, 0] : [SW - 2 * SW * ease((u - .6) / .4), -46 * Math.sin((u - .6) / .4 * Math.PI)]; };
export function createDrake({ G, IMG, ctx, Snd, hurt, ember, glow, warn, shot, fx, drop, banner, plBox, START }) {
  const P = () => G.P, hit = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1], go = (b, st, t) => { b.st = st; b.t = b.T = t; b.did = 0; b.sl = 0; };
  const make = () => ({ k: 'boss', kind: 'drake', x: 1400, y: GY, vx: 0, vy: 0, w: 300, h: 330, dir: -1, st: 'idle', t: 1, T: 1, a: 0, flash: 0, poise: 0, phase: 1, wait: 9, last: '', arm: 0, tilt: 0, vis: 1, lim: 200, hp: HP, mx: HP, nm: '金月龍', sub: '守著月亮的龍', danger: () => 0, q: { head: 0, lean: 0, wing: 0, open: 0, turn: 0, dx: 0 }, sd: -1, ph: 0 });
  // 圖上的點 → 畫面（v 是定稿圖座標）
  const at = (b, v) => { const c = Math.cos(b.q.lean), s = Math.sin(b.q.lean), x = (v[0] - FOOT[0]) * S, y = (v[1] - FOOT[1]) * S; return [b.x - b.dir * (x * c - y * s) + b.dir * b.q.dx, b.y + x * s + y * c]; };
  const onHead = (b, v) => { const c = Math.cos(b.q.head), s = Math.sin(b.q.head), x = v[0] - NECK[0], y = v[1] - NECK[1]; return at(b, [NECK[0] + x * c - y * s, NECK[1] + x * s + y * c]); };
  const box = (b, x0, x1, y0, y1) => [b.x + (b.dir > 0 ? x0 : -x1), b.y - y1, b.x + (b.dir > 0 ? x1 : -x0), b.y - y0];
  const reach = (b, x0, x1, y0, y1, d) => { if (!b.did && hit(box(b, x0, x1, y0, y1), plBox())) b.did = hurt(d, Math.sign(P().x - b.x) || b.dir); };
  const zones = b => { const [hx, hy] = onHead(b, HEADC); return [[b.x - 150, b.y - 205, b.x + 150, b.y - 6], [hx - 78, hy - 58, hx + 78, hy + 74]]; };
  const crash = (x, s = 560) => { G.shake = 22; Snd.fx('big'); fx('impact', x, 580, s, .5); for (let i = 0; i < 18; i++) ember(x + rnd(-80, 80), rnd(540, 600)); }, quakes = (x, v) => { for (const s of [-1, 1]) shot({ k: 'quake', x: x + s * 110, y: GY, vx: s * v, r: 34, t: 2, dmg: 13 }); };
  const fire = (b, a, v) => { const [x, y] = onHead(b, MOUTH); shot({ k: 'fball', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 19, t: 2.6, dmg: 13 }); };
  function upd(b, dt) {
    b.a += dt; b.flash = Math.max(0, b.flash - dt); const p = P(), Q = { head: Math.sin(b.a * 1.4) * .035, lean: 0, wing: 0, open: 0, dx: 0 }, dx = p.x - b.x, d = Math.abs(dx), hard = b.phase > 1, fast = hard ? .84 : 1, m = b.mv; let r = 8, fly = 0;
    if (b.wait > 0) { b.wait -= dt; Q.open = b.wait < 1 ? 1 : 0; Q.head = b.wait < 1 ? .2 : 0; Q.wing = -.12; return mix(b, Q, 6, dt); } b.t -= dt; const u = clamp(1 - b.t / b.T, 0, 1);
    if (b.phase === 1 && b.hp < b.mx * .55 && b.y >= GY) { b.phase = 2; b.poise = 0; G.shots = []; b.vx = 0; go(b, 'rage', 1.5); banner('金月龍', '胸口的月牙亮了起來'); G.shake = 26; Snd.fx('big'); Snd.tone(170, 60, 1.5, .5, 'sawtooth'); for (const s of [-60, 60]) drop(p.x + s, 420, 'heart'); }
    if (b.st === 'idle') {
      b.dir = Math.sign(dx) || b.dir; b.vx = d > 330 ? b.dir * (hard ? 170 : 125) : d < 120 ? -b.dir * 90 : 0;
      if (b.t <= 0) { let o = d < 400 ? ['claw', 'bite', 'tail', 'claw', 'soar'] : ['breath', 'soar', 'breath', 'wave']; if (hard) o.push('moonfall', d < 400 ? 'tail' : 'soar'); o = o.filter(q => q !== b.last); if (hard && !b.fresh) { b.fresh = 1; o = ['moonfall']; } b.mv = b.last = o[Math.random() * o.length | 0]; b.vx = 0; b.n = 0; b.tx = p.x; go(b, 'wind', W[b.mv] * fast); Snd.fx('warn'); }
    } else if (b.st === 'wind') {
      b.vx = 0; const e = ease(u); if (m === 'claw') { Q.lean = .1 * e; Q.dx = -36 * e; Q.head = .1 * e; } else if (m === 'bite') { Q.head = .3 * e; Q.dx = -26 * e; Q.open = 1; } else if (m === 'tail') { Q.lean = -.07 * e; Q.head = -.14 * e; Q.dx = 14 * e; } else if (m === 'breath') { Q.head = .3 * e; } else if (/soar|moonfall/.test(m)) { Q.lean = -.05 * e; Q.wing = -.45 * e; } else { Q.wing = -.5 * e; Q.head = .12 * e; } if (b.t <= 0) start(b, m, p);
    } else if (b.st === 'act') {
      r = 24;
      if (m === 'claw') { Q.lean = -.1; Q.dx = 56; Q.head = -.08; b.vx *= Math.pow(.004, dt); if (u > .3 && !b.sl) { b.sl = 1; crash(b.x + b.dir * 250, 460); if (hard) quakes(b.x + b.dir * 250, 400); } if (u < .75) reach(b, 40, 350, 0, 190, 18); if (b.t <= 0) { if (hard && Math.random() < .6) { b.mv = 'bite'; b.dir = Math.sign(p.x - b.x) || b.dir; go(b, 'wind', .3); } else go(b, 'rest', 1.05 * fast); } }
      else if (m === 'bite') { Q.head = -.32; Q.dx = 76; Q.open = u < .4 ? 1 : 0; b.vx *= Math.pow(.004, dt); if (u > .4 && !b.sl) { b.sl = 1; Snd.fx('hit'); G.shake = 9; } reach(b, 90, 375, 0, 215, 17); if (b.t <= 0) go(b, 'rest', 1 * fast); }
      else if (m === 'tail') { if (u > .22 && !b.sl) { b.sl = 1; b.dir *= -1; b.sd = b.dir; b.tn = 0; b.did = 0; Snd.fx('swingH'); fx('slash', b.x - b.dir * 230, b.y - 60, 560, .36, { dir: -b.dir, rot: .1 }); } Q.lean = .05; if (b.sl && u < .82) { reach(b, -430, -60, 0, 120, 17); } if (b.sl && Math.random() < .85) ember(b.x - b.dir * rnd(150, 420), 592); if (b.t <= 0) go(b, 'rest', .95 * fast); }
      else if (m === 'breath') { Q.open = 1; Q.head = .2 - .55 * ease(u); r = 9; const k = (b.T - b.t) / .08 | 0; while (b.n < k) { b.n++; const a = .1 + .5 * (1 - Math.abs(2 * u - 1)) + rnd(-.05, .05); fire(b, b.dir > 0 ? a : Math.PI - a, 600); if (b.n % 4 === 1) Snd.fx('fire', b.x, .7); } G.shake = Math.max(G.shake, 4); if (b.t <= 0) go(b, 'rest', 1.15 * fast); }
      else if (m === 'soar') {   // 飛起來 → 丟火球 → 俯衝
        fly = 1; Q.wing = Math.sin(b.a * 13) * .5; if (b.n < 4) { b.y += (250 - b.y) * Math.min(1, dt * 4); b.dir = Math.sign(dx) || b.dir; b.vx = clamp(dx - b.dir * 330, -300, 300); Q.open = 1; if (b.t < 1.5 - b.n * .34) { b.n++; if (b.n < 4) { const [x, y] = onHead(b, MOUTH); fire(b, Math.atan2(p.y - 90 - y, p.x - x), 520); Snd.fx('fire', b.x); } else { b.tx = clamp(p.x, 160, 1740); b.dv = .5; Snd.fx('warn'); } } }
        else if (b.dv > 0) { b.dv -= dt; b.vx = clamp((b.tx - b.x) * 5, -900, 900); Q.lean = -.12; } else { fly = 2; b.vx = 0; b.y += 1500 * dt; Q.lean = -.16; if (!b.did && hit([b.x - 170, b.y - 150, b.x + 170, b.y], plBox())) b.did = hurt(21, Math.sign(dx) || 1); if (b.y >= GY) { b.y = GY; crash(b.x, 700); quakes(b.x, hard ? 470 : 380); go(b, 'rest', 1.35 * fast); } } }
      else if (m === 'moonfall') { fly = 1; b.y += (290 - b.y) * Math.min(1, dt * 5); Q.wing = Math.sin(b.a * 12) * .5; Q.open = 1; Q.head = .2; if (b.t <= 0) { b.vy = 0; go(b, 'rest', 1.3 * fast); } }
      else { Q.wing = .5 * Math.sin(b.a * 14); if (!(p.dash > 0)) p.x = clamp(p.x + b.dir * 190 * dt, 60, 1840); if (Math.random() < .7) ember(p.x - b.dir * rnd(100, 400), rnd(330, 590)); if (b.t <= 0) go(b, 'rest', .85 * fast); }
    } else if (b.st === 'rest') { b.vx = 0; Q.head = -.2 + Math.sin(b.a * 5) * .02; Q.lean = -.02; if (b.t <= 0) go(b, 'idle', rnd(.3, .7) * fast); }
    else if (b.st === 'stagger') { b.vx = 0; Q.head = -.4; Q.lean = -.05; Q.wing = .3; r = 6; if (b.t <= 0) { b.poise = 0; go(b, 'idle', .3); } }
    else if (b.st === 'rage') { b.vx = 0; Q.head = .26 + Math.sin(b.a * 34) * .02; Q.open = 1; Q.wing = -.35 + Math.sin(b.a * 16) * .1; if (b.t <= 0) go(b, 'idle', .3); }
    if (!fly && b.y < GY) { b.vy += 2100 * dt; b.y += b.vy * dt; if (b.y >= GY) { b.y = GY; b.vy = 0; crash(b.x, 460); } } b.fly = b.y < GY - 20; { const wk = Math.abs(b.vx) > 20 && !b.fly && b.st === 'idle'; b.wk = (b.wk || 0) + ((wk ? 1 : 0) - (b.wk || 0)) * Math.min(1, dt * 9); if (wk) b.ph += b.vx * b.dir * dt / STEP; }
    b.x = clamp(b.x + b.vx * dt, 170, 1730); mix(b, Q, r, dt);
  }
  function start(b, m, p) {
    if (m === 'claw') { go(b, 'act', .42); b.vx = b.dir * 420; Snd.fx('swingH'); } else if (m === 'bite') { go(b, 'act', .4); b.vx = b.dir * 520; Snd.fx('dash'); } else if (m === 'tail') { go(b, 'act', .68); } else if (m === 'breath') { b.n = 0; go(b, 'act', 1.4); Snd.tone(140, 80, 1.3, .35, 'sawtooth'); }
    else if (m === 'soar') { b.n = 0; b.dv = 0; go(b, 'act', 2.4); Snd.fx('big'); fx('impact', b.x, 585, 420, .4); } else if (m === 'moonfall') { START.gold(b); go(b, 'act', 2); Snd.fx('big'); }
    else { go(b, 'act', 1.2); Snd.fx('big'); for (let i = 0; i < (b.phase > 1 ? 3 : 2); i++) shot({ k: 'moon', x: b.x + b.dir * 150, y: GY - (i % 2 ? 215 : 70), vx: b.dir * 600, t: 2.6, wait: .25 + i * .42, dmg: 14 }); }
  }
  function mix(b, Q, r, dt) { const k = 1 - Math.exp(-r * dt); for (const n of ['head', 'lean', 'wing', 'dx']) b.q[n] += (Q[n] - b.q[n]) * k; b.q.open = Q.open; b.q.turn += (b.dir - b.sd) ? 1 : 0; if (b.dir !== b.sd) { b.sd = b.dir; b.tn = .16; } b.tn = Math.max(0, (b.tn || 0) - dt); }
  function draw(b) {
    const M = IMG.dk || {}, q = b.q, inn = clamp((G.morph || 0) / 1.7, 0, 1), part = (n, r = 0, v = [0, 0], sx = 1, sy = 1) => { const i = IMG['dk_' + n], m = M[n]; if (!i || !m) return; ctx.save(); ctx.translate(v[0], v[1]); ctx.rotate(r); ctx.scale(sx, sy); ctx.drawImage(i, m.x - v[0], m.y - v[1], m.w, m.h); ctx.restore(); };
    if (b.st === 'wind') { if (/claw|bite/.test(b.mv)) for (let i = 0; i < 2; i++) warn(b.x + b.dir * (130 + i * 170), 200); if (b.mv === 'tail') for (let i = 0; i < 2; i++) warn(b.x - b.dir * (130 + i * 190), 210); } if (b.st === 'act' && b.mv === 'soar' && b.n >= 4 && b.y < GY) warn(b.tx, 380);
    const hi = 1 - clamp((GY - b.y) / 500, 0, .7); ctx.save(); ctx.fillStyle = `rgba(0,0,0,${.5 * hi})`; ctx.beginPath(); ctx.ellipse(b.x, GY + 4, 270 * hi, 13 * hi, 0, 0, 7); ctx.fill(); glow(b.x, b.y - 170, 400, '#ffb838', b.phase > 1 ? .4 : .22);
    if (b.flash > 0) ctx.filter = 'brightness(1.7)'; if (inn) ctx.globalAlpha = 1 - inn;
    const U = b.T ? clamp(1 - b.t / b.T, 0, 1) : 0;
    const turnPose = b.mv === 'tail' && b.st === 'wind' && U >= .68 && IMG.dk_turn_front ? 'turn_front'
      : b.mv === 'tail' && b.st === 'act' && U < .22 && IMG.dk_turn_front ? 'turn_front'
      : b.mv === 'tail' && b.st === 'act' && U >= .22 && U < .68 && IMG.dk_turn_back ? 'turn_back'
      : b.tn > .03 && b.tn < .13 && IMG.dk_turn_front ? 'turn_front' : '';
    const st = b.fly ? 0 : Math.sin(b.ph * Math.PI * 2 + 1) * .01 * (b.wk || 0), tn = turnPose ? 1 : 1 - .55 * Math.sin((b.tn || 0) / .16 * Math.PI), fl = Math.sin(b.a * (b.fly ? 12 : 1.9)), wa = b.fly ? .34 : .045, br = 1 - (b.fly ? .28 : .05) * (fl + 1) / 2;
    ctx.translate(b.x + b.dir * q.dx, b.y + Math.sin(b.ph * Math.PI * 2) * 2.5 * (b.wk || 0)); ctx.scale(-b.dir * S * tn, S); ctx.rotate(turnPose ? (turnPose === 'turn_back' ? -.04 * Math.sin(clamp((U - .22) / .46, 0, 1) * Math.PI) : .03) : q.lean + st); ctx.translate(-FOOT[0], -FOOT[1]);
    if (turnPose) {
      const whip = turnPose === 'turn_back' ? Math.sin(clamp((U - .22) / .30, 0, 1) * Math.PI) : 0;
      part(turnPose, 0, FOOT, 1 + .05 * whip, 1 - .03 * whip);
      ctx.filter = 'none';
      if (turnPose === 'turn_front') glow(420, 465, b.phase > 1 ? 190 : 120, '#ffd860', b.phase > 1 ? .85 : .55);
      ctx.restore(); return;
    }
    const LJ = IMG.dkl || {}, wk = b.wk || 0, up = b.fly ? 1 : 0, paw = b.mv === 'claw' && /wind|act|rest/.test(b.st);
    b.lf ||= {}; const leg = n => { const J = LJ[n]; if (!J) return; const [H, K, F] = J, s = step(b.ph, LEG[n]), t = up ? [n[4] === 'n' ? 46 : 34, -40 + 12 * Math.sin(b.a * 5 + LEG[n] * 6)] : [s[0] * wk, s[1] * wk]; let sp = 14;
      if (up && b.mv === 'soar' && b.n >= 4) { t[0] = n[5] === 'f' ? -90 : 10; t[1] = -34; } if (n === 'leg_nf' && paw) { sp = 30; if (b.st === 'wind') { const e = ease(U); t[0] = -135 * e; t[1] = -215 * e; } else if (b.st === 'act') { const e = Math.min(1, U / .3); t[0] = -135 - 45 * Math.sin(e * Math.PI / 2); t[1] = -215 + 245 * e * e; } else { const e = clamp(1 - U * 2.2, 0, 1); t[0] = -170 * e; t[1] = 26 * e - 30 * Math.sin(Math.min(1, U * 2.2) * Math.PI) ; } }
      const L = b.lf[n] ||= [0, 0, b.a], k = 1 - Math.exp(-sp * clamp(b.a - L[2], 0, .05)); L[2] = b.a; L[0] += (t[0] - L[0]) * k; L[1] += (t[1] - L[1]) * k;
      // 身體前傾時，腳仍留在地上
      const c0 = Math.cos(-(q.lean + st)), s0 = Math.sin(-(q.lean + st)), fx0 = F[0] + L[0] - FOOT[0] + (up ? 0 : q.dx / S * .8), fy0 = F[1] + L[1] - FOOT[1], T0 = up ? [F[0] + L[0], F[1] + L[1]] : [FOOT[0] + fx0 * c0 - fy0 * s0, FOOT[1] + fx0 * s0 + fy0 * c0];
      const l1 = Math.hypot(K[0] - H[0], K[1] - H[1]), l2 = Math.hypot(F[0] - K[0], F[1] - K[1]), vx = T0[0] - H[0], vy = T0[1] - H[1], d = clamp(Math.hypot(vx, vy), Math.abs(l1 - l2) + 4, l1 + l2 - .5), sg = Math.sign((K[0] - H[0]) * (F[1] - H[1]) - (K[1] - H[1]) * (F[0] - H[0])) || 1, th = Math.atan2(vy, vx) - sg * Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), kx = H[0] + l1 * Math.cos(th), ky = H[1] + l1 * Math.sin(th), ft = Math.atan2(vy, vx), r1 = th - Math.atan2(K[1] - H[1], K[0] - H[0]), r2 = Math.atan2(H[1] + d * Math.sin(ft) - ky, H[0] + d * Math.cos(ft) - kx) - Math.atan2(F[1] - K[1], F[0] - K[0]);
      ctx.save(); ctx.translate(kx - K[0], ky - K[1]); part(n + '_l', r2, K); ctx.restore(); part(n + '_u', r1, H); };
    part('wing_far', -q.wing * .8 - wa * fl, WF, 1, br); leg('leg_ff'); leg('leg_fh'); part('body', 0, [0, 0], 1, 1 + (b.fly ? 0 : Math.sin(b.a * 2.1) * .004)); leg('leg_nh'); leg('leg_nf'); part(q.open && IMG.dk_head_open ? 'head_open' : 'head', q.head, NECK); part('wing_near', -q.wing - wa * fl, WN, 1, br);
    ctx.filter = 'none'; const g = b.phase > 1 || b.st === 'rest' || b.st === 'stagger'; glow(CRES[0], CRES[1], g ? 190 : 110, '#ffd860', g ? .85 : .45 + .15 * Math.sin(b.a * 4)); if (/wind|act/.test(b.st) && /breath|soar|moonfall/.test(b.mv)) { ctx.restore(); const [x, y] = onHead(b, MOUTH); glow(x, y, 110, '#ffb03a', .9); return; } ctx.restore();
  }
  return { make, upd, draw, zones };
}
