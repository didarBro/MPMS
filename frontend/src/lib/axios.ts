import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1";

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("access_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
}> = [];

function processQueue(error: unknown, token: string | null = null): void {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token!);
  });
  failedQueue = [];
}

api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    const err = error as {
      config: { _retry?: boolean; headers: Record<string, string> };
      response?: { status: number };
    };

    const requestUrl = (err.config as { url?: string }).url ?? "";
    const isAuthRoute = requestUrl.includes("/auth/");

    if (err.response?.status !== 401 || err.config._retry || isAuthRoute) {
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise<string>((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      }).then((token) => {
        err.config.headers["Authorization"] = `Bearer ${token}`;
        err.config._retry = true;
        return api(err.config);
      });
    }

    err.config._retry = true;
    isRefreshing = true;

    try {
      const { data } = await axios.post(
        `${API_URL}/auth/refresh`,
        {},
        { withCredentials: true }
      );
      const newToken = (data as { data: { accessToken: string } }).data.accessToken;
      if (typeof window !== "undefined") {
        localStorage.setItem("access_token", newToken);
      }
      processQueue(null, newToken);
      err.config.headers["Authorization"] = `Bearer ${newToken}`;
      return api(err.config);
    } catch (refreshErr) {
      processQueue(refreshErr);
      if (typeof window !== "undefined") {
        localStorage.removeItem("access_token");
        window.location.href = "/login";
      }
      return Promise.reject(refreshErr);
    } finally {
      isRefreshing = false;
    }
  }
);

export default api;
