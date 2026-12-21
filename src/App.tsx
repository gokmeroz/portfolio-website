import { lazy, Suspense, useState } from "react";
import { useMusic } from "./lib/useMusic";
import Synth from "./components/Synth";
import Nav from "./components/Nav";
import Hero from "./sections/Hero";
import Works from "./sections/Works";
import About from "./sections/About";
import Articles from "./sections/Articles";
import Contact from "./sections/Contact";
import Lab from "./sections/Lab";
import "./index.css";

const Guide = lazy(() => import("./components/SpiderGuide"));

export default function App() {
  // Load the question bank on first use, then keep the conversation between visits.
  const [guide, setGuide] = useState<"idle" | "open" | "closed">("idle");
  const ask = () => setGuide("open");
  const music = useMusic();
  const [synth, setSynth] = useState(false);
  const play = () => setSynth(true);
  return (
    <>
      <a href="#projects" className="skip">
        Skip to projects
      </a>
      <Nav ask={ask} music={music} />
      <main>
        <Hero ask={ask} play={play} />
        <div className="content">
          <Works />
          <About />
          <Lab ask={ask} play={play} />
          <Articles />
        </div>
        <Contact />
      </main>
      {guide !== "idle" && (
        <Suspense
          fallback={
            <p role="status" className="guide-loading">
              Opening Spidey-Guide…
            </p>
          }
        >
          <Guide open={guide === "open"} onClose={() => setGuide("closed")} />
        </Suspense>
      )}
      {synth && <Synth music={music} onClose={() => setSynth(false)} />}
    </>
  );
}
