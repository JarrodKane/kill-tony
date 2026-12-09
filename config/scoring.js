// =====================================================================
// SCORING: the "Booth Score" on the 6 AM screen, and the rank you get.
// Points per thing you did during the night:
// =====================================================================
window.KTConfig = window.KTConfig || {};

KTConfig.scoring = {
  survive: 1000,      // for making it to 6 AM
  powerPoint: 10,     // per % of stream power left
  job: 150,           // per TO-DO job finished
  throw: 75,          // per thing thrown that landed
  block: 40,          // per monster sent away by a door
  hide: 60,           // per monster you hid from
  roast: 100,         // extra per Frankie roast
  listen: 60,         // per time Donnell left happy
  inspection: 60,     // per time Tony left happy
  egg: 200,           // per achievement / easter egg found that night
  cheatRank: { title: 'CHEATER', line: 'Tony saw that.' },   // used js/cheats.js: no points
  // Ranks, best first: you get the first one your score reaches.
  ranks: [
    { min: 4200, title: 'BOOTH LEGEND',        line: 'Tony would let you run the board. Probably.' },
    { min: 3200, title: 'GOLDEN TICKET',       line: 'You\'re on the next show. Kind of.' },
    { min: 2400, title: 'REGULAR',             line: 'The band knows your name now.' },
    { min: 1600, title: 'BUCKET PULL',         line: 'Your minute went fine. Nobody remembers it.' },
    { min: 0,    title: 'GUY WHO SIGNED UP LATE', line: 'You survived. Barely. Like an open micer.' }
  ]
};
