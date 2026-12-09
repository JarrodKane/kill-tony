// Fiona Cauley: a friend, not a monster. She hangs out at the bar, rolls down
// the hallway to your LEFT door (no stairs that way) and parks there. Until
// she leaves, whoever turns up at that door gets sent back to the stage.
// Config: config/fiona.js. Nights with `fiona: true`.
(function () {
  'use strict';
  const KT = window.KT, U = KT.util;
  const config = () => KTConfig.fiona;
  const SPOTS = { waiting: 'bar', rolling: 'hallway', done: 'bar' };

  KT.Fiona = {
    setupNight(nightConfig) {
      this.phase = nightConfig.fiona ? 'waiting' : 'absent';
      this.secondsLeft = U.range(config().comesAfter);
    },
    update(dt) {
      if (KT.state.powerOut && this.phase !== 'absent') this.phase = 'done';
      if (this.phase === 'absent' || this.phase === 'done') return;
      this.secondsLeft -= dt;
      if (this.secondsLeft <= 0 && !this.isWaitingHerTurn()) this.startNextPhase();
    },
    // She doesn't set off while Shane is about, or barge in on a friend.
    isWaitingHerTurn() {
      return this.phase === 'waiting' ? KT.Shane.isAbout() : this.phase === 'rolling' && KT.Visitors.isAt(config().side);
    },
    startNextPhase() {
      if (this.phase === 'waiting') this.rollOver();
      else if (this.phase === 'rolling') this.parkAtDoor();
      else if (this.phase === 'guarding') this.sayGoodbye();
      else this.headBack();
    },
    rollOver() {
      this.phase = 'rolling';
      this.secondsLeft = config().rollSeconds;
    },
    parkAtDoor() {
      const { side, guardSeconds, arriveLine } = config();
      this.phase = 'guarding';
      this.secondsLeft = guardSeconds;
      KT.toast(U.fmt(arriveLine, { seconds: guardSeconds }), 'big');
      KT.playSound('fiona_horn', { pan: -0.8 });
      KT.Voices.sayAfter('fiona:arrive', { side }, () => this.isGuarding(side));
      KT.Monsters.atDoor(side).forEach(monster => this.turnAway(monster));
    },
    sayGoodbye() {
      const { side, leaveLines, goodbyeSeconds } = config();
      this.phase = 'goodbye';
      this.secondsLeft = goodbyeSeconds;
      KT.monsterLine(leaveLines, side);
      KT.Voices.say('fiona:leave', { side });
    },
    headBack() { this.phase = 'done'; },
    // Click her and she does a bit. It's just for fun.
    tellJoke(side) {
      if (this.joke && !this.joke.paused) return;
      this.joke = KT.Voices.say('fiona:joke', { side, force: true });
      if (!side) KT.Overheard.listenTo('fiona', this.joke);
    },

    isOut() { return ['rolling', 'guarding', 'goodbye'].includes(this.phase); },
    isGuarding(side) { return ['guarding', 'goodbye'].includes(this.phase) && side === config().side; },
    turnAway(monster) {
      const { side, turnAwayLines } = config();
      monster.sendToStage();
      KT.monsterLine(turnAwayLines[monster.id] || turnAwayLines.anyone, side);
      KT.bus.emit('monster:turnedAway', { monster, side });
    },

    camSprites(room) {
      if (SPOTS[this.phase] !== room) return [];
      return [Object.assign({ key: 'fiona', art: 'fiona', mood: room === 'hallway' ? 'roll' : 'idle', title: 'Fiona Cauley', onClick: () => this.tellJoke() }, config().spots[room])];
    },
    doorSprites(side) {
      if (!this.isGuarding(side)) return [];
      return [{ key: 'fiona', art: 'fiona', cls: 'friend', title: 'Fiona Cauley', x: 50, y: 102, h: 88, z: 200, onClick: () => this.tellJoke(side) }];
    }
  };
})();
