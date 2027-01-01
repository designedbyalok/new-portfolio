import { getAllPosts } from "../lib/cms";
import { getIdeas } from "../lib/ideas";
import { getSideProjects, getWorks } from "../lib/works";
import { caseStudyMarkdown, postMarkdown, profileMarkdown, workMarkdown } from "../lib/agent-markdown";

export const prerender = true;

/** /llms-full.txt: the profile, work, case studies, projects and essays in one file. */
export async function GET() {
  const [work, projects, caseStudies, posts] = await Promise.all([getWorks(), getSideProjects(), getIdeas(), getAllPosts()]);
  const text = [
    profileMarkdown({ work, projects, caseStudies }),
    ...work.map((w) => workMarkdown(w, caseStudies)),
    ...caseStudies.map(caseStudyMarkdown),
    ...projects.map((p) => workMarkdown(p)),
    ...posts.map(postMarkdown),
  ].join("\n\n---\n\n");
  return new Response(`${text}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
