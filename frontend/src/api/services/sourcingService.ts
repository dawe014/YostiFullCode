import api from "../api";

// ==========================================
// Types & Interfaces
// ==========================================

export type SourcingStatus = "open" | "quoted" | "completed" | "cancelled";

export type QuoteStatus = "pending" | "accepted" | "rejected";

export interface Quote {
  _id: string;
  request: string;
  quotedBy: string | any; // Admin user
  price: number;
  moq?: number;
  leadTime?: string;
  notes?: string;
  status: QuoteStatus;
  customerNote?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SourcingRequest {
  _id: string;
  user: string;
  productName: string;
  description: string;
  quantity: number;
  targetPrice?: number;
  supplierRegion?: string;
  sampleRequired?: boolean;
  deadline?: string;
  status: SourcingStatus;
  createdAt: string;
  updatedAt: string;

  // 🔥 SINGLE QUOTE (virtual)
  quote?: Quote;
}

// ------------------------------------------
// Request Payloads
// ------------------------------------------

export interface CreateSourcingData {
  productName: string;
  description: string;
  quantity: number;
  targetPrice?: number;
  supplierRegion?: string;
  sampleRequired?: boolean;
  deadline?: string;
}

export interface UpdateSourcingData extends Partial<CreateSourcingData> {
  status?: SourcingStatus;
}

export interface CreateOrUpdateQuoteData {
  price: number;
  moq?: number;
  leadTime?: string;
  notes?: string;
}

// ------------------------------------------
// Response Wrapper
// ------------------------------------------

export interface ApiResponse<T> {
  success: boolean;
  count?: number;
  data: T;
  pagination?: any;
  msg?: string;
}

// ==========================================
// Service
// ==========================================

export const sourcingService = {
  // ------------------------------------------------
  // BUYER / GENERAL
  // ------------------------------------------------

  createRequest: async (data: CreateSourcingData) => {
    const res = await api.post<ApiResponse<SourcingRequest>>("/sourcing", data);
    return res.data;
  },

  getAllRequests: async (queryParams = "") => {
    const res = await api.get<ApiResponse<SourcingRequest[]>>(
      `/sourcing${queryParams}`
    );
    return res.data;
  },

  getMyRequests: async () => {
    const res = await api.get<ApiResponse<SourcingRequest[]>>(
      "/sourcing/myrequests"
    );
    return res.data;
  },

  getRequestById: async (id: string) => {
    const res = await api.get<ApiResponse<SourcingRequest>>(`/sourcing/${id}`);
    return res.data;
  },

  updateRequest: async (id: string, data: UpdateSourcingData) => {
    const res = await api.put<ApiResponse<SourcingRequest>>(
      `/sourcing/${id}`,
      data
    );
    return res.data;
  },

  deleteRequest: async (id: string) => {
    const res = await api.delete<ApiResponse<{}>>(`/sourcing/${id}`);
    return res.data;
  },

  // ------------------------------------------------
  // ADMIN: CREATE / UPDATE QUOTE (ONE PER REQUEST)
  // ------------------------------------------------

  /**
   * Admin creates OR updates the quote for a request
   */
  createOrUpdateQuote: async (
    requestId: string,
    data: CreateOrUpdateQuoteData
  ) => {
    const res = await api.post<ApiResponse<Quote>>(
      `/sourcing/${requestId}/quote`,
      data
    );
    return res.data;
  },

  // ------------------------------------------------
  // BUYER: ACCEPT / REJECT QUOTE
  // ------------------------------------------------

  /**
   * Buyer accepts or rejects the quote
   */
  changeQuoteStatus: async (
    requestId: string,
    status: QuoteStatus,
    payload?: {
      customerNote?: string;
      rejectionReason?: string;
    }
  ) => {
    const res = await api.patch<ApiResponse<Quote>>(
      `/sourcing/${requestId}/quote/status`,
      { status, ...payload }
    );
    return res.data;
  },
};
