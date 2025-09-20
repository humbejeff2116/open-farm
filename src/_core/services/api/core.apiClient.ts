/* eslint-disable @typescript-eslint/no-explicit-any */
export type ApiConfig = {
    baseUrl?: string;
    getToken: () => Promise<string | null>;
};

export class ApiClient {
    private baseUrl: string;
    private getToken: () => Promise<string | null>;

    constructor(config: ApiConfig) {
        this.baseUrl = config.baseUrl ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
        this.getToken = config.getToken;
    }

    private async request<T>(
        path: string,
        options: RequestInit = {}
    ): Promise<T> {
        const token = await this.getToken();
        const headers: Record<string, string> = {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...(options.headers && typeof options.headers === "object" && !Array.isArray(options.headers)
                ? options.headers as Record<string, string>
                : {}),
        }

        const res = await fetch(`${this.baseUrl}${path}`, { ...options, headers });

        if (!res.ok) {
            let err: any;
            try {
                err = await res.json();
            } catch {
                err = { error: res.statusText };
            }
            throw new Error(err.error || `Request failed: ${res.status}`);
        }

        return (await res.json()) as T;
    }

    get<T>(path: string) {
        return this.request<T>(path, { method: "GET" });
    }

    post<T>(path: string, body: any, options: RequestInit = {}) {
        return this.request<T>(path, { method: "POST", body: JSON.stringify(body), ...options });
    }

    patch<T>(path: string, body: any) {
        return this.request<T>(path, { method: "PATCH", body: JSON.stringify(body) });
    }

    delete<T>(path: string) {
        return this.request<T>(path, { method: "DELETE" });
    }
}

export interface ApiResponse<T> {
    message: string, 
    status: string, 
    error: string,
    data: T
}

// example usage
  // get: (id: string) => 
  //   api.get<ApiResponse<InviteCode>>(`/invite-codes/${id}`),

