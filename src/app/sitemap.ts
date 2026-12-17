import type { MetadataRoute } from "next";
import { getProjects } from "@/content/projects";
import { SITE_URL, paths } from "@/content/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: `${SITE_URL}/`, lastModified, priority: 1 },
    { url: `${SITE_URL}${paths.projects}`, lastModified, priority: 0.8 },
    ...getProjects().map((project) => ({
      url: `${SITE_URL}${paths.project(project.slug)}`,
      lastModified,
      priority: 0.6,
    })),
  ];
}
