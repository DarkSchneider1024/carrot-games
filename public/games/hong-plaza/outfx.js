// 新三套服裝的專屬大招與死靈召喚系統：
//   血月裝「血月蝶舞」：血月升空＋百隻發光血蝶成群旋舞＋緋紅月斬收尾
//   龍裝  「真龍破界」：赤龍火拳連打＋龍尾橫掃＋真龍炎柱破界衝擊波
//   死靈裝「召喚骷髏／召喚骷髏鳥／召喚骷髏馬」＋大招「骨刺衝擊」：裂地骨刺連環湧出＋亡靈三軍齊衝＋極巨骨刺貫穿
// 與 tiger.js / blades.js 相同：只看招式時間 t，故事模式、PK、Spine Demo 遊戲畫面完全共用同一套程式
import { foeRig } from './foes.js?v=84';
import { drawKin } from './kin.js?v=84';

const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const out3 = u => 1 - Math.pow(1 - u, 3);
const smooth = u => { u = clamp(u); return u * u * (3 - 2 * u); };
const frac = v => v - Math.floor(v);
const H = n => frac(Math.sin(n * 91.73 + 13.1) * 4371.37);
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; };

let S = null;
function bake() {
  if (S) return S;
  const glow = (c0, c1, c2) => cv(256, 256, c => {
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, c0); g.addColorStop(.38, c1); g.addColorStop(1, c2);
    c.fillStyle = g; c.fillRect(0, 0, 256, 256);
  });
  // 血月蝶貼圖（左右對稱蝴蝶翅，繪製時依 sin(t) 縮放拍翼）
  const bfly = cv(128, 96, c => {
    c.translate(64, 48);
    for (const s of [-1, 1]) {
      c.save(); c.scale(s, 1);
      const g = c.createRadialGradient(18, -8, 4, 24, -4, 48);
      g.addColorStop(0, '#fff0f6'); g.addColorStop(.28, '#ff2d64'); g.addColorStop(.72, '#980b2a'); g.addColorStop(1, '#2a0410');
      c.fillStyle = g;
      // 上翅
      c.beginPath(); c.moveTo(2, -2); c.bezierCurveTo(18, -42, 56, -40, 58, -10); c.bezierCurveTo(56, 8, 28, 10, 4, 4); c.closePath(); c.fill();
      // 下翅
      c.beginPath(); c.moveTo(3, 4); c.bezierCurveTo(32, 4, 46, 24, 34, 38); c.bezierCurveTo(22, 44, 8, 26, 2, 10); c.closePath(); c.fill();
      // 翅脈金邊亮點
      c.fillStyle = 'rgba(255,220,200,.78)';
      c.beginPath(); c.arc(36, -16, 4.5, 0, TAU); c.arc(44, -6, 2.8, 0, TAU); c.arc(24, 22, 3.2, 0, TAU); c.fill();
      c.restore();
    }
    c.fillStyle = '#20060c'; c.beginPath(); c.ellipse(0, 2, 3.5, 16, 0, 0, TAU); c.fill();
  });
  // 骨刺（白骨＋青藍亡靈魔力脈絡，補充 atk_thorn 更銳利立體的貫穿巨刺）
  const spike = cv(140, 360, c => {
    c.translate(70, 352);
    const g = c.createLinearGradient(-34, -340, 38, 0);
    g.addColorStop(0, '#f4fbff'); g.addColorStop(.35, '#d8d2c6'); g.addColorStop(.75, '#7c7684'); g.addColorStop(1, '#262230');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, -345); c.lineTo(26, -190); c.lineTo(42, -160); c.lineTo(30, -110); c.lineTo(52, -45); c.lineTo(46, 0);
    c.lineTo(-46, 0); c.lineTo(-50, -58); c.lineTo(-28, -120); c.lineTo(-38, -172); c.lineTo(-20, -210); c.closePath();
    c.fill();
    c.strokeStyle = '#181420'; c.lineWidth = 4; c.stroke();
    // 骨脊亮面
    c.fillStyle = 'rgba(255,255,255,.55)';
    c.beginPath(); c.moveTo(0, -338); c.lineTo(8, -160); c.lineTo(-6, -24); c.lineTo(-14, -180); c.closePath(); c.fill();
    // 青藍靈火裂紋
    c.strokeStyle = 'rgba(92,240,255,.88)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(-4, -270); c.lineTo(6, -185); c.lineTo(-10, -95); c.lineTo(12, -20); c.stroke();
  });
  // 龍炎衝擊波（赤金火龍頭光彈）
  const dhead = cv(360, 220, c => {
    c.translate(180, 110);
    const g = c.createRadialGradient(40, 0, 16, 10, 0, 165);
    g.addColorStop(0, '#fffbe8'); g.addColorStop(.32, '#ffb638'); g.addColorStop(.68, '#ff3a14'); g.addColorStop(1, 'rgba(180,10,0,0)');
    c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 170, 96, 0, 0, TAU); c.fill();
    // 龍顎與龍角剪影
    c.fillStyle = '#fff5d0';
    c.beginPath();
    c.moveTo(-120, -28); c.lineTo(-40, -72); c.lineTo(18, -42); c.lineTo(132, -16); c.lineTo(156, 0);
    c.lineTo(118, 22); c.lineTo(42, 48); c.lineTo(-26, 38); c.lineTo(-116, 20); c.lineTo(-74, 0); c.closePath();
    c.fill();
    // 燃燒龍眼
    c.fillStyle = '#ff2200'; c.beginPath(); c.moveTo(46, -16); c.lineTo(76, -12); c.lineTo(54, -4); c.closePath(); c.fill();
  });
  const dash = (c0, c1, c2) => cv(256, 28, c => {
    const g = c.createLinearGradient(0, 0, 256, 0);
    g.addColorStop(0, c0); g.addColorStop(.72, c1); g.addColorStop(1, c2);
    c.fillStyle = g; c.beginPath(); c.moveTo(0, 14); c.lineTo(244, 3); c.lineTo(256, 14); c.lineTo(244, 25); c.fill();
  });
  S = {
    bfly, spike, dhead,
    redGlow: glow('rgba(255,90,130,.95)', 'rgba(220,16,58,.48)', 'rgba(140,0,30,0)'),
    fireGlow: glow('rgba(255,235,150,.95)', 'rgba(255,95,20,.5)', 'rgba(200,20,0,0)'),
    soulGlow: glow('rgba(190,255,255,.95)', 'rgba(72,220,255,.48)', 'rgba(70,60,220,0)'),
    redDash: dash('rgba(255,20,70,0)', 'rgba(255,70,120,.78)', 'rgba(255,235,245,1)'),
    fireDash: dash('rgba(255,60,10,0)', 'rgba(255,165,45,.82)', 'rgba(255,252,225,1)'),
    soulDash: dash('rgba(60,160,255,0)', 'rgba(90,240,255,.8)', 'rgba(235,255,255,1)'),
  };
  return S;
}

const put = (c, im, x, y, w, h, r = 0, a = 1) => {
  if (a <= .005 || !im) return;
  c.save(); c.translate(x, y); if (r) c.rotate(r); c.globalAlpha *= clamp(a);
  c.drawImage(im, -w / 2, -h / 2, w, h); c.restore();
};

// =========================================================================
// 1. 死靈裝召喚系統：召喚骷髏 (skel) / 召喚骷髏鳥 (bird) / 召喚骷髏馬 (horse)
// =========================================================================
export function summonAdd(G, P, kind, Snd, floor) {
  G.summons ||= [];
  const dir = P.dir, gy = floor ?? P.y;
  if (kind === 'skel') {
    Snd.fx('warn', P.x); Snd.tone(180, 420, .35, .2, 'triangle');
    for (let i = 0; i < 2; i++) {
      G.summons.push({
        k: 'skel', x: P.x + dir * (95 + i * 75), y: gy, dir, t: -i * .12, T: 1.55, a: i * .5,
        vx: 0, st: 'rise', did: new Set(), dmg: 18, slash: 0,
      });
    }
  } else if (kind === 'bird') {
    Snd.fx('swing', P.x); Snd.tone(620, 360, .3, .18, 'triangle');
    for (let i = 0; i < 3; i++) {
      G.summons.push({
        k: 'bird', x: P.x - dir * (40 + i * 48), y: gy - 175 - i * 46, dir, t: -i * .11, T: 1.35, a: i * 1.1,
        vx: dir * (720 + i * 65), vy: 120 + i * 28, st: 'act', did: new Set(), dmg: 16, gy,
      });
    }
  } else if (kind === 'horse') {
    Snd.fx('big', P.x); Snd.tone(120, 58, .55, .28, 'sawtooth');
    G.shake = Math.max(G.shake, 11);
    G.summons.push({
      k: 'horse', x: P.x - dir * 130, y: gy, dir, t: 0, T: 1.45, a: 0,
      vx: dir * 940, st: 'act', did: new Set(), dmg: 32, ph: 0, qx: P.x - dir * 130,
    });
  }
}

export function summonStep(G, dt, { foeBox, hitFoe, hitBoss, bossHit, Snd, ember, fx }) {
  if (!G.summons?.length) return;
  for (const s of G.summons) {
    s.t += dt; s.a += dt;
    if (s.t < 0) continue;
    const u = s.t / s.T;
    if (s.k === 'skel') {
      if (s.t < .26) { s.st = 'idle'; s.vx = 0; }
      else if (s.t < .68) { s.st = 'walk'; s.vx = s.dir * 320; s.x += s.vx * dt; }
      else if (s.t < .98) {
        if (!s.slash) { s.slash = 1; Snd.fx('slash', s.x, .85); fx('slash', s.x + s.dir * 62, s.y - 98, 220, .28, { dir: s.dir, rot: -.25 }); }
        s.st = 'act'; s.vx = s.dir * 160; s.x += s.vx * dt;
        const box = [s.x + (s.dir > 0 ? -20 : -150), s.y - 175, s.x + (s.dir > 0 ? 150 : 20), s.y];
        hitAll(G, box, s.did, s.dmg, s.dir, false, { foeBox, hitFoe, hitBoss, bossHit });
      } else { s.st = 'idle'; s.vx *= .85; }
      if (Math.random() < .35) ember(s.x + (Math.random() - .5) * 40, s.y - 20 - Math.random() * 110);
    } else if (s.k === 'bird') {
      s.x += s.vx * dt;
      // 俯衝弧線：先往下撲，快貼地時拉起再掠過
      const low = s.gy - 58;
      if (s.y >= low) { s.y = low; s.vy = -210; } else s.vy += 260 * dt;
      s.y += s.vy * dt;
      const box = [s.x - 56, s.y - 54, s.x + 56, s.y + 24];
      hitAll(G, box, s.did, s.dmg, s.dir, false, { foeBox, hitFoe, hitBoss, bossHit });
      if (Math.random() < .45) ember(s.x - s.dir * 30, s.y - 20);
    } else if (s.k === 'horse') {
      s.x += s.vx * dt;
      const box = [s.x - 92, s.y - 160, s.x + 92, s.y];
      hitAll(G, box, s.did, s.dmg, s.dir, true, { foeBox, hitFoe, hitBoss, bossHit });
      if (Math.random() < .8) ember(s.x - s.dir * 55, s.y - 12 - Math.random() * 90);
    }
    if (u >= 1) s.dead = 1;
  }
  G.summons = G.summons.filter(s => !s.dead);
}

function hitAll(G, box, set, dmg, dir, launch, { foeBox, hitFoe, hitBoss, bossHit }) {
  const hb = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
  for (const f of G.foes) if (!f.dead && !set.has(f) && hb(box, foeBox(f))) { set.add(f); const g = f.guard; f.guard = 0; hitFoe(f, dmg, dir, launch); f.guard = g; }
  if (G.boss && !G.boss.dead && !set.has(G.boss) && bossHit(box, G.boss)) { set.add(G.boss); hitBoss(G.boss, dmg * .85, dir); }
}

export function summonDraw(ctx, IMG, G) {
  if (!G.summons?.length) return;
  bake();
  for (const s of G.summons) {
    if (s.t < 0) continue;
    const fin = clamp(s.t / .16), fout = clamp((s.T - s.t) / .24), al = Math.min(fin, fout);
    // 召喚法陣（出現時亮起）
    if (s.t < .55 && IMG.atk_ring) {
      const ra = Math.sin(clamp(s.t / .55) * Math.PI) * .9;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = ra;
      ctx.filter = 'hue-rotate(175deg) brightness(1.4)';
      const w = s.k === 'horse' ? 240 : 150, h = w * IMG.atk_ring.height / IMG.atk_ring.width;
      ctx.drawImage(IMG.atk_ring, s.x - w / 2, (s.k === 'bird' ? s.y + 30 : s.y) - h * .6, w, h);
      ctx.restore();
    }
    ctx.save();
    // 靈魂光暈
    ctx.globalCompositeOperation = 'lighter';
    put(ctx, S.soulGlow, s.x, s.y - (s.k === 'bird' ? 26 : 85), s.k === 'horse' ? 280 : 185, s.k === 'horse' ? 220 : 195, 0, .52 * al);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = al * .94;
    if (s.k === 'skel') {
      const riseY = (1 - out3(clamp(s.t / .24))) * 68;
      const r = foeRig('skeleton', 2, IMG, 190);
      if (s.st === 'act') r.pose('attack', .24 + clamp((s.t - .68) / .28) * .22);
      else if (s.st === 'walk') r.pose('walk', (s.a * 1.6) % .56);
      else r.pose('idle', s.a % .8);
      r.render([.32, .94, 1, .42], 0);
      r.draw(ctx, s.x, s.y + riseY, s.dir, 1.05);
    } else if (s.k === 'bird') {
      // 亡靈拖尾
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      put(ctx, S.soulDash, s.x - s.dir * 66, s.y - 26, 150, 22, Math.atan2(s.vy, s.vx), .7 * al);
      ctx.restore();
      const f = { x: s.x, y: s.y, vx: s.vx, dir: s.dir, a: s.a * 1.5, st: 'act', t: .4, T0: .5, ph3: 'hue-rotate(155deg) saturate(1.9) brightness(1.25)' };
      drawKin(ctx, 'bird', f, s.x, s.y, s.dir);
    } else if (s.k === 'horse') {
      // 冥馬衝鋒拖尾
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) put(ctx, S.soulDash, s.x - s.dir * (70 + i * 52), s.y - 46 - i * 22, 190, 24, 0, (.78 - i * .15) * al);
      ctx.restore();
      const f = { x: s.x, y: s.y, vx: s.vx, dir: s.dir, a: s.a * 1.3, st: 'act', t: .4, T0: .5, ph: s.ph, qx: s.qx, ph3: 'hue-rotate(155deg) saturate(1.85) brightness(1.22)' };
      drawKin(ctx, 'horse', f, s.x, s.y, s.dir);
      s.ph = f.ph; s.qx = f.qx;
    }
    ctx.restore();
  }
}

// =========================================================================
// 2. 新三套服裝大招（血月蝶舞 / 真龍破界 / 骨刺衝擊）
// =========================================================================
export function outUltMake(kind, o, floor) {
  const U = {
    outfx: kind, x: o.x, y: o.y, dir: o.dir, floor: floor ?? o.y, cue: 0, set: new Set(),
    T: kind === 'bloodmoon' ? 3.1 : 3.2,
  };
  if (kind === 'bloodmoon') {
    // 72 隻血月蝶（分 3 波從紅身後湧出旋舞並斬擊前方）
    U.bf = Array.from({ length: 72 }, (_, i) => ({
      i, wave: i % 3, t0: .28 + (i / 72) * 1.35, a0: H(i * 3 + 1) * TAU,
      rad: 45 + H(i * 5 + 2) * 170, yOff: -40 - H(i * 7 + 3) * 260,
      spd: 580 + H(i * 11 + 4) * 540, sz: 26 + H(i * 13 + 5) * 34, ph: H(i * 17 + 6) * TAU,
    }));
  } else if (kind === 'bone') {
    // 11 根連環裂地骨刺 + 5 根極巨終結骨刺
    U.spikes = Array.from({ length: 11 }, (_, i) => ({
      x: o.x + o.dir * (115 + i * 78), t0: .42 + i * .085,
      h: 215 + (i % 3) * 52 + H(i * 7) * 45, w: 72 + (i % 2) * 18,
      rot: o.dir * (.08 + (H(i * 13) - .5) * .28),
    }));
    U.mega = Array.from({ length: 5 }, (_, i) => ({
      x: o.x + o.dir * (240 + i * 112), t0: 1.62 + Math.abs(i - 2) * .045,
      h: 410 - Math.abs(i - 2) * 54, w: 138 - Math.abs(i - 2) * 14,
      rot: o.dir * ((i - 2) * .13),
    }));
  } else if (kind === 'dragon') {
    U.fx = undefined; U.fy = undefined;
  }
  return U;
}

export function outUltStep(U, t, Snd, G) {
  const k = U.outfx;
  if (k === 'bloodmoon') {
    while (U.cue < 8 && t >= .32 + U.cue * .18) { Snd.fx(U.cue % 2 ? 'swing' : 'swingL', U.x, .75); U.cue++; }
    if (U.cue === 8 && t >= 1.68) { U.cue++; Snd.fx('big'); Snd.tone(240, 82, .75, .32, 'sawtooth'); G.shake = Math.max(G.shake, 22); }
  } else if (k === 'bone') {
    while (U.cue < 11 && t >= .42 + U.cue * .085) { Snd.fx(U.cue % 2 ? 'break' : 'hit', U.spikes[U.cue].x, .8); G.shake = Math.max(G.shake, 9); U.cue++; }
    if (U.cue === 11 && t >= 1.62) { U.cue++; Snd.fx('big'); Snd.tone(130, 42, .9, .36, 'sawtooth'); G.shake = Math.max(G.shake, 28); }
  } else if (k === 'dragon') {
    while (U.cue < 10 && t >= .30 + U.cue * .11) { Snd.fx(U.cue % 2 ? 'hit' : 'swingH', U.x, .8); U.cue++; }
    if (U.cue === 10 && t >= 1.55) { U.cue++; U.fx = U.x; U.fy = U.y; Snd.fx('big'); Snd.tone(190, 48, .85, .36, 'sawtooth'); Snd.hiss(860, 160, .85, .3); G.shake = Math.max(G.shake, 26); }
  }
}

export function outUltHit(G, U, t, { foeBox, hitFoe, hitBoss, bossHit, ember }) {
  if (!U?.outfx || U.outfx !== 'dragon' || U.fx === undefined || t < 1.55 || t > 2.95) return;
  const D = U.dir, X = U.fx + D * (80 + (t - 1.55) * 1450);
  const box = [Math.min(U.fx - D * 30, X + D * 90), U.fy - 290, Math.max(U.fx - D * 30, X + D * 90), U.fy + 20];
  if (Math.random() < .85) ember(X - D * 40, U.fy - Math.random() * 240);
  const hb = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
  for (const s of G.shots) if (s.foe && hb(box, [s.x - 24, s.y - 24, s.x + 24, s.y + 24])) s.t = 0;
  for (const f of G.foes) if (!f.dead && !U.set.has(f) && hb(box, foeBox(f))) { U.set.add(f); const g = f.guard; f.guard = 0; hitFoe(f, 84, D, 1); f.guard = g; }
  if (G.boss && !U.set.has(G.boss) && bossHit(box, G.boss)) { U.set.add(G.boss); hitBoss(G.boss, 70, D); }
}

// q = 0 畫在紅身後、q = 1 畫在紅身前
export function outUltDraw(c, IMG, U, t, q) {
  bake();
  const k = U.outfx, D = U.dir, X = U.x, Y = U.y, fl = U.floor;
  if (k === 'bloodmoon') drawBloodmoon(c, IMG, U, t, q, D, X, Y, fl);
  else if (k === 'dragon') drawDragon(c, IMG, U, t, q, D, X, Y, fl);
  else if (k === 'bone') drawBoneSpike(c, IMG, U, t, q, D, X, Y, fl);
}

function drawBloodmoon(c, IMG, U, t, q, D, X, Y, fl) {
  const rise = smooth(t / .55) * (1 - smooth((t - 2.35) / .65));
  if (!q) {
    // 背後巨型血月升起 + 猩紅光環（圓形遮罩＋濾色，絕無方形底框）
    if (rise > .01) {
      const mx = X + D * 60, my = fl - 310 - 50 * out3(clamp(t / .8)), mr = 175 * rise;
      c.save(); c.globalCompositeOperation = 'lighter';
      put(c, S.redGlow, mx, my, 740 * (.85 + .18 * rise), 740 * (.85 + .18 * rise), 0, .75 * rise);
      if (IMG.rift_moon) {
        c.save(); c.beginPath(); c.arc(mx, my, mr * .96, 0, TAU); c.clip();
        c.globalAlpha = .95 * rise;
        c.drawImage(IMG.rift_moon, mx - mr, my - mr, mr * 2, mr * 2);
        c.restore();
      }
      // 血月法陣雙環
      c.strokeStyle = `rgba(255,95,135,${.58 * rise})`; c.lineWidth = 3.5;
      c.beginPath(); c.arc(mx, my, mr + 24 + 10 * Math.sin(t * 7), 0, TAU); c.stroke();
      c.strokeStyle = `rgba(255,190,210,${.4 * rise})`; c.lineWidth = 1.8;
      c.beginPath(); c.arc(mx, my, mr + 40 - 6 * Math.sin(t * 7), 0, TAU); c.stroke();
      c.restore();
    }
    return;
  }
  // 前景：72 隻發光血月蝶旋舞＋高速飛斬敵人
  for (const b of U.bf) {
    const age = t - b.t0; if (age < 0 || age > 1.35) continue;
    const u = age / 1.35, swoop = out3(clamp(age / .35));
    const bx = X + D * (-40 + b.spd * age * (.35 + .75 * swoop)) + Math.cos(b.a0 + age * 7.5) * b.rad * (1 - u * .65);
    const by = fl + b.yOff + Math.sin(b.a0 + age * 9.5) * (46 + 26 * b.wave) - 35 * Math.sin(u * Math.PI);
    const flap = .32 + .68 * Math.abs(Math.sin(t * 24 + b.ph));
    const fade = Math.min(clamp(age * 9), clamp((1.35 - age) * 3.5));
    c.save(); c.translate(bx, by); c.rotate(Math.sin(age * 8 + b.ph) * .35 + D * .18);
    c.scale(D, flap);
    c.globalAlpha = fade;
    c.drawImage(S.bfly, -b.sz / 2, -b.sz * .38, b.sz, b.sz * .75);
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = fade * .45;
    c.drawImage(S.redGlow, -b.sz, -b.sz, b.sz * 2, b.sz * 2);
    c.restore();
  }
  // 終結技：血月斷空斬（t = 1.66..2.75）
  if (t >= 1.66 && t <= 2.8) {
    const u = (t - 1.66) / 1.14, e = out3(clamp(u / .35)), fade = 1 - smooth((u - .62) / .38);
    const bx = X + D * (80 + 960 * e), by = fl - 145;
    c.save(); c.globalCompositeOperation = 'lighter';
    // 猩紅月牙巨浪
    for (let i = 0; i < 6; i++) {
      const ox = -i * 75 * D;
      put(c, S.redDash, bx + ox, by + (i - 2.5) * 38, 420 * (1 - i * .08), 34, 0, .85 * fade);
    }
    put(c, S.redGlow, bx, by, 540 * (0.7 + .5 * e), 420, 0, .9 * fade);
    if (IMG.o_bloodmoon_shot) {
      c.save(); c.translate(bx, by); c.scale(D, 1); c.globalAlpha = fade;
      c.drawImage(IMG.o_bloodmoon_shot, -210, -140, 420, 280);
      c.restore();
    }
    // 衝擊震波圓環
    const k = clamp((t - 1.66) / .45);
    if (k < 1) {
      c.strokeStyle = `rgba(255,95,145,${.85 * (1 - k)})`; c.lineWidth = 8 * (1 - k);
      c.beginPath(); c.ellipse(X + D * 90, by, 45 + 190 * out3(k), 75 + 270 * out3(k), 0, 0, TAU); c.stroke();
    }
    c.restore();
  }
}

function drawDragon(c, IMG, U, t, q, D, X, Y, fl) {
  const rush = clamp((t - .12) / .24) * (1 - clamp((t - 1.48) / .14));
  const pull = clamp((t - 1.28) / .28) * (t < 1.55 ? 1 : 0);
  const fired = t >= 1.55 && U.fx !== undefined;
  if (!q) {
    c.save(); c.globalCompositeOperation = 'lighter';
    put(c, S.fireGlow, X, Y - 115, 450 + 36 * Math.sin(t * 38), 490, 0, .55 * rush + .85 * pull + (fired ? .4 * clamp((2.5 - t) / .9) : 0));
    c.restore();
    return;
  }
  c.save(); c.globalCompositeOperation = 'lighter';
  // 階段一：赤龍連環亂舞火焰斬痕
  if (rush > .01) {
    for (let i = 0; i < 9; i++) {
      const n = Math.floor(t * 14 + i / 9), u = frac(t * 14 + i / 9), s = n * 19 + i;
      const r = (H(s) - .5) * .9, e = out3(clamp(u / .45));
      const px = X + D * (50 + 135 * e), py = Y - 115 + (H(s + 5) - .5) * 115;
      put(c, S.fireDash, px, py, 165 * (1 - u * .3), 26, r, (1 - u) * .9 * rush);
      if (i % 3 === 0) put(c, S.fireGlow, px + D * 35, py, 95 + 80 * u, 95 + 80 * u, 0, (1 - u) * .75 * rush);
    }
  }
  // 階段二：收掌聚能龍炎漩渦
  if (pull > .01) {
    for (let i = 0; i < 14; i++) {
      const u = frac(t * 3.1 + i / 14), a = i * 2.4 + u * 2.1, d = 220 * (1 - u) + 16;
      put(c, S.fireDash, X + D * 36 + Math.cos(a) * d, Y - 110 + Math.sin(a) * d * .8, 70 * (1 - u) + 18, 14, a + Math.PI, u * pull);
    }
    put(c, S.fireGlow, X + D * 42, Y - 110, 290 * pull, 290 * pull, 0, .95 * pull);
  }
  c.restore();
  if (!fired) return;
  // 階段三：真龍破界衝擊波 + 地面連環火山炎柱
  const u = t - 1.55, bx = U.fx + D * (80 + u * 1450), by = U.fy - 128;
  const fade = 1 - smooth((t - 2.65) / .5), z = (.55 + .6 * out3(clamp(u / .16))) * (1 + Math.sin(t * 44) * .02);
  c.save(); c.globalCompositeOperation = 'lighter';
  // 衝擊波拖曳火龍軌跡
  for (let i = 0; i < 10; i++) {
    const v = frac(t * 3.4 + i / 10);
    put(c, S.fireDash, bx - D * (90 + 360 * v), by + (H(i + 7) - .5) * 145, 290 * (1 - v) + 80, 32 * (1 - v) + 8, 0, (1 - v) * .88 * fade);
  }
  put(c, S.fireGlow, bx, by, 620 * z, 380 * z, 0, .65 * fade);
  c.save(); c.translate(bx, by); c.scale(D * z, z);
  c.globalCompositeOperation = 'source-over'; c.globalAlpha = fade;
  if (IMG.o_dragon_shot) c.drawImage(IMG.o_dragon_shot, -250, -125, 460, 250);
  c.globalCompositeOperation = 'lighter'; c.globalAlpha = fade * .85;
  c.drawImage(S.dhead, -200, -110, 420, 220);
  c.restore();
  // 地面連環噴發赤龍炎柱
  const dist = Math.abs(bx - U.fx);
  for (let i = 0; i < 12; i++) {
    const p = i * 95 + 75; if (p > dist) break;
    const age = (dist - p) / 1450, ph = clamp(1 - age * 1.45);
    if (ph <= 0) continue;
    put(c, S.fireGlow, U.fx + D * p, fl - 65 * ph, 155, 260 * ph + 30, 0, ph * .85 * fade);
  }
  // 出掌衝擊環
  const k = clamp(u / .45);
  if (k < 1) {
    c.strokeStyle = `rgba(255,185,65,${.85 * (1 - k)})`; c.lineWidth = 9 * (1 - k);
    c.beginPath(); c.ellipse(U.fx + D * 75, by + 16, 42 + 165 * out3(k), 65 + 265 * out3(k), 0, 0, TAU); c.stroke();
  }
  c.restore();
}

function drawBoneSpike(c, IMG, U, t, q, D, X, Y, fl) {
  const aura = smooth(t / .35) * (1 - smooth((t - 2.45) / .65));
  if (!q) {
    // 背後亡靈陣與冥界青藍霧氣
    if (aura > .01) {
      c.save(); c.globalCompositeOperation = 'lighter';
      put(c, S.soulGlow, X, Y - 130, 620 * aura, 520 * aura, 0, .6 * aura);
      if (IMG.atk_ring) {
        c.filter = 'hue-rotate(175deg) brightness(1.45)';
        const rw = 520 * out3(clamp(t / .45)), rh = rw * IMG.atk_ring.height / IMG.atk_ring.width;
        c.globalAlpha = .72 * aura;
        c.drawImage(IMG.atk_ring, X + D * 220 - rw / 2, fl - rh * .6, rw, rh);
      }
      c.restore();
    }
    return;
  }
  const drawOneSpike = (sp, isMega) => {
    const age = t - sp.t0; if (age < 0 || age > 1.35) return;
    const pop = out3(clamp(age / .11)), fade = 1 - smooth((age - .88) / .45);
    const h = sp.h * pop, w = sp.w * (.85 + .15 * pop);
    // 裂地光閃
    if (age < .32) {
      c.save(); c.globalCompositeOperation = 'lighter';
      put(c, S.soulGlow, sp.x, fl - 12, (isMega ? 320 : 185) * (1 - age * 2), (isMega ? 150 : 95), 0, (1 - age / .32) * .92);
      c.restore();
    }
    c.save();
    c.translate(sp.x, fl + 12);
    c.rotate(sp.rot);
    c.globalAlpha = fade;
    // 主骨刺（結合自製高精巨刺 + 遊戲內 atk_thorn 疊層）
    c.drawImage(S.spike, -w / 2, -h, w, h);
    if (IMG.atk_thorn) {
      c.globalAlpha = fade * .62;
      c.drawImage(IMG.atk_thorn, -w * .55, -h * .92, w * 1.1, h * .92);
    }
    // 靈火邊緣發光
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = fade * (isMega ? .55 : .35);
    c.drawImage(S.soulGlow, -w * .85, -h * 1.05, w * 1.7, h * 1.15);
    c.restore();
  };
  // 第一波：11 根連環裂地骨刺
  for (const sp of U.spikes) drawOneSpike(sp, false);
  // 中段亡靈幻影齊衝（t = 1.05..2.05：骷髏馬＋骷髏鳥掠過骨刺谷）
  if (t >= 1.05 && t <= 2.1) {
    const hu = (t - 1.05) / 1.05, ha = Math.min(clamp(hu * 5), clamp((1 - hu) * 4)) * .88;
    const hx = X + D * (-40 + 1060 * hu);
    c.save(); c.globalAlpha = ha;
    const hf = { x: hx, y: fl, vx: D * 900, dir: D, a: t * 1.5, st: 'act', t: .4, T0: .5, ph: t * 2.8, qx: hx, ph3: 'hue-rotate(155deg) saturate(1.9) brightness(1.3)' };
    drawKin(c, 'horse', hf, hx, fl, D);
    for (let i = 0; i < 2; i++) {
      const bx = X + D * (40 + 960 * hu + i * 110), by = fl - 185 - i * 48 + Math.sin(t * 10 + i) * 18;
      const bf = { x: bx, y: by, vx: D * 800, dir: D, a: t * 1.8 + i, st: 'act', t: .4, T0: .5, ph3: 'hue-rotate(155deg) saturate(1.9) brightness(1.3)' };
      drawKin(c, 'bird', bf, bx, by, D);
    }
    c.restore();
  }
  // 第二波：5 根極巨骨刺衝擊終結！
  for (const sp of U.mega) drawOneSpike(sp, true);
  // 終結巨刺震波光柱（t = 1.62..2.25）
  if (t >= 1.62 && t <= 2.32) {
    const k = (t - 1.62) / .7, cx = X + D * 460;
    c.save(); c.globalCompositeOperation = 'lighter';
    put(c, S.soulGlow, cx, fl - 210, 760 * (0.6 + .6 * out3(k)), 620 * (1 - k * .35), 0, .85 * (1 - k));
    c.strokeStyle = `rgba(130,248,255,${.9 * (1 - k)})`; c.lineWidth = 10 * (1 - k);
    c.beginPath(); c.ellipse(cx, fl - 40, 90 + 380 * out3(k), 32 + 125 * out3(k), 0, 0, TAU); c.stroke();
    c.restore();
  }
}

// =========================================================================
// 3. 龍裝大招「真龍變身」：化為赤龍真身自由翱翔 9 秒（赤龍吐息＋真龍炎衝）
// =========================================================================
export function dformStart(G, P, { Snd, text, ember, foeBox, hitFoe, hitBoss, bossHit, floor, dur = 9.0 }) {
  P.dform = dur; P.dformMax = dur; P.dformT = 0; P.dformCd = .25; P.dformAtk = 0; P.dformDash = 0; P.dformSet = new Set();
  P.dfBurst = .58; P.dfBurstX = P.x; P.dfBurstY = P.y - 125; P.dfPillars = [];
  P.act = null; P.gliding = 0; P.dash = 0; P.hurt = 0; P.lock = 0; P.inv = Math.max(P.inv || 0, 1.0);
  P.vy = -210; P.ground = false; P.en = 100;
  G.shake = Math.max(G.shake, 24); G.stop = .14;
  Snd.fx('big'); Snd.tone(175, 48, .92, .36, 'sawtooth'); Snd.hiss(840, 160, .65, .26);
  G.shots = G.shots.filter(s => !s.foe);
  const fl = floor ?? P.y;
  const box = [P.x - 240, fl - 300, P.x + 240, fl + 30];
  hitAll(G, box, new Set(), 45, P.dir, true, { foeBox, hitFoe, hitBoss, bossHit });
  for (let i = 0; i < 36; i++) ember(P.x + (Math.random() - .5) * 180, P.y - 40 - Math.random() * 180);
  text(P.x, P.y - 235, '真龍變身', '#ffd66b', 36);
}

export function dformStep(G, P, dt, { keys, take, ix, Snd, ember, foeBox, hitFoe, hitBoss, bossHit, floorAt, R, fx }) {
  P.dform = Math.max(0, P.dform - dt);
  P.dformT = (P.dformT || 0) + dt;
  P.dformCd = Math.max(0, (P.dformCd || 0) - dt);
  P.dformAtk = Math.max(0, (P.dformAtk || 0) - dt);
  P.dformDash = Math.max(0, (P.dformDash || 0) - dt);
  P.dfBurst = Math.max(0, (P.dfBurst || 0) - dt);
  if (P.dfPillars?.length) {
    for (const pl of P.dfPillars) pl.t += dt;
    P.dfPillars = P.dfPillars.filter(pl => pl.t < pl.T);
  }
  P.en = clamp((P.dform / (P.dformMax || 9)) * 100, 0, 100);
  P.hurt = 0; P.lock = 0; P.crouch = 0; P.gliding = 0;

  // 龍形操作：J 吐息龍爪、U/I/H/E/L 真龍炎衝
  const wantDash = take('storm') || take('mill') || take('hyaku') || take('check') || take('dash');
  if (wantDash && P.dformDash <= 0) {
    if (ix) P.dir = ix;
    P.dformDash = .54; P.dformCd = .32; P.dformAtk = 0; P.dformSet = new Set();
    P.inv = Math.max(P.inv || 0, .48);
    G.shake = Math.max(G.shake, 16);
    Snd.fx('big'); Snd.tone(240, 72, .48, .28, 'sawtooth'); Snd.hiss(980, 220, .45, .24);
  } else if (take('atk') && P.dformCd <= 0) {
    if (ix) P.dir = ix;
    P.dformAtk = .46; P.dformCd = .34;
    G.shake = Math.max(G.shake, 10);
    Snd.fx('swingH', P.x, 1.05); Snd.tone(210, 88, .36, .24, 'sawtooth'); Snd.hiss(780, 200, .38, .22);
    // 赤龍吐息＋龍爪判定（前方廣域貫穿＋發射巨大龍炎彈）
    const D = P.dir;
    const box = [P.x + (D > 0 ? -40 : -410), P.y - 245, P.x + (D > 0 ? 410 : 40), P.y + 25];
    hitAll(G, box, new Set(), 38, D, false, { foeBox, hitFoe, hitBoss, bossHit });
    G.shots.push({ act: 'dform', k: 'dg', x: P.x + D * 145, y: P.y - 126, vx: D * 980, vy: 0, r: 44, t: .85, dmg: 26, s: .72, big: 1, thru: 1, set: new Set() });
    fx?.('slash', P.x + D * 155, P.y - 120, 290, .28, { dir: D, rot: -.18 });
    for (let i = 0; i < 14; i++) ember(P.x + D * (120 + Math.random() * 190), P.y - 95 + (Math.random() - .5) * 90);
  }

  // 自由飛行物理（水平高速飛行／衝刺、上下自由爬升俯衝、不按鍵時自動優雅低空懸浮）
  const isDash = P.dformDash > .18;
  if (isDash) {
    P.vx = P.dir * 960;
    P.vy *= Math.pow(.02, dt);
    const box = [P.x - 140, P.y - 220, P.x + 140, P.y + 25];
    hitAll(G, box, P.dformSet || (P.dformSet = new Set()), 52, P.dir, true, { foeBox, hitFoe, hitBoss, bossHit });
    for (const s of G.shots) if (s.foe && Math.abs(s.x - P.x) < 150 && Math.abs(s.y - (P.y - 115)) < 115) s.t = 0;
    if (Math.random() < .85) ember(P.x - P.dir * 90, P.y - 60 - Math.random() * 120);
    // 沿途點燃地面赤龍炎柱
    const fl = floorAt(P.x, P.y + 420, 420);
    if (fl !== null && (!P.dfPillars?.length || Math.abs(P.dfPillars[P.dfPillars.length - 1].x - P.x) > 85)) {
      (P.dfPillars ||= []).push({ x: P.x, y: fl, t: 0, T: .62 });
    }
  } else {
    const tvx = ix * 470;
    P.vx += (tvx - P.vx) * (1 - Math.exp(-11 * dt));
    if (ix && P.dformAtk <= .15) P.dir = ix;
    const fl = floorAt(P.x, P.y + 520, 520);
    const hoverY = (fl ?? (R.h - 100)) - 105 + Math.sin(P.dformT * 6.5) * 14;
    let tvy = (hoverY - P.y) * 5.2;
    if (keys.jump || keys.up) tvy = -360;
    else if (keys.down) tvy = 360;
    P.vy += (tvy - P.vy) * (1 - Math.exp(-10 * dt));
    if (P.y < 140 && P.vy < 0) P.vy = 0;
    if (fl !== null && P.y > fl - 28 && P.vy > 0) { P.y = fl - 28; P.vy = 0; }
    if (Math.random() < .4) ember(P.x - P.dir * (30 + Math.random() * 75), P.y - 70 - Math.random() * 120);
  }

  // 變身結束：赤焰回歸人形
  if (P.dform <= 0) {
    P.dform = 0; P.en = 0; P.vx *= .35; P.vy = Math.min(P.vy, 0);
    P.dfBurst = .48; P.dfBurstX = P.x; P.dfBurstY = P.y - 120;
    P.inv = Math.max(P.inv || 0, .85);
    G.shake = Math.max(G.shake, 14);
    Snd.fx('big'); Snd.tone(160, 320, .42, .22, 'triangle');
    for (let i = 0; i < 26; i++) ember(P.x + (Math.random() - .5) * 140, P.y - 40 - Math.random() * 160);
  }
}

export function dformDraw(c, IMG, P, t, q) {
  bake();
  // 地面連環赤龍炎柱（即使剛變回人形也繼續燃完）
  if (q === 0 && P.dfPillars?.length) {
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const pl of P.dfPillars) {
      const u = pl.t / pl.T, ph = Math.sin(clamp(u) * Math.PI);
      put(c, S.fireGlow, pl.x, pl.y - 95 * ph, 175, 290 * ph + 40, 0, ph * .88);
    }
    c.restore();
  }
  // 變身／回歸爆發赤金火環（可在 q=1 獨立繪製）
  if (q === 1 && (P.dfBurst || 0) > 0) {
    const u = 1 - clamp(P.dfBurst / .58), e = out3(u), a = 1 - u;
    const bx = P.dfBurstX ?? P.x, by = P.dfBurstY ?? (P.y - 120);
    c.save(); c.globalCompositeOperation = 'lighter';
    put(c, S.fireGlow, bx, by, 540 * (.5 + .9 * e), 540 * (.5 + .9 * e), 0, .95 * a);
    c.strokeStyle = `rgba(255,205,95,${.92 * a})`; c.lineWidth = 12 * a;
    c.beginPath(); c.arc(bx, by, 45 + 235 * e, 0, TAU); c.stroke();
    c.strokeStyle = `rgba(255,80,35,${.75 * a})`; c.lineWidth = 7 * a;
    c.beginPath(); c.arc(bx, by, 20 + 165 * e, 0, TAU); c.stroke();
    c.restore();
  }
  if (!(P.dform > 0)) return;
  const D = P.dir, dt_ = P.dformT || 0, isDash = P.dformDash > .18, isRoar = P.dformAtk > 0;
  const flap = Math.sin(dt_ * 13.5);
  const cx = P.x, cy = P.y - 130 + flap * 7;

  if (q === 0) {
    // 背後赤龍炎氣＋炎衝拖尾
    c.save(); c.globalCompositeOperation = 'lighter';
    put(c, S.fireGlow, cx - D * 18, cy + 6, isDash ? 540 : 420, isDash ? 340 : 360, 0, isDash ? .82 : .55 + .1 * flap);
    if (isDash) {
      for (let i = 0; i < 8; i++) {
        const v = frac(t * 4.5 + i / 8);
        put(c, S.fireDash, cx - D * (75 + 310 * v), cy + (H(i + 3) - .5) * 145, 290 * (1 - v) + 80, 32 * (1 - v) + 8, 0, (1 - v) * .92);
      }
    }
    c.restore();
    return;
  }

  // 主體：赤龍真身三姿動態切換（展翼上拍 o_dragon_up / 下拍怒吼 o_dragon_roar / 俯衝炎衝 o_dragon_dash）
  const im = isDash ? (IMG.o_dragon_dash || IMG.o_dragon_up)
    : (isRoar || flap < -.12) ? (IMG.o_dragon_roar || IMG.o_dragon_up)
    : (IMG.o_dragon_up || IMG.o_dragon_roar);
  const tilt = clamp((P.vy || 0) * .00042, -.24, .24) + (isDash ? .08 : 0);
  const w = 445, h = im ? w * im.height / im.width : 306;
  const flash = P.flash > 0;
  c.save();
  c.translate(cx, cy);
  c.scale(D, 1);
  c.rotate(tilt);
  if (flash) c.filter = 'brightness(1.75)';
  if (im) c.drawImage(im, -w * .5, -h * .52, w, h);
  c.restore();

  // 赤龍烈焰吐息光束＋火焰龍頭（發動攻擊時從龍口噴湧！）
  if (isRoar) {
    const u = 1 - clamp(P.dformAtk / .46), fade = Math.sin(clamp(u) * Math.PI);
    const mx = cx + D * 142, my = cy - 22;
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) {
      const dist = 55 + i * 54 + u * 95;
      const spread = (H(i * 11 + Math.floor(t * 25)) - .5) * (24 + i * 16);
      put(c, S.fireDash, mx + D * dist, my + spread, 210 + i * 28, 36 + i * 7, D * spread * .003, .9 * fade * (1 - i * .09));
    }
    put(c, S.fireGlow, mx + D * 40, my, 240, 190, 0, .95 * fade);
    c.save(); c.translate(mx + D * (155 + u * 165), my); c.scale(D * (.75 + .45 * u), .75 + .35 * u);
    c.globalAlpha = fade * .92;
    c.drawImage(S.dhead, -180, -100, 360, 200);
    c.restore();
    c.restore();
  }

  // 龍形持續時間條（緊貼下方，一眼看清還剩多久）
  const rem = clamp(P.dform / (P.dformMax || 9), 0, 1);
  const bx = P.x - 52, by = P.y + 12;
  c.save();
  c.fillStyle = 'rgba(20,4,8,.76)'; c.fillRect(bx - 1, by - 1, 106, 9);
  const g = c.createLinearGradient(bx, 0, bx + 104, 0);
  g.addColorStop(0, '#ff3a18'); g.addColorStop(.65, '#ff9828'); g.addColorStop(1, '#fff0a0');
  c.fillStyle = g; c.fillRect(bx, by, 104 * rem, 7);
  c.strokeStyle = 'rgba(255,215,130,.75)'; c.lineWidth = 1; c.strokeRect(bx - 1, by - 1, 106, 9);
  c.restore();
}
