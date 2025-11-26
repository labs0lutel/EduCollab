import type { CommentDto, CreateCommentDto } from '@educollab/api-types';
import http from './http';

export async function fetchComments(projectId: string): Promise<CommentDto[]> {
  const { data } = await http.get<CommentDto[]>(`/projects/${projectId}/comments`);
  return data;
}

export async function createComment(projectId: string, payload: CreateCommentDto): Promise<CommentDto> {
  const { data } = await http.post<CommentDto>(`/projects/${projectId}/comments`, payload);
  return data;
}

export async function deleteComment(projectId: string, commentId: string): Promise<CommentDto> {
  const { data } = await http.delete<CommentDto>(`/projects/${projectId}/comments/${commentId}`);
  return data;
}