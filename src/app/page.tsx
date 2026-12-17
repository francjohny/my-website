import About from "@/components/About";
import FeaturedProjects from "@/components/FeaturedProjects";
import Consult from "@/components/Consult";
import Contact from "@/components/Contact";
import ThisSite from "@/components/ThisSite";
import { getProjects, toMeta } from "@/content/projects";
import { DOMAINS } from "@/content/site";

export default function Home() {
  const projects = getProjects().map(toMeta);
  const featured = projects.filter((project) => project.featured);
  const domains = DOMAINS.map((name) => ({
    name,
    count: projects.filter((project) => project.domains.includes(name)).length,
  })).filter((domain) => domain.count > 0);

  return (
    <>
      <About />
      <FeaturedProjects
        projects={featured.length > 0 ? featured : projects.slice(0, 4)}
        total={projects.length}
        domains={domains}
      />
      <Consult />
      <Contact />
      <ThisSite />
    </>
  );
}
