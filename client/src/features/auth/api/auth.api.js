import { apiClient } from '../../../shared/api/httpClient';

export async function loginRequest(credentials) {
  const { data } = await apiClient.post('/login', credentials);
  return data;
}

export async function registerRequest(formData) {
  const { data } = await apiClient.post('/register', formData);
  return data;
}

export async function logoutRequest() {
  await apiClient.post('/logout');
}
