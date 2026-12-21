import { useEffect, useState } from "react";
import { useDiscovery } from "../../lib/discovery";

export const scenes = [
  "Live",
  "Sunrise",
  "Day",
  "Golden hour",
  "Night",
  "Midnight",
  "Rain",
  "Thunder",
  "Snow",
  "New Year",
] as const;
export type Scene = (typeof scenes)[number];
export type Light = "day" | "dawn" | "gold" | "night" | "midnight";
export type Weather = "Clear" | "Cloudy" | "Fog" | "Rain" | "Thunder" | "Snow";
export type Sky = { light: Light; weather: Weather; fireworks: boolean };
type Forecast = {
  date: string;
  sunrise: number;
  sunset: number;
  weather: Weather;
  temperature: number;
  stamp: number;
};
export const timeZone = "Europe/Istanbul";
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
function cityTime() {
  const parts = Object.fromEntries(
    dateFormat
      .formatToParts(new Date())
      .map(({ type, value }) => [type, value]),
  );
  return `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}`;
}
const cacheKey = "gokmeroz.istanbul.v1";
const interval = 15 * 60_000;
// Public city coordinates only. No device location or account needed.
const endpoint =
  "https://api.open-meteo.com/v1/forecast?latitude=41.01&longitude=28.98&current=temperature_2m,weather_code&daily=sunrise,sunset&timezone=Europe%2FIstanbul&forecast_days=1";
function condition(code: number): Weather {
  if (code >= 95) return "Thunder";
  if (code === 85 || code === 86 || (code >= 71 && code <= 77)) return "Snow";
  if (code >= 51) return "Rain";
  if (code >= 45) return "Fog";
  return code >= 2 ? "Cloudy" : "Clear";
}
function minutes(clock: string) {
  const [h, m] = clock.slice(-5).split(":").map(Number);
  return h * 60 + m;
}
async function refresh(signal: AbortSignal): Promise<Forecast> {
  const response = await fetch(endpoint, {
    signal,
    referrerPolicy: "no-referrer",
  });
  if (!response.ok) throw Error();
  const { current, daily } = await response.json();
  const sunrise = minutes(daily.sunrise[0]),
    sunset = minutes(daily.sunset[0]);
  if (
    !Number.isFinite(current.weather_code) ||
    !Number.isFinite(current.temperature_2m) ||
    !(sunrise > 0 && sunset > sunrise)
  )
    throw Error();
  const result = {
    date: daily.time[0],
    sunrise,
    sunset,
    weather: condition(current.weather_code),
    temperature: Math.round(current.temperature_2m),
    stamp: Date.now(),
  };
  try {
    localStorage.setItem(cacheKey, JSON.stringify(result));
  } catch {
    /* Storage may be blocked. */
  }
  return result;
}
function cached(): Forecast | null {
  if (typeof window === "undefined") return null;
  try {
    const item = JSON.parse(localStorage.getItem(cacheKey) ?? "null");
    return item &&
      ["Clear", "Cloudy", "Fog", "Rain", "Thunder", "Snow"].includes(
        item.weather,
      ) &&
      Number.isFinite(item.temperature) &&
      Number.isFinite(item.stamp) &&
      Date.now() - item.stamp >= 0 &&
      Date.now() - item.stamp < interval
      ? item
      : null;
  } catch {
    return null;
  }
}
function useWeather() {
  const [report, setReport] = useState(cached);
  useEffect(() => {
    let timer = 0;
    let controller: AbortController | undefined;
    async function update() {
      clearTimeout(timer);
      controller?.abort();
      if (document.hidden) return;
      const request = new AbortController();
      controller = request;
      const timeout = window.setTimeout(() => request.abort(), 7500);
      let data = cached();
      try {
        data ??= await refresh(request.signal);
      } catch {
        /* Offline visitors still see the local daylight cycle. */
      } finally {
        clearTimeout(timeout);
      }
      if (controller !== request) return;
      setReport(data);
      timer = window.setTimeout(
        update,
        data ? Math.max(1000, interval - (Date.now() - data.stamp)) : interval,
      );
    }
    // Defer until after mount, including React's development effect replay.
    timer = window.setTimeout(update, 0);
    document.addEventListener("visibilitychange", update);
    window.addEventListener("online", update);
    return () => {
      controller?.abort();
      controller = undefined;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("online", update);
    };
  }, []);
  return report;
}

// Approximate seasonal daylight in Istanbul when the forecast is unavailable.
function daylight(month: number, time: number, report: Forecast | null): Light {
  const sunrise =
    report?.sunrise ??
    [505, 480, 435, 385, 345, 330, 345, 375, 405, 435, 470, 500][month - 1];
  const sunset =
    report?.sunset ??
    [1080, 1110, 1150, 1185, 1215, 1240, 1235, 1200, 1150, 1100, 1065, 1055][
      month - 1
    ];
  if (time >= sunrise - 35 && time < sunrise + 50) return "dawn";
  if (time >= sunset - 55 && time < sunset + 25) return "gold";
  if (time >= sunrise && time < sunset) return "day";
  return time < 300 || time >= 1380 ? "midnight" : "night";
}

export function useIstanbul() {
  const { earn } = useDiscovery();
  const [preview, setPreview] = useState<Scene>(() => {
    if (typeof window === "undefined") return "Live";
    const choice = new URLSearchParams(window.location.search).get("scene");
    return (
      scenes.find((name) => name.toLowerCase().replace(" ", "-") === choice) ??
      "Live"
    );
  });
  const [stamp, setStamp] = useState(() =>
    typeof window === "undefined" ? "" : cityTime(),
  );
  const report = useWeather();
  const [date, clock] = stamp.split(" ");
  const time = clock ? minutes(clock) : 21 * 60;
  const nightOwl = time < 300;
  useEffect(() => {
    if (nightOwl) earn("night");
  }, [nightOwl, earn]);
  useEffect(() => {
    const tick = () => setStamp(cityTime());
    const timer = window.setInterval(tick, 10000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);
  const light = daylight(
    Number(date.slice(5, 7)) || 1,
    time,
    report?.date === date ? report : null,
  );
  const fireworks =
    (date.endsWith("12-31") && time >= 1200) ||
    (date.endsWith("01-01") && time < 60);
  const sky: Sky = { light, weather: report?.weather ?? "Clear", fireworks };
  if (preview !== "Live") {
    const lighting: Partial<Record<Scene, Light>> = {
      Sunrise: "dawn",
      Day: "day",
      "Golden hour": "gold",
      Midnight: "midnight",
    };
    sky.weather =
      preview === "Thunder" || preview === "Rain" || preview === "Snow"
        ? preview
        : "Clear";
    sky.fireworks = preview === "New Year";
    sky.light = lighting[preview] ?? "night";
  }
  return { sky, report, preview, setPreview };
}
