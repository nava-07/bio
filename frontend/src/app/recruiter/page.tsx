import { load } from "@/lib/load";
import { pathFor } from "@/lib/portfolio";
import { Records, ResumeLink } from "@/components/MainSite";
import Print from "./print";
import Link from "next/link";
import Background3D from "@/components/Background3D";
export const metadata = {
  title: "Navaneeth P | Recruiter overview",
  alternates: { canonical: "/recruiter" },
};
export default async function Page() {
  const d = await load(),
    p = d.profile;
  return (
    <main className="sheet recruiter-sheet cosmic-sheet">
      <Background3D settings={d.background} />
      <div className="actions noprint">
        <Link href="/">← Portfolio</Link>
        <Print />
        <ResumeLink data={d} />
      </div>
      <h1>{p.name}</h1>
      <b>{p.title}</b>
      <p>
        {p.location} {p.email && <a href={"mailto:" + p.email}>{p.email}</a>}{" "}
        {p.githubUrl && <a href={p.githubUrl}>GitHub ↗</a>}{" "}
        {p.linkedinUrl && <a href={p.linkedinUrl}>LinkedIn ↗</a>}
      </p>
      <p>{p.summary}</p>
      <h2>Core skills</h2>
      {d.skills
        .filter((s) => s.level === "Core")
        .map((s) => s.title)
        .join(" · ")}
      <h2>Experience</h2>
      <Records entries={d.experience} />
      <h2>Education</h2>
      <Records entries={d.education} cgpa={p.cgpa} />
      <h2>Featured projects</h2>
      {d.projects
        .filter((r) => r.featured)
        .map((r) => (
          <article key={r.id}>
            <a className="textlink" href={r.html_url || pathFor(r)}>
              {r.title}
              {r.full_name && ` · ${r.full_name}`} ↗
            </a>
            <p>{r.summary}</p>
          </article>
        ))}
      <h2>Achievements & credentials</h2>
      <Records
        entries={[...d.achievements, ...d.hackathons, ...d.certifications]}
      />
    </main>
  );
}
