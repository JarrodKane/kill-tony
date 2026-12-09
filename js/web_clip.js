// Plays an mp3 through Web Audio. Phones block <audio> that starts without a tap,
// but one tap unlocks Web Audio for good. It has the parts of <audio> the game
// uses, so nothing else needs to know which one it got. Only works online:
// opened as a file, the game uses <audio>.
(function () {
  'use strict';
  const KT = window.KT;
  const HAS_METADATA = 1;
  const PROGRESS_MS = 100;
  const downloads = new Map();   // url -> promise of the mp3's bytes

  async function fetchBytes(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${response.status} ${url}`);
    return response.arrayBuffer();
  }
  function download(url) {
    if (!downloads.has(url)) {
      const bytes = fetchBytes(url);
      downloads.set(url, bytes);
      bytes.catch(() => downloads.delete(url));   // so it can be tried again
    }
    return downloads.get(url);
  }
  // Safari before 14.1 only has the callback version. Decoding empties the bytes, so it gets a copy.
  const decode = (context, bytes) => new Promise((resolve, reject) => { context.decodeAudioData(bytes.slice(0), resolve, reject); });

  class WebClip extends EventTarget {
    constructor(url, context) {
      super();
      Object.assign(this, { url, context, loop: false, playbackRate: 1, paused: true, ended: false, error: null, readyState: 0, duration: NaN });
      this.playedUntil = 0;   // seconds into the clip when it last stopped
      this.gain = context.createGain();
      this.gain.connect(context.destination);
    }
    get volume() { return this.gain.gain.value; }
    set volume(level) { this.gain.gain.value = level; }
    get currentTime() {
      if (!this.source) return this.playedUntil;
      const played = this.playedUntil + (this.context.currentTime - this.startedAt) * this.playbackRate;
      return this.loop ? played % this.duration : Math.min(played, this.duration);
    }

    async play() {
      if (!this.paused) return;
      this.paused = this.ended = false;
      try {
        if (!this.buffer) await this.load();
      } catch (error) {
        this.fail(error);
        throw error;
      }
      if (!this.paused && !this.source) this.start();
    }
    async load() {
      this.buffer = await decode(this.context, await download(this.url));
      this.duration = this.buffer.duration;
      this.readyState = HAS_METADATA;
      this.tell('loadedmetadata');
    }
    start() {
      this.source = this.context.createBufferSource();
      Object.assign(this.source, { buffer: this.buffer, loop: this.loop, onended: () => this.finish() });
      this.source.playbackRate.value = this.playbackRate;
      this.source.connect(this.gain);
      this.startedAt = this.context.currentTime;
      this.source.start(0, this.playedUntil);
      this.progress = setInterval(() => this.tell('timeupdate'), PROGRESS_MS);
    }
    pause() {
      this.paused = true;
      if (!this.source) return;
      this.playedUntil = this.currentTime;
      this.source.onended = null;
      this.source.stop();
      this.letGo();
    }
    finish() {
      this.letGo();
      this.playedUntil = 0;
      this.paused = this.ended = true;
      this.tell('ended');
    }
    fail(error) {
      this.error = error;
      this.paused = true;
      this.tell('error');
    }
    letGo() {
      clearInterval(this.progress);
      this.source = null;
    }
    tell(event) { this.dispatchEvent(new Event(event)); }
  }

  WebClip.isSupported = location.protocol.startsWith('http') && !!(window.AudioContext || window.webkitAudioContext);
  WebClip.download = download;
  KT.WebClip = WebClip;
})();
