// =====================================================================
// VOICES: plays the real clips on game events.
//   config/voices.js  how each moment behaves (chance, overlap, caption)
//   config/clips.js   the clips and which moments use them (Clip Studio)
// KT.Voices.say(eventName, { side, force, volume }) can be called from anywhere.
// =====================================================================
(function () {
  const U = KT.util;
  const cfg = () => KTConfig.voices || {};
  const isPlaying = audio => audio && !audio.paused && !audio.ended;
  let busyUntil = 0, lastCaption = -1e9;
  let current = null;   // the line being said: { audio, name, side, loudness }
  const heard = {};     // moment -> clips already used, so none repeats until they've all had a turn

  function linesFor(name) {
    return (KTConfig.clips || []).filter(c => (c.events || []).includes(name));
  }
  function pickLine(name) {
    const lines = linesFor(name), used = heard[name] || [];
    const fresh = lines.filter(line => !used.includes(line));
    const notJustHeard = lines.filter(line => line !== used[used.length - 1]);
    const line = U.pick([fresh, notJustHeard, lines].find(options => options.length));
    heard[name] = fresh.length ? [...used, line] : [line];
    return line;
  }
  const effectId = sound => Object.keys(cfg().effects || {}).find(id => id.split(':')[1] === sound);
  const fileOnSide = (clip, pan) => (clip.sides && pan ? `${clip.sound}__${pan < 0 ? 'left' : 'right'}` : clip.sound);

  const LONG_CAPTION = 140;   // letters; anything longer goes up a sentence at a time
  const showCaption = (text, { who, side }) => KT.subtitle(`${who ? who + ': ' : ''}"${text}"`, side, null, 'voice');

  function captionWhole(clip, text, speaker) {
    const caption = showCaption(text, speaker);
    if (!caption || !clip) return;
    const fit = () => { if (isFinite(clip.duration)) caption.keep(clip.duration + 0.4); };
    if (clip.readyState >= 1) fit(); else clip.addEventListener('loadedmetadata', fit, { once: true });
  }
  // Each sentence gets a share of the clip to match its length.
  function captionBySentence(clip, text, speaker) {
    let lettersBefore = 0, caption = null;
    const waiting = text.match(/[^.!?]+[.!?]*\s*/g).map(sentence => {
      const startsAt = lettersBefore / text.length;
      lettersBefore += sentence.length;
      return { words: sentence.trim(), startsAt };
    });
    clip.addEventListener('timeupdate', () => {
      if (!waiting.length || !(clip.currentTime / clip.duration >= waiting[0].startsAt)) return;
      if (caption) caption.remove();
      caption = showCaption(waiting.shift().words, speaker);
      const endsAt = waiting.length ? waiting[0].startsAt : 1;
      if (caption) caption.keep(endsAt * clip.duration - clip.currentTime + 0.4);
    });
  }

  const isTalking = () => performance.now() < busyUntil || isPlaying(current && current.audio);
  const isVisit = ({ name }) => name.startsWith('visit:');
  const VISITOR_TALKED_OVER = 0.3;

  // Tony talks about people from the desk, so he only comes from a door when he's the one standing there.
  const sideOf = (clip, { name, side }) => (clip.who === 'TONY' && !name.endsWith(':tony') ? undefined : side);
  const throughDoor = side => (side && KT.Office.isDoorClosed(side) ? cfg().shutDoorVolume : 1);

  function stopTalking() {
    if (!current) return;
    if (current.audio) {
      KT.LipSync.forget(current.audio);
      KT.Sound.fadeOut(current.audio);
    }
    document.querySelectorAll('#subtitles .sub.voice').forEach(caption => caption.remove());
    current = null;
    busyUntil = 0;
  }
  // Visitors keep going, quietly, so a monster at the other door doesn't end their bit.
  function makeWay() {
    if (current && current.audio && isVisit(current)) current.audio.volume *= VISITOR_TALKED_OVER;
    else stopTalking();
  }
  function startTalking(line) {
    current = line;
    const { audio } = line, startedAt = performance.now();
    busyUntil = startedAt + 5000;   // until we know the real length
    if (!audio) return;
    audio.addEventListener('loadedmetadata', () => {
      if (current === line && isFinite(audio.duration)) busyUntil = startedAt + (audio.duration + cfg().gap) * 1000;
    }, { once: true });
    audio.addEventListener('error', () => { if (current === line) busyUntil = 0; }, { once: true });
  }

  const WRITTEN_LINE_LASTS = 1500;
  function caption(audio, clip, speaker) {
    const now = performance.now();
    // replace the monster's written line for this same moment
    document.querySelectorAll('#subtitles .sub.mline').forEach(d => { if (now - (d._at || 0) < WRITTEN_LINE_LASTS) d.remove(); });
    lastCaption = now;
    if (audio && clip.text.length > LONG_CAPTION) captionBySentence(audio, clip.text, speaker);
    else captionWhole(audio, clip.text, speaker);
  }

  const SIDES = [-1, 1];
  const LOADS_WHEN_PLAYED = /^(menu:|visit:|fiona:joke|win|nightIntro|sound:(nicole_song|adam_nicole_duet))/;
  // 'atDoor:pat' needs Pat. 'laugh' and 'sound:door_bang' don't need anyone.
  function isTonight(moment, night) {
    const isHere = { ...Object.fromEntries(Object.keys(KTConfig.monsters).map(id => [id, !!night.monsters[id]])), fiona: !!night.fiona, shane: !!night.shane };
    return moment.split(':').every(part => isHere[part] !== false) && (night.bucket || !moment.startsWith('pulled:'));
  }

  KT.Voices = {
    // The clips this night can use, for preloading. Long ones load when they start.
    soundsFor(night) {
      const moments = Object.keys({ ...cfg().events, ...cfg().effects }).filter(name => !LOADS_WHEN_PLAYED.test(name) && isTonight(name, night));
      const used = (KTConfig.clips || []).filter(clip => (clip.events || []).some(id => moments.includes(id)));
      return [...new Set(used.flatMap(clip => (clip.sides ? SIDES : [0]).map(pan => fileOnSide(clip, pan))))];
    },
    // The file picked in Clip Studio for a sound effect, if there is one.
    effectFile(sound, pan) {
      const id = effectId(sound);
      return id && linesFor(id).length ? fileOnSide(pickLine(id), pan) : null;
    },
    effectId,
    isTalking,
    has(name) { return linesFor(name).length > 0; },
    // Did a captioned voice line start in the last `ms`?
    recent(ms) { return performance.now() - lastCaption < ms; },

    // They've gone, so they stop talking.
    hush(person) {
      const line = KT.LipSync.lineBy(person);
      if (line) this.stop(line.audio);
    },
    stop(audio) {
      if (current && current.audio === audio) stopTalking();
      else if (audio && audio.pause) audio.pause();
    },

    say(name, opts = {}) {
      const moment = (cfg().events || {})[name];
      if (!cfg().enabled || !moment || !this.has(name)) return false;
      const isUrgent = opts.force || moment.cutsIn;
      if (!isUrgent && !this.canSay(name, moment)) return false;
      if (isUrgent && !moment.overlap) makeWay();

      const clip = pickLine(name), side = sideOf(clip, { name, side: opts.side });
      const loudness = cfg().volume * (clip.volume || 1) * (opts.volume || 1);
      const audio = KT.playSound(clip.sound, { volume: loudness * throughDoor(side) });
      KT.LipSync.follow(audio, { file: clip.sound, moment: name });
      if (!moment.overlap) startTalking({ audio, name, side, loudness });
      if (clip.text && moment.caption !== false) caption(audio, clip, { who: clip.who || opts.who, side });
      return audio || true;   // the audio element, so callers can wait for the end
    },
    canSay(name, { overlap, chance = 1 }) {
      const isAlreadyTalking = KT.LipSync.lineBy(name.split(':').pop());   // in a sound effect, like Dedrick's mumble
      return !isAlreadyTalking && (overlap || !isTalking()) && Math.random() <= chance;
    },
    // Waits for the moment's `after` seconds, then speaks if `isStillOn()`.
    sayAfter(name, opts, isStillOn) {
      const { after } = (cfg().events || {})[name] || {};
      if (!after) this.say(name, opts);
      else KT.after(after, () => { if (isStillOn()) this.say(name, opts); });
    }
  };

  KT.bus.on('door', ({ side }) => {
    if (current && current.audio && current.side === side) current.audio.volume = Math.min(1, current.loudness * throughDoor(side));
  });
  KT.bus.on('monster:atDoor', ({ monster, side }) =>
    KT.Voices.sayAfter(`atDoor:${monster.id}`, { side }, () => monster.atDoorSide === side));
  KT.bus.on('monster:charging', ({ monster, side }) =>
    KT.Voices.sayAfter(`charging:${monster.id}`, { side }, () => monster.isCharging));
  KT.bus.on('monster:leftDoor', ({ monster }) => KT.Voices.hush(monster.id));
  ['blocked', 'ignored', 'pleased', 'restless', 'calmed'].forEach(moment =>
    KT.bus.on('monster:' + moment, ({ monster, side }) => KT.Voices.say(`${moment}:${monster.id}`, { side })));
  KT.bus.on('monster:turnedAway', ({ side }) => KT.Voices.say('fiona:turnAway', { side }));
  KT.bus.on('item:bounced', d => KT.Voices.say('bounced', { side: d && d.side }));
  KT.bus.on('item:used', d => { if (d && d.type) KT.Voices.say('used:' + d.type, { side: d.side, force: d.type === 'goldenTicket' }); });
  KT.bus.on('task:done', id => { if (id === 'reddit') KT.Voices.say('roast', { force: true }); });
})();
