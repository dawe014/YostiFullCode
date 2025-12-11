// src/api/services/exportService.ts
import api from "../api";

// ==========================================
// Types & Interfaces
// ==========================================

// --- Models ---

export interface Country {
  _id: string;
  countryName: string;
  isoCode: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExportCategory {
  _id: string;
  country: string; // Country ID
  categoryName: string;
  description?: string;
  hsCode?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExportProduct {
  _id: string;
  category: string; // Category ID
  productName: string;
  productDescription?: string;
  hsCode?: string;
  createdAt: string;
  updatedAt: string;
}

// --- Payloads (Create/Update) ---

export interface CreateCountryData {
  countryName: string;
  isoCode: string;
}

export interface CreateCategoryData {
  country: string; // Country ID
  categoryName: string;
  description?: string;
  hsCode?: string;
}

export interface CreateProductData {
  category: string; // Category ID
  productName: string;
  productDescription?: string;
  hsCode?: string;
}

// Partial types for updates
export interface UpdateCountryData extends Partial<CreateCountryData> {}
export interface UpdateCategoryData
  extends Partial<Omit<CreateCategoryData, "country">> {}
export interface UpdateProductData
  extends Partial<Omit<CreateProductData, "category">> {}

// --- Response Wrapper ---
export interface ExportResponse<T> {
  success: boolean;
  data: T;
  msg?: string;
}

// ==========================================
// Service
// ==========================================

export const exportService = {
  // ----------------------------------------------------------------
  // 1. COUNTRIES
  // ----------------------------------------------------------------

  /**
   * Get all countries (Public)
   */
  getAllCountries: async () => {
    const response = await api.get<ExportResponse<Country[]>>(
      "/export/countries"
    );
    return response.data;
  },

  /**
   * Create a country (Admin)
   */
  createCountry: async (data: CreateCountryData) => {
    const response = await api.post<ExportResponse<Country>>(
      "/export/countries",
      data
    );
    return response.data;
  },

  /**
   * Update a country (Admin)
   */
  updateCountry: async (id: string, data: UpdateCountryData) => {
    const response = await api.put<ExportResponse<Country>>(
      `/export/countries/${id}`,
      data
    );
    return response.data;
  },

  /**
   * Delete a country (Admin)
   * WARNING: Cascades delete to categories and products
   */
  deleteCountry: async (id: string) => {
    const response = await api.delete<ExportResponse<{}>>(
      `/export/countries/${id}`
    );
    return response.data;
  },

  // ----------------------------------------------------------------
  // 2. CATEGORIES
  // ----------------------------------------------------------------

  /**
   * Get categories for a specific country (Public)
   */
  getCategoriesForCountry: async (countryId: string) => {
    const response = await api.get<ExportResponse<ExportCategory[]>>(
      `/export/categories/for-country/${countryId}`
    );
    return response.data;
  },

  /**
   * Create a category (Admin)
   */
  createCategory: async (data: CreateCategoryData) => {
    const response = await api.post<ExportResponse<ExportCategory>>(
      "/export/categories",
      data
    );
    return response.data;
  },

  /**
   * Update a category (Admin)
   */
  updateCategory: async (id: string, data: UpdateCategoryData) => {
    const response = await api.put<ExportResponse<ExportCategory>>(
      `/export/categories/${id}`,
      data
    );
    return response.data;
  },

  /**
   * Delete a category (Admin)
   */
  deleteCategory: async (id: string) => {
    const response = await api.delete<ExportResponse<{}>>(
      `/export/categories/${id}`
    );
    return response.data;
  },

  // ----------------------------------------------------------------
  // 3. PRODUCTS
  // ----------------------------------------------------------------

  /**
   * Get products for a specific category (Public)
   */
  getProductsForCategory: async (categoryId: string) => {
    const response = await api.get<ExportResponse<ExportProduct[]>>(
      `/export/products/for-category/${categoryId}`
    );
    return response.data;
  },

  /**
   * Create a product (Admin)
   */
  createProduct: async (data: CreateProductData) => {
    const response = await api.post<ExportResponse<ExportProduct>>(
      "/export/products",
      data
    );
    return response.data;
  },

  /**
   * Update a product (Admin)
   */
  updateProduct: async (id: string, data: UpdateProductData) => {
    const response = await api.put<ExportResponse<ExportProduct>>(
      `/export/products/${id}`,
      data
    );
    return response.data;
  },

  /**
   * Delete a product (Admin)
   */
  deleteProduct: async (id: string) => {
    const response = await api.delete<ExportResponse<{}>>(
      `/export/products/${id}`
    );
    return response.data;
  },
};
