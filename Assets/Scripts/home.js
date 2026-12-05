/**
 * Homepage behaviour — Valley Real Life 2027.
 *
 * Loaded (deferred) from Layouts/Homepage.aspx after GSAP + ScrollTrigger.
 * Site-wide behaviour (header, menus, care dialog, cover sections, footer
 * reveal, share dropdowns, events rail arrows) lives in theme.js; this file only holds what the
 * homepage sections need:
 *
 *   1. Messages "Watch now" player hand-off
 *   2. Scroll choreography (GSAP): hero → Next Steps card shuffle, Kids wheels
 *      and balloon drift, Students photo pile
 *
 * Ported from Concepts/Home2027-v1.5.html by tools/port-concept.py. Every
 * piece is an enhancement: the page reads and navigates with this file absent
 * (Layouts/Homepage.aspx adds html.stage-static if it or GSAP fails to load).
 */
window.VRLHome = { version: '1.5' };

(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- messages: play in place ----------
     Latest-message state only (markup: Assets/Lava/HomeMessages.lava). The
     Rock media player is rendered up front, hidden; playing fades the UI
     out, shows the player and starts it; closing pauses it. Rock's player
     wraps either a Vimeo iframe or a <video>, so both are handled. */
  var messages = document.getElementById('messages');
  var player = messages && messages.querySelector('.messages__player');
  if (player) {
    var lastTrigger = null;

    var command = function (method) {
      var video = player.querySelector('video');
      if (video) {
        var r = video[method]();
        if (r && r.catch) r.catch(function () {});   /* autoplay refused: the player's own play button remains */
        return;
      }
      var frame = player.querySelector('iframe');
      if (frame && frame.contentWindow) frame.contentWindow.postMessage(JSON.stringify({ method: method }), '*');
    };
    var open = function (trigger) {
      lastTrigger = trigger;
      messages.setAttribute('data-playing', 'true');
      player.setAttribute('aria-hidden', 'false');
      var closeBtn = messages.querySelector('[data-watch-close]');
      if (closeBtn) closeBtn.focus();
      setTimeout(function () { command('play'); }, reduced.matches ? 0 : 300);   /* after the fade */
    };
    var close = function () {
      if (messages.getAttribute('data-playing') !== 'true') return;
      command('pause');
      messages.setAttribute('data-playing', 'false');
      player.setAttribute('aria-hidden', 'true');
      if (lastTrigger) lastTrigger.focus();
    };

    messages.querySelectorAll('[data-watch]').forEach(function (btn) {
      btn.addEventListener('click', function () { open(btn); });
    });
    var closeBtn = messages.querySelector('[data-watch-close]');
    if (closeBtn) closeBtn.addEventListener('click', close);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
    });
  }
})();

/* ============================================================
   SCROLL CHOREOGRAPHY — GSAP + ScrollTrigger only
   1. Hero → Next Steps: desktop, the fan spreads into a loose row;
      phones, the fan gathers into a loose rail you scroll sideways
      (scrubbed, reverses)
   2. Kids wheels rotate on scroll
   3. Helium-balloon drift on the Kids photos
   4. Students photo pile spreads from a stack as it scrolls in
   Skipped entirely for prefers-reduced-motion (phones then get the
   static swipe rail).

   Starts as soon as the DOM is ready (this file is deferred, after the
   GSAP scripts), not on window load: load waits for every image on the
   page, and until the choreography places the Next Steps cards they would
   sit stacked mid-hero. ScrollTrigger re-measures on load by itself. The
   cards stay hidden until html.stage-ready is set below (_home.scss).
   ============================================================ */
(function (start) {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})(function () {
  if (!window.gsap || !window.ScrollTrigger) {
    /* CDN unavailable — hand the stage back to the static layout. */
    document.documentElement.classList.add('stage-static');
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  /* Mobile toolbars resize the viewport while scrolling; don't re-measure for that. */
  ScrollTrigger.config({ ignoreMobileResize: true });

  var mm = gsap.matchMedia();
  var hero = document.querySelector('.hero');
  var stepsHead = document.querySelector('.steps-head');
  var deck = document.getElementById('deck');

  /* Where the hero's CTA ends, in stage coordinates (offsets ignore the
     transforms the timeline puts on the hero, so this is stable mid-scroll). */
  var heroCta = hero && hero.querySelector('.hero__cta');
  var ctaBottom = function () {
    return heroCta ? hero.offsetTop + heroCta.offsetTop + heroCta.offsetHeight : window.innerHeight * 0.6;
  };
  /* GSAP's y for a card whose visible top should sit at `top`, at scale s.
     Cards are centred on 50% of the stage and scale about 50% 120%
     (_home.scss), so a smaller card's top drops by 1.2h(1 - s). */
  var yForTop = function (top, h, s) {
    return top - window.innerHeight / 2 + h / 2 - 1.2 * h * (1 - s);
  };

  /* ---------- Phones: the fan peeks under the hero, then gathers into a loose rail ----------
     The deck is a real horizontal scroller (_home.scss): the cards sit in
     it as a loose, overlapping, slightly tipped row, and the thumb scrolls
     it natively. Hero: GSAP moves each card from its spot in that row to
     the fan peeking up under the CTA (shrunk, tipped). Scrolling: the hero
     leaves, "Next steps" rises in, and the cards settle back into the row.
     Once landed (#stage.is-railed) the row takes the touch; nothing
     depends on stopping at an exact point in the scroll. */
  mm.add('(max-width: 899px) and (prefers-reduced-motion: no-preference)', function () {
    var stage = document.getElementById('stage');
    if (!stage || !deck || !hero) return;   /* a page on this layout without the stage (the homepage concepts) */
    var cards = gsap.utils.toArray('#deck .nextstep-card');
    var mid = (cards.length - 1) / 2;
    var FAN_SCALE = 0.6;

    /* The heading and the rail, centred as one block under the header;
       the deck (the scroller) runs from there to the bottom of the screen */
    var place = function () {
      var headerH = document.querySelector('.site-header').getBoundingClientRect().bottom;
      var h = cards[0].offsetHeight;
      var block = stepsHead.offsetHeight + 12 + h + 48;
      var top = Math.max(headerH + 12, headerH + (window.innerHeight - headerH - block) / 2);
      stepsHead.style.top = top + 'px';
      deck.style.setProperty('--deck-top', (top + stepsHead.offsetHeight + 12) + 'px');
    };
    place();
    ScrollTrigger.addEventListener('refreshInit', place);

    var fanTop = function () {
      var vh = window.innerHeight;
      return Math.min(vh * 0.8, Math.max(vh * 0.66, ctaBottom() + 36));
    };
    /* From a card's spot in the row (offsets ignore transforms; the row is
       measured from its start) to its place in the fan */
    var fanX = function (i) {
      var c = cards[i];
      var slotCx = deck.offsetLeft + c.offsetLeft + c.offsetWidth / 2;
      return window.innerWidth / 2 + (i - mid) * c.offsetWidth * FAN_SCALE * 0.62 - slotCx;
    };
    var fanY = function (i) {
      var c = cards[i];
      var slotTop = deck.offsetTop + c.offsetTop;
      return fanTop() - slotTop - 1.2 * c.offsetHeight * (1 - FAN_SCALE);
    };

    gsap.set(cards, {
      x: function (i) { return fanX(i); },
      y: function (i) { return fanY(i); },
      rotate: function (i) { return (i - mid) * 7; },
      scale: FAN_SCALE,
      zIndex: function (i) { return 10 - Math.abs(i - mid); }   /* the middle card on top of the fan */
    });
    gsap.set(stepsHead, { y: 32 });

    var setRailed = function (on) {
      if (stage.classList.contains('is-railed') === on) return;
      stage.classList.toggle('is-railed', on);
      /* heading back up: return the row to its start so the fan re-forms cleanly */
      if (!on && deck.scrollLeft) deck.scrollTo({ left: 0, behavior: 'smooth' });
    };

    var tl = gsap.timeline({
      scrollTrigger: {
        trigger: '#stage',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.25,
        invalidateOnRefresh: true,
        onUpdate: function (self) { setRailed(self.progress > 0.85); }   /* the last card lands at ~0.84 */
      }
    });
    tl.to(hero, { autoAlpha: 0, y: -70, duration: 0.16, ease: 'none' }, 0)
      .to(stepsHead, { opacity: 1, y: 0, duration: 0.2, ease: 'power2.out' }, 0.14);
    cards.forEach(function (card, i) {
      tl.set(card, { zIndex: i + 1 }, 0.04)          /* in the row, each card overlaps the one before */
        .to(card, { x: 0, y: 0, rotate: 0, scale: 1, duration: 0.36, ease: 'power2.out' }, 0.04 + i * 0.03);
    });
    tl.to({}, { duration: 0.1 });

    return function cleanup() {
      ScrollTrigger.removeEventListener('refreshInit', place);
      stage.classList.remove('is-railed');
      deck.style.removeProperty('--deck-top');
      deck.scrollLeft = 0;
      stepsHead.style.top = '';
      gsap.set(cards, { clearProps: 'all' });
      gsap.set([hero, stepsHead], { clearProps: 'all' });
    };
  });

  /* ---------- Desktop: the fan spreads into a loose row ---------- */
  mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', function () {
    if (!deck || !hero) return;   /* no stage on this page */
    var cards = gsap.utils.toArray('#deck .nextstep-card');
    var mid = (cards.length - 1) / 2;   /* centre slot, whatever the card count */
    /* The landed row is loose, not ruled: each card a little high or low,
       tipped a little, nudged sideways (px, deg; repeats past five cards) */
    var LOOSE_Y = [-16, 14, -6, 18, -10];
    var LOOSE_X = [-8, 6, 0, -6, 8];
    var LOOSE_R = [-3.5, 2.5, -1.5, 3, -2];
    var loose = function (list, i) { return list[i % list.length]; };

    /* Heading + landed row are centred as one block in the space under
       the header, so the heading never crowds the bar. Measured on every
       refresh, like the phone layout. */
    var HEAD_GAP = 40;
    var rowCentre = 0;
    var placeRow = function () {
      var headerH = document.querySelector('.site-header').getBoundingClientRect().bottom;
      var block = stepsHead.offsetHeight + HEAD_GAP + cards[0].offsetHeight;
      var top = Math.max(headerH + 24, headerH + (window.innerHeight - headerH - block) / 2);
      stepsHead.style.top = top + 'px';
      rowCentre = top + stepsHead.offsetHeight + HEAD_GAP + cards[0].offsetHeight / 2;
    };
    placeRow();
    ScrollTrigger.addEventListener('refreshInit', placeRow);

    /* Geometry is measured, not assumed: the fan rests with the bottom
       fifth of the cards just past the bottom of the screen (a cue to
       scroll), never closer than 44px under the hero's CTA and never
       lower than 82% of the viewport. */
    var metrics = function () {
      var w = cards[0].offsetWidth;
      var h = cards[0].offsetHeight;
      var vh = window.innerHeight;
      var gap = Math.max(16, Math.min(28, w * 0.1));
      var fanTop = Math.min(vh * 0.82, Math.max(vh - h * 0.8, ctaBottom() + 44));
      return {
        w: w, gap: gap, vh: vh,
        fanY: fanTop - vh * 0.5 + h / 2,
        rowY: rowCentre - vh * 0.5               /* row lands under the heading */
      };
    };

    /* Resting (hero) state: a loose fan peeking up from the bottom */
    gsap.set(cards, {
      xPercent: -50,
      yPercent: -50,
      x: function (i) { var m = metrics(); return (i - mid) * m.w * 0.5; },
      y: function () { return metrics().fanY; },
      rotate: function (i) { return (i - mid) * 6; },
      zIndex: function (i) { return i + 1; }
    });
    gsap.set(stepsHead, { y: 24 });

    var tl = gsap.timeline({
      scrollTrigger: {
        trigger: '#stage',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.25,                 /* just enough smoothing to hide wheel steps, no felt lag */
        invalidateOnRefresh: true
      }
    });

    /* Hero leaves quickly and linearly — it tracks the wheel, so any
       ease here reads as lag. */
    tl.to(hero, { autoAlpha: 0, y: -90, duration: 0.12, ease: 'none' }, 0)
      .to(stepsHead, { opacity: 1, y: 0, duration: 0.16, ease: 'power2.out' }, 0.1);

    /* Each card simply spreads from the fan into its slot — one motion,
       staggered, later cards passing over earlier ones. The fan breaks
       during the hero fade and every card is moving before the fade
       completes (hero fade runs 0 → 0.12). */
    cards.forEach(function (card, i) {
      var t = 0.03 + i * 0.022;
      tl.set(card, { zIndex: 10 + i }, t)
        .to(card, {
          x: function () { var m = metrics(); return (i - mid) * (m.w + m.gap) + loose(LOOSE_X, i); },
          y: function () { return metrics().rowY + loose(LOOSE_Y, i); },
          rotate: loose(LOOSE_R, i),
          duration: 0.3,
          ease: 'power2.out'   /* fast off the fan, soft into the slot */
        }, t);
    });

    /* Tail: the row is fully landed before the pin releases. */
    tl.to({}, { duration: 0.08 });

    return function cleanup() {
      ScrollTrigger.removeEventListener('refreshInit', placeRow);
      stepsHead.style.top = '';
      gsap.set(cards, { clearProps: 'all' });
      gsap.set([hero, stepsHead], { clearProps: 'all' });
    };
  });

  /* ---------- Kids: wheels rotate as the section passes ---------- */
  mm.add('(prefers-reduced-motion: no-preference)', function () {
    gsap.utils.toArray('[data-wheel]').forEach(function (wheel, i) {
      gsap.to(wheel, {
        rotate: i % 2 === 0 ? 210 : -210,
        ease: 'none',
        scrollTrigger: {
          trigger: wheel.closest('.kids'),
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.8
        }
      });
    });

    /* ---------- Students: the pile spreads as the page scrolls ----------
       Each frame starts pulled most of the way to the pile's centre,
       nearly squared up and slightly smaller, then drifts out to its
       CSS resting spot and angle. The spread runs from the pile entering
       until Messages is a quarter of the way over it, so it keeps
       moving through the pinned dwell instead of finishing early.
       Linear and scrubbed: a slow, steady unstacking that reverses
       on scroll-up. offsetLeft/Top ignore transforms, so the centring
       maths is stable. */
    var pile = document.querySelector('.scraps');
    if (pile) {
      var STACK_TILT = [-3, 2, 5, -1];   /* scrap--1..4, DOM order */
      gsap.from(gsap.utils.toArray('.scrap', pile), {
        x: function (i, el) { return (pile.offsetWidth / 2 - (el.offsetLeft + el.offsetWidth / 2)) * 0.85; },
        y: function (i, el) { return (pile.offsetHeight / 2 - (el.offsetTop + el.offsetHeight / 2)) * 0.85; },
        rotation: function (i) { return STACK_TILT[i]; },
        scale: 0.92,
        ease: 'none',
        scrollTrigger: {
          trigger: pile,
          start: 'top 95%',
          endTrigger: '#messages',
          end: 'top 75%',
          scrub: 1,
          invalidateOnRefresh: true
        }
      });
    }

    /* ---------- Helium-balloon drift on the Kids photos ----------
       Bob, drift and sway run as three separate yoyos on unrelated
       periods, so the combined path wanders and never retraces a line.
       Neighbours drift in opposite directions. */
    gsap.utils.toArray('[data-float]').forEach(function (el, i) {
      var dir = i % 2 ? -1 : 1;
      var loop = { ease: 'sine.inOut', repeat: -1, yoyo: true };
      gsap.fromTo(el, { y: 0 }, Object.assign({ y: i % 2 ? -18 : -12, duration: 3.4 + i * 0.7, delay: i * 0.35 }, loop));
      gsap.fromTo(el, { x: -7 * dir }, Object.assign({ x: 9 * dir, duration: 5.3 + i * 1.1, delay: i * 0.6 }, loop));
      gsap.fromTo(el, { rotation: -1.6 * dir }, Object.assign({ rotation: 2 * dir, duration: 4.4 + i * 0.9 }, loop));
    });
  });

  /* Cards are now placed (or the static layout applies): show them. */
  document.documentElement.classList.add('stage-ready');
});
