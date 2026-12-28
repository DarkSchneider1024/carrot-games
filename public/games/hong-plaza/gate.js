// 鐵門：門柱固定踩在地上，兩扇門以門柱為軸往裡推開（o：0 關、1 全開）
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
// 每一步推進開關門：解鎖後人走近才開，開到能過才放行
export function stepGates({ R, P, flags, Snd }, dt) {
  for (const d of R.doors) if (d.gate || d.up) { const ok = !d.need || flags[d.need], near = Math.abs(P.x - d.x) < (d.up ? 190 : 430) && Math.abs(P.y - d.y) < 330, to = ok && near ? 1 : d.up ? 0 : d.o; if (to > d.o && !d.snd) { d.snd = 1; Snd.fx('gate'); } if (to < d.o) d.snd = 0; d.o += Math.max(-dt / .7, Math.min(dt / .9, to - d.o)); }
  const now = new Set(R.S.filter(s => s[4]?.startsWith('bar:')));
  for (const s of now) if (!R.bars.some(b => b.s === s)) { R.bars.push({ s, o: 1 }); }
  for (const b of R.bars) { const shut = now.has(b.s); if (!shut && !b.snd) { b.snd = 1; Snd.fx('gate'); } b.o += shut ? Math.max(-dt / .28, -b.o) : Math.min(dt / .9, 1 - b.o); }
}
