// =====================================================================
// MONSTERS: registry + shared base classes.
//
// Add a monster:
//   1. config/monsters.js: add an entry with `module: 'mymonster'`
//   2. js/monsters/mymonster.js:
//        KT.Monsters.define('mymonster', (Base, PathMonster) =>
//          class extends PathMonster { ...override hooks... });
//   3. index.html: add the <script> tag
//   4. config/nights.js: add it to a night's monsters list
//
// Hooks you can override: init, tick(dt), onArriveAtDoor(side),
//   onDoorBlockedTick(dt), blockNeeded(), onBlocked(side), onFooled(side),
//   onSentToStage(), danger(), art(), camSprite(room), doorSprite(side)
// =====================================================================
(function () {
  'use strict';
  const KT = window.KT, U = KT.util;

  class Monster {
    constructor(id, cfg) {
      this.id = id;
      this.cfg = cfg;
      this.name = cfg.name || id;
      this.banished = false;
      this.frozenUntil = -1;
      this.stunUntil = -1;
      this.room = null;        // camera room they're visible in (null = unseen)
      this.atDoorSide = null;  // 'left' | 'right' when standing in your doorway
      this.attackTimer = 0;
      this.blockedTime = 0;
      this.searchTime = 0;     // seconds spent looking for you while you hide
      this.init();
    }
    init() {}
    get now() { return KT.state.t; }

    // Active = allowed to move (their hour has come and they're not banished).
    isActive() {
      const st = KT.state;
      return !this.banished && KT.Bucket.isUp(this) && st.hour >= (this.cfg.activeFrom || 0) && st.t >= (st.nightCfg.graceSeconds || 0);
    }
    isFrozen() { return this.now < this.frozenUntil; }
    isStunned() { return this.now < this.stunUntil; }
    isHeld() { return this.isFrozen() || this.isStunned() || KT.state.holdMonsters > 0; }

    update(dt) {
      if (!this.isActive() || this.isHeld()) return;
      if (this.atDoorSide) this.handleDoor(dt);
      else this.tick(dt);
    }
    tick() {}

    // Aggression 0-20: chance out of 20 to act on a move tick.
    roll() { return Math.random() * 20 < (this.cfg.aggression || 0); }

    // ------------------------------------------------ doors
    // On nights with a `doorGap`, people take turns: one per door, a few seconds apart,
    // and not while a friend is in the middle of their bit.
    // (They can always walk up behind Tony. He sends them away.)
    isMyTurn(side) {
      const { nightCfg, t, lastArrivalAt = -Infinity } = KT.state;
      if (!nightCfg.doorGap) return true;
      const atDoor = KT.Monsters.atDoor(side);
      if (atDoor.some(monster => monster.tellOff)) return true;
      return !atDoor.length && !KT.Visitors.isAt(side) && !KT.Office.wasJustCleared(side) && t - lastArrivalAt >= nightCfg.doorGap;
    }
    doorClosed(side) { return KT.Office.isDoorClosed(side); }
    arriveAtDoor(side) {
      if (KT.Fiona.isGuarding(side)) {
        KT.Fiona.turnAway(this);
        return;
      }
      const boss = KT.Monsters.atDoor(side).find(monster => monster.tellOff);
      if (boss) {
        boss.tellOff(this);
        return;
      }
      this.room = null;
      this.atDoorSide = side;
      KT.state.lastArrivalAt = KT.state.t;
      const st = KT.state, nc = st.nightCfg || {};
      this.attackTimer = U.range(this.cfg.attackDelay != null ? this.cfg.attackDelay : 4) * (nc.attackDelayMult || 1);
      // Looking at the cameras or the PC when they arrive? You get a moment to look up.
      if (st.camsUp || st.pcOpen) this.attackTimer += nc.busyBonus || 0;
      this.blockedTime = 0;
      this.onArriveAtDoor(side);
      KT.bus.emit('monster:atDoor', { monster: this, side });
    }
    onArriveAtDoor() {}
    leaveDoor() {
      if (this.atDoorSide) {
        KT.Office.markCleared(this.atDoorSide);
        KT.bus.emit('monster:leftDoor', { monster: this });
      }
      this.atDoorSide = null;
      this.blockedTime = 0;
      this.searchTime = 0;
    }
    handleDoor(dt) {
      const side = this.atDoorSide;
      if (this.doorClosed(side)) {
        this.blockedTime += dt;
        this.onDoorBlockedTick(dt);
        if (this.blockedTime >= this.blockNeeded()) {
          this.leaveDoor();
          this.onBlocked(side);
          KT.bus.emit('monster:blocked', { monster: this, side });
        }
        return;
      }
      if (KT.Hide.worksOn(this)) {
        this.searchBooth(dt);
        return;
      }
      this.searchTime = 0;
      this.attackTimer -= dt;
      if (this.attackTimer <= 0) this.tryAttack();
    }
    searchBooth(dt) {
      KT.Hide.showSearcher(this);
      this.searchTime += dt;
      if (this.searchTime >= KTConfig.hide.searchSeconds) KT.Hide.giveUpSearch(this);
    }
    blockNeeded() { return this.cfg.blockSeconds != null ? this.cfg.blockSeconds : 3; }
    onDoorBlockedTick() {}
    onBlocked() {}
    tryAttack() {
      if (KT.Items.consumeDisguise(this)) this.fallForDisguise();
      else KT.Game.jumpscare(this);
    }
    fallForDisguise() {
      const side = this.atDoorSide;
      KT.toast(`${this.name} fell for the cap disguise and wandered off.`);
      if (!side) return;   // power-out visitors don't use the doors
      this.leaveDoor();
      this.onFooled(side);
    }
    onFooled(side) { this.onBlocked(side); }

    // ------------------------------------------------ external effects
    sendToStage() { this.leaveDoor(); this.room = 'stage'; this.onSentToStage(); }
    onSentToStage() {}
    stun(sec) { this.stunUntil = Math.max(this.stunUntil, this.now + sec); }
    freezeUntil(t) { this.frozenUntil = Math.max(this.frozenUntil, t); }
    banish() {
      this.banished = true;
      this.leaveDoor();
      this.room = null;
      KT.bus.emit('monster:banished', this);
    }
    immuneTo(effectType) { return (this.cfg.immuneTo || []).includes(effectType); }

    // 0..1: how close to getting you. Used by Adam Ray and power-outs.
    danger() { return this.atDoorSide ? 1 : 0; }

    // ------------------------------------------------ drawing
    art() { return this.cfg.art; }
    stateClass() {
      return (this.isFrozen() ? ' frozen' : '') + (this.isStunned() ? ' stunned' : '') + ' m-' + this.id;
    }
    // How the drawing acts (see MOODS in js/toons/person.js).
    mood() {
      if (this.isFrozen() || this.isStunned()) return 'frozen';
      return this.atDoorSide ? 'door' : 'idle';
    }
    sprite() { return { art: this.art(), mood: this.mood(), cls: this.stateClass() }; }
    camSprite(room) {
      if (this.banished || this.room !== room) return null;
      return this.sprite();
    }
    doorSprite(side) {
      if (this.banished || this.atDoorSide !== side) return null;
      return this.sprite();
    }
  }

  // Walks a fixed path of rooms toward one of the doors.
  class PathMonster extends Monster {
    init() {
      this.side = null;
      this.moveT = U.range(this.cfg.moveEvery);
      this.waitT = U.range(this.cfg.startDelay || 0);
      this.choosePath();
    }
    choosePath() {
      const sides = Object.keys(this.cfg.paths);
      this.side = U.pick(sides);
      this.path = this.cfg.paths[this.side];
      this.idx = 0;
      this.room = this.path[0];
    }
    tick(dt) {
      if (this.waitT > 0) { this.waitT -= dt; return; }
      this.moveT -= dt;
      if (this.moveT <= 0) {
        this.moveT = U.range(this.cfg.moveEvery);
        if (this.roll()) this.advance();
      }
    }
    advance() {
      const isNextStepTheDoor = this.idx + 1 >= this.path.length;
      if (isNextStepTheDoor && !this.isMyTurn(this.side)) return;
      this.idx++;
      if (this.idx >= this.path.length) this.arriveAtDoor(this.side);
      else { this.room = this.path[this.idx]; KT.bus.emit('monster:moved', this); }
    }
    goHome() { this.leaveDoor(); this.choosePath(); }
    retreat(steps) {
      this.leaveDoor();
      this.idx = Math.max(0, this.path.length - steps);
      this.room = this.path[this.idx];
    }
    onBlocked() { this.goHome(); }
    onSentToStage() { this.choosePath(); this.room = 'stage'; }
    danger() {
      if (this.atDoorSide) return 1;
      return this.idx / this.path.length;
    }
  }

  KT.Monsters = {
    Base: Monster,
    PathMonster,
    types: {},
    list: [],
    define(type, make) { this.types[type] = make(Monster, PathMonster); },
    setupNight(nightCfg) {
      this.list = [];
      Object.entries(nightCfg.monsters || {}).forEach(([id, ov]) => {
        const base = KTConfig.monsters[id];
        if (!base || ov === false || (ov && ov.enabled === false)) return;
        const cfg = U.merge({}, base, ov || {});
        const Cls = this.types[cfg.module || id];
        if (!Cls) { console.warn('No monster module for', id); return; }
        this.list.push(new Cls(id, cfg));
      });
    },
    update(dt) { this.list.forEach(m => m.update(dt)); },
    get(id) { return this.list.find(m => m.id === id); },
    alive() { return this.list.filter(m => !m.banished); },
    active() { return this.list.filter(m => m.isActive()); },
    atDoor(side) { return this.list.filter(m => !m.banished && m.atDoorSide === side); },
    atOpenDoors() { return this.alive().filter(m => m.atDoorSide && !m.doorClosed(m.atDoorSide)); },
    mostDangerous() {
      let pool = this.active();
      if (!pool.length) {
        // nobody moving yet: pick from whoever is awake this hour
        const h = KT.state ? KT.state.hour : 0;
        pool = this.alive().filter(m => h >= (m.cfg.activeFrom || 0));
        if (!pool.length) pool = this.alive();
      }
      let best = null, score = -1;
      pool.forEach(m => {
        const s = m.danger() + (m.cfg.dangerBonus || 0);
        if (s > score) { score = s; best = m; }
      });
      return best;
    },
    // D-Madness isn't a monster, but he takes up a place on the cameras like one.
    onCameras() { return [...this.list, KT.DMadness]; },
    hasPlaceIn(room, newcomer) {
      const { spots } = KTConfig.rooms[room];
      const others = this.onCameras().filter(person => person !== newcomer && person.camSprite(room) && !spots[person.id]);
      return !!spots[newcomer.id] || others.length < spots.default.x.length;
    },
    // Sprites for one camera room, positioned using rooms.js spots.
    camSprites(room) {
      const { spots } = KTConfig.rooms[room];
      const visible = this.onCameras().map(monster => ({ monster, sprite: monster.camSprite(room) })).filter(({ sprite }) => sprite);
      const present = visible.map(({ monster }) => monster);
      return visible.map(({ monster, sprite }) => {
        const spot = spots[monster.id] || { ...spots.default, x: this.placeFor(monster, present, spots) };
        return { key: 'm-' + monster.id, ...spot, ...sprite };
      });
    },
    // They keep their place until they leave the room.
    placeFor(monster, present, spots) {
      const places = spots.default.x;
      const taken = present.filter(other => other !== monster).map(({ id, place }) => (spots[id] ? spots[id].x : place));
      const isFree = place => !taken.includes(place);
      if (!places.includes(monster.place) || !isFree(monster.place)) monster.place = places.find(isFree) || places[0];
      return monster.place;
    },
    artFor(nightCfg) {
      const ids = [];
      Object.keys(nightCfg.monsters || {}).forEach(id => {
        const c = KTConfig.monsters[id];
        if (!c) return;
        ids.push(c.art);
        (c.extraArt || []).forEach(d => ids.push(d));
        (c.disguises || []).forEach(d => ids.push(d));
      });
      return ids;
    }
  };
})();
