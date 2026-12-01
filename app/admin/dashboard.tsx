"use client";

import { useEffect, useMemo, useState } from "react";
import type { Registration } from "@/lib/database";

const statuses = ["new", "contacted", "confirmed", "closed"] as const;
const PAGE_SIZE = 25;
const details = [
  ["email", "Email"], ["mobile", "Mobile"], ["college", "College"], ["degree", "Degree"],
  ["department", "Department"], ["study_year", "Year of study"], ["technical_interests", "Areas of interest"],
  ["programming_languages", "Programming languages"], ["previous_projects", "Previous projects"],
  ["motivation", "Motivation"], ["consent", "Student consent"],
] as const;
const when = (value: string) => new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(new Date(value));

export default function Dashboard() {
  const [rows, setRows] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [duration, setDuration] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState<"new" | "old" | "name">("new");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Registration | null>(null);
  const [busy, setBusy] = useState("");
  const [checked, setChecked] = useState<string[]>([]);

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
  useEffect(() => {
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") setSelected(null); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);
  useEffect(() => { setPage(1); setChecked([]); }, [query, duration, status, sort]);

  async function change(id: string, next: Registration["registration_status"]) {
    setBusy(id);
    setError("");
    try {
      const response = await fetch("/api/admin", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: next }),
      });
      if (!response.ok) throw new Error((await response.json() as { error?: string }).error || "Could not update the registration.");
      setRows(list => list.map(row => row.id === id ? { ...row, registration_status: next } : row));
      setSelected(open => open && open.id === id ? { ...open, registration_status: next } : open);
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Could not update the registration.");
    } finally {
      setBusy("");
    }
  }

  async function remove(targets: Registration[]) {
    if (!targets.length) return;
    const label = targets.length === 1 ? `the registration of ${targets[0].full_name} (${targets[0].email})` : `${targets.length} registrations`;
    if (!window.confirm(`Permanently delete ${label}? This cannot be undone.`)) return;
    setBusy("delete");
    setError("");
    try {
      const response = await fetch("/api/admin", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: targets.map(row => row.id) }),
      });
      if (!response.ok) throw new Error((await response.json() as { error?: string }).error || "Could not delete the registrations.");
      const gone = new Set(targets.map(row => row.id));
      setRows(list => list.filter(item => !gone.has(item.id)));
      setChecked(list => list.filter(id => !gone.has(id)));
      setSelected(open => open && gone.has(open.id) ? null : open);
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Could not delete the registrations.");
    } finally {
      setBusy("");
    }
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = rows.filter(row => (!q || [row.full_name, row.email, row.mobile, row.college].some(value => String(value ?? "").toLowerCase().includes(q)))
      && (!duration || row.program_duration === duration) && (!status || row.registration_status === status));
    return list.sort((a, b) => sort === "name" ? a.full_name.localeCompare(b.full_name)
      : sort === "old" ? a.created_at.localeCompare(b.created_at) : b.created_at.localeCompare(a.created_at));
  }, [rows, query, duration, status, sort]);

  if (loading) return <p role="status">Loading registrations…</p>;
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const pageIds = visible.map(row => row.id);
  const allOnPage = pageIds.length > 0 && pageIds.every(id => checked.includes(id));
  const toggle = (id: string) => setChecked(list => list.includes(id) ? list.filter(item => item !== id) : [...list, id]);
  const chosen = rows.filter(row => checked.includes(row.id));
  const exportQuery = new URLSearchParams({ format: "csv", name: query, duration, status });
  const count = (key: string) => rows.filter(row => row.registration_status === key).length;

  return <>
    <div className="stats">{[["Total", rows.length], ["4-week", rows.filter(row => row.program_duration === "4").length], ["8-week", rows.filter(row => row.program_duration === "8").length], ["New, not contacted", count("new")]].map(([label, value]) => <div className="card" key={label}><strong>{value}</strong>{label}</div>)}</div>

    <div className="adm-tools">
      <label className="adm-search">Search<input type="search" placeholder="Name, email, mobile or college" value={query} onChange={event => setQuery(event.target.value)}/></label>
      <label>Program<select value={duration} onChange={event => setDuration(event.target.value)}><option value="">All</option><option value="4">4 weeks</option><option value="8">8 weeks</option></select></label>
      <label>Status<select value={status} onChange={event => setStatus(event.target.value)}><option value="">All</option>{statuses.map(item => <option key={item}>{item}</option>)}</select></label>
      <label>Sort<select value={sort} onChange={event => setSort(event.target.value as typeof sort)}><option value="new">Newest first</option><option value="old">Oldest first</option><option value="name">Name A to Z</option></select></label>
      <a className="button secondary small" href={`/api/admin?${exportQuery}`} download>Export CSV</a>
    </div>
    <p className="adm-count" role="status">Showing {filtered.length} of {rows.length} registrations</p>
    {error && <p className="error" role="alert">{error}</p>}
    {checked.length > 0 && <div className="adm-bulk" role="status"><strong>{checked.length} selected</strong>
      {checked.length < filtered.length && <button type="button" className="adm-link" onClick={() => setChecked(filtered.map(row => row.id))}>Select all {filtered.length} matching</button>}
      <button type="button" className="adm-link" onClick={() => setChecked([])}>Clear</button>
      <button type="button" className="adm-del" disabled={!!busy} onClick={() => void remove(chosen)}>Delete selected</button></div>}
    {!filtered.length && !error ? <p>No matching registrations.</p> :
    <div className="adm-table-wrap"><table className="adm-table">
      <thead><tr><th><input type="checkbox" aria-label="Select all on this page" checked={allOnPage} onChange={() => setChecked(list => allOnPage ? list.filter(id => !pageIds.includes(id)) : Array.from(new Set([...list, ...pageIds])))}/></th><th>#</th><th>Student</th><th>Mobile</th><th>College</th><th>Degree · Year</th><th>Program</th><th>Registered</th><th>Status</th><th><span className="sr-only">Delete</span></th></tr></thead>
      <tbody>{visible.map((row, i) => <tr key={row.id} className={checked.includes(row.id) ? "adm-picked" : undefined}>
        <td><input type="checkbox" aria-label={`Select ${row.full_name}`} checked={checked.includes(row.id)} onChange={() => toggle(row.id)}/></td>
        <td>{(current - 1) * PAGE_SIZE + i + 1}</td>
        <td><button type="button" className="adm-name" onClick={() => setSelected(row)}>{row.full_name}</button><span className="adm-sub">{row.email}</span></td>
        <td>{row.mobile}</td>
        <td>{row.college}</td>
        <td>{row.degree} · Yr {row.study_year}</td>
        <td><span className="adm-pill">{row.program_duration} wk</span></td>
        <td>{when(row.created_at)}</td>
        <td><select className={`adm-status s-${row.registration_status}`} aria-label={`Status for ${row.full_name}`} disabled={!!busy} value={row.registration_status} onChange={event => void change(row.id, event.target.value as Registration["registration_status"])}>{statuses.map(item => <option key={item}>{item}</option>)}</select></td>
        <td><button type="button" className="adm-del" aria-label={`Delete ${row.full_name}`} title="Delete registration" disabled={!!busy} onClick={() => void remove([row])}>Delete</button></td>
      </tr>)}</tbody>
    </table></div>}
    {pages > 1 && <nav className="adm-pager" aria-label="Pages"><button type="button" className="button secondary small" disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</button><span>Page {current} of {pages}</span><button type="button" className="button secondary small" disabled={current === pages} onClick={() => setPage(current + 1)}>Next</button></nav>}

    {selected && <div className="adm-overlay" onClick={() => setSelected(null)}>
      <aside className="adm-drawer" role="dialog" aria-modal="true" aria-label={`${selected.full_name} details`} onClick={event => event.stopPropagation()}>
        <button type="button" className="adm-close" aria-label="Close details" onClick={() => setSelected(null)}>×</button>
        <h2>{selected.full_name}</h2>
        <p>{selected.program_duration}-week program · registered {when(selected.created_at)} IST</p>
        <label className="field">Registration status<select disabled={!!busy} value={selected.registration_status} onChange={event => void change(selected.id, event.target.value as Registration["registration_status"])}>{statuses.map(item => <option key={item}>{item}</option>)}</select></label>
        <button type="button" className="adm-del adm-del-wide" disabled={!!busy} onClick={() => void remove([selected])}>Delete this registration</button>
        <dl>{details.map(([key, label]) => <div key={key}><dt>{label}</dt><dd>{key === "consent" ? (selected.consent ? "Given" : "Missing") : selected[key] || "—"}</dd></div>)}</dl>
      </aside>
    </div>}
  </>;
}
