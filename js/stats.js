// =====================================================================
// STATS: counts what you did each night and turns it into a Booth Score
// and a rank (config/scoring.js). Shown on the 6 AM and game-over screens.
// =====================================================================
(function () {
  'use strict';
  const KT = window.KT;
  const st = () => KT.state && KT.state.stats;

  KT.Stats = {
    reset() { KT.state.stats = { jobs: 0, throws: 0, blocks: 0, hides: 0, roasts: 0, listens: 0, inspections: 0, eggs: 0 }; },
    score(won) {
      const s = st(), c = KTConfig.scoring;
      if (KT.Cheats.isCheating()) return { parts: [], total: 0, rank: c.cheatRank };
      const parts = [
        ['Survived', won ? c.survive : 0],
        [`Power left (${Math.ceil(KT.state.power)}%)`, won ? Math.ceil(KT.state.power) * c.powerPoint : 0],
        [`Jobs done ×${s.jobs}`, s.jobs * c.job],
        [`Hits ×${s.throws}`, s.throws * c.throw],
        [`Doors held ×${s.blocks}`, s.blocks * c.block],
        [`Hid from ×${s.hides}`, s.hides * c.hide],
        [`Frankie roasts ×${s.roasts}`, s.roasts * c.roast],
        [`Listened to Donnell ×${s.listens}`, s.listens * c.listen],
        [`Looked busy for Tony ×${s.inspections}`, s.inspections * c.inspection],
        [`Secrets found ×${s.eggs}`, s.eggs * c.egg]
      ].filter(p => p[1] > 0);
      const total = parts.reduce((a, p) => a + p[1], 0);
      const rank = c.ranks.find(r => total >= r.min) || c.ranks[c.ranks.length - 1];
      return { parts, total, rank };
    }
  };

  KT.bus.on('task:done', id => { const s = st(); if (!s) return; s.jobs++; if (id === 'reddit') s.roasts++; });
  KT.bus.on('item:used', () => { const s = st(); if (s) s.throws++; });
  KT.bus.on('monster:blocked', () => { const s = st(); if (s) s.blocks++; });
  KT.bus.on('monster:hidden', () => { const s = st(); if (s) s.hides++; });
  KT.bus.on('monster:pleased', ({ monster }) => { const s = st(); if (s) s[monster.id === 'tony' ? 'inspections' : 'listens']++; });
  KT.bus.on('achievement', () => { const s = st(); if (s) s.eggs++; });
})();
