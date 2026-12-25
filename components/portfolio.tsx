import { ArrowDown, ArrowUp, ArrowUpRight } from "lucide-react";
import { profile } from "@/data/profile";
import type { Project } from "@/data/projects";
import type { Video } from "@/data/videos";
import type { Print } from "@/lib/gallery";
import { Projects } from "./projects";
import { Gallery } from "./gallery";
import { Console } from "./hero";
import { Videos } from "./videos";
import { Tour, Collection } from "./stage/tour";

function Next({ id, label }: { id: string; label: string }) {
  return (
    <a href={"#" + id} className="next">
      {label} {id === "top" ? <ArrowUp /> : <ArrowDown />}
    </a>
  );
}

export function Portfolio({
  projects,
  videos,
  prints,
}: {
  projects: Project[];
  videos: Video[];
  prints: Print[];
}) {
  const { social, log, email } = profile;
  const skills = (
    <dl className="skills">
      {log.skills.map(({ label, tools }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{tools}</dd>
        </div>
      ))}
    </dl>
  );
  return (
    <Tour hasGallery={!!prints.length}>
      <section className="chapter" id="top">
        <div className="copy">
          <h1>
            <span className="sr">Dev Kansakar. </span>AI developer, <br />
            video creator.
          </h1>
          <p>
            I’m Dev, a computer science student from Nepal. I build AI tools and
            share my coding projects and gameplay on YouTube.
          </p>
          <div className="start">
            <a href="#log" className="action">
              My story <ArrowDown />
            </a>
            <span>or scroll down</span>
          </div>
        </div>
      </section>
      <section className="chapter" id="log">
        <div className="copy">
          <h2>My log</h2>
          <p>{log.introduction}</p>
          <p className="long">{log.experience}</p>
          <a className="text-link long" href={log.url}>
            Posts on LinkedIn <ArrowUpRight />
          </a>
          <div className="mobile-info">
            <Collection label="Experience & skills">
              <div className="details">
                <h2>My log</h2>
                <p>{log.introduction}</p>
                <p>{log.experience}</p>
                <h3>My skills</h3>
                {skills}
                <a href={log.url}>
                  Posts on LinkedIn <ArrowUpRight />
                </a>
              </div>
            </Collection>
          </div>
        </div>
        <aside>
          <h3>My skills</h3>
          {skills}
        </aside>
        <Next id="projects" label="Next up, projects" />
      </section>
      <section className="chapter" id="projects">
        <div className="copy">
          <h2>Projects</h2>
          <p>
            From a dashboard for local packages to a chatbot for my college,
            these are the tools I’ve built.
          </p>
          <Projects initial={projects} />
        </div>
        <aside>
          <h3>Selected work</h3>
          {projects.slice(0, 4).map((p) => (
            <a
              key={p.repo}
              className="project-line"
              href={p.live || p.source}
              target="_blank"
              rel="noopener noreferrer"
            >
              {p.name}
              <ArrowUpRight />
            </a>
          ))}
        </aside>
        <Next id="videos" label="Next up, videos" />
      </section>
      <section className="chapter" id="videos">
        <div className="copy">
          <h2>Videos</h2>
          <p>AI experiments, tutorials and games from my YouTube channel.</p>
          <a
            className="text-link"
            href={social.youtube}
            target="_blank"
            rel="noopener noreferrer"
          >
            YouTube <ArrowUpRight />
          </a>
        </div>
        <div className="exhibit">
          <Videos videos={videos} />
        </div>
        <Next
          id={prints.length ? "gallery" : "play"}
          label={prints.length ? "Next up, gallery" : "Next up, play"}
        />
      </section>
      {!!prints.length && (
        <section className="chapter" id="gallery">
          <div className="copy">
            <h2>Gallery</h2>
            <p>Browse the prints. Pick the center image for a closer look.</p>
          </div>
          <div className="exhibit">
            <Gallery prints={prints} />
          </div>
          <Next id="play" label="Next up, play" />
        </section>
      )}
      <section className="chapter" id="play">
        <div className="copy">
          <h2>Rocket Rush</h2>
          <p>
            Press <strong>Play</strong> to launch. Shoot the blue rocks and
            dodge the fireballs. Press <strong>Build</strong> to return to
            projects.
          </p>
        </div>
        <div className="exhibit">
          <Console />
        </div>
        <aside>
          <h3>Controls</h3>
          <p>
            Steer with ← and → or A and D. Hold Space to shoot. On a
            touchscreen, drag the ship to steer and fire.
          </p>
        </aside>
        <Next id="contact" label="Next up, contact" />
      </section>
      <section className="chapter" id="contact">
        <div className="copy">
          <h2>Get in touch</h2>
          <p>Have a project in mind or a question about something I built?</p>
          <a className="action" href={"mailto:" + email}>
            {email} <ArrowUpRight />
          </a>
          <div className="socials">
            <a href={social.github}>GitHub</a>
            <a href={social.linkedin}>LinkedIn</a>
            <a href={social.youtube}>YouTube</a>
          </div>
        </div>
        <Next id="top" label="Back to the start" />
      </section>
    </Tour>
  );
}
