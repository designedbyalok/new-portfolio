import type { APIContext } from "astro";
import { getAllPosts } from "../lib/cms";
import { getWorks } from "../lib/works";
import { getIdeas } from "../lib/ideas";
import { aboutHim } from "../lib/agent-markdown";
import { profile } from "../lib/profile";

export const prerender = true;

const MONTHS: Record<string, number> = {
  Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
  Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11,
};

/**
 * Sort key for a period string like "Aug 2021 — Jun 2023" or "Jun 2023 — Present".
 * Ongoing roles sort first, then by most recent end date.
 */
function periodRecency(period: string): number {
  if (/present/i.test(period)) return Number.MAX_SAFE_INTEGER;
  const matches = [...period.matchAll(/([A-Z][a-z]{2})[a-z]*\s+(\d{4})/g)];
  if (matches.length === 0) return 0;
  const last = matches[matches.length - 1];
  return Number(last[2]) * 12 + (MONTHS[last[1]] ?? 0);
}

function underline(heading: string): string {
  return `${heading}\n${"-".repeat(heading.length)}`;
}

/**
 * /ai.txt — plain-text profile for AI agents and crawlers.
 * Facts are sourced from the content collections, the CMS, and the
 * shared profile in lib/profile.ts.
 */
export async function GET(context: APIContext) {
  const site = context.site ?? new URL("https://designedbyalok.com");
  const abs = (path: string) => new URL(path, site).href;

  const work = (await getWorks()).sort(
    (a, b) => periodRecency(b.metadata.period) - periodRecency(a.metadata.period),
  );
  const projects = await getIdeas();
  const posts = await getAllPosts();

  const text = `ALOK KUMAR | PRODUCT DESIGNER
${abs("/")}

${underline("Biography")}
${profile.bio.join("\n\n")}

${profile.disambiguation}

${underline("Experience")}
${work
  .map(
    (w) =>
      `${w.metadata.company}: ${w.metadata.role} (${w.metadata.period})\n  ${aboutHim(w.metadata.summary)}`,
  )
  .join("\n\n")}

${profile.earlierRoles.map((r) => `${r.company}: ${r.role} (${r.period})\n  ${r.summary}`).join("\n\n")}

${underline("Education")}
${profile.education.map((e) => `${e.degree}, ${e.school} (${e.period})`).join("\n")}

${underline("Case studies")}
${projects
  .map(
    (p) => `${p.title} (${p.metadata.period})\n  ${p.metadata.tagline}`,
  )
  .join("\n\n")}

${underline("Blog")}
${posts
  .map((post) => `${post.title}\n  ${abs(`/blog/${post.slug}`)}`)
  .join("\n\n")}

${underline("Skills")}
${Object.entries(profile.skills).map(([group, list]) => `${group}: ${list.join(", ")}`).join("\n")}

${underline("Contact")}
Email: ${profile.email}
Website: ${abs("/")}
${Object.entries(profile.links).map(([name, url]) => `${name}: ${url}`).join("\n")}

Map of the site: ${abs("/llms.txt")}
Everything in one file: ${abs("/llms-full.txt")}
`;

  return new Response(text, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
