import type {
  AuthTokensDto,
  LoginPayload,
  RefreshPayload,
  RegisterPayload
} from '@educollab/api-types';
import http from './http';

export async function register(payload: RegisterPayload): Promise<AuthTokensDto> {
  const { data } = await http.post<AuthTokensDto>('/auth/register', payload);
  return data;
}

export async function login(payload: LoginPayload): Promise<AuthTokensDto> {
  const { data } = await http.post<AuthTokensDto>('/auth/login', payload);
  return data;
}

export async function refresh(payload: RefreshPayload): Promise<AuthTokensDto> {
  const { data } = await http.post<AuthTokensDto>('/auth/refresh', payload);
  return data;
}

export async function logout(): Promise<void> {
  await http.post('/auth/logout');
}

