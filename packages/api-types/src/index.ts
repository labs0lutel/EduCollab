export type ProjectStatus = 'ACTIVE' | 'INACTIVE' | 'COMPLETED';

export interface ProjectDto {
  id: string;
  name: string;
  description: string | null;
  status: ProjectStatus;
  tags: string[];
  ownerId: string;
  teamId: string | null;
  team: { id: string; name: string } | null;
  createdAt: string;
  updatedAt: string;
  averageRating: number;
  ratingsCount: number;
  owner?: UserProfileDto;
}

export interface CreateProjectDto {
  name: string;
  description?: string;
  status?: ProjectStatus;
  tags?: string[];
  teamId?: string;
}

export interface UpdateProjectDto {
  name?: string;
  description?: string;
  status?: ProjectStatus;
  tags?: string[];
}

export interface ApiError {
  message: string;
  code: string;
  details?: Record<string, unknown>;
}

export type UserRole = 'STUDENT' | 'MENTOR' | 'TEACHER' | 'ADMIN';

export interface UserProfileDto {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface AuthTokensDto {
  accessToken: string;
  refreshToken: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload extends LoginPayload {
  firstName: string;
  lastName: string;
  role?: UserRole;
}

export interface RefreshPayload {
  refreshToken: string;
}

export type TeamRole = 'OWNER' | 'ADMIN' | 'MEMBER';

export type TeamVisibility = 'PUBLIC' | 'PRIVATE';

export type MembershipStatus = 'ACTIVE' | 'INVITED' | 'PENDING';

export interface UserProfileDto {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface TeamDto {
  id: string;
  name: string;
  description: string | null;
  visibility: TeamVisibility;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
  owner?: UserProfileDto;
  members?: TeamMemberDto[];
}

export interface CreateTeamDto {
  name: string;
  description?: string;
  visibility?: TeamVisibility;
}

export interface UpdateTeamDto {
  name?: string;
  description?: string;
  visibility?: TeamVisibility;
}

export interface InviteMemberDto {
  email: string;
  role?: TeamRole;
}

export interface TeamMemberDto {
  id: string;
  teamId: string;
  userId: string | null;
  email: string | null;
  role: TeamRole;
  status: MembershipStatus;
  invitedAt: string | null;
  joinedAt: string | null;
  createdAt: string;
  updatedAt: string;
  user?: UserProfileDto;
  team?: TeamDto;
}

export interface CommentDto {
  id: string;
  content: string;
  projectId: string;
  author: UserProfileDto;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCommentDto {
  content: string;
}

export interface RatingDto {
  id: string;
  rating: number;
  review: string | null;
  projectId: string;
  user: UserProfileDto;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRatingDto {
  rating: number;
  review?: string;
}

export interface AnalyticsDto {
  totalUsers: number;
  totalProjects: number;
  totalTeams: number;
  roleDistribution: {
    STUDENT: number;
    MENTOR: number;
    TEACHER: number;
    ADMIN: number;
  };
}

export type MilestoneStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'OVERDUE';

export interface MilestoneDto {
  id: string;
  projectId: string;
  name: string;
  description: string | null;
  dueDate: string | null;
  status: MilestoneStatus;
  createdAt: string;
  updatedAt: string;
  progressEntriesCount?: number;
}

export interface CreateMilestoneDto {
  name: string;
  description?: string;
  dueDate?: string;
  status?: MilestoneStatus;
}

export type ProgressStatus = 'STARTED' | 'UPDATED' | 'COMPLETED';

export interface ProgressEntryDto {
  id: string;
  milestoneId: string;
  userId: string;
  user?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  description: string;
  progress: number | null;
  status: ProgressStatus | null;
  createdAt: string;
}

export interface CreateProgressEntryDto {
  description: string;
  progress?: number;
  status?: ProgressStatus;
}

export interface MessageDto {
  id: string;
  content: string;
  teamId: string;
  authorId: string;
  createdAt: string;
  updatedAt: string;
  author?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
}

export interface CreateMessageDto {
  content: string;
}

export type ActivityType = 'TEAM_CREATED' | 'MEMBER_JOINED' | 'MEMBER_INVITED' | 'MESSAGE_SENT' | 'PROJECT_CREATED' | 'PROJECT_UPDATED' | 'MILESTONE_CREATED' | 'MILESTONE_UPDATED' | 'PROGRESS_UPDATED';

export interface ActivityDto {
  id: string;
  teamId: string;
  type: ActivityType;
  description: string;
  userId: string;
  metadata: Record<string, any>;
  createdAt: string;
  user?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
}

