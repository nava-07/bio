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
            const data = await res.json();
            if (!res.ok) {
              set(data.message || "Sign in failed.");
              return;
            }
            localStorage.removeItem("adminInfo");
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
