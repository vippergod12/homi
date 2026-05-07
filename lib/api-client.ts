"use client";

import type {
  Apartment,
  ContactStatus,
  ContactSubmission,
  District,
} from "./types";

const TOKEN_KEY = "homi.token";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(
  url: string,
  init: RequestInit & { auth?: boolean } = {}
): Promise<T> {
  const headers = new Headers(init.headers || {});
  if (!headers.has("Content-Type") && init.body && typeof init.body === "string") {
    headers.set("Content-Type", "application/json");
  }
  if (init.auth !== false) {
    const t = getToken();
    if (t) headers.set("Authorization", `Bearer ${t}`);
  }
  const res = await fetch(url, { ...init, headers, cache: "no-store" });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json?.ok === false) {
    const msg = json?.error?.message || `HTTP ${res.status}`;
    throw new Error(msg);
  }
  return (json?.data ?? json) as T;
}

// ============== AUTH ==============

export async function apiLogin(username: string, password: string) {
  return request<{ token: string; user: { id: number; username: string } }>(
    "/api/auth/login",
    {
      method: "POST",
      body: JSON.stringify({ username, password }),
      auth: false,
    }
  );
}

export async function apiMe() {
  return request<{ id: number; username: string }>("/api/auth/me");
}

// ============== DISTRICTS ==============

export async function apiGetDistricts() {
  return request<District[]>("/api/districts", { auth: false });
}

export async function apiCreateDistrict(data: Partial<District>) {
  return request<District>("/api/districts", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function apiUpdateDistrict(id: number, data: Partial<District>) {
  return request<District>(`/api/districts/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function apiDeleteDistrict(id: number) {
  return request<{ id: number }>(`/api/districts/${id}`, {
    method: "DELETE",
  });
}

// ============== APARTMENTS ==============

export async function apiGetApartments(params: Record<string, string | number | undefined> = {}) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === "" || v === null) continue;
    qs.append(k, String(v));
  }
  const url = `/api/apartments${qs.toString() ? "?" + qs.toString() : ""}`;
  return request<Apartment[]>(url, { auth: false });
}

export async function apiGetApartment(slugOrId: string | number) {
  return request<Apartment>(`/api/apartments/${slugOrId}`, { auth: false });
}

export async function apiCreateApartment(data: Partial<Apartment>) {
  return request<Apartment>("/api/apartments", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function apiUpdateApartment(id: number, data: Partial<Apartment>) {
  return request<Apartment>(`/api/apartments/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function apiDeleteApartment(id: number) {
  return request<{ id: number }>(`/api/apartments/${id}`, {
    method: "DELETE",
  });
}

// ============== FEATURED ==============

export async function apiListFeatured() {
  return request<Apartment[]>("/api/featured");
}

/**
 * Lưu danh sách căn featured + thứ tự hiển thị.
 * Body: { ids: số nguyên[] } theo thứ tự muốn hiển thị (top-down).
 */
export async function apiSaveFeatured(ids: number[]) {
  return request<{ items: Apartment[]; count: number }>("/api/featured", {
    method: "PATCH",
    body: JSON.stringify({ ids }),
  });
}

// ============== CONTACT ==============

export interface ContactSubmitInput {
  name: string;
  phone: string;
  email?: string;
  budget?: string;
  type?: string;
  district?: string;
  note?: string;
  source?: string;
}

export async function apiSubmitContact(data: ContactSubmitInput) {
  return request<ContactSubmission>("/api/contact", {
    method: "POST",
    body: JSON.stringify(data),
    auth: false,
  });
}

export interface ContactSummary {
  new: number;
  read: number;
  replied: number;
  archived: number;
  total: number;
}

export async function apiListContacts(
  params: { status?: ContactStatus | ""; q?: string; limit?: number } = {}
) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === "" || v === null) continue;
    qs.append(k, String(v));
  }
  const url = `/api/contact${qs.toString() ? "?" + qs.toString() : ""}`;
  return request<{ items: ContactSubmission[]; summary: ContactSummary }>(url);
}

export async function apiGetContact(id: number) {
  return request<ContactSubmission>(`/api/contact/${id}`);
}

export async function apiUpdateContactStatus(id: number, status: ContactStatus) {
  return request<ContactSubmission>(`/api/contact/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export async function apiDeleteContact(id: number) {
  return request<{ id: number }>(`/api/contact/${id}`, { method: "DELETE" });
}
