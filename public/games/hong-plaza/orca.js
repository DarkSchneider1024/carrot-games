// 虎鯨夥伴（第二部）：海水漲上來牠就游到旁邊
//   一起打：三連踢踢中，牠衝撞同一隻　背鰭衝刺：水裡按衝刺，抓著背鰭一路撞過去
//   接住妳：掉進海裡，牠把妳頂回岸上　乘浪：追逐關站在牠背上（位置沿用 panther.js 的騎乘）
// 圖：0 游　1 尾巴往下　2 尾巴往上　3 全速　4 張嘴衝撞　5 躍出水面
import { PART } from './part.js?v=88';
const { sin, cos, PI, abs, max, min, random } = Math, clamp = (v, a, b) => min(b, max(a, v)), hit = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
export function createOrca({ G, ctx, Snd, glow, spr, ember, banner, hitFoe, hitBoss, foeBox, bossBox }) {
  let o = null, cd = 0, pull = 0, set = null, toss = null, wait = 0, foam = [];
  const T = () => G.tide, on = () => !G.replay && !G.tut, has = () => !!o;
  const splash = (x, y, n = 14) => { for (let i = 0; i < n; i++) foam.push({ x: x + (random() - .5) * 110, y, vx: (random() - .5) * 320, vy: -random() * 430 - 90, r: 3 + random() * 6, t: .7 }); };
  function enter() { o = null; pull = 0; toss = null; wait = 0; foam = []; }
  function come() { const P = G.P, s = P.x > G.room.w / 2 ? 1 : -1; o = { x: P.x + s * 800, y: max(T().y + 150, P.y - 60), dir: -s, st: 'swim', a: 0, v: 0, al: 0, t: 0, r: 0 }; if (!G.flags.orca) { G.flags.orca = 1; if (G.cp?.flags) G.cp.flags.orca = 1; banner('一隻虎鯨游過來了', '三連踢牠會一起衝撞　水裡按衝刺，抓著背鰭往前衝'); } Snd.tone(900, 1500, .35, .16, 'sine'); }
  // 三連踢踢中：衝撞同一隻
  function ram(f) { if (!o || cd > 0 || pull > 0 || !f || f.dead || f.y > 760) return; cd = 1.7; o.st = 'ram'; o.f = f; o.t = .55; o.did = 0; }
  // 水裡衝刺 → 抓背鰭
  function grab() { const P = G.P; if (!o || pull > 0 || cd > .9 || !T().wet()) return 0; pull = .62; set = new Set(); cd = 1.5; o.dir = P.dir; o.st = 'pull'; Snd.fx('dash'); Snd.tone(700, 1300, .25, .14, 'sine'); splash(P.x, P.y - 60, 10); return 1; }
  // 掉進海裡：頂回最後站的地方（一段時間只有一次）
  function rescue() { if (!PART.sea) return 0; const P = G.P; if (!on() || wait > 0 || P.dead) return 0; const s = P.safe || [160, 600]; wait = 14; toss = { x0: clamp(P.x, s[0] - 260, s[0] + 260), x: s[0], y: s[1], t: 0 }; P.inv = 1.8; P.act = null; P.dash = 0; P.vx = 0; Snd.fx('big'); Snd.tone(800, 1500, .4, .18, 'sine'); splash(toss.x0, 640, 26); G.shake = 8; return 1; }
  function step(dt) {
    const P = G.P, t = T(), up = !!t.hi && t.y < 520; cd -= dt; wait -= dt; for (const f of foam) { f.t -= dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 1100 * dt; } foam = foam.filter(f => f.t > 0);
    if (toss) { const u = min(1, (toss.t += dt / .75)); P.x = toss.x0 + (toss.x - toss.x0) * u; P.y = 700 + (toss.y - 700) * u - sin(u * PI) * 260; P.vy = 0; P.vx = 0; P.ground = false; if (u >= 1) { toss = null; P.vy = 60; if (!G.flags.orca_s) { G.flags.orca_s = 1; banner('虎鯨把妳頂回岸上', '過一陣子牠才會再接一次'); } } return; }
    if (!on() || G.chase && !G.chase.end) { o = null; pull = 0; return; }
    if (!o) { if (up && !P.dead) come(); return; }
    o.a += dt; o.al = clamp(o.al + (up ? 2.4 : -1.6) * dt, 0, 1); if (!up) { o.y += 260 * dt; o.x += o.dir * 420 * dt; o.st = 'swim'; pull = 0; if (o.al <= 0) o = null; return; }
    if (pull > 0) {
      pull -= dt; P.act = null; P.dash = .05; P.inv = max(P.inv, .2); P.dir = o.dir; const step = o.dir * 860 * dt, nx = P.x + step, wall = G.solidAt(nx + o.dir * 30, P.y - 60); if (!wall) P.x = clamp(nx, 40, G.room.w - 40); else pull = 0; P.vx = o.dir * 420; P.vy = G.keys.down ? 200 : G.keys.up || G.keys.jump ? -260 : -20;
      o.x = P.x + o.dir * 34; o.y = P.y - 6; o.r = clamp(P.vy / 1400, -.25, .25); if (random() < .7) splash(o.x - o.dir * 120, o.y - 40, 1);
      const bx = [o.x - 150, o.y - 130, o.x + 150, o.y + 30]; for (const f of G.foes) if (!f.dead && !set.has(f) && hit(bx, foeBox(f))) { set.add(f); hitFoe(f, 30, o.dir, 1); G.stop = .04; G.shake = 8; } const b = G.boss; if (b && !b.dead && b.hp > 0 && !set.has(b) && hit(bx, bossBox(b))) { set.add(b); hitBoss(b, 34, o.dir); pull = min(pull, .12); }
      if (pull <= 0) { o.st = 'swim'; o.v = o.dir * 300; } return;
    }
    if (o.st === 'ram') { o.t -= dt; const f = o.f, d = f.x - o.x; o.dir = Math.sign(d) || o.dir; o.x += clamp(d * 9, -1300, 1300) * dt; o.y += (f.y + 10 - o.y) * min(1, 9 * dt); if (!o.did && abs(d) < 110) { o.did = 1; if (!f.dead && f.hp > 0) hitFoe(f, 32, o.dir, 1); G.shake = 10; Snd.fx('big'); splash(f.x, f.y - 60, 16); } if (o.t <= 0 || f.dead && !o.did) { o.st = 'swim'; o.v = o.dir * 380; } return; }
    const tx = P.x - P.dir * 190, ty = max(t.y + 130, P.y - 20 + sin(o.a * 1.3) * 26), d = tx - o.x; o.v += (clamp(d * 2.2, -520, 520) - o.v) * min(1, 3 * dt); o.x += o.v * dt; o.y += (ty - o.y) * min(1, 2.4 * dt); if (abs(o.v) > 50) o.dir = Math.sign(o.v); else if (abs(d) < 60) o.dir = P.dir; o.r = clamp((ty - o.y) * .002, -.2, .2);
  }
  const DROP = () => { ctx.fillStyle = '#d8f6ffcc'; for (const f of foam) { ctx.globalAlpha = min(1, f.t * 2); ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; };
  function draw() {
    if (toss) { const u = toss.t, x = toss.x0 + (toss.x - toss.x0) * u * .5; spr('orca', 5, x, 760 - sin(min(1, u * 1.5) * PI) * 170, toss.x >= toss.x0 ? 1 : -1, { r: -.5 + u }); }
    if (o) { const q = abs(o.v), i = o.st === 'pull' ? 3 : o.st === 'ram' ? 4 : [0, 1, 0, 2][(o.a * (q > 250 ? 6 : 3) | 0) % 4]; glow(o.x, o.y - 50, 130, '#9fdcff', .16 * o.al); spr('orca', i, o.x, o.y, o.dir, { al: o.al, r: (o.r || 0) * o.dir, br: sin(o.a * 3) * .01 }); }
    DROP();
  }
  // 追逐關：站在牠背上乘浪
  function ride(x, y, dir, a, air, al) { glow(x, y - 30, 150, '#8fe0ff', .25); if (!air) { ctx.save(); ctx.globalAlpha = al * .8; const g = ctx.createLinearGradient(0, y - 40, 0, y + 8); g.addColorStop(0, '#e8fbff'); g.addColorStop(.35, '#5fb4d0'); g.addColorStop(1, '#1f5a74'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - dir * 300, y + 8); for (let i = 0; i <= 24; i++) { const u = i / 24, e = sin(u * PI) ** .7; ctx.lineTo(x + dir * (-300 + u * 560), y + 8 - e * (20 + u * 26 + sin(i * .8 - a * 10) * 6)); } ctx.fill(); ctx.restore(); } spr('orca', air ? 5 : 3, x, y + 14 + (air ? 0 : sin(a * 8) * 4), dir, { al, r: air ? clamp(G.P.vy / 2600, -.2, .2) * dir : 0 }); if (!air && random() < .8) splash(x - dir * 150, y - 6, 1); DROP(); }
  return { enter, step, draw, ram, grab, rescue, ride, has };
}
