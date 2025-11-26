import type { ActivityDto } from '@educollab/api-types';
import http from './http';

export async function fetchTeamActivities(teamId: string): Promise<ActivityDto[]> {
  const { data } = await http.get<ActivityDto[]>(`/teams/${teamId}/activities`);
  return data;
}