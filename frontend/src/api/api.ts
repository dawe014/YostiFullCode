// src/api/api.ts
import axios from "axios";

const API = import.meta.env.VITE_API_URL;
// Create an Axios instance
const api = axios.create({
  baseURL: API, // Backend API base URL
  headers: {
    "Content-Type": "application/json",
  },
});

// Add request interceptor to include token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - clear token and redirect to login
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// ===============================
// Register User
// ===============================
export interface RegisterData {
  fullName: string;
  companyName?: string;
  country: string;
  phone: string;
  email: string;
  password: string;
  accountType: "individual" | "business" | "supplier" | "logistics";
  languagePreference?: string;
}

export const registerUser = async (data: RegisterData) => {
  try {
    const response = await api.post("/auth/register", data);
    return response.data;
  } catch (error: any) {
    throw error.response?.data || error.message;
  }
};

// ===============================
// Login User
// ===============================
export interface LoginData {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  token: string;
}

export const loginUser = async (data: LoginData) => {
  try {
    const response = await api.post<LoginResponse>("/auth/login", data);
    return response.data;
  } catch (error: any) {
    throw error.response?.data || error.message;
  }
};

// ===============================
// Get Current User
// ===============================
export interface User {
  _id: string;
  fullName: string;
  companyName?: string;
  country: string;
  phone: string;
  email: string;
  accountType: string;
  languagePreference: string;
  createdAt: string;
  updatedAt: string;
}

export const getCurrentUser = async () => {
  try {
    const response = await api.get<{ success: boolean; data: User }>(
      "/auth/me"
    );
    return response.data;
  } catch (error: any) {
    throw error.response?.data || error.message;
  }
};

export default api;
