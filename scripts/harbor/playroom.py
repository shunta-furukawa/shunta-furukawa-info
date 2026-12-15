"""Neon arcade. Run blender -b -t 2 -P scripts/harbor/playroom.py."""

from math import pi, sin, cos, tau
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
from scenery import (
    start,
    export,
    P,
    K,
    D,
    S,
    M,
    W,
    box,
    bar,
    plate,
    disk,
    drum,
    face,
    arc,
    band,
)

start("Hall")
box(0, -0.22, 2, 36, 0.36, 36, S)
for i in range(-6, 6):
    for j in range(-6, 6):
        box(
            i * 3 + 1.5,
            -0.093,
            3 * j + 3.5,
            2.972,
            0.17,
            2.972,
            28 if (i + j) % 2 else 44,
        )
box(0, 7, -16, 38, 16, 0.4, 16)
box(0, 7, 24, 38, 16, 0.4, K)
box(0, 15, 2, 38, 0.28, 37, 17)
for s in [-1, 1]:
    box(18 * s, 7, 2, 0.36, 16, 38, 24)
    for i in range(-13, 20, 4):
        box(17.6 * s, 7, i, 0.6, 14, 0.5, D)
        box(17.25 * s, 7, i, 0.13, 14, 0.29, P)
        box(12 * s, 14.66, i, 10, 0.2, 0.3, P)
        box(5 * s, 14.66, i, 3, 0.2, 0.3, W)
    for y in [1, 1.65, 6, 6.5, 11, 12, 12.5]:
        box(17.15 * s, y, 2, 0.23, 0.18, 36, W if y == 6 else P)
    for i in range(1, 14):
        x = s * i * 1.26
        h = 3 + 2 * sin(i * 7) + 0.18 * i
        box(x, h / 2, -15.56, 1.17, h, 0.3, 61)
        for j in range(int(h)):
            box(x, j + 0.31, -15.35, 0.7, 0.21, 0.12, P)
    for y in [1, 2, 3, 4]:
        box(10 * s, y, -14, 14, 0.11, 0.1, S)
    for x in [4, 4.45, 12.1, 12.6]:
        box(x * s, 0.006, 1, 0.14, 0.02, 32, P if x % 1 else W)
    for x in [11.7, 15.2]:
        box(s * x, 5.8, -12.5, 3.44, 11.6, 2, K)
        for y in [2, 5.8, 9.6]:
            for r, c, z in [
                (1.62, P, -11.44),
                (1.5, D, -11.39),
                (1.22, K, -11.34),
                (0.84, S, -11.29),
                (0.64, K, -11.26),
                (0.27, W, -11.21),
            ]:
                disk(s * x, y, z, r, c, 28)
    for i in range(3):
        y = 10.65 - i * 0.69
        bar((8 * s, y), (s * (12 - i), y + 0.9), 0.37, -10, 0.48, W if i == 1 else P)
    for i in range(4):
        x = 14.55 * s
        z = -5 + i * 5.4
        box(x, 1.7, z, 1.65, 3.4, 3.2, K)
        box(x, 3.46, z, 1.84, 0.27, 3.31, P)
        for n in range(3):
            box(x - s * 0.87, 1 + n * 0.56, z, 0.1, 0.16, 2.3, W)
        for n in range(2):
            drum(x, 3.71, z + 0.6 - n * 1.25, 0.39, 0.25, W)
for w, h, z, c in [(17, 3.9, -11.63, K), (16.5, 3.5, -11.28, P), (16, 3.1, -11.12, K)]:
    box(0, 10.2, z, w, h, 0.28, c)
for x in [-7, -5, 5, 7]:
    box(x, 13.4, -11.6, 0.16, 3, 0.2, S)
for x in range(-7, 8):
    box(x, 7.92, -11.3, 0.54, 0.21, 0.22, W)
# Sloped arcade cabinets, with a separate replaceable screen.
start("Cab")
box(0, 0.19, 0, 5.4, 0.38, 3.7, K)
box(0, 1.44, 0, 4.85, 2.41, 3.28, D)
box(0, 1.44, 1.67, 4.64, 2.18, 0.14, K)
for s in [-1, 1]:
    box(2.37 * s, 1.53, 1.78, 0.19, 2.53, 0.23, P)
    box(2.48 * s, 4.48, -0.52, 0.32, 4.48, 2.87, W)
    box(2.48 * s, 4.48, 0.99, 0.22, 4.48, 0.26, P)
box(0, 4.58, -0.72, 4.71, 4.23, 2.81, K)
box(0, 4.46, 0.75, 4.36, 3.22, 0.19, S)
box(0, 4.46, 0.87, 4.18, 3.08, 0.14, 15)
box(0, 6.67, -0.35, 5.42, 1.16, 3.45, P)
box(0, 6.67, 1.45, 5.1, 0.97, 0.17, K)
box(0, 2.63, 0.27, 5.35, 0.55, 3.98, W)
box(0, 2.91, 1.61, 4.77, 0.056, 1.15, D)
box(0, 2.68, 2.34, 5.35, 0.16, 0.16, P)
drum(-1.43, 3.26, 1.55, 0.10, 0.72, W)
disk(-1.43, 3.67, 1.54, 0.34, P, 18, 0.5)
for i in range(3):
    drum(0.42 + i * 0.59, 3.04, 1.64, 0.24, 0.21, W if i == 1 else P)
for s in [-1, 1]:
    box(0.46 * s, 1.47, 1.79, 0.64, 0.94, 0.16, S)
    box(0.46 * s, 1.56, 1.91, 0.25, 0.36, 0.09, K)
    box(0.46 * s, 1.22, 1.91, 0.28, 0.12, 0.12, P)
start("Mail")
box(0, 0.23, 0, 2.54, 0.46, 1.74, K)
box(0, 1, 0, 1.66, 1.6, 1.22, W)
box(0, 2.37, 0, 2.9, 2.32, 1.85, P)
box(0, 3.49, 0, 3.1, 0.28, 2.11, K)
box(0, 2.89, 0.97, 2.27, 0.26, 0.15, K)
box(0, 2.01, 0.99, 1.42, 0.89, 0.1, W)
for s in [-1, 1]:
    bar((0, 1.96), (0.68 * s, 2.42), 0.1, 1.06, 0.06, P)
start("Gate")
box(0, 2.4, 0, 4.6, 4.8, 0.48, K)
for s in [-1, 1]:
    box(s * 2.14, 2.38, 0.3, 0.16, 4.72, 0.15, P)
box(0, 4.7, 0.32, 4.5, 0.12, 0.22, P)
export("playroom.glb")
