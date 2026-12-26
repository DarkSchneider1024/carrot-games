// 風車的旋風：同一張光帶圓環疊成上寬下窄的龍捲風。先畫背後半圈、再畫人、最後畫前面半圈，風才會包住她
const RING = [[.02, .55], [.17, .74], [.34, .95], [.60, 1.2], [.92, 1.34]];       // 高度比例、寬度比例
let tmp;
export function whirl(ctx, img, x, y, t, len, front, size = 300) {
  if (!img?.width) return;
  const p = Math.min(1, t / .16) * Math.min(1, Math.max(0, (len + .12 - t) / .24)); if (p <= 0) return;
  const w = size, k = w / img.width, sq = .27;                                       // sq：圓環的扁平程度
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  RING.forEach(([h, s], i) => {
    const cy = y - h * 215 * (.6 + .4 * p), a = t * (15 - i * 1.3) + i * 1.9, r = s * (.55 + .45 * p) * (1 + .05 * Math.sin(t * 19 + i));
    // 每圈先畫到暫存畫布，前後半圈用漸層淡掉交界，才不會看到切口
    const S = 1.5, bw = w * 1.7 * S, bh = w * .62 * S; tmp ||= document.createElement('canvas'); if (tmp.width !== (bw | 0)) { tmp.width = bw; tmp.height = bh; }
    const g = tmp.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, bw, bh);
    g.translate(bw / 2, bh / 2); g.scale(r * S, r * sq * S); g.rotate(a); g.scale(k, k * img.ratio); g.drawImage(img, -img.width * img.cx, -img.height * img.cy);
    g.setTransform(1, 0, 0, 1, 0, 0); const e = r * w * sq * .3 * S, m = g.createLinearGradient(0, bh / 2 - e, 0, bh / 2 + e); m.addColorStop(front ? 0 : 1, '#0000'); m.addColorStop(front ? 1 : 0, '#000'); g.globalCompositeOperation = 'destination-in'; g.fillStyle = m; g.fillRect(0, 0, bw, bh);
    ctx.globalAlpha = p * (front ? [.6, .3, .18, .1, .06][i] : [.5, .45, .45, .45, .4][i]); ctx.drawImage(tmp, x + Math.sin(t * 9 + i * .8) * 7 * h - bw / S / 2, cy - bh / S / 2, bw / S, bh / S);
  }); ctx.restore();
}
