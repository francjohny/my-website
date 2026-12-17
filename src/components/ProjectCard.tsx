import Link from "next/link";
import { paths, type ProjectMeta } from "@/content/site";

export default function ProjectCard({ project }: { project: ProjectMeta }) {
  const href = paths.project(project.slug);

  return (
    <article className="brutalist-container flex flex-col" style={{ padding: "2rem" }}>
      <p className="font-mono text-xs uppercase tracking-widest mb-4">
        <span className="font-bold text-brutalist-accent">{project.title}</span>
        {" · "}
        {project.domains.join(" · ")}
      </p>
      <h3 className="text-2xl font-black uppercase leading-tight mb-3">
        <Link href={href} className="hover:text-brutalist-accent">
          {project.headline}
        </Link>
      </h3>
      <p className="font-mono text-sm leading-relaxed mb-6">{project.summary}</p>
      <ul className="flex flex-wrap gap-2 mb-6" aria-label="Stack">
        {project.stack.map((tech) => (
          <li key={tech} className="px-2 py-1 text-xs border-2 border-brutalist-black">
            {tech}
          </li>
        ))}
      </ul>
      <Link
        href={href}
        aria-label={`Read more about ${project.title}`}
        className="mt-auto self-start uppercase font-bold tracking-widest border-b-2 border-current hover:text-brutalist-accent"
      >
        Read more →
      </Link>
    </article>
  );
}
