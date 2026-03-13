import { useState, useEffect, useRef } from 'react';

/**
 * useIntersectionObserver
 * Returns { ref, isVisible, hasBeenVisible } for any element.
 * @param {IntersectionObserverInit} options
 * @param {boolean} triggerOnce - If true, stays visible after first intersection
 */
export function useIntersectionObserver(options = {}, triggerOnce = true) {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
  const [hasBeenVisible, setHasBeenVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          setHasBeenVisible(true);
          if (triggerOnce) observer.unobserve(el);
        } else {
          if (!triggerOnce) setIsVisible(false);
        }
      },
      {
        threshold: options.threshold ?? 0.2,
        rootMargin: options.rootMargin ?? '0px 0px -60px 0px',
        ...options,
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [triggerOnce]);

  return { ref, isVisible, hasBeenVisible };
}
