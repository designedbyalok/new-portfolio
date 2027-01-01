import type { Idea } from "./ideas";
import type { Work } from "./works";
import type { CMSPost } from "./cms";
import { SITE, profile } from "./profile";

/** Plain-Markdown versions of pages, for AI agents and anyone who prefers text. */

const abs = (path: string) => (path.startsWith("/") ? SITE + path : path);

/** Page bodies mix Markdown with some HTML. Keep the words, links and image descriptions; drop the markup. */
export function plainMarkdown(body: string, page = ""): string {
  return body
    .split(/(^```[\s\S]*?^```[^\n]*$|`[^`\n]+`)/m)
    .map((part, i) => {
      if (i % 2) return part;
      return part
        .replace(/^(?:import|export)\s.+(?:from\s.+|;)\s*$/gm, "")
        .replace(/<!--[\s\S]*?-->/g, "")
        .replace(/<(script|style|svg|iframe)\b[\s\S]*?<\/\1>/gi, "")
        .replace(/<figure\b[\s\S]*?<\/figure>/gi, (figure) => {
          const caption = figure.match(/<figcaption[^>]*>([\s\S]*?)<\/figcaption>/i)?.[1] ?? figure.match(/\balt="([^"]*)"/i)?.[1];
          return caption ? `Image: ${caption.replace(/<[^>]+>/g, "").trim()}` : "";
        })
        .replace(/<img\b[^>]*?\balt="([^"]+)"[^>]*>/gi, "Image: $1")
        .replace(/!\[([^\]]*)\]\([^)]*\)/g, (_, alt) => (alt ? `Image: ${alt}` : ""))
        .replace(/<a\b[^>]*?\bhref="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, "[$2]($1)")
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/<\/?[a-z][a-z0-9-]*(?:\s[^<>]*)?\/?>/gi, "")
        .replace(/\]\((\/[^)]*)\)/g, (_, path) => `](${abs(path)})`)
        .replace(/\]\((#[^)]*)\)/g, (_, hash) => `](${SITE}${page}${hash})`);
    })
    .join("")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Summaries on the site can be in the first person; files about Alok are in the third. */
export const aboutHim = (summary: string) => summary.replace(/^My\b/, "His");

const join = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join("\n\n");
const source = (path: string) => `Page: ${SITE}${path}\nBy: ${profile.name}, ${profile.jobTitle} (${SITE})`;

export function caseStudyMarkdown(idea: Idea): string {
  const m = idea.metadata;
  const path = `/case-studies/${idea.slug}`;
  return join(
    `# ${idea.title}`,
    `> ${m.tagline}`,
    source(path),
    `- Period: ${m.period}${m.role ? `\n- Role: ${m.role}` : ""}${m.external ? `\n- Link: ${m.external}` : ""}`,
    `## In short`,
    `- The idea: ${m.idea}\n- The problem: ${m.problem}\n- The solution: ${m.solution}\n- What is different: ${m.whyUnique}`,
    plainMarkdown(idea.markdownContent, path),
  );
}

export function workMarkdown(work: Work, caseStudies: Idea[] = []): string {
  const m = work.metadata;
  const path = `/${m.kind === "project" ? "projects" : "work"}/${work.slug}`;
  const related = (m.caseStudies ?? []).flatMap((slug) => caseStudies.find((c) => c.slug === slug) ?? []);
  return join(
    `# ${m.company}`,
    `> ${m.summary}`,
    source(path),
    `- Role: ${m.role}\n- Period: ${m.period}${m.website ? `\n- Website: ${m.website}` : ""}`,
    !!m.projects?.length && `## Highlights\n\n${m.projects.map((p) => `- ${p.title}: ${p.description}`).join("\n")}`,
    plainMarkdown(work.markdownContent, path),
    !!related.length &&
      `## Case studies\n\n${related.map((c) => `- [${c.title}](${SITE}/case-studies/${c.slug}): ${c.metadata.tagline}`).join("\n")}`,
  );
}

export function postMarkdown(post: CMSPost): string {
  const path = `/blog/${post.slug}`;
  return join(
    `# ${post.title}`,
    `> ${post.description}`,
    source(path) + (post.date ? `\nPublished: ${post.date.slice(0, 10)}` : ""),
    plainMarkdown(post.markdownContent, path),
  );
}

/** "Who is Alok Kumar?": everything needed to answer a question about him. */
export function profileMarkdown(data: { work: Work[]; projects: Work[]; caseStudies: Idea[] }): string {
  const roles = [
    ...data.work.map((w) => ({ ...w.metadata, url: `${SITE}/work/${w.slug}` })),
    ...profile.earlierRoles.map((r) => ({ ...r, url: "" })),
  ];
  return join(
    `# About ${profile.name}`,
    profile.bio.join("\n\n"),
    profile.disambiguation,
    `## Quick facts`,
    [
      `- Name: ${profile.name}`,
      `- Job: ${profile.jobTitle} at ${profile.employer.name} (since ${profile.employer.since})`,
      `- Location: ${profile.location.city}, ${profile.location.country}`,
      ...profile.education.map((e) => `- Education: ${e.degree}, ${e.school} (${e.period})`),
      `- Focus: ${profile.knowsAbout.join(", ")}`,
      `- Website: ${SITE}`,
    ].join("\n"),
    `## Work experience`,
    roles.map((r) => `### ${r.company}\n\n${r.role}, ${r.period}\n\n${aboutHim(r.summary)}${r.url ? `\n\nMore: ${r.url}` : ""}`).join("\n\n"),
    `## Case studies`,
    data.caseStudies.map((c) => `- [${c.title}](${SITE}/case-studies/${c.slug}): ${c.metadata.tagline}`).join("\n"),
    `## Products he designs and builds himself`,
    data.projects.map((p) => `- [${p.metadata.company}](${SITE}/projects/${p.slug}): ${p.metadata.summary}`).join("\n"),
    `## Skills`,
    Object.entries(profile.skills).map(([group, list]) => `- ${group}: ${list.join(", ")}`).join("\n"),
    `## Contact`,
    `For product design work, email ${profile.email}.`,
    [
      `- Email: ${profile.email}`,
      `- Résumé: ${SITE}/resume (PDF: ${SITE}/Alok_Kumar_Resume.pdf)`,
      ...Object.entries(profile.links).map(([name, url]) => `- ${name}: ${url}`),
    ].join("\n"),
  );
}
