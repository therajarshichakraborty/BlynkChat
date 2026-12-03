import "server-only";
import { z } from "zod";
import type { MusicTrack } from "@/types/story";
import { unavailable } from "../errors";

type SearchQuery = {
  term: string;
  attribute?: "artistTerm";
};

type MusicCollection = {
  name: string;
  queries: SearchQuery[];
  keep: (track: ItunesTrack) => boolean;
};

function byArtist(
  name: string,
  term: string,
  matches: RegExp,
): MusicCollection {
  return {
    name,
    queries: [{ term, attribute: "artistTerm" }],
    keep: (track) => matches.test(track.artistName),
  };
}

const nonBangla = /bollywood|malayalam|tamil|telugu|kannada|punjabi/i;

const rayFilms = [
  "Satyajit Ray",
  "Sonar Kella",
  "Charulata",
  "Hirak Rajar Deshe",
  "Goopy Gyne Bagha Byne",
  "Joy Baba Felunath",
  "Aranyer Din Ratri",
];

export const curatedCollections: MusicCollection[] = [
  {
    name: "Satyajit Ray",
    queries: rayFilms.map((term, index) =>
      index === 0 ? { term, attribute: "artistTerm" } : { term },
    ),
    keep: (track) => /satyajit ray/i.test(track.artistName),
  },
  {
    name: "Pather Panchali",
    queries: [
      { term: "Pather Panchali" },
      { term: "Apu Trilogy Ravi Shankar" },
    ],
    keep: (track) =>
      /pather panchali|apur sansar|aparajito|apu/i.test(
        `${track.trackName} ${track.collectionName ?? ""}`,
      ) && /ravi shankar|anoushka shankar|satyajit ray/i.test(track.artistName),
  },
  {
    name: "Ray film songs",
    queries: [
      { term: "Goopy Gyne Bagha Byne" },
      { term: "Hirak Rajar Deshe" },
      { term: "Goopy Bagha Phire Elo" },
    ],
    keep: (track) =>
      /goopy|hirak rajar/i.test(track.collectionName ?? "") &&
      !/satyajit ray/i.test(track.artistName),
  },
  {
    name: "Piku",
    queries: [{ term: "Piku" }, { term: "Piku Theme" }],
    keep: (track) =>
      /^piku/i.test(track.collectionName ?? "") ||
      /piku theme/i.test(track.trackName),
  },
  {
    name: "Golden era",
    queries: [
      { term: "Sandhya Mukherjee", attribute: "artistTerm" },
      { term: "Shyamal Mitra", attribute: "artistTerm" },
      { term: "Manna Dey", attribute: "artistTerm" },
      { term: "Kishore Kumar Bengali" },
      { term: "Manabendra Mukherjee", attribute: "artistTerm" },
    ],
    keep: (track) =>
      /sandhya mukherjee|shyamal mitra|manna dey|kishore kumar|manabendra/i.test(
        track.artistName,
      ) && !nonBangla.test(track.primaryGenreName ?? ""),
  },
  {
    name: "Rabindrasangeet",
    queries: [
      { term: "Debabrata Biswas", attribute: "artistTerm" },
      { term: "Rabindra Sangeet" },
      { term: "Suchitra Mitra", attribute: "artistTerm" },
    ],
    keep: (track) =>
      !nonBangla.test(track.primaryGenreName ?? "") &&
      track.trackName.toLowerCase() !== "rabindra sangeet",
  },
  byArtist("Chandrabindoo", "Chandrabindoo", /chandrabindo/i),
  byArtist("Fossils", "Fossils", /fossils/i),
  byArtist("Cactus", "Cactus", /^cactus$/i),
  byArtist("Mohiner Ghoraguli", "Mohiner Ghoraguli", /mohiner ghoraguli/i),
  byArtist("Lakkhichhara", "Lakkhichhara", /lakkhichhara/i),
  byArtist("Prithibi", "Prithibi", /^prithibi$/i),
  byArtist("Anjan Dutt", "Anjan Dutt", /anjan dutt/i),
  byArtist("Kabir Suman", "Kabir Suman", /kabir suman/i),
  byArtist("Nachiketa", "Nachiketa", /nachiketa/i),
  byArtist("Anupam Roy", "Anupam Roy", /anupam roy/i),
  byArtist("Rupam Islam", "Rupam Islam", /rupam islam/i),
  byArtist("Hemanta Mukherjee", "Hemanta Mukherjee", /hemanta mukherjee/i),
  byArtist("Arnob", "Arnob", /^arnob/i),
  byArtist("Shilajit", "Shilajit", /^(shilajit|silajit)/i),
  byArtist("Somlata", "Somlata", /somlata/i),
  byArtist("Iman Chakraborty", "Iman Chakraborty", /iman chakraborty/i),
  byArtist("Lagnajita", "Lagnajita Chakraborty", /lagnajita/i),
  byArtist("Pota", "Pota", /^pota$/i),
  byArtist("Lopamudra", "Lopamudra Mitra", /lopamudra/i),
  byArtist("Anindya Chatterjee", "Anindya Chatterjee", /anindya chatterjee/i),
  byArtist("Rupankar", "Rupankar", /rupankar/i),
];

const featuredCollections = [
  "Chandrabindoo",
  "Satyajit Ray",
  "Fossils",
  "Piku",
  "Cactus",
  "Mohiner Ghoraguli",
  "Pather Panchali",
  "Golden era",
  "Lakkhichhara",
  "Rabindrasangeet",
  "Anjan Dutt",
  "Ray film songs",
  "Anupam Roy",
  "Hemanta Mukherjee",
  "Nachiketa",
  "Arnob",
  "Prithibi",
];

const itunesSchema = z.object({
  results: z.array(
    z.object({
      kind: z.string().optional(),
      trackId: z.number(),
      trackName: z.string(),
      artistName: z.string(),
      collectionName: z.string().optional(),
      primaryGenreName: z.string().optional(),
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
  relayMusicCache?: Map<string, { expiresAt: number; tracks: ItunesTrack[] }>;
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

function searchUrl(params: Record<string, string>) {
  const url = new URL("https://itunes.apple.com/search");
  for (const [key, value] of Object.entries({
    media: "music",
    entity: "song",
    country: "IN",
    ...params,
  }))
    url.searchParams.set(key, value);
  return url;
}

async function request(url: URL): Promise<ItunesTrack[]> {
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
  cache.set(key, {
    expiresAt: Date.now() + cacheTtlMs,
    tracks: parsed.data.results,
  });
  return parsed.data.results;
}

function playable(items: ItunesTrack[]) {
  return items
    .map(toTrack)
    .filter((track): track is MusicTrack => track !== null);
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

export async function collectionTracks(name: string, limit = 40) {
  const collection = curatedCollections.find((item) => item.name === name);
  if (!collection) return [];
  const results = await Promise.all(
    collection.queries.map((query) =>
      request(
        searchUrl({
          term: query.term,
          limit: "50",
          ...(query.attribute ? { attribute: query.attribute } : {}),
        }),
      ).catch((): ItunesTrack[] => []),
    ),
  );
  return unique(
    interleave(results.map((items) => playable(items.filter(collection.keep)))),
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
    featuredCollections.map((name) =>
      collectionTracks(name, 5).catch((): MusicTrack[] => []),
    ),
  );
  return unique(interleave(lists)).slice(0, 70);
}

export async function searchTracks(query: string) {
  const term = query.trim();
  if (!term) return featuredTracks();
  return unique(playable(await request(searchUrl({ term, limit: "40" }))));
}

export async function lookupTrack(trackId: string) {
  const url = new URL("https://itunes.apple.com/lookup");
  url.searchParams.set("id", trackId);
  url.searchParams.set("country", "IN");
  url.searchParams.set("entity", "song");
  const tracks = playable(await request(url));
  return tracks.find((track) => track.id === trackId) ?? null;
}
