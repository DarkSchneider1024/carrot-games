// 第一部：惡魔來襲的廣場
export const PART = {
  n: 1, key: 'hong-plaza', ver: 'V7.9', name: '惡魔來襲的廣場', line: '紅月升起的那一夜，鐘聲停了。', first: 'plaza', titleMusic: 'stage', endBg: 'cg_queen',
  opening: 'opening', pk: 1, movies: 1, crew: 0, sea: 0, sun: 0, status: 0,      // 這一部有哪些系統
  out: ['kungfu', 'feather', 'bloodmoon', 'dragon', 'bone'], heroes: (p, ng, got = []) => ['hong', ...['bone', 'feather', 'kungfu'].filter(k => got.includes(k)), ...(p >= ng || got.includes('bloodmoon') ? ['bloodmoon'] : [])],
  prev: [], tally: null, fall: 15, quick: 1, relic: ch => ch > 0, pan0: ch => ch > 1 ? 1 : 0, yoru: () => false,
  pan: { fight: ['w3', 's6', 'g6', 't6', 'd6'], ride: '黑豹來了！', how: '牠會一起撲上去', has: G => !!G.flags.pan || G.ch > 1 },
  acts: p => p > 7 ? 9 : p > 6 ? 8 : p, th: { c: { ray: '#ff8a90', fog: '#90506a', par: 'dust', col: '#ffc0a0', fg: 'iron' } },
  end: { h: '月之女王', t: '天亮了。鐘聲重新響起，鴿子回到廣場。', video: 'ending', gal: 7 }, end2: { h: '金色的月亮', t: '金月龍回到月亮背面，繼續睡了。', gal: 8 },
};
