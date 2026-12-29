#!/usr/bin/env python3
"""Generate 40x40 pixel-art icons for Cask & Crown cards and controls."""
from __future__ import annotations
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "panel" / "assets" / "icons"
OUT.mkdir(parents=True, exist_ok=True)

INK = "#1a120c"; CREAM = "#f4ead2"; WHITE = "#fff7d4"
AMBER = "#ffb84d"; AMBER_HL = "#ffe6a8"; AMBER_SH = "#d98a2e"
COPPER = "#c98445"; COPPER_HL = "#f0b36a"; COPPER_SH = "#7b4a1f"
WOOD = "#8a5a34"; WOOD_SH = "#51321a"; WOOD_HL = "#b07a48"
GREEN = "#4f8a5a"; GREEN_HL = "#7fb37f"; RED = "#a33a2c"; RED_HL = "#d05a48"
BLUE = "#4a73a4"; PURPLE = "#7a4c9a"; STONE = "#708096"; STONE_HL = "#93a5ba"; STONE_SH = "#3b4b60"
PLASTER = "#e6d8bc"; BEAM = "#2a1c13"; ROOF = "#34465f"

def rgb(h: str) -> tuple[int, int, int]:
    s = h.lstrip("#"); return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16))

def rect(d: ImageDraw.ImageDraw, x: int, y: int, w: int, h: int, c: str) -> None:
    d.rectangle([x, y, x + w - 1, y + h - 1], fill=rgb(c))

def px(d: ImageDraw.ImageDraw, x: int, y: int, c: str) -> None:
    d.point((x, y), fill=rgb(c))

def circle(d: ImageDraw.ImageDraw, cx: int, cy: int, r: int, c: str) -> None:
    for yy in range(cy - r, cy + r + 1):
        for xx in range(cx - r, cx + r + 1):
            if (xx - cx) ** 2 + (yy - cy) ** 2 <= r * r:
                px(d, xx, yy, c)

def tile() -> tuple[Image.Image, ImageDraw.ImageDraw]:
    img = Image.new("RGBA", (40, 40), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    rect(d, 2, 2, 36, 1, COPPER); rect(d, 2, 37, 36, 1, COPPER_SH)
    rect(d, 2, 2, 1, 36, COPPER_HL); rect(d, 37, 2, 1, 36, COPPER_SH)
    rect(d, 3, 3, 34, 34, "#172130")
    rect(d, 4, 4, 32, 32, "#182230")
    rect(d, 4, 4, 1, 32, "#223043"); rect(d, 35, 4, 1, 32, "#101923")
    rect(d, 4, 35, 32, 1, "#101923")
    rect(d, 2, 2, 2, 2, INK); rect(d, 36, 2, 2, 2, INK); rect(d, 2, 36, 2, 2, INK); rect(d, 36, 36, 2, 2, INK)
    px(d, 3, 3, COPPER_HL); px(d, 36, 3, COPPER_HL); px(d, 3, 36, COPPER_HL); px(d, 36, 36, COPPER_HL)
    return img, d

def mug(d, x=12, y=13, w=14, h=16):
    rect(d, x - 1, y, w + 2, 1, INK); rect(d, x - 1, y + h, w + 2, 1, INK)
    rect(d, x, y + 1, w, h - 2, "#e6a33b"); rect(d, x + 2, y + 2, 4, h - 4, AMBER_HL)
    rect(d, x - 2, y - 3, w + 4, 4, CREAM); rect(d, x - 1, y - 4, 3, 1, CREAM); rect(d, x + w - 4, y - 4, 3, 1, CREAM)
    rect(d, x + w, y + 3, 4, 2, COPPER); rect(d, x + w + 3, y + 4, 2, h - 7, COPPER); rect(d, x + w, y + h - 4, 4, 2, COPPER)
    rect(d, x + 1, y + 4, 1, 2, WHITE)

def crown(d, x=10, y=8, w=20, h=11, glow=False):
    rect(d, x, y + h - 3, w, 3, INK); rect(d, x + 1, y + h - 3, w - 2, 2, AMBER)
    rect(d, x, y, 3, h - 3, AMBER); rect(d, x + (w // 2 - 2), y - 2, 4, h - 1, AMBER); rect(d, x + w - 3, y, 3, h - 3, AMBER)
    rect(d, x, y - 1, 3, 1, AMBER_HL); rect(d, x + (w // 2 - 2), y - 3, 4, 1, AMBER_HL); rect(d, x + w - 3, y - 1, 3, 1, AMBER_HL)
    rect(d, x + 4, y + h - 2, 2, 2, RED); rect(d, x + w - 6, y + h - 2, 2, 2, BLUE)
    rect(d, x + 2, y + h - 3, 2, 1, AMBER_HL)
    if glow:
        rect(d, x + 4, y + 1, 2, 2, AMBER_HL); rect(d, x + w - 7, y + 1, 2, 2, AMBER_HL)
        for sx in (4, 35, 9, 31):
            rect(d, sx, 6 if sx < 20 else 8, 2, 2, AMBER_HL); rect(d, sx + 1, 4 if sx < 20 else 6, 1, 2, AMBER_SH)

def barrel(d, x=11, y=12, w=18, h=20):
    rect(d, x, y + 1, w, h - 2, WOOD_SH); rect(d, x + 1, y + 2, w - 2, h - 4, WOOD)
    rect(d, x + 2, y + 2, 4, h - 4, WOOD_HL); rect(d, x, y + 4, w, 2, COPPER); rect(d, x, y + h - 5, w, 2, COPPER)
    rect(d, x + 1, y, w - 2, 1, INK); rect(d, x + 1, y + h - 1, w - 2, 1, INK)
    px(d, x + 3, y + 5, COPPER_HL); px(d, x + w - 4, y + h - 5, COPPER_HL)

def bottle(d, x=15, y=7, w=10, h=25, wine="#31507b", seal=AMBER):
    rect(d, x + 2, y, 6, 2, INK); rect(d, x + 3, y + 1, 4, 7, wine); rect(d, x, y + 8, w, h - 8, INK)
    rect(d, x + 1, y + 9, w - 2, h - 10, wine); rect(d, x + 2, y + 9, 2, h - 12, GREEN_HL)
    rect(d, x + 2, y + 11, w - 4, 5, CREAM); rect(d, x + 2, y + 12, w - 4, 1, INK)
    rect(d, x + 2, y + 18, w - 4, 2, seal); px(d, x + 4, y + 18, CREAM)
    rect(d, x + 2, y, 1, 1, COPPER_HL); rect(d, x + w - 3, y, 1, 1, COPPER_HL)

def flame(d, x=17, y=10, h=18):
    rect(d, x + 3, y + h - 6, 6, 4, RED); rect(d, x + 1, y + h - 9, 3, 5, "#e86a3c"); rect(d, x + 6, y + h - 11, 4, 7, AMBER)
    rect(d, x + 4, y + h - 15, 2, 6, AMBER_HL); rect(d, x + 2, y + h - 14, 1, 4, "#e86a3c")
    px(d, x + 6, y + h - 17, AMBER_HL); px(d, x + 3, y + h - 16, AMBER_SH)
    rect(d, x + 4, y + h - 9, 2, 2, WHITE)

def steam(d, x=17, y=6):
    rect(d, x, y + 3, 3, 3, STONE_HL); rect(d, x + 4, y, 3, 3, STONE); rect(d, x + 8, y + 4, 3, 2, STONE_HL)
    rect(d, x + 2, y + 5, 2, 2, WHITE); rect(d, x + 4, y + 2, 2, 2, STONE_HL); px(d, x + 1, y + 6, STONE)

def coin(d, cx=20, cy=20, r=8):
    circle(d, cx, cy, r + 1, INK); circle(d, cx, cy, r, AMBER)
    rect(d, cx - 4, cy - r + 2, 4, 2, AMBER_HL); rect(d, cx + 2, cy + r - 4, 3, 2, AMBER_SH)
    rect(d, cx, cy - 3, 2, 6, COPPER_SH); rect(d, cx - 1, cy - 1, 3, 2, COPPER_HL)

def icon(name: str, fn) -> None:
    img, d = tile(); fn(d); img.save(OUT / f"{name}.png")

def star(d, cx=20, cy=16, r=7):
    rect(d, cx - 1, cy - r, 2, r * 2 + 1, AMBER_HL)
    rect(d, cx - r, cy - 1, r * 2 + 1, 2, AMBER_HL)
    rect(d, cx - 2, cy - 2, 4, 4, WHITE)
    px(d, cx - 4, cy - 4, AMBER); px(d, cx + 4, cy - 4, AMBER); px(d, cx - 4, cy + 4, AMBER); px(d, cx + 4, cy + 4, AMBER)

def scroll(d, x=9, y=11, w=22, h=18, seal=RED):
    rect(d, x, y, w, h, COPPER_SH); rect(d, x + 2, y + 1, w - 4, h - 2, CREAM)
    rect(d, x + 2, y, 3, 3, COPPER); rect(d, x + w - 5, y, 3, 3, COPPER)
    rect(d, x + 4, y + 4, 10, 1, INK); rect(d, x + 4, y + 8, 12, 1, INK); rect(d, x + 4, y + 12, 8, 1, INK); rect(d, x + 4, y + 16, 11, 1, INK)
    circle(d, x + w - 4, y + h - 4, 4, INK); circle(d, x + w - 4, y + h - 4, 3, seal)

def hourglass(d, x=12, y=8):
    rect(d, x - 1, y, 18, 2, COPPER); rect(d, x - 1, y + 24, 18, 2, COPPER)
    rect(d, x + 3, y + 2, 10, 3, CREAM); rect(d, x + 5, y + 5, 6, 4, CREAM); rect(d, x + 7, y + 9, 2, 6, AMBER)
    rect(d, x + 5, y + 15, 6, 4, CREAM); rect(d, x + 3, y + 19, 10, 3, CREAM)
    rect(d, x + 1, y + 4, 2, 16, WOOD_SH); rect(d, x + 15, y + 4, 2, 16, WOOD_SH)

def halo(d, cx=20, cy=7, w=20):
    rect(d, cx - w // 2, cy, w, 2, AMBER_HL); rect(d, cx - w // 2 + 3, cy + 2, w - 6, 1, AMBER); px(d, cx - w // 2 + 1, cy + 1, WHITE); px(d, cx + w // 2 - 2, cy + 1, WHITE)

def portal(d, cx=20, cy=23, r=10):
    circle(d, cx, cy, r, INK); circle(d, cx, cy, r - 1, PURPLE)
    circle(d, cx, cy, r - 4, INK); circle(d, cx, cy, r - 5, BLUE)
    rect(d, cx - 2, cy - 2, 4, 4, AMBER_HL); px(d, cx - 4, cy - 3, STONE_HL); px(d, cx + 4, cy + 3, STONE_HL)

# facilities
icon("facility-taproom", lambda d: (mug(d, 10, 14, 14, 16), barrel(d, 25, 23, 11, 11)))
icon("facility-tables", lambda d: (rect(d, 7, 21, 26, 3, WOOD), rect(d, 7, 21, 26, 1, WOOD_HL), rect(d, 10, 24, 2, 8, WOOD_SH), rect(d, 31, 24, 2, 8, WOOD_SH), rect(d, 5, 28, 6, 2, WOOD_SH), rect(d, 29, 28, 6, 2, WOOD_SH), mug(d, 12, 16, 8, 8)))
icon("facility-hearth", lambda d: (rect(d, 8, 11, 24, 21, STONE_SH), rect(d, 9, 12, 22, 19, STONE), rect(d, 12, 13, 2, 17, STONE_HL), rect(d, 15, 15, 10, 15, "#120a07"), flame(d, 17, 19, 11), rect(d, 6, 10, 28, 2, COPPER_SH), rect(d, 8, 32, 24, 2, STONE_SH)))
icon("facility-brewery", lambda d: (circle(d, 20, 24, 10, INK), circle(d, 20, 24, 9, COPPER), rect(d, 12, 15, 3, 9, COPPER_HL), rect(d, 9, 14, 22, 2, COPPER), rect(d, 8, 20, 3, 2, COPPER_SH), rect(d, 30, 22, 3, 3, COPPER_SH), rect(d, 17, 17, 4, 3, "#e86a3c"), rect(d, 18, 15, 2, 3, CREAM), rect(d, 14, 25, 3, 5, COPPER_HL)))
icon("facility-cellar", lambda d: (rect(d, 8, 10, 24, 23, WOOD_SH), rect(d, 9, 11, 22, 21, WOOD), rect(d, 9, 20, 22, 2, WOOD_SH), rect(d, 9, 31, 22, 2, WOOD_SH), bottle(d, 11, 9, 9, 14, BLUE), bottle(d, 21, 9, 9, 14, PURPLE), rect(d, 10, 17, 7, 2, CREAM), rect(d, 20, 17, 8, 2, CREAM)))
icon("facility-banquet", lambda d: (rect(d, 5, 15, 30, 2, RED), rect(d, 5, 17, 4, 10, RED_HL), rect(d, 31, 17, 4, 10, RED_HL), rect(d, 12, 17, 4, 8, RED), rect(d, 24, 17, 4, 8, RED), rect(d, 8, 25, 24, 4, WOOD), rect(d, 8, 25, 24, 1, WOOD_HL), circle(d, 16, 25, 4, CREAM), rect(d, 16, 24, 8, 4, "#b56b3a"), rect(d, 20, 24, 3, 2, RED_HL), rect(d, 10, 29, 2, 7, WOOD_SH), rect(d, 28, 29, 2, 7, WOOD_SH)))
icon("facility-lodge", lambda d: (rect(d, 9, 17, 22, 18, PLASTER), rect(d, 9, 17, 2, 18, BEAM), rect(d, 29, 17, 2, 18, BEAM), rect(d, 8, 15, 24, 2, ROOF), rect(d, 13, 10, 14, 5, ROOF), rect(d, 17, 6, 6, 4, ROOF), rect(d, 15, 21, 6, 7, BEAM), rect(d, 17, 23, 4, 5, AMBER), rect(d, 23, 21, 6, 5, AMBER), rect(d, 8, 34, 26, 2, STONE)))
icon("facility-pavilion", lambda d: (rect(d, 5, 18, 30, 2, COPPER), rect(d, 8, 19, 24, 13, CREAM), rect(d, 8, 19, 2, 13, RED), rect(d, 30, 19, 2, 13, RED), rect(d, 15, 19, 2, 13, RED), rect(d, 23, 19, 2, 13, RED), rect(d, 12, 21, 6, 7, AMBER), rect(d, 22, 21, 6, 7, AMBER), rect(d, 14, 12, 12, 6, ROOF), rect(d, 17, 8, 6, 4, ROOF), crown(d, 12, 28, 16, 8)))
icon("facility-gallery", lambda d: (rect(d, 6, 10, 28, 2, AMBER), rect(d, 6, 12, 2, 21, AMBER_SH), rect(d, 32, 12, 2, 21, AMBER_SH), rect(d, 9, 14, 20, 14, RED), rect(d, 11, 16, 6, 8, CREAM), rect(d, 21, 16, 6, 8, CREAM), rect(d, 12, 18, 4, 1, INK), rect(d, 22, 18, 4, 1, INK), crown(d, 12, 29, 16, 7)))
icon("facility-conservatory", lambda d: (rect(d, 6, 15, 28, 18, STONE_SH), rect(d, 7, 16, 26, 16, STONE), rect(d, 12, 17, 4, 15, AMBER_HL), rect(d, 24, 17, 4, 15, AMBER_HL), rect(d, 18, 17, 4, 15, GREEN_HL), rect(d, 10, 11, 20, 5, ROOF), rect(d, 14, 7, 12, 5, ROOF), rect(d, 17, 4, 6, 4, ROOF), rect(d, 8, 31, 24, 2, STONE_SH), circle(d, 20, 21, 4, CREAM)))
icon("facility-menagerie", lambda d: (rect(d, 5, 16, 30, 2, ROOF), rect(d, 8, 17, 3, 16, STONE_HL), rect(d, 29, 17, 3, 16, STONE_HL), rect(d, 14, 17, 3, 16, STONE), rect(d, 23, 17, 3, 16, STONE), rect(d, 11, 20, 6, 8, AMBER), rect(d, 23, 20, 6, 8, AMBER), rect(d, 16, 12, 8, 5, ROOF), crown(d, 12, 29, 16, 7)))
icon("facility-observatory", lambda d: (rect(d, 13, 14, 14, 20, STONE_SH), rect(d, 14, 15, 12, 19, STONE), rect(d, 12, 12, 16, 3, ROOF), rect(d, 17, 6, 6, 6, ROOF), rect(d, 18, 18, 4, 7, AMBER), rect(d, 18, 28, 4, 5, INK), rect(d, 27, 10, 5, 2, COPPER_HL), rect(d, 32, 9, 2, 2, AMBER_HL), star(d, 34, 16, 3)))
icon("facility-sanctum", lambda d: (rect(d, 8, 17, 24, 15, BLUE), rect(d, 9, 18, 22, 13, STONE), rect(d, 12, 19, 5, 10, AMBER), rect(d, 23, 19, 5, 10, AMBER), rect(d, 16, 20, 4, 9, PURPLE), rect(d, 6, 32, 28, 2, STONE_HL), halo(d, 20, 7, 20), crown(d, 14, 9, 12, 5)))
icon("facility-realmhall", lambda d: (rect(d, 5, 12, 30, 2, ROOF), rect(d, 7, 13, 3, 19, STONE_HL), rect(d, 30, 13, 3, 19, STONE_HL), rect(d, 13, 13, 3, 19, STONE), rect(d, 24, 13, 3, 19, STONE), rect(d, 9, 18, 4, 8, AMBER), rect(d, 16, 18, 4, 8, AMBER), rect(d, 26, 18, 4, 8, AMBER), rect(d, 14, 6, 12, 6, ROOF), crown(d, 12, 28, 16, 8)))
icon("facility-chronicle", lambda d: (scroll(d, 8, 9, 24, 23, AMBER), crown(d, 13, 4, 14, 6), rect(d, 8, 34, 24, 2, COPPER)))
icon("facility-infinity", lambda d: (rect(d, 5, 18, 30, 2, COPPER), rect(d, 8, 19, 24, 13, CREAM), rect(d, 8, 19, 2, 13, RED), rect(d, 30, 19, 2, 13, RED), rect(d, 15, 19, 2, 13, RED), rect(d, 23, 19, 2, 13, RED), rect(d, 12, 21, 6, 7, AMBER), rect(d, 22, 21, 6, 7, AMBER), rect(d, 14, 12, 12, 6, ROOF), rect(d, 17, 8, 6, 4, ROOF), circle(d, 16, 29, 3, AMBER_HL), circle(d, 24, 29, 3, AMBER_HL), rect(d, 14, 29, 3, 2, AMBER), rect(d, 23, 29, 3, 2, AMBER)))
icon("facility-cosmic", lambda d: (circle(d, 20, 21, 9, INK), circle(d, 20, 21, 8, PURPLE), rect(d, 14, 19, 12, 4, BLUE), rect(d, 17, 17, 6, 8, AMBER_HL), star(d, 20, 10, 5), rect(d, 8, 27, 24, 4, WOOD), rect(d, 8, 27, 24, 1, WOOD_HL), circle(d, 13, 28, 2, CREAM), circle(d, 27, 28, 2, CREAM)))
icon("facility-quantum", lambda d: (barrel(d, 5, 18, 13, 17), bottle(d, 21, 9, 10, 23, PURPLE, AMBER), rect(d, 23, 18, 5, 2, CREAM), rect(d, 8, 8, 5, 2, AMBER_HL), rect(d, 27, 6, 4, 2, AMBER_HL), px(d, 17, 12, WHITE), px(d, 31, 22, WHITE)))
icon("facility-multiverse", lambda d: (portal(d, 10, 22, 7), portal(d, 30, 22, 7), rect(d, 15, 18, 10, 10, PURPLE), rect(d, 16, 19, 8, 8, BLUE), rect(d, 18, 20, 4, 4, AMBER_HL), rect(d, 5, 32, 30, 2, COPPER)))
icon("facility-existence", lambda d: (crown(d, 8, 7, 24, 12, glow=True), rect(d, 12, 20, 16, 14, CREAM), rect(d, 14, 22, 4, 8, AMBER), rect(d, 22, 22, 4, 8, AMBER), rect(d, 17, 26, 6, 4, RED), rect(d, 7, 35, 26, 2, COPPER)))
icon("facility-beyond", lambda d: (hourglass(d, 10, 8), barrel(d, 24, 22, 12, 12), star(d, 30, 11, 4)))
icon("facility-singularity", lambda d: (circle(d, 20, 22, 11, INK), circle(d, 20, 22, 9, PURPLE), circle(d, 20, 22, 6, INK), circle(d, 20, 22, 3, BLUE), rect(d, 17, 19, 6, 6, AMBER_HL), rect(d, 6, 16, 4, 2, STONE_HL), rect(d, 30, 16, 4, 2, STONE_HL), rect(d, 5, 33, 30, 2, COPPER)))
icon("facility-eternalhall", lambda d: (rect(d, 6, 12, 28, 2, ROOF), rect(d, 8, 13, 24, 18, CREAM), rect(d, 8, 13, 2, 18, RED), rect(d, 30, 13, 2, 18, RED), rect(d, 15, 13, 2, 18, RED), rect(d, 23, 13, 2, 18, RED), rect(d, 12, 16, 6, 7, AMBER), rect(d, 22, 16, 6, 7, AMBER), rect(d, 14, 6, 12, 6, ROOF), halo(d, 20, 3, 22), crown(d, 12, 26, 16, 8)))
# staff
icon("staff-tapster", lambda d: (rect(d, 15, 7, 10, 4, "#5a3b22"), rect(d, 16, 11, 8, 4, "#d9a56f"), px(d, 17, 12, INK), px(d, 22, 12, INK), rect(d, 12, 15, 16, 12, CREAM), rect(d, 13, 15, 3, 12, WHITE), rect(d, 12, 19, 16, 2, COPPER_SH), rect(d, 28, 17, 5, 2, "#d9a56f"), mug(d, 27, 18, 7, 8)))
icon("staff-cook", lambda d: (rect(d, 13, 6, 14, 8, WHITE), rect(d, 9, 9, 8, 5, WHITE), rect(d, 23, 9, 8, 5, WHITE), rect(d, 14, 14, 12, 2, INK), rect(d, 16, 18, 8, 4, "#d9a56f"), rect(d, 13, 21, 14, 10, CREAM), rect(d, 13, 23, 2, 8, WHITE), rect(d, 12, 24, 16, 2, COPPER_SH), circle(d, 28, 30, 4, COPPER), rect(d, 31, 27, 2, 4, COPPER), rect(d, 24, 28, 3, 2, "#e86a3c")))
icon("staff-minstrel", lambda d: (circle(d, 19, 26, 7, WOOD_SH), circle(d, 19, 26, 6, WOOD), rect(d, 18, 18, 3, 3, INK), rect(d, 23, 13, 3, 13, WOOD_SH), rect(d, 24, 14, 1, 11, CREAM), rect(d, 17, 26, 4, 2, CREAM), px(d, 25, 8, AMBER), rect(d, 27, 8, 3, 2, AMBER), rect(d, 30, 10, 1, 3, AMBER), rect(d, 27, 10, 2, 3, AMBER)))
icon("staff-steward", lambda d: (rect(d, 8, 8, 20, 24, INK), rect(d, 9, 9, 18, 22, BLUE), rect(d, 11, 9, 10, 20, CREAM), rect(d, 12, 11, 7, 1, INK), rect(d, 12, 13, 5, 1, INK), rect(d, 12, 16, 8, 1, INK), rect(d, 12, 18, 6, 1, INK), rect(d, 28, 13, 4, 4, COPPER), circle(d, 31, 20, 5, INK), circle(d, 31, 20, 4, AMBER), rect(d, 30, 18, 2, 4, COPPER_SH)))
icon("staff-ambassador", lambda d: (rect(d, 13, 7, 14, 3, "#5a3b22"), rect(d, 14, 10, 12, 4, "#d9a56f"), px(d, 16, 12, INK), px(d, 23, 12, INK), rect(d, 10, 14, 20, 13, BLUE), rect(d, 11, 14, 4, 13, STONE_HL), rect(d, 10, 18, 20, 2, COPPER), scroll(d, 27, 16, 9, 12, AMBER)))
icon("staff-brewmaster", lambda d: (rect(d, 14, 7, 12, 4, WOOD_HL), rect(d, 15, 11, 10, 4, "#d9a56f"), px(d, 17, 12, INK), px(d, 22, 12, INK), rect(d, 11, 15, 18, 12, GREEN), rect(d, 12, 15, 3, 12, GREEN_HL), rect(d, 11, 19, 18, 2, COPPER_SH), barrel(d, 27, 20, 10, 11)))
icon("staff-orchestrator", lambda d: (rect(d, 14, 7, 12, 4, PURPLE), rect(d, 15, 11, 10, 4, "#d9a56f"), px(d, 17, 12, INK), px(d, 22, 12, INK), rect(d, 10, 15, 20, 12, RED), rect(d, 11, 15, 3, 12, RED_HL), rect(d, 10, 19, 20, 2, COPPER), scroll(d, 26, 17, 10, 13, AMBER)))
icon("staff-archsteward", lambda d: (rect(d, 14, 6, 12, 4, WOOD_SH), rect(d, 15, 10, 10, 4, "#d9a56f"), px(d, 17, 11, INK), px(d, 22, 11, INK), rect(d, 9, 14, 22, 13, BLUE), rect(d, 10, 14, 4, 13, STONE_HL), rect(d, 9, 18, 22, 2, COPPER), rect(d, 28, 17, 5, 2, COPPER), circle(d, 31, 24, 4, INK), circle(d, 31, 24, 3, AMBER), rect(d, 16, 22, 7, 1, CREAM)))
icon("staff-cosmichost", lambda d: (rect(d, 15, 9, 10, 4, "#d9a56f"), px(d, 17, 10, INK), px(d, 22, 10, INK), rect(d, 11, 13, 18, 13, PURPLE), rect(d, 12, 13, 3, 13, PURPLE), rect(d, 11, 17, 18, 2, COPPER), halo(d, 20, 6, 18), star(d, 31, 20, 4)))
icon("staff-legendkeeper", lambda d: (rect(d, 14, 8, 12, 3, WOOD_SH), rect(d, 15, 11, 10, 4, "#d9a56f"), px(d, 17, 12, INK), px(d, 22, 12, INK), rect(d, 9, 15, 22, 13, GREEN), rect(d, 10, 15, 3, 13, GREEN_HL), rect(d, 9, 19, 22, 2, COPPER), scroll(d, 27, 18, 9, 12, RED), crown(d, 15, 4, 12, 5)))
icon("staff-eternalsteward", lambda d: (rect(d, 14, 8, 12, 3, WOOD_SH), rect(d, 15, 11, 10, 4, "#d9a56f"), px(d, 17, 12, INK), px(d, 22, 12, INK), rect(d, 9, 15, 22, 13, CREAM), rect(d, 10, 15, 3, 13, WHITE), rect(d, 9, 19, 22, 2, COPPER), hourglass(d, 26, 18), halo(d, 20, 4, 16)))
icon("staff-transcendent", lambda d: (rect(d, 15, 9, 10, 4, "#d9a56f"), px(d, 17, 10, INK), px(d, 22, 10, INK), rect(d, 10, 13, 20, 13, PURPLE), rect(d, 11, 13, 3, 13, PURPLE), rect(d, 10, 17, 20, 2, COPPER), halo(d, 20, 5, 22), crown(d, 13, 9, 14, 5), star(d, 31, 22, 4)))
# menu
icon("menu-ale", lambda d: mug(d, 12, 13, 14, 17))
icon("menu-mead", lambda d: (rect(d, 12, 13, 14, 18, "#e6a33b"), rect(d, 14, 15, 4, 12, AMBER_HL), rect(d, 10, 11, 18, 3, INK), rect(d, 11, 12, 16, 2, WOOD), rect(d, 12, 10, 3, 1, WOOD_HL), rect(d, 27, 17, 5, 2, COPPER), rect(d, 31, 18, 2, 6, COPPER), rect(d, 27, 25, 5, 2, COPPER), rect(d, 16, 22, 5, 4, "#f7d76a"), px(d, 18, 23, INK), rect(d, 19, 25, 2, 2, "#f7d76a")))
icon("menu-stew", lambda d: (rect(d, 9, 23, 22, 3, INK), rect(d, 10, 24, 20, 2, WOOD), rect(d, 8, 26, 24, 5, WOOD_SH), rect(d, 10, 27, 20, 3, WOOD), rect(d, 9, 29, 2, 2, WOOD_HL), rect(d, 12, 21, 16, 3, "#7b5a3a"), rect(d, 14, 20, 2, 2, GREEN), rect(d, 22, 20, 2, 2, AMBER_SH), steam(d, 16, 9)))
icon("menu-mulled", lambda d: (rect(d, 10, 18, 18, 2, INK), rect(d, 11, 19, 16, 1, CREAM), rect(d, 12, 20, 14, 4, "#7a4c9a"), rect(d, 11, 24, 16, 5, WOOD_SH), rect(d, 12, 25, 14, 3, WOOD), rect(d, 11, 29, 2, 2, WOOD_HL), rect(d, 29, 20, 5, 2, COPPER), rect(d, 32, 21, 2, 7, COPPER), rect(d, 20, 9, 3, 2, "#b56b3a"), rect(d, 22, 7, 2, 5, "#8a5a34"), rect(d, 15, 13, 2, 2, "#e86a3c"), steam(d, 17, 12)))
icon("menu-feast", lambda d: (circle(d, 20, 27, 10, INK), circle(d, 20, 27, 9, CREAM), circle(d, 20, 27, 7, STONE_HL), rect(d, 14, 24, 12, 6, "#9a5630"), rect(d, 16, 23, 4, 2, RED_HL), rect(d, 22, 23, 3, 2, "#b56b3a"), rect(d, 13, 29, 3, 3, GREEN), rect(d, 24, 30, 3, 2, GREEN_HL), rect(d, 8, 31, 24, 2, WOOD)))
icon("menu-pastries", lambda d: (circle(d, 20, 25, 11, INK), circle(d, 20, 25, 10, "#d9903c"), circle(d, 20, 25, 8, "#f0c070"), rect(d, 17, 20, 4, 4, "#b56b3a"), rect(d, 23, 24, 3, 3, RED_HL), rect(d, 14, 28, 3, 2, CREAM), rect(d, 17, 12, 3, 2, STONE), rect(d, 21, 10, 3, 2, STONE_HL), rect(d, 9, 25, 2, 4, "#d9903c"), rect(d, 29, 25, 2, 4, "#d9903c")))
icon("menu-wine", lambda d: (bottle(d, 12, 7, 10, 24, PURPLE, RED), circle(d, 28, 21, 7, INK), circle(d, 28, 21, 6, CREAM), rect(d, 22, 22, 12, 2, CREAM), rect(d, 23, 23, 9, 4, PURPLE), rect(d, 29, 13, 2, 5, CREAM), rect(d, 30, 17, 1, 6, CREAM)))
icon("menu-banquet", lambda d: (crown(d, 10, 7, 20, 10), circle(d, 20, 31, 9, INK), circle(d, 20, 31, 8, CREAM), rect(d, 12, 27, 16, 4, "#d9903c"), rect(d, 14, 26, 5, 2, RED_HL), rect(d, 21, 26, 5, 2, "#b56b3a"), rect(d, 16, 23, 3, 3, GREEN)))
icon("menu-vintage", lambda d: (barrel(d, 6, 15, 13, 18), bottle(d, 21, 8, 11, 25, "#31507b", RED), rect(d, 23, 24, 7, 3, CREAM), rect(d, 25, 23, 2, 2, AMBER_HL), rect(d, 29, 23, 2, 2, AMBER_HL)))
icon("menu-gilded", lambda d: (mug(d, 12, 14, 15, 16), rect(d, 9, 11, 21, 2, AMBER), rect(d, 11, 12, 4, 1, AMBER_HL), rect(d, 25, 12, 5, 1, AMBER_HL), rect(d, 10, 30, 22, 2, AMBER_SH)))
icon("menu-ambrosia", lambda d: (bottle(d, 15, 7, 10, 25, "#f0c070", AMBER), rect(d, 17, 17, 6, 4, CREAM), rect(d, 18, 21, 4, 1, INK), circle(d, 31, 18, 5, INK), circle(d, 31, 18, 4, AMBER_HL), rect(d, 27, 17, 8, 1, CREAM)))
icon("menu-elixir", lambda d: (hourglass(d, 12, 8), bottle(d, 27, 10, 7, 18, PURPLE, RED), rect(d, 19, 30, 12, 2, WOOD_SH)))
icon("menu-stellar", lambda d: (bottle(d, 14, 7, 11, 25, BLUE, AMBER), star(d, 33, 18, 5), rect(d, 16, 19, 5, 3, CREAM), rect(d, 17, 22, 3, 1, INK)))
icon("menu-cosmic", lambda d: (circle(d, 20, 26, 10, INK), circle(d, 20, 26, 9, STONE_HL), rect(d, 14, 25, 12, 5, PURPLE), rect(d, 16, 23, 4, 2, AMBER_HL), rect(d, 22, 23, 4, 2, BLUE), star(d, 20, 12, 5)))
icon("menu-timeless", lambda d: (hourglass(d, 12, 8), circle(d, 31, 18, 6, INK), circle(d, 31, 18, 5, CREAM), rect(d, 29, 16, 4, 4, AMBER_HL)))
icon("menu-existential", lambda d: (circle(d, 20, 28, 10, INK), circle(d, 20, 28, 9, CREAM), rect(d, 12, 27, 16, 5, PURPLE), rect(d, 14, 26, 5, 2, AMBER_HL), rect(d, 21, 26, 5, 2, RED), crown(d, 12, 5, 16, 7)))
icon("menu-eternal", lambda d: (mug(d, 13, 14, 14, 15), rect(d, 9, 10, 22, 2, CREAM), rect(d, 14, 7, 4, 3, AMBER_HL), rect(d, 8, 31, 24, 2, COPPER), halo(d, 20, 3, 24)))
icon("menu-infinite", lambda d: (rect(d, 5, 18, 30, 2, WOOD), rect(d, 8, 19, 2, 14, WOOD_SH), rect(d, 30, 19, 2, 14, WOOD_SH), circle(d, 14, 24, 4, INK), circle(d, 14, 24, 3, CREAM), rect(d, 13, 24, 2, 4, PURPLE), circle(d, 26, 24, 4, INK), circle(d, 26, 24, 3, CREAM), rect(d, 25, 24, 2, 4, AMBER)))
icon("menu-absolute", lambda d: (bottle(d, 13, 9, 12, 23, PURPLE, RED), crown(d, 15, 4, 12, 5), rect(d, 17, 19, 4, 4, CREAM), rect(d, 18, 23, 2, 1, INK), rect(d, 7, 32, 26, 2, COPPER)))
# fame
icon("fame-sign", lambda d: (rect(d, 7, 8, 2, 5, INK), rect(d, 31, 8, 2, 5, INK), rect(d, 5, 12, 30, 16, COPPER_SH), rect(d, 7, 13, 26, 13, COPPER), rect(d, 9, 15, 22, 9, CREAM), rect(d, 13, 17, 3, 1, AMBER), rect(d, 18, 15, 4, 4, AMBER), rect(d, 25, 17, 3, 1, AMBER), rect(d, 14, 19, 10, 2, COPPER_SH)))
icon("fame-gossip", lambda d: (rect(d, 6, 10, 17, 12, CREAM), rect(d, 6, 10, 2, 2, INK), rect(d, 8, 10, 3, 2, CREAM), rect(d, 8, 22, 4, 3, CREAM), rect(d, 12, 24, 2, 1, CREAM), rect(d, 22, 22, 13, 11, BLUE), rect(d, 25, 24, 2, 2, CREAM), rect(d, 30, 24, 2, 2, CREAM), rect(d, 31, 33, 3, 2, BLUE)))
icon("fame-ballads", lambda d: (circle(d, 13, 27, 8, INK), circle(d, 13, 27, 7, WOOD), rect(d, 12, 18, 3, 4, INK), rect(d, 18, 12, 3, 15, WOOD_SH), rect(d, 19, 13, 1, 13, CREAM), rect(d, 11, 27, 4, 2, CREAM), px(d, 22, 9, AMBER), rect(d, 25, 9, 3, 2, AMBER), rect(d, 28, 11, 1, 3, AMBER), rect(d, 25, 11, 2, 3, AMBER), px(d, 33, 22, AMBER)))
icon("fame-road", lambda d: (rect(d, 19, 11, 3, 22, WOOD_SH), rect(d, 20, 12, 1, 21, WOOD), rect(d, 10, 13, 17, 5, CREAM), rect(d, 5, 14, 8, 3, CREAM), rect(d, 12, 15, 5, 1, INK), rect(d, 6, 33, 2, 4, WOOD_SH), rect(d, 29, 33, 2, 4, WOOD_SH), rect(d, 15, 29, 6, 2, STONE), rect(d, 24, 27, 8, 2, STONE_HL)))
icon("fame-festival", lambda d: (rect(d, 5, 10, 30, 2, RED), rect(d, 8, 12, 6, 3, AMBER), rect(d, 16, 12, 6, 3, GREEN), rect(d, 24, 12, 6, 3, BLUE), rect(d, 8, 12, 2, 5, AMBER_HL), rect(d, 16, 12, 2, 5, GREEN_HL), rect(d, 24, 12, 2, 5, BLUE), rect(d, 16, 17, 4, 3, COPPER_SH), rect(d, 17, 19, 3, 5, AMBER), rect(d, 18, 20, 1, 2, AMBER_HL), rect(d, 9, 20, 1, 12, WOOD_SH), rect(d, 30, 20, 1, 12, WOOD_SH), rect(d, 13, 28, 12, 2, RED), rect(d, 18, 30, 2, 4, WOOD_SH)))
icon("fame-charter", lambda d: (rect(d, 8, 9, 22, 25, COPPER_SH), rect(d, 10, 10, 20, 22, CREAM), rect(d, 12, 14, 10, 1, INK), rect(d, 12, 18, 12, 1, INK), rect(d, 12, 22, 8, 1, INK), rect(d, 12, 26, 9, 1, INK), circle(d, 29, 28, 7, INK), circle(d, 29, 28, 6, RED), rect(d, 27, 26, 4, 4, RED_HL), rect(d, 28, 29, 2, 2, AMBER_HL)))
icon("fame-legend", lambda d: (rect(d, 6, 8, 2, 5, INK), rect(d, 32, 8, 2, 5, INK), rect(d, 5, 12, 30, 16, COPPER_SH), rect(d, 7, 13, 26, 13, CREAM), crown(d, 13, 14, 14, 8), rect(d, 9, 25, 22, 2, AMBER), halo(d, 20, 5, 20)))
icon("fame-chronicle", lambda d: (scroll(d, 8, 9, 24, 23, AMBER), rect(d, 10, 16, 10, 1, INK), rect(d, 10, 21, 8, 1, INK), rect(d, 28, 10, 2, 5, INK), rect(d, 31, 7, 5, 8, BLUE)))
icon("fame-myth", lambda d: (scroll(d, 9, 12, 22, 18, RED), star(d, 20, 11, 6), rect(d, 11, 21, 9, 1, INK), rect(d, 11, 25, 7, 1, INK)))
icon("fame-cosmicrenown", lambda d: (rect(d, 5, 15, 30, 2, PURPLE), rect(d, 8, 16, 6, 9, BLUE), rect(d, 18, 16, 6, 9, PURPLE), rect(d, 28, 16, 6, 9, BLUE), rect(d, 10, 18, 2, 5, AMBER_HL), rect(d, 20, 18, 2, 5, AMBER_HL), rect(d, 30, 18, 2, 5, AMBER_HL), star(d, 20, 7, 6), rect(d, 10, 32, 2, 4, WOOD_SH), rect(d, 29, 32, 2, 4, WOOD_SH)))
icon("fame-eternalfame", lambda d: (rect(d, 5, 11, 30, 2, AMBER), rect(d, 8, 12, 2, 20, WOOD_SH), rect(d, 30, 12, 2, 20, WOOD_SH), hourglass(d, 12, 14), halo(d, 20, 6, 24), crown(d, 14, 24, 12, 5)))
icon("fame-existrenown", lambda d: (circle(d, 20, 20, 12, INK), circle(d, 20, 20, 11, BLUE), rect(d, 10, 15, 8, 8, GREEN_HL), rect(d, 23, 14, 7, 8, AMBER), rect(d, 17, 24, 8, 5, PURPLE), rect(d, 16, 10, 8, 2, CREAM), rect(d, 7, 32, 26, 2, COPPER)))
icon("fame-transcend", lambda d: (portal(d, 20, 22, 10), halo(d, 20, 4, 24), crown(d, 14, 9, 12, 5), rect(d, 7, 34, 26, 2, COPPER)))
# perks
icon("perk-eternal", lambda d: (crown(d, 8, 8, 22, 12, glow=True), mug(d, 14, 24, 10, 10)))
icon("perk-memory", lambda d: (rect(d, 13, 6, 14, 2, COPPER_SH), rect(d, 12, 8, 2, 24, WOOD_SH), rect(d, 26, 8, 2, 24, WOOD_SH), rect(d, 15, 8, 10, 24, "#120a07"), rect(d, 16, 9, 8, 3, CREAM), rect(d, 17, 13, 2, 4, AMBER), rect(d, 21, 18, 4, 2, AMBER), rect(d, 18, 21, 3, 3, AMBER_HL), rect(d, 16, 27, 8, 3, AMBER_SH), rect(d, 13, 32, 12, 2, WOOD), rect(d, 17, 12, 3, 1, CREAM), rect(d, 22, 29, 3, 2, AMBER)))
icon("perk-casks", lambda d: (barrel(d, 5, 19, 14, 14), barrel(d, 22, 18, 14, 14), barrel(d, 12, 8, 16, 11), rect(d, 14, 10, 2, 7, WOOD_HL)))
icon("perk-golden", lambda d: (circle(d, 20, 18, 9, INK), circle(d, 20, 18, 8, AMBER_HL), rect(d, 17, 15, 4, 3, AMBER), rect(d, 17, 15, 2, 1, WHITE), rect(d, 6, 16, 2, 3, AMBER_HL), rect(d, 31, 16, 2, 3, AMBER_HL), rect(d, 18, 5, 3, 2, AMBER_HL), rect(d, 12, 8, 2, 2, AMBER_HL), rect(d, 25, 8, 2, 2, AMBER_HL), rect(d, 9, 26, 2, 2, AMBER_HL), rect(d, 28, 26, 2, 2, AMBER_HL), mug(d, 16, 25, 8, 8)))
icon("perk-renown", lambda d: (crown(d, 10, 7, 20, 10, glow=True), rect(d, 7, 20, 3, 8, GREEN_HL), rect(d, 11, 18, 3, 10, GREEN_HL), rect(d, 26, 18, 3, 10, GREEN_HL), rect(d, 30, 20, 3, 8, GREEN_HL), rect(d, 16, 21, 8, 6, CREAM), rect(d, 17, 22, 6, 1, INK), rect(d, 17, 24, 5, 1, INK), rect(d, 17, 26, 3, 1, INK)))
icon("perk-cellar", lambda d: (barrel(d, 5, 16, 12, 16), bottle(d, 20, 9, 10, 23, PURPLE, RED), crown(d, 14, 5, 12, 6)))
icon("perk-legacy", lambda d: (circle(d, 20, 20, 11, INK), circle(d, 20, 20, 10, AMBER_HL), circle(d, 20, 20, 7, AMBER), crown(d, 13, 15, 14, 9), rect(d, 4, 19, 3, 3, AMBER_HL), rect(d, 33, 19, 3, 3, AMBER_HL), rect(d, 17, 3, 6, 3, AMBER_HL), rect(d, 8, 8, 3, 3, AMBER), rect(d, 29, 8, 3, 3, AMBER), rect(d, 8, 29, 3, 3, AMBER), rect(d, 29, 29, 3, 3, AMBER), mug(d, 14, 27, 10, 8)))
# actions
icon("tap", lambda d: (mug(d, 12, 13, 14, 17), rect(d, 7, 7, 2, 2, AMBER_HL), rect(d, 10, 5, 2, 2, AMBER_HL)))
icon("daily", lambda d: (circle(d, 20, 16, 6, AMBER_HL), rect(d, 20, 6, 2, 4, AMBER), rect(d, 7, 13, 2, 4, AMBER), rect(d, 31, 13, 2, 4, AMBER), rect(d, 10, 7, 2, 2, AMBER_HL), rect(d, 28, 7, 2, 2, AMBER_HL), rect(d, 5, 22, 30, 2, AMBER), mug(d, 15, 25, 10, 10)))
icon("event", lambda d: (rect(d, 19, 11, 3, 19, WOOD_SH), rect(d, 20, 12, 1, 18, WOOD), rect(d, 7, 12, 18, 10, CREAM), rect(d, 7, 12, 1, 10, COPPER), rect(d, 8, 14, 8, 1, INK), rect(d, 8, 17, 10, 1, INK), rect(d, 8, 20, 6, 1, INK), rect(d, 27, 12, 6, 2, COPPER), rect(d, 29, 10, 2, 4, COPPER), rect(d, 31, 14, 2, 2, AMBER_HL)))
icon("prestige", lambda d: (crown(d, 8, 8, 24, 13, glow=True), rect(d, 12, 25, 16, 2, CREAM), rect(d, 17, 27, 6, 2, COPPER_SH), rect(d, 8, 33, 24, 2, COPPER)))
icon("rank", lambda d: (crown(d, 10, 7, 20, 10), rect(d, 6, 21, 3, 9, GREEN_HL), rect(d, 10, 19, 3, 12, GREEN_HL), rect(d, 27, 19, 3, 12, GREEN_HL), rect(d, 31, 21, 3, 9, GREEN_HL), rect(d, 15, 27, 10, 4, CREAM), rect(d, 17, 28, 6, 1, INK)))
print("icons generated")
