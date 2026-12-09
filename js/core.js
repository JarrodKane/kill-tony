// =====================================================================
// CORE: namespace, event bus, game-time timers, small utilities.
// Everything hangs off window.KT. Config lives in window.KTConfig.
// =====================================================================
(function () {
  'use strict';
  const KT = (window.KT = window.KT || {});

  // ---------------------------------------------------------------- event bus
  const listeners = {};
  let nightSubs = [];
  KT.bus = {
    on(name, fn) {
      (listeners[name] = listeners[name] || []).push(fn);
      return () => KT.bus.off(name, fn);
    },
    off(name, fn) {
      const l = listeners[name];
      if (!l) return;
      const i = l.indexOf(fn);
      if (i >= 0) l.splice(i, 1);
    },
    emit(name, data) {
      const l = listeners[name];
      if (!l) return;
      l.slice().forEach(fn => {
        try { fn(data); } catch (e) { console.error('[bus]', name, e); }
      });
    },
    // Listeners that only live for the current night.
    onNight(name, fn) { nightSubs.push(KT.bus.on(name, fn)); },
    clearNight() { nightSubs.forEach(u => u()); nightSubs = []; }
  };

  // "The player did X." Every click on the desk, a camera or a hotspot
  // goes through here so the event system can build triggers from it.
  KT.input = id => {
    if (KT.state && !KT.state.over) KT.bus.emit('input', id);
  };

  // ---------------------------------------------------------------- game-time timers
  // These run on in-game time, so they pause with the game.
  let timers = [];
  KT.after = (sec, fn) => {
    const t = { at: KT.state.t + sec, fn };
    timers.push(t);
    return t;
  };
  KT.cancel = t => { timers = timers.filter(x => x !== t); };
  KT.runTimers = () => {
    const now = KT.state.t;
    if (!timers.some(t => t.at <= now)) return;
    const due = timers.filter(t => t.at <= now);
    timers = timers.filter(t => t.at > now);
    due.forEach(t => { try { t.fn(); } catch (e) { console.error('[timer]', e); } });
  };
  KT.clearTimers = () => { timers = []; };

  // ---------------------------------------------------------------- utilities
  const U = (KT.util = {
    rand: (a, b) => a + Math.random() * (b - a),
    // A config value can be a number or a [min, max] range.
    range: v => (Array.isArray(v) ? U.rand(v[0], v[1]) : (v || 0)),
    pick: arr => arr[Math.floor(Math.random() * arr.length)],
    shuffled: list => list.map(item => [Math.random(), item]).sort(([a], [b]) => a - b).map(([, item]) => item),
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    lerp: (a, b, t) => a + (b - a) * t,
    weighted(weights) {
      const entries = Object.entries(weights).filter(([, w]) => w > 0);
      const total = entries.reduce((s, [, w]) => s + w, 0);
      if (!total) return null;
      let r = Math.random() * total;
      for (const [k, w] of entries) { if ((r -= w) <= 0) return k; }
      return entries[entries.length - 1][0];
    },
    isObj: v => v && typeof v === 'object' && !Array.isArray(v),
    // Deep merge plain objects (arrays are replaced, not merged).
    merge(target, ...sources) {
      sources.forEach(src => {
        if (!U.isObj(src)) return;
        Object.keys(src).forEach(k => {
          if (U.isObj(src[k])) {
            if (!U.isObj(target[k])) target[k] = {};
            U.merge(target[k], src[k]);
          } else target[k] = src[k];
        });
      });
      return target;
    },
    el(tag, cls, parent, text) {
      const e = document.createElement(tag);
      if (cls) e.className = cls;
      if (text != null) e.textContent = text;
      if (parent) parent.appendChild(e);
      return e;
    },
    hourLabel: h => (h === 0 ? 12 : h) + ' AM',
    fmt: (s, vars) => String(s).replace(/\{(\w+)\}/g, (m, k) => (vars && vars[k] != null ? vars[k] : m)),

    // Keep a container's sprite elements in sync with a list of specs:
    //   { key, art, mood, x, y, h, cls, onClick, scale, z, opacity, title }
    // x = centre %, y = feet % from top, h = height %.
    // Set text / a style only if it changed (avoids needless re-layout).
    setText(el, v) { v = String(v); if (el.textContent !== v) el.textContent = v; },
    setStyle(el, k, v) { if (el.style[k] !== v) el.style[k] = v; },

    reconcile(container, specs, cache) {
      const seen = new Set();
      specs.forEach(s => {
        if (!s) return;
        seen.add(s.key);
        let node = cache.get(s.key);
        if (!node) {
          node = document.createElement('div');
          KT.Art.picture(s.art, 'art', node);
          node.addEventListener('click', e => {
            const sp = node._spec;
            if (sp && sp.onClick) { e.stopPropagation(); sp.onClick(e); }
          });
          container.appendChild(node);
          cache.set(s.key, node);
        }
        node._spec = s;
        KT.Art.show(node.firstChild, s.art, s.mood);
        const cls = 'actor ' + (s.cls || '') + (s.onClick ? ' clickable' : '');
        if (node.className !== cls) node.className = cls;
        // Only touch styles when something changed: rewriting them every frame
        // makes the browser re-layout and repaint (slow on phones).
        const scale = s.scale != null ? Math.round(s.scale * 100) / 100 : 1;
        const sig = s.x + '|' + s.y + '|' + s.h + '|' + s.z + '|' + scale + '|' + s.opacity;
        if (node._sig !== sig) {
          node._sig = sig;
          node.style.left = s.x + '%';
          node.style.bottom = (100 - s.y) + '%';
          node.style.height = s.h + '%';
          node.style.zIndex = s.z != null ? s.z : Math.round(s.y);
          node.style.setProperty('--s', scale);
          node.style.opacity = s.opacity != null ? s.opacity : '';
        }
        if (s.title && node.title !== s.title) node.title = s.title;
      });
      for (const [k, node] of cache) {
        if (!seen.has(k)) { node.remove(); cache.delete(k); }
      }
    }
  });
})();
