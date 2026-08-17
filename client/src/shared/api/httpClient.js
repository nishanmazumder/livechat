import axios from 'axios';
import { env } from '../config/env';
import { isJwtExpired } from '../lib/jwt';
import { tokenStorage } from '../lib/tokenStorage';

const clientConfig = {
  baseURL: env.apiUrl,
  withCredentials: true,
  timeout: 10_000,
};

const refreshClient = axios.create(clientConfig);
export const apiClient = axios.create(clientConfig);

const publicAuthPaths = new Set(['/login', '/register', '/refresh']);
let refreshPromise = null;

function isPublicAuthRequest(url) {
  return url ? publicAuthPaths.has(url) : false;
}

export async function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = refreshClient
      .post('/refresh')
      .then(({ data }) => {
        if (!data?.accessToken) {
          throw new Error('Refresh response did not include an access token.');
        }

        tokenStorage.set(data.accessToken);
        return data.accessToken;
      })
      .catch((error) => {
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
  async (error) => {
    const request = error.config;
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
