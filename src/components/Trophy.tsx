import { useEffect, useRef } from "react";
import { badgeIds, badges, useDiscovery } from "../lib/discovery";

function Cup() {
  return (
    <svg
      viewBox="0 0 20 20"
      width="22"
      height="22"
      fill="currentColor"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      <path
        fill="#c66827"
        d="M3 2h14v6h-2v2h-2v2h-2v3h3v2h2v2H4v-2h2v-2h3v-3H7v-2H5V8H3z"
      />
      <path
        fillRule="evenodd"
        d="M3 1h14v2h3v5h-2v2h-4V8h3V7h1V5h-2v1h-1v3h-2v2h-2v2H9v-2H7V9H5V6H4V5H2v2h1v1h3v2H2V8H0V3h3zM6 15h8v2H6z"
      />
      <path fill="#ffefb0" d="M5 2h8v1H7v4H6V5H5z" />
    </svg>
  );
}
export function Trophy({ onOpen }: { onOpen: () => void }) {
  const { earned, open } = useDiscovery();
  return (
    <button
      className="cup"
      title="Achievements"
      aria-label={`Achievements, ${earned.length} of ${badgeIds.length} unlocked`}
      aria-haspopup="dialog"
      onClick={() => {
        onOpen();
        open("awards");
      }}
    >
      <Cup />
      {earned.length > 0 && <span>{earned.length}</span>}
    </button>
  );
}
export function Unlock() {
  const { notice, complete, earned, screen } = useDiscovery();
  const toast = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = toast.current;
    if (!node || !notice) return;
    node.showPopover?.();
    return () => node.hidePopover?.();
  }, [notice, screen]);
  if (!notice) return null;
  return (
    <div
      key={notice}
      popover="manual"
      className="unlocked"
      ref={toast}
      role="status"
    >
      <Cup />
      <div>
        <small>
          {complete && notice === earned.at(-1)
            ? "100% · Ending unlocked"
            : "Achievement unlocked"}
        </small>
        <strong>{badges[notice]}</strong>
      </div>
    </div>
  );
}
