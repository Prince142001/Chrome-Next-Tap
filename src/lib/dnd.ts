import { KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';

/** Sensors shared by every sortable list: a small drag threshold keeps normal clicks working. */
export function useSortSensors() {
  return useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
}

let suppressUntil = 0;
/** Call when a drag ends so the click that follows the drop doesn't open the link. */
export const suppressNextClick = () => {
  suppressUntil = Date.now() + 150;
};
export const shouldSuppressClick = () => Date.now() < suppressUntil;
