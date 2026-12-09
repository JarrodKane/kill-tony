// =====================================================================
// SOUND
//   KT.playSound(name, { volume, loop, pan, rate, letFinish })
//     plays the clip picked in Clip Studio, or else
//     loads assets/audio/<name>.mp3 (or KTConfig.audio[name]) and fails
//     silently if the file is missing. With settings.sound.placeholderBeeps
//     on, a missing file plays a small synthesized stand-in instead.
//     rate: below 1 plays a clip slower and deeper.
//     letFinish: if it's still playing, only change its volume.
//   KT.stopSound(name), KT.Sound.stopAll(), KT.Sound.preload([names])
//
// Event names used by the game:
//   redban_scream, jumpscare, gargle, door_close,
//   item_throw, adam_ray, tony_put_that_back, nicole_song, adam_nicole_duet,
//   six_am
// Extra (optional) names: door_bang, item_pickup, cam_switch, monitor,
//   switch, hour_chime, achievement, lucia_squeak, power_down, pat_giggle,
//   pc_post, keyboard
// Tasks: task_complete, mess_clean, edit_bell, edit_laugh, edit_band,
//   edit_bucket, edit_wrong, crowd_laugh, joke_groan, upload_ding, mod_reject
// Full list with where each plays: SOUNDS.md
// =====================================================================
(function () {
  'use strict';
  const KT = window.KT;
  const cfg = () => (KTConfig.settings && KTConfig.settings.sound) || {};
  const status = {};   // name -> 'ok' | 'missing'
  const playing = {};  // name -> [HTMLAudioElement]
  let onHold = [];     // HTMLAudioElements stopped by the pause screen
  const synthNodes = {}; // name -> [AudioScheduledSourceNode]

  function url(name) {
    const u = (KTConfig.audio && KTConfig.audio[name]) || ('assets/audio/' + name + '.mp3');
    return KTConfig.buildVersion ? u + '?v=' + KTConfig.buildVersion : u;
  }
  // With a file list (made by tools/build.sh), skip the network for sounds we know aren't there.
  function known(name) {
    const list = KTConfig.audioFiles;
    if (!Array.isArray(list)) return true;
    if (KTConfig.audio && KTConfig.audio[name]) return true;
    return list.includes(name);
  }

  // ---------------------------------------------------------------- file playback
  const loudness = opts => Math.max(0, Math.min(1, (opts.volume != null ? opts.volume : 1) * (cfg().volume != null ? cfg().volume : 1)));

  KT.playSound = function (name, opts) {
    opts = opts || {};
    if (!name) return null;
    const stillGoing = opts.letFinish && (playing[name] || []).find(a => !a.paused);
    if (stillGoing) {
      stillGoing.volume = loudness(opts);
      return stillGoing;
    }
    const picked = KT.Voices.effectFile(name, opts.pan);
    if (picked) KT.stopSound(name);   // picked clips can be long: start again, don't pile up
    const audio = playFile(picked || name, name, opts);
    if (picked) KT.LipSync.follow(audio, { file: picked, moment: KT.Voices.effectId(name) });
    return audio;
  };

  const newClip = address => (KT.WebClip.isSupported && ctx() ? new KT.WebClip(address, actx) : new Audio(address));

  function playFile(file, name, opts) {
    if (!known(file)) status[file] = 'missing';
    if (status[file] === 'missing') { fallback(name, opts); return null; }
    let a;
    try { a = newClip(url(file)); } catch (e) { return null; }
    a.volume = loudness(opts);
    a.loop = !!opts.loop;
    if (opts.rate) Object.assign(a, { preservesPitch: false, playbackRate: opts.rate });
    a.addEventListener('error', () => {
      if (status[file] !== 'ok') { status[file] = 'missing'; fallback(name, opts); }
      remove(name, a);
    }, { once: true });
    a.addEventListener('ended', () => remove(name, a));
    const p = a.play();
    if (p && p.then) p.then(() => { status[file] = 'ok'; }).catch(() => { /* missing file or autoplay block: stay silent */ });
    (playing[name] = playing[name] || []).push(a);
    return a;
  }

  function remove(name, a) {
    const l = playing[name];
    if (!l) return;
    const i = l.indexOf(a);
    if (i >= 0) l.splice(i, 1);
  }

  KT.stopSound = function (name) {
    (playing[name] || []).forEach(a => { try { a.pause(); } catch (e) {} });
    playing[name] = [];
    (synthNodes[name] || []).forEach(n => { try { n.stop(); } catch (e) {} });
    synthNodes[name] = [];
  };

  const FADE = { steps: 8, every: 15 };
  const DOWNLOADS_AT_ONCE = 4;

  KT.Sound = {
    // Cutting a voice off dead makes a click.
    fadeOut(audio) {
      const quieter = audio.volume / FADE.steps;
      let stepsLeft = FADE.steps;
      const fade = setInterval(() => {
        audio.volume = Math.max(0, audio.volume - quieter);
        if (--stepsLeft) return;
        clearInterval(fade);
        audio.pause();
      }, FADE.every);
    },
    // A few at a time, so a clip that's needed right now isn't stuck behind the rest.
    preload(names) {
      names.filter(name => !known(name)).forEach(name => { status[name] = 'missing'; });
      if (!KT.WebClip.isSupported) return;
      const waiting = [...new Set(names)].filter(known);
      const fetchNext = () => {
        if (waiting.length) KT.WebClip.download(url(waiting.shift())).catch(() => { /* tried again when it's played */ }).then(fetchNext);
      };
      for (let i = 0; i < DOWNLOADS_AT_ONCE; i++) fetchNext();
    },
    // For the pause screen. Only what was playing starts again.
    pauseAll() {
      onHold = Object.values(playing).flat().filter(a => !a.paused);
      onHold.forEach(a => a.pause());
      if (actx) actx.suspend();
    },
    resumeAll() {
      onHold.forEach(a => a.play().catch(() => { /* blocked: stay silent */ }));
      onHold = [];
      if (actx) actx.resume();
    },
    stopAll() {
      onHold = [];
      Object.keys(playing).forEach(KT.stopSound);
      Object.keys(synthNodes).forEach(KT.stopSound);
    },
    unlock() { ctx(); }
  };

  // ---------------------------------------------------------------- synth stand-ins
  let actx = null, master = null, current = null;
  function ctx() {
    if (!actx) {
      try {
        actx = new (window.AudioContext || window.webkitAudioContext)();
        master = actx.createGain();
        master.connect(actx.destination);
        if (navigator.audioSession) navigator.audioSession.type = 'playback';   // iPhones: play even with the ringer off
      } catch (e) { actx = null; }
    }
    if (actx && actx.state !== 'running') actx.resume().catch(() => { /* needs a tap first */ });
    if (master) master.gain.value = (cfg().volume != null ? cfg().volume : 1) * (cfg().placeholderVolume != null ? cfg().placeholderVolume : 0.45);
    return actx;
  }
  function reg(node) { if (current) (synthNodes[current] = synthNodes[current] || []).push(node); }
  function out(pan) {
    if (actx.createStereoPanner && pan) {
      const p = actx.createStereoPanner();
      p.pan.value = pan;
      p.connect(master);
      return p;
    }
    return master;
  }
  function tone(freq, dur, type, vol, pan, delay, slideTo) {
    const c = actx, t0 = c.currentTime + (delay || 0);
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(out(pan));
    o.start(t0); o.stop(t0 + dur + 0.05);
    reg(o);
  }
  let noiseBuf = null;
  function noise(dur, vol, pan, freq, ftype, delay, q) {
    const c = actx, t0 = c.currentTime + (delay || 0);
    if (!noiseBuf) {
      noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const s = c.createBufferSource(); s.buffer = noiseBuf;
    const f = c.createBiquadFilter(); f.type = ftype || 'lowpass'; f.frequency.value = freq || 1000; f.Q.value = q || 1;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.3, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(out(pan));
    s.start(t0); s.stop(t0 + dur + 0.05);
    reg(s);
    return f;
  }
  function gargle(pan, vol) {
    vol = vol == null ? 0.6 : vol;
    for (let i = 0; i < 9; i++) {
      const f = noise(0.09, 0.5 * vol, pan, 380 + Math.random() * 260, 'bandpass', i * 0.075, 6);
      f.frequency.value = 300 + Math.random() * 400;
    }
    tone(110, 0.7, 'sawtooth', 0.06 * vol, pan, 0, 90);
  }
  function chime(notes, step, type, vol) {
    notes.forEach((n, i) => tone(n, (step || 0.15) * 2.2, type || 'triangle', vol || 0.2, 0, i * (step || 0.15)));
  }
  function melody(seconds, voices) {
    // An original, simple cheerful tune as a placeholder song.
    const scale = [523, 587, 659, 698, 784, 880, 988, 1047];
    const pattern = [0, 2, 4, 2, 5, 4, 2, 0, 1, 3, 5, 3, 4, 2, 1, 0];
    const step = 0.32;
    const n = Math.floor(seconds / step);
    for (let i = 0; i < n; i++) {
      const note = scale[pattern[i % pattern.length]];
      tone(note, step * 0.9, 'triangle', 0.13, 0, i * step);
      if (voices > 1) tone(note * 0.75, step * 0.9, 'square', 0.04, 0, i * step);
      if (i % 4 === 0) tone(note / 4, step * 3.5, 'sine', 0.08, 0, i * step);
    }
  }
  const recipes = {
    gargle: o => gargle(o.pan, o.volume),
    door_close: o => { noise(0.2, 0.5, o.pan, 380); tone(70, 0.22, 'square', 0.2, o.pan, 0, 40); },
    door_bang: o => { noise(0.3, 0.9, o.pan, 240); tone(55, 0.35, 'sine', 0.6, o.pan, 0, 35); },
    // A boom and a string stab. The bear roar on top is the scream.
    jumpscare: () => {
      tone(90, 1.3, 'sine', 0.9, 0, 0, 30);
      noise(0.25, 0.7, 0, 500);
      [622, 659, 932, 988].forEach(pitch => tone(pitch, 0.9, 'sawtooth', 0.12, 0, 0, pitch * 0.94));
    },
    kitten_meow: o => [[1, 'triangle', 0.4], [2, 'sine', 0.2], [3, 'sine', 0.1]].forEach(([harmonic, wave, vol]) => {
      tone(620 * harmonic, 0.22, wave, vol, o.pan, 0, 980 * harmonic);
      tone(980 * harmonic, 0.5, wave, vol, o.pan, 0.14, 560 * harmonic);
    }),
    bear_roar: () => {
      [95, 101, 143].forEach(pitch => tone(pitch, 1.6, 'sawtooth', 0.4, 0, 0, pitch * 0.55));
      for (let i = 0; i < 22; i++) noise(0.11, 0.8, 0, 260 + Math.random() * 380, 'bandpass', i * 0.065, 2);
    },
    redban_scream: () => { tone(480, 1.1, 'sawtooth', 0.22, 0, 0.05, 1100); tone(500, 1.1, 'square', 0.08, 0, 0.05, 1000); },
    item_throw: () => noise(0.35, 0.45, 0, 1400, 'bandpass'),
    item_pickup: () => { tone(660, 0.08, 'square', 0.12); tone(990, 0.14, 'square', 0.12, 0, 0.08); },
    // Clunk, then a blip of static.
    cam_switch: () => { tone(190, 0.05, 'square', 0.3, 0, 0, 80); noise(0.1, 0.4, 0, 3200, 'bandpass', 0.03); },
    monitor: () => tone(300, 0.07, 'square', 0.07),
    switch: () => tone(1300, 0.03, 'square', 0.1),
    hour_chime: () => tone(880, 0.5, 'sine', 0.12),
    six_am: () => chime([523, 659, 784, 1047, 1319], 0.22, 'triangle', 0.25),
    // Auld Lang Syne, until a real clip is picked for the 'winSong' moment in Clip Studio
    new_year_song: () => {
      const C = 262, D = 294, F = 349, G = 392, A = 440, C5 = 523, D5 = 587, b = 0.42;
      let at = 0;
      [[C, 1], [F, 1.5], [F, .5], [F, 1], [A, 1], [G, 1.5], [F, .5], [G, 1], [A, 1], [F, 1.5], [F, .5], [A, 1], [C5, 1], [D5, 3],
        [D5, 1], [C5, 1.5], [A, .5], [A, 1], [F, 1], [G, 1.5], [F, .5], [G, 1], [A, 1], [F, 1.5], [D, .5], [D, 1], [C, 1], [F, 3]].forEach(([n, len]) => {
        tone(n, len * b * 1.15, 'triangle', 0.22, 0, at);
        tone(n * 2, len * b, 'sine', 0.06, 0, at);
        tone(n / 2, len * b * 1.15, 'sawtooth', 0.03, 0, at);
        at += len * b;
      });
    },
    achievement: () => chime([784, 988, 1175], 0.1),
    adam_ray: () => chime([392, 494, 587, 784, 587, 784], 0.16, 'sawtooth', 0.12),
    tony_put_that_back: () => chime([330, 262, 330, 220], 0.13, 'square', 0.1),
    nicole_song: () => melody(20, 1),
    adam_nicole_duet: () => melody(40, 2),
    lucia_squeak: () => tone(1400, 0.12, 'sine', 0.15, 0, 0, 2000),
    hide: () => { noise(0.25, 0.3, 0, 500); tone(90, 0.15, 'sine', 0.3, 0, 0.12, 50); },
    footsteps: o => { for (let i = 0; i < 5; i++) { noise(0.09, 0.5 * (o.volume || 1), (o.pan || 0) + (i % 2 ? 0.15 : -0.15), 260, 'lowpass', i * 0.45); tone(62, 0.12, 'sine', 0.5 * (o.volume || 1), o.pan, i * 0.45, 40); } },
    donnell_knock: o => [0, 0.16, 0.32].forEach(at => { noise(0.07, 0.6, o.pan, 700, 'lowpass', at); tone(170, 0.08, 'sine', 0.4, o.pan, at, 110); }),
    fiona_horn: o => [0, 0.18].forEach(at => { tone(523, 0.12, 'triangle', 0.3, o.pan, at); tone(659, 0.12, 'triangle', 0.25, o.pan, at); }),
    werewolf_howl: o => { tone(210, 0.5, 'sawtooth', 0.3, o.pan, 0, 520); tone(520, 1.5, 'sawtooth', 0.3, o.pan, 0.45, 330); tone(262, 1.5, 'sine', 0.3, o.pan, 0.45, 165); },
    werewolf_gallop: o => {
      for (let i = 0; i < 12; i++) {
        [0, 0.11, 0.2].forEach(beat => tone(75, 0.1, 'sine', 0.2 + i * 0.05, o.pan, 0.6 + i * 0.45 + beat, 42));
      }
    },
    walk_on: () => { recipes.edit_band(); chime([392, 494, 587, 784], 0.2, 'sawtooth', 0.12); },
    power_down: () => tone(440, 1.6, 'sawtooth', 0.18, 0, 0, 40),
    pat_giggle: o => { for (let i = 0; i < 6; i++) tone(650 + (i % 2) * 120, 0.07, 'triangle', 0.1 * (o.volume || 1), o.pan, i * 0.09); },
    pc_post: () => chime([880, 1320], 0.08, 'sine'),
    keyboard: () => { for (let i = 0; i < 10; i++) noise(0.025, 0.25, 0, 3000, 'highpass', i * 0.08 + Math.random() * 0.03); },
    // tasks
    task_complete: () => chime([523, 784, 1047], 0.09, 'square', 0.12),
    mess_clean: () => { noise(0.18, 0.35, 0, 2400, 'bandpass', 0, 2); tone(900, 0.08, 'sine', 0.08, 0, 0.1, 1400); },
    edit_bell: () => { tone(1568, 0.6, 'sine', 0.2); tone(2350, 0.4, 'sine', 0.08); },
    edit_laugh: () => { for (let i = 0; i < 5; i++) noise(0.09, 0.3, 0, 900 + i * 60, 'bandpass', i * 0.08, 3); },
    edit_band: () => { tone(196, 0.3, 'sawtooth', 0.12); tone(247, 0.3, 'sawtooth', 0.1); tone(294, 0.3, 'sawtooth', 0.1); },
    edit_bucket: () => { noise(0.12, 0.6, 0, 300); tone(90, 0.25, 'sine', 0.4, 0, 0, 60); },
    edit_wrong: () => { tone(220, 0.25, 'square', 0.15); tone(160, 0.35, 'square', 0.15, 0, 0.22); },
    crowd_laugh: o => { for (let i = 0; i < 14; i++) noise(0.12, 0.25 * (o.volume || 1), (Math.random() - 0.5) * 1.4, 600 + Math.random() * 700, 'bandpass', i * 0.07, 2); },
    joke_groan: () => tone(260, 0.8, 'sawtooth', 0.12, 0, 0, 130),
    upload_ding: () => chime([659, 880, 1319, 1760], 0.08, 'sine', 0.2),
    mod_reject: () => { tone(300, 0.15, 'square', 0.15); tone(300, 0.15, 'square', 0.15, 0, 0.2); },
    // polish
    item_hit: o => { noise(0.12, 0.7, o.pan, 500); tone(140, 0.18, 'sine', 0.5, o.pan, 0, 60); tone(900, 0.08, 'square', 0.1, o.pan, 0.02, 1600); },
    heartbeat: o => { tone(55, 0.14, 'sine', 0.6 * (o.volume || 1)); tone(50, 0.16, 'sine', 0.45 * (o.volume || 1), 0, 0.22); },
    ui_click: () => tone(700, 0.04, 'square', 0.06),
    crowd_cheer: o => { for (let i = 0; i < 30; i++) noise(0.25, 0.18 * (o.volume || 1), (Math.random() - 0.5) * 1.6, 800 + Math.random() * 1500, 'bandpass', i * 0.06, 1.5); },
    voicemail_beep: () => { tone(1000, 0.35, 'sine', 0.15); },
    ambience: o => {
      // low room hum + faint air: runs ~10 minutes, stopped when the night ends
      const v = o.volume == null ? 0.35 : o.volume;
      tone(55, 600, 'sine', 0.05 * v);
      tone(110.5, 600, 'sine', 0.015 * v);
      noise(600, 0.03 * v, 0, 300, 'lowpass');
    }
  };
  function fallback(name, opts) {
    if (!cfg().placeholderBeeps) return;
    const r = recipes[name];
    if (!r || !ctx()) return;
    current = name;
    try { r(opts || {}); } catch (e) { /* ignore */ }
    current = null;
  }
})();
