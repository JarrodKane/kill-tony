// Joe on air: a tiny man with a huge chest and head, talking into his podcast mic.
(() => {
  'use strict';
  const { wave, bend } = Toons.Motion;
  const { oval, limb } = Toons.Ink;
  const { SIDES, LINE, restingPose, mouthWidth, drawFist } = Toons.Person;
  const SKIN = { colour: '#d0906f', shade: '#a0644b' };
  const SHIRT = { colour: '#555c7c', shade: '#383d57' };
  const DENIM = { colour: '#3c4864', shade: '#262f45' };
  const METAL = { colour: '#8b8e98', shade: '#5a5d66' };
  const STUDIO_ARM = [[122, -8], [141, -80], [112, -146]];   // foot, elbow, mic

  function drawLeg(pen, side) {
    pen.shape(`leg${side}`, limb([[side * 15, -44], [side * 17, -26], [side * 18, -9]], [27, 21]), { ...DENIM, line: LINE });
    pen.shape(`shoe${side}`, oval([side * 23, -7], [17, 8]), { colour: '#f3efe6', shade: '#b7b0a3', line: LINE });
  }

  function nasaLogo(pen) {
    pen.line('orbit', oval([0, -72], [24, 17], 12), { width: 2.5, colour: '#c9ccd2' });
    Toons.Prints.words(pen, 'NASA', { at: [0, -71], size: 21, colour: '#f2f2f5', width: 56 });
    pen.line('swoosh', [[-34, -60], [4, -74], [34, -92]], { width: 3.5, colour: '#e0525b' });
  }

  function drawChest(pen, pose) {
    const right = [[40, -142], [82, -134], [104, -108], [92, -76], [54, -54], [34, -34]];
    const outline = [...right, ...right.map(([x, y]) => [-x, y]).reverse()];
    pen.placed({ scale: [1 + pose.breath, 1 + pose.breath] }, () => {
      pen.shape('chest', outline, { ...SHIRT, line: LINE, print: () => nasaLogo(pen) });
      SIDES.forEach(side => pen.line(`pec${side}`, [[side * 74, -78], [side * 46, -56], [side * 12, -54]], { width: 3.5, colour: '#2f3347' }));
    });
  }

  function drawArm(pen, hand, side) {
    const shoulder = [side * 84, -114], elbow = bend(shoulder, hand, { bone: 38, side: -side });
    pen.shape(`arm${side}`, limb([shoulder, elbow, hand], [42, 24]), { ...SKIN, line: LINE });
    pen.shape(`sleeve${side}`, oval([side * 88, -112], [27, 25]), { ...SHIRT, line: LINE });
    drawFist(pen, SKIN, hand, side);
  }

  // A straight metal bar between two points.
  function drawBar(pen, key, [[x1, y1], [x2, y2]], width) {
    const length = Math.hypot(x2 - x1, y2 - y1), dx = (y1 - y2) / length * width / 2, dy = (x2 - x1) / length * width / 2;
    pen.shape(key, [[x1 + dx, y1 + dy], [x2 + dx, y2 + dy], [x2 - dx, y2 - dy], [x1 - dx, y1 - dy]], { ...METAL, line: 4, jagged: true });
  }
  function drawStudioArm(pen) {
    const [foot, elbow, tip] = STUDIO_ARM;
    pen.shape('base', oval([foot[0], -5], [21, 8]), { ...METAL, line: 4 });
    drawBar(pen, 'lowerArm', [foot, elbow], 9);
    drawBar(pen, 'upperArm', [elbow, tip], 9);
    pen.shape('elbow', oval(elbow, [8, 8], 10), { ...METAL, line: 4 });
  }
  // A Shure SM7B: fat foam front, slim body, held by a bracket.
  function drawMic(pen) {
    pen.placed({ at: STUDIO_ARM[2], turn: .3 }, () => {
      pen.shape('micBody', [[-8, -15], [26, -15], [35, -8], [35, 8], [26, 15], [-8, 15]], { colour: '#4a4b53', shade: '#2c2d33', line: 4 });
      pen.shape('foam', [[-42, -13], [-32, -20], [-8, -20], [-3, -12], [-3, 12], [-8, 20], [-32, 20], [-42, 13]], { colour: '#26262b', shade: '#141417', line: 4 });
      pen.line('shine', [[-33, -12], [-22, -14], [-12, -13]], { width: 3, colour: '#55565f' });
      pen.shape('bracket', oval([12, 0], [7, 7], 10), { ...METAL, line: 3.5 });
    });
  }

  function draw(pen, { time, mood, speech }) {
    const pose = restingPose(time, mood), chop = wave(time * 1.5) * 12 * pose.energy;
    const open = mouthWidth({ speech, mood, madeUp: pose.open * 1.5 });
    SIDES.forEach(side => drawLeg(pen, side));
    drawChest(pen, pose);
    drawArm(pen, [84, -50 + pose.headY], 1);
    pen.placed({ at: [pose.headX, -114 + pose.headY], turn: pose.headTurn }, () =>
      Toons.Faces.get('rogan').draw(pen, { width: 184, open }));
    drawArm(pen, [-112, -92 + chop], -1);
    drawStudioArm(pen);
    drawMic(pen);
  }

  Toons.characters.rogan = { width: 330, scale: 1.05, faces: ['rogan'], draw, screamSpot: () => [27, -190] };
})();
