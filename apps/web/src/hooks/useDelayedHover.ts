'use client';

import { useRef, useState, useCallback } from 'react';

/**
 * Hook that delays hover activation by `delay` ms.
 * Cancels if mouse leaves before delay fires.
 */
export function useDelayedHover(delay = 400) {
  const [isHovered, setIsHovered] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const onMouseEnter = useCallback(() => {
    timerRef.current = setTimeout(() => setIsHovered(true), delay);
  }, [delay]);

  const onMouseLeave = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setIsHovered(false);
  }, []);

  const onFocus = useCallback(() => setIsHovered(true), []);
  const onBlur = useCallback(() => setIsHovered(false), []);

  return { isHovered, onMouseEnter, onMouseLeave, onFocus, onBlur };
}
