import Link from "next/link";
import { paths, type Domain, type ProjectMeta } from "@/content/site";
import ProjectCard from "./ProjectCard";

type Props = {
  projects: ProjectMeta[];
  total: number;
  domains: { name: Domain; count: number }[];
};

export default function FeaturedProjects({ projects, total, domains }: Props) {
  return (
    <section id="projects" className="py-24 scroll-mt-28">
      <h2 className="massive-headline mb-8 text-4xl" aria-label="Projects">
        <span aria-hidden="true">
          PROJ<span className="text-brutalist-accent">ECTS</span>
        </span>
      </h2>
      <p className="font-mono text-lg mb-8 max-w-[62ch]">
        Hard engineering problems I want to work on, across the stack. For each one, you can book a deep dive with me
        or build it with me.
      </p>

      <ul className="flex flex-wrap gap-2 mb-12" aria-label="Browse projects by area">
        {domains.map((domain) => (
          <li key={domain.name}>
            <Link
              href={`${paths.projects}?domain=${encodeURIComponent(domain.name)}`}
              className="inline-block px-3 py-1 border-2 border-brutalist-black font-mono text-xs uppercase tracking-widest hover:bg-brutalist-black hover:text-brutalist-white"
            >
              {domain.name} · {domain.count}
            </Link>
          </li>
        ))}
      </ul>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {projects.map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </div>

      <Link href={paths.projects} className="brutalist-button inline-block mt-8">
        All {total} projects
      </Link>
    </section>
  );
}
