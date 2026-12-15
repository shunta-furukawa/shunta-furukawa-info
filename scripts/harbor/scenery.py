"""Shared Y-up geometry and vertex-color export for harbor rooms."""

import bpy
from mathutils import Vector
from math import pi, cos, sin, tau
from pathlib import Path
from collections import defaultdict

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


def export(filename):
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
        filepath=str(out / filename),
        export_format="GLB",
        export_normals=False,
        export_texcoords=False,
        export_materials="NONE",
        export_vertex_color="ACTIVE",
        export_yup=True,
        export_animations=False,
    )
