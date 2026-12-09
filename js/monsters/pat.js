// =====================================================================
// PAT O'NEILL: skitzy. Teleports between the hallway and the stairs,
// glitches the camera feed, and gets CLOSER the longer you watch him.
// Hallway -> left door, stairs -> right door.
// =====================================================================
(function () {
  'use strict';
  const KT = window.KT, U = KT.util;

  KT.Monsters.define('pat', Base => class Pat extends Base {
    init() {
      this.closeness = 0;
      this.baseRoom = U.pick(this.cfg.roam);
      this.room = this.baseRoom;
      this.teleT = U.range(this.cfg.teleportEvery);
    }
    sideFor(room) { return this.cfg.roamSide[room] || 'left'; }

    tick(dt) {
      const c = this.cfg, st = KT.state;
      if (!c.roam.includes(this.baseRoom)) this.teleport(false); // e.g. after being sent to the stage

      const watched = st.camsUp && !st.powerOut && st.cam === this.room;
      this.closeness += (watched ? c.watchGain : c.idleGain * ((c.aggression || 0) / 10)) * dt;
      if (watched) KT.Cameras.addGlitch(c.glitchBase + this.closeness * c.glitchPerCloseness);

      const committed = this.closeness >= c.doorCamAt;
      if (!committed) {
        this.teleT -= dt;
        if (this.teleT <= 0) {
          this.teleT = U.range(c.teleportEvery);
          this.teleport(watched);
        }
      }
      const side = this.sideFor(this.baseRoom);
      this.room = committed ? c.doorCams[side] : this.baseRoom;

      if (this.closeness >= 1 && this.isMyTurn(side)) this.arriveAtDoor(side);
    }
    onArriveAtDoor(side) {
      KT.playSound('pat_giggle', { pan: side === 'left' ? -0.8 : 0.8 });
      KT.monsterLine(this.cfg.arriveLine, side);
    }

    teleport(burst) {
      this.baseRoom = U.pick(this.cfg.roam);
      this.room = this.baseRoom;
      if (burst) KT.Cameras.glitchBurst(this.cfg.teleportGlitchSeconds);
    }

    onBlocked(side) {
      this.closeness = this.cfg.resetCloseness;
      this.teleport(false);
      KT.monsterLine(this.cfg.blockedLine, side);
    }

    onSentToStage() {
      this.closeness = Math.min(this.closeness, this.cfg.resetCloseness);
      this.baseRoom = 'stage';
    }

    // Once he's committed to a door he stops pretending to be a person.
    art() {
      const c = this.cfg;
      return (c.skinwalkerArt && (this.atDoorSide || this.closeness >= c.doorCamAt)) ? c.skinwalkerArt : c.art;
    }

    danger() { return this.atDoorSide ? 1 : Math.min(0.95, this.closeness); }

    camSprite(room) {
      const s = super.camSprite(room);
      if (!s) return null;
      s.scale = 1 + Math.min(1, this.closeness) * this.cfg.scaleWithCloseness;
      s.cls += ' pat-jitter';
      return s;
    }
  });
})();
