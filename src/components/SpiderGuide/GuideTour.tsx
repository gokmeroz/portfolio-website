import { ArrowRight, Check, Mail, Map, Timer, Trophy } from "lucide-react";
import {
  projectNames,
  isDemo,
  isProject,
  useDiscovery,
  type Demo,
} from "../../lib/discovery";
import type { GuideVisitorPersona } from "../../data/spiderGuide";
import type { GuideIntent } from "../../lib/spiderGuide/types";
import { RESUME_URL } from "../../data/profile";
import "./tour.css";

const routes: Record<GuideVisitorPersona, Demo[]> = {
  recruiter: ["nummoria", "manti", "reprobot", "comartist"],
  engineer: ["manti", "reprobot", "nummoria", "comartist"],
  "ai-ml": ["reprobot", "manti", "comartist", "nummoria"],
  founder: ["nummoria", "comartist", "reprobot", "manti"],
  explorer: ["comartist", "manti", "reprobot", "nummoria"],
};
const tips: Record<Demo, string> = {
  manti:
    "Leave the prompt blank and press Generate. See if your browser matches a real PSP.",
  reprobot:
    "Replicate the experiment, flip one training label and run it again. Watch the Critic change its mind.",
  nummoria:
    "Spend $25, undo it, then invest $25. Same cash balance. Different story.",
  comartist:
    "Try the deadpan script. Give Pip a better punchline and fix the panel order.",
};

export function TourWelcome({
  select,
  persona,
}: {
  select: (id: string) => void;
  persona: GuideVisitorPersona;
}) {
  const { seen, played, earned, complete } = useDiscovery();
  const last = seen[0];
  let line = "I’ve got the best view of Mert’s work. Want the short version?";
  if (last)
    line = `You’ve seen ${projectNames[last]}. I’ve got ${routes[persona].find((id) => !seen.includes(id)) ? "another stop for you." : "a few rooftop secrets, too."}`;
  if (played.length === 4)
    line = "Four demos down. Still curious? There’s more to this skyline.";
  if (earned.includes("servers"))
    line =
      "All five services down. Remind me to keep you away from production.";
  if (earned.includes("music"))
    line = "Hey, Maestro. I could hear that tune all the way up here.";
  if (earned.includes("hq"))
    line =
      "So you found my shortcut under the city. Did you check the pinboard?";
  if (complete)
    line =
      "You earned every trophy. There’s a seat for you on the first ferry.";
  return (
    <div className="tour-intro">
      <p>{line}</p>
      <button className="pitch-link" onClick={() => select("pitch-30")}>
        <Timer /> Convince me to hire Mert in 30 seconds <ArrowRight />
      </button>
      <div className="tour-actions">
        <button className="tour-link" onClick={() => select("roof-tour")}>
          <Map /> {last ? "Continue my tour" : "Take me on a tour"}
        </button>
        {last && (
          <button
            className="tour-link"
            onClick={() =>
              select(last === "hft-btc" ? "hft-overview" : last + "-overview")
            }
          >
            About {projectNames[last]} <ArrowRight />
          </button>
        )}
      </div>
    </div>
  );
}

function Tour({ persona }: { persona: GuideVisitorPersona }) {
  const { seen, played, open, earned, complete } = useDiscovery();
  const route = routes[persona];
  const next =
    route.find((id) => !seen.includes(id)) ??
    route.find((id) => !played.includes(id));
  const last = seen[0];
  return (
    <div className="tour">
      {next ? (
        <p>
          {last && last !== next ? `Back from ${projectNames[last]}? ` : ""}Next
          stop, <b>{projectNames[next]}</b>. {tips[next]}
        </p>
      ) : (
        <p>
          You’ve tried every project on the tour.{" "}
          {complete
            ? "The ferry’s waiting."
            : earned.includes("hq")
              ? "The pinboard downstairs has a note on each build."
              : "A couple of floors below us, there’s a room hidden behind a cheat code."}
        </p>
      )}
      <div className="guide-trips">
        {route.map((id) => (
          <button
            key={id}
            className={id === next ? "next" : ""}
            onClick={() => open(id)}
          >
            {played.includes(id) && <Check aria-label="Tried" size={14} />}
            {projectNames[id]}
            {id === next && <ArrowRight size={14} />}
          </button>
        ))}
      </div>
      <div className="guide-trips">
        {earned.includes("hq") && (
          <button onClick={() => open("hq")}>Back to HQ</button>
        )}
        <button onClick={() => open(complete ? "ending" : "awards")}>
          <Trophy size={14} />
          {complete ? "See the ending" : "Hunt for secrets"}
        </button>
      </div>
    </div>
  );
}

export function GuideAnswer({
  intent,
  persona,
}: {
  intent: GuideIntent;
  persona: GuideVisitorPersona;
}) {
  const { open, earned } = useDiscovery();
  if (intent.id === "roof-tour") return <Tour persona={persona} />;
  const project =
    intent.topic && isProject(intent.topic) ? intent.topic : undefined;
  const pitch = intent.id === "pitch-30";
  const secret = intent.id === "rooftop-secrets";
  const hq = earned.includes("hq");
  return (
    <>
      <p className="mt-2">
        {secret && hq
          ? "You cracked the code. Here’s the bit most people miss. The view through the HQ window doubles as a musical instrument."
          : intent.answer}
      </p>
      {pitch && (
        <div className="guide-trips">
          <button className="next" onClick={() => open("manti")}>
            Run Mantı <ArrowRight size={14} />
          </button>
          <button onClick={() => open("nummoria")}>Try Nummoria</button>
          <a href={RESUME_URL} target="_blank" rel="noreferrer">
            Résumé
          </a>
          <a href="mailto:goekmeroz@gmail.com">
            <Mail size={15} /> Email Mert
          </a>
        </div>
      )}
      {project && (
        <div className="guide-trips">
          <button className="next" onClick={() => open(project)}>
            {isDemo(project) ? "Try" : "Open"} {projectNames[project]}{" "}
            <ArrowRight size={14} />
          </button>
        </div>
      )}
      {secret && (
        <div className="guide-trips">
          <button onClick={() => open("awards")}>Achievements</button>
          <button onClick={() => open(hq ? "hq" : "gate")}>
            {hq ? "Underground HQ" : "Find the door"}
          </button>
        </div>
      )}
    </>
  );
}
