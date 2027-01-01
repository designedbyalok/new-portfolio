import type { APIRoute } from "astro";
import { getAllPosts } from "../lib/cms";
import { getIdeas } from "../lib/ideas";
import { getSideProjects, getWorks } from "../lib/works";
import { caseStudyMarkdown, postMarkdown, profileMarkdown, workMarkdown } from "../lib/agent-markdown";

export const prerender = true;

/** Every main page as Markdown at its own address plus .md, e.g. /case-studies/worklists.md. */
export async function getStaticPaths() {
  const [work, projects, caseStudies, posts] = await Promise.all([getWorks(), getSideProjects(), getIdeas(), getAllPosts()]);
  const about = profileMarkdown({ work, projects, caseStudies });
  const page = (path: string, text: string) => ({ params: { page: path }, props: { text } });
  return [
    page("about", about),
    page("resume", about),
    ...caseStudies.map((c) => page(`case-studies/${c.slug}`, caseStudyMarkdown(c))),
    ...work.map((w) => page(`work/${w.slug}`, workMarkdown(w, caseStudies))),
    ...projects.map((p) => page(`projects/${p.slug}`, workMarkdown(p))),
    ...posts.map((p) => page(`blog/${p.slug}`, postMarkdown(p))),
  ];
}

export const GET: APIRoute = ({ props }) =>
  new Response(`${props.text}\n`, { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
