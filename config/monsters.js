// =====================================================================
// MONSTERS: base tuning. Each monster's behaviour lives in
// js/monsters/<module>.js. Night configs can override any value here.
//
// Shared keys:
//   name, module (which js/monsters file drives it), art (key in art.js)
//   aggression (0-20) and activeFrom (hour) normally come from nights.js
//   attackDelay  seconds at an OPEN door before they get you ([min,max] = random)
//   blockSeconds seconds the door must stay CLOSED to send them away
//   killLine     text on the game-over screen
//
// Room ids are the keys in rooms.js.
// =====================================================================
window.KTConfig = window.KTConfig || {};

KTConfig.monsters = {
  // Skitzy. Teleports between the hallway and the stairs, glitches the feed,
  // and gets closer the longer you watch him.
  pat: {
    name: "Pat O'Neill",
    module: 'pat',
    art: 'pat',
    skinwalkerArt: 'pat_skinwalker', // shown on the door cams, in your doorway and in the jumpscare
    extraArt: ['pat_skinwalker'],
    roam: ['hallway', 'stairs'],
    roamSide: { hallway: 'left', stairs: 'right' },
    doorCams: { left: 'leftdoor', right: 'rightdoor' },
    teleportEvery: [5, 10],     // seconds between teleports (stops once he commits to a door)
    watchGain: 0.085,           // closeness gained per second you WATCH him (1.0 = at your door)
    idleGain: 0.012,            // closeness gained per second NOT watched (scaled by aggression/10)
    doorCamAt: 0.6,             // at this closeness he moves onto the door camera and stops teleporting
    attackDelay: [3.5, 5],
    blockSeconds: 4,
    resetCloseness: 0.15,       // closeness after being blocked
    glitchBase: 0.25,           // feed glitch while watching him...
    glitchPerCloseness: 0.6,    // ...plus this times closeness
    teleportGlitchSeconds: 0.6,
    scaleWithCloseness: 0.35,   // sprite grows by up to 35% as he gets closer
    // Lines can be a single string or a list (one is picked at random).
    arriveLine: [
      '*giggling right outside the door*',
      '"Redban... I can see my forehead in your monitor."',
      '*a forehead glints in the dark*',
      '"Hey man. Is that a hairline joke on your TO-DO list?"'
    ],
    blockedLine: [
      '*the giggling fades away*',
      '"I\'ll be back. My hairline won\'t."',
      '*the forehead retreats. The tuft stays a second longer.*'
    ],
    killLine: 'He was so close. His hairline never was.'
  },

  // Always comes back. Each time he's blocked his return timer shrinks and he
  // changes his look (disguises cycle).
  frankie: {
    name: 'Frankie Magoo',
    module: 'frankie',
    art: 'frankie_1',
    disguises: ['frankie_1', 'frankie_2', 'frankie_3'],
    paths: {
      left:  ['stage', 'bar', 'hallway', 'leftdoor'],
      right: ['stage', 'backstage', 'stairs', 'rightdoor']
    },
    moveEvery: [6, 9],
    attackDelay: [4, 6],
    blockSeconds: 3,
    returnTimer: 35,           // seconds he waits on stage after the FIRST block
    returnTimerFactor: 0.7,    // ...multiplied by this after every block
    returnTimerMin: 8,
    blockedLines: [
      '"I\'ll be back. You won\'t even recognise me."',
      '"New look. Same Frankie."',
      '"You can\'t keep me out forever, Redban."',
      '"Brb. Buying a new hat."',
      '"It\'s not Frankie. It\'s, uh... Franklin. Magoo-ington."'
    ],
    killLine: 'You didn\'t recognise him. Nobody ever does.'
  },

  // Mostly audio. A gargle plays from the side he's approaching; shut that door.
  dedrick: {
    name: 'Dedrick Flynn',
    module: 'dedrick',
    art: 'dedrick',
    home: 'toilets',
    firstRest: [15, 30],
    retryEvery: [6, 10],        // if the aggression roll fails, try again after this
    approachTime: 16,           // seconds from first gargle to arriving at the door
    gargleEvery: [5, 3],        // gap between gargles, from start of approach to end
    gargleVolume: [0.25, 1.0],
    gargleUnderVoices: 0.4,     // how loud he is while someone else is talking
    gargleText: '*gargle*',
    doorCams: { left: 'leftdoor', right: 'rightdoor' },
    doorCamVisibleLast: 0.15,   // visible on the door camera for the last 15% of his approach
    attackDelay: [2.2, 2.8],
    blockSeconds: 1.5,
    restAfterBlocked: [25, 40],
    blockedLine: [
      '*gargling... fading away*',
      '*gargle* (that was a "goodbye")',
      '*he swallows. Respectfully.*'
    ],
    killLine: 'You heard him coming. You just didn\'t listen.'
  },

  // Too sensitive. Wants your attention: the one monster you DON'T shut the door on.
  donnell: {
    name: 'Donnell Rawlings',
    module: 'donnell',
    art: 'donnell',
    angryArt: 'donnell_angry',
    extraArt: ['donnell_angry'],
    paths: {
      left:  ['stage', 'greenroom', 'hallway', 'leftdoor'],
      right: ['stage', 'greenroom', 'stairs', 'rightdoor']
    },
    moveEvery: [6, 9],
    attackDelay: 5,            // his patience: seconds you can ignore him
    pleasedSeconds: 4,         // seconds of attention before he leaves happy
    finishSeconds: 2,          // extra seconds he gets to finish his sentence
    complainEvery: 2.5,
    returnAfter: [25, 40],     // seconds before he sets off again
    arriveLine: [
      '"Redban! Lemme talk to you for a second."',
      '"You busy? You don\'t look busy."',
      '"I got notes. About the booth. About you."'
    ],
    ignoredLines: [
      '"Oh, so you just gonna ignore me?"',
      '"I TOLD y\'all I\'m sensitive!"',
      '"I\'m about to crash out, Redban!"',
      '"Look at me when I\'m talking!"'
    ],
    happyLine: [
      '"See? That\'s all I wanted. Good talk."',
      '"You a good listener, Redban. Terrible sound guy."',
      '"I feel seen. I\'ma go bother Tony."'
    ],
    killLine: 'He told you he was sensitive. He told you he\'d crash out.'
  },

  // Your boss. Wants to see you working: cameras up (or KT Cutter), door open.
  tony: {
    name: 'Tony Hinchcliffe',
    module: 'tony',
    art: 'tony',
    angryArt: 'tony_angry',
    extraArt: ['tony_angry'],
    paths: {
      left:  ['stage', 'bar', 'hallway', 'leftdoor'],
      right: ['stage', 'backstage', 'stairs', 'rightdoor']
    },
    moveEvery: [6, 9],
    attackDelay: 5,            // his patience: seconds you can slack off in front of him
    redditAnger: 2,            // his patience runs out this much faster if you're on r/killtony
    pleasedSeconds: 4,         // seconds of looking busy before he leaves happy
    finishSeconds: 1.5,        // extra seconds he gets to finish his sentence
    complainEvery: 2.5,
    returnAfter: [30, 45],     // seconds before he checks on you again
    arriveLine: [
      '"Redban? You working in there?"',
      '"Just checking on the stream, buddy."',
      '"What exactly do I pay you for?"'
    ],
    ignoredLines: [
      '"Why are you looking at ME? Look at the CAMERAS!"',
      '"Un-believable. He\'s just sitting there."',
      '"I could replace you with an iPad, Redban."',
      '"Are you ON BREAK?"'
    ],
    redditLines: [
      '"Is that REDDIT? Are you on REDDIT?!"',
      '"You\'re one of THEM?!"'
    ],
    happyLine: [
      '"Look at that. He\'s actually working."',
      '"Okie-dokie. Keep it up, buddy."',
      '"Wow. Fourteen years in and he found the cameras."'
    ],
    tellOffLines: {
      anyone: [
        'TONY: "Whoa, whoa. Did I pull your name? Back to the stage."',
        'TONY: "Not now, buddy. I\'m yelling at Redban."'
      ],
      william: ['TONY: "William, I love you. Go scream somewhere else."'],
      rogan: ['TONY: "Hey Joe! Great wolf, Joe! Love the wolf! ...Please don\'t kick me out of your club."']
    },
    killLine: 'He pulled a name out of the bucket. It was yours. You\'re fired.'
  },

  // Needs an audience. Watch his podcast (green room camera) or he gets on
  // the werewolf and charges a door.
  rogan: {
    name: 'Joe Rogan',
    module: 'rogan',
    art: 'rogan',
    rageArt: 'rogan_rage',
    extraArt: ['rogan_rage'],
    home: 'greenroom',
    patienceSeconds: 50,       // seconds without a viewer before he charges
    warnAt: 0.65,              // how angry (0-1) he is when he starts complaining
    calmSeconds: 3,            // seconds of watching to calm him down from furious
    angerGrowth: 0.45,         // how much bigger he gets on camera when furious
    chargeSeconds: 6,          // from the howl to your door
    chargeRooms: { left: ['hallway', 'leftdoor'], right: ['stairs', 'rightdoor'] },
    attackDelay: 2.5,
    blockSeconds: 1.2,
    ramPowerCost: 4,           // % stream power lost when he hits a shut door
    howlText: '*AWOOOOO* *galloping*',
    warnLines: [
      '"Jamie, is anybody even watching this?"',
      '"Jamie, pull up the numbers. ...That can\'t be right."',
      '"Nobody\'s in the green room chat. I\'m getting the fucking wolf."'
    ],
    calmLines: [
      '"And we\'re back. Have you ever tried DMT?"',
      '"One viewer! That\'s crazy, man. So anyway, chimps..."',
      '"It\'s entirely possible. Anyway, elk meat."'
    ],
    arriveLine: [
      '"IT\'S A WEREWOLF, REDBAN! LOOK AT THE SIZE OF HIM!"',
      '"HE\'D RIP YOUR FUCKING ARMS OFF!"',
      '"THREE HOURS! IT\'S ONLY THREE HOURS, REDBAN!"'
    ],
    blockedLine: [
      '"That\'s a strong door. Wow. Jamie, look up that door."',
      '"Good boy. Let\'s go get you some elk."',
      '*tiny footsteps, then very big ones, fading away*'
    ],
    killLine: 'Five foot seven of pure chest. The werewolf was just for the stairs.'
  },

  // Slow and unstoppable. Doors only delay him. Only the golden ticket or
  // Adam Ray gets rid of him.
  william: {
    name: 'William Montgomery',
    module: 'william',
    art: 'william',
    paths: {
      left:  ['stage', 'bar', 'hallway', 'leftdoor'],
      right: ['stage', 'backstage', 'stairs', 'rightdoor']
    },
    moveEvery: [8, 12],
    attackDelay: [3, 4],
    holdSeconds: 14,      // door must hold this long before he steps back
    holdShrink: 0.85,     // ...and it holds a bit less each time
    holdMin: 8,
    retreatSteps: 2,      // how far back he goes after a hold
    bangEvery: 2.2,
    extraDrain: 0.12,     // extra power drain per second while he bangs on a door
    dangerBonus: 0.05,    // Adam Ray picks him on ties
    immuneTo: ['stun'],   // joke-book stuns don't slow the Big Red Machine
    arriveLine: [
      '*heavy footsteps stop at the door*',
      '"REDBAN. OPEN. THE. BOOTH."',
      '"Play my walk-on music, Redban. PLAY IT."'
    ],
    blockedLine: [
      '*he steps back... for now*',
      '"This isn\'t over, sound boy."'
    ],
    killLine: 'The Big Red Machine does not stop. He just wanted his walk-on music.'
  }
};
