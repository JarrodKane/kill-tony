import random

from .room import Room


def bottle(x, base, h, col, k):
    w = h * (0.27 if k != 2 else 0.36)
    neck, sh = w * 0.17, base - h * (0.58 if k != 2 else 0.66)
    lab = ('#efe6cc', '#c8102e', '#e0b83a', '#1a1a1a')[int(x) % 4]
    return (
        f'<path d="M{x - w / 2:.1f} {base:.1f} V{sh + h * .1:.1f} Q{x - w / 2:.1f} {sh:.1f} {x - neck:.1f} {sh - h * .06:.1f} V{base - h + 6:.1f} H{x + neck:.1f} V{sh - h * .06:.1f} Q{x + w / 2:.1f} {sh:.1f} {x + w / 2:.1f} {sh + h * .1:.1f} V{base:.1f} Z" fill="{col}" fill-opacity=".88"/>'
        f'<rect x="{x - neck - 1:.1f}" y="{base - h:.1f}" width="{neck * 2 + 2:.1f}" height="8" fill="#17110d"/><rect x="{x - w / 2:.1f}" y="{base - h * .36:.1f}" width="{w:.1f}" height="{h * .2:.1f}" fill="{lab}"/><rect x="{x - w * .34:.1f}" y="{sh + h * .08:.1f}" width="{w * .13:.1f}" height="{base - sh - h * .14:.1f}" fill="#fff" opacity=".4"/>'
    )


class Bar(Room):
    def __init__(self):
        super().__init__()
        self.rng = random.Random(12)

    def note(self):
        return 'Bar: lit back bar, taps, tip jar, stools.'

    def defs(self):
        return '''
<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c0f0c"/><stop offset="1" stop-color="#3d2015"/></linearGradient>
<linearGradient id="lit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5218"/><stop offset="1" stop-color="#f2ab47"/></linearGradient>
<linearGradient id="ctop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a3018"/><stop offset="1" stop-color="#a86a3c"/></linearGradient><linearGradient id="front" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5c2f18"/><stop offset="1" stop-color="#240f07"/></linearGradient>
<linearGradient id="steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2f4f6"/><stop offset="1" stop-color="#7d848d"/></linearGradient>
<radialGradient id="seat"><stop offset="0" stop-color="#b3303a"/><stop offset="1" stop-color="#7a1620"/></radialGradient>
<radialGradient id="lamp"><stop offset="0" stop-color="#ffd58a" stop-opacity=".42"/><stop offset="1" stop-color="#ffd58a" stop-opacity="0"/></radialGradient>'''

    def draw(self):
        self.draw_wall()
        self.draw_back_bar()
        self.draw_till()
        self.draw_neon_and_chalkboard()
        self.draw_counter()
        self.draw_taps_glasses_and_tip_jar()
        self.draw_pendant_lamps()
        self.draw_stools()

    def draw_wall(self):
        self.add('<rect width="1600" height="900" fill="#1a0f0b"/><rect width="1600" height="560" fill="url(#wall)"/>')
        for x in range(0, 1600, 80):
            self.add(f'<path d="M{x} 0 V560" stroke="#000" stroke-width="3" opacity=".3"/>')

    def draw_back_bar(self):
        self.add(
            '<rect x="140" y="150" width="1320" height="392" fill="#24130b" stroke="#0d0603" stroke-width="5"/><path d="M120 128 H1480 L1462 158 H138 Z" fill="#6e3f20" stroke="#1a0c05" stroke-width="3"/>'
        )
        cols = ['#6b3a12', '#a8641c', '#2f6b35', '#d9e6ea', '#8a1f1a', '#c98a2a', '#27496e', '#4a2410']
        for b in range(3):
            x0 = 164 + b * 432
            self.add(f'<rect x="{x0}" y="172" width="408" height="356" fill="url(#lit)"/>')
            for s in range(3):
                y = 284 + s * 120
                x = x0 + 22
                while x < x0 + 392:
                    if not (b == 1 and s == 2 and 60 < x - x0 < 340):
                        self.add(bottle(x, y, self.rng.uniform(74, 98), self.rng.choice(cols), self.rng.randrange(3)))
                    x += self.rng.uniform(27, 35)
                self.add(
                    f'<rect x="{x0}" y="{y}" width="408" height="9" fill="#5c331a"/><rect x="{x0}" y="{y}" width="408" height="3" fill="#ffd58a"/>'
                )
        for x in (140, 572, 1004, 1436):
            self.add(
                f'<rect x="{x}" y="158" width="24" height="384" fill="#5c331a" stroke="#1a0c05" stroke-width="2"/><rect x="{x + 5}" y="158" width="4" height="384" fill="#8f5a32"/>'
            )

    def draw_till(self):
        self.add(
            '<rect x="728" y="452" width="150" height="72" rx="5" fill="#2b2d33" stroke="#0d0d10" stroke-width="3"/><rect x="744" y="428" width="118" height="46" rx="4" fill="#101418" stroke="#4a4e57" stroke-width="3"/><text x="803" y="459" font-family="Courier New,monospace" font-weight="700" font-size="24" fill="#7dffb0" text-anchor="middle">$14.00</text>'
        )

    def draw_neon_and_chalkboard(self):
        self.add(
            '<g font-family="Impact,Arial Black" text-anchor="middle" fill="none"><text x="800" y="112" font-size="88" stroke="#ff2f78" stroke-width="13" opacity=".75" filter="url(#glow)" letter-spacing="10">LATE BAR</text><text x="800" y="112" font-size="88" stroke="#ff7aa8" stroke-width="5" letter-spacing="10">LATE BAR</text><text x="800" y="112" font-size="88" stroke="#fff0f5" stroke-width="1.500" letter-spacing="10">LATE BAR</text></g>'
        )
        self.add(
            '<g transform="rotate(-3 260 90)"><rect x="176" y="46" width="170" height="74" fill="#1c2a22" stroke="#7a4d29" stroke-width="7"/><g font-family="Marker Felt,Comic Sans MS,cursive" fill="#f2ede4" text-anchor="middle"><text x="261" y="78" font-size="22">2 DRINK MIN.</text><text x="261" y="106" font-size="19" fill="#ffd84a">(REDBAN: 9)</text></g></g>'
        )

    def draw_counter(self):
        self.add(
            '<path d="M60 540 H1540 L1600 566 V604 H0 V566 Z" fill="url(#ctop)"/><rect y="602" width="1600" height="26" fill="#8f5630"/><rect y="602" width="1600" height="5" fill="#e0a56a"/><rect y="628" width="1600" height="272" fill="url(#front)"/><rect y="628" width="1600" height="20" fill="#000" opacity=".4"/>'
        )
        for x in range(10, 1600, 228):
            self.add(
                f'<rect x="{x}" y="664" width="204" height="168" fill="#4a2513" stroke="#1c0c05" stroke-width="5"/><path d="M{x + 5} 829 V669 H{x + 199}" stroke="#8a5430" stroke-width="3" fill="none"/><rect x="{x + 24}" y="688" width="156" height="120" fill="#552c17" stroke="#2a1409" stroke-width="3"/>'
            )
        self.add(
            '<rect y="862" width="1600" height="13" fill="#b9873a"/><rect y="864" width="1600" height="4" fill="#ffe0a0"/>'
        )

    def draw_taps_glasses_and_tip_jar(self):
        self.add(
            '<ellipse cx="1030" cy="584" rx="120" ry="10" fill="#000" opacity=".4"/><rect x="1014" y="516" width="32" height="66" fill="#b9bec6" stroke="#4a4e57" stroke-width="3"/><rect x="916" y="486" width="228" height="36" rx="16" fill="url(#steel)" stroke="#4a4e57" stroke-width="3"/>'
        )
        for x, col, t in (
            (945, '#c8102e', 'KT'),
            (1002, '#1f4fa8', 'TX'),
            (1059, '#e0b83a', 'ALE'),
            (1116, '#3a1c0c', 'ROOT'),
        ):
            self.add(
                f'<path d="M{x} 520 v22" stroke="#8a9098" stroke-width="9"/><path d="M{x - 11} 488 L{x - 15} 424 Q{x} 408 {x + 15} 424 L{x + 11} 488 Z" fill="{col}" stroke="#140c08" stroke-width="3"/><text x="{x}" y="458" font-family="Impact,Arial Black" font-size="13" fill="#fff" text-anchor="middle">{t}</text>'
            )
        for x, y, l in ((700, 584, 0.75), (756, 590, 0.3), (1330, 586, 0.55)):
            self.add(
                f'<path d="M{x - 18} {y - 62} L{x - 14} {y} H{x + 14} L{x + 18} {y - 62} Z" fill="#dfeef2" fill-opacity=".28" stroke="#e8f2f4" stroke-width="2"/><path d="M{x - 14 - 4 * l:.1f} {y - 58 * l:.1f} L{x - 14} {y} H{x + 14} L{x + 14 + 4 * l:.1f} {y - 58 * l:.1f} Z" fill="#d9962a"/><rect x="{x - 14 - 4 * l:.1f}" y="{y - 58 * l - 7:.1f}" width="{28 + 8 * l:.1f}" height="9" rx="4" fill="#fff6dc"/>'
            )
        self.add(
            '<path d="M574 514 h60 l5 12 v62 h-70 v-62 Z" fill="#dfeef2" fill-opacity=".3" stroke="#e8f2f4" stroke-width="2"/><path d="M574 566 l14 -18 l16 10 l14 -14 l16 12 v30 h-60 Z" fill="#6fa36b"/><rect x="572" y="532" width="64" height="20" fill="#efe6cc"/><text x="604" y="547" font-family="Marker Felt,Comic Sans MS,cursive" font-size="14" fill="#1a1412" text-anchor="middle">BAIL $$</text>'
        )

    def draw_pendant_lamps(self):
        for x in (410, 1190):
            self.add(
                f'<ellipse cx="{x}" cy="330" rx="430" ry="330" fill="url(#lamp)"/><ellipse cx="{x}" cy="582" rx="300" ry="30" fill="url(#lamp)"/><path d="M{x} 0 V190" stroke="#0a0503" stroke-width="5"/><path d="M{x - 56} 238 Q{x - 46} 190 {x} 186 Q{x + 46} 190 {x + 56} 238 Z" fill="#2f5a45" stroke="#0c1a13" stroke-width="3"/><ellipse cx="{x}" cy="238" rx="52" ry="9" fill="#fff3cf"/>'
            )

    def draw_stools(self):
        for x in (150, 440, 1130, 1420):
            self.add(
                f'<path d="M{x - 40} 752 L{x - 64} 900 M{x + 40} 752 L{x + 64} 900 M{x - 16} 752 L{x - 26} 900 M{x + 16} 752 L{x + 26} 900" stroke="#100a08" stroke-width="13"/><path d="M{x - 54} 840 H{x + 54}" stroke="#b9873a" stroke-width="7"/><path d="M{x - 74} 726 V746 Q{x} 776 {x + 74} 746 V726 Z" fill="#4d0d14"/><ellipse cx="{x}" cy="726" rx="74" ry="19" fill="url(#seat)" stroke="#2a0508" stroke-width="3"/><path d="M{x - 74} 743 Q{x} 773 {x + 74} 743" stroke="#c9ced6" stroke-width="4" fill="none"/>'
            )
