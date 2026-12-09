// Redban at his desk, seen through the booth door on the door cameras. The desk hides him from the chest down.
(() => {
  'use strict';
  const { wave } = Toons.Motion;
  const { oval, limb } = Toons.Ink;
  const { SIDES, LINE, restingPose, mouthWidth, drawFist } = Toons.Person;
  const SKIN = { colour: '#d3a383', shade: '#9c6f55' };
  const TEE = { colour: '#26242b', shade: '#141317' };
  const VEST = { colour: '#2c3c62', shade: '#19243f' };
  const HEAD_WIDTH = 226;
  const CHIN = -92;

  // His gremlin tee.
  function gremlin(pen) {
    Toons.Prints.words(pen, '部隊', { at: [0, -66], size: 36, colour: '#f2cf2e', width: 70 });
    pen.shape('gremlin', oval([0, -30], [40, 20]), { colour: '#3fae46', shade: '#23702b', line: 4 });
    SIDES.forEach(side => pen.shape(`eye${side}`, oval([side * 16, -38], [9, 9], 8), { colour: '#f4e04a', line: 3 }));
  }

  function drawBody(pen) {
    const right = [[34, -112], [92, -98], [128, -62], [136, 30]];
    const outline = [...right, ...right.map(([x, y]) => [-x, y]).reverse()];
    pen.shape('tee', outline, { ...TEE, line: LINE, print: () => gremlin(pen) });
    SIDES.forEach(side => pen.shape(`vest${side}`,
      [[side * 40, -114], [side * 94, -100], [side * 131, -62], [side * 139, 30], [side * 62, 30], [side * 56, -50]], { ...VEST, line: LINE }));
  }

  // Arms folded, like he sits on the show.
  function drawArms(pen, drop) {
    pen.shape('arm1', limb([[130, -30 + drop], [60, -14 + drop], [-62, -22 + drop]], [50, 34]), { ...SKIN, line: LINE });
    drawFist(pen, SKIN, [-72, -24 + drop], -1);
    pen.shape('arm-1', limb([[-130, -22 + drop], [-40, 4 + drop], [70, 2 + drop]], [50, 36]), { ...SKIN, line: LINE });
  }

  function draw(pen, { time, mood, speech }, facing) {
    const pose = restingPose(time, mood), isScared = mood === 'nervous';
    const shiver = isScared ? wave(time * 12) * 4 : 0;
    const open = isScared ? .24 + .06 * wave(time * 5) : mouthWidth({ speech, mood, madeUp: 0 });
    drawBody(pen);
    drawArms(pen, pose.headY * .6);
    pen.placed({ at: [pose.headX + shiver, CHIN + pose.headY], turn: pose.headTurn, scale: [facing, 1] }, () =>
      Toons.Faces.get('redban').draw(pen, { width: HEAD_WIDTH, open }));
  }

  // He always looks out at the corridor.
  const looking = facing => ({ width: 420, scale: 1.06, faces: ['redban'], draw: (pen, moment) => draw(pen, moment, facing), screamSpot: () => [0, -150] });
  Object.assign(Toons.characters, { redban: looking(1), redban_right: looking(-1) });
})();
