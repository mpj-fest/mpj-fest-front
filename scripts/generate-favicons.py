"""Buat set favicon MPJ Fest dari logo vertikal (public/mpj-vertical-color.png).

Ikon diberi **lingkaran putih** sebagai dasar: logo MPJ berwarna hijau tua, sehingga di
tab browser bertema gelap (Chrome/Firefox dark mode) bentuknya menyatu dengan latar dan
nyaris tak terlihat. Lingkaran putih memberi kontras di tema terang maupun gelap.

Dua varian isi:
- **Emblem** (api/nyala) untuk ikon kecil 16/32/48/192 px — wordmark tidak terbaca.
- **Logo penuh** (emblem + wordmark) untuk apple-touch-icon 180 px dan ikon PWA 512 px.

Digambar 4x lalu diperkecil (supersampling) supaya tepi lingkaran halus.
"""
from PIL import Image, ImageDraw

SRC = "public/mpj-vertical-color.png"
SS = 4  # supersampling
WHITE = (255, 255, 255, 255)


def trim(img: Image.Image) -> Image.Image:
    alpha = img.getchannel("A")
    bbox = alpha.point(lambda v: 255 if v > 12 else 0).getbbox()
    return img.crop(bbox) if bbox else img


def split_emblem(img: Image.Image) -> Image.Image:
    """Ambil bagian atas logo (emblem) sampai celah kosong pertama sebelum wordmark."""
    alpha = img.getchannel("A")
    w, h = img.size
    row_ink = [alpha.crop((0, y, w, y + 1)).getbbox() is not None for y in range(h)]
    min_gap = max(3, int(h * 0.02))

    gaps, start = [], None
    for y, ink in enumerate(row_ink):
        if not ink and start is None:
            start = y
        elif ink and start is not None:
            if y - start >= min_gap and start > h * 0.15:  # jangan potong padding atas
                gaps.append((start, y))
            start = None

    if not gaps:
        return img

    # Celah pertama setelah emblem = batas emblem/wordmark
    return trim(img.crop((0, 0, w, gaps[0][0])))


def square_canvas(img: Image.Image, pad_ratio: float) -> Image.Image:
    side = max(img.size)
    canvas_side = int(round(side * (1 + pad_ratio * 2)))
    canvas = Image.new("RGBA", (canvas_side, canvas_side), (0, 0, 0, 0))
    canvas.paste(img, ((canvas_side - img.width) // 2, (canvas_side - img.height) // 2), img)
    return canvas


def _fit(img: Image.Image, box: int) -> Image.Image:
    """Perkecil gambar agar muat dalam kotak box x box (rasio dijaga)."""
    ratio = min(box / img.width, box / img.height)
    return img.resize((max(1, int(img.width * ratio)), max(1, int(img.height * ratio))), Image.LANCZOS)


def on_white_circle(logo: Image.Image, size: int, fill_ratio: float) -> Image.Image:
    """Ikon size x size: lingkaran putih penuh kanvas + logo di tengahnya."""
    big = size * SS
    disc = Image.new("RGBA", (big, big), (0, 0, 0, 0))
    ImageDraw.Draw(disc).ellipse((0, 0, big - 1, big - 1), fill=WHITE)

    inner = _fit(logo, int(round(big * fill_ratio)))
    disc.alpha_composite(inner, ((big - inner.width) // 2, (big - inner.height) // 2))
    return disc.resize((size, size), Image.LANCZOS)


def on_white_square(logo: Image.Image, size: int, fill_ratio: float) -> Image.Image:
    big = size * SS
    plate = Image.new("RGBA", (big, big), WHITE)

    inner = _fit(logo, int(round(big * fill_ratio)))
    plate.alpha_composite(inner, ((big - inner.width) // 2, (big - inner.height) // 2))
    return plate.resize((size, size), Image.LANCZOS)


full = square_canvas(trim(Image.open(SRC).convert("RGBA")), 0.02)
emblem = square_canvas(split_emblem(trim(Image.open(SRC).convert("RGBA"))), 0.04)

# ── Ikon kecil: emblem di atas lingkaran putih ──
on_white_circle(emblem, 48, 0.70).save("public/favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
on_white_circle(emblem, 32, 0.70).save("public/favicon-32x32.png")
on_white_circle(emblem, 16, 0.70).save("public/favicon-16x16.png")

# ── iOS: kotak putih (iOS membulatkan sudutnya sendiri), logo penuh ──
on_white_square(full, 180, 0.78).convert("RGB").save("public/apple-touch-icon.png")

# ── Android / PWA ──
on_white_circle(emblem, 192, 0.70).save("public/android-chrome-192x192.png")
on_white_circle(full, 512, 0.74).save("public/android-chrome-512x512.png")

print("favicon (lingkaran putih) dibuat — emblem:", emblem.size, "| penuh:", full.size)
