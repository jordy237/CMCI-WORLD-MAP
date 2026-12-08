import type {
  ApiError,
  ChurchDetailResponse,
  ChurchListResponse,
  NearbyResponse,
} from "@shared/types";

export class ApiRequestError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal, headers: { Accept: "application/json" } });
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as ApiError | null;
    throw new ApiRequestError(res.status, body?.error.code ?? "HTTP_ERROR", body?.error.message ?? res.statusText);
  }
  return res.json() as Promise<T>;
}

export const api = {
  listChurches: (signal?: AbortSignal) => getJson<ChurchListResponse>("/api/churches", signal),
  getChurch: (slug: string, signal?: AbortSignal) =>
    getJson<ChurchDetailResponse>(`/api/churches/${encodeURIComponent(slug)}`, signal),
  nearby: (lat: number, lng: number, limit = 10, signal?: AbortSignal) =>
    getJson<NearbyResponse>(`/api/churches/nearby?lat=${lat}&lng=${lng}&limit=${limit}`, signal),
};
