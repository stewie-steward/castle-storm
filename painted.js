/* "Painted" art style: rendered miniatures on a painted castle. Render-only, reads the game state and never changes it. */
(function (root) {
  const P = root.Paint;
  const UNITS = ['footman', 'archer', 'grunt', 'runner', 'bow', 'brute'];
  const names = ['ground', 'gate', 'king', 'siege', 'ram', 'barracks', 'archery', 'farm', 'tavern', 'armory', 'hut', 'arch', 'oil', 'xbow', 'cata', ...UNITS];
  let loading = false, last = 0, lastGame = null;
  const parts = P.Particles(600), mem = new Map(), seenFx = new WeakSet();
  // height on the map in tiles
  const HGT = { footman: 1.12, archer: 1.1, grunt: 1.1, runner: 1.0, bow: 1.08, raider: 1.1, brute: 1.8 };
  const TORCH = [[2.5, 5], [9.5, 5], [2.5, 13], [9.5, 13], [5.05, 13.1], [6.95, 13.1]];

  const load = () => { if (!loading) { loading = true; P.load('assets/painted/', names); } };
  const ready = () => { load(); return !!(P.get('ground') && P.get('grunt') && P.get('barracks')); };

  function badge(c, x, y, lvl, T) {
    if (lvl < 2) return;
    const r = T * .2;
    const gr = c.createRadialGradient(x - r * .3, y - r * .4, 1, x, y, r); gr.addColorStop(0, '#fff0b0'); gr.addColorStop(1, '#b97d12');
    c.fillStyle = gr; c.strokeStyle = '#3b2606'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#2a1a02'; c.font = '800 ' + Math.round(T * .28) + 'px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(lvl), x, y + .5);
  }
  function bar(c, x, y, w, f, col) {
    c.fillStyle = 'rgba(8,6,4,.85)'; c.fillRect(x - w / 2 - 1, y - 1, w + 2, 5);
    c.fillStyle = col; c.fillRect(x - w / 2, y, w * Math.max(0, Math.min(1, f)), 3);
  }

  function draw(c, g, v) {
    const { T, CW, CH, dpr, S, sel } = v;
    const now = performance.now() / 1000, dt = Math.min(.05, now - last || .016); last = now;
    if (g !== lastGame) { lastGame = g; mem.clear(); parts.clear(); }
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.imageSmoothingQuality = 'high';
    c.drawImage(P.get('ground'), 0, 0, CW, CH);

    // empty slots: a quiet golden ring with a plus
    const slot = (p, r, on) => {
      const x = p.x * T, y = p.y * T, a = on ? 1 : .42 + .14 * Math.sin(now * 2.4 + p.x + p.y);
      if (on) P.light(c, '#ffd35a', x, y, r * 1.8, r * 1.8, .6);
      c.strokeStyle = `rgba(255,214,120,${a})`; c.lineWidth = on ? 2.5 : 1.5; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
      c.strokeStyle = `rgba(255,236,190,${a + .2})`; c.lineWidth = 2; c.beginPath(); c.moveTo(x - r * .35, y); c.lineTo(x + r * .35, y); c.moveTo(x, y - r * .35); c.lineTo(x, y + r * .35); c.stroke();
    };
    for (let i = 0; i < S.NB; i++) if (!g.bld[i]) slot(S.BSLOTS[i], T * .55, sel === i);
    for (let i = 0; i < S.NT; i++) if (!g.towers[i]) slot(S.TSLOTS[i], T * (i >= S.NS ? .6 : .36), sel === S.NB + i);

    // range ring of the selected tower
    if (typeof sel === 'number' && sel >= S.NB) {
      const p = S.TSLOTS[sel - S.NB], tw = g.towers[sel - S.NB];
      if (tw) { c.strokeStyle = 'rgba(255,200,80,.75)'; c.fillStyle = 'rgba(255,200,80,.07)'; c.lineWidth = 1.5; c.setLineDash([6, 6]); c.beginPath(); c.arc(p.x * T, p.y * T, S.TOWER[tw.type].rng * T, 0, 7); c.fill(); c.stroke(); c.setLineDash([]); }
    }

    // ---- everything that stands, back to front
    const items = [];
    const gx = S.GATE.x * T, gy = S.GATE.y * T;
    if (g.gate.hp > 0) items.push([S.GATE.y + .25, () => {
      P.stand(c, 'gate', gx, gy + T * .45, S.GATE.w * T * 1.22, T * 1.35);
      const d = 1 - g.gate.hp / g.gate.max; if (d > .5 && Math.random() < dt * 8 * d) parts.emit(gx, gy, 1, { a: -1.57, spread: .5, v0: 8, v1: 24, c: P.SMOKE, add: false, r0: T * .15, r1: T * .3, grow: T * .3, jx: T * .6, l0: 1, l1: 2 });
    }]);
    else items.push([S.GATE.y - .2, () => {
      for (let i = 0; i < 7; i++) { c.save(); c.translate(gx + (i - 3) * T * .24, gy + ((i * 37) % 5 - 2) * T * .08); c.rotate(((i * 53) % 9 - 4) * .22); c.fillStyle = i % 2 ? '#5a3a1e' : '#47301a'; c.fillRect(-T * .28, -T * .06, T * .56, T * .12); c.restore(); }
    }]);
    for (let i = 0; i < S.NB; i++) if (g.bld[i]) {
      const b = g.bld[i], p = S.BSLOTS[i];
      items.push([p.y, () => {
        const x = p.x * T, y = p.y * T;
        P.shadow(c, x + T * .15, y + T * .55, T * .9, T * .35);
        P.stand(c, b.type, x, y + T * .82, T * 1.85, T * 2.0);
        if (b.type === 'armory' || b.type === 'tavern') P.light(c, '#ff9a2a', x, y + T * .3, T * .7, T * .5, .18 + .06 * Math.sin(now * 9 + i));
        if (sel === i) { c.strokeStyle = '#ffd35a'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(x, y + T * .45, T * 1.0, T * .55, 0, 0, 7); c.stroke(); }
      }]);
    }
    for (let i = 0; i < S.NT; i++) if (g.towers[i]) {
      const t = g.towers[i];
      items.push([t.y + .1, () => {
        const x = t.x * T, y = t.y * T, big = t.big;
        P.shadow(c, x + T * .1, y + T * .3, T * (big ? .85 : .48), T * (big ? .35 : .22));
        P.stand(c, t.type, x, y + T * (big ? .72 : .46), T * (big ? 1.85 : 1.2), T * (big ? 1.85 : 1.55), { flash: 0, squash: t.cd > (S.TOWER[t.type].cd || 1) - .12 ? .93 : 1 });
        if (t.type === 'oil') P.light(c, '#ff7a1e', x, y + T * .2, T * .55, T * .35, .35 + .12 * Math.sin(now * 11 + i));
        if (sel === S.NB + i) { c.strokeStyle = '#ffd35a'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(x, y + T * .25, T * (big ? 1 : .65), T * (big ? .55 : .38), 0, 0, 7); c.stroke(); }
      }]);
    }
    items.push([g.king.y, () => {
      const k = g.king, x = k.x * T, y = k.y * T;
      P.light(c, '#ffd35a', x, y + T * .2, T * .9, T * .55, .3 + .08 * Math.sin(now * 2));
      P.shadow(c, x, y + T * .32, T * .4, T * .18);
      P.stand(c, 'king', x, y + T * .45, T * 1.5, T * 1.65, { squash: k.cd > .35 ? .94 : 1 });
      if (k.hp < k.max) bar(c, x, y - T * 1.3, T * 1.1, k.hp / k.max, '#60a5fa');
    }]);

    const alive = new Set();
    const unit = (u, friend) => {
      if (u.type === 'siege' || u.type === 'ram') return;
      alive.add(u.id);
      let m = mem.get(u.id);
      if (!m) { m = { flip: false, hp: u.hp, cd: u.cd, hit: 0, swing: 0, x: u.x }; mem.set(u.id, m); }
      const dx = u.x - u.px, moving = dx * dx + (u.y - u.py) * (u.y - u.py) > 1e-7;
      if (Math.abs(dx) > .004) m.flip = dx < 0;
      if (u.hp < m.hp - .5) m.hit = now;
      if (u.cd > m.cd + .2) m.swing = now;
      m.hp = u.hp; m.cd = u.cd;
      const onWall = friend && u.type === 'archer' && u.post != null && !moving;
      items.push([u.y + (onWall ? .7 : 0), () => {
        const x = u.x * T, y = u.y * T - (onWall ? T * .22 : 0), h = HGT[u.type] || 1.1;
        const sw = Math.max(0, 1 - (now - m.swing) / .22), bob = moving ? Math.abs(Math.sin(now * 10 + u.id)) * T * .1 : 0;
        P.shadow(c, x, y + T * .18, u.r * T * 1.15, u.r * T * .55, .75);
        c.strokeStyle = friend ? 'rgba(80,170,255,.95)' : 'rgba(255,70,55,.9)'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, y + T * .2, u.r * T * 1.05, u.r * T * .5, 0, 0, 7); c.stroke();
        P.stand(c, u.type === 'raider' ? 'grunt' : u.type, x + (m.flip ? -1 : 1) * Math.sin(sw * 3.14) * T * .18, y + T * .3 - bob, T * h * 1.1, T * h, { flip: m.flip, flash: 1 - (now - m.hit) / .12, squash: 1 - Math.sin(sw * 3.14) * .08 });
        if (u.hp < u.max) bar(c, x, y - T * h * .82, Math.max(u.r * 2.2 * T, T * .5), u.hp / u.max, friend ? '#60a5fa' : '#f87171');
      }]);
    };
    for (const u of g.fr) unit(u, true);
    for (const u of g.en) unit(u, false);
    for (const id of mem.keys()) if (!alive.has(id)) mem.delete(id);
    for (const e of g.en) if (e.type === 'siege' || e.type === 'ram') items.push([e.y, () => {
      const x = e.x * T, y = e.y * T, ram = e.type === 'ram';
      P.shadow(c, x + T * .2, y + T * .6, T * 1.3, T * .55, .85);
      const back = ram && e.docked ? Math.max(0, Math.min(1, 1 - e.cd / S.ENEMY.ram.cd)) * T * .35 : 0;
      const wob = !e.docked ? Math.sin(now * 8) * .02 : 0;
      P.stand(c, e.type, x, y + T * (ram ? .85 : 1.05) + back, T * (ram ? 2.5 : 2.6), T * (ram ? 2.2 : 3.2), { flip: ram, angle: wob });
      if (!e.docked && Math.random() < dt * 14) parts.emit(x, y + T * .7, 1, { v0: 4, v1: 20, c: P.DUST, add: false, r0: T * .2, r1: T * .35, grow: T * .4, jx: T * .8, l0: .5, l1: 1 });
      bar(c, x, y - T * (ram ? 1.45 : 2.3), T * 1.9, e.hp / e.max, '#f87171');
    }]);
    items.sort((a, b) => a[0] - b[0]);
    for (const it of items) it[1]();

    // torches
    for (let i = 0; i < TORCH.length; i++) {
      const x = TORCH[i][0] * T, y = TORCH[i][1] * T - T * .55, f = Math.sin(now * 11 + i * 7) * .5 + Math.sin(now * 23 + i * 3) * .5;
      P.light(c, '#ff9a2a', x, y, T * (1.1 + f * .1), T * (.9 + f * .08), .3 + f * .06);
      P.light(c, '#ffe0a0', x, y, T * .14, T * (.24 + f * .04), .9);
    }

    // ---- shots and hits
    for (const f of g.fx) {
      if (f.age < 0) continue;
      const p = Math.min(1, f.age / f.life), lerp = q => [(f.x0 + (f.x1 - f.x0) * q) * T, (f.y0 + (f.y1 - f.y0) * q) * T];
      const first = !seenFx.has(f); if (first) seenFx.add(f);
      if (f.k === 'arrow' || f.k === 'earrow' || f.k === 'bolt') {
        const [x, y] = lerp(p), [tx, ty] = lerp(Math.max(0, p - .3)), big = f.k === 'bolt', a = Math.atan2(y - ty, x - tx), len = T * (big ? .7 : .42);
        c.save(); c.translate(x, y); c.rotate(a); c.lineCap = 'round';
        P.light(c, f.k === 'earrow' ? '#ff5a3c' : '#ffd98a', -len * .5, 0, len, T * (big ? .22 : .12), .55);
        c.strokeStyle = '#3a2814'; c.lineWidth = big ? 3 : 1.8; c.beginPath(); c.moveTo(-len, 0); c.lineTo(0, 0); c.stroke();
        c.fillStyle = '#e8eef5'; c.beginPath(); c.moveTo(T * .14, 0); c.lineTo(-T * .04, -T * .07); c.lineTo(-T * .04, T * .07); c.fill();
        c.fillStyle = f.k === 'earrow' ? '#e0483a' : '#5aa9ff'; c.fillRect(-len, -T * .07, T * .12, T * .14);
        c.restore();
      } else if (f.k === 'rock' || f.k === 'oil') {
        const hot = f.k === 'oil', [x, y] = lerp(p), h = Math.sin(Math.PI * p) * (hot ? .5 : 1) * T;
        P.shadow(c, x, y, T * .16, T * .1, .5);
        if (hot) { P.light(c, '#ff8a1e', x, y - h, T * .4, T * .4, .9); parts.emit(x, y - h, 1, { v0: 3, v1: 20, c: P.FIRE, r0: 1.5, r1: T * .12, l0: .2, l1: .45 }); }
        else { c.fillStyle = '#4a4640'; c.strokeStyle = '#1d1a16'; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + p * 9, r = T * (.17 + (i % 3) * .03); c.lineTo(x + Math.cos(a) * r, y - h + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); }
      } else if (f.k === 'flame') {
        if (first) parts.emit(f.x0 * T, f.y0 * T, 22, { a: -1.57, spread: .9, v0: 10, v1: 70, c: P.FIRE, r0: T * .08, r1: T * .24, jx: T * .5, jy: T * .2, l0: .3, l1: .9 });
        P.light(c, '#ff7a1e', f.x0 * T, f.y0 * T, T * 1.1, T * .8, .6 * (1 - p));
      } else if (f.k === 'splash') {
        if (first) { parts.emit(f.x0 * T, f.y0 * T, 16, { v0: 20, v1: 90, flat: .6, c: P.DUST, add: false, r0: T * .12, r1: T * .26, grow: T * .25, drag: 3, l0: .4, l1: .9 }); parts.emit(f.x0 * T, f.y0 * T, 8, { v0: 40, v1: 120, g: 220, c: P.DUST, add: false, alpha: 1, r0: 1.5, r1: 3, l0: .3, l1: .6 }); }
        c.strokeStyle = `rgba(255,236,190,${.8 * (1 - p)})`; c.lineWidth = T * .1 * (1 - p); c.beginPath(); c.ellipse(f.x0 * T, f.y0 * T, T * (.3 + p * 1.2), T * (.2 + p * .8), 0, 0, 7); c.stroke();
      } else if (f.k === 'slash') {
        c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,244,210,${1 - p})`; c.lineWidth = T * .14 * (1 - p); c.lineCap = 'round';
        c.beginPath(); c.arc(f.x1 * T, f.y1 * T - T * .25, T * .4, -1 + p * 2, 1.2 + p * 2.4); c.stroke(); c.restore();
        if (first) parts.emit(f.x1 * T, f.y1 * T - T * .2, 4, { v0: 30, v1: 90, g: 200, c: P.FIRE, r0: 1, r1: 2.5, l0: .15, l1: .35 });
      } else if (f.k === 'boom') {
        if (first) { parts.emit(f.x0 * T, f.y0 * T, 46, { v0: 30, v1: 200, g: 120, c: P.FIRE, r0: T * .1, r1: T * .36, l0: .3, l1: 1 }); parts.emit(f.x0 * T, f.y0 * T, 16, { v0: 10, v1: 60, c: P.SMOKE, add: false, r0: T * .3, r1: T * .6, grow: T * .6, drag: 1.5, l0: .8, l1: 1.8 }); }
        P.light(c, '#ffb13a', f.x0 * T, f.y0 * T, T * (1 + p * 2), T * (1 + p * 2), 1 - p);
      } else if (f.k === 'dead' || f.k === 'deadf') {
        if (first) parts.emit(f.x0 * T, f.y0 * T - T * .2, 12, { v0: 15, v1: 70, g: -20, c: f.k === 'dead' ? ['#ff6a3a', '#b92a1c', '#7a1a12'] : ['#9fd0ff', '#3b82f6', '#ffffff'], r0: T * .07, r1: T * .16, l0: .3, l1: .8 });
      }
    }
    parts.draw(c, dt);
    for (let i = 0; i < S.NT; i++) if (g.towers[i]) {
      const t = g.towers[i], x = t.x * T, y = t.y * T, s = T * (t.big ? 1.5 : .95);
      badge(c, x + s * .42, y - s * .62, t.lvl || 1, T);
      if (t.hp < t.max) bar(c, x, y + s * .6, s, t.hp / t.max, t.hp / t.max > .5 ? '#4ade80' : t.hp / t.max > .25 ? '#facc15' : '#f87171');
    }
    for (let i = 0; i < S.NB; i++) if (g.bld[i]) badge(c, S.BSLOTS[i].x * T + T * .68, S.BSLOTS[i].y * T - T * .72, g.bld[i].lvl || 1, T);
    if (sel === 'gate') { c.strokeStyle = '#ffd35a'; c.lineWidth = 2.5; c.strokeRect(gx - S.GATE.w * T / 2 - 4, gy - T * .85, S.GATE.w * T + 8, T * 1.4); }
    // warm evening light
    const vg = c.createRadialGradient(CW / 2, CH / 2, CW * .45, CW / 2, CH / 2, CH * .72); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,6,2,.4)');
    c.fillStyle = vg; c.fillRect(0, 0, CW, CH);
  }
  root.Painted = { load, ready, draw };
})(window);
