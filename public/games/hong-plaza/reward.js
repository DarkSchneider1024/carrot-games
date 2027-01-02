// 獎勵與成長：招式分章學會、邊玩邊教、過節評價與回血、隱藏門與寶箱、追逐與限時
import { drawText, title as bigTitle } from './hud.js?v=88';
import { NAMES, HEROES } from './outfit.js?v=88';
// 在哪一章學會；之後的章節一開始就會
export const SK = { ult: 0, check: 1, storm: 1, mill: 2, hyaku: 3 };
const GIFT = { hp: ['月之淚', '體力上限增加了'], pw: ['月之碎片', '所有招式傷害提高 3%'] };
const HID = {   // 指定隱藏門位置；沒指定的房間自動挑一個不在主要路線上的平台
  plaza: [2660, 320] };
const horiz = D => D.h < 1000;
// 音樂盒：每關最多三個；關主門前那個補滿，其他只補一點
function boxes(D, boss) {
  const sv = D.items.filter(i => i[0] === 'save'), v = horiz(D), k = i => v ? i[1] : D.down ? i[2] : -i[2]; sv.sort((a, b) => k(a) - k(b)); let keep = sv;
  if (sv.length > 3) { const m = (k(sv[0]) + k(sv[sv.length - 1])) / 2, mid = sv.slice(1, -1).sort((a, b) => Math.abs(k(a) - m) - Math.abs(k(b) - m))[0]; keep = [sv[0], mid, sv[sv.length - 1]]; }
  D.items = D.items.filter(i => i[0] !== 'save' || keep.includes(i)); if (boss) { const d = boss, b = keep.slice().sort((a, b) => Math.hypot(a[1] - d.x, a[2] - d.y) - Math.hypot(b[1] - d.x, b[2] - d.y))[0]; if (b) b[3] = 'full'; }
}
function spot(id, D) {
  if (HID[id]) return HID[id]; const v = horiz(D);
  const ok = D.P.filter(p => !p[5] && !p[6] && p[2] >= 170 && p[1] >= (v ? 300 : 420) && (id !== 'c5' || p[1] >= 440)).map(p => [p[0] + p[2] / 2, p[1]]).filter(([x, y]) => (!v || x > 900 && x < D.w - 500) && !D.S.some(s => s[4] !== undefined ? false : x > s[0] - 70 && x < s[0] + s[2] + 70 && s[1] < y - 4 && s[1] + s[3] > y - 210) && !D.P.some(q => Math.abs(q[0] + q[2] / 2 - x) < q[2] / 2 + 60 && q[1] < y - 4 && q[1] > y - 200)
    && !(D.haz || []).some(h => /^(press|eye)$/.test(h[0]) ? x > h[1] - 60 && x < h[1] + h[3] + 60 : h[0] === 'swing' && Math.abs(h[1] - x) < 330) && !(D.haz || []).some(h => h[0] === 'fire' && Math.abs(h[1] - x) < 150 && h[2] > y - 20 && h[2] < y + 260) && !(D.haz || []).some(h => h[0] === 'fall' && Math.abs(h[1] - x) < 140 && h[2] < y && h[2] > y - 460) && !(D.haz || []).some(h => h[0] === 'spike' && x > h[1] - 60 && x < h[1] + h[3] + 60 && Math.abs(h[2] - y) < 60) && !D.doors.some(d => Math.abs(d.x - x) < 260 && Math.abs(d.y - y) < 260) && !D.items.some(i => !['candle'].includes(i[0]) && Math.abs(i[1] - x) < 110 && Math.abs(i[2] - y) < 40) && !(D.amb || []).some(a => x > a.x - 60 && x < a.x + a.w + 60) && !D.foes.some(f => f[3] && Math.abs(f[1] - x) < 450 && Math.abs(f[2] - y) < 220));
  if (!ok.length) { const badSp = (x, y) => (D.haz || []).some(h => h[0] === 'spike' && x > h[1] - 70 && x < h[1] + h[3] + 70 && Math.abs(h[2] - y) < 60 || h[0] === 'fire' && Math.abs(h[1] - x) < 150 && h[2] > y - 20 && h[2] < y + 260 || h[0] === 'fall' && Math.abs(h[1] - x) < 140 && h[2] < y && h[2] > y - 460) || (D.amb || []).some(a => x > a.x - 60 && x < a.x + a.w + 60) || D.doors.some(d => Math.abs(d.x - x) < 260 && Math.abs(d.y - y) < 260) || D.foes.some(f => f[3] && Math.abs(f[1] - x) < 450 && Math.abs(f[2] - y) < 170); const safe = [], any = []; for (const s of D.S) { if (s[4] || s[2] <= 500 || s[1] < 400) continue; any.push([s[0] + s[2] * .62, s[1]]); for (const r of [.62, .35, .78, .22, .86]) { const x = s[0] + s[2] * r; if (!badSp(x, s[1])) { safe.push([x, s[1]]); break; } } } const g = safe.length ? safe : any; return g[g.length >> 1]; }
  let n = 0; for (const c of id) n = n * 31 + c.charCodeAt(0) >>> 0; const L = ok.sort((a, b) => a[1] - b[1]).slice(0, Math.max(1, Math.ceil(ok.length * .6))); return L[n % L.length];
}
export function setupRewards(ROOMS, CHAPTERS) {
  const clearDoors = D => {
    const fly = k => /^(bat|wraith|bird)$/.test(k), nearD = (f, d) => Math.abs(f[1] - d.x) < (fly(f[0]) ? 460 : 425) && Math.abs(f[2] - d.y) < (fly(f[0]) ? 320 : 170), bad = (k, x, y) => D.doors.some(d => nearD([k, x, y], d)) || (D.haz || []).some(h => h[0] === 'spike' && x > h[1] - 40 && x < h[1] + h[3] + 40);
    const out = [];
    for (const f of D.foes) {
      if (f[3] || !D.doors.some(d => nearD(f, d))) { out.push(f); continue; }
      const d = D.doors.find(q => nearD(f, q)), fl = fly(f[0]), s = !fl && (D.S.find(q => !q[4] && q[1] === f[2] && f[1] >= q[0] && f[1] <= q[0] + q[2]) || D.P.find(q => q[1] === f[2] && f[1] >= q[0] && f[1] <= q[0] + q[2]));
      const lo = s ? s[0] + 60 : 120, hi = s ? s[0] + s[2] - 60 : D.w - 120, r = fl ? 480 : 440;
      const cand = [d.x - r, d.x + r, d.x - 360, d.x + 360].filter(nx => nx >= lo && nx <= hi && !bad(f[0], nx, f[2]) && !out.some(o => Math.abs(o[1] - nx) < 110 && Math.abs(o[2] - f[2]) < 60));
      if (cand.length) out.push([f[0], Math.round(cand[0]), f[2]]);
    }
    D.foes = out;
  };
  for (const c of CHAPTERS) { let n = 0; for (const id of c.rooms || []) { const D = ROOMS[id]; if (D.boss) continue; boxes(D, D.doors.find(d => ROOMS[d.to]?.boss));
    const s = spot(id, D); if (s) { const [x, y] = s, gift = n++ % 2 ? 'pw' : 'hp', X = id + '~'; D.hid = 1; D.items = D.items.filter(i => !(i[0] === 'candle' && Math.abs(i[1] - x) < 90 && Math.abs(i[2] - y) < 20)); D.items.push(['rift', x, y]);
      D.doors.push({ x, y, to: X, at: [230, 600], dir: 1, up: 1, need: 'rift_' + id, hid: 1, label: '月光密室　按 ↑ 進入' });
      ROOMS[X] = { name: '月光密室', sub: '有人把東西藏在這裡', w: 1280, h: 720, bg: 'bg_x', tone: '#0c1020', led: D.led, music: D.music, petal: .3, open: 1, secret: id, S: [[0, 600, 1280, 200]], P: [], haz: [], deco: [], foes: [], say: [], items: [['candle', 480, 600, 'heart'], ['chest', 820, 600, gift], ['candle', 1090, 600, 'energy']], doors: [{ x: 120, y: 600, to: id, at: [x, y], dir: 1, up: 1, label: '回去　按 ↑ 離開' }] }; }
    clearDoors(D); } }
}
export function createReward({ G, IMG, ctx, VW, VH, Snd, glow, petal, banner, hurt, floorAt, spawn, drawFoe, tutor, isTouch, ember, unlockOutfit, setHero }) {
  const has = k => !G.learn || !!G.tut || G.ch > SK[k] || !!G.flags['sk_' + k] || !(k in SK), names = () => NAMES[G.hero] || NAMES.hong;
  G.has = has; let ok = 0, okT = '', cur = null;
  const kills = () => G.run?.k || 0, act = (...a) => () => a.includes(G.P.act);
  // 邊玩邊教：[名稱, 說明（沒寫就用操作教學的）, 做到了沒]
  const C = { walk: ['走路', { t: '推左邊的搖桿往右走', k: '按方向鍵往右走' }, () => G.P.x > 420], jump: ['跳上階梯', { t: '點「跳」，跳上去', k: '按空白鍵，跳上去' }, () => G.P.y <= 515 && G.P.ground], kick: [2, 0, () => G.P.act === 'kick3' || kills() > 0], dash: ['閃避', { t: '點「閃」，從刺上面衝過去', k: '按 L，從刺上面衝過去' }, () => G.P.x > 2210],
    dive: [5, 0, () => G.P.act === 'dive'], jump2: ['二段跳', { t: '跳起來之後，在空中再點一次「跳」', k: '跳起來之後，在空中再按一次空白鍵' }, () => G.P.jumps === 2], power: [3, 0, () => G.P.act === 'power' && G.P.go], sweep: [4, 0, act('sweep')], check: [7, 0, act('check')], mill: [8, 0, act('mill')], storm: [9, 0, act('storm')], hyaku: [10, 0, act('hyaku')], ult: [11, 0, () => G.P.act === 'ult' || G.mode === 'cut' || !!G.rift] };
  const cue = s => tutor.cue(s);
  function info(k) { const c = C[k], L = typeof c[0] === 'number' ? tutor.L[c[0]] : null, v = q => typeof q === 'function' ? q() : q, touch = isTouch() && !G.pad; if (L) return [v(L[0]), touch ? L[1]() : L[2](), L];
    const pad = s => G.pad ? s.replace('方向鍵', '左搖桿').replace('空白鍵', 'A 鍵').replace('按 L', '按 B 鍵') : s; return [c[0], touch ? c[1].t : pad(c[1].k), [0, 0, 0, { jump: 'jump', jump2: 'jump', dash: 'dash' }[k] || '', k === 'walk' ? 'right' : '']]; }
  function setCue(k) { if (cur === k) return; cur = k; cue(k ? info(k)[2] : null); }
  function coach(dt) {
    if (ok > 0) ok -= dt; if (!G.learn || G.tut) { if (cur) setCue(null); return; } const R = G.room, P = G.P, f = G.flags; let k = G.lesson;
    if (!k) { const t = (R.teach || []).find(t => !f['tc_' + t[2]] && P.x >= t[0] && P.x <= t[1]); k = t?.[2]; } setCue(k || null); if (!k) return;
    if (C[k][2]()) { f['tc_' + k] = 1; if (G.lesson === k) G.lesson = null; ok = 1; okT = info(k)[0]; Snd.fx('parry'); setCue(null); }
  }
  function learn(k) { G.flags['sk_' + k] = 1; G.P.en = 100; G.lesson = k; Snd.fx('bell'); G.shake = 8; for (let i = 0; i < 30; i++) ember(G.P.x, G.P.y - 90); banner(`學會了「${names()[k]}」`, k === 'ult' ? '赤月能量滿了就能放' : '月光記住了這一招'); }
  // ── 過節評價 ──
  const order = id => { const r = G.CHAPTERS[G.ch]?.rooms || []; return r.indexOf(id); };
  const hit = () => { const r = G.run; if (!r) return; r.c++; r.ct = 2.4; r.m = Math.max(r.m, r.c); };
  function enter(id) { G.lesson = G.lesson || null; if (G.ROOMS[id].secret) return; if (G.run?.id !== id) G.run = { id, t: 0, h: 0, k: 0, c: 0, ct: 0, m: 0 }; G.chase = null; }
  function clear(d) {
    const R = G.room, key = 'clr_' + R.id; if (G.replay || G.tut || R.secret || d.hid || d.dir < 0 || G.flags[key] || order(R.id) < 0 || order(d.to) <= order(R.id) || R.id === 'hall' && d.up) return false;
    const r = G.run || { t: 0, h: 0, m: 0, k: 0 }, g = r.h === 0 ? 'S' : r.h <= 2 || r.m >= 25 || r.bonus ? 'A' : 'B', heal = { S: 45, A: 25, B: 10 }[g], P = G.P, h0 = P.hp;
    P.hp = Math.min(P.max, P.hp + heal); if (g === 'S') P.en = Math.min(100, P.en + 40); G.flags[key] = 1; G.card = { pan: G.panther?.reward(R.id, g), t: 0, d, g, r, heal: Math.round(P.hp - h0), full: h0 >= P.max, name: R.name.split('　').pop(), hid: R.hid ? G.flags['rift_' + R.id] && G.flags[R.id + '~chest820'] ? 2 : 1 : 0 }; P.vx = 0; setCue(null); Snd.fx('bell'); return true;
  }
  function cardStep(dt, press) { const c = G.card; if (!c) return null; c.t += dt; const go = c.t > 3.4 || c.t > .8 && (press.atk > 0 || press.jump > 0); for (const k in press) press[k] = 0; if (!go) return true; G.card = null; return c.d; }
  // ── 追逐：狼群從後面追上來 ──
  function chase(dt) {
    const R = G.room, P = G.P, q = R.chase; if (!q || G.replay) return; let c = G.chase; if (!c) { if (P.x < q.from || P.x > q.to) return; c = G.chase = { x: P.x - 560, w: [0, 1, 2, 3].map(i => Object.assign(spawn(q.k || 'wolf', 0, 600), { shadow: q.k === 'asn',  off: i * 105 + (i % 2) * 22, y: 600, dir: 1, st: 'idle' })) }; Snd.fx('big'); G.shake = 14; banner(q.say?.[0] || '狼群追上來了', q.say?.[1] || '往前跑，別停下來'); }
    if (c.end) { c.end += dt; c.x -= 200 * dt; return; } if (P.x > q.to) { c.end = .01; Snd.fx('bell'); banner(q.say?.[2] || '甩掉狼群了', q.say?.[3] || '牠們停在橋的另一頭'); return; }
    c.x = Math.max(c.x + q.v * (P.ride ? 1.5 : 1) * dt, P.x - (R.t < 2.2 ? 560 : 470)); if (P.dead) return; if (c.x > P.x - 46) { if (hurt(12, 1)) P.vx = 420; c.x = P.x - 440; }
    for (const f of G.foes) if (f.x < c.x - 60 && !f.dead) f.x = -9999; G.foes = G.foes.filter(f => f.x > -9000);
  }
  function chaseDraw(dt) {
    const c = G.chase; if (!c) return; const a = c.end ? Math.max(0, 1 - c.end) : 1; if (!a) return; const x0 = G.cam.x - 40; ctx.save(); ctx.globalAlpha = a; const g = ctx.createLinearGradient(c.x - 520, 0, c.x + 60, 0); g.addColorStop(0, 'rgba(40,2,12,.94)'); g.addColorStop(.7, 'rgba(70,4,20,.6)'); g.addColorStop(1, 'rgba(90,6,24,0)'); ctx.fillStyle = g; if (c.x + 60 > x0) ctx.fillRect(x0, -40, c.x + 100 - x0, 900);
    for (const f of c.w.slice().reverse()) { f.x = c.x - f.off; f.a += dt; f.vx = c.end ? 0 : 260; const y = floorAt(f.x, 640, 400); f.y += ((y ?? 520) - f.y) * Math.min(1, 9 * dt); if (f.x > x0 - 100) drawFoe(f); } ctx.restore();
  }
  function step(dt) { const r = G.run; if (r) { r.t += dt; if (r.ct > 0 && (r.ct -= dt) <= 0) r.c = 0; } coach(dt); chase(dt); }
  // ── 畫面 ──
  function panel(x, y, w, h, a) { ctx.fillStyle = `rgba(16,3,9,${a})`; ctx.strokeStyle = '#d9ab64aa'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill(); ctx.stroke(); }
  function hud() { if (G.mode === 'pause' || G.mode === 'menu') return;
    if (G.learn && !G.tut && !G.card && G.title <= .4 && !G.ban && (cur || ok > 0)) { const s = cur ? info(cur) : [okT, '很好！'], w = 640, x = (VW - w) / 2, y = 128; panel(x, y, w, 88, .86); drawText(ctx, s[0], VW / 2, y + 36, { z: 28, w: 700, align: 'center', col: '#ffd66b', line: 5 }); drawText(ctx, s[1], VW / 2, y + 70, { z: 24, w: 700, align: 'center', line: 5 }); }
    const A = G.room.on; if (A?.a.time && A.n >= 0) { const l = A.a.time - A.T; drawText(ctx, l > 0 ? `限時　${Math.ceil(l)}` : '時間到了，慢慢打也可以', VW / 2, 60, { z: l > 0 ? 34 : 22, w: 900, align: 'center', col: l > 10 ? '#ffe6b8' : '#ff6a7e', line: 6 }); }
  }
  function card() {
    const c = G.card; if (!c) return; const u = Math.min(1, c.t * 3), w = 660, h = 330 + (c.pan ? 34 : 0), x = (VW - w) / 2, y = 190 + 24 * (1 - u); ctx.globalAlpha = u; ctx.fillStyle = 'rgba(5,0,3,.55)'; ctx.fillRect(0, 0, VW, VH); panel(x, y, w, h, .93); drawText(ctx, c.name + '　通過', VW / 2, y + 52, { z: 32, w: 900, serif: 1, align: 'center', col: '#ffe6b8', line: 5 });
    const L = [`時間　${Math.floor(c.r.t / 60)} 分 ${Math.floor(c.r.t % 60)} 秒`, `受傷　${c.r.h} 次`, `最高連段　${Math.max(c.r.m, c.r.mc || 0)}`]; if (c.r.bonus) L.push('限時清怪　達成'); if (c.hid) L.push(c.hid === 2 ? '隱藏門　找到了' : '隱藏門　還沒找到'); if (c.pan) L.push('黑豹　會再來救妳一次'); L.forEach((s, i) => { if (c.t > .3 + i * .16) drawText(ctx, s, x + 52, y + 104 + i * 36, { z: 23, w: 700, line: 4, col: /還沒/.test(s) ? '#b9a3a0' : '#fff' }); });
    if (c.t > .9) { const z = 150 * (1 + Math.max(0, 1.2 - c.t) * 2.4); glow(x + w - 150, y + 150, 150, c.g === 'S' ? '#ffb040' : '#ff4060', .5); drawText(ctx, c.g, x + w - 150, y + 150 + z * .36, { z, w: 900, serif: 1, align: 'center', col: c.g === 'S' ? '#ffd66b' : c.g === 'A' ? '#ff8a9a' : '#d8cfd6', line: 8 }); }
    if (c.t > 1.2) drawText(ctx, c.full ? '體力全滿　沒有浪費任何一步' : `體力回復 +${c.heal}` + (c.g === 'S' ? '　能量 +40' : ''), VW / 2, y + h - 26, { z: 24, w: 700, align: 'center', col: '#ff9db0', line: 5 }); ctx.globalAlpha = 1;
  }
  // 牆上的月光裂縫：靠近才看得出來，踢一下就會打開
  function rift(i) { const d = Math.abs(G.P.x - i.x) + Math.abs(G.P.y - i.y) * .6, a = Math.max(.16, 1 - d / 420), q = .75 + .25 * Math.sin(i.t * 3); glow(i.x, i.y - 92, 110, '#9cc4ff', a * .5 * q); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * q; ctx.lineCap = 'round'; for (const [w, c] of [[9, '#4f7fd055'], [2.6, '#e8f2ff']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); for (const L of [[[4, -178], [-10, -146], [8, -112], [-6, -74], [10, -38], [0, -10]], [[8, -112], [30, -128], [40, -150]], [[-6, -74], [-30, -86], [-38, -70]], [[-10, -146], [-28, -156]], [[10, -38], [30, -48]]]) L.forEach((p, j) => ctx[j ? 'lineTo' : 'moveTo'](i.x + p[0], i.y + p[1])); ctx.stroke(); } ctx.restore(); if (d < 300 && Math.random() < .06) ember(i.x, i.y - 90); }
  function chest(i) { const im = IMG.p_chest, f = i.open ? 0 : .25 + .1 * Math.sin(i.t * 3); ctx.fillStyle = 'rgba(0,0,0,.58)'; ctx.beginPath(); ctx.ellipse(i.x, i.y + 1, 56, 7, 0, 0, 7); ctx.fill(); glow(i.x, i.y - 60, 150, '#ffd98a', .3 + f); if (im) { const h = 118, w = im.width * h / im.height; ctx.drawImage(im, i.x - w / 2, i.y - h + 8, w, h); } else { ctx.fillStyle = '#8a5a2a'; ctx.fillRect(i.x - 50, i.y - 70, 100, 70); } }
  function skill(i) { const f = Math.sin(i.t * 2) * 7, y = i.y - 96 + f; glow(i.x, y, 170, '#ffc860', .55); glow(i.x, y, 60, '#ffb040', .25); for (let n = 0; n < 5; n++) petal(i.x + Math.cos(i.t * 1.6 + n * 1.257) * 46, y + Math.sin(i.t * 1.6 + n * 1.257) * 20, 20, i.t * 2 + n, n * 3); ctx.save(); ctx.translate(i.x, y); ctx.rotate(-.5); ctx.fillStyle = '#fff3d0'; ctx.beginPath(); ctx.arc(0, 0, 32, .75, 5.53); ctx.arc(15, 0, 23.5, 5.2, 1.08, true); ctx.fill(); ctx.restore(); }
  function take(i) {   // 碰到了
    const P = G.P, R = G.room; if (i.k === 'skill') { i.gone = 1; learn(i.v); return; }
    if (i.k === 'chest') {
      i.gone = 1; G.flags[R.id + 'chest' + i.x] = 1; P.hp = P.max; P.en = 100; G.sec = [...new Set([...(G.sec || []), R.secret])]; Snd.fx('bell'); G.shake = 12; for (let n = 0; n < 45; n++) ember(i.x, i.y - 60);
      if (typeof i.v === 'string' && i.v.startsWith('outfit:')) {
        const k = i.v.slice(7); unlockOutfit?.(k); setHero?.(k, 1, 1);
        banner(`獲得新服裝「${HEROES[k] || k}」！`, '已換上新服裝，隨時可在暫停選單「換裝」切換');
        return;
      }
      const g = GIFT[i.v]; if (i.v === 'hp') P.max += 8; else G.pw = (G.pw || 0) + 1; P.hp = P.max;
      banner(`得到「${g[0]}」`, g[1] + '，體力和能量也補滿了');
    }
  }
  const found = i => { const r = G.CHAPTERS[i]?.rooms?.filter(id => G.ROOMS[id].hid) || []; return [r.filter(id => (G.sec || []).includes(id)).length, r.length]; };
  return { has, step, enter, clear, cardStep, card, hud, hit, rift, chest, skill, take, chaseDraw, found, hurt: () => { if (G.run) { G.run.h++; G.run.c = 0; } }, kill: () => { if (G.run) G.run.k++; } };
}
