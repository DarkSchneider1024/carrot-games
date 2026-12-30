// 劇情迴廊的章節順序、打王回顧的名單
export const MORE = { c5_m: '空白的那一頁', w5_m: '圍巾', w2_m: '十二副碗筷', w6_m: '擋路的狼', w3_m: '點名', s1_m: '空墳', s5_m: '放學後', s2_m: '最後一句歌詞', s6_m: '等一句話', s3_m: '如果我騙了妳', g1_m: '價目表', g5_m: '學生證', g6_m: '另一面的人', g3_m: '玻璃碎片', t1_m: '小妹妹', t5_m: '兩個聲音', t2_m: '塗黑的人', t6_m: '名字', t3_m: '沒有風的地方', d1_m: '合腳嗎', d5_m: '關著的窗', d2_m: '蓋起來的記憶', d6_m: '最舊的那朵花', d3_m: '請幫我轉達', q2: '催促', q3: '城外的人影', throne: '惡魔騎士現身', throne_end: '騎士留下的話', w4: '獵人首領', dire: '血月巨狼', w4_end: '月之牙', s4: '骷髏王', king2: '骨刺骷髏王', s4_end: '國王的晚安', g4: '長老哥布林', golem: '黃金寶庫巨像', g4_end: '月之光', t4: '守橋巨魔', colossus: '熔岩巨魔', t4_end: '沒說完的畫', q: '圍城之夜', q_end: '她是誰', d4: '血月惡魔', demon2: '第二型態', demon3: '第三型態', fuse: '融合', front: '正面對決', dragon: '血月魔龍', n3_end: '龍翻了個身', d4_end: '新的月之女王' };
// v: 開頭的是動畫，其他是劇本代號，照遊戲裡出現的順序
export const ACTS = [
  { n: '序章　學院廣場', bg: 'bg_plaza', mu: 'stage', l: ['v:opening', 'plaza', 'c5', 'c5_m', 'throne', 'v:finisher', 'throne_end'] },
  { n: '第一章　黑森林', bg: 'bg_w1', mu: 'forest', l: ['w1', 'w5', 'w5_m', 'w7', 'w2', 'w2_m', 'w6', 'w6_m', 'w8', 'w8_pan', 'w8_pan2', 'w3', 'w3_m', 'w4', 'dire', 'w4_end'] },
  { n: '第二章　不眠墓園', bg: 'bg_s1', mu: 'crypt', l: ['s1', 's1_m', 's5', 's5_m', 's8', 's2', 's2_m', 's6', 's6_m', 's7', 's3', 's3_m', 's4', 'king2', 's4_end'] },
  { n: '第三章　吃月亮的礦坑', bg: 'bg_g1', mu: 'mine', l: ['g1', 'g1_m', 'g5', 'g5_m', 'g7', 'g2', 'g6', 'g6_m', 'g8', 'g3', 'g3_m', 'g4', 'golem', 'g4_end'] },
  { n: '第四章　斷橋要塞', bg: 'bg_t1', mu: 'fort', l: ['t1', 't1_m', 't5', 't5_m', 't7', 't2', 't2_m', 't6', 't6_m', 't8', 't3', 't3_m', 't4', 'colossus', 't4_end'] },
  { n: '第五章　圍城之夜', bg: 'bg_q', mu: 'siege', l: ['q', 'q2', 'q3', 'q_end'] },
  { n: '終章　血月深淵', bg: 'bg_d1', mu: 'abyss', l: ['d1', 'd1_m', 'd5', 'd5_m', 'd8', 'd2', 'd2_m', 'd6', 'd6_m', 'd9', 'd3', 'd3_m', 'd4', 'demon2', 'demon3'] },
  { n: '結局　月之女王', v: 'ending', bg: 'cg_queen', mu: 'ending', l: ['d4_end', 'v:ending'] },
  { n: '二周目　金色的月亮', bg: 'bg_n1', mu: 'demon3', l: ['n1', 'fuse', 'front', 'dragon', 'n3_end'] },
];
export const BG = { dire: 'bg_w4', king2: 'bg_s4', colossus: 'bg_t4', golem: 'bg_g4', demon2: 'bg_d4', demon3: 'bg_d4', fuse: 'bg_d7', dragon: 'bg_d7', front: 'bg_n2', q_end: 'bg_plaza', q2: 'bg_q', q3: 'bg_q' };
export const CG = { d4_end: 'cg_queen', c5_m: 'cg_book', w4_end: 'cg_wolves', g4_end: 'cg_shatter', d2_m: 'cg_twin', plaza: 'cg_red' };
export const BOSSES = [
  { id: 'throne', n: '深淵惡魔騎士', ch: 0, room: 'throne' },
  { id: 'w4', n: '獵人首領', ch: 1, room: 'w4' }, { id: 'dire', n: '血月巨狼', ch: 1, room: 'w4', f: { dire: 1 } },
  { id: 's4', n: '骷髏王', ch: 2, room: 's4' }, { id: 'king2', n: '骨刺骷髏王', ch: 2, room: 's4', f: { king2: 1 } },
  { id: 'g4', n: '長老哥布林', ch: 3, room: 'g4' }, { id: 'golem', n: '黃金寶庫巨像', ch: 3, room: 'g4', f: { golem: 1 } },
  { id: 't4', n: '守橋巨魔王', ch: 4, room: 't4' }, { id: 'colossus', n: '熔岩石橋巨魔', ch: 4, room: 't4', f: { colossus: 1 } },
  { id: 'q', n: '血月攻城獸', ch: 5, q: 1 },
  { id: 'd4', n: '血月伯爵', ch: 6, room: 'd4' }, { id: 'demon2', n: '血翼魔', ch: 6, room: 'd4', f: { form: 2 } }, { id: 'demon3', n: '赤月真身', ch: 6, room: 'd4', f: { form: 3 } },
  { id: 'n1', n: '金月龍', ch: 7, room: 'n1' }, { id: 'd7', n: '血月魔龍　龍尾', ch: 7, room: 'd7', f: { form: 3 } }, { id: 'n2', n: '血月魔龍　正面對決', ch: 7, fr: 1 }, { id: 'n3', n: '血月魔龍　合體', ch: 7, room: 'n3', f: { form: 4 } },
];
