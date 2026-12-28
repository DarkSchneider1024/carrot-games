// 敵人走路：大腿、小腿兩節的真邁步（圖都面向左，往左＝往前）。步伐由實際移動距離推動，腳不會打滑
const D = Math.PI / 180, ang = (a, b) => Math.atan2(a[0] - b[0], b[1] - a[1]) / D, sn = d => Math.sin(d * D), cs = d => Math.cos(d * D);
// 每一格呼叫一次：f＝敵人、go＝這時候要不要邁步、len＝腿長（畫面 px）、amp＝步幅角度
export function stride(f, go, len, amp, now) {
  const w = f.wk ||= { ph: 0, k: 0, x: f.x, t: now }, dt = Math.min(.05, Math.max(0, now - w.t)), dx = f.x - w.x; w.t = now; w.x = f.x;
  if (Math.abs(dx) < 60) w.ph += dx * f.dir * Math.PI * 2 / (4 * len * sn(amp)); w.k += ((go ? 1 : 0) - w.k) * (1 - Math.exp(-9 * dt)); w.amp = amp; return w;
}
// legs＝[{ img, box, hip, knee, foot }]（遠的先）；回傳每隻腿的角度，和身體該上下移多少才讓低的那隻腳貼地
export function solve(legs, w) {
  let low = -1e9, rest = -1e9; const q = legs.map((l, i) => {
    const p = w.ph + i * Math.PI, t0 = ang(l.hip, l.knee), s0 = ang(l.knee, l.foot), A = Math.hypot(l.knee[0] - l.hip[0], l.knee[1] - l.hip[1]), B = Math.hypot(l.foot[0] - l.knee[0], l.foot[1] - l.knee[1]);
    const T = 4 + w.amp * Math.sin(p), S = T - 6 - 40 * Math.max(0, Math.cos(p)), a = (T - t0) * w.k, s = (S - s0) * w.k;      // a：大腿轉多少、s：小腿（絕對角度）轉多少
    low = Math.max(low, l.hip[1] + A * cs(t0 + a) + B * cs(s0 + s)); rest = Math.max(rest, l.foot[1]); return [a, s]; });
  return { q, dy: rest - low };
}
export function drawLeg(ctx, l, [a, s]) {
  const [x, y, w, h] = l.box, [hx, hy] = l.hip, [kx, ky] = l.knee, half = (r0, y0, y1) => { ctx.beginPath(); ctx.rect(x - 60, y0, w + 120, y1 - y0); ctx.clip(); ctx.drawImage(l.img, x, y, w, h); };
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(a * D); ctx.translate(kx - hx, ky - hy); ctx.rotate((s - a) * D); ctx.translate(-kx, -ky); half(0, ky - l.lap, y + h + 9); ctx.restore();
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(a * D); ctx.translate(-hx, -hy); half(0, y - 9, ky + l.lap); ctx.restore();
}
// 走路專用腿：站姿是三七步的角色，一開始走就換成側面畫的兩條腿（art/walk/legs.json：每條腿的髖、膝、腳底座標）
export const SL = {};
export async function loadLegs(load, V, IMG) { Object.assign(SL, await (await fetch('art/walk/legs.json' + V)).json()); await Promise.all(Object.keys(SL).flatMap(k => ['f', 'n'].map(q => load(`wl_${k}_${q}`, `art/walk/${k}_${q}.webp${V}`).then(() => { SL[k][q].img = IMG[`wl_${k}_${q}`]; })))); }
// 髖在 (hx,hy)、腿長 L（和身體同一個座標）；還站著或沒有圖就回傳 0
export function sideLegs(name, o, go, hx, hy, L, amp, now, scale = 1, gap = .05) {
  const M = SL[name]; if (!M?.n?.img) return 0; const w = stride(o, go, L * scale, amp, now); if (w.k < .16) return 0;
  const legs = ['f', 'n'].map((q, i) => { const m = M[q], s = L / (m.foot[1] - m.hip[1]), x = hx + (i ? gap : -gap) * L, y = hy - (i ? 0 : .012 * L), at = p => [x + (p[0] - m.hip[0]) * s, y + (p[1] - m.hip[1]) * s]; return { img: m.img, box: [...at([0, 0]), m.w * s, m.h * s], hip: at(m.hip), knee: at(m.knee), foot: at(m.foot), lap: m.lap * s }; });
  return { ...solve(legs, w), w, draw(c) { legs.forEach((l, i) => drawLeg(c, l, this.q[i])); } };
}
