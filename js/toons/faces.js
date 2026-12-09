// Real photo faces that talk South Park style: the head splits along the person's own lips.
Toons.Faces = (() => {
  'use strict';
  const { TAU, clamp, mix } = Toons.Motion;
  const { INK, silhouette } = Toons.Ink;
  const OPEN_STEPS = 16;
  const PARTED_STEP = 2;   // any less than this reads as a black line, not a mouth
  const WIDEST_GAP = .28;
  const TEETH = 6;
  const BEYOND = 1;        // far enough past the picture to be off it

  // Where each head splits, as fractions of the picture, from one side of the head to the other.
  // `upper` runs under the top lip. `lower` runs over the bottom lip, for photos where the mouth is already open:
  // whatever the photo shows between the two is swapped for the drawn mouth. `lips` is how far across the lips reach.
  const PAT = {
    lips: [.24, .56],
    upper: [[.175, .81], [.215, .81], [.27, .822], [.37, .818], [.46, .808], [.57, .805], [.78, .805]],
    lower: [[.175, .81], [.215, .825], [.27, .86], [.355, .874], [.45, .85], [.57, .805], [.78, .805]],
  };
  const MOUTHS = {
    pat: PAT,
    pat_skinwalker: PAT,
    william: { lips: [.42, .64], upper: [[.19, .745], [.42, .745], [.53, .738], [.64, .745], [.81, .745]] },
    dedrick: { lips: [.17, .37], upper: [[.135, .75], [.18, .748], [.26, .755], [.37, .775], [.8, .775]] },
    donnell: {
      lips: [.18, .55],
      upper: [[.04, .655], [.16, .655], [.25, .663], [.37, .667], [.48, .66], [.57, .648], [.88, .645]],
      lower: [[.04, .655], [.16, .66], [.23, .7], [.37, .714], [.48, .698], [.57, .65], [.88, .645]],
    },
    donnell_angry: {
      lips: [.12, .31],
      upper: [[.1, .6], [.15, .603], [.2, .61], [.25, .622], [.31, .65], [.725, .655]],
      lower: [[.125, .75], [.16, .74], [.2, .712], [.25, .695], [.31, .658], [.725, .655]],
    },
    rogan: { lips: [.55, .76], upper: [[.153, .755], [.55, .755], [.65, .771], [.74, .772], [.87, .765]] },
    rogan_rage: { lips: [.256, .648], upper: [[.07, .777], [.256, .777], [.45, .797], [.648, .783], [.86, .783]] },
    frankie_1: { lips: [.65, .86], upper: [[.312, .805], [.65, .805], [.75, .793], [.85, .757], [.95, .75]] },
    frankie_2: { lips: [.5, .73], upper: [[.19, .765], [.5, .765], [.58, .75], [.73, .725], [.84, .725]] },
    frankie_3: { lips: [.755, .96], upper: [[.325, .815], [.755, .815], [.83, .79], [.963, .755]] },
    adam_ray: {
      lips: [.33, .65],
      upper: [[.1, .715], [.33, .715], [.4, .7], [.48, .695], [.57, .695], [.65, .71], [.92, .715]],
      lower: [[.1, .715], [.33, .717], [.4, .755], [.49, .78], [.58, .757], [.65, .713], [.92, .715]],
    },
    tony: { lips: [.5, .74], upper: [[.27, .742], [.5, .742], [.57, .747], [.64, .745], [.74, .722], [.83, .722]] },
    nicole: {
      lips: [.23, .53],
      upper: [[.165, .818], [.23, .815], [.32, .803], [.4, .8], [.47, .803], [.53, .815], [.72, .818]],
      lower: [[.165, .818], [.23, .82], [.32, .84], [.4, .846], [.47, .84], [.53, .82], [.72, .818]],
    },
    ari: { lips: [.41, .607], upper: [[.189, .804], [.388, .804], [.497, .797], [.62, .806], [.831, .804]] },
    hans: {
      lips: [.382, .675],
      upper: [[.211, .75], [.374, .75], [.455, .755], [.528, .758], [.61, .755], [.691, .747], [.846, .75]],
      lower: [[.211, .75], [.374, .758], [.439, .781], [.528, .797], [.618, .784], [.691, .755], [.846, .75]],
    },
    jd: {
      lips: [.481, .749],
      upper: [[.187, .734], [.465, .734], [.524, .72], [.588, .717], [.663, .722], [.759, .734], [.936, .734]],
      lower: [[.187, .734], [.465, .738], [.524, .738], [.588, .743], [.663, .74], [.759, .738], [.936, .734]],
    },
    shane: {
      lips: [.36, .712],
      upper: [[.14, .734], [.36, .734], [.432, .729], [.523, .735], [.613, .734], [.712, .728], [.896, .728]],
      lower: [[.14, .734], [.36, .74], [.419, .771], [.523, .793], [.626, .78], [.712, .734], [.896, .728]],
    },
    heidi: {   // the split drops below her curls on both sides, so they stay whole
      lips: [.404, .637],
      upper: [[.29, .9], [.3, .79], [.404, .776], [.473, .776], [.541, .79], [.61, .805], [.637, .805], [.7, .8], [.71, .9]],
      lower: [[.29, .9], [.3, .79], [.404, .78], [.445, .808], [.507, .828], [.575, .834], [.637, .808], [.7, .8], [.71, .9]],
    },
    redban: { lips: [.344, .584], upper: [[.22, .768], [.344, .765], [.426, .752], [.5, .737], [.584, .722], [.895, .72]] },
    dmadness: { lips: [.4, .76], upper: [[.15, .765], [.4, .765], [.5, .765], [.6, .75], [.7, .74], [.76, .735], [.9, .735]] },
    timmy: { lips: [.29, .61], upper: [[.125, .768], [.29, .768], [.44, .777], [.61, .79], [.785, .79]] },
  };

  // A smooth line past every point, carrying on from wherever the path already is.
  function follow(path, points) {
    path.lineTo(...points[0]);
    for (let i = 1; i < points.length - 1; i++) {
      const [x, y] = points[i], [nextX, nextY] = points[i + 1];
      path.quadraticCurveTo(x, y, (x + nextX) / 2, (y + nextY) / 2);
    }
    path.lineTo(...points[points.length - 1]);
    return path;
  }
  function heightAlong(points, x) {
    const next = Math.max(1, points.findIndex(point => point[0] >= x));
    const [from, to] = [points[next - 1], points[next]];
    return mix(from[1], to[1], (x - from[0]) / (to[0] - from[0]));
  }

  class Face {
    constructor(name, image) {
      this.image = image;
      this.mouth = MOUTHS[name];
      this.views = new Map();
      if (this.mouth) this.measureMouth();
    }
    measureMouth() {
      const { width, height } = this.image, { lips: [left, right], upper, lower = upper } = this.mouth;
      const inPixels = ([x, y]) => [x * width, y * height];
      this.upper = upper.map(inPixels);
      this.lower = lower.map(inPixels);
      this.lips = { left: left * width, right: right * width, middle: (left + right) / 2 * width };
    }
    heightFor(width) { return width * this.image.height / this.image.width; }

    viewAt(open) {
      const wanted = this.mouth ? Math.round(clamp(open) * OPEN_STEPS) : 0;
      const step = wanted < PARTED_STEP ? 0 : wanted;
      if (!this.views.has(step)) this.views.set(step, this.paintView(step / OPEN_STEPS * WIDEST_GAP));
      return this.views.get(step);
    }
    paintView(gap) {
      const { width, height } = this.image;
      const canvas = Object.assign(document.createElement('canvas'), { width, height: Math.ceil(height * (1 + WIDEST_GAP)) });
      const context = canvas.getContext('2d');
      context.translate(0, height * WIDEST_GAP);
      if (gap) this.paintOpen(context, gap * height);
      else context.drawImage(this.image, 0, 0);
      return { image: canvas, shadow: silhouette(canvas) };
    }
    // The top of the head lifts straight off the jaw. Neither half changes shape.
    paintOpen(context, gap) {
      const lifted = this.upper.map(([x, y]) => [x, y - gap]);
      this.paintMouth(context, { lifted, gap });
      this.paintHalf(context, { edge: this.lower, lift: 0, farSide: this.image.height * (1 + BEYOND) });
      this.paintHalf(context, { edge: lifted, lift: gap, farSide: -this.image.height * (1 + BEYOND) });
      this.inkEdges(context, [lifted, this.lower]);
    }
    paintHalf(context, { edge, lift, farSide }) {
      const { width } = this.image, start = -width * BEYOND, end = width * (1 + BEYOND);
      const half = new Path2D();
      half.moveTo(start, farSide);
      half.lineTo(start, edge[0][1]);
      follow(half, edge);
      half.lineTo(end, edge[edge.length - 1][1]);
      half.lineTo(end, farSide);
      context.save();
      context.clip(half);
      context.drawImage(this.image, 0, -lift);
      context.restore();
    }

    // Fills the gap from one side of the head to the other, then puts a tongue and teeth in it.
    paintMouth(context, { lifted, gap }) {
      const inside = new Path2D();
      inside.moveTo(...lifted[0]);
      follow(inside, lifted);
      follow(inside, [...this.lower].reverse());
      context.save();
      context.clip(inside);
      context.fillStyle = '#3d0c13';
      context.fill(inside);
      this.paintTongue(context, gap);
      this.paintTeeth(context, { lifted, gap });
      context.restore();
    }
    paintTongue(context, gap) {
      const size = this.image.width * .17, [[start], [end]] = [this.lower[0], this.lower[this.lower.length - 1]];
      const middle = Math.min(Math.max(this.lips.middle, start + size), end - size);
      context.fillStyle = '#c65462';
      context.beginPath();
      context.ellipse(middle, heightAlong(this.lower, middle), size, gap * .42, 0, 0, TAU);
      context.fill();
    }
    // A row of teeth hanging from the top lip, tilted the same way.
    paintTeeth(context, { lifted, gap }) {
      const overhang = this.image.width * .05, rim = this.image.width * .015;
      const left = Math.max(this.lips.left - overhang, lifted[0][0] + rim);
      const right = Math.min(this.lips.right + overhang, lifted[lifted.length - 1][0] - rim);
      const size = right - left, middle = (left + right) / 2;
      const bottom = (heightAlong(this.lower, middle) - heightAlong(lifted, middle)) * .26;
      const tilt = Math.atan2(heightAlong(lifted, right) - heightAlong(lifted, left), right - left);
      context.save();
      context.translate(middle, heightAlong(lifted, middle));
      context.rotate(tilt);
      Object.assign(context, { fillStyle: '#f1ead6', strokeStyle: INK, lineWidth: this.image.width * .008 });
      context.fillRect(-size / 2, bottom - gap, size, gap);
      for (let tooth = 0; tooth < TEETH; tooth++) context.strokeRect(size * (tooth / TEETH - .5), bottom - gap, size / TEETH, gap);
      context.restore();
    }
    inkEdges(context, edges) {
      Object.assign(context, { strokeStyle: INK, lineWidth: this.image.width * .016, lineJoin: 'round' });
      context.globalCompositeOperation = 'source-atop';
      edges.forEach(edge => context.stroke(follow(new Path2D(), edge)));
      context.globalCompositeOperation = 'source-over';
    }

    // Drawn with the chin of the closed mouth at (0, 0).
    draw(pen, { width, open = 0, outline = 5 }) {
      const view = this.viewAt(open), height = this.heightFor(width) * view.image.height / this.image.height;
      pen.picture(view, { x: -width / 2, y: -height, width, height }, outline);
    }
    // The middle of the mouth, measured from the chin.
    mouthAt(width, open = 0) {
      const x = this.lips.middle / this.image.width, y = heightAlong(this.lower, this.lips.middle) / this.image.height;
      return [(x - .5) * width, (y - 1 - open * WIDEST_GAP / 2) * this.heightFor(width)];
    }
  }

  const loaded = new Map();
  async function load(name, url) {
    if (loaded.has(name)) return;
    const image = Object.assign(new Image(), { src: url });
    await image.decode();
    loaded.set(name, new Face(name, image));
  }

  return { load, get: name => loaded.get(name), has: name => loaded.has(name), names: Object.keys(MOUTHS) };
})();
