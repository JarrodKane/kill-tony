// Needy monsters stand in your doorway wanting something from you.
// Give it to them (isPleased) and they leave happy. Don't, and they get you
// once their patience runs out, door or no door. attackTimer is their patience.
(function () {
  'use strict';
  const KT = window.KT, U = KT.util;

  KT.Monsters.NeedyMonster = class NeedyMonster extends KT.Monsters.PathMonster {
    init() {
      super.init();
      this.stopBeingIgnored();
    }
    stopBeingIgnored() {
      this.isIgnored = false;
      this.complainIn = 0;
    }

    isPleased() { return false; }
    complaints() { return this.cfg.ignoredLines; }

    // They want you to themselves, so they wait outside until the doors are clear.
    advance() {
      const isNextStepTheDoor = this.idx + 1 >= this.path.length;
      const someoneAtDoor = KT.Monsters.alive().some(monster => monster.atDoorSide);
      if (!isNextStepTheDoor || !someoneAtDoor) super.advance();
    }
    onArriveAtDoor(side) {
      this.pleasedFor = 0;
      this.stopBeingIgnored();
      KT.monsterLine(this.cfg.arriveLine, side);
    }

    handleDoor(dt) {
      if (KT.state.powerOut) super.handleDoor(dt);
      else if (this.isPleased()) this.enjoy(dt);
      else this.getIgnored(dt);
    }
    enjoy(dt) {
      this.stopBeingIgnored();
      this.pleasedFor += dt;
      const { pleasedSeconds, finishSeconds } = this.cfg;
      const isMidSentence = !!KT.LipSync.lineBy(this.id);
      if (this.pleasedFor >= pleasedSeconds + (isMidSentence ? finishSeconds : 0)) this.leaveHappy();
    }
    leaveHappy() {
      const side = this.atDoorSide;
      this.walkOff();
      KT.monsterLine(this.cfg.happyLine, side);
      KT.bus.emit('monster:pleased', { monster: this, side });
    }
    getIgnored(dt) {
      this.isIgnored = true;
      this.attackTimer -= dt;
      this.complainIn -= dt;
      if (this.complainIn <= 0) this.complain();
      if (this.attackTimer <= 0) this.tryAttack();
    }
    complain() {
      const side = this.atDoorSide;
      this.complainIn = this.cfg.complainEvery;
      KT.monsterLine(this.complaints(), side);
      KT.bus.emit('monster:ignored', { monster: this, side });
      if (!this.doorClosed(side)) return;
      KT.playSound('door_bang', { pan: side === 'left' ? -0.8 : 0.8 });
      KT.Office.shakeDoor(side);
    }

    walkOff() {
      this.goHome();
      this.waitT = U.range(this.cfg.returnAfter);
    }
    leaveDoor() {
      super.leaveDoor();
      this.stopBeingIgnored();
    }
    onBlocked() { this.walkOff(); }

    // They're still at the door when they get you, so the jumpscare is the angry one.
    art() { return this.isIgnored || KT.state.powerOut ? this.cfg.angryArt : this.cfg.art; }
  };
})();
