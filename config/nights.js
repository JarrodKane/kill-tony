// =====================================================================
// NIGHTS: difficulty per night.
//  - monsters: which monsters are in the night, from what hour (0 = 12am,
//    1 = 1am ...), and their aggression (0-20, FNAF style: chance out of 20
//    that they act on each move tick). Any value here overrides monsters.js.
//  - items: what spawns on the cameras and how often.
//  - hourLines: what the hour banner says under that hour.
//  - bandButton: true puts the BAND button on the mixer (config/desk.js).
//  - bucket: Tony (`host`) pulls `perHour` names each hour. Only they come for you (js/bucket.js).
//  - doorGap: at least this many seconds between arrivals, and before an emptied
//    doorway fills again. One person per door.
//  - fiona: true brings Fiona Cauley, who guards your left door (config/fiona.js).
//  - shane: true puts Shane Gillis at the bar (config/shane.js).
//  - star: whose face is on the night's card and the 12 AM screen.
//  - visitors: friends who drop by to say something (config/visitors.js).
//  - events: per-night overrides for events.js. Set an id to false to
//    disable it that night, or give an object to merge into its config.
// =====================================================================
window.KTConfig = window.KTConfig || {};

KTConfig.nights = [
  {
    id: 1,
    name: 'Night 1',
    star: 'pat',
    tagline: 'Open mic night. Survive till 6.',
    playable: true,
    powerDrainMult: 1.0,
    startingCaps: 1,
    graceSeconds: 20,   // nobody moves for the first 20s: time to look around
    attackDelayMult: 1.8, // monsters wait this much longer at an open door before attacking
    doorGap: 4,
    busyBonus: 2,         // extra seconds if you were on the cameras or PC when they arrived
    monsters: {
      pat:     { activeFrom: 0, aggression: 6 },
      dedrick: { activeFrom: 0, aggression: 6 },
      frankie: { activeFrom: 2, aggression: 8 },
      william: { activeFrom: 4, aggression: 10 }
    },
    hourLines: { 1: 'Nobody has laughed yet.', 2: 'Frankie found a new hat.', 3: 'Who moved the bucket?', 4: 'William is awake.' },
    // Throwables now come from the TO-DO tasks (config/tasks.js).
    // The cameras only turn up the odd spare cap.
    items: {
      startOnCameras: 1,
      spawnEvery: [60, 90],
      maxOnCameras: 1,
      weights: { cap: 1 },
      maxPerNight: {}
    },
    events: {}
  },
  {
    id: 2,
    name: 'Night 2',
    star: 'donnell',
    tagline: 'Donnell wants to talk.',
    playable: true,
    bandButton: true,
    fiona: true,
    visitors: ['jd', 'hans'],
    powerDrainMult: 1.2,
    startingCaps: 1,
    graceSeconds: 15,
    attackDelayMult: 1.5,
    busyBonus: 2,
    doorGap: 4,
    monsters: {
      // Pat gets out of the stairwell and wanders the whole venue.
      pat: {
        activeFrom: 0, aggression: 8,
        roam: ['hallway', 'stairs', 'bar', 'backstage'],
        roamSide: { bar: 'left', backstage: 'right' }
      },
      dedrick: { activeFrom: 0, aggression: 8, approachTime: 14 },
      frankie: { activeFrom: 1, aggression: 10 },
      donnell: { activeFrom: 1, aggression: 12 },
      william: { activeFrom: 3, aggression: 11 }
    },
    hourLines: { 1: 'Donnell Rawlings is in the building.', 2: 'Donnell heard what you said.', 3: 'William wants his walk-on music.', 4: 'Donnell is fine. He said he\'s fine.' },
    items: {
      startOnCameras: 1, spawnEvery: [50, 75], maxOnCameras: 1,
      weights: { cap: 1 },
      maxPerNight: {}
    },
    events: {}
  },
  {
    id: 3,
    name: 'Night 3',
    star: 'rogan',
    tagline: 'Joe brought his werewolf.',
    ending: 'poetry',
    playable: true,
    bandButton: true,
    fiona: true,
    visitors: ['jd', 'hans', 'ari'],
    powerDrainMult: 1.25,
    startingCaps: 1,
    graceSeconds: 15,
    attackDelayMult: 1.4,
    busyBonus: 2,
    doorGap: 4,
    monsters: {
      rogan: { activeFrom: 0 },
      pat: {
        activeFrom: 0, aggression: 9,
        roam: ['hallway', 'stairs', 'bar', 'backstage'],
        roamSide: { bar: 'left', backstage: 'right' }
      },
      dedrick: { activeFrom: 0, aggression: 9, approachTime: 14 },
      frankie: { activeFrom: 1, aggression: 11 },
      william: { activeFrom: 3, aggression: 12 }
    },
    hourLines: { 1: 'The wolf ate the snack table.', 2: 'Joe is on chimps now.', 3: 'William heard there\'s a werewolf. He wants one.', 4: 'Somebody gave the wolf a microphone.' },
    items: {
      startOnCameras: 1, spawnEvery: [45, 70], maxOnCameras: 1,
      weights: { cap: 1 },
      maxPerNight: {}
    },
    events: {}
  },
  {
    id: 4,
    name: 'Night 4',
    star: 'tony',
    tagline: 'Tony is hosting. Everybody gets a minute.',
    playable: true,
    bandButton: true,
    fiona: true,
    visitors: ['jd', 'hans', 'ari'],
    powerDrainMult: 1.4,
    startingCaps: 1,
    graceSeconds: 15,
    attackDelayMult: 1.35,
    busyBonus: 2,
    doorGap: 4,
    bucket: { host: 'tony', perHour: [1, 1, 2, 2, 2, 2] },
    hourLines: { 1: 'Tony reaches into the bucket...', 2: 'Next up...', 3: 'Keep it moving...', 4: 'Back to the bucket...', 5: 'Your final bucket pulls of the night!' },
    // Everyone moves faster here than on other nights: they only get a minute.
    monsters: {
      tony: { aggression: 14 },
      rogan: { patienceSeconds: 26 },
      pat: {
        aggression: 9, idleGain: 0.035,
        roam: ['hallway', 'stairs', 'bar', 'backstage'],
        roamSide: { bar: 'left', backstage: 'right' }
      },
      dedrick: { aggression: 20, firstRest: [4, 12], restAfterBlocked: [8, 14], approachTime: 14 },
      frankie: { aggression: 18, returnTimer: 10 },
      william: { aggression: 18, moveEvery: [6, 8] }
    },
    items: {
      startOnCameras: 1, spawnEvery: [45, 70], maxOnCameras: 1,
      weights: { cap: 1 },
      maxPerNight: {}
    },
    events: {}
  },
  {
    id: 5,
    name: 'Night 5',
    star: 'shane',
    tagline: 'Shane wants you to come drink.',
    ending: 'curtainCall',
    playable: true,
    bandButton: true,
    fiona: true,
    shane: true,
    visitors: ['jd', 'hans', 'ari'],
    powerDrainMult: 1.35,
    startingCaps: 1,
    graceSeconds: 15,
    attackDelayMult: 1.3,
    busyBonus: 2,
    doorGap: 4,
    monsters: {
      pat: {
        activeFrom: 0, aggression: 9,
        roam: ['hallway', 'stairs', 'bar', 'backstage'],
        roamSide: { bar: 'left', backstage: 'right' }
      },
      dedrick: { activeFrom: 0, aggression: 10, approachTime: 14 },
      frankie: { activeFrom: 0, aggression: 12 },
      william: { activeFrom: 2, aggression: 12 }
    },
    hourLines: { 1: 'Shane is at the bar. He\'s on his tenth.', 2: 'William is here. Shane\'s buying him root beers.', 3: 'Shane is telling the wall a story.', 4: 'The bar is out of root beer. Uh oh.', 5: 'Last hour of the last night.' },
    items: {
      startOnCameras: 1, spawnEvery: [45, 70], maxOnCameras: 1,
      weights: { cap: 1 },
      maxPerNight: {}
    },
    events: {}
  },
  // The encore, for anyone who beats Night 5: the whole cast at once.
  {
    id: 6,
    name: 'Night 6',
    star: 'william',
    tagline: 'The encore. Everybody. Everything. Good luck.',
    ending: 'curtainCall',
    playable: true,
    bandButton: true,
    fiona: true,
    shane: true,
    visitors: ['jd', 'hans', 'ari'],
    powerDrainMult: 1.7,
    startingCaps: 2,
    graceSeconds: 15,
    attackDelayMult: 1.15,
    busyBonus: 2,
    doorGap: 4,
    bucket: { host: 'tony', perHour: [2, 3, 3, 3, 3, 3] },
    hourLines: { 1: 'This isn\'t even a real night.', 2: 'The bucket is pulling itself.', 3: 'You have always been in the booth.', 4: 'The wolf is hosting now.', 5: 'One more hour. Probably.' },
    monsters: {
      tony: { aggression: 14 },
      rogan: { patienceSeconds: 22 },
      donnell: { aggression: 18, moveEvery: [5, 7] },
      pat: {
        aggression: 9, idleGain: 0.035,
        roam: ['hallway', 'stairs', 'bar', 'backstage'],
        roamSide: { bar: 'left', backstage: 'right' }
      },
      dedrick: { aggression: 20, firstRest: [4, 12], restAfterBlocked: [8, 14], approachTime: 14 },
      frankie: { aggression: 18, returnTimer: 8 },
      william: { aggression: 18, moveEvery: [5, 7] }
    },
    items: {
      startOnCameras: 1, spawnEvery: [45, 70], maxOnCameras: 1,
      weights: { cap: 1 },
      maxPerNight: {}
    },
    events: {}
  }
];
