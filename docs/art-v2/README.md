# Carrot Games 小圖換新：Gemini 網頁版生圖交接（2026-12-15）

使用者（12-15）：「請先幫我優化這個網站 裡面的小圖全面換新 不要直接用 live2d 的圖有點醜」。

這份是**要在 MSI 用 Gemini 網頁版生的 17 張圖**，以及生完怎麼換上網站。網站程式已經改好：圖照下面的 id 放好、跑一次轉檔腳本，網站就會自動改用新圖；還沒生的那幾張會繼續用舊圖，不會破圖。

**生圖一律用 Gemini 網頁版**（使用者規矩：不用 agy、不用 ChatGPT、不手繪；角色直接用 Gemini 出）。Gemini 網頁版打不開或登不進去就照實回報，不要改用別的管道。

---

## 0. 流程

1. 在 repo 根目錄建 `art_inbox/`（已加進 .gitignore，不會進 git），底下分 `cards/`、`characters/`、`og/`。
2. 照第 2～4 節一張一張生。每張都**上傳「參考圖」欄位列的圖**給 Gemini 當角色設計參考，再貼提示詞。
3. 每個 id 多生 2～3 版，挑最好的一張，用 id 存檔，例如 `art_inbox/cards/big-two.png`、`art_inbox/characters/carol.png`。格式 PNG 或 JPG 都可以，尺寸不用自己裁。
4. 在 repo 根目錄跑（或雙擊 `tools/art_v2/轉新小圖.bat`）：
   ```
   python tools/art_v2/fit_art.py
   ```
   它會裁切、縮圖、去背、轉 WebP，放進 `public/assets/images/v2/`，並更新 `src/config/art-ready.js`。只需要 Pillow。
5. 打開 `art_inbox/_preview.png` 檢查：卡片構圖、角色去背邊緣乾不乾淨（角色放在棋盤格上）。不滿意就重生那一張再跑一次。
6. `npm run dev` 看首頁和各遊戲頁，再在 `feat/site-optimize-art-v2` 分支 commit、push（**不要直接推 main**：推 main 會自動部署上線）。
7. 把挑好的原圖也上傳一份到 Drive `carrot-entertainment/carrot-games_小圖換新/Gemini原圖/`。

`python tools/art_v2/fit_art.py --check` 可以列出還缺哪幾張。

## 1. 共同畫風

舊圖的問題：直接拿 Live2D 模型截圖貼在像素風背景上，角色像 3D 模型、光影和背景不搭，字也燒在圖上。新圖要**一張完整的 2D 插畫**，所有卡片同一個畫風，看起來是同一個遊戲平台。

每張提示詞前面都貼這段共用開頭：

> Bright cheerful hand-drawn 2D anime illustration for a family-friendly game website, clean confident line art, soft cel shading with gentle gradients, warm carrot-orange and cream palette with teal accents, cozy storybook feeling, cute expressive characters, crisp details, polished key art. Not a 3D render, not a Live2D model, not a screenshot. No text, no letters, no numbers, no logo, no watermark, no UI, no frame, no border.

角色一致性：上傳參考圖時加一句
> Use the attached image only as the character design reference: keep the same face, hair, outfit, colors and accessories, but redraw the character in the illustration style described above.

每張自己檢查：手指數、腳、臉有沒有崩、有沒有多出來的人、有沒有冒出亂碼文字。

## 2. 首頁遊戲卡縮圖（12/28 主線已換好，不用再生）

> 12/28 主線已經把 11 張遊戲卡換成新主視覺（`public/assets/images/cards/*.webp`，960×540），這一節只留作日後重畫參考。要換某一張，照樣把圖放進 `art_inbox/cards/<id>.png` 跑轉檔就會蓋過去。

- 規格：**16:9 橫圖**（提示詞最後加 `wide 16:9 landscape composition`）。網站顯示約 360×200，檔案轉成 800×450。
- 構圖：主角放畫面**中間偏右**，左上角和右上角各留一點較單純的區域（網站會在那裡疊分類標籤），上緣 1/3 不要放重要東西（有淡淡的暗色漸層）。
- 不要放遊戲名稱文字，標題網站會自己顯示。

| 卡片 id | 遊戲 | 參考圖（上傳給 Gemini） | 提示詞（接在共用開頭後面） |
|---|---|---|---|
| `carrot-town` | 卡洛特小鎮（餐廳經營） | `characters/live2d_carol.png`、`characters/live2d_bobo.png` | A cozy fantasy restaurant street in Carrot Town at golden hour, a warm-lit little restaurant with a carrot-shaped sign and outdoor tables, the orange-haired twin-tail girl Carol waving cheerfully at the door, the white bunny Bobo carrying a tray of carrot cake, a faint magical glowing gate in the distant sky, inviting and lively, wide 16:9 landscape composition |
| `big-two` | 台灣大老二 | `characters/mr_carrot_mage.webp`（金髮魔法師卡洛特先生）、`characters/live2d_bobo.png` | Blond young mage Mr. Carrot in a black and gold coat confidently slapping down a playing card on a round wooden table, the white bunny Bobo peeking over a fan of playing cards with a nervous grin, a few cards flying with sparkles, warm tavern lighting, playful competitive mood, wide 16:9 landscape composition |
| `mahjong` | 台灣16張麻將 | `characters/live2d_carol.png`、`characters/live2d_kiwi.png` | Carol the orange-haired twin-tail girl and Kiwi the grey tabby cat with an orange carrot scarf sitting at a green felt mahjong table, colorful mahjong tiles neatly lined up (tile faces simple and blurred, no readable characters), Carol cheering with a winning hand, Kiwi surprised, warm lantern light in a traditional Taiwanese tea house, wide 16:9 landscape composition |
| `xiangqi` | 中國象棋 | `characters/live2d_carrot.png`（綠髮卡洛特）、`characters/live2d_aubergine.png` | The green-haired young scholar Carrot and the elegant black-haired professor Aubergine facing each other across a wooden Chinese chess board in a peaceful garden pavilion, round red and black chess pieces (plain discs, no readable characters), Carrot thinking with a hand on his chin, Aubergine smiling calmly, a river line on the board, falling petals, wide 16:9 landscape composition |
| `tetris` | 俄羅斯方塊對戰 | `characters/live2d_bobo.png`、`characters/live2d_carol.png` | The white bunny Bobo and Carol racing side by side as bright colorful falling block pieces rain down around them, Bobo catching a long block, Carol pointing excitedly, two tall block towers in the background, energetic arcade feeling, wide 16:9 landscape composition |
| `poker` | 德州撲克 | `characters/live2d_frenchie.png`、`characters/live2d_kiwi.png` | Croissant the gentleman French bulldog in a tiny bow tie and Kiwi the grey tabby cat with an orange scarf sitting across a green poker table, stacks of colorful chips, Croissant calmly sliding chips forward, Kiwi hiding her cards with a sly smile, soft spotlight, classy but cute, wide 16:9 landscape composition |
| `magic-fighter` | 魔法對戰 3D | `characters/mr_carrot_mage.webp`、`characters/wolf.webp` | Blond young mage Mr. Carrot flying a small carrot-shaped magic jet through bright blue sky, firing glowing orange magic bolts, a cartoon grey wolf on a purple bat-wing glider chasing him, floating islands and a crystal carrot castle below, dynamic action, wide 16:9 landscape composition |
| `fruit-havoc` | 水果極限闖關 | `characters/live2d_bobo.png`、`characters/live2d_carol.png` | The white bunny Bobo leaping between floating fruit platforms over a candy-colored obstacle course, a spring boxing glove, a banana slide and a watermelon cannon as cute traps, Carol cheering at a finish flag on the right, bright party game energy, wide 16:9 landscape composition |
| `bomberman` | 卡洛特炸彈人大作戰 | `characters/live2d_carrot.png`、`characters/live2d_bobo.png` | The green-haired young scientist Carrot and the white bunny Bobo riding a small friendly green dragon through a grid maze of soft brick blocks, cartoon carrot-shaped bombs with fizzing fuses, a puff of colorful smoke, playful not scary, top-down three-quarter view, wide 16:9 landscape composition |
| `qing-battle` | 青・新月戰線 | MSI 上 Godot 專案裡「青」的 Spine 角色圖或試玩截圖（`cards/card_qing_battle.jpg` 也可以） | The teal-haired magician girl Qing in a sleek dark coat aiming a glowing crescent-moon magic staff, a large crescent moon and falling star streaks behind her, sci-fi ruins with cover walls, cool teal and deep navy palette with bright cyan magic light, cinematic action shot, wide 16:9 landscape composition |
| `hong-plaza` | 紅・惡魔來襲的廣場（選做） | 現在的 `cards/card_hong_plaza.jpg`（主線新加的卡，已經不是 Live2D 圖） | The crimson-haired fighter girl Hong mid high-kick in a moonlit town plaza, a huge blood-red full moon behind her, shadowy demon knights closing in, deep crimson and black palette with warm lantern light, dynamic side-scrolling brawler action, wide 16:9 landscape composition |

`qing-battle` 的畫風可以比其他張帥氣一點，但仍要是 2D 插畫，不要像遊戲截圖。

## 3. 角色立繪（6 張，透明去背）

用在：牌桌座位（大老二、麻將、德州撲克）的說話立繪、俄羅斯方塊頭像、水果闖關選角與遊戲畫面、魔法對戰 2D 版主角。

- 規格：**直式 2:3**（提示詞最後加 `full body, standing, vertical 2:3 portrait`），全身入鏡，頭頂和腳底都留一點空間。
- **背景一定要純色、不要漸層、不要地面陰影**，腳本會自動把背景去掉變透明。背景色依角色挑和角色撞色最少的：
  - 洋紅幕：`solid flat pure magenta background (#FF00FF), no shadow, no floor`
  - 綠幕：`solid flat pure green background (#00FF00), no shadow, no floor`
- 姿勢：正面或微側 3/4、友善自信、手不要伸出畫面；俄羅斯方塊頭像會裁上半身，所以臉要清楚。

| 角色 id | 角色 | 背景 | 參考圖 | 提示詞（接在共用開頭後面） |
|---|---|---|---|---|
| `carrot` | 新卡洛特（首席魔法學者，綠髮） | 洋紅 | `characters/live2d_carrot.png`；Drive `綠髮卡洛特_閉嘴無配件_TPose_正面.png` | The green-haired young scholar Carrot in an olive explorer vest and brown boots, one hand raised with a small orange magic spark, friendly confident smile |
| `carol` | 新卡洛兒（甜美守護者） | 洋紅 | `characters/live2d_carol.png`；Drive `new_carol_s_wave.png` 等 new_carol 系列 | Carol, a cheerful girl with long orange twin tails and a carrot hair clip, orange and white outfit with green carrot-leaf boots, waving with a bright smile |
| `aubergine` | 新歐蓓樂希（星象牌理教授） | 綠 | `characters/live2d_aubergine.png` | Aubergine, an elegant woman with long wavy black hair, deep purple Victorian corset dress and black boots, holding a small glowing star card, calm mysterious smile |
| `bobo` | 兔子波波（軟萌冒險家） | 洋紅 | `characters/live2d_bobo.png` | Bobo, a chubby fluffy white bunny with long ears and an orange neckerchief, hugging a big carrot with green leaves, happy sparkling eyes |
| `frenchie` | 可頌（鬥牛犬紳士） | 洋紅 | `characters/live2d_frenchie.png` | Croissant, a fawn French bulldog gentleman standing upright on two legs, green collar with a tiny carrot charm and a small bow tie, polite confident pose |
| `kiwi` | 奇異貓（機靈小美短） | 洋紅 | `characters/live2d_kiwi.png` | Kiwi, a grey American shorthair tabby cat with big green eyes standing upright on two legs, wearing an orange knitted carrot scarf, playful clever grin |

只上傳角色本人的參考圖就好；舊立繪是 Live2D 截圖，只拿來對造型，不要照它的 3D 質感畫。

## 4. 分享預覽圖（1 張）

貼連結到 LINE、Facebook、Discord 時顯示的大圖。

| id | 規格 | 參考圖 | 提示詞（接在共用開頭後面） |
|---|---|---|---|
| `og/cover`（存成 `art_inbox/og/cover.png`） | 橫式約 1.9:1（提示詞加 `wide 1.91:1 banner composition`），成品 1200×630 | 第 3 節的 6 張新立繪（生好後再生這張） | Group key visual of Carrot Games: Carrot, Carol, Aubergine, Bobo, Croissant and Kiwi gathered happily in front of a festive game hall in Carrot Town, playing cards, mahjong tiles and falling colorful blocks floating around them like confetti, characters spread across the right two-thirds, calmer sky on the left third, wide 1.91:1 banner composition |

## 5. 交付清單

```
art_inbox/
  cards/carrot-town.png  big-two.png  mahjong.png  xiangqi.png  tetris.png
        poker.png  magic-fighter.png  fruit-havoc.png  bomberman.png  qing-battle.png  （選做）hong-plaza.png
  characters/carrot.png  carol.png  aubergine.png  bobo.png  frenchie.png  kiwi.png
  og/cover.png
```
跑完腳本後會出現（這些要 commit）：
```
public/assets/images/v2/cards/<id>.webp        800×450
public/assets/images/v2/characters/<id>.webp   高 720、透明
public/assets/images/og-cover.jpg              1200×630
src/config/art-ready.js                        已換上的 id 清單
```

## 6. 程式這邊已經做好的事（給 MSI 參考）

- `src/config/art.js` 統一管理所有小圖路徑；首頁卡片、牌桌立繪、俄羅斯方塊頭像、水果闖關、魔法對戰都改從這裡拿圖。
- 新圖載入失敗會自動退回舊圖。
- 舊圖先轉成 WebP（卡片每張約 260KB → 20KB），新圖來之前網站也變快。
