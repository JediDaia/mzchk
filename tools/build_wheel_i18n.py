#!/usr/bin/env python3
"""Builds the interactive inline wheel SVG (dark v2) and injects it into ../index.html
between <!-- WHEEL:START --> and <!-- WHEEL:END -->.

Geometry, labels and palette come from generate_wheel_v2.py (approved v2).
Each department is a <g class="dept" data-dept="..."> so CSS/JS can highlight it.
"""
import re
from pathlib import Path
import generate_wheel_v2 as g

ROOT = Path(__file__).resolve().parent
INDEX = ROOT.parent / "index.html"

SIZE = 2000
THEME = g.DARK


def build(lang="ru") -> str:
    depts = g.flatten()
    L = (lambda o: g.ru(o["ru"])) if lang == "ru" else (lambda o: o["en"])
    R = SIZE / 2 - 48
    cx = cy = SIZE / 2
    r_c, r_d, r_s, r_o = (g.RADII[k] * R for k in ("center", "dept", "sub", "outer"))
    sw = THEME["stroke_w"]
    P = []
    P.append(
        f'<svg class="wheel wheel-{lang}" id="wheel-{lang}" data-lang="{lang}" viewBox="0 0 {SIZE} {SIZE}" xmlns="http://www.w3.org/2000/svg" '
        f'role="group" aria-label="{"Колесо бренд-экосистемы" if lang=="ru" else "Brand ecosystem wheel"}">'
    )

    def line(x0, y0, x1, y1):
        return (f'<line x1="{x0:.2f}" y1="{y0:.2f}" x2="{x1:.2f}" y2="{y1:.2f}" '
                f'class="hl" stroke-width="{sw}"/>')

    for dept in depts:
        did = dept["id"]
        P.append(
            f'<g class="dept" data-dept="{did}" tabindex="0" role="button" '
            f'aria-label="{g.xml(dept[lang])}">'
        )
        # fills
        for fn in dept["functions"]:
            for k, _ in enumerate(fn["touchpoints"]):
                a0 = g.START + (fn["_i0"] + k) * g.SLICE
                d = g.sector_path(cx, cy, r_s, r_o, a0, a0 + g.SLICE)
                P.append(f'<path class="f3" d="{d}"/>')
        for fn in dept["functions"]:
            a0 = g.START + fn["_i0"] * g.SLICE
            d = g.sector_path(cx, cy, r_d, r_s, a0, a0 + fn["_n"] * g.SLICE)
            P.append(f'<path class="f2" d="{d}"/>')
        a0 = g.START + dept["_i0"] * g.SLICE
        d = g.sector_path(cx, cy, r_c, r_d, a0, a0 + dept["_n"] * g.SLICE)
        P.append(f'<path class="f1" d="{d}"/>')

        # hairlines belonging to this dept
        for i in range(dept["_i0"], dept["_i0"] + dept["_n"]):
            a = g.START + i * g.SLICE
            P.append(line(*g.polar(cx, cy, r_s, a), *g.polar(cx, cy, r_o, a)))
        for fn in dept["functions"]:
            for a in (g.START + fn["_i0"] * g.SLICE, g.START + (fn["_i0"] + fn["_n"]) * g.SLICE):
                P.append(line(*g.polar(cx, cy, r_d, a), *g.polar(cx, cy, r_s, a)))
        for a in (g.START + dept["_i0"] * g.SLICE, g.START + (dept["_i0"] + dept["_n"]) * g.SLICE):
            P.append(line(*g.polar(cx, cy, r_c, a), *g.polar(cx, cy, r_d, a)))

        # labels
        r3 = r_s + (r_o - r_s) * 0.52
        max_r3 = (r_o - r_s) - 22
        for fn in dept["functions"]:
            for k, tp in enumerate(fn["touchpoints"]):
                a0 = g.START + (fn["_i0"] + k) * g.SLICE
                text = L(tp)
                size = g.fit_size(text, max_r3, 18.0, 13.5, em=0.62)
                P.append(g.label(cx, cy, r3, a0 + g.SLICE / 2, text, size, 430, "#fff", 0.15).replace("<text ", '<text class="t3" '))
        r2 = (r_d + r_s) / 2
        max_r2 = (r_s - r_d) - 18
        for fn in dept["functions"]:
            a0 = g.START + fn["_i0"] * g.SLICE
            text = L(fn)
            base = 34.0 if fn["_n"] >= 4 else (30.0 if fn["_n"] == 3 else 26.0)
            size = g.fit_size(text, max_r2, base, 16.0, em=0.58)
            P.append(g.label(cx, cy, r2, a0 + fn["_n"] * g.SLICE / 2, text, size, 650, "#fff", 0.15).replace("<text ", '<text class="t2" '))
        r1 = (r_c + r_d) / 2
        max_r1 = (r_d - r_c) - 18
        a0 = g.START + dept["_i0"] * g.SLICE
        base = 26.0 if dept["_n"] >= 11 else 24.0
        size = g.fit_size(L(dept), max_r1, base, 16.0, em=0.58)
        P.append(g.label(cx, cy, r1, a0 + dept["_n"] * g.SLICE / 2, L(dept), size, 530, "#fff", 0.3).replace("<text ", '<text class="t1" '))
        P.append("</g>")

    # ring hairlines (not the outer rim) + centre
    P.append('<g class="rings" pointer-events="none">')
    for r in (r_c, r_d, r_s):
        P.append(f'<circle cx="{cx}" cy="{cy}" r="{r:.2f}" class="hl" fill="none" stroke-width="{sw}"/>')
    P.append("</g>")
    P.append(f'<circle cx="{cx}" cy="{cy}" r="{r_c:.2f}" fill="#fff" pointer-events="none"/>')
    P.append(f'<text x="{cx}" y="{cy-18}" text-anchor="middle" dominant-baseline="middle" fill="#000" font-size="52" font-weight="560" letter-spacing="1.4" pointer-events="none">{"ЕМ" if lang=="ru" else "EM"}</text>')
    P.append(f'<text x="{cx}" y="{cy+28}" text-anchor="middle" dominant-baseline="middle" fill="#5A5A5A" font-size="16" font-weight="450" letter-spacing="0.9" pointer-events="none">{"Евгений Музычук" if lang=="ru" else "Evgeniy Muzychuk"}</text>')
    P.append("</svg>")
    return "\n".join(P)


def main():
    en, ru = build("en"), build("ru")
    html = INDEX.read_text(encoding="utf-8")
    new = re.sub(r"(<!-- WHEEL:START -->).*?(<!-- WHEEL:END -->)",
                 lambda m: m.group(1) + "\n" + en + "\n" + ru + "\n" + m.group(2), html, flags=re.S)
    assert "<!-- WHEEL:START -->" in html
    INDEX.write_text(new, encoding="utf-8")
    print("wheels injected", len(en), len(ru))


if __name__ == "__main__":
    main()
