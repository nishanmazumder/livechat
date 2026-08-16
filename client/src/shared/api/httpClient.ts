import axios, {
  type AxiosError,
  type InternalAxiosRequestConfig,
} from 'axios';
import { env } from '../config/env';
import { isJwtExpired } from '../lib/jwt';
import { tokenStorage } from '../lib/tokenStorage';
import type { ApiErrorResponse } from '../types/api.types';

interface AccessTokenResponse {
  accessToken: string;
}

interface RetriableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const clientConfig = {
  baseURL: env.apiUrl,
  withCredentials: true,
  timeout: 10_000,
};

const refreshClient = axios.create(clientConfig);
export const apiClient = axios.create(clientConfig);

const publicAuthPaths = new Set(['/login', '/register', '/refresh']);
let refreshPromise: Promise<string> | null = null;

function isPublicAuthRequest(url?: string): boolean {
  return url ? publicAuthPaths.has(url) : false;
}

export async function refreshAccessToken(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = refreshClient
      .post<AccessTokenResponse>('/refresh')
      .then(({ data }) => {
        tokenStorage.set(data.accessToken);
        return data.accessToken;
      })
      .catch((error: unknown) => {
        tokenStorage.clear();
        throw error;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

apiClient.interceptors.request.use(async (config) => {
  if (isPublicAuthRequest(config.url)) {
    return config;
  }

  let accessToken = tokenStorage.get();

  if (accessToken && isJwtExpired(accessToken)) {
    accessToken = await refreshAccessToken();
  }

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiErrorResponse>) => {
    const request = error.config as RetriableRequestConfig | undefined;
    const status = error.response?.status;

    if (
      !request ||
      request._retry ||
      isPublicAuthRequest(request.url) ||
      (status !== 401 && status !== 403)
    ) {
      return Promise.reject(error);
    }

    request._retry = true;

    try {
      const accessToken = await refreshAccessToken();
      request.headers.Authorization = `Bearer ${accessToken}`;
      return apiClient(request);
    } catch {
      return Promise.reject(error);
    }
  }
);
