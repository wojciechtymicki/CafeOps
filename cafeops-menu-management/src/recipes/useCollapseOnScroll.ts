import { useEffect, useRef } from 'react';

/**
 * Pinned headers that shrink as the page scrolls (recipe header, recipe
 * list). Over the first `distance` px of scroll the element gets --collapse
 * from 0 (full) to 1 (compact), and the class `compact` once it's fully
 * folded; its CSS turns that into sizes.
 */
export function useCollapseOnScroll<T extends HTMLElement>(distance: number) {
  const ref = useRef<T>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      const p = distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) : 1;
      el.style.setProperty('--collapse', String(p));
      el.classList.toggle('compact', p >= 1);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [distance]);
  return ref;
}
