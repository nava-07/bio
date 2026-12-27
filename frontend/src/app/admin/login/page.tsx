"use client";
import { useState } from "react";
import Link from "next/link";
export default function Login() {
  const [status, set] = useState("");
  return (
    <main className="sheet" style={{ maxWidth: 450 }}>
      <Link href="/">← Portfolio</Link>
      <h1>Bio Studio</h1>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          set("Signing in…");
          try {
            const res = await fetch("/api/auth/login", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(
                Object.fromEntries(new FormData(e.currentTarget)),
              ),
            });
            const data = await res.json().catch(() => null);
            if (!res.ok) {
              set(
                data?.message ||
                  (res.status === 403
                    ? "Site origin rejected. Check FRONTEND_URL on the backend."
                    : res.status === 404
                      ? "Login endpoint not found. Check API_URL on Vercel."
                      : `Sign in unavailable (HTTP ${res.status}).`),
              );
              return;
            }
            if (!data || typeof data.name !== "string") {
              set("Unexpected login response. Check API_URL on Vercel.");
              return;
            }
            try {
              localStorage.removeItem("adminInfo");
            } catch {}
            location.replace("/admin/dashboard");
          } catch {
            set("Sign in unavailable. Check the API connection.");
          }
        }}
      >
        <label>
          Email
          <input name="email" type="email" autoComplete="username" required />
        </label>
        <label>
          Password
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            required
          />
        </label>
        <button className="btn primary" disabled={status === "Signing in…"}>
          Sign in
        </button>
        <p role="status">{status}</p>
      </form>
    </main>
  );
}
