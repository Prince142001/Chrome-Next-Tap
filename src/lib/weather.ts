import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
  type LucideIcon,
} from 'lucide-react';
import { isExtension } from './chrome';

export interface WeatherLocation {
  name: string;
  latitude: number;
  longitude: number;
}

export type TempUnit = 'c' | 'f';

export interface WeatherData {
  current: { temp: number; feels: number; humidity: number; wind: number; code: number; isDay: boolean };
  /** Next few hours, every 3 hours. */
  hourly: { time: string; temp: number; code: number }[];
  /** Today + the next 4 days. */
  daily: { date: string; max: number; min: number; code: number }[];
}

/** Free, key-less weather API (https://open-meteo.com). */
export async function fetchWeather(loc: WeatherLocation, unit: TempUnit): Promise<WeatherData> {
  const params = new URLSearchParams({
    latitude: String(loc.latitude),
    longitude: String(loc.longitude),
    current: 'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day',
    hourly: 'temperature_2m,weather_code',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min',
    timezone: 'auto',
    forecast_days: '5',
    temperature_unit: unit === 'f' ? 'fahrenheit' : 'celsius',
    wind_speed_unit: unit === 'f' ? 'mph' : 'kmh',
  });
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
  if (!res.ok) throw new Error(`Weather request failed (${res.status})`);
  const j = await res.json();

  const nowHour = (j.current.time as string).slice(0, 13); // "2026-12-20T14"
  const start = Math.max(0, (j.hourly.time as string[]).findIndex((t) => t.slice(0, 13) === nowHour));
  const hourly = [1, 2, 3, 4, 5]
    .map((step) => start + step * 3)
    .filter((i) => i < j.hourly.time.length)
    .map((i) => ({ time: j.hourly.time[i], temp: j.hourly.temperature_2m[i], code: j.hourly.weather_code[i] }));

  return {
    current: {
      temp: j.current.temperature_2m,
      feels: j.current.apparent_temperature,
      humidity: j.current.relative_humidity_2m,
      wind: j.current.wind_speed_10m,
      code: j.current.weather_code,
      isDay: j.current.is_day === 1,
    },
    hourly,
    daily: (j.daily.time as string[]).map((date, i) => ({
      date,
      max: j.daily.temperature_2m_max[i],
      min: j.daily.temperature_2m_min[i],
      code: j.daily.weather_code[i],
    })),
  };
}

export async function searchCities(query: string): Promise<(WeatherLocation & { detail: string })[]> {
  const params = new URLSearchParams({ name: query, count: '6', language: 'en', format: 'json' });
  const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${params}`);
  if (!res.ok) throw new Error('City search failed');
  const j = await res.json();
  return ((j.results ?? []) as { name: string; latitude: number; longitude: number; admin1?: string; country?: string }[]).map((r) => ({
    name: r.name,
    latitude: r.latitude,
    longitude: r.longitude,
    detail: [r.admin1, r.country].filter(Boolean).join(', '),
  }));
}

/** Browser geolocation. In the extension, asks for the optional permission first. */
export async function currentLocation(): Promise<WeatherLocation> {
  if (isExtension) {
    try {
      await chrome.permissions.request({ permissions: ['geolocation'] });
    } catch {
      /* fall through to the browser prompt */
    }
  }
  const coords = await new Promise<GeolocationCoordinates>((resolve, reject) =>
    navigator.geolocation.getCurrentPosition((p) => resolve(p.coords), reject, { timeout: 10000, maximumAge: 600000 }),
  );
  return { name: 'Current location', latitude: +coords.latitude.toFixed(3), longitude: +coords.longitude.toFixed(3) };
}

/** WMO weather code → label + icon. */
export function describeWeather(code: number, isDay = true): { label: string; Icon: LucideIcon } {
  if (code === 0) return { label: 'Clear', Icon: isDay ? Sun : Moon };
  if (code <= 2) return { label: 'Partly cloudy', Icon: isDay ? CloudSun : CloudMoon };
  if (code === 3) return { label: 'Overcast', Icon: Cloud };
  if (code <= 48) return { label: 'Fog', Icon: CloudFog };
  if (code <= 57) return { label: 'Drizzle', Icon: CloudDrizzle };
  if (code <= 67) return { label: 'Rain', Icon: CloudRain };
  if (code <= 77) return { label: 'Snow', Icon: CloudSnow };
  if (code <= 82) return { label: 'Showers', Icon: CloudRain };
  if (code <= 86) return { label: 'Snow showers', Icon: CloudSnow };
  return { label: 'Thunderstorm', Icon: CloudLightning };
}
