// 異常狀態：灼燒、冰凍、睡著。紅會中，敵人也會中
//   灼燒：慢慢扣血，不會燒到倒下；躲進影子或夜晚就會熄　把火球踢回去，換敵人燒起來
//   冰凍：完全不能動，連按按鍵掙脫，再挨一下也會碎掉　踢月亮燈，附近的敵人會結冰
//   睡著：倒頭就睡，慢慢回一點血，連按或挨打會醒　夜晚一到，小怪會打瞌睡
// 解除之後有一段時間不會再中同一種，避免一直被定住
const { sin, cos, PI, min, max, abs, random } = Math;
export const ST = {
  burn: { n: '灼燒', c: '#ff8a30', T: 5, im: 10, tip: '躲進影子裡，火就會熄掉', ic: 'ic_burn' },
  ice: { n: '冰凍', c: '#9fe4ff', T: 2.2, im: 9, tip: '連按按鍵掙脫', ic: 'ic_ice' },
  sleep: { n: '睡著', c: '#c8b4ff', T: 3, im: 11, tip: '連按按鍵，快點醒來', ic: 'ic_sleep' },
};
// 誰會造成什麼：怪物代號、頭目招式、飛行道具
export const BY = { mirror: 'ice', sheep: 'sleep', fireball: 'burn', fire: 'burn', noon: 'burn', blaze: 'burn' }, HARD = /^(ice|sleep)$/;
export function createStatus({ on, G, IMG, ctx, VW, VH, Snd, glow, text, banner, ember, atk, foeBox, drawText, touch }) {
  if (!on) { const no = () => 0; return { player: no, struck: no, foe: no, foeStep: no, hitK: () => 1, drowsy: no, moon: no, draw: no, hud: no, set: no, enter: no, reset: no, now: '' }; }
  let c = null, im = {}, was = {}, wob = 0, bits = [];
  const P = () => G.P, pic = (k, x, y, h, a = 1, r = 0, py = 1, w) => { const i = IMG['sx_' + k]; if (!i) return; w ||= i.width * h / i.height; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(r); ctx.drawImage(i, -w / 2, -h * py, w, h); ctx.restore(); };
  const shatter = (x, y, h) => { bits.push({ x, y: y - h / 2, t: 0, s: h * 1.3 }); Snd.fx('break', x); Snd.tone(1900, 900, .25, .16, 'triangle'); };
  // ── 紅 ──
  function set(k) {
    const p = P(), s = ST[k]; if (!s || p.dead || G.replay && !G.boss || im[k] > 0 || c && HARD.test(c.k)) return 0; c = { k, t: s.T, T: s.T, tick: 0, mash: 0 }; im[k] = s.T + s.im; p.act = HARD.test(k) ? null : p.act; if (k === 'ice') { Snd.tone(900, 2400, .3, .2, 'triangle'); Snd.fx('parry'); } else if (k === 'sleep') Snd.tone(620, 260, .8, .2, 'sine'); else Snd.fx('big');
    text(p.x, p.y - 225, s.n, s.c, 30); const f = 'tip_st_' + k; if (!G.flags[f]) { G.flags[f] = 1; banner(s.n, s.tip); } return 1;
  }
  function end(quiet) { if (!c) return; const p = P(), k = c.k; c = null; if (k === 'ice') shatter(p.x, p.y, 190); if (HARD.test(k)) p.inv = max(p.inv, .9), p.nb = 1; if (!quiet && k === 'burn') text(p.x, p.y - 210, '火熄了', '#bfe4ff', 24); }
  // 打中紅的是誰（game.js 每次更新敵人、子彈前先記在 G.by）
  function struck() { if (c && HARD.test(c.k)) end(1); const k = BY[G.by]; if (k) set(k); }
  // 回傳 1＝這一格不能操作
  function player(dt, keys, press) {
    const p = P(); for (const k in im) im[k] -= dt; if (!c) return 0; if (p.dead) { c = null; return 0; } c.t -= dt; c.tick += dt; let n = 0;
    for (const k in press) if (press[k] > 0) { n++; press[k] = 0; } for (const k of ['left', 'right', 'up', 'down']) { if (keys[k] && !was[k]) n++; was[k] = keys[k]; }
    if (c.k === 'burn') { const cool = G.tide.where > 0; if (cool) c.t -= dt * 5; if (c.tick > .5) { c.tick -= .5; p.hp = max(1, p.hp - 1); for (let i = 0; i < 3; i++) ember(p.x + (random() - .5) * 50, p.y - random() * 140); } if (c.t <= 0) end(!cool); return 0; }
    if (n) { c.t -= .22 * n; c.mash = .12; wob = .14; Snd.tone(c.k === 'ice' ? 1500 : 520, c.k === 'ice' ? 1100 : 700, .07, .1, 'triangle'); } c.mash = max(0, c.mash - dt); wob = max(0, wob - dt);
    if (c.k === 'sleep') p.hp = min(p.max, p.hp + dt * 2.5); if (c.t <= 0) { end(); return 0; } p.act = null; p.held = 0; p.vx *= Math.pow(.002, dt); p.crouch = c.k === 'sleep' ? 1 : 0; return 1;
  }
  // ── 敵人 ──　f.st 已經拿去記動作，狀態記在 f.ail
  function foe(f, k, t) { if (!f || f.dead || f.hp <= 0) return; if (f === G.boss && k !== 'burn') return; if (f.ail?.k === 'ice' && k === 'sleep') return; f.ail = { k, t, tick: 0 }; const b = foeBox(f); text(f.x, b[1] - 14, ST[k].n, ST[k].c, 24); if (k === 'ice') Snd.tone(900, 2200, .25, .14, 'triangle'); }
  // 回傳 1＝這隻現在不能動
  function foeStep(f, dt) {
    const a = f.ail; if (!a) return 0; a.t -= dt; a.tick += dt; if (f.dead || f.hp <= 0) { f.ail = null; return 0; }
    if (a.k === 'burn') { if (a.tick > .5) { a.tick -= .5; f.hp = max(1, f.hp - (f === G.boss ? 7 : 4)); const b = foeBox(f); ember((b[0] + b[2]) / 2 + (random() - .5) * 60, (b[1] + b[3]) / 2); } if (a.t <= 0) f.ail = null; return 0; }
    if (a.t <= 0) { if (a.k === 'ice') shatter(f.x, f.y, f.h || 150); f.ail = null; f.st = 'stun'; f.t = .3; return 0; } f.flash = max(0, (f.flash || 0) - dt); return 1;
  }
  // 打中定住的敵人：睡著的會醒、結冰的會碎，那一下比較痛
  function hitK(f) { const a = f.ail; if (!a || !HARD.test(a.k)) return 1; if (a.k === 'ice') shatter(f.x, f.y, f.h || 150); f.ail = null; return a.k === 'ice' ? 1.8 : 1.5; }
  const near = r => G.foes.filter(f => !f.dead && abs(f.x - P().x) < r);
  function drowsy() { for (const f of near(900)) foe(f, 'sleep', 3.4); }
  function moon(i) { i.cd = 15; i.ring = 1; Snd.fx('bell'); Snd.tone(1400, 2600, .7, .18, 'sine'); G.fx.push({ k: 'impact', x: i.x, y: i.y - 100, s: 420, t: 0, T: .5 }); let n = 0; for (const f of G.foes) if (!f.dead && abs(f.x - i.x) < 560) { foe(f, 'ice', 3.6); n++; } if (!n) text(i.x, i.y - 250, '附近沒有敵人', '#bfe4ff', 22); }
  // ── 畫面 ──
  const fire = (x, y, h, a = 1) => { glow(x, y - h * .45, h * .8, '#ff7a20', .4 * a); atk('fire', x, y + 8, h * (1 + .06 * sin(G.t * 13)), { a: a * .8, flip: G.t * 7 % 2 > 1 }); };
  const bubble = (x, y, s) => { const k = 1 + .09 * sin(G.t * 2.6); glow(x, y, s, '#8f7aff', .35); pic('bubble', x, y, s * k, .95, sin(G.t * 1.3) * .08, .5); };
  function draw(dt) {
    for (const f of G.boss ? [...G.foes, G.boss] : G.foes) { const a = f.ail; if (!a || f.dead) continue; const h = f.h || 150, al = min(1, a.t * 3); if (a.k === 'burn') fire(f.x, f.y, h * .95, al); else if (a.k === 'ice') { glow(f.x, f.y - h / 2, h, '#8fdcff', .3); pic('iceblock', f.x, f.y + 8, h * 1.2, .5, 0, 1, max(h * .85, (f.w || 60) * 1.7)); } else bubble(f.x + 26 * (f.dir || 1), f.y - h - 26, 58); }
    const p = P(); if (c && p) { if (c.k === 'burn') fire(p.x, p.y, 170, min(1, c.t * 2)); else if (c.k === 'ice') { const j = wob > 0 ? sin(G.t * 90) * 5 : 0; glow(p.x, p.y - 90, 170, '#8fdcff', .4); pic('iceblock', p.x + j, p.y + 10, 222, .46, j * .006, 1, 150); } else bubble(p.x + p.dir * 34, p.y - 158, 66); }
    for (const b of bits) { b.t += dt; const u = b.t / .5; pic('shards', b.x, b.y, b.s * (.6 + u * .9), max(0, 1 - u), u * .4, .5); } bits = bits.filter(b => b.t < .5);
  }
  // 頭上的圖示、剩餘時間；定住時畫面邊緣變色
  function hud(px, py) {
    if (!c) return; const s = ST[c.k], x = max(150, min(VW - 150, px)), y = max(130, py - 300), h = HARD.test(c.k), k = Math.max(0, c.t / c.T); if (h) { const g = ctx.createRadialGradient(VW / 2, VH / 2, VH * .4, VW / 2, VH / 2, VH * .95); g.addColorStop(0, '#0000'); g.addColorStop(1, c.k === 'ice' ? 'rgba(140,220,255,.5)' : 'rgba(40,24,96,.72)'); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH); }
    const X = h ? x : 48, Y = h ? y : 176; glow(X, Y, 60, s.c, .4); pic(s.ic, X, Y, h ? 74 : 50, 1, h && c.mash ? .12 : 0, .5); const w = h ? 170 : 110, bx = h ? x - w / 2 : 82; ctx.fillStyle = '#0a0a1ec0'; ctx.beginPath(); ctx.roundRect(bx, Y + (h ? 46 : 6), w, 12, 6); ctx.fill(); ctx.fillStyle = s.c; ctx.beginPath(); ctx.roundRect(bx + 2, Y + (h ? 48 : 8), Math.max(8, (w - 4) * k), 8, 4); ctx.fill();
    drawText(ctx, h ? `${s.n}　${touch() ? '連點畫面按鈕' : '連按按鍵'}` : `${s.n}　躲進影子`, h ? x : 82, Y + (h ? 84 : -8), { z: h ? 24 : 18, w: 900, col: '#fff', align: h ? 'center' : 'left', line: 5 });
  }
  return { player, struck, foe, foeStep, hitK, drowsy, moon, draw, hud, set, enter() { if (c && HARD.test(c.k)) c = null; bits = []; }, reset() { c = null; im = {}; }, get now() { return c?.k || ''; } };
}
