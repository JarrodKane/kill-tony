// Joe Rogan: needs an audience. He does his podcast in the green room and
// gets angrier while nobody watches that camera. Out of patience, he gets on
// the werewolf and charges one door: shut it before he arrives.
(function () {
  'use strict';
  const KT = window.KT, U = KT.util;
  const panTo = side => (side === 'left' ? -0.8 : 0.8);

  KT.Monsters.define('rogan', Base => class Rogan extends Base {
    init() {
      this.side = null;
      this.goOnAir();
    }
    goOnAir() {
      this.isCharging = false;
      this.room = this.cfg.home;
      this.anger = 0;       // 0 = great episode, 1 = gets on the werewolf
      this.stopWarning();
    }

    stopWarning() {
      this.hasWarned = false;
      KT.Cameras.alert(this.cfg.home, false);
    }
    leaveDoor() {
      super.leaveDoor();
      KT.stopSound('werewolf_gallop');
    }
    banish() {
      super.banish();
      this.stopWarning();
    }

    tick(dt) {
      if (this.isCharging) this.charge(dt);
      else this.podcast(dt);
    }
    podcast(dt) {
      if (this.isBeingWatched()) this.enjoyAudience(dt);
      else this.loseViewers(dt);
    }
    isBeingWatched() {
      const { camsUp, powerOut, cam } = KT.state;
      return camsUp && !powerOut && cam === this.room;
    }
    enjoyAudience(dt) {
      this.anger = Math.max(0, this.anger - dt / this.cfg.calmSeconds);
      if (this.anger === 0 && this.hasWarned) this.calmDown();
    }
    calmDown() {
      this.stopWarning();
      KT.monsterLine(this.cfg.calmLines);
      KT.bus.emit('monster:calmed', { monster: this });
    }
    loseViewers(dt) {
      this.anger += dt / this.cfg.patienceSeconds;
      if (this.anger >= this.cfg.warnAt && !this.hasWarned) this.warn();
      if (this.anger >= 1) this.startCharge();
    }
    warn() {
      this.hasWarned = true;
      KT.Cameras.alert(this.cfg.home, true);
      KT.monsterLine(this.cfg.warnLines);
      KT.bus.emit('monster:restless', { monster: this });
    }

    startCharge() {
      this.stopWarning();
      this.isCharging = true;
      this.chargedFor = 0;
      this.side = U.pick(Object.keys(this.cfg.chargeRooms));
      this.room = this.cfg.chargeRooms[this.side][0];
      KT.playSound('werewolf_howl', { pan: panTo(this.side) });
      KT.playSound('werewolf_gallop', { pan: panTo(this.side) });
      KT.subtitle(this.cfg.howlText, this.side);
      KT.bus.emit('monster:charging', { monster: this, side: this.side });
    }
    charge(dt) {
      this.chargedFor += dt;
      const rooms = this.cfg.chargeRooms[this.side];
      const progress = this.chargedFor / this.cfg.chargeSeconds;
      if (progress >= 1 && this.isMyTurn(this.side)) this.arriveAtDoor(this.side);
      else this.room = rooms[Math.min(rooms.length - 1, Math.floor(progress * rooms.length))];
    }

    onArriveAtDoor(side) {
      KT.monsterLine(this.cfg.arriveLine, side);
      if (this.doorClosed(side)) this.ramDoor(side);
    }
    ramDoor(side) {
      KT.playSound('door_bang', { pan: panTo(side) });
      KT.Office.shakeDoor(side);
      KT.Game.addPower(-this.cfg.ramPowerCost);
    }
    onBlocked(side) {
      this.goOnAir();
      KT.monsterLine(this.cfg.blockedLine, side);
    }
    onSentToStage() { this.goOnAir(); }

    danger() {
      if (this.atDoorSide) return 1;
      return this.isCharging ? 0.95 : this.anger * 0.6;
    }
    art() {
      const isRaging = this.isCharging || KT.state.powerOut;
      return isRaging ? this.cfg.rageArt : this.cfg.art;
    }
    mood() {
      const mood = super.mood();
      return mood === 'idle' && this.isCharging ? 'charge' : mood;
    }
    // The angrier he gets, the closer he stands to the camera.
    camSprite(room) {
      const sprite = super.camSprite(room);
      if (sprite && !this.isCharging) sprite.scale = 1 + this.anger * this.cfg.angerGrowth;
      return sprite;
    }
  });
})();
