export type ExperiencePoint = { lead: string; body: string };

export type Experience = {
  company: string;
  focus: string;
  role: string;
  location: string;
  period: string;
  catalogue: { before: number; after: number };
  points: ExperiencePoint[];
};

export const experience: Experience = {
  company: "NeoFab.AI",
  focus: "AI factory planning",
  role: "Software Engineer Intern (Full-Stack + AI)",
  location: "Seattle, WA",
  period: "Since August 2025",
  catalogue: { before: 54, after: 962 },
  points: [
    {
      lead: "Built the dataset",
      body: "The product had almost no data when I joined. I wrote a Python crawler that pulls manufacturer pages into Firestore and cleans up the messy HTML along the way, which gave the rest of the app something to build on.",
    },
    {
      lead: "Expanded the knowledge base",
      body: "The RAG knowledge base now covers 908 machines across four manufacturing sectors. It’s live in the Industrial AI product, which OLA, Ather and Siemens have evaluated.",
    },
    {
      lead: "Automated supplier quotes",
      body: "I designed a procurement agent that turns a requirement into RFQ emails, sends them to vendor contacts it has scraped, and collects the replies in an inbox in the dashboard, so the whole conversation stays in one place.",
    },
    {
      lead: "Built the company website",
      body: "It’s a Next.js site with a live Three.js factory, and the team now uses it as their investor deck. Behind the login I built the editors for workflows, process flows and the sidebar, on FastAPI with role-based access.",
    },
  ],
};
