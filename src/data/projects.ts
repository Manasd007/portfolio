export type Project = {
  slug: string;
  name: string;
  tagline: string;
  role: string;
  year: string;
  category: "Infrastructure" | "Applied AI" | "AI Full-Stack" | "Product / SaaS";
  accent: string;
  slides?: string[];
  award?: { amount: string; label: string; from: string };
  summary: string;
  problem: string;
  hardParts: { title: string; body: string }[];
  stack: string[];
  links: { label: string; href: string }[];
};

export const projects: Project[] = [
  {
    slug: "conduit",
    name: "Conduit",
    tagline: "Drop-in, OpenAI-compatible LLM gateway. 80% cheaper, 99% faster on cache hits.",
    role: "Design & build (solo)",
    year: "2026",
    category: "Infrastructure",
    accent: "#e4572e",
    summary: "One gateway in front of five providers. 80% cheaper on a 2,000-request load test.",
    problem:
      "Call LLMs directly and you overpay, wear every provider outage, and get no shared view of spend or latency. Conduit sits behind one base URL and fixes all three.",
    hardParts: [
      {
        title: "80% cheaper, 99% faster",
        body: "Complexity-based routing sends each prompt to the cheapest capable model, and a Redis semantic cache replays repeats in-process at $0. On a 2,000-request load test: 80% lower cost across 5 providers and 77 ms P95 on hits, versus 9.1 s cold, with no client change beyond the base URL.",
      },
      {
        title: "Zero caller-visible downtime",
        body: "Token-bucket rate limits, per-team budget caps, backoff, circuit breakers, and cross-provider failover keep an upstream outage off the caller entirely.",
      },
      {
        title: "Guardrails that run before spend",
        body: "Deterministic checks (prompt-injection, secrets, PII, payload size) run as a guard right after auth, before any model call, so a bad request is rejected for free. PII is redacted in the forwarded prompt and the answer before either is cached.",
      },
      {
        title: "A full control plane",
        body: "Prometheus and Grafana on cost, cache, and latency, plus a Next.js admin console for teams, budgets, live requests, and managed API keys. An MCP server drives the same /admin API in natural language from Claude or Cursor.",
      },
    ],
    stack: ["Python", "FastAPI", "Redis", "PostgreSQL", "Prometheus", "Grafana", "Next.js", "MCP", "Docker", "CI/CD"],
    links: [{ label: "GitHub", href: "https://github.com/Manasd007/conduit" }],
  },
  {
    slug: "legally-ai",
    name: "Legally AI",
    tagline: "Legal research for Indian law, with every answer checked against the Supreme Court judgments it cites.",
    role: "Design & build (solo)",
    year: "2026",
    category: "Applied AI",
    accent: "#c9a227",
    slides: [
      "/shots/legally-ai-1.jpg",
      "/shots/legally-ai-2.jpg",
      "/shots/legally-ai-3.jpg",
      "/shots/legally-ai-4.jpg",
    ],
    award: { amount: "₹12,00,000", label: "Seed funding", from: "E-Cell" },
    summary: "Case assessment, cited research and a statute finder over 2,000 Supreme Court judgments. Won ₹12,00,000+ in seed funding.",
    problem:
      "AI legal tools invent case law, and an answer you can't check is no use to a lawyer. Legally AI grounds every conclusion in 2,000 Supreme Court of India judgments from 2015 to 2024, and shows next to each answer whether it held up against its sources.",
    hardParts: [
      {
        title: "Hybrid retrieval with reranking",
        body: "88,988 passages, tagged as facts, issues, ratio or holding, are searched two ways: by meaning with InLegalBERT embeddings in FAISS, and by keyword with BM25. The two rankings are fused, then a cross-encoder reranks the shortlist.",
      },
      {
        title: "A second check on every answer",
        body: "Each cited judgment is matched to the passage it was retrieved from before the answer is shown. Answers are marked Verified, Partially verified or Sources only, and when the check can't run, the analysis is withheld and only the judgments appear.",
      },
      {
        title: "An outlook that admits doubt",
        body: "Case assessment blends three signals: a similarity-weighted vote over how comparable cases were decided, InLegalBERT fine-tuned on 10.9k labelled PredEx judgments, and a grounded model pass that may abstain. Confidence is set by how far the three agree.",
      },
      {
        title: "Documents and voice in one matter",
        body: "Notices, orders and contracts, scanned Hindi pages included, go through OCR into a chronology of dates, parties and issues. A streaming voice mode answers in Hindi, English or Hinglish within an 800 ms P50 budget and files a cited summary back into the same matter.",
      },
    ],
    stack: ["Next.js", "FastAPI", "TypeScript", "InLegalBERT", "FAISS", "BM25", "LiteLLM", "Groq", "Supabase", "Deepgram"],
    links: [
      { label: "Live", href: "https://thelegally-ai.vercel.app/" },
      { label: "GitHub", href: "https://github.com/Manasd007/legallyai" },
    ],
  },
  {
    slug: "finsight-copilot",
    name: "FinSight",
    tagline: "Financial research on Indian and US companies, with every figure checked against the filing it came from.",
    role: "Full-stack build",
    year: "2025",
    category: "AI Full-Stack",
    accent: "#3a7d44",
    slides: [
      "/shots/finsight-1.jpg",
      "/shots/finsight-2.jpg",
      "/shots/finsight-3.jpg",
      "/shots/finsight-4.jpg",
    ],
    summary: "Answers questions about 100 companies, the Nifty 50 and US large caps, and traces each figure to an NSE or SEC filing.",
    problem:
      "A language model will state a revenue figure with full confidence and still get it wrong. FinSight fetches its numbers from company filings, checks the finished answer against what it fetched, and flags any figure it can't match.",
    hardParts: [
      {
        title: "Every figure gets checked",
        body: "The agent keeps every tool result. Once an answer is written, each number in it is compared with that evidence, allowing 1.5% for rounding and converting between millions, billions, lakh and crore. Growth rates and margins have to follow from the fetched numbers too.",
      },
      {
        title: "Two markets, two rulebooks",
        body: "US figures come from SEC XBRL data, Indian ones from the XBRL files behind NSE results, with separate formats for industrial companies, banks and insurers. Indian accounts don't report gross margin, so FinSight uses net and pre-tax margin there.",
      },
      {
        title: "Search that stays on one company",
        body: "208k filing passages sit in Postgres with pgvector. Its index finds the nearest matches across every company before it filters, so asking about one could return almost nothing. A wider candidate pool and iterative scans fix that.",
      },
      {
        title: "Redlines between filings",
        body: "Two 10-Ks are compared sentence by sentence within each section, so new risk language and quiet deletions stand out. Indian annual reports are compared by meaning instead, and a model can explain which edits matter.",
      },
    ],
    stack: ["FastAPI", "OpenAI", "PostgreSQL", "pgvector", "Sentence-Transformers", "XBRL", "React", "TypeScript", "Vite", "Convex"],
    links: [
      { label: "Live", href: "https://finsight-ai-dev.vercel.app/" },
      { label: "GitHub", href: "https://github.com/Manasd007/Finsight" },
    ],
  },
  {
    slug: "waypoint",
    name: "Waypoint",
    tagline: "AI travel-planning platform. Prompt to itinerary, shipped end-to-end.",
    role: "Full-stack build",
    year: "2025",
    category: "Product / SaaS",
    accent: "#1b4965",
    slides: [
      "/shots/waypoint-1.jpg",
      "/shots/waypoint-2.jpg",
      "/shots/waypoint-3.jpg",
      "/shots/waypoint-4.jpg",
    ],
    summary: "Turns a prompt into a full itinerary, with planning, payments, and maps in one place.",
    problem:
      "Trip planning is scattered across a dozen tabs. Waypoint pulls generation, collaboration, payments, and maps into one product.",
    hardParts: [
      {
        title: "Prompt to full itinerary",
        body: "A vibe and a set of dates in; a day-by-day plan out: activities, food, and attractions, with collaboration, expense tracking, and mapped routes around it.",
      },
      {
        title: "Structured, mappable output",
        body: "OpenAI returns schema-locked JSON over three batched passes, so an itinerary comes back as structured data: places with coordinates, ready to drop straight onto a map.",
      },
      {
        title: "An integrated product",
        body: "Clerk auth, Razorpay payments on a credit system, Resend email sharing, and Google Maps and Places, all wired into one flow.",
      },
      {
        title: "Modern full-stack",
        body: "Next.js 15 with Tailwind and shadcn, Convex for the realtime backend, and OpenAI (gpt-4o-mini) generating the plans.",
      },
    ],
    stack: ["Next.js 15", "TypeScript", "Convex", "OpenAI", "Clerk", "Razorpay", "Google Maps", "Resend"],
    links: [
      { label: "Live", href: "https://waypointai.vercel.app/" },
      { label: "GitHub", href: "https://github.com/Manasd007/Waypoint-ai" },
    ],
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
