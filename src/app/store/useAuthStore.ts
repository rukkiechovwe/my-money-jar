import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { authClient } from '@/lib/auth-client';
import { IAuthenticatedUser, IUserProfile } from '../Types';

/*
 * Caches the signed-in user's profile for display. It is not used for access control:
 * the session is an httpOnly cookie checked by the server on every request.
 */
interface AuthState {
  userData: IAuthenticatedUser | null;
  setProfile: (profile: IUserProfile) => void;
  clear: () => void;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      userData: null,

      setProfile: (profile) => set({ userData: { profile } }),

      clear: () => set({ userData: null }),

      logout: async () => {
        try {
          await authClient.signOut();
        } finally {
          set({ userData: null });
          localStorage.removeItem('auth-storage');
          window.location.href = '/login';
        }
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ userData: state.userData }),
    },
  ),
);
