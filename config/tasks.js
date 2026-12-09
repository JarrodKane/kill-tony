// =====================================================================
// TASKS: little jobs that earn you things to throw at monsters.
// They're on the TO-DO note on the desk (click a line to jump to it).
//
//   cleanStage  CAM 1A. Click every bit of mess on the stage  -> small joke book
//   cutter      PC app "KT Cutter". Repeat the edit pattern     -> golden ticket first, then big joke books
//   (the r/killtony roast of Frankie is in config/desk.js)
//
// Throwing: click an item in the bar at the top (or press 1-4) and Redban
// throws it at whoever is closest to getting in. No aiming.
// =====================================================================
window.KTConfig = window.KTConfig || {};

KTConfig.tasks = {
  // Joke books are heavy. While you're carrying this many, the jobs that pay
  // books wait until you throw one. (The golden ticket doesn't count.)
  maxBooks: 2,
  books: ['smallBook', 'bigBook'],
  fullLine: 'Your hands are full of joke books. Throw one first.',

  cleanStage: {
    enabled: true,
    label: 'Clean the stage',
    where: 'CAM 1A',
    reward: 'smallBook',
    cooldown: 60,          // seconds after the first clean before the next mess appears
    cooldownGrow: 20,      // ...and this much longer after every clean (60, 80, 100...)
    firstAt: 0,            // seconds into the night the first mess is there
    count: 5,              // bits of mess per clean
    // Where mess can land (% of the camera view: x = centre, y = bottom, h = height).
    spots: [
      // all on the stage floor, clear of the mic stand, bucket, panel table and the HUD
      { x: 35, y: 85, h: 7 }, { x: 47, y: 87, h: 7 }, { x: 59, y: 86, h: 7 },
      { x: 40, y: 79, h: 5.5 }, { x: 52, y: 80, h: 5.5 }, { x: 64, y: 81, h: 6 },
      { x: 44, y: 83, h: 6 }, { x: 30, y: 80, h: 5.5 }
    ],
    mess: [
      { art: 'mess_spill', name: 'beer spill',      line: 'Somebody\'s Michelob Ultra. Mopped.' },
      { art: 'mess_can',   name: 'crushed can',     line: 'One less can. Tony\'s counting.' },
      { art: 'mess_paper', name: 'crumpled set list', line: '"Opener: my dad. Closer: also my dad." Binned.' },
      { art: 'mess_hair',  name: 'clump of hair',   line: 'It\'s Pat\'s. He won\'t be needing it. He doesn\'t have the room.' },
      { art: 'mess_paper', name: 'bucket slip',     line: 'A bucket slip with no name. Just "I\'m back."' },
      { art: 'mess_can',   name: 'energy drink',    line: 'Booth fuel. Wasted on the stage.' }
    ],
    doneLine: 'Stage is spotless. You found a joke book under the stool!'
  },

  cutter: {
    enabled: true,
    label: 'Edit a Kill Tony clip',
    where: 'PC',
    // First edit each night gives rewards[0], the next rewards[1]... then fallbackReward.
    rewards: ['goldenTicket'],
    fallbackReward: 'bigBook',
    cooldown: 75,           // seconds before the second edit
    cooldownGrow: 25,       // ...and this much longer after every edit (75, 100, 125...)
    rounds: [4, 5],         // pattern length per round
    showSeconds: 0.55,      // how long each pad lights up when shown
    // The pads. `sound` plays when it lights or you click it.
    pads: [
      { id: 'bell',   label: 'BELL',   color: '#ffd23a', sound: 'edit_bell' },
      { id: 'laugh',  label: 'LAUGH',  color: '#3ad1ff', sound: 'edit_laugh' },
      { id: 'band',   label: 'BAND',   color: '#ff4fa0', sound: 'edit_band' },
      { id: 'bucket', label: 'BUCKET', color: '#7dff6a', sound: 'edit_bucket' }
    ],
    wrongLines: [
      'Bad cut. You left in 40 seconds of Redban breathing.',
      'You cut the punchline. Tony is typing...',
      'That edit has the band playing over the joke.'
    ],
    doneLine: 'Clip exported! Front page of r/killtony.'
  },

  // Said out loud when you throw something (one picked at random).
  throwJokes: {
    smallBook: [
      '"What\'s the deal with airline food?" *hits him in the face*',
      '"My wife is so fat..." *book bonk*',
      '"So I\'m from Florida..." *thwack*',
      '"Knock knock!" *it\'s the book. The book is knocking.*'
    ],
    bigBook: [
      'The complete works of a guy who did 600 open mics. Heavy.',
      '"Chapter one: crowd work." *BOOM*',
      'It\'s a hardcover. Of puns. Nobody survives that.'
    ],
    goldenTicket: [
      'GOLDEN TICKET! "You\'re on the next show... somewhere else."',
      'He\'s regular now. Regulars don\'t hang around the booth.'
    ]
  },

  // Said when an item is thrown and there's no one at a door.
  nobodyLine: 'Nobody at the doors. Saving it.'
};
