"""Draw the placeholder app icon and splash image: the Confetti mark (the
ink rounded square from the web header) on the warm background.

Standard library only. Run from apps/mobile:  python3 scripts/generate-icons.py
Replace the PNGs with designed artwork before the store release (Phase 8).
"""
import struct
import zlib
from pathlib import Path

BG = (0xF6, 0xEF, 0xE2)   # colours.bg
INK = (0x3B, 0x26, 0x19)  # colours.ink
OUT = Path(__file__).resolve().parent.parent / "assets"


def rounded_square_coverage(x, y, cx, cy, half, r):
    # Signed distance to a rounded square; 1px anti-aliased edge.
    qx = abs(x - cx) - (half - r)
    qy = abs(y - cy) - (half - r)
    outside = (max(qx, 0.0) ** 2 + max(qy, 0.0) ** 2) ** 0.5
    dist = outside + min(max(qx, qy), 0.0) - r
    return min(1.0, max(0.0, 0.5 - dist))


def draw(size, mark_fraction, background):
    half = size * mark_fraction / 2
    radius = half * 2 * 0.31  # same corner ratio as the web mark (5px of 16px)
    c = size / 2
    rows = []
    for py in range(size):
        row = bytearray([0])  # PNG filter: none
        for px in range(size):
            a = rounded_square_coverage(px + 0.5, py + 0.5, c, c, half, radius)
            if background:
                rgb = tuple(round(b + (i - b) * a) for b, i in zip(BG, INK))
                row += bytes(rgb) + b"\xff"
            else:
                row += bytes(INK) + bytes([round(a * 255)])
        rows.append(bytes(row))
    return rows


def write_png(path, size, rows):
    def chunk(kind, data):
        body = kind + data
        return struct.pack(">I", len(data)) + body + struct.pack(">I", zlib.crc32(body))

    header = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)  # 8-bit RGBA
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", header)
    png += chunk(b"IDAT", zlib.compress(b"".join(rows), 9)) + chunk(b"IEND", b"")
    path.write_bytes(png)
    print("wrote", path.name)


# iOS icon: opaque, full bleed (iOS applies its own corner mask).
write_png(OUT / "icon.png", 1024, draw(1024, 0.42, background=True))
# Android adaptive foreground: transparent; the mark stays inside the 66% safe zone.
write_png(OUT / "adaptive-icon.png", 1024, draw(1024, 0.30, background=False))
# Splash: transparent mark, shown on colours.bg by expo-splash-screen.
write_png(OUT / "splash-icon.png", 512, draw(512, 0.9, background=False))
