// =====================================================================
// HUD: toasts, subtitles, big lines, achievements, flash art, hearts,
// saved progress.
// =====================================================================
(function () {
  'use strict';
  const KT = window.KT, U = KT.util;
  const $ = id => document.getElementById(id);

  KT.Progress = {
    key: 'ktn_progress_v1',
    get() {
      const d = { unlocked: 1, achievements: {}, wins: {} };
      try { return Object.assign(d, JSON.parse(localStorage.getItem(this.key) || '{}')); } catch (e) { return d; }
    },
    save(p) { try { localStorage.setItem(this.key, JSON.stringify(p)); } catch (e) { /* private mode */ } }
  };

  KT.toast = function (text, cls) {
    if (!text) return;
    const box = $('toasts');
    const d = U.el('div', 'toast ' + (cls || ''), box, text);
    setTimeout(() => d.classList.add('out'), cls === 'big' ? 4600 : 3400);
    setTimeout(() => d.remove(), cls === 'big' ? 5200 : 4000);
    while (box.children.length > 4) box.firstChild.remove();
  };

  KT.subtitle = function (text, side, intensity, cls) {
    if (Array.isArray(text)) text = U.pick(text); // config lines can be a list: one is picked
    if (!KTConfig.settings.subtitles || !text) return;
    const box = $('subtitles');
    const shown = side === 'left' ? '◀\u00a0' + text : side === 'right' ? text + '\u00a0▶' : text;
    // the same cue again (gargles, bangs) refreshes the line already up instead of stacking
    let d = Array.from(box.children).find(c => c.textContent === shown);
    if (d) { clearTimeout(d._t); box.appendChild(d); }
    else d = U.el('div', 'sub ' + (side || 'center') + (cls ? ' ' + cls : ''), box, shown);
    if (intensity != null) {
      d.style.opacity = 0.45 + 0.55 * intensity;
      d.style.fontSize = (22 + 14 * intensity) + 'px';
    }
    d._at = performance.now();
    d._t = setTimeout(() => d.remove(), cls === 'voice' ? 4000 : 2200);
    // keep(seconds): stay up for that long instead (voice lines match their clip)
    d.keep = sec => { clearTimeout(d._t); d._t = setTimeout(() => d.remove(), Math.max(1.5, sec) * 1000); };
    while (box.children.length > 3) box.firstChild.remove();
    return d;
  };

  // A monster's written line (arrive / give up). Skipped when a real voice
  // clip is captioning the same moment, so the screen doesn't stack up.
  KT.monsterLine = function (text, side) {
    if (KT.Voices && KT.Voices.recent(700)) return;
    KT.subtitle(text, side, null, 'mline');
  };

  KT.bigLine = function (text, seconds) {
    const b = $('bigline');
    b.textContent = text;
    b.classList.add('on');
    clearTimeout(b._t);
    b._t = setTimeout(() => b.classList.remove('on'), (seconds || 3) * 1000);
  };

  KT.achievement = function (a) {
    if (!a) return;
    const prog = KT.Progress.get();
    const isNew = !prog.achievements[a.id];
    prog.achievements[a.id] = { title: a.title, text: a.text || '', at: Date.now() };
    KT.Progress.save(prog);
    const box = $('achievements');
    const d = U.el('div', 'ach', box);
    U.el('div', 'ach-k', d, isNew ? '★ ACHIEVEMENT UNLOCKED' : '★ ACHIEVEMENT');
    U.el('div', 'ach-t', d, a.title);
    U.el('div', 'ach-d', d, a.text || '');
    KT.playSound('achievement');
    KT.bus.emit('achievement', a);
    setTimeout(() => d.classList.add('out'), 4200);
    setTimeout(() => d.remove(), 5000);
  };

  KT.flashArt = function (art, seconds) {
    const d = U.el('div', 'flash-art', $('fx'));
    const img = U.el('img', '', d);
    img.src = KT.Art.url(art);
    setTimeout(() => d.remove(), (seconds || 1) * 1000);
  };

  KT.hearts = function () {
    const fx = $('fx');
    const l = $('lucia');
    for (let i = 0; i < 16; i++) {
      const h = U.el('div', 'heart', fx, '♥');
      h.style.left = (l.offsetLeft + l.offsetWidth / 2 + U.rand(-40, 40)) + 'px';
      h.style.top = (l.offsetTop + 10) + 'px';
      h.style.animationDelay = (i * 0.05) + 's';
      h.style.setProperty('--dx', U.rand(-160, 160) + 'px');
      setTimeout(() => h.remove(), 2400);
    }
  };

  KT.clearHud = function () {
    const vm = $('voicemail'); if (vm) vm.remove();
    ['toasts', 'subtitles', 'achievements'].forEach(id => { $(id).innerHTML = ''; });
    $('bigline').classList.remove('on');
    $('hint').classList.remove('on');
    document.querySelectorAll('.nag-ring').forEach(n => n.remove());
    $('fx').innerHTML = '';
  };
})();
