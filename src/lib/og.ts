import { readFile } from "node:fs/promises";
import { join } from "node:path";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import sharp from "sharp";

// Branded 1200x630 Open Graph card — warm dark palette, Averia serif title.
// Rendered at build time only (static endpoint), zero runtime cost.
//
// When a page has pictures (a book cover, film poster, project hero…), the
// card shows them beside the title: portrait images stand upright with a
// shadow, landscape images sit in a rounded frame, and list pages can show a
// row of up to three. A picture that can't be loaded is simply left out, so a
// card never fails the build.

const WIDTH = 1200;
const HEIGHT = 630;

export type OgShape = "portrait" | "landscape";
export interface OgOptions {
  /** Picture URLs or site paths (/…), in order. Up to three are used. */
  images?: (string | undefined | null)[];
  shape?: OgShape;
}

let fontsPromise: Promise<{ serif: Buffer; sans: Buffer; sansMedium: Buffer }> | null = null;

function loadFonts() {
  // Resolved from the repo root — this endpoint only runs at build time,
  // where cwd is the project directory (locally and on Vercel).
  const fonts = join(process.cwd(), "node_modules/@fontsource");
  fontsPromise ??= (async () => {
    const [serif, sans, sansMedium] = await Promise.all([
      readFile(join(fonts, "averia-serif-libre/files/averia-serif-libre-latin-700-italic.woff")),
      readFile(join(fonts, "ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff")),
      readFile(join(fonts, "ibm-plex-sans/files/ibm-plex-sans-latin-500-normal.woff")),
    ]);
    return { serif, sans, sansMedium };
  })();
  return fontsPromise;
}

// ---------- Pictures ----------

interface LoadedImage {
  src: string; // data URI
  width: number;
  height: number;
}

const imageCache = new Map<string, Promise<LoadedImage | null>>();

async function readSource(src: string): Promise<Buffer | null> {
  if (src.startsWith("data:")) {
    const comma = src.indexOf(",");
    return comma > 0 ? Buffer.from(src.slice(comma + 1), "base64") : null;
  }
  if (src.startsWith("/") && !src.startsWith("//")) {
    // Site path → file in public/ (query strings and hashes dropped).
    const clean = decodeURIComponent(src.split(/[?#]/)[0]);
    return readFile(join(process.cwd(), "public", clean)).catch(() => null);
  }
  const url = src.startsWith("//") ? `https:${src}` : src;
  if (!/^https?:\/\//.test(url)) return null;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
    if (!res.ok) return null;
    return Buffer.from(await res.arrayBuffer());
  } catch {
    return null;
  }
}

/** Load any image (local, remote, webp/avif/png/jpg), normalised to a small JPEG. */
function loadImage(src: string): Promise<LoadedImage | null> {
  let pending = imageCache.get(src);
  if (!pending) {
    pending = (async () => {
      const buf = await readSource(src);
      if (!buf) return null;
      try {
        const { data, info } = await sharp(buf)
          .rotate()
          .resize({ width: 900, height: 900, fit: "inside", withoutEnlargement: true })
          .flatten({ background: "#1B1917" })
          .jpeg({ quality: 82 })
          .toBuffer({ resolveWithObject: true });
        return {
          src: `data:image/jpeg;base64,${data.toString("base64")}`,
          width: info.width,
          height: info.height,
        };
      } catch {
        return null;
      }
    })();
    imageCache.set(src, pending);
  }
  return pending;
}

// ---------- Layout ----------

const textTitleSize = (title: string, withImage: boolean) =>
  withImage
    ? title.length > 60 ? 44 : title.length > 34 ? 52 : 62
    : title.length > 80 ? 52 : title.length > 48 ? 60 : 76;

const div = (style: Record<string, unknown>, children: unknown = []) => ({
  type: "div",
  props: { style: { display: "flex", ...style }, children },
});

const img = (image: LoadedImage, style: Record<string, unknown>) => ({
  type: "img",
  props: { src: image.src, width: image.width, height: image.height, style },
});

/** The picture area on the right of the card. */
function pictures(images: LoadedImage[], shape: OgShape) {
  const shadow = "0 24px 60px rgba(0,0,0,0.55)";
  if (shape === "portrait") {
    if (images.length === 1) {
      return div({ alignItems: "center", justifyContent: "center", width: 380, height: "100%" }, [
        img(images[0], { width: 320, height: 480, objectFit: "cover", borderRadius: 10, boxShadow: shadow }),
      ]);
    }
    // A slightly fanned row of covers / posters.
    const n = images.length;
    const w = n === 2 ? 210 : 176;
    const h = Math.round(w * 1.5);
    return div({ alignItems: "center", justifyContent: "center", width: 470, height: "100%" }, [
      div(
        { alignItems: "center" },
        images.map((im, i) =>
          img(im, {
            width: w,
            height: h,
            objectFit: "cover",
            borderRadius: 8,
            boxShadow: shadow,
            marginLeft: i === 0 ? 0 : n === 2 ? 16 : -14,
            transform: `rotate(${(i - (n - 1) / 2) * 5}deg) translateY(${i === Math.floor(n / 2) && n === 3 ? -10 : 0}px)`,
          }),
        ),
      ),
    ]);
  }
  // Landscape: one framed image, or the first two stacked.
  if (images.length === 1) {
    return div({ alignItems: "center", justifyContent: "center", width: 500, height: "100%" }, [
      img(images[0], { width: 480, height: 400, objectFit: "cover", borderRadius: 14, boxShadow: shadow }),
    ]);
  }
  return div({ flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18, width: 500, height: "100%" }, [
    ...images.slice(0, 2).map((im) =>
      img(im, { width: 460, height: 230, objectFit: "cover", borderRadius: 12, boxShadow: shadow }),
    ),
  ]);
}

/** Render a branded OG card PNG for a page, with its pictures when it has them. */
export async function renderOgImage(
  title: string,
  eyebrow: string,
  options: OgOptions = {},
): Promise<Uint8Array> {
  const { serif, sans, sansMedium } = await loadFonts();
  const shape = options.shape ?? "landscape";
  const wanted = (options.images ?? []).filter((s): s is string => typeof s === "string" && s.length > 0).slice(0, 3);
  const loaded = (await Promise.all(wanted.map(loadImage))).filter((i): i is LoadedImage => i !== null);
  const withImage = loaded.length > 0;

  const text = div(
    {
      flexDirection: "column",
      justifyContent: "space-between",
      flex: 1,
      height: "100%",
      paddingRight: withImage ? 40 : 0,
    },
    [
      div(
        {
          fontSize: 26,
          fontWeight: 500,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          color: "#A69D8D",
        },
        eyebrow,
      ),
      div(
        {
          fontFamily: "Averia Serif Libre",
          fontStyle: "italic",
          fontWeight: 700,
          fontSize: textTitleSize(title, withImage),
          lineHeight: 1.12,
          letterSpacing: "-0.02em",
          color: "#FCF2E1",
          maxWidth: withImage ? "600px" : "1000px",
        },
        title,
      ),
      withImage
        ? div({ alignItems: "center", gap: 14 }, [
            div({ fontSize: 28, color: "#FCF2E1", fontWeight: 500 }, "Alok Kumar"),
            div({ fontSize: 26, color: "#756c5e" }, "·"),
            div({ fontSize: 26, color: "#756c5e" }, "designedbyalok.com"),
          ])
        : div({ justifyContent: "space-between", alignItems: "center", width: "100%" }, [
            div({ fontSize: 28, color: "#FCF2E1", fontWeight: 500 }, "Alok Kumar"),
            div({ fontSize: 26, color: "#756c5e" }, "designedbyalok.com"),
          ]),
    ],
  );

  const svg = await satori(
    div(
      {
        // satori >= 0.6x follows Chrome's default content-box model, so the
        // padding would add to 100% and push the footer off the canvas.
        boxSizing: "border-box",
        width: "100%",
        height: "100%",
        padding: "72px 80px",
        backgroundColor: "#1B1917",
        backgroundImage: withImage
          ? "radial-gradient(ellipse 60% 70% at 100% 50%, rgba(140,90,226,0.18) 0%, rgba(140,90,226,0) 70%)"
          : "none",
        fontFamily: "IBM Plex Sans",
        alignItems: "stretch",
      },
      withImage ? [text, pictures(loaded, shape)] : [text],
    ) as Parameters<typeof satori>[0],
    {
      width: WIDTH,
      height: HEIGHT,
      fonts: [
        { name: "Averia Serif Libre", data: serif, weight: 700, style: "italic" },
        { name: "IBM Plex Sans", data: sans, weight: 400, style: "normal" },
        { name: "IBM Plex Sans", data: sansMedium, weight: 500, style: "normal" },
      ],
    },
  );

  return new Resvg(svg, { fitTo: { mode: "width", value: WIDTH } }).render().asPng();
}
