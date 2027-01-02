// 紅的側面骨架：WebGL 蒙皮網格（骨骼旋轉＋權重混合，不換整張姿勢圖）
// 座標＝側面答案圖 1752×2336；角度單位為度，0＝垂直往下，正＝往前（面向右）
const D = Math.PI / 180;
const J = {
  hip: [865, 1040], chest: [880, 900], neck: [885, 610],
  armF: [[771, 619], [712, 853], [603, 1145]], armB: [[895, 612], [981, 876], [1133, 1121]],
  legF: [[855, 1085], [783, 1659], [585, 2105]], legB: [[940, 1075], [993, 1647], [1063, 2114]],
};
const abs = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]) / D;
const REST = {};
for (const k of ['armF', 'armB', 'legF', 'legB']) REST[k] = [abs(J[k][0], J[k][1]), abs(J[k][1], J[k][2])];
export const BASE = { x: 0, y: 0, rot: 0, sx: 1, lean: 0, chest: 0, head: 0, aFu: -8, aFl: 8, aBu: 10, aBl: 28,
  lFu: -6, lFl: -16, lFt: 0, lBu: 14, lBl: 4, lBt: 0, look: 0, br: 0, hop: 0, plant: 1 };
export const pose = o => Object.assign({}, BASE, o);
export function mix(a, b, t) { const r = {}; for (const k in BASE) r[k] = a[k] + (b[k] - a[k]) * t; r.plant = b.plant; r.fist = b.fist; r.yaw = b.yaw; r.va = b.va; r.kick = b.kick; return r; }
// 2D 仿射 [a,b,c,d,e,f]
const mul = (m, n) => [m[0]*n[0]+m[2]*n[1], m[1]*n[0]+m[3]*n[1], m[0]*n[2]+m[2]*n[3], m[1]*n[2]+m[3]*n[3], m[0]*n[4]+m[2]*n[5]+m[4], m[1]*n[4]+m[3]*n[5]+m[5]];
const rotAt = (deg, p) => { const c = Math.cos(deg*D), s = Math.sin(deg*D); return [c, s, -s, c, p[0]-c*p[0]+s*p[1], p[1]-s*p[0]-c*p[1]]; };
const ap = (m, x, y) => [m[0]*x+m[2]*y+m[4], m[1]*x+m[3]*y+m[5]];
const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x-a)/(b-a))); return x*x*(3-2*x); };
const W = 3200, H = 3000, OX = 1600, OY = 1500;      // 繪圖範圍（骨架單位），髖部在 (OX,OY)
// 名稱@變體：hair_back@b＝後髮底層、skirt@in＝裙子內裡（壓暗、畫在腿後面）
const ORDER = ['hair_back@b', 'hair_back', 'arm_near', 'skirt@in', 'leg_near', 'leg_far', 'shorts', 'neck', 'torso', 'skirt', 'head', 'hair_front', 'arm_far'];
const LONG = 1.2, FIT = [.5, .7];     // 裙子加長到和踢腿裙一樣長；飄髮縮到和垂髮一樣長（到臀部）
const fitX = x => x < 740 ? 740+(x-740)*FIT[0] : x, fitY = (x, y) => 470+(y-470)*(1+(FIT[1]-1)*Math.min(1, Math.max(0, (900-x)/500)));
const NC = 9, SK = { top: 996, len: 262, ax: u => 811+210*u, hx: u => 655+428*u };   // 裙子：腰線、長度、每一摺的腰點與裙襬點
const skRest = u => Math.atan2(SK.hx(u)-SK.ax(u), SK.len)/D;
const NHAIR = 6, NFLOW = 6, FX0 = 740, FY0 = 470, FSTEP = 225;       // 飄髮：從後腦往左一節一節
// 轉身視角（yaw 0＝朝右的側面，順著轉：斜背→背面→側面朝左→斜正面→側面朝右）；肩膀 [樞紐x, y, 垂手時的角度, 往哪邊舉]
const VIEW = {
  bk: { order: ['skirt@in', 'leg_near', 'leg_far', 'shorts', 'v:torso', 'skirt', 'v:arm_near', 'v:arm_far', 'flow', 'v:head'], waist: [876, 1.22], arm_near: [720, 590, -7, -1], arm_far: [1030, 590, 7, 1] },
  qb: { order: ['skirt@in', 'leg_near', 'leg_far', 'v:arm_far', 'shorts', 'v:neck', 'v:torso', 'skirt', 'v:arm_near', 'flow', 'v:head'], waist: [882, 1.12], arm_near: [985, 590, 12, 1], arm_far: [765, 590, -10, -1] },
  sf: { order: ['flow', 'skirt@in', 'leg_near', 'leg_far', 'v:arm_far', 'shorts', 'v:torso', 'skirt', 'v:arm_near', 'v:head'], waist: [905, 1.14], arm_near: [745, 595, -8, -1], arm_far: [1015, 595, 8, 1] },
};
export function facing(yaw) {                              // → [視角, 左右翻面, 前後伸出去的腿剩多長]
  const y = ((yaw % 360)+360)%360, c = Math.cos(y*D); const v = y < 24 || y > 336 || (y > 156 && y < 204) ? null : y < 68 || (y > 112 && y < 180) ? 'qb' : y <= 112 ? 'bk' : 'sf';
  return [v, c >= 0 ? 1 : -1, Math.max(.34, Math.abs(c))];
}

export class Rig {
  constructor(meta, imgs, px = .16) {
    this.px = px; const c = this.canvas = document.createElement('canvas'); c.width = W*px|0; c.height = H*px|0;
    const at = { premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: true }, g2 = c.getContext('webgl2', at), gl = this.gl = g2 || c.getContext('webgl', at); this.mip = !!g2;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec4 a;varying vec2 v;void main(){v=a.zw;gl_Position=vec4(a.x*2./' + W + '.-1.,1.-a.y*2./' + H + '.,0.,1.);}'));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec2 v;uniform sampler2D t;uniform vec4 k;uniform float o;void main(){vec4 c=texture2D(t,v);gl_FragColor=vec4(mix(c.rgb,k.rgb*c.a,k.a),c.a)*o;}'));
    gl.linkProgram(p); gl.useProgram(p); this.k = gl.getUniformLocation(p, 'k'); this.o = gl.getUniformLocation(p, 'o');
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a');
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    this.bald = !!(meta.rig.hair_front && imgs.h_hair_front?.width); this.tex = {}; this.parts = ORDER.filter(n => n !== 'hair_front' || (meta.rig.hair_front && imgs.h_hair_front?.width)).map(n => { const b = n.split('@')[0]; return this.mesh(n, meta.rig[b], imgs['h_' + b]); });
    for (const n of ['leg_far', 'leg_near']) if (imgs[`h_${n}_red`]?.width) this.tex[n + '_red'] = this.texture(imgs[`h_${n}_red`]);      // 撿到赤月之靴後換紅鞋（this.red）
    for (const n in imgs) if (/^h_arm_.*_fist$/.test(n) && imgs[n]?.width) this.tex[n.slice(2)] = this.texture(imgs[n]);
    this.by = {}; for (const m of this.parts) this.by[m.vr ? m.name+'@'+m.vr : m.name] = m;
    if (meta.flow && imgs.h_flow?.width) this.by.flow = this.mesh('flow', meta.flow, imgs.h_flow);
    for (const n of ['split_f', 'split_b']) if (meta[n] && imgs['h_'+n]?.width) this.by[n] = this.mesh(n, meta[n], imgs['h_'+n]);     // 一字馬專用裙：前層蓋大腿、後層（內裡）在腿後面
    if (meta.look && imgs.h_look?.width) for (const n of ['look', 'look_front']) if (imgs['h_' + n]?.width) this.by[n] = this.mesh(n, meta.look, imgs['h_' + n]);      // 轉 45 度看鏡頭的頭
    this.view = {}; for (const v in meta.view || {}) { this.view[v] = {}; for (const n in meta.view[v]) this.view[v][n] = this.mesh('v:'+n, meta.view[v][n], imgs[`v_${v}_${n}`]); }
    this.reset();
    this.lx = this.ly = null; this.foot = [0, 0];
  }
  reset() {
    const ch = () => Array.from({ length: NHAIR }, () => ({ a: 0, v: 0 })); this.hair = { o: ch(), n: ch(), b: ch() }; this.fl = 0; this.fa = 0; this.sp = 0;
    this.sk = Array.from({ length: NC }, (_, i) => ({ a: skRest(i/(NC-1)), v: 0, b: skRest(i/(NC-1)), w: 0 })); this.wr = { armF: { a: null, v: 0 }, armB: { a: null, v: 0 } };
  }
  // 裙子：每一摺各自擺動。抬腿那側跟著大腿走，另一側順重力垂，下半截再慢一拍
  skirt(p, dt, vx, vy, hi, lo) {
    // 掀裙量 fly：抬腿超過 60 度、兩腿張很開、旋轉或下墜時，裙襬往外飛起，中間的摺朝鏡頭所以看起來變短
    const spin = p.yaw != null ? 1 : Math.min(1, Math.abs(p.sx-(this.psx ?? p.sx))/dt*.07); this.psx = p.sx; const go = Math.min(1, sm(60, 112, hi)*.85+sm(62, 100, -lo)*.55+sm(110, 170, hi-lo)*.5+spin*.6+sm(420, 1000, vy)*.45);
    this.fly = (this.fly || 0)+(go-(this.fly || 0))*Math.min(1, dt*(go > (this.fly || 0) ? 22 : 9)); const fy = this.fly;
    const F = Math.max(skRest(1), Math.min(138, hi+13+fy*6), fy*74), Bk = Math.min(skRest(0), Math.max(-112, lo-13), -fy*66), fl = Math.max(-8, Math.min(34, vy*.045)), dr = Math.max(-26, Math.min(26, vx*.04));
    this.sk.forEach((c, i) => {
      const u = i/(NC-1), r = skRest(u), up = (F-skRest(1))*Math.pow(u, 1.15)+(Bk-skRest(0))*Math.pow(1-u, 1.15), sw = Math.sin(this.t*2.1+u*4)*1.1;
      const to = Math.max(Bk, Math.min(F+6, r+up+fl*(u*2-1)-dr*(1-.6*u)+sw)), k = 300-60*Math.abs(u-.5);
      c.v += ((to-c.a)*k-c.v*22)*dt; c.a += c.v*dt;
      const lt = c.a*(Math.abs(c.a) > 40 ? .8 : 1)+(Math.abs(c.a) > 40 ? Math.sign(c.a)*8 : 0); c.w += ((lt-c.b)*170-c.w*15)*dt; c.b += c.w*dt;
    });
  }
  skirtAt(B, lin, v, inner) {
    const f = Math.min(NC-1.001, Math.max(0, v.cu*(NC-1))), i = f|0, t = f-i, g = (k) => this.sk[i][k]*(1-t)+this.sk[i+1][k]*t; let a = g('a'), b = g('b');
    if (inner) { a = v.r0+(a-v.r0)*.8; b = v.r0+(b-v.r0)*.66; }
    const e = Math.max(-1, Math.min(1, 2*v.cu-1)), mid = Math.pow(Math.cos(e*Math.PI/2), 2), fy = this.fly || 0, rip = 1+fy*.07*Math.sin(this.t*21+v.cu*6);
    const wa = this.wa, o = ap(B.hip, wa ? wa[0]+(SK.ax(v.cu)-916)*wa[1] : SK.ax(v.cu), SK.top), n = v.len*LONG*(1-fy*(inner ? .8 : .56)*mid)*rip, h = 125, l1 = Math.min(n, h), l2 = Math.max(0, n-h), x = Math.sin(a*D)*l1+Math.sin(b*D)*l2, y = Math.cos(a*D)*l1+Math.cos(b*D)*l2;
    const q = [lin[0]*x+lin[2]*y+o[0], lin[1]*x+lin[3]*y+o[1]], w = sm(SK.top+4, SK.top+44, v.y); if (w >= 1) return q; const z = ap(B.hip, wa ? wa[0]+(v.x-916)*wa[1] : v.x, v.y); return [z[0]+(q[0]-z[0])*w, z[1]+(q[1]-z[1])*w];
  }
  texture(img) {
    const gl = this.gl, tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    if (this.mip) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 8); }
    return tx;
  }
  mesh(full, [bx, by, bw, bh], img) {
    const [name, vr] = full.split('@');
    const nx = name === 'skirt' ? 18 : name === 'flow' ? 26 : name.startsWith('split') ? 24 : name === 'hair_back' ? 20 : name === 'head' || name.startsWith('look') || name === 'hair_front' ? 14 : 8, ny = name === 'skirt' ? 10 : name === 'flow' ? 10 : Math.max(10, Math.round(bh / (name.startsWith('leg') ? 26 : 45))), tx = this.texture(img);
    const vs = [];
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      const u = i/nx, v = j/ny, x0 = bx+u*bw, y0 = by+v*bh, full = name === 'hair_back' && bw > 600, x = full && x0 > 780 ? 780+(x0-780)*.27 : x0, y = full ? y0+34*(1-sm(170, 460, y0)) : y0; const q = { x, y, u, v, w: name === 'skirt' ? null : this.weight(name, x, y, vr) };
      if (name === 'flow') { q.x = fitX(x); q.y = fitY(x, y); }
      if (name === 'skirt') { const s = Math.max(0, (y-SK.top)/SK.len), l = SK.ax(0)+(SK.hx(0)-SK.ax(0))*s, r = SK.ax(1)+(SK.hx(1)-SK.ax(1))*s; q.cu = (x-l)/(r-l); q.r0 = skRest(q.cu); q.len = Math.max(0, y-SK.top)/Math.cos(q.r0*D); }
      vs.push(q);
    }
    const id = [];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j*(nx+1)+i; id.push(a, a+1, a+nx+1, a+1, a+nx+2, a+nx+1); }
    return { name, vr, tx, vs, buf: new Float32Array(id.length*4), id };
  }
  strand(x, y, vr) {                                      // 髮鏈權重：沿長度分節、沿寬度由外側漸變到貼背的內側
    const t = Math.min(NHAIR-.001, Math.max(0, (y-430)/(1130-430)*NHAIR)), i = Math.floor(t), f = sm(0, 1, t-i), s = Math.min(1, Math.max(0, (y-430)/600)), l = 700-210*s, r = 800+30*s, q = vr ? 0 : sm(0, 1, (x-l)/(r-l)), o = [];
    for (const [c, w] of vr ? [[vr, 1]] : [['o', 1-q], ['n', q]]) { if (i === 0) o.push(['head', w*(1-f)], [c+'0', w*f]); else o.push([c+(i-1), w*(1-f)], [c+i, w*f]); } return o;
  }
  weight(n, x, y, vr) {
    if (n === 'flow') { const t = Math.min(NFLOW-.001, Math.max(0, (FX0-x)/FSTEP)), i = Math.floor(t), f = sm(0, 1, t-i); const h = sm(560, 740, x); return [['head', h], [i ? 'f'+(i-1) : 'f', (1-f)*(1-h)], ['f'+i, f*(1-h)]]; }      // 頭頂跟著頭，只有頭後面的長髮飄
    if (n.startsWith('split')) return [['hip', 1]];
    if (n === 'v:neck') return [['chest', 1]]; if (n === 'neck') { const k = sm(470, 560, y); return [['head', 1-k], ['chest', k]]; }
    if (n === 'v:head') return [['head', 1]]; if (n === 'v:arm_near') return [['va', 1]]; if (n === 'v:arm_far') return [['vb', 1]];
    if (n === 'shorts') return [['hip', 1]];
    if (n === 'hair_back') return this.strand(x, y, vr);
    if (n === 'head' && this.bald) return [['head', 1]];
    if (n === 'head' || n.startsWith('look') || n === 'hair_front') { const k = sm(800, 765, x)*sm(430, 500, y); return k > 0 ? [['head', 1-k], ...this.strand(x, y).map(([b, w]) => [b, w*k])] : [['head', 1]]; }
    if (n === 'torso' || n === 'v:torso') { const t = sm(1000, 760, y), h = sm(620, 520, y); return [['hip', 1-t], ['chest', t*(1-h)], ['head', t*h]]; }
    const k = { arm_far: 'armF', arm_near: 'armB', leg_far: 'legF', leg_near: 'legB' }[n], j = J[k], leg = k[0] === 'l', r = leg ? 110 : 70;
    const ax = (a, b, c) => { const d1 = [b[0]-a[0], b[1]-a[1]], d2 = [c[0]-b[0], c[1]-b[1]], l1 = Math.hypot(...d1), l2 = Math.hypot(...d2);
      const dx = d1[0]/l1+d2[0]/l2, dy = d1[1]/l1+d2[1]/l2, l = Math.hypot(dx, dy); return ((x-b[0])*dx+(y-b[1])*dy)/l; };
    const side = (a, b, c) => { const l1 = Math.hypot(b[0]-a[0], b[1]-a[1]), l2 = Math.hypot(c[0]-b[0], c[1]-b[1]), dx = (b[0]-a[0])/l1+(c[0]-b[0])/l2, dy = (b[1]-a[1])/l1+(c[1]-b[1])/l2; return ((x-b[0])*dy-(y-b[1])*dx)/Math.hypot(dx, dy); };      // 正＝膝蓋（前）側
    const q0 = ax(j[0], j[1], j[2]), rr = leg ? 26+84*sm(-60, 50, side(j[0], j[1], j[2])) : r, t = sm(-rr, rr, q0);      // 腿：膝蓋側圓彎、膝窩側是一道摺線
    if (!leg) { const e = j[2], d = [e[0]-j[1][0], e[1]-j[1][1]], q = sm(-34, 34, ((x-e[0])*d[0]+(y-e[1])*d[1])/Math.hypot(...d)); return [[k+'0', 1-t], [k+'1', t*(1-q)], [k+'2', t*q]]; }
    if (t > 0 && t < 1) return [[k+'K', 1, t]];      // 膝蓋：繞著關節逐段轉，彎曲時粗細不變
    const f = sm(j[2][1]-45, j[2][1]+45, y), g = sm(j[0][1]+45, j[0][1]-45, y); return [['hip', (1-t)*g], [k+'0', (1-t)*(1-g)], [k+'1', t*(1-f)], [k+'2', f]];
  }
  solve(p) {
    const B = {}, rt = -p.rot, ext = p.yaw != null ? facing(p.yaw)[2] : 1;
    const place = (dx, dy) => { let m = [p.sx, 0, 0, 1, OX+dx, OY+dy]; m = mul(m, rotAt(rt, [0, 0])); return mul(m, [1, 0, 0, 1, -J.hip[0], -J.hip[1]]); };
    const build = root => {
      B.root = root;
      B.hip = mul(root, rotAt(p.lean*.55, J.hip)); B.chest = mul(B.hip, mul([1, 0, 0, 1, 0, -p.br], rotAt(p.lean*.45+p.chest, J.chest))); B.head = mul(B.chest, rotAt(p.head-p.lean*.6, J.neck));
      for (const [k, u, l, par] of [['armF', p.aFu, p.aFl, B.chest], ['armB', p.aBu, p.aBl, B.chest], ['legF', p.lFu, p.lFl, root], ['legB', p.lBu, p.lBl, root]]) {
        // 角度是絕對角：抵銷父骨旋轉，只取父骨帶到的關節位置；轉身（yaw）時只有往前後伸的腿會變短，站直的腿維持原長
        const j = J[k], R = REST[k], lin = k[0] === 'l' ? root : [root[0], root[1], root[2], root[3], 0, 0];
        const at = (P, rot, w, a = 90) => { let m = mul([lin[0], lin[1], lin[2], lin[3], 0, 0], rotAt(rot, [0, 0])); if (ext < 1 && k[0] === 'l') m = mul(m, [1, 0, 0, 1-(1-ext)*Math.abs(Math.sin(a*D)), 0, 0]); return [m[0], m[1], m[2], m[3], w[0]-m[0]*P[0]-m[2]*P[1], w[1]-m[1]*P[0]-m[3]*P[1]]; };
        const s = ap(k[0] === 'l' ? B.hip : par, ...j[0]); if (k[0] === 'a') { const h = sm(60, 170, Math.abs(u)); s[1] -= 26*h; } B[k+'0'] = at(j[0], -(u-R[0]), s, u);
        const e = ap(B[k+'0'], ...j[1]); B[k+'1'] = at(j[1], -(l-R[1]), e, l); if (k[0] === 'l') B[k+'K'] = t => at(j[1], -((u-R[0])*(1-t)+(l-R[1])*t), e, u*(1-t)+l*t);
        if (k[0] === 'l') B[k+'2'] = at(j[2], -(k === 'legF' ? p.lFt : p.lBt), ap(B[k+'1'], ...j[2]), l);
      }
    };
    build(place(p.x, p.y));
    if (p.plant) {                                       // 腳貼地：取兩腳最低點對齊地面
      const low = Math.max(...[['legF2', 500, 2168], ['legF2', 760, 2262], ['legB2', 1000, 2262], ['legB2', 1255, 2262]].map(([b, x, y]) => ap(B[b], x, y)[1]));
      build(place(p.x, p.y + (OY + 2262 - J.hip[1]) - low - (p.hop || 0)));
    }
    return B;
  }
  // 踢中的反作用力：身體一頓，頭髮和裙襬因為慣性往前甩
  jolt(k) { for (const [id, g] of [['o', 1], ['n', .5], ['b', .15]]) this.hair[id].forEach((h, i) => { h.v -= k * g * (150 + i * 45); }); this.sk.forEach((c, i) => { c.v += k * 150 * (.4 + .6 * i / (NC - 1)); }); }
  render(p, dt, vx = 0, vy = 0, tint = null, hv = null) {           // vx,vy：角色速度（面向座標、px/s），給頭髮與裙子慣性；hv＝只給頭髮的速度（二段跳翻轉時用，裙子照舊）
    const B = this.solve(p), gl = this.gl; dt = Math.min(dt, .033);
    const thF = p.lFu, thB = p.lBu; this.t = (this.t || 0) + dt;
    this.skirt(p, dt, vx, vy, Math.max(thF, thB), Math.min(thF, thB));
    for (const [k, l] of [['armF', p.aFl], ['armB', p.aBl]]) {   // 手腕：比前臂慢半拍，才有甩動感
      const w = this.wr[k]; if (w.a === null) w.a = l; w.v += ((l-w.a)*420-w.v*26)*dt; w.a += w.v*dt; const d = Math.max(-38, Math.min(38, (w.a-l)*1.3));
      B[k+'2'] = mul(B[k+'1'], rotAt(-d, J[k][2]));
    }
    // 離地或高速衝刺：後髮換成往後橫飄的那一層；上升時髮尾往下拖，下墜時往上揚
    const vw = p.yaw != null && this.view.bk ? facing(p.yaw)[0] : null, up = !!this.by.flow && (!p.plant || Math.abs(vx) > 600 || p.yaw != null); this.wa = vw ? VIEW[vw].waist : null;
    this.fl += ((up ? 1 : 0)-this.fl)*(1-Math.exp(-(up ? 15 : 6)*dt)); if (p.yaw != null) this.fl = Math.max(this.fl, .9);
    if (this.by.flow) {
      const to = p.yaw != null ? 4*Math.sin(this.t*11) : Math.max(-30, Math.min(48, (hv ? hv[1] : vy)*.045)); this.fa += (to-this.fa)*(1-Math.exp(-9*dt));
      let q = B.f = mul(B.head, rotAt((this.fa+(this.fl-1)*62)*.45, [FX0, FY0]));
      for (let i = 0; i < NFLOW; i++) q = B['f'+i] = mul(q, rotAt((this.fa+(this.fl-1)*62)*.11+Math.sin(this.t*8.5-i*.95)*(1.2+i*1.15), [FX0-i*FSTEP*FIT[0], FY0+((i ? 150 : 0)+20*i)*FIT[1]]));
    }
    if (vw) for (const [b, n] of [['va', 'arm_near'], ['vb', 'arm_far']]) { const [x, y, r0, sd] = VIEW[vw][n], s = ap(B.chest, x, y), m = mul([B.root[0], B.root[1], B.root[2], B.root[3], 0, 0], rotAt(-(sd*(p.va ?? 146)+sd*5*Math.sin(this.t*9)*(p.va ?? 146)/146-r0), [0, 0])); B[b] = [m[0], m[1], m[2], m[3], s[0]-m[0]*x-m[2]*y, s[1]-24-m[1]*x-m[3]*y]; }
    const headA = Math.atan2(B.head[1], B.head[0]*Math.sign(p.sx || 1))/D, wind = this.t;
    // 頭髮三條鏈：o＝外側（甩最大）、n＝內側（貼著背）、b＝底層（補在後面，永遠蓋住背與髮之間）
    for (const [id, gain, lim, px] of [['o', 1, 95, 0], ['n', .5, 46, 90], ['b', .16, 16, 60]]) {
      let par = B.head; const H = this.hair[id];
      for (let i = 0; i < NHAIR; i++) {
        const h = H[i], q = [700+px+(i ? -i*18*(px ? .4 : 1) : 0), 430+i*117];
        const hx = hv ? hv[0] : vx, hy = hv ? hv[1] : vy, drag = Math.max(-75, Math.min(95, hx*.085 - hy*.01)) + Math.max(-60, Math.min(70, hy*.05)) + Math.sin(wind*1.7-i*.7-px*.01)*2.4;
        const want = (i ? 0 : -headA) + (drag+this.fl*55)*gain*(i ? .16 : .42), K = 90-i*7;
        h.v += ((want-h.a)*K-h.v*(9-i*.5))*dt; h.a = Math.max(-80, Math.min(i ? lim : lim+40, h.a+h.v*dt)); par = B[id+i] = mul(par, rotAt(h.a, q));
      }
    }
    gl.viewport(0, 0, this.canvas.width, this.canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform4f(this.k, ...(tint || [0, 0, 0, 0]));
    const hi = Math.max(thF, thB)+p.lean*.55, lo = Math.min(thF, thB)+p.lean*.55, spl = this.by.split_f && (p.kick ? Math.max(thF, thB) > (this.sp > .5 ? 50 : 56) && hi-lo > (this.sp > .5 ? 24 : 50) : Math.max(thF, thB) > 66 && Math.min(thF, thB) < -58);
    // 前後層裙的扇形：前緣跟踢的腿、後緣跟站的腿，裙襬慢半拍
    const sq = this.sq || (this.sq = { h: hi, l: lo }); if (this.sp < .04) { sq.h = hi; sq.l = lo; } const kq = 1-Math.exp(-30*dt); sq.h += (hi-sq.h)*kq; sq.l += (lo-sq.l)*kq;
    const sH = Math.max(40, Math.min(126, sq.h)), sL = Math.max(-92, Math.min(-34, sq.l-40+Math.max(0, -sq.l-10)*.5)), sM = (sH+sL)/2, shut = Math.max(0, 1-(sH-sL)/180);
    const fan = (x, y) => { const dx = x-916, dy = y-1000, w = sm(.3, .62, Math.max(Math.abs(dx)/320, dy/215)); if (w <= 0) return [x, y]; const a = Math.atan2(dx, dy)/D, e = Math.min(1, Math.abs(a)/90), b = a < 0 ? sM+(sL-sM)*-a/90 : sM+(sH-sM)*a/90, n = Math.hypot(dx, dy)*(1+shut*(.42-.62*e)); return [x+(916+Math.sin(b*D)*n-x)*w, y+(1000+Math.cos(b*D)*n-y)*w]; }; this.sp += ((spl ? 1 : 0)-this.sp)*(1-Math.exp(-(spl ? 34 : 22)*dt));
    const sA = sm(.25, .5, this.sp), kA = 1-sm(.5, .8, this.sp), fA = sm(.12, .5, this.fl), hA = 1-sm(.6, .95, this.fl), list = [];
    if (vw) for (const n of VIEW[vw].order) list.push(n.startsWith('v:') ? this.view[vw][n.slice(2)] : this.by[n]);
    else for (const m of this.parts) { list.push(m); if (m.name === (this.bald ? 'hair_front' : 'head') && this.by.look && p.look > .15) { list.push(this.by.look); if (this.by.look_front) list.push(this.by.look_front); } if (m.name === 'hair_back' && !m.vr && this.by.flow) list.push(this.by.flow); }
    if (sA > .01) for (let i = list.length-1; i >= 0; i--) if (list[i]?.name === 'skirt') list.splice(i+1, 0, this.by[list[i].vr === 'in' ? 'split_b' : 'split_f']);
    for (const m of list) {
      const op = !m ? 0 : m.name === 'flow' ? fA : m.name.startsWith('look') ? sm(.2, .3, p.look) : (m.name === 'head' || m.name === 'hair_front') && this.by.look && !vw ? 1-sm(.3, .38, p.look) : m.name === 'skirt' ? kA : m.name.startsWith('split') ? sA : m.name === 'hair_back' && this.by.flow ? hA : 1; if (op < .01) continue; gl.uniform1f(this.o, op);
      const inn = m.vr === 'in', spk = m.name.startsWith('split'), wa = this.wa, q = m.vs.map(v => { if (spk) { const d = Math.max(Math.abs(v.x-916)/330, (v.y-1000)/230), f = d <= .3 ? 0 : Math.min(1.2, d-.3), w = wa ? 1+(wa[1]-1)*(1-Math.min(1, f*1.6)) : 1, [fx, fy] = fan(v.x, v.y), a = ap(B.hip, (wa ? wa[0] : 916)+(fx-916)*w*(1+f*.05*Math.sin(this.t*17)), fy+f*(15*Math.sin(this.t*23-Math.abs(v.x-916)*.016+(m.name === 'split_b' ? 1.2 : 0))-this.sp*4+(1-this.sp)*70)); return [a[0], a[1], v.u, v.v]; } if (!v.w) { const s = this.skirtAt(B, B.root, v, inn); return [s[0], s[1], v.u, v.v]; } let x = 0, y = 0, vx0 = v.x, vy0 = v.y;
        if (p.look > .002 && (m.name === 'head' || m.name === 'hair_front' || m.name.startsWith('look'))) { const f = sm(820, 940, v.x)*sm(230, 350, v.y)*(1-sm(500, 600, v.y)), fr = !m.name.startsWith('look'), g = fr ? -p.look : 1-p.look; vx0 += g*38*f+(fr ? p.look*34*sm(930, 1030, v.x)*(1-sm(300, 370, v.y)) : -(1-p.look)*34*sm(940, 1050, v.x)); vy0 -= Math.sin(p.look*Math.PI)*-7*f; }      // 轉頭：五官往鏡頭方向滑過去，中段換成斜正面的臉
        if (p.look > .002 && (m.name === 'hair_back' || m.name === 'flow') && v.x < 820) vx0 += (820-v.x)*p.look*(.2+.2*sm(300, 620, v.y));      // 轉頭時後面的長髮跟著往前收
        for (const [b, w, t] of v.w) if (w > .001) { const a = ap(t == null ? B[b] : B[b](t), vx0, vy0); x += a[0]*w; y += a[1]*w; } return [x, y, v.u, v.v]; });
      let o = 0; for (const i of m.id) { m.buf.set(q[i], o); o += 4; }
      gl.uniform4f(this.k, ...(tint || (inn ? [.045, .03, .05, .72] : m.vr === 'b' ? [.05, .045, .06, .45] : [0, 0, 0, 0])));
      gl.bindTexture(gl.TEXTURE_2D, p.fist && this.tex[m.name+'_fist'] || this.red && this.tex[m.name+'_red'] || m.tx); gl.bufferData(gl.ARRAY_BUFFER, m.buf, gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, m.id.length);
    }
    const f = ap(B[thF > thB ? 'legF2' : 'legB2'], thF > thB ? 660 : 1160, 2200); this.foot = [f[0]-OX, f[1]-OY];
  }
  // 畫到主畫面：x,y＝腳底中心；s＝每骨架單位幾 px；dir＝面向
  draw(ctx, x, y, s, dir, src = this.canvas) {
    ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
    ctx.drawImage(src, -OX*s, -(OY + 2262 - J.hip[1])*s, W*s, H*s); ctx.restore();
  }
}
