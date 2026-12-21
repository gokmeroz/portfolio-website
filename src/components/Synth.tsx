import { useDiscovery, melody } from "../lib/discovery";
import { useEffect, useState, type CSSProperties } from "react";
import { X } from "lucide-react";
import { useKeys, type Music } from "../lib/useMusic";
import Modal from "./Modal";
import Sound from "./Sound";

const keys = "ASDFGHJK".split("");
const colors = [
  "#ff7982",
  "#ffae56",
  "#ffdc72",
  "#72feb2",
  "#72f9ff",
  "#74b7ff",
  "#be90ff",
  "#ff98d9",
];
const heights = [38, 23, 44, 32, 54, 28, 41, 24];

function firework(x: number, y: number, color: string) {
  return { left: x + "%", bottom: y + "%", color };
}

export default function Synth({
  onClose,
  music,
}: {
  onClose: () => void;
  music: Music;
}) {
  const note = useKeys();
  const { earned, earn } = useDiscovery();
  const [phrase, setPhrase] = useState("");
  let matched = melody.length;
  while (matched > 0 && !phrase.endsWith(melody.slice(0, matched))) matched--;
  const mastered = earned.includes("music");
  const [hits, setHits] = useState(() => keys.map(() => 0));

  function strike(index: number) {
    note(index);
    const next = (phrase + keys[index]).slice(-melody.length);
    setPhrase(next);
    if (next === melody) earn("music");
    setHits((prev) =>
      prev.map((count, i) => (i === index ? count + 1 : count)),
    );
  }

  useEffect(() => {
    function keydown(event: KeyboardEvent) {
      if (event.repeat || event.metaKey || event.altKey || event.ctrlKey)
        return;
      const index = keys.indexOf(event.key.toUpperCase());
      if (index !== -1) strike(index);
    }
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  });

  return (
    <Modal className="synth" label="Skyline synth" onClose={onClose}>
      <div className="stage">
        <div className="synth-bar">
          <Sound {...music} />
          <button onClick={onClose} aria-label="Close synth">
            <X />
          </button>
        </div>
        <div className="instrument">
          <h2>Skyline synth</h2>
          <p>
            Tap the keys or use your keyboard. Turn sound on for a backing
            track.
          </p>
          <p className="melody">
            {mastered ? "♫ Maestro" : "Hidden melody"}
            <span aria-label={melody.split("").join(" ")}>
              {melody.split("").map((key, i) => (
                <b key={i} className={mastered || i < matched ? "played" : ""}>
                  {key}
                </b>
              ))}
            </span>
          </p>
        </div>
        <div className="bursts" aria-hidden="true">
          {hits.map(
            (count, i) =>
              count > 0 && (
                <div
                  key={i + "-" + count}
                  style={firework(8 + 12 * i, heights[i], colors[i])}
                >
                  {Array.from({ length: 24 }, (_, j) => {
                    const angle = (j * Math.PI) / 12;
                    const radius = j % 2 === 0 ? 1 : 0.55;
                    return (
                      <i
                        key={j}
                        style={
                          {
                            "--x": Math.cos(angle) * radius,
                            "--y": Math.sin(angle) * radius,
                          } as CSSProperties
                        }
                      />
                    );
                  })}
                </div>
              ),
          )}
        </div>
        <div className="pads" role="group" aria-label="Synth keys">
          {keys.map((key, i) => (
            <button
              key={key}
              aria-keyshortcuts={key}
              style={{ color: colors[i] }}
              onPointerDown={(e) => {
                if (e.button === 0) strike(i);
              }}
              onClick={(e) => {
                if (e.detail === 0) strike(i);
              }}
            >
              {key}
              {hits[i] > 0 && <i key={hits[i]} />}
            </button>
          ))}
        </div>
      </div>
    </Modal>
  );
}
