// 倒立風車（2026-12-23）：雙手撐地倒立，兩腿像螺旋槳繞著身體轉，外面是腿的黑色殘影。
// 座標＝倒立定稿圖 1152×864；PX,PY＝髖部轉軸；GY＝手掌貼地的高度。S＝每 1 圖素是幾個骨架單位
const PX = 588, PY = 268, GY = 803, S = 2.5, D = Math.PI / 180, sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const IN = [.13, .21], OUT = [1.12, 1.2], SPIN = 25.9;       // 進場、退場時間；轉速（弧度／秒，約每秒 4 圈）
export const yaw = t => Math.max(0, Math.min(8 * Math.PI, (t - .17) * SPIN));       // 剛好轉滿四圈，落地時回到側面
export const standing = t => 1 - sm(IN[0], IN[1], t) * (1 - sm(OUT[0], OUT[1], t));      // 站姿骨架的不透明度
const DISC = [[.52, 292, .8], [.8, 250, .85], [1.08, 214, .95]];  // 殘影三層：半徑、高度、不透明度（下小上大的漩渦）
export function handstand(ctx, IMG, meta, x, y, hs, dir, t, red) {
  const a = 1 - standing(t); if (a <= .01 || !IMG.hs_body?.width) return;
  const k = hs * S, th = yaw(t), go = sm(.13, .3, t) * (1 - sm(1.0, 1.18, t)), base = ctx.globalAlpha, tilt = .27, wob = Math.sin(t * 13) * 2.4 * D;
  const part = n => { const [px, py, w, h] = meta[n]; ctx.drawImage(red && IMG[`hs_${n}_red`] || IMG['hs_' + n], px, py, w, h); };
  const leg = (n, q, al) => { ctx.save(); ctx.globalAlpha = base * a * al; ctx.translate(PX, PY); ctx.rotate(wob); const c = Math.cos(q), s = Math.sin(q); ctx.transform(c, s * tilt, 0, 1 - .12 * Math.abs(s), 0, 0); ctx.translate(-PX, -PY); part(n); ctx.restore(); };
  // 腿：靠近鏡頭的那隻畫在裙子前面；後面拖六個漸淡的殘影
  const legs = front => { for (const [n, sg] of [['leg_l', -1], ['leg_r', 1]]) for (let i = 6; i >= 0; i--) { const q = th - i * 9 * D * go; if ((Math.sin(q) * sg > 0) === front) leg(n, q, i ? .34 * (1 - i / 7) * go : 1); } };
  const disc = front => { if (go < .02) return; for (const [r, cy, al] of DISC) { ctx.save(); ctx.globalAlpha = base * a * go * al; ctx.translate(PX, cy); ctx.rotate(wob); ctx.beginPath(); ctx.rect(-900, front ? 0 : -400, 1800, 400); ctx.clip(); ctx.scale(1, tilt); ctx.rotate(th + (1.08 - r) * -.9); const R = 540 * r * (.7 + .3 * go); ctx.drawImage(IMG.fx_spin, -R, -R, 2 * R, 2 * R); ctx.restore(); } };
  ctx.save(); ctx.translate(x, y); ctx.scale(-dir * k, k); ctx.translate(-PX, -GY); ctx.globalAlpha = base * a;
  disc(false); legs(false);
  // 身體跟著腿一起轉：側面（胸口朝右）→ 正面 → 另一側 → 背面，每張在自己的 90 度裡再壓寬度，轉起來才連得上
  const n = Math.round(th / (Math.PI / 2)), v = meta.front ? n % 4 : 0, d = th - n * Math.PI / 2, sq = meta.front ? 1 - .3 * Math.abs(Math.sin(d)) : 1;
  ctx.save(); ctx.translate(PX, GY); ctx.transform(sq * (v === 2 ? -1 : 1), 0, -.03 * Math.sin(th), 1, 0, 0); ctx.translate(-PX, -GY);
  if (v % 2) part(v === 1 ? 'front' : 'back');
  else {      // 側面：頭髮下半段甩開
    const [ux, uy, uw, uh] = meta.body, im = IMG.hs_body, f = im.width / uw, HX = 531, HY = 652;
    for (let i = 0, y0 = HY; y0 < uy + uh; i++, y0 += 6) { const u = (y0 - HY) / 150, dx = -go * u * u * (26 + 22 * Math.sin(t * 15 - u * 2.2)), dy = -go * u * u * (20 + 8 * Math.sin(t * 11)), h = Math.min(6.8, uy + uh - y0); ctx.drawImage(im, 0, (y0 - uy) * f, (HX - ux) * f, h * f, ux + dx, y0 + dy, HX - ux, h); }
    ctx.beginPath(); ctx.rect(ux, uy, uw, HY - uy + .5); ctx.rect(HX, HY, ux + uw - HX, uy + uh - HY); ctx.clip(); part('body');
  }
  ctx.restore();
  legs(true); disc(true);
  if (meta.skirt) { ctx.translate(PX, PY); ctx.rotate(Math.sin(t * 25) * 2.2 * D); ctx.scale(1 + .035 * Math.sin(t * 50), 1 - .05 * Math.sin(t * 50)); ctx.translate(-PX, -PY); part('skirt'); }      // 百褶裙張開成傘狀，蓋住大腿上半
  ctx.restore();
}
