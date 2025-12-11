// src/api/services/supplierService.ts
import api from "../api";

// ==========================================
// Types & Interfaces
// ==========================================

export interface SupplierUser {
  _id: string;
  fullName: string;
  email: string;
}

export interface Supplier {
  _id: string;
  user: string | SupplierUser; // ID or Populated User Object
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  address?: string;
  locationCity: string;
  locationProvince: string;
  verified: boolean;
  createdAt: string;
  updatedAt: string;
}

// Payload for creating a profile
export interface CreateSupplierData {
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  address?: string;
  locationCity: string;
  locationProvince: string;
}

// Payload for updating (all fields optional)
export interface UpdateSupplierData extends Partial<CreateSupplierData> {
  verified?: boolean; // Only admins should technically toggle this, but interface allows it
}

// Generic Response Wrapper
export interface SupplierResponse<T> {
  success: boolean;
  count?: number;
  data: T;
  pagination?: any;
  msg?: string;
}

// ==========================================
// Service
// ==========================================

export const supplierService = {
  /**
   * Create a Supplier Profile
   * Access: Private (User with 'supplier' role)
   */
  createProfile: async (data: CreateSupplierData) => {
    const response = await api.post<SupplierResponse<Supplier>>(
      "/suppliers",
      data
    );
    return response.data;
  },

  /**
   * Get All Suppliers
   * Access: Admin / Super Admin Only
   * Supports query params (e.g. ?locationCity=Shanghai&verified=true)
   */
  getAllSuppliers: async (queryParams: string = "") => {
    const response = await api.get<SupplierResponse<Supplier[]>>(
      `/suppliers${queryParams}`
    );
    return response.data;
  },

  /**
   * Get Single Supplier Profile by ID
   * Access: Private (Profile Owner or Admin)
   */
  getProfileById: async (id: string) => {
    const response = await api.get<SupplierResponse<Supplier>>(
      `/suppliers/${id}`
    );
    return response.data;
  },

  /**
   * Update Supplier Profile
   * Access: Private (Profile Owner or Admin)
   */
  updateProfile: async (id: string, data: UpdateSupplierData) => {
    const response = await api.put<SupplierResponse<Supplier>>(
      `/suppliers/${id}`,
      data
    );
    return response.data;
  },

  /**
   * Delete Supplier Profile
   * Access: Private (Profile Owner or Admin)
   */
  deleteProfile: async (id: string) => {
    const response = await api.delete<SupplierResponse<{}>>(`/suppliers/${id}`);
    return response.data;
  },
};
