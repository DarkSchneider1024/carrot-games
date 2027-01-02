// 紅的服裝系統：功夫紅（拳腳系）、羽毛禮服紅（法師系）、血月裝（二周目滑翔血月術）、龍裝（第二部龍威武鬥）、骨骸裝（第三部骸骨法杖）
import { flipOn, FLIP } from './moves.js?v=88';
import { addPose } from './pose.js?v=88';
export const DATA = {}, OUT = ['kungfu', 'feather', 'bloodmoon', 'dragon', 'bone'], KEYOF = { kungfu: 'kf', feather: 'fd', bloodmoon: 'bm', dragon: 'dg', bone: 'nc' };
export const HEROES = { hong: '原版紅', kungfu: '功夫紅', feather: '羽毛禮服紅', bloodmoon: '血月裝', dragon: '龍裝', bone: '骨骸裝' };
const KO_META = { bloodmoon: { w: 1222, h: 352, fy: 348, len: 1.22 }, dragon: { w: 1209, h: 398, fy: 394, len: 1.22 }, bone: { w: 1244, h: 310, fy: 306, len: 1.22 } };
export async function loadOutfits(load, V, list = OUT) {
  const use = OUT.filter(n => list.includes(n)), ps = [];
  for (const n of use) {
    const k = KEYOF[n];
    ps.push(fetch(`art/outfit/${k}.json${V}`).then(r => r.json()).then(d => { DATA[n] = d; }));
    for (const s of ['', '_head', '_shot']) ps.push(load(`o_${n}${s}`, `art/outfit/${k}${s}.webp${V}`));
    if (KO_META[n]) {
      addPose('ko_' + n, KO_META[n]);
      ps.push(load('key_' + n, `art/outfit/${k}_key.webp${V}`), load(`st_${n}_0`, `art/outfit/${k}_st.webp${V}`), load('ps_ko_' + n, `art/outfit/${k}_ko.webp${V}`));
    }
  }
  if (use.includes('feather')) ps.push(...[['sword', 'sword'], ['plume', 'feather']].map(([a, b]) => load('o_feather_' + a, `art/outfit/fd_${b}.webp${V}`)));
  if (use.includes('kungfu')) ps.push(load('o_kungfu_tiger', `art/outfit/kf_tiger.webp${V}`));
  if (use.includes('dragon')) ps.push(...['up', 'roar', 'dash'].map(s => load('o_dragon_' + s, `art/outfit/dform_${s}.webp${V}`)));
  await Promise.all(ps);
}

// 招式：an 動作、sp 播放速度、from 起點、len 長度、hit 判定時間、reach 距離、h 高度、dmg 傷害、shots 飛行道具
const B = (t, o) => ({ t, y: 100, v: 900, life: .42, d: 6, s: .34, ...o });
export const MOVES = {
  kungfu: {
    kick1: { an: 'punch', len: .36, sp: 1.1, hit: [.13, .22], reach: 112, h: [80, 150], dmg: 10 },
    kick2: { an: 'elbow', len: .38, sp: 1.15, hit: [.14, .24], reach: 116, h: [80, 160], dmg: 12 },
    kick3: { an: 'uppercut', len: .62, sp: 1.1, hit: [.19, .33], reach: 118, h: [40, 215], dmg: 20, launch: 1 },
    air: { an: 'air_kick', len: .38, hit: [.08, .27], reach: 122, h: [10, 130], dmg: 12 },
    dive: { an: 'dive_kick', len: 9, hit: [.1, 9], reach: 60, h: [-30, 90], dmg: 24 },
    storm: { an: 'palm_strike', len: .66, hit: [.24, .32], reach: 118, h: [40, 170], dmg: 8, shots: [B(.27, { k: 'fire', v: 720, life: 1.1, d: 9, s: .30 })] },
    mill: { an: 'flip_kick', len: 1.3, hit: [.14, 1.12], reach: 140, both: 1, multi: .17, h: [0, 215], dmg: 5 },
    hyaku: { an: 'rapid_punch', len: 1.7, hit: [.12, 1.7], reach: 128, h: [40, 175], dmg: 6, loop: [.12, .6] },
    hyakuEnd: { an: 'side_kick', len: .52, sp: 1.15, hit: [.15, .28], reach: 136, h: [30, 160], dmg: 16, launch: 1 },
    power: { an: 'side_kick', from: -.13, len: .86, hold: .26, hit: [.32, .46], reach: 178, h: [40, 170], dmg: 30, launch: 1 },
    check: { an: 'leg_check', len: .52, hit: [9, 9], reach: 0, h: [0, 0], dmg: 0 },
    sweep: { an: 'sweep', len: .46, hit: [.11, .25], reach: 128, h: [0, 62], dmg: 13 },
    // 百烈虎拳波（tiger.js）：seq＝[招式時間, 動作, 起點, 速度, 重複的區段]，前衝 → 連打 → 收拳聚氣 → 推掌
    ult: { an: 'ultimate', tiger: 1, len: 2.85, seq: [[0, 'ultimate', .02, .8], [.3, 'rapid_punch', .12, 2.1, [.12, .48]], [1.72, 'palm_strike', 0, .36], [2.12, 'palm_strike', .15, 1.1], [2.22, 'palm_strike', .26, .3], [2.6, 'palm_strike', .4, 1.3]], hit: [9, 9], reach: 0, h: [0, 0], dmg: 0, hits: Array.from({ length: 14 }, (_, i) => [.34 + i * .1, 1.3]), boom: 2.17, last: 16 },
  },
  feather: {
    kick1: { an: 'triple_cast', from: .02, len: .32, cx: .2, hit: [9, 9], reach: 0, h: [0, 0], dmg: 0, shots: [B(.13, { d: 5 })] },
    kick2: { an: 'triple_cast', from: .30, len: .32, cx: .2, hit: [9, 9], reach: 0, h: [0, 0], dmg: 0, shots: [B(.13, { d: 6 })] },
    kick3: { an: 'cast_bolt', from: .06, len: .62, cx: .42, hit: [9, 9], reach: 0, h: [0, 0], dmg: 0, shots: [B(.23, { d: 11, s: .5, v: 1000, big: 1 })] },
    air: { an: 'air_cast', len: .38, hit: [9, 9], reach: 0, h: [0, 0], dmg: 0, shots: [B(.12, { y: 105, v: 760, vy: 330, d: 7 })] },
    dive: { an: 'dive_cast', len: 9, hit: [.1, 9], reach: 60, h: [-30, 90], dmg: 22 },
    storm: { an: 'triple_cast', len: 1.0, hit: [9, 9], reach: 0, h: [0, 0], dmg: 0, shots: [B(.16, { d: 4, life: 1.1, y: 88 }), B(.44, { d: 4, life: 1.1, y: 102 }), B(.72, { d: 5, life: 1.1, y: 116 })] },
    mill: { an: 'feather_storm', len: 1.3, hit: [.14, 1.12], reach: 128, both: 1, multi: .17, h: [0, 215], dmg: 5 },
    hyaku: { an: 'charge', len: 1.7, hit: [.12, 1.7], reach: 96, both: 1, h: [20, 185], dmg: 5, still: 1, loop: [.35, .4] },
    hyakuEnd: { an: 'cast_bolt', from: .16, len: .62, hit: [9, 9], reach: 0, h: [0, 0], dmg: 0, shots: [B(.14, { d: 13, s: .8, v: 1100, life: 1, big: 1 })] },
    power: { an: 'cast_bolt', from: -.06, len: .86, cx: .5, hold: .26, hit: [9, 9], reach: 0, h: [0, 0], dmg: 0, shots: [B(.34, { d: 18, s: .9, v: 1150, life: 1, big: 1 })] },
    check: { an: 'feather_shield', len: .52, hit: [9, 9], reach: 0, h: [0, 0], dmg: 0 },
    sweep: { an: 'low_cast', len: .46, cx: .26, hit: [9, 9], reach: 0, h: [0, 0], dmg: 0, shots: [B(.15, { y: 44, d: 8 })] },
    // 羽化萬劍（blades.js）：map＝招式時間對到動作時間，先浮起聚羽、推掌出劍、最後落地
    ult: { an: 'ultimate', blades: 1, len: 3.05, map: [[0, 0], [.4, .4], [1.3, 1.0], [1.46, 1.17], [2.55, 1.7], [3.05, 2.1]], hit: [9, 9], reach: 0, h: [0, 0], dmg: 0, hits: [[1.66, 3], [1.84, 3], [2.02, 4], [2.2, 4], [2.38, 4]], boom: 2.56, last: 16 },
  },
  bloodmoon: {
    kick1: { an: 'triple_cast', from: .02, len: .32, cx: .2, hit: [9, 9], reach: 0, h: [0, 0], dmg: 0, shots: [B(.12, { k: 'bm', d: 6, v: 940 })] },
    kick2: { an: 'triple_cast', from: .28, len: .32, cx: .2, hit: [9, 9], reach: 0, h: [0, 0], dmg: 0, shots: [B(.12, { k: 'bm', d: 7, v: 960 })] },
    kick3: { an: 'cast_bolt', from: .04, len: .58, cx: .4, hit: [9, 9], reach: 0, h: [0, 0], dmg: 0, shots: [B(.21, { k: 'bm', d: 12, s: .54, v: 1060, big: 1 })] },
    air: { an: 'air_cast', len: .36, hit: [9, 9], reach: 0, h: [0, 0], dmg: 0, shots: [B(.12, { k: 'bm', y: 105, v: 800, vy: 310, d: 8 })] },
    dive: { an: 'dive_cast', len: 9, hit: [.1, 9], reach: 66, h: [-30, 95], dmg: 23 },
    storm: { an: 'triple_cast', len: .96, hit: [9, 9], reach: 0, h: [0, 0], dmg: 0, shots: [B(.15, { k: 'bm', d: 5, life: 1.1, y: 86 }), B(.42, { k: 'bm', d: 5, life: 1.1, y: 104 }), B(.69, { k: 'bm', d: 6, life: 1.1, y: 120 })] },
    mill: { an: 'blood_storm', len: 1.25, hit: [.14, 1.1], reach: 146, both: 1, multi: .16, h: [0, 220], dmg: 6 },
    hyaku: { an: 'charge', len: 1.6, hit: [.12, 1.6], reach: 104, both: 1, h: [20, 190], dmg: 6, still: 1, loop: [.3, .4] },
    hyakuEnd: { an: 'cast_bolt', from: .12, len: .58, hit: [9, 9], reach: 0, h: [0, 0], dmg: 0, shots: [B(.14, { k: 'bm', d: 15, s: .84, v: 1120, life: 1, big: 1 })] },
    power: { an: 'cast_bolt', from: -.06, len: .84, cx: .48, hold: .26, hit: [9, 9], reach: 0, h: [0, 0], dmg: 0, shots: [B(.33, { k: 'bm', d: 19, s: .9, v: 1160, life: 1, big: 1 })] },
    check: { an: 'blood_shield', len: .52, hit: [9, 9], reach: 0, h: [0, 0], dmg: 0 },
    sweep: { an: 'low_cast', len: .44, cx: .25, hit: [9, 9], reach: 0, h: [0, 0], dmg: 0, shots: [B(.15, { k: 'bm', y: 46, d: 9 })] },
    // 血月蝶舞（outfx.js）：升空召血月＋百蝶旋舞連擊＋血月斷空斬
    ult: { an: 'ultimate', outfx: 'bloodmoon', len: 2.85, map: [[0, 0], [.42, .4], [1.48, 1.05], [1.66, 1.2], [2.4, 1.75], [2.85, 2.1]], hit: [9, 9], reach: 0, h: [0, 0], dmg: 0, hits: [[.55, 5], [.82, 5], [1.08, 6], [1.34, 6], [1.56, 7]], boom: 1.72, last: 22 },
  },
  dragon: {
    kick1: { an: 'punch', len: .35, sp: 1.12, hit: [.12, .22], reach: 118, h: [75, 155], dmg: 11 },
    kick2: { an: 'elbow', len: .37, sp: 1.15, hit: [.13, .24], reach: 124, h: [75, 165], dmg: 13 },
    kick3: { an: 'tail_whip', len: .62, sp: 1.12, hit: [.18, .36], reach: 164, h: [25, 195], dmg: 22, launch: 1 },
    air: { an: 'air_kick', len: .38, hit: [.08, .27], reach: 132, h: [10, 145], dmg: 13 },
    dive: { an: 'dive_kick', len: 9, hit: [.1, 9], reach: 66, h: [-30, 95], dmg: 25 },
    storm: { an: 'palm_strike', len: .64, hit: [.22, .32], reach: 126, h: [40, 175], dmg: 9, shots: [B(.26, { k: 'dg', v: 760, life: 1.1, d: 10, s: .44 })] },
    mill: { an: 'flip_kick', len: 1.25, hit: [.14, 1.08], reach: 152, both: 1, multi: .16, h: [0, 220], dmg: 6 },
    hyaku: { an: 'rapid_punch', len: 1.65, hit: [.12, 1.65], reach: 136, h: [40, 180], dmg: 7, loop: [.12, .56] },
    hyakuEnd: { an: 'side_kick', len: .52, sp: 1.15, hit: [.14, .28], reach: 152, h: [30, 165], dmg: 18, launch: 1 },
    power: { an: 'side_kick', from: -.12, len: .86, hold: .26, hit: [.32, .46], reach: 188, h: [35, 175], dmg: 32, launch: 1 },
    check: { an: 'leg_check', len: .52, hit: [9, 9], reach: 0, h: [0, 0], dmg: 0 },
    sweep: { an: 'sweep', len: .48, hit: [.12, .28], reach: 158, h: [0, 72], dmg: 15 },
    // 真龍變身（outfx.js）：化為赤龍真身自由翱翔 9 秒，吐息＋炎衝橫掃戰場
    ult: { an: 'ultimate', dform: 9.0, len: .45, hit: [9, 9], reach: 0, h: [0, 0], dmg: 0 },
  },
  bone: {
    kick1: { an: 'triple_cast', from: .02, len: .34, cx: .21, hit: [9, 9], reach: 0, h: [0, 0], dmg: 0, shots: [B(.13, { k: 'nc', d: 6, v: 920 })] },
    kick2: { an: 'staff_sweep', len: .42, cx: .28, hit: [.12, .27], reach: 156, h: [25, 170], dmg: 12, shots: [B(.18, { k: 'nc', d: 5, v: 860, life: .36, s: .32 })] },
    kick3: { an: 'cast_bolt', from: .05, len: .60, cx: .4, hit: [9, 9], reach: 0, h: [0, 0], dmg: 0, shots: [B(.22, { k: 'nc', d: 13, s: .56, v: 1040, big: 1 })] },
    air: { an: 'air_cast', len: .38, hit: [9, 9], reach: 0, h: [0, 0], dmg: 0, shots: [B(.12, { k: 'nc', y: 105, v: 780, vy: 320, d: 8 })] },
    dive: { an: 'dive_cast', len: 9, hit: [.1, 9], reach: 64, h: [-30, 95], dmg: 23 },
    // 死靈召喚三技：召喚骷髏 (storm) / 召喚骷髏鳥 (mill) / 召喚骷髏馬 (hyakuEnd & power)
    storm: { an: 'cast_bolt', from: .04, len: .62, hit: [9, 9], reach: 0, h: [0, 0], dmg: 0, summon: 'skel', sumAt: .18 },
    mill: { an: 'cast_bolt', from: .04, len: .64, hit: [9, 9], reach: 0, h: [0, 0], dmg: 0, summon: 'bird', sumAt: .18 },
    hyaku: { an: 'charge', len: 1.15, hit: [.12, 1.15], reach: 106, both: 1, h: [20, 185], dmg: 6, still: 1, loop: [.32, .4] },
    hyakuEnd: { an: 'staff_sweep', len: .66, hit: [9, 9], reach: 0, h: [0, 0], dmg: 0, summon: 'horse', sumAt: .22 },
    power: { an: 'staff_sweep', from: -.04, len: .82, cx: .48, hold: .24, hit: [9, 9], reach: 0, h: [0, 0], dmg: 0, summon: 'horse', sumAt: .34 },
    check: { an: 'soul_shield', len: .52, hit: [9, 9], reach: 0, h: [0, 0], dmg: 0 },
    sweep: { an: 'low_cast', len: .46, cx: .27, hit: [.12, .27], reach: 148, h: [0, 74], dmg: 12, shots: [B(.16, { k: 'nc', y: 44, d: 6 })] },
    // 骨刺衝擊（outfx.js）：連環裂地骨刺＋亡靈三軍掠陣＋極巨骨刺貫穿終結
    ult: { an: 'ultimate', outfx: 'bone', len: 2.95, map: [[0, 0], [.42, .42], [1.48, 1.05], [1.62, 1.2], [2.45, 1.75], [2.95, 2.1]], hit: [9, 9], reach: 0, h: [0, 0], dmg: 0, hits: [[.52, 5], [.78, 5], [1.04, 6], [1.30, 6], [1.66, 8]], boom: 1.72, last: 24 },
  },
};
export const NAMES = {
  knight: { atk: '三連斬', storm: '深淵震波', mill: '躍空重斬', hyaku: '突進斬', ult: '深淵解放' }, demon: { atk: '三連斬', storm: '血潮震波', mill: '躍空血斬', hyaku: '血影突進', ult: '血月天罰' },
  werewolf: { atk: '爪擊', storm: '裂空爪', mill: '飛撲', hyaku: '狂奔撕裂', ult: '血月狂獵' }, skeleton: { atk: '揮斬', storm: '飛骨', mill: '跳躍劈砍', hyaku: '突刺', ult: '白骨墓場' },
  troll: { atk: '重拳', storm: '震地', mill: '巨人跳壓', hyaku: '蠻牛衝撞', ult: '天崩落石' }, goblin: { atk: '揮刀', storm: '丟炸彈', mill: '跳砍', hyaku: '亂衝', ult: '黃金炸彈雨' },
  hong: { atk: '踢', sweep: '掃腿', dive: '天殘腳', check: '提膝格擋', storm: '嵐腳', mill: '風車', hyaku: '百裂腿', power: '赤月穿雲', ult: '赤月斷界' },
  kungfu: { atk: '拳', sweep: '掃腿', dive: '俯衝踢', check: '提膝格擋', storm: '火焰掌', mill: '翻身踢', hyaku: '連環拳', power: '赤月穿雲', ult: '百烈虎拳波', weak: [0, '肘擊　連打第二下', '掃腿　蹲下＋打', '空中飛踢', '上勾拳　連打第三下'] },
  feather: { atk: '羽彈', sweep: '低空羽彈', dive: '羽落', check: '羽盾格擋', storm: '三連羽彈', mill: '羽毛風暴', hyaku: '聚氣', power: '羽光集氣砲', ult: '羽化萬劍', weak: [0, '羽彈　連發第二下', '低空羽彈　蹲下＋打', '空中羽彈', '大羽彈　連發第三下'] },
  bloodmoon: { atk: '血彈', sweep: '低空血彈', dive: '血翼俯衝', check: '血幕格擋', storm: '三連血彈', mill: '血月風暴', hyaku: '血月聚能', power: '血月集氣砲', ult: '血月蝶舞', weak: [0, '血彈　連發第二下', '低空血彈　蹲下＋打', '空中血彈', '大血彈　連發第三下'] },
  dragon: { atk: '龍拳', sweep: '龍尾掃擊', dive: '龍墜踢', check: '龍鱗格擋', storm: '龍息掌', mill: '旋龍踢', hyaku: '狂龍連打', power: '破軍龍踢', ult: '真龍變身', weak: [0, '肘擊　連打第二下', '龍尾掃擊　蹲下＋打', '空中龍踢', '龍尾鞭擊　連打第三下'] },
  bone: { atk: '骨彈', sweep: '骨杖橫掃', dive: '冥墜', check: '骨盾格擋', storm: '召喚骷髏', mill: '召喚骷髏鳥', hyaku: '召喚骷髏馬', power: '召喚骷髏馬', ult: '骨刺衝擊', weak: [0, '骨杖橫掃　連打第二下', '低空骨杖　蹲下＋打', '空中骨彈', '大骨彈　連發第三下'] },
};
// 觸控按鈕放得下的短名
export const SHORT = { kungfu: { storm: '火掌', mill: '翻踢', hyaku: '連拳', ult: '虎拳', check: '格擋' }, feather: { storm: '三連', mill: '風暴', hyaku: '聚氣', ult: '萬劍', check: '格擋' }, bloodmoon: { storm: '三連', mill: '血暴', hyaku: '聚能', ult: '蝶舞', check: '格擋' }, dragon: { storm: '龍掌', mill: '旋踢', hyaku: '連打', ult: '龍形', check: '格擋' }, bone: { storm: '召骷髏', mill: '召骨鳥', hyaku: '召骨馬', ult: '骨刺', check: '格擋' } };
// 故事模式的教學提示換成這套服裝的招式名
const TIP = { kungfu: [['踢：J', '拳：J'], ['連按踢最多三連踢。↑＋踢＝嵐腳（月牙飛出去）', '連按拳最多三連擊。↑＋拳＝火焰掌'], ['↓＋踢＝天殘腳，往下重踩', '↓＋拳＝俯衝踢，往下重踩'], ['踢開它', '打開它']], feather: [['踢：J', '羽彈：J'], ['連按踢最多三連踢。↑＋踢＝嵐腳（月牙飛出去）', '連按羽彈最多三連發。↑＋羽彈＝三連羽彈'], ['↓＋踢＝天殘腳，往下重踩', '↓＋羽彈＝羽落，往下重踩'], ['踢開它', '打開它']], bloodmoon: [['踢：J', '血彈：J'], ['連按踢最多三連踢。↑＋踢＝嵐腳（月牙飛出去）', '連按血彈最多三連發。↑＋血彈＝三連血彈'], ['↓＋踢＝天殘腳，往下重踩', '↓＋血彈＝血翼俯衝，往下重踩'], ['踢開它', '打開它']], dragon: [['踢：J', '龍拳：J'], ['連按踢最多三連踢。↑＋踢＝嵐腳（月牙飛出去）', '連按龍拳最多三連擊。↑＋龍拳＝龍息掌'], ['↓＋踢＝天殘腳，往下重踩', '↓＋龍拳＝龍墜踢，往下重踩'], ['踢開它', '打開它']], bone: [['踢：J', '骨彈：J'], ['連按踢最多三連踢。↑＋踢＝嵐腳（月牙飛出去）', '連按骨彈最多三連發。↑＋骨彈＝召喚骷髏'], ['↓＋踢＝天殘腳，往下重踩', '↓＋骨彈＝冥墜，往下重踩'], ['踢開它', '打開它']] };
export const tip = (hero, s) => (TIP[hero] || []).reduce((s, [a, b]) => s.replace(a, b), s);
export const weakText = (hero, i, d) => NAMES[hero]?.weak?.[i] || d;
// 飛行道具：圖案朝右
export function drawShot(ctx, IMG, s) { const im = IMG[{ fire: 'o_kungfu_shot', bm: 'o_bloodmoon_shot', dg: 'o_dragon_shot', nc: 'o_bone_shot' }[s.k] || 'o_feather_shot']; if (!im) return; const w = im.width * s.s * .42, h = w * im.height / im.width; ctx.save(); ctx.translate(s.x, s.y); ctx.scale(Math.sign(s.vx) || 1, 1); ctx.rotate(Math.atan2(s.vy || 0, Math.abs(s.vx))); ctx.globalAlpha *= Math.min(1, s.t * 9); ctx.drawImage(im, -w * .72, -h / 2, w, h); ctx.restore(); }

const D = Math.PI / 180, L = 1650, LW = 2960, U = 2900, BT = 420;
const at = (f, t, n) => { let i = 0; while (i < f.length - 1 && f[i + 1][0] <= t) i++; const a = f[i], b = f[i + 1]; if (!b) return a[n]; return a[n] + (b[n] - a[n]) * (t - a[0]) / (b[0] - a[0]); };
const near = (a, b) => b - Math.round((b - a) / 360) * 360;
// 二段跳空翻：所有服裝都真的往前翻一圈，翻的時候在跳躍姿勢上把腿收到胸前、手往內抱（角度，度；畫的時候才加，不改動作本身）
const TUCKO = { hip: -8, chest: -10, head: -6, thigh_f: 96, shin_f: -118, foot_f: 20, thigh_b: 84, shin_b: -104, foot_b: 16, upper_f: -30, fore_f: 60, upper_b: -24, fore_b: 54 };
const tuckW = u => { const a = Math.min(1, u / .2), b = Math.min(1, Math.max(0, (u - .64) / .36)); return a * a * (3 - 2 * a) * (1 - b * b * (3 - 2 * b) * .8); };
export class OutfitRig {
  constructor(id, imgs, q = .185) {
    const d = this.d = DATA[id], im = imgs['o_' + id]; this.id = id; this.c = document.createElement('canvas'); this.res(q);
    const o = { premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: true }, g2 = this.c.getContext('webgl2', o), gl = this.gl = g2 || this.c.getContext('webgl', o);
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, `attribute vec4 a;uniform float l;varying vec2 v;void main(){v=a.zw;gl_Position=vec4(a.x/l,(a.y+${BT}.)*2./${U + BT}.-1.,0.,1.);}`));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec2 v;uniform sampler2D t;uniform vec4 k;uniform float o;void main(){vec4 c=texture2D(t,v);gl_FragColor=vec4(mix(c.rgb,k.rgb*c.a,k.a),c.a)*o;}'));
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); gl.useProgram(p); this.k = gl.getUniformLocation(p, 'k'); this.o = gl.getUniformLocation(p, 'o'); this.l = gl.getUniformLocation(p, 'l'); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, g2 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); if (g2) gl.generateMipmap(gl.TEXTURE_2D);
    this.m = {}; const S = im.width; for (const s in d.skin) for (const n in d.skin[s]) { const a = d.skin[s][n], [rx, ry, rw, rh] = d.reg[a.r], uv = a.uv || [0, 0, 1, 0, 1, 1, 0, 1], tri = a.t || [0, 1, 2, 0, 2, 3]; const w = []; if (a.v) for (let i = 0; i < a.v.length;) { const c = a.v[i++]; w.push(a.v.slice(i, i + c * 4)); i += c * 4; }
      this.m[s + '/' + n] = { tri, w, off: a.o, box: a.box, uv: uv.map((v, i) => i % 2 ? (ry + v * rh) / S : (rx + v * rw) / S), buf: new Float32Array(tri.length * 4) }; }
    this.b = d.bones.map(b => [b[4], 0, 0, 1, 1]); this.free = new Set(d.bones.map((b, i) => /^(fx|ring|fe_)/.test(b[0]) ? i : -1)); this.hip = d.bones.findIndex(b => b[0] === 'hip'); this.cur = ''; this.t = 0; this.tint = null; this.lk = 0; this.foot = [0, 0]; this.dirty = true;
  }
  res(q, l = L) { this.q = q; this.L = l; this.c.width = l * 2 * q | 0; this.c.height = (U + BT) * q | 0; this.dirty = true; }
  // 擺姿勢：k＝往目標靠近的速度（1＝直接到位）、still＝去掉動作本身的前後位移、fx＝是否畫招式特效
  pose(an, t, k = 1, { still, fx = true } = {}) {
    const A = this.d.anims[an] || this.d.anims.idle; t = Math.max(0, Math.min(A.d, t)); this.fx = fx; const l = fx && an === 'ultimate' ? LW : L; if (l !== this.L) this.res(this.q, l);      // 大招的火焰、羽光飛得遠，繪圖範圍要放寬才不會被切成直線
    this.b.forEach((c, i) => { const q = A.b[i] || {}, e = this.free.has(i) ? 1 : k; const r = this.d.bones[i][4] + (q.r ? at(q.r, t, 1) : 0), v = [near(c[0], r), q.p ? at(q.p, t, 1) : 0, q.p ? at(q.p, t, 2) : 0, q.s ? at(q.s, t, 1) : 1, q.s ? at(q.s, t, 2) : 1]; if (still && i === this.hip) v[1] = 0; for (let n = 0; n < 5; n++) c[n] += (v[n] - c[n]) * e; });
    this.at = {}; this.al = {}; for (const [n, , a0, o0] of this.d.slots) { const q = A.s[n] || {}; let a = a0; if (q.a) for (const f of q.a) if (f[0] <= t + 1e-4) a = f[1]; this.at[n] = a; this.al[n] = !fx && an === 'ultimate' && n.startsWith('fe_') ? 0 : q.c ? at(q.c, t, 1) : o0; }
    const u = Math.min(1, this.lk), sm = (a, b) => { const q = Math.min(1, Math.max(0, (u - a) / (b - a))); return q * q * (3 - 2 * q); }; this.lq = u * u * (3 - 2 * u); if (u > 0 && this.m['look/look']) { this.at.look = 'look'; this.at.look_front = 'look_front'; this.al.look = this.al.look_front = sm(.2, .3); this.al.head *= 1 - sm(.3, .38); }      // 站著 2 秒：頭轉 45 度看鏡頭（光頭＋前髮兩層）
    this.dirty = true;
  }
  flush() {
    if (!this.dirty || !this.at) return; this.dirty = false; const gl = this.gl, W = []; gl.viewport(0, 0, this.c.width, this.c.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(this.l, this.L); gl.uniform4f(this.k, ...(this.tint || [0, 0, 0, 0]));
    this.d.bones.forEach(([, p, bx, by], i) => { const [r0, x, y, sx, sy] = this.b[i], r = r0 + (this.tko ? this.tko[i] || 0 : 0), c = Math.cos(r * D), s = Math.sin(r * D), m = [c * sx, s * sx, -s * sy, c * sy, bx + x, by + y], q = W[p]; W[i] = q ? [q[0] * m[0] + q[2] * m[1], q[1] * m[0] + q[3] * m[1], q[0] * m[2] + q[2] * m[3], q[1] * m[2] + q[3] * m[3], q[0] * m[4] + q[2] * m[5] + q[4], q[1] * m[4] + q[3] * m[5] + q[5]] : m; });
    for (const [n, bone] of this.d.slots) { const a = this.m[n + '/' + this.at[n]], op = this.al[n] ?? 1; if (!a || op < .01 || (n === 'fx' && !this.fx)) continue; const P = [];
      if (a.box) { const [x, y, r, w, h] = a.box, c = Math.cos(r * D), s = Math.sin(r * D), m = W[bone]; for (const [u, v] of [[-w / 2, h / 2], [w / 2, h / 2], [w / 2, -h / 2], [-w / 2, -h / 2]]) { const X = x + u * c - v * s, Y = y + u * s + v * c; P.push(m[0] * X + m[2] * Y + m[4], m[1] * X + m[3] * Y + m[5]); } }
      else for (let j = 0; j < a.w.length; j++) { const v = a.w[j]; let x = a.off && this.lq ? a.off[j] * (n.startsWith('look') ? 1 - this.lq : this.lq) : 0, y = 0; for (let i = 0; i < v.length; i += 4) { const m = W[v[i]], w = v[i + 3]; x += (m[0] * v[i + 1] + m[2] * v[i + 2] + m[4]) * w; y += (m[1] * v[i + 1] + m[3] * v[i + 2] + m[5]) * w; } P.push(x, y); }
      let o = 0; for (const i of a.tri) { a.buf[o++] = P[i * 2]; a.buf[o++] = P[i * 2 + 1]; a.buf[o++] = a.uv[i * 2]; a.buf[o++] = a.uv[i * 2 + 1]; } gl.uniform1f(this.o, op); gl.bufferData(gl.ARRAY_BUFFER, a.buf, gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, a.tri.length); }
  }
  get canvas() { this.flush(); return this.c; }
  draw(ctx, x, y, s, dir, src) { const z = s * 1.02; src ||= this.canvas; const w = src.width / src.height * (U + BT); ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); ctx.drawImage(src, -w / 2 * z, -U * z, w * z, (U + BT) * z); ctx.restore(); }
  // 依角色狀態選動作。o：遊戲裡的角色；back＝往後閃；win＝勝利；calm＝放鬆站姿
  live(o, dt, { back, win, calm, hurt, block, look } = {}) {
    const tk = flipOn(o) ? tuckW(o.fl / FLIP) : 0; if (tk !== this.tk0) { this.tk0 = tk; this.tko = tk ? this.d.bones.map(b => (TUCKO[b[0]] || 0) * tk) : null; this.dirty = true; }      // 翻轉被打斷時也要馬上收掉
    this.lk = look ? Math.min(1, this.lk + dt * 2) : Math.max(0, this.lk - dt * 6); const mv = MOVES[this.id], c = o.act && mv[o.act], K = k => 1 - Math.exp(-k * dt); this.tint = o.flash > 0 ? [1, .1, .2, .35] : null; this.t += dt;
    const loop = (a, k, sp = 1) => { const an = this.d.anims[a] ? a : 'idle'; if (this.cur !== an) { this.cur = an; this.t = 0; } this.pose(an, this.t * sp % this.d.anims[an].d, K(k), { still: 1 }); };
    const melee = this.id === 'kungfu' || this.id === 'dragon';
    if (hurt) { if (this.cur !== 'hurt') { this.cur = 'hurt'; this.t = 0; } return this.pose('hurt', Math.min(.2, this.t), K(26), { still: 1 }); }
    if (block) { this.cur = 'block'; const ba = { kungfu: 'guard', dragon: 'guard', feather: 'feather_shield', bloodmoon: 'blood_shield', bone: 'soul_shield' }[this.id] || 'guard'; return this.pose(ba, .3, K(34), { still: 1 }); }
    if (o.dash > 0) { this.cur = 'dash'; return back ? this.pose('dodge', .14, K(34), { still: 1 }) : melee ? this.pose('dash', .1, K(34)) : this.pose('float_dash', .3, K(34), { still: 1 }); }
    if (c?.seq) { this.cur = o.act; const q = c.seq.filter(s => s[0] <= o.at).pop() || c.seq[0]; let t = q[2] + (o.at - q[0]) * q[3]; if (q[4]) t = q[2] + (t - q[2]) % q[4][1]; return this.pose(q[1], t, K(q[4] ? 240 : 60), { still: 1, fx: !!q[4] }); }
    if (c) { this.cur = o.act; let t = (c.from || 0) + o.at * (c.sp || 1); if (c.map) t = at(c.map, o.at, 1); if (c.loop && t > c.loop[0]) t = c.loop[0] + (t - c.loop[0]) % c.loop[1]; return this.pose(c.an, t, K(o.act === 'mill' || o.act === 'hyaku' ? 240 : 70), { fx: melee ? o.act !== 'storm' && !c.outfx : (o.act === 'ult' && !c.blades && !c.outfx) || o.act === 'mill' }); }
    if (o.gliding && this.d.anims.glide) return loop('glide', 22);
    if (flipOn(o)) { this.cur = 'twirl'; return this.pose('jump', .45, K(34), { still: 1 }); } if (!o.ground) return loop(o.vy < 0 ? 'rise' : 'fall', 18); if (o.crouch || (o.lock > .05 && o.slam)) return loop('crouch', 20);
    if (win) { if (this.cur !== 'win') { this.cur = 'win'; this.t = 0; } return this.pose('victory', Math.min(this.t, melee ? .95 : 1.3), K(16), { still: 1 }); }
    const v = o.vx * o.dir; if (Math.abs(v) > 45) { const a = v > 0 ? 'run' : 'walk', n = this.d.anims[a].d; this.cur = a; this.ph = (((this.ph || 0) + v * dt / (v > 0 ? 165 : 140)) % 1 + 1) % 1; return this.pose(a, this.ph * n, K(24)); }
    loop(calm ? 'idle' : 'ready_stance', 14);
  }
}
const pool = {}; export const outfitRig = (id, slot, imgs) => pool[id + slot] ||= new OutfitRig(id, imgs);      // 同一套共用，避免開太多繪圖環境
