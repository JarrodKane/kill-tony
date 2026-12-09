// What's on everyone's clothes. Each print is drawn on the torso and cut off at its edges.
Toons.Prints = (() => {
  'use strict';
  const { INK, oval } = Toons.Ink;
  const SIDES = [-1, 1];

  function dot(pen, [x, y], radius, colour) {
    pen.context.fillStyle = colour;
    pen.context.fill(pen.trace(oval([x, y], [radius, radius], 10)));
  }
  function patch(pen, points, style) {
    pen.shape(`patch${points[0]}`, points, { line: 3, jagged: true, ...style });
  }
  const box = (x, y, width, height) => [[x, y], [x + width, y], [x + width, y + height], [x, y + height]];

  function words(pen, text, { at, size, colour, turn = 0, width, font = 'Arial Black, Arial' }) {
    pen.placed({ at, turn }, () => {
      Object.assign(pen.context, { font: `900 ${size}px ${font}`, fillStyle: colour, textAlign: 'center', textBaseline: 'middle' });
      pen.context.fillText(text, 0, 0, width);
    });
  }

  const psychedelic = (colours, background) => pen => {
    for (let row = 0; row < 5; row++) {
      for (let column = -3; column <= 3; column++) {
        const at = [column * 25 + (row % 2) * 12, -132 + row * 23], colour = colours[(row * 2 + column + 9) % colours.length];
        dot(pen, at, 12, INK);
        dot(pen, at, 9.5, colour);
        dot(pen, at, 5, background);
        dot(pen, at, 2.2, INK);
      }
    }
  };

  const nameBadge = name => pen => pen.placed({ at: [0, -72], turn: -.1 }, () => {
    patch(pen, box(-23, -15, 46, 30), { colour: '#d0202a' });
    pen.context.fillStyle = '#fff';
    pen.context.fillRect(-20, -5, 40, 16);
    words(pen, 'HELLO MY NAME IS', { at: [0, -9.5], size: 5, colour: '#fff', width: 38 });
    words(pen, name, { at: [0, 3.5], size: 11, colour: INK, width: 36, font: 'Comic Sans MS, Chalkboard SE, cursive' });
  });

  function jumpsuit(pen) {
    pen.line('zip', [[0, -120], [1, -80], [0, -36]], { width: 3, colour: '#0f1830' });
    dot(pen, [-17, -74], 12, '#fff');
    dot(pen, [-17, -74], 10, '#1f4bb8');
    words(pen, 'KT', { at: [-17, -73], size: 9, colour: '#fff' });
    patch(pen, box(5, -82, 27, 15), { colour: '#1d2a48' });
    words(pen, 'RBM', { at: [18.5, -74], size: 9, colour: '#ff4148' });
    pen.line('chain', [[-24, -122], [0, -101], [24, -122]], { width: 4, colour: '#e7c34a' });
  }

  const hoodie = ({ pocket, strings }) => pen => {
    pen.shape('pocket', [[-27, -78], [27, -78], [37, -50], [-37, -50]], { colour: pocket, line: 3.5, jagged: true });
    SIDES.forEach(side => pen.line(`string${side}`, [[side * 9, -114], [side * 11, -100], [side * 10, -88]], { width: 4, colour: strings }));
  };

  function knitTee(pen) {
    [-92, -78, -64, -50].forEach(y => pen.line(`knit${y}`, [[-60, y], [0, y + 3], [60, y]], { width: 2, colour: '#c5c5bd' }));
  }

  function fadedTee(pen) {
    patch(pen, box(-32, -92, 52, 36), { colour: '#5d625b' });
    pen.line('mountain', [[-28, -62], [-16, -82], [-8, -70], [2, -84], [16, -62]], { width: 3, colour: '#b5b9ae' });
  }

  const suit = ({ shirt, tie, stripe }) => pen => {
    patch(pen, [[-20, -138], [20, -138], [0, -66]], { colour: shirt });
    patch(pen, [[-6, -122], [6, -122], [9, -82], [0, -70], [-9, -82]], { colour: tie });
    if (stripe) [-112, -100, -88].forEach(y => pen.line(`stripe${y}`, [[-6, y + 5], [7, y - 3]], { width: 3, colour: stripe }));
    SIDES.forEach(side => pen.line(`lapel${side}`, [[side * 20, -134], [side * 29, -104], [side * 3, -64]], { width: 4 }));
    dot(pen, [5, -54], 3, INK);
  };

  function leatherJacket(pen) {
    patch(pen, [[-18, -140], [20, -140], [17, -30], [-13, -30]], { colour: '#f1ede2' });
    [-9, -1, 7, 15].forEach(x => pen.line(`pin${x}`, [[x, -138], [x - 1, -34]], { width: 2 }));
    SIDES.forEach(side => {
      pen.line(`zip${side}`, [[side * 19, -112], [side * 16, -38]], { width: 3, colour: '#c9ccd2' });
      pen.line(`shine${side}`, [[side * 40, -112], [side * 45, -90]], { width: 5, colour: '#a87a61' });
    });
    patch(pen, box(27, -78, 24, 18), { colour: '#4a2a1d' });
  }

  // A black and white paint splash across a red shirt.
  function splashShirt(pen) {
    const splash = [[-70, -84], [-46, -96], [-40, -84], [-24, -112], [-16, -90], [2, -104], [8, -88], [30, -116], [32, -90], [70, -98],
      [70, -74], [38, -70], [30, -48], [18, -70], [2, -56], [-10, -72], [-28, -44], [-34, -70], [-70, -64]];
    patch(pen, splash, { colour: '#17131a' });
    patch(pen, splash.map(([x, y]) => [x * .8, -80 + (y + 80) * .4]), { colour: '#e9e6ea', line: 0 });
    SIDES.forEach(side => pen.line(`collar${side}`, [[side * 26, -134], [side * 14, -112], [0, -122]], { width: 6 }));
  }

  // Hans Kim's "come and toke it" shirt.
  function tokeTee(pen) {
    words(pen, '★', { at: [0, -101], size: 17, colour: INK });
    patch(pen, [[-30, -88], [22, -92], [28, -84], [24, -76], [-30, -79]], { colour: INK });
    dot(pen, [31, -84], 4, INK);
    words(pen, 'COME AND', { at: [0, -67], size: 10, colour: INK, width: 60 });
    words(pen, 'TOKE IT', { at: [0, -56], size: 10, colour: INK, width: 60 });
  }

  // JD McCann's book, open in his hand.
  function poetryBook(pen, [x, y]) {
    pen.placed({ at: [x, y - 8], turn: -.12 }, () => {
      SIDES.forEach(side => patch(pen, [[0, -16], [side * 27, -22], [side * 27, 12], [0, 18]], { colour: side < 0 ? '#7a1f2b' : '#932735' }));
      words(pen, 'POEMS', { at: [13, -4], size: 8, colour: '#f0d27a', width: 21 });
    });
  }

  function beerCan(pen, [x, y]) {
    pen.placed({ at: [x, y - 14], turn: -.1 }, () => {
      patch(pen, box(-12, -22, 24, 40), { colour: '#1d5fc4', shade: '#123c80' });
      patch(pen, box(-10, -26, 20, 5), { colour: '#d9dde2' });
      words(pen, 'BUD', { at: [0, -8], size: 9, colour: '#fff', width: 20 });
      words(pen, 'LIGHT', { at: [0, 3], size: 8, colour: '#fff', width: 20 });
    });
  }

  // Tony's bucket of names, hanging from his fist.
  function nameBucket(pen, [x, y]) {
    pen.placed({ at: [x, y + 8] }, () => {
      pen.line('handle', [[-21, 20], [-14, 4], [0, -2], [14, 4], [21, 20]], { width: 4 });
      [[-9, -.3], [3, .1], [12, .35]].forEach(([left, turn], slip) => pen.placed({ at: [left, 18], turn }, () =>
        pen.shape(`slip${slip}`, box(-6, -9, 12, 18), { colour: '#f5f1e4', line: 2, jagged: true })));
      patch(pen, [[-24, 20], [24, 20], [18, 56], [-18, 56]], { colour: '#c4202b', shade: '#7f121a' });
      words(pen, 'KILL TONY', { at: [0, 37], size: 9, colour: '#fff', width: 36 });
    });
  }

  // D-Madness's shirt: black and white diamonds on gold.
  function diamondShirt(pen) {
    for (let row = 0; row < 5; row++) {
      for (let column = -4; column <= 4; column++) {
        const [x, y] = [column * 22 + (row % 2) * 11, -128 + row * 21];
        patch(pen, [[x, y - 10], [x + 9, y], [x, y + 10], [x - 9, y]], { colour: INK, line: 0 });
        patch(pen, [[x, y - 5], [x + 4.5, y], [x, y + 5], [x - 4.5, y]], { colour: (row + column) % 2 ? '#f3efe2' : '#e08a1e', line: 0 });
      }
    }
  }

  // A white cane with a red tip, from his fist down to the floor.
  function whiteCane(pen, [x, y]) {
    const tip = [x + 26, -4];
    pen.line('cane', [[x + 2, y + 2], tip], { width: 7, colour: '#f4f2ec' });
    pen.line('caneTip', [[tip[0] - 3, tip[1] - 22], tip], { width: 7, colour: '#d12a2a' });
  }

  function sequins(pen, { time }) {
    const colours = ['#c8c8d0', '#e02138', '#77777f'];
    for (let row = 0; row < 9; row++) {
      for (let column = -6; column <= 6; column++) {
        const sparkles = (row * 7 + column * 5 + Math.floor(time * 5)) % 17 === 0;
        dot(pen, [column * 11 + (row % 2) * 5, -132 + row * 12], sparkles ? 4.6 : 3, sparkles ? '#fff' : colours[(row + column + 12) % 3]);
      }
    }
  }

  // Heidi's green dress, with gold leaves.
  function leafyDress(pen) {
    for (let row = 0; row < 8; row++) {
      for (let column = -4; column <= 4; column++) {
        const at = [column * 15 + (row % 2) * 7, -130 + row * 13];
        pen.placed({ at, turn: (row * 5 + column * 3) % 7 }, () =>
          patch(pen, [[-6, 0], [0, -3], [6, 0], [0, 3]], { colour: (row + column) % 3 ? '#b59a45' : '#3f9b86', line: 0 }));
      }
    }
  }

  return { psychedelic, nameBadge, jumpsuit, hoodie, knitTee, fadedTee, suit, leatherJacket, splashShirt, tokeTee, poetryBook, beerCan, nameBucket, sequins, leafyDress, diamondShirt, whiteCane, words };
})();
