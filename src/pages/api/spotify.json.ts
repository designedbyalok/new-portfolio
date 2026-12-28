export const prerender = false;

import type { APIRoute } from "astro";
import { getListeningData } from "../../lib/spotify";

const EMPTY = { isPlaying: false, current: null, recent: [] };

const headers = {
  "Content-Type": "application/json",
  "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
};

// Always answer 200 with the quiet offline state rather than a 5xx, so a
// Spotify or runtime failure can never show up as a server error.
export const GET: APIRoute = async () => {
  let data: unknown = EMPTY;
  try {
    data = await getListeningData();
  } catch {
    data = EMPTY;
  }
  return new Response(JSON.stringify(data), { status: 200, headers });
};
