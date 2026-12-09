// LIP SYNC: moves a character's mouth in time with the real clip they're saying.
// config/mouths.js holds how wide the mouth is through each clip.
(function () {
  'use strict';
  const KT = window.KT;
  const WIDEST = 9;
  let spoken = [];   // clips being said right now

  const isPlaying = ({ audio }) => !audio.ended && !audio.paused;
  const clipIn = file => (KTConfig.clips || []).find(clip => clip.sound === file.replace(/__(left|right)$/, ''));
  // 'TONY AND HANS' -> tony, hans. With no name on the clip it's whoever the moment is about: 'atDoor:pat' -> pat.
  const speakersOf = ({ who }, moment) => (who || moment.split(':').pop()).toLowerCase().split(/[^a-z]+/);
  // 'frankie_2' -> frankie
  const personIn = toon => toon.split('_')[0];

  function widthNow({ audio, mouth }) {
    const frame = audio.currentTime * KTConfig.mouthFramesPerSecond;
    return Number(mouth[Math.floor(frame)] || 0) / WIDEST;
  }

  KT.LipSync = {
    follow(audio, { file, moment }) {
      const clip = clipIn(file), mouth = clip && (KTConfig.mouths || {})[clip.sound];
      if (!audio || !mouth) return;
      spoken = spoken.filter(isPlaying).concat({ audio, mouth, words: clip.text, speakers: speakersOf(clip, moment) });
    },
    forget(audio) { spoken = spoken.filter(line => line.audio !== audio); },
    lineBy(person) { return spoken.find(line => line.speakers.includes(person) && isPlaying(line)); },
    // 0 (shut) to 1 (wide open), or undefined if none of their clips is playing.
    mouthOf(toon) {
      const line = this.lineBy(personIn(toon));
      return line && widthNow(line);
    }
  };
})();
