// THE BUCKET (nights with a `bucket` in config/nights.js). Tony pulls names every
// hour, and only those people come for you. An hour is 60 seconds, so everyone
// gets their minute; then it's back to the stage unless they're at your door.
// Nobody is pulled twice until everyone has had a turn.
(function () {
  'use strict';
  const KT = window.KT;
  const RETRY_SECONDS = 0.5;
  const firstName = ({ name }) => name.split(' ')[0];

  KT.Bucket = {
    setupNight(nightConfig) {
      this.config = nightConfig.bucket;
      this.upNow = [];
      this.slips = [];
      if (!this.config) return;
      KT.after(nightConfig.graceSeconds, () => this.pull(0));
      KT.bus.onNight('hour', hour => { if (hour < KTConfig.settings.hoursPerNight) this.pull(hour); });
    },
    isHost(monster) { return monster.id === this.config.host; },
    isUp(monster) { return !this.config || this.isHost(monster) || this.upNow.includes(monster) || !!monster.atDoorSide; },

    pull(hour) {
      const lastUp = this.upNow;
      this.upNow = this.drawNames(this.config.perHour[hour]);
      lastUp.filter(monster => !this.isUp(monster)).forEach(monster => monster.sendToStage());
      if (!this.upNow.length) return;
      KT.toast(`TONY PULLED: ${this.upNow.map(({ name }) => name).join(' + ')}`, 'big');
      this.introduce(this.upNow);
    },
    drawNames(count) {
      const drawn = [];
      while (drawn.length < count) {
        const slip = this.drawSlip(drawn);
        if (!slip) break;
        drawn.push(slip);
      }
      return drawn;
    },
    drawSlip(alreadyDrawn) {
      const canPlay = monster => !monster.banished && !alreadyDrawn.includes(monster);
      if (!this.slips.some(canPlay)) this.slips = KT.util.shuffled(KT.Monsters.alive().filter(monster => !this.isHost(monster)));
      const slip = this.slips.find(canPlay);
      this.slips = this.slips.filter(other => other !== slip);
      return slip;
    },

    // One introduction after another, each waiting for quiet.
    introduce([next, ...rest]) {
      if (!next || !this.upNow.includes(next)) return;
      if (KT.Voices.isTalking()) {
        KT.after(RETRY_SECONDS, () => this.introduce([next, ...rest]));
        return;
      }
      KT.Voices.say(`pulled:${next.id}`);
      KT.after(RETRY_SECONDS, () => this.introduce(rest));
    },

    // For the clock: 'UP NOW: Pat + Joe'
    upNowText() { return this.upNow.length ? `UP NOW: ${this.upNow.map(firstName).join(' + ')}` : ''; }
  };
})();
