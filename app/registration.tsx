"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Icon } from "./icons";

const WHATSAPP_GROUP = "https://chat.whatsapp.com/JN21QycPKgU1NJn3TZ1XqS?s=cl&p=a&iam=2";

const DEGREES = ["Bachelors", "Masters", "Integrated Masters", "Polytechnic", "Others"];
const INTERESTS = ["Data Science & Machine Learning", "Data Analytics & Business Intelligence", "Generative AI & Agentic AI", "Data Engineering & Cloud Computing"];

const personal = [
  ["full_name", "Full Name", "text", "name"],
  ["email", "Email Address", "email", "email"],
  ["mobile", "Mobile Number", "tel", "tel"],
  ["college", "College / University Name", "text", "organization"],
  ["department", "Department", "text", "off"],
];

export default function Registration() {
  const [duration, setDuration] = useState("");
  const [state, setState] = useState<"idle" | "saving" | "done">("idle");
  const [error, setError] = useState("");
  const [popup, setPopup] = useState(true);
  const [degreeType, setDegreeType] = useState("");
  const saving = useRef(false);
  const confirmation = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const value = new URLSearchParams(location.search).get("duration");
    if (value === "4" || value === "8") setDuration(value);
  }, []);
  useEffect(() => { if (state === "done") confirmation.current?.focus(); }, [state]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving.current) return;
    const fields = new FormData(event.currentTarget);
    const interests = fields.getAll("interest") as string[];
    if (!interests.length) { setError("Select at least one area of interest."); return; }
    const degree = degreeType === "Others" ? String(fields.get("degree_other") ?? "").trim() : degreeType;
    if (!degree) { setError("Enter your degree or course."); return; }
    saving.current = true;
    setState("saving");
    setError("");
    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...Object.fromEntries(fields), degree, technical_interests: interests.join(", ") }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || "Registration could not be saved. Please try again.");
      setState("done");
    } catch (problem) {
      setError(problem instanceof Error && problem.name !== "SyntaxError" ? problem.message : "Registration could not be saved. Please try again.");
      setState("idle");
    } finally {
      saving.current = false;
    }
  }

  if (state === "done") return <>
    <div className="card"><h3 tabIndex={-1} ref={confirmation}>You're one step closer to building something meaningful!</h3><p>Thank you for registering with DIONA DIGITAL LABS. Our team will contact you with further program details.</p>
      <a className="button whatsapp" href={WHATSAPP_GROUP} target="_blank" rel="noopener noreferrer">Join the WhatsApp group</a></div>
    {popup && <div className="success-overlay" role="dialog" aria-modal="true" aria-labelledby="success-title" onClick={() => setPopup(false)}>
      <div className="success-modal" onClick={event => event.stopPropagation()}>
        <div className="confetti" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ "--i": i } as React.CSSProperties}/>)}</div>
        <div className="success-emoji" aria-hidden="true"><svg className="success-check" viewBox="0 0 80 80" width="96" height="96" fill="none"><circle className="sc-ring" cx="40" cy="40" r="34" stroke="#873bff" strokeWidth="5"/><circle cx="40" cy="40" r="34" fill="#873bff" fillOpacity=".22"/><path className="sc-tick" d="M24 41l12 12 21-25" stroke="#e1c2ff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/></svg></div>
        <h3 id="success-title">Registration successful!</h3>
        <p>Thank you for registering with DIONA DIGITAL LABS. Join our WhatsApp group now to get program updates and connect with mentors and fellow students.</p>
        <a className="button whatsapp" href={WHATSAPP_GROUP} target="_blank" rel="noopener noreferrer" autoFocus><span className="btn-icon"><Icon name="chat" size={20}/>Join the WhatsApp group</span></a>
        <button type="button" className="success-close" onClick={() => setPopup(false)}>Maybe later</button>
      </div>
    </div>}
  </>;

  return <form className="card form" onSubmit={submit} aria-busy={state === "saving"}>
    <h3>Personal information</h3>
    <div className="fields">
      {personal.map(([name, label, type, autoComplete]) => <label className="field" key={name}>{label} *
        <input required name={name} type={type} autoComplete={autoComplete} maxLength={name === "mobile" ? 18 : 254}
          pattern={name === "mobile" ? "[+0-9 ()\x2d]+" : undefined}
          placeholder={name === "mobile" ? "+91 98765 43210" : undefined}
          title={name === "mobile" ? "Enter a 10-digit Indian mobile number, optionally with +91." : undefined}/>
      </label>)}
      <label className="field">Degree / Course *<select required name="degree_choice" value={degreeType} onChange={event => setDegreeType(event.target.value)}><option value="" disabled>Select degree</option>{DEGREES.map(d => <option key={d}>{d}</option>)}</select></label>
      {degreeType === "Others" && <label className="field">Please specify your degree / course *<input required name="degree_other" maxLength={254} placeholder="Type your degree or course"/></label>}
      <label className="field">Current Year of Study *<select required name="study_year" defaultValue=""><option value="" disabled>Select year</option>{["1","2","3","4","5","6"].map(n => <option key={n} value={n === "6" ? "6+" : n}>{n}</option>)}</select></label>
    </div>
    <h3>Program information</h3>
    <label className="field">Program Duration *<select required name="program_duration" value={duration} onChange={event => setDuration(event.target.value)}><option value="" disabled>Select duration</option><option value="4">4 Weeks</option><option value="8">8 Weeks</option></select></label>
    <h3>Technical information</h3>
    <div className="fields">
      <fieldset className="field wide checks"><legend>Areas of Interest * (select all that apply)</legend>{INTERESTS.map(i => <label className="consent" key={i}><input type="checkbox" name="interest" value={i}/>{i}</label>)}</fieldset>
      <label className="field">Programming Languages Known *<input name="programming_languages" required maxLength={250} placeholder="Enter None if you’re new to coding"/></label>
      <label className="field wide">Previous Project Experience (optional)<textarea name="previous_projects" maxLength={1200}/></label>
      <label className="field wide">Why do you want to join this program? (optional)<textarea name="motivation" maxLength={1200}/></label>
    </div>
    <h3>Consent</h3>
    <label className="consent"><input required type="checkbox" name="accuracy"/>I confirm that the information provided is accurate. *</label>
    <label className="consent"><input required type="checkbox" name="contact"/>I agree to be contacted regarding the program. *</label>
    {error && <p className="error" role="alert">{error}</p>}
    <button className="button" disabled={state === "saving"}>{state === "saving" ? "Saving registration…" : "COMPLETE REGISTRATION"}</button>
  </form>;
}
