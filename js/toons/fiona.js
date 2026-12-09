// Fiona Cauley in her orange power chair. She's a friend: smiling, relaxed, hair swaying, never distorted.
(() => {
  'use strict';
  const { wave, TAU } = Toons.Motion;
  const { INK, oval, silhouette } = Toons.Ink;
  const { SIDES, drawFist } = Toons.Person;
  const ORANGE = '#ff6a1f';
  const SKIN = { colour: '#f3c6ad', shade: '#cf9b82' };
  const JACKET = '#75875a';
  const WHEELS = [62, 198];
  const HEAD = { width: 132, chinY: 210 };
  // Fractions of her photo, left to right along the lip and back round under the chin.
  const LOWER_LIP = [[.515, .668], [.56, .676], [.61, .675], [.66, .66], [.7, .635]];
  const CHIN = [[.75, .7], [.71, .775], [.63, .815], [.53, .812], [.44, .775], [.42, .72]];
  const WIDEST_JAW = 5;
  const HAIR_BOX = { x: 40, y: 50, width: 180, height: 230 };
  const DETAIL = 3;

  const TOP = 'M106 222 C97 238 92 256 101 267 C105 276 103 285 99 294 Q130 300 161 294 C157 285 155 276 159 267 C168 256 163 238 154 222 Z';
  const SLEEVES = [
    'M106 216 C90 220 84 232 78 254 L62 282 L76 294 L89 272 C88 288 85 296 80 306 L96 309 C104 288 88 262 100 232 Z',
    'M154 216 C170 220 176 232 182 254 L198 282 L184 294 L171 272 C172 288 175 296 180 306 L164 309 C156 288 172 262 160 232 Z',
  ];
  const LEGS = [
    ['M141 334 L164 336 C162 356 146 372 136 386 L115 383 C127 368 136 352 141 334 Z', '#86a8c8'],
    ['M114 379 L138 384 C136 392 132 398 124 398 H98 C97 391 108 389 114 379 Z', '#1b1b1f'],
    ['M98 290 C94 302 79 306 77 323 C75 340 94 346 112 346 H148 C166 346 185 340 183 323 C181 306 166 302 162 290 Z', '#a9c6df'],
    ['M78 320 C82 306 106 307 124 313 C146 318 170 318 175 334 C178 348 170 368 167 384 L147 382 C151 368 151 356 147 349 C122 356 76 350 78 320 Z', '#a9c6df'],
    ['M146 379 L168 381 C168 389 182 391 183 398 H147 Z', '#1b1b1f'],
  ];
  const SEAMS = 'M130 298 V311 M107 300 Q104 308 95 310 M153 300 Q156 308 165 310 M92 337 Q122 346 146 338 M160 345 Q162 360 158 374';
  const NECK = 'M108 226 C112 212 116 206 116 180 H146 C146 206 148 212 152 226 Q130 242 108 226 Z';
  const LOCKS = 'M14 176 C20 200 28 212 34 236 C37 250 36 258 33 264 C42 262 46 258 49 252 C51 258 50 264 48 268 C62 260 68 244 63 226 C58 214 66 206 54 176 Z';
  const HIGHLIGHTS = 'M25 192 q12 26 14 58 M36 192 q14 28 13 56 M48 194 q12 24 8 50 M56 196 q6 16 5 32';
  const LOWLIGHTS = 'M30 192 q13 28 13 58 M42 193 q14 26 11 56';

  function inked(pen, outline, fill, line = 4) {
    const path = new Path2D(outline), [[x, y]] = pen.wobbled(outline.slice(0, 12), [[0, 0]], .5);
    pen.context.fillStyle = fill;
    pen.context.fill(path);
    pen.strokePath(path, line);
    pen.placed({ at: [x, y] }, () => pen.strokePath(path, line * .6));
  }
  const stroke = (pen, outline, colour, width) => pen.strokePath(new Path2D(outline), width, colour);

  function fadingOval(pen, [x, y], [rx, ry], colour) {
    const fade = pen.context.createRadialGradient(0, 0, 0, 0, 0, 1);
    fade.addColorStop(0, `rgba(${colour}, .62)`);
    fade.addColorStop(1, `rgba(${colour}, 0)`);
    pen.placed({ at: [x, y], scale: [rx, ry] }, () => {
      pen.context.fillStyle = fade;
      pen.context.fillRect(-1, -1, 2, 2);
    });
  }

  function drawWheel(pen, x, roll) {
    pen.shape(`tyre${x}`, oval([x, 382], [27, 27]), { colour: '#26262b', line: 4 });
    pen.shape(`rim${x}`, oval([x, 382], [16, 16]), { colour: ORANGE, line: 3 });
    pen.shape(`hub${x}`, oval([x, 382], [11, 11]), { colour: '#3a3a41', line: 0 });
    [0, 1, 2].forEach(i => {
      const angle = roll + i * TAU / 6, dx = Math.cos(angle) * 14, dy = Math.sin(angle) * 14;
      stroke(pen, `M${x - dx} ${382 - dy} L${x + dx} ${382 + dy}`, '#d5d7dc', 2);
    });
  }
  function drawChairBack(pen, roll) {
    inked(pen, 'M86 214 Q130 202 174 214 L178 318 H82 Z', '#26262b');
    ['M84 212 L80 322 M176 212 L180 322', 'M68 372 L88 322 H172 L192 372'].forEach(frame => {
      stroke(pen, frame, INK, 13);
      stroke(pen, frame, ORANGE, 7);
    });
    WHEELS.forEach(x => drawWheel(pen, x, roll));
    inked(pen, 'M78 312 H182 Q190 312 188 328 H72 Q70 312 78 312 Z', '#2b2b31');
  }
  function drawChairFront(pen, slosh) {
    inked(pen, 'M44 290 H84 V301 H44 Z', '#2f2f35');
    inked(pen, 'M176 290 H216 V301 H176 Z', '#2f2f35');
    inked(pen, 'M38 281 H60 V293 H38 Z', '#45454d');
    stroke(pen, 'M44 287 h.1', '#7dff6a', 4);
    inked(pen, 'M216 262 L219 290 H233 L236 262 Z', '#dff1ea', 3);
    pen.context.fillStyle = '#9ed36a';
    pen.context.fill(new Path2D(`M218.5 ${272 + slosh} L233.5 ${272 - slosh} L232 288 H220.5 Z`));
    stroke(pen, 'M227 280 L232 248', INK, 3);
    inked(pen, 'M213 278 H239 L236 296 H216 Z', '#2f2f35', 3.5);
  }

  function drawOutfit(pen) {
    stroke(pen, 'M96 399 H186', INK, 11);
    stroke(pen, 'M96 399 H186', '#6b6d77', 6);
    LEGS.forEach(([outline, colour]) => inked(pen, outline, colour));
    stroke(pen, SEAMS, '#6f90b0', 2);
    inked(pen, TOP, '#a65f38');
    pen.inside(new Path2D(TOP), () => drawFolds(pen));
    stroke(pen, 'M98 293 Q130 300 162 293', '#33302c', 5);
    stroke(pen, 'M125 293 h10 v6 h-10 Z', '#e0c078', 2);
    SLEEVES.forEach(sleeve => inked(pen, sleeve, JACKET));
  }
  // Light and shade only, no hard lines.
  function drawFolds(pen) {
    SIDES.forEach(side => {
      fadingOval(pen, [130 + side * 15, 269], [20, 8], '70, 32, 16');
      fadingOval(pen, [130 + side * 15, 248], [17, 15], '246, 186, 130');
    });
  }

  function drawLocks(pen, sway, side) {
    pen.context.save();
    pen.context.translate(130, 176);
    pen.context.transform(side, 0, sway, 1, 0, 0);
    pen.context.translate(0, -176);
    pen.context.fillStyle = '#a4481a';
    pen.context.fill(new Path2D(LOCKS));
    stroke(pen, HIGHLIGHTS, '#e07f35', 2.4);
    stroke(pen, LOWLIGHTS, '#6b2a0e', 2);
    pen.context.restore();
  }

  // Her hair covers her cheeks, so only the lower lip and chin move, not the whole head.
  function dropJaw(context, { image, height, drop }) {
    const inPixels = ([x, y]) => [x * HEAD.width, y * height];
    const jaw = new Path2D(), mouth = new Path2D(), lip = LOWER_LIP.map(inPixels);
    [...lip, ...CHIN.map(inPixels)].forEach(point => jaw.lineTo(...point));
    [...lip, ...lip.map(([x, y]) => [x, y + drop]).reverse()].forEach(point => mouth.lineTo(...point));
    context.fillStyle = '#3d0c13';
    context.fill(mouth);
    context.save();
    context.translate(0, drop);
    context.clip(jaw);
    context.drawImage(image, 0, 0, HEAD.width, height);
    context.restore();
  }

  // Photo, neck and drawn hair go onto one sheet first, so a single ink line runs around all of them.
  class HeadSheet {
    constructor() {
      const size = { width: HAIR_BOX.width * DETAIL, height: HAIR_BOX.height * DETAIL };
      this.canvas = Object.assign(document.createElement('canvas'), size);
      this.pen = new Toons.Ink.Pen(this.canvas.getContext('2d'));
    }
    paint({ sway, open }) {
      const { context } = this.pen, { image } = Toons.Faces.get('fiona'), height = HEAD.width * image.height / image.width;
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, this.canvas.width, this.canvas.height);
      context.setTransform(DETAIL, 0, 0, DETAIL, -HAIR_BOX.x * DETAIL, -HAIR_BOX.y * DETAIL);
      context.fillStyle = this.neckColour();
      context.fill(new Path2D(NECK));
      SIDES.forEach(side => drawLocks(this.pen, sway, side));
      context.translate(130 - HEAD.width / 2, HEAD.chinY - height);
      context.drawImage(image, 0, 0, HEAD.width, height);
      if (open) dropJaw(context, { image, height, drop: open * WIDEST_JAW });
      return { image: this.canvas, shadow: silhouette(this.canvas) };
    }
    neckColour() {
      const shade = this.pen.context.createLinearGradient(0, 180, 0, 240);
      shade.addColorStop(.2, '#8f5a48');
      shade.addColorStop(.75, '#efc0a6');
      return shade;
    }
  }
  const headSheet = new HeadSheet();

  function draw(pen, { time, mood, speech = 0 }) {
    const rolling = mood === 'roll', breath = wave(time * .4), bump = rolling ? wave(time * 5) * 1.2 : 0;
    pen.placed({ at: [-130, -409 + bump] }, () => {
      drawChairBack(pen, rolling ? time * 5 : wave(time * .15) * .4);
      drawOutfit(pen);
      drawChairFront(pen, wave(time * (rolling ? 1.6 : .5)) * 1.4);
      pen.placed({ at: [130, 225 + breath * 1.2], turn: wave(time * .21) * .035 }, () =>
        pen.placed({ at: [-130, -225] }, () => pen.picture(headSheet.paint({ sway: wave(time * .4 - .15) * (rolling ? .12 : .05), open: speech }), HAIR_BOX, 3.6)));
      drawFist(pen, SKIN, [54 + wave(time * .7) * 1.5, 275], -1);
      drawFist(pen, SKIN, [192, 283], 1);
    });
  }

  Toons.characters.fiona = { width: 260, scale: 1, faces: ['fiona'], draw };
})();
