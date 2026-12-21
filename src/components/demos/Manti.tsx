import { useEffect, useRef, useState } from "react";
import { ArrowRight, Cpu, Play, Square } from "lucide-react";
import { useDiscovery } from "../../lib/discovery";

const prompts = [
  "",
  "One day, a little robot",
  "In a small village",
  "The moon was",
];
type Output = {
  text: string;
  count: number;
  ms: number;
  done: boolean;
  matched?: boolean;
  error?: string;
};
const blank = { text: "", count: 0, ms: 0, done: false };
export default function Manti() {
  const { tryDemo } = useDiscovery();
  const worker = useRef<Worker | null>(null);
  const [prompt, setPrompt] = useState("");
  const [result, setResult] = useState<Output>(blank);
  const [running, setRunning] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => () => worker.current?.terminate(), []);
  function stop() {
    if (worker.current) {
      worker.current.onmessage = null;
      worker.current.onerror = null;
      worker.current.terminate();
    }
    worker.current = null;
    setRunning(false);
  }
  function run() {
    if (running) {
      stop();
      return;
    }
    setResult(blank);
    setRunning(true);
    function failed(message: string) {
      stop();
      setResult({ ...blank, error: message });
    }
    try {
      const task = (worker.current ??= new Worker(
        new URL("./manti.worker.ts", import.meta.url),
        { type: "module" },
      ));
      task.onmessage = ({ data }: MessageEvent<Output>) => {
        if (data.error) {
          failed(data.error);
          return;
        }
        setLoaded(true);
        setResult(data);
        if (data.count === 1) tryDemo("manti");
        if (data.done) setRunning(false);
      };
      task.onerror = () =>
        failed("The worker couldn’t start. Try reloading this page.");
      task.postMessage({
        prompt: prompt.trim(),
        instant: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      });
    } catch {
      failed("This browser couldn’t start a local worker.");
    }
  }
  function change(text: string) {
    setPrompt(text);
    setResult(blank);
  }
  const { matched } = result;
  return (
    <div className="toy manti-demo">
      <div className="toy-label">
        <Cpu size={16} /> Mantı / C → WebAssembly
      </div>
      <div className="handheld">
        <button
          className="dpad"
          title="Next story prompt"
          aria-label="Next story prompt"
          disabled={running}
          onClick={() =>
            change(prompts[(prompts.indexOf(prompt) + 1) % prompts.length])
          }
        >
          <span />
        </button>
        <div className="lcd">
          <div className="lcd-top">
            <b>STORIES 260K</b>
            <span>{running ? "RUN" : result.done ? "END" : "FP32"}</span>
          </div>
          <div className="story" aria-busy={running}>
            {result.error ? (
              <span role="alert">{result.error}</span>
            ) : (
              result.text ||
              (running ? (
                "Starting decoder…"
              ) : (
                <>
                  <strong>{prompt.trim() || "Once upon a time…"}</strong>
                  <br />
                  Start a story on this device.
                </>
              ))
            )}
            {running && <i />}
          </div>
          <div className="lcd-bottom">
            {running && !result.count
              ? "Loading…"
              : result.count
                ? `${result.count} tokens · ${result.ms} ms compute`
                : "512 word pieces"}
            {matched && (
              <span title="The opening four tokens match the physical PSP test.">
                PSP ✓ 4/4
              </span>
            )}
          </div>
        </div>
        <button
          className="run-key"
          aria-label={running ? "Stop decoder" : "Start decoder"}
          title={running ? "Stop" : "Start"}
          onClick={run}
        >
          {running ? (
            <Square fill="currentColor" size={16} />
          ) : (
            <Play fill="currentColor" size={18} />
          )}
        </button>
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          run();
        }}
      >
        <label htmlFor="story-prompt">
          Opening words <small>· optional</small>
        </label>
        <div className="input-row">
          <input
            id="story-prompt"
            disabled={running}
            maxLength={55}
            autoComplete="off"
            placeholder="Let the model start"
            value={prompt}
            onChange={(e) => change(e.target.value)}
          />
          <button className="toy-action">
            {running ? "Stop" : "Generate"}{" "}
            {!running && <ArrowRight size={16} />}
          </button>
        </div>
      </form>
      <div className="prompt-picks">
        {prompts.map((p) => (
          <button
            key={p}
            disabled={running}
            aria-pressed={prompt === p}
            onClick={() => change(p)}
          >
            {p || "PSP test"}
          </button>
        ))}
      </div>
      <span className="sr-only" role="status">
        {result.done ? result.text : running ? "Generating story" : ""}
      </span>
      <p className="fine-print">
        {matched
          ? "The first four generated tokens match the physical PSP test. "
          : ""}
        {loaded ? "Running locally. " : "First run downloads 1.05 MB. "}Mert’s C
        runtime uses{" "}
        <a
          href="https://huggingface.co/karpathy/tinyllamas"
          target="_blank"
          rel="noreferrer"
        >
          Karpathy’s TinyLlamas
        </a>{" "}
        <a href="/tinyllamas-license.txt" target="_blank" rel="noreferrer">
          (MIT)
        </a>
        . Up to 40 tokens, timed on your device. Your text stays here.
      </p>
    </div>
  );
}
