import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FiArrowUpRight } from "react-icons/fi";
import ProjectActions from "@/components/ProjectActions";
import { getProject, getProjects } from "@/content/projects";
import { paths, profile } from "@/content/site";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getProjects().map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  return {
    title: `${project.headline} · ${profile.name}`,
    description: project.summary,
    alternates: { canonical: paths.project(project.slug) },
    openGraph: { title: project.headline, description: project.summary, url: paths.project(project.slug) },
  };
}

export default async function ProjectPage({ params }: Params) {
  const project = getProject((await params).slug);
  if (!project) notFound();

  return (
    <article className="pt-4 pb-24">
      <Link
        href={paths.projects}
        className="font-mono text-sm uppercase tracking-widest border-b-2 border-current hover:text-brutalist-accent"
      >
        ← All projects
      </Link>

      <div className="brutalist-container mt-8" style={{ padding: "clamp(1.5rem, 4vw, 3rem)" }}>
        <p className="font-mono text-xs uppercase tracking-widest mb-6">
          <span className="font-bold text-brutalist-accent">{project.title}</span>
          {" · "}
          {project.domains.join(" · ")}
        </p>
        <h1 className="massive-headline mb-6" style={{ fontSize: "clamp(2.25rem, 6vw, 5rem)", lineHeight: 0.92 }}>
          {project.headline}
        </h1>
        <p className="text-xl sm:text-2xl font-bold leading-snug mb-10 max-w-[50ch]">{project.summary}</p>

        <div
          className="prose prose-lg max-w-[75ch] text-brutalist-black prose-headings:font-black prose-headings:uppercase prose-headings:tracking-tight prose-a:text-brutalist-accent prose-li:marker:text-brutalist-accent"
          dangerouslySetInnerHTML={{ __html: project.html }}
        />

        <ul className="flex flex-wrap gap-2 mt-10" aria-label="Stack">
          {project.stack.map((tech) => (
            <li key={tech} className="px-2 py-1 text-xs border-2 border-brutalist-black">
              {tech}
            </li>
          ))}
        </ul>

        {project.links.length > 0 && (
          <ul className="flex flex-wrap gap-6 mt-8">
            {project.links.map((link) => (
              <li key={link.url}>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 uppercase font-bold tracking-widest border-b-2 border-current hover:text-brutalist-accent"
                >
                  {link.label}
                  <FiArrowUpRight aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>

      <ProjectActions
        project={{
          title: project.title,
          headline: project.headline,
          lookingFor: project.lookingFor,
          session: project.session,
        }}
      />
    </article>
  );
}
