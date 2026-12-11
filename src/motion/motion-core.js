import Lenis from 'lenis';
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';

gsap.registerPlugin(CustomEase);

CustomEase.create('cinematic', '0.76, 0, 0.24, 1');
CustomEase.create('editorial', '0.16, 1, 0.3, 1');
CustomEase.create('snapBack', '0.34, 1.56, 0.64, 1');

export function initMotionCore({ enabled = true } = {}) {
  document.documentElement.style.scrollBehavior = 'auto';

  if (!enabled) {
    document.documentElement.setAttribute('data-motion', 'off');
    return { lenis: null, enabled: false, destroy: () => {} };
  }

  document.documentElement.setAttribute('data-motion', 'on');

  const lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: 'vertical',
    gestureOrientation: 'vertical',
    smoothWheel: true,
    wheelMultiplier: 0.9,
    touchMultiplier: 1.4,
    infinite: false,
  });

  const tick = (time) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  return {
    lenis,
    enabled: true,
    destroy: () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    },
  };
}
