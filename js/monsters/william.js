// =====================================================================
// WILLIAM MONTGOMERY, "The Big Red Machine": slow and unstoppable.
// A closed door only delays him: he bangs on it (extra power drain), then
// steps back a couple of rooms and comes again, each hold shorter.
// Only the golden ticket or Adam Ray gets rid of him.
// =====================================================================
(function () {
  'use strict';
  const KT = window.KT, U = KT.util;

  KT.Monsters.define('william', (Base, PathMonster) => class William extends PathMonster {
    init() {
      super.init();
      this.hold = this.cfg.holdSeconds;
      this.bangT = 0;
    }
    blockNeeded() { return this.hold; }
    onArriveAtDoor(side) {
      this.bangT = 0.6;
      KT.monsterLine(this.cfg.arriveLine, side);
    }
    onDoorBlockedTick(dt) {
      KT.state.frameDrain += this.cfg.extraDrain;
      this.bangT -= dt;
      if (this.bangT <= 0) {
        this.bangT = this.cfg.bangEvery;
        const side = this.atDoorSide;
        KT.playSound('door_bang', { pan: side === 'left' ? -0.8 : 0.8 });
        KT.Office.shakeDoor(side);
        KT.subtitle('*BANG*', side);
      }
    }
    // Someone finally played his song (js/band_button.js).
    strutToStage(danceSeconds) {
      this.sendToStage();
      this.waitT = danceSeconds;
    }
    onBlocked(side) {
      this.retreat(this.cfg.retreatSteps);
      this.hold = Math.max(this.cfg.holdMin, this.hold * this.cfg.holdShrink);
      this.moveT = U.range(this.cfg.moveEvery);
      KT.monsterLine(this.cfg.blockedLine, side);
    }
  });
})();
