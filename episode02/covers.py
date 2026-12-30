#!/usr/bin/env python3
"""Compose la miniature 1280x720 à partir des rendus Three.js."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = Path(__file__).resolve().parent
IMG = ROOT / "images"
YT = ROOT / "youtube"
YT.mkdir(exist_ok=True)
W, H = 1280, 720


def font(size):
    return ImageFont.truetype("/System/Library/Fonts/Supplemental/Impact.ttf", size)


def cover(img, w, h):
    r = max(w / img.width, h / img.height)
    im = img.resize((int(img.width * r + 0.5), int(img.height * r + 0.5)), Image.LANCZOS)
    x = (im.width - w) // 2
    y = (im.height - h) // 2
    return im.crop((x, y, x + w, y + h))


def bolt(draw, dx=0, dy=0, scale=1.0, fill=(255, 226, 40), outline=(15, 15, 15), width=12):
    pts = [(650, 0), (760, 0), (700, 150), (780, 190), (640, 430), (710, 460), (580, 720),
           (480, 720), (590, 470), (520, 430), (650, 215), (575, 185)]
    pts = [((x * scale) + dx, (y * scale) + dy) for x, y in pts]
    draw.polygon(pts, fill=outline)
    # contour plus épais : redessine un polygone réduit
    cx = sum(p[0] for p in pts) / len(pts)
    cy = sum(p[1] for p in pts) / len(pts)
    inner = [(cx + (x - cx) * (1 - width / 420), cy + (y - cy) * (1 - width / 300)) for x, y in pts]
    draw.polygon(inner, fill=fill)


def label(draw, text, xy, size, fill, stroke=8, anchor="la"):
    f = font(size)
    draw.text(xy, text, font=f, fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=(12, 12, 12))


for choice,left,right,title in [('a',11,38,'TEMPS VOLÉ'),('b',0,100,'')]:
    a=cover(Image.open(f'preview{left:03}.jpg'),700,H)
    b=cover(Image.open(f'preview{right:03}.jpg'),700,H)
    dest=Image.new('RGB',(W,H))
    dest.paste(a,(0,0));dest.paste(b,(590,0))
    d=ImageDraw.Draw(dest);bolt(d)
    if title:label(d,title,(36,676),111,(255,225,33),10,'ls')
    dest.filter(ImageFilter.UnsharpMask(1.7,78,3)).save(YT/f'miniature-{choice}.jpg',quality=94)
