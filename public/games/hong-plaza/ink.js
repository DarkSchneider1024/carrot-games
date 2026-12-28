// 打擊特效：柔光紅白，和遊戲本身的光爆同一種畫風（2026-12-27 使用者：粗黑邊漫畫星爆全面取消）
const T = Math.PI * 2, clamp = v => Math.min(1, Math.max(0, v));
const KIND = {
  arc(c, f, g) {                                                         // 踢擊、揮擊的光弧：中間寬、兩端尖
    const da = f.a1 - f.a0, b = f.a0 + da * Math.min(1, Math.pow(g * 2.1 + .1, .55)), a = f.a0 + da * Math.pow(clamp((g - .14) / .86), 1.35); if (Math.abs(b - a) < .03) return;
    const cut = (w, col) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i <= 24; i++) { const u = i / 24, q = a + (b - a) * u, r = f.s + Math.sin(u * Math.PI) * w; c.lineTo(Math.cos(q) * r, Math.sin(q) * r); } for (let i = 24; i >= 0; i--) { const u = i / 24, q = a + (b - a) * u, r = f.s - Math.sin(u * Math.PI) * w; c.lineTo(Math.cos(q) * r, Math.sin(q) * r); } c.fill(); };
    const w = Math.max(5, f.s * .1); c.globalAlpha = g > .6 ? (1 - g) / .4 : 1; c.shadowColor = f.col || '#ff1f3d'; c.shadowBlur = 26; cut(w, f.col || '#ff2846'); c.shadowBlur = 0; cut(w * .5, '#fff1ea');
  },
  dust(c, f, g) { for (let i = 0; i < 10; i++) { const d = i % 2 ? 1 : -1, k = (i * 37 % 10) / 10, x = d * f.s * (.15 + k * .7 + g * .6), y = -f.s * (.05 + g * .2 * (1 + k)), r = f.s * (.14 + k * .14) * (.7 + g * .6), h = c.createRadialGradient(x, y, 0, x, y, r); h.addColorStop(0, 'rgba(190,150,165,.34)'); h.addColorStop(1, 'rgba(190,150,165,0)'); c.globalAlpha = 1 - g; c.fillStyle = h; c.beginPath(); c.arc(x, y, r, 0, T); c.fill(); } },
};
export function ink(c, f) { const g = f.t / f.T; if (g < 0 || g >= 1) return; c.save(); c.translate(f.x, f.y); KIND[f.ink](c, f, g); c.restore(); }
export function slam(c, s, x, y, z, t, drawFont) {                        // 砸下來的大字
  const k = 1 + 1.4 * Math.pow(1 - clamp(t / .13), 3); c.save(); c.translate(x, y); c.scale(k, k); c.font = `900 ${z}px ${drawFont}`; c.textAlign = 'center'; c.shadowColor = '#e0182d'; c.shadowBlur = z * .4; c.fillStyle = '#fff3e6'; c.fillText(s, 0, z * .36); c.fillText(s, 0, z * .36); c.restore();
}
