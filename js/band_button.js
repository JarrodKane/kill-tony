// The BAND button on the mixer. Secret: play it while William is at your
// door and he finally gets his walk-on music. Config: config/desk.js.
(function () {
  'use strict';
  const KT = window.KT;
  const config = () => KTConfig.desk.bandButton;
  const button = () => document.getElementById('band-btn');

  KT.BandButton = {
    init() {
      button().addEventListener('click', event => {
        event.stopPropagation();
        this.press();
      });
    },
    setupNight(nightConfig) {
      this.isWired = !!nightConfig.bandButton;
      this.walkOnPlayed = false;
      button().style.display = this.isWired ? 'block' : 'none';
    },
    canPress() {
      const { over, paused, powerOut, cutscene, hiding, camsUp } = KT.state;
      return this.isWired && !(over || paused || powerOut || cutscene || hiding || camsUp);
    },
    press() {
      if (!this.canPress()) return;
      KT.playSound('walk_on');
      if (this.isWilliamWaiting()) this.playWalkOnMusic();
    },
    isWilliamWaiting() {
      const william = KT.Monsters.get('william');
      return !this.walkOnPlayed && !!william && !!william.atDoorSide;
    },
    playWalkOnMusic() {
      const { danceSeconds, line, achievement } = config();
      this.walkOnPlayed = true;
      KT.Monsters.get('william').strutToStage(danceSeconds);
      KT.toast(line, 'big');
      KT.achievement(achievement);
    }
  };
})();
