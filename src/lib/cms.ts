import { getCollection } from "astro:content";
import { excerpt } from "./text";

export { excerpt };

/** Normalized post shape used by all pages, whatever the source. */
export interface CMSPost<M = Record<string, unknown>> {
  title: string;
  slug: string;
  markdownContent: string;
  description: string;
  thumbnail?: string;
  /** Collection name (defaults to "blog"). */
  collection: string;
  /** Typed fields published alongside the post — shape depends on collection. */
  metadata: M;
  /** ISO date string */
  date?: string;
  /** ISO date string of last edit */
  updated?: string;
  /** Source edit timestamp when publication and editing have separate timestamps. */
  sourceUpdatedAt?: string;
}

/** Local MDX posts double as the blog fallback so builds never depend on the CMS being up. */
async function getLocalPosts(): Promise<CMSPost[]> {
  const entries = await getCollection("blog", ({ data }) => !data.draft);
  return entries.map((entry) => ({
    title: entry.data.title,
    slug: entry.id,
    markdownContent: entry.body ?? "",
    description: excerpt(entry.data.description || entry.body || ""),
    thumbnail: entry.data.thumbnail,
    collection: "blog",
    metadata: {},
    date: entry.data.date.toISOString(),
  }));
}

/**
 * Blog posts: Mantel first, then Sanity, then local MDX — so an outage can
 * never break the build.
 */
export async function getAllPosts(): Promise<CMSPost[]> {
  return withCovers(await getPostsFromSource());
}

async function getPostsFromSource(): Promise<CMSPost[]> {
  const { fetchMantel } = await import("./mantel");
  const mantel = await fetchMantel("blog");
  if (mantel) return withRepositoryPosts(mantel);
  const { fetchSanity } = await import("./sanity");
  const sanity = await fetchSanity("post");
  if (sanity.length > 0) return withRepositoryPosts(sanity);
  return (await getLocalPosts()).sort(byDateDesc);
}

/**
 * The CMS copy of a post wins, but a post that only exists in src/content/blog
 * is still published. The CMS blog has only ever held the JobStax post, so
 * treating it as the whole blog dropped the four essays kept in the repo and
 * turned their URLs (one linked from the Roots case study) into 404s.
 * Posts marked draft in the repo stay unpublished.
 */
async function withRepositoryPosts(published: CMSPost[]): Promise<CMSPost[]> {
  const seen = new Set(published.map((post) => post.slug));
  let local: CMSPost[] = [];
  try {
    local = await getLocalPosts();
  } catch {
    /* the CMS list is still a valid blog if the repo copy can't be read */
  }
  return [...published, ...local.filter((post) => !seen.has(post.slug))].sort(byDateDesc);
}

/** First image in a Markdown/MDX body: ![alt](src) or <img src="…">. */
export function firstImage(markdown: string): string | undefined {
  const md = markdown.match(/!\[[^\]]*\]\(\s*<?([^)\s>]+)>?[^)]*\)/);
  const html = markdown.match(/<img\b[^>]*\bsrc=["']([^"']+)["']/i);
  if (md && html) return (md.index ?? 0) < (html.index ?? 0) ? md[1] : html[1];
  return md?.[1] ?? html?.[1];
}

const isLogo = (src?: string) => !!src && /\.svg(\?|$)/i.test(src);

/**
 * Every post gets a cover, whichever CMS it came from, so the homepage and blog
 * list never show an empty frame: its own thumbnail, else the first picture in
 * the post, else the repo copy's cover, else a picture from the project it's about (a post whose slug starts
 * with a project's slug, e.g. "jobstax-the-calm-job-tracker" and "jobstax").
 * Pages can still fall back to the generated share card after this.
 */
async function withCovers(posts: CMSPost[]): Promise<CMSPost[]> {
  if (posts.every((p) => p.thumbnail)) return posts;
  let projects: CMSPost[] = [];
  let localCovers = new Map<string, string>();
  try {
    const { getWorks, getSideProjects } = await import("./works");
    projects = [...(await getSideProjects()), ...(await getWorks())];
    localCovers = new Map(
      (await getLocalPosts()).filter((p) => p.thumbnail).map((p) => [p.slug, p.thumbnail!]),
    );
  } catch {
    /* covers are a nicety; never fail the build over them */
  }
  return posts.map((post) => {
    if (post.thumbnail) return post;
    const own = firstImage(post.markdownContent);
    if (own) return { ...post, thumbnail: own };
    // The same post in the repo may carry a cover the CMS copy lacks.
    const local = localCovers.get(post.slug);
    if (local) return { ...post, thumbnail: local };
    const project = projects.find((p) => post.slug === p.slug || post.slug.startsWith(`${p.slug}-`));
    if (!project) return post;
    const cover =
      (!isLogo(project.thumbnail) && project.thumbnail) ||
      firstImage(project.markdownContent) ||
      project.thumbnail;
    return cover ? { ...post, thumbnail: cover } : post;
  });
}

function byDateDesc(a: CMSPost, b: CMSPost): number {
  return (
    (b.date ? new Date(b.date).getTime() : 0) -
    (a.date ? new Date(a.date).getTime() : 0)
  );
}
