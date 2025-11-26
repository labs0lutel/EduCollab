import type { TeamDto, CreateTeamDto, UpdateTeamDto, InviteMemberDto, TeamMemberDto } from '@educollab/api-types';
import http from './http';

export async function fetchAllTeams(): Promise<TeamDto[]> {
  const { data } = await http.get<TeamDto[]>('/teams');
  return data;
}

export async function fetchMyTeams(): Promise<TeamDto[]> {
  const { data } = await http.get<TeamDto[]>('/teams/my');
  return data;
}

export async function fetchOwnedTeams(): Promise<TeamDto[]> {
  const { data } = await http.get<TeamDto[]>('/teams/owned');
  return data;
}

export async function fetchTeam(id: string): Promise<TeamDto> {
  const { data } = await http.get<TeamDto>(`/teams/${id}`);
  return data;
}

export async function createTeam(payload: CreateTeamDto): Promise<TeamDto> {
  const { data } = await http.post<TeamDto>('/teams', payload);
  return data;
}

export async function updateTeam(id: string, payload: UpdateTeamDto): Promise<TeamDto> {
  const { data } = await http.patch<TeamDto>(`/teams/${id}`, payload);
  return data;
}

export async function deleteTeam(id: string): Promise<TeamDto> {
  const { data } = await http.delete<TeamDto>(`/teams/${id}`);
  return data;
}

export async function inviteMember(teamId: string, payload: InviteMemberDto): Promise<TeamMemberDto> {
  const { data } = await http.post<TeamMemberDto>(`/teams/${teamId}/members`, payload);
  return data;
}

export async function acceptInvitation(memberId: string): Promise<TeamMemberDto> {
  const { data } = await http.post<TeamMemberDto>(`/teams/members/${memberId}/accept`);
  return data;
}

export async function rejectInvitation(memberId: string): Promise<void> {
  await http.post(`/teams/members/${memberId}/reject`);
}

export async function fetchTeamMembers(teamId: string): Promise<TeamMemberDto[]> {
  const { data } = await http.get<TeamMemberDto[]>(`/teams/${teamId}/members`);
  return data;
}

export async function updateMemberRole(teamId: string, memberId: string, role: string): Promise<TeamMemberDto> {
  const { data } = await http.patch<TeamMemberDto>(`/teams/${teamId}/members/${memberId}/role`, { role });
  return data;
}

export async function removeMember(teamId: string, memberId: string): Promise<void> {
  await http.delete(`/teams/${teamId}/members/${memberId}`);
}

export async function fetchPendingInvitations(): Promise<TeamMemberDto[]> {
  const { data } = await http.get<TeamMemberDto[]>('/teams/invitations');
  return data;
}