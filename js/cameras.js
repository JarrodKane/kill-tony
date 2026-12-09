// =====================================================================
// CAMERAS: CCTV monitor, map, switching, hotspots, grain/glitch/fuzz.
// Sprites shown on a camera come from Monsters, Items and Events.
// =====================================================================
(function () {
  'use strict';
  const KT = window.KT, U = KT.util;

  const Cams = (KT.Cameras = {
    actorCache: new Map(),
    glitchNow: 0,
    burstUntil: -1,
    staticUntil: 0,
    buttons: {},

    init() {
      this.root = document.getElementById('cams');
      this.feed = document.getElementById('feed');
      this.wrap = this.feed.querySelector('.roomwrap');
      this.bg = this.feed.querySelector('.bg');
      this.overlaysEl = this.feed.querySelector('.overlays');
      this.actorsEl = this.feed.querySelector('.actors');
      this.hotEl = this.feed.querySelector('.hotspots');
      this.nameEl = this.feed.querySelector('.cam-name');
      this.timeEl = this.feed.querySelector('.cam-time');
      this.canvas = document.getElementById('noise');
      this.ctx = this.canvas.getContext('2d');
      this.img = this.ctx.createImageData(this.canvas.width, this.canvas.height);
      this.map = document.getElementById('cam-map');
    },

    setupNight() {
      this.map.querySelectorAll('.cam-btn,.map-you').forEach(n => n.remove());
      this.buttons = {};
      Object.entries(KTConfig.rooms).forEach(([id, r]) => {
        if (!r.cam || !r.map) return;
        const b = U.el('button', 'cam-btn', this.map);
        b.style.left = r.map.x + 'px';
        b.style.top = r.map.y + 'px';
        U.el('b', '', b, 'CAM ' + r.cam);
        U.el('span', '', b, r.label);
        b.addEventListener('click', e => { e.stopPropagation(); this.show(id); });
        this.buttons[id] = b;
      });
      const y = KTConfig.mapYou;
      if (y) {
        const you = U.el('div', 'map-you', this.map);
        you.style.left = y.x + 'px';
        you.style.top = y.y + 'px';
        U.el('b', '', you, 'YOU');
        U.el('span', '', you, y.label);
      }
      this.actorCache.forEach(n => n.remove());
      this.actorCache.clear();
      this.burstUntil = -1;
      KT.state.cam = KTConfig.settings.camera.startRoom;
    },

    show(room) {
      const st = KT.state;
      const r = KTConfig.rooms[room];
      if (!r) return;
      st.cam = room;
      this.bg.src = KT.Art.url(this.roomArt(r));
      this.nameEl.textContent = `CAM ${r.cam} · ${r.label.toUpperCase()}`;
      Object.entries(this.buttons).forEach(([id, b]) => b.classList.toggle('current', id === room));
      this.feed.classList.toggle('flicker', !!r.flicker);
      this.buildHotspots(room);
      this.buildOverlays(room);
      this.actorCache.forEach(n => n.remove());
      this.actorCache.clear();
      this.staticUntil = performance.now() + KTConfig.settings.camera.switchStaticSeconds * 1000;
      KT.playSound('cam_switch', { volume: 0.4 });
      KT.input('cam:' + room);
    },

    roomArt({ art, boothDoor }) {
      return boothDoor && KT.Office.isDoorClosed(boothDoor.side) ? boothDoor.shutArt : art;
    },

    buildHotspots(room) {
      this.hotEl.innerHTML = '';
      (KTConfig.rooms[room].hotspots || []).forEach(h => {
        const d = U.el('div', 'hotspot', this.hotEl);
        Object.assign(d.style, { left: h.x + '%', top: h.y + '%', width: h.w + '%', height: h.h + '%' });
        if (h.title) d.title = h.title;
        d.addEventListener('click', e => { e.stopPropagation(); this.clickHotspot(room, h, d); });
      });
    },
    clickHotspot(room, h, d) {
      const st = KT.state;
      const key = room + ':' + h.id;
      d.classList.remove('pulse');
      void d.offsetWidth;
      d.classList.add('pulse');
      if (h.toggle) {
        st.toggles[key] = !st.toggles[key];
        KT.playSound('switch', { volume: 0.5 });
        this.buildOverlays(room);
        KT.input(key + (st.toggles[key] ? ':on' : ':off'));
      } else {
        if (h.sound) KT.playSound(h.sound);
        KT.input(key);
      }
    },
    buildOverlays(room) {
      this.overlaysEl.innerHTML = '';
      (KTConfig.rooms[room].overlays || []).forEach(o => {
        if (o.when && !KT.state.toggles[o.when]) return;
        const img = U.el('img', 'overlay ' + (o.cls || ''), this.overlaysEl);
        img.src = KT.Art.url(o.art);
        img.alt = '';
      });
    },

    open() { this.root.classList.add('up'); this.show(KT.state.cam); },
    close() { this.root.classList.remove('up'); },

    addGlitch(v) { this.glitchNow = Math.max(this.glitchNow, v); },
    glitchBurst(sec) { this.burstUntil = Math.max(this.burstUntil, KT.state.t + (sec || 0.6)); },
    fuzz(room, sec) {
      if (room === 'random') room = U.pick(Object.keys(KTConfig.rooms).filter(k => KTConfig.rooms[k].cam));
      KT.state.fuzz[room] = KT.state.t + sec;
      return room;
    },
    isFuzzed(room) { return (KT.state.fuzz[room] || 0) > KT.state.t; },
    alert(room, on) { if (this.buttons[room]) this.buttons[room].classList.toggle('alert', !!on); },

    sprites(room) {
      return [].concat(KT.Redban.camSprites(room), KT.Monsters.camSprites(room), KT.Fiona.camSprites(room), KT.Shane.camSprites(room), KT.Tasks.camSprites(room), KT.Items.camSprites(room), KT.Events.camSprites(room));
    },

    update() {
      const st = KT.state;
      Object.entries(this.buttons).forEach(([id, b]) => b.classList.toggle('fuzzy', this.isFuzzed(id)));
      if (!st.camsUp) { this.glitchNow = 0; return; }
      const room = st.cam;
      U.reconcile(this.actorsEl, this.sprites(room), this.actorCache);
      const fuzz = this.isFuzzed(room);
      const g = Math.min(1, this.glitchNow + (st.t < this.burstUntil ? 0.8 : 0));
      const isStatic = performance.now() < this.staticUntil;
      this.feed.classList.toggle('fuzzed', fuzz);
      this.feed.classList.toggle('glitch', g > 0.45);
      this.feed.classList.toggle('static', isStatic);
      this.drawNoise(isStatic ? 1 : fuzz ? 0.8 : Math.max(KTConfig.settings.camera.noiseAlpha, g * 0.6), g);
      const hs = KTConfig.settings.hourSeconds;
      const mins = Math.floor((st.t % hs) / hs * 60);
      U.setText(this.timeEl, `${st.hour === 0 ? 12 : st.hour}:${String(mins).padStart(2, '0')} AM`);
      this.glitchNow = 0;
    },

    drawNoise(alpha, glitch) {
      const w = this.canvas.width, h = this.canvas.height, d = this.img.data;
      for (let i = 0; i < d.length; i += 4) {
        const v = (Math.random() * 255) | 0;
        d[i] = d[i + 1] = d[i + 2] = v;
        d[i + 3] = 255;
      }
      if (glitch > 0.2) {
        const bars = Math.floor(glitch * 8);
        for (let b = 0; b < bars; b++) {
          const y0 = (Math.random() * h) | 0, bh = 1 + ((Math.random() * 6) | 0);
          const tint = Math.random() < 0.5 ? [255, 40, 200] : [40, 255, 210];
          for (let y = y0; y < Math.min(h, y0 + bh); y++) {
            for (let x = 0; x < w; x++) {
              const i = (y * w + x) * 4;
              d[i] = tint[0]; d[i + 1] = tint[1]; d[i + 2] = tint[2];
            }
          }
        }
      }
      this.ctx.putImageData(this.img, 0, 0);
      this.canvas.style.opacity = alpha;
    }
  });
})();
