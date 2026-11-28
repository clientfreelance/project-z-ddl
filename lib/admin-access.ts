import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export function isAdminEmail(email: string) {
  const admins = (process.env.ADMIN_EMAILS ?? "").split(",").map(value => value.trim().toLowerCase()).filter(Boolean);
  return admins.includes(email.trim().toLowerCase());
}

export async function adminClient(writeCookies = false) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key || !process.env.ADMIN_EMAILS?.trim()) return null;
  const cookieStore = await cookies();
  return createServerClient(url, key, {
    cookieOptions: { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" },
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: entries => {
        if (writeCookies) for (const { name, value, options } of entries) cookieStore.set(name, value, options);
      },
    },
  });
}

export async function adminAccess() {
  const client = await adminClient();
  if (!client) return "unconfigured";
  const { data: { user } } = await client.auth.getUser();
  if (!user) return "anonymous";
  return user.email && user.email_confirmed_at && isAdminEmail(user.email) ? "allowed" : "denied";
}
