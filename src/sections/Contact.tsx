import { useState, useEffect } from "react";
import { ArrowUp, Check, Copy } from "lucide-react";
import { Socials } from "./Hero";

const email = "goekmeroz@gmail.com";

export default function Contact() {
  const [status, setStatus] = useState("");
  useEffect(() => {
    if (!status) return;
    const id = window.setTimeout(() => setStatus(""), 2500);
    return () => window.clearTimeout(id);
  }, [status]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setStatus("Copied!");
    } catch {
      setStatus("Select the address to copy it.");
    }
  }

  return (
    <footer id="contact">
      <div className="content">
        <div className="status">
          <i />
          Available for work
        </div>
        <h2>
          Let’s talk<span>.</span>
        </h2>
        <p>
          I’m based in Istanbul and open to relocation. I’ll need visa
          sponsorship for roles outside Türkiye.
        </p>
        <div className="email">
          <a href={`mailto:${email}`}>{email}</a>
          <button onClick={copy} aria-label="Copy email address">
            {status === "Copied!" ? <Check /> : <Copy />}
          </button>
          <span role="status">{status}</span>
        </div>
        <div className="end">
          <span>© {new Date().getFullYear()} Göktuğ Mert Özdoğan</span>
          <Socials />
          <a href="#home">
            Back to top <ArrowUp size={17} />
          </a>
        </div>
      </div>
    </footer>
  );
}
