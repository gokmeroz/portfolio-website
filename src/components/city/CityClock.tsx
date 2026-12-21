import { useEffect, useRef, useState } from "react";
import { useDiscovery } from "../../lib/discovery";
import {
  Maximize,
  ChevronUp,
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  Moon,
  Snowflake,
  Sun,
  Sunrise,
  Sunset,
  X,
  type LucideIcon,
} from "lucide-react";
import { scenes, timeZone, type useIstanbul, type Weather } from "./istanbul";

const localTime = new Intl.DateTimeFormat("en-GB", {
  timeZone,
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});
const icons: Record<Weather, LucideIcon> = {
  Clear: Sun,
  Cloudy: Cloud,
  Fog: CloudFog,
  Rain: CloudRain,
  Snow: Snowflake,
  Thunder: CloudLightning,
};
const sunlight = {
  day: Sun,
  dawn: Sunrise,
  gold: Sunset,
  night: Moon,
  midnight: Moon,
};

export default function CityClock({
  sky,
  report,
  preview,
  setPreview,
}: ReturnType<typeof useIstanbul>) {
  const { open } = useDiscovery();
  const [time, setTime] = useState("--:--:--");
  const [expanded, setExpanded] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const WeatherIcon =
    sky.weather === "Clear" ? sunlight[sky.light] : icons[sky.weather];
  useEffect(() => {
    const tick = () => setTime(localTime.format(new Date()));
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!expanded) return;
    // Keep the picker and its trigger together even after a partial page scroll.
    const box = root.current?.getBoundingClientRect();
    if (box && box.top < Math.min(545, window.innerHeight - 55)) {
      document
        .getElementById("home")
        ?.scrollIntoView({ block: "end", behavior: "instant" });
    }
    function outside(e: Event) {
      if (!root.current?.contains(e.target as Node)) setExpanded(false);
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [expanded]);
  function close() {
    setExpanded(false);
    trigger.current?.focus({ preventScroll: true });
  }
  return (
    <div
      className="city-clock"
      ref={root}
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
    >
      <button
        type="button"
        className="location"
        ref={trigger}
        aria-expanded={expanded}
        aria-controls="scene-panel"
        title="Change the Istanbul scene"
        onClick={() => setExpanded(!expanded)}
      >
        <WeatherIcon size={18} aria-hidden="true" />
        <span className="sr-only">Istanbul scene · </span>
        {preview === "Live" ? (
          <>
            <span>
              Istanbul<span className="country">, TR</span>
            </span>
            <time>{time}</time>
          </>
        ) : (
          <>
            Preview<time>{preview}</time>
          </>
        )}
        <ChevronUp className="scene-chevron" size={15} aria-hidden="true" />
      </button>
      <section
        className="scene-panel"
        id="scene-panel"
        hidden={!expanded}
        aria-label="Istanbul scenes"
      >
        <div>
          <h2>Istanbul skies</h2>
          <button aria-label="Close scene picker" onClick={close}>
            <X size={19} />
          </button>
        </div>
        <p>
          {time}{" "}
          {report
            ? ` · ${report.temperature}°C · ${report.weather}`
            : " · Local time"}
        </p>
        <div className="scene-picks" role="group" aria-label="Preview a scene">
          {scenes.map((item) => (
            <button
              key={item}
              aria-pressed={preview === item}
              onClick={() => {
                setPreview(item);
                close();
              }}
            >
              {item}
            </button>
          ))}
        </div>
        <button
          className="panorama-launch"
          aria-haspopup="dialog"
          onClick={() => {
            close();
            open("panorama");
          }}
        >
          <Maximize size={16} /> Enjoy the full view
        </button>
        <p>
          Live follows Istanbul’s clock
          {report ? " and weather." : ". Weather is unavailable."}{" "}
          <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
            Weather by Open-Meteo
          </a>
        </p>
      </section>
    </div>
  );
}
