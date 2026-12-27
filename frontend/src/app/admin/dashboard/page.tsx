"use client";
import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import type { Portfolio, Project } from "@/lib/portfolio";
import Background3D, { type Appearance } from "@/components/Background3D";
import ModuleNav from "@/components/ModuleNav";
const Preview = dynamic(() => import("@/components/MainSite"));
type Row = Record<string, string | number | boolean>;
type Group =
  | "skills"
  | "experience"
  | "education"
  | "achievements"
  | "certifications"
  | "hackathons"
  | "profiles"
  | "resumes";
type Content = {
  technologies: string[];
  profile: Row;
  background: Appearance;
  projects: Record<string, Row>;
} & Record<Group, Row[]>;
type State = {
  backgroundLimits: Record<string, [number, number]> & { quality: string[] };
  live: Content;
  draft: Content;
  updated: string;
  templates: Record<Group | "projects", Row>;
  snapshot: { repos: Project[]; syncedAt: string };
  busy: boolean;
  error: string;
  logs: { action: string; date: string }[];
};
type Message = {
  _id: string;
  name: string;
  subject: string;
  message: string;
  email: string;
  read: boolean;
  createdAt: string;
};
async function api(path: string, method = "GET", body?: unknown) {
  const file = body instanceof FormData;
  const res = await fetch("/api/" + path, {
    method,
    headers: file ? {} : { "Content-Type": "application/json" },
    body: file ? body : JSON.stringify(body),
  });
  if (res.status === 401) location.replace("/admin/login");
  if (!res.ok)
    throw Error(
      (await res.json().catch(() => null))?.message ||
        "Request failed. Check your connection.",
    );
  return file ? res.text() : res.json();
}
const options: Record<string, string[]> = {
  theme: ["dark", "light"],
  level: ["Core", "Familiar", "Learning"],
};
const label = (key: string) =>
  key.replace(/([A-Z])/g, " $1").replace(/^./, (s) => s.toUpperCase());
function Editor({
  row,
  fields,
  update,
  notify,
}: {
  row: Row;
  fields: Row;
  update: (key: string, v: Row[string]) => void;
  notify: (s: string) => void;
}) {
  return (
    <div className="editor">
      {Object.entries(fields).map(([k, defaultValue]) => {
        const v = row[k] ?? defaultValue;
        const props = {
          value: String(v),
          onChange: (
            e: React.ChangeEvent<
              HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
            >,
          ) =>
            update(
              k,
              typeof v === "number" ? Number(e.target.value) : e.target.value,
            ),
        };
        return (
          <div key={k}>
            <label>
              {k === "reviewed"
                ? "Reviewed CGPA, experience and privacy"
                : label(k)}
              {typeof v === "boolean" ? (
                <input
                  type="checkbox"
                  checked={v}
                  onChange={(e) => update(k, e.target.checked)}
                />
              ) : options[k] ? (
                <select {...props}>
                  {options[k].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              ) : /summary|description|problem|solution|features|architecture|challenges|roadmap|interests|goals|branding|screenshots/i.test(
                  k,
                ) ? (
                <textarea {...props} />
              ) : (
                <input
                  type={typeof v === "number" ? "number" : "text"}
                  {...props}
                />
              )}
            </label>
            {["imageUrl", "photoUrl", "pdfUrl", "screenshots"].includes(k) && (
              <input
                aria-label={`Upload ${label(k)}`}
                type="file"
                accept={
                  k === "pdfUrl"
                    ? "application/pdf"
                    : "image/jpeg,image/png,image/webp"
                }
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  if (
                    file.size > 4194304 ||
                    (k === "pdfUrl") !== (file.type === "application/pdf")
                  )
                    return notify("Check file type and 4 MB limit.");
                  const form = new FormData();
                  form.append("image", file);
                  notify("Uploading…");
                  try {
                    const url = await api("upload", "POST", form);
                    update(k, k === "screenshots" ? `${v} ${url}`.trim() : url);
                    notify("Uploaded. Save or publish to apply.");
                  } catch (err) {
                    notify(String(err));
                  }
                }}
              />
            )}
            {k === "pdfUrl" &&
              String(v).match(/^(https:\/\/|\/api\/media\/)/) && (
                <a
                  className="textlink"
                  target="_blank"
                  rel="noreferrer"
                  href={String(v)}
                >
                  Review PDF ↗
                </a>
              )}
          </div>
        );
      })}
    </div>
  );
}
function Item({
  title,
  description,
  remove,
  restore,
  children,
  initiallyOpen = false,
  matched = true,
}: {
  title: string;
  description?: string;
  remove?: () => void;
  restore?: () => void;
  children: React.ReactNode;
  initiallyOpen?: boolean;
  matched?: boolean;
}) {
  const [open, setOpen] = useState(initiallyOpen);
  if (!matched && !open) return null;
  return (
    <article className="studio-item">
      <div className="item-head">
        <div>
          <strong>{title}</strong>
          {description && <small>{description}</small>}
        </div>
        <button aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? "Done" : "Edit"}
        </button>
        {restore ? (
          <button onClick={restore}>Restore</button>
        ) : (
          remove && (
            <button
              className="delete-item"
              onClick={() => {
                if (
                  confirm(
                    `Delete “${title}” from the portfolio draft? Publish to apply this change.`,
                  )
                ) {
                  remove();
                  setOpen(false);
                }
              }}
            >
              Delete
            </button>
          )
        )}
      </div>
      {open && <div className="item-editor">{children}</div>}
    </article>
  );
}
type StudioProject = Pick<
  Project,
  "id" | "name" | "title" | "featured" | "technologies"
> &
  Partial<Project>;
function studioProjects(content: Content, repos: Project[]): StudioProject[] {
  const manual = Object.entries(content.projects)
    .filter(([id]) => id.startsWith("manual-"))
    .reverse()
    .map(([id, row]) => ({
      id,
      name: id,
      title: String(row.title || "New project"),
      featured: !!row.featured,
      technologies: [],
    }));
  return [...manual, ...repos];
}
function tags(content: Content, r: StudioProject) {
  const value = content.projects[r.id]?.technologies;
  return typeof value === "string"
    ? value
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
    : r.technologies;
}
export default function Dashboard() {
  const [state, set] = useState<State>(),
    [content, edit] = useState<Content>(),
    [mail, inbox] = useState<Message[]>([]),
    [tab, select] = useState("overview"),
    [filter, search] = useState(""),
    [status, notify] = useState(""),
    [busy, toggle] = useState(false),
    [preview, view] = useState<Portfolio>();
  useEffect(() => {
    Promise.all([api("studio"), api("contacts")])
      .then(([s, m]) => {
        set(s);
        edit(s.draft);
        inbox(m);
      })
      .catch((e) => notify(String(e)));
  }, []);
  if (!state || !content)
    return (
      <main className="studio">
        {status || "Opening studio…"}
        {status && <button onClick={() => location.reload()}>Retry</button>}
      </main>
    );
  if (preview)
    return (
      <>
        <button
          style={{ position: "fixed", bottom: 16, left: 16, zIndex: 40 }}
          className="btn primary"
          onClick={() => view(undefined)}
        >
          Exit preview
        </button>
        <Preview data={preview} preview />
      </>
    );
  const { snapshot, templates, live } = state;
  const repos = studioProjects(content, snapshot.repos);
  const liveRepos = studioProjects(live, snapshot.repos);
  const published = liveRepos.filter((r) => !live.projects[r.id]?.hidden);
  const counts = {
    published: published.length,
    featured: published.filter(
      (r) => live.projects[r.id]?.featured ?? r.featured,
    ).length,
    hidden: liveRepos.length - published.length,
    certificates: live.certifications.length,
    experience: live.experience.length,
    messages: mail.length,
    unread: mail.filter((m) => !m.read).length,
  };
  const group = tab as Group;
  const rows = Array.isArray(content[group]) ? content[group] : [];
  const matches = (...values: unknown[]) =>
    values.join(" ").toLowerCase().includes(filter.trim().toLowerCase());
  const visibleRepos = repos.filter((r) => !content.projects[r.id]?.hidden);
  const allTags = Array.from(
    new Set([
      ...(content.technologies ?? []),
      ...visibleRepos.flatMap((r) => tags(content, r)),
    ]),
  ).sort();
  const photo = String(content.profile.photoUrl || "");
  const change = (fn: (d: Content) => void) =>
    edit((old) => {
      const next = structuredClone(old!);
      fn(next);
      return next;
    });
  const run = async (fn: () => Promise<void>) => {
    toggle(true);
    notify("Working…");
    try {
      await fn();
    } catch (e) {
      notify(String(e));
    } finally {
      toggle(false);
    }
  };
  const action = (mode: string) =>
    run(async () => {
      if (mode === "logout") {
        await api("auth/logout", "POST", {});
        location.replace("/admin/login");
        return;
      }
      const result = await api(
        "studio/" + mode,
        "POST",
        mode === "sync" ? {} : content,
      );
      if (mode === "preview") {
        notify("");
        view(result);
        window.scrollTo(0, 0);
        return;
      }
      set(await api("studio"));
      notify(result.message);
    });
  return (
    <main className="studio">
      <h1>Bio Studio</h1>
      <div className="actions">
        <Link href="/" prefetch={false}>
          View portfolio ↗
        </Link>
        <Link href="/admin/archive">Legacy records</Link>
        <button onClick={() => action("logout")}>Sign out</button>
      </div>
      <ModuleNav label="Dashboard modules">
        {[
          "overview",
          "profile",
          "technologies",
          "Background appearance",
          ...Object.keys(templates),
          "inbox",
          "audit",
        ].map((t) => (
          <button
            aria-pressed={tab === t}
            onClick={() => {
              select(t);
              search("");
            }}
            key={t}
          >
            {t}
          </button>
        ))}
      </ModuleNav>
      <div className="tools">
        <div className="actions">
          {["draft", "preview", "publish"].map((m) => (
            <button
              key={m}
              disabled={busy}
              className={m === "publish" ? "primary" : ""}
              onClick={() => action(m)}
            >
              {m === "draft" ? "Save draft" : m}
            </button>
          ))}
          <button
            onClick={() => {
              if (confirm("Replace local edits with published content?"))
                edit(live);
            }}
          >
            Reset edits
          </button>
        </div>
        <span role="status">{status}</span>
      </div>
      <h2>{tab}</h2>
      {(tab === "profile" ||
        tab === "technologies" ||
        Object.hasOwn(templates, tab)) && (
        <>
          <p>
            Edit or delete existing items here. Save draft to continue later, or
            Publish to update the public site.
          </p>
          <input
            aria-label={`Search ${tab}`}
            type="search"
            placeholder={`Search ${tab}`}
            value={filter}
            onChange={(e) => search(e.target.value)}
          />
        </>
      )}
      {tab === "technologies" && (
        <>
          <form
            className="add-tech"
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const tag = String(new FormData(form).get("technology")).trim();
              if (
                !tag ||
                allTags.some((t) => t.toLowerCase() === tag.toLowerCase())
              )
                return notify("Enter a new technology name.");
              change((d) => {
                d.technologies = [...(d.technologies ?? []), tag];
              });
              search("");
              form.reset();
              notify(`${tag} added to the draft.`);
            }}
          >
            <input
              name="technology"
              aria-label="New technology"
              placeholder="New technology"
              required
              maxLength={100}
              pattern="[^,]+"
            />
            <button className="primary">Add entry</button>
          </form>
          <p>
            Renaming or deleting a tag updates every listed project using it.
            Edit a single project under Projects.
          </p>
          {allTags
            .filter((t) => matches(t))
            .map((t) => {
              const affected = visibleRepos.filter((r) =>
                tags(content, r).includes(t),
              );
              const replace = (value: string) =>
                change((d) => {
                  d.technologies = [
                    ...new Set(
                      (d.technologies ?? [])
                        .map((tag) => (tag === t ? value : tag))
                        .filter(Boolean),
                    ),
                  ];
                  for (const r of affected) {
                    const next = tags(d, r)
                      .map((tag) => (tag === t ? value : tag))
                      .filter(Boolean);
                    d.projects[r.id] = {
                      ...d.projects[r.id],
                      technologies: [...new Set(next)].join(", "),
                    };
                  }
                });
              return (
                <Item
                  key={t}
                  title={t}
                  description={
                    affected
                      .map((r) => content.projects[r.id]?.title || r.title)
                      .join(", ") || "Standalone technology"
                  }
                  remove={() => replace("")}
                >
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const value = String(
                        new FormData(e.currentTarget).get("tag"),
                      ).trim();
                      if (value) replace(value);
                    }}
                  >
                    <label>
                      Technology
                      <input
                        name="tag"
                        maxLength={100}
                        defaultValue={t}
                        required
                        pattern="[^,]+"
                      />
                    </label>
                    <button>Apply rename</button>
                  </form>
                </Item>
              );
            })}
        </>
      )}
      {tab === "Background appearance" && (
        <>
          <p>
            Live preview · Site defaults apply until a visitor chooses a
            quality. Reduced motion always takes priority.
          </p>
          <div className="sky-editor">
            <div className="sky-preview">
              <Background3D settings={content.background} mini />
            </div>
            <div className="panel">
              {Object.entries(content.background).map(([key, value]) => {
                const range = state.backgroundLimits[key];
                const update = (v: Row[string]) =>
                  change((d) => {
                    Object.assign(d.background, { [key]: v });
                  });
                return (
                  <label key={key} className="sky-field">
                    {label(key)}{" "}
                    {typeof value === "number" && (
                      <span>
                        {value}
                        {key === "shootingStarsPerMinute" ? "" : "%"}
                      </span>
                    )}
                    {typeof value === "boolean" ? (
                      <input
                        type="checkbox"
                        checked={value}
                        onChange={(e) => update(e.target.checked)}
                      />
                    ) : typeof value === "number" ? (
                      <input
                        type="range"
                        min={range[0]}
                        max={range[1]}
                        value={value}
                        onChange={(e) => update(e.target.valueAsNumber)}
                      />
                    ) : key === "quality" ? (
                      <select
                        value={value}
                        onChange={(e) => update(e.target.value)}
                      >
                        {state.backgroundLimits.quality.map((q) => (
                          <option key={q}>{q}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="color"
                        value={value}
                        onChange={(e) => update(e.target.value)}
                      />
                    )}
                  </label>
                );
              })}
            </div>
          </div>
        </>
      )}
      {tab === "overview" && (
        <>
          <div className="overview">
            {Object.entries(counts).map(([k, v]) => (
              <b key={k}>
                {v} {k}
              </b>
            ))}
          </div>
          <p>
            Published {new Date(state.updated).toLocaleString()} · CGPA{" "}
            {live.profile.cgpa}/10
          </p>
          <p>
            GitHub ·{" "}
            {state.error || (state.busy ? "Syncing" : "Last successful sync")} ·{" "}
            {new Date(snapshot.syncedAt).toLocaleString()}
          </p>
          <button disabled={busy} onClick={() => action("sync")}>
            Sync GitHub
          </button>
          <p>
            {live.resumes.length
              ? "Verify the active PDF whenever education or experience changes."
              : "Resume unavailable. Upload a reviewed PDF with the current CGPA and experience."}
          </p>
          <p>
            Profile includes social links, theme, assistant, notice and SEO
            settings. Changes publish together.
          </p>
        </>
      )}
      {tab === "profile" && (
        <>
          <div className="panel photo-editor">
            {photo &&
              /^(https:\/\/|\/api\/media\/|\/portrait\.webp$)/.test(photo) && (
                <img src={photo} alt="Profile photo preview" />
              )}
            <div>
              <h3>Update profile photo</h3>
              <small>Upload a JPG, PNG or WebP up to 4 MB, then publish.</small>
              <Editor
                row={content.profile}
                fields={{ photoUrl: "" }}
                notify={notify}
                update={(_, v) =>
                  change((d) => {
                    d.profile.photoUrl = v;
                  })
                }
              />
              <div className="actions">
                {photo && (
                  <button
                    onClick={() =>
                      change((d) => {
                        d.profile.photoUrl = "";
                      })
                    }
                  >
                    Remove photo
                  </button>
                )}
                {photo !== "/portrait.webp" && (
                  <button
                    onClick={() =>
                      change((d) => {
                        d.profile.photoUrl = "/portrait.webp";
                      })
                    }
                  >
                    Restore original
                  </button>
                )}
              </div>
            </div>
          </div>
          <p>
            Separate rotating titles and extra roles with |. Name and title are
            required.
          </p>
          {Object.entries(content.profile)
            .filter(([k]) => k !== "photoUrl")
            .map(([k, v]) => (
              <Item
                key={k}
                matched={matches(label(k), v)}
                title={label(k)}
                description={
                  typeof v === "boolean"
                    ? v
                      ? "Enabled"
                      : "Disabled"
                    : String(v) || "Not set"
                }
                remove={
                  v &&
                  typeof v === "string" &&
                  !["name", "title", "theme"].includes(k)
                    ? () =>
                        change((d) => {
                          d.profile[k] = "";
                        })
                    : undefined
                }
              >
                <Editor
                  row={content.profile}
                  fields={{ [k]: v }}
                  notify={notify}
                  update={(key, value) =>
                    change((d) => {
                      d.profile[key] = value;
                    })
                  }
                />
              </Item>
            ))}
        </>
      )}
      {tab === "projects" && (
        <>
          <button
            className="primary"
            onClick={() => {
              const id = `manual-${Date.now()}`;
              search("");
              change((d) => {
                d.projects[id] = {
                  title: "",
                  category: "Project",
                  status: "Portfolio",
                  order: 0,
                  featured: false,
                  hidden: false,
                  technologies: "",
                };
              });
            }}
          >
            Add entry
          </button>
          <p>
            Add a project with or without a repository. Use commas for
            categories and technologies, spaces for screenshot URLs. Lower
            orders display first. Removing a project hides it from the
            portfolio, including its detail page. The GitHub repository stays
            intact.
          </p>
          {repos.map((r) => {
            const manual = typeof r.id === "string";
            const fields: Row = manual
              ? { ...templates.projects, sourceUrl: "" }
              : {
                  ...templates.projects,
                  title: r.title,
                  summary: r.summary ?? "",
                  order: r.order ?? 0,
                  featured: r.featured,
                  category: r.category ?? "",
                  status: r.status ?? "",
                  demoUrl: r.demo ?? "",
                  technologies: r.technologies.join(", "),
                };
            if (manual) {
              delete fields.hideDocumentation;
              delete fields.hideRepositoryScreenshots;
            }
            return (
              <Item
                key={r.id}
                initiallyOpen={manual && !content.projects[r.id]?.title}
                matched={matches(
                  r.name,
                  r.title,
                  content.projects[r.id]?.title,
                  ...tags(content, r),
                )}
                title={String(content.projects[r.id]?.title || r.title)}
                description={
                  (content.projects[r.id]?.hidden ? "Hidden · " : "") +
                  (manual ? "Manual project" : r.full_name)
                }
                remove={() =>
                  change((d) => {
                    if (manual) {
                      delete d.projects[r.id];
                      return;
                    }
                    d.projects[r.id] = { ...d.projects[r.id], hidden: true };
                  })
                }
                restore={
                  !manual && content.projects[r.id]?.hidden
                    ? () =>
                        change((d) => {
                          d.projects[r.id].hidden = false;
                        })
                    : undefined
                }
              >
                {!manual && (
                  <a className="textlink" href={r.html_url}>
                    {r.full_name} ↗
                  </a>
                )}
                <Editor
                  row={content.projects[r.id] || {}}
                  fields={fields}
                  notify={notify}
                  update={(k, v) =>
                    change((d) => {
                      d.projects[r.id] = { ...d.projects[r.id], [k]: v };
                    })
                  }
                />
                {!manual && (
                  <button
                    onClick={() => {
                      if (confirm("Clear overrides?"))
                        change((d) => {
                          delete d.projects[r.id];
                        });
                    }}
                  >
                    Restore GitHub defaults
                  </button>
                )}
              </Item>
            );
          })}
        </>
      )}
      {tab !== "technologies" && Array.isArray(content[group]) && (
        <>
          {tab === "resumes" && (
            <p>
              The first version is public. Check for outdated CGPA or experience
              before approving a PDF. Only upload public documents.
            </p>
          )}
          <button
            onClick={() => {
              search("");
              change((d) => {
                d[group].unshift({ ...templates[group] });
              });
            }}
          >
            Add entry
          </button>
          {!rows.length && <p>No entries yet.</p>}
          {rows.map((row, i) => (
            <Item
              key={`${group}-${rows.length}-${i}`}
              matched={matches(...Object.values(row))}
              title={String(row.title || "New entry")}
              initiallyOpen={!row.title}
              description={[
                row.category,
                row.level,
                row.organization,
                row.date,
                row.status,
                row.profileUrl,
                group === "resumes" && i === 0 && "Active PDF",
              ]
                .filter(Boolean)
                .join(" · ")}
              remove={() =>
                change((d) => {
                  d[group].splice(i, 1);
                })
              }
            >
              <Editor
                fields={templates[group]}
                row={row}
                notify={notify}
                update={(k, v) =>
                  change((d) => {
                    d[group][i][k] = v;
                    if (k === "pdfUrl" && group === "resumes")
                      d[group][i].reviewed = false;
                  })
                }
              />
              <div className="actions">
                {[-1, 1].map((n) => (
                  <button
                    key={n}
                    disabled={!rows[i + n]}
                    onClick={() =>
                      change((d) => {
                        const a = d[group];
                        a.splice(i + n, 0, ...a.splice(i, 1));
                      })
                    }
                  >
                    {n < 0 ? "Move up" : "Move down"}
                  </button>
                ))}
              </div>
            </Item>
          ))}
        </>
      )}
      {tab === "inbox" &&
        (!mail.length
          ? "Inbox empty."
          : mail.map((m) => (
              <article className="panel" key={m._id}>
                <small>
                  {m.read ? "Read" : "Unread"} · {m.createdAt}
                </small>
                <h2>{m.subject}</h2>
                {m.name} · {m.email}
                <p>{m.message}</p>
                {["PUT", "DELETE"].map((method) => (
                  <button
                    disabled={busy}
                    key={method}
                    onClick={() => {
                      if (
                        method === "PUT" ||
                        confirm("Delete message permanently?")
                      )
                        run(async () => {
                          await api("contacts/" + m._id, method, {});
                          inbox(await api("contacts"));
                          notify("Inbox updated.");
                        });
                    }}
                  >
                    {method === "PUT" ? "Mark read" : "Delete"}
                  </button>
                ))}
              </article>
            )))}
      {tab === "audit" &&
        state.logs.map((log, i) => (
          <p key={i}>
            {log.date} · {log.action}
          </p>
        ))}
    </main>
  );
}
