import type {
  AdminApplication,
  AdminEvent,
  AdminOverviewResponse,
  AdminProject,
  AdminSessionResponse,
  ApplicationStatus,
  PaginatedActivityResponse,
  PaginatedApplicationsResponse,
} from "@/components/admin/types";

// CSRF token stays strictly in module memory — never in localStorage or sessionStorage.
let memoryCsrfToken: string | null = null;
let unauthorizedHandler: (() => void) | null = null;

export function setCsrfToken(token: string | null) {
  memoryCsrfToken = token;
}

export function getCsrfToken(): string | null {
  return memoryCsrfToken;
}

export function setUnauthorizedHandler(handler: (() => void) | null) {
  unauthorizedHandler = handler;
}

export class AdminApiError extends Error {
  status: number;
  retryAfterSeconds?: number;

  constructor(message: string, status: number, retryAfterSeconds?: number) {
    super(message);
    this.name = "AdminApiError";
    this.status = status;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  includeCsrf?: boolean;
  suppressUnauthorizedHook?: boolean;
}

async function apiRequest<T>(url: string, options: RequestOptions = {}): Promise<T> {
  const {
    method = "GET",
    body,
    includeCsrf = false,
    suppressUnauthorizedHook = false,
  } = options;

  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (includeCsrf && memoryCsrfToken) {
    headers["X-CSRF-Token"] = memoryCsrfToken;
  }

  const res = await fetch(url, {
    method,
    headers,
    credentials: "include",
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const retryAfterHeader = res.headers.get("Retry-After");
  const retryAfterSeconds = retryAfterHeader ? Number.parseInt(retryAfterHeader, 10) : undefined;

  let payload: unknown = null;
  const contentType = res.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    try {
      payload = await res.json();
    } catch {
      payload = null;
    }
  }

  if (!res.ok) {
    if (res.status === 401 && !suppressUnauthorizedHook) {
      memoryCsrfToken = null;
      unauthorizedHandler?.();
    }
    const serverMessage =
      payload && typeof payload === "object" && "message" in payload && typeof (payload as { message: unknown }).message === "string"
        ? (payload as { message: string }).message
        : `Request failed (${res.status})`;

    throw new AdminApiError(
      serverMessage,
      res.status,
      Number.isFinite(retryAfterSeconds) ? retryAfterSeconds : undefined
    );
  }

  return payload as T;
}

export const adminApi = {
  getSession: () =>
    apiRequest<AdminSessionResponse>("/api/admin/session", {
      suppressUnauthorizedHook: true,
    }),

  setupPassword: async (password: string, confirmPassword: string) => {
    const data = await apiRequest<AdminSessionResponse>("/api/admin/setup", {
      method: "POST",
      body: { password, confirmPassword },
      suppressUnauthorizedHook: true,
    });
    setCsrfToken(data.session?.csrfToken ?? null);
    return data;
  },

  login: async (password: string) => {
    const data = await apiRequest<AdminSessionResponse>("/api/admin/login", {
      method: "POST",
      body: { password },
      suppressUnauthorizedHook: true,
    });
    setCsrfToken(data.session?.csrfToken ?? null);
    return data;
  },

  logout: async () => {
    try {
      await apiRequest<{ success: boolean }>("/api/admin/logout", {
        method: "POST",
        includeCsrf: true,
        suppressUnauthorizedHook: true,
      });
    } finally {
      setCsrfToken(null);
    }
  },

  changePassword: async (currentPassword: string, newPassword: string, confirmPassword: string) => {
    const data = await apiRequest<{ success: boolean; session: AdminSessionResponse["session"] }>(
      "/api/admin/password",
      {
        method: "POST",
        body: { currentPassword, newPassword, confirmPassword },
        includeCsrf: true,
        suppressUnauthorizedHook: true,
      }
    );
    setCsrfToken(data.session?.csrfToken ?? null);
    return data;
  },

  getOverview: () => apiRequest<AdminOverviewResponse>("/api/admin/overview"),

  getActivity: (params: { page: number; pageSize: number; entityType?: string; search?: string }) => {
    const qs = new URLSearchParams({
      page: String(params.page),
      pageSize: String(params.pageSize),
    });
    if (params.entityType && params.entityType !== "all") qs.set("entityType", params.entityType);
    if (params.search?.trim()) qs.set("search", params.search.trim());
    return apiRequest<PaginatedActivityResponse>(`/api/admin/activity?${qs.toString()}`);
  },

  listEvents: () => apiRequest<AdminEvent[]>("/api/events"),

  createEvent: (event: Omit<AdminEvent, "id">) =>
    apiRequest<AdminEvent>("/api/events", {
      method: "POST",
      body: event,
      includeCsrf: true,
    }),

  updateEvent: (id: number, event: Omit<AdminEvent, "id">) =>
    apiRequest<AdminEvent>(`/api/events/${id}`, {
      method: "PUT",
      body: event,
      includeCsrf: true,
    }),

  deleteEvent: (id: number) =>
    apiRequest<{ message: string }>(`/api/events/${id}`, {
      method: "DELETE",
      includeCsrf: true,
    }),

  listProjects: () => apiRequest<AdminProject[]>("/api/projects"),

  createProject: (project: Omit<AdminProject, "id">) =>
    apiRequest<AdminProject>("/api/projects", {
      method: "POST",
      body: project,
      includeCsrf: true,
    }),

  updateProject: (id: number, project: Omit<AdminProject, "id">) =>
    apiRequest<AdminProject>(`/api/projects/${id}`, {
      method: "PUT",
      body: project,
      includeCsrf: true,
    }),

  deleteProject: (id: number) =>
    apiRequest<{ message: string }>(`/api/projects/${id}`, {
      method: "DELETE",
      includeCsrf: true,
    }),

  listApplications: (params: { page: number; pageSize: number; status?: string; search?: string }) => {
    const qs = new URLSearchParams({
      paginated: "true",
      page: String(params.page),
      pageSize: String(params.pageSize),
    });
    if (params.status && params.status !== "all") qs.set("status", params.status);
    if (params.search?.trim()) qs.set("search", params.search.trim());
    return apiRequest<PaginatedApplicationsResponse>(`/api/applications?${qs.toString()}`);
  },

  updateApplicationStatus: (id: number, status: ApplicationStatus) =>
    apiRequest<AdminApplication>(`/api/applications/${id}`, {
      method: "PUT",
      body: { status },
      includeCsrf: true,
    }),

  deleteApplication: (id: number) =>
    apiRequest<{ message: string }>(`/api/applications/${id}`, {
      method: "DELETE",
      includeCsrf: true,
    }),
};
