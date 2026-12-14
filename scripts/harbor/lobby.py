"""Blender 4.3+ source for the ferry terminal. Run from the repository root:
blender -b -t 2 -P scripts/harbor/lobby.py
Coordinates below use the game's Y-up system. The player is 3.2 units tall.
"""

import bpy
from mathutils import Vector
from math import pi, cos, sin, tau
from pathlib import Path
from random import Random
from collections import defaultdict

rng = Random(17)
bpy.ops.wm.read_factory_settings(use_empty=True)
out = Path(__file__).resolve().parents[2] / "themes/shunta-furukawa-info/assets/models"
out.mkdir(parents=True, exist_ok=True)
# Palette values are sRGB. Negative values are multiplied by the live theme.
P = -255
K = 32
D = 56
S = 113
M = 170
W = 244
bins = defaultdict(lambda: [[], [], []])


def start(node):
    global name
    name = node


def face(points, c, brightness=1):
    verts, fs, colors = bins[name + ("_Pink" if c < 0 else "")]
    f = []
    for x, y, z in points:
        f.append(len(verts))
        verts.append((x, -z, y))
        g = min(1, abs(c) * brightness / 255)
        colors.append(
            (g, g, g, 1)
            if c < 0
            else (g * 0.986, g * 0.982, min(1, g * 1.01 + 0.015), 1)
        )
    fs.append(f)


def plate(path, z, depth, c):
    # Extruded outline, counter-clockwise viewed from the plaza.
    if sum(x * v - y * u for (x, y), (u, v) in zip(path, path[1:] + path[:1])) < 0:
        path = path[::-1]
    front = [(x, y, z + depth / 2) for x, y in path]
    face(front, c)
    if not depth:
        return
    back = [(x, y, z - depth / 2) for x, y in path]
    face(back[::-1], c, 0.78)
    for i, (x, y) in enumerate(path):
        j = (i + 1) % len(path)
        a, b = path[j]
        normal = Vector((b - y, x - a)).normalized()
        face(
            [back[i], back[j], front[j], front[i]],
            c,
            0.71 + 0.30 * normal.y - 0.095 * normal.x,
        )


def box(x, y, z, w, h, d, c):
    a, b = w / 2, h / 2
    plate([(x - a, y - b), (x + a, y - b), (x + a, y + b), (x - a, y + b)], z, d, c)


def bar(a, b, width, z, d, c):
    x, y = a
    u, v = b
    dx, dy = Vector((v - y, x - u)).normalized() * width * 0.5
    plate(
        [(x + dx, y + dy), (u + dx, v + dy), (u - dx, v - dy), (x - dx, y - dy)],
        z,
        d,
        c,
    )


def arc(x, y, r, n=32, a=0, b=tau):
    return [
        (x + r * cos(a + (b - a) * i / n), y + r * sin(a + (b - a) * i / n))
        for i in range(n + 1)
    ]


def disk(x, y, z, r, c, n=32, depth=0):
    plate(arc(x, y, r, n)[:-1], z, depth, c)


def band(path, width, z, d, c):
    for a, b in zip(path, path[1:]):
        bar(a, b, width, z, d, c)


def drum(x, y, z, r, h, c, n=24):
    bottom = [(a, y - h / 2, b) for a, b in arc(x, z, r, n)[:-1]]
    top = [(a, y + h / 2, b) for a, b in arc(x, z, r, n)[:-1]]
    face(top[::-1], c, 1.08)
    for i in range(n):
        j = (i + 1) % n
        a = (i + 0.5) * tau / n
        face(
            [bottom[j], bottom[i], top[i], top[j]],
            c,
            0.71 + 0.23 * sin(a) - 0.16 * cos(a),
        )


def column(x, z, h):
    for r, y, l, c in [
        (0.61, 0.22, 0.44, K),
        (0.55, 0.5, 0.14, M),
        (0.42, h / 2, 0.0 + h - 0.9, W),
        (0.52, h - 0.47, 0.2, S),
        (0.62, h - 0.22, 0.34, W),
    ]:
        drum(x, y, z, r, l, c, 12)


def pediment(i):
    # Each arch has a usable 4.3 by 4.4 opening, a lit inner reveal and deep jambs.
    for s in (-1, 1):
        box(s * 3.18, 2.55, 0, 1.93, 5.1, 2.9, D if i != 1 else M)
        box(s * 3.18, 0.24, 0, 2.05, 0.48, 3.3, 45)
        box(s * 3.22, 4.67, 0, 2.12, 0.26, 3.28, W)
        box(s * 2.32, 2.16, 1.53, 0.26, 4.32, 0.18, K)
        box(s * 2.26, 1.95, 1.66, 0.105, 3.9, 0.09, P)
        box(s * 2.19, 2, 0, 0.07, 4, 2.63, -187)
        box(s * 2.55, 2.05, 1.54, 0.18, 4.10, 0.09, W)
        box(s * 3.22, 2.3, -1.54, 1.67, 4.24, 0.2, M)
        bar((2.24 * s, 3.84), (1.57 * s, 4.61), 0.25, 1.66, 0.15, P)
        plate([(s * 2.25, 3.75), (s * 2.25, 4.65), (s * 1.43, 4.65)], 0, 3.1, D)
    box(0, 5.69, 0, 8.34, 2.17, 3.06, K)
    box(0, 4.58, 1.64, 3.3, 0.22, 0.16, P)
    box(0, 4.96, 1.57, 3.45, 0.115, 0.14, P)
    box(0, 6.84, 0, 8.52, 0.25, 3.28, S)
    box(0, 7.04, 0, 8.65, 0.19, 3.39, W)


start("Career")
pediment(0)
plate(
    [
        (-4.05, 6.88),
        (-4.05, 7.6),
        (-3.06, 8.55),
        (3.06, 8.55),
        (4.05, 7.6),
        (4.05, 6.88),
    ],
    0,
    2.8,
    D,
)
for s in (-1, 1):
    for x in (2.91, 3.84):
        box(x * s, 3.71, 1.58, 0.35, 6.68, 0.41, W)
        box(x * s, 6.84, 1.56, 0.53, 0.6, 0.61, M)
    box(3.36 * s, 2.72, 1.86, 0.39, 1.85, 0.49, K)
    box(3.36 * s, 2.72, 2.13, 0.23, 1.54, 0.11, 255)
    box(3.36 * s, 7.6, 0.18, 0.25, 2.26, 3.52, W)
    box(3.36 * s, 8.83, 0.18, 0.48, 0.24, 3.62, K)
disk(0, 8.71, 0, 2.19, K, 44, 3.3)
disk(0, 8.71, 1.68, 2.04, S, 44)
disk(0, 8.71, 1.71, 1.90, W, 44)
for a in range(12):
    u, v = cos(a * pi / 6), sin(a * pi / 6)
    bar((1.53 * u, 8.71 + 1.53 * v), (1.82 * u, 8.71 + 1.82 * v), 0.118, 1.74, 0, K)
bar((0, 8.71), (-0.83, 9.44), 0.15, 1.79, 0, K)
bar((0, 8.71), (1.1, 9.8), 0.1, 1.80, 0, K)
bar((0.14, 8.96), (-0.69, 7.29), 0.065, 1.82, 0, P)
disk(0, 8.71, 1.85, 0.18, K, 14)
disk(0, 8.71, 1.86, 0.11, P, 12)

start("Works")
pediment(1)
for s in (-1, 1):
    column(3.34 * s, 1.87, 6.86)
    column(3.34 * s, -1.7, 6.86)
for z, w, y, c in [(0, 4.61, 10, W), (1.83, 3.96, 9.58, D), (1.89, 3.29, 9.22, 75)]:
    plate([(-w, 7.05), (w, 7.05), (0, y)], z, 3.57 if not z else 0.07, c)
box(0, 8.23, 2.02, 2.72, 1.86, 0.13, W)
box(0, 8.23, 2.12, 2.47, 1.61, 0.11, K)
plate([(-1, 7.68), (-0.22, 8.49), (0.13, 8.16), (0.5, 8.56), (1, 7.68)], 2.2, 0, W)
disk(-0.69, 8.68, 2.21, 0.19, P, 16)

start("Skills")
pediment(2)
hexagon = arc(0, 9.10, 2.63, 6)[:-1]
plate(hexagon, 0, 3.6, W)
plate(arc(0, 9.10, 2.34, 6)[:-1], 1.82, 0.25, D)
plate(arc(0, 9.10, 2.09, 6)[:-1], 1.98, 0.15, K)
for s in (-1, 1):
    path = [(s * 3.04, 0.2), (s * 4.89, 4.85), (s * 2.26, 9.0)]
    band(path, 1.15, 0.3, 2.54, S)
    band(path, 0.84, 1.66, 0.15, K)
    band([(s * 3.51, 6.94), (s * 4.33, 5.66)], 0.36, 1.79, 0.1, P)
    for x, y in [(3.21, 1.06), (4.89, 4.85), (3.03, 7.66)]:
        disk(s * x, y, 1.85, 0.21, M, 6, 0.1)
    bar((s * 2.67, 4.72), (s * 3.29, 3.77), 0.42, 1.82, 0.14, M)
    box(s * 3.29, 1.96, 1.88, 0.38, 3.78, 0.16, M)
gear = []
for j in range(8):
    for delta, r in [
        (-0.16, 1.06),
        (-0.16, 1.41),
        (0.16, 1.41),
        (0.16, 1.06),
        (0.38, 1.06),
    ]:
        a = j * pi / 4 + delta
        gear.append((cos(a) * r, 9.10 + sin(a) * r))
plate(gear, 2.13, 0.14, W)
disk(0, 9.10, 2.24, 0.52, K, 24)

start("Feed")
pediment(3)
for s in (-1, 1):
    for y, r, h, c in [
        (2.26, 1.18, 4.48, W),
        (0.24, 1.34, 0.45, D),
        (5.43, 1.3, 1.92, K),
        (5.86, 1.34, 0.22, P),
        (6.51, 1.42, 0.34, W),
    ]:
        drum(s * 3.82, y, 0.85, r, h, c, 18)
    bar((s * 1.17, 7.32), (0, 10.55), 0.25, 0, 0.34, K)
    for j in (0, 1):
        a, b = (-0.83, 0.83) if s == 1 else (pi - 0.83, pi + 0.83)
        band(arc(0, 10.39, 1.22 + 0.78 * j, 10, a, b), 0.21, 0.2, 0.14, P)
for j in range(3):
    w = 0.98 - j * 0.29
    bar((-w, 7.65 + j * 0.7), (w, 7.65 + j * 0.7), 0.12, 0.21, 0.14, K)
    bar(
        ((-1) ** j * w, 7.65 + j * 0.7),
        ((-1) ** (j + 1) * (w - 0.29), 8.35 + j * 0.7),
        0.13,
        0.24,
        0.12,
        K,
    )
disk(0, 10.39, 0.18, 0.32, P, 16, 0.34)
drum(0, 7.25, 0, 2.86, 0.71, D)
drum(0, 7.29, 0, 2.91, 0.28, P)
drum(0, 7.66, 0, 3.08, 0.23, W)

start("Play")
pediment(4)
outline = (
    [(-4.33, 4.72), (-4.33, 6.41)]
    + arc(-2.75, 6.41, 1.58, 7, pi, pi / 2)[1:]
    + arc(0, 7.96, 2.69, 16, pi, 0)
    + arc(2.75, 6.41, 1.58, 7, pi / 2, 0)
    + [(4.33, 4.72)]
)
plate(outline, 0, 3.54, P)
plate([(x * 0.916, 4.96 + (y - 4.72) * 0.90) for x, y in outline], 1.84, 0.15, K)
box(0, 6.42, 1.93, 5.9, 2.15, 0.12, K)
for x, y in outline[1:-1:2]:
    disk(0.963 * x, 5 + (y - 5) * 0.958, 1.98, 0.15, 255, 10)
for j in range(-7, 8):
    box(0.55 * j, 4.85, 2, 0.55, 0.56, 0.53, P if j % 2 else W)
    if abs(j) < 6:
        disk(j * 0.54, 5.45, 2.06, 0.092, W, 8)
plate(
    [
        (-1.59, 7.98),
        (-1.26, 9.2),
        (-0.85, 9.41),
        (0.85, 9.41),
        (1.26, 9.2),
        (1.59, 7.98),
        (1.38, 7.69),
        (1.06, 7.69),
        (0.61, 8.07),
        (-0.61, 8.07),
        (-1.06, 7.69),
        (-1.38, 7.69),
    ],
    2,
    0.18,
    W,
)
for u, v in [(0.19, 0.76), (0.76, 0.19)]:
    box(-0.79, 8.68, 2.11, u, v, 0.02, K)
for u, v in [(0, 0.25), (0, -0.25), (0.25, 0), (-0.25, 0)]:
    disk(0.79 + u, 8.68 + v, 2.13, 0.14, K, 10)

start("Needle")
for s, c in [(1, P), (-1, 48)]:
    for j in range(4):
        a = j * pi / 2
        face(
            [
                (0, 1.01 * cos(a), 0.75 * sin(a)),
                (0, 1.01 * cos(a + pi / 2), 0.75 * sin(a + pi / 2)),
                (3.45 * s, 0, 0),
            ],
            c,
            [1, 0.68, 0.50, 0.87][j],
        )
# An oblique planetary orbit around the needle.
for j in range(72):
    corners = []
    for k, r in [(j, 1), (j + 1, 1), (j + 1, 0.938), (j, 0.938)]:
        a = tau * k / 72
        corners.append((r * 4.2 * cos(a), 0.66 * r * sin(a), 3.5 * r * sin(a)))
    face(corners, W, 0.93 + 0.07 * cos(a))
start("Dial")
for y, r, h, c in [
    (0.14, 4.52, 0.28, K),
    (0.31, 4.37, 0.1, P),
    (0.44, 4.25, 0.17, D),
    (0.535, 4.13, 0.04, W),
    (0.565, 3.82, 0.025, K),
    (0.595, 3.76, 0.024, 52),
    (0.64, 0.58, 0.12, W),
    (1.46, 0.095, 1.62, P),
]:
    drum(0, y, 0, r, h, c, 64 if r > 2 else 12)
for j in range(16):
    a = tau * j / 16
    for s in [-1, 1]:
        b = a + s * 0.18
        r = [3.71, 1.97, 2.72, 1.97][j % 4]
        face(
            [
                (0, 0.62, 0),
                (r * sin(a), 0.62, r * cos(a)),
                (0.88 * sin(b), 0.62, 0.88 * cos(b)),
            ],
            W if s == 1 else M,
        )

start("Pier")
for j in range(80):
    a = tau * j / 80
    x, z = 24.4 * sin(a), 24.4 * cos(a)
    box(x, 0.81, z, 0.132, 1.62, 0.132, K)
    if j % 4 == 0:
        box(x, 1.76, z, 0.32, 0.48, 0.32, W)
        box(x, 2.05, z, 0.39, 0.12, 0.39, K)
for r, h, c, d in [
    (24.4, 1.51, K, 0.13),
    (24.4, 0.73, S, 0.065),
    (24.4, 0.16, D, 0.16),
    (23.9, 0.012, S, 0.25),
]:
    for j in range(96):
        a, b = tau * j / 96, tau * (j + 1) / 96
        for u, v in [(h + d / 2, h - d / 2)]:
            face(
                [
                    (r * sin(a), u, r * cos(a)),
                    (r * sin(b), u, r * cos(b)),
                    (r * sin(b), v, r * cos(b)),
                    (r * sin(a), v, r * cos(a)),
                ],
                c,
            )
        face(
            [
                ((r + t * d / 2) * sin(k), h + d / 2, (r + t * d / 2) * cos(k))
                for t, k in [(1, a), (1, b), (-1, b), (-1, a)]
            ],
            c,
        )
# White steel ribs over the terminal. Keep the horizon clear.
for z, r in [(-4, 26), (7, 25.8), (15, 23.7)]:

    def rib(a, k, t):
        return (cos(a) * (r + k), sin(a) * (14 + k), z + t)

    for j in range(36):
        a, b = j * pi / 36, (j + 1) * pi / 36
        for k, t, l, u, c in [
            (-0.7, 0.96, 0.7, 0.96, W),
            (-0.7, -0.96, -0.7, 0.96, M),
            (0.7, -0.96, -0.7, -0.96, W),
        ]:
            face(
                [rib(a, k, t), rib(a, l, u), rib(b, l, u), rib(b, k, t)],
                c,
                0.88 + 0.12 * cos(a),
            )
        if j % 3 == 1:
            face(
                [
                    rib(a + 0.01, -0.72, -0.19),
                    rib(a + 0.01, -0.72, 0.19),
                    rib(b - 0.01, -0.72, 0.19),
                    rib(b - 0.01, -0.72, -0.19),
                ],
                P,
            )
for j in range(1, 14):
    a = j * pi / 14
    box(25 * cos(a), 14 * sin(a) + 0.15, 5.5, 0.46, 0.58, 20, W)

start("Banner")
drum(0, 4, 0, 0.113, 8, K, 8)
box(0, 8, 0, 2.02, 0.15, 0.15, K)
plate([(-0.71, 7.88), (0.71, 7.88), (0.71, 3.73), (0, 4.38), (-0.71, 3.73)], 0, 0.08, P)
for i in range(2):
    bar((-0.44, 5.97 + i * 0.42), (0.44, 6.52 + i * 0.42), 0.16, 0.057, 0, W)
drum(0, 0.34, 0, 0.34, 0.68, D, 8)

start("Garden")
drum(0, 0.57, 0, 2.31, 1.14, W)
drum(0, 0.17, 0, 2.34, 0.32, K)
drum(0, 1.17, 0, 2.37, 0.14, D)
drum(0, 1.27, 0, 2.24, 0.08, M)
drum(0, 2.74, 0, 0.22, 3.13, D, 9)


def blossom(x, y, z, r, c):
    pts = [(x + r * cos(j * tau / 5), y, z + r * sin(j * tau / 5)) for j in range(5)]
    for j in range(5):
        for s in [-1, 1]:
            face(
                [pts[j - 1], pts[j], (x, y + s * r * 0.86, z)],
                c,
                rng.uniform(0.70, 1) if s == 1 else rng.uniform(0.44, 0.71),
            )


for j in range(6):
    a = tau * j / 6
    x, y, z = 1.44 * cos(a), 4.86 + rng.random(), 1.44 * sin(a)
    bar((0, 2.75), (x, y), 0.24, z / 2, 0.2, D)
    blossom(x, y, z, 1.52, -211)
    for _ in range(14):
        blossom(
            x + rng.uniform(-1.32, 1.32),
            y + rng.uniform(-0.48, 1.18),
            z + rng.uniform(-1.27, 1.27),
            rng.uniform(0.35, 0.96),
            rng.choice([P, P, -206, -233, W]),
        )
for j in range(26):
    a = tau * j / 26
    blossom(
        1.64 * cos(a), 1.41, 1.64 * sin(a), rng.uniform(0.36, 0.63), rng.choice([P, W])
    )

start("Ferry")
plate([(-7, 0.01), (5, 0.01), (7, 1.64), (-7.5, 1.64)], 0, 3.48, W)
box(-0.3, 0.34, 0, 13, 0.57, 3.52, K)
box(-1.22, 2.28, 0, 10.92, 1.61, 3.1, W)
box(-1.22, 2.28, 0, 10.95, 0.6, 3.16, D)
box(-1.22, 3.29, 0, 11.45, 0.27, 3.45, M)
box(0.8, 3.94, 0, 5.75, 1.18, 2.7, W)
box(0.8, 3.93, 0, 5.88, 0.67, 2.76, K)
box(-3.71, 4.18, 0, 2.35, 1.78, 2, P)
box(-3.71, 5.19, 0, 2.36, 0.35, 2, K)
box(0, 5.42, 0, 0.12, 2.56, 0.12, K)
for j in range(11):
    box(-6.5 + j * 1.015, 2.27, 0, 0.126, 0.79, 3.24, W)

start("Coast")
for j in range(60):
    a = tau * j / 60
    x, z = 107 * sin(a), 107 * cos(a)
    if -52 < x < 8 and z < 0:
        continue
    h = 3 + 6 * sin(3 * a) + rng.uniform(1, 10)
    box(x, h / 2 - 5, z, 16, h + 6, 15, 115)
    for i in range(rng.randint(1, 3)):
        height = rng.uniform(2, 17)
        dx, dz = x + rng.uniform(-6, 6), z + rng.uniform(-6, 6)
        box(dx, h + height / 2 - 2, dz, 5, height, 5, rng.choice([125, 172, W]))
        if i == 0:
            box(dx, h + height - 1.6, dz, 4, 0.85, 4, S)
            box(dx, h + height - 0.73, dz, 2, 0.9, 2, P)
for j in range(9):
    x = -65 + j * 8
    box(x, 0.07, -80, 1.62, 13, 3, M)
    box(x, 6.47, -80, 8.1, 0.85, 3, W)
    band(arc(x + 4, 1.73, 4, 10, 0, pi), 0.69, -80, 1.93, S)
for x in [-58, -10, 38]:
    box(x, 9, -89, 2.64, 22, 3, W)
    box(x, 20, -89, 3, 4, 3, P)
    box(x, 23, -89, 1, 7, 1, W)
for x in [-48, 27]:
    box(x, 9, -68, 0.78, 23, 1.82, W)
    box(x, 19, -68, 1, 0.85, 2, P)
    for sign in [-1, 1]:
        for j in range(4):
            bar((x, 18 - j * 2), (x + sign * (14 - j * 3), 6.5), 0.095, -68, 0.1, W)
box(0, 6, -68, 140, 0.85, 3, M)

# Convert the batched faces to editable Blender objects. Bake the tonal variation
# into vertex colors so the browser need not relight the entire port each frame.
for node, (verts, faces, colors) in bins.items():
    mesh = bpy.data.meshes.new(node)
    indices = {}
    tones = []
    compact = []
    for i, (position, col) in enumerate(zip(verts, colors)):
        key = (position, tuple(round(v * 255) for v in col))
        if key not in indices:
            indices[key] = len(indices)
            tones.append(col)
        compact.append(indices[key])
    mesh.from_pydata(
        [key[0] for key in indices], [], [[compact[i] for i in f] for f in faces]
    )
    colors = tones
    mesh.update()
    attr = mesh.color_attributes.new(name="Tone", type="BYTE_COLOR", domain="POINT")
    for v, color in zip(attr.data, colors):
        v.color_srgb = color
    obj = bpy.data.objects.new(node, mesh)
    bpy.context.collection.objects.link(obj)
    obj.select_set(True)

bpy.ops.export_scene.gltf(
    filepath=str(out / "lobby.glb"),
    export_format="GLB",
    export_normals=False,
    export_texcoords=False,
    export_materials="NONE",
    export_vertex_color="ACTIVE",
    export_yup=True,
    export_animations=False,
)
