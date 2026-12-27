import { load } from "@/lib/load";
import { site, pathFor } from "@/lib/portfolio";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  return [
    { url: site },
    { url: site + "/recruiter" },
    ...(await load()).projects.map((r) => ({
      url: site + pathFor(r),
      lastModified: r.updated_at,
    })),
  ];
}
