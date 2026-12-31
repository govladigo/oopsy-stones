// How many knocks are heard after each stone. The same rule as in ui.js: at most one in .06 s
global.planck = require('../src/planck.min.js'); const { World, row, PX } = require('../src/core.js');
const all = [];
for (const seed of [61, 5, 11, 1000, 1077, 1154]) {
  const w = new World(), at = row(seed), out = [];
  for (let n = 0; n < 14; n++) {
    const cx = w.bodies.at(-1).getPosition().x * PX, k = at(n); let b = 1e9, x = cx;
    for (let u = cx - 90; u <= cx + 90; u += 10) { const y = w.restY(k, u), l = w.restY(k, u - 14), r = w.restY(k, u + 14); if (y === null || l === null || r === null) continue; const v = Math.abs(l - r) * 3 + Math.abs(u - cx) * .5 + Math.abs(u) * .3; if (v < b) { b = v; x = u; } }
    w.add(k, x, w.restY(k, x) - 26); w.hits = []; let c = 0, last = -1;
    for (let i = 0; i < 240; i += 2) { w.step(); w.step(); if (w.hits.length) { const v = Math.max(...w.hits), t = i / 120; w.hits = []; if (t - last > .06 && v > (0)) { last = t; c++; } } }
    if (w.fallen) break; out.push(c);
  }
  console.log('seed', String(seed).padEnd(5), out.join(' '));
}
