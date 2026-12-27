"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Portfolio, pathFor } from "@/lib/portfolio";
export function ContactForm() {
  const [busy, set] = useState(false),
    [message, notify] = useState("");
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        set(true);
        notify("");
        try {
          const res = await fetch("/api/contacts", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(Object.fromEntries(new FormData(form))),
            signal: AbortSignal.timeout(15000),
          });
          const body = await res.json();
          if (res.status === 201) {
            form.reset();
            notify("Message received. Thank you!");
          } else
            notify(body.message || "Delivery not confirmed. Please try email.");
        } catch {
          notify("Delivery not confirmed. Please try email.");
        } finally {
          set(false);
        }
      }}
    >
      <label>
        Full name
        <input name="name" required maxLength={100} autoComplete="name" />
      </label>
      <label>
        Email address
        <input
          name="email"
          type="email"
          required
          maxLength={254}
          autoComplete="email"
        />
      </label>
      <input hidden tabIndex={-1} name="website" autoComplete="off" />
      <label>
        Subject
        <input name="subject" required maxLength={150} />
      </label>
      <label>
        Message
        <textarea name="message" rows={5} required maxLength={4000} />
      </label>
      <button className="btn primary" disabled={busy}>
        {busy ? "Sending…" : "Send message"}
        <ArrowRight />
      </button>
      <p role="status">{message}</p>
    </form>
  );
}
function answer(q: string, d: Portfolio) {
  const p = d.profile;
  if (/cgpa|grade|education|college/i.test(q))
    return [
      [p.cgpa && `${p.cgpa}/10 CGPA`, d.education[0]?.organization]
        .filter(Boolean)
        .join(" · ") || "No education details listed.",
      "education",
    ];
  if (/contact|mail|reach/i.test(q))
    return [p.email || "Use the contact form.", "contact"];
  if (/resume|cv/i.test(q))
    return [
      d.resume
        ? "Preview or download the PDF."
        : "Request a copy through Contact.",
      "resume",
    ];
  if (/intern|experience|apnoai|work history/i.test(q))
    return [
      d.experience
        .map((e) =>
          [e.organization, e.title, e.date, e.description, e.skills]
            .filter(Boolean)
            .join(" · "),
        )
        .join("\n") || "No work experience listed.",
      "experience",
    ];
  if (/certificat|credential/i.test(q))
    return [
      d.certifications.map((e) => e.title).join(" · ") ||
        "No certificates listed.",
      "certifications",
    ];
  if (/achievement|award|badge/i.test(q))
    return [
      d.achievements
        .map((e) => [e.title, e.status].filter(Boolean).join(": "))
        .join(" · ") || "No achievements listed.",
      "achievements",
    ];
  if (/hackathon|contest/i.test(q))
    return [
      d.hackathons.map((e) => `${e.title}: ${e.status}`).join(" · "),
      "hackathons",
    ];
  if (/skills|technolog/i.test(q))
    return [
      d.skills
        .filter((s) => s.level === "Core")
        .map((s) => s.title)
        .join(", "),
      "skills",
    ];
  if (/project|repo|github|\bai\b|java/i.test(q))
    return ["Public repositories matching your interest:", "projects"];
  return [p.summary, "about"];
}
export function Assistant({
  data,
  close,
  preview,
}: {
  data: Portfolio;
  close: () => void;
  preview: boolean;
}) {
  const [q, setQuestion] = useState("");
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);
  const history = useRef<string[]>([]);
  const pending = useRef<AbortController | null>(null);
  useEffect(() => () => pending.current?.abort(), []);
  async function ask(value: string) {
    const question = value.trim();
    if (!question || pending.current) return;
    setQuestion(question);
    setReply("");
    if (preview) return;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, previous: history.current }),
        signal: AbortSignal.any([
          controller.signal,
          AbortSignal.timeout(28000),
        ]),
      });
      if (response.ok) {
        const { answer } = await response.json();
        if (answer) setReply(answer);
      }
    } catch {
      // Keep published facts available even if the AI provider is offline.
    } finally {
      history.current = [...history.current, question].slice(-3);
      pending.current = null;
      setBusy(false);
    }
  }
  const [text, section] = answer(q, data);
  const matches = data.projects.filter((r) =>
    /\bjava\b/i.test(q)
      ? r.languages.includes("Java")
      : /\bai\b/i.test(q)
        ? r.category.includes("AI")
        : true,
  );
  return (
    <>
      <div className="tags">
        {[
          "Core skills",
          "AI projects",
          "CGPA",
          "Experience",
          "Hackathons",
          "Resume",
          "Contact",
        ].map((s) => (
          <button disabled={busy} key={s} onClick={() => ask(s)}>
            {s}
          </button>
        ))}
      </div>
      {!preview && (
        <small>
          Questions and up to three previous questions are sent to OpenRouter.
          Avoid sharing private information.
        </small>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(String(new FormData(e.currentTarget).get("q")));
          e.currentTarget.reset();
        }}
      >
        <input
          name="q"
          required
          maxLength={500}
          disabled={busy}
          aria-label="Ask a question"
          placeholder="Ask about my work…"
        />
        <button className="btn primary" disabled={busy}>
          Ask <ArrowRight />
        </button>
      </form>
      {q && (
        <div role="status">
          <p>{q}</p>
          {busy ? (
            "Thinking…"
          ) : (
            <>
              <small>{reply ? "AI response" : "Portfolio facts"}</small>
              <div style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
                {reply || text}
              </div>
              {!reply &&
                section === "projects" &&
                (matches.length ? (
                  matches.map((r) => (
                      <a key={r.id} href={r.html_url || pathFor(r)} className="command">
                      {r.title} ↗
                    </a>
                  ))
                ) : (
                  <p>No matching public projects.</p>
                ))}
              <div className="actions">
                {section === "resume" && data.resume && (
                  <a className="textlink" href={data.resume + "?download=1"}>
                    Download PDF
                  </a>
                )}
                {section === "projects" && data.profile.githubUrl && (
                  <a className="textlink" href={data.profile.githubUrl}>
                    GitHub profile
                  </a>
                )}
                <a className="textlink" href={"#" + section} onClick={close}>
                  Go to {section}
                </a>
                <button
                  onClick={() => {
                    history.current = [];
                    setQuestion("");
                    setReply("");
                  }}
                >
                  Reset
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
