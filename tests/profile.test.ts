import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { plainMarkdown } from "../src/lib/agent-markdown";
import { personSchema, profile } from "../src/lib/profile";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

describe("what machines read about Alok matches the site", () => {
  const resume = read("src/pages/resume.astro").replace(/&amp;/g, "&");
  test("roles, education, skills and email are all on the résumé", () => {
    const facts = [
      profile.email, profile.employer.name, profile.jobTitle,
      ...profile.education.map((e) => e.degree),
      ...profile.earlierRoles.flatMap((r) => [r.company, r.role, r.period.replace("–", "→")]),
      ...Object.values(profile.skills).flat(),
    ];
    expect(facts.filter((fact) => !resume.includes(fact))).toEqual([]);
  });
  test("every skill on the résumé is in the profile", () => {
    const shown = [...resume.matchAll(/class="skill-tag">([^<]+)</g)].map((m) => m[1]);
    expect(shown).toEqual(Object.values(profile.skills).flat());
  });
  test("the current job matches the Fold Health page", () => {
    const fold = read("src/content/work/fold-health.md");
    expect(fold).toContain(`company: ${profile.employer.name}`);
    expect(fold).toMatch(/period: Jun 2023 – Present/);
    expect(profile.employer.since).toBe("June 2023");
  });
  test("the phone number stays out of the agent files", () => {
    expect(JSON.stringify([profile, personSchema])).not.toMatch(/\d{10}/);
  });
});

describe("plainMarkdown", () => {
  test("keeps words, links and captions, and makes links absolute", () => {
    const out = plainMarkdown(
      'See [notes](/blog/a) and [below](#x).\n\n<figure><a href="/i.jpg"><img src="/i.jpg" alt="Alt" /></a><figcaption>A caption.</figcaption></figure>\n\n![Chart](/c.png)\n\n<span style="color:red">Hi</span>',
      "/case-studies/b",
    );
    expect(out).toBe(
      "See [notes](https://designedbyalok.com/blog/a) and [below](https://designedbyalok.com/case-studies/b#x).\n\nImage: A caption.\n\nImage: Chart\n\nHi",
    );
  });
  test("leaves code and comparisons alone", () => {
    const code = "```html\n<div class=\"a\">![x](/y)</div>\n```\n\nUse `<b>` when a < b.";
    expect(plainMarkdown(code)).toBe(code);
  });
});
