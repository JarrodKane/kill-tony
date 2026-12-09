// =====================================================================
// DEDRICK FLYNN: mainly audio. Rests in the toilets, then approaches one
// side unseen. A gargle plays from that side, faster and louder as he gets
// close. Shut that door before he arrives.
// =====================================================================
(function () {
  'use strict';
  const KT = window.KT, U = KT.util;

  KT.Monsters.define('dedrick', Base => class Dedrick extends Base {
    init() {
      this.state = 'resting';
      this.room = this.cfg.home;
      this.restT = U.range(this.cfg.firstRest);
      this.side = null;
      this.approachT = 0;
    }
    tick(dt) {
      const c = this.cfg;
      if (this.state === 'resting') {
        this.restT -= dt;
        if (this.restT <= 0) {
          if (this.roll()) this.startApproach();
          else this.restT = U.range(c.retryEvery);
        }
        return;
      }
      this.approachT += dt;
      this.gargleT -= dt;
      const p = Math.min(1, this.approachT / c.approachTime);
      this.room = p >= 1 - c.doorCamVisibleLast ? c.doorCams[this.side] : null;
      if (this.gargleT <= 0) this.gargle(p);
      if (p >= 1 && this.isMyTurn(this.side)) this.arriveAtDoor(this.side);
    }
    startApproach() {
      this.state = 'approaching';
      this.side = U.pick(['left', 'right']);
      this.approachT = 0;
      this.gargleT = 0;
      this.room = null;
    }
    gargle(p) {
      const c = this.cfg;
      const loudness = U.lerp(c.gargleVolume[0], c.gargleVolume[1], p);
      const vol = KT.Voices.isTalking() ? loudness * c.gargleUnderVoices : loudness;
      KT.playSound('gargle', { volume: vol, pan: this.side === 'left' ? -0.9 : 0.9, letFinish: true });
      this.captionGargle(vol);
      KT.bus.emit('dedrick:gargle', { side: this.side, progress: p });
      this.gargleT = U.lerp(c.gargleEvery[0], c.gargleEvery[1], p);
    }
    // Shows his words if a real clip is playing.
    captionGargle(volume) {
      const line = KT.LipSync.lineBy(this.id);
      KT.subtitle(line && line.words ? `DEDRICK: "${line.words}"` : this.cfg.gargleText, this.side, volume);
    }
    arriveAtDoor(side) {
      KT.stopSound('gargle');
      super.arriveAtDoor(side);
    }
    leaveDoor() {
      KT.stopSound('gargle');
      super.leaveDoor();
    }
    rest() {
      this.state = 'resting';
      this.restT = U.range(this.cfg.restAfterBlocked);
    }
    onBlocked(side) {
      this.rest();
      this.room = this.cfg.home;
      KT.monsterLine(this.cfg.blockedLine, side);
    }
    onSentToStage() { this.rest(); }
    danger() {
      if (this.atDoorSide) return 1;
      return this.state === 'approaching' ? 0.95 * Math.min(1, this.approachT / this.cfg.approachTime) : 0;
    }
  });
})();
