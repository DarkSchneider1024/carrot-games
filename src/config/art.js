/**
 * 網站小圖統一設定（遊戲卡縮圖、角色立繪、分享圖）
 *
 * 新版插畫放在 public/assets/images/v2/ 底下，檔名就是下面的 id。
 * 只有列在 art-ready.js 的 id 才會改用新圖，其他繼續用舊圖，
 * 所以新圖可以一張一張補上，不會出現破圖。
 *
 * 新圖的生圖規格與提示詞：docs/art-v2/README.md
 * 轉檔並登記新圖：python tools/art_v2/fit_art.py
 */

import { ART_READY } from './art-ready.js';

const BASE = './assets/images/';

/** 首頁遊戲卡縮圖（顯示約 360×180，檔案 800×450 WebP） */
export const CARD_ART = {
  'carrot-town':  { legacy: 'town/town.webp',                 alt: '卡洛特小鎮' },
  'big-two':      { legacy: 'cards/card_bigtwo.webp',         alt: '台灣大老二' },
  'mahjong':      { legacy: 'cards/card_mahjong.webp',        alt: '台灣16張麻將' },
  'xiangqi':      { legacy: 'cards/card_xiangqi.webp',        alt: '中國象棋' },
  'tetris':       { legacy: 'cards/card_tetris.webp',         alt: '俄羅斯方塊對戰' },
  'poker':        { legacy: 'cards/card_poker.webp',          alt: '德州撲克' },
  'magic-fighter':{ legacy: 'cards/card_magic_fighter.webp',  alt: '魔法對戰' },
  'fruit-havoc':  { legacy: 'cards/card_fruit_havoc.webp',    alt: '水果極限闖關' },
  'bomberman':    { legacy: 'cards/card_bomberman.webp',      alt: '卡洛特炸彈人' },
  'qing-battle':  { legacy: 'cards/card_qing_battle.webp',    alt: '青・新月戰線' },
  'hong-plaza':   { legacy: 'cards/card_hong_plaza.webp',     alt: '紅・惡魔來襲的廣場' },
};

/** 角色立繪（透明背景、全身、高 720 WebP） */
export const CHARACTER_ART = {
  carrot:    { legacy: 'characters/live2d_carrot.webp' },
  carol:     { legacy: 'characters/live2d_carol.webp' },
  aubergine: { legacy: 'characters/live2d_aubergine.webp' },
  bobo:      { legacy: 'characters/live2d_bobo.webp' },
  frenchie:  { legacy: 'characters/live2d_frenchie.webp' },
  kiwi:      { legacy: 'characters/live2d_kiwi.webp' },
};

function resolve(kind, table, id) {
  const entry = table[id];
  if (!entry) return '';
  if (ART_READY.has(`${kind}/${id}`)) return `${BASE}v2/${kind}/${id}.webp`;
  return BASE + entry.legacy;
}

/** 遊戲卡縮圖路徑 */
export function cardArt(id) {
  return resolve('cards', CARD_ART, id);
}

/** 角色立繪路徑 */
export function characterArt(id) {
  return resolve('characters', CHARACTER_ART, id);
}

/** 新圖載入失敗時退回舊圖（給 <img onerror> 或 Image 物件用） */
export function legacyCharacterArt(id) {
  const entry = CHARACTER_ART[id];
  return entry ? BASE + entry.legacy : '';
}

export function legacyCardArt(id) {
  const entry = CARD_ART[id];
  return entry ? BASE + entry.legacy : '';
}
