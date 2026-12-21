import { lazy, Suspense, useState } from "react";
import { ArrowUpRight, X, Play, Github } from "lucide-react";
import Modal from "../components/Modal";
import Section from "../components/Section";
import SectionHeader from "../components/SectionHeader";
import PipelineMachine from "../components/pixelScenes/PipelineMachine";
import { projects, type Project } from "../data/projects";
import { isDemo, projectNames, useDiscovery } from "../lib/discovery";
import "../demos.css";

const experiences = {
  manti: lazy(() => import("../components/demos/Manti")),
  nummoria: lazy(() => import("../components/demos/Nummoria")),
  reprobot: lazy(() => import("../components/demos/ReproBot")),
  comartist: lazy(() => import("../components/demos/ComArtist")),
};

function ActionLink({
  href,
  children,
  variant = "default",
  kind,
}: {
  href: string;
  children: React.ReactNode;
  variant?: "default" | "primary";
  kind?: "code" | "live";
}) {
  const isExternal = href.startsWith("http");

  return (
    <a
      href={href}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noreferrer noopener" : undefined}
      className={`pixel-btn min-w-28 ${variant === "primary" ? "primary" : ""}`}
    >
      {kind === "code" && (
        <Github size={12} strokeWidth={2.25} className="mr-2" />
      )}
      {kind === "live" && (
        <span className="pixel-live-dot" aria-hidden="true" />
      )}
      {children}
    </a>
  );
}

type ExplainMode = "normal" | "technical" | "impact";

const EXPLAIN_MODES: { key: ExplainMode; label: string }[] = [
  { key: "normal", label: "Overview" },
  { key: "technical", label: "Engineering" },
  { key: "impact", label: "Impact" },
];

function ExplainToggle({
  explain,
  panelId,
  highlights,
  inProgress,
}: {
  explain: Project["explain"];
  panelId: string;
  highlights: string[];
  inProgress?: boolean;
}) {
  const [mode, setMode] = useState<ExplainMode>("normal");

  return (
    <div className="border rounded-lg border-[var(--color-border)] bg-[var(--color-bg-base)] p-4">
      <div
        role="group"
        aria-label="Explanation depth"
        className="flex flex-wrap gap-2"
      >
        {EXPLAIN_MODES.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            aria-pressed={mode === key}
            aria-controls={panelId}
            onClick={() => setMode(key)}
            className={`pixel-chip cursor-pointer ${mode === key ? "is-active" : ""}`}
          >
            {key === "impact" && inProgress ? "Status" : label}
          </button>
        ))}
      </div>

      <div id={panelId} aria-live="polite" className="mt-4">
        {mode === "impact" ? (
          <ul className="pixel-list text-base leading-7 text-[var(--color-text-base)]">
            {explain.impact.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        ) : (
          <p className="text-base leading-7 text-[var(--color-text-base)]">
            {mode === "normal" ? explain.normal : explain.technical}
          </p>
        )}
        {mode !== "impact" && (
          <ul className="pixel-list mt-4">
            {highlights.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// Dark "screen" strip across the top of a card. Shows the poster with a large
// play button; the video itself is only mounted (and fetched) once played.
function ProjectTrailer({
  trailer,
  title,
}: {
  trailer: NonNullable<Project["trailer"]>;
  title: string;
}) {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="border-b border-[var(--color-border)] bg-[var(--color-ink)] p-4 sm:p-6">
      <div className="relative mx-auto aspect-video max-w-4xl">
        {playing ? (
          <video
            className="block h-full w-full"
            src={trailer.src}
            poster={trailer.poster}
            aria-label={trailer.label}
            controls
            autoPlay
            autoFocus
            playsInline
          />
        ) : (
          <button
            type="button"
            className="group block h-full w-full cursor-pointer"
            aria-label={`Play the trailer for ${title} (${trailer.duration}, with sound)`}
            onClick={() => setPlaying(true)}
          >
            <img
              src={trailer.poster}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover"
            />
            <span className="caption-box absolute left-3 top-3">
              Trailer / {trailer.duration}
            </span>
            <span className="absolute inset-0 flex items-end justify-center pb-6 sm:pb-10">
              <span className="btn-accent group-hover:-translate-x-0.5 group-hover:-translate-y-0.5">
                <Play
                  size={14}
                  fill="currentColor"
                  className="mr-3 shrink-0"
                  aria-hidden="true"
                />
                Play trailer
              </span>
            </span>
          </button>
        )}
      </div>
    </div>
  );
}

const summaries = {
  manti: "Generating stories offline on a PSP with 64 MiB of RAM.",
  comartist: "A team of AI agents that turns a story idea into a comic.",
  reprobot: "Reproducing machine learning experiments from research papers.",
  nummoria:
    "My solo-built personal finance app for income, expenses, and investments.",
  jobpilot: "A job application pipeline with human review.",
  "hft-btc": "A real-time crypto trading simulator.",
  eyehub: "Backend infrastructure for dyslexia research.",
};

function ProjectDetails({
  project,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) {
  const { id, title, links, trailer, highlights, techs } = project;
  const [demo, setDemo] = useState(false);
  const Experience = isDemo(id) ? experiences[id] : null;
  const [panel, setPanel] = useState(Experience ? "Demo" : "About");
  return (
    <Modal
      label={title}
      className={Experience ? "with-demo" : ""}
      onClose={onClose}
    >
      <article className="project-detail">
        <div className="dialog-bar">
          <h2>{Experience ? projectNames[id] : title}</h2>
          <button onClick={onClose} aria-label="Close project">
            <X />
          </button>
        </div>
        <div className="detail-content">
          {Experience && (
            <div
              className="project-modes"
              role="group"
              aria-label="Project view"
            >
              {["Demo", "About", ...(trailer ? ["Trailer"] : [])].map(
                (name) => (
                  <button
                    key={name}
                    aria-pressed={panel === name}
                    onClick={() => setPanel(name)}
                  >
                    {name}
                    {name === "Trailer" && <span> · {trailer?.duration}</span>}
                  </button>
                ),
              )}
            </div>
          )}
          {Experience && (
            <div hidden={panel !== "Demo"}>
              <Suspense fallback={<p role="status">Opening demo…</p>}>
                <Experience />
              </Suspense>
            </div>
          )}
          {panel === "Trailer" && trailer && (
            <ProjectTrailer trailer={trailer} title={title} />
          )}
          <div className="flex flex-wrap gap-3">
            {links.code && (
              <ActionLink href={links.code} kind="code">
                Source code
              </ActionLink>
            )}
            {links.live && links.live !== "#" && (
              <ActionLink href={links.live} variant="primary" kind="live">
                Live site
              </ActionLink>
            )}
            {links.what && (
              <ActionLink href={links.what}>Project page</ActionLink>
            )}
            {id === "jobpilot" && (
              <button
                className="pixel-btn primary"
                aria-expanded={demo}
                onClick={() => setDemo(!demo)}
              >
                {demo ? "Hide pipeline" : "Run the pipeline"}
              </button>
            )}
          </div>
          {demo && <PipelineMachine />}
          {panel === "About" && (
            <>
              <ExplainToggle
                highlights={highlights}
                explain={project.explain}
                panelId={`explain-${id}`}
                inProgress={project.inProgress}
              />
              <div className="flex flex-wrap gap-2">
                {techs.map((item) => (
                  <span key={item} className="pixel-chip">
                    {item}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>
      </article>
    </Modal>
  );
}

export default function Works() {
  const { screen, open, close, played } = useDiscovery();
  const selected = projects.find((p) => p.id === screen);
  return (
    <Section id="projects">
      <SectionHeader eyebrow="01 / Portfolio" title="Selected projects" />
      <div className="projects">
        {projects.map((project) => {
          const name = projectNames[project.id];
          const summary = summaries[project.id];
          const featured = isDemo(project.id);
          return (
            <article
              key={project.id}
              id={`project-${project.id}`}
              className={featured ? "featured" : "compact"}
            >
              <button onClick={() => open(project.id)} aria-haspopup="dialog">
                {featured && (
                  <span className={`art ${project.id}`}>
                    <span className="demo-stamp">
                      <Play size={12} fill="currentColor" aria-hidden="true" />
                      {isDemo(project.id) && played.includes(project.id)
                        ? "Replay demo"
                        : "Try demo"}
                    </span>
                  </span>
                )}
                <span className="project-caption">
                  <span className="project-name">{name}</span>
                  <span className="blurb">{summary}</span>
                  <ArrowUpRight aria-hidden="true" />
                </span>
              </button>
              <noscript>
                <details>
                  <summary>Project details</summary>
                  <p>{project.description}</p>
                  <p>{project.techs.join(" · ")}</p>
                  {project.links.code && (
                    <ActionLink href={project.links.code}>
                      Source code
                    </ActionLink>
                  )}
                  {project.links.live && (
                    <ActionLink href={project.links.live}>Live site</ActionLink>
                  )}
                  {project.links.what && (
                    <ActionLink href={project.links.what}>
                      Project page
                    </ActionLink>
                  )}
                </details>
              </noscript>
            </article>
          );
        })}
      </div>
      {selected && (
        <ProjectDetails key={selected.id} project={selected} onClose={close} />
      )}
    </Section>
  );
}
