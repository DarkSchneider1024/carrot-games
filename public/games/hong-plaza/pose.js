// 整張換圖：惡魔與騎士的揮劍關鍵圖、各角色倒地圖（圖一律面向左；頭在右、腳在左）。art/pose/pose.json：w h＝圖的大小、fx＝腳底中心、k＝站姿身高佔圖高的比例
const P = {}, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export async function loadPose(load, V) { const own = await (await fetch('art/pose/pose.json' + V)).json(); Object.assign(P, own); await Promise.all(Object.keys(own).map(k => load('ps_' + k, `art/pose/${k}.webp${V}`))); }
export const addPose = (k, o) => { P[k] = o; };
export const hasPose = k => !!P[k], poseOf = k => P[k];
// 站姿身高 H 的關鍵圖；sq＝剛換圖時的擠壓回彈（0～1）
export function poseDraw(c, IMG, k, x, y, dir, H, sq = 0, al = 1) { const m = P[k], i = IMG['ps_' + k]; if (!m || !i) return false; const s = H / m.hh, e = sq * sq; c.save(); c.globalAlpha *= al; c.translate(x, y); c.scale(-dir * s * (1 + .07 * e), s * (1 - .05 * e)); c.drawImage(i, -m.fx, -m.fy, m.w, m.h); c.restore(); return true; }
// 刀光：依劍走的方向畫一道月牙，n＝第幾斬
const CUT = [[-20, -.52, 1.0, .30, .12, Math.PI * .98, -.10], [-10, -.56, .92, .92, Math.PI * .62, Math.PI * 1.42, 0], [-10, -.52, .98, 1.0, Math.PI * 1.62, Math.PI * .80, 0]];
export function cutDraw(c, n, x, y, dir, H, u, col = '255,40,72') {
  if (u <= 0 || u >= 1) return; const [ox, oy, r, sq, a0, a1, rot] = CUT[n % 3], R = H * r, head = Math.min(1, u * 2.6), tail = clamp((u - .22) * 1.5, 0, 1), N = 26, A = q => a0 + (a1 - a0) * q; c.save(); c.translate(x, y + H * oy); c.scale(-dir, 1); c.translate(ox, 0); c.rotate(rot); c.scale(1, sq); c.globalCompositeOperation = 'lighter';
  for (const [w, st] of [[.34, `rgba(${col},${.5 * (1 - u)})`], [.2, `rgba(${col},${.9 * (1 - u)})`], [.09, `rgba(255,244,236,${1 - u * u})`]]) { c.fillStyle = st; c.beginPath(); for (let i = 0; i <= N; i++) { const q = tail + (head - tail) * i / N, a = A(q); c.lineTo(Math.cos(a) * R, Math.sin(a) * R); } for (let i = N; i >= 0; i--) { const e = i / N, q = tail + (head - tail) * e, a = A(q), rr = R * (1 - w * Math.pow(Math.sin(Math.PI * Math.pow(e, 1.6)), .8)); c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.fill(); }
  c.restore();
}
// 倒地：白閃 → 換成倒地圖（落地彈一下）→ 最後閃爍、淡出。t＝倒下幾秒、T＝整段多長（0＝一直躺著）、H＝站姿身高
export function koDraw(c, IMG, k, x, y, dir, t, H, T = 0, base = 1) {
  const m = P['ko_' + k], i = IMG['ps_ko_' + k]; if (!m || !i) return false; const left = T ? T - t : 9, fade = T ? Math.min(.55, T * .5) : 0; if (T && left <= 0) return true; if (left < fade && (left * 22 | 0) % 2) return true;
  const s = H * (m.len || 1.05) / m.w, b = t < .3 ? Math.sin(clamp(t / .3, 0, 1) * Math.PI) * .06 : 0; c.save(); c.globalAlpha *= base * (left < fade ? left / fade : 1); if (t < .1) c.filter = 'brightness(3)'; c.translate(x, y); c.scale(-dir * s * (1 + b), s * (1 - b * 1.6)); c.drawImage(i, -m.w / 2, -m.fy, m.w, m.h); c.restore(); return true;
}
// 大魔王的換圖動作：o 要有 a（累計時間），o.cut＝{ n 第幾斬, a 出刀時間 }；key 換了就彈一下
export function lordDraw(c, IMG, who, o, key, H, x = o.x, y = o.y) {
  if (key && !P[`${who}_${key}`]) key = P[who + '_cut2'] ? 'cut2' : key; if (o.pk !== key) { o.pk = key; o.pa = o.a; } if (!key || !P[`${who}_${key}`]) return false; const mid = P[`${who}_mid${key.slice(3)}`] && /^cut/.test(key) && o.a - o.pa < .075 && !o.nomid, sq = mid ? 0 : clamp(1 - (o.a - o.pa - (/^cut/.test(key) ? .075 : 0)) / .13, 0, 1), wind = key === 'wind' ? Math.sin(o.a * 46) * 1.6 : 0; poseDraw(c, IMG, mid ? `${who}_mid${key.slice(3)}` : `${who}_${key}`, x + wind, y, o.dir, H, sq); return true;
}
export const lordCut = (c, o, H, x = o.x, y = o.y) => { if (o.cut) cutDraw(c, o.cut.n, x + o.dir * H * .22, y, o.dir, H, (o.a - o.cut.a) / .34); };
