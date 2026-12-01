import type { Material } from "@/types/material";
import { apiUrl, privateApiUrl } from "./client";
import { HTTP_ONLY_SESSION } from "@/lib/auth/cookies";
import { decimalToNumber } from "@/lib/format/currency";

function normalizeMaterial(product: Material): Material {
  return { ...product, price: decimalToNumber(product.price) };
}

// ─── Autenticado (painel admin) ───────────────────────────────────────────────

export async function adminGetProducts(token: string): Promise<Material[]> {
  const response = await fetch(token === HTTP_ONLY_SESSION ? privateApiUrl("/products") : apiUrl("/products"), {
    ...(token === HTTP_ONLY_SESSION ? {} : { headers: { Authorization: `Bearer ${token}` } }),
    cache: "no-store",
  });

  if (!response.ok) throw new Error("Falha ao buscar produtos");
  const products = (await response.json()) as Material[];
  return products.map(normalizeMaterial);
}

export async function adminGetProductById(id: string, token: string): Promise<Material> {
  const path = `/products/${encodeURIComponent(id)}`;
  const response = await fetch(token === HTTP_ONLY_SESSION ? privateApiUrl(path) : apiUrl(path), {
    ...(token === HTTP_ONLY_SESSION ? {} : { headers: { Authorization: `Bearer ${token}` } }),
    cache: "no-store",
  });

  if (!response.ok) throw new Error("Produto não encontrado");
  const product = (await response.json()) as Material;
  return normalizeMaterial(product);
}

export async function adminCreateProduct(data: FormData, token: string): Promise<Material> {
  const response = await fetch(token === HTTP_ONLY_SESSION ? privateApiUrl("/products") : apiUrl("/products"), {
    method: "POST",
    ...(token === HTTP_ONLY_SESSION ? {} : { headers: { Authorization: `Bearer ${token}` } }),
    body: data,
  });

  if (!response.ok) throw new Error("Falha ao criar produto");
  const product = (await response.json()) as Material;
  return normalizeMaterial(product);
}

export async function adminUpdateProduct(id: string, data: FormData, token: string): Promise<Material> {
  const path = `/products/${encodeURIComponent(id)}`;
  const response = await fetch(token === HTTP_ONLY_SESSION ? privateApiUrl(path) : apiUrl(path), {
    method: "PUT",
    ...(token === HTTP_ONLY_SESSION ? {} : { headers: { Authorization: `Bearer ${token}` } }),
    body: data,
  });

  if (!response.ok) throw new Error("Falha ao atualizar produto");
  const product = (await response.json()) as Material;
  return normalizeMaterial(product);
}

export async function adminToggleProduct(id: string, token: string): Promise<Material> {
  const path = `/products/${encodeURIComponent(id)}/toggle`;
  const response = await fetch(token === HTTP_ONLY_SESSION ? privateApiUrl(path) : apiUrl(path), {
    method: "PATCH",
    ...(token === HTTP_ONLY_SESSION ? {} : { headers: { Authorization: `Bearer ${token}` } }),
  });

  if (!response.ok) throw new Error("Falha ao alterar status do produto");
  const product = (await response.json()) as Material;
  return normalizeMaterial(product);
}

export async function adminDeleteProduct(id: string, token: string): Promise<void> {
  const path = `/products/${encodeURIComponent(id)}`;
  const response = await fetch(token === HTTP_ONLY_SESSION ? privateApiUrl(path) : apiUrl(path), {
    method: "DELETE",
    ...(token === HTTP_ONLY_SESSION ? {} : { headers: { Authorization: `Bearer ${token}` } }),
  });

  if (!response.ok) {
    // The backend currently uses ON DELETE RESTRICT for purchases. Its SQL
    // error is returned as a generic 500, so explain this known constraint.
    if (response.status >= 500) {
      throw new Error(
        "O backend não conseguiu excluir o produto. Se ele já teve vendas, as compras vinculadas impedem a exclusão; desative-o na vitrine.",
      );
    }

    let message = "Falha ao excluir produto.";
    try {
      const body = (await response.json()) as { message?: unknown };
      if (typeof body.message === "string") message = body.message;
    } catch {
      // Keep the safe fallback when the API doesn't return JSON.
    }
    throw new Error(message);
  }
}
