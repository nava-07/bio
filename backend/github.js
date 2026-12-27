import { setTimeout as delay } from "node:timers/promises";
import { writeFile } from "node:fs/promises";

const owner = "nava-07";
const curated = {
  ResQ: [
    "ResQ 360",
    "AI, Full-stack, Hackathon",
    "Emergency reporting and rescue coordination for citizens, volunteers and response teams. A simulation using synthetic data, not an emergency service.",
  ],
  futureforge: [
    "FutureForge",
    "AI, Full-stack",
    "Career planning with skill gap analysis, résumé matching and personalized learning paths.",
  ],
  "pact-ai": [
    "Pact AI",
    "AI, Full-stack",
    "Delegate the plan, own the payment. A consent-based workflow for AI-assisted planning and PayPal orders.",
  ],
  LifeOS: [
    "LifeOS AI",
    "AI, Full-stack, Hackathon",
    "A personal digital twin that brings scheduling, memory and specialized Llama agents together.",
  ],
  Scanalyze: [
    "Scanalyze",
    "Cybersecurity, Full-stack",
    "QR and URL safety checks with webcam scanning and threat intelligence.",
  ],
  FarmWise: [
    "FarmWise AI",
    "AI, Mobile",
    "Multilingual agricultural guidance and crop support in a Flutter application.",
  ],
  "RepoPilot-Ai": [
    "RepoPilot AI",
    "AI, Python, Developer tools",
    "A repository-aware coding assistant that uses local inference to investigate bugs, propose patches and run isolated tests.",
  ],
  bio: [
    "Bio",
    "Full-stack",
    "My developer portfolio, with a Next.js frontend and an Express and MongoDB publishing console.",
  ],
  MyVault: [
    "MyVault",
    "Full-stack, Cybersecurity",
    "A personal digital locker for organizing and managing documents.",
  ],
  helpdesk: [
    "POWERGRID AI Helpdesk",
    "Full-stack, AI",
    "An AI-assisted IT ticket management system.",
  ],
  "apnoai-task-2-navaneeth": [
    "ApnoAI · Developer card",
    "Frontend",
    "A responsive React profile card with theme switching, built for my web development internship.",
  ],
  "Todo-app": ["Todo", "Frontend", "A task manager for the web."],
  "nt-bookings7": ["Traveler", "Frontend", "An early HTML travel website."],
};
export const eligible = (r) =>
  r.owner.login.toLowerCase() === owner &&
  !r.private &&
  !r.fork &&
  !r.archived &&
  !r.disabled &&
  r.name.toLowerCase() !== owner &&
  r.html_url === `https://github.com/${r.full_name}`;
async function get(path, raw = false) {
  for (let attempt = 0; ; attempt++) {
    try {
      const headers = { "User-Agent": "Bio-portfolio" };
      if (!raw && process.env.GITHUB_TOKEN)
        headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
      const res = await fetch(
        (raw
          ? "https://raw.githubusercontent.com/"
          : "https://api.github.com/") + path,
        { headers, signal: AbortSignal.timeout(12000) },
      );
      if (raw && res.status === 404) return "";
      if (res.status === 429 || res.status === 403)
        throw Error(
          "GitHub rate limit or access denied. Try again after reset.",
        );
      if (!res.ok) throw Error(`GitHub HTTP ${res.status}`);
      return raw ? await res.text() : await res.json();
    } catch (e) {
      if (attempt >= 2 || /limit|HTTP 4/.test(e.message)) throw e;
      await delay(800 * 2 ** attempt);
    }
  }
}
export async function collect(previous = {}, request = get) {
  const all = new Map();
  for (let page = 1; ; page++) {
    const list = await request(
      `users/${owner}/repos?type=public&per_page=100&sort=updated&page=${page}`,
    );
    for (const r of list) if (eligible(r)) all.set(r.id, r);
    if (list.length < 100) break;
  }
  const { public_repos, followers } = await request(`users/${owner}`);
  const repos = [];
  for (const r of all.values()) {
    const {
      id,
      name,
      full_name,
      html_url,
      description,
      language,
      topics,
      stargazers_count,
      forks_count,
      created_at,
      updated_at,
      pushed_at,
      homepage,
      default_branch,
    } = r;
    const old = previous.repos?.find(
      (x) =>
        x.id === id &&
        x.pushed_at === pushed_at &&
        x.full_name === full_name &&
        x.default_branch === default_branch,
    );
    const base = `${full_name}/${default_branch}/`;
    const languages =
      old?.languages ??
      Object.keys(await request(`repos/${full_name}/languages`));
    const readme =
      old?.readme ?? (await request(base + "README.md", true)).slice(0, 50000);
    const screenshots = [];
    for (const [, src] of readme.matchAll(
      /(?:!\[[^\]]*\]\(|<img[^>]+src=["'])([^"')\s]+)/gi,
    )) {
      try {
        const url = new URL(src, "https://raw.githubusercontent.com/" + base);
        if (
          url.protocol === "https:" &&
          [
            "raw.githubusercontent.com",
            "github.com",
            "user-images.githubusercontent.com",
          ].includes(url.hostname) &&
          !/logo|badge|icon|avatar/i.test(src) &&
          (/\.webp$|\.jpe?g$|\.png$/i.test(src) ||
            src.includes("user-attachments/assets/"))
        )
          screenshots.push(url.href);
      } catch {}
    }
    const [title, category, summary] = Object.hasOwn(curated, name)
      ? curated[name]
      : [name, topics.join(", ") || language || "Software", description || ""];
    const stack = [
      "React",
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "Vite",
      "Express",
      "Node.js",
      "Flask",
      "Flutter",
      "MongoDB",
      "MySQL",
      "PostgreSQL",
      "Supabase",
      "Firebase",
      "FastAPI",
      "Python",
      "Java",
      "Spring Boot",
      "TensorFlow",
      "PyTorch",
      "OpenCV",
      "Gemini",
      "Ollama",
      "PayPal",
      "Docker",
      "Socket.IO",
    ].filter((t) =>
      new RegExp(`\\b${t.replace(".", "\\.")}\\b`, "i").test(
        readme + " " + description,
      ),
    );
    const technologies = [...new Set([...languages, ...stack])];
    const order = Object.keys(curated).indexOf(name);
    repos.push({
      id,
      name,
      full_name,
      html_url,
      description,
      language,
      topics,
      stars: stargazers_count,
      forks: forks_count,
      created_at,
      updated_at,
      pushed_at,
      homepage,
      default_branch,
      languages,
      readme,
      screenshots,
      title,
      category,
      summary,
      technologies,
      order: order < 0 ? 100 : order,
      featured: order >= 0 && order < 8,
      status: name === "ResQ" ? "Prototype" : "Public source",
      demo:
        /^https:\/\/[^\s]+$/.test(homepage) &&
        !["https://todo-app-chi-red-56.vercel.app", "https://nt-bookings7.vercel.app"].includes(homepage)
          ? homepage
          : "",
    });
  }
  return { repos, followers, public_repos, syncedAt: new Date().toISOString() };
}
if (process.argv.includes("--snapshot")) {
  const data = await collect();
  await writeFile(
    new URL("./snapshot.json", import.meta.url),
    JSON.stringify(data, null, 2),
  );
  console.log(
    data.repos.map((r) => [
      r.name,
      r.languages.join(","),
      r.screenshots.length,
    ]),
  );
}
