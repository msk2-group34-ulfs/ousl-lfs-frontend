import { apiClient } from "./apiClient";
import type { ApiResponse } from "@/types/api";
import type { AuthSession, LoginPayload, RegisterPayload } from "@/types/auth";

// Authentication endpoints (FR1-FR4); update paths once backend routes are finalized
export const authService = {
  register: async (payload: RegisterPayload) => {
    const { data } = await apiClient.post<ApiResponse<{ userId: string }>>(
      "/auth/register",
      payload
    );
    return data;
  },

  login: async (payload: LoginPayload) => {
    const { data } = await apiClient.post<ApiResponse<AuthSession>>(
      "/auth/login",
      payload
    );
    return data;
  },

  requestPasswordReset: async (email: string) => {
    const { data } = await apiClient.post<ApiResponse<null>>(
      "/auth/forgot-password",
      { email }
    );
    return data;
  },

  resetPassword: async (token: string, newPassword: string) => {
    const { data } = await apiClient.post<ApiResponse<null>>(
      "/auth/reset-password",
      { token, newPassword }
    );
    return data;
  },

  logout: async () => {
    const { data } = await apiClient.post<ApiResponse<null>>("/auth/logout");
    return data;
  },
};