"use client";

import { useState, useEffect, useRef, FormEvent } from "react";
import { CONTACT_PREFILL_EVENT, takePendingContact } from "@/utils/contact";

const WORKER_URL = process.env.NEXT_PUBLIC_OPENAI_PROXY_URL ?? "";
const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";
const TURNSTILE_SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

function contactUrl(): string {
  try {
    return WORKER_URL ? new URL("/contact", WORKER_URL).toString() : "";
  } catch {
    return "";
  }
}

type Turnstile = {
  render: (container: HTMLElement, options: Record<string, unknown>) => string;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

// Spam checks, repeated on the worker. Bots fill every field and submit instantly; people rarely send more than a few links.
const MIN_FILL_MS = 3000;
const MIN_MESSAGE_CHARS = 20;
const MAX_LINKS = 3;
const MAX_LENGTH = { name: 100, email: 254, message: 5000 };

const SERVER_ERRORS: Record<string, string> = {
  rate_limited: "ERROR: TOO MANY MESSAGES. TRY AGAIN IN A MINUTE",
  verification_failed: "ERROR: COULDN'T CONFIRM YOU'RE HUMAN. TRY AGAIN",
  too_many_links: `ERROR: TOO MANY LINKS. ${MAX_LINKS} AT MOST`,
  invalid: "ERROR: CHECK YOUR NAME, EMAIL AND MESSAGE",
};

export default function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [formStatus, setFormStatus] = useState<{
    type: "success" | "error" | null;
    message: string;
  }>({ type: null, message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [token, setToken] = useState("");
  const nameRef = useRef<HTMLInputElement>(null);
  const turnstileRef = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const openedAt = useRef(0);
  const prefilled = useRef<string | null>(null);

  useEffect(() => {
    openedAt.current = Date.now();
  }, []);

  // Load Turnstile only when the form is about to scroll into view.
  useEffect(() => {
    const container = turnstileRef.current;
    if (!TURNSTILE_SITE_KEY || !container) return;
    let cancelled = false;

    const render = () => {
      if (cancelled || widgetId.current || !window.turnstile) return;
      widgetId.current = window.turnstile.render(container, {
        sitekey: TURNSTILE_SITE_KEY,
        action: "contact",
        appearance: "interaction-only",
        callback: (value: string) => setToken(value),
        "expired-callback": () => setToken(""),
        "error-callback": () => setToken(""),
      });
    };

    const load = () => {
      if (window.turnstile) return render();
      let script = document.querySelector<HTMLScriptElement>(`script[src="${TURNSTILE_SCRIPT}"]`);
      if (!script) {
        script = document.createElement("script");
        script.src = TURNSTILE_SCRIPT;
        script.async = true;
        document.head.appendChild(script);
      }
      script.addEventListener("load", render, { once: true });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          load();
        }
      },
      { rootMargin: "600px" },
    );
    observer.observe(container);

    return () => {
      cancelled = true;
      observer.disconnect();
      if (widgetId.current) window.turnstile?.remove(widgetId.current);
      widgetId.current = null;
    };
  }, []);

  useEffect(() => {
    const prefill = (message: string) => {
      prefilled.current = message;
      setFormData((current) => ({ ...current, message }));
      setFormStatus({ type: null, message: "" });
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      document
        .getElementById("contact")
        ?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      nameRef.current?.focus({ preventScroll: true });
    };
    const onPrefill = (e: Event) => prefill((e as CustomEvent<string>).detail);
    const pending = takePendingContact();
    if (pending) prefill(pending);
    window.addEventListener(CONTACT_PREFILL_EVENT, onPrefill);
    return () => window.removeEventListener(CONTACT_PREFILL_EVENT, onPrefill);
  }, []);

  const reject = (message: string) => setFormStatus({ type: "error", message });

  const clearForm = () => {
    setFormData({ name: "", email: "", message: "" });
    setHoneypot("");
    prefilled.current = null;
  };

  const handleFormSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormStatus({ type: null, message: "" });

    const name = formData.name.trim();
    const email = formData.email.trim();
    const message = formData.message.trim();

    // Only bots fill the hidden field. Pretend it worked so they don't adapt.
    if (honeypot) {
      setFormStatus({ type: "success", message: "MESSAGE TRANSMITTED SUCCESSFULLY" });
      clearForm();
      return;
    }

    if (!name || !email || !message) return reject("ERROR: INCOMPLETE DATA SUBMISSION");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reject("ERROR: INVALID EMAIL FORMAT");
    if (prefilled.current !== null && message === prefilled.current.trim()) {
      return reject("ERROR: ADD A FEW LINES TO YOUR MESSAGE");
    }
    if (message.length < MIN_MESSAGE_CHARS) return reject("ERROR: TELL ME A LITTLE MORE, A SENTENCE OR TWO");
    if ((message.match(/https?:\/\/|www\./gi) ?? []).length > MAX_LINKS) {
      return reject(`ERROR: TOO MANY LINKS. ${MAX_LINKS} AT MOST`);
    }
    if (Date.now() - openedAt.current < MIN_FILL_MS) return reject("ERROR: TOO FAST. CHECK YOUR MESSAGE AND SEND AGAIN");

    const url = contactUrl();
    if (!url || !TURNSTILE_SITE_KEY) return reject("ERROR: CONTACT FORM NOT CONFIGURED");
    if (!token) return reject("ERROR: STILL CHECKING YOU'RE NOT A BOT. TRY AGAIN IN A MOMENT");

    setIsSubmitting(true);
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message, website: honeypot, token }),
      });
      if (res.ok) {
        setFormStatus({ type: "success", message: "MESSAGE TRANSMITTED SUCCESSFULLY" });
        clearForm();
      } else {
        const { error } = (await res.json().catch(() => ({}))) as { error?: string };
        reject(SERVER_ERRORS[error ?? ""] ?? "TRANSMISSION FAILURE: RETRY LATER");
      }
    } catch {
      reject("TRANSMISSION FAILURE: RETRY LATER");
    } finally {
      setIsSubmitting(false);
      // Turnstile tokens are single-use.
      setToken("");
      if (widgetId.current) window.turnstile?.reset(widgetId.current);
    }
  };

  return (
    <section id="contact" className="py-32 scroll-mt-28">
      <div
        className="brutalist-container"
        style={{ backgroundColor: "#fff", padding: "clamp(1.5rem, 4vw, 3rem)" }}
      >
        <h2 className="massive-headline mb-20" style={{ color: "#000" }} aria-label="Contact">
          <span aria-hidden="true">
            <span className="broken-text" style={{ color: "#ff0000" }}>
              CONT
            </span>
            <span className="text-brutalist-black">ACT</span>
          </span>
        </h2>

        <div className="brutalist-grid">
          <div className="col-span-12 lg:col-span-6 mb-8 lg:mb-0">
            <p className="text-xl mb-8 font-mono">
              Let&apos;s{" "}
              <span className="strikethrough" aria-hidden="true">
                talk
              </span>{" "}
              <span className="text-brutalist-accent">COLLABORATE</span>. Send
              me a message and I&apos;ll respond as soon as possible.
            </p>
          </div>

          <div className="col-span-12 lg:col-span-6">
            <form onSubmit={handleFormSubmit} className="space-y-6">
              <div className="absolute left-[-10000px] w-px h-px overflow-hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website (leave this empty)</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>
              <div>
                <label
                  htmlFor="contact-name"
                  className="block uppercase tracking-widest font-bold mb-2"
                >
                  Name<span className="text-brutalist-accent">.</span>
                </label>
                <input
                  ref={nameRef}
                  id="contact-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  maxLength={MAX_LENGTH.name}
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="brutalist-input"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="contact-email"
                  className="block uppercase tracking-widest font-bold mb-2"
                >
                  Email<span className="text-brutalist-accent">.</span>
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  maxLength={MAX_LENGTH.email}
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="brutalist-input"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="contact-message"
                  className="block uppercase tracking-widest font-bold mb-2"
                >
                  Message<span className="text-brutalist-accent">.</span>
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  value={formData.message}
                  onChange={(e) =>
                    setFormData({ ...formData, message: e.target.value })
                  }
                  rows={5}
                  maxLength={MAX_LENGTH.message}
                  className="brutalist-input"
                  required
                />
              </div>
              <div ref={turnstileRef} />
              <button
                type="submit"
                disabled={isSubmitting}
                className="brutalist-button w-full hover:bg-brutalist-accent hover:text-brutalist-white transition-colors"
              >
                {isSubmitting ? "PROCESSING..." : "SEND MESSAGE"}
              </button>
              <div role="status" aria-live="polite">
                {formStatus.message && (
                  <div
                    className={`p-4 font-mono ${
                      formStatus.type === "success"
                        ? "bg-brutalist-black text-terminal-green"
                        : "bg-brutalist-accent text-brutalist-white"
                    }`}
                  >
                    {formStatus.message}
                  </div>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
