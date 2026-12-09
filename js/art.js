// =====================================================================
// ART: resolves art keys to pictures and preloads them. Characters are drawn
// live (js/toons/) unless config/art.js points their key at a file.
// Only what the current night needs is preloaded.
// =====================================================================
(function () {
  'use strict';
  const KT = window.KT;
  KT.Art = {
    cache: {},
    url(id) {
      const a = KTConfig.art || {};
      const u = a[id] || ('assets/art/' + id + '.svg');
      return KTConfig.buildVersion ? u + '?v=' + KTConfig.buildVersion : u;
    },
    isToon(id) { return !!Toons.characters[id] && !(KTConfig.art || {})[id]; },
    faceUrl(face) {
      const version = KTConfig.buildVersion ? '?v=' + KTConfig.buildVersion : '';
      return `assets/art/faces/${face}.webp${version}`;
    },
    // A failed face is logged and skipped, so it never blocks the night.
    loadToon(id) {
      return Promise.all(Toons.characters[id].faces.map(face =>
        Toons.Faces.load(face, this.faceUrl(face)).catch(error => console.warn('Face not loaded:', face, error))));
    },

    // An element showing `id`: a live canvas for characters, an <img> for the rest.
    picture(id, cls, parent) {
      const picture = KT.util.el(this.isToon(id) ? 'canvas' : 'img', cls, parent);
      if (picture.tagName === 'IMG') Object.assign(picture, { draggable: false, alt: '' });
      this.show(picture, id);
      return picture;
    },
    show(picture, id, mood = 'idle') {
      if (picture.tagName === 'CANVAS') this.showToon(picture, id, mood);
      else if (picture.getAttribute('src') !== this.url(id)) picture.setAttribute('src', this.url(id));
    },
    showToon(canvas, id, mood) {
      if (canvas.dataset.mood !== mood) canvas.dataset.mood = mood;
      if (canvas.dataset.toon === id) return;
      canvas.dataset.toon = id;
      this.loadToon(id);
    },

    preload(ids) {
      const uniq = [...new Set((ids || []).filter(Boolean))];
      // Each image gets at most 8s: a slow or failed file never blocks the night.
      return Promise.all(uniq.map(id => new Promise(res => {
        if (this.cache[id]) return res();
        if (this.isToon(id)) return this.preloadToon(id).then(res);
        const img = new Image();
        const done = () => { clearTimeout(t); this.cache[id] = img; res(); };
        const t = setTimeout(done, 8000);
        img.onload = img.onerror = done;
        img.src = this.url(id);
      })));
    },
    preloadToon(id) {
      const tooSlow = new Promise(resolve => { setTimeout(resolve, 8000); });
      return Promise.race([this.loadToon(id), tooSlow]);
    },
    // <img data-art="key"> elements in index.html get their src here.
    applyStatic(root) {
      (root || document).querySelectorAll('img[data-art]').forEach(img => {
        const src = this.url(img.dataset.art);
        if (img.getAttribute('src') !== src) img.setAttribute('src', src);
      });
      (root || document).querySelectorAll('canvas[data-toon]').forEach(canvas => this.loadToon(canvas.dataset.toon));
    }
  };
})();
