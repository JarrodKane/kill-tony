import random

from .geometry import Camera, Plane
from .room import Room


class Toilets(Room):
    def __init__(self):
        super().__init__()
        self.rng = random.Random(9)
        self.camera = Camera(800, 300, 1.9)

    def note(self):
        return 'Toilets: cracked mirror, stalls, one bare bulb (flickers in-game).'

    def defs(self):
        return '''
<linearGradient id="porc" x1="0" x2="1"><stop offset="0" stop-color="#b3b8a6"/><stop offset=".35" stop-color="#eef0e4"/><stop offset="1" stop-color="#a4a998"/></linearGradient><linearGradient id="bowl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b7264"/><stop offset="1" stop-color="#c3c8b6"/></linearGradient>
<linearGradient id="mirror" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a9c0c2"/><stop offset="1" stop-color="#5d7376"/></linearGradient><linearGradient id="stall" x1="0" x2="1"><stop offset="0" stop-color="#7d6348"/><stop offset="1" stop-color="#5d4832"/></linearGradient>
<radialGradient id="bulb"><stop offset="0" stop-color="#fff0b0" stop-opacity=".55"/><stop offset="1" stop-color="#fff0b0" stop-opacity="0"/></radialGradient>'''

    def draw(self):
        self.draw_tiles_and_floor()
        self.draw_grime()
        self.draw_pipes()
        self.draw_urinals()
        self.draw_mirror_and_sink()
        self.draw_stalls()
        self.draw_stall_hole()

    def draw_tiles_and_floor(self):
        self.add('<rect width="1600" height="900" fill="#2d352c"/>')
        for j in range(8):  # tiles: pale above, green below
            for i in range(21):
                s = self.rng.uniform(0.86, 1.06) * (0.5 if self.rng.random() < 0.012 else 1)
                a = (154, 163, 142) if j < 5 else (70, 100, 82)
                self.add(
                    f'<rect x="{i * 78 - 10}" y="{j * 80 + 2}" width="75" height="77" fill="rgb({int(a[0] * s)},{int(a[1] * s)},{int(a[2] * s)})"/>'
                )
        self.add(
            '<rect y="396" width="1600" height="11" fill="#26332b"/><rect width="1600" height="640" fill="#15160c" opacity=".2"/>'
        )
        ZF = 800 * 1.9 / 340
        self.add(self.camera.poly('#23271f', (-6, 0, 1.6), (6, 0, 1.6), (6, 0, ZF), (-6, 0, ZF)))
        t = 0.5
        self.add(
            '<path d="'
            + ' '.join(
                self.camera.path(
                    (-5 + i * t, 0, 1.97 + j * t),
                    (-4.5 + i * t, 0, 1.97 + j * t),
                    (-4.5 + i * t, 0, 2.47 + j * t),
                    (-5 + i * t, 0, 2.47 + j * t),
                )
                for j in range(5)
                for i in range(20)
                if (i + j) % 2
            )
            + '" fill="#69705c"/><rect y="638" width="1600" height="12" fill="#12150f"/>'
        )
        R = Plane(lambda u, v: self.camera.p(u, 0, v))
        self.add(
            R.disc('#a9c4c9', -1.0, 3.2, 0.85, 0.3, 'opacity=".3"')
            + R.disc('#dff0f2', -1.15, 3.25, 0.45, 0.1, 'opacity=".25"')
        )

    def draw_grime(self):
        for x, y, l in ((90, 0, 360), (505, 0, 250), (760, 430, 190), (1010, 0, 300), (238, 560, 78), (388, 560, 78)):
            self.add(
                f'<path d="M{x} {y} q7 {l * .5:.0f} -3 {l}" stroke="#4a3c14" stroke-width="9" opacity=".35" fill="none"/>'
            )

    def draw_pipes(self):
        self.add(
            '<path d="M0 226 H470 V640" stroke="#1a1d18" stroke-width="20" fill="none"/><path d="M0 226 H470 V640" stroke="#8c8f7d" stroke-width="13" fill="none"/><path d="M0 223 H467" stroke="#c9cbb8" stroke-width="3" fill="none"/><rect x="456" y="420" width="28" height="18" fill="#6b5a2c"/>'
        )

    def draw_urinals(self):
        for x in (165, 345):
            self.add(
                f'<path d="M{x} 230 V296" stroke="#a9b0b8" stroke-width="11"/><circle cx="{x}" cy="262" r="12" fill="#d5d9de" stroke="#5b6168" stroke-width="2"/><path d="M{x - 64} 322 Q{x - 64} 290 {x} 290 Q{x + 64} 290 {x + 64} 322 L{x + 56} 528 Q{x + 40} 570 {x} 574 Q{x - 40} 570 {x - 56} 528 Z" fill="url(#porc)" stroke="#4b5046" stroke-width="4"/>'
                f'<path d="M{x - 41} 346 Q{x} 318 {x + 41} 346 L{x + 37} 486 Q{x} 508 {x - 37} 486 Z" fill="url(#bowl)"/><path d="M{x - 48} 496 Q{x} 528 {x + 48} 496" stroke="#fff" stroke-width="5" fill="none" opacity=".7"/><circle cx="{x}" cy="474" r="9" fill="#5bb8d8"/>'
            )
        self.add(
            '<path d="M255 286 Q262 440 255 560" stroke="#3a4036" stroke-width="13" fill="none"/><g transform="rotate(-5 345 400)"><rect x="278" y="366" width="134" height="76" fill="#efe6cc"/><g font-family="Marker Felt,Comic Sans MS,cursive" font-size="22" fill="#1a1412" text-anchor="middle"><text x="345" y="396">OUT OF ORDER</text><text x="345" y="426" fill="#c8102e">(DEDRICK)</text></g></g>'
        )

    def draw_mirror_and_sink(self):
        self.add(
            '<rect x="610" y="150" width="336" height="246" fill="#14170f" opacity=".5"/><rect x="602" y="140" width="336" height="246" fill="url(#mirror)" stroke="#59604f" stroke-width="10"/><path d="M620 372 L760 150 H820 L680 380 Z" fill="#fff" opacity=".14"/>'
            '<path d="M740 226 L680 146 M740 226 L838 146 M740 226 L932 268 M740 226 L806 380 M740 226 L672 380 M740 226 L608 250 M706 182 L770 172 L812 244 L766 290 L708 300 L676 240 Z" stroke="#f4fafb" stroke-width="2.500" fill="none" opacity=".9"/>'
            '<text x="850" y="356" font-family="Marker Felt,Comic Sans MS,cursive" font-size="31" fill="#c8102e" text-anchor="middle" transform="rotate(-7 850 356)">KT 4 EVA</text>'
        )
        self.add(
            '<path d="M770 536 V590 Q770 612 792 612 V640" stroke="#8a9098" stroke-width="13" fill="none"/><path d="M590 452 H950 L936 496 H604 Z" fill="url(#porc)" stroke="#4b5046" stroke-width="4"/><ellipse cx="770" cy="466" rx="112" ry="13" fill="#5d665a"/><path d="M668 496 Q684 552 770 554 Q856 552 872 496 Z" fill="#b9beae" stroke="#4b5046" stroke-width="4"/><path d="M770 458 V420 q0 -13 15 -13 h13 v15" stroke="#c3c8cf" stroke-width="11" fill="none"/><circle cx="732" cy="444" r="10" fill="#c8102e"/><circle cx="820" cy="444" r="10" fill="#1f4fa8"/><rect x="630" y="424" width="26" height="32" rx="4" fill="#e58aa8"/>'
        )

    def draw_stalls(self):
        self.add(
            '<rect x="1032" y="140" width="568" height="520" fill="#0c0d09"/><path d="M1032 640 H1600 V720 H1032 Z" fill="#000" opacity=".5"/>'
        )
        self.add(
            '<ellipse cx="1530" cy="640" rx="46" ry="15" fill="#b9beae"/><path d="M1484 560 Q1530 544 1576 560 L1560 636 H1502 Z" fill="#c9cdbd"/><ellipse cx="1530" cy="562" rx="46" ry="13" fill="#e6e8dc" stroke="#4b5046" stroke-width="3"/><rect x="1490" y="440" width="80" height="84" rx="5" fill="#c9cdbd" stroke="#4b5046" stroke-width="3"/>'
        )
        for x, w in ((1058, 184), (1266, 166)):
            self.add(
                f'<rect x="{x}" y="166" width="{w}" height="470" fill="url(#stall)" stroke="#1a130c" stroke-width="4"/><path d="M{x + 5} 632 V171 H{x + w - 5}" stroke="#a88a68" stroke-width="3" fill="none" opacity=".7"/><rect x="{x - 3}" y="220" width="17" height="32" fill="#a9b0b8"/><rect x="{x - 3}" y="550" width="17" height="32" fill="#a9b0b8"/><rect x="{x + w - 30}" y="404" width="19" height="40" rx="4" fill="#c3c8cf" stroke="#3a3d42" stroke-width="2"/>'
            )
        self.add(
            '<path d="M1458 166 L1494 190 V624 L1458 650 Z" fill="#5c4732" stroke="#1a130c" stroke-width="3"/>'
            + ''.join(
                f'<rect x="{x}" y="140" width="22" height="548" fill="#49392a" stroke="#17100a" stroke-width="3"/>'
                for x in (1034, 1243, 1434)
            )
            + '<rect x="1026" y="132" width="574" height="20" fill="#6b5540" stroke="#17100a" stroke-width="3"/>'
        )
        self.add(
            '<g font-family="Marker Felt,Comic Sans MS,cursive" fill="#f0e6c8" opacity=".75"><text x="1086" y="300" font-size="21" transform="rotate(-6 1086 300)">SIGNED UP</text><text x="1092" y="326" font-size="21" transform="rotate(-6 1092 326)">47 TIMES</text><text x="1092" y="520" font-size="19" transform="rotate(4 1092 520)" fill="#9ad0ff">hi redban</text></g><path d="M1200 470 l-5 20 l10 18 M1190 474 h20" stroke="#17100a" stroke-width="3" fill="none"/>'
        )

    def draw_stall_hole(self):
        self.add(
            '<g transform="rotate(-5 1345 410)" fill="none" stroke="#c8102e" stroke-width="3" stroke-linecap="round"><text x="1341" y="414" font-family="Marker Felt,Comic Sans MS,cursive" font-size="25" fill="#d8202f" stroke="none" text-anchor="middle">bucket pull</text><path d="M1345 423 q3 11 0 21 M1338 437 l7 8 l7 -9"/></g>'
            '<ellipse cx="1345" cy="478" rx="18" ry="20" fill="#060403" stroke="#1c130b" stroke-width="3"/><path d="M1331 490 Q1345 503 1359 490" stroke="#9a7a58" stroke-width="2" fill="none"/>'
        )
        self.add(
            '<path d="M800 0 V40" stroke="#0c0d09" stroke-width="5"/><ellipse cx="800" cy="60" rx="600" ry="520" fill="url(#bulb)"/><rect x="790" y="28" width="20" height="18" fill="#2a2d26"/><ellipse cx="800" cy="62" rx="15" ry="20" fill="#fff6c8"/>'
        )
