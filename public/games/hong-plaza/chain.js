// 連段演出：右側大連段數字、評語、總傷害，和打中敵人跳出來的傷害數字。座標用 1280×720 的畫面座標
import { SERIF, SANS } from './hud.js?v=80';
import { isTouch } from './device.js?v=80';
const { min, max, exp, sin, cos, PI, random, floor, round } = Math, rnd = (a, b) => a + random() * (b - a), clamp = (v, a = 0, b = 1) => min(b, max(a, v));
const RANK = [[60, '無雙', ['#fff', '#ffd0ff', '#ff3d8b', '#7a0f5a']], [35, '狂暴', ['#fff6d8', '#ffb347', '#ff3b2e', '#8c0a1c']], [18, '猛烈', ['#fffdf0', '#ffe08a', '#ff9a2e', '#a8420c']], [8, '漂亮', ['#ffffff', '#ffe9c0', '#f2b65a', '#8a5a1e']], [0, '', ['#ffffff', '#fff3e6', '#e8c9b0', '#6d4a3c']]];
export function createChain(o = {}) {
  let n = 0, dmg = 0, show = 0, life = 0, pop = 0, rk = -1, rp = 0, fin = 0, T = 0, sh = 0, kx = 960, ky = 460, V = 1; const N = [], Q = [], R = [];
  const tick = (x, y, d, big) => { n++; const v = max(1, round(d * 10 * rnd(.85, 1.2))); dmg += v; life = 2.4; pop = 1; sh = max(sh, big ? 1 : .45); const s = big ? 1.5 : 1; if (N.length > 34) N.shift(); if (V) N.push({ x: x + rnd(-70, 70) * s, y: y + rnd(-60, 40) * s, vx: rnd(-90, 90), vy: rnd(-330, -190), s: String(v), z: (big ? 58 : 38) + min(30, d), t: 0, T: rnd(.6, .85), a: rnd(-.1, .1), big });
    const r = RANK.findIndex(q => n >= q[0]); if (r !== rk) { if (rk > r && RANK[r][1]) { rp = 1; for (let i = 0; i < 26; i++) R.push({ a: rnd(-.5, .5) + (random() < .5 ? PI : 0), v: rnd(200, 900), t: 0, T: rnd(.3, .6), w: rnd(2, 6) }); } rk = r; } };
  return {
    // 大招的一記重擊拆成很多小段，總傷害不變
    hit(x, y, d, ult, num = 1) { d = min(d, 260); x *= 1.5; y = max(y * 1.5, 200); V = num; if (fin) { fin = 0; n = 0; dmg = show = 0; rk = -1; } kx = x; ky = y; const k = ult ? d >= 40 ? 22 : d >= 4.5 ? ult > 1 ? 7 : d >= 7 ? 10 : 2 : 2 : d >= 24 ? 2 : 1; for (let i = 0; i < k; i++) Q.push({ t: i * (k > 10 ? .026 : .03), x, y, d: d / k, big: ult && (i === k - 1 || d < 7 && i === 0) }); },
    word(x, y, s) { N.push({ x: x * 1.5, y: max(210, y * 1.5), vx: 0, vy: -90, s, z: 84, t: 0, T: 1, a: -.06, w: 1 }); },
    ko() { if (fin) return; for (const q of Q) q.t *= .3; if (n + Q.length) for (let i = 0; i < 18; i++) Q.push({ t: i * .024, x: kx, y: ky, d: rnd(2.4, 4.2), big: i % 4 === 0 }); fin = .001; life = 3; pop = 1.6; sh = 1.6; },
    step(dt) { T += dt; for (let i = Q.length; i--;) if ((Q[i].t -= dt) <= 0) { const q = Q.splice(i, 1)[0]; tick(q.x, q.y, q.d, q.big); } show += (dmg - show) * (1 - exp(-dt * 14)); life = max(0, life - dt); if (!life && !Q.length) { fin = 0; n = 0; dmg = show = 0; rk = -1; } pop = max(0, pop - dt * 6.5); rp = max(0, rp - dt * 1.6); sh = max(0, sh - dt * 4); if (fin) fin += dt;
      for (const p of N) { p.t += dt; p.vy += 620 * dt; p.x += p.vx * dt; p.y += p.vy * dt * (p.w ? .35 : 1); } for (let i = N.length; i--;) if (N[i].t > N[i].T) N.splice(i, 1); for (const p of R) p.t += dt; for (let i = R.length; i--;) if (R[i].t > R[i].T) R.splice(i, 1); },
    // 斷了：換房間、重來
    reset() { n = dmg = show = life = pop = rp = fin = sh = 0; rk = -1; N.length = Q.length = R.length = 0; },
    draw(c) {
      if (!N.length && n < 3) return; const LOW = isTouch(); c.save(); c.scale(2 / 3, 2 / 3); c.lineJoin = 'round'; c.textBaseline = 'alphabetic';
      for (const p of N) { const u = p.t / p.T, k = p.t < .09 ? 1.9 - p.t * 10 : 1; c.save(); c.globalAlpha = clamp((1 - u) * 3); c.translate(p.x, p.y); c.rotate(p.a); c.scale(k, k); c.font = `900 ${p.w ? 'normal' : 'italic'} ${p.z}px ${SERIF}`; c.font = `${p.w ? '' : 'italic '}900 ${p.z}px ${SERIF}`; c.textAlign = 'center'; c.lineWidth = p.z * .2; c.strokeStyle = 'rgba(30,4,10,.92)'; c.strokeText(p.s, 0, 0); const g = c.createLinearGradient(0, -p.z * .8, 0, 0); g.addColorStop(0, '#fff'); g.addColorStop(1, p.big ? '#ff5a3c' : p.w ? '#ffd45a' : '#ffc46a'); c.fillStyle = g; c.fillText(p.s, 0, 0); c.restore(); }
      if (n >= 3) { const [, w, col] = RANK[max(0, rk)], al = clamp(life * 2) * (fin ? clamp((2.6 - fin) * 2) : 1), X = 1790, Y = LOW ? 350 : 420, S = 1 + pop * pop * .5 + (rk < 2 ? .14 : rk < 3 ? .07 : 0); c.save(); c.globalAlpha = al; c.translate(X + rnd(-6, 6) * sh, Y + rnd(-6, 6) * sh);
        c.save(); c.transform(1, 0, -.28, 1, 0, 0); const g0 = c.createLinearGradient(-470, 0, 130, 0); g0.addColorStop(0, '#0000'); g0.addColorStop(.35, 'rgba(18,2,8,.62)'); g0.addColorStop(1, 'rgba(18,2,8,.82)'); c.fillStyle = g0; c.beginPath(); c.moveTo(-430, -52); c.lineTo(200, -104); c.lineTo(200, 34); c.lineTo(-400, 26); c.fill(); c.fillStyle = col[2]; c.fillRect(-400, 27, 600 * clamp(life / 2.4), 5); c.restore();
        c.globalCompositeOperation = 'lighter'; for (const p of R) { const u = p.t / p.T, d = p.v * p.t; c.globalAlpha = al * (1 - u); c.strokeStyle = col[1]; c.lineWidth = p.w; c.beginPath(); c.moveTo(-150 + cos(p.a) * d, -40 + sin(p.a) * d); c.lineTo(-150 + cos(p.a) * (d + 90), -40 + sin(p.a) * (d + 90)); c.stroke(); } c.globalCompositeOperation = 'source-over'; c.globalAlpha = al;
        c.save(); c.translate(-136, 0); c.scale(S, S); c.transform(1, 0, -.16, 1, 0, 0); const t = String(n), z = 168; c.font = `900 ${z}px ${SERIF}`; c.textAlign = 'right'; c.shadowColor = col[2]; c.shadowBlur = LOW ? 0 : 26 + pop * 40; c.lineWidth = 20; c.strokeStyle = '#1c0408'; c.strokeText(t, 0, 0); c.shadowBlur = 0; c.lineWidth = 7; c.strokeStyle = col[3]; c.strokeText(t, 0, 0); const g = c.createLinearGradient(0, -z * .78, 0, 6); g.addColorStop(0, col[0]); g.addColorStop(.42, col[1]); g.addColorStop(.55, col[2]); g.addColorStop(1, col[0]); c.fillStyle = g; c.fillText(t, 0, 0); if (pop > .3) { c.globalAlpha = al * pop * .8; c.fillStyle = '#fff'; c.fillText(t, 0, 0); c.globalAlpha = al; } c.restore();
        c.textAlign = 'left'; const lab = (s, x, y, q, f, fill) => { c.font = f; c.lineWidth = q; c.strokeStyle = 'rgba(24,3,8,.95)'; c.strokeText(s, x, y); c.fillStyle = fill; c.fillText(s, x, y); }; lab('連段', -96, -6, 10, `900 62px ${SERIF}`, '#fff3e2'); lab('HITS', -92, -72, 6, `italic 700 28px ${SANS}`, col[1]);
        c.textAlign = 'right'; lab('總傷害 ' + round(show).toLocaleString(), LOW ? -150 : 28, 74, 7, `700 30px ${SANS}`, '#ffe2c4'); if (w) { const q = 1 + rp * rp * .4; c.save(); c.translate(44, -112); c.scale(q, q); c.rotate(-.05); lab(w, 0, 0, 12, `900 64px ${SERIF}`, col[2]); c.lineWidth = 2; c.strokeStyle = col[0]; c.strokeText(w, 0, 0); c.restore(); } c.restore(); }
      c.restore();
    },
    get n() { return n; }
  };
}
