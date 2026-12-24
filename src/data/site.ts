export const site = {
  name: "Manas Dubey",
  role: "SDE & AI Engineer",
  description:
    "The portfolio of Manas Dubey, a software and AI engineer. Projects include an LLM gateway, a legal research assistant, a financial research tool and a travel planner.",
  handle: "@Manasd007",
  url: "https://portfolio-manasdubey.vercel.app",
  email: "manas.dubey007@gmail.com",
  github: "https://github.com/Manasd007",
  linkedin: "https://www.linkedin.com/in/manasdubey0007/",
  resume: "/resume.pdf",
  voiceBot: "https://manas-vc.vercel.app",
};

/** Where a skill can be seen at work: a project slug, or "neofab" for the internship. */
export type Proof = "conduit" | "legally-ai" | "finsight-copilot" | "waypoint" | "neofab";

const C = "conduit";
const L = "legally-ai";
const F = "finsight-copilot";
const W = "waypoint";
const N = "neofab";

export const skills: { group: string; items: { name: string; proof: Proof[] }[] }[] = [
  {
    group: "Languages",
    items: [
      { name: "Python", proof: [C, L, F, N] },
      { name: "TypeScript", proof: [C, L, F, W, N] },
      { name: "JavaScript", proof: [] },
      { name: "SQL", proof: [L, F] },
      { name: "C++", proof: [] },
      { name: "Java", proof: [] },
    ],
  },
  {
    group: "Frameworks and web",
    items: [
      { name: "React", proof: [C, L, F, W] },
      { name: "Next.js", proof: [C, L, W, N] },
      { name: "FastAPI", proof: [C, L, F, N] },
      { name: "Node.js", proof: [] },
      { name: "Express.js", proof: [] },
      { name: "Tailwind CSS", proof: [C, L, F, W] },
    ],
  },
  {
    group: "AI and ML",
    items: [
      { name: "PyTorch", proof: [L] },
      { name: "Hugging Face", proof: [L, F] },
      { name: "FAISS", proof: [L] },
      { name: "pgvector", proof: [F] },
      { name: "RAG", proof: [L, F, N] },
      { name: "Vector search", proof: [C, L, F] },
      { name: "InLegalBERT", proof: [L] },
      { name: "NLP", proof: [L, F] },
    ],
  },
  {
    group: "Data and backend",
    items: [
      { name: "ETL pipelines", proof: [F, N] },
      { name: "REST APIs", proof: [C, L, F, N] },
      { name: "PostgreSQL", proof: [C, L, F] },
      { name: "Redis", proof: [C] },
      { name: "Firestore", proof: [N] },
      { name: "MongoDB", proof: [] },
      { name: "Web scraping", proof: [N] },
      { name: "RBAC", proof: [N] },
    ],
  },
  {
    group: "DevOps and tools",
    items: [
      { name: "Git", proof: [C, L, F, W] },
      { name: "Docker", proof: [C, L, F] },
      { name: "CI/CD", proof: [C] },
      { name: "Google Cloud", proof: [] },
      { name: "Firebase", proof: [N] },
      { name: "Prometheus", proof: [C] },
      { name: "Grafana", proof: [C] },
      { name: "pytest", proof: [C] },
    ],
  },
];
