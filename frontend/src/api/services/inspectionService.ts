// src/api/services/inspectionService.ts
import api from "../api";

// ==========================================
// Types & Interfaces
// ==========================================

export type InspectionType = "sample" | "pre-shipment" | "factory-visit";
export type InspectionStatus =
  | "pending"
  | "scheduled"
  | "completed"
  | "cancelled";

// --- Supplier Interface (Subset for population) ---
export interface Supplier {
  _id: string;
  name: string;
  locationCity: string;
  locationProvince: string;
  contactPerson?: string;
  verified: boolean;
}

// --- Inspection Interface ---
export interface Inspection {
  _id: string;
  user: string | any; // User ID or Populated User Object
  supplier: string | Supplier; // Supplier ID or Populated Supplier Object
  productType: string;
  inspectionType: InspectionType;
  inspectionDate: string; // ISO Date String
  photoVideoRequired: boolean;
  status: InspectionStatus;
  reportUrl?: string; // Admin populated
  remarks?: string; // Admin populated
  createdAt: string;
  updatedAt: string;
}

// --- Payloads ---

export interface CreateInspectionData {
  supplier: string; // The Supplier's _id
  productType: string;
  inspectionType: InspectionType;
  inspectionDate: string; // ISO String or Date object
  photoVideoRequired?: boolean;
}

export interface UpdateInspectionData extends Partial<CreateInspectionData> {
  status?: InspectionStatus;
  reportUrl?: string;
  remarks?: string;
}

// --- Response Wrapper ---
export interface InspectionResponse<T> {
  success: boolean;
  count?: number;
  data: T;
  pagination?: any;
  msg?: string;
}

// ==========================================
// Service
// ==========================================

export const inspectionService = {
  /**
   * Create a new Inspection Request
   * Access: Private (Buyers)
   */
  createInspection: async (data: CreateInspectionData) => {
    const response = await api.post<InspectionResponse<Inspection>>(
      "/inspections",
      data
    );
    return response.data;
  },

  /**
   * Get All Inspections
   * Access: Admin / Super Admin Only
   */
  getAllInspections: async (queryParams: string = "") => {
    const response = await api.get<InspectionResponse<Inspection[]>>(
      `/inspections${queryParams}`
    );
    return response.data;
  },

  /**
   * Get Single Inspection by ID
   * Access: Owner (Buyer) or Admin
   */
  getInspectionById: async (id: string) => {
    const response = await api.get<InspectionResponse<Inspection>>(
      `/inspections/${id}`
    );
    return response.data;
  },

  /**
   * Update Inspection
   * Access: Admin Only (Status, Report, Remarks)
   */
  updateInspection: async (id: string, data: UpdateInspectionData) => {
    const response = await api.put<InspectionResponse<Inspection>>(
      `/inspections/${id}`,
      data
    );
    return response.data;
  },

  /**
   * Delete Inspection
   * Access: Owner (Buyer) or Admin
   */
  deleteInspection: async (id: string) => {
    const response = await api.delete<InspectionResponse<{}>>(
      `/inspections/${id}`
    );
    return response.data;
  },
};
