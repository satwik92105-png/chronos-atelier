import gsap from 'gsap';
import { initLevel2Cursor } from './level2-cursor.js';

const CHAPTER_NAMES = [
  'CALIBRE CA-09',
  'MACRO TOURBILLON',
  'EXPLODED ARCHITECTURE',
  'HOROLOGICAL MANIFESTO',
  'PRIVATE ALLOCATION',
];

/**
 * Spatial Cinema Orchestrator (Level 2)
 * - Zero JS pin: true (pure CSS position: sticky runways)
 * - Zero per-frame getBoundingClientRect (cached runway metrics updated via ResizeObserver)
 * - Async code-split Three.js Spatial Stage
 * - Live rolling HUD digit counter + hairline telemetry
 */
export function mountSpatialChoreography(rootEl, { lenis = null, enabled = true } = {}) {
  const cleanups = [];
  let spatial = null;
  let unmounted = false;

  const runways = [...rootEl.querySelectorAll('[data-runway]')];
  const backWords = [...rootEl.querySelectorAll('.depth-back-word')];
  const hudChapterRail = rootEl.querySelector('.hud-digit-rail');
  const hudChapterName = rootEl.querySelector('.hud-chapter-name');
  const hudProgressFill = rootEl.querySelector('.hud-progress-fill');
  const hudPercent = rootEl.querySelector('.hud-percent');
  const hTrack = rootEl.querySelector('.h-showcase-track');
  const hCards = [...rootEl.querySelectorAll('.h-showcase-card')];
  const canvas = document.getElementById('spatial-canvas');

  if (!enabled) {
    if (canvas) canvas.style.display = 'none';
    gsap.set('[data-runway] .chapter-fg, [data-runway] .depth-back-word, .hero-char', {
      clearProps: 'transform,opacity',
      opacity: 1,
    });
    if (hTrack) gsap.set(hTrack, { clearProps: 'transform' });
    return {
      getStats: () => ({ enabled: false, pinSpacers: 0, webgl: null }),
      unmount: () => {},
    };
  }

  if (canvas) canvas.style.display = 'block';

  // Cached runway geometry (zero getBoundingClientRect inside tick)
  const metrics = {
    maxScroll: 1,
    vh: window.innerHeight,
    hMaxOffset: 0,
    runways: [],
  };

  const measureRunways = () => {
    metrics.vh = window.innerHeight;
    metrics.maxScroll = Math.max(1, document.documentElement.scrollHeight - metrics.vh);
    metrics.runways = runways.map((el) => ({
      el,
      top: el.offsetTop,
      height: el.offsetHeight,
      fg: el.querySelector('.chapter-fg'),
      back: el.querySelector('.depth-back-word'),
      kind: el.dataset.runway,
    }));
    if (hTrack) {
      metrics.hMaxOffset = Math.max(0, hTrack.scrollWidth - window.innerWidth + 96);
    }
  };
  measureRunways();

  let resizeTimer = null;
  const ro = new ResizeObserver(() => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(measureRunways, 120);
  });
  ro.observe(document.body);
  cleanups.push(() => {
    clearTimeout(resizeTimer);
    ro.disconnect();
  });

  // Initial Hero 3D Typography Entrance
  const heroChars = [...rootEl.querySelectorAll('.hero-char')];
  if (heroChars.length) {
    gsap.fromTo(
      heroChars,
      { yPercent: 115, opacity: 0, z: -40 },
      {
        yPercent: 0,
        opacity: 1,
        z: 0,
        duration: 1.0,
        stagger: 0.025,
        ease: 'editorial',
      }
    );
  }

  // Shared damped scroll state
  let smoothProgress = 0;
  let smoothHorizX = 0;
  let smoothSkew = 0;
  let lastY = window.scrollY;
  let activeChapter = -1;

  const updateChapterHUD = (idx) => {
    if (idx === activeChapter) return;
    activeChapter = idx;
    backWords.forEach((bw, bIdx) => bw.classList.toggle('is-active', bIdx === idx));
    if (hudChapterRail) {
      gsap.to(hudChapterRail, {
        yPercent: -20 * idx,
        duration: 0.55,
        ease: 'cinematic',
        overwrite: 'auto',
      });
    }
    if (hudChapterName) {
      hudChapterName.textContent = CHAPTER_NAMES[idx] || CHAPTER_NAMES[0];
    }
  };
  updateChapterHUD(0);

  // Main Single-Loop Sticky Runway & Telemetry Synchronizer
  const tick = () => {
    const sy = lenis ? lenis.scroll : window.scrollY;
    const rawVel = lenis && Math.abs(lenis.velocity) > 0.01 ? lenis.velocity : sy - lastY;
    lastY = sy;

    const rawProgress = gsap.utils.clamp(0, 1, sy / metrics.maxScroll);
    smoothProgress += (rawProgress - smoothProgress) * 0.14;

    // Telemetry HUD
    if (hudProgressFill) {
      gsap.set(hudProgressFill, { scaleX: smoothProgress, force3D: true });
    }
    if (hudPercent) {
      hudPercent.textContent = `${String(Math.round(smoothProgress * 100)).padStart(2, '0')}%`;
    }

    // Determine active chapter from cached runway boundaries
    let foundIdx = 0;
    for (let i = 0; i < metrics.runways.length; i++) {
      const r = metrics.runways[i];
      const stickyEnd = r.top + Math.max(1, r.height - metrics.vh);
      if (sy >= r.top - metrics.vh * 0.45) foundIdx = i;

      // Smooth fade/scale transitions across sticky entry & exit
      let vis = 1;
      let yShift = 0;
      let scaleVal = 1;

      if (i > 0 && sy < r.top + metrics.vh * 0.38) {
        const tIn = gsap.utils.clamp(0, 1, (sy - (r.top + metrics.vh * 0.08)) / (metrics.vh * 0.3));
        vis = tIn;
        yShift = (1 - tIn) * 28;
        scaleVal = 0.96 + tIn * 0.04;
      } else if (i < metrics.runways.length - 1 && sy > stickyEnd) {
        const tOut = gsap.utils.clamp(0, 1, (sy - stickyEnd) / (metrics.vh * 0.28));
        vis = 1 - tOut;
        yShift = -tOut * 24;
        scaleVal = 1 - tOut * 0.04;
      }

      r.el.style.pointerEvents = vis > 0.35 ? 'auto' : 'none';

      if (r.fg) {
        gsap.set(r.fg, {
          opacity: vis,
          y: yShift,
          scale: scaleVal,
          force3D: true,
        });
      }
      if (r.back) {
        gsap.set(r.back, {
          opacity: vis * 0.16,
          y: yShift * 0.6,
          force3D: true,
        });
      }

      // Chapter 3: Sticky Horizontal Showcase (pure CSS sticky + outer runway progress)
      if (r.kind === 'horizontal' && hTrack) {
        const span = Math.max(1, r.height - metrics.vh);
        const hProg = gsap.utils.clamp(0, 1, (sy - r.top) / span);
        const targetX = -hProg * metrics.hMaxOffset;
        smoothHorizX += (targetX - smoothHorizX) * 0.14;

        const targetSkew = gsap.utils.clamp(-4, 4, rawVel * 0.25);
        smoothSkew += (targetSkew - smoothSkew) * 0.14;

        gsap.set(hTrack, { x: smoothHorizX, force3D: true });
        for (let c = 0; c < hCards.length; c++) {
          gsap.set(hCards[c], { skewX: smoothSkew, force3D: true });
        }
      }
    }

    updateChapterHUD(foundIdx);
  };

  gsap.ticker.add(tick);
  cleanups.push(() => gsap.ticker.remove(tick));

  // Magnetic subtle pull on HUD / Finale CTAs
  const mm = gsap.matchMedia();
  mm.add('(hover: hover) and (pointer: fine)', () => {
    rootEl.querySelectorAll('[data-magnetic]').forEach((btn) => {
      let rect = null;
      const xTo = gsap.quickTo(btn, 'x', { duration: 0.35, ease: 'power3.out' });
      const yTo = gsap.quickTo(btn, 'y', { duration: 0.35, ease: 'power3.out' });
      const enter = () => {
        rect = btn.getBoundingClientRect();
      };
      const move = (e) => {
        if (!rect) return;
        xTo(gsap.utils.clamp(-10, 10, (e.clientX - (rect.left + rect.width / 2)) * 0.28));
        yTo(gsap.utils.clamp(-10, 10, (e.clientY - (rect.top + rect.height / 2)) * 0.28));
      };
      const leave = () => {
        rect = null;
        gsap.to(btn, { x: 0, y: 0, duration: 0.65, ease: 'elastic.out(1, 0.45)' });
      };
      btn.addEventListener('mouseenter', enter);
      btn.addEventListener('pointermove', move, { passive: true });
      btn.addEventListener('mouseleave', leave);
      cleanups.push(() => {
        btn.removeEventListener('mouseenter', enter);
        btn.removeEventListener('pointermove', move);
        btn.removeEventListener('mouseleave', leave);
      });
    });
  });
  cleanups.push(() => mm.revert());

  // Precision Level 2 Cursor
  cleanups.push(initLevel2Cursor(lenis));

  // Async Code-Split Three.js Spatial Stage (instant initial paint)
  import('./spatial-stage.js').then((mod) => {
    if (unmounted) return;
    spatial = mod.initSpatialStage({
      canvas,
      getScrollProgress: () => smoothProgress,
    });
    if (spatial) {
      cleanups.push(() => spatial.destroy());
    }
  });

  return {
    getStats: () => ({
      enabled: true,
      activeChapter: activeChapter + 1,
      progress: Number(smoothProgress.toFixed(4)),
      pinSpacers: document.querySelectorAll('.pin-spacer').length,
      webgl: spatial ? spatial.getStats() : null,
    }),
    unmount: () => {
      unmounted = true;
      cleanups.forEach((fn) => fn());
    },
  };
}
