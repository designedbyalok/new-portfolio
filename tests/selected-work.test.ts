import { expect, test } from "bun:test";
import type { Idea } from "../src/lib/ideas";
import { additionalWork, selectWork } from "../src/lib/selected-work";

const entry = (slug: string, title = slug, tagline = "") => ({
  slug, title, collection: "ideas", markdownContent: "", description: tagline,
  metadata: { tagline, period: "", idea: "", problem: "", solution: "", whyUnique: "" },
}) satisfies Idea;

test("ranks the featured cases independently of CMS order", () => {
  const items = [entry("roots-design-system"), entry("worklists"), entry("agent-builder")];
  expect(selectWork(items).map((item) => item.slug)).toEqual(["agent-builder", "worklists", "roots-design-system"]);
});

test("does not link to a case missing from the current collection", () => {
  expect(selectWork([entry("worklists")]).map((item) => item.slug)).toEqual(["worklists"]);
  expect(selectWork([])).toEqual([]);
});

test("additional case list excludes featured duplicates and preserves the order of other entries", () => {
  const items = [entry("agent-builder"), entry("fold-rule-builder"), entry("hcc-coding")];
  expect(additionalWork(items).map((item) => item.slug)).toEqual(["fold-rule-builder", "hcc-coding"]);
});
