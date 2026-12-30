// 打王回顧：任選一場王戰直接打，不用重跑關卡。打倒過那一章的首領才列出來；不動主線存檔與進度，另外記每一場的最快時間
// form／f：從第幾型態開始（後面的型態照樣接著打）；q＝圍城的攻城獸，fr＝正面對決
import { PART } from './part.js?v=82';
import { BOSSES } from './acts.js?v=82';
export const mmss = t => `${t / 60 | 0}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
export function createRecall({ G, ui, menu, cards, dress, start, siege, raid, baseMax, title, Snd, V, prog }) {
  const KEY = PART.key + '-boss', best = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } };
  const at = e => BOSSES.indexOf(e), list = () => BOSSES.filter(e => e.ch < prog());
  function open(i = 0) {
    if (G.mode !== 'title' || G.replay) title(); const B = best();
    menu('<h1>打王回顧</h1><h2>挑一隻王直接打，不會動到你的存檔</h2>', [['返回', title]]);
    cards(list().map((e, j) => [`art/boss/${e.id}.webp${V}`, e.n, B[e.id] ? '最快 ' + mmss(B[e.id]) : '還沒打倒', () => dress(() => go(e), () => open(j))]), 'mov boss', i);
  }
  function go(e) {
    G.replay = e; G.t = 0; G.down = null; G.after = null; G.sg = G.rd = null; G.boss = null; const max = baseMax(e.ch); ui.className = 'hide';
    const cp = G.cp = { room: e.room, x: 160, y: 600, flags: { ...(e.f || {}) }, max, en: 70, t: 0 };
    if (e.room) { start(cp); if (G.boss.wait > 9) { G.boss.wait = 1.6; Snd.music('boss'); } /* 騎士平常要等開場動畫才會動 */ return; }
    G.ch = e.ch; G.flags = {}; G.heard = { q: 1 }; G.foes = []; G.shots = []; G.fade = 0; if (e.raid) return raid().begin(max);
    e.fr ? siege().front(max, () => win(siege().S.time)) : siege().rush(max);
  }
  function win(t = G.t) {
    const e = G.replay, B = best(), old = B[e.id], up = !old || t < old, n = list()[at(e) + 1]; if (up) { B[e.id] = t; try { localStorage.setItem(KEY, JSON.stringify(B)); } catch {} }
    G.mode = 'clear'; G.sg = G.rd = null; Snd.music(null); Snd.fx('bell');
    menu(`<h1>${e.raid ? PART.fly ? '衝過了雲海' : '突破了海溝' : '打倒了' + e.n.split('　')[0]}</h1><h2>這一場 ${mmss(t)}${up ? old ? '，刷新紀錄！' : '' : '　最快 ' + mmss(old)}</h2>`, [...(n ? [['下一隻　' + n.n, () => go(n)]] : []), ['再打一次', () => go(e)], ['選別的王', () => open(at(e))], ['回標題', title]]);
  }
  function over() { const e = G.replay; G.mode = 'over'; Snd.music(null); menu(`<h1>月色未盡</h1><h2>${e.n}</h2>`, [['再打一次', () => go(e)], ['選別的王', () => open(at(e))], ['回標題', title]]); }
  return { open, go, win, over, best, BOSSES };
}
