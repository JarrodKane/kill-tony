// The werewolf, seen from the front. Feet stand on y = 0 and up is negative.
Toons.Wolf = (() => {
  'use strict';
  const { bend, mix, wave } = Toons.Motion;
  const { INK, oval, furryOval, limb } = Toons.Ink;
  const FUR = { colour: '#75695c', shade: '#4c423b' };
  const DARK_FUR = { colour: '#51473f', shade: '#372f2b' };
  const PALE_FUR = { colour: '#a3947f', shade: '#766854' };
  const BONE = '#eadfbd';
  const SIDES = [-1, 1];

  function drawBack(pen, pose) {
    const swish = wave(pose.time * 1.3) * 26;
    const tail = limb([[70, -170], [185, -190], [235 + swish, -285 - swish * .4]], [34, 62]);
    pen.shape('tail', tail, DARK_FUR);
    const brush = furryOval([238 + swish, -292 - swish * .4], [32, 34], { tufts: 11, length: 22 });
    pen.shape('tailbrush', brush, { ...DARK_FUR, jagged: true });
    SIDES.forEach(side => {
      const foot = [side * 84, -24 - pose.hindLift];
      pen.shape(`hind${side}`, limb([[side * 78, -150], [side * 112, -90], foot], [74, 44]), DARK_FUR);
      pen.shape(`hindfoot${side}`, oval(foot, [34, 19]), DARK_FUR);
    });
    pen.placed({ at: [0, pose.bodyY] }, () =>
      pen.shape('body', furryOval([0, -205], [142, 112], { tufts: 23, length: 25 }), { ...FUR, jagged: true }));
  }

  function drawFrontLeg(pen, pose, side) {
    const paw = side < 0 ? pose.leftPaw : pose.rightPaw;
    const shoulder = [side * 122, -212 + pose.bodyY];
    const wrist = [side * 142, -30 - paw.lift];
    const elbow = bend(shoulder, wrist, { bone: 106, side: -side });
    pen.shape(`leg${side}`, limb([shoulder, elbow, wrist], [86, 54]), FUR);
    [.25, .5, .72].forEach((along, i) => {
      const x = elbow[0] + side * (12 - i * 9), y = shoulder[1] + (wrist[1] - shoulder[1]) * along;
      pen.line(`legfur${side}${i}`, [[x - 9, y - 6], [x, y + 10], [x + 9, y - 4]], { width: 4 });
    });
    pen.placed({ at: wrist, scale: [paw.size, paw.size] }, () => drawPaw(pen, side));
  }
  function drawPaw(pen, side) {
    pen.shape(`paw${side}`, oval([0, 4], [47, 29]), FUR);
    [-30, -10, 10, 30].forEach(x => {
      const claw = [[x - 8, 17], [x + 8, 17], [x + 2, 43]];
      pen.shape(`claw${side}${x}`, claw, { colour: BONE, line: 5, jagged: true });
    });
    [-20, 0, 20].forEach(x => pen.line(`toe${side}${x}`, [[x, 6], [x, 18]], { width: 4 }));
  }

  // Joe steers with the ears, so each one stretches from the skull up to his fist.
  function drawEar(pen, tip, side) {
    const ear = [[side * 46, -66], tip, [side * 112, -30]];
    pen.shape(`ear${side}`, ear, { ...FUR, jagged: true });
    const middle = [0, 1].map(axis => (ear[0][axis] + ear[1][axis] + ear[2][axis]) / 3);
    const inner = ear.map(([x, y]) => [mix(middle[0], x, .48), mix(middle[1], y, .62)]);
    pen.shape(`innerear${side}`, inner, { colour: '#93584f', line: 0, jagged: true });
  }

  function drawMouth(pen, jaw) {
    const bottom = 52 + jaw * 72;
    pen.shape('chin', furryOval([0, bottom - 6], [62, 34], { tufts: 13, length: 13 }), { ...PALE_FUR, jagged: true });
    pen.shape('throat', [[-58, 18], [58, 18], [52, bottom - 4], [20, bottom + 10], [-20, bottom + 10], [-52, bottom - 4]],
      { colour: '#3a0d12', line: 6 });
    const tongueTip = bottom + 8 + jaw * 14;
    pen.shape('tongue', limb([[0, 34], [5, bottom - 18], [13, tongueTip]], [40, 34]), { colour: '#d4606b', shade: '#a53f50', line: 5 });
    [-42, -25, 35].forEach(x => drawTooth(pen, [x, bottom + 2], -22 - jaw * 8));
  }
  function drawTooth(pen, [x, y], length) {
    pen.shape(`tooth${x}${length > 0}`, [[x - 8, y], [x + 8, y], [x + 1, y + length]], { colour: BONE, line: 4, jagged: true });
  }

  function drawEye(pen, side) {
    const eye = [[side * 22, -16], [side * 44, -33], [side * 70, -38], [side * 62, -12], [side * 38, -6]];
    pen.shape(`eye${side}`, eye, { colour: '#f4e7a4', line: 6 });
    pen.shape(`pupil${side}`, oval([side * 44, -19], [5, 6], 8), { colour: INK, line: 0 });
    pen.line(`brow${side}`, [[side * 12, -14], [side * 42, -40], [side * 82, -50]], { width: 12 });
  }

  function drawHead(pen, pose) {
    SIDES.forEach(side => drawEar(pen, side < 0 ? pose.leftEar : pose.rightEar, side));
    drawMouth(pen, pose.jaw);
    pen.shape('skull', furryOval([0, -22], [104, 62], { tufts: 21, length: 22 }), { ...FUR, jagged: true });
    SIDES.forEach(side => drawEye(pen, side));
    [[-46, 28], [-22, 17], [22, 17], [46, 28]].forEach(([x, length]) => drawTooth(pen, [x, 34], length));
    pen.shape('snout', [[-30, -20], [30, -20], [60, 12], [62, 38], [30, 44], [0, 34], [-30, 44], [-62, 38], [-60, 12]], PALE_FUR);
    pen.shape('nose', [[-25, -16], [0, -22], [25, -16], [17, 6], [0, 13], [-17, 6]], { colour: '#2b2022', line: 5 });
    pen.line('shine', [[-12, -11], [-3, -13]], { width: 5, colour: '#8d7d80' });
    SIDES.forEach(side => pen.line(`snarl${side}`, [[side * 30, -4], [side * 43, 2], [side * 50, 13]], { width: 4 }));
  }

  return { drawBack, drawFrontLeg, drawHead };
})();
