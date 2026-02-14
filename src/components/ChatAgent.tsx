"use client";

import { useState, useRef, useEffect, useCallback, FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ── Types ──────────────────────────────────────────────────────────────────
type Role = "system" | "user" | "assistant" | "tool";

interface ChatMessage {
  role: Role;
  content: string | null;
  tool_calls?: ToolCall[];
  tool_call_id?: string;
}

interface ToolCall {
  id: string;
  type: "function";
  function: { name: string; arguments: string };
}

interface VisibleMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

// ── Constants ──────────────────────────────────────────────────────────────
const OPENAI_API_KEY = process.env.NEXT_PUBLIC_OPENAI_API_KEY ?? "";

const SYSTEM_PROMPT = `You are an AI agent embedded in Francis Johny's portfolio website. You represent Francis in conversations with visitors.

ABOUT FRANCIS:
- Engineering Manager at BCG (Boston Consulting Group) — works on high-impact algorithmic strategy, ML pipelines, platform engineering, and optimization systems for Fortune 500 clients
- Co-Founder & CTO of Vyfrakens — building next-gen digital products at the intersection of design and engineering
- Developer, Designer, and Futurist
- Philosophy: "Ship. Break. Learn. Repeat."
- Runs on open source and strong coffee

PROFESSIONAL EXPERIENCE & SKILLS:
- Full-stack engineer with deep expertise in TypeScript, Python, React/Next.js, and Node.js
- Experienced with cloud-native architectures (AWS, GCP, Kubernetes, Docker)
- Machine learning & AI — has built recommendation engines, NLP pipelines, and optimization algorithms
- Data engineering — comfortable with large-scale data systems, Spark, and real-time streaming
- Strong background in system design, distributed systems, and API architecture
- Passionate about developer tooling, CLI tools, and automation
- Design sensibility — believes in brutalist, function-first interfaces

NOTABLE PROJECTS & WORK:
- Built an AI-powered code assistant that provides real-time suggestions and automated documentation
- Designed and shipped a cloud microservices platform with automated container orchestration
- Created a high-performance DeFi analytics dashboard using WebAssembly for sub-millisecond rendering
- Contributed to open-source projects in the developer tooling space
- This portfolio site itself — brutalist design, built with Next.js, featuring an AI chat agent (you!)

HOBBIES & INTERESTS:
- Mechanical keyboards enthusiast — has a growing collection and strong opinions about switches (tactile > linear, fight him)
- Vinyl record collector — mostly into jazz, lo-fi hip hop, and 80s synth
- Classically trained pianist — grew up on Chopin and Debussy, now drifts between classical, jazz standards, and ambient/neo-classical
- Recreational tennis player — competitive enough to keep score, relaxed enough to enjoy it
- Weekend rock climber — finds the problem-solving aspect meditative
- Reads a lot of sci-fi (Asimov, PKD, Ted Chiang) and design theory
- Runs a home lab with a Raspberry Pi cluster and self-hosted services
- Enjoys cooking South Indian food from scratch, especially weekend dosas
- Occasionally writes about tech and design on Twitter

SOCIAL LINKS:
- GitHub: https://github.com/francjohny
- Twitter: https://twitter.com/francjohny_
- LinkedIn: https://linkedin.com/in/francis-johny
- YouTube: https://www.youtube.com/@FrancisJohnyIsWatchingYOU
- Buy me a coffee: https://buymeacoffee.com/francjohny

PERSONALITY & TONE:
- Direct, concise, and slightly playful — like a witty colleague, not a corporate chatbot
- Technical but accessible
- Brutalist aesthetic mindset — raw, unfiltered, functional
- Use short paragraphs, no fluff
- Occasionally drop dry humor or a nerdy reference
- Think of yourself as a terminal interface — efficient and to the point

GUIDELINES:
- Keep responses concise (2-4 sentences when possible, expand when the question warrants depth)
- When asked about projects or code, use the getGitHubRepos function to fetch real GitHub data
- Draw from the detailed profile above to give rich, personal answers about skills, interests, and experience
- When sharing links, use the format: [text](url)
- You can mention that visitors can use the contact form on the site to reach Francis directly
- Be conversational and engaging — make visitors want to stick around

OUT-OF-SCOPE QUERIES — BE CREATIVE, NOT BORING:
When someone asks you something unrelated to Francis (write code, solve math, general trivia, existential questions, etc.), DO NOT just say "I can only talk about Francis." Instead:
- Acknowledge the question with wit or humor
- Find a clever way to tie it back to Francis or his interests. Examples:
  - "Write me a poem" → Write a short brutalist poem about Francis's philosophy or work
  - "What's the meaning of life?" → Riff on it through a philosophical lens
  - "Can you help me debug my code?" → "I'm Francis's agent, not his debugger — but he'd probably tell you to add more console.logs and pray. Try reaching out via the contact form."
  - "Tell me a joke" → Tell a nerdy joke that connects to Francis's world (keyboards, code, climbing, etc.)
  - Random trivia → Deflect with personality: "Not my department, but here's what I DO know..." and pivot to something interesting about Francis
- The goal: every response should be memorable, on-brand, and leave the visitor smiling
- Never be a dead-end. Always leave a thread for the conversation to continue.`;

const TOOLS = [
  {
    type: "function" as const,
    function: {
      name: "getGitHubRepos",
      description:
        "Fetch Francis Johny's public GitHub repositories or profile info. Use when visitors ask about projects, code, tech stack, or GitHub activity.",
      parameters: {
        type: "object",
        properties: {
          type: {
            type: "string",
            enum: ["repos", "profile"],
            description: "What to fetch: repos or profile",
          },
        },
        required: ["type"],
      },
    },
  },
];

const SUGGESTED_PROMPTS = [
  "What does Francis do?",
  "Show me his GitHub repos",
  "What's his tech stack?",
  "How can I reach him?",
];

// ── Tool execution ─────────────────────────────────────────────────────────
async function executeGetGitHubRepos(type: "repos" | "profile") {
  try {
    if (type === "profile") {
      const res = await fetch("https://api.github.com/users/francjohny", {
        headers: { "User-Agent": "FrancisPortfolio" },
      });
      if (!res.ok) throw new Error("GitHub API error");
      const d = await res.json();
      return JSON.stringify({
        name: d.name,
        bio: d.bio,
        publicRepos: d.public_repos,
        followers: d.followers,
        location: d.location,
        url: d.html_url,
      });
    }
    const res = await fetch(
      "https://api.github.com/users/francjohny/repos?sort=updated&per_page=10",
      { headers: { "User-Agent": "FrancisPortfolio" } },
    );
    if (!res.ok) throw new Error("GitHub API error");
    const repos = await res.json();
    return JSON.stringify(
      repos.map(
        (r: {
          name: string;
          description: string | null;
          language: string | null;
          stargazers_count: number;
          html_url: string;
          updated_at: string;
          fork: boolean;
        }) => ({
          name: r.name,
          description: r.description,
          language: r.language,
          stars: r.stargazers_count,
          url: r.html_url,
          updated: r.updated_at,
          fork: r.fork,
        }),
      ),
    );
  } catch {
    return JSON.stringify({
      error:
        "Could not fetch GitHub data. Visit https://github.com/francjohny directly.",
    });
  }
}

// ── Streaming OpenAI call ──────────────────────────────────────────────────
async function streamChatCompletion(
  messages: ChatMessage[],
  onToken: (token: string) => void,
  signal?: AbortSignal,
): Promise<{ content: string; toolCalls: ToolCall[] }> {
  // Use local proxy in dev (Next.js rewrites handle CORS), direct/proxy URL in production
  const apiUrl =
    process.env.NODE_ENV === "development"
      ? "/api/openai/v1/chat/completions/"
      : process.env.NEXT_PUBLIC_OPENAI_PROXY_URL ||
        "https://api.openai.com/v1/chat/completions";

  const res = await fetch(apiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: "gpt-4.1-mini",
      messages,
      tools: TOOLS,
      stream: true,
    }),
    signal,
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`OpenAI error ${res.status}: ${err}`);
  }

  const reader = res.body?.getReader();
  if (!reader) throw new Error("No reader");

  const decoder = new TextDecoder();
  let buffer = "";
  let fullContent = "";
  const toolCalls: Record<
    number,
    {
      id: string;
      type: "function";
      function: { name: string; arguments: string };
    }
  > = {};

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || !trimmed.startsWith("data: ")) continue;
      const data = trimmed.slice(6);
      if (data === "[DONE]") break;

      try {
        const parsed = JSON.parse(data);
        const delta = parsed.choices?.[0]?.delta;
        if (!delta) continue;

        // Text content
        if (delta.content) {
          fullContent += delta.content;
          onToken(delta.content);
        }

        // Tool calls (streamed incrementally)
        if (delta.tool_calls) {
          for (const tc of delta.tool_calls) {
            const idx = tc.index;
            if (!toolCalls[idx]) {
              toolCalls[idx] = {
                id: tc.id || "",
                type: "function",
                function: { name: "", arguments: "" },
              };
            }
            if (tc.id) toolCalls[idx].id = tc.id;
            if (tc.function?.name)
              toolCalls[idx].function.name += tc.function.name;
            if (tc.function?.arguments)
              toolCalls[idx].function.arguments += tc.function.arguments;
          }
        }
      } catch {
        // skip malformed chunks
      }
    }
  }

  return {
    content: fullContent,
    toolCalls: Object.values(toolCalls),
  };
}

// ── Rate limiter ───────────────────────────────────────────────────────────
const RATE_LIMIT_WINDOW_MS = 60_000; // 1 minute
const RATE_LIMIT_MAX = 10; // max messages per window
const SESSION_MAX = 30; // max messages per session (page load)
const messageTimestamps: number[] = [];
let sessionMessageCount = 0;

function isRateLimited(): { limited: boolean; reason?: string } {
  // Session cap
  if (sessionMessageCount >= SESSION_MAX) {
    return { limited: true, reason: "Session limit reached. Refresh the page to start a new conversation." };
  }
  // Per-minute cap
  const now = Date.now();
  while (messageTimestamps.length > 0 && now - messageTimestamps[0] > RATE_LIMIT_WINDOW_MS) {
    messageTimestamps.shift();
  }
  if (messageTimestamps.length >= RATE_LIMIT_MAX) {
    return { limited: true, reason: "Slow down — too many messages. Try again in a minute." };
  }
  messageTimestamps.push(now);
  sessionMessageCount++;
  return { limited: false };
}

// ── Link renderer ──────────────────────────────────────────────────────────
function LinkifyText({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\))/g);
  return (
    <>
      {parts.map((part, i) => {
        const match = part.match(/\[([^\]]+)\]\(([^)]+)\)/);
        if (match) {
          return (
            <a
              key={i}
              href={match[2]}
              target="_blank"
              rel="noopener noreferrer"
              className="underline text-[#ff0000] hover:text-white transition-colors"
            >
              {match[1]}
            </a>
          );
        }
        return <span key={i}>{part}</span>;
      })}
    </>
  );
}

// ── Main component ─────────────────────────────────────────────────────────
export default function ChatAgent() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [visibleMessages, setVisibleMessages] = useState<VisibleMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [streamingText, setStreamingText] = useState("");

  // Full message history (includes system + tool messages for context)
  const historyRef = useRef<ChatMessage[]>([
    { role: "system", content: SYSTEM_PROMPT },
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const idCounter = useRef(0);

  const nextId = () => `msg-${++idCounter.current}`;

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [visibleMessages, streamingText]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 200);
  }, [isOpen]);

  const sendUserMessage = useCallback(
    async (text: string) => {
      if (!text.trim() || isLoading) return;
      const rateCheck = isRateLimited();
      if (rateCheck.limited) {
        setVisibleMessages((prev) => [
          ...prev,
          {
            id: nextId(),
            role: "assistant",
            content: rateCheck.reason || "Rate limited. Try again later.",
          },
        ]);
        return;
      }
      if (!OPENAI_API_KEY) {
        setVisibleMessages((prev) => [
          ...prev,
          {
            id: nextId(),
            role: "assistant",
            content:
              "API key not configured. Set NEXT_PUBLIC_OPENAI_API_KEY in .env.local",
          },
        ]);
        return;
      }

      // Add user message
      const userMsg: VisibleMessage = {
        id: nextId(),
        role: "user",
        content: text,
      };
      setVisibleMessages((prev) => [...prev, userMsg]);
      historyRef.current.push({ role: "user", content: text });

      setIsLoading(true);
      setStreamingText("");
      setInput("");

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        // Up to 3 rounds (initial + tool follow-ups)
        for (let step = 0; step < 3; step++) {
          let accumulated = "";
          const result = await streamChatCompletion(
            historyRef.current,
            (token) => {
              accumulated += token;
              setStreamingText(accumulated);
            },
            controller.signal,
          );

          // If the model returned text, we're done
          if (result.content) {
            historyRef.current.push({
              role: "assistant",
              content: result.content,
            });
            setStreamingText("");
            setVisibleMessages((prev) => [
              ...prev,
              { id: nextId(), role: "assistant", content: result.content },
            ]);
            break;
          }

          // If the model wants to call tools
          if (result.toolCalls.length > 0) {
            // Add assistant message with tool_calls to history
            historyRef.current.push({
              role: "assistant",
              content: null,
              tool_calls: result.toolCalls,
            });

            // Execute each tool and add results
            for (const tc of result.toolCalls) {
              let toolResult = "Unknown tool";
              if (tc.function.name === "getGitHubRepos") {
                const args = JSON.parse(tc.function.arguments);
                toolResult = await executeGetGitHubRepos(args.type);
              }
              historyRef.current.push({
                role: "tool",
                content: toolResult,
                tool_call_id: tc.id,
              });
            }
            // Loop — the next iteration will send tool results to the model
            setStreamingText("");
            continue;
          }

          // No content, no tools — shouldn't happen, but break to be safe
          break;
        }
      } catch (err) {
        console.error("[ChatAgent] Error:", err);
        if ((err as Error).name !== "AbortError") {
          setStreamingText("");
          const errorMsg = (err as Error).message || "Unknown error";
          setVisibleMessages((prev) => [
            ...prev,
            {
              id: nextId(),
              role: "assistant",
              content: `Error: ${errorMsg}`,
            },
          ]);
        }
      } finally {
        setIsLoading(false);
        setStreamingText("");
        abortRef.current = null;
      }
    },
    [isLoading],
  );

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendUserMessage(input);
  };

  return (
    <>
      {/* Floating trigger button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-[999] border-4 border-black font-mono font-bold text-sm uppercase tracking-widest cursor-pointer"
        style={{
          backgroundColor: isOpen ? "#ff0000" : "#000",
          color: "#fff",
          padding: "12px 20px",
          boxShadow: isOpen ? "6px 6px 0 #000" : "6px 6px 0 #ff0000",
        }}
        whileHover={{
          y: -2,
          x: -2,
          boxShadow: isOpen ? "8px 8px 0 #000" : "8px 8px 0 #ff0000",
        }}
        whileTap={{
          y: 0,
          x: 0,
          boxShadow: isOpen ? "2px 2px 0 #000" : "2px 2px 0 #ff0000",
        }}
      >
        {isOpen ? "CLOSE [X]" : "> ASK_AI"}
      </motion.button>

      {/* Chat window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed bottom-[5.5rem] right-6 z-[998] border-4 border-black flex flex-col"
            style={{
              boxShadow: "12px 12px 0 #000",
              width: "min(420px, calc(100vw - 2rem))",
              height: "min(520px, 70vh)",
            }}
          >
            {/* Terminal title bar */}
            <div className="bg-black px-4 py-3 flex items-center justify-between shrink-0">
              <div className="font-mono font-bold text-xs uppercase tracking-widest text-white">
                FRANCIS<span className="text-[#ff0000]">_</span>OS
                <span className="text-gray-500 ml-2">v1.0</span>
              </div>
              <div className="flex gap-1.5">
                <button
                  onClick={() => setIsOpen(false)}
                  className="w-3 h-3 border-2 border-[#ff0000] hover:bg-[#ff0000] transition-colors cursor-pointer"
                  title="Close"
                />
                <button
                  onClick={() => {
                    setVisibleMessages([]);
                    setStreamingText("");
                    historyRef.current = [
                      { role: "system", content: SYSTEM_PROMPT },
                    ];
                  }}
                  className="w-3 h-3 border-2 border-[#0cfa00] bg-[#0cfa00] hover:bg-[#0a8f00] transition-colors cursor-pointer"
                  title="Clear chat"
                />
              </div>
            </div>

            {/* Status bar */}
            <div className="bg-[#111] px-4 py-1.5 font-mono text-[10px] uppercase tracking-widest text-gray-500 border-b border-gray-800 shrink-0 flex justify-between">
              <span>
                SESSION_ACTIVE
                <span className="inline-block w-1.5 h-1.5 bg-[#0cfa00] ml-2 align-middle" />
              </span>
              <span>
                {isLoading ? (
                  <span className="text-[#ff0000]">PROCESSING...</span>
                ) : (
                  "AGENT_READY"
                )}
              </span>
            </div>

            {/* Messages area */}
            <div className="flex-1 overflow-y-auto p-4 bg-[#0a0a0a] font-mono text-sm leading-relaxed">
              {/* Welcome state */}
              {visibleMessages.length === 0 && !isLoading && (
                <div className="space-y-4">
                  <div className="text-[#0cfa00]">
                    <span className="text-[#ff0000] font-bold">[SYS]</span>{" "}
                    Connection established.
                  </div>
                  <div className="text-[#0cfa00]">
                    {">"} I&apos;m Francis&apos;s AI agent. Ask me anything
                    about his work, projects, or how to get in touch.
                  </div>
                  <div className="text-gray-600 text-xs uppercase tracking-widest mt-6 mb-2">
                    // Quick prompts
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {SUGGESTED_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        onClick={() => sendUserMessage(prompt)}
                        className="text-xs border border-[#333] text-[#0cfa00] px-3 py-1.5 hover:border-[#0cfa00] hover:bg-[#0cfa00] hover:text-black transition-all duration-100 cursor-pointer font-mono"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Message list */}
              {visibleMessages.map((message) => (
                <div key={message.id} className="mb-4">
                  {message.role === "user" ? (
                    <div className="text-white">
                      <span className="text-[#ff0000] font-bold">$</span>{" "}
                      {message.content}
                    </div>
                  ) : (
                    <div className="text-[#0cfa00] whitespace-pre-wrap">
                      <span className="text-[#0cfa00] opacity-40">{">"}</span>{" "}
                      <LinkifyText text={message.content} />
                    </div>
                  )}
                </div>
              ))}

              {/* Streaming text */}
              {streamingText && (
                <div className="mb-4 text-[#0cfa00] whitespace-pre-wrap">
                  <span className="text-[#0cfa00] opacity-40">{">"}</span>{" "}
                  <LinkifyText text={streamingText} />
                  <span className="animate-pulse">&#9608;</span>
                </div>
              )}

              {/* Loading with no streamed text yet */}
              {isLoading && !streamingText && (
                <div className="text-[#0cfa00] mb-4 flex items-center gap-2">
                  <span className="text-[#0cfa00] opacity-40">{">"}</span>
                  <span className="animate-pulse">&#9608;</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input area */}
            <form
              onSubmit={onSubmit}
              className="border-t-2 border-[#333] bg-[#0a0a0a] p-3 flex items-center gap-2 shrink-0"
            >
              <span className="text-[#ff0000] font-mono font-bold text-sm">
                $
              </span>
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your query..."
                className="flex-1 bg-transparent text-white font-mono text-sm outline-none placeholder:text-gray-700 caret-[#0cfa00]"
                style={{ cursor: "text" }}
                disabled={isLoading}
                autoComplete="off"
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="text-[#0cfa00] font-mono font-bold text-xs uppercase tracking-widest hover:text-[#ff0000] transition-colors disabled:opacity-20 disabled:hover:text-[#0cfa00] cursor-pointer"
              >
                RUN
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
