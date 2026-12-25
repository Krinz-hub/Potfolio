import { videos as savedVideos } from "@/data/videos";
import { getPrints } from "@/lib/gallery";
import { Portfolio } from "@/components/portfolio";
import { getUploads } from "@/lib/uploads";
import { fetchProjects } from "@/lib/github";
import { savedProjects } from "@/data/projects";

export default async function Home() {
  const [videos, projects] =
    process.env.OFFLINE_BUILD === "1"
      ? ([savedVideos, savedProjects] as const)
      : await Promise.all([
          getUploads(),
          fetchProjects(AbortSignal.timeout(6000)).catch(() => savedProjects),
        ]);
  return <Portfolio projects={projects} videos={videos} prints={getPrints()} />;
}
