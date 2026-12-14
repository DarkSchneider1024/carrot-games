/**
 * Carrot Games — Qing Battle Demo (青・新月戰線 Stage 1-1) Page Component
 * Wraps Godot 4.7.1 + Spine 4.3 WebAssembly Playable Stage 1 Demo
 */

import { SVG_ICONS } from '../../components/icons.js';
import { navigate } from '../../router.js';
import { showModal } from '../../components/modal.js';
import { showToast } from '../../components/toast.js';

export async function renderQingBattle(container) {
  container.innerHTML = `
    <div class="bomberman-page animate-fade-in">
      <!-- Topbar Header -->
      <div class="topbar">
        <div class="topbar-left">
          <button class="btn btn-ghost btn-sm" id="btn-back" title="返回大廳">
            ${SVG_ICONS.back} <span>大廳</span>
          </button>
          <div class="topbar-title">
            <span class="game-name">青・新月戰線 (QING BATTLE DEMO)</span>
            <span class="badge badge-warning">Godot 4.7 + Spine 4.3 · 第一關卡試玩版</span>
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

      <!-- Main Container with Frame -->
      <main class="bomberman-main">
        <div class="bomberman-frame-wrapper" id="frame-wrapper">
          <iframe
            src="./games/qing-battle/index.html"
            id="qing-battle-iframe"
            class="bomberman-iframe"
            allow="fullscreen; autoplay; gamepad"
            title="Qing Battle Demo — Stage 1-1"
          ></iframe>
        </div>

        <!-- Quick Controls Bar -->
        <div class="bomberman-controls-bar">
          <div class="bomberman-control-group">
            <span class="bomberman-control-item">
              <strong>射擊操作：</strong>
              滑鼠移動瞄準 · <span class="key-cap">按住左鍵</span> 探出掩體連射 · <span class="key-cap">放開左鍵</span> / <span class="key-cap">Space</span> 躲回掩體補魔擋雷射
            </span>
          </div>
          <div class="bomberman-control-group">
            <span class="bomberman-control-item">
              <strong>爆裂大招 (100%)：</strong>
              <span class="key-cap">Q</span> / <span class="key-cap">滑鼠右鍵</span> / 點擊畫面右下角 BURST 按鈕施放「新月星隕」
            </span>
          </div>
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

  container.querySelector('#btn-guide')?.addEventListener('click', () => {
    showModal({
      title: '青・新月戰線（第一關卡試玩版）玩法說明',
      content: `
        <div style="line-height:1.75;color:var(--color-text-primary);">
          <h4 style="margin-bottom:0.5rem;color:#0d9488;">關卡目標：STAGE 1-1 廢墟高架橋</h4>
          <p>操作卡洛特原創角色<strong>「青（QING · 魔法師）」</strong>，駕馭雙新月法杖擊退兩波機械敵軍與關卡 Boss「RAPTURE LORD」！</p>
          <h4 style="margin-top:1rem;margin-bottom:0.5rem;color:#0d9488;">操作技巧</h4>
          <ul style="padding-left:1.2rem;">
            <li><strong>瞄準與射擊</strong>：移動滑鼠（或觸控拖曳）鎖定敵人，<strong>按住左鍵</strong>探出掩體發射新月魔光。</li>
            <li><strong>掩體防禦與補魔</strong>：看到敵人出現紅色 <code>! DUCK !</code> 雷射鎖定圈時，立刻<strong>放開左鍵或按住空白鍵</strong>躲回掩體，即可抵擋雷射並自動補充 MANA。</li>
            <li><strong>爆裂大招 FULL BURST</strong>：命中敵人累積右側能量條至 100% 後，按 <strong>Q 鍵 / 右鍵 / 點擊 BURST 按鈕</strong>施放「新月星隕」，進入 5.5 秒無限魔力高火力模式！</li>
          </ul>
        </div>
      `,
    });
  });

  const iframe = container.querySelector('#qing-battle-iframe');
  if (iframe) {
    iframe.addEventListener('load', () => {
      try { iframe.contentWindow.focus(); } catch (e) {}
    });
  }

  return () => {
    if (iframe) iframe.src = 'about:blank';
  };
}
