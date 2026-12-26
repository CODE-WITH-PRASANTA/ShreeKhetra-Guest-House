export const API_BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

export const R2_PUBLIC_URL = (
  import.meta.env.VITE_R2_PUBLIC_URL || ""
).replace(/\/+$/, "");

export const resolveMediaUrl = (url) => {
  if (!url || typeof url !== "string") return "";
  const trimmed = url.trim();
  if (!trimmed) return "";

  if (trimmed.startsWith("blob:") || trimmed.startsWith("data:")) {
    return trimmed;
  }

  const base = R2_PUBLIC_URL || API_BASE;

  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/uploads\//i.test(trimmed)) {
    const idx = trimmed.indexOf("/uploads/");
    return `${base}${trimmed.slice(idx)}`;
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  if (trimmed.startsWith("/uploads/")) {
    return `${base}${trimmed}`;
  }

  if (trimmed.startsWith("uploads/")) {
    return `${base}/${trimmed}`;
  }

  return `${base}${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
};
