"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { FiArrowUpRight } from "react-icons/fi";
import {
  DOMAINS,
  MCP_URL,
  SITE_URL,
  booking,
  bookingUrl,
  code,
  formatPrice,
  links,
  paths,
  profile,
  type ProjectMeta,
} from "@/content/site";
import { lookAtCaret } from "@/utils/gaze";
import { scrollToId } from "@/utils/scroll";
import Caricature from "./Caricature";

const PROXY_URL = process.env.NEXT_PUBLIC_OPENAI_PROXY_URL ?? "";
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";
const HISTORY_SENT = 6;
// A square around the face in the caricature's 960×560 drawing.
const FACE_CROP = "345 130 340 340";

type Entry = {
  id: string;
  label: string;
  hint: string;
  keywords: string;
  href: string;
  external?: boolean;
};

const SECTION_ENTRIES: Entry[] = [
  {
    id: "about",
    label: "About",
    hint: "Section",
    keywords: `${profile.summary} ${profile.roles.join(" ")} ${profile.location} ${profile.traits.join(" ")}`,
    href: "/#about",
  },
  { id: "projects", label: "Projects", hint: "Section", keywords: "work featured", href: "/#projects" },
  { id: "all-projects", label: "All projects", hint: "Page", keywords: "projects work portfolio filter", href: paths.projects },
  {
    id: "consult",
    label: "Consult",
    hint: "Section",
    keywords: `book session consulting advice hire help ${booking.offers.map((o) => o.name).join(" ")} ${DOMAINS.join(" ")}`,
    href: "/#consult",
  },
  { id: "contact", label: "Contact", hint: "Section", keywords: "email message hire reach out get in touch", href: "/#contact" },
  {
    id: "this-site",
    label: "This site",
    hint: "Section",
    keywords: "mcp llms.txt agents how this site works",
    href: "/#this-site",
  },
];

function buildEntries(projects: ProjectMeta[]): Entry[] {
  return [
    ...SECTION_ENTRIES,
    ...projects.map((p) => ({
      id: `project-${p.slug}`,
      label: p.title,
      hint: "Project",
      keywords: [
        p.headline,
        p.summary,
        ...p.domains,
        ...p.stack,
        p.session.decide ?? "",
        p.session.review ?? "",
        p.lookingFor ? `collaborate ${p.lookingFor}` : "",
      ].join(" "),
      href: paths.project(p.slug),
    })),
    ...DOMAINS.filter((d) => projects.some((p) => p.domains.includes(d))).map((d) => ({
      id: `domain-${d}`,
      label: `${d} projects`,
      hint: "Filter",
      keywords: d,
      href: `${paths.projects}?domain=${encodeURIComponent(d)}`,
    })),
    {
      id: "code",
      label: "Open source",
      hint: "Section",
      keywords: `code github libraries ${code.map((c) => c.name).join(" ")}`,
      href: `${paths.projects}#code`,
    },
    ...code.map((c) => ({
      id: `lib-${c.name}`,
      label: c.name,
      hint: "Open source",
      keywords: c.summary,
      href: `${paths.projects}#code`,
    })),
    ...booking.offers.map((o) => {
      const url = bookingUrl(o);
      return {
        id: `offer-${o.slug}`,
        label: `Book: ${o.name}`,
        hint: `${o.duration} · ${formatPrice(o.price)}`,
        keywords: `${o.summary} book session consult`,
        href: url ?? `/#offer-${o.slug}`,
        external: Boolean(url),
      };
    }),
    ...(MCP_URL
      ? [
          {
            id: "mcp",
            label: "Connect your AI assistant (MCP)",
            hint: "For AI agents",
            keywords: "mcp model context protocol claude chatgpt cursor agent",
            href: "/#this-site",
          },
        ]
      : []),
    { id: "github", label: "GitHub", hint: "Elsewhere", keywords: "code repositories open source", href: links.github, external: true },
    { id: "linkedin", label: "LinkedIn", hint: "Elsewhere", keywords: "cv resume experience career", href: links.linkedin, external: true },
    { id: "x", label: "X (Twitter)", hint: "Elsewhere", keywords: "twitter tweets posts", href: links.x, external: true },
    { id: "youtube", label: "YouTube", hint: "Elsewhere", keywords: "videos", href: links.youtube, external: true },
    { id: "coffee", label: "Buy me a coffee", hint: "Elsewhere", keywords: "support tip donate", href: links.coffee, external: true },
    {
      id: "llms",
      label: "llms.txt",
      hint: "This site, for AI assistants",
      keywords: "llm ai machine readable markdown",
      href: `${BASE_PATH}/llms.txt`,
      external: true,
    },
  ];
}

const SUGGESTED_QUESTIONS = [
  "Which projects need collaborators?",
  "What can I book a session about?",
  "Do you offer career sessions?",
];

type Item = { kind: "ask"; question: string } | { kind: "entry"; entry: Entry };

type Turn = { role: "user" | "assistant"; content: string; local?: boolean };

function matches(entry: Entry, query: string) {
  const haystack = `${entry.label} ${entry.hint} ${entry.keywords}`.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => haystack.includes(term));
}

// ── Client-side limits (the Worker enforces the real ones) ─────────────────
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 10;
const SESSION_MAX = 30;
const askTimestamps: number[] = [];
let sessionAskCount = 0;

function rateLimitReason(): string | null {
  if (sessionAskCount >= SESSION_MAX) {
    return "That's the limit for this visit. Refresh the page to keep asking.";
  }
  const now = Date.now();
  while (askTimestamps.length > 0 && now - askTimestamps[0] > RATE_LIMIT_WINDOW_MS) {
    askTimestamps.shift();
  }
  if (askTimestamps.length >= RATE_LIMIT_MAX) {
    return "Slow down: too many questions. Try again in a minute.";
  }
  askTimestamps.push(now);
  sessionAskCount++;
  return null;
}

// ── Streaming answer from the Worker ───────────────────────────────────────
class AskError extends Error {}

const UNAVAILABLE = "The assistant is unavailable right now. The contact form still works.";

async function streamAnswer(
  history: Turn[],
  onText: (text: string) => void,
  signal: AbortSignal,
): Promise<string> {
  if (!PROXY_URL) throw new AskError("The assistant isn't configured on this build.");

  const res = await fetch(PROXY_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      messages: history.map(({ role, content }) => ({ role, content })),
    }),
    signal,
  });
  if (res.status === 429) throw new AskError("Slow down: too many questions. Try again in a minute.");
  if (!res.ok || !res.body) throw new AskError(UNAVAILABLE);

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let text = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data: ")) continue;
      const data = trimmed.slice(6);
      if (data === "[DONE]") return text;
      try {
        const delta = JSON.parse(data).choices?.[0]?.delta?.content;
        if (delta) {
          text += delta;
          onText(text);
        }
      } catch {
        // Skip malformed chunks.
      }
    }
  }
  return text;
}

// ── Answer rendering: markdown links, restricted to http(s) and this site ──
function AnswerText({ text, onInternalLink }: { text: string; onInternalLink: (href: string) => void }) {
  const parts = text.split(/(\[[^\]]+\]\([^)\s]+\))/g);
  return (
    <>
      {parts.map((part, i) => {
        const match = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
        if (!match) return <span key={i}>{part}</span>;
        const [, label, url] = match;
        const internal =
          url === SITE_URL || url.startsWith(`${SITE_URL}/`)
            ? url.slice(SITE_URL.length) || "/"
            : url.startsWith("#")
              ? `/${url}`
              : null;
        if (internal) {
          return (
            <a
              key={i}
              href={internal}
              onClick={(e) => {
                e.preventDefault();
                onInternalLink(internal);
              }}
              className="underline text-white hover:text-brutalist-accent"
            >
              {label}
            </a>
          );
        }
        if (/^https?:\/\//.test(url)) {
          return (
            <a
              key={i}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="underline text-white hover:text-brutalist-accent"
            >
              {label}
            </a>
          );
        }
        return <span key={i}>{label}</span>;
      })}
    </>
  );
}

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projects: ProjectMeta[];
}

export default function CommandPalette({ open, onOpenChange, projects }: CommandPaletteProps) {
  const reduceMotion = useReducedMotion();
  const router = useRouter();
  const pathname = usePathname();
  const entries = useMemo(() => buildEntries(projects), [projects]);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [mode, setMode] = useState<"search" | "answer">("search");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [streaming, setStreaming] = useState("");
  const [loading, setLoading] = useState(false);
  const [followUp, setFollowUp] = useState("");

  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const followUpRef = useRef<HTMLInputElement>(null);
  const answerEndRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const skipRestoreRef = useRef(false);

  const close = useCallback(() => onOpenChange(false), [onOpenChange]);

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open) return;
    restoreFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
      if (!skipRestoreRef.current) restoreFocusRef.current?.focus({ preventScroll: true });
      skipRestoreRef.current = false;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    (mode === "answer" ? followUpRef : inputRef).current?.focus();
  }, [open, mode, loading]);

  useEffect(() => {
    answerEndRef.current?.scrollIntoView({ block: "end" });
  }, [turns, streaming]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const items = useMemo<Item[]>(() => {
    const q = query.trim();
    if (!q) {
      return [
        ...SUGGESTED_QUESTIONS.map((question): Item => ({ kind: "ask", question })),
        ...SECTION_ENTRIES.map((entry): Item => ({ kind: "entry", entry })),
      ];
    }
    return [
      { kind: "ask", question: q },
      ...entries
        .filter((entry) => matches(entry, q))
        .slice(0, 8)
        .map((entry): Item => ({ kind: "entry", entry })),
    ];
  }, [query, entries]);

  const goTo = useCallback(
    (href: string) => {
      skipRestoreRef.current = true;
      close();
      const [pathAndQuery, hash] = href.split("#");
      const withSlash = (p: string) => (p.endsWith("/") ? p : `${p}/`);
      const samePage = !pathAndQuery.includes("?") && withSlash(pathAndQuery || "/") === withSlash(pathname);
      if (samePage && hash) {
        window.setTimeout(() => scrollToId(hash), 0);
        return;
      }
      router.push(href);
    },
    [close, pathname, router],
  );

  const ask = useCallback(
    async (question: string) => {
      const q = question.trim();
      if (!q || loading) return;
      setMode("answer");

      const history: Turn[] = [...turns, { role: "user", content: q }];
      const limited = rateLimitReason();
      if (limited) {
        setTurns([...history, { role: "assistant", content: limited, local: true }]);
        return;
      }

      setTurns(history);
      setLoading(true);
      setStreaming("");
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const sent = history.filter((t) => !t.local).slice(-HISTORY_SENT);
        const answer = await streamAnswer(sent, setStreaming, controller.signal);
        setTurns([
          ...history,
          answer
            ? { role: "assistant", content: answer }
            : { role: "assistant", content: "No answer came back. Try rephrasing, or use the contact form.", local: true },
        ]);
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        const message = err instanceof AskError ? err.message : UNAVAILABLE;
        setTurns([...history, { role: "assistant", content: message, local: true }]);
      } finally {
        setLoading(false);
        setStreaming("");
        abortRef.current = null;
      }
    },
    [loading, turns],
  );

  const select = (item: Item) => {
    if (item.kind === "ask") {
      void ask(item.question);
      return;
    }
    const { entry } = item;
    if (entry.external) {
      window.open(entry.href, "_blank", "noopener,noreferrer");
      return;
    }
    goTo(entry.href);
  };

  const onSearchKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, items.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const item = items[activeIndex];
      if (item) select(item);
    }
  };

  const onDialogKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
      return;
    }
    if (e.key !== "Tab" || !dialogRef.current) return;
    const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
      "a[href], button:not([disabled]), input:not([disabled])",
    );
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const onFollowUp = (e: FormEvent) => {
    e.preventDefault();
    const q = followUp;
    setFollowUp("");
    void ask(q);
  };

  const backToSearch = () => {
    abortRef.current?.abort();
    setMode("search");
  };

  const thinking = loading && !streaming;
  const answering = loading && !!streaming;
  const status = mode === "search" ? "Search or ask" : thinking ? "Thinking…" : answering ? "Answering…" : "Ask";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-1000 flex items-start justify-center px-4 pt-[10vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.15 }}
        >
          <div className="absolute inset-0 bg-black/40" onClick={close} aria-hidden="true" />
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="palette-title"
            onKeyDown={onDialogKeyDown}
            className="relative w-full max-w-2xl border-4 border-black bg-white flex flex-col max-h-[75vh]"
            style={{ boxShadow: "12px 12px 0 #000" }}
            initial={reduceMotion ? false : { y: -12, scale: 0.98 }}
            animate={{ y: 0, scale: 1 }}
            exit={reduceMotion ? undefined : { y: -12, scale: 0.98 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
          >
            <div
              aria-hidden="true"
              className={`absolute -top-11 -left-3 sm:-top-12 sm:-left-7 z-10 w-18 sm:w-20 aspect-square overflow-hidden border-4 border-black bg-white -rotate-6 shadow-[5px_5px_0_#ff0000] ${
                answering ? "animate-talk" : ""
              }`}
            >
              <Caricature
                viewBox={FACE_CROP}
                gaze={thinking ? "think" : "follow"}
                glasses={answering}
                className="block w-full h-full"
              />
            </div>
            <div className="bg-black pl-18 sm:pl-16 pr-4 py-2 flex items-center justify-between shrink-0">
              <h2
                id="palette-title"
                className="font-mono font-bold text-xs uppercase tracking-widest text-white"
              >
                FRANCIS<span className="text-brutalist-accent">_</span>OS · {status}
              </h2>
              <button
                type="button"
                onClick={close}
                className="font-mono text-xs uppercase tracking-widest text-white hover:text-brutalist-accent"
                aria-label="Close"
              >
                Esc
              </button>
            </div>

            {mode === "search" ? (
              <>
                <div className="flex items-center gap-3 border-b-4 border-black px-4 py-3 shrink-0">
                  <span className="font-mono font-bold text-brutalist-accent" aria-hidden="true">
                    &gt;
                  </span>
                  <input
                    ref={inputRef}
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setActiveIndex(0);
                      lookAtCaret(e.target);
                    }}
                    onKeyDown={onSearchKeyDown}
                    placeholder="Search the site or ask a question"
                    aria-label="Search the site or ask a question"
                    role="combobox"
                    aria-expanded="true"
                    aria-controls="palette-results"
                    aria-autocomplete="list"
                    aria-activedescendant={items[activeIndex] ? `palette-item-${activeIndex}` : undefined}
                    autoComplete="off"
                    spellCheck={false}
                    className="flex-1 bg-transparent font-mono text-base outline-hidden placeholder:text-gray-500"
                  />
                </div>
                <ul id="palette-results" role="listbox" aria-label="Results" className="overflow-y-auto py-2">
                  {items.map((item, i) => {
                    const active = i === activeIndex;
                    return (
                      <li
                        key={item.kind === "ask" ? `ask-${item.question}` : item.entry.id}
                        id={`palette-item-${i}`}
                        role="option"
                        aria-selected={active}
                        onMouseMove={() => setActiveIndex(i)}
                        onClick={() => select(item)}
                        className={`mx-2 px-3 py-2 flex items-center justify-between gap-4 cursor-pointer ${
                          active ? "bg-black text-white" : ""
                        }`}
                      >
                        {item.kind === "ask" ? (
                          <span className="flex items-center gap-2 min-w-0">
                            <span className="font-mono font-bold text-brutalist-accent shrink-0">Ask</span>
                            <span className="truncate">{item.question}</span>
                          </span>
                        ) : (
                          <span className="flex items-center gap-2 min-w-0">
                            <span className="truncate font-bold">{item.entry.label}</span>
                            {item.entry.external && <FiArrowUpRight aria-hidden="true" className="shrink-0" />}
                          </span>
                        )}
                        <span
                          className={`font-mono text-xs uppercase tracking-widest shrink-0 ${
                            active ? "text-gray-300" : "text-gray-500"
                          }`}
                        >
                          {item.kind === "ask" ? "AI answer" : item.entry.hint}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </>
            ) : (
              <>
                <div
                  className="flex-1 overflow-y-auto bg-[#0a0a0a] p-4 font-mono text-sm leading-relaxed min-h-48"
                  aria-live="polite"
                >
                  {turns.map((turn, i) =>
                    turn.role === "user" ? (
                      <p key={i} className="text-white mb-3">
                        <span className="text-brutalist-accent font-bold">$</span> {turn.content}
                      </p>
                    ) : (
                      <p key={i} className="text-terminal-green mb-5 whitespace-pre-wrap">
                        <span className="opacity-40">&gt;</span>{" "}
                        <AnswerText text={turn.content} onInternalLink={goTo} />
                      </p>
                    ),
                  )}
                  {loading && (
                    <p className="text-terminal-green mb-5 whitespace-pre-wrap" aria-hidden="true">
                      <span className="opacity-40">&gt;</span>{" "}
                      {streaming && <AnswerText text={streaming} onInternalLink={goTo} />}
                      <span className="animate-pulse">&#9608;</span>
                    </p>
                  )}
                  <div ref={answerEndRef} />
                </div>
                <form
                  onSubmit={onFollowUp}
                  className="border-t-4 border-black flex items-center gap-3 px-4 py-3 shrink-0"
                >
                  <button
                    type="button"
                    onClick={backToSearch}
                    className="font-mono text-xs uppercase tracking-widest border-b-2 border-current hover:text-brutalist-accent shrink-0"
                  >
                    ← Search
                  </button>
                  <input
                    ref={followUpRef}
                    value={followUp}
                    onChange={(e) => {
                      setFollowUp(e.target.value);
                      lookAtCaret(e.target);
                    }}
                    placeholder="Ask a follow-up"
                    aria-label="Ask a follow-up question"
                    disabled={loading}
                    autoComplete="off"
                    className="flex-1 min-w-0 bg-transparent font-mono text-base outline-hidden placeholder:text-gray-500"
                  />
                  <button
                    type="submit"
                    disabled={loading || !followUp.trim()}
                    className="font-mono font-bold text-xs uppercase tracking-widest hover:text-brutalist-accent disabled:opacity-30 shrink-0"
                  >
                    Run
                  </button>
                </form>
              </>
            )}

            <p className="border-t-2 border-black px-4 py-2 font-mono text-[11px] leading-snug text-gray-600 shrink-0">
              Answers come only from what&apos;s published on this site, and can still be wrong. Questions are sent to
              OpenAI; this site doesn&apos;t store them.
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
