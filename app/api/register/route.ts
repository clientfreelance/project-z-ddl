import { hasSameOrigin } from "@/lib/request-origin";
import { getDb } from "@/lib/database";
import { application } from "@/lib/registration-input";

export const dynamic = "force-dynamic";

function failure(error: string, status: number) {
  return Response.json({ error }, { status });
}

export async function POST(request: Request) {
  if (!hasSameOrigin(request) ||
      !request.headers.get("content-type")?.startsWith("application/json")) {
    return failure("Submit the registration from the program page.", 403);
  }
  const input = await readApplication(request);
  if (input instanceof Response) return input;
  try {
    const db = getDb();
    // Vercel sets this header at its ingress. Local requests share a fallback bucket.
    const identity = request.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() || "anonymous";
    const bucketStart = Math.floor(Date.now() / 900_000);
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${bucketStart}:${identity}`));
    const key = Buffer.from(digest).toString("hex");
    const rate = await db`
      INSERT INTO public.registration_rate_limits (id, bucket_start, attempts)
      VALUES (${key}, ${bucketStart}, 1)
      ON CONFLICT (id) DO UPDATE SET attempts = registration_rate_limits.attempts + 1
      WHERE registration_rate_limits.attempts < 5
      RETURNING attempts
    `;
    if (!rate.length) return failure("Too many attempts. Please try again in 15 minutes.", 429);
    await db`DELETE FROM public.registration_rate_limits WHERE bucket_start < ${bucketStart - 1}`;

    const { accuracy, contact, ...fields } = input;
    const result = await db`
      INSERT INTO public.registrations ${db({
        ...fields, id: crypto.randomUUID(), consent: accuracy === "on" && contact === "on",
      })}
      ON CONFLICT DO NOTHING RETURNING id
    `;
    if (!result.length) return failure("A registration already uses that email address or mobile number.", 409);
    return Response.json({ ok: true }, { status: 201 });
  } catch {
    return failure("Registration could not be saved. Please try again later.", 503);
  }
}

async function readApplication(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return failure("Registration details are missing.", 400);
  const decoder = new TextDecoder();
  let size = 0;
  let body = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 16_384) {
        await reader.cancel();
        return failure("Registration details are too large.", 413);
      }
      body += decoder.decode(value, { stream: true });
    }
    const parsed = application.safeParse(JSON.parse(body + decoder.decode()));
    return parsed.success ? parsed.data : failure(parsed.error.issues[0].message, 400);
  } catch {
    return failure("Registration details could not be read.", 400);
  } finally {
    reader.releaseLock();
  }
}
