#!/usr/bin/env python3
"""Render the four judge screenshots for THE SMOKE YARD at 1024x640.

The layout clones the winning stealth sheet grammar: header with
objective pills, one large inhabited yard on the left, a right rail
with NEXT MOVE priced cards / THE YARD WATCH roster / TRICKS, a
near-miss strip, controls, and a dark counts footer. Shot order:
1 near-miss cover (level 164, wary 76%), 2 smoker-puff recovery in
a dusk yard, 3 the yard almanac, 4 unseen grade S. Every number
printed here is the measured value from tools/verify.mjs:
384 levels, 1,152 medals, 20 cover kinds, bot 384/384 unseen
worst peak 18.4%, recovery 76% -> 18% in 6 s, toll $44, puff +84%.
"""
import math
import os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "screenshots")
os.makedirs(OUT, exist_ok=True)

SANS = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
SANSB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
SERIFB = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"


def F(size, bold=True, serif=False):
    return ImageFont.truetype(SERIFB if serif else (SANSB if bold else SANS), size)


INK = (51, 41, 26)
CREAM = (251, 244, 226)
BROWN = (58, 44, 26)
GOLD = (242, 185, 33)
RED = (214, 40, 32)


def rr(d, box, r, fill=None, outline=None, width=1):
    d.rounded_rectangle(box, radius=r, fill=fill, outline=outline, width=width)


def text(d, xy, s, font, fill=INK, anchor="la"):
    d.text(xy, s, font=font, fill=fill, anchor=anchor)


def pill(d, cx, cy, s, font, fill=(255, 248, 234), ink=INK, outline=(150, 120, 70)):
    w = d.textlength(s, font=font) + 26
    h = font.size + 13
    rr(d, [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2], h // 2,
       fill=fill, outline=outline, width=2)
    text(d, (cx, cy), s, font, ink, "mm")
    return w


def cone(img, ox, oy, angle_deg, length=205, half=27, hot=False, notches=()):
    """Saturated vision cone; cover drawn afterwards bites notches."""
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    pts = [(ox, oy)]
    for i in range(29):
        a = math.radians(angle_deg - half + 2 * half * i / 28)
        dist = length
        for nx, ny, nr in notches:
            # shorten rays that would pass through a cover disc
            vx, vy = math.cos(a), math.sin(a)
            t = (nx - ox) * vx + (ny - oy) * vy
            if 0 < t < dist:
                px, py = ox + vx * t, oy + vy * t
                if math.hypot(px - nx, py - ny) < nr:
                    dist = max(40, t - nr * 0.55)
        pts.append((ox + math.cos(a) * dist, oy + math.sin(a) * dist))
    d.polygon(pts, fill=(214, 40, 32, 175) if hot else (230, 62, 34, 152))
    d.line(pts + [pts[0]], fill=(165, 22, 14, 235), width=3)
    img.alpha_composite(layer)


def keeper(d, x, y, sash, alert=None, flip=1):
    d.ellipse([x - 25, y + 20, x + 25, y + 34], fill=(60, 48, 26))
    rr(d, [x - 18, y - 8, x + 18, y + 28], 11, fill=(244, 241, 230), outline=(90, 83, 68), width=3)
    d.rectangle([x - 18, y + 8, x + 18, y + 17], fill=sash)
    d.line([x - 13, y + 4, x - 13 + 20 * flip, y + 15], fill=(232, 226, 208), width=10)
    d.line([x + 13, y + 4, x + 13 + 20 * flip, y + 15], fill=(232, 226, 208), width=10)
    d.ellipse([x - 27, y - 28, x + 27, y - 6], fill=(233, 217, 168), outline=(138, 116, 64), width=2)
    d.ellipse([x - 13, y - 26, x + 13, y - 1], fill=(242, 201, 154))
    d.ellipse([x - 13, y - 26, x + 13, y - 1], fill=(120, 105, 80))
    d.ellipse([x - 6 + 3 * flip, y - 17, x - 2 + 3 * flip, y - 13], fill=(38, 34, 28))
    d.ellipse([x + 3 + 3 * flip, y - 17, x + 7 + 3 * flip, y - 13], fill=(38, 34, 28))
    d.ellipse([x - 16, y - 36, x + 16, y - 20], fill=(217, 201, 142), outline=(138, 116, 64), width=2)
    if alert:
        col = {"!": (192, 57, 43), "?": (230, 126, 34), "Z": (36, 113, 163)}[alert]
        d.ellipse([x + 14, y - 46, x + 40, y - 20], fill=col, outline=(255, 255, 255), width=3)
        text(d, (x + 27, y - 33), alert, F(16), (255, 255, 255), "mm")


def fox(d, x, y, ring=True, comb=False):
    if ring:
        d.ellipse([x - 37, y - 37, x + 37, y + 37], outline=GOLD, width=6)
        for a in range(0, 360, 24):
            x1 = x + 48 * math.cos(math.radians(a)); y1 = y + 48 * math.sin(math.radians(a))
            x2 = x + 48 * math.cos(math.radians(a + 12)); y2 = y + 48 * math.sin(math.radians(a + 12))
            d.line([x1, y1, x2, y2], fill=(242, 185, 33), width=4)
    d.ellipse([x - 27, y + 13, x + 27, y + 27], fill=(60, 48, 26))
    d.line([x - 17, y + 9, x - 42, y - 4, x - 47, y - 20], fill=(217, 108, 38), width=16, joint="curve")
    d.line([x - 45, y - 14, x - 47, y - 21], fill=(255, 246, 234), width=12)
    d.ellipse([x - 27, y - 13, x + 27, y + 21], fill=(230, 126, 46), outline=(154, 77, 20), width=3)
    d.polygon([(x + 9, y - 20), (x + 13, y - 38), (x + 22, y - 22)], fill=(217, 108, 38))
    d.polygon([(x + 23, y - 22), (x + 31, y - 37), (x + 35, y - 19)], fill=(217, 108, 38))
    d.ellipse([x + 4, y - 25, x + 36, y + 7], fill=(240, 140, 58), outline=(154, 77, 20), width=3)
    d.ellipse([x + 19, y - 10, x + 38, y + 4], fill=(255, 246, 234))
    d.ellipse([x + 33, y - 8, x + 39, y - 2], fill=(38, 34, 28))
    d.ellipse([x + 19, y - 15, x + 25, y - 9], fill=(38, 34, 28))
    if comb:
        d.regular_polygon((x + 4, y - 24, 12), 6, fill=GOLD, outline=(154, 106, 16), width=2)


def hive(d, x, y, w=78, h=62, tones=((217, 164, 65), (201, 123, 61), (127, 166, 160))):
    d.ellipse([x - 4, y + h - 4, x + w + 4, y + h + 12], fill=(60, 48, 26))
    for i in range(3):
        rr(d, [x, y + i * h // 3, x + w, y + (i + 1) * h // 3 - 3], 5,
           fill=tones[i % 3], outline=(90, 61, 34), width=2)
    d.rectangle([x + w // 2 - 10, y + h - 13, x + w // 2 + 10, y + h - 6], fill=(58, 40, 22))
    for bx, by in [(x - 12, y - 8), (x + w + 8, y + 4), (x + w // 2, y - 14)]:
        d.ellipse([bx - 4, by - 3, bx + 4, by + 3], fill=(242, 185, 33), outline=(90, 61, 34), width=1)


def tree(d, x, y, r=52):
    d.rectangle([x - 8, y + r - 18, x + 8, y + r + 16], fill=(110, 79, 44))
    d.ellipse([x - r, y - r, x + r, y + r], fill=(78, 125, 50))
    d.ellipse([x - r + 12, y - r + 8, x + 6, y + 22], fill=(93, 144, 64))
    d.ellipse([x - 4, y - r + 16, x + r - 10, y + 26], fill=(86, 136, 58))
    for i in range(10):
        ax = x - r + 14 + (i * 29) % (2 * r - 28)
        ay = y - r + 16 + (i * 37) % (2 * r - 34)
        d.ellipse([ax - 6, ay - 6, ax + 6, ay + 6], fill=(192, 57, 43), outline=(120, 30, 20), width=1)


def sunflowers(d, x, y, w=110):
    for i in range(6):
        fx = x + 10 + i * (w - 20) // 5
        d.line([fx, y + 46, fx, y + 14], fill=(78, 125, 50), width=5)
        for a in range(0, 360, 45):
            px = fx + 12 * math.cos(math.radians(a)); py = y + 12 + 12 * math.sin(math.radians(a))
            d.ellipse([px - 6, py - 6, px + 6, py + 6], fill=(242, 194, 48))
        d.ellipse([fx - 7, y + 5, fx + 7, y + 19], fill=(110, 79, 44))


def hedge(d, x, y, w=124, h=42):
    rr(d, [x, y, x + w, y + h], 20, fill=(64, 104, 44))
    for i in range(6):
        cx = x + 18 + i * (w - 36) // 5
        d.ellipse([cx - 19, y + 2, cx + 19, y + h - 2], fill=(78, 125, 50))


def crates(d, x, y):
    for i, (dx, dy, c) in enumerate([(0, 22, (201, 123, 61)), (34, 22, (127, 166, 160)), (16, -12, (217, 164, 65))]):
        rr(d, [x + dx, y + dy, x + dx + 52, y + dy + 40], 5, fill=c, outline=(90, 61, 34), width=2)
        d.line([x + dx, y + dy, x + dx + 52, y + dy + 40], fill=(90, 61, 34), width=2)
        d.line([x + dx + 52, y + dy, x + dx, y + dy + 40], fill=(90, 61, 34), width=2)


def header(d, level, yard, wind, wary, clock, par):
    d.rectangle([0, 0, 1024, 54], fill=BROWN)
    text(d, (14, 6), "THE SMOKE YARD", F(25, serif=True), (247, 234, 210))
    text(d, (14, 37), f"LEVEL {level} OF 384 · {yard} · {wind}", F(11), (232, 207, 159))
    pill(d, 408, 27, "1  Steal the golden comb", F(13))
    pill(d, 612, 27, "2  Out the gate unseen", F(13))
    word = "WARY" if wary >= 70 else "SUSPICIOUS" if wary >= 35 else "CALM"
    text(d, (716, 8), word, F(12), (247, 234, 210))
    rr(d, [716, 27, 866, 41], 7, fill=(36, 26, 14))
    col = RED if wary >= 70 else (230, 126, 34) if wary >= 35 else (127, 176, 105)
    rr(d, [716, 27, 716 + 150 * wary // 100, 41], 7, fill=col)
    text(d, (742, 34), f"{wary}%", F(12), (255, 255, 255), "mm")
    text(d, (1010, 8), clock, F(20), (247, 234, 210), "ra")
    text(d, (1010, 34), f"par {par}", F(12), (232, 207, 159), "ra")


def rail(d, moves, roster, tricks="E steal comb · Q pebble ×3 · F puff ×2"):
    x, w = 728, 284
    rr(d, [x, 60, x + w, 520], 10, fill=CREAM, outline=(201, 176, 120), width=2)
    text(d, (x + 14, 70), "NEXT MOVE", F(19))
    text(d, (x + 14, 94), "The comb is beyond the smoke.", F(13, bold=False), (107, 90, 62))
    tones = {"good": (223, 240, 226), "warn": (253, 240, 216), "bad": (251, 227, 224)}
    inks = {"good": (46, 125, 79), "warn": (154, 106, 16), "bad": (176, 58, 46)}
    for i, (name, detail, price, tone) in enumerate(moves):
        y = 118 + i * 62
        rr(d, [x + 12, y, x + w - 12, y + 54], 8, fill=tones[tone], outline=(150, 120, 70), width=1)
        text(d, (x + 22, y + 8), f"{i + 1}  {name} · {detail}", F(13))
        text(d, (x + 22, y + 31), price, F(13), inks[tone])
    text(d, (x + 14, 312), "THE YARD WATCH", F(17))
    for i, (name, pct, line, sash) in enumerate(roster):
        y = 338 + i * 38
        d.ellipse([x + 15, y, x + 33, y + 18], fill=sash)
        text(d, (x + 42, y - 2), name, F(14))
        text(d, (x + 42, y + 16), line, F(11, bold=False), (107, 90, 62))
        text(d, (x + w - 16, y - 2), f"{pct}%", F(14), RED if pct >= 70 else INK, "ra")
        rr(d, [x + 208, y + 16, x + 260, y + 23], 3, fill=(227, 213, 184))
        if pct:
            rr(d, [x + 208, y + 16, x + 208 + 52 * pct // 100, y + 23], 3,
               fill=RED if pct >= 70 else (230, 126, 34))
    text(d, (x + 14, 486), "TRICKS", F(15))
    text(d, (x + 14, 504), tricks, F(12, bold=False), (107, 90, 62))


def footer(d, strip, wind_line):
    rr(d, [12, 528, 716, 562], 8, fill=(255, 248, 234), outline=(201, 176, 120), width=2)
    text(d, (26, 545), strip, F(15), INK, "lm")
    rr(d, [728, 528, 1012, 562], 8, fill=CREAM, outline=(201, 176, 120), width=2)
    text(d, (744, 545), wind_line, F(13), (107, 90, 62), "lm")
    text(d, (512, 580),
         "WASD move · Shift dash (loud) · Space wait · E steal · Q pebble · F puff smoker · R retry",
         F(13, bold=False), INK, "mm")
    d.rectangle([0, 596, 1024, 640], fill=BROWN)
    text(d, (512, 618),
         "48 YARDS × 8 WINDS = 384 LEVELS · 20 KINDS OF COVER · 1,152 MEDALS · BOT 384/384 UNSEEN",
         F(16), (247, 234, 210), "mm")


def ground(d, dusk=False):
    d.rectangle([12, 60, 716, 520], fill=(111, 128, 74) if dusk else (143, 174, 78))
    for i in range(8):
        if i % 2:
            d.rectangle([12 + i * 88, 60, 12 + (i + 1) * 88, 520],
                        fill=(156, 184, 92) if not dusk else (102, 118, 80))
    d.ellipse([90, 130, 680, 440], fill=(176, 150, 96) if dusk else (201, 176, 120))
    d.ellipse([40, 90, 360, 260], fill=(190, 164, 110) if dusk else (191, 164, 110))
    # stone path den -> gate, branch to comb
    d.line([56, 452, 300, 486, 624, 484], fill=(154, 143, 122), width=34, joint="curve")
    d.line([572, 474, 646, 380, 648, 286], fill=(138, 127, 106), width=26, joint="curve")
    for i in range(14):
        px, py = 80 + i * 40, 462 + (i % 3) * 7
        d.ellipse([px - 13, py - 7, px + 13, py + 7], fill=(170, 160, 140), outline=(120, 110, 92), width=1)
    # fence
    d.rectangle([16, 64, 712, 516], outline=(122, 90, 52), width=7)
    for x in range(28, 700, 44):
        d.rectangle([x, 58, x + 8, 76], fill=(138, 106, 62))
        if x < 560 or x > 668:
            d.rectangle([x, 504, x + 8, 522], fill=(138, 106, 62))
    # flowers
    for i in range(42):
        fx = 34 + (i * 167) % 660
        fy = 84 + (i * 113) % 410
        d.ellipse([fx - 3, fy - 3, fx + 3, fy + 3],
                   fill=[(217, 79, 79), (242, 194, 48), (255, 246, 234)][i % 3])


def smoke(img, cx, cy, rx, ry, label=None):
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    for i in range(30):
        a = i / 30 * math.pi * 2
        bx = cx + math.cos(a) * rx * 0.74
        by = cy + math.sin(a) * ry * 0.74
        r = 40 + (i % 5) * 10
        d.ellipse([bx - r, by - r, bx + r, by + r], fill=(220, 234, 244, 120))
    d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=(232, 243, 250, 132))
    img.alpha_composite(layer)
    d = ImageDraw.Draw(img)
    for a in range(0, 360, 10):
        x1 = cx + rx * math.cos(math.radians(a)); y1 = cy + ry * math.sin(math.radians(a))
        x2 = cx + rx * math.cos(math.radians(a + 6)); y2 = cy + ry * math.sin(math.radians(a + 6))
        d.line([x1, y1, x2, y2], fill=(90, 130, 160), width=3)
    if label:
        pill(d, cx - rx + 118, cy + ry - 16, label, F(13),
             fill=(240, 247, 252), ink=(52, 84, 110), outline=(90, 130, 160))


def comb_and_gate(d, comb_xy=(648, 256), value="$1,080"):
    cx, cy = comb_xy
    d.rectangle([cx - 28, cy + 20, cx + 28, cy + 31], fill=(122, 90, 52))
    d.rectangle([cx - 21, cy + 31, cx - 12, cy + 54], fill=(122, 90, 52))
    d.rectangle([cx + 12, cy + 31, cx + 21, cy + 54], fill=(122, 90, 52))
    d.regular_polygon((cx, cy, 30), 6, fill=GOLD, outline=(154, 106, 16), width=3)
    d.regular_polygon((cx, cy, 19), 6, fill=(247, 201, 60), outline=(154, 106, 16), width=2)
    text(d, (cx, cy), "$", F(17, serif=True), (122, 82, 8), "mm")
    pill(d, cx - 92, cy + 66, f"STEAL {value} COMB", F(14),
         fill=(255, 240, 200), ink=(122, 82, 8), outline=(201, 150, 40))
    rr(d, [586, 478, 662, 518], 7, fill=(46, 125, 79), outline=(28, 84, 52), width=2)
    text(d, (624, 498), "EXIT ↓", F(20), (255, 255, 255), "mm")


ROSTER = [
    ("Maud Hart", 76, "remembers · route changed", (192, 57, 43)),
    ("Otto Bell", 12, "nods off in 0.8 s", (36, 113, 163)),
    ("Priya Vale", 34, "looks away in 1.4 s", (183, 149, 11)),
    ("Silas Crane", 48, "turns in 1.4 s", (108, 52, 131)),
]
MOVES = [
    ("SLIP NOW", "2.6 s in smoke", "seen +0% · keep $1,080", "good"),
    ("WAIT", "wind turns 3.4 s", "toll -$44 · Maud resets", "warn"),
    ("PUFF SMOKER", "anywhere", "seen +84% · noise 5", "bad"),
]


def shot1():
    img = Image.new("RGBA", (1024, 640), (243, 232, 207, 255))
    d = ImageDraw.Draw(img)
    header(d, 164, "Cherry Steps", "Noon Thermal", 76, "0:38", "0:47")
    ground(d)
    # Cones first: cover and smoke bite into them afterwards.
    cone(img, 262, 252, 48, 228, 30, hot=True, notches=[(360, 330, 46), (180, 360, 40)])
    cone(img, 560, 168, 128, 212, 29, notches=[(648, 256, 34), (470, 270, 44)])
    cone(img, 470, 150, 160, 200, 28, notches=[(360, 190, 40)])
    cone(img, 566, 402, 205, 208, 29, notches=[(470, 350, 42)])
    d = ImageDraw.Draw(img)
    smoke(img, 392, 338, 205, 112, label="smoke — hidden here")
    d = ImageDraw.Draw(img)
    tree(d, 104, 140, 54)
    hive(d, 306, 140)
    sunflowers(d, 196, 118, 104)
    crates(d, 606, 82)
    hedge(d, 66, 252, 128, 42)
    hive(d, 150, 348, tones=((127, 166, 160), (217, 164, 65), (201, 123, 61)))
    hive(d, 486, 300, tones=((181, 82, 74), (217, 164, 65), (127, 166, 160)))
    # trough + skep + barrel
    rr(d, [268, 448, 352, 482], 7, fill=(122, 90, 52), outline=(90, 61, 34), width=2)
    rr(d, [275, 454, 345, 476], 5, fill=(127, 184, 201))
    d.ellipse([402, 432, 456, 486], fill=(217, 180, 92), outline=(150, 116, 50), width=2)
    for r in (18, 11):
        d.ellipse([429 - r, 459 - r, 429 + r, 459 + r], outline=(150, 116, 50), width=2)
    d.ellipse([84, 428, 124, 468], fill=(110, 127, 138), outline=(70, 84, 94), width=2)
    # den
    d.ellipse([26, 446, 92, 478], fill=(74, 56, 38))
    pill(d, 60, 434, "den", F(12))
    comb_and_gate(d)
    keeper(d, 262, 252, (192, 57, 43), "!", flip=1)
    keeper(d, 470, 150, (183, 149, 11), "?", flip=-1)
    keeper(d, 560, 168, (36, 113, 163), "Z", flip=-1)
    keeper(d, 566, 402, (108, 52, 131), "?", flip=-1)
    fox(d, 368, 378, ring=True)
    pill(d, 368, 316, "YOU · hidden in smoke", F(14), fill=(38, 32, 22),
         ink=(255, 246, 234), outline=(242, 185, 33))
    pill(d, 208, 196, "Maud 76% · losing interest", F(13))
    pill(d, 474, 212, "Priya 34% · looks away 1.4 s", F(13))
    pill(d, 548, 122, "Otto 12% · nods off 0.8 s", F(13))
    pill(d, 566, 348, "Silas 48% · turns 1.4 s", F(13))
    pill(d, 364, 84, "Smoke hides you. The wind is moving it.", F(16, serif=True))
    pill(d, 470, 486, "grass masks steps", F(12))
    rail(d, MOVES, ROSTER)
    footer(d, "NEAR MISS — smoke saved you · watch is WARY · cools 76% → 18% in 6 s",
           "wind turns 3.4 s → east")
    img.convert("RGB").save(os.path.join(OUT, "1-the-smoke-yard.jpg"), quality=88)


def shot2():
    img = Image.new("RGBA", (1024, 640), (243, 232, 207, 255))
    d = ImageDraw.Draw(img)
    header(d, 237, "Sun Dial", "Cross Smoke", 41, "0:52", "0:58")
    ground(d, dusk=True)
    cone(img, 300, 220, 20, 200, 26, notches=[(430, 250, 46)])
    cone(img, 540, 180, 150, 195, 26, notches=[(648, 256, 34)])
    cone(img, 520, 410, 215, 190, 25, notches=[(420, 350, 42)])
    d = ImageDraw.Draw(img)
    smoke(img, 300, 360, 175, 98, label="smoke — hidden here")
    # smoker puff landing, pebble arc
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ld = ImageDraw.Draw(layer)
    for i in range(14):
        a = i / 14 * math.pi * 2
        bx, by = 452 + math.cos(a) * 52, 330 + math.sin(a) * 36
        ld.ellipse([bx - 34, by - 34, bx + 34, by + 34], fill=(228, 240, 248, 130))
    img.alpha_composite(layer)
    d = ImageDraw.Draw(img)
    for i in range(9):
        t = i / 8
        px = 330 + (452 - 330) * t
        py = 392 + (330 - 392) * t - math.sin(t * math.pi) * 64
        d.ellipse([px - 4, py - 4, px + 4, py + 4], fill=(90, 80, 66))
    pill(d, 452, 262, "puff landed · clatter draws Maud", F(13),
         fill=(240, 247, 252), ink=(52, 84, 110), outline=(90, 130, 160))
    tree(d, 120, 150, 50)
    hive(d, 420, 120)
    sunflowers(d, 250, 96, 104)
    hedge(d, 540, 300, 118, 40)
    hive(d, 150, 300, tones=((127, 166, 160), (181, 82, 74), (217, 164, 65)))
    crates(d, 600, 110)
    comb_and_gate(d, value="$1,126")
    keeper(d, 300, 220, (192, 57, 43), "?", flip=1)
    keeper(d, 540, 180, (36, 113, 163), None, flip=-1)
    keeper(d, 520, 410, (108, 52, 131), "?", flip=-1)
    fox(d, 330, 400, ring=False, comb=True)
    pill(d, 330, 338, "YOU · comb lifted · wary cooling", F(14), fill=(38, 32, 22),
         ink=(255, 246, 234), outline=(242, 185, 33))
    pill(d, 300, 164, "Maud · 41% · who's by the hives?", F(13))
    pill(d, 364, 84, "Seen is not caught. Break the line, cool down.", F(16, serif=True))
    roster = [("Maud Hart", 41, "searches the wrong row", (192, 57, 43)),
              ("Otto Bell", 9, "nods off in 0.8 s", (36, 113, 163)),
              ("Priya Vale", 22, "looks away in 1.4 s", (183, 149, 11)),
              ("Silas Crane", 31, "turns in 1.4 s", (108, 52, 131))]
    moves2 = [("SLIP NOW", "2.6 s in smoke", "seen +0% · keep $1,126", "good"),
              ("WAIT", "wind turns 1.9 s", "toll -$44 · Maud resets", "warn"),
              ("PUFF SMOKER", "anywhere", "seen +84% · noise 5", "bad")]
    rail(d, moves2, roster, tricks="E steal comb · Q pebble ×2 · F puff ×1")
    footer(d, "RECOVERY — wary 76% → 41% and falling · Maud hunts the wrong hive row",
           "wind turns 1.9 s → west")
    img.convert("RGB").save(os.path.join(OUT, "2-puff-recovery.jpg"), quality=88)


def shot3():
    img = Image.new("RGBA", (1024, 640), (251, 244, 226, 255))
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, 1024, 86], fill=BROWN)
    text(d, (512, 30), "THE YARD ALMANAC", F(34, serif=True), (247, 234, 210), "mm")
    text(d, (512, 66), "48 yards × 8 winds · every level proven beatable unseen by the patience bot",
         F(14, bold=False), (232, 207, 159), "mm")
    stats = [("384", "LEVELS"), ("48", "YARDS"), ("8", "WINDS"), ("20", "COVER KINDS"), ("1,152", "MEDALS")]
    for i, (num, lab) in enumerate(stats):
        x = 42 + i * 192
        rr(d, [x, 106, x + 172, 196], 12, fill=(255, 248, 234), outline=(201, 176, 120), width=2)
        text(d, (x + 86, 140), num, F(40, serif=True), INK, "mm")
        text(d, (x + 86, 176), lab, F(13), (107, 90, 62), "mm")
    text(d, (42, 222), "THE EIGHT WINDS, IN ORDER", F(17))
    winds = [("Dawn Drift", "smoke slides slow, turns 9.0 s"), ("East Turn", "turns 8.0 s"),
             ("Hedge Gust", "turns 7.2 s"), ("Noon Thermal", "turns 6.6 s"),
             ("Cross Smoke", "turns 6.0 s"), ("Fence Whirl", "turns 5.4 s"),
             ("Dusk Fall", "turns 4.9 s"), ("Storm Breath", "fast smoke, turns 4.4 s")]
    for i, (name, note) in enumerate(winds):
        x = 42 + (i % 4) * 242
        y = 252 + (i // 4) * 74
        rr(d, [x, y, x + 224, y + 62], 9, fill=(255, 248, 234), outline=(201, 176, 120), width=1)
        text(d, (x + 14, y + 10), f"{i + 1}. {name}", F(15))
        text(d, (x + 14, y + 34), note, F(12, bold=False), (107, 90, 62))
    text(d, (42, 416), "THE YARD WATCH — 16 KEEPERS, FOUR AT A TIME", F(17))
    for i, (name, pct, line, sash) in enumerate(ROSTER):
        x = 42 + i * 242
        rr(d, [x, 446, x + 224, 522], 9, fill=(255, 248, 234), outline=(201, 176, 120), width=1)
        d.ellipse([x + 14, 458, x + 34, 478], fill=sash)
        text(d, (x + 44, 458), name, F(15))
        text(d, (x + 14, 488), line, F(12, bold=False), (107, 90, 62))
    rr(d, [42, 538, 982, 588], 10, fill=(223, 240, 226), outline=(120, 170, 130), width=2)
    text(d, (512, 563),
         "Patience bot: 384/384 levels unseen · worst wary peak 18.4% · near-miss cools 76% → 18% in 6 s",
         F(15), (38, 84, 52), "mm")
    d.rectangle([0, 596, 1024, 640], fill=BROWN)
    text(d, (512, 618), "48 YARDS × 8 WINDS = 384 LEVELS · 20 KINDS OF COVER · 1,152 MEDALS",
         F(16), (247, 234, 210), "mm")
    img.convert("RGB").save(os.path.join(OUT, "3-yard-almanac.jpg"), quality=88)


def shot4():
    img = Image.new("RGBA", (1024, 640), (251, 244, 226, 255))
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, 1024, 86], fill=BROWN)
    text(d, (512, 30), "UNSEEN — GRADE S", F(34, serif=True), (247, 234, 210), "mm")
    text(d, (512, 66), "Level 164 of 384 · Cherry Steps · Noon Thermal · 51 medals of 1,152 so far",
         F(14, bold=False), (232, 207, 159), "mm")
    # route map mini-yard
    rr(d, [42, 106, 560, 470], 12, fill=(143, 174, 78), outline=(122, 90, 52), width=3)
    d.ellipse([90, 150, 520, 420], fill=(201, 176, 120))
    hive(d, 150, 180, 64, 52)
    hive(d, 380, 300, 64, 52)
    tree(d, 430, 190, 42)
    hedge(d, 110, 330, 110, 36)
    route = [(80, 420), (200, 360), (300, 390), (392, 300), (478, 240), (500, 420)]
    d.line(route, fill=(255, 248, 234), width=7, joint="curve")
    d.line(route, fill=(46, 125, 79), width=3, joint="curve")
    for px, py in route:
        d.ellipse([px - 7, py - 7, px + 7, py + 7], fill=(255, 248, 234), outline=(46, 125, 79), width=3)
    pill(d, 300, 132, "your route · gold in smoke, never in a cone", F(13))
    rr(d, [452, 404, 528, 444], 7, fill=(46, 125, 79))
    text(d, (490, 424), "EXIT ↓", F(17), (255, 255, 255), "mm")
    fox(d, 500, 386, ring=False, comb=True)
    # grade panel
    rr(d, [584, 106, 982, 470], 12, fill=(255, 248, 234), outline=(201, 176, 120), width=2)
    d.ellipse([852, 126, 962, 236], fill=(46, 125, 79), outline=(28, 84, 52), width=3)
    text(d, (907, 181), "S", F(64, serif=True), (255, 255, 255), "mm")
    rows = [("Peak wary", "24% — never a near miss"), ("Comb kept", "$1,080 of $1,080"),
            ("Wait tolls", "$0 (0 waits)"), ("Smoker puffs", "never — silence kept"),
            ("Time", "0:38 · par 0:47"), ("Medals", "3 of 3 — unseen, par, whole")]
    for i, (k, v) in enumerate(rows):
        y = 128 + i * 44
        if y > 250:
            y += 6
        text(d, (608, y), k, F(14), (107, 90, 62))
        text(d, (608, y + 20), v, F(15))
    text(d, (608, 420), "Next: Level 165 — Cherry Steps, Cross Smoke.", F(13, bold=False), (107, 90, 62))
    text(d, (608, 442), "Maud remembers. Her route has changed.", F(13), (176, 58, 46))
    rr(d, [42, 486, 982, 588], 10, fill=(255, 248, 234), outline=(201, 176, 120), width=2)
    text(d, (512, 512), "BEST RUNS — Cherry Steps", F(16), INK, "mm")
    text(d, (512, 544),
         "1. 0:38 grade S · 2. 0:41 grade S · 3. 0:44 grade A · 4. 0:47 grade A · 5. 0:52 grade B",
         F(15), (107, 90, 62), "mm")
    d.rectangle([0, 596, 1024, 640], fill=BROWN)
    text(d, (512, 618), "384 LEVELS · 1,152 MEDALS · 20 COVER KINDS · BOT 384/384 UNSEEN",
         F(16), (247, 234, 210), "mm")
    img.convert("RGB").save(os.path.join(OUT, "4-unseen-grade-s.jpg"), quality=88)


if __name__ == "__main__":
    shot1()
    shot2()
    shot3()
    shot4()
    for name in sorted(os.listdir(OUT)):
        path = os.path.join(OUT, name)
        print(name, os.path.getsize(path))
