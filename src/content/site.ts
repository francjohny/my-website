export const SITE_URL = "https://www.francjohny.com";
export const REPO_URL = "https://github.com/francjohny/my-website/tree/master";
export const GITHUB_USER = "francjohny";
export const GITHUB_TOPIC = "portfolio";

function mcpUrlFrom(workerUrl: string | undefined): string | undefined {
  if (!workerUrl) return undefined;
  try {
    return new URL("/mcp", workerUrl).toString();
  } catch {
    return undefined;
  }
}

export const MCP_URL = mcpUrlFrom(process.env.NEXT_PUBLIC_OPENAI_PROXY_URL);

export const profile = {
  name: "Francis Johny",
  roles: ["Engineering leader"],
  location: "London, UK",
  summary:
    "I lead engineering teams and build products, from systems design and cloud architecture down to the algorithms underneath.",
  bio: "Francis Johny is an engineering leader based in London. He leads engineering teams and builds products, from systems design and cloud architecture down to the algorithms underneath.",
  traits: ["Developer", "Designer", "Futurist"],
  motto: ["Human compiler", "Runs on open source", "Ship. Break. Learn. Repeat."],
};

export const links = {
  github: `https://github.com/${GITHUB_USER}`,
  x: "https://x.com/francjohny_",
  linkedin: "https://www.linkedin.com/in/francis-johny",
  youtube: "https://www.youtube.com/@FrancisJohnyIsWatchingYOU",
  coffee: "https://buymeacoffee.com/francjohny",
};

/** The areas used to tag projects and to describe what sessions can cover. */
export const DOMAINS = [
  "Systems design",
  "Distributed systems",
  "Cloud & platform",
  "Data",
  "Algorithms & optimization",
  "AI & ML",
  "Developer tooling",
  "Engineering leadership",
] as const;

export type Domain = (typeof DOMAINS)[number];

export type ProjectLink = { label: string; url: string };

export type ProjectMeta = {
  slug: string;
  /** Short project name, shown as a label. */
  title: string;
  /** The idea in one line. */
  headline: string;
  /** Two or three sentences on the problem and the idea. */
  summary: string;
  domains: Domain[];
  featured: boolean;
  stack: string[];
  measuredBy?: string;
  lookingFor?: string;
  session: ProjectSession;
  links: ProjectLink[];
};

/** What the deep dive's memo covers for one problem, for each way of using it. */
export type ProjectSession = {
  /** If the visitor is still deciding what to do. */
  decide?: string;
  /** If the visitor sends a design to review first. */
  review?: string;
};

export const PROJECTS_NOTE =
  "Projects are hard engineering problems Francis wants to work on. For each one you can book a deep dive with him or build it with him. A project is built only if it links to a repo or demo; the rest are open ideas.";

export const WAYS_IN = ["consulting", "collaborators"] as const;

export type WayIn = (typeof WAYS_IN)[number];

/** Every project is open to consulting; to collaborators only if its file says who you're looking for. */
export const waysIn = (project: Pick<ProjectMeta, "lookingFor">): WayIn[] =>
  project.lookingFor ? ["consulting", "collaborators"] : ["consulting"];

export type Library = { name: string; summary: string; project?: string; url?: string };

export const code: Library[] = [
  {
    name: "llms-mcp",
    summary:
      "A drop-in Cloudflare Worker that serves any static site's content as llms.txt and an MCP server. Extracted from this site.",
  },
  {
    name: "cpsat-verify",
    summary:
      "Property-based tests for optimization models: generate instances, check every constraint, and catch modeling bugs before the solver runs.",
    project: "solver-copilot",
  },
  {
    name: "simnet",
    summary: "A simulated network, clock and disk for Go tests, driven by one seed so every failure replays exactly.",
    project: "simulation-lab",
  },
  {
    name: "agent-replay",
    summary:
      "Record LLM agent runs as OpenTelemetry traces and replay them deterministically against recorded tool responses.",
    project: "agent-flight-recorder",
  },
  {
    name: "commit-optimizer",
    summary:
      "Choose reserved, savings-plan and on-demand capacity from a cloud billing export by solving it as a stochastic optimization problem.",
    project: "capacity-planner",
  },
  {
    name: "judge-calibrate",
    summary:
      "Measure how far to trust an LLM grader: agreement with human labels, confusion matrices and bootstrap confidence intervals.",
    project: "agent-flight-recorder",
  },
  {
    name: "brier",
    summary: "Forecast scoring and calibration plots for the Futurist Ledger.",
    project: "futurist-ledger",
  },
];

export type Offer = {
  slug: string;
  name: string;
  duration: string;
  summary: string;
  outcome: string;
  /** In whole pounds; 0 means free. Must match the price set in Cal.com. */
  price: number;
  confirmed?: boolean;
  /** The document the session ends with. */
  deliverable?: string;
  /** Pre-filled after the project name when booked from a project page. Offers without one aren't shown there. */
  projectPrompt?: string;
};

export const formatPrice = (price: number) => (price === 0 ? "Free" : `£${price}`);

export const booking: {
  pitch: string;
  availability: string;
  note: string;
  calUsername?: string;
  offers: Offer[];
} = {
  pitch: "Book a session on a hard engineering problem at any layer of the stack, or on your next career move.",
  availability: "I work full time, so I keep a few slots each month.",
  note: "Prices are in pounds sterling. I confirm paid sessions personally.",
  // Each offer books at cal.com/<username>/<offer slug>; availability is set in Cal.com.
  calUsername: "francjohny",
  offers: [
    {
      slug: "intro",
      name: "Intro call",
      duration: "15 min",
      summary: "A quick call to see whether I can help with what you're working on.",
      outcome: "A clear yes or no, and the best next step.",
      price: 0,
    },
    {
      slug: "deep-dive",
      name: "Engineering deep dive",
      duration: "90 min",
      summary:
        "One hard problem, at any layer of the stack. Bring it as a question, or send a design doc, architecture or codebase area beforehand, up to about 20 pages or one service, and I'll read it first.",
      outcome:
        "A written memo: the options and trade-offs, or the risks in your design ranked by impact, with a recommended path and next steps.",
      price: 250,
      confirmed: true,
      deliverable: "Written memo",
      projectPrompt: "What I'm working on, and any design I'll send: ",
    },
    {
      slug: "career",
      name: "Career session",
      duration: "60 min",
      summary: "For experienced engineers stepping up: senior to staff, engineer to manager, or manager to CTO.",
      outcome:
        "A plan for your next move: what to work on, how to show it, and how to handle the conversations that decide it.",
      price: 120,
      confirmed: true,
    },
  ],
};

/** `notes` pre-fills the booking question on Cal.com. */
export const bookingUrl = (offer: Offer, notes?: string) => {
  if (!booking.calUsername) return undefined;
  const url = `https://cal.com/${booking.calUsername}/${offer.slug}`;
  return notes ? `${url}?notes=${encodeURIComponent(notes)}` : url;
};

/** The sessions offered on every project page. */
export const projectOffers = booking.offers.filter((offer) => offer.projectPrompt);

export const projectBookingUrl = (offer: Offer, project: Pick<ProjectMeta, "title" | "headline">) =>
  bookingUrl(offer, `${project.title}: ${project.headline}\n\n${offer.projectPrompt ?? ""}`);

export const thisSite = {
  summary:
    "Built to be read by people and by AI agents. One content folder generates these pages, an llms.txt file, a ⌘K assistant that only answers from what's published here, and a Model Context Protocol server that Claude, ChatGPT or Cursor can query.",
};

export const paths = {
  projects: "/projects/",
  project: (slug: string) => `/projects/${slug}/`,
};

export const anchors = {
  about: `${SITE_URL}/#about`,
  projects: `${SITE_URL}/projects/`,
  code: `${SITE_URL}/projects/#code`,
  consult: `${SITE_URL}/#consult`,
  contact: `${SITE_URL}/#contact`,
  thisSite: `${SITE_URL}/#this-site`,
  project: (slug: string) => `${SITE_URL}${paths.project(slug)}`,
};
