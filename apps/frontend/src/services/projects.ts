import type { ProjectDto, CreateProjectDto, UpdateProjectDto } from '@educollab/api-types';
import http from './http';

export async function fetchAllProjects(): Promise<ProjectDto[]> {
  const { data } = await http.get<ProjectDto[]>('/projects');
  return data;
}

export async function fetchMyProjects(): Promise<ProjectDto[]> {
  const { data } = await http.get<ProjectDto[]>('/projects/my');
  return data;
}

export async function fetchProject(id: string): Promise<ProjectDto> {
  const { data } = await http.get<ProjectDto>(`/projects/${id}`);
  return data;
}

export async function createProject(payload: CreateProjectDto): Promise<ProjectDto> {
  const { data } = await http.post<ProjectDto>('/projects', payload);
  return data;
}

export async function updateProject(id: string, payload: UpdateProjectDto): Promise<ProjectDto> {
  const { data } = await http.patch<ProjectDto>(`/projects/${id}`, payload);
  return data;
}

export async function deleteProject(id: string): Promise<ProjectDto> {
  const { data } = await http.delete<ProjectDto>(`/projects/${id}`);
  return data;
}