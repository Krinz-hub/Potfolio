export const profile = {
  name: "Dev Kansakar",
  email: "dknsakrin@gmail.com",
  social: {
    github: "https://github.com/Krinz-hub",
    linkedin: "https://www.linkedin.com/in/devkansakar/",
    youtube: "https://www.youtube.com/@Dev_kansakar",
  },
  log: {
    introduction:
      "I’m Dev Kansakar, a developer and video creator from Nepal. I’m working toward a B.Tech in Computer Science and Engineering at Panipat Institute of Engineering and Technology in India. I expect to graduate in 2028.",
    experience:
      "During my web development training at PARAS in Hetauda in 2025, I worked with REST APIs and databases. I also built PIET AI so students can ask questions in English or Hinglish and get answers from campus documents.",
    skills: [
      {
        label: "Languages",
        tools: "Python, JavaScript, TypeScript, SQL, Java, C and C++",
      },
      {
        label: "Web & APIs",
        tools: "Next.js, Node.js, FastAPI, REST APIs and server-sent events",
      },
      {
        label: "AI & search",
        tools: "Local language models, Ollama, RAG, embeddings and BM25",
      },
      {
        label: "DevOps",
        tools: "Git, Linux, Docker, GitHub Actions, Prometheus and Grafana",
      },
    ],
    url: "https://www.linkedin.com/in/devkansakar/recent-activity/all/",
  },
};

export const siteUrl = new URL(
  process.env.SITE_URL || "https://buildwithdev.in",
);
