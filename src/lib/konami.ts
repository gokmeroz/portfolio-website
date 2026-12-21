export const sequence = "↑↑↓↓←→←→BA";

export function isEntranceCode(text: string) {
  return text.replace(/[\s"'`“”‘’]|\uFE0F/gu, "").toUpperCase() === sequence;
}

const arrows: Record<string, string> = {
  ArrowUp: "↑",
  ArrowDown: "↓",
  ArrowLeft: "←",
  ArrowRight: "→",
};

export function codeKey(event: KeyboardEvent) {
  const key = event.key.toUpperCase();
  if (key === "A" || key === "B") return key;
  if (event.code === "KeyA" || event.code === "KeyB")
    return event.code.slice(-1);
  return arrows[event.key] ?? arrows[event.code];
}

// Keep a valid new start when restarting midway or tapping ↑ an extra time.
export function advanceCode(prefix: string, key: string) {
  let next = prefix + key;
  while (!sequence.startsWith(next)) next = next.slice(1);
  return next;
}
