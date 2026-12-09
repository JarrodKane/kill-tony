// =====================================================================
// VOICEMAIL (config/voicemail.js): a message from Tony at the start of a
// night, shown line by line in a phone panel. Runs on game time, so it
// pauses with the game. ◀ ▶ step through it, SKIP (or V) ends it.
// =====================================================================
(function () {
  'use strict';
  const KT = window.KT, U = KT.util;

  const WAIT_SECONDS = 0.5;
  const button = (parent, cls, label, onClick) => {
    const b = U.el('button', 'vm-btn ' + cls, parent, label);
    b.addEventListener('click', e => { e.stopPropagation(); onClick(); });
    return b;
  };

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
        this.open(msg);
        KT.playSound(c.beep, { volume: 0.5 });
        this.show(0);
      };
      KT.after(c.startDelay || 0, play);
    },
    open(msg) {
      this.playing = true;
      this.lines = msg.lines;
      const box = U.el('div', 'vm on', document.getElementById('hud'));
      box.id = 'voicemail';
      const head = U.el('div', 'vm-head', box);
      U.el('span', 'vm-icon', head, '☎');
      U.el('span', 'vm-from', head, 'VOICEMAIL · ' + msg.from);
      button(head, 'vm-skip', 'SKIP ▶▶', () => this.stop());
      this.text = U.el('div', 'vm-text', box);
      const foot = U.el('div', 'vm-foot', box);
      this.back = button(foot, 'vm-back', '◀', () => this.show(this.at - 1));
      const bar = U.el('div', 'vm-bar', foot);
      this.fill = U.el('i', '', bar);
      this.count = U.el('span', 'vm-count', foot);
      button(foot, 'vm-next', '▶', () => this.show(this.at + 1));
    },
    // Each line stays up long enough to read: at least its `seconds`, or readSpeed words a second.
    secondsFor(line) {
      const wordsPerSecond = KTConfig.voicemail.readSpeed || 2.8;
      return Math.max(line.seconds || 0, 1.6 + line.text.split(/\s+/).length / wordsPerSecond);
    },
    show(at) {
      if (at >= this.lines.length) { this.stop(); return; }
      const line = this.lines[Math.max(0, at)], shown = (this.shown = {});
      this.at = Math.max(0, at);
      this.text.textContent = '"' + line.text + '"';
      this.text.classList.remove('in'); void this.text.offsetWidth; this.text.classList.add('in');
      this.back.disabled = this.at === 0;
      this.count.textContent = `${this.at + 1}/${this.lines.length}`;
      if (line.sound) KT.playSound(line.sound);
      this.runBar(this.secondsFor(line));
      KT.after(this.secondsFor(line), () => { if (this.shown === shown) this.show(this.at + 1); });
    },
    runBar(seconds) {
      const { fill } = this;
      fill.style.transition = 'none';
      fill.style.width = '0';
      void fill.offsetWidth;
      fill.style.transition = `width ${seconds}s linear`;
      fill.style.width = '100%';
    },
    stop() {
      if (this.playing) KT.bus.emit('voicemail:end');
      this.token = this.shown = null;
      this.playing = false;
      const el = document.getElementById('voicemail');
      if (el) { el.classList.remove('on'); setTimeout(() => el.remove(), 300); }
    }
  });

  KT.bus.on('night:start', nc => VM.start(nc));
  window.addEventListener('keydown', e => { if (e.key.toLowerCase() === 'v' && VM.playing) VM.stop(); });
})();
