"use client";

import { type ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { DOMAINS, type Domain, type ProjectMeta } from "@/content/site";
import ProjectCard from "./ProjectCard";

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`px-3 py-1 border-2 border-brutalist-black font-mono text-xs uppercase tracking-widest ${
        active ? "bg-brutalist-black text-brutalist-white" : "hover:bg-brutalist-black hover:text-brutalist-white"
      }`}
    >
      {children}
    </button>
  );
}

/** The filter chips and grid. Rendered statically (all projects) until the URL filter is read. */
export function ProjectsIndexView({
  projects,
  domain,
  onChange,
}: {
  projects: ProjectMeta[];
  domain: Domain | null;
  onChange?: (domain: Domain | null) => void;
}) {
  const domainsPresent = DOMAINS.filter((d) => projects.some((p) => p.domains.includes(d)));
  const visible = projects.filter((p) => !domain || p.domains.includes(domain));

  return (
    <>
      <div role="group" aria-label="Filter by area" className="flex flex-wrap gap-2 mb-8">
        <FilterChip active={!domain} onClick={() => onChange?.(null)}>
          All areas
        </FilterChip>
        {domainsPresent.map((d) => (
          <FilterChip key={d} active={domain === d} onClick={() => onChange?.(d)}>
            {d}
          </FilterChip>
        ))}
      </div>

      <p className="font-mono text-sm mb-6" aria-live="polite">
        Showing {visible.length} of {projects.length} projects
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {visible.map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </div>
    </>
  );
}

export default function ProjectsIndex({ projects }: { projects: ProjectMeta[] }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const domainParam = searchParams.get("domain");
  const domain = domainParam && (DOMAINS as readonly string[]).includes(domainParam) ? (domainParam as Domain) : null;

  const onChange = (next: Domain | null) => {
    const query = next ? `?domain=${encodeURIComponent(next)}` : "";
    router.replace(`${pathname}${query}`, { scroll: false });
  };

  return <ProjectsIndexView projects={projects} domain={domain} onChange={onChange} />;
}
