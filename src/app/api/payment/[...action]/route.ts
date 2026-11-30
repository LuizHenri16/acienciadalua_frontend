import { NextResponse } from "next/server";
import { SERVER_API_URL } from "@/lib/config/env";
import { verifySameOrigin } from "@/lib/auth/server-session";
import { buildUpstreamClientHeaders } from "@/lib/http/forwarded-headers";

const MAX_BODY_BYTES = 16 * 1024;

const ENDPOINTS: Record<string, string> = {
  "create-preferences": "/payment/create-preferences",
  pix: "/payment/pix",
  status: "/payment/status",
};

async function readBoundedJson(request: Request): Promise<unknown> {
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
    const parsed: unknown = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function POST(request: Request, context: { params: Promise<{ action: string[] }> }) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const { action: segments } = await context.params;
  const actionName = segments.join("/");
  const endpoint = ENDPOINTS[actionName];

  if (!endpoint) {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }

  const body = await readBoundedJson(request);
  if (!body) {
    return NextResponse.json({ message: "Dados de pagamento inválidos." }, { status: 400 });
  }

  const clientHeaders = buildUpstreamClientHeaders(request.headers);

  try {
    const upstream = await fetch(`${SERVER_API_URL.replace(/\/$/, "")}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...clientHeaders,
      },
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });

    const data = await upstream.json().catch(() => null);
    return NextResponse.json(
      data ?? { message: "Erro ao processar pagamento." },
      { status: upstream.status, headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      { message: "Serviço de pagamento temporariamente indisponível." },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }
}
