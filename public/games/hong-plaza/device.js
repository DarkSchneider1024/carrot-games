// 現在用什麼操作：開場先看裝置，之後看玩家實際碰的是螢幕、鍵盤還是滑鼠，說明文字與觸控鈕即時跟著換（手把由 G.pad 判斷）
let on = matchMedia('(pointer:coarse)').matches; const stage = document.getElementById('stage');
const set = v => { if (v !== on) { on = v; stage.classList.toggle('touch', v); } }; stage.classList.toggle('touch', on);
for (const t of ['pointerdown', 'pointermove']) addEventListener(t, e => { if (e.isTrusted) e.pointerType === 'mouse' ? (t === 'pointerdown' || Math.hypot(e.movementX, e.movementY) > 3) && set(false) : t === 'pointerdown' && set(true); }, true);
addEventListener('keydown', e => { if (e.isTrusted && e.code && !/^(Audio|Volume|Browser|Power)/.test(e.code)) set(false); }, true);
export const isTouch = () => on;
// 直向的手機（App 內建瀏覽器常鎖直向）：體驗版把整個畫面轉 90 度。轉了以後，螢幕座標要換回畫面自己的座標
export const turned = () => document.documentElement.classList.contains('rot') && innerHeight > innerWidth;
export const local = (r, x, y) => turned() ? [y - r.top, r.right - x, r.height, r.width] : [x - r.left, y - r.top, r.width, r.height];

export const cols = n => n < 4 ? 3 : n < 9 ? 4 : n < 16 ? 5 : 6;   // 手機選單一列幾格
