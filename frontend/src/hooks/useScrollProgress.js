import { useState, useEffect, useRef } from 'react';

/**
 * useScrollProgress
 * Tracks scroll progress within a target element (0 → 1).
 * Passed to components for scroll-driven animations.
 */
export function useScrollProgress(ref) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = ref?.current;
    if (!el) return;

    let rafId;
    const update = () => {
      const rect = el.getBoundingClientRect();
      const windowH = window.innerHeight;
      const total = rect.height - windowH;

      if (total <= 0) {
        setProgress(1);
        return;
      }

      const scrolled = -rect.top;
      const raw = Math.max(0, Math.min(1, scrolled / total));
      setProgress(raw);
    };

    const onScroll = () => {
      rafId = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    update(); // Initial call

    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(rafId);
    };
  }, [ref]);

  return progress;
}
