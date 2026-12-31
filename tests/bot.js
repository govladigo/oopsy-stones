// How high does a person get? A bot aims at the middle of the top stone and misses a little.
global.planck = require('../src/planck.min.js'); const { World, STONES, row, PX } = require('../src/core.js');
const N = +process.argv[2] || 60; let s0 = 7; const R = () => (s0 = (s0 * 1664525 + 1013904223) >>> 0) / 2 ** 32, G = () => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(6.283 * R());
function play(seed, miss, smart) {
  const w = new World(), at = row(seed, +(process.env.E||1)); let n = 0;
  for (; n < 60; n++) {
    const top = w.bodies.at(-1), cx = top.getPosition().x * PX, k = at(n); let x = cx;
    if (smart) {                      // looks for a flat place near the centre of mass of the tower
      let best = 1e9; const m = w.bodies.slice(1), c = m.length ? m.reduce((a, b) => a + b.getPosition().x * PX, 0) / m.length : 0;
      for (let u = cx - 90; u <= cx + 90; u += 15) { const y0 = w.restY(k, u); if (y0 === null) continue; const l = w.restY(k, u - 14), r = w.restY(k, u + 14); if (l === null || r === null) continue; const v = Math.abs(l - r) * 3 + Math.abs(u - cx) * .5 + Math.abs(u - c * .5) * .4; if (v < best) { best = v; x = u; } }
    }
    x += G() * miss; const y = w.restY(k, x); if (y === null) return n; w.add(k, x, y - 26);
    let c = 0, i = 0; for (; i < 120 * 4 && !w.fallen; i++) { w.step(); c = w.calm() ? c + 1 : 0; if (c > 54) break; }
    if (w.fallen) return n;
  }
  return n;
}
for (const [name, miss, smart] of [['hasty, misses by 25', 25, 0], ['plain, 12', 12, 0], ['careful, 12', 12, 1], ['very careful, 5', 5, 1]]) {
  const a = Array.from({ length: N }, (_, i) => play(1000 + i * 77, miss, smart)).sort((p, q) => p - q);
  console.log(name.padEnd(22), 'median', a[N >> 1], ' worst 10%', a[N / 10 | 0], ' best 10%', a[N * .9 | 0], ' max', a[N - 1], ' fell on 1st', a.filter(v => !v).length);
}
