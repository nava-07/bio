import type fallback from "./fallback.json";
export type Entry = {
  title: string;
  organization?: string;
  description?: string;
  skills?: string;
  date?: string;
  status?: string;
  project?: string;
  verificationUrl?: string;
  credential?: string;
  imageUrl?: string;
  pdfUrl?: string;
  profileUrl?: string;
};
export type Project = Omit<
  (typeof fallback.projects)[number],
  "id" | "screenshots" | "languages" | "technologies"
> & {
  id: number | string;
  languages: string[];
  technologies: string[];
  imageUrl?: string;
  screenshots: string[];
  readme?: string;
  problem?: string;
  solution?: string;
  features?: string;
  architecture?: string;
  challenges?: string;
  roadmap?: string;
};
export type Portfolio = Omit<
  typeof fallback,
  | "technologies"
  | "projects"
  | "profiles"
  | "experience"
  | "achievements"
  | "education"
  | "certifications"
  | "hackathons"
> & { projects: Project[]; technologies: string[] } & Record<
    | "profiles"
    | "experience"
    | "achievements"
    | "education"
    | "certifications"
    | "hackathons",
    Entry[]
  >;
export const site = "https://bio-khaki.vercel.app";
export const pathFor = (r: Project) =>
  "/projects/" + encodeURIComponent(r.name);
export const unique = (values: string[]) =>
  Array.from(new Set(values.filter(Boolean)));
