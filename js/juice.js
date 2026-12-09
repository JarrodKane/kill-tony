// =====================================================================
// JUICE: feedback that makes things feel good. Nothing here changes the
// rules; it only reacts to game events.
//   - BONK! burst + shake when a throw lands, "boing" when it bounces
//   - door slam shake
//   - hour banner ("2 AM") on the hour
//   - heartbeat + red pulse when stream power is low
//   - ambience loop (pauses with the game)
//   - earned items fly up into the item bar
//   - click sounds on menu buttons
// =====================================================================
(function () {
  'use strict';
  const KT = window.KT, U = KT.util;
  const $ = id => document.getElementById(id);
  const HIT_WORDS = ['BONK!', 'POW!', 'THWACK!', 'BAP!', 'ROASTED!', 'BOOM!'];

  function shake(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    setTimeout(() => el.classList.remove(cls), 450);
  }

  // Throw lands
  KT.bus.on('item:used', ({ side, type }) => {
    if (!side) return;
    setTimeout(() => {
      const door = $('doorway-' + side);
      const fx = U.el('div', 'hit-fx', $('office'));
      fx.style.left = (door.offsetLeft + door.offsetWidth / 2) + 'px';
      fx.style.top = (door.offsetTop + door.offsetHeight * 0.35) + 'px';
      U.el('div', 'hit-burst', fx);
      U.el('div', 'hit-word', fx, type === 'goldenTicket' ? 'GONE!' : U.pick(HIT_WORDS));
      setTimeout(() => fx.remove(), 900);
      KT.playSound('item_hit', { pan: side === 'left' ? -0.6 : 0.6 });
      shake($('office'), 'shake-s');
    }, 380);
  });
  KT.bus.on('item:bounced', ({ side }) => {
    setTimeout(() => {
      const door = $('doorway-' + side);
      const fx = U.el('div', 'hit-fx bounce', $('office'));
      fx.style.left = (door.offsetLeft + door.offsetWidth / 2) + 'px';
      fx.style.top = (door.offsetTop + door.offsetHeight * 0.35) + 'px';
      U.el('div', 'hit-word', fx, '*boing*');
      setTimeout(() => fx.remove(), 900);
    }, 380);
  });

  // Door slam
  KT.bus.on('door', ({ closed }) => { if (closed) shake($('office'), 'shake-xs'); });

  // Hour banner
  KT.bus.on('hour', h => showHour(h, 0));
  function showHour(h, tries) {
    const st = KT.state;
    if (!st || st.over || h <= 0 || h >= KTConfig.settings.hoursPerNight) return;
    // a hint box is up over the TV: wait for it (a few seconds at most)
    if (tries < 8 && $('hint').classList.contains('on')) { setTimeout(() => showHour(h, tries + 1), 600); return; }
    const b = $('hour-banner');
    b.innerHTML = '';
    U.el('div', 'hb-time', b, U.hourLabel(h));
    U.el('div', 'hb-sub', b, hourLine(h));
    clearTimeout(b._t);
    b.classList.add('on');
    b._t = setTimeout(() => b.classList.remove('on'), 2600);
  }

  function hourLine(hour) {
    const lines = KT.state.nightCfg.hourLines || {};
    return lines[hour] || (hour === 5 ? 'One more hour. Hold on.' : `${6 - hour} hours to go`);
  }

  // Earned item flies into the bar
  KT.bus.on('task:done', id => {
    const st = KT.state;
    if (id === 'reddit' || !st || !st.inventory.length) return;   // a roast pays nothing
    const d = KTConfig.items[st.inventory[st.inventory.length - 1]];
    const slot = $('inventory').children[st.inventory.length - 1];
    if (!d || !slot) return;
    const img = U.el('img', 'fly-item', $('hud'));
    img.src = KT.Art.url(d.art);
    const tx = slot.offsetLeft + $('inventory').offsetLeft - $('inventory').offsetWidth / 2 + 37 - 800;
    img.style.setProperty('--tx', tx + 'px');
    setTimeout(() => img.remove(), 900);
  });

  // Low power heartbeat + ambience (polled; cheap)
  let beatT = 0, ambOn = false;
  setInterval(() => {
    const st = KT.state;
    const live = st && KT.Game.running && !st.over && !st.paused;
    const low = live && !st.powerOut && st.power < 15;
    document.body.classList.toggle('low-power', !!low);
    if (low) {
      beatT -= 0.25;
      if (beatT <= 0) { beatT = st.power < 7 ? 0.6 : 1.0; KT.playSound('heartbeat', { volume: 0.7 }); }
    }
    if (live && !ambOn && !st.powerOut) { ambOn = true; KT.playSound('ambience', { loop: true, volume: 0.35 }); }
    if ((!live || st.powerOut) && ambOn) { ambOn = false; KT.stopSound('ambience'); }
  }, 250);

  // Menu click sounds
  document.addEventListener('click', e => {
    if (e.target.closest('.menu button, .back, .night-card, .pc-icon, .todo-row')) KT.playSound('ui_click', { volume: 0.5 });
  }, true);
})();
