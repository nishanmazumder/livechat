import { apiClient } from '../../../shared/api/httpClient';

export async function getUsers(signal) {
  const config = signal ? { signal } : {};
  const { data } = await apiClient.get('/users', config);
  return data;
}
