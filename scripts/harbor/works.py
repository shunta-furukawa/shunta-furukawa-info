"""Harbor broadcast studio. Run blender -b -t 2 -P scripts/harbor/works.py."""

from math import pi, sin, cos, tau
from pathlib import Path
import random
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
    face,
    plate,
    arc,
    band,
    disk,
)

rng = random.Random(73)
start("Studio")
# Panoramic windows above a nocturnal waterfront.
box(0, 8, -38, 155, 76, 0.2, 25)
for i in range(90):
    x, y = rng.uniform(-63, 63), rng.uniform(3, 25)
    box(x, y, -37, 0.082, 0.082, 0.02, W)
disk(0, 10, -36, 7.75, 226, 64)
for i in range(-15, 16):
    x = i * 3.1
    h = rng.choice([4, 6, 9, 11, 14]) if abs(i) > 2 else 4
    box(x, h / 2, -32, 3, h, 1, 55)
    box(x, h + 0.25, -32, 1.7, 0.5, 0.6, 55)
    for row in range(h):
        box(
            x,
            row + 0.3,
            -31.4,
            rng.choice([1, 2.4]),
            0.2,
            0.07,
            rng.choice([85, 117, 175]),
        )
for i in range(-14, 15):
    x = i * 2.62
    h = rng.randint(4, 10) if abs(i) > 2 else 3
    box(x, h / 2, -25, 2.48, h, 1, K)
    box(x - 0.75, h + 0.6, -25, 0.07, 1.2, 0.1, W)
    box(x - 0.75, h + 1.2, -25, 0.16, 0.16, 0.14, P)
    for row in range(h):
        for col in [-0.75, 0, 0.75]:
            if rng.random() < 0.6:
                box(
                    x + col, row + 0.34, -24.45, 0.46, 0.31, 0.05, rng.choice([S, W, P])
                )
# Transmission tower lattice and observation deck.
for s in (-1, 1):
    pts = [(s * x, y) for x, y in [(4, 0), (2, 5), (1, 9), (0.42, 14)]]
    band(pts, 0.36, -22, 0.5, P)
    for (x, y), (u, v) in zip(pts, pts[1:]):
        bar((x, y), (0, v), 0.19, -22, 0.3, K)
        bar((0, y), (u, v), 0.15, -22, 0.3, P)
    for r in [1.5, 2.35, 3.2]:
        band(
            (
                arc(0, 13.25, r, 12, -0.72, 0.72)
                if s > 0
                else arc(0, 13.25, r, 12, pi - 0.72, pi + 0.72)
            ),
            0.22,
            -22,
            0.1,
            P,
        )
for y, w in [(5, 5.6), (9, 3.3), (13.5, 1.6)]:
    box(0, y, -22, w, 0.8, 0.8, K)
    box(0, y + 0.12, -21.55, w, 0.22, 0.16, W)
disk(0, 13.25, -22, 0.65, K)
disk(0, 13.25, -21.9, 0.45, P)
box(0, 13, -22, 0.22, 2, 0.28, K)
# Raised stage and cable channels.
box(0, -0.22, 4, 42, 0.4, 40, 40)
for i in range(-4, 5):
    for j in range(-3, 6):
        box(i * 4.5, -0.056, j * 4.5, 4.45, 0.1, 4.45, 107 if (i + j) % 2 else 114)
for i in [-1, 1]:
    box(18 * i, 0.01, 4, 0.15, 0.024, 38, P)
    for z in range(-12, 23, 2):
        box(18.5 * i, 0.015, z, 0.5, 0.024, 0.11, W)
    for x in [3, 9, 14]:
        box(i * x, 0.009, -9, 0.08, 0.02, 10, P)
    # Lighting trusses, monitors and speaker stacks.
    for x in [9, 18]:
        for d in [-0.55, 0.55]:
            box(i * x + d, 8, -14, 0.20, 16, 0.4, K)
        for y in range(0, 16, 2):
            bar((i * x - 0.55, y), (i * x + 0.55, y + 2), 0.14, -14, 0.2, M)
            bar((i * x + 0.55, y), (i * x - 0.55, y + 2), 0.12, -14, 0.2, K)
    for x in [17, 12, 7]:
        box(i * x, 12, -13, 0.2, 2, 0.3, K)
        box(i * x, 11, -13, 1.8, 1.3, 1.6, K)
        disk(i * x, 11, -12, 0.74, D)
        disk(i * x, 11, -11.9, 0.56, P)
        disk(i * x, 11, -11.8, 0.41, W)
    for y in [2, 5.6, 9.2]:
        box(i * 18, y, -10, 3.5, 3.52, 2, K)
        for r, c, z in [
            (1.57, S, -8.96),
            (1.46, K, -8.9),
            (1.25, D, -8.85),
            (0.58, K, -8.8),
            (0.45, P, -8.75),
        ]:
            disk(i * 18, y, z, r, c, 24)
    for z in range(-12, 24, 4):
        box(i * 20, 7, z, 1, 14, 0.45, D)
        box(i * 19.47, 6, z, 0.1, 11, 0.52, P)
    box(i * 20.5, 8, 4, 0.4, 18, 40, K)
    for y in [1, 3, 9, 11]:
        box(i * 20.2, y, 4, 0.25, 0.17, 40, S)
for y in [13.85, 15.05]:
    box(0, y, -13, 41, 0.35, 0.7, K)
    box(0, y, -12.59, 41, 0.11, 0.16, P)
for i in range(-10, 10):
    bar((2 * i, 13.85), (2 * i + 2, 15.05), 0.18, -13, 0.3, W)
box(0, 15.5, 7, 46, 0.4, 39, K)
for z in range(-10, 28, 4):
    box(0, 15, z, 41, 0.36, 0.28, D)
    for s in [-1, 1]:
        box(12 * s, 14.8, z, 11, 0.12, 0.25, W)
box(0, 7, 25, 44, 16, 0.4, D)
for x in range(-19, 20, 2):
    box(x, 6, 24.7, 1.5, 12, 0.1, K)
    box(x, 5, 24.6, 0.12, 9, 0.1, P)
for y in [0.45, 1.2, 2]:
    box(0, y, -14, 41, 0.18, 0.45, M)
box(0, 1, -14, 41, 2, 0.4, K)
# Oversize signal meter.
box(0, 8, -13, 17, 3.4, 0.7, K)
box(0, 8, -12.58, 16.64, 3, 0.2, W)
box(0, 8, -12.44, 16.45, 2.8, 0.12, K)
for s in [-1, 1]:
    for x in [4, 6, 8]:
        box(x * s, 10.98, -13, 0.10, 5.7, 0.1, K)
rings = [
    (4.6, K),
    (4.37, P),
    (4.26, K),
    (3.7, S),
    (3.6, D),
    (3.43, K),
    (2, W),
    (1.88, P),
    (0.46, K),
    (0, K),
]
for (r, c), (inner, _) in zip(rings, rings[1:]):
    outer = arc(-1.6, 10, r, 64)
    edge = arc(-1.6, 10, inner, 64)
    for i in range(64):
        points = [outer[i + 1], outer[i], edge[i]]
        if inner:
            points.append(edge[i + 1])
        face([(x, 0.018, z) for x, z in points], c)

for i in range(-3, 4):
    box(i * 6, 0.05, -13.5, 0.14, 1, 0.23, P)

start("Desk")
box(0, 1, 0, 3.85, 2, 1.95, K)
box(0, 0.19, 0, 4.55, 0.38, 2.65, D)
box(0, 0.43, 0, 4.48, 0.12, 2.5, P)
box(0, 1.81, 0.33, 4.62, 0.26, 2.47, W)
box(0, 1.94, 0.39, 4.34, 0.13, 2.18, K)
for x in range(-5, 6):
    box(x * 0.34, 2.02, 1, 0.1, 0.05, 0.7, S)
    box(x * 0.34, 2.11, 1 + 0.21 * sin(x * 5), 0.26, 0.11, 0.2, P if x % 3 else W)
    box(x * 0.31, 1.17, 1, 0.19, 0.1, 0.06, W if x % 2 else P)
for w, h, z, c in [(4.75, 3.4, 0, K), (4.54, 3.2, 0.15, M), (4.41, 3.07, 0.21, K)]:
    box(0, 3.76, z, w, h, 0.21, c)
for s in [-1, 1]:
    box(2.25 * s, 3.76, 0.33, 0.12, 1.12, 0.1, P)
box(0, 5.6, 0, 2.1, 0.33, 0.36, K)
start("Exit")
box(0, 2.7, 0, 5, 5.4, 0.5, K)
for s in [-1, 1]:
    box(s * 2.27, 2.7, 0.35, 0.22, 5.4, 0.18, P)
box(0, 5.26, 0.34, 4.5, 0.25, 0.19, P)
bar((-1, 2.5), (1, 2.5), 0.27, 0.45, 0.1, W)
for s in [-1, 1]:
    bar((-1, 2.5), (0, 2.5 + s), 0.28, 0.45, 0.1, W)
export("works.glb")
