#!/usr/bin/env python3
"""Generate Cask & Crown pixel-art scene, sprites, textures, logo and icon."""
from __future__ import annotations
import random
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "panel" / "assets"
ASSETS.mkdir(parents=True, exist_ok=True)
(ASSETS / "icons").mkdir(parents=True, exist_ok=True)

# palette
SKY_TOP = "#0d1625"
SKY_BOT = "#2a3b58"
HILL_FAR = "#18263c"
HILL_NEAR = "#142033"
PLASTER = "#e6d8bc"
PLASTER_SH = "#c8b496"
PLASTER_HL = "#f4e9d0"
BEAM = "#2a1c13"
BEAM_HL = "#483223"
ROOF = "#2f4159"
ROOF_HL = "#435a73"
ROOF_SH = "#1c2a3d"
AMBER = "#ffb84d"
AMBER_HL = "#ffe6a8"
AMBER_SH = "#d98a2e"
CREAM = "#f4ead2"
INK = "#2a1d15"
COPPER = "#b87333"
COPPER_HL = "#e6a45b"
COPPER_SH = "#74451c"
WOOD = "#5a3b22"
WOOD_SH = "#3a2516"
WOOD_HL = "#7b5334"
STONE = "#3d4a60"
STONE_HL = "#566478"
STONE_SH = "#2b3548"
GRASS = "#283d2f"
GRASS_HL = "#3e5d45"
GRASS_SH = "#1b2a20"
MOON = "#ffe6b0"

def rgb(hexstr: str) -> tuple[int, int, int]:
    s = hexstr.lstrip("#")
    return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16))

def rect(d: ImageDraw.ImageDraw, x: int, y: int, w: int, h: int, c: str) -> None:
    d.rectangle([x, y, x + w - 1, y + h - 1], fill=rgb(c))

def px(d: ImageDraw.ImageDraw, x: int, y: int, c: str) -> None:
    d.point((x, y), fill=rgb(c))

def lerp(a: tuple[int, int, int], b: tuple[int, int, int], t: float) -> tuple[int, int, int]:
    return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))

FONT = {
    "C": ["####", "#...", "#...", "#...", "####"],
    "A": ["..#.", "#..#", "####", "#..#", "#..#"],
    "S": [".###", "#...", ".###", "...#", "###."],
    "K": ["#..#", "#.#.", "##..", "#.#.", "#..#"],
    "&": [".###", "#.#.", ".##.", "#.#.", ".##."],
    "R": ["###.", "#..#", "###.", "#.#.", "#..#"],
    "O": ["####", "#..#", "#..#", "#..#", "####"],
    "W": ["#...#", "#...#", "#...#", "#...#", "#####"],
    "N": ["#..#", "##.#", "#.##", "#..#", "#..#"],
}

def draw_text(d: ImageDraw.ImageDraw, x: int, y: int, text: str, color: str) -> int:
    cx = x
    for ch in text:
        glyph = FONT[ch]
        for gy, row in enumerate(glyph):
            for gx, bit in enumerate(row):
                if bit == "#":
                    px(d, cx + gx, y + gy, color)
        cx += len(glyph[0]) + 1
    return cx

def circle(d: ImageDraw.ImageDraw, cx: int, cy: int, r: int, c: str, fill: bool = True) -> None:
    for yy in range(cy - r, cy + r + 1):
        for xx in range(cx - r, cx + r + 1):
            if (xx - cx) ** 2 + (yy - cy) ** 2 <= r * r:
                px(d, xx, yy, c)

def build_scene() -> Image.Image:
    rng = random.Random(314)
    W, H = 320, 180
    img = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    d = ImageDraw.Draw(img)
    top, bot = rgb(SKY_TOP), rgb(SKY_BOT)
    # banded dusk sky (pixel bands)
    for y in range(0, 112, 4):
        t = y / 112.0
        rect(d, 0, y, W, min(4, 112 - y), "#%02x%02x%02x" % lerp(top, bot, t))
    # stars and a crescent moon
    for _ in range(42):
        sx = rng.randrange(2, W - 2)
        sy = rng.randrange(2, 72)
        px(d, sx, sy, "#d7e0f4" if rng.random() < 0.7 else "#ffe6a8")
        if rng.random() < 0.25:
            px(d, sx + 1, sy, "#bfcbe6")
    circle(d, 272, 20, 11, "#f3d79a")
    circle(d, 277, 18, 10, "#18243a")
    rect(d, 264, 20, 3, 3, MOON)
    px(d, 266, 14, "#ffe6b0")
    px(d, 268, 8, "#ffe6b0")
    px(d, 275, 31, "#ffe6b0")
    # distant hills
    hill = [(0, 102)]
    for x in range(0, W + 8, 8):
        hill.append((x, 96 + rng.randrange(0, 10)))
    hill += [(W, 112), (W, 122), (0, 122)]
    d.polygon(hill, fill=rgb(HILL_FAR))
    near = [(0, 110)]
    for x in range(0, W + 6, 6):
        near.append((x, 106 + rng.randrange(0, 8)))
    near += [(W, 116), (W, 126), (0, 126)]
    d.polygon(near, fill=rgb(HILL_NEAR))
    # tiny far village roofs with lit windows
    for bx, by in [(8, 98), (30, 100), (300, 92), (314, 94)]:
        rect(d, bx, by, 14, 10, "#111b2d")
        d.polygon([(bx, by), (bx + 7, by - 6), (bx + 14, by)], fill=rgb("#111b2d"))
        rect(d, bx + 4, by + 4, 2, 2, "#f2b84b")
    # chimney behind roof
    rect(d, 206, 23, 18, 30, "#7d3a27")
    rect(d, 206, 23, 18, 4, "#3a2a20")
    for yy in range(28, 45, 4):
        rect(d, 206, yy, 18, 1, "#5a2a1f")
    rect(d, 207, 29, 3, 3, "#a44e33")
    rect(d, 215, 33, 3, 3, "#a44e33")
    # roof polygon and slate tiles
    roof = [(155, 30), (32, 68), (272, 68)]
    d.polygon(roof, fill=rgb(ROOF))
    for y in range(30, 68):
        t = (y - 30) / 38.0
        left = int(155 - 123 * t)
        right = int(155 + 117 * t)
        if y == 30 or y == 31:
            rect(d, left, y, right - left + 1, 1, "#172333")
        elif y % 5 == 0:
            rect(d, left, y, right - left + 1, 1, ROOF_SH)
        elif y % 5 == 1:
            rect(d, left, y, right - left + 1, 1, ROOF_HL)
        for x in range(left + (y % 2) * 5, right, 9):
            px(d, x, y, ROOF_SH)
    d.line([(155, 30), (32, 68)], fill=rgb("#14202e"), width=2)
    d.line([(155, 30), (272, 68)], fill=rgb("#14202e"), width=2)
    rect(d, 151, 28, 8, 3, COPPER_SH)
    rect(d, 153, 27, 4, 1, COPPER_HL)
    # facade plaster wall
    rect(d, 64, 68, 182, 80, PLASTER)
    rect(d, 64, 68, 182, 2, BEAM)
    rect(d, 64, 146, 182, 2, BEAM)
    rect(d, 64, 68, 4, 80, BEAM)
    rect(d, 242, 68, 4, 80, BEAM)
    rect(d, 64, 68, 2, 80, BEAM_HL)
    rect(d, 242, 68, 2, 80, BEAM_HL)
    # plaster shading and speckles
    rect(d, 70, 70, 172, 76, PLASTER)
    for yy in range(74, 144, 7):
        for xx in range(74, 238, 13):
            px(d, xx + rng.randrange(0, 5), yy, PLASTER_SH)
    rect(d, 240, 72, 2, 72, PLASTER_SH)
    # timber frame braces
    rect(d, 158, 72, 4, 74, BEAM)
    rect(d, 158, 72, 1, 74, BEAM_HL)
    rect(d, 118, 72, 3, 76, BEAM)
    rect(d, 198, 72, 3, 76, BEAM)
    rect(d, 64, 102, 182, 3, BEAM)
    rect(d, 64, 102, 182, 1, BEAM_HL)
    # diagonal braces as pixel steps
    for i in range(0, 18):
        px(d, 72 + i, 72 + i, BEAM)
        px(d, 73 + i, 72 + i, BEAM)
        px(d, 238 - i, 72 + i, BEAM)
        px(d, 239 - i, 72 + i, BEAM)
    # warm glow backing behind windows/door
    rect(d, 74, 90, 38, 30, "#efc98e")
    rect(d, 200, 90, 38, 30, "#efc98e")
    rect(d, 128, 104, 38, 44, "#efc98e")
    # left window
    rect(d, 80, 94, 28, 22, BEAM)
    rect(d, 83, 97, 22, 16, AMBER)
    rect(d, 85, 99, 8, 5, AMBER_HL)
    rect(d, 97, 99, 6, 5, AMBER_HL)
    rect(d, 92, 97, 2, 16, BEAM)
    rect(d, 83, 105, 22, 2, BEAM)
    rect(d, 80, 94, 2, 22, BEAM_HL)
    rect(d, 80, 114, 28, 2, "#8c5a2a")
    px(d, 84, 98, "#fff7d4")
    px(d, 95, 99, "#fff7d4")
    # right window
    rect(d, 206, 94, 28, 22, BEAM)
    rect(d, 209, 97, 22, 16, AMBER)
    rect(d, 211, 99, 8, 5, AMBER_HL)
    rect(d, 223, 99, 6, 5, AMBER_HL)
    rect(d, 218, 97, 2, 16, BEAM)
    rect(d, 209, 105, 22, 2, BEAM)
    rect(d, 206, 94, 2, 22, BEAM_HL)
    rect(d, 206, 114, 28, 2, "#8c5a2a")
    px(d, 210, 98, "#fff7d4")
    px(d, 221, 99, "#fff7d4")
    # doorway, open and glowing
    rect(d, 130, 104, 34, 44, BEAM)
    rect(d, 134, 108, 26, 38, AMBER_SH)
    rect(d, 136, 110, 22, 34, AMBER)
    rect(d, 138, 112, 18, 8, AMBER_HL)
    rect(d, 142, 126, 10, 14, "#c9782b")
    rect(d, 130, 104, 3, 44, BEAM_HL)
    rect(d, 130, 146, 34, 4, "#6a3e1c")
    rect(d, 134, 146, 26, 2, "#e3a04a")
    px(d, 138, 110, "#fff7d4")
    px(d, 146, 112, "#fff7d4")
    px(d, 156, 124, "#fff1c0")
    px(d, 151, 138, "#f0b36a")
    px(d, 151, 139, "#f0b36a")
    # hanging sign with pixel lettering
    rect(d, 160, 72, 2, 2, BEAM)
    rect(d, 238, 72, 2, 2, BEAM)
    rect(d, 160, 74, 82, 16, COPPER_SH)
    rect(d, 162, 74, 78, 14, COPPER)
    rect(d, 164, 76, 74, 10, CREAM)
    rect(d, 162, 74, 78, 1, COPPER_HL)
    rect(d, 162, 88, 78, 2, "#5c3518")
    draw_text(d, 181, 81, "CASK&CROWN", INK)
    # tiny crown emblem left and mug emblem right on the sign
    rect(d, 166, 81, 9, 2, COPPER_SH)
    rect(d, 166, 80, 2, 2, AMBER)
    rect(d, 170, 79, 2, 3, AMBER)
    rect(d, 173, 80, 2, 2, AMBER)
    rect(d, 167, 82, 7, 1, AMBER_HL)
    rect(d, 231, 80, 6, 6, AMBER)
    rect(d, 229, 79, 8, 2, CREAM)
    rect(d, 232, 81, 1, 3, "#fff7d4")
    rect(d, 237, 82, 1, 2, COPPER)
    # ground and cobblestone path
    rect(d, 0, 148, W, 32, GRASS)
    rect(d, 0, 148, W, 1, "#4d6b52")
    for _ in range(36):
        gx = rng.randrange(0, W)
        gy = rng.randrange(150, 179)
        rect(d, gx, gy, 2, 1, GRASS_HL if rng.random() < 0.5 else GRASS_SH)
    rect(d, 124, 150, 52, 8, STONE)
    rect(d, 104, 158, 92, 10, STONE)
    rect(d, 82, 168, 142, 12, STONE)
    # cobble rows
    for row_y in range(150, 180, 4):
        width = 0
        if row_y < 158:
            xl, xr = 124, 176
        elif row_y < 168:
            xl, xr = 104, 196
        else:
            xl, xr = 82, 224
        x = xl + (row_y // 4 % 2) * 4
        while x < xr:
            sw = 8 + (x % 3) * 2
            rect(d, x, row_y, min(sw, xr - x), 3, STONE_SH)
            rect(d, x + 1, row_y, min(sw - 2, xr - x - 1), 2, STONE if (x + row_y) % 3 else STONE_HL)
            x += sw
    # path edge stones
    for yy in (150, 158, 168):
        rect(d, 124 if yy == 150 else 104 if yy == 158 else 82, yy - 1, 52 if yy == 150 else 92 if yy == 158 else 142, 1, "#66758c")
    rect(d, 128, 148, 34, 2, "#7f6a55")
    rect(d, 130, 149, 30, 1, "#a88962")
    # barrels at left
    def barrel(bx: int, by: int, bw: int = 18, bh: int = 18) -> None:
        rect(d, bx, by, bw, bh, WOOD_SH)
        rect(d, bx + 1, by + 1, bw - 2, bh - 2, WOOD)
        rect(d, bx + 2, by + 2, 4, bh - 4, WOOD_HL)
        rect(d, bx, by + 4, bw, 1, COPPER)
        rect(d, bx, by + bh - 5, bw, 1, COPPER)
        rect(d, bx + 3, by + bh - 4, 1, 1, COPPER_HL)
        rect(d, bx + bw - 4, by + 4, 1, 1, COPPER_HL)
    barrel(44, 137, 18, 18)
    barrel(64, 141, 16, 16)
    # crates right
    rect(d, 246, 141, 17, 15, WOOD_SH)
    rect(d, 247, 142, 15, 13, WOOD)
    rect(d, 247, 146, 15, 1, WOOD_SH)
    rect(d, 247, 149, 15, 1, WOOD_SH)
    rect(d, 247, 142, 2, 13, WOOD_HL)
    # courtyard table and benches (right)
    rect(d, 262, 144, 28, 3, WOOD)
    rect(d, 262, 144, 28, 1, WOOD_HL)
    rect(d, 268, 147, 2, 7, WOOD_SH)
    rect(d, 282, 147, 2, 7, WOOD_SH)
    rect(d, 256, 151, 8, 2, WOOD_SH)
    rect(d, 288, 151, 8, 2, WOOD_SH)
    rect(d, 266, 141, 5, 3, AMBER)
    rect(d, 266, 140, 5, 1, CREAM)
    rect(d, 276, 141, 5, 3, AMBER)
    rect(d, 276, 140, 5, 1, CREAM)
    # lantern posts left and right
    def lantern(x: int, y_top: int, y_bottom: int) -> None:
        rect(d, x, y_top + 10, 3, y_bottom - y_top - 10, WOOD_SH)
        rect(d, x + 1, y_top + 10, 1, y_bottom - y_top - 10, WOOD)
        rect(d, x - 1, y_top + 4, 7, 6, COPPER_SH)
        rect(d, x + 1, y_top + 5, 3, 4, AMBER)
        rect(d, x + 2, y_top + 5, 1, 2, AMBER_HL)
        rect(d, x - 2, y_top + 2, 9, 2, COPPER)
        rect(d, x + 3, y_top, 1, 2, COPPER_HL)
    lantern(34, 106, 156)
    lantern(303, 106, 156)
    # grass tufts and tiny flowers
    for gx, gy in [(20, 154), (48, 158), (238, 160), (288, 158), (16, 172), (302, 170), (60, 168)]:
        rect(d, gx, gy, 1, 3, GRASS_HL)
        px(d, gx + 1, gy + 1, GRASS_HL)
        px(d, gx - 1, gy + 2, GRASS_SH)
    px(d, 26, 163, "#f2b84b")
    px(d, 296, 162, "#f2b84b")
    px(d, 240, 169, "#d7e0f4")
    # warm glow overlay
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    def glow(x: int, y: int, w: int, h: int, alpha: int = 46) -> None:
        od.rectangle([x, y, x + w - 1, y + h - 1], fill=(255, 184, 77, alpha))
    glow(72, 112, 40, 34, 44)
    glow(198, 112, 40, 34, 44)
    glow(124, 148, 60, 24, 56)
    glow(28, 116, 18, 20, 44)
    glow(297, 116, 18, 20, 44)
    glow(132, 108, 30, 38, 30)
    img = Image.alpha_composite(img, overlay)
    return img.convert("RGB")

def build_sprites() -> Image.Image:
    sheet = Image.new("RGBA", (96, 64), (0, 0, 0, 0))
    def cell(col: int, row: int) -> tuple[int, int]:
        return col * 16, row * 16
    def draw_patron(frame: int, variant: int, cheer: bool = False) -> None:
        c = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
        d = ImageDraw.Draw(c)
        cloak = ["#3e6b4f", "#7f332a", "#31507b"][variant % 3]
        cloak_hl = ["#5d8c68", "#a54b3c", "#4a73a4"][variant % 3]
        skin = "#d9a56f"
        hair = ["#3a281b", "#d7b46a", "#5a4630"][variant % 3]
        pants = "#2f2420"
        rect(d, 5, 1, 6, 2, hair)
        rect(d, 6, 3, 4, 3, skin)
        px(d, 6, 4, "#2a1d15")
        px(d, 9, 4, "#2a1d15")
        rect(d, 4, 6, 8, 6, cloak)
        rect(d, 5, 7, 2, 3, cloak_hl)
        rect(d, 4, 10, 8, 1, "#b87333")
        rect(d, 3, 0, 1, 2, "#1a120c")
        rect(d, 13, 2, 1, 3, "#1a120c")
        boot = "#221710"
        if cheer:
            rect(d, 5, 12, 2, 3, pants)
            rect(d, 9, 12, 2, 3, pants)
            rect(d, 5, 14, 2, 1, boot)
            rect(d, 9, 14, 2, 1, boot)
            rect(d, 2, 3, 2, 4, cloak)
            rect(d, 2, 2, 2, 1, skin)
            rect(d, 12, 3, 2, 4, cloak)
            rect(d, 12, 2, 2, 1, skin)
            rect(d, 14, 1, 1, 3, AMBER)
            rect(d, 13, 1, 2, 1, CREAM)
            # Cheer A lives on row 1 col 3; cheer B on row 2 col 5.
            sheet.paste(c, cell(3, 1) if variant == 0 else cell(5, 2))
            return
        if frame == 0:
            rect(d, 2, 7, 2, 3, cloak)
            rect(d, 2, 10, 1, 2, skin)
            rect(d, 4, 12, 2, 3, pants)
            rect(d, 9, 12, 2, 2, pants)
            rect(d, 4, 14, 2, 1, boot)
            rect(d, 9, 15, 2, 1, boot)
        else:
            rect(d, 12, 7, 2, 3, cloak)
            rect(d, 13, 10, 1, 2, skin)
            rect(d, 5, 12, 2, 2, pants)
            rect(d, 10, 12, 2, 3, pants)
            rect(d, 5, 15, 2, 1, boot)
            rect(d, 10, 14, 2, 1, boot)
        # Patron A/B/C walk frames occupy row 0 cols 0-5: variant*2 + frame.
        sheet.paste(c, cell(variant * 2 + frame, 0))
    # row 0: patron A/B/C walk frames; cheer variants in row 2 col 4-5
    draw_patron(0, 0)
    draw_patron(1, 0)
    draw_patron(0, 1)
    draw_patron(1, 1)
    draw_patron(0, 2)
    draw_patron(1, 2)
    # row 1: bartender 2 frames, seated patron, cheer patron, mug, coin
    def draw_bartender(frame: int) -> None:
        c = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
        d = ImageDraw.Draw(c)
        rect(d, 5, 1, 6, 2, "#5a3b22")
        rect(d, 6, 3, 4, 3, "#d9a56f")
        px(d, 6, 4, "#2a1d15"); px(d, 9, 4, "#2a1d15")
        rect(d, 4, 6, 8, 7, CREAM)
        rect(d, 5, 7, 2, 4, "#fff7d4")
        rect(d, 4, 9, 8, 1, COPPER_SH)
        rect(d, 5, 13, 2, 2, "#2f2420"); rect(d, 9, 13, 2, 2, "#2f2420")
        rect(d, 2, 8 + frame, 2, 3, CREAM)
        rect(d, 2, 11 + frame, 1, 1, "#d9a56f")
        rect(d, 12, 8, 2, 3, CREAM)
        rect(d, 13, 8, 2, 4, AMBER)
        rect(d, 12, 7, 3, 1, CREAM)
        rect(d, 13, 10, 1, 1, "#fff7d4")
        sheet.paste(c, cell(frame, 1))
    draw_bartender(0); draw_bartender(1)
    def draw_seated(variant: int) -> None:
        c = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
        d = ImageDraw.Draw(c)
        cloak = ["#3e6b4f", "#7f332a"][variant]
        rect(d, 5, 2, 6, 2, "#3a281b")
        rect(d, 6, 4, 4, 3, "#d9a56f")
        px(d, 6, 5, "#2a1d15"); px(d, 9, 5, "#2a1d15")
        rect(d, 4, 7, 8, 4, cloak)
        rect(d, 4, 11, 8, 2, "#5a3b22")
        rect(d, 2, 9, 2, 2, cloak)
        rect(d, 12, 9, 2, 2, cloak)
        rect(d, 13, 10, 2, 2, AMBER)
        rect(d, 13, 9, 2, 1, CREAM)
        sheet.paste(c, cell(2, 1) if variant == 0 else cell(4, 2))
    draw_seated(0)
    draw_patron(0, 0, cheer=True)
    # mug
    c = Image.new("RGBA", (16, 16), (0, 0, 0, 0)); d = ImageDraw.Draw(c)
    rect(d, 5, 4, 7, 9, "#e6a33b")
    rect(d, 6, 5, 3, 7, AMBER_HL)
    rect(d, 5, 4, 7, 1, "#1a120c")
    rect(d, 5, 13, 7, 1, "#1a120c")
    rect(d, 4, 2, 9, 3, CREAM)
    rect(d, 5, 1, 2, 2, CREAM)
    rect(d, 10, 1, 2, 2, CREAM)
    rect(d, 12, 6, 3, 1, COPPER)
    rect(d, 14, 7, 1, 4, COPPER)
    rect(d, 12, 11, 3, 1, COPPER)
    sheet.paste(c, cell(4, 1))
    # coin
    c = Image.new("RGBA", (16, 16), (0, 0, 0, 0)); d = ImageDraw.Draw(c)
    circle(d, 8, 8, 5, "#1a120c"); circle(d, 8, 8, 4, AMBER)
    rect(d, 6, 4, 3, 2, AMBER_HL); rect(d, 9, 10, 2, 2, AMBER_SH)
    rect(d, 8, 6, 1, 4, COPPER_SH)
    sheet.paste(c, cell(5, 1))
    # crown
    c = Image.new("RGBA", (16, 16), (0, 0, 0, 0)); d = ImageDraw.Draw(c)
    rect(d, 3, 10, 11, 3, "#1a120c"); rect(d, 4, 10, 9, 2, AMBER)
    rect(d, 3, 5, 2, 5, AMBER); rect(d, 7, 4, 2, 6, AMBER); rect(d, 12, 5, 2, 5, AMBER)
    rect(d, 3, 4, 2, 1, AMBER_HL); rect(d, 7, 3, 2, 1, AMBER_HL); rect(d, 12, 4, 2, 1, AMBER_HL)
    rect(d, 6, 11, 1, 2, "#a33a2c"); rect(d, 10, 11, 1, 2, "#31507b")
    sheet.paste(c, cell(0, 2))
    # steam puffs
    for frame in (0, 1):
        c = Image.new("RGBA", (16, 16), (0, 0, 0, 0)); d = ImageDraw.Draw(c)
        base_x = 4 if frame == 0 else 7
        rect(d, base_x, 6, 5, 5, "#d7e0f4")
        rect(d, base_x + 3, 3, 3, 4, "#bcc9e0")
        rect(d, base_x - 1, 9, 3, 2, "#bcc9e0")
        rect(d, base_x + 1, 6, 2, 2, "#f4f0e2")
        sheet.paste(c, cell(1 + frame, 2))
    # spark
    c = Image.new("RGBA", (16, 16), (0, 0, 0, 0)); d = ImageDraw.Draw(c)
    rect(d, 7, 5, 2, 2, AMBER_HL); rect(d, 6, 7, 4, 2, AMBER); rect(d, 7, 9, 2, 2, AMBER_HL)
    px(d, 8, 4, "#fff7d4"); px(d, 8, 11, "#fff7d4")
    sheet.paste(c, cell(3, 2))
    # seated B and cheer B
    draw_seated(1)
    draw_patron(0, 1, cheer=True)
    return sheet

def build_textures() -> None:
    rng = random.Random(77)
    wood = Image.new("RGB", (32, 32), rgb("#2a1a11"))
    d = ImageDraw.Draw(wood)
    for y in range(0, 32, 8):
        rect(d, 0, y, 32, 1, "#1a100a")
        rect(d, 0, y + 1, 32, 1, "#3c2719")
        for x in range(0, 32, 2):
            px(d, x + rng.randrange(0, 2), y + 2 + rng.randrange(0, 4), "#332218" if rng.random() < 0.5 else "#463022")
        px(d, rng.randrange(0, 32), y + 4, "#241710")
    wood.save(ASSETS / "bg-wood.png")
    parch = Image.new("RGB", (64, 64), rgb("#f1e4c8"))
    d = ImageDraw.Draw(parch)
    for _ in range(220):
        x = rng.randrange(0, 64); y = rng.randrange(0, 64)
        px(d, x, y, "#e6d6b6" if rng.random() < 0.65 else "#f8edd4")
        if rng.random() < 0.12:
            px(d, x + 1, y, "#e6d6b6")
    for y in range(0, 64, 16):
        px(d, 0, y + 1, "#dcc8a5"); px(d, 1, y + 1, "#dcc8a5")
    parch.save(ASSETS / "bg-parchment.png")
    slate = Image.new("RGB", (32, 32), rgb("#111927"))
    d = ImageDraw.Draw(slate)
    for y in range(0, 32, 8):
        rect(d, 0, y, 32, 1, "#0a111c")
        rect(d, 0, y + 1, 32, 1, "#1d2838")
        for _ in range(12):
            px(d, rng.randrange(0, 32), y + 2 + rng.randrange(0, 5), "#172130" if rng.random() < 0.6 else "#233042")
    slate.save(ASSETS / "bg-slate.png")
    # pixel 9-slice frames, transparent centers
    frame = Image.new("RGBA", (24, 24), (0, 0, 0, 0))
    d = ImageDraw.Draw(frame)
    for y in range(24):
        rect(d, 0, y, 1, 1, "#120a07"); rect(d, 1, y, 1, 1, COPPER_SH); rect(d, 2, y, 3, 1, COPPER if y < 3 else "#3a2516"); rect(d, 5, y, 2, 1, "#1c120c")
        rect(d, 18, y, 2, 1, "#1c120c"); rect(d, 20, y, 2, 1, "#3a2516"); rect(d, 22, y, 1, 1, COPPER_SH); rect(d, 23, y, 1, 1, "#120a07")
    for x in range(24):
        rect(d, x, 0, 1, 1, "#120a07"); rect(d, x, 1, 1, 1, COPPER_HL if x < 18 else COPPER_SH); rect(d, x, 2, 1, 1, COPPER if x < 16 else "#5c3518"); rect(d, x, 3, 1, 1, "#3a2516"); rect(d, x, 4, 1, 1, "#1c120c")
        rect(d, x, 19, 1, 1, "#1c120c"); rect(d, x, 20, 1, 1, "#3a2516"); rect(d, x, 21, 1, 1, "#2a1a11"); rect(d, x, 22, 1, 1, COPPER_SH); rect(d, x, 23, 1, 1, "#120a07")
    for cx, cy in [(2, 2), (19, 2), (2, 19), (19, 19)]:
        rect(d, cx, cy, 3, 3, COPPER_HL); px(d, cx + 1, cy + 1, "#fff7d4"); px(d, cx + 2, cy + 2, COPPER_SH)
    frame.save(ASSETS / "ui-frame.png")
    card = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    d = ImageDraw.Draw(card)
    for y in range(16):
        rect(d, 0, y, 1, 1, "#1a120c"); rect(d, 1, y, 1, 1, COPPER_HL if y < 8 else COPPER); rect(d, 2, y, 1, 1, COPPER_SH if y < 3 else "#3a2516"); rect(d, 3, y, 1, 1, "#241710")
        rect(d, 12, y, 1, 1, "#241710"); rect(d, 13, y, 1, 1, "#5c3518"); rect(d, 14, y, 1, 1, COPPER_SH); rect(d, 15, y, 1, 1, "#1a120c")
    for x in range(16):
        rect(d, x, 0, 1, 1, "#1a120c"); rect(d, x, 1, 1, 1, COPPER_HL); rect(d, x, 2, 1, 1, COPPER_SH); rect(d, x, 3, 1, 1, "#241710")
        rect(d, x, 12, 1, 1, "#241710"); rect(d, x, 13, 1, 1, "#5c3518"); rect(d, x, 14, 1, 1, COPPER_SH); rect(d, x, 15, 1, 1, "#1a120c")
    card.save(ASSETS / "ui-card-frame.png")
    div = Image.new("RGBA", (32, 4), (0, 0, 0, 0)); d = ImageDraw.Draw(div)
    rect(d, 0, 0, 32, 1, "#120a07"); rect(d, 0, 1, 32, 1, COPPER); rect(d, 0, 2, 32, 1, COPPER_SH); rect(d, 0, 3, 32, 1, "#120a07")
    for x in range(0, 32, 8):
        rect(d, x, 1, 2, 1, COPPER_HL); px(d, x + 4, 2, COPPER_HL)
    div.save(ASSETS / "ui-divider.png")

def build_logo() -> None:
    img = Image.new("RGBA", (48, 48), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    rect(d, 2, 2, 44, 44, "#111927")
    rect(d, 4, 4, 40, 40, "#182230")
    rect(d, 2, 2, 44, 1, COPPER); rect(d, 2, 45, 44, 1, COPPER_SH); rect(d, 2, 2, 1, 44, COPPER_HL); rect(d, 45, 2, 1, 44, COPPER_SH)
    rect(d, 3, 3, 4, 4, COPPER_HL); rect(d, 41, 3, 4, 4, COPPER_HL); rect(d, 3, 41, 4, 4, COPPER_HL); rect(d, 41, 41, 4, 4, COPPER_HL)
    # crown
    rect(d, 10, 16, 28, 8, "#1a120c"); rect(d, 12, 16, 24, 5, AMBER)
    rect(d, 10, 8, 5, 9, AMBER); rect(d, 21, 6, 6, 11, AMBER); rect(d, 33, 8, 5, 9, AMBER)
    rect(d, 10, 7, 5, 1, AMBER_HL); rect(d, 21, 5, 6, 1, AMBER_HL); rect(d, 33, 7, 5, 1, AMBER_HL)
    rect(d, 17, 18, 3, 3, "#a33a2c"); rect(d, 28, 18, 3, 3, "#31507b")
    rect(d, 12, 16, 3, 2, AMBER_HL)
    # tankard below crown
    rect(d, 18, 28, 14, 12, "#e6a33b"); rect(d, 20, 30, 4, 8, AMBER_HL)
    rect(d, 17, 27, 16, 2, "#1a120c"); rect(d, 18, 39, 14, 1, "#1a120c")
    rect(d, 16, 24, 18, 4, CREAM); rect(d, 18, 22, 3, 2, CREAM); rect(d, 28, 22, 3, 2, CREAM)
    rect(d, 32, 31, 5, 2, COPPER); rect(d, 36, 32, 2, 6, COPPER); rect(d, 32, 38, 5, 2, COPPER)
    rect(d, 3, 5, 2, 2, "#f2b84b"); rect(d, 43, 5, 2, 2, "#f2b84b")
    img.save(ASSETS / "logo.png")

def build_icon_svg() -> None:
    svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32" shape-rendering="crispEdges">
<rect x="2" y="2" width="28" height="28" fill="#111927"/>
<rect x="2" y="2" width="28" height="1" fill="#b87333"/><rect x="2" y="29" width="28" height="1" fill="#74451c"/>
<rect x="2" y="2" width="1" height="28" fill="#e6a45b"/><rect x="29" y="2" width="1" height="28" fill="#74451c"/>
<rect x="6" y="11" width="20" height="5" fill="#ffb84d"/>
<rect x="5" y="6" width="3" height="7" fill="#ffb84d"/><rect x="14" y="4" width="4" height="9" fill="#ffb84d"/><rect x="24" y="6" width="3" height="7" fill="#ffb84d"/>
<rect x="12" y="12" width="2" height="2" fill="#a33a2c"/><rect x="19" y="12" width="2" height="2" fill="#31507b"/>
<rect x="11" y="20" width="9" height="9" fill="#e6a33b"/>
<rect x="10" y="17" width="12" height="3" fill="#f4ead2"/>
<rect x="21" y="22" width="3" height="1" fill="#b87333"/><rect x="23" y="23" width="1" height="4" fill="#b87333"/><rect x="21" y="27" width="3" height="1" fill="#b87333"/>
<rect x="12" y="21" width="2" height="5" fill="#ffe6a8"/>
</svg>'''
    (ROOT / "icon.svg").write_text(svg, encoding="utf-8")

def main() -> None:
    build_scene().save(ASSETS / "scene.png")
    build_sprites().save(ASSETS / "sprites.png")
    build_textures()
    build_logo()
    build_icon_svg()
    print("scene/sprites/textures/logo/icon generated")

if __name__ == "__main__":
    main()
