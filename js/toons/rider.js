// Puts Joe on the werewolf. The wolf moves first; Joe's seat, head and feet follow a beat later.
(() => {
  'use strict';
  const { mix, wave, hop, ease, clamp } = Toons.Motion;
  const { drawBack, drawFrontLeg, drawHead } = Toons.Wolf;
  const { drawBody, drawLeg, drawArm, drawFist, drawHead: drawJoesHead } = Toons.RageJoe;
  const { mouthWidth } = Toons.Person;
  const STRIDES_PER_SECOND = 2.1;
  const JOE_LAG = .14;
  const SIDES = [-1, 1];

  function pawAt(stride, gallop) {
    return { lift: hop(stride) * 74 * gallop, size: 1 + hop(stride - .12) * .3 * gallop };
  }

  // mood: gallop, crouch, yell and jaw, each from 0 to 1.
  function poseAt(time, { gallop, crouch, yell, jaw }) {
    const stride = time * STRIDES_PER_SECOND, breath = wave(time * .55) * 4 * (1 - gallop);
    const bodyY = breath + crouch * 44 + wave(stride + .5) * 15 * gallop;
    const bounce = hop(stride - JOE_LAG) * 42 * gallop;
    return {
      time, jaw, yell, bodyY, hindLift: hop(stride + .5) * 34 * gallop,
      airborne: hop(stride - .05) * 40 * gallop,
      leftPaw: pawAt(stride, gallop), rightPaw: pawAt(stride - .13, gallop),
      headY: bodyY * 1.1 + wave(stride - .1) * 12 * gallop, headTurn: wave(stride / 2) * .05 * gallop,
      seatY: bodyY - bounce, lean: wave(stride / 2 - JOE_LAG) * .07 * gallop + wave(time * .4) * .012,
      nod: wave(stride - JOE_LAG * 2) * 11 * gallop, kick: hop(stride - JOE_LAG * 1.6) * 34 * gallop,
    };
  }

  const WOLF_HEAD_Y = -182, SEAT_Y = -304, EAR_GRIP = [92, -112], EAR_TIP = 58;

  // Fists sit between where the wolf's ears are and where bouncing Joe wants them, so the ears get yanked.
  function gripHeight(pose) {
    const ears = WOLF_HEAD_Y + pose.headY + EAR_GRIP[1], joe = SEAT_Y + pose.seatY + 12;
    return mix(ears, joe, .5);
  }

  function drawWolfHead(pen, pose) {
    const at = [0, WOLF_HEAD_Y + pose.headY], earY = gripHeight(pose) - at[1] - EAR_TIP;
    const ears = { leftEar: [-EAR_GRIP[0] - 22, earY], rightEar: [EAR_GRIP[0] + 22, earY] };
    pen.placed({ at, turn: pose.headTurn }, () => drawHead(pen, { ...pose, ...ears }));
  }

  function drawAtGrips(pen, pose, drawPart) {
    const seat = SEAT_Y + pose.seatY;
    pen.placed({ at: [0, seat] }, () =>
      SIDES.forEach(side => drawPart(pen, [side * EAR_GRIP[0], gripHeight(pose) - seat], side)));
  }

  function drawRider(pen, pose) {
    pen.placed({ at: [0, -pose.airborne] }, () => {
      drawBack(pen, pose);
      pen.placed({ at: [0, SEAT_Y + pose.seatY], turn: pose.lean }, () => drawBody(pen));
      SIDES.forEach(side => drawFrontLeg(pen, pose, side));
      pen.placed({ at: [0, SEAT_Y + pose.seatY] }, () =>
        SIDES.forEach(side => drawLeg(pen, pose.kick * (side < 0 ? 1 : .7), side)));
      drawAtGrips(pen, pose, drawArm);
      drawWolfHead(pen, pose);
      drawAtGrips(pen, pose, drawFist);
      pen.placed({ at: [0, SEAT_Y + pose.seatY + pose.nod], turn: pose.lean * 1.6 }, () => drawJoesHead(pen, pose.yell));
    });
  }

  const shouting = time => ease(clamp(.6 + .8 * wave(time * 2.6)));
  const MOODS = {
    idle: time => ({ gallop: 0, crouch: 0, yell: 0, jaw: .15 + .08 * wave(time * .55) }),
    frozen: () => ({ gallop: 0, crouch: 0, yell: 0, jaw: .15 }),
    door: time => ({ gallop: .25, crouch: .5, yell: shouting(time) * .6, jaw: .5 + .3 * wave(time * 1.4) }),
    charge: time => ({ gallop: 1, crouch: 0, yell: shouting(time) * .75, jaw: .55 + .4 * wave(time * 2.1) }),
    scare: () => ({ gallop: .5, crouch: 0, yell: 1, jaw: 1 }),
  };

  function draw(pen, { time, mood, speech }) {
    const act = (MOODS[mood] || MOODS.idle)(time);
    drawRider(pen, poseAt(time, { ...act, yell: mouthWidth({ speech, mood, madeUp: act.yell }) }));
  }
  Toons.characters.rogan_rage = { width: 380, scale: .57, faces: ['rogan_rage'], draw, screamSpot: () => [0, -112] };
})();
