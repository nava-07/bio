"use client";
import { useState, useEffect, useRef } from "react";
import { useTheme } from "next-themes";
import dynamic from "next/dynamic";
import { FaGithub, FaLinkedin, FaReact, FaJava } from "react-icons/fa";
import { SiPython } from "react-icons/si";
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Mail,
  Sun,
  Moon,
  X,
  Download,
  FileText,
  MapPin,
  GitFork,
  Layers,
  GraduationCap,
  Award,
  Trophy,
  CodeXml,
  Sparkles,
  BriefcaseBusiness,
  Command,
  Copy,
  Search,
} from "lucide-react";
import { Portfolio, Entry, pathFor, unique } from "@/lib/portfolio";
import { Gallery, Skills } from "./Showcase";
import { Assistant, ContactForm } from "./Connect";
import Background3D from "./Background3D";
import ModuleNav from "./ModuleNav";

const sections = [
  "Home",
  "About",
  "Skills",
  "Projects",
  "Experience",
  "Education",
  "Achievements",
  "Hackathons",
  "Certifications",
  "Technologies",
  "Statistics",
  "Resume",
  "Contact",
];
const Terminal = dynamic(() => import("./HackerTerminal"), { ssr: false });
type Props = { data: Portfolio };
function Header({ data, onSearch }: { onSearch: () => void } & Props) {
  const [active, setActive] = useState("Home");
  const { resolvedTheme, setTheme } = useTheme();
  useEffect(() => {
    function scroll() {
      const ids = sections.filter(
        (s) =>
          (document.getElementById(s.toLowerCase())?.getBoundingClientRect()
            .top ?? Infinity) < 195,
      );
      setActive(
        window.innerHeight + scrollY >=
          document.documentElement.scrollHeight - 5
          ? "Contact"
          : ids.at(-1) || "Home",
      );
    }
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    return () => window.removeEventListener("scroll", scroll);
  }, []);
  return (
    <header className="mast">
      <div className="bar">
        <a
          href="#home"
          aria-label={`${data.profile.name} home`}
          className="logo"
        >
          <img src="/np.svg" width={44} height={34} alt="" />
        </a>
        <ModuleNav label="Portfolio sections">
          {sections.map((s) => (
            <a
              aria-current={active === s ? "location" : undefined}
              key={s}
              href={"#" + s.toLowerCase()}
            >
              {s}
            </a>
          ))}
        </ModuleNav>
        <div className="controls">
          <button
            aria-label="Command palette (Ctrl K)"
            title="Ctrl + K"
            onClick={onSearch}
          >
            <Command />
          </button>
          <button
            aria-label="Switch theme"
            onClick={() =>
              setTheme(resolvedTheme === "dark" ? "light" : "dark")
            }
          >
            <Sun className="sun" />
            <Moon className="moon" />
          </button>
          <a
            href="/recruiter"
            className="recruit"
            aria-label="Recruiter mode"
            title="Recruiter mode"
          >
            <BriefcaseBusiness />
            <b>
              Recruiter<span> mode</span>
            </b>
          </a>
          <a
            className="navcv"
            href={data.resume ? data.resume + "?download=1" : "#resume"}
            aria-label="Resume"
          >
            <FileText />
          </a>
        </div>
      </div>
    </header>
  );
}
function Portrait({ data }: { data: Portfolio }) {
  if (!data.profile.photoUrl) return null;
  return (
    <div className="portrait" aria-label="Developer portrait">
      <img
        fetchPriority="high"
        className="person"
        width={960}
        height={1024}
        alt={data.profile.name}
        src={data.profile.photoUrl}
        srcSet={
          data.profile.photoUrl === "/portrait.webp"
            ? "/portrait-small.webp 640w, /portrait.webp 960w"
            : undefined
        }
        sizes="(max-width: 750px) min(81vw, 380px), min(44vw, 555px)"
        onError={(e) => {
          e.currentTarget.removeAttribute("srcset");
          if (!e.currentTarget.src.endsWith("/portrait.webp"))
            e.currentTarget.src = "/portrait.webp";
        }}
      />
      <div aria-hidden className="tile react">
        <FaReact />
      </div>
      <div aria-hidden className="tile code">
        <CodeXml />
      </div>
      <div aria-hidden className="tile java">
        <FaJava />
      </div>
      <div aria-hidden className="tile python">
        <SiPython />
      </div>
    </div>
  );
}
export function ResumeLink({ data }: { data: Portfolio }) {
  if (!data.resume && !data.profile.email) return null;
  return data.resume ? (
    <a
      className="btn"
      href={data.resume + (data.resume.startsWith("/") ? "?download=1" : "")}
      download
    >
      <Download />
      Download Resume
    </a>
  ) : (
    <a
      className="btn"
      href={`mailto:${data.profile.email}?subject=Resume%20request`}
    >
      <FileText />
      Request Resume
    </a>
  );
}
function Hero({ data }: Props) {
  const { profile: p, projects, stats } = data;
  const [role, set] = useState(0);
  const roles = unique([
    ...p.title.split("|").map((s) => s.trim()),
    ...p.extraRoles.split("|").map((s) => s.trim()),
  ]);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => set((n) => (n + 1) % roles.length), 3600);
    return () => clearInterval(id);
  }, [roles.length]);
  const numbers = [
    {
      icon: GitFork,
      label: "Public repos",
      n: stats.public_repos,
      href: "#statistics",
    },
    {
      icon: Layers,
      label: "Featured projects",
      n: projects.filter((x) => x.featured).length,
      href: "#projects",
    },
    {
      icon: Award,
      label: "Certifications",
      n: data.certifications.length,
      href: "#certifications",
    },
    {
      icon: Trophy,
      label: "Hackathons",
      n: data.hackathons.filter(
        (x) => x.status && !/registered/i.test(x.status),
      ).length,
      href: "#hackathons",
    },
    {
      icon: GraduationCap,
      label: p.cgpa && "Current CGPA",
      n: p.cgpa,
      href: "#education",
    },
  ].filter((x) => x.label);
  return (
    <section id="home">
      <div className="hero">
        <div className="identity">
          {p.location && (
            <div className="place">
              <MapPin />
              {p.location}
            </div>
          )}
          <h1>
            Hello, I’m
            <br />
            <strong>
              {p.name}
              <span>.</span>
            </strong>
          </h1>
          <div className="role">
            <span>&lt;/&gt;</span>
            <b key={role}>{roles[role]}</b>
            <i />
          </div>
          {p.tagline && (
            <p className="tagline">
              {p.tagline.split(". ").map((l, i) => (
                <span key={l}>
                  {i ? " " : ""}
                  {l}
                  {i === 0 && p.tagline.includes(". ") ? "." : ""}
                </span>
              ))}
            </p>
          )}
          <div className="actions">
            <a href="#projects" className="btn primary">
              Explore My Work <ArrowRight />
            </a>
            <ResumeLink data={data} />
          </div>
          <div className="social">
            {p.githubUrl && (
              <a
                href={p.githubUrl}
                title="View GitHub"
                aria-label="View GitHub"
              >
                <FaGithub />
              </a>
            )}
            {p.linkedinUrl && (
              <a href={p.linkedinUrl} aria-label="LinkedIn">
                <FaLinkedin />
              </a>
            )}
            {(p.githubUrl || p.linkedinUrl) && <i />}
            <a href="#contact">
              <Mail />
              Contact Me <ArrowUpRight />
            </a>
          </div>
        </div>
        <Portrait data={data} />
      </div>
      {!!numbers.length && (
        <div className="metrics">
          {numbers.map(({ icon: Icon, label, n, href }) => (
            <a key={href} href={href}>
              <Icon />
              <div>
                <b>{n}</b>
                <small>{label}</small>
              </div>
            </a>
          ))}
        </div>
      )}
    </section>
  );
}
export function Records({
  entries,
  cgpa,
  work = false,
}: {
  entries: Entry[];
  cgpa?: string;
  work?: boolean;
}) {
  return (
    <div className="records">
      {entries.map((r, i) => (
        <article key={i}>
          <div>
            {r.date && <small>{r.date}</small>}
            <h3>
              {work && <BriefcaseBusiness aria-hidden />} {r.title}
            </h3>
            {r.organization && <b>{r.organization}</b>}
            {[r.description, r.project, !work && r.skills, r.credential]
              .filter(Boolean)
              .map((t, j) => (
                <p key={j}>{t}</p>
              ))}
            {work && r.skills && (
              <div className="tags">
                {unique(r.skills.split(",").map((s) => s.trim())).map((s) => (
                  <span key={s}>{s}</span>
                ))}
              </div>
            )}
            <div className="actions">
              {[r.verificationUrl, r.imageUrl, r.pdfUrl].map(
                (href, j) =>
                  href && (
                    <a
                      className="textlink"
                      key={j}
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {["Verify", "View image", "View PDF"][j]} <ArrowUpRight />
                    </a>
                  ),
              )}
            </div>
          </div>
          <strong>{cgpa && i === 0 ? `CGPA ${cgpa}/10` : r.status}</strong>
        </article>
      ))}
    </div>
  );
}
export default function MainSite({
  data,
  preview = false,
}: Props & { preview?: boolean }) {
  const { profile: p, stats, projects } = data;
  const [mode, show] = useState(""),
    [query, setQuery] = useState(""),
    [top, setTop] = useState(false),
    [copied, copy] = useState(""),
    [terminal, openTerminal] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const backgroundDialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        show("Search");
      }
    }
    function scroll() {
      setTop(scrollY > 700);
    }
    window.addEventListener("keydown", key);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("scroll", scroll);
    };
  }, []);
  useEffect(() => {
    if (mode) dialog.current?.showModal();
    else dialog.current?.close();
  }, [mode]);
  const langs = unique(projects.map((r) => r.language || ""))
    .map((name) => ({
      name,
      n: projects.filter((r) => r.language === name).length,
    }))
    .sort((a, b) => b.n - a.n);
  const links = [
    ...sections.map((title) => ({
      title,
      href: "#" + title.toLowerCase(),
    })),
    { title: "Recruiter mode", href: "/recruiter" },
    ...projects.map((r) => ({ title: r.title, href: pathFor(r) })),
  ];
  return (
    <main className="bio">
      <Background3D
        settings={data.background}
        preview={preview}
        dialog={backgroundDialog}
      />
      <Header data={data} onSearch={() => show("Search")} />
      <div className="wrap">
        <Hero data={data} />
        {p.notice && <p className="panel">{p.notice}</p>}
        <section id="about">
          <h2>About me</h2>
          <div className="about">
            {(p.aboutHeadline || p.summary || p.branding) && (
              <article className="panel">
                {p.aboutHeadline && <h3>{p.aboutHeadline}</h3>}
                <p>{p.summary}</p>
                <p>{p.branding}</p>
              </article>
            )}
            {!!data.education.length && (
              <article className="panel">
                <small>
                  {["Education", p.nationality].filter(Boolean).join(" · ")}
                </small>
                <h3>{data.education[0]?.title}</h3>
                <p>
                  {[
                    data.education[0]?.organization,
                    p.cgpa && `${p.cgpa}/10 CGPA`,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </article>
            )}
            {(p.interests || p.goals) && (
              <article className="panel">
                <small>Interests & direction</small>
                <p>{p.interests}</p>
                <p>{p.goals}</p>
              </article>
            )}
          </div>
        </section>
        <section id="skills">
          <h2>Technical skills</h2>
          <Skills data={data} />
        </section>
        <section id="projects">
          <h2>Projects</h2>
          <Gallery projects={projects} />
        </section>
        <section id="experience">
          <h2>Experience</h2>
          <Records entries={data.experience} work />
        </section>
        <section id="education">
          <h2>Education</h2>
          <Records entries={data.education} cgpa={p.cgpa} />
        </section>
        {(["achievements", "hackathons", "certifications"] as const).map(
          (k) => (
            <section key={k} id={k}>
              <h2>{k}</h2>
              <Records entries={data[k]} />
            </section>
          ),
        )}
        <section id="technologies">
          <h2>Technologies</h2>
          <div className="tags">
            {unique([
              ...(data.technologies ?? []),
              ...projects.flatMap((project) => project.technologies),
            ]).map((tech) => (
              <span key={tech}>{tech}</span>
            ))}
          </div>
        </section>
        <section id="statistics">
          <h2>Developer statistics</h2>
          <div className="columns">
            <div>
              {p.githubUrl && (
                <h3>
                  <a href={p.githubUrl} className="textlink">
                    <FaGithub /> GitHub <ArrowUpRight />
                  </a>
                </h3>
              )}
              <p>
                {stats.public_repos} public repositories ·{" "}
                {projects.reduce((n, r) => n + r.stars, 0)} stars ·{" "}
                {stats.followers} followers
              </p>
              <small>Synced {stats.syncedAt.slice(0, 10)}</small>
              {data.profiles.map((r) => (
                <p key={r.title}>
                  <a href={r.profileUrl}>{r.title} ↗</a>
                </p>
              ))}
            </div>
            <div>
              {langs.map(({ name, n }) => (
                <div className="dist" key={name}>
                  {name}
                  <meter min={0} max={projects.length} value={n} />
                  {n}
                </div>
              ))}
            </div>
          </div>
        </section>
        <section id="resume">
          <h2>Resume</h2>
          <div className="actions">
            <ResumeLink data={data} />
            {data.resume && (
              <>
                <button className="btn" onClick={() => show("Resume")}>
                  Preview PDF
                </button>
                <a href={data.resume} target="_blank" rel="noreferrer">
                  Full screen ↗
                </a>
              </>
            )}
            <a className="textlink" href="/recruiter">
              Recruiter overview <ArrowUpRight />
            </a>
          </div>
        </section>
        <section id="contact">
          <h2>Contact</h2>
          <div className="columns">
            <div>
              <h3>{p.name}</h3>
              <p>{p.location}</p>
              {p.email && (
                <div className="actions">
                  <a href={"mailto:" + p.email}>{p.email}</a>
                  <button
                    aria-label="Copy email"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(p.email);
                        copy("Copied");
                      } catch {
                        copy("Select the address to copy");
                      }
                    }}
                  >
                    <Copy />
                  </button>
                  <small role="status">{copied}</small>
                </div>
              )}
              <p>
                {p.githubUrl && <a href={p.githubUrl}>GitHub ↗</a>}{" "}
                {p.linkedinUrl && <a href={p.linkedinUrl}>LinkedIn ↗</a>}
              </p>
            </div>
            <ContactForm />
          </div>
        </section>
      </div>
      <aside>
        {top && (
          <a href="#home" aria-label="Back to top">
            <ArrowUp />
          </a>
        )}
        {p.assistant && (
          <button
            onClick={() => show("Ask about " + p.name)}
            aria-label="Portfolio assistant"
          >
            <Sparkles />
          </button>
        )}
      </aside>
      {terminal && (
        <Terminal isOpen={terminal} onClose={() => openTerminal(false)} />
      )}
      <dialog
        ref={dialog}
        aria-label={mode}
        onClose={() => {
          show("");
          setQuery("");
        }}
      >
        <div className="dialoghead">
          <h3>{mode}</h3>
          <button aria-label="Close" onClick={() => show("")}>
            <X />
          </button>
        </div>
        {mode === "Search" &&
          "developer terminal".includes(query.toLowerCase()) && (
            <button
              className="command"
              onClick={() => {
                show("");
                openTerminal(true);
              }}
            >
              Developer terminal
            </button>
          )}
        {mode === "Search" ? (
          <>
            <label className="search">
              <Search />
              <input
                autoFocus
                placeholder="Search sections or projects"
                aria-label="Search commands"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            {!preview &&
              data.background.enabled &&
              "background settings".includes(query.toLowerCase()) && (
                <button
                  className="command"
                  onClick={() => {
                    dialog.current?.close();
                    backgroundDialog.current?.showModal();
                  }}
                >
                  Background settings
                </button>
              )}
            {links
              .filter((l) =>
                l.title.toLowerCase().includes(query.toLowerCase()),
              )
              .map((l) => (
                <a
                  className="command"
                  key={l.href}
                  href={l.href}
                  onClick={() => show("")}
                >
                  {l.title}
                </a>
              ))}
          </>
        ) : mode === "Resume" ? (
          <iframe src={data.resume} title="Resume preview" />
        ) : (
          mode && (
            <Assistant data={data} preview={preview} close={() => show("")} />
          )
        )}
      </dialog>
    </main>
  );
}
