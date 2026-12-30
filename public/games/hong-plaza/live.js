// 活立繪：每個角色拆成後髮、身體、手臂、頭、前髮、閉眼，疊在同一張原圖座標（1728×2304）上做網格變形
// 呼吸（胸口起伏、肩膀上抬）、重心左右擺（腳不動）、頭轉動與歪頭、眨眼、手臂換動作、頭髮衣襬慢一拍跟上
const { sin, cos, min, max, hypot, exp, PI } = Math, cl = (v, a, b) => min(b, max(a, v)), ss = (a, b, v) => { const u = cl((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const OW = 864, OH = 1152, NX = 22, NY = 30;
// neck：頭的轉軸；face：臉中心與半徑；hip：腰以上才呼吸；arm：[肩, 肘, 手]；ges：動作時 [上臂, 前臂] 角度
// arm2／wrist／turn：挑釁手勢的手臂（肩肘手、手腕、兩張手臂圖的角度差）
// R 布料區塊＝[固定點x,y, 末端x,y, 半寬, 擺幅, 速度, 慣性, 選角動作時的飄動量]；legs：裙子晃動時不跟著動的腿部範圍
const RIG = {
  hong: { neck: [866, 490], face: [866, 350, 190], hip: 1010, foot: 2236, chest: [865, 690], arm: [[700, 600], [500, 735], [600, 470]], hy: 510, bat: [1205, 420],
    R: { back: [[850, 230, 830, 1090, 430, 20, .8, 1, 130], [770, 330, 380, 930, 120, 15, 1.1, .5, 25]], front: [[745, 330, 735, 660, 42, 8, 1.1, .5, 22], [965, 330, 985, 660, 42, 8, 1, .5, 26]], body: [[790, 960, 690, 1300, 120, 9, 1, .35, 12], [930, 960, 1050, 1300, 120, 9, .9, .35, 12]] }, hem: [1262, 1330] },
  kungfu: { neck: [856, 440], face: [826, 290, 190], hip: 1040, foot: 2269, chest: [800, 690], arm: [[1012, 570], [1105, 800], [1290, 690]], arm2: [[1012, 570], [1110, 800], [1200, 600]], wrist: [1162, 695], turn: -.63, bat: [1290, 560],
    R: { back: [[880, 240, 1230, 950, 260, 24, .9, 1], [700, 330, 690, 540, 60, 7, 1.2, .5]], front: [[728, 300, 760, 470, 38, 6, 1.1, .5], [935, 300, 905, 470, 34, 6, 1, .5], [962, 235, 985, 400, 46, 9, 1.5, .9], [1030, 235, 1065, 355, 34, 11, 1.7, .9]], body: [[1070, 1080, 1400, 1960, 95, 24, .9, .5], [790, 1250, 850, 1960, 130, 7, .8, .25]] } },
  feather: { neck: [852, 450], face: [838, 320, 185], hip: 960, foot: 2243, chest: [820, 680], arm: [[712, 600], [612, 850], [290, 1060]], sw: 1, legs: [670, 960, 1230], bat: [285, 930],
    R: { back: [[880, 170, 1190, 990, 230, 26, .9, 1, 70]], front: [[735, 350, 785, 530, 40, 7, 1.1, .5], [952, 350, 925, 530, 40, 7, 1, .5]], body: [[760, 900, 300, 2170, 230, 18, .8, .45, 125], [950, 900, 1500, 2170, 230, 18, .85, .45, 125], [820, 930, 820, 1560, 430, 0, 1, 0, 62]] } },
  bloodmoon: { neck: [863, 496], face: [863, 352, 178], hip: 1020, foot: 2234, chest: [863, 690], legs: [690, 1036, 1260], bat: [1220, 420],
    wing: { px: 863, py: 660, span: 710, amp: .145, lag: .58, spread: .22, flex: .085 },
    R: { back: [[863, 200, 863, 925, 310, 22, .85, 1, 95]], front: [[758, 340, 745, 580, 44, 7, 1.1, .5, 18], [968, 340, 980, 580, 44, 7, 1, .5, 18]], body: [[720, 1020, 460, 2060, 240, 18, .85, .45, 95], [1006, 1020, 1266, 2060, 240, 18, .82, .45, 95]] } },
  dragon: { neck: [863, 470], face: [863, 336, 175], hip: 990, foot: 2234, chest: [863, 660], legs: [670, 1056, 1260], bat: [1220, 430],
    wing: { px: 863, py: 615, span: 685, amp: .135, lag: .32, spread: .20, flex: .105, lr: 1 },
    tail: { px: 880, py: 1020, ex: 1470, ey: 1430, amp: 24, spd: 1.35, burst: 52 },
    R: { back: [[730, 240, 580, 955, 155, 24, .95, 1, 85], [996, 240, 1146, 955, 155, 24, .9, 1, 85]], front: [[762, 315, 754, 520, 40, 7, 1.1, .5, 16], [964, 315, 972, 520, 40, 7, 1, .5, 16]], body: [[760, 980, 620, 1540, 150, 15, .9, .4, 55], [966, 980, 1106, 1540, 150, 15, .85, .4, 55]] } },
  bone: { neck: [950, 456], face: [950, 314, 170], hip: 960, foot: 2234, chest: [942, 650], arm: [[860, 560], [820, 780], [670, 910]], staff: 1, bat: [610, 320],
    R: { back: [[950, 190, 970, 915, 290, 22, .85, 1, 90]], front: [[845, 310, 830, 560, 44, 7, 1.1, .5, 18], [1035, 310, 1050, 500, 40, 7, 1, .5, 16]], body: [] } },
};
let gl, cv, loc, vb, bad = false, META = null; const pos = new Float32Array((NX + 1) * (NY + 1) * 2), LA = {}, TX = {}, ST = {};
export async function loadLive(V = '', allow = null) {
  META = await (await fetch('art/live/live.json' + V)).json();
  const ks = Object.entries(META.who).filter(([w]) => !allow || allow.includes(w));
  await Promise.all(ks.flatMap(([w, o]) => o.L.map(([n]) => new Promise(r => { const i = new Image(); i.onload = () => { LA[w + n] = i; r(); }; i.onerror = r; i.src = `art/live/${w}_${n}.webp${V}`; }))));
}
function init() {
  cv = document.createElement('canvas'); cv.width = OW; cv.height = OH; gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: true }); if (!gl) return void (bad = true); cv.addEventListener('webglcontextlost', () => { bad = true; });
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 p,u;varying vec2 v;void main(){v=u;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);}')); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec2 v;uniform sampler2D t;uniform float a;void main(){gl_FragColor=texture2D(t,v)*a;}')); gl.linkProgram(p); gl.useProgram(p);
  const u = new Float32Array(pos.length), ix = new Uint16Array(NX * NY * 6); let n = 0; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { u[n++] = i / NX; u[n++] = j / NY; } n = 0; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; ix.set([a, a + 1, b, a + 1, b + 1, b], n); n += 6; }
  loc = gl.getUniformLocation(p, 'a'); const at = (k, d, m) => { const b = gl.createBuffer(), l = gl.getAttribLocation(p, k); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, m); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); }; at('u', u, gl.STATIC_DRAW); at('p', pos, gl.DYNAMIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.viewport(0, 0, OW, OH); gl.clearColor(0, 0, 0, 0);
}
function bind(k) { if (TX[k]) return gl.bindTexture(gl.TEXTURE_2D, TX[k]); const t = TX[k] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, LA[k]); for (const [a, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, v); }
const EY = ['e1', 'e2', 'e3', 'e4', 'e5', 'e6', 'e7']; // 眨眼格：上睫毛往下蓋（同紅的 Inochi2D），第 7 格全閉
const kf = (t, a) => { if (t <= a[0][0]) return a[0][1]; for (let i = 1; i < a.length; i++) if (t < a[i][0]) return a[i - 1][1] + (a[i][1] - a[i - 1][1]) * ss(a[i - 1][0], a[i][0], t); return a[a.length - 1][1]; };
const rot = (x, y, c, a) => { const s = sin(a), k = cos(a), u = x - c[0], v = y - c[1]; return [c[0] + u * k - v * s, c[1] + u * s + v * k]; };
// 每一格更新姿勢：look 視線方向 −1～1，on 是否被選中（選中時動作大、會做手勢）
function step(w, t, look, on) {
  const S = ST[w] ||= { A: [0, 0, 0], q: 0, gu: 0, gp: 0, t, on: 0, hx: 0, hr: 0, g: 0, gv: 0, nb: t + .8 + w.length % 4 * .7, bl: -9, v: Array.from({ length: 6 }, () => [0, 0]), ph: w.length * 1.7, og: 0 }, dt = cl(t - S.t, 0, .05); S.t = t; const k = r => 1 - exp(-dt * r), T = t + S.ph;
  S.on += ((on ? 1 : 0) - S.on) * k(4); if (on && !S.og) S.g0 = t + .15; S.og = on; const e = .55 + .45 * S.on;
  // 選角動作：選中後先做一次，之後每 5 秒左右再做。A＝[上臂, 前臂, 手腕] 角度，gu＝頭髮或裙子的飄動量，hd＝頭跟著歪
  const c = on ? (t - (S.g0 || 0)) % 5.6 : 9, off = S.c < 8 && c > 8; S.c = c; let hd = 0, A = [0, 0, 0], gu = 0, q = 0;
  if (w === 'hong') { A = [kf(c, [[0, 0], [.6, -.09], [1.1, -.07], [1.8, 0]]), kf(c, [[0, 0], [.22, .06], [.6, -.5], [1.1, -.44], [1.8, 0]]), 0]; gu = kf(c, [[.3, 0], [.8, 1], [1.6, .75], [3.6, 0]]); hd = kf(c, [[.1, 0], [.45, -.06], [.95, .05], [2, 0]]); } // 撥頭髮：手往外甩，頭髮飄起來再慢慢落下
  else if (w === 'kungfu') { const b = kf(c, [[.45, 0], [.64, 1], [.86, 0], [1.05, 1], [1.27, 0]]); q = kf(c, [[0, 0], [.32, 1], [2.4, 1], [2.75, 0]]); A = [q * -.02, -.1 * b, -.36 * b]; hd = q * -.045 + b * .02; gu = q * .5; } // 李小龍式挑釁：手收到身前，手指勾兩下
  else if (w === 'bloodmoon' || w === 'dragon') { gu = kf(c, [[0, 0], [.38, 1], [1.6, .7], [3.4, 0]]); hd = kf(c, [[.1, 0], [.6, -.045], [1.5, .035], [2.8, 0]]); } // 展翼振翅＋頭髮衣襬飄動
  else if (w === 'bone') { const v = kf(c, [[0, 0], [.45, 1], [1.5, .85], [2.9, 0]]); A = [-.065 * v, 0, 0]; gu = v * .85; hd = kf(c, [[.1, 0], [.55, .04], [1.6, -.025], [2.9, 0]]); } // 微微舉杖示意
  else { const v = kf(c, [[0, 0], [.35, 1], [2, .85], [4, 0]]); gu = v; S.gp = c * 4; A = [v * .1, v * .1, 0]; hd = v * .02 * sin(c * 4); } // 裙子左右晃
  const kk = off || S.sm > 0 ? k(9) : 1; S.sm = off ? .5 : max(0, (S.sm || 0) - dt); for (let i = 0; i < 3; i++) S.A[i] += (A[i] - S.A[i]) * kk; S.q += (q - S.q) * kk; S.gu += (gu - S.gu) * (c > 8 ? k(3) : 1);
  const tx = cl(look * .55 * S.on + sin(T * .62) * .5 * e, -1, 1); S.hx += (tx - S.hx) * k(3.2); S.hr += ((sin(T * .47 + 1) * .5 + sin(T * 1.05) * .22) * .062 * e + hd - S.hr) * k(hd ? 9 : 4);
  S.sway = sin(T * .8) * 15 * e + (w === 'feather' ? 9 * S.gu * sin(S.gp + .7) : 0); S.br = sin(T * 1.75); S.up = [sin(T * .8 - .5) * .02 * e, sin(T * .95 - 1.1) * .03 * e];
  if (t > S.nb) { S.bl = t; S.nb = t + (sin(T * 37) > .55 ? .32 : 2.2 + 2 * (sin(T * 91) + 1)); } const b = t - S.bl; S.eye = b < .1 ? b / .1 : b < .15 ? 1 : b < .33 ? 1 - (b - .15) / .18 : 0;
  // 慣性鏈：頭與身體的位移一節一節慢慢傳到髮尾
  if (S.fix) Object.assign(S, S.fix); // 檢查用：鎖住姿勢
  const rt = [S.sway + S.hx * 14 + S.hr * 260, -S.br * 5]; let p = rt; for (const v of S.v) { const q = k(9); v[0] += (p[0] - v[0]) * q; v[1] += (p[1] - v[1]) * q; p = v; } S.rt = rt; return S;
}
function deform(Q, S, n, x, y, t) {
  const { neck, face, hip, foot, chest } = Q; let dx = 0, dy = 0; const wd = globalThis.WIND ?? 1;
  for (const r of Q.R[n === 'over' ? 'body' : n] || []) { const ex = r[2] - r[0], ey = r[3] - r[1], L = hypot(ex, ey), ux = ex / L, uy = ey / L, qx = x - r[0], qy = y - r[1], u = cl((qx * ux + qy * uy) / L, 0, 1.15); if (!u) continue; const s = (qy * ux - qx * uy) / r[4], e = cl((Math.abs(s) - 1) / .6, 0, 1), g = (1 - e * e * (3 - 2 * e)) * Math.pow(u, 1.5); if (g < .002) continue;
    const T = t * 2 * r[6], wv = wd * r[5] * g * (sin(T - u * 2.9 - s * .8) + .36 * sin(T * 1.83 - u * 5 + s * 1.6)), z = min(4.99, u * 4.3), m = z | 0, f = z - m, lx = S.v[m][0] * (1 - f) + S.v[m + 1][0] * f - S.rt[0], ly = S.v[m][1] * (1 - f) + S.v[m + 1][1] * f - S.rt[1]; const gt = wv + g / Math.pow(u, Q.sw ? .5 : .2) * (r[8] || 0) * S.gu * (Q.sw ? sin(S.gp - u * 1.5) : 1 + .3 * sin(t * 8 - u * 4.5)); dx += -uy * gt + lx * g * r[7]; dy += ux * gt + ly * g * r[7]; }
  if (Q.legs && n === 'body') { const f = 1 - (1 - ss(0, 230, max(Q.legs[0] - x, x - Q.legs[1]))) * ss(Q.legs[2] - 230, Q.legs[2] + 120, y); dx *= f; dy *= f; }
  if (Q.hem && n === 'body') { const f = 1 - ss(Q.hem[0], Q.hem[1], y); dx *= f; dy *= f; }
  let X = x + dx, Y = y + dy;
  if ((n === 'wing_f' || n === 'wing_b') && Q.wing) { // 前後翅膀層：各自以脊骨翼根為軸對稱拍動＋翼尖延遲柔彎＋前後層相位差
    const W = Q.wing, sd = W.lr ? (n === 'wing_b' ? -1 : 1) : (x < W.px ? -1 : 1), pv = [W.px + sd * 34, W.py], u = cl(Math.abs(x - pv[0]) / W.span, 0, 1.15);
    const fr = W.lr ? 2.15 : 2.65, ph = n === 'wing_b' ? -W.lag : 0, fl = sin(t * fr + ph) + .22 * sin(t * fr * 2 + ph);
    const ang = sd * (fl * W.amp * (.6 + .52 * S.on) + S.gu * W.spread * (n === 'wing_b' ? .76 : 1) * (.55 + .45 * sin(t * 7.2 + ph)));
    [X, Y] = rot(X, Y, pv, ang * (.35 + .65 * Math.pow(u, .85)));
    X = W.px + (X - W.px) * (1 - .085 * Math.abs(ang) * u); Y += sin(t * fr + ph - u * 1.45) * W.flex * 145 * Math.pow(u, 1.55);
  }
  if (n === 'tail' && Q.tail) { // 龍尾：沿尾幹方向行進波擺動
    const T = Q.tail, ex = T.ex - T.px, ey = T.ey - T.py, L = hypot(ex, ey), ux = ex / L, uy = ey / L, u = cl(((x - T.px) * ux + (y - T.py) * uy) / L, 0, 1.15);
    const wv = (T.amp * (.65 + .45 * S.on) + T.burst * S.gu) * Math.pow(u, 1.35) * sin(t * T.spd * 2 - u * 2.6);
    X += -uy * wv; Y += ux * wv;
  }
  if (n === 'arm' || n === 'armb') { const nb = n === 'armb', [A, B, H] = nb ? Q.arm2 : Q.arm;
    if (Q.staff) { [X, Y] = rot(X, Y, A, S.up[0] * .7 + S.A[0]); } else {
    let a1 = hypot(A[0] - B[0], A[1] - B[1]), a2 = hypot(H[0] - B[0], H[1] - B[1]), vx = (H[0] - B[0]) / a2 - (A[0] - B[0]) / a1, vy = (H[1] - B[1]) / a2 - (A[1] - B[1]) / a1, vl = hypot(vx, vy), f = ss(-46, 46, ((x - B[0]) * vx + (y - B[1]) * vy) / vl); if (Q.hy) f = max(f, 1 - ss(Q.hy, Q.hy + 45, y)); // hy：這條線以上都是手掌，整塊跟前臂轉
    if (nb) { const W = Q.wrist, d = hypot(H[0] - W[0], H[1] - W[1]); [X, Y] = rot(X, Y, W, S.A[2] * ss(-35, 45, ((x - W[0]) * (H[0] - W[0]) + (y - W[1]) * (H[1] - W[1])) / d) * ss(W[0] - 67, W[0] - 32, x)); } // 只轉手掌，不碰肩膀
    [X, Y] = rot(X, Y, B, (S.up[1] + S.A[1] + (Q.turn || 0) * (nb ? S.q - 1 : S.q)) * f); [X, Y] = rot(X, Y, A, S.up[0] + S.A[0]); } }
  const hd = n === 'head' || EY.includes(n) || n === 'front' || n === 'back';
  if (hd) { // 頭：球面視差（臉中央移最多、邊緣不動），前髮多一點、後髮反方向；後髮越往下越不跟著轉
    const u = (x - face[0]) / face[2], v = (y - face[1]) / (face[2] * 1.15), k = max(0, 1 - u * u) * max(0, 1 - v * v * .7), m = n === 'back' ? -7 * (1 - ss(neck[1], neck[1] + 300, y)) : n === 'front' ? 9 + 7 * k : 4 + 13 * k; X += S.hx * m; Y += (n === 'back' ? 0 : 1) * k * sin(t * .5) * 3;
    const w = n === 'back' ? 1 - .85 * ss(neck[1] - 160, neck[1] + 420, y) : 1; [X, Y] = rot(X, Y, neck, S.hr * w); }
  // 呼吸：腰以上往上抬、胸口微微鼓起
  const up = ss(hip, chest[1] - 60, y), gx = exp(-Math.pow((y - chest[1]) / 150, 2)); Y -= S.br * 5.5 * (hd ? 1 : up); if (!hd) X += (x - chest[0]) * .011 * S.br * gx;
  // 重心：腳底不動，越往上擺越多，肩膀略微反向
  const h = cl((foot - y) / (foot - face[1]), 0, 1.1); X += S.sway * Math.pow(h, 1.35); if (!hd) Y += (x - neck[0]) * S.sway * .0011 * up; return [X, Y];
}
export const hasLive = w => !!(META && RIG[w] && META.who[w]?.L.every(([n]) => LA[w + n]) && !bad);
// 畫：x 是人物中軸、y 是腳底、h 是人物高（頭頂到腳底）
export function live(c, w, x, y, h, t, look, on) {
  if (!hasLive(w)) return false; if (!gl) { init(); if (bad) return false; } const Q = RIG[w], O = META.who[w], S = step(w, t, look, on); gl.clear(gl.COLOR_BUFFER_BIT); const ek = S.eye > .06 ? 'e' + cl(Math.ceil(S.eye * 7 - .3), 1, 7) : '', bl = O.L.find(l => l[0] === ek);
  const one = (l, a) => { const [n, x0, y0, lw, lh] = l; let q = 0; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const [X, Y] = deform(Q, S, n, x0 + i / NX * lw, y0 + j / NY * lh, t); pos[q++] = X / 1728; pos[q++] = Y / 2304; } bind(w + n); gl.uniform1f(loc, a); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos); gl.drawElements(gl.TRIANGLES, NX * NY * 6, gl.UNSIGNED_SHORT, 0); };
  for (const l of O.L) { const n = l[0]; if (EY.includes(n) || n === 'armb' && S.q < .5 || n === 'arm' && Q.arm2 && S.q >= .5) continue; one(l, 1); if (n === 'head' && bl) one(bl, 1); }
  const s = h / (O.box[3] - O.box[1]); S.s = s; S.x = x - Q.neck[0] * s; S.y = y - O.box[3] * s; c.drawImage(cv, S.x, S.y, 1728 * s, 2304 * s); return true;
}
// 小蝙蝠要停的位置（畫面座標），會跟著手一起動
export function perch(w, t) { const Q = RIG[w], S = ST[w]; if (!S?.s) return null; const bodyP = w === 'hong' || !Q.arm || Q.staff, h = Q.arm?.[2], [X, Y] = bodyP ? deform(Q, S, 'body', Q.bat[0], Q.bat[1], t) : deform(Q, S, 'arm', h[0], h[1], t); return [S.x + (bodyP ? X : X + Q.bat[0] - h[0]) * S.s, S.y + (bodyP ? Y : Y + Q.bat[1] - h[1]) * S.s, S.s]; }
export const force = (w, o) => { ST[w] ||= step(w, 0, 0, true); ST[w].fix = o; }; // 檢查極限姿勢（鎖住數值）
