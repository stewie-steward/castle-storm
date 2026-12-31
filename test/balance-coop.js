// How long does a coop game last against single player? node test/balance-coop.js
// Two bots share the gold and each builds on its own half; the single bot plays the same plan without the four extra places.
// Env: SEEDS (default 6), BUDGET (values of Sim.COOP.budget to try, comma separated), PLAN (modest, strong), MINUTES (cap, 30).
const Sim = require('../sim.js');
const MAX = 60 * 60 * (+process.env.MINUTES || 30);
// [place, code, level]; the extra coop places 18-21 are only used in coop. Both extras per side come early, as two players would.
const PLANS = {
  modest: [[12, 'o', 1], [13, 'a', 1], [4, 'B', 2], [5, 'A', 2], [0, 'F', 1], [18, 'F', 1], [16, 'x', 1], [17, 'x', 1], [3, 'H', 1], [19, 'H', 1], [1, 'R', 1], [20, 'B', 2], [21, 'A', 2], [9, 'a', 1], [11, 'a', 1], [14, 'c', 1], [15, 'c', 1]],
  strong: [[12, 'o', 1], [13, 'o', 1], [5, 'A', 2], [0, 'F', 2], [18, 'F', 2], [1, 'R', 2], [16, 'x', 2], [17, 'x', 2], [4, 'B', 3], [3, 'H', 2], [2, 'T', 2], [19, 'H', 2], [20, 'B', 3], [21, 'A', 3], [9, 'a', 2], [11, 'a', 2],
    [14, 'c', 2], [15, 'c', 2], [5, 'A', 5], [1, 'R', 5], [16, 'x', 5], [17, 'x', 5], [0, 'F', 5], [18, 'F', 5], [14, 'c', 5], [15, 'c', 5], [4, 'B', 5], [2, 'T', 5], [19, 'H', 5], [20, 'B', 5], [21, 'A', 5],
    [5, 'A', 9], [1, 'R', 9], [16, 'x', 9], [17, 'x', 9], [14, 'c', 9], [15, 'c', 9], [4, 'B', 9], [2, 'T', 9], [0, 'F', 9], [18, 'F', 9], [3, 'H', 9], [19, 'H', 9], [20, 'B', 9], [21, 'A', 9], [12, 'o', 9], [13, 'o', 9], [9, 'a', 9], [11, 'a', 9]],
};
function run(plan, seed, coop) {
  const g = Sim.newGame({ seed, difficulty: 'normal', coop });
  const list = plan.filter(([s]) => coop || s < 18);
  const who = s => coop ? Sim.sideOf(g, s) : 0;
  const doit = (p, a) => Sim.apply(g, a, p);
  while (!g.over && g.tick < MAX) {
    if (g.tick % 30 === 0) {
      if (g.offers.length) { const o = g.offers[0], want = (g.gate.hp < 700 ? ['masons', 'steel', 'guard', 'drill', 'gold'] : ['steel', 'drill', 'masons', 'guard', 'gold']).concat(o); doit(0, { a: 'r', k: Sim.REWARD[want.find(k => o.includes(k))].code, n: o.n }); }
      if (g.gate.hp < 500) doit(0, { a: 'g', r: g.gate.hp <= 0 ? 1 : 0 });
      for (const [s, k, lvl] of list) {
        const it = Sim.itemAt(g, s);
        if (!it) { doit(who(s), { a: 'b', s, k }); break; }
        if ((it.lvl || 1) < lvl) { if (g.gate.hp >= 500) doit(who(s), { a: 'u', s, l: it.lvl, id: it.id }); break; }
      }
    }
    Sim.tick(g);
  }
  return g;
}
const seeds = Array.from({ length: +process.env.SEEDS || 6 }, (_, i) => 1000 + i);
const budgets = String(process.env.BUDGET || Sim.COOP.budget).split(',').map(Number);
for (const [name, plan] of Object.entries(PLANS)) {
  if (process.env.PLAN && name !== process.env.PLAN) continue;
  for (const b of process.env.NOSINGLE ? budgets : [0, ...budgets]) {
    if (b) Sim.COOP.budget = b;
    const r = seeds.map(s => run(plan, s, b > 0)), t = r.map(g => g.tick / 60), avg = a => a.reduce((x, y) => x + y, 0) / a.length;
    console.log(name.padEnd(7), (b ? 'coop, budget x ' + b : 'single player').padEnd(22), 'avg ' + avg(t).toFixed(0).padStart(4) + ' s, min ' + Math.min(...t).toFixed(0) + ', max ' + Math.max(...t).toFixed(0) + ', bosses ' + avg(r.map(g => g.bossKills)).toFixed(1));
  }
}
