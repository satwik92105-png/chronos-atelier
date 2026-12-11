import { initMotionCore } from './motion/motion-core.js';
import { mountSpatialChoreography } from './motion/spatial-choreography.js';

let motionEnabled = true;
let core = initMotionCore({ enabled: true });
let spatialHandle = mountSpatialChoreography(document.body, {
  lenis: core.lenis,
  enabled: true,
});

const motionToggleBtn = document.querySelector('[data-motion-toggle]');

function setMotionState(nextEnabled) {
  if (nextEnabled === motionEnabled) return;
  motionEnabled = nextEnabled;

  spatialHandle.unmount?.();
  core.destroy();

  core = initMotionCore({ enabled: motionEnabled });
  spatialHandle = mountSpatialChoreography(document.body, {
    lenis: core.lenis,
    enabled: motionEnabled,
  });

  if (motionToggleBtn) {
    motionToggleBtn.textContent = motionEnabled ? 'Motion: ON' : 'Motion: OFF';
    motionToggleBtn.setAttribute('aria-pressed', String(motionEnabled));
  }
}

motionToggleBtn?.addEventListener('click', () => {
  setMotionState(!motionEnabled);
});

// Smooth HUD / CTA anchor scrolling via Lenis
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (e) => {
    const targetId = anchor.getAttribute('href');
    if (!targetId || targetId === '#') return;
    const targetEl = document.querySelector(targetId);
    if (!targetEl) return;

    if (core.lenis) {
      e.preventDefault();
      core.lenis.scrollTo(targetEl, { offset: 0 });
    }
  });
});

// Private Allocation Dialog
const dialog = document.getElementById('allocation-dialog');
const openBtns = document.querySelectorAll('[data-open-allocation]');
const closeBtns = document.querySelectorAll('[data-close-allocation]');
const form = document.getElementById('allocation-form');
const confirmation = document.getElementById('allocation-confirmation');
const summary = document.getElementById('allocation-summary');
const resetBtn = document.querySelector('[data-reset-allocation]');

let lastTrigger = null;

function openDialog(trigger) {
  lastTrigger = trigger;
  dialog.hidden = false;
  core.lenis?.stop();
  dialog.querySelector('select, input, button')?.focus();
}

function closeDialog() {
  dialog.hidden = true;
  core.lenis?.start();
  lastTrigger?.focus();
}

openBtns.forEach((b) => b.addEventListener('click', () => openDialog(b)));
closeBtns.forEach((b) => b.addEventListener('click', closeDialog));
dialog?.addEventListener('click', (e) => {
  if (e.target === dialog) closeDialog();
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && dialog && !dialog.hidden) closeDialog();
});

form?.addEventListener('submit', (e) => {
  e.preventDefault();
  const data = new FormData(form);
  const name = String(data.get('name') || '').trim() || 'Collector';
  const finish = String(data.get('finish') || 'Grade-5 Titanium');
  const city = String(data.get('salon') || 'Geneva');
  summary.textContent = `Dossier logged for ${name} — Calibre CA-09 (${finish}) private viewing at the ${city} salon.`;
  form.hidden = true;
  confirmation.hidden = false;
});

resetBtn?.addEventListener('click', () => {
  form.reset();
  confirmation.hidden = true;
  form.hidden = false;
});

window.__chronos = {
  getStats: () => spatialHandle.getStats?.() || null,
  isEnabled: () => motionEnabled,
};
