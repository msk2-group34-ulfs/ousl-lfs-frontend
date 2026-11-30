import { apiClient } from "./apiClient";
import type { ApiResponse } from "@/types/api";
import type {
  CustodyStatus,
  FoundItemPayload,
  ItemRecord,
  ItemSearchFilters,
  LostItemPayload,
  MatchConfidence,
  MatchSuggestion,
} from "@/types/item";

// Lost & found reporting, search, and matching endpoints (FR5-FR12)
export const itemService = {
  reportLost: async (payload: LostItemPayload) => {
    const { data } = await apiClient.post<ApiResponse<ItemRecord>>(
      "/items/lost",
      payload
    );
    return data;
  },

  updateLostItem: async (id: string, payload: Partial<LostItemPayload>) => {
    const { data } = await apiClient.patch<ApiResponse<ItemRecord>>(
      `/items/lost/${id}`,
      payload
    );
    return data;
  },

  getMyLostItems: async () => {
    const { data } = await apiClient.get<ApiResponse<ItemRecord[]>>(
      "/items/lost/me"
    );
    return data;
  },

  reportFound: async (payload: FoundItemPayload) => {
    const { data } = await apiClient.post<ApiResponse<ItemRecord>>(
      "/items/found",
      payload
    );
    return data;
  },

  updateFoundCustody: async (
    id: string,
    payload: { custodyStatus: CustodyStatus; holdingLocationDetails: string; availabilityWindows?: string }
  ) => {
    const { data } = await apiClient.patch<ApiResponse<ItemRecord>>(
      `/items/found/${id}/custody`,
      payload
    );
    return data;
  },

  searchItems: async (filters: ItemSearchFilters) => {
    const { data } = await apiClient.get<ApiResponse<ItemRecord[]>>("/items", {
      params: filters,
    });
    return data;
  },

  getItemById: async (id: string) => {
    const { data } = await apiClient.get<ApiResponse<ItemRecord>>(`/items/${id}`);
    return data;
  },

  getMatchSuggestions: async () => {
    const { data } = await apiClient.get<ApiResponse<MatchSuggestion[]>>(
      "/matches"
    );
    return data;
  },

  rateMatch: async (
    matchId: string,
    payload: { confidence?: MatchConfidence; dismissed?: boolean }
  ) => {
    const { data } = await apiClient.patch<ApiResponse<null>>(
      `/matches/${matchId}/feedback`,
      payload
    );
    return data;
  },
};