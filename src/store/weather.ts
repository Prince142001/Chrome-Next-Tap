import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { extensionStorage } from '@/lib/storage';
import type { TempUnit, WeatherData, WeatherLocation } from '@/lib/weather';

interface WeatherCache {
  key: string;
  fetchedAt: number;
  data: WeatherData;
}

interface WeatherState {
  location: WeatherLocation | null;
  unit: TempUnit;
  /** Last forecast, shown instantly on new tabs and refreshed every 30 minutes. */
  cache: WeatherCache | null;
  setLocation: (location: WeatherLocation | null) => void;
  setUnit: (unit: TempUnit) => void;
  setCache: (cache: WeatherCache) => void;
}

export const cacheKey = (loc: WeatherLocation, unit: TempUnit) => `${loc.latitude},${loc.longitude},${unit}`;

export const useWeather = create<WeatherState>()(
  persist(
    (set) => ({
      location: null,
      unit: Intl.DateTimeFormat().resolvedOptions().locale === 'en-US' ? 'f' : 'c',
      cache: null,
      setLocation: (location) => set({ location }),
      setUnit: (unit) => set({ unit }),
      setCache: (cache) => set({ cache }),
    }),
    {
      name: 'nextab-weather',
      version: 1,
      storage: createJSONStorage(() => extensionStorage),
      partialize: ({ location, unit, cache }) => ({ location, unit, cache }),
    },
  ),
);
