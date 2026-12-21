import { useState } from "react";
import { ArrowRight, Clapperboard, RotateCcw } from "lucide-react";
import strip from "../../assets/last-ferry.webp";
import { useDiscovery } from "../../lib/discovery";

const scripts = [
  [
    "The last ferry had gone.",
    "Pip had one delivery left.",
    "The sky signed for it at dawn.",
  ],
  [
    "Missed the boat. Again.",
    "Express shipping it is.",
    "Five stars. Well, one.",
  ],
];
const alt = [
  "Pip holds a star as a ferry departs",
  "Pip lifts the star overhead",
  "The star soars over the Bosphorus at dawn",
];
const labels = ["Brief", "Script", "Panels", "Judge"];
export default function ComArtist() {
  const { tryDemo } = useDiscovery();
  const [stage, setStage] = useState(0);
  const [tone, setTone] = useState(0);
  const [ending, setEnding] = useState(scripts[0][2]);
  const [order, setOrder] = useState([0, 2, 1]);
  const [selected, setSelected] = useState<number | null>(null);
  const [review, setReview] = useState(false);
  const ready = order.every((id, i) => id === i);
  function swap(at: number) {
    if (selected === null) {
      setSelected(at);
      return;
    }
    const next = [...order];
    [next[at], next[selected]] = [next[selected], next[at]];
    setOrder(next);
    setSelected(null);
    setReview(false);
  }
  function next() {
    if (stage === 2) {
      if (!ready) {
        setReview(true);
        return;
      }
      tryDemo("comartist");
    }
    if (stage === 3) {
      setStage(0);
      setOrder([0, 2, 1]);
      setReview(false);
      setSelected(null);
    } else setStage(stage + 1);
  }
  const lines = [
    ...scripts[tone].slice(0, 2),
    ending.trim() || scripts[tone][2],
  ];
  return (
    <div className="toy comic-demo">
      <div className="toy-label">
        <Clapperboard size={17} /> ComArtist / The last ferry
      </div>
      <div className="comic-steps">
        {labels.map((label, i) => (
          <span key={label} aria-current={i === stage ? "step" : undefined}>
            {i + 1}. {label}
          </span>
        ))}
      </div>
      <div className="strip">
        {(stage < 2 ? [0, 1, 2] : order).map((id, i) => {
          const panel = (
            <>
              <span
                className="comic-shot"
                role="img"
                aria-label={alt[id]}
                style={{
                  backgroundImage: `url(${strip})`,
                  backgroundPosition: `${id * 50}% center`,
                }}
              />
              <span>{stage === 2 ? "Panel " + (i + 1) : lines[i]}</span>
            </>
          );
          return stage === 2 ? (
            <button
              key={id}
              onClick={() => swap(i)}
              aria-pressed={selected === i}
            >
              {panel}
            </button>
          ) : (
            <div key={id}>{panel}</div>
          );
        })}
      </div>
      <div className="comic-direction" aria-live="polite">
        {stage === 0 && (
          <>
            <p>
              A courier misses the last boat. How should Pip deliver a star?
            </p>
            <div className="prompt-picks">
              {["Fairy tale", "Deadpan"].map((name, i) => (
                <button
                  key={name}
                  aria-pressed={i === tone}
                  onClick={() => {
                    setTone(i);
                    setEnding(scripts[i][2]);
                  }}
                >
                  {name}
                </button>
              ))}
            </div>
          </>
        )}
        {stage === 1 && (
          <label>
            Write the last line
            <input
              value={ending}
              maxLength={55}
              placeholder={scripts[tone][2]}
              onChange={(e) => setEnding(e.target.value)}
            />
          </label>
        )}
        {stage === 2 && (
          <p>
            {review
              ? "Critic · The star took off before Pip lifted it. Swap panels 2 and 3."
              : ready
                ? "The action looks continuous. Send it to the judge."
                : selected !== null
                  ? "Now tap another panel to swap the two."
                  : "The printer shuffled the panels. Tap two to swap them into story order."}
          </p>
        )}
        {stage === 3 && (
          <p>
            <strong>Approved!</strong> One star, one courier, one continuous
            action. Your strip is ready.
          </p>
        )}
      </div>
      <div className="run-line">
        {stage > 0 && stage < 3 ? (
          <button
            onClick={() => {
              setSelected(null);
              setReview(false);
              setStage(stage - 1);
            }}
          >
            Back
          </button>
        ) : (
          <span />
        )}
        <button className="toy-action" onClick={next}>
          {["Write script", "Arrange panels", "Review strip", "Remix"][stage]}{" "}
          {stage === 3 ? <RotateCcw size={15} /> : <ArrowRight size={15} />}
        </button>
      </div>
      <p className="fine-print">
        An interactive walkthrough with pre-drawn panels and a local continuity
        check. See the trailer for the model-driven pipeline.
      </p>
    </div>
  );
}
