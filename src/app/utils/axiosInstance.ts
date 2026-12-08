import axios from 'axios';

/*
 * Axios instance for the app's /api/v1 routes.
 *
 * Authentication is the Better Auth session cookie, which the browser sends on its
 * own for same-origin requests. No token is read or stored in JavaScript.
 */
const api = axios.create({
  // Same-origin by default. Set NEXT_PUBLIC_API_BASE_URL to point at another API host.
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Session missing or expired: forget the cached profile and go to the login page.
    // `expired=1` tells the middleware to clear the stale session cookie; without it
    // the middleware would see the cookie and send the user straight back here.
    if (error?.response?.status === 401 && typeof window !== 'undefined') {
      try {
        localStorage.removeItem('auth-storage');
      } catch {
        // storage unavailable
      }
      if (!window.location.pathname.startsWith('/login')) {
        const redirect = encodeURIComponent(window.location.pathname + window.location.search);
        window.location.href = `/login?expired=1&redirect=${redirect}`;
      }
    }
    return Promise.reject(error);
  },
);

export default api;
