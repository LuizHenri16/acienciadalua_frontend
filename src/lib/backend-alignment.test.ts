import test from "node:test";
import assert from "node:assert/strict";
import { buildUpstreamClientHeaders } from "./http/forwarded-headers";
import { decimalToNumber, formatCurrency } from "./format/currency";
import { buildUploadRemotePatterns } from "./config/remote-images";
import { buildProductSchema } from "./seo/schemas";
import { apiUrl, uploadUrl } from "./api/client";
import { decodeJwtDisplayName } from "./auth/jwt-claims";

function makeJwt(payload: Record<string, unknown>): string {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${header}.${body}.sig`;
}

test("buildUpstreamClientHeaders preserves client IP headers and strips CRLF", () => {
  const incomingValues: Record<string, string> = {
    "x-forwarded-for": "203.0.113.10, 10.0.0.2\r\nX-Injected: bad",
    "x-real-ip": "203.0.113.10",
  };
  const incoming = { get: (name: string) => incomingValues[name.toLowerCase()] ?? null };

  const headers = buildUpstreamClientHeaders(incoming);
  assert.equal(headers["X-Forwarded-For"], "203.0.113.10, 10.0.0.2X-Injected: bad");
  assert.equal(headers["X-Real-IP"], "203.0.113.10");

  const fromForwardedOnly = buildUpstreamClientHeaders(
    new Headers({ "x-forwarded-for": "198.51.100.7, 172.18.0.1" }),
  );
  assert.equal(fromForwardedOnly["X-Forwarded-For"], "198.51.100.7, 172.18.0.1");
  assert.equal(fromForwardedOnly["X-Real-IP"], "198.51.100.7");

  assert.deepEqual(buildUpstreamClientHeaders(new Headers()), {});
});

test("decimalToNumber and formatCurrency handle Go decimal strings accurately", () => {
  assert.equal(decimalToNumber("29.90"), 29.9);
  assert.equal(decimalToNumber("0.00"), 0);
  assert.equal(decimalToNumber(49.5), 49.5);
  assert.equal(decimalToNumber("", 10), 10);
  assert.equal(decimalToNumber("not-a-number", 0), 0);
  assert.equal(decimalToNumber(Number.NaN, 5), 5);
  assert.match(formatCurrency("29.90"), /29,90/);
});

test("buildUploadRemotePatterns registers configured public API host cleanly", () => {
  const prodDefault = buildUploadRemotePatterns("https://api.acienciadalua.com.br", "production");
  assert.equal(prodDefault.length, 1);
  assert.equal(prodDefault[0]?.hostname, "api.acienciadalua.com.br");

  const prodCustom = buildUploadRemotePatterns("http://192.241.253.54:3001", "production");
  assert.equal(prodCustom.length, 2);
  assert.deepEqual(prodCustom[1], {
    protocol: "http",
    hostname: "192.241.253.54",
    port: "3001",
    pathname: "/uploads/**",
  });

  const devPatterns = buildUploadRemotePatterns("http://localhost:3001", "development");
  assert.ok(devPatterns.some((p) => p.hostname === "localhost" && p.port === "3001"));
  assert.ok(devPatterns.some((p) => p.hostname === "127.0.0.1"));
});

test("buildProductSchema formats BRL decimal prices without dividing by 100 and resolves coverUrl", () => {
  const schema = buildProductSchema({
    id: "prod-1",
    title: "Mapa Mental de Química",
    description: "Resumo completo",
    price: "29.90" as unknown as number,
    category: "STUDENT",
    coverUrl: "capa-123.webp",
  });

  assert.equal(schema.offers.price, "29.90");
  assert.equal(schema.offers.priceCurrency, "BRL");
  assert.ok(schema.image.endsWith("/uploads/capa-123.webp"));

  const fallbackSchema = buildProductSchema({
    id: "prod-2",
    title: "Apostila Gratuita",
    price: 0,
    category: "TEACHER",
  });
  assert.equal(fallbackSchema.offers.price, "0.00");
  assert.ok(fallbackSchema.image.endsWith("/acienciadalua-logo-var1.svg"));
});

test("apiUrl and uploadUrl resolve server vs browser paths cleanly", () => {
  assert.ok(apiUrl("/products/123").endsWith("/products/123"));
  assert.equal(uploadUrl(null), null);
  assert.ok(uploadUrl("/capa.webp")?.endsWith("/uploads/capa.webp"));
  assert.equal(uploadUrl("https://cdn.example.com/a.webp"), "https://cdn.example.com/a.webp");
});

test("decodeJwtDisplayName extracts name or email local-part without hardcoded persona", () => {
  assert.equal(decodeJwtDisplayName(makeJwt({ name: "Luiz Henrique", email: "luiz@acienciadalua.com.br" })), "Luiz Henrique");
  assert.equal(decodeJwtDisplayName(makeJwt({ id: "u1", email: "luiz@acienciadalua.com.br", role: "admin" })), "luiz");
  assert.equal(decodeJwtDisplayName(makeJwt({ id: "u2", role: "admin" })), null);
  assert.equal(decodeJwtDisplayName("not-a-jwt"), null);
});
