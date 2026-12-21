import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { Project } from "../data/projects";

export const projectNames = {
  manti: "Mantı",
  nummoria: "Nummoria",
  reprobot: "ReproBot",
  comartist: "ComArtist",
  jobpilot: "JobPilot",
  "hft-btc": "High-frequency trading",
  eyehub: "Eyehub",
} satisfies Record<Project["id"], string>;
export function isProject(id: string): id is Project["id"] {
  return Object.hasOwn(projectNames, id);
}
export const demoIds = [
  "manti",
  "nummoria",
  "reprobot",
  "comartist",
] as const satisfies readonly Project["id"][];
export type Demo = (typeof demoIds)[number];
export function isDemo(id: string): id is Demo {
  return demoIds.some((demo) => demo === id);
}

export const badges = {
  heart: "Friendly Neighbor",
  night: "Night Owl",
  servers: "Mad Scientist",
  music: "Maestro",
  pilot: "Test Pilot",
  hq: "Archaeologist",
} as const;
export type Badge = keyof typeof badges;
export const badgeIds = Object.keys(badges) as Badge[];
export const melody = "ADGHGDA";
export const code = ["↑", "↑", "↓", "↓", "←", "→", "←", "→", "B", "A"];
type Screen =
  | Project["id"]
  | "guide"
  | "synth"
  | "terminal"
  | "awards"
  | "hq"
  | "ending"
  | "gate"
  | "sandbox"
  | "logs"
  | "panorama";
type Progress = { earned: Badge[]; seen: Project["id"][]; played: Demo[] };
const key = "gokmeroz.discovery.v1";
function restore(): Progress {
  const empty = { earned: [], seen: [], played: [] };
  if (typeof window === "undefined") return empty;
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? "null");
    if (!data) return empty;
    return {
      earned: badgeIds.filter(
        (b) => Array.isArray(data.earned) && data.earned.includes(b),
      ),
      seen: Array.isArray(data.seen)
        ? [...new Set<string>(data.seen)].filter(isProject)
        : [],
      played: demoIds.filter(
        (id) => Array.isArray(data.played) && data.played.includes(id),
      ),
    };
  } catch {
    return empty;
  }
}

export function useDiscoveryState() {
  const [progress, setProgress] = useState(restore);
  const [screens, setScreens] = useState<Screen[]>([]);
  const [guideLoaded, setGuideLoaded] = useState(false);

  const { earned, seen, played } = progress;
  const screen = screens.at(-1);
  const complete = earned.length === badgeIds.length;
  const earn = useCallback((badge: Badge) => {
    setProgress((p) =>
      p.earned.includes(badge) ? p : { ...p, earned: [...p.earned, badge] },
    );
  }, []);
  const tryDemo = useCallback((id: Demo) => {
    setProgress((p) =>
      p.played.includes(id) ? p : { ...p, played: [...p.played, id] },
    );
  }, []);
  useEffect(() => {
    if (played.length === demoIds.length) earn("pilot");
  }, [played, earn]);
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(progress));
    } catch {
      /* Session only in private browsers. */
    }
  }, [progress]);

  const open = useCallback(
    (id: Screen) => {
      if (id === "guide") setGuideLoaded(true);
      if (id === "hq") earn("hq");
      if (isProject(id))
        setProgress((p) => ({
          ...p,
          seen: [id, ...p.seen.filter((item) => item !== id)],
        }));
      // Closing an experiment from the room or the guide returns to its launcher.
      setScreens((prev) => {
        const path: Screen[] = prev.filter((page) => page !== "gate");
        const existing = path.indexOf(id);
        return existing < 0 ? [...path, id] : path.slice(0, existing + 1);
      });
    },
    [earn],
  );
  const close = useCallback(() => setScreens((p) => p.slice(0, -1)), []);
  const leave = useCallback(() => setScreens([]), []);
  // Badges are append-only. Start the toast queue after restored entries.
  const [announced, setAnnounced] = useState(earned.length);
  const notice = earned[announced];
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setAnnounced((n) => n + 1), 2800);
    return () => window.clearTimeout(timer);
  }, [notice]);
  return {
    screen,
    open,
    close,
    leave,
    guideLoaded,
    earned,
    seen,
    played,
    complete,
    earn,
    tryDemo,
    notice,
  };
}
export const Discovery = createContext<ReturnType<
  typeof useDiscoveryState
> | null>(null);
export function useDiscovery() {
  const state = useContext(Discovery);
  if (!state) throw Error("Missing portfolio context");
  return state;
}
