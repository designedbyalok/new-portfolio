import type { APIRoute } from "astro";
import { renderOgImage, type OgShape } from "../../lib/og";
import { getAllPosts } from "../../lib/cms";
import { getBooks } from "../../lib/books";
import { getFilms } from "../../lib/films";
import { getWorks, getSideProjects } from "../../lib/works";
import { getIdeas } from "../../lib/ideas";
import { getArchive } from "../../lib/archive";

export const prerender = true;

type OgProps = { title: string; eyebrow: string; images?: (string | undefined)[]; shape?: OgShape };

const firstThumbs = (items: { thumbnail?: string }[], n = 3) =>
  items.map((i) => i.thumbnail).filter(Boolean).slice(0, n) as string[];

export async function getStaticPaths() {
  const [posts, books, films, works, sideProjects, ideas, archive] = await Promise.all([
    getAllPosts(),
    getBooks(),
    getFilms(),
    getWorks(),
    getSideProjects(),
    getIdeas(),
    getArchive(),
  ]);

  const paths: { params: { slug: string }; props: OgProps }[] = [];
  const add = (slug: string, title: string, eyebrow: string, images?: (string | undefined)[], shape?: OgShape) =>
    paths.push({ params: { slug }, props: { title, eyebrow, images, shape } });

  // Detail pages: the page's own picture beside its title.
  for (const p of posts) add(`blog/${p.slug}`, p.title, "Blog", [p.thumbnail], "landscape");
  for (const b of books) add(`books/${b.slug}`, b.title, "Reading", [b.thumbnail], "portrait");
  for (const f of films)
    add(`films/${f.slug}`, `${f.title} (${f.metadata.year})`, "Cinema", [f.thumbnail], "portrait");
  for (const w of works) add(`work/${w.slug}`, w.metadata.company, "Work", [w.thumbnail], "landscape");
  for (const w of sideProjects) add(`projects/${w.slug}`, w.metadata.company, "Projects", [w.thumbnail], "landscape");
  for (const i of ideas) add(`case-studies/${i.slug}`, i.title, "Case studies", [i.thumbnail], "landscape");
  for (const a of archive) add(`archive/${a.slug}`, a.title, "Archive");

  // List and main pages: their own card, with a few of the section's pictures.
  add("pages/about", "The things I think about when I'm not designing", "About");
  add("pages/resume", "Product designer simplifying digital healthcare", "Resume");
  add("pages/blog", "Notes from the desk: design, healthcare, and building things", "Blog", firstThumbs(posts, 2), "landscape");
  add("pages/books", "What I'm reading, and what stuck", "Reading", firstThumbs(books), "portrait");
  add("pages/films", "Films I love: curated lists, ratings, and notes", "Cinema", firstThumbs(films), "portrait");
  add("pages/projects", "Personal products I design and build", "Projects", firstThumbs(sideProjects, 2), "landscape");
  add("pages/case-studies", "In-depth product design case studies", "Case studies", firstThumbs(ideas, 2), "landscape");
  add("pages/edge-to-edge", "A Claude skill that fills the whole phone screen", "Edge to edge", ["/ideas/edge-to-edge/card.png"], "landscape");
  add("pages/work", "Where I've worked", "Work experience", firstThumbs(works, 2), "landscape");
  add("pages/archive", "Notes, quotes, mental models, and observations", "Archive");
  add(
    "pages/ideas",
    "Explorations, experiments, and interactive toys",
    "Ideas",
    ["/ideas/eye-contact/frame-29.webp", "/ideas/guesswork/duo.jpg", "/ideas/quizdash/lobby.jpg"],
    "portrait",
  );

  return paths;
}

export const GET: APIRoute = async ({ props }) => {
  const { title, eyebrow, images, shape } = props as OgProps;
  const png = await renderOgImage(title, eyebrow, { images, shape });
  return new Response(png, {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
};
