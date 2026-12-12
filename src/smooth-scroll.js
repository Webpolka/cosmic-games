// Inertial smooth scrolling — one owner of vertical scrolling.
//
// Architecture (single source of truth):
// - `wanted`  = target scroll position (where wheel/tween wants to be)
// - `eased`   = actual position the single RAF loop drives the page to
// - Exactly ONE requestAnimationFrame loop exists, started lazily by the
//   first wheel/tween and stopped when the page settles. No parallel
//   loops ever: wheel glide and anchor tweens share the same `loop()`.
// - Wheel handler is registered ONCE with { passive: false } and NEVER
//   removed. Whether an event is taken over is decided per-event
//   (isEnabled), so mediation can't flap when pointer/motion prefs flip.
// - While enabled, `scroll-behavior: smooth` is forced to `auto` — CSS
//   would otherwise smooth-animate every per-frame window.scrollTo()
//   and fight the loop. In disabled (touch / reduced-motion) mode the
//   page is fully native, including CSS smooth for anchor jumps.
// - External scrolls (keyboard, scrollbar drag, find-in-page, resize)
//   are adopted: when not animating, `handleScroll` mirrors the real
//   position into wanted/eased. During an animation, `loop()` detects
//   the mismatch and adopts it too (user always wins over the loop).

export class SmoothScroll {
  constructor(options = {}) {
    this.fine = window.matchMedia('(pointer: fine)');
    this.calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    // Mobile / touch viewports (existing 768px boundary from main.js):
    // fully native scrolling — SmoothScroll never takes over, even if
    // a narrow window or a coarse-pointer device reports a fine pointer.
    this.mobile = window.matchMedia('(max-width: 768px), (pointer: coarse)');

    // Glide factor: 0.09 gives ~+23% longer/softer inertia tail vs the
    // previous 0.11 (≈0.9s → ≈1.1s settle for a one-screen flick),
    // measured in headless Chrome. Architecture unchanged.
    this.lerp = options.lerp || 0.09;

    this.wanted = window.scrollY;
    this.eased = this.wanted;
    this.loopId = null;      // the single RAF handle (0/null = stopped)
    this.lastFrame = 0;
    this.tween = null;       // { from, to, startTime, duration } while tweening

    this.handleWheel = this.handleWheel.bind(this);
    this.handleScroll = this.handleScroll.bind(this);
    this.loop = this.loop.bind(this);
    this.handleMediaChange = this.handleMediaChange.bind(this);
    this.handleResize = this.handleResize.bind(this);
  }

  // The class is "in charge" only with a fine pointer, motion allowed,
  // and not on a mobile/touch viewport. Desktop behaviour unchanged.
  isEnabled() {
    return this.fine.matches && !this.calm.matches && !this.mobile.matches;
  }

  limit() {
    return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  }

  clampToRange(y) {
    return Math.min(this.limit(), Math.max(0, y));
  }

  stepOf(e) {
    if (e.deltaMode === 1) return e.deltaY * 16;
    if (e.deltaMode === 2) return e.deltaY * window.innerHeight;
    return e.deltaY;
  }

  // True only for elements that can actually scroll themselves:
  // scrollable overflow AND real overflow room. `overflow: hidden`
  // containers (hero, cards) clip content but are NOT scrollers — the
  // old loose check mistook them for nested scrollers and let native
  // scrolling leak through over the hero (inertia "blinking").
  isOwnScroller(el) {
    const oy = getComputedStyle(el).overflowY;
    if (oy !== 'auto' && oy !== 'scroll') return false;
    return el.scrollHeight > el.clientHeight + 1;
  }

  eventInsideOwnScroller(e) {
    let el = e.target;
    while (el && el !== document.documentElement) {
      if (this.isOwnScroller(el)) {
        const atTop = el.scrollTop <= 0;
        const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1;
        if ((e.deltaY < 0 && !atTop) || (e.deltaY > 0 && !atBottom)) return true;
      }
      el = el.parentElement;
    }
    return false;
  }

  enqueueLoop() {
    if (this.loopId == null) {
      this.lastFrame = 0;
      this.loopId = requestAnimationFrame(this.loop);
    }
  }

  stopLoop() {
    if (this.loopId != null) cancelAnimationFrame(this.loopId);
    this.loopId = null;
    this.tween = null;
    this.lastFrame = 0;
  }

  // The one and only animation loop. Handles both glide (lerp towards
  // `wanted`) and tween (time-based easeInOutCubic to an anchor target).
  loop(now) {
    this.loopId = null;

    if (!this.isEnabled()) {
      // Mode flipped mid-flight (touch input / reduced motion): hand
      // control back to native scrolling from the real position.
      this.tween = null;
      this.wanted = window.scrollY;
      this.eased = this.wanted;
      return;
    }

    // External jump adoption: if the browser/user moved the page under
    // us (keyboard, scrollbar, find), the real position wins instantly.
    if (Math.abs(window.scrollY - this.lastSetY) > 2) {
      this.wanted = window.scrollY;
      this.eased = this.wanted;
      this.tween = null;
    }

    this.wanted = this.clampToRange(this.wanted);

    if (this.tween) {
      const { from, to, startTime, duration } = this.tween;
      let p = Math.min((now - startTime) / duration, 1);
      // Премиальная кривая (easeInOutCubic) — мягкий старт и мягкий финиш
      p = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      this.eased = from + (to - from) * p;
      this.wanted = this.eased;
      if (p >= 1) {
        this.eased = to; // end exactly on target — no residual error
        this.wanted = to;
        this.tween = null;
        this.setScroll(to);
        return;
      }
    } else {
      let dt = this.lastFrame ? Math.min(50, now - this.lastFrame) : 16.7;
      this.lastFrame = now;
      this.eased += (this.wanted - this.eased) * (1 - Math.pow(1 - this.lerp, dt / 16.7));
      if (Math.abs(this.wanted - this.eased) < 0.4) {
        this.eased = this.wanted;
        this.setScroll(this.eased);
        return; // settled — loop stops, zero pending RAFs
      }
    }

    this.setScroll(this.eased);
    this.enqueueLoop();
  }

  setScroll(y) {
    this.lastSetY = y;
    window.scrollTo(0, y);
  }

  // Публичный метод. duration > 0 — премиальный твин (якоря);
  // duration = 0 — обычный lerp-глайд (колесо/трекпад).
  scrollTo(y, duration = 0) {
    const targetY = this.clampToRange(y);

    if (!this.isEnabled()) {
      // Fully native mode: reduced motion stays instant ('auto');
      // mobile (non-calm) glides with the browser's own CSS smooth.
      window.scrollTo({ top: targetY, behavior: this.calm.matches ? 'auto' : 'smooth' });
      this.wanted = targetY;
      this.eased = targetY;
      return;
    }

    if (duration > 0) {
      const from = this.eased;
      if (Math.abs(targetY - from) < 1) return; // already there
      this.tween = { from, to: targetY, startTime: performance.now(), duration };
      this.enqueueLoop();
    } else {
      // Wheel path. A new wheel event cancels any running tween and
      // continues the glide from the current eased position — direction
      // reversals stay smooth because `eased` is never reset.
      this.tween = null;
      this.wanted = targetY;
      this.enqueueLoop();
    }
  }

  scrollBy(delta) {
    this.scrollTo(this.wanted + delta, 0);
  }

  handleWheel(e) {
    if (!this.isEnabled()) return;           // native in touch / RM mode
    if (e.ctrlKey) return;                    // trackpad pinch-zoom: native
    if (e.deltaY === 0) return;               // pure horizontal: native
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; // mostly horizontal
    if (this.eventInsideOwnScroller(e)) return; // real nested scroller: native

    e.preventDefault();
    // Adopt the real position first if an external scroll desynced us
    // while idle (e.g. keyboard scroll between wheel bursts).
    if (this.loopId == null && Math.abs(this.wanted - window.scrollY) > 2) {
      this.wanted = window.scrollY;
      this.eased = this.wanted;
    }
    let step = Math.max(-window.innerHeight, Math.min(window.innerHeight, this.stepOf(e)));
    this.scrollTo(this.wanted + step, 0);
  }

  handleScroll() {
    this.lastSetY = window.scrollY;
    // While animating, loop() owns reconciliation (incl. external jumps).
    // While idle, mirror reality so the next wheel starts from truth.
    if (this.loopId == null && !this.tween) {
      this.wanted = window.scrollY;
      this.eased = this.wanted;
    }
  }

  handleResize() {
    if (this.loopId != null || this.tween) {
      this.wanted = this.clampToRange(this.wanted);
      if (this.tween) this.tween.to = this.clampToRange(this.tween.to);
    } else {
      this.wanted = window.scrollY;
      this.eased = this.wanted;
    }
  }

  handleMediaChange() {
    // pointer/motion mode flipped: apply or release ownership cleanly.
    const root = document.documentElement;
    if (this.isEnabled()) {
      root.style.scrollBehavior = 'auto';
    } else {
      this.stopLoop();
      root.style.scrollBehavior = '';
      this.wanted = window.scrollY;
      this.eased = this.wanted;
    }
  }

  init() {
    // Handlers are registered unconditionally, ONCE. Per-event gating in
    // handleWheel/isEnabled decides takeover — listener presence never
    // flaps, so inertia cannot blink on/off mid-session.
    this.lastSetY = window.scrollY;
    if (this.isEnabled()) {
      document.documentElement.style.scrollBehavior = 'auto';
    }
    window.addEventListener('wheel', this.handleWheel, { passive: false });
    window.addEventListener('scroll', this.handleScroll, { passive: true });
    window.addEventListener('resize', this.handleResize, { passive: true });
    this.fine.addEventListener?.('change', this.handleMediaChange);
    this.mobile.addEventListener?.('change', this.handleMediaChange);
    this.calm.addEventListener?.('change', this.handleMediaChange);
  }

  destroy() {
    window.removeEventListener('wheel', this.handleWheel);
    window.removeEventListener('scroll', this.handleScroll);
    window.removeEventListener('resize', this.handleResize);
    this.fine.removeEventListener?.('change', this.handleMediaChange);
    this.mobile.removeEventListener?.('change', this.handleMediaChange);
    this.calm.removeEventListener?.('change', this.handleMediaChange);
    this.stopLoop();
    document.documentElement.style.scrollBehavior = '';
  }
}
