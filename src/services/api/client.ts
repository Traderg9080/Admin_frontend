import axios, { AxiosError } from "axios";

const configuredBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9291/api";
const ADMIN_TOKEN_KEY = "twai_admin_access_token";

export const api = axios.create({
  baseURL: configuredBaseUrl.replace(/\/+$/, ""),
  timeout: 30_000,
  withCredentials: true,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json"
  }
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = window.sessionStorage.getItem(ADMIN_TOKEN_KEY);
    if (token) {
      config.headers.set("Authorization", `Bearer ${token}`);
      console.info("[TWAI admin auth] Bearer token attached", {
        method: config.method?.toUpperCase(),
        url: config.url,
        tokenPresent: true
      });
    } else {
      console.info("[TWAI admin auth] No saved admin token", {
        method: config.method?.toUpperCase(),
        url: config.url
      });
    }
  }

  if (typeof FormData !== "undefined" && config.data instanceof FormData) {
    config.headers.delete("Content-Type");
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string }>) => {
    const status = error.response?.status;
    const serverMessage = error.response?.data?.message;

    console.error("[TWAI admin API] Request failed", {
      status: status ?? 0,
      method: error.config?.method?.toUpperCase(),
      url: error.config?.url,
      message: serverMessage || error.message
    });

    const userMessage =
      serverMessage ||
      (status === 401
        ? "Your admin session has expired. Please sign in again."
        : status === 403
          ? "You do not have permission to perform this action."
          : status === 404
            ? "The requested resource was not found."
            : status === 429
              ? "Too many requests. Please try again shortly."
              : status && status >= 500
                ? "The server is unavailable. Please try again later."
                : error.code === "ECONNABORTED"
                  ? "The request timed out."
                  : !error.response
                    ? "Unable to connect to the API. Check that the backend is running."
                    : "The request failed. Please try again.");

    return Promise.reject(
      Object.assign(error, {
        userMessage,
        statusCode: status
      })
    );
  }
);
