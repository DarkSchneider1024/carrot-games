// 存檔與讀取：自動紀錄（音樂盒）＋六格手動存檔
import { cols } from './device.js?v=88';
import { PART } from './part.js?v=88';
const KEY = PART.key + '-slots', N = 6;
const read = () => { try { const a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.from({ length: N }, (_, i) => a[i] || null); } catch { return Array(N).fill(null); } };
const write = a => { try { localStorage.setItem(KEY, JSON.stringify(a)); return true; } catch { return false; } };
const clock = t => { t = Math.max(0, Math.floor(t || 0)); return `${Math.floor(t / 3600) ? Math.floor(t / 3600) + ' 時 ' : ''}${Math.floor(t / 60) % 60} 分 ${t % 60} 秒`; };
const day = d => { if (!d) return ''; d = new Date(d); const z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}/${z(d.getMonth() + 1)}/${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}`; };

export function createSave({ G, ui, cv, store, Snd, menu, load, info, HEROES }) {
  const shot = () => { try { const c = document.createElement('canvas'); c.width = 256; c.height = 144; c.getContext('2d').drawImage(cv, 0, 0, 256, 144); return c.toDataURL('image/jpeg', .72); } catch { return ''; } };
  // 一張存檔卡：縮圖、第幾章哪一間、服裝、時間
  function card(title, s, f) {
    const b = document.createElement('button'); b.className = 'slot' + (s ? '' : ' empty'); const t = info(s?.cp);
    const im = document.createElement('i'); const src = s && (s.img || t.bg); if (src) im.style.backgroundImage = `url(${src})`; b.append(im);
    const d = document.createElement('div'); for (const [c, x] of s ? [['n', title], ['p', t.ch], ['q', t.room], ['q', `${HEROES[s.hero] || HEROES.hong}　${clock(s.cp.t)}`], ['q', day(s.at)]] : [['n', title], ['p', '空白']]) { const e = document.createElement('span'); e.className = c; e.textContent = x; d.append(e); }
    b.append(d); b.disabled = !f; if (f) b.onclick = () => { Snd.init(); f(); }; return b;
  }
  function grid(head, sub, cards, btns) { menu(`<h1>${head}</h1><h2>${sub}</h2>`, btns); ui.className = 'slots'; const g = document.createElement('div'); g.className = 'grid sv'; g.style.setProperty('--c', cards.length < 7 ? 3 : cols(cards.length)); g.append(...cards); ui.insertBefore(g, ui.lastChild); (g.querySelector('button:not(:disabled)') || ui.querySelector('button'))?.focus(); }
  function saveMenu(cp, back, note = '選一格存起來，之後可以從這裡接著玩', img = shot()) {
    const a = read(), put = i => { const b = read(); b[i] = { cp, hero: G.hero, at: Date.now(), img }; const ok = write(b); Snd.fx(ok ? 'pick' : 'hurt'); saveMenu(cp, back, ok ? `已經存到第 ${i + 1} 格` : '沒有存成功，這台裝置的儲存空間可能滿了', img); };
    grid('存檔', note, a.map((s, i) => card(`第 ${i + 1} 格`, s, () => s ? ask(`第 ${i + 1} 格已經有紀錄，要蓋掉嗎？`, '蓋掉', () => put(i), () => saveMenu(cp, back, undefined, img)) : put(i))), [['返回', back]]);
  }
  function ask(q, yes, f, no) { menu(`<h1>${yes === '蓋掉' ? '存檔' : '讀取'}</h1><h2>${q}</h2>`, [['取消', no], [yes, f]]); ui.className = 'slots'; }
  function loadMenu(back, playing) {
    const a = read(), auto = store.get(), go = s => { const f = () => load(s.cp, s.hero); playing ? ask('讀取後，現在沒存的進度會不見', '讀取', f, () => loadMenu(back, playing)) : f(); };
    const s0 = auto && { cp: auto, hero: auto.hero || G.hero, at: auto.at, img: auto.img };
    grid('讀取', '自動紀錄會在每個音樂盒更新', [card('自動紀錄', s0, s0 && (() => go(s0))), ...a.map((s, i) => card(`第 ${i + 1} 格`, s, s && (() => go(s))))], [['返回', back]]);
  }
  return { saveMenu, loadMenu, shot, any: () => !!store.get() || read().some(Boolean) };
}
