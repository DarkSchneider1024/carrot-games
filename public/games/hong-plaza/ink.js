// 手繪墨線打擊特效：每秒 12 格一格一格跳，黑墨、奶油白、緋紅、金四色
const INK = '#0e0709', CREAM = '#f6ecd2', RED = '#e0182d', GOLD = '#eab749', T = Math.PI * 2;
const rng = s => () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const clamp = v => Math.min(1, Math.max(0, v)), P = (p, a, r) => [p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r];
function poly(c, q, col, line, w) { c.beginPath(); q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); if (line) { c.lineJoin = 'round'; c.strokeStyle = line; c.lineWidth = w; c.stroke(); } if (col) { c.fillStyle = col; c.fill(); } }
function blob(c, q, col) { const n = q.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; c.beginPath(); let s = m(q[n - 1], q[0]); c.moveTo(...s); for (let i = 0; i < n; i++) c.quadraticCurveTo(...q[i], ...m(q[i], q[(i + 1) % n])); c.closePath(); c.fillStyle = col; c.fill(); }
function ribbon(c, p, w, col) { const l = [], r = []; p.forEach((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / d * w[i], (b[0] - a[0]) / d * w[i]]; l.push([q[0] + n[0], q[1] + n[1]]); r.unshift([q[0] - n[0], q[1] - n[1]]); }); poly(c, [...l, ...r], col); }
const arc = (c, p, r, a0, a1, off, wm, n, jit, R, col) => { const q = [], w = []; for (let i = 0; i <= n; i++) { const u = i / n; q.push(P(p, a0 + (a1 - a0) * u, r + off + (R() - .5) * jit)); w.push(Math.pow(Math.max(0, Math.sin(u * Math.PI)), .65) * (.32 + .85 * u) * wm); } ribbon(c, q, w, col); };
const KIND = {
  splat(c, p, s, st, g, r0, rj) {                                        // 潑墨
    const q = st / 12, br = st < 2 ? 0 : clamp((q - 1 / 12) / .22), gr = st === 0 ? .56 : 1.06;
    if (st < 2) blob(c, Array.from({ length: 16 }, (_, i) => P(p, i / 16 * T + (r0() - .5) * .24, s * gr * (i % 2 ? .48 + r0() * .28 : .92 + r0() * .48) * (.93 + rj() * .14))), INK);
    else for (let h = 0; h < 8; h++) { const a = h / 8 * T + r0() * .55, d = s * (.2 + br * (.55 + r0() * .55)), z = [p[0] + Math.cos(a) * d, p[1] + Math.sin(a) * d + br * br * s * .35], r = s * (.28 + r0() * .18) * Math.max(.05, 1 - br * .88); blob(c, Array.from({ length: 6 }, (_, k) => P(z, k / 6 * T + r0() * .4, r * (.65 + rj() * .65))), INK); }
    const fl = st === 0 ? .42 : .72 + (1 - Math.pow(1 - g, 2.3)) * 1.25; c.fillStyle = INK;
    for (let i = 0; i < 22; i++) { const a = r0() * T, d = s * (.65 + r0() * 1.25) * fl, r = s * (.04 + Math.pow(r0(), 1.8) * .13) * (1 - br * .62); c.beginPath(); c.ellipse(p[0] + Math.cos(a) * d, p[1] + Math.sin(a) * d + g * g * s * .45, r * (1.15 + r0()), r * .72, a, 0, T); c.fill(); }
  },
  hit(c, p, s, st, g, r0, rj) {                                          // 星形爆點＋緋紅尖刺＋金環
    const f = Math.min(4, g * 5 | 0), star = [.74, 1.08, .92, .58, .28][f], sp = [.85, 1.32, 1.42, 1.16, .78][f], rr = [.44, .74, .96, 1.14, 1.28][f] * s, rw = [.095, .11, .08, .048, .025][f] * s, iw = Math.max(2, s * (.048 - f * .005)), off = f > 1 ? (f - 1) * s * .16 : 0;
    for (let i = 0; i < 9; i++) { const a = i / 9 * T + (r0() - .5) * .35, l = s * sp * (.72 + r0() * .55), b = s * .18 + off, h = (.09 + r0() * .08) * (1 - f * .14), m = b + (l - b) * .52; poly(c, [P(p, a, l), P(p, a + h * .5, m), P(p, a + h, b), P(p, a - h, b), P(p, a - h * .5, m)], RED, INK, iw * 1.15); }
    const n = f < 2 ? 2 : 3, span = T / n - (f < 2 ? .22 : .45 + f * .22); for (let k = 0; k < n; k++) { const a = k / n * T + r0() * .8 + f * .14, q = [], w = [], v = []; for (let j = 0; j < 11; j++) { const u = j / 10, z = Math.max(0, Math.sin(u * Math.PI)); q.push(P(p, a + span * u, rr * (.95 + rj() * .1))); w.push(z * rw); v.push(z * rw + iw * .45 * Math.sqrt(z)); } ribbon(c, q, v, INK); ribbon(c, q, w, GOLD); }
    const m = f === 4 ? 8 : 20; poly(c, Array.from({ length: m }, (_, i) => P(p, i / m * T + (rj() - .5) * .08, s * star * (i % 2 ? .2 + r0() * .16 : .68 + r0() * .42))), '#fff8e6', INK, iw * 1.45);
  },
  debris(c, p, s, st, g, r0) {                                           // 花瓣與碎片
    const q = st / 12, z = s / 105, fade = g > .75 ? (1 - g) / .25 : 1, drag = (1 - Math.exp(-2.1 * q)) / 2.1, pal = [RED, '#a80e20', CREAM, '#221519'];
    for (let i = 0; i < 14; i++) { const a = -Math.PI * .92 + r0() * Math.PI * 1.12, v = 260 + r0() * 580, x = p[0] + Math.cos(a) * v * drag * z, y = p[1] + ((Math.sin(a) * v - 140) * drag + 760 * q * q) * z, r = (10 + r0() * 20) * z * (.35 + .65 * fade), k = pal[r0() * 4 | 0], fy = .28 + .72 * Math.abs(Math.cos(r0() * T + q * 8)); c.save(); c.translate(x, y); c.rotate(r0() * T + (r0() - .5) * 14 * q); c.scale(1, fy); if (r0() < .45) { c.beginPath(); c.moveTo(-r, 0); c.quadraticCurveTo(-r * .1, -r * .8, r, 0); c.quadraticCurveTo(r * .15, r * .7, -r, 0); c.closePath(); c.strokeStyle = INK; c.lineWidth = Math.max(1.4, r * .24); c.lineJoin = 'round'; c.stroke(); c.fillStyle = k; c.fill(); } else poly(c, [[-.9 * r, -.15 * r], [.2 * r, -.58 * r], [1.05 * r, .08 * r], [-.1 * r, .52 * r]], k, INK, Math.max(1.4, r * .24)); c.restore(); }
  },
  arc(c, p, r, st, g, r0, rj, f) {                                       // 毛筆弧線（踢擊、揮擊軌跡）
    const da = f.a1 - f.a0, hd = Math.min(1, Math.pow(Math.max(.02, (g + .12) * 2.1), .52)), tl = Math.pow(Math.max(0, (g - .14) / .86), 1.35), a = f.a0 + da * tl, b = f.a0 + da * hd, fd = g > .72 ? (1 - g) / .28 : 1, w = Math.max(3.5, r * .1) * (.45 + .55 * fd); if (Math.abs(b - a) < .02) return; c.globalAlpha *= fd;
    for (let i = 0; i < 6; i++) { const o = (r0() - .5) * w * 1.9, u = tl * .8 + r0() * .2; arc(c, p, r, f.a0 + da * u, f.a0 + da * Math.min(hd, u + .3), o, w * .12, 8, 1.5, rj, i % 3 ? INK : f.col || RED); }
    arc(c, p, r, a, b, -w * .04, w * 1.32, 24, 2, rj, INK); arc(c, p, r, a, b, 0, w, 24, 1.4, rj, f.col || RED); arc(c, p, r, a + (b - a) * .22, b, w * .16, w * .42, 18, .8, rj, '#fff9e8');
  },
  dust(c, p, s, st, g, r0) { for (const k of [0, 1]) { const R = rng(9 + s | 0); c.fillStyle = k ? '#e9dcc4' : '#1a0f14'; for (let i = 0; i < 9; i++) { const d = i % 2 ? 1 : -1, a = R(), r = s * (.07 + a * .12) * (1 - g * g) + (k ? 0 : 2); if (r > 1) { c.beginPath(); c.arc(p[0] + d * s * (.12 + a * .75 + g * (.7 + a * .6)), p[1] - s * (.04 + R() * .2 + g * .22), r, 0, T); c.fill(); } } } },
};
export function ink(c, f) { const g = f.t / f.T; if (g < 0 || g >= 1) return; const st = f.t * 12 | 0, q = Math.min(.999, st / 12 / f.T); c.save(); KIND[f.ink](c, [f.x, f.y], f.s, st, q, rng(f.sd), rng(f.sd ^ (st + 1) * 0x9e3779b1), f); c.restore(); }
export function lines(c, x, y, g, sd, W, H) {                             // 集中線
  const R = rng(sd + (g * 6 | 0) * 77), out = Math.hypot(W, H); c.save(); c.globalAlpha = g > .7 ? (1 - g) / .3 : 1;
  for (let i = 0; i < 72; i++) { const a = (i + R() * .88) / 72 * T, r = 190 + R() * 110 + g * 20, w = .0035 + Math.pow(R(), 2.15) * .028; poly(c, [P([x, y], a, r), P([x, y], a - w, out), P([x, y], a + w, out)], R() < .2 ? INK : CREAM); } c.restore();
}
export function freeze(cv) {                                              // K.O. 定格：黑、奶油白、紅三色
  const w = 960, h = 540, o = document.createElement('canvas'); o.width = w; o.height = h; const g = o.getContext('2d', { willReadFrequently: true }); g.drawImage(cv, 0, 0, w, h); const d = g.getImageData(0, 0, w, h), a = d.data;
  for (let i = 0; i < a.length; i += 4) { const r = a[i], n = a[i + 1], b = a[i + 2]; if (r - Math.max(n, b) > 41) { a[i] = 209; a[i + 1] = 18; a[i + 2] = 33; } else { const k = clamp(((r * .3 + n * .59 + b * .11) / 255 - .27) / .04); a[i] = 13 + 234 * k; a[i + 1] = 5 + 230 * k; a[i + 2] = 10 + 199 * k; } } g.putImageData(d, 0, 0); return o;
}
export function slam(c, s, x, y, z, t, drawFont) {                        // 砸下來的大字
  const k = 1 + 1.4 * Math.pow(1 - clamp(t / .13), 3); c.save(); c.translate(x, y); c.rotate(-.035); c.scale(k, k); c.font = `900 ${z}px ${drawFont}`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = z * .16;
  for (const [o, col, fill] of [[z * .07, '#be0e22', '#be0e22'], [0, '#120a0c', '#fff3d6']]) { c.strokeStyle = col; c.strokeText(s, o, z * .36 + o); c.fillStyle = fill; c.fillText(s, o, z * .36 + o); } c.restore();
}
