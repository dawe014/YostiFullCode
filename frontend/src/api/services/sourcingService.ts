// src/api/services/sourcingService.ts
import api from "../api";

// ==========================================
// Types & Interfaces
// ==========================================

export type SourcingStatus = "open" | "quoted" | "completed" | "cancelled";

export interface SourcingRequest {
  _id: string;
  user: string; // User ID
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
  quotes?: Quote[]; // Populated virtual
}

// Data required to create a new request
export interface CreateSourcingData {
  productName: string;
  description: string;
  quantity: number;
  targetPrice?: number;
  supplierRegion?: string;
  sampleRequired?: boolean;
  deadline?: string; // ISO Date string
}

// Data allowed for updates
export interface UpdateSourcingData extends Partial<CreateSourcingData> {
  status?: SourcingStatus;
}

// ------------------------------------------
// Quote Types (Inferred from context)
// ------------------------------------------

export type QuoteStatus = "pending" | "accepted" | "rejected";

export interface Quote {
  _id: string;
  request: string; // Sourcing Request ID
  supplier: string | any; // Supplier ID or populated object
  price: number;
  deliveryDate?: string;
  additionalInfo?: string;
  status: QuoteStatus;
  createdAt: string;
}

export interface CreateQuoteData {
  price: number;
  deliveryDate?: string;
  additionalInfo?: string;
}

export interface UpdateQuoteData extends Partial<CreateQuoteData> {}

// ------------------------------------------
// Response Wrappers
// ------------------------------------------

export interface SourcingResponse<T> {
  success: boolean;
  count?: number;
  data: T;
  pagination?: any; // If advancedResults adds pagination
  msg?: string;
}

// ==========================================
// Service
// ==========================================

export const sourcingService = {
  // ----------------------------------------------------------------
  // BUYER / GENERAL ROUTES
  // ----------------------------------------------------------------

  /**
   * Create a new sourcing request
   * Access: Private (Individual/Business)
   */
  createRequest: async (data: CreateSourcingData) => {
    const response = await api.post<SourcingResponse<SourcingRequest>>(
      "/sourcing",
      data
    );
    return response.data;
  },

  /**
   * Get all sourcing requests (Admin only)
   * Supports query params (e.g., "?status=open&sort=-createdAt")
   */
  getAllRequests: async (queryParams: string = "") => {
    const response = await api.get<SourcingResponse<SourcingRequest[]>>(
      `/sourcing${queryParams}`
    );
    return response.data;
  },

  /**
   * Get requests for the logged-in user
   * Access: Private
   */
  getMyRequests: async () => {
    const response = await api.get<SourcingResponse<SourcingRequest[]>>(
      "/sourcing/myrequests"
    );
    console.log("Fetched my requests:", response.data);
    return response.data;
  },

  /**
   * Get a single request by ID (includes populated quotes)
   */
  getRequestById: async (id: string) => {
    const response = await api.get<SourcingResponse<SourcingRequest>>(
      `/sourcing/${id}`
    );
    return response.data;
  },

  /**
   * Update a sourcing request
   */
  updateRequest: async (id: string, data: UpdateSourcingData) => {
    const response = await api.put<SourcingResponse<SourcingRequest>>(
      `/sourcing/${id}`,
      data
    );
    return response.data;
  },

  /**
   * Delete a sourcing request
   */
  deleteRequest: async (id: string) => {
    const response = await api.delete<SourcingResponse<{}>>(`/sourcing/${id}`);
    return response.data;
  },

  // ----------------------------------------------------------------
  // SUPPLIER QUOTE ROUTES
  // ----------------------------------------------------------------

  /**
   * Add a quote to a specific request
   * Access: Supplier only
   */
  addQuote: async (requestId: string, data: CreateQuoteData) => {
    const response = await api.post<SourcingResponse<Quote>>(
      `/sourcing/${requestId}/quotes`,
      data
    );
    return response.data;
  },

  /**
   * Get all quotes for a specific request
   */
  getQuotesForRequest: async (requestId: string) => {
    const response = await api.get<SourcingResponse<Quote[]>>(
      `/sourcing/${requestId}/quotes`
    );
    return response.data;
  },

  /**
   * Get a single quote
   */
  getQuoteById: async (requestId: string, quoteId: string) => {
    const response = await api.get<SourcingResponse<Quote>>(
      `/sourcing/${requestId}/quotes/${quoteId}`
    );
    return response.data;
  },

  /**
   * Update a quote
   * Access: Supplier only
   */
  updateQuote: async (
    requestId: string,
    quoteId: string,
    data: UpdateQuoteData
  ) => {
    const response = await api.put<SourcingResponse<Quote>>(
      `/sourcing/${requestId}/quotes/${quoteId}`,
      data
    );
    return response.data;
  },

  /**
   * Delete a quote
   * Access: Supplier only
   */
  deleteQuote: async (requestId: string, quoteId: string) => {
    const response = await api.delete<SourcingResponse<{}>>(
      `/sourcing/${requestId}/quotes/${quoteId}`
    );
    return response.data;
  },

  // ----------------------------------------------------------------
  // STATUS CHANGE (Unified)
  // ----------------------------------------------------------------

  /**
   * Change quote status (e.g., accept/reject)
   * Access: Customer (Buyer)
   */
  changeQuoteStatus: async (
    requestId: string,
    quoteId: string,
    status: QuoteStatus
  ) => {
    const response = await api.patch<SourcingResponse<Quote>>(
      `/sourcing/${requestId}/quotes/${quoteId}/status`,
      { status }
    );
    return response.data;
  },

  // ----------------------------------------------------------------
  // ADMIN ROUTES
  // ----------------------------------------------------------------

  /**
   * Get all quotes in the system
   * Access: Admin/SuperAdmin
   */
  getAllQuotesAdmin: async () => {
    const response = await api.get<SourcingResponse<Quote[]>>(
      "/sourcing/quotes/all"
    );
    return response.data;
  },
};
