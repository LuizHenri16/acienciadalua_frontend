import { cache } from "react";
import type { Material } from "@/types/material";
import { SERVER_API_URL } from "@/lib/config/env";
import { decimalToNumber } from "@/lib/format/currency";

// ─── Público (vitrine) ────────────────────────────────────────────────────────

// A vitrine precisa refletir o painel imediatamente. Não cacheie entre requisições,
// apenas deduplicamos dentro do mesmo render SSR com React.cache (metadata + page).
const STOREFRONT_FETCH_OPTIONS: RequestInit = { cache: "no-store" };

function serverApiUrl(path: string): string {
  return `${SERVER_API_URL.replace(/\/$/, "")}${path}`;
}

function normalizeMaterial(product: Material): Material {
  return { ...product, price: decimalToNumber(product.price) };
}

export const getProducts = cache(async (category?: "STUDENT" | "TEACHER"): Promise<Material[]> => {
  const params = new URLSearchParams();
  params.append("isActive", "true");
  if (category) {
    params.append("category", category);
  }

  const url = serverApiUrl(`/products?${params.toString()}`);
  const response = await fetch(url, STOREFRONT_FETCH_OPTIONS);

  if (!response.ok) {
    console.error(`[products] GET ${url} respondeu ${response.status}`);
    throw new Error(`Falha ao buscar produtos (${response.status})`);
  }

  const products = (await response.json()) as Material[];
  return products.map(normalizeMaterial);
});

export const getProductById = cache(async (id: string): Promise<Material | null> => {
  const url = serverApiUrl(`/products/${encodeURIComponent(id)}`);
  const response = await fetch(url, STOREFRONT_FETCH_OPTIONS);

  if (!response.ok) {
    if (response.status !== 404) {
      console.error(`[products] GET ${url} respondeu ${response.status}`);
    }
    return null;
  }

  const product = (await response.json()) as Material;
  return normalizeMaterial(product);
});
