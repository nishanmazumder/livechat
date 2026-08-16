import { apiClient } from '../../../shared/api/httpClient';
import type {
  LoginCredentials,
  LoginResponse,
  RegisterInput,
  RegisterResponse,
} from '../types/auth.types';

export async function loginRequest(
  credentials: LoginCredentials
): Promise<LoginResponse> {
  const { data } = await apiClient.post<LoginResponse>('/login', credentials);
  return data;
}

export async function registerRequest(
  input: RegisterInput
): Promise<RegisterResponse> {
  const { data } = await apiClient.post<RegisterResponse>('/register', input);
  return data;
}

export async function logoutRequest(): Promise<void> {
  await apiClient.post('/logout');
}
