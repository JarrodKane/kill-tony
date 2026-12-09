// =====================================================================
// EVENTS & EASTER EGGS: one system, trigger + effect.
//
// Every event:  { id, name, trigger, effect, params, once?, maxPerNight?, preload? }
//
// TRIGGERS (trigger.type):
//   sequence  steps: [input ids in order], stepTimeout: seconds allowed between steps.
//             Inputs that aren't part of the sequence are ignored; a wrong
//             step resets it.
//   input     input: one input id (a single click)
//   repeat    input, count, within: the same input `count` times within `within` seconds
//   time      hour: fires once when the clock reaches this hour (0 = 12am, 3 = 3am)
//   random    fromHour, toHour, checkEvery (s), chance (0-1 per check),
//             guaranteeBy (hour, optional: force it by then if it hasn't happened)
//   signal    signal: a name sent by another effect (e.g. 'adamRay:begin')
//   Any trigger can also have ifActive: [event ids that must be running right now].
//
// INPUT IDS the game sends:
//   desk:lucia  desk:caprack  desk:monitor  desk:pc  desk:undercan  cam:<roomId> (when a camera is shown)
//   <room>:<hotspot>  (e.g. stage:mic)  /  <room>:<toggle>:on|off (e.g. stage:spotlight:on)
//   prop:<propId>  (clicking a prop spawned by spawnProp)
//
// EFFECTS (scripted, in js/eggs.js): adamRay, nicoleSong, duet, timmy, spawnProp, actions
//         (in js/heidi.js): heidi
//
// ACTIONS (used in params.actions / onSuccess / onFail / onClick lists):
//   { type:'toast', text }            { type:'sound', name, volume }
//   { type:'power', add }             { type:'modifier', key:'powerDrain', mult }
//   { type:'cap' }   (a spare cap for the rack)
//   { type:'camFuzz', room|'random', seconds }
//   { type:'achievement', id, title, clue (shown until it's found), text }
//   { type:'flashArt', art, seconds } { type:'hearts' }
//   { type:'bigLine', text, seconds } { type:'subtitle', text }
//   { type:'signal', name }           { type:'fire', id }   (fire another event)
// =====================================================================
window.KTConfig = window.KTConfig || {};

KTConfig.events = [
  // ---------------------------------------------------------------- Adam Ray
  {
    id: 'adamRay',
    name: 'Adam Ray (Dr. Phil)',
    once: true,
    trigger: { type: 'sequence', steps: ['desk:lucia', 'desk:caprack', 'cam:greenroom'], stepTimeout: 10 },
    effect: 'adamRay',
    params: {
      art: 'adam_ray',
      sound: 'adam_ray',
      line: '"Hey! YOU! In the booth! Come on down... you\'re on the SHOW!"',
      pointSeconds: 3.2,          // how long he points at you before storming off
      holdMonstersDuring: true,   // monsters pause during the cutscene
      dragLine: 'Adam Ray dragged {monster} off "to the show"! Gone for the night.',
      noTargetLine: 'Adam Ray looked around, shrugged, and went back to the show.'
    },
    preload: ['adam_ray']
  },

  // ---------------------------------------------------------------- Nicole Tran
  {
    id: 'nicole',
    name: 'Nicole Tran',
    once: true,
    trigger: { type: 'sequence', steps: ['stage:spotlight:on', 'stage:mic', 'stage:drums'], stepTimeout: 12 },
    effect: 'nicoleSong',
    params: {
      art: 'nicole',
      sound: 'nicole_song',
      freezeSeconds: 20,
      spot: { x: 56, y: 80, h: 37 },
      toast: '♪ Nicole Tran takes the stage! Everyone is drawn to the song. ♪',
      endToast: 'The song is over. Everyone starts moving again...'
    },
    preload: ['nicole']
  },

  // ---------------------------------------------------------------- Duet bonus
  {
    id: 'duet',
    name: 'Duet bonus',
    once: true,
    trigger: { type: 'signal', signal: 'adamRay:begin', ifActive: ['nicole'] },
    effect: 'duet',
    params: {
      sound: 'adam_nicole_duet',
      stopSounds: ['nicole_song'],
      freezeMultiplier: 2,
      adamSpot: { x: 65, y: 80, h: 39 },
      toast: 'DUET! Adam Ray joins Nicole on stage. Everyone stays frozen twice as long!',
      achievement: { id: 'duet', title: 'Duet of the Night', clue: 'Two secrets at the same time.', text: 'Adam Ray and Nicole Tran sang together.' }
    }
  },

  // ---------------------------------------------------------------- Timmy No Brakes
  {
    id: 'timmy',
    name: 'Timmy No Brakes',
    maxPerNight: 1,
    trigger: { type: 'random', fromHour: 1, toHour: 5, checkEvery: 12, chance: 0.25, guaranteeBy: 4.5, ifNotActive: ['heidi'] },
    effect: 'timmy',
    params: {
      room: 'fridge',
      art: 'timmy',
      spot: { x: 30, y: 101, h: 96 },
      windowSeconds: 6,            // time to click him once he appears
      hintOnCameraButton: true,    // fridge camera button flashes while he's there
      showTony: true,
      tonyArt: 'tony',
      tonySpot: { x: 62, y: 101, h: 90 },
      sound: 'tony_put_that_back',
      line: '"Buddy, what are you doing? You better return those cans! Okie-dokie? Un-believable!"',
      onSuccess: [
        { type: 'modifier', key: 'powerDrain', mult: 0.75 },
        { type: 'toast', text: 'BUFF: Stream power drains 25% slower for the rest of the night.' },
        { type: 'achievement', id: 'okiedokie', title: 'Okie-Dokie', clue: 'Somebody\'s stealing beer.', text: 'Caught Timmy No Brakes red-handed.' }
      ],
      onFail: [
        { type: 'camFuzz', room: 'random', seconds: 30 },
        { type: 'toast', text: 'Timmy got away with the beer. A camera has gone fuzzy for 30 seconds.' }
      ]
    },
    preload: ['timmy', 'tony']
  },

  // ---------------------------------------------------------------- Heidi Regina
  // Click the "PUT IT BACK!!" note on the beer fridge three times.
  {
    id: 'heidi',
    name: 'Heidi Regina',
    once: true,
    trigger: { type: 'repeat', input: 'fridge:note', count: 3, within: 5, ifNotActive: ['timmy'] },
    effect: 'heidi',
    params: {
      room: 'fridge',
      title: 'Heidi Regina',
      spot: { x: 23, y: 101, h: 82 },
      staySeconds: 4.5,       // how long she's out before she goes to find you
      hideSeconds: 0.7,       // matches the heidi-back animation in css/style.css
      walkSeconds: 3,         // from the fridge to your door
      calmSeconds: 5,         // how long she talks to Tony
      tonyStaysAway: 90,
      calmLine: 'Heidi gave Tony a beer. He won\'t check on you for a while.',
      actions: [
        { type: 'toast', text: 'Heidi was behind the fridge. She\'s bringing you a beer.' },
        { type: 'achievement', id: 'heidi', title: 'Beer Run', clue: 'Read the note on the fridge. Then knock.', text: 'Found Heidi behind the fridge.' }
      ]
    },
    preload: ['heidi']
  },

  // ---------------------------------------------------------------- Small easter eggs
  // 1) 3am: the stage bucket turns up in the toilets.
  {
    id: 'bucket3am',
    name: 'The bucket',
    once: true,
    trigger: { type: 'time', hour: 3 },
    effect: 'spawnProp',
    params: {
      propId: 'bucket', room: 'toilets', art: 'bucket', x: 36, y: 94, h: 13, lifetime: 120,
      onClick: [
        { type: 'sound', name: 'item_pickup' },
        { type: 'power', add: 5 },
        { type: 'toast', text: 'Who brought the bucket in here? Bucket returned. (+5% stream power)' }
      ]
    },
    preload: ['bucket']
  },

  // 2) Click the Lucia toy 7 times quickly.
  {
    id: 'luciaLove',
    name: 'I love Lucia',
    once: true,
    trigger: { type: 'repeat', input: 'desk:lucia', count: 7, within: 5 },
    effect: 'actions',
    params: {
      actions: [
        { type: 'hearts' },
        { type: 'power', add: 3 },
        { type: 'toast', text: 'Lucia loves you too. (+3% stream power)' },
        { type: 'achievement', id: 'lucia', title: 'Lucia Superfan', clue: 'Lucia likes attention.', text: 'Clicked the Lucia toy seven times.' }
      ]
    }
  },

  // 3) The poster at the bottom of the stairs.
  {
    id: 'posterScream',
    name: 'Stairwell poster',
    once: true,
    trigger: { type: 'input', input: 'stairs:poster' },
    effect: 'actions',
    params: {
      actions: [
        { type: 'flashArt', art: 'redban_poster', seconds: 1.1 },
        { type: 'sound', name: 'redban_scream' },
        { type: 'toast', text: '...was that poster looking at you?' }
      ]
    },
    preload: ['redban_poster']
  },

  // 4) Knock on the hole in the toilet stall three times.
  {
    id: 'holeKnock',
    name: 'Bucket pull',
    once: true,
    trigger: { type: 'repeat', input: 'toilets:hole', count: 3, within: 5 },
    effect: 'spawnProp',
    params: {
      propId: 'holeHand', room: 'toilets', art: 'hole_hand', x: 84.1, y: 62, h: 12, lifetime: 15,
      onClick: [
        { type: 'sound', name: 'edit_bell' },
        { type: 'power', add: 5 },
        { type: 'bigLine', text: 'The slip says "REDBAN, 60 SECONDS." You got pulled.', seconds: 3.5 },
        { type: 'achievement', id: 'bucketpull', title: 'Bucket Pull', clue: 'Knock, knock. Who\'s in the stall?', text: 'Took what came through the hole. (+5% stream power)' }
      ]
    },
    preload: ['hole_hand']
  },

  // 5) The can taped under the desk (you only see it while hiding).
  {
    id: 'underCan',
    name: 'Emergency can',
    once: true,
    trigger: { type: 'input', input: 'desk:undercan' },
    effect: 'actions',
    params: {
      actions: [
        { type: 'sound', name: 'item_pickup' },
        { type: 'power', add: 8 },
        { type: 'achievement', id: 'zap', title: 'Emergency Can', clue: 'Look up while you hide.', text: 'Found Redban\'s stash under the desk. (+8% stream power)' }
      ]
    },
    preload: ['zap_can', 'under_desk']
  },

  // Bonus: the green room TV.
  {
    id: 'tvChannel',
    name: 'Green room TV',
    once: true,
    trigger: { type: 'repeat', input: 'greenroom:tv', count: 3, within: 4 },
    effect: 'actions',
    params: {
      actions: [
        { type: 'camFuzz', room: 'greenroom', seconds: 3 },
        { type: 'bigLine', text: 'TV: "...and tonight\'s bucket pull is... YOU."', seconds: 3 }
      ]
    }
  }
];
