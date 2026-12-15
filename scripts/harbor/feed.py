"""Rooftop receiver. Run blender -b -t 2 -P scripts/harbor/feed.py."""

from math import sin, cos, pi, tau
from pathlib import Path
import sys, random

sys.path.insert(0, str(Path(__file__).resolve().parent))
from scenery import (
    start,
    export,
    P,
    K,
    S,
    M,
    W,
    D,
    box,
    face,
    arc,
    bar,
    disk,
    plate,
    drum,
    band,
)

rng = random.Random(51)
start("Sky")
for i in range(265):
    a = rng.random() * tau
    x, z = 58 * cos(a), 58 * sin(a)
    r = rng.choice([0.055, 0.09, 0.18])
    y = rng.uniform(2, 32)
    face(
        [
            (x + r * cos(t) * sin(a), y + 1.4 * r * sin(t), z - r * cos(t) * cos(a))
            for t in (0, pi / 2, pi, pi * 1.5)
        ],
        rng.choice([W, M, W, P]),
    )
disk(-20, 15, -42, 6, W, 72)
for row in range(3):
    for i in range(32):
        a = i * tau / 32
        r = 48 - row * 8
        x, z = r * cos(a), r * sin(a)
        h = rng.uniform(4, 13) - row * 3
        tip = (x, h, z)
        l = (x - 10 * sin(a), -5, z + 10 * cos(a))
        u = (x + 10 * sin(a), -5, z - 10 * cos(a))
        foot = (x - 3 * cos(a), -5, z - 3 * sin(a))
        for pt, tone in [(l, 122 - row * 33), (u, 90 - row * 27)]:

            def blend(p, t):
                return tuple(a + t * (b - a) for a, b in zip(tip, p))

            face([pt, blend(pt, 0.29), blend(foot, 0.17), foot], tone)
            face([blend(pt, 0.29), tip, blend(foot, 0.17)], tone + 74)
start("Roof")
drum(0, -0.24, 2, 17.9, 0.44, 194, 72)
for i in range(48):
    a = i * tau / 48

    def point(t, r, y):
        return (r * sin(t), y, 2 + r * cos(t))

    drum(*point(a, 17.47, 0.89), 0.1, 1.83, D, 8)
    for y in [0.44, 1.5]:
        face(
            [
                point(a, 17.45, y),
                point(a + tau / 48, 17.45, y),
                point(a + tau / 48, 17.45, y + 0.12),
                point(a, 17.45, y + 0.12),
            ],
            K,
        )
    for r, c in [(16.6, K), (16.17, P), (11.7, S), (5.2, S)]:
        face(
            [
                point(a, r, 0),
                point(a + 0.124, r, 0),
                point(a + 0.124, r + 0.14, 0),
                point(a, r + 0.14, 0),
            ],
            c,
        )
    if i % 3 == 0:
        drum(*point(a, 17.47, 1.86), 0.18, 0.3, P, 10)
for s in [-1, 1]:
    for x, y in [(13, 9), (9.6, 6)]:
        for u in [-1, 1]:
            bar((x * s + u * 1.16, 0), (x * s + u * 0.28, y), 0.21, -7, 0.33, K)
        for i in range(y):
            w = 1.16 - i * 0.88 / y
            bar((x * s - w, i), (x * s + w - 0.1, i + 1), 0.12, -7, 0.2, W)
            bar((x * s + w, i), (x * s - w + 0.1, i + 1), 0.12, -7, 0.2, M)
        box(x * s, y, -7, 0.19, 4, 0.23, P)
        disk(x * s, y + 2, -7, 0.27, W, 16, 0.24)
        for h in [y - 0.7, y - 0.24, y + 0.22]:
            box(x * s, h, -7, 2.5, 0.18, 0.22, P)
    for i in range(3):
        box(s * (12 + i), 0.8, -3, 1, 1.6, 1.7, S)
        box(s * (12 + i), 1.7, -3, 0.96, 0.24, 1.7, K)
for r, y, h, c in [
    (4, 0.25, 0.5, K),
    (3.8, 0.6, 0.23, P),
    (3.55, 1, 0.61, W),
    (2.74, 1.66, 0.84, D),
    (2.48, 2.1, 0.23, P),
]:
    drum(0, y, -10, r, h, c, 48)
for s in [-1, 1]:
    bar((s * 1.8, 2), (s * 0.8, 7), 0.92, -10, 1.7, K)
    bar((s * 1.8, 2), (s * 0.8, 7), 0.5, -9.09, 0.2, W)
start("Dish")


# Bowl rings around the local Z axis. The receiver looks up from the roof.
def bowl(r, a):
    return (r * sin(a), r * cos(a), r * r * 0.067)


for i in range(40):
    a = i * tau / 40
    b = (i + 1) * tau / 40
    for r, v in [
        (0, 1.4),
        (1.4, 2.8),
        (2.8, 4.2),
        (4.2, 5.65),
        (5.65, 5.88),
        (5.88, 6.16),
    ]:
        verts = [bowl(v, a), bowl(v, b), bowl(r, b)]
        if r:
            verts.append(bowl(r, a))
        face(
            verts,
            P if r == 5.65 else K if r == 5.88 else (W if i % 2 else 218),
            0.8 + 0.16 * cos(a),
        )
    if i % 5 == 0:
        p = bowl(5.65, a)
        face([p, bowl(5.65, a + 0.031), (0.14, 0.08, 5.4), (-0.14, -0.08, 5.4)], D)
disk(0, 0, 0.26, 1.1, K, 32, 0.3)
disk(0, 0, 5.34, 0.83, D, 32, 1)
disk(0, 0, 5.92, 0.69, P)
disk(0, 0, 5.98, 0.33, W)
start("Waves")
for s in [0, pi]:
    for r in [1.41, 2.21, 3.01]:
        band(arc(0, 0, r, 18, s - 0.81, s + 0.81), 0.22, 6, 0.13, P)
start("Radio")
for y, r, h, c in [
    (0.2, 2, 0.4, K),
    (0.52, 1.83, 0.25, P),
    (0.98, 1.55, 0.7, W),
    (1.42, 1.7, 0.22, K),
]:
    drum(0, y, 0, r, h, c, 36)
box(0, 2.53, 0, 4.44, 2.14, 1.7, K)
box(0, 2.53, 0.87, 4.22, 1.96, 0.18, W)
box(0, 2.76, 1, 3.85, 1.07, 0.12, K)
for s in [-1, 1]:
    disk(s * 1.72, 1.91, 1.04, 0.285, D, 16, 0.23)
    box(s * 1.72, 2.03, 1.21, 0.064, 0.19, 0.1, P)
    bar((s * 1.6, 3.5), (s * 2.26, 5.23), 0.079, -0.4, 0.18, K)
    disk(s * 2.26, 5.23, -0.4, 0.14, P, 12, 0.1)
for i in range(-9, 10):
    box(i * 0.14, 1.88, 1.03, 0.077, 0.33, 0.13, D)
start("Gate")
for s in [-1, 1]:
    box(s * 2, 2, 0, 0.32, 4, 0.5, K)
    box(s * 2, 2, 0.28, 0.19, 4, 0.12, P)
box(0, 4, 0, 4.33, 0.95, 0.6, K)
export("feed.glb")
