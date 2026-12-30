#!/usr/bin/env python3
"""Generate Cask & Crown pixel-art scene, sprites, textures, logo and icon."""
from __future__ import annotations
import math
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
AMBER_LO = "#d98b2c"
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
ARCANE = "#69c8c2"
ARCANE_HL = "#b9f3ea"
ARCANE_SH = "#357b78"
ARCANE_DIM = "#3f7f84"
ROSE = "#d97992"
ROSE_HL = "#ffb3c6"
ROSE_SH = "#8c4660"
VIOLET = "#8c67cf"
VIOLET_HL = "#b99be9"
VIOLET_SH = "#4e3a86"
GOLD = "#ffd166"
GOLD_HL = "#fff2a8"
GOLD_SH = "#c9862a"
CRIMSON = "#a33a2c"
CRIMSON_HL = "#c84f3d"
CRIMSON_SH = "#6b241b"
GREEN = "#4f7352"
GREEN_HL = "#7fb38a"
GREEN_SH = "#1e3324"

def rgb(hexstr: str) -> tuple[int, int, int]:
    s = hexstr.lstrip("#")
    return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16))

def as_rgb(c: str | tuple[int, int, int]) -> tuple[int, int, int]:
    return rgb(c) if isinstance(c, str) else c

def rect(d: ImageDraw.ImageDraw, x: int, y: int, w: int, h: int, c: str | tuple[int, int, int]) -> None:
    d.rectangle([x, y, x + w - 1, y + h - 1], fill=as_rgb(c))

def px(d: ImageDraw.ImageDraw, x: int, y: int, c: str | tuple[int, int, int]) -> None:
    d.point((x, y), fill=as_rgb(c))

def blend(a: tuple[int, int, int], b: tuple[int, int, int], t: float) -> tuple[int, int, int]:
    return lerp(a, b, max(0.0, min(1.0, t)))

def line_px(d: ImageDraw.ImageDraw, x1: int, y1: int, x2: int, y2: int, c: str | tuple[int, int, int]) -> None:
    steps = max(abs(x2 - x1), abs(y2 - y1), 1)
    for i in range(steps + 1):
        px(d, round(x1 + (x2 - x1) * i / steps), round(y1 + (y2 - y1) * i / steps), c)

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

def build_fantasy_scene() -> Image.Image:
    """Richer dusk scene: aurora ribbons, crown constellation, moon halo,
    distant castle and village, ornate tavern roof, enchanted windows, banners,
    rune seal on the path, glowing crystals/mushrooms and floating fae lights."""
    rng = random.Random(314)
    W, H = 320, 180
    img = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    d = ImageDraw.Draw(img)
    sky_top = rgb("#07101f")
    sky_mid = rgb("#182244")
    sky_bot = rgb("#3e336a")

    def sky_at(y: int) -> tuple[int, int, int]:
        if y >= 112:
            return sky_bot
        t = y / 112.0
        if t < 0.58:
            return lerp(sky_top, sky_mid, t / 0.58)
        return lerp(sky_mid, sky_bot, (t - 0.58) / 0.42)

    # Banded twilight sky, with a purple horizon glow.
    for y in range(0, 112, 4):
        rect(d, 0, y, W, min(4, 112 - y), sky_at(y + 2))
    rect(d, 0, 104, W, 8, lerp(sky_bot, rgb("#6d4d86"), 0.20))

    # Pixel aurora ribbons blended into the sky bands.
    def aurora(x0: int, x1: int, y_base: int, amp: float, period: float, phase: float,
               thickness: int, color: str, alpha: float) -> None:
        col = rgb(color)
        for x in range(x0, x1, 2):
            y = int(round(y_base + amp * math.sin((x - x0) * 2 * math.pi / period + phase)))
            for k in range(thickness):
                yy = y + k
                if 0 <= yy < 112:
                    a = alpha * (1.0 - 0.45 * k / thickness)
                    rect(d, x, yy, 2, 1, blend(sky_at(yy), col, a))
    aurora(34, 232, 27, 5.0, 92.0, 0.2, 3, "#69c8c2", 0.30)
    aurora(148, 318, 39, 7.0, 128.0, 1.1, 4, "#8c67cf", 0.32)
    aurora(0, 128, 66, 4.0, 78.0, 2.3, 2, "#c06f9c", 0.18)

    # Stars: tiny dots, amber glints and cross twinkles.
    for _ in range(78):
        sx = rng.randrange(2, W - 2)
        sy = rng.randrange(2, 78)
        if ((sx - 272) ** 2 + (sy - 20) ** 2) < 18 ** 2:
            continue
        r = rng.random()
        if r < 0.50:
            px(d, sx, sy, "#d7e0f4" if rng.random() < 0.5 else "#8fa1c7")
        elif r < 0.78:
            px(d, sx, sy, "#ffe6a8")
        elif r < 0.92:
            px(d, sx, sy, "#fff7d4")
            px(d, sx + 1, sy, "#8fa1c7")
            px(d, sx, sy + 1, "#8fa1c7")
        else:
            px(d, sx, sy, "#fff7d4")
            px(d, sx - 1, sy, "#bfcbe6")
            px(d, sx + 1, sy, "#bfcbe6")
            px(d, sx, sy - 1, "#bfcbe6")
            px(d, sx, sy + 1, "#bfcbe6")

    # A faint crown constellation in the upper-left sky.
    constellation = [(58, 34), (66, 30), (74, 35), (82, 30), (90, 34)]
    for x, y in constellation:
        px(d, x, y, "#fff2c4")
        px(d, x - 1, y, "#ffd166")
        px(d, x + 1, y, "#ffd166")
        px(d, x, y - 1, "#ffe6a8")
    for i in range(len(constellation)):
        a = constellation[i]
        b = constellation[(i + 1) % len(constellation)]
        line_px(d, a[0], a[1], b[0], b[1], "#4d5c80")
    px(d, 66, 28, "#8fa1c7")
    px(d, 82, 27, "#8fa1c7")
    px(d, 74, 37, "#8fa1c7")

    # Crescent moon with a pixel halo ring.
    mx, my = 272, 20
    moon_col = rgb("#ffe7b5")
    for y in range(my - 15, my + 16):
        for x in range(mx - 15, mx + 16):
            dx = x - mx
            dy = y - my
            dist2 = dx * dx + dy * dy
            if dist2 <= 12 * 12:
                cdx = x - 278
                cdy = y - 17
                if cdx * cdx + cdy * cdy > 11 * 11:
                    if dx < -4 and dy < 4:
                        px(d, x, y, "#fff6d8")
                    else:
                        px(d, x, y, moon_col)
            elif 12 * 12 < dist2 <= 15 * 15:
                px(d, x, y, blend(sky_at(y), moon_col, 0.16))
    px(d, 262, 11, "#fff7d4")
    px(d, 263, 12, "#bfcbe6")
    px(d, 283, 27, "#fff2c4")
    px(d, 282, 26, "#bfcbe6")
    px(d, 256, 24, "#ffe6a8")
    px(d, 290, 14, "#8fa1c7")

    # Mountain ridges fading into the horizon, filled down to the grass line.
    far_ridge = [(0, 104), (10, 99), (18, 95), (28, 88), (36, 84), (44, 93),
                 (54, 80), (66, 99), (78, 90), (92, 76), (104, 97), (118, 82),
                 (130, 95), (142, 88), (154, 103), (166, 90), (176, 84),
                 (188, 99), (200, 78), (212, 93), (224, 86), (238, 95),
                 (250, 80), (262, 91), (274, 84), (286, 70), (300, 78),
                 (308, 64), (320, 72)]
    d.polygon(far_ridge + [(W, 148), (0, 148)], fill=rgb("#18203c"))
    for x, y in far_ridge:
        if y <= 84:
            px(d, x, y, "#565b80")
            px(d, x + 1, y, "#434a70")
    mid_ridge = [(0, 112), (20, 106), (40, 116), (60, 108), (80, 118), (100, 112),
                 (120, 106), (140, 116), (160, 110), (180, 118), (200, 108),
                 (220, 112), (240, 104), (260, 114), (280, 108), (300, 112), (320, 106)]
    d.polygon(mid_ridge + [(W, 148), (0, 148)], fill=rgb("#111930"))
    near_ridge = [(0, 126), (30, 120), (50, 124), (80, 120), (110, 126), (140, 124),
                  (180, 122), (210, 126), (240, 120), (270, 126), (300, 122), (320, 128)]
    d.polygon(near_ridge + [(W, 148), (0, 148)], fill=rgb("#0c1326"))

    # Far village houses and a slender watch-spire on the left horizon.
    def far_house(hx: int, hy: int, hw: int, hh: int, color: str) -> None:
        rect(d, hx, hy, hw, hh, color)
        d.polygon([(hx, hy), (hx + hw // 2, hy - 6), (hx + hw, hy)], fill=rgb(color))
        px(d, hx + hw // 2 - 2, hy + hh // 2, "#f6b24a")
        px(d, hx + hw // 2 + 2, hy + hh // 2, "#69c8c2")
    far_house(6, 101, 14, 10, "#111a2f")
    far_house(24, 99, 12, 10, "#111a2f")
    rect(d, 40, 82, 8, 20, "#10182e")
    d.polygon([(39, 82), (44, 74), (49, 82)], fill=rgb("#182340"))
    rect(d, 43, 75, 2, 1, ARCANE_HL)
    px(d, 42, 88, "#f6b24a")
    px(d, 45, 93, "#69c8c2")
    px(d, 44, 102, "#ffd166")

    # Distant castle silhouette on the right, under the crescent moon.
    def castle_tower(tx: int, ty: int, tw: int, th: int, apex_y: int, color: str = "#111b31") -> None:
        rect(d, tx, ty, tw, th, color)
        d.polygon([(tx - 2, ty), (tx + tw // 2, apex_y), (tx + tw + 2, ty)], fill=rgb("#182542"))
        px(d, tx + tw // 2, apex_y - 2, "#ffd166")
        px(d, tx + tw // 2 + 1, apex_y - 2, "#ffe6a8")
    castle_tower(286, 72, 10, 24, 62)
    castle_tower(300, 80, 12, 18, 69)
    rect(d, 296, 91, 18, 10, "#111b31")
    rect(d, 314, 86, 6, 16, "#111b31")
    d.polygon([(313, 86), (317, 79), (321, 86)], fill=rgb("#182542"))
    px(d, 289, 79, "#f6b24a")
    px(d, 291, 83, "#69c8c2")
    px(d, 304, 86, "#f6b24a")
    px(d, 307, 91, "#ffd166")
    px(d, 299, 96, "#f6b24a")
    px(d, 305, 96, "#69c8c2")
    px(d, 311, 98, "#f6b24a")
    px(d, 316, 92, "#69c8c2")
    px(d, 317, 90, "#ffd166")
    px(d, 291, 70, "#ffd166")

    # Ornate slate roof with copper ridge trim, tiles and a glowing crown-star finial.
    roof = [(155, 30), (32, 68), (272, 68)]
    d.polygon(roof, fill=rgb("#2c3d63"))
    roof_sh = "#172239"
    roof_hl = "#4d618a"
    roof_mid = "#2c3d63"
    for y in range(30, 68):
        t = (y - 30) / 38.0
        left = int(155 - 123 * t)
        right = int(155 + 117 * t)
        if y == 30:
            rect(d, left, y, right - left + 1, 1, "#101725")
        elif y % 5 == 0:
            rect(d, left, y, right - left + 1, 1, roof_sh)
        elif y % 5 == 1:
            rect(d, left, y, right - left + 1, 1, roof_hl)
        elif y % 5 == 3:
            rect(d, left + (y % 2) * 4, y, max(1, right - left - 6), 1, roof_mid)
        for x in range(left + (y % 2) * 5, right, 9):
            px(d, x, y, roof_sh)
            px(d, x, y + 1, roof_hl if y % 5 != 0 else roof_sh)
        if y % 7 == 2:
            px(d, left + 3, y, roof_hl)
            px(d, right - 3, y, roof_hl)
    d.line([(155, 30), (32, 68)], fill=rgb("#101725"), width=2)
    d.line([(155, 30), (272, 68)], fill=rgb("#101725"), width=2)
    # Copper gutter along the eaves.
    rect(d, 32, 67, 240, 1, COPPER)
    rect(d, 32, 66, 240, 1, COPPER_SH)
    for x in range(38, 270, 12):
        px(d, x, 67, COPPER_HL)
        px(d, x + 1, 67, GOLD_HL)
    px(d, 32, 67, GOLD); px(d, 271, 67, GOLD)
    # Mossy roof patches near the eaves.
    for mx_, my_ in [(62, 64), (84, 63), (228, 62), (247, 61)]:
        px(d, mx_, my_, "#3f7355")
        px(d, mx_ + 1, my_, "#5b8f6e")
        px(d, mx_ + 2, my_ - 1, "#3f7355")

    # Chimney with copper cap, brick courses and drifting pale smoke.
    rect(d, 206, 23, 18, 30, "#6b3123")
    rect(d, 207, 24, 16, 26, "#7d3a27")
    rect(d, 204, 22, 22, 3, COPPER_SH)
    rect(d, 205, 22, 20, 1, COPPER)
    rect(d, 206, 22, 3, 1, COPPER_HL)
    px(d, 223, 22, GOLD_HL); px(d, 204, 22, GOLD)
    rect(d, 207, 25, 16, 1, "#4d2419")
    rect(d, 208, 27, 3, 3, "#a44e33")
    rect(d, 215, 31, 4, 3, "#a44e33")
    rect(d, 209, 36, 3, 3, "#8c4530")
    rect(d, 216, 39, 3, 3, "#a44e33")
    rect(d, 208, 42, 2, 2, "#5e2a1f")
    for yy in range(30, 48, 6):
        rect(d, 207, yy, 16, 1, "#5e2a1f")
    rect(d, 221, 27, 2, 4, COPPER_SH)
    px(d, 221, 27, COPPER_HL)
    # Smoke puffs drifting up-left into the night sky.
    circle(d, 214, 18, 1, "#7f94ac")
    circle(d, 213, 14, 2, "#95a8c0")
    circle(d, 209, 10, 2, "#b1bfd4")
    circle(d, 208, 6, 1, "#c8d3e2")
    circle(d, 203, 4, 2, "#a9b8cf")
    circle(d, 200, 1, 2, "#bcc8dc")
    px(d, 215, 3, "#dce5f2")
    px(d, 215, 15, "#ffe6a8")
    px(d, 209, 20, "#ffd166")
    px(d, 217, 11, "#ffe6a8")

    # Copper-star finial above the roof peak.
    rect(d, 154, 27, 2, 4, COPPER_SH)
    px(d, 155, 27, COPPER_HL)
    px(d, 155, 30, GOLD)
    star_cx, star_cy = 155, 22
    px(d, star_cx, star_cy, "#fff7d4")
    for dx_, dy_ in [(0, -3), (0, -2), (0, -1), (0, 1), (0, 2), (0, 3)]:
        px(d, star_cx + dx_, star_cy + dy_, GOLD_HL if abs(dy_) == 2 else GOLD)
    for dx_, dy_ in [(-4, 0), (-3, 0), (-2, 0), (-1, 0), (1, 0), (2, 0), (3, 0), (4, 0)]:
        px(d, star_cx + dx_, star_cy + dy_, GOLD_HL if abs(dx_) == 2 else GOLD)
    for dx_, dy_ in [(-2, -2), (2, -2), (-2, 2), (2, 2)]:
        px(d, star_cx + dx_, star_cy + dy_, GOLD_SH)
    for dx_, dy_ in [(0, -4), (0, 4), (-5, 0), (5, 0)]:
        px(d, star_cx + dx_, star_cy + dy_, AMBER_SH)
    for dx_, dy_ in [(-3, -3), (3, -3), (-3, 3), (3, 3)]:
        px(d, star_cx + dx_, star_cy + dy_, blend(sky_at(star_cy + dy_), rgb(GOLD), 0.35))

    # Round rose window in the attic gable.
    circle(d, 155, 45, 6, COPPER_SH)
    circle(d, 155, 45, 5, COPPER)
    circle(d, 155, 45, 4, "#172239")
    circle(d, 155, 45, 3, AMBER)
    px(d, 155, 45, "#fff7d4")
    px(d, 155, 44, COPPER_SH)
    px(d, 155, 46, COPPER_SH)
    px(d, 154, 45, COPPER_SH)
    px(d, 156, 45, COPPER_SH)
    px(d, 154, 43, ARCANE_HL)
    px(d, 156, 43, VIOLET_HL)
    px(d, 154, 47, ROSE_HL)
    px(d, 156, 47, ARCANE_HL)
    px(d, 152, 45, COPPER_HL)
    px(d, 158, 45, COPPER_HL)
    px(d, 155, 41, GOLD_HL)
    px(d, 155, 49, AMBER_SH)

    # Plaster facade with richer timber framing and copper studs.
    rect(d, 64, 68, 182, 80, PLASTER)
    rect(d, 64, 68, 182, 2, BEAM)
    rect(d, 64, 146, 182, 2, BEAM)
    rect(d, 64, 68, 4, 80, BEAM)
    rect(d, 242, 68, 4, 80, BEAM)
    rect(d, 64, 68, 2, 80, BEAM_HL)
    rect(d, 242, 68, 2, 80, BEAM_HL)
    rect(d, 70, 70, 172, 76, PLASTER)
    rect(d, 70, 70, 172, 2, PLASTER_HL)
    rect(d, 240, 72, 2, 72, PLASTER_SH)
    rect(d, 70, 140, 172, 4, PLASTER_SH)
    for yy in range(74, 144, 6):
        for xx in range(74, 238, 9):
            px(d, xx + rng.randrange(0, 5), yy + rng.randrange(0, 3), PLASTER_SH)
            if rng.random() < 0.28:
                px(d, xx + 3, yy + 2, PLASTER_HL)
    for xx, yy in [(75, 112), (112, 136), (168, 128), (204, 124), (236, 108)]:
        px(d, xx, yy, PLASTER_SH)
        px(d, xx + 1, yy + 1, PLASTER_SH)
    rect(d, 158, 72, 4, 74, BEAM)
    rect(d, 158, 72, 1, 74, BEAM_HL)
    rect(d, 118, 72, 3, 76, BEAM)
    rect(d, 198, 72, 3, 76, BEAM)
    rect(d, 118, 72, 1, 76, BEAM_HL)
    rect(d, 198, 72, 1, 76, BEAM_HL)
    rect(d, 64, 102, 182, 3, BEAM)
    rect(d, 64, 102, 182, 1, BEAM_HL)
    rect(d, 64, 103, 182, 1, "#3a2617")
    for i in range(0, 18):
        px(d, 72 + i, 72 + i, BEAM)
        px(d, 73 + i, 72 + i, BEAM)
        px(d, 238 - i, 72 + i, BEAM)
        px(d, 239 - i, 72 + i, BEAM)
    for sx, sy in [(64, 102), (118, 102), (158, 102), (198, 102), (242, 102),
                   (118, 68), (158, 68), (198, 68), (242, 68)]:
        rect(d, sx, sy, 2, 2, COPPER_SH)
        px(d, sx, sy, COPPER_HL)
    for sx in range(72, 232, 18):
        px(d, sx, 103, COPPER_SH)
        px(d, sx + 1, 103, GOLD_SH)
    px(d, 68, 110, COPPER_HL)
    px(d, 244, 110, COPPER_HL)
    px(d, 68, 140, COPPER_HL)
    px(d, 244, 140, COPPER_HL)

    # Crimson heraldic banners flanking the windows.
    def banner(bx: int, by: int, w: int, h: int) -> None:
        rect(d, bx - 1, by, w + 2, 2, COPPER_SH)
        rect(d, bx - 1, by, w + 2, 1, COPPER)
        px(d, bx - 1, by, GOLD_HL)
        px(d, bx + w, by, GOLD_HL)
        rect(d, bx, by + 2, w, h - 2, CRIMSON_SH)
        rect(d, bx + 1, by + 2, w - 2, h - 3, CRIMSON)
        rect(d, bx + 1, by + 2, w - 2, 1, CRIMSON_HL)
        rect(d, bx + 1, by + 6, w - 2, 1, CRIMSON_SH)
        rect(d, bx + 1, by + 8, w - 2, 1, GOLD_SH)
        px(d, bx + 1 + (w - 2) // 2, by + 8, GOLD_HL)
        cx_ = bx + 1 + (w - 2) // 2
        px(d, cx_, by + 11, GOLD_HL)
        px(d, cx_ - 2, by + 12, GOLD)
        px(d, cx_ + 2, by + 12, GOLD)
        px(d, cx_ - 1, by + 12, GOLD_SH)
        px(d, cx_ + 1, by + 12, GOLD_SH)
        rect(d, cx_ - 2, by + 13, 5, 1, GOLD)
        px(d, cx_ - 3, by + 11, GOLD_SH)
        px(d, cx_ + 3, by + 11, GOLD_SH)
        rect(d, bx + 1, by + h - 2, w - 2, 1, CRIMSON_SH)
        px(d, bx + 1, by + h - 1, CRIMSON_SH)
        px(d, bx + w - 2, by + h - 1, CRIMSON_SH)
    banner(69, 76, 8, 20)
    banner(235, 76, 7, 20)

    # Enchanted stained-glass windows with copper trim and glowing flower boxes.
    def window(wx: int, wy: int) -> None:
        rect(d, wx, wy, 28, 22, BEAM)
        rect(d, wx + 1, wy, 26, 1, COPPER_SH)
        px(d, wx, wy, COPPER_HL)
        px(d, wx + 27, wy, GOLD_HL)
        rect(d, wx, wy, 2, 22, BEAM_HL)
        rect(d, wx + 26, wy, 2, 22, "#5c3518")
        rect(d, wx + 3, wy + 3, 22, 16, AMBER)
        rect(d, wx + 3, wy + 3, 22, 2, AMBER_HL)
        rect(d, wx + 3, wy + 3, 2, 2, VIOLET_SH)
        px(d, wx + 3, wy + 3, VIOLET_HL)
        rect(d, wx + 23, wy + 3, 2, 2, ARCANE_SH)
        px(d, wx + 23, wy + 3, ARCANE_HL)
        rect(d, wx + 3, wy + 17, 2, 2, ROSE_SH)
        px(d, wx + 3, wy + 17, ROSE_HL)
        rect(d, wx + 23, wy + 17, 2, 2, ARCANE_SH)
        px(d, wx + 24, wy + 18, ARCANE_HL)
        rect(d, wx + 5, wy + 5, 7, 4, AMBER_HL)
        rect(d, wx + 18, wy + 5, 5, 4, AMBER_HL)
        rect(d, wx + 5, wy + 13, 5, 3, AMBER_SH)
        rect(d, wx + 19, wy + 13, 5, 3, AMBER_SH)
        rect(d, wx + 12, wy + 3, 2, 16, BEAM)
        rect(d, wx + 3, wy + 11, 22, 2, BEAM)
        px(d, wx + 6, wy + 6, "#fff7d4")
        px(d, wx + 16, wy + 7, "#fff7d4")
        px(d, wx + 8, wy + 15, "#fff1c0")
        px(d, wx + 21, wy + 16, "#fff1c0")
        px(d, wx + 12, wy + 11, COPPER_SH)
        px(d, wx + 13, wy + 11, COPPER_HL)
        rect(d, wx - 2, wy + 22, 32, 1, COPPER_SH)
        rect(d, wx - 1, wy + 22, 30, 1, COPPER)
        px(d, wx - 2, wy + 22, GOLD_HL)
        px(d, wx + 29, wy + 22, GOLD_HL)
        px(d, wx, wy + 8, COPPER_HL)
        px(d, wx + 27, wy + 8, COPPER_HL)
        px(d, wx, wy + 18, COPPER_HL)
        px(d, wx + 27, wy + 18, COPPER_HL)

    def flower_box(fx: int, fy: int) -> None:
        rect(d, fx, fy, 28, 3, WOOD_SH)
        rect(d, fx + 1, fy, 26, 1, WOOD)
        rect(d, fx, fy + 2, 28, 1, COPPER_SH)
        px(d, fx, fy + 2, COPPER_HL)
        px(d, fx + 27, fy + 2, COPPER_HL)
        blooms = [(4, ROSE_HL, ROSE), (10, ARCANE_HL, ARCANE), (16, AMBER_HL, AMBER), (22, GOLD_HL, GOLD)]
        for off, hi, lo in blooms:
            px(d, fx + off, fy - 1, hi)
            px(d, fx + off + 1, fy - 1, lo)
            px(d, fx + off, fy, GREEN)
            px(d, fx + off + 1, fy, GREEN_HL)
            px(d, fx + off + 2, fy, GREEN)
        for off in (1, 7, 13, 19, 25):
            px(d, fx + off, fy - 1, GREEN_HL)
            px(d, fx + off + 1, fy - 1, GREEN)
            px(d, fx + off, fy, GREEN)
        px(d, fx + 5, fy, "#5b8f6e")
        px(d, fx + 14, fy, "#5b8f6e")
        px(d, fx + 23, fy, "#5b8f6e")

    window(80, 94)
    flower_box(80, 117)
    window(206, 94)
    flower_box(206, 117)

    # Glowing copper eaves lanterns.
    def eave_lantern(x: int, y: int) -> None:
        rect(d, x, y, 5, 1, COPPER_SH)
        rect(d, x + 1, y + 1, 3, 3, COPPER_SH)
        rect(d, x + 2, y + 2, 1, 1, AMBER_HL)
        px(d, x + 1, y + 3, AMBER)
        px(d, x + 3, y + 3, AMBER)
        px(d, x + 2, y + 4, GOLD_HL)
        px(d, x + 2, y + 1, "#fff7d4")
    eave_lantern(72, 69)
    eave_lantern(236, 69)

    # Copper-star crest plaque above the doorway.
    rect(d, 140, 77, 14, 14, COPPER_SH)
    rect(d, 140, 77, 14, 1, COPPER)
    rect(d, 140, 90, 14, 1, COPPER_SH)
    rect(d, 140, 77, 1, 14, COPPER_HL)
    rect(d, 153, 77, 1, 14, COPPER_SH)
    rect(d, 142, 79, 10, 10, "#172130")
    rect(d, 142, 79, 10, 1, "#223452")
    px(d, 140, 77, GOLD_HL); px(d, 153, 77, GOLD_HL)
    px(d, 140, 90, GOLD_HL); px(d, 153, 90, GOLD_HL)
    px(d, 142, 79, COPPER_HL); px(d, 151, 79, COPPER_HL)
    px(d, 142, 88, COPPER_HL); px(d, 151, 88, COPPER_HL)
    ccx, ccy = 147, 84
    px(d, ccx, ccy, "#fff7d4")
    for dx_, dy_ in [(0, -2), (0, -1), (0, 1), (0, 2), (-3, 0), (-2, 0), (-1, 0), (1, 0), (2, 0), (3, 0)]:
        px(d, ccx + dx_, ccy + dy_, GOLD_HL if abs(dx_) + abs(dy_) <= 2 else GOLD)
    for dx_, dy_ in [(-2, -2), (2, -2), (-2, 2), (2, 2)]:
        px(d, ccx + dx_, ccy + dy_, GOLD_SH)
    px(d, ccx, ccy - 3, ARCANE_HL)
    px(d, ccx, ccy + 3, AMBER_SH)

    # Arched doorway frame with copper trim and a warm glowing interior.
    rect(d, 139, 104, 17, 1, BEAM)
    rect(d, 136, 105, 23, 1, BEAM)
    rect(d, 132, 106, 30, 1, BEAM)
    rect(d, 130, 107, 34, 1, BEAM)
    rect(d, 130, 108, 4, 40, BEAM)
    rect(d, 160, 108, 4, 40, BEAM)
    rect(d, 130, 146, 34, 2, BEAM)
    rect(d, 130, 108, 1, 38, COPPER_SH)
    rect(d, 163, 108, 1, 38, COPPER_SH)
    px(d, 139, 104, COPPER_HL); px(d, 155, 104, COPPER_HL)
    px(d, 136, 105, COPPER_HL); px(d, 158, 105, COPPER_HL)
    px(d, 132, 106, COPPER_HL); px(d, 161, 106, COPPER_HL)
    px(d, 130, 107, COPPER_HL); px(d, 163, 107, GOLD_HL)
    px(d, 130, 108, COPPER_HL); px(d, 163, 108, GOLD_HL)
    px(d, 130, 146, COPPER_HL); px(d, 163, 146, COPPER_HL)
    px(d, 130, 147, COPPER_HL); px(d, 163, 147, COPPER_HL)
    px(d, 132, 146, COPPER_HL); px(d, 161, 146, COPPER_HL)
    px(d, 132, 147, COPPER_HL); px(d, 161, 147, COPPER_HL)
    px(d, 137, 106, "#fff7d4"); px(d, 154, 106, "#fff7d4")
    rect(d, 136, 106, 22, 1, "#fff2cf")
    rect(d, 134, 107, 26, 1, AMBER_HL)
    rect(d, 134, 108, 26, 38, AMBER)
    rect(d, 134, 108, 2, 38, AMBER_SH)
    rect(d, 158, 108, 2, 38, AMBER_SH)
    rect(d, 136, 110, 20, 2, AMBER_HL)
    rect(d, 136, 114, 6, 5, AMBER_HL)
    rect(d, 148, 114, 5, 5, AMBER_HL)
    rect(d, 140, 126, 12, 18, "#c9782b")
    rect(d, 141, 126, 1, 18, "#e0a050")
    rect(d, 142, 130, 4, 6, "#ffe6a8")
    px(d, 138, 110, "#fff7d4"); px(d, 146, 112, "#fff7d4")
    px(d, 156, 124, "#fff1c0"); px(d, 151, 138, "#f0b36a")
    px(d, 152, 139, "#f0b36a"); px(d, 150, 130, "#fff7d4")
    px(d, 145, 132, "#f0b36a"); px(d, 149, 142, "#ffe6a8")
    px(d, 135, 112, AMBER_SH); px(d, 159, 112, AMBER_SH)
    px(d, 135, 144, AMBER_SH); px(d, 159, 144, AMBER_SH)

    # Copper lantern sconces beside the door.
    def sconce(x: int, y: int) -> None:
        rect(d, x - 2, y, 5, 1, COPPER_SH)
        px(d, x - 2, y, COPPER_HL)
        px(d, x + 2, y, GOLD_HL)
        rect(d, x, y + 1, 5, 6, COPPER_SH)
        rect(d, x + 1, y + 2, 3, 4, "#172239")
        rect(d, x + 2, y + 3, 1, 2, AMBER_HL)
        px(d, x + 2, y + 1, "#fff7d4")
        px(d, x + 1, y + 4, AMBER)
        px(d, x + 3, y + 4, AMBER)
        px(d, x + 2, y + 6, GOLD_HL)
        px(d, x + 1, y + 6, COPPER)
        px(d, x + 3, y + 6, COPPER)
    sconce(119, 111)
    sconce(172, 111)

    # Ornate hanging sign: copper rod, gold studs, crown emblem and tankard emblem.
    rect(d, 160, 72, 82, 2, COPPER_SH)
    rect(d, 161, 72, 80, 1, COPPER)
    px(d, 160, 72, COPPER_HL); px(d, 161, 72, GOLD_HL)
    px(d, 240, 72, GOLD_HL); px(d, 241, 72, COPPER_HL)
    px(d, 166, 71, COPPER_HL); px(d, 167, 71, COPPER_SH)
    px(d, 226, 71, COPPER_HL); px(d, 227, 71, COPPER_SH)
    rect(d, 160, 74, 82, 16, COPPER_SH)
    rect(d, 161, 74, 80, 1, COPPER_HL)
    rect(d, 161, 75, 80, 1, COPPER)
    rect(d, 161, 76, 80, 1, "#5c3518")
    rect(d, 164, 77, 74, 10, CREAM)
    rect(d, 163, 77, 1, 10, COPPER)
    rect(d, 237, 77, 1, 10, COPPER)
    rect(d, 161, 87, 80, 1, COPPER)
    rect(d, 161, 88, 80, 1, "#5c3518")
    rect(d, 160, 89, 82, 1, COPPER_SH)
    px(d, 162, 76, GOLD_HL); px(d, 239, 76, GOLD_HL)
    px(d, 162, 87, GOLD_HL); px(d, 239, 87, GOLD_HL)
    px(d, 160, 89, COPPER_HL); px(d, 241, 89, COPPER_HL)
    for sx in range(168, 234, 12):
        px(d, sx, 75, COPPER_HL)
        px(d, sx + 1, 87, COPPER_HL)
    px(d, 165, 78, COPPER_SH); px(d, 236, 78, COPPER_SH)
    px(d, 165, 86, COPPER_SH); px(d, 236, 86, COPPER_SH)
    draw_text(d, 181, 81, "CASK&CROWN", INK)
    # Crown emblem left of the lettering.
    rect(d, 166, 84, 9, 2, GOLD_SH)
    rect(d, 167, 84, 7, 1, GOLD)
    rect(d, 166, 79, 2, 5, GOLD)
    rect(d, 170, 78, 2, 6, GOLD)
    rect(d, 173, 79, 2, 5, GOLD)
    px(d, 166, 78, AMBER_HL); px(d, 170, 77, AMBER_HL); px(d, 173, 78, AMBER_HL)
    px(d, 168, 85, ROSE_HL); px(d, 171, 85, ARCANE_HL)
    px(d, 167, 85, GOLD_HL); px(d, 173, 85, GOLD_HL)
    px(d, 166, 79, GOLD_HL); px(d, 173, 79, GOLD_HL)
    px(d, 165, 80, GOLD_SH); px(d, 175, 80, GOLD_SH)
    px(d, 165, 83, GOLD_SH); px(d, 175, 83, GOLD_SH)
    # Tankard emblem right of the lettering.
    rect(d, 231, 80, 6, 6, "#e6a33b")
    rect(d, 232, 81, 2, 4, AMBER_HL)
    rect(d, 231, 80, 6, 1, "#1a120c")
    rect(d, 231, 85, 6, 1, "#1a120c")
    rect(d, 229, 79, 8, 2, CREAM)
    px(d, 230, 78, CREAM); px(d, 233, 78, CREAM)
    rect(d, 237, 82, 1, 2, COPPER)
    px(d, 236, 81, COPPER); px(d, 236, 84, COPPER)
    px(d, 232, 82, "#fff7d4")

    # Enchanted vines climbing the corner beams.
    def vine(x: int, side: int) -> None:
        for i, vy in enumerate(range(118, 144, 4)):
            px(d, x + (side if i % 2 else 0), vy, GREEN)
            px(d, x + (side if i % 2 else 0), vy + 1, GREEN_HL)
            px(d, x + (1 - side if i % 2 else side), vy + 2, GREEN)
            px(d, x + (side if i % 2 else 0), vy + 3, GREEN_HL)
        px(d, x, 123, ROSE_HL); px(d, x + 1, 123, ROSE)
        px(d, x, 131, ARCANE_HL); px(d, x + 1, 131, ARCANE)
        px(d, x, 139, AMBER_HL); px(d, x + 1, 139, AMBER)
        px(d, x + 1, 135, GREEN_HL); px(d, x + 1, 136, GREEN)
    vine(66, 1)
    vine(244, 0)

    # Ground grass with richer teal-green highlights and tiny wildflowers.
    rect(d, 0, 148, W, 32, "#243d32")
    rect(d, 0, 148, W, 1, "#4f7352")
    rect(d, 0, 149, W, 1, "#31594a")
    for _ in range(46):
        gx = rng.randrange(0, W)
        gy = rng.randrange(150, 179)
        rect(d, gx, gy, 2, 1, "#4f7352" if rng.random() < 0.5 else "#172a23")
    for _ in range(14):
        gx = rng.randrange(0, W)
        gy = rng.randrange(152, 178)
        px(d, gx, gy, ARCANE_SH if rng.random() < 0.5 else "#5b8f6e")
    # Cobblestone path in the same stepped widening shape.
    rect(d, 124, 150, 52, 8, "#2b3650")
    rect(d, 104, 158, 92, 10, "#2b3650")
    rect(d, 82, 168, 142, 12, "#2b3650")
    for row_y in range(150, 180, 4):
        if row_y < 158:
            xl, xr = 124, 176
        elif row_y < 168:
            xl, xr = 104, 196
        else:
            xl, xr = 82, 224
        x = xl + ((row_y // 4) % 2) * 4
        while x < xr:
            sw = 8 + (x % 3) * 2
            end = min(x + sw, xr)
            rect(d, x, row_y, end - x, 3, "#28354b")
            rect(d, x + 1, row_y, max(1, end - x - 1), 2, "#3a4a63" if ((x + row_y) % 3) else "#4f607d")
            px(d, x + 1, row_y, "#627490")
            if ((x + row_y) % 5) == 0 and x + 2 < end:
                px(d, x + 2, row_y + 1, "#4f7352")
            if ((x + row_y) % 7) == 0 and x + 3 < end:
                px(d, x + 3, row_y + 1, "#6fc8c2" if ((x + row_y) % 14) == 0 else "#7d8ea8")
            x += sw
    # Path edge stones and mossy joints.
    rect(d, 124, 150, 52, 1, "#65788f")
    rect(d, 104, 158, 92, 1, "#65788f")
    rect(d, 82, 168, 142, 1, "#65788f")
    px(d, 124, 150, ARCANE_HL); px(d, 176, 150, "#65788f")
    px(d, 104, 158, "#65788f"); px(d, 196, 158, ARCANE_HL)
    px(d, 82, 168, "#65788f"); px(d, 224, 168, "#65788f")
    for mx_, my_ in [(126, 154), (174, 156), (108, 162), (194, 164), (86, 172), (222, 175)]:
        px(d, mx_, my_, "#4f7352")
        px(d, mx_ + 1, my_, "#5b8f6e")
    # Threshold copper strip beneath the doorway.
    rect(d, 130, 148, 34, 2, "#6a3e1c")
    rect(d, 131, 148, 32, 1, COPPER_HL)
    px(d, 130, 148, GOLD_HL); px(d, 163, 148, GOLD_HL)
    px(d, 132, 149, COPPER_SH); px(d, 161, 149, COPPER_SH)
    px(d, 147, 149, GOLD_SH)

    # Glowing arcane rune seal inlaid in the cobbles before the door.
    seal_cx, seal_cy = 147, 157
    for yy in range(seal_cy - 7, seal_cy + 8):
        for xx in range(seal_cx - 7, seal_cx + 8):
            dx = xx - seal_cx
            dy = yy - seal_cy
            dist = (dx * dx + dy * dy) ** 0.5
            if 4.0 <= dist <= 6.0:
                px(d, xx, yy, ARCANE_HL if dist < 5.0 else ARCANE)
            elif dist <= 2.2:
                px(d, xx, yy, GOLD_HL)
    px(d, seal_cx - 3, seal_cy, GOLD); px(d, seal_cx + 3, seal_cy, GOLD)
    px(d, seal_cx, seal_cy - 3, GOLD); px(d, seal_cx, seal_cy + 3, GOLD)
    px(d, seal_cx - 2, seal_cy - 2, GOLD_SH); px(d, seal_cx + 2, seal_cy - 2, GOLD_SH)
    px(d, seal_cx - 2, seal_cy + 2, GOLD_SH); px(d, seal_cx + 2, seal_cy + 2, GOLD_SH)
    px(d, seal_cx - 1, seal_cy - 1, "#fff7d4"); px(d, seal_cx + 1, seal_cy + 1, "#fff7d4")
    px(d, seal_cx - 1, seal_cy + 1, GOLD_HL); px(d, seal_cx + 1, seal_cy - 1, GOLD_HL)
    px(d, seal_cx, seal_cy, "#fff7d4")
    px(d, seal_cx - 5, seal_cy, ARCANE_SH); px(d, seal_cx + 5, seal_cy, ARCANE_SH)
    px(d, seal_cx, seal_cy - 5, ARCANE_SH); px(d, seal_cx, seal_cy + 5, ARCANE_SH)

    # Barrels with copper bands and glowing arcane marks.
    def barrel(bx: int, by: int, bw: int = 18, bh: int = 18) -> None:
        rect(d, bx, by, bw, bh, WOOD_SH)
        rect(d, bx + 1, by + 1, bw - 2, bh - 2, WOOD)
        rect(d, bx + 2, by + 2, 4, bh - 4, WOOD_HL)
        rect(d, bx, by + 4, bw, 1, COPPER)
        rect(d, bx, by + bh - 5, bw, 1, COPPER)
        rect(d, bx + 3, by + bh - 4, 1, 1, COPPER_HL)
        rect(d, bx + bw - 4, by + 4, 1, 1, COPPER_HL)
        px(d, bx + 4, by + 4, GOLD_HL); px(d, bx + bw - 5, by + bh - 5, GOLD_HL)
        cx_, cy_ = bx + bw // 2, by + bh // 2
        px(d, cx_, cy_, GOLD_HL)
        px(d, cx_ - 1, cy_, ARCANE); px(d, cx_ + 1, cy_, ARCANE)
        px(d, cx_, cy_ - 1, ARCANE); px(d, cx_, cy_ + 1, ARCANE)
    barrel(44, 137, 18, 18)
    barrel(64, 141, 16, 16)

    # Crates with copper corner studs and a small star sigil.
    rect(d, 246, 141, 17, 15, WOOD_SH)
    rect(d, 247, 142, 15, 13, WOOD)
    rect(d, 247, 146, 15, 1, WOOD_SH)
    rect(d, 247, 149, 15, 1, WOOD_SH)
    rect(d, 247, 142, 2, 13, WOOD_HL)
    px(d, 246, 141, COPPER_HL); px(d, 262, 141, COPPER_HL)
    px(d, 246, 155, COPPER_HL); px(d, 262, 155, COPPER_HL)
    px(d, 254, 148, GOLD_HL)
    px(d, 253, 148, ARCANE); px(d, 255, 148, ARCANE)
    px(d, 254, 147, ARCANE); px(d, 254, 149, ARCANE)

    # Courtyard table, benches, mugs and a lit candle.
    rect(d, 262, 144, 28, 3, WOOD)
    rect(d, 262, 144, 28, 1, WOOD_HL)
    rect(d, 262, 146, 28, 1, WOOD_SH)
    px(d, 262, 144, COPPER_HL); px(d, 289, 144, COPPER_HL)
    rect(d, 268, 147, 2, 7, WOOD_SH)
    rect(d, 282, 147, 2, 7, WOOD_SH)
    px(d, 268, 147, COPPER_HL); px(d, 282, 147, COPPER_HL)
    rect(d, 256, 151, 8, 2, WOOD_SH)
    rect(d, 288, 151, 8, 2, WOOD_SH)
    px(d, 256, 151, COPPER_SH); px(d, 288, 151, COPPER_SH)
    rect(d, 266, 141, 5, 3, AMBER)
    rect(d, 266, 140, 5, 1, CREAM)
    px(d, 267, 141, AMBER_HL); px(d, 267, 140, "#fff7d4")
    rect(d, 276, 141, 5, 3, AMBER)
    rect(d, 276, 140, 5, 1, CREAM)
    px(d, 277, 141, AMBER_HL); px(d, 277, 140, "#fff7d4")
    rect(d, 282, 143, 4, 1, COPPER_SH)
    rect(d, 283, 139, 2, 4, CREAM)
    px(d, 283, 138, AMBER_HL); px(d, 284, 138, AMBER)
    px(d, 283, 137, "#fff7d4"); px(d, 284, 137, GOLD)
    px(d, 282, 137, AMBER_SH); px(d, 285, 138, AMBER_SH)

    # Ornate copper lantern posts with glowing lanterns and finials.
    def lantern_post(x: int, y_top: int, y_bottom: int) -> None:
        rect(d, x, y_top + 12, 3, y_bottom - y_top - 12, WOOD_SH)
        rect(d, x + 1, y_top + 12, 1, y_bottom - y_top - 12, WOOD)
        px(d, x + 1, y_top + 12, WOOD_HL)
        px(d, x + 1, y_top + 24, WOOD_HL)
        px(d, x + 1, y_top + 34, WOOD_HL)
        rect(d, x - 3, y_top + 2, 9, 1, COPPER_SH)
        rect(d, x - 2, y_top + 3, 7, 1, COPPER)
        px(d, x - 3, y_top + 2, COPPER_HL); px(d, x + 5, y_top + 2, GOLD_HL)
        rect(d, x - 1, y_top + 4, 5, 7, COPPER_SH)
        rect(d, x, y_top + 4, 5, 1, COPPER)
        rect(d, x + 1, y_top + 5, 3, 5, AMBER)
        rect(d, x + 2, y_top + 5, 1, 2, AMBER_HL)
        px(d, x + 2, y_top + 4, "#fff7d4"); px(d, x + 1, y_top + 6, AMBER_HL)
        px(d, x + 2, y_top + 9, GOLD_HL); px(d, x + 3, y_top + 6, AMBER)
        rect(d, x - 1, y_top + 11, 5, 1, COPPER)
        px(d, x - 1, y_top + 11, COPPER_HL); px(d, x + 3, y_top + 11, COPPER_HL)
        px(d, x + 2, y_top + 12, GOLD_HL)
        rect(d, x + 3, y_top + 0, 1, 2, COPPER_HL)
        px(d, x + 3, y_top, "#fff7d4")
        rect(d, x, y_bottom - 2, 3, 2, COPPER_SH)
        px(d, x + 1, y_bottom - 1, GOLD_HL)
        px(d, x + 1, y_bottom - 2, COPPER_HL)
    lantern_post(34, 106, 156)
    lantern_post(303, 106, 156)

    # Glowing crystal clusters on the grass beside the courtyard.
    def crystal_shard(x: int, base_y: int, color: str, hl: str, dark: str, height: int) -> None:
        tip_y = base_y - height + 1
        px(d, x, tip_y, hl)
        px(d, x, tip_y + 1, hl)
        px(d, x, tip_y + 2, color)
        px(d, x + 1, tip_y + 2, color)
        px(d, x, tip_y + 3, color)
        px(d, x + 1, tip_y + 3, dark)
        px(d, x, tip_y + 4, hl if height >= 6 else color)
        px(d, x + 1, tip_y + 4, dark)
        px(d, x, tip_y + 5, color)
        px(d, x + 1, tip_y + 5, dark)
        px(d, x, tip_y + 6, color)
        px(d, x + 1, tip_y + 6, dark)
        px(d, x, tip_y + 7, dark)
        px(d, x + 1, tip_y + 7, dark)
        px(d, x, base_y, dark)
        px(d, x + 1, base_y, dark)

    def crystal_cluster(bx: int, by: int) -> None:
        crystal_shard(bx, by, ARCANE, ARCANE_HL, ARCANE_SH, 8)
        crystal_shard(bx + 3, by, VIOLET, VIOLET_HL, VIOLET_SH, 6)
        crystal_shard(bx - 3, by, ARCANE, ARCANE_HL, ARCANE_SH, 5)
        crystal_shard(bx + 5, by + 1, VIOLET, VIOLET_HL, VIOLET_SH, 4)
        px(d, bx - 1, by - 9, ARCANE_HL); px(d, bx + 4, by - 7, VIOLET_HL)
        px(d, bx - 2, by - 4, ARCANE); px(d, bx + 6, by - 3, VIOLET)
    crystal_cluster(40, 164)
    crystal_cluster(295, 165)

    # Glowing enchanted mushrooms along the grass edges.
    def mushroom(mx: int, my: int, cap: str, cap_hl: str) -> None:
        rect(d, mx, my, 4, 2, cap)
        px(d, mx + 1, my, cap_hl); px(d, mx + 2, my, cap_hl)
        px(d, mx + 1, my + 1, cap_hl); px(d, mx + 3, my + 1, cap_hl)
        rect(d, mx + 1, my + 2, 2, 3, "#d9c7a3")
        px(d, mx + 2, my + 3, "#b7a586")
        px(d, mx + 1, my - 1, cap_hl)
        px(d, mx - 1, my + 1, cap_hl); px(d, mx + 4, my + 1, cap)
    mushroom(15, 169, ARCANE, ARCANE_HL)
    mushroom(21, 171, VIOLET, VIOLET_HL)
    mushroom(49, 175, ROSE, ROSE_HL)
    mushroom(54, 177, AMBER, AMBER_HL)
    mushroom(285, 175, ARCANE, ARCANE_HL)
    mushroom(291, 173, ROSE, ROSE_HL)
    mushroom(309, 169, AMBER, AMBER_HL)
    mushroom(314, 171, ARCANE, ARCANE_HL)

    # Grass tufts, moss and wildflowers.
    for gx, gy in [(20, 154), (48, 158), (238, 160), (288, 158), (16, 172), (302, 170),
                   (60, 168), (96, 172), (228, 176)]:
        rect(d, gx, gy, 1, 3, GREEN_HL)
        px(d, gx + 1, gy + 1, GREEN_HL)
        px(d, gx - 1, gy + 2, GREEN_SH)
        px(d, gx + 1, gy + 3, GREEN_SH)
    px(d, 26, 163, AMBER_HL); px(d, 26, 164, GREEN)
    px(d, 296, 162, ROSE_HL); px(d, 296, 163, GREEN)
    px(d, 240, 169, ARCANE_HL); px(d, 240, 170, GREEN)
    px(d, 104, 174, AMBER_HL); px(d, 104, 175, GREEN)
    px(d, 214, 174, ARCANE_HL); px(d, 214, 175, GREEN)
    px(d, 10, 164, ROSE_HL); px(d, 10, 165, GREEN)

    # Floating fae lights around the courtyard and sky.
    def fae(x: int, y: int, color: str, hl: str, dim: str) -> None:
        px(d, x, y, hl); px(d, x + 1, y, hl)
        px(d, x, y + 1, color); px(d, x + 1, y + 1, color)
        px(d, x - 1, y, dim); px(d, x + 2, y, dim)
        px(d, x, y - 1, dim); px(d, x, y + 2, dim)
        px(d, x + 2, y + 2, dim)
    fae(57, 46, ARCANE, ARCANE_HL, ARCANE_DIM)
    fae(236, 38, AMBER, AMBER_HL, AMBER_SH)
    fae(262, 86, ROSE, ROSE_HL, ROSE_SH)
    fae(42, 124, ARCANE, ARCANE_HL, ARCANE_DIM)
    fae(299, 122, AMBER, AMBER_HL, AMBER_SH)
    fae(98, 88, ROSE, ROSE_HL, ROSE_SH)
    fae(218, 91, ARCANE, ARCANE_HL, ARCANE_DIM)

    # Low-alpha warm and arcane glow patches over the lights.
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)

    def glow(x: int, y: int, w: int, h: int, color: tuple[int, int, int], alpha: int) -> None:
        od.rectangle([x, y, x + w - 1, y + h - 1], fill=(color[0], color[1], color[2], alpha))

    amber_rgb = (255, 184, 77)
    arcane_rgb = (105, 200, 194)
    rose_rgb = (255, 140, 190)
    violet_rgb = (140, 100, 210)
    gold_rgb = (255, 209, 102)
    moon_rgb = (255, 230, 180)
    glow(76, 106, 40, 24, amber_rgb, 42)
    glow(202, 106, 40, 24, amber_rgb, 42)
    glow(124, 148, 60, 22, amber_rgb, 54)
    glow(130, 104, 34, 42, amber_rgb, 22)
    glow(158, 72, 86, 22, amber_rgb, 20)
    glow(117, 112, 10, 12, amber_rgb, 36)
    glow(170, 112, 12, 12, amber_rgb, 36)
    glow(30, 116, 18, 22, amber_rgb, 42)
    glow(297, 116, 18, 22, amber_rgb, 42)
    glow(70, 69, 12, 10, amber_rgb, 26)
    glow(234, 69, 12, 10, amber_rgb, 26)
    glow(80, 114, 30, 8, arcane_rgb, 14)
    glow(206, 114, 30, 8, arcane_rgb, 14)
    glow(150, 39, 12, 12, amber_rgb, 42)
    glow(150, 20, 12, 10, gold_rgb, 28)
    glow(36, 153, 12, 14, arcane_rgb, 28)
    glow(290, 153, 12, 14, violet_rgb, 24)
    glow(139, 151, 16, 14, arcane_rgb, 30)
    glow(141, 155, 12, 6, gold_rgb, 18)
    glow(281, 136, 6, 9, amber_rgb, 34)
    glow(258, 8, 30, 26, moon_rgb, 10)
    glow(203, 14, 24, 16, amber_rgb, 16)
    glow(286, 78, 16, 16, amber_rgb, 14)
    glow(298, 84, 20, 20, amber_rgb, 12)
    glow(6, 99, 28, 18, amber_rgb, 10)
    glow(38, 120, 8, 8, arcane_rgb, 24)
    glow(294, 118, 8, 8, amber_rgb, 22)
    glow(54, 43, 8, 8, arcane_rgb, 22)
    glow(233, 35, 8, 8, amber_rgb, 22)
    glow(259, 83, 8, 8, rose_rgb, 20)
    glow(95, 85, 8, 8, rose_rgb, 20)
    glow(215, 88, 8, 8, arcane_rgb, 20)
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

    # Row 3: animated floating fae wisps. Cols 0-1 arcane wisp, cols 2-3 amber wisp.
    def draw_wisp(col: int, frame: int, color: str, hl: str, dim: str) -> None:
        c = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
        d = ImageDraw.Draw(c)
        cx, cy = (8, 8) if frame == 0 else (7, 7)
        rect(d, cx, cy, 2, 1, hl)
        rect(d, cx, cy + 1, 2, 1, color)
        px(d, cx - 1, cy, dim); px(d, cx + 2, cy, dim)
        px(d, cx, cy - 1, dim); px(d, cx + 1, cy + 2, dim)
        px(d, cx + 2, cy + 2, dim)
        px(d, cx - 2, cy + 2, dim); px(d, cx - 3, cy + 3, dim)
        px(d, cx - 1, cy + 3, color)
        px(d, cx + 1, cy - 2, dim); px(d, cx + 2, cy - 3, dim)
        sheet.paste(c, cell(col, 3))
    draw_wisp(0, 0, ARCANE, ARCANE_HL, ARCANE_SH)
    draw_wisp(1, 1, ARCANE, ARCANE_HL, ARCANE_SH)
    draw_wisp(2, 0, AMBER, AMBER_HL, AMBER_SH)
    draw_wisp(3, 1, AMBER, AMBER_HL, AMBER_SH)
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

def build_fantasy_textures() -> None:
    """Richer pixel textures: warm wood grain, aged parchment, midnight star-dust
    slate, ornate copper frames with gold gems and an ornamental divider."""
    rng = random.Random(77)
    wood = Image.new("RGB", (32, 32), rgb("#24150e"))
    d = ImageDraw.Draw(wood)
    for y in range(0, 32, 8):
        rect(d, 0, y, 32, 1, "#120a07")
        rect(d, 0, y + 1, 32, 1, "#3a2618")
        rect(d, 0, y + 2, 32, 2, "#2c1c12")
        rect(d, 0, y + 4, 32, 4, "#22150e")
        for x in range(0, 32, 2):
            px(d, x + rng.randrange(0, 2), y + 2 + rng.randrange(0, 4),
               "#463022" if rng.random() < 0.5 else "#332218")
        px(d, rng.randrange(0, 32), y + 4, "#120a07")
    rect(d, 15, 13, 4, 2, "#160e09")
    px(d, 16, 13, "#332218"); px(d, 17, 14, "#332218")
    rect(d, 27, 26, 3, 1, "#160e09")
    px(d, 4, 3, COPPER_SH); px(d, 20, 7, COPPER_SH)
    px(d, 9, 25, "#332218"); px(d, 22, 22, "#463022")
    wood.save(ASSETS / "bg-wood.png")

    parch = Image.new("RGB", (64, 64), rgb("#f3e8cf"))
    d = ImageDraw.Draw(parch)
    for _ in range(220):
        x = rng.randrange(0, 64); y = rng.randrange(0, 64)
        px(d, x, y, "#e8d9ba" if rng.random() < 0.65 else "#f9eed7")
        if rng.random() < 0.12:
            px(d, x + 1, y, "#e8d9ba")
    for _ in range(24):
        x = rng.randrange(0, 60); y = rng.randrange(0, 64)
        px(d, x, y, "#f2dca8"); px(d, x + 1, y, "#f2dca8")
    for x, y in [(12, 19), (41, 8), (55, 33), (23, 47), (38, 58), (6, 41)]:
        px(d, x, y, "#cdb99c"); px(d, x + 1, y + 1, "#cdb99c")
    for y in range(0, 64, 16):
        px(d, 0, y + 1, "#dcc8a5"); px(d, 1, y + 1, "#dcc8a5")
    px(d, 32, 0, "#dcc8a5"); px(d, 32, 1, "#dcc8a5")
    parch.save(ASSETS / "bg-parchment.png")

    slate = Image.new("RGB", (32, 32), rgb("#0c1321"))
    d = ImageDraw.Draw(slate)
    for y in range(0, 32, 8):
        rect(d, 0, y, 32, 1, "#080c14")
        rect(d, 0, y + 1, 32, 1, "#18233a")
        for _ in range(16):
            px(d, rng.randrange(0, 32), y + 2 + rng.randrange(0, 5),
               "#142036" if rng.random() < 0.6 else "#20304a")
    for x, y, c in [(5, 7, "#2e4a56"), (19, 22, "#5a4a2c"), (29, 11, "#2f4455"),
                    (12, 29, "#54432a"), (3, 18, "#22354d"), (26, 3, "#2d4650"),
                    (14, 12, "#4d3b26"), (23, 28, "#273f50")]:
        px(d, x, y, c)
    slate.save(ASSETS / "bg-slate.png")

    # 24x24 copper frame for 8px border-image slices; center stays transparent.
    frame = Image.new("RGBA", (24, 24), (0, 0, 0, 0))
    d = ImageDraw.Draw(frame)
    top_rows = ["#120a07", COPPER_HL, COPPER, COPPER_SH, "#2a180f", AMBER_LO, COPPER_SH, "#120a07"]
    bot_rows = ["#120a07", COPPER_SH, AMBER_LO, "#2a180f", COPPER_SH, COPPER, COPPER_HL, "#120a07"]
    left_cols = ["#120a07", COPPER_HL, COPPER, COPPER_SH, "#2a180f", AMBER_LO, COPPER_SH, "#120a07"]
    right_cols = ["#120a07", COPPER_SH, AMBER_LO, "#2a180f", COPPER_SH, COPPER, COPPER_HL, "#120a07"]
    for x in range(24):
        rect(d, x, 0, 1, 1, top_rows[0]); rect(d, x, 1, 1, 1, top_rows[1])
        rect(d, x, 2, 1, 1, top_rows[2]); rect(d, x, 3, 1, 1, top_rows[3])
        rect(d, x, 4, 1, 1, top_rows[4]); rect(d, x, 5, 1, 1, top_rows[5])
        rect(d, x, 6, 1, 1, top_rows[6]); rect(d, x, 7, 1, 1, top_rows[7])
        rect(d, x, 16, 1, 1, bot_rows[0]); rect(d, x, 17, 1, 1, bot_rows[1])
        rect(d, x, 18, 1, 1, bot_rows[2]); rect(d, x, 19, 1, 1, bot_rows[3])
        rect(d, x, 20, 1, 1, bot_rows[4]); rect(d, x, 21, 1, 1, bot_rows[5])
        rect(d, x, 22, 1, 1, bot_rows[6]); rect(d, x, 23, 1, 1, bot_rows[7])
    for y in range(8, 16):
        for x, c in enumerate(left_cols):
            rect(d, x, y, 1, 1, c)
        for i, c in enumerate(right_cols):
            rect(d, 16 + i, y, 1, 1, c)
    # Gold gem ornaments in the four corners.
    for cx, cy in [(3, 3), (19, 3), (3, 19), (19, 19)]:
        rect(d, cx - 1, cy - 1, 3, 2, COPPER_HL)
        rect(d, cx - 1, cy + 1, 3, 1, COPPER_SH)
        px(d, cx, cy, GOLD_HL); px(d, cx + 1, cy, GOLD)
        px(d, cx, cy + 1, GOLD_SH); px(d, cx + 1, cy + 1, COPPER)
        px(d, cx - 1, cy, COPPER); px(d, cx + 2, cy + 1, COPPER_SH)
    for x, y in [(1, 1), (22, 1), (1, 22), (22, 22)]:
        px(d, x, y, GOLD_HL)
    px(d, 4, 1, COPPER_HL); px(d, 19, 1, COPPER_HL)
    px(d, 1, 4, COPPER_HL); px(d, 1, 19, COPPER_HL)
    px(d, 4, 22, COPPER_HL); px(d, 19, 22, COPPER_HL)
    px(d, 22, 4, COPPER_HL); px(d, 22, 19, COPPER_HL)
    frame.save(ASSETS / "ui-frame.png")

    # 16x16 copper card frame for 4px border-image slices; center stays transparent.
    card = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    d = ImageDraw.Draw(card)
    for x in range(16):
        rect(d, x, 0, 1, 1, "#120a07"); rect(d, x, 1, 1, 1, COPPER_HL)
        rect(d, x, 2, 1, 1, COPPER); rect(d, x, 3, 1, 1, COPPER_SH)
        rect(d, x, 12, 1, 1, COPPER_SH); rect(d, x, 13, 1, 1, COPPER)
        rect(d, x, 14, 1, 1, COPPER_HL); rect(d, x, 15, 1, 1, "#120a07")
    for y in range(4, 12):
        rect(d, 0, y, 1, 1, "#120a07"); rect(d, 1, y, 1, 1, COPPER_HL)
        rect(d, 2, y, 1, 1, COPPER); rect(d, 3, y, 1, 1, COPPER_SH)
        rect(d, 12, y, 1, 1, COPPER_SH); rect(d, 13, y, 1, 1, COPPER)
        rect(d, 14, y, 1, 1, COPPER_HL); rect(d, 15, y, 1, 1, "#120a07")
    for cx, cy in [(2, 2), (13, 2), (2, 13), (13, 13)]:
        px(d, cx, cy, GOLD_HL); px(d, cx + 1, cy, GOLD_SH)
        px(d, cx, cy + 1, COPPER_SH); px(d, cx + 1, cy + 1, COPPER_HL)
    px(d, 1, 1, GOLD); px(d, 14, 1, GOLD); px(d, 1, 14, GOLD); px(d, 14, 14, GOLD)
    px(d, 4, 1, COPPER_HL); px(d, 11, 1, COPPER_HL)
    px(d, 1, 4, COPPER_HL); px(d, 1, 11, COPPER_HL)
    px(d, 4, 14, COPPER_HL); px(d, 11, 14, COPPER_HL)
    px(d, 14, 4, COPPER_HL); px(d, 14, 11, COPPER_HL)
    card.save(ASSETS / "ui-card-frame.png")

    div = Image.new("RGBA", (32, 4), (0, 0, 0, 0)); d = ImageDraw.Draw(div)
    rect(d, 0, 0, 32, 1, "#120a07"); rect(d, 0, 1, 32, 1, COPPER)
    rect(d, 0, 2, 32, 1, COPPER_SH); rect(d, 0, 3, 32, 1, "#120a07")
    for x in range(0, 32, 8):
        rect(d, x, 1, 2, 1, COPPER_HL); px(d, x + 4, 2, COPPER_HL)
    px(d, 15, 0, GOLD_HL); px(d, 16, 0, GOLD_HL)
    px(d, 14, 1, GOLD); px(d, 15, 1, GOLD_HL); px(d, 16, 1, GOLD_HL); px(d, 17, 1, GOLD)
    px(d, 15, 2, GOLD_SH); px(d, 16, 2, GOLD_SH)
    px(d, 15, 3, GOLD_SH); px(d, 16, 3, GOLD_SH)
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

def build_fantasy_logo() -> None:
    """Ornate 48px crest: starry midnight field, haloed crown, tankard, arcane glints."""
    img = Image.new("RGBA", (48, 48), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    rect(d, 1, 1, 46, 46, "#120a07")
    rect(d, 2, 2, 44, 44, "#141f33")
    rect(d, 2, 2, 44, 1, COPPER)
    rect(d, 2, 45, 44, 1, COPPER_SH)
    rect(d, 2, 2, 1, 44, COPPER_HL)
    rect(d, 45, 2, 1, 44, COPPER_SH)
    rect(d, 3, 3, 4, 4, COPPER_HL); px(d, 4, 4, GOLD_HL); px(d, 5, 5, GOLD_SH); px(d, 4, 5, COPPER)
    rect(d, 41, 3, 4, 4, COPPER_HL); px(d, 42, 4, GOLD_HL); px(d, 41, 5, GOLD_SH); px(d, 42, 5, COPPER)
    rect(d, 3, 41, 4, 4, COPPER_HL); px(d, 4, 42, GOLD_HL); px(d, 5, 43, GOLD_SH); px(d, 4, 43, COPPER)
    rect(d, 41, 41, 4, 4, COPPER_HL); px(d, 42, 42, GOLD_HL); px(d, 41, 43, GOLD_SH); px(d, 42, 43, COPPER)
    px(d, 1, 1, GOLD_HL); px(d, 46, 1, GOLD_HL); px(d, 1, 46, GOLD_HL); px(d, 46, 46, GOLD_HL)
    # Star-dust and arcane glints inside the midnight field.
    for sx, sy, sc in [(7, 20, "#2d4650"), (40, 21, "#5a4a2c"), (9, 39, "#2d4650"),
                       (39, 39, "#54432a"), (24, 3, "#4d3b26"), (8, 6, "#2e4a56"),
                       (40, 6, "#2e4a56")]:
        px(d, sx, sy, sc)
    px(d, 6, 10, ARCANE_HL); px(d, 7, 11, ARCANE_SH)
    px(d, 40, 9, ARCANE_HL); px(d, 41, 10, ARCANE_SH)
    px(d, 6, 23, GOLD_HL); px(d, 41, 24, GOLD_HL)
    px(d, 8, 40, ARCANE); px(d, 40, 40, ARCANE)
    px(d, 15, 6, AMBER_SH); px(d, 33, 6, AMBER_SH)
    px(d, 19, 3, GOLD_SH); px(d, 29, 3, GOLD_SH)
    # Haloed crown.
    px(d, 9, 7, AMBER_SH); px(d, 38, 7, AMBER_SH); px(d, 8, 17, AMBER_SH); px(d, 39, 17, AMBER_SH)
    rect(d, 9, 16, 30, 8, "#1a120c"); rect(d, 11, 16, 26, 5, AMBER)
    rect(d, 10, 8, 5, 9, AMBER); rect(d, 21, 6, 6, 11, AMBER); rect(d, 33, 8, 5, 9, AMBER)
    rect(d, 10, 7, 5, 1, AMBER_HL); rect(d, 21, 5, 6, 1, AMBER_HL); rect(d, 33, 7, 5, 1, AMBER_HL)
    px(d, 11, 8, GOLD_HL); px(d, 22, 6, GOLD_HL); px(d, 34, 8, GOLD_HL)
    px(d, 10, 9, AMBER_HL); px(d, 33, 9, AMBER_HL); px(d, 21, 7, AMBER_HL)
    rect(d, 17, 17, 3, 4, CRIMSON); px(d, 18, 18, ROSE_HL)
    rect(d, 28, 17, 3, 4, "#31507b"); px(d, 29, 18, ARCANE_HL)
    rect(d, 12, 16, 4, 2, AMBER_HL)
    px(d, 24, 17, GOLD_HL); px(d, 13, 19, AMBER); px(d, 36, 19, AMBER_SH)
    px(d, 15, 20, AMBER_HL); px(d, 34, 20, AMBER_SH)
    # Tankard with foam and copper handle.
    rect(d, 18, 28, 14, 12, "#e6a33b"); rect(d, 20, 30, 4, 8, AMBER_HL)
    rect(d, 27, 31, 2, 5, "#c9782b"); px(d, 24, 31, GOLD_HL); px(d, 25, 31, GOLD_SH)
    rect(d, 17, 27, 16, 2, "#1a120c"); rect(d, 18, 39, 14, 1, "#1a120c")
    rect(d, 16, 24, 18, 4, CREAM); rect(d, 18, 22, 3, 2, CREAM); rect(d, 28, 22, 3, 2, CREAM)
    px(d, 18, 24, "#fff7d4"); px(d, 30, 25, "#fff7d4")
    rect(d, 32, 31, 5, 2, COPPER); rect(d, 36, 32, 2, 6, COPPER); rect(d, 32, 38, 5, 2, COPPER)
    px(d, 33, 31, COPPER_HL); px(d, 36, 32, COPPER_HL); px(d, 33, 38, COPPER_HL)
    px(d, 19, 29, "#fff7d4"); px(d, 31, 38, AMBER_SH); px(d, 22, 37, AMBER_SH)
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

def build_fantasy_icon_svg() -> None:
    svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32" shape-rendering="crispEdges">
<rect x="1" y="1" width="30" height="30" fill="#120a07"/>
<rect x="2" y="2" width="28" height="28" fill="#141f33"/>
<rect x="2" y="2" width="28" height="1" fill="#c98445"/>
<rect x="2" y="29" width="28" height="1" fill="#7b4a1f"/>
<rect x="2" y="2" width="1" height="28" fill="#f0b36a"/>
<rect x="29" y="2" width="1" height="28" fill="#7b4a1f"/>
<rect x="3" y="3" width="2" height="2" fill="#ffd166"/>
<rect x="27" y="3" width="2" height="2" fill="#ffd166"/>
<rect x="3" y="27" width="2" height="2" fill="#ffd166"/>
<rect x="27" y="27" width="2" height="2" fill="#ffd166"/>
<rect x="6" y="6" width="1" height="1" fill="#69c8c2"/>
<rect x="25" y="6" width="1" height="1" fill="#69c8c2"/>
<rect x="4" y="5" width="1" height="1" fill="#d98a2e"/>
<rect x="27" y="5" width="1" height="1" fill="#d98a2e"/>
<rect x="4" y="12" width="1" height="1" fill="#d98a2e"/>
<rect x="27" y="12" width="1" height="1" fill="#d98a2e"/>
<rect x="5" y="10" width="22" height="5" fill="#ffb84d"/>
<rect x="6" y="10" width="20" height="2" fill="#ffe6a8"/>
<rect x="5" y="6" width="3" height="5" fill="#ffb84d"/>
<rect x="12" y="4" width="4" height="7" fill="#ffb84d"/>
<rect x="22" y="6" width="3" height="5" fill="#ffb84d"/>
<rect x="5" y="5" width="3" height="1" fill="#ffe6a8"/>
<rect x="12" y="3" width="4" height="1" fill="#ffe6a8"/>
<rect x="22" y="5" width="3" height="1" fill="#ffe6a8"/>
<rect x="9" y="11" width="2" height="2" fill="#a33a2c"/>
<rect x="17" y="11" width="2" height="2" fill="#69c8c2"/>
<rect x="5" y="13" width="2" height="1" fill="#ffe6a8"/>
<rect x="10" y="14" width="12" height="2" fill="#141f33"/>
<rect x="10" y="17" width="10" height="8" fill="#e6a33b"/>
<rect x="11" y="18" width="2" height="4" fill="#ffe6a8"/>
<rect x="9" y="15" width="12" height="3" fill="#f4ead2"/>
<rect x="11" y="14" width="2" height="1" fill="#f4ead2"/>
<rect x="19" y="14" width="2" height="1" fill="#f4ead2"/>
<rect x="21" y="19" width="2" height="1" fill="#c98445"/>
<rect x="23" y="20" width="1" height="4" fill="#c98445"/>
<rect x="21" y="24" width="2" height="1" fill="#c98445"/>
<rect x="10" y="25" width="10" height="1" fill="#1a120c"/>
<rect x="5" y="18" width="1" height="1" fill="#b9f3ea"/>
<rect x="26" y="18" width="1" height="1" fill="#b9f3ea"/>
<rect x="6" y="21" width="1" height="1" fill="#ffd166"/>
<rect x="25" y="21" width="1" height="1" fill="#ffd166"/>
</svg>'''
    (ROOT / "icon.svg").write_text(svg, encoding="utf-8")

def main() -> None:
    # Tavern scenes live in scripts/build_taverns.py; this script builds the sprite sheet,
    # textures, crest logo and package icon.
    build_sprites().save(ASSETS / "sprites.png")
    build_fantasy_textures()
    build_fantasy_logo()
    build_fantasy_icon_svg()
    print("sprites/textures/logo/icon generated")

if __name__ == "__main__":
    main()
