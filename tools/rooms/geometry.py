import math


class Camera:
    """x = right, h = height above the floor, z = distance. Verticals stay vertical."""

    def __init__(self, f, vy, eye):
        self.f, self.vy, self.eye = f, vy, eye

    def p(self, x, h, z):
        return 800 + self.f * x / z, self.vy + self.f * (self.eye - h) / z

    def path(self, *pts, close=True):
        return 'M' + ' L'.join('%.1f %.1f' % self.p(*q) for q in pts) + (' Z' if close else '')

    def poly(self, fill, *pts, extra=''):
        return f'<path d="{self.path(*pts)}" fill="{fill}" {extra}/>'

    def line(self, col, w, *pts, extra=''):
        return f'<path d="{self.path(*pts, close=False)}" stroke="{col}" stroke-width="{w}" fill="none" {extra}/>'

    def wall(self, fill, x, z0, z1, h0, h1, extra=''):
        """A rectangle on a side wall."""
        return self.poly(fill, (x, h0, z0), (x, h1, z0), (x, h1, z1), (x, h0, z1), extra=extra)

    def wall_text(self, txt, x, z, h, size, fill, font='Impact,Arial Black'):
        """Text lying on a side wall, `size` metres tall."""
        s = 1 if x < 0 else -1
        x0, y0 = self.p(x, h, z)
        x1, y1 = self.p(x, h, z + 0.02 * s)
        a, b, d = (x1 - x0) / 2, (y1 - y0) / 2, self.f / z / 100
        return (
            f'<text transform="matrix({a:.4f} {b:.4f} 0 {d:.4f} {x0:.1f} {y0:.1f})" font-family="{font}" font-size="{size * 100:.0f}" '
            f'fill="{fill}" text-anchor="middle">{txt}</text>'
        )


class Plane:
    """A flat surface in the room: (u, v) in metres -> pixels. v = height."""

    def __init__(self, fn):
        self.fn = fn

    def poly(self, fill, pts, extra=''):
        return '<path d="M' + ' L'.join('%.1f %.1f' % self.fn(*q) for q in pts) + f' Z" fill="{fill}" {extra}/>'

    def rect(self, fill, u, v, w, h, extra=''):
        return self.poly(fill, [(u, v), (u + w, v), (u + w, v + h), (u, v + h)], extra)

    def disc(self, fill, u, v, r, ry=None, extra=''):
        n = 24 if r > 0.3 else 8
        return self.poly(
            fill,
            [(u + r * math.cos(a * math.pi / n), v + (ry or r) * math.sin(a * math.pi / n)) for a in range(n * 2)],
            extra,
        )


def far_plane(c, z):
    return Plane(lambda u, v: c.p(u, v, z))


def side_plane(c, x):
    return Plane(lambda u, v: c.p(x, v, u))
