// =====================================================================
// FRANKIE MAGOO: always comes back. Each time he's blocked his return
// timer gets shorter, and he changes his appearance (disguises cycle).
// A Reddit post (desk PC) messes him up: back to the stage, timer reset.
// =====================================================================
(function () {
  'use strict';
  const KT = window.KT, U = KT.util;

  KT.Monsters.define('frankie', (Base, PathMonster) => class Frankie extends PathMonster {
    init() {
      this.disguise = 0;
      this.returnDelay = this.cfg.returnTimer;
      super.init();
    }
    art() {
      const d = this.cfg.disguises || [this.cfg.art];
      return d[this.disguise % d.length];
    }
    onBlocked(side) {
      this.goHome();
      this.waitT = this.returnDelay;
      this.returnDelay = Math.max(this.cfg.returnTimerMin, this.returnDelay * this.cfg.returnTimerFactor);
      this.disguise++;
      KT.monsterLine(U.pick(this.cfg.blockedLines), side);
    }
    // Called by the Reddit PC.
    roasted(effect) {
      if (effect.sendToStage) this.sendToStage();
      this.waitT = Math.max(this.waitT || 0, effect.extraWait || 0);
      if (effect.resetReturnTimer) this.returnDelay = this.cfg.returnTimer;
      this.disguise++; // he panics and changes his look again
    }
  });
})();
