// src/api/services/authService.ts
import api from "../api";

// ===============================
// REGISTER USER
// ===============================
export const register = async (data: FormData | object) => {
  try {
    const response = await api.post("/auth/register", data);
    return response.data;
  } catch (error: any) {
    throw error.response?.data || error.message;
  }
};

// ===============================
// LOGIN USER
// ===============================
export const login = async (data: { email: string; password: string }) => {
  try {
    const response = await api.post("/auth/login", data);
    return response.data;
  } catch (error: any) {
    throw error.response?.data || error.message;
  }
};

// ===============================
// GET CURRENT USER
// ===============================
export const getMe = async () => {
  try {
    const response = await api.get("/auth/me");
    return response.data;
  } catch (error: any) {
    throw error.response?.data || error.message;
  }
};

// ===============================
// UPDATE PROFILE (TEXT + IMAGE)
// ===============================
// formData must include: fullName, phone, country etc.
// Optional: profileImage
export const updateProfile = async (formData: FormData) => {
  try {
    const response = await api.put("/auth/profile", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  } catch (error: any) {
    throw error.response?.data || error.message;
  }
};

// ===============================
// UPDATE PROFILE IMAGE ONLY
// ===============================
export const updateProfileImage = async (file: File) => {
  const formData = new FormData();
  formData.append("profileImage", file);

  try {
    const response = await api.put("/auth/profile/image", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    return response.data;
  } catch (error: any) {
    throw error.response?.data || error.message;
  }
};

// ===============================
// DELETE PROFILE IMAGE
// ===============================
export const deleteProfileImage = async () => {
  try {
    const response = await api.delete("/auth/profile/image");
    return response.data;
  } catch (error: any) {
    throw error.response?.data || error.message;
  }
};

// ===============================
// CHANGE PASSWORD
// ===============================
export const changePassword = async (data: {
  currentPassword: string;
  newPassword: string;
}) => {
  try {
    const response = await api.put("/auth/profile/password", data);
    return response.data;
  } catch (error: any) {
    throw error.response?.data || error.message;
  }
};
