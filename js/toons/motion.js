// Timing helpers. Everything is worked out from the time alone, so any frame can be drawn on its own.
window.Toons = { characters: {} };
Toons.Motion = (() => {
  'use strict';
  const TAU = Math.PI * 2;
  const clamp = value => Math.max(0, Math.min(1, value));
  const mix = (from, to, amount) => from + (to - from) * amount;
  const progress = (time, [start, end]) => clamp((time - start) / (end - start));
  const ease = amount => amount * amount * (3 - 2 * amount);
  const wave = cycles => Math.sin(cycles * TAU);
  const hop = cycles => Math.max(0, wave(cycles));

  // Where the elbow or knee goes so a limb of two equal bones reaches from root to tip.
  function bend(root, tip, { bone, side }) {
    const dx = tip[0] - root[0], dy = tip[1] - root[1];
    const reach = Math.hypot(dx, dy) || 1;
    const bulge = Math.sqrt(Math.max(0, bone * bone - reach * reach / 4)) * side;
    return [root[0] + dx / 2 + dy / reach * bulge, root[1] + dy / 2 - dx / reach * bulge];
  }

  return { TAU, clamp, mix, progress, ease, wave, hop, bend };
})();
