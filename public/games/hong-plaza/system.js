import { PART } from './part.js?v=87';
import { isTouch, local, turned, cols } from './device.js?v=87';
// 系統：設定（音量、難度、畫面）、手把、選單方向鍵、地圖、看影片
const { min, max, abs, floor, ceil, sin, PI } = Math, clamp = (v, a, b) => min(b, max(a, v));
const LS = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
export const SET = { mus: 7, sfx: 8, vo: 9, mov: 8, diff: 1, shake: 2, num: 1, mini: 1, rum: 1, ...LS.get(PART.key + '-set', {}) };
const HURT = [.6, 1, 1.35], SHAKE = [0, .45, 1];
export const hurtK = () => HURT[SET.diff], shakeK = () => SHAKE[SET.shake];

// ───── 手把 ─────
const PAD = { 14: 'left', 15: 'right', 12: 'up', 13: 'down', 0: 'jump', 2: 'atk', 3: 'storm', 1: 'dash', 4: 'mill', 5: 'hyaku', 7: 'ult', 6: 'check' };
const CAP = { U: 'Y', I: 'LB', H: 'RB', O: 'RT' };
export const cap = (G, k) => G.pad ? CAP[k] || k : k;
export const padTip = (G, s) => !G.pad ? isTouch() ? s.replace('方向鍵／AD', '左邊搖桿').replace('空白鍵或 K', '「跳」').replace('J 或 Z', '右下大按鈕').replace('L 或 Shift', '「閃」').replace(/站到門前按 ↑/, '站到門前把搖桿往上推').replace(/↑＋/g, '搖桿往上＋').replace(/↓＋/g, '搖桿往下＋') : s : s.replace('方向鍵／AD', '左搖桿').replace('空白鍵或 K', 'A 鍵').replace('J 或 Z', 'X 鍵').replace('L 或 Shift', 'B 鍵').replace(/站到門前按 ↑/, '站到門前把搖桿往上推');

export function createSystem({ G, IMG, ctx, VW, VH, DPR, ui, Snd, video, vd, menu, drawText, face, glow, title, V, stage, prog }) {
  const shown = () => ui.className !== 'hide' && !video.on && ui.querySelector('button');
  // ───── 選單用方向鍵／搖桿移動：往那個方向找最近的按鈕 ─────
  function move(dx, dy) {
    const all = [...ui.querySelectorAll('button:not(:disabled)')].filter(b => b.offsetParent); let a = document.activeElement; if (!all.length) return; if (!all.includes(a)) { all[0].focus(); return; }
    if (dx && a.adj) { a.adj(dx); return; } const r = a.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let best = null, bd = 1e9, far = null, fd = -1;
    for (const b of all) { if (b === a) continue; const q = b.getBoundingClientRect(), p = q.left + q.width / 2 - cx, w = q.top + q.height / 2 - cy, [x, y] = turned() ? [w, -p] : [p, w], u = x * dx + y * dy, v = abs(x * dy) + abs(y * dx); if (u > 6) { const d = u + v * 2.4; if (d < bd) { bd = d; best = b; } } else if (u < -6 && v < 60 && -u > fd) { fd = -u; far = b; } }
    const t = best || far; if (t) { t.focus(); t.scrollIntoView({ block: 'nearest' }); Snd.fx('uiMove'); }
  }
  const back = () => { const b = [...ui.querySelectorAll('button')].reverse().find(b => ['返回', '取消'].includes(b.textContent)) || (G.mode === 'pause' && [...ui.querySelectorAll('button')].find(b => b.textContent === '繼續')); if (b) { b.click(); return true; } };
  addEventListener('keydown', e => {
    G.pad = 0; if (G.mode === 'map') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat || /^Arrow/.test(e.code)) mapKey(e.code); return; }
    if (e.code === 'F11') { e.preventDefault(); full(); return; }
    if (G.mode === 'play' && (e.code === 'KeyM' || e.code === 'Tab') && !e.repeat) { e.preventDefault(); openMap(); return; }
    if (!shown()) return; const d = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] }[e.code];
    if (d) { e.preventDefault(); e.stopImmediatePropagation(); move(...d); } else if (e.code === 'KeyJ' && !e.repeat) { e.preventDefault(); e.stopImmediatePropagation(); document.activeElement?.click?.(); } else if (e.code === 'Escape' && !e.repeat && back()) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  let was = {}, rep = 0, held = 0;        // held：上一格正在操控角色；離開操控就把所有鍵放開
  function poll(dt) {
    let p = null; try { p = [...navigator.getGamepads()].find(q => q && q.connected); } catch {} if (!p) { if (Object.values(was).some(Boolean)) release(); was = {}; return; }
    const b = i => !!p.buttons[i]?.pressed || (p.buttons[i]?.value || 0) > .4, ax = p.axes[0] || 0, ay = p.axes[1] || 0, now = {}; for (let i = 0; i < 16; i++) now[i] = b(i);
    now.L = b(14) || ax < -.45; now.R = b(15) || ax > .45; now.U = b(12) || ay < -.6; now.D = b(13) || ay > .6; const hit = k => now[k] && !was[k], any = Object.keys(now).some(hit); if (any) { G.pad = 1; Snd.init(); }
    const done = () => { was = now; }, ctl = !video.on && !shown() && (G.mode === 'play' || G.mode === 'siege' || G.mode === 'raid'); if (held && !ctl) release(); if (!held && ctl) for (const k of 'LRUD') was[k] = false; held = ctl;
    if (video.on) { if (hit(0) || hit(1) || hit(9)) video.end(); return done(); }
    if (G.mode === 'map') { if (hit(1) || hit(8) || hit(9)) closeMap(); else { if (hit('L') || hit(4)) mapKey('ArrowLeft'); if (hit('R') || hit(5)) mapKey('ArrowRight'); if (hit(3) || hit(6) || hit(7)) mapKey('KeyZ'); } return done(); }
    if (G.mode === 'talk') { if (hit(1) || hit(9)) G.talk.skip(); else if (hit(3)) G.talk.auto(); else if (hit(0) || hit(2)) G.talk.next(); return done(); }
    if (shown()) { const dir = ['L', 'R', 'U', 'D'].find(k => now[k]); rep -= dt; if (dir && (hit(dir) || rep <= 0)) { rep = hit(dir) ? .38 : .12; move(dir === 'L' ? -1 : dir === 'R' ? 1 : 0, dir === 'U' ? -1 : dir === 'D' ? 1 : 0); } if (hit(0) || hit(2)) document.activeElement?.click?.(); else if (hit(1) || (hit(9) && G.mode === 'pause')) back(); return done(); }
    if (hit(9)) { release(); G.pause(); return done(); }
    if (G.mode === 'play') { if (hit(8)) { release(); openMap(); return done(); } for (const i in PAD) if (i < 12 && now[i] !== !!was[i]) G.setKey(PAD[i], now[i]); for (const [k, n] of [['L', 'left'], ['R', 'right'], ['U', 'up'], ['D', 'down']]) if (now[k] !== !!was[k]) G.setKey(n, now[k]); }
    if (G.mode === 'raid') { const Q = G.raid, z = v => abs(v) > .18 ? v : 0; Q.keys.ax = clamp(z(ax) + (now.L && !z(ax) ? -1 : 0) + (now.R && !z(ax) ? 1 : 0), -1, 1); Q.keys.ay = clamp(z(ay) + (now.U && !z(ay) ? -1 : 0) + (now.D && !z(ay) ? 1 : 0), -1, 1); const sl = !!(now[5] || now[7] || now[0]), s0 = !!(was[5] || was[7] || was[0]); if (sl !== s0) Q.key('ShiftLeft', sl); if (hit(3) || hit(1) || hit(2)) Q.ult(); }
    if (G.mode === 'siege') { const S = G.siege, z = v => abs(v) > .16 ? v * abs(v) * 1150 * dt : 0; S.M.x = clamp(S.M.x + z(ax) + (b(15) - b(14)) * 560 * dt, 10, VW - 10); S.M.y = clamp(S.M.y + z(ay) + (b(13) - b(12)) * 560 * dt, 10, VH - 10); const sh = now[0] || now[2] || now[7], w0 = was[0] || was[2] || was[7]; if (sh !== !!w0) S.key('KeyJ', sh); const fr = S.S?.front, gd = !!(now[4] || now[5] || now[6] || now[1]), g0 = !!(was[4] || was[5] || was[6] || was[1]); if (fr && gd !== g0) S.key('ShiftLeft', gd); if (hit(3) || !fr && hit(6)) S.key('Space', true); if (!fr && hit(1)) S.key('KeyR', true); }
    done();
  }
  function release() { for (const i in PAD) G.setKey(PAD[i], false); G.siege?.key('KeyJ', false); G.siege?.key('ShiftLeft', false); G.raid?.release(); }
  const rumble = (s, w, ms) => { if (!G.pad || !SET.rum) return; try { for (const p of navigator.getGamepads()) p?.vibrationActuator?.playEffect('dual-rumble', { duration: ms, strongMagnitude: s, weakMagnitude: w }); } catch {} };
  addEventListener('gamepadconnected', () => { G.pad = 1; toast('手把已連接'); }); addEventListener('gamepaddisconnected', () => { G.pad = 0; release(); if (['play', 'pvp', 'siege', 'raid'].includes(G.mode)) G.pause(); toast('手把已中斷'); });
  let tt = null; function toast(s) { tt ||= stage.appendChild(Object.assign(document.createElement('div'), { id: 'toast' })); tt.textContent = s; tt.className = 'on'; clearTimeout(tt.h); tt.h = setTimeout(() => tt.className = '', 2200); }

  // ───── 設定 ─────
  const full = () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {}); };
  function apply() { Snd.level(SET.mus / 10, SET.sfx / 10); G.vo?.level(SET.vo / 10); vd.volume = SET.mov / 10; LS.set(PART.key + '-set', SET); }
  const ROWS = [['音樂音量', 'mus', 10], ['音效音量', 'sfx', 10], ['配音音量', 'vo', 10], ['影片音量', 'mov', 10], ['難度', 'diff', ['輕鬆', '普通', '困難']], ['畫面震動', 'shake', ['關', '弱', '強']], ['傷害數字', 'num', ['關', '開']], ['小地圖', 'mini', ['關', '開']], ['手把震動', 'rum', ['關', '開']]];
  function settings(ret) {
    menu(`<h1>設定</h1><h2>${isTouch() ? '點左右箭頭調整' : '← → 調整'}，會自動記住。難度只影響受到的傷害。</h2>`, [['全螢幕切換', full], ['操作說明', () => controls(ret)], ['恢復預設', () => { Object.assign(SET, { mus: 7, sfx: 8, vo: 9, mov: 8, diff: 1, shake: 2, num: 1, mini: 1, rum: 1 }); apply(); settings(ret); }], ...(PART.priv ? [['隱私權', () => privacy(ret)]] : []), ['返回', ret]]); ui.className = 'slots sys';
    const g = document.createElement('div'); g.className = 'opts'; for (const [n, k, o] of ROWS) { if (k === 'rum' && isTouch() && !G.pad) continue; const b = document.createElement('button'), top = Array.isArray(o) ? o.length - 1 : o; b.className = 'opt'; const show = () => { b.innerHTML = `<span>${n}</span><i>◀</i>${Array.isArray(o) ? `<em>${o[SET[k]]}</em>` : `<em class="bar">${Array.from({ length: 10 }, (_, i) => `<u class="${i < SET[k] ? 'y' : ''}"></u>`).join('')}</em>`}<i>▶</i>`; }; b.adj = d => { SET[k] = clamp((+SET[k] || 0) + (+d || 0), 0, top); show(); apply(); Snd.fx(k === 'sfx' ? 'kick' : 'uiMove'); if (k === 'rum' && SET.rum) rumble(.7, .5, 200); };
      b.onclick = e => { Snd.init(); const r = b.getBoundingClientRect(); if (!r.width) return; const lx = (R, c) => { const q = local(R, c.clientX, c.clientY); return q[0] / q[2]; }, x = e.clientX ? lx(r, e) : 1; if (Array.isArray(o)) { if (x < .52) b.adj(-1); else if (SET[k] === top && !e.clientX) { SET[k] = -1; b.adj(1); } else b.adj(1); } else { const q = b.querySelector('.bar').getBoundingClientRect(); const u = e.clientX ? lx(q, e) : -1; if (u > -.02 && u < 1.02) b.adj(max(0, min(10, ceil(u * 10))) - SET[k]); else b.adj(e.clientX && x < .6 ? -1 : 1); } }; b.onmouseenter = () => b.focus(); show(); g.append(b); }
    ui.insertBefore(g, ui.lastChild); g.firstChild.focus();
  }
  const KEYT = [['移動', '方向鍵／A D', '左搖桿／十字鍵'], ['跳', '空白鍵／K', 'A'], ['攻擊', 'J／Z', 'X'], ['閃避', 'L／Shift', 'B'], ['格擋', 'E／F', 'LT'], ['嵐腳', 'U', 'Y'], ['風車', 'I', 'LB'], ['百裂腿', '按住 H', '按住 RB'], ['大招（能量滿）', 'O／Q', 'RT'], ['掃腿', '↓＋J', '↓＋X'], ['往下重踩', '空中 ↓＋J', '空中 ↓＋X'], ['進門', '↑', '搖桿往上'], ['地圖', 'M／Tab', 'View（選擇鍵）'], ['暫停', 'Esc／P', 'Menu（開始鍵）'], ['劇情：下一句／跳過', 'J／Esc', 'A／B']];
  const KEYH = [['移動', '左邊搖桿，手指放哪裡都可以'], ['跳', '「跳」，空中再按一次可以二段跳'], ['攻擊', '「踢」連按會接連段'], ['掃腿', '搖桿往下＋「踢」'], ['往下重踩', '空中搖桿往下＋「踢」'], ['閃避', '「閃」，可以穿過攻擊'], ['格擋', '搖桿往下＋「閃」'], ['招式', '「技」點一下／搖桿往上＋技／長按'], ['大招', '能量滿了會出現按鈕'], ['進門', '站到門前，搖桿往上']];
  // 隱私權政策（商店規定 App 裡也要看得到；完整版在網站）
  function privacy(ret) { menu(`<h1>隱私權政策</h1><div class="keys priv"><p>這個遊戲不收集、不上傳、也不分享任何個人資料。</p><p>沒有帳號、沒有廣告、沒有付費項目，也沒有分析或追蹤工具。</p><p>遊戲進度和設定只存在你自己的裝置上。清除 App 資料或移除遊戲，紀錄就會一起刪除。</p><p>點外部連結時會打開瀏覽器，那些網站適用它們自己的規定。</p><p>完整內容：${PART.priv.replace('https://', '')}</p></div>`, [['看完整內容', () => { const a = document.createElement('a'); a.href = PART.priv; a.target = '_blank'; a.rel = 'noopener'; a.click(); }], ['返回', () => settings(ret)]]); ui.className = 'slots sys'; }
  function controls(ret) { if (isTouch() && !G.pad) { menu(`<h1>操作說明</h1><table class="keys ctl">${KEYH.map(r => `<tr><th>${r[0]}</th><td>${r[1]}</td></tr>`).join('')}</table>`, [['返回', () => settings(ret)]]); ui.className = 'slots sys'; return; } menu(`<h1>操作說明</h1><table class="keys ctl"><tr><th></th><th>鍵盤</th><th>手把</th></tr>${KEYT.map(r => `<tr><th>${r[0]}</th><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</table>`, [['返回', () => settings(ret)]]); ui.className = 'slots sys'; }

  // ───── 看影片 ─────
  const MOV = [['opening', '開場　紅月之夜'], ['eye', '赤月之眼'], ['crescent', '大招　赤月斷界'], ['phase2', '深淵解放'], ['finisher', '終結　十字斬'], ['ending', '結局　天亮了'], ...(!PART.demo && PART.n === 1 ? [['blood_dragon', '二周目　血月魔龍']] : [])];
  function movies() { const L = MOV.filter(m => (m[0] !== 'ending' || prog() > 6) && (m[0] !== 'blood_dragon' || prog() > 7));
    menu(`<h1>看影片</h1><h2>${L.length < MOV.length ? '破關後會解鎖更多影片' : '全部影片都開了'}</h2>`, [['全部播放', () => run(L.map(m => m[0]))], ['返回', title]]); ui.className = 'slots'; const g = document.createElement('div'); g.className = 'grid mov'; g.style.setProperty('--c', 3);
    for (const [k, n] of L) { const b = document.createElement('button'); b.className = 'slot'; b.innerHTML = `<i style="background-image:url(media/mv_${k}.jpg${V})"></i><div><span class="n">${n}</span><span class="q">${{ opening: '23 秒', eye: '2 秒', crescent: '3 秒', phase2: '3 秒', finisher: '8 秒', ending: '23 秒', blood_dragon: '15 秒' }[k]}</span></div>`; b.onclick = () => run([k]); b.onmouseenter = () => b.focus(); g.append(b); } ui.insertBefore(g, ui.lastChild); g.firstChild.focus();
  }
  function run(l) { Snd.init(); const music = l.includes('ending'); ui.className = 'hide'; const next = () => { if (!l.length) { Snd.music('title'); movies(); return; } const k = l.shift(); Snd.music(k === 'opening' || k === 'blood_dragon' ? null : ['ending', 'finisher'].includes(k) ? k : 'boss'); video.play(k, next, true); }; next(); }

  // ───── 地圖：走過的地方才會畫出來 ─────
  const CW = 320, CH = 360, seen = LS.get(PART.key + '-map', {}), sets = {}; let dirty = 0, tick = 0, M = null;
  const cells = id => sets[id] ||= new Set(seen[id] || []), nx = R => ceil(R.w / CW), ny = R => ceil(R.h / CH);
  function visit(dt) { if ((tick -= dt) > 0) return; tick = .15; const p = G.P, R = G.room; if (!p || !R) return; const s = cells(R.id), n = s.size, x0 = floor((p.x - 500) / CW), x1 = floor((p.x + 500) / CW), y0 = floor((p.y - 440) / CH), y1 = floor((p.y + 60) / CH); for (let x = max(0, x0); x <= min(nx(R) - 1, x1); x++) for (let y = max(0, y0); y <= min(ny(R) - 1, y1); y++) s.add(y * 100 + x); if (s.size !== n) { dirty = 1; delete shapes[R.id]; } if (dirty && (dirty += .15) > 3) flush(); }
  function flush() { for (const k in sets) seen[k] = [...sets[k]]; LS.set(PART.key + '-map', seen); dirty = 0; }
  function forget() { for (const k in seen) delete seen[k]; for (const k in sets) delete sets[k]; for (const k in shapes) delete shapes[k]; flush(); }
  const COL = { u: ['#5a6684', '#c4d2ea'], r: ['#4a4658', '#a8a0b8'], p: ['#6a5a28', '#b89a44'], q: ['#7a5a1c', '#c8963a'], a: ['#2a4a6e', '#4b7db0'], b: ['#2c5a50', '#4a9a86'], e: ['#5c4d22', '#94803a'], f: ['#235a5e', '#3c9498'], h: ['#3a3a6a', '#5a5aa8'], k: ['#1c2c5e', '#3450a0'], z: ['#4a2a6e', '#7d4bb0'], c: ['#5a2a6e', '#8d4bb0'], w: ['#2c4a5c', '#4a7f9a'], s: ['#23525a', '#3c8c94'], g: ['#5c4d22', '#94803a'], t: ['#6a3420', '#a85a35'], d: ['#5e1626', '#a0283f'], n: ['#5a4316', '#b08a34'] }, SX = 72 / 1280, sy = R => (R.h > 900 ? 44 : 78) / 720, shapes = {};
  // 房間外形：天花板到地面的空間，挖掉牆和高台，再依走過的格子顯示
  function shape(id, zone) {
    if (shapes[id]) return shapes[id]; const R = G.ROOMS[id], SY = sy(R), w = R.w * SX, h = R.h * SY, k = 2, mk = () => { const c = document.createElement('canvas'); c.width = ceil(w * k) + 12; c.height = ceil(h * k) + 12; const g = c.getContext('2d'); g.translate(6, 6); g.scale(k * SX, k * SY); return [c, g]; };
    const [a, g] = mk(); g.fillStyle = '#fff'; let sd = id.charCodeAt(0) * 7 + id.charCodeAt(1); const step = 640; for (let x = 0; x < R.w; x += step) { const tops = [...R.P.filter(p => p[0] < x + step && p[0] + p[2] > x).map(p => p[1]), ...R.S.filter(p => p[0] < x + step && p[0] + p[2] > x).map(p => p[1])], hi = min(...tops, R.h), c = R.h > 900 ? 0 : min([0, 60, 120, 170, 90][(sd = sd * 13 + 5) % 5], max(0, hi - 210)); g.fillRect(x, c, min(step, R.w - x) + 1, R.h - c); }
    g.globalCompositeOperation = 'destination-out'; for (const s of R.S) if (!s[4]) g.fillRect(s[0], s[1], s[2], max(s[3], R.h - s[1] < 260 ? R.h : 0)); g.lineWidth = 16; for (const p of R.P) g.fillRect(p[0], p[1], p[2], 22);
    const s = cells(id); for (let x = 0; x < nx(R); x++) for (let y = 0; y < ny(R); y++) if (!s.has(y * 100 + x)) g.fillRect(x * CW, y * CH, CW + 1, CH + 1);
    const tint = (src, col) => { const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const q = c.getContext('2d'); q.drawImage(src, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, c.width, c.height); return c; };
    const line = tint(a, '#d9b878'), out = (f) => { const c = document.createElement('canvas'); c.width = a.width; c.height = a.height; const q = c.getContext('2d'); for (let i = 0; i < 8; i++) q.drawImage(line, Math.cos(i * PI / 4) * 2.4, sin(i * PI / 4) * 2.4); q.drawImage(tint(a, f), 0, 0); return c; };
    return shapes[id] = { w, h, off: out(COL[zone][0]), on: out(COL[zone][1]), n: s.size, all: nx(R) * ny(R) };
  }
  // 依門的位置把房間接起來；太長就換到下一排
  function layout(c) {
    if (c.map) return c.map; const pos = {}, rows = [[]], LIM = 13.4 * 72, G0 = 12; let x = 0, prev = null; const links = [];
    for (const id of c.rooms) {
      const R = G.ROOMS[id], SY = sy(R), w = R.w * SX, h = R.h * SY; let from = null; for (const q of c.rooms) if (pos[q]) for (const d of G.ROOMS[q].doors) if (d.to === id && !from) from = { q, d }; const pv = { d7: 'n1', n2: 'd7', n3: 'n2' }[id]; if (!from && pos[pv]) from = { q: pv, d: { x: 1800, y: 600, at: [0, 600] } }; if (!from) { pos[id] = { x: 0, y: 0, w, h, r: 0 }; rows[0].push(id); x = w; continue; }
      const { q, d } = from, a = pos[q]; if (d.up && id === 'tower') { pos[id] = { x: a.x + d.x * SX - w / 2, y: a.y - h - G0 * 1.4, w, h, r: a.r }; rows[a.r].push(id); links.push([q, id, 'up']); continue; }
      const y = a.y + d.y * sy(G.ROOMS[q]) - d.at[1] * SY; if (a.x + a.w + G0 + w > LIM) { rows.push([id]); pos[id] = { x: 0, y: 0, w, h, r: rows.length - 1 }; links.push([q, id, 'wrap']); } else { pos[id] = { x: a.x + a.w + G0, y, w, h, r: a.r }; rows[a.r].push(id); links.push([q, id, 'side', d.y, d.at[1]]); }
    }
    let Y = 0, W = 0; for (const r of rows) { const t = min(...r.map(i => pos[i].y)), b = max(...r.map(i => pos[i].y + pos[i].h)); for (const i of r) { pos[i].y += Y - t; W = max(W, pos[i].x + pos[i].w); } Y += b - t + 46; } return c.map = { pos, links, W, H: Y - 46 };
  }
  function openMap(from) { const i = max(0, G.ch || 0), list = G.CHAPTERS.map((c, j) => c.rooms ? j : -1).filter(j => j >= 0); M = { i: list.includes(i) ? i : 0, list, t: 0, z: 0, from }; G.mode = 'map'; ui.className = 'hide'; Snd.pause(1); Snd.fx('uiOk'); }
  // 觸控：右上角關閉、左右上方的箭頭換章節、點中間放大
  stage.addEventListener('pointerdown', e => { if (G.mode !== 'map' || e.pointerType === 'mouse') return; e.preventDefault(); const q = local(stage.getBoundingClientRect(), e.clientX, e.clientY), x = q[0] / q[2] * VW, y = q[1] / q[3] * VH; if (x > VW - 230 && y < 130) closeMap(); else if (y < 150) mapKey(x < VW / 2 ? 'ArrowLeft' : 'ArrowRight'); else mapKey('KeyZ'); });
  const mapX = () => { if (!isTouch() || G.pad) return; ctx.fillStyle = '#3a0f1be8'; ctx.strokeStyle = '#d9ab64'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(VW - 204, 34, 164, 68, 10); ctx.fill(); ctx.stroke(); drawText(ctx, '關閉', VW - 122, 78, { z: 28, w: 700, col: '#ffe6c0', align: 'center' }); };
  function closeMap() { const f = M.from; M = null; flush(); Snd.fx('uiMove'); if (f) return f(); G.mode = 'play'; for (const k in G.keys) G.keys[k] = false; Snd.pause(0); }
  function mapKey(c) { if (['Escape', 'KeyM', 'Tab', 'Enter', 'KeyP'].includes(c)) return closeMap(); const d = /Left|KeyA/.test(c) ? -1 : /Right|KeyD/.test(c) ? 1 : 0; if (d) { const n = M.list.indexOf(M.i) + d; if (M.list[n] !== undefined) { M.i = M.list[n]; M.t = 0; Snd.fx('uiMove'); } } if (c === 'KeyZ') { M.z ^= 1; Snd.fx('uiMove'); } }
  const icon = (k, x, y, h) => { const i = IMG[k]; if (i) { const w = i.width * h / i.height; ctx.drawImage(i, x - w / 2, y - h / 2, w, h); return 1; }
    const r = h / 2, C = ctx; C.save(); C.translate(x, y); C.lineWidth = max(1.2, r * .16); C.strokeStyle = '#1a0a10'; C.lineJoin = 'round'; C.beginPath();
    if (k === 'map_save') { C.fillStyle = '#ffd36e'; C.roundRect(-r * .8, -r * .1, r * 1.6, r * .9, r * .15); C.fill(); C.stroke(); C.beginPath(); C.moveTo(-r * .8, -r * .1); C.lineTo(-r * .55, -r * .85); C.lineTo(r * .95, -r * .85); C.lineTo(r * .8, -r * .1); C.closePath(); C.fillStyle = '#c98a35'; C.fill(); C.stroke(); }
    else if (k === 'map_door') { C.fillStyle = '#e0502f'; C.moveTo(-r * .6, r); C.lineTo(-r * .6, -r * .2); C.arc(0, -r * .2, r * .6, PI, 0); C.lineTo(r * .6, r); C.closePath(); C.fill(); C.stroke(); C.fillStyle = '#ffd98a'; C.beginPath(); C.arc(r * .25, r * .3, r * .13, 0, 7); C.fill(); }
    else if (k === 'map_boss') { C.fillStyle = '#e9dcc8'; C.moveTo(-r * .55, -r * .45); C.lineTo(-r * .95, -r); C.lineTo(-r * .2, -r * .7); C.lineTo(r * .2, -r * .7); C.lineTo(r * .95, -r); C.lineTo(r * .55, -r * .45); C.lineTo(r * .6, r * .2); C.lineTo(r * .3, r * .45); C.lineTo(r * .3, r * .9); C.lineTo(-r * .3, r * .9); C.lineTo(-r * .3, r * .45); C.lineTo(-r * .6, r * .2); C.closePath(); C.fill(); C.stroke(); C.fillStyle = '#d3122f'; for (const d of [-1, 1]) { C.beginPath(); C.arc(d * r * .27, -r * .05, r * .18, 0, 7); C.fill(); } }
    else { for (const d of [-1, 1]) { C.save(); C.rotate(d * PI / 4); C.fillStyle = '#dfe4ee'; C.beginPath(); C.moveTo(-r * .13, r * .45); C.lineTo(-r * .13, -r * .8); C.lineTo(0, -r); C.lineTo(r * .13, -r * .8); C.lineTo(r * .13, r * .45); C.closePath(); C.fill(); C.stroke(); C.fillStyle = '#c98a35'; C.fillRect(-r * .4, r * .4, r * .8, r * .16); C.fillRect(-r * .1, r * .5, r * .2, r * .45); C.restore(); } } C.restore(); };
  function you(x, y, r) { const p = .5 + .5 * sin(performance.now() / 220); glow(x, y, r * 2.4, '#ff3050', .35 + .35 * p); const f = face(G.hero); ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = '#1a0610'; ctx.fill(); ctx.clip(); const i = f?.i || f; if (i?.width) { const w = r * (f.z || 2) * 1.25, h = w * i.height / i.width; ctx.drawImage(i, x - w * (f.ox ?? .5), y - h * (f.oy ?? .5), w, h); } ctx.restore(); if (!icon('map_ring', x, y, r * 2.95)) { ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); } }
  function drawMap(dt) {
    M.t += dt; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#0a060c'; ctx.fillRect(0, 0, VW, VH); if (IMG.map_paper) ctx.drawImage(IMG.map_paper, 0, 0, VW, VH); const c = G.CHAPTERS[M.i], L = layout(c), here = G.ch === M.i && L.pos[G.room?.id];
    const s0 = min(1040 / L.W, 440 / L.H, 1.45), s = s0 * (M.z ? 1.9 : 1); let ox = VW / 2 - L.W * s / 2, oy = 346 - L.H * s / 2; const at = here && G.P ? [here.x + G.P.x * SX, here.y + (G.P.y - 60) * sy(G.room)] : [L.W / 2, L.H / 2]; if (M.z) { ox = VW / 2 - at[0] * s; oy = 350 - at[1] * s; }
    ctx.save(); ctx.beginPath(); ctx.rect(60, 112, VW - 120, 466); ctx.clip(); ctx.globalAlpha = min(1, M.t * 4); ctx.translate(ox, oy); ctx.scale(s, s); let got = 0, all = 0; const known = id => cells(id).size > 0;
    ctx.lineWidth = 3; ctx.lineCap = 'round'; for (const [a, b, k, ya, yb] of L.links) { if (!known(a) || !known(b)) continue; const A = L.pos[a], B = L.pos[b]; ctx.strokeStyle = '#d9b878'; ctx.setLineDash(k === 'wrap' ? [3, 7] : []); ctx.beginPath(); if (k === 'up') { ctx.moveTo(B.x + B.w / 2, B.y + B.h - 4); ctx.lineTo(B.x + B.w / 2, A.y + 6); } else if (k === 'side') { const y = A.y + (ya - 50) * sy(G.ROOMS[a]); ctx.moveTo(A.x + A.w - 2, y); ctx.lineTo(B.x + 2, y); } else { const Ra = G.ROOMS[a], da = Ra.doors.find(d => d.to === b), y = A.y + (da.y - 50) * sy(Ra), Rb = G.ROOMS[b], yb2 = B.y + (da.at[1] - 50) * sy(Rb), m = B.y - 23; ctx.moveTo(A.x + A.w, y); ctx.lineTo(A.x + A.w + 14, y); ctx.lineTo(A.x + A.w + 14, m); ctx.lineTo(-14, m); ctx.lineTo(-14, yb2); ctx.lineTo(0, yb2); } ctx.stroke(); } ctx.setLineDash([]);
    for (const id of c.rooms) { const q = L.pos[id], h = shape(id, c.id); got += h.n; all += h.all; if (!h.n) continue; ctx.drawImage(here && id === G.room.id ? h.on : h.off, q.x - 3, q.y - 3, h.off.width / 2, h.off.height / 2);
      const R = G.ROOMS[id], SY = sy(R), see = (x, y) => cells(id).has(floor(min(R.h - 1, y) / CH) * 100 + floor(x / CW)), I = (k, x, y, z) => icon(k, q.x + x * SX, q.y + y * SY, z); for (const i of R.items) if (i[0] === 'save' && see(i[1], i[2] - 40)) I('map_save', i[1], i[2] - 150, 22); for (const d of R.doors) if ((!d.hid || G.flags?.[d.need]) && see(clamp(d.x, 0, R.w - 1), d.y - 40)) I('map_door', d.x, d.y - 140, 25); if (R.boss) I('map_boss', R.w * .55, 330, 34); (R.amb || []).forEach(a => { if (see(a.x + a.w / 2, 560)) I('map_amb', a.x + a.w / 2, 330, 27); }); }
    if (here && G.P) you(at[0], at[1], 11 / s * 1.15); ctx.restore();
    drawText(ctx, c.n, VW / 2, 66, { z: 34, w: 900, serif: 1, align: 'center', col: '#ffe6b8', line: 6 }); if (M.list.indexOf(M.i) > 0) drawText(ctx, '◀', VW / 2 - 250, 64, { z: 24, align: 'center', col: '#d9b878' }); if (M.list.indexOf(M.i) < M.list.length - 1) drawText(ctx, '▶', VW / 2 + 250, 64, { z: 24, align: 'center', col: '#d9b878' });
    drawText(ctx, got ? `已探索 ${floor(got / all * 100)}%` : '還沒有去過這裡', VW / 2, 98, { z: 18, w: 500, align: 'center', col: '#e6d5bf' }); if (IMG.map_compass) { ctx.globalAlpha = .8; icon('map_compass', VW - 118, 560, 104); ctx.globalAlpha = 1; }
    if (here) { if (IMG.map_ribbon) { const i = IMG.map_ribbon; ctx.drawImage(i, VW / 2 - 190, 584, 380, 64); } ctx.font = '900 24px HongTitle,serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#1d0a05'; ctx.fillText(G.room.name, VW / 2, 625); ctx.textAlign = 'left'; }
    let x = 330; for (const [k, n] of [['map_save', '音樂盒'], ['map_door', '出入口'], ['map_amb', '包圍戰'], ['map_boss', '關主']]) { icon(k, x, 664, 24); drawText(ctx, n, x + 20, 670, { z: 17, w: 500, col: '#e6d5bf' }); x += 118; } drawText(ctx, G.pad ? '左右 換章節　Y 放大　B 關閉' : isTouch() ? '點地圖 放大' : '← → 換章節　Z 放大　M 關閉', x + 10, 670, { z: 17, w: 500, col: '#e6d5bf' }); mapX();
  }
  // 右上角小地圖
  function mini() {
    if (!SET.mini || !G.P || !G.room || (G.boss && !G.boss.dead)) return; const id = G.room.id, SY = sy(G.room), see = (a, b) => cells(id).has(floor(clamp(b, 0, G.room.h - 1) / CH) * 100 + floor(clamp(a, 0, G.room.w - 1) / CW)), z = G.CHAPTERS[G.ch]?.id || 'c', h = shape(id, z), w = 200, H = 98, x = VW - w - 18, y = 18 + (id === 'tower' || G.room.seal ? 52 : 0), px = G.P.x * SX, py = (G.P.y - 60) * SY; ctx.save(); ctx.globalAlpha = .82; ctx.beginPath(); ctx.roundRect(x, y, w, H, 6); ctx.fillStyle = '#0a0610b8'; ctx.fill(); ctx.strokeStyle = '#d9b87888'; ctx.lineWidth = 1; ctx.stroke(); ctx.clip();
    const ox = x + w / 2 - (h.w < w - 16 ? h.w / 2 : clamp(px, w / 2 - 8, h.w - w / 2 + 8)), oy = y + H / 2 - (h.h < H - 8 ? h.h / 2 : clamp(py, H / 2 - 6, h.h - H / 2 + 6)); ctx.drawImage(h.on, ox - 3, oy - 3, h.on.width / 2, h.on.height / 2); const R = G.room; for (const i of R.items || []) if (i[0] === 'save' && see(i[1], i[2] - 40)) icon('map_save', ox + i[1] * SX, oy + (i[2] - 140) * SY, 14); for (const d of R.doors) if ((!d.hid || G.flags[d.need]) && see(d.x, d.y - 40)) icon('map_door', ox + d.x * SX, oy + (d.y - 130) * SY, 15); ctx.fillStyle = '#ff4560'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(ox + px, oy + py, 4.5, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  apply(); return { SET, poll, settings, movies, openMap, drawMap, mini, visit, forget, rumble, move, back, toast, layout };
}
