"""The clock concourse. From the repository root:
blender -b -t 2 -P scripts/harbor/career.py
Moving parts are exported around local pivots. The front faces +Z.
"""

from math import cos, sin, pi, tau
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
from scenery import (
    P,
    K,
    D,
    S,
    M,
    W,
    start,
    face,
    plate,
    box,
    bar,
    arc,
    disk,
    band,
    drum,
    export,
)


def ring(x, y, z, r, w, c, n=64):
    outer = arc(x, y, r, n)
    inner = arc(x, y, r - w, n)
    for i in range(n):
        plate([outer[i], outer[i + 1], inner[i + 1], inner[i]], z, 0, c)


def diamond(x, y, z, r, c):
    plate([(x - r, y), (x, y + r), (x + r, y), (x, y - r)], z, 0, c)


# Glazed train shed. A pair of dark iron arches frames the bright dial.
start("Hall")
box(0, 11, -23, 64, 28, 1, 222)
box(0, 11, 29, 64, 28, 1, 199)
box(0, 22, 3, 60, 0.5, 54, 245)
for s in [-1, 1]:
    box(26 * s, 10, 3, 0.8, 23, 53, 230)
    for y in [2, 6, 11, 16]:
        box(25.4 * s, y, 3, 0.38, 0.31, 53, S)
    for x in [7, 13, 17, 21]:
        box(x * s, 21.5, 3, 0.19, 0.28, 52, M)
    for z in [-18, -9, 0, 9, 18, 27]:
        box(22 * s, 7, z, 1, 15, 1, D)
        box(21.4 * s, 6, z, 0.2, 11, 0.44, P)
        box(22 * s, 1, z, 2, 2, 2, K)
        bar((22 * s, 11), (15 * s, 18), 1, z, 1, K)
        bar((22 * s, 10), (14 * s, 18), 0.12, z, 0.34, P)
        box(15 * s, 17.9, z, 0.42, 6, 0.7, D)
        box(s * 11, 20, z, 22, 0.55, 0.8, D)
        for x in [11, 17]:
            box(x * s, 16.6, z, 0.07, 7, 0.07, K)
            drum(x * s, 13.05, z, 0.65, 0.25, K, 8)
            drum(x * s, 12.55, z, 0.42, 0.8, 255, 8)
            drum(x * s, 12.1, z, 0.52, 0.15, P, 8)
    for y, w, c in [(0.6, 1.2, K), (1.35, 0.22, W), (1.5, 0.13, P)]:
        box(20 * s, y, 4, 0.8, w, 40, c)
for z in [-21.7, 27.9]:
    for x in range(-24, 25, 2):
        box(x, 10, z, 0.115, 22, 0.22, S)
    for y in [5, 8, 11, 14, 17, 20]:
        box(0, y, z + 0.16, 52, 0.13, 0.18, S)
    for x in [-20, -12, -4, 4, 12, 20]:
        for s in [-1, 1]:
            bar((x - 4, 12 + s * 4), (x + 4, 12 - s * 4), 0.21, z + 0.3, 0.18, S)
for s in [-1, 1]:
    for x in [8.5, 17]:
        box(s * x, 11, -19, 1.5, 22, 1, D)
        box(s * x, 11, -18.4, 0.96, 22, 0.3, K)
        box(s * x, 12, -18, 0.27, 15, 0.25, W)
        for y in [4.9, 6.1, 14, 18]:
            box(s * x, y, -19, 2, 0.47, 1.8, S)
        # Swallowtail banners, with a white four-point star.
        a = s * x
        plate(
            [
                (a - 1.32, 17.8),
                (a + 1.32, 17.8),
                (a + 1.32, 7.1),
                (a, 8.45),
                (a - 1.32, 7.1),
            ],
            -16.9,
            0.12,
            P,
        )
        box(a, 17.8, -16.8, 3.14, 0.22, 0.32, K)
        for side in [-1, 1]:
            box(a + side * 1.13, 13, -16.8, 0.052, 9.5, 0.04, W)
        plate(
            [
                (a - 0.93, 11.1),
                (a - 0.19, 11.4),
                (a, 13.1),
                (a + 0.19, 11.4),
                (a + 0.93, 11.1),
                (a + 0.19, 10.8),
                (a, 9.1),
                (a - 0.19, 10.8),
            ],
            -16.78,
            0,
            W,
        )
    for x in [6.62, 6.95]:
        box(s * x, 13, -16.3, 0.085, 17, 0.09, K)
    for a in [1, 2]:
        bar((s * 3, 9 + a), (s * 13, 19 + a), 0.44, -19, 0.6, K)
for r, w, c in [(10, 0.5, K), (9.42, 0.21, S), (8.9, 0.13, P)]:
    band(arc(0, 9, r, 36, 0, pi), w, -17.5, 0.43, c)
box(0, 5.2, -17.7, 48, 0.58, 0.8, D)
box(0, 5, -17.2, 48, 0.16, 0.24, P)

# Enamel face and twelve inset hour indices.
start("Dial")
for z, r, c in [
    (0, 5.35, K),
    (0.52, 5.13, W),
    (0.56, 4.98, K),
    (0.61, 4.71, P),
    (0.65, 4.53, 156),
    (0.69, 4.39, 249),
]:
    disk(0, 0, z, r, c, 80, 1 if not z else 0)
ring(0, 0, 0.73, 3.26, 0.034, M)
for i in range(60):
    a = i * tau / 60
    x, y = cos(a), sin(a)
    r = 3.4 if i % 5 == 0 else 3.92
    bar((x * r, y * r), (x * 4.18, y * 4.18), 0.19 if i % 5 == 0 else 0.074, 0.76, 0, K)
    if i % 15 == 0:
        diamond(x * 3, y * 3, 0.77, 0.22, P)
for i in range(5):
    disk((i - 2) * 0.76, -1.91, 0.79, 0.28, K, 16)
disk(0, 0, 1.13, 0.42, K, 24)
disk(0, 0, 1.15, 0.25, P, 24)
disk(0, 0, 1.16, 0.11, W, 16)

for name, length, width, col in [
    ("Minute", 3.82, 0.14, K),
    ("Hour", 2.78, 0.21, K),
    ("Sweep", 4.12, 0.065, P),
]:
    start(name)
    plate(
        [
            (-width, -0.6),
            (-width, length - 0.43),
            (0, length),
            (width, length - 0.43),
            (width, -0.6),
        ],
        0,
        0.034,
        col,
    )
    if col == P:
        disk(0, -0.72, 0.035, 0.18, P, 14)

start("Wheel")
ring(0, 0, 0, 2.12, 0.38, D, 48)
ring(0, 0, 0.025, 1.89, 0.045, M, 48)
for i in range(18):
    x, y = cos(i * tau / 18), sin(i * tau / 18)
    bar((x * 2.04, y * 2.04), (x * 2.39, y * 2.39), 0.33, 0, 0.23, D)
    if i % 3 == 0:
        bar((0, 0), (x * 1.8, y * 1.8), 0.22, -0.12, 0.17, K)
disk(0, 0, 0, 0.57, D, 18, 0.3)
disk(0, 0, 0.16, 0.33, P, 18)

# The railway is beyond the platform fence, outside the walkable floor.
start("Platform")
box(0, -0.16, 3, 54, 0.3, 52, 198)
for i in range(-8, 9):
    box(i * 2.7, 0.002, 3, 0.026, 0.004, 42, 148)
    box(0, 0.002, i * 2.7, 44, 0.004, 0.026, 148)
for z, d, c in [(-11.8, 0.45, W), (-12.54, 0.84, K), (-13, 0.13, P), (20, 0.52, K)]:
    box(0, 0.012, z, 42, 0.008, d, c)
for x in range(-20, 21):
    box(x, 0.022, -12.54, 0.6, 0.01, 0.15, W)
for x in range(-20, 21, 4):
    box(x, 0.61, -13.15, 0.22, 1.3, 0.34, K)
    box(x, 1.34, -13.15, 0.38, 0.14, 0.44, P)
for y in [0.48, 1.18]:
    box(0, y, -13.15, 41, 0.1, 0.18, D)
for s in [-1, 1]:
    for x, w, c in [(17, 0.1, D), (17.5, 0.26, K), (17.8, 0.09, W), (18.8, 1.8, 153)]:
        box(s * x, 0.011, 4, w, 0.005, 35, c)
    for z in [-6, 5, 15]:
        for y, c in [(0.54, K), (0.73, 115), (1.44, D), (1.7, K)]:
            box(18.8 * s, y, z, 0.84, 0.17, 4.65, c)
        for dz in [-1.65, 1.65]:
            box(18.8 * s, 0.36, z + dz, 0.29, 0.72, 0.33, D)
            box(19.16 * s, 1.1, z + dz, 0.18, 1.2, 0.23, K)


# Inlaid clock on the platform. The five broad north-facing marks mirror the stations.
def inlay(x, z, angle, radius, length, width, y, tone):
    a, b = cos(angle), sin(angle)
    face(
        [
            (
                x + (radius + i * length) * a - j * width * b,
                y,
                z + (radius + i * length) * b + j * width * a,
            )
            for i, j in [(-1, 1), (1, 1), (1, -1), (-1, -1)]
        ],
        tone,
    )


for r, w, c in [(3.14, 0.043, W), (3.71, 0.09, K), (3.99, 0.037, S), (4.24, 0.043, W)]:
    for i in range(72):
        inlay(0, 10, tau * i / 72, r, w, r * 0.044, 0.022, c)
for i in range(60):
    inlay(
        0,
        10,
        tau * i / 60,
        3.39,
        0.19 if i % 5 == 0 else 0.09,
        0.059,
        0.026,
        P if i % 5 == 0 else S,
    )
for s in [-1, 1]:
    for z in [9.7, 10.3]:
        box(s * 11, 0.026, z, 13.5, 0.008, 0.083, W)
    for i in range(6):
        box((6 + i * 1.85) * s, 0.026, 10, 0.74, 0.008, 0.11, S)
    # Ticket validators beside the return gate.
    for x in [6, 12]:
        x *= s
        box(x, 1.65, 21, 3.25, 3.3, 1.1, D)
        box(x, 3.42, 21, 3.53, 0.35, 1.34, P)
        box(x, 2.12, 20.38, 2.7, 1.78, 0.19, K)
        for j in range(3):
            box(x, 1.8 + j * 0.37, 20.26, 1.84 - 0.28 * j, 0.14, 0.12, W)
        box(x, 0.64, 20.3, 1.14, 0.55, 0.3, K)
        box(x, 0.67, 20.13, 0.82, 0.12, 0.02, P)
    box(s * 10, 5.93, 23, 14, 0.24, 0.54, D)
    for x in range(4, 18, 2):
        box(s * x, 5.93, 22.6, 1.36, 0.13, 0.32, W)

start("Express")
for i in range(3):
    x = (i - 1) * 14.4
    box(x, 1.8, 0, 14.25, 2.7, 2.32, W)
    box(x, 3.34, 0, 14.16, 0.41, 2.27, S)
    box(x, 3.61, 0, 12.93, 0.18, 1.75, K)
    box(x, 2.37, 1.19, 14.23, 1.41, 0.14, K)
    box(x, 1.21, 1.19, 14.21, 0.49, 0.11, P)
    box(x, 0.42, 0, 14.32, 0.42, 1.86, D)
    for j in [-5.7, -1.8, 0, 1.8, 5.7]:
        box(x + j, 2.39, 1.28, 1.48, 1.04, 0.04, 86)
        box(x + j, 2.77, 1.31, 1.41, 0.18, 0.02, M)
    for j in [-3.7, 3.7]:
        box(x + j, 1.81, 1.28, 1.8, 2.71, 0.12, K)
        for s in [-1, 1]:
            box(x + j + 0.43 * s, 1.82, 1.37, 0.79, 2.51, 0.08, P)
            box(x + j + 0.43 * s, 2.37, 1.42, 0.58, 0.98, 0.03, K)
        disk(x + j, 0.32, 1, 0.32, K, 12)
for s in [-1, 1]:
    plate(
        [(21.5 * s, 0.59), (23.85 * s, 0.59), (23.48 * s, 1.84), (21.45 * s, 3.48)],
        0,
        2.34,
        P,
    )
    plate([(21.52 * s, 2.08), (22.8 * s, 2.08), (21.52 * s, 3.16)], 1.18, 0.03, K)
    box(23.33 * s, 1.41, 1.19, 0.45, 0.17, 0.04, W)

# A ticket machine with a split-flap date board and a display plinth.
start("Kiosk")
for y, r, h, c in [
    (0.13, 1.89, 0.26, K),
    (0.29, 1.73, 0.09, P),
    (0.63, 1.58, 0.58, D),
    (0.98, 1.67, 0.14, W),
    (1.09, 1.52, 0.09, K),
]:
    drum(0, y, 0, r, h, c, 24)
for s in [-1, 1]:
    box(1.68 * s, 2.35, -0.5, 0.22, 4.6, 0.38, K)
    box(1.68 * s, 2.44, -0.29, 0.085, 3.5, 0.05, P)
box(0, 4.32, -0.5, 4.24, 1.27, 0.48, K)
box(0, 4.98, -0.5, 4.46, 0.13, 0.62, W)
box(0, 3.64, -0.5, 4.24, 0.11, 0.5, P)
for i in [-3, -2, -1, 0, 1, 2]:
    x = i * 0.57 + 0.2 + (0.18 if i > 0 else 0)
    box(x, 4.31, -0.24, 0.52, 0.87, 0.09, D)
    box(x, 4.36, -0.18, 0.52, 0.012, 0.01, K)
for x in [-1.94, 1.94]:
    disk(x, 4.32, -0.24, 0.071, S, 8)

start("Scroll")
plate([(-0.87, 1.58), (0.87, 1.58), (0.87, 3.18), (-0.87, 3.18)], 0, 0.2, W)
for y in [1.58, 3.18]:
    box(0, y, 0.04, 2.1, 0.25, 0.36, M)
    for s in [-1, 1]:
        box(s * 1.04, y, 0.04, 0.18, 0.34, 0.42, K)
for i in range(4):
    box(-0.16, 2.8 - i * 0.24, 0.13, 1.05 if i < 2 else 0.62, 0.076, 0.04, K)
disk(0.53, 1.91, 0.18, 0.34, P, 18, 0.15)
diamond(0.53, 1.91, 0.27, 0.18, W)

start("Mobile")
box(0, 2.36, 0, 1.42, 2.1, 0.36, K)
box(0, 2.39, 0.21, 1.18, 1.52, 0.08, W)
box(0, 2.95, 0.27, 0.94, 0.15, 0.04, M)
for i in range(3):
    box(0.2 * (i - 1), 2.15, 0.28, 0.28, 0.16 + i * 0.23, 0.08, P)
disk(0, 1.48, 0.2, 0.08, W, 10)

start("Compass")
disk(0, 2.34, 0, 1.12, K, 32, 0.36)
disk(0, 2.34, 0.19, 0.98, W)
for i in range(8):
    x, y = cos(i * pi / 4), sin(i * pi / 4)
    bar((x * 0.78, 2.34 + y * 0.78), (x * 0.94, 2.34 + y * 0.94), 0.074, 0.22, 0, K)
for s in [-1, 1]:
    plate(
        [(-0.25, 2.48), (0.25, 2.2), (0.54 * s, 2.34 + 0.79 * s)],
        0.24,
        0.07,
        P if s > 0 else K,
    )
disk(0, 2.34, 0.29, 0.13, K, 14)

start("Meter")
box(0, 2.07, 0, 2.4, 1.02, 0.6, K)
disk(0, 2.32, 0, 1.14, K, 32, 0.54)
disk(0, 2.32, 0.31, 0.96, W)
for i in range(9):
    a = pi * i / 8
    bar(
        (0.65 * cos(a), 2.32 + 0.65 * sin(a)),
        (0.9 * cos(a), 2.32 + 0.9 * sin(a)),
        0.082,
        0.34,
        0,
        K,
    )
bar((0, 2.32), (0.62, 2.92), 0.122, 0.36, 0.05, P)
disk(0, 2.32, 0.42, 0.16, K, 12)
box(0, 1.89, 0.4, 1.48, 0.34, 0.28, D)
for i in [-1, 0, 1]:
    disk(i * 0.36, 1.89, 0.55, 0.083, P, 10)

start("Console")
box(0, 2.54, 0, 2.58, 1.5, 0.38, K)
box(0, 2.54, 0.22, 2.31, 1.25, 0.12, D)
for i, h in enumerate([0.28, 0.57, 0.85, 0.36, 1, 0.72, 0.4, 0.63, 0.88]):
    box((i - 4) * 0.224, 2.04 + h / 2, 0.31, 0.13, h, 0.08, P if i in [2, 4, 8] else W)
box(0, 1.55, 0.24, 2.56, 0.42, 0.88, K)
for i in range(6):
    box((i - 2.5) * 0.37, 1.55, 0.72, 0.21, 0.17, 0.08, P if i < 2 else W)

start("Return")
for s in [-1, 1]:
    box(s * 2.21, 2.53, 0, 0.56, 5.06, 1, D)
    box(s * 1.89, 2.35, 0, 0.13, 4.7, 1.1, P)
    box(s * 2.28, 2.53, 0.53, 0.19, 5.06, 0.12, W)
box(0, 5.09, 0, 5.08, 1.38, 1, K)
box(0, 5.85, 0, 5.26, 0.17, 1.16, P)
# Return arrow and a small house on both sides.
for s in [-1, 1]:
    z = s * 0.54
    plate(
        [(-0.23, 4.76), (0.42, 4.76), (0.42, 5.19), (0.09, 5.5), (-0.23, 5.19)], z, 0, W
    )
    bar((-0.4, 5.17), (0.09, 5.62), 0.1, z, 0, W)
    bar((0.09, 5.62), (0.58, 5.17), 0.1, z, 0, W)
    box(0.09, 4.88, s * 0.56, 0.21, 0.28, 0.01, K)
    for y in [4.78, 5.46]:
        bar((s * 1.15, y), (s * 1.57, 5.12), 0.16, z, 0, P)
export("career.glb")
