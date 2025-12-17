// src/api/services/tripService.ts
import api from "../api";

// ==========================================
// Types & Interfaces
// ==========================================

export type TripStatus = "planned" | "ongoing" | "completed" | "cancelled";
export type VisaStatus = "pending" | "approved" | "rejected";

// --- Business Trip Interfaces ---

export interface BusinessTrip {
  _id: string;
  user: string;
  arrivalCity: string;
  arrivalDate: string;
  durationDays: number;
  hotelBooking: boolean;
  transport: boolean;
  translator: boolean;
  status: TripStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTripData {
  arrivalCity: string;
  arrivalDate: string; // ISO String
  durationDays: number;
  hotelBooking?: boolean;
  transport?: boolean;
  translator?: boolean;
}

export interface UpdateTripData extends Partial<CreateTripData> {
  status?: TripStatus;
}

// --- Visa Invitation Interfaces ---

export interface VisaInvitation {
  _id: string;
  user: string;
  passportNumber: string;
  nationality: string;
  plannedArrivalDate: string;
  durationDays: number;
  purpose: string;
  status: VisaStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateVisaData {
  passportNumber: string;
  nationality: string;
  plannedArrivalDate: string; // ISO String
  durationDays: number;
  purpose: string;
}

export interface UpdateVisaData extends Partial<CreateVisaData> {
  status?: VisaStatus;
}

// --- Response Wrapper ---
export interface TripResponse<T> {
  success: boolean;
  count?: number;
  data: T;
  msg?: string;
}

// ==========================================
// Service
// ==========================================

export const tripService = {
  // ----------------------------------------------------------------
  // BUSINESS TRIPS
  // ----------------------------------------------------------------

  /**
   * Create a new Business Trip request
   */
  createTrip: async (data: CreateTripData) => {
    // Assuming the router is mounted at /api/trips
    const response = await api.post<TripResponse<BusinessTrip>>("/trips", data);
    return response.data;
  },

  /**
   * Get trips for the logged-in user
   */
  getMyTrips: async () => {
    const response = await api.get<TripResponse<BusinessTrip[]>>(
      "/trips/mytrips"
    );
    return response.data;
  },

  /**
   * Get all trips (Admin)
   */
  getAllTrips: async (queryParams: string = "") => {
    const response = await api.get<TripResponse<BusinessTrip[]>>(
      `/trips${queryParams}`
    );
    return response.data;
  },

  /**
   * Update a trip (Admin)
   */
  updateTrip: async (id: string, data: UpdateTripData) => {
    const response = await api.put<TripResponse<BusinessTrip>>(
      `/trips/${id}`,
      data
    );
    return response.data;
  },

  // ----------------------------------------------------------------
  // VISA INVITATIONS
  // ----------------------------------------------------------------

  /**
   * Request a Visa Invitation
   */
  createVisa: async (data: CreateVisaData) => {
    const response = await api.post<TripResponse<VisaInvitation>>(
      "/trips/invitations",
      data
    );
    return response.data;
  },

  /**
   * Get visa requests for the logged-in user
   */
  getMyVisas: async () => {
    const response = await api.get<TripResponse<VisaInvitation[]>>(
      "/trips/invitations/myinvitations"
    );
    return response.data;
  },

  /**
   * Get all visa requests (Admin)
   */
  getAllVisas: async (queryParams: string = "") => {
    const response = await api.get<TripResponse<VisaInvitation[]>>(
      `/trips/invitations${queryParams}`
    );
    return response.data;
  },

  /**
   * Update a visa request (Admin)
   */
  updateVisa: async (id: string, data: UpdateVisaData) => {
    const response = await api.put<TripResponse<VisaInvitation>>(
      `/trips/invitations/${id}`,
      data
    );
    return response.data;
  },
};
