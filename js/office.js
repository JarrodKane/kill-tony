// =====================================================================
// OFFICE (the sound booth desk): doors, camera toggle, Lucia toy, cap stand,
// the PC (see pc.js), doorway monsters, the Adam Ray cutscene, power-out.
// =====================================================================
(function () {
  'use strict';
  const KT = window.KT, U = KT.util;
  const $ = id => document.getElementById(id);

  const Office = (KT.Office = {
    init() {
      this.root = $('office');
      this.doorways = { left: $('doorway-left'), right: $('doorway-right') };
      this.doorCache = { left: new Map(), right: new Map() };
      document.querySelectorAll('.door-btn').forEach(b => b.addEventListener('click', e => {
        e.stopPropagation();
        this.toggleDoor(b.dataset.side);
      }));
      $('lucia').addEventListener('click', e => { e.stopPropagation(); this.clickLucia(); });
      $('cap-rack').addEventListener('click', e => {
        e.stopPropagation();
        if (!KT.state || KT.state.over) return;
        KT.input('desk:caprack');
        KT.Items.wearCap();
      });
      $('monitor-hit').addEventListener('click', e => { e.stopPropagation(); KT.input('desk:monitor'); this.toggleCams(); });
      $('cam-toggle').addEventListener('click', e => { e.stopPropagation(); this.toggleCams(); });
      $('pc').addEventListener('click', e => { e.stopPropagation(); KT.input('desk:pc'); KT.PC.open(); });
    },

    setupNight() {
      const st = KT.state;
      st.doors = { left: false, right: false };
      st.doorClearedAt = {};
      ['left', 'right'].forEach(s => {
        this.doorways[s].classList.remove('closed');
        $('door-btn-' + s).classList.remove('on');
        this.doorCache[s].forEach(n => n.remove());
        this.doorCache[s].clear();
      });
      this.root.classList.remove('outage');
      st.camsUp = false;
      KT.Cameras.close();
      $('game').classList.remove('cams-up');
      this.endCutscene();
      this.renderCaps();
    },

    // Someone just left this doorway, so the next one waits a moment.
    markCleared(side) { KT.state.doorClearedAt[side] = KT.state.t; },
    wasJustCleared(side) {
      const { t, nightCfg, doorClearedAt } = KT.state;
      return t - doorClearedAt[side] < nightCfg.doorGap;
    },
    isDoorClosed(side) { return !!(KT.state && KT.state.doors[side]); },

    toggleDoor(side) {
      const st = KT.state;
      if (!st || st.over || st.powerOut || st.camsUp || st.cutscene || st.hiding) return;
      st.doors[side] = !st.doors[side];
      this.doorways[side].classList.toggle('closed', st.doors[side]);
      $('door-btn-' + side).classList.toggle('on', st.doors[side]);
      KT.playSound('door_close', { volume: 0.8, pan: side === 'left' ? -0.7 : 0.7 });
      KT.bus.emit('door', { side, closed: st.doors[side] });
    },

    toggleCams() {
      const st = KT.state;
      if (!st || st.over || st.powerOut || st.cutscene || st.hiding) return;
      if (st.pcOpen) KT.PC.close();
      st.camsUp = !st.camsUp;
      if (st.camsUp) KT.Cameras.open(); else KT.Cameras.close();
      $('game').classList.toggle('cams-up', st.camsUp);
      KT.playSound('monitor', { volume: 0.5 });
    },
    forceCamsDown() {
      const st = KT.state;
      if (st && st.camsUp) {
        st.camsUp = false;
        KT.Cameras.close();
        $('game').classList.remove('cams-up');
      }
    },

    clickLucia() {
      if (!KT.state || KT.state.over) return;
      const el = $('lucia');
      el.classList.remove('boing');
      void el.offsetWidth;
      el.classList.add('boing');
      KT.playSound('lucia_squeak', { volume: 0.6 });
      KT.input('desk:lucia');
    },

    shakeDoor(side) {
      const d = this.doorways[side];
      d.classList.remove('shake');
      void d.offsetWidth;
      d.classList.add('shake');
    },

    renderCaps() {
      const box = document.querySelector('#cap-rack .caps');
      const caps = KT.state ? KT.state.caps : [];
      const n = caps.length;
      box.innerHTML = '';
      // Next cap to wear is on the mannequin (spot 0), spares sit on the desk (spots 1-3).
      caps.slice().reverse().slice(0, 4).forEach((c, i) => {
        if (i) U.el('i', 'cap-shadow spot' + i, box);
        const img = U.el('img', 'rack-cap spot' + i, box);
        img.src = KT.Art.url(c.art);
        img.alt = img.title = c.name;
      });
      U.el('div', 'rack-count', box, n > 0 ? `CAPS ×${n}` : 'NO CAPS');
    },

    throwAnim(side, art) {
      const fx = $('fx');
      const img = U.el('img', 'thrown', fx);
      img.src = KT.Art.url(art);
      img.style.setProperty('--tx', side === 'left' ? '-560px' : '560px');
      setTimeout(() => img.remove(), 600);
    },

    powerOut() {
      const st = KT.state;
      ['left', 'right'].forEach(s => {
        if (st.doors[s]) {
          st.doors[s] = false;
          this.doorways[s].classList.remove('closed');
          $('door-btn-' + s).classList.remove('on');
        }
      });
      this.forceCamsDown();
      KT.PC.close();
      this.root.classList.add('outage');
      document.getElementById('game').classList.add('outage');
    },

    update() {
      const st = KT.state;
      ['left', 'right'].forEach(side => {
        const specs = [];
        KT.Monsters.atDoor(side).forEach((m, i) => {
          const s = m.doorSprite(side);
          if (!s) return;
          specs.push(Object.assign({
            key: 'd-' + m.id,
            x: 50 + (i ? (i % 2 ? -22 : 22) : 0), y: 112, h: 112,
            onClick: st.inventory.length ? () => KT.Items.useOn(m) : null,
            title: m.name
          }, s));
        });
        const visitors = specs.concat(KT.Fiona.doorSprites(side), KT.Shane.doorSprites(side), KT.Visitors.doorSprites(side), KT.Heidi.doorSprites(side));
        U.reconcile(this.doorways[side].querySelector('.door-actors'), visitors, this.doorCache[side]);
        this.doorways[side].classList.toggle('occupied', specs.length > 0);
      });
    },

    // ------------------------------------------------ Adam Ray cutscene
    cutscene(o) {
      const c = $('cutscene');
      c.innerHTML = '';
      c.className = 'layer on';
      KT.Hide.comeOut();
      KT.state.cutscene = true;
      U.el('div', 'wash', c);
      const adam = KT.Art.picture(o.art, 'cut-adam enter', c);
      const line = U.el('div', 'cut-line', c, o.line);
      let tg = null;
      if (o.target) {
        tg = KT.Art.picture(o.target.art(), 'cut-target', c);
      }
      KT.after(o.seconds, () => {
        adam.classList.remove('enter');
        adam.classList.add('exit');
        line.classList.add('out');
        if (tg) tg.classList.add('drag');
      });
    },
    endCutscene() {
      const c = $('cutscene');
      c.className = 'layer';
      c.innerHTML = '';
      if (KT.state) KT.state.cutscene = false;
    }
  });
})();
