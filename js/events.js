// =====================================================================
// EVENT / EASTER EGG ENGINE: config-driven "trigger + effect".
// Triggers are defined here; scripted effects and simple actions live in
// js/eggs.js. Events themselves are listed in config/events.js.
//
// Add a trigger type:  KT.Events.defineTrigger('name', { setup, input, signal, update })
// Add an effect:       KT.Events.defineEffect('name', (ev, params) => {...})
// Add an action:       KT.Events.defineAction('name', (action) => {...})
// =====================================================================
(function () {
  'use strict';
  const KT = window.KT, U = KT.util;

  const E = (KT.Events = {
    triggers: {}, effects: {}, actions: {},
    list: [], active: {}, actors: new Map(), data: {},

    defineTrigger(type, impl) { this.triggers[type] = impl; },
    defineEffect(name, fn) { this.effects[name] = fn; },
    defineAction(type, fn) { this.actions[type] = fn; },

    setupNight(nightCfg) {
      this.active = {};
      this.actors = new Map();
      this.data = {};
      const ov = nightCfg.events || {};
      this.list = (KTConfig.events || [])
        .filter(e => e.enabled !== false && ov[e.id] !== false)
        .map(e => U.merge({}, e, U.isObj(ov[e.id]) ? ov[e.id] : {}));
      this.list.forEach(ev => {
        ev._count = 0;
        ev._st = {};
        const T = this.triggers[ev.trigger && ev.trigger.type];
        if (!T) console.warn('Unknown trigger type for event', ev.id);
        else if (T.setup) T.setup(ev);
      });
      KT.bus.onNight('input', id => this.each('input', id));
      KT.bus.onNight('signal', name => this.each('signal', name));
    },
    each(hook, arg) {
      this.list.forEach(ev => {
        const T = this.triggers[ev.trigger.type];
        if (T && T[hook]) T[hook](ev, arg);
      });
    },
    update(dt) { this.each('update', dt); },

    canFire(ev) {
      if (!ev || KT.state.over) return false;
      if (ev.once && ev._count > 0) return false;
      if (ev.maxPerNight && ev._count >= ev.maxPerNight) return false;
      const tr = ev.trigger || {};
      if (tr.ifActive && !tr.ifActive.every(id => this.isActive(id))) return false;
      if (tr.ifNotActive && tr.ifNotActive.some(id => this.isActive(id))) return false;
      return true;
    },
    fire(idOrEv, force) {
      const ev = typeof idOrEv === 'string' ? this.list.find(e => e.id === idOrEv) : idOrEv;
      if (!ev) return false;
      if (!force && !this.canFire(ev)) return false;
      ev._count++;
      KT.bus.emit('event:fired', ev);
      const fx = this.effects[ev.effect];
      if (!fx) { console.warn('Unknown effect', ev.effect); return false; }
      fx(ev, ev.params || {});
      return true;
    },
    signal(name) { KT.bus.emit('signal', name); },

    setActive(id, on) { this.active[id] = !!on; },
    isActive(id) { return !!this.active[id]; },

    // Event-owned sprites shown on cameras (Nicole, Timmy, props...).
    addActor(id, spec) { this.actors.set(id, Object.assign({}, spec)); },
    updateActor(id, patch) { const a = this.actors.get(id); if (a) Object.assign(a, patch); },
    removeActor(id) { this.actors.delete(id); },
    camSprites(room) {
      const out = [];
      this.actors.forEach((a, id) => { if (a.room === room) out.push(Object.assign({ key: 'ev-' + id }, a)); });
      return out;
    },

    runActions(list) {
      (list || []).forEach(a => {
        const fn = this.actions[a.type];
        if (fn) fn(a); else console.warn('Unknown action', a.type);
      });
    },

    artFor() {
      const ids = [];
      (KTConfig.events || []).forEach(e => (e.preload || []).forEach(a => ids.push(a)));
      return ids;
    },
    soundsFor() {
      const ids = [];
      (KTConfig.events || []).forEach(e => {
        const p = e.params || {};
        if (p.sound) ids.push(p.sound);
      });
      return ids;
    }
  });

  // ---------------------------------------------------------------- triggers
  E.defineTrigger('sequence', {
    input(ev, id) {
      const tr = ev.trigger, steps = tr.steps, st = ev._st, t = KT.state.t;
      if (!steps.includes(id)) return;
      if (st.i > 0 && t - st.last > (tr.stepTimeout || 10)) st.i = 0;
      const i = st.i || 0;
      if (id === steps[i]) {
        st.i = i + 1;
        st.last = t;
        if (st.i >= steps.length) { st.i = 0; E.fire(ev); }
      } else {
        st.i = id === steps[0] ? 1 : 0;
        st.last = t;
      }
    }
  });

  E.defineTrigger('input', {
    input(ev, id) { if (id === ev.trigger.input) E.fire(ev); }
  });

  E.defineTrigger('repeat', {
    input(ev, id) {
      const tr = ev.trigger, t = KT.state.t;
      if (id !== tr.input) return;
      ev._st.times = (ev._st.times || []).filter(x => t - x <= (tr.within || 5));
      ev._st.times.push(t);
      if (ev._st.times.length >= (tr.count || 3)) { ev._st.times = []; E.fire(ev); }
    }
  });

  E.defineTrigger('time', {
    update(ev) {
      if (ev._st.done) return;
      if (KT.state.hour >= ev.trigger.hour) { ev._st.done = true; E.fire(ev); }
    }
  });

  E.defineTrigger('random', {
    update(ev, dt) {
      const tr = ev.trigger, st = KT.state;
      if (st.powerOut) return;   // no cameras to see it on
      const hourF = st.t / KTConfig.settings.hourSeconds;
      if (hourF < (tr.fromHour || 0) || hourF >= (tr.toHour != null ? tr.toHour : 6)) return;
      if (tr.guaranteeBy != null && ev._count === 0 && hourF >= tr.guaranteeBy) { E.fire(ev); return; }
      ev._st.acc = (ev._st.acc || 0) + dt;
      if (ev._st.acc >= (tr.checkEvery || 15)) {
        ev._st.acc = 0;
        if (Math.random() < (tr.chance != null ? tr.chance : 0.3)) E.fire(ev);
      }
    }
  });

  E.defineTrigger('signal', {
    signal(ev, name) { if (name === ev.trigger.signal) E.fire(ev); }
  });
})();
