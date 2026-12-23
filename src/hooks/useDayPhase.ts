import { useEffect, useState } from 'react';

export type DayPhase = 'dawn' | 'day' | 'dusk' | 'night';

export function phaseFor(hour: number): DayPhase {
  if (hour >= 5 && hour < 8) return 'dawn';
  if (hour >= 8 && hour < 17) return 'day';
  if (hour >= 17 && hour < 20) return 'dusk';
  return 'night';
}

/** Current part of the day, re-checked every minute. */
export function useDayPhase(): DayPhase {
  const [phase, setPhase] = useState(() => phaseFor(new Date().getHours()));
  useEffect(() => {
    const t = window.setInterval(() => setPhase(phaseFor(new Date().getHours())), 60000);
    return () => window.clearInterval(t);
  }, []);
  return phase;
}
