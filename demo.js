/* demo.js: pictures without playing. Loaded only for ?demo (asset sheet) and ?demo=scene (one frozen moment).
   Both use the game's own drawing on staged game states. Nothing is written to saves, scores or settings. &theme=<id> picks the theme. */
(function (root) {
  const S = Sim, SEED = 20261224;

  // wait until the pictures of the theme are there (at least `min` ms, so the page layout has settled; give up after 15 s: the sheet marks what is missing)
  function whenReady(api, min, then) {
    const t0 = Date.now();
    (function look() { const d = Date.now() - t0; if ((api.ready() && d >= min) || d > 15000) then(); else setTimeout(look, 50); })();
  }
  const build = (g, s, code, lvl) => { g.gold = 1e6; S.apply(g, { a: 'b', s, k: code }); for (let i = 1; i < (lvl || 1); i++) S.apply(g, { a: 'u', s }); };
  const towerCode = t => S.TOWER[t].code;
  function enemy(g, type, x, y, more) {
    const d = S.ENEMY[type], e = Object.assign({ id: g.nextId++, type, x, y, px: x, py: y, r: d.r, hp: d.hp, max: d.hp, dm: 1, cd: .4, tgt: null, rt: 0, lane: 0 }, more);
    g.en.push(e); return e;
  }
  function friend(g, type, x, y, more) {
    const d = S.FRIEND[type], u = Object.assign({ id: g.nextId++, type, x, y, px: x, py: y, r: d.r, hp: d.hp, max: d.hp, m: 1, cd: .4, tgt: null, rt: 0, idx: 0, src: 'sheet' }, more);
    g.fr.push(u); return u;
  }

  // ---------- ?demo=scene: a full castle with the swarm at the gate, the same on every load and in every theme ----------
  function compose(api) {
    const g = S.newGame({ seed: SEED, noSpawn: true });
    ['barracks', 'archery', 'farm', 'tavern', 'armory', 'hut'].forEach((k, i) => build(g, i, S.BUILD[k].code));
    ['arch', 'arch', 'arch', 'oil', 'arch', null, 'oil', 'oil', 'xbow', 'cata', 'cata', 'xbow'].forEach((t, i) => { if (t) build(g, S.NB + i, towerCode(t)); });
    for (const s of [0, 1, 4, S.NB + 8, S.NB + 11, S.NB + 6, 1, S.NB + 11]) { g.gold = 1e6; S.apply(g, { a: 'u', s }); }
    const hold = () => { g.gate.hp = g.gate.max; g.king.hp = g.king.max; };
    for (let i = 0; i < 2400; i++) { hold(); g.en.length = 0; S.tick(g); }          // the barracks and the archery fill up
    const swarm = [[5.0, 14.3, 'grunt'], [5.6, 14.5, 'grunt'], [6.3, 14.4, 'grunt'], [6.9, 14.3, 'grunt'], [4.5, 14.9, 'runner'], [7.4, 14.9, 'grunt'], [5.3, 15.2, 'grunt'], [6.6, 15.3, 'runner'],
      [4.0, 15.6, 'grunt'], [7.9, 15.5, 'grunt'], [5.9, 15.8, 'grunt'], [3.6, 16.3, 'bow'], [8.5, 16.2, 'bow'], [4.8, 16.6, 'bow'], [7.3, 16.8, 'bow'], [2.6, 15.2, 'runner'], [9.3, 15.0, 'runner'],
      [6.05, 15.05, 'brute'], [11.0, 10.8, 'grunt'], [11.4, 11.6, 'runner'], [.9, 11.3, 'grunt'], [1.2, 12.6, 'bow'], [5.6, 16.9, 'grunt'], [6.5, 17.3, 'grunt'], [5.1, 17.5, 'runner']];
    for (const [x, y, t] of swarm) enemy(g, t, x, y);
    api.fresh();
    api.show(g);
    for (let i = 0; i < 24; i++) { hold(); S.tick(g); api.clock(33); api.redraw(); }
    g.gold = 245;
    for (let i = 0; i < 6; i++) { api.clock(16); api.redraw(); }
    api.show(g);
  }
  function scene(api) {
    const run = () => {
      const random = Math.random, now = performance.now;
      let t = 100000;
      Math.random = S.mulberry32(SEED); performance.now = () => t;
      api.clock = ms => { t += ms; };
      try { compose(api); } finally { Math.random = random; performance.now = now; }
    };
    let pending = 0;
    const again = () => { clearTimeout(pending); pending = setTimeout(run, 60); };
    whenReady(api, 1200, () => {
      run();
      if (window.ResizeObserver) new ResizeObserver(again).observe(document.getElementById('wrap'));       // a new size clears the field: draw the same moment again
      window.addEventListener('resize', again);
      window.__demoReady = true;
    });
  }

  // ---------- ?demo: the asset sheet ----------
  const GROUPS = [['units', 'Units'], ['buildings', 'Buildings'], ['castle', 'Gate and bosses'], ['effects', 'Effects'], ['scenery', 'Scenery'], ['files', 'Picture files']];

  // one staged field per group: { g, tags: [[x, y, text]] (tiles), step(dt, t), sel }
  function stage(api, group) {
    const g = S.newGame({ seed: SEED, noSpawn: true }), tags = [], tag = (x, y, text) => tags.push([x, y, text]);
    const out = { g, tags, step() {} };
    if (group === 'units') {
      const list = [['footman', 'Footman', 1], ['archer', 'Archer', 1], ['grunt', 'Grunt'], ['runner', 'Runner'], ['bow', 'Enemy archer'], ['brute', 'Brute'], ['raider', 'Raider'], ['climber', 'Climber'], ['carrier', 'Powder carrier']];
      const cols = [3.1, 4.7, 7.3, 8.9], rows = [6.2, 10.4, 15.0], walkers = [], fighters = [];
      list.forEach(([type, name, ours], i) => {
        const x = cols[i % 4], y = rows[i >> 2], make = ours ? friend : enemy;
        tag(x, y - (i % 2 ? 1.75 : 1.3), name);
        walkers.push([make(g, type, x, y), x]);
        const f = make(g, type, x, y + 1.5); f.eng = true; f.tgt = { x: x + .7, y: y + 1.5, hp: 1 }; fighters.push(f);
        if (type === 'climber') f.climb = { t: 1.5, side: 'w' };
      });
      const wall = friend(g, 'archer', 3.5, S.CASTLE.y0, { post: 0 }); wall.eng = true; wall.tgt = { x: 3.5, y: 2, hp: 1 }; fighters.push(wall); tag(3.5, S.CASTLE.y0 - 1.5, 'Archer on the wall');
      tag(6, 8.1, 'King'); enemy(g, 'grunt', 7.1, 9.1).eng = true;
      tag(6, 2.4, 'Upper rows walk, lower rows fight');
      out.step = (dt, t) => {
        const d = (t % 2) < 1 ? (t % 1) - .5 : .5 - (t % 1);
        for (const [u, x] of walkers) { u.px = u.x; u.x = x + d * .9; }
        for (const u of fighters) { u.cd -= dt; if (u.cd <= 0) u.cd = (S.FRIEND[u.type] || S.ENEMY[u.type]).cd; }
        g.king.cd -= dt; if (g.king.cd <= 0) g.king.cd = .7;
      };
    }
    if (group === 'buildings') {
      S.BORDER.forEach((k, i) => { build(g, i, S.BUILD[k].code, i % 2 ? 5 : 1); tag(S.BSLOTS[i].x, S.BSLOTS[i].y + 1, api.label(k, S.BUILD[k]).name); });
      const towers = [[0, 'arch', 1], [1, 'oil', 1], [2, 'arch', 9], [3, 'oil', 9], [8, 'xbow', 1], [9, 'cata', 1], [10, 'xbow', 9], [11, 'cata', 9]];
      for (const [i, k, lvl] of towers) { build(g, S.NB + i, towerCode(k), lvl); const p = S.TSLOTS[i]; tag(p.x, p.y + (i === 1 || i === 3 ? 1.2 : .75), api.label(k, S.TOWER[k]).name + (lvl > 1 ? ' ' + lvl : '')); }
      const hurt = g.towers[2]; if (hurt) hurt.hp = hurt.max * .4;
      g.gold = 0;
      tag(6, 2, 'Level 1 and upgraded, one turret damaged, empty places');
    }
    if (group === 'castle') {
      const tower = S.spawnBoss(g, 'n', 'siege'); tower.x = tower.dock.x; tower.y = tower.dock.y; tower.docked = true; tag(tower.x, .5, 'Siege tower');
      const ram = S.spawnBoss(g, 's', 'ram'); ram.y = 16.4; tag(ram.x, 17.5, 'Battering ram');
      tag(6, 8.1, 'King');
      tag(9.5, 3.6, 'Empty place, chosen'); out.sel = S.NB + 9;
      g.raid = { kind: 'climb', side: 'w', q: .5 };
      tag(1.6, 8.2, 'Raid warning');
      const gate = [['Gate', 1], ['Gate damaged, repair sign', .35], ['Gate broken, rebuild sign', 0]];
      let shown = -1;
      tags.push([6, 11.6, gate[0][0]]); const label = tags[tags.length - 1];
      out.step = (dt, t) => {
        const i = Math.floor(t / 2.5) % 3;
        if (i !== shown) { shown = i; g.gate.hp = g.gate.max * gate[i][1]; g.gold = 500; label[2] = gate[i][0]; out.dirty = true; }
      };
    }
    if (group === 'effects') {
      [['arch', 0], ['oil', 1], ['xbow', 8], ['cata', 9]].forEach(([k, i]) => build(g, S.NB + i, towerCode(k)));
      g.gold = 0;
      const at = i => S.TSLOTS[i];
      // [name, x, y of the label, period in seconds, effects as [kind, x0, y0, x1, y1, life, start]]
      const fx = [
        ['Arrow', 1.6, 3.2, .7, [['arrow', at(0).x, at(0).y, 1.6, 2.4, .18, 0]]],
        ['Turret shot', 4.4, 1.2, 1.2, [['bolt', at(8).x, at(8).y, 4.4, 2, .18, 0]]],
        ['Stone and impact', 8, 1.6, 1.4, [['rock', at(9).x, at(9).y, 8, 2.5, .3, 0], ['splash', 8, 2.5, 0, 0, .45, -.3]]],
        ['Wall foot attack', 5.6, 3.3, 1.3, [['oil', at(1).x, at(1).y, 5.6, 4, .35, 0], ['flame', 5.6, 4, 0, 0, .7, -.3]]],
        ['Enemy arrow', 10.6, 8, .8, [['earrow', 11.2, 9, at(9).x, at(9).y, .18, 0]]],
        ['Sword blow', 4, 10.8, .9, [['slash', 3.4, 10, 4, 10, .12, 0]]],
        ['Explosion', 8, 10.8, 1.6, [['boom', 8, 10, 0, 0, .6, 0]]],
        ['Enemy falls', 4, 15.8, 1.8, [['dead', 4, 15, 0, 0, 1.2, 0]]],
        ['Soldier falls', 8, 15.8, 1.8, [['deadf', 8, 15, 0, 0, 1.2, 0]]]
      ];
      for (const e of fx) tag(e[1], e[2], e[0]);
      const next = fx.map(() => 0);
      out.step = (dt, t) => {
        for (const f of g.fx) f.age += dt;
        g.fx = g.fx.filter(f => f.age <= f.life);
        fx.forEach((e, i) => { if (t >= next[i]) { next[i] = t + e[3]; for (const [k, x0, y0, x1, y1, life, age] of e[4]) g.fx.push({ k, x0, y0, x1, y1, age, life }); } });
      };
    }
    if (group === 'scenery') {
      g.gold = 0;
      if (root.Painted.has(api.art())) {
        const seen = {};
        for (const [x, y, k] of root.Painted.SCENERY) { const name = typeof k === 'number' ? root.Painted.LOOKS[api.art()].trees[k] : k; if (!seen[name]) { seen[name] = 1; tag(x, y + .15, name); } }
      } else { tag(2.4, 2.4, 'Wood'); tag(6, 15.5, 'Road'); }
      tag(6, 7, 'Courtyard'); tag(6, 4.3, 'Wall'); tag(6, 14, 'Gate');
    }
    return out;
  }

  // every picture of a theme, from the lists the game itself loads: Promise of [[title, [[name, url]]]]
  function files(api) {
    const art = api.art(), common = ['App icon', [['icon.svg', 'icon.svg'], ['apple-touch-icon', 'apple-touch-icon.png']]];
    if (root.Painted.has(art)) {
      const dir = 'assets/' + art + '/';
      return Promise.resolve([['Pictures', root.Painted.NAMES.concat('wood').map(n => [n, dir + n + '.webp'])], ['Animation strips', Object.keys((root.FRAMES || {})[art] || {}).map(k => [k, dir + 'anim/' + k + '.webp'])], common]);
    }
    if (art !== 'models') return Promise.resolve([common]);
    const json = n => fetch('assets/models/' + n + '.json').then(r => r.json()).catch(() => null), pre = api.theme() === 'models-samurai' ? 's_' : 'm_';
    return Promise.all([json('world'), json('units')]).then(([w, u]) => [
      ['Buildings and scenery', w ? Object.keys(w).filter(k => k.startsWith(pre)).map(k => [k.slice(2), 'assets/models/' + w[k].f]) : [['world.json', 'assets/models/world.json']]],
      ['Unit sheets', u ? [].concat(...Object.keys(u).map(n => Object.keys(u[n].clips).map(c => [n + ' ' + c, 'assets/models/' + u[n].clips[c].sheet]))) : [['units.json', 'assets/models/units.json']]],
      common]);
  }

  const CSS = '#sheet{position:fixed;inset:0;z-index:30;overflow-y:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y;background:var(--gu-bg2,#020c10);color:var(--gu-text,#e6fffd);padding:calc(env(safe-area-inset-top) + 10px) 8px calc(env(safe-area-inset-bottom) + 20px);text-align:center}' +
    '#sheet h1{font-size:20px;margin:4px 0}#sheet h2{font-size:15px;margin:16px 0 6px;color:var(--gu-muted,#7fb8bd)}#sheet p{font-size:12px;color:var(--gu-muted,#7fb8bd);margin:6px 0}' +
    '#sheet .row{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:6px 0}' +
    '#sheet button{min-height:44px;min-width:44px;padding:0 10px;background:var(--gu-panel,#0d3c47);color:inherit;border:2px solid transparent;border-radius:10px;font:inherit;font-weight:700;font-size:13px}#sheet button.on{border-color:var(--gu-accent,#5ff3ff)}' +
    '#sheet .st{position:relative;display:inline-block}#sheet .st canvas{display:block;position:static;transform:none;touch-action:pan-y}' +
    '#sheet .tag{position:absolute;transform:translate(-50%,-50%);font-size:11px;font-weight:700;white-space:nowrap;background:rgba(2,12,16,.8);color:#e6fffd;padding:0 3px;pointer-events:none}' +
    '#sheet .pics{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}#sheet figure{margin:0;width:104px;font-size:11px;word-break:break-all}' +
    '#sheet figure div{height:104px;display:flex;align-items:center;justify-content:center;background:var(--gu-panel,#0d3c47)}#sheet figure img{max-width:104px;max-height:104px}' +
    '#sheet figure.miss div{border:2px dashed var(--gu-danger,#ff6a6a);color:var(--gu-danger,#ff6a6a)}';

  function sheet(api) {
    const css = document.createElement('style'); css.textContent = CSS; document.head.appendChild(css);
    const el = document.createElement('div'); el.id = 'sheet'; document.body.appendChild(el);
    const cv = document.getElementById('c');
    document.getElementById('app').style.display = 'none';
    let group = 'units', playing = true, storm = false, st = null, t = 0, last = 0, built = 0;
    const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
    const button = (name, on, fn) => { const b = h('button', on ? 'on' : '', name); b.onclick = fn; return b; };
    const row = list => { const r = h('div', 'row'); for (const b of list) r.appendChild(b); return r; };
    const show = () => api.show(st.g, { sel: st.sel, storm });
    function drawTags(box, T) {
      for (const e of box.querySelectorAll('.tag')) e.remove();
      for (const [x, y, text] of st.tags) { const s = h('span', 'tag', text); s.style.left = x * T + 'px'; s.style.top = y * T + 'px'; box.appendChild(s); }
    }
    function page() {
      const turn = ++built;
      st = null; el.textContent = '';
      el.appendChild(h('h1', '', 'Asset sheet'));
      el.appendChild(row(Object.keys(api.ARTS).map(k => button(api.ARTS[k], k === api.theme(), () => { api.setTheme(k); whenReady(api, 0, page); }))));
      el.appendChild(row(GROUPS.map(([id, name]) => button(name, id === group, () => { group = id; el.scrollTop = 0; page(); }))));
      if (group === 'files') {
        files(api).then(list => {
          if (turn !== built) return;
          if (list.length === 1) el.appendChild(h('p', '', 'This theme is drawn in code: it has no picture files of its own.'));
          for (const [title, items] of list) {
            el.appendChild(h('h2', '', title + ' (' + items.length + ')'));
            const grid = h('div', 'pics');
            for (const [name, url] of items) {
              const fig = h('figure'), box = h('div'), img = new Image();
              img.onerror = () => { fig.className = 'miss'; box.textContent = 'missing'; };
              img.alt = name; img.src = url; box.appendChild(img); fig.appendChild(box); fig.appendChild(h('figcaption', '', name)); grid.appendChild(fig);
            }
            el.appendChild(grid);
          }
        });
        return;
      }
      const play = button(playing ? 'Pause' : 'Play', false, () => { playing = !playing; play.textContent = playing ? 'Pause' : 'Play'; });
      const weather = button('Storm', storm, () => { storm = !storm; weather.className = storm ? 'on' : ''; show(); });
      el.appendChild(row([play, weather]));
      const box = h('div', 'st'); el.appendChild(box); box.appendChild(cv);
      el.appendChild(h('p', '', 'Shown with the game\'s own drawing at the size it has on this screen. Nothing here is saved.'));
      const { T } = api.setSize(api.size());
      st = stage(api, group); t = 0; api.fresh(); st.step(0, 0); st.dirty = false; show(); drawTags(box, T);
      st.box = box; st.T = T;
    }
    function frame(ts) {
      GameUI.raf(frame);
      const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts;
      if (!st || !st.box || !playing) return;
      t += dt; st.step(dt, t);
      if (st.dirty) { st.dirty = false; drawTags(st.box, st.T); }
      show();
    }
    window.addEventListener('resize', () => { if (st && group !== 'files') page(); });
    whenReady(api, 0, () => { page(); GameUI.raf(frame); window.__demoReady = true; });
  }

  root.Demo = { run: api => (api.demo === 'scene' ? scene : sheet)(api) };
})(window);
