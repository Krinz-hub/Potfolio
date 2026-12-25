import { siteUrl } from "@/data/profile";
import type { MetadataRoute } from "next";

export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: siteUrl.href, changeFrequency: "weekly", priority: 1 }];
}
