import { cache } from "react";
import type { Portfolio } from "./portfolio";
import fallback from "./fallback.json";
let recent: Portfolio | undefined;
export const load = cache(async (project = ""): Promise<Portfolio> => {
  const api = new URL(
    process.env.API_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      "http://localhost:5000",
  ).origin;
  try {
    const response = await fetch(
      `${api}/api/portfolio?project=${encodeURIComponent(project)}`,
      { cache: "no-store", signal: AbortSignal.timeout(4000) },
    );
    if (response.ok) {
      const data: Portfolio = await response.json();
      if (!project) recent = data;
      return data;
    }
  } catch {}
  if (recent) return recent;
  // A fresh worker cannot know which repos the administrator hid.
  if (process.env.API_URL || process.env.NEXT_PUBLIC_API_URL)
    return { ...fallback, projects: [] };
  return fallback;
});
