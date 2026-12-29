// 手機操作：左邊一支搖桿、右邊四顆（踢／跳／閃／技），大招能量滿了才出現
// 技：點一下＝風車、↑＋技＝嵐腳、長按＝百裂腿；閃：↓＋閃＝格擋；踢：↑ 嵐腳、↓ 掃腿、空中 ↓ 天殘腳（引擎原本就有）
import { SHORT, NAMES } from './outfit.js?v=80';
export function createTouch({ G, $, send, pause, energy }) {
  const root = $('touch'), stage = $('stage'), pad = $('pad'), nub = pad.firstElementChild, B = k => root.querySelector(`[data-k=${k}]`), dir = { left: 0, right: 0, up: 0, down: 0 };
  const put = q => { for (const k in dir) if (!!q[k] !== !!dir[k]) { dir[k] = q[k] ? 1 : 0; send(k, !!q[k]); } };
  let id = null, cx = 0, cy = 0;
  const move = e => { const R = pad.offsetWidth / 2, x = (e.clientX - cx) / R, y = (e.clientY - cy) / R, d = Math.hypot(x, y), m = Math.min(1, d) / (d || 1); nub.style.transform = `translate(${x * m * R * .62}px,${y * m * R * .62}px)`; const on = d > .28; put({ left: on && x < -.3, right: on && x > .3, up: on && y < -.55 && -y > Math.abs(x) * .9, down: on && y > .5 && y > Math.abs(x) * .8 }); };
  const area = $('padarea'), off = e => { if (e.pointerId !== id) return; id = null; put({}); nub.style.transform = ''; pad.style.left = pad.style.top = ''; pad.classList.remove('on'); };
  area.onpointerdown = e => { e.preventDefault(); if (id !== null) return; id = e.pointerId; try { area.setPointerCapture(id); } catch {} const r = root.getBoundingClientRect(), h = pad.offsetWidth / 2; cx = Math.max(r.left + h * .9, e.clientX); cy = Math.min(r.bottom - h * .9, e.clientY); pad.style.left = cx - r.left - h + 'px'; pad.style.top = cy - r.top - h + 'px'; pad.classList.add('on'); move(e); };
  area.onpointermove = e => { if (e.pointerId === id) move(e); }; area.onpointerup = area.onpointercancel = off;
  const tap = (k, ms = 90) => { send(k, true); setTimeout(() => send(k, false), ms); }; let hold = 0, long = 0;
  const act = { menu: d => { if (!d) pause(); }, dash: d => { if (d) tap(dir.down ? 'check' : 'dash'); }, guard: d => send('check', d),
    skill: d => { if (d) { const H = G.mode === 'pvp' ? () => 1 : G.has; if (dir.up || !H('mill')) return tap('storm'); long = 0; hold = setTimeout(() => { hold = 0; if (!H('hyaku')) return tap('mill'); long = 1; send('hyaku', true); }, 230); } else if (hold) { clearTimeout(hold); hold = 0; tap('mill'); } else if (long) { long = 0; send('hyaku', false); } } };
  root.querySelectorAll('b').forEach(b => { const k = b.dataset.k, s = d => e => { e.preventDefault(); if (d === b.classList.contains('on')) return; b.classList.toggle('on', d); (act[k] || (d => send(k, d)))(d); if (d) try { b.setPointerCapture(e.pointerId); } catch {} }; b.onpointerdown = s(true); b.onpointerup = b.onpointercancel = b.onlostpointercapture = s(false); });
  const reset = () => { id = null; put({}); nub.style.transform = ''; pad.style.left = pad.style.top = ''; pad.classList.remove('on'); clearTimeout(hold); hold = 0; if (long) { long = 0; send('hyaku', false); } root.querySelectorAll('b.on').forEach(b => { b.classList.remove('on'); if (!act[b.dataset.k]) send(b.dataset.k, false); }); };
  G.labels = h => { B('atk').textContent = h === 'hong' ? '踢' : NAMES[h]?.atk || '踢'; B('ult').dataset.n = h === 'hong' ? '赤月' : SHORT[h]?.ult || '大招'; };
  setInterval(() => { const m = G.mode === 'siege' && G.siege?.S?.front ? 'front' : G.mode; if (stage.dataset.m !== m) { stage.dataset.m = m; reset(); } const ns = m === 'play' && G.has && !['storm', 'mill', 'hyaku'].some(G.has); const sb = B('skill').style; if ((sb.display === 'none') !== !!ns) sb.display = ns ? 'none' : ''; const u = energy(m) >= 100 && (m !== 'play' || !G.has || G.has('ult')), b = B('ult'); if (b.classList.contains('full') !== u) b.classList.toggle('full', u); b.textContent = m === 'siege' || m === 'front' ? '月光' : b.dataset.n || '赤月'; }, 100);
}
