import { useEffect, useState } from "react";
import { Bot, Check, Play, RotateCcw } from "lucide-react";
import { useDiscovery } from "../../lib/discovery";

// A self-contained nearest-neighbor experiment. Coordinates double as SVG positions.
type Sample = [x: number, y: number, label: 0 | 1];
const training: Sample[] = [
  [16, 36, 0],
  [33, 15, 0],
  [57, 34, 0],
  [45, 61, 0],
  [74, 12, 0],
  [134, 14, 1],
  [148, 45, 1],
  [171, 27, 1],
  [184, 58, 1],
  [125, 61, 1],
];
const test: Sample[] = [
  [26, 23, 0],
  [43, 48, 0],
  [71, 42, 0],
  [91, 26, 0],
  [112, 49, 1],
  [143, 26, 1],
  [164, 50, 1],
  [183, 15, 1],
];
function predict([x, y]: Sample, points: Sample[]) {
  const distance = ([a, b]: Sample) => (x - a) ** 2 + (y - b) ** 2;
  return points.reduce((best, p) =>
    distance(p) < distance(best) ? p : best,
  )[2];
}
const agents = ["Reader", "Coder", "Runner", "Critic"];
const colors = ["#86defe", "#feb970"];

export default function ReproBot() {
  const { tryDemo } = useDiscovery();
  const [changed, setChanged] = useState(false);
  const [step, setStep] = useState(-1);
  const points = training.map(
    ([x, y, c], i): Sample => [x, y, changed && i === 2 ? 1 : c],
  );
  const predictions = test.map((point) => predict(point, points));
  const correct = test.filter((p, i) => p[2] === predictions[i]).length;
  const score = (100 * correct) / test.length;
  const conclusion =
    score === 100
      ? "PASS · Matched the claim."
      : "FAIL · Check the label on the central blue cluster.";
  const running = step >= 0 && step < 3;
  const logs = [
    "Claim extracted. Classify all 8 test samples correctly.",
    "Built a 1-nearest-neighbor classifier using Euclidean distance.",
    `Scored the test set. ${correct} of 8 correct (${score}%).`,
    conclusion,
  ];
  useEffect(() => {
    if (step === 3) tryDemo("reprobot");
    if (!running) return;
    const timer = window.setTimeout(
      () => setStep((s) => s + 1),
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 780,
    );
    return () => window.clearTimeout(timer);
  }, [running, step, tryDemo]);
  return (
    <div className="toy replication">
      <div className="toy-label">
        <Bot size={17} /> ReproBot / Replication bench
      </div>
      <div className="replicate-body">
        <div>
          <div className="plot">
            <svg
              viewBox="0 0 200 80"
              role="img"
              aria-label="Two training clusters with eight test samples. Blue and gold mark the two classes."
            >
              {points.map(([x, y, c], i) => (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r="3"
                  fill={colors[c]}
                  stroke={changed && i === 2 ? "white" : "none"}
                />
              ))}
              {test.map(([x, y, c], i) => (
                <g key={i}>
                  <rect
                    x={x - 3}
                    y={y - 3}
                    width="6"
                    height="6"
                    stroke="#eeeaff"
                    fill={step >= 2 ? colors[predictions[i]] : "transparent"}
                  />
                  {step >= 2 && predictions[i] !== c && (
                    <circle cx={x} cy={y} r="7" fill="none" stroke="#ff7789" />
                  )}
                </g>
              ))}
            </svg>
            <small>
              ● Train · □ Test · <b>○ Miss</b>
            </small>
          </div>
          <p>
            Sample claim <strong>100% accuracy</strong>
          </p>
        </div>
        <ol aria-live="polite">
          {agents.map((agent, i) => (
            <li key={agent} className={step >= i ? "logged" : ""}>
              <span>{step >= i ? <Check size={14} /> : i + 1}</span>
              <div>
                <strong>{agent}</strong>
                {step >= i && <p>{logs[i]}</p>}
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div className="run-line">
        <label>
          <input
            type="checkbox"
            checked={changed}
            disabled={running}
            onChange={() => {
              setChanged(!changed);
              setStep(-1);
            }}
          />{" "}
          Flip one training label
        </label>
        <button
          className="toy-action"
          disabled={running}
          onClick={() => setStep(0)}
        >
          {step === 3 ? <RotateCcw size={15} /> : <Play size={15} />}{" "}
          {running ? "Running…" : step === 3 ? "Run again" : "Replicate"}
        </button>
      </div>
      <p className="fine-print">
        This walkthrough simulates the four agents. Your browser runs the
        classifier on a tiny synthetic dataset. Flip a label to see a
        replication fail.
      </p>
    </div>
  );
}
