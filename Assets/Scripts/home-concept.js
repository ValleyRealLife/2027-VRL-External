/**
 * Homepage concepts — Valley Real Life 2027 (/home-concept-1 … -4 only).
 *
 * Loaded by Assets/Lava/HomeConcept/Switcher.lava (end of each concept page), deferred, after the Homepage
 * layout's GSAP + ScrollTrigger and home.js (home.js skips its own hero
 * choreography here: there's no #stage). Every part is an enhancement and
 * looks for its own hooks, so each direction (and each section, once split
 * into blocks) only runs what it has:
 *
 *   Shared   background videos, the header over dark sections, entrances,
 *            the message player, photo swaps, live countdowns
 *   A        the hero video settling into its frame (and Messages
 *            opening out of one); the Next Steps fan;
 *            the Kids photos'
 *            turning wheels and helium float
 *   B        prints drifting at their own pace
 *   C        rows that show their photo by the pointer; the jump list
 *   D        the tile spotlight under the pointer
 *
 * prefers-reduced-motion: nothing autoplays, swaps or drifts; entrances are
 * skipped (the CSS shows everything in place).
 */
window.VRLHomeConcept = { version: '1' };

(function () {
  'use strict';

  var root = document.documentElement;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var header = document.querySelector('.site-header');
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  if (hasGsap) {
    gsap.registerPlugin(ScrollTrigger);
  }

  /* ---------- In-page links glide ----------
     The concept pages turn the theme's smooth scrolling off at the page
     level (home-concept.scss, html.hc-js): a ScrollTrigger refresh (window
     resize, the load event) jumps the page to measure, and with smooth
     scrolling that jump animated, so every trigger was measured off by the
     scroll position (after a resize while scrolled down, the frames, the fan
     and the wheels sat at their end state). Links to a spot on the page
     still scroll smoothly, here. */
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey) return;
    var link = e.target.closest && e.target.closest('a[href^="#"]');
    var id = link && link.getAttribute('href').slice(1);
    var target = id && document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    if (history.pushState) history.pushState(null, '', '#' + id);
  });

  /* ---------- Background videos [data-hc-video] ----------
     The source suits the screen (Small on phones, Large from 900px). Plays
     muted while on screen; the toggle ([data-hc-video-toggle="<id>"])
     pauses and resumes, and a pause sticks. Reduced motion: the poster
     only, until the toggle is pressed. */
  document.querySelectorAll('[data-hc-video]').forEach(function (wrap) {
    var video = wrap.querySelector('video');
    if (!video) return;
    var toggle = wrap.id ? document.querySelector('[data-hc-video-toggle="' + wrap.id + '"]') : null;
    var label = toggle && toggle.querySelector('[data-hc-video-label]');
    var src = window.innerWidth >= 900 ? wrap.getAttribute('data-src-lg') : wrap.getAttribute('data-src-sm');
    var userPaused = reduced;
    var loaded = false;
    var onScreen = true;

    var setState = function (paused) {
      if (!toggle) return;
      toggle.setAttribute('aria-pressed', paused ? 'true' : 'false');
      if (label) label.textContent = paused ? 'Play the background video' : 'Pause the background video';
    };
    var play = function () {
      if (!src) return;
      if (!loaded) { video.src = src; loaded = true; }
      var r = video.play();
      if (r && r.catch) r.catch(function () { setState(true); });
      setState(false);
    };
    var pause = function () { video.pause(); setState(true); };

    if (!src) { if (toggle) toggle.hidden = true; return; }
    setState(userPaused);
    if (!userPaused) play();

    if (toggle) toggle.addEventListener('click', function () {
      if (video.paused) { userPaused = false; play(); } else { userPaused = true; pause(); }
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        onScreen = entries[0].isIntersecting;
        if (userPaused) return;
        if (onScreen) play(); else video.pause();
      }).observe(wrap);
    }
  });

  /* ---------- The header over dark sections [data-hc-dark] ----------
     While one is under the bar: the theme's dark bar (data-tone="dark").
     Over a full-bleed hero ([data-hc-clear]) no bar, just the links over
     the picture, and the bar fades in (--hc-bar 0 → 1, the CSS) as the
     picture leaves: its bottom edge rising the last stretch to the bar, or
     (desktop) its frame fading out, whichever is further along. The links
     swap to ink before the bar is half in. Anything Site.Master set is put
     back after. */
  var syncHeader = function () {};
  var darks = Array.prototype.slice.call(document.querySelectorAll('[data-hc-dark]'));
  if (header && darks.length) {
    var baseTone = header.getAttribute('data-tone');
    var ticking = false;
    var update = function () {
      ticking = false;
      var line = header.getBoundingClientRect().bottom - 1;
      var span = Math.min(160, Math.max(90, window.innerHeight * 0.15));
      var over = null, bar = 1;
      for (var i = 0; i < darks.length; i++) {
        var r = darks[i].getBoundingClientRect();
        if (r.top > line || r.bottom < line) continue;
        bar = 1;
        if (darks[i].hasAttribute('data-hc-clear')) {
          var near = (line + span - r.bottom) / span;
          var fr = darks[i].querySelector('[data-hca-frame]');
          var op = fr ? parseFloat(getComputedStyle(fr).opacity) : 1;
          bar = Math.max(0, Math.min(1, Math.max(near, isNaN(op) ? 0 : 1 - op)));
          if (bar >= 1) continue;   // gone: the page's own bar
        }
        over = darks[i]; break;
      }
      var clear = !!over && over.hasAttribute('data-hc-clear');
      if (over && (!clear || bar < 0.45)) header.setAttribute('data-tone', 'dark');
      else if (baseTone) header.setAttribute('data-tone', baseTone);
      else header.removeAttribute('data-tone');
      header.setAttribute('data-hc-clear', clear ? 'true' : 'false');
      header.style.setProperty('--hc-bar', clear ? bar.toFixed(3) : '1');
    };
    var onScroll = function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    syncHeader = onScroll;
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
  }

  /* ---------- Entrances [data-hc-reveal], [data-hc-stagger] ---------- */
  var reveals = document.querySelectorAll('[data-hc-reveal], [data-hc-stagger], [data-hcc-wipe]');
  if (reduced || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('is-in'); io.unobserve(entry.target); }
      });
    }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });   /* as its top comes into view: grids taller than the screen count too */
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Message player (#hc-player, opened by [data-hc-watch]) ----------
     Rock's player wraps a Vimeo iframe or a <video>; both are handled (as
     home.js does on the homepage). */
  var player = document.getElementById('hc-player');
  if (player) {
    var lastTrigger = null;
    var command = function (method) {
      var v = player.querySelector('video');
      if (v) { var r = v[method](); if (r && r.catch) r.catch(function () {}); return; }
      var frame = player.querySelector('iframe');
      if (frame && frame.contentWindow) frame.contentWindow.postMessage(JSON.stringify({ method: method }), '*');
    };
    var closeBtn = player.querySelector('.hc-player__close');
    var openPlayer = function (trigger) {
      lastTrigger = trigger;
      player.setAttribute('data-open', 'true');
      player.setAttribute('aria-hidden', 'false');
      document.body.classList.add('is-locked');
      if (closeBtn) closeBtn.focus();
      setTimeout(function () { command('play'); }, reduced ? 0 : 300);
    };
    var closePlayer = function () {
      if (player.getAttribute('data-open') !== 'true') return;
      command('pause');
      player.setAttribute('data-open', 'false');
      player.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('is-locked');
      if (lastTrigger) lastTrigger.focus();
    };
    document.addEventListener('click', function (e) {
      var open = e.target.closest('[data-hc-watch]');
      if (open) { e.preventDefault(); openPlayer(open); return; }
      if (e.target.closest('[data-hc-watch-close]')) closePlayer();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closePlayer();
      if (e.key === 'Tab' && player.getAttribute('data-open') === 'true') {
        /* keep focus inside the pop-up */
        var f = player.querySelectorAll('button, iframe, [href], [tabindex]:not([tabindex="-1"])');
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  } else {
    /* No video for the latest message: the watch buttons go to the archive instead */
    document.querySelectorAll('[data-hc-watch]').forEach(function (b) { b.hidden = b.tagName === 'BUTTON' && b.classList.contains('btn'); });
  }

  /* ---------- Photo swaps [data-hc-swap] ----------
     Every few seconds one tile ([data-hc-swap-tile]) cross-fades to the
     next photo in the pool (data-hc-swap-pool: a JSON list of URLs), and
     the photo it replaces goes to the back of the pool. Only while on
     screen; the section's [data-hc-swap-toggle] pauses it for good. */
  document.querySelectorAll('[data-hc-swap]').forEach(function (box) {
    var pool = [];
    try { pool = JSON.parse(box.getAttribute('data-hc-swap-pool') || '[]'); } catch (e) {}
    var tiles = box.querySelectorAll('[data-hc-swap-tile]');
    var scope = box.closest('section') || document;
    var toggle = scope.querySelector('[data-hc-swap-toggle]');
    var label = toggle && toggle.querySelector('[data-hc-swap-label]');
    if (reduced || !pool.length || !tiles.length) { if (toggle) toggle.hidden = true; return; }
    var paused = false, timer = null, last = -1, onScreen = true;
    var every = parseInt(box.getAttribute('data-hc-swap-every'), 10) || 3200;

    var swap = function () {
      var i;
      do { i = Math.floor(Math.random() * tiles.length); } while (i === last && tiles.length > 1);
      last = i;
      var tile = tiles[i];
      var old = tile.querySelector('img:last-of-type');
      var img = new Image();
      img.alt = ''; img.decoding = 'async';
      img.onload = function () {
        img.style.opacity = '0';
        tile.appendChild(img);
        requestAnimationFrame(function () { requestAnimationFrame(function () { img.style.opacity = '1'; }); });
        setTimeout(function () { if (old && old.parentNode) old.parentNode.removeChild(old); }, 1400);
      };
      var next = pool.shift();
      if (old) pool.push(old.getAttribute('src'));
      img.src = next;
    };
    var start = function () { if (!timer && !paused && onScreen && !document.hidden) timer = setInterval(swap, every); };
    var stop = function () { clearInterval(timer); timer = null; };
    start();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) { onScreen = entries[0].isIntersecting; if (onScreen) start(); else stop(); }).observe(box);
    }
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
    if (toggle) toggle.addEventListener('click', function () {
      paused = !paused;
      toggle.setAttribute('aria-pressed', paused ? 'true' : 'false');
      if (label) label.textContent = paused ? 'Play photos' : 'Pause photos';
      if (paused) stop(); else start();
    });
  });

  /* ---------- Drift [data-hc-speed] ----------
     Each element rises at its own pace as its section scrolls away
     (B's prints): speed × half a screen over the section's scroll. GSAP
     moves --hc-drift (CSS turns it into the transform), never y: GSAP
     would bake the prints' tilt and drop-in into its own transform and
     freeze them mid-animation. */
  if (hasGsap && !reduced) {
    gsap.utils.toArray('[data-hc-speed]').forEach(function (el) {
      var speed = parseFloat(el.getAttribute('data-hc-speed')) || 0.4;
      gsap.to(el, {
        '--hc-drift': function () { return (-speed * window.innerHeight * 0.5) + 'px'; },
        ease: 'none',
        scrollTrigger: { trigger: el.closest('section'), start: 'top top', end: 'bottom top', scrub: true, invalidateOnRefresh: true }
      });
    });
  }

  /* ---------- C: a row's photo follows the pointer [data-hcc-peek] ----------
     Desktop with a mouse only (phones show each row's thumbnail instead).
     One follower per list, fixed at the pointer, easing after it. */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('[data-hcc-peek]').forEach(function (list) {
      var peek = document.createElement('div');
      peek.className = 'hcc-peek';
      peek.setAttribute('aria-hidden', 'true');
      var pic = document.createElement('img');
      pic.alt = '';
      peek.appendChild(pic);
      document.body.appendChild(peek);
      var tx = 0, ty = 0, x = 0, y = 0, raf = null, on = false;
      var ease = reduced ? 1 : 0.16;
      var loop = function () {
        x += (tx - x) * ease; y += (ty - y) * ease;
        peek.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
        raf = (on || Math.abs(tx - x) + Math.abs(ty - y) > 0.5) ? requestAnimationFrame(loop) : null;
      };
      var hide = function () { on = false; peek.classList.remove('is-on'); };
      list.addEventListener('pointermove', function (e) {
        var row = e.target.closest('[data-hcc-img]');
        if (!row) { hide(); return; }
        var src = row.getAttribute('data-hcc-img');
        if (pic.getAttribute('src') !== src) pic.setAttribute('src', src);
        if (row.hasAttribute('data-hcc-wide')) peek.setAttribute('data-wide', ''); else peek.removeAttribute('data-wide');
        tx = Math.min(e.clientX + 32, window.innerWidth - peek.offsetWidth - 16);
        ty = e.clientY - peek.offsetHeight / 2;
        if (!on) { x = tx; y = ty + 20; on = true; peek.classList.add('is-on'); }
        if (!raf) raf = requestAnimationFrame(loop);
      });
      list.addEventListener('pointerleave', hide);
      window.addEventListener('scroll', hide, { passive: true });
    });
  }

  /* ---------- C: the chapter bar [data-hcc-chapters] ----------
     Shows once the hero is gone and until the last chapter ends; the
     chapter under the bar is aria-current (green underline). */
  var bar = document.querySelector('[data-hcc-chapters]');
  if (bar) {
    var barHero = bar.closest('section');
    var barLinks = Array.prototype.slice.call(bar.querySelectorAll('a'));
    var chapters = Array.prototype.slice.call(document.querySelectorAll('[data-hcc-chapter]'));
    var lastChapter = chapters[chapters.length - 1];
    var barTick = false;
    var barUpdate = function () {
      barTick = false;
      var headerBottom = header ? header.getBoundingClientRect().bottom : 0;
      var past = barHero.getBoundingClientRect().bottom < headerBottom + 40;
      var before = !lastChapter || lastChapter.getBoundingClientRect().bottom > headerBottom + 200;
      bar.setAttribute('data-show', past && before ? 'true' : 'false');
      var line = headerBottom + 52 + window.innerHeight * 0.25, current = null;
      chapters.forEach(function (c) { if (c.getBoundingClientRect().top <= line) current = c; });
      barLinks.forEach(function (a) {
        if (current && a.getAttribute('href') === '#' + current.id) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    };
    barUpdate();
    window.addEventListener('scroll', function () { if (!barTick) { barTick = true; requestAnimationFrame(barUpdate); } }, { passive: true });
  }

  /* ---------- C: the "Discover VRL" badge turns as the page scrolls ---------- */
  var ring = document.querySelector('[data-hcc-badge] .hcc-badge__ring');
  if (ring && hasGsap && !reduced) {
    gsap.to(ring, { rotate: 540, transformOrigin: '50% 50%', ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.6 } });
  }

  /* ---------- D: live countdown [data-hc-countdown] ----------
     data-start / data-end / data-now are Rock's local time; the gap is
     measured from data-now, so the visitor's own clock and time zone
     don't matter. Updates every 20 seconds; becomes "Happening now". */
  document.querySelectorAll('[data-hc-countdown]').forEach(function (el) {
    var out = el.querySelector('[data-hc-countdown-text]');
    var start = Date.parse(el.getAttribute('data-start'));
    var end = Date.parse(el.getAttribute('data-end'));
    var serverNow = Date.parse(el.getAttribute('data-now'));
    if (!out || isNaN(start) || isNaN(serverNow)) return;
    var t0 = Date.now();
    var plural = function (n, word) { return n + ' ' + word + (n === 1 ? '' : 's'); };
    var render = function () {
      var now = serverNow + (Date.now() - t0);
      var mins = Math.ceil((start - now) / 60000);
      if (mins <= 0) {
        out.textContent = (!isNaN(end) && now < end) ? 'Happening now' : 'Just finished';
        return false;
      }
      var d = Math.floor(mins / 1440), h = Math.floor((mins % 1440) / 60), m = mins % 60;
      out.textContent = d > 0 ? 'in ' + plural(d, 'day') + (h ? ', ' + plural(h, 'hr') : '')
        : h > 0 ? 'in ' + plural(h, 'hr') + ', ' + m + ' min'
        : 'in ' + m + ' min';
      return true;
    };
    if (render()) { var iv = setInterval(function () { if (!render()) clearInterval(iv); }, 20000); }
  });

  /* ---------- D: the spotlight under the pointer (.hcd-tile) ---------- */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && document.querySelector('.hcd-tile')) {
    document.addEventListener('pointermove', function (e) {
      var tile = e.target.closest && e.target.closest('.hcd-tile');
      if (!tile) return;
      var r = tile.getBoundingClientRect();
      tile.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      tile.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
  }

  /* ---------- A: the Kids photos ----------
     The dashed wheels turn as the section scrolls past, and the circles
     float like balloons with a little helium (the live homepage's Kids
     motion, home.js; own hooks here, so home.js doesn't pick them up). */
  if (hasGsap && !reduced) {
    gsap.utils.toArray('[data-hca-wheel]').forEach(function (wheel, i) {
      gsap.to(wheel, {
        rotate: i % 2 ? -210 : 210, transformOrigin: '50% 50%', ease: 'none',
        scrollTrigger: { trigger: wheel.closest('section'), start: 'top bottom', end: 'bottom top', scrub: 0.8 }
      });
    });
    gsap.utils.toArray('[data-hca-float]').forEach(function (el, i) {
      var dir = i % 2 ? -1 : 1;
      var loop = { ease: 'sine.inOut', repeat: -1, yoyo: true };
      gsap.fromTo(el, { y: 0 }, Object.assign({ y: i % 2 ? -16 : -11, duration: 3.4 + i * 0.7, delay: i * 0.35 }, loop));
      gsap.fromTo(el, { x: -6 * dir }, Object.assign({ x: 8 * dir, duration: 5.3 + i * 1.1, delay: i * 0.6 }, loop));
      gsap.fromTo(el, { rotation: -1.6 * dir }, Object.assign({ rotation: 2 * dir, duration: 4.4 + i * 0.9 }, loop));
    });
  }

  /* ---------- A: Next steps outpaces the hero (desktop) ----------
     --hca-accel 0 → 1 while the hero leaves (its top at the top of the
     screen until its bottom is halfway up); the CSS turns it into the
     section's push easing off, so the cards travel farther than the scroll
     and settle overlapping the frame more. Eased in and out, so the speed-up
     builds and fades instead of starting and stopping. */
  var stepsSec = document.querySelector('.hca-steps');
  var stepsHero = document.querySelector('.hca-hero');
  if (stepsSec && stepsHero && hasGsap && !reduced) {
    gsap.matchMedia().add('(min-width: 900px)', function () {
      gsap.fromTo(stepsSec, { '--hca-accel': 0 }, {
        '--hca-accel': 1, ease: 'sine.inOut',
        scrollTrigger: { trigger: stepsHero, start: 'top top', end: 'bottom 50%', scrub: 0.6 }
      });
      return function () { stepsSec.style.removeProperty('--hca-accel'); };
    });
  }

  /* ---------- A: the Next Steps fan opens as it scrolls in (desktop) ----------
     --hca-fan 0 → 1 on the row, scrubbed from the row entering the screen
     until its top is a third of the way down; the CSS turns it into each
     card's spread, tilt and size. Phones keep their grid. */
  var fanRow = document.querySelector('[data-hca-fan], .hca-steps__grid');
  if (fanRow && hasGsap && !reduced) {
    gsap.matchMedia().add('(min-width: 900px)', function () {
      gsap.fromTo(fanRow, { '--hca-fan': 0 }, {
        '--hca-fan': 1, ease: 'none',
        scrollTrigger: { trigger: fanRow, start: 'top bottom', end: 'top 35%', scrub: 0.6 }
      });
      return function () { fanRow.style.removeProperty('--hca-fan'); };
    });
  }

  /* ---------- A: Messages opens out to full width ----------
     The hero's frame in reverse: inset and rounded as the section comes up
     the screen, full width (square corners) by the time its top reaches
     the bottom of the header, which turns dark over it at that point.
     Scrubbed; closes again going back up. */
  /* One 0 → 1 value; the CSS turns it into the inset and corners (sizes
     there, so they follow the width, and nothing for a refresh to reset:
     tweening the px values themselves left the frame stuck at full width
     after a ScrollTrigger refresh while scrolled past it). */
  var msgFrame = document.querySelector('.hca-messages__frame');
  if (msgFrame && hasGsap && !reduced) {
    gsap.fromTo(msgFrame, { '--hca-msg-open': 0 }, {
      '--hca-msg-open': 1, ease: 'none',
      scrollTrigger: {
        trigger: msgFrame, start: 'top 80%',
        end: function () { return 'top ' + (header ? Math.round(header.getBoundingClientRect().bottom) : 0) + 'px'; },
        scrub: 0.6
      }
    });
  }

  /* ---------- A: the hero video settles into its frame ----------
     Scrubbed with the scroll: the frame pulls in from the sides and its
     bottom corners round (--hca-settle 0 → 1; the CSS holds the sizes, as
     Messages, above). The copy: on desktop it lifts and fades with the
     hero; on phones, where it sits low and the buttons are still on screen
     well into the scroll, each piece (tag, headline, times, buttons) fades
     only as it slides up under the header. Reverses going up. */
  var frame = document.querySelector('[data-hca-frame]');
  if (frame && hasGsap && !reduced) {
    var hero = frame.closest('section');
    var copy = hero.querySelector('[data-hca-copy]');
    var headerBottom = function () { return header ? Math.round(header.getBoundingClientRect().bottom) : 0; };
    gsap.fromTo(frame, { '--hca-settle': 0 }, {
      '--hca-settle': 1, ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom 35%', scrub: 0.6 }
    });
    var nextSteps = document.querySelector('.hca-steps');
    gsap.matchMedia().add({ wide: '(min-width: 900px)', narrow: '(max-width: 899px)' }, function (ctx) {
      if (ctx.conditions.wide) {
        gsap.to(copy, {
          y: -60, autoAlpha: 0.15, ease: 'none',
          scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom 35%', scrub: 0.6 }
        });
        /* Then the video fades away under Next steps, so the cards stand
           out on the page: --hca-fade 0 → 1 from the section's top halfway
           up the screen to a fifth of the way down. The CSS fades the frame
           and what's left of the copy, and turns the section label to ink;
           the header's bar follows (syncHeader, also while the scrub
           catches up after the scroll stops). */
        if (nextSteps) {
          /* ScrollTrigger measures the section with its speed-up push still
             on (translateY, --hca-accel at 0), but by the time it's halfway
             up the push has eased off: take it back out, so the fade starts
             where the section is seen, not where it was measured */
          var at = function (share) {
            return function () {
              var push = new DOMMatrix(getComputedStyle(nextSteps).transform).m42 || 0;
              return 'top ' + Math.round(window.innerHeight * share + push) + 'px';
            };
          };
          gsap.fromTo([hero, nextSteps], { '--hca-fade': 0 }, {
            '--hca-fade': 1, ease: 'none',
            scrollTrigger: { trigger: nextSteps, start: at(0.5), end: at(0.2), scrub: 0.6 },
            onUpdate: syncHeader
          });
        }
        return function () {
          hero.style.removeProperty('--hca-fade');
          if (nextSteps) nextSteps.style.removeProperty('--hca-fade');
        };
      } else {
        copy.querySelectorAll('.hca-hero__next, .hca-hero__title, .hca-times, .hca-hero__actions').forEach(function (el) {
          gsap.to(el, {
            autoAlpha: 0, ease: 'none',
            scrollTrigger: {
              trigger: el, scrub: true,
              start: function () { return 'top ' + (headerBottom() + 40) + 'px'; },
              end: function () { return 'bottom ' + headerBottom() + 'px'; }
            }
          });
        });
      }
    });
  }
})();
