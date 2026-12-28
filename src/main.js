/**
 * Carrot Games — Main Entry Point with PWA Auto-Update Manager
 */

import './styles/index.css';
import './pages/home/home.css';
import './pages/xiangqi/xiangqi.css';
import './pages/tetris/tetris.css';
import './pages/pwa-guide/pwa-guide.css';
import './pages/poker/poker.css';
import './pages/magic-fighter/magic-fighter.css';
import './pages/fruit-havoc/fruit-havoc.css';
import './pages/mahjong/mahjong.css';
import './pages/big-two/big-two.css';
import './pages/bomberman/bomberman.css';
import './pages/guide/guide.css';

import { registerRoute, initRouter } from './router.js';
import { renderHome } from './pages/home/home.js';
// 手機安裝指南要一開始就載入：它在載入時就監聽 beforeinstallprompt
import { renderPwaGuide } from './pages/pwa-guide/pwa-guide.js';
import { showToast } from './components/toast.js';
import { updateLoadingProgress, hideLoadingScreen } from './utils/loading-manager.js';

// Progress Update
updateLoadingProgress(45, '正在初始化遊戲對戰引擎與模組...');

// ── Register Routes ──
// 各遊戲頁改成點進去才下載（three.js、AI 引擎等不再擠在首頁一起載入）
function lazyPage(loader, exportName) {
  return async (container, params) => {
    let mod;
    try {
      mod = await loader();
      sessionStorage.removeItem('carrot_chunk_reload');
    } catch (err) {
      // 網站剛更新時，舊頁面可能找不到新版的程式檔：自動重新整理一次
      if (!sessionStorage.getItem('carrot_chunk_reload')) {
        sessionStorage.setItem('carrot_chunk_reload', '1');
        window.location.reload();
        return () => {};
      }
      throw err;
    }
    return mod[exportName](container, params);
  };
}

const renderXiangqi = lazyPage(() => import('./pages/xiangqi/xiangqi.js'), 'renderXiangqi');
const renderTetris = lazyPage(() => import('./pages/tetris/tetris.js'), 'renderTetris');
const renderPoker = lazyPage(() => import('./pages/poker/poker.js'), 'renderPoker');
const renderMagicFighter = lazyPage(() => import('./pages/magic-fighter/magic-fighter.js'), 'renderMagicFighter');
const renderFruitHavoc = lazyPage(() => import('./pages/fruit-havoc/fruit-havoc.js'), 'renderFruitHavoc');
const renderMahjong = lazyPage(() => import('./pages/mahjong/mahjong.js'), 'renderMahjong');
const renderBigTwo = lazyPage(() => import('./pages/big-two/big-two.js'), 'renderBigTwo');
const renderBomberman = lazyPage(() => import('./pages/bomberman/bomberman.js'), 'renderBomberman');
const renderQingBattle = lazyPage(() => import('./pages/qing-battle/qing-battle.js'), 'renderQingBattle');
const renderHongPlaza = lazyPage(() => import('./pages/hong-plaza/hong-plaza.js'), 'renderHongPlaza');
const renderPlayers = lazyPage(() => import('./pages/players/players.js'), 'renderPlayers');
const renderGameGuide = lazyPage(() => import('./pages/guide/guide.js'), 'renderGameGuide');

registerRoute('/', renderHome);
registerRoute('/xiangqi/:mode', renderXiangqi);
registerRoute('/tetris/:mode', renderTetris);
registerRoute('/poker/:mode', renderPoker);
registerRoute('/magic-fighter/:mode', renderMagicFighter);
registerRoute('/fruit-havoc/:mode', renderFruitHavoc);
registerRoute('/mahjong/:mode', renderMahjong);
registerRoute('/big-two/:mode', renderBigTwo);
registerRoute('/bomberman', renderBomberman);
registerRoute('/bomberman/:mode', renderBomberman);
registerRoute('/qing-battle', renderQingBattle);
registerRoute('/hong-plaza', renderHongPlaza);
registerRoute('/players', renderPlayers);
registerRoute('/pwa-guide', renderPwaGuide);
registerRoute('/guide', renderGameGuide);

// ── PWA Service Worker & Auto-Update Manager ──
function registerPWA() {
  if (!('serviceWorker' in navigator) || window.location.protocol === 'file:') return;

  let refreshing = false;

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (refreshing) return;
    refreshing = true;
    showToast('已更新至最新版本！正在重新載入...', 'success');
    setTimeout(() => window.location.reload(), 800);
  });

  window.addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register('./sw.js');
      console.log('[PWA] ServiceWorker registered with scope:', reg.scope);

      window.addEventListener('focus', () => reg.update());
      setInterval(() => reg.update(), 10 * 60 * 1000);

      reg.addEventListener('updatefound', () => {
        const newWorker = reg.installing;
        if (!newWorker) return;

        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            console.log('[PWA] New update available! Activating immediately.');
            newWorker.postMessage({ type: 'SKIP_WAITING' });
          }
        });
      });

      if (reg.waiting) {
        reg.waiting.postMessage({ type: 'SKIP_WAITING' });
      }
    } catch (err) {
      console.warn('[PWA] ServiceWorker registration failed:', err);
    }
  });
}

registerPWA();

// ── Initialize App ──
document.addEventListener('DOMContentLoaded', () => {
  updateLoadingProgress(75, '🎮 載入遊戲大廳與連線系統...');
  initRouter();
  console.log('🥕 Carrot Games initialized with Xiangqi, Tetris & Poker');
  
  // Smoothly fade out loading screen
  hideLoadingScreen();
});
