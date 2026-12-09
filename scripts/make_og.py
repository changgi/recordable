#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Recordable 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (244, 242, 234)
CARD = (255, 254, 250)
INK = (26, 28, 20)
INK2 = (38, 42, 28)
MUT = (75, 80, 68)
FAINT = (91, 97, 83)
RULE = (213, 210, 192)
OLIVE = (60, 74, 32)
PLUM = (123, 45, 94)
GREEN = (47, 90, 52)
TRACK = (231, 227, 212)
CREAM = (242, 245, 234)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(FONT_SANS, size)


def sans_b(size):
    return _font(FONT_SANS_B, size)


def serif_b(size):
    return _font(FONT_SERIF_B, size)


def mono(size):
    return _font(FONT_MONO, size)


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Recordable">\n'
    '<rect width="64" height="64" rx="13" fill="#3c4a20"/>\n'
    '<rect x="16" y="12" width="27" height="35" rx="3" fill="#f2f5ea"/>\n'
    '<path d="M22 21h15M22 27h15M22 33h9" stroke="#3c4a20" stroke-width="2.4" stroke-linecap="round"/>\n'
    '<rect x="30" y="34" width="21" height="14" rx="3" fill="#7b2d5e"/>\n'
    '<path d="M35 41l2.8 2.8 6-6.4" stroke="#f2f5ea" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>\n'
    '</svg>\n'
)


def sheet(d, s, cx, cy, paper, ink):
    """문서 한 장 — s 배율, (cx, cy) 중심."""
    w, h = 27 * s, 35 * s
    d.rounded_rectangle([cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2], radius=max(1, int(3 * s)), fill=paper)
    for i, ln in enumerate((15, 15, 9)):
        y = cy - h / 2 + (9 + i * 7) * s
        d.line([cx - 8 * s, y, cx - 8 * s + ln * s, y], fill=ink, width=max(1, int(2.2 * s)))


def tag(d, s, cx, cy, fill, paper):
    """표찰 — 등록된 기록의 표시."""
    w, h = 22 * s, 14 * s
    d.rounded_rectangle([cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2], radius=max(1, int(3 * s)), fill=fill)
    d.line([cx - 6 * s, cy, cx - 3.6 * s, cy + 2.4 * s], fill=paper, width=max(1, int(2.4 * s)))
    d.line([cx - 3.6 * s, cy + 2.4 * s, cx + 5 * s, cy - 3 * s], fill=paper, width=max(1, int(2.4 * s)))


def icons() -> None:
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")
    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        s = size / 64
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 13 / 64), fill=OLIVE)
        sheet(d, s * 1.02, 28 * s, 28 * s, CREAM, OLIVE)
        tag(d, s * 1.0, 42 * s, 46 * s, PLUM, CREAM)
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=(236, 233, 220), width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=(236, 233, 220), width=1)
    d.rectangle([0, 0, W, 10], fill=OLIVE)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=OLIVE)
    sheet(d, 1.45, 86, 78, CREAM, OLIVE)
    tag(d, 1.35, 102, 98, PLUM, CREAM)
    d.text((136, 50), "Recordable", font=serif_b(40), fill=INK)
    d.text((138, 106), "업무 기록화 판단 · is this work a record", font=sans(17), fill=MUT)

    d.text((64, 172), "이 업무,", font=serif_b(52), fill=INK)
    d.text((64, 238), "기록으로 남겨야 하나", font=serif_b(52), fill=INK)
    d.text((64, 334), "결정·처분·계약·감사·이력·등록·보존을", font=sans(22), fill=INK2)
    d.text((64, 370), "여덟 신호로 업무마다 짚습니다.", font=sans(22), fill=INK2)

    d.rounded_rectangle([742, 122, 1146, 520], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((770, 146), "표본 · 한빛구청 2026년 업무 목록", font=sans_b(18), fill=INK)
    d.rounded_rectangle([770, 182, 846, 260], radius=12, fill=(243, 227, 238), outline=PLUM, width=2)
    d.text((798, 198), "C", font=serif_b(40), fill=PLUM)
    d.text((866, 190), "70.3", font=serif_b(50), fill=OLIVE)
    d.text((1006, 218), "/ 100", font=mono(21), fill=FAINT)

    bars = [("업무 기록", 0.78), ("의사결정", 0.66), ("권리·의무", 0.66), ("예산·계약", 0.75),
            ("감사·분쟁", 0.66), ("이력·재현", 0.57), ("등록", 0.75), ("보존·보관", 0.80)]
    y = 292
    for name, ratio in bars:
        d.text((770, y - 2), name, font=sans(12), fill=MUT)
        L, R = 856, 1112
        d.rounded_rectangle([L, y, R, y + 8], radius=4, fill=TRACK)
        col = PLUM if ratio < 0.7 else (GREEN if ratio >= 0.8 else (124, 140, 112))
        d.rounded_rectangle([L, y, L + int((R - L) * ratio), y + 8], radius=4, fill=col)
        y += 23
    d.text((770, 482), "업무 9건 · 지적 10건 · 전송 0", font=sans(15), fill=MUT)
    d.text((64, 540), "changgi.github.io/recordable · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
