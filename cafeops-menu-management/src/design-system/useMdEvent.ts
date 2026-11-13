import { useEffect, useRef, type RefObject } from 'react';

/**
 * Listen to a Material Web element's DOM event (e.g. 'change' on md-switch).
 * React's synthetic onChange doesn't fire for custom elements, so attach the
 * listener directly. Returns the ref to put on the element.
 */
export function useMdEvent<T extends HTMLElement>(
  type: string,
  handler: (el: T, event: Event) => void,
): RefObject<T | null> {
  const ref = useRef<T>(null);
  const latest = useRef(handler);
  useEffect(() => {
    latest.current = handler;
  });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const listener = (e: Event) => latest.current(el, e);
    el.addEventListener(type, listener);
    return () => el.removeEventListener(type, listener);
  }, [type]);
  return ref;
}
