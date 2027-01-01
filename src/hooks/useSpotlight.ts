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
      if (document.documentElement.classList.contains('no-hover-fx')) return;
      // All reads first, then all writes: mixing them forces a fresh style pass per element.
      const els = [...document.querySelectorAll<HTMLElement>('[data-spotlight]')];
      const rects = els.map((el) => el.getBoundingClientRect());
      els.forEach((el, i) => {
        el.style.setProperty('--mx', `${x - rects[i].left}px`);
        el.style.setProperty('--my', `${y - rects[i].top}px`);
      });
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
