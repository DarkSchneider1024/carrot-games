// 站長通關碼：標題畫面直接打字，或點右下角版本號輸入。這裡只放雜湊，不放原碼；同一組再輸入一次就關掉
import { PART } from './part.js?v=81';
const KEY = PART.key + '-admin', HASH = '1b35aff89c99fc582991251375ea54d37840996147727bee22f81c91268f4007', LEN = 9;
export const admin = { on() { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } } };
let H = null, box = null, buf = '', js = 0, tm = 0;
const main = () => H && !box && H.G.mode === 'title' && H.ui.classList.contains('ttl') && H.ui.classList.contains('long');
async function check(s) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('hong-plaza|' + s.trim().toUpperCase())); if ([...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('') !== HASH) return false;
  const on = !admin.on(); try { on ? localStorage.setItem(KEY, '1') : localStorage.removeItem(KEY); } catch {} close(); H.Snd.init(); H.Snd.fx('bell'); H.title(); H.toast(on ? '已解鎖全部內容' : '已恢復成一般進度'); return true;
}
function close() { box?.remove(); box = null; buf = ''; }
function open() {
  if (!main()) return; box = document.createElement('form'); box.id = 'code'; box.innerHTML = '<input type="password" autocomplete="off" autocapitalize="characters" maxlength="20" aria-label="暗號" placeholder="暗號"><button class="m">確定</button><button class="m" type="button">取消</button>';
  const i = box.firstChild; box.onsubmit = async e => { e.preventDefault(); if (!await check(i.value) && box) { i.value = ''; i.placeholder = '不對，再試一次'; i.focus(); } }; box.lastChild.onclick = close; H.stage.append(box); i.focus();
}
addEventListener('keydown', e => {
  if (box) { e.stopImmediatePropagation(); if (e.code === 'Escape') { e.preventDefault(); close(); } return; }
  if (e.repeat || !main() || e.ctrlKey || e.altKey || e.metaKey) return; const c = /^Key[A-Z]$/.test(e.code) ? e.code[3] : /^(Digit|Numpad)\d$/.test(e.code) ? e.code.slice(-1) : ''; clearTimeout(tm);
  if (!c) { buf = ''; js = 0; return; } buf = (buf + c).slice(-LEN); tm = setTimeout(() => { if (js === 1 && main()) document.activeElement?.click?.(); buf = ''; js = 0; }, c === 'J' && !js ? 280 : 1500);   // J 也是「確定」：等一下，沒有接著打才算按下
  if (c === 'J') { js++; e.preventDefault(); e.stopImmediatePropagation(); } else if (js) js = 9; if (buf.length === LEN) check(buf);
}, true);
export function initAdmin(h) { if (!PART.demo) H = h; }
export function verMark() { const v = document.createElement('span'); v.id = 'ver'; v.textContent = PART.ver; v.onclick = open; document.getElementById('ui').append(v); }
