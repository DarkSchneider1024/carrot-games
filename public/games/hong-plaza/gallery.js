// 劇情迴廊：按章節重看所有劇情對話與動畫，不用重打（打過的章節才出現）
import { isTouch, cols } from './device.js?v=82';
import { PART } from './part.js?v=82';
const MOVIE = { opening: '開場動畫　紅月之夜', finisher: '終結動畫　十字斬', ending: '結局動畫　天亮了' };
import { MORE, ACTS, BG, CG } from './acts.js?v=82';
export function createGallery({ G, IMG, ui, menu, talk, video, Snd, title, V, prog }) {
  const isV = k => k.startsWith('v:'), bgOf = k => BG[k] || G.ROOMS[k.split('_')[0]]?.bg || 'bg_q';
  const name = k => isV(k) ? MOVIE[k.slice(2)] : MORE[k] || (G.ROOMS[k]?.name || k).replace(/^(第.章|終章)　/, '');
  const pic = k => isV(k) ? `media/mv_${k.slice(2)}.jpg${V}` : CG[k] ? `art/stage/${CG[k]}.webp${V}` : IMG[bgOf(k)]?.src;
  function cards(list, cls, at) {
    ui.className = 'slots gal'; const g = document.createElement('div'); g.className = 'grid ' + cls; g.style.setProperty('--c', cols(list.length));
    for (const [im, t, s, f] of list) { const b = document.createElement('button'); b.className = 'slot'; b.innerHTML = `<i style="background-image:url(${im})"></i><div><span class="n">${t}</span><span class="q">${s}</span></div>`; b.onclick = f; b.disabled = !f; b.onmouseenter = () => b.focus(); g.append(b); }
    ui.insertBefore(g, ui.lastChild); (g.children[at] || g.firstChild).focus();
  }
  function open(at = 0) {
    if (G.mode !== 'title') title(); G.gal = 0;
    menu('<h1>劇情迴廊</h1><h2>打過的章節，都可以在這裡重看</h2>', [['返回', title]]);
    cards(ACTS.slice(0, PART.acts(prog())).map((a, i) => [a.v ? pic('v:' + a.v) : (IMG[a.bg] || IMG.bg_q)?.src, a.n, a.l.length + ' 段', () => act(i)]), 'mov', at);
  }
  function act(i, at = 0) {
    const a = ACTS[i]; G.gal = 0; G.mode = 'title';
    menu(`<h1>${a.n}</h1><h2>${isTouch() ? '點畫面看下一句' : 'J 下一句　T 自動播放　Esc 跳過這一段'}</h2>`, [['整章播放', () => play(i, 0, a.l.length)], ['返回', () => open(i)]]);
    cards(a.l.map((k, j) => [pic(k), name(k), isV(k) ? '動畫' : '對話', () => play(i, j, j + 1)]), 'mov', at);
  }
  function play(i, from, to) {
    Snd.init(); const a = ACTS[i]; let j = from; ui.className = 'hide';
    const next = () => {
      if (j >= to) { Snd.music('title'); G.mode = 'title'; return setTimeout(() => act(i, from), 30); /* 等這次按鍵處理完，才不會多退一層 */ } const k = a.l[j++];
      if (isV(k)) { G.gal = 0; G.mode = 'cut'; const v = k.slice(2); Snd.music(v === 'opening' ? null : v); return video.play(v, next, true); }
      Snd.music(a.mu); G.gal = bgOf(k); talk.start(k, next);
    }; next();
  }
  return { open, act, play, cards, ACTS };
}
