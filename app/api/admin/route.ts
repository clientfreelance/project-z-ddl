import { hasSameOrigin } from "@/lib/request-origin";
import { z } from "zod";
import { getDb, type Registration } from "@/lib/database";
import { adminAccess } from "@/lib/admin-access";

export const dynamic = "force-dynamic";

const headers = { "Cache-Control": "private, no-store" };
const json = (value: unknown, status = 200) => Response.json(value, { status, headers });
const update = z.object({
  id: z.string().uuid(),
  status: z.enum(["new", "contacted", "confirmed", "closed"]),
});

export async function GET(request: Request) {
  if (await adminAccess() !== "allowed") return json({ error: "Administrator access required." }, 403);
  try {
    const db = getDb();
    const stored = await db<Registration[]>`
      SELECT id, full_name, email, mobile, college, degree, department, study_year,
             program_duration, technical_interests, programming_languages, previous_projects,
             motivation, consent, to_json(created_at)#>>'{}' AS created_at, registration_status
      FROM public.registrations ORDER BY registrations.created_at DESC
    `;
    const rows = stored.map(row => row.study_year === "6+" ? { ...row, study_year: "6" } : row) as Registration[];
    const url = new URL(request.url);
    if (url.searchParams.get("format") !== "csv") return json({ rows });
    const query = (url.searchParams.get("name") ?? "").trim().toLowerCase();
    const duration = url.searchParams.get("duration");
    const status = url.searchParams.get("status");
    const filtered = rows.filter(row => [row.full_name, row.email, row.mobile, row.college].some(value => String(value ?? "").toLowerCase().includes(query))
      && (!duration || row.program_duration === duration) && (!status || row.registration_status === status));
    return new Response(toCsv(filtered), {
      headers: { ...headers, "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="diona-registrations.csv"' },
    });
  } catch {
    return json({ error: "Registrations are temporarily unavailable." }, 503);
  }
}

export async function PATCH(request: Request) {
  if (await adminAccess() !== "allowed" || !hasSameOrigin(request)) {
    return json({ error: "Administrator access required." }, 403);
  }
  const parsed = update.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ error: "Choose a valid registration status." }, 400);
  try {
    const db = getDb();
    const result = await db`
      UPDATE public.registrations SET registration_status = ${parsed.data.status}
      WHERE id = ${parsed.data.id} RETURNING id
    `;
    return result.length ? json({ ok: true }) : json({ error: "Registration not found." }, 404);
  } catch {
    return json({ error: "Could not update the registration." }, 503);
  }
}

export async function DELETE(request: Request) {
  if (await adminAccess() !== "allowed" || !hasSameOrigin(request)) {
    return json({ error: "Administrator access required." }, 403);
  }
  const parsed = z.object({ ids: z.array(z.string().uuid()).min(1).max(500) }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ error: "Choose at least one registration to delete." }, 400);
  try {
    const db = getDb();
    const result = await db`DELETE FROM public.registrations WHERE id IN ${db(parsed.data.ids)} RETURNING id`;
    return result.length ? json({ ok: true, deleted: result.length }) : json({ error: "Registration not found." }, 404);
  } catch {
    return json({ error: "Could not delete the registrations." }, 503);
  }
}

function toCsv(rows: Registration[]) {
  const columns = ["id", "full_name", "email", "mobile", "college", "degree", "department", "study_year",
    "program_duration", "technical_interests", "programming_languages", "previous_projects", "motivation",
    "consent", "created_at", "registration_status"] as const;
  const cell = (value: unknown) => {
    const text = String(value ?? "");
    const safe = /^[\s\u0000-\u001f]*[=+@-]|^[\t\r\n]/.test(text) ? "'" + text : text;
    return '"' + safe.replaceAll('"', '""') + '"';
  };
  return "\uFEFF" + [columns.join(","), ...rows.map(row => columns.map(column => cell(row[column])).join(","))].join("\r\n");
}
