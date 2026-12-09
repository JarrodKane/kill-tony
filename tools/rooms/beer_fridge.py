import random

from .cans import can, CAN_DEFS
from .geometry import Plane
from .posters import frieze
from .room import Room


class BeerFridge(Room):
    def __init__(self):
        super().__init__()
        self.rng = random.Random(21)
        self.inside_left, self.inside_right, self.inside_top, self.inside_bottom = 628, 1072, 196, 766

    def note(self):
        return 'Green room fridge, straight on. Timmy turns up on the left.'

    def defs(self):
        return (
            CAN_DEFS
            + '''
<linearGradient id="wall" x1="0" x2="1"><stop offset="0" stop-color="#1d1b21"/><stop offset=".5" stop-color="#34323b"/><stop offset="1" stop-color="#1d1b21"/></linearGradient>
<linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a291d"/><stop offset="1" stop-color="#1a110b"/></linearGradient>
<linearGradient id="cab" x1="0" x2="1"><stop offset="0" stop-color="#3b3f47"/><stop offset=".08" stop-color="#23252a"/><stop offset="1" stop-color="#1b1c20"/></linearGradient>
<linearGradient id="head" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#58b4f5"/><stop offset="1" stop-color="#1c4fb4"/></linearGradient>
<linearGradient id="inside" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4fbff"/><stop offset="1" stop-color="#b4d6ea"/></linearGradient>
<linearGradient id="bin" x1="0" x2="1"><stop offset="0" stop-color="#245c3a"/><stop offset=".3" stop-color="#37925a"/><stop offset="1" stop-color="#173a25"/></linearGradient>
<radialGradient id="cool"><stop offset="0" stop-color="#9fd6ff" stop-opacity=".5"/><stop offset="1" stop-color="#9fd6ff" stop-opacity="0"/></radialGradient>
<radialGradient id="dark" cx=".53" cy=".5" r=".7"><stop offset=".45" stop-opacity="0"/><stop offset="1" stop-opacity=".5"/></radialGradient>'''
        )

    def draw(self):
        self.draw_shell()
        self.draw_fridge_light()
        self.draw_house_rules()
        self.draw_cabinet()
        self.draw_shelves_of_cans()
        self.draw_glass_door()
        self.draw_recycling_bin()

    def draw_shell(self):
        P = Plane(lambda u, v: (u, v))  # straight-on wall, in pixels
        self.add(
            '<rect width="1600" height="900" fill="#1b1a1f"/>', '<rect width="1600" height="770" fill="url(#wall)"/>'
        )
        flip = Plane(lambda u, v: (u * 330, 150 - (v - 0) * 330))
        self.add(
            frieze(flip, 0, 4.86, 0, 0.46, 1, self.rng) + '<rect y="148" width="1600" height="11" fill="#060607"/>'
        )
        for y in range(230, 760, 88):  # wall boards
            self.add(
                f'<path d="M0 {y} H1600" stroke="#000" stroke-width="3" opacity=".3"/><path d="M0 {y + 3} H1600" stroke="#fff" stroke-width="1" opacity=".05"/>'
            )
        self.add(
            '<rect y="738" width="1600" height="34" fill="#0c0b0d"/><rect y="770" width="1600" height="130" fill="url(#floor)"/>'
        )
        for x in range(-900, 2600, 190):
            self.add(
                f'<path d="M{800 + (x - 800) * .62:.0f} 770 L{x} 900" stroke="#000" stroke-width="3" opacity=".35"/>'
            )

    def draw_fridge_light(self):
        self.add(
            '<ellipse cx="850" cy="450" rx="760" ry="520" fill="url(#cool)"/><path d="M590 822 H1110 L1290 900 H410 Z" fill="#bfe6ff" opacity=".3"/>'
        )

    def draw_house_rules(self):
        self.add(
            '<g transform="rotate(-2 330 330)"><rect x="236" y="222" width="196" height="232" fill="#000" opacity=".45"/><rect x="228" y="212" width="196" height="232" fill="#efe6cc"/><g font-family="Impact,Arial Black" text-anchor="middle" fill="#1a1412"><text x="326" y="256" font-size="34" fill="#c8102e">FRIDGE RULES</text>'
            '<text x="326" y="300" font-size="25">1 EACH</text><text x="326" y="338" font-size="25">NOT FOR THE BUS</text><text x="326" y="376" font-size="25">TIMMY: ZERO</text><text x="326" y="420" font-size="20" fill="#6b5f50">- MANAGEMENT</text></g><circle cx="326" cy="220" r="7" fill="#c8102e"/></g>'
        )

    def draw_cabinet(self):
        x0, x1, y0, y1 = 590, 1110, 62, 822
        self.add(
            f'<ellipse cx="850" cy="828" rx="330" ry="20" fill="#000" opacity=".7"/><path d="M{x1} {y0} L{x1 + 46} {y0 + 24} V{y1 - 26} L{x1} {y1} Z" fill="#101114"/><rect x="{x0}" y="{y0}" width="{x1 - x0}" height="{y1 - y0}" rx="8" fill="url(#cab)" stroke="#08090b" stroke-width="4"/>'
        )
        self.add(
            f'<rect x="606" y="76" width="488" height="92" rx="5" fill="#dff3ff" filter="url(#glow)" opacity=".55"/><rect x="606" y="76" width="488" height="92" rx="5" fill="url(#head)" stroke="#0a1430" stroke-width="4"/>'
            '<text x="850" y="145" font-family="Impact,Arial Black" font-size="66" fill="#fff" stroke="#0a1f5a" stroke-width="7" paint-order="stroke" text-anchor="middle" letter-spacing="5">ICE COLD</text><path d="M614 168 l9 24 l9 -24 l7 15 l8 -15 Z M1046 168 l8 18 l8 -18 l9 27 l9 -27 Z" fill="#eaf8ff"/>'
        )
        self.add(
            f'<rect x="606" y="782" width="488" height="30" fill="#0b0c0e"/>'
            + ''.join(f'<rect x="{620 + i * 20}" y="788" width="11" height="18" fill="#26282d"/>' for i in range(23))
        )

    def draw_shelves_of_cans(self):
        self.add(
            f'<rect x="{self.inside_left}" y="{self.inside_top}" width="{self.inside_right - self.inside_left}" height="{self.inside_bottom - self.inside_top}" fill="#8fb9d2"/><rect x="{self.inside_left + 24}" y="{self.inside_top + 20}" width="{self.inside_right - self.inside_left - 48}" height="{self.inside_bottom - self.inside_top - 34}" fill="url(#inside)"/>'
        )
        kinds = ['kt', 'lite', 'root', 'tx', 'zap']
        n, rows = 9, 5
        step, gap = (self.inside_right - self.inside_left - 20) / n, (self.inside_bottom - self.inside_top - 12) / rows
        for k in range(rows):
            y = self.inside_top + gap * (k + 1) + 2
            self.add(
                f'<path d="M{self.inside_left + 24} {y - 13:.0f} H{self.inside_right - 24} L{self.inside_right} {y:.0f} H{self.inside_left} Z" fill="#dcebf4"/>'
            )
            row = [(kinds[(k + (i // 3) * 2) % 5]) for i in range(n)]
            for i in range(n):  # second row of cans behind
                if not (k == 4 and i > 5):
                    self.add(
                        can(
                            self.inside_left + 24 + (self.inside_right - self.inside_left - 48) / n * (i + 0.5),
                            y - 11,
                            37,
                            row[i],
                            0.35,
                        )
                    )
            for i in range(n):
                if (k, i) in ((2, 0), (2, 1), (3, 0), (4, 6), (4, 7), (4, 8)):
                    continue  # Timmy has been here
                self.add(can(self.inside_left + 10 + step * (i + 0.5), y - 2, 43, row[i]))
            self.add(
                f'<rect x="{self.inside_left}" y="{y - 2:.0f}" width="{self.inside_right - self.inside_left}" height="10" fill="#f4f7f9" stroke="#6f7d88" stroke-width="1"/>'
                + ''.join(
                    f'<rect x="{self.inside_left + 22 + j * 148}" y="{y - 1:.0f}" width="38" height="8" fill="#e8b51a"/>'
                    for j in range(3)
                )
            )

    def draw_glass_door(self):
        self.add(
            f'<rect x="{self.inside_left}" y="{self.inside_top}" width="7" height="{self.inside_bottom - self.inside_top}" fill="#fff"/><rect x="{self.inside_right - 7}" y="{self.inside_top}" width="7" height="{self.inside_bottom - self.inside_top}" fill="#fff"/>'
        )
        self.add(
            f'<path d="M{self.inside_left + 70} {self.inside_top} H{self.inside_left + 190} L{self.inside_left + 60} {self.inside_bottom} H{self.inside_left} V{self.inside_top + 330} Z" fill="#fff" opacity=".13"/><path d="M{self.inside_left + 300} {self.inside_top} H{self.inside_left + 340} L{self.inside_left + 200} {self.inside_bottom} H{self.inside_left + 164} Z" fill="#fff" opacity=".09"/>'
        )
        self.add(
            '<g fill="#fff" opacity=".5">'
            + ''.join(
                f'<circle cx="{self.rng.uniform(self.inside_left + 12, self.inside_right - 12):.0f}" cy="{self.rng.uniform(self.inside_bottom - 120, self.inside_bottom - 8):.0f}" r="{self.rng.uniform(1, 2.6):.1f}"/>'
                for _ in range(46)
            )
            + '</g>'
        )
        self.add(
            f'<rect x="{self.inside_left - 8}" y="{self.inside_top - 8}" width="{self.inside_right - self.inside_left + 16}" height="{self.inside_bottom - self.inside_top + 16}" rx="5" fill="none" stroke="#202227" stroke-width="17"/><rect x="{self.inside_left - 1}" y="{self.inside_top - 1}" width="{self.inside_right - self.inside_left + 2}" height="{self.inside_bottom - self.inside_top + 2}" fill="none" stroke="#5d6570" stroke-width="2"/>'
            '<rect x="600" y="392" width="15" height="196" rx="7" fill="#c3c8cf" stroke="#1a1b1e" stroke-width="3"/><rect x="604" y="400" width="4" height="180" rx="2" fill="#fff"/>'
        )
        self.add(
            '<g transform="rotate(3 1010 640)"><rect x="948" y="612" width="104" height="74" fill="#fff3a0"/><g font-family="Marker Felt,Comic Sans MS,cursive" text-anchor="middle" fill="#1a1412"><text x="1000" y="642" font-size="23">PUT IT</text><text x="1000" y="670" font-size="23" fill="#c8102e">BACK!!</text></g></g>'
        )

    def draw_recycling_bin(self):
        self.add(
            '<ellipse cx="1262" cy="806" rx="92" ry="13" fill="#000" opacity=".6"/>'
            + can(1228, 566, 40, 'kt')
            + can(1296, 570, 40, 'lite')
            + f'<g transform="rotate(24 1262 560)">{can(1262, 566, 40, "zap")}</g>'
            '<path d="M1184 556 H1340 L1324 806 H1200 Z" fill="url(#bin)" stroke="#0b1a12" stroke-width="4"/><rect x="1176" y="546" width="172" height="22" rx="6" fill="#2f7a4c" stroke="#0b1a12" stroke-width="4"/><text x="1262" y="690" font-family="Impact,Arial Black" font-size="32" fill="#dff5e6" text-anchor="middle">EMPTIES</text>'
            f'<g transform="rotate(88 1160 800)">{can(1160, 836, 36, "root")}</g>'
        )
        self.add('<rect width="1600" height="900" fill="url(#dark)"/>')
