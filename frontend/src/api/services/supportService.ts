// src/api/services/supportService.ts
import api from "../api";

// ==========================================
// Types & Interfaces
// ==========================================

export type IssueType = "defect" | "damage" | "missing" | "other";
export type ResolutionType = "refund" | "replacement" | "repair" | "other";
export type UrgencyLevel = "low" | "medium" | "high";
export type SupportStatus = "open" | "in-progress" | "resolved" | "closed";

export interface SupportRequest {
  _id: string;
  user: string | { _id: string; fullName: string; email: string }; // ID or Populated User
  orderReference: string;
  issueType: IssueType;
  description: string;
  photoVideoUrl?: string; // URL returned from backend
  resolutionRequested: ResolutionType;
  urgency: UrgencyLevel;
  status: SupportStatus;
  adminNotes?: string;
  createdAt: string;
  updatedAt: string;
}

// Payload for creating a ticket
export interface CreateSupportData {
  orderReference: string;
  issueType: IssueType;
  description: string;
  resolutionRequested: ResolutionType;
  urgency?: UrgencyLevel;
  attachment?: File | null; // The file to upload
}

// Payload for updating a ticket (Admin mostly)
export interface UpdateSupportData {
  status?: SupportStatus;
  adminNotes?: string;
  // Theoretically other fields can be updated if the controller allows,
  // but usually admins update status/notes.
}

// Response Wrapper
export interface SupportResponse<T> {
  success: boolean;
  count?: number;
  data: T;
  pagination?: any;
  msg?: string;
}

// ==========================================
// Service
// ==========================================

export const supportService = {
  /**
   * Create a Support Ticket (with optional file upload)
   * Access: Private (Any User)
   */
  createTicket: async (data: CreateSupportData) => {
    // Because we are uploading a file, we MUST use FormData
    const formData = new FormData();

    formData.append("orderReference", data.orderReference);
    formData.append("issueType", data.issueType);
    formData.append("description", data.description);
    formData.append("resolutionRequested", data.resolutionRequested);

    if (data.urgency) {
      formData.append("urgency", data.urgency);
    }

    if (data.attachment) {
      // The backend router expects: upload.single("attachment")
      formData.append("attachment", data.attachment);
    }

    const response = await api.post<SupportResponse<SupportRequest>>(
      "/support",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return response.data;
  },

  /**
   * Get My Tickets
   * Access: Private (Owner)
   */
  getMyTickets: async () => {
    const response = await api.get<SupportResponse<SupportRequest[]>>(
      "/support/mytickets"
    );
    return response.data;
  },

  /**
   * Get All Tickets
   * Access: Admin / Super Admin
   */
  getAllTickets: async (queryParams: string = "") => {
    const response = await api.get<SupportResponse<SupportRequest[]>>(
      `/support${queryParams}`
    );
    return response.data;
  },

  /**
   * Get Single Ticket by ID
   * Access: Owner or Admin
   */
  getTicketById: async (id: string) => {
    const response = await api.get<SupportResponse<SupportRequest>>(
      `/support/${id}`
    );
    return response.data;
  },

  /**
   * Update Ticket (Status/Notes)
   * Access: Admin / Super Admin
   */
  updateTicket: async (id: string, data: UpdateSupportData) => {
    // No file upload on update in the current controller, so JSON is fine
    const response = await api.put<SupportResponse<SupportRequest>>(
      `/support/${id}`,
      data
    );
    return response.data;
  },

  /**
   * Delete Ticket
   * Access: Admin / Super Admin
   */
  deleteTicket: async (id: string) => {
    const response = await api.delete<SupportResponse<{}>>(`/support/${id}`);
    return response.data;
  },
};
