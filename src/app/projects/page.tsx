import { Suspense } from "react";
import type { Metadata } from "next";
import OpenSource from "@/components/OpenSource";
import ProjectsIndex, { ProjectsIndexView } from "@/components/ProjectsIndex";
import { getOpenSource } from "@/content/github";
import { getProjects, toMeta } from "@/content/projects";
import { paths, profile } from "@/content/site";

export const metadata: Metadata = {
  title: `Projects · ${profile.name}`,
  description: `Hard engineering problems ${profile.name} likes to work on, across systems design, cloud, data, distributed systems, algorithms and AI. Book a deep dive on one, or build one with him.`,
  alternates: { canonical: paths.projects },
};

export default async function ProjectsPage() {
  const projects = getProjects().map(toMeta);
  const libraries = await getOpenSource();
  const projectTitles = Object.fromEntries(projects.map((project) => [project.slug, project.title]));

  return (
    <div className="pt-4 pb-24">
      <h1 className="massive-headline mb-8" aria-label="Projects">
        <span aria-hidden="true">
          PROJ<span className="text-brutalist-accent">ECTS</span>
        </span>
      </h1>
      <p className="font-mono text-lg mb-12 max-w-[62ch]">
        Hard engineering problems I like to work on. For each one, you can book a deep dive with me or build it with
        me. Where something is already built, the project links to it.
      </p>

      <Suspense fallback={<ProjectsIndexView projects={projects} domain={null} />}>
        <ProjectsIndex projects={projects} />
      </Suspense>

      <OpenSource libraries={libraries} projectTitles={projectTitles} />
    </div>
  );
}
