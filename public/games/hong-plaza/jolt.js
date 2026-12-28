// 後座力：守城時的背影圖用網格彎曲。放箭時整個人像一塊板子往後一頓再彈回（身體不彎、不錯位），只有髮尾、裙襬下緣輕輕慢半拍跟上
const NX = 14, NY = 22, sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// 每張圖的頭髮、裙子範圍（佔圖的比例）[左, 右, 上, 下]；d＝弓在哪一側
const Z = { hong_up: { d: 1, h: [.08, .52, .15, .54], s: [.1, .6, .47, .64] }, hong_down: { d: -1, h: [.42, 1, .24, .7], s: [.34, 1, .62, .87] }, kungfu_up: { d: 1, h: [.11, .56, .18, .45], s: [.13, .52, .5, .84] }, kungfu_down: { d: -1, h: [.42, .97, .24, .62], s: [.48, .97, .72, 1.02] }, feather_up: { d: -1, h: [.38, .74, .14, .46], s: [.22, 1.02, .42, .87] }, feather_down: { d: -1, h: [.4, .72, .1, .55], s: [-.02, 1.02, .52, 1.02] } };
const VS = 'attribute vec2 p;attribute vec2 a;varying vec2 u;void main(){u=a;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);}', FS = 'precision mediump float;varying vec2 u;uniform sampler2D t;void main(){gl_FragColor=texture2D(t,u);}';
const PAD = .12;
export function createJolt() {
  let gl, cv, buf, bad = false; const tex = new Map(), pos = new Float32Array((NX + 1) * (NY + 1) * 2), sp = { body: [0, 0], hair: [0, 0], tip: [0, 0], hem: [0, 0], puff: [0, 0] }; let t = 0;
  function init() {
    cv = document.createElement('canvas'); cv.width = 760; cv.height = 900; gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true }); if (!gl) { bad = true; return; }
    const pr = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(pr, o); } gl.linkProgram(pr); gl.useProgram(pr);
    const uv = [], ix = []; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { uv.push(i / NX, j / NY); if (i < NX && j < NY) { const q = j * (NX + 1) + i; ix.push(q, q + 1, q + NX + 1, q + 1, q + NX + 2, q + NX + 1); } }
    const at = (n, d, dyn) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); const l = gl.getAttribLocation(pr, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); return b; };
    at('a', new Float32Array(uv)); buf = at('p', pos, 1); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.clearColor(0, 0, 0, 0);
  }
  const bind = im => { if (tex.has(im)) return gl.bindTexture(gl.TEXTURE_2D, tex.get(im)); const o = gl.createTexture(); tex.set(im, o); gl.bindTexture(gl.TEXTURE_2D, o); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); };
  const spr = (s, to, k, c, dt) => { s[1] += ((to - s[0]) * k - s[1] * c) * dt; s[0] += s[1] * dt; s[0] = Math.max(-1, Math.min(1, s[0])); };
  return {
    sp, kick(p) { const v = 11 * Math.min(1.5, p); sp.body[1] = Math.max(sp.body[1], v * (1 - Math.max(0, sp.body[0]))); sp.puff[1] = Math.max(sp.puff[1], v * .6); },                    // p：1＝一般放箭，大招約 3
    step(dt) { t += dt; for (let n = 0; n < 2; n++) { const h = dt / 2; spr(sp.body, 0, 420, 24, h); spr(sp.hair, sp.body[0] * 1.5, 130, 8.5, h); spr(sp.tip, sp.hair[0] * 1.35, 95, 6.5, h); spr(sp.hem, sp.body[0] * 1.3, 170, 9, h); spr(sp.puff, 0, 150, 10, h); } },
    // x 中心、y 腳底、H 圖高
    draw(c, im, key, x, y, H) {
      const z = Z[key], W = im.width * H / im.height; if (!z || bad) return c.drawImage(im, x - W / 2, y - H, W, H); if (!gl) { init(); if (bad) return c.drawImage(im, x - W / 2, y - H, W, H); }
      const as = im.width / im.height, S = 1 / (1 + 2 * PAD), b = sp.body[0], wd = Math.sin(t * 1.5) * .08, inB = (u, a, q) => sm(a - .1, a + .05, u) * (1 - sm(q - .05, q + .1, u)); let q = 0;
      for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
        const u = i / NX, v = j / NY; let X = u, Y = v; 
        const [hx0, hx1, hy0, hy1] = z.h, k = sm(hy0, hy1, v) * (1 - sm(hy1, hy1 + .08, v)) * inB(u, hx0, hx1); if (k > 0) { const w = Math.sin(t * 2.1 + u * 9 - v * 6); X += z.d * k * (sp.tip[0] * .035 + w * .005 + wd * .05); Y -= k * Math.abs(sp.tip[0]) * .006; }
        const [sx0, sx1, sy0, sy1] = z.s, m = sm(sy0 + (sy1 - sy0) * .45, sy1, v) * (1 - sm(sy1, sy1 + .07, v)) * inB(u, sx0, sx1); if (m > 0) { X += z.d * m * sp.hem[0] * .014 + m * (u - (sx0 + sx1) / 2) * sp.puff[0] * .05; Y += m * Math.sin(u * 16 + t * 5) * (.002 + Math.abs(sp.hem[0]) * .003); }
        pos[q++] = (X + PAD) * S; pos[q++] = (Y + PAD) * S;
      }
      gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT); bind(im); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos); gl.drawElements(gl.TRIANGLES, NX * NY * 6, gl.UNSIGNED_SHORT, 0);
      const F = 1 + 2 * PAD; c.save(); c.translate(x - z.d * b * 5, y + b * 3); c.rotate(-z.d * b * .028); c.scale(1 + b * .008, 1 + b * .008); c.drawImage(cv, -W * F / 2, -H - H * PAD, W * F, H * F); c.restore();   // 後仰：整張一起轉，最多約 1.6 度
    }
  };
}
