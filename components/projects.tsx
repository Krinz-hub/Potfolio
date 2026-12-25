"use client";
import { Collection } from "./stage/tour";
import { Orbit } from "./stage/orbits";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ArrowDown,
  ArrowUp,
  Star,
  GitBranch,
  X,
} from "lucide-react";
import { profile } from "@/data/profile";
import type { Project } from "@/data/projects";
import { fetchProjects } from "@/lib/github";
import "./projects.css";

const batch = 4;
const sprites: Record<string, [string, string]> = {
  Package_GUI: [
    "M2 5h16v12H2zM4 2h12v3H4z",
    "M2 6h16v2H2zM8 2h4v9H8zM12 13h4v2h-4z",
  ],
  "new-pashupati-suppliers-website": [
    "M4 2h12v2h1v2h1v2h1v3H1V8h1V6h1V4h1zM3 11h14v7H3z",
    "M4 4h2v7H4zM9 4h2v7H9zM14 4h2v7h-2zM5 12h5v4H5zM12 12h3v6h-3z",
  ],
  "trend-digest": [
    "M1 9h2V7h3V6h3V5h3V4h3V3h4v4h-1v4h-1v4h-1v3h-2v-1h-2v-2h-2v-1H8v2H6v-4H4v-1H1z",
    "M6 12v-2h2V9h2V8h2V7h2V6h1v2h-2v2h-2v2H9v2H8v-2z",
  ],
  transcriptor: [
    "M1 4h18v12H1z",
    "M3 5h2v2H3zM7 5h2v2H7zM11 5h2v2h-2zM15 5h2v2h-2zM3 9h5v2H3zM10 9h7v2h-7zM3 13h2v2H3zM7 13h2v2H7zM11 13h2v2h-2zM15 13h2v2h-2z",
  ],
  kura: [
    "M1 3h6v1h2v1h2V4h2V3h6v13h-6v1H7v-1H1z",
    "M9 5h2v12H9zM3 7h4v1H3zM3 10h4v1H3zM13 7h4v1h-4zM13 10h4v1h-4z",
  ],
  ragbuilder: [
    "M1 3h18v12h-9v1H8v2H5v-3H1z",
    "M4 8h2v2H4zM9 8h2v2H9zM14 8h2v2h-2z",
  ],
  raspberryAI: [
    "M9 0h2v4h5v2h2v3h2v5h-2v3H2v-3H0V9h2V6h2V4h5z",
    "M4 8h12v6H4zM6 9v3h2V9zM12 9v3h2V9z",
  ],
  "Piet-Rag": [
    "M8 2h4v2h4v2h3v2h-3v2H4V8H1V6h3V4h4zM3 11h14v7H3z",
    "M5 11h2v5H5zM9 11h2v5H9zM13 11h2v5h-2z",
  ],
  "GODOT-LOCAL-LLM-FINETUNED": [
    "M3 5h14v2h2v10h-4v-2h-2v-2H7v2H5v2H1V7h2z",
    "M3 8h2V6h2v2h2v2H7v2H5v-2H3zM12 9h2v2h-2zM15 7h2v2h-2z",
  ],
  "EXRONIX-website": ["M1 3h18v14H1z", "M3 5h2v1H3zM6 5h2v1H6zM3 8h14v7H3z"],
  "my-ml-journey": ["M3 2h14v16H3z", "M5 9h2v6H5zM9 6h2v9H9zM13 4h2v11h-2z"],
  AI_Smart_Study_Planner_Student_Product_Spec: [
    "M2 4h3V2h2v2h6V2h2v2h3v14H2z",
    "M4 7h12v2H4zM6 12h2v2h2v-2h2v-2h2v3h-2v2h-2v1H8v-1H6z",
  ],
  "scraping-script": [
    "M1 5h7v2h11v11H1z",
    "M9 8h2v4h3v1h-1v1h-2v2H9v-2H7v-1H6v-1h3z",
  ],
  "web-scraper-by-playwidth": [
    "M4 2h12v2h2v12h-2v2H4v-2H2V4h2z",
    "M3 6h14v2H3zM3 11h14v2H3zM7 3h2v13H7zM12 3h2v13h-2z",
  ],
  Mausam_app: [
    "M4 8V5h3V3h5v2h3v3h2v2h2v5H1v-5h2V8z",
    "M5 10h2v2H5zM13 10h2v2h-2zM8 12h4v1H8z",
  ],
  "Document-scanner": [
    "M4 1h9v3h3v15H4z",
    "M6 6h8v2H6zM6 10h8v2H6zM6 14h5v2H6z",
  ],
  "medical-portal": [
    "M3 3h5v2h4V3h5v2h2v6h-2v2h-2v2h-2v2h-2v2H9v-2H7v-2H5v-2H3v-2H1V5h2z",
    "M9 6h2v3h3v2h-3v3H9v-3H6V9h3z",
  ],
  "user-dashboard": [
    "M2 2h16v16H2z",
    "M4 4h5v5H4zM11 4h5v5h-5zM4 11h5v5H4zM11 11h5v5h-5z",
  ],
};
function Artwork({ repo }: { repo: string }) {
  const [body, detail] = Object.hasOwn(sprites, repo)
    ? sprites[repo]
    : ["M2 3h16v14H2z", "M4 6h2v2h2v1h1v2H8v1H6v2H4v-3h2V9H4zM10 12h6v2h-6z"];
  return (
    <svg
      className="landscape"
      aria-hidden="true"
      viewBox="0 0 100 54"
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
    >
      <path
        fill="white"
        opacity=".88"
        d="M10 22h1v3h3v1h-3v3h-1v-3H7v-1h3zM74 10h1v2h2v1h-2v2h-1v-2h-2v-1h2zM33 14h1v1h-1zM86 24h2v2h-2zM28 28h2v2h-2zM65 25h1v1h-1z"
      />
      <path
        fill="var(--sky)"
        d="M0 34h5v-2h4v-3h6v3h3v3h3v3h5v3h6v-2h4v-2h3v-3h3v-2h3v4h4v6h8v-4h9v-3h4v-3h4v-4h4v-3h4v4h3v3h3v3h4v-3h4v-3h4v25H0z"
      />
      <path
        fill="var(--deep)"
        d="M0 39h8v3h7v-2h5v-3h5v3h4v3h7v2h8v3h17v-4h8v-3h6v-2h5v-2h3v-3h3v-2h3v3h4v3h12V60H-3V39z"
      />
      <g className="sprite">
        <path fill="#fff7dd" d={body} />
        <path fill="var(--deep)" d={detail} />
      </g>
    </svg>
  );
}

function Cartridge({ project, index }: { project: Project; index: number }) {
  const { repo, name, language, description, live, source, stars } = project;
  return (
    <article className="cartridge">
      <a
        className="shell"
        href={live || source}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={"Open " + name}
      >
        <div className="sticker">
          <Artwork repo={repo} />
          <div className="serial">
            DK-{String(index + 1).padStart(2, "0")} <ArrowUpRight />
          </div>
          <h3 className={name.length > 17 ? "long" : undefined}>{name}</h3>
          <div className="language">
            {language}
            {!!stars && (
              <span>
                <Star fill="currentColor" />
                {stars}
              </span>
            )}
          </div>
        </div>
      </a>
      <p>{description}</p>
      <div className="project-links">
        <a href={source} target="_blank" rel="noopener noreferrer">
          Source <ArrowUpRight />
        </a>
        {live && (
          <a href={live} target="_blank" rel="noopener noreferrer">
            Live <ArrowUpRight />
          </a>
        )}
      </div>
    </article>
  );
}

export function Projects({ initial }: { initial: Project[] }) {
  const [projects, setProjects] = useState(initial);
  const [limit, setLimit] = useState(batch);
  const grid = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    // Keep the static snapshot if a visitor is offline or GitHub is rate limited.
    fetchProjects(controller.signal)
      .then(setProjects)
      .catch(() => {})
      .finally(() => clearTimeout(timer));
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, []);
  const languages = [...new Set(projects.map((p) => p.language))];
  const [language, setLanguage] = useState<string | null>(null);
  const filtered =
    language && languages.includes(language)
      ? projects.filter((p) => p.language === language)
      : projects;
  const more = limit < filtered.length;
  function expand() {
    setLimit(more ? limit + batch : batch);
    requestAnimationFrame(() => {
      const target = grid.current?.children[more ? limit : 0];
      target?.querySelector("a")?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: "start" });
    });
  }
  return (
    <>
      <Orbit
        id="projects"
        items={[
          {
            text: projects.length + " repos",
            icon: GitBranch,
            hint: "All projects",
            run: () => setLanguage(""),
          },
          ...languages.slice(0, 5).map((lang) => ({
            text: lang === "Jupyter Notebook" ? "Jupyter" : lang,
            hint: "Filter projects",
            run: () => setLanguage(lang),
          })),
        ]}
      />
      <Collection
        label="Explore projects"
        open={language !== null}
        onClose={() => {
          setLanguage(null);
          setLimit(batch);
        }}
      >
        <section id="all-projects" className="section">
          <div className="heading">
            <h2>Projects</h2>
            <a
              href={profile.social.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              All on GitHub <ArrowUpRight />
            </a>
          </div>
          {language && filtered !== projects && (
            <button
              className="clear-filter"
              aria-label="Clear language filter"
              onClick={() => {
                setLanguage("");
                setLimit(batch);
              }}
            >
              {language} · {filtered.length} <X />
            </button>
          )}
          <div className="projects" id="project-grid" ref={grid}>
            {filtered.slice(0, limit).map((project, index) => (
              <Cartridge key={project.repo} project={project} index={index} />
            ))}
          </div>
          {filtered.length > batch && (
            <div className="project-nav">
              <button onClick={expand} aria-controls="project-grid">
                {more ? (
                  <>
                    Load more <ArrowDown />
                  </>
                ) : (
                  <>
                    Show fewer <ArrowUp />
                  </>
                )}
              </button>
              <span aria-live="polite">
                {Math.min(limit, filtered.length)} / {filtered.length}
              </span>
            </div>
          )}
        </section>
      </Collection>
    </>
  );
}
