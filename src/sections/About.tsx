import SectionHeader from "../components/SectionHeader";
import { experiences } from "../data/experience";
import Certificates from "./Certificates";
import Skills from "./Skills";
import RecentActivity from "./RecentActivity";
import Services from "./Services";
import TradingCard from "../components/HeroScene/TradingCard";

export default function About() {
  return (
    <section id="about">
      <SectionHeader eyebrow="02 / Profile" title="About me" />
      <div className="bio">
        <div>
          <p className="lede">
            I’m Mert, a software engineer from Istanbul. I’ve been building
            things since I was a kid.
          </p>
          <p>
            I like working on the parts of an app you rarely see. At Halkbank I
            wrote attendance logic for a system serving over 10,000 employees.
            For Nummoria I built the whole thing, from the database to the
            dashboard.
          </p>
          <p>
            Most days I write Node.js, C# or Python. Away from the keyboard, I’m
            into football, combat sports, comics and the markets.
          </p>
        </div>
        <div className="pixel-panel portrait">
          <TradingCard />
        </div>
      </div>
      <h3 className="subheading">Experience & education</h3>
      {experiences.map((job) => (
        <details key={job.id} id={job.id} className="entry">
          <summary>
            <strong>{job.company.split(" — ")[0]}</strong>
            <span>{job.title}</span>
            <time>{job.date}</time>
          </summary>
          <ul className="pixel-list">
            {job.bullets.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </details>
      ))}
      <div className="education">
        <strong>Bahçeşehir University</strong>
        <span>B.Sc. in Computer Engineering</span>
        <time>Oct 2021 - Aug 2025</time>
      </div>
      <div className="index-list">
        <details id="skills">
          <summary>Skills & tools</summary>
          <Skills />
        </details>
        <details id="recent-activity">
          <summary>Recent activity</summary>
          <RecentActivity />
        </details>
        <details id="certificates">
          <summary>Certificates</summary>
          <Certificates />
        </details>
        <details id="services">
          <summary>What I build</summary>
          <Services />
        </details>
      </div>
    </section>
  );
}
