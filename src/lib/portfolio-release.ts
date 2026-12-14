// The approved portfolio release was built against an older CMS snapshot.
// Reconcile only the released pages, without changing the rest of the CMS.
// A newer published CMS record wins and resumes editing there.
const RELEASED_AT = Date.parse("2026-12-14T12:39:10Z");

const refreshedCases = [
  "agent-builder", "worklists", "hcc-coding", "email-builder",
  "roots-design-system", "fold-rule-builder", "posture-canvas",
];
const refreshedProjects = ["plastic", "writrpro", "jobstax", "mantel", "guesswork", "midi-mapper"];
const newProjects = ["mantel", "guesswork", "midi-mapper"];

type VersionedPage = { slug: string; updated?: string; sourceUpdatedAt?: string };

export function reconcilePortfolioRelease<T extends VersionedPage>(
  published: readonly T[],
  repository: readonly T[],
  collection: "cases" | "projects",
): T[] {
  const selected = new Set(collection === "cases" ? refreshedCases : refreshedProjects);
  const additions = collection === "projects" ? newProjects : [];
  const local = new Map(repository.filter((entry) => selected.has(entry.slug)).map((entry) => [entry.slug, entry]));
  const seen = new Set(published.map((entry) => entry.slug));
  const result = published.map((entry) => {
    const replacement = local.get(entry.slug);
    if (!replacement) return entry;
    const newer = [entry.updated, entry.sourceUpdatedAt].some((value) => value && Date.parse(value) > RELEASED_AT);
    return newer ? entry : replacement;
  });
  for (const slug of additions) {
    const entry = local.get(slug);
    if (entry && !seen.has(slug)) result.push(entry);
  }
  return result;
}
