// 功夫紅的大招「百烈虎拳波」：衝上去超級連打，收拳聚氣，最後推掌打出一頭火焰猛虎
// 和 blades.js 一樣只看招式時間 t；故事模式、PK、示範站共用
const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), out3 = u => 1 - Math.pow(1 - u, 3), rnd = (a, b) => a + Math.random() * (b - a), frac = v => v - Math.floor(v), H = n => frac(Math.sin(n * 91.7) * 4371.3);
export const RUSH = [.32, 1.72], FIRE = 2.16, V = 1500, REACH = 215;
const W = 560, END = 3.35; let S = null;
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; };
function bake(IMG) {
  const a = IMG.o_kungfu, t = IMG.o_kungfu_tiger; if (S || !a?.width || !t?.width) return S; const k = a.width / 2048;
  const glow = (c0, c1) => cv(256, 256, c => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, c0); g.addColorStop(.35, c1); g.addColorStop(1, 'rgba(255,40,10,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
  S = { arm: cv(549, 136, c => { c.translate(0, 136); c.rotate(-Math.PI / 2); c.drawImage(a, 976 * k, 958 * k, 136 * k, 549 * k, 0, 0, 136, 549); }), halo: glow('rgba(255,220,130,.9)', 'rgba(255,90,20,.45)'), hot: glow('rgba(255,255,240,1)', 'rgba(255,190,70,.8)'), tiger: t, th: W * t.height / t.width,
    dash: cv(256, 24, c => { const g = c.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, 'rgba(255,70,10,0)'); g.addColorStop(.75, 'rgba(255,150,40,.7)'); g.addColorStop(1, 'rgba(255,250,220,1)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 12); c.lineTo(246, 3); c.lineTo(256, 12); c.lineTo(246, 21); c.fill(); }) };
  return S;
}
export const tigerMake = (o, floor) => ({ tiger: 1, x: o.x, y: o.y, dir: o.dir, floor, cue: 0, set: new Set(), T: END });
// 虎頭目前衝到哪裡（世界座標）；還沒打出去是 null
export const tigerFront = (U, t) => t < FIRE || U.fx === undefined ? null : U.fx + U.dir * (70 + (t - FIRE) * V);
export function tigerStep(U, t, Snd) {
  while (U.cue < 15 && t >= RUSH[0] + U.cue * .094) { Snd.fx(U.cue % 2 ? 'hit' : 'swingL', U.x); U.cue++; }
  if (U.cue === 15 && t > 1.76) { U.cue++; Snd.fx('charge', U.x, .8); } if (U.cue === 16 && t >= FIRE) { U.cue++; U.fx = U.x; U.fy = U.y; Snd.fx('big'); Snd.tone(210, 46, .8, .34, 'sawtooth'); Snd.tone(150, 60, .9, .22, 'square', .05); Snd.hiss(900, 180, .8, .3); }
}
const put = (c, im, x, y, w, h, r, a) => { if (a <= 0) return; c.save(); c.translate(x, y); c.rotate(r); c.globalAlpha = Math.min(1, a); c.drawImage(im, -w / 2, -h / 2, w, h); c.restore(); };
export function tigerDraw(c, IMG, U, t, q) {
  if (!bake(IMG)) return; const D = U.dir, rush = clamp((t - .12) / .3) * (1 - clamp((t - RUSH[1]) / .15)), pull = clamp((t - 1.74) / .36), fired = t >= FIRE; c.save(); c.translate(U.x, U.y); c.scale(D, 1);
  if (!q) { c.globalCompositeOperation = 'lighter'; put(c, S.halo, 0, -100, 420 + 30 * Math.sin(t * 40), 460, 0, .5 * rush + (fired ? 0 : .8 * pull)); c.restore(); return; }
  if (rush > 0) {      // 百烈：拳影一把一把打出去，每道拳影帶火光
    const N = 11; for (let i = 0; i < N; i++) { const n = Math.floor(t * 13 + i / N), u = frac(t * 13 + i / N), s = n * 17 + i, r = (H(s) - .5) * .72, e = out3(clamp(u / .45)), L = 60 + 62 * e, a = (1 - u) * .62 * rush, x = 14 + 26 * e, y = -128 + (H(s + 5) - .5) * 34, cs = Math.cos(r), sn = Math.sin(r); c.globalCompositeOperation = 'source-over'; put(c, S.arm, x + cs * L * .5, y + sn * L * .5, L, L * .25, r, a); c.globalCompositeOperation = 'lighter'; put(c, S.dash, x + cs * (L + 6), y + sn * (L + 6), 96, 17, r, a * 1.3); if (i % 3 === 0) put(c, S.hot, x + cs * (L + 30 + 40 * H(s + 9)), y + sn * (L + 34), 34 + 74 * u, 34 + 74 * u, 0, a * 1.1); }
  }
  c.globalCompositeOperation = 'lighter';
  if (pull > 0 && !fired) { const R = 26 + 62 * pull; for (let i = 0; i < 16; i++) { const u = frac(t * 2.6 + i / 16), a = i * 2.4 + u * 1.6, d = 210 * (1 - u) + 14; put(c, S.dash, 34 + Math.cos(a) * d, -104 + Math.sin(a) * d * .8, 62 * (1 - u) + 14, 11, a + Math.PI, u * pull); } put(c, S.halo, 38, -104, R * 4.4, R * 4.4, 0, pull); put(c, S.hot, 38, -104, R * 1.9, R * 1.9, 0, pull); }
  c.restore(); if (!fired) return;
  const u = t - FIRE, X = tigerFront(U, t), Y = U.fy - 128, fade = 1 - clamp((t - (END - .35)) / .35), g = .45 + .55 * out3(clamp(u / .16)), z = g * (1 + Math.sin(t * 46) * .018); c.save(); c.translate(X, Y); c.scale(D, 1); c.globalCompositeOperation = 'lighter';
  put(c, S.halo, 0, 0, W * 1.5 * z, S.th * 1.7 * z, 0, .75 * fade); for (let i = 0; i < 9; i++) { const v = frac(t * 3 + i / 9); put(c, S.dash, -W * (.3 + .8 * v), (H(i + 3) - .5) * S.th * .9 + Math.sin(t * 20 + i) * 6, 240 * (1 - v) + 60, 26 * (1 - v) + 5, 0, (1 - v) * .8 * fade); }
  c.globalCompositeOperation = 'source-over'; put(c, S.tiger, -W * .16, 0, W * z, S.th * z * (1 + Math.sin(t * 31) * .02), Math.sin(t * 22) * .012, fade); c.globalCompositeOperation = 'lighter'; put(c, S.tiger, -W * .16, 0, W * z * 1.02, S.th * z * 1.02, 0, (.16 + .14 * Math.sin(t * 55)) * fade); c.restore();
  const k = clamp(u / .5); if (k < 1) { c.save(); c.translate(U.fx + D * 70, Y + 20); c.globalCompositeOperation = 'lighter'; put(c, S.hot, 0, 0, 300 * (1 - k * .4), 300 * (1 - k * .4), 0, .8 * (1 - k * 2.8)); c.strokeStyle = `rgba(255,190,90,${.75 * (1 - k)})`; c.lineWidth = 7 * (1 - k); c.beginPath(); c.ellipse(0, 0, 40 + 150 * out3(k), 60 + 250 * out3(k), 0, 0, TAU); c.stroke(); c.restore(); }
  c.save(); c.globalCompositeOperation = 'lighter'; const d = Math.abs(X - U.fx); for (let i = 0; i < 16; i++) { const p = i * 95 + 60; if (p > d) break; const age = (d - p) / V; put(c, S.halo, U.fx + D * p, U.floor - 12, 130, 90 * (1 - age * 1.6) + 10, 0, (1 - age * 1.7) * .8 * fade); } c.restore();      // 地上一路燒過去
}
