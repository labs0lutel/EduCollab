import type { UserProfileDto } from '@educollab/api-types';
import http from './http';

export async function fetchMe(): Promise<UserProfileDto> {
  const { data } = await http.get<UserProfileDto>('/users/me');
  return data;
}

