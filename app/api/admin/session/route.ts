import { hasSameOrigin } from "@/lib/request-origin";
import { z } from "zod";
import { adminClient, isAdminEmail } from "@/lib/admin-access";

const cache = { "Cache-Control": "private, no-store" };
const credentials = z.object({ email: z.string().trim().email().max(254), password: z.string().min(1).max(128) });

export async function POST(request: Request) {
  if (!hasSameOrigin(request)) return reply("Access denied.", 403);
  const contentLength = Number(request.headers.get("content-length"));
  if (contentLength > 4096) return reply("Sign-in request is too large.", 413);
  const parsed = credentials.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return reply("Enter your admin email and password.", 400);
  const { email, password } = parsed.data;
  const client = await adminClient(true);
  if (!client) return reply("Admin sign-in is awaiting configuration.", 503);
  if (!isAdminEmail(email)) return reply("Invalid admin email or password.", 401);
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error || !data.user?.email_confirmed_at || !isAdminEmail(data.user.email ?? "")) {
    if (data.session) await client.auth.signOut();
    return reply("Invalid admin email or password.", 401);
  }
  return Response.json({ ok: true }, { headers: cache });
}

export async function DELETE(request: Request) {
  if (!hasSameOrigin(request)) return reply("Access denied.", 403);
  const client = await adminClient(true);
  if (client) await client.auth.signOut({ scope: "local" });
  return Response.json({ ok: true }, { headers: cache });
}

function reply(error: string, status: number) {
  return Response.json({ error }, { status, headers: cache });
}
