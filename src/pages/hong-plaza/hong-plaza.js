/**
 * Carrot Games — 紅・惡魔來襲的廣場 Page Component
 * 以 iframe 載入 public/games/hong-plaza（Canvas 2D 動作遊戲）
 */

import { SVG_ICONS } from '../../components/icons.js';
import { navigate } from '../../router.js';
import { showModal } from '../../components/modal.js';
import { showToast } from '../../components/toast.js';
import { isPhone, openPhoneGuide, phoneGuideSeen } from '../../components/phone-guide.js';
import { trackPlay } from '../../network/play-tracker.js';

export async function renderHongPlaza(container) {
  container.innerHTML = `
    <div class="bomberman-page hong-plaza-page animate-fade-in">
      <!-- Topbar Header -->
      <div class="topbar">
        <div class="topbar-left">
          <button class="btn btn-ghost btn-sm" id="btn-back" title="返回大廳">
            ${SVG_ICONS.back} <span>大廳</span>
          </button>
          <div class="topbar-title">
            <span class="game-name">紅・惡魔來襲的廣場</span>
            <span class="badge badge-warning">故事模式・圍城・打王回顧・PK 對戰</span>
          </div>
        </div>
        <div class="topbar-actions">
          <button class="btn btn-ghost btn-sm" id="btn-guide" title="操作與玩法說明">
            📖 <span>操作說明</span>
          </button>
          <button class="btn btn-primary btn-sm" id="btn-fullscreen" title="全螢幕模式">
            ${SVG_ICONS.smartphone} <span>全螢幕</span>
          </button>
        </div>
      </div>

      <!-- Main Container with Responsive 16:9 & Mobile-Friendly Frame -->
      <style>
        .hong-frame-wrapper {
          aspect-ratio: 16 / 9 !important;
          max-width: 1360px !important;
          touch-action: none;
        }
        @media (max-width: 820px) {
          .hong-plaza-page .topbar { padding: 0.45rem 0.65rem; }
          .hong-plaza-page .topbar-title .badge { display: none; }
          .hong-plaza-page .bomberman-main { padding: 0.35rem; }
          .hong-frame-wrapper {
            width: 100% !important;
            aspect-ratio: auto !important;
            height: calc(100dvh - 128px) !important;
            min-height: 260px;
            border-radius: 10px !important;
          }
          .hong-desktop-hints { display: none !important; }
          .hong-mobile-hints { display: flex !important; padding: 0.55rem 0.85rem !important; margin-top: 0.4rem !important; }
        }
        .hong-mobile-hints { display: none; }
        @media (max-height: 500px) and (orientation: landscape) {
          /* 釘住整個螢幕：iPhone 網址列收合時，畫面才不會被推上去 */
          .hong-plaza-page { position: fixed; inset: 0; z-index: 50; min-height: 0 !important; overflow: hidden; background: #050204; }
          .hong-plaza-page .topbar { display: none; }
          .hong-plaza-page .bomberman-main { padding: 0; height: 100%; max-width: none; }
          .hong-frame-wrapper {
            width: 100% !important;
            aspect-ratio: auto !important;
            height: 100% !important;
            border: 0 !important;
            border-radius: 0 !important;
            min-height: 0 !important;
          }
          .hong-desktop-hints, .hong-mobile-hints { display: none !important; }
        }
      </style>
      <main class="bomberman-main">
        <div class="bomberman-frame-wrapper hong-frame-wrapper" id="frame-wrapper">
          <iframe
            src="./games/hong-plaza/index.html"
            id="hong-plaza-iframe"
            class="bomberman-iframe"
            allow="fullscreen; autoplay; gamepad"
            title="紅・惡魔來襲的廣場"
          ></iframe>
        </div>

        <!-- Desktop Controls Bar -->
        <div class="bomberman-controls-bar hong-desktop-hints">
          <div class="bomberman-control-group">
            <span class="bomberman-control-item">
              <strong>基本：</strong>
              <span class="key-cap">A</span> <span class="key-cap">D</span> 移動 · <span class="key-cap">空白鍵</span> 跳 · <span class="key-cap">J</span> 踢 · <span class="key-cap">↓</span>＋<span class="key-cap">J</span> 掃腿 · <span class="key-cap">E</span> 提膝格擋 · <span class="key-cap">L</span> 閃避
            </span>
          </div>
          <div class="bomberman-control-group">
            <span class="bomberman-control-item">
              <strong>招式：</strong>
              <span class="key-cap">U</span> 嵐腳 · <span class="key-cap">I</span> 風車 · <span class="key-cap">H</span> 百裂腿 · <span class="key-cap">O</span> 大招
            </span>
          </div>
        </div>

        <!-- Mobile Touch Controls Bar -->
        <div class="bomberman-controls-bar hong-mobile-hints">
          <span class="bomberman-control-item" style="font-size:0.82rem;">📱 手機請橫放：左邊搖桿移動，右邊「踢、跳、閃、技」，大招能量滿了會自己出現</span>
        </div>
      </main>
    </div>
  `;

  container.querySelector('#btn-back')?.addEventListener('click', () => navigate('/'));

  const frameWrapper = container.querySelector('#frame-wrapper');
  container.querySelector('#btn-fullscreen')?.addEventListener('click', () => {
    if (frameWrapper?.requestFullscreen) {
      frameWrapper.requestFullscreen();
    } else if (frameWrapper?.webkitRequestFullscreen) {
      frameWrapper.webkitRequestFullscreen();
    } else {
      showToast('您的瀏覽器不支援全螢幕切換', 'info');
    }
  });

  // 手機第一次進來先看一頁教學：加到主畫面＋按鍵
  let closeGuide = null;
  if (isPhone() && !phoneGuideSeen()) closeGuide = openPhoneGuide();

  container.querySelector('#btn-guide')?.addEventListener('click', () => {
    if (isPhone()) { closeGuide?.(); closeGuide = openPhoneGuide({ startText: '回到遊戲' }); return; }
    showModal({
      title: '紅・惡魔來襲的廣場 玩法說明',
      content: `
        <div style="line-height:1.75;color:var(--color-text-primary);">
          <ul style="padding-left:1.2rem;">
            <li><strong>操作教學</strong>：第一次開始會先教一輪，標題選單也能隨時再練；手機、鍵盤、手把的說明會自動切換。</li>
            <li><strong>故事模式</strong>：紅月升起，穿過廣場、鐘塔與大廳，擊敗深淵惡魔騎士，一路打進血月深淵。打倒一章的首領，就會打開下一章。</li>
            <li><strong>圍城戰</strong>：站在城牆上拉弓，射斷梯子、擊退攻城獸。</li>
            <li><strong>打王回顧</strong>：打過的王可以單獨再挑戰。</li>
            <li><strong>PK 對戰</strong>：和電腦打，或兩個人用同一台電腦對打。</li>
            <li><strong>換裝</strong>：暫停選單可以隨時換成功夫紅（拳腳近身連打）或羽毛禮服紅（羽彈遠距離攻擊），三種模式都能用，招式按鍵相同。</li>
            <li><strong>提膝格擋（E）</strong>：抓準時機擋下近身攻擊，不扣血還能彈開對手。</li>
            <li><strong>手機操作</strong>：左邊搖桿移動。「技」點一下風車、搖桿往上＋技嵐腳、長按百裂腿；搖桿往下＋閃是格擋。</li>
          </ul>
        </div>
      `,
    });
  });

  const iframe = container.querySelector('#hong-plaza-iframe');
  if (iframe) {
    iframe.addEventListener('load', () => {
      try { iframe.contentWindow.focus(); } catch (e) {}
    });
  }

  // 登入的玩家才記錄；標題、載入、暫停不算遊玩時間
  const stopTrack = trackPlay('hong-plaza', {
    active: () => !['load', 'title', 'pause', undefined].includes(iframe?.contentWindow?.GAME?.mode),
    progress: () => localStorage.getItem('hong-plaza-prog')
  });

  return () => {
    closeGuide?.();
    stopTrack();
    if (iframe) iframe.src = 'about:blank';
  };
}
