// Heidi Regina (config/events.js 'heidi'). Knock on the note on the beer fridge and
// she steps out from behind it, brings you a beer, then calms Tony down the next time
// he comes to your door.
(function () {
  'use strict';
  const KT = window.KT, E = KT.Events;
  const ART = 'heidi';

  KT.Heidi = {
    setupNight() {
      this.config = null;   // set once she's on her rounds
      this.calmingFor = 0;
    },
    stepOut(config) {
      const { room, spot, title, hideSeconds, staySeconds, walkSeconds } = config;
      E.setActive('heidi', true);
      E.addActor('heidi', { room, art: ART, mood: 'sing', cls: 'heidi-out', z: 130, title, ...spot });
      KT.Voices.say('heidi:found', { force: true });
      KT.after(staySeconds, () => E.updateActor('heidi', { cls: 'heidi-back' }));
      KT.after(staySeconds + hideSeconds, () => {
        E.removeActor('heidi');
        E.setActive('heidi', false);
        KT.Visitors.expect('heidi', walkSeconds);
        this.config = config;
      });
    },

    tonyAtDoor() {
      const tony = KT.Monsters.get('tony');
      return tony && !tony.banished && tony.atDoorSide ? tony : null;
    },
    isCalming(monster) { return this.calmingFor > 0 && monster === this.tonyAtDoor(); },
    update(dt) {
      const tony = this.config && !KT.state.powerOut && this.tonyAtDoor();
      if (!tony) this.calmingFor = 0;
      else this.calm(tony, dt);
    },
    calm(tony, dt) {
      if (!this.calmingFor) KT.Voices.sayAfter('heidi:calm', { side: tony.atDoorSide }, () => this.isCalming(tony));
      this.calmingFor += dt;
      if (this.calmingFor >= this.config.calmSeconds) this.sendTonyOffHappy(tony);
    },
    sendTonyOffHappy(tony) {
      const { tonyStaysAway, calmLine } = this.config;
      this.setupNight();
      tony.leaveHappy();
      tony.waitT = tonyStaysAway;
      KT.toast(calmLine, 'big');
    },

    doorSprites(side) {
      const tony = this.tonyAtDoor();
      if (!tony || tony.atDoorSide !== side || !this.isCalming(tony)) return [];
      return [{ key: 'heidi', art: ART, mood: 'door', cls: 'friend', title: 'Heidi Regina', x: 76, y: 112, h: 76, z: 215 }];
    }
  };

  E.defineEffect('heidi', (event, params) => {
    KT.Heidi.stepOut(params);
    E.runActions(params.actions);
  });
})();
