import type { Idea } from "./ideas";
import { renderMarkdown } from "./markdown";

// The approved portfolio release was built against an older CMS snapshot.
// Reconcile only the released pages, without changing the rest of the CMS.
// A newer published CMS record wins and resumes editing there.
const RELEASED_AT = Date.parse("2026-12-14T12:39:10Z");

const refreshedCases = [
  "agent-builder", "worklists", "hcc-coding", "email-builder",
  "roots-design-system", "fold-rule-builder", "posture-canvas",
];
const refreshedProjects = ["plastic", "writrpro", "jobstax", "mantel", "guesswork", "midi-mapper", "quizdash"];
const newProjects = ["mantel", "guesswork", "midi-mapper", "quizdash"];

type VersionedPage = { slug: string; updated?: string; sourceUpdatedAt?: string };

export function reconcilePortfolioRelease<T extends VersionedPage>(
  published: readonly T[],
  repository: readonly T[],
  collection: "cases" | "projects",
  merge: (replacement: T, published: T) => T = (replacement) => replacement,
): T[] {
  const selected = new Set(collection === "cases" ? refreshedCases : refreshedProjects);
  const additions = collection === "projects" ? newProjects : [];
  const local = new Map(repository.filter((entry) => selected.has(entry.slug)).map((entry) => [entry.slug, entry]));
  const seen = new Set(published.map((entry) => entry.slug));
  const result = published.map((entry) => {
    const replacement = local.get(entry.slug);
    if (!replacement) return entry;
    const newer = [entry.updated, entry.sourceUpdatedAt].some((value) => value && Date.parse(value) > RELEASED_AT);
    return newer || entry === replacement ? entry : merge(replacement, entry);
  });
  for (const slug of additions) {
    const entry = local.get(slug);
    if (entry && !seen.has(slug)) result.push(entry);
  }
  return result;
}

// The Agent Builder copy is maintained in the repo, but its existing assets can
// live only in a published CMS entry. Keep those assets without reverting copy.
export function keepPublishedCaseVisuals(replacement: Idea, published: Idea): Idea {
  if (replacement.slug !== "agent-builder") return replacement;
  const hero = published.metadata.hero ?? published.thumbnail ?? replacement.metadata.hero;
  const photos = published.metadata.photos?.length ? published.metadata.photos : replacement.metadata.photos;
  const seen = new Set([hero, ...(photos ?? []).map(({ src }) => src)].map((src) => src?.replace(/&/g, "&amp;")));
  const inline = [...renderMarkdown(published.markdownContent).matchAll(/<img\s[^>]*\bsrc="([^"]+)"[^>]*>/gi)]
    .flatMap(([tag, src]) => {
      if (seen.has(src) || /(?:picsum\.photos\/|\/images\/case-studies\/[^/]+-annotated\.svg(?:[?#]|$))/i.test(src)) return [];
      seen.add(src);
      return [tag];
    });
  return {
    ...replacement,
    thumbnail: hero,
    metadata: { ...replacement.metadata, hero, photos },
    markdownContent: inline.length
      ? replacement.markdownContent.replace("## Screens\n", `## Screens\n\n${inline.join("\n\n")}\n`)
      : replacement.markdownContent,
  };
}
