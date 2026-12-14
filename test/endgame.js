// End-game check: a fully maxed-out castle must be broken through by 30:00 at the latest, using only the enemy curve (LATE in sim.js).
// No special end event exists in the rules: the bot's castle is just stronger than any real one (everything built and at level 9 from the first tick,
// gold only goes into repairing the gate and rebuilding lost towers), so if it falls by 30:00 so does a real one.
// Run: node test/endgame.js   (env SEEDS=3 SEED0=1000 DIFF=normal MAX=30; one seed takes about 3-5 minutes on the Pi, seeds run one after another)
const Sim = require('../sim.js');
const assert = require('assert');
const LAYOUT = [[0, 'F'], [1, 'R'], [2, 'T'], [3, 'H'], [4, 'B'], [5, 'A'], [12, 'o'], [13, 'o'], [6, 'a'], [7, 'a'], [8, 'a'], [9, 'a'], [10, 'a'], [11, 'a'], [14, 'c'], [15, 'c'], [16, 'x'], [17, 'x']];
function maxedGame(seed, diff, capMin) {
  const g = Sim.newGame({ seed, difficulty: diff });
  g.gold = 1e7;
  for (const [s, k] of LAYOUT) assert.equal(Sim.act(g, { a: 'b', s, k }), null);
  for (let r = 0; r < Sim.MAXLVL - 1; r++) for (const [s] of LAYOUT) Sim.act(g, { a: 'u', s });
  g.gold = 0;
  while (!g.over && g.tick < capMin * 3600) {
    if (g.tick % 30 === 0) {                                     // the bot repairs the gate and rebuilds what was shot down (and re-levels it)
      if (g.gate.hp < 600) Sim.act(g, { a: 'g' });
      for (const [s, k] of LAYOUT) { const it = Sim.itemAt(g, s); if (!it) { Sim.act(g, { a: 'b', s, k }); break; } if ((it.lvl || 1) < Sim.MAXLVL) { Sim.act(g, { a: 'u', s }); break; } }
    }
    Sim.tick(g);
  }
  return { min: g.tick / 3600, over: g.over, kills: g.kills };
}
const N = +process.env.SEEDS || 3, S0 = +process.env.SEED0 || 1000, DIFF = process.env.DIFF || 'normal', LIMIT = +process.env.MAX || 30;
const times = [];
for (let i = 0; i < N; i++) {
  const r = maxedGame(S0 + i, DIFF, LIMIT + 10);
  console.log('seed ' + (S0 + i) + ': ' + (r.over ? 'overrun at ' : 'STILL STANDING at ') + Math.floor(r.min) + ':' + String(Math.floor(r.min % 1 * 60)).padStart(2, '0') + ', kills ' + r.kills);
  times.push(r);
}
for (const r of times) assert(r.over && r.min <= LIMIT, 'a maxed-out castle must fall by ' + LIMIT + ':00 (got ' + r.min.toFixed(1) + ' min, over=' + r.over + ')');
console.log('ok: a maxed-out castle falls by ' + LIMIT + ':00 on all ' + N + ' seeds (latest ' + Math.max(...times.map(r => r.min)).toFixed(1) + ' min)');
