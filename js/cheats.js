// CHEATS, for the owner. Pause (P), click the word PAUSED five times, then type
// one of the COMMANDS below. `god` and `power` stay on until you type them again
// or reload. A night you cheated on scores 0, so your real best scores are safe.
(function () {
  'use strict';
  const KT = window.KT;
  const CLICKS_TO_OPEN = 5;
  const CLICK_WINDOW_MS = 3000;
  const element = id => document.getElementById(id);
  const onOff = isOn => (isOn ? 'ON' : 'OFF');

  const COMMANDS = {
    win() {
      KT.Game.win();
      return 'You win.';
    },
    god() {
      Cheats.isInvincible = !Cheats.isInvincible;
      return `Nobody can get you: ${onOff(Cheats.isInvincible)}`;
    },
    power() {
      if (KT.state.powerOut) return 'Too late, the power is already dead.';
      Cheats.hasEndlessPower = !Cheats.hasEndlessPower;
      KT.state.power = 100;
      return `Endless power: ${onOff(Cheats.hasEndlessPower)}`;
    },
    items() {
      KT.state.inventory = Array(KTConfig.settings.inventorySlots).fill('goldenTicket');
      KT.Items.renderInventory();
      KT.Items.addCap();
      return 'Golden tickets and a cap.';
    },
    hour() {
      const { hourSeconds } = KTConfig.settings;
      KT.state.t = (KT.state.hour + 1) * hourSeconds;
      return 'Skipped to the next hour.';
    },
    unlock() {
      const progress = KT.Progress.get();
      progress.unlocked = KTConfig.nights.length;
      KT.Progress.save(progress);
      return 'Every night is unlocked.';
    },
    night(number) {
      const night = KT.Game.nightCfg(Number(number));
      if (!night || !night.playable) return 'No such night.';
      KT.Game.quit();
      KT.Game.startNight(night.id);
      return `Starting ${night.name}.`;
    }
  };
  const LEAVE_THE_SCORE_ALONE = ['unlock', 'night'];

  const Cheats = (KT.Cheats = {
    isInvincible: false,
    hasEndlessPower: false,

    init() {
      let clicks = [];
      element('pause-title').addEventListener('click', ({ timeStamp }) => {
        clicks = clicks.filter(earlier => timeStamp - earlier < CLICK_WINDOW_MS).concat(timeStamp);
        if (clicks.length >= CLICKS_TO_OPEN) this.openBox();
      });
      element('cheat-box').addEventListener('submit', event => {
        event.preventDefault();
        this.submit();
      });
      element('cheat-input').addEventListener('keydown', event => event.stopPropagation());   // typing isn't playing
    },
    openBox() {
      element('cheat-box').classList.add('on');
      element('cheat-input').focus();
    },
    submit() {
      const input = element('cheat-input');
      element('cheat-reply').textContent = this.run(input.value);
      input.value = '';
    },
    run(text) {
      const [name, argument] = text.trim().toLowerCase().split(/\s+/);
      if (!Object.hasOwn(COMMANDS, name)) return 'Nope.';
      if (!LEAVE_THE_SCORE_ALONE.includes(name)) KT.state.hasCheated = true;
      return COMMANDS[name](argument);
    },
    isCheating() { return !!KT.state.hasCheated || this.isInvincible || this.hasEndlessPower; },

    saveFrom(monster) {
      monster.sendToStage();
      KT.toast(`${monster.name} had you. God mode.`);
    }
  });
})();
