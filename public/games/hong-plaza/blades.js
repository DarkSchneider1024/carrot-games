// 羽毛禮服紅的大招「羽化萬劍」：裙上的羽毛飛起、在身後排成扇形，一片片化成劍，再成群飛向敵人
// 劍就是倒地圖上那一把（art/outfit/fd_sword.webp）。畫面只看招式時間 t，暫停、慢動作、PK、示範站都照同一份
const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, u) => a + (b - a) * u, rnd = (a, b) => a + Math.random() * (b - a), out3 = u => 1 - Math.pow(1 - u, 3), smooth = u => u * u * (3 - 2 * u);
const RING = [[150, 13], [214, 17], [280, 21], [346, 25]], STREAM = 150, V = 2700, GO = 1.45, TURN = 1.2;
let S = null;
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; };
function bake(IMG) {      // 光暈先畫進圖裡，出招時只貼圖，手機才跑得動
  if (S || !IMG.o_feather_sword?.width || !IMG.o_feather_plume?.width) return S; const w = IMG.o_feather_sword, p = IMG.o_feather_plume, L = 270, H = L * w.height / w.width;
  S = { sword: cv(L + 60, H + 60 | 0, c => { c.shadowColor = '#ffe9b0'; c.shadowBlur = 14; c.drawImage(w, 30, 30, L, H); c.shadowBlur = 5; c.shadowColor = '#fff'; c.drawImage(w, 30, 30, L, H); }), sw: L + 60, sh: H + 60 | 0, ax: 30 + L * .5, ay: 30 + H * .445, L,
    plume: cv(150, 126, c => { c.shadowColor = '#ffe3a0'; c.shadowBlur = 12; c.drawImage(p, 19, 17, 112, 92); }),
    beam: cv(256, 32, c => { for (const [h, a] of [[16, .3], [7, .55], [2.5, 1]]) { const g = c.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, 'rgba(255,214,120,0)'); g.addColorStop(.8, `rgba(255,232,170,${a})`); g.addColorStop(1, `rgba(255,255,246,${a})`); c.fillStyle = g; c.beginPath(); c.moveTo(0, 16); c.lineTo(248, 16 - h); c.lineTo(256, 16); c.lineTo(248, 16 + h); c.fill(); } }),
    halo: cv(256, 256, c => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,240,200,.9)'); g.addColorStop(.45, 'rgba(210,190,255,.35)'); g.addColorStop(1, 'rgba(150,130,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); }),
    star: cv(128, 128, c => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,250,1)'); g.addColorStop(.25, 'rgba(255,232,170,.75)'); g.addColorStop(1, 'rgba(255,200,90,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); c.globalCompositeOperation = 'lighter'; c.fillStyle = '#fffbe6'; for (const r of [0, Math.PI / 2]) { c.save(); c.translate(64, 64); c.rotate(r); c.beginPath(); c.moveTo(-62, 0); c.lineTo(0, -4); c.lineTo(62, 0); c.lineTo(0, 4); c.fill(); c.restore(); } }) };
  // 集氣球：取羽光彈前端的光球，邊緣淡掉
  const b = IMG.o_feather_shot; if (b?.width) S.orb = cv(256, 256, c => { c.drawImage(b, 416, 34, 266, 266, 0, 0, 256, 256); c.globalCompositeOperation = 'destination-in'; const g = c.createRadialGradient(128, 128, 60, 128, 128, 126); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
  return S;
}
// o＝出招的人、floor＝地面高度
export function bladesMake(o, floor) {
  const U = { x: o.x, y: o.y, dir: o.dir, floor, b: [], n: 0, cue: 0 }; let id = 0;
  RING.forEach(([R, n], k) => { for (let i = 0; i < n; i++) { const u = (i + (k % 2) * .5) / (n - .5), a = -Math.PI * (1.04 - 1.08 * u); U.b.push({ i: id++, k, a, px: Math.cos(a) * R, py: Math.sin(a) * R * .9 - 96, L: 104 + k * 9, sx: rnd(-62, 62), sy: -rnd(18, 104), t0: rnd(.02, .34), sp: rnd(-7, 7), sw: rnd(-1.4, 1.4), tc: .66 + (U.dir > 0 ? u : 1 - u) * .42 + k * .03, tl: GO + k * .17 + rnd(0, .24) }); } });
  for (let i = 0; i < STREAM; i++) U.b.push({ i: id++, st: 1, z: rnd(.62, 1.12), ox: -rnd(560, 900), oy: -rnd(60, 520), L: rnd(96, 138), tl: GO + .12 + .95 * i / STREAM + rnd(0, .05), sp: rnd(-5, 5) });
  return U;
}
function aim(U, b, T) {      // 出發那一刻才挑目標：一半對準敵人，其餘插在前方地上，或一路飛出畫面
  const s = b.st ? { x: U.x + U.dir * b.ox, y: U.y + b.oy } : { x: U.x + b.px, y: U.y + b.py }, D = U.dir, k = b.i * 7 % 10; let m = T.length && k < 5 ? T[b.i * 3 % T.length] : null, x, y, fl; if (m && (m.x - U.x) * D > 0 && (m.x - s.x) * D < 60) m = null;
  if (m) { x = m.x + rnd(-.5, .5) * m.w; y = m.y - rnd(.1, .95) * m.h; fl = 0; } else if (k % 2) { x = s.x + D * rnd(1300, 1700); y = Math.min(U.floor - 20, s.y + rnd(20, 330)); fl = 2; } else { x = Math.max(U.x * D + 170, s.x * D + 90) * D + D * rnd(0, 820); y = U.floor + rnd(-3, 5); fl = 1; } const dx = x - s.x, dy = y - s.y, d = Math.hypot(dx, dy) || 1; Object.assign(b, { s, x, y, fl, d, r: Math.atan2(dy, dx), far: fl ? d : d + 130, on: 1, hue: rnd(0, 6) });
}
const put = (c, im, x, y, w, h, r, a) => { c.save(); c.translate(x, y); c.rotate(r); c.globalAlpha = a; c.drawImage(im, -w / 2, -h / 2, w, h); c.restore(); };
const plume = (c, x, y, w, r, a) => put(c, S.plume, x, y, w, w * .84, r, a);
const turn = (a, b, u) => a + (((b - a) % TAU + TAU * 1.5) % TAU - Math.PI) * u;
// 每格先呼叫一次：到時間的劍出發，並放音效
export function bladesStep(U, t, T, Snd) {
  for (const b of U.b) if (!b.on && t >= b.tl) aim(U, b, T);
  while (U.cue < 20 && t >= (U.cue < 6 ? .66 + U.cue * .08 : GO + (U.cue - 6) * .08)) { if (U.cue < 6) Snd.tone(900 + U.cue * 190, 1500 + U.cue * 260, .22, .07, 'triangle'); else Snd.fx(U.cue % 3 ? 'swing' : 'swingH', U.x); U.cue++; }
}
// q＝0 人的後面（還在排陣的羽毛和劍）、1 人的前面（飛出去的劍）
// 大招收招後，還在飛的劍要飛完：回傳這一格該畫的時間，0＝沒東西可畫
export function bladesTime(o, dt) { const U = o.bl; if (!U) return 0; U.t = o.act === 'ult' ? o.at : (U.t || 9) + dt; if (U.t > (U.T || 4)) { o.bl = null; return 0; } return U.t; }
export function bladesDraw(c, IMG, U, t, q) {      // 同一種圖一次畫完（先拖光、再劍、再羽毛、最後閃光），少切換混色模式
  if (!U || !bake(IMG)) return; const X = U.x, Y = U.y, D = U.dir, m0 = c.getTransform(), A = [], B = [], F = [], K = [];
  const x0 = -m0.e / m0.a - 90, x1 = x0 + c.canvas.width / m0.a + 180, see = x => x > x0 && x < x1;
  if (!q) { const g = smooth(clamp((t - .3) / .6)) * (1 - clamp((t - 1.75) / .5)); if (g > 0) { c.save(); c.globalCompositeOperation = 'lighter'; put(c, S.halo, X, Y - 120, 760, 660, 0, .55 * g); c.restore(); } }
  for (const b of U.b) {
    if (!b.on) {
      if (q || b.st || t < b.t0) continue; const u = clamp((t - b.t0) / .58), e = out3(u), w = Math.sin(u * Math.PI) * 70 * b.sw, bob = Math.sin(t * 5 + b.i) * 3 * e, x = X + mix(b.sx, b.px, e) + w, y = Y + mix(b.sy, b.py, e) - Math.abs(w) * .3 + bob, k = clamp((t - b.tc) / .16), r = t < TURN ? b.a : turn(b.a, Math.atan2(90 - b.py * .25, D * 520), smooth(clamp((t - TURN) / .2)));
      if (!see(x)) continue; if (k < 1) F.push([x, y, 40 + 14 * e, b.a + Math.PI * .78 + b.sp * (1 - e), (1 - k) * clamp((t - b.t0) * 8)]); if (k > 0) B.push([x, y, r, b.L * (.35 + .65 * out3(k)), k]); if (k > 0 && k < 1) K.push([x, y, 76, 0, Math.sin(k * Math.PI)]); continue;
    }
    if (!q) continue; const z = b.z || 1, L = b.L * z, age = t - b.tl, m = Math.min(b.far, V * age * (.55 + Math.min(.45, age * 2.2))), done = m >= b.far, cs = Math.cos(b.r), sn = Math.sin(b.r); if (done && b.te === undefined) b.te = t; const after = done ? t - b.te : 0;
    if (!done) { const x = b.s.x + cs * m, y = b.s.y + sn * m, tr = Math.min(m, 250 * z); if (see(x) || see(x - cs * tr)) { A.push([x - cs * tr * .5, y - sn * tr * .5, tr, 24 * z, b.r]); B.push([x, y, b.r, L, 1]); } }
    else if (b.fl === 2) continue; else if (b.fl) { const a = 1 - clamp((after - .28) / .2); if (a > 0 && see(b.x)) B.push([b.x - cs * L * .36, b.y - sn * L * .36, b.r + Math.sin(after * 60) * .05 * Math.max(0, 1 - after * 6), L, a]); }
    if (b.fl === 2 || !see(b.x)) continue; const h = b.fl ? done ? after : -1 : m > b.d ? (m - b.d) / V + after : -1;      // 命中的閃光，接著散回羽毛
    if (b.i % (b.fl ? 3 : 5) === 0 && h >= 0 && h < .2) K.push([b.x, b.y, (b.fl ? 90 : 64) + 200 * h, b.hue, (1 - h / .2) * (b.fl ? .55 : .42)]);
    const f = b.fl ? h - .3 : h; if (b.i % 2 === 0 && f > 0 && f < .9) F.push([b.x + Math.sin(f * 5 + b.hue) * 34, b.y - (b.fl ? 40 : 0) - 70 * f + (b.fl ? 0 : 60 * f * f), 34, b.hue + b.sp * f * .6, 1 - f / .9]);
  }
  c.save(); const at = (x, y, r, sy = 1) => { const cs = Math.cos(r), sn = Math.sin(r); c.setTransform(m0.a * cs, m0.d * sn, -m0.a * sn * sy, m0.d * cs * sy, m0.a * x + m0.e, m0.d * y + m0.f); };
  if (A.length) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .8; for (const [x, y, w, h, r] of A) { at(x, y, r); c.drawImage(S.beam, -w / 2, -h / 2, w, h); } c.globalCompositeOperation = 'source-over'; }
  for (const [x, y, r, L, a] of B) { const k = L / S.L; at(x, y, r, Math.cos(r) < 0 ? -1 : 1); c.globalAlpha = a; c.drawImage(S.sword, -S.ax * k, -S.ay * k, S.sw * k, S.sh * k); }
  for (const [x, y, w, r, a] of F) { at(x, y, r); c.globalAlpha = a; c.drawImage(S.plume, -w / 2, -w * .42, w, w * .84); }
  if (K.length) { c.globalCompositeOperation = 'lighter'; for (const [x, y, w, r, a] of K) { at(x, y, r); c.globalAlpha = a; c.drawImage(S.star, -w / 2, -w / 2, w, w); } }
  c.restore();
}
// ───── 集氣砲：按住越久，手上的羽光彈越大；三段大小 ─────
export const LV = [0, .4, .95], chLv = t => t >= LV[2] ? 2 : t >= LV[1] ? 1 : 0;
export const CH = [{ s: .5, d: 10, z: 28, y: 112 }, { s: 1.05, d: 18, z: 52, y: 114 }, { s: 2, d: 32, z: 104, y: 122 }];
const R0 = t => t < LV[1] ? mix(20, 36, t / LV[1]) : t < LV[2] ? mix(50, 66, (t - LV[1]) / (LV[2] - LV[1])) : 100;
export function chargeDraw(c, IMG, x, y, dir, t, T) {      // t＝蓄了幾秒、T＝遊戲時間
  if (!bake(IMG) || !S.orb) return; const lv = chLv(t), R = (R0(t) + Math.max(0, .16 - (t - LV[lv])) * (lv ? 160 : 0)) * (1 + Math.sin(T * 34) * .035), cx = x + dir * Math.max(0, R - 34) * .8; c.save(); c.globalCompositeOperation = 'lighter'; put(c, S.halo, cx, y, R * 4, R * 4, 0, .5 + .15 * lv); const fl = lv ? Math.max(0, 1 - (t - LV[lv]) / .22) : 0; if (fl) put(c, S.star, cx, y, R * 3.4, R * 3.4, 0, fl * .7); c.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 6 + lv * 5; i++) { const u = (T * 1.5 + i * .381) % 1, a = i * 2.4 + T * .7, q = (R + 120) * (1 - u) + R * .4; plume(c, cx + Math.cos(a + u * 1.8) * q, y + Math.sin(a + u * 1.8) * q * .8, 20 + 7 * lv, a + u * 7, Math.sin(u * Math.PI) * .95); }
  put(c, S.orb, cx, y, R * 2.3, R * 2.3, T * 5 * dir, 1); if (lv === 2 && T * 16 % 2 < 1) { c.globalCompositeOperation = 'lighter'; put(c, S.orb, cx, y, R * 2.3, R * 2.3, -T * 5, .55); } c.restore();
}
