import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  NotFoundException,
  BadRequestException
} from '@nestjs/common';
import { TeamsService } from './teams.service';
import { CreateTeamDto } from './dto/create-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';
import { InviteMemberDto } from './dto/invite-member.dto';
import { UpdateMemberRoleDto } from './dto/update-member-role.dto';
import { TeamDto } from './dto/team.dto';
import { TeamMemberDto } from './dto/team-member.dto';
import { AccessTokenGuard } from '../auth/guards/access-token.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ActiveUserData } from '../common/types/active-user-data';

@Controller('teams')
@UseGuards(AccessTokenGuard)
export class TeamsController {
  constructor(private readonly teamsService: TeamsService) {}

  @Post()
  async create(
    @CurrentUser() user: ActiveUserData,
    @Body() createTeamDto: CreateTeamDto
  ): Promise<TeamDto> {
    const team = await this.teamsService.create(user.sub, createTeamDto);
    return TeamDto.fromEntity(team);
  }

  @Get()
  async findAll(): Promise<TeamDto[]> {
    const teams = await this.teamsService.findAll();
    return teams.map(TeamDto.fromEntity);
  }

  @Get('my')
  async findMyTeams(@CurrentUser() user: ActiveUserData): Promise<TeamDto[]> {
    const teams = await this.teamsService.findUserTeams(user.sub);
    return teams.map(TeamDto.fromEntity);
  }

  @Get('owned')
  async findOwnedTeams(@CurrentUser() user: ActiveUserData): Promise<TeamDto[]> {
    const teams = await this.teamsService.findByOwnerId(user.sub);
    return teams.map(TeamDto.fromEntity);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<TeamDto> {
    const team = await this.teamsService.findById(id);
    if (!team) {
      throw new NotFoundException('Team not found');
    }
    return TeamDto.fromEntity(team);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @CurrentUser() user: ActiveUserData,
    @Body() updateTeamDto: UpdateTeamDto
  ): Promise<TeamDto> {
    const team = await this.teamsService.update(id, updateTeamDto, user.sub);
    return TeamDto.fromEntity(team);
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<TeamDto> {
    const team = await this.teamsService.delete(id);
    return TeamDto.fromEntity(team);
  }

  @Post(':id/members')
  async inviteMember(
    @Param('id') teamId: string,
    @CurrentUser() user: ActiveUserData,
    @Body() inviteMemberDto: InviteMemberDto
  ): Promise<TeamMemberDto> {
    const member = await this.teamsService.inviteMember(teamId, user.sub, inviteMemberDto);
    return TeamMemberDto.fromEntity(member);
  }

  @Post('members/:memberId/accept')
  async acceptInvitation(
    @Param('memberId') memberId: string,
    @CurrentUser() user: ActiveUserData
  ): Promise<TeamMemberDto> {
    const member = await this.teamsService.acceptInvitation(memberId, user.sub);
    return TeamMemberDto.fromEntity(member);
  }

  @Post('members/:memberId/reject')
  async rejectInvitation(
    @Param('memberId') memberId: string,
    @CurrentUser() user: ActiveUserData
  ): Promise<void> {
    await this.teamsService.rejectInvitation(memberId, user.sub);
  }

  @Get(':id/members')
  async getTeamMembers(@Param('id') teamId: string): Promise<TeamMemberDto[]> {
    const members = await this.teamsService.getTeamMembers(teamId);
    return members.map(TeamMemberDto.fromEntity);
  }

  @Get('invitations')
  async getPendingInvitations(@CurrentUser() user: ActiveUserData): Promise<TeamMemberDto[]> {
    const invitations = await this.teamsService.getPendingInvitations(user.sub);
    return invitations.map(TeamMemberDto.fromEntity);
  }

  @Patch(':id/members/:memberId/role')
  async updateMemberRole(
    @Param('id') teamId: string,
    @Param('memberId') memberId: string,
    @CurrentUser() user: ActiveUserData,
    @Body() updateMemberRoleDto: UpdateMemberRoleDto
  ): Promise<TeamMemberDto> {
    const member = await this.teamsService.updateMemberRole(teamId, memberId, updateMemberRoleDto.role, user.sub);
    return TeamMemberDto.fromEntity(member);
  }

  @Delete(':id/members/:memberId')
  async removeMember(
    @Param('id') teamId: string,
    @Param('memberId') memberId: string,
    @CurrentUser() user: ActiveUserData
  ): Promise<void> {
    await this.teamsService.removeMember(teamId, memberId, user.sub);
  }
}