// Admin-only fetch helpers + shared types. Never import storefront code
// from here except the client-safe catalog types.
export type BannerItem = { id: string; image: string; sort_order: number };

export type OverviewData = {
  counts: {
    products: number;
    categories: number;
    banners: number;
    orders: number;
    pendingOrders: number;
  };
  revenue: number;
  recentOrders: {
    id: string;
    customer_name: string;
    phone: string;
    total: number;
    status: string;
    created_at: string;
  }[];
};

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
  get isForbidden() {
    return this.status === 403;
  }
}

/** JSON fetch against an /api/admin route. Throws ApiError with the API's message. */
export async function apiJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  let body: Record<string, unknown> = {};
  try {
    body = (await res.json()) as Record<string, unknown>;
  } catch {
    /* non-JSON error body */
  }
  if (!res.ok) {
    const message =
      (typeof body.message === "string" && body.message) ||
      (typeof body.error === "string" && body.error) ||
      `Request failed (${res.status}).`;
    throw new ApiError(res.status, message);
  }
  return body as T;
}
