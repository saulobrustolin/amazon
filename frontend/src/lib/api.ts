import axios, { AxiosError } from "axios"

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "/api",
  headers: { "Content-Type": "application/json" },
  withCredentials: true
});

const IGNORED_URLS = ['/auth/login', '/auth/logout'];
let isLoggingOut = false;

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const url = error.config?.url ?? '';
    const shouldLogout =
      error.response?.status === 401 &&
      !IGNORED_URLS.some((ignored) => url.includes(ignored)) &&
      !isLoggingOut;

    if (shouldLogout) {
      isLoggingOut = true;
      try {
        await api.post('/auth/logout');
      } catch {} finally {
        isLoggingOut = false;
      }

      if (window.location.pathname !== '/login') {
        window.location.replace('/login');
      }
    }

    return Promise.reject(error);
  },
);