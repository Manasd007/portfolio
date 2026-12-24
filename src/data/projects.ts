export type Project = {
  slug: string;
  name: string;
  tagline: string;
  role: string;
  year: string;
  category: "Infrastructure" | "Applied AI" | "Full-stack AI" | "SaaS product";
  /** The name as it is set on the title sheet, and the width of its longest line's ink in ems. */
  sheet: { lines: string[]; ems: number };
  slides?: { src: string; caption: string }[];
  award?: { amount: string; label: string; from: string };
  summary: string;
  problem: string;
  /** What you can do with it. `shared` says what the ways in have in common. */
  uses?: { shared: string; items: { title: string; body: string }[] };
  hardParts: { title: string; body: string; links?: { label: string; href: string }[] }[];
  /** Where it falls short. */
  limits?: string[];
  stack: string[];
  links: { label: string; href: string }[];
};

export const projects: Project[] = [
  {
    slug: "conduit",
    name: "Conduit",
    tagline: "One API for five LLM providers, with caching, cost-aware routing and automatic failover.",
    role: "Designed and built solo",
    year: "2026",
    category: "Infrastructure",
    sheet: { lines: ["Conduit"], ems: 4.94 },
    summary: "In a 2,000-request load test it cut the bill by 80%, and cached answers came back 99% faster.",
    problem:
      "Calling LLM providers directly gets expensive, their outages become your outages, and it’s hard to see where the money goes. Conduit sits in between. It speaks the OpenAI API, so an app only has to change its base URL.",
    hardParts: [
      {
        title: "Lower cost and faster answers",
        body: "Each prompt goes to the cheapest model that can handle it, and repeat questions are answered from a Redis semantic cache for free. In the load test, cached answers had a P95 of 77 ms, against 9.1 s without the cache.",
      },
      {
        title: "Handling provider outages",
        body: "When a provider starts failing, a circuit breaker takes it out of rotation and requests move to another one, so the caller never sees the outage. Token-bucket rate limits, retries with backoff and a budget cap for each team keep the load under control.",
      },
      {
        title: "Guardrails before any money is spent",
        body: "Prompt injection, leaked secrets, personal data and oversized payloads are caught right after authentication, before a model is called, so a bad request costs nothing. Personal data is also redacted from the prompt and the answer before either is cached.",
      },
      {
        title: "Dashboards and an admin console",
        body: "Prometheus and Grafana track cost, cache hits and latency. A Next.js console manages teams, budgets and API keys and shows requests as they come in. An MCP server exposes the same admin API, so you can also run it in plain English from Claude or Cursor.",
      },
    ],
    stack: ["Python", "FastAPI", "Redis", "PostgreSQL", "Prometheus", "Grafana", "Next.js", "MCP", "Docker", "CI/CD"],
    links: [{ label: "GitHub", href: "https://github.com/Manasd007/conduit" }],
  },
  {
    slug: "legally-ai",
    name: "Legally AI",
    tagline: "A research assistant for Indian law, built on 2,000 Supreme Court judgments.",
    role: "Designed and built solo",
    year: "2026",
    category: "Applied AI",
    sheet: { lines: ["Legally AI"], ems: 6.1 },
    slides: [
      { src: "/shots/legally-ai-1.jpg", caption: "The landing page" },
      { src: "/shots/legally-ai-2.jpg", caption: "A case assessment, with an outlook based on how similar judgments ended" },
      { src: "/shots/legally-ai-3.jpg", caption: "An answer and the two judgments it cites" },
      { src: "/shots/legally-ai-4.jpg", caption: "How it gets from a set of facts to an answer" },
    ],
    award: { amount: "₹12,00,000", label: "Seed funding", from: "E-Cell" },
    summary: "Describe a situation and it gives you an assessment, the judgments behind it and the statutes that apply.",
    problem:
      "Ask a general chatbot a legal question and it may cite a case that doesn’t exist. Legally AI works from Supreme Court of India judgments from 2015 to 2024, cites the ones it used, and says so when it can’t back an answer up.",
    uses: {
      shared: "You only describe the facts once. Everything here works from the same case, and it’s saved for next time.",
      items: [
        {
          title: "Assess a case",
          body: "Write down what happened. It finds comparable judgments, counts how they ended and tells you what would make your side stronger.",
        },
        {
          title: "Ask a question",
          body: "You get an answer with the judgments it came from. Open one and the passage it used is highlighted.",
        },
        {
          title: "Find the law",
          body: "Describe the situation and it lists the Acts and sections that apply.",
        },
        {
          title: "Upload a document",
          body: "Give it a notice, an order or a contract, even a photo of one. It pulls out the deadlines, amounts, parties and risks, and explains the legal terms.",
        },
        {
          title: "Talk to it",
          body: "Speak in Hindi, English or a mix of the two. When the call ends, a written summary is added to the case.",
        },
      ],
    },
    hardParts: [
      {
        title: "Finding the right passages",
        body: "The judgments are split into 88,988 passages, each tagged as facts, issues, arguments, ratio or holding. Every search runs twice: by meaning, with InLegalBERT embeddings in FAISS, and by keyword, with BM25. The two lists are merged, with extra weight for the court’s own reasoning, and a cross-encoder puts the best 40 in order.",
      },
      {
        title: "Keeping invented citations out",
        body: "A second model reads each draft against the passages and can send it back once. Then every citation is matched to the passage it came from, and any that can’t be matched is removed. The answer is marked Verified, Partially verified or Sources only.",
      },
      {
        title: "Judging how a case might go",
        body: "It counts how comparable judgments ended for your side and calls the outlook Favourable, Unfavourable or Mixed. It doesn’t show a percentage, because the numbers behind it aren’t good enough to be read as one. InLegalBERT, which I fine-tuned on 10.9k labelled judgments, gives a second opinion. If the two disagree, or there are fewer than five judgments to compare, the outlook is Inconclusive and it tells you why.",
      },
      {
        title: "Old section numbers, new laws",
        body: "India replaced its criminal codes on 1 July 2024, but these judgments still cite the old ones. The statute finder keeps the section number the judgment uses and names the new Act that replaced it. It doesn’t give a section number under the new Act, because a model can easily get that wrong.",
      },
      {
        title: "Scans and Hindi pages",
        body: "Scanned pages are read on the server by an OCR model that knows Devanagari. If it’s unsure of a page, a vision model reads it instead, and any lines it’s still unsure of are listed for you to check. Uploaded files can also hide instructions meant for the model, so their text is only ever passed in as data and you get a warning if something looks planted.",
      },
      {
        title: "Holding a conversation",
        body: "Voice runs as its own service on Pipecat and WebRTC, with Deepgram for speech recognition and a native Hindi voice for the replies. It says something short while it searches, so the line never goes quiet. You can interrupt it, and it remembers which part of the answer you didn’t hear.",
      },
      {
        title: "Where it runs",
        body: "The app is on Vercel, and the API and voice service are on Hugging Face Spaces. The search index and the fine-tuned model are public, and each release is pinned to one version of them. Model calls go through LiteLLM, which has a fallback, and they can be sent through Conduit, my gateway project.",
        links: [
          { label: "The search index", href: "https://huggingface.co/datasets/ManasDubey/legally-ai-corpus-index" },
          { label: "The fine-tuned model", href: "https://huggingface.co/ManasDubey/legally-ai-predex-classifier" },
        ],
      },
    ],
    limits: [
      "It only knows Supreme Court judgments from 2015 to 2024. High Court decisions and anything newer aren’t in it.",
      "It’s hard to predict a result from the facts alone. On 1,217 judgments it hadn’t seen, my fine-tuned model got 61% right, which is why it’s only a second opinion.",
      "It’s for research and learning, and it isn’t legal advice.",
    ],
    stack: ["Next.js", "FastAPI", "TypeScript", "InLegalBERT", "FAISS", "BM25", "LiteLLM", "Groq", "Supabase", "Pipecat", "Deepgram", "Hugging Face"],
    links: [
      { label: "Live", href: "https://thelegally-ai.vercel.app/" },
      { label: "GitHub", href: "https://github.com/Manasd007/legallyai" },
    ],
  },
  {
    slug: "finsight-copilot",
    name: "FinSight",
    tagline: "Ask about an Indian or US company and get an answer from its own filings.",
    role: "Full-stack development",
    year: "2025",
    category: "Full-stack AI",
    sheet: { lines: ["FinSight"], ems: 5.11 },
    slides: [
      { src: "/shots/finsight-1.jpg", caption: "The landing page" },
      { src: "/shots/finsight-2.jpg", caption: "An answer about Reliance, with its three figures traced to the filing" },
      { src: "/shots/finsight-3.jpg", caption: "How it gets from a question to an answer" },
      { src: "/shots/finsight-4.jpg", caption: "Apple’s annual report, FY2024 against FY2025" },
    ],
    summary: "It covers 100 companies across the Nifty 50 and US large caps, and shows which NSE or SEC filing each figure came from.",
    problem:
      "Ask a language model for a company’s revenue and it will give you a number, right or wrong. FinSight looks the numbers up in company filings, then goes back over the finished answer and flags any figure that doesn’t match.",
    hardParts: [
      {
        title: "Catching wrong numbers",
        body: "Once an answer is written, each number in it is compared with the data the agent looked up. It allows 1.5% for rounding and converts between millions, billions, lakh and crore. Growth rates and margins are compared with the same data.",
      },
      {
        title: "Indian and US filings",
        body: "US figures come from SEC XBRL data. Indian ones come from the XBRL files behind NSE results, which use separate formats for industrial companies, banks and insurers. Indian accounts don’t report gross margin, so FinSight uses net and pre-tax margin for them.",
      },
      {
        title: "Searching within one company",
        body: "There are 208k filing passages in Postgres with pgvector. The index finds the nearest matches across all companies and filters afterwards, so a question about one company could come back almost empty. A wider candidate pool and iterative scans fixed that.",
      },
      {
        title: "Seeing what changed between filings",
        body: "Two 10-Ks are compared section by section and sentence by sentence, so new risk language and quiet deletions are easy to spot. Indian annual reports are compared by meaning instead, and a model can explain which changes matter.",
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
    tagline: "Describe a trip and get a plan for each day, laid out on a map.",
    role: "Full-stack development",
    year: "2025",
    category: "SaaS product",
    sheet: { lines: ["Waypoint"], ems: 5.84 },
    slides: [
      { src: "/shots/waypoint-1.jpg", caption: "The landing page" },
      { src: "/shots/waypoint-2.jpg", caption: "Trips published by other travellers" },
      { src: "/shots/waypoint-3.jpg", caption: "A generated plan for Osaka" },
      { src: "/shots/waypoint-4.jpg", caption: "Day one, split into morning, afternoon and evening" },
    ],
    summary: "The itinerary, the map, the expenses and your travel group, all in one place.",
    problem:
      "Planning a trip usually means a dozen open tabs. Waypoint writes the plan for you and keeps everything around it in the same app: who’s coming, what it costs and how to get around.",
    hardParts: [
      {
        title: "From a prompt to a plan",
        body: "You give it your dates and the kind of trip you’re after. It plans each day with activities, food and attractions, and from there you can plan with other people, track expenses and follow the routes on a map.",
      },
      {
        title: "Plans that go straight onto a map",
        body: "OpenAI returns the itinerary as JSON that follows a fixed schema, in three batched passes. Every place in it comes with coordinates.",
      },
      {
        title: "Accounts, payments and email",
        body: "Clerk handles sign-in, Razorpay takes payments for a credit system, Resend emails shared trips, and Google supplies the maps and places.",
      },
      {
        title: "The stack",
        body: "The front end is Next.js 15 with Tailwind and shadcn. Convex is the realtime backend, and OpenAI’s gpt-4o-mini writes the plans.",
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
