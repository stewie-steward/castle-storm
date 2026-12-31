/* Painted art styles: one painted board per look (European medieval, Sengoku samurai, future samurai) with the castle walls cut
   out of it as depth-sorted pieces, front-facing buildings, towers and figures, weather and light. Render-only: reads the game
   state and never changes it. Each look is one entry in LOOKS (sprites, light, effects); the drawing code is shared. */
(function (root) {
  const P = root.Paint, F = root.Figures;
  // board geometry: the same numbers as the bare layout the boards were painted from
  const WH = 0.5, BH = 0.78, BS = 0.8, PH = 0.45, PZ = WH + 0.06;
  const SPRITES = ['ground', 'gate', 'rubble', 'barracks', 'archery', 'farm', 'tavern', 'armory', 'hut', 'arch', 'oil', 'xbow', 'cata', 'king',
    'footman', 'archer', 'grunt', 'runner', 'bow', 'brute', 'siege', 'ram'];
  const PROPS = ['oak', 'beech', 'linden', 'birch', 'pine', 'pines', 'bush1', 'bush2', 'fern', 'boulder1', 'boulder2', 'flowers1', 'flowers2', 'stump', 'tuft', 'log', 'shrooms'];
  const LOOKS = {
    painted: { label: 'Painted', lamp: 'torch', amb: 'motes', tint: null, grade: ['#ffd9a0', .10], vig: 'rgba(14,8,2,.42)', shade: .16,
      arrow: ['#3a2814', '#e8eef5', '#5aa9ff', '#e0483a'], bolt: 'bolt', rock: 'rock', oil: 'oil', glowP: '#ffd98a', glowE: '#ff5a3c', slash: '255,244,210', smoke: P.SMOKE,
      trees: ['oak', 'pine', 'beech', 'pines', 'linden', 'pine', 'oak', 'pines'], badge: ['#fff0b0', '#b97d12', '#3b2606'], ring: '255,214,120' },
    samurai: { label: 'Samurai', lamp: 'lantern', amb: 'petals', tint: null, grade: ['#ffcf8a', .12], vig: 'rgba(18,6,4,.42)', shade: .16,
      arrow: ['#2a1a0c', '#e8eef5', '#f2ece0', '#e0483a'], bolt: 'shot', rock: 'ball', oil: 'stones', glowP: '#ffe0a0', glowE: '#ff6a4a', slash: '255,240,225', smoke: ['#8a8680', '#a29c94', '#6a6660'],
      trees: ['beech', 'pine', 'oak', 'pines', 'linden', 'birch', 'beech', 'pines'], badge: ['#ffe9b0', '#b8861c', '#3a1206'], ring: '255,220,150' },
    future: { label: 'Future samurai', lamp: 'neon', feet: .55, rimE: '#ff9aa4', amb: 'motes2', tint: 'rgba(10,30,60,.16)', grade: ['#7fdcff', .07], vig: 'rgba(0,6,16,.5)', shade: .2,
      arrow: ['#5ff3ff', '#ffffff', '#5ff3ff', '#ff3a4a'], bolt: 'rail', rock: 'plasma', oil: 'plasma', glowP: '#5ff3ff', glowE: '#ff3a4a', slash: '170,250,255', smoke: ['#3a4a5a', '#4a5a6a', '#2a3440'],
      trees: ['oak', 'pine', 'beech', 'pines', 'linden', 'birch', 'oak', 'pines'], badge: ['#d8fbff', '#18a8c0', '#022a33'], ring: '95,243,255' }
  };
  // animated figures (figures.js): the strip each unit uses; looks without strips fall back to the single picture
  const FIG = { footman: 's_p', archer: 'a_p', king: 'g', grunt: 's_e', raider: 's_e', climber: 's_e', carrier: 'r', bow: 'a_e', runner: 'r', brute: 'k_e' }, BOWS = { archer: 1, bow: 1 }, SPEARS = { brute: 1 };
  const STEEL = ['rgba(255,255,255,.30)', 'rgba(255,255,255,.92)', false], TRAIL = { samurai: [STEEL, STEEL], future: [['rgba(47,208,224,.7)', '#e6fdff', true], ['rgba(255,42,74,.7)', '#ffd9de', true]], painted: [STEEL, STEEL] };
  // height on the map in tiles
  const COMMON = { grunt: 1, runner: 1, bow: 1 };
  const HGT = { footman: 1.08, archer: 1.06, grunt: 1.08, runner: 1.0, bow: 1.05, raider: 1.08, climber: 1.05, carrier: 1.02, brute: 1.75 };
  // scenery: trees and props outside the walls (x, y = foot point in tiles); the wood (top left) is dense, the rest sparse and away from the road
  const SCENERY = [
    [.55, 1.1, 0], [1.75, .55, 1], [3.0, 1.0, 2], [4.3, .6, 3], [5.5, 1.2, 1], [.7, 2.7, 4], [2.1, 2.2, 5], [3.6, 2.5, 6], [5.1, 2.9, 0], [.9, 4.4, 7],
    [1.5, 3.6, 2], [.45, 6.0, 1], [1.4, 5.5, 3], [.7, 7.6, 0], [1.6, 7.1, 6], [.6, 9.3, 4],
    [11.4, 1.1, 1], [10.6, 2.6, 7], [11.5, 6.8, 6], [11.35, 12.6, 0], [.45, 12.2, 5], [.75, 16.9, 3], [11.25, 17.0, 2], [10.4, 15.6, 7],
    [8.0, .9, 'bush1'], [10.0, 1.5, 'bush2'], [7.0, 2.4, 'flowers1'], [9.3, 3.4, 'tuft'], [11.2, 4.3, 'boulder1'], [10.7, 9.3, 'bush1'], [11.5, 10.6, 'flowers2'],
    [1.0, 10.8, 'boulder2'], [.6, 14.3, 'bush2'], [1.9, 15.2, 'flowers1'], [3.0, 17.3, 'tuft'], [9.4, 17.4, 'flowers2'], [10.9, 14.2, 'boulder2'], [11.6, 15.3, 'tuft'],
    [2.6, 3.6, 'fern'], [4.6, 3.7, 'stump'], [.4, 8.5, 'fern'], [3.9, 1.8, 'shrooms'], [6.4, 3.8, 'tuft'], [8.6, 16.2, 'boulder1']
  ];
  const PROPH = { bush1: .7, bush2: .7, fern: .55, boulder1: .7, boulder2: .5, flowers1: .38, flowers2: .38, stump: .45, tuft: .45, log: .9, shrooms: .32 };
  const TREEH = { oak: 2.4, beech: 2.5, linden: 2.6, birch: 2.6, pine: 2.9, pines: 2.6 };

  let look = 'painted', last = 0, lastGame = null, geoKey = '', pieces = [], gcv = null, gkey = '', cloud = null, ovl = null, cpat = null;
  const fallen = [], from = new WeakMap();
  const loaded = new Set(), parts = P.Particles(700), amb = [], mem = new Map(), fade = new Map(), seenFx = new WeakSet();
  const img = n => P.get(look + '/' + n);
  const has = l => !!LOOKS[l];
  function load(l) {
    if (l && LOOKS[l]) look = l;
    if (!loaded.has(look)) { loaded.add(look); P.load('assets/', SPRITES.concat(PROPS).map(n => look + '/' + n)); F.load('assets/', look); }
  }
  const ready = l => { load(l); return !!(img('ground') && img('grunt') && img('barracks') && img('gate')); };
  const NAMES = SPRITES.concat(PROPS);      // every picture of a look (the asset sheet lists the same)
  const loadedAll = l => { load(l); return NAMES.every(n => P.get(l + '/' + n)) && Object.keys((root.FRAMES || {})[l] || {}).every(k => F.has(l, k)); };
  const reset = () => { last = 0; lastGame = null; };

  // ---- the wall pieces: screen rects in tiles (x0, y0, x1, y1), sort key = their front line on the ground
  function buildPieces(S) {
    const C = S.CASTLE, WT = S.WT, out = [];
    const smalls = S.TSLOTS.slice(0, S.NS);
    const cutRuns = (a, b, holes) => { // [a, b] minus the holes, in pieces of at most 1.05 tiles
      let segs = [[a, b]];
      for (const [h0, h1] of holes) segs = segs.flatMap(([s0, s1]) => (h1 <= s0 || h0 >= s1) ? [[s0, s1]] : [[s0, Math.max(s0, h0)], [Math.min(s1, h1), s1]].filter(([u, v]) => v - u > .02));
      const res = [];
      for (const [s0, s1] of segs) { const n = Math.max(1, Math.round((s1 - s0) / 1.05)); for (let i = 0; i < n; i++) res.push([s0 + (s1 - s0) * i / n, s0 + (s1 - s0) * (i + 1) / n]); }
      return res;
    };
    const gx0 = S.GATE.x - S.GATE.w / 2, gx1 = S.GATE.x + S.GATE.w / 2;
    for (const [wy, isS] of [[C.y0, false], [C.y1, true]]) {
      const holes = smalls.filter(p => p.y === wy).map(p => [p.x - PH, p.x + PH]);
      if (isS) holes.push([gx0, gx1]);
      for (const [a, b] of cutRuns(C.x0 + BH, C.x1 - BH, holes)) out.push({ x0: a, y0: wy - WT - WH, x1: b, y1: wy + WT, key: wy + WT, gx0: a, gx1: b, gy0: wy - WT, gy1: wy + WT });
    }
    for (const wx of [C.x0, C.x1]) {
      const holes = smalls.filter(p => p.x === wx).map(p => [p.y - PH, p.y + PH]);
      for (const [a, b] of cutRuns(C.y0 + BH, C.y1 - BH, holes)) out.push({ x0: wx - WT, y0: a - WH, x1: wx + WT, y1: b - WH, key: b, gx0: wx - WT, gx1: wx + WT, gy0: a, gy1: b });
    }
    for (const p of smalls) out.push({ x0: p.x - PH, y0: p.y - PH - PZ, x1: p.x + PH, y1: p.y + PH, key: p.y + PH, gx0: p.x - PH, gx1: p.x + PH, gy0: p.y - PH, gy1: p.y + PH });
    for (const cx of [C.x0, C.x1]) for (const cy of [C.y0, C.y1]) out.push({ x0: cx - BH, y0: cy - BH - BS, x1: cx + BH, y1: cy + BH, key: cy + BH, gx0: cx - BH, gx1: cx + BH, gy0: cy - BH, gy1: cy + BH });
    out.forEach((p, i) => { p.id = 'w' + i; });
    return out;
  }
  const pieceAt = (x, y) => { for (const p of pieces) if (x >= p.gx0 - .05 && x <= p.gx1 + .05 && y >= p.gy0 - .05 && y <= p.gy1 + .05) return p; return null; };

  // board at device resolution, so wall pieces are exact pixel copies of it
  function ground(v) {
    const k = look + ':' + v.CW + ':' + v.CH + ':' + v.dpr;
    if (gkey === k && gcv) return gcv;
    const im = img('ground'), w = Math.round(v.CW * v.dpr), h = Math.round(v.CH * v.dpr);
    gcv = document.createElement('canvas'); gcv.width = w; gcv.height = h;
    const c = gcv.getContext('2d'), L = LOOKS[look]; c.imageSmoothingQuality = 'high'; c.drawImage(im, 0, 0, w, h);
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = L.grade[1];
    const lg = c.createRadialGradient(-w * .1, -h * .05, 0, -w * .1, -h * .05, h * .9); lg.addColorStop(0, L.grade[0]); lg.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = lg; c.fillRect(0, 0, w, h);
    // the light over everything (tint and vignette), one picture drawn last each frame
    ovl = document.createElement('canvas'); ovl.width = w; ovl.height = h;
    const o = ovl.getContext('2d'), ow = ovl.width, oh = ovl.height;
    if (L.tint) { o.fillStyle = L.tint; o.fillRect(0, 0, ow, oh); }
    const vg = o.createRadialGradient(ow / 2, oh / 2, ow * .42, ow / 2, oh / 2, oh * .72); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, L.vig);
    o.fillStyle = vg; o.fillRect(0, 0, ow, oh);
    gkey = k; return gcv;
  }
  function clouds() {
    if (cloud) return cloud;
    cloud = document.createElement('canvas'); cloud.width = 96; cloud.height = 96;
    const c = cloud.getContext('2d'); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 26; i++) { const x = r() * 96, y = r() * 96, rad = 8 + r() * 18; for (const ox of [-96, 0, 96]) for (const oy of [-96, 0, 96]) { const gr = c.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(x + ox - rad, y + oy - rad, rad * 2, rad * 2); } }
    return cloud;
  }

  function badge(c, x, y, lvl, T, L) {
    if (lvl < 2) return;
    const r = Math.max(8, T * .2), gr = c.createRadialGradient(x - r * .3, y - r * .4, 1, x, y, r); gr.addColorStop(0, L.badge[0]); gr.addColorStop(1, L.badge[1]);
    c.fillStyle = gr; c.strokeStyle = L.badge[2]; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke();
    c.fillStyle = L.badge[2]; c.font = '800 ' + Math.max(11, Math.round(T * .28)) + 'px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(lvl), x, y + .5);
  }
  function bar(c, x, y, w, f, col) {
    c.fillStyle = 'rgba(8,6,4,.85)'; c.fillRect(x - w / 2 - 1, y - 1, w + 2, 5);
    c.fillStyle = col; c.fillRect(x - w / 2, y, w * Math.max(0, Math.min(1, f)), 3);
  }
  // where a tower stands: small ones on their wall post, big ones on top of the corner platform (its front edge lies BH in front of the middle, BS up)
  const towerAt = (t, T) => { const [w, h] = fit(t.type, T * (t.big ? 1.46 : 1.12), T * (t.big ? 2.1 : 1.6)); return { x: t.x * T, y: (t.big ? t.y + BH - BS - .1 : t.y + PH - PZ) * T, w, h }; };
  // fitted sprite size in px (w, h) for maxW x maxH
  function fit(name, maxW, maxH) { const im = img(name); if (!im) return [0, 0]; const s = Math.min(maxW / im.width, maxH / im.height); return [im.width * s, im.height * s]; }

  // what a unit carries: the powder barrel with its burning fuse, the rope of a climber on the wall. (x, y) = its back
  function kit(c, u, x, y, now, T) {
    if (u.type === 'carrier') {
      const r = T * .17; c.fillStyle = '#5a3518'; c.strokeStyle = '#1a0d05'; c.lineWidth = Math.max(1, T * .035); c.beginPath(); c.ellipse(x, y, r, r * 1.25, 0, 0, 7); c.fill(); c.stroke();
      c.strokeStyle = '#d9a441'; c.lineWidth = Math.max(1, T * .05); c.beginPath(); c.moveTo(x - r * .95, y - r * .45); c.lineTo(x + r * .95, y - r * .45); c.moveTo(x - r * .95, y + r * .45); c.lineTo(x + r * .95, y + r * .45); c.stroke();
      const f = .8 + .2 * Math.sin(now * 23 + u.id); P.light(c, '#ffb13a', x, y - r * 1.7, T * .3 * f, T * .3 * f, .9); P.light(c, '#fff1c0', x, y - r * 1.7, T * .1, T * .1, 1);
    } else if (u.type === 'climber' && u.climb && u.climb.t > 0) {
      const k = Math.min(1, u.climb.t / 3), s = u.climb.side, dx = s === 'w' ? 1 : s === 'e' ? -1 : 0;
      c.strokeStyle = '#e8d8a8'; c.lineWidth = Math.max(1.5, T * .05); c.beginPath(); c.moveTo(x, y); c.lineTo(x + dx * T * .5, y - T * .8 + (s === 'n' ? T * 1.2 : 0)); c.stroke();
      c.fillStyle = 'rgba(8,6,4,.85)'; c.fillRect(x - T * .35, y - T * .95, T * .7, 4); c.fillStyle = '#ffd166'; c.fillRect(x - T * .35 + 1, y - T * .95 + 1, (T * .7 - 2) * k, 2);
    }
  }

  function draw(c, g, v) {
    const { T, CW, CH, dpr, S, sel } = v, L = LOOKS[look];
    const now = performance.now() / 1000, dt = Math.min(.05, now - last || .016); last = now;
    if (g !== lastGame) { lastGame = g; mem.clear(); fallen.length = 0; fade.clear(); parts.clear(); amb.length = 0; }
    const gk = S.TSLOTS.length + ':' + S.CASTLE.x0; if (gk !== geoKey) { pieces = buildPieces(S); geoKey = gk; }
    const G = ground(v);
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(G, 0, 0);
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.imageSmoothingQuality = 'high';
    // drifting cloud shadows
    { if (!cpat) cpat = c.createPattern(clouds(), 'repeat');
      const k = CW * 1.6 / 96, ox = (now * T * .18) % (CW * 1.6), oy = (now * T * .07) % (CW * 1.6);
      c.save(); c.globalAlpha = L.shade; c.translate(ox, oy); c.scale(k, k); c.fillStyle = cpat; c.fillRect(-ox / k, -oy / k, CW / k, CH / k); c.restore(); }

    // empty places: a quiet ring with a plus
    const slot = (x, y, rx, ry, on, quiet) => {
      const a = on ? 1 : quiet ? .14 : .38 + .14 * Math.sin(now * 2.4 + x + y);
      const dim = quiet && !on;        // coop: the partner's empty places stay in the background
      if (on) P.light(c, L.glowP, x, y, rx * 1.8, ry * 1.8, .5);
      c.strokeStyle = `rgba(${L.ring},${a})`; c.lineWidth = on ? 2.5 : 1.5; c.setLineDash(on ? [] : [5, 4]); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.stroke(); c.setLineDash([]);
      const p = Math.min(rx, ry) * .45; c.strokeStyle = `rgba(${L.ring},${dim ? a : Math.min(1, a + .25)})`; c.lineWidth = dim ? 1 : 2; c.beginPath(); c.moveTo(x - p, y); c.lineTo(x + p, y); c.moveTo(x, y - p); c.lineTo(x, y + p); c.stroke();
    };
    // coop has more, smaller places for houses; v.quiet(place) = not mine
    const bw = g.coop ? 1.4 : 1.95, bh = g.coop ? 1.5 : 2.05, quiet = v.quiet || (() => false);
    for (let i = 0; i < g.bld.length; i++) if (!g.bld[i]) { const p = S.bldPos(g, i), id = S.bldSlot(i); slot(p.x * T, p.y * T + T * .25, T * (g.coop ? .6 : .75), T * (g.coop ? .4 : .5), sel === id, quiet(id)); }
    if (typeof sel === 'number' && !S.isBld(sel)) {
      const p = S.TSLOTS[sel - S.NB], tw = g.towers[sel - S.NB];
      if (tw) { c.strokeStyle = `rgba(${L.ring},.75)`; c.fillStyle = `rgba(${L.ring},.07)`; c.lineWidth = 1.5; c.setLineDash([6, 6]); c.beginPath(); c.arc(p.x * T, p.y * T, S.TOWER[tw.type].rng * T, 0, 7); c.fill(); c.stroke(); c.setLineDash([]); }
    }

    // ---- units first: their screen boxes decide which pieces turn see-through
    const items = [], boxes = [], alive = new Set(['king']);
    // a big crowd: the common enemies step back (a little smaller, no bright edge, hardly any glow, no health bars), so that the dangerous ones stand out
    let common = 0; for (const e of g.en) if (COMMON[e.type]) common++;
    const crowd = Math.max(0, Math.min(1, (common - 25) / 30));
    const onWall = u => { for (const w of S.WALLS) if (u.x >= w.x0 - .02 && u.x <= w.x1 + .02 && u.y >= w.y0 - .02 && u.y <= w.y1 + .02) return true; return false; };
    const unit = (u, friend) => {
      if (u.type === 'siege' || u.type === 'ram') return;
      alive.add(u.id);
      let m = mem.get(u.id);
      if (!m) { m = Object.assign(F.fresh(), { hp: u.hp, cd: u.cd, hit: -9, struck: false }); mem.set(u.id, m); }
      const back = friend || !COMMON[u.type] ? 0 : crowd, D = (friend ? S.FRIEND : S.ENEMY)[u.type], bowman = BOWS[u.type], t = u.tgt;
      if (u.hp < m.hp - .5) m.hit = now;
      if (u.cd > m.cd + .2) m.struck = true;          // a blow landed: from here the cooldown tells how long ago
      m.hp = u.hp; m.cd = u.cd;
      const engaged = bowman && friend ? !!t && (t.x - u.x) * (t.x - u.x) + (t.y - u.y) * (t.y - u.y) <= D.rng * D.rng : !!u.eng, since = m.struck ? D.cd - u.cd : 99;
      F.track(m, u.x, u.y, now, dt, engaged);
      if (engaged && t && Math.abs(t.x - u.x) > .1) F.face(m, t.x < u.x, now);
      const pose = bowman ? F.bow(m, since, u.cd, engaged, D.cd) : F.melee(m, since, u.cd, engaged, D.cd), strip = FIG[u.type], anim = F.has(look, strip);
      const wall = friend && onWall(u), pc = wall ? pieceAt(u.x, u.y) : null;
      const lift = wall ? (pc && pc.y1 - pc.key > .3 ? PZ : WH) : 0, h = (HGT[u.type] || 1.1) * (1 - .14 * back), name = u.type === 'raider' || u.type === 'climber' ? 'grunt' : u.type === 'carrier' ? 'runner' : u.type;
      const [w, hh] = fit(name, T * h * 1.1, T * h);
      // on the north and south wall walk: drawn after the gatehouse and the towers beside them; on the side walls just after their piece
      const ns = Math.abs(u.y - S.CASTLE.y0) < .45 || Math.abs(u.y - S.CASTLE.y1) < .45;
      const x = u.x * T, y = (u.y - lift) * T, key = wall && pc ? pc.key + (ns ? .5 : .005) : u.y;
      m.at = { x: u.x, y: u.y - lift + .26, h, key, strip, name };
      m.top = [(x / T) + (m.flip ? -.3 : .3), (y + T * .26) / T - h * .62];     // where its arrow leaves the bow
      boxes.push({ x0: x - w / 2, x1: x + w / 2, y0: y + T * .3 - hh, y1: y + T * .3, key, wall });
      items.push([key, () => {
        const dir = m.flip ? -1 : 1, push = F.lunge(pose, since) * T * h * dir, flash = .4 * (1 - (now - m.hit) / .1);
        P.shadow(c, x + T * .06 + push * .6, y + T * .2, u.r * T * 1.1, u.r * T * .45, .8);
        if (L.feet) P.light(c, friend ? L.glowP : L.glowE, x, y + T * .18, u.r * T * 1.5, u.r * T * .6, L.feet * (1 - .85 * back));
        if (anim) {
          F.draw(c, look, strip, pose, x + push, y + T * .26 - (pose === 'walk2' ? T * .025 : 0), T * h, dpr, { flip: m.flip, flash, rim: friend || back > .5 ? null : L.rimE });
          if (!bowman) F.trail(c, x + push, y + T * .26, T * h, m.flip, since, TRAIL[look][friend ? 0 : 1], SPEARS[u.type]);
        } else {
          const sw = Math.max(0, 1 - since / .3), bob = m.moving ? Math.abs(Math.sin(m.way * 9)) * T * .06 : 0;
          P.stand(c, look + '/' + name, x + (bowman ? -.05 : .16) * dir * Math.sin(sw * 3.14) * T, y + T * .26 - bob, T * h * 1.1, T * h, { flip: m.flip, flash, angle: bowman ? 0 : dir * Math.sin(sw * 3.14) * .22 });
          if (!bowman) F.trail(c, x, y + T * .26, T * h, m.flip, since, TRAIL[look][0], false);
        }
        kit(c, u, x + (m.flip ? .18 : -.18) * T, y - T * .16, now, T);
        if (u.hp < u.max && back < .5) bar(c, x, y - T * h * .86, Math.max(u.r * 2.2 * T, T * .5), u.hp / u.max, friend ? '#60a5fa' : '#f87171');
      }]);
    };
    for (const u of g.fr) unit(u, true);
    for (const u of g.en) unit(u, false);
    for (const [id, m] of mem) if (!alive.has(id)) {      // a fallen fighter tips over and fades
      if (m.at && fallen.length < 40 && g.fx.some(f => (f.k === 'dead' || f.k === 'deadf') && Math.abs(f.x0 - m.x) < .4 && Math.abs(f.y0 - m.y) < .4)) fallen.push(Object.assign({ t: now, flip: m.flip }, m.at));
      mem.delete(id);
    }
    for (let i = fallen.length; i--;) {
      const q = fallen[i], a = (now - q.t) / .8; if (a >= 1) { fallen.splice(i, 1); continue; }
      const tip = Math.min(1, a * 2.6), o = { flip: q.flip, angle: (q.flip ? 1 : -1) * tip * tip * 1.45, alpha: Math.min(1, (1 - a) * 1.8) };
      items.push([q.key - .02, () => { if (!F.draw(c, look, q.strip, 'idle', q.x * T, q.y * T, T * q.h, dpr, o)) P.stand(c, look + '/' + q.name, q.x * T, q.y * T, T * q.h * 1.1, T * q.h, o); }]);
    }
    // an occluder turns see-through while a figure behind it is covered by it
    // (archers on the wall walk only make trees and buildings see-through, not the walls, towers and gate they stand on)
    const see = (id, x0, y0, x1, y1, key, walls) => {
      let hide = false;
      for (const b of boxes) {
        if (b.key >= key || (walls && b.wall) || b.x1 <= x0 || b.x0 >= x1 || b.y1 <= y0 || b.y0 >= y1) continue;
        const ov = (Math.min(b.x1, x1) - Math.max(b.x0, x0)) * (Math.min(b.y1, y1) - Math.max(b.y0, y0));
        if (ov > (b.x1 - b.x0) * (b.y1 - b.y0) * .22) { hide = true; break; }
      }
      const a0 = fade.has(id) ? fade.get(id) : 1, a = a0 + ((hide ? .5 : 1) - a0) * Math.min(1, dt * 9);
      fade.set(id, a); return a;
    };

    // wall pieces: copies of the board
    for (const p of pieces) {
      const sx = Math.round(p.x0 * T * dpr), sy = Math.round(p.y0 * T * dpr), sw = Math.round(p.x1 * T * dpr) - sx, sh = Math.round(p.y1 * T * dpr) - sy;
      const a = see(p.id, p.x0 * T, p.y0 * T, p.x1 * T, p.y1 * T, p.key, true);
      items.push([p.key, () => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a; c.drawImage(G, sx, sy, sw, sh, sx, sy, sw, sh); c.restore(); }]);
    }
    // gate
    { const gx = S.GATE.x * T, gy = (S.GATE.y + S.WT) * T;
      if (g.gate.hp > 0) {
        const [w, h] = fit('gate', T * 2.5, T * 2.1), a = see('gate', gx - w / 2, gy - h, gx + w / 2, gy, S.GATE.y + S.WT + .01, true);
        items.push([S.GATE.y + S.WT + .01, () => {
          P.stand(c, look + '/gate', gx, gy + T * .04, T * 2.5, T * 2.1, { alpha: a });
          const d = 1 - g.gate.hp / g.gate.max; if (d > .4 && Math.random() < dt * 10 * d) parts.emit(gx, gy - T * .6, 1, { a: -1.57, spread: .5, v0: 8, v1: 24, c: L.smoke, add: false, r0: T * .15, r1: T * .3, grow: T * .3, jx: T * .6, l0: 1, l1: 2 });
        }]);
      } else items.push([S.GATE.y + S.WT - .05, () => P.stand(c, look + '/rubble', gx, gy + T * .1, T * 2.1, T * .9)]);
    }
    // buildings
    for (let i = 0; i < g.bld.length; i++) if (g.bld[i]) {
      const b = g.bld[i], p = S.bldPos(g, i), x = p.x * T, y = (p.y + .72) * T, key = p.y + .72;
      const [w, h] = fit(b.type, T * bw, T * bh), a = see('b' + i, x - w / 2, y - h, x + w / 2, y - T * .15, key);
      items.push([key, () => {
        P.shadow(c, x + T * .25, y - T * .1, w * .55, T * .32, .65);
        P.stand(c, look + '/' + b.type, x, y, T * bw, T * bh, { alpha: a });
        if (b.type === 'armory' || b.type === 'tavern') P.light(c, L.lamp === 'neon' ? '#5ff3ff' : '#ff9a2a', x, y - T * .45, T * .7, T * .45, (.16 + .05 * Math.sin(now * 9 + i)) * a);
        if (b.type === 'armory' && Math.random() < dt * 5) parts.emit(x + w * .22, y - h * .92, 1, { a: -1.4, spread: .3, v0: 6, v1: 16, c: L.smoke, add: false, r0: T * .08, r1: T * .16, grow: T * .5, jx: 2, l0: 1.5, l1: 3 });
        if (sel === S.bldSlot(i)) { c.strokeStyle = `rgb(${L.ring})`; c.lineWidth = 2.5; c.beginPath(); c.ellipse(x, y - T * .2, T * bw / 2, T * .5, 0, 0, 7); c.stroke(); }
      }]);
    }
    // towers on the wall and in the corners
    for (let i = 0; i < S.NT; i++) if (g.towers[i]) {
      const t = g.towers[i], big = t.big, { x, y, w, h } = towerAt(t, T), key = big ? t.y + BH + .01 : t.y + PH + .01;
      const mw = T * (big ? 1.46 : 1.12), mh = T * (big ? 2.1 : 1.6), a = see('t' + i, x - w / 2, y - h, x + w / 2, y - T * .1, key, true);
      const fire = t.cd > (S.TOWER[t.type].cd || 1) - .12;
      items.push([key, () => {
        if (big) P.shadow(c, x + T * .1, y - T * .12, w * .5, T * .2, .55 * a);
        P.stand(c, look + '/' + t.type, x, y + T * .03, mw, mh, { alpha: a, squash: fire ? .96 : 1 });
        if (t.type === 'oil' && L.oil !== 'stones') P.light(c, L.oil === 'plasma' ? '#ff8a3a' : '#ff7a1e', x, y - h * .6, T * .5, T * .32, (.3 + .1 * Math.sin(now * 11 + i)) * a);
        if (sel === S.NB + i) { c.strokeStyle = `rgb(${L.ring})`; c.lineWidth = 2.5; c.beginPath(); c.ellipse(x, y - T * .1, T * (big ? .82 : .6), T * (big ? .4 : .3), 0, 0, 7); c.stroke(); }
      }]);
    }
    // the king on his dais
    { const k = g.king, x = k.x * T, y = (k.y + .12) * T, [w, h] = fit('king', T * 1.4, T * 1.5);
      boxes.push({ x0: x - w / 2, x1: x + w / 2, y0: y - h, y1: y, key: k.y + .12 });
      items.push([k.y + .12, () => {
        P.light(c, L.glowP, x, y - T * .1, T * .9, T * .5, .22 + .06 * Math.sin(now * 2));
        P.shadow(c, x + T * .08, y, T * .38, T * .15);
        let m = mem.get('king'); if (!m) mem.set('king', m = Object.assign(F.fresh(), { cd: k.cd, struck: false }));
        if (k.cd > m.cd + .2) m.struck = true; m.cd = k.cd;
        let foe = null, bd = 1.4; for (const e of g.en) { const d = Math.hypot(e.x - k.x, e.y - k.y); if (d < bd) { bd = d; foe = e; } }
        if (foe && Math.abs(foe.x - k.x) > .1) F.face(m, foe.x < k.x, now);
        const since = m.struck ? .7 - k.cd : 99, pose = F.melee(m, since, k.cd, !!foe, .7);
        if (F.has(look, FIG.king)) { F.draw(c, look, FIG.king, pose, x + F.lunge(pose, since) * T * 1.5 * (m.flip ? -1 : 1), y + T * .05, T * 1.5, dpr, { flip: m.flip }); F.trail(c, x, y + T * .05, T * 1.5, m.flip, since, TRAIL[look][0], false); }
        else P.stand(c, look + '/king', x, y + T * .05, T * 1.4, T * 1.5, { squash: k.cd > .35 ? .95 : 1 });
        if (k.hp < k.max) bar(c, x, y - T * 1.65, T * 1.1, k.hp / k.max, '#60a5fa');
      }]); }
    // bosses
    for (const e of g.en) if (e.type === 'siege' || e.type === 'ram') {
      const ram = e.type === 'ram', x = e.x * T, y = (e.y + (ram ? .8 : .9)) * T, key = e.y + (ram ? .8 : .9);
      const mw = T * (ram ? 1.9 : 2.5), mh = T * (ram ? 2.3 : 3.4), [w, h] = fit(e.type, mw, mh);
      boxes.push({ x0: x - w / 2, x1: x + w / 2, y0: y - h, y1: y, key });
      items.push([key, () => {
        P.shadow(c, x + T * .25, y - T * .15, w * .6, T * .45, .85); if (L.rimE) P.light(c, L.glowE, x, y - h * .45, w * .75, h * .6, .5);
        const back = ram && e.docked ? Math.max(0, Math.min(1, 1 - e.cd / S.ENEMY.ram.cd)) * T * .3 : 0, wob = !e.docked ? Math.sin(now * 8) * .015 : 0;
        P.stand(c, look + '/' + e.type, x, y + back, mw, mh, { angle: wob, flip: !ram && e.dock && e.dock.side === 'w' });
        if (!e.docked && Math.random() < dt * 14) parts.emit(x, y - T * .1, 1, { v0: 4, v1: 20, c: P.DUST, add: false, r0: T * .2, r1: T * .35, grow: T * .4, jx: T * .7, l0: .5, l1: 1 });
        bar(c, x, y - h - T * .15, T * 1.9, e.hp / e.max, '#f87171');
      }]);
    }
    // trees and props
    for (let i = 0; i < SCENERY.length; i++) {
      const [sx, sy, k] = SCENERY[i], name = typeof k === 'number' ? L.trees[k] : k, tree = typeof k === 'number';
      const hh = tree ? TREEH[name] : PROPH[name] || .5, x = sx * T, y = sy * T, [w, h] = fit(name, T * hh * 1.2, T * hh);
      if (!w) continue;
      const a = tree ? see('s' + i, x - w / 2, y - h, x + w / 2, y - T * .1, sy) : 1;
      items.push([sy, () => {
        if (tree) P.shadow(c, x + T * .35, y - T * .05, w * .42, T * .28, .6);
        P.stand(c, look + '/' + name, x, y, T * hh * 1.2, T * hh, { alpha: a, angle: tree ? Math.sin(now * .9 + i) * .012 : 0 });
      }]);
    }
    // lamps beside the walk inside the gate and on the gate towers
    if (L.lamp !== 'torch') for (const lx of [5.15, 6.85]) items.push([12.35, () => { P.shadow(c, lx * T + T * .1, 12.35 * T, T * .22, T * .1, .6); P.stand(c, look + '/log', lx * T, 12.35 * T, T * .62, T * .82); }]);
    items.sort((a, b) => a[0] - b[0]);
    for (const it of items) it[1]();
    // empty tower places sit on the wall pieces: mark them after those
    for (let i = 0; i < S.NT; i++) if (!g.towers[i]) { const p = S.TSLOTS[i], big = i >= S.NS; slot(p.x * T, (p.y - (big ? BS : PZ)) * T, T * (big ? .52 : .32), T * (big ? .4 : .26), sel === S.NB + i, quiet(S.NB + i)); }

    // lights: torches / lantern flames / neon posts
    const lamps = L.lamp === 'torch' ? [[S.GATE.x - 1.05, 12.05], [S.GATE.x + 1.05, 12.05], [S.CASTLE.x0, S.CASTLE.y0 - .95], [S.CASTLE.x1, S.CASTLE.y0 - .95], [S.CASTLE.x0, S.CASTLE.y1 - .95], [S.CASTLE.x1, S.CASTLE.y1 - .95]]
      : [[5.15, 11.85], [6.85, 11.85]];
    const lc = L.lamp === 'neon' ? ['#2fd0e0', '#d8fbff'] : ['#ff9a2a', '#ffe0a0'];
    for (let i = 0; i < lamps.length; i++) {
      const x = lamps[i][0] * T, y = lamps[i][1] * T, f = Math.sin(now * 11 + i * 7) * .5 + Math.sin(now * 23 + i * 3) * .5;
      P.light(c, lc[0], x, y, T * (1.1 + f * .1), T * (.8 + f * .08), (L.lamp === 'neon' ? .16 : .26) + f * .05);
      if (L.lamp === 'torch') P.light(c, lc[1], x, y, T * .13, T * (.22 + f * .04), .9);
      else P.light(c, lc[1], x, y, T * .12, T * .1, .5);
    }

    // ---- shots and hits
    for (const f of g.fx) {
      if (f.age < 0 || f.age > f.life) continue;       // an effect that is over may stay in the list for a while
      let o = from.get(f);
      if (!o) {      // who shot it? the rules only give the place on the ground
        const near = (a, b) => Math.abs(a - f.x0) < .02 && Math.abs(b - f.y0) < .02; o = { x0: f.x0, y0: f.y0, x1: f.x1, y1: f.y1 - .3 };
        const tw = f.k === 'earrow' ? null : g.towers.find(t => t && near(t.x, t.y));
        if (tw) { const b = towerAt(tw, T); o.y0 = (b.y - b.h * (tw.type === 'cata' ? .8 : .72)) / T; }
        else if (f.k === 'arrow' || f.k === 'earrow') { const u = (f.k === 'arrow' ? g.fr : g.en).find(u => near(u.x, u.y)), m = u && mem.get(u.id); if (m && m.top) { o.x0 = m.top[0]; o.y0 = m.top[1]; } else o.y0 -= .4; }
        o.arc = look !== 'future' && (f.k === 'arrow' || f.k === 'earrow') ? Math.min(.45, Math.hypot(o.x1 - o.x0, o.y1 - o.y0) * .1) : 0;
        from.set(f, o);
      }
      const p = Math.min(1, f.age / f.life), lerp = q => [(o.x0 + (o.x1 - o.x0) * q) * T, (o.y0 + (o.y1 - o.y0) * q - Math.sin(q * Math.PI) * o.arc) * T];
      const first = !seenFx.has(f); if (first) seenFx.add(f);
      if (f.k === 'arrow' || f.k === 'earrow' || (f.k === 'bolt' && L.bolt === 'bolt')) {
        const [x, y] = lerp(p), [tx, ty] = lerp(Math.max(0, p - .3)), big = f.k === 'bolt', en = f.k === 'earrow', a = Math.atan2(y - ty, x - tx), len = T * (big ? .7 : .46);
        c.save(); c.translate(x, y); c.rotate(a); c.lineCap = 'round';
        if (look === 'future') {
          P.light(c, en ? L.glowE : L.glowP, -len * .5, 0, len * 1.1, T * .14, .9);
          c.strokeStyle = en ? '#ffd0d6' : '#e6fdff'; c.lineWidth = 2; c.beginPath(); c.moveTo(-len, 0); c.lineTo(0, 0); c.stroke();
        } else {
          P.light(c, en ? L.glowE : L.glowP, -len * .5, 0, len, T * (big ? .16 : .08), .4);
          const z = big ? 1.6 : 1; c.strokeStyle = L.arrow[0]; c.lineWidth = Math.max(1, T * .035 * z); c.beginPath(); c.moveTo(-len, 0); c.lineTo(0, 0); c.stroke();
          c.fillStyle = L.arrow[1]; c.beginPath(); c.moveTo(T * .1 * z, 0); c.lineTo(-T * .02, -T * .035 * z); c.lineTo(-T * .02, T * .035 * z); c.fill();
          c.fillStyle = en ? L.arrow[3] : L.arrow[2]; for (const q of [-1, 1]) { c.beginPath(); c.moveTo(-len + T * .12, 0); c.lineTo(-len, q * T * .05 * z); c.lineTo(-len - T * .05, q * T * .05 * z); c.lineTo(-len, 0); c.fill(); }
        }
        c.restore();
      } else if (f.k === 'bolt') {
        // matchlock volley (tracer + muzzle smoke) or railgun beam
        const [x, y] = lerp(p), [tx, ty] = lerp(Math.max(0, p - .45));
        if (first) { if (L.bolt === 'shot') { parts.emit(o.x0 * T, o.y0 * T, 3, { v0: 6, v1: 24, c: L.smoke, add: false, alpha: .3, r0: T * .08, r1: T * .14, grow: T * .3, drag: 2, l0: .5, l1: 1 }); parts.emit(o.x0 * T, o.y0 * T, 5, { v0: 20, v1: 60, c: P.FIRE, r0: 1.5, r1: 3, l0: .1, l1: .25 }); }
          else parts.emit(o.x0 * T, o.y0 * T, 10, { v0: 20, v1: 80, c: ['#5ff3ff', '#d8fbff', '#2fd0e0'], r0: 1.5, r1: 3.5, l0: .15, l1: .4 }); }
        c.save(); c.lineCap = 'round';
        if (L.bolt === 'shot') { c.strokeStyle = 'rgba(255,226,160,.95)'; c.lineWidth = 2; c.beginPath(); c.moveTo(tx, ty); c.lineTo(x, y); c.stroke(); P.light(c, '#ffd98a', x, y, T * .2, T * .2, .8); }
        else { c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(95,243,255,${.9 * (1 - p * .5)})`; c.lineWidth = T * .12; c.beginPath(); c.moveTo(o.x0 * T, o.y0 * T); c.lineTo(x, y); c.stroke(); c.strokeStyle = 'rgba(230,253,255,.95)'; c.lineWidth = T * .04; c.stroke(); }
        c.restore();
      } else if (f.k === 'rock' || f.k === 'oil') {
        const hot = f.k === 'oil', [x, y] = lerp(p), h = Math.sin(Math.PI * p) * (hot ? .5 : 1) * T, kind = hot ? L.oil : L.rock;
        P.shadow(c, x, y, T * .16, T * .1, .5);
        if (kind === 'plasma') { P.light(c, hot ? '#ff8a3a' : '#5ff3ff', x, y - h, T * .45, T * .45, .95); P.light(c, '#ffffff', x, y - h, T * .12, T * .12, .9); parts.emit(x, y - h, 1, { v0: 3, v1: 16, c: hot ? ['#ff8a3a', '#ffd0a0'] : ['#5ff3ff', '#d8fbff'], r0: 1.5, r1: T * .1, l0: .2, l1: .4 }); }
        else if (kind === 'oil') { P.light(c, '#ff8a1e', x, y - h, T * .4, T * .4, .9); parts.emit(x, y - h, 1, { v0: 3, v1: 20, c: P.FIRE, r0: 1.5, r1: T * .12, l0: .2, l1: .45 }); }
        else if (kind === 'stones') { c.fillStyle = '#6a655e'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x + (i - 1) * T * .12, y - h + (i % 2) * T * .08, T * .07, 0, 7); c.fill(); } }
        else if (kind === 'ball') { c.fillStyle = '#26221e'; c.beginPath(); c.arc(x, y - h, T * .13, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(x - T * .04, y - h - T * .04, T * .04, 0, 7); c.fill();
          if (first) { parts.emit(o.x0 * T, o.y0 * T, 5, { v0: 8, v1: 30, c: L.smoke, add: false, alpha: .32, r0: T * .1, r1: T * .2, grow: T * .4, drag: 2, l0: .6, l1: 1.2 }); parts.emit(o.x0 * T, o.y0 * T, 8, { v0: 30, v1: 90, c: P.FIRE, r0: 2, r1: 4, l0: .1, l1: .3 }); } }
        else { c.fillStyle = '#4a4640'; c.strokeStyle = '#1d1a16'; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + p * 9, r = T * (.17 + (i % 3) * .03); c.lineTo(x + Math.cos(a) * r, y - h + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); }
      } else if (f.k === 'flame') {
        const kind = L.oil;
        if (first) {
          if (kind === 'stones') parts.emit(f.x0 * T, f.y0 * T, 18, { v0: 20, v1: 80, flat: .6, c: P.DUST, add: false, r0: T * .1, r1: T * .22, grow: T * .25, drag: 3, l0: .4, l1: .9 });
          else parts.emit(f.x0 * T, f.y0 * T, 22, { a: -1.57, spread: .9, v0: 10, v1: 70, c: kind === 'plasma' ? ['#ffd0a0', '#ff8a3a', '#ff4a6a', '#fff1c0'] : P.FIRE, r0: T * .08, r1: T * .24, jx: T * .5, jy: T * .2, l0: .3, l1: .9 });
        }
        if (kind !== 'stones') P.light(c, '#ff7a1e', f.x0 * T, f.y0 * T, T * 1.1, T * .8, .6 * (1 - p));
      } else if (f.k === 'splash') {
        const fut = look === 'future';
        if (first) { parts.emit(f.x0 * T, f.y0 * T, 16, { v0: 20, v1: 90, flat: .6, c: fut ? ['#3a5a6a', '#5ff3ff', '#2a3440'] : P.DUST, add: fut, r0: T * .12, r1: T * .26, grow: T * .25, drag: 3, l0: .4, l1: .9 }); parts.emit(f.x0 * T, f.y0 * T, 8, { v0: 40, v1: 120, g: 220, c: P.DUST, add: false, alpha: 1, r0: 1.5, r1: 3, l0: .3, l1: .6 }); }
        c.strokeStyle = fut ? `rgba(95,243,255,${.85 * (1 - p)})` : `rgba(255,236,190,${.8 * (1 - p)})`; c.lineWidth = T * .1 * (1 - p); c.beginPath(); c.ellipse(f.x0 * T, f.y0 * T, T * (.3 + p * 1.2), T * (.2 + p * .8), 0, 0, 7); c.stroke();
      } else if (f.k === 'slash') {
        if (!F.has(look, FIG.king)) { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(${L.slash},${1 - p})`; c.lineWidth = T * .14 * (1 - p); c.lineCap = 'round';
        c.beginPath(); c.arc(f.x1 * T, f.y1 * T - T * .25, T * .4, -1 + p * 2, 1.2 + p * 2.4); c.stroke(); c.restore(); }
        if (first) parts.emit(f.x1 * T, f.y1 * T - T * .2, 4, { v0: 30, v1: 90, g: 200, c: look === 'future' ? ['#5ff3ff', '#d8fbff'] : P.FIRE, r0: 1, r1: 2.5, l0: .15, l1: .35 });
      } else if (f.k === 'boom') {
        if (first) { parts.emit(f.x0 * T, f.y0 * T, 46, { v0: 30, v1: 200, g: 120, c: P.FIRE, r0: T * .1, r1: T * .36, l0: .3, l1: 1 }); parts.emit(f.x0 * T, f.y0 * T, 16, { v0: 10, v1: 60, c: L.smoke, add: false, r0: T * .3, r1: T * .6, grow: T * .6, drag: 1.5, l0: .8, l1: 1.8 }); }
        P.light(c, '#ffb13a', f.x0 * T, f.y0 * T, T * (1 + p * 2), T * (1 + p * 2), 1 - p);
      } else if (f.k === 'dead' || f.k === 'deadf') {
        if (first) parts.emit(f.x0 * T, f.y0 * T - T * .2, 12, { v0: 15, v1: 70, g: -20, c: f.k === 'dead' ? ['#ff6a3a', '#b92a1c', '#7a1a12'] : ['#9fd0ff', '#3b82f6', '#ffffff'], r0: T * .07, r1: T * .16, l0: .3, l1: .8 });
      }
    }
    parts.draw(c, dt);
    ambient(c, T, CW, CH, dt, now, L);
    for (let i = 0; i < S.NT; i++) if (g.towers[i]) {
      const t = g.towers[i], { x, y: top, w, h } = towerAt(t, T);
      badge(c, x + w * .36, top - h * .72, t.lvl || 1, T, L);
      if (t.hp < t.max) bar(c, x, top + T * .08, T * (t.big ? 1.3 : .85), t.hp / t.max, t.hp / t.max > .5 ? '#4ade80' : t.hp / t.max > .25 ? '#facc15' : '#f87171');
    }
    for (let i = 0; i < g.bld.length; i++) if (g.bld[i]) { const p = S.bldPos(g, i), [w, h] = fit(g.bld[i].type, T * bw, T * bh); badge(c, p.x * T + w * .4, (p.y + .72) * T - h * .82, g.bld[i].lvl || 1, T, L); }
    if (sel === 'gate') { c.strokeStyle = `rgb(${L.ring})`; c.lineWidth = 2.5; const gx = S.GATE.x * T, gy = (S.GATE.y + S.WT) * T; c.strokeRect(gx - T * 1.2, gy - T * 1.9, T * 2.4, T * 1.95); }
    // tint and vignette (prepared with the board)
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(ovl, 0, 0); c.restore();
  }

  // ambient life: falling cherry petals, motes in the evening sun, rising cyan sparks
  function ambient(c, T, CW, CH, dt, now, L) {
    const want = L.amb === 'petals' ? 34 : L.amb === 'motes2' ? 40 : 26;
    while (amb.length < want) amb.push({ x: Math.random() * CW, y: Math.random() * CH, p: Math.random() * 6.28, s: .6 + Math.random() * .8, t: Math.random() * 10 });
    c.save();
    for (const a of amb) {
      a.t += dt; a.p += dt * a.s * 2;
      if (L.amb === 'petals') {
        a.x += (T * .55 + Math.sin(a.p) * T * .3) * dt * a.s; a.y += T * .35 * dt * a.s;
        if (a.x > CW + 10 || a.y > CH + 10) { a.x = Math.random() * CW - CW * .3; a.y = -10; }
        c.globalAlpha = .85; c.fillStyle = a.s > 1 ? '#ffc4d6' : '#f7a8c0';
        c.beginPath(); c.ellipse(a.x, a.y, T * .07, T * .035 * Math.abs(Math.cos(a.p)) + .6, a.p * .7, 0, 7); c.fill();
      } else if (L.amb === 'motes2') {
        a.y -= T * .25 * dt * a.s; a.x += Math.sin(a.p * .5) * T * .1 * dt;
        if (a.y < -10) { a.y = CH + 10; a.x = Math.random() * CW; }
        c.globalAlpha = 1; P.light(c, a.s > 1.1 ? '#ff4a6a' : '#5ff3ff', a.x, a.y, T * .07, T * .07, .35 + .3 * Math.sin(a.p * 2));
      } else {
        a.x += Math.sin(a.p * .4) * T * .12 * dt; a.y += Math.cos(a.p * .3) * T * .08 * dt;
        if (a.x < 0 || a.x > CW || a.y < 0 || a.y > CH) { a.x = Math.random() * CW; a.y = Math.random() * CH; }
        const ff = a.x < CW * .5 && a.y < CH * .55;   // fireflies over the wood, sun motes elsewhere
        c.globalAlpha = 1; P.light(c, ff ? '#e8ff7a' : '#fff0c0', a.x, a.y, T * .06, T * .06, ff ? .25 + .35 * Math.max(0, Math.sin(a.p * 2)) : .18);
      }
    }
    c.restore();
  }
  root.Painted = { kit, LOOKS, NAMES, SCENERY, has, load, ready, loaded: loadedAll, reset, draw };
})(window);
