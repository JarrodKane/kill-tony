import random

from .geometry import Camera, Plane
from .room import Room


class Backstage(Room):
    def __init__(self):
        super().__init__()
        self.rng = random.Random(3)
        self.camera = Camera(800, 300, 1.9)
        self.far_z = 800 * 1.9 / 344  # floor meets the wall at y 644
        self.floor = Plane(lambda u, v: self.camera.p(u, 0, v))

    def note(self):
        return 'Backstage: curtain, fly ropes, ladder, make-up mirror, road cases.'

    def defs(self):
        return '''
<linearGradient id="vel" x1="0" x2="1"><stop offset="0" stop-color="#5a0a12"/><stop offset="1" stop-color="#a01824"/></linearGradient><linearGradient id="leak" x1="0" x2="1"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".75"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></linearGradient>
<linearGradient id="case" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d3036"/><stop offset="1" stop-color="#15171a"/></linearGradient><linearGradient id="mirror" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a9bcc2"/><stop offset="1" stop-color="#4c5a60"/></linearGradient>
<radialGradient id="lamp"><stop offset="0" stop-color="#ffd58a" stop-opacity=".42"/><stop offset="1" stop-color="#ffd58a" stop-opacity="0"/></radialGradient>'''

    def draw(self):
        self.draw_bricks_and_floor()
        self.draw_fly_ropes()
        self.draw_ladder()
        self.draw_makeup_mirror()
        self.draw_quiet_sign()
        self.draw_road_cases()
        self.draw_coiled_cable()
        self.draw_curtain_and_stage_light()
        self.draw_work_light()

    def draw_bricks_and_floor(self):
        self.add('<rect width="1600" height="900" fill="#120c09"/>')
        bricks = []
        for j in range(22):  # every brick its own shade, so it doesn't read as a tile
            for i in range(-1, 20):
                s = self.rng.uniform(0.8, 1.15)
                bricks.append(
                    f'<rect x="{i * 84 + (j % 2) * 42 + 2}" y="{j * 29 + 2}" width="80" height="25" rx="2" fill="rgb({int(98 * s)},{int(52 * s)},{int(38 * s)})"/>'
                )
        self.add(
            '<rect width="1600" height="640" fill="#241410"/>'
            + ''.join(bricks)
            + '<rect width="1600" height="640" fill="#000" opacity=".22"/><rect y="610" width="1600" height="34" fill="#0d0806"/>'
        )
        self.add(self.camera.poly('#33231a', (-6, 0, 1.6), (6, 0, 1.6), (6, 0, self.far_z), (-6, 0, self.far_z)))
        for i in range(-18, 19):
            self.add(self.camera.line('#100905', 3, (i * 0.3, 0, 1.6), (i * 0.3, 0, self.far_z)))

    def draw_fly_ropes(self):
        for i in range(7):
            x = 372 + i * 30
            self.add(
                f'<path d="M{x} 0 V330" stroke="#1a100a" stroke-width="10"/><path d="M{x} 0 V330" stroke="#c9ab78" stroke-width="6" stroke-dasharray="8 3"/><path d="M{x - 9} 336 q9 74 18 0" stroke="#c9ab78" stroke-width="6" fill="none"/><rect x="{x - 4}" y="314" width="8" height="44" rx="3" fill="#8f5a32"/>'
            )
        self.add('<rect x="352" y="326" width="222" height="15" fill="#6e4224" stroke="#1a0c05" stroke-width="3"/>')

    def draw_ladder(self):
        self.add(
            '<ellipse cx="690" cy="742" rx="150" ry="14" fill="#000" opacity=".5"/><path d="M706 262 L802 716" stroke="#7a5a1c" stroke-width="10"/><path d="M684 262 L760 716" stroke="#7a5a1c" stroke-width="10"/>'
            + ''.join(
                f'<path d="M{688 + k * 15:.0f} {300 + k * 78} h{24 + k * 4}" stroke="#5c4314" stroke-width="6"/>'
                for k in range(5)
            )
            + ''.join(
                f'<path d="M{664 - k * 12.5:.0f} {318 + k * 64} L{716 - k * 5:.0f} {318 + k * 64}" stroke="#ffd45a" stroke-width="12"/>'
                for k in range(7)
            )
            + '<path d="M672 262 L586 744 M706 262 L688 744" stroke="#1a1206" stroke-width="17"/><path d="M672 262 L586 744 M706 262 L688 744" stroke="#e8b51a" stroke-width="12"/><rect x="654" y="248" width="68" height="20" rx="4" fill="#c8102e" stroke="#1a0305" stroke-width="3"/>'
        )

    def draw_makeup_mirror(self):
        self.add(
            '<ellipse cx="985" cy="300" rx="260" ry="230" fill="url(#lamp)"/><rect x="872" y="176" width="226" height="236" rx="6" fill="#2b1a12" stroke="#0d0604" stroke-width="4"/><rect x="900" y="204" width="170" height="180" fill="url(#mirror)"/><path d="M912 372 L1010 208 H1042 L944 372 Z" fill="#fff" opacity=".18"/>'
        )
        for x, y in (
            [(886, 190 + i * 52) for i in range(5)]
            + [(1084, 190 + i * 52) for i in range(5)]
            + [(935, 190), (985, 190), (1035, 190)]
        ):
            self.add(f'<circle cx="{x}" cy="{y}" r="10" fill="#fff3cf" stroke="#b98f45" stroke-width="2"/>')
        self.add(
            '<text x="985" y="300" font-family="Marker Felt,Comic Sans MS,cursive" font-size="25" fill="#c8102e" text-anchor="middle" transform="rotate(-6 985 300)">ONE MINUTE!</text>'
            '<path d="M846 448 H1124 L1138 470 H832 Z" fill="#8a5a34"/><rect x="832" y="470" width="306" height="18" fill="#5c381e"/><path d="M850 488 V690 M1120 488 V690" stroke="#3a2212" stroke-width="14"/>'
            '<rect x="872" y="428" width="13" height="30" fill="#e8b4a0"/><rect x="892" y="436" width="20" height="22" rx="3" fill="#24406e"/><ellipse cx="1080" cy="452" rx="30" ry="9" fill="#23140d"/><path d="M1052 450 q28 -44 56 0" fill="#3a2416"/>'
        )

    def draw_quiet_sign(self):
        self.add(
            '<rect x="1196" y="92" width="262" height="60" rx="6" fill="#ff2a2a" opacity=".45" filter="url(#glow)"/><rect x="1196" y="92" width="262" height="60" rx="6" fill="#4d0a0f" stroke="#140304" stroke-width="4"/><text x="1327" y="133" font-family="Arial Black,Arial" font-weight="900" font-size="24" fill="#ff8a7a" text-anchor="middle">QUIET: SHOW ON</text>'
        )

    def draw_road_cases(self):
        def case(x, y, w, h, t, d=24):
            s = f'<path d="M{x} {y} L{x + d} {y - d} H{x + w + d * .4:.0f} L{x + w} {y} Z" fill="#3c4048" stroke="#0b0c0e" stroke-width="3"/><rect x="{x}" y="{y}" width="{w}" height="{h}" fill="url(#case)" stroke="#a9b0b8" stroke-width="7"/><path d="M{x} {y + h * .36:.0f} H{x + w}" stroke="#a9b0b8" stroke-width="6"/>'
            s += ''.join(
                f'<circle cx="{a}" cy="{b}" r="10" fill="#d5d9de" stroke="#555b63" stroke-width="2"/>'
                for a in (x + 3, x + w - 3)
                for b in (y + 3, y + h - 3)
            ) + ''.join(
                f'<rect x="{x + w * q - 12:.0f}" y="{y + h * .36 - 11:.0f}" width="24" height="24" rx="3" fill="#c3c8cf" stroke="#3a3d42" stroke-width="2"/>'
                for q in (0.22, 0.78)
            )
            return (
                s
                + f'<text x="{x + w / 2}" y="{y + h * .76:.0f}" font-family="Impact,Arial Black" font-size="{h * .26:.0f}" fill="#efe6cc" text-anchor="middle" letter-spacing="2">{t}</text>'
            )

        self.add(
            '<ellipse cx="1290" cy="716" rx="250" ry="18" fill="#000" opacity=".55"/>'
            + case(1226, 384, 190, 130, 'KT DRUMS')
            + case(1126, 522, 316, 190, 'FRAGILE')
            + ''.join(
                f'<circle cx="{x}" cy="720" r="13" fill="#17181b" stroke="#8a9098" stroke-width="4"/>'
                for x in (1160, 1408)
            )
        )

    def draw_coiled_cable(self):
        for u, v in ((-0.95, 2.95), (0.15, 3.05)):
            self.add(
                self.floor.disc('none', u, v, 0.34, 0.15, 'stroke="#070504" stroke-width="13"')
                + self.floor.disc('none', u, v, 0.25, 0.1, 'stroke="#2b2d33" stroke-width="5"')
            )
        self.add('<path d="M470 812 Q640 870 820 800 T1120 840" stroke="#070504" stroke-width="10" fill="none"/>')

    def draw_curtain_and_stage_light(self):
        self.add(
            '<path d="M300 0 H352 L452 644 H300 Z" fill="url(#leak)"/>'
            + self.camera.poly(
                '#ffb25a',
                (-4, 0, 1.7),
                (-0.9, 0, 2.3),
                (-1.92, 0, self.far_z),
                (-4, 0, self.far_z),
                extra='opacity=".2"',
            )
        )
        self.add('<path d="M0 0 H326 Q300 450 340 826 Q250 850 170 832 Q80 858 0 836 Z" fill="url(#vel)"/>')
        for i, x in enumerate(range(16, 320, 38)):
            self.add(
                f'<path d="M{x} 0 Q{x - 10} 450 {x + 8} 838" stroke="{"#3a060b" if i % 2 else "#d8323e"}" stroke-width="{16 if i % 2 else 5}" fill="none" opacity="{.75 if i % 2 else .45}"/>'
            )
        self.add('<path d="M0 812 Q80 834 170 808 Q250 826 338 802" stroke="#d8a53e" stroke-width="10" fill="none"/>')

    def draw_work_light(self):
        self.add(
            '<path d="M840 0 V60" stroke="#070504" stroke-width="5"/><ellipse cx="840" cy="96" rx="560" ry="480" fill="url(#lamp)"/><ellipse cx="840" cy="88" rx="21" ry="28" fill="#fff6dc"/><path d="M815 64 h50 M818 88 h44 M824 110 h32 M840 60 V120 M818 64 Q812 100 840 122 Q868 100 862 64" stroke="#2a221c" stroke-width="4" fill="none"/>'
        )
