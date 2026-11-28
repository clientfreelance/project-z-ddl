export function hasSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return false;

  try {
    const client = new URL(origin);
    const protocol = process.env.VERCEL === "1" ? "https:" : new URL(request.url).protocol;
    return client.host.toLowerCase() === host.toLowerCase() && client.protocol === protocol;
  } catch {
    return false;
  }
}
