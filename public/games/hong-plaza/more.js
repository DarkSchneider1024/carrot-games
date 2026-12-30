// 加長關卡：每章多兩個長房間（用一段一段的地形接起來）、鎖門連戰、原有房間補怪
// 每一區四種定位的怪輪流上場：far 遠距離、mid 中距離、tank 近距離肉盾、fast 近距離速度型、dash 衝刺
const ROLE = {
  w: { far: 'wxb', order: ['wolf', 'whx', 'wcl', 'wxb', 'wtk', 'wcl'], air: ['bat'] }, s: { far: 'arch', order: ['bsw', 'arch', 'axe', 'bone', 'horse', 'bsw'], air: ['bird', 'wraith', 'bird'] },
  g: { far: 'gmage', order: ['gred', 'gmage', 'grider', 'gob', 'giant', 'gobb'], air: ['bat'] }, t: { far: 'gxb', order: ['soldier', 'gxb', 'asn', 'tank', 'grider', 'gred'], air: ['bat'] },
  c: { far: 'arch', order: ['soldier', 'bone', 'soldier', 'bsw', 'arch', 'gred'], air: ['bat', 'bat', 'wraith'] }, d: { far: 'gmage', order: ['asn', 'axe', 'gmage', 'horse', 'bsw', 'giant', 'wxb'], air: ['wraith', 'bird', 'bat'] } };
const BIG = new Set(['horse', 'grider', 'giant', 'tank', 'axe', 'wtk']), RNG = new Set(['bone', 'whx', 'gobb', 'arch', 'wxb', 'gmage', 'gxb']), LIGHT = { w: 'wcl', s: 'bsw', g: 'gred', t: 'asn', c: 'bsw', d: 'asn' };
function mix(D, z) {
  const q = ROLE[z]; let n = 0, m = 0; const next = wide => { let k = q.order[n++ % q.order.length]; if (BIG.has(k) && !wide) k = LIGHT[z]; return k; }, air = () => q.air[m++ % q.air.length];
  const fl = D.h > 1000 ? [] : D.S.filter(s => s[1] === 600).sort((a, b) => a[0] - b[0]);
  const pits = []; for (let i = 1; i < fl.length; i++) { const L = fl[i - 1][0] + fl[i - 1][2], Q = fl[i][0]; if (Q - L >= 100) pits.push([L, Q]); }
  const onPitEdge = x => pits.some(([L, Q]) => (x > Q - 40 && x < Q + 270) || (x > L - 180 && x < L + 40));
  D.foes = D.foes.map(f => { if (f[3]) return f; if (f[0] === 'bat' || f[0] === 'wraith') return [air(), ...f.slice(1)]; const s = D.S.find(s => s[1] === f[2] && f[1] > s[0] && f[1] < s[0] + s[2]); let k = s ? next(s[2] >= 430) : q.far; if (RNG.has(k) && onPitEdge(f[1])) k = LIGHT[z]; return [k, f[1], f[2]]; });
  // 每個坑對岸 500 px 內最多留 1 隻怪，且 260 px 內不放遠程／投擲怪
  for (const [, Q] of pits) {
    let seen = 0; const keep = [];
    for (const f of D.foes) {
      if (f[3] || f[1] <= Q - 20 || f[1] >= Q + 500) { keep.push(f); continue; }
      const fls = D.S.find(s => !s[4] && s[1] === 600 && s[0] === Q);
      if (seen >= 1) {
        const nx = fls && Q + 540 < fls[0] + fls[2] - 80 ? Q + 540 : 0;
        if (nx && !keep.some(o => Math.abs(o[1] - nx) < 120 && Math.abs(o[2] - f[2]) < 60)) keep.push([f[0], nx, f[2]]);
        continue;
      }
      seen++;
      if (RNG.has(f[0]) && f[1] < Q + 270) {
        const nx = fls && Q + 290 < fls[0] + fls[2] - 70 ? Q + 290 : 0;
        keep.push([nx ? f[0] : LIGHT[z], nx || f[1], f[2]]);
      } else keep.push(f);
    }
    D.foes = keep;
  }
  for (const a of D.amb || []) a.waves = a.waves.map(w => { let big = 0; return w.map(k => { if (k === 'bat' || k === 'wraith') return air(); let o = next(big < 1); if (BIG.has(o)) big++; return o; }); });
}
const MOB = { w: { a: 'wolf', b: 'soldier', air: 'bat', top: 'wolf', big: 'wolf' }, s: { a: 'bone', b: 'bone', air: 'wraith', top: 'bone', big: 'soldier' }, g: { a: 'gob', b: 'gob', air: 'bat', top: 'gobb', big: 'brute' }, t: { a: 'soldier', b: 'gob', air: 'bat', top: 'gobb', big: 'brute' }, c: { a: 'soldier', b: 'soldier', air: 'bat', top: 'soldier', big: 'soldier' }, d: { a: 'bone', b: 'wolf', air: 'wraith', top: 'gobb', big: 'brute' } };
const Y = 600;
// 每段回傳 { w, S, P, haz, items, foes, amb, route }，x 都從 0 起算；出入口一律在地面
const SEG = {
  flat: m => ({ w: 1150, S: [[0, Y, 1150, 200]], P: [[260, 470, 240], [720, 460, 230]], items: [['candle', 380, 470], ['candle', 840, 460, 'energy']], foes: [[m.a, 420, Y], [m.b, 640, Y], [m.top, 820, 460], [m.a, 960, Y], [m.air, 700, 250]] }),
  pits: m => ({ w: 1300, S: [[0, Y, 400, 200], [560, Y, 330, 200], [1050, Y, 250, 200]], P: [[400, 475, 170], [880, 475, 180]], items: [['candle', 480, 475, 'heart']], foes: [[m.a, 240, Y], [m.air, 480, 260], [m.a, 740, Y], [m.air, 970, 250]] }),
  step: m => ({ w: 1300, S: [[0, Y, 1300, 200], [330, 500, 200, 100], [530, 400, 220, 200], [750, 500, 200, 100]], P: [[870, 370, 200]], items: [['candle', 640, 400, 'heart'], ['candle', 970, 370, 'energy']], foes: [[m.a, 230, Y], [m.b, 420, 500], [m.top, 640, 400], [m.a, 850, 500], [m.a, 1090, Y], [m.b, 1190, Y], [m.air, 760, 200]] }),
  trap: (m, z) => ({ w: 1250, S: [[0, Y, 1250, 200]], P: [[230, 470, 220], [540, 390, 210], [850, 470, 220]], items: [['candle', 645, 390, 'heart']], haz: z === 'g' || z === 't' || z === 'd' ? [['fire', 340, Y, 200, 2.6, 0], ['fire', 960, Y, 200, 2.6, 1.3], ['spike', 610, Y, 100]] : [['spike', 300, Y, 90], ['fall', 560, 0], ['fall', 760, 0], ['spike', 920, Y, 90]], foes: [[m.a, 200, Y], [m.b, 480, Y], [m.air, 640, 230], [m.a, 800, Y], [m.a, 1120, Y]] }),
  bridge: m => ({ w: 1200, S: [[0, Y, 260, 200], [940, Y, 260, 200]], P: [[320, 560, 150, 0, 0, 0, 'c'], [530, 520, 150], [740, 560, 150, 0, 0, 0, 'c']], items: [['candle', 605, 520, 'heart']], foes: [[m.a, 140, Y], [m.air, 430, 260], [m.air, 760, 250], [m.a, 1130, Y]], route: 1 }),
  tower: m => ({ w: 1250, S: [[0, Y, 1250, 200], [420, 480, 380, 120]], P: [[180, 470, 190], [500, 350, 220], [860, 450, 210]], items: [['candle', 610, 350, 'heart'], ['candle', 960, 450]], foes: [[m.a, 280, Y], [m.top, 610, 350], [m.a, 520, 480], [m.b, 720, 480], [m.a, 930, Y], [m.b, 1080, Y], [m.air, 300, 230]] }),
  // ── 節奏關（機關在 engine/beat.js）：每一種只用在一間房，不重複 ──
  // 壓下來的天花板：一塊一塊過 → 兩塊輪流 → 一路跟著波浪跑
  crush1: () => ({ w: 1500, S: [[0, Y, 1500, 200]], P: [], haz: [['press', 260, Y, 250, 4, 0], ['press', 680, Y, 270, 4, 2], ['press', 1100, Y, 280, 3.6, 1]], items: [['candle', 610, Y, 'heart']], foes: [] }),
  crush2: m => ({ w: 1800, S: [[0, Y, 1800, 200]], P: [], haz: [['press', 260, Y, 230, 3.6, 0], ['press', 490, Y, 230, 3.6, 3], ['press', 840, Y, 230, 3.4, 0], ['press', 1070, Y, 230, 3.4, 2.8], ['press', 1420, Y, 200, 3, 0]], items: [['candle', 775, Y, 'energy'], ['candle', 1355, Y, 'heart']], foes: [[m.a, 960, Y]] }),
  crush3: () => ({ w: 2100, S: [[0, Y, 2100, 200]], P: [], haz: [0, 1, 2, 3, 4, 5].map(i => ['press', 260 + i * 260, Y, 260, 5.4, -i * .95]), items: [['candle', 1950, Y, 'heart'], ['candle', 1890, Y, 'energy']], foes: [] }),
  // 大橋上的巨斧鐘擺：被打到會飛下橋
  axe1: () => ({ w: 1700, S: [[0, Y, 520, 200], [760, Y, 380, 200], [1400, Y, 300, 200]], P: [[550, 596, 180], [1170, 596, 200]], haz: [['swing', 380, -124, 560, 4.2, 0], ['swing', 950, -124, 560, 3.8, .8]], items: [['candle', 1100, Y, 'heart']], foes: [] }),
  axe2: m => ({ w: 2100, S: [[0, Y, 260, 200], [1840, Y, 260, 200]], P: [[290, 592, 200], [550, 566, 190], [800, 592, 200], [1060, 566, 190], [1310, 592, 200], [1570, 592, 230]], haz: [['swing', 390, -128, 560, 4.2, 0], ['swing', 900, -128, 560, 4, .9], ['swing', 1410, -128, 560, 3.8, 1.8]], items: [['candle', 960, 592, 'heart'], ['candle', 1690, 592, 'energy']], foes: [] }),
  // 會睜眼的畫像：眼睛張開時不能動。第二段的石板站久了會塌，要算好停在哪裡
  eye1: () => ({ w: 1700, S: [[0, Y, 1700, 200]], P: [], haz: [['eye', 240, Y, 1290]], items: [['candle', 860, Y, 'heart']], foes: [] }),
  eye2: () => ({ w: 2000, S: [[0, Y, 420, 200], [800, Y, 260, 200], [1420, Y, 580, 200]], P: [[440, 560, 160, 0, 0, 0, 'c'], [630, 520, 150], [1090, 550, 150, 0, 0, 0, 'c'], [1260, 520, 140]], haz: [['eye', 200, Y, 1600]], items: [['candle', 930, Y, 'heart'], ['candle', 1330, 520, 'energy']], foes: [] }),
  // 滴答平台：紅的和藍的輪流出現，跟著拍子跳
  tick1: () => ({ w: 1500, S: [[0, Y, 260, 200], [1240, Y, 260, 200]], P: [[290, 560, 170, 0, 0, 3.2, 'b0'], [490, 530, 170, 0, 0, 3.2, 'b1'], [680, 560, 150], [860, 530, 170, 0, 0, 3.2, 'b0'], [1050, 560, 170, 0, 0, 3.2, 'b1']], haz: [], items: [['candle', 755, 560, 'heart']], foes: [] }),
  tick2: () => ({ w: 1900, S: [[0, Y, 240, 200], [1660, Y, 240, 200]], P: [[270, 540, 160, 0, 0, 3.2, 'b0'], [460, 470, 160, 0, 0, 3.2, 'b1'], [650, 400, 160, 0, 0, 3.2, 'b0'], [850, 340, 180], [1060, 400, 160, 0, 0, 3.2, 'b1'], [1250, 470, 160, 0, 0, 3.2, 'b0'], [1440, 540, 170, 0, 0, 3.2, 'b1']], haz: [], items: [['candle', 940, 340, 'heart'], ['candle', 905, 340, 'energy']], foes: [] }),
  // 一路塌的街：沒有可以停下來的地方
  fall1: m => ({ w: 1700, S: [[0, Y, 240, 200], [1460, Y, 240, 200]], P: [0, 1, 2, 3, 4, 5].map(i => [250 + i * 202, Y - [0, 0, 40, 40, 0, 0][i], 190, 0, 0, 0, 'c']), items: [['candle', 1540, Y, 'heart']], foes: [[m.air, 850, 260]] }),
  fall2: m => ({ w: 1900, S: [[0, Y, 220, 200], [1660, Y, 240, 200]], P: [[230, 570, 180], [450, 530, 170], [670, 480, 170], [900, 540, 170], [1100, 580, 180], [1300, 530, 160], [1490, 580, 160]].map(p => [...p, 0, 0, 0, 'c']), items: [['candle', 755, 480, 'energy']], foes: [[m.air, 1000, 240]] }),
  // 第一章 提燈小徑：林間濃霧，踢亮掛燈能驅散濃霧並嚇退靠近的狼
  lantern: m => ({ w: 1550, S: [[0, Y, 1550, 200]], P: [[430, 465, 220], [960, 445, 230]], haz: [['lamp', 310, Y], ['lamp', 790, Y], ['lamp', 1270, Y]], items: [['candle', 540, 465, 'heart'], ['candle', 1075, 445, 'energy']], foes: [[m.a, 540, Y], [m.air, 690, 250], [m.b, 1020, Y], [m.a, 1410, Y]] }),
  // 第二章 推棺石室：踢一下滑輪石棺往前滑，可以墊腳跳上高台或蓋住冷焰噴口
  coffin: m => ({ w: 1600, S: [[0, Y, 1600, 200]], P: [[530, 355, 220], [1160, 445, 220]], haz: [['coffin', 310, Y, 120, 92, -110, 960], ['fire', 840, Y, 200, 2.6, 0], ['fire', 1100, Y, 200, 2.6, 1.3]], items: [['candle', 640, 355, 'heart'], ['candle', 1270, 445, 'energy']], foes: [[m.a, 660, Y], [m.air, 760, 240], [m.b, 1340, Y]] }),
  arena: (m, z, n) => ({ w: 1500, S: [[0, Y, 1500, 200]], P: [[330, 460, 230], [940, 460, 230]], items: [['save', 110, Y], ['candle', 440, 460, 'heart'], ['candle', 1050, 460, 'heart']], foes: [], amb: { x: 200, w: 1150, waves: n ? [[m.a, m.a, m.air], [m.b, m.a, m.b, m.air], [m.big, m.a, m.b, m.a]] : [[m.a, m.a], [m.b, m.air, m.a], z === 'w' || z === 's' ? [m.a, m.b, m.air] : [m.a, m.b, m.a, m.air]] } }),
};
function build(z, list, o) {
  const R = { h: 720, mid: z, seal: 0, S: [], P: [], haz: [], deco: [], items: [['save', 240, Y]], foes: [], say: [], amb: [], route: [], ...o }; let x = 0, n = 0, c = 0; const put = s => { x += s; };
  R.S.push([0, Y, 460, 200]); put(460);
  for (const k of list) { const s = SEG[k](MOB[z], z, n > 0); const mv = a => (a || []).map(([p, ...r]) => [p + x, ...r]), it = a => (a || []).map(([p, q, ...r]) => [p, q + x, ...r]);
    const at = R.P.length; R.S.push(...mv(s.S)); R.P.push(...mv(s.P)); R.haz.push(...it(s.haz)); R.items.push(...it(s.items)); R.foes.push(...it(s.foes)); if (s.route) R.route.push([x + 200, Y], ...s.P.map((_, i) => ['p', at + i]), [x + 1000, Y]);
    if (++c % 2 === 0 || s.amb) R.items.push(['save', x + s.w - 40, Y]);
    if (s.amb) { R.amb.push({ ...s.amb, x: s.amb.x + x }); n++; } put(s.w); }
  R.S.push([x, Y, 460, 200]); R.items.push(['save', x + 130, Y]); R.w = x + 460;
  // 相鄰的地面併成一塊，接縫才不會露出來
  const fl = R.S.filter(s => s[1] === Y).sort((a, b) => a[0] - b[0]), out = []; for (const s of fl) { const l = out[out.length - 1]; if (l && Math.abs(l[0] + l[2] - s[0]) < 1) l[2] += s[2]; else out.push([...s]); }
  R.S = [...out, ...R.S.filter(s => s[1] !== Y)]; R.route.push([R.w - 20, Y]); return R;
}
const NEW = [
  ['w1', 'w5', 'w', ['pits', 'step', 'flat'], { give: [['storm', 420]], name: '獵人小徑', sub: '路標全都指向同一個方向', bg: 'bg_w5', tone: '#0d0d1c', led: 0, music: 'forest', petal: .25 }],
  ['w2', 'w6', 'w', ['step', 'arena'], { open: 1, time: 60, name: '狼群的獵場', sub: '限時清怪：一分鐘內打完三波有獎勵', bg: 'bg_w6', tone: '#0c0f18', led: 0, music: 'forest', petal: .2 }],
  ['w5', 'w7', 'w', ['flat', 'bridge', 'step', 'pits'], { open: 1, chase: { from: 520, v: 178 }, thin: 3, name: '狼嚎谷', sub: '追逐：不要被狼群追上', bg: 'bg_w7', tone: '#1a0812', led: 0, music: 'forest', petal: .5 }],
  ['w6', 'w8', 'w', ['lantern', 'lantern', 'flat'], { open: 1, fog: 1, name: '提燈小徑', sub: '濃霧裡的路燈熄了。踢亮它，光會幫妳開路', say: [[260, '前面的霧很濃。踢一下路邊的燈，把光點起來'], [1850, '點亮的燈會驅散濃霧，也會嚇退靠近的狼']], bg: 'bg_w8', tone: '#081016', led: 0, music: 'forest', petal: .12 }],
  ['s1', 's5', 's', ['tower', 'pits', 'flat'], { name: '無名者的墓道', sub: '沒有名字的人，也有人記得', bg: 'bg_s5', tone: '#0a1216', led: 1, music: 'crypt', petal: .15 }],
  ['s5', 's8', 's', ['coffin', 'coffin', 'tower'], { open: 1, name: '推棺石室', sub: '踢一下石棺會沿石槽滑動，可以墊腳，也能蓋住火焰', say: [[260, '這座石棺底下有滑輪。踢一腳讓它滑過去'], [1150, '把石棺踢到噴火口上面，火就會被蓋住']], bg: 'bg_s8', tone: '#0a1218', led: 1, music: 'crypt', petal: .1 }],
  ['s2', 's6', 's', ['step', 'arena'], { open: 1, time: 70, name: '骨燈長廊', sub: '限時清怪：在時間內打完三波有獎勵', bg: 'bg_s6', tone: '#0a1418', led: 1, music: 'crypt', petal: .1 }],
  ['s6', 's7', 's', ['flat', 'step', 'pits', 'bridge'], { open: 1, chase: { k: 'horse', from: 520, v: 182, say: ['送葬的馬隊衝過來了', '往前跑，別停下來', '甩掉馬隊了', '馬蹄聲慢慢走遠了'] }, thin: 3, name: '送葬大道', sub: '追逐：不要被馬隊追上', bg: 'bg_s7', tone: '#0a1218', led: 1, music: 'crypt', petal: .3 }],
  ['g1', 'g5', 'g', ['flat', 'step', 'pits'], { name: '地底的黑市', sub: '什麼都賣，什麼都不保證', bg: 'bg_g5', tone: '#120f0a', led: 2, music: 'mine', petal: 0 }],
  ['g5', 'g7', 'g', ['step', 'bridge', 'flat', 'pits'], { open: 1, chase: { k: 'grider', from: 520, v: 186, say: ['討債的騎兵追上來了', '往前跑，別停下來', '甩掉騎兵了', '他們在後面吵著誰要負責'] }, thin: 3, name: '崩塌的坑道', sub: '追逐：不要被哥布林騎兵追上', bg: 'bg_g7', tone: '#14100a', led: 2, music: 'mine', petal: 0 }],
  ['g2', 'g6', 'g', ['pits', 'arena'], { open: 1, time: 75, name: '月光礦脈', sub: '限時清怪：在時間內打完三波有獎勵', bg: 'bg_g6', tone: '#0b120c', led: 2, music: 'mine', petal: 0 }],
  ['g6', 'g8', 'g', ['tower', 'trap', 'bridge'], { open: 1, name: '老舊的機關工坊', sub: '機關：看準時機再過去', bg: 'bg_g8', tone: '#140f08', led: 2, music: 'mine', petal: 0 }],
  ['t1', 't5', 't', ['step', 'flat', 'tower'], { name: '燃燒的營地', sub: '守軍一百年前就走了', bg: 'bg_t5', tone: '#160f0c', led: 3, music: 'fort', petal: .1 }],
  ['t5', 't7', 't', ['crush1', 'crush2', 'tower', 'crush3'], { open: 1, name: '守軍的機關庭', sub: '天花板會壓下來。聽三聲，等它升起來再過', say: [[300, '天花板在動。站在兩塊中間的空格最安全'], [4700, '跟在它後面跑，不要停']], bg: 'bg_t7', tone: '#160f0c', led: 3, music: 'fort', petal: .1 }],
  ['t2', 't6', 't', ['eye1', 'eye2', 'arena'], { open: 1, name: '巨人的畫廊', sub: '畫像睜開眼睛的時候，不要動', bg: 'bg_t6', tone: '#160f0c', led: 3, music: 'fort', petal: .1 }],
  ['t6', 't8', 't', ['axe1', 'step', 'axe2'], { open: 1, name: '崩落的大橋', sub: '巨斧掃過橋面。蹲下讓它過去，或是衝刺穿過', bg: 'bg_t8', tone: '#160f10', led: 3, music: 'fort', petal: .2 }],
  ['plaza', 'c5', 'c', ['step', 'pits', 'arena', 'tower'], { name: '赤紅圖書館', sub: '每一本書，都停在同一頁', bg: 'bg_c5', tone: '#17070d', led: 1, music: 'stage', petal: .4 }],
  ['d1', 'd5', 'd', ['bridge', 'flat', 'tower'], { name: '倒懸之城', sub: '天空在腳下，地面在頭上', bg: 'bg_d5', tone: '#16040a', led: 1, music: 'abyss', petal: .8 }],
  ['d5', 'd8', 'd', ['fall1', 'fall2', 'fall1'], { open: 1, chase: { k: 'asn', from: 520, v: 192, say: ['影子追上來了', '往前跑，別停下來', '甩掉影子了', '它們退回窗戶後面去了'] }, thin: 3, name: '關著窗的街', sub: '石板一踩就塌，後面還有影子', bg: 'bg_d8', tone: '#16040a', led: 1, music: 'abyss', petal: .8 }],
  ['d2', 'd6', 'd', ['bridge', 'arena'], { open: 1, time: 90, name: '血月花園', sub: '限時清怪：在時間內打完三波有獎勵', bg: 'bg_d6', tone: '#16040a', led: 1, music: 'abyss', petal: 1.4 }],
  ['d6', 'd9', 'd', ['tick1', 'flat', 'tick2'], { open: 1, name: '停住的鐘室', sub: '石板跟著滴答聲出現。數三下再跳', bg: 'bg_d9', tone: '#16040a', led: 1, music: 'abyss', petal: .5 }],
];
const BACKUP = { s7: 'bg_s5', s8: 'bg_s6', g7: 'bg_g1', g8: 'bg_g5', t7: 'bg_t5', t8: 'bg_t1', d8: 'bg_d5', d9: 'bg_d2', w7: 'bg_w4', w8: 'bg_w5', w5: 'bg_w1', w6: 'bg_w3', s5: 'bg_s1', s6: 'bg_s3', g5: 'bg_g1', g6: 'bg_g3', t5: 'bg_t1', t6: 'bg_t2', c5: 'bg_hall', d5: 'bg_d1', d6: 'bg_d2' };
// 補怪：在夠寬的地面上，避開機關、門、既有的怪與進場處
function crowd(D, z) {
  const m = MOB[z], add = []; let n = 0;
  for (const s of D.S) { if (s[2] < 480 || s[3] > 300) continue; for (let x = s[0] + (s[0] < 50 && D.h < 800 ? 640 : 190); x < s[0] + s[2] - 150; x += 90) {
    if ([...D.foes, ...add].some(f => Math.abs(f[1] - x) < 210 && Math.abs(f[2] - s[1]) < 60)) continue; if ((D.haz || []).some(h => Math.abs(h[1] + (h[0] === 'spike' ? h[3] / 2 : 0) - x) < 150)) continue;
    if (D.doors.some(d => Math.abs(d.x - x) < 430 && Math.abs(d.y - s[1]) < 170) || D.items.some(i => i[0] === 'save' && Math.abs(i[1] - x) < 130 && Math.abs(i[2] - s[1]) < 60)) continue; if (D.S.some(q => q !== s && x > q[0] - 90 && x < q[0] + q[2] + 90 && q[1] < s[1] && q[1] + q[3] > s[1] - 150)) continue;
    if (D.foes.some(f => /^(mini|m\d)$/.test(f[3] || '') && Math.abs(f[1] - x) < 560)) continue; add.push([n % 3 === 2 ? m.b : m.a, x, s[1]]); n++; } }
  D.foes = [...D.foes, ...add]; return add.length;
}
export function extend(ROOMS, CHAPTERS) {
  for (const c of CHAPTERS) for (const id of c.rooms || []) { const D = ROOMS[id]; if (!D.boss && id !== 'd3' && !D.hand) crowd(D, c.id); }
  for (const [after, id, z, segs, o] of NEW) { const A = ROOMS[after], d = A.doors[A.doors.length - 1], R = ROOMS[id] = build(z, segs, o); if (R.thin) R.foes = R.foes.filter((f, i) => i % R.thin === 0); if (R.time) for (const a of R.amb) a.time = R.time; if (R.chase) R.chase.to = R.w - 620; for (const [k, x] of R.give || []) R.items.push(['skill', x, Y, k]); R.doors = [{ x: R.w - 70, y: Y, to: d.to, at: d.at, dir: 1 }]; d.to = id; d.at = [120, Y]; const c = CHAPTERS.find(q => q.rooms?.includes(after)); c.rooms.splice(c.rooms.indexOf(after) + 1, 0, id); }
  for (const c of CHAPTERS) for (const id of c.rooms || []) if (!ROOMS[id].boss && !ROOMS[id].hand) mix(ROOMS[id], c.id);
  // 幫空蕩的森林(w*)／墓園(s*)平地房補上貼地前景裝飾（避開門、存檔點、機關與坑邊）
  const DECO = { w: ['leaf', 'lamp', 'leaf', 'pedestal'], s: ['lamp', 'arch', 'pedestal', 'lamp'] };
  for (const id in ROOMS) { const D = ROOMS[id]; if (D.boss || D.h > 1000 || D.deco?.length || !DECO[D.mid]) continue;
    const pool = DECO[D.mid]; let n = 0; D.deco = [];
    for (const s of D.S) { if (s[4] || s[1] !== Y || s[2] < 520) continue;
      for (let x = s[0] + 220; x < s[0] + s[2] - 200; x += 580) {
        if (D.doors.some(d => Math.abs(d.x - x) < 160) || D.items.some(i => Math.abs(i[1] - x) < 110 && Math.abs(i[2] - Y) < 50) || (D.haz || []).some(h => Math.abs(h[1] - x) < 130) || D.S.some(q => q !== s && x > q[0] - 60 && x < q[0] + q[2] + 60 && q[1] < Y)) continue;
        D.deco.push([pool[n++ % pool.length], Math.round(x)]);
      }
    }
  }
}
// 關主門前一定有音樂盒：補滿體力，倒下也從這裡再來
export function rest(ROOMS) { for (const id in ROOMS) for (const d of ROOMS[id].doors || []) if (ROOMS[d.to]?.boss && !ROOMS[id].items.some(i => i[0] === 'save' && Math.abs(i[1] - d.x) < 420 && Math.abs(i[2] - d.y) < 40)) ROOMS[id].items.push(['save', d.x - (d.dir || 1) * 190, d.y]);
  // 同一層的音樂盒不要擠在一起：700 以內只留靠出口的那個
  for (const id in ROOMS) { const A = ROOMS[id].items, sv = A.filter(i => i[0] === 'save'), out = sv.filter(a => sv.some(b => b !== a && Math.abs(a[2] - b[2]) < 60 && Math.abs(a[1] - b[1]) < 700 && b[1] > a[1])); if (out.length) ROOMS[id].items = A.filter(i => !out.includes(i)); }
}
export const backup = id => BACKUP[id];
// 鎖門連戰：走進場地中間就關門，一波一波打完才開
export function createAmbush({ G, spawn, banner, drop, Snd }) {
  const key = (R, i) => R.id + 'amb' + i;
  return {
    step(dt) {
      const R = G.room, P = G.P; if (!R.amb || !P || P.dead) return; const A = R.on;
      if (!A) { const i = R.amb.findIndex((a, j) => !G.flags[key(R, j)] && P.x > a.x + 230 && P.x < a.x + a.w - 120 && P.ground); if (i < 0) return; const a = R.amb[i]; /* 倒下再來時，從打到的那一波接著打 */ const w0 = Math.min(a.waves.length - 1, G.flags[key(R, i) + 'w'] || 0); R.on = { a, i, n: w0 - 1, t: .9, f: [] }; R.S.push([a.x, 280, 60, 320, 'bar:' + key(R, i)], [a.x + a.w - 60, 280, 60, 320, 'bar:' + key(R, i)]); Snd.fx('big'); G.shake = 14; G.foes = G.foes.filter(f => f.x < a.x - 40 || f.x > a.x + a.w + 40); banner('被包圍了', w0 ? `從第 ${w0 + 1} 波繼續，還有 ${a.waves.length - w0} 波` : `擋下 ${a.waves.length} 波攻擊，門才會打開`); return; }
      A.T = (A.T || 0) + (A.n >= 0 ? dt : 0); const a = A.a, lim = o => { o.x = Math.min(a.x + a.w - 96, Math.max(a.x + 96, o.x)); }; lim(P); A.f = A.f.filter(f => !f.dead && f.hp > 0); for (const f of A.f) if (f.gd || f.k === 'soldier' || f.k === 'bat') lim(f);
      if (A.f.length) return; if ((A.t -= dt) > 0) return; A.n++; A.t = .8;
      if (A.n >= a.waves.length) { G.flags[key(R, A.i)] = 1; R.S = R.S.filter(s => s[4] !== 'bar:' + key(R, A.i)); R.on = null; Snd.fx('bell'); if (a.time && A.T <= a.time) { if (G.run) G.run.bonus = 1; P.hp = Math.min(P.max, P.hp + 30); P.en = 100; banner('限時清怪達成', '體力 +30，能量補滿'); } else banner('突圍成功', '門打開了'); for (const x of [-60, 0, 60]) drop(P.x + x, P.y - 170, x ? 'heart' : 'energy'); return; }
      a.waves[A.n].forEach((k, j) => { const side = j % 2 ? 1 : -1, x = side < 0 ? a.x + 130 + j * 26 : a.x + a.w - 130 - j * 26, fly = k === 'bat' || k === 'wraith' || k === 'bird', f = spawn(k, x, fly ? 280 : Y); f.hx = a.x + a.w / 2 + side * 180; f.hunt = 1; f.wave = 1; G.foes.push(f); A.f.push(f); G.fx.push({ k: 'impact', x, y: fly ? 280 : 520, s: 260, t: 0, T: .45 }); }); Snd.fx('warn'); if (A.n && !G.flags[key(R, A.i) + 'w' + A.n]) drop(P.x, P.y - 170, 'heart'); if (A.n) { const k = key(R, A.i) + 'w'; G.flags[k] = A.n; G.flags[k + A.n] = 1; if (G.cp?.room === R.id) { G.cp.flags = { ...G.cp.flags, [k]: A.n, [k + A.n]: 1 }; G.keep?.(); } } if (A.n) banner(`第 ${A.n + 1} 波`, A.n === a.waves.length - 1 ? '最後一波了' : '還沒結束');
    },
  };
}
