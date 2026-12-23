import { useEffect } from 'react';

/**
 * Feeds the pointer position into every [data-spotlight] element as --mx/--my,
 * which the CSS turns into a soft accent glow that follows the cursor.
 */
export function useSpotlight() {
  useEffect(() => {
    let frame = 0;
    let x = 0;
    let y = 0;
    const update = () => {
      frame = 0;
      for (const el of document.querySelectorAll<HTMLElement>('[data-spotlight]')) {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${x - r.left}px`);
        el.style.setProperty('--my', `${y - r.top}px`);
      }
    };
    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(frame);
    };
  }, []);
}
