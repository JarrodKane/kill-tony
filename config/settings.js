// =====================================================================
// GLOBAL SETTINGS: timings, power, camera feel, sound.
// Per-night difficulty lives in nights.js, monster tuning in monsters.js.
// =====================================================================
window.KTConfig = window.KTConfig || {};

KTConfig.settings = {
  title: 'Kill Tony Nights',

  // A night runs 12am -> 6am. Each in-game hour lasts this many real seconds.
  hourSeconds: 60,
  hoursPerNight: 6,

  // Stream power (0-100). Drain values are "% per second".
  power: {
    start: 100,
    baseDrain: 0.1,     // always draining while the stream is live
    cameraDrain: 0.10,    // extra while the camera monitor is up
    doorDrain: 0.40,      // extra per closed door
    outageDelay: [6, 14]  // seconds of darkness after power hits 0 before someone gets you
  },

  camera: {
    startRoom: 'stage',
    switchStaticSeconds: 0.22, // static burst when you flip cameras
    noiseAlpha: 0.13           // base CCTV grain strength (0-1)
  },

  inventorySlots: 4,

  // On-screen captions for audio cues ("*gargle* <"). Keeps Dedrick playable
  // before real audio exists, and helps with the sound off.
  subtitles: true,

  sound: {
    volume: 0.9,
    // If assets/audio/<name>.mp3 is missing, play a tiny synthesized beep instead.
    // Set to false for true silence on missing files.
    placeholderBeeps: true,
    placeholderVolume: 0.45
  },

  jumpscareSeconds: 1.8,

  // Debug panel + hotkeys. Or add ?debug to the URL. ?speed=4 runs time 4x faster.
  debug: false
};

// Hiding under the desk (H). See js/hide.js.
KTConfig.hide = {
  breathSeconds: 6,       // longest you can stay under there
  searchSeconds: 2.5,     // how long a monster looks around before leaving
  cooldown: 50,           // seconds before you can hide again
  immune: ['william', 'donnell', 'rogan', 'tony'], // always look under the desk (except in a power-out)
  outageWarning: 3,       // power-out: seconds from the footsteps to getting caught
  outageNext: [20, 30],   // power-out: seconds until the next visitor (shorter than cooldown: it only buys time)
  lostLines: [
    '{name} looked around, sniffed the mixer and left.',
    '{name} thinks the booth is empty. So does the audience.',
    '{name} stole a chip and wandered off.'
  ]
};
