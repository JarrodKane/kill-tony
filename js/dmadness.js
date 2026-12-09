// D-Madness (config/dmadness.js) walks back from the toilets to the stage with his cane.
// He shows up on the cameras like a monster does, so he takes a free place in each room.
(function () {
  'use strict';
  const KT = window.KT, U = KT.util;
  const config = () => KTConfig.dmadness;

  KT.DMadness = {
    id: 'dmadness',
    setupNight() {
      this.room = null;
      this.place = null;
      this.stops = [];
      this.secondsLeft = U.range(config().firstTrip);
    },
    update(dt) {
      this.secondsLeft -= dt;
      if (this.secondsLeft > 0) return;
      if (!this.stops.length && this.room === 'stage') this.leaveTheStage();
      else this.walkOn();
    },
    walkOn() {
      if (!this.stops.length) this.stops = [...config().route, ['stage', config().stageSeconds]];
      const [room, seconds] = this.stops.shift();
      if (!KT.Monsters.hasPlaceIn(room, this)) return;   // full: he walks straight through
      this.room = room;
      this.secondsLeft = seconds;
    },
    // Off to pee again.
    leaveTheStage() {
      this.room = null;
      this.secondsLeft = U.range(config().between);
    },
    camSprite(room) {
      if (room !== this.room) return null;
      return { art: config().art, mood: room === 'stage' ? 'sing' : 'idle', title: config().name };
    }
  };
})();
