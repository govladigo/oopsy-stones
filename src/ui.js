// Sleeping Stones: one endless tower. Drawing, dragging, camera, sound, and the tower that goes to a friend.
const GAME = PACK ? PACK.game : { key: 'stones', one: 'stone', many: 'stones', picks: ['More kinds of stones', 'Harder', 'Easier', 'Make it clearer'], calm: 'stack the stones and breathe' };      // key = address, words
const VOTE_URL = window.SITE_API || '';  // the counter on oopsy.world; empty in a plain file = nothing is stored
const MY = PACK ? null : window.MY || null;      // settings.js: a copy of the game with somebody's own name. None = oopsy.world itself
const TRY = !VOTE_URL && !(MY && /^https?:$/.test(location.protocol));      // opened from a disk or a test copy: "Send" shows right here what the friend will see
let dev = '';                         // the same random device number as in the other game, no personal data
if (VOTE_URL) { try { dev = localStorage.getItem('fifty-dev') || ''; } catch {} if (!dev) { dev = [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join(''); try { localStorage.setItem('fifty-dev', dev); } catch {} } }
const ASKED = new URLSearchParams(location.search), SRC = ASKED.get('s') || '';
const HOME = VOTE_URL ? '/' + GAME.key : location.pathname, tail = (t, b) => t ? '?t=' + t + (b ? '&b=' + b : '') : '';      // t = the tower, b = how many times it was taken back
const address = (t = '', b = 0) => { if (!TRY) history.replaceState(null, '', HOME + tail(t, b)); };  // a copied address opens this game, and a challenge stays a challenge
const mem = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch {} return null; };
const count = (ev, n = 0) => { if (VOTE_URL && !mem('oopsy-me')) try { fetch(VOTE_URL, { method: 'POST', keepalive: true, body: JSON.stringify({ dev, ev, n, src: SRC, tz: Intl.DateTimeFormat().resolvedOptions().timeZone }) }).catch(() => {}); } catch {} };
const INK = '#2B2635', look = () => AIR.now, $ = id => document.getElementById(id);
const cv = $('c'), screen_ = cv.getContext('2d'), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
let g = screen_; const pen = c => { g = c; };
const W = 1080; let H = 1920, k = 1, ox = 0, groundY = 1240, trayY = 1600;
let state = 'play', t = 0, tState = 0, world, seed = 0, ed = ED, at_ = null, next = 0, queue = [], drag = null, waiting = null, calmFor = 0, n = 0, cam = 0, zoom = 1, small = 0, show = 0, touched = false, lastHit = 0;
let friend = null, snap = [], past = [], backs = 0; const BACKS = 3;      // past[n] = the tower when n stones lay on it

function size() {
  const w = innerWidth, h = innerHeight, d = Math.min(3, devicePixelRatio || 1);
  H = Math.max(1780, Math.min(2340, W * h / w));
  k = Math.min(w / W, h / H); ox = (w - W * k) / 2;
  cv.width = w * d; cv.height = h * d; g.setTransform(k * d, 0, 0, k * d, ox * d, 0);
  groundY = H - 615; trayY = H - 262;
  document.documentElement.style.setProperty('--k', k); $('ui').style.cssText = `left:${ox}px;width:${W * k}px;height:${H * k}px`; $('how').style.left = (W / 2 + signW() / 2 + letter() * .2) * k + 'px';
}
function go(s) { state = s; tState = t; $('ui').dataset.state = s; if (s !== 'over') $('box').hidden = true; }

// ---------- the row: one stone in hand, two more to be seen ----------
const SLOT = (i, kind) => { const fit = (z, w) => Math.min(z, w / STONES[kind].w); return [{ x: 540, y: trayY, s: 1, a: 1 }, { x: 274, y: trayY, s: fit(.555, 150), a: .6 }, { x: 112, y: trayY, s: fit(.43, 116), a: .35 }][i] || { x: -160, y: trayY, s: .35, a: 0 }; };
function fill() { while (queue.length < 3) { const kind = at_(next++); queue.push({ kind, ...SLOT(3, kind) }); } }
function start(s, e = ED) {
  seed = s; ed = e; at_ = row(seed, ed); next = 0; queue = []; fill(); world = new World(); n = 0; cam = 0; zoom = 1; small = 0; show = 0; snap = []; past = [[]]; backs = 0; drag = waiting = held = null; bee = null; beeAt = 3 + Math.floor(Math.random() * 3); quiet = 0; buzz(0);
  go('play'); buttons(); score();
}
const fresh = () => { friend = null; address(); start((Math.random() * 2 ** 31) | 0); };
// ---------- Back: only after a fall, three times a game. The tower stands as before and the same stone comes again ----------
const build = s => { const w = new World(); for (const [kind, x, y, a] of s) w.add(kind, x, y).setAngle(a); return w; };
function holds(s) {                   // eight seconds ahead: a tower that would creep away by itself is not given back
  const w = build(s); for (let i = 0; i < 960; i++) { w.step(); if (w.fallen) return false; }
  return s.every(([, x, y, a], i) => { const b = w.bodies[i + 1], p = b.getPosition(); return Math.hypot(p.x * PX - x, p.y * PX - y) < 8 && Math.abs(b.getAngle() - a) < .05; });
}
function back() {
  if (state !== 'over' || backs >= BACKS || !n) return; backs++; while (n && !holds(past[n])) n--;      // it may have fallen late, then one more stone is taken off
  snap = past[n]; past.length = n + 1; world = build(snap); next = n; queue = []; fill(); drag = waiting = held = null; bee = null; quiet = calmFor = owed = show = 0; beeAt = Math.max(beeAt, n + 2);
  go('play'); buttons(); score(); [587, 494, 392].forEach((f, i) => tone(f, .07, .5, 'sine', i * .1));
}
const again = () => friend ? start(friend.seed, friend.ed) : fresh();       // a friend's challenge keeps the same stones

// ---------- words ----------
function say(s, big = '') { const e = $('say'); if (e.textContent === s && e.className === big) return; e.textContent = s; e.className = big; e.style.animation = 'none'; e.offsetWidth; e.style.animation = ''; }
const many = v => v + ' ' + (v === 1 ? GAME.one : GAME.many);
function score() {
  say(n ? many(n) : '');              // no records and no slogans: only how many stones lie, small. The stone itself shows what to do
  $('sub').textContent = friend ? n > friend.n ? 'You beat your friend!' : 'friend ' + friend.n : '';
}
const steps = b => b ? b + (b === 1 ? ' step back' : ' steps back') : '';
function buttons(main, fn, send, small, undo) {      // light round buttons in a row: Again, Back, Send. The first screen of a friend has one word, Play
  const left = BACKS - backs, one = main === 'Play'; $('btns').hidden = !main; $('btns').classList.toggle('one', one); $('main').querySelector('span').textContent = main || ''; $('back').hidden = !undo; $('back').querySelector('span').textContent = `Back, ${left} left`; $('send').hidden = !send; $('new').hidden = !small;
  const from = performance.now(), safe = f => () => { if (performance.now() - from > 350) { wake(); pluck(660); f(); } };      // the tap that dropped a stone must not press a button
  $('main').onclick = main ? safe(fn) : null; $('send').onclick = safe(share); $('new').onclick = safe(fresh); $('back').onclick = safe(back);
}

// ---------- the tower in a link: seed, edition of the stones, then x, y and angle of every stone, two signs for each number ----------
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', two = v => { v = Math.max(0, Math.min(4095, Math.round(v))); return ABC[v >> 6] + ABC[v & 63]; };
const pack = () => seed.toString(36) + (ed ? '-' + ed : '') + '.' + snap.slice(0, 40).map(([, x, y, a]) => two(x + 2048) + two(-y) + two(((a / 6.28319 % 1) + 1) % 1 * 4096)).join('');
function unpack(s) {
  const m = /^([0-9a-z]{1,6})(?:-([1-9]))?\.((?:[\w-]{6}){1,40})$/.exec(s || ''); if (!m) return null;
  const e = +(m[2] || 0), q = parseInt(m[1], 36); if (e > ED) return null; const f = row(q, e), num = i => ABC.indexOf(m[3][i]) * 64 + ABC.indexOf(m[3][i + 1]), out = [];
  for (let i = 0; i < m[3].length / 6; i++) out.push([f(i), num(i * 6) - 2048, -num(i * 6 + 2), num(i * 6 + 4) / 4096 * 6.28319]);
  return q < 2 ** 31 ? { seed: q, ed: e, n: out.length, snap: out } : null;
}
async function share() {
  const code = snap.length ? pack() : '', url = (VOTE_URL || MY ? location.origin + HOME : 'https://oopsy.world/' + GAME.key) + tail(code, backs), text = code ? `🎮 I stacked ${many(snap.length)}. Same ${GAME.many} for you, can you beat me?` : '🎮 A tiny calm game: ' + GAME.calm;
  count('share', Math.min(snap.length, 99));
  if (TRY) { if (code) { meet({ ...unpack(code), b: backs }); toast('Test: your friend sees this'); } else toast(`Stack a ${GAME.one} first`); return; }
  if (navigator.share) { try { await navigator.share({ text, url }); } catch {} return; }
  try { await navigator.clipboard.writeText(text + ' ' + url); toast('Link copied'); } catch { prompt('Copy the link', url); }
}
let gone; function toast(s) { const e = $('toast'); e.textContent = s; e.hidden = false; clearTimeout(gone); gone = setTimeout(() => { e.hidden = true; }, 2200); }
function meet(f) { friend = f; drag = bee = null; buzz(0); go('friend'); say('Your friend’s tower', 'big'); $('sub').textContent = many(f.n) + (f.b ? ' · ' + steps(f.b) : '') + `\nSame ${GAME.many} for you.\nCan you beat it?`; buttons('Play', () => start(f.seed, f.ed)); }

// ---------- drawing ----------
const line = (q, close) => { g.beginPath(); q.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (close) g.closePath(); };
function curve(p) {                   // smooth line through points
  const a = [[2 * p[0][0] - p[1][0], 2 * p[0][1] - p[1][1]], ...p, [2 * p.at(-1)[0] - p.at(-2)[0], 2 * p.at(-1)[1] - p.at(-2)[1]]], out = [];
  for (let i = 1; i < a.length - 2; i++) for (let s = 0; s < 1; s += .1) out.push([0, 1].map(c => .5 * (2 * a[i][c] + (a[i + 1][c] - a[i - 1][c]) * s + (2 * a[i - 1][c] - 5 * a[i][c] + 4 * a[i + 1][c] - a[i + 2][c]) * s * s + (3 * a[i][c] - a[i - 1][c] - 3 * a[i + 1][c] + a[i + 2][c]) * s ** 3)));
  out.push(p.at(-1)); return out;
}
function stone(s, x, y, a = 0, z = 1) {
  if (PACK) return PACK.draw(g, STONES, s, x, y, a, z, world, W / 2, PX);
  const hw = s.w / 2, hh = s.h / 2, B = 900, scale = q => curve(q).map(([u, v]) => [u * hw, v * hh]);
  g.save(); g.translate(x, y); g.rotate(a); g.scale(z, z); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = INK;
  if (look().rim) { line(s.pts, true); g.save(); g.strokeStyle = look().rim; g.lineWidth = 13; g.stroke(); g.restore(); }      // a thin light around a stone at night
  g.save(); line(s.pts, true); g.fillStyle = s.col; g.fill(); g.clip();
  for (const d of s.deco) {
    g.lineWidth = 3;
    if (d[0] === 'spot') { g.beginPath(); g.ellipse(d[1] * hw, d[2] * hh, d[3] * hw, d[4] * hh, 0, 0, 7); g.fillStyle = 'rgba(255,255,255,.28)'; g.fill(); g.stroke(); continue; }
    if (d[0] === 'vein') { line(scale(d[1])); g.stroke(); continue; }
    if (d[0] === 'belt') { const q = scale(d[1]), r = q.map(([u, v]) => [u + (d[2] || 24), v]); line([...q, ...r.slice().reverse()], true); g.fillStyle = '#FBF6EA'; g.fill(); line(q); g.stroke(); line(r); g.stroke(); continue; }
    const q = scale(d[2]), e = q.at(-1), f = q[0];
    const rest = { up: [[B, -B], [-B, -B]], down: [[B, B], [-B, B]], left: [[-B, e[1]], [-B, f[1]]], right: [[B, e[1]], [B, f[1]]] }[d[1]];
    line([...q, ...rest], true); g.fillStyle = d[3]; g.fill(); line(q); g.stroke();
  }
  // shade on the lower right: light always comes from the same side
  const m = Math.min(s.w, s.h) * .11, lx = -m * .6, ly = -m, dx = lx * Math.cos(-a) - ly * Math.sin(-a), dy = lx * Math.sin(-a) + ly * Math.cos(-a);
  g.beginPath(); g.rect(-B, -B, 2 * B, 2 * B); s.pts.forEach(([u, v], i) => i ? g.lineTo(u + dx, v + dy) : g.moveTo(u + dx, v + dy)); g.closePath(); g.fillStyle = 'rgba(43,38,53,.2)'; g.fill('evenodd');
  g.restore(); line(s.pts, true); g.lineWidth = 6.5; g.stroke(); g.restore();
}
// where the stone will touch the tower: a pale outline there and a thin line down to it
// only what is seen counts: a stone does not go down past the mist
const under = s => { const y = world.restY(s.kind, s.x - W / 2); return y === null || cam + y > -20 ? null : y; };
function landing(s) {
  const rest = under(s); if (rest === null || s.y > groundY - 60) return;
  const q = STONES[s.kind], y = groundY + cam + rest, y0 = s.y + q.low + 14, y1 = y - q.top - 10; g.save(); g.strokeStyle = look().ink; g.lineCap = 'round';
  if (y1 > y0 + 16) { g.globalAlpha = .4; g.lineWidth = 5; g.setLineDash([1, 17]); g.beginPath(); g.moveTo(s.x, y0); g.lineTo(s.x, y1); g.stroke(); g.setLineDash([]); }
  if (y - s.y > 12) { g.translate(s.x, y); line(q.pts, true); g.globalAlpha = .3; g.fillStyle = q.col; g.fill(); g.globalAlpha = .55; g.lineWidth = 4; g.setLineDash([12, 12]); g.stroke(); }
  g.restore();
}
const ease = u => (u = Math.min(1, Math.max(0, u)), u * u * (3 - 2 * u));
const plinth = y => { const q = g.globalAlpha; g.globalAlpha = q * .16; g.fillStyle = look().ink; g.beginPath(); g.ellipse(W / 2, y + 5, 330, 9, 0, 0, 7); g.fill(); g.globalAlpha = q; };
// the whole tower, small, on the left: how much has already grown. Paler when a stone is carried over it
function whole() {
  const z = Math.min(.444, (groundY - 520) / Math.max(1, -world.topY())); g.save(); g.globalAlpha = small; g.translate(136, groundY); g.scale(z, z); g.translate(-W / 2, 0); plinth(0);
  for (const b of world.bodies) { const p = b.getPosition(); stone(b.stone, W / 2 + p.x * PX, p.y * PX, b.getAngle()); } g.restore();
}
// the address lives right under the tower: whoever makes a screenshot takes it along
// in somebody's own copy it is the owner's name. Where the game comes from stands at the very bottom (credit: false takes it away)
const NAME = MY ? String(MY.name || '').slice(0, 40) : PACK ? 'oopsy.world/' + GAME.key : 'oopsy.world', named = () => { g.font = `400 ${letter()}px Pop, sans-serif`; const w = g.measureText(NAME).width; return [w, Math.min(1, 720 / Math.max(1, w))]; }, signW = () => { const [w, z] = named(); return w * z; };
const letter = () => Math.max(42, 15 / k), sign = y => {
  const f = letter(), [, z] = named(); g.globalAlpha = 1; g.fillStyle = look().soft; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `400 ${f * z}px Pop, sans-serif`; g.fillText(NAME, W / 2 - f * .65, y);      // a little to the left: (i) stands on the right, together they are in the middle
};
function draw() {
  const L = -ox / k - 5, full = innerWidth / k + 10; g.globalAlpha = 1; AIR.draw(g, still ? 0 : t, t, L, full, Math.max(H, innerHeight / k));
  if (state === 'friend') {           // the whole tower of a friend, smaller if it is tall
    const gy = H - 510, z = Math.min(.92, (gy - 640) / (STONES.base.h - Math.min(...friend.snap.map(q => q[2])))); g.save(); g.translate(W / 2, gy); g.scale(z, z); g.translate(-W / 2, 0); plinth(0); stone(STONES.base, W / 2, -STONES.base.low);
    friend.snap.forEach(([kind, x, y, a], i) => { const u = still ? 1 : ease((t - tState - .15 - i * .07) / .22); if (u > 0) stone(STONES[kind], W / 2 + x, y - 160 * (1 - u), a); }); g.restore(); sign(gy + 98); return;
  }
  const G = groundY + cam, fog = cam > 1, main = g;
  if (fog) { if (mist.width !== cv.width || mist.height !== cv.height) { mist.width = cv.width; mist.height = cv.height; } const c = mist.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, mist.width, mist.height); c.setTransform(main.getTransform()); pen(c); }
  g.save(); g.translate(W / 2, G); g.scale(zoom, zoom); g.translate(-W / 2, -G); plinth(G);
  for (const b of world.bodies) { const p = b.getPosition(), y = G + p.y * PX; if (y < H + 200) stone(b.stone, W / 2 + p.x * PX, y, b.getAngle()); }
  g.restore();
  if (fog) {                          // the tower goes down into the mist: only the tower fades, the picture behind stays
    const y = groundY + 10, a = Math.min(1, cam / 90), q = g.createLinearGradient(0, y - 130, 0, y); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, `rgba(0,0,0,${a})`);
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = q; g.fillRect(L, y - 130, full, 130); g.fillStyle = `rgba(0,0,0,${a})`; g.fillRect(L, y - .5, full, H); g.globalCompositeOperation = 'source-over'; pen(main);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(mist, 0, 0); g.restore();
  }
  sign(groundY + 78);
  if (small > .02) whole();
  if (state === 'play') {
    g.fillStyle = look().tray; g.beginPath(); g.arc(540, trayY, 172, 0, 7); g.fill();
    for (let i = queue.length - 1; i >= 0; i--) { const s = queue[i]; if (s === drag || s.a < .02) continue; g.save(); g.globalAlpha = s.a; faded(s); g.restore(); }
  }
  drawBee();
  if (drag) { if (!drag.fly) landing(drag); stone(STONES[drag.kind], drag.x, drag.y, drag.tilt || 0, drag.s); }
}
// a half-clear stone is first drawn whole on its own sheet, otherwise its lines shine through each other
const sheet = document.createElement('canvas'), mist = document.createElement('canvas');
function faded(s) {
  if (s.a > .98) return stone(STONES[s.kind], s.x, s.y, s.tilt || 0, s.s);
  const q = STONES[s.kind], z = s.s * k * Math.min(3, devicePixelRatio || 1), w = Math.ceil((q.w + 40) * z), h = Math.ceil((q.h + 60) * z); if (sheet.width < w || sheet.height < h) { sheet.width = Math.max(w, sheet.width); sheet.height = Math.max(h, sheet.height); }
  const main = g, c = sheet.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, sheet.width, sheet.height); c.setTransform(z, 0, 0, z, w / 2, h / 2);
  pen(c); stone(q, 0, 0, s.tilt || 0); pen(main); g.drawImage(sheet, 0, 0, w, h, s.x - w / z * s.s / 2, s.y - h / z * s.s / 2, w / z * s.s, h / z * s.s);
}

// ---------- a small guest: a bumblebee. It only sits for a while on the top stone, the tower does not feel it ----------
let bee = null, beeAt = 2, quiet = 0;
const spot = b => { const p = world.outline(b); return p.reduce((a, q) => q[1] < a[1] ? q : a); };      // the highest point of a stone
function invite() { const s = Math.random() < .5 ? -1 : 1; bee = { do: 'in', t, s, x: W / 2 + s * (W / 2 + ox / k + 90), y: .3 * H, w: Math.random() * 6, face: -s }; bee.x0 = bee.x; bee.y0 = bee.y; beeAt = n + 6 + Math.floor(Math.random() * 4); quiet = 0; }
function leave() { if (!bee || bee.do === 'out') return; const s = bee.x < W / 2 ? -1 : 1; Object.assign(bee, { do: 'out', t, x0: bee.x, y0: bee.y, x1: W / 2 + s * (W / 2 + ox / k + 120), y1: Math.max(120, bee.y - 420), face: s }); }
function fly(dt) {
  if (state === 'play' && !drag && !waiting) quiet += dt; else quiet = 0;
  if (!bee) { if (!still && state === 'play' && n && !waiting && !show && (n >= beeAt || quiet > 25)) invite(); return; }
  const u = t - bee.t, top = world.bodies.at(-1), [px, py] = spot(bee.on || top), X = W / 2 + px * zoom, Y = groundY + cam + py * zoom - 15;
  if (bee.do !== 'out' && (state !== 'play' || drag && (drag.fly || Math.hypot(drag.x - bee.x, drag.y - bee.y) < 210))) return leave();
  if (bee.do === 'in') {              // comes in loops, wider at first, and touches down softly
    const q = Math.min(1, u / 3.6), e = ease(q), far = (1 - q) ** .7, nx = bee.x0 + (X - bee.x0) * e + Math.sin(u * 3.1 + bee.w) * 105 * far * Math.min(1, u), ny = bee.y0 + (Y - bee.y0) * e + (Math.sin(u * 4.7 + bee.w) * 62 - 70 * Math.sin(Math.PI * q)) * far * Math.min(1, u);
    if (Math.abs(nx - bee.x) > .8) bee.face = Math.sign(nx - bee.x); bee.x = nx; bee.y = ny; if (q === 1) { bee.do = 'sit'; bee.t = t; bee.on = top; bee.stay = 3.5 + Math.random() * 2; }
  } else if (bee.do === 'sit') { bee.x = X; bee.y = Y; if (u > bee.stay) leave(); }
  else { const q = Math.min(1, u / 2.6), e = q * q; bee.x = bee.x0 + (bee.x1 - bee.x0) * e + Math.sin(u * 4) * 46 * Math.min(1, u); bee.y = bee.y0 + (bee.y1 - bee.y0) * ease(q) + Math.sin(u * 6) * 24 * Math.min(1, u); if (q === 1) bee = null; }
  buzz(bee && bee.do !== 'sit' ? Math.min(1, u / .5) * (bee.do === 'in' ? .55 + .45 * Math.min(1, u / 3) : 1 - Math.min(1, u / 2.5)) : 0);
}
function drawBee() {
  if (!bee) return; const sit = bee.do === 'sit', b = sit ? Math.sin((t - bee.t) * 3) * .6 : 0; g.save(); g.translate(bee.x, bee.y - b); g.scale(bee.face, 1); if (!sit) g.rotate(-.12); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 3.5;
  if (sit) for (const x of [-9, 1, 11]) { g.beginPath(); g.moveTo(x, 11); g.lineTo(x + 2, 17); g.stroke(); }
  g.beginPath(); g.ellipse(0, 0, 25, 17.5, 0, 0, 7); g.fillStyle = '#F2BE45'; g.fill(); g.save(); g.clip(); g.fillStyle = INK; g.fillRect(-13, -20, 9, 40); g.fillRect(3, -20, 9, 40); g.fillStyle = '#FBF6EA'; g.fillRect(-28, -20, 9, 40); g.restore(); g.beginPath(); g.ellipse(0, 0, 25, 17.5, 0, 0, 7); g.stroke();
  g.beginPath(); g.arc(19, -4, 2.8, 0, 7); g.fillStyle = INK; g.fill(); g.lineWidth = 2.6; g.beginPath(); g.moveTo(20, -13); g.quadraticCurveTo(25, -23, 32, -22); g.stroke();
  const f = sit ? .16 * Math.max(0, Math.sin((t - bee.t) * 1.7)) : .55 * Math.sin(t * 74); for (const [x, a] of [[-3, -.75], [4, -.2]]) { g.save(); g.translate(x, -14); g.rotate(a + f); g.beginPath(); g.ellipse(0, -14, 8.5, 15, 0, 0, 7); g.fillStyle = 'rgba(255,255,255,.82)'; g.fill(); g.lineWidth = 2.8; g.stroke(); g.restore(); }
  g.restore();
}

// ---------- dragging ----------
const at = e => [(e.clientX - ox) / k, e.clientY / k];
let tap = null;                       // a short touch of an empty place turns the background over
cv.addEventListener('pointerup', e => { const p = tap; tap = null; if (p && p.id === e.pointerId && Math.hypot(e.clientX - p.x, e.clientY - p.y) < 12 && performance.now() - p.at < 350) { mem(GAME.key + '-air', AIR.next(t)); pluck(520, .035); } });
cv.addEventListener('pointerdown', e => {
  wake(); const [x, y] = at(e), s = queue[0], far = Math.hypot(x - 540, y - trayY); if (!drag && !held && (state !== 'play' || far > 330)) tap = { id: e.pointerId, x: e.clientX, y: e.clientY, at: performance.now() };
  if (state !== 'play' || drag && !drag.fly || far > 330) return;
  e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch {} touched = true; show = 0;
  if (drag || waiting) held = { id: e.pointerId, mouse: e.pointerType === 'mouse', x, y }; else take(e.pointerId, e.pointerType === 'mouse', x, y);
});
let held = null;                      // the tower still settles, but the finger is already here: the stone comes to it as soon as it can
function take(id, mouse, x, y) { held = null; drag = queue[0]; drag.id = id; drag.lift = mouse ? 0 : Math.min(300, STONES[drag.kind].low + 78 / k); drag.tx = x; drag.ty = y; pluck(440, .05); }
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { if (held && held.id === e.pointerId) held = null; });
cv.addEventListener('pointermove', e => { if (held && held.id === e.pointerId) [held.x, held.y] = at(e); if (drag && drag.id === e.pointerId && !drag.fly) [drag.tx, drag.ty] = at(e); });
function letGo(e) {
  if (!drag || drag.id !== e.pointerId || drag.fly) return; const s = drag, rest = under(s);
  if (rest === null || s.y > groundY - 60) { drag = null; return; }      // not over the tower: goes back to its place
  s.s = 1; s.fly = { t, x: s.x, y: s.y - cam, ty: Math.max(rest - 110, Math.min(rest - 26, s.y - cam - groundY)) };
}
cv.addEventListener('pointerup', letGo); cv.addEventListener('pointercancel', () => { if (drag && !drag.fly) drag = null; });
cv.addEventListener('touchstart', e => e.preventDefault(), { passive: false });

// ---------- sound ----------
let ac;
function wake() { if (ac) { if (ac.state !== 'running') ac.resume().catch(() => {}); return; } try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch {} }
for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, wake, true);      // an iPhone lets the sound in only when the finger goes up, and takes it away after a call or another app
function tone(f, v, d, type = 'sine', when = 0) { if (!ac) return; const o = ac.createOscillator(), a = ac.createGain(), n = ac.currentTime + when; o.type = type; o.frequency.value = f; a.gain.setValueAtTime(v, n); a.gain.exponentialRampToValueAtTime(.0001, n + d); o.connect(a).connect(ac.destination); o.start(n); o.stop(n + d); }
const pluck = (f, v = .1) => tone(f, v, .5);
// a soft far hum, much quieter than a stone
let hum; function buzz(v) {
  if (!ac || !hum && !v) return; const now = ac.currentTime;
  if (!hum) { const o = ac.createOscillator(), wob = ac.createOscillator(), w = ac.createGain(), f = ac.createBiquadFilter(), a = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = 176; wob.frequency.value = 5.3; w.gain.value = 7; f.type = 'lowpass'; f.frequency.value = 620; a.gain.value = 0; wob.connect(w).connect(o.frequency); o.connect(f).connect(a).connect(ac.destination); o.start(); wob.start(); hum = { o, wob, a }; }
  hum.a.gain.setTargetAtTime(.022 * v, now, .09); if (!v) { hum.o.stop(now + .6); hum.wob.stop(now + .6); hum = null; }
}
function clack(v) { const f = 190 + Math.random() * 190; tone(f, .32 * v, .16); tone(f * 2.7, .16 * v, .09); tone(f * 5.1, .08 * v, .05, 'triangle'); }
const chime = () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .13, .9, 'sine', i * .09));

// ---------- one frame ----------
let owed = 0;
function tick(dt) {
  t += dt; const u = t - tState; if (state === 'friend') return;
  const e = 1 - Math.exp(-dt * 11);
  queue.forEach((s, i) => {
    if (s === drag) return; const q = SLOT(i, s.kind); let y = q.y; s.tilt = 0;
    if (!touched && !still && i === 0) { const c = (t % 3.2) / 1.5; if (t > 1 && c < 1) { y -= 95 * Math.sin(Math.PI * c); s.tilt = .05 * Math.sin(c * 40) * (1 - c); } }   // the stone itself shows what to do
    s.x += (q.x - s.x) * e; s.y += (y - s.y) * e; s.s += (q.s - s.s) * e; s.a += (q.a - s.a) * e;
  });
  if (drag && !drag.fly) { const d = 1 - Math.exp(-dt * 26); drag.x += (drag.tx - drag.x) * d; drag.y += (drag.ty - drag.lift - drag.y) * d; drag.s += (1 - drag.s) * d; drag.a = 1; }
  if (drag && drag.fly) {
    const f = drag.fly, v = ease((t - f.t) / .1), y = f.y + (groundY + f.ty - f.y) * v; drag.x = f.x; drag.y = y + cam;
    if (v >= 1) { world.add(drag.kind, f.x - W / 2, f.ty); queue.shift(); drag = null; fill(); waiting = { t }; calmFor = 0; if (!n) count('put'); }
  }
  owed = Math.min(6, owed + dt * 120); while (owed >= 1) { world.step(); owed--; }       // the same speed on any screen
  if (world.hits.length) { const v = Math.max(...world.hits); world.hits = []; if (t - lastHit > .06) { lastHit = t; clack(Math.min(1, .15 + v / 5)); } }
  calmFor = world.calm() ? calmFor + dt : 0;
  if (state === 'play' && world.fallen) { if (drag) drag = null; waiting = null; go('fall'); return; }
  if (waiting && (calmFor > .4 || t - waiting.t > 3.5)) {          // it lies: count it, give the next one
    waiting = null; n++; past[n] = snap = world.bodies.filter(b => !b.isBase).map(b => { const p = b.getPosition(); return [b.kind, p.x * PX, p.y * PX, b.getAngle()]; });
    score(); pluck([392, 440, 523, 587, 659, 784, 880, 1047][Math.min(7, (n - 1) % 8)], .12); if (friend && n === friend.n + 1) chime();
    if (n % 5 === 0 && cam > 150) { show = 1.7; tone(262, .07, 1.6); tone(392, .05, 1.6, 'sine', .12); }      // every fifth stone: a step back to look at it all
  }
  if (held && state === 'play' && !drag && !waiting) { take(held.id, held.mouse, held.x, held.y); show = 0; }
  show = Math.max(0, show - dt);
  const top = world.topY(), want = state === 'play' && !show ? Math.max(0, Math.min(.43 * H, groundY - 420) - (groundY + top)) : 0;
  cam += ((state === 'fall' && u < .7 ? cam : want) - cam) * (1 - Math.exp(-dt * (state === 'play' ? 3 : 4.5)));
  const far = show || state === 'over' || state === 'fall' && u > .7;      // what stands is seen whole, down to the big stone
  zoom += ((far ? Math.min(1, (groundY - roof) / Math.max(1, -top)) : 1) - zoom) * (1 - Math.exp(-dt * 5));
  small += ((state === 'play' && !show && cam > 90 ? drag && drag.x < 430 ? .25 : 1 : 0) - small) * (1 - Math.exp(-dt * 7));
  fly(dt);
  if (state === 'fall' && u > (cam > 40 ? 1.5 : 1)) over();
}
// ---------- the owner's words and one gift (settings.js), after a fall. Never during the game, never over the buttons ----------
let roof = 520, plays = +mem(GAME.key + '-plays') || 0, turn = +mem(GAME.key + '-word') || 0, said = null;      // games are counted across visits, so "play three times" is always true
const cut = (s, m) => [...String(s)].slice(0, m).join(''), WORDS = MY && Array.isArray(MY.words) ? MY.words.filter(s => typeof s === 'string' && s.trim()) : [], GIFT = MY && MY.gift && MY.gift.text ? MY.gift : null, EVERY = GIFT ? Math.max(1, Math.round(+GIFT.every) || 3) : 0;
const web = u => /^(https?:|mailto:|tel:)/i.test(u) ? u : 'https://' + u, mark = GIFT ? GIFT.text + '|' + (GIFT.url || '') : '';
function words(e, b) { const a = e.querySelector('a'); e.querySelector('p').textContent = cut(b.text, 80); a.hidden = !(b.button && b.url); if (!a.hidden) { a.textContent = cut(b.button, 24) + ' →'; a.href = web(String(b.url)); } }
const found = () => { if (GIFT && mem(GAME.key + '-gift') === mark) { words($('gift'), GIFT); $('gift').hidden = false; } };      // a gift once found stays in the (i) window; a new gift has to be found again
function box() {
  if (!MY) return;
  if (!backs) {                       // Back goes on with the same game: it is not counted again and the words stay the same
    mem(GAME.key + '-plays', ++plays); said = null;
    if (GIFT && plays % EVERY === 0) { said = GIFT; mem(GAME.key + '-gift', mark); found(); } else if (WORDS.length) { said = { text: WORDS[turn++ % WORDS.length] }; mem(GAME.key + '-word', turn); }
  }
  if (!said) return; const from = performance.now(); words($('box'), said); $('box').hidden = false;
  $('box').querySelector('a').onclick = q => { if (performance.now() - from < 1500) q.preventDefault(); };      // the tap that dropped a stone must not open a page
}
function over() {
  go('over'); tone(330, .12, .3); tone(247, .12, .5, 'sine', .16); if (!backs) count('end', Math.min(n, 99));      // the counter keeps clean towers, as before
  const s = steps(backs);
  say([n && many(n), s].filter(Boolean).join(' · ')); $('sub').textContent = friend ? n > friend.n ? 'You beat your friend!' : 'friend ' + friend.n : '';      // no big word: the stones have said it already
  buttons('Again', again, n > 0, !!friend, n > 0 && backs < BACKS); box(); const e = $('top'); roof = Math.max(400, (e.offsetTop + e.offsetHeight) / k + 50);
}

// ---------- like, talk, send: the same three in every game ----------
let liked = mem(GAME.key + '-like') === '1'; const heart = () => $('like').setAttribute('aria-pressed', liked); heart();
$('like').onclick = () => { liked = !liked; mem(GAME.key + '-like', liked ? '1' : '0'); heart(); wake(); if (liked) pluck(880, .1); count('like', liked ? 1 : 0); };
$('talk').onclick = () => { if (window.askUs) askUs(GAME.key, GAME.picks, ok => { if (ok) chime(); }); };
$('to').onclick = share; $('how').onclick = () => $('help').showModal(); $('help').onclick = e => { if (e.target === $('help') || e.target.closest('button')) $('help').close(); }; $('other').hidden = !VOTE_URL;
if (document.fonts) document.fonts.load('400 20px Pop').then(size, () => {}); if (PACK) $('foot').textContent = $('from').textContent = '© Oopsy World'; found();
if (MY) {                             // no counters and no letters to us in somebody's own copy: nothing is sent anywhere
  for (const i of ['like', 'talk', 'lab']) $(i).hidden = true;
  if (MY.link) { $('site').hidden = false; $('site').textContent = NAME || MY.link; $('site').href = web(String(MY.link)); } $('foot').hidden = $('from').hidden = MY.credit === false;
}

AIR.start(mem(GAME.key + '-air')); let prev = 0, opened = false; const challenged = !!unpack(ASKED.get('t'));
function frame(q) { const dt = Math.min(.05, (q - prev) / 1000 || .016); prev = q; tick(dt); draw(); requestAnimationFrame(frame); }
addEventListener('visibilitychange', () => { if (document.hidden) { buzz(0); if (bee) bee = null; } });
addEventListener('resize', size); size(); { const f = unpack(ASKED.get('t')); if (f) { f.b = Math.min(BACKS, Math.max(0, parseInt(ASKED.get('b')) || 0)); fresh(); address(ASKED.get('t'), f.b); meet(f); } else fresh(); }
for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { if (!opened) { opened = true; count('open', challenged ? 1 : 0); } }, true);      // a real person touches something, a robot does not
requestAnimationFrame(frame);
