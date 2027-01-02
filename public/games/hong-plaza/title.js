// 標題畫面（乾淨版）：血月、放大的紅、素面斜切選單區；點選時踢擊斬開畫面、鏡頭衝進血月
// 選角畫面：斜切色塊，後面是同一個人的單色大臉特寫，前面是立繪
import { local } from './device.js?v=86';
import { PART } from './part.js?v=86';
import { live, hasLive, perch } from './live.js?v=86';
const { sin, cos, PI, min, max, random, exp } = Math, ease = u => 1 - Math.pow(1 - u, 3), rnd = (a, b) => a + random() * (b - a), clamp = (v, a, b) => min(b, max(a, v));
// face：臉的中心與大小（圖高的比例，x 是圖寬的比例）；ax：立繪對準欄位中央的位置
const WHO = {
  hong: { im: 'key_hong', n: '紅', s: '學院服・赤月踢技', face: [.534, .105, .17], ax: .5, h: 560, c: ['#e01b35', '#5c0716'], t: '#ff5a6c' },
  kungfu: { im: 'key_kungfu', n: '功夫紅', s: '近身連打・拳腳', face: [.342, .098, .17], ax: .46, h: 650, c: ['#f0a018', '#7a2206'], t: '#ffd04a' },
  feather: { im: 'key_feather', n: '羽毛禮服紅', s: '遠距離・羽彈法術', face: [.482, .107, .165], ax: .55, h: 650, c: ['#5a6cf0', '#1a1450'], t: '#b8c8ff' },
  bloodmoon: { im: 'key_bloodmoon', n: '血月裝', s: '二段跳滑翔・血月術', face: [.50, .135, .145], ax: .50, h: 640, c: ['#c8123a', '#2e0412'], t: '#ff6e90' },
  dragon: { im: 'key_dragon', n: '龍裝', s: '二段跳滑翔・龍威拳腳', face: [.50, .135, .15], ax: .50, h: 640, c: ['#d45218', '#3a0e06'], t: '#ffaa58' },
  bone: { im: 'key_bone', n: '死靈龍骨', s: '骸骨法杖・召喚亡靈', face: [.595, .115, .145], ax: .595, h: 640, c: ['#3b9fb8', '#0d2230'], t: '#96eeff' },
  werewolf: { im: 'st_werewolf', n: '狼人', s: '', face: [.33, .2, .4], ax: .45, h: 600, c: ['#4f7a4a', '#0f2412'], t: '#a8e08a' }, skeleton: { im: 'st_skeleton', n: '骷髏王', s: '', face: [.4, .17, .32], ax: .5, h: 600, c: ['#2f9ab8', '#08283a'], t: '#8fe8ff' },
  troll: { im: 'st_troll', n: '巨魔', s: '', face: [.35, .15, .32], ax: .5, h: 600, c: ['#8a7a3a', '#2a200a'], t: '#e8d080' }, goblin: { im: 'st_goblin', n: '哥布林', s: '', face: [.45, .22, .4], ax: .5, h: 500, c: ['#6a9a2a', '#1c2c08'], t: '#c8f060' }, demon: { im: 'dm_f1', n: '血月惡魔', s: '', face: [.5, .1, .2], ax: .5, h: 640, c: ['#b01030', '#1c0208'], t: '#ff6a80' }, knight: { im: 'st_knight', n: '深淵惡魔騎士', s: '', face: [.52, .2, .34], ax: .5, h: 620, c: ['#8a1028', '#1a0208'], t: '#ff4058' },
};
const PETX = .04, PETY = .53; // 小蝙蝠翅膀的肩膀位置（圖寬、圖高的比例）
// 小蝙蝠：原點在身體中心，a＝拍翅時間；載入畫面也用
export function drawBat(ctx, IMG, a) {
    const B = IMG.pet_body, W = IMG.pet_wing, H = 62, fl = sin(a * 17), up = cos(a * 17); if (B && W) { const bs = H / B.height, ws = 66 / W.width; for (const q of [-1, 1]) { ctx.save(); ctx.translate(q * H * .24, H * .1 + up * 3); ctx.scale(q, 1); ctx.rotate(-.18 + fl * .62); ctx.scale(ws * (.86 - .14 * up), ws * (1 - .12 * up)); ctx.drawImage(W, -W.width * PETX, -W.height * PETY); ctx.restore(); } ctx.drawImage(B, -B.width * bs / 2, -H * .5 + up * 3, B.width * bs, H); }
}
export function createTitle({ G, IMG, ctx, VW, VH, Snd, glow, petal, hero }) {
  let t = 0, mx = 0, my = 0, tx = 0, ty = 0, P = [], sel = null, out = null, pop = null, flash = 0, inn = 0; const stage = document.getElementById('stage'), cache = {};
  stage.addEventListener('pointermove', e => { const q = local(stage.getBoundingClientRect(), e.clientX, e.clientY); tx = q[0] / q[2] * 2 - 1; ty = q[1] / q[3] * 2 - 1; });
  const spark = (x, y, n, col, v = 300) => { for (let i = 0; i < n; i++) { const a = rnd(0, PI * 2), s = rnd(.2, 1) * v; P.push({ x, y, vx: cos(a) * s, vy: sin(a) * s, t: 0, T: rnd(.3, .9), r: rnd(1.5, 4), col }); } };
  // 立繪：活立繪還沒載好（或沒有繪圖環境）時先畫整張圖
  function key(w, x, y, h, on) { if (live(ctx, w, x, y, h, t, clamp(mx, -1, 1), on)) return; const i = IMG['key_' + w]; if (i) ctx.drawImage(i, x - i.width * h / i.height * WHO[w].face[0], y - h, i.width * h / i.height, h); }
  function clouds(a, sp, y, col) { ctx.save(); ctx.globalAlpha = a; for (let i = 0; i < 6; i++) { const w = 520 + i % 3 * 160, x = ((i * 317 + t * sp) % (VW + w * 2)) - w; const q = y + sin(i * 2.4) * 46, g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, col); g.addColorStop(1, '#0000'); ctx.save(); ctx.translate(x, q); ctx.scale(w / 2, 34 + i % 2 * 18); ctx.fillStyle = g; ctx.fillRect(-1, -1, 2, 2); ctx.restore(); } ctx.restore(); }
  function parts(dt) { P = P.filter(p => (p.t += dt) < p.T); ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const p of P) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 0) * dt; ctx.globalAlpha = 1 - p.t / p.T; ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); } ctx.restore(); }
  function home(dt) {
    // 乾淨版（12/27 使用者）：只有血月、放大的紅、一塊素面斜切選單區和少量花瓣；不要再加建築、欄杆、蠟燭、石像
    const z = out ? 1 + 2.6 * Math.pow(min(1, out.t / out.T), 3) : 1, a = ease(min(1, inn / 1.1)), MX = 400, MY = 300, w = hero();
    ctx.save(); if (z > 1) { ctx.translate(MX, MY); ctx.scale(z, z); ctx.translate(-MX, -MY); }
    if (!PART.sun) {
    const sk = IMG.tt_sky, S = 1.42; if (sk) ctx.drawImage(sk, MX - VW / 2 * S - mx * 8, MY - VH * .4 * S - my * 5, VW * S, VH * S); glow(MX - mx * 8, MY - my * 5, 420, '#ff2038', .22 + .08 * sin(t * 1.3)); clouds(.35, 12, 610, '#5a1024');
    } else {
    const sky = ctx.createLinearGradient(0, 0, 0, VH), sx = MX - mx * 8, sy = MY - my * 5; sky.addColorStop(0, '#7a1f12'); sky.addColorStop(.45, '#e0761f'); sky.addColorStop(.8, '#ffc860'); sky.addColorStop(1, '#ffe6a4'); ctx.fillStyle = sky; ctx.fillRect(-20, -20, VW + 40, VH + 40);
    // 不下山的太陽：光線慢慢轉，雲一朵一朵飄
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 16; i++) { const q = i * PI / 8 + t * .03, w = .07 + .04 * sin(i * 2.3 + t * .4), g = ctx.createRadialGradient(sx, sy, 240, sx, sy, 900); g.addColorStop(0, 'rgba(255,226,140,.32)'); g.addColorStop(1, 'rgba(255,190,80,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + cos(q) * 1000, sy + sin(q) * 1000); ctx.lineTo(sx + cos(q + w) * 1000, sy + sin(q + w) * 1000); ctx.fill(); } ctx.restore();
    glow(sx, sy, 620, '#ffb040', .5 + .08 * sin(t * 1.3)); if (IMG.sk_sun) { ctx.save(); ctx.translate(sx, sy); ctx.rotate(t * .015); ctx.drawImage(IMG.sk_sun, -500, -500, 1000, 1000); ctx.restore(); }
    for (const [i, x0, y, w, v] of [[0, 0, 610, 460, 9], [2, 520, 660, 420, 13], [4, 900, 590, 330, 7], [3, 250, 700, 380, 16]]) { const m = IMG['sk_puff' + i]; if (m) ctx.drawImage(m, ((x0 + t * v) % 1700) - 480 - mx * v, y - m.height * w / m.width / 2, w, m.height * w / m.width); }
    }
    const pt = o => { ctx.beginPath(); ctx.moveTo(800 + o - mx * 6, -10); ctx.lineTo(VW + 60, -10); ctx.lineTo(VW + 60, VH + 10); ctx.lineTo(660 + o - mx * 6, VH + 10); ctx.closePath(); };
    ctx.save(); ctx.translate((1 - a) * 420, 0); pt(0); ctx.clip(); const g = ctx.createLinearGradient(700, 0, VW, VH); g.addColorStop(0, PART.sun ? '#5a2210' : '#4a0c1c'); g.addColorStop(1, PART.sun ? '#1c0806' : '#17040b'); ctx.fillStyle = g; ctx.fillRect(600, -10, VW, VH + 20);
    pt(0); ctx.lineWidth = 7; ctx.strokeStyle = '#ffe9d8'; ctx.stroke(); ctx.restore();
    const q = out ? min(1, out.t / .3) : 0, hx = MX - 10 - mx * 24 - (1 - a) * 160 + q * q * 620, H = 1080; ctx.save(); ctx.globalAlpha = a * (1 - q * .3); key(w, hx, 26 + H - my * 10, H, true); ctx.restore();
    ctx.restore(); for (let i = 0; i < 9; i++) { const sp = 30 + i % 5 * 11, x = (i * 173 + t * sp * 1.3) % (VW + 80) - 40 - mx * (16 + i % 4 * 12), y = (i * 97 + t * sp) % (VH + 80) - 40; petal(x, y, 9 + i % 4 * 5, t * (.7 + i % 3 * .4) + i, i); }
  }
  // ── 選角 ──
  const mono = (w, k) => cache[k] ||= (() => { const i = IMG[w.im], c = document.createElement('canvas'), n = c.width = c.height = 420, g = c.getContext('2d'); if (!i) return c; const s = w.face[2] * i.height * 1.25; g.filter = 'grayscale(1) contrast(1.35)'; g.drawImage(i, w.face[0] * i.width - s / 2, w.face[1] * i.height - s / 2, s, s, 0, 0, n, n); g.filter = 'none'; g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .55; g.fillStyle = w.c[0]; g.fillRect(0, 0, n, n); return c; })();
  const grit = cache.grit ||= (() => { const c = document.createElement('canvas'); c.width = 640; c.height = 720; const g = c.getContext('2d'); for (let i = 0; i < 520; i++) { g.globalAlpha = rnd(.05, .32); g.strokeStyle = g.fillStyle = random() < .5 ? '#000' : '#fff'; g.lineWidth = rnd(.5, 3.5); const x = rnd(0, 640), y = rnd(0, 720), l = rnd(8, 130); if (i % 4) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y - l * .28 + rnd(-5, 5)); g.stroke(); } else { g.beginPath(); g.arc(x, y, rnd(1, 7), 0, 7); g.fill(); } } return c; })();
  // 小蝙蝠：飛到目前角色的手邊停著拍翅，滑鼠靠近會躲一下再飛回來
  let bat = null; function pet(dt, S) {
    const w = S.ks[S.f], p = !S.ok && S.t > .9 && hasLive(w) && perch(w, t); if (!p) { if (!S.ok) bat = null; return; } bat ||= { x: VW + 80, y: 90, vx: 0, vy: 0, d: -1, a: 0 }; const b = bat, px = (tx + 1) / 2 * VW, py = (ty + 1) / 2 * VH, dd = Math.hypot(px - b.x, py - b.y), sc = dd < 80 ? 1 : 0;
    const gx = p[0] + sin(t * 1.3) * 8 + sc * (b.x - px) * 1.6, gy = Math.abs(p[0] - b.x) > 130 ? 40 : p[1] - 6 + sin(t * 2.1) * 6 - sc * 70 /* 換角色時從頭頂上方飛過，不擋臉 */, far = Math.hypot(gx - b.x, gy - b.y), k = 1 - exp(-dt * 5); b.vx += (clamp((gx - b.x) * 3.4, -620, 620) - b.vx) * k; b.vy += (clamp((gy - b.y) * 3.4 + (far > 160 ? sin(t * 7) * 90 : 0), -520, 520) - b.vy) * k; b.x += b.vx * dt; b.y += b.vy * dt; b.a += dt * (far > 60 ? 1 : .62);
    const td = far > 60 ? (b.vx > 0 ? 1 : -1) : w === 'feather' ? 1 : -1; b.d += (td - b.d) * (1 - exp(-dt * 9)); const f = Math.abs(b.d) < .15 ? .15 * (b.d < 0 ? -1 : 1) : b.d; glow(b.x, b.y, 60, '#ff3050', .22); ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(clamp(b.vx / 1600, -.3, .3)); ctx.scale(f, 1);
    // 翅膀各自從肩膀轉動、收放，身體跟著反向浮沉；原圖朝正面
    drawBat(ctx, IMG, b.a); ctx.restore(); }
  function select(dt) {
    const S = sel, n = S.ks.length, SL = n > 4 ? 46 : 90, o = document.activeElement?.dataset?.i; if (o !== undefined && !S.ok) { if (S.f !== +o) { S.f = +o; S.k = 0; Snd.fx('swingH'); } } S.t += dt; S.k += dt; if (S.ok) S.ok += dt;
    ctx.fillStyle = '#0b0206'; ctx.fillRect(0, 0, VW, VH); const big = S.ok ? 1 + 30 * Math.pow(min(1, S.ok / .5), 2) : n > 4 ? 2.5 : 1.45; let sum = 0; S.w.forEach((w, i) => { S.w[i] += ((i === S.f ? big : 1) - w) * (1 - exp(-dt * (S.ok ? 26 : 10))); sum += S.w[i]; });
    let x = -SL; const W = VW + SL * 2, R = S.ks.map((k, i) => { const a = x; x += S.w[i] / sum * W; return [a, x]; });
    S.ks.forEach((k, i) => { const w = WHO[k], [a, b] = R[i], on = i === S.f, u = ease(clamp((S.t - i * .07) / .45, 0, 1)), off = (1 - u) * VH * (i % 2 ? 1 : -1), cx = (max(a, 0) + min(b, VW)) / 2, im = IMG[w.im]; ctx.save(); ctx.translate(0, off); ctx.beginPath(); ctx.moveTo(a + SL / 2, 0); ctx.lineTo(b + SL / 2 - 5, 0); ctx.lineTo(b - SL / 2 - 5, VH); ctx.lineTo(a - SL / 2, VH); ctx.closePath(); ctx.save(); ctx.clip();
      const g = ctx.createLinearGradient(a, 0, b, VH); g.addColorStop(0, w.c[0]); g.addColorStop(1, w.c[1]); ctx.fillStyle = g; ctx.fillRect(a - SL, 0, b - a + SL * 2, VH);
      const m = mono(w, k), fs = max(560, (b - a) * 1.5) * (on ? 1.06 : 1); ctx.globalAlpha = .62; ctx.drawImage(m, cx - fs / 2 + sin(t * .5 + i) * 12 - mx * 14, 250 - fs / 2 - my * 8, fs, fs); ctx.globalAlpha = .5; ctx.drawImage(grit, a - SL + sin(i) * 30, 0, max(640, b - a + SL * 2), VH); ctx.globalAlpha = 1;
      const sh = ctx.createLinearGradient(0, 330, 0, VH); sh.addColorStop(0, '#0000'); sh.addColorStop(1, '#080104e0'); ctx.fillStyle = sh; ctx.fillRect(a - SL, 300, b - a + SL * 2, VH - 300);
      if (im) { const z = ease(clamp((S.t - .25 - i * .08) / .5, 0, 1)), kk = on ? ease(min(1, S.k / .3)) : 0, h = w.h * (.94 + .1 * kk), ww = im.width * h / im.height; ctx.save(); ctx.globalAlpha = z; if (on) glow(cx, 380, 330, w.t, .3 * kk); else ctx.filter = 'brightness(.62) saturate(.75)'; if (hasLive(k) || /^key/.test(w.im)) { const H = 800 * (.96 + .12 * kk); key(k, cx + (1 - z) * 160 - mx * (on ? 22 : 8), 78 - 10 * kk + H, H, on); } else ctx.drawImage(im, cx - ww * w.ax + (1 - z) * 160 - mx * (on ? 22 : 8), 700 - h + sin(t * 1.6 + i) * 3 + (h > 610 ? 26 : 0), ww, h); ctx.restore(); }
      const nz = n > 4 ? on ? 30 : 17 : on ? 48 : 34; ctx.textAlign = 'center'; ctx.font = `900 ${nz}px "HongTitle",serif`; ctx.lineJoin = 'round'; ctx.lineWidth = 7; ctx.strokeStyle = '#1a0308'; ctx.strokeText(w.n, cx - SL * .36, 640); ctx.fillStyle = on ? '#fff' : '#d9b9b4'; ctx.fillText(w.n, cx - SL * .36, 640); if (w.s && (n < 5 || on)) { ctx.font = '500 18px "HongSans",sans-serif'; ctx.lineWidth = 4; ctx.strokeText(w.s, cx - SL * .4, 672); ctx.fillStyle = w.t; ctx.fillText(w.s, cx - SL * .4, 672); }
      if (on && random() < .8) P.push({ x: rnd(a, b), y: VH, vx: rnd(-30, 60), vy: rnd(-420, -140), t: 0, T: rnd(.6, 1.6), r: rnd(1.2, 3.6), col: w.t }); ctx.restore(); ctx.lineWidth = on ? 6 : 3; ctx.strokeStyle = on ? '#ffe9c0' : '#0b0206'; ctx.stroke(); ctx.restore();
      const el = S.bs?.[i]; if (el) { el.style.left = (a + b) / 2 / VW * 100 + '%'; el.style.width = (b - a) * .86 / VW * 100 + '%'; } });
    pet(dt, S);
    ctx.save(); ctx.globalAlpha = min(1, S.t * 2); ctx.fillStyle = '#0b0206c8'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(470, 0); ctx.lineTo(430, 62); ctx.lineTo(0, 62); ctx.fill(); ctx.textAlign = 'left'; ctx.font = '900 32px "HongTitle",serif'; ctx.fillStyle = '#ffeadb'; ctx.fillText(S.name, 34, 43); ctx.restore();
    if (S.ok) { ctx.fillStyle = `rgba(255,240,225,${S.ok < .08 ? .85 : max(0, .85 - (S.ok - .08) * 2)})`; ctx.fillRect(0, 0, VW, VH); }
  }
  const cut = u => { const e = ease(min(1, u / .45)), a = max(0, 1 - max(0, u - .5) / .5); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(VW / 2, VH / 2); ctx.rotate(-.42); ctx.globalAlpha = a; for (const [w, c] of [[74, '#ff1030'], [30, '#ff8a70'], [9, '#fff']]) { ctx.fillStyle = c; const L = 1700 * e; ctx.beginPath(); ctx.moveTo(-850, 0); ctx.quadraticCurveTo(-850 + L / 2, -w * (1 + u), -850 + L, 0); ctx.quadraticCurveTo(-850 + L / 2, w * .4, -850, 0); ctx.fill(); } ctx.restore(); };
  return {
    WHO, intro() { inn = 0; }, reset() { sel = null; out = null; pop = null; inn = inn || 0; }, get busy() { return !!(out || pop || sel?.ok); },
    pick(ks, f, name, bs) { sel = { ks, f, name, bs, t: 0, k: 1, w: ks.map(() => 1), ok: 0 }; flash = .5; },
    // 一般按鈕：原地爆出火星；離開標題（leave）：斬擊＋衝進血月；選角確定：欄位撐滿整個畫面
    press(el, leave, f) { if (G.test) return f(); if (this.busy) return; const r = stage.getBoundingClientRect(), b = el.getBoundingClientRect(), q = local(r, (b.left + b.right) / 2, (b.top + b.bottom) / 2), x = q[0] / q[2] * VW, y = q[1] / q[3] * VH; el.classList.add('go'); Snd.fx(leave ? 'big' : 'hit'); spark(x, y, 34, '#ff9a50', 460); if (sel && el.dataset.i !== undefined) { sel.f = +el.dataset.i; sel.ok = .001; pop = { t: 0, T: .55, f }; } else if (leave) { document.getElementById('ui').classList.add('bye'); out = { t: 0, T: 1.05, f }; Snd.fx('swingH'); } else pop = { t: 0, T: .2, f }; },
    draw(dt, dpr) { t += dt; inn += dt; mx += (tx - mx) * min(1, dt * 4); my += (ty - my) * min(1, dt * 4); ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = 1; sel ? select(dt) : home(dt); parts(dt); flash = max(0, flash - dt * 1.6); if (flash > 0) { ctx.fillStyle = `rgba(255,220,210,${flash})`; ctx.fillRect(0, 0, VW, VH); }
      if (out) { const u = (out.t += dt) / out.T; cut(u); if (u > .55) { ctx.fillStyle = `rgba(${255 - 200 * (u - .55)},${40 - 30 * u | 0},50,${min(1, (u - .55) * 2.6)})`; ctx.fillRect(0, 0, VW, VH); } if (u >= 1) { const f = out.f; out = null; f(); } } else if (pop && (pop.t += dt) >= pop.T) { const f = pop.f; pop = null; f(); } ctx.restore(); },
  };
}
