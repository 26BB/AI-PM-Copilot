import React, { useEffect, useRef } from 'react';

/**
 * Renders a non-interactive background glow and illuminated dot-grid layer
 * that tracks the user's cursor position via CSS custom properties without
 * triggering React re-renders on pointer movement.
 */
export function CursorGlow(): React.JSX.Element {
  const layerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;

    // Respect reduced-motion preferences by skipping pointer tracking.
    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let rafId = 0;
    let latestX = 0;
    let latestY = 0;
    let isVisible = false;

    const commitPosition = (): void => {
      rafId = 0;
      layer.style.setProperty('--cursor-x', `${latestX}px`);
      layer.style.setProperty('--cursor-y', `${latestY}px`);
      if (!isVisible) {
        isVisible = true;
        layer.dataset.active = 'true';
      }
    };

    const handlePointerMove = (event: PointerEvent): void => {
      if (event.pointerType === 'touch') return;
      latestX = event.clientX;
      latestY = event.clientY;
      if (!rafId) {
        rafId = window.requestAnimationFrame(commitPosition);
      }
    };

    const handlePointerLeave = (): void => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      isVisible = false;
      delete layer.dataset.active;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', handlePointerLeave);
    window.addEventListener('blur', handlePointerLeave);

    return () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('pointermove', handlePointerMove);
      document.documentElement.removeEventListener('mouseleave', handlePointerLeave);
      window.removeEventListener('blur', handlePointerLeave);
    };
  }, []);

  return (
    <div
      ref={layerRef}
      className="cursor-glow-layer"
      aria-hidden="true"
    >
      <div className="cursor-glow-spotlight" />
      <div className="cursor-glow-dots" />
    </div>
  );
}
