from .cans import can, CAN_DEFS
from .furniture import box
from .geometry import Camera, far_plane
from .posters import poster, KT_POSTER
from .room import Room


OPEN, SHUT = 'open', 'shut'
DESK_DROP = 26


class BoothCorridor(Room):
    def __init__(self, booth_side, door):
        super().__init__()
        self.door = door
        self.booth_side = booth_side
        self.camera = Camera(800, 330, 2.15)
        self.half_width, self.far_z, self.ceiling, self.near_z = 2.6, 6.0, 2.95, 1.6
        self.is_red = self.booth_side > 0
        self.door_x, self.door_near_z, self.door_far_z, self.door_height = (
            self.booth_side * self.half_width,
            3.15,
            4.4,
            2.12,
        )
        self.door_face = self.door_x - self.booth_side * 0.01
        self.wall_shades = ('#3a1b19', '#6d3530') if self.is_red else ('#3a3029', '#6f5f50')

    def note(self):
        return "Outside the booth's %s door, %s." % ('LEFT' if self.booth_side > 0 else 'RIGHT', self.door)

    def defs(self):
        return (
            CAN_DEFS
            + f'''
<linearGradient id="up" x1="0" x2="1"><stop offset="{0 if self.booth_side < 0 else 1}" stop-color="{self.wall_shades[1]}"/><stop offset="{1 if self.booth_side < 0 else 0}" stop-color="{self.wall_shades[0]}"/></linearGradient>
<linearGradient id="door" x1="0" x2="1"><stop offset="0" stop-color="#59616c"/><stop offset="1" stop-color="#3d434c"/></linearGradient>
<radialGradient id="lamp"><stop offset="0" stop-color="#ffdf9a" stop-opacity=".5"/><stop offset="1" stop-color="#ffdf9a" stop-opacity="0"/></radialGradient>
<radialGradient id="red"><stop offset="0" stop-color="#ff2a2a" stop-opacity=".38"/><stop offset="1" stop-color="#ff2a2a" stop-opacity="0"/></radialGradient>
<radialGradient id="cool"><stop offset="0" stop-color="#8fd2ff" stop-opacity=".5"/><stop offset="1" stop-color="#8fd2ff" stop-opacity="0"/></radialGradient>
<radialGradient id="green"><stop offset="0" stop-color="#4dff8a" stop-opacity=".5"/><stop offset="1" stop-color="#4dff8a" stop-opacity="0"/></radialGradient>'''
        )

    def draw(self):
        self.draw_shell()
        self.draw_checkered_floor()
        self.draw_ceiling_pipes()
        self.draw_far_wall()
        self.draw_door_frame()
        if self.door == SHUT:
            self.draw_shut_door()
        else:
            self.draw_view_into_booth()
        self.draw_on_air_sign()
        self.draw_taped_cable()
        self.draw_opposite_wall_sign()
        self.draw_overhead_light()

    def draw_shell(self):
        up, low, far = ('url(#up)', '#1d0f0e', '#4a2723') if self.is_red else ('url(#up)', '#1a1613', '#4c4036')
        self.add('<rect width="1600" height="900" fill="#0b0807"/>')
        self.add(
            self.camera.poly(
                '#191310',
                (-self.half_width, self.ceiling, self.near_z),
                (self.half_width, self.ceiling, self.near_z),
                (self.half_width, self.ceiling, self.far_z),
                (-self.half_width, self.ceiling, self.far_z),
            )
        )
        for x in (-self.half_width, self.half_width):
            self.add(self.camera.wall(up, x, self.near_z, self.far_z, 0, self.ceiling))
            self.add(self.camera.wall(low, x, self.near_z, self.far_z, 0, 1.0))
            self.add(self.camera.wall('#8a6a48', x, self.near_z, self.far_z, 1.0, 1.06, 'opacity=".8"'))
            self.add(self.camera.wall('#0c0807', x, self.near_z, self.far_z, 0, 0.12))
        self.add(
            self.camera.poly(
                far,
                (-self.half_width, self.ceiling, self.far_z),
                (self.half_width, self.ceiling, self.far_z),
                (self.half_width, 0, self.far_z),
                (-self.half_width, 0, self.far_z),
            )
        )
        self.add(
            self.camera.poly(
                low,
                (-self.half_width, 1, self.far_z),
                (self.half_width, 1, self.far_z),
                (self.half_width, 0, self.far_z),
                (-self.half_width, 0, self.far_z),
            )
        )
        self.add(
            self.camera.poly(
                '#8a6a48',
                (-self.half_width, 1.06, self.far_z),
                (self.half_width, 1.06, self.far_z),
                (self.half_width, 1, self.far_z),
                (-self.half_width, 1, self.far_z),
                extra='opacity=".8"',
            )
        )

    def draw_checkered_floor(self):
        self.add(
            self.camera.poly(
                '#2a221c',
                (-self.half_width, 0, self.near_z),
                (self.half_width, 0, self.near_z),
                (self.half_width, 0, self.far_z),
                (-self.half_width, 0, self.far_z),
            )
        )
        t = self.half_width / 4
        tiles = [
            self.camera.path(
                (-self.half_width + i * t, 0, 2.1 + j * t),
                (-self.half_width + (i + 1) * t, 0, 2.1 + j * t),
                (-self.half_width + (i + 1) * t, 0, min(self.far_z, 2.1 + (j + 1) * t)),
                (-self.half_width + i * t, 0, min(self.far_z, 2.1 + (j + 1) * t)),
            )
            for j in range(6)
            for i in range(8)
            if (i + j) % 2 and 2.1 + j * t < self.far_z
        ]
        self.add(f'<path d="{" ".join(tiles)}" fill="{"#47302a" if self.is_red else "#443a31"}"/>')

    def draw_ceiling_pipes(self):
        for x, w in ((self.booth_side * -0.9, 13), (self.booth_side * -0.55, 7)):
            self.add(
                self.camera.line('#080605', w + 4, (x, self.ceiling - 0.1, 1.7), (x, self.ceiling - 0.1, self.far_z))
            )
            self.add(self.camera.line('#6b5a4a', w, (x, self.ceiling - 0.1, 1.7), (x, self.ceiling - 0.1, self.far_z)))

    def draw_far_wall(self):
        if self.booth_side < 0:
            self.draw_stairwell_end()
        else:
            self.draw_exit_corridor()
            self.draw_drinks_machine()
            self.draw_exit_wall_posters()

    def draw_stairwell_end(self):
        a, b, h = 0.75, 2.1, 2.25
        self.add(
            self.camera.poly(
                '#0b0806',
                (a - 0.1, 0, self.far_z),
                (a - 0.1, h + 0.1, self.far_z),
                (b + 0.1, h + 0.1, self.far_z),
                (b + 0.1, 0, self.far_z),
                extra='stroke="#8a745c" stroke-width="3"',
            )
        )
        zb = 8.6
        self.add(
            f'<clipPath id="well"><path d="{self.camera.path((a, 0, self.far_z), (a, h, self.far_z), (b, h, self.far_z), (b, 0, self.far_z))}"/></clipPath><g clip-path="url(#well)">'
        )
        self.add(self.camera.poly('#55493e', (a, h, self.far_z), (a, 1.2, zb), (a, -1.4, zb), (a, 0, self.far_z)))
        self.add(self.camera.poly('#463b32', (b, h, self.far_z), (b, 1.2, zb), (b, -1.4, zb), (b, 0, self.far_z)))
        self.add(self.camera.poly('#2a221c', (a, 1.2, zb), (b, 1.2, zb), (b, -1.4, zb), (a, -1.4, zb)))
        self.add(self.camera.poly('#1b1511', (a, h, self.far_z), (b, h, self.far_z), (b, 1.2, zb), (a, 1.2, zb)))
        for x in (a, b):
            self.add(
                self.camera.line(
                    '#dfeaff', 14, (x, 0.22, self.far_z), (x, -1.15, zb), extra='filter="url(#glow)" opacity=".7"'
                )
            )
            self.add(self.camera.line('#fff', 4, (x, 0.22, self.far_z), (x, -1.15, zb)))
            self.add(self.camera.line('#a8957f', 7, (x, 0.95, self.far_z), (x, -0.45, zb)))
        self.add('</g>')
        self.add(
            self.camera.poly(
                '#e8b51a', (a, 0, self.far_z - 0.16), (b, 0, self.far_z - 0.16), (b, 0, self.far_z), (a, 0, self.far_z)
            )
        )
        self.add(
            self.camera.poly(
                '#dfeaff',
                (a, 0, self.far_z),
                (b, 0, self.far_z),
                (b + 0.25, 0, 4.6),
                (a - 0.25, 0, 4.6),
                extra='opacity=".1"',
            )
        )
        sx, sy = self.camera.p((a + b) / 2, h + 0.34, self.far_z)
        self.add(
            f'<rect x="{sx - 62:.0f}" y="{sy - 16:.0f}" width="124" height="28" rx="3" fill="#0c3a1c" stroke="#1f7a3c" stroke-width="2"/><text x="{sx:.0f}" y="{sy + 5:.0f}" font-family="Arial Black,Arial" font-weight="900" font-size="18" fill="#6dffa0" text-anchor="middle">STAIRS ↓</text>'
        )
        self.add(poster(488, 352, 92, 128, '#a5141f', KT_POSTER, -1.5))
        self.add(
            poster(
                618,
                344,
                106,
                142,
                '#efe6cc',
                '<text x="50" y="30" font-size="28" fill="#c8102e">LOST</text><path d="M24 78 Q22 44 50 42 Q78 44 76 78 Q74 98 50 102 Q26 98 24 78 Z" fill="#e0b491" stroke="#151010" stroke-width="2"/>'
                '<path d="M24 76 Q20 56 30 50 L31 72 Z M76 76 Q80 56 70 50 L69 72 Z" fill="#3a2416"/><circle cx="41" cy="77" r="2.500"/><circle cx="59" cy="77" r="2.500"/><path d="M43 92 q7 -5 14 0" stroke="#151010" stroke-width="2" fill="none"/>'
                '<text x="50" y="120" font-size="16" fill="#151010">HAIRLINE</text><text x="50" y="134" font-size="11" fill="#151010">CALL PAT</text>',
                2,
            )
        )
        self.add(
            '<g><rect x="776" y="392" width="30" height="24" fill="#c8102e"/><path d="M791 396 q7 8 0 16 q-7 -7 0 -16" fill="#fff"/><rect x="779" y="440" width="24" height="62" rx="8" fill="#c01a26" stroke="#3a060b" stroke-width="2"/><rect x="782" y="458" width="18" height="18" fill="#efe6cc"/>'
            '<path d="M786 440 v-9 h14 M786 432 q-16 4 -13 34" stroke="#111" stroke-width="4" fill="none"/><path d="M784 446 v46" stroke="#ff7a80" stroke-width="2" opacity=".7"/></g>'
        )

    def draw_exit_corridor(self):
        a, b, h = -0.95, 0.25, 2.2
        zb = 10.5
        self.add(
            self.camera.poly(
                '#050303',
                (a, 0, self.far_z),
                (a, h, self.far_z),
                (b, h, self.far_z),
                (b, 0, self.far_z),
                extra='stroke="#8a6a48" stroke-width="5"',
            )
        )
        self.add(
            self.camera.poly('#2c1614', (a, 0, self.far_z), (a, h, self.far_z), (a, h, zb), (a, 0, zb))
            + self.camera.poly('#1c0d0c', (a, 0, zb), (a, h, zb), (b, h, zb), (b, 0, zb))
            + self.camera.poly('#241a16', (a, 0, self.far_z), (b, 0, self.far_z), (b, 0, zb), (a, 0, zb))
        )
        ex, ey = self.camera.p((a + b) / 2, 1.85, zb)
        self.add(
            f'<circle cx="{ex:.0f}" cy="{ey:.0f}" r="60" fill="url(#green)"/><rect x="{ex - 20:.0f}" y="{ey - 8:.0f}" width="40" height="15" fill="#0f5a2a"/><text x="{ex:.0f}" y="{ey + 4:.0f}" font-family="Arial Black,Arial" font-weight="900" font-size="12" fill="#8dffb4" text-anchor="middle">EXIT</text>'
        )

    def draw_drinks_machine(self):
        x0, x1, zf, zb2, ht = -2.45, -1.5, 5.15, 5.95, 1.95
        G = far_plane(self.camera, zf)
        mx, my = G.fn((x0 + x1) / 2, 1.0)
        self.add(
            f'<ellipse cx="{mx:.0f}" cy="{my:.0f}" rx="230" ry="240" fill="url(#cool)"/>'
            + self.camera.poly(
                '#7fc8ff', (x0, 0, zf), (x1, 0, zf), (x1 + 0.3, 0, 4.1), (x0 - 0.1, 0, 4.1), extra='opacity=".16"'
            )
        )
        self.add(box(self.camera, x0, x1, 0, ht, zf, zb2, '#1a3768', '#2a4a80', '#0c1a33'))
        self.add(
            G.rect('#e9f6ff', x0 + 0.05, 1.64, 0.85, 0.25)
            + G.rect('#cfeaff', x0 + 0.06, 0.56, 0.62, 1.02, 'stroke="#070b14" stroke-width="3"')
            + G.rect('#070b14', x0 + 0.08, 0.16, 0.58, 0.24, 'stroke="#3a5a8a" stroke-width="2"')
        )
        tx, ty = G.fn((x0 + x1) / 2, 1.685)
        self.add(
            f'<text x="{tx:.0f}" y="{ty:.0f}" font-family="Impact,Arial Black" font-size="26" fill="#c8102e" text-anchor="middle" textLength="118" lengthAdjust="spacingAndGlyphs">COLD ONES</text>'
        )
        for k in range(4):
            y = G.fn(0, 0.6 + k * 0.245)[1]
            for i, kd in enumerate(('kt', 'tx', 'root', 'lite')):
                if (k, i) != (1, 2):
                    self.add(can(G.fn(x0 + 0.14 + i * 0.153, 0)[0], y, 17, kd))
            self.add(G.rect('#5a7a98', x0 + 0.06, 0.575 + k * 0.245, 0.62, 0.022))
        self.add(
            G.rect('#0a1222', x0 + 0.74, 1.2, 0.15, 0.34)
            + ''.join(
                G.rect('#9ab4d8', x0 + 0.76 + (i % 2) * 0.06, 1.44 - (i // 2) * 0.08, 0.04, 0.045) for i in range(6)
            )
            + G.disc('#7dff9a', x0 + 0.815, 1.08, 0.03)
            + G.rect('#c3c8cf', x0 + 0.78, 0.84, 0.07, 0.14)
        )

    def draw_exit_wall_posters(self):
        self.add(
            poster(
                880,
                352,
                100,
                138,
                '#efe6cc',
                '<text x="50" y="30" font-size="25" fill="#151010">WANTED</text><path d="M28 66 Q28 42 50 42 Q72 42 72 66 V74 H28 Z" fill="#1c2440"/><path d="M28 71 H92 Q90 79 78 79 H28 Z" fill="#131a30"/><path d="M32 78 H68 Q68 102 50 104 Q32 102 32 78 Z" fill="#e0b491" stroke="#151010" stroke-width="1.500"/>'
                '<circle cx="43" cy="86" r="2.200"/><circle cx="57" cy="86" r="2.200"/><path d="M44 95 h12" stroke="#151010" stroke-width="2"/><text x="50" y="124" font-size="15" fill="#c8102e">NOT FRANKIE</text>',
                1.5,
            )
        )
        self.add(poster(1022, 358, 88, 122, '#a5141f', KT_POSTER, -2))

    def draw_door_frame(self):
        self.add(
            self.camera.wall(
                '#14161a',
                self.door_x,
                self.door_near_z - 0.12,
                self.door_far_z + 0.12,
                0,
                self.door_height + 0.12,
                'stroke="#050608" stroke-width="2"',
            )
        )

    def draw_view_into_booth(self):
        doorway = self.camera.wall('', self.door_face, self.door_near_z, self.door_far_z, 0, self.door_height)
        self.add(f'<clipPath id="doorway">{doorway}</clipPath><g clip-path="url(#doorway)">')
        self.draw_booth_walls()
        self.draw_desk()
        self.add('</g>')
        self.draw_raised_shutter()

    def draw_booth_walls(self):
        back = self.booth_side * 5.2
        self.add(self.camera.wall('#3b2f3f', back, 3, 12, 0, 4))
        for z in (6.6, 7.4, 8.2):
            self.add(self.camera.wall('#2d2431', back, z, z + 0.4, 0, 4))
        self.add(
            self.camera.poly(
                '#4a3626', (self.door_x, 0, self.near_z), (back, 0, self.near_z), (back, 0, 12), (self.door_x, 0, 12)
            )
        )
        self.add(self.camera.wall('#e9b96a', self.door_x * 1.06, self.door_far_z, self.door_far_z + 0.3, 0, 3))

    def draw_desk(self):
        """Redban himself sits behind it, drawn live by js/toons/redban.js."""
        x, y = self.camera.p(self.booth_side * 4.1, 1.12, 5.9)
        self.add(
            f'<g transform="translate({x:.0f} {y + DESK_DROP:.0f}) scale({-self.booth_side} 1)">'
            '<circle cx="42" cy="-60" r="150" fill="url(#green)"/>'
            '<rect x="-120" y="42" width="260" height="150" fill="#2a1c14"/><rect x="-120" y="36" width="260" height="10" fill="#6b4a30"/>'
            '</g>'
        )

    def draw_raised_shutter(self):
        bottom = self.door_height - 0.2
        self.add(self.camera.wall('url(#door)', self.door_face, self.door_near_z, self.door_far_z, bottom, self.door_height))
        self.add(self.camera.wall('#e8b51a', self.door_face, self.door_near_z, self.door_far_z, bottom, bottom + 0.07))

    def draw_shut_door(self):
        self.add(
            self.camera.wall(
                'url(#door)',
                self.door_face,
                self.door_near_z,
                self.door_far_z,
                0,
                self.door_height,
                'stroke="#0c0d10" stroke-width="3"',
            )
        )
        self.add(self.camera.wall('#e8b51a', self.door_face, self.door_near_z, self.door_far_z, 0.04, 0.3))
        for k in range(5):
            a = self.door_near_z + 0.04 + k * 0.25
            self.add(
                self.camera.poly(
                    '#16130c',
                    (self.door_face, 0.04, a),
                    (self.door_face, 0.3, a + 0.1),
                    (self.door_face, 0.3, min(a + 0.22, self.door_far_z)),
                    (self.door_face, 0.04, a + 0.12),
                )
            )
        self.add(self.camera.wall('#0a0d12', self.door_face, 3.5, 4.05, 1.5, 1.85, 'stroke="#70787f" stroke-width="3"'))
        self.add(self.camera.wall('#ffcf7a', self.door_face, 3.53, 4.02, 1.53, 1.82, 'opacity=".5"'))
        self.add(self.camera.wall_text('BOOTH', self.door_face, 3.76, 1.12, 0.24, '#e9e4d8'))
        self.add(self.camera.wall('#b9bec6', self.door_face, 4.2, 4.27, 0.88, 1.12))

    def draw_on_air_sign(self):
        self.add(self.camera.wall('#ff2020', self.door_face, 3.35, 4.2, 2.36, 2.66, 'filter="url(#glow)" opacity=".7"'))
        self.add(
            self.camera.wall('#5a0a0d', self.door_face, 3.35, 4.2, 2.36, 2.66, 'stroke="#140304" stroke-width="3"')
        )
        self.add(self.camera.wall_text('ON AIR', self.door_face, 3.76, 2.43, 0.19, '#ff6a60', 'Arial Black,Arial'))

    def draw_taped_cable(self):
        q = self.booth_side * -1
        self.add(
            self.camera.line(
                '#060505',
                9,
                (self.booth_side * 2.55, 0, 3.8),
                (self.booth_side * 1.4, 0, 4.1),
                (q * 0.3, 0, 5.2),
                (q * 0.35, 0, 5.98),
                extra='stroke-linejoin="round"',
            )
        )
        self.add(
            self.camera.line('#8b8f96', 20, (self.booth_side * 1.5, 0, 4.07), (self.booth_side * 1.36, 0, 4.12))
            + self.camera.line('#8b8f96', 14, (q * 0.12, 0, 5.02), (q * 0.2, 0, 5.1))
        )

    def draw_opposite_wall_sign(self):
        if self.booth_side > 0:
            self.add(
                self.camera.wall('#d8c69a', -self.half_width, 3.3, 4.2, 1.25, 2.3, 'stroke="#3a2a1a" stroke-width="3"')
                + self.camera.wall('#7a1a1a', -self.half_width + 0.01, 3.38, 4.12, 1.75, 2.2)
                + self.camera.wall_text('SIGN UP', -self.half_width + 0.01, 3.75, 1.88, 0.2, '#f2ede4')
                + self.camera.wall_text('6 PM SHARP', -self.half_width + 0.01, 3.75, 1.45, 0.13, '#2a1a10')
            )
        else:
            self.add(
                self.camera.wall('#d8c69a', self.half_width, 3.9, 4.8, 1.25, 2.3, 'stroke="#3a2a1a" stroke-width="3"')
                + self.camera.wall_text('QUIET', self.half_width - 0.01, 4.35, 1.88, 0.27, '#a5141f')
                + self.camera.wall_text('SHOW ON', self.half_width - 0.01, 4.35, 1.5, 0.18, '#2a1a10')
            )

    def draw_overhead_light(self):
        lx, ly = self.camera.p(self.booth_side * 0.35, self.ceiling, 4.3)
        self.add(
            f'<path d="M{lx:.0f} 0 V{ly + 4:.0f}" stroke="#0a0807" stroke-width="4"/><ellipse cx="{lx:.0f}" cy="{ly + 40:.0f}" rx="430" ry="300" fill="url(#lamp)"/>'
            f'<path d="M{lx - 46:.0f} {ly + 26:.0f} Q{lx:.0f} {ly - 22:.0f} {lx + 46:.0f} {ly + 26:.0f} Z" fill="#2c3a34" stroke="#0a0807" stroke-width="3"/><ellipse cx="{lx:.0f}" cy="{ly + 27:.0f}" rx="30" ry="9" fill="#fff6d0"/>'
        )
        px, py = self.camera.p(self.booth_side * 0.35, 0, 4.3)
        self.add(f'<ellipse cx="{px:.0f}" cy="{py:.0f}" rx="430" ry="95" fill="url(#lamp)"/>')
        rx, ry = self.camera.p(self.door_x, 2.4, 3.8)
        self.add(f'<circle cx="{rx:.0f}" cy="{ry:.0f}" r="420" fill="url(#red)"/>')
