import type { MilestoneDto, CreateMilestoneDto } from '@educollab/api-types';
import http from './http';

export async function fetchMilestones(projectId: string): Promise<MilestoneDto[]> {
  const { data } = await http.get<MilestoneDto[]>(`/projects/${projectId}/milestones`);
  return data;
}

export async function fetchMilestone(projectId: string, milestoneId: string): Promise<MilestoneDto> {
  const { data } = await http.get<MilestoneDto>(`/projects/${projectId}/milestones/${milestoneId}`);
  return data;
}

export async function createMilestone(projectId: string, payload: CreateMilestoneDto): Promise<MilestoneDto> {
  const { data } = await http.post<MilestoneDto>(`/projects/${projectId}/milestones`, payload);
  return data;
}

export async function updateMilestone(projectId: string, milestoneId: string, payload: Partial<CreateMilestoneDto>): Promise<MilestoneDto> {
  const { data } = await http.patch<MilestoneDto>(`/projects/${projectId}/milestones/${milestoneId}`, payload);
  return data;
}

export async function deleteMilestone(projectId: string, milestoneId: string): Promise<MilestoneDto> {
  const { data } = await http.delete<MilestoneDto>(`/projects/${projectId}/milestones/${milestoneId}`);
  return data;
}