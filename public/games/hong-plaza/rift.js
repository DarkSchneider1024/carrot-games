// 學院服紅的大招「赤月斷界」回到遊戲後的演出：整個畫面沿 X 字被斬開錯位，裂縫裡是血月；
// 巨大月牙連掃、敵人腳下噴火柱，最後四塊合攏重擊。接在影片（media/crescent.mp4）的十字定格後面。
// U.t 由遊戲步進推動；故事模式與 PK 共用
const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), out3 = u => 1 - Math.pow(1 - u, 3), H = n => { const v = Math.sin(n * 91.7) * 4371.3; return v - Math.floor(v); };
export const CUTS = [.06, .2, .34, .48, .62], SLAM = 1.02, LEN = 1.6;
const A1 = -.62, A2 = .74, ANG = [[-.35, .3], [2.7, -.25], [.42, .1], [3.5, .2], [-.1, .05]];        // X 的兩條斬線角度；五道月牙的方向
let S = null, buf = null;
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f?.(c.getContext('2d')); return c; };
function bake(IMG) {
  if (S || !IMG.rift_moon?.width) return S;
  // 月牙：外圓減內圓，由暗紅到白熱一層層疊
  const moon = cv(900, 900, c => { const lay = (r, dx, r2, col, blur) => { const l = cv(900, 900, e => { e.fillStyle = col; e.beginPath(); e.arc(450, 450, r, 0, TAU); e.fill(); e.globalCompositeOperation = 'destination-out'; e.fillStyle = '#000'; e.beginPath(); e.arc(450 - dx, 450, r2, 0, TAU); e.fill(); }); c.save(); c.globalCompositeOperation = 'lighter'; if (blur) { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.globalAlpha = .1; c.drawImage(l, Math.cos(a) * blur, Math.sin(a) * blur); } } c.globalAlpha = 1; c.drawImage(l, 0, 0); c.restore(); };
    lay(424, 92, 418, 'rgba(120,0,14,.7)', 16); lay(414, 66, 404, 'rgba(235,18,40,.85)', 9); lay(410, 40, 399, 'rgba(255,90,80,.9)', 5); lay(408, 17, 401, 'rgba(255,255,245,1)', 2); });
  const glow = cv(256, 256, c => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,235,220,1)'); g.addColorStop(.25, 'rgba(255,70,60,.75)'); g.addColorStop(1, 'rgba(200,0,20,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
  return S = { cres: moon, glow };
}
export const riftMake = (x, y, dir, tg) => ({ t: 0, n: 0, x, y, dir, tg: tg.slice(0, 5), hit: 0 });
// 推進時間；回傳這一步要結算的事件：1～5 月牙、'slam' 合攏重擊
export function riftStep(U, dt, Snd) { U.t += dt; const e = []; while (U.n < CUTS.length && U.t >= CUTS[U.n]) { e.push(++U.n); Snd.fx(U.n % 2 ? 'swingL' : 'swing'); Snd.hiss(2600, 700, .22, .22); } if (!U.hit && U.t >= SLAM) { U.hit = 1; e.push('slam'); Snd.fx('big'); Snd.tone(190, 34, 1, .4, 'sawtooth'); Snd.hiss(700, 120, .9, .32); } return e; }
// 世界座標：q=0 火柱（人的後面）、q=1 月牙（最前面）
export function riftDraw(c, IMG, U, q) {
  if (!bake(IMG)) return; const t = U.t; c.save(); c.globalCompositeOperation = 'lighter';
  if (!q) { const F = IMG.rift_fire; if (F?.width) U.tg.forEach((g, i) => { const u = t - .5 - i * .05; if (u <= 0 || u > 1.05) return; const up = out3(clamp(u / .22)), fd = 1 - clamp((u - .62) / .4), h = Math.max(330, g.h * 1.75) * up, w = h / up * F.width / F.height * (1 + .06 * Math.sin(t * 40 + i)) * (.55 + .45 * up); c.globalAlpha = .55 * fd; c.drawImage(S.glow, g.x - w, g.y - h * .9, w * 2, h * 1.2); c.globalCompositeOperation = 'source-over'; c.globalAlpha = (IMG.fx_rsky ? .78 : .95) * fd; c.save(); c.translate(g.x, 0); if (Math.floor(t * 14 + i) % 2) c.scale(-1, 1); c.drawImage(F, -w / 2, g.y - h + 14, w, h); c.restore(); c.globalCompositeOperation = 'lighter'; }); c.restore(); return; }
  CUTS.forEach((s, i) => { const u = (t - s) / (IMG.fx_rcres ? .44 : .34); if (u <= 0 || u >= 1) return; const [a, y] = ANG[i], e = out3(u), z = 560 + 420 * e, d = 60 + 330 * e, r = U.dir > 0 ? a : Math.PI - a; c.save(); c.translate(U.x + Math.cos(r) * d, U.y - 130 + Math.sin(r) * d * .6 + y * 80); c.rotate(r); c.scale(1, U.dir * (i % 2 ? -1 : 1) * .82); c.globalAlpha = u < .55 ? 1 : (1 - u) / .45; if (IMG.fx_rcres) { c.globalCompositeOperation = 'source-over'; const k = z * 1.08; c.drawImage(IMG.fx_rcres, -k * .56, -k / 2, k, k); } else c.drawImage(S.cres, -z / 2, -z / 2, z, z); c.restore(); });
  if (U.hit) { const u = clamp((t - SLAM) / .4); if (u < 1 && IMG.fx_rburst) { const v = clamp((t - SLAM) / .56); U.tg.forEach((g, i) => pic(c, IMG.fx_rburst, g.x, g.y - g.h * .5, (i ? 380 : 620) * (.55 + .85 * out3(v)), .3 * v + i, (1 - v) * 1.8)); } else if (u < 1) for (const g of U.tg) { const z = 260 + 620 * out3(u); c.globalAlpha = (1 - u) * .85; c.drawImage(S.glow, g.x - z / 2, g.y - g.h * .5 - z / 2, z, z); } }
  c.restore();
}
// 錯開的距離：影片一結束就是裂開的，撐住，最後啪地合攏
const gap = t => t < .1 ? 30 + 46 * out3(t / .1) : t < SLAM - .12 ? 76 + 16 * (t - .1) : t < SLAM ? 90 * (1 - Math.pow((t - SLAM + .12) / .12, 2)) : 0;
// 手繪圖：中心 (x, y)、寬 w、高倍率 q、轉角 a
const pic = (c, i, x, y, w, a, al, q = 1, ox = .5) => { if (!i?.width || al <= 0) return; const h = w * i.height / i.width; c.save(); c.globalCompositeOperation = 'source-over'; c.globalAlpha = Math.min(1, al); c.translate(x, y); c.rotate(a); c.scale(1, q); c.drawImage(i, -w * ox, -h / 2, w, h); c.restore(); };
const ray = (c, a, L) => c.lineTo(Math.cos(a) * L, Math.sin(a) * L);
// 碎裂的斬線：沿線每隔一段左右偏一點，兩側用同一組亂數所以合攏時對得起來；back＝從外往中心走
const jag = (c, a, back) => { const N = 26, cs = Math.cos(a), sn = Math.sin(a); for (let j = 0; j <= N; j++) { const i = back ? N - j : j, L = i ? 22 + i * 62 + 40 * H(i + a * 9) : 0, w = i ? (H(i * 3 + a * 17) - .5) * (10 + Math.min(26, i * 2.4)) : 0; c.lineTo(cs * L - sn * w, sn * L + cs * w); } };
// 畫面後製（在介面之前呼叫）：把剛畫好的遊戲畫面切成四塊移開；cx,cy 是裂縫中心（畫面座標）
export function riftPost(ctx, IMG, U, cx, cy, VW, VH, DPR) {
  if (!bake(IMG)) return; const t = U.t, d = gap(t), C = ctx.canvas; cx = clamp(cx, VW * .3, VW * .7); cy = clamp(cy, VH * .35, VH * .62); ctx.save(); ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (d > .5) {
    if (!buf || buf.width !== C.width || buf.height !== C.height) buf = cv(C.width, C.height); const b = buf.getContext('2d'); b.globalCompositeOperation = 'copy'; b.drawImage(C, 0, 0);
    const M = IMG.fx_rsky || IMG.rift_moon, z = Math.max(VW / M.width, VH / M.height) * (1.06 + .05 * t); ctx.drawImage(M, (VW - M.width * z) / 2, (VH - M.height * z) / 2 - 10, M.width * z, M.height * z);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = IMG.fx_rsky ? .22 : .5; ctx.drawImage(S.glow, cx - 520, cy - 380, 1040, 760); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    const R = [A1, A2, Math.PI + A1, Math.PI + A2], L = 2200, sh = U.t < .7 ? Math.sin(t * 70) * 3 : 0;
    for (let i = 0; i < 4; i++) {
      const a = R[i], n = R[(i + 1) % 4] + (i === 3 ? TAU : 0), m = (a + n) / 2, sin = Math.max(.35, Math.sin((n - a) / 2)), o = d / sin * .5, ox = Math.cos(m) * o + sh, oy = Math.sin(m) * o; ctx.save(); ctx.translate(cx + ox, cy + oy);
      const na = R[(i + 1) % 4]; ctx.beginPath(); jag(ctx, a); ray(ctx, m, L * 1.6); jag(ctx, na, 1); ctx.closePath(); ctx.save(); ctx.clip(); ctx.drawImage(buf, -cx, -cy, VW, VH); ctx.fillStyle = 'rgba(40,0,8,.07)'; ctx.fillRect(-L, -L, L * 2, L * 2); ctx.restore();
      for (const [w, col] of IMG.fx_rslash ? [[13, 'rgba(24,0,6,.75)'], [6, 'rgba(255,40,56,.8)'], [2.2, 'rgba(255,236,226,.95)']] : [[20, 'rgba(150,0,18,.4)'], [10, 'rgba(255,30,50,.75)'], [3.5, 'rgba(255,235,225,.98)']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.beginPath(); jag(ctx, a, 1); jag(ctx, na); ctx.stroke(); }
      ctx.restore();
    }
    // 斬痕：剛裂開時最亮，之後像餘燼一樣在裂縫裡閃；第二道晚一點點
    if (IMG.fx_rslash) [A1, A2].forEach((a, i) => { const v = clamp((t - i * .05) / .09), al = v * (t < .3 ? 1 : .38 + .16 * Math.sin(t * 34 + i * 2)); pic(ctx, IMG.fx_rslash, cx, cy, 1760 * (.5 + .5 * out3(v)), a, al, (1.15 - .4 * clamp(t / .35)) * (i ? -1 : 1)); });
    // 裂縫裡飛濺的碎片
    ctx.fillStyle = '#1a0308'; for (let i = 0; i < 70; i++) { const a = R[i % 4] + (H(i) - .5) * .1, r = 60 + 900 * H(i + 7) + 260 * t * H(i + 3), s = 3 + 15 * H(i + 11) * H(i + 5), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r, q = t * 6 * (H(i + 2) - .5) + i; ctx.beginPath(); ctx.moveTo(x + Math.cos(q) * s, y + Math.sin(q) * s); ctx.lineTo(x + Math.cos(q + 2.2) * s * .7, y + Math.sin(q + 2.2) * s * .7); ctx.lineTo(x + Math.cos(q + 4.1) * s, y + Math.sin(q + 4.1) * s); ctx.fill(); }
    if (t < .16) { ctx.fillStyle = `rgba(226,0,20,${(IMG.fx_rsky ? .4 : .8) * (1 - t / .16)})`; ctx.fillRect(0, 0, VW, VH); }
  } else if (t < SLAM + .45) {      // 合攏：一瞬間的 X 光痕和衝擊環
    if (IMG.fx_rburst) {
      const u = (t - SLAM) / .45, o = out3(u), fl = Math.max(0, 1 - u * 5); for (const [i, a] of [A1, A2].entries()) pic(ctx, IMG.fx_rslash, cx, cy, 1900 * (.8 + .3 * o), a, (1 - u) * 1.7, 1.5 * (1 - u * .75) * (i ? -1 : 1)); pic(ctx, IMG.fx_rburst, cx, cy, 760 + 760 * o, .22 * u, (1 - u) * 1.5);
      if (fl > 0) { ctx.fillStyle = `rgba(255,226,216,${fl * .55})`; ctx.fillRect(0, 0, VW, VH); } ctx.restore(); return;
    }
    const u = (t - SLAM) / .45; ctx.globalCompositeOperation = 'lighter'; ctx.translate(cx, cy); for (const a of [A1, A2]) for (const [w, col] of [[60, `rgba(190,0,24,${.5 * (1 - u)})`], [22, `rgba(255,60,60,${.8 * (1 - u)})`], [8, `rgba(255,245,235,${1 - u})`]]) { ctx.strokeStyle = col; ctx.lineWidth = w * (1 - u) + .5; ctx.beginPath(); ray(ctx, a, 1600); ray(ctx, a + Math.PI, 1600); ctx.stroke(); }
    ctx.strokeStyle = `rgba(255,150,140,${.8 * (1 - u)})`; ctx.lineWidth = 26 * (1 - u) + .5; ctx.beginPath(); ctx.ellipse(0, 0, 90 + 820 * out3(u), 60 + 520 * out3(u), 0, 0, TAU); ctx.stroke();
  }
  ctx.restore();
}
