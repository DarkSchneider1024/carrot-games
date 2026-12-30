// 劇情過場：全螢幕場景慢慢推鏡＋上下黑邊，左邊紅、右邊對方的大立繪，下方文字對話框
// J／空白／Enter 下一句，T 自動播放，Esc 跳過整段
import { PART } from './part.js?v=84';
import { WHO, STORY, BACK } from './story.js?v=84';
import { drawText, SANS, gem } from './hud.js?v=84';
import { isTouch } from './device.js?v=84';
const RED = new Set(['queen', 'moon', 'fake', 'liar']), TALL = { werewolf: 610, skeleton: 600, goblin: 560, troll: 690, knight: 620, dire: 520, king2: 660, colossus: 680, golem: 680, queen: 600, demon: 660, drake: 560, white: 620, pan: 600, pannet: 420 };
const ease = u => u * u * (3 - 2 * u);
export function createTalk({ G, IMG, ctx, VW, VH, Snd, hero, VO }) {
  let L = null, key = '', i = 0, n = 0, hold = 0, done = null, lines = [], tick = 0, a = 0, last = 0, ch = { l: null, r: null };
  T_auto(); function T_auto() { try { G.talkAuto = localStorage.getItem(PART.key + '-auto') !== '0'; } catch { G.talkAuto = true; } }
  const wrap = s => { ctx.font = `500 29px ${SANS}`; const o = []; let q = ''; for (const c of s) { if (ctx.measureText(q + c).width > 925 && !'，。！？、…」—'.includes(c)) { o.push(q); q = ''; } q += c; } o.push(q);
    if (o.length === 2 && q.length < 9) { let k = -1; for (let j = 6; j < s.length - 6; j++) if ('，。！？；…'.includes(s[j]) && !'，。！？；…」'.includes(s[j + 1]) && Math.abs(j - s.length / 2) < Math.abs(k - s.length / 2)) k = j; if (k > 0 && [s.slice(0, k + 1), s.slice(k + 1)].every(l => ctx.measureText(l).width <= 925)) return [s.slice(0, k + 1), s.slice(k + 1)]; } return o; };
  const pic = w => { if (w === 'hong') { const h = hero(), e = L[i][2] || 0; return IMG[`st_${h}_${e}`] ? `st_${h}_${e}` : IMG[`st_${h}_0`] ? `st_${h}_0` : `st_hong_${e}`; } return w === 'drg' ? 'dg_port' : w === 'mask' ? 'dm_f2' : w === 'demon' ? (key === 'demon3' || key === 'd4_end' ? 'dm_f3' : key === 'demon2' ? 'dm_f2' : 'dm_f1') : IMG['sb_' + w] ? 'sb_' + w : 'st_' + (RED.has(w) ? 'queen' : w); };
  const set = () => { if (L[i][3] && L[i][3] !== (L[i - 1] || [])[3]) { a = Math.min(a, .15); tick = 0; } lines = wrap(L[i][1]); n = 0; hold = 0; if (!G.talkSkip && !G.replay) VO?.say(key, i); const w = L[i][0]; if (w === 'none') return; const s = w === 'hong' ? 'l' : 'r', p = pic(w), o = ch[s]; if (o && o.w === w) { if (o.p !== p) { o.old = o.p; o.p = p; o.x = 0; } } else ch[s] = { w, p, in: 0, x: 1, lit: 0 }; };
  const end = () => { VO?.stop(); const f = done; L = null; done = null; G.mode = 'play'; f && f(); };
  const T = {
    has: k => !!STORY[k], start(k, f) { if (!STORY[k]) return f && f(); L = STORY[k]; key = k; i = 0; a = 0; tick = 0; ch = { l: null, r: null }; done = f; set(); G.mode = 'talk'; (G.talkSkip || G.replay) && end(); },
    next() { if (!L) return; const all = L[i][1].length; if (n < all) { n = all; return; } if (++i >= L.length) return end(); set(); Snd.fx('uiMove'); }, skip() { if (L) end(); }, get on() { return !!L; },
    auto() { G.talkAuto = !G.talkAuto; hold = 0; try { localStorage.setItem(PART.key + '-auto', G.talkAuto ? '1' : '0'); } catch {} },
    step(dt) {
      if (!L) return; a = Math.min(1, a + dt * 2.6); tick += dt; const [w, s] = L[i], o = n | 0; n = Math.min(s.length, n + dt * 26);
      if ((n | 0) > o && (n | 0) % 3 === 0 && w !== 'none' && !VO?.has(key, i)) Snd.tone(/^(demon|troll|drg|mask|liar)$/.test(w) ? 150 : RED.has(w) ? 980 : w === 'hong' ? 620 : 300, 320, .035, .05, 'triangle');
      for (const c of [ch.l, ch.r]) if (c) { c.in = Math.min(1, c.in + dt * 3.2); c.x = Math.min(1, c.x + dt * 5); const on = c.w === w ? 1 : 0; c.lit += (on - c.lit) * Math.min(1, dt * 9); }
      if (n >= s.length) { hold = VO?.busy ? 0 : hold + dt; if (G.talkAuto && (VO?.has(key, i) ? hold > .55 : hold > 1.3 + s.length * .075)) T.next(); }
    },
    draw() {
      if (!L) return; const [w, s] = L[i], none = w === 'none', e = ease(a); ctx.save(); ctx.globalAlpha = e;
      const cg = IMG[L[i][3]], bg = cg || IMG[L[i][4]] || IMG[BACK[key] || 'bg_' + key.split('_')[0]] || IMG[G.gal] || IMG[G.room?.bg] || IMG.bg_plaza; ctx.fillStyle = '#0a0308'; ctx.fillRect(0, 0, VW, VH);
      if (bg) { const z = Math.max(VW / bg.width, VH / bg.height) * (1.06 + Math.min(.12, tick * .0035)), W = bg.width * z, H = bg.height * z; ctx.drawImage(bg, (VW - W) / 2 + Math.sin(tick * .09) * 18, (VH - H) / 2, W, H); }
      ctx.fillStyle = cg ? '#05020a14' : none ? '#05020a99' : '#05020a5c'; ctx.fillRect(0, 0, VW, VH);
      if (!cg) { const od = [ch.l, ch.r].filter(Boolean).sort((p, q) => p.lit - q.lit); for (const c of od) person(c, none, e); }
      const v = ctx.createLinearGradient(0, 400, 0, VH); v.addColorStop(0, '#0a020600'); v.addColorStop(.75, '#0a0206e8'); v.addColorStop(1, '#0a0206'); ctx.fillStyle = v; ctx.fillRect(0, 400, VW, VH - 400);
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, 46 * e); ctx.fillRect(0, VH - 26 * e, VW, 26);
      const x = 110, y = 518, W = VW - 220, H = 156; ctx.shadowColor = '#000'; ctx.shadowBlur = 24; const g = ctx.createLinearGradient(0, y, 0, y + H); g.addColorStop(0, '#24101ae8'); g.addColorStop(1, '#0e050af2'); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x, y, W, H, 14); ctx.fill(); ctx.shadowBlur = 0; ctx.strokeStyle = '#d9ab64'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.strokeStyle = '#d9ab6440'; ctx.beginPath(); ctx.roundRect(x + 6, y + 6, W - 12, H - 12, 10); ctx.stroke();
      if (!none) { const nm = WHO[w], red = w === 'hong', nw = nm.length * 27 + 56, nx = red ? x + 30 : x + W - 30 - nw, col = w === 'liar' ? ['#8c1626', '#2a0610'] : RED.has(w) ? ['#5b74ab', '#26345c'] : red ? ['#a3203a', '#520c1c'] : ['#5a3c52', '#28161f']; const q = ctx.createLinearGradient(0, y - 24, 0, y + 20); q.addColorStop(0, col[0]); q.addColorStop(1, col[1]); ctx.fillStyle = q; ctx.beginPath(); ctx.roundRect(nx, y - 24, nw, 44, 8); ctx.fill(); ctx.strokeStyle = '#e8c07c'; ctx.lineWidth = 1.4; ctx.stroke(); drawText(ctx, nm, nx + nw / 2, y + 7, { z: 24, w: 900, serif: 1, align: 'center', sp: 2 }); }
      let k = n | 0; const y0 = y + (none ? 72 : 70) + (lines.length < 2 ? 16 : lines.length > 2 ? -10 : 0); lines.forEach((l, j) => { const t = l.slice(0, Math.max(0, k)); k -= l.length; drawText(ctx, t, none ? VW / 2 : x + 56, y0 + j * 42, { z: 29, w: 500, col: none ? '#f3dfd8' : '#fff', align: none ? 'center' : 'left', sp: .5 }); });
      if (n >= s.length) gem(ctx, x + W - 30, y + H - 24 + Math.sin(tick * 5) * 3, 7);
      drawText(ctx, isTouch() && !G.pad ? '點畫面看下一句' : `${G.pad ? 'A' : 'J'} 下一句　${G.pad ? 'Y' : 'T'} 自動播放：${G.talkAuto ? '開' : '關'}　${G.pad ? 'B' : 'Esc'} 跳過`, VW - 26, 30, { z: 17, align: 'right', col: '#e6d2c2' }); ctx.restore();
    },
  };
  function person(c, none, e) {
    const im = IMG[c.p]; if (!im) return; const left = c.w === 'hong', dm = c.p === 'dg_port', u = ease(c.in), h = (left ? 610 : dm ? 760 : /^(demon|mask)$/.test(c.w) ? 1060 : TALL[RED.has(c.w) ? 'queen' : c.w] || 600) * (1 + .025 * c.lit), w = h * im.width / im.height;
    const cx = (left ? 330 : dm ? 960 : 950) + (left ? -1 : 1) * ((1 - u) * 150 - c.lit * 10), y = (/^(demon|mask)$/.test(c.w) && !dm ? 62 : 706 - h + (dm ? 130 : 24)) + Math.sin(tick * 1.5 + (left ? 0 : 2)) * 2.5;
    ctx.save(); const soft = /^(queen|fake|liar)$/.test(c.w) ? .9 : 1, base = e * u * soft * (none ? .35 : 1);
    ctx.filter = `brightness(${(.5 + .5 * c.lit).toFixed(2)}) saturate(${(.7 + .3 * c.lit).toFixed(2)})`;
    if (RED.has(c.w)) { ctx.shadowColor = c.w === 'liar' ? '#ff1c34' : '#cfe0ff'; ctx.shadowBlur = c.w === 'liar' ? 60 : 34; }
    const put = (k, al) => { const m = IMG[k]; if (!m || al <= 0) return; const ww = h * m.width / m.height; ctx.globalAlpha = base * al; ctx.drawImage(m, cx - ww / 2, y, ww, h); };
    if (c.old && c.x < 1) put(c.old, 1); put(c.p, c.x); ctx.restore();
  }
  return T;
}
