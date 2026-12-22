import axios from 'axios';

export const API_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');
export const API_ORIGIN = (() => {
  if (/^https?:\/\//i.test(API_URL)) {
    try {
      return new URL(API_URL).origin;
    } catch {
      // Fall through to the page origin.
    }
  }
  return typeof window !== 'undefined' ? window.location.origin : '';
})();

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  timeout: 25000,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || '';
    const isLoginRequest = url.includes('/auth/login');

    if (error.response?.status === 401 && !isLoginRequest) {
      window.dispatchEvent(new Event('anlm:unauthorized'));
    }

    return Promise.reject(error);
  }
);

export function apiError(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.response) {
    const data = error.response.data;
    if (data?.errors?.length) return data.errors[0].message;
    if (data?.message) return data.message;
    if (error.response.status === 403) return 'You do not have permission to do that.';
    if (error.response.status === 404) return 'The requested item could not be found.';
    if (error.response.status >= 500) return 'The server had a problem. Please try again shortly.';
  }

  if (error?.code === 'ERR_NETWORK' || error?.message === 'Network Error') {
    return 'Unable to reach the server. Make sure the backend is running on port 5000.';
  }

  if (error?.code === 'ECONNABORTED') return 'The request timed out. Please try again.';

  return error?.message || fallback;
}

// Resolves stored image paths: uploaded files live on the API origin,
// public assets (logo, seeded photos) live on the frontend origin.
export function mediaUrl(source) {
  if (!source) return '';
  if (/^(https?:)?\/\//i.test(source) || source.startsWith('data:') || source.startsWith('blob:')) {
    return source;
  }
  if (source.startsWith('/uploads/')) return `${API_ORIGIN}${source}`;
  return source;
}

export default api;
