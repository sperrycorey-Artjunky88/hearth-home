#!/usr/bin/env python3
"""Generate warm Hearth Home PWA icons without third-party imaging libraries."""

from __future__ import annotations

import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "public" / "icons"


def chunk(tag: bytes, data: bytes) -> bytes:
    return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)


def write_png(path: Path, size: int, pixels: list[tuple[int, int, int, int]]) -> None:
    raw = bytearray()
    for y in range(size):
        raw.append(0)
        for x in range(size):
            raw.extend(pixels[y * size + x])
    ihdr = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(bytes(raw), 9)) + chunk(b"IEND", b"")
    path.write_bytes(png)


def lerp(a: float, b: float, t: float) -> float:
    return a + (b - a) * t


def mix(c1: tuple[int, int, int], c2: tuple[int, int, int], t: float) -> tuple[int, int, int]:
    return (
        int(lerp(c1[0], c2[0], t)),
        int(lerp(c1[1], c2[1], t)),
        int(lerp(c1[2], c2[2], t)),
    )


def in_round_rect(x: float, y: float, size: int, radius: float) -> bool:
    if radius <= x <= size - radius and 0 <= y <= size:
        return True
    if radius <= y <= size - radius and 0 <= x <= size:
        return True
    corners = [
        (radius, radius),
        (size - radius, radius),
        (radius, size - radius),
        (size - radius, size - radius),
    ]
    return any((x - cx) ** 2 + (y - cy) ** 2 <= radius**2 for cx, cy in corners)


def flame(nx: float, ny: float) -> float:
    # Soft hearth flame silhouette in normalized icon space.
    cx, cy = 0.50, 0.58
    dx = (nx - cx) / 0.18
    dy = (ny - cy) / 0.28
    body = dx * dx + dy * dy
    tip = ((nx - 0.50) / 0.10) ** 2 + ((ny - 0.34) / 0.16) ** 2
    glow = ((nx - 0.50) / 0.28) ** 2 + ((ny - 0.62) / 0.22) ** 2
    return min(body, tip, glow)


def render(size: int) -> list[tuple[int, int, int, int]]:
    pixels: list[tuple[int, int, int, int]] = []
    radius = size * 0.22
    espresso = (44, 33, 24)
    terracotta = (196, 92, 62)
    amber = (232, 161, 90)
    cream = (255, 248, 240)
    for y in range(size):
        for x in range(size):
            px, py = x + 0.5, y + 0.5
            if not in_round_rect(px, py, size, radius):
                pixels.append((0, 0, 0, 0))
                continue
            t = (x + y) / (2 * size)
            base = mix((255, 236, 214), (232, 196, 154), t)
            nx, ny = px / size, py / size
            f = flame(nx, ny)
            if f < 0.55:
                color = mix(amber, cream, 0.25)
            elif f < 1.0:
                color = mix(terracotta, amber, (f - 0.55) / 0.45)
            elif ((nx - 0.50) / 0.34) ** 2 + ((ny - 0.78) / 0.10) ** 2 < 1:
                color = espresso
            else:
                color = base
            # Specular rim
            edge = min(px, py, size - px, size - py)
            if edge < size * 0.035:
                color = mix(color, cream, 0.35)
            pixels.append((*color, 255))
    return pixels


def main() -> None:
    ROOT.mkdir(parents=True, exist_ok=True)
    for size, name in [(180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png"), (32, "favicon-32.png")]:
        write_png(ROOT / name, size, render(size))
    print(f"Wrote icons to {ROOT}")


if __name__ == "__main__":
    main()
