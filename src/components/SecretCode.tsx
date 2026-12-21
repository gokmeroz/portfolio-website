import { useCallback, useEffect, useRef, useState } from "react";
import { useDiscovery } from "../lib/discovery";
import { advanceCode, codeKey, isEntranceCode, sequence } from "../lib/konami";

const pad = {
  "↑": "Up",
  "←": "Left",
  "↓": "Down",
  "→": "Right",
  B: "B",
  A: "A",
};

function isEditing(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      target.closest('input, textarea, select, [role="textbox"]') !== null)
  );
}

export default function SecretCode({ keypad = false }: { keypad?: boolean }) {
  const { open, screen } = useDiscovery();
  // Keyboard and touch can deliver multiple presses before the next render.
  const prefix = useRef("");
  const [position, setPosition] = useState(0);
  const [wrong, setWrong] = useState(false);

  const enter = useCallback(
    (key: string) => {
      const next = advanceCode(prefix.current, key);
      if (next === sequence) {
        prefix.current = "";
        open("hq");
        return;
      }
      if (keypad) setWrong(next.length <= prefix.current.length);
      prefix.current = next;
      setPosition(next.length);
    },
    [open, keypad],
  );

  useEffect(() => {
    function available(event: Event) {
      if (
        event.defaultPrevented ||
        isEditing(event.target) ||
        isEditing(document.activeElement)
      )
        return false;
      // The interview and certificates have their own dialogs outside discovery.
      return (
        screen === "awards" || keypad || !document.querySelector("dialog[open]")
      );
    }
    function down(event: KeyboardEvent) {
      if (
        !available(event) ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.isComposing ||
        event.repeat
      )
        return;
      const key = codeKey(event);
      const started = prefix.current.length >= 2;
      if (!key) {
        if (event.key === "Shift" || event.key === "CapsLock") return;
        if (
          event.key === " " &&
          prefix.current &&
          event.target === document.body
        ) {
          event.preventDefault();
          return;
        }
        if (!keypad && prefix.current) {
          prefix.current = "";
          setPosition(0);
        }
        return;
      }
      // Keep single arrow presses and ordinary keyboard scrolling intact.
      if (keypad || (started && key === sequence[prefix.current.length]))
        event.preventDefault();
      enter(key);
    }
    function paste(event: ClipboardEvent) {
      if (
        !available(event) ||
        !isEntranceCode(event.clipboardData?.getData("text/plain") ?? "")
      )
        return;
      event.preventDefault();
      open("hq");
    }
    window.addEventListener("keydown", down, true);
    window.addEventListener("paste", paste);
    return () => {
      window.removeEventListener("keydown", down, true);
      window.removeEventListener("paste", paste);
    };
  }, [enter, open, keypad, screen]);

  useEffect(() => {
    if (keypad || !position) return;
    const timer = window.setTimeout(() => {
      prefix.current = "";
      setPosition(0);
    }, 12000);
    return () => window.clearTimeout(timer);
  }, [keypad, position]);

  if (!keypad && position < 2) return null;
  const hint = (
    <span className="code-hint" aria-hidden="true">
      {Array.from(sequence, (key, i) => (
        <span
          key={i}
          className={
            i < position ? "entered" : i === position ? "next-key" : ""
          }
        >
          {key}
        </span>
      ))}
    </span>
  );
  if (!keypad)
    return (
      <div className="code-progress" role="status">
        <small>
          Secret entrance · {position}/{sequence.length}
        </small>
        {hint}
        <span className="sr-only">
          Next key {pad[sequence[position] as keyof typeof pad]}
        </span>
      </div>
    );
  return (
    <>
      {hint}
      <span className="sr-only">
        Up, up, down, down, left, right, left, right, B, A
      </span>
      <div className="gate-keys">
        {Object.entries(pad).map(([key, name]) => (
          <button key={key} aria-label={name} onClick={() => enter(key)}>
            {key}
          </button>
        ))}
      </div>
      <p role="status">
        {wrong
          ? `Try again. Next key is ${sequence[position]}.`
          : position
            ? `${position} of ${sequence.length} · Keep going`
            : "Use the arrow keys, tap the buttons or paste the code."}
      </p>
    </>
  );
}
