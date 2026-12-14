import type { Idea } from "./ideas";

export const selectedWork = [
  {
    slug: "agent-builder",
    domain: "Fold Health · AI workflow design",
    title: "Agent Builder",
    description: "A visual canvas for care teams to design AI voice workflows, inspect safety rules, and undo changes.",
  },
  {
    slug: "worklists",
    domain: "Fold Health · Enterprise workflows",
    title: "Worklists",
    description: "Six clinical workflows, each with its own table, sharing one navigation system and patient identity.",
  },
  {
    slug: "roots-design-system",
    domain: "Banyan Cloud · Design systems",
    title: "Roots Design System",
    description: "A Figma library and React components built on shared tokens, then released as open source.",
  },
] as const;

export type WorkCard = {
  slug: string;
  title: string;
  domain?: string;
  description?: string;
};

export function selectWork(entries: readonly Idea[]): WorkCard[] {
  const available = new Set(entries.map((entry) => entry.slug));
  return selectedWork.filter((entry) => available.has(entry.slug));
}

export function additionalWork(entries: readonly Idea[]): WorkCard[] {
  const featured = new Set<string>(selectedWork.map((entry) => entry.slug));
  return entries.filter((entry) => !featured.has(entry.slug)).map((entry) => ({
    slug: entry.slug,
    title: entry.title.split(/\s+\u2014\s+/).join(": "),
    description: entry.metadata.tagline?.replace(/\s+\u2014\s+/g, ": "),
  }));
}
