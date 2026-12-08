#!/usr/bin/env python3
"""Draw the 1200x630 share card (social.png) from tools/facts.json.

    python3 tools/social-card.py [out.png]

Needs Pillow. Uses the site's own Inter (fonts/InterVariable.woff2) and a
monospace font from MONO_FONT or a common system path. Run it again whenever
a number in facts.json changes, and copy the result to the org profile's
profile/assets/agentheos-card.png too.
"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FACTS = json.load(open(os.path.join(ROOT, "tools", "facts.json")))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "social.png")

W, H, K = 1200, 630, 2  # draw at 2x, then downsample for clean edges
BG, SURFACE, LINE = "#0F1115", "#151A21", "#232B35"
TEXT, TEXT2, TEXT3 = "#F7F7F5", "#A9B4BF", "#808C99"
ACCENT, BRAND, OK, WAIT = "#3B97B2", "#173F59", "#5BBF8A", "#D9A55B"

INTER = os.path.join(ROOT, "fonts", "InterVariable.woff2")
MONO_CANDIDATES = [os.environ.get("MONO_FONT", ""),
                   "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
                   "/Library/Fonts/Menlo.ttc", "/System/Library/Fonts/Menlo.ttc",
                   "C:/Windows/Fonts/consola.ttf"]
MONO = next((p for p in MONO_CANDIDATES if p and os.path.exists(p)), None)
if MONO is None:
    sys.exit("social-card: no monospace font found. Set MONO_FONT to a .ttf or .ttc path, "
             "e.g. MONO_FONT=/path/to/DejaVuSansMono.ttf python3 tools/social-card.py")


def inter(size, weight):
    f = ImageFont.truetype(INTER, size * K)
    f.set_variation_by_axes([min(32, max(14, size)), weight])
    return f


def mono(size):
    return ImageFont.truetype(MONO, size * K)


def s(v):
    return v * K


img = Image.new("RGB", (s(W), s(H)), BG)

# glow behind the terminal, like the site's hero
glow = Image.new("RGB", img.size, BG)
gd = ImageDraw.Draw(glow)
gd.ellipse([s(620), s(-160), s(1360), s(520)], fill="#14303F")
img = Image.blend(img, glow.filter(ImageFilter.GaussianBlur(s(110))), 0.9)

# the site's diagonal stripes, faint
stripes = Image.new("L", img.size, 0)
sd = ImageDraw.Draw(stripes)
step, band = s(210), s(90)
for x in range(-s(H), s(W) + s(H), step):
    sd.polygon([(x, s(H)), (x + band, s(H)), (x + band + s(H) * 0.47, 0), (x + s(H) * 0.47, 0)], fill=255)
img.paste("#131A22", mask=stripes.point(lambda v: v * 0.35))

d = ImageDraw.Draw(img)


def rrect(box, r, fill=None, outline=None, width=1):
    d.rounded_rectangle([s(v) for v in box], radius=s(r), fill=fill, outline=outline, width=s(width))


# logo: the header mark (viewBox 18 18 149 64), 80 px wide
mark = [[(18, 82), (55, 18), (68, 18), (31, 82)], [(39, 82), (76, 18), (89, 18), (52, 82)],
        [(60, 82), (97, 18), (110, 18), (73, 82)], [(101, 18), (114, 18), (151, 82), (137, 82)],
        [(112, 45), (145, 45), (152, 57), (105, 57)], [(101, 67), (158, 67), (167, 82), (92, 82)]]
mx, my, ms = 72, 66, 80 / 149
for poly in mark:
    d.polygon([(s(mx + (x - 18) * ms), s(my + (y - 18) * ms)) for x, y in poly], fill=ACCENT)
d.text((s(168), s(83)), "agentheos", font=inter(30, 500), fill=TEXT, anchor="lm")

# headline
d.text((s(70), s(150)), "Run many AI agents.", font=inter(58, 700), fill=TEXT)
d.text((s(70), s(218)), "Merge with", font=inter(58, 700), fill=ACCENT)
d.text((s(70), s(286)), "confidence.", font=inter(58, 700), fill=ACCENT)

sub = inter(22, 400)
d.text((s(72), s(430)), "Own worktrees, one board, review-gated merges.", font=sub, fill=TEXT2)
d.text((s(72), s(464)), "For Claude Code and GitHub Copilot.", font=sub, fill=TEXT2)
d.text((s(72), s(548)), "agentheos.dev", font=mono(20), fill=TEXT3)

# terminal
tx, ty, tw = 664, 120, 472
rrect((tx, ty, tx + tw, ty + 208), 14, fill=SURFACE, outline=LINE)
d.line([s(tx), s(ty + 42), s(tx + tw), s(ty + 42)], fill=LINE, width=s(1))
for i in range(3):
    cx = tx + 22 + i * 18
    d.ellipse([s(cx - 5), s(ty + 16), s(cx + 5), s(ty + 26)], fill="#2B333D")
m = mono(17)
y0, lh = ty + 78, 32
d.text((s(tx + 26), s(y0)), "$", font=m, fill=ACCENT, anchor="ls")
d.text((s(tx + 46), s(y0)), f"{FACTS['cli']} wt merge --ready", font=m, fill=TEXT, anchor="ls")
rows = [("✓ login-fix", "MERGE @4f2a9c1", OK), ("✓ rate-limit", "MERGE @b71e03d", OK), ("· docs-sync", "held: no verdict", WAIT)]
for i, (a, b, c) in enumerate(rows):
    y = y0 + lh * (i + 1)
    d.text((s(tx + 26), s(y)), a, font=m, fill=c, anchor="ls")
    d.text((s(tx + 196), s(y)), b, font=m, fill=c if c == WAIT else TEXT2, anchor="ls")

# two stat tiles
tiles = [(664, "−" + FACTS["passingRunSaving"], OK, ["tokens on a passing", "test run"]),
         (908, str(FACTS["skills"]), ACCENT, ["skills built in,", f"plus {FACTS['agents']} agents"])]
for x, big, col, lines in tiles:
    rrect((x, 436, x + 228, 554), 12, fill=SURFACE, outline=LINE)
    d.text((s(x + 20), s(494)), big, font=inter(42, 650), fill=col, anchor="ls")
    for i, line in enumerate(lines):
        d.text((s(x + 20), s(520 + i * 21)), line, font=inter(16, 400), fill=TEXT2, anchor="ls")

img.resize((W, H), Image.LANCZOS).save(OUT, optimize=True)
print("wrote", OUT)
