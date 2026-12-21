import { useEffect, useRef, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Modal from "../Modal";
import { scenes, type Scene } from "./istanbul";
import { useDiscovery } from "../../lib/discovery";

export default function Panorama({
  children,
  preview,
  setPreview,
}: {
  children: ReactNode;
  preview: Scene;
  setPreview: (next: Scene) => void;
}) {
  const { close } = useDiscovery();
  const viewport = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const frame = viewport.current!;
    // Start at Galata. On a narrow screen the waterfront can be panned by touch.
    const resize = new ResizeObserver(() => {
      frame.scrollLeft = frame.scrollWidth * 0.735 - frame.clientWidth / 2;
    });
    resize.observe(frame);
    return () => resize.disconnect();
  }, []);
  function change(direction: number) {
    setPreview(
      scenes[
        (scenes.indexOf(preview) + direction + scenes.length) % scenes.length
      ],
    );
  }
  return (
    <Modal label="Istanbul panorama" className="panorama" onClose={close}>
      <div
        onKeyDown={(event) => {
          if (
            event.metaKey ||
            event.altKey ||
            event.ctrlKey ||
            event.target === viewport.current
          )
            return;
          if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
            event.preventDefault();
            change(event.key === "ArrowRight" ? 1 : -1);
          }
        }}
      >
        <button
          className="exit-panorama"
          aria-label="Close panorama"
          onClick={close}
        >
          <X />
        </button>
        <div
          className="panorama-window"
          tabIndex={0}
          aria-label="Istanbul skyline"
          role="region"
          ref={viewport}
        >
          <div className="panorama-art">{children}</div>
        </div>
        <div className="panorama-dial">
          <button onClick={() => change(-1)} aria-label="Previous scene">
            <ChevronLeft />
          </button>
          <span aria-live="polite">
            <small>Istanbul</small>
            {preview}
          </span>
          <button onClick={() => change(1)} aria-label="Next scene">
            <ChevronRight />
          </button>
        </div>
      </div>
    </Modal>
  );
}
