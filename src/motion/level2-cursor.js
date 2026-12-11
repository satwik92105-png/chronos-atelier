import gsap from 'gsap';

/**
 * Refined Precision Cursor (Level 2)
 * - Fast zero-lag inner dot
 * - 0.14-damped outer ring with hairline radial scroll arc
 * - Subtle velocity stretch + active-scroll-only micro-chevron (↓ / ↑)
 * - Magnetic lock + minimal glass pills ("EXPLORE", "DRAG", "VIEW")
 * - Soft ambient spotlight (--mx, --my)
 */
export function initLevel2Cursor(lenis) {
  const mm = gsap.matchMedia();

  mm.add('(hover: hover) and (pointer: fine)', () => {
    const dot = document.querySelector('.l2-cursor-dot');
    const ringWrap = document.querySelector('.l2-cursor-ring-wrap');
    const ring = document.querySelector('.l2-ring-progress');
    const chevron = document.querySelector('.l2-cursor-chevron');
    const pillLabel = document.querySelector('.l2-cursor-pill-label');
    if (!dot || !ringWrap || !ring || !chevron || !pillLabel) return;

    document.body.classList.add('l2-cursor-active');
    const CIRC = 138.23;
    const cleanups = [];
    const rootStyle = document.documentElement.style;

    const state = {
      tx: window.innerWidth / 2,
      ty: window.innerHeight / 2,
      cx: window.innerWidth / 2,
      cy: window.innerHeight / 2,
      angle: 0,
      smoothStretch: 1,
      lastNativeY: window.scrollY,
      lastProgress: -1,
      hoverMode: null,
      scrolling: false,
      scrollTimer: null,
    };

    const onMove = (e) => {
      state.tx = e.clientX;
      state.ty = e.clientY;
      gsap.set(dot, {
        x: state.tx,
        y: state.ty,
        xPercent: -50,
        yPercent: -50,
        opacity: state.hoverMode && state.hoverMode !== 'magnetic' ? 0 : 1,
        force3D: true,
      });
      gsap.to(ringWrap, { opacity: 1, duration: 0.2, overwrite: 'auto' });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    cleanups.push(() => window.removeEventListener('pointermove', onMove));

    const labelMap = {
      explore: 'EXPLORE',
      drag: 'DRAG',
      view: 'VIEW',
      play: 'PLAY',
      magnetic: '',
    };

    const setMode = (mode) => {
      state.hoverMode = mode;
      ringWrap.classList.toggle('is-pill', Boolean(mode && mode !== 'magnetic'));
      ringWrap.classList.toggle('is-magnetic', mode === 'magnetic');
      pillLabel.textContent = mode ? labelMap[mode] ?? mode.toUpperCase() : '';
      dot.style.opacity = mode && mode !== 'magnetic' ? '0' : '1';
    };

    document.querySelectorAll('[data-cursor]').forEach((node) => {
      const type = node.dataset.cursor;
      const enter = () => setMode(type);
      const leave = () => setMode(null);
      node.addEventListener('mouseenter', enter);
      node.addEventListener('mouseleave', leave);
      cleanups.push(() => {
        node.removeEventListener('mouseenter', enter);
        node.removeEventListener('mouseleave', leave);
      });
    });

    const tick = () => {
      const prevCx = state.cx;
      const prevCy = state.cy;
      state.cx += (state.tx - state.cx) * 0.14;
      state.cy += (state.ty - state.cy) * 0.14;

      const vx = state.cx - prevCx;
      const vy = state.cy - prevCy;
      const speed = Math.hypot(vx, vy);

      if (!state.hoverMode && speed > 0.7) {
        state.angle = (Math.atan2(vy, vx) * 180) / Math.PI;
      } else if (state.hoverMode) {
        state.angle += (0 - state.angle) * 0.25;
      }

      const targetStretch = state.hoverMode ? 1 : 1 + gsap.utils.clamp(0, 0.24, speed * 0.012);
      state.smoothStretch += (targetStretch - state.smoothStretch) * 0.25;

      rootStyle.setProperty('--mx', `${state.cx.toFixed(1)}px`);
      rootStyle.setProperty('--my', `${state.cy.toFixed(1)}px`);

      const nativeDelta = window.scrollY - state.lastNativeY;
      state.lastNativeY = window.scrollY;
      const sourceVel = lenis && Math.abs(lenis.velocity) > 0.01 ? lenis.velocity : nativeDelta;

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = gsap.utils.clamp(
        0,
        1,
        lenis && lenis.limit > 0 ? lenis.progress : window.scrollY / maxScroll
      );
      if (Math.abs(progress - state.lastProgress) > 0.0002) {
        state.lastProgress = progress;
        ring.style.strokeDashoffset = String(CIRC * (1 - progress));
      }

      if (Math.abs(sourceVel) > 0.65) {
        state.scrolling = true;
        chevron.textContent = sourceVel > 0 ? '↓' : '↑';
        ringWrap.classList.add('is-scrolling');
        clearTimeout(state.scrollTimer);
        state.scrollTimer = setTimeout(() => {
          state.scrolling = false;
          ringWrap.classList.remove('is-scrolling');
        }, 180);
      }

      gsap.set(ringWrap, {
        x: state.cx,
        y: state.cy,
        xPercent: -50,
        yPercent: -50,
        rotation: state.hoverMode ? 0 : state.angle,
        scaleX: state.smoothStretch,
        scaleY: state.hoverMode ? 1 : 1 / Math.sqrt(state.smoothStretch),
        force3D: true,
      });
    };

    gsap.ticker.add(tick);
    return () => {
      clearTimeout(state.scrollTimer);
      gsap.ticker.remove(tick);
      cleanups.forEach((fn) => fn());
      document.body.classList.remove('l2-cursor-active');
      ringWrap.classList.remove('is-pill', 'is-magnetic', 'is-scrolling');
      gsap.set([dot, ringWrap], { opacity: 0, clearProps: 'transform' });
    };
  });

  return () => mm.revert();
}
