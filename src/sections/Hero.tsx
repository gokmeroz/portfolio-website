import spider from "../assets/icons/spider.svg";
import { RESUME_URL } from "../data/profile";
import { useState } from "react";
import { Github, Linkedin, Mail } from "lucide-react";
import night from "../assets/istanbul-night.webp";
import midnight from "../assets/istanbul-midnight.webp";
import storm from "../assets/istanbul-storm.webp";
import day from "../assets/istanbul-day.webp";
import gold from "../assets/istanbul-gold.webp";
import snow from "../assets/istanbul-snow.webp";
import Bosphorus from "../components/city/Bosphorus";
import Panorama from "../components/city/Panorama";
import CityClock from "../components/city/CityClock";
import { useIstanbul, type Sky } from "../components/city/istanbul";
import { useDiscovery } from "../lib/discovery";

export function Socials() {
  return (
    <div className="socials">
      <a
        href="https://github.com/gokmeroz"
        aria-label="GitHub"
        target="_blank"
        rel="noreferrer"
      >
        <Github />
      </a>
      <a
        href="https://linkedin.com/in/goktugmertozdogan"
        aria-label="LinkedIn"
        target="_blank"
        rel="noreferrer"
      >
        <Linkedin />
      </a>
      <a
        href="https://x.com/gokmeroz_dev"
        aria-label="X"
        target="_blank"
        rel="noreferrer"
      >
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M2 2h6.3l5.2 7.1L19.6 2H22l-7.4 8.6L22.8 22h-6.4l-5.8-8L3.7 22H1.3l8.2-9.5zm3.5 1.8 11.8 16.4h2L7.4 3.8z" />
        </svg>
      </a>
      <a href="mailto:goekmeroz@gmail.com" aria-label="Email">
        <Mail />
      </a>
    </div>
  );
}

const daylightArt = { night, midnight, day, gold, dawn: gold };
const weatherArt = {
  Snow: snow,
  Rain: storm,
  Thunder: storm,
  Fog: storm,
  Clear: null,
  Cloudy: null,
};

type HeroProps = { rumble: () => void; play: () => void; ask: () => void };

function SkyArt({
  sky,
  rumble,
  active,
}: Pick<HeroProps, "rumble"> & { sky: Sky; active: boolean }) {
  const { light, weather, fireworks } = sky;
  const cityImage = weatherArt[weather] ?? daylightArt[light];
  return (
    <>
      <img
        className="city"
        src={cityImage}
        fetchPriority="high"
        alt="Spider-Man sits with his back to us on a rooftop, looking across Istanbul toward Galata Tower."
      />
      {active && (
        <Bosphorus rumble={rumble} key={light + weather + fireworks} {...sky} />
      )}
    </>
  );
}

function Skyline({ play, ask, sky, rumble }: HeroProps & { sky: Sky }) {
  const { earn, screen } = useDiscovery();
  const { light } = sky;
  const [hearts, setHearts] = useState(0);
  const [shower, setShower] = useState(0);
  return (
    <>
      <div className="sky">
        <SkyArt rumble={rumble} sky={sky} active={!screen} />
        <button className="guide-launch" onClick={ask} aria-haspopup="dialog">
          <img src={spider} alt="" width="30" height="25" />
          Ask Spidey-Guide
        </button>
        <button
          className="rooftop"
          aria-label="Send Spider-Man a heart"
          onClick={() => {
            setHearts((p) => p + 1);
            earn("heart");
          }}
        >
          {hearts > 0 && (
            <span key={hearts} className="heart" role="status">
              <svg viewBox="0 0 13 11" width="32" aria-hidden="true">
                <path
                  fill="#ff5379"
                  d="M1 1h1V0h3v1h1v1h1V1h1V0h3v1h1v1h1v3h-1v1h-1v1h-1v1H9v1H8v1H7v1H6v-1H5V9H4V8H3V7H2V6H1V5H0V2h1z"
                />
                <path fill="white" d="M2 2h2v1H3v1H2z" />
              </svg>
              <span className="sr-only">Hearts sent: {hearts}</span>
            </span>
          )}
        </button>
        <button
          className="tower"
          title="Play the skyline synth"
          aria-label="Play the skyline synth"
          onClick={play}
        />
        <button
          className="moon"
          aria-label="Make a wish on a shooting star"
          onClick={() => {
            setShower((s) => s + 1);
            if (light === "midnight") earn("night");
          }}
        />
      </div>
      <div className="starlight" aria-hidden="true">
        {Array.from({ length: 33 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 37 + 4) % 98) * 0.55 + "%",
              top: ((i * 13.7 + 2) % 42) + "%",
              animationDelay: -i * 0.41 + "s",
            }}
          />
        ))}
        <b className="meteor" />
        {shower > 0 && (
          <div key={shower} className="shower">
            {Array.from({ length: 14 }, (_, i) => (
              <b
                key={i}
                className="meteor"
                style={{
                  left: ((i * 17) % 80) + 18 + "%",
                  top: ((i * 19) % 35) + "%",
                  animationDelay: i * 0.16 + "s",
                }}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export default function Hero({ play, ask, rumble }: HeroProps) {
  const city = useIstanbul();
  const { screen } = useDiscovery();
  return (
    <section
      className="hero"
      id="home"
      data-light={city.sky.light}
      data-weather={city.sky.weather}
    >
      <Skyline rumble={rumble} ask={ask} play={play} sky={city.sky} />
      <div className="frame intro">
        <div className="status">
          <i />
          Available for work
        </div>
        <h1>
          Göktuğ Mert <br />
          Özdoğan<span>.</span>
        </h1>
        <p className="profession">
          Software Engineer<span aria-hidden="true">_</span>
        </p>
        <p className="summary">
          I build backend systems, fintech apps, and AI tools that run
          everywhere from servers to a PSP.
        </p>
        <div className="actions">
          <a className="action primary" href="#projects">
            View projects
            <svg
              viewBox="0 0 20 18"
              width="20"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M9 0h3v3h3v3h3v2h2v2h-2v2h-3v3h-3v3H9v-3h2v-3h3v-2H0V8h14V6h-3V3H9z" />
            </svg>
          </a>
          <a
            className="action"
            href={RESUME_URL}
            target="_blank"
            rel="noreferrer"
          >
            <svg
              viewBox="0 0 18 18"
              width="18"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M8 0h2v8h2V6h2v2h-2v2h-2v2H8v-2H6V8H4V6h2v2h2zM0 12h2v4h14v-4h2v6H0z" />
            </svg>
            Résumé
          </a>
        </div>
      </div>
      <div className="frame hero-foot">
        <CityClock {...city} />
        <a className="explore" href="#projects" aria-label="Scroll to projects">
          <svg
            width="24"
            height="22"
            viewBox="0 0 24 22"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              id="chevron"
              d="M0 0h4v3h5v3h6V3h5V0h4v4h-4v3h-5v3H9V7H4V4H0z"
            />
            <use href="#chevron" y="10" />
          </svg>
        </a>
        <Socials />
      </div>
      {screen === "panorama" && (
        <Panorama preview={city.preview} setPreview={city.setPreview}>
          <SkyArt sky={city.sky} rumble={rumble} active />
        </Panorama>
      )}
    </section>
  );
}
