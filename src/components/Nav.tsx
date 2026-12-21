import { Trophy } from "./Trophy";
import type { Music } from "../lib/useMusic";
import { useEffect, useRef, useState } from "react";
import { Menu, MessageCircleMore, X } from "lucide-react";
import spider from "../assets/icons/spider.svg";
import Sound from "./Sound";

const links = [
  ["home", "Home"],
  ["projects", "Projects"],
  ["about", "About"],
  ["lab", "Lab"],
  ["articles", "Writing"],
  ["contact", "Contact"],
];

export default function Nav({ music, ask }: { music: Music; ask: () => void }) {
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState("home");
  const [solid, setSolid] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const sections = links.map(([id]) => document.getElementById(id)!);
    function update() {
      const atBottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 2;
      const current = sections.filter(
        (el) => el.getBoundingClientRect().top <= window.innerHeight * 0.32,
      );
      setActive(atBottom ? "contact" : (current.at(-1)?.id ?? "home"));
      setSolid(window.scrollY > 28);
    }
    function revealAnchor(event?: HashChangeEvent) {
      const id = window.location.hash.slice(1);
      const target = document.getElementById(id);
      if (!target) return;
      const details = target.closest("details");
      if (details) details.open = true;
      // React replaces the prerendered markup, including any expanded details.
      if (details || !event) target.scrollIntoView({ behavior: "instant" });
    }
    if (window.location.hash) revealAnchor();
    window.addEventListener("hashchange", revealAnchor);
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("hashchange", revealAnchor);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  useEffect(() => {
    if (!menu) return;
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMenu(false);
        toggle.current?.focus();
      }
    }
    const close = () => setMenu(false);
    window.addEventListener("keydown", escape);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("keydown", escape);
      window.removeEventListener("resize", close);
    };
  }, [menu]);

  return (
    <header
      className={`mast ${solid ? "solid" : ""} ${menu ? "open" : ""}`}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setMenu(false);
      }}
    >
      <div className="frame nav-row">
        <a className="brand" href="#home" onClick={() => setMenu(false)}>
          <img src={spider} width="42" height="34" alt="" />
          gokmeroz
        </a>
        <div className="controls">
          {active !== "home" && (
            <button
              className="guide-shortcut"
              aria-label="Ask Spidey-Guide"
              title="Ask Spidey-Guide"
              aria-haspopup="dialog"
              onClick={() => {
                setMenu(false);
                ask();
              }}
            >
              <MessageCircleMore size={19} />
              <span>Spidey-Guide</span>
            </button>
          )}
          <Trophy onOpen={() => setMenu(false)} />
          <Sound {...music} />
          <button
            className="hamburger"
            ref={toggle}
            aria-expanded={menu}
            aria-controls="navigation"
            aria-label={menu ? "Close menu" : "Open menu"}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
        <nav id="navigation" aria-label="Main">
          {links.map(([id, title]) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={active === id ? "location" : undefined}
              onClick={() => setMenu(false)}
            >
              {title}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
