function sanitizeHeaderValue(raw: string | null): string {
  if (!raw) return "";
  return raw.replace(/[\r\n\0]/g, "").trim().slice(0, 256);
}

/**
 * Extracts client IP headers injected by the HTTPS reverse proxy (Nginx,
 * Caddy, Traefik) so server-to-server BFF fetches preserve per-user IP rate
 * limiting on the upstream Go API (`chi/middleware.RealIP`).
 */
export function buildUpstreamClientHeaders(incomingHeaders: Pick<Headers, "get">): Record<string, string> {
  const headers: Record<string, string> = {};

  const forwardedFor = sanitizeHeaderValue(incomingHeaders.get("x-forwarded-for"));
  const realIp = sanitizeHeaderValue(
    incomingHeaders.get("x-real-ip") ?? incomingHeaders.get("true-client-ip"),
  );

  if (forwardedFor) {
    headers["X-Forwarded-For"] = forwardedFor;
  }

  if (realIp) {
    headers["X-Real-IP"] = realIp;
  } else if (forwardedFor) {
    const firstIp = forwardedFor.split(",")[0]?.trim();
    if (firstIp) {
      headers["X-Real-IP"] = firstIp;
    }
  }

  return headers;
}
