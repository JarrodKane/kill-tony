// =====================================================================
// ITEMS: found by spotting them on cameras (click to pick up).
// Throwables go in the inventory bar: select one (or press 1-4), then click
// a monster standing in a doorway.
//
// effect.type:
//   stun        knock them away from your door, then they're dazed for `seconds`
//   sendToStage send them back to the main stage (+ optional stunSeconds)
//   banish      gone for the rest of the night
// kind 'cap' goes onto the desk cap rack instead of the inventory.
// =====================================================================
window.KTConfig = window.KTConfig || {};

KTConfig.items = {
  smallBook: {
    name: 'Small joke book',
    art: 'small_book',
    kind: 'throwable',
    effect: { type: 'stun', seconds: 8 },
    sound: 'item_throw',
    camHeight: 8
  },
  bigBook: {
    name: 'Big joke book',
    art: 'big_book',
    kind: 'throwable',
    // Swap to { type: 'stun', seconds: 25 } for a long stun instead.
    effect: { type: 'sendToStage', stunSeconds: 5 },
    sound: 'item_throw',
    camHeight: 10
  },
  goldenTicket: {
    name: 'Golden ticket',
    art: 'golden_ticket',
    kind: 'throwable',
    effect: { type: 'banish' },
    sound: 'item_throw',
    camHeight: 7
  },
  cap: {
    name: 'Baseball cap',
    art: 'cap_rockstar', // fallback; each cap really uses its own look from KTConfig.caps below
    kind: 'cap',
    wearSeconds: 15,   // click the cap rack to wear one; the first monster to attack in that time is fooled
    immune: [],        // monster ids the disguise doesn't fool
    camHeight: 7
  }
};

// The caps Redban owns. The first one is always first on the stand; the rest
// turn up in random order, with no repeats until you've had them all.
KTConfig.caps = [
  { art: 'cap_rockstar',      name: 'Rockstar cap' },
  { art: 'cap_deathsquad',    name: 'Deathsquad cap' },
  { art: 'cap_titties',       name: 'Titties 69 cap' },
  { art: 'cap_chunli',        name: 'Chun-Li cap' },
  { art: 'cap_dolphin',       name: 'Dolphin cap' },
  { art: 'cap_bigboy',        name: 'Big Boy cap' },
  { art: 'cap_rockstar_grey', name: 'Grey Rockstar cap' }
];
