import fs from "node:fs";
import path from "node:path";
import { Marked } from "marked";
import { parse as parseYaml } from "yaml";
import { DOMAINS, type Domain, type ProjectLink, type ProjectMeta, type ProjectSession } from "./site";

export type Project = ProjectMeta & { body: string; html: string };

const PROJECTS_DIR = path.join(process.cwd(), "content", "projects");
const markdown = new Marked({
  renderer: {
    checkbox: ({ checked }) =>
      `<input type="checkbox" disabled${checked ? " checked" : ""} aria-label="${checked ? "Done" : "To do"}">`,
  },
});

/** Featured projects first, then alphabetical. */
export function getProjects(): Project[] {
  return fs
    .readdirSync(PROJECTS_DIR)
    .filter((file) => file.endsWith(".md") && !file.startsWith("_"))
    .map((file) => parseProject(file, fs.readFileSync(path.join(PROJECTS_DIR, file), "utf8")))
    .sort((a, b) => Number(b.featured) - Number(a.featured) || a.title.localeCompare(b.title));
}

export function getProject(slug: string): Project | undefined {
  return getProjects().find((project) => project.slug === slug);
}

export function toMeta(project: Project): ProjectMeta {
  return {
    slug: project.slug,
    title: project.title,
    headline: project.headline,
    summary: project.summary,
    domains: project.domains,
    featured: project.featured,
    stack: project.stack,
    measuredBy: project.measuredBy,
    lookingFor: project.lookingFor,
    session: project.session,
    links: project.links,
  };
}

function parseProject(file: string, source: string): Project {
  const fail = (message: string): never => {
    throw new Error(`content/projects/${file}: ${message}`);
  };

  const slug = file.replace(/\.md$/, "");
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    fail("file names must be lowercase words joined by hyphens, like my-project.md");
  }

  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return fail("missing frontmatter between --- lines at the top of the file");

  const data = (parseYaml(match[1]) ?? {}) as Record<string, unknown>;

  const text = (key: string): string => {
    const value = data[key];
    if (typeof value !== "string" || !value.trim()) return fail(`"${key}" is required and must be text`);
    return value.trim();
  };
  const optionalText = (key: string): string | undefined =>
    data[key] === undefined || data[key] === null ? undefined : text(key);
  const list = (key: string): string[] => {
    const value = data[key] ?? [];
    if (!Array.isArray(value) || value.some((item) => typeof item !== "string")) {
      return fail(`"${key}" must be a list of text, like [One, Two]`);
    }
    return value as string[];
  };

  const domains = list("domains");
  if (domains.length === 0) fail(`"domains" needs at least one of: ${DOMAINS.join(", ")}`);
  const unknown = domains.filter((d) => !(DOMAINS as readonly string[]).includes(d));
  if (unknown.length > 0) fail(`unknown domain "${unknown.join('", "')}"; use: ${DOMAINS.join(", ")}`);

  const links = data.links ?? [];
  if (
    !Array.isArray(links) ||
    links.some((l) => !l || typeof l.label !== "string" || typeof l.url !== "string")
  ) {
    fail(`"links" must be a list like [{ label: Repo, url: https://... }]`);
  }

  const session = data.session ?? {};
  if (
    typeof session !== "object" ||
    Array.isArray(session) ||
    Object.entries(session).some(([key, text]) => !["decide", "review"].includes(key) || typeof text !== "string" || !text.trim())
  ) {
    fail(`"session" takes "decide" and "review", each a sentence on what the deep dive's memo covers`);
  }

  if (data.featured !== undefined && typeof data.featured !== "boolean") fail(`"featured" must be true or false`);

  const body = match[2].trim();

  return {
    slug,
    title: text("title"),
    headline: text("headline"),
    summary: text("summary"),
    domains: domains as Domain[],
    featured: data.featured === true,
    stack: list("stack"),
    measuredBy: optionalText("measuredBy"),
    lookingFor: optionalText("lookingFor"),
    session: Object.fromEntries(
      Object.entries(session as Record<string, string>).map(([key, text]) => [key, text.trim()]),
    ) as ProjectSession,
    links: links as ProjectLink[],
    body,
    html: markdown.parse(body, { async: false }),
  };
}
