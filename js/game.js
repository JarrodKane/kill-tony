// =====================================================================
// GAME LOOP: night setup, clock, stream power, win/lose, keys, debug.
// =====================================================================
(function () {
  'use strict';
  const KT = window.KT, U = KT.util;
  const S = () => KTConfig.settings;
  const $ = id => document.getElementById(id);

  // Sounds worth preloading every night (so missing files are detected early).
  const CORE_SOUNDS = ['redban_scream', 'jumpscare', 'kitten_meow', 'bear_roar', 'hide', 'footsteps', 'donnell_knock', 'werewolf_howl', 'werewolf_gallop', 'fiona_horn', 'gargle', 'door_close',
    'door_bang', 'item_throw', 'item_pickup', 'six_am', 'pat_giggle', 'task_complete', 'mess_clean',
    'edit_bell', 'edit_laugh', 'edit_band', 'edit_bucket', 'edit_wrong', 'walk_on', 'crowd_laugh', 'joke_groan',
    ];

  const Game = (KT.Game = {
    running: false,
    speed: 1,
    last: 0,

    init() {
      const q = new URLSearchParams(location.search);
      this.debug = S().debug || q.has('debug');
      if (q.get('speed')) this.speed = parseFloat(q.get('speed')) || 1;
      if (this.debug) document.body.classList.add('debug');
      Toons.Stage.play({ mouthOf: toon => KT.LipSync.mouthOf(toon) });
      KT.Cameras.init();
      KT.Office.init();
      KT.Hide.init();
      KT.BandButton.init();
      KT.Screens.init();
      KT.Cheats.init();
      KT.Art.applyStatic(document.getElementById('screen-title'));
      this.bindKeys();
      this.keepFocusOffButtons();
      this.fit();
      new ResizeObserver(() => this.fit()).observe($('viewport'));
      $('btn-full').addEventListener('click', () => this.fullscreen());
      this.fullscreenOnMenuTaps();
      $('pause-btn').addEventListener('click', event => {
        event.stopPropagation();
        this.pause(true);
      });
      // iPhones stop the sound after a call or an app switch, and only a tap brings it back.
      document.addEventListener('pointerup', () => { if (this.running && !KT.state.paused) KT.Sound.unlock(); });
      const autoPause = () => { if (this.running && KT.state && !KT.state.over && !KT.state.paused) this.pause(true); };
      document.addEventListener('visibilitychange', () => { if (document.hidden) autoPause(); });
      window.addEventListener('blur', autoPause);
      // If something breaks, say so instead of freezing silently.
      window.addEventListener('error', e => {
        if (!this._errShown) { this._errShown = true; KT.toast('Something glitched (not on purpose). If the game gets stuck, reload the page.', 'big'); }
        console.error(e.error || e.message);
      });
      requestAnimationFrame(t => this.frame(t));
      KT.Screens.show('title');
      if (q.get('night')) this.startNight(parseInt(q.get('night'), 10));
    },

    fit() {
      const { clientWidth, clientHeight } = $('viewport');
      const s = Math.min(clientWidth / 1600, clientHeight / 900);
      $('game').style.transform = `scale(${s})`;
      document.body.classList.toggle('small', s < 0.62);
      document.body.classList.toggle('touch', matchMedia('(pointer: coarse)').matches);
      document.body.classList.toggle('installed', this.installed());
      document.body.classList.toggle('iphone-browser', /iPhone|iPod/.test(navigator.userAgent) && !this.installed());
    },
    installed() {
      return navigator.standalone || matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;
    },
    // Phone browsers keep their bars on screen in landscape, so a menu tap takes the game fullscreen.
    fullscreenOnMenuTaps() {
      $('screens').addEventListener('click', event => {
        const phone = document.body.classList.contains('touch') && !this.installed();
        if (phone && !document.fullscreenElement && event.target.closest('[data-go], .night-card')) this.fullscreen({ quiet: true });
      }, true);   // capture: the menu buttons stop their clicks from bubbling
    },
    fullscreen({ quiet = false } = {}) {
      const el = document.documentElement;
      const req = el.requestFullscreen || el.webkitRequestFullscreen;
      if (!req) { if (!quiet) KT.toast('Your browser can\'t go fullscreen. On iPhone: Share → Add to Home Screen.'); return; }
      Promise.resolve(req.call(el)).then(() => {
        if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {});
      }).catch(() => {});
    },

    nightCfg(n) { return KTConfig.nights.find(x => x.id === n); },

    artFor(nc) {
      const ids = ['office', 'door', 'lucia_toy', 'cap_rack', 'reddit_pc', 'poster_eva', 'poster_dxd', 'nicole', 'adam_sing', 'stage_spotlight', 'fiona', 'redban'];
      KT.Tasks.messKinds(nc.id).forEach(m => ids.push(m.art));
      Object.values(KTConfig.rooms).forEach(r => {
        ids.push(r.art);
        if (r.boothDoor) ids.push(r.boothDoor.shutArt);
        (r.overlays || []).forEach(o => ids.push(o.art));
      });
      return ids.concat(KT.Endings.artFor(nc), KT.Monsters.artFor(nc), KT.Shane.artFor(nc), KT.Visitors.artFor(nc), [KTConfig.dmadness.art, nc.star], KT.Items.artFor(), KT.Events.artFor());
    },

    async startNight(n) {
      const nc = this.nightCfg(n);
      if (!nc || !nc.playable) return;
      KT.Sound.unlock();
      KT.Sound.stopAll();
      KT.playSound('night_start');
      this.running = false;
      KT.Screens.show('loading');
      await KT.Art.preload(this.artFor(nc));
      KT.Sound.preload(CORE_SOUNDS.concat(KT.Events.soundsFor(), KT.Voices.soundsFor(nc)));

      KT.bus.clearNight();
      KT.clearTimers();
      KT.state = {
        night: n, nightCfg: nc,
        t: 0, hour: 0,
        power: S().power.start, powerOut: false,
        camsUp: false, cam: S().camera.startRoom,
        doors: { left: false, right: false },
        mods: { powerDrain: 1 },
        toggles: {}, fuzz: {}, flags: {},
        over: false, paused: false,
        holdMonsters: 0, frameDrain: 0,
        cutscene: false, pcOpen: false, pcReadyAt: 0,
        inventory: [], caps: [], capUntil: -1, cutterRewards: 0
      };
      KT.Art.applyStatic();
      KT.Stats.reset();
      KT.clearHud();
      KT.PC.reset();
      KT.Fiona.setupNight(nc);
      KT.Shane.setupNight(nc);
      KT.DMadness.setupNight();
      KT.Visitors.setupNight(nc);
      KT.Heidi.setupNight();
      KT.Monsters.setupNight(nc);
      KT.Bucket.setupNight(nc);
      KT.Overheard.setupNight();
      KT.Items.setupNight(nc);
      KT.Events.setupNight(nc);
      KT.Tasks.setupNight(nc);
      KT.Cameras.setupNight(nc);
      KT.Office.setupNight(nc);
      KT.Hide.reset();
      KT.BandButton.setupNight(nc);
      $('game').dataset.night = n;
      $('game').classList.remove('armed', 'disguised', 'cams-up', 'pc-up', 'outage');
      this.updateHud();

      KT.Screens.intro(nc, () => {
        if (KT.state.night !== n) return;
        KT.Screens.hideAll();
        this.running = true;
        this.last = performance.now();
        KT.bus.emit('night:start', nc);
        if (document.hidden) this.pause(true);
      });
    },

    frame(ts) {
      requestAnimationFrame(t => this.frame(t));
      const dtReal = Math.min(0.1, Math.max(0, (ts - (this.last || ts)) / 1000));
      this.last = ts;
      const st = KT.state;
      if (!this.running || !st || st.paused || st.over) return;
      this.update(dtReal * this.speed);
    },

    // Like on the show: the kitten means time's nearly up.
    meow() {
      KT.playSound('kitten_meow');
      KT.subtitle('*meow*');
    },

    update(dt) {
      const st = KT.state, s = S();
      st.t += dt;
      const hs = s.hourSeconds;
      const hour = Math.min(s.hoursPerNight, Math.floor(st.t / hs));
      if (hour !== st.hour) {
        st.hour = hour;
        KT.bus.emit('hour', hour);
        const isLastHour = hour === s.hoursPerNight - 1;
        if (isLastHour) this.meow();
        else if (hour < s.hoursPerNight) KT.playSound('hour_chime', { volume: 0.4 });
      }
      if (st.t >= hs * s.hoursPerNight) { this.win(); return; }

      st.frameDrain = 0;
      KT.runTimers();
      if (st.over) return;
      KT.Fiona.update(dt);
      KT.Shane.update(dt);
      if (st.over) return;
      KT.Monsters.update(dt);
      if (st.over) return;
      KT.Visitors.update(dt);
      KT.DMadness.update(dt);
      KT.Heidi.update(dt);
      KT.Items.update(dt);
      KT.Events.update(dt);
      if (st.over) return;
      this.updatePower(dt);
      KT.Office.update(dt);
      KT.Cameras.update(dt);
      KT.Overheard.update(dt);
      KT.PC.update(dt);
      KT.Tasks.update(dt);
      KT.Hide.update();
      this.updateHud();
      if (this.debug) this.updateDebug();
    },

    // ------------------------------------------------ stream power
    drainPerSecond() {
      const st = KT.state, p = S().power;
      let d = p.baseDrain + (st.camsUp ? p.cameraDrain : 0) +
        (st.doors.left ? p.doorDrain : 0) + (st.doors.right ? p.doorDrain : 0) + st.frameDrain;
      return d * (st.nightCfg.powerDrainMult || 1) * (st.mods.powerDrain != null ? st.mods.powerDrain : 1);
    },
    usageBars() {
      const st = KT.state;
      return 1 + (st.camsUp ? 1 : 0) + (st.doors.left ? 1 : 0) + (st.doors.right ? 1 : 0) + (st.frameDrain > 0 ? 1 : 0);
    },
    updatePower(dt) {
      const st = KT.state;
      if (st.powerOut || KT.Cheats.hasEndlessPower) return;
      st.power = Math.max(0, st.power - this.drainPerSecond() * dt);
      if (st.power <= 0) this.powerOut();
    },
    addPower(n) {
      const st = KT.state;
      if (!st || st.powerOut || KT.Cheats.hasEndlessPower) return;
      st.power = U.clamp(st.power + n, 0, 100);
      if (st.power <= 0) this.powerOut();
    },
    powerOut() {
      const st = KT.state;
      if (st.powerOut) return;
      st.powerOut = true;
      KT.Office.powerOut();
      KT.playSound('power_down');
      KT.toast('STREAM POWER DEAD. The doors are dead. Listen for footsteps, then HIDE.', 'big');
      KT.PowerOutVisits.start();
    },

    // ------------------------------------------------ end states
    endNight() {
      KT.state.over = true;
      this.running = false;
      KT.Hide.comeOut();
      KT.Office.forceCamsDown();
      KT.PC.close();
      KT.Office.endCutscene();
      KT.Voicemail.stop();
      KT.Sound.stopAll();
    },
    jumpscare(m) {
      if (KT.state.over) return;
      if (KT.Cheats.isInvincible) {
        KT.Cheats.saveFrom(m);
        return;
      }
      this.endNight();
      KT.Screens.jumpscare(m, () => KT.Screens.gameOver(m));
    },
    win() {
      const st = KT.state;
      if (st.over) return;
      this.endNight();
      const prog = KT.Progress.get();
      const sc = KT.Stats.score(true);
      prog.wins[st.night] = true;
      prog.unlocked = Math.max(prog.unlocked, st.night + 1);
      prog.best = prog.best || {};
      const prevBest = prog.best[st.night] || 0;
      if (sc.total > prevBest) prog.best[st.night] = sc.total;
      KT.Progress.save(prog);
      KT.Screens.win(st.nightCfg, sc, prevBest);
    },
    pause(on) {
      const st = KT.state;
      if (!st || st.over || !this.running) return;
      st.paused = on;
      if (on) {
        KT.Sound.pauseAll();
        KT.Screens.show('pause');
        return;
      }
      KT.Sound.resumeAll();
      KT.Screens.hideAll();
      this.last = performance.now();
    },
    quit() { this.endNight(); },

    // ------------------------------------------------ HUD
    updateHud() {
      const st = KT.state;
      U.setText($('clock-time'), U.hourLabel(Math.min(st.hour, 6)));
      U.setText($('clock-night'), st.nightCfg.name);
      U.setText($('clock-up'), KT.Bucket.upNowText());
      const pw = Math.ceil(st.power);
      U.setText($('power-value'), pw + '%');
      U.setStyle($('power-fill'), 'width', (Math.round(st.power * 2) / 2) + '%');
      $('power').classList.toggle('low', st.power < 20);
      $('power').classList.toggle('buffed', (st.mods.powerDrain || 1) < 1);
      const u = this.usageBars();
      const bars = $('usage').children;
      for (let i = 0; i < bars.length; i++) bars[i].classList.toggle('on', i < u);
      $('cam-toggle').classList.toggle('active', st.camsUp);
      $('game').classList.toggle('armed', st.inventory.length > 0);
      const lbl = st.camsUp ? '▼ CLOSE CAMERAS' : '▲ CAMERAS';
      if ($('cam-toggle-label').textContent !== lbl) $('cam-toggle-label').textContent = lbl;
    },

    // ------------------------------------------------ input
    bindKeys() {
      window.addEventListener('keydown', e => {
        const st = KT.state;
        const isShortcut = e.metaKey || e.ctrlKey || e.altKey;
        if (!st || !this.running || e.repeat || isShortcut) return;
        const k = e.key.toLowerCase();
        if (k === 'p' || (k === 'escape' && !st.pcOpen)) { this.pause(!st.paused); return; }
        if (st.paused || st.over) return;
        if (k === 'escape' && st.pcOpen) { KT.PC.close(); return; }
        if (k === ' ' || k === 's') { e.preventDefault(); KT.Office.toggleCams(); }
        else if (k === 'h') KT.Hide.toggle();
        else if (k === 'a' || k === 'arrowleft') KT.Office.toggleDoor('left');
        else if (k === 'd' || k === 'arrowright') KT.Office.toggleDoor('right');
        else if (k === 'c') { KT.input('desk:caprack'); KT.Items.wearCap(); }
        else if (k === 'b') KT.BandButton.press();
        else if (/^[1-4]$/.test(k)) KT.Items.use(parseInt(k, 10) - 1);
        else if (k === 'e') KT.PC.toggle();
        else if (k === 'q' && st.pcOpen) KT.PC.close();
        else if (this.debug) this.debugKey(k);
      });
    },

    // A clicked button keeps the focus, and then Space would press it again.
    keepFocusOffButtons() {
      document.addEventListener('click', ({ target }) => {
        const button = target.closest('button');
        if (button) button.blur();
      }, true);
    },

    // ------------------------------------------------ debug (?debug)
    debugKey(k) {
      const cheat = { j: 'hour', k: 'power', i: 'items' }[k];
      if (cheat) KT.toast(KT.Cheats.run(cheat));
      if (k === ']') { this.speed = this.speed === 1 ? 6 : 1; KT.toast('Speed x' + this.speed); }
    },
    updateDebug() {
      const box = $('debug');
      if (!box._built) {
        box._built = true;
        U.el('div', 'dbg-h', box, 'DEBUG  ] speed · J +1 hour · K endless power · I items');
        box._mon = U.el('pre', '', box);
        const ev = U.el('div', 'dbg-ev', box);
        (KTConfig.events || []).forEach(e => {
          const b = U.el('button', '', ev, e.id);
          b.addEventListener('click', x => { x.stopPropagation(); KT.Events.fire(e.id, true); });
        });
      }
      const st = KT.state;
      box._mon.textContent = KT.Monsters.list.map(m =>
        `${m.id.padEnd(8)} ${m.banished ? 'BANISHED' : m.isActive() ? 'active  ' : 'waiting '} ` +
        `${(m.atDoorSide ? 'DOOR:' + m.atDoorSide : m.room || '(unseen)').padEnd(12)} ` +
        `danger ${m.danger().toFixed(2)}${m.isFrozen() ? ' FROZEN' : ''}${m.isStunned() ? ' STUN' : ''}` +
        (m.closeness != null ? ` close ${m.closeness.toFixed(2)}` : '')
      ).join('\n') + `\npower ${st.power.toFixed(1)}  drain ${this.drainPerSecond().toFixed(3)}/s  t ${st.t.toFixed(1)}`;
    }
  });

  window.addEventListener('DOMContentLoaded', () => Game.init());
})();
