import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  NotFoundException
} from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ProjectDto } from './dto/project.dto';
import { AccessTokenGuard } from '../auth/guards/access-token.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ActiveUserData } from '../common/types/active-user-data';

@Controller('projects')
@UseGuards(AccessTokenGuard)
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Post()
  async create(
    @CurrentUser() user: ActiveUserData,
    @Body() createProjectDto: CreateProjectDto
  ): Promise<ProjectDto> {
    const project = await this.projectsService.create(user.sub, createProjectDto);
    return ProjectDto.fromEntity(project);
  }

  @Get()
  async findAll(): Promise<ProjectDto[]> {
    const projects = await this.projectsService.findAll();
    return projects.map(ProjectDto.fromEntity);
  }

  @Get('my')
  async findMyProjects(@CurrentUser() user: ActiveUserData): Promise<ProjectDto[]> {
    const projects = await this.projectsService.findByOwnerId(user.sub);
    return projects.map(ProjectDto.fromEntity);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<ProjectDto> {
    const project = await this.projectsService.findById(id);
    if (!project) {
      throw new NotFoundException('Project not found');
    }
    return ProjectDto.fromEntity(project);
  }

  @Patch(':id')
  async update(
    @CurrentUser() user: ActiveUserData,
    @Param('id') id: string,
    @Body() updateProjectDto: UpdateProjectDto
  ): Promise<ProjectDto> {
    const project = await this.projectsService.update(id, user.sub, updateProjectDto);
    return ProjectDto.fromEntity(project);
  }

  @Delete(':id')
  async remove(
    @CurrentUser() user: ActiveUserData,
    @Param('id') id: string
  ): Promise<ProjectDto> {
    const project = await this.projectsService.delete(id, user.sub);
    return ProjectDto.fromEntity(project);
  }
}