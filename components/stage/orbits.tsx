"use client";

import {
  createContext,
  useContext,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { createPortal } from "react-dom";
import {
  ArrowUpRight,
  Bot,
  Braces,
  Clapperboard,
  Code2,
  Film,
  Gamepad2,
  GitBranch,
  Globe,
  Mail,
  Monitor,
  Network,
  Play,
  X,
  type LucideIcon,
} from "lucide-react";
import type { Video } from "@/data/videos";
import { profile } from "@/data/profile";

type Token = {
  text: string;
  icon?: LucideIcon;
  hint: string;
} & (
  | { href: string; run?: never; download?: boolean }
  | { run: () => void; href?: never; download?: never }
);

// Keep the controls in the viewport layer, with their handlers and data owned
// by the same component as the corresponding gallery, game or collection.
export const OrbitContext = createContext<{
  id: string;
  layer: HTMLDivElement | null;
}>({ id: "", layer: null });

export function Orbit({ id, items }: { id: string; items: Token[] }) {
  const { id: current, layer } = useContext(OrbitContext);
  if (id !== current || !layer) return null;
  return createPortal(
    items.map(({ text, icon: Icon, hint, href, run, download }, i) => {
      const body = (
        <b className={Icon ? "symbol" : "chip"} key={text}>
          {Icon && <Icon aria-hidden="true" />}
          <em>{text}</em>
        </b>
      );
      const external = href?.startsWith("https:");
      return (
        <span
          key={i}
          style={
            {
              "--phase": (i * 360) / items.length + 35 + "deg",
            } as CSSProperties
          }
        >
          {href ? (
            <a
              href={href}
              download={download}
              target={external ? "_blank" : undefined}
              rel={external ? "noopener noreferrer" : undefined}
              aria-label={text + " — " + hint}
            >
              {body}
            </a>
          ) : (
            <button
              type="button"
              onClick={run}
              aria-label={text + " — " + hint}
            >
              {body}
            </button>
          )}
          <small aria-hidden="true">{hint}</small>
        </span>
      );
    }),
    layer,
  );
}

const { social } = profile;
const skills = {
  Python: [
    "I use Python to build tools like Trend Digest, which finds trending AI videos on YouTube and sends a summary to Telegram.",
    "Trend Digest",
    "trend-digest",
  ],
  AI: [
    "I built PIET AI so students can ask questions in English or Hinglish and find answers in campus documents.",
    "PIET AI",
    "Piet-Rag",
  ],
  TypeScript: [
    "Package GUI puts installed packages, runtimes and open ports into one local dashboard.",
    "Package GUI",
    "Package_GUI",
  ],
  "Next.js": [
    "I used Next.js for the Exronix website. You can explore its pages and components on GitHub.",
    "Exronix",
    "EXRONIX-website",
  ],
  RAG: [
    "RAG Builder turns websites and PDFs into a searchable collection for a local chatbot. The chatbot retrieves relevant passages before answering.",
    "RAG Builder",
    "ragbuilder",
  ],
  "REST APIs": [
    "I worked with REST APIs and databases during my web development training at PARAS in Hetauda in 2025.",
    "My GitHub",
    "",
  ],
  Git: [
    "I use Git for version control and share my public projects on GitHub. This portfolio uses GitHub to refresh the project showcase.",
    "Repositories",
    "?tab=repositories",
  ],
} as const;

export function ProfileOrbit() {
  const { id } = useContext(OrbitContext);
  const detail = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState<keyof typeof skills>("Python");
  const [description, example, repo] = skills[name];
  function skill(text: keyof typeof skills, icon?: LucideIcon): Token {
    return {
      text,
      icon,
      hint: "View skill",
      run: () => {
        setName(text);
        detail.current?.showModal();
      },
    };
  }
  if (id === "contact")
    return (
      <Orbit
        id="contact"
        items={[
          {
            text: "Email",
            icon: Mail,
            hint: "Write an email",
            href: "mailto:" + profile.email,
          },
          {
            text: "GitHub",
            icon: GitBranch,
            hint: "View profile",
            href: social.github,
          },
          {
            text: "LinkedIn",
            icon: Network,
            hint: "View profile",
            href: social.linkedin,
          },
          {
            text: "YouTube",
            icon: Play,
            hint: "Visit channel",
            href: social.youtube,
          },
        ]}
      />
    );
  if (id !== "top" && id !== "log") return null;
  return (
    <>
      <Orbit
        id={id}
        items={
          id === "top"
            ? [
                skill("Python"),
                skill("AI", Bot),
                skill("TypeScript"),
                {
                  text: "YouTube",
                  icon: Play,
                  hint: "Browse videos",
                  href: "#videos",
                },
                skill("Next.js"),
                {
                  text: "Games",
                  icon: Gamepad2,
                  hint: "Go to arcade",
                  href: "#play",
                },
              ]
            : [
                skill("RAG"),
                skill("Python"),
                skill("Next.js"),
                skill("TypeScript"),
                skill("REST APIs"),
                skill("Git"),
              ]
        }
      />
      <dialog
        className="orbit-card"
        ref={detail}
        aria-label={name}
        onClick={(e) => {
          if (e.target === e.currentTarget) detail.current?.close();
        }}
      >
        <article>
          <button
            aria-label="Close skill"
            onClick={() => detail.current?.close()}
          >
            <X />
          </button>
          <small>Dev Kansakar / Skills</small>
          <h2>{name}</h2>
          <p>{description}</p>
          <a
            href={
              social.github + (repo && !repo.startsWith("?") ? "/" : "") + repo
            }
            target="_blank"
            rel="noopener noreferrer"
          >
            {example} <ArrowUpRight />
          </a>
        </article>
      </dialog>
    </>
  );
}

const topics: [RegExp, string, LucideIcon][] = [
  [/\bGTA\b/i, "GTA", Gamepad2],
  [/MacBook/i, "MacBook", Monitor],
  [/\bLLMs?\b/i, "LLM", Bot],
  [/ChatGPT/i, "ChatGPT", Bot],
  [/Linux/i, "Linux", Code2],
  [/game/i, "Games", Gamepad2],
  [/website/i, "Web", Globe],
  [/DGX/i, "DGX Spark", Monitor],
  [/\bAI\b/i, "AI", Bot],
  [/coding/i, "Coding", Braces],
  [/Google/i, "Google", Globe],
];

export function videoTokens(
  picks: Video[],
  page: number,
  pages: number,
  next: () => void,
): Token[] {
  const tags: Token[] = [];
  if (pages > 1)
    tags.push({
      text: page + 1 + " / " + pages,
      icon: Clapperboard,
      hint: "Next videos",
      run: next,
    });
  for (const pick of picks) {
    const topic = topics.find(
      ([pattern, label]) =>
        pattern.test(pick.title) && !tags.some((t) => t.text === label),
    );
    const [, text, icon] = topic ?? [
      null,
      pick.short ? "Short" : "Video",
      Film,
    ];
    tags.push({
      text: topic ? text : text + " " + (page * 3 + picks.indexOf(pick) + 1),
      icon,
      hint: "Watch on YouTube",
      href: "https://www.youtube.com/watch?v=" + pick.id,
    });
  }
  return tags;
}
