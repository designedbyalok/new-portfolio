import type { APIContext } from "astro";
import { getAllPosts } from "../lib/cms";
import { getWorks, getSideProjects } from "../lib/works";
import { getIdeas } from "../lib/ideas";
import { getBooks } from "../lib/books";
import { getFilms } from "../lib/films";
import { getArchive } from "../lib/archive";
import { aboutHim } from "../lib/agent-markdown";
import { profile } from "../lib/profile";

export const prerender = true;

/**
 * /llms.txt — machine-readable site map for LLMs, per https://llmstxt.org.
 * Facts about Alok come from lib/profile.ts; the lists come from the content collections.
 */
export async function GET(context: APIContext) {
  const site = context.site ?? new URL("https://designedbyalok.com");
  const abs = (path: string) => new URL(path, site).href;

  const work = await getWorks();
  const sideProjects = await getSideProjects();
  const caseStudies = await getIdeas();
  const books = await getBooks();
  const films = (await getFilms()).sort(
    (a, b) => (b.metadata.year ?? 0) - (a.metadata.year ?? 0),
  );
  const archive = await getArchive();
  const posts = await getAllPosts();

  const lines: string[] = [
    `# ${profile.name} | ${profile.jobTitle}`,
    "",
    `> ${profile.short}`,
    "",
    ...profile.bio.flatMap((p) => [p, ""]),
    profile.disambiguation,
    "",
    "Links below go to plain Markdown. Remove `.md` from an address to get the page people see.",
    "",
    "## Start here",
    "",
    `- [About ${profile.name}](${abs("/about.md")}): Experience, education, skills and contact details on one page.`,
    `- [Everything in one file](${abs("/llms-full.txt")}): The profile plus every role, case study, project and essay in full.`,
    `- [Résumé PDF](${abs("/Alok_Kumar_Resume.pdf")}): The résumé as a PDF.`,
    `- Contact: ${profile.email}`,
    "",
    "## Work Experience",
    "",
    ...work.map(
      (w) =>
        `- [${w.metadata.company}](${abs(`/work/${w.slug}.md`)}): ${aboutHim(w.metadata.summary)}`,
    ),
    ...profile.earlierRoles.map((r) => `- ${r.company} (${r.role}, ${r.period}): ${r.summary}`),
    "",
    "## Projects",
    "",
    ...sideProjects.map(
      (w) =>
        `- [${w.metadata.company}](${abs(`/projects/${w.slug}.md`)}): ${w.metadata.summary}`,
    ),
    "",
    "## Case Studies",
    "",
    ...caseStudies.map(
      (p) => `- [${p.title}](${abs(`/case-studies/${p.slug}.md`)}): ${p.metadata.tagline}`,
    ),
    "",
    "## Blog",
    "",
    ...posts.map(
      (post) => `- [${post.title}](${abs(`/blog/${post.slug}.md`)}): ${post.description}`,
    ),
    "",
    "## Optional",
    "",
    `- [Books](${abs("/books")}): The bookshelf: what Alok is reading, has finished, and recommends.`,
    ...books.map(
      (b) =>
        `- [${b.title}](${abs(`/books/${b.slug}`)}): ${b.metadata.author} (${b.metadata.status}).`,
    ),
    `- [Films](${abs("/films")}): The film log: what Alok has watched and rated.`,
    ...films.map(
      (f) =>
        `- [${f.title} (${f.metadata.year})](${abs(`/films/${f.slug}`)})${f.metadata.director ? `: dir. ${f.metadata.director}` : ""}.`,
    ),
    `- [Archive](${abs("/about/archive")}): Notes, quotes, mental models, and observations collected over time.`,
    ...archive.map(
      (a) => `- [${a.title}](${abs(`/about/archive/${a.slug}`)}): ${a.metadata.type}.`,
    ),
    `- [Search](${abs("/search")}): Search everything on the site.`,
    `- [RSS feed](${abs("/rss.xml")}): Subscribe to the blog.`,
  ];

  return new Response(lines.join("\n") + "\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
