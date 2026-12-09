// OVERHEARD: people you find on a camera talk while you watch. Look away and
// you stop hearing them. Clips: the 'seen:<id>' moments in Clip Studio.
(function () {
  'use strict';
  const KT = window.KT, U = KT.util;
  const config = () => KTConfig.voices.overheard;

  const isChatty = monster => !monster.isFrozen() && !monster.isStunned() && !monster.isCharging;
  function peopleOn(room) {
    const monsters = KT.Monsters.list.filter(monster => monster.camSprite(room) && isChatty(monster)).map(({ id }) => id);
    const guests = [['fiona', KT.Fiona], ['shane', KT.Shane]].filter(([, guest]) => guest.camSprites(room).length).map(([id]) => id);
    const band = KT.DMadness.camSprite(room) ? [KT.DMadness.id] : [];
    return [...monsters, ...guests, ...band];
  }
  function roomOnScreen() {
    const { camsUp, cam } = KT.state;
    return camsUp && !KT.Cameras.isFuzzed(cam) ? cam : null;
  }

  KT.Overheard = {
    setupNight() {
      this.room = null;
      this.watchedFor = 0;
      this.heardAt = {};
      this.speaker = null;   // { id, audio } while someone on camera is talking
    },
    update(dt) {
      const room = roomOnScreen();
      this.watchedFor = room === this.room ? this.watchedFor + dt : 0;
      this.room = room;
      const people = room ? peopleOn(room) : [];
      if (this.speaker) this.keepListening(people);
      else if (this.watchedFor >= config().lookFor && !KT.Voices.isTalking() && !KT.Voicemail.playing) this.hearSomeone(people);
    },
    keepListening(people) {
      const { id, audio } = this.speaker;
      if (!people.includes(id)) KT.Voices.stop(audio);
      if (!people.includes(id) || audio.paused || audio.ended) this.speaker = null;
    },
    hearSomeone(people) {
      const quietSince = KT.state.t - config().quietFor;
      const id = U.pick(people.filter(person => !(this.heardAt[person] > quietSince) && KT.Voices.has(`seen:${person}`)));
      if (id) this.listenTo(id, KT.Voices.say(`seen:${id}`, { volume: config().volume }));
    },
    listenTo(id, audio) {
      if (!audio) return;
      this.heardAt[id] = KT.state.t;
      this.speaker = audio.pause ? { id, audio } : null;
    }
  };
})();
