import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  ADMIN_REFRESH_TOKEN_COOKIE,
  ADMIN_TOKEN_COOKIE,
  CUSTOMER_TOKEN_COOKIE,
} from "@/lib/auth/constants";
import { SERVER_API_URL } from "@/lib/config/env";
import {
  CUSTOMER_MARKER_COOKIE,
  clearSessionCookies,
  decodeJwtDisplayName,
  isJwtExpired,
  refreshAdminTokens,
  secureCookie,
  setAdminSessionCookies,
  verifySameOrigin,
} from "@/lib/auth/server-session";
import { buildUpstreamClientHeaders } from "@/lib/http/forwarded-headers";

const MAX_BODY_BYTES = 8 * 1024;

type SessionAction = {
  endpoint: string;
  role: "admin" | "customer";
  issueCookies?: boolean;
  payload: (body: Record<string, unknown>) => Record<string, unknown>;
  requiredFields: string[];
};

const ACTIONS: Record<string, SessionAction> = {
  "admin/signin": {
    endpoint: "/auth/admin/signin",
    role: "admin",
    issueCookies: true,
    requiredFields: ["email", "password"],
    payload: ({ email, password }) => ({ email, password }),
  },
  "customer/signin": {
    endpoint: "/auth/user/signin",
    role: "customer",
    issueCookies: true,
    requiredFields: ["email", "password"],
    payload: ({ email, password }) => ({ email, password }),
  },
  "customer/password": {
    endpoint: "/auth/user/password",
    role: "customer",
    issueCookies: true,
    requiredFields: ["email", "password"],
    payload: ({ email, password }) => ({ email, password }),
  },
  "customer/reset-password": {
    endpoint: "/auth/user/reset-password",
    role: "customer",
    issueCookies: true,
    requiredFields: ["token", "password"],
    payload: ({ token, password }) => ({ token, password }),
  },
  "customer/forgot-password": {
    endpoint: "/auth/user/forgot-password",
    role: "customer",
    issueCookies: false,
    requiredFields: ["email"],
    payload: ({ email }) => ({ email }),
  },
};

async function readBody(request: Request): Promise<Record<string, unknown> | null> {
  const contentType = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (contentType !== "application/json") return null;
  const declaredSize = Number(request.headers.get("content-length"));
  if (Number.isFinite(declaredSize) && declaredSize > MAX_BODY_BYTES) return null;
  if (!request.body) return null;

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY_BYTES) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  try {
    const value: unknown = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
    if (!value || typeof value !== "object" || Array.isArray(value)) return null;
    return value as Record<string, unknown>;
  } catch {
    return null;
  }
}

function validActionBody(required: string[], body: Record<string, unknown>) {
  return required.every(
    (key) => typeof body[key] === "string" && (body[key] as string).trim().length > 0 && (body[key] as string).length <= 512,
  );
}

export async function GET(request: Request, context: { params: Promise<{ action: string[] }> }) {
  const { action: segments } = await context.params;
  const actionName = segments.join("/");

  if (actionName !== "admin/profile") {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }

  const cookieStore = await cookies();
  let accessToken = cookieStore.get(ADMIN_TOKEN_COOKIE)?.value ?? "";
  const refreshToken = cookieStore.get(ADMIN_REFRESH_TOKEN_COOKIE)?.value ?? "";
  let refreshedTokens: { accessToken: string; refreshToken: string } | null = null;

  const clientHeaders = buildUpstreamClientHeaders(request.headers);

  if (!accessToken || isJwtExpired(accessToken)) {
    if (refreshToken) {
      refreshedTokens = await refreshAdminTokens(refreshToken, clientHeaders);
      accessToken = refreshedTokens?.accessToken ?? "";
    } else {
      accessToken = "";
    }
  }

  if (!accessToken) {
    const unauthorized = NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    clearSessionCookies(unauthorized, request, "admin");
    return unauthorized;
  }

  const displayName = decodeJwtDisplayName(accessToken) ?? "Administrador";
  const response = NextResponse.json({ displayName }, { headers: { "Cache-Control": "no-store" } });
  if (refreshedTokens) {
    setAdminSessionCookies(response, request, refreshedTokens.accessToken, refreshedTokens.refreshToken);
  }
  return response;
}

export async function POST(request: Request, context: { params: Promise<{ action: string[] }> }) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const { action: segments } = await context.params;
  const actionName = segments.join("/");

  if (actionName === "logout") {
    const response = NextResponse.json({ success: true });
    clearSessionCookies(response, request, "all");
    return response;
  }

  const action = ACTIONS[actionName];
  if (!action) return NextResponse.json({ message: "Not found" }, { status: 404 });

  const body = await readBody(request);
  if (!body || !validActionBody(action.requiredFields, body)) {
    return NextResponse.json({ message: "Informe credenciais válidas." }, { status: 400 });
  }

  const clientHeaders = buildUpstreamClientHeaders(request.headers);

  let upstream: Response;
  try {
    upstream = await fetch(`${SERVER_API_URL.replace(/\/$/, "")}${action.endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...clientHeaders,
      },
      body: JSON.stringify(action.payload(body)),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    return NextResponse.json({ message: "Não foi possível autenticar agora." }, { status: 502 });
  }

  if (!upstream.ok) {
    if (upstream.status === 429) {
      return NextResponse.json(
        { message: "Muitas tentativas em sequência. Aguarde alguns minutos e tente novamente." },
        { status: 429 },
      );
    }

    let publicMessage =
      actionName === "customer/forgot-password"
        ? "Não foi possível solicitar a redefinição."
        : "Credenciais inválidas.";

    if (actionName === "customer/signin" && upstream.status === 401) {
      const upstreamBody = await upstream.json().catch(() => null);
      if (upstreamBody?.message === "NO_PASSWORD_SET") publicMessage = "NO_PASSWORD_SET";
    } else if (actionName === "customer/password") {
      if (upstream.status === 404) {
        publicMessage = "Conta não encontrada para este e-mail.";
      } else if (upstream.status === 400) {
        publicMessage = "Senha já definida. Use a opção 'esqueci minha senha' para redefinir.";
      }
    } else if (actionName === "customer/reset-password" && upstream.status === 400) {
      publicMessage = "Token de redefinição inválido ou expirado.";
    }

    return NextResponse.json({ message: publicMessage }, { status: upstream.status });
  }

  if (!action.issueCookies) {
    return NextResponse.json({ success: true });
  }

  const result: unknown = await upstream.json().catch(() => null);
  const tokens = result && typeof result === "object" ? (result as Record<string, unknown>) : {};
  const accessToken = tokens.access_token;
  const refreshToken = tokens.refresh_token;
  if (
    typeof accessToken !== "string" ||
    !accessToken ||
    (action.role === "admin" && typeof refreshToken !== "string")
  ) {
    return NextResponse.json({ message: "Resposta de autenticação inválida." }, { status: 502 });
  }

  const response = NextResponse.json({ success: true });
  const secure = secureCookie(request);
  if (action.role === "admin") {
    setAdminSessionCookies(response, request, accessToken, refreshToken as string);
  } else {
    response.cookies.set(CUSTOMER_TOKEN_COOKIE, accessToken, {
      httpOnly: true,
      secure,
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60,
    });
    response.cookies.set(CUSTOMER_MARKER_COOKIE, "1", {
      httpOnly: false,
      secure,
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60,
    });
  }
  return response;
}
