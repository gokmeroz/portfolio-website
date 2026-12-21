import { useEffect, useState } from "react";
import {
  ArrowRight,
  Check,
  Download,
  FlaskConical,
  Gamepad2,
  Heart,
  LockKeyhole,
  Moon,
  Music2,
  NotebookPen,
  Server,
  Terminal,
  Trophy,
  Vault,
  X,
} from "lucide-react";
import {
  badgeIds,
  badges,
  code,
  demoIds,
  projectNames,
  melody,
  useDiscovery,
  type Badge,
} from "../lib/discovery";
import Modal from "./Modal";
import SystemSandbox from "./pixelScenes/SystemSandbox";
import room from "../assets/cistern.webp";
import dawn from "../assets/first-ferry.webp";
import "./secrets.css";

const trophies = {
  heart: [Heart, "Send the rooftop lookout a heart."],
  night: [
    Moon,
    "Visit between midnight and 5 am in Istanbul, or preview Midnight and tap the moon.",
  ],
  servers: [FlaskConical, "Take all five services offline in the sandbox."],
  music: [Music2, `Play ${melody.split("").join(" ")} on the skyline synth.`],
  pilot: [Gamepad2, "Try all four featured project demos."],
  hq: [Vault, "Find the door beneath Istanbul. An old cheat code opens it."],
} as const;

function Bar({ title }: { title: string }) {
  const { close } = useDiscovery();
  return (
    <div className="dialog-bar">
      <h2>{title}</h2>
      <button aria-label={`Close ${title}`} onClick={close}>
        <X />
      </button>
    </div>
  );
}

function Awards() {
  const { earned, played, close, open, complete, leave } = useDiscovery();
  function follow(id: Badge) {
    switch (id) {
      case "music":
        return open("synth");
      case "hq":
        return open(earned.includes("hq") ? "hq" : "gate");
      case "servers":
        return open("sandbox");
      case "pilot":
        return open(demoIds.find((d) => !played.includes(d)) ?? "manti");
      default:
        leave();
        requestAnimationFrame(() => {
          const button = document.querySelector<HTMLButtonElement>(
            id === "heart" ? ".rooftop" : ".location",
          );
          button?.scrollIntoView({ block: "center", behavior: "instant" });
          button?.focus({ preventScroll: true });
          if (id === "night") button?.click();
        });
    }
  }
  return (
    <Modal label="Achievements" className="secrets awards" onClose={close}>
      <section>
        <Bar title="Achievements" />
        <div className="award-body">
          <div className="award-total">
            <Trophy size={18} />
            {earned.length} / {badgeIds.length} unlocked
            <div>
              {badgeIds.map((b, i) => (
                <i key={b} className={i < earned.length ? "lit" : ""} />
              ))}
            </div>
          </div>
          <ul>
            {badgeIds.map((id) => {
              const [Icon, hint] = trophies[id];
              const won = earned.includes(id);
              return (
                <li key={id} className={won ? "won" : ""}>
                  <button onClick={() => follow(id)}>
                    <span className="badge-icon">
                      <Icon />
                    </span>
                    <span>
                      <strong>
                        {badges[id]}
                        {won && <Check size={16} aria-label="Unlocked" />}
                      </strong>
                      {id === "hq" && won
                        ? "Return to the underground HQ."
                        : hint}
                    </span>
                    <ArrowRight size={17} />
                  </button>
                  {id === "pilot" && (
                    <div className="flight-list">
                      {demoIds.map((d) => (
                        <button key={d} onClick={() => open(d)}>
                          {played.includes(d) && (
                            <Check size={13} aria-label="Played" />
                          )}
                          {projectNames[d]}
                        </button>
                      ))}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <button
            className="ending-link"
            disabled={!complete}
            onClick={() => open("ending")}
          >
            {complete ? (
              <>
                <Gamepad2 /> Play the secret ending <ArrowRight size={18} />
              </>
            ) : (
              <>
                <LockKeyhole size={16} /> Secret ending at 100%
              </>
            )}
          </button>
          <p>Progress stays in this browser.</p>
        </div>
      </section>
    </Modal>
  );
}

const padKeys: Record<string, string> = {
  ArrowUp: "↑",
  ArrowLeft: "←",
  ArrowDown: "↓",
  ArrowRight: "→",
  b: "B",
  a: "A",
};
function Gate() {
  const { open, close } = useDiscovery();
  const [position, setPosition] = useState(0);
  const [wrong, setWrong] = useState(false);
  function enter(key: string) {
    if (key !== code[position]) {
      setPosition(0);
      setWrong(true);
    } else if (position === code.length - 1) {
      open("hq");
    } else {
      setPosition(position + 1);
      setWrong(false);
    }
  }
  useEffect(() => {
    function down(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const key = padKeys[e.key] ?? padKeys[e.key.toLowerCase()];
      if (key) {
        e.preventDefault();
        enter(key);
      }
    }
    window.addEventListener("keydown", down);
    return () => window.removeEventListener("keydown", down);
  });
  return (
    <Modal label="Secret entrance" className="secrets gate" onClose={close}>
      <section>
        <Bar title="Secret entrance" />
        <div className="gate-body">
          <Vault size={45} />
          <p>Something’s humming below the street.</p>
          <p
            className="code-hint"
            aria-label="Up, up, down, down, left, right, left, right, B, A"
          >
            {code.map((c, i) => (
              <span key={i} className={i < position ? "entered" : ""}>
                {c}
              </span>
            ))}
          </p>
          <div className="gate-keys">
            {Object.entries(padKeys).map(([key, c]) => (
              <button
                key={key}
                aria-label={key.startsWith("Arrow") ? key.slice(5) : c}
                onClick={() => enter(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <p role="status">
            {wrong
              ? "The lock reset. Start with ↑ twice."
              : position
                ? `${position} of 10 · Keep going`
                : "Enter the sequence above by tapping or typing."}
          </p>
        </div>
      </section>
    </Modal>
  );
}

function Headquarters() {
  const { open, close } = useDiscovery();
  return (
    <Modal label="Underground HQ" className="wide-secret" onClose={close}>
      <section className="hq">
        <header className="hq-title">
          <div>
            <span>ISTANBUL / B2</span>
            <h2>Underground HQ</h2>
          </div>
          <button aria-label="Close headquarters" onClick={close}>
            <X />
          </button>
        </header>
        <div className="hq-stage">
          <img
            src={room}
            alt="A glowing computer desk inside a vaulted cistern, with an arched window looking out at Galata Tower."
          />
          <div className="hotspots">
            <button onClick={() => open("sandbox")}>
              <Server /> Servers
            </button>
            <button onClick={() => open("terminal")}>
              <Terminal /> Terminal
            </button>
            <button onClick={() => open("logs")}>
              <NotebookPen /> Dev logs
            </button>
            <button onClick={() => open("manti")}>
              <Gamepad2 /> Handheld
            </button>
            <button onClick={() => open("synth")}>
              <Music2 /> Synth
            </button>
          </div>
        </div>
        <div className="hq-foot">
          <span>Pick an object to explore.</span>
          <button onClick={() => open("awards")}>
            <Trophy size={18} /> Achievements
          </button>
        </div>
      </section>
    </Modal>
  );
}

const logs = [
  [
    "manti",
    "A story in 64 MiB",
    "Can a PSP tell a story without a server? I started with a 260K-parameter model and a slow, very simple C decoder. On the actual handheld, the generated tokens matched the desktop across three trials. Leave the prompt blank to repeat the opening in your browser.",
  ],
  [
    "reprobot",
    "A failed run can be a good result",
    "The hard part of replicating a paper is deciding what counts as a match. Our Critic compares the experiment with the published claim. In the demo, change one label and watch the score fall.",
  ],
  [
    "comartist",
    "The courier problem",
    "If Pip throws a star into the sky, the next panel shouldn’t show it back in Pip’s hands. ComArtist gives the script and the finished chapter separate reviews. Try putting the panels in the wrong order.",
  ],
  [
    "nummoria",
    "Where did the cash go?",
    "Buying an investment lowers available cash. Treating it as an expense would hide the asset you just bought. Compare a purchase with an investment of the same amount in the practice account.",
  ],
] as const;

function Logbook() {
  const { open, close } = useDiscovery();
  const [page, setPage] = useState(0);
  const [id, title, body] = logs[page];
  return (
    <Modal label="Dev logs" className="secrets" onClose={close}>
      <section>
        <Bar title="Dev logs" />
        <div className="logbook">
          <div className="flight-list">
            {logs.map(([project], i) => (
              <button
                key={project}
                aria-pressed={page === i}
                onClick={() => setPage(i)}
              >
                {projectNames[project]}
              </button>
            ))}
          </div>
          <article aria-live="polite">
            <span>
              Note 0{page + 1} / {projectNames[id]}
            </span>
            <h3>{title}</h3>
            <p>{body}</p>
          </article>
          <button className="pixel-btn primary" onClick={() => open(id)}>
            Try {projectNames[id]} <ArrowRight size={16} />
          </button>
        </div>
      </section>
    </Modal>
  );
}

function Ending() {
  const { close, leave } = useDiscovery();
  return (
    <Modal label="Secret ending" className="wide-secret" onClose={close}>
      <section className="dawn">
        <img
          src={dawn}
          alt="Pip and a seagull riding home on the first ferry as a star shines over Istanbul at sunrise."
        />
        <button className="end-close" onClick={close} aria-label="Close ending">
          <X />
        </button>
        <div>
          <span>100% / Epilogue</span>
          <h2>The first ferry</h2>
          <p>
            Pip missed the last boat, delivered a star, and caught the first one
            home.
          </p>
          <p>
            Thanks for exploring every corner of my little Istanbul. <br />—
            Mert
          </p>
          <a
            className="action primary"
            href={dawn}
            download="Istanbul-first-ferry.webp"
          >
            <Download size={18} /> Save wallpaper
          </a>
          <button
            onClick={() => {
              leave();
              window.scrollTo({ top: 0, behavior: "instant" });
            }}
          >
            Back to the rooftop
          </button>
        </div>
      </section>
    </Modal>
  );
}

export default function Secrets() {
  const { screen, close, complete } = useDiscovery();
  if (screen === "awards") return <Awards />;
  if (screen === "gate") return <Gate />;
  if (screen === "hq") return <Headquarters />;
  if (screen === "ending" && complete) return <Ending />;
  if (screen === "logs") return <Logbook />;
  if (screen === "sandbox")
    return (
      <Modal label="Server room" className="secrets" onClose={close}>
        <section>
          <Bar title="Server room" />
          <SystemSandbox />
          <p className="server-hint">
            Toggle the API, Service, DB, Queue and Worker to interrupt traffic.
            Take all five down together to earn Mad Scientist.
          </p>
        </section>
      </Modal>
    );
  return null;
}
