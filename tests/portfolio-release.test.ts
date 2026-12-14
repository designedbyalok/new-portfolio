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
