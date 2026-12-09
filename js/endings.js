// What happens beside the score at 6 AM. A night picks one with `ending` in config/nights.js.
(function () {
  const KT = window.KT, U = KT.util;
  const $ = id => document.getElementById(id);
  const NEW_YEAR = 'newYear';
  const CONFETTI = 44;

  function dropConfetti() {
    for (let i = 0; i < CONFETTI; i++) {
      const piece = U.el('i', '', $('ny-confetti'));
      piece.style.cssText = `left:${Math.random() * 100}%;background:hsl(${Math.random() * 360},90%,60%);animation-duration:${3 + Math.random() * 3}s;animation-delay:${-Math.random() * 6}s`;
    }
  }

  const CAST = [
    ['jd', 'donnell', 'shane', 'tony', 'ari', 'timmy'],
    ['pat', 'dedrick', 'fiona', 'rogan', 'frankie_2', 'william', 'hans'],
  ];
  function lineUpCast() {
    CAST.forEach(row => {
      const line = U.el('div', 'bow-row', $('bow-cast'));
      row.forEach(toon => KT.Art.show(KT.Art.picture(toon, '', line), toon, 'sing'));
    });
  }
  function takeABow() {
    dropConfetti();
    KT.playSound('walk_on', { volume: 0.5 });
  }

  function showPoem() {
    const poem = KT.LipSync.lineBy('jd');
    $('lane-words').textContent = poem ? poem.words : '';
  }

  const ENDINGS = {
    newYear: {
      banner: 'HAPPY NEW YEAR!',
      pictures: { 'ny-bg': 'room_stage', 'ny-spot': 'stage_spotlight', 'ny-nicole': 'nicole', 'ny-adam': 'adam_sing' },
      mood: 'sing', moment: 'winSong', standIn: { sound: 'new_year_song', lasts: 13500 },
      begin: dropConfetti,
    },
    poetry: {
      pictures: { 'lane-photo': 'hosier_lane', 'lane-jd': 'jd' },
      mood: 'idle', moment: 'winPoem', standIn: { lasts: 4000 },
      begin: showPoem,
    },
    curtainCall: {
      banner: 'THAT\'S THE SHOW!', cast: CAST.flat(),
      pictures: { 'ny-bg': 'room_stage', 'ny-spot': 'stage_spotlight' },
      mood: 'idle', moment: 'winBow', standIn: { lasts: 4000 },
      begin: takeABow,
    },
  };
  const endingOf = night => ENDINGS[night.ending || NEW_YEAR];

  KT.Endings = {
    artFor(night) {
      const { pictures, cast = [] } = endingOf(night);
      return [...Object.values(pictures), ...cast];
    },

    setup(night) {
      const { pictures, mood, banner = '', cast } = endingOf(night);
      Object.entries(pictures).forEach(([id, art]) => KT.Art.show($(id), art, mood));
      $('screen-win').dataset.ending = night.ending || NEW_YEAR;
      $('screen-win').classList.remove('party');
      $('ny-banner').textContent = banner;
      $('ny-confetti').innerHTML = $('bow-cast').innerHTML = '';
      if (cast) lineUpCast();
    },

    // Plays the song or poem, then calls `whenOver`.
    perform(night, { later, whenOver }) {
      const { moment, standIn, begin } = endingOf(night);
      $('screen-win').classList.add('party');
      const act = KT.Voices.say(moment, { force: true });
      begin();
      if (act && act.addEventListener) return act.addEventListener('ended', whenOver, { once: true });
      if (standIn.sound) KT.playSound(standIn.sound);
      later(standIn.lasts, whenOver);
    },
  };
})();
