import { profile } from "./profile";

export type Project = {
  repo: string;
  name: string;
  description: string;
  language: string;
  source: string;
  live?: string;
  stars?: number;
};

export const featured = ["Package_GUI", "new-pashupati-suppliers-website"];

// Keep the public names and short summaries separate from repository slugs.
export const captions: Record<string, [string, string]> = {
  Package_GUI: [
    "Package GUI",
    "Check installed packages, runtimes and open ports in one local dashboard.",
  ],
  "new-pashupati-suppliers-website": [
    "New Pashupati Suppliers",
    "Browse everyday goods and request a wholesale quote from a supplier in Nepal.",
  ],
  "trend-digest": [
    "Trend Digest",
    "Find trending AI videos on YouTube and get a digest on Telegram.",
  ],
  transcriptor: [
    "Capbox",
    "Add animated English and Hinglish captions to short videos.",
  ],
  kura: [
    "Kura",
    "Keep manga PDFs in an encrypted library and read offline on Android and Mac.",
  ],
  ragbuilder: [
    "RAG Builder",
    "Turn a website or PDF collection into a local chatbot.",
  ],
  raspberryAI: [
    "Raspberry AI",
    "A camera, a microphone and a tiny animated face for a hardware AI assistant.",
  ],
  "Piet-Rag": ["PIET AI", "Ask campus questions in English or Hinglish."],
  "CodeMind-CLI": [
    "CodeMind CLI",
    "Work with a local AI coding assistant from the terminal.",
  ],
  "GODOT-LOCAL-LLM-FINETUNED": [
    "Godot Local AI",
    "An offline coding assistant for building games in Godot.",
  ],
  "EXRONIX-website": ["Exronix", "The Exronix web project built with Next.js."],
  "my-ml-journey": [
    "My ML Journey",
    "Machine learning experiments in Jupyter notebooks.",
  ],
  AI_Smart_Study_Planner_Student_Product_Spec: [
    "Study Planner",
    "Plan study sessions, track progress and get guided practice.",
  ],
  "scraping-script": [
    "Repo Saver",
    "Clone GitHub projects to keep local copies.",
  ],
  "web-scraper-by-playwidth": [
    "Dataset Builder",
    "Turn web pages into structured datasets with Playwright.",
  ],
  Mausam_app: [
    "Mausam",
    "A personalized weather companion built with React Native.",
  ],
  "Document-scanner": [
    "Document Scanner",
    "A document review tool for passports, visas and IDs.",
  ],
  "medical-portal": [
    "MedPulse",
    "Book appointments and track the clinic queue in real time.",
  ],
  "user-dashboard": ["DevOS", "A personal dashboard for developers."],
};

export const storefront = "https://newpashupatisuppliers.com.np";

const snapshot: Pick<Project, "repo" | "language" | "stars" | "live">[] = [
  { repo: "Package_GUI", language: "TypeScript", stars: 1 },
  {
    repo: "new-pashupati-suppliers-website",
    language: "TypeScript",
    stars: 0,
    live: "https://newpashupatisuppliers.com.np",
  },
  { repo: "trend-digest", language: "Python", stars: 0 },
  {
    repo: "transcriptor",
    language: "Python",
    stars: 0,
    live: "https://transcriptor-peach.vercel.app/",
  },
  { repo: "kura", language: "Kotlin", stars: 0 },
  { repo: "ragbuilder", language: "Python", stars: 3 },
  { repo: "raspberryAI", language: "Python", stars: 0 },
  {
    repo: "Piet-Rag",
    language: "Python",
    stars: 0,
    live: "https://piet-rag.vercel.app/",
  },
  { repo: "CodeMind-CLI", language: "Python", stars: 0 },
  { repo: "GODOT-LOCAL-LLM-FINETUNED", language: "Python", stars: 1 },
  {
    repo: "EXRONIX-website",
    language: "TypeScript",
    stars: 1,
    live: "https://exronix-website-ruby.vercel.app/",
  },
  { repo: "my-ml-journey", language: "Jupyter Notebook", stars: 0 },
  {
    repo: "AI_Smart_Study_Planner_Student_Product_Spec",
    language: "Python",
    stars: 1,
  },
  { repo: "scraping-script", language: "Python", stars: 0 },
  { repo: "web-scraper-by-playwidth", language: "Python", stars: 0 },
  { repo: "Mausam_app", language: "TypeScript", stars: 1 },
  { repo: "Document-scanner", language: "Python", stars: 0 },
  { repo: "medical-portal", language: "TypeScript", stars: 0 },
  { repo: "user-dashboard", language: "TypeScript", stars: 0 },
];

export const savedProjects: Project[] = snapshot.map((entry) => ({
  ...entry,
  name: captions[entry.repo][0],
  description: captions[entry.repo][1],
  source: profile.social.github + "/" + entry.repo,
}));
