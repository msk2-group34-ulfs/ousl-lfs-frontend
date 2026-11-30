import { apiClient } from "./apiClient";
import type { ApiResponse } from "@/types/api";
import type { ClaimRecord, ClaimStatus } from "@/types/claim";
import type { ItemRecord, ItemStatus } from "@/types/item";
import type { BulkCommunicationPayload } from "@/types/notification";

// Administrative inventory, claim review, bulk comms, and reports (FR16-FR19)
export const adminService = {
  getAllInventory: async (params?: { status?: ItemStatus; location?: string; category?: string }) => {
    const { data } = await apiClient.get<ApiResponse<ItemRecord[]>>(
      "/admin/inventory",
      { params }
    );
    return data;
  },

  updateItemStatus: async (id: string, status: ItemStatus, adminNote?: string) => {
    const { data } = await apiClient.patch<ApiResponse<ItemRecord>>(
      `/admin/inventory/${id}/status`,
      { status, adminNote }
    );
    return data;
  },

  getPendingClaims: async () => {
    const { data } = await apiClient.get<ApiResponse<ClaimRecord[]>>(
      "/admin/claims"
    );
    return data;
  },

  reviewClaim: async (
    claimId: string,
    decision: Extract<ClaimStatus, "APPROVED" | "INFO_REQUESTED" | "DENIED">,
    adminNote: string
  ) => {
    const { data } = await apiClient.patch<ApiResponse<ClaimRecord>>(
      `/admin/claims/${claimId}/review`,
      { decision, adminNote }
    );
    return data;
  },

  sendBulkCommunication: async (payload: BulkCommunicationPayload) => {
    const { data } = await apiClient.post<ApiResponse<{ queuedCount: number }>>(
      "/admin/communications",
      payload
    );
    return data;
  },

  exportReport: async (params: {
    period: "DAILY" | "WEEKLY" | "MONTHLY";
    format: "CSV" | "PDF";
    dateFrom: string;
    dateTo: string;
  }) => {
    const { data } = await apiClient.get<Blob>("/admin/reports/export", {
      params,
      responseType: "blob",
    });
    return data;
  },
};