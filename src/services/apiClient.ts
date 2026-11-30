import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import type { ApiError } from "@/types/api";

// Central HTTP client; update NEXT_PUBLIC_API_BASE_URL when backend is ready
export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080/api/v1",
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  // Attach bearer token when available in browser storage
  if (typeof window !== "undefined") {
    const token = window.localStorage.getItem("auth_token");
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string; errors?: Record<string, string> }>) => {
    const normalizedError: ApiError = {
      statusCode: error.response?.status ?? 500,
      message:
        error.response?.data?.message ||
        error.message ||
        "Unexpected network error occurred.",
      fieldErrors: error.response?.data?.errors,
    };
    return Promise.reject(normalizedError);
  }
);