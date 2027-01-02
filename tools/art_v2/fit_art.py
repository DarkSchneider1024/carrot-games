# -*- coding: utf-8 -*-
"""把 Gemini 網頁版生好的新小圖轉成網站要的規格，並登記到網站。

用法（在 repo 根目錄執行）：
    python tools/art_v2/fit_art.py            轉檔 + 登記 + 產生預覽圖
    python tools/art_v2/fit_art.py --check    只列出哪些圖還沒生

1. 把 Gemini 給的原圖（PNG 或 JPG，尺寸不拘）照檔名放進 art_inbox/：
       art_inbox/cards/<卡片id>.png         例：art_inbox/cards/big-two.png
       art_inbox/characters/<角色id>.png    例：art_inbox/characters/carol.png
       art_inbox/og/cover.png              分享圖
   id 清單見 docs/art-v2/README.md。art_inbox/ 不會進 git。
2. 執行本腳本，它會：
   - 卡片：從中間裁成 16:9，縮成 800×450 WebP → public/assets/images/v2/cards/<id>.webp
   - 角色：把純色背景（綠幕或洋紅幕，自動從四邊取色）去掉變透明，
           裁掉多餘空白，縮成高 720 WebP → public/assets/images/v2/characters/<id>.webp
           （原圖已經是透明 PNG 就直接用透明度）
   - 分享圖：裁成 1200×630 JPG → public/assets/images/og-cover.jpg
   - 依 v2 資料夾實際有的檔案重寫 src/config/art-ready.js（網站只換有新圖的那幾張）
   - 存一張預覽 art_inbox/_preview.png，角色放在棋盤格上方便看去背乾不乾淨
3. 看過預覽沒問題，再 commit、開 PR。
只需要 Pillow（pip install pillow）。
"""
import os
import sys
from PIL import Image, ImageDraw

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
INBOX = os.path.join(ROOT, 'art_inbox')
V2 = os.path.join(ROOT, 'public', 'assets', 'images', 'v2')
READY_JS = os.path.join(ROOT, 'src', 'config', 'art-ready.js')
OG_OUT = os.path.join(ROOT, 'public', 'assets', 'images', 'og-cover.jpg')

CARDS = ['carrot-town', 'big-two', 'mahjong', 'xiangqi', 'tetris', 'poker',
         'magic-fighter', 'fruit-havoc', 'bomberman', 'qing-battle']
CHARACTERS = ['carrot', 'carol', 'aubergine', 'bobo', 'frenchie', 'kiwi']
EXTS = ('.png', '.jpg', '.jpeg', '.webp')

CARD_SIZE = (800, 450)
CHAR_HEIGHT = 720
OG_SIZE = (1200, 630)


def find_source(kind, ident):
    for ext in EXTS:
        p = os.path.join(INBOX, kind, ident + ext)
        if os.path.exists(p):
            return p
    return None


def cover_crop(im, size):
    """等比縮放後從中間裁成指定尺寸（像 CSS object-fit: cover）。"""
    tw, th = size
    scale = max(tw / im.width, th / im.height)
    im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    left = (im.width - tw) // 2
    top = (im.height - th) // 2
    return im.crop((left, top, left + tw, top + th))


def border_key(im):
    """取四邊像素的中位數當背景色。"""
    w, h = im.size
    px = im.load()
    samples = []
    step = max(1, min(w, h) // 200)
    for x in range(0, w, step):
        samples.append(px[x, 0]); samples.append(px[x, h - 1])
    for y in range(0, h, step):
        samples.append(px[0, y]); samples.append(px[w - 1, y])
    return tuple(sorted(s[i] for s in samples)[len(samples) // 2] for i in range(3))


def key_out(im, inner=60.0, outer=130.0):
    """純色背景去背：離背景色越近越透明，半透明邊緣把背景色扣掉避免綠邊或粉邊。"""
    im = im.convert('RGB')
    key = border_key(im)
    kr, kg, kb = key
    out = []
    pixels = im.get_flattened_data() if hasattr(im, 'get_flattened_data') else im.getdata()
    for r, g, b in pixels:
        d = ((r - kr) ** 2 + (g - kg) ** 2 + (b - kb) ** 2) ** 0.5
        if d <= inner:
            out.append((0, 0, 0, 0))
            continue
        if d >= outer:
            out.append((r, g, b, 255))
            continue
        a = (d - inner) / (outer - inner)
        # 去掉混進來的背景色
        cr = min(255, max(0, round((r - (1 - a) * kr) / a)))
        cg = min(255, max(0, round((g - (1 - a) * kg) / a)))
        cb = min(255, max(0, round((b - (1 - a) * kb) / a)))
        out.append((cr, cg, cb, round(a * 255)))
    res = Image.new('RGBA', im.size)
    res.putdata(out)
    return res, key


def fit_character(src):
    im = Image.open(src)
    note = ''
    has_alpha = im.mode in ('RGBA', 'LA') or (im.mode == 'P' and 'transparency' in im.info)
    if has_alpha and im.convert('RGBA').getextrema()[3][0] < 250:
        im = im.convert('RGBA')
        note = '原圖已透明'
    else:
        # 先縮小再去背，比較快；留一點餘量給裁切
        im = im.convert('RGB')
        if im.height > CHAR_HEIGHT * 1.6:
            s = CHAR_HEIGHT * 1.6 / im.height
            im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        im, key = key_out(im)
        note = '背景色 #%02X%02X%02X 已去除' % key
    bbox = im.getchannel('A').point(lambda v: 255 if v > 16 else 0).getbbox()
    if not bbox:
        raise ValueError('去背後整張都透明了，請確認背景是單一純色')
    im = im.crop(bbox)
    pad = round(im.height * 0.02)
    canvas = Image.new('RGBA', (im.width + pad * 2, im.height + pad * 2), (0, 0, 0, 0))
    canvas.paste(im, (pad, pad))
    s = CHAR_HEIGHT / canvas.height
    canvas = canvas.resize((max(1, round(canvas.width * s)), CHAR_HEIGHT), Image.LANCZOS)
    return canvas, note


def write_ready():
    ready = []
    for kind, ids in (('cards', CARDS), ('characters', CHARACTERS)):
        for i in ids:
            if os.path.exists(os.path.join(V2, kind, i + '.webp')):
                ready.append(f'{kind}/{i}')
    lines = ['// 這個檔案由 tools/art_v2/fit_art.py 自動產生，請不要手改。',
             '// 列在這裡的 id 代表 public/assets/images/v2/ 已經有新圖，網站會改用新圖。',
             'export const ART_READY = new Set([']
    lines += [f"  '{r}'," for r in ready]
    lines.append(']);')
    with open(READY_JS, 'w', encoding='utf-8', newline='\n') as f:
        f.write('\n'.join(lines) + '\n')
    return ready


def checker(size, cell=16):
    bg = Image.new('RGB', size, (235, 235, 235))
    d = ImageDraw.Draw(bg)
    for y in range(0, size[1], cell):
        for x in range(0, size[0], cell):
            if (x // cell + y // cell) % 2:
                d.rectangle([x, y, x + cell - 1, y + cell - 1], fill=(200, 200, 200))
    return bg


def preview(items):
    if not items:
        return None
    cw, ch = 320, 200
    cols = 4
    rows = (len(items) + cols - 1) // cols
    sheet = Image.new('RGB', (cw * cols, (ch + 20) * rows), 'white')
    d = ImageDraw.Draw(sheet)
    for i, (label, im) in enumerate(items):
        x, y = (i % cols) * cw, (i // cols) * (ch + 20)
        t = im.copy()
        t.thumbnail((cw - 8, ch - 8))
        cell = checker((cw - 8, ch - 8)) if t.mode == 'RGBA' else Image.new('RGB', (cw - 8, ch - 8), 'white')
        if t.mode == 'RGBA':
            cell.paste(t, ((cell.width - t.width) // 2, (cell.height - t.height) // 2), t)
        else:
            cell.paste(t, ((cell.width - t.width) // 2, (cell.height - t.height) // 2))
        sheet.paste(cell, (x + 4, y + 4))
        d.text((x + 6, y + ch + 2), label, fill='black')
    out = os.path.join(INBOX, '_preview.png')
    sheet.save(out)
    return out


def main():
    check_only = '--check' in sys.argv
    os.makedirs(os.path.join(V2, 'cards'), exist_ok=True)
    os.makedirs(os.path.join(V2, 'characters'), exist_ok=True)

    missing, done, items, errors = [], [], [], []

    for i in CARDS:
        src = find_source('cards', i)
        if not src:
            missing.append(f'cards/{i}')
            continue
        if check_only:
            continue
        im = cover_crop(Image.open(src).convert('RGB'), CARD_SIZE)
        im.save(os.path.join(V2, 'cards', i + '.webp'), 'WEBP', quality=82, method=6)
        done.append(f'cards/{i}')
        items.append((f'cards/{i}', im))

    for i in CHARACTERS:
        src = find_source('characters', i)
        if not src:
            missing.append(f'characters/{i}')
            continue
        if check_only:
            continue
        try:
            im, note = fit_character(src)
        except Exception as e:  # noqa: BLE001
            errors.append(f'characters/{i}: {e}')
            continue
        im.save(os.path.join(V2, 'characters', i + '.webp'), 'WEBP', quality=88, method=6)
        done.append(f'characters/{i}（{note}）')
        items.append((f'characters/{i}', im))

    src = find_source('og', 'cover')
    if not src:
        missing.append('og/cover')
    elif not check_only:
        im = cover_crop(Image.open(src).convert('RGB'), OG_SIZE)
        im.save(OG_OUT, 'JPEG', quality=86, optimize=True, progressive=True)
        done.append('og/cover')
        items.append(('og/cover', im))

    if check_only:
        print('還沒放進 art_inbox 的圖：' if missing else '全部都有了')
        for m in missing:
            print('  -', m)
        return

    ready = write_ready()
    pv = preview(items)
    print(f'轉好 {len(done)} 張：')
    for d in done:
        print('  ✓', d)
    for e in errors:
        print('  ✗', e)
    if missing:
        print(f'還沒有原圖（網站先用舊圖）：{", ".join(missing)}')
    print(f'網站已登記 {len(ready)} 張新圖 → src/config/art-ready.js')
    if pv:
        print('預覽：', pv)


if __name__ == '__main__':
    main()
