// Every stripe, white vein and long line must run from edge to edge: its ends lie outside the stone, never stop just short of the rim
global.planck = require('../src/planck.min.js'); const { STONES } = require('../src/core.js');
const inside = (p, [x, y]) => { let r = false; p.forEach(([a, b], i) => { const [c, d] = p.at(i - 1); if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) r = !r; }); return r; };
const rim = (p, [x, y]) => { let m = 1e9; p.forEach(([a, b], i) => { const [c, d] = p[(i + 1) % p.length], t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2 || 1))); m = Math.min(m, Math.hypot(a + (c - a) * t - x, b + (d - b) * t - y)); }); return m; };
let bad = 0;
for (const [name, s] of Object.entries(STONES)) for (const d of s.deco) {
  if (d[0] === 'spot') { const q = [d[1] * s.w / 2, d[2] * s.h / 2], r = d[3] * s.w / 2; if (!inside(s.pts, q) || rim(s.pts, q) < r + 5) { bad++; console.log(name, 'speck on the rim'); } continue; }
  const q = (d[0] === 'band' ? d[2] : d[1]).map(([x, y]) => [x * s.w / 2, y * s.h / 2]), ends = [q[0], q.at(-1)]; if (d[0] === 'belt') ends.push(...ends.map(([x, y]) => [x + (d[2] || 24), y]));
  ends.forEach((e, i) => { const deep = inside(s.pts, e) ? rim(s.pts, e) : -1; if (d[0] === 'vein' ? deep >= 0 && deep < 14 : deep >= 0) { bad++; console.log(name, d[0], 'end', i, 'inside by', Math.round(deep)); } });
}
console.log('bad', bad);
