// 紅的招式：關鍵姿勢＋補間（只用腳攻擊；一輪連段最多三腳）
import { pose, mix, facing } from './rig.js?v=88';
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
    K(.19, { y: -26, plant: 0, lean: -40, chest: -6, head: 8, lFu: 160, lFl: 160, lFt: 118, lBu: 0, lBl: -4, aFu: -70, aFl: -50, aBu: -20, aBl: 10 }),
    K(.29, { lean: 18, lFu: 62, lFl: 60, lFt: 22, lBu: -18, lBl: -40, aFu: -80, aFl: -60, aBu: -60, aBl: -30 }),
    K(.42, { lean: 22, lFu: 44, lFl: 14, lBu: -30, lBl: -52, aFu: -50, aBu: 20, aBl: 50 }), K(.60, { ...GUARD, lFu: 12, lFl: -10, lBu: -10, lBl: -20 })] },
  air: { len: .38, hit: [.08, .26], reach: 122, h: [10, 130], dmg: 12, fx: 'slash', k: [
    K(0, { plant: 0, lean: 10, lFu: 60, lFl: -30, lBu: -10, lBl: -60 }), K(.08, { plant: 0, lean: -20, lFu: 84, lFl: 82, lFt: 40, lBu: 20, lBl: -80, lBt: -50, aFu: -70, aFl: -40, aBu: 50, aBl: 80 }),
    K(.26, { plant: 0, lean: -16, lFu: 76, lFl: 72, lFt: 34, lBu: 24, lBl: -76, lBt: -50, aFu: -64, aFl: -40, aBu: 46, aBl: 80 }), K(.38, { plant: 0, lFu: 40, lFl: -20, lBu: -10, lBl: -50 })] },
  dive: { len: 9, hit: [.12, 9], reach: 60, h: [-30, 90], dmg: 24, fx: 'impact', k: [                      // 天殘腳
    K(0, { plant: 0, lean: 20, lFu: 90, lFl: -30, lBu: 70, lBl: -50 }), K(.12, { plant: 0, lean: -14, rot: -8, lFu: 16, lFl: 14, lFt: -18, lBu: 78, lBl: -46, lBt: -20, aFu: -110, aFl: -120, aBu: -80, aBl: -100 })] },
  storm: { len: .62, hit: [.20, .30], reach: 130, h: [20, 190], dmg: 8, fx: 'slash', wave: .22, k: [       // 嵐腳
    K(0, { ...GUARD }), K(.14, { lean: 20, chest: 10, lFu: -46, lFl: -92, lFt: -60, lBu: 16, lBl: -14, aFu: 60, aFl: 80, aBu: -50, aBl: -30 }),
    K(.24, { lean: -34, chest: -8, lFu: 134, lFl: 136, lFt: 92, lBu: -4, lBl: -7, aFu: -90, aFl: -80, aBu: -30, aBl: -10 }),
    K(.40, { lean: -30, lFu: 118, lFl: 112, lFt: 70, lBu: -10, lBl: -16, aFu: -80, aFl: -70, aBu: -20 }), K(.62, { ...GUARD, lFu: 14, lFl: -10 })] },
  mill: { len: 1.3, hit: [.14, 1.12], reach: 150, both: 1, multi: .17, h: [0, 200], dmg: 5, fx: 'slash', k: [ // 風車：翻身雙手撐地倒立，兩腿像螺旋槳轉（倒立段由 handstand.js 畫）
    K(0, { ...GUARD, lean: 14, lFu: 40, lFl: -34, lBu: 26, lBl: -40 }), K(.05, { lean: 30, chest: 12, lFu: 40, lFl: -30, lBu: -10, lBl: -40, lBt: -30, aFu: 110, aFl: 120, aBu: 120, aBl: 130 }),
    K(.17, { plant: 0, y: -115, rot: 172, lFu: 70, lFl: 72, lFt: 40, lBu: -70, lBl: -72, lBt: -90, aFu: 172, aFl: 176, aBu: 176, aBl: 180, head: -20 }),
    K(1.13, { plant: 0, y: -115, rot: 172, lFu: 70, lFl: 72, lFt: 40, lBu: -70, lBl: -72, lBt: -90, aFu: 172, aFl: 176, aBu: 176, aBl: 180, head: -20 }), K(1.23, { plant: 0, y: -70, rot: 42, lean: 6, lFu: 64, lFl: 20, lFt: 10, lBu: -4, lBl: -40, lBt: -30, aFu: 120, aFl: 130, aBu: 130, aBl: 140 }), K(1.3, { lean: 16, lFu: 34, lFl: -26, lBu: 4, lBl: -44, aFu: 30, aBu: 60, aBl: 90 })] },
};
CLIPS.hyaku = { len: 1.7, hit: [.12, 1.7], reach: 142, h: [30, 185], dmg: 6, fx: 'impact', k: [] };     // 百裂腿：按住連踢，放開以重踢收尾
// 蓄力踢：後勾轉身 → 收膝單腳站（按住就停在這裡蓄力）→ 放開，身體後仰、整條腿水平踢出去
CLIPS.power = { len: .86, hold: .26, hit: [.32, .46], reach: 178, h: [40, 170], dmg: 30, fx: 'impact', launch: 1, k: [
  K(0, { ...GUARD, lFu: 20, lFl: -16 }), K(.10, { ...GUARD, lean: 8, chest: 8, lFu: 14, lFl: -96, lFt: -70, lBu: 2, lBl: -8 }), K(.20, { ...GUARD, lean: -6, chest: 4, lFu: 100, lFl: -34, lFt: -8, lBu: -2, lBl: -6 }), K(.26, { ...GUARD, lean: -8, chest: 4, lFu: 106, lFl: -28, lFt: 0, lBu: -2, lBl: -7 }),
  K(.33, { ...GUARD, lean: -36, chest: -8, head: 12, lFu: 93, lFl: 92, lFt: 72, lBu: -14, lBl: -10 }), K(.52, { ...GUARD, lean: -34, chest: -8, head: 12, lFu: 91, lFl: 90, lFt: 70, lBu: -14, lBl: -10 }), K(.66, { ...GUARD, lean: -14, lFu: 92, lFl: -10, lFt: 6, lBu: -6, lBl: -9 }), K(.86, { ...GUARD, lFu: 14, lFl: -12 })] };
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
const KICKS = new Set(['kick1', 'kick2', 'kick3', 'storm', 'sweep', 'air', 'hyaku', 'hyakuEnd', 'power']), lim = v => Math.max(-8, Math.min(8, v * .12));
export function clipPose(name, t) {
  const p = { ...clipAt(name, t) }; p.kick = 1;
  if (KICKS.has(name)) { const a = lim(p.aFu), b = lim(p.aBu), n = p.lean * -.4; Object.assign(p, { fist: 1, aFu: 10+a+n, aFl: 130+a*1.4+n, aBu: 36+b+n, aBl: 120+b*1.4+n }); }      // 踢的時候雙手握拳護在身前，只跟著身體微微擺
  return p;
}
// kick：腿抬高時換前後層裙
function clipAt(name, t) {
  if (name === 'hyaku') return hyakuPose(t);
  const c = CLIPS[name], k = c.k; let i = 0; while (i < k.length-1 && k[i+1][0] <= t) i++;
  if (i === k.length-1) return k[i][1];
  let u = (t-k[i][0])/(k[i+1][0]-k[i][0]); u = u*u*(3-2*u); const p = mix(k[i][1], k[i+1][1], u);
  return p;
}
const s = Math.sin;
// 步態：st 大腿擺幅、kn 抬腿時膝蓋彎多少、ar 手臂擺幅、ao 手臂擺動的中心（負＝手肘往後帶）、el 手肘彎度、hop 離地高度、step 一個循環走多遠（px）
const FOOT = { F: 19.5, B: 0 };                       // 兩隻腳掌放平時的角度（圖上畫的角度不同）
const WALK = { st: 21, kn: 36, ar: 20, el: 34, ao: -7, lean: 2, hop: 0, step: 155 }, RUN = { st: 38, kn: 74, ar: 27, el: 101, ao: -15, lean: 14, hop: 34, step: 200, fist: 1 };
const pace = v => { const u = Math.min(1, Math.max(0, (v-110)/90)); return u*u*(3-2*u); };      // 0 走、1 跑；倒退一律用走
export const stepRate = v => Math.PI*2/(WALK.step+(RUN.step-WALK.step)*pace(v));
function gait(ph, g) {
  const o = { lean: g.lean+s(ph*2)*.8, head: g.lean*.25, hop: g.hop*Math.pow(Math.abs(s(ph)), 1.5), fist: g.fist };
  for (const [k, q] of [['F', ph], ['B', ph+Math.PI]]) {
    const sw = s(q), up = Math.max(0, Math.cos(q)), th = g.st*sw+g.kn*.18*up, sh = th-8-g.kn*Math.pow(up, 1.7)-6*Math.max(0, -sw);
    const au = -g.ar*sw+g.ao; Object.assign(o, { ['l'+k+'u']: th, ['l'+k+'l']: sh, ['l'+k+'t']: FOOT[k]+sh*(.25+.45*up), ['a'+k+'u']: au, ['a'+k+'l']: au+g.el+g.ar*.5*Math.max(0, -sw)-g.ar*.1*Math.max(0, sw) });
  }
  return pose(o);
}
export const LOCO = {
  // 待機：兩手自然垂下，只有呼吸的起伏
  idle: t => pose({ lFu: -3, lFl: -8, lFt: FOOT.F, lBu: 10, lBl: -6, br: 8-8*Math.cos(t*2.1), lean: 1+s(t*2.1)*.8, chest: s(t*2.1)*1.1, head: s(t*2.1-.6)*1.3, aFu: 2+s(t*2.1), aFl: 12+s(t*2.1-.4)*1.6, aBu: -1-s(t*2.1), aBl: 9-s(t*2.1-.4)*1.6 }),
  // 走、跑同一個步相，依速度平順轉換
  move: (ph, v) => { const u = pace(v); return u <= 0 ? gait(ph, WALK) : u >= 1 ? gait(ph, RUN) : mix(gait(ph, WALK), gait(ph, RUN), u); },
  rise: () => pose({ plant: 0, lean: 8, lFu: 62, lFl: -34, lFt: -20, lBu: -12, lBl: -46, lBt: -40, aFu: -40, aFl: -10, aBu: 60, aBl: 90 }),
  fall: () => pose({ plant: 0, lean: 4, lFu: 34, lFl: -26, lFt: -10, lBu: -6, lBl: -32, lBt: -24, aFu: -72, aFl: -48, aBu: 74, aBl: 96 }),
  dash: () => pose({ lean: 34, lFu: 66, lFl: 22, lFt: 10, lBu: -48, lBl: -70, lBt: -60, aFu: -60, aFl: -44, aBu: -48, aBl: -30, head: -10 }),
  crouch: () => pose({ lean: 24, lFu: 78, lFl: -34, lBu: 44, lBl: -62, lBt: -30, aFu: 10, aFl: 50, aBu: 30, aBl: 80, head: -8 }),
  hurt: () => pose({ lean: -22, chest: -8, head: -12, lFu: 26, lFl: -6, lBu: -14, lBl: -34, aFu: 34, aFl: 60, aBu: 56, aBl: 84 }),
};
// 轉身：學院服有斜背、背面、斜正面的差分圖，轉身時真的轉過去（朝右轉朝左經過背面、朝左轉朝右經過正面），不再左右壓扁。回傳 yaw（度，0＝朝右）
export const TURN = .13;
export function turnYaw(o) { if (!(o.turnT > 0)) return null; const u = Math.min(1, Math.max(0, 1 - o.turnT / TURN)), e = u * u * (3 - 2 * u); return (o.turnFrom || o.dir) > 0 ? 180 * e : 180 + 180 * e; }
// 二段跳：蹬空→抱膝前空翻一圈→翻到最後把手腳打開，直接接上下墜姿勢。o.fl＝翻了幾秒（沒在翻＝空的）
export const FLIP = .44, FIN = .12;
const sm01 = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// 轉速曲線：一按就開始轉、中段最快、最後放慢接回直立（舊版一開始就全速，第一格跳太大步）
const spin = u => .5 * (1 - (1 - u) * (1 - u)) + .5 * u * u * (3 - 2 * u), spinV = u => (1 - u) * (1 + 3 * u);
const KICK = { lean: 6, chest: -4, head: -4, lFu: 24, lFl: -6, lFt: 8, lBu: -24, lBl: -42, lBt: -30, aFu: -70, aFl: -30, aBu: 50, aBl: 70 };      // 蹬空那一下：腳往下踩、手往上帶
const TUCK0 = { lean: 30, chest: 14, head: 16, lFu: 112, lFl: -30, lFt: -14, lBu: 96, lBl: -44, lBt: -30, aFu: 62, aFl: 92, aBu: 54, aBl: 96 };
const OPEN = { lean: 6, chest: 2, head: 2, lFu: 38, lFl: -28, lFt: -10, lBu: -6, lBl: -34, lBt: -26, aFu: -68, aFl: -44, aBu: 72, aBl: 94 };     // 翻完打開，跟下墜姿勢幾乎一樣，接過去不會跳
// 翻的途中身體順勢轉向鏡頭（換成斜正面的差分圖），不再只是一張側面圖在平面上轉
export const TWIST = -44;
export const TUCK = (u = .5, tw = 1) => { const w = sm01(0, .2, u), e = sm01(.64, 1, u), r = { plant: 0 }; for (const k in TUCK0) r[k] = KICK[k] + (TUCK0[k] - KICK[k]) * w + (OPEN[k] - TUCK0[k]) * e; const y = TWIST * Math.sin(Math.PI * sm01(.1, .82, u)) * tw; if (Math.abs(y) > 20) { r.yaw = y; r.va = 70; } return pose(r); };      // va＝斜正面差分圖的手舉多高
export const flipOn = o => o.fl !== undefined && o.fl < FLIP && !o.ground && !o.act && !(o.dash > 0) && !(o.hurt > 0) && !(o.stun > 0);
// 翻到一半被出招、衝刺或落地打斷：不瞬間轉正，FIN 秒內順著原方向轉完（受傷例外，直接切受傷）
export function flipTick(o, dt) {
  if (o.ff && ((o.ff.t += dt) >= FIN || flipOn(o))) o.ff = null;
  if (o.fl === undefined) return; o.fl += dt;
  if (!flipOn(o)) { const u = Math.min(1, (o.fl - dt) / FLIP); o.ff = u < .96 && !(o.hurt > 0) && !(o.stun > 0) ? { q: spin(u), t: 0 } : null; o.fl = undefined; }
}
// 現在這一格怎麼畫：r＝轉角（弧度，含面向）、sx/sy＝縮放。服裝也一樣真的往前翻（舊版服裝是左右壓扁假裝旋身，看起來像紙片）
export function flipXf(o) {
  let u, q; const on = flipOn(o);
  if (on) { u = Math.min(1, o.fl / FLIP); q = spin(u); } else if (o.ff) { const v = Math.min(1, o.ff.t / FIN); u = 1; q = o.ff.q + (1 - o.ff.q) * (1 - (1 - v) * (1 - v)); } else return null;
  const st = on ? Math.sin(Math.min(1, o.fl / .14) * Math.PI) : 0, sy = 1 + .08 * st, sx = 1 - .05 * st;      // 蹬出去那一下縱向拉長再彈回
  return { r: o.dir * q * Math.PI * 2, sx, sy, u, q };
}
export function flipApply(c, x, y, X) { c.translate(x, y - 92); c.scale(X.sx, X.sy); if (X.r) c.rotate(X.r); c.translate(-x, -y + 92); }
// 翻轉時給頭髮的速度（面向座標）：世界速度轉進身體座標，再加上翻轉本身帶的風，髮尾會往後甩，不再像黏在頭上
export function flipVel(o, vx, vy) {
  const X = flipXf(o); if (!X) return null; const a = X.q * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), w = flipOn(o) ? spinV(X.u) * Math.PI * 2 / FLIP : 0;
  return [c * vx + s * vy + w * 55, -s * vx + c * vy];
}
// tw＝光帶顏色：頭頂和腳尖畫過的兩道圓弧，跟著翻轉方向拖尾、越翻越淡
export function flipDraw(c, o, draw, tw) {
  const X = flipXf(o); if (!X) return draw(); c.save();
  if (tw && X.u < 1) { c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; c.strokeStyle = tw; c.translate(o.x, o.y - 92);
    for (const [R, w, b] of [[104, 9, -Math.PI / 2], [84, 6, Math.PI / 2]]) for (let i = 0; i < 18; i++) { const a0 = b + X.r - o.dir * i * .09; c.globalAlpha = (1 - X.u) * .85 * (1 - i / 18); c.lineWidth = w * (1 - i / 24); c.beginPath(); c.arc(0, 0, R, Math.min(a0, a0 - o.dir * .09), Math.max(a0, a0 - o.dir * .09)); c.stroke(); }
    c.restore(); }
  flipApply(c, o.x, o.y, X); draw(); c.restore();
}
