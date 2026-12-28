// 現在用什麼操作：開場先看裝置，之後看玩家實際碰的是螢幕、鍵盤還是滑鼠，說明文字與觸控鈕即時跟著換（手把由 G.pad 判斷）
let on = matchMedia('(pointer:coarse)').matches; const stage = document.getElementById('stage');
const set = v => { if (v !== on) { on = v; stage.classList.toggle('touch', v); } }; stage.classList.toggle('touch', on);
for (const t of ['pointerdown', 'pointermove']) addEventListener(t, e => { if (e.isTrusted) e.pointerType === 'mouse' ? (t === 'pointerdown' || Math.hypot(e.movementX, e.movementY) > 3) && set(false) : t === 'pointerdown' && set(true); }, true);
addEventListener('keydown', e => { if (e.isTrusted && e.code && !/^(Audio|Volume|Browser|Power)/.test(e.code)) set(false); }, true);
export const isTouch = () => on;
