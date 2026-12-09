def box(c, x0, x1, h0, h1, z0, z1, front, top, side, soft=0):
    """A box on the floor: visible side, top, then front (z0 is nearest)."""
    ex = lambda col: f'stroke="{col}" stroke-width="{soft}" stroke-linejoin="round"' if soft else ''
    o = []
    if x0 > 0:
        o.append(c.poly(side, (x0, h0, z0), (x0, h1, z0), (x0, h1, z1), (x0, h0, z1), extra=ex(side)))
    if x1 < 0:
        o.append(c.poly(side, (x1, h0, z0), (x1, h1, z0), (x1, h1, z1), (x1, h0, z1), extra=ex(side)))
    o.append(c.poly(top, (x0, h1, z0), (x1, h1, z0), (x1, h1, z1), (x0, h1, z1), extra=ex(top)))
    o.append(c.poly(front, (x0, h0, z0), (x1, h0, z0), (x1, h1, z0), (x0, h1, z0), extra=ex(front)))
    return ''.join(o)
