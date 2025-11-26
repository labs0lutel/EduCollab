export class AnalyticsDto {
  totalUsers!: number;
  totalProjects!: number;
  totalTeams!: number;
  roleDistribution!: {
    STUDENT: number;
    MENTOR: number;
    TEACHER: number;
    ADMIN: number;
  };
}