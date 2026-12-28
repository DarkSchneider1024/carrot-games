// 後牆上的鐵門（鐘樓那種按上進去的）：門柱固定踩在地上，兩扇門以門柱為軸往裡推開（o：0 關、1 全開）
const POST = 56, MID = 143, TOP = 0;                 // p_gate.webp（286×340）：左柱 0～56、左扇 56～143、右扇 143～230、右柱 230～286
const ease = u => u * u * (3 - 2 * u);
export function drawGate(ctx, i, x, y, h, o, glow) {
  if (!i) return; const k = h / i.height, W = i.width, a = ease(Math.max(0, Math.min(1, o))) * 1.36, c = Math.cos(a), s = Math.sin(a), L = MID - POST;
  if (o > 0) glow(x, y - h * .4, h * .62, '#ff8a6a', .34 * s);
  ctx.save(); ctx.translate(x - W * k / 2, y - h); ctx.scale(k, k);
  const n = 22, w = L / n;                             // 一扇切成直條：離門軸越遠，越往裡、越矮
  if (o > 0) ctx.filter = `brightness(${1 - .3 * s})`;
  for (let j = n - 1; j >= 0; j--) {
    const u = (j + .5) / n, q = 1 - .15 * s * u, lift = 9 * s * u, H = i.height - TOP;
    ctx.drawImage(i, POST + j * w, TOP, w, H, POST + j * w * c, TOP + H * (1 - q) - lift, w * c + .7, H * q);
    ctx.drawImage(i, W - POST - (j + 1) * w, TOP, w, H, W - POST - (j + 1) * w * c - .7 * (o > 0), TOP + H * (1 - q) - lift, w * c + .7, H * q);
  }
  ctx.filter = 'none'; ctx.drawImage(i, 0, 0, POST, i.height, 0, 0, POST, i.height); ctx.drawImage(i, W - POST, 0, POST, i.height, W - POST, 0, POST, i.height); ctx.restore();
}
// 2.5D 的門：石拱斜斜立在通道上（遠柱在人後面、近柱在人前面），一片厚門以遠柱為軸轉開，貼到後牆
// m：1＝人從左邊來、-1＝人從右邊來（遠柱永遠在人這一側，關著時整片門就擋在眼前）；part：0 人後面、1 人前面
const SPAN = .42, TILT = .125, THICK = .085, B = 420; let K = null;
const cnv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
function warp(c, im, sx, sw, x0, y0, x1, y1, h0, h1, n = 40) { for (let j = 0; j < n; j++) { const u = j / n, v = (j + 1) / n, h = h0 + (h1 - h0) * (u + v) / 2, x = x0 + (x1 - x0) * u, w = (x1 - x0) / n; c.drawImage(im, sx + sw * u, 0, sw / n, im.height, w < 0 ? x + w - .4 : x - .4, y0 + (y1 - y0) * (u + v) / 2 - h, Math.abs(w) + .8, h); } }
function bake(IMG) {
  const F = IMG.p_arch, D = IMG.p_leaf; if (K || !F?.width || !D?.width) return K; const W = B * SPAN, S = B * TILT, T = B * THICK, pad = 30, half = q => {
    const c = cnv(W + T + pad * 2, B * 1.1 + S + pad), g = c.getContext('2d'), y = B * 1.04 + pad / 2, f = cnv(W + 4, c.height), e = f.getContext('2d'), X = q ? W / 2 : 0;
    warp(e, F, F.width / 2 * q, F.width / 2, X, y + S * q / 2, X + W / 2, y + S * (q + 1) / 2, B * (.95 + .05 * q), B * (1 + .05 * q));
    const d = cnv(f.width, f.height), k = d.getContext('2d'); k.drawImage(f, 0, 0); k.globalCompositeOperation = 'source-atop'; k.fillStyle = 'rgba(12,5,14,.62)'; k.fillRect(0, 0, d.width, d.height);
    for (let i = Math.round(T); i > 0; i--) g.drawImage(d, pad + i, -i * .12); g.drawImage(f, pad, 0); return c; };
  const dk = cnv(D.width, D.height), q = dk.getContext('2d'); q.drawImage(D, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(10,4,12,.78)'; q.fillRect(0, 0, dk.width, dk.height);
  return K = { dark: dk, far: half(0), near: half(1), leaf: D, W, S, T, pad, y: B * 1.04 + pad / 2 };
}
export function drawDoor(ctx, IMG, x, y, h, o, glow, m, part, t = 0) {
  if (!bake(IMG)) return; const k = h / B, a = ease(Math.max(0, Math.min(1, o))) * 1.5, c = Math.cos(a), s = Math.sin(a), { W, S, T, pad } = K; ctx.save(); ctx.translate(x, y); ctx.scale(k * m, k); ctx.translate(-W / 2, -S / 2);
  if (!part) {
    ctx.fillStyle = 'rgba(0,0,0,.38)'; ctx.beginPath(); ctx.moveTo(-6, 2); ctx.lineTo(W + 2, S + 4); ctx.lineTo(W + T + 26, S + 2); ctx.lineTo(T + 22, -2); ctx.fill();
    const hx = W * .17 + T * .5, hy = S * .17 - 2, vx = W * .68 * c + B * .4 * s, vy = S * .68 * c, H = B * .8;
    const th = 9 * c; if (th > 1) { warp(ctx, K.dark, 0, K.dark.width, hx + th, hy, hx + vx + th, hy + vy, H, H * (1 + .06 * c), 12); }
    warp(ctx, K.leaf, 0, K.leaf.width, hx, hy, hx + vx, hy + vy, H, H * (1 + .06 * c), 30); if (s > .02) { ctx.globalAlpha *= .45 * s; warp(ctx, K.dark, 0, K.dark.width, hx, hy, hx + vx, hy + vy, H, H * (1 + .06 * c), 30); ctx.globalAlpha = 1; }
    if (o < 1) glow(hx + vx * .5, hy + vy * .5 - H * .5, B * .3, '#ff2040', (.3 + .1 * Math.sin(t * 4)) * (1 - o)); ctx.drawImage(K.far, -pad, -K.y);
  } else ctx.drawImage(K.near, -pad, -K.y);
  ctx.restore();
}
// 每一步推進開關門：解鎖後人走近才開，開到能過才放行
export function stepGates({ R, P, flags, Snd }, dt) {
  for (const d of R.doors) if (d.gate || d.up) { const ok = !d.need || flags[d.need], near = Math.abs(P.x - d.x) < (d.up ? 190 : 430) && Math.abs(P.y - d.y) < 330, to = ok && near ? 1 : d.up ? 0 : d.o; if (to > d.o && !d.snd) { d.snd = 1; Snd.fx('gate'); } if (to < d.o) d.snd = 0; d.o += Math.max(-dt / .7, Math.min(dt / .9, to - d.o)); }
  const now = new Set(R.S.filter(s => s[4]?.startsWith('bar:')));
  for (const s of now) if (!R.bars.some(b => b.s === s)) { R.bars.push({ s, o: 1 }); }
  for (const b of R.bars) { const shut = now.has(b.s); if (shut || !b.m) { const dx = P.x - b.s[0] - 30; if (shut && Math.abs(dx) > 20 || !b.m) b.m = dx > 0 ? -1 : 1; } if (!shut && !b.snd) { b.snd = 1; Snd.fx('gate'); } b.o += shut ? Math.max(-dt / .28, -b.o) : Math.min(dt / .9, 1 - b.o); }
}
