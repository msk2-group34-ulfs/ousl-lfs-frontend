import { apiClient } from "./apiClient";
import type { ApiResponse } from "@/types/api";
import type {
  ClaimPayload,
  ClaimRecord,
  PickupSchedulePayload,
} from "@/types/claim";
import type { NotificationPreferences } from "@/types/notification";

// Claims, pickup scheduling, and notification preferences (FR13-FR15, FR20-FR22)
export const claimService = {
  submitClaim: async (payload: ClaimPayload) => {
    const { data } = await apiClient.post<ApiResponse<ClaimRecord>>(
      "/claims",
      payload
    );
    return data;
  },

  getMyClaims: async () => {
    const { data } = await apiClient.get<ApiResponse<ClaimRecord[]>>(
      "/claims/me"
    );
    return data;
  },

  schedulePickup: async (payload: PickupSchedulePayload) => {
    const { data } = await apiClient.post<ApiResponse<ClaimRecord>>(
      `/claims/${payload.claimId}/pickup`,
      payload
    );
    return data;
  },

  getNotificationPreferences: async () => {
    const { data } = await apiClient.get<ApiResponse<NotificationPreferences>>(
      "/notifications/preferences"
    );
    return data;
  },

  updateNotificationPreferences: async (payload: NotificationPreferences) => {
    const { data } = await apiClient.put<ApiResponse<NotificationPreferences>>(
      "/notifications/preferences",
      payload
    );
    return data;
  },
};