/* Cicekoglu intro: a colourful flower slowly opens while a father and his son walk in.
   When the flower is fully open the father turns into petals, and the petals become the
   word "Cicekoglu" (çiçek = flower, oğlu = son of). The son stays next to the word.
   Plain SVG, no libraries, no cookies. Click or tap to play it again. */
(function () {
  var h1 = document.getElementById('ciTitle');
  if (!h1 || !window.requestAnimationFrame || !document.createElementNS) return; // plain text stays

  var NS = 'http://www.w3.org/2000/svg';
  var COLORS = ['#ef4444', '#f59e0b', '#22c55e', '#2f7cf6', '#8b5cf6', '#ec4899'];
  var WORD = 'Cicekoglu';
  var GROUND = 262, FX = 84, FY = 128;            // ground line, flower centre
  var WORD_X = 158, WORD_W = 478, BASE = 236;     // where the word sits
  var DAD_X = 262, SON_NEAR = 196, SON_END = 690; // standing places

  /* Timeline, in ms */
  var STEM = [0, 1300], PETALS = [900, 6900], WALK = [1300, 5300],
      LOOK = [5300, 6900], CHEER = [6900, 7700], FADE = [7700, 8900], RUN = [8000, 9700], END = 10300;

  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function part(t, r) { return clamp((t - r[0]) / (r[1] - r[0])); }
  function smooth(p) { return p * p * (3 - 2 * p); }
  function back(p) { var c = 1.7; p -= 1; return 1 + (c + 1) * p * p * p + c * p * p; }
  function mix(a, b, p) { return a + (b - a) * p; }
  function tf(e, x, y, r, sx, sy) {
    e.setAttribute('transform', 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') rotate(' + (r || 0).toFixed(2) +
      ') scale(' + (sx == null ? 1 : sx).toFixed(3) + ' ' + (sy == null ? (sx == null ? 1 : sx) : sy).toFixed(3) + ')');
  }

  var svg = el('svg', { viewBox: '0 0 760 300', 'class': 'ci-stage', role: 'img', 'aria-label': WORD });

  /* ---------- Flower ---------- */
  el('ellipse', { cx: FX, cy: GROUND + 4, rx: 56, ry: 8, fill: '#dcefd6' }, svg);
  var plant = el('g', {}, svg);
  var stem = el('path', { d: 'M0 0 C-10 -45 10 -85 0 ' + (FY - GROUND), fill: 'none', stroke: '#2f9e4f', 'stroke-width': 7, 'stroke-linecap': 'round', pathLength: 100, 'stroke-dasharray': '100 200' }, plant);
  var leafL = el('path', { d: 'M0 0 C-14 -26 -40 -28 -50 -20 C-42 0 -18 8 0 0Z', fill: '#3fb765' }, plant);
  var leafR = el('path', { d: 'M0 0 C14 -26 40 -28 50 -20 C42 0 18 8 0 0Z', fill: '#34a457' }, plant);
  var head = el('g', {}, plant);
  var PET = 'M0 0 C-22 -16 -21 -52 0 -60 C21 -52 22 -16 0 0Z';
  var outer = [], inner = [], i;
  for (i = 0; i < 8; i++) outer.push(el('path', { d: PET, fill: COLORS[i % 6], opacity: 0.95 }, head));
  for (i = 0; i < 8; i++) inner.push(el('path', { d: PET, fill: COLORS[(i + 3) % 6], opacity: 0.9 }, head));
  var core = el('g', {}, head);
  el('circle', { r: 15, fill: '#ffcf33' }, core);
  [[-5, -4], [5, -4], [0, 5], [-7, 4], [7, 4], [0, -9]].forEach(function (d) { el('circle', { cx: d[0], cy: d[1], r: 1.7, fill: '#e09a12' }, core); });

  /* ---------- People: drawn looking left, feet at 0,0 ---------- */
  function person(o) {
    var g = el('g', {}, svg), p = { g: g };
    p.shadow = el('ellipse', { cx: 0, cy: 3, rx: o.w * 0.95, ry: 5, fill: '#000', opacity: 0.08 }, g);
    p.body = el('g', {}, g);
    function limb(w, c, x2, y2) { return el('line', { x1: 0, y1: 0, x2: x2, y2: y2, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' }, el('g', {}, p.body)).parentNode; }
    p.armB = limb(o.arm, o.sleeve, 0, o.armLen);
    el('circle', { cx: 0, cy: o.armLen, r: o.arm * 0.62, fill: '#f3c19d' }, p.armB);
    p.legs = [0, 1].map(function (k) {
      var l = limb(o.leg, k ? o.trousers : o.trousers2, 0, -o.hip - o.leg / 2 + o.hip * 2 - 4);
      el('path', { d: 'M' + (-o.leg * 1.15) + ' ' + (o.hip) + ' q0 ' + (-o.leg * 0.85) + ' ' + o.leg * 0.9 + ' ' + (-o.leg * 0.85) + ' h' + o.leg * 0.85 + ' v' + o.leg * 0.85 + 'z', fill: o.shoe }, l);
      return l;
    });
    el('path', { d: 'M' + (-o.w * 0.62) + ' ' + (-o.hip + 4) + ' L' + (-o.w * 0.5) + ' ' + (-o.sh + 8) + ' Q' + (-o.w * 0.45) + ' ' + (-o.sh - 4) + ' 0 ' + (-o.sh - 4) + ' Q' + o.w * 0.45 + ' ' + (-o.sh - 4) + ' ' + o.w * 0.5 + ' ' + (-o.sh + 8) + ' L' + o.w * 0.62 + ' ' + (-o.hip + 4) + 'Z', fill: o.shirt }, p.body);
    p.head = el('g', {}, p.body);
    var r = o.r;
    el('circle', { r: r, fill: '#f8cfae' }, p.head);
    el('circle', { cx: r * 0.55, cy: r * 0.12, r: r * 0.2, fill: '#f0b991' }, p.head);
    el('path', { d: o.hair, fill: o.hairC }, p.head);
    el('circle', { cx: -r * 0.62, cy: -r * 0.02, r: r * 0.1, fill: '#2b2b2b' }, p.head);
    el('circle', { cx: -r * 0.12, cy: -r * 0.02, r: r * 0.1, fill: '#2b2b2b' }, p.head);
    if (o.beard) el('path', { d: o.beard, fill: o.hairC }, p.head);
    el('path', { d: 'M' + (-r * 0.66) + ' ' + r * 0.36 + ' Q' + (-r * 0.36) + ' ' + r * 0.66 + ' ' + (-r * 0.06) + ' ' + r * 0.36, fill: 'none', stroke: o.beard ? '#fff' : '#a3492f', 'stroke-width': r * 0.12, 'stroke-linecap': 'round' }, p.head);
    p.armF = limb(o.arm, o.sleeve, 0, o.armLen);
    el('circle', { cx: 0, cy: o.armLen, r: o.arm * 0.62, fill: '#f8cfae' }, p.armF);
    p.o = o;
    return p;
  }
  var dad = person({ w: 40, hip: 56, sh: 104, r: 19, arm: 11, armLen: 42, leg: 15, sleeve: '#2468d8', shirt: '#2f7cf6', trousers: '#3a4256', trousers2: '#2d3445', shoe: '#1f2430', hairC: '#3d2b20',
    hair: 'M-19 -4 C-20 -26 18 -28 20 -4 L18 4 C14 -2 13 -9 8 -11 C-2 -9 -12 -9 -19 -4Z',
    beard: 'M-18 4 C-14 3 -10 4 -7 4 C0 3 8 4 18 2 C17 16 7 22 -4 21 C-13 20 -18 13 -18 4Z' });
  var son = person({ w: 27, hip: 31, sh: 60, r: 16, arm: 8, armLen: 27, leg: 11, sleeve: '#ea8a00', shirt: '#f5a524', trousers: '#4f8f62', trousers2: '#3f7a51', shoe: '#ef4444', hairC: '#5b3b22',
    hair: 'M-16 -3 C-19 -21 -4 -25 0 -22 C4 -27 19 -18 17 2 C13 -2 12 -7 8 -9 C0 -6 -9 -7 -16 -3Z' });

  function pose(p, x, y, facing, step, amp, armF, armB, tilt, lean) {
    var o = p.o, bob = Math.abs(Math.cos(step)) * amp * 0.07;
    tf(p.g, x, GROUND, 0, 1);
    p.shadow.setAttribute('transform', 'scale(' + clamp(1 + y / 90).toFixed(2) + ')');
    tf(p.body, 0, y - bob, lean || 0, facing, 1);
    tf(p.legs[0], o.w * 0.17, -o.hip, Math.sin(step) * amp);
    tf(p.legs[1], -o.w * 0.17, -o.hip, -Math.sin(step) * amp);
    tf(p.armF, -o.w * 0.36, -o.sh + 7, armF);
    tf(p.armB, o.w * 0.36, -o.sh + 7, armB);
    tf(p.head, -1, -o.sh - o.r + 1, tilt || 0);
  }

  /* ---------- Word ---------- */
  var letters = [], centres = [], wordG = el('g', {}, svg);
  function layoutWord() {
    var probe = el('text', { x: 0, y: -999, 'font-size': 100 }, svg), pos = [0];
    for (var k = 1; k <= WORD.length; k++) { probe.textContent = WORD.slice(0, k); pos.push(probe.getComputedTextLength()); }
    svg.removeChild(probe);
    var size = Math.min(108, 100 * WORD_W / pos[WORD.length]), left = WORD_X + (WORD_W - pos[WORD.length] * size / 100) / 2;
    for (k = 0; k < WORD.length; k++) {
      if (!letters[k]) { letters[k] = el('text', { 'text-anchor': 'middle', fill: COLORS[k % 6] }, wordG); letters[k].textContent = WORD[k]; }
      letters[k].setAttribute('font-size', size.toFixed(1));
      centres[k] = left + (pos[k] + pos[k + 1]) / 2 * size / 100;
    }
  }

  /* ---------- Petals the father turns into (three for each letter) ---------- */
  var bits = [];
  function rnd(n) { var v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }
  for (i = 0; i < WORD.length * 4; i++) {
    bits.push({ e: el('path', { d: 'M0 9 C-7 4 -6 -7 0 -10 C6 -7 7 4 0 9Z', fill: COLORS[(i % WORD.length) % 6] }, svg),
      k: i % WORD.length, x: DAD_X + (rnd(i) - 0.5) * 34, y: GROUND - 12 - rnd(i + 50) * 122, up: 40 + rnd(i + 90) * 70, spin: (rnd(i + 130) - 0.5) * 720, d: rnd(i + 170) * 240 });
  }

  /* ---------- One frame: t = ms since start ---------- */
  function letterAt(k) { return FADE[0] + 620 + k * 150; } // when the petals reach letter k
  function render(t) {
    // flower
    var s = smooth(part(t, STEM)), open = part(t, PETALS), sway = Math.sin(t / 1100) * 1.8 * s;
    tf(plant, FX, GROUND, sway);
    stem.setAttribute('stroke-dashoffset', (100 * (1 - s)).toFixed(1));
    tf(leafL, -2, -44, 0, back(part(t, [900, 1900])));
    tf(leafR, 2, -62, 0, back(part(t, [1200, 2200])));
    // bud (petals folded together) -> petals fan out slowly -> last bit pops open
    var slow = smooth(clamp(open / 0.86)) * 0.8, last = clamp((open - 0.86) / 0.14);
    var o = slow + 0.2 * (last ? back(last) : 0);
    var bud = smooth(part(t, [900, 1700]));
    tf(head, 0, (FY - GROUND) * Math.max(s, 0.01), 0, bud);
    outer.forEach(function (p, k) { var a = k * 45; a = a > 180 ? a - 360 : a; tf(p, 0, 0, a * Math.min(1, o * 1.15), mix(0.34, 1.06, o), mix(0.55, 1.06, o)); });
    inner.forEach(function (p, k) { var a = k * 45 + 22.5; a = a > 180 ? a - 360 : a; tf(p, 0, 0, a * Math.min(1, o * 1.05), mix(0.3, 0.7, o), mix(0.5, 0.68, o)); });
    tf(core, 0, 0, 0, clamp((o - 0.3) / 0.6));

    // walking in, hand in hand
    var w = part(t, WALK), walkEase = w < 0.85 ? w / 0.85 * 0.9 : 0.9 + 0.1 * (1 - Math.pow(1 - (w - 0.85) / 0.15, 2));
    var amp = 24 * (w < 0.85 ? 1 : 1 - (w - 0.85) / 0.15) * (w > 0 ? 1 : 0);
    var from = 460, dx = mix(from, 0, walkEase), step = t / 170;
    var look = smooth(part(t, [LOOK[0], LOOK[0] + 500]));
    var cheer = part(t, CHEER), hop = cheer > 0 && cheer < 1 ? -Math.abs(Math.sin(cheer * Math.PI * 2)) * 20 : 0;
    var fade = part(t, [FADE[0], FADE[0] + 650]);
    var enter = part(t, [WALK[0], WALK[0] + 500]), dadIn = enter * (1 - smooth(fade));
    dad.g.setAttribute('opacity', dadIn.toFixed(3));
    pose(dad, DAD_X + dx, 0, 1, step, amp * 0.85, 37, -8 + Math.sin(step) * amp * 0.7, look * 5, 0);

    // the son: walks, points at the flower, jumps for joy, then runs along the word and waves
    var run = part(t, RUN), sx = SON_NEAR + dx, face = 1, sStep = t / 130, sAmp = amp, sy = hop;
    var aB = -128, aF = 6 - Math.sin(sStep) * amp * 0.9, tilt = look * 9;     // aB: hand up in dad's hand
    if (look > 0) aF = mix(aF, 118, look);
    if (cheer > 0) { aB = mix(-128, -160, Math.min(1, cheer * 4)); aF = mix(118, 158, Math.min(1, cheer * 4)); }
    if (run > 0) {
      sx = mix(SON_NEAR, SON_END, smooth(run)); face = -1; tilt = 0;
      sAmp = run < 1 ? 38 : 0; sStep = t / 75; aF = Math.sin(sStep) * sAmp; aB = -Math.sin(sStep) * sAmp;
    }
    if (run >= 1) {
      var idle = t - RUN[1], wave = smooth(clamp(idle / 350)), cyc = idle % 7000;
      face = 1; aB = -10; aF = 8;
      if (idle < 2600 || cyc < 1800) aB = mix(-10, -150 + Math.sin(idle / 110) * 16, wave);
      if (idle < 500) sy = -Math.sin(idle / 500 * Math.PI) * 22;
      else if (cyc > 4000 && cyc < 4900) sy = -Math.abs(Math.sin((cyc - 4000) / 450 * Math.PI)) * 14;
      tilt = Math.sin(idle / 900) * 3;
    }
    son.g.setAttribute('opacity', enter.toFixed(3));
    pose(son, sx, sy, face, sStep, sAmp, aF, aB, tilt, run > 0 && run < 1 ? 7 : 0);

    // father -> petals -> letters
    bits.forEach(function (b) {
      var land = letterAt(b.k), p = part(t, [FADE[0] + b.d, land + 60]);
      if (p <= 0 || p >= 1) { b.e.setAttribute('opacity', 0); return; }
      var q = smooth(p), x = mix(b.x, centres[b.k], q), y = mix(b.y, BASE - 34, q) - Math.sin(p * Math.PI) * b.up;
      b.e.setAttribute('opacity', Math.min(1, p * 8, (1 - p) * 6).toFixed(2));
      tf(b.e, x, y, b.spin * p, 1.15);
    });
    letters.forEach(function (e, k) {
      var p = part(t, [letterAt(k), letterAt(k) + 480]);
      e.setAttribute('opacity', Math.min(1, p * 4).toFixed(2));
      tf(e, centres[k], BASE + (1 - Math.min(1, p * 2)) * 14, 0, p ? Math.max(0.01, back(p)) : 0.01);
    });
    h1.classList.toggle('ci-wait', t < END - 700);
  }

  /* ---------- Start ---------- */
  var plain = h1.querySelector('.ci-word');
  h1.insertBefore(svg, plain);
  plain.style.display = 'none';
  h1.classList.add('ci-on');
  layoutWord();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layoutWord);

  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { render(RUN[1] + 3500); return; }

  var time = 0, prev = 0, held = false;
  function frame(now) {
    if (held) return;
    time += prev ? Math.min(60, now - prev) : 0; // pauses by itself while the tab is hidden
    prev = now;
    render(time);
    requestAnimationFrame(frame);
  }
  svg.addEventListener('click', function () { if (time > END) time = 0; });
  svg.ciSeek = function (ms) { held = true; render(ms); }; // for checking single frames
  render(0);
  requestAnimationFrame(frame);
})();
