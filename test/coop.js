// Coop rule checks, run with: node test/coop.js
const Sim = require('../sim.js');
const assert = require('assert');
let n = 0;
function t(name, fn) { fn(); n++; console.log('ok  ' + name); }
const mk = o => Sim.newGame(Object.assign({ seed: 7, noSpawn: true, coop: true }, o));
const run = (g, sec) => { for (let i = 0; i < sec * 60 && !g.over; i++) Sim.tick(g); };
const ok = (g, p, a) => assert.strictEqual(Sim.apply(g, a, p), null, JSON.stringify(a) + ' by ' + p);
const no = (g, p, a, why) => { const h = Sim.hash(g); assert.strictEqual(Sim.apply(g, a, p), why, JSON.stringify(a) + ' by ' + p); assert.strictEqual(Sim.hash(g), h, 'a refused action changes nothing'); };
const PLACES = [...Array(22).keys()];

t('single player has no coop fields and keeps its six places', () => {
  const g = Sim.newGame({ seed: 7 });
  assert(!('coop' in g)); assert.strictEqual(g.bld.length, 6); assert(!('coop' in Sim.newGame({ seed: 7, coop: false })));
  g.gold = 999; assert.strictEqual(Sim.act(g, { a: 'b', s: 18, k: 'F' }), 'slot'); assert.strictEqual(Sim.apply(g, { a: 'b', s: 0, k: 'F' }, 1), 'slot');
  assert.strictEqual(Sim.act(g, { a: 'x' }), 'action');
});
t('coop: five building and six tower places per half, ten buildings in all', () => {
  const g = mk(); const c = [[0, 0], [0, 0]];
  for (const s of PLACES) c[Sim.sideOf(g, s)][Sim.isBld(s) ? 0 : 1]++;
  assert.deepStrictEqual(c, [[5, 6], [5, 6]]); assert.strictEqual(g.bld.length, 10);
});
t('coop places: apart enough to tap, inside the walls, the way from the gate to the king is free', () => {
  const B = Sim.CBSLOTS;
  for (let i = 0; i < B.length; i++) {
    assert(Sim.inCastle(B[i].x, B[i].y));
    if (B[i].y > Sim.KING_POS.y - 1) assert(Math.abs(B[i].x - 6) >= 1.5, 'lane free at ' + i);
    for (let j = i + 1; j < B.length; j++) assert(Math.hypot(B[i].x - B[j].x, B[i].y - B[j].y) >= 1.4, i + ' and ' + j);
    assert(Math.hypot(B[i].x - 6, B[i].y - 9) >= 2, 'clear of the king');
    for (const q of Sim.TSLOTS) assert(Math.hypot(B[i].x - q.x, B[i].y - q.y) >= 1.2, 'clear of the towers');
  }
});
t('gold is shared, each player builds on the own half only', () => {
  const g = mk(); g.gold = 999;
  ok(g, 0, { a: 'b', s: 0, k: 'F' }); ok(g, 1, { a: 'b', s: 1, k: 'F' }); assert.strictEqual(g.gold, 999 - 160);
  no(g, 1, { a: 'b', s: 2, k: 'F' }, 'owner'); no(g, 0, { a: 'b', s: 19, k: 'F' }, 'owner'); no(g, 0, { a: 'b', s: 7, k: 'a' }, 'owner');
  ok(g, 0, { a: 'b', s: 18, k: 'B' }); ok(g, 1, { a: 'b', s: 19, k: 'A' }); ok(g, 1, { a: 'b', s: 15, k: 'x' });
  const b = g.bld[0];
  no(g, 1, { a: 'u', s: 0, l: 1, id: b.id }, 'owner'); no(g, 1, { a: 's', s: 0, id: b.id }, 'owner');
  assert.deepStrictEqual(g.coop.built, [2, 3]); assert.deepStrictEqual(g.coop.spent, [80 + 90, 80 + 110 + 160]);
  ok(g, 0, { a: 'u', s: 0, l: 1, id: b.id }); ok(g, 0, { a: 's', s: 0, id: b.id }); assert.strictEqual(g.bld[0], null);
});
t('bad or foreign input is ignored and never throws', () => {
  const g = mk(); g.gold = 999;
  for (const p of [-1, 2, undefined, '0', null]) no(g, p, { a: 'b', s: 0, k: 'F' }, 'player');
  for (const a of [null, undefined, 5, 'b', [], {}, { a: 'zz' }]) no(g, 0, a, 'action');
  for (const s of [undefined, '0', 0.5, -1, 22, 99, NaN]) no(g, 0, { a: 'b', s, k: 'F' }, 'slot');
  no(g, 0, { a: 's' }, 'slot'); no(g, 0, { a: 'b', s: 0, k: '__proto__' }, 'type'); no(g, 0, { a: 'r', k: 'c' }, 'stale');
});
t('both may repair the gate; a tap meant for a rebuild does not buy a repair as well', () => {
  const g = mk(); g.gold = 999; g.gate.hp = 300;
  ok(g, 1, { a: 'g', r: 0 }); assert(g.gate.hp > 300); no(g, 0, { a: 'g', r: 0 }, 'busy');
  g.gate.hp = 0; g.mend = 0; ok(g, 0, { a: 'g', r: 1 }); no(g, 1, { a: 'g', r: 1 }, 'stale');
});
t('a late second tap on the same thing is refused', () => {
  const g = mk(); g.gold = 999; ok(g, 0, { a: 'b', s: 0, k: 'F' }); const id = g.bld[0].id;
  ok(g, 0, { a: 'u', s: 0, l: 1, id }); no(g, 0, { a: 'u', s: 0, l: 1, id }, 'stale');
  ok(g, 0, { a: 's', s: 0, id }); ok(g, 0, { a: 'b', s: 0, k: 'F' }); no(g, 0, { a: 's', s: 0, id }, 'stale');
});
t('reward: both may choose, the first counts, the second does not take the next one', () => {
  const g = mk();
  for (const x of [1, 2]) { const boss = Sim.spawnBoss(g, 'w', 'siege'); boss.hp = 0; boss.dead = true; run(g, 0.02); assert.strictEqual(g.offers.length, x); }
  const o = g.offers[0], code = Sim.REWARD[o[0]].code;
  ok(g, 1, { a: 'r', k: code, n: o.n }); no(g, 0, { a: 'r', k: code, n: o.n }, 'stale'); assert.strictEqual(g.offers.length, 1);
});
t('a player who leaves gives both halves to the partner for good', () => {
  const g = mk(); g.gold = 999;
  ok(g, 1, { a: 'x' }); no(g, 1, { a: 'b', s: 1, k: 'F' }, 'player'); no(g, 1, { a: 'h' }, 'player');
  ok(g, 0, { a: 'b', s: 1, k: 'F' }); ok(g, 0, { a: 'b', s: 2, k: 'F' }); ok(g, 0, { a: 'h' }); ok(g, 0, { a: 'b', s: 3, k: 'F' });
});
t('looking after a side while the partner is away, and handing it back', () => {
  const g = mk(); g.gold = 999;
  ok(g, 0, { a: 't' }); ok(g, 0, { a: 't' }); ok(g, 0, { a: 'b', s: 1, k: 'F' });
  ok(g, 1, { a: 'b', s: 3, k: 'F' }); no(g, 1, { a: 'b', s: 2, k: 'F' }, 'owner');    // the owner keeps their own half and gets no other
  ok(g, 1, { a: 'h' }); no(g, 0, { a: 'b', s: 5, k: 'F' }, 'owner');
  ok(g, 0, { a: 't' }); ok(g, 0, { a: 'h' }); no(g, 0, { a: 'b', s: 5, k: 'F' }, 'owner');
});
t('soldiers of the extra places train and the state is the same on every client', () => {
  const play = () => { const g = Sim.newGame({ seed: 42, coop: true, noSpawn: true }); g.gold = 2000; ok(g, 0, { a: 'b', s: 18, k: 'B' }); ok(g, 1, { a: 'b', s: 19, k: 'A' }); ok(g, 1, { a: 'b', s: 21, k: 'H' }); run(g, 200); return g; };
  const a = play(), b = play();
  assert(a.fr.some(f => f.type === 'footman') && a.fr.some(f => f.type === 'archer')); assert.strictEqual(Sim.hash(a), Sim.hash(b));
});
t('the swarms of a coop game grow by one constant', () => {
  const a = Sim.newGame({ seed: 3 }), b = Sim.newGame({ seed: 3, coop: true });
  run(a, 0.5); run(b, 0.5); assert(Math.abs(b.budget / a.budget - Sim.COOP.budget) < 1e-9);
});
console.log(n + ' checks passed');
