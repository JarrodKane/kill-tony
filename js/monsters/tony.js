// Tony Hinchcliffe: your boss, and Donnell's opposite. He comes to check you're
// working. Leave the door open and look busy (cameras or KT Cutter) and he
// leaves happy. Reddit makes him angrier, faster. Nobody else gets past him.
(function () {
  'use strict';
  const KT = window.KT;
  const isUsingApp = app => KT.state.pcOpen && KT.PC.app === app;

  KT.Monsters.define('tony', () => class Tony extends KT.Monsters.NeedyMonster {
    isPleased() {
      const isWorking = KT.state.camsUp || isUsingApp('cutter');
      return isWorking && !this.doorClosed(this.atDoorSide);
    }
    handleDoor(dt) { if (!KT.Heidi.isCalming(this)) super.handleDoor(dt); }
    getIgnored(dt) { super.getIgnored(isUsingApp('reddit') ? dt * this.cfg.redditAnger : dt); }
    complaints() { return isUsingApp('reddit') ? this.cfg.redditLines : super.complaints(); }

    tellOff(monster) {
      monster.sendToStage();
      KT.monsterLine(this.cfg.tellOffLines[monster.id] || this.cfg.tellOffLines.anyone, this.atDoorSide);
    }
  });
})();
