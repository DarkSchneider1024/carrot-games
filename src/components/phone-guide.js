/**
 * 手機怎麼玩：一頁教完「加到主畫面」和《紅》的按鍵（iPhone／Android）
 * - 手機第一次打開遊戲時自動出現；已經從主畫面圖示打開的人只看按鍵
 */
import './phone-guide.css';
import { showToast } from './toast.js';

const KEY = 'carrot-phone-guide';
const UA = navigator.userAgent;
const IOS = /iPad|iPhone|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1);
const LINE = /\bLine\//i.test(UA);
const IN_APP = LINE || /FBAN|FBAV|Instagram|Threads|Barcelona|MicroMessenger/i.test(UA);
let deferred = null;

const standalone = () => window.matchMedia('(display-mode: standalone)').matches || !!window.navigator.standalone;
export const isPhone = () => window.matchMedia('(pointer: coarse)').matches && (IOS || /Android/i.test(UA) || navigator.maxTouchPoints > 1);
const seenKey = () => KEY + (standalone() ? '-app' : '');
export const phoneGuideSeen = () => { try { return !!localStorage.getItem(seenKey()); } catch { return false; } };

window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault(); deferred = e;
  document.querySelectorAll('.pg-oneclick').forEach(b => { b.hidden = false; });
});
window.addEventListener('appinstalled', () => { deferred = null; showToast('裝好了，之後從主畫面的 CarrotGames 圖示打開', 'success'); });

const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  share: svg('<path d="M12 15V3.5M8 7l4-3.8L16 7"/><path d="M8 10H6.5A1.5 1.5 0 0 0 5 11.5v8A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-8a1.5 1.5 0 0 0-1.5-1.5H16"/>'),
  add: svg('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/>'),
  more: svg('<circle cx="12" cy="5" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="12" cy="19" r="1.2" fill="currentColor"/>'),
};
const APP = '<img src="./assets/images/icon_192.png" alt="">';

const STEPS = {
  ios: [
    [I.share, '點「分享」', /CriOS|EdgiOS/.test(UA) ? '在網址列的右邊。' : 'Safari 在畫面下方。找不到的話，先點「⋯」就會看到。'],
    [I.add, '點「加入主畫面」', '選單往下滑就會看到，再點右上角確認。'],
    [APP, '從主畫面打開', '點 CarrotGames 圖示，進大廳選《紅》。'],
  ],
  android: [
    [I.more, '點右上角「⋮」', '用 Chrome 打開這個網站。'],
    [I.add, '點「新增至主畫面」', '再點「安裝」。有些手機會直接寫「安裝應用程式」。'],
    [APP, '從主畫面打開', '點 CarrotGames 圖示，進大廳選《紅》。'],
  ],
};
const NOTE = {
  ios: '<b>先加到主畫面再開始玩。</b>iPhone 上，主畫面圖示和 Safari 的進度是分開存的。',
  android: '從圖示打開就沒有網址列，畫面比較大。進度和 Chrome 裡的一樣。',
};
const KEYS = [
  ['搖桿', '左右走路。手指放在畫面左下就會出現'],
  ['踢', '連點三下是三連擊，按住再放是蓄力'],
  ['跳', '跳起來可以再點「踢」'],
  ['閃', '衝刺躲開攻擊。搖桿往下＋閃是格擋'],
  ['技', '點一下風車，搖桿往上＋技是嵐腳，按住是百裂腿'],
  ['赤月', '大招。能量滿了，按鈕才會出現'],
  ['Ⅱ', '暫停、換裝、再練一次操作'],
];

function html(startText) {
  const app = standalone(), os = IOS ? 'ios' : 'android';
  const steps = o => `
    <div class="pg-os" data-os="${o}" ${o === os ? '' : 'hidden'}>
      ${o === 'android' ? `<button class="pg-oneclick" ${deferred ? '' : 'hidden'}>直接安裝到這支手機</button>` : ''}
      <ol>${STEPS[o].map(([i, t, d]) => `<li><span class="pg-ico">${i}</span><div><strong>${t}</strong><p>${d}</p></div></li>`).join('')}</ol>
      <p class="pg-note">${NOTE[o]}</p>
    </div>`;
  return `
    <div class="pg-body">
      <header><h1>手機怎麼玩</h1><button class="pg-x" aria-label="關閉">✕</button></header>
      ${IN_APP ? `<div class="pg-inapp"><p>你現在是在 App 裡面打開網頁，這裡不能加到主畫面。</p>${LINE
        ? '<button class="pg-out">改用瀏覽器打開</button>'
        : `<button class="pg-copy">複製網址</button><small>貼到 ${IOS ? 'Safari' : 'Chrome'} 打開</small>`}</div>` : ''}
      <div class="pg-cols">
        ${app ? '' : `<section>
          <h2>加到主畫面，用全螢幕玩</h2>
          <div class="pg-tabs" role="tablist">
            <button role="tab" data-tab="ios" aria-selected="${IOS}">iPhone</button>
            <button role="tab" data-tab="android" aria-selected="${!IOS}">Android</button>
          </div>
          ${steps('ios')}${steps('android')}
        </section>`}
        <section>
          <h2>手機轉橫，雙手拿著玩</h2>
          <img class="pg-shot" src="./assets/images/phone_controls_hong.webp" width="1040" height="585" alt="《紅》手機畫面：左下是搖桿，右邊是踢、跳、閃、技、赤月，上方中間是暫停">
          <dl>${KEYS.map(([k, d]) => `<div><dt>${k}</dt><dd>${d}</dd></div>`).join('')}</dl>
          <p class="pg-note">沒有聲音的話，檢查手機是不是開了靜音。</p>
        </section>
      </div>
    </div>
    <footer><button class="pg-go">${startText}</button></footer>`;
}

/** 把教學畫進 root；done() 在按下開始或關閉時呼叫 */
export function mountPhoneGuide(root, { startText = '開始玩', onStart, onClose }) {
  root.classList.add('phone-guide');
  root.innerHTML = html(startText);
  const $ = s => root.querySelector(s), mark = () => { try { localStorage.setItem(seenKey(), '1'); } catch {} };
  $('.pg-go').onclick = () => { mark(); onStart?.(); };
  $('.pg-x').onclick = () => { mark(); (onClose || onStart)?.(); };
  root.querySelectorAll('[data-tab]').forEach(b => { b.onclick = () => {
    root.querySelectorAll('[data-tab]').forEach(t => t.setAttribute('aria-selected', t === b));
    root.querySelectorAll('.pg-os').forEach(o => { o.hidden = o.dataset.os !== b.dataset.tab; });
  }; });
  const one = $('.pg-oneclick'); if (one) one.onclick = async () => { const p = deferred; if (!p) return; deferred = null; one.hidden = true; p.prompt(); await p.userChoice; };
  const out = $('.pg-out'); if (out) out.onclick = () => { location.href = `${location.origin}${location.pathname}?openExternalBrowser=1${location.hash}`; };
  const copy = $('.pg-copy'); if (copy) copy.onclick = async () => { try { await navigator.clipboard.writeText(location.href); copy.textContent = '已複製'; } catch { showToast('複製不了，請長按網址列複製', 'info'); } };
}

/** 蓋在遊戲上面的版本；回傳關閉函式 */
export function openPhoneGuide(opt = {}) {
  const el = document.createElement('div'); el.className = 'pg-over'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', '手機怎麼玩');
  const close = () => el.remove();
  mountPhoneGuide(el, { ...opt, onStart: () => { close(); opt.onStart?.(); } });
  document.body.append(el); return close;
}
