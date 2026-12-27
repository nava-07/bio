import test from "node:test";
import assert from "node:assert/strict";
import { collect } from "../github.js";
import snapshot from "../snapshot.json" with { type: "json" };
import { initial, validate, publish } from "../content.js";

test("legacy publications inherit safe defaults and appearance accepts only bounded settings", () => {
  const legacy = { ...initial, background: undefined };
  assert.deepEqual(publish(legacy, snapshot).background, initial.background);
  for (const background of [
    { starDensity: 999 },
    { enabled: 1 },
    { starSpeed: -1 },
    { quality: "auto-script" },
    { primaryColor: "url(foo)" },
    { script: "bad" },
  ]) {
    assert.throws(() => validate({ ...initial, background }));
  }
  const draft = validate({
    ...initial,
    background: { quality: "Static Background", starSpeed: 0 },
  });
  assert.equal(publish(draft, snapshot).background.starSpeed, 0);
});

test("pagination, repeated IDs, exclusions, exact links and cached enrichment", async () => {
  const r = snapshot.repos[0];
  const raw = {
    ...r,
    owner: { login: "nava-07" },
    stargazers_count: 0,
    forks_count: 0,
  };
  let pages = 0;
  const data = await collect(snapshot, async (path) => {
    if (path === "users/nava-07") return { public_repos: 103, followers: 1 };
    assert.match(path, /repos\?type=public/);
    pages++;
    return pages === 1
      ? Array(100).fill(raw)
      : [
          { fork: true },
          { archived: true },
          { disabled: true },
          { private: true },
          { name: "nava-07" },
        ].map((fields, i) => ({ ...raw, id: i, ...fields }));
  });
  assert.equal(pages, 2);
  assert.deepEqual(
    data.repos.map((r) => r.html_url),
    [raw.html_url],
  );
});
test("editing does not override verified links, hidden projects or other records", () => {
  const [a, b] = snapshot.repos;
  const draft = structuredClone(initial);
  draft.projects = {
    [a.id]: { hidden: true },
    [b.id]: { title: "Edited", featured: false, order: -1 },
  };
  const output = publish(validate(draft), snapshot);
  assert.equal(output.projects[0].title, "Edited");
  assert.equal(output.projects[0].html_url, b.html_url);
  assert.equal(
    output.projects.some((r) => r.id === a.id),
    false,
  );
  assert.equal(output.projects[0].featured, false);
  assert.equal(output.profile.cgpa, "7.87");
  assert.equal(output.resumes, undefined);
  assert.equal(output.projects[0].readme, undefined);
  draft.projects[b.id].html_url = a.html_url;
  assert.throws(() => validate(draft));
});
test("deleting records, optional fields and synced tags survives publication", () => {
  const draft = structuredClone(initial);
  const repo = snapshot.repos[0];
  draft.projects[repo.id] = {
    technologies: "",
    summary: "",
    hideRepositoryScreenshots: true,
    hideDocumentation: true,
  };
  draft.skills.splice(0, 1);
  Object.assign(draft.profile, {
    photoUrl: "",
    email: "",
    cgpa: "",
    linkedinUrl: "",
    extraRoles: "",
  });
  const result = publish(validate(draft), snapshot, repo.name);
  const project = result.projects.find((p) => p.id === repo.id);
  assert.deepEqual(project.technologies, []);
  assert.deepEqual(project.screenshots, []);
  assert.equal(project.readme, undefined);
  assert.equal(project.summary, "");
  assert.equal(result.profile.photoUrl, "");
  assert.equal(result.profile.extraRoles, "");
  assert.deepEqual(result.skills, initial.skills.slice(1));
});
test("manual projects and standalone technologies survive sync and can be removed", () => {
  const draft = structuredClone(initial);
  const id = "manual-1790000000000";
  draft.technologies = ["GraphQL", "GraphQL"];
  draft.projects[id] = {
    title: "Local garden",
    technologies: "React, CSS",
    demoUrl: "https://example.org",
    featured: true,
  };
  const saved = validate(draft);
  const fresh = { ...snapshot, repos: [] };
  const result = publish(saved, fresh);
  assert.deepEqual(result.technologies, ["GraphQL"]);
  assert.equal(result.projects[0].name, id);
  assert.equal(result.projects[0].demo, "https://example.org");
  assert.equal(result.projects[0].html_url, "");
  assert.deepEqual(result.projects[0].technologies, ["React", "CSS"]);
  saved.projects[id].hidden = true;
  assert.equal(publish(saved, fresh).projects.length, 0);
  saved.projects[id].sourceUrl = "javascript:alert(1)";
  assert.throws(() => validate(saved));
  delete saved.projects[id];
  assert.equal(
    publish(validate(saved), snapshot).projects.length,
    snapshot.repos.length,
  );
  assert.throws(() => validate({ ...saved, technologies: [""] }));
});
test("invalid links and unreviewed PDFs cannot publish", () => {
  assert.throws(() =>
    validate({
      ...initial,
      profile: { ...initial.profile, linkedinUrl: "javascript:alert(1)" },
    }),
  );
  assert.throws(() =>
    validate({
      ...initial,
      resumes: [
        { title: "CV", pdfUrl: "https://example.org/a.pdf", reviewed: false },
      ],
    }),
  );
});
