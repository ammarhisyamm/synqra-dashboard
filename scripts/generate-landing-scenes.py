"""Draws the landing page background scenes (public/site/scene-*.webp).

Original procedural artwork: layered ridges, mist and film grain, one scene per
time of day. Needs numpy and Pillow. Run: python3 scripts/generate-landing-scenes.py
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

OUT = Path(__file__).resolve().parent.parent / 'public' / 'site'


def rgb(value):
    return np.array([int(value[i:i + 2], 16) for i in (1, 3, 5)], dtype=np.float32) / 255


def smooth_noise(rng, height, width, cells_y, cells_x):
    grid = rng.random((cells_y + 3, cells_x + 3)).astype(np.float32)
    image = Image.fromarray(grid).resize((width, height), Image.BICUBIC)
    return np.asarray(image)


def fbm(rng, height, width, cells_y, cells_x, octaves=5):
    total = np.zeros((height, width), dtype=np.float32)
    amplitude, norm = 1.0, 0.0
    for octave in range(octaves):
        total += amplitude * smooth_noise(rng, height, width, cells_y * 2 ** octave, cells_x * 2 ** octave)
        norm += amplitude
        amplitude *= 0.5
    return total / norm


def gradient(stops, t):
    positions = [p for p, _ in stops]
    colours = np.stack([rgb(c) for _, c in stops])
    return np.stack([np.interp(t, positions, colours[:, i]) for i in range(3)], axis=-1)


def scene(name, seed, sky, far, near, glow, sun, size=(2000, 1200), horizon=0.42, stars=False, blur=0):
    rng = np.random.default_rng(seed)
    width, height = size
    yy, xx = np.mgrid[0:height, 0:width].astype(np.float32)
    u, v = xx / width, yy / height
    image = gradient(sky, v / (horizon + 0.22)).astype(np.float32)

    # Soft light around the sun, then long thin clouds.
    distance = np.sqrt(((u - sun[0]) * width / height) ** 2 + (v - sun[1]) ** 2)
    light = np.exp(-(distance / 0.34) ** 2)[..., None]
    image += (rgb(glow) - image) * light * 0.75
    clouds = fbm(rng, height, width, 9, 3, 5)
    clouds = np.clip((clouds - 0.52) * 4.2, 0, 1) * np.clip(1.2 - v / horizon, 0, 1)
    image += (rgb(glow) - image) * clouds[..., None] * 0.42

    if stars:
        field = rng.random((height, width))
        mask = (field > 0.99965) & (v < horizon)
        halo = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.1))
        image += (np.asarray(halo, dtype=np.float32) / 255 * 3.2 * (1 - v / horizon).clip(0, 1))[..., None]

    layers = 7
    for index in range(layers):
        depth = index / (layers - 1)
        base = horizon + depth ** 1.25 * (0.94 - horizon)
        cells = int(3 + 4 * (1 - depth))
        crest = fbm(rng, 4, width, 1, cells, 6)[1]
        crest = base - (crest - 0.5) * (0.34 - 0.12 * depth)
        below = v - crest[None, :]
        cover = np.clip(below * height, 0, 1)[..., None]
        colour = rgb(far) + (rgb(near) - rgb(far)) * depth ** 0.85
        # Relief: light one side of a stretched noise field.
        relief = fbm(rng, height, width, 7, int(9 + depth * 8), 5)
        slope = np.gradient(relief, axis=1) * width / 14
        side = np.sign(sun[0] - 0.5) or 1
        lit = np.clip(slope * side, -1, 1)[..., None]
        body = colour * (1 + lit * (0.16 + 0.12 * depth))
        rim = np.exp(-np.clip(below, 0, None) / 0.018)[..., None] * light ** 0.5
        body = body + (rgb(glow) - body) * rim * 0.3
        mist = np.clip(below / 0.22, 0, 1)[..., None] * (1 - depth) * 0.6
        body = body + (rgb(sky[-1][1]) - body) * mist
        image = image * (1 - cover) + body * cover

    if blur:
        layer = Image.fromarray((image.clip(0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(blur))
        image = np.asarray(layer, dtype=np.float32) / 255
    image += rng.normal(0, 0.02, (height, width, 1)).astype(np.float32)
    path = OUT / f'scene-{name}.webp'
    Image.fromarray((image.clip(0, 1) * 255).astype(np.uint8)).save(path, quality=74, method=5)
    print(path.name, path.stat().st_size // 1024, 'KB')


if __name__ == '__main__':
    scene('dawn', 21, [(0, '#2f63b8'), (.5, '#7fa9dc'), (1, '#f6d3a4')], '#7d9fce', '#0f2145', '#ffe2b4', (.7, .4), size=(2400, 1350))
    scene('morning', 5, [(0, '#3f7cc9'), (.6, '#9cc3e8'), (1, '#e8ead9')], '#86aed2', '#1c4a5e', '#fff1cf', (.25, .3), size=(1600, 900), blur=3)
    scene('noon', 12, [(0, '#2a70c2'), (.6, '#6fb0e4'), (1, '#d3e8ee')], '#74a9c9', '#1d5a4c', '#ffffff', (.6, .2), size=(1600, 900), blur=3)
    scene('dusk', 33, [(0, '#34457f'), (.5, '#a9718a'), (1, '#f4a96a')], '#a77486', '#231f45', '#ffc27a', (.65, .42), size=(1600, 900), blur=3)
    scene('night', 44, [(0, '#0a1330'), (.6, '#1c3a75'), (1, '#4f7fbd')], '#33588f', '#070d1d', '#b9d4f7', (.72, .36), size=(2400, 1350), stars=True)
