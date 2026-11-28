"use client";

import { useState, type FormEvent } from "react";

export function SignIn() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const data = new FormData(event.currentTarget);
      const result = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(data)),
      });
      if (result.ok) {
        location.replace("/admin");
        return;
      }
      const response = await result.json() as { error?: string };
      setError(response.error || "Sign-in failed. Please try again.");
    } catch {
      setError("Sign-in failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return <form className="card form" onSubmit={submit}>
    <div className="fields">
      <label className="field">Admin email<input name="email" type="email" autoComplete="username" required maxLength={254}/></label>
      <label className="field">Password<input name="password" type="password" autoComplete="current-password" required maxLength={128}/></label>
    </div>
    {error && <p className="error" role="alert">{error}</p>}
    <button className="button" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
  </form>;
}

export function SignOut() {
  const [error, setError] = useState("");

  async function signOut() {
    try {
      const response = await fetch("/api/admin/session", { method: "DELETE" });
      if (!response.ok) throw new Error();
      location.replace("/admin");
    } catch {
      setError("Could not sign out. Please try again.");
    }
  }

  return <><button className="button secondary" type="button" onClick={() => void signOut()}>Sign out</button>{error && <p className="error" role="alert">{error}</p>}</>;
}
