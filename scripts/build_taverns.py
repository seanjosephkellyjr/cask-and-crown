#!/usr/bin/env python3
"""Generate five alternative 320x180 pixel-art tavern scenes for Cask & Crown."""
from __future__ import annotations
import math
import random
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parents[1] / "panel" / "assets"
OUT.mkdir(parents=True, exist_ok=True)
W, H = 320, 180

INK = "#1a120c"; CREAM = "#f4ead2"; WHITE = "#fff7d4"
AMBER = "#ffb84d"; AMBER_HL = "#ffe6a8"; AMBER_SH = "#d98a2e"
COPPER = "#b87333"; COPPER_HL = "#e6a45b"; COPPER_SH = "#74451c"
GOLD = "#ffd166"; GOLD_HL = "#fff2a8"; GOLD_SH = "#c9862a"
WOOD = "#5a3b22"; WOOD_SH = "#3a2516"; WOOD_HL = "#7b5334"
PLASTER = "#e8dac0"; PLASTER_SH = "#cbb89b"; PLASTER_HL = "#f6edd6"
BEAM = "#2a1c13"; BEAM_HL = "#483223"
STONE = "#3d4a60"; STONE_HL = "#566478"; STONE_SH = "#2b3548"
ROOF = "#2f4159"; ROOF_HL = "#435a73"; ROOF_SH = "#1c2a3d"
ARCANE = "#69c8c2"; ARCANE_HL = "#b9f3ea"; ARCANE_SH = "#357b78"
ROSE = "#d97992"; ROSE_HL = "#ffb3c6"; ROSE_SH = "#8c4660"
VIOLET = "#8c67cf"; VIOLET_HL = "#b99be9"; VIOLET_SH = "#4e3a86"
CRIMSON = "#a33a2c"; CRIMSON_HL = "#c84f3d"; CRIMSON_SH = "#6b241b"
GREEN = "#4f7352"; GREEN_HL = "#7fb38a"; GREEN_SH = "#1e3324"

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

def rgb(h: str) -> tuple[int, int, int]:
    s = h.lstrip("#")
    return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16))

def lerp(a, b, t):
    return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))

def blend(a, b, t):
    return lerp(a, b, max(0.0, min(1.0, t)))

def rect(d, x, y, w, h, c):
    fill = rgb(c) if isinstance(c, str) else c
    d.rectangle([x, y, x + w - 1, y + h - 1], fill=fill)

def px(d, x, y, c):
    fill = rgb(c) if isinstance(c, str) else c
    d.point((x, y), fill=fill)

def circle(d, cx, cy, r, c):
    fill = rgb(c) if isinstance(c, str) else c
    for yy in range(cy - r, cy + r + 1):
        for xx in range(cx - r, cx + r + 1):
            if (xx - cx) ** 2 + (yy - cy) ** 2 <= r * r:
                d.point((xx, yy), fill=fill)

def line_px(d, x1, y1, x2, y2, c):
    steps = max(abs(x2 - x1), abs(y2 - y1), 1)
    for i in range(steps + 1):
        px(d, round(x1 + (x2 - x1) * i / steps), round(y1 + (y2 - y1) * i / steps), c)

def draw_text(d, x, y, text, c):
    cx = x
    for ch in text:
        glyph = FONT[ch]
        for gy, row in enumerate(glyph):
            for gx, bit in enumerate(row):
                if bit == "#":
                    px(d, cx + gx, y + gy, c)
        cx += len(glyph[0]) + 1
    return cx

def sky_bands(d, top, mid, bot, horizon_y=104, horizon_glow=None):
    topc, midc, botc = rgb(top), rgb(mid), rgb(bot)
    def at(y):
        if y >= horizon_y:
            return botc
        t = y / horizon_y
        if t < 0.58:
            return lerp(topc, midc, t / 0.58)
        return lerp(midc, botc, (t - 0.58) / 0.42)
    for y in range(0, horizon_y, 4):
        rect(d, 0, y, W, min(4, horizon_y - y), at(y + 2))
    if horizon_glow:
        g = rgb(horizon_glow)
        rect(d, 0, horizon_y - 10, W, 10, blend(botc, g, 0.28))
    return at

def add_stars(d, rng, count=56, ymax=76, moon=None, palette=("#d7e0f4", "#ffe6a8", "#fff7d4")):
    for _ in range(count):
        sx = rng.randrange(2, W - 2)
        sy = rng.randrange(2, ymax)
        if moon and ((sx - moon[0]) ** 2 + (sy - moon[1]) ** 2) < (moon[2] + 8) ** 2:
            continue
        r = rng.random()
        if r < 0.5:
            px(d, sx, sy, palette[0] if rng.random() < 0.5 else "#8fa1c7")
        elif r < 0.8:
            px(d, sx, sy, palette[1])
        elif r < 0.93:
            px(d, sx, sy, palette[2]); px(d, sx + 1, sy, "#8fa1c7"); px(d, sx, sy + 1, "#8fa1c7")
        else:
            px(d, sx, sy, palette[2])
            px(d, sx - 1, sy, "#bfcbe6"); px(d, sx + 1, sy, "#bfcbe6")
            px(d, sx, sy - 1, "#bfcbe6"); px(d, sx, sy + 1, "#bfcbe6")

def add_moon(d, cx, cy, r, cut_dx, cut_dy, at, col="#ffe7b5", halo=True):
    cc = rgb(col)
    for yy in range(cy - r - 3, cy + r + 4):
        for xx in range(cx - r - 3, cx + r + 4):
            dx, dy = xx - cx, yy - cy
            dist2 = dx * dx + dy * dy
            if dist2 <= r * r:
                cdx, cdy = xx - (cx + cut_dx), yy - (cy + cut_dy)
                if cdx * cdx + cdy * cdy > (r - 1) ** 2:
                    px(d, xx, yy, "#fff6d8" if dx < -r // 3 and dy < r // 4 else cc)
            elif halo and r * r < dist2 <= (r + 2) ** 2:
                px(d, xx, yy, blend(at(yy), cc, 0.15))

def hills(d, ridge, color, bottom=148, snow=False):
    d.polygon(ridge + [(W, bottom), (0, bottom)], fill=rgb(color))
    if snow:
        for x, y in ridge:
            if y <= 88:
                px(d, x, y, "#5a6082"); px(d, x + 1, y, "#434b70")

def grass_ground(d, rng, color="#243d32", hi="#4f7352", sh="#172a23", top=148):
    rect(d, 0, top, W, H - top, color)
    rect(d, 0, top, W, 1, hi)
    rect(d, 0, top + 1, W, 1, "#31594a")
    for _ in range(38):
        gx = rng.randrange(0, W); gy = rng.randrange(top + 2, H - 1)
        rect(d, gx, gy, 2, 1, hi if rng.random() < 0.5 else sh)

def cobble_path(d, rows, palette=("#28354b", "#3a4a63", "#4f607d", "#627490"), edge="#65788f"):
    # rows: [(y_start, height, x_left, x_right), ...] contiguous widening slabs
    for y_start, h, xl, xr in rows:
        rect(d, xl, y_start, xr - xl, h, palette[0])
        rect(d, xl, y_start, xr - xl, 1, edge)
        for row_y in range(y_start + 2, y_start + h, 4):
            x = xl + ((row_y // 4) % 2) * 4
            while x < xr:
                sw = 8 + (x % 3) * 2
                end = min(x + sw, xr)
                rect(d, x, row_y, end - x, 3, palette[0])
                rect(d, x + 1, row_y, max(1, end - x - 1), 2, palette[1] if ((x + row_y) % 3) else palette[2])
                px(d, x + 1, row_y, palette[3])
                if ((x + row_y) % 5) == 0 and x + 2 < end:
                    px(d, x + 2, row_y + 1, "#4f7352")
                x += sw

def lantern_post(d, x, y_top, y_bottom):
    rect(d, x, y_top + 12, 3, y_bottom - y_top - 12, WOOD_SH)
    rect(d, x + 1, y_top + 12, 1, y_bottom - y_top - 12, WOOD)
    px(d, x + 1, y_top + 12, WOOD_HL)
    px(d, x + 1, y_top + 24, WOOD_HL)
    rect(d, x - 3, y_top + 2, 9, 1, COPPER_SH)
    rect(d, x - 2, y_top + 3, 7, 1, COPPER)
    px(d, x - 3, y_top + 2, COPPER_HL); px(d, x + 5, y_top + 2, GOLD_HL)
    rect(d, x - 1, y_top + 4, 5, 7, COPPER_SH)
    rect(d, x, y_top + 4, 5, 1, COPPER)
    rect(d, x + 1, y_top + 5, 3, 5, AMBER)
    rect(d, x + 2, y_top + 5, 1, 2, AMBER_HL)
    px(d, x + 2, y_top + 4, "#fff7d4"); px(d, x + 2, y_top + 9, GOLD_HL)
    rect(d, x - 1, y_top + 11, 5, 1, COPPER)
    px(d, x + 2, y_top + 12, GOLD_HL)
    rect(d, x + 3, y_top, 1, 2, COPPER_HL); px(d, x + 3, y_top, "#fff7d4")
    rect(d, x, y_bottom - 2, 3, 2, COPPER_SH); px(d, x + 1, y_bottom - 1, GOLD_HL)

def barrel(d, bx, by, bw=18, bh=18):
    rect(d, bx, by, bw, bh, WOOD_SH); rect(d, bx + 1, by + 1, bw - 2, bh - 2, WOOD)
    rect(d, bx + 2, by + 2, 4, bh - 4, WOOD_HL)
    rect(d, bx, by + 4, bw, 1, COPPER); rect(d, bx, by + bh - 5, bw, 1, COPPER)
    px(d, bx + 3, by + bh - 4, COPPER_HL); px(d, bx + bw - 4, by + 4, COPPER_HL)

def sign_board(d, bx, by, bw, bh, text=None):
    rect(d, bx, by, bw, bh, COPPER_SH); rect(d, bx + 1, by, bw - 2, 1, COPPER_HL)
    rect(d, bx + 1, by + 1, bw - 2, bh - 2, COPPER)
    rect(d, bx + 2, by + 2, bw - 4, bh - 4, CREAM)
    rect(d, bx + 2, by + bh - 3, bw - 4, 1, COPPER_SH)
    px(d, bx + 1, by, GOLD_HL); px(d, bx + bw - 2, by, GOLD_HL)
    px(d, bx + 1, by + bh - 1, GOLD_HL); px(d, bx + bw - 2, by + bh - 1, GOLD_HL)
    if text:
        tw = sum(len(FONT[ch][0]) + 1 for ch in text) - 1
        draw_text(d, bx + (bw - tw) // 2, by + (bh - 5) // 2, text, INK)

def glow_overlay(img, specs):
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    for x, y, w, h, color, alpha in specs:
        od.rectangle([x, y, x + w - 1, y + h - 1], fill=(color[0], color[1], color[2], alpha))
    return Image.alpha_composite(img, overlay).convert("RGB")

def finish(img, specs):
    return glow_overlay(img, specs)

AMBER_RGB = (255, 184, 77); ARCANE_RGB = (105, 200, 194); ROSE_RGB = (255, 140, 190)
VIOLET_RGB = (140, 100, 210); GOLD_RGB = (255, 209, 102); MOON_RGB = (255, 230, 180)

def scene_a():
    """Option A — Storybook Gabled Cottage Tavern."""
    rng = random.Random(101)
    img = Image.new("RGBA", (W, H), (0, 0, 0, 255)); d = ImageDraw.Draw(img)
    at = sky_bands(d, "#0b1628", "#263b58", "#6d4b69", 104, "#8f5e68")
    add_moon(d, 268, 18, 10, 5, -2, at)
    add_stars(d, rng, 52, 76, (268, 18, 10))
    hills(d, [(0, 104), (14, 98), (26, 90), (38, 82), (50, 94), (66, 80), (80, 92),
              (96, 74), (112, 88), (130, 80), (146, 96), (164, 86), (182, 94),
              (200, 78), (218, 90), (234, 84), (248, 92), (264, 82), (280, 78),
              (296, 86), (310, 80), (320, 88)], "#18203c", snow=True)
    hills(d, [(0, 118), (24, 112), (44, 120), (68, 114), (92, 122), (120, 116),
              (150, 124), (176, 118), (204, 122), (230, 116), (252, 120),
              (276, 114), (300, 120), (320, 116)], "#111930")
    hills(d, [(0, 132), (30, 126), (60, 130), (90, 126), (120, 132), (150, 128),
              (180, 132), (210, 126), (240, 132), (270, 126), (300, 132), (320, 128)], "#0c1326")
    # Far village cottages and a watch-spire.
    for hx, hy, hw, hh in [(6, 100, 14, 10), (23, 98, 12, 10), (296, 101, 12, 9)]:
        rect(d, hx, hy, hw, hh, "#111a2f")
        d.polygon([(hx, hy), (hx + hw // 2, hy - 6), (hx + hw, hy)], fill=rgb("#111a2f"))
        px(d, hx + hw // 2 - 1, hy + hh // 2, "#f6b24a")
    rect(d, 38, 84, 8, 18, "#10182e"); d.polygon([(37, 84), (42, 77), (47, 84)], fill=rgb("#182340"))
    px(d, 40, 90, "#f6b24a"); px(d, 43, 95, "#69c8c2")

    grass_ground(d, rng)
    # Gnarled blossom tree on the left edge.
    rect(d, 14, 118, 5, 32, "#2a2420"); rect(d, 15, 118, 1, 32, WOOD_HL)
    px(d, 18, 120, WOOD); px(d, 13, 130, WOOD_SH)
    for bx, by in [(6, 102), (17, 98), (27, 104), (11, 110)]:
        circle(d, bx, by, 5, "#142c27"); circle(d, bx - 1, by - 1, 3, "#1c3d31")
    px(d, 9, 100, ROSE_HL); px(d, 19, 95, AMBER_HL); px(d, 28, 101, ARCANE_HL)
    px(d, 8, 110, AMBER); px(d, 20, 108, ROSE); px(d, 27, 108, ARCANE)
    px(d, 14, 99, GREEN_HL); px(d, 22, 101, GREEN_HL)

    # Steep storybook roof with tiles, copper gutter, chimney smoke and two dormers.
    roof = [(158, 42), (54, 88), (262, 88)]
    d.polygon(roof, fill=rgb("#2f3f63"))
    for y in range(42, 88):
        t = (y - 42) / 46.0
        left = int(158 - 104 * t); right = int(158 + 104 * t)
        if y % 5 == 0: rect(d, left, y, right - left + 1, 1, "#172239")
        elif y % 5 == 1: rect(d, left, y, right - left + 1, 1, "#4d618a")
        for x in range(left + (y % 2) * 4, right, 8):
            px(d, x, y, "#172239"); px(d, x, y + 1, "#4d618a")
    d.line([(158, 42), (54, 88)], fill=rgb("#101725"), width=2)
    d.line([(158, 42), (262, 88)], fill=rgb("#101725"), width=2)
    rect(d, 54, 87, 208, 1, COPPER); rect(d, 54, 86, 208, 1, COPPER_SH)
    for x in range(58, 258, 12): px(d, x, 87, COPPER_HL)
    px(d, 54, 87, GOLD); px(d, 261, 87, GOLD)
    # Copper-star finial above the peak.
    rect(d, 157, 39, 2, 3, COPPER_SH); px(d, 158, 39, COPPER_HL)
    px(d, 158, 34, "#fff7d4")
    for dy_ in (-3, -2, -1, 1, 2, 3): px(d, 158, 34 + dy_, GOLD_HL if abs(dy_) == 2 else GOLD)
    for dx_ in (-4, -3, -2, -1, 1, 2, 3, 4): px(d, 158 + dx_, 34, GOLD_HL if abs(dx_) == 2 else GOLD)
    for dx_, dy_ in [(-2, -2), (2, -2), (-2, 2), (2, 2)]: px(d, 158 + dx_, 34 + dy_, GOLD_SH)
    px(d, 158, 30, AMBER_SH); px(d, 158, 38, AMBER_SH)
    # Chimney.
    rect(d, 212, 48, 16, 40, "#6b3123"); rect(d, 213, 49, 14, 38, "#7d3a27")
    rect(d, 210, 47, 20, 3, COPPER_SH); rect(d, 211, 47, 18, 1, COPPER)
    px(d, 212, 47, COPPER_HL); px(d, 227, 47, GOLD_HL)
    for yy in range(53, 86, 6): rect(d, 213, yy, 14, 1, "#5e2a1f")
    rect(d, 216, 55, 3, 3, "#a44e33"); rect(d, 222, 63, 3, 3, "#a44e33"); rect(d, 215, 75, 3, 3, "#8c4530")
    circle(d, 214, 42, 1, "#7f94ac"); circle(d, 212, 36, 2, "#95a8c0")
    circle(d, 208, 28, 2, "#b1bfd4"); circle(d, 205, 19, 2, "#a9b8cf")
    circle(d, 201, 10, 2, "#bcc8dc"); px(d, 206, 6, "#dce5f2")
    px(d, 214, 45, "#ffe6a8"); px(d, 209, 34, "#ffd166")
    # Dormers poking out of the roof.
    d.polygon([(116, 60), (96, 74), (136, 74)], fill=rgb("#25344f"))
    rect(d, 104, 65, 16, 11, COPPER_SH); rect(d, 105, 66, 14, 9, AMBER)
    rect(d, 105, 66, 14, 2, AMBER_HL); rect(d, 111, 66, 2, 9, BEAM); px(d, 107, 68, "#fff7d4"); px(d, 113, 69, "#fff7d4")
    px(d, 104, 64, GOLD_HL); px(d, 119, 64, GOLD_HL); px(d, 111, 60, COPPER_HL)
    d.polygon([(214, 62), (194, 76), (234, 76)], fill=rgb("#25344f"))
    rect(d, 202, 67, 16, 11, COPPER_SH); rect(d, 203, 68, 14, 9, AMBER)
    rect(d, 203, 68, 14, 2, AMBER_HL); rect(d, 209, 68, 2, 9, BEAM); px(d, 205, 70, "#fff7d4"); px(d, 211, 71, "#fff7d4")
    px(d, 202, 66, GOLD_HL); px(d, 217, 66, GOLD_HL); px(d, 209, 62, COPPER_HL)

    # Plaster facade with timber framing.
    rect(d, 74, 88, 172, 60, PLASTER)
    rect(d, 74, 88, 172, 2, BEAM); rect(d, 74, 146, 172, 2, BEAM)
    rect(d, 74, 88, 4, 60, BEAM); rect(d, 242, 88, 4, 60, BEAM)
    rect(d, 74, 88, 2, 60, BEAM_HL); rect(d, 242, 88, 2, 60, BEAM_HL)
    rect(d, 78, 90, 164, 56, PLASTER); rect(d, 78, 90, 164, 2, PLASTER_HL); rect(d, 240, 92, 2, 54, PLASTER_SH)
    for yy in range(94, 144, 6):
        for xx in range(82, 236, 9):
            px(d, xx + rng.randrange(0, 4), yy + rng.randrange(0, 3), PLASTER_SH)
            if rng.random() < 0.25: px(d, xx + 2, yy + 1, PLASTER_HL)
    rect(d, 132, 92, 3, 54, BEAM); rect(d, 178, 92, 3, 54, BEAM)
    rect(d, 132, 92, 1, 54, BEAM_HL); rect(d, 178, 92, 1, 54, BEAM_HL)
    rect(d, 74, 104, 172, 3, BEAM); rect(d, 74, 104, 172, 1, BEAM_HL)
    for i in range(0, 12):
        px(d, 80 + i, 90 + i, BEAM); px(d, 81 + i, 90 + i, BEAM)
        px(d, 240 - i, 90 + i, BEAM); px(d, 239 - i, 90 + i, BEAM)
    for sx, sy in [(74, 104), (132, 104), (178, 104), (242, 104)]:
        rect(d, sx, sy, 2, 2, COPPER_SH); px(d, sx, sy, COPPER_HL)

    def cottage_window(wx, wy, ww=22, wh=18):
        rect(d, wx, wy, ww, wh, BEAM); rect(d, wx + 1, wy, ww - 2, 1, COPPER_SH)
        px(d, wx, wy, COPPER_HL); px(d, wx + ww - 1, wy, GOLD_HL)
        rect(d, wx, wy, 2, wh, BEAM_HL); rect(d, wx + ww - 2, wy, 2, wh, "#5c3518")
        rect(d, wx + 3, wy + 3, ww - 6, wh - 6, AMBER); rect(d, wx + 3, wy + 3, ww - 6, 2, AMBER_HL)
        rect(d, wx + 4, wy + 4, 4, 3, AMBER_HL); rect(d, wx + 12, wy + 4, 3, 3, AMBER_HL)
        rect(d, wx + 11, wy + 3, 2, wh - 6, BEAM); rect(d, wx + 3, wy + 10, ww - 6, 2, BEAM)
        px(d, wx + 5, wy + 5, "#fff7d4"); px(d, wx + 14, wy + 5, "#fff7d4")
        px(d, wx + 7, wy + 12, "#fff1c0"); px(d, wx + 17, wy + 13, "#fff1c0")
        px(d, wx + 3, wy + 3, ARCANE_SH); px(d, wx + 3, wy + 3, ARCANE_HL)
        px(d, wx + 12, wy + 12, ROSE_HL)
        rect(d, wx - 1, wy + wh, ww + 2, 1, COPPER_SH); rect(d, wx, wy + wh, ww, 1, COPPER)
        px(d, wx - 1, wy + wh, GOLD_HL); px(d, wx + ww, wy + wh, GOLD_HL)

    cottage_window(90, 96); cottage_window(216, 96)
    # Flower boxes under both windows.
    for fx in (90, 216):
        fy = 116
        rect(d, fx, fy, 22, 3, WOOD_SH); rect(d, fx + 1, fy, 20, 1, WOOD); rect(d, fx, fy + 2, 22, 1, COPPER_SH)
        px(d, fx, fy + 2, COPPER_HL); px(d, fx + 21, fy + 2, COPPER_HL)
        for off, hi, lo in [(3, ROSE_HL, ROSE), (8, ARCANE_HL, ARCANE), (13, AMBER_HL, AMBER), (18, GOLD_HL, GOLD)]:
            px(d, fx + off, fy - 1, hi); px(d, fx + off + 1, fy - 1, lo)
            px(d, fx + off, fy, GREEN); px(d, fx + off + 1, fy, GREEN_HL)
        px(d, fx + 5, fy - 1, GREEN_HL); px(d, fx + 15, fy - 1, GREEN_HL); px(d, fx + 20, fy, GREEN)

    # Arched glowing doorway.
    rect(d, 146, 104, 18, 1, BEAM); rect(d, 144, 105, 22, 1, BEAM); rect(d, 142, 106, 26, 1, BEAM)
    rect(d, 142, 107, 3, 39, BEAM); rect(d, 165, 107, 3, 39, BEAM); rect(d, 142, 146, 26, 2, BEAM)
    px(d, 146, 104, COPPER_HL); px(d, 163, 104, COPPER_HL); px(d, 144, 105, COPPER_HL); px(d, 165, 105, COPPER_HL)
    px(d, 142, 106, COPPER_HL); px(d, 167, 106, GOLD_HL); px(d, 142, 107, COPPER_HL); px(d, 167, 107, GOLD_HL)
    px(d, 142, 146, COPPER_HL); px(d, 167, 146, COPPER_HL)
    rect(d, 145, 107, 20, 1, "#fff2cf"); rect(d, 145, 108, 20, 38, AMBER)
    rect(d, 145, 108, 2, 38, AMBER_SH); rect(d, 163, 108, 2, 38, AMBER_SH)
    rect(d, 147, 110, 16, 2, AMBER_HL); rect(d, 147, 114, 5, 5, AMBER_HL); rect(d, 155, 114, 4, 5, AMBER_HL)
    rect(d, 150, 126, 10, 16, "#c9782b"); rect(d, 151, 126, 1, 16, "#e0a050"); rect(d, 152, 129, 4, 6, "#ffe6a8")
    px(d, 147, 111, "#fff7d4"); px(d, 157, 113, "#fff7d4"); px(d, 160, 124, "#fff1c0")
    px(d, 151, 138, "#f0b36a"); px(d, 152, 139, "#f0b36a"); px(d, 146, 108, AMBER_SH); px(d, 164, 108, AMBER_SH)
    px(d, 146, 144, AMBER_SH); px(d, 164, 144, AMBER_SH)

    # Hanging sign on a courtyard post to the right.
    rect(d, 276, 121, 3, 29, WOOD_SH); rect(d, 277, 121, 1, 29, WOOD)
    px(d, 277, 121, WOOD_HL); px(d, 277, 131, WOOD_HL); px(d, 277, 140, WOOD_HL)
    rect(d, 276, 148, 3, 2, COPPER_SH); px(d, 277, 148, GOLD_HL)
    rect(d, 244, 109, 60, 2, COPPER_SH); rect(d, 245, 109, 58, 1, COPPER); px(d, 244, 109, GOLD_HL); px(d, 303, 109, GOLD_HL)
    px(d, 254, 108, COPPER_HL); px(d, 295, 108, COPPER_HL)
    sign_board(d, 244, 110, 60, 12, "CASK&CROWN")
    px(d, 277, 120, COPPER_HL); px(d, 278, 120, GOLD_SH)

    lantern_post(d, 56, 118, 150); lantern_post(d, 304, 118, 150)

    # Path and threshold.
    rect(d, 142, 148, 26, 2, "#6a3e1c"); rect(d, 143, 148, 24, 1, COPPER_HL)
    px(d, 142, 148, GOLD_HL); px(d, 167, 148, GOLD_HL)
    cobble_path(d, [(150, 8, 134, 176), (158, 10, 122, 188), (168, 12, 112, 204)])
    px(d, 134, 150, ARCANE_HL); px(d, 176, 150, "#65788f")
    px(d, 122, 158, "#65788f"); px(d, 188, 158, ARCANE_HL)
    px(d, 112, 168, "#65788f"); px(d, 204, 168, "#65788f")

    barrel(d, 70, 136, 18, 14); barrel(d, 90, 141, 16, 14)
    rect(d, 250, 141, 16, 15, WOOD_SH); rect(d, 251, 142, 14, 13, WOOD)
    rect(d, 251, 146, 14, 1, WOOD_SH); rect(d, 251, 149, 14, 1, WOOD_SH); rect(d, 251, 142, 2, 13, WOOD_HL)
    px(d, 250, 141, COPPER_HL); px(d, 265, 141, COPPER_HL); px(d, 250, 155, COPPER_HL); px(d, 265, 155, COPPER_HL)
    rect(d, 222, 151, 20, 2, WOOD); rect(d, 222, 151, 20, 1, WOOD_HL); rect(d, 225, 153, 2, 5, WOOD_SH); rect(d, 237, 153, 2, 5, WOOD_SH)
    rect(d, 228, 148, 4, 3, AMBER); rect(d, 228, 147, 4, 1, CREAM); px(d, 229, 148, "#fff7d4")

    # Garden tufts, blossoms, tiny mushrooms and fae lights.
    for gx, gy in [(18, 158), (40, 166), (108, 170), (228, 170), (286, 166), (312, 160)]:
        rect(d, gx, gy, 1, 3, GREEN_HL); px(d, gx + 1, gy + 1, GREEN_HL); px(d, gx - 1, gy + 2, GREEN_SH)
    px(d, 28, 170, AMBER_HL); px(d, 28, 171, GREEN)
    px(d, 244, 162, ROSE_HL); px(d, 244, 163, GREEN)
    px(d, 306, 162, ARCANE_HL); px(d, 306, 163, GREEN)
    px(d, 36, 168, ARCANE_HL); px(d, 37, 168, ARCANE_SH); px(d, 36, 169, "#d9c7a3"); px(d, 37, 169, "#d9c7a3")
    px(d, 300, 176, AMBER_HL); px(d, 301, 176, AMBER_SH); px(d, 300, 177, "#d9c7a3")
    px(d, 42, 118, ARCANE_HL); px(d, 43, 118, ARCANE); px(d, 41, 119, ARCANE_SH)
    px(d, 268, 86, AMBER_HL); px(d, 269, 86, AMBER); px(d, 267, 87, AMBER_SH)
    px(d, 182, 60, ROSE_HL); px(d, 183, 60, ROSE); px(d, 181, 61, ROSE_SH)

    specs = [
        (84, 104, 32, 18, AMBER_RGB, 42), (210, 104, 32, 18, AMBER_RGB, 42),
        (136, 144, 42, 14, AMBER_RGB, 46), (142, 104, 26, 42, AMBER_RGB, 20),
        (96, 64, 18, 13, AMBER_RGB, 38), (194, 66, 18, 13, AMBER_RGB, 38),
        (240, 108, 66, 14, AMBER_RGB, 18),
        (52, 120, 16, 18, AMBER_RGB, 38), (300, 120, 16, 18, AMBER_RGB, 38),
        (210, 20, 24, 28, AMBER_RGB, 12),
        (42, 114, 10, 10, ARCANE_RGB, 20), (264, 84, 8, 8, AMBER_RGB, 22), (178, 56, 8, 8, ROSE_RGB, 18),
        (12, 96, 24, 18, ROSE_RGB, 12), (12, 106, 22, 14, ARCANE_RGB, 12),
        (140, 148, 18, 8, GOLD_RGB, 22),
        (80, 112, 26, 10, ARCANE_RGB, 14), (206, 112, 26, 10, ARCANE_RGB, 14),
    ]
    return finish(img, specs)

def scene_b():
    """Option B — Regal Stone Guildhall Keep Tavern."""
    rng = random.Random(202)
    img = Image.new("RGBA", (W, H), (0, 0, 0, 255)); d = ImageDraw.Draw(img)
    at = sky_bands(d, "#07101f", "#182244", "#3e336a", 104)
    # Subtle aurora ribbons.
    def aurora(x0, x1, yb, amp, period, phase, thick, color, alpha):
        col = rgb(color)
        for x in range(x0, x1, 2):
            y = int(round(yb + amp * math.sin((x - x0) * 2 * math.pi / period + phase)))
            for k in range(thick):
                yy = y + k
                if 0 <= yy < 104:
                    rect(d, x, yy, 2, 1, blend(at(yy), col, alpha * (1 - 0.45 * k / thick)))
    aurora(28, 210, 30, 5.0, 90.0, 0.4, 3, "#69c8c2", 0.26)
    aurora(150, 318, 40, 6.0, 120.0, 1.2, 4, "#8c67cf", 0.28)
    add_moon(d, 278, 18, 10, 5, -2, at)
    add_stars(d, rng, 58, 76, (278, 18, 10))
    hills(d, [(0, 102), (12, 96), (24, 88), (36, 80), (46, 92), (60, 78), (74, 90),
              (90, 72), (108, 86), (128, 78), (146, 96), (168, 86), (188, 92),
              (204, 74), (220, 88), (238, 82), (252, 90), (268, 78), (288, 84),
              (304, 76), (318, 84)], "#18203c", snow=True)
    hills(d, [(0, 116), (22, 110), (44, 118), (66, 112), (90, 120), (118, 114),
              (146, 122), (174, 116), (202, 120), (228, 114), (252, 118),
              (276, 112), (300, 118), (320, 114)], "#111930")
    hills(d, [(0, 130), (30, 124), (60, 128), (90, 124), (120, 130), (150, 126),
              (180, 130), (210, 124), (240, 130), (270, 124), (300, 130), (320, 126)], "#0c1326")
    for hx, hy, hw, hh in [(5, 100, 12, 9), (20, 98, 11, 9)]:
        rect(d, hx, hy, hw, hh, "#111a2f")
        d.polygon([(hx, hy), (hx + hw // 2, hy - 5), (hx + hw, hy)], fill=rgb("#111a2f"))
        px(d, hx + hw // 2, hy + 4, "#f6b24a")
    rect(d, 34, 86, 7, 18, "#10182e"); d.polygon([(33, 86), (37, 80), (42, 86)], fill=rgb("#182340"))
    px(d, 36, 92, "#f6b24a"); px(d, 39, 97, "#69c8c2")

    grass_ground(d, rng)
    # Stone plaza across the courtyard.
    rect(d, 34, 148, 246, 32, "#35435a"); rect(d, 34, 148, 246, 1, "#65788f")
    for y in range(150, 180, 4):
        x = 36 + ((y // 4) % 2) * 5
        while x < 280:
            sw = 10 + (x % 3) * 2; end = min(x + sw, 280)
            rect(d, x, y, end - x, 3, "#28354b")
            rect(d, x + 1, y, max(1, end - x - 1), 2, "#3d4a63" if ((x + y) % 3) else "#4f607d")
            px(d, x + 1, y, "#627490")
            if ((x + y) % 9) == 0 and x + 2 < end: px(d, x + 2, y + 1, "#4f7352")
            x += sw
    px(d, 34, 148, "#65788f"); px(d, 280, 148, ARCANE_HL)

    # Central high tower behind the hall.
    rect(d, 148, 52, 48, 34, STONE_SH); rect(d, 150, 54, 44, 30, STONE)
    rect(d, 150, 54, 4, 30, STONE_HL); rect(d, 190, 54, 4, 30, "#35435a")
    rect(d, 154, 66, 4, 3, STONE_HL); rect(d, 160, 58, 4, 3, STONE_SH); rect(d, 176, 72, 5, 3, STONE_HL)
    rect(d, 184, 60, 3, 3, STONE_SH)
    d.polygon([(146, 52), (172, 34), (198, 52)], fill=rgb("#2c3d63"))
    for y in range(34, 52):
        t = (y - 34) / 18.0
        left = int(172 - 26 * t); right = int(172 + 26 * t)
        if y % 4 == 0: rect(d, left, y, right - left + 1, 1, "#172239")
        elif y % 4 == 1: rect(d, left, y, right - left + 1, 1, "#4d618a")
    d.line([(172, 34), (146, 52)], fill=rgb("#101725"), width=2); d.line([(172, 34), (198, 52)], fill=rgb("#101725"), width=2)
    rect(d, 146, 51, 52, 1, COPPER); px(d, 146, 51, GOLD_HL); px(d, 197, 51, GOLD_HL)
    # Tower finial star and two tall amber/arcane windows.
    rect(d, 171, 30, 2, 4, COPPER_SH); px(d, 172, 29, COPPER_HL); px(d, 172, 26, "#fff7d4")
    for dy_ in (-3, -2, -1, 1, 2, 3): px(d, 172, 26 + dy_, GOLD_HL if abs(dy_) == 2 else GOLD)
    for dx_ in (-4, -3, -2, -1, 1, 2, 3, 4): px(d, 172 + dx_, 26, GOLD_HL if abs(dx_) == 2 else GOLD)
    px(d, 172, 22, AMBER_SH); px(d, 172, 30, AMBER_SH)
    rect(d, 156, 58, 10, 14, COPPER_SH); rect(d, 157, 59, 8, 12, AMBER)
    rect(d, 157, 59, 8, 2, AMBER_HL); rect(d, 160, 59, 2, 12, BEAM); px(d, 159, 62, "#fff7d4")
    rect(d, 182, 58, 10, 14, COPPER_SH); rect(d, 183, 59, 8, 12, "#172130"); rect(d, 183, 59, 8, 1, "#223452")
    px(d, 184, 60, ARCANE_HL); px(d, 188, 66, ARCANE_HL); px(d, 186, 66, ARCANE); px(d, 184, 64, VIOLET_HL)
    rect(d, 185, 59, 2, 12, COPPER_SH); rect(d, 183, 66, 8, 2, COPPER_SH)
    px(d, 156, 58, GOLD_HL); px(d, 166, 58, GOLD_HL); px(d, 182, 58, GOLD_HL); px(d, 192, 58, GOLD_HL)
    rect(d, 154, 70, 8, 4, COPPER_SH); rect(d, 155, 70, 6, 3, CREAM); px(d, 156, 71, INK); px(d, 158, 72, INK); px(d, 159, 71, INK)
    px(d, 170, 54, COPPER_HL); px(d, 172, 54, COPPER_HL); px(d, 174, 54, COPPER_HL)

    # Corner towers with conical slate roofs, finials and banners.
    for tx, ty, tw, apex_y, win_y in [(60, 68, 28, 42, 74), (238, 70, 28, 44, 76)]:
        rect(d, tx, ty, tw, 78, STONE_SH); rect(d, tx + 2, ty + 2, tw - 4, 76, STONE)
        rect(d, tx + 2, ty + 2, 4, 76, STONE_HL); rect(d, tx + tw - 4, ty + 2, 4, 76, "#35435a")
        for yy in range(ty + 10, 146, 9):
            rect(d, tx + 3, yy, tw - 6, 1, "#35435a")
            px(d, tx + 6 + (yy % 3), yy + 2, STONE_HL); px(d, tx + tw - 9, yy + 4, "#28354b")
        d.polygon([(tx - 2, ty), (tx + tw // 2, apex_y), (tx + tw + 2, ty)], fill=rgb("#2c3d63"))
        for yy in range(apex_y, ty):
            t = (yy - apex_y) / (ty - apex_y); left = int(tx + tw // 2 - (tw // 2 + 2) * t); right = int(tx + tw // 2 + (tw // 2 + 2) * t)
            if yy % 4 == 0: rect(d, left, yy, right - left + 1, 1, "#172239")
            elif yy % 4 == 1: rect(d, left, yy, right - left + 1, 1, "#4d618a")
        rect(d, tx - 2, ty, tw + 4, 1, COPPER); px(d, tx - 2, ty, GOLD_HL); px(d, tx + tw + 1, ty, GOLD_HL)
        rect(d, tx + tw // 2 - 1, apex_y - 4, 2, 4, COPPER_SH); px(d, tx + tw // 2, apex_y - 4, COPPER_HL)
        px(d, tx + tw // 2, apex_y - 7, "#fff7d4"); px(d, tx + tw // 2, apex_y - 6, GOLD_HL)
        px(d, tx + tw // 2 - 1, apex_y - 7, GOLD); px(d, tx + tw // 2 + 1, apex_y - 7, GOLD)
        px(d, tx + tw // 2, apex_y - 8, AMBER_SH)
        # Tower windows.
        rect(d, tx + tw // 2 - 5, win_y, 8, 10, COPPER_SH); rect(d, tx + tw // 2 - 4, win_y + 1, 6, 8, AMBER)
        rect(d, tx + tw // 2 - 4, win_y + 1, 6, 1, AMBER_HL); px(d, tx + tw // 2 - 1, win_y + 3, "#fff7d4")
        rect(d, tx + tw // 2 - 4, win_y + 15, 8, 10, COPPER_SH); rect(d, tx + tw // 2 - 3, win_y + 16, 6, 8, "#172130")
        px(d, tx + tw // 2 - 2, win_y + 17, ARCANE_HL); px(d, tx + tw // 2, win_y + 21, ARCANE_HL)
        px(d, tx + tw // 2 + 1, win_y + 19, VIOLET_HL)
        rect(d, tx + tw // 2 - 1, win_y + 16, 2, 8, COPPER_SH)
        px(d, tx + tw // 2 - 5, win_y, GOLD_HL); px(d, tx + tw // 2 + 2, win_y, GOLD_HL)
        px(d, tx + tw // 2 - 4, win_y + 15, GOLD_HL); px(d, tx + tw // 2 + 3, win_y + 15, GOLD_HL)
        px(d, tx + tw // 2, win_y + 13, COPPER_HL)
        # Hanging tower banner.
        bx = tx + 8 if tx == 60 else tx + 10
        rect(d, bx - 1, ty + 12, 10, 2, COPPER_SH); rect(d, bx - 1, ty + 12, 10, 1, COPPER); px(d, bx - 1, ty + 12, GOLD_HL)
        rect(d, bx, ty + 14, 8, 20, CRIMSON_SH); rect(d, bx + 1, ty + 14, 6, 17, CRIMSON)
        rect(d, bx + 1, ty + 14, 6, 1, CRIMSON_HL); rect(d, bx + 1, ty + 20, 6, 1, GOLD_SH)
        px(d, bx + 4, ty + 20, GOLD_HL)
        px(d, bx + 4, ty + 24, GOLD_HL); px(d, bx + 3, ty + 25, GOLD); px(d, bx + 5, ty + 25, GOLD)
        rect(d, bx + 3, ty + 26, 3, 1, GOLD_SH); px(d, bx + 2, ty + 26, GOLD_SH); px(d, bx + 6, ty + 26, GOLD_SH)
        px(d, bx + 1, ty + 32, CRIMSON_SH); px(d, bx + 6, ty + 32, CRIMSON_SH)

    # Main stone hall with crenellated parapet.
    rect(d, 90, 84, 148, 62, STONE_SH); rect(d, 92, 86, 144, 58, STONE)
    rect(d, 92, 86, 4, 58, STONE_HL); rect(d, 232, 86, 4, 58, "#35435a")
    for yy in range(86, 144, 6):
        rect(d, 94, yy + 5, 140, 1, "#2b3548")
        for xx in range(96 + (yy % 2) * 7, 228, 17):
            px(d, xx, yy + 1, STONE_HL if ((xx + yy) % 3 == 0) else "#46566e")
            px(d, xx + 4, yy + 3, "#2b3548")
    rect(d, 94, 140, 140, 4, "#2b3548")
    px(d, 98, 143, "#3f7355"); px(d, 99, 143, "#5b8f6e"); px(d, 224, 143, "#3f7355"); px(d, 225, 142, "#5b8f6e")
    # Parapet base and merlons.
    rect(d, 88, 80, 152, 4, STONE_HL); rect(d, 88, 81, 152, 2, STONE)
    rect(d, 88, 80, 152, 1, "#65788f")
    for mx_ in range(90, 236, 14):
        rect(d, mx_, 75, 8, 5, STONE); rect(d, mx_ + 1, 75, 6, 1, STONE_HL)
        px(d, mx_, 76, STONE_HL); px(d, mx_ + 7, 79, STONE_SH)
    px(d, 88, 80, COPPER_HL); px(d, 239, 80, COPPER_HL)
    px(d, 100, 78, GOLD_HL); px(d, 156, 77, GOLD_SH); px(d, 204, 78, GOLD_HL)
    def gothic_window(wx, wy):
        rect(d, wx + 8, wy - 2, 6, 1, COPPER_SH); rect(d, wx + 6, wy - 1, 10, 1, COPPER)
        px(d, wx + 9, wy - 2, GOLD_HL); px(d, wx + 13, wy - 2, GOLD_HL)
        rect(d, wx, wy, 22, 34, "#2b3548"); rect(d, wx + 1, wy, 20, 1, COPPER_SH)
        px(d, wx, wy, COPPER_HL); px(d, wx + 21, wy, GOLD_HL)
        rect(d, wx, wy, 2, 34, STONE_HL); rect(d, wx + 20, wy, 2, 34, "#35435a")
        rect(d, wx + 3, wy + 3, 16, 28, AMBER); rect(d, wx + 3, wy + 3, 16, 2, AMBER_HL)
        rect(d, wx + 3, wy + 3, 3, 3, VIOLET_SH); px(d, wx + 3, wy + 3, VIOLET_HL)
        rect(d, wx + 16, wy + 3, 3, 3, ARCANE_SH); px(d, wx + 16, wy + 3, ARCANE_HL)
        rect(d, wx + 3, wy + 28, 3, 3, ROSE_SH); px(d, wx + 3, wy + 28, ROSE_HL)
        rect(d, wx + 16, wy + 28, 3, 3, ARCANE_SH); px(d, wx + 17, wy + 29, ARCANE_HL)
        rect(d, wx + 5, wy + 6, 5, 4, AMBER_HL); rect(d, wx + 13, wy + 6, 3, 4, AMBER_HL)
        rect(d, wx + 5, wy + 16, 4, 4, AMBER_SH); rect(d, wx + 13, wy + 16, 4, 4, AMBER_SH)
        rect(d, wx + 5, wy + 25, 3, 2, AMBER_HL)
        rect(d, wx + 10, wy + 3, 2, 28, BEAM); rect(d, wx + 3, wy + 13, 16, 2, BEAM); rect(d, wx + 3, wy + 23, 16, 2, BEAM)
        px(d, wx + 7, wy + 8, "#fff7d4"); px(d, wx + 14, wy + 9, "#fff7d4")
        px(d, wx + 8, wy + 18, "#fff1c0"); px(d, wx + 14, wy + 18, "#fff1c0"); px(d, wx + 8, wy + 27, "#fff1c0")
        px(d, wx + 10, wy + 13, COPPER_SH); px(d, wx + 11, wy + 13, COPPER_HL); px(d, wx + 10, wy + 23, COPPER_SH)
        rect(d, wx - 1, wy + 34, 24, 1, COPPER_SH); rect(d, wx, wy + 34, 22, 1, COPPER)
        px(d, wx - 1, wy + 34, GOLD_HL); px(d, wx + 22, wy + 34, GOLD_HL)
        px(d, wx, wy + 8, COPPER_HL); px(d, wx + 21, wy + 8, COPPER_HL); px(d, wx, wy + 18, COPPER_HL); px(d, wx + 21, wy + 18, COPPER_HL)

    gothic_window(100, 92); gothic_window(206, 92)

    def banner(bx, by, w, h):
        rect(d, bx - 1, by, w + 2, 2, COPPER_SH); rect(d, bx - 1, by, w + 2, 1, COPPER)
        px(d, bx - 1, by, GOLD_HL); px(d, bx + w, by, GOLD_HL)
        rect(d, bx, by + 2, w, h - 2, CRIMSON_SH); rect(d, bx + 1, by + 2, w - 2, h - 3, CRIMSON)
        rect(d, bx + 1, by + 2, w - 2, 1, CRIMSON_HL)
        rect(d, bx + 1, by + 7, w - 2, 1, GOLD_SH); px(d, bx + 1 + (w - 2) // 2, by + 7, GOLD_HL)
        cx_ = bx + 1 + (w - 2) // 2
        px(d, cx_, by + 11, GOLD_HL)
        px(d, cx_ - 2, by + 12, GOLD); px(d, cx_ + 2, by + 12, GOLD)
        px(d, cx_ - 1, by + 12, GOLD_SH); px(d, cx_ + 1, by + 12, GOLD_SH)
        rect(d, cx_ - 2, by + 13, 5, 1, GOLD)
        px(d, cx_ - 3, by + 11, GOLD_SH); px(d, cx_ + 3, by + 11, GOLD_SH)
        rect(d, bx + 1, by + h - 2, w - 2, 1, CRIMSON_SH)
        px(d, bx + 1, by + h - 1, CRIMSON_SH); px(d, bx + w - 2, by + h - 1, CRIMSON_SH)
    banner(124, 104, 7, 18)
    banner(174, 104, 16, 24)

    def sconce(x, y):
        rect(d, x - 2, y, 5, 1, COPPER_SH); px(d, x - 2, y, COPPER_HL); px(d, x + 2, y, GOLD_HL)
        rect(d, x, y + 1, 5, 6, COPPER_SH); rect(d, x + 1, y + 2, 3, 4, "#172239")
        rect(d, x + 2, y + 3, 1, 2, AMBER_HL); px(d, x + 2, y + 1, "#fff7d4")
        px(d, x + 1, y + 4, AMBER); px(d, x + 3, y + 4, AMBER); px(d, x + 2, y + 6, GOLD_HL)
    sconce(196, 108)

    # Great arched door with copper trim and glowing amber interior.
    rect(d, 145, 102, 17, 1, STONE_SH); rect(d, 142, 103, 23, 1, STONE_SH)
    rect(d, 138, 104, 31, 1, STONE_SH); rect(d, 136, 105, 35, 1, STONE_SH)
    rect(d, 136, 106, 4, 40, STONE_SH); rect(d, 167, 106, 4, 40, STONE_SH); rect(d, 136, 146, 35, 2, STONE_SH)
    rect(d, 136, 106, 1, 40, COPPER_SH); rect(d, 170, 106, 1, 40, COPPER_SH)
    px(d, 145, 102, COPPER_HL); px(d, 161, 102, COPPER_HL); px(d, 142, 103, COPPER_HL); px(d, 164, 103, COPPER_HL)
    px(d, 138, 104, COPPER_HL); px(d, 168, 104, COPPER_HL); px(d, 136, 105, COPPER_HL); px(d, 170, 105, GOLD_HL)
    px(d, 136, 106, COPPER_HL); px(d, 170, 106, GOLD_HL); px(d, 136, 146, COPPER_HL); px(d, 170, 146, COPPER_HL)
    px(d, 136, 147, COPPER_HL); px(d, 170, 147, COPPER_HL); px(d, 139, 146, COPPER_HL); px(d, 167, 146, COPPER_HL)
    rect(d, 142, 104, 23, 1, "#fff2cf"); rect(d, 140, 105, 27, 1, AMBER_HL)
    rect(d, 140, 106, 27, 40, AMBER); rect(d, 140, 106, 2, 40, AMBER_SH); rect(d, 165, 106, 2, 40, AMBER_SH)
    rect(d, 142, 108, 20, 2, AMBER_HL); rect(d, 142, 112, 5, 5, AMBER_HL); rect(d, 153, 112, 5, 5, AMBER_HL)
    rect(d, 146, 126, 13, 20, "#c9782b"); rect(d, 147, 126, 1, 20, "#e0a050"); rect(d, 148, 130, 4, 6, "#ffe6a8")
    px(d, 144, 109, "#fff7d4"); px(d, 151, 110, "#fff7d4"); px(d, 158, 121, "#fff1c0")
    px(d, 150, 138, "#f0b36a"); px(d, 151, 139, "#f0b36a"); px(d, 148, 131, "#fff7d4")
    px(d, 141, 107, AMBER_SH); px(d, 166, 107, AMBER_SH); px(d, 141, 145, AMBER_SH); px(d, 166, 145, AMBER_SH)

    # Guildhall sign board above the door.
    rect(d, 123, 87, 60, 2, COPPER_SH); rect(d, 124, 87, 58, 1, COPPER)
    px(d, 123, 87, GOLD_HL); px(d, 182, 87, GOLD_HL)
    px(d, 129, 86, COPPER_HL); px(d, 176, 86, COPPER_HL)
    sign_board(d, 123, 88, 60, 12, "CASK&CROWN")
    px(d, 130, 100, COPPER_SH); px(d, 176, 100, COPPER_SH)

    # Threshold strip, courtyard path and arcane guild seal.
    rect(d, 136, 148, 35, 2, "#6a3e1c"); rect(d, 137, 148, 33, 1, COPPER_HL)
    px(d, 136, 148, GOLD_HL); px(d, 170, 148, GOLD_HL); px(d, 153, 149, GOLD_SH)
    cobble_path(d, [(150, 8, 126, 176), (158, 10, 114, 190), (168, 12, 104, 212)])
    px(d, 126, 150, ARCANE_HL); px(d, 176, 150, "#65788f")
    px(d, 114, 158, "#65788f"); px(d, 190, 158, ARCANE_HL)
    px(d, 104, 168, "#65788f"); px(d, 212, 168, "#65788f")
    seal_cx, seal_cy = 153, 157
    for yy in range(seal_cy - 7, seal_cy + 8):
        for xx in range(seal_cx - 7, seal_cx + 8):
            dx = xx - seal_cx; dy = yy - seal_cy; dist = (dx * dx + dy * dy) ** 0.5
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

    lantern_post(d, 24, 112, 150); lantern_post(d, 300, 112, 150)
    barrel(d, 40, 138, 18, 14)
    rect(d, 88, 142, 15, 14, WOOD_SH); rect(d, 89, 143, 13, 12, WOOD)
    rect(d, 89, 147, 13, 1, WOOD_SH); rect(d, 89, 150, 13, 1, WOOD_SH); rect(d, 89, 143, 2, 12, WOOD_HL)
    px(d, 88, 142, COPPER_HL); px(d, 102, 142, COPPER_HL); px(d, 88, 155, COPPER_HL); px(d, 102, 155, COPPER_HL)

    # Stone courtyard fountain with glowing arcane water.
    rect(d, 278, 154, 16, 3, STONE_HL); rect(d, 278, 154, 16, 1, "#65788f")
    rect(d, 279, 155, 14, 1, STONE); rect(d, 280, 156, 12, 1, "#28354b")
    px(d, 278, 154, COPPER_HL); px(d, 293, 154, COPPER_HL)
    rect(d, 286, 157, 4, 8, STONE); rect(d, 286, 157, 1, 8, STONE_HL); px(d, 289, 157, "#35435a")
    rect(d, 280, 150, 12, 3, STONE); rect(d, 280, 150, 12, 1, STONE_HL); rect(d, 281, 151, 10, 1, ARCANE)
    px(d, 283, 151, ARCANE_HL); px(d, 285, 151, ARCANE_HL); px(d, 288, 151, ARCANE_HL); px(d, 290, 151, ARCANE_HL)
    px(d, 284, 152, ARCANE); px(d, 287, 152, ARCANE); px(d, 289, 152, ARCANE_HL)
    px(d, 286, 147, ARCANE_HL); px(d, 286, 148, ARCANE); px(d, 287, 148, ARCANE_HL)
    px(d, 282, 146, ARCANE_HL); px(d, 288, 145, ARCANE_HL); px(d, 290, 147, ARCANE_HL)
    px(d, 285, 146, VIOLET_HL); px(d, 281, 148, VIOLET); px(d, 291, 149, VIOLET_HL)

    for gx, gy in [(16, 164), (34, 170), (306, 164), (314, 172), (58, 176), (250, 176)]:
        rect(d, gx, gy, 1, 3, GREEN_HL); px(d, gx + 1, gy + 1, GREEN_HL); px(d, gx - 1, gy + 2, GREEN_SH)
    px(d, 18, 170, AMBER_HL); px(d, 18, 171, GREEN)
    px(d, 306, 168, ROSE_HL); px(d, 306, 169, GREEN)
    px(d, 310, 175, ARCANE_HL); px(d, 310, 176, GREEN)
    px(d, 12, 158, ROSE_HL); px(d, 12, 159, GREEN)

    def fae(x, y, color, hl, dim):
        px(d, x, y, hl); px(d, x + 1, y, hl); px(d, x, y + 1, color); px(d, x + 1, y + 1, color)
        px(d, x - 1, y, dim); px(d, x + 2, y, dim); px(d, x, y - 1, dim); px(d, x, y + 2, dim); px(d, x + 2, y + 2, dim)
    fae(76, 120, AMBER, AMBER_HL, AMBER_SH); fae(254, 120, ARCANE, ARCANE_HL, ARCANE_DIM if False else ARCANE_SH)
    fae(196, 58, ROSE, ROSE_HL, ROSE_SH); fae(40, 94, ARCANE, ARCANE_HL, ARCANE_SH); fae(282, 88, AMBER, AMBER_HL, AMBER_SH)

    specs = [
        (97, 100, 26, 26, AMBER_RGB, 40), (203, 100, 26, 26, AMBER_RGB, 40),
        (136, 148, 40, 12, AMBER_RGB, 48), (136, 102, 34, 44, AMBER_RGB, 22),
        (123, 86, 60, 14, AMBER_RGB, 20),
        (154, 56, 12, 16, AMBER_RGB, 38), (180, 56, 12, 16, ARCANE_RGB, 18),
        (66, 72, 8, 10, AMBER_RGB, 34), (244, 74, 8, 10, AMBER_RGB, 34),
        (60, 76, 8, 10, ARCANE_RGB, 18), (238, 78, 8, 10, ARCANE_RGB, 18),
        (20, 114, 18, 20, AMBER_RGB, 38), (296, 114, 18, 20, AMBER_RGB, 38),
        (192, 109, 10, 12, AMBER_RGB, 36),
        (276, 148, 20, 16, ARCANE_RGB, 34), (280, 142, 14, 10, ARCANE_RGB, 22),
        (168, 22, 10, 10, GOLD_RGB, 28), (60, 36, 12, 10, GOLD_RGB, 26), (238, 38, 12, 10, GOLD_RGB, 26),
        (146, 149, 18, 8, GOLD_RGB, 20), (151, 153, 14, 8, ARCANE_RGB, 22),
        (72, 117, 8, 8, AMBER_RGB, 20), (250, 117, 8, 8, ARCANE_RGB, 20), (192, 55, 8, 8, ROSE_RGB, 16),
        (36, 91, 8, 8, ARCANE_RGB, 18), (278, 85, 8, 8, AMBER_RGB, 18),
        (270, 8, 26, 24, MOON_RGB, 8),
    ]
    return finish(img, specs)

def scene_c():
    """Option C — Oakheart Treehouse Tavern."""
    rng = random.Random(303)
    img = Image.new("RGBA", (W, H), (0, 0, 0, 255)); d = ImageDraw.Draw(img)
    at = sky_bands(d, "#071420", "#16323a", "#2f4b55", 104, "#4b666b")
    add_moon(d, 250, 20, 10, 5, -2, at)
    add_stars(d, rng, 48, 76, (250, 20, 10))
    hills(d, [(0, 104), (14, 98), (28, 90), (40, 84), (54, 96), (68, 80), (82, 92),
              (98, 76), (112, 90), (130, 82), (146, 96), (164, 86), (182, 94),
              (200, 80), (218, 92), (234, 86), (250, 94), (266, 82), (282, 80),
              (298, 88), (312, 82), (320, 90)], "#12313a")
    hills(d, [(0, 118), (24, 112), (44, 120), (68, 114), (92, 122), (120, 116),
              (150, 124), (176, 118), (204, 122), (230, 116), (252, 120),
              (276, 114), (300, 120), (320, 116)], "#0d242b")
    hills(d, [(0, 132), (30, 126), (60, 130), (90, 126), (120, 132), (150, 128),
              (180, 132), (210, 126), (240, 132), (270, 126), (300, 132), (320, 128)], "#091b24")
    # Distant forest spires and firefly lights.
    for fx, fy, fw in [(10, 96, 10), (34, 94, 12), (60, 92, 10), (300, 94, 12), (318, 90, 8)]:
        rect(d, fx, fy, fw, 12, "#0b1f27"); d.polygon([(fx - 1, fy), (fx + fw // 2, fy - 7), (fx + fw + 1, fy)], fill=rgb("#0b1f27"))
        px(d, fx + fw // 2, fy + 7, "#ffd166")
    px(d, 46, 90, AMBER_HL); px(d, 288, 92, ARCANE_HL); px(d, 74, 86, ROSE_HL)

    grass_ground(d, rng, color="#1f3429", hi="#3c6551", sh="#12251c")
    # Dark canopy silhouettes framing the upper corners.
    for cx, cy, r, c in [(24, 32, 18, "#0e2929"), (58, 13, 20, "#11332d"), (100, 9, 16, "#0e2929"),
                         (292, 23, 20, "#11332d"), (276, 8, 14, "#0e2929"), (16, 76, 12, "#0c2427"),
                         (306, 72, 14, "#0c2427")]:
        circle(d, cx, cy, r, c); circle(d, cx - 3, cy - 3, r // 2, "#153c34")
        px(d, cx + 3, cy - 5, "#214f3f"); px(d, cx - 5, cy + 2, "#163a31"); px(d, cx + 5, cy + 4, "#1a4738")

    # Giant ancient oak trunk with bark grooves and spreading roots.
    rect(d, 116, 84, 68, 64, "#2e2218"); rect(d, 118, 86, 64, 60, "#3f2c1c")
    rect(d, 118, 86, 4, 58, WOOD_HL); rect(d, 180, 86, 2, 58, "#2e2218")
    for bx_ in (126, 138, 150, 162, 174):
        rect(d, bx_, 88, 1, 56, "#2a1d13"); px(d, bx_ + 1, 90 + rng.randrange(0, 40), WOOD)
    rect(d, 148, 104, 5, 3, "#241710"); px(d, 149, 104, WOOD_HL); px(d, 150, 105, WOOD)
    rect(d, 168, 132, 4, 3, "#241710"); px(d, 169, 132, WOOD_HL)
    for rx_ in range(104, 196, 4):
        rect(d, rx_, 146, 2, 1, "#3f2c1c"); px(d, rx_ + 2, 147, "#2e2218"); px(d, rx_ + 1, 147, WOOD_SH)
    px(d, 102, 147, WOOD_SH); px(d, 198, 147, WOOD_SH)

    # Thick branches reaching left and right into leafy crowns.
    for i in range(0, 44, 2):
        yy = 86 - i // 2
        rect(d, 116 - i, yy, 2, 2, WOOD_SH); px(d, 116 - i, yy, WOOD); px(d, 117 - i, yy + 1, WOOD_HL)
        rect(d, 184 + i, yy, 2, 2, WOOD_SH); px(d, 184 + i, yy, WOOD); px(d, 185 + i, yy + 1, WOOD_HL)
    for cx, cy, r in [(70, 58, 14), (234, 56, 15)]:
        circle(d, cx, cy, r, "#153c34"); circle(d, cx - 2, cy - 3, 9, "#1d4c3a")
        px(d, cx + 5, cy - 6, "#2a5d44"); px(d, cx - 7, cy + 4, "#163a31")
        px(d, cx + 3, cy + 6, "#214f3f"); px(d, cx - 4, cy - 6, "#245a42")

    # Wooden treehouse cabin perched above the trunk.
    rect(d, 128, 76, 72, 24, "#3a2516"); rect(d, 130, 76, 68, 22, WOOD)
    rect(d, 130, 76, 4, 22, WOOD_HL); rect(d, 194, 76, 4, 22, "#3a2516")
    rect(d, 132, 80, 2, 18, WOOD_HL); rect(d, 140, 80, 2, 18, "#3a2516"); rect(d, 188, 80, 2, 18, "#3a2516")
    rect(d, 132, 90, 64, 2, "#3a2516"); rect(d, 132, 90, 64, 1, WOOD_HL)
    px(d, 130, 76, COPPER_HL); px(d, 194, 76, COPPER_HL); px(d, 130, 97, COPPER_HL); px(d, 194, 97, COPPER_HL)
    rect(d, 128, 99, 72, 3, "#1c120c"); rect(d, 129, 100, 70, 1, WOOD_SH)

    # Mossy slate roof with copper ridge and a star finial.
    d.polygon([(122, 76), (164, 60), (206, 76)], fill=rgb("#38534a"))
    for y in range(60, 76):
        t = (y - 60) / 16.0
        left = int(164 - 42 * t); right = int(164 + 42 * t)
        if y % 4 == 0: rect(d, left, y, right - left + 1, 1, "#233b33")
        elif y % 4 == 1: rect(d, left, y, right - left + 1, 1, "#547a65")
        for x in range(left + (y % 2) * 4, right, 8):
            px(d, x, y, "#233b33"); px(d, x, y + 1, "#547a65")
    d.line([(164, 60), (122, 76)], fill=rgb("#172b26"), width=2)
    d.line([(164, 60), (206, 76)], fill=rgb("#172b26"), width=2)
    rect(d, 122, 75, 84, 1, COPPER); rect(d, 122, 74, 84, 1, COPPER_SH)
    px(d, 122, 75, GOLD_HL); px(d, 205, 75, GOLD_HL); px(d, 164, 75, GOLD_HL)
    rect(d, 163, 57, 2, 3, COPPER_SH); px(d, 164, 57, COPPER_HL)
    px(d, 164, 52, "#fff7d4")
    for dy_ in (-3, -2, -1, 1, 2, 3): px(d, 164, 52 + dy_, GOLD_HL if abs(dy_) == 2 else GOLD)
    for dx_ in (-4, -3, -2, -1, 1, 2, 3, 4): px(d, 164 + dx_, 52, GOLD_HL if abs(dx_) == 2 else GOLD)
    for dx_, dy_ in [(-2, -2), (2, -2), (-2, 2), (2, 2)]: px(d, 164 + dx_, 52 + dy_, GOLD_SH)
    px(d, 164, 48, AMBER_SH); px(d, 164, 56, AMBER_SH)

    # Copper stovepipe chimney and drifting smoke above the cabin.
    rect(d, 196, 66, 5, 10, COPPER_SH); rect(d, 197, 66, 3, 10, COPPER)
    rect(d, 196, 65, 5, 1, COPPER_HL); px(d, 196, 65, GOLD_HL); px(d, 200, 65, GOLD_HL)
    px(d, 198, 70, COPPER_HL); px(d, 198, 74, COPPER_HL)
    circle(d, 198, 61, 1, "#7f94ac"); circle(d, 196, 56, 2, "#95a8c0")
    circle(d, 192, 49, 2, "#b1bfd4"); circle(d, 189, 41, 2, "#a9b8cf")
    circle(d, 185, 33, 2, "#bcc8dc"); px(d, 190, 28, "#dce5f2")
    px(d, 199, 64, "#ffe6a8"); px(d, 193, 57, "#ffd166")

    # Canopy leaves peeking around the roof.
    for cx, cy, r in [(126, 45, 7), (202, 45, 7)]:
        circle(d, cx, cy, r, "#153c34"); px(d, cx + 1, cy - 3, "#245a42"); px(d, cx - 2, cy + 2, "#214f3f")
    px(d, 122, 41, ROSE_HL); px(d, 206, 40, AMBER_HL); px(d, 118, 47, ARCANE_HL); px(d, 208, 46, ROSE_HL)
    px(d, 124, 42, GREEN_HL); px(d, 204, 41, GREEN_HL)

    def cabin_window(wx, wy):
        rect(d, wx, wy, 16, 12, COPPER_SH); rect(d, wx + 1, wy, 14, 1, COPPER_HL)
        px(d, wx, wy, COPPER_HL); px(d, wx + 15, wy, GOLD_HL)
        rect(d, wx + 2, wy + 2, 12, 9, AMBER); rect(d, wx + 2, wy + 2, 12, 2, AMBER_HL)
        rect(d, wx + 7, wy + 2, 2, 9, BEAM); rect(d, wx + 2, wy + 7, 12, 2, BEAM)
        px(d, wx + 4, wy + 4, "#fff7d4"); px(d, wx + 9, wy + 4, "#fff7d4"); px(d, wx + 5, wy + 8, "#fff1c0")
        px(d, wx + 2, wy + 2, VIOLET_HL); px(d, wx + 13, wy + 9, ARCANE_HL); px(d, wx + 1, wy + 11, COPPER_HL); px(d, wx + 14, wy + 11, COPPER_HL)
        rect(d, wx - 1, wy + 12, 18, 1, COPPER_SH); rect(d, wx, wy + 12, 16, 1, COPPER); px(d, wx - 1, wy + 12, GOLD_HL)
    cabin_window(136, 80); cabin_window(180, 80)

    # Deck platform and railings around the cabin.
    rect(d, 96, 102, 136, 4, WOOD_SH); rect(d, 96, 102, 136, 1, WOOD_HL); rect(d, 97, 103, 134, 2, WOOD)
    px(d, 96, 102, COPPER_HL); px(d, 231, 102, COPPER_HL); px(d, 96, 105, COPPER_HL); px(d, 231, 105, COPPER_HL)
    rect(d, 96, 105, 136, 1, "#241710")
    for px_ in (98, 116, 214, 228):
        rect(d, px_, 96, 3, 7, WOOD_SH); rect(d, px_, 96, 2, 1, WOOD_HL)
    rect(d, 98, 98, 20, 2, WOOD); rect(d, 98, 98, 20, 1, WOOD_HL)
    rect(d, 214, 98, 18, 2, WOOD); rect(d, 214, 98, 18, 1, WOOD_HL)
    px(d, 98, 98, COPPER_HL); px(d, 118, 98, COPPER_HL); px(d, 214, 98, COPPER_HL); px(d, 232, 98, COPPER_HL)
    px(d, 102, 99, WOOD_HL); px(d, 220, 99, WOOD_HL)

    # Ladder from the deck down beside the trunk.
    for ly in range(105, 148, 4):
        rect(d, 212, ly, 10, 2, WOOD_SH); rect(d, 213, ly, 8, 1, WOOD_HL)
        px(d, 212, ly, COPPER_HL); px(d, 221, ly, COPPER_SH)
    rect(d, 212, 104, 2, 43, WOOD_SH); rect(d, 212, 104, 1, 43, WOOD_HL)
    rect(d, 220, 104, 2, 43, WOOD_SH); rect(d, 220, 104, 1, 43, WOOD_HL)
    px(d, 212, 104, COPPER_HL); px(d, 221, 104, COPPER_HL); px(d, 212, 146, COPPER_HL); px(d, 221, 146, COPPER_HL)

    def hang_lantern(x, y):
        rect(d, x, y, 1, 3, COPPER_SH); px(d, x, y, COPPER_HL)
        rect(d, x - 1, y + 3, 3, 5, COPPER_SH); rect(d, x, y + 4, 3, 3, "#172239")
        rect(d, x + 1, y + 4, 1, 3, AMBER_HL); px(d, x + 1, y + 3, "#fff7d4")
        px(d, x + 1, y + 6, AMBER); px(d, x + 1, y + 8, GOLD_HL)
    hang_lantern(104, 94); hang_lantern(218, 94); hang_lantern(66, 68); hang_lantern(236, 66)

    # Windows carved into the trunk.
    def trunk_window(wx, wy):
        rect(d, wx, wy, 14, 14, COPPER_SH); rect(d, wx + 1, wy, 12, 1, COPPER_HL)
        px(d, wx, wy, COPPER_HL); px(d, wx + 13, wy, GOLD_HL)
        rect(d, wx + 2, wy + 2, 10, 10, AMBER); rect(d, wx + 2, wy + 2, 10, 2, AMBER_HL)
        rect(d, wx + 6, wy + 2, 2, 10, BEAM); rect(d, wx + 2, wy + 7, 10, 2, BEAM)
        px(d, wx + 4, wy + 4, "#fff7d4"); px(d, wx + 8, wy + 4, "#fff7d4"); px(d, wx + 5, wy + 8, "#fff1c0")
        px(d, wx + 2, wy + 2, ARCANE_HL); px(d, wx + 11, wy + 9, ROSE_HL)
        px(d, wx + 1, wy + 12, COPPER_HL); px(d, wx + 12, wy + 12, COPPER_HL); px(d, wx + 6, wy + 13, COPPER_HL)
        px(d, wx + 4, wy + 12, GREEN_HL); px(d, wx + 8, wy + 12, GREEN_HL)
    trunk_window(120, 116); trunk_window(170, 116)

    # Arched glowing entrance in the trunk.
    rect(d, 147, 108, 14, 1, BEAM); rect(d, 145, 109, 18, 1, BEAM)
    rect(d, 143, 110, 22, 1, BEAM); rect(d, 142, 111, 24, 1, BEAM)
    rect(d, 142, 112, 3, 34, BEAM); rect(d, 163, 112, 3, 34, BEAM); rect(d, 142, 146, 24, 2, BEAM)
    px(d, 147, 108, COPPER_HL); px(d, 160, 108, COPPER_HL); px(d, 145, 109, COPPER_HL); px(d, 162, 109, COPPER_HL)
    px(d, 143, 110, COPPER_HL); px(d, 164, 110, COPPER_HL); px(d, 142, 111, COPPER_HL); px(d, 165, 111, GOLD_HL)
    px(d, 142, 112, COPPER_HL); px(d, 165, 112, GOLD_HL); px(d, 142, 146, COPPER_HL); px(d, 165, 146, COPPER_HL)
    px(d, 142, 147, COPPER_HL); px(d, 165, 147, COPPER_HL); px(d, 144, 146, COPPER_HL); px(d, 163, 146, COPPER_HL)
    rect(d, 146, 110, 16, 1, "#fff2cf"); rect(d, 145, 111, 18, 1, AMBER_HL)
    rect(d, 145, 112, 18, 34, AMBER); rect(d, 145, 112, 2, 34, AMBER_SH); rect(d, 161, 112, 2, 34, AMBER_SH)
    rect(d, 147, 114, 14, 2, AMBER_HL); rect(d, 147, 118, 5, 4, AMBER_HL); rect(d, 155, 118, 4, 4, AMBER_HL)
    rect(d, 150, 128, 8, 16, "#c9782b"); rect(d, 151, 128, 1, 16, "#e0a050"); rect(d, 152, 131, 4, 6, "#ffe6a8")
    px(d, 147, 115, "#fff7d4"); px(d, 157, 116, "#fff7d4"); px(d, 159, 126, "#fff1c0")
    px(d, 151, 140, "#f0b36a"); px(d, 152, 141, "#f0b36a"); px(d, 146, 112, AMBER_SH); px(d, 163, 112, AMBER_SH)
    px(d, 146, 145, AMBER_SH); px(d, 163, 145, AMBER_SH)

    # Hanging sign on a post near the courtyard.
    rect(d, 276, 122, 3, 28, WOOD_SH); rect(d, 277, 122, 1, 28, WOOD)
    px(d, 277, 122, WOOD_HL); px(d, 277, 132, WOOD_HL); px(d, 277, 141, WOOD_HL)
    rect(d, 276, 148, 3, 2, COPPER_SH); px(d, 277, 148, GOLD_HL)
    rect(d, 244, 109, 60, 2, COPPER_SH); rect(d, 245, 109, 58, 1, COPPER); px(d, 244, 109, GOLD_HL); px(d, 303, 109, GOLD_HL)
    px(d, 254, 108, COPPER_HL); px(d, 295, 108, COPPER_HL)
    sign_board(d, 244, 110, 60, 12, "CASK&CROWN")
    px(d, 277, 121, COPPER_HL); px(d, 278, 121, GOLD_SH)

    lantern_post(d, 46, 118, 150); lantern_post(d, 304, 118, 150)

    rect(d, 142, 148, 24, 2, "#6a3e1c"); rect(d, 143, 148, 22, 1, COPPER_HL)
    px(d, 142, 148, GOLD_HL); px(d, 165, 148, GOLD_HL); px(d, 153, 149, GOLD_SH)
    cobble_path(d, [(150, 8, 132, 176), (158, 10, 122, 188), (168, 12, 112, 204)])
    px(d, 132, 150, ARCANE_HL); px(d, 176, 150, "#65788f")
    px(d, 122, 158, "#65788f"); px(d, 188, 158, ARCANE_HL)
    px(d, 112, 168, "#65788f"); px(d, 204, 168, "#65788f")
    seal_cx, seal_cy = 154, 157
    for yy in range(seal_cy - 7, seal_cy + 8):
        for xx in range(seal_cx - 7, seal_cx + 8):
            dx = xx - seal_cx; dy = yy - seal_cy; dist = (dx * dx + dy * dy) ** 0.5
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

    barrel(d, 56, 139, 16, 14); barrel(d, 78, 143, 16, 14)
    rect(d, 236, 141, 15, 14, WOOD_SH); rect(d, 237, 142, 13, 12, WOOD)
    rect(d, 237, 146, 13, 1, WOOD_SH); rect(d, 237, 149, 13, 1, WOOD_SH); rect(d, 237, 142, 2, 12, WOOD_HL)
    px(d, 236, 141, COPPER_HL); px(d, 250, 141, COPPER_HL); px(d, 236, 154, COPPER_HL); px(d, 250, 154, COPPER_HL)

    # Enchanted mushrooms and crystal cluster around the roots.
    def mushroom(mx, my, cap, cap_hl):
        rect(d, mx, my, 4, 2, cap); px(d, mx + 1, my, cap_hl); px(d, mx + 2, my, cap_hl)
        px(d, mx + 1, my + 1, cap_hl); px(d, mx + 3, my + 1, cap_hl)
        rect(d, mx + 1, my + 2, 2, 3, "#d9c7a3"); px(d, mx + 2, my + 3, "#b7a586")
        px(d, mx + 1, my - 1, cap_hl); px(d, mx - 1, my + 1, cap_hl); px(d, mx + 4, my + 1, cap)
    mushroom(14, 168, ARCANE, ARCANE_HL); mushroom(20, 171, ROSE, ROSE_HL)
    mushroom(298, 174, AMBER, AMBER_HL); mushroom(306, 169, ARCANE, ARCANE_HL)
    mushroom(108, 174, VIOLET, VIOLET_HL); mushroom(204, 176, ROSE, ROSE_HL)

    def crystal_shard(x, base_y, color, hl, dark, height):
        tip_y = base_y - height + 1
        px(d, x, tip_y, hl); px(d, x, tip_y + 1, hl); px(d, x, tip_y + 2, color); px(d, x + 1, tip_y + 2, color)
        px(d, x, tip_y + 3, color); px(d, x + 1, tip_y + 3, dark); px(d, x, tip_y + 4, hl if height >= 6 else color)
        px(d, x + 1, tip_y + 4, dark); px(d, x, tip_y + 5, color); px(d, x + 1, tip_y + 5, dark)
        px(d, x, tip_y + 6, color); px(d, x + 1, tip_y + 6, dark); px(d, x, base_y, dark); px(d, x + 1, base_y, dark)
    crystal_shard(34, 164, ARCANE, ARCANE_HL, ARCANE_SH, 7); crystal_shard(38, 164, VIOLET, VIOLET_HL, VIOLET_SH, 5)
    crystal_shard(30, 164, ARCANE, ARCANE_HL, ARCANE_SH, 4)
    px(d, 33, 153, ARCANE_HL); px(d, 40, 157, VIOLET_HL); px(d, 31, 158, ARCANE_SH)

    for gx, gy in [(18, 158), (40, 176), (88, 176), (230, 176), (280, 176), (312, 158)]:
        rect(d, gx, gy, 1, 3, GREEN_HL); px(d, gx + 1, gy + 1, GREEN_HL); px(d, gx - 1, gy + 2, GREEN_SH)
    px(d, 26, 170, AMBER_HL); px(d, 26, 171, GREEN)
    px(d, 246, 162, ROSE_HL); px(d, 246, 163, GREEN)
    px(d, 308, 162, ARCANE_HL); px(d, 308, 163, GREEN)

    def fae(x, y, color, hl, dim):
        px(d, x, y, hl); px(d, x + 1, y, hl); px(d, x, y + 1, color); px(d, x + 1, y + 1, color)
        px(d, x - 1, y, dim); px(d, x + 2, y, dim); px(d, x, y - 1, dim); px(d, x, y + 2, dim); px(d, x + 2, y + 2, dim)
    fae(54, 80, ARCANE, ARCANE_HL, ARCANE_SH); fae(252, 74, AMBER, AMBER_HL, AMBER_SH)
    fae(92, 118, ROSE, ROSE_HL, ROSE_SH); fae(216, 118, ARCANE, ARCANE_HL, ARCANE_SH)
    fae(36, 96, AMBER, AMBER_HL, AMBER_SH); fae(286, 96, ARCANE, ARCANE_HL, ARCANE_SH)
    fae(164, 38, ROSE, ROSE_HL, ROSE_SH)

    specs = [
        (132, 78, 22, 16, AMBER_RGB, 36), (176, 78, 22, 16, AMBER_RGB, 36),
        (116, 114, 20, 18, AMBER_RGB, 36), (166, 114, 20, 18, AMBER_RGB, 36),
        (138, 148, 36, 10, AMBER_RGB, 48), (142, 110, 24, 38, AMBER_RGB, 20),
        (240, 108, 66, 14, AMBER_RGB, 18),
        (100, 94, 10, 10, AMBER_RGB, 26), (214, 94, 10, 10, AMBER_RGB, 26),
        (62, 68, 10, 10, AMBER_RGB, 24), (232, 66, 10, 10, AMBER_RGB, 24),
        (42, 120, 16, 18, AMBER_RGB, 38), (300, 120, 16, 18, AMBER_RGB, 38),
        (154, 48, 16, 12, GOLD_RGB, 30),
        (30, 150, 14, 16, ARCANE_RGB, 26), (36, 153, 6, 8, VIOLET_RGB, 16),
        (14, 163, 12, 10, ARCANE_RGB, 20), (298, 168, 12, 12, AMBER_RGB, 18),
        (108, 168, 12, 10, VIOLET_RGB, 18),
        (50, 76, 10, 10, ARCANE_RGB, 20), (248, 70, 10, 10, AMBER_RGB, 20),
        (88, 114, 10, 10, ROSE_RGB, 16), (212, 114, 10, 10, ARCANE_RGB, 16),
        (32, 92, 10, 10, AMBER_RGB, 16), (282, 92, 10, 10, ARCANE_RGB, 16),
        (160, 34, 10, 10, ROSE_RGB, 16),
        (114, 39, 10, 8, ROSE_RGB, 14), (202, 38, 10, 8, AMBER_RGB, 14),
        (240, 8, 26, 24, MOON_RGB, 8),
    ]
    return finish(img, specs)

def scene_d():
    """Option D — River Mill Tavern."""
    rng = random.Random(404)
    img = Image.new("RGBA", (W, H), (0, 0, 0, 255)); d = ImageDraw.Draw(img)
    at = sky_bands(d, "#171426", "#4a3358", "#b5656e", 104, "#e08a68")
    add_moon(d, 34, 18, 9, -4, -1, at)
    add_stars(d, rng, 36, 68, (34, 18, 9))
    # Rose-violet dusk clouds along the horizon.
    for cx, cy, w, h, c in [(24, 76, 30, 3, "#7a4f73"), (48, 81, 18, 2, "#9a607f"),
                            (118, 71, 26, 3, "#6d4670"), (146, 86, 16, 2, "#c07d85"),
                            (224, 76, 30, 3, "#7d5278"), (282, 82, 22, 2, "#a66a82")]:
        rect(d, cx, cy, w, h, c); rect(d, cx + 3, cy - 1, w - 6, h - 1, "#b98a9a" if h > 2 else c)
        rect(d, cx + 2, cy + h, w - 4, 1, "#5a3d63"); px(d, cx, cy, "#d3a4a8" if h > 2 else c)
    hills(d, [(0, 104), (14, 98), (28, 90), (42, 84), (56, 96), (72, 82), (88, 92),
              (104, 78), (120, 90), (136, 84), (150, 96), (168, 88), (186, 94),
              (204, 82), (220, 90), (236, 86), (252, 94), (268, 84), (284, 88),
              (300, 80), (314, 86), (320, 90)], "#392a4a")
    hills(d, [(0, 118), (24, 112), (44, 120), (68, 114), (92, 122), (120, 116),
              (150, 124), (176, 118), (204, 122), (230, 116), (252, 120),
              (276, 114), (300, 120), (320, 116)], "#281c3d")
    hills(d, [(0, 132), (30, 126), (60, 130), (90, 126), (120, 132), (150, 128),
              (180, 132), (210, 126), (240, 132), (270, 126), (300, 132), (320, 128)], "#1a152f")
    # Distant abbey silhouette and forest.
    rect(d, 198, 88, 8, 16, "#241b35"); d.polygon([(196, 88), (202, 81), (208, 88)], fill=rgb("#312542"))
    rect(d, 204, 94, 5, 10, "#241b35"); d.polygon([(203, 94), (206, 89), (209, 94)], fill=rgb("#2a2040"))
    px(d, 202, 94, "#ffb84d"); px(d, 207, 98, "#69c8c2")
    for fx, fy, fw in [(236, 96, 8), (250, 94, 10), (272, 96, 8), (286, 94, 9), (306, 96, 7)]:
        rect(d, fx, fy, fw, 8, "#241b35"); d.polygon([(fx - 1, fy), (fx + fw // 2, fy - 5), (fx + fw + 1, fy)], fill=rgb("#241b35"))

    grass_ground(d, rng, color="#243a32", hi="#4b6650", sh="#182b27")
    # River surface with dusk reflection bands.
    river_rows = ["#a86c78", "#735b73", "#4a5068", "#35495f", "#223f54", "#17364b", "#142f43"]
    for i, c in enumerate(river_rows):
        rect(d, 190, 146 + i * 5, 130, min(5, 34 - i * 5), c)
    rect(d, 190, 146, 130, 1, "#d08a86")
    # Quay dock planks extending to the wheel.
    rect(d, 150, 146, 40, 3, WOOD_SH); rect(d, 150, 146, 40, 1, WOOD_HL); rect(d, 151, 147, 38, 1, WOOD)
    for dx_ in range(152, 188, 7):
        rect(d, dx_, 147, 1, 2, "#3a2516"); px(d, dx_, 146, WOOD_HL)
    px(d, 150, 146, COPPER_HL); px(d, 189, 146, COPPER_HL); px(d, 150, 148, COPPER_HL); px(d, 189, 148, COPPER_HL)
    rect(d, 150, 149, 2, 2, WOOD_SH); rect(d, 188, 149, 2, 2, WOOD_SH)

    # Stone bridge spanning the river on the right.
    rect(d, 252, 128, 68, 4, STONE_HL); rect(d, 252, 128, 68, 1, "#65788f"); rect(d, 252, 129, 68, 1, STONE); rect(d, 252, 130, 68, 2, STONE_SH)
    rect(d, 252, 125, 68, 3, STONE); rect(d, 252, 125, 68, 1, STONE_HL)
    for bx_ in range(252, 320, 12):
        rect(d, bx_, 123, 6, 3, STONE); rect(d, bx_, 123, 4, 1, STONE_HL)
        px(d, bx_, 124, STONE_HL); px(d, bx_ + 5, 126, STONE_SH)
    px(d, 252, 125, COPPER_HL); px(d, 319, 125, COPPER_HL); px(d, 252, 128, GOLD_HL); px(d, 319, 128, GOLD_HL)
    rect(d, 252, 132, 14, 18, STONE_SH); rect(d, 252, 132, 14, 1, STONE); rect(d, 252, 132, 2, 18, STONE_HL); rect(d, 263, 132, 2, 18, "#2b3548")
    rect(d, 306, 132, 14, 18, STONE_SH); rect(d, 306, 132, 14, 1, STONE); rect(d, 306, 132, 2, 18, STONE_HL); rect(d, 317, 132, 2, 18, "#2b3548")
    rect(d, 252, 132, 68, 4, STONE_SH); rect(d, 254, 132, 64, 1, STONE); rect(d, 254, 134, 64, 2, "#2b3548")
    # Arched bridge opening showing river and reflection.
    rect(d, 272, 136, 29, 1, STONE_SH); rect(d, 270, 137, 33, 1, STONE_SH); rect(d, 266, 138, 41, 12, "#17364b")
    rect(d, 266, 138, 41, 1, "#35495f"); rect(d, 267, 139, 39, 1, "#223f54"); rect(d, 272, 140, 12, 1, "#35495f")
    px(d, 266, 138, COPPER_HL); px(d, 306, 138, COPPER_HL); px(d, 272, 136, COPPER_HL); px(d, 300, 136, COPPER_HL)
    px(d, 252, 149, COPPER_HL); px(d, 265, 149, COPPER_HL); px(d, 306, 149, COPPER_HL); px(d, 319, 149, COPPER_HL)
    px(d, 256, 145, "#3f7355"); px(d, 310, 146, "#3f7355"); px(d, 256, 146, "#5b8f6e")

    # Steep roof with tiles, copper gutter, finial and chimney smoke.
    roof = [(128, 50), (48, 82), (208, 82)]
    d.polygon(roof, fill=rgb("#2f4159"))
    for y in range(50, 82):
        t = (y - 50) / 32.0
        left = int(128 - 80 * t); right = int(128 + 80 * t)
        if y % 5 == 0: rect(d, left, y, right - left + 1, 1, "#172239")
        elif y % 5 == 1: rect(d, left, y, right - left + 1, 1, "#4d618a")
        for x in range(left + (y % 2) * 4, right, 8):
            px(d, x, y, "#172239"); px(d, x, y + 1, "#4d618a")
    d.line([(128, 50), (48, 82)], fill=rgb("#101725"), width=2)
    d.line([(128, 50), (208, 82)], fill=rgb("#101725"), width=2)
    rect(d, 48, 81, 160, 1, COPPER); rect(d, 48, 80, 160, 1, COPPER_SH)
    for x in range(52, 206, 12): px(d, x, 81, COPPER_HL)
    px(d, 48, 81, GOLD); px(d, 207, 81, GOLD)
    rect(d, 127, 46, 2, 4, COPPER_SH); px(d, 128, 45, COPPER_HL); px(d, 128, 41, "#fff7d4")
    for dy_ in (-3, -2, -1, 1, 2, 3): px(d, 128, 41 + dy_, GOLD_HL if abs(dy_) == 2 else GOLD)
    for dx_ in (-4, -3, -2, -1, 1, 2, 3, 4): px(d, 128 + dx_, 41, GOLD_HL if abs(dx_) == 2 else GOLD)
    px(d, 128, 37, AMBER_SH); px(d, 128, 45, AMBER_SH)
    rect(d, 174, 54, 14, 28, "#6b3123"); rect(d, 175, 55, 12, 26, "#7d3a27")
    rect(d, 172, 53, 18, 3, COPPER_SH); rect(d, 173, 53, 16, 1, COPPER)
    px(d, 172, 53, COPPER_HL); px(d, 189, 53, GOLD_HL)
    for yy in range(59, 82, 6): rect(d, 175, yy, 12, 1, "#5e2a1f")
    rect(d, 177, 60, 3, 3, "#a44e33"); rect(d, 182, 69, 3, 3, "#a44e33")
    circle(d, 176, 47, 1, "#7f94ac"); circle(d, 174, 41, 2, "#95a8c0")
    circle(d, 170, 33, 2, "#b1bfd4"); circle(d, 167, 24, 2, "#a9b8cf")
    circle(d, 163, 15, 2, "#bcc8dc"); px(d, 168, 11, "#dce5f2")
    px(d, 176, 50, "#ffe6a8"); px(d, 171, 39, "#ffd166")

    # Timbered plaster mill facade with a stone footing.
    rect(d, 60, 82, 130, 64, PLASTER)
    rect(d, 60, 82, 130, 2, BEAM); rect(d, 60, 146, 130, 1, BEAM)
    rect(d, 60, 82, 4, 64, BEAM); rect(d, 186, 82, 4, 64, BEAM)
    rect(d, 60, 82, 2, 64, BEAM_HL); rect(d, 186, 82, 2, 64, BEAM_HL)
    rect(d, 64, 84, 122, 61, PLASTER); rect(d, 64, 84, 122, 2, PLASTER_HL); rect(d, 184, 86, 2, 59, PLASTER_SH)
    for yy in range(88, 138, 6):
        for xx in range(68, 180, 9):
            px(d, xx + rng.randrange(0, 4), yy + rng.randrange(0, 3), PLASTER_SH)
            if rng.random() < 0.25: px(d, xx + 2, yy + 1, PLASTER_HL)
    rect(d, 96, 86, 3, 50, BEAM); rect(d, 144, 86, 3, 50, BEAM)
    rect(d, 96, 86, 1, 50, BEAM_HL); rect(d, 144, 86, 1, 50, BEAM_HL)
    rect(d, 60, 104, 130, 3, BEAM); rect(d, 60, 104, 130, 1, BEAM_HL)
    rect(d, 60, 138, 130, 8, "#445166"); rect(d, 62, 138, 126, 6, "#3d4a60")
    for xx in range(64, 184, 12):
        rect(d, xx, 139, 9, 1, "#566478"); px(d, xx + 2, 142, "#2b3548"); px(d, xx + 8, 142, "#566478")
    px(d, 64, 141, "#3f7355"); px(d, 182, 140, "#5b8f6e")
    px(d, 60, 138, COPPER_HL); px(d, 189, 138, COPPER_HL)
    for sx, sy in [(60, 104), (96, 104), (144, 104), (186, 104)]:
        rect(d, sx, sy, 2, 2, COPPER_SH); px(d, sx, sy, COPPER_HL)

    # Wooden waterwheel beside the mill.
    wx, wy, wr = 207, 132, 18
    for yy in range(wy - wr, wy + wr + 1):
        for xx in range(wx - wr, wx + wr + 1):
            dx = xx - wx; dy = yy - wy; dist = (dx * dx + dy * dy) ** 0.5
            if 16.6 <= dist <= 18.4:
                px(d, xx, yy, WOOD_HL if dx < 0 else WOOD)
            elif 15.2 <= dist <= 16.5:
                px(d, xx, yy, COPPER_SH if dy < 0 else "#3a2516")
            elif 12.0 <= dist <= 13.6:
                px(d, xx, yy, WOOD if dx + dy < 0 else WOOD_SH)
            elif dist <= 4.2:
                px(d, xx, yy, COPPER_SH)
            elif dist <= 3.1:
                px(d, xx, yy, COPPER)
            elif dist <= 1.5:
                px(d, xx, yy, GOLD_HL)
    for ang_i in range(8):
        ang = ang_i * math.pi / 4.0
        for k in range(4, 16):
            xx = round(wx + math.cos(ang) * k); yy = round(wy + math.sin(ang) * k)
            px(d, xx, yy, WOOD_HL if k % 3 == 0 else WOOD)
            px(d, xx + (1 if math.cos(ang) < 0 else -1), yy, WOOD_SH)
    for ang_i in range(8):
        ang = ang_i * math.pi / 4.0
        xx = round(wx + math.cos(ang) * 19); yy = round(wy + math.sin(ang) * 19)
        rect(d, xx, yy, 2, 2, WOOD_SH); px(d, xx, yy, WOOD_HL)
    px(d, wx - 2, wy - 2, COPPER_HL); px(d, wx + 2, wy + 2, GOLD); px(d, wx, wy, "#fff7d4")
    px(d, wx + 2, wy - 4, COPPER_HL); px(d, wx - 5, wy + 5, COPPER_HL)
    rect(d, wx - 3, wy, 3, 1, COPPER_SH); rect(d, wx, wy + 3, 1, 3, COPPER_SH)
    px(d, wx + 1, wy + 4, COPPER_HL); px(d, wx - 1, wy + 4, COPPER_HL)
    # Splash and foam where the wheel dips into the river.
    px(d, wx - 10, 150, "#b9f3ea"); px(d, wx - 6, 151, "#69c8c2"); px(d, wx + 8, 151, "#69c8c2")
    px(d, wx - 12, 151, "#69c8c2"); px(d, wx + 12, 150, "#b9f3ea"); px(d, wx + 2, 152, "#dff7f0")
    px(d, wx - 1, 153, "#b9f3ea"); px(d, wx + 16, 150, "#69c8c2")

    def mill_window(wx, wy):
        rect(d, wx, wy, 20, 20, BEAM); rect(d, wx + 1, wy, 18, 1, COPPER_SH)
        px(d, wx, wy, COPPER_HL); px(d, wx + 19, wy, GOLD_HL)
        rect(d, wx, wy, 2, 20, BEAM_HL); rect(d, wx + 18, wy, 2, 20, "#5c3518")
        rect(d, wx + 3, wy + 3, 14, 14, AMBER); rect(d, wx + 3, wy + 3, 14, 2, AMBER_HL)
        rect(d, wx + 4, wy + 4, 5, 4, AMBER_HL); rect(d, wx + 12, wy + 5, 4, 4, AMBER_HL)
        rect(d, wx + 9, wy + 3, 2, 14, BEAM); rect(d, wx + 3, wy + 10, 14, 2, BEAM)
        px(d, wx + 5, wy + 5, "#fff7d4"); px(d, wx + 13, wy + 6, "#fff7d4")
        px(d, wx + 6, wy + 12, "#fff1c0"); px(d, wx + 14, wy + 13, "#fff1c0")
        px(d, wx + 3, wy + 3, ARCANE_SH); px(d, wx + 3, wy + 3, ARCANE_HL); px(d, wx + 14, wy + 12, ROSE_HL)
        rect(d, wx - 1, wy + 20, 22, 1, COPPER_SH); rect(d, wx, wy + 20, 20, 1, COPPER)
        px(d, wx - 1, wy + 20, GOLD_HL); px(d, wx + 20, wy + 20, GOLD_HL)
    mill_window(72, 98); mill_window(160, 98)
    for fx in (72, 160):
        fy = 119
        rect(d, fx, fy, 20, 3, WOOD_SH); rect(d, fx + 1, fy, 18, 1, WOOD); rect(d, fx, fy + 2, 20, 1, COPPER_SH)
        px(d, fx, fy + 2, COPPER_HL); px(d, fx + 19, fy + 2, COPPER_HL)
        for off, hi, lo in [(2, ROSE_HL, ROSE), (7, ARCANE_HL, ARCANE), (12, AMBER_HL, AMBER), (17, GOLD_HL, GOLD)]:
            px(d, fx + off, fy - 1, hi); px(d, fx + off + 1, fy - 1, lo); px(d, fx + off, fy, GREEN); px(d, fx + off + 1, fy, GREEN_HL)
        px(d, fx + 4, fy - 1, GREEN_HL); px(d, fx + 14, fy - 1, GREEN_HL)

    # Arched doorway into the mill tavern.
    rect(d, 126, 102, 8, 1, BEAM); rect(d, 124, 103, 12, 1, BEAM)
    rect(d, 121, 104, 18, 1, BEAM); rect(d, 119, 105, 22, 1, BEAM); rect(d, 117, 106, 26, 1, BEAM)
    rect(d, 117, 107, 4, 38, BEAM); rect(d, 139, 107, 4, 38, BEAM); rect(d, 117, 146, 26, 2, BEAM)
    px(d, 126, 102, COPPER_HL); px(d, 133, 102, COPPER_HL); px(d, 124, 103, COPPER_HL); px(d, 135, 103, COPPER_HL)
    px(d, 121, 104, COPPER_HL); px(d, 138, 104, COPPER_HL); px(d, 119, 105, COPPER_HL); px(d, 140, 105, COPPER_HL)
    px(d, 117, 106, COPPER_HL); px(d, 142, 106, GOLD_HL); px(d, 117, 107, COPPER_HL); px(d, 142, 107, GOLD_HL)
    px(d, 117, 146, COPPER_HL); px(d, 142, 146, COPPER_HL); px(d, 120, 146, COPPER_HL); px(d, 139, 146, COPPER_HL)
    px(d, 117, 147, COPPER_HL); px(d, 142, 147, COPPER_HL)
    rect(d, 125, 103, 10, 1, "#fff2cf"); rect(d, 123, 104, 14, 1, AMBER_HL); rect(d, 122, 105, 16, 1, AMBER_HL); rect(d, 121, 106, 18, 1, AMBER_HL)
    rect(d, 121, 107, 18, 38, AMBER); rect(d, 121, 107, 2, 38, AMBER_SH); rect(d, 137, 107, 2, 38, AMBER_SH)
    rect(d, 123, 108, 16, 2, AMBER_HL); rect(d, 123, 113, 5, 5, AMBER_HL); rect(d, 131, 113, 4, 5, AMBER_HL)
    rect(d, 124, 128, 10, 18, "#c9782b"); rect(d, 125, 128, 1, 18, "#e0a050"); rect(d, 126, 131, 4, 6, "#ffe6a8")
    px(d, 123, 109, "#fff7d4"); px(d, 130, 110, "#fff7d4"); px(d, 132, 122, "#fff1c0"); px(d, 126, 140, "#f0b36a")
    px(d, 122, 107, AMBER_SH); px(d, 137, 107, AMBER_SH); px(d, 122, 145, AMBER_SH); px(d, 137, 145, AMBER_SH)

    # Crimson heraldic banner beside the door.
    rect(d, 147, 106, 12, 2, COPPER_SH); rect(d, 148, 106, 10, 1, COPPER); px(d, 147, 106, GOLD_HL); px(d, 158, 106, GOLD_HL)
    rect(d, 148, 108, 10, 22, CRIMSON_SH); rect(d, 149, 108, 8, 19, CRIMSON); rect(d, 149, 108, 8, 1, CRIMSON_HL)
    rect(d, 149, 113, 8, 1, GOLD_SH); px(d, 153, 113, GOLD_HL)
    px(d, 153, 118, GOLD_HL); px(d, 151, 119, GOLD); px(d, 155, 119, GOLD); px(d, 152, 119, GOLD_SH); px(d, 154, 119, GOLD_SH)
    rect(d, 151, 120, 5, 1, GOLD); px(d, 150, 118, GOLD_SH); px(d, 156, 118, GOLD_SH)
    px(d, 149, 128, CRIMSON_SH); px(d, 154, 128, CRIMSON_SH)

    # Sign board above the doorway.
    rect(d, 100, 87, 60, 2, COPPER_SH); rect(d, 101, 87, 58, 1, COPPER); px(d, 100, 87, GOLD_HL); px(d, 159, 87, GOLD_HL)
    px(d, 106, 86, COPPER_HL); px(d, 153, 86, COPPER_HL)
    sign_board(d, 100, 88, 60, 12, "CASK&CROWN")
    px(d, 107, 100, COPPER_SH); px(d, 153, 100, COPPER_SH)

    # Threshold strip and cobble path.
    rect(d, 117, 148, 26, 2, "#6a3e1c"); rect(d, 118, 148, 24, 1, COPPER_HL)
    px(d, 117, 148, GOLD_HL); px(d, 142, 148, GOLD_HL); px(d, 129, 149, GOLD_SH)
    cobble_path(d, [(150, 8, 114, 164), (158, 10, 104, 176), (168, 12, 96, 188)])
    px(d, 114, 150, ARCANE_HL); px(d, 164, 150, "#65788f")
    px(d, 104, 158, "#65788f"); px(d, 176, 158, ARCANE_HL)
    px(d, 96, 168, "#65788f"); px(d, 188, 168, "#65788f")
    seal_cx, seal_cy = 129, 157
    for yy in range(seal_cy - 7, seal_cy + 8):
        for xx in range(seal_cx - 7, seal_cx + 8):
            dx = xx - seal_cx; dy = yy - seal_cy; dist = (dx * dx + dy * dy) ** 0.5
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

    lantern_post(d, 40, 118, 150); lantern_post(d, 258, 116, 132); lantern_post(d, 312, 116, 132)
    barrel(d, 56, 139, 16, 14); barrel(d, 78, 143, 16, 14)
    rect(d, 96, 142, 15, 14, WOOD_SH); rect(d, 97, 143, 13, 12, WOOD)
    rect(d, 97, 147, 13, 1, WOOD_SH); rect(d, 97, 150, 13, 1, WOOD_SH); rect(d, 97, 143, 2, 12, WOOD_HL)
    px(d, 96, 142, COPPER_HL); px(d, 110, 142, COPPER_HL); px(d, 96, 155, COPPER_HL); px(d, 110, 155, COPPER_HL)

    # River ripples and warm reflections.
    ripple_palette = ["#d08a86", "#a86c78", "#735b73", "#69c8c2", "#357b78", "#ffb84d", "#d98a2e", "#ffe6a8"]
    for y in range(147, 179, 2):
        for x in range(190 + ((y + 3) % 7) * 2, 320, 17):
            if rng.random() < 0.72:
                col = ripple_palette[(x // 7 + y) % len(ripple_palette)]
                ln = 3 + (x % 4)
                rect(d, min(x, 319), y, min(ln, 320 - x), 1, col)
    # Reflection streaks under wheel, bridge lanterns and sunset.
    for ry in range(147, 156, 2):
        rect(d, 194 + (ry % 3), ry, 28, 1, "#d08a86" if ry < 152 else "#a86c78")
        px(d, 196 + ry % 5, ry, "#ffe6a8"); px(d, 214 + ry % 4, ry, "#735b73")
    for ry in range(151, 173, 3):
        px(d, 257 + (ry % 2), ry, "#ffb84d"); px(d, 259 + (ry % 3), ry + 1, "#ffe6a8"); px(d, 256, ry + 2, "#d98a2e")
        px(d, 311 + (ry % 2), ry, "#ffb84d"); px(d, 313 + (ry % 3), ry + 1, "#ffe6a8"); px(d, 310, ry + 2, "#d98a2e")
        px(d, 203 + (ry % 4), ry, "#69c8c2"); px(d, 205 + (ry % 3), ry + 1, "#357b78"); px(d, 200 + (ry % 2), ry + 2, "#ffe6a8")
    for ry in range(156, 170, 2):
        px(d, 284 + (ry % 4), ry, "#ffb84d"); px(d, 286 + (ry % 3), ry + 1, "#ffe6a8"); px(d, 282 + (ry % 5), ry, "#d98a2e")
    px(d, 270, 146, "#ffe6a8"); px(d, 282, 148, "#d08a86"); px(d, 296, 152, "#735b73"); px(d, 312, 150, "#ffb84d")

    # Moored punt boat with a bow lantern.
    rect(d, 264, 160, 32, 2, WOOD_HL); rect(d, 266, 162, 28, 2, WOOD); rect(d, 268, 164, 24, 1, WOOD_SH)
    px(d, 262, 160, WOOD_SH); px(d, 263, 161, WOOD_SH); px(d, 294, 160, WOOD_HL); px(d, 295, 161, WOOD_HL)
    rect(d, 264, 159, 32, 1, COPPER_SH); px(d, 264, 159, COPPER_HL); px(d, 295, 159, COPPER_HL)
    rect(d, 270, 159, 20, 1, "#241710"); px(d, 273, 160, WOOD_HL); px(d, 288, 160, WOOD_HL)
    rect(d, 270, 150, 2, 10, WOOD_SH); rect(d, 270, 150, 1, 10, WOOD_HL)
    rect(d, 269, 150, 5, 1, COPPER_SH); rect(d, 269, 151, 1, 4, COPPER_SH); rect(d, 273, 151, 1, 4, COPPER_SH)
    rect(d, 270, 151, 3, 4, AMBER); rect(d, 271, 151, 1, 2, AMBER_HL); px(d, 271, 150, "#fff7d4")
    px(d, 271, 155, GOLD_HL); rect(d, 269, 155, 5, 1, COPPER); px(d, 271, 156, COPPER_HL)
    px(d, 271, 157, WOOD); px(d, 271, 158, WOOD_SH); px(d, 272, 159, "#fff7d4")
    px(d, 268, 166, "#69c8c2"); px(d, 274, 168, "#357b78"); px(d, 280, 169, "#ffe6a8"); px(d, 288, 167, "#d98a2e"); px(d, 292, 168, "#735b73")

    # Reeds and cattails along the river edge.
    for rx_, ry_, hgt in [(188, 176, 7), (189, 177, 5), (186, 175, 6), (187, 176, 8)]:
        for k in range(hgt):
            px(d, rx_, ry_ - k, GREEN_HL if k % 2 else GREEN)
        px(d, rx_, ry_ - hgt, "#8c6a3a"); px(d, rx_ + 1, ry_ - hgt + 1, "#6b4a26")
    px(d, 191, 178, GREEN); px(d, 192, 177, GREEN_HL); px(d, 193, 178, GREEN_SH)
    px(d, 184, 169, AMBER_HL); px(d, 184, 170, GREEN); px(d, 186, 171, ROSE_HL); px(d, 186, 172, GREEN)
    px(d, 196, 172, "#69c8c2"); px(d, 197, 173, GREEN)

    # Grass flowers, mushrooms and fae lights on the bank.
    for gx, gy in [(16, 160), (30, 172), (84, 176), (112, 176), (144, 170), (176, 176)]:
        rect(d, gx, gy, 1, 3, GREEN_HL); px(d, gx + 1, gy + 1, GREEN_HL); px(d, gx - 1, gy + 2, GREEN_SH)
    px(d, 22, 170, AMBER_HL); px(d, 22, 171, GREEN); px(d, 142, 166, ROSE_HL); px(d, 142, 167, GREEN)
    px(d, 178, 170, ARCANE_HL); px(d, 178, 171, GREEN)
    px(d, 12, 168, ARCANE_HL); px(d, 13, 168, ARCANE_SH); px(d, 12, 169, "#d9c7a3"); px(d, 13, 169, "#d9c7a3")
    px(d, 170, 172, AMBER_HL); px(d, 171, 172, AMBER_SH); px(d, 170, 173, "#d9c7a3")

    def fae(x, y, color, hl, dim):
        px(d, x, y, hl); px(d, x + 1, y, hl); px(d, x, y + 1, color); px(d, x + 1, y + 1, color)
        px(d, x - 1, y, dim); px(d, x + 2, y, dim); px(d, x, y - 1, dim); px(d, x, y + 2, dim); px(d, x + 2, y + 2, dim)
    fae(52, 90, AMBER, AMBER_HL, AMBER_SH); fae(150, 70, ROSE, ROSE_HL, ROSE_SH)
    fae(220, 96, ARCANE, ARCANE_HL, ARCANE_SH); fae(284, 116, AMBER, AMBER_HL, AMBER_SH)
    fae(32, 98, ARCANE, ARCANE_HL, ARCANE_SH); fae(120, 122, ROSE, ROSE_HL, ROSE_SH)
    fae(188, 144, ARCANE, ARCANE_HL, ARCANE_SH)

    specs = [
        (68, 94, 28, 26, AMBER_RGB, 40), (156, 94, 28, 26, AMBER_RGB, 40),
        (112, 148, 36, 10, AMBER_RGB, 48), (117, 102, 26, 42, AMBER_RGB, 20),
        (96, 86, 66, 14, AMBER_RGB, 18),
        (36, 120, 16, 18, AMBER_RGB, 38), (254, 118, 16, 14, AMBER_RGB, 34), (308, 118, 16, 14, AMBER_RGB, 34),
        (265, 146, 16, 12, AMBER_RGB, 34), (264, 162, 32, 16, AMBER_RGB, 14),
        (200, 122, 18, 18, AMBER_RGB, 18), (190, 148, 32, 10, ARCANE_RGB, 26),
        (120, 37, 16, 12, GOLD_RGB, 30),
        (48, 86, 10, 10, AMBER_RGB, 18), (146, 66, 10, 10, ROSE_RGB, 18),
        (216, 92, 10, 10, ARCANE_RGB, 18), (280, 112, 10, 10, AMBER_RGB, 18),
        (28, 94, 10, 10, ARCANE_RGB, 16), (116, 118, 10, 10, ROSE_RGB, 16), (184, 140, 10, 10, ARCANE_RGB, 16),
        (190, 146, 130, 34, AMBER_RGB, 5),
        (24, 8, 26, 24, MOON_RGB, 10), (160, 8, 26, 36, AMBER_RGB, 10),
    ]
    return finish(img, specs)

def scene_e():
    """Option E — Celestial Observatory Tavern."""
    rng = random.Random(505)
    img = Image.new("RGBA", (W, H), (0, 0, 0, 255)); d = ImageDraw.Draw(img)
    at = sky_bands(d, "#060c1c", "#181c44", "#3d2f66", 104, "#7a5ca8")

    def aurora(x0, x1, yb, amp, period, phase, thick, color, alpha):
        col = rgb(color)
        for x in range(x0, x1, 2):
            y = int(round(yb + amp * math.sin((x - x0) * 2 * math.pi / period + phase)))
            for k in range(thick):
                yy = y + k
                if 0 <= yy < 104:
                    rect(d, x, yy, 2, 1, blend(at(yy), col, alpha * (1 - 0.4 * k / thick)))
    aurora(12, 190, 28, 6.0, 96.0, 0.2, 4, "#69c8c2", 0.34)
    aurora(96, 316, 42, 7.0, 118.0, 1.1, 4, "#8c67cf", 0.36)
    aurora(160, 304, 22, 5.0, 78.0, 2.2, 3, "#d97992", 0.28)
    cons = [(72, 22), (78, 15), (88, 11), (98, 16), (106, 22)]
    for (x1, y1), (x2, y2) in zip(cons, cons[1:]):
        line_px(d, x1, y1, x2, y2, "#5b7eaa")
    line_px(d, 72, 22, 84, 26, "#4e6c96"); line_px(d, 106, 22, 100, 27, "#4e6c96")
    px(d, 84, 26, "#8fa1c7"); px(d, 100, 27, "#8fa1c7")
    for cx_, cy_ in cons:
        px(d, cx_, cy_, "#fff7d4"); px(d, cx_ - 1, cy_, "#bfcbe6"); px(d, cx_ + 1, cy_, "#bfcbe6")
        px(d, cx_, cy_ - 1, "#bfcbe6"); px(d, cx_, cy_ + 1, "#bfcbe6")
    px(d, 88, 11, "#ffe6a8")
    add_moon(d, 272, 16, 10, 5, -2, at)
    add_stars(d, rng, 64, 80, (272, 16, 10))
    hills(d, [(0, 104), (14, 98), (28, 88), (40, 78), (52, 94), (68, 80), (82, 92),
              (98, 74), (114, 88), (132, 80), (148, 96), (164, 84), (182, 94),
              (200, 72), (216, 88), (234, 82), (250, 94), (266, 76), (282, 84),
              (300, 78), (314, 88), (320, 92)], "#1a1f45", snow=True)
    hills(d, [(0, 118), (24, 112), (44, 120), (68, 114), (92, 122), (120, 116),
              (150, 124), (176, 118), (204, 122), (230, 116), (252, 120),
              (276, 114), (300, 120), (320, 116)], "#151738")
    hills(d, [(0, 132), (30, 126), (60, 130), (90, 126), (120, 132), (150, 128),
              (180, 132), (210, 126), (240, 132), (270, 126), (300, 132), (320, 128)], "#10132f")
    cloud_cols = [(120, "#4c4276"), (125, "#6a5c92"), (130, "#8b7cb4"), (135, "#b8a8d0")]
    for cy_, c in cloud_cols:
        rect(d, 0, cy_, W, 5, c)
        for cx_ in range((cy_ % 5) * 4, W, 13):
            rect(d, cx_ + 2, cy_ - 1, 9, 2, "#cbbce0" if cy_ >= 130 else "#7d6ba4")
            px(d, cx_ + 1, cy_ + 1, "#fff7d4" if cy_ >= 130 else "#a996c9")
            px(d, cx_ + 10, cy_ + 2, "#4c4276")
    for cx_, cy_ in [(18, 122), (44, 128), (78, 124), (112, 132), (150, 126), (188, 130), (224, 124), (252, 132), (290, 126), (312, 130)]:
        circle(d, cx_, cy_, 3, "#6a5c92"); circle(d, cx_ - 1, cy_ - 1, 2, "#b8a8d0"); px(d, cx_ + 2, cy_ + 1, "#fff7d4")

    grass_ground(d, rng, color="#1d2a36", hi="#34556a", sh="#111c26")
    px(d, 0, 148, "#34556a"); px(d, 319, 148, "#34556a")
    for rx_, ry_ in [(10, 152), (28, 160), (64, 156), (92, 170), (250, 164), (286, 156), (310, 160)]:
        rect(d, rx_, ry_, 7, 3, "#2b3548"); rect(d, rx_ + 1, ry_, 5, 1, "#566478"); px(d, rx_ + 2, ry_ + 2, "#3f7355")

    # Flanking plaster wings with slate roofs and copper stars.
    for wx_, wy_, ww_, wh_ in [(86, 100, 32, 46), (176, 100, 60, 46)]:
        rect(d, wx_, wy_, ww_, wh_, PLASTER); rect(d, wx_, wy_, ww_, 2, BEAM); rect(d, wx_, wy_ + wh_ - 1, ww_, 1, BEAM)
        rect(d, wx_, wy_, 3, wh_, BEAM); rect(d, wx_ + ww_ - 3, wy_, 3, wh_, BEAM)
        rect(d, wx_ + 1, wy_ + 2, 1, wh_ - 3, BEAM_HL)
        rect(d, wx_ + 4, wy_ + 4, ww_ - 8, wh_ - 8, PLASTER); rect(d, wx_ + 4, wy_ + 4, ww_ - 8, 2, PLASTER_HL)
        rect(d, wx_, wy_ + 14, ww_, 2, COPPER); rect(d, wx_, wy_ + 14, ww_, 1, COPPER_HL)
        for yy in range(wy_ + 8, wy_ + wh_ - 8, 7):
            for xx in range(wx_ + 6, wx_ + ww_ - 8, 9):
                px(d, xx + rng.randrange(0, 4), yy + rng.randrange(0, 3), PLASTER_SH)
                if rng.random() < 0.25: px(d, xx + 2, yy + 1, PLASTER_HL)
        rect(d, wx_, wy_ + wh_ - 8, ww_, 8, "#35435a"); rect(d, wx_ + 2, wy_ + wh_ - 8, ww_ - 4, 6, STONE)
        for xx in range(wx_ + 5, wx_ + ww_ - 5, 11):
            rect(d, xx, wy_ + wh_ - 7, 8, 1, "#566478"); px(d, xx + 1, wy_ + wh_ - 5, "#2b3548")
        px(d, wx_ + 3, wy_ + wh_ - 5, "#3f7355"); px(d, wx_, wy_ + wh_ - 8, COPPER_HL); px(d, wx_ + ww_ - 1, wy_ + wh_ - 8, COPPER_HL)
    for apex_x, base_l, base_r, apex_y in [(101, 84, 118, 86), (206, 174, 238, 86)]:
        d.polygon([(base_l, 100), (apex_x, apex_y), (base_r, 100)], fill=rgb("#2f4159"))
        for y in range(apex_y, 100):
            t = (y - apex_y) / (100 - apex_y)
            left = int(apex_x - (apex_x - base_l) * t); right = int(apex_x + (base_r - apex_x) * t)
            if y % 4 == 0: rect(d, left, y, right - left + 1, 1, "#172239")
            elif y % 4 == 1: rect(d, left, y, right - left + 1, 1, "#4d618a")
        d.line([(apex_x, apex_y), (base_l, 100)], fill=rgb("#101725"), width=2); d.line([(apex_x, apex_y), (base_r, 100)], fill=rgb("#101725"), width=2)
        rect(d, base_l, 99, base_r - base_l + 1, 1, COPPER); rect(d, base_l, 98, base_r - base_l + 1, 1, COPPER_SH)
        px(d, base_l, 99, GOLD_HL); px(d, base_r, 99, GOLD_HL); px(d, apex_x, 99, GOLD_HL)
        rect(d, apex_x - 1, apex_y - 3, 2, 3, COPPER_SH); px(d, apex_x, apex_y - 3, COPPER_HL); px(d, apex_x, apex_y - 5, "#fff7d4")
        for dy_ in (-2, -1, 1, 2): px(d, apex_x, apex_y - 5 + dy_, GOLD_HL if abs(dy_) == 2 else GOLD)
        for dx_ in (-3, -2, -1, 1, 2, 3): px(d, apex_x + dx_, apex_y - 5, GOLD_HL if abs(dx_) == 2 else GOLD)
        px(d, apex_x, apex_y - 7, AMBER_SH); px(d, apex_x, apex_y - 3, AMBER_SH)

    # Stone observatory tower and its copper dome.
    rect(d, 120, 68, 52, 79, STONE_SH); rect(d, 122, 70, 48, 77, STONE)
    rect(d, 120, 68, 4, 79, COPPER_SH); rect(d, 169, 68, 4, 79, COPPER_SH)
    rect(d, 120, 68, 1, 79, COPPER_HL); rect(d, 171, 68, 1, 79, COPPER_HL); px(d, 120, 68, GOLD_HL); px(d, 171, 68, GOLD_HL)
    rect(d, 120, 68, 52, 2, COPPER); rect(d, 121, 68, 50, 1, COPPER_HL)
    rect(d, 122, 70, 4, 76, STONE_HL); rect(d, 166, 70, 4, 76, "#35435a")
    for yy in range(76, 144, 7):
        rect(d, 124, yy, 44, 1, "#2b3548")
        for xx in range(126 + (yy % 2) * 5, 166, 15):
            px(d, xx, yy + 1, STONE_HL if ((xx + yy) % 3 == 0) else "#46566e")
            px(d, xx + 3, yy + 3, "#2b3548")
    rect(d, 122, 140, 48, 4, "#2b3548"); px(d, 125, 143, "#3f7355"); px(d, 126, 143, "#5b8f6e")
    px(d, 168, 142, "#3f7355"); px(d, 169, 141, "#5b8f6e")
    rect(d, 122, 72, 3, 68, STONE_HL); rect(d, 165, 72, 3, 68, "#35435a")
    px(d, 122, 108, COPPER_HL); px(d, 169, 108, COPPER_HL); px(d, 122, 136, COPPER_HL); px(d, 169, 136, COPPER_HL)

    dome_cx, dome_base, dome_rx, dome_ry = 146, 66, 30, 26
    for yy in range(40, 66):
        t = (66 - yy) / float(dome_ry)
        if t > 1.0: continue
        half = int(round(dome_rx * math.sqrt(max(0.0, 1.0 - t * t))))
        if half <= 0:
            px(d, dome_cx, yy, COPPER_HL); continue
        xl = dome_cx - half; xr = dome_cx + half
        row_c = COPPER_HL if yy % 4 == 1 else (COPPER if yy % 4 == 2 else COPPER_SH)
        rect(d, xl, yy, xr - xl + 1, 1, row_c)
        px(d, xl, yy, "#172239"); px(d, xr, yy, "#172239")
        if yy % 4 == 1:
            rect(d, xl + 2, yy, max(1, (xr - xl) // 3), 1, COPPER_HL)
        for rib_x in (130, 138, 146, 154, 162):
            if xl <= rib_x <= xr:
                px(d, rib_x, yy, COPPER_SH if yy % 2 else "#74451c")
                px(d, rib_x + 1, yy, COPPER_HL if yy % 3 == 0 else COPPER)
    # Copper dome base band and finial star.
    rect(d, 116, 66, 60, 2, COPPER); rect(d, 117, 66, 58, 1, COPPER_HL); rect(d, 116, 67, 60, 1, COPPER_SH)
    px(d, 116, 66, GOLD_HL); px(d, 175, 66, GOLD_HL); px(d, 146, 66, GOLD_HL)
    rect(d, 145, 36, 2, 4, COPPER_SH); px(d, 146, 36, COPPER_HL)
    px(d, 146, 31, "#fff7d4")
    for dy_ in (-3, -2, -1, 1, 2, 3): px(d, 146, 31 + dy_, GOLD_HL if abs(dy_) == 2 else GOLD)
    for dx_ in (-4, -3, -2, -1, 1, 2, 3, 4): px(d, 146 + dx_, 31, GOLD_HL if abs(dx_) == 2 else GOLD)
    for dx_, dy_ in [(-2, -2), (2, -2), (-2, 2), (2, 2)]: px(d, 146 + dx_, 31 + dy_, GOLD_SH)
    px(d, 146, 27, AMBER_SH); px(d, 146, 35, AMBER_SH)

    # Copper telescope protruding from the dome toward the sky.
    for k in range(0, 32, 2):
        xx = 173 + k; yy = 54 - int(round(k * 0.38))
        rect(d, xx, yy, 2, 2, COPPER); px(d, xx, yy, COPPER_HL); px(d, xx + 1, yy + 1, COPPER_SH)
        if k % 8 == 4:
            rect(d, xx, yy - 1, 2, 1, COPPER_HL); px(d, xx + 1, yy - 1, "#74451c")
    rect(d, 172, 48, 5, 3, COPPER_SH); rect(d, 173, 48, 3, 2, COPPER); px(d, 172, 48, COPPER_HL); px(d, 176, 49, COPPER_HL)
    px(d, 174, 56, COPPER_HL); px(d, 178, 50, COPPER_HL)
    circle(d, 204, 39, 3, "#172239"); circle(d, 204, 39, 2, ARCANE_HL); circle(d, 204, 39, 1, "#fff7d4")
    px(d, 204, 36, ARCANE); px(d, 207, 39, ARCANE_HL); px(d, 204, 42, ARCANE_HL); px(d, 201, 39, ARCANE_HL)
    px(d, 205, 38, VIOLET_HL); px(d, 203, 41, VIOLET_HL); px(d, 204, 42, ARCANE_HL); px(d, 204, 42, ARCANE_HL)

    def celestial_window(wx, wy, ww, hh, arcane=False):
        rect(d, wx, wy, ww, hh, COPPER_SH); rect(d, wx + 1, wy, ww - 2, 1, COPPER_HL)
        px(d, wx, wy, COPPER_HL); px(d, wx + ww - 1, wy, GOLD_HL)
        rect(d, wx, wy, 2, hh, COPPER); rect(d, wx + ww - 2, wy, 2, hh, "#74451c")
        iw = ww - 4; ih = hh - 4; ix = wx + 2; iy = wy + 2
        if arcane:
            rect(d, ix, iy, iw, ih, "#141a33"); rect(d, ix, iy, iw, 2, "#22305a")
            px(d, ix + 1, iy + 2, ARCANE_HL); px(d, ix + 3, iy + 5, "#fff7d4"); px(d, ix + 1, iy + 8, VIOLET_HL)
            px(d, ix + 2, iy + 4, ARCANE); px(d, ix + 3, iy + 7, ARCANE_HL)
            px(d, ix + 2, iy + 1, "#bfcbe6"); px(d, ix + 1, iy + 1, "#8fa1c7")
            if iw >= 8:
                px(d, ix + iw - 2, iy + 3, "#fff7d4"); px(d, ix + iw - 1, iy + 6, ARCANE_HL); px(d, ix + iw - 3, iy + 8, VIOLET)
                px(d, ix + iw - 2, iy + 4, "#bfcbe6")
        else:
            rect(d, ix, iy, iw, ih, AMBER); rect(d, ix, iy, iw, 2, AMBER_HL)
            if iw >= 6:
                rect(d, ix + 1, iy + 2, min(4, iw - 2), 3, AMBER_HL); rect(d, ix + 1, iy + 7, min(3, iw - 2), 2, "#fff1c0")
            px(d, ix + 2, iy + 3, "#fff7d4"); px(d, ix + min(4, iw - 2), iy + 4, "#fff7d4")
            px(d, ix + 1, iy + 8, ARCANE_HL); px(d, ix + min(5, iw - 2), iy + 8, ROSE_HL)
        # Copper tracery bars.
        bx = wx + (ww // 2) - (1 if ww >= 12 else 0)
        rect(d, bx, iy, 2 if ww >= 12 else 1, ih, COPPER_SH)
        hy = iy + ih // 2
        rect(d, ix, hy, iw, 2 if ih >= 14 else 1, COPPER_SH)
        px(d, bx, hy, COPPER_HL); px(d, bx + 1, hy, GOLD_HL)
        px(d, wx, wy + hh // 2, COPPER_HL); px(d, wx + ww - 1, wy + hh // 2, GOLD_HL)
        rect(d, wx - 1, wy + hh, ww + 2, 1, COPPER_SH); rect(d, wx, wy + hh, ww, 1, COPPER)
        px(d, wx - 1, wy + hh, GOLD_HL); px(d, wx + ww, wy + hh, GOLD_HL)

    celestial_window(92, 106, 18, 24, arcane=False)
    celestial_window(188, 106, 24, 24, arcane=False)
    celestial_window(216, 106, 16, 20, arcane=True)
    celestial_window(130, 74, 10, 14, arcane=False)
    celestial_window(156, 74, 10, 14, arcane=True)
    for fx, fy in [(92, 131), (188, 131)]:
        rect(d, fx, fy, 18 if fx == 92 else 24, 3, WOOD_SH)
        rect(d, fx + 1, fy, 16 if fx == 92 else 22, 1, COPPER_HL); rect(d, fx, fy + 2, 18 if fx == 92 else 24, 1, COPPER_SH)
        px(d, fx, fy + 2, COPPER_HL); px(d, fx + (17 if fx == 92 else 23), fy + 2, GOLD_HL)
        for off in ((3, 8, 14) if fx == 92 else (4, 11, 19)):
            px(d, fx + off, fy - 1, ARCANE_HL); px(d, fx + off + 1, fy - 1, ARCANE); px(d, fx + off, fy, GREEN_HL)

    # Sign board mounted across the tower above the doorway.
    rect(d, 114, 89, 60, 2, COPPER_SH); rect(d, 115, 89, 58, 1, COPPER); px(d, 114, 89, GOLD_HL); px(d, 173, 89, GOLD_HL)
    px(d, 120, 88, COPPER_HL); px(d, 168, 88, COPPER_HL); px(d, 120, 88, COPPER_HL)
    sign_board(d, 114, 90, 60, 12, "CASK&CROWN")
    px(d, 122, 102, COPPER_SH); px(d, 168, 102, COPPER_SH)

    # Arched glowing doorway in the tower.
    rect(d, 142, 104, 6, 1, COPPER_SH); rect(d, 140, 105, 10, 1, COPPER_SH)
    rect(d, 138, 106, 14, 1, COPPER_SH); rect(d, 136, 107, 18, 1, COPPER_SH); rect(d, 132, 108, 26, 1, COPPER_SH)
    rect(d, 132, 109, 4, 37, COPPER_SH); rect(d, 154, 109, 4, 37, COPPER_SH); rect(d, 132, 146, 26, 2, COPPER_SH)
    rect(d, 132, 109, 1, 37, COPPER_HL); rect(d, 157, 109, 1, 37, COPPER_HL)
    px(d, 142, 104, COPPER_HL); px(d, 147, 104, COPPER_HL); px(d, 140, 105, COPPER_HL); px(d, 149, 105, COPPER_HL)
    px(d, 138, 106, COPPER_HL); px(d, 151, 106, COPPER_HL); px(d, 136, 107, COPPER_HL); px(d, 153, 107, COPPER_HL)
    px(d, 132, 108, COPPER_HL); px(d, 157, 108, GOLD_HL); px(d, 132, 109, COPPER_HL); px(d, 157, 109, GOLD_HL)
    px(d, 132, 146, COPPER_HL); px(d, 157, 146, COPPER_HL); px(d, 132, 147, COPPER_HL); px(d, 157, 147, COPPER_HL)
    px(d, 136, 146, COPPER_HL); px(d, 153, 146, COPPER_HL)
    rect(d, 141, 106, 8, 1, "#fff2cf"); rect(d, 139, 107, 12, 1, AMBER_HL); rect(d, 136, 108, 18, 1, AMBER_HL)
    rect(d, 136, 109, 18, 37, AMBER); rect(d, 136, 109, 2, 37, AMBER_SH); rect(d, 152, 109, 2, 37, AMBER_SH)
    rect(d, 138, 110, 14, 2, AMBER_HL); rect(d, 138, 114, 5, 5, AMBER_HL); rect(d, 146, 114, 4, 5, AMBER_HL)
    rect(d, 139, 128, 12, 18, "#c9782b"); rect(d, 140, 128, 1, 18, "#e0a050"); rect(d, 141, 131, 4, 6, "#ffe6a8")
    px(d, 138, 111, "#fff7d4"); px(d, 145, 112, "#fff7d4"); px(d, 148, 121, "#fff1c0"); px(d, 142, 140, "#f0b36a")
    px(d, 137, 109, AMBER_SH); px(d, 152, 109, AMBER_SH); px(d, 137, 145, AMBER_SH); px(d, 152, 145, AMBER_SH)

    # Threshold strip, cobble path and arcane star seal.
    rect(d, 132, 148, 26, 2, "#6a3e1c"); rect(d, 133, 148, 24, 1, COPPER_HL)
    px(d, 132, 148, GOLD_HL); px(d, 157, 148, GOLD_HL); px(d, 145, 149, GOLD_SH)
    cobble_path(d, [(150, 8, 128, 164), (158, 10, 116, 176), (168, 12, 104, 188)])
    px(d, 128, 150, ARCANE_HL); px(d, 164, 150, "#65788f")
    px(d, 116, 158, "#65788f"); px(d, 176, 158, ARCANE_HL)
    px(d, 104, 168, "#65788f"); px(d, 188, 168, "#65788f")
    seal_cx, seal_cy = 145, 157
    for yy in range(seal_cy - 8, seal_cy + 9):
        for xx in range(seal_cx - 8, seal_cx + 9):
            dx = xx - seal_cx; dy = yy - seal_cy; dist = (dx * dx + dy * dy) ** 0.5
            if 4.0 <= dist <= 6.0:
                px(d, xx, yy, ARCANE_HL if dist < 5.0 else ARCANE)
            elif dist <= 2.2:
                px(d, xx, yy, GOLD_HL)
    px(d, seal_cx - 4, seal_cy, GOLD); px(d, seal_cx + 4, seal_cy, GOLD)
    px(d, seal_cx, seal_cy - 4, GOLD); px(d, seal_cx, seal_cy + 4, GOLD)
    px(d, seal_cx - 3, seal_cy - 3, VIOLET_HL); px(d, seal_cx + 3, seal_cy - 3, VIOLET_HL)
    px(d, seal_cx - 3, seal_cy + 3, VIOLET_HL); px(d, seal_cx + 3, seal_cy + 3, VIOLET_HL)
    px(d, seal_cx - 2, seal_cy - 2, "#fff7d4"); px(d, seal_cx + 2, seal_cy + 2, "#fff7d4")
    px(d, seal_cx - 2, seal_cy + 2, GOLD_HL); px(d, seal_cx + 2, seal_cy - 2, GOLD_HL)
    px(d, seal_cx, seal_cy, "#fff7d4")

    lantern_post(d, 44, 118, 150); lantern_post(d, 300, 118, 150)
    barrel(d, 58, 139, 16, 14); barrel(d, 78, 143, 16, 14)
    rect(d, 236, 141, 15, 14, WOOD_SH); rect(d, 237, 142, 13, 12, WOOD)
    rect(d, 237, 146, 13, 1, WOOD_SH); rect(d, 237, 149, 13, 1, WOOD_SH); rect(d, 237, 142, 2, 12, WOOD_HL)
    px(d, 236, 141, COPPER_HL); px(d, 250, 141, COPPER_HL); px(d, 236, 154, COPPER_HL); px(d, 250, 154, COPPER_HL)

    # Floating lanterns drifting around the observatory.
    def floating_lantern(x, y, color, hl, dim):
        rect(d, x, y, 5, 5, COPPER_SH); rect(d, x + 1, y + 1, 3, 3, color)
        rect(d, x + 1, y + 1, 3, 1, hl); px(d, x + 2, y + 2, "#fff7d4")
        px(d, x, y, COPPER_HL); px(d, x + 4, y, COPPER_HL); px(d, x, y + 4, COPPER_HL); px(d, x + 4, y + 4, COPPER_HL)
        px(d, x + 2, y - 1, hl); px(d, x + 2, y + 5, dim); px(d, x - 1, y + 2, dim); px(d, x + 5, y + 2, dim)
        px(d, x + 2, y + 6, hl); px(d, x + 2, y + 7, dim)
    floating_lantern(78, 61, AMBER, AMBER_HL, AMBER_SH)
    floating_lantern(232, 67, ARCANE, ARCANE_HL, ARCANE_SH)
    floating_lantern(264, 51, ROSE, ROSE_HL, ROSE_SH)
    floating_lantern(44, 73, VIOLET, VIOLET_HL, VIOLET_SH)

    def crystal_shard(x, base_y, color, hl, dark, height):
        tip_y = base_y - height + 1
        px(d, x, tip_y, hl); px(d, x, tip_y + 1, hl); px(d, x, tip_y + 2, color); px(d, x + 1, tip_y + 2, color)
        px(d, x, tip_y + 3, color); px(d, x + 1, tip_y + 3, dark); px(d, x, tip_y + 4, hl if height >= 6 else color)
        px(d, x + 1, tip_y + 4, dark); px(d, x, tip_y + 5, color); px(d, x + 1, tip_y + 5, dark)
        px(d, x, tip_y + 6, color); px(d, x + 1, tip_y + 6, dark); px(d, x, base_y, dark); px(d, x + 1, base_y, dark)
    crystal_shard(28, 164, ARCANE, ARCANE_HL, ARCANE_SH, 8); crystal_shard(33, 164, VIOLET, VIOLET_HL, VIOLET_SH, 6)
    crystal_shard(37, 164, ARCANE, ARCANE_HL, ARCANE_SH, 5)
    px(d, 29, 154, "#fff7d4"); px(d, 35, 157, VIOLET_HL); px(d, 39, 158, ARCANE_SH)
    crystal_shard(264, 164, VIOLET, VIOLET_HL, VIOLET_SH, 8); crystal_shard(269, 164, ARCANE, ARCANE_HL, ARCANE_SH, 6)
    crystal_shard(274, 164, ROSE, ROSE_HL, ROSE_SH, 5)
    px(d, 265, 154, "#fff7d4"); px(d, 271, 157, ARCANE_HL); px(d, 276, 158, ROSE_SH)

    def mushroom(mx, my, cap, cap_hl):
        rect(d, mx, my, 4, 2, cap); px(d, mx + 1, my, cap_hl); px(d, mx + 2, my, cap_hl)
        px(d, mx + 1, my + 1, cap_hl); px(d, mx + 3, my + 1, cap_hl)
        rect(d, mx + 1, my + 2, 2, 3, "#d9c7a3"); px(d, mx + 2, my + 3, "#b7a586")
        px(d, mx + 1, my - 1, cap_hl); px(d, mx - 1, my + 1, cap_hl); px(d, mx + 4, my + 1, cap)
    mushroom(16, 169, ARCANE, ARCANE_HL); mushroom(22, 171, VIOLET, VIOLET_HL)
    mushroom(288, 174, AMBER, AMBER_HL); mushroom(296, 169, ARCANE, ARCANE_HL)
    mushroom(112, 174, ROSE, ROSE_HL); mushroom(196, 176, AMBER, AMBER_HL)

    for gx, gy in [(18, 158), (40, 176), (94, 176), (230, 176), (282, 176), (312, 158)]:
        rect(d, gx, gy, 1, 3, GREEN_HL); px(d, gx + 1, gy + 1, GREEN_HL); px(d, gx - 1, gy + 2, GREEN_SH)
    px(d, 26, 170, AMBER_HL); px(d, 26, 171, GREEN); px(d, 246, 162, ROSE_HL); px(d, 246, 163, GREEN)
    px(d, 308, 162, ARCANE_HL); px(d, 308, 163, GREEN)

    def fae(x, y, color, hl, dim):
        px(d, x, y, hl); px(d, x + 1, y, hl); px(d, x, y + 1, color); px(d, x + 1, y + 1, color)
        px(d, x - 1, y, dim); px(d, x + 2, y, dim); px(d, x, y - 1, dim); px(d, x, y + 2, dim); px(d, x + 2, y + 2, dim)
    fae(56, 58, ARCANE, ARCANE_HL, ARCANE_SH); fae(110, 50, AMBER, AMBER_HL, AMBER_SH)
    fae(198, 58, ARCANE, ARCANE_HL, ARCANE_SH); fae(244, 88, ROSE, ROSE_HL, ROSE_SH)
    fae(36, 88, AMBER, AMBER_HL, AMBER_SH); fae(282, 88, ARCANE, ARCANE_HL, ARCANE_SH)
    fae(116, 132, AMBER, AMBER_HL, AMBER_SH); fae(196, 132, ARCANE, ARCANE_HL, ARCANE_SH)

    specs = [
        (88, 102, 26, 30, AMBER_RGB, 40), (184, 102, 32, 30, AMBER_RGB, 40),
        (212, 102, 24, 26, ARCANE_RGB, 20), (126, 70, 20, 20, AMBER_RGB, 38),
        (152, 70, 20, 20, ARCANE_RGB, 20),
        (128, 148, 36, 10, AMBER_RGB, 48), (132, 104, 26, 42, AMBER_RGB, 20),
        (110, 88, 66, 14, AMBER_RGB, 18),
        (198, 35, 14, 12, ARCANE_RGB, 36), (112, 38, 68, 32, VIOLET_RGB, 12),
        (142, 27, 12, 12, GOLD_RGB, 30), (97, 76, 10, 10, GOLD_RGB, 24), (202, 76, 10, 10, GOLD_RGB, 24),
        (74, 57, 12, 12, AMBER_RGB, 26), (228, 63, 12, 12, ARCANE_RGB, 24),
        (260, 47, 12, 12, ROSE_RGB, 18), (40, 69, 12, 12, VIOLET_RGB, 18),
        (40, 120, 16, 18, AMBER_RGB, 38), (296, 120, 16, 18, AMBER_RGB, 38),
        (24, 150, 18, 16, ARCANE_RGB, 26), (33, 153, 6, 8, VIOLET_RGB, 16),
        (260, 150, 18, 16, VIOLET_RGB, 18), (269, 153, 8, 8, ARCANE_RGB, 16),
        (138, 152, 16, 8, ARCANE_RGB, 22),
        (16, 165, 12, 10, ARCANE_RGB, 20), (288, 170, 12, 12, AMBER_RGB, 18),
        (52, 54, 10, 10, ARCANE_RGB, 16), (106, 46, 10, 10, AMBER_RGB, 16),
        (194, 54, 10, 10, ARCANE_RGB, 16), (240, 84, 10, 10, ROSE_RGB, 16),
        (32, 84, 10, 10, AMBER_RGB, 16), (278, 84, 10, 10, ARCANE_RGB, 16),
        (112, 128, 10, 10, AMBER_RGB, 16), (192, 128, 10, 10, ARCANE_RGB, 16),
        (262, 6, 26, 24, MOON_RGB, 10),
    ]
    return finish(img, specs)

def main():
    builders = [
        ("A", "Storybook Gabled Cottage", scene_a),
        ("B", "Regal Stone Guildhall Keep", scene_b),
        ("C", "Oakheart Treehouse Tavern", scene_c),
        ("D", "River Mill Tavern", scene_d),
        ("E", "Celestial Observatory Tavern", scene_e),
    ]
    for key, name, fn in builders:
        img = fn()
        path = OUT / f"tavern-{key.lower()}.png"
        img.save(path)
        print(f"{key} {name} -> {path} {img.size}")


if __name__ == "__main__":
    main()
