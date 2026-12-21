import spider from "../assets/icons/spider.svg";
import { lazy, Suspense, useState } from "react";
import { Network, Piano } from "lucide-react";
import SectionHeader from "../components/SectionHeader";
import SystemSandbox from "../components/pixelScenes/SystemSandbox";
import TerminalMode from "../components/TerminalMode";

const Interview = lazy(
  () => import("../components/InterviewMert/InterviewMertModal"),
);
const experiments = [
  { label: "Sandbox", view: SystemSandbox },
  {
    label: "Tower",
    view: lazy(() => import("../components/HeroScene/TowerClimb")),
  },
  {
    label: "Arcade",
    view: lazy(() => import("../components/HeroScene/ArcadeCabinet")),
  },
  {
    label: "Comic",
    view: lazy(() => import("../components/HeroScene/ComicCover")),
  },
];

export default function Lab({
  play,
  ask,
}: {
  play: () => void;
  ask: () => void;
}) {
  const [game, setGame] = useState(0);
  const [interview, setInterview] = useState(false);
  const Experiment = experiments[game].view;
  return (
    <section id="lab">
      <SectionHeader eyebrow="03 / Interactive" title="The lab" />
      <div className="lab-grid">
        <div className="lab-menu">
          <p className="lede">
            Break a server, ask me a question, or try a game.
          </p>
          <button id="interview-mert" onClick={() => setInterview(true)}>
            <Network />
            <span>
              <strong>Interview Mert</strong>Step through a system design
              problem.
            </span>
          </button>
          <button className="lab-guide" onClick={ask} aria-haspopup="dialog">
            <img src={spider} width="24" height="20" alt="" />
            <span>
              <strong>Spidey-Guide</strong>Ask about my work, skills or
              background.
            </span>
          </button>
          <button onClick={play}>
            <Piano />
            <span>
              <strong>Skyline synth</strong>Play a melody over Istanbul.
            </span>
          </button>
          <TerminalMode />
        </div>
        <div className="pixel-panel console">
          <div className="switcher" role="group" aria-label="Experiments">
            {experiments.map(({ label }, i) => (
              <button
                key={label}
                aria-pressed={game === i}
                onClick={() => setGame(i)}
              >
                {label}
              </button>
            ))}
          </div>
          <Suspense fallback={<p role="status">Loading…</p>}>
            <Experiment />
          </Suspense>
        </div>
      </div>
      <Suspense fallback={<p role="status">Loading…</p>}>
        {interview && <Interview open onClose={() => setInterview(false)} />}
      </Suspense>
    </section>
  );
}
