import { useEffect } from 'react';

const DIRECTIONS = ['bottom', 'left', 'right'] as const;
export type RevealVariant = 'tab' | 'subpanel';

const ALL_REVEAL_CLASSES = [
  'smooth-tab-enter-bottom',
  'smooth-tab-enter-left',
  'smooth-tab-enter-right',
  'smooth-subpanel-enter-bottom',
  'smooth-subpanel-enter-left',
  'smooth-subpanel-enter-right',
];

type RevealElement = HTMLElement & {
  _smoothRevealSeq?: number;
  _smoothRevealTimer?: number | null;
};

export function triggerSmoothReveal(
  el: HTMLElement | null,
  variant: RevealVariant = 'tab',
  durationMs = variant === 'subpanel' ? 420 : 520,
) {
  if (!el) return;
  const target = el as RevealElement;
  const token = (target._smoothRevealSeq = (target._smoothRevealSeq || 0) + 1);
  if (target._smoothRevealTimer) window.clearTimeout(target._smoothRevealTimer);

  target.classList.remove(...ALL_REVEAL_CLASSES);

  if (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  ) {
    target.style.opacity = '';
    target.style.transform = '';
    return;
  }

  const dir = DIRECTIONS[Math.floor(Math.random() * DIRECTIONS.length)];
  const base = variant === 'subpanel' ? 'smooth-subpanel-enter' : 'smooth-tab-enter';
  const activeClass = `${base}-${dir}`;
  const startTransform =
    variant === 'subpanel'
      ? {
          bottom: 'translate3d(0, 18px, 0)',
          left: 'translate3d(-22px, 0, 0)',
          right: 'translate3d(22px, 0, 0)',
        }[dir]
      : {
          bottom: 'translate3d(0, 26px, 0) scale(0.97)',
          left: 'translate3d(-34px, 0, 0) scale(0.985)',
          right: 'translate3d(34px, 0, 0) scale(0.985)',
        }[dir];

  target.style.opacity = '0';
  target.style.transform = startTransform;
  void target.offsetWidth;

  window.requestAnimationFrame(() => {
    if (target._smoothRevealSeq !== token) return;
    target.style.opacity = '';
    target.style.transform = '';
    target.classList.add(activeClass);

    const cleanup = () => {
      if (target._smoothRevealSeq !== token) return;
      target.classList.remove(activeClass);
      target.style.opacity = '';
      target.style.transform = '';
      if (target._smoothRevealTimer) {
        window.clearTimeout(target._smoothRevealTimer);
        target._smoothRevealTimer = null;
      }
    };

    target.addEventListener('animationend', cleanup, { once: true });
    target._smoothRevealTimer = window.setTimeout(cleanup, durationMs + 140);
  });
}

function animateModalOverlay(node: Node) {
  if (!(node instanceof HTMLElement)) return;
  const overlays: HTMLElement[] = [];
  if (node.classList.contains('fixed') && node.classList.contains('inset-0')) {
    overlays.push(node);
  }
  node.querySelectorAll?.('.fixed.inset-0').forEach((el) => {
    if (el instanceof HTMLElement) overlays.push(el);
  });

  for (const overlay of overlays) {
    if (overlay.dataset.smoothModalDone === '1') continue;
    if (overlay.dataset.splashScreen === 'true') continue;
    const card = overlay.firstElementChild;
    if (!(card instanceof HTMLElement)) continue;
    overlay.dataset.smoothModalDone = '1';
    overlay.classList.add('smooth-overlay-enter');
    triggerSmoothReveal(card, 'tab', 520);
  }
}

export function useModalSmoothReveal() {
  useEffect(() => {
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        mutation.addedNodes.forEach(animateModalOverlay);
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);
}
