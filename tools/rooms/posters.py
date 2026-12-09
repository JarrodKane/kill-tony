import math


def poster(x, y, w, h, bg, inner, tilt=0):
    return (
        f'<g transform="rotate({tilt} {x + w / 2} {y + h / 2})"><rect x="{x + 4}" y="{y + 5}" width="{w}" height="{h}" fill="#000" opacity=".5"/><rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{bg}"/>'
        f'<svg x="{x}" y="{y}" width="{w}" height="{h}" viewBox="0 0 100 140" preserveAspectRatio="none" text-anchor="middle" font-family="Impact,Arial Black">{inner}</svg></g>'
    )


KT_POSTER = (
    '<rect x="5" y="5" width="90" height="130" fill="none" stroke="#f2ede4" stroke-width="2"/><text x="50" y="40" font-size="34" fill="#f2ede4">KILL</text><text x="50" y="72" font-size="34" fill="#f2ede4">TONY</text>'
    '<path d="M36 84 h28 l-5 24 h-18 Z" fill="#c9ced6"/><ellipse cx="50" cy="84" rx="14" ry="4" fill="#555b63"/><text x="50" y="127" font-size="14" fill="#ffd84a">MONDAYS</text>'
)


def gig(p, u, v, w, h, r):
    """One old gig poster."""
    bg = r.choice(
        ['#e6dfce', '#d9d2c0', '#efe8d6', '#cfc8b6', '#e6dfce', '#e0b83a', '#e07a2e', '#b8c9b0', '#c9412f', '#3b3a3c']
    )
    ink, pop = ('#efe8d6', '#e0b83a') if bg in ('#3b3a3c', '#c9412f') else ('#26221f', '#b3261e')
    o = [p.rect(bg, u, v, w, h)]
    bar = lambda y, a, b, t, col=ink: o.append(p.rect(col, u + w * a, v + h * y, w * (b - a), h * t))
    k = r.randrange(5)
    if k == 0:  # headshot
        bar(0.82, 0.12, 0.88, 0.1, pop)
        o.append(p.disc(ink, u + w * 0.5, v + h * 0.54, w * 0.25, h * 0.2))
        o.append(
            p.poly(
                ink,
                [
                    (u + w * 0.14, v + h * 0.22),
                    (u + w * 0.86, v + h * 0.22),
                    (u + w * 0.68, v + h * 0.38),
                    (u + w * 0.32, v + h * 0.38),
                ],
            )
        )
        bar(0.08, 0.2, 0.8, 0.06)
    elif k == 1:  # band names
        for i, y in enumerate((0.82, 0.68, 0.54, 0.36, 0.24, 0.12)):
            a = r.uniform(0.08, 0.22)
            bar(y, a, 1 - a, 0.09 if i < 3 else 0.045, pop if i == 1 else ink)
    elif k == 2:  # star
        o.append(
            p.poly(
                pop,
                [
                    (
                        u + w * (0.5 + (0.36 if i % 2 == 0 else 0.15) * math.sin(i * math.pi / 5)),
                        v + h * (0.58 + (0.28 if i % 2 == 0 else 0.12) * math.cos(i * math.pi / 5)),
                    )
                    for i in range(10)
                ],
            )
        )
        bar(0.1, 0.1, 0.9, 0.1)
    elif k == 3:  # skull
        o.append(p.disc(ink, u + w * 0.5, v + h * 0.6, w * 0.3, h * 0.22))
        bar(0.3, 0.34, 0.66, 0.14)
        o += [p.disc(bg, u + w * q, v + h * 0.58, w * 0.08, h * 0.055) for q in (0.38, 0.62)]
        bar(0.86, 0.1, 0.9, 0.08, pop)
        bar(0.1, 0.15, 0.85, 0.07)
    else:  # mic
        o.append(p.disc(ink, u + w * 0.5, v + h * 0.7, w * 0.16, h * 0.12))
        bar(0.3, 0.45, 0.55, 0.3)
        bar(0.14, 0.1, 0.9, 0.12, pop)
    return ''.join(o)


def frieze(p, u0, u1, v, h, rows, r):
    """Wall of gig posters, edge to edge."""
    o = [p.rect('#1b1815', u0, v, u1 - u0, h)]
    for row in range(rows):
        u = u0
        while u < u1 - 0.05:
            w = min(r.uniform(0.26, 0.4), u1 - u)
            o.append(gig(p, u + 0.008, v + row * h / rows + 0.01, w - 0.016, h / rows - 0.02, r))
            u += w
    return ''.join(o)
