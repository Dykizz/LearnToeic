import axios, { AxiosRequestConfig, AxiosResponse } from "axios";
import { toast } from "sonner";
import { useAuthStore } from "@/stores/use-auth-store";
import { useAppStore } from "@/stores/app-store";
import { IAuthResponse } from "@/types/auth";

interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

interface ApiErrorResponse {
  success: boolean;
  statusCode: number;
  message: string;
  timestamp: string;
  path: string;
}

export interface CustomAxiosConfig extends AxiosRequestConfig {
  showToast?: boolean;
  successMessage?: string;
  showOverlay?: boolean;
}

type UnwrappedAxiosInstance = {
  get<T = any>(url: string, config?: CustomAxiosConfig): Promise<T>;
  post<T = any>(
    url: string,
    data?: any,
    config?: CustomAxiosConfig,
  ): Promise<T>;
  patch<T = any>(
    url: string,
    data?: any,
    config?: CustomAxiosConfig,
  ): Promise<T>;
  delete<T = any>(url: string, config?: CustomAxiosConfig): Promise<T>;
};

// ── Refresh-token queue to prevent race conditions ──────────────────────────
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
}> = [];

function processQueue(error: unknown, token: string | null = null) {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token!);
  });
  failedQueue = [];
}

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// 2. Request Interceptor
api.interceptors.request.use(
  (config) => {
    const customConfig = config as CustomAxiosConfig;

    if (customConfig.showOverlay) {
      useAppStore.getState().setOverlayLoading(true);
    }
    const token = localStorage.getItem("accessToken");
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// 3. Response Interceptor
api.interceptors.response.use(
  (response: AxiosResponse<ApiResponse<any>>) => {
    const config = response.config as CustomAxiosConfig;

    if (config.showOverlay) {
      useAppStore.getState().setOverlayLoading(false);
    }

    if (config.showToast && response.data.success) {
      toast.success(
        config.successMessage || response.data.message || "Thành công",
      );
    }
    return response.data.data;
  },
  async (error) => {
    const config = error.config as CustomAxiosConfig;
    if (config.showOverlay) {
      useAppStore.getState().setOverlayLoading(false);
    }
    const serverError = error.response?.data as ApiErrorResponse;
    const errorMessage = serverError?.message || "Đã có lỗi xảy ra";

    if (config?.showToast && error.response?.status !== 401) {
      toast.error(errorMessage);
    }
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      // If a refresh is already in-flight, queue this request
      if (isRefreshing) {
        return new Promise<string>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      isRefreshing = true;
      try {
        const res = await axios.post<ApiResponse<IAuthResponse>>(
          `${api.defaults.baseURL}/auth/refresh`,
          {},
          { withCredentials: true },
        );

        const { accessToken: newAccessToken, user } = res.data.data;
        useAuthStore.getState().setAuth(user, newAccessToken);
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        }
        processQueue(null, newAccessToken);
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        useAuthStore.getState().logout();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    error.message = errorMessage;

    return Promise.reject(error);
  },
);

// 4. Wrapper dùng chung
const unwrappedApi = api as unknown as UnwrappedAxiosInstance;

export const http = {
  get: <T>(url: string, config?: CustomAxiosConfig): Promise<T> =>
    unwrappedApi.get<T>(url, config),

  post: <T>(url: string, data?: any, config?: CustomAxiosConfig): Promise<T> =>
    unwrappedApi.post<T>(url, data, config),

  patch: <T>(url: string, data?: any, config?: CustomAxiosConfig): Promise<T> =>
    unwrappedApi.patch<T>(url, data, config),

  delete: <T>(url: string, config?: CustomAxiosConfig): Promise<T> =>
    unwrappedApi.delete<T>(url, config),

  stream: async (url: string, data: any, onDelta: (chunk: string) => void) => {
    const token = localStorage.getItem("accessToken");
    const response = await fetch(`${api.defaults.baseURL}${url}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });

    const reader = response.body?.getReader();
    const decoder = new TextDecoder();

    if (reader) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        onDelta(decoder.decode(value));
      }
    }
  },
};

export default api;
