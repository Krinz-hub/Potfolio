import { existsSync, readdirSync } from "node:fs";
import path from "node:path";

export type Print = { src: string; caption: string };

// Files are discovered during static export. Numeric prefixes control order.
export function getPrints(): Print[] {
  const folder = path.join(process.cwd(), "public", "gallery");
  if (!existsSync(folder)) return [];
  return readdirSync(folder, {
    withFileTypes: true,
  })
    .filter(
      (file) =>
        file.isFile() &&
        !file.name.startsWith(".") &&
        /\.(png|jpe?g|webp|avif|gif)$/i.test(file.name),
    )
    .map((file) => file.name)
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }))
    .map((file, i) => ({
      src: "/gallery/" + encodeURIComponent(file),
      caption:
        file
          .replace(/\.[^.]+$/, "")
          .replace(/^\d+[-_ ]+/, "")
          .replace(/[-_]+/g, " ")
          .trim() || "Print " + (i + 1),
    }));
}
