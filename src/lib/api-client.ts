export class ApiClientError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export async function apiFetch<T>(url: string, options?: RequestInit): Promise<T> {
  const isFormData = options?.body instanceof FormData;
  const res = await fetch(url, {
    ...options,
    headers: isFormData ? options?.headers : { "Content-Type": "application/json", ...(options?.headers ?? {}) },
  });

  if (res.status === 204) return undefined as T;

  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const message = body?.error?.message ?? "Something went wrong";
    throw new ApiClientError(message, res.status, body?.error?.details);
  }
  return body.data as T;
}

export function apiGet<T>(url: string) {
  return apiFetch<T>(url);
}

export function apiPost<T>(url: string, body?: unknown) {
  return apiFetch<T>(url, { method: "POST", body: body instanceof FormData ? body : JSON.stringify(body ?? {}) });
}

export function apiPut<T>(url: string, body: unknown) {
  return apiFetch<T>(url, { method: "PUT", body: JSON.stringify(body) });
}

export function apiPatch<T>(url: string, body: unknown) {
  return apiFetch<T>(url, { method: "PATCH", body: JSON.stringify(body) });
}

export function apiDelete<T>(url: string) {
  return apiFetch<T>(url, { method: "DELETE" });
}
