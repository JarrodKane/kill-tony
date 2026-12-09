// =====================================================================
// THE BOOTH PC: a little desktop with apps. The window sits in the middle
// of the screen so you can still see (and close) both doors while you work.
//
// Add an app:  KT.PC.addApp('id', { title, icon, color, url, render(body), update(dt), badge() })
//   render(body) draws the app into `body` (call KT.PC.refresh() to redraw).
//   leave() is called when you go back to the desktop or close the PC.
//   badge() returns a short status ('READY', '23s') shown on the desktop icon.
// =====================================================================
(function () {
  'use strict';
  const KT = window.KT, U = KT.util;
  const $ = id => document.getElementById(id);

  const PC = (KT.PC = {
    apps: {},
    order: [],
    app: null, // open app id, or null = desktop

    addApp(id, def) {
      this.apps[id] = def;
      if (!this.order.includes(id)) this.order.push(id);
    },

    open(appId) {
      const st = KT.state;
      if (!st || st.over || st.powerOut || st.cutscene || st.hiding) return;
      if (st.camsUp) KT.Office.forceCamsDown();
      st.pcOpen = true;
      this.leaveApp();
      this.app = appId && this.apps[appId] ? appId : null;
      $('pc-screen').classList.add('on');
      $('game').classList.add('pc-up');
      KT.playSound('monitor', { volume: 0.4 });
      this.refresh();
    },
    toggle() {
      if (KT.state.pcOpen) this.close();
      else this.open();
    },
    close() {
      this.leaveApp();
      if (KT.state) KT.state.pcOpen = false;
      $('pc-screen').classList.remove('on');
      $('game').classList.remove('pc-up');
    },
    home() {
      this.leaveApp();
      this.refresh();
    },
    leaveApp() {
      const app = this.apps[this.app];
      this.app = null;
      if (app && app.leave) app.leave();
    },

    refresh() {
      if (!KT.state || !KT.state.pcOpen) return;
      const body = $('pc-screen').querySelector('.pc-body');
      const url = $('pc-screen').querySelector('.pc-url');
      const back = $('pc-screen').querySelector('.pc-back');
      body.innerHTML = '';
      body.className = 'pc-body';
      if (!this.app) {
        url.textContent = 'BOOTH-PC  ·  desktop';
        back.style.visibility = 'hidden';
        this.renderDesktop(body);
        return;
      }
      const a = this.apps[this.app];
      url.textContent = a.url || a.title;
      back.style.visibility = '';
      body.classList.add('app-' + this.app);
      a.render(body);
    },

    renderDesktop(body) {
      body.classList.add('desktop');
      U.el('div', 'pc-wallpaper', body, KTConfig.flavour.nights[KT.state.night].wallpaper);
      const grid = U.el('div', 'pc-icons', body);
      this.order.forEach(id => {
        const a = this.apps[id];
        if (a.enabled && !a.enabled()) return;
        const b = U.el('button', 'pc-icon', grid);
        const ic = U.el('div', 'pc-icon-img', b, a.icon);
        ic.style.background = a.color;
        U.el('div', 'pc-icon-name', b, a.title);
        const badge = a.badge ? a.badge() : '';
        if (badge) U.el('div', 'pc-badge' + (badge === 'READY' ? ' ready' : ''), b, badge);
        b.addEventListener('click', e => { e.stopPropagation(); KT.playSound('switch', { volume: 0.4 }); this.app = id; this.refresh(); });
      });
      U.el('div', 'pc-tip', body, 'The doors still work while you\'re on here: A / D, or the buttons. Esc closes the PC.');
    },

    update(dt) {
      const st = KT.state;
      const anyReady = this.order.some(id => this.apps[id].badge && this.apps[id].badge() === 'READY' && (!this.apps[id].enabled || this.apps[id].enabled()));
      $('pc').classList.toggle('ready', anyReady);
      const cd = anyReady ? 'READY' : '';
      if ($('pc').dataset.cd !== cd) $('pc').dataset.cd = cd;
      if (!st.pcOpen) return;
      if (this.app && this.apps[this.app].update) this.apps[this.app].update(dt);
      if (!this.app) {
        // keep desktop badges fresh about once a second
        this._t = (this._t || 0) + dt;
        if (this._t > 1) { this._t = 0; this.refresh(); }
      }
    },

    reset() {
      this.app = null;
      this.order.forEach(id => this.apps[id].reset && this.apps[id].reset());
      this.close();
    }
  });

  // =====================================================================
  // APP: r/killtony. Post about Frankie and it messes him up.
  // The rules are in config/desk.js, the posts in config/flavour.js.
  // =====================================================================
  const Reddit = {
    title: 'r/killtony', icon: '👽', color: '#ff4500', url: 'old-forum://r/killtony/submit',
    cfg() { return KTConfig.desk.redditPc; },
    enabled() { return !!(this.cfg() && this.cfg().enabled); },
    cooldownLeft() { const st = KT.state; return Math.max(0, (st.pcReadyAt || 0) - st.t); },
    badge() {
      if (this.posting) return 'POSTING';
      const cd = this.cooldownLeft();
      if (cd > 0) return Math.ceil(cd) + 's';
      return this.target() ? 'READY' : '';
    },
    target() {
      const c = this.cfg();
      return KT.Monsters.list.find(m => c.targets.includes(m.id) && m.isActive()) || null;
    },
    render(box) {
      this.cdEl = null;
      const c = this.cfg();
      const head = U.el('div', 'pc-head', box);
      U.el('span', 'pc-sub', head, c.subreddit);
      U.el('span', 'pc-user', head, 'logged in as ' + c.username);
      if (this.posting) {
        const p = U.el('div', 'pc-posting', box);
        U.el('div', 'pc-title', p, this.posting.post.title);
        this.votesEl = U.el('div', 'pc-votes', p, '▲ 1');
        this.commentsEl = U.el('div', 'pc-comments', p);
        return;
      }
      U.el('div', 'pc-h', box, 'Roast Frankie');
      const cd = this.cooldownLeft();
      if (cd > 0) {
        this.cdEl = U.el('div', 'pc-note', box, `Slow down! The mods let you post again in ${Math.ceil(cd)}s.`);
        return;
      }
      U.el('div', 'pc-note', box, 'Pick a title. If he reads it, he spirals back to the stage.');
      this.choices().forEach(post => {
        const b = U.el('button', 'pc-post' + (post.hits ? ' big-post' : ''), box, post.title);
        b.addEventListener('click', e => { e.stopPropagation(); this.post(post); });
      });
    },
    // The big post (until you've used it), then a few you haven't posted yet.
    choices() {
      const { nights, anyNight, postsShown } = KTConfig.flavour;
      const { posts, bigPost } = nights[KT.state.night];
      if (this.unused.length < postsShown) this.unused = U.shuffled([...posts, ...anyNight.posts]);
      return [...(this.usedBigPost ? [] : [bigPost]), ...this.unused.slice(0, postsShown)];
    },
    post(post) {
      const c = this.cfg();
      const st = KT.state;
      if (this.posting || this.cooldownLeft() > 0) return;
      KT.Game.addPower(-(c.powerCost || 0));
      st.pcReadyAt = st.t + c.cooldown;
      this.posting = { post, start: st.t };
      this.unused = this.unused.filter(other => other !== post);
      KT.playSound('keyboard', { volume: 0.6 });
      KT.playSound('pc_post', { volume: 0.6 });
      PC.refresh();
      KT.after(c.postSeconds, () => this.land());
    },
    land() {
      const c = this.cfg();
      const tgt = this.target();
      const name = tgt ? tgt.name : 'Frankie';
      const { post } = this.posting;
      this.posting = null;
      if (post.hits) this.landBigPost(post);
      if (tgt) {
        tgt.roasted(c.effect);
        KT.toast(U.fmt(c.successText, { name }), 'big');
        KT.bus.emit('task:done', 'reddit');
      } else if (!post.hits) {
        KT.toast(U.fmt(c.noTargetText, { name }));
      }
      if (PC.app === 'reddit') PC.refresh();
    },
    landBigPost({ hits, seconds, text }) {
      this.usedBigPost = true;
      KT.Monsters.active().filter(({ id }) => hits === 'everyone' || hits.includes(id)).forEach(monster => {
        monster.sendToStage();
        monster.stun(seconds);
      });
      KT.toast(text, 'big');
    },
    update() {
      const st = KT.state;
      if (this.posting && this.votesEl) {
        const c = this.cfg();
        const el = (st.t - this.posting.start) / c.postSeconds;
        const v = Math.floor(Math.pow(Math.min(1, el), 2) * 4800 + 1);
        this.votesEl.textContent = '▲ ' + v.toLocaleString() + ' upvotes';
        const { comments } = this.posting.post;
        const want = Math.min(comments.length, Math.floor(el * (comments.length + 1)));
        while (this.commentsEl.children.length < want) {
          U.el('div', 'pc-comment', this.commentsEl, comments[this.commentsEl.children.length]);
        }
      } else if (!this.posting && this.cdEl) {
        const cd = this.cooldownLeft();
        if (cd <= 0) { this.cdEl = null; PC.refresh(); }
        else U.setText(this.cdEl, `Slow down! The mods let you post again in ${Math.ceil(cd)}s.`);
      }
    },
    reset() { Object.assign(this, { posting: null, cdEl: null, unused: [], usedBigPost: false }); }
  };
  PC.addApp('reddit', Reddit);
})();
