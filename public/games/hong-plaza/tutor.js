// 操作教學：一次教一招，真的做出來才換下一招。手機會亮起該按的按鈕，鍵盤與手把顯示對應按鍵
import { PART } from './part.js?v=82';
import { isTouch } from './device.js?v=82';
import { NAMES } from './outfit.js?v=82';
import { drawText } from './hud.js?v=82';
import { cap } from './system.js?v=82';
export const DOJO = { name: '操作教學', sub: '照著做一次就會了', w: 1280, h: 720, bg: 'bg_plaza', tone: '#1a0d1c', music: 'stage', petal: .6,
  S: [[0, 600, 1280, 200]], P: [[470, 465, 280]], deco: [['lamp', 120], ['lamp', 1170]], items: [], foes: [], doors: [], say: [] };
const KEY = PART.key + '-tut', PADK = { J: 'X', 空白鍵: 'A', L: 'B', E: 'LT' };
export function createTutor({ G, $, ctx, VW, Snd, spawn }) {
  const root = $('touch'), skip = $('tskip'), n = () => NAMES[G.hero] || NAMES.hong, atk = () => root.querySelector('[data-k=atk]').textContent;
  const k = s => G.pad ? (PADK[s] || cap(G, s)) + ' 鍵' : s, dirs = () => G.pad ? '左搖桿' : '方向鍵';
  // [招式名稱, 手機說明, 鍵盤說明, 要亮的按鈕, 搖桿方向, 做到了沒]
  const act = a => () => G.P.act === a, L = [
    ['走路', () => '推左邊的搖桿，走到發光的地方', () => `按${dirs()}左右，走到發光的地方`, '', 'right', () => Math.abs(G.P.x - 610) < 45 && G.P.ground],
    ['跳', () => '點「跳」，跳到上面的平臺', () => `按 ${k('空白鍵')}，跳到上面的平臺`, 'jump', '', () => G.P.on && G.P.y < 500],
    ['三連擊', () => `連點三下「${atk()}」，打前面的士兵`, () => `連按三下 ${k('J')}，打前面的士兵`, 'atk', '', act('kick3')],
    ['蓄力攻擊', () => `按住「${atk()}」，等發光再放開`, () => `按住 ${k('J')}，等發光再放開`, 'atk', '', () => G.P.act === 'power' && G.P.go && G.P.full, 1],
    [() => n().sweep, () => `搖桿往下，再點「${atk()}」`, () => `${dirs()}往下＋${k('J')}`, 'atk', 'down', act('sweep')],
    [() => n().dive, () => `跳起來，在空中搖桿往下，再點「${atk()}」`, () => `跳起來，在空中往下＋${k('J')}`, 'jump atk', 'down', act('dive')],
    ['閃避', () => '點「閃」，衝刺的時候不會受傷', () => `按 ${k('L')}，衝刺的時候不會受傷`, 'dash', '', () => G.P.dash > 0],
    [() => n().check, () => '搖桿往下，再點「閃」，可以擋住攻擊', () => `按 ${k('E')}，可以擋住攻擊`, 'dash', 'down', act('check')],
    [() => n().mill, () => '「技」點一下', () => `按 ${k('I')}`, 'skill', '', act('mill')],
    [() => n().storm, () => '搖桿往上推住，再點「技」', () => `按 ${k('U')}`, 'skill', 'up', act('storm')],
    [() => n().hyaku, () => '「技」按住不放，放開就停', () => `按住 ${k('H')} 不放，放開就停`, 'skill', '', () => G.P.act === 'hyaku' && G.P.at > .55, 1],
    [() => n().ult, () => '能量滿了，點亮起來的大招鈕', () => `能量滿了，按 ${k('O')}`, 'ult', '', () => G.P.en < 50],
    ['打倒士兵', () => '學過的招都可以用，把他打倒', () => '學過的招都可以用，把他打倒', '', '', () => !G.foes.length]];
  const T = { i: -1, ok: 0, end: 0, fin: null }, last = L.length - 1, txt = v => typeof v === 'function' ? v() : v;
  function cue(s) { root.querySelectorAll('b').forEach(b => b.classList.toggle('cue', !!s && s[3].split(' ').includes(b.dataset.k))); const p = $('pad'); if (s?.[4]) p.dataset.d = s[4]; else delete p.dataset.d; root.classList.toggle('hold', !!s?.[6]); }
  function go(i) {
    T.i = i; T.ok = 0; if (i > last) { T.end = 1.8; cue(null); return; } cue(L[i]); if (i === 11) G.P.en = 100;
    if (i === 2) { G.foes.push(spawn('soldier', 830, 600)); } if (i === last) { G.foes = [spawn('soldier', G.P.x > 640 ? 400 : 880, 600)]; }
  }
  function stop() { T.fin = null; G.tut = null; cue(null); skip.style.display = 'none'; }
  function finish() { const f = T.fin; stop(); try { localStorage.setItem(KEY, 1); } catch {} f && f(); }
  skip.onclick = () => G.tut && G.mode === 'play' && finish();
  return { L, cue, stop, finish, next: () => T.i <= last && go(T.i + 1), T,
    seen() { try { return !!localStorage.getItem(KEY); } catch { return false; } },
    begin(f) { T.fin = f; T.end = 0; G.tut = T; G.title = 1.5; skip.style.display = 'block'; go(0); },
    step(dt) {
      const P = G.P; P.hp = P.max;                                                          // 教學裡不會倒下
      if (T.i !== 11 && T.i <= last) P.en = 99;
      if (T.i > 1 && T.i < last) for (const f of G.foes) { f.hp = f.mx = 999; if (f.st !== 'stun') { f.st = 'idle'; f.t = 9; f.dir = Math.sign(P.x - f.x) || 1; f.vx = 0; const d = 830 - f.x; if (Math.abs(d) > 6) f.x += Math.sign(d) * Math.min(Math.abs(d), 150 * dt); } }
      if (T.end) { if ((T.end -= dt) <= 0) finish(); return; }
      if (T.ok) { if ((T.ok -= dt) <= 0) go(T.i + 1); return; }
      if (G.title > .4) return; if (L[T.i][5]()) { T.ok = T.i === 11 ? 1.5 : T.i === 9 || T.i === 8 ? 1.2 : .9; cue(null); Snd.fx('parry'); }
    },
    draw(glow) {
      if (T.i === 0 && !T.ok) { const x = 610 - G.cam.x, a = .45 + .2 * Math.sin(G.t * 5); glow(x, 590, 110, '#ffc860', a); ctx.fillStyle = `rgba(255,205,110,${a * .5})`; ctx.fillRect(x - 45, 400, 90, 200); }
      if (T.i === 1 && !T.ok) for (let i = 0; i < 3; i++) glow(530 + i * 80, 462, 70, '#ffc860', .45 + .2 * Math.sin(G.t * 5));
      if (G.title > .4) return; const w = 760, x = (VW - w) / 2, y = 112, s = L[T.i], o = { align: 'center', w: 700, line: 5 };
      ctx.fillStyle = 'rgba(16,3,9,.86)'; ctx.strokeStyle = T.ok || T.end ? '#ffd66b' : '#d9ab64aa'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x, y, w, 128, 10); ctx.fill(); ctx.stroke();
      if (!s) { drawText(ctx, '全部學會了', VW / 2, y + 54, { ...o, z: 36, col: '#ffd66b' }); drawText(ctx, '忘記的時候，按暫停就能再看一次', VW / 2, y + 98, { ...o, z: 25, w: 500 }); return; }
      drawText(ctx, txt(s[0]), VW / 2, y + 48, { ...o, z: 34, col: '#ffd66b' }); drawText(ctx, T.ok ? '很好！' : isTouch() && !G.pad ? s[1]() : s[2](), VW / 2, y + 94, { ...o, z: 28 });
      const q = w - 40, u = q / L.length; for (let i = 0; i < L.length; i++) { ctx.fillStyle = i < T.i || (i === T.i && T.ok) ? '#ffd66b' : i === T.i ? '#d4213f' : '#ffffff2a'; ctx.fillRect(x + 20 + i * u + 2, y + 114, u - 4, 5); }
    } };
}
