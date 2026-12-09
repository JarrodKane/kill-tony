// The body everyone shares: big head, small round torso, stubby legs. Feet stand on y = 0, up is negative.
Toons.Person = (() => {
  'use strict';
  const { wave, hop, bend, clamp } = Toons.Motion;
  const { oval, limb } = Toons.Ink;
  const SIDES = [-1, 1];
  const LINE = 5;
  const WAIST = -46;
  const BUILD = { shoulders: 50, belly: 58, top: -136, headWidth: 168, chin: -118 };

  const LOUDEST_SPEECH = .6;

  const SHOE = { colour: '#26232a', shade: '#131116' };

  // How lively each mood is, and how wide the mouth gets.
  const MOODS = {
    idle: { energy: .7, voice: .14 },
    door: { energy: 1.15, voice: .3 },
    sing: { energy: 1.6, voice: .4 },
    angry: { energy: 2, voice: .5 },
    frozen: { energy: 0, voice: 0 },
    scare: { energy: 2.6, voice: 1 },
  };
  const moodNamed = name => MOODS[name] || MOODS.idle;

  // Talks in bursts with pauses, rather than flapping non-stop.
  function chatter(time) {
    const talking = clamp(wave(time * .23) * 3 + 1.2);
    return talking * clamp(.5 + .42 * wave(time * 2.9) + .3 * wave(time * 4.7));
  }

  // A real clip drives the mouth. At your door, no clip means they're quiet; elsewhere they chat away to themselves.
  function mouthWidth({ speech, mood, madeUp }) {
    if (mood === 'scare') return 1;
    if (mood === 'frozen') return 0;
    if (speech !== undefined) return speech * LOUDEST_SPEECH;
    return mood === 'door' ? 0 : madeUp;
  }

  function restingPose(time, mood) {
    const { energy, voice } = moodNamed(mood), beat = time * .8;
    return {
      time, mood, energy, open: mood === 'scare' ? 1 : chatter(time) * voice,
      breath: wave(beat) * .02 * energy, lean: wave(beat / 2) * .02 * energy,
      headX: wave(beat / 2 - .08) * 3 * energy, headY: wave(beat - .15) * 3.5 * energy,
      headTurn: wave(beat / 2 - .12) * .045 * energy,
      hands: SIDES.map(side => [side * (78 + wave(beat - .2 * side) * 3 * energy), -60 + wave(beat - .25) * 4 * energy]),
      feet: [0, 0],
    };
  }
  const stomp = (time, speed) => [hop(time * speed) * 16, hop(time * speed + .5) * 16];

  function drawLeg(pen, look, pose, side) {
    const foot = [side * 31, -9 - pose.feet[side < 0 ? 0 : 1]];
    pen.shape(`leg${side}`, limb([[side * 25, WAIST - 12], [side * 30, -30], foot], [40, 31]), { ...look.trousers, line: LINE });
    pen.shape(`shoe${side}`, oval([foot[0] + side * 5, foot[1] + 1], [24, 11]), { ...(look.shoes || SHOE), line: LINE });
  }

  function drawTorso(pen, look, pose) {
    const { shoulders, belly, top } = { ...BUILD, ...look.build };
    const right = [[shoulders * .6, top], [shoulders, top + 12], [belly * .98, -92], [belly, WAIST - 4], [belly * .72, WAIST + 10]];
    const outline = [...right, ...right.map(([x, y]) => [-x, y]).reverse()];
    pen.placed({ turn: pose.lean, scale: [1 - pose.breath, 1 + pose.breath] }, () =>
      pen.shape('torso', outline, { ...look.shirt, line: LINE, print: look.print && (() => look.print(pen, pose)) }));
  }

  function drawArm(pen, look, hand, side) {
    const { shoulders, top } = { ...BUILD, ...look.build };
    const shoulder = [side * (shoulders - 2), top + 24];
    const elbow = bend(shoulder, hand, { bone: look.armBone || 37, side: look.elbowsOut ? side : -side });
    pen.shape(`arm${side}`, limb([shoulder, elbow, hand], [35, 26]), { ...(look.sleeves || look.shirt), line: LINE });
    drawFist(pen, look.skin, hand, side);
  }
  function drawFist(pen, skin, [x, y], side) {
    pen.shape(`fist${side}`, oval([x, y + 4], [14, 13], 10), { ...skin, line: LINE });
    pen.shape(`thumb${side}`, oval([x - side * 10, y - 1], [6, 7], 8), { ...skin, line: 3.5 });
  }

  function drawHead(pen, look, pose) {
    const { headWidth, chin } = { ...BUILD, ...look.build };
    pen.placed({ at: [pose.headX, chin + pose.headY], turn: pose.headTurn }, () =>
      Toons.Faces.get(pose.face || look.face).draw(pen, { width: headWidth, open: pose.open }));
  }

  // Where to hold a mic so it sits just under the mouth.
  function micSpot(look, pose) {
    const { headWidth, chin } = { ...BUILD, ...look.build };
    const [x, y] = Toons.Faces.get(look.face).mouthAt(headWidth);
    return [x + pose.headX + 16, chin + y + pose.headY + 18];
  }
  // The middle of the wide-open mouth, which the jumpscare zooms into.
  function screamSpot(look) {
    const { headWidth, chin } = { ...BUILD, ...look.build };
    const [x, y] = Toons.Faces.get(look.face).mouthAt(headWidth, 1);
    return [x, chin + y];
  }
  function drawMic(pen, [x, y]) {
    pen.shape('michandle', limb([[x, y], [x + 4, y + 18], [x + 8, y + 40]], [12, 9]), { colour: '#2c2a30', line: 4 });
    pen.shape('mictop', oval([x, y - 3], [13, 14], 10), { colour: '#e0313a', shade: '#97151f', line: LINE });
  }

  // look.act changes the pose, look.holding draws what's in the right hand, and look.mic puts a microphone in the right-hand fist.
  function draw(pen, look, { time, mood, speech }) {
    const pose = restingPose(time, mood);
    if (look.act) look.act(pose);
    pose.open = mouthWidth({ speech, mood, madeUp: pose.open });
    SIDES.forEach(side => drawLeg(pen, look, pose, side));
    drawTorso(pen, look, pose);
    if (look.over) look.over(pen, pose);
    drawArm(pen, look, pose.hands[0], -1);
    if (!look.mic && !look.rightArmInFront) drawArm(pen, look, pose.hands[1], 1);
    drawHead(pen, look, pose);
    if (look.rightArmInFront) drawArm(pen, look, pose.hands[1], 1);
    if (look.holding) look.holding(pen, pose.hands[1]);
    if (look.mic) drawMicArm(pen, look, pose);
  }
  function drawMicArm(pen, look, pose) {
    const spot = micSpot(look, pose);
    drawArm(pen, { ...look, armBone: 46, elbowsOut: true }, [spot[0] + 9, spot[1] + 30], 1);
    drawMic(pen, spot);
  }

  return { draw, stomp, restingPose, mouthWidth, screamSpot, drawFist, SIDES, LINE };
})();
