// =====================================================================
// ITEMS: spawn on cameras, pick up by clicking, use from the inventory bar.
// Throwables: select (click the slot or press 1-4), then click a monster in
// a doorway. Caps go on the desk rack; click the rack to wear one.
// Add a new effect type: add a function to KT.Items.effects and use its
// name in config/items.js.
// =====================================================================
(function () {
  'use strict';
  const KT = window.KT, U = KT.util;

  const Items = (KT.Items = {
    onCams: [],
    def(type) { return KTConfig.items[type]; },

    setupNight(nightCfg) {
      const st = KT.state;
      this.cfg = nightCfg.items || {};
      this.onCams = [];
      this.uid = 0;
      this.spawned = {};
      this.lastRoom = null; // where the last item was picked up
      st.inventory = [];
      this.capBag = null;
      st.caps = [];   // looks from KTConfig.caps; the last one is on the mannequin, next to be worn
      const startCaps = nightCfg.startingCaps != null ? nightCfg.startingCaps : 1;
      for (let i = 0; i < startCaps; i++) st.caps.unshift(this.nextCap());
      st.capUntil = -1;
      for (let i = 0; i < (this.cfg.startOnCameras || 0); i++) this.spawn();
      this.spawnT = U.range(this.cfg.spawnEvery || 60);
      this.renderInventory();
    },

    update(dt) {
      this.spawnT -= dt;
      if (this.spawnT <= 0) {
        this.spawnT = U.range(this.cfg.spawnEvery || 60);
        if (this.onCams.length < (this.cfg.maxOnCameras != null ? this.cfg.maxOnCameras : 4)) this.spawn();
      }
      this.renderCapStatus();
    },

    spawn(type) {
      if (!type) {
        const w = {};
        Object.entries(this.cfg.weights || {}).forEach(([k, v]) => {
          const max = (this.cfg.maxPerNight || {})[k];
          if (max != null && (this.spawned[k] || 0) >= max) return;
          if (this.def(k)) w[k] = v;
        });
        type = U.weighted(w);
      }
      if (!type) return null;
      const free = [];
      Object.entries(KTConfig.rooms).forEach(([room, r]) => (r.itemSpots || []).forEach((s, i) => {
        // never pop in on the camera being watched, or in the room one was just found in
        if (room === this.lastRoom || (KT.state.camsUp && KT.state.cam === room)) return;
        if (!this.onCams.some(it => it.room === room && it.spot === i)) free.push({ room, i, s });
      }));
      if (!free.length) return null;
      const f = U.pick(free);
      const it = { uid: ++this.uid, type, room: f.room, spot: f.i, x: f.s.x, y: f.s.y };
      if (this.def(type).kind === 'cap') it.cap = this.nextCap();
      this.onCams.push(it);
      this.spawned[type] = (this.spawned[type] || 0) + 1;
      return it;
    },

    camSprites(room) {
      return this.onCams.filter(it => it.room === room).map(it => {
        const d = this.def(it.type);
        return {
          key: 'it-' + it.uid, art: it.cap ? it.cap.art : d.art, x: it.x, y: it.y, h: d.camHeight || 9,
          cls: 'item', z: 200, title: it.cap ? it.cap.name : d.name, onClick: () => this.pickup(it.uid)
        };
      });
    },

    pickup(uid) {
      const st = KT.state;
      const it = this.onCams.find(i => i.uid === uid);
      if (!it) return;
      const d = this.def(it.type);
      if (d.kind === 'cap') {
        this.addCap(it.cap);
      } else {
        if (st.inventory.length >= KTConfig.settings.inventorySlots) { KT.toast('Inventory full. Use something first.'); return; }
        st.inventory.push(it.type);
      }
      this.onCams = this.onCams.filter(i => i !== it);
      this.lastRoom = it.room;
      this.spawnT = U.range(this.cfg.spawnEvery || 60); // the wait for the next one starts now
      KT.playSound('item_pickup', { volume: 0.7 });
      KT.toast(`Found: ${it.cap ? it.cap.name : d.name}${d.kind === 'cap' ? ' (added to the cap rack)' : ''}`);
      this.renderInventory();
      KT.bus.emit('item:pickup', it.type);
    },

    // Click a slot (or press 1-4): Redban throws it at whoever is closest
    // to getting in. Nobody at a door = the item is kept.
    select(i) { this.use(i); },
    target(effectType) {
      const at = KT.Monsters.alive().filter(m => m.atDoorSide);
      if (!at.length) return null;
      const score = m => (m.immuneTo(effectType) ? 1000 : 0) + (KT.Office.isDoorClosed(m.atDoorSide) ? 100 : 0) + (m.attackTimer || 0);
      return at.sort((a, b) => score(a) - score(b))[0];
    },
    use(i, monster) {
      const st = KT.state;
      if (!st || st.over || st.hiding || i == null || i >= st.inventory.length) return;
      const type = st.inventory[i];
      const d = this.def(type);
      const fx = this.effects[d.effect && d.effect.type];
      if (!fx) return;
      const m = monster && monster.atDoorSide ? monster : this.target(d.effect.type);
      if (!m) { KT.toast(KTConfig.tasks.nobodyLine, 'hint'); return; }
      const side = m.atDoorSide;
      st.inventory.splice(i, 1);
      this.renderInventory();
      KT.playSound(d.sound || 'item_throw');
      KT.Office.throwAnim(m.atDoorSide, d.art);
      const jokes = (KTConfig.tasks.throwJokes || {})[type];
      if (jokes && jokes.length) KT.subtitle(U.pick(jokes), m.atDoorSide);
      if (m.immuneTo(d.effect.type)) {
        KT.toast(`The ${d.name.toLowerCase()} bounces off ${m.name}. He's not even mad. He's just William.`);
        KT.playSound('joke_groan');
        KT.bus.emit('item:bounced', { type, monster: m, side });
        return;
      }
      KT.after(0.35, () => KT.Voices.say('laugh'));
      fx(m, d.effect, d);
      KT.bus.emit('item:used', { type, monster: m, side });
    },
    useOn(monster) { if (KT.state.inventory.length) this.use(0, monster); },
    flashSlot() {
      const box = document.getElementById('inventory');
      box.classList.remove('got');
      void box.offsetWidth;
      box.classList.add('got');
    },

    // Item effects by type (config/items.js effect.type).
    effects: {
      // Knocked away from your door (like a door block), then dazed for a bit.
      stun(m, e) {
        const side = m.atDoorSide;
        if (side) { m.leaveDoor(); m.onBlocked(side); }
        m.stun(e.seconds);
        KT.toast(`${m.name} staggers off, dazed for ${e.seconds}s!`);
      },
      sendToStage(m, e) {
        m.sendToStage();
        if (e.stunSeconds) m.stun(e.stunSeconds);
        KT.toast(`${m.name} got sent back to the stage!`);
      },
      banish(m) {
        m.banish();
        KT.toast(`GOLDEN TICKET! ${m.name} is gone for the rest of the night.`, 'big');
      }
    },

    // ------------------------------------------------ caps
    // Rockstar first, then the others shuffled; refills when they've all been used.
    nextCap() {
      if (!this.capBag || !this.capBag.length) {
        const all = KTConfig.caps.slice(), first = this.capBag ? [] : [all.shift()];
        for (let i = all.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [all[i], all[j]] = [all[j], all[i]];
        }
        this.capBag = first.concat(all);
      }
      return this.capBag.shift();
    },
    // New caps queue up on the desk behind the one on the mannequin.
    addCap(cap) {
      KT.state.caps.unshift(cap || this.nextCap());
      KT.Office.renderCaps();
    },
    wearCap() {
      const st = KT.state;
      if (!st || st.over || st.hiding) return;
      const c = KTConfig.items.cap;
      if (st.t < st.capUntil) { KT.toast('You\'re already wearing a cap.'); return; }
      if (!st.caps.length) { KT.toast('No caps left. Keep an eye on the cameras for more.'); return; }
      const worn = st.caps.pop();
      st.capUntil = st.t + c.wearSeconds;
      KT.Office.renderCaps();
      KT.toast(`${worn.name} on! The next monster to reach you in ${c.wearSeconds}s will be fooled.`);
    },
    consumeDisguise(m) {
      const st = KT.state;
      const c = KTConfig.items.cap;
      if (st.t < st.capUntil && !(c.immune || []).includes(m.id)) { st.capUntil = -1; return true; }
      return false;
    },

    // ------------------------------------------------ UI
    renderInventory() {
      const st = KT.state;
      const box = document.getElementById('inventory');
      box.innerHTML = '';
      for (let i = 0; i < KTConfig.settings.inventorySlots; i++) {
        const slot = U.el('button', 'slot', box);
        U.el('span', 'key', slot, String(i + 1));
        const type = st.inventory[i];
        if (type) {
          const d = this.def(type);
          const img = U.el('img', '', slot);
          img.src = KT.Art.url(d.art);
          img.alt = d.name;
          slot.title = d.name + ': click to throw it at whoever is at your door';
          slot.addEventListener('click', e => { e.stopPropagation(); this.use(i); });
        } else slot.classList.add('empty');
      }
    },
    renderCapStatus() {
      const st = KT.state;
      const el = document.getElementById('cap-status');
      const left = st.capUntil - st.t;
      const txt = left > 0 ? `DISGUISED ${Math.ceil(left)}s` : '';
      if (el.textContent !== txt) el.textContent = txt;
      document.getElementById('game').classList.toggle('disguised', left > 0);
    },

    artFor() { return Object.values(KTConfig.items).map(d => d.art).concat(KTConfig.caps.map(c => c.art)); }
  });
})();
