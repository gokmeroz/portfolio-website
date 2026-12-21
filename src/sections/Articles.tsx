import { ArrowUpRight } from "lucide-react";
import SectionHeader from "../components/SectionHeader";
export default function Articles() {
  return (
    <section id="articles">
      <SectionHeader eyebrow="04 / Field notes" title="Writing" />
      <a
        className="post"
        href="https://medium.com/@goekmeroz/why-i-think-javascript-can-do-it-all-407f98599f5f"
        rel="noreferrer"
        target="_blank"
      >
        <time dateTime="2025-10-22">22 Oct 2025</time>
        <h3>Why I Think JavaScript Can Do It All</h3>
        <ArrowUpRight />
      </a>
      <a
        className="outside"
        href="https://medium.com/@goekmeroz"
        rel="noreferrer"
        target="_blank"
      >
        Follow me on Medium <ArrowUpRight size={18} />
      </a>
    </section>
  );
}
