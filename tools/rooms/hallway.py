import random

from .geometry import Camera, Plane, far_plane, side_plane
from .room import Room


class Hallway(Room):
    def __init__(self):
        super().__init__()
        self.rng = random.Random(4)
        self.camera = Camera(800, 330, 1.95)
        self.half_width, self.far_z, self.ceiling, self.near_z = 2.15, 9.0, 3.0, 1.5
        self.far_wall = far_plane(self.camera, self.far_z)
        self.floor = Plane(lambda u, v: self.camera.p(u, 0, v))

    def note(self):
        return 'Hallway to the left door: headshots, runner, green room and toilet doors.'

    def defs(self):
        return '''
<linearGradient id="wl" x1="0" x2="1"><stop offset="0" stop-color="#7a3630"/><stop offset="1" stop-color="#4b2320"/></linearGradient><linearGradient id="wr" x1="1" x2="0"><stop offset="0" stop-color="#7a3630"/><stop offset="1" stop-color="#4b2320"/></linearGradient>
<radialGradient id="lamp"><stop offset="0" stop-color="#ffdf9a" stop-opacity=".5"/><stop offset="1" stop-color="#ffdf9a" stop-opacity="0"/></radialGradient>
<radialGradient id="green"><stop offset="0" stop-color="#4dff8a" stop-opacity=".45"/><stop offset="1" stop-color="#4dff8a" stop-opacity="0"/></radialGradient>'''

    def draw(self):
        self.draw_shell()
        self.draw_floorboards_and_runner()
        self.draw_end_door()
        self.draw_side_doors()
        self.draw_headshots()
        self.draw_sign_up_poster()
        self.draw_ceiling_lights()
        self.draw_booth_sign()
        self.draw_dropped_slips()

    def draw_shell(self):
        self.add(
            '<rect width="1600" height="900" fill="#0b0707"/>',
            self.camera.poly(
                '#1b1413',
                (-self.half_width, self.ceiling, self.near_z),
                (self.half_width, self.ceiling, self.near_z),
                (self.half_width, self.ceiling, self.far_z),
                (-self.half_width, self.ceiling, self.far_z),
            ),
        )
        for z in range(2, 9):
            self.add(
                self.camera.line(
                    '#000',
                    2,
                    (-self.half_width, self.ceiling, z),
                    (self.half_width, self.ceiling, z),
                    extra='opacity=".5"',
                )
            )
        for x, g in ((-self.half_width, 'wl'), (self.half_width, 'wr')):
            self.add(
                self.camera.wall(f'url(#{g})', x, self.near_z, self.far_z, 0, self.ceiling)
                + self.camera.wall('#1d0e0d', x, self.near_z, self.far_z, 0, 1.0)
                + self.camera.wall('#9a7446', x, self.near_z, self.far_z, 1.0, 1.07)
                + self.camera.wall('#0c0606', x, self.near_z, self.far_z, 0, 0.13)
                + self.camera.wall('#9a7446', x, self.near_z, self.far_z, 2.86, 2.91, 'opacity=".6"')
            )
            for i in range(10):  # wainscot panels
                self.add(
                    self.camera.wall(
                        'none', x, 1.75 + i * 0.75, 2.35 + i * 0.75, 0.24, 0.88, 'stroke="#3b1f1b" stroke-width="3"'
                    )
                    if 2.35 + i * 0.75 < self.far_z
                    else ''
                )
        self.add(
            self.far_wall.rect('#43211e', -self.half_width, 0, 2 * self.half_width, self.ceiling)
            + self.far_wall.rect('#1d0e0d', -self.half_width, 0, 2 * self.half_width, 1)
            + self.far_wall.rect('#9a7446', -self.half_width, 1, 2 * self.half_width, 0.07)
        )

    def draw_floorboards_and_runner(self):
        self.add(
            self.camera.poly(
                '#2c1c14',
                (-self.half_width, 0, self.near_z),
                (self.half_width, 0, self.near_z),
                (self.half_width, 0, self.far_z),
                (-self.half_width, 0, self.far_z),
            )
        )
        for i in range(-8, 9):
            self.add(self.camera.line('#120a07', 2, (i * 0.27, 0, self.near_z), (i * 0.27, 0, self.far_z)))
        self.add(
            self.camera.poly(
                '#6b1520',
                (-0.95, 0, self.near_z),
                (0.95, 0, self.near_z),
                (0.95, 0, self.far_z - 0.5),
                (-0.95, 0, self.far_z - 0.5),
            )
        )
        for x in (-0.86, 0.8):
            self.add(
                self.camera.poly(
                    '#c08a3e',
                    (x, 0, self.near_z),
                    (x + 0.06, 0, self.near_z),
                    (x + 0.06, 0, self.far_z - 0.5),
                    (x, 0, self.far_z - 0.5),
                )
            )
        for i in range(9):
            z = 2.0 + i * 0.75
            self.add(
                self.floor.poly('#8f2430', [(0, z - 0.3), (0.42, z), (0, z + 0.3), (-0.42, z)])
                + self.floor.poly('#c08a3e', [(0, z - 0.13), (0.18, z), (0, z + 0.13), (-0.18, z)])
            )

    def draw_end_door(self):
        ex, ey = self.far_wall.fn(0, 2.48)
        self.add(
            self.far_wall.rect('#0c0706', -0.62, 0, 1.24, 2.28, 'stroke="#9a7446" stroke-width="3"')
            + self.far_wall.rect('#2b1a15', -0.54, 0, 1.08, 2.2)
            + self.far_wall.rect('#100a09', -0.2, 1.4, 0.4, 0.5, 'stroke="#57392b" stroke-width="2"')
            + self.far_wall.rect('#b9bec6', 0.32, 0.95, 0.12, 0.05)
        )
        self.add(
            f'<circle cx="{ex:.0f}" cy="{ey:.0f}" r="95" fill="url(#green)"/><rect x="{ex - 29:.0f}" y="{ey - 12:.0f}" width="58" height="22" rx="2" fill="#0f5a2a"/><text x="{ex:.0f}" y="{ey + 6:.0f}" font-family="Arial Black,Arial" font-weight="900" font-size="18" fill="#8dffb4" text-anchor="middle">EXIT</text>'
        )

    def draw_side_doors(self):
        def door(s, z0, z1, txt, light):
            x, e = s * self.half_width, s * (self.half_width - 0.01)
            q = self.camera.wall(
                '#0f0807', x, z0 - 0.1, z1 + 0.1, 0, 2.28, 'stroke="#9a7446" stroke-width="2"'
            ) + self.camera.wall('#3d241b', e, z0, z1, 0, 2.18, 'stroke="#140a07" stroke-width="3"')
            for h0, h1 in ((0.2, 0.95), (1.1, 1.98)):
                q += self.camera.wall(
                    '#4e3024',
                    e,
                    z0 + (z1 - z0) * 0.16,
                    z0 + (z1 - z0) * 0.84,
                    h0,
                    h1,
                    'stroke="#22120c" stroke-width="3"',
                )
            q += self.camera.wall('#d8b36a', e, z0 + 0.1, z0 + 0.18, 1.0, 1.07)
            q += (
                self.camera.wall(light, e, z0, z1, 0, 0.035)
                + self.camera.wall('#e9dfc8', e, z0 + (z1 - z0) * 0.14, z0 + (z1 - z0) * 0.86, 1.5, 1.74)
                + self.camera.wall_text(txt, e, (z0 + z1) / 2, 1.56, 0.145, '#1a100c')
            )
            return q

        self.add(door(-1, 4.5, 5.6, 'GREEN ROOM', '#ffcf7a') + door(1, 3.5, 4.5, 'TOILETS', '#b7ffb0'))

    def draw_headshots(self):
        def shot(s, z, w, h0, h1, col):
            x, e = s * self.half_width, s * (self.half_width - 0.01)
            p = side_plane(self.camera, e)
            q = (
                self.camera.wall('#b98f45', x, z, z + w, h0, h1, 'stroke="#2a1a0a" stroke-width="2"')
                + self.camera.wall('#ddd5c4', e, z + w * 0.1, z + w * 0.9, h0 + 0.05, h1 - 0.05)
                + self.camera.wall(col, e, z + w * 0.18, z + w * 0.82, h0 + 0.11, h1 - 0.1)
            )
            m, hh = z + w / 2, h1 - h0
            return (
                q
                + p.disc('#17110f', m, h0 + hh * 0.58, w * 0.15, hh * 0.15)
                + p.poly(
                    '#17110f',
                    [
                        (m - w * 0.28, h0 + 0.11),
                        (m + w * 0.28, h0 + 0.11),
                        (m + w * 0.17, h0 + hh * 0.4),
                        (m - w * 0.17, h0 + hh * 0.4),
                    ],
                )
            )

        cols = ['#9c3b33', '#48688f', '#b98a3a', '#5d7a55', '#7a5a86']
        for s, zs in ((-1, (2.55, 3.15, 3.75, 6.0, 6.7, 7.4)), (1, (4.85, 5.5, 6.15, 6.8, 7.45))):
            self.add(*([shot(s, z, 0.46, 1.45, 2.2, cols[(i + (s > 0)) % 5]) for i, z in enumerate(zs)]))

    def draw_sign_up_poster(self):
        e = self.half_width - 0.01
        self.add(
            self.camera.wall('#17110d', self.half_width, 2.35, 3.15, 1.2, 2.35, 'stroke="#57392b" stroke-width="4"')
            + self.camera.wall_text('GOT A', e, 2.75, 2.0, 0.24, '#f2ede4')
            + self.camera.wall_text('MINUTE?', e, 2.75, 1.74, 0.19, '#ffd84a')
            + self.camera.wall_text('PUT YOUR NAME', e, 2.75, 1.5, 0.1, '#d8ccb8')
            + self.camera.wall_text('IN THE BUCKET', e, 2.75, 1.34, 0.1, '#d8ccb8')
        )

    def draw_ceiling_lights(self):
        for z, on in ((7.6, 1), (5.9, 0), (3.6, 1)):
            self.add(
                self.camera.poly(
                    '#fff3d2' if on else '#3a302a',
                    (-0.5, self.ceiling, z),
                    (0.5, self.ceiling, z),
                    (0.5, self.ceiling, z + 0.5),
                    (-0.5, self.ceiling, z + 0.5),
                    extra='stroke="#0a0606" stroke-width="3"',
                )
            )
            if on:
                x, y = self.camera.p(0, self.ceiling, z + 0.25)
                fx, fy = self.camera.p(0, 0, z + 0.25)
                self.add(
                    f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{1900 / z:.0f}" ry="{1100 / z:.0f}" fill="url(#lamp)"/><ellipse cx="{fx:.0f}" cy="{fy:.0f}" rx="{1500 / z:.0f}" ry="{330 / z:.0f}" fill="url(#lamp)"/>'
                )

    def draw_booth_sign(self):
        bx, by = self.camera.p(-0.75, 2.62, 5.2)
        self.add(
            f'<path d="M{bx - 52:.0f} {by - 60:.0f} V{by - 18:.0f} M{bx + 52:.0f} {by - 60:.0f} V{by - 18:.0f}" stroke="#0a0606" stroke-width="3"/><rect x="{bx - 74:.0f}" y="{by - 20:.0f}" width="148" height="42" rx="5" fill="#ff2a2a" opacity=".6" filter="url(#glow)"/><rect x="{bx - 74:.0f}" y="{by - 20:.0f}" width="148" height="42" rx="5" fill="#7d0d16" stroke="#1a0305" stroke-width="3"/><text x="{bx:.0f}" y="{by + 10:.0f}" font-family="Impact,Arial Black" font-size="29" fill="#ffe1d8" text-anchor="middle">◀ BOOTH</text>'
        )

    def draw_dropped_slips(self):
        for u, v in ((-1.3, 3.4), (1.2, 4.2), (-0.4, 5.4), (0.5, 2.75)):
            self.add(
                self.floor.poly('#e9e2d0', [(u, v), (u + 0.19, v + 0.05), (u + 0.16, v + 0.2), (u - 0.03, v + 0.14)])
            )
