import { GITHUB_TOPIC, GITHUB_USER, code, type Library } from "./site";

type SearchResponse = {
  items?: { name: string; description: string | null; html_url: string; fork: boolean }[];
};

// Repos tagged with the GITHUB_TOPIC topic. Returns [] on any failure so offline builds still succeed.
async function getTopicRepos() {
  try {
    const query = encodeURIComponent(`user:${GITHUB_USER} topic:${GITHUB_TOPIC}`);
    const res = await fetch(`https://api.github.com/search/repositories?q=${query}&sort=updated&per_page=50`, {
      headers: { Accept: "application/vnd.github+json" },
      next: { revalidate: 3600 },
    });
    if (!res.ok) return [];
    const data = (await res.json()) as SearchResponse;
    return (data.items ?? []).filter((repo) => !repo.fork);
  } catch {
    return [];
  }
}

/** Published repos first, then libraries that don't have a published repo yet. */
export async function getOpenSource(): Promise<Library[]> {
  const repos = await getTopicRepos();
  const published: Library[] = repos.map((repo) => {
    const planned = code.find((lib) => lib.name === repo.name);
    return {
      name: repo.name,
      summary: repo.description ?? planned?.summary ?? "",
      project: planned?.project,
      url: repo.html_url,
    };
  });
  const unpublished = code.filter((lib) => !repos.some((repo) => repo.name === lib.name));
  return [...published, ...unpublished];
}
