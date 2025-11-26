import type { AnalyticsDto } from '@educollab/api-types';
import http from './http';

export async function fetchAnalytics(): Promise<AnalyticsDto> {
  const { data } = await http.get<AnalyticsDto>('/analytics/statistics');
  return data;
}