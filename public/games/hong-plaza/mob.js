// PK 對戰：大王們的飛行技與大招演出（圖都用關卡裡畫好的特效）
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), out3 = u => 1 - Math.pow(1 - clamp(u), 3);
export const HITS = [.6, .77, .94, 1.11, 1.28], LAST = 1.62, LEN = 2.15;
// 飛行技：圖、高度、速度、重力（有重力＝拋出去，落地爆開）、傷害、大小
export const SHOT = { werewolf: { im: 'atk_gash', y: 95, v: 640, d: 9, h: 150, z: 46, t: 1 }, skeleton: { im: 'it_bone', y: 115, v: 620, d: 8, h: 58, z: 30, t: 1.2, spin: 15 }, goblin: { im: 'it_bomb', y: 90, v: 430, vy: -330, g: 1150, d: 9, h: 54, z: 32, t: 2, spin: 6, boom: 105 } };
const OFF = [-150, 125, -75, 65, 0];
function pic(c, im, x, y, h, o = {}) { if (!im?.width || h <= 0) return; const w = im.width * h / im.height; c.save(); c.globalAlpha *= clamp(o.a ?? 1); c.translate(x, y); if (o.r) c.rotate(o.r); c.scale((o.flip ? -1 : 1) * (o.sx ?? 1), 1); c.drawImage(im, -w / 2, o.foot ? -h : -h / 2, w, h); c.restore(); }
export function shotDraw(c, IMG, s) { const d = Math.sign(s.vx) || 1; pic(c, IMG[s.im], s.x, s.y, s.h, { r: s.spin ? (1.2 - s.t) * s.spin * d : 0, flip: d < 0, a: s.t * 9 }); }
export function fxDraw(c, IMG, f) { const u = f.t / f.T; pic(c, IMG[f.im], f.x, f.y, f.h * (.8 + .2 * out3(u * 4)), { a: (1 - u) * 1.8, r: f.r, flip: f.flip, foot: f.foot }); }
// 大招背景：血月惡魔把整片天空換成血月
export function skyDraw(c, IMG, f, cx, floor) { if (f.c !== 'demon') return; const im = IMG.fx_rsky; if (!im) return; const t = f.at, h = 900; c.save(); c.globalAlpha = Math.min(1, t * 4, (LEN - t) * 4) * .85; if (c.globalAlpha > 0) c.drawImage(im, cx - im.width * h / im.height / 2, floor - 760, im.width * h / im.height, h); c.restore(); }
// t＝大招開始後的秒數；q：0 在人後面、1 在人前面
export function ultDraw(c, IMG, f, o, floor, q) {
  const t = f.at, end = clamp((LEN - t) / .25), my = o.y - o.h * .5;
  if (f.c === 'skeleton') {                                                 // 白骨墓場：骨刺一根根竄出，最後整叢炸開
    if (q) return; HITS.forEach((h, i) => { const u = (t - h + .08) / .12; if (u > 0) pic(c, IMG.atk_spear1, o.x + OFF[i] * 1.25, floor + 12, 250 * out3(u), { foot: 1, a: end }); });
    const u = (t - LAST + .08) / .16; if (u > 0) pic(c, IMG.atk_spear, o.x, floor + 14, 470 * out3(u), { foot: 1, a: end });
  } else if (f.c === 'troll' || f.c === 'goblin') {                         // 天崩落石／黃金炸彈雨：從天上砸下來
    if (!q) return; const G = f.c === 'goblin', set = G ? ['it_bomb', 'it_ingot', 'it_bomb', 'it_sack', 'it_bomb'] : ['it_rock'];
    HITS.forEach((h, i) => { const u = (t - h + .3) / .3; if (u > 0 && u < 1) pic(c, IMG[set[i % set.length]], o.x + OFF[i] * .6 * (1.6 - .6 * u), my - 560 * (1 - u * u), G ? 84 : 118 + i * 6, { r: i + u * 3 }); });
    const u = (t - LAST + .34) / .34; if (u > 0 && u < 1) pic(c, IMG[G ? 'it_bomb' : 'it_rock'], o.x, floor - (G ? 120 : 165) - 700 * (1 - u * u), G ? 240 : 330, { r: u * 2 });
    if (t > LAST) { const v = (t - LAST) / .5; if (G) [-130, 0, 130].forEach((x, i) => pic(c, IMG.atk_fire, o.x + x, floor + 14, (i === 1 ? 480 : 340) * out3(v * 4), { foot: 1, a: (1 - v) * 2 })); else [-1, 1].forEach(s => pic(c, IMG.atk_quake, o.x + s * (120 + 220 * out3(v)), floor - 60, 190, { flip: s < 0, a: (1 - v) * 2 })); }
  } else if (f.c === 'demon') {                                             // 血月天罰：血色光柱一道道落下，最後連成一片
    if (!q) return; HITS.forEach((h, i) => { const u = (t - h + .06) / .4; if (u > 0 && u < 1) pic(c, IMG.atk_beam, o.x + OFF[i], floor + 16, 760, { foot: 1, sx: .6 + .5 * out3(u * 3), a: (1 - u) * 2 }); });
    const v = (t - LAST + .05) / .55; if (v > 0 && v < 1) { [-190, 190, 0].forEach(x => pic(c, IMG.atk_pillar, o.x + x, floor + 16, 780, { foot: 1, sx: x ? 1.1 : 2, a: (1 - v) * 2 })); pic(c, IMG.fx_rburst, o.x, my, 330 + 330 * out3(v), { a: (1 - v) * 1.6 }); }
  } else if (f.c === 'werewolf') {                                          // 血月狂獵：左右穿梭連撕，最後一記大爪
    if (!q) return; HITS.forEach((h, i) => { const u = (t - h + .03) / .3; if (u > 0 && u < 1) pic(c, IMG.atk_gash, o.x, my, 190 + 60 * out3(u), { flip: i % 2, r: (i - 2) * .16, a: (1 - u) * 1.8 }); });
    const v = (t - LAST + .04) / .5; if (v > 0 && v < 1) { pic(c, IMG.atk_gash, o.x, my, 330 + 130 * out3(v), { a: (1 - v) * 1.8 }); pic(c, IMG.atk_gash, o.x, my, 330 + 130 * out3(v), { flip: 1, a: (1 - v) * 1.8 }); }
  }
}
