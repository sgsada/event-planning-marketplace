
import axios, {
  type InternalAxiosRequestConfig,
} from 'axios';

const baseURL = import.meta.env.VITE_API_URL;

const api = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Separate client so refresh requests do not trigger the API interceptor.
const refreshApi = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

interface RetryConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

let sessionExpiryHandled = false;
let refreshPromise: Promise<void> | null = null;

const dispatchSessionEvent = (eventName: string) => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(eventName));
  }
};

const isPublicAuthRequest = (url?: string): boolean => {
  if (!url) return false;

  return /\/auth\/(login|register|forgot-password|reset-password|refresh|logout)(\/|$|\?)/i.test(
    url,
  );
};

// Shared by the activity manager and Axios interceptor.
export const refreshAccessToken = async (): Promise<void> => {
  if (!refreshPromise) {
    refreshPromise = refreshApi
      .post('/auth/refresh')
      .then(() => {
        sessionExpiryHandled = false;
      })
      .catch((error) => {
        if (!sessionExpiryHandled) {
          sessionExpiryHandled = true;
          dispatchSessionEvent('app:session-expired');
        }

        throw error;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
};

api.interceptors.response.use(
  (response) => {
    const requestUrl = response.config.url;

    if (requestUrl?.includes('/auth/login')) {
      sessionExpiryHandled = false;
      dispatchSessionEvent('app:session-started');
    }

    if (requestUrl?.includes('/auth/logout')) {
      sessionExpiryHandled = false;
      dispatchSessionEvent('app:session-ended');
    }

    return response;
  },

  async (error) => {
    const originalRequest = error.config as RetryConfig | undefined;
    const status = error.response?.status;
    const requestUrl = originalRequest?.url;

    if (
      status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      isPublicAuthRequest(requestUrl)
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      await refreshAccessToken();

      // Retry the original request using the refreshed HTTP-only cookie.
      return api(originalRequest);
    } catch (refreshError) {
      return Promise.reject(refreshError);
    }
  },
);

export default api;
