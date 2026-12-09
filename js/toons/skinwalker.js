// Pat once he's committed to your door: same face, wrong body. He moves in sudden jerks.
(() => {
  'use strict';
  const { wave, clamp } = Toons.Motion;
  const { limb, oval } = Toons.Ink;
  const { SIDES, LINE, restingPose, mouthWidth } = Toons.Person;
  const SHIRT = { colour: '#2d7186', shade: '#1b4757' };
  const SKIN = { colour: '#b9a593', shade: '#86735f' };
  const TROUSERS = { colour: '#cfc8b7', shade: '#938c7c' };
  const print = Toons.Prints.psychedelic(['#9c8a2a', '#8a2a5c', '#4d8a44'], '#2d7186');

  // Holds still, then snaps to a new position.
  const jerk = (time, seed) => wave(Math.floor(time * 2.3 + seed) * .37 + seed);

  function drawLeg(pen, side) {
    pen.shape(`leg${side}`, limb([[side * 17, -96], [side * 34, -50], [side * 24, -8]], [24, 15]), { ...TROUSERS, line: LINE });
    pen.shape(`foot${side}`, oval([side * 31, -6], [22, 8]), { ...SKIN, line: LINE });
  }

  // An extra-long arm that bends twice and drags its fingers.
  function drawArm(pen, twitch, side) {
    const shoulder = [side * 42, -176], elbow = [side * (92 + twitch * 8), -140 + twitch * 10];
    const wrist = [side * (70 + twitch * 12), -78], hand = [side * (98 + twitch * 10), -48 + twitch * 8];
    pen.shape(`upper${side}`, limb([shoulder, [side * 76, -172], elbow], [24, 18]), { ...SHIRT, line: LINE });
    pen.shape(`lower${side}`, limb([elbow, [side * 92, -108], wrist], [18, 13]), { ...SHIRT, line: LINE });
    pen.shape(`wrist${side}`, limb([wrist, [side * 80, -56], hand], [13, 14]), { ...SKIN, line: LINE });
    [-14, -5, 4, 13].forEach((spread, i) => {
      const tip = [hand[0] + spread * 1.7, hand[1] + 34 + (i % 2) * 7 + wave(i * .3 + twitch) * 3];
      pen.shape(`finger${side}${i}`, limb([hand, [hand[0] + spread * 1.5, hand[1] + 16], tip], [9, 4]), { ...SKIN, line: 3.5 });
    });
  }

  function drawTorso(pen) {
    pen.shape('neck', limb([[0, -180], [-3, -196], [0, -215]], [26, 22]), { ...SKIN, line: LINE });
    const ribs = [[-40, -190], [40, -190], [48, -172], [30, -126], [34, -88], [-34, -88], [-30, -126], [-48, -172]];
    pen.shape('ribs', ribs, { ...SHIRT, line: LINE, print: () => pen.placed({ at: [0, -52] }, () => print(pen)) });
  }

  function draw(pen, { time, mood, speech }) {
    const pose = restingPose(time, mood), jolt = Math.min(1, pose.energy);
    SIDES.forEach(side => drawLeg(pen, side));
    drawTorso(pen);
    SIDES.forEach(side => drawArm(pen, jerk(time, side * .3 + 1) * jolt, side));
    const slowGape = clamp(.1 + .35 * wave(time * .17)) * jolt;
    const gape = mood === 'door' && speech === undefined ? slowGape : mouthWidth({ speech, mood, madeUp: slowGape });
    pen.placed({ at: [jerk(time, 2) * 5 * jolt, -182], turn: jerk(time, 4) * .2 * jolt, scale: [.97, 1.08] }, () =>
      Toons.Faces.get('pat_skinwalker').draw(pen, { width: 148, open: gape }));
  }

  Toons.characters.pat_skinwalker = { width: 300, scale: .95, faces: ['pat_skinwalker'], draw, screamSpot: () => [-12, -235] };
})();
