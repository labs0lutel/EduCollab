import type { ProgressEntryDto, CreateProgressEntryDto } from '@educollab/api-types';
import http from './http';

export async function fetchProgressEntries(milestoneId: string): Promise<ProgressEntryDto[]> {
  const { data } = await http.get<ProgressEntryDto[]>(`/milestones/${milestoneId}/progress`);
  return data;
}

export async function fetchProgressEntry(milestoneId: string, progressId: string): Promise<ProgressEntryDto> {
  const { data } = await http.get<ProgressEntryDto>(`/milestones/${milestoneId}/progress/${progressId}`);
  return data;
}

export async function createProgressEntry(milestoneId: string, payload: CreateProgressEntryDto): Promise<ProgressEntryDto> {
  const { data } = await http.post<ProgressEntryDto>(`/milestones/${milestoneId}/progress`, payload);
  return data;
}

export async function updateProgressEntry(milestoneId: string, progressId: string, payload: Partial<CreateProgressEntryDto>): Promise<ProgressEntryDto> {
  const { data } = await http.patch<ProgressEntryDto>(`/milestones/${milestoneId}/progress/${progressId}`, payload);
  return data;
}

export async function deleteProgressEntry(milestoneId: string, progressId: string): Promise<ProgressEntryDto> {
  const { data } = await http.delete<ProgressEntryDto>(`/milestones/${milestoneId}/progress/${progressId}`);
  return data;
}