// The comics: what they wear and how they carry themselves.
(() => {
  'use strict';
  const { wave, hop, clamp, ease } = Toons.Motion;
  const { draw, stomp, screamSpot } = Toons.Person;
  const Prints = Toons.Prints;

  const PALE = { colour: '#efc3a6', shade: '#c08f74' };
  const DARK = { colour: '#6d4530', shade: '#472a1c' };
  const BROWN = { colour: '#96604a', shade: '#693e2f' };
  const BLACK = { colour: '#2b2a32', shade: '#17161b' };
  const NAVY = { colour: '#26375f', shade: '#16223f' };
  const DENIM = { colour: '#3c4864', shade: '#262f45' };
  const WHITE_SHOES = { colour: '#f3efe6', shade: '#b7b0a3' };

  const isCalm = pose => pose.mood === 'idle' || pose.mood === 'door';

  const pat = {
    face: 'pat', skin: PALE, shirt: { colour: '#3fc8ff', shade: '#2187b5' }, trousers: { colour: '#f2efe6', shade: '#bbb5a6' },
    print: Prints.psychedelic(['#ffe03a', '#ff3fa4', '#7dff6a', '#ff6a1a'], '#3fc8ff'),
    act(pose) {
      const giggle = clamp(wave(pose.time * .31) * 4 - 2) * pose.energy;
      pose.headY += wave(pose.time * 7) * 3 * giggle;
      pose.headTurn += .07 * wave(pose.time * .4) * pose.energy;
    },
  };

  function frankie(face, { name, shirt, trousers, print }) {
    return {
      face, skin: PALE, shirt, trousers, print(pen, pose) { if (print) print(pen, pose); Prints.nameBadge(name)(pen); },
      // Keeps checking whether anyone has noticed him.
      act(pose) {
        const glance = ease(clamp(.5 + 2 * wave(pose.time * .27))) * 2 - 1;
        pose.headX += glance * 7 * pose.energy;
        pose.headTurn += glance * .06 * pose.energy;
      },
    };
  }

  const dedrick = {
    face: 'dedrick', skin: DARK, shirt: NAVY, trousers: NAVY, print: Prints.jumpsuit,
    // Tips his head back and gargles.
    act(pose) {
      const gargle = clamp(wave(pose.time * .22) * 3 - .6);
      if (!isCalm(pose)) return;
      pose.headTurn += gargle * .2;
      pose.headY += wave(pose.time * 9) * 1.6 * gargle;
      pose.open = Math.max(pose.open, gargle * (.32 + .12 * wave(pose.time * 8)));
    },
  };

  const donnell = {
    face: 'donnell', skin: BROWN, shirt: { colour: '#f0e8d3', shade: '#bcb195' }, trousers: DENIM, shoes: WHITE_SHOES,
    print: Prints.hoodie({ pocket: '#ddd3b9', strings: '#a99d80' }),
    act(pose) {
      const laugh = clamp(wave(pose.time * .35) * 3) * pose.energy;
      pose.headY += hop(pose.time * 3.4) * -6 * laugh;
      pose.breath += wave(pose.time * 3.4) * .02 * laugh;
    },
  };
  const donnellAngry = {
    face: 'donnell_angry', skin: BROWN, shirt: { colour: '#f4f3ee', shade: '#bdbcb4' }, trousers: DENIM, shoes: WHITE_SHOES,
    print: Prints.knitTee, build: { headWidth: 178 }, armBone: 42,
    act(pose) {
      if (!pose.energy) return;
      const { time } = pose;
      pose.feet = stomp(time, 1.8);
      pose.hands = [[-84 + wave(time * 2.6) * 8, -112 + wave(time * 2.6) * 22], [84 + wave(time * 2.2) * 8, -112 - wave(time * 2.2) * 22]];
      pose.open = Math.max(pose.open, .2 + .25 * hop(time * 1.8));
      pose.headTurn += wave(time * 1.8) * .07;
    },
  };

  const william = {
    face: 'william', skin: PALE, shirt: { colour: '#98a094', shade: '#697066' }, trousers: DENIM, print: Prints.fadedTee, mic: true,
    build: { headWidth: 196, belly: 68, shoulders: 56, chin: -104 },
    // Builds up, then screams into the mic.
    act(pose) {
      const scream = clamp(wave(pose.time * .26) * 4 - 2.4) * Math.min(1, pose.energy);
      pose.open = Math.max(pose.open, scream * .75);
      pose.headX += wave(pose.time * 13) * 2.4 * scream;
    },
  };

  function pointingFinger(pen, pose) {
    const [x, y] = pose.hands[0];
    pen.shape('finger', Toons.Ink.limb([[x, y + 2], [x - 14, y], [x - 27, y - 3]], [11, 9]), { ...PALE, line: 4 });
  }

  // Points straight at you.
  const adam = {
    face: 'adam_ray', skin: PALE, shirt: BLACK, trousers: BLACK, build: { headWidth: 150 },
    print: Prints.suit({ shirt: '#fafafa', tie: '#22356b', stripe: '#e8ecff' }), armBone: 46,
    act(pose) { pose.hands[0] = [-114, -104 + wave(pose.time * 1.6) * 6 * pose.energy]; },
    over: pointingFinger,
  };
  const adamSinging = { ...adam, mic: true, over: null, act: null };

  // Held up high, so you can see it in the doorway.
  const bucketHand = ({ time, energy }) => [78, -112 + wave(time * .8) * 3 * energy];
  const tony = {
    face: 'tony', skin: PALE, shirt: BLACK, trousers: BLACK, build: { headWidth: 150 },
    print: Prints.suit({ shirt: '#3a3a42', tie: '#1c1c21' }), holding: Prints.nameBucket, armBone: 46,
    rightArmInFront: true,
    act(pose) { pose.hands[1] = bucketHand(pose); },
  };
  // You're fired.
  const tonyAngry = {
    ...tony, over: pointingFinger,
    act(pose) {
      const { time, energy } = pose;
      pose.hands = [[-108, -108 + wave(time * 2.4) * 12 * energy], bucketHand(pose)];
      if (energy) pose.feet = stomp(time, 1.5);
      pose.headTurn += wave(time * 1.5) * .05 * energy;
    },
  };
  const nicole = {
    face: 'nicole', skin: PALE, shirt: { colour: '#1b181e' }, sleeves: BLACK, trousers: BLACK,
    shoes: { colour: '#b5172b', shade: '#740c19' }, print: Prints.sequins, mic: true, build: { shoulders: 44, belly: 50 },
  };
  const timmy = {
    face: 'timmy', skin: PALE, shirt: { colour: '#6f4330', shade: '#43261a' }, trousers: BLACK, print: Prints.leatherJacket, mic: true,
    build: { shoulders: 58, belly: 64, headWidth: 164 },
  };

  const hans = {
    face: 'hans', skin: PALE, shirt: { colour: '#b9bab8', shade: '#868886' }, trousers: { colour: '#b8742a', shade: '#7d4c18' },
    print: Prints.tokeTee, build: { headWidth: 150 },
    // Can't stop giggling at his own jokes.
    act(pose) {
      pose.headY += hop(pose.time * 2.6) * -4 * clamp(wave(pose.time * .4) * 3) * pose.energy;
      pose.headTurn += wave(pose.time * .5) * .05 * pose.energy;
    },
  };
  const ari = {
    face: 'ari', skin: PALE, shirt: { colour: '#c9162a', shade: '#7d0b18' }, sleeves: { colour: '#a81224', shade: '#5f0812' },
    trousers: BLACK, print: Prints.splashShirt, build: { headWidth: 152 }, armBone: 44,
    // Explains everything with one hand in the air.
    act(pose) { pose.hands[0] = [-98 + wave(pose.time * .9) * 8 * pose.energy, -112 + wave(pose.time * 1.4) * 8 * pose.energy]; },
  };
  const jd = {
    face: 'jd', skin: PALE, shirt: { colour: '#2c3d68', shade: '#182441' }, trousers: { colour: '#2c3d68', shade: '#182441' },
    print: Prints.suit({ shirt: '#f2dc7a', tie: '#1c2848', stripe: '#c9cfdf' }), build: { headWidth: 160, belly: 64, shoulders: 54 },
    armBone: 42, rightArmInFront: true,
    // Reads from his book, one arm sweeping at the heavens.
    act(pose) {
      const sweep = wave(pose.time * .35) * Math.min(1, pose.energy);
      pose.hands = [[-94 + sweep * 10, -104 - sweep * 26], [48, -84 + wave(pose.time * .8) * 2 * pose.energy]];
      pose.headTurn -= sweep * .05;
    },
    holding: Prints.poetryBook,
  };

  const shane = {
    face: 'shane', skin: PALE, shirt: BLACK, trousers: DENIM, shoes: WHITE_SHOES,
    build: { headWidth: 158, belly: 70, shoulders: 60 }, rightArmInFront: true,
    // Sways a bit, and offers you a beer.
    act(pose) {
      pose.hands[1] = [108, -96 + wave(pose.time * .7) * 5 * pose.energy];
      pose.lean += wave(pose.time * .3) * .03 * pose.energy;
      pose.headTurn += wave(pose.time * .3) * .05 * pose.energy;
    },
    holding: Prints.beerCan,
  };

  const TAN = { colour: '#eeb08f', shade: '#bf7f60' };
  const heidi = {
    face: 'heidi', skin: TAN, shirt: { colour: '#1f4a35', shade: '#112c1f' }, sleeves: TAN, trousers: TAN,
    shoes: { colour: '#d5d8de', shade: '#8f949e' }, print: Prints.leafyDress, build: { headWidth: 172, shoulders: 42, belly: 50 },
    armBone: 42, rightArmInFront: true,
    // Waves with one hand, beer in the other.
    act(pose) { pose.hands = [[-98 + wave(pose.time * 1.3) * 12 * pose.energy, -122], [92, -84 + wave(pose.time * .7) * 4 * pose.energy]]; },
    holding: Prints.beerCan,
  };

  const dmadness = {
    face: 'dmadness', skin: DARK, shirt: { colour: '#e9a52b', shade: '#a86f12' }, trousers: BLACK, print: Prints.diamondShirt,
    build: { headWidth: 150 }, rightArmInFront: true, holding: Prints.whiteCane,
    // Sweeps the cane side to side as he finds his way.
    act(pose) { pose.hands[1] = [70 + wave(pose.time * .7) * 14 * pose.energy, -66]; },
  };

  const FRAME = { width: 300, scale: 1.04 };
  const looks = {
    pat, dedrick, donnell, donnell_angry: donnellAngry, william, tony, tony_angry: tonyAngry, nicole, timmy, hans, ari, jd, shane, heidi, dmadness,
    adam_ray: adam, adam_sing: adamSinging,
    frankie_1: frankie('frankie_1', { name: 'FRANKIE', shirt: { colour: '#4a4a54', shade: '#2e2e36' }, trousers: BLACK }),
    frankie_2: frankie('frankie_2', { name: 'NOT FRANKIE', shirt: NAVY, trousers: DENIM, print: Prints.hoodie({ pocket: '#22325a', strings: '#e3e3e8' }) }),
    frankie_3: frankie('frankie_3', { name: 'STEVE', shirt: { colour: '#3a4a72', shade: '#24304f' }, trousers: BLACK, print: Prints.hoodie({ pocket: '#31406a', strings: '#e3e3e8' }) }),
  };
  Object.entries(looks).forEach(([id, look]) => {
    Toons.characters[id] = {
      ...FRAME, faces: [look.face], draw: (pen, moment) => draw(pen, look, moment), screamSpot: () => screamSpot(look),
    };
  });
})();
