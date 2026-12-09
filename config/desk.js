// =====================================================================
// DESK (the sound booth / "office").
// The Reddit PC: logged into r/killtony. Write a post about Frankie and it
// messes him up. While you're typing, you're not watching the doors.
// The posts themselves are in config/flavour.js.
// =====================================================================
window.KTConfig = window.KTConfig || {};

KTConfig.desk = {
  // Nights with `bandButton: true`. Secret: press it while William is at your door. Once per night.
  bandButton: {
    danceSeconds: 45,
    line: '♪ WALK-ON MUSIC! William struts all the way back to the stage. ♪',
    achievement: { id: 'walkon', title: 'Walk-On Music', clue: 'William only wants one thing.', text: 'Finally played William\'s song.' }
  },

  redditPc: {
    enabled: true,
    subreddit: 'r/killtony',
    username: 'u/booth_guy_redban',
    targets: ['frankie'],      // monster ids a post works on
    cooldown: 90,              // seconds before you can post again
    postSeconds: 4,            // time for the post to "go viral" before it hits
    powerCost: 3,              // % stream power used per post
    // Effect on the target:
    effect: {
      sendToStage: true,       // he leaves wherever he is (even your doorway)
      extraWait: 25,           // seconds he sulks on stage before moving again
      resetReturnTimer: true   // undo his "comes back faster" progress
    },
    successText: '{name} read the comments. He\'s spiralling back to the stage.',
    noTargetText: 'Post is up, but {name} isn\'t around to see it.'
  }
};
