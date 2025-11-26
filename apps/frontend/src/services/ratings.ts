import type { RatingDto, CreateRatingDto } from '@educollab/api-types';
import http from './http';

export async function fetchRatings(projectId: string): Promise<RatingDto[]> {
  const { data } = await http.get<RatingDto[]>(`/projects/${projectId}/ratings`);
  return data;
}

export async function fetchMyRating(projectId: string): Promise<RatingDto | null> {
  const { data } = await http.get<RatingDto | null>(`/projects/${projectId}/ratings/my`);
  return data;
}

export async function createRating(projectId: string, payload: CreateRatingDto): Promise<RatingDto> {
  const { data } = await http.post<RatingDto>(`/projects/${projectId}/ratings`, payload);
  return data;
}

export async function updateRating(projectId: string, ratingId: string, payload: CreateRatingDto): Promise<RatingDto> {
  const { data } = await http.patch<RatingDto>(`/projects/${projectId}/ratings/${ratingId}`, payload);
  return data;
}

export async function deleteRating(projectId: string, ratingId: string): Promise<RatingDto> {
  const { data } = await http.delete<RatingDto>(`/projects/${projectId}/ratings/${ratingId}`);
  return data;
}