"""The green room's live-edge table, with the python set in resin along the top."""
import math

from .cans import can
from .geometry import Plane

TABLE_HEIGHT = 0.5
TABLE_EDGE = [
    (-1.72, 2.62), (-0.9, 2.55), (0.1, 2.61), (0.9, 2.54), (1.7, 2.63), (1.78, 3.05),
    (1.66, 3.56), (0.8, 3.62), (-0.1, 3.55), (-1.0, 3.63), (-1.7, 3.54), (-1.8, 3.05),
]  # fmt: skip
GRAIN_LINES = (2.7, 2.9, 3.12, 3.33, 3.48)
CANS = (
    (-1.5, 3.46, 'lite'), (-1.28, 3.5, 'zap'), (-0.42, 3.46, 'kt'), (0.62, 3.5, 'lite'),
    (1.46, 3.44, 'root'), (1.62, 2.78, 'tx'), (-1.4, 2.72, 'kt'),
)  # fmt: skip

SNAKE_TAIL, SNAKE_HEAD = -1.55, 1.3
SNAKE_SAMPLES = 90
SNAKE_MARKINGS = 23
RESIN_MARGIN = 0.055


def snake_centre(progress):
    along = SNAKE_TAIL + (SNAKE_HEAD - SNAKE_TAIL) * progress
    return along, 3.07 + 0.27 * math.sin(progress * math.pi * 4.3 + 0.5)


def snake_half_width(progress):
    taper_at_tail = min(1, progress / 0.35)
    neck = 1 - 0.4 * math.exp(-(((progress - 0.96) / 0.06) ** 2))
    return (0.018 + 0.1 * taper_at_tail) * neck


def snake_normal(progress):
    (u0, v0), (u1, v1) = snake_centre(progress - 0.005), snake_centre(progress + 0.005)
    length = math.hypot(u1 - u0, v1 - v0)
    return -(v1 - v0) / length, (u1 - u0) / length


def beside_snake(progress, offset):
    u, v = snake_centre(progress)
    normal_u, normal_v = snake_normal(progress)
    return u + normal_u * offset, v + normal_v * offset


def snake_outline(margin=0.0):
    steps = [i / SNAKE_SAMPLES for i in range(SNAKE_SAMPLES + 1)]
    left = [beside_snake(p, snake_half_width(p) + margin) for p in steps]
    right = [beside_snake(p, -snake_half_width(p) - margin) for p in reversed(steps)]
    return left + right


class PythonTable:
    def __init__(self, camera, floor):
        self.camera = camera
        self.floor = floor
        self.surface = Plane(lambda u, v: camera.p(u, TABLE_HEIGHT, v))

    def to_svg(self):
        return ''.join([self.legs(), self.slab(), self.grain(), self.python(), self.clutter()])

    def legs(self):
        shadow = self.floor.disc('#000', 0, 3.1, 1.95, 0.55, 'opacity=".5"')
        front = [self.camera.line('#17110c', 18, (x, 0.46, 2.75), (x, 0, 2.75)) for x in (-1.45, 1.45)]
        back = [self.camera.line('#17110c', 12, (x, 0.46, 3.45), (x, 0, 3.45)) for x in (-1.4, 1.4)]
        return shadow + ''.join(back + front)

    def slab(self):
        bark = self.surface.poly('#4d2a10', TABLE_EDGE, 'stroke="#2a1507" stroke-width="4"')
        top = self.surface.poly('url(#wood)', TABLE_EDGE, 'stroke="#e0a662" stroke-width="2"')
        return f'<g transform="translate(0 19)">{bark}</g>{top}'

    def grain(self):
        return ''.join(self.grain_line(v) for v in GRAIN_LINES)

    def grain_line(self, v):
        (x0, y0), (x1, y1), (x2, y2) = (self.surface.fn(u, w) for u, w in ((-1.6, v), (0.1, v + 0.07), (1.6, v)))
        return (
            f'<path d="M{x0:.0f} {y0:.0f} Q{x1:.0f} {y1:.0f} {x2:.0f} {y2:.0f}" '
            'stroke="#6a3a14" stroke-width="2" fill="none" opacity=".6"/>'
        )

    def python(self):
        resin = self.surface.poly('#8a5214', snake_outline(RESIN_MARGIN), 'stroke="#f2c878" stroke-width="3"')
        body = self.surface.poly('#4a3a22', snake_outline(), 'stroke="#140d06" stroke-width="3"')
        markings = ''.join(self.marking(0.07 + i * 0.83 / SNAKE_MARKINGS) for i in range(SNAKE_MARKINGS))
        return resin + body + markings + self.head() + self.resin_shine()

    def marking(self, progress):
        half_length, half_width = 0.013, snake_half_width(progress) * 0.72
        corners = [
            snake_centre(progress - half_length),
            beside_snake(progress, half_width),
            snake_centre(progress + half_length),
            beside_snake(progress, -half_width),
        ]
        return self.surface.poly('#b08d4e', corners, 'stroke="#1c1208" stroke-width="3"')

    def head(self):
        u, v = snake_centre(1)
        skull = self.surface.disc('#5c4829', u + 0.06, v, 0.15, 0.1, 'stroke="#140d06" stroke-width="3"')
        eyes = ''.join(self.surface.disc('#ffd84a', u + 0.11, v + side * 0.055, 0.022) for side in (-1, 1))
        x, y = self.surface.fn(u + 0.21, v)
        tongue = f'<path d="M{x:.0f} {y:.0f} h18 l9 -5 m-9 5 l9 5" stroke="#c8102e" stroke-width="3" fill="none"/>'
        return skull + eyes + tongue

    def resin_shine(self):
        steps = [0.12 + i * 0.01 for i in range(76)]
        points = [self.surface.fn(*beside_snake(p, snake_half_width(p) * 0.62)) for p in steps]
        path = ' L'.join(f'{x:.1f} {y:.1f}' for x, y in points)
        style = 'stroke="#fff3cf" stroke-width="3" stroke-dasharray="46 30" fill="none" opacity=".5"'
        return f'<path d="M{path}" {style}/>'

    def clutter(self):
        tray = self.surface.rect('#8d949c', -0.3, 2.65, 0.62, 0.2, 'stroke="#d5d9de" stroke-width="3"')
        far_to_near = sorted(CANS, key=lambda placed: -placed[1])
        return tray + ''.join(self.placed_can(*placed) for placed in far_to_near)

    def placed_can(self, u, v, kind):
        x, y = self.surface.fn(u, v)
        return can(x, y, 78 / v, kind)
