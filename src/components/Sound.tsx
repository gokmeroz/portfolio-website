import type { Music } from "../lib/useMusic";

export default function Sound({ on, toggle }: Music) {
  return (
    <button
      className="sound"
      type="button"
      title="Background music"
      aria-pressed={on}
      onClick={toggle}
    >
      <span className="wave" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <i />
      </span>
      Sound {on ? "on" : "off"}
    </button>
  );
}
