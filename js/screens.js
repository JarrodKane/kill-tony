// =====================================================================
// SCREENS: title, night select, loading/intro, jumpscare, game over,
// 6am win, pause.
// =====================================================================
(function () {
  'use strict';
  const KT = window.KT, U = KT.util;
  const $ = id => document.getElementById(id);

  const TITLE_CAST = ['frankie_2', 'dedrick', 'pat_skinwalker', 'rogan', 'donnell', 'william', 'shane', 'fiona', 'dmadness'];
  const EACH_SIDE_OF_TONY = 3;
  const ROAR_RATE = 0.78;   // a deeper roar that lasts the whole jumpscare

  KT.Screens = {
    init() {
      document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', e => {
        e.stopPropagation();
        KT.Sound.unlock();
        KT.Sound.stopAll();
        KT.playSound('ui_click');   // again: stopAll just cut it off
        this.show(b.dataset.go);
      }));
      $('btn-play').addEventListener('click', () => this.speak('menu:play'));
      $('btn-how').addEventListener('click', () => this.toggleHowTo());
      $('btn-next').addEventListener('click', () => KT.Game.startNight(KT.state.night + 1));
      $('btn-retry').addEventListener('click', () => KT.Game.startNight(KT.state.night));
      document.querySelectorAll('.btn-share').forEach(b => b.addEventListener('click', () => this.share(b)));
      $('btn-resume').addEventListener('click', () => KT.Game.pause(false));
      $('btn-quit').addEventListener('click', () => { KT.Game.quit(); this.show('title'); this.speak('menu:quit'); });
    },
    speak(moment) { KT.Voices.say(moment, { force: true }); },

    show(id) {
      if (id !== 'win') this._winT = null;
      document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === 'screen-' + id));
      $('screens').classList.toggle('on', !!id);
      if (id === 'select') this.renderSelect();
      if (id === 'title') this.lineUpCast();
    },
    // Nobody from a night you haven't reached.
    toggleHowTo() {
      const { unlocked } = KT.Progress.get();
      document.querySelectorAll('#howto [data-from]').forEach(person => { person.hidden = person.dataset.from > unlocked; });
      if ($('howto').classList.toggle('on')) this.speak('menu:how');
    },
    // Tony in the middle, and somebody different around him every time. Click one to hear them.
    lineUpCast() {
      const lineup = document.querySelector('.lineup');
      const guests = U.shuffled(TITLE_CAST).slice(0, EACH_SIDE_OF_TONY * 2);
      guests.splice(EACH_SIDE_OF_TONY, 0, 'tony');
      lineup.innerHTML = '';
      guests.forEach(toon => KT.Art.picture(toon, '', lineup).addEventListener('click', () => this.speak(`seen:${toon.split('_')[0]}`)));
    },
    hideAll() { this.show(null); },

    renderSelect() {
      const prog = KT.Progress.get();
      const box = document.querySelector('#screen-select .nights');
      box.innerHTML = '';
      KTConfig.nights.forEach(n => {
        const unlocked = n.id <= prog.unlocked || n.id === 1;
        const ok = n.playable && unlocked;
        const card = U.el('button', 'night-card' + (ok ? '' : ' locked'), box);
        if (n.star) KT.Art.picture(n.star, 'n-star', card);
        U.el('div', 'n-name', card, n.name);
        if (ok) U.el('div', 'n-tag', card, n.tagline || '');
        const status = !n.playable ? 'COMING SOON' : !unlocked ? 'LOCKED' : (prog.wins[n.id] ? '✓ SURVIVED' : 'PLAY');
        U.el('div', 'n-status', card, status);
        const best = (prog.best || {})[n.id];
        if (best) U.el('div', 'n-best', card, `Best ${best.toLocaleString()}`);
        card.addEventListener('click', () => (ok ? KT.Game.startNight(n.id) : this.speak('menu:locked')));
      });
      this.renderSecrets(prog.achievements);
    },
    // Only what you've found. No list of what's left to find.
    renderSecrets(found) {
      const box = document.querySelector('#screen-select .secrets');
      const titles = Object.values(found).map(({ title }) => title);
      box.innerHTML = '';
      if (titles.length) U.el('div', 'secrets-title', box, 'SECRETS FOUND');
      titles.forEach(title => U.el('div', 'secret', box, `★ ${title}`));
    },

    intro(nc, done) {
      $('intro-time').textContent = '12 AM';
      KT.Art.show($('intro-star'), nc.star, 'door');
      $('intro-night').textContent = nc.name + (nc.tagline ? ' · ' + nc.tagline : '');
      this.show('intro');
      KT.playSound('hour_chime', { volume: 0.5 });
      KT.Voices.say(`nightIntro:${nc.id}`, { force: true });
      setTimeout(done, 2400);
    },

    jumpscare(m, done) {
      const j = $('jumpscare');
      j.innerHTML = '';
      U.el('div', 'js-static', j);
      Toons.Stage.startScare(U.el('canvas', 'scare', j), { toon: m.art(), seconds: KTConfig.settings.jumpscareSeconds });
      U.el('div', 'js-red', j);
      j.className = 'layer on m-' + m.id;
      KT.playSound('jumpscare');
      KT.playSound('bear_roar', { rate: ROAR_RATE });
      if (navigator.vibrate) try { navigator.vibrate([120, 40, 200]); } catch (e) { /* not allowed */ }
      setTimeout(() => { j.classList.add('cut'); }, KTConfig.settings.jumpscareSeconds * 1000 - 250);
      setTimeout(() => { j.className = 'layer'; j.innerHTML = ''; done(); }, KTConfig.settings.jumpscareSeconds * 1000);
    },

    // Phone share sheet if there is one, otherwise copy to the clipboard.
    share(btn) {
      const url = location.protocol.startsWith('http') ? location.origin + location.pathname : '';
      const text = (this.shareText || 'Kill Tony Nights') + (url ? ' ' + url : '');
      const done = msg => { btn.textContent = msg; setTimeout(() => { btn.textContent = 'SHARE'; }, 2000); };
      if (navigator.share && matchMedia('(pointer: coarse)').matches) {
        navigator.share({ title: 'Kill Tony Nights', text: this.shareText, url: url || undefined }).catch(() => {});
        return;
      }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => done('COPIED!'), () => done('COPY FAILED'));
      else done('COPY FAILED');
    },

    gameOver(m) {
      const st = KT.state;
      $('go-who').textContent = `${m.name} got you at ${U.hourLabel(st.hour)}.`;
      KT.Art.show($('go-art'), m.art(), 'door');
      const sc = KT.Stats.score(false), ss = st.stats;
      $('go-stats').textContent = `Jobs done ${ss.jobs} · Hits ${ss.throws} · Doors held ${ss.blocks}`;
      this.shareText = `${m.name} got me at ${U.hourLabel(st.hour)} in Kill Tony Nights 💀 Can you survive the booth?`;
      $('go-line').textContent = m.cfg.killLine || '';
      $('go-tip').textContent = U.pick(tipsUpTo(st.night));
      KT.Sound.stopAll();
      this.show('gameover');
      this.lastWords(m);
    },
    // Whoever got you has the last word, then Tony weighs in.
    lastWords(monster) {
      const { state } = KT;
      const isStillHere = () => KT.state === state && $('screen-gameover').classList.contains('on');
      const tony = () => setTimeout(() => { if (isStillHere()) KT.Voices.say('gameOver', { force: true }); }, 600);
      setTimeout(() => {
        if (!isStillHere()) return;
        const clip = KT.Voices.say(`caught:${monster.id}`, { force: true });
        if (clip && clip.addEventListener) clip.addEventListener('ended', tony, { once: true });
        else tony();
      }, 500);
    },

    offerNextNight(nightId) {
      const next = KT.Game.nightCfg(nightId);
      const isPlayable = !!next && next.playable;
      $('btn-next').style.display = isPlayable ? '' : 'none';
      if (isPlayable) $('btn-next').textContent = `PLAY ${next.name.toUpperCase()}`;
    },

    win(nc, sc, prevBest) {
      $('win-night').textContent = `${nc.name} survived. The stream lives.`;
      this.offerNextNight(nc.id + 1);
      $('win-clock').textContent = '5:59';
      const box = $('win-score');
      box.innerHTML = '';
      KT.Endings.setup(nc);
      this.show('win');
      const sixEl = document.querySelector('#screen-win .six');
      sixEl.classList.remove('rang');
      this.shareText = `I survived ${nc.name} of Kill Tony Nights 🎤 Booth Score ${sc.total.toLocaleString()} (${sc.rank.title}). Your turn:`;
      const T = this._winT = {};
      const later = (ms, fn) => setTimeout(() => { if (this._winT === T) fn(); }, ms);
      later(1100, () => {
        $('win-clock').textContent = '6:00';
        sixEl.classList.add('rang');
        KT.playSound('six_am');
        KT.Voices.say('cheer', { force: true });
      });
      // The song or the poem, then Tony gets the last word.
      later(2600, () => {
        KT.stopSound('six_am');
        const tonySignsOff = () => later(500, () => KT.Voices.say('win', { force: true }));
        KT.Endings.perform(nc, { later, whenOver: tonySignsOff });
      });
      let t = 1900;
      sc.parts.forEach(([label, pts]) => {
        later(t, () => {
          const row = U.el('div', 'score-row', box);
          U.el('span', '', row, label);
          U.el('b', '', row, '+' + pts.toLocaleString());
          KT.playSound('switch', { volume: 0.4 });
        });
        t += 280;
      });
      later(t + 200, () => {
        const tot = U.el('div', 'score-total', box);
        U.el('span', '', tot, 'BOOTH SCORE');
        const n = U.el('b', '', tot, '0');
        const t0 = performance.now();
        const tick = () => {
          if (this._winT !== T) return;
          const k = Math.min(1, (performance.now() - t0) / 700);
          n.textContent = Math.round(sc.total * k).toLocaleString();
          if (k < 1) requestAnimationFrame(tick);
        };
        tick();
      });
      later(t + 1100, () => {
        const r = U.el('div', 'score-rank', box);
        U.el('div', 'rank-title', r, sc.rank.title);
        U.el('div', 'rank-line', r, sc.rank.line);
        if (sc.total > prevBest) U.el('div', 'rank-best', r, prevBest ? 'NEW BEST!' : 'FIRST WIN!');
        else U.el('div', 'rank-best old', r, `Best: ${prevBest.toLocaleString()}`);
        KT.playSound('task_complete');
      });
    }
  };

  // By the first night they matter, so they never spoil a later one.
  const TIPS = {
    1: [
      'Tip: watching Pat makes him come closer. Check on him, then look away.',
      'Tip: hear Dedrick mumbling? He\'s on his way. Shut the door on THAT side.',
      'Tip: joke books bounce off William. Doors and the golden ticket work.',
      'Tip: Frankie hates his own subreddit. Roast him from the booth PC.',
      'Tip: cameras and doors drain stream power. Don\'t leave them on.',
      'Tip: do the jobs on the TO-DO note. Every job pays out something to throw.',
      'Tip: you can only carry two joke books. Throw one to make room for the next.',
      'Tip: press 1-4 (or click the item) and Redban throws it at whoever is closest.',
      'Tip: your first KT Cutter edit each night pays a golden ticket. Save it for William.',
      'Tip: the doors still work while you\'re on the PC. Keep an eye on them.',
      'Tip: click the cap stand to wear a cap. The next monster to reach you is fooled.',
      'Tip: press H to hide under the desk. Never on William: he always checks.',
      'Tip: power dead? Wait for the footsteps, then hide. It might get you to 6 AM.',
      'Tip: some things on the cameras react when you click them...'
    ],
    2: [
      'Tip: never shut the door on Donnell. Look at him, let him talk, and he leaves happy.',
      'Tip: when Fiona is at your left door, leave it open. Nobody gets past her. Watch the right one.'
    ],
    3: [
      'Tip: Joe Rogan needs viewers. Check the green room camera every now and then.',
      'Tip: a howl means Joe is on the werewolf. Shut the door on THAT side.'
    ],
    4: [
      'Tip: when Tony checks on you, look busy. Door open, cameras up. Never Reddit.',
      'Tip: on Night 4, look under the clock to see who Tony pulled. Nobody else is coming.',
      'Tip: nobody gets past Tony. While he\'s at your door, worry about the other one.'
    ],
    5: [
      'Tip: when Shane yells on Night 5, get under the desk (H) and stay there till he\'s gone.'
    ]
  };
  const tipsUpTo = night => Object.keys(TIPS).filter(from => from <= night).flatMap(from => TIPS[from]);
})();
