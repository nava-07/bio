import { site } from "@/lib/portfolio";
export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin/", "/api/"] },
    sitemap: site + "/sitemap.xml",
  };
}
