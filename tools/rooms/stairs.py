from .geometry import Camera
from .room import Room


class Stairs(Room):
    def __init__(self):
        super().__init__()
        self.camera = Camera(620, 100, 1.6)  # standing at the top, looking down
        self.half_width, self.first_step_z, self.step_depth, self.step_height, self.step_count = (
            1.35,
            1.3,
            0.32,
            0.17,
            10,
        )
        self.last_step_z, self.far_z = (
            self.first_step_z + self.step_count * self.step_depth,
            self.first_step_z + self.step_count * self.step_depth + 0.85,
        )
        self.landing_height, self.ceiling, self.near_z = -self.step_count * self.step_height, 2.3, 0.55
        self.stair_height = (
            lambda z, up=0: -(min(z, self.last_step_z) - self.first_step_z) * self.step_height / self.step_depth + up
        )  # height of the stair line at z

    def note(self):
        return 'Stairs, from the top looking down: LED strips, handrails, BEAST mosaic on the landing wall (see reference/PatONeill_Stairs.png).'

    def defs(self):
        return '''
<linearGradient id="lw" x1="0" x2="1"><stop offset="0" stop-color="#41362d"/><stop offset=".7" stop-color="#75675a"/><stop offset="1" stop-color="#4a3f35"/></linearGradient>
<linearGradient id="rw" x1="1" x2="0"><stop offset="0" stop-color="#352c25"/><stop offset=".7" stop-color="#665a4d"/><stop offset="1" stop-color="#40362d"/></linearGradient>
<linearGradient id="far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d1713"/><stop offset="1" stop-color="#3b3129"/></linearGradient>
<radialGradient id="lamp"><stop offset="0" stop-color="#fff0c4" stop-opacity=".9"/><stop offset=".3" stop-color="#ffe0a0" stop-opacity=".35"/><stop offset="1" stop-color="#ffe0a0" stop-opacity="0"/></radialGradient>
<pattern id="mosaic" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#c9473a"/><rect width="5" height="5" fill="#df6049"/><rect x="5" y="5" width="5" height="5" fill="#ab382d"/></pattern>
<pattern id="grout" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 0 H6 M0 0 V6" stroke="#000" stroke-width="1" opacity=".22"/></pattern>'''

    def draw(self):
        self.draw_shell()
        self.draw_landing()
        self.draw_beast_mosaic()
        self.draw_steps()
        self.draw_led_strips_and_rails()
        self.draw_duct_and_pipe()
        self.draw_caged_light()

    def draw_shell(self):
        self.add('<rect width="1600" height="900" fill="#15110e"/>')
        for s, g in ((-1, 'lw'), (1, 'rw')):
            x = s * self.half_width
            self.add(
                self.camera.poly(
                    f'url(#{g})',
                    (x, self.ceiling, self.near_z),
                    (x, self.ceiling, self.far_z),
                    (x, self.landing_height, self.far_z),
                    (x, self.landing_height, self.near_z),
                )
            )
            # darker paint under the rail, following the stairs down
            self.add(
                self.camera.poly(
                    '#000',
                    (x, self.stair_height(self.near_z, 0.84), self.near_z),
                    (x, self.stair_height(self.last_step_z, 0.84), self.last_step_z),
                    (x, self.landing_height + 0.84, self.far_z),
                    (x, self.landing_height, self.far_z),
                    (x, self.landing_height, self.last_step_z),
                    (x, self.stair_height(self.near_z), self.near_z),
                    extra='opacity=".28"',
                )
            )
        self.add(
            self.camera.poly(
                '#2b241e',
                (-self.half_width, self.ceiling, self.near_z),
                (self.half_width, self.ceiling, self.near_z),
                (self.half_width, self.ceiling, self.far_z),
                (-self.half_width, self.ceiling, self.far_z),
            )
        )

    def draw_landing(self):
        self.add(
            self.camera.poly(
                'url(#far)',
                (-self.half_width, self.ceiling, self.far_z),
                (self.half_width, self.ceiling, self.far_z),
                (self.half_width, self.landing_height, self.far_z),
                (-self.half_width, self.landing_height, self.far_z),
            )
        )
        self.add(
            self.camera.poly(
                '#54483d',
                (-self.half_width, self.landing_height, self.last_step_z),
                (self.half_width, self.landing_height, self.last_step_z),
                (self.half_width, self.landing_height, self.far_z),
                (-self.half_width, self.landing_height, self.far_z),
            )
        )
        self.add(
            self.camera.wall(
                '#080605',
                self.half_width,
                self.last_step_z + 0.12,
                self.far_z - 0.08,
                self.landing_height,
                self.landing_height + 2.05,
                'stroke="#6a5c4e" stroke-width="4"',
            )
        )

    def draw_beast_mosaic(self):
        x0, y0 = self.camera.p(-0.98, self.landing_height + 2.65, self.far_z)
        x1, y1 = self.camera.p(0.98, self.landing_height + 0.72, self.far_z)
        w, h, m = x1 - x0, y1 - y0, (x0 + x1) / 2
        self.add(
            f'<g><rect x="{x0 - 5:.0f}" y="{y0 - 5:.0f}" width="{w + 10:.0f}" height="{h + 10:.0f}" fill="#120d0a"/><rect x="{x0:.0f}" y="{y0:.0f}" width="{w:.0f}" height="{h:.0f}" fill="url(#mosaic)"/>'
            f'<svg x="{x0:.0f}" y="{y0:.0f}" width="{w:.0f}" height="{h:.0f}" viewBox="0 0 200 197" preserveAspectRatio="none">'
            '<path d="M0 197 V150 Q30 92 62 88 L70 58 L92 80 H112 L134 58 L140 90 Q172 96 200 150 V197 Z" fill="#d9d0c4"/>'
            '<path d="M66 100 l26 10 l-22 8 Z M138 100 l-26 10 l22 8 Z" fill="#1a0f0c"/>'
            '<path d="M62 138 Q102 122 142 138 Q138 176 102 180 Q66 176 62 138 Z" fill="#1a0f0c"/>'
            '<path d="M68 138 l8 16 l8 -19 l9 20 l9 -21 l9 21 l9 -20 l8 19 l8 -16 M76 170 l8 -13 l9 17 l9 -17 l9 17 l9 -17 l8 13" fill="#efe8da"/>'
            '<rect width="200" height="197" fill="url(#grout)"/>'
            f'<text x="100" y="50" font-family="Impact,Arial Black" font-size="50" fill="#f6f0e4" stroke="#5a1410" stroke-width="3" paint-order="stroke" text-anchor="middle" textLength="168" lengthAdjust="spacingAndGlyphs">BEAST</text></svg></g>'
        )

    def draw_steps(self):
        for i in range(self.step_count - 1, -5, -1):
            z, hgt = self.first_step_z + i * self.step_depth, -i * self.step_height
            zn, zf = max(z, 0.5), z + self.step_depth
            if zf <= 0.55:
                continue
            shade = 92 - abs(i - 4) * 4
            self.add(
                self.camera.poly(
                    f'rgb({shade},{int(shade * .88)},{int(shade * .77)})',
                    (-self.half_width, hgt, zn),
                    (self.half_width, hgt, zn),
                    (self.half_width, hgt, zf),
                    (-self.half_width, hgt, zf),
                )
            )
            self.add(
                self.camera.poly(
                    '#0c0907',
                    (-self.half_width, hgt, zn),
                    (self.half_width, hgt, zn),
                    (self.half_width, hgt, min(zn + self.step_depth * 0.5, zf)),
                    (-self.half_width, hgt, min(zn + self.step_depth * 0.5, zf)),
                    extra='opacity=".45"',
                )
            )
            self.add(
                self.camera.poly(
                    '#b3a491',
                    (-self.half_width, hgt, zf - 0.055),
                    (self.half_width, hgt, zf - 0.055),
                    (self.half_width, hgt, zf),
                    (-self.half_width, hgt, zf),
                )
            )
            self.add(self.camera.line('#0b0806', 3, (-self.half_width, hgt, zf), (self.half_width, hgt, zf)))

    def draw_led_strips_and_rails(self):
        for s in (-1, 1):
            x = s * (self.half_width - 0.01)
            led = [
                (x, self.stair_height(0.6, 0.2), 0.6),
                (x, self.stair_height(self.last_step_z, 0.2), self.last_step_z),
            ]
            self.add(self.camera.line('#dfeaff', 34, *led, extra='filter="url(#glow)" opacity=".35"'))
            self.add(
                self.camera.poly(
                    '#fff',
                    (x, self.stair_height(0.6, 0.215), 0.6),
                    (x, self.stair_height(self.last_step_z, 0.215), self.last_step_z),
                    (x, self.stair_height(self.last_step_z, 0.185), self.last_step_z),
                    (x, self.stair_height(0.6, 0.185), 0.6),
                    extra='stroke="#fff" stroke-width="2"',
                )
            )
            r = s * (self.half_width - 0.1)
            for z in (1.35, 2.15, 2.95, 3.75, 4.45):
                self.add(
                    self.camera.line(
                        '#4d4339',
                        round(16 / z, 1),
                        (r, self.stair_height(z, 0.86), z),
                        (r, self.stair_height(z, 0.76), z),
                        (s * self.half_width, self.stair_height(z, 0.74), z),
                    )
                )
            rail = lambda a, b: [
                (r, self.stair_height(0.6, a), 0.6),
                (r, self.stair_height(self.last_step_z, a), self.last_step_z),
                (r, self.stair_height(self.last_step_z, b), self.last_step_z),
                (r, self.stair_height(0.6, b), 0.6),
            ]
            self.add(self.camera.poly('#7d6f60', *rail(0.91, 0.85), extra='stroke="#15100c" stroke-width="2"'))
            self.add(self.camera.poly('#c2b29d', *rail(0.91, 0.89)))

    def draw_duct_and_pipe(self):
        dz = 3.3
        self.add(
            self.camera.poly(
                '#191411',
                (-0.95, 2.3, dz),
                (0.95, 2.3, dz),
                (0.95, 1.5, dz),
                (-0.95, 1.5, dz),
                extra='stroke="#5d5146" stroke-width="4"',
            )
        )
        ax, ay = self.camera.p(-1.0, 1.42, dz)
        bx, by = self.camera.p(0.9, 2.0, dz)
        for col, wd, dash in (('#0c0908', 15, ''), ('#7a5c45', 11, 'stroke-dasharray="6 4"')):
            self.add(
                f'<path d="M{ax:.0f} {ay:.0f} Q{(ax + bx) / 2 + 20:.0f} {ay - 8:.0f} {bx:.0f} {by:.0f}" stroke="{col}" stroke-width="{wd}" fill="none" {dash}/>'
            )

    def draw_caged_light(self):
        lx, ly = self.camera.p(-self.half_width, 1.05, 2.35)
        self.add(
            f'<ellipse cx="{lx:.0f}" cy="{ly:.0f}" rx="230" ry="170" fill="url(#lamp)"/><rect x="{lx - 9:.0f}" y="{ly - 34:.0f}" width="12" height="68" rx="4" fill="#2a221c"/>'
            f'<ellipse cx="{lx + 14:.0f}" cy="{ly:.0f}" rx="17" ry="28" fill="#fffbe9"/><g stroke="#2a221c" stroke-width="3" fill="none"><ellipse cx="{lx + 14:.0f}" cy="{ly:.0f}" rx="19" ry="31"/>'
            f'<path d="M{lx - 3:.0f} {ly - 10:.0f} h35 M{lx - 3:.0f} {ly + 10:.0f} h35 M{lx + 14:.0f} {ly - 31:.0f} v62"/></g>'
        )
