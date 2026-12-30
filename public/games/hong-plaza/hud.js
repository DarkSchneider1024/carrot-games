// 介面：斜切金框血條、赤月能量環、招式鍵帽、標題字。單機與 PK 共用
export const SANS = '"HongSans","Noto Sans TC",sans-serif', SERIF = '"HongTitle","Noto Serif TC",serif';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const GOLD = (c, y0, y1) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#fff3cf'); g.addColorStop(.42, '#d9a95a'); g.addColorStop(.55, '#8a5a26'); g.addColorStop(1, '#f0cf8c'); return g; };
// 字級下限：畫布縮到手機大小後，實際至少還有 11px；大螢幕維持 16
let MIN = 16; const fit = () => { const h = document.getElementById('stage')?.clientHeight || 720; MIN = Math.min(21, Math.max(16, 11 * 720 / h)); }; fit(); addEventListener('resize', fit); addEventListener('orientationchange', () => setTimeout(fit, 300));
export const size = z => Math.max(MIN, z);
export function drawText(c, s, x, y, { z = 16, w = 500, col = '#f7ecea', align = 'left', serif, sp = 0, line = 0 } = {}) { z = size(z); c.font = `${w} ${z}px ${serif ? SERIF : SANS}`; c.textAlign = align; if ('letterSpacing' in c) c.letterSpacing = sp + 'px'; if (line) { c.lineJoin = 'round'; c.strokeStyle = 'rgba(12,2,6,.85)'; c.lineWidth = line; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); if ('letterSpacing' in c) c.letterSpacing = '0px'; }
export function title(c, s, x, y, z, sub) {                                 // 大標題：金屬漸層＋紅色光暈＋兩側細線
  c.save(); c.shadowColor = '#ff1c40'; c.shadowBlur = z * .5; const g = c.createLinearGradient(0, y - z * .85, 0, y + z * .12); g.addColorStop(0, '#fff'); g.addColorStop(.45, '#ffe1d6'); g.addColorStop(.62, '#ffb9ae'); g.addColorStop(1, '#fff0e4'); drawText(c, s, x, y, { z, w: 900, col: '#1a0308', align: 'center', serif: 1, sp: z * .1, line: Math.max(5, z * .13) }); c.shadowBlur = 0; drawText(c, s, x, y, { z, w: 900, col: g, align: 'center', serif: 1, sp: z * .1 });
  if (sub) { rule(c, x, y + z * .42, z * 5.2); drawText(c, sub, x, y + z * .42 + 34, { z: 21, w: 700, col: '#fff3ee', align: 'center', sp: 2, line: 5 }); } c.restore();
}
export function rule(c, x, y, w) { const g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, '#e3b56a00'); g.addColorStop(.5, '#f3d08c'); g.addColorStop(1, '#e3b56a00'); c.fillStyle = g; c.fillRect(x - w, y - .75, w * 2, 1.5); gem(c, x, y, 6); }
export function gem(c, x, y, r, col = '#e8274a') { c.save(); c.translate(x, y); c.rotate(Math.PI / 4); c.fillStyle = GOLD(c, -r, r); c.fillRect(-r, -r, r * 2, r * 2); c.fillStyle = col; c.fillRect(-r * .6, -r * .6, r * 1.2, r * 1.2); c.fillStyle = '#ffffffa0'; c.fillRect(-r * .6, -r * .6, r * .5, r * .5); c.restore(); }
// 斜切長條；flip＝右側玩家（往左延伸）
function shape(c, x, y, w, h, k) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + w - k, y); c.lineTo(x + w, y + h / 2); c.lineTo(x + w - k, y + h); c.lineTo(x + k * .7, y + h); c.closePath(); }
export function bar(c, x, y, w, h, v, trail, cols, flip, ticks = 0) {
  c.save(); c.translate(x, y); if (flip) { c.translate(w, 0); c.scale(-1, 1); } const k = h * .62;
  c.shadowColor = '#000'; c.shadowBlur = 8; shape(c, -3, -3, w + 6, h + 6, k + 2); c.fillStyle = GOLD(c, -3, h + 3); c.fill(); c.shadowBlur = 0;
  shape(c, -1, -1, w + 2, h + 2, k + .5); c.fillStyle = '#14060b'; c.fill(); c.save(); shape(c, 0, 0, w, h, k); c.clip();
  if (trail > v) { c.fillStyle = '#ffe2b0'; c.fillRect(0, 0, w * clamp(trail), h); }
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, cols[0]); g.addColorStop(.48, cols[1]); g.addColorStop(.52, cols[2]); g.addColorStop(1, cols[1]); c.fillStyle = g; c.fillRect(0, 0, w * clamp(v), h);
  c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(0, h * .12, w * clamp(v), Math.max(1, h * .16)); if (v > .01 && v < .995) { c.fillStyle = '#fff'; c.fillRect(w * clamp(v) - 2, 0, 2, h); }
  c.fillStyle = 'rgba(10,2,5,.55)'; for (let i = 1; i < ticks; i++) c.fillRect(w * i / ticks - .75, 0, 1.5, h); c.restore(); c.restore();
}
const RED = ['#ff8d8f', '#e21f45', '#a80f30'], LOW = ['#ffd27a', '#f07a1d', '#b84a0c'], BLUE = ['#a4d0ff', '#2f7bea', '#1b50ad'], AMB = ['#ffe9ab', '#eda93b', '#b06d17'], FULL = ['#ffffff', '#ff6b86', '#ff2c56'];
export function medal(c, x, y, r, img, en, t, flip, blue) {                 // 頭像：金環＋外圈能量弧，集滿變紅月
  const full = en >= 100; c.save(); if (full) { c.shadowColor = '#ff2f55'; c.shadowBlur = 18 + Math.sin(t * 5) * 6; } c.beginPath(); c.arc(x, y, r + 8, 0, 7); c.fillStyle = '#16060c'; c.fill(); c.shadowBlur = 0;
  c.lineWidth = 5; c.lineCap = 'butt'; c.strokeStyle = '#4b2430'; c.beginPath(); c.arc(x, y, r + 5, 0, 7); c.stroke(); const s = -Math.PI / 2; c.strokeStyle = full ? '#ff4668' : '#efb04a'; c.beginPath(); c.arc(x, y, r + 5, s, s + Math.PI * 2 * clamp(en / 100) * (flip ? -1 : 1), !!flip); c.stroke();
  c.lineWidth = 1.5; c.strokeStyle = GOLD(c, y - r, y + r); for (const q of [r + 8.5, r + 1.5]) { c.beginPath(); c.arc(x, y, q, 0, 7); c.stroke(); }
  c.beginPath(); c.arc(x, y, r, 0, 7); c.clip(); const g = c.createRadialGradient(x, y - r * .3, 2, x, y, r * 1.2); g.addColorStop(0, blue ? '#4a78c8' : '#d23a52'); g.addColorStop(1, blue ? '#0b1530' : '#2a0510'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  if (img) { c.translate(x, y); if (!!flip !== !!img.l) c.scale(-1, 1); const w = r * img.z; c.drawImage(img.i, -w * img.ox, -w * img.i.height / img.i.width * img.oy, w, w * img.i.height / img.i.width); } c.restore();
}
export function keycap(c, x, y, k, name, on) { c.save(); c.globalAlpha *= on ? 1 : .6; c.font = `700 ${size(15)}px ${SANS}`; const w = Math.max(24, c.measureText(k).width + 14); c.beginPath(); c.roundRect(x, y, w, 24, 5); const g = c.createLinearGradient(0, y, 0, y + 24); g.addColorStop(0, '#4a1c2a'); g.addColorStop(1, '#1b080f'); c.fillStyle = g; c.fill(); c.strokeStyle = '#d9ab64'; c.lineWidth = 1.2; c.stroke(); drawText(c, k, x + w / 2, y + 17, { z: 15, w: 700, align: 'center', col: '#ffe9c6' }); drawText(c, name, x + w + 7, y + 17, { z: 16, w: 700, line: 4 }); const m = c.measureText(name).width; c.restore(); return x + w + 7 + m + 18; }
export function hint(c, x, y, s) { c.font = `500 ${size(20)}px ${SANS}`; const w = c.measureText(s).width / 2 + 90, g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, '#12040900'); g.addColorStop(.22, '#120409d8'); g.addColorStop(.78, '#120409d8'); g.addColorStop(1, '#12040900'); c.fillStyle = g; c.fillRect(x - w, y - 25, w * 2, 38); const l = c.createLinearGradient(x - w, 0, x + w, 0); l.addColorStop(0, '#d9ab6400'); l.addColorStop(.5, '#d9ab64'); l.addColorStop(1, '#d9ab6400'); c.fillStyle = l; c.fillRect(x - w, y - 25, w * 2, 1); c.fillRect(x - w, y + 12, w * 2, 1); drawText(c, s, x, y, { z: 20, align: 'center', col: '#fff3ee', sp: .5 }); }
export function vitals(c, o) {                                             // 頭像＋血條＋能量；o.flip＝靠右
  const { x, y, w, flip, blue } = o, r = o.r || 38, cx = flip ? x + w - r - 10 : x + r + 10, bw = w - r * 2 - 30, bx = flip ? x : x + r * 2 + 30; const v = o.hp / o.max;
  bar(c, bx, y + 22, bw, 20, v, o.trail, v < .3 ? LOW : blue ? BLUE : RED, flip); bar(c, flip ? bx + bw * .34 : bx, y + 52, bw * .66, 9, o.en / 100, 0, o.en >= 100 ? FULL : AMB, flip, 5); medal(c, cx, y + 42, r, o.img, o.en, o.t, flip, blue);
  const tx = flip ? x + w - r * 2 - 32 : bx + 2; drawText(c, o.name, tx, y + 13, { z: 18, w: 700, align: flip ? 'right' : 'left', line: 4, sp: 1 }); if (o.num) drawText(c, `${Math.ceil(o.hp)} / ${o.max}`, bx + bw - 4, y + 13, { z: 17, w: 700, align: 'right', col: '#ffe9dc', line: 4 });
}
export function bossBar(c, x, y, w, name, v, trail, poise, broken) { drawText(c, name, x, y - 13, { z: 23, w: 900, serif: 1, align: 'center', line: 3, sp: 5, col: '#ffeadb' }); bar(c, x - w / 2, y, w / 2, 14, v, trail, RED, true); bar(c, x, y, w / 2, 14, v, trail, RED, false); gem(c, x, y + 7, 10); const p = w * .36 * clamp(poise), g = broken ? '#fff' : '#efb04a'; c.fillStyle = '#14060bcc'; c.fillRect(x - w * .18, y + 22, w * .36, 4); c.fillStyle = g; c.fillRect(x - p / 2, y + 22, p, 4); }
