import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  ADMIN_REFRESH_TOKEN_COOKIE,
  ADMIN_TOKEN_COOKIE,
  CUSTOMER_TOKEN_COOKIE,
} from "@/lib/auth/constants";
import { SERVER_API_URL } from "@/lib/config/env";

export const ADMIN_MARKER_COOKIE = "acl_admin_session";
export const CUSTOMER_MARKER_COOKIE = "acl_customer_session";

const ACCESS_MAX_AGE = 60 * 60;
const REFRESH_MAX_AGE = 7 * 24 * 60 * 60;

export function secureCookie(request?: Request): boolean {
  if (process.env.NODE_ENV === "production") return true;
  if (!request) return false;
  try {
    return new URL(request.url).protocol === "https:";
  } catch {
    return false;
  }
}

export function verifySameOrigin(request: Request): boolean {
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  if (!host) return true;
  const expectedHost = host.split(",")[0].trim().toLowerCase();

  const origin = request.headers.get("origin");
  if (origin) {
    try {
      return new URL(origin).host.toLowerCase() === expectedHost;
    } catch {
      return false;
    }
  }

  const referer = request.headers.get("referer");
  if (referer) {
    try {
      return new URL(referer).host.toLowerCase() === expectedHost;
    } catch {
      return false;
    }
  }

  return true;
}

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

function serializeCookie(
  name: string,
  value: string,
  options: { httpOnly: boolean; secure: boolean; maxAge: number },
): string {
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    "Path=/",
    `Max-Age=${options.maxAge}`,
    "SameSite=Strict",
  ];
  if (options.httpOnly) parts.push("HttpOnly");
  if (options.secure) parts.push("Secure");
  return parts.join("; ");
}

export function setAdminSessionCookies(
  response: NextResponse,
  request: Request,
  accessToken: string,
  refreshToken: string,
): void {
  const secure = secureCookie(request);
  response.cookies.set(ADMIN_TOKEN_COOKIE, accessToken, {
    httpOnly: true,
    secure,
    sameSite: "strict",
    path: "/",
    maxAge: ACCESS_MAX_AGE,
  });
  response.cookies.set(ADMIN_REFRESH_TOKEN_COOKIE, refreshToken, {
    httpOnly: true,
    secure,
    sameSite: "strict",
    path: "/",
    maxAge: REFRESH_MAX_AGE,
  });
  response.cookies.set(ADMIN_MARKER_COOKIE, "1", {
    httpOnly: false,
    secure,
    sameSite: "strict",
    path: "/",
    maxAge: REFRESH_MAX_AGE,
  });
}

export function appendAdminSessionCookies(
  headers: Headers,
  request: Request,
  accessToken: string,
  refreshToken: string,
): void {
  const secure = secureCookie(request);
  headers.append(
    "Set-Cookie",
    serializeCookie(ADMIN_TOKEN_COOKIE, accessToken, {
      httpOnly: true,
      secure,
      maxAge: ACCESS_MAX_AGE,
    }),
  );
  headers.append(
    "Set-Cookie",
    serializeCookie(ADMIN_REFRESH_TOKEN_COOKIE, refreshToken, {
      httpOnly: true,
      secure,
      maxAge: REFRESH_MAX_AGE,
    }),
  );
  headers.append(
    "Set-Cookie",
    serializeCookie(ADMIN_MARKER_COOKIE, "1", {
      httpOnly: false,
      secure,
      maxAge: REFRESH_MAX_AGE,
    }),
  );
}

export function clearSessionCookies(
  response: NextResponse,
  request: Request,
  scope: "all" | "admin" | "customer",
): void {
  const secure = secureCookie(request);
  const httpOnlyNames =
    scope === "admin"
      ? [ADMIN_TOKEN_COOKIE, ADMIN_REFRESH_TOKEN_COOKIE]
      : scope === "customer"
        ? [CUSTOMER_TOKEN_COOKIE]
        : [ADMIN_TOKEN_COOKIE, ADMIN_REFRESH_TOKEN_COOKIE, CUSTOMER_TOKEN_COOKIE];

  for (const name of httpOnlyNames) {
    response.cookies.set(name, "", {
      httpOnly: true,
      secure,
      sameSite: "strict",
      path: "/",
      maxAge: 0,
    });
  }

  if (scope === "all" || scope === "admin") {
    response.cookies.set(ADMIN_MARKER_COOKIE, "", {
      httpOnly: false,
      secure,
      sameSite: "strict",
      path: "/",
      maxAge: 0,
    });
  }
  if (scope === "all" || scope === "customer") {
    response.cookies.set(CUSTOMER_MARKER_COOKIE, "", {
      httpOnly: false,
      secure,
      sameSite: "strict",
      path: "/",
      maxAge: 0,
    });
  }
}

export function appendClearSessionCookies(
  headers: Headers,
  request: Request,
  scope: "admin" | "customer",
): void {
  const secure = secureCookie(request);
  if (scope === "admin") {
    headers.append(
      "Set-Cookie",
      serializeCookie(ADMIN_TOKEN_COOKIE, "", { httpOnly: true, secure, maxAge: 0 }),
    );
    headers.append(
      "Set-Cookie",
      serializeCookie(ADMIN_REFRESH_TOKEN_COOKIE, "", { httpOnly: true, secure, maxAge: 0 }),
    );
    headers.append(
      "Set-Cookie",
      serializeCookie(ADMIN_MARKER_COOKIE, "", { httpOnly: false, secure, maxAge: 0 }),
    );
  } else {
    headers.append(
      "Set-Cookie",
      serializeCookie(CUSTOMER_TOKEN_COOKIE, "", { httpOnly: true, secure, maxAge: 0 }),
    );
    headers.append(
      "Set-Cookie",
      serializeCookie(CUSTOMER_MARKER_COOKIE, "", { httpOnly: false, secure, maxAge: 0 }),
    );
  }
}

export async function refreshAdminTokens(
  refreshToken: string,
  clientHeaders?: Record<string, string>,
): Promise<{ accessToken: string; refreshToken: string } | null> {
  if (!refreshToken) return null;

  try {
    const upstream = await fetch(`${SERVER_API_URL.replace(/\/$/, "")}/auth/admin/refresh`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...clientHeaders,
      },
      body: JSON.stringify({ refresh_token: refreshToken }),
      cache: "no-store",
      signal: AbortSignal.timeout(8_000),
    });

    if (!upstream.ok) return null;

    const result: unknown = await upstream.json().catch(() => null);
    if (!result || typeof result !== "object") return null;

    const data = result as Record<string, unknown>;
    if (typeof data.access_token !== "string" || !data.access_token) return null;

    return {
      accessToken: data.access_token,
      refreshToken:
        typeof data.refresh_token === "string" && data.refresh_token
          ? data.refresh_token
          : refreshToken,
    };
  } catch {
    return null;
  }
}

export async function getValidAdminServerToken(): Promise<string> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ADMIN_TOKEN_COOKIE)?.value ?? "";
  if (accessToken && !isJwtExpired(accessToken)) {
    return accessToken;
  }

  const refreshToken = cookieStore.get(ADMIN_REFRESH_TOKEN_COOKIE)?.value ?? "";
  if (!refreshToken) return "";

  const refreshed = await refreshAdminTokens(refreshToken);
  return refreshed?.accessToken ?? "";
}
