// src/hooks/useAuth.ts
import { useAuthStore } from "../store/useAuthStore";

/**
 * Custom hook to access authentication state and actions
 * This provides a convenient way to access auth functionality throughout the app
 */
export const useAuth = () => {
  const {
    token,
    user,
    role,
    isAuthenticated,
    isLoading,
    error,
    login,
    logout,
    fetchCurrentUser,
    clearError,
  } = useAuthStore();

  return {
    // State
    token,
    user,
    role,
    isAuthenticated,
    isLoading,
    error,

    // Actions
    login,
    logout,
    fetchCurrentUser,
    clearError,
  };
};
