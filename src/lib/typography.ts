/**
 * House style: no em dashes in anything a visitor reads. Content from the CMS
 * (Mantel, Sanity) is written freely, so it's normalised here as it is read:
 *
 *   "Aug 2021 — Jun 2023"             -> "Aug 2021 – Jun 2023"   (ranges: en dash)
 *   "JobStax — The Calm Job Tracker"  -> "JobStax: The Calm Job Tracker" (titles)
 *   "a good day — and good work — can" -> "a good day, and good work, can"
 *   "failure — then design"            -> "failure, then design"
 *
 * Only strings change; URLs and slugs never contain em dashes.
 */

const DATE = String.raw`(?:(?:[A-Z][a-z]{2,8}\.?\s)?(?:\d{1,2}\s)?\d{4}|Present|present|Now|now|Today|today)`;
const RANGE = new RegExp(`(${DATE})\\s*—\\s*(${DATE})`, "g");

export function undash(text: string): string {
  if (!text.includes("—")) return text;
  let s = text.replace(RANGE, "$1 – $2");
  // An em dash used as an empty table cell or a "none" placeholder.
  s = s.replace(/(^|\|)(\s*)—(\s*)(?=\||$)/gm, "$1$2–$3");
  // Short title-like strings with one dash read best with a colon.
  if (!/[.!?]/.test(s) && s.length <= 90 && (s.match(/\s—\s/g) ?? []).length === 1) {
    s = s.replace(/\s—\s/, ": ");
  }
  // Paired dashes around an aside become commas.
  s = s.replace(/\s*—\s*([^—\n.!?]{1,140}?)\s*—\s*/g, ", $1, ");
  // A dash opening a line (a wrapped continuation) is dropped.
  s = s.replace(/^(\s*)—\s*/gm, "$1");
  // Anything left: a comma.
  s = s.replace(/\s*—\s*/g, ", ");
  return s.replace(/,\s*([,.;:!?])/g, "$1");
}

/** Apply undash to every string inside a value (objects and arrays included). */
export function undashDeep<T>(value: T): T {
  if (typeof value === "string") return undash(value) as T;
  if (Array.isArray(value)) return value.map(undashDeep) as T;
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) out[k] = undashDeep(v);
    return out as T;
  }
  return value;
}
