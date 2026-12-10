#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Signbook 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
SERIF = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjo.ttf"]
MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (246, 241, 230)
CARD = (253, 250, 243)
INK = (25, 21, 18)
DEEP = (58, 47, 82)
DEEP2 = (85, 70, 111)
MUT = (77, 69, 61)
FAINT = (94, 87, 78)
RULE = (217, 205, 184)
SIGNAL = (156, 58, 28)
SIGNAL_SOFT = (247, 226, 215)

NAME = "Signbook"
SUB = "옥외광고물 표시·안전점검·정비 대장"
HEAD_1 = "간판에는 번호를,"
HEAD_2 = "점검에는 기한을"
CHIPS = [("12", "표본 광고물"), ("8", "판정 신호"), ("29", "대장 항목"), ("0", "전송")]


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(SANS, size)


def serif(size):
    return _font(SERIF, size)


def mono(size):
    return _font(MONO, size)


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Signbook">\n'
    '<rect width="64" height="64" rx="13" fill="#3a2f52"/>\n'
    '<rect x="12" y="10" width="40" height="22" rx="3" fill="#e3ddec"/>\n'
    '<path d="M19 18h16M19 24h11" stroke="#3a2f52" stroke-width="2.2" stroke-linecap="round"/>\n'
    '<path d="M32 32v22" stroke="#e3ddec" stroke-width="3.2" stroke-linecap="round"/>\n'
    '<circle cx="46" cy="42" r="6" fill="none" stroke="#9c3a1c" stroke-width="2.6"/>\n'
    '</svg>\n'
)


def main() -> int:
    ASSETS.mkdir(parents=True, exist_ok=True)
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")

    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for y in range(0, H, 4):
        d.line([(0, y), (W, y)], fill=(236, 233, 224))
    d.ellipse([-260, -260, 520, 300], fill=(234, 232, 222))
    d.ellipse([840, -180, 1480, 320], fill=(242, 231, 222))

    d.rounded_rectangle([72, 62, 130, 120], radius=13, fill=DEEP)
    d.text((83, 77), "SB", font=sans(24), fill=(227, 221, 236))
    d.text((148, 66), NAME, font=serif(38), fill=DEEP)
    d.text((148, 112), SUB, font=sans(19), fill=FAINT)
    d.text((W - 76, 74), "the number on the sign", font=mono(17), fill=FAINT, anchor="ra")

    d.text((74, 178), HEAD_1, font=serif(64), fill=INK)
    d.text((74, 262), HEAD_2, font=serif(54), fill=DEEP)

    body = "허가번호 · 표시기간 · 실명제 · 안전점검 · 제거 명령 · 이행강제금"
    d.text((78, 356), body, font=sans(21), fill=DEEP2)

    d.rounded_rectangle([74, 440, W - 74, 548], radius=14, fill=CARD, outline=RULE, width=1)
    x = 100
    for num, label in CHIPS:
        d.text((x, 456), num, font=serif(38), fill=DEEP)
        d.text((x, 506), label, font=sans(17), fill=FAINT)
        x += 185

    d.rounded_rectangle([W - 330, 452, W - 100, 536], radius=12, fill=SIGNAL_SOFT, outline=(214, 178, 165), width=1)
    d.text((W - 300, 462), "표본 75.3 · B", font=sans(24), fill=SIGNAL)
    d.text((W - 300, 500), "지적 21건 · 전송 0", font=sans(18), fill=MUT)

    d.text((76, 578), "changgi.github.io/signbook", font=mono(17), fill=FAINT)
    d.text((W - 76, 578), "MIT · KO/EN · 0 bytes sent", font=mono(17), fill=FAINT, anchor="ra")

    img.save(ROOT / "og.png", optimize=True)

    def icon(size: int, path: pathlib.Path):
        icon_img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        di = ImageDraw.Draw(icon_img)
        r = max(2, size // 5)
        di.rounded_rectangle([0, 0, size - 1, size - 1], radius=r, fill=DEEP + (255,))
        di.rounded_rectangle([size * 0.14, size * 0.14, size * 0.86, size * 0.52], radius=max(2, size // 20),
                             fill=(227, 221, 236, 255))
        di.line([(size * 0.26, size * 0.28), (size * 0.62, size * 0.28)], fill=DEEP + (255,), width=max(2, size // 26))
        di.line([(size * 0.26, size * 0.40), (size * 0.50, size * 0.40)], fill=DEEP + (255,), width=max(2, size // 26))
        di.line([(size * 0.50, size * 0.52), (size * 0.50, size * 0.90)], fill=(227, 221, 236, 255), width=max(3, size // 22))
        di.ellipse([size * 0.66, size * 0.62, size * 0.88, size * 0.84], outline=SIGNAL + (255,), width=max(2, size // 30))
        icon_img.save(path)

    icon(512, ASSETS / "icon-512.png")
    icon(192, ASSETS / "icon-192.png")
    icon(180, ASSETS / "apple-touch-icon.png")
    icon(32, ASSETS / "favicon-32.png")
    print("wrote og.png, favicon.svg, icons")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
