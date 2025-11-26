import type { MessageDto, CreateMessageDto } from '@educollab/api-types';
import http from './http';

export async function fetchTeamMessages(teamId: string): Promise<MessageDto[]> {
  const { data } = await http.get<MessageDto[]>(`/teams/${teamId}/messages`);
  return data;
}

export async function createMessage(teamId: string, payload: CreateMessageDto): Promise<MessageDto> {
  const { data } = await http.post<MessageDto>(`/teams/${teamId}/messages`, payload);
  return data;
}

export async function fetchMessage(teamId: string, messageId: string): Promise<MessageDto> {
  const { data } = await http.get<MessageDto>(`/teams/${teamId}/messages/${messageId}`);
  return data;
}

export async function deleteMessage(teamId: string, messageId: string): Promise<void> {
  await http.delete(`/teams/${teamId}/messages/${messageId}`);
}