"use client";
import { useState } from "react";
import {
  FaJava,
  FaReact,
  FaNodeJs,
  FaGithub,
  FaPython,
  FaGitAlt,
  FaJs,
  FaHtml5,
  FaCss3Alt,
  FaLinux,
} from "react-icons/fa";
import {
  SiTypescript,
  SiMongodb,
  SiFlutter,
  SiMysql,
  SiVite,
  SiTensorflow,
  SiTailwindcss,
  SiNextdotjs,
} from "react-icons/si";
import { ArrowUpRight, CodeXml, Layers, Search, Star } from "lucide-react";
import { Portfolio, Project, unique, pathFor } from "@/lib/portfolio";
const icons: Record<string, typeof FaJava> = {
  Java: FaJava,
  React: FaReact,
  "Node.js": FaNodeJs,
  GitHub: FaGithub,
  Python: FaPython,
  Git: FaGitAlt,
  JavaScript: FaJs,
  HTML5: FaHtml5,
  CSS3: FaCss3Alt,
  Linux: FaLinux,
  TypeScript: SiTypescript,
  MongoDB: SiMongodb,
  Flutter: SiFlutter,
  MySQL: SiMysql,
  Vite: SiVite,
  TensorFlow: SiTensorflow,
  "Tailwind CSS": SiTailwindcss,
  "Next.js": SiNextdotjs,
};
function Filter({
  label,
  items,
  value,
  set,
}: {
  label: string;
  items: string[];
  value: string;
  set: (v: string) => void;
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => set(e.target.value)}
    >
      {items.map((item) => (
        <option key={item}>{item}</option>
      ))}
    </select>
  );
}
function Find({
  value,
  set,
  label,
}: {
  value: string;
  set: (s: string) => void;
  label: string;
}) {
  return (
    <label className="search">
      <Search />
      <input
        type="search"
        placeholder={label}
        aria-label={label}
        value={value}
        onChange={(e) => set(e.target.value)}
      />
    </label>
  );
}
export function Skills({ data }: { data: Portfolio }) {
  const [visited, visit] = useState<string[]>(["Languages"]);
  const [term, search] = useState(""),
    [cat, category] = useState("All categories"),
    [level, change] = useState("All levels");
  const filtering =
    !!term || cat !== "All categories" || level !== "All levels";
  const skills = data.skills.filter(
    (s) =>
      (cat === "All categories" || s.category === cat) &&
      (level === "All levels" || s.level === level) &&
      s.title.toLowerCase().includes(term.toLowerCase()),
  );
  return (
    <>
      <div className="filters">
        <Find label="Search skills" value={term} set={search} />
        <Filter
          label="Skill category"
          items={[
            "All categories",
            ...unique(data.skills.map((s) => s.category)),
          ]}
          value={cat}
          set={category}
        />
        <Filter
          label="Level"
          items={["All levels", "Core", "Familiar", "Learning"]}
          value={level}
          set={change}
        />
      </div>
      {!skills.length && <p>No skills match.</p>}
      {unique(skills.map((s) => s.category)).map((c) => (
        <details
          key={c}
          open={filtering || c === "Languages"}
          onToggle={(e) => {
            if (e.currentTarget.open && !visited.includes(c))
              visit((previous) => [...previous, c]);
          }}
        >
          <summary>{c}</summary>
          <div className="skills">
            {(filtering || visited.includes(c)) &&
              skills
                .filter((s) => s.category === c)
                .map((s) => {
                  const Icon = Object.hasOwn(icons, s.title)
                    ? icons[s.title]
                    : CodeXml;
                  const related = data.projects.filter((r) =>
                    r.technologies.includes(
                      s.title.replace(/^(HTML)5$|^(CSS)3$/, "$1$2"),
                    ),
                  );
                  return (
                    <article className="panel" key={s.title}>
                      <Icon aria-hidden /> {s.title}
                      <small>{s.level}</small>
                      {related.length > 0 && (
                        <details>
                          <summary>{related.length} related</summary>
                          {related.map((r) => (
                            <a className="command" key={r.id} href={pathFor(r)}>
                              {r.title}
                            </a>
                          ))}
                        </details>
                      )}
                    </article>
                  );
                })}
          </div>
        </details>
      ))}
    </>
  );
}
export function Artwork({ r }: { r: Project }) {
  const [broken, set] = useState(false);
  const src =
    r.screenshots[0] ||
    (r.name === "apnoai-task-2-navaneeth" ? "/apnoai.webp" : r.imageUrl);
  if (src && !broken)
    return (
      <img
        className="art"
        src={src}
        loading="lazy"
        onError={() => set(true)}
        alt={r.title}
      />
    );
  return (
    <div
      className="art brand"
      style={
        { "--hue": `${(r.order * 57 + 210) % 360}` } as React.CSSProperties
      }
    >
      <Layers />
      {r.title}
    </div>
  );
}
export function RepoLinks({ r }: { r: Project }) {
  return (
    <div className="actions">
      {r.html_url && (
        <a href={r.html_url} target="_blank" rel="noreferrer">
          {r.full_name ? (
            <>
              <FaGithub /> GitHub
            </>
          ) : (
            "Source"
          )}
        </a>
      )}
      {r.demo && (
        <a href={r.demo} target="_blank" rel="noreferrer">
          Live demo <ArrowUpRight />
        </a>
      )}
    </div>
  );
}
export function Gallery({ projects }: { projects: Project[] }) {
  const [term, search] = useState(""),
    [cat, category] = useState("All projects"),
    [tech, technology] = useState("All technologies"),
    [sort, order] = useState("Selected order");
  const query = term.trim().toLowerCase();
  const exact = projects.find((r) => r.name.toLowerCase() === query);
  const list = projects.filter(
    (r) =>
      (cat === "All projects" ||
        (cat === "Featured" && r.featured) ||
        r.category.split(", ").includes(cat) ||
        r.technologies.includes(cat)) &&
      (tech === "All technologies" || r.technologies.includes(tech)) &&
      (!exact || exact.id === r.id) &&
      [r.name, r.title, r.summary, r.category, ...r.technologies, ...r.topics]
        .join(" ")
        .toLowerCase()
        .includes(query),
  );
  list.sort((a, b) =>
    sort === "Recently updated"
      ? b.updated_at.localeCompare(a.updated_at)
      : sort === "Alphabetical"
        ? a.title.localeCompare(b.title)
        : sort === "Stars"
          ? b.stars - a.stars
          : a.order - b.order,
  );
  return (
    <>
      <div className="filters">
        <Find label="Search projects" value={term} set={search} />
        <Filter
          label="Project category"
          items={unique([
            "All projects",
            "Featured",
            "Java",
            "Machine learning",
            ...projects.flatMap((r) => r.category.split(", ")),
          ])}
          value={cat}
          set={category}
        />
        <Filter
          label="Technology"
          items={[
            "All technologies",
            ...unique(projects.flatMap((r) => r.technologies)).sort(),
          ]}
          value={tech}
          set={technology}
        />
        <Filter
          label="Sort projects"
          items={[
            "Selected order",
            "Recently updated",
            "Alphabetical",
            "Stars",
          ]}
          value={sort}
          set={order}
        />
      </div>
      <div className="gallery">
        {list.map((r) => (
          <article key={r.id} className="panel">
            <a href={pathFor(r)}>
              <Artwork r={r} />
            </a>
            <small>
              {r.category} · {r.status}{" "}
              {r.featured && <Star aria-label="Featured" />}
            </small>
            <h3>
              <a href={pathFor(r)}>{r.title}</a>
            </h3>
            {r.summary && <p>{r.summary}</p>}
            <div className="tags">
              {r.technologies.slice(0, 5).map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
            <RepoLinks r={r} />
            <a className="textlink" href={pathFor(r)}>
              Project details <ArrowUpRight />
            </a>
          </article>
        ))}
      </div>
      {!list.length && <p>No matching public projects.</p>}
    </>
  );
}
