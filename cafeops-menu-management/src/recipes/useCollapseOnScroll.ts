import { createContext, useContext, useEffect, useRef, type RefObject } from 'react';

/**
 * The element that scrolls the page content. The window by default; a panel
 * that scrolls on its own (the menu review dialog) provides itself.
 */
export const ScrollRoot = createContext<RefObject<HTMLElement | null> | null>(null);

/**
 * Pinned headers that shrink as the page scrolls (recipe header, recipe
 * list). Over the first `distance` px of scroll the element gets --collapse
 * from 0 (full) to 1 (compact), and the class `compact` once it's fully
 * folded; its CSS turns that into sizes.
 */
export function useCollapseOnScroll<T extends HTMLElement>(distance: number) {
  const ref = useRef<T>(null);
  const root = useContext(ScrollRoot);
  useEffect(() => {
    const scroller = root?.current ?? null;
    const target: HTMLElement | Window = scroller ?? window;
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      const y = scroller ? scroller.scrollTop : window.scrollY;
      const p = distance > 0 ? Math.min(1, Math.max(0, y / distance)) : 1;
      el.style.setProperty('--collapse', String(p));
      el.classList.toggle('compact', p >= 1);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    target.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      target.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [distance, root]);
  return ref;
}
