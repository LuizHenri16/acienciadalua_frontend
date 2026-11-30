import { API_URL, SERVER_API_URL } from "@/lib/config/env";

export function apiUrl(path: string): string {
  const base = (typeof window === "undefined" ? SERVER_API_URL : API_URL).replace(/\/$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalizedPath}`;
}

export function privateApiUrl(path: string): string {
  return `/api/private${path.startsWith("/") ? path : `/${path}`}`;
}

export function uploadUrl(file?: string | null): string | null {
  if (!file) return null;
  if (/^https?:\/\//i.test(file)) return file;
  const base = API_URL.replace(/\/$/, "");
  const cleanFile = file.replace(/^\/+/, "");
  return `${base}/uploads/${cleanFile}`;
}
