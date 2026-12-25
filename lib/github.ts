import { profile } from "@/data/profile";
import { captions, featured, storefront, type Project } from "@/data/projects";

type Repo = {
  name: string;
  description: string | null;
  language: string | null;
  homepage: string | null;
  size: number;
  fork: boolean;
  archived: boolean;
  private: boolean;
  disabled: boolean;
  stargazers_count: number;
};

function homepage(value: string | null) {
  if (!value) return;
  try {
    const url = new URL(value);
    if (url.protocol === "https:") return url.href;
  } catch {}
}

export async function fetchProjects(signal: AbortSignal): Promise<Project[]> {
  const account = profile.social.github.split("/").pop();
  const res = await fetch(
    "https://api.github.com/users/" +
      account +
      "/repos?type=owner&per_page=100&sort=pushed",
    { signal },
  );
  if (!res.ok) throw Error("GitHub " + res.status);
  const repos: Repo[] = await res.json();
  const rank = (slug: string) =>
    featured.includes(slug) ? featured.indexOf(slug) : featured.length;
  const projects = repos
    .filter(
      (r) =>
        !r.private &&
        !r.fork &&
        !r.archived &&
        !r.disabled &&
        r.size > 0 &&
        r.language &&
        r.name !== "Potfolio",
    )
    .sort((a, b) => rank(a.name) - rank(b.name))
    .map((r) => {
      const [name, description] = Object.hasOwn(captions, r.name)
        ? captions[r.name]
        : [
            r.name.replace(/[-_]+/g, " "),
            r.description?.trim() ||
              "View the source and documentation on GitHub.",
          ];
      return {
        repo: r.name,
        name,
        description,
        language: r.language!,
        stars: r.stargazers_count,
        live: r.name === featured[1] ? storefront : homepage(r.homepage),
        source: profile.social.github + "/" + encodeURIComponent(r.name),
      };
    });
  if (!projects.length) throw Error("No public projects");
  return projects;
}
