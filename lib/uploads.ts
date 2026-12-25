import { videos, type Video } from "@/data/videos";

const channel = "UC-YJO4Wzoa3__38n6L8NJDA";
const entities: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
};

// This runs during static export only. YouTube's Atom feed contains no runtimes.
export async function getUploads(): Promise<Video[]> {
  try {
    const response = await fetch(
      "https://www.youtube.com/feeds/videos.xml?channel_id=" + channel,
      {
        signal: AbortSignal.timeout(5000),
      },
    );
    if (!response.ok) throw Error("YouTube " + response.status);
    const xml = await response.text();
    const uploads = new Map<string, Video>();
    for (const [entry] of xml.matchAll(/<entry>[\s\S]*?<\/entry>/g)) {
      const id = entry.match(/<yt:videoId>([\w-]{11})<\/yt:videoId>/)?.[1];
      const title = entry
        .match(/<title>([^<]+)<\/title>/)?.[1]
        .replace(/&(amp|lt|gt|quot|apos);/g, (_, key) => entities[key]);
      if (id && title)
        uploads.set(id, {
          id,
          title,
          short: entry.includes("youtube.com/shorts/"),
        });
    }
    if (uploads.size) return Array.from(uploads.values());
  } catch {
    console.warn("YouTube feed unavailable. Using saved videos.");
  }
  return videos;
}
