import { notFound } from "next/navigation";
import Link from "next/link";
import { load } from "@/lib/load";
import { site, pathFor } from "@/lib/portfolio";
import { Artwork, RepoLinks } from "@/components/Showcase";
import Background3D from "@/components/Background3D";
type Props = { params: Promise<{ id: string }> };
async function find({ params }: Props) {
  const { id } = await params;
  const data = await load(id);
  const repo = data.projects.find((r) => r.name === id || String(r.id) === id);
  if (!repo) notFound();
  return repo;
}
export async function generateMetadata(props: Props) {
  const r = await find(props);
  const title = r.title + " | Navaneeth P";
  return {
    title,
    description: r.summary,
    alternates: { canonical: pathFor(r) },
    openGraph: {
      title,
      description: r.summary,
      images: [r.imageUrl || "/share.jpg"],
    },
  };
}
export default async function Detail(props: Props) {
  const r = await find(props);
  const schema = {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: r.title,
    description: r.summary,
    codeRepository: r.html_url || undefined,
    programmingLanguage: r.languages,
    url: site + pathFor(r),
  };
  const notes = r.readme
    ?.split(/^## /m)
    .filter((s) =>
      /^[^\w\n]*(?:key features|features|architecture overview|system architecture|key highlights|core features|core innovation|how it works|multi-agent)/i.test(
        s,
      ),
    )
    .flatMap((s) => s.split("\n").filter((line) => /^[-*] .*?\*\*/.test(line)))
    .map((line) =>
      line
        .replace(/^[-*] [^a-z0-9*]*/i, "")
        .replace(/\*\*|`/g, "")
        .replace(/\[([^\\\]]+)\]\([^)]+\)/g, "$1"),
    )
    .filter((line) => line.length > 12 && line.length < 420)
    .slice(0, 6);
  return (
    <main className="sheet cosmic-sheet">
      <Background3D settings={(await load()).background} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />
      <Link className="textlink" href="/#projects">
        ← All projects
      </Link>
      <h1>{r.title}</h1>
      <small>
        {r.category} · {r.status}
        {r.full_name && ` · Updated ${r.updated_at.slice(0, 10)}`}
      </small>
      <p>{r.summary}</p>
      <RepoLinks r={r} />
      <Artwork r={r} />
      <div className="tags">
        {r.technologies.map((s) => (
          <span key={s}>{s}</span>
        ))}
      </div>
      {Object.entries({
        Problem: r.problem,
        Solution: r.solution,
        "Implemented features": r.features,
        Architecture: r.architecture,
        "Development challenges": r.challenges,
        "Planned work": r.roadmap,
      }).map(
        ([key, s]) =>
          s && (
            <section key={key}>
              <h2>{key}</h2>
              <p>{s}</p>
            </section>
          ),
      )}
      {notes?.length ? (
        <section>
          <h2>From the repository documentation</h2>
          {notes.map((n, i) => (
            <p style={{ whiteSpace: "pre-line" }} key={i}>
              {n.replace(/\*\*|`/g, "").slice(0, 1800)}
            </p>
          ))}
        </section>
      ) : null}
      {[...r.screenshots, r.imageUrl].map(
        (s, i) =>
          s && (
            <a key={i} href={s} target="_blank" rel="noreferrer">
              <img loading="lazy" src={s} alt={`${r.title} preview ${i + 1}`} />
            </a>
          ),
      )}
      {r.full_name && (
        <>
          <p>
            {r.stars} stars · {r.forks} forks · Created{" "}
            {r.created_at.slice(0, 10)}
          </p>
          <a href={r.html_url} className="textlink">
            {r.full_name} ↗
          </a>
        </>
      )}
    </main>
  );
}
