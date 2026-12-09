import math
import random

from .cans import CAN_DEFS
from .furniture import box
from .geometry import Camera, Plane, far_plane, side_plane
from .posters import frieze
from .python_table import PythonTable
from .room import Room

SMOKE_HEAD_PORTRAIT = (
    '<svg x="531" y="311" width="88" height="131" viewBox="0 0 88 131">'
    '<rect width="88" height="131" fill="url(#port)"/>'
    '<g fill="#a58cff" opacity=".45">'
    '<circle cx="26" cy="34" r="20"/><circle cx="62" cy="32" r="21"/><circle cx="44" cy="20" r="18"/>'
    '<circle cx="28" cy="58" r="14"/><circle cx="61" cy="58" r="14"/></g>'
    '<path d="M38 90 Q28 74 44 66 Q60 74 50 90 Z" fill="#d9ccff" opacity=".7"/>'
    '<ellipse cx="44" cy="42" rx="17" ry="24" fill="#e9e2ff" opacity=".92"/>'
    '<path d="M33 35 l8 2 M47 37 l8 -2" stroke="#3a2470" stroke-width="3"/>'
    '<circle cx="38" cy="41" r="2.4" fill="#3a2470"/><circle cx="50" cy="41" r="2.4" fill="#3a2470"/>'
    '<path d="M44 42 l-3 9 h5 M36 57 q8 5 16 0" stroke="#5a45a0" stroke-width="2" fill="none"/>'
    '<path d="M38 88 h12 v6 h-3 v22 h6 l3 8 H32 l3 -8 h6 V94 h-3 Z" fill="#c99a3e" stroke="#4a3208"/></svg>'
)


class GreenRoom(Room):
    def __init__(self):
        super().__init__()
        self.rng = random.Random(7)
        self.camera = Camera(760, 360, 2.0)
        self.half_width, self.far_z, self.ceiling, self.near_z = 4.0, 5.0, 3.3, 1.5
        self.far_wall = far_plane(self.camera, self.far_z)
        self.floor = Plane(lambda u, v: self.camera.p(u, 0, v))

    def note(self):
        return 'Green room: black walls, gig poster frieze, tan couches, live-edge table, TVs.'

    def defs(self):
        return (
            CAN_DEFS
            + '''
<linearGradient id="wf" x1="0" x2="1"><stop offset="0" stop-color="#211f25"/><stop offset=".6" stop-color="#2d2a31"/><stop offset="1" stop-color="#1d1d28"/></linearGradient>
<linearGradient id="wl" x1="0" x2="1"><stop offset="0" stop-color="#0f0e11"/><stop offset="1" stop-color="#1c1a1f"/></linearGradient><linearGradient id="wr" x1="1" x2="0"><stop offset="0" stop-color="#0f0e11"/><stop offset="1" stop-color="#1d1c25"/></linearGradient>
<linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a281c"/><stop offset="1" stop-color="#1c130d"/></linearGradient>
<linearGradient id="port" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a35a0"/><stop offset="1" stop-color="#120c30"/></linearGradient>
<linearGradient id="cb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b47a48"/><stop offset="1" stop-color="#82522c"/></linearGradient><linearGradient id="cs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a56c3d"/><stop offset="1" stop-color="#57351b"/></linearGradient>
<linearGradient id="wood" x1="0" x2="1"><stop offset="0" stop-color="#b87c3d"/><stop offset=".5" stop-color="#d99a52"/><stop offset="1" stop-color="#a86c32"/></linearGradient>
<radialGradient id="lamp"><stop offset="0" stop-color="#ffe2a8" stop-opacity=".5"/><stop offset="1" stop-color="#ffe2a8" stop-opacity="0"/></radialGradient>'''
        )

    def draw(self):
        self.draw_shell()
        self.draw_floor_and_rug()
        self.draw_framed_set_lists()
        self.draw_televisions()
        self.draw_couches()
        self.draw_table()
        self.draw_ceiling_light()

    def draw_shell(self):
        self.add(
            '<rect width="1600" height="900" fill="#0b0a0c"/>',
            self.camera.poly(
                '#100f12',
                (-self.half_width, self.ceiling, self.near_z),
                (self.half_width, self.ceiling, self.near_z),
                (self.half_width, self.ceiling, self.far_z),
                (-self.half_width, self.ceiling, self.far_z),
            ),
        )
        for x, g in ((-self.half_width, 'wl'), (self.half_width, 'wr')):
            self.add(self.camera.wall(f'url(#{g})', x, self.near_z, self.far_z, 0, self.ceiling))
            self.add(frieze(side_plane(self.camera, x), 2.2, self.far_z, 2.62, 0.68, 2, self.rng))
            self.add(self.camera.wall('#050506', x, self.near_z, self.far_z, 2.56, 2.62))
        self.add(self.far_wall.rect('url(#wf)', -self.half_width, 0, 2 * self.half_width, self.ceiling))
        self.add(
            frieze(self.far_wall, -self.half_width, self.half_width, 2.62, 0.68, 2, self.rng)
            + self.far_wall.rect('#050506', -self.half_width, 2.56, 2 * self.half_width, 0.06)
        )
        self.add(
            self.far_wall.poly(
                '#c9ced6',
                [
                    (
                        -1.75 + (0.3 if i % 2 == 0 else 0.13) * math.sin(i * math.pi / 5),
                        2.95 + (0.3 if i % 2 == 0 else 0.13) * math.cos(i * math.pi / 5),
                    )
                    for i in range(10)
                ],
                'stroke="#4b5057" stroke-width="3"',
            )
        )

    def draw_floor_and_rug(self):
        self.add(
            self.camera.poly(
                'url(#floor)',
                (-self.half_width, 0, self.near_z),
                (self.half_width, 0, self.near_z),
                (self.half_width, 0, self.far_z),
                (-self.half_width, 0, self.far_z),
            )
        )
        for i in range(-9, 10):
            self.add(
                self.camera.line(
                    '#000', 2, (i * 0.45, 0, self.near_z), (i * 0.45, 0, self.far_z), extra='opacity=".35"'
                )
            )
        self.add(
            self.floor.disc('#4a1712', 0.05, 3.35, 2.45, 1.05)
            + self.floor.disc('none', 0.05, 3.35, 2.25, 0.94, 'stroke="#c08a3e" stroke-width="5"')
            + self.floor.disc('#5e2018', 0.05, 3.35, 1.9, 0.78)
        )

    def draw_framed_set_lists(self):
        for u, v, w, h in (
            (-2.75, 1.62, 0.32, 0.46),
            (-2.25, 1.95, 0.32, 0.42),
            (-2.25, 1.42, 0.32, 0.42),
            (-1.02, 1.95, 0.32, 0.42),
            (-1.02, 1.42, 0.32, 0.42),
            (-0.52, 1.62, 0.32, 0.46),
        ):
            self.add(
                self.far_wall.rect('#000', u + 0.03, v - 0.04, w, h, 'opacity=".5"')
                + self.far_wall.rect('#2b2118', u, v, w, h, 'stroke="#8a6c3a" stroke-width="2"')
                + self.far_wall.rect('#e6dfce', u + 0.045, v + 0.045, w - 0.09, h - 0.09)
            )
            self.add(
                *(
                    [
                        self.far_wall.rect(
                            '#5b554c', u + 0.08, v + h - 0.12 - i * 0.055, w * self.rng.uniform(0.3, 0.5), 0.014
                        )
                        for i in range(5)
                    ]
                )
            )
        self.add(
            self.far_wall.rect('#2b2118', -1.83, 1.4, 0.7, 0.98, 'stroke="#8a6c3a" stroke-width="3"')
            + SMOKE_HEAD_PORTRAIT
        )

    def draw_televisions(self):
        for u in (1.02, 2.42):
            self.add(
                self.far_wall.rect(
                    '#3a6aff' if u < 2 else '#ff5a3a', u - 0.25, 1.3, 1.8, 1.2, 'opacity=".22" filter="url(#glow)"'
                )
                + self.far_wall.rect('#08080a', u, 1.5, 1.3, 0.8, 'stroke="#2b2d33" stroke-width="3"')
            )
        self.add(
            self.far_wall.rect('#16308f', 1.06, 1.54, 1.22, 0.72)
            + self.far_wall.poly(
                '#2a55e0',
                [(1.06, 1.7), (1.3, 2.02), (1.67, 2.16), (2.04, 2.02), (2.28, 1.7), (2.28, 1.54), (1.06, 1.54)],
            )
            + self.far_wall.disc('#c8102e', 1.67, 1.84, 0.2, extra='stroke="#fff" stroke-width="3"')
        )
        tx, ty = self.far_wall.fn(1.67, 1.77)
        self.add(
            f'<text x="{tx:.0f}" y="{ty:.0f}" font-family="Arial Black,Arial" font-weight="900" font-size="26" fill="#fff" text-anchor="middle">KT</text>'
        )
        self.add(
            self.far_wall.rect('#3a0f0c', 2.46, 1.54, 1.22, 0.72)
            + self.far_wall.rect('#6b3a1c', 2.46, 1.54, 1.22, 0.18)
            + self.far_wall.poly('#ffcf7a', [(3.0, 2.26), (3.14, 2.26), (3.4, 1.62), (2.74, 1.62)], 'opacity=".4"')
            + self.far_wall.disc('#120606', 3.07, 2.0, 0.06, 0.07)
            + self.far_wall.poly('#120606', [(2.97, 1.64), (3.17, 1.64), (3.15, 1.93), (2.99, 1.93)])
            + ''.join(self.far_wall.disc('#0a0404', 2.55 + i * 0.18, 1.57, 0.07, 0.08) for i in range(7))
            + self.far_wall.rect('#c8102e', 2.5, 2.14, 0.24, 0.08)
        )

    def draw_couches(self):
        def couch(x0, x1, z0, z1):
            s = box(self.camera, x0, x1, 0.3, 0.98, z1 - 0.28, z1, 'url(#cb)', '#c98f5a', '#7a4d29', 10)
            s += box(self.camera, x0, x1, 0.06, 0.46, z0, z1 - 0.26, 'url(#cs)', '#bd8250', '#7a4d29', 10)
            n = round((x1 - x0) / 0.9)
            for i in range(1, n):
                x = x0 + (x1 - x0) * i / n
                s += self.camera.line('#5e3a1c', 3, (x, 0.94, z1 - 0.28), (x, 0.48, z1 - 0.28)) + self.camera.line(
                    '#5e3a1c', 3, (x, 0.46, z1 - 0.28), (x, 0.46, z0), (x, 0.1, z0)
                )
            for a, b in ((x0 - 0.16, x0 + 0.06), (x1 - 0.06, x1 + 0.16)):
                s += box(self.camera, a, b, 0.06, 0.68, z0 - 0.04, z1 - 0.05, '#a86e3e', '#cf9560', '#70441f', 9)
            return s

        self.add(
            self.camera.poly(
                '#000',
                (-3.6, 0, 3.75),
                (0.95, 0, 3.75),
                (0.95, 0, self.far_z),
                (-3.6, 0, self.far_z),
                extra='opacity=".45"',
            )
            + self.camera.poly(
                '#000',
                (1.4, 0, 3.75),
                (3.9, 0, 3.75),
                (3.9, 0, self.far_z),
                (1.4, 0, self.far_z),
                extra='opacity=".45"',
            )
        )
        self.add(couch(-3.35, 0.7, 4.0, 4.95) + couch(1.65, 3.7, 4.0, 4.95))
        for x, col in ((-2.9, '#8a1f2a'), (0.25, '#24406e'), (3.2, '#8a1f2a')):
            self.add(
                self.camera.poly(
                    col,
                    (x - 0.2, 0.5, 4.5),
                    (x + 0.16, 0.46, 4.5),
                    (x + 0.22, 0.84, 4.6),
                    (x - 0.16, 0.88, 4.6),
                    extra=f'stroke="{col}" stroke-width="9" stroke-linejoin="round"',
                )
            )

    def draw_table(self):
        self.add(PythonTable(self.camera, self.floor).to_svg())

    def draw_ceiling_light(self):
        lx, ly = self.camera.p(1.2, self.ceiling, 4.0)
        self.add(
            f'<ellipse cx="{lx:.0f}" cy="{ly + 20:.0f}" rx="620" ry="460" fill="url(#lamp)"/><path d="M{lx - 40:.0f} {ly:.0f} h80 l-12 12 h-56 Z" fill="#b98f45"/><circle cx="{lx:.0f}" cy="{ly + 20:.0f}" r="18" fill="#fff6dc"/>'
        )
