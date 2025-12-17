// src/api/services/contentService.ts
import api from "../api";

// ==========================================
// Types & Interfaces
// ==========================================

export interface Author {
  _id: string;
  fullName: string;
  profileImage?: string;
}

export interface BlogPost {
  _id: string;
  title: string;
  slug: string;
  content: string;
  category: string;
  author: Author | string; // ID or Populated Object
  views: number;
  createdAt: string;
  updatedAt: string;
}

export interface Testimonial {
  _id: string;
  user: Author | string; // ID or Populated Object
  reviewText: string;
  rating: number; // 1-5
  isApproved: boolean;
  videoUrl?: string;
  createdAt: string;
}

// --- Payloads ---

export interface CreateBlogData {
  title: string;
  content: string;
  category?: string;
}

export interface UpdateBlogData extends Partial<CreateBlogData> {}

export interface CreateTestimonialData {
  reviewText: string;
  rating: number;
  videoUrl?: string;
}

export interface UpdateTestimonialData {
  isApproved?: boolean;
  reviewText?: string;
  rating?: number;
}

// --- Generic Response ---
export interface ContentResponse<T> {
  success: boolean;
  count?: number;
  data: T;
  pagination?: any;
}

// ==========================================
// Service
// ==========================================

export const contentService = {
  // ----------------------------------------------------------------
  // BLOG POSTS
  // ----------------------------------------------------------------

  /**
   * Get All Blog Posts (Public)
   * Supports pagination & filtering: ?page=1&limit=10&category=Tech
   */
  getAllPosts: async (queryParams: string = "") => {
    const response = await api.get<ContentResponse<BlogPost[]>>(
      `/blog${queryParams}`
    );
    return response.data;
  },

  /**
   * Get Single Post by Slug (Public)
   */
  getPostBySlug: async (slug: string) => {
    const response = await api.get<ContentResponse<BlogPost>>(
      `/blog/slug/${slug}`
    );
    return response.data;
  },

  /**
   * Create Post (Admin Only)
   */
  createPost: async (data: CreateBlogData) => {
    const response = await api.post<ContentResponse<BlogPost>>("/blog", data);
    return response.data;
  },

  /**
   * Update Post (Admin Only)
   */
  updatePost: async (id: string, data: UpdateBlogData) => {
    const response = await api.put<ContentResponse<BlogPost>>(
      `/blog/${id}`,
      data
    );
    return response.data;
  },

  /**
   * Delete Post (Admin Only)
   */
  deletePost: async (id: string) => {
    const response = await api.delete<ContentResponse<{}>>(`/blog/${id}`);
    return response.data;
  },

  // ----------------------------------------------------------------
  // TESTIMONIALS
  // ----------------------------------------------------------------

  /**
   * Create Testimonial (Any Logged-in User)
   */
  createTestimonial: async (data: CreateTestimonialData) => {
    const response = await api.post<ContentResponse<Testimonial>>(
      "/testimonials",
      data
    );
    return response.data;
  },

  /**
   * Get Approved Testimonials (Public)
   */
  getPublicTestimonials: async (queryParams: string = "") => {
    const response = await api.get<ContentResponse<Testimonial[]>>(
      `/testimonials${queryParams}`
    );
    return response.data;
  },

  /**
   * Get All Testimonials (Admin Only - Includes Pending)
   */
  getAllTestimonialsAdmin: async (queryParams: string = "") => {
    const response = await api.get<ContentResponse<Testimonial[]>>(
      `/testimonials/all${queryParams}`
    );
    return response.data;
  },

  /**
   * Update/Approve Testimonial (Admin Only)
   */
  updateTestimonial: async (id: string, data: UpdateTestimonialData) => {
    const response = await api.put<ContentResponse<Testimonial>>(
      `/testimonials/${id}`,
      data
    );
    return response.data;
  },

  /**
   * Delete Testimonial (Admin Only)
   */
  deleteTestimonial: async (id: string) => {
    const response = await api.delete<ContentResponse<{}>>(
      `/testimonials/${id}`
    );
    return response.data;
  },
};
