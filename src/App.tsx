import { lazy, Suspense } from "react";
import { useMusic } from "./lib/useMusic";
import { Discovery, useDiscoveryState } from "./lib/discovery";
import SecretCode from "./components/SecretCode";
import { Unlock } from "./components/Trophy";
import Synth from "./components/Synth";
import Nav from "./components/Nav";
import Hero from "./sections/Hero";
import Works from "./sections/Works";
import About from "./sections/About";
import Articles from "./sections/Articles";
import Contact from "./sections/Contact";
import Lab from "./sections/Lab";
import "./index.css";
import "./city.css";
import "./discovery.css";

const Guide = lazy(() => import("./components/SpiderGuide"));
const Secrets = lazy(() => import("./components/Secrets"));

export default function App() {
  const discovery = useDiscoveryState();
  const { screen, open, close, guideLoaded } = discovery;
  const music = useMusic();
  const ask = () => open("guide");
  const play = () => open("synth");
  return (
    <Discovery.Provider value={discovery}>
      <a href="#projects" className="skip">
        Skip to projects
      </a>
      <Nav ask={ask} music={music} />
      <main>
        <Hero ask={ask} play={play} rumble={music.rumble} />
        <div className="content">
          <Works />
          <About />
          <Lab ask={ask} play={play} />
          <Articles />
        </div>
        <Contact />
      </main>
      <Suspense
        fallback={
          <p role="status" className="guide-loading">
            Opening…
          </p>
        }
      >
        {guideLoaded && <Guide open={screen === "guide"} onClose={close} />}
        {(screen === "awards" ||
          screen === "hq" ||
          screen === "gate" ||
          screen === "ending" ||
          screen === "sandbox" ||
          screen === "logs") && <Secrets />}
      </Suspense>
      {screen === "synth" && <Synth music={music} onClose={close} />}
      {!screen && <SecretCode />}
      <Unlock />
    </Discovery.Provider>
  );
}
