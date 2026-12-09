// Donnell Rawlings: too sensitive. He comes to your door to talk. Look at him
// (door open, off the cameras, off the PC, not hiding) and he leaves happy.
(function () {
  'use strict';
  const KT = window.KT;

  KT.Monsters.define('donnell', () => class Donnell extends KT.Monsters.NeedyMonster {
    onArriveAtDoor(side) {
      KT.playSound('donnell_knock', { pan: side === 'left' ? -0.8 : 0.8 });
      super.onArriveAtDoor(side);
    }
    isPleased() {
      const { camsUp, pcOpen, hiding } = KT.state;
      return !camsUp && !pcOpen && !hiding && !this.doorClosed(this.atDoorSide);
    }
  });
})();
