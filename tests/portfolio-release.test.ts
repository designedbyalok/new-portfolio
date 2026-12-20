import { describe, expect, test } from "bun:test";
import { reconcilePortfolioRelease } from "../src/lib/portfolio-release";

const page = (slug: string, body: string, updated?: string, sourceUpdatedAt?: string) =>
  ({ slug, body, updated, sourceUpdatedAt });
const old = "2026-12-14T09:00:00Z";
const newer = "2026-12-15T09:00:00Z";

describe("published portfolio release", () => {
  test("replaces only stale named pages, preserving CMS order and unrelated pages", () => {
    const cms = [page("worklists", "old", old), page("company", "CMS", old), page("agent-builder", "old")];
    const local = [page("agent-builder", "new"), page("worklists", "new"), page("company", "local")];
    expect(reconcilePortfolioRelease(cms, local, "cases")).toEqual([local[1], cms[1], local[0]]);
  });
  test("preserves newer CMS edits, including a distinct edit timestamp", () => {
    const published = [page("plastic", "recent CMS", newer), page("writrpro", "edited", old, newer)];
    expect(reconcilePortfolioRelease(published, [page("plastic", "repo"), page("writrpro", "repo")], "projects")).toEqual(published);
  });
  test("introduces only named new projects, without duplicate slugs or restoring missing old cases", () => {
    const published = [page("mantel", "new CMS", newer)];
    const local = [page("mantel", "repo"), page("guesswork", "repo"), page("midi-mapper", "repo"), page("jobstax", "repo"), page("hcc-coding", "repo")];
    expect(reconcilePortfolioRelease(published, local, "projects")).toEqual([published[0], local[1], local[2]]);
    expect(reconcilePortfolioRelease([], local, "cases")).toEqual([]);
  });
});

test("keeps the Agent Builder’s previously published visuals without reinstating stale copy", async () => {
  const { keepPublishedCaseVisuals } = await import("../src/lib/portfolio-release");
  const base = {
    slug: "agent-builder", title: "Agent Builder", description: "", collection: "ideas",
    metadata: { tagline: "", period: "", idea: "", problem: "", solution: "", whyUnique: "" },
    markdownContent: "New copy.\n\n## Screens\n\nDetails.",
  };
  const cms = {
    ...base,
    metadata: { ...base.metadata, hero: "/canvas.webp", photos: [{ src: "/config.webp", caption: "Configuration" }] },
    markdownContent: "Stale copy.\n\n![Analytics](/analytics.webp)\n\n![](/canvas.webp)\n\n![](/images/case-studies/agent-builder-annotated.svg)\n\n<img onerror='x' src='/detail.webp'>",
  };
  const [page] = reconcilePortfolioRelease([cms], [base], "cases", keepPublishedCaseVisuals);
  expect(page.thumbnail).toBe("/canvas.webp");
  expect(page.metadata.photos).toEqual(cms.metadata.photos);
  expect(page.markdownContent).toContain('src="/analytics.webp"');
  expect(page.markdownContent).toContain('src="/detail.webp"');
  for (const removed of ["Stale copy", "/canvas.webp", "-annotated.svg", "onerror"]) {
    expect(page.markdownContent).not.toContain(removed);
  }
});
