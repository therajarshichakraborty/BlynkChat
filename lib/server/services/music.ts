import "server-only";
import { z } from "zod";
import type { MusicTrack } from "@/types/story";
import { unavailable } from "../errors";

type CuratedArtist = {
  name: string;
  term: string;
  matches: RegExp;
};

export const curatedArtists: CuratedArtist[] = [
  { name: "Chandrabindoo", term: "Chandrabindoo", matches: /chandrabindo/i },
  { name: "Fossils", term: "Fossils", matches: /fossils/i },
  { name: "Cactus", term: "Cactus", matches: /^cactus$/i },
  {
    name: "Mohiner Ghoraguli",
    term: "Mohiner Ghoraguli",
    matches: /mohiner ghoraguli/i,
  },
  { name: "Lakkhichhara", term: "Lakkhichhara", matches: /lakkhichhara/i },
  { name: "Anjan Dutt", term: "Anjan Dutt", matches: /anjan dutt/i },
  { name: "Kabir Suman", term: "Kabir Suman", matches: /kabir suman/i },
  { name: "Nachiketa", term: "Nachiketa", matches: /nachiketa/i },
  { name: "Anupam Roy", term: "Anupam Roy", matches: /anupam roy/i },
  { name: "Rupam Islam", term: "Rupam Islam", matches: /rupam islam/i },
  { name: "Shilajit", term: "Shilajit", matches: /^(shilajit|silajit)/i },
  { name: "Somlata", term: "Somlata", matches: /somlata/i },
  { name: "Pota", term: "Pota", matches: /^pota$/i },
  { name: "Lopamudra", term: "Lopamudra Mitra", matches: /lopamudra/i },
  {
    name: "Anindya Chatterjee",
    term: "Anindya Chatterjee",
    matches: /anindya chatterjee/i,
  },
  { name: "Rupankar", term: "Rupankar", matches: /rupankar/i },
];

const featuredArtists = [
  "Chandrabindoo",
  "Fossils",
  "Cactus",
  "Mohiner Ghoraguli",
  "Lakkhichhara",
  "Anjan Dutt",
  "Anupam Roy",
  "Nachiketa",
];

const itunesSchema = z.object({
  results: z.array(
    z.object({
      kind: z.string().optional(),
      trackId: z.number(),
      trackName: z.string(),
      artistName: z.string(),
      artworkUrl100: z.string().optional(),
      previewUrl: z.string().optional(),
      trackTimeMillis: z.number().optional(),
    }),
  ),
});

type ItunesTrack = z.infer<typeof itunesSchema>["results"][number];

const musicUnavailable =
  "Music is not reachable right now. Try again in a moment.";
const cacheTtlMs = 6 * 60 * 60 * 1000;
const globalForMusic = globalThis as typeof globalThis & {
  relayMusicCache?: Map<string, { expiresAt: number; tracks: MusicTrack[] }>;
};
const cache = globalForMusic.relayMusicCache ?? new Map();
globalForMusic.relayMusicCache = cache;

const trustedPreview = /^https:\/\/[a-z0-9.-]+\.(apple|mzstatic)\.com\//i;

function toTrack(item: ItunesTrack): MusicTrack | null {
  if (!item.previewUrl || !trustedPreview.test(item.previewUrl)) return null;
  const artwork = item.artworkUrl100?.replace("100x100bb", "300x300bb") ?? "";
  return {
    id: String(item.trackId),
    title: item.trackName,
    artist: item.artistName,
    artworkUrl: trustedPreview.test(artwork) ? artwork : "",
    previewUrl: item.previewUrl,
    durationMs: item.trackTimeMillis ?? 30_000,
  };
}

async function fetchTracks(params: Record<string, string>) {
  const url = new URL("https://itunes.apple.com/search");
  for (const [key, value] of Object.entries({
    media: "music",
    entity: "song",
    country: "IN",
    ...params,
  }))
    url.searchParams.set(key, value);
  return request(url);
}

async function request(url: URL): Promise<MusicTrack[]> {
  const key = url.toString();
  const cached = cache.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.tracks;
  const response = await fetch(url, {
    signal: AbortSignal.timeout(6000),
  }).catch(() => null);
  if (!response?.ok) throw unavailable(musicUnavailable);
  const parsed = itunesSchema.safeParse(
    await response.json().catch(() => null),
  );
  if (!parsed.success) throw unavailable(musicUnavailable);
  const tracks = parsed.data.results
    .map(toTrack)
    .filter((track): track is MusicTrack => track !== null);
  cache.set(key, { expiresAt: Date.now() + cacheTtlMs, tracks });
  return tracks;
}

function unique(tracks: MusicTrack[]) {
  const seen = new Set<string>();
  return tracks.filter((track) => {
    const key = `${track.title.toLowerCase()}|${track.artist.toLowerCase()}`;
    if (seen.has(key) || seen.has(track.id)) return false;
    seen.add(key);
    seen.add(track.id);
    return true;
  });
}

export async function artistTracks(name: string, limit = 25) {
  const artist = curatedArtists.find((item) => item.name === name);
  if (!artist) return [];
  const tracks = await fetchTracks({
    term: artist.term,
    attribute: "artistTerm",
    limit: "50",
  });
  return unique(
    tracks.filter((track) => artist.matches.test(track.artist)),
  ).slice(0, limit);
}

function interleave(lists: MusicTrack[][]) {
  const result: MusicTrack[] = [];
  const longest = Math.max(0, ...lists.map((list) => list.length));
  for (let index = 0; index < longest; index += 1)
    for (const list of lists) {
      const track = list[index];
      if (track) result.push(track);
    }
  return result;
}

export async function featuredTracks() {
  const lists = await Promise.all(
    featuredArtists.map((name) =>
      artistTracks(name, 5).catch((): MusicTrack[] => []),
    ),
  );
  return unique(interleave(lists)).slice(0, 40);
}

export async function searchTracks(query: string) {
  const term = query.trim();
  if (!term) return featuredTracks();
  return unique(await fetchTracks({ term, limit: "30" }));
}

export async function lookupTrack(trackId: string) {
  const url = new URL("https://itunes.apple.com/lookup");
  url.searchParams.set("id", trackId);
  url.searchParams.set("country", "IN");
  url.searchParams.set("entity", "song");
  const tracks = await request(url);
  return tracks.find((track) => track.id === trackId) ?? null;
}
