// =====================================================================
// ROOMS / CAMERAS
// All positions are % of the camera view (1600x900):
//   spots      where monsters stand: x = centre, y = feet (from top), h = height
//              Use a monster id for a custom spot, else 'default', where x is a list:
//              whoever walks in takes the first free place. Keep them about 13 apart,
//              and left of 80 (the camera map covers the rest).
//   itemSpots  where items can spawn (x centre, y bottom)
//   hotspots   clickable areas: x,y = top-left, w,h = size. Clicking emits the
//              input "<room>:<id>" (toggles emit "<room>:<id>:on" / ":off"),
//              which the event system (events.js) can listen for.
//   overlays   extra art drawn when a toggle is on (when: "<room>:<id>")
//   boothDoor  the picture to show instead while that booth door is shut
//   map        position of the camera button on the CCTV map panel (px)
// =====================================================================
window.KTConfig = window.KTConfig || {};

KTConfig.rooms = {
  stage: {
    label: 'Main Stage', cam: '1A', art: 'room_stage',
    map: { x: 104, y: 26 },
    spots: {
      default: { x: [46, 36.5], y: 84, h: 39 },
      pat:     { x: 8, y: 86, h: 40 },
      frankie: { x: 17.5, y: 85, h: 39 },
      dedrick: { x: 27, y: 84, h: 39 },
      william: { x: 75, y: 92, h: 42 },
      dmadness: { x: 63, y: 79, h: 33 }   // back with the band
    },
    hotspots: [
      { id: 'spotlight', x: 52.5, y: 0, w: 7, h: 13, toggle: true, title: 'Spotlight' },
      { id: 'mic',       x: 54.3, y: 52, w: 4.2, h: 27, title: 'Mic stand' },
      { id: 'drums',     x: 39.5, y: 52, w: 13.5, h: 20, title: 'Drum kit' }
    ],
    overlays: [ { art: 'stage_spotlight', when: 'stage:spotlight' } ],
    itemSpots: [ { x: 66, y: 80 }, { x: 26, y: 90 }, { x: 46, y: 79 } ]
  },
  bar: {
    label: 'Bar', cam: '1B', art: 'room_bar',
    map: { x: 10, y: 66 },
    spots: { default: { x: [41.5, 27, 56], y: 98, h: 56 } },
    itemSpots: [ { x: 28, y: 65 }, { x: 77, y: 65 }, { x: 14, y: 65 } ]
  },
  backstage: {
    label: 'Backstage', cam: '1C', art: 'room_backstage',
    map: { x: 198, y: 66 },
    spots: { default: { x: [45, 60, 30, 74], y: 94, h: 54 } },
    itemSpots: [ { x: 33, y: 88 }, { x: 73.5, y: 58 }, { x: 50, y: 90 } ]
  },
  hallway: {
    label: 'Hallway', cam: '2A', art: 'room_hallway',
    map: { x: 10, y: 106 },
    spots: { default: { x: [48.5, 61, 36, 74], y: 86, h: 46 }, rogan: { x: 73, y: 86, h: 46 } },
    itemSpots: [ { x: 30, y: 93 }, { x: 68, y: 82 } ]
  },
  greenroom: {
    label: 'Green Room', cam: '2B', art: 'room_greenroom',
    map: { x: 104, y: 106 },
    spots: { default: { x: [62], y: 96, h: 58 }, rogan: { x: 32, y: 84, h: 50 } }, // he stands on the snake table
    hotspots: [ { id: 'tv', x: 59.5, y: 34, w: 26, h: 15, title: 'TV' } ],
    itemSpots: [ { x: 37, y: 85 }, { x: 24, y: 70 }, { x: 55, y: 78 } ]
  },
  fridge: {
    label: 'Beer Fridge', cam: '2C', art: 'room_fridge',
    map: { x: 104, y: 146 },
    spots: { default: { x: [18], y: 100, h: 92 } },
    hotspots: [ { id: 'note', x: 59.2, y: 68, w: 6.6, h: 8.4, sound: 'switch' } ],
    itemSpots: [ { x: 30, y: 91 } ]
  },
  toilets: {
    label: 'Toilets', cam: '3', art: 'room_toilets', flicker: true,
    map: { x: 198, y: 106 },
    spots: { default: { x: [68], y: 95, h: 56 }, dmadness: { x: 44, y: 95, h: 56 } },   // he washes his hands
    hotspots: [ { id: 'hole', x: 82.4, y: 49.5, w: 3.4, h: 7, sound: 'switch' } ],
    itemSpots: [ { x: 26, y: 88 }, { x: 55, y: 52 }, { x: 58, y: 92 } ]
  },
  stairs: {
    label: 'Stairs', cam: '4A', art: 'room_stairs',
    map: { x: 198, y: 146 },
    spots: { default: { x: [43, 57, 29, 71], y: 83, h: 52 }, rogan: { x: 71, y: 83, h: 52 } },
    hotspots: [ { id: 'poster', x: 42.5, y: 19, w: 15, h: 26, title: 'Poster' } ],
    itemSpots: [ { x: 38, y: 78 }, { x: 64, y: 88 } ]
  },
  leftdoor: {
    label: 'Left Door', cam: '5L', art: 'room_leftdoor', boothDoor: { side: 'left', shutArt: 'room_leftdoor_shut' },
    map: { x: 10, y: 186 },
    spots: { default: { x: [62, 76, 11.5, 26], y: 93, h: 52 }, pat: { x: 46, y: 93, h: 52 }, rogan: { x: 26, y: 93, h: 52 } },
    itemSpots: [ { x: 30, y: 88 } ]
  },
  rightdoor: {
    label: 'Right Door', cam: '5R', art: 'room_rightdoor', boothDoor: { side: 'right', shutArt: 'room_rightdoor_shut' },
    map: { x: 198, y: 186 },
    spots: { default: { x: [39, 25.5, 12, 71], y: 93, h: 52 }, pat: { x: 55, y: 93, h: 52 }, rogan: { x: 71, y: 93, h: 52 } },
    itemSpots: [ { x: 60, y: 82 } ]
  }
};

// The booth ("YOU") box on the camera map.
KTConfig.mapYou = { x: 104, y: 226, label: 'SOUND BOOTH' };
