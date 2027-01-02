"""紅的 5 套服裝（art/outfit/kf、fd、bm、nc、dg）網頁瘦身：服裝整張貼圖縮成一半、動作精簡。

用法：python3 scripts/hong_outfit_half.py        （在 carrot-games 根目錄）

- 貼圖 2048×2048 → 1024×1024（在預乘 alpha 下縮，邊緣不發黑），WebP。遊戲裡紅只畫約 0.185 倍，縮一半仍有 2.7 倍餘裕。
- reg（每個部件在貼圖上的位置）同時乘 0.5。outfit.js 用 (reg ÷ 貼圖寬) 算 UV，兩邊一起減半，UV 完全一樣。
- 動作精簡：能用直線內插取代的關鍵影格拿掉（旋轉 0.15°、位移 0.5、縮放 0.002 以內），外觀不變。
- 做過的檔案 JSON 會帶 "half": 1，重跑會跳過；服裝重新匯出後（又變回 2048）再跑一次即可。
跑完記得把 index.html 的 window.HONG_V 加 1，玩家才不會拿到快取的舊圖配新 JSON。
"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parents[1] / 'public/games/hong-plaza/art/outfit'
KEYS = ['kf', 'fd', 'bm', 'nc', 'dg']
TOL = {'r': .15, 'p': .5, 's': .002}


def half(im):
    a = np.asarray(im.convert('RGBA'), np.float32) / 255.
    pm = np.concatenate([a[..., :3] * a[..., 3:4], a[..., 3:4]], -1)
    w, h = im.size[0] // 2, im.size[1] // 2
    pm = np.stack([np.asarray(Image.fromarray(pm[..., c]).resize((w, h), Image.LANCZOS), np.float32) for c in range(4)], -1)
    pm = np.clip(pm, 0, 1); al = pm[..., 3:4]
    rgb = np.where(al > 1e-4, pm[..., :3] / np.maximum(al, 1e-4), 0)
    return Image.fromarray((np.concatenate([np.clip(rgb, 0, 1), al], -1) * 255 + .5).astype(np.uint8), 'RGBA')


def dp(keys, tol):
    if len(keys) < 3: return keys
    K = np.array(keys, float); T, V = K[:, 0], K[:, 1:]
    keep = {0, len(T) - 1}; st = [(0, len(T) - 1)]
    while st:
        i, j = st.pop()
        if j - i < 2: continue
        u = ((T[i + 1:j] - T[i]) / max(T[j] - T[i], 1e-9))[:, None]
        e = np.abs(V[i + 1:j] - (V[i] * (1 - u) + V[j] * u)).max(1); k = int(e.argmax())
        if e[k] > tol: k += i + 1; keep.add(k); st += [(i, k), (k, j)]
    return [keys[i] for i in sorted(keep)]


for k in KEYS:
    jf, wf = OUT / f'{k}.json', OUT / f'{k}.webp'
    d = json.loads(jf.read_text(encoding='utf-8'))
    if d.get('half'): print(k, '已做過，跳過'); continue
    im = Image.open(wf); assert im.size == (2048, 2048), (k, im.size)
    b0 = wf.stat().st_size + jf.stat().st_size; n0 = n1 = 0
    d['reg'] = {n: [v * .5 for v in r] for n, r in d['reg'].items()}
    for A in d['anims'].values():
        for q in A['b'].values():
            for f, tol in TOL.items():
                if f in q: n0 += len(q[f]); q[f] = dp(q[f], tol); n1 += len(q[f])
    d['half'] = 1
    half(im).save(wf, 'WEBP', quality=90, method=6, alpha_quality=100)
    jf.write_text(json.dumps(d, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print(f'{k}: 檔案 {b0 / 1e6:.2f}MB → {(wf.stat().st_size + jf.stat().st_size) / 1e6:.2f}MB，關鍵影格 {n0} → {n1}，顯示記憶體 16MB → 4MB')
