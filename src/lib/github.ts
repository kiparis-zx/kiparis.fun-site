import snapshot from "./projects.json";
export type Repo = {
  id: number;
  archived: boolean;
  name: string;
  owner: string;
  description: string | null;
  language: string | null;
  stars: number;
  forks: number;
  url: string;
  homepage: string | null;
  updatedAt: string;
  topics: string[];
};

const ACCOUNTS = ["kiparis-zx", "Corrupted-Code"];

type GithubRepo = Pick<
  Repo,
  "id" | "name" | "description" | "language" | "homepage" | "topics"
> & {
  fork: boolean;
  archived: boolean;
  stargazers_count: number;
  forks_count: number;
  html_url: string;
  pushed_at: string | null;
  updated_at: string;
};

async function fetchAccount(user: string): Promise<Repo[]> {
  const all: Repo[] = [];
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
  };

  const res = await fetch(
    `https://api.github.com/users/${user}/repos?per_page=100&sort=updated`,
    { headers, signal: AbortSignal.timeout(8000) },
  );
  if (!res.ok) throw new Error("GitHub HTTP " + res.status);
  const data = (await res.json()) as GithubRepo[];
  for (const r of data) {
    if (r.fork) continue;
    all.push({
      id: r.id,
      archived: r.archived,
      name: r.name,
      owner: user,
      description: r.description,
      language: r.language,
      stars: r.stargazers_count ?? 0,
      forks: r.forks_count ?? 0,
      url: r.html_url,
      homepage: r.homepage || null,
      updatedAt: r.pushed_at ?? r.updated_at,
      topics: r.topics ?? [],
    });
  }

  return all;
}

export async function getRepos() {
  const results = await Promise.allSettled(ACCOUNTS.map(fetchAccount));
  const repos = results.flatMap<Repo>((result, index) =>
    result.status === "fulfilled"
      ? result.value
      : snapshot.filter((repo) => repo.owner === ACCOUNTS[index]),
  );
  return {
    repos: repos.sort(
      (a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt),
    ),
    incomplete: results.some((result) => result.status === "rejected"),
  };
}
