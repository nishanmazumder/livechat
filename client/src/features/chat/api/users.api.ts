import { apiClient } from '../../../shared/api/httpClient';
import type { ChatUser } from '../types/chat.types';

export async function getUsers(signal?: AbortSignal): Promise<ChatUser[]> {
  const config = signal ? { signal } : {};
  const { data } = await apiClient.get<ChatUser[]>('/users', config);
  return data;
}
