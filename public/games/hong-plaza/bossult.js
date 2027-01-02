// 頭目必殺大招與反無腦站樁系統（全三部曲共用：安全區滅殺陣、雙段絕命斬、破滅詠唱護盾、貼身狂怒震爆）
import { drawText } from './hud.js?v=85';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a);
const hit = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];

// 依頭目類型分配代表性必殺大招：zone（安全區滅殺陣）、sweep2（雙段絕命斬，可金光格擋）、shield（破滅詠唱護盾）
const ULT_TYPE = {
  // 第一部
  knight: 'sweep2', werewolf: 'sweep2', dire: 'sweep2', king: 'sweep2', troll: 'sweep2',
  colossus: 'zone', king2: 'zone', golem: 'zone', elder: 'shield',
  // 第二部
  rust: 'sweep2', mate: 'sweep2', cap1: 'sweep2', yoru: 'sweep2',
  shipg: 'zone', siren: 'zone', whale: 'zone', cthu: 'zone', cap3: 'zone', levi: 'zone',
  diva: 'shield', lamp: 'shield', eyes: 'shield', heart: 'shield', kraken: 'shield',
  // 第三部
  gcap: 'sweep2', scare: 'sweep2', wknight: 'sweep2',
  blaze: 'zone', gearg: 'zone', seraph: 'zone', maker: 'shield',
  // 隱藏／特殊頭目
  drake: 'sweep2',
};

const pickType = b => {
  if (b.form === 1 || b.form === 2) return 'sweep2';
  if (b.form === 3 || b.form === 4) return 'zone';
  return ULT_TYPE[b.kind || 'knight'] || 'zone';
};

export function createBossUlt({ G, ctx, Snd, hurt, plBox, ember, text, drop, glow, banner }) {
  const P = () => G.P;

  // 記錄玩家貼臉狂打壓力（防止無腦貼身亂揮）
  function onHit(b, dmg) {
    if (!b || b.dead || b.wait > 0) return 0;
    // 若正在破滅詠唱護盾中：攻擊直接打在護盾上！
    if (b.ult && b.ult.k === 'shield' && b.ult.st === 'wind') {
      b.ult.sh -= dmg;
      if (b.ult.sh <= 0) {
        b.ult = null;
        b.expose = 3.6;
        b.st = 'stagger';
        b.t = 3.0;
        b.poise = 0;
        b.vx = 0;
        G.slow = .45;
        G.shake = 22;
        Snd.fx('break');
        Snd.fx('big');
        text(b.x, b.y - b.h - 24, '打斷大招！', '#ffe678', 36);
        G.fx.push({ k: 'impact', x: b.x, y: b.y - b.h * .5, s: 520, t: 0, T: .5 });
        for (let i = 0; i < 24; i++) ember(b.x + rnd(-60, 60), b.y - rnd(40, b.h));
        drop(b.x - b.dir * 120, 420, 'heart');
        return 1;
      }
      return 0;
    }
    // 貼身無腦狂揮計數：距離 < 270 時快速累積壓力，滿了就逼退放狂怒震爆！
    if (!b.ult && b.st !== 'stagger' && !b.fix && b.form !== 3 && b.form !== 4 && b.kind !== 'dtail' && Math.abs(P().x - b.x) < 270) {
      b.mash = (b.mash || 0) + dmg / 105;
    }
    return 0;
  }

  // 啟動必殺大招
  function start(b, forcedKind) {
    const p = P(), k = forcedKind || pickType(b);
    b.ultCd = b.phase >= 3 ? rnd(9.5, 12.5) : rnd(12.5, 15.5);
    b.mash = 0;
    b.vx = 0;
    b.did = 0;
    G.shots = G.shots.filter(s => !s.foe); // 清場讓玩家專心解大招空間題
    G.title = 0;
    G.slow = Math.max(G.slow || 0, .14);
    G.shake = Math.max(G.shake || 0, 14);
    Snd.tone(110, 58, .55, .42, 'sawtooth');
    Snd.fx('warn');

    if (k === 'zone') {
      // 全場 1900px 切出 2 處發亮安全區（寬 230px），刻意錯開玩家當前站位逼走位！
      const px = clamp(p.x, 120, 1780);
      const cands = [230, 560, 950, 1340, 1670].filter(x => Math.abs(x - px) > 220);
      const s1 = cands[Math.random() * cands.length | 0] || (px < 950 ? 1340 : 560);
      const cands2 = cands.filter(x => Math.abs(x - s1) > 480);
      const s2 = cands2[Math.random() * cands2.length | 0] || (s1 < 950 ? 1620 : 280);
      const safe = [s1, s2].sort((a, c) => a - c);
      b.ult = { k: 'zone', st: 'wind', t: 1.48, T: 1.48, safe, sw: 230, hit: 0 };
      banner('滅殺領域', '快躲進安全區，或跳上空中！');
    } else if (k === 'sweep2') {
      // 退到場邊、雙趟橫掃：第一趟貼地必跳、第二趟中空必蹲／閃，兩趟皆可金光提膝格擋反制！
      const side = p.x < 950 ? 1 : -1;
      const sx = side > 0 ? 1740 : 160;
      b.ult = { k: 'sweep2', st: 'wind', pass: 1, t: 1.25, T: 1.25, sx, dir: -side, x: sx, hit: 0 };
      b.dir = -side;
      banner('雙段絕命斬', '第一段跳過、第二段蹲下，或抓金光格擋！');
    } else if (k === 'shield') {
      const shMax = Math.round(115 + (b.phase - 1) * 28);
      b.ult = { k: 'shield', st: 'wind', t: 3.4, T: 3.4, sh: shMax, shMax, hit: 0 };
      banner('破滅詠唱', '快打碎護盾中斷，否則全場引爆！');
    } else {
      // nova：貼身狂怒震爆（專治無腦貼臉）
      b.ult = { k: 'nova', st: 'wind', t: 1.15, T: 1.15, r: 420, hit: 0 };
      banner('狂怒震爆', '快拉開距離！');
    }
  }

  // 每幀更新；回傳 true 表示頭目目前正由大招系統接管（暫停一般 AI 移動）
  function step(b, dt) {
    if (!b || b.dead || b.wait > 0 || b.kind === 'dtail') return false;
    if (b.expose > 0) b.expose = Math.max(0, b.expose - dt);
    if (b.mash > 0 && !b.ult) b.mash = Math.max(0, b.mash - dt * .22);
    if (b.ultCd === undefined) b.ultCd = 8.5;

    // 觸發判定（僅在頭目閒置或剛收招、且可見非下沉時）
    if (!b.ult) {
      if (b.st !== 'stagger' && !b.sunk && b.vis !== 0) {
        b.ultCd -= dt;
        const canStart = b.st === 'idle' || b.st === 'rest';
        // 1) 貼身無腦狂揮滿條 → 立刻放「狂怒震爆」逼退（就算王在一般收招也能反擊！）
        if (b.mash >= 1 && (canStart || b.st === 'wind') && !b.fix && b.form !== 3 && b.form !== 4) {
          start(b, 'nova');
          return true;
        }
        // 2) 階段切換後必放一次招牌大招，或冷卻倒數歸零時施放
        if (canStart && (b.ultQueued || b.ultCd <= 0)) {
          b.ultQueued = 0;
          start(b);
          return true;
        }
      }
      return false;
    }

    const u = b.ult, p = P(), bx = plBox();
    u.t -= dt;
    b.a += dt;
    b.flash = Math.max(0, (b.flash || 0) - dt);

    if (u.k === 'zone') {
      b.vx = 0;
      if (u.st === 'wind') {
        if (Math.random() < .65) ember(b.x + rnd(-70, 70), b.y - rnd(40, b.h));
        if (u.t <= 0) {
          u.st = 'act'; u.t = u.T = .48; u.hit = 0;
          G.shake = 28; Snd.fx('big'); Snd.tone(72, 34, .5, .5, 'sawtooth');
          G.fx.push({ k: 'impact', x: b.x, y: b.y - 120, s: 650, t: 0, T: .5 });
        }
      } else {
        // 判斷玩家是否在安全區內或高空（y < 290，二段跳＋滑翔可躲過地面滅殺陣！）
        const cx = (bx[0] + bx[2]) / 2, inSafe = u.safe.some(sx => Math.abs(cx - sx) <= u.sw / 2 - 12) || p.y < 290;
        if (!u.hit && u.t > .1 && !inSafe) {
          if (hurt(0, Math.sign(p.x - b.x) || 1, { ult: 1, unparry: 1 })) u.hit = 1;
        }
        if (u.t <= 0) finish(b, 1.7, 2.5);
      }
      return true;
    }

    if (u.k === 'sweep2') {
      if (u.st === 'wind') {
        // 蓄力時退到場邊起跑點，方便玩家看清楚軌道
        b.x += (u.sx - b.x) * Math.min(1, dt * 8);
        b.y += (600 - b.y) * Math.min(1, dt * 10);
        b.dir = u.dir;
        if (Math.random() < .6) ember(b.x + rnd(-50, 50), b.y - rnd(30, 180));
        if (u.t <= 0) {
          u.st = 'act'; u.t = u.T = .62; u.hit = 0; u.x = b.x;
          Snd.fx('dash'); Snd.fx('swingH'); G.shake = 16;
        }
      } else {
        const spd = u.pass === 1 ? 2600 : 2750;
        const ox = b.x;
        b.x = clamp(b.x + u.dir * spd * dt, 110, 1790);
        if (Math.random() < .9) ember(b.x, u.pass === 1 ? 560 : 410);
        // 掃過的寬幅區域判定：第 1 趟貼地（y: 465..600，跳躍可閃）；第 2 趟中空（y: 280..480，蹲下可鑽過！）
        const x0 = Math.min(ox, b.x) - 70, x1 = Math.max(ox, b.x) + 70;
        const y0 = u.pass === 1 ? 465 : 275, y1 = u.pass === 1 ? 600 : 478;
        if (!u.hit && hit([x0, y0, x1, y1], bx)) {
          // 金光大招：抓準時機提膝格擋可直接看穿反制並大破綻！
          if (hurt(0, u.dir, { ult: 1, gold: 1 })) {
            u.hit = 1;
            if (!b.ult) return true; // 若已被金光格擋震暈破除，直接退出！
          }
        }
        const atEdge = (u.dir > 0 && b.x >= 1785) || (u.dir < 0 && b.x <= 115);
        if (u.t <= 0 || atEdge) {
          if (u.pass === 1) {
            u.pass = 2; u.st = 'wind'; u.t = u.T = .68; u.dir = -u.dir; u.sx = b.x; u.hit = 0;
            Snd.fx('warn'); G.shake = 10;
          } else {
            finish(b, 1.8, 2.6);
          }
        }
      }
      return true;
    }

    if (u.k === 'shield') {
      b.vx = 0;
      if (u.st === 'wind') {
        if (Math.random() < .5) ember(b.x + rnd(-90, 90), b.y - rnd(40, b.h));
        if (u.t <= 0) {
          u.st = 'act'; u.t = u.T = .42; u.hit = 0;
          G.shake = 32; Snd.fx('big'); Snd.tone(60, 28, .6, .55, 'sawtooth');
          G.fx.push({ k: 'impact', x: b.x, y: b.y - 120, s: 1200, t: 0, T: .55 });
        }
      } else {
        // 全場引爆（僅極限閃避衝刺無敵可躲）
        if (!u.hit && u.t > .15) {
          if (hurt(0, Math.sign(p.x - b.x) || 1, { ult: 1, unparry: 1 })) u.hit = 1;
        }
        if (u.t <= 0) finish(b, 1.4, 2.0);
      }
      return true;
    }

    if (u.k === 'nova') {
      b.vx = 0;
      if (u.st === 'wind') {
        if (Math.random() < .75) ember(b.x + rnd(-90, 90), b.y - rnd(20, b.h));
        if (u.t <= 0) {
          u.st = 'act'; u.t = u.T = .32; u.hit = 0;
          G.shake = 24; Snd.fx('big'); Snd.tone(84, 38, .4, .48, 'sawtooth');
          G.fx.push({ k: 'impact', x: b.x, y: b.y - 90, s: u.r * 2.1, t: 0, T: .45 });
        }
      } else {
        const d = Math.hypot(p.x - b.x, (p.y - 80) - (b.y - 100));
        if (!u.hit && u.t > .08 && d < u.r) {
          if (hurt(0, Math.sign(p.x - b.x) || 1, { ult: 1, unparry: 1, mul: .82 })) u.hit = 1;
        }
        if (u.t <= 0) finish(b, 1.15, 1.8);
      }
      return true;
    }
    return false;
  }

  function finish(b, restT, exposeT) {
    b.ult = null;
    b.vx = 0;
    b.expose = exposeT;
    b.st = 'rest';
    b.t = b.T = restT;
    b.did = 0;
    text(b.x, b.y - b.h - 20, '虛弱', '#ffe678', 28);
  }

  // 世界座標繪製（紅線危險區／安全區光柱／金光斬道／詠唱護盾／震爆紅圈）
  function drawWorld(b) {
    if (!b || b.dead) return;
    // 大招後的虛弱易傷光環（提醒玩家快衝上去爆發反打！）
    if (b.expose > 0 && !b.ult) {
      glow(b.x, b.y - b.h * .5, b.h * .65, '#ffe066', .35 + .15 * Math.sin(G.t * 14));
    }
    const u = b.ult;
    if (!u) return;
    const prog = clamp(1 - u.t / u.T, 0, 1), pulse = .7 + .3 * Math.sin(G.t * 28);

    if (u.k === 'zone') {
      const w = G.room?.w || 1900;
      if (u.st === 'wind') {
        // 整片危險地板染成脈動紫紅警戒光，安全區以鮮明青綠光柱標示！
        ctx.save();
        ctx.fillStyle = `rgba(185, 12, 54, ${.18 + .26 * prog * pulse})`;
        ctx.fillRect(0, 290, w, 314);
        // 地面高對比警戒條紋
        ctx.fillStyle = `rgba(255, 48, 92, ${.45 + .45 * prog})`;
        ctx.fillRect(0, 588, w, 14);
        for (const sx of u.safe) {
          const x0 = sx - u.sw / 2;
          ctx.clearRect(0, 0, 0, 0);
          const g = ctx.createLinearGradient(0, 240, 0, 600);
          g.addColorStop(0, 'rgba(72, 255, 196, 0)');
          g.addColorStop(.55, 'rgba(72, 255, 196, .28)');
          g.addColorStop(1, 'rgba(72, 255, 196, .62)');
          ctx.fillStyle = g;
          ctx.fillRect(x0, 240, u.sw, 362);
          ctx.strokeStyle = '#7affd4';
          ctx.lineWidth = 4;
          ctx.strokeRect(x0 + 2, 290, u.sw - 4, 310);
          drawText(ctx, '安全', sx, 558, { z: 26, w: 900, col: '#b8ffea', align: 'center', line: 5 });
        }
        // 蓄力倒數進度條（在頭目頭頂）
        const bw = 180;
        ctx.fillStyle = '#14040ad8'; ctx.fillRect(b.x - bw / 2, b.y - b.h - 42, bw, 12);
        ctx.fillStyle = '#ff3868'; ctx.fillRect(b.x - bw / 2 + 2, b.y - b.h - 40, (bw - 4) * prog, 8);
        ctx.restore();
      } else {
        // 爆發光柱！覆蓋所有非安全區
        ctx.save();
        const a = clamp(u.t / u.T * 1.4, 0, 1);
        ctx.globalAlpha = a;
        // 繪製密集致命紫紅光柱（避開安全區）
        for (let x = 45; x < w; x += 82) {
          if (u.safe.some(sx => Math.abs(x - sx) < u.sw / 2 + 12)) continue;
          const g = ctx.createLinearGradient(x - 42, 0, x + 42, 0);
          g.addColorStop(0, 'rgba(210,16,64,0)');
          g.addColorStop(.5, 'rgba(255,60,115,.92)');
          g.addColorStop(1, 'rgba(210,16,64,0)');
          ctx.fillStyle = g;
          ctx.fillRect(x - 42, 270, 84, 334);
          ctx.fillStyle = 'rgba(255,225,240,.8)';
          ctx.fillRect(x - 9, 280, 18, 322);
        }
        ctx.restore();
      }
      return;
    }

    if (u.k === 'sweep2') {
      const y0 = u.pass === 1 ? 465 : 275, y1 = u.pass === 1 ? 600 : 478, ym = (y0 + y1) / 2;
      ctx.save();
      if (u.st === 'wind') {
        // 金紅鎖定軌道線（金光邊框＝可提膝格擋反制！）
        ctx.fillStyle = `rgba(255, 180, 48, ${.14 + .24 * prog * pulse})`;
        ctx.fillRect(0, y0, 1900, y1 - y0);
        ctx.strokeStyle = '#ffd966';
        ctx.lineWidth = 3 + 3 * prog;
        ctx.setLineDash([28, 16]);
        ctx.beginPath(); ctx.moveTo(0, y0 + 2); ctx.lineTo(1900, y0 + 2); ctx.moveTo(0, y1 - 2); ctx.lineTo(1900, y1 - 2); ctx.stroke();
        ctx.setLineDash([]);
        // 頭目身上爆金光提示可格擋
        glow(b.x, b.y - 130, 190 + 80 * prog, '#ffd24c', .65 * pulse);
        drawText(ctx, u.pass === 1 ? '▲ 跳起 / 金光格擋' : '▼ 蹲下 / 金光格擋', clamp(P().x, 260, 1640), ym + 8, { z: 22, w: 900, col: '#fff2b0', align: 'center', line: 5 });
      } else {
        // 高速橫掃殘影光帶
        const g = ctx.createLinearGradient(0, y0, 0, y1);
        g.addColorStop(0, 'rgba(255,210,80,.15)');
        g.addColorStop(.5, 'rgba(255,245,190,.88)');
        g.addColorStop(1, 'rgba(255,70,90,.25)');
        ctx.fillStyle = g;
        ctx.fillRect(0, y0, 1900, y1 - y0);
        glow(b.x, ym, 220, '#ffd66b', .85);
      }
      ctx.restore();
      return;
    }

    if (u.k === 'shield') {
      ctx.save();
      const cy = b.y - b.h * .52;
      if (u.st === 'wind') {
        // 頭目周圍紫色詠唱結界＋縮小的倒數引爆圈
        const rr = 140 + 360 * (1 - prog);
        ctx.strokeStyle = `rgba(255, 70, 160, ${.45 + .45 * pulse})`;
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(b.x, cy, rr, 0, 7); ctx.stroke();
        glow(b.x, cy, 165, '#c842ff', .55 + .25 * prog);
        ctx.strokeStyle = '#e7b5ff';
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(b.x, cy, 118, 0, 7); ctx.stroke();
        // 護盾血條＋倒數時間
        const bw = 220, bx0 = b.x - bw / 2, by0 = b.y - b.h - 56;
        ctx.fillStyle = '#12041ae0'; ctx.fillRect(bx0 - 3, by0 - 3, bw + 6, 18);
        ctx.fillStyle = '#d46bff'; ctx.fillRect(bx0, by0, bw * clamp(u.sh / u.shMax, 0, 1), 12);
        drawText(ctx, `破盾中斷 ${u.t.toFixed(1)}s`, b.x, by0 - 10, { z: 20, w: 900, col: '#f5d2ff', align: 'center', line: 4 });
      } else {
        const a = clamp(u.t / u.T * 1.3, 0, 1);
        ctx.fillStyle = `rgba(220, 30, 120, ${a * .55})`;
        ctx.fillRect(0, 0, 1900, 720);
      }
      ctx.restore();
      return;
    }

    if (u.k === 'nova') {
      ctx.save();
      const cy = b.y - 90;
      if (u.st === 'wind') {
        // 地面與半空清楚標出半徑 420px 致命震爆圈（內圈隨進度填滿！）
        ctx.fillStyle = `rgba(215, 20, 68, ${.14 + .22 * prog})`;
        ctx.beginPath(); ctx.arc(b.x, cy, u.r, 0, 7); ctx.fill();
        ctx.fillStyle = `rgba(255, 50, 95, ${.24 + .22 * pulse})`;
        ctx.beginPath(); ctx.arc(b.x, cy, u.r * prog, 0, 7); ctx.fill();
        ctx.strokeStyle = '#ff5478';
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(b.x, cy, u.r, 0, 7); ctx.stroke();
        drawText(ctx, '快退開！', b.x, b.y - b.h - 24, { z: 24, w: 900, col: '#ff9cb0', align: 'center', line: 5 });
      } else {
        const a = clamp(u.t / u.T * 1.4, 0, 1);
        ctx.fillStyle = `rgba(255, 70, 110, ${a * .65})`;
        ctx.beginPath(); ctx.arc(b.x, cy, u.r * (1 + .15 * (1 - a)), 0, 7); ctx.fill();
      }
      ctx.restore();
    }
  }

  // 螢幕座標暗角（大招蓄力時營造壓迫氣氛）
  function drawHud(b, VW, VH) {
    if (!b || !b.ult || b.dead) return;
    const u = b.ult, prog = clamp(1 - u.t / u.T, 0, 1);
    ctx.save();
    const g = ctx.createRadialGradient(VW / 2, VH / 2, VH * .32, VW / 2, VH / 2, VW * .72);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, u.k === 'sweep2' ? `rgba(120, 62, 0, ${.28 + .25 * prog})` : `rgba(110, 0, 32, ${.34 + .28 * prog})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VW, VH);
    ctx.restore();
  }

  return { onHit, step, drawWorld, drawHud, start };
}
