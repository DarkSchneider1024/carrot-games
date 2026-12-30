// 節奏機關：照固定拍子動，看準時機再過（三部共用）
//   press [x, 地面 y, 寬, 週期, 相位]　天花板壓下來　　swing [x, 掛點 y, 長, 週期, 相位]　大鐘擺斧頭
//   eye [x, 地面 y, 寬]　牆上的眼睛睜開時不能動　　平台 'b0'／'b1'　跟著滴答聲輪流出現
const { sin, abs, max, min, PI, random } = Math, clamp = (v, a, b) => min(b, max(a, v));
const UP = 214, WARN = .85, FALL = .11, HOLD = .5, RISE = 1.1, SHUT = [2.6, 1.7, 3.1, 2.1, 1.5, 2.8], LOOK = 1.45, PRE = .75;
export function createBeat({ G, IMG, ctx, Snd, banner, hurt, glow, ember, hitFoe, foeBox, plBox, hit, crush }) {
  const P = () => G.P, near = (x, d = 760) => abs(x - G.cam.x - 640) < d;
  const tick = (n, x) => near(x, 700) && Snd.tone(n ? 660 : 990, n ? 640 : 980, .07, .1, 'square');
  // 天花板：回傳底面高度與狀態。停在上面 → 抖動警告 → 砸下 → 停住 → 慢慢升回去
  function pressAt(h, t) { const T = h.b, u = ((t + h.c) % T + T) % T, a = T - WARN - FALL - HOLD - RISE; if (u < a) return [UP, 'up', a - u]; let v = u - a; if (v < WARN) return [UP + v * 10, 'warn', v]; v -= WARN; if (v < FALL) return [UP + 8 + (h.y - UP - 8) * (v / FALL) ** 2, 'fall', v]; v -= FALL; if (v < HOLD) return [h.y, 'down', v]; v -= HOLD; return [h.y - (h.y - UP) * (v / RISE), 'rise', v]; }
  const swingAt = (h, t) => { const a = sin((t + h.c) / h.b * 2 * PI) * 1.02; return { a, x: h.x - sin(a) * h.a, y: h.y + Math.cos(a) * h.a, v: Math.cos((t + h.c) / h.b * 2 * PI) }; };
  const beatOn = (m, T, t) => { const u = ((t + (m === 'b1' ? T / 2 : 0)) % T + T) % T; return [u < T * .58, T * .58 - u, u]; };      // 前後各多留一點，兩組會短暫同時存在
  // 換位置要在紅移動之前做，站在上面的人才會跟著掉
  function before() { const R = G.room, p = P();
    for (const q of R.P) if (q.m === 'b0' || q.m === 'b1') { const [on, left] = beatOn(q.m, q.T || 3, R.t); q.lit = on; q.left = left; if (!on && p.on === q) { p.on = null; p.ground = false; } q.y = on ? q.by : 5000; q.px = q.x; q.py = q.y; }
    for (const h of R.H) if (h.k === 'coffin') {
      if (h.x0 === undefined) { h.x0 = h.x; h.vx = 0; h.plat = { m: 'cof', x: h.x, y: h.y - h.b, px: h.x, py: h.y - h.b, w: h.a, bx: h.x, by: h.y - h.b, T: 1 }; R.P.push(h.plat); }
      h.plat.px = h.plat.x; h.plat.py = h.plat.y; h.plat.x = h.x; h.plat.y = h.y - h.b;
    }
  }
  function strike(box, set, dir) {
    const R = G.room; if (!R) return;
    for (const h of R.H) {
      if (h.k === 'lamp' && !h.lit && !set?.has(h) && hit(box, [h.x - 42, h.y - 290, h.x + 42, h.y])) {
        set?.add(h); h.lit = 1; h.lt = 0; Snd.fx('bell', h.x); G.shake = max(G.shake, 5);
        for (let i = 0; i < 18; i++) ember(h.x + (random() - .5) * 44, h.y - 245 + (random() - .5) * 30);
        for (const f of G.foes) if (!f.dead && abs(f.x - h.x) < 360 && abs(f.y - h.y) < 220) { const s = Math.sign(f.x - h.x) || 1; f.st = 'stun'; f.t = 1.6; f.vx = s * 280; hitFoe(f, 12, s); }
      } else if (h.k === 'coffin' && !set?.has(h) && hit(box, [h.x - 8, h.y - h.b - 6, h.x + h.a + 8, h.y])) {
        set?.add(h); h.vx = (dir || P().dir || 1) * 360; h.hitT = .14; Snd.fx('break', h.x + h.a / 2); G.shake = max(G.shake, 4);
        for (let i = 0; i < 8; i++) ember(h.x + h.a / 2 + (random() - .5) * h.a, h.y - 10);
      }
    }
  }
  function step(dt) {
    const R = G.room, p = P(); if (!R || p.dead) return; let b0 = null;
    for (const q of R.P) if (q.m === 'b0' && near(q.bx, 700)) b0 = q; if (b0) { const T = (b0.T || 3) / 2, n = Math.floor(R.t / (T / 3)); if (R.bn !== n) { R.bn = n; Snd.tone(n % 3 ? 720 : 1080, n % 3 ? 700 : 1060, .06, .13, 'square'); } }
    for (const h of R.H) {
      if (h.k === 'press') {
        const [y, st, v] = pressAt(h, R.t), was = h.st2; h.py2 = y; h.st2 = st; if (!near(h.x + h.a / 2)) continue;
        if (st === 'warn') { const n = v / WARN * 3 | 0; if (h.n !== n) { h.n = n; tick(1, h.x + h.a / 2); } if (random() < .5) ember(h.x + random() * h.a, y); } else h.n = -1;
        if (st === 'down' && was !== 'down') { Snd.fx('big', h.x + h.a / 2); Snd.fx('break', h.x + h.a / 2); G.shake = max(G.shake, near(h.x + h.a / 2, 520) ? 11 : 4); for (let i = 0; i < 4; i++) G.fx.push({ k: 'impact', x: h.x + h.a * (i + .5) / 4, y: h.y - 8, s: 170, t: 0, T: .4 }); for (const f of G.foes) if (!f.dead && f.x > h.x - 10 && f.x < h.x + h.a + 10 && f.y > h.y - 260 && f.y < h.y + 20) hitFoe(f, 70, f.x < h.x + h.a / 2 ? -1 : 1); }
        const inX = p.x + 18 > h.x && p.x - 18 < h.x + h.a, top = p.y - 146; if (!inX || top > y || p.y > h.y + 30) continue;
        if (st === 'fall' || st === 'down' && was === 'fall') crush([h.x - 52, h.y]);      // 被壓到：回到這塊天花板前面的空格
        else if (st === 'up' || st === 'warn') { p.y = y + 146; p.vy = max(p.vy, 30); }      // 跳起來頂到
        else { p.x = p.x < h.x + h.a / 2 ? h.x - 19 : h.x + h.a + 19; p.vx = 0; }
      } else if (h.k === 'swing') {
        const s = swingAt(h, R.t); if (!near(h.x, 900)) continue; const sg = Math.sign(s.a); if (h.sg !== sg) { h.sg = sg; Snd.fx('swing', h.x, .9); Snd.hiss(300, 120, .3, .16); }
        if (hit([s.x - 50, s.y - 62, s.x + 50, s.y + 34], plBox())) { const d = s.v > 0 ? -1 : 1; if (hurt(15, d)) { p.vx = d * 620; p.vy = -330; } }
        for (const f of G.foes) if (!f.dead && !(f.sw > G.t) && hit([s.x - 50, s.y - 62, s.x + 50, s.y + 34], foeBox(f))) { f.sw = G.t + 1; hitFoe(f, 40, s.v > 0 ? -1 : 1, 1); }
      } else if (h.k === 'eye') {
        const inX = p.x > h.x && p.x < h.x + h.a; if (!inX) { h.o = max(0, (h.o || 0) - dt * 3); h.et = 0; h.ei = 0; h.ph = 0; h.seen = 0; continue; }
        h.et = (h.et || 0) + dt; const shut = SHUT[(h.ei || 0) % SHUT.length];
        if (h.et < shut) { h.ph = 0; h.o = max(0, h.o - dt * 5); } else if (h.et < shut + PRE) { h.ph = 1; h.o = .22; const n = (h.et - shut) / PRE * 3 | 0; if (h.n !== n) { h.n = n; Snd.tone(300 + n * 130, 290 + n * 130, .12, .2, 'triangle'); } }
        else if (h.et < shut + PRE + LOOK) { if (h.ph !== 2) { h.ph = 2; h.seen = 0; Snd.tone(110, 70, .9, .3, 'sawtooth'); if (!G.flags.tip_eye) { G.flags.tip_eye = 1; banner('畫像睜開眼睛了', '放開所有按鍵，不要動'); } } h.o = min(1, h.o + dt * 9);
          if (h.et > shut + PRE + .16 && !h.seen && p.hurt <= 0 && (abs(p.vx) > 60 || !p.ground || p.act || p.dash > 0)) { h.seen = 1; h.zx = p.x; h.zt = .5; p.dash = 0; if (hurt(14, -p.dir)) { Snd.fx('spark', p.x); G.shake = max(G.shake, 12); } } }
        else { h.et = 0; h.n = -1; h.ei = (h.ei || 0) + 1; }
        h.zt = max(0, (h.zt || 0) - dt);
      } else if (h.k === 'lamp') { if (h.lit) h.lt = min(1, (h.lt || 0) + dt * 2.4); }
      else if (h.k === 'coffin') {
        if (h.x0 === undefined) continue;
        h.hitT = max(0, (h.hitT || 0) - dt);
        if (abs(h.vx) > 2) {
          const lo = h.x0 + (h.c || 0), hi = h.x0 + (h.d || 0), nx = clamp(h.x + h.vx * dt, lo, hi);
          if (nx === lo || nx === hi) h.vx = 0; else h.x = nx;
          h.vx *= Math.pow(.04, dt); if (abs(h.vx) < 8) h.vx = 0;
          if (abs(h.vx) > 80) for (const f of G.foes) if (!f.dead && !(f.cf > G.t) && hit([h.x, h.y - h.b, h.x + h.a, h.y], foeBox(f))) { f.cf = G.t + .5; hitFoe(f, 18, Math.sign(h.vx) || 1, 1); }
        }
        if (h.plat) { h.plat.x = h.x; h.plat.y = h.y - h.b; }
      }
    }
  }
  function drawBack() { const R = G.room; for (const h of R.H) if (h.k === 'eye') { const cx = G.cam.x, o = h.o || 0, n = Math.round(h.a / 430); for (let i = 0; i < n; i++) { const x = h.x + (i + .5) * h.a / n, y = 252; if (abs(x - cx - 640) > 860) continue; const im = o > .5 ? IMG.bt_open : IMG.bt_shut, H = 330; if (o > .5) glow(x, y - 10, 210, '#ff2038', .55 * o); else if (h.ph === 1) glow(x, y - 10, 150, '#ff4050', .35 + .3 * sin(G.t * 34)); if (im) { const w = im.width * H / im.height; ctx.drawImage(im, x - w / 2, y - H / 2, w, H); } else { ctx.fillStyle = '#4a3020'; ctx.fillRect(x - 110, y - 150, 220, 300); ctx.fillStyle = o > .5 ? '#ff2038' : '#1c1218'; ctx.beginPath(); ctx.ellipse(x, y, 70, max(3, 40 * o), 0, 0, 7); ctx.fill(); } } } }
  function draw() {
    const R = G.room; for (const h of R.H) {
      if (h.k === 'press' && near(h.x + h.a / 2, 900)) { const [y, st] = pressAt(h, R.t), im = IMG.bt_press, sx = st === 'warn' ? (random() - .5) * 5 : 0, H = im ? max(y + 40, im.height * h.a / im.width) : y + 40;
        // 地上的影子：越快砸下來越清楚
        ctx.fillStyle = st === 'warn' ? `rgba(255,40,70,${.2 + .16 * sin(G.t * 30)})` : 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(h.x + h.a / 2, h.y + 3, h.a / 2, 9, 0, 0, 7); ctx.fill(); if (st === 'warn') { const g = ctx.createLinearGradient(0, h.y - 210, 0, h.y); g.addColorStop(0, 'rgba(255,40,70,0)'); g.addColorStop(1, `rgba(255,40,70,${.2 + .1 * sin(G.t * 30)})`); ctx.fillStyle = g; ctx.fillRect(h.x, h.y - 210, h.a, 210); }
        if (im) { const ih = im.height * h.a / im.width; for (let b = y; b > -40; b -= ih * .42) { ctx.save(); if (b < y) { ctx.beginPath(); ctx.rect(h.x - 4, -60, h.a + 8, b + 60); ctx.clip(); ctx.drawImage(im, 0, 0, im.width, im.height * .44, h.x + sx, b - ih * .44, h.a, ih * .44 + 1); } else ctx.drawImage(im, h.x + sx, b - ih, h.a, ih); ctx.restore(); if (b === y) b -= ih * .58; } } else { ctx.fillStyle = '#4a4048'; ctx.fillRect(h.x + sx, -40, h.a, H); ctx.fillStyle = '#c03048'; ctx.fillRect(h.x + sx, y - 10, h.a, 10); } }
      else if (h.k === 'swing' && near(h.x, 1000)) { const s = swingAt(h, R.t), im = IMG.bt_axe, H = h.a + 44; ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(s.a); if (im) { const w = im.width * H / im.height; ctx.drawImage(im, -w / 2, 0, w, H); } else { ctx.fillStyle = '#6a5a50'; ctx.fillRect(-7, 0, 14, h.a); ctx.fillStyle = '#c8c4cc'; ctx.beginPath(); ctx.arc(0, h.a, 58, 0, PI); ctx.fill(); } ctx.restore(); }
      else if (h.k === 'eye' && h.zt > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = h.zt * 2; const g = ctx.createLinearGradient(h.zx - 40, 0, h.zx + 40, 0); g.addColorStop(0, '#f000'); g.addColorStop(.5, '#ff5068'); g.addColorStop(1, '#f000'); ctx.fillStyle = g; ctx.fillRect(h.zx - 40, G.cam.y, 80, h.y - G.cam.y); ctx.restore(); }
      else if (h.k === 'lamp' && near(h.x, 900)) {
        ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.beginPath(); ctx.ellipse(h.x, h.y + 2, 34, 6, 0, 0, 7); ctx.fill();
        if (h.lit) { const u = h.lt || 1; glow(h.x, h.y - 255, 210 * u, '#ffba52', .55 * u); glow(h.x, h.y - 255, 90 * u, '#fff0c4', .65 * u); }
        else { const p = .5 + .5 * sin(G.t * 5 + h.x); glow(h.x, h.y - 255, 58 + p * 18, '#ff9a4a', .22 + p * .18); }
        const im = IMG.p_lamp; if (im) { ctx.save(); if (!h.lit) ctx.filter = 'brightness(.62) saturate(.55)'; const w = im.width * 300 / im.height; ctx.drawImage(im, h.x - w / 2, h.y - 292, w, 300); ctx.restore(); }
      }
      else if (h.k === 'coffin' && near(h.x + h.a / 2, 950)) {
        const lo = (h.x0 ?? h.x) + (h.c || 0), hi = (h.x0 ?? h.x) + (h.d || 0) + h.a, sx = h.hitT > 0 ? (random() - .5) * 4 : 0;
        ctx.fillStyle = '#0e1318'; ctx.fillRect(lo, h.y - 4, hi - lo, 6); ctx.fillStyle = '#4e6878'; ctx.fillRect(lo, h.y - 4, hi - lo, 1.5);
        ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.beginPath(); ctx.ellipse(h.x + h.a / 2, h.y + 2, h.a * .56, 7, 0, 0, 7); ctx.fill();
        const x = h.x + sx, y = h.y - h.b, w = h.a, hh = h.b - 10;
        const g = ctx.createLinearGradient(x, y, x, y + hh); g.addColorStop(0, '#5a6e7c'); g.addColorStop(.2, '#3d4c58'); g.addColorStop(1, '#1d252c');
        ctx.fillStyle = g; ctx.strokeStyle = '#0f161c'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.roundRect(x, y, w, hh, [6, 6, 3, 3]); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#89a8ba66'; ctx.lineWidth = 2; ctx.strokeRect(x + 10, y + 12, w - 20, hh - 24);
        ctx.beginPath(); ctx.moveTo(x + w / 2, y + 20); ctx.lineTo(x + w / 2, y + hh - 20); ctx.moveTo(x + w / 2 - 14, y + 34); ctx.lineTo(x + w / 2 + 14, y + 34); ctx.stroke();
        for (const wx of [x + 22, x + w - 22]) { ctx.fillStyle = '#2a221c'; ctx.beginPath(); ctx.arc(wx, h.y - 7, 8, 0, 7); ctx.fill(); ctx.strokeStyle = '#c8a468'; ctx.lineWidth = 2; ctx.stroke(); }
        ctx.fillStyle = 'rgba(200,236,255,.72)'; ctx.fillRect(x + 4, y + 1, w - 8, 3);
      }
    }
  }
  // 滴答平台：不在的時候留一圈淡淡的影子，快消失時會閃
  function plat(q) { if (q.m === 'cof') return 1; if (q.m !== 'b0' && q.m !== 'b1') return 0; const im = IMG[q.m === 'b0' ? 'bt_pa' : 'bt_pb'], bl = q.lit && q.left < .5 && G.t * 14 % 2 < 1, a = q.lit ? bl ? .45 : 1 : .2; if (q.lit) glow(q.x + q.w / 2, q.by + 10, q.w * .55, q.m === 'b0' ? '#ff5a6e' : '#7fb6ff', .3); ctx.save(); ctx.globalAlpha *= a; if (im) { const w = q.w + 26, H = im.height * w / im.width; ctx.drawImage(im, q.x - 13, q.by - H * .2, w, H); } else { ctx.fillStyle = q.m === 'b0' ? '#a02a40' : '#3a5a9a'; ctx.fillRect(q.x, q.by, q.w, 26); } ctx.restore(); return 1; }
  // 眼睛睜開時整個畫面變紅；提燈小徑的林間濃霧（紅與亮起的路燈周圍會透開暖光）
  let fogC = null;
  function over(VW, VH) {
    const R = G.room; if (!R) return;
    for (const h of R.H) if (h.k === 'eye' && h.o > .3) { ctx.fillStyle = `rgba(150,0,24,${.2 * h.o})`; ctx.fillRect(0, 0, VW, VH); }
    if (R.fog) {
      if (!fogC) { fogC = document.createElement('canvas'); fogC.width = VW; fogC.height = VH; }
      const fc = fogC.getContext('2d'), cx = G.cam.x, cy = G.cam.y, p = P();
      fc.globalCompositeOperation = 'source-over'; fc.clearRect(0, 0, VW, VH); fc.fillStyle = 'rgba(7,12,20,.68)'; fc.fillRect(0, 0, VW, VH);
      fc.globalCompositeOperation = 'destination-out';
      const hole = (x, y, r, s = 1) => { const g = fc.createRadialGradient(x, y, r * .18, x, y, r); g.addColorStop(0, `rgba(0,0,0,${s})`); g.addColorStop(.65, `rgba(0,0,0,${s * .55})`); g.addColorStop(1, 'rgba(0,0,0,0)'); fc.fillStyle = g; fc.beginPath(); fc.arc(x, y, r, 0, 7); fc.fill(); };
      if (p) hole(p.x - cx, p.y - 95 - cy, 275, .96);
      for (const h of R.H) if (h.k === 'lamp') { const sx = h.x - cx, sy = h.y - 230 - cy; if (sx < -460 || sx > VW + 460) continue; hole(sx, sy, h.lit ? 430 * (h.lt || 1) : 95, h.lit ? 1 : .42); }
      ctx.drawImage(fogC, 0, 0);
    }
  }
  return { before, step, draw, drawBack, plat, over, strike, pressAt, swingAt, beatOn };
}
