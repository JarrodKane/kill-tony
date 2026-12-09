// Puts characters on canvases and keeps them moving. Any <canvas data-toon="pat"> in the page comes alive.
Toons.Stage = (() => {
  'use strict';
  const { mix, progress, ease, wave } = Toons.Motion;
  const FRAME = { height: 420, ground: 409 };
  const FRAMES_PER_SECOND = 30;
  const SCREEN = { width: 1600, height: 900 };
  const FROZEN_TIME = 1;
  let mouthOf = () => undefined;   // how wide a real clip has this character's mouth, if one is playing

  const SCARE = { pop: [0, .3], swallow: .4 };
  // Where each of them comes flying in from. `away` goes from 1 to 0 as they arrive.
  const ENTRANCES = {
    pat: away => ({ y: -900 * away, turn: Math.PI * away }),           // drops off the ceiling, upside down
    dedrick: away => ({ y: 900 * away }),                              // rises up from under the desk
    frankie: away => ({ x: 500 * away, turn: -4 * Math.PI * away }),   // spins in
    donnell: away => ({ x: -1300 * away, turn: -.5 * away }),          // storms in from the left
    tony: away => ({ x: 1300 * away, turn: .25 * away }),              // leans in from the right
    rogan: away => ({ x: -900 * away, y: -500 * Math.sin(away * Math.PI) }),   // pounces
    shane: away => ({ x: 900 * away, turn: wave(away * 1.5) * .6 }),   // stumbles in
  };
  const comesStraightAtYou = () => ({});
  const entranceOf = toon => ENTRANCES[toon.split('_')[0]] || comesStraightAtYou;

  const characterOn = canvas => Toons.characters[canvas.dataset.toon];
  const isReady = character => !!character && character.faces.every(Toons.Faces.has);

  function prepare(canvas, { width, height }) {
    if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
    const context = canvas.getContext('2d');
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, width, height);
    canvas.pen = canvas.pen || new Toons.Ink.Pen(context);
    return canvas.pen;
  }

  function drawPortrait(canvas, time) {
    const character = characterOn(canvas), mood = canvas.dataset.mood || 'idle';
    const detail = Number(canvas.dataset.detail || 2);
    const pen = prepare(canvas, { width: character.width * detail, height: FRAME.height * detail });
    const scale = character.scale * detail;
    pen.setTime(mood === 'frozen' ? FROZEN_TIME : time);
    pen.placed({ at: [character.width / 2 * detail, FRAME.ground * detail], scale: [scale, scale] }, () =>
      character.draw(pen, { time: mood === 'frozen' ? FROZEN_TIME : time, mood, speech: mouthOf(canvas.dataset.toon) }));
  }

  // Jumps up to the screen, shakes while screaming, then swallows the camera.
  function drawScare(canvas, time) {
    const character = characterOn(canvas), pen = prepare(canvas, SCREEN);
    const seconds = Number(canvas.dataset.scareSeconds), age = time - Number(canvas.dataset.startedAt);
    const pop = ease(progress(age, SCARE.pop)), swallow = progress(age, [seconds - SCARE.swallow, seconds]) ** 2;
    const size = (mix(.6, 3.5, pop) + age * .25 + swallow * 14) * character.scale;
    const { x = 0, y = 0, turn = 0 } = entranceOf(canvas.dataset.toon)(1 - pop);
    const shake = 9 * pop, at = [SCREEN.width / 2 + x + wave(age * 17) * shake, SCREEN.height * .56 + y + wave(age * 23) * shake];
    pen.setTime(time * 2);
    pen.placed({ at, turn: turn + wave(age * 11) * .025, scale: [size, size] }, () =>
      pen.placed({ at: character.screamSpot().map(offset => -offset) }, () => character.draw(pen, { time, mood: 'scare' })));
  }

  const isShown = canvas => canvas.getClientRects().length > 0;

  function drawAll(time) {
    document.querySelectorAll('canvas[data-toon]').forEach(canvas => {
      if (!isShown(canvas) || !isReady(characterOn(canvas))) return;
      if (canvas.dataset.scareSeconds) drawScare(canvas, time);
      else drawPortrait(canvas, time);
    });
  }

  const now = () => performance.now() / 1000;
  let drawnAt = 0;
  function drawNextFrame() {
    const time = now();
    if (time - drawnAt > .9 / FRAMES_PER_SECOND) {
      drawnAt = time;
      drawAll(time);
    }
    requestAnimationFrame(drawNextFrame);
  }
  function play(options = {}) {
    mouthOf = options.mouthOf || mouthOf;
    drawNextFrame();
  }

  function startScare(canvas, { toon, seconds }) {
    Object.assign(canvas.dataset, { toon, scareSeconds: seconds, startedAt: now() });
  }

  return { play, drawAll, startScare };
})();
