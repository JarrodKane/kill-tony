// Rage Joe, shirtless: huge head, huge chest, tiny everything else. Drawn around his seat on the wolf's back at (0, 0).
Toons.RageJoe = (() => {
  'use strict';
  const { bend } = Toons.Motion;
  const { oval, limb } = Toons.Ink;
  const SKIN = { colour: '#cf7457', shade: '#9c4a38' };
  const DENIM = { colour: '#4b5672', shade: '#323a52' };
  const HEAD = { width: 158, chinY: -74 };
  const SHOULDER = [78, -78];
  const SIDES = [-1, 1];

  function drawBody(pen) {
    pen.shape('hips', oval([0, 2], [50, 25]), DENIM);
    pen.shape('chest', [[-58, -108], [0, -112], [58, -108], [100, -82], [96, -42], [50, -6], [-50, -6], [-96, -42], [-100, -82]], SKIN);
    SIDES.forEach(side =>
      pen.line(`pec${side}`, [[side * 72, -44], [side * 46, -28], [side * 10, -36], [0, -50]], { width: 5 }));
    [-17, -5].forEach(y => pen.line(`abs${y}`, [[-16, y], [0, y + 3], [16, y]], { width: 4 }));
    SIDES.forEach(side => pen.shape(`nipple${side}`, oval([side * 60, -54], [5, 4], 8), { colour: '#7d3226', line: 0 }));
  }

  function drawLeg(pen, kick, side) {
    const knee = [side * 98, -6 - kick * .5], foot = [side * (126 + kick * .7), 44 - kick];
    pen.shape(`joeleg${side}`, limb([[side * 34, 4], knee, foot], [36, 25]), DENIM);
    pen.shape(`shoe${side}`, oval([foot[0] + side * 9, foot[1] + 7], [23, 14]), { colour: '#efe9dc', shade: '#b9b0a2', line: 6 });
  }

  function drawArm(pen, fist, side) {
    const shoulder = [side * SHOULDER[0], SHOULDER[1]];
    const elbow = bend(shoulder, fist, { bone: 62, side });
    pen.shape(`arm${side}`, limb([shoulder, elbow, fist], [50, 31]), SKIN);
    pen.shape(`delt${side}`, oval(shoulder, [35, 31]), SKIN);
  }

  function drawFist(pen, fist, side) {
    pen.shape(`fist${side}`, oval(fist, [25, 20]), SKIN);
    [-9, 0, 9].forEach(x => pen.line(`finger${side}${x}`, [[fist[0] + x, fist[1] - 2], [fist[0] + x, fist[1] + 13]], { width: 4 }));
  }

  function drawHead(pen, yell) {
    pen.placed({ at: [0, HEAD.chinY] }, () => Toons.Faces.get('rogan_rage').draw(pen, { width: HEAD.width, open: yell, outline: 6 }));
  }

  return { drawBody, drawLeg, drawArm, drawFist, drawHead };
})();
