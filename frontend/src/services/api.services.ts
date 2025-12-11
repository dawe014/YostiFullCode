// src/service/api.service.ts
import axios, { type AxiosRequestConfig } from "axios";

// Define ACCESS_TOKEN constant directly
const ACCESS_TOKEN = "access_token";
const API = import.meta.env.VITE_API_URL;
const ApiService = (config?: AxiosRequestConfig) => {
  const instance = axios.create({
    baseURL: API || "https://api.yostitrading.com/api",
    headers: {
      "Content-Type": config?.headers?.["Content-Type"] ?? "application/json",
    },
  });

  instance.interceptors.request.use((config) => {
    const accessToken = localStorage.getItem(ACCESS_TOKEN) || "";
    if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
    return config;
  });

  instance.interceptors.response.use(
    (response) => response,
    async (error) => {
      if (error.response?.status === 401) {
        localStorage.clear();
        window.location.href = "/";
      }
      return Promise.reject(error);
    }
  );

  return instance;
};

export default ApiService;
