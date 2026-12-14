// Draws docs/enemy-curve.svg: how hard the enemy swarms get over time, old curve (rounds 1-5) against the current one (LATE in sim.js).
// Run: node test/curve.js   (marks = measured results, edit MARKS below after re-running test/endgame.js)
const Sim = require('../sim.js');
const fs = require('fs');
const OLD = { hp: 0, dmg: 0 }, NEW = { hp: Sim.LATE.hp, dmg: Sim.LATE.dmg };
const MAXMIN = 40;
// threat per second = swarm budget per second x enemy HP factor x enemy damage factor; shown relative to the old curve at 10:00
function threat(minute, c) {
  const t = minute * 60, u = t > Sim.LATE.from ? (t - Sim.LATE.from) / 600 : 0;
  return (0.4 + 0.009 * t) * (1 + t / 400 + c.hp * u * u) * (1 + c.dmg * u * u);
}
const base = threat(10, OLD);
const MARKS = JSON.parse(process.env.MARKS || '{"old":[27.4,30.5],"new":[27.5,26.4,27.5,26.4,26.8,26.0,26.6,24.9,24.2,23.7],"played":37.5}');
const W = 760, H = 440, L = 62, R = 20, T = 50, B = 56, pw = W - L - R, ph = H - T - B;
const X = m => L + m / MAXMIN * pw, lo = 0.1, hi = 150, Y = v => T + ph - (Math.log(v / lo) / Math.log(hi / lo)) * ph;
const pts = c => { const a = []; for (let m = 0; m <= MAXMIN; m += 0.5) a.push(X(m).toFixed(1) + ',' + Y(Math.max(lo, threat(m, c) / base)).toFixed(1)); return a.join(' '); };
let s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" font-family="system-ui,Segoe UI,Arial,sans-serif">';
s += '<rect width="' + W + '" height="' + H + '" fill="#0f172a"/>';
s += '<text x="' + L + '" y="24" fill="#e2e8f0" font-size="16" font-weight="700">Storm Castle: how hard the swarms hit over time (normal)</text>';
for (const v of [0.2, 0.5, 1, 2, 5, 10, 20, 50, 100]) { s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="#334155" stroke-width="1"/><text x="' + (L - 8) + '" y="' + (Y(v) + 4) + '" fill="#94a3b8" font-size="12" text-anchor="end">' + v + 'x</text>'; }
for (let m = 0; m <= MAXMIN; m += 5) { s += '<line x1="' + X(m) + '" x2="' + X(m) + '" y1="' + T + '" y2="' + (T + ph) + '" stroke="#1e293b"/><text x="' + X(m) + '" y="' + (T + ph + 18) + '" fill="#94a3b8" font-size="12" text-anchor="middle">' + m + ':00</text>'; }
s += '<line x1="' + X(30) + '" x2="' + X(30) + '" y1="' + T + '" y2="' + (T + ph) + '" stroke="#f59e0b" stroke-width="2" stroke-dasharray="6 4"/><text x="' + (X(30) + 5) + '" y="' + (T + 14) + '" fill="#f59e0b" font-size="12">30:00 limit</text>';
s += '<polyline fill="none" stroke="#64748b" stroke-width="3" points="' + pts(OLD) + '"/>';
s += '<polyline fill="none" stroke="#f87171" stroke-width="3.5" points="' + pts(NEW) + '"/>';
for (const m of MARKS.old) s += '<circle cx="' + X(m) + '" cy="' + Y(threat(m, OLD) / base) + '" r="5" fill="#0f172a" stroke="#94a3b8" stroke-width="2.5"/>';
for (const m of MARKS.new) s += '<circle cx="' + X(m) + '" cy="' + Y(threat(m, NEW) / base) + '" r="5" fill="#f87171" stroke="#fff" stroke-width="1.5"/>';
s += '<circle cx="' + X(MARKS.played) + '" cy="' + Y(threat(MARKS.played, OLD) / base) + '" r="6" fill="#38bdf8" stroke="#fff" stroke-width="1.5"/><text x="' + (X(MARKS.played) - 8) + '" y="' + (Y(threat(MARKS.played, OLD) / base) - 12) + '" fill="#38bdf8" font-size="12" text-anchor="end">your game: ended 37:32</text>';
const ly = H - 26;
s += '<line x1="' + L + '" x2="' + (L + 28) + '" y1="' + ly + '" y2="' + ly + '" stroke="#64748b" stroke-width="3"/><text x="' + (L + 34) + '" y="' + (ly + 4) + '" fill="#cbd5e1" font-size="12">old curve (rounds 1-5)</text>';
s += '<line x1="' + (L + 190) + '" x2="' + (L + 218) + '" y1="' + ly + '" y2="' + ly + '" stroke="#f87171" stroke-width="3.5"/><text x="' + (L + 224) + '" y="' + (ly + 4) + '" fill="#cbd5e1" font-size="12">new curve (round 6)</text>';
s += '<circle cx="' + (L + 372) + '" cy="' + ly + '" r="5" fill="#f87171" stroke="#fff" stroke-width="1.5"/><text x="' + (L + 382) + '" y="' + (ly + 4) + '" fill="#cbd5e1" font-size="12">maxed-castle bot falls (new)</text>';
s += '<circle cx="' + (L + 14) + '" cy="' + (ly + 20) + '" r="5" fill="#0f172a" stroke="#94a3b8" stroke-width="2.5"/><text x="' + (L + 28) + '" y="' + (ly + 24) + '" fill="#cbd5e1" font-size="12">same kind of bot on the old curve (the other layout lasted 74:00, off the chart)</text>';
s += '<text x="' + L + '" y="38" fill="#94a3b8" font-size="11">threat = swarm budget x enemy HP x enemy damage, relative to the old curve at 10:00 (log scale)</text>';
s += '</svg>\n';
fs.mkdirSync(__dirname + '/../docs', { recursive: true });
fs.writeFileSync(__dirname + '/../docs/enemy-curve.svg', s);
console.log('wrote docs/enemy-curve.svg; threat at 10/20/25/30/37.5 min: old ' + [10, 20, 25, 30, 37.5].map(m => (threat(m, OLD) / base).toFixed(1)).join('/') + ', new ' + [10, 20, 25, 30, 37.5].map(m => (threat(m, NEW) / base).toFixed(1)).join('/'));
