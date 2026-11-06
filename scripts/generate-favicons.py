"""Buat set favicon MPJ Fest dari logo vertikal (public/mpj-vertical-color.png).

Dua varian:
- **Emblem saja** (api/nyala) untuk ikon kecil 16/32/48 px — wordmark "media Pondok
  Jawa Timur" tidak terbaca di ukuran itu dan hanya jadi gumpalan.
- **Logo penuh** (emblem + wordmark) untuk apple-touch-icon 180 px dan ikon PWA 192/512 px.

Semua di-trim dari margin transparan lalu dipadankan ke kanvas persegi.
"""
from PIL import Image

SRC = "public/mpj-vertical-color.png"
PAD_RATIO = 0.06  # ruang kosong di sekeliling logo (proporsi sisi kanvas)


def trim(img: Image.Image) -> Image.Image:
    alpha = img.getchannel("A")
    bbox = alpha.point(lambda v: 255 if v > 12 else 0).getbbox()
    return img.crop(bbox) if bbox else img


def split_emblem(img: Image.Image) -> Image.Image:
    """Ambil bagian atas logo (emblem) sampai celah kosong terlebar sebelum wordmark."""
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
    cut = gaps[0][0]
    return trim(img.crop((0, 0, w, cut)))


def square_canvas(img: Image.Image, pad_ratio: float = PAD_RATIO) -> Image.Image:
    side = max(img.size)
    canvas_side = int(round(side * (1 + pad_ratio * 2)))
    canvas = Image.new("RGBA", (canvas_side, canvas_side), (0, 0, 0, 0))
    canvas.paste(img, ((canvas_side - img.width) // 2, (canvas_side - img.height) // 2), img)
    return canvas


full = square_canvas(trim(Image.open(SRC).convert("RGBA")))
emblem = square_canvas(split_emblem(trim(Image.open(SRC).convert("RGBA"))), pad_ratio=0.10)


def render(base: Image.Image, size: int, background=None) -> Image.Image:
    img = base.resize((size, size), Image.LANCZOS)
    if background is None:
        return img
    flat = Image.new("RGBA", (size, size), background)
    flat.alpha_composite(img)
    return flat


# ── Ikon kecil: emblem saja supaya tetap terbaca ──
render(emblem, 48).save(
    "public/favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)]
)
render(emblem, 32).save("public/favicon-32x32.png")
render(emblem, 16).save("public/favicon-16x16.png")

# ── iOS: logo penuh, latar putih (iOS tidak mendukung transparansi) ──
render(full, 180, (255, 255, 255, 255)).convert("RGB").save("public/apple-touch-icon.png")

# ── Android / PWA: logo penuh ──
render(full, 192).save("public/android-chrome-192x192.png")
render(full, 512).save("public/android-chrome-512x512.png")

print("favicon dibuat — emblem:", emblem.size, "| penuh:", full.size)
