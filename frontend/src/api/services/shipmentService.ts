// src/api/services/shipmentService.ts
import api from "../api";

// ==========================================
// Types & Interfaces
// ==========================================

export type ShippingMethod = "sea" | "air" | "express";

export type ShipmentStatus =
  | "booked"
  | "in-transit"
  | "at-port"
  | "customs"
  | "delivered"
  | "cancelled";

export type ShipmentUpdateStatus =
  | "Pickup Scheduled"
  | "Goods Received at Warehouse"
  | "In Transit"
  | "Port Arrival"
  | "Customs Clearance Started"
  | "Customs Cleared"
  | "Out for Delivery"
  | "Delivered";

// The Tracking Event (ShipmentUpdate)
export interface ShipmentUpdate {
  _id: string;
  shipment: string;
  updatedBy: string; // or User object if populated
  location: string;
  status: ShipmentUpdateStatus;
  remarks?: string;
  updateTime: string; // Renamed from createdAt in backend
}

// The Main Shipment Object
export interface Shipment {
  _id: string;
  user: string; // User ID
  sourcingRequest?: string; // Optional Sourcing Request ID
  assignedTo?: string; // Logistics Staff ID
  pickupLocation: string;
  destinationCountry: string;
  destinationCity: string;
  goodsDescription: string;
  weight?: string;
  volume?: string;
  shippingMethod: ShippingMethod;
  trackingNumber?: string;
  status: ShipmentStatus;
  estimatedDeliveryDate?: string;
  createdAt: string;
  updatedAt: string;
  updates?: ShipmentUpdate[]; // Populated Virtual
}

// Payload to Create Shipment
export interface CreateShipmentData {
  sourcingRequest?: string;
  pickupLocation: string;
  destinationCountry: string;
  destinationCity: string;
  goodsDescription: string;
  weight?: string;
  volume?: string;
  shippingMethod: ShippingMethod;
  estimatedDeliveryDate?: string;
}

// Payload to Update Shipment (General Details)
export interface UpdateShipmentData extends Partial<CreateShipmentData> {
  status?: ShipmentStatus;
}

// Payload to Add a Tracking Update
export interface AddUpdateData {
  location: string;
  status: ShipmentUpdateStatus;
  remarks?: string;
}

// Generic Response Wrapper
export interface ShipmentResponse<T> {
  success: boolean;
  count?: number;
  data: T;
  msg?: string;
}

// ==========================================
// Service
// ==========================================

export const shipmentService = {
  // ----------------------------------------------------------------
  // CUSTOMER / GENERAL ROUTES
  // ----------------------------------------------------------------

  /**
   * Create a new shipment booking
   * Access: Customer (Individual/Business)
   */
  createShipment: async (data: CreateShipmentData) => {
    const response = await api.post<ShipmentResponse<Shipment>>(
      "/shipments",
      data
    );
    return response.data;
  },

  /**
   * Get shipments for the logged-in user
   * Access: Customer
   */
  getMyShipments: async () => {
    const response = await api.get<ShipmentResponse<Shipment[]>>(
      "/shipments/myshipments"
    );
    return response.data;
  },

  /**
   * Get a single shipment by ID (includes history/updates)
   * Access: Owner, Admin, Logistics
   */
  getShipmentById: async (id: string) => {
    const response = await api.get<ShipmentResponse<Shipment>>(
      `/shipments/${id}`
    );
    return response.data;
  },

  // ----------------------------------------------------------------
  // ADMIN / LOGISTICS ROUTES
  // ----------------------------------------------------------------

  /**
   * Get all shipments (with filtering/pagination)
   * Access: Admin, Logistics
   */
  getAllShipments: async (queryParams: string = "") => {
    const response = await api.get<ShipmentResponse<Shipment[]>>(
      `/shipments${queryParams}`
    );
    return response.data;
  },

  /**
   * Update shipment details
   * Access: Admin, Logistics
   */
  updateShipment: async (id: string, data: UpdateShipmentData) => {
    const response = await api.put<ShipmentResponse<Shipment>>(
      `/shipments/${id}`,
      data
    );
    return response.data;
  },

  /**
   * Delete a shipment
   * Access: Admin
   */
  deleteShipment: async (id: string) => {
    const response = await api.delete<ShipmentResponse<{}>>(`/shipments/${id}`);
    return response.data;
  },

  /**
   * Assign a shipment to a logistics staff member
   * Access: Admin
   */
  assignStaff: async (id: string, staffId: string) => {
    const response = await api.patch<ShipmentResponse<Shipment>>(
      `/shipments/${id}/assign`,
      { staffId }
    );
    return response.data;
  },

  /**
   * Generate a Tracking Number
   * Access: Admin
   */
  generateTracking: async (id: string) => {
    const response = await api.patch<
      ShipmentResponse<{ trackingNumber: string }>
    >(`/shipments/${id}/generate-tracking`);
    return response.data;
  },

  /**
   * Add a status update (Tracking Event)
   * Access: Admin, Logistics (Assigned)
   */
  addTrackingUpdate: async (shipmentId: string, data: AddUpdateData) => {
    const response = await api.post<ShipmentResponse<ShipmentUpdate>>(
      `/shipments/${shipmentId}/updates`,
      data
    );
    return response.data;
  },
};
