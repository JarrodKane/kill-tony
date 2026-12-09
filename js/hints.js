// =====================================================================
// FIRST-TIME HINTS (config/hints.js). Listens to game events and shows a
// big line + flashes the right button the first time each thing happens.
// =====================================================================
(function () {
  'use strict';
  const KT = window.KT, U = KT.util;
  const KEY = 'ktn_hints_seen_v1';
  let seen = {};
  try { seen = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { seen = {}; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(seen)); } catch (e) { /* private mode */ } };

  const Hints = (KT.Hints = {
    show(id, vars, flashEl) {
      const c = KTConfig.hints;
      if (!c || !c.enabled || seen[id] || !KT.state || KT.state.over) return;
      // don't talk over the hour card on the TV: wait for it to clear
      const hb = document.getElementById('hour-banner');
      if (hb && hb.classList.contains('on')) { setTimeout(() => this.show(id, vars, flashEl), 2000); return; }
      seen[id] = true;
      save();
      const touch = document.body.classList.contains('touch');
      const line = (touch && c.touchLines && c.touchLines[id]) || c.lines[id];
      const el = document.getElementById('hint');
      el.textContent = U.fmt(line, vars || {});
      el.classList.remove('on');
      void el.offsetWidth;
      el.classList.add('on');
      clearTimeout(this._t);
      this._t = setTimeout(() => el.classList.remove('on'), c.seconds * 1000);
      KT.playSound('achievement', { volume: 0.4 });
      if (flashEl) this.ring(flashEl, c.seconds);
    },
    // A pulsing ring drawn over the thing to use. Only its opacity animates,
    // which the GPU handles without repainting the page (smooth on phones).
    ring(target, seconds) {
      const game = document.getElementById('game');
      const g = game.getBoundingClientRect(), r = target.getBoundingClientRect();
      const k = g.width / 1600;
      if (!k || !r.width) return;
      const ring = U.el('div', 'nag-ring', document.getElementById('hud'));
      Object.assign(ring.style, {
        left: ((r.left - g.left) / k - 8) + 'px', top: ((r.top - g.top) / k - 8) + 'px',
        width: (r.width / k + 16) + 'px', height: (r.height / k + 16) + 'px'
      });
      setTimeout(() => ring.remove(), seconds * 1000);
    },
    reset() { seen = {}; save(); },
    hide() { clearTimeout(this._t); document.getElementById('hint').classList.remove('on'); }
  });

  const $ = id => document.getElementById(id);
  const sideVars = side => ({ side: side.toUpperCase(), key: side === 'left' ? 'A' : 'D' });

  // The start hint comes after the voicemail (or straight away if there isn't one).
  KT.bus.on('night:start', nc => {
    const vm = KTConfig.voicemail;
    if (!(vm && vm.enabled && vm.nights[nc.id])) setTimeout(() => Hints.show('start', {}, $('todo')), 1200);
  });
  KT.bus.on('voicemail:end', () => setTimeout(() => Hints.show('start', {}, $('todo')), 400));
  KT.bus.on('monster:atDoor', ({ monster, side }) => {
    if (monster.id === 'donnell') Hints.show('donnell', sideVars(side));
    else if (monster.id === 'tony') Hints.show('tony', sideVars(side), $('cam-toggle'));
    else Hints.show('atDoor', Object.assign({ name: monster.name }, sideVars(side)), $('door-btn-' + side));
  });
  KT.bus.on('monster:restless', () => Hints.show('roganRestless', {}, $('cam-toggle')));
  KT.bus.on('monster:charging', ({ side }) => Hints.show('roganCharge', sideVars(side), $('door-btn-' + side)));
  KT.bus.on('dedrick:gargle', ({ side }) => {
    Hints.show('gargle', sideVars(side), $('door-btn-' + side));
  });
  KT.bus.on('monster:blocked', () => setTimeout(() => Hints.show('hide', {}, $('hide-btn')), 3000));
  KT.bus.on('task:done', id => {
    const st = KT.state;
    if (id !== 'reddit' && st && st.inventory.length) {
      const d = KTConfig.items[st.inventory[st.inventory.length - 1]];
      setTimeout(() => Hints.show('firstItem', { item: d.name.toLowerCase() }, $('inventory')), 1500);
    }
  });
  KT.bus.on('monster:atDoor', ({ monster }) => {
    if (monster.id === 'frankie') setTimeout(() => Hints.show('frankie', {}, $('pc')), 6000);
  });
  // polled checks
  setInterval(() => {
    const st = KT.state;
    if (!st || st.over || st.paused || !KT.Game.running) return;
    if (st.power < 30) Hints.show('lowPower', {}, $('power'));
    const pat = KT.Monsters.get('pat');
    if (pat && st.camsUp && st.cam === pat.room && pat.closeness > 0.35) Hints.show('patWatch');
  }, 500);
})();
