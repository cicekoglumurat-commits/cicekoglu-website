/* Mububa — a mischievous little crew of letters.
   The letters keep their own look; only their behaviour is playful:
   they peek out, pop up in the wrong order, get confused, sort themselves out
   by hopping over each other, cheer (one is always late), and then keep
   chattering, pranking, climbing and dancing. No libraries, no cookies. */
(function () {
  var word = document.querySelector('.mububa-word.intro');
  if (!word || !word.animate) { reveal(); return; }
  var sub = document.querySelector('.studio-line.intro-sub');
  var L = Array.prototype.slice.call(word.querySelectorAll('span'));
  var N = L.length;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function reveal() {
    if (word) word.classList.remove('js-wait');
    if (sub) sub.classList.remove('js-wait');
  }
  if (reduce) { reveal(); return; }

  var busy = false;
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function T(x, y, r, sx, sy) {
    return 'translate(' + (x || 0) + 'px,' + (y || 0) + 'px) rotate(' + (r || 0) + 'deg) scale(' + (sx == null ? 1 : sx) + ',' + (sy == null ? 1 : sy) + ')';
  }
  function anim(el, frames, opts) {
    return el.animate(frames, Object.assign({ easing: 'ease-in-out', fill: 'forwards' }, opts)).finished;
  }
  function clean(el) { el.getAnimations().forEach(function (a) { a.cancel(); }); }
  function cleanAll() { L.forEach(clean); }
  function slotX(i) { return L[i].offsetLeft; }
  function h() { return L[0].offsetHeight; }

  /* ================= INTRO ================= */
  function intro() {
    busy = true;
    var H = h();
    // start hidden below the baseline, behind an invisible "wall"
    word.style.clipPath = 'inset(-400px -400px 0px -400px)';
    L.forEach(function (el) { el.animate([{ transform: T(0, H * 1.1) }], { fill: 'forwards', duration: 1 }); });
    word.classList.remove('js-wait');

    // 1. peek out one by one and look around
    var peeks = L.map(function (el, i) {
      return wait(150 + i * 110).then(function () {
        return anim(el, [{ transform: T(0, H * 1.1) }, { transform: T(0, H * 0.42) }], { duration: 320, easing: 'cubic-bezier(.3,1.5,.5,1)' });
      }).then(function () {
        return anim(el, [
          { transform: T(0, H * 0.42) },
          { transform: T(0, H * 0.42, -14), offset: .3 },
          { transform: T(0, H * 0.42, -14), offset: .45 },
          { transform: T(0, H * 0.42, 14), offset: .7 },
          { transform: T(0, H * 0.42, 14), offset: .85 },
          { transform: T(0, H * 0.42) }
        ], { duration: 900, delay: rnd(0, 150) });
      });
    });

    var perm = [5, 2, 0, 4, 1, 3]; // wrong order on purpose
    var dx = L.map(function (_, i) { return slotX(perm[i]) - slotX(i); });

    return Promise.all(peeks).then(function () {
      word.style.clipPath = '';
      // 2. pop out — and land in the wrong places
      return Promise.all(L.map(function (el, i) {
        return anim(el, [
          { transform: T(0, H * 0.42) },
          { transform: T(0, H * 0.5, 0, 1.15, .8), offset: .15 },
          { transform: T(dx[i] / 2, -H * 0.7, rnd(-25, 25), .95, 1.08), offset: .55 },
          { transform: T(dx[i], 0, 0, 1.12, .86), offset: .88 },
          { transform: T(dx[i], 0) }
        ], { duration: 650, delay: rnd(0, 180), easing: 'cubic-bezier(.3,.7,.4,1)' });
      }));
    }).then(function () {
      // 3. confused: look at each other
      return Promise.all(L.map(function (el, i) {
        var r = (i % 2 ? 1 : -1) * rnd(8, 14);
        return anim(el, [
          { transform: T(dx[i], 0) },
          { transform: T(dx[i], -4, r), offset: .25 },
          { transform: T(dx[i], -4, r), offset: .55 },
          { transform: T(dx[i], -4, -r), offset: .75 },
          { transform: T(dx[i], 0) }
        ], { duration: 900, delay: i * 40 });
      }));
    }).then(function () {
      // 4. sort themselves out by hopping over each other
      return Promise.all(L.map(function (el, i) {
        var arc = -(H * 0.35 + Math.abs(dx[i]) * 0.35) - i * 6;
        return anim(el, [
          { transform: T(dx[i], 0) },
          { transform: T(dx[i], 4, 0, 1.12, .84), offset: .12 },
          { transform: T(dx[i] / 2, arc, dx[i] > 0 ? -20 : 20), offset: .5 },
          { transform: T(0, 0, 0, 1.1, .88), offset: .88 },
          { transform: T(0, 0) }
        ], { duration: 700, delay: i * 90, easing: 'cubic-bezier(.35,.6,.4,1)' });
      }));
    }).then(function () { return wait(250); }).then(function () {
      // 5. ta-da! — everyone together, except the last one…
      var last = N - 1;
      var group = L.slice(0, last).map(function (el, i) {
        return anim(el, [
          { transform: T() },
          { transform: T(0, 0, 0, 1.15, .8), offset: .15 },
          { transform: T(0, -H * 0.55, i % 2 ? 8 : -8, .92, 1.1), offset: .5 },
          { transform: T(0, 0, 0, 1.12, .86), offset: .85 },
          { transform: T() }
        ], { duration: 700, easing: 'cubic-bezier(.3,.7,.4,1)' });
      });
      return Promise.all(group).then(function () {
        // …who jumps alone, too late
        return anim(L[last], [
          { transform: T() },
          { transform: T(0, 0, 0, 1.15, .8), offset: .15 },
          { transform: T(0, -H * 0.55, 10, .92, 1.1), offset: .5 },
          { transform: T(0, 0, 0, 1.12, .86), offset: .85 },
          { transform: T() }
        ], { duration: 700 });
      }).then(function () {
        // everyone turns to look at it; it giggles
        L.slice(0, last).forEach(function (el, i) {
          anim(el, [{ transform: T() }, { transform: T(0, -2, 9), offset: .2 }, { transform: T(0, -2, 9), offset: .8 }, { transform: T() }], { duration: 1000, delay: i * 30 });
        });
        return giggle(L[last], 900);
      });
    }).then(function () {
      cleanAll();
      if (sub) sub.classList.remove('js-wait');
      busy = false;
      idle();
    });
  }

  /* ================= BEHAVIOURS ================= */
  function giggle(el, dur) {
    return anim(el, [
      { transform: T() },
      { transform: T(0, -4, -9) }, { transform: T(0, -1, 8) }, { transform: T(0, -4, -7) },
      { transform: T(0, -1, 6) }, { transform: T(0, -3, -4) }, { transform: T() }
    ], { duration: dur || 600 }).then(function () { clean(el); });
  }

  function chatter(i) { // two neighbours "talk": alternate quick little hops
    var a = L[i], b = L[i + 1];
    var f = function (lean) {
      return [{ transform: T() }, { transform: T(0, -9, lean) }, { transform: T() }, { transform: T(0, -6, lean) }, { transform: T() }];
    };
    return Promise.all([
      anim(a, f(6), { duration: 500, iterations: 3 }),
      anim(b, f(-6), { duration: 500, iterations: 3, delay: 250 })
    ]).then(function () { clean(a); clean(b); });
  }

  function prank(i) { // sneaks up, bumps the neighbour, runs back looking innocent
    var a = L[i], b = L[i + 1];
    var d = (slotX(i + 1) - slotX(i)) * 0.35;
    var p1 = anim(a, [
      { transform: T() },
      { transform: T(d * 0.6, 0, 4, .96, 1.02), offset: .35 },
      { transform: T(d, -2, 12), offset: .5 },
      { transform: T(-4, 0, -10), offset: .7 },
      { transform: T(0, 0, -10), offset: .9 },
      { transform: T() }
    ], { duration: 1500 });
    var p2 = anim(b, [
      { transform: T() }, { transform: T(), offset: .48 },
      { transform: T(12, -14, 18), offset: .58 },
      { transform: T(0, 0, -6), offset: .72 },
      { transform: T(0, 0, -12), offset: .85 }, // glares back
      { transform: T() }
    ], { duration: 1500 });
    return Promise.all([p1, p2]).then(function () { clean(a); clean(b); });
  }

  function climb(i) { // hops onto the neighbour's head, wobbles, tumbles back
    var a = L[i], b = L[i + 1], H = h();
    var dx = slotX(i + 1) - slotX(i);
    var p1 = anim(a, [
      { transform: T() },
      { transform: T(0, 2, 0, 1.12, .85), offset: .1 },
      { transform: T(dx * 0.5, -H * 1.0, 10), offset: .28 },
      { transform: T(dx, -H * 0.78), offset: .4 },
      { transform: T(dx, -H * 0.78, -10), offset: .5 },
      { transform: T(dx, -H * 0.78, 12), offset: .6 },
      { transform: T(dx * 0.5, -H * 0.5, -160), offset: .78 },
      { transform: T(0, 0, -360, 1.1, .88), offset: .92 },
      { transform: T(0, 0, -360) }
    ], { duration: 2000 });
    var p2 = anim(b, [
      { transform: T() }, { transform: T(), offset: .36 },
      { transform: T(0, 0, 0, 1.12, .82), offset: .42 },
      { transform: T(0, 0, -6, 1.05, .92), offset: .55 },
      { transform: T(0, 0, 6, 1.05, .92), offset: .65 },
      { transform: T(), offset: .8 },
      { transform: T() }
    ], { duration: 2000 });
    return Promise.all([p1, p2]).then(function () { clean(a); clean(b); });
  }

  function dance() { // everyone sways and bops together
    return Promise.all(L.map(function (el, i) {
      var s = i % 2 ? 1 : -1;
      return anim(el, [
        { transform: T() },
        { transform: T(4 * s, -8, 10 * s) }, { transform: T() },
        { transform: T(-4 * s, -8, -10 * s) }, { transform: T() }
      ], { duration: 700, iterations: 2, delay: i * 40 });
    })).then(cleanAll);
  }

  function yawn(i) { // stretches tall, shakes it off
    var el = L[i];
    return anim(el, [
      { transform: T() },
      { transform: T(0, 0, 0, .9, 1.28), offset: .35 },
      { transform: T(0, 0, -4, .9, 1.3), offset: .6 },
      { transform: T(0, 0, 0, 1.15, .82), offset: .72 },
      { transform: T(0, 0, 6) }, { transform: T(0, 0, -6) },
      { transform: T() }
    ], { duration: 1600 }).then(function () { clean(el); });
  }

  function idle() {
    wait(rnd(2200, 4200)).then(function () {
      if (busy || document.hidden) return idle();
      busy = true;
      var i = Math.floor(Math.random() * (N - 1));
      var r = Math.random(), p;
      if (r < .22) p = chatter(i);
      else if (r < .42) p = prank(i);
      else if (r < .6) p = climb(i);
      else if (r < .74) p = dance();
      else if (r < .88) p = yawn(Math.floor(Math.random() * N));
      else p = giggle(L[Math.floor(Math.random() * N)]);
      p.then(function () { busy = false; idle(); });
    });
  }

  /* ================= POKE THEM ================= */
  L.forEach(function (el, i) {
    el.addEventListener('mouseenter', function () { // shy: ducks down
      if (busy) return;
      anim(el, [
        { transform: T() }, { transform: T(0, 8, 0, 1.15, .72), offset: .35 },
        { transform: T(0, 8, 0, 1.15, .72), offset: .6 }, { transform: T() }
      ], { duration: 600 }).then(function () { clean(el); });
    });
    el.addEventListener('click', function () { // spins; the others jump in surprise
      if (busy) return;
      busy = true;
      var H = h();
      L.forEach(function (o, j) {
        if (j === i) return;
        anim(o, [
          { transform: T() }, { transform: T(0, -H * 0.25, j < i ? -12 : 12, .9, 1.12), offset: .3 },
          { transform: T(0, 0, 0, 1.08, .9), offset: .6 }, { transform: T() }
        ], { duration: 600, delay: Math.abs(j - i) * 40 }).then(function () { clean(o); });
      });
      anim(el, [
        { transform: T() },
        { transform: T(0, 0, 0, 1.15, .8), offset: .15 },
        { transform: T(0, -H * 0.7, 180), offset: .5 },
        { transform: T(0, 0, 360, 1.1, .88), offset: .85 },
        { transform: T(0, 0, 360) }
      ], { duration: 850 }).then(function () { clean(el); busy = false; });
    });
  });

  intro();
})();
