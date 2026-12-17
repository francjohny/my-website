"use client";

import { useState } from "react";
import { FiArrowUpRight, FiCheck, FiCopy } from "react-icons/fi";
import { MCP_URL, REPO_URL, thisSite } from "@/content/site";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

function McpConnect({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="border-2 border-brutalist-white p-4 max-w-2xl">
      <p className="terminal-text text-sm mb-2">&gt; Connect your AI assistant over MCP</p>
      <div className="flex items-center gap-3">
        <code className="flex-1 min-w-0 truncate font-mono text-sm text-brutalist-white">{url}</code>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1 border-2 border-brutalist-white px-2 py-1 font-mono text-xs uppercase tracking-widest text-brutalist-white hover:bg-brutalist-white hover:!text-brutalist-black"
        >
          {copied ? <FiCheck aria-hidden="true" /> : <FiCopy aria-hidden="true" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <p className="font-mono text-xs text-brutalist-white mt-2 opacity-70">
        Works in Claude, ChatGPT, Cursor and other clients that accept a remote MCP server URL.
      </p>
    </div>
  );
}

export default function ThisSite() {
  const siteLinks = [
    { label: "llms.txt", href: `${BASE_PATH}/llms.txt` },
    { label: "site.json", href: `${BASE_PATH}/site.json` },
    { label: "Source", href: REPO_URL, external: true },
  ];

  return (
    <section id="this-site" className="pb-24 scroll-mt-28">
      <div className="bg-brutalist-black p-6 sm:p-8">
        <h2 className="terminal-text text-lg font-bold uppercase tracking-widest mb-3">&gt; This site</h2>
        <p className="font-mono text-sm leading-relaxed text-brutalist-white max-w-[75ch] mb-6">{thisSite.summary}</p>
        {MCP_URL && <McpConnect url={MCP_URL} />}
        <ul className="flex flex-wrap gap-6 mt-6 font-mono text-xs uppercase tracking-widest">
          {siteLinks.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="inline-flex items-center gap-1 text-brutalist-white border-b-2 border-current hover:!text-brutalist-accent"
              >
                {link.label}
                {link.external && <FiArrowUpRight aria-hidden="true" />}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
