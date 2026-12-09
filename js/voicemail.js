// =====================================================================
// VOICEMAIL (config/voicemail.js): a message from Tony at the start of a
// night, shown line by line in a phone panel. Runs on game time, so it
// pauses with the game. SKIP (or V) ends it.
// =====================================================================
(function () {
  'use strict';
  const KT = window.KT, U = KT.util;

  const WAIT_SECONDS = 0.5;

  const VM = (KT.Voicemail = {
    playing: false,
    start(nc) {
      const c = KTConfig.voicemail;
      const msg = c && c.enabled && c.nights[nc.id];
      this.stop();
      if (!msg) return;
      const token = (this.token = {});
      const play = () => {
        if (this.token !== token || !KT.state || KT.state.over) return;
        if (KT.Voices.isTalking()) { KT.after(WAIT_SECONDS, play); return; }   // let the intro line finish
        this.playing = true;
        const box = U.el('div', 'vm on', document.getElementById('hud'));
        box.id = 'voicemail';
        const head = U.el('div', 'vm-head', box);
        U.el('span', 'vm-icon', head, '☎');
        U.el('span', 'vm-from', head, 'VOICEMAIL · ' + msg.from);
        const skip = U.el('button', 'vm-skip', head, 'SKIP ▶▶');
        skip.addEventListener('click', e => { e.stopPropagation(); this.stop(); });
        const text = U.el('div', 'vm-text', box);
        const bar = U.el('div', 'vm-bar', box);
        const fill = U.el('i', '', bar);
        // Each line stays up long enough to read: at least config `seconds`,
        // or about 3 words a second (c.readSpeed), whichever is longer.
        const wps = c.readSpeed || 2.8;
        const dur = l => Math.max(l.seconds || 0, 1.6 + l.text.split(/\s+/).length / wps);
        const total = msg.lines.reduce((a, l) => a + dur(l), 0);
        KT.playSound(c.beep, { volume: 0.5 });
        let t = 0.4;
        msg.lines.forEach(l => {
          const at = t - 0.4;   // when this line starts (t keeps moving on)
          KT.after(t, () => {
            if (this.token !== token) return;
            text.textContent = '"' + l.text + '"';
            text.classList.remove('in'); void text.offsetWidth; text.classList.add('in');
            if (l.sound) KT.playSound(l.sound);
            fill.style.transition = 'none';
            fill.style.width = (at / total * 100) + '%';
            void fill.offsetWidth;
            fill.style.transition = `width ${dur(l)}s linear`;
            fill.style.width = ((at + dur(l)) / total * 100) + '%';
          });
          t += dur(l);
        });
        KT.after(t + 0.3, () => { if (this.token === token) this.stop(); });
      };
      KT.after(c.startDelay || 0, play);
    },
    stop() {
      if (this.playing) KT.bus.emit('voicemail:end');
      this.token = null;
      this.playing = false;
      const el = document.getElementById('voicemail');
      if (el) { el.classList.remove('on'); setTimeout(() => el.remove(), 300); }
    }
  });

  KT.bus.on('night:start', nc => VM.start(nc));
  window.addEventListener('keydown', e => { if (e.key.toLowerCase() === 'v' && VM.playing) VM.stop(); });
})();
