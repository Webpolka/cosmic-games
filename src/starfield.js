// Animated starfield for the hero section only.
// Canvas + requestAnimationFrame, paused when the tab is hidden or the
// hero is scrolled out of view. With prefers-reduced-motion it renders a
// single static frame (no twinkle/drift animation loop).
import { reduceMotionQuery } from './reduced-motion.js';

const STAR_COLORS = ['255,255,255', '103,232,249', '167,139,250', '240,171,252'];

export function initStarfield(canvas) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let stars = [];
  let W = 0;
  let H = 0;
  let rafId = null;
  let running = false;
  let lastT = 0;
  let elapsed = 0; // accumulated animation time (ms), pauses with the loop

  function seed() {
    const area = W * H;
    // ~1 star per 9000 px², clamped so it stays light on huge screens.
    const count = Math.round(Math.min(260, Math.max(90, area / 9000)));
    stars = Array.from({ length: count }, () => {
      const depth = Math.random(); // 0 = far/small, 1 = near/large
      return {
        x: Math.random() * W,
        y: Math.random() * H,
        r: 0.4 + depth * 1.3,
        depth,
        color: STAR_COLORS[(Math.random() * STAR_COLORS.length) | 0],
        twSpeed: 0.4 + Math.random() * 1.4,
        twPhase: Math.random() * Math.PI * 2,
        drift: 1.5 + depth * 5, // px per second, very slow
      };
    });
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, Math.round(rect.width));
    H = Math.max(1, Math.round(rect.height));
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed();
    if (reduceMotionQuery.matches) drawStatic();
  }

  function drawStatic() {
    ctx.clearRect(0, 0, W, H);
    for (const s of stars) {
      const a = 0.35 + s.depth * 0.55;
      ctx.fillStyle = `rgba(${s.color},${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function tick(t) {
    rafId = null;
    if (!running) return;
    const stepMs = lastT ? Math.min(t - lastT, 100) : 16; // clamp big gaps after pauses
    elapsed += stepMs;
    lastT = t;
    const dt = stepMs / 1000;
    ctx.clearRect(0, 0, W, H);
    const tSec = elapsed / 1000;
    for (const s of stars) {
      s.x -= s.drift * dt;
      if (s.x < -2) s.x = W + 2;
      const tw = 0.72 + 0.28 * Math.sin(s.twPhase + tSec * s.twSpeed);
      const a = (0.3 + s.depth * 0.65) * tw;
      ctx.fillStyle = `rgba(${s.color},${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
      // Soft glow halo on the brightest stars only.
      if (s.depth > 0.82) {
        ctx.fillStyle = `rgba(${s.color},${(a * 0.16).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    rafId = requestAnimationFrame(tick);
  }

  function start() {
    if (running || reduceMotionQuery.matches) return;
    running = true;
    lastT = 0;
    rafId = requestAnimationFrame(tick);
  }

  function stop() {
    running = false;
    if (rafId != null) cancelAnimationFrame(rafId);
    rafId = null;
  }

  let inView = true;

  resize();

  // Pause when the tab is hidden (Page Visibility API) or when the hero
  // has been scrolled out of view (it can never be seen then anyway).
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else if (inView) start();
  });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((e) => e.isIntersecting);
        if (inView) start();
        else stop();
      },
      { threshold: 0 }
    );
    io.observe(canvas);
  }

  if (!reduceMotionQuery.matches) start();
  else drawStatic();

  let resizeRaf = null;
  window.addEventListener('resize', () => {
    if (resizeRaf) return;
    resizeRaf = requestAnimationFrame(() => {
      resizeRaf = null;
      resize();
    });
  });

  reduceMotionQuery.addEventListener?.('change', (e) => {
    if (e.matches) {
      stop();
      drawStatic();
    } else {
      seed();
      if (inView) start();
    }
  });
}
