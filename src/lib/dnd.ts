import { useEffect, useRef, useState } from 'react';
import { KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';

/** Sensors shared by every sortable list: a small drag threshold keeps normal clicks working. */
export function useSortSensors() {
  return useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
}

/** Items make room for a dragged one (and land after a drop) with a little overshoot, like a spring. */
export const SPRING_TRANSITION = { duration: 420, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' };

/**
 * True for a moment right after an item is dropped, so it can play a small "settle" bounce
 * (the .is-settling class in index.css).
 */
export function useDropSettle(isDragging: boolean): boolean {
  const [settling, setSettling] = useState(false);
  const wasDragging = useRef(false);
  useEffect(() => {
    if (isDragging) {
      wasDragging.current = true;
      setSettling(false);
      return;
    }
    if (!wasDragging.current) return;
    wasDragging.current = false;
    setSettling(true);
    const id = setTimeout(() => setSettling(false), 450);
    return () => clearTimeout(id);
  }, [isDragging]);
  return settling;
}

let suppressUntil = 0;
/** Call when a drag ends so the click that follows the drop doesn't open the link. */
export const suppressNextClick = () => {
  suppressUntil = Date.now() + 150;
};
export const shouldSuppressClick = () => Date.now() < suppressUntil;
