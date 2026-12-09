// Hiding under the desk (H). Tuning: KTConfig.hide in config/settings.js.
(function () {
  'use strict';
  const KT = window.KT, U = KT.util;
  const config = () => KTConfig.hide;
  const element = id => document.getElementById(id);

  // ---------------------------------------------------------------- what the player sees
  const HideView = {
    reset() {
      element('game').classList.remove('hiding', 'hide-now');
      element('hide-feet').innerHTML = '';
      element('hide-can').style.display = '';
    },
    duckDown() {
      element('game').classList.add('hiding');
      this.stopUrgingToHide();
      KT.playSound('hide', { volume: 0.7 });
    },
    standUp() {
      element('game').classList.remove('hiding');
      element('hide-feet').innerHTML = '';
    },
    urgeToHide() { element('game').classList.add('hide-now'); },
    stopUrgingToHide() { element('game').classList.remove('hide-now'); },

    walkFeetPast(monster) {
      const feetLayer = element('hide-feet');
      if (feetLayer.querySelector(`[data-id="${monster.id}"]`)) return;
      const feet = KT.Art.picture(monster.art(), monster.atDoorSide === 'right' ? 'from-right' : 'from-left', feetLayer);
      Object.assign(feet.dataset, { id: monster.id, detail: 3 });
      feet.addEventListener('animationend', () => feet.remove());
      KT.playSound('footsteps', { volume: 0.9 });
    },

    renderButton() {
      const wait = Math.ceil(Hide.secondsUntilReady());
      const idleLabel = wait > 0 ? `HIDE ${wait}s` : 'HIDE';
      U.setText(element('hide-label'), Hide.isHiding() ? 'GET OUT' : idleLabel);
      element('hide-btn').classList.toggle('wait', !Hide.isHiding() && wait > 0);
    },
    renderBreath() {
      const percent = Math.max(0, Hide.breathLeft() / config().breathSeconds * 100);
      U.setStyle(element('hide-breath'), 'width', percent.toFixed(1) + '%');
    }
  };

  // ---------------------------------------------------------------- the rules
  const Hide = (KT.Hide = {
    init() {
      element('hide-btn').addEventListener('click', event => {
        event.stopPropagation();
        this.toggle();
      });
      element('hide-can').addEventListener('click', event => {
        event.stopPropagation();
        element('hide-can').style.display = 'none';
        KT.input('desk:undercan');
      });
    },
    reset() {
      KT.state.hiding = false;
      KT.state.hideReadyAt = 0;
      HideView.reset();
      HideView.renderButton();
    },
    update() {
      if (this.isHiding() && this.breathLeft() <= 0) this.runOutOfBreath();
      if (this.isHiding()) HideView.renderBreath();
      HideView.renderButton();
    },

    isHiding() { return !!(KT.state && KT.state.hiding); },
    // While Shane is about you can always hide, for as long as it takes.
    breathLeft() { return KT.Shane.isAbout() ? config().breathSeconds : config().breathSeconds - (KT.state.t - KT.state.hidingSince); },
    secondsUntilReady() { return KT.Shane.isAbout() ? 0 : Math.max(0, KT.state.hideReadyAt - KT.state.t); },
    canHide() {
      const { over, paused, cutscene, hiding } = KT.state;
      return !over && !paused && !cutscene && !hiding;
    },
    // In a power-out it's too dark for anyone to find you, even William.
    worksOn(monster) {
      return this.isHiding() && (KT.state.powerOut || !config().immune.includes(monster.id));
    },

    toggle() {
      if (!KT.state) return;
      if (this.isHiding()) this.comeOut();
      else if (this.secondsUntilReady() > 0) this.refuse();
      else if (this.canHide()) this.duckUnderDesk();
    },
    refuse() { KT.toast(`Still catching your breath (${Math.ceil(this.secondsUntilReady())}s).`, 'hint'); },
    duckUnderDesk() {
      KT.Office.forceCamsDown();
      KT.PC.close();
      KT.state.hiding = true;
      KT.state.hidingSince = KT.state.t;
      HideView.duckDown();
      this.warnIfPointless();
    },
    warnIfPointless() {
      const searcher = KT.Monsters.atOpenDoors().find(monster => !this.worksOn(monster));
      if (searcher) KT.toast(`${searcher.name} always looks under the desk. GET OUT OF THERE!`, 'big');
    },
    comeOut() {
      if (!this.isHiding()) return;
      KT.state.hiding = false;
      KT.state.hideReadyAt = KT.state.t + config().cooldown;
      HideView.standUp();
    },
    urge() { if (!this.isHiding()) HideView.urgeToHide(); },
    comeOutForFree() {
      this.comeOut();
      KT.state.hideReadyAt = 0;
    },
    runOutOfBreath() {
      this.comeOut();
      KT.toast('*GASP* You had to come up for air.');
    },

    showSearcher(monster) { HideView.walkFeetPast(monster); },
    giveUpSearch(monster) {
      const side = monster.atDoorSide;
      if (side) {
        monster.leaveDoor();
        monster.onFooled(side);
      }
      KT.toast(U.fmt(U.pick(config().lostLines), { name: monster.name }));
      KT.bus.emit('monster:hidden', { monster, side });
    }
  });

  // ---------------------------------------------------------------- power-out
  // The doors are dead, so visitors come one after another: footsteps, then
  // a few seconds to hide. They come faster than your breath does.
  KT.PowerOutVisits = {
    start() {
      KT.state.hideReadyAt = 0;
      this.scheduleNext(KTConfig.settings.power.outageDelay);
    },
    scheduleNext(delayRange) { KT.after(U.range(delayRange), () => this.announceVisitor()); },
    announceVisitor() {
      const visitor = KT.Monsters.mostDangerous();
      if (!visitor) {
        KT.toast('...nobody came. Lucky.');
        return;
      }
      KT.playSound('footsteps');
      KT.subtitle('*footsteps*', visitor.side || 'left');
      if (!Hide.isHiding()) this.warnPlayer();
      KT.after(config().outageWarning, () => this.searchBooth(visitor));
    },
    warnPlayer() {
      if (Hide.secondsUntilReady() > 0) {
        KT.toast('Someone is in the booth. You can\'t hold your breath again yet...', 'big');
        return;
      }
      KT.toast('Someone is in the booth. HIDE!', 'big');
      HideView.urgeToHide();
    },
    searchBooth(visitor) {
      HideView.stopUrgingToHide();
      const neverMadeIt = visitor.banished || visitor.isHeld();
      if (!neverMadeIt) this.confront(visitor);
      if (!KT.state.over) this.scheduleNext(config().outageNext);
    },
    confront(visitor) {
      if (!Hide.isHiding()) {
        visitor.tryAttack();
        return;
      }
      Hide.showSearcher(visitor);
      Hide.giveUpSearch(visitor);
    }
  };
})();
