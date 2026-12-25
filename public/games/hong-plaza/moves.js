// 紅的招式：關鍵姿勢＋補間（只用腳攻擊；一輪連段最多三腳）
import { pose, mix, facing } from './rig.js';
const K = (t, o) => [t, pose(o)];
const GUARD = { fist: 1, lean: 6, aFu: 28, aFl: 105, aBu: 42, aBl: 118 };           // 手只做平衡，不出招
export const CLIPS = {
  kick1: { len: .36, hit: [.11, .20], reach: 118, h: [70, 135], dmg: 10, fx: 'impact', k: [
    K(0, { ...GUARD, lFu: 40, lFl: -30, lFt: 10, lBu: 0, lBl: -8 }), K(.09, { ...GUARD, lean: -8, lFu: 82, lFl: 20, lFt: 40, lBu: -4, lBl: -10 }),
    K(.13, { ...GUARD, lean: -14, lFu: 92, lFl: 94, lFt: 82, lBu: -8, lBl: -12, aFu: -40, aFl: -5 }), K(.21, { ...GUARD, lean: -13, lFu: 90, lFl: 90, lFt: 80, lBu: -8, lBl: -12, aFu: -38 }),
    K(.36, { ...GUARD, lFu: 30, lFl: -20, lBu: -2, lBl: -8 })] },
  kick2: { len: .40, hit: [.12, .23], reach: 128, h: [95, 190], dmg: 12, fx: 'slash', k: [
    K(0, { ...GUARD, lFu: 30, lFl: -20 }), K(.08, { ...GUARD, lean: -16, chest: -6, lBu: 60, lBl: -20, lFu: -4, lFl: -10, aBu: -20, aBl: 20 }),
    K(.14, { ...GUARD, lean: -30, chest: -8, lBu: 124, lBl: 122, lBt: 78, lFu: -12, lFl: -14, aFu: -60, aFl: -40, aBu: 30, aBl: 60 }),
    K(.24, { ...GUARD, lean: -28, lBu: 112, lBl: 108, lBt: 66, lFu: -12, lFl: -14, aFu: -55, aFl: -40 }), K(.40, { ...GUARD, lBu: 20, lBl: -6, lFu: -8, lFl: -14 })] },
  kick3: { len: .60, hit: [.20, .33], reach: 138, h: [0, 200], dmg: 20, fx: 'slash', launch: 1, k: [
    K(0, { ...GUARD, lBu: 20, lBl: -10 }), K(.10, { lean: 14, chest: 8, lFu: -30, lFl: -60, lBu: 30, lBl: -20, aFu: 40, aBu: -40, aBl: -20 }),
    K(.19, { y: -40, plant: 0, lean: -22, rot: 10, lFu: 146, lFl: 146, lFt: 108, lBu: -10, lBl: -40, aFu: -70, aFl: -50, aBu: -20, aBl: 10 }),
    K(.29, { lean: 18, lFu: 62, lFl: 60, lFt: 22, lBu: -18, lBl: -40, aFu: -80, aFl: -60, aBu: -60, aBl: -30 }),
    K(.42, { lean: 22, lFu: 44, lFl: 14, lBu: -30, lBl: -52, aFu: -50, aBu: 20, aBl: 50 }), K(.60, { ...GUARD, lFu: 12, lFl: -10, lBu: -10, lBl: -20 })] },
  air: { len: .38, hit: [.08, .26], reach: 122, h: [10, 130], dmg: 12, fx: 'slash', k: [
    K(0, { plant: 0, lean: 10, lFu: 60, lFl: -30, lBu: -10, lBl: -60 }), K(.08, { plant: 0, lean: -20, lFu: 84, lFl: 82, lFt: 40, lBu: 20, lBl: -80, lBt: -50, aFu: -70, aFl: -40, aBu: 50, aBl: 80 }),
    K(.26, { plant: 0, lean: -16, lFu: 76, lFl: 72, lFt: 34, lBu: 24, lBl: -76, lBt: -50, aFu: -64, aFl: -40, aBu: 46, aBl: 80 }), K(.38, { plant: 0, lFu: 40, lFl: -20, lBu: -10, lBl: -50 })] },
  dive: { len: 9, hit: [.12, 9], reach: 60, h: [-30, 90], dmg: 24, fx: 'impact', k: [                      // 天殘腳
    K(0, { plant: 0, lean: 20, lFu: 90, lFl: -30, lBu: 70, lBl: -50 }), K(.12, { plant: 0, lean: -14, rot: -8, lFu: 16, lFl: 14, lFt: -18, lBu: 78, lBl: -46, lBt: -20, aFu: -110, aFl: -120, aBu: -80, aBl: -100 })] },
  storm: { len: .62, hit: [.20, .30], reach: 130, h: [20, 190], dmg: 8, fx: 'slash', wave: .22, k: [       // 嵐腳
    K(0, { ...GUARD }), K(.14, { lean: 20, chest: 10, lFu: -46, lFl: -92, lFt: -60, lBu: 16, lBl: -14, aFu: 60, aFl: 80, aBu: -50, aBl: -30 }),
    K(.24, { lean: -34, chest: -8, lFu: 128, lFl: 130, lFt: 86, lBu: -10, lBl: -16, aFu: -90, aFl: -80, aBu: -30, aBl: -10 }),
    K(.40, { lean: -30, lFu: 118, lFl: 112, lFt: 70, lBu: -10, lBl: -16, aFu: -80, aFl: -70, aBu: -20 }), K(.62, { ...GUARD, lFu: 14, lFl: -10 })] },
  mill: { len: 1.3, hit: [.14, 1.12], reach: 150, both: 1, multi: .17, h: [0, 200], dmg: 5, fx: 'slash', k: [ // 風車：翻身雙手撐地倒立，兩腿像螺旋槳轉（倒立段由 handstand.js 畫）
    K(0, { ...GUARD, lean: 14, lFu: 40, lFl: -34, lBu: 26, lBl: -40 }), K(.05, { lean: 30, chest: 12, lFu: 40, lFl: -30, lBu: -10, lBl: -40, lBt: -30, aFu: 110, aFl: 120, aBu: 120, aBl: 130 }),
    K(.17, { plant: 0, y: -115, rot: 172, lFu: 70, lFl: 72, lFt: 40, lBu: -70, lBl: -72, lBt: -90, aFu: 172, aFl: 176, aBu: 176, aBl: 180, head: -20 }),
    K(1.13, { plant: 0, y: -115, rot: 172, lFu: 70, lFl: 72, lFt: 40, lBu: -70, lBl: -72, lBt: -90, aFu: 172, aFl: 176, aBu: 176, aBl: 180, head: -20 }), K(1.23, { plant: 0, y: -70, rot: 42, lean: 6, lFu: 64, lFl: 20, lFt: 10, lBu: -4, lBl: -40, lBt: -30, aFu: 120, aFl: 130, aBu: 130, aBl: 140 }), K(1.3, { lean: 16, lFu: 34, lFl: -26, lBu: 4, lBl: -44, aFu: 30, aBu: 60, aBl: 90 })] },
};
CLIPS.hyaku = { len: 1.7, hit: [.12, 1.7], reach: 142, h: [30, 185], dmg: 6, fx: 'impact', k: [] };     // 百裂腿：按住連踢，放開以重踢收尾
CLIPS.hyakuEnd = { ...CLIPS.kick2, len: .5, dmg: 16, launch: 1, k: CLIPS.kick2.k };
// 提膝格擋：整條小腿立在身前擋下攻擊；掃腿：蹲低踢腳踝
CLIPS.check = { len: .52, hit: [9, 9], reach: 0, h: [0, 0], dmg: 0, fx: '', k: [
  K(0, { ...GUARD, lFu: 40, lFl: -30 }), K(.06, { ...GUARD, lean: -5, lFu: 104, lFl: 2, lFt: -26, lBu: -5, lBl: -10, aFu: 52, aFl: 150, aBu: 66, aBl: 158 }),
  K(.36, { ...GUARD, lean: -7, lFu: 106, lFl: 4, lFt: -26, lBu: -5, lBl: -10, aFu: 52, aFl: 150, aBu: 66, aBl: 158 }), K(.52, { ...GUARD, lFu: 30, lFl: -20, lBu: -2, lBl: -8 })] };
CLIPS.sweep = { len: .46, hit: [.13, .25], reach: 132, h: [0, 62], dmg: 13, fx: 'slash', k: [
  K(0, { ...GUARD, lean: 16, lFu: 50, lFl: -40, lBu: 40, lBl: -60 }), K(.09, { lean: 26, lFu: 58, lFl: -30, lBu: 62, lBl: -58, lBt: -20, aFu: 30, aFl: 80, aBu: -40, aBl: -20 }),
  K(.15, { lean: -16, lFu: 72, lFl: 80, lFt: 62, lBu: 58, lBl: -62, lBt: -20, aFu: -60, aFl: -40, aBu: 40, aBl: 90 }), K(.27, { lean: -14, lFu: 70, lFl: 77, lFt: 58, lBu: 58, lBl: -62, lBt: -20, aFu: -56, aFl: -40, aBu: 40, aBl: 90 }),
  K(.46, { ...GUARD, lean: 14, lFu: 44, lFl: -30, lBu: 24, lBl: -46 })] };
const RATE = .085, AIM = [84, 108, 70, 122, 94, 62, 114];
function hyakuPose(t) {
  if (t < .12) return mix(pose({ ...GUARD, lFu: 30, lFl: -20 }), pose({ ...GUARD, lean: -16, lFu: 88, lFl: 6, lFt: 30, lBu: -8, lBl: -12 }), t/.12);
  const n = Math.floor((t-.12)/RATE), u = (t-.12)/RATE-n, e = Math.pow(Math.sin(u*Math.PI), .6), a = AIM[n % AIM.length], w = Math.sin(t*40);
  return pose({ ...GUARD, lean: -20-(a-84)*.25+w, chest: -6+w*1.5, head: 4, aFu: -36+w*5, aFl: 10, aBu: 40-w*4, aBl: 112, lBu: -9, lBl: -13,
    lFu: a+8-e*8, lFl: a-88+e*88, lFt: a-60+e*48 });                    // 膝蓋固定抬高，小腿快速彈出
}
export function clipPose(name, t) { const p = clipAt(name, t); p.kick = 1; return p; }        // kick：腿抬高時換前後層裙
function clipAt(name, t) {
  if (name === 'hyaku') return hyakuPose(t);
  const c = CLIPS[name], k = c.k; let i = 0; while (i < k.length-1 && k[i+1][0] <= t) i++;
  if (i === k.length-1) return k[i][1];
  let u = (t-k[i][0])/(k[i+1][0]-k[i][0]); u = u*u*(3-2*u); const p = mix(k[i][1], k[i+1][1], u);
  return p;
}
const s = Math.sin;
export const LOCO = {
  idle: t => pose({ lFu: -3.3, lFl: -7.4, lFt: 19.5, lBu: 14.7, lBl: -9.3, br: 8-8*Math.cos(t*2.1), lean: 1+s(t*2.1)*1.1, chest: s(t*2.1)*1.2, head: s(t*2.1-.6)*1.5, aFu: -10+s(t*2.1)*2, aFl: 12+s(t*2.1-.4)*3, aBu: 12-s(t*2.1)*2, aBl: 30-s(t*2.1)*3 }),
  run: ph => {
    const a = s(ph), b = -a, kn = q => Math.max(0, Math.cos(q)), f = 5+a*28, g = 5+b*28;
    return pose({ lean: 8+s(ph*2), y: 0, plant: 1, head: 2, lFu: f, lFl: f-7-kn(ph)*50, lFt: a*15-kn(ph)*28, lBu: g, lBl: g-7-kn(ph+Math.PI)*50, lBt: b*15-kn(ph+Math.PI)*28,
      aFu: b*26, aFl: b*28+34, aBu: a*26, aBl: a*28+34 });
  },
  rise: () => pose({ plant: 0, lean: 8, lFu: 62, lFl: -34, lFt: -20, lBu: -12, lBl: -46, lBt: -40, aFu: -40, aFl: -10, aBu: 60, aBl: 90 }),
  fall: () => pose({ plant: 0, lean: 4, lFu: 34, lFl: -26, lFt: -10, lBu: -6, lBl: -32, lBt: -24, aFu: -72, aFl: -48, aBu: 74, aBl: 96 }),
  dash: () => pose({ lean: 34, lFu: 66, lFl: 22, lFt: 10, lBu: -48, lBl: -70, lBt: -60, aFu: -60, aFl: -44, aBu: -48, aBl: -30, head: -10 }),
  crouch: () => pose({ lean: 24, lFu: 78, lFl: -34, lBu: 44, lBl: -62, lBt: -30, aFu: 10, aFl: 50, aBu: 30, aBl: 80, head: -8 }),
  hurt: () => pose({ lean: -22, chest: -8, head: -12, lFu: 26, lFl: -6, lBu: -14, lBl: -34, aFu: 34, aFl: 60, aBu: 56, aBl: 84 }),
};
