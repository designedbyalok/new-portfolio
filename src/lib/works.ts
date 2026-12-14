import { getCollection } from "astro:content";
import { type CMSPost } from "./cms";
import { fetchMantel } from "./mantel";
import { fetchSanity } from "./sanity";
import { reconcilePortfolioRelease } from "./portfolio-release";

export interface WorkPhoto {
  src: string;
  caption?: string;
  aspect?: string;
}

export interface WorkProjectItem {
  title: string;
  description: string;
  href?: string;
}

export interface WorkTestimonial {
  quote: string;
  author: string;
  role?: string;
}

export interface WorkMetadata {
  company: string;
  role: string;
  period: string;
  summary: string;
  /** "experience" = employment; "project" = personal product. */
  kind?: "experience" | "project";
  /** Related case-study slugs, shown on the detail page. */
  caseStudies?: string[];
  website?: string;
  order?: number;
  hero?: string;
  logo?: string;
  photos?: WorkPhoto[];
  projects?: WorkProjectItem[];
  testimonial?: WorkTestimonial;
}

export type Work = CMSPost<WorkMetadata>;

const MONTHS: Record<string, number> = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
  jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
};

/**
 * Turns a free-text `period` into a sortable timestamp for when the role ended:
 * "Jun 2023 — Present" (ongoing, sorts first), "Aug 2021 — Jun 2023",
 * "May 2026", "2026". A bare year is read as that year's end, since this is an
 * end bound. Returns undefined if it can't be parsed, so the caller can fall
 * back to the manual `order` field.
 */
function periodEnd(period?: string): number | undefined {
  if (!period) return undefined;
  const parts = period.split(/[—–-]/).map((s) => s.trim()).filter(Boolean);
  const last = parts[parts.length - 1] ?? "";
  if (/present|current|now|ongoing/i.test(last)) return Number.MAX_SAFE_INTEGER;
  const m = last.match(/([A-Za-z]{3,})?\s*(\d{4})/);
  if (!m) return undefined;
  const month = m[1] ? (MONTHS[m[1].slice(0, 3).toLowerCase()] ?? 11) : 11;
  return Date.UTC(Number(m[2]), month);
}

/** Newest first by period; `order` (higher first) breaks ties or fills gaps. */
function compareWorks(a: Work, b: Work): number {
  const ta = periodEnd(a.metadata.period);
  const tb = periodEnd(b.metadata.period);
  if (ta !== undefined && tb !== undefined && ta !== tb) return tb - ta;
  return (b.metadata.order ?? 0) - (a.metadata.order ?? 0);
}

function sortWorks(list: Work[]): Work[] {
  return [...list].sort(compareWorks);
}

/**
 * Local markdown wins on slug and on company name. Sanity-only rows are kept
 * only when they introduce a company the repo doesn't already cover — so a
 * stale Sanity slug like `foldhealth` can't sit next to local `fold-health`
 * as a second Fold Health card.
 */
function preferLocal(local: Work[], remote: Work[]): Work[] {
  const bySlug = new Map<string, Work>();
  const companies = new Set<string>();
  for (const item of local) {
    bySlug.set(item.slug, item);
    companies.add(item.metadata.company.trim().toLowerCase());
  }
  for (const item of remote) {
    if (bySlug.has(item.slug)) continue;
    if (companies.has(item.metadata.company.trim().toLowerCase())) continue;
    bySlug.set(item.slug, item);
  }
  return [...bySlug.values()];
}

async function getAllWorks(): Promise<Work[]> {
  // Mantel owns the published list, apart from the explicitly approved release bridge.
  const mantel = await fetchMantel<WorkMetadata>("work", { compare: compareWorks });
  if (mantel && ["1", "true"].includes(String(import.meta.env.MANTEL_PREVIEW ?? ""))) return mantel;
  if (mantel) return reconcilePortfolioRelease(mantel, await readLocalWorks(), "projects");
  // Repo markdown is the source of truth for work + side projects. Sanity may
  // still hold pre-restructure docs (no `kind`, old slugs) that used to hide
  // /projects and duplicate Fold Health on /work — so it only contributes
  // *additional* companies the repo doesn't already cover.
  const local = await readLocalWorks();
  const sanity = await fetchSanity<WorkMetadata>("work");
  if (local.length > 0) {
    return sanity.length > 0
      ? sortWorks(preferLocal(local, sanity))
      : sortWorks(local);
  }
  return sortWorks(sanity);
}

/** Employment history — the Work Experience page. */
export async function getWorks(): Promise<Work[]> {
  return (await getAllWorks()).filter((w) => (w.metadata.kind ?? "experience") !== "project");
}

/** Personal products (WritrPro, JobStax, ...) — the Projects page. */
export async function getSideProjects(): Promise<Work[]> {
  return (await getAllWorks()).filter((w) => w.metadata.kind === "project");
}

export async function getWorkBySlug(slug: string): Promise<Work | undefined> {
  const all = await getAllWorks();
  return all.find((w) => w.slug === slug);
}

async function readLocalWorks(): Promise<Work[]> {
  const entries = await getCollection("work");
  return entries.map((entry) => {
    const d = entry.data;
    return {
      title: d.company,
      slug: entry.id,
      markdownContent: entry.body ?? "",
      description: d.summary,
      thumbnail: d.hero,
      collection: "work",
      metadata: {
        company: d.company,
        kind: d.kind,
        caseStudies: d.caseStudies,
        role: d.role,
        period: d.period,
        summary: d.summary,
        website: d.website,
        order: d.order,
        hero: d.hero,
        logo: d.logo,
        photos: d.photos,
        projects: d.projects,
        testimonial: d.testimonial,
      },
    } satisfies Work;
  });
}
