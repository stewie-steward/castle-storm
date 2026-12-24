// End-game check: a fully maxed-out castle must be broken through by 30:00 at the latest, using only the enemy curve (LATE in sim.js).
// No special end event exists in the rules. The bots' castles are stronger than a real one because everything is built and at level 9 from the
// first tick (gold only goes into repairing the gate and rebuilding lost towers). Two layouts are tested:
//   struppi: his castle from the round-5 screenshot (2 archeries, barracks, tavern, armory, hut, no farm; 4 archer towers, 4 oil cauldrons, 3 catapults, 1 crossbow)
//   triple:  like struppi but 3 archeries instead of the hut
//   wide:    1 archery + farm, 6 archer towers + 2 oil, 2 catapults + 2 crossbows
// Run: node test/endgame.js   (env SEEDS=3 SEED0=1000 DIFF=normal MAX=30 LAYOUTS=struppi,triple,wide; one game takes 3-6 minutes on the Pi, they run one after another)
const Sim = require('../sim.js');
const assert = require('assert');
for (const k of ['from', 'hp', 'dmg', 'budget']) if (process.env['LATE_' + k.toUpperCase()] != null) Sim.LATE[k] = +process.env['LATE_' + k.toUpperCase()];   // env LATE_HP=0 LATE_DMG=0 shows the old curve
const LAYOUTS = {
  struppi: [[0, 'A'], [1, 'R'], [2, 'T'], [3, 'H'], [4, 'B'], [5, 'A'], [6, 'a'], [7, 'a'], [8, 'o'], [9, 'a'], [10, 'o'], [11, 'a'], [12, 'o'], [13, 'o'], [14, 'c'], [15, 'c'], [16, 'x'], [17, 'c']],
  triple: [[0, 'A'], [1, 'R'], [2, 'T'], [3, 'A'], [4, 'B'], [5, 'A'], [6, 'a'], [7, 'a'], [8, 'o'], [9, 'a'], [10, 'o'], [11, 'a'], [12, 'o'], [13, 'o'], [14, 'c'], [15, 'c'], [16, 'x'], [17, 'c']],
  wide: [[0, 'F'], [1, 'R'], [2, 'T'], [3, 'H'], [4, 'B'], [5, 'A'], [12, 'o'], [13, 'o'], [6, 'a'], [7, 'a'], [8, 'a'], [9, 'a'], [10, 'a'], [11, 'a'], [14, 'c'], [15, 'c'], [16, 'x'], [17, 'x']],
};
function maxedGame(LAYOUT, seed, diff, capMin) {
  const g = Sim.newGame({ seed, difficulty: diff });
  g.gold = 1e7;
  for (const [s, k] of LAYOUT) assert.equal(Sim.act(g, { a: 'b', s, k }), null);
  for (let r = 0; r < Sim.MAXLVL - 1; r++) for (const [s] of LAYOUT) Sim.act(g, { a: 'u', s });
  g.gold = 0;
  while (!g.over && g.tick < capMin * 3600) {
    if (g.tick % 30 === 0) {                                     // the bot repairs the gate and rebuilds what was shot down (and re-levels it)
      if (g.offers.length) { const o = g.offers[0], want = g.gate.hp < 700 ? ['masons', 'steel', 'guard', 'drill', 'gold'] : ['steel', 'drill', 'masons', 'guard', 'gold']; Sim.act(g, { a: 'r', k: Sim.REWARD[want.find(k => o.includes(k))].code }); }
      if (g.gate.hp < 600) Sim.act(g, { a: 'g' });
      for (const [s, k] of LAYOUT) { const it = Sim.itemAt(g, s); if (!it) { Sim.act(g, { a: 'b', s, k }); break; } if ((it.lvl || 1) < Sim.MAXLVL) { Sim.act(g, { a: 'u', s }); break; } }
    }
    Sim.tick(g);
  }
  return { min: g.tick / 3600, over: g.over, kills: g.kills };
}
const N = +process.env.SEEDS || 3, S0 = +process.env.SEED0 || 1000, DIFF = process.env.DIFF || 'normal', LIMIT = +process.env.MAX || 30;
const names = (process.env.LAYOUTS || 'struppi,triple,wide').split(','), res = [];
for (const name of names) for (let i = 0; i < N; i++) {
  const r = maxedGame(LAYOUTS[name], S0 + i, DIFF, LIMIT + 10);
  console.log(name + ' seed ' + (S0 + i) + ' ' + DIFF + ': ' + (r.over ? 'overrun at ' : 'STILL STANDING at ') + Math.floor(r.min) + ':' + String(Math.floor(r.min % 1 * 60)).padStart(2, '0') + ', kills ' + r.kills);
  res.push([name, r]);
}
for (const [name, r] of res) assert(r.over && r.min <= LIMIT, name + ': a maxed-out castle must fall by ' + LIMIT + ':00 (got ' + r.min.toFixed(1) + ' min, over=' + r.over + ')');
console.log('ok: every maxed-out castle falls by ' + LIMIT + ':00 (latest ' + Math.max(...res.map(x => x[1].min)).toFixed(1) + ' min)');
