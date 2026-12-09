// =====================================================================
// ART MANIFEST: every image the game uses, by key.
// To swap in hand-drawn art, point a key at your file (PNG, SVG, WebP...).
// Keep the same proportions (see the viewBox in each SVG) and it drops in.
// =====================================================================
window.KTConfig = window.KTConfig || {};

KTConfig.art = {
  // Rooms (1600x900)
  office:          'assets/art/rooms/office.svg',
  room_stage:      'assets/art/rooms/stage.svg',
  stage_spotlight: 'assets/art/rooms/stage_spotlight.svg',
  room_greenroom:  'assets/art/rooms/greenroom.svg',
  room_fridge:     'assets/art/rooms/fridge.svg',
  room_stairs:     'assets/art/rooms/stairs.svg',
  room_toilets:    'assets/art/rooms/toilets.svg',
  room_hallway:    'assets/art/rooms/hallway.svg',
  room_bar:        'assets/art/rooms/bar.svg',
  room_backstage:  'assets/art/rooms/backstage.svg',
  hosier_lane:     'assets/art/rooms/hosier_lane.webp',   // owner's photo, for JD's ending
  room_leftdoor:   'assets/art/rooms/leftdoor.svg',
  room_rightdoor:  'assets/art/rooms/rightdoor.svg',
  room_leftdoor_shut:  'assets/art/rooms/leftdoor_shut.svg',
  room_rightdoor_shut: 'assets/art/rooms/rightdoor_shut.svg',

  // Characters are drawn and animated live by js/toons/ (open tools/cast.html
  // to see them all). To use your own picture instead, add its key here, e.g.
  //   pat: 'assets/art/my_pat.png',

  // Items
  small_book:    'assets/art/items/small_book.svg',
  big_book:      'assets/art/items/big_book.svg',
  golden_ticket: 'assets/art/items/golden_ticket.svg',

  // Redban's caps (120x88, drawn by tools/build_caps.py, listed in config/items.js)
  cap_rockstar:       'assets/art/caps/rockstar.svg',
  cap_rockstar_grey:  'assets/art/caps/rockstar_grey.svg',
  cap_deathsquad:     'assets/art/caps/deathsquad.svg',
  cap_titties:        'assets/art/caps/titties.svg',
  cap_chunli:         'assets/art/caps/chunli.svg',
  cap_dolphin:        'assets/art/caps/dolphin.svg',
  cap_bigboy:         'assets/art/caps/bigboy.svg',

  // Desk
  door:      'assets/art/desk/door.svg',
  lucia_toy: 'assets/art/desk/lucia_toy.svg',   // Redban's Vice City bobblehead
  cap_rack:  'assets/art/desk/cap_rack.svg',    // cap stand on the desk (140x170)
  reddit_pc: 'assets/art/desk/reddit_pc.svg',
  under_desk: 'assets/art/desk/under_desk.svg', // what you see while hiding

  // Props / easter eggs
  bucket:        'assets/art/props/bucket.svg',
  redban_poster: 'assets/art/props/redban_poster.svg',
  hole_hand:     'assets/art/props/hole_hand.svg',   // toilet stall secret
  zap_can:       'assets/art/desk/zap_can.svg',      // taped under the desk

  // Booth wall posters (130x186 shape). Real posters supplied by the owner.
  poster_eva:    'assets/art/props/poster_eva.jpg',
  poster_dxd:    'assets/art/props/poster_dxd.jpg',

  // Stage mess for the "Clean the stage" task (config/tasks.js)
  mess_spill:    'assets/art/props/mess_spill.svg',
  mess_can:      'assets/art/props/mess_can.svg',
  mess_paper:    'assets/art/props/mess_paper.svg',
  mess_hair:     'assets/art/props/mess_hair.svg'
};

// Optional: point a sound name at a different file. By default
// playSound('x') loads assets/audio/x.mp3.
KTConfig.audio = {
  // gargle: 'assets/audio/my_gargle.ogg'
};
