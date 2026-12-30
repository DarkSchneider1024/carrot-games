// 每一部的關卡機關不同（第二部潮汐、第三部光影），引擎只認這一組名字；沒有的部分在這裡補上「什麼都不做」
const no = () => 0;
const DEF = { enter: no, step: no, set: no, gong: no, drawBack: no, drawMid: no, drawFront: no, plat: no, pic: no, hud: no, night: no, noon: no, flood: no, gloom: no, wet: no, top: no, count: no, slow: 1, weak: 0, where: 0, dark: 0, y: 9999, hi: 0, items: {} };
export const fill = (f = {}) => { for (const k in DEF) if (!(k in f)) f[k] = DEF[k]; return f; };
