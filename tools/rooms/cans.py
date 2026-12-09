CAN_DEFS = '''
    <linearGradient id="csh" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset=".25" stop-color="#fff" stop-opacity=".45"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient>'''
CANS = {  # body, band, ink, label
    'kt': ('#c8102e', '#f2ede4', '#c8102e', 'KT'),
    'lite': ('#dfe5ea', '#1f4fa8', '#fff', 'LITE'),
    'root': ('#4a2a16', '#e8b51a', '#3a1c0c', 'ROOT'),
    'tx': ('#1f4fa8', '#f2ede4', '#1f4fa8', 'TX'),
    'zap': ('#15171a', '#7dff3a', '#15171a', 'ZAP'),
    'h2o': ('#bfe3ee', '#2a8fb0', '#fff', 'H2O'),
}


def can(x, base, w, kind, dark=0):
    """A drinks can standing on `base`, centred on x."""
    body, band, ink, lab = CANS[kind]
    h, l = w * 1.85, x - w / 2
    t = base - h
    s = (
        f'<path d="M{l:.1f} {t + w * .16:.1f} L{l + w * .1:.1f} {t:.1f} H{l + w * .9:.1f} L{l + w:.1f} {t + w * .16:.1f} V{base - w * .12:.1f} L{l + w * .9:.1f} {base:.1f} H{l + w * .1:.1f} L{l:.1f} {base - w * .12:.1f} Z" fill="{body}"/>'
        f'<rect x="{l:.1f}" y="{t + h * .36:.1f}" width="{w:.1f}" height="{h * .32:.1f}" fill="{band}"/>'
    )
    if not dark:
        s += f'<text x="{x:.1f}" y="{t + h * .59:.1f}" font-family="Impact,Arial Black" font-size="{w * .4:.1f}" fill="{ink}" text-anchor="middle" textLength="{w * .62:.1f}" lengthAdjust="spacingAndGlyphs">{lab}</text>'
    s += f'<rect x="{l:.1f}" y="{t + w * .14:.1f}" width="{w:.1f}" height="{h - w * .24:.1f}" fill="url(#csh)"/><ellipse cx="{x:.1f}" cy="{t:.1f}" rx="{w * .41:.1f}" ry="{w * .08:.1f}" fill="#d5d9de" stroke="#5b6168" stroke-width="1"/>'
    return f'<g opacity="{1 - dark}">{s}</g>' if dark else s
