import { create } from "zustand";
import { authClient } from "@/lib/auth-client";
import { IAuthenticatedUser, IUserProfile } from "@/types/user";

interface AuthState {
  userData: IAuthenticatedUser | null;
  setProfile: (profile: IUserProfile) => void;
  clear: () => void;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()((set) => ({
  userData: null,

  setProfile: (profile) => set({ userData: { profile } }),

  clear: () => set({ userData: null }),

  logout: async () => {
    try {
      await authClient.signOut();
    } finally {
      set({ userData: null });
      window.location.href = "/login";
    }
  },
}));

if (typeof window !== "undefined") {
  try {
    localStorage.removeItem("auth-storage");
  } catch {
    // storage unavailable
  }
}
