// Stones and physics. Shared by the page and by the level checker (check.js).
// World: pixels, y grows downwards, (0,0) is the middle of the ground line.
const PACK = globalThis.PACK || null;    // another set on the same engine (packs/…): pictures and words. None = the stones
const FACE = globalThis.FACE || { col: /^#[0-9a-f]{6}$/i.test((globalThis.MY || {}).stone) ? globalThis.MY.stone : '#A9B0A4', deco: [['belt', [[-.5, -1.6], [-.42, -.3], [-.52, .4], [-.4, 1.6]], 22], ['spot', .5, -.2, .04, .07]] };      // how the big stone at the bottom is painted. Its form never changes: links to towers depend on it
const PX = 100;                       // pixels in one physics metre

const signPow = (v, p) => Math.sign(v) * Math.abs(v) ** p;
function centre(q) {
  let a = 0, x = 0, y = 0;
  q.forEach(([x0, y0], i) => { const [x1, y1] = q[(i + 1) % q.length], k = x0 * y1 - x1 * y0; a += k; x += (x0 + x1) * k; y += (y0 + y1) * k; });
  return [x / (3 * a), y / (3 * a)];
}
// A pebble: rounded outline w x h; n = squareness, bend = ends up, taper = one end thicker, lump = unevenness
function pebble({ w, h, n = 2.5, bend = 0, taper = 0, lump = 0, ph = 0 }) {
  const N = 96, out = [];
  for (let i = 0; i < N; i++) {
    const a = i / N * 2 * Math.PI, x = signPow(Math.cos(a), 2 / n), y = signPow(Math.sin(a), 2 / n);
    const r = 1 + lump * Math.sin(2 * a + ph) + lump * .6 * Math.sin(3 * a + ph * 1.7);
    out.push([x * w / 2 * r, y * h / 2 * r * (1 + taper * x) - bend * x * x]);
  }
  return out;
}
// An arch: thick rounded bow, radius R, thickness t; flip = legs up
const thick = (d, a) => d.t / 2 * (1 + (d.lean || 0) * Math.cos(a));
function archPts(d) {
  const { R, flip } = d, a0 = .12, out = [], s = flip ? -1 : 1, K = 30;
  const p = (a, d) => [Math.cos(a) * d, s * Math.sin(a) * d];
  const at = i => Math.PI + a0 + (Math.PI - 2 * a0) * i / K;
  for (let i = 0; i <= K; i++) out.push(p(at(i), R + thick(d, at(i))));
  const cap = b => { const r = thick(d, b); for (let i = 1; i < 24; i++) { const z = Math.PI * i / 24; out.push([R * Math.cos(b) + r * Math.cos(b + z), s * (R * Math.sin(b) + r * Math.sin(b + z))]); } };
  cap(2 * Math.PI - a0);
  for (let i = K; i >= 0; i--) out.push(p(at(i), R - thick(d, at(i))));
  { const b = Math.PI + a0, r = thick(d, b); for (let i = 1; i < 24; i++) { const z = Math.PI + Math.PI * i / 24; out.push([R * Math.cos(b) + r * Math.cos(b + z), s * (R * Math.sin(b) + r * Math.sin(b + z))]); } }
  return out;
}
function makeShape(d) {
  const outer = d.R ? archPts(d) : pebble(d), under = Math.max(...outer.map(p => p[1])) * (d.sit || 1);
  const cut = q => q.map(([x, y]) => [x, Math.min(y, under)]);      // sit: a worn flat spot underneath
  let raw = cut(outer);
  if (d.sit) for (let r = 0; r < 14; r++) raw = raw.map((p, i) => { const a = raw.at(i - 1), b = raw[(i + 1) % raw.length]; const u = Math.max(0, Math.min(1, (p[1] / under - .36) / .3)) / 4; return [p[0] + (a[0] - 2 * p[0] + b[0]) * u, p[1] + (a[1] - 2 * p[1] + b[1]) * u]; });   // no sharp corners, and no seam where the smoothing begins
  const c = centre(raw);
  const pts = raw.map(([x, y]) => [x - c[0], y - c[1]]);
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const parts = [];
  if (d.R) {                          // arch: wedges around the bow
    const s = d.flip ? -1 : 1, a0 = .12 - Math.asin(Math.min(.9, d.t / 2 / d.R)) * .8, M = 7;
    for (let i = 0; i < M; i++) {
      const A = Math.PI + a0 + (Math.PI - 2 * a0) * i / M, B = Math.PI + a0 + (Math.PI - 2 * a0) * (i + 1) / M;
      const u = thick(d, A), v = thick(d, B);
      parts.push(cut([[A, d.R + u], [B, d.R + v], [B, d.R - v], [A, d.R - u]].map(([a, q]) => [Math.cos(a) * q, s * Math.sin(a) * q])).map(([x, y]) => [x - c[0], y - c[1]]));
    }
  } else if (d.bend) {                // bent pebble: vertical slices
    const M = 9, N = pts.length, at = i => pts[(i + N) % N];
    for (let k = 0; k < M; k++) {
      const i0 = Math.round(k * N / 2 / M), i1 = Math.round((k + 1) * N / 2 / M);
      const v = [at(i0), at(i1), at(-i1), at(-i0)];
      parts.push(v.filter((p, i) => v.every((q, j) => j >= i || Math.hypot(p[0] - q[0], p[1] - q[1]) > 2)));
    }
  } else for (const from of [0, 48])   // upper and lower half, 12 corners each (the engine's limit)
    parts.push(Array.from({ length: 12 }, (_, i) => pts[(from + Math.round(i * 48 / 11)) % 96]));
  return { ...d, pts, parts, w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys), top: -Math.min(...ys), low: Math.max(...ys) };
}

// deco: ['band', side, points, colour] | ['vein', points] | ['spot', x, y, rx, ry] | ['belt', points, width] in half-sizes
const BREED = {
  base:  { w: 430, h: 215, n: 2.9, taper: .04, lump: .015, ph: .8, ...FACE },
  flat:  { w: 350, h: 84, n: 2.9, taper: -.04, lump: .01, ph: 1, col: '#B98D78', deco: [['band', 'left', [[-.7, -1.4], [-.62, 0], [-.72, 1.4]], '#CDA692'], ['vein', [[.1, 1.3], [.4, .2], [.75, .1], [1.1, -.3]]]] },
  slab:  { w: 290, h: 98, n: 2.7, taper: -.08, lump: .02, ph: 2, col: '#3E5661', deco: [['band', 'left', [[-.75, -1.3], [-.55, -.2], [-.75, .4], [-.6, 1.3]], '#86A9B1'], ['spot', .5, .1, .06, .1]] },
  oval:  { sit: .92, w: 230, h: 118, n: 2.4, taper: .06, lump: .02, ph: 4, col: '#A7AFBC', deco: [['vein', [[-.5, 1.2], [-.1, .3], [.35, -.1], [.6, -1.2]]], ['spot', -.5, -.3, .09, .13], ['spot', -.3, -.05, .035, .06], ['spot', .55, .3, .075, .12]] },
  dish:  { w: 300, h: 88, n: 2.9, bend: 30, col: '#D3C3A6', deco: [['belt', [[.3, -1.6], [.4, -.3], [.28, .4], [.42, 1.6]]], ['vein', [[-.64, .1], [-.3, .27], [.05, .32]]]] },
  round: { sit: .87, w: 168, h: 160, n: 2.1, lump: .02, ph: 1, col: '#7E8FA0', deco: [['band', 'down', [[-1.2, .3], [-.3, .45], [.4, .1], [1.2, .2]], '#97A7B6'], ['spot', .2, -.45, .08, .08]] },
  egg:   { sit: .93, w: 146, h: 196, n: 2.25, lump: .02, ph: 2.5, col: '#8FA08F', deco: [['band', 'up', [[-1.2, -.2], [-.2, 0], [.4, -.4], [1.2, -.5]], '#A9B7A6'], ['spot', .1, .45, .09, .06]] },
  arch:  { R: 74, t: 76, col: '#50707B', deco: [['band', 'right', [[.3, -2], [.4, 0], [.3, 2.5]], '#6C8C95']] },
  cup:   { sit: .93, R: 74, t: 76, flip: true, col: '#B98D78', deco: [['band', 'left', [[-.3, -2], [-.4, 0], [-.3, 2.5]], '#CDA692']] },
};
const dice = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ a >>> 15, a | 1); t = (t + Math.imul(t ^ t >>> 7, t | 61)) ^ t; return ((t ^ t >>> 14) >>> 0) / 2 ** 32; }; };
function tint(hex, dh, ds, dl) {      // the same colour family, another stone
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m; let l = (M + m) / 2, h = !d ? 0 : M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4, c = !d ? 0 : d / (1 - Math.abs(2 * l - 1));
  h = (h / 6 + dh + 1) % 1; c = Math.min(1, Math.max(0, c * (1 + ds))); l = Math.min(.9, Math.max(.2, l + dl)); const q = c * Math.min(l, 1 - l);
  return '#' + [0, 8, 4].map(n => { const k = (n + h * 12) % 12; return Math.round(255 * (l - q * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }).join('');
}
// No two stones are the same: twelve of every breed, counted beforehand. Number 0 is the breed itself
const KIN = PACK ? PACK.kin : 12, KINDS = ['flat', 'slab', 'oval', 'dish', 'round', 'egg', 'arch', 'cup'];
const within = (p, x, y) => { let r = false; p.forEach(([a, b], i) => { const [c, d] = p.at(i - 1); if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) r = !r; }); return r; };
function born(kind, i) {
  const B = BREED[kind]; if (!i) return makeShape(B);
  const R = dice(KINDS.indexOf(kind) * 977 + i * 131 + 5), by = v => (R() * 2 - 1) * v, d = { ...B }, side = R() < .5 ? -1 : 1;
  if (B.R) { d.R = B.R * (1 + by(.13)); d.t = B.t * (1 + by(.16)); d.lean = by(.2); }
  else { d.w = B.w * (1 + by(.15)); d.h = B.h * (1 + by(.13)); d.n = Math.max(2.05, (B.n || 2.5) + by(.35)); d.taper = side * (B.taper || 0) + by(.05); d.lump = (B.lump || 0) + .006 + R() * .016; d.ph = R() * 6.28; if (B.bend) d.bend = B.bend * (1 + by(.25)); }
  const dh = by(.03), ds = by(.22), dl = by(.055), paint = c => tint(c, dh, ds, dl); d.col = paint(B.col);
  const W = B.R ? d.R + d.t / 2 : d.w / 2, H = B.R ? 70 : d.h / 2, turn = { left: 'right', right: 'left' }, band = B.deco.find(q => q[0] === 'band'), out = [], lines = [];
  const wave = q => { const m = q.map(([x, y]) => [side * x + by(.08), y + by(.08)]); return side < 0 && q[0][0] < -1 ? m.reverse() : m; }, put = (what, q, ...more) => { out.push([...what, q, ...more]); lines.push(...q); };
  const light = band ? band[3] : tint(B.col, 0, 0, .07), lying = band && !turn[band[1]], striped = R() < (lying ? .6 : .72);      // a lying stripe takes the whole stone, no second line over it
  if (striped) put(['band', !band ? side < 0 ? 'left' : 'right' : side < 0 && turn[band[1]] || band[1]], wave(band ? band[2] : [[.5, -2], [.62, 0], [.48, 2]]), paint(light));
  const away = side * (band && band[1] === 'left' ? 1 : -1);      // the half without the stripe
  if (R() < .27) {                    // a white vein: any breed may have it, about one stone in four, away from the stripe
    const at = striped && !lying ? away * (.1 + R() * .28) : by(.42), x = (B.R ? Math.max(-.1, Math.min(.1, at)) : at) - 12 / W, lean = by(.16), y = B.R ? (kind === 'arch' ? -1 : 1) : 0;
    put(['belt'], y ? [[x, 1.8 * y], [x + .06 + lean * .4, .9 * y], [x - .03, .2 * y], [x, -.2 * y]] : [[x - lean, -1.6], [x + .09 - lean * .3, -.3], [x - .03 + lean * .3, .4], [x + .08 + lean, 1.6]], 14 + R() * 14);
  }
  else if (!B.R && !(striped && lying) && (!striped || R() < .55)) {
    const x = away * (striped ? .2 + R() * .12 : R() * .3), y = by(.2), VEINS = [[[-.45, 1.4], [-.1, .35], [.25, .05], [.6, -1.4]], [[-.55, 1.4], [-.3, .1], [.2, -.1], [.5, .5], [.62, 1.4]], [[-.6, -.1], [-.2, .15], [.2, .05]]];
    put(['vein'], VEINS[['egg', 'round', 'oval'].includes(kind) ? 0 : Math.floor(R() * 3)].map(([u, v]) => [x + side * u * .8, v + y]));
  } else if (B.R && !striped) { const a = by(.18); put(['vein'], kind === 'arch' ? [[a, -1.7], [a + .06, -.95], [a - .03, .1]] : [[a, 1.7], [a + .06, .95], [a - .03, .1]]); }
  const trail = []; for (let n = 1; n < lines.length; n++) for (let u = 0; u < 1; u += .1) trail.push([0, 1].map(c => (lines[n - 1][c] + (lines[n][c] - lines[n - 1][c]) * u) * (c ? H : W)));
  const rim = makeShape({ ...d, deco: [] }).pts, marks = [];                   // specks keep away from the lines, from each other and from the edge
  for (let n = Math.floor(R() * 4), tries = 0; n > 0 && tries < 60; tries++) {
    const r = 5 + R() * 8, x = by(.62) * W, y = B.R ? (kind === 'arch' ? -1 : 1) * (.42 + by(.16)) * H : by(.42) * H; if (rim.some(q => Math.hypot(q[0] - x, q[1] - y) < r + 11) || trail.some(q => Math.hypot(q[0] - x, q[1] - y) < r + 13 || out.some(o => o[0] === 'belt') && Math.hypot(q[0] + 24 - x, q[1] - y) < r + 13) || marks.some(q => Math.hypot(q[0] - x, q[1] - y) < r + q[2] + 9)) continue;
    marks.push([x, y, r]); out.push(['spot', x / W, y / H, r / W, r * .8 / H]); n--;
  }
  d.deco = out; const s = makeShape(d);
  // Lines of an arch or a cup run right through to the hollow: the end goes on until it is well outside the stone
  if (B.R) for (const o of out) if (o[0] !== 'spot' && o[0] !== 'band') {
    const q = o[1], n = q.length - 1, dir = Math.sign(q[n][1] - q[0][1]), xs = o[0] === 'belt' ? [0, o[2] / 2, o[2]] : [0], x = q[n][0] * s.w / 2; let y = q[n][1] * s.h / 2;
    const free = v => xs.every(u => !within(s.pts, x + u, v)); while (!(free(y) && free(y + dir * 9) && free(y + dir * 18)) && Math.abs(y) < 400) y += dir * 3;
    q[n] = [q[n][0], (y + dir * 18) / (s.h / 2)];
  }
  return s;
}
const STONES = { base: makeShape(BREED.base) }; for (const k of KINDS) for (let i = 0; i < KIN; i++) STONES[i ? k + i : k] = PACK ? makeShape(BREED[k]) : born(k, i);


// The endless row of stones. One number (seed) gives the same row to me and to my friend.
const EASY = ['flat', 'slab', 'dish', 'oval'], ODD = ['round', 'egg', 'arch', 'cup'];
// Editions of the set. A link remembers its edition, so towers already sent never change.
// To take ugly stones out: ADD a line with their names (they add up with nothing, write the whole list), here and in server.py. Never edit an old line
const OUT = PACK ? PACK.out : [null, []], ED = OUT.length - 1;      // 0: the first eight stones without relatives; 1: all 96
function row(seed, ed = ED) {
  const S = dice(seed ^ 0x5EED), bags = {}, kin = k => {      // relatives come from a shuffled bag: none comes back until all have been
    if (!ed) return k; let b = bags[k]; if (!b || !b.length) { b = bags[k] = Array.from({ length: KIN }, (_, i) => i ? k + i : k).filter(q => !OUT[ed].includes(q)); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(S() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } }
    return b.pop(); };
  const R = dice(seed), out = [], names = [];         // begins with three easy ones; never two odd ones or two equal ones in a row
  return i => { while (out.length <= i) { const last = out.at(-1), odd = out.length > 2 && !ODD.includes(last) && R() < .55, set = (odd ? ODD : EASY).filter(k => k !== last); const k = set[Math.floor(R() * set.length)]; out.push(k); names.push(kin(k)); } return names[i]; };
}

class World {
  constructor() {
    this.w = new planck.World({ gravity: { x: 0, y: 21 }, allowSleep: true });
    this.bodies = []; this.hits = []; this.fallen = false;
    const g = this.w.createBody();
    g.createFixture(new planck.Box(40, .5, { x: 0, y: .5 }), { friction: .8 });
    g.stone = null; this.ground = g;
    this.add('base', 0, -STONES.base.low, true);
    // A knock is a meeting of two stones at speed. Not the force between them: that is the weight of the tower, it never stops
    this.time = 0; const met = new Map();
    this.w.on('begin-contact', c => {
      const m = c.getWorldManifold(null); if (!m || !m.points.length) return; const a = c.getFixtureA().getBody(), b = c.getFixtureB().getBody(), p = m.points[0];
      const u = a.getLinearVelocityFromWorldPoint(p), v = b.getLinearVelocityFromWorldPoint(p), hit = Math.abs((u.x - v.x) * m.normal.x + (u.y - v.y) * m.normal.y);
      const pair = [this.bodies.indexOf(a), this.bodies.indexOf(b)].sort().join(), last = met.get(pair) ?? -9; if (hit > .45 && this.time - last > .18) { met.set(pair, this.time); this.hits.push(hit); }
    });
    this.w.on('post-solve', c => {
      const a = c.getFixtureA().getBody(), b = c.getFixtureB().getBody();
      const other = a === g ? b : b === g ? a : null;
      if (other && !other.isBase) this.fallen = true;
    });
  }
  add(kind, x, y, fixed) {
    const s = STONES[kind], b = this.w.createBody({ type: fixed ? 'static' : 'dynamic', position: { x: x / PX, y: y / PX }, angularDamping: 2.2, linearDamping: .05 });
    for (const p of s.parts) b.createFixture(new planck.Polygon(p.map(([a, c]) => ({ x: a / PX, y: c / PX }))), { density: 1, friction: .8, restitution: .04 });
    b.kind = kind; b.stone = s; b.isBase = !!fixed; this.bodies.push(b); return b;
  }
  outline(b) { const p = b.getPosition(), a = b.getAngle(), c = Math.cos(a), s = Math.sin(a); return b.stone.pts.map(([x, y]) => [p.x * PX + x * c - y * s, p.y * PX + x * s + y * c]); }
  // y where a level stone dropped at x first touches the tower; null when nothing is under it
  restY(kind, x) {
    let best = Infinity; const s = STONES[kind];
    const edge = (pts, X, low) => { let r = null; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; if ((p[0] <= X) !== (q[0] <= X)) { const y = p[1] + (X - p[0]) / (q[0] - p[0]) * (q[1] - p[1]); if (r === null || (low ? y > r : y < r)) r = y; } }); return r; };
    for (const b of this.bodies) {
      const o = this.outline(b);
      for (let u = -s.w / 2; u <= s.w / 2; u += 5) { const lo = edge(s.pts, u, true), hi = edge(o, x + u, false); if (lo !== null && hi !== null) best = Math.min(best, hi - lo); }
    }
    return best === Infinity ? null : best;
  }
  drop(kind, x, gap = 26) { const y = this.restY(kind, x); return y === null ? null : this.add(kind, x, y - gap); }
  topY() { let t = 0; for (const b of this.bodies) for (const p of this.outline(b)) t = Math.min(t, p[1]); return t; }
  step() { this.time += 1 / 120; this.w.step(1 / 120, 10, 6); }
  calm() { return this.bodies.every(b => b.isBase || (b.getLinearVelocity().length() < .06 && Math.abs(b.getAngularVelocity()) < .06)); }
}
if (typeof module !== 'undefined') module.exports = { World, STONES, KINDS, KIN, ED, row, PX };
