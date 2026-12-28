// 血月魔龍：龍尾關（kind 'dtail'，長尾巴從畫面外伸進來）與最終型態（kind 'demon' form 4，整條龍（二周目最終BOSS））
// 部件座標都用定稿圖 1250×703 的座標（art/dragon/dragon.json）；尾巴是一張拉直的長條圖，沿著曲線切片畫
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a), hit = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
const ease = u => u * u * (3 - 2 * u), GY = 600;
export const TAIL = { hp: 1500, w: 150, h: 200, near: ['slam', 'stab', 'stab', 'sweep'], far: ['stab', 'sweep', 'slam', 'thorns'], p2: ['burrow', 'thorns'], p3: ['burrow', 'rain', 'sweep'] };
const TSTAGE = [['鑿地龍尾', '看地上的紅光，尾巴會從下面刺出來'], ['斷尾之前', '尾巴卡住的時候，就是機會']];
const S = .95, X0 = 800, Y0 = GY + 6 - 690 * S;                                   // 龍的位置：頭在左，身體靠右
const HEAD = [395, 262], HINGE = [352, 318], ARM = [735, 265], FAR = [425, 430], HIP = [900, 470], RUMP = [880, 455], WB = [758, 225], WS = [880, 240], MOON = [535, 426];

export function createDragon({ G, IMG, ctx, Snd, hurt, ember, glow, atk, warn, shot, fx, drop, banner, plBox, START }) {
  const P = () => G.P, go = (b, st, t) => { b.st = st; b.t = b.T = t; b.did = 0; };
  // ───── 尾巴曲線 ─────
  // C＝四個控制點（尾根、兩個彎、尾尖）；回傳等距的點，順序由尾根到尾尖
  function curve(C, n = 44, wob = 0, a = 0) {
    const q = [], m = 90; let L = 0; for (let i = 0; i <= m; i++) { const t = i / m, u = 1 - t, k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t], w = Math.sin(t * Math.PI) * wob; q.push([k[0] * C[0][0] + k[1] * C[1][0] + k[2] * C[2][0] + k[3] * C[3][0] + Math.sin(a * 2.1 + t * 7) * w, k[0] * C[0][1] + k[1] * C[1][1] + k[2] * C[2][1] + k[3] * C[3][1] + Math.cos(a * 1.7 + t * 6) * w]); }
    const d = [0]; for (let i = 1; i <= m; i++) d.push(L += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
    const o = []; for (let i = 0, j = 0; i <= n; i++) { const s = L * i / n; while (j < m - 1 && d[j + 1] < s) j++; const f = (s - d[j]) / (d[j + 1] - d[j] || 1); o.push([q[j][0] + (q[j + 1][0] - q[j][0]) * f, q[j][1] + (q[j + 1][1] - q[j][1]) * f]); }
    o.L = L; return o;
  }
  // 沿曲線切片貼圖。len＝整條尾巴展開多長（尾尖對齊，尾根在畫面外）；0＝整張圖拉滿曲線。H＝圖高
  function strip(o, H, len = 0, flip = 1, img = IMG.dg_tail) {
    if (!img) return; const n = o.length - 1, W = img.width, u0 = len ? 1 - o.L / len : 0, du = (len ? o.L / len : 1) / n, l = o.L / n;
    for (let i = 0; i < n; i++) {
      const [x, y] = o[i], [x1, y1] = o[i + 1], a = Math.atan2(y1 - y, x1 - x), u = clamp(u0 + du * i, 0, 1 - du), ov = i < n - 1 ? .34 : 0, sw = Math.min(W * du * (1 + ov), W - u * W);
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(1, flip); ctx.drawImage(img, u * W, 0, sw, img.height, 0, -H / 2, sw / (W * du) * l, H); ctx.restore();
    }
  }
  const near = (b, T, r, dt) => { const k = 1 - Math.exp(-r * dt); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) b.C[i][j] += (T[i][j] - b.C[i][j]) * k; };
  // 曲線上看得見的部分，換成一串方塊（打得到、也會撞人）
  const boxes = (o, r0, r1, from = 0) => { const z = []; for (let i = Math.floor(from * (o.length - 1)); i < o.length; i++) { const [x, y] = o[i], r = r0 + (r1 - r0) * i / (o.length - 1); if (x > -20 && x < 1940 && y - r < GY && y > -60) z.push([x - r, y - r, x + r, Math.min(y + r, GY)]); } return z; };
  const crash = (x, s = 520) => { G.shake = 22; Snd.fx('big'); fx('impact', x, 580, s, .5); for (let i = 0; i < 16; i++) ember(x + rnd(-60, 60), rnd(540, 600)); };
  const quakes = (x, v, ss = [-1, 1]) => { for (const s of ss) shot({ k: 'quake', x: x + s * 100, y: GY, vx: s * v, r: 34, t: 2.2, dmg: 14 }); };

  // ═════ 龍尾關 ═════
  const REST = b => { const p = P(), x = clamp(p.x + 420, 620, 1500); return [[2090, 860], [1800, 60 + Math.sin(b.a * .9) * 50], [x + 330, 640], [x + Math.sin(b.a * 1.3) * 60, 270 + Math.sin(b.a * 1.9) * 46]]; };
  function tail(old) { const b = { k: 'boss', kind: 'dtail', ...TAIL, x: 1300, y: 420, vx: 0, vy: 0, dir: -1, st: 'idle', t: 1.2, T: 1, a: 0, flash: 0, poise: 0, phase: 1, wait: 9, last: '', arm: 0, tilt: 0, vis: 1, mx: TAIL.hp, nm: '血月魔龍　龍尾', lim: 190, C: [[2300, 900], [2200, 60], [2150, 560], [2100, 300]] }; b.danger = () => 0; b.o = curve(b.C); return b; }
  const TW = { slam: .95, stab: .8, sweep: .8, thorns: .7, burrow: .9, rain: .8 };
  function tailUpd(b, dt) {
    b.a += dt; b.flash = Math.max(0, b.flash - dt); const p = P(), fast = b.phase > 1 ? .84 : 1; let T = REST(b), r = 3.2, wob = 14, live = 0;
    if (b.wait > 0) { b.wait -= dt; near(b, T, 2, dt); b.o = curve(b.C, 44, wob, b.a); return place(b); }
    b.t -= dt; const ph = b.hp < b.mx * .33 ? 3 : b.hp < b.mx * .67 ? 2 : 1;
    if (ph > b.phase) { b.phase = ph; b.poise = 0; G.shots = []; banner(...TSTAGE[ph - 2]); go(b, 'rage', 1.3); G.shake = 20; Snd.fx('big'); Snd.tone(110, 60, 1.1, .5, 'sawtooth'); for (const x of [-60, 60]) drop(p.x + x, 420, 'heart'); }
    if (b.st === 'idle') { if (b.t <= 0) { let q = (p.x > 1000 ? b.near : b.far).concat(b.phase > 1 && b.p2 || [], b.phase > 2 && b.p3 || []).filter(m => m !== b.last); if (b.fresh !== b.phase && b.phase > 1) { b.fresh = b.phase; q = ['burrow']; } b.mv = b.last = q[Math.random() * q.length | 0]; b.tx = clamp(p.x, 90, 1700); b.n = 0; go(b, 'wind', TW[b.mv] * fast); Snd.fx('warn'); } }
    else if (b.st === 'wind') {
      const m = b.mv, u = 1 - b.t / b.T; r = 7; if (m === 'stab' && b.t > .24) b.tx += (clamp(p.x, 60, 1780) - b.tx) * Math.min(1, dt * 9);
      if (m === 'slam') T = [[2090, 860], [1820, -140], [b.tx + 640, -210], [b.tx - 60, 60 - 40 * u]];
      else if (m === 'stab') T = [[2090, 860], [1800, -260], [b.tx + 170, -60], [b.tx, 215 - 45 * u]];
      else if (m === 'sweep') T = [[2090, 860], [1960, 60], [1980, 470], [1770, 535]];
      else if (m === 'burrow') T = [[2090, 860], [1900, 60], [1560, 200], [1540, 760 * ease(u)]];
      else { T = [[2090, 860], [1800, 120], [b.tx + 720, 560], [b.tx + 460, 200]]; wob = 26; }
      if (b.t <= 0) tailAct(b, m, fast);
    } else if (b.st === 'act') {
      const m = b.mv, u = 1 - b.t / b.T;
      if (m === 'slam') { r = 26; wob = 3; T = [[2090, 860], [1750, 505], [b.tx + 560, 535], [b.tx - 150, 566]]; if (u > .3 && !b.sl) { b.sl = 1; crash(b.tx, 560); fx('impact', b.tx + 480, 580, 460, .5); quakes(b.tx - 130, 420, [-1]); } live = u < .62 ? .1 : 0; if (b.t <= 0) { b.sl = 0; go(b, 'rest', 1.55 * fast); } }
      else if (m === 'stab') { r = 34; wob = 2; T = [[2090, 860], [1800, -260], [b.tx + 150, -40], [b.tx, 588]]; if (u > .4 && !b.sl) { b.sl = 1; crash(b.tx, 380); if (b.phase > 1) quakes(b.tx, 330); } live = u < .75 ? .66 : 0; if (b.t <= 0) { b.sl = 0; if (++b.n < b.phase) { b.tx = clamp(p.x, 60, 1780); go(b, 'wind', .5); Snd.fx('warn'); } else go(b, 'rest', 1.45 * fast); } }
      else if (m === 'sweep') { const s = b.back ? 1 - u : u, x = 1770 - 1700 * ease(s); r = 40; wob = 2; T = [[2090, 860], [1960, 60], [x + 520, 490], [x, 548]]; live = .72; if (Math.random() < .8) ember(b.C[3][0], 592); if (b.t <= 0) { if (b.phase > 1 && !b.back) { b.back = 1; go(b, 'act', .95); Snd.fx('dash'); } else { b.back = 0; go(b, 'rest', 1.25 * fast); } } }
      else if (m === 'burrow') {
        // 每 1.05 秒從玩家腳下刺出來一次；前 .55 秒只有地面紅光
        const k = Math.floor((b.T - b.t) / 1.05), v = (b.T - b.t) - k * 1.05; if (k !== b.n) { b.n = k; b.tx = clamp(p.x + p.vx * .18, 70, 1500); b.did = 0; b.sl = 0; Snd.fx('warn'); }
        const up = v < .55 ? 0 : Math.min(1, (v - .55) / .1) * (v > .92 ? 1 - (v - .92) / .13 : 1); wob = 0; b.up = up; b.C = [[1980, 1000], [b.tx + 500, 1150], [b.tx + 26, 1000], [b.tx, 760 - 590 * up]]; if (up > .3 && !b.sl) { b.sl = 1; crash(b.tx, 360); } live = up > .3 ? .5 : 0;
        if (b.t <= 0) { b.C = [[2090, 860], [1900, 900], [1400, 900], [1250, 700]]; b.sl = 0; go(b, 'rest', 1.3 * fast); }
      } else { T = [[2090, 860], [1800, 120], [b.tx + 720, 560], [b.tx + 460, 230 + Math.sin(b.a * 26) * 30]]; r = 12; if (b.t <= 0) go(b, 'rest', .95 * fast); }
    } else if (b.st === 'rest') {
      const m = b.mv; r = 9; wob = 4; if (m === 'slam') T = [[2090, 860], [1750, 505], [b.tx + 560, 535], [b.tx - 150, 566 - 3 * Math.sin(b.a * 30)]]; else if (m === 'stab') T = [[2090, 860], [1800, -200], [b.tx + 150 + Math.sin(b.a * 22) * 14, 40], [b.tx, 588]]; else T = [[2090, 860], [1750, 330], [1400, 600], [clamp(p.x + 190, 420, 1300), 520]];
      if (b.t <= 0) go(b, 'idle', rnd(.35, .8) * fast);
    } else if (b.st === 'stagger') { r = 8; wob = 5; T = [[2090, 860], [1750, 500], [1250, 540], [760, 566]]; if (b.t <= 0) { b.poise = 0; go(b, 'idle', .4); } }
    else if (b.st === 'rage') { r = 9; wob = 30; T = [[2090, 860], [1800, -120], [1500, 200], [1150, 90 + Math.sin(b.a * 16) * 60]]; if (b.t <= 0) go(b, 'idle', .3); }
    if (!(b.st === 'act' && b.mv === 'burrow')) near(b, T, r, dt); b.o = curve(b.C, 44, wob, b.a);
    if (live && !b.did) { const bx = plBox(); for (const z of boxes(b.o, 72, 26, live)) if (hit(z, bx)) { b.did = hurt(b.mv === 'sweep' ? 17 : 20, Math.sign(p.x - (z[0] + z[2]) / 2) || -1); break; } }
    place(b);
  }
  function tailAct(b, m, fast) {
    b.sl = 0; b.back = 0; if (m === 'slam') { go(b, 'act', .5); Snd.fx('swingH'); } else if (m === 'stab') { go(b, 'act', .32); Snd.fx('swingH'); } else if (m === 'sweep') { go(b, 'act', 1.05); Snd.fx('dash'); }
    else if (m === 'burrow') { b.n = -1; go(b, 'act', 1.05 * (2 + b.phase)); }
    else if (m === 'thorns') { go(b, 'act', .7); Snd.fx('swing'); const [x, y] = b.C[3], p = P(), a0 = Math.atan2(p.y - 80 - y, p.x - x), n = 3 + b.phase; for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * .2 + j * .1; shot({ k: 'thorn', red: 1, x, y, vx: Math.cos(a) * 470, vy: Math.sin(a) * 470, r: 15, t: 3, dmg: 13, wait: j * .42 }); } }
    else { go(b, 'act', .9); START.meteor(b); go(b, 'act', .9); }
  }
  // 血條、受擊字和火花要用的位置：離玩家最近、看得見的那一節
  function place(b) { const p = P(), z = tailZones(b); let m = null, d = 1e9; for (const q of z) { const e = Math.hypot((q[0] + q[2]) / 2 - p.x, ((q[1] + q[3]) / 2 - p.y + 80) * .6); if (e < d) { d = e; m = q; } } b.near1 = m || [1880, 200, 1900, 260]; b.x = clamp((b.near1[0] + b.near1[2]) / 2, 60, 1840); b.y = b.near1[3]; }
  const tailZones = b => b.st === 'act' && b.mv === 'burrow' && !b.up ? [] : boxes(b.o, 88, 40);
  function tailDraw(b) {
    const w = b.st === 'wind', m = b.mv;
    if (w && m === 'slam') for (let x = b.tx - 130; x < 1900; x += 190) warn(x, 210, 602, .8); if (w && m === 'stab') warn(b.tx, 190); if (w && m === 'sweep') for (let i = 0; i < 7; i++) warn(140 + i * 270, 250, 602, .7); if (b.st === 'act' && m === 'burrow') warn(b.tx, 200);
    ctx.save(); ctx.beginPath(); ctx.rect(-200, -400, 2500, GY + 404); ctx.clip(); const o = b.o, hot = b.st === 'rest' || b.st === 'stagger';
    for (const i of [30, 36, 41]) glow(o[i][0], o[i][1], hot ? 120 : 84, hot ? '#ffb0a0' : '#ff1c40', (hot ? .6 : .26) + .1 * b.phase + .1 * Math.sin(b.a * 5 + i));
    if (b.flash > 0) ctx.filter = 'brightness(1.8)'; strip(o, 350, 2250, -1); ctx.filter = 'none';
    ctx.globalCompositeOperation = 'lighter'; for (const i of [30, 36, 41]) glow(o[i][0], o[i][1], hot ? 50 : 30, '#ff3050', .35 + .1 * b.phase); ctx.restore();
    if (b.st === 'act' && m === 'burrow' && b.up) for (let i = 0; i < 2; i++) ember(b.tx + rnd(-50, 50), 594);
  }

  // ═════ 整條龍 ═════
  const wx = x => X0 + x * S, wy = y => Y0 + y * S, DW = { claw: .8, bite: .62, breath: .95, tstab: .85, gust: .8, meteor: .85, pillars: .8, lava: .9 };
  const POSE = () => ({ dx: 0, lean: 0, head: 0, jaw: .3, arm: 0, far: 0, wing: 0, T: null });
  function init(b) { b.y = GY; b.x = wx(MOON[0]); b.dir = -1; b.w = 150; b.h = 300; b.hp = b.mx; b.q = POSE(); b.near = ['claw', 'bite', 'tstab', 'claw']; b.far = ['breath', 'tstab', 'gust', 'meteor']; b.C = null; b.tx = 600; b.nm = '血月魔龍'; b.sub = '血月惡魔與金月龍　合體'; b.danger = () => 0; G.room.P = G.room.P.filter(p => p.x < 900); if (!G.room.P.some(p => p.dg)) G.room.P.push({ m: undefined, dg: 1, px: 690, py: 400, x: 690, y: 400, w: 210, bx: 690, by: 400, ax: 0, ay: 0, T: 0 }); return b; }
  function upd(b, dt) {
    b.a += dt; b.flash = Math.max(0, b.flash - dt); const p = P(), Q = POSE(); let r = 6, tr = 4; Q.head = Math.sin(b.a * 1.3) * .035; Q.jaw = .3 + Math.sin(b.a * 1.6) * .05; Q.lean = Math.sin(b.a * 1.1) * .008; Q.T = [1010 + 110 * Math.sin(b.a * .8), -60 + 46 * Math.sin(b.a * 1.3)];
    if (p.x > 1330) p.x = Math.max(1330, p.x - 900 * dt);                                             // 龍的身體擋住右邊
    if (b.wait > 0) { b.wait -= dt; Q.jaw = 0; Q.head = .16; b.poseTo?.(Q); mix(b, Q, 5, 3, dt); return; }
    b.t -= dt; const half = b.hp < b.mx * .55, fast = half ? .84 : 1; const m = b.mv;
    if (half && b.phase === 1) { b.phase = 2; b.poise = 0; G.shots = []; banner('血月魔龍', '月亮在牠胸口燒起來了'); go(b, 'rage', 1.6); G.shake = 26; Snd.fx('big'); Snd.tone(150, 50, 1.6, .55, 'sawtooth'); for (const x of [-60, 60]) drop(p.x + x, 420, 'heart'); }
    if (b.st === 'idle') { if (b.t <= 0) { const q = (p.x > 820 ? b.near : b.far).concat(half ? ['pillars', 'lava', 'breath'] : []).filter(k => k !== b.last); b.mv = b.last = q[Math.random() * q.length | 0]; b.tx = p.x; b.n = 0; go(b, 'wind', DW[b.mv] * fast); Snd.fx('warn'); } }
    else if (b.st === 'wind') {
      const u = ease(1 - b.t / b.T); if (m === 'claw') { Q.arm = -.34 * u; Q.lean = .05 * u; Q.head = .1 * u; Q.dx = 40 * u; } else if (m === 'bite') { Q.dx = 70 * u; Q.head = .24 * u; Q.jaw = .05; } else if (m === 'breath') { Q.head = .26 * u; Q.jaw = .42 - .3 * u; Q.lean = .03 * u; } else if (m === 'gust') { Q.wing = -.42 * u; Q.lean = .04 * u; } else if (m === 'tstab') { if (b.t > .24) b.tx += (clamp(p.x, 60, 1250) - b.tx) * Math.min(1, dt * 8); Q.T = [(b.tx - X0) / S, (170 - Y0) / S]; tr = 8; Q.lean = -.02; } else { Q.head = .3 * u; Q.jaw = 0; Q.lean = .05 * u; }
      if (b.t <= 0) start(b, m);
    } else if (b.st === 'act') {
      const u = 1 - b.t / b.T; r = 26;
      if (m === 'claw') { Q.arm = .66; Q.dx = -230; Q.lean = -.03; if (u > .28 && !b.sl) { b.sl = 1; const x = wx(420) - 210; crash(x, 620); quakes(x, 430, [-1]); if (half) shot({ k: 'quake', x: x - 60, y: GY, vx: -430, r: 34, t: 2.4, dmg: 14, wait: .4 }); } if (!b.did && u < .7 && hit([wx(230) - 210, 330, wx(800) - 210, GY], plBox())) b.did = hurt(21, -1); if (b.t <= 0) { b.sl = 0; go(b, 'rest', 1.35 * fast); } }
      else if (m === 'bite') { Q.dx = -330; Q.head = -.3; Q.jaw = u < .55 ? 0 : .5; if (u > .55 && !b.sl) { b.sl = 1; Snd.fx('hit'); G.shake = 12; } if (!b.did && hit(headBox(b), plBox())) b.did = hurt(20, -1); if (b.t <= 0) { b.sl = 0; go(b, 'rest', 1.35 * fast); } }
      else if (m === 'breath') { Q.head = .16 - .42 * ease(u); Q.jaw = 0; r = 8; const k = (b.T - b.t) / .075 | 0; while (b.n < k) { b.n++; const [x, y] = mouth(b), a = Math.PI - .1 - .62 * ease(u) + rnd(-.05, .05); shot({ k: 'fball', x, y, vx: Math.cos(a) * 620, vy: Math.sin(a) * 620, r: 20, t: 2.4, dmg: 14 }); if (b.n % 4 === 1) Snd.fx('fire', x, .7); } G.shake = Math.max(G.shake, 5); if (b.t <= 0) go(b, 'rest', 1.4 * fast); }
      else if (m === 'gust') { Q.wing = .5 * Math.sin(b.a * 13); if (!(p.dash > 0)) p.x = Math.max(60, p.x - 215 * dt); if (Math.random() < .7) ember(p.x + rnd(100, 500), rnd(330, 590)); if (b.t <= 0) go(b, 'rest', 1 * fast); }
      else if (m === 'tstab') { Q.T = [(b.tx - X0) / S, (586 - Y0) / S]; tr = 34; if (u > .4 && !b.sl) { b.sl = 1; crash(b.tx, 380); if (half) quakes(b.tx, 330); } if (!b.did && u < .75 && b.o) for (const z of boxes(b.o, 30, 22, .7)) if (hit(z, plBox())) { b.did = hurt(19, Math.sign(p.x - b.tx) || -1); break; } if (b.t <= 0) { b.sl = 0; if (++b.n < (half ? 3 : 2)) { b.tx = clamp(p.x, 60, 1250); go(b, 'wind', .55); Snd.fx('warn'); } else go(b, 'rest', 1.3 * fast); } }
      else { Q.head = .3; Q.jaw = 0; r = 8; if (b.t <= 0) go(b, 'rest', 1.2 * fast); }
    } else if (b.st === 'rest') { Q.head = -.2 + Math.sin(b.a * 5) * .02; Q.jaw = .12 + Math.sin(b.a * 7) * .05; Q.lean = -.035; Q.dx = m === 'bite' || m === 'claw' ? -190 : -90; if (m === 'tstab') { Q.T = [(b.tx - X0) / S, (586 - Y0) / S]; tr = 10; } r = 5; if (b.t <= 0) go(b, 'idle', rnd(.35, .8) * fast); }
    else if (b.st === 'stagger') { Q.head = -.34; Q.jaw = .06; Q.lean = -.06; Q.dx = -150; Q.wing = .3; Q.arm = .12; r = 6; if (b.t <= 0) { b.poise = 0; go(b, 'idle', .4); } }
    else if (b.st === 'rage') { Q.head = .3 + Math.sin(b.a * 34) * .02; Q.jaw = -.04; Q.lean = .06; Q.wing = -.35; if (b.t <= 0) go(b, 'idle', .3); }
    mix(b, Q, r, tr, dt); b.x = wx(MOON[0]) + b.q.dx; b.y = wy(MOON[1]) + 60;
  }
  function start(b, m) { b.sl = 0; b.n = m === 'tstab' ? b.n : 0; if (m === 'claw') { go(b, 'act', .44); Snd.fx('swingH'); } else if (m === 'bite') { go(b, 'act', .42); Snd.fx('dash'); } else if (m === 'breath') { go(b, 'act', 1.55); Snd.tone(120, 70, 1.4, .4, 'sawtooth'); } else if (m === 'gust') { go(b, 'act', 1.5); Snd.fx('big'); for (let i = 0; i < (b.phase > 1 ? 3 : 2); i++) shot({ k: 'moon', x: wx(330), y: GY - (i % 2 ? 215 : 70), vx: -600, t: 2.6, wait: .3 + i * .42, dmg: 15 }); } else if (m === 'tstab') { go(b, 'act', .34); Snd.fx('swingH'); } else { START[m](b); go(b, 'act', 1.1); G.shake = 14; Snd.tone(150, 60, 1.1, .5, 'sawtooth'); } }
  function mix(b, Q, r, tr, dt) {
    const k = 1 - Math.exp(-r * dt), q = b.q; for (const n in q) if (n !== 'T') q[n] += (Q[n] - q[n]) * k; const [tx, ty] = Q.T, rx = RUMP[0], ry = RUMP[1];
    // 平常尾巴在背後往上繞成 S；要刺人時從背上翻過去
    const over = clamp((760 - tx) / 300, 0, 1), T = [[rx, ry], [rx + 390 - 150 * over, ry + 210 - 430 * over], [rx + 330 - (330 + rx - tx - 130) * over, ry - 330 - 330 * over], [tx, ty]]; if (!b.C) b.C = T.map(v => [...v]); const e = 1 - Math.exp(-tr * dt); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) b.C[i][j] += (T[i][j] - b.C[i][j]) * e;
    b.o = curve(b.C.map(([x, y], i) => [wx(x) + q.dx * (i < 2 ? 1 : 0), wy(y)]), 48, 8, b.a);
  }
  // 部件上的點換成畫面座標（跟著身體前傾、頭部轉動）
  const rot = ([x, y], [cx, cy], a) => { const c = Math.cos(a), s = Math.sin(a); return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]; };
  const body = (b, v) => { const q = rot(v, HIP, b.q.lean); return [wx(q[0]) + b.q.dx, wy(q[1])]; }, onHead = (b, v) => body(b, rot(v, HEAD, b.q.head)), mouth = b => onHead(b, [215, 385]);
  const headBox = b => { const [x, y] = onHead(b, [255, 345]); return [x - 140, y - 115, x + 125, Math.min(GY, y + 120)]; }, moonBox = b => { const [x, y] = body(b, MOON); return [x - 62, y - 62, x + 62, y + 62]; };
  const zones = b => b.kind === 'dtail' ? tailZones(b) : [moonBox(b), headBox(b), ...(b.mv === 'claw' && /act|rest/.test(b.st) ? [[wx(420) - 230, 400, wx(700) - 180, GY]] : []), ...(b.mv === 'tstab' && b.st === 'rest' && b.o ? boxes(b.o, 34, 30, .72) : [])];
  function draw(b) {
    const M = IMG.dg || {}, q = b.q, inn = G.boss === b ? clamp((G.morph || 0) / 1.7, 0, 1) : 0, part = (n, r = 0, piv = [0, 0], o = {}) => { const i = IMG['dg_' + (o.img || n)], m = M[n]; if (!i || !m) return; ctx.save(); ctx.translate(piv[0] + (o.x || 0), piv[1] + (o.y || 0)); ctx.rotate(r); ctx.scale(o.sx ?? 1, o.sy ?? 1); ctx.drawImage(i, m.x - piv[0], m.y - piv[1], m.w, m.h); ctx.restore(); };
    if (b.st === 'wind') { if (b.mv === 'claw') { for (let i = 0; i < 3; i++) warn(wx(300) - 150 + i * 170, 210); } if (b.mv === 'bite') for (let i = 0; i < 2; i++) warn(wx(150) - 270 + i * 190, 220); if (b.mv === 'tstab') warn(b.tx, 190); }
    ctx.save(); if (inn) { ctx.translate(ease(inn) * 900, 0); G.shake = Math.max(G.shake, 6); }
    ctx.fillStyle = '#0008'; ctx.beginPath(); ctx.ellipse(wx(640) + q.dx * .6, GY + 4, 560, 16, 0, 0, 7); ctx.fill(); glow(wx(560), 330, 620, '#c00c2a', b.phase > 1 ? .4 : .26);
    if (b.flash > 0) ctx.filter = 'brightness(1.7)'; const fl = Math.sin(b.a * 1.9), front = b.o && b.C[3][0] < 560;
    const base = f => { ctx.save(); ctx.translate(X0 + q.dx, Y0); ctx.scale(S, S); f(); ctx.restore(); }, lean = f => base(() => { ctx.translate(HIP[0], HIP[1]); ctx.rotate(q.lean); ctx.translate(-HIP[0], -HIP[1]); f(); });
    lean(() => { const w = q.wing, br = 1 - .07 * (fl + 1) / 2 - Math.max(0, w) * .22; ctx.save(); ctx.translate(-168, 16); part('wing_big', w * .8 + .03 * fl, WB, { sx: -.86, sy: .86 * br, img: 'wing_big_d' }); ctx.translate(-96, 13); part('wing_small', w * .6 + .03 * fl, WS, { sx: -.86, sy: .86 * br, img: 'wing_small_d', x: -90 }); ctx.restore(); part('wing_small', -w * .6 - .03 * fl, WS, { sy: br }); part('wing_big', -w * .8 - .035 * fl, WB, { sy: br }); });
    if (b.o && !front) strip(b.o, 150); base(() => { part('legs'); part('arm_far', q.far, FAR); }); lean(() => { part('torso', 0, [0, 0]); }); const mo = body(b, MOON), c = b.st === 'rest' || b.st === 'stagger'; glow(mo[0], mo[1], c ? 170 : 105, c ? '#ffd0c0' : '#ff2a48', c ? .8 : .42 + .16 * Math.sin(b.a * 5));
    lean(() => { ctx.save(); ctx.translate(HEAD[0], HEAD[1]); ctx.rotate(q.head); ctx.translate(-HEAD[0], -HEAD[1]); part('jaw', q.jaw, HINGE); part('head_up'); ctx.restore(); part('arm_near', q.arm, ARM, { sy: 1 + Math.max(0, q.arm) * .22 }); });
    if (b.o && front) strip(b.o, 150); ctx.filter = 'none'; if (/wind|act/.test(b.st) && /breath|meteor|pillars|lava/.test(b.mv)) { const [x, y] = mouth(b); glow(x + 30, y - 20, 130, '#ff7a30', .8); } ctx.restore();
  }
  return { tail, tailUpd, tailDraw, init, upd, draw, zones };
}
