// 載入畫面：血月就是進度條，從新月慢慢變滿月，小蝙蝠繞著飛；載完後月亮滑到標題畫面的位置直接接上
import { drawBat } from './title.js?v=86';
const { sin, cos, PI, min, max } = Math, ss = u => (u = min(1, max(0, u)), u * u * (3 - 2 * u));
const R0 = 193.5, CY = .4; // tt_sky 裡月亮的半徑（畫面寬 1280 時）與中心高度（圖高的比例）
import { isTouch } from './device.js?v=86';
import { PART } from './part.js?v=86';
const TIPS = isTouch() ? ['往「閃」的方向衝，可以穿過攻擊', '過關時受傷越少，回復的體力越多', '按住 ▼ 再按「閃」就是格擋', '暫停選單的「換裝」可以隨時換衣服', '標題的「打王回顧」可以直接挑一隻王來打'] : ['閃避按 L 或 Shift', '過關時受傷越少，回復的體力越多', '格擋按 E 或 F', '暫停選單的「換裝」可以隨時換成功夫紅或羽毛禮服紅', '標題的「打王回顧」可以直接挑一隻王來打', 'PK 對戰可以兩個人用同一台電腦玩'];
export function createLoading({ IMG, ctx, VW, VH, DPR, glow }) {
  let t = 0, p = 0, end = 0, a0 = 0, tip = Math.random() * TIPS.length | 0; const self = {
    n: 0, ok: 0, ready: false, fail: false,
    reset() { t = p = end = 0; a0 = 0; tip = (tip + 1) % TIPS.length; },
    // 包住每一個載入動作，算出真正的進度
    count(pr) { self.n++; return pr.finally(() => self.ok++); },
    // 回傳 true＝可以進標題
    draw(dt) {
      t += dt; const goal = self.ready ? 1 : self.n ? min(.95, self.ok / max(self.n, PART.demo ? 1 : 360) /* 全部約 360 個檔 */) : 0; p += min(max(0, goal - p), dt * .42); if (p >= .999 && self.ready) end += dt;
      const e = ss((end - .35) / .75), S = 1.02 + .4 * e, X = VW / 2 + (400 - VW / 2) * e, Y = 280 + 20 * e, r = R0 * S, sk = IMG.tt_sky; if (sk) a0 = min(1, a0 + dt * 2.5);
      ctx.save(); ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#0b0206'; ctx.fillRect(0, 0, VW, VH);
      if (sk) {
        const sky = () => ctx.drawImage(sk, X - VW / 2 * S, Y - VH * CY * S, VW * S, VH * S); ctx.globalAlpha = a0 * (.2 + .8 * e); sky();
        // 月相：右緣先亮，明暗交界往左推；疊幾層讓交界柔一點
        for (let i = 0; i < 7; i++) { const q = min(1, max(0, p * 1.12 - i * .02)), k = 1 - 2 * q; if (q <= 0) continue; ctx.save(); ctx.globalAlpha = a0 * (q >= 1 ? 1 : .34); ctx.beginPath(); ctx.arc(X, Y, r + 1, -PI / 2, PI / 2); ctx.ellipse(X, Y, Math.abs(k) * (r + 1), r + 1, 0, PI / 2, -PI / 2, k > 0); ctx.closePath(); ctx.clip(); sky(); ctx.restore(); }
        glow(X, Y, r * 1.75, '#ff2038', a0 * (.05 + .3 * p + .5 * sin(min(1, end / .5) * PI)));
      }
      const o = a0 * (1 - ss(end / .4)); if (o > 0) {
        const w = t * 1.5, bx = X + cos(w) * (r + 74), by = Y + 10 + sin(w) * 62 + sin(t * 3) * 6; ctx.globalAlpha = o; if (IMG.pet_body) { ctx.save(); if (sin(w) < 0) { ctx.beginPath(); ctx.rect(0, 0, VW, VH); ctx.arc(X, Y, r, 0, 7); ctx.clip('evenodd'); } /* 繞到後面時被月亮擋住 */ ctx.translate(bx, by); ctx.rotate(-sin(w) * .22); const z = 1 + sin(w) * .16; ctx.scale(z, z); drawBat(ctx, IMG, t); ctx.restore(); }
        ctx.globalAlpha = o; ctx.textAlign = 'center'; ctx.fillStyle = '#ffeadb'; ctx.font = '900 34px "HongTitle",serif'; ctx.fillText(self.fail ? '載入失敗' : `${Math.round(p * 100)}%`, VW / 2, 572);
        ctx.font = '500 19px "HongSans",sans-serif'; ctx.fillStyle = '#e6b9b0'; ctx.fillText(self.fail ? '請檢查網路，再重新整理頁面' : TIPS[(tip + (t / 4 | 0)) % TIPS.length], VW / 2, 616);
      }
      ctx.restore(); return end > 1.15;
    },
  }; return self;
}
