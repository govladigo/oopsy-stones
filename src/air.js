// Backgrounds that breathe. A soft spot and a line around it: breathing in, the line walks away; breathing out, it comes back and lies on the spot.
// Edge of a spot: r(a) = R * (1 + .13 sin(2a + p) + .08 sin(3a + q) + .04 sin(5a + s)); p and q sway slowly, so no two breaths look the same.
const AIR = (() => {
  const SCENES = {
    plain: { bg: '#F6EFE0', ink: '#2B2635', soft: '#6A6275', chip: 'rgba(255,255,255,.55)', tray: '#FFFFFF', on: '#FFFFFF', spots: [] },
    dawn:  { bg: '#FDF2E5', ink: '#2B2635', soft: '#5F576B', chip: 'rgba(255,255,255,.6)', tray: '#FFFFFF', on: '#FFFFFF', spots: [['#FADDB9', '#C98A55'], ['#F6DDD4', '#B9786C'], ['#EDE5C6', '#9A9560']] },
    mist:  { bg: '#EEF3F3', ink: '#26303B', soft: '#53626D', chip: 'rgba(255,255,255,.65)', tray: '#FFFFFF', on: '#FFFFFF', spots: [['#D8E6E8', '#7FA3AC'], ['#E3E2EE', '#9A98BC'], ['#DCE9DD', '#86A78D']] },
    night: { bg: '#272D42', ink: '#F4ECDB', soft: '#B4BACD', chip: 'rgba(255,255,255,.12)', tray: '#EFE7D6', rim: 'rgba(214,220,240,.55)', on: '#272D42', spots: [['#323A56', '#8090BC'], ['#3B3757', '#A08FC2'], ['#2D4350', '#6FA3A8']] },
  };
  // the owner's colours (settings.js): letters turn dark or light by themselves, so that they can always be read
  const HEX = /^#[0-9a-f]{6}$/i, own = (globalThis.MY || {}).colors, rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mix = (a, b, u) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * u).toString(16).padStart(2, '0')).join(''); };
  const lum = c => rgb(c).reduce((s, v, i) => s + [.2126, .7152, .0722][i] * ((v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4), 0), contrast = (a, b) => { const [p, q] = [lum(a), lum(b)].sort((x, y) => y - x); return (p + .05) / (q + .05); };
  const mine = own && HEX.test(own.background);
  if (mine) {
    const bg = own.background, dark = contrast(bg, '#F4ECDB') > contrast(bg, '#2B2635'), ink = dark ? '#F4ECDB' : '#2B2635', pale = mix(ink, bg, .25);
    SCENES.own = { ...(dark ? SCENES.night : SCENES.dawn), bg, ink, soft: contrast(pale, bg) >= 4.5 ? pale : ink, on: dark ? bg : '#FFFFFF', spots: (own.spots || []).filter(c => HEX.test(c)).slice(0, 3).map(c => [c, mix(c, ink, .4)]) };
    SCENES.bare = { ...SCENES.own, spots: [] };
  }
  const PLACE = [{ side: -1, x: 330, y: 0, R: 610, p: 1.2, q: 2.1, s: 1 }, { side: 1, x: 60, y: .43, R: 440, p: 2.6, q: .3, s: 4 }, { side: -1, x: 150, y: 1.03, R: 440, p: 4.4, q: 3.7, s: 2 }];
  const TURN = mine ? ['own', 'bare'] : ['dawn', 'mist', 'plain'], into = 4, out = 6;      // the night waits for its time
  let name = TURN[0], old = null, since = 0; const back = document.createElement('canvas');
  // 0 = empty, 1 = full. Half a cosine each way: no jerk at the turn
  const breath = t => { const u = t % (into + out); return u < into ? (1 - Math.cos(Math.PI * u / into)) / 2 : (1 + Math.cos(Math.PI * (u - into) / out)) / 2; };
  const edge = (g, x, y, R, o, t, turn, v) => { g.beginPath(); for (let i = 0; i <= 96; i++) { const a = i / 96 * 2 * Math.PI, r = R * (1 + .13 * Math.sin(2 * a + o.p + turn + .35 * Math.sin(t * .11)) + .08 * Math.sin(3 * a + o.q - turn - .4 * Math.sin(t * .083 + 1)) + .04 * Math.sin(5 * a + o.s + turn)); g.lineTo(x + r * Math.cos(a), y + r * v * Math.sin(a)); } g.closePath(); };
  const scene = (g, c, t, left, width, H) => {
    const b = breath(t), v = Math.min(1, H / 2340); g.fillStyle = c.bg; g.fillRect(left, -5, width, H + 10); g.lineJoin = 'round'; g.lineWidth = 5.5;
    c.spots.forEach(([spot, thread], i) => {
      const o = PLACE[i], x = o.side < 0 ? left + o.x : left + width - o.x, y = o.y * H;
      edge(g, x, y, o.R * (1 + .045 * b), o, t, 0, v); g.fillStyle = spot; g.fill();
      edge(g, x, y, o.R * (1.015 + .19 * b), o, t, .16 + .2 * b, v); g.strokeStyle = thread; const q = g.globalAlpha; g.globalAlpha = q * .4; g.stroke(); g.globalAlpha = q;      // pale: thin words stand over these lines
    });
  };
  const paint = () => { const c = SCENES[name]; for (const k of ['bg', 'ink', 'soft', 'on', 'chip']) document.documentElement.style.setProperty('--' + k, c[k]); };
  return {
    get now() { return SCENES[name]; }, get name() { return name; },
    start(n) { if (TURN.includes(n)) name = n; paint(); },
    next(t) { old = name; since = t; name = TURN[(TURN.indexOf(name) + 1) % TURN.length]; paint(); return name; },
    draw(g, t, clock, left, width, H) {
      scene(g, SCENES[name], t, left, width, H); if (!old) return;
      const u = (clock - since) / .9; if (u >= 1) { old = null; return; }            // the old picture melts away
      const cv = g.canvas; if (back.width !== cv.width || back.height !== cv.height) { back.width = cv.width; back.height = cv.height; }
      const c = back.getContext('2d'); c.setTransform(g.getTransform()); scene(c, SCENES[old], t, left, width, H);
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = (1 + Math.cos(Math.PI * u)) / 2; g.drawImage(back, 0, 0); g.restore();
    },
  };
})();
