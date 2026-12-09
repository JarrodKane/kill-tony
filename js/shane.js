// Shane Gillis (config/shane.js). He drinks at the bar, then comes to drag you out
// for a beer. Everyone else goes for a round, and you have to be under the desk
// when he reaches the booth.
(function () {
  'use strict';
  const KT = window.KT, U = KT.util;
  const config = () => KTConfig.shane;

  KT.Shane = {
    id: 'shane',
    get name() { return config().name; },
    get cfg() { return config(); },
    get atDoorSide() { return config().side; },
    art: () => 'shane',

    setupNight(nightConfig) {
      this.phase = nightConfig.shane ? 'drinking' : 'absent';
      this.secondsLeft = U.range(config().firstVisit);
    },
    isAbout() { return ['coming', 'searching'].includes(this.phase); },

    update(dt) {
      if (this.phase === 'absent' || KT.state.cutscene) return;
      this.secondsLeft -= dt;
      if (this.phase === 'searching' && !KT.Hide.isHiding()) KT.Game.jumpscare(this);
      else if (this.secondsLeft <= 0) this.startNextPhase();
    },
    startNextPhase() {
      if (this.phase === 'coming') this.enterBooth();
      else if (this.phase === 'searching') this.giveUp();
      else if (this.isCoastClear()) this.setOff();
    },
    isCoastClear() {
      const isJoeCharging = KT.Monsters.alive().some(monster => monster.isCharging);
      return !KT.Visitors.visit && !KT.Fiona.isOut() && !isJoeCharging && !KT.state.powerOut;
    },

    setOff() {
      this.phase = 'coming';
      this.secondsLeft = config().warningSeconds;
      KT.state.holdMonsters++;
      KT.Voices.say('shane:coming', { side: config().side });
      this.buyEveryoneARound();
      KT.toast(config().warning, 'big');
      KT.Hide.urge();
    },
    buyEveryoneARound() {
      const thirsty = KT.Monsters.alive().filter(monster => monster.atDoorSide);
      thirsty.forEach(monster => monster.sendToStage());
      if (thirsty.length) KT.toast(config().roundLine);
    },

    enterBooth() {
      if (!KT.Hide.isHiding()) {
        KT.Game.jumpscare(this);
        return;
      }
      this.phase = 'searching';
      this.secondsLeft = config().searchSeconds;
      KT.Voices.say('shane:looking');
      KT.Hide.showSearcher(this);
    },
    giveUp() {
      this.goBackToBar();
      KT.Hide.comeOutForFree();
      KT.Voices.say('shane:leave');
      KT.toast(U.pick(config().leaveLines));
      KT.bus.emit('monster:hidden', { monster: this });
    },
    goBackToBar() {
      this.phase = 'drinking';
      this.secondsLeft = U.range(config().nextVisit);
      KT.state.holdMonsters--;
    },
    sendToStage() { this.goBackToBar(); },   // god mode

    room() {
      if (this.phase === 'drinking') return 'bar';
      return this.phase === 'coming' && !this.isInDoorway() ? 'hallway' : null;
    },
    isInDoorway() { return this.phase === 'coming' && this.secondsLeft <= config().inDoorwaySeconds; },
    camSprites(room) {
      if (this.room() !== room) return [];
      return [{ key: 'shane', art: 'shane', mood: room === 'hallway' ? 'sing' : 'idle', title: this.name, ...config().spots[room] }];
    },
    doorSprites(side) {
      if (side !== config().side || !this.isInDoorway()) return [];
      return [{ key: 'shane', art: 'shane', mood: 'door', title: this.name, x: 46, y: 104, h: 98, z: 210 }];
    },
    artFor: nightConfig => (nightConfig.shane ? ['shane'] : [])
  };
})();
