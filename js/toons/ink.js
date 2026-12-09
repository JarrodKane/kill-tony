// Draws shapes with thick, hand-inked outlines that wobble ("boil") like frame-by-frame cartoons.
Toons.Ink = (() => {
  'use strict';
  const { TAU, mix } = Toons.Motion;
  const INK = '#17100f';
  const BOIL_FPS = 9;
  const WOBBLE = 1.7;

  const stable = seed => { const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  function randomFrom(text) {
    let state = 2166136261;
    for (const letter of text) state = Math.imul(state ^ letter.charCodeAt(0), 16777619);
    return () => {
      state = Math.imul(state ^ (state >>> 15), 2246822507) + 0x6d2b79f5 | 0;
      return ((state ^ (state >>> 13)) >>> 0) / 4294967296;
    };
  }

  function oval([x, y], [rx, ry], points = 14) {
    return Array.from({ length: points }, (_, i) =>
      [x + Math.cos(i / points * TAU) * rx, y + Math.sin(i / points * TAU) * ry]);
  }

  // An oval with tufts of fur sticking out, swept down the sides by gravity.
  function furryOval([x, y], [rx, ry], { tufts, length }) {
    return Array.from({ length: tufts }, (_, i) => {
      const root = i / tufts * TAU, tip = (i + .5) / tufts * TAU;
      const grow = length * (.55 + .7 * stable(i + tufts));
      return [[x + Math.cos(root) * rx, y + Math.sin(root) * ry],
        [x + Math.cos(tip) * (rx + grow), y + Math.sin(tip) * (ry + grow) + grow * .35]];
    }).flat();
  }

  // A tapering limb or tail as one outline, curving through three points.
  function limb([start, middle, end], [startWidth, endWidth]) {
    const steps = 8, left = [], right = [];
    const control = [0, 1].map(axis => 2 * middle[axis] - (start[axis] + end[axis]) / 2);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const [x, y] = [0, 1].map(a => mix(mix(start[a], control[a], t), mix(control[a], end[a], t), t));
      const [dx, dy] = [0, 1].map(a => mix(control[a] - start[a], end[a] - control[a], t));
      const half = mix(startWidth, endWidth, t) / 2 / (Math.hypot(dx, dy) || 1);
      left.push([x - dy * half, y + dx * half]);
      right.unshift([x + dy * half, y - dx * half]);
    }
    return [...left, ...right];
  }

  // A solid ink copy of a picture, for drawing outlines around photos.
  function silhouette(picture) {
    const { width, height } = picture;
    const canvas = Object.assign(document.createElement('canvas'), { width, height });
    const context = canvas.getContext('2d');
    context.drawImage(picture, 0, 0);
    context.globalCompositeOperation = 'source-in';
    context.fillStyle = INK;
    context.fillRect(0, 0, width, height);
    return canvas;
  }

  class Pen {
    constructor(context) { this.context = context; this.boilFrame = 0; }
    setTime(time) { this.boilFrame = Math.floor(time * BOIL_FPS); }

    wobbled(key, points, amount = WOBBLE) {
      const random = randomFrom(`${key}|${this.boilFrame}|`);
      return points.map(([x, y]) => [x + (random() * 2 - 1) * amount, y + (random() * 2 - 1) * amount]);
    }

    trace(points, { closed = true, jagged = false } = {}) {
      const path = new Path2D();
      if (jagged) points.forEach(point => path.lineTo(...point));
      else this.traceSmooth(path, points, closed);
      if (closed) path.closePath();
      return path;
    }
    traceSmooth(path, points, closed) {
      const between = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const last = points.length - 1;
      path.moveTo(...(closed ? between(points[last], points[0]) : points[0]));
      points.forEach((point, i) => {
        const next = points[(i + 1) % points.length];
        if (closed || i < last) path.quadraticCurveTo(...point, ...between(point, next));
        else path.lineTo(...point);
      });
    }

    // `print` draws on the shape, such as a shirt's pattern, and is cut off at its edges.
    shape(key, points, { colour, shade, line = 8, jagged = false, print }) {
      const outline = this.trace(this.wobbled(key, points), { jagged });
      this.context.fillStyle = shade || colour;
      this.context.fill(outline);
      if (shade) this.light(outline, colour);
      if (print) this.inside(outline, print);
      if (!line) return;
      this.strokePath(outline, line);
      this.strokePath(this.trace(this.wobbled(`${key}-again`, points, WOBBLE * 1.5), { jagged }), line * .55);
    }
    // Light comes from the top left, which leaves a band of shade down the other side.
    light(outline, colour) {
      this.inside(outline, () => {
        this.context.translate(-9, -12);
        this.context.fillStyle = colour;
        this.context.fill(outline);
      });
    }
    inside(outline, draw) {
      this.context.save();
      this.context.clip(outline);
      draw();
      this.context.restore();
    }

    // A picture with a thick, wobbling ink outline. `shadow` is its silhouette.
    picture({ image, shadow }, box, outline = 5) {
      oval([0, 0], [outline, outline], 12).forEach(at => {
        const [[x, y]] = this.wobbled(`edge${at}`, [at], outline * .2);
        this.context.drawImage(shadow, box.x + x, box.y + y, box.width, box.height);
      });
      this.context.drawImage(image, box.x, box.y, box.width, box.height);
    }

    strokePath(path, width, colour = INK) {
      Object.assign(this.context, { strokeStyle: colour, lineWidth: width, lineJoin: 'round', lineCap: 'round' });
      this.context.stroke(path);
    }
    line(key, points, { width = 5, colour = INK } = {}) {
      this.strokePath(this.trace(this.wobbled(key, points, 1), { closed: false }), width, colour);
    }

    placed({ at = [0, 0], turn = 0, scale = [1, 1] }, draw) {
      this.context.save();
      this.context.translate(...at);
      this.context.rotate(turn);
      this.context.scale(...scale);
      draw();
      this.context.restore();
    }
  }

  return { INK, Pen, oval, furryOval, limb, silhouette };
})();
