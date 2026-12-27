export const background = {
  enabled: true,
  quality: "Balanced",
  starDensity: 100,
  starSpeed: 100,
  starBrightness: 100,
  shootingStarsPerMinute: 1,
  interaction: 65,
  nebulaOpacity: 0,
  primaryColor: "#030304",
  accentColor: "#548aff",
  sphere: false,
  rotationSpeed: 100,
  constellations: false,
};
export const backgroundLimits = {
  quality: [
    "Full Experience",
    "Balanced",
    "Low Performance",
    "Static Background",
    "Animation Off",
  ],
  starDensity: [10, 180],
  starSpeed: [0, 200],
  starBrightness: [10, 160],
  shootingStarsPerMinute: [0, 10],
  interaction: [0, 100],
  nebulaOpacity: [0, 100],
  rotationSpeed: [0, 200],
};
export const withBackground = (content) => ({
  ...content,
  technologies: content.technologies ?? [],
  profile: { ...profile, ...content.profile },
  background: { ...background, ...content.background },
});
function appearance(input = background) {
  check(input, background);
  const settings = { ...background, ...input };
  for (const [key, value] of Object.entries(settings)) {
    if (typeof value === "number") {
      const [min, max] = backgroundLimits[key];
      if (!Number.isInteger(value) || value < min || value > max)
        throw Error(`${key} must be between ${min} and ${max}`);
    }
    if (key.endsWith("Color") && !/^#[0-9a-f]{6}$/i.test(value))
      throw Error("Use six-digit hex colors.");
  }
  if (!backgroundLimits.quality.includes(settings.quality))
    throw Error("Unknown background quality.");
  return settings;
}
export const profile = {
  extraRoles:
    "Java Developer | Problem Solver | Computer Science Engineering Student",
  aboutHeadline: "Turning ideas into impactful digital experiences.",
  name: "Navaneeth P",
  title: "Software Developer | Full-Stack Developer | AI & ML Enthusiast",
  summary:
    "I am Navaneeth P, a Computer Science and Engineering student with a strong passion for software development, full-stack engineering and artificial intelligence. I enjoy solving real-world problems through analytical thinking, innovative technologies and practical software solutions. My interests include building scalable applications, developing intelligent systems and continuously improving my technical and problem-solving abilities.",
  tagline: "Building intelligent software. Solving real-world problems.",
  location: "Coimbatore, Tamil Nadu, India",
  nationality: "Indian",
  email: "navaneeth9788@gmail.com",
  cgpa: "7.87",
  githubUrl: "https://github.com/nava-07",
  linkedinUrl: "https://www.linkedin.com/in/navaneeth-p-404790358/",
  photoUrl: "/portrait.webp",
  branding:
    "Effective communicator, Team player, Continuous learner, Analytical problem solver, Technology enthusiast, Innovative thinker",
  interests:
    "Full-stack development, artificial intelligence, machine learning and software engineering",
  goals:
    "Build scalable applications and intelligent tools with teams solving practical problems.",
  seoTitle:
    "Navaneeth P | Software Developer, Full-Stack Developer & AI/ML Enthusiast",
  seoDescription:
    "Explore Navaneeth P's professional developer portfolio featuring full-stack applications, artificial intelligence projects, technical skills, achievements and software engineering experience.",
  theme: "dark",
  assistant: true,
  notice: "",
};
export const templates = {
  skills: { title: "", category: "", level: "Familiar" },
  experience: {
    title: "",
    organization: "",
    date: "",
    description: "",
    skills: "",
    verificationUrl: "",
  },
  education: { title: "", organization: "", date: "", description: "" },
  achievements: {
    title: "",
    organization: "",
    date: "",
    status: "",
    project: "",
    imageUrl: "",
    verificationUrl: "",
  },
  hackathons: {
    title: "",
    organization: "",
    date: "",
    status: "",
    project: "",
    imageUrl: "",
    verificationUrl: "",
  },
  certifications: {
    title: "",
    organization: "",
    date: "",
    credential: "",
    skills: "",
    imageUrl: "",
    pdfUrl: "",
    verificationUrl: "",
  },
  profiles: { title: "", profileUrl: "" },
  resumes: { title: "", pdfUrl: "", reviewed: false },
  projects: {
    hideRepositoryScreenshots: false,
    hideDocumentation: false,
    title: "",
    summary: "",
    category: "",
    technologies: "",
    status: "",
    order: 0,
    featured: false,
    hidden: false,
    demoUrl: "",
    imageUrl: "",
    screenshots: "",
    problem: "",
    solution: "",
    features: "",
    architecture: "",
    challenges: "",
    roadmap: "",
  },
};
const skills = {
  Languages: "Java, Python, JavaScript, C, C++, SQL, Dart, TypeScript",
  Frontend:
    "HTML5, CSS3, React, Tailwind CSS, Vite, Responsive Web Design, Next.js",
  Backend:
    "Node.js, Express, Flask, Spring Boot, FastAPI, REST APIs, JWT Authentication, WebSocket, Socket.IO",
  Databases: "MongoDB, MySQL, Astra DB, SQL",
  "AI & ML":
    "NumPy, Pandas, Matplotlib, Seaborn, Scikit-learn, TensorFlow, PyTorch, OpenCV, Generative AI, Large Language Models, AI API Integration, Computer Vision",
  Mobile: "Flutter, Dart",
  Tools:
    "Git, GitHub, GitHub Actions, VS Code, Postman, Google Colab, Linux, VirtualBox",
  Cloud: "Vercel, Render, Netlify, AWS fundamentals, Firebase",
  Fundamentals:
    "Data Structures and Algorithms, Object-Oriented Programming, Database Management Systems, Software Engineering, Analytical Thinking, Problem Solving",
};
export const initial = {
  technologies: [],
  background,
  profile,
  projects: {},
  skills: Object.entries(skills).flatMap(([category, names]) =>
    names.split(", ").map((title) => ({
      title,
      category,
      level: [
        "Java",
        "JavaScript",
        "React",
        "Python",
        "Node.js",
        "HTML5",
        "CSS3",
        "SQL",
      ].includes(title)
        ? "Core"
        : title === "AWS fundamentals"
          ? "Learning"
          : "Familiar",
    })),
  ),
  experience: [
    {
      title: "Web Development Intern",
      organization: "ApnoAI",
      description:
        "Built a responsive developer profile card with reusable React components, keyboard-accessible controls and persistent light and dark themes.",
      skills: "React, Tailwind CSS, HTML, JavaScript",
      verificationUrl: "https://github.com/nava-07/apnoai-task-2-navaneeth",
    },
  ],
  education: [
    {
      title: "Bachelor of Engineering · Computer Science and Engineering",
      organization:
        "Sri Shakthi Institute of Engineering and Technology, Coimbatore",
      date: "2024–2028",
      description:
        "Software engineering, AI, algorithms and database management systems.",
    },
    {
      title: "Higher Secondary Education",
      organization: "A.R.C. Matric Higher Secondary School",
      date: "2024",
      description: "88.33%",
    },
  ],
  achievements: [{ title: "Kaggle", status: "Two earned badges" }],
  hackathons: [
    { title: "Sri Shakthi Hackathon", status: "Final round" },
    { title: "HackSprint", status: "Participated" },
  ],
  certifications: [
    { title: "Full-Stack Development Internship Certification" },
  ],
  profiles: [],
  resumes: [],
};
export function validUrl(s) {
  try {
    const url = new URL(s);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return s === "/portrait.webp" || /^\/api\/media\/[a-f0-9]{24}$/.test(s);
  }
}
function check(record, fields) {
  if (!record || typeof record !== "object" || Array.isArray(record))
    throw Error("Invalid entry");
  for (const [key, value] of Object.entries(record)) {
    if (
      !Object.hasOwn(fields, key) ||
      typeof fields[key] !== typeof value ||
      value?.length > 5000
    )
      throw Error(`Invalid ${key}`);
    if (value && key.endsWith("Url") && !validUrl(value))
      throw Error(`${key} requires HTTPS or an uploaded file`);
    if (key === "screenshots" && value && !value.split(/\s+/).every(validUrl))
      throw Error("Separate HTTPS screenshot URLs with spaces");
  }
}
const manualId = /^manual-\d{13}$/;
function manualRepos(projects) {
  return Object.entries(projects)
    .filter(([id]) => manualId.test(id))
    .map(([id, row]) => {
      const date = new Date(Number(id.slice(7))).toISOString();
      return {
        id,
        name: id,
        title: row.title,
        full_name: "",
        html_url: row.sourceUrl || "",
        summary: "",
        category: "Project",
        status: "Portfolio",
        featured: false,
        order: 0,
        stars: 0,
        forks: 0,
        language: "",
        languages: [],
        technologies: [],
        screenshots: [],
        topics: [],
        demo: "",
        created_at: date,
        updated_at: date,
      };
    });
}
export function validate(data) {
  check(data.profile, profile);
  const { email, cgpa, theme, name, title } = data.profile;
  if (
    !name?.trim() ||
    !title?.trim() ||
    (email !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) ||
    (cgpa !== "" && !/^(\d(\.\d{1,2})?|10(\.00?)?)$/.test(cgpa)) ||
    !["light", "dark"].includes(theme)
  )
    throw Error("Check profile fields, CGPA (0–10) and theme (dark or light)");
  const technologies = data.technologies === undefined ? [] : data.technologies;
  if (
    !Array.isArray(technologies) ||
    technologies.length > 250 ||
    technologies.some(
      (t) =>
        typeof t !== "string" || !t.trim() || t.length > 100 || t.includes(","),
    )
  )
    throw Error("Enter one technology per entry (up to 100 characters).");
  const clean = {
    technologies: [...new Set(technologies.map((t) => t.trim()))],
    profile: { ...profile, ...data.profile },
    projects: {},
    background: appearance(data.background),
  };
  for (const [key, fields] of Object.entries(templates)) {
    if (key === "projects") {
      for (const [id, record] of Object.entries(data.projects)) {
        if (manualId.test(id)) {
          check(record, { ...fields, sourceUrl: "" });
          if (!record.title?.trim())
            throw Error("Enter a title for each new project.");
          if (record.sourceUrl && !record.sourceUrl.startsWith("https://"))
            throw Error("Use an HTTPS source URL.");
        } else {
          if (!/^\d+$/.test(id)) throw Error("Invalid repository ID");
          check(record, fields);
        }
        clean.projects[id] = record;
      }
    } else {
      clean[key] = data[key].map((record) => {
        check(record, fields);
        if (
          !record.title?.trim() ||
          (key === "skills" &&
            (!record.category ||
              !["Learning", "Familiar", "Core"].includes(record.level))) ||
          (key === "resumes" && (!record.pdfUrl || !record.reviewed)) ||
          (key === "profiles" && !record.profileUrl)
        )
          throw Error(
            `Complete ${key}: title, required links, category or review`,
          );
        return record;
      });
    }
  }
  return clean;
}
export function publish(data, snapshot, detail) {
  const { projects, resumes, ...rest } = withBackground(data);
  const { repos, ...stats } = snapshot;
  const list = [...manualRepos(projects), ...repos]
    .flatMap((r) => {
      const edit = projects[r.id] || {};
      if (edit.hidden) return [];
      const { readme, ...repo } = r;
      return [
        {
          ...repo,
          ...edit,
          title: edit.title || r.title,
          summary: edit.summary ?? (r.summary || r.description || ""),
          category: (edit.category || r.category)
            .split(",")
            .map((s) => s.trim())
            .join(", "),
          status: edit.status || r.status,
          technologies:
            edit.technologies !== undefined
              ? edit.technologies
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean)
              : r.name === "apnoai-task-2-navaneeth"
                ? ["React", "HTML", "Tailwind CSS", "JavaScript"]
                : r.name === "bio"
                  ? ["TypeScript", "Next.js", "React", "Express", "MongoDB"]
                  : r.name === "nt-bookings7"
                    ? ["HTML"]
                    : r.technologies.filter(
                        (t) => !r.topics.includes(t) || r.languages.includes(t),
                      ),
          screenshots: [
            ...(edit.hideRepositoryScreenshots ? [] : r.screenshots),
            ...(edit.screenshots?.split(/\s+/).filter(Boolean) || []),
          ],
          demo: edit.demoUrl ?? r.demo,
          readme:
            detail === r.name && !edit.hideDocumentation ? readme : undefined,
        },
      ];
    })
    .sort((a, b) => a.order - b.order);
  return { ...rest, resume: resumes[0]?.pdfUrl || "", stats, projects: list };
}
