// Back must give a tower that stands. A bot builds, every settled tower is rebuilt from its numbers and watched for 8 seconds, as in ui.js
global.planck = require('../src/planck.min.js'); const { World, row, PX } = require('../src/core.js');
const N = +process.argv[2] || 60; let s0 = 7, seen = 0, bad = 0, slow = 0, high = 0; const R = () => (s0 = (s0 * 1664525 + 1013904223) >>> 0) / 2 ** 32;
const build = s => { const w = new World(); for (const [k, x, y, a] of s) w.add(k, x, y).setAngle(a); return w; };
function holds(s) { const w = build(s); for (let i = 0; i < 960; i++) { w.step(); if (w.fallen) return false; } return s.every(([, x, y, a], i) => { const b = w.bodies[i + 1], p = b.getPosition(); return Math.hypot(p.x * PX - x, p.y * PX - y) < 8 && Math.abs(b.getAngle() - a) < .05; }); }
for (let g = 0; g < N; g++) {
  const w = new World(), at = row(1000 + g * 77);
  for (let n = 0; n < 30; n++) {
    const x = w.bodies.at(-1).getPosition().x * PX + (R() - .5) * 24, k = at(n), y = w.restY(k, x); if (y === null) break; w.add(k, x, y - 26);
    let c = 0; for (let i = 0; i < 420 && !w.fallen; i++) { w.step(); c = w.calm() ? c + 1 : 0; if (c > 48) break; } if (w.fallen) break;
    const snap = w.bodies.slice(1).map(b => { const p = b.getPosition(); return [b.kind, p.x * PX, p.y * PX, b.getAngle()]; }), t = Date.now(); seen++; if (!holds(snap)) bad++; slow = Math.max(slow, Date.now() - t); high = Math.max(high, n + 1);
  }
}
console.log(`towers ${seen}, the highest ${high}, would creep away ${bad} (then Back takes one more stone off), the longest check ${slow} ms`);
