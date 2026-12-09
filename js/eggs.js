// =====================================================================
// EASTER EGGS / HELPERS / BUFFS: scripted effects + simple actions for
// the event engine (js/events.js). Parameters come from config/events.js.
// =====================================================================
(function () {
  'use strict';
  const KT = window.KT, U = KT.util, E = KT.Events;

  // ---------------------------------------------------------------- actions
  E.defineAction('toast', a => KT.toast(a.text, a.cls));
  E.defineAction('sound', a => KT.playSound(a.name, { volume: a.volume }));
  E.defineAction('stopSound', a => KT.stopSound(a.name));
  E.defineAction('power', a => KT.Game.addPower(a.add || 0));
  E.defineAction('cap', () => KT.Items.addCap(KT.Items.nextCap()));
  E.defineAction('modifier', a => {
    const m = KT.state.mods;
    m[a.key] = (m[a.key] != null ? m[a.key] : 1) * (a.mult != null ? a.mult : 1) + (a.add || 0);
  });
  E.defineAction('camFuzz', a => KT.Cameras.fuzz(a.room || 'random', a.seconds || 30));
  E.defineAction('achievement', a => KT.achievement(a));
  E.defineAction('flashArt', a => KT.flashArt(a.art, a.seconds));
  E.defineAction('hearts', () => KT.hearts());
  E.defineAction('bigLine', a => KT.bigLine(a.text, a.seconds));
  E.defineAction('subtitle', a => KT.subtitle(a.text, a.side));
  E.defineAction('signal', a => E.signal(a.name));
  E.defineAction('fire', a => E.fire(a.id));

  // ---------------------------------------------------------------- generic effects
  E.defineEffect('actions', (ev, p) => E.runActions(p.actions));

  // A clickable prop on a camera (e.g. the 3am bucket).
  E.defineEffect('spawnProp', (ev, p) => {
    const id = 'prop-' + p.propId;
    E.addActor(id, {
      room: p.room, art: p.art, x: p.x, y: p.y, h: p.h, cls: 'prop', z: 150,
      onClick: () => {
        E.removeActor(id);
        KT.input('prop:' + p.propId);
        E.runActions(p.onClick);
      }
    });
    if (p.lifetime) KT.after(p.lifetime, () => E.removeActor(id));
  });

  // ---------------------------------------------------------------- Adam Ray
  // Walks into the booth pointing at you, then storms off and drags the most
  // dangerous monster "to the show" for the rest of the night.
  E.defineEffect('adamRay', (ev, p) => {
    E.setActive('adamRay', true);
    E.signal('adamRay:begin'); // the duet event listens for this
    const duet = E.isActive('duet');
    if (!duet) KT.playSound(p.sound);
    KT.Office.forceCamsDown();
    if (p.holdMonstersDuring) KT.state.holdMonsters++;
    const target = KT.Monsters.mostDangerous();
    const said = KT.LipSync.lineBy('adam');
    KT.Office.cutscene({ art: p.art, line: said ? `"${said.words}"` : p.line, target, seconds: p.pointSeconds });
    KT.after(p.pointSeconds, () => {
      if (target && !target.banished) {
        target.banish();
        KT.toast(U.fmt(p.dragLine, { monster: target.name }), 'big');
      } else KT.toast(p.noTargetLine);
    });
    KT.after(p.pointSeconds + 1.6, () => {
      if (p.holdMonstersDuring) KT.state.holdMonsters = Math.max(0, KT.state.holdMonsters - 1);
      E.setActive('adamRay', false);
      KT.Office.endCutscene();
      if (E.isActive('duet')) E.addActor('duetAdam', Object.assign({ room: 'stage', art: p.art, mood: 'sing', cls: 'singing', z: 120 }, (E.data.duet || {}).adamSpot));
    });
  });

  // ---------------------------------------------------------------- Nicole Tran
  // Sings on the main stage. Every monster is drawn to the stage and frozen.
  E.defineEffect('nicoleSong', (ev, p) => {
    const t0 = KT.state.t;
    const d = (E.data.nicole = { start: t0, until: t0 + p.freezeSeconds, p });
    E.setActive('nicole', true);
    KT.playSound(p.sound);
    KT.Monsters.alive().forEach(m => { m.sendToStage(); m.freezeUntil(d.until); });
    E.addActor('nicole', Object.assign({ room: 'stage', art: p.art, mood: 'sing', cls: 'singing', z: 120 }, p.spot));
    KT.toast(p.toast, 'big');
    KT.Cameras.alert('stage', true);
    const end = () => {
      if (KT.state.t < d.until - 0.01) { KT.after(d.until - KT.state.t, end); return; }
      E.removeActor('nicole');
      E.removeActor('duetAdam');
      E.setActive('nicole', false);
      E.setActive('duet', false);
      KT.Cameras.alert('stage', KT.Tasks.mess.length > 0);
      KT.toast(p.endToast);
    };
    KT.after(p.freezeSeconds, end);
  });

  // Adam Ray summoned while Nicole sings: duet, double freeze, achievement.
  E.defineEffect('duet', (ev, p) => {
    const d = E.data.nicole;
    if (!d) return;
    E.setActive('duet', true);
    E.data.duet = p;
    (p.stopSounds || []).forEach(KT.stopSound);
    KT.playSound(p.sound);
    d.until = d.start + d.p.freezeSeconds * (p.freezeMultiplier || 2);
    KT.Monsters.alive().forEach(m => m.freezeUntil(d.until));
    KT.toast(p.toast, 'big');
    KT.achievement(p.achievement);
  });

  // ---------------------------------------------------------------- Timmy No Brakes
  // Appears on the fridge cam reaching for a can. Click him in time = buff.
  E.defineEffect('timmy', (ev, p) => {
    let done = false;
    E.setActive('timmy', true);
    if (p.hintOnCameraButton) KT.Cameras.alert(p.room, true);
    KT.Voices.say('timmy:appear');
    E.addActor('timmy', Object.assign({
      room: p.room, art: p.art, cls: 'timmy-reach', z: 130, title: 'Timmy No Brakes',
      onClick: () => { if (!done) { done = true; success(); } }
    }, p.spot));
    KT.after(p.windowSeconds, () => { if (!done) { done = true; fail(); } });

    function success() {
      KT.Voices.hush('timmy');
      KT.Cameras.alert(p.room, false);
      E.updateActor('timmy', { cls: 'timmy-return', onClick: null });
      if (p.showTony) E.addActor('tony', Object.assign({ room: p.room, art: p.tonyArt, cls: 'tony-pop', z: 140 }, p.tonySpot));
      KT.playSound(p.sound);
      KT.bigLine(p.line, 4.5);
      E.runActions(p.onSuccess);
      KT.after(3.5, () => { E.removeActor('timmy'); E.removeActor('tony'); E.setActive('timmy', false); });
    }
    function fail() {
      KT.Cameras.alert(p.room, false);
      E.updateActor('timmy', { cls: 'timmy-steal', onClick: null });
      KT.Voices.say('timmy:fail', { force: true });
      E.runActions(p.onFail);
      KT.after(2.2, () => { E.removeActor('timmy'); E.setActive('timmy', false); });
    }
  });
})();
