// Friends who drop by a doorway, say their bit and leave (config/visitors.js).
// They wait until you're at the desk with a free, open door, one at a time.
(function () {
  'use strict';
  const KT = window.KT, U = KT.util;
  const config = () => KTConfig.visitors;
  const SIDES = ['left', 'right'];
  const LONGEST_CLIP = 32;

  const canStay = side => !KT.state.powerOut && !KT.Office.isDoorClosed(side) && !KT.Monsters.atDoor(side).length && !KT.Fiona.isGuarding(side);
  const isFree = side => canStay(side) && !KT.Office.wasJustCleared(side);
  function isPlayerAtDesk() {
    const { camsUp, pcOpen, hiding, cutscene } = KT.state;
    return !(camsUp || pcOpen || hiding || cutscene || KT.Shane.isAbout());
  }
  const spoken = ({ who }, line) => `${who}: ${line}`;
  const isPlaying = clip => clip && !clip.ended && !clip.error;

  KT.Visitors = {
    setupNight(nightConfig) {
      this.visit = null;
      this.expected = (nightConfig.visitors || []).map(id =>
        ({ id, at: U.range(config().people[id].comes) * KTConfig.settings.hourSeconds }));
    },
    expect(id, seconds) { this.expected.push({ id, at: KT.state.t + seconds }); },
    update(dt) {
      if (this.visit) this.continueVisit(dt);
      else this.welcomeNext();
    },
    welcomeNext() {
      const next = this.expected.find(({ at }) => KT.state.t >= at);
      const side = next && isPlayerAtDesk() && U.pick(SIDES.filter(isFree));
      if (side) this.arrive(next.id, side);
    },
    arrive(id, side) {
      const person = config().people[id];
      this.expected = this.expected.filter(guest => guest.id !== id);
      this.visit = { id, person, side, lines: [...U.pick(person.bits)], secondsLeft: 0, age: 0 };
      KT.toast(person.arriveLine);
      this.visit.clip = KT.Voices.say('visit:' + id, { side, who: person.who, force: true });
      if (this.visit.clip) this.visit.lines = [];
    },

    continueVisit(dt) {
      const { visit } = this;
      if (!canStay(visit.side)) {
        this.leaveEarly();
        return;
      }
      visit.age += dt;
      visit.secondsLeft -= dt;
      if (visit.secondsLeft > 0 || (isPlaying(visit.clip) && visit.age < LONGEST_CLIP)) return;
      if (visit.lines.length) this.sayNextLine();
      else this.finish();
    },
    sayNextLine() {
      const { visit } = this, { lineSeconds } = config();
      const subtitle = KT.subtitle(spoken(visit.person, visit.lines.shift()), visit.side, null, 'voice');
      if (subtitle) subtitle.keep(lineSeconds);
      visit.secondsLeft = lineSeconds;
    },
    finish() {
      const { person: { thanks }, side } = this.visit;
      this.visit = null;
      KT.Office.markCleared(side);
      KT.Events.runActions(thanks);
    },
    leaveEarly() {
      const { id, person, side, clip } = this.visit;
      this.visit = null;
      KT.Office.markCleared(side);
      KT.Voices.stop(clip);
      KT.subtitle(spoken(person, person.leaveEarly), side);
      if (person.comesBack) this.expect(id, person.comesBack);
    },

    isAt(side) { return !!this.visit && this.visit.side === side; },
    doorSprites(side) {
      if (!this.isAt(side)) return [];
      const { art, name } = this.visit.person;
      return [{ key: 'visitor', art, mood: 'sing', cls: 'friend', title: name, x: 50, y: 112, h: 112 }];
    },
    artFor(nightConfig) { return (nightConfig.visitors || []).map(id => config().people[id].art); }
  };
})();
