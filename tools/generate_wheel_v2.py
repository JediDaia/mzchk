#!/usr/bin/env python3
"""v2 brand wheel — match the craft of the official brand.ai graphic.

Outputs (in this folder):
  wheel-v2-light.png   2000×2000  white page, black centre, Marketing wedge
  wheel-v2-dark.png    2000×2000  black page, white centre, inverted wedge
  wheel-v2-crop.png    2000×1250  16:10 crop of the dark wheel
  wheel-v2-hero.png    1440×900   визитка first screen
  wheel-v2-compare.png side-by-side with the official graphic
"""
from __future__ import annotations

import json
import math
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
FONT = ROOT.parent / "fonts" / "InterTight-Variable.ttf"
OFFICIAL = ROOT.parent / "ref" / "brandai-official-wheel.png"
DATA = json.loads((ROOT / "wheel-data.json").read_text(encoding="utf-8"))

SLICE = 360.0 / 81.0
START = 1.11
RADII = DATA["meta"]["radii"]  # center, dept, sub, outer
SALES_START = START + (9 + 25 + 14) * SLICE
EMERGING_START = START

# Shorter RU forms so ring-3 stays legible at 50% zoom
RU_SHORT = {
    # Only shorten labels that overflow the ring-3 band at the readable size.
    # Cyrillic is wider than Latin; em=0.62 is used in fit_size.
    "Внутренние коммуникации": "Внутр. коммуникации",
    "Цифровая инфраструктура": "Инфраструктура",
    "Диджитал": "Диджитал",
}


def ru(s: str) -> str:
    return RU_SHORT.get(s, s)


def should_flip(theta: float) -> bool:
    t = theta % 360.0
    return t >= SALES_START or t < EMERGING_START


def flatten():
    depts = DATA["departments"]
    i = 0
    for dept in depts:
        d0 = i
        for fn in dept["functions"]:
            f0 = i
            n = len(fn["touchpoints"])
            fn["_i0"] = f0
            fn["_n"] = n
            i += n
        dept["_i0"] = d0
        dept["_n"] = i - d0
    assert i == 81, i
    return depts


def sector_path(cx, cy, r0, r1, a0, a1, close_outer=True) -> str:
    def pt(r, a):
        rad = math.radians(a)
        return cx + r * math.sin(rad), cy - r * math.cos(rad)

    x0, y0 = pt(r0, a0)
    x1, y1 = pt(r1, a0)
    x2, y2 = pt(r1, a1)
    x3, y3 = pt(r0, a1)
    large = 1 if (a1 - a0) % 360 > 180 else 0
    if close_outer:
        return (
            f"M {x0:.3f},{y0:.3f} L {x1:.3f},{y1:.3f} "
            f"A {r1:.3f},{r1:.3f} 0 {large} 1 {x2:.3f},{y2:.3f} "
            f"L {x3:.3f},{y3:.3f} "
            f"A {r0:.3f},{r0:.3f} 0 {large} 0 {x0:.3f},{y0:.3f} Z"
        )
    # open outer: two radials + inner arc only (used if we ever stroke it)
    return (
        f"M {x0:.3f},{y0:.3f} L {x1:.3f},{y1:.3f} "
        f"M {x3:.3f},{y3:.3f} L {x2:.3f},{y2:.3f} "
        f"M {x3:.3f},{y3:.3f} "
        f"A {r0:.3f},{r0:.3f} 0 {large} 0 {x0:.3f},{y0:.3f}"
    )


def polar(cx, cy, r, a):
    rad = math.radians(a)
    return cx + r * math.sin(rad), cy - r * math.cos(rad)


def xml(s: str) -> str:
    return (
        s.replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace('"', "&quot;")
    )


def label(cx, cy, r, theta, text, size, weight, fill, tracking=0.0):
    flip = should_flip(theta)
    x, y = polar(cx, cy, r, theta)
    rot = theta - 90.0
    if flip:
        rot += 180.0
    ls = f' letter-spacing="{tracking}"' if tracking else ""
    return (
        f'<text x="{x:.3f}" y="{y:.3f}" text-anchor="middle" '
        f'dominant-baseline="middle" fill="{fill}" font-size="{size:.2f}" '
        f'font-weight="{weight}" transform="rotate({rot:.3f} {x:.3f} {y:.3f})" '
        f'font-family="Inter Tight, Inter, Helvetica Neue, Arial, sans-serif"{ls}>'
        f"{xml(text)}</text>"
    )


def fit_size(text, max_px, base, min_size, em=0.62):
    est = max(1, len(text)) * base * em
    if est <= max_px:
        return base
    return max(min_size, base * (max_px / est))


# Palette
LIGHT = {
    "name": "light",
    "bg": "#FFFFFF",
    "centre": "#000000",
    "centre_text": "#FFFFFF",
    "centre_sub": "#D0D0D0",
    "fill_rest": "#FFFFFF",
    "mkt_r1": "#E2E1DE",
    "mkt_r2": "#C6C3BE",
    "mkt_r3": "#8B877E",
    "line": "#CFCFCF",
    "line_strong": "#C8C8C8",
    "text": "#111111",
    "text_on_mkt3": "#111111",
    "stroke_w": 1.2,
}
DARK = {
    "name": "dark",
    "bg": "#000000",
    "centre": "#FFFFFF",
    "centre_text": "#000000",
    "centre_sub": "#5A5A5A",
    "fill_rest": "#000000",
    "mkt_r1": "#1A1A1A",
    "mkt_r2": "#262626",
    "mkt_r3": "#333333",
    "line": "#333333",
    "line_strong": "#3A3A3A",
    "text": "#FFFFFF",
    "text_on_mkt3": "#FFFFFF",
    "stroke_w": 1.2,
}


def build_svg(theme: dict, size: int = 2000) -> str:
    depts = flatten()
    margin = 48
    R = (size / 2) - margin
    cx = cy = size / 2
    r_c = RADII["center"] * R
    r_d = RADII["dept"] * R
    r_s = RADII["sub"] * R
    r_o = RADII["outer"] * R
    sw = theme["stroke_w"]
    line = theme["line"]

    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" '
        f'viewBox="0 0 {size} {size}">',
        f"""<defs>
  <style>
    @font-face {{
      font-family: "Inter Tight";
      src: url("{FONT.as_uri()}") format("truetype");
      font-weight: 100 900;
      font-style: normal;
    }}
    text {{
      font-family: "Inter Tight", Inter, "Helvetica Neue", Arial, sans-serif;
    }}
  </style>
</defs>""",
        f'<rect width="{size}" height="{size}" fill="{theme["bg"]}"/>',
    ]

    def is_mkt(dept):
        return dept["id"] == "marketing"

    # --- fills: Marketing wedge in three tonal steps; rest is page color ---
    for dept in depts:
        mkt = is_mkt(dept)
        # ring 3
        fill3 = theme["mkt_r3"] if mkt else theme["fill_rest"]
        for fn in dept["functions"]:
            for k, _tp in enumerate(fn["touchpoints"]):
                a0 = START + (fn["_i0"] + k) * SLICE
                a1 = a0 + SLICE
                d = sector_path(cx, cy, r_s, r_o, a0, a1, close_outer=True)
                # even for open rim we FILL with an outer arc so the wedge has a shape;
                # the *stroke* of the outer arc is omitted later.
                parts.append(f'<path d="{d}" fill="{fill3}" stroke="none"/>')
        # ring 2
        fill2 = theme["mkt_r2"] if mkt else theme["fill_rest"]
        for fn in dept["functions"]:
            a0 = START + fn["_i0"] * SLICE
            a1 = a0 + fn["_n"] * SLICE
            d = sector_path(cx, cy, r_d, r_s, a0, a1, close_outer=True)
            parts.append(f'<path d="{d}" fill="{fill2}" stroke="none"/>')
        # ring 1
        fill1 = theme["mkt_r1"] if mkt else theme["fill_rest"]
        a0 = START + dept["_i0"] * SLICE
        a1 = a0 + dept["_n"] * SLICE
        d = sector_path(cx, cy, r_c, r_d, a0, a1, close_outer=True)
        parts.append(f'<path d="{d}" fill="{fill1}" stroke="none"/>')

    # --- hairlines: radials (open at the outer end) + circular rings except outer ---
    # touchpoint radials: r_s → r_o
    for i in range(81):
        a = START + i * SLICE
        x0, y0 = polar(cx, cy, r_s, a)
        x1, y1 = polar(cx, cy, r_o, a)
        parts.append(
            f'<line x1="{x0:.3f}" y1="{y0:.3f}" x2="{x1:.3f}" y2="{y1:.3f}" '
            f'stroke="{line}" stroke-width="{sw}" stroke-linecap="butt"/>'
        )
    # function radials: r_d → r_s (the touchpoint line already continues out)
    for dept in depts:
        for fn in dept["functions"]:
            for a in (START + fn["_i0"] * SLICE, START + (fn["_i0"] + fn["_n"]) * SLICE):
                x0, y0 = polar(cx, cy, r_d, a)
                x1, y1 = polar(cx, cy, r_s, a)
                parts.append(
                    f'<line x1="{x0:.3f}" y1="{y0:.3f}" x2="{x1:.3f}" y2="{y1:.3f}" '
                    f'stroke="{line}" stroke-width="{sw}" stroke-linecap="butt"/>'
                )
    # department radials: r_c → r_d
    for dept in depts:
        for a in (START + dept["_i0"] * SLICE, START + (dept["_i0"] + dept["_n"]) * SLICE):
            x0, y0 = polar(cx, cy, r_c, a)
            x1, y1 = polar(cx, cy, r_d, a)
            parts.append(
                f'<line x1="{x0:.3f}" y1="{y0:.3f}" x2="{x1:.3f}" y2="{y1:.3f}" '
                f'stroke="{line}" stroke-width="{sw}" stroke-linecap="butt"/>'
            )

    # circular hairlines — NOT the outer rim
    for r in (r_c, r_d, r_s):
        parts.append(
            f'<circle cx="{cx}" cy="{cy}" r="{r:.3f}" fill="none" stroke="{line}" '
            f'stroke-width="{sw}"/>'
        )

    # centre disc on top (covers inner ring stroke)
    parts.append(f'<circle cx="{cx}" cy="{cy}" r="{r_c:.3f}" fill="{theme["centre"]}"/>')

    # ---------- labels ----------
    # Ring 3 — regular, smaller, readable. Sit mid-band, slightly inward of the open rim.
    r3 = r_s + (r_o - r_s) * 0.52
    max_r3 = (r_o - r_s) - 22
    base3 = 18.0
    for dept in depts:
        for fn in dept["functions"]:
            for k, tp in enumerate(fn["touchpoints"]):
                a0 = START + (fn["_i0"] + k) * SLICE
                mid = a0 + SLICE / 2
                text = ru(tp["ru"])
                size_pt = fit_size(text, max_r3, base3, 13.5, em=0.62)
                fill = theme["text_on_mkt3"] if is_mkt(dept) else theme["text"]
                parts.append(label(cx, cy, r3, mid, text, size_pt, 430, fill, 0.15))

    # Ring 2 — bold and the largest type on the wheel (official hierarchy)
    r2 = (r_d + r_s) / 2
    max_r2 = (r_s - r_d) - 18
    for dept in depts:
        for fn in dept["functions"]:
            a0 = START + fn["_i0"] * SLICE
            mid = a0 + fn["_n"] * SLICE / 2
            text = ru(fn["ru"])
            base = 34.0 if fn["_n"] >= 4 else (30.0 if fn["_n"] == 3 else 26.0)
            size_pt = fit_size(text, max_r2, base, 16.0, em=0.58)
            parts.append(label(cx, cy, r2, mid, text, size_pt, 650, theme["text"], 0.15))

    # Ring 1 — medium weight, slightly smaller than ring 2
    r1 = (r_c + r_d) / 2
    max_r1 = (r_d - r_c) - 18
    for dept in depts:
        a0 = START + dept["_i0"] * SLICE
        mid = a0 + dept["_n"] * SLICE / 2
        text = ru(dept["ru"])
        base = 26.0 if dept["_n"] >= 11 else 24.0
        size_pt = fit_size(text, max_r1, base, 16.0, em=0.58)
        parts.append(label(cx, cy, r1, mid, text, size_pt, 530, theme["text"], 0.3))

    # Centre: ЕМ + name
    parts.append(
        f'<text x="{cx}" y="{cy - 18}" text-anchor="middle" dominant-baseline="middle" '
        f'fill="{theme["centre_text"]}" font-size="52" font-weight="560" '
        f'font-family="Inter Tight, Inter, Helvetica Neue, Arial, sans-serif" '
        f'letter-spacing="1.4">ЕМ</text>'
    )
    parts.append(
        f'<text x="{cx}" y="{cy + 28}" text-anchor="middle" dominant-baseline="middle" '
        f'fill="{theme["centre_sub"]}" font-size="16" font-weight="450" '
        f'font-family="Inter Tight, Inter, Helvetica Neue, Arial, sans-serif" '
        f'letter-spacing="0.9">Евгений Музычук</text>'
    )

    parts.append("</svg>")
    return "\n".join(parts)


def rasterize_svg(svg: str, png_path: Path, size: int):
    html_path = png_path.with_suffix(".html")
    # rewrite font url already absolute in svg
    html = f"""<!DOCTYPE html>
<html lang="ru"><head>
<meta charset="utf-8"/>
<style>
  html,body{{margin:0;padding:0;background:#000;overflow:hidden;width:{size}px;height:{size}px;}}
  svg{{display:block;width:{size}px;height:{size}px;}}
</style>
</head><body>{svg}</body></html>"""
    html_path.write_text(html, encoding="utf-8")
    chrome = "/usr/bin/google-chrome-stable"
    env = os.environ.copy()
    env.setdefault("HOME", "/tmp/chrome-home-wheel")
    Path(env["HOME"]).mkdir(parents=True, exist_ok=True)
    cmd = [
        chrome, "--headless=new", "--disable-gpu", "--no-sandbox",
        "--hide-scrollbars", "--force-device-scale-factor=1",
        f"--window-size={size},{size}",
        f"--screenshot={png_path}",
        f"file://{html_path}",
    ]
    r = subprocess.run(cmd, capture_output=True, text=True, env=env)
    if r.returncode != 0 or not png_path.exists():
        sys.stderr.write(r.stdout + "\n" + r.stderr + "\n")
        raise SystemExit(f"chrome failed for {png_path}")
    html_path.unlink(missing_ok=True)
    from PIL import Image
    im = Image.open(png_path)
    if im.size != (size, size):
        im = im.resize((size, size), Image.Resampling.LANCZOS)
        im.save(png_path)
    print(f"wrote {png_path} {im.size}")


def make_crop(src: Path, dest: Path, w=2000, h=1250):
    """16:10 crop of the dark wheel, slightly above centre so the wedge stays in."""
    from PIL import Image
    im = Image.open(src).convert("RGB")
    # source is 2000×2000; take a 2000×1250 window starting at y=220
    # (drops some of the bottom, keeps Marketing on the right and ЕМ in frame)
    y0 = 180
    crop = im.crop((0, y0, 2000, y0 + 1250))
    if crop.size != (w, h):
        crop = crop.resize((w, h), Image.Resampling.LANCZOS)
    crop.save(dest, "PNG")
    print(f"wrote {dest} {crop.size}")


def make_hero(wheel_png: Path, dest: Path):
    """1440×900 визитка first screen, dark wheel cropped for drama."""
    from PIL import Image, ImageDraw, ImageFont

    W, H = 1440, 900
    canvas = Image.new("RGB", (W, H), (0, 0, 0))
    draw = ImageDraw.Draw(canvas)

    font_path = str(FONT)

    def fnt(size, weight=430):
        # Variable font: set weight via font_variant if available
        try:
            return ImageFont.truetype(font_path, size=size)
        except Exception:
            return ImageFont.truetype(font_path, size=size)

    # Pillow's truetype on a variable font often lands at the default weight.
    # We'll use font-tools variation if possible.
    def vf(size, weight):
        font = ImageFont.truetype(font_path, size=size)
        try:
            font.set_variation_axes({"wght": weight})
        except Exception:
            pass
        return font

    # --- wheel, large, cropped off left and bottom ---
    # Keep the Marketing wedge visible, but stop its outer rim
    # before the case column (text starts at x=900).
    wheel = Image.open(wheel_png).convert("RGBA")
    # Visual radius of the drawn wheel inside the 2000px file:
    # R_src = 1000 - 48 = 952. Scale so visual R ≈ 530.
    target = int(530 * 2000 / 952)
    wheel = wheel.resize((target, target), Image.Resampling.LANCZOS)
    # centre: below the nav, cropped left + bottom
    cx_w, cy_w = 340, 610
    wx = int(cx_w - target / 2)
    wy = int(cy_w - target / 2)
    canvas.paste(wheel, (wx, wy), wheel)

    # fade the wheel slightly where it meets the type? not necessary on black.

    # --- top bar ---
    # hairline under nav
    draw.line((48, 72, W - 48, 72), fill=(36, 36, 36), width=1)

    # monogram circle
    mono_r = 16
    mx, my = 48 + mono_r, 36
    draw.ellipse((mx - mono_r, my - mono_r, mx + mono_r, my + mono_r), outline=(255, 255, 255), width=1)
    t = vf(11, 560)
    # center "ЕМ" in the circle
    bbox = draw.textbbox((0, 0), "ЕМ", font=t)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    draw.text((mx - tw / 2, my - th / 2 - 1), "ЕМ", font=t, fill=(255, 255, 255))

    word = vf(12, 500)
    draw.text((48 + 40, 30), "MZCHK", font=word, fill=(255, 255, 255))
    # letter-spacing for MZCHK — draw per-letter
    # redo word with tracking
    draw.rectangle((48 + 38, 20, 200, 56), fill=(0, 0, 0))  # clear
    draw.ellipse((mx - mono_r, my - mono_r, mx + mono_r, my + mono_r), outline=(255, 255, 255), width=1)
    draw.text((mx - tw / 2, my - th / 2 - 1), "ЕМ", font=t, fill=(255, 255, 255))
    letters = "MZCHK"
    x = 48 + 42
    wf = vf(12, 500)
    for ch in letters:
        draw.text((x, 29), ch, font=wf, fill=(255, 255, 255))
        x += draw.textbbox((0, 0), ch, font=wf)[2] + 2.4

    # toggle
    dim = (92, 92, 92)
    on = (255, 255, 255)
    tf = vf(14, 450)
    # center the pair
    chat_w = draw.textbbox((0, 0), "Чат", font=tf)[2]
    viz_w = draw.textbbox((0, 0), "Визитка", font=tf)[2]
    gap = 28
    total = chat_w + gap + viz_w
    tx = (W - total) / 2
    draw.text((tx, 28), "Чат", font=tf, fill=dim)
    draw.text((tx + chat_w + gap, 28), "Визитка", font=tf, fill=on)
    # underline Визитка
    ux = tx + chat_w + gap
    draw.line((ux, 50, ux + viz_w, 50), fill=(255, 255, 255), width=1)

    # Telegram
    rf = vf(12, 430)
    rw = draw.textbbox((0, 0), "Telegram", font=rf)[2]
    draw.text((W - 48 - rw, 30), "Telegram", font=rf, fill=dim)

    # --- right case panel ---
    px = 880
    py = 148
    kicker_f = vf(11, 500)
    title_f = vf(52, 520)
    num_f = vf(56, 520)
    name_f = vf(16, 500)
    sub_f = vf(14, 400)

    def tracked(draw, xy, text, font, fill, tracking=1.8):
        x, y = xy
        for ch in text:
            draw.text((x, y), ch, font=font, fill=fill)
            x += draw.textbbox((0, 0), ch, font=font)[2] + tracking

    tracked(draw, (px, py), "ЕВГЕНИЙ МУЗЫЧУК", kicker_f, (138, 138, 138), 2.2)
    draw.text((px, py + 28), "Маркетинг", font=title_f, fill=(255, 255, 255))
    draw.line((px, py + 100, px + 420, py + 100), fill=(36, 36, 36), width=1)

    cases = [
        ("300 млн", "Apple Music × Скриптонит", "охват кампании  ·  500+ креативов"),
        ("1 млн", "Музыкальный лейбл с нуля", "подписчики за год  ·  Spotify, Apple Music, VK"),
        ("+20%", "Garage Eight", "Share of Voice  ·  финтех, с 2025"),
    ]
    y = py + 124
    for num, name, sub in cases:
        draw.text((px, y), num, font=num_f, fill=(255, 255, 255))
        draw.text((px, y + 68), name, font=name_f, fill=(255, 255, 255))
        draw.text((px, y + 92), sub, font=sub_f, fill=(138, 138, 138))
        y += 150
        draw.line((px, y - 18, px + 420, y - 18), fill=(36, 36, 36), width=1)

    canvas.save(dest, "PNG")
    print(f"wrote {dest} {canvas.size}")


def make_compare(light_png: Path, dest: Path):
    """Official wheel (scaled) beside our light Russian wheel, same diameter."""
    from PIL import Image, ImageDraw, ImageFont

    official = Image.open(OFFICIAL).convert("RGB")
    # official wheel fills the height, cx=1079.5, cy=806.5, R=806.6, canvas 2160x1614
    # crop a square around the wheel and scale to 1600
    cx, cy, R = 1079.5, 806.5, 806.6
    pad = 20
    box = (int(cx - R - pad), int(cy - R - pad), int(cx + R + pad), int(cy + R + pad))
    # clip to image
    box = (
        max(0, box[0]), max(0, box[1]),
        min(official.size[0], box[2]), min(official.size[1], box[3]),
    )
    ow = official.crop(box)
    # official has black around; paste onto white then? Keep as-is for honest compare.
    # Our light is white bg. To compare craft, put official on white by
    # treating near-black around the rim as white? No — leave official on black
    # and put our light on a matching black field? Better: both on a shared mid ground.
    # I'll place both on #111 and letterbox.

    side = 1400
    ow = ow.resize((side, side), Image.Resampling.LANCZOS)
    ours = Image.open(light_png).convert("RGB").resize((side, side), Image.Resampling.LANCZOS)

    # canvas
    gutter = 48
    header = 64
    W = side * 2 + gutter * 3
    H = side + header + gutter * 2
    canvas = Image.new("RGB", (W, H), (10, 10, 10))
    canvas.paste(ow, (gutter, header + gutter))
    canvas.paste(ours, (gutter * 2 + side, header + gutter))

    draw = ImageDraw.Draw(canvas)
    try:
        font = ImageFont.truetype(str(FONT), 22)
        font.set_variation_axes({"wght": 500})
    except Exception:
        font = ImageFont.truetype(str(FONT), 22)
    draw.text((gutter, 24), "Official  ·  brand.ai", font=font, fill=(200, 200, 200))
    draw.text((gutter * 2 + side, 24), "V2 light  ·  Евгений Музычук", font=font, fill=(200, 200, 200))
    canvas.save(dest, "PNG")
    print(f"wrote {dest} {canvas.size}")


def main():
    light_svg = build_svg(LIGHT, 2000)
    dark_svg = build_svg(DARK, 2000)
    (ROOT / "wheel-v2-light.svg").write_text(light_svg, encoding="utf-8")
    (ROOT / "wheel-v2-dark.svg").write_text(dark_svg, encoding="utf-8")
    print("wrote svgs")

    rasterize_svg(light_svg, ROOT / "wheel-v2-light.png", 2000)
    rasterize_svg(dark_svg, ROOT / "wheel-v2-dark.png", 2000)
    make_crop(ROOT / "wheel-v2-dark.png", ROOT / "wheel-v2-crop.png", 2000, 1250)
    make_hero(ROOT / "wheel-v2-dark.png", ROOT / "wheel-v2-hero.png")
    make_compare(ROOT / "wheel-v2-light.png", ROOT / "wheel-v2-compare.png")


if __name__ == "__main__":
    main()
