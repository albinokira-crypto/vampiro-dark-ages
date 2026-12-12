import { useEffect, useRef } from 'react';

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

function isOverlayVisible(el: HTMLElement): boolean {
  if (el.hasAttribute('hidden')) return false;
  if (el.dataset.splashScreen === 'true') return false;
  if (el.classList.contains('pointer-events-none')) return false;
  const cs = window.getComputedStyle(el);
  return cs.display !== 'none' && cs.visibility !== 'hidden';
}

function getVisibleModals(): HTMLElement[] {
  const list: HTMLElement[] = [];
  document.querySelectorAll('.fixed.inset-0').forEach((node) => {
    if (!(node instanceof HTMLElement)) return;
    if (!isOverlayVisible(node)) return;
    list.push(node);
  });
  return list.sort((a, b) => {
    const za = parseInt(window.getComputedStyle(a).zIndex, 10) || 0;
    const zb = parseInt(window.getComputedStyle(b).zIndex, 10) || 0;
    return za - zb;
  });
}

function findScrollableInside(
  target: EventTarget | null,
  boundary: HTMLElement,
  dx: number,
  dy: number,
): boolean {
  let cur: Element | null =
    target instanceof Element ? target : target instanceof Node ? target.parentElement : null;

  while (cur && cur !== document.body && cur !== document.documentElement) {
    const cs = window.getComputedStyle(cur);
    const canScrollX =
      (cs.overflowX === 'auto' || cs.overflowX === 'scroll') &&
      cur.scrollWidth > cur.clientWidth + 1;
    const canScrollY =
      (cs.overflowY === 'auto' || cs.overflowY === 'scroll') &&
      cur.scrollHeight > cur.clientHeight + 1;

    if (canScrollX && Math.abs(dx) > Math.abs(dy)) return true;
    if (canScrollY && Math.abs(dy) >= Math.abs(dx)) {
      const atTop = cur.scrollTop <= 0;
      const atBottom = cur.scrollTop + cur.clientHeight >= cur.scrollHeight - 1;
      if ((dy < 0 && !atTop) || (dy > 0 && !atBottom) || dy === 0) return true;
    }
    if (cur === boundary) break;
    cur = cur.parentElement;
  }
  return false;
}

function findModalCloseTarget(modalRoot: HTMLElement): HTMLElement | null {
  const explicit = modalRoot.querySelector('[data-modal-close="true"]');
  if (explicit instanceof HTMLElement) return explicit;

  const buttons = Array.from(modalRoot.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'));
  for (const btn of buttons) {
    if (
      btn.querySelector('svg.lucide-x, svg.lucide-arrow-left') ||
      /fechar|cancelar|voltar/i.test(btn.getAttribute('aria-label') || '') ||
      /fechar|cancelar|voltar/i.test(btn.getAttribute('title') || '')
    ) {
      return btn;
    }
  }

  for (const btn of buttons) {
    const text = (btn.textContent || '').trim();
    if (/^(✕|×|fechar|cancelar|concluir|voltar(\s|$))/i.test(text)) {
      return btn;
    }
  }

  return null;
}

export function pushVampiroHistoryEntry() {
  try {
    const cur = (window.history.state ?? {}) as Record<string, unknown>;
    window.history.pushState(
      { ...cur, __vampiroExitSentinel: false, __vampiroAppEntry: true },
      '',
      window.location.href,
    );
  } catch {
    // ignore
  }
}

export function restoreVampiroAppEntry() {
  try {
    const cur = (window.history.state ?? {}) as Record<string, unknown>;
    if (!cur.__vampiroAppEntry || cur.__vampiroExitSentinel) {
      pushVampiroHistoryEntry();
    }
  } catch {
    // ignore
  }
}

type ModalBackOptions = {
  onAppBack?: () => boolean;
  onExitModalClose?: () => boolean;
  onRequestExit?: () => void;
};

export function useModalSmoothReveal(options?: ModalBackOptions) {
  const onAppBackRef = useRef(options?.onAppBack);
  const onExitModalCloseRef = useRef(options?.onExitModalClose);
  const onRequestExitRef = useRef(options?.onRequestExit);

  useEffect(() => {
    onAppBackRef.current = options?.onAppBack;
    onExitModalCloseRef.current = options?.onExitModalClose;
    onRequestExitRef.current = options?.onRequestExit;
  });

  useEffect(() => {
    try {
      const cur = (window.history.state ?? {}) as Record<string, unknown>;
      if (!cur.__vampiroExitSentinel && !cur.__vampiroAppEntry) {
        window.history.replaceState(
          { ...cur, __vampiroExitSentinel: true, __vampiroAppEntry: false },
          '',
          window.location.href,
        );
        window.history.pushState(
          { ...cur, __vampiroExitSentinel: false, __vampiroAppEntry: true },
          '',
          window.location.href,
        );
      }
    } catch {
      // ignore
    }

    let ignorePopCount = 0;
    let popClosedModalCount = 0;
    let prevModalCount = 0;
    let cleanupTimer: number | null = null;
    let touchStartY = 0;
    let touchStartX = 0;

    const syncOverlays = () => {
      const visible = getVisibleModals();
      const hasAny = visible.length > 0;
      document.documentElement.classList.toggle('modal-scroll-locked', hasAny);
      document.body.classList.toggle('modal-scroll-locked', hasAny);

      const closableCount = visible.filter((el) => el.dataset.exitConfirm !== 'true').length;
      if (cleanupTimer) {
        window.clearTimeout(cleanupTimer);
        cleanupTimer = null;
      }

      if (closableCount > prevModalCount) {
        popClosedModalCount = 0;
        try {
          const cur = (window.history.state ?? {}) as Record<string, unknown>;
          window.history.pushState(
            { ...cur, __vampiroModalDepth: closableCount, __vampiroExitSentinel: false, __vampiroAppEntry: true },
            '',
            window.location.href,
          );
        } catch {
          // ignore
        }
      } else if (closableCount < prevModalCount) {
        if (popClosedModalCount > 0) {
          popClosedModalCount = Math.max(0, popClosedModalCount - 1);
        } else {
          const cur = (window.history.state ?? {}) as Record<string, unknown>;
          const stDepth = Number(cur.__vampiroModalDepth || 0);
          if (stDepth > closableCount) {
            const delta = stDepth - closableCount;
            cleanupTimer = window.setTimeout(() => {
              cleanupTimer = null;
              const live = getVisibleModals().filter((el) => el.dataset.exitConfirm !== 'true').length;
              const liveSt = Number(((window.history.state ?? {}) as Record<string, unknown>).__vampiroModalDepth || 0);
              if (liveSt > live && delta > 0) {
                ignorePopCount += 1;
                window.history.go(-Math.min(delta, liveSt - live));
              }
            }, 60);
          }
        }
      }
      prevModalCount = closableCount;
    };

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        mutation.addedNodes.forEach(animateModalOverlay);
      }
      syncOverlays();
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['style', 'class', 'hidden', 'data-splash-screen'],
    });
    syncOverlays();

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        touchStartY = e.touches[0].clientY;
        touchStartX = e.touches[0].clientX;
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      const visible = getVisibleModals();
      if (visible.length === 0 || e.touches.length > 1) return;
      const top = visible[visible.length - 1];
      const target = e.target;
      if (!(target instanceof Node) || !top.contains(target)) {
        e.preventDefault();
        return;
      }
      if (
        target instanceof Element &&
        target.closest('input[type="range"], canvas, select, [data-allow-touch]')
      ) {
        return;
      }
      const curY = e.touches[0]?.clientY ?? touchStartY;
      const curX = e.touches[0]?.clientX ?? touchStartX;
      if (!findScrollableInside(target, top, touchStartX - curX, touchStartY - curY)) {
        e.preventDefault();
      }
    };

    const onWheel = (e: WheelEvent) => {
      const visible = getVisibleModals();
      if (visible.length === 0) return;
      const top = visible[visible.length - 1];
      const target = e.target;
      if (!(target instanceof Node) || !top.contains(target)) {
        e.preventDefault();
        return;
      }
      if (!findScrollableInside(target, top, e.deltaX || 0, e.deltaY || 0)) {
        e.preventDefault();
      }
    };

    const onPointerDown = () => {
      const exitOpen = Boolean(document.querySelector('[data-exit-confirm="true"]'));
      if (!exitOpen) {
        restoreVampiroAppEntry();
      }
    };

    const onPopState = () => {
      if ((window as Window & { __vampiroAllowExit?: boolean }).__vampiroAllowExit) return;

      if (ignorePopCount > 0) {
        ignorePopCount -= 1;
        return;
      }

      if (onExitModalCloseRef.current && onExitModalCloseRef.current()) {
        restoreVampiroAppEntry();
        return;
      }

      const visible = getVisibleModals().filter((el) => el.dataset.exitConfirm !== 'true');
      if (visible.length > 0) {
        const top = visible[visible.length - 1];
        popClosedModalCount += 1;
        const closeBtn = findModalCloseTarget(top);
        if (closeBtn) {
          closeBtn.click();
        } else {
          top.click();
        }
        return;
      }

      if (onAppBackRef.current && onAppBackRef.current()) {
        restoreVampiroAppEntry();
        return;
      }

      if (onRequestExitRef.current) {
        onRequestExitRef.current();
      }
    };

    document.addEventListener('touchstart', onTouchStart, { passive: true });
    document.addEventListener('touchmove', onTouchMove, { passive: false });
    document.addEventListener('wheel', onWheel, { passive: false });
    document.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('popstate', onPopState);

    return () => {
      observer.disconnect();
      if (cleanupTimer) window.clearTimeout(cleanupTimer);
      document.removeEventListener('touchstart', onTouchStart);
      document.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('wheel', onWheel);
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('popstate', onPopState);
      document.documentElement.classList.remove('modal-scroll-locked');
      document.body.classList.remove('modal-scroll-locked');
    };
  }, []);
}
