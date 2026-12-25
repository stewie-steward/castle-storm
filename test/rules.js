// Rule checks, run with: node test/rules.js
const Sim = require('../sim.js');
const assert = require('assert');
let n = 0;
const FROZEN = { hash: -112272167, code: 'SC7.c29nt.Old.bdo.hard.0:bco_3c:uc_u0:b4B_1e0:u4_24o:u4_35c:b5A_3m0:u5_460:u5_4jc:bda_4tc:ud_56o:ud_5nc:b0F_5u0:u0_67c:u0_6rc:bda_6uo:ud_6y0:g_74o:ud_7i0:b2T_7s0:u2_85c:g_8c0:u2_8io:g_8zc:g_92o:bco_960:g_9co:g_9jc:g_9tc:uc_a6o:g_aa0:bda_ago:ud_anc:g_axc:g' };
function t(name, fn) { fn(); n++; console.log('ok  ' + name); }
const mk = o => Sim.newGame(Object.assign({ seed: 7, noSpawn: true }, o));
const run = (g, sec) => { for (let i = 0; i < sec * 60 && !g.over; i++) Sim.tick(g); };
const addEnemy = (g, type, x, y) => { const T = Sim.ENEMY[type]; const e = { id: g.nextId++, type, x, y, px: x, py: y, r: T.r, hp: T.hp, max: T.hp, cd: 0, tgt: null, rt: 0, lane: 0 }; g.en.push(e); return e; };
const build = (g, s, k) => { g.gold = 9999; const e = Sim.act(g, { a: 'b', s, k }); assert.equal(e, null, 'build ' + k + '@' + s); };

t('build costs gold, sells for half, slot can only be used once', () => {
  const g = mk(); const g0 = g.gold;
  assert.equal(Sim.act(g, { a: 'b', s: 0, k: 'B' }), null); assert.equal(g.gold, g0 - 90);
  assert.equal(Sim.act(g, { a: 'b', s: 0, k: 'A' }), 'taken');
  assert.equal(Sim.act(g, { a: 's', s: 0 }), null); assert.equal(g.gold, g0 - 45); assert.equal(g.bld[0], null);
  g.gold = 10; assert.equal(Sim.act(g, { a: 'b', s: 6, k: 'a' }), 'gold');
  assert.equal(Sim.act(g, { a: 'b', s: 99, k: 'x' }), 'slot');
});
t('6 building slots, 8 small and 4 big tower slots', () => { assert.equal(Sim.NB, 6); assert.equal(Sim.NS, 8); assert.equal(Sim.NT, 12); assert.equal(Sim.TSLOTS.length, 12); });
t('small slots take archer towers or oil only, big slots crossbow or catapult only', () => {
  const g = mk(); g.gold = 9999;
  assert.equal(Sim.act(g, { a: 'b', s: 6, k: 'x' }), 'type'); assert.equal(Sim.act(g, { a: 'b', s: 6, k: 'c' }), 'type');
  assert.equal(Sim.act(g, { a: 'b', s: 6, k: 'o' }), null); assert.equal(Sim.act(g, { a: 'b', s: 7, k: 'a' }), null);
  assert.equal(Sim.act(g, { a: 'b', s: 14, k: 'a' }), 'type'); assert.equal(Sim.act(g, { a: 'b', s: 14, k: 'o' }), 'type');
  assert.equal(Sim.act(g, { a: 'b', s: 14, k: 'x' }), null); assert.equal(Sim.act(g, { a: 'b', s: 17, k: 'c' }), null);
  assert(g.towers[8].big && g.towers[11].big && !g.towers[2]);
  g.gold = 100; assert.equal(Sim.act(g, { a: 'b', s: 15, k: 'x' }), 'gold');
});
t('farms bring more gold', () => {
  const g = mk(); const i0 = Sim.income(g); build(g, 2, 'F'); assert(Sim.income(g) > i0 + 1.1);
  const a = mk(); run(a, 10); const b = mk(); build(b, 2, 'F'); b.gold = a.gold; run(b, 10); assert(b.gold > a.gold + 11);
});
t('closed gate stops enemies, they break it, then reach the king', () => {
  const g = mk(); const e = addEnemy(g, 'grunt', 6, 15.5);
  run(g, 4); assert(e.y > 13.4, 'still outside the wall'); assert(g.gate.hp < Sim.GATE_HP, 'attacks the gate');
  assert.equal(g.king.hp, Sim.KING_HP);
  for (let i = 0; i < 10; i++) addEnemy(g, 'brute', 6 + (i - 5) * 0.2, 15.5 + i * .3);
  run(g, 120); assert(g.gate.hp === 0 && g.king.hp < Sim.KING_HP, 'gate broken and king attacked');
});
t('walls block: an enemy from the north walks around the castle to the gate', () => {
  const g = mk(); g.gate.hp = 1e9; g.gate.max = 1e9; const e = addEnemy(g, 'grunt', 6, 1);
  run(g, 40);
  assert(e.y > 13.4 && e.y < 15.5, 'at the gate, y=' + e.y);
  assert(!Sim.inCastle(e.x, e.y));
});
t('enemy from the west side also finds the way', () => {
  const g = mk(); g.gate.hp = 1e9; g.gate.max = 1e9; const e = addEnemy(g, 'runner', -0.5, 8);
  run(g, 25); assert(e.y > 13.3, 'y=' + e.y);
});
t('wood slows enemies', () => {
  assert(Sim.inWood(1, 5)); assert(!Sim.inWood(10, 15));
  const a = mk(), b = mk(); const e1 = addEnemy(a, 'grunt', 1, 7), e2 = addEnemy(b, 'grunt', 10.8, 7);
  run(a, 1); run(b, 1);
  const d1 = Math.abs(e1.y - 7) + Math.abs(e1.x - 1), d2 = Math.abs(e2.y - 7) + Math.abs(e2.x - 10.8);
  assert(d1 < d2 * 0.8, d1 + ' vs ' + d2);
});
t('tower shoots inside range only, crossbow reaches further', () => {
  const g = mk(); build(g, 12, 'a'); const tw = g.towers[6];
  const near = addEnemy(g, 'brute', tw.x, tw.y + 4), far = addEnemy(g, 'brute', tw.x, tw.y + 5.5);
  near.rt = far.rt = 1e9; near.tgt = far.tgt = { x: near.x, y: near.y, r: 0, hp: 1, dead: false }; // hold them still
  run(g, 1); assert(near.hp < near.max); assert.equal(far.hp, far.max);
  const h = mk(); build(h, 16, 'x'); const f2 = addEnemy(h, 'brute', h.towers[10].x + 3, h.towers[10].y + 5.5); f2.tgt = { x: f2.x, y: f2.y, r: 0, hp: 1 }; f2.rt = 1e9; run(h, 3); assert(f2.hp < f2.max, 'crossbow range 6.5');
});
t('armory: all towers get +20% damage and HP, upgrades add 10% more, soldiers are not affected', () => {
  const g = mk(); build(g, 12, 'a'); const tw = g.towers[6], hp0 = tw.max; assert.equal(Sim.towMul(g), 1);
  build(g, 0, 'R'); assert(Math.abs(Sim.towMul(g) - 1.2) < 1e-9); run(g, 0.02);
  assert(Math.abs(tw.max - hp0 * 1.2) < 1e-6 && Math.abs(tw.hp - hp0 * 1.2) < 1e-6, 'tower already standing gets stronger: ' + tw.max);
  assert.equal(Sim.soldMul(g), 1);
  const e = addEnemy(g, 'brute', tw.x, tw.y + 3); e.tgt = { x: e.x, y: e.y, r: 0, hp: 1 }; e.rt = 1e9; run(g, 0.05);
  assert(Math.abs((e.max - e.hp) - 8 * 1.2) < 1e-9, 'damage ' + (e.max - e.hp));
  assert.equal(Sim.act(g, { a: 'u', s: 0 }), null); assert(Math.abs(Sim.towMul(g) - 1.3) < 1e-9);
  Sim.act(g, { a: 's', s: 0 }); run(g, 0.02); assert(Math.abs(tw.max - hp0) < 1e-6, 'selling the armory takes the bonus away again');
});
t('tavern: footmen and archers get +20% damage and HP (also those already alive), no faster training', () => {
  const a = mk(), b = mk(); build(a, 0, 'B'); build(b, 0, 'B'); run(a, 6.2); run(b, 6.2);
  assert.equal(a.fr.length, 1); const f = a.fr[0], hp0 = f.max; assert.equal(Sim.soldMul(a), 1);
  build(a, 1, 'T'); run(a, 0.02); assert(Math.abs(Sim.soldMul(a) - 1.2) < 1e-9); assert(Math.abs(f.max - hp0 * 1.2) < 1e-6 && Math.abs(f.hp - hp0 * 1.2) < 1e-6);
  Sim.act(a, { a: 'u', s: 1 }); run(a, 0.02); assert(Math.abs(f.max - hp0 * 1.3) < 1e-6);
  const e = addEnemy(a, 'brute', f.x, f.y + 0.5); e.tgt = f; e.rt = 1e9; f.tgt = e; f.rt = 1e9; f.cd = 0; run(a, 0.05);
  assert(Math.abs((e.max - e.hp) - 8 * 1.3) < 1e-6, 'footman hits for 8 x 1.3: ' + (e.max - e.hp));
  Sim.act(a, { a: 's', s: 1 }); run(a, 0.02); assert(Math.abs(f.max - hp0) < 1e-6);
  const c = mk(); build(c, 0, 'B'); build(c, 1, 'T'); run(c, 5.9); assert.equal(c.fr.length, 0, 'training takes 6 s with or without a tavern');
});
t('farm does not speed up training either', () => {
  const a = mk(), b = mk(); build(a, 0, 'B'); build(b, 0, 'B'); build(b, 1, 'F'); run(a, 5.6); run(b, 5.6); assert.equal(b.fr.length, 0);
});
t('barracks trains up to 5 footmen, archery up to 4 archers, for free', () => {
  const g = mk(); build(g, 0, 'B'); build(g, 1, 'A'); run(g, 80);
  assert.equal(g.fr.filter(f => f.type === 'footman').length, 5); assert.equal(g.fr.filter(f => f.type === 'archer').length, 4);
  const g2 = mk(); build(g2, 0, 'B'); g2.gold = 0; const gold0 = g2.gold; run(g2, 14);
  assert(g2.fr.length >= 2, 'trains with no gold'); assert(g2.gold >= gold0, 'training never spends gold');
});
t('upgrades: cost more each level, max level 9, need gold', () => {
  const g = mk(); build(g, 0, 'B'); g.gold = 99999;
  const costs = []; for (let i = 0; i < 8; i++) { const g0 = g.gold; assert.equal(Sim.act(g, { a: 'u', s: 0 }), null); costs.push(g0 - g.gold); }
  for (let i = 1; i < 8; i++) assert(costs[i] > costs[i - 1], costs.join()); assert.deepEqual(costs, [55, 80, 115, 160, 215, 280, 360, 450]);
  assert.equal(g.bld[0].lvl, 9); assert.equal(Sim.MAXLVL, 9); assert.equal(Sim.act(g, { a: 'u', s: 0 }), 'max'); assert.equal(Sim.act(g, { a: 'u', s: 1 }), 'empty');
  assert.equal(Sim.DMG_TABLE.length, 9); assert(Math.abs(Sim.DMG_TABLE[8] - 2.6) < 1e-9);
  const h = mk(); build(h, 0, 'B'); h.gold = 10; assert.equal(Sim.act(h, { a: 'u', s: 0 }), 'gold'); assert.equal(h.bld[0].lvl, 1);
});
t('level 9: 13 footmen, 12 archers, tower x2.6 damage', () => {
  assert.equal(Sim.capOf('footman', 9), 13); assert.equal(Sim.capOf('archer', 9), 12);
  const g = mk(); build(g, 12, 'a'); for (let i = 0; i < 8; i++) assert.equal(Sim.act(g, { a: 'u', s: 12 }), null);
  const tw = g.towers[6]; assert.equal(tw.lvl, 9); assert(Math.abs(tw.max - 160 * 2.6) < 1e-6);
});
t('upgrade: barracks and archery get +1 unit per level', () => {
  const g = mk(); build(g, 0, 'B'); build(g, 1, 'A'); Sim.act(g, { a: 'u', s: 0 }); Sim.act(g, { a: 'u', s: 0 }); Sim.act(g, { a: 'u', s: 1 }); run(g, 120);
  assert.equal(g.fr.filter(f => f.type === 'footman').length, 7); assert.equal(g.fr.filter(f => f.type === 'archer').length, 5);
});
t('upgrade: towers do +20% damage per level and get more HP', () => {
  const g = mk(); build(g, 12, 'a'); const tw = g.towers[6], hp0 = tw.max;
  Sim.act(g, { a: 'u', s: 12 }); assert.equal(tw.lvl, 2); assert(tw.max > hp0 * 1.19 && tw.hp > hp0 * 1.19);
  const e = addEnemy(g, 'brute', tw.x, tw.y + 3); e.tgt = { x: e.x, y: e.y, r: 0, hp: 1 }; e.rt = 1e9; run(g, 0.05);
  assert(Math.abs((e.max - e.hp) - 8 * 1.2) < 1e-9, 'damage ' + (e.max - e.hp));
});
t('upgrade: farm gold, hut healing', () => {
  const g = mk(); build(g, 0, 'F'); const i1 = Sim.income(g); Sim.act(g, { a: 'u', s: 0 }); assert(Math.abs(Sim.income(g) - i1 - 0.5) < 1e-9);
  build(g, 1, 'H'); assert.equal(Sim.healMul(g.bld[1]), 1); Sim.act(g, { a: 'u', s: 1 }); assert.equal(Sim.healMul(g.bld[1]), 1.25);
});
t('selling returns half of everything invested, upgrades included', () => {
  const g = mk(); build(g, 0, 'B'); Sim.act(g, { a: 'u', s: 0 }); const g0 = g.gold; Sim.act(g, { a: 's', s: 0 });
  assert.equal(g.gold - g0, Math.floor((90 + 55) / 2)); assert.equal(g.bld[0], null);
});
t('selling a barracks removes its soldiers (no sell-and-rebuild for free units)', () => {
  const g = mk(); build(g, 0, 'B'); build(g, 1, 'A'); run(g, 80); assert.equal(g.fr.length, 9);
  Sim.act(g, { a: 's', s: 0 }); Sim.act(g, { a: 's', s: 1 }); assert.equal(g.fr.length, 0);
  build(g, 0, 'B'); build(g, 1, 'A'); run(g, 80); assert.equal(g.fr.filter(f => f.type === 'footman').length, 5); assert.equal(g.fr.filter(f => f.type === 'archer').length, 4);
});
t('catapult: boulders hit a whole group', () => {
  const g = mk(); build(g, 14, 'c'); const tw = g.towers[8]; const es = [];
  for (let i = 0; i < 4; i++) { const e = addEnemy(g, 'brute', tw.x + 5 + (i % 2) * 0.5, tw.y + 3 + (i >> 1) * 0.5); e.tgt = { x: e.x, y: e.y, r: 0, hp: 1 }; e.rt = 1e9; es.push(e); }
  run(g, 0.1); assert(es.every(e => e.hp < e.max), 'all four hit by one boulder');
  const far = addEnemy(g, 'brute', tw.x + 5, tw.y + 3 + 4); assert.equal(far.hp, far.max);
});
t('footmen leave through the gate and fight outside', () => {
  const g = mk(); build(g, 4, 'B'); g.gold = 9999; run(g, 14);
  const f = g.fr[0]; assert(f && f.y > 13.4, 'footman outside at y=' + (f && f.y));
});
t('footmen kill a grunt', () => {
  const g = mk(); build(g, 4, 'B'); g.gold = 9999; run(g, 14); const e = addEnemy(g, 'grunt', 6, 16.3); run(g, 6); assert(g.en.length === 0 && g.kills === 1);
});
t('healing hut repairs the gate, king and towers', () => {
  const g = mk(); build(g, 4, 'H'); g.gate.hp = 500; g.king.hp = 100; run(g, 10);
  assert(g.gate.hp > 590); assert(g.king.hp > 140);
});
t('healing hut has no radius: it heals everything everywhere', () => {
  const g = mk(); build(g, 0, 'H'); build(g, 14, 'x'); build(g, 11, 'a'); build(g, 5, 'B'); run(g, 14);
  const tw = g.towers[8], sm = g.towers[5], f = g.fr[0];
  assert(Sim.NB === 6 && !Sim.HEAL.range, 'no range constant');
  tw.hp = tw.max - 40; sm.hp = sm.max - 40; f.hp = f.max - 40; run(g, 6);
  assert(tw.hp > tw.max - 40 + 20 && sm.hp > sm.max - 40 + 20 && f.hp > f.max - 40 + 25, 'far tower, wall tower and a soldier outside the gate all healed');
  const h = mk(); build(h, 0, 'H'); build(h, 14, 'x'); build(h, 1, 'H'); const t2 = h.towers[8]; t2.hp = 10; run(h, 3); const one = mk(); build(one, 0, 'H'); build(one, 14, 'x'); one.towers[8].hp = 10; run(one, 3);
  assert(t2.hp > one.towers[8].hp + 5, 'two huts heal more');
});
t('rules 7: gate repair and rebuild cost gold', () => {
  const g = mk({ rules: 7 }); g.gold = 1000; assert.equal(Sim.act(g, { a: 'g' }), 'full');
  g.gate.hp = 100; assert.equal(Sim.act(g, { a: 'g' }), null); assert.equal(g.gate.hp, 400); assert.equal(g.gold, 960);
  g.gate.hp = 0; assert.equal(Sim.act(g, { a: 'g' }), null); assert.equal(g.gate.hp, 400); assert.equal(g.gold, 810);
});
t('enemy archers hurt towers, a destroyed tower frees its slot', () => {
  const g = mk(); build(g, 12, 'a'); const tw = g.towers[6]; tw.hp = 5;
  const e = addEnemy(g, 'bow', tw.x, tw.y + 3.5); run(g, 3); assert.equal(g.towers[6], null);
});
t('the king falls: game over, no more actions', () => {
  const g = mk(); g.gate.hp = 0; g.king.hp = 6; addEnemy(g, 'brute', 6, 9.6); run(g, 5);
  assert(g.over); assert.equal(Sim.act(g, { a: 'b', s: 0, k: 'B' }), 'over');
});
t('swarms spawn without a break and grow over time; unlocks by time', () => {
  const g = Sim.newGame({ seed: 3 }); run(g, 30); const early = g.en.length + g.kills; assert(early > 5);
  const types = new Set(); const h = Sim.newGame({ seed: 3 }); for (let i = 0; i < 60 * 60 * 5 && !h.over; i++) { Sim.tick(h); if (i % 30 === 0) h.king.hp = h.king.max; h.en.forEach(e => types.add(e.type)); }
  for (const k of Sim.EORDER) assert(types.has(k), 'saw ' + k);
  const early2 = Sim.newGame({ seed: 3 }); run(early2, 40); assert(early2.en.every(e => e.type === 'grunt'), 'only grunts before 45 s');
});
t('difficulty scales the swarm', () => {
  const a = Sim.newGame({ seed: 4, difficulty: 'easy' }), b = Sim.newGame({ seed: 4, difficulty: 'hard' }); a.gate.hp = b.gate.hp = 1e9; a.king.hp = b.king.hp = 1e9;
  run(a, 60); run(b, 60); assert(b.en.length > a.en.length);
});
t('replay code reproduces the game exactly', () => {
  const g = Sim.newGame({ seed: 12345, difficulty: 'easy' });
  const plan = [[2, 'b', 12, 'a'], [3, 'b', 13, 'a'], [100, 'b', 4, 'B'], [101, 'b', 5, 'A'], [1500, 'b', 15, 'x'], [1600, 'u', 4], [1700, 'u', 12], [2400, 's', 12], [2401, 'b', 12, 'a'], [3000, 'g'], [3600, 'b', 9, 'a'], [3900, 'b', 11, 'a'], [4300, 'u', 5], [4800, 'b', 2, 'F'], [5200, 'u', 15], [5600, 'b', 3, 'R'], [5700, 'b', 6, 'o'], [5800, 'b', 7, 'o'], [5900, 'b', 1, 'T'], [6000, 'g']];
  let i = 0;
  while (!g.over && g.tick < 60 * 600) { while (i < plan.length && plan[i][0] <= g.tick) { const p = plan[i++]; Sim.act(g, p[1] === 'g' ? { a: 'g' } : p[1] === 's' ? { a: 's', s: p[2] } : p[1] === 'u' ? { a: 'u', s: p[2] } : { a: 'b', s: p[2], k: p[3] }); } Sim.tick(g); }
  const code = Sim.encodeReplay(g, 'Test Name!'); assert(/^SC8\.[0-9a-z]+\.TestName\./.test(code), code);
  const r = Sim.newReplay(Sim.decodeReplay(code)); while (Sim.replayTick(r));
  assert(g.bossN >= 1 && g.tick > 60 * 120, 'the replayed game reaches the first siege tower (tick ' + g.tick + ')');
  assert.equal(Sim.hash(r.g), Sim.hash(g)); assert.equal(r.g.tick, g.tick); assert.equal(Sim.score(r.g), Sim.score(g));
});
t('bad replay codes are rejected', () => {
  for (const c of ['', 'x', 'SC8.a.b.c.d', 'SC8.zz.Name.10.nightmare.', 'SC8.1.Na.me.10.normal.', 'SC8.1.Name.10.normal.zz', 'CS2.1.Name.10.normal.', 'SC2.1.Name.10.normal.', 'SC6.1.Name.10.normal.', 'SC8.1.Name.10.normal.0:r1', 'SC8.1.Name.10.normal.0:s', 'SC1.1.Name.10.normal.']) assert.equal(Sim.decodeReplay(c), null, c);
  assert(Sim.decodeReplay('SC8.1.Name.10.normal.0:b0B_a:g_b:u2_c:rm'));
});
t('replay load says why: other games, version, cut off, messy paste', () => {
  const OWN = 'SC8.1.Ann.0.normal.', A = 'SC8.1.Ann.0.normal.', B = 'CS7.1.Ann.0.normal.normal.', C = 'CS1.1.2n.Cy.0.l.normal.';
  const why = c => Sim.decodeReplayWhy(c);
  for (const [c, name] of [[A, 'Castle Storm'], [B, 'Conquering Settlers'], [C, 'Col Strat'], ['ST2.1.2n.Cy.0.l.normal.', 'Col Strat']]) {
    const r = why(c); if (c === OWN) { assert(r.rp, 'own code readable'); continue; }
    assert(r.err && r.err.includes(name) && /^https:/.test(r.href), name + ' code is named: ' + r.err);
  }
  const own = Sim.encodeReplay(mk(), 'Ann');
  assert(why('  Code: "' + own.slice(0, 15) + '\n' + own.slice(15) + '".  ').rp, 'quotes, line breaks, a leading word and a full stop are ignored');
  assert(/other rules/.test(why(OWN.replace(/^(CS|SC)\d+/, m => m[0] + m[1] + '99')).err), 'another version says so');
  assert(why('').err && why('hello').err, 'nonsense gives a message');
  assert(/characters pasted/.test(why('hello').err), 'says how much was pasted');
});
t('score = 10 per second + 5 per kill + 100 per siege tower', () => {
  const g = mk(); run(g, 12); g.kills = 3; assert.equal(Sim.score(g), 120 + 15); g.bossKills = 2; assert.equal(Sim.score(g), 120 + 15 + 200);
});
t('the level multiplies the points: hard pays more than normal, easy less; replays and saved games keep their rules', () => {
  const at = d => { const g = mk({ difficulty: d }); g.tick = 60 * 60; g.kills = 7; g.bossKills = 1; return Sim.score(g); };
  assert.equal(at('normal'), 735); assert.equal(at('hard'), Math.floor(735 * Sim.SCORE.level.hard)); assert(at('hard') > at('normal') && at('normal') > at('easy'));
  assert.equal(Sim.CODE, 'SC8'); assert.equal(Sim.VERSION, 'rules 8');
});
// ---- rules 8: repairs, powder, rewards ----
t('a repair gives a little at once and the rest over time, one at a time; each makes the next dearer, and the price falls back', () => {
  const R = Sim.REPAIR, g = mk(); g.gold = 1000; assert.equal(Sim.act(g, { a: 'g' }), 'full');
  g.gate.hp = 100; assert.equal(Sim.act(g, { a: 'g' }), null); assert.equal(g.gate.hp, 100 + R.now); assert.equal(g.gold, 1000 - R.cost);
  assert.equal(Sim.act(g, { a: 'g' }), 'busy'); assert.equal(g.gold, 1000 - R.cost, 'a second tap costs nothing');
  run(g, R.secs / 2); assert(Math.abs(g.gate.hp - 100 - R.now - R.hp / 2) < 1); run(g, R.secs / 2 + .1); assert(Math.abs(g.gate.hp - 100 - R.now - R.hp) < 1e-6); assert(!Sim.mending(g));
  assert.equal(Sim.gateCost(g), R.cost + R.step); run(g, R.calm); assert.equal(Sim.gateCost(g), R.cost);
  g.gate.hp = 0; assert.equal(Sim.gateCost(g), R.rebuild); assert.equal(Sim.act(g, { a: 'g' }), null); assert.equal(g.gate.hp, 400); assert.equal(Sim.gateCost(g), R.cost + R.step);
  Sim.act(g, { a: 'g' }); g.gate.hp = 0; Sim.tick(g); assert.equal(g.mend, 0, 'a broken gate stops the masons');
});
t('a powder carrier cut down among footmen blows up there, one shot far away does not', () => {
  const P = Sim.POWDER, g = mk(); build(g, 4, 'B'); run(g, 40); const f = g.fr.slice(); assert.equal(f.length, 5);
  const boom = (x, y) => { for (const q of g.fr) q.hp = q.max; const e = addEnemy(g, 'carrier', x, y); e.hp = 0; e.dead = true; Sim.tick(g); return g.fr.filter(q => q.hp < q.max).length; };
  assert(boom(f[0].x, f[0].y) >= 1); assert(Math.abs(Math.min(...g.fr.map(q => q.hp)) - (f[0].max - P.dmg)) < 1e-6); assert.equal(boom(1, 17.5), 0);
});
t('iron bands, swift masons, village tax: they do what they say, and rules 7 never offers them', () => {
  const take = (k, n) => { const h = mk(); for (let i = 0; i < (n || 1); i++) { const l = [k]; l.n = 1; h.offers.push(l); assert.equal(Sim.act(h, { a: 'r', k: Sim.REWARD[k].code }), null); } return h; };
  const a = take('iron'); addEnemy(a, 'carrier', 6, 14.5); run(a, 2); assert(Math.abs(Sim.GATE_HP - a.gate.hp - Sim.ENEMY.carrier.dmg * (1 - Sim.REWARD.iron.mul)) < 1e-6);
  assert(Math.abs(Sim.mendSecs(take('swift', 2)) - Sim.REPAIR.secs * (1 - Sim.REWARD.swift.mul) ** 2) < 1e-9); assert.equal(Sim.income(take('tax')), Sim.income(mk()) + 1);
  const old = mk({ rules: 7 }); assert.deepEqual(Sim.rewards(old), Sim.RORDER); const l = ['iron']; l.n = 1; old.offers.push(l); assert.equal(Sim.act(old, { a: 'r', k: 'i' }), 'type');
  const codes = Object.values(Sim.REWARD).map(q => q.code); assert.equal(new Set(codes).size, codes.length);
});
t('a game of rules 7 goes on by rules 7: saved, loaded and as a code', () => {
  const g = mk({ rules: 7, noSpawn: false }); g.gold = 500; run(g, 30); g.gate.hp = 500; const o = JSON.parse(Sim.save(g)); o.v = 'rules 7'; delete o.g.rules; delete o.g.mend; delete o.g.worn; delete o.g.wornT; o.g.perk = { tow: 0, sold: 0 };
  const h = Sim.load(JSON.stringify(o)); assert.equal(h.rules, 7); run(g, 60); run(h, 60); assert.equal(Sim.hash(h), Sim.hash(g));
  const code = Sim.encodeReplay(h, 'A'); assert(/^SC7\./.test(code)); assert.equal(Sim.newReplay(Sim.decodeReplay(code)).g.rules, 7); assert(Sim.plays(code) && Sim.plays('SC8.x') && !Sim.plays('SC6.x'));
  // a run played with rules 7 before rules 8 came, frozen: end state must never change
  const r = Sim.newReplay(Sim.decodeReplay(FROZEN.code)); while (Sim.replayTick(r)); assert.equal(Sim.hash(r.g), FROZEN.hash);
});
// ---- raids, powder carriers, climbers, rewards ----
t('raids: halfway between the bosses, announced ahead, never the same plan twice in a row', () => {
  for (const seed of [5, 6, 7]) {
    const g = Sim.newGame({ seed }), at = [], kinds = []; let warned = 0;
    for (let i = 0; i < 60 * 800; i++) {
      g.king.hp = g.king.max; g.gate.hp = g.gate.max; if (i % 600 === 0) g.en = g.en.filter(e => e.boss);
      const n = g.raidN; if (g.raid && !warned) warned = Sim.secs(g); Sim.tick(g);
      if (g.raidN > n) { at.push(Math.round(Sim.secs(g))); kinds.push(g.raidLast); assert(Sim.secs(g) - warned >= Sim.RAID.warn - 1.1, 'warning time'); warned = 0; }
    }
    assert.deepEqual(at, [195, 345, 495, 645, 795]); for (let i = 1; i < kinds.length; i++) assert.notEqual(kinds[i], kinds[i - 1]);
  }
});
t('a powder carrier blows up at the gate and hurts footmen there; shot in time it pays', () => {
  const g = mk(); const e = addEnemy(g, 'carrier', 6, 16); run(g, 4); assert(!g.en.includes(e)); assert.equal(g.gate.hp, g.gate.max - Sim.ENEMY.carrier.dmg); assert.equal(g.kills, 0, 'no pay when it gets through');
  const h = mk(); build(h, 12, 'a'); build(h, 13, 'a'); const w = addEnemy(h, 'carrier', 6, 17.5); w.hp = 10; run(h, 3); assert.equal(h.kills, 1); assert.equal(h.gate.hp, h.gate.max);
});
t('climbers go over a side wall while the gate is closed, and can be shot on the rope', () => {
  const plan = side => { const g = mk(); g.noSpawn = true; g.raid = { kind: 'climb', side, q: .5 }; g.noSpawn = false; g.budget = -1e9; g.tick = Sim.RAID.first * 60 - 1; while (g.raid) { g.tick -= g.tick % 60 === 59 ? 0 : 0; Sim.tick(g); } g.noSpawn = true; return g; };
  for (const side of ['w', 'e', 'n']) {
    const g = plan(side); assert(g.en.some(e => e.type === 'climber')); let rope = false, inside = false;
    for (let i = 0; i < 60 * 25 && !inside; i++) { Sim.tick(g); for (const e of g.en) if (e.type === 'climber') { if (e.climb && e.climb.t > 1) rope = true; if (Sim.inCastle(e.x, e.y)) { assert(!e.climb); inside = true; } } }
    assert(rope && inside, side + ': on the rope, then inside'); assert(g.gate.hp > 0);
  }
});
t('a beaten boss gives a choice of three different rewards, exactly one is taken', () => {
  const g = mk(); assert.equal(Sim.act(g, { a: 'r', k: 'c' }), 'none');
  const beat = () => { const b = Sim.spawnBoss(g, 'w', 'siege'); b.hp = 1; b.x = 2; b.y = 7; build(g, 14, 'x'); run(g, 4); };
  beat(); assert.equal(g.bossKills, 1); assert.equal(g.offers.length, 1); const o = g.offers[0]; assert.equal(new Set(o).size, 3);
  const not = Sim.rewards(g).find(k => !o.includes(k)); assert.equal(Sim.act(g, { a: 'r', k: Sim.REWARD[not].code }), 'type');
  assert.equal(Sim.act(g, { a: 'r', k: Sim.REWARD[o[0]].code }), null); assert.equal(g.offers.length, 0); assert.equal(Sim.act(g, { a: 'r', k: Sim.REWARD[o[1]].code }), 'none');
  const take = k => { const h = mk(), l = [k]; l.n = 1; h.offers.push(l); h.gate.hp = 0; const gold = h.gold; build(h, 12, 'a'); assert.equal(Sim.act(h, { a: 'r', k: Sim.REWARD[k].code }), null); Sim.tick(h); return [h, gold]; };
  assert(take('masons')[0].gate.hp === Sim.GATE_HP + 100); assert.equal(take('guard')[0].fr.length, 4); assert(Math.abs(take('steel')[0].towers[6].max - Sim.TOWER.arch.hp * 1.06) < 1e-6); assert(Math.abs(Sim.soldMul(take('drill')[0]) - 1.08) < 1e-9);
});
t('the flank of a run comes from the seed', () => {
  const n = {}; for (let s = 1; s <= 300; s++) { const f = Sim.newGame({ seed: s }).flank; n[f] = (n[f] || 0) + 1; } for (const k of 'wen') assert(n[k] > 60, k + ' ' + n[k]);
});
t('save and load: the loaded game goes on exactly like the saved one, at any moment', () => {
  const plan = [[12, 'a'], [13, 'a'], [0, 'F'], [4, 'B'], [16, 'x'], [5, 'A'], [17, 'c'], [3, 'H']];
  const play = (g, to) => { while (g.tick < to && !g.over) { if (g.tick % 60 === 0) { if (g.offers.length) Sim.act(g, { a: 'r', k: Sim.REWARD[g.offers[0][0]].code }); if (g.gate.hp < 500) Sim.act(g, { a: 'g' }); const w = plan.find(([s]) => !Sim.itemAt(g, s)); if (w) Sim.act(g, { a: 'b', s: w[0], k: w[1] }); } Sim.tick(g); } return g; };
  for (const at of [1, 3333, 7801, 11777, 15000]) { const g = play(Sim.newGame({ seed: 77 }), at), h = Sim.load(Sim.save(g)); assert.equal(Sim.hash(h), Sim.hash(g)); play(g, at + 1500); play(h, at + 1500); assert.equal(Sim.save(h), Sim.save(g)); }
  for (const bad of [null, '', 'x', '{}', '{"v":"rules 6","g":{"tick":5}}', JSON.stringify({ v: Sim.VERSION })]) assert.equal(Sim.load(bad), null);
});
// ---- siege tower ----
t('a siege tower arrives at 2:00 and then every 2:30', () => {
  const g = Sim.newGame({ seed: 5 }); g.king.hp = g.king.max = 1e9; g.gate.hp = g.gate.max = 1e9;
  assert.equal(Math.round(Sim.nextBoss(g)), 120);
  const seen = []; for (let i = 0; i < 60 * 300; i++) { Sim.tick(g); if (g.bossN > seen.length) seen.push(Math.round(Sim.secs(g))); }
  assert.deepEqual(seen, [120, 270]);
});
t('the siege tower rolls to a wall, docks and sends only a few raiders inside', () => {
  for (const side of ['n', 'w', 'e']) {
    const g = mk(); g.king.hp = g.king.max = 1e9; const b = Sim.spawnBoss(g, side, 'siege'); run(g, 45);
    assert(b.docked, side + ' docked'); assert(b.boarded >= 3 && b.boarded <= 7 && b.boarded === b.boardMax, side + ' boarded ' + b.boarded);
    assert(g.kills + g.en.filter(e => e.type === 'raider').length === b.boarded, 'every boarder is a raider inside or was killed there');
    assert(!Sim.inCastle(b.x, b.y), 'tower stays outside the wall');
  }
});
t('raiders inside the castle go for the king, not the gate', () => {
  const g = mk(); Sim.spawnBoss(g, 'w', 'siege'); run(g, 40);
  assert.equal(g.gate.hp, Sim.GATE_HP, 'gate untouched'); assert(g.king.hp < Sim.KING_HP || g.en.some(e => e.type === 'raider'), 'raiders go for the king');
});
t('everything shoots raiders inside the castle before nearer enemies outside', () => {
  const g = mk(); build(g, 13, 'a'); const tw = g.towers[7];
  const out = addEnemy(g, 'brute', tw.x, tw.y + 2.2), inn = addEnemy(g, 'raider', tw.x, tw.y - 3.5);
  inn.y = Math.min(inn.y, 12.5); inn.y = tw.y - 3; inn.x = 6.0; out.x = tw.x; out.y = tw.y + 1.5;
  assert(Sim.inCastle(inn.x, inn.y), 'raider inside'); assert(Math.abs(inn.x - tw.x) < 4.6);
  for (const e of [out, inn]) { e.rt = 1e9; e.tgt = { x: e.x, y: e.y, r: 0, hp: 1 }; }
  run(g, 0.05); assert(inn.hp < inn.max, 'raider shot'); assert.equal(out.hp, out.max, 'closer outside enemy ignored');
});
t('the king and footmen also prefer raiders inside', () => {
  const g = mk(); build(g, 4, 'B'); run(g, 14);
  const e = addEnemy(g, 'raider', 6.6, 9.3); e.rt = 1e9; e.tgt = { x: e.x, y: e.y, r: 0, hp: 1 }; run(g, 0.5); assert(e.hp < e.max, 'king hits the raider');
});
t('killing a siege tower pays a bounty and counts as a boss kill', () => {
  const g = mk(); const b = Sim.spawnBoss(g, 'n', 'siege'); const g0 = g.gold; b.hp = 1; b.dead = true; run(g, 0.1);
  assert.equal(g.bossKills, 1); assert(g.gold > g0 + 79); assert(!g.en.includes(b));
});

// ---- battering ram, second boss ----
t('the boss type is random, both kinds come, and the same seed gives the same sequence', () => {
  const kinds = seed => { const g = Sim.newGame({ seed, noSpawn: true }); const out = []; for (let i = 0; i < 6; i++) out.push(Sim.spawnBoss(g).type); return out.join(); };
  const all = new Set(); for (let sd = 1; sd <= 12; sd++) kinds(sd).split(',').forEach(k => all.add(k));
  assert(all.has('siege') && all.has('ram') && all.size === 2); assert.equal(kinds(5), kinds(5)); assert(new Set([1, 2, 3, 4, 5, 6, 7, 8].map(kinds)).size > 1);
  const g = Sim.newGame({ seed: 9, noSpawn: true }); const b = Sim.spawnBoss(g); assert.equal(g.lastBoss, b.type);
});
t('a ram rolls up to the gate, docks and batters only the gate', () => {
  const g = mk(); g.king.hp = g.king.max = 1e9; const b = Sim.spawnBoss(g, null, 'ram'); const hp0 = g.gate.hp;
  run(g, 60); assert(b.docked, 'docked'); assert(Math.abs(b.x - 6) < 0.1 && b.y > 13.9 && b.y < 14.2, 'head at the gate ' + b.x + ',' + b.y);
  assert(g.gate.hp < hp0 - 100 || g.gate.hp === 0, 'gate battered ' + g.gate.hp); assert.equal(g.king.hp, 1e9); assert(!Sim.inCastle(b.x, b.y));
});
t('a ram breaks the gate and then falls apart: no plug in the gap, no bounty, enemies reach the king', () => {
  const g = mk(); const b = Sim.spawnBoss(g, null, 'ram'); g.gold = 0; const gold0 = g.gold; const kills0 = g.bossKills;
  const grunt = addEnemy(g, 'grunt', 6, 17.5); grunt.lane = 0;
  run(g, 300 / 1); assert.equal(g.gate.hp, 0, 'gate down'); assert(!g.en.includes(b), 'ram gone'); assert.equal(g.bossKills, kills0, 'not a kill');
  assert(g.king.hp < Sim.KING_HP || g.over, 'the grunt got through the gap to the king');
});
t('towers and soldiers can kill a ram before it breaks the gate; the kill pays out', () => {
  const g = mk(); build(g, 14, 'x'); build(g, 15, 'x'); build(g, 16, 'c'); build(g, 17, 'c'); build(g, 12, 'a'); build(g, 13, 'a');
  const b = Sim.spawnBoss(g, null, 'ram'); b.hp = b.max = 300; const g0 = g.gold; run(g, 90);
  assert(!g.en.includes(b) && g.bossKills === 1, 'ram killed'); assert(g.gold >= g0 + 90); assert(g.gate.hp > 0);
});
t('storm and boss bookkeeping: a ram counts as a boss for score', () => {
  const g = mk(); const b = Sim.spawnBoss(g, null, 'ram'); b.hp = 1; b.dead = true; run(g, 0.1); assert.equal(g.bossKills, 1); assert.equal(Sim.score(g) - Math.floor(Sim.secs(g) * 10), 100 + 5);
});
// ---- oil cauldron ----
t('oil cauldron: short range, hits everything at the gate foot, boils groups', () => {
  const g = mk(); build(g, 12, 'o'); const tw = g.towers[6]; const T = Sim.TOWER.oil;
  assert(T.rng < Sim.TOWER.arch.rng * 0.7, 'low range'); assert(T.splash > 0);
  const a = addEnemy(g, 'brute', 6, 14.2), b = addEnemy(g, 'brute', 6.5, 14.4), far = addEnemy(g, 'brute', 6, 14.2 + 4);
  for (const e of [a, b, far]) { e.rt = 1e9; e.tgt = { x: e.x, y: e.y, r: 0, hp: 1 }; }
  run(g, 0.05); assert(a.hp < a.max && b.hp < b.max, 'both gate attackers hit by one pour'); assert.equal(far.hp, far.max, 'out of range');
  assert(Math.abs((a.max - a.hp) - 14) < 1e-9);
});
t('oil cauldron next to the gate really fires at enemies attacking the gate (range geometry)', () => {
  for (const slot of [12, 13]) {
    const g = mk(); build(g, slot, 'o'); const e = addEnemy(g, 'brute', 6, 15.5); e.hp = e.max = 5000; run(g, 12);
    assert(g.gate.hp < Sim.GATE_HP, 'brute attacks the gate'); assert(e.hp < e.max - 20, 'slot ' + slot + ' oil hit the gate attacker: ' + (e.max - e.hp));
  }
});
t('armory and upgrades make oil stronger, oil is sold for half', () => {
  const g = mk(); build(g, 12, 'o'); build(g, 0, 'R'); Sim.act(g, { a: 'u', s: 12 }); const e = addEnemy(g, 'brute', 6, 14.2); e.rt = 1e9; e.tgt = { x: e.x, y: e.y, r: 0, hp: 1 };
  run(g, 0.05); assert(Math.abs((e.max - e.hp) - 14 * 1.2 * 1.2) < 1e-9, 'damage ' + (e.max - e.hp));
  const g0 = g.gold; Sim.act(g, { a: 's', s: 12 }); assert.equal(g.gold - g0, Math.floor((80 + 50) / 2));
});
// ---- crowds ----
t('a siege tower still docks when a crowd stands on its dock spot (nobody can push a boss)', () => {
  for (const side of ['n', 'w', 'e']) {
    const g = mk(); g.king.hp = g.king.max = 1e9; g.gate.hp = g.gate.max = 1e9; const b = Sim.spawnBoss(g, side, 'siege');
    for (let i = 0; i < 50; i++) addEnemy(g, 'grunt', b.dock.x + (g.rng() - 0.5) * 1.6, b.dock.y + (g.rng() - 0.5) * 1.6);
    run(g, 40); assert(b.docked, side + ' docked despite 50 grunts');
  }
});
t('a ram plows through a crowd waiting at the gate', () => {
  const g = mk(); g.gate.hp = g.gate.max = 1e9; const b = Sim.spawnBoss(g, null, 'ram');
  for (let i = 0; i < 40; i++) addEnemy(g, 'grunt', 4.8 + g.rng() * 2.4, 14.1 + g.rng() * 3);
  run(g, 60); assert(b.docked, 'ram docked');
});
t('a brute shoves through grunts that are queueing at the gate; grunts take turns', () => {
  const g = mk(); g.gate.hp = g.gate.max = 1e9; const gr = [];
  for (let i = 0; i < 16; i++) { const e = addEnemy(g, 'grunt', 4.5 + g.rng() * 3, 15 + g.rng() * 1.5); gr.push(e); }
  run(g, 20); const br = addEnemy(g, 'brute', 6, 19); run(g, 25);
  const d = e => Math.sqrt((e.x - 6) * (e.x - 6) + (e.y - 13) * (e.y - 13));
  assert(br.eng || d(br) < 1.7, 'brute reached the gate, dist ' + d(br).toFixed(2));
  assert(gr.filter(e => e.eng).length >= 2, 'grunts still hit the gate too'); assert(gr.filter(e => e.wait).length >= 3, 'others wait their turn');
});
t('a crowd at the gate stands still: waiting and attacking enemies do not wander', () => {
  const g = mk(); g.gate.hp = g.gate.max = 1e9; const es = [];
  for (let i = 0; i < 40; i++) es.push(addEnemy(g, i % 9 === 0 ? 'brute' : 'grunt', 3 + g.rng() * 6, 16 + g.rng() * 2.5));
  run(g, 45); const p0 = es.map(e => [e.x, e.y]); run(g, 20);
  const moved = es.map((e, k) => Math.abs(e.x - p0[k][0]) + Math.abs(e.y - p0[k][1])); assert(Math.max(...moved) < 0.3, 'max move ' + Math.max(...moved).toFixed(2));
  assert(es.filter(e => e.eng).length >= 5 && es.filter(e => e.wait).length >= 10);
});
t('when the front of a queue dies the next enemies step up (no deadlock)', () => {
  const g = mk(); g.gate.hp = g.gate.max = 1e9; const es = [];
  for (let i = 0; i < 30; i++) es.push(addEnemy(g, 'grunt', 4.5 + g.rng() * 3, 15 + g.rng() * 3));
  run(g, 20); const front = es.filter(e => e.eng); assert(front.length >= 2); for (const e of front) { e.hp = 0; e.dead = true; } run(g, 6);
  assert(es.filter(e => !e.dead && e.eng).length >= 2, 'new attackers took the free spots');
});
t('melee enemies outside a closed gate do not chase soldiers behind the wall', () => {
  const g = mk(); build(g, 4, 'B'); while (!g.fr.length) Sim.tick(g); const f = g.fr[0]; assert(Sim.inCastle(f.x, f.y));   // a fresh footman, still inside
  const e = addEnemy(g, 'grunt', f.x - 0.4, 13.9); e.hp = e.max = 1e5; for (let i = 0; i < 20; i++) Sim.tick(g);
  assert(e.tgt && e.tgt.kind === 'gate', 'targets the gate, not the footman behind it');
});
// ---- round 4: wall archers, crossbow and catapult aim, off-screen enemy archers ----
const onWall = f => { const L = Sim.CASTLE, w = Sim.WT + 0.01; return (Math.abs(f.x - L.x0) < w || Math.abs(f.x - L.x1) < w) && f.y >= L.y0 - w && f.y <= L.y1 + w || (Math.abs(f.y - L.y0) < w || Math.abs(f.y - L.y1) < w) && f.x >= L.x0 - w && f.x <= L.x1 + w; };
t('wall posts: front posts beside the gate first, none on a tower place or in the gate gap', () => {
  assert(Sim.NWALLPOSTS >= 16, 'wall posts ' + Sim.NWALLPOSTS);
  for (let i = 0; i < Sim.NWALLPOSTS; i++) {
    const p = Sim.POSTS[i]; assert(onWall(p), 'post ' + i + ' on the wall');
    for (const t of Sim.TSLOTS) assert(Math.sqrt((p.x - t.x) ** 2 + (p.y - t.y) ** 2) > 0.7, 'post ' + i + ' clear of tower place');
    assert(!(Math.abs(p.x - 6) < 0.9 && Math.abs(p.y - 13) < 0.5), 'not in the gate gap');
    if (i) assert(Sim.POSTS[i].s >= Sim.POSTS[i - 1].s, 'posts run away from the gate');
  }
  assert(Sim.POSTS[0].y === 13 && Math.abs(Sim.POSTS[0].x - 6) < 1.3, 'first post beside the gate');
});
t('archers walk up onto the wall, 4 stand beside the gate, more spread round the back, nobody on a tower place', () => {
  const g = mk(); build(g, 5, 'A'); run(g, 40); const a = g.fr.filter(f => f.type === 'archer'); assert.equal(a.length, 4);
  for (const f of a) { assert(onWall(f), 'on the wall ' + f.x.toFixed(2) + ',' + f.y.toFixed(2)); assert(f.post < 4, 'front posts'); }
  assert(a.every(f => f.y > 11), 'the first four stand near the gate (south wall and the lower side walls)');
  g.gold = 99999; for (let i = 0; i < 8; i++) Sim.act(g, { a: 'u', s: 5 }); g.gold = 99999; Sim.act(g, { a: 'b', s: 4, k: 'A' }); g.gold = 99999; for (let i = 0; i < 8; i++) Sim.act(g, { a: 'u', s: 4 });
  run(g, 120); const b = g.fr.filter(f => f.type === 'archer'); assert(b.length >= 18, 'archers ' + b.length);
  assert(b.some(f => f.y < 9), 'with many archers some stand on the back (north) half'); assert(new Set(b.map(f => f.post)).size === b.length, 'one archer per post');
  for (const f of b) for (const t of Sim.TSLOTS) if (f.post < Sim.NWALLPOSTS) assert(Math.sqrt((f.x - t.x) ** 2 + (f.y - t.y) ** 2) > 0.5, 'standing on a tower place');
});
t('when a front archer dies exactly the rearmost archer takes his post', () => {
  const g = mk(); g.gold = 9999; build(g, 5, 'A'); build(g, 4, 'A'); g.gold = 99999; for (let i = 0; i < 3; i++) { Sim.act(g, { a: 'u', s: 5 }); Sim.act(g, { a: 'u', s: 4 }); }
  run(g, 100); const a = g.fr.filter(f => f.type === 'archer'); assert(a.length >= 10);
  const before = new Map(a.map(f => [f, f.post])); const front = a.find(f => f.post === 1), rear = a.reduce((m, f) => f.post > m.post ? f : m, a[0]);
  front.hp = 0; front.dead = true; run(g, 0.05);
  const moved = a.filter(f => !f.dead && f.post !== before.get(f)); assert.equal(moved.length, 1, 'only one archer changed post'); assert.equal(moved[0], rear); assert.equal(rear.post, 1);
});
t('melee enemies do not chase archers on the wall, enemy archers still shoot them', () => {
  const g = mk(); build(g, 5, 'A'); run(g, 40); const f = g.fr.find(f => f.type === 'archer'); const hp0 = f.hp;
  const e = addEnemy(g, 'grunt', f.x, f.y + 1.6); e.hp = e.max = 1e5; run(g, 3); assert(e.tgt && e.tgt.kind === 'gate', 'grunt goes for the gate'); assert.equal(f.hp, hp0);
  const b = addEnemy(g, 'bow', f.x, f.y + 3); b.hp = b.max = 1e5; run(g, 4); assert(f.hp < hp0, 'enemy archer hits the wall archer');
});
t('archers never leave the wall, even with enemies at the gate (no sloshing in front of the gate)', () => {
  const g = mk(); build(g, 5, 'A'); run(g, 40); const a = g.fr.filter(f => f.type === 'archer'), p0 = a.map(f => [f.x, f.y]);
  for (let i = 0; i < 12; i++) addEnemy(g, 'grunt', 4.5 + i * 0.25, 15 + (i % 3) * 0.5).hp = 1e5;
  run(g, 15); a.forEach((f, i) => assert(Math.abs(f.x - p0[i][0]) < 0.1 && Math.abs(f.y - p0[i][1]) < 0.1, 'archer stayed on his post'));
});
t('with the maximum number of archers every one has a distinct, finite spot', () => {
  const g = mk(); g.gold = 99999; for (let s = 0; s < 6; s++) { build(g, s, 'A'); for (let i = 0; i < 8; i++) assert.equal(Sim.act(g, { a: 'u', s }), null); }
  g.gate.hp = g.gate.max = 1e9; run(g, 8 * 12); const a = g.fr.filter(f => f.type === 'archer'); assert.equal(a.length, 72);
  for (const f of a) assert(isFinite(f.x) && isFinite(f.y) && f.x > 2 && f.x < 10 && f.y > 4.5 && f.y < 13.5, 'in the castle area');
  assert(Sim.POSTS.length >= 72, 'enough posts'); assert.equal(new Set(a.map(f => f.post)).size, 72, 'one archer per post');
});
t('crossbow shoots the farthest enemy in range, catapult the biggest group', () => {
  const g = mk(); g.gold = 9999; build(g, 16, 'x'); const x = g.towers[10]; assert.equal(x.type, 'xbow');
  const near = addEnemy(g, 'grunt', x.x + 1, x.y + 2), far = addEnemy(g, 'grunt', x.x + 1, x.y + 5.5), out = addEnemy(g, 'grunt', x.x + 1, x.y + 8);
  assert.equal(Sim.towerTarget(g, x, Sim.TOWER.xbow), far); near.dead = true; far.dead = true; assert.equal(Sim.towerTarget(g, x, Sim.TOWER.xbow), null);
  const g2 = mk(); g2.gold = 9999; build(g2, 17, 'c'); const c = g2.towers[11]; assert.equal(c.type, 'cata');
  const lone = addEnemy(g2, 'grunt', c.x - 3, c.y + 2); const grp = []; for (let i = 0; i < 5; i++) grp.push(addEnemy(g2, 'grunt', c.x - 2 + i * 0.2, c.y + 6)); const nearer = addEnemy(g2, 'grunt', c.x - 1, c.y + 1);
  const pick = Sim.towerTarget(g2, c, Sim.TOWER.cata); assert(grp.includes(pick), 'aims into the group, not at the nearest or the lone one'); assert(pick !== lone && pick !== nearer);
});
t('raiders inside the castle are shot first by crossbow and catapult', () => {
  const g = mk(); g.gold = 9999; build(g, 16, 'x'); build(g, 17, 'c'); const x = g.towers[10], c = g.towers[11];
  addEnemy(g, 'grunt', 5, 17); const r = addEnemy(g, 'raider', 6, 11); for (let i = 0; i < 4; i++) addEnemy(g, 'grunt', 7, 15 + i * 0.1);
  assert.equal(Sim.towerTarget(g, x, Sim.TOWER.xbow), r); assert.equal(Sim.towerTarget(g, c, Sim.TOWER.cata), r);
});
t('enemy archers cannot shoot from off the map: they walk in first', () => {
  const g = mk(); build(g, 8, 'a'); build(g, 10, 'a'); const hp0 = g.towers[2].hp;
  const w = addEnemy(g, 'bow', -0.8, 7.2), e = addEnemy(g, 'bow', Sim.W + 0.8, 7.2); w.hp = w.max = e.hp = e.max = 1e6;
  let hit = false; for (let i = 0; i < 60 * 12; i++) { Sim.tick(g); if ((w.x < 0 || e.x > Sim.W) && (g.towers[2].hp < hp0 || g.towers[4].hp < hp0)) hit = true; }
  assert(!hit, 'no damage while off the map'); assert(w.x >= 0 && e.x <= Sim.W, 'they walked onto the map'); assert(g.towers[2].hp < hp0 || g.towers[4].hp < hp0, 'then they shoot');
});
t('the gate gap is still passable after the wall got thicker', () => {
  const g = mk(); g.gate.hp = 0; const e = addEnemy(g, 'grunt', 6, 16); run(g, 14); assert(Sim.inCastle(e.x, e.y), 'came through the broken gate'); build(g, 4, 'B'); run(g, 20);
  const f = g.fr[0]; assert(f && isFinite(f.x));
});
t('an enemy keeps its soldier target instead of flip-flopping with the gate', () => {
  const g = mk(); build(g, 4, 'B'); run(g, 14); const f = g.fr[0]; const e = addEnemy(g, 'grunt', f.x + 1.2, f.y + 0.6); e.hp = e.max = 1e5;
  run(g, 0.5); const t0 = e.tgt; assert(t0 && t0.kind !== 'gate'); let changes = 0, last = e.tgt;
  for (let i = 0; i < 240; i++) { Sim.tick(g); if (e.tgt !== last) { changes++; last = e.tgt; } if (f.dead || g.fr.indexOf(f) < 0) break; }
  assert(changes <= 2, 'target changed ' + changes + ' times');
});
// ---- round 5: boss hunters, siege ladder, gate chip damage ----
t('half of the footmen and archers go for a boss that has reached the castle, the rest ignore it', () => {
  const g = mk(); g.king.hp = g.king.max = 1e9; g.gate.hp = g.gate.max = 1e9; build(g, 4, 'B'); build(g, 5, 'A'); g.gold = 99999;
  for (let i = 0; i < 4; i++) { Sim.act(g, { a: 'u', s: 4 }); Sim.act(g, { a: 'u', s: 5 }); }
  run(g, 90); const fm = g.fr.filter(f => f.type === 'footman'), ar = g.fr.filter(f => f.type === 'archer'); assert(fm.length >= 8 && ar.length >= 8);
  assert.equal(fm.filter(f => f.hunt).length, Math.ceil(fm.length / 2)); assert.equal(ar.filter(f => f.hunt).length, Math.ceil(ar.length / 2));
  const b = Sim.spawnBoss(g, 'w', 'siege'); b.hp = b.max = 1e6; run(g, 40); assert(b.docked, 'docked');
  for (const f of g.fr) { if (f.type === 'footman') assert(f.tgt === b || !f.hunt, 'hunter footmen on the boss, leash or not'); }
  const hf = fm.filter(f => f.hunt), nf = fm.filter(f => !f.hunt);
  assert(hf.some(f => f.tgt === b), 'footmen hunters attack the boss on the west wall'); assert(nf.every(f => f.tgt !== b), 'the other half does not');
  assert(ar.some(f => f.hunt && f.tgt === b), 'archers in range of the boss shoot it'); assert(ar.every(f => f.hunt || f.tgt !== b));
  assert(b.hp < 1e6 - 100, 'the boss takes damage from the soldiers');
});
t('boss hunters leave raiders to the other half; a boss still rolling in far away is ignored', () => {
  const g = mk(); build(g, 4, 'B'); run(g, 20); const f = g.fr.find(f => f.hunt); const b = Sim.spawnBoss(g, 'n', 'siege'); run(g, 3);
  assert(!b.docked && f.tgt !== b, 'not at the castle yet');
});
t('a docked siege tower also lets enemies from outside climb in, slowly, and stops when it dies', () => {
  const g = mk(); g.king.hp = g.king.max = 1e9; g.gate.hp = g.gate.max = 1e9; const b = Sim.spawnBoss(g, 'w', 'siege'); b.hp = b.max = 1e6; b.boardMax = 0; run(g, 40); assert(b.docked);
  const es = []; for (let i = 0; i < 30; i++) es.push(addEnemy(g, 'grunt', 0.3 + (i % 6) * 0.35, b.y - 2 + Math.floor(i / 6) * 0.8)); for (const e of es) e.hp = e.max = 1e6;
  run(g, 25); const inside = es.filter(e => Sim.inCastle(e.x, e.y)).length;
  assert(inside >= 4 && inside <= 25 / Sim.LADDER.gap + 1.01, 'climbed ' + inside); assert.equal(b.hp, 1e6, 'enemies do not hit their own tower');
  assert(es.filter(e => Sim.inCastle(e.x, e.y)).every(e => e.tgt && e.tgt.kind === 'king' || !Sim.inCastle(e.x, e.y)), 'climbers go for the king');
  b.hp = 0; b.dead = true; run(g, 0.2); const n0 = es.filter(e => Sim.inCastle(e.x, e.y)).length; run(g, 15); assert.equal(es.filter(e => Sim.inCastle(e.x, e.y)).length, n0, 'no one climbs once the tower is dead');
});
t('enemies far from a docked siege tower keep going for the gate; brutes and runners may climb, archers do not', () => {
  const g = mk(); const b = Sim.spawnBoss(g, 'w', 'siege'); run(g, 40); const far = addEnemy(g, 'grunt', 6, 17), bow = addEnemy(g, 'bow', 1, b.y), near = addEnemy(g, 'brute', 1, b.y + 1);
  run(g, 1); assert(far.tgt && far.tgt.kind === 'gate'); assert(!bow.tgt || bow.tgt !== b, 'ranged enemies do not climb'); assert(near.tgt === b || Sim.inCastle(near.x, near.y));
});
t('a crowd waiting behind the front line still wears the gate down (1% of their damage each)', () => {
  const setup = chip => { Sim.TUNE.waitChip = chip; const g = mk(); g.gate.hp = g.gate.max = 1e6; const es = []; for (let i = 0; i < 80; i++) es.push(addEnemy(g, 'grunt', 4.3 + g.rng() * 3.4, 14.8 + g.rng() * 4)); run(g, 30); return [g, es]; };
  const [a] = setup(0), [b, es] = setup(0.01); Sim.TUNE.waitChip = 0.01;
  const waiting = es.filter(e => e.wait).length; assert(waiting >= 40, 'waiting ' + waiting);
  const da = 1e6 - a.gate.hp, db = 1e6 - b.gate.hp; assert(db > da * 1.1, 'chip adds damage: ' + da.toFixed(0) + ' -> ' + db.toFixed(0));
});
t('the boss half stays half after hunters died and were retrained', () => {
  const g = mk(); g.gate.hp = g.gate.max = 1e9; build(g, 4, 'B'); build(g, 5, 'A'); g.gold = 99999; for (let i = 0; i < 5; i++) { Sim.act(g, { a: 'u', s: 4 }); Sim.act(g, { a: 'u', s: 5 }); }
  const half = type => { const l = g.fr.filter(f => f.type === type); return [l.filter(f => f.hunt).length, l.length]; };
  run(g, 120); for (const ty of ['footman', 'archer']) { const [h, n] = half(ty); assert(n >= 9 && h === Math.ceil(n / 2), ty + ' ' + h + '/' + n); }
  for (let r = 0; r < 3; r++) { for (const f of g.fr) if (f.hunt) { f.hp = 0; f.dead = true; } run(g, 90); }
  for (const ty of ['footman', 'archer']) { const [h, n] = half(ty); assert(n >= 7 && Math.abs(h - (n - h)) <= 1, 'after losses ' + ty + ' ' + h + '/' + n); }
});
// ---- round 6: front spawns, stuck footmen, attack-move, crossbow, enemy curve ----
t('2/3 of the swarms come from the front (south), the rest from the back and the flanks', () => {
  const g = Sim.newGame({ seed: 11 }); const side = { s: 0, n: 0, w: 0, e: 0 };
  for (let i = 0; i < 60 * 400; i++) {
    Sim.tick(g); const e = g.en.find(e => !e.boss);
    if (e) { if (e.y > Sim.H) side.s++; else if (e.y < 0) side.n++; else if (e.x < 0) side.w++; else side.e++; }
    g.en = []; g.king.hp = g.king.max;                       // clear the field: only the spawn positions matter
  }
  const tot = side.s + side.n + side.w + side.e; assert(tot >= 150, 'swarms ' + tot);
  const f = side.s / tot; assert(f > 0.58 && f < 0.75, 'front share ' + f.toFixed(2) + ' ' + JSON.stringify(side));
  assert(side.n > 0 && side.w > 0 && side.e > 0, 'the other sides still get swarms');
});
t('a footman inside the castle reaches an enemy outside beside the gate (no pressing into the wall)', () => {
  const g = mk(); g.gate.hp = g.gate.max = 1e9; build(g, 4, 'B'); run(g, 14); const f = g.fr[0]; f.x = f.px = 5.5; f.y = f.py = 12.5; f.tgt = null;
  const e = addEnemy(g, 'grunt', 3.3, 13.9); e.hp = e.max = 1e5; e.cd = 99; run(g, 10);
  assert(!Sim.inCastle(f.x, f.y) && Math.sqrt((f.x - e.x) * (f.x - e.x) + (f.y - e.y) * (f.y - e.y)) < 1.2, 'footman at ' + f.x.toFixed(2) + ',' + f.y.toFixed(2));
});
t('a footman that stands north, west or east of the castle walks round to its post (no sticking to the wall)', () => {
  for (const [x, y] of [[5, 4.4], [3, 4.3], [6, 4.2], [1.7, 9], [10.3, 8]]) {
    const g = mk(); build(g, 4, 'B'); run(g, 14); const f = g.fr[0]; f.x = f.px = x; f.y = f.py = y; f.tgt = null; run(g, 25);
    assert(f.y > 13.8 && f.y < 15.2, 'from ' + x + ',' + y + ' ended at ' + f.x.toFixed(2) + ',' + f.y.toFixed(2));
  }
});
t('hunters attack-move: they fight an enemy on their way before they go on to the boss', () => {
  const g = mk(); g.king.hp = g.king.max = 1e9; g.gate.hp = g.gate.max = 1e9; build(g, 4, 'B'); run(g, 14); const f = g.fr[0]; f.hunt = true;
  const b = Sim.spawnBoss(g, 'w', 'siege'); b.hp = b.max = 1e6; b.boardMax = 0; run(g, 40); assert(b.docked);
  f.x = f.px = 6; f.y = f.py = 14.6; f.tgt = null; const e = addEnemy(g, 'grunt', 5.2, 14.4); e.hp = e.max = 400; e.cd = 99;
  run(g, 1); assert(f.tgt === e, 'the hunter engages the grunt first'); run(g, 12); assert(e.dead || e.hp < 400 || g.en.indexOf(e) < 0, 'and hits it'); 
  const d0 = Math.sqrt((f.x - b.x) * (f.x - b.x) + (f.y - b.y) * (f.y - b.y)); run(g, 20); const d1 = Math.sqrt((f.x - b.x) * (f.x - b.x) + (f.y - b.y) * (f.y - b.y));
  assert(e.dead || g.en.indexOf(e) < 0, 'the grunt died'); assert(f.tgt === b || d1 < d0 - 2, 'then the hunter goes on to the boss: ' + d0.toFixed(1) + ' -> ' + d1.toFixed(1));
});
t('the crossbow does 75 damage per bolt (about +88%) and out-damages an archer tower per gold', () => {
  const X = Sim.TOWER.xbow, A = Sim.TOWER.arch;
  assert.equal(X.dmg, 75); assert(X.dmg / X.cd / X.cost > A.dmg / A.cd / A.cost, 'dps per gold');
});
t('every number the UI prints for hp is whole (hp is a float inside)', () => {
  const g = mk(); build(g, 14, 'x'); for (let i = 0; i < 6; i++) Sim.act(g, { a: 'u', s: 14 }); const t6 = g.towers[8];
  const html = require('fs').readFileSync(__dirname + '/../index.html', 'utf8');
  assert(!/Math\.ceil\(|toFixed\(/.test(html), 'no Math.ceil / toFixed left in the UI');
  assert(/hpN\(/.test(html)); assert(Number.isFinite(t6.max));
});
t('the enemy curve: early game as before, then harder and harder; difficulty is unchanged in the first 10 minutes', () => {
  const g = Sim.newGame({ seed: 1 }), at = sec => { g.tick = sec * 60; return [Sim.hpScale(g), Sim.dmgScale(g)]; };
  const e600 = at(600), e1200 = at(1200), e1800 = at(1800), e2400 = at(2400);
  assert(Math.abs(e600[0] - (1 + 600 / 400)) < 1e-9 && e600[1] === 1, 'unchanged up to 10:00');
  assert(e1200[0] > e600[0] && e1800[0] > e1200[0] && e2400[0] > e1800[0]); assert(e1800[1] > e1200[1] && e1200[1] >= 1);
});
console.log(n + ' checks passed');
