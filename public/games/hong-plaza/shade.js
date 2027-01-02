// 第三部的機關：光與影子、召喚夜晚
//   太陽底下（強光）慢慢掉能量，影子裡慢慢補回來；能量掉光，腳會沒力
//   踢鏡子、風車、遮陽布：影子換地方。影子可以當橋走，也能當電梯
//   發條城：轉齒輪也能換影子；大齒輪載著平台轉；鐘擺會打到人也會打到怪；踢懷錶，時間停一下；街上每到整點有一次強光
//   白羽聖堂：踩到羽毛堆會冒出光柱；光雨來的時候，只有黑色羽毛的影子是安全的
//   夜晚（放大招、踢響校鐘）：太陽退下去幾秒，敵人變慢，星星平台出現
import { PART } from './part.js?v=86';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), { sin, cos, PI, abs, max, min, random } = Math, ez = u => u * u * (3 - 2 * u);
export function createShade({ G, IMG, ctx, VW, VH, Snd, banner, ember, hurt, glow, drawDoor, hitFoe, plBox, foeBox }) {
  let Q = null, R = null, st = 0, u = 0, cool = 0, nt = 0, nk = 0, where = 0, noon = null, bright = 0, stop = 0, hr = 0, ga = 0; const P = () => G.P, slow = () => stop > 0 ? R.boss ? .12 : 0 : 1 - .5 * nk;
  const pic = (k, x, y, h, r = 0, sx = 1, py = 1, a = 1) => { const i = IMG[k]; if (!i) return 0; const w = i.width * h / i.height; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(r); ctx.scale(sx, 1); ctx.drawImage(i, -w / 2, -h * py, w, h); ctx.restore(); return 1; };
  const key = r => 'sh_' + r.id;
  function enter(r) { R = r; st = !r.boss && G.flags[key(r)] ? 1 : 0; u = st; cool = 0; nt = nk = 0; noon = null; bright = 0; where = 0; stop = 0; hr = r.hour || 0; ga = 0; Q = r.guide ? { x: P()?.x || 200, y: 330, a: 0 } : null; r.S0 = r.S.filter(q => q[4] === 'lo'); for (const p of r.P) place(p, 0); gates(1);
    // 一般平台底下也有影子：先找出影子落在哪一塊地上
    r.cast = r.sun ? r.P.filter(p => !p.m).map(p => ({ x: p.x, w: p.w, y: G.floorAt(p.x + p.w / 2, p.y + 330, 320) })).filter(c => c.y !== null) : []; }
  // 平台：w＝跟著機關移動的影子　s0/s1＝只在其中一種光線下才有的影子　n＝只有晚上看得到的星星
  function place(q) {
    if (q.m === 'g') { const a = (q.ay + ga / q.T) * 2 * PI; q.x = q.bx + cos(a) * q.ax - q.w / 2; q.y = q.by + sin(a) * q.ax; }
    else if (q.m === 'w') { const e = ez(u); q.x = q.bx + q.ax * e; q.y = q.by + q.ay * e; }
    else if (q.m === 's0' || q.m === 's1' || q.m === 'n') { const on = q.m === 'n' ? nk > .5 : q.m === 's1' ? u > .5 : u < .5; q.lit = on; const p = P(); if (!on && p?.on === q) { p.on = null; p.ground = false; } q.y = on ? q.by : 5000; q.py = q.y; }
  }
  // 向日葵門：照到光才會開
  function gates(now) { for (const s of R.S0) { const open = st === 1, p = P(), on = p && abs(p.x - s[0] - s[2] / 2) < 70; s.o = now ? open ? 1 : 0 : clamp((s.o || 0) + (open ? 1 : on ? 0 : -1) * .03, 0, 1); const has = R.S.includes(s); if (s.o > .7 && has) R.S = R.S.filter(q => q !== s); else if (s.o <= .7 && !has && !on) R.S = [...R.S, s]; } }
  function night(t, quiet) { const first = nt <= 0; nt = max(nt, t); if (!first) return; G.stat?.drowsy(); Snd.tone(240, 90, 1.6, .28, 'sine'); Snd.tone(720, 700, 2.2, .1, 'sine', .3); if (!quiet) banner('夜晚回來了', '只有一下子。敵人會變慢，星星可以踩'); for (let i = 0; i < 26; i++) ember(P().x + (random() - .5) * 500, P().y - random() * 320); }
  // 踢機關
  function gong(i) {
    if (cool > 0) return; cool = .5; i.ring = 1; G.fx.push({ k: 'impact', x: i.x, y: i.y - 80, s: 260, t: 0, T: .4 }); G.shake = max(G.shake, 6);
    if (i.v === 'lamp') { if (!(i.cd > 0)) G.stat?.moon(i); return; }
    if (i.v === 'watch') { if (i.cd > 0) return; i.cd = R.boss ? 24 : 13; stop = R.boss ? 4.5 : 6; Snd.fx('bell'); Snd.tone(1200, 180, .7, .2, 'triangle'); if (!G.flags.tip_watch) { G.flags.tip_watch = 1; banner('時間停住了', '鐘擺、齒輪、敵人都不會動，只有妳可以'); } return; }
    if (i.v === 'bell') { if (i.cd > 0) return; i.cd = R.boss ? 26 : 13; Snd.fx('bell'); night(R.boss ? 7 : 9); return; }
    st = st ? 0 : 1; if (!R.boss) G.flags[key(R)] = st; Snd.fx(i.v === 'mill' ? 'gate' : 'parry'); Snd.tone(1300, 1900, .3, .12, 'sine'); const f = 'tip_' + i.v; if (!G.flags[f]) { G.flags[f] = 1; banner(i.v === 'mill' ? '風車轉了' : i.v === 'gear' ? '齒輪轉了' : i.v === 'statue' ? '天使像轉身了' : '光線轉彎了', '影子換了位置。影子可以踩上去走'); }
  }
  // 1＝影子、-1＝強光、0＝沒事
  function sense(x, y) {
    if (noon?.wing) return abs(x - noon.s[0]) < 122 ? 1 : -1; if (nk > .4) return 1; if (Q && abs(x - Q.x) < 95) return 1; let g = R.sun ? -1 : 0;
    for (const q of R.P) if ((/^(w|s0|s1)$/.test(q.m) && q.y < 4000 || !q.m) && x > q.x - 14 && x < q.x + q.w + 14 && y > q.y - 6 && y < q.y + 330) return 1;
    for (const h of R.H) { if (h.k === 'shade' && x > h.lx && x < h.lx + h.a && y > h.y - 460) return 1; if (h.k === 'light' && on(h) && x > h.x && x < h.x + h.a && y > h.y - 520) g = -1; }
    if (noon) { for (const s of noon.s) if (abs(x - s) < 105) return 1; if (noon.all) g = -1; } return g;
  }
  const on = h => h.b === undefined || h.b === null || h.b === st;
  function step(dt) {
    const p = P(); cool -= dt; stop = max(0, stop - dt); const dq = stop > 0 ? 0 : dt; ga += dq; u = clamp(u + (st ? 1 : -1) * dt / 1.15, 0, 1); nt = max(0, nt - dt); nk = clamp(nk + (nt > 0 ? 2.4 : -1.4) * dt, 0, 1); gates();
    for (const h of R.H) if (h.k === 'pend') pend(h, dq); else if (h.k === 'plume') plume(h, dq); else if (h.k === 'shade') h.lx = h.x + (h.b ? sin(((h.sp = (h.sp ?? 0) + dq) + (h.c || 0)) * 2 * PI / (h.d || 9)) * h.b : 0);
    for (const q of R.P) if (q.m) { const mvs = q.m === 'w' || q.m === 'g'; if (mvs) { q.px = q.x; q.py = q.y; } place(q); if (mvs && !q.T && p.on === q) { p.x += q.x - q.px; p.y += q.y - q.py; } }
    for (const i of G.items) { if (i.k === 'gong') { i.ring = max(0, (i.ring || 0) - dt); i.cd = max(0, (i.cd || 0) - dt); } else if (i.k === 'tag' && !i.gone && abs(i.x - p.x) < 54 && abs(i.y - p.y) < 124) tag(i); }
    where = sense(p.x, p.y); if (p.dead || G.mode !== 'play') return;
    if (where > 0) p.en = min(100, p.en + (nk > .4 ? 5 : 7) * dt); else if (where < 0) p.en = max(0, p.en - (R.sun ? 2.6 : 7) * dt); bright += ((where < 0 ? p.en < 1 ? 1 : .45 : 0) - bright) * min(1, dt * 3);
    if (where < 0 && p.en < 1 && !G.flags.tip_hot) { G.flags.tip_hot = 1; banner('太陽太大了', '能量晒光了，腳會沒力。躲進影子裡就會恢復'); }
    if (R.hour && !G.talk?.on) R.guide ? guided(dq) : hourly(dq);
    if (Q) { Q.a += dt; const to = noon?.wing ? Q.tx ?? p.x : Math.min(R.w - 120, p.x + 210); Q.x += clamp((to - Q.x) * 3, -430, 430) * dt; Q.y += ((noon?.wing ? 300 : p.y - 250) - Q.y) * min(1, dt * 2); if (noon?.wing) noon.s[0] = Q.x; }
    if (noon?.wing) { rainStep(dq || dt * .12); return; }
    if (noon) { noon.t -= dq || (R.boss ? dt * .12 : 0); if (!noon.did && noon.t <= 0) { noon.did = 1; noon.t = .001; G.shake = 26; Snd.fx('big'); Snd.tone(1500, 500, .8, .3, 'triangle'); if (sense(p.x, p.y) < 1) { G.by = 'noon'; hurt(noon.all ? 14 : 22, sinSign(p)); } } if (noon.t < -.75) noon = null; }
  }
  // 整點：街上的鐘走得很快，每隔一陣子就到一次整點，全街強光。原本的影子都算數；附近沒有影子就補一塊
  function hourly(dt) {
    const o = hr; hr -= dt; for (const t of [3, 2, 1]) if (o > t && hr <= t) Snd.tone(980, 960, .12, .16, 'triangle'); if (hr > 0) return; hr = R.hour; const p = P(), s = []; let near = 0;
    for (const h of R.H) if (h.k === 'shade' && abs((h.lx ?? h.x) + h.a / 2 - p.x) < 420) near = 1; for (const q of R.P) if (!q.m && abs(q.x + q.w / 2 - p.x) < 380) near = 1;
    if (!near) for (const d of [260, -260, 380, -380, 150]) { const x = p.x + d; if (x > 150 && x < R.w - 150 && G.floorAt(x, 604, 60) === 600) { s.push(x); break; } }
    noon = { s, t: 2.4, T: 2.4, did: 0, all: 1 }; banner('整點了', '全街都會發亮，快躲進影子裡'); Snd.fx('bell'); Snd.tone(400, 1500, 2.2, .12, 'triangle');
  }
  function guided(dt) { const o = hr; if (noon) return; hr -= dt; for (const t of [3, 2, 1]) if (o > t && hr <= t) Snd.tone(980, 960, .12, .16, 'triangle'); if (hr <= 0) { hr = R.hour; const p = P(); Q.tx = p.x; for (const d of [320, -320, 260, -260, 400, -400, 200, -200]) { const x = p.x + d * p.dir; if (x > 150 && x < R.w - 150 && G.floorAt(x, p.y + 30, 90) !== null) { Q.tx = x; break; } } rain(1.8, 1); } }
  // 光雨：先暗示，再下幾秒。只有黑色翅膀（羽毛）的影子擋得住；頭目戰時影子會慢慢跟著紅
  function rain(hold, room) { const p = P(); noon = { wing: 1, room, s: [room && Q ? Q.x : clamp(p.x + (p.x < R.w / 2 ? 260 : -260), 160, R.w - 160)], t: 2.2, T: 2.2, hold, H: hold, did: 0, tk: 0, all: 0 }; banner('光雨', room ? '躲到黑色羽毛的影子裡' : '躲到黑色翅膀的影子裡'); Snd.fx('warn'); Snd.tone(500, 1700, 2, .15, 'triangle'); }
  function rainStep(dt) {
    const p = P(), n = noon; n.a = (n.a || 0) + dt; if (!n.room) n.s[0] += clamp(p.x - n.s[0], -1, 1) * min(abs(p.x - n.s[0]), 165 * dt); if (!n.did) { if ((n.t -= dt) <= 0) { n.did = 1; n.t = .001; G.shake = 16; Snd.fx('big'); Snd.hiss(900, 3000, n.hold + .3, .22); } return; }
    if (n.hold > 0) { n.hold -= dt; if ((n.tk -= dt) <= 0) { n.tk = .3; if (sense(p.x, p.y) < 1) { if (PART.wing?.(G) && !G.flags['wing_' + R.id]) { G.flags['wing_' + R.id] = 1; p.inv = 1.6; banner('黑色的羽毛', '替妳擋下了一次'); Snd.fx('parry'); } else { G.by = 'noon'; hurt(R.boss ? 13 : 10, sinSign(p)); } } } return; }
    n.t -= dt; if (n.t < -.6) noon = null;
  }
  // 羽毛堆：踩上去先發亮，半秒後冒出光柱
  function plume(h, dt) {
    const p = P(), on = p.ground && abs(p.y - h.y) < 12 && abs(p.x - h.x) < h.a / 2 + 10; h.hot = (h.hot || 0); if (h.cd > 0) h.cd -= dt; else if (!h.go && on && !p.dead) { h.go = .62; Snd.tone(900, 1500, .4, .13, 'triangle', 0); if (!G.flags.tip_plume) { G.flags.tip_plume = 1; banner('踩到羽毛了', '發亮之後會冒出光柱，快點走開'); } }
    if (h.go > 0 && (h.go -= dt) <= 0) { h.go = 0; h.hot = .55; h.cd = 1.6; Snd.fx('spark', h.x); G.shake = max(G.shake, 5); } if (h.hot > 0) { h.hot -= dt; if (h.hot > .1) { if (abs(p.x - h.x) < h.a / 2 + 16 && p.y > h.y - 380) { G.by = 'plume'; hurt(12, p.x < h.x ? -1 : 1); } for (const f of G.foes) if (!f.dead && !(f.hitP > G.t) && abs(f.x - h.x) < h.a / 2 + 20 && abs(f.y - h.y) < 300) { f.hitP = G.t + 1; hitFoe(f, 14, f.x < h.x ? -1 : 1); } } }
  }
  function drawPlume(h) { const w = h.a, k = h.go > 0 ? 1 - h.go / .62 : 0; glow(h.x, h.y - 10, w * .8, '#fff2c0', .2 + .5 * k); pic('sx_pile', h.x, h.y + 10, 46 + sin(G.t * 2 + h.x) * 1.5) || (ctx.fillStyle = '#fff', ctx.beginPath(), ctx.ellipse(h.x, h.y - 4, w / 2, 12, 0, 0, 7), ctx.fill()); if (h.go > 0 || h.hot > 0) { const a = h.hot > 0 ? min(1, h.hot * 4) : k * .28, q = h.hot > 0 ? w : w * .5, g = ctx.createLinearGradient(h.x - q / 2, 0, h.x + q / 2, 0); g.addColorStop(0, '#ffe9a000'); g.addColorStop(.3, `rgba(255,232,150,${a * .8})`); g.addColorStop(.5, `rgba(255,255,240,${a})`); g.addColorStop(.7, `rgba(255,232,150,${a * .8})`); g.addColorStop(1, '#ffe9a000'); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(h.x - q / 2, h.y - 700, q, 702); ctx.restore(); } }
  // 黑色羽毛／翅膀：飄在上面，底下有影子
  function blackWing() {
    if (noon?.wing) { const n = noon, x = n.s[0], y = n.room ? Q.y : 250 + sin(R.t * 2) * 6; cloth(x - 116, 602, 232, 602 - y, .62, 0); pool(x - 122, 600, 244, 1); ctx.strokeStyle = '#c4c0ff'; ctx.lineWidth = 3; ctx.setLineDash([12, 9]); ctx.beginPath(); ctx.ellipse(x, 603, 122, 13, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); if (!n.room) { glow(x, y, 190, '#4a50c8', .5); pic('sx_bwing', x, y, 170, 0, 1, .5) || pic('sx_bplume', x, y, 210, PI / 2, 1, .5); return; } }
    if (Q) { if (!noon) { const f = G.floorAt(Q.x, P().y + 230, 270); if (f !== null) { cloth(Q.x - 80, f + 2, 160, max(40, f - Q.y), .3, 0); pool(Q.x - 88, f, 176, .9); } } glow(Q.x, Q.y, 90, '#5a60e0', .55); pic('sx_bplume', Q.x, Q.y, 112, sin(Q.a * 1.7) * .4 + .5, 1, .5); }
  }
  function rainDraw() { const n = noon, on = n.did && n.hold > 0, a = on ? 1 : n.did ? max(0, 1 + n.t / .6) * .5 : (1 - n.t / n.T) * .3; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const x0 = G.cam.x - 60, x1 = x0 + VW + 120, L = n.s[0] - 116, r = n.s[0] + 116; ctx.fillStyle = `rgba(255,232,160,${.2 * a})`; ctx.fillRect(x0, -60, max(0, L - x0), 670); ctx.fillRect(r, -60, max(0, x1 - r), 670); if (n.did) { const i = IMG.sx_larrow; for (let k = 0; k < 46; k++) { const x = x0 + (k * 137.5 + (n.a * 40 | 0) * 0) % (x1 - x0), y = ((n.a * (900 + k % 5 * 130) + k * 211) % 800) - 120; if (x > L - 8 && x < r + 8) continue; ctx.globalAlpha = a * (.45 + k % 3 * .2); if (i) { ctx.save(); ctx.translate(x, y); ctx.rotate(-PI / 2); ctx.drawImage(i, 0, -7, 120, 120 * i.height / i.width * .8); ctx.restore(); } else { ctx.fillStyle = '#fff0b0'; ctx.fillRect(x, y, 3, 90); } } } ctx.restore(); }
  // 鐘擺：a 桿長、b 擺幅、c 起點、d 週期。會打到紅，也會打到怪
  function pend(h, dt) {
    h.pt = (h.pt ?? 0) + dt; const r = sin((h.pt + h.c) * 2 * PI / h.d) * h.b; h.r = r; h.bx = h.x + sin(r) * h.a; h.by = h.y + cos(r) * h.a; h.hc = max(0, (h.hc || 0) - dt); if (!dt) return; const p = P(), b = plBox(), n = (q, w) => q[0] < h.bx + w && q[2] > h.bx - w && q[1] < h.by + w && q[3] > h.by - w, d = Math.sign(cos((h.pt + h.c) * 2 * PI / h.d)) || 1;
    if (abs(h.x - p.x) > 1100) return; if (h.was !== d) { h.was = d; if (abs(h.x - p.x) < 620) Snd.tone(150, 120, .09, .14, 'triangle'); } if (n(b, 42)) { G.by = 'pend'; hurt(13, d); } if (h.hc <= 0) for (const f of G.foes) if (!f.dead && n(foeBox(f), 40)) { h.hc = .8; hitFoe(f, 16, d); G.fx.push({ k: 'impact', x: h.bx, y: h.by, s: 200, t: 0, T: .35 }); break; }
  }
  const sinSign = p => p.x < R.w / 2 ? 1 : -1;
  function tag(i) { i.gone = 1; const id = 'tag:' + R.id; G.flags[R.id + 'tag' + i.x] = 1; if (G.sec.includes(id)) return; G.sec = [...G.sec, id]; const n = count(); Snd.fx('pick'); Snd.tone(880, 1320, .3, .2, 'triangle'); if (n % 4 === 0) { G.pw = (G.pw || 0) + 1; P().hp = P().max; } banner(`撿到星星碎片　${n} 片`, n % 4 ? `再 ${4 - n % 4} 片，招式會變強` : '所有招式傷害提高 3%，體力補滿'); G.keep?.(); if (G.cp) G.cp.sec = G.sec; }
  const count = () => (G.sec || []).filter(s => s.startsWith('tag:')).length;
  // ───── 畫面 ─────
  const cloth = (x, y, w, h, a, slant = 0) => { const g = ctx.createLinearGradient(0, y - h, 0, y); g.addColorStop(0, `rgba(24,22,74,${a * .15})`); g.addColorStop(1, `rgba(20,18,66,${a})`); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x + slant, y - h); ctx.lineTo(x + w + slant, y - h); ctx.lineTo(x + w, y); ctx.lineTo(x, y); ctx.fill(); };
  const pool = (x, y, w, a) => { ctx.save(); ctx.globalAlpha *= a; const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, '#15123fd0'); g.addColorStop(.72, '#15123fb0'); g.addColorStop(1, '#15123f00'); ctx.translate(x + w / 2, y + 5); ctx.scale(w / 2 + 16, 17); ctx.fillStyle = g; ctx.fillRect(-1, -1, 2, 2); ctx.restore(); };
  // 大齒輪：平台掛在外圈，跟著一起轉
  function wheels() { const done = new Set(); for (const q of R.P) { if (q.m !== 'g' || done.has(q.bx) || abs(q.bx - G.cam.x - 640) > 1250) continue; done.add(q.bx); const a = ga / q.T * 2 * PI, r = q.ax; glow(q.bx, q.by, r * 1.15, '#ffd890', .16); pic(IMG.sx_big ? 'sx_big' : 'sx_gear', q.bx, q.by, r * 1.78, a, 1, .5); for (const o of R.P) if (o.m === 'g' && o.bx === q.bx) { ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(q.bx, q.by); ctx.lineTo(o.x + o.w / 2, o.y + 14); ctx.stroke(); ctx.strokeStyle = '#b98a48'; ctx.lineWidth = 8; ctx.stroke(); } pic('sx_gear', q.bx, q.by, r * .52, -a * 2, 1, .5); } }
  const pendulum = h => { const L = h.a + 52, i = IMG.sx_pend; if (h.bx === undefined) return; glow(h.bx, h.by, 80, stop > 0 ? '#9fd0ff' : '#ffd070', .4); if (!i) { ctx.strokeStyle = '#8a6a30'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(h.x, h.y); ctx.lineTo(h.bx, h.by); ctx.stroke(); ctx.fillStyle = '#e8b850'; ctx.beginPath(); ctx.arc(h.bx, h.by, 46, 0, 7); ctx.fill(); return; } ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(-h.r); const w = 104, H = w * i.height / i.width; ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, L - H + 20); ctx.stroke(); ctx.strokeStyle = '#c89a4c'; ctx.lineWidth = 6; ctx.stroke(); ctx.drawImage(i, -w / 2, L - H, w, H); ctx.restore(); };
  function drawBack() {
    if (!R?.H) return; wheels(); const day = 1 - nk; for (const s of R.S0) { const x = s[0] + s[2] / 2, y = s[1] + s[3]; drawDoor(x, y + 4, s.o || 0, 0); if (s.o < .5) { glow(x, y - 340, 70, '#ffd040', .35); } }
    for (const c of R.cast) pool(c.x + 8, c.y, c.w - 16, .75 * day);
    for (const h of R.H) { if (abs(h.x - G.cam.x - 640) > 1100) continue;
      if (h.k === 'shade') { const x = h.lx ?? h.x; if (h.b) { pool(x, h.y, h.a, 1); cloth(x, h.y, h.a, 330, .3, -30); const i = IMG.sk_puff1; if (i) { ctx.save(); ctx.globalAlpha = .9; ctx.drawImage(i, x - 60, h.y - 470, h.a + 90, (h.a + 90) * i.height / i.width); ctx.restore(); } } else { const k = h.a > 230 ? 'awning' : 'hay'; cloth(x + 12, h.y, h.a - 24, 250, .3, -36); pool(x, h.y, h.a, 1); if (R.id[0] === 'u' && IMG.sx_ucanopy) k === 'awning' ? pic('sx_ucanopy', x + h.a / 2 - 10, h.y + 8, 300) : pic((h.x / 10 | 0) % 2 ? 'sx_ukneel' : 'sx_upillar', x + h.a / 2 - 10, h.y + 8, 205); else if (R.id[0] === 'r' && IMG.sx_shade2) k === 'awning' ? pic('sx_shade2', x + h.a / 2 - 10, h.y + 8, 300) : (h.x / 10 | 0) % 2 ? pic('sx_trunks', x + h.a / 2 - 10, h.y + 8, 200) : pic('sx_screen', x + h.a / 2 - 10, h.y + 8, 215); else k === 'awning' ? pic('sx_awning', x + h.a / 2 - 20, h.y + 8, 300) : pic('sx_hay', x + h.a / 2 - 10, h.y + 8, 190); } }
      else if (h.k === 'light' && on(h)) { const a = day * (.24 + .03 * sin(R.t * 1.3 + h.x)), g = ctx.createLinearGradient(0, h.y - 560, 0, h.y); g.addColorStop(0, `rgba(255,244,196,${a * .35})`); g.addColorStop(1, `rgba(255,226,140,${a * 1.5})`); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(h.x + 150, h.y - 560); ctx.lineTo(h.x + 150 + h.a * .8, h.y - 560); ctx.lineTo(h.x + h.a, h.y + 4); ctx.lineTo(h.x, h.y + 4); ctx.fill(); ctx.fillStyle = `rgba(255,236,170,${.5 * day})`; ctx.beginPath(); ctx.ellipse(h.x + h.a / 2, h.y + 3, h.a / 2, 9, 0, 0, 7); ctx.fill(); ctx.restore(); } }
  }
  function drawMid() {
    for (const h of R.H) { if (abs(h.x - G.cam.x - 640) > 900) continue; if (h.k === 'plume') drawPlume(h); else if (h.k === 'stat') G.beasts?.crew.statue(h); } blackWing();
    for (const h of R.H) if (h.k === 'pend' && abs(h.x - G.cam.x - 640) < 1100) pendulum(h);
    if (noon && !noon.wing) { const k = noon.did ? 0 : 1 - noon.t / noon.T; for (const s of noon.s) { cloth(s - 100, 602, 200, 620, .72, -30); pool(s - 105, 600, 210, 1); if (k && G.t * 5 % 2 < 1.2) { ctx.strokeStyle = '#b8b4ff'; ctx.lineWidth = 3; ctx.setLineDash([12, 9]); ctx.beginPath(); ctx.ellipse(s, 603, 108, 13, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); } } }
  }
  // 影子平台：深藍色、邊緣一圈亮線，看得出來踩得上去
  function slab(x, y, w, a, dot) { ctx.save(); ctx.globalAlpha *= a; if (dot) { ctx.strokeStyle = dot; ctx.setLineDash([10, 9]); ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x, y, w, 24, 12); ctx.stroke(); } else { const g = ctx.createLinearGradient(0, y, 0, y + 46); g.addColorStop(0, '#3a37a0f2'); g.addColorStop(.4, '#1c1a62e0'); g.addColorStop(1, '#1c1a6200'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w - 16, y + 28); for (let i = 0; i <= 8; i++) ctx.lineTo(x + w - 16 - (w - 32) * i / 8, y + 30 + (i % 2 ? 16 : 0) + sin(R.t * 2 + i) * 4); ctx.closePath(); ctx.fill(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = '#b4b0ff'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(x + 4, y + 1); ctx.lineTo(x + w - 4, y + 1); ctx.stroke(); } ctx.restore(); }
  function plat(q) {
    if (q.m === 'w') { const o = u > .5 ? 0 : 1; slab(q.bx + q.ax * o, q.by + q.ay * o, q.w, .4, '#a8a4ff'); glow(q.x + q.w / 2, q.y + 10, q.w * .6, '#5a54ff', .22); slab(q.x, q.y, q.w, 1); return 1; }
    if (q.m === 's0' || q.m === 's1') { if (q.lit) { glow(q.bx + q.w / 2, q.by + 10, q.w * .6, '#5a54ff', .22); slab(q.bx, q.by, q.w, min(1, abs(u - .5) * 3 + .25)); } else slab(q.bx, q.by, q.w, .45, '#a8a4ff'); return 1; }
    if (q.m === 'n') { if (nk > .5) { const a = nt < 2 ? .55 + .45 * sin(R.t * 18) : 1, n = max(2, Math.round(q.w / 58)); glow(q.bx + q.w / 2, q.by + 6, q.w * .8, '#ffe9a0', .4 * a); ctx.save(); ctx.globalAlpha = a; for (let i = 0; i < n; i++) star(q.bx + (i + .5) * q.w / n, q.by + 14, 25, R.t * .6 + i); ctx.fillStyle = '#fff6d0'; ctx.fillRect(q.bx + 8, q.by, q.w - 16, 3); ctx.restore(); } else slab(q.bx, q.by, q.w, .3, '#fff3b0'); return 1; }
    return 0;
  }
  function star(x, y, r, a) { if (pic('sx_star', x, y, r * 2.1, sin(a) * .3, 1, .5)) return; ctx.fillStyle = '#ffe9a0'; ctx.beginPath(); for (let i = 0; i < 10; i++) { const q = a + i * PI / 5, k = i % 2 ? r * .45 : r; ctx.lineTo(x + cos(q) * k, y + sin(q) * k); } ctx.fill(); }
  function drawFront() {
    if (noon?.wing) rainDraw(); else if (noon) { const k = noon.did ? 0 : clamp(1 - noon.t / noon.T, 0, 1), f = noon.did ? clamp(1 + noon.t / .75, 0, 1) : k * k * .34; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,232,150,${f * .8})`; const x0 = G.cam.x - 40, x1 = x0 + VW + 80, C = noon.s.map(s => [s - 100, s + 100]); if (noon.all) for (const h of R.H) if (h.k === 'shade') C.push([h.lx, h.lx + h.a]); let a = x0; for (const [s, e] of C.sort((p, q) => p[0] - q[0])) { ctx.fillRect(a, -60, clamp(s, x0, x1) - a > 0 ? clamp(s, x0, x1) - a : 0, 670); a = max(a, e); } ctx.fillRect(a, -60, max(0, x1 - a), 670); ctx.restore(); }
  }
  // 螢幕層：被晒的時候邊緣發亮、右下角狀態
  function hud() {
    if (bright > .02 && nk < .5) { const g = ctx.createRadialGradient(VW / 2, VH / 2, VH * .45, VW / 2, VH / 2, VH * .95); g.addColorStop(0, '#ffd87000'); g.addColorStop(1, `rgba(255,206,96,${bright * .42})`); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH); }
    if (stop > 0) { ctx.fillStyle = `rgba(90,140,255,${.13 * min(1, stop * 2)})`; ctx.fillRect(0, 0, VW, VH); const w = 150, x = VW / 2 - w / 2; ctx.fillStyle = '#0a0a2ab0'; ctx.beginPath(); ctx.roundRect(x - 6, 146, w + 12, 14, 7); ctx.fill(); ctx.fillStyle = '#9fd0ff'; ctx.beginPath(); ctx.roundRect(x - 2, 150, (w + 4) * min(1, stop / (R.boss ? 4.5 : 6)), 6, 3); ctx.fill(); }
    if (R.hour) dialHud(); if (G.boss && !G.boss.dead && !noon) return; if (nt > 0) { const w = 150, x = VW / 2 - w / 2; ctx.fillStyle = '#0a0a2ab0'; ctx.beginPath(); ctx.roundRect(x - 6, 146, w + 12, 14, 7); ctx.fill(); ctx.fillStyle = '#ffe9a0'; ctx.beginPath(); ctx.roundRect(x - 2, 150, (w + 4) * min(1, nt / 9), 6, 3); ctx.fill(); }
  }
  // 街上的小時鐘：指針轉一圈就是整點，最後幾秒變紅
  function dialHud() { const x = VW / 2, y = 112, r = 24, k = 1 - hr / R.hour, hot = hr < 5 || noon; if (noon && !noon.did) glow(x, y, 70, '#ffd060', .7); ctx.save(); ctx.fillStyle = '#120e24d8'; ctx.strokeStyle = hot ? '#ff8a4a' : '#d8b468'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = hot ? '#ff8a4a88' : '#ffe08a55'; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r - 4, -PI / 2, -PI / 2 + k * 2 * PI); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + sin(k * 2 * PI) * (r - 7), y - cos(k * 2 * PI) * (r - 7)); ctx.moveTo(x, y); ctx.lineTo(x, y - r + 12); ctx.stroke(); ctx.restore(); }
  const items = {
    gong(i) {
      const r = i.ring > 0 ? sin(i.ring * 26) * .12 * i.ring : 0;
      if (i.v === 'lamp') { const a = i.cd > 0 ? .45 : 1; glow(i.x, i.y - 96, 130, '#8fdcff', (.32 + .1 * sin(i.t * 2)) * a); ctx.save(); ctx.globalAlpha = .4 + .6 * a; pic('sx_lamp', i.x, i.y - 6, 200, r * .4); ctx.restore(); if (i.cd > 0) { ctx.fillStyle = '#0a0a2ab0'; ctx.fillRect(i.x - 34, i.y - 222, 68, 7); ctx.fillStyle = '#9fe4ff'; ctx.fillRect(i.x - 34, i.y - 222, 68 * (1 - i.cd / 15), 7); } return; }
      if (i.v === 'bell') { glow(i.x, i.y - 96, 120, i.cd > 0 ? '#5a54ff' : '#ffe9a0', .3 + .08 * sin(i.t * 3)); pic('sx_bell', i.x, i.y + 6, 178, r * .4); if (i.cd > 0) { ctx.fillStyle = '#0a0a2ab0'; ctx.fillRect(i.x - 34, i.y - 200, 68, 7); ctx.fillStyle = '#ffe9a0'; ctx.fillRect(i.x - 34, i.y - 200, 68 * (1 - i.cd / (R.boss ? 26 : 13)), 7); } return; }
      if (i.v === 'watch') { const cd = R.boss ? 24 : 13; glow(i.x, i.y - 100, 120, i.cd > 0 ? '#5a7cff' : '#bfe0ff', .32 + .08 * sin(i.t * 3)); pic('sx_watch', i.x, i.y + 6, 178, r * .4); if (i.cd > 0) { ctx.fillStyle = '#0a0a2ab0'; ctx.fillRect(i.x - 34, i.y - 200, 68, 7); ctx.fillStyle = '#9fd0ff'; ctx.fillRect(i.x - 34, i.y - 200, 68 * (1 - i.cd / cd), 7); } return; }
      if (i.v === 'gear') { i.rot = (i.rot || 0) + abs((st ? 1 : 0) - u) * .2; glow(i.x, i.y - 80, 120, '#8f8aff', .3 + .06 * sin(i.t * 3)); pic('sx_lever', i.x, i.y + 6, 150, r * .3, st ? -1 : 1); pic('sx_gear', i.x, i.y - 168, 70, i.rot + i.t * .3, 1, .5); return; }
      if (i.v === 'mill') { i.rot = (i.rot || 0) + (.012 + abs((st ? 1 : 0) - u) * .22); glow(i.x, i.y - 150, 150, '#8f8aff', .28); ctx.strokeStyle = '#3d2a1c'; ctx.lineWidth = 15; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(i.x, i.y + 2); ctx.lineTo(i.x, i.y - 150); ctx.stroke(); ctx.lineCap = 'butt'; pic('sx_mill', i.x, i.y - 150, 210, i.rot, 1, .5); return; }
      glow(i.x, i.y - 90, 120, '#fff2b0', .3 + .08 * sin(i.t * 3)); i.v === 'statue' && IMG.sx_statue ? pic('sx_statue', i.x, i.y + 6, 226, r * .3, st ? -1 : 1) : pic('sx_mirror', i.x, i.y + 6, 184, r * .4, st ? -1 : 1); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const d = st ? -1 : 1, g = ctx.createLinearGradient(i.x, 0, i.x + d * 420, 0); g.addColorStop(0, `rgba(255,240,180,${.3 * (1 - nk)})`); g.addColorStop(1, 'rgba(255,240,180,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(i.x, i.y - 130); ctx.lineTo(i.x + d * 420, i.y - 330); ctx.lineTo(i.x + d * 420, i.y - 170); ctx.lineTo(i.x, i.y - 90); ctx.fill(); ctx.restore();
    },
    tag(i) { const f = sin(i.t * 2) * 6; glow(i.x, i.y - 56, 90, '#bfe4ff', .55); star(i.x, i.y - 58 + f, 30, i.t); },
  };
  return { say: banner, rain, enter, step, gong, drawBack, drawMid, drawFront, hud, plat, items, count, pic, star, night, wet: () => false, top: () => false, get hi() { return 0; }, get y() { return 9999; }, flood() {}, gloom() {},
    get dark() { return nk; }, get slow() { return slow(); }, get stopped() { return stop > 0; }, get hourLeft() { return hr; }, get weak() { return where < 0 && P().en < 1; }, get where() { return where; }, get st() { return st; }, set(v) { if (st !== v) { st = v; if (!R.boss) G.flags[key(R)] = v; } },
    // 王的「正午」：除了幾塊影子，全部被強光照到
    noon(n = 3) { const p = P(), s = []; for (let i = 0; i < 40 && s.length < n; i++) { const x = 170 + random() * 1560; if (s.every(q => abs(q - x) > 330) && (s.length || abs(x - p.x) < 520 && abs(x - p.x) > 150)) s.push(x); } noon = { s: s.length ? s : [p.x], t: 2.1, T: 2.1, did: 0 }; banner('正午', '快躲進影子裡'); Snd.fx('warn'); Snd.tone(400, 1500, 2, .16, 'triangle'); }, get noonOn() { return !!noon; }, get guideX() { return Q ? Q.x : null; } };
}
