function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
    const json = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    const parsed: unknown = JSON.parse(json);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    return parsed as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function isJwtExpired(token: string, skewMs = 15_000): boolean {
  const payload = decodeJwtPayload(token);
  if (!payload || typeof payload.exp !== "number") return false;
  return payload.exp * 1000 <= Date.now() + skewMs;
}

export function decodeJwtDisplayName(token: string): string | null {
  const payload = decodeJwtPayload(token);
  if (!payload) return null;

  const rawName =
    (typeof payload.username === "string" && payload.username.trim()) ||
    (typeof payload.name === "string" && payload.name.trim()) ||
    (typeof payload.preferred_username === "string" && payload.preferred_username.trim()) ||
    (typeof payload.given_name === "string" && payload.given_name.trim());

  if (rawName) return rawName;

  const emailOrSub =
    (typeof payload.email === "string" && payload.email.trim()) ||
    (typeof payload.sub === "string" && payload.sub.includes("@") ? payload.sub.trim() : "");

  if (emailOrSub) {
    const localPart = emailOrSub.split("@")[0]?.trim();
    if (localPart) return localPart;
  }

  return null;
}
