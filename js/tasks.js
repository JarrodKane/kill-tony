// =====================================================================
// TASKS: jobs that earn throwables. Config: config/tasks.js
//   - Clean the stage (mess you click on CAM 1A)
//   - KT Cutter (PC app): repeat the edit pattern
//   - The TO-DO sticky note on the desk lists them all
// =====================================================================
(function () {
  'use strict';
  const KT = window.KT, U = KT.util;
  const $ = id => document.getElementById(id);
  const T = () => KTConfig.tasks;

  const Tasks = (KT.Tasks = {
    setupNight() {
      const st = KT.state;
      st.cutterRewards = 0;
      st.stageCleans = 0;
      this.mess = [];
      this.messUid = 0;
      this.stageReadyAt = T().cleanStage.firstAt || 0;
      this.cutterReadyAt = 0;
      this.renderTodo(true);
    },

    // Joke books are heavy: you can only carry so many at once (tasks.maxBooks).
    isBook(type) { return (T().books || []).includes(type); },
    booksFull() { return KT.state.inventory.filter(t => this.isBook(t)).length >= T().maxBooks; },
    // Each job takes longer to come back every time you do it.
    wait(c, timesDone) { return c.cooldown + (c.cooldownGrow || 0) * (timesDone - 1); },

    // Give an item. Returns false if your pockets are full.
    give(type) {
      const st = KT.state;
      const d = KTConfig.items[type];
      if (!d) return false;
      if (d.kind === 'cap') {
        KT.Items.addCap();
      } else {
        if (st.inventory.length >= KTConfig.settings.inventorySlots) {
          KT.toast(`No room for the ${d.name.toLowerCase()}! Throw something first.`, 'big');
          return false;
        }
        st.inventory.push(type);
        KT.Items.renderInventory();
      }
      KT.playSound('task_complete');
      KT.Items.flashSlot();
      return true;
    },

    // ------------------------------------------------ clean the stage
    update(dt) {
      const st = KT.state, c = T().cleanStage;
      if (c.enabled && !this.mess.length && st.t >= this.stageReadyAt) this.spawnMess();
      this._todoT = (this._todoT || 0) - dt;
      if (this._todoT <= 0) { this._todoT = 0.5; this.renderTodo(); }
    },
    messKinds: night => [...T().cleanStage.mess, ...KTConfig.flavour.nights[night].mess],
    spawnMess() {
      const c = T().cleanStage;
      const spots = U.shuffled(c.spots).slice(0, c.count);
      const kinds = U.shuffled(this.messKinds(KT.state.night));
      this.mess = spots.map((s, i) => Object.assign({ uid: ++this.messUid }, s, kinds[i % kinds.length]));
      KT.Cameras.alert('stage', true);
    },
    camSprites(room) {
      if (room !== 'stage') return [];
      return this.mess.map(m => ({
        key: 'mess-' + m.uid, art: m.art, x: m.x, y: m.y, h: m.h,
        cls: 'mess', z: 150, title: 'Clean up: ' + m.name, onClick: () => this.clean(m.uid)
      }));
    },
    clean(uid) {
      const m = this.mess.find(x => x.uid === uid);
      if (!m) return;
      const st = KT.state, c = T().cleanStage;
      if (this.isBook(c.reward) && this.booksFull()) { KT.toast(T().fullLine, 'hint'); return; }
      this.mess = this.mess.filter(x => x !== m);
      KT.playSound('mess_clean', { volume: 0.7 });
      this.popAt(m, this.mess.length ? `✓ ${m.name} · ${this.mess.length} left` : '✓ spotless!');
      if (!this.mess.length) {
        this.stageReadyAt = st.t + this.wait(c, ++st.stageCleans);
        KT.Cameras.alert('stage', false);
        if (this.give(c.reward)) KT.toast(c.doneLine, 'big');
        KT.bus.emit('task:done', 'cleanStage');
        this.renderTodo(true);
      }
    },

    // Small tick that floats up where the mess was (instead of a subtitle
    // line across the screen).
    popAt(m, text) {
      const feed = KT.Cameras && (KT.Cameras.wrap || KT.Cameras.feed);
      if (!feed) return;
      const d = U.el('div', 'mess-pop', feed, text);
      d.style.left = m.x + '%';
      d.style.top = (m.y - m.h - 2) + '%';
      setTimeout(() => d.remove(), 1100);
    },

    // ------------------------------------------------ the TO-DO note
    todoLines() {
      const st = KT.state, t = T();
      const lines = [];
      const fmtCd = s => Math.ceil(s) + 's';
      const full = this.booksFull();
      if (t.cleanStage.enabled) {
        const mess = this.mess.length > 0, blocked = mess && full && this.isBook(t.cleanStage.reward);
        const ready = mess && !blocked;
        lines.push({ id: 'stage', text: t.cleanStage.label, where: t.cleanStage.where,
          status: blocked ? 'BOOKS FULL' : mess ? `${this.mess.length} left` : fmtCd(this.stageReadyAt - st.t), ready });
      }
      if (t.cutter.enabled) {
        const cd = this.cutterReadyAt - st.t;
        lines.push({ id: 'cutter', text: t.cutter.label, where: t.cutter.where, status: cd > 0 ? fmtCd(cd) : Cutter.blocked() ? 'BOOKS FULL' : 'READY', ready: cd <= 0 && !Cutter.blocked() });
      }
      const r = KTConfig.desk.redditPc;
      if (r && r.enabled && KT.PC.apps.reddit.target()) {
        const cd = Math.max(0, (st.pcReadyAt || 0) - st.t);
        lines.push({ id: 'reddit', text: 'Roast Frankie', where: 'PC', status: cd > 0 ? fmtCd(cd) : 'READY', ready: cd <= 0 });
      }
      return lines;
    },
    renderTodo(force) {
      const box = $('todo');
      if (!box || !KT.state) return;
      const lines = this.todoLines();
      const sig = lines.map(l => l.id + l.status).join('|');
      if (!force && sig === this._todoSig) return;
      this._todoSig = sig;
      box.innerHTML = '';
      U.el('div', 'todo-h', box, 'TO-DO (booth)');
      lines.forEach(l => {
        const row = U.el('button', 'todo-row' + (l.ready ? ' ready' : ''), box);
        U.el('span', 'todo-box', row, l.ready ? '☐' : '☒');
        U.el('span', 'todo-text', row, l.text);
        U.el('span', 'todo-st', row, `${l.where} · ${l.status}`);
        row.addEventListener('click', e => { e.stopPropagation(); this.go(l.id); });
      });
    },
    go(id) {
      const st = KT.state;
      if (!st || st.over || st.powerOut || st.cutscene || st.hiding) return;
      if (id === 'stage') {
        KT.PC.close();
        if (!st.camsUp) KT.Office.toggleCams();
        if (st.camsUp && st.cam !== 'stage') KT.Cameras.show('stage');
      } else {
        KT.PC.open(id);
      }
    }
  });

  // =====================================================================
  // APP: KT Cutter. A pattern of pads lights up; click them back in order.
  // =====================================================================
  const Cutter = {
    title: 'KT Cutter', icon: '✂', color: '#7a3cff', url: 'KT Cutter Pro (trial)  ·  episode_final_FINAL2.mov',
    cfg() { return T().cutter; },
    enabled() { return this.cfg().enabled; },
    badge() {
      if (this.phase && this.phase !== 'done') return 'EDITING';
      const cd = Tasks.cutterReadyAt - KT.state.t;
      return cd > 0 ? Math.ceil(cd) + 's' : this.blocked() ? 'BOOKS FULL' : 'READY';
    },
    // Can't start an edit that pays a book you can't carry. (One already under way can be finished.)
    blocked() { return (!this.phase || this.phase === 'done') && Tasks.isBook(this.nextReward()) && Tasks.booksFull(); },
    reset() { this.phase = null; this.round = 0; this.seq = []; this.pos = 0; this.msg = ''; this.clips = []; },
    clipName() {
      const { clips } = KTConfig.flavour.nights[KT.state.night];
      if (!this.clips.length) this.clips = U.shuffled(clips);
      return this.clips[0];
    },
    // First edit of the night pays the golden ticket, then the fallback.
    nextReward() {
      const c = this.cfg();
      return (c.rewards || [])[KT.state.cutterRewards || 0] || c.fallbackReward || c.reward;
    },

    // Walk away mid-edit and the round starts again with a new pattern when you come back.
    leave() {
      if (!this.phase || this.phase === 'done') return;
      this.token = null;
      this.phase = 'left';
    },

    render(box) {
      if (this.phase === 'left') this.newRound();
      const c = this.cfg();
      const cd = Tasks.cutterReadyAt - KT.state.t;
      const head = U.el('div', 'cut-head', box);
      U.el('span', 'cut-title', head, '✂ KT CUTTER PRO');
      U.el('span', 'cut-sub', head, `CLIP: ${this.clipName()}`);
      const tl = U.el('div', 'cut-timeline', box);
      for (let i = 0; i < 26; i++) {
        const b = U.el('i', '', tl);
        b.style.height = (20 + Math.abs(Math.sin(i * 1.7)) * 60) + '%';
      }
      this.msgEl = U.el('div', 'cut-msg', box, this.msg || '');
      if (!this.phase || this.phase === 'done') {
        if (cd > 0) {
          this.msgEl.textContent = `Rendering last clip... next edit in ${Math.ceil(cd)}s`;
          this.cdEl = this.msgEl;
          return;
        }
        this.cdEl = null;
        this.wasBlocked = this.blocked();
        if (this.wasBlocked) { this.msgEl.textContent = T().fullLine; return; }
        const go = U.el('button', 'cut-go', box, '▶ START EDIT');
        go.addEventListener('click', e => { e.stopPropagation(); this.start(); });
        U.el('div', 'cut-how', box, `Watch the pads light up, then click them in the same order. ${c.rounds.length} rounds. Reward: ${KTConfig.items[this.nextReward()].name.toLowerCase()}.`);
        const prev = U.el('div', 'cut-pads cut-preview', box);
        c.pads.forEach(p => U.el('div', 'cut-pad', prev, p.label).style.setProperty('--c', p.color));
        return;
      }
      const pads = U.el('div', 'cut-pads', box);
      this.padEls = {};
      c.pads.forEach(p => {
        const b = U.el('button', 'cut-pad', pads, p.label);
        b.style.setProperty('--c', p.color);
        b.disabled = this.phase !== 'input';
        b.addEventListener('click', e => { e.stopPropagation(); this.press(p.id); });
        this.padEls[p.id] = b;
      });
      const prog = U.el('div', 'cut-prog', box);
      c.rounds.forEach((n, i) => U.el('span', i < this.round ? 'done' : i === this.round ? 'now' : '', prog, `ROUND ${i + 1}`));
    },

    start() {
      this.round = 0;
      this.newRound();
      KT.PC.refresh();
    },
    newRound() {
      const c = this.cfg();
      const n = c.rounds[this.round];
      this.seq = Array.from({ length: n }, () => U.pick(c.pads).id);
      this.pos = 0;
      this.phase = 'show';
      this.msg = `Round ${this.round + 1}: watch...`;
      this.playSeq();
    },
    // Like KT.after, but dropped if you leave the app first.
    soon(seconds, action) {
      const token = (this.token = {});
      KT.after(seconds, () => { if (this.token === token) action(); });
    },
    playSeq() {
      const c = this.cfg(), step = c.showSeconds;
      const token = (this.token = {});
      this.seq.forEach((id, i) => KT.after(0.5 + i * step * 1.4, () => {
        if (this.token !== token) return;
        this.light(id, step);
      }));
      KT.after(0.5 + this.seq.length * step * 1.4, () => {
        if (this.token !== token) return;
        this.phase = 'input';
        this.msg = 'Your turn: click them in order.';
        KT.PC.refresh();
      });
    },
    light(id, sec) {
      const p = this.cfg().pads.find(x => x.id === id);
      KT.playSound(p.sound, { volume: 0.6 });
      const el = this.padEls && this.padEls[id];
      if (!el) return;
      el.classList.add('lit');
      setTimeout(() => el.classList.remove('lit'), sec * 800);
    },
    press(id) {
      if (this.phase !== 'input') return;
      const c = this.cfg();
      this.light(id, 0.3);
      if (id !== this.seq[this.pos]) {
        if (!KT.Voices.say('cutterWrong')) KT.playSound('edit_wrong');
        this.msg = U.pick(c.wrongLines) + ' Again!';
        this.phase = 'show';
        this.pos = 0;
        this.seq = Array.from({ length: this.seq.length }, () => U.pick(c.pads).id);
        this.soon(0.9, () => { KT.PC.refresh(); this.playSeq(); });
        if (this.msgEl) this.msgEl.textContent = this.msg;
        Object.values(this.padEls).forEach(b => { b.disabled = true; });
        return;
      }
      this.pos++;
      if (this.pos < this.seq.length) return;
      this.round++;
      if (this.round < c.rounds.length) {
        KT.playSound('task_complete', { volume: 0.5 });
        this.soon(0.6, () => { this.newRound(); KT.PC.refresh(); });
        this.phase = 'show';
        if (this.msgEl) this.msgEl.textContent = 'Nice cut!';
        return;
      }
      this.finish();
    },
    finish() {
      const c = this.cfg(), st = KT.state;
      this.phase = 'done';
      this.token = null;
      this.msg = '';
      this.clips.shift();
      const reward = this.nextReward();
      st.cutterRewards++;
      Tasks.cutterReadyAt = st.t + Tasks.wait(c, st.cutterRewards);
      KT.Voices.say('laugh');
      if (Tasks.give(reward)) KT.toast(`${c.doneLine} You got: ${KTConfig.items[reward].name}!`, 'big');
      KT.bus.emit('task:done', 'cutter');
      Tasks.renderTodo(true);
      KT.PC.refresh();
    },
    update() {
      if (this.cdEl) {
        const cd = Tasks.cutterReadyAt - KT.state.t;
        if (cd <= 0) { this.cdEl = null; KT.PC.refresh(); }
        else U.setText(this.cdEl, `Rendering last clip... next edit in ${Math.ceil(cd)}s`);
      } else if ((!this.phase || this.phase === 'done') && this.blocked() !== this.wasBlocked) KT.PC.refresh();
    }
  };
  KT.PC.addApp('cutter', Cutter);

  // App order on the desktop
  KT.PC.order = ['cutter', 'reddit'];
})();
