// =====================================================================
// FIONA CAULEY: on your side. Once a night (nights with `fiona: true`) she
// parks at your left door and sends everyone who turns up back to the stage.
// Always the left door: the right one is up the stairs.
// =====================================================================
window.KTConfig = window.KTConfig || {};

KTConfig.fiona = {
  side: 'left',
  comesAfter: [130, 210],   // seconds into the night before she sets off
  rollSeconds: 8,           // seconds in the hallway on the way over
  guardSeconds: 35,
  goodbyeSeconds: 2.5,      // she says bye, then goes
  spots: { bar: { x: 12, y: 99, h: 60 }, hallway: { x: 23, y: 92, h: 48 } },
  arriveLine: 'FIONA\'S GOT YOUR LEFT DOOR! Nobody gets past her for {seconds} seconds. Leave it open and save the power.',
  turnAwayLines: {
    anyone: [
      'FIONA: "Nope. Back to the stage."',
      'FIONA: "Aw, honey. Did you think you were next?"',
      'FIONA: "You want to get past me? Sign up for a minute."'
    ],
    pat: ['FIONA: "Pat. Sweetie. Go sit down."'],
    dedrick: ['FIONA: "Swallow first. Then we\'ll talk. Actually, no."'],
    frankie: ['FIONA: "Cute hat, Frankie. Goodbye, Frankie."'],
    donnell: ['FIONA: "I heard every word, Donnell. You were great. Now go."'],
    tony: ['FIONA: "He\'s working, Tony. Go pull a name or something."'],
    william: ['FIONA: "William. INDOOR VOICE."'],
    rogan: ['FIONA: "Who\'s a good boy? Not you, Joe. The werewolf."']
  },
  leaveLines: [
    'FIONA: "Okay, my drink\'s empty. You\'ve got this, Redban."',
    'FIONA: "That\'s my time! Love you, Redban."'
  ]
};
