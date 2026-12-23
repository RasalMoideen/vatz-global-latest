/**
 * VATZ Global — home.js (home page only, loaded with `defer`)
 * One rAF loop drives every scroll/pointer effect with eased (lerped) values,
 * so motion stays smooth whatever the wheel or trackpad does:
 *   hero depth + pointer light · marquee that reacts to scroll velocity ·
 *   pinned "name, decoded" reel · service-card pointer light ·
 *   delivery-model cards that stack and recede ·
 *   word-split headings · highlighted sentences · image parallax.
 * Respects prefers-reduced-motion (static states, no loop).
 */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var mqDesk = window.matchMedia('(min-width: 1101px)');
  var vh = window.innerHeight;
  var tasks = [];

  window.addEventListener('resize', function () { vh = window.innerHeight; });

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function ease(t) { return 1 - Math.pow(1 - t, 3); }
  // Frame-rate independent smoothing; settles exactly on the target so idle frames do no work
  function follow(cur, target, k, dt) {
    var next = cur + (target - cur) * (1 - Math.pow(1 - k, dt / 16.67));
    return Math.abs(target - next) < 0.0004 ? target : next;
  }
  // Only touch the style when the value really changed (avoids style recalcs every frame)
  function setVar(el, name, v) {
    var str = v.toFixed(4);
    var c = el.__vars || (el.__vars = {});
    if (c[name] === str) return;
    c[name] = str;
    el.style.setProperty(name, str);
  }
  function setStyle(el, prop, str) {
    var c = el.__vars || (el.__vars = {});
    if (c[prop] === str) return;
    c[prop] = str;
    el.style[prop] = str;
  }

  /* ------------------------------------------------ Split headings */
  function splitWords(el) {
    var i = 0;
    function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var outer = document.createElement('span');
            var inner = document.createElement('span');
            outer.className = 'wd';
            inner.textContent = part;
            inner.style.setProperty('--i', String(i++));
            outer.appendChild(inner);
            frag.appendChild(outer);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1) {
          walk(child);
        }
      });
    }
    walk(el);
    el.classList.add('is-split');
  }

  var splits = document.querySelectorAll('[data-split]');
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    splits.forEach(function (el) { splitWords(el); io.observe(el); });
  }

  /* ----------- Screen view tabs (01 Company list, 05 Engagement dock) */
  // root [data-screen-app] holds [data-screen-tab] buttons, [data-screen-panel]s and an
  // optional [data-screen-query] the active panel's h3 is typed into. Without JS every
  // panel shows and the tabs stay hidden (CSS keys off .is-tabs).
  var initScreenTabs = function (root) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[data-screen-tab]'));
    var panels = Array.prototype.slice.call(root.querySelectorAll('[data-screen-panel]'));
    var query = root.querySelector('[data-screen-query]');
    if (!tabs.length || tabs.length !== panels.length) return;
    var index = 0, typeTimer = 0, seen = false, hold = false, picked = false, started = false;

    var type = function (text) {
      window.clearTimeout(typeTimer);
      if (!query) return;
      if (reduce) { query.textContent = text; return; }
      var n = 0;
      var step = function () {
        n += 1;
        query.textContent = text.slice(0, n);
        if (n < text.length) typeTimer = window.setTimeout(step, 32);
      };
      step();
    };
    var select = function (i, focus) {
      index = (i + tabs.length) % tabs.length;
      tabs.forEach(function (t, n) {
        var on = n === index;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
      });
      panels.forEach(function (p, n) { p.hidden = n !== index; });
      var h = panels[index].querySelector('h3');
      type(h ? h.textContent.replace(/\s+/g, ' ').trim() : '');
      if (focus) tabs[index].focus();
    };

    tabs.forEach(function (t, n) {
      t.addEventListener('click', function () { picked = true; select(n); });
      t.addEventListener('keydown', function (e) {
        var to = -1;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') to = index + 1;
        else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') to = index - 1;
        else if (e.key === 'Home') to = 0;
        else if (e.key === 'End') to = tabs.length - 1;
        if (to === -1) return;
        e.preventDefault();
        picked = true;
        select(to, true);
      });
    });
    root.classList.add('is-tabs');
    panels.forEach(function (p, n) { p.hidden = n !== 0; });

    // slow auto-advance while on screen, paused on hover/focus, off once the visitor picks
    if (!reduce && 'IntersectionObserver' in window) {
      root.addEventListener('pointerenter', function () { hold = true; });
      root.addEventListener('pointerleave', function () { hold = false; });
      root.addEventListener('focusin', function () { hold = true; });
      root.addEventListener('focusout', function () { hold = false; });
      new IntersectionObserver(function (entries) {
        seen = entries[0].isIntersecting;
        if (seen && !started) {
          started = true;
          select(0);
          window.setInterval(function () {
            if (seen && !hold && !picked && !document.hidden) select(index + 1);
          }, 5500);
        }
      }, { threshold: 0.45 }).observe(root);
    }
  };
  Array.prototype.forEach.call(document.querySelectorAll('[data-screen-app]'), initScreenTabs);

  /* ---------------------------------------- Hero: VATZ aperture */
  var hero = document.querySelector('[data-hero]');
  if (hero) {
    var pin = hero.querySelector('.hm-hero-pin');
    var ap = hero.querySelector('[data-aperture]');
    // Wordmark box (logo viewBox) and the zoom target: centre of the "T" stem
    var LW = 1080, LH = 373.55, TX = 677.5, TY = 230;
    var h = { p: 0, mx: 0.5, my: 0.5, tx: 0.5, ty: 0.5 };
    var gone = false;

    var layoutHero = function () {
      var w = pin.clientWidth, ht = pin.clientHeight;
      // logo size: ~46% of the width on desktop (72% on phones), at most 32% of the height
      var k = Math.min((w > ht ? 0.46 : 0.72) * w / LW, 0.32 * ht / LH);
      var vw = w / k, vhh = ht / k;
      var vx = LW / 2 - vw / 2;
      var vy = LH / 2 - vhh / 2 + vhh * 0.03; // a touch above centre, balanced with the title below
      ap.setAttribute('viewBox', [vx, vy, vw, vhh].map(function (n) { return n.toFixed(2); }).join(' '));
      ap.style.transformOrigin = ((TX - vx) * k).toFixed(1) + 'px ' + ((TY - vy) * k).toFixed(1) + 'px';
    };
    layoutHero();
    window.addEventListener('resize', layoutHero);

    if (!reduce) {
      hero.classList.add('is-pinned');
      var body = document.body;
      var inHero = false;
      var heroLogo = false;
      var MAX_ZOOM = Math.log(66); // smaller logo -> deeper push to fill the screen through the T
      if (finePointer) {
        hero.addEventListener('pointermove', function (e) {
          h.tx = e.clientX / window.innerWidth;
          h.ty = e.clientY / window.innerHeight;
        });
      }
      tasks.push(function (dt) {
        var r = hero.getBoundingClientRect();
        var on = r.bottom > vh * 0.15;
        if (on !== inHero) { inHero = on; body.classList.toggle('in-hero', on); }
        if (r.bottom < -50) return;

        // Pin height (svh) is stable on mobile, unlike innerHeight while the URL bar moves
        var target = clamp(-r.top / (r.height - pin.offsetHeight), 0, 1);
        h.p = follow(h.p, target, 0.16, dt);
        h.mx = follow(h.mx, h.tx, 0.06, dt);
        h.my = follow(h.my, h.ty, 0.06, dt);

        // Zoom 2% -> 62% of the pin. Scale grows exponentially with a linear input, so every
        // scroll step feels like the same push forward (no slow start, no sudden leap).
        var z = clamp((h.p - 0.02) / 0.6, 0, 1);
        var zs = z * z * (3 - 2 * z) * 0.25 + z * 0.75; // a touch of softness at both ends
        // no transform at all while unzoomed, so the logo is never rasterised (stays sharp)
        var sc = Math.exp(MAX_ZOOM * zs);
        setStyle(ap, 'transform', sc < 1.0005 ? 'none' : 'scale(' + sc.toFixed(3) + ')');
        setStyle(ap, 'opacity', (1 - clamp((zs - 0.92) / 0.08, 0, 1)).toFixed(3));

        setVar(hero, '--hz', zs);
        setVar(hero, '--hu', 1 - clamp(h.p / 0.09, 0, 1));
        setVar(hero, '--hf', clamp((h.p - 0.56) / 0.16, 0, 1));
        setVar(hero, '--hd', clamp((h.p - 0.84) / 0.16, 0, 1));
        setVar(hero, '--mx', h.mx);
        setVar(hero, '--my', h.my);

        var g = h.p > 0.07;
        if (g !== gone) { gone = g; hero.classList.toggle('is-gone', g); }

        // One logo on screen at a time: the header logo stays hidden while the big hero
        // logo is still readable, and arrives once the camera has pushed through it
        var lo = inHero && zs < 0.22;
        if (lo !== heroLogo) { heroLogo = lo; body.classList.toggle('hero-logo-on', lo); }
      });
    }
  }

  if (reduce) return;
  document.documentElement.classList.add('has-motion');

  /* ----------------------------------------- Velocity marquee */
  var marquee = document.querySelector('.hm-marquee');
  var track = marquee && marquee.querySelector('.hm-marquee-track');
  var vel = 0;
  if (track) {
    marquee.classList.add('is-driven');
    var mx = 0, half = track.scrollWidth / 2, dir = 1, skew = 0;
    window.addEventListener('resize', function () { half = track.scrollWidth / 2; });
    tasks.push(function (dt) {
      var r = marquee.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      if (Math.abs(vel) > 0.4) dir = vel > 0 ? 1 : -1;
      mx -= (0.6 + Math.min(Math.abs(vel), 60) * 0.14) * dir * (dt / 16.67);
      if (mx <= -half) mx += half;
      if (mx > 0) mx -= half;
      skew = follow(skew, clamp(vel * 0.18, -7, 7), 0.12, dt);
      setStyle(track, 'transform', 'translate3d(' + mx.toFixed(1) + 'px,0,0) skewX(' + (-skew).toFixed(2) + 'deg)');
    });
  }

  /* ------------------- Commitment: focus reel (rail, dot, rolling counter) */
  // The step nearest the middle of the screen is in focus (--f), a lilac rail fills key to
  // key with a dot riding it (--cm-p), the sticky counter rolls to the active step (--cm-i).
  var commit = document.querySelector('[data-commit]');
  var cmTrack = commit && commit.querySelector('[data-commit-track]');
  if (commit && cmTrack) {
    var cmSteps = Array.prototype.slice.call(cmTrack.querySelectorAll('.hm-path-step'));
    var cmRail = cmTrack.querySelector('.hm-cm-rail');
    var cmC = [], cmF = cmSteps.map(function () { return 0; }), cmP = 0, cmI = 0;
    var measureCommit = function () {
      cmC = cmSteps.map(function (li) {
        var key = li.querySelector('.hm-path-key');
        return li.offsetTop + key.offsetTop + key.offsetHeight / 2;
      });
      var len = cmC[cmC.length - 1] - cmC[0];
      setStyle(cmRail, 'top', cmC[0] + 'px');
      setStyle(cmRail, 'height', len + 'px');
      setVar(commit, '--cm-h', len);
    };
    measureCommit();
    window.addEventListener('resize', measureCommit);
    window.addEventListener('load', measureCommit);
    tasks.push(function (dt) {
      var r = cmTrack.getBoundingClientRect();
      if (r.bottom < -vh * 0.2 || r.top > vh * 1.2) return;
      var n = cmC.length, c0 = cmC[0], cN = cmC[n - 1];
      var pos = clamp(vh * 0.5 - r.top, c0, cN);
      var gap = (cN - c0) / (n - 1);
      var active = 0, best = Infinity;
      cmP = follow(cmP, (pos - c0) / (cN - c0), 0.14, dt);
      setVar(commit, '--cm-p', cmP);
      for (var i = 0; i < n; i++) {
        var d = Math.abs(pos - cmC[i]);
        if (d < best) { best = d; active = i; }
        cmF[i] = follow(cmF[i], clamp(1 - d / (gap * 0.85), 0, 1), 0.12, dt);
        setVar(cmSteps[i], '--f', cmF[i]);
      }
      for (var j = 0; j < n; j++) {
        var on = j === active;
        if (cmSteps[j].__on !== on) { cmSteps[j].__on = on; cmSteps[j].classList.toggle('is-on', on); }
      }
      cmI = follow(cmI, active, 0.1, dt);
      setVar(commit, '--cm-i', cmI);
    });
  }

  /* ------------------------- At a glance: counters roll in on reveal */
  document.querySelectorAll('.hm-facts .hm-fact-n').forEach(function (n) {
    var text = n.textContent.trim();
    n.setAttribute('aria-label', text);
    n.textContent = '';
    var roll = document.createElement('span');
    roll.className = 'hm-roll';
    roll.setAttribute('aria-hidden', 'true');
    text.split('').forEach(function (ch, i) {
      var win = document.createElement('span');
      win.className = 'hm-roll-win';
      var strip = document.createElement('span');
      strip.className = 'hm-roll-strip';
      // two turns of 0–9: the digit spins through a full cycle and lands on the
      // second one; later digits start a beat after earlier ones
      for (var k = 0; k < 20; k++) {
        var d = document.createElement('span');
        d.textContent = String(k % 10);
        strip.appendChild(d);
      }
      strip.style.setProperty('--to', String(10 + parseInt(ch, 10)));
      strip.style.setProperty('--dd', (i * 0.12) + 's');
      win.appendChild(strip);
      roll.appendChild(win);
    });
    n.appendChild(roll);
  });

  /* ------------------------- Design -> Build -> Market: pinned scene */
  var dbm = document.querySelector('[data-dbm]');
  if (dbm) {
    var dbmPin = dbm.querySelector('.hm-dbm-pin');
    var dbmCount = dbm.querySelector('.hm-dbm-count');
    var dbmPath = dbm.querySelector('.hm-dbm-path');
    var dbmEcho = dbm.querySelector('.hm-dbm-echo');
    var dbmG = dbm.querySelector('.hm-dbm-g');
    var dbmDot = dbm.querySelector('.hm-dbm-dot');

    // Each word becomes letters inside one mask (the word stays readable via aria-label)
    var dbmWords = Array.prototype.map.call(dbm.querySelectorAll('.hm-dbm-item'), function (item) {
      var w = item.querySelector('.hm-dbm-word');
      var text = w.textContent.trim();
      w.setAttribute('aria-label', text);
      w.textContent = '';
      var mask = document.createElement('span');
      mask.className = 'hm-dbm-letters';
      mask.setAttribute('aria-hidden', 'true');
      var letters = [];
      text.split('').forEach(function (ch) {
        var l = document.createElement('span');
        l.className = 'hm-dbm-ch';
        l.textContent = ch;
        mask.appendChild(l);
        letters.push(l);
      });
      var stop = document.createElement('span');
      stop.className = 'hm-dbm-stop';
      mask.appendChild(stop);
      letters.push(stop);
      w.appendChild(mask);
      return { item: item, letters: letters, sub: item.querySelector('.hm-dbm-sub') };
    });

    // Outline shapes sampled at the same angles, so they morph point for point:
    // circle (Design) -> square (Build) -> triangle pointing up (Market).
    // Corners fall exactly on samples, so the square and triangle stay crisp.
    var DBM_N = 96;
    var dbmShapes = [
      { r: 150 },
      { rin: 122, n: [0, 90, 180, 270] },
      { rin: 92, n: [-30, 90, 210] }
    ];
    var dbmRadius = function (sh, th) {
      if (sh.r) return sh.r;
      var best = -2;
      for (var i = 0; i < sh.n.length; i++) {
        var cs = Math.cos(th - sh.n[i] * Math.PI / 180);
        if (cs > best) best = cs;
      }
      return sh.rin / best;
    };
    var dbmTable = dbmShapes.map(function (sh) {
      var a = [];
      for (var k = 0; k < DBM_N; k++) a.push(dbmRadius(sh, -Math.PI / 2 + k * 2 * Math.PI / DBM_N));
      return a;
    });
    var dbmShapePath = function (f, scale) {
      var i = Math.min(1, Math.floor(f)), t = f - i, d = '';
      for (var k = 0; k < DBM_N; k++) {
        var r = (dbmTable[i][k] + (dbmTable[i + 1][k] - dbmTable[i][k]) * t) * scale;
        var th = -Math.PI / 2 + k * 2 * Math.PI / DBM_N;
        d += (k ? 'L' : 'M') + (Math.cos(th) * r).toFixed(1) + ' ' + (Math.sin(th) * r).toFixed(1);
      }
      return d + 'Z';
    };
    var dbmLastD = '', dbmLastE = '';

    // scroll 0..1 -> position 0..2 with long holds on each word
    var dbmSeg = [[0.16, 0.42], [0.58, 0.84]];
    var dbmPos = function (p) {
      var v = 0;
      for (var i = 0; i < dbmSeg.length; i++) {
        var t = clamp((p - dbmSeg[i][0]) / (dbmSeg[i][1] - dbmSeg[i][0]), 0, 1);
        v += t * t * (3 - 2 * t);
      }
      return v;
    };

    var dbmF = 0, dbmE = 0, dbmActive = -1;
    var dbmRender = function () {
      // words: letters rise in from below (first letter first) and leave through
      // the top (first letter first), each with a slight tilt
      for (var i = 0; i < dbmWords.length; i++) {
        var wd = dbmWords[i];
        var d = dbmF - i;
        // sequential hand-off: the old word is gone by the midpoint, then the new
        // one rises in; the morphing shape carries the motion across the gap
        var a = clamp(1 - Math.abs(d) * 2, 0, 1);
        setStyle(wd.item, 'visibility', a > 0.001 ? 'visible' : 'hidden');
        var n = wd.letters.length;
        for (var j = 0; j < n; j++) {
          // stagger: the first letter leads both on the way in and on the way out
          var s = j / (n - 1 || 1);
          var lp = clamp(a * 1.75 - (d <= 0 ? s : 1 - s) * 0.75, 0, 1);
          var e = 1 - Math.pow(1 - lp, 3);
          var dir = d <= 0 ? 1 : -1;
          setStyle(wd.letters[j], 'opacity', e.toFixed(3));
          setStyle(wd.letters[j], 'transform', e > 0.999 ? 'none' :
            'translate(0,' + ((1 - e) * 1.1 * dir).toFixed(3) + 'em) rotate(' + ((1 - e) * 7 * dir).toFixed(2) + 'deg)');
        }
        var so = Math.pow(a, 2.5);
        setStyle(wd.sub, 'opacity', so.toFixed(3));
        setStyle(wd.sub, 'transform', so > 0.999 ? 'none' : 'translate(0,' + ((1 - so) * 0.8 * (d <= 0 ? 1 : -1)).toFixed(3) + 'rem)');
      }

      // shape: morph + slow turn; the dashed echo follows on a softer spring
      var dPath = dbmShapePath(dbmF, 1);
      if (dPath !== dbmLastD) { dbmLastD = dPath; dbmPath.setAttribute('d', dPath); }
      var dEcho = dbmShapePath(dbmE, 1.24);
      if (dEcho !== dbmLastE) { dbmLastE = dEcho; dbmEcho.setAttribute('d', dEcho); }
      // turn while morphing and land upright: square at 90deg, triangle at 240deg
      var rot = dbmF <= 1 ? dbmF * 90 : 90 + (dbmF - 1) * 150;
      dbmG.setAttribute('transform', 'rotate(' + rot.toFixed(2) + ')');
      // the echo turns the other way and also lands upright
      var rotE = -(dbmE <= 1 ? dbmE * 90 : 90 + (dbmE - 1) * 150);
      dbmEcho.setAttribute('transform', 'rotate(' + rotE.toFixed(2) + ')');

      // the logo dot travels a third of the way round the outline per word
      var th = -Math.PI / 2 + dbmF * (2 * Math.PI / 3);
      var ii = Math.min(1, Math.floor(dbmF)), tt = dbmF - ii;
      var rr = dbmRadius(dbmShapes[ii], th) + (dbmRadius(dbmShapes[ii + 1], th) - dbmRadius(dbmShapes[ii], th)) * tt;
      dbmDot.setAttribute('cx', (Math.cos(th) * rr).toFixed(1));
      dbmDot.setAttribute('cy', (Math.sin(th) * rr).toFixed(1));

      var idx = Math.round(dbmF);
      if (idx !== dbmActive) {
        dbmActive = idx;
        if (dbmCount) dbmCount.textContent = '0' + (idx + 1) + ' / 03';
      }
    };
    dbmRender();

    tasks.push(function (dt) {
      var r = dbm.getBoundingClientRect();
      if (r.top > vh * 1.2 || r.bottom < -vh * 0.2) return;
      var p = clamp(-r.top / Math.max(1, r.height - dbmPin.offsetHeight), 0, 1);
      var target = dbmPos(p);
      var f0 = dbmF, e0 = dbmE;
      dbmF = follow(dbmF, target, 0.09, dt);
      dbmE = follow(dbmE, target, 0.045, dt);
      if (dbmF !== f0 || dbmE !== e0) dbmRender();
    });
  }

  /* -------------------------------- Pinned reel: the name, decoded */
  var reel = document.querySelector('[data-reel]');
  if (reel) {
    var steps = reel.querySelectorAll('[data-reel-step]');
    var shots = reel.querySelectorAll('[data-reel-img]');
    var keys = reel.querySelectorAll('[data-reel-key]');
    var rp = 0, stage = 0;
    reel.classList.add('is-pinned');
    tasks.push(function (dt) {
      var r = reel.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 1.5) return;
      var total = r.height - vh;
      rp = follow(rp, clamp(-r.top / total, 0, 1), 0.1, dt);
      setVar(reel, '--reel', ease(clamp(rp / 0.22, 0, 1)));
      setVar(reel, '--reel-p', rp);
      // V until 34%, then A, T, Z every 22%
      var s = clamp(Math.floor((rp - 0.12) / 0.22), 0, 3);
      if (s !== stage) {
        stage = s;
        steps.forEach(function (el, n) {
          el.classList.toggle('is-active', n === s);
          el.classList.toggle('is-past', n < s);
        });
        shots.forEach(function (el, n) { el.classList.toggle('is-active', n === s); });
        keys.forEach(function (el, n) { el.classList.toggle('is-active', n <= s); });
      }
    });
  }

  /* -------------------------------------- Highlighted sentences */
  var hls = Array.prototype.map.call(document.querySelectorAll('.hm-hl'), function (el) {
    return { el: el, v: 0 };
  });
  if (hls.length) {
    tasks.push(function (dt) {
      hls.forEach(function (o) {
        var r = o.el.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        o.v = follow(o.v, clamp((vh * 0.88 - r.top) / (vh * 0.4), 0, 1), 0.08, dt);
        setVar(o.el, '--hl', o.v);
      });
    });
  }

  /* ------------------------------------------- Image parallax */
  var pars = Array.prototype.map.call(document.querySelectorAll('[data-parallax]'), function (el) {
    return { el: el, v: 0 };
  });
  if (pars.length) {
    tasks.push(function (dt) {
      pars.forEach(function (o) {
        var r = o.el.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        var off = (r.top + r.height / 2 - vh / 2) / vh; // -1 … 1
        o.v = follow(o.v, off * -6, 0.12, dt);
        setVar(o.el, '--py', o.v);
      });
    });
  }

  /* ----------------------------------------------------- Loop */
  var last = performance.now();
  var lastY = window.scrollY;
  function frame(now) {
    var dt = Math.min(64, now - last);
    var y = window.scrollY;
    vel = follow(vel, y - lastY, 0.2, dt);
    last = now;
    lastY = y;
    for (var i = 0; i < tasks.length; i++) tasks[i](dt);
    window.requestAnimationFrame(frame);
  }
  window.requestAnimationFrame(frame);
})();
