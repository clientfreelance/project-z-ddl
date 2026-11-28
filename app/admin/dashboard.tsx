"use client";

import { useEffect, useState } from "react";
import type { Registration } from "@/lib/database";

const statuses = ["new", "contacted", "confirmed", "closed"] as const;
const details = [
  ["email", "Email"], ["mobile", "Mobile"], ["college", "College"], ["degree", "Degree"],
  ["department", "Department"], ["study_year", "Year of study"], ["technical_interests", "Areas of interest"],
  ["programming_languages", "Programming languages"], ["previous_projects", "Previous projects"],
  ["motivation", "Motivation"], ["consent", "Student consent"],
] as const;

export default function Dashboard() {
  const [rows, setRows] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [duration, setDuration] = useState("");
  const [busy, setBusy] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch("/api/admin", { cache: "no-store" });
        const payload = await response.json() as { rows?: Registration[]; error?: string };
        if (!response.ok) throw new Error(payload.error || "Could not load registrations.");
        setRows(payload.rows ?? []);
      } catch (problem) {
        setError(problem instanceof Error ? problem.message : "Could not load registrations.");
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  async function change(id: string, status: Registration["registration_status"]) {
    setBusy(id);
    setError("");
    try {
      const response = await fetch("/api/admin", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (!response.ok) throw new Error((await response.json() as { error?: string }).error || "Could not update the registration.");
      setRows(current => current.map(row => row.id === id ? { ...row, registration_status: status } : row));
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Could not update the registration.");
    } finally {
      setBusy("");
    }
  }

  if (loading) return <p role="status">Loading registrations…</p>;
  const filtered = rows.filter(row => row.full_name.toLowerCase().includes(name.trim().toLowerCase()) && (!duration || row.program_duration === duration));
  const exportQuery = new URLSearchParams({ format: "csv", name, duration });
  return <>
    <div className="stats">{[["Total registrations", rows.length], ["4-week registrations", rows.filter(row => row.program_duration === "4").length], ["8-week registrations", rows.filter(row => row.program_duration === "8").length]].map(([label,value])=><div className="card" key={label}><strong>{value}</strong>{label}</div>)}</div>
    <div className="grid two">
      <label>Search by student name<input type="search" value={name} onChange={event => setName(event.target.value)}/></label>
      <label>Program duration<select value={duration} onChange={event => setDuration(event.target.value)}><option value="">All durations</option><option value="4">4 weeks</option><option value="8">8 weeks</option></select></label>
    </div>
    <a className="button secondary" href={`/api/admin?${exportQuery}`} download>Export CSV</a>
    <h2 style={{fontSize:"1.5rem",marginBlock:"1.4rem"}}>Recent registrations</h2>
    {error && <p className="error" role="alert">{error}</p>}
    {!filtered.length && !error && <p>No matching registrations.</p>}
    {filtered.map(row=><article className="card detail" key={row.id}>
      <h3>{row.full_name}</h3>
      <p>{row.program_duration} weeks · <time dateTime={row.created_at}>{new Intl.DateTimeFormat("en-IN", { dateStyle:"medium", timeStyle:"short", timeZone:"Asia/Kolkata" }).format(new Date(row.created_at))} IST</time></p>
      <details><summary>Student details</summary><dl>{details.map(([key,label])=><div key={key}><dt>{label}</dt><dd>{key === "consent" ? (row.consent ? "Given" : "Missing") : row[key] || "—"}</dd></div>)}</dl></details>
      <label className="field">Registration status<select disabled={!!busy} value={row.registration_status} onChange={event => void change(row.id, event.target.value as Registration["registration_status"])}>{statuses.map(status=><option key={status}>{status}</option>)}</select></label>
    </article>)}
  </>;
}
